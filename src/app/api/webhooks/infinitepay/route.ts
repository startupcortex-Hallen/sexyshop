import { NextResponse } from 'next/server';
import { logAudit } from '@/lib/audit';
import { getGateway, PaymentGatewayError } from '@/lib/payment';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

interface WebhookPayload {
  order_nsu?: string | number;
  transaction_nsu?: string;
  invoice_slug?: string;
  slug?: string;
  receipt_url?: string;
  paid_amount?: number;
  amount?: number;
  installments?: number;
  capture_method?: string;
  [key: string]: unknown;
}

async function notifyPaymentReviewOnce(
  admin: ReturnType<typeof createAdminClient>,
  order: { id: string; order_number: number; total: number; customer_name: string },
  payload: WebhookPayload,
  verifiedRaw: unknown,
) {
  // Evita duplicar avisos caso a InfinitePay reenvie o webhook
  const since = new Date(Date.now() - 30 * 60_000).toISOString();
  const { data: existing } = await admin
    .from('store_notifications')
    .select('id')
    .eq('template', 'admin_payment_review')
    .eq('order_id', order.id)
    .gte('created_at', since)
    .limit(1);
  if (existing && existing.length > 0) return;

  const { data: settings } = await admin.from('store_settings').select('email').eq('id', 1).maybeSingle();
  await admin.from('store_notifications').insert({
    order_id: order.id,
    channel: 'email',
    template: 'admin_payment_review',
    recipient: settings?.email ?? 'admin@loja.local',
    subject: `Revisão necessária: pedido pago #${order.order_number} não consta como pago`,
    body:
      `O pedido #${order.order_number} (${order.customer_name}) já estava marcado como pago, mas uma notificação da InfinitePay foi recebida e o payment_check não confirmou o pagamento.\n\n` +
      `Isso pode indicar estorno, cancelamento ou tentativa de fraude. Verifique a venda na InfinitePay (Suas vendas > Checkout integrado) antes de qualquer ação.\n\n` +
      `order_nsu: ${String(payload.order_nsu ?? '')}\ntransaction_nsu: ${String(payload.transaction_nsu ?? '')}\ninvoice_slug: ${String(payload.invoice_slug ?? payload.slug ?? '')}`,
    metadata: { order_number: order.order_number, payload, verified: verifiedRaw },
  });

  await logAudit({
    action: 'payment_review_required',
    entity: 'order',
    entityId: order.id,
    details: { order_number: order.order_number, payload, verified: verifiedRaw },
  });
}

export async function POST(request: Request) {
  const rawText = await request.text();
  let payload: WebhookPayload;
  try {
    payload = (rawText ? JSON.parse(rawText) : {}) as WebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const orderNsu = String(payload.order_nsu ?? '').trim();
  const transactionNsu = String(payload.transaction_nsu ?? '').trim();
  const slug = String(payload.invoice_slug ?? payload.slug ?? '').trim();

  if (!orderNsu || !transactionNsu || !slug || !/^\d+$/.test(orderNsu)) {
    await logAudit({ action: 'webhook_ignored', entity: 'payment', details: { reason: 'missing_fields', payload } });
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    const admin = createAdminClient();
    const { data: order } = await admin
      .from('store_orders')
      .select('id, order_number, status, payment_status, total, customer_name')
      .eq('order_number', Number(orderNsu))
      .maybeSingle();

    if (!order) {
      await logAudit({ action: 'webhook_unknown_order', entity: 'payment', details: { order_nsu: orderNsu, payload } });
      return NextResponse.json({ ok: true, ignored: true });
    }

    const gateway = getGateway('infinitepay');
    if (!gateway.isConfigured()) {
      return NextResponse.json({ ok: false, error: 'gateway_not_configured' }, { status: 503 });
    }

    // O webhook da InfinitePay nao possui assinatura. Nunca confirmamos com base
    // apenas no corpo recebido: sempre consultamos o payment_check oficial.
    const check = await gateway.checkPayment({ orderNsu, transactionNsu, slug });

    if (check.paid) {
      const rpc = await admin.rpc('store_confirm_order_payment', {
        p_order_nsu: orderNsu,
        p_provider: gateway.id,
        p_transaction_nsu: transactionNsu,
        p_invoice_slug: slug,
        p_paid_amount: check.paidAmountCents !== null ? check.paidAmountCents / 100 : null,
        p_amount: check.amountCents !== null ? check.amountCents / 100 : null,
        p_installments: check.installments !== null ? Math.round(check.installments) : null,
        p_capture_method: check.captureMethod,
        p_receipt_url: typeof payload.receipt_url === 'string' ? payload.receipt_url : null,
        p_raw: payload as Record<string, unknown>,
      });
      if (rpc.error) {
        await logAudit({
          action: 'webhook_confirm_failed',
          entity: 'order',
          entityId: order.id,
          details: { order_nsu: orderNsu, error: rpc.error.message, payload },
        });
        return NextResponse.json({ ok: false, error: 'confirm_failed' }, { status: 500 });
      }
      return NextResponse.json({ ok: true, result: (rpc.data as { status?: string } | null)?.status ?? 'processed' });
    }

    if (order.payment_status === 'paid') {
      await notifyPaymentReviewOnce(admin, order, payload, check.raw);
    }
    return NextResponse.json({ ok: true, verified: false });
  } catch (err) {
    const message = err instanceof PaymentGatewayError ? err.message : err instanceof Error ? err.message : 'erro';
    await logAudit({ action: 'webhook_error', entity: 'payment', details: { order_nsu: orderNsu, error: message.slice(0, 500) } });
    return NextResponse.json({ ok: false, error: 'verification_failed' }, { status: 500 });
  }
}
