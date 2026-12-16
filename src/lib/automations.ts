import { dispatchPendingNotifications, type DispatchSummary } from './notifications';
import { getSettings, getSiteUrl } from './settings';
import { createAdminClient } from './supabase/admin';
import { formatBRL } from './utils';

export interface AutomationSummary {
  expiredOrders: number;
  abandonedCartReminders: number;
  lowStockAlerts: number;
  notifications: DispatchSummary;
  errors: string[];
}

export async function runAutomations(): Promise<AutomationSummary> {
  const admin = createAdminClient();
  const settings = await getSettings();
  const siteUrl = getSiteUrl();
  const summary: AutomationSummary = {
    expiredOrders: 0,
    abandonedCartReminders: 0,
    lowStockAlerts: 0,
    notifications: { processed: 0, sent: 0, failed: 0, skipped: 0 },
    errors: [],
  };

  // 1) Expira pedidos pendentes antigos e devolve o estoque reservado
  try {
    const cutoff = new Date(Date.now() - settings.order_expiry_hours * 3600_000).toISOString();
    const { data: staleOrders } = await admin
      .from('store_orders')
      .select('id, order_number')
      .eq('status', 'pending')
      .eq('payment_status', 'pending')
      .lt('created_at', cutoff)
      .order('created_at', { ascending: true })
      .limit(20);

    for (const order of staleOrders ?? []) {
      const { error } = await admin.rpc('store_cancel_order', {
        p_order_id: order.id,
        p_reason: `Expirado automaticamente após ${settings.order_expiry_hours}h sem pagamento`,
        p_refunded: false,
        p_actor: null,
        p_actor_email: 'sistema',
      });
      if (error) summary.errors.push(`Pedido #${order.order_number}: ${error.message}`);
      else summary.expiredOrders += 1;
    }
  } catch (err) {
    summary.errors.push(err instanceof Error ? err.message : 'Erro ao expirar pedidos');
  }

  // 2) Recuperacao de carrinho abandonado (somente com consentimento de marketing)
  try {
    const cutoff = new Date(Date.now() - settings.abandoned_cart_hours * 3600_000).toISOString();
    const { data: carts } = await admin
      .from('store_carts')
      .select('id, token, contact_email, customer_id, coupon_code')
      .eq('status', 'active')
      .eq('marketing_consent', true)
      .not('contact_email', 'is', null)
      .is('reminded_at', null)
      .lt('last_activity_at', cutoff)
      .order('last_activity_at', { ascending: true })
      .limit(20);

    for (const cart of carts ?? []) {
      if (!cart.contact_email) continue;
      const recoverUrl = `${siteUrl}/carrinho?recuperar=${cart.token}`;
      const { error } = await admin.from('store_notifications').insert({
        customer_id: cart.customer_id,
        channel: 'email',
        template: 'abandoned_cart',
        recipient: cart.contact_email,
        subject: 'Os itens do seu carrinho continuam salvos',
        body:
          `Oi!\n\nOs itens que você escolheu na ${settings.store_name} continuam no seu carrinho, com discrição e sem compromisso.\n\n` +
          `Para retomar de onde parou, acesse: ${recoverUrl}\n\n` +
          `Se preferir, fale com a gente pelo WhatsApp${cart.coupon_code ? ' e informe o cupom ' + cart.coupon_code : ''}.\n\nEquipe ${settings.store_name}`,
        metadata: { cart_token: cart.token, recover_url: recoverUrl },
      });
      if (error) {
        summary.errors.push(`Carrinho ${cart.id}: ${error.message}`);
        continue;
      }
      await admin.from('store_carts').update({ status: 'abandoned', reminded_at: new Date().toISOString() }).eq('id', cart.id);
      summary.abandonedCartReminders += 1;
    }
  } catch (err) {
    summary.errors.push(err instanceof Error ? err.message : 'Erro na recuperação de carrinhos');
  }

  // 3) Alertas de estoque baixo (uma vez por dia por produto, somente estoque real)
  try {
    const { data: lowStock } = await admin
      .from('store_products')
      .select('id, name, stock_quantity')
      .eq('is_active', true)
      .lte('stock_quantity', settings.low_stock_threshold)
      .order('stock_quantity', { ascending: true })
      .limit(10);

    const since = new Date(Date.now() - 24 * 3600_000).toISOString();
    for (const product of lowStock ?? []) {
      const { data: existing } = await admin
        .from('store_notifications')
        .select('id')
        .eq('template', 'low_stock')
        .filter('metadata->>product_id', 'eq', product.id)
        .gte('created_at', since)
        .limit(1);
      if (existing && existing.length > 0) continue;

      const { error } = await admin.from('store_notifications').insert({
        channel: 'email',
        template: 'low_stock',
        recipient: settings.email,
        subject: `Estoque baixo: ${product.name} (${product.stock_quantity} un.)`,
        body: `O produto "${product.name}" está com apenas ${product.stock_quantity} unidade(s) ativa(s) em estoque. Acesse o painel administrativo para repor.`,
        metadata: { product_id: product.id },
      });
      if (!error) summary.lowStockAlerts += 1;
    }
  } catch (err) {
    summary.errors.push(err instanceof Error ? err.message : 'Erro nos alertas de estoque');
  }

  // 4) Envio da fila de notificacoes (e-mail via Resend / WhatsApp Cloud API quando configurados)
  try {
    summary.notifications = await dispatchPendingNotifications(40);
  } catch (err) {
    summary.errors.push(err instanceof Error ? err.message : 'Erro ao despachar notificações');
  }

  return summary;
}

export async function getAbandonedCarts(limit = 20) {
  const admin = createAdminClient();
  const { data } = await admin
    .from('store_carts')
    .select('id, token, contact_email, marketing_consent, status, coupon_code, last_activity_at, reminded_at, customer_id, store_cart_items(quantity, variant_id)')
    .in('status', ['active', 'abandoned'])
    .order('last_activity_at', { ascending: false })
    .limit(limit);
  return data ?? [];
}

export function cartTotalLabel(cents: number): string {
  return formatBRL(cents / 100);
}
