import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { translateDataError } from '@/lib/errors';
import { getGateway, PaymentGatewayError } from '@/lib/payment';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { getSettings, getSiteUrl } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { addHours, isUuid } from '@/lib/utils';
import { checkoutPayloadSchema, formatZodError } from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface RpcOrderResult {
  id: string;
  order_number: number;
  access_token: string;
  total: number;
  subtotal?: number;
  discount_total?: number;
  shipping_total?: number;
  status: string;
  existing: boolean;
}

function linkTtlHours(): number {
  const raw = Number(process.env.INFINITEPAY_LINK_TTL_HOURS ?? '24');
  return Number.isFinite(raw) && raw >= 1 && raw <= 720 ? raw : 24;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`checkout:${ip}`, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Muitas tentativas de finalizar pedido. Aguarde um instante e tente novamente.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const parsed = checkoutPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }
  const payload = parsed.data;

  const gateway = getGateway();
  if (!gateway.isConfigured()) {
    // Nao cria pedido orfao: sem meio de pagamento configurado o checkout fica indisponivel.
    return NextResponse.json(
      { error: 'PAYMENT_NOT_CONFIGURED', message: translateDataError('PAYMENT_NOT_CONFIGURED') },
      { status: 503 },
    );
  }

  try {
    const [session, settings, admin] = [await getSessionUser().catch(() => null), await getSettings(), createAdminClient()];

    const customer = payload.customer;
    const rpc = await admin.rpc('store_create_order', {
      p_checkout_token: payload.checkout_token,
      p_items: payload.items,
      p_customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        cpf: customer.cpf || null,
        marketing_consent: Boolean(customer.marketing_consent),
      },
      p_address: payload.address ?? null,
      p_shipping_method_id: payload.shipping_method_id,
      p_shipping_zone_id: payload.shipping_zone_id ?? null,
      p_coupon_code: payload.coupon_code || null,
      p_notes: payload.notes || null,
      p_user_id: session?.id ?? null,
    });

    if (rpc.error) {
      return NextResponse.json({ error: translateDataError(rpc.error) }, { status: 400 });
    }

    const order = rpc.data as RpcOrderResult;
    if (!order?.id) {
      return NextResponse.json({ error: 'Não foi possível criar o pedido.' }, { status: 500 });
    }
    if (order.status !== 'pending') {
      return NextResponse.json(
        { error: 'Este pedido não está mais aguardando pagamento. Consulte a página do pedido.' },
        { status: 409 },
      );
    }

    const { data: existingPayment } = await admin
      .from('store_payments')
      .select('id, checkout_url, status')
      .eq('order_id', order.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (order.existing && existingPayment?.checkout_url && isPaymentUrl(existingPayment.checkout_url)) {
      return NextResponse.json({
        order_number: order.order_number,
        access_token: order.access_token,
        checkout_url: existingPayment.checkout_url,
        existing: true,
      });
    }

    const siteUrl = getSiteUrl();
    const expiresAt = addHours(new Date(), linkTtlHours());
    const total = Number(order.total);
    const totalCents = Math.round(total * 100);

    // Enviamos um unico item com o total do pedido: garante que o valor cobrado
    // seja exatamente o total calculado no servidor (com cupom e frete) e preserva
    // a discricao, sem listar os produtos na tela de pagamento.
    const description = `Pedido #${order.order_number} - ${settings.store_name}`;

    let checkoutUrl: string;
    let rawResponse: unknown = null;
    try {
      const link = await gateway.createCheckout({
        orderNumber: order.order_number,
        total,
        items: [{ description, priceCents: totalCents, quantity: 1 }],
        customer: { name: customer.name, email: customer.email, phone: customer.phone },
        address: payload.address
          ? {
              cep: payload.address.cep,
              street: payload.address.street,
              number: payload.address.number,
              neighborhood: payload.address.neighborhood,
              city: payload.address.city,
              state: payload.address.state,
              complement: payload.address.complement ?? null,
            }
          : null,
        redirectUrl: `${siteUrl}/pedido/${order.order_number}?token=${order.access_token}`,
        webhookUrl: `${siteUrl}/api/webhooks/infinitepay`,
        expiresAt,
        singlePayment: true,
        pixDiscountPercent: settings.pix_discount_percent,
        assuredInstallments: settings.interest_free_installments,
        requireDeliveryAddress: false,
      });
      checkoutUrl = link.checkoutUrl;
      rawResponse = link.raw;
    } catch (err) {
      // Libera o estoque reservado para nao deixar pedido orfao aguardando link
      await admin.rpc('store_cancel_order', {
        p_order_id: order.id,
        p_reason: 'Falha ao gerar link de pagamento',
        p_refunded: false,
        p_actor: null,
        p_actor_email: 'sistema',
      });
      const detail = err instanceof PaymentGatewayError ? err.message : err instanceof Error ? err.message : 'erro desconhecido';
      await logAudit({
        action: 'payment_link_failed',
        entity: 'order',
        entityId: order.id,
        details: { order_number: order.order_number, error: detail.slice(0, 500), code: err instanceof PaymentGatewayError ? err.code : null },
      });
      return NextResponse.json(
        { error: 'PAYMENT_LINK_ERROR', message: translateDataError('PAYMENT_LINK_ERROR') },
        { status: 502 },
      );
    }

    if (existingPayment) {
      await admin
        .from('store_payments')
        .update({
          provider: gateway.id,
          status: 'pending',
          amount: total,
          checkout_url: checkoutUrl,
          order_nsu: String(order.order_number),
        })
        .eq('id', existingPayment.id);
    } else {
      const { error: payError } = await admin.from('store_payments').insert({
        order_id: order.id,
        provider: gateway.id,
        status: 'pending',
        amount: total,
        checkout_url: checkoutUrl,
        order_nsu: String(order.order_number),
      });
      if (payError) {
        await logAudit({
          action: 'payment_record_failed',
          entity: 'order',
          entityId: order.id,
          details: { order_number: order.order_number, error: payError.message },
        });
      }
    }

    if (isUuid(payload.cart_token)) {
      await admin.from('store_carts').update({ status: 'converted' }).eq('token', payload.cart_token);
    }

    await logAudit({
      action: 'checkout_link_created',
      entity: 'order',
      entityId: order.id,
      details: { order_number: order.order_number, total, provider: gateway.id, raw: rawResponse },
    });

    return NextResponse.json({
      order_number: order.order_number,
      access_token: order.access_token,
      checkout_url: checkoutUrl,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : '';
    if (detail.includes('fetch failed') || detail.includes('ECONNREFUSED')) {
      return NextResponse.json({ error: 'Não foi possível conectar ao serviço agora. Tente novamente em instantes.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Não foi possível finalizar o pedido agora. Tente novamente em instantes.' }, { status: 500 });
  }
}

function isPaymentUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}
