import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getGateway } from '@/lib/payment';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const orderNumber = Number(numero);
  if (!Number.isFinite(orderNumber) || orderNumber <= 0) {
    return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  }

  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const admin = createAdminClient();

  const { data: order } = await admin
    .from('store_orders')
    .select('id, order_number, access_token, user_id, status, payment_status, paid_at, created_at')
    .eq('order_number', orderNumber)
    .maybeSingle();

  if (!order) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });

  let authorized = Boolean(token && token === order.access_token);
  if (!authorized) {
    const session = await getSessionUser().catch(() => null);
    authorized = Boolean(session && (session.id === order.user_id || session.profile?.role === 'admin'));
  }
  if (!authorized) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });

  let status = order.status as string;
  let paymentStatus = order.payment_status as string;
  let paidAt = order.paid_at as string | null;

  // Verificacao ativa pelo mecanismo oficial (payment_check) quando o cliente
  // retorna do checkout InfinitePay com transaction_nsu e slug na URL.
  const transactionNsu = url.searchParams.get('transaction_nsu');
  const slug = url.searchParams.get('slug');

  if (paymentStatus === 'pending' && status === 'pending' && transactionNsu && slug) {
    try {
      const gateway = getGateway('infinitepay');
      if (gateway.isConfigured()) {
        const check = await gateway.checkPayment({
          orderNsu: String(order.order_number),
          transactionNsu,
          slug,
        });
        if (check.paid) {
          const rpc = await admin.rpc('store_confirm_order_payment', {
            p_order_nsu: String(order.order_number),
            p_provider: gateway.id,
            p_transaction_nsu: transactionNsu,
            p_invoice_slug: slug,
            p_paid_amount: check.paidAmountCents !== null ? check.paidAmountCents / 100 : null,
            p_amount: check.amountCents !== null ? check.amountCents / 100 : null,
            p_installments: check.installments !== null ? Math.round(check.installments) : null,
            p_capture_method: check.captureMethod,
            p_receipt_url: url.searchParams.get('receipt_url'),
            p_raw: { source: 'return_url_check', raw: check.raw },
          });
          if (!rpc.error) {
            const result = rpc.data as { status?: string } | null;
            if (result?.status === 'confirmed' || result?.status === 'already_paid') {
              status = 'paid';
              paymentStatus = 'paid';
              paidAt = new Date().toISOString();
            }
          }
        }
      }
    } catch {
      // Falha temporaria na consulta: o webhook continua sendo a fonte de confirmacao
    }
  }

  const { data: payment } = await admin
    .from('store_payments')
    .select('checkout_url, status, transaction_nsu, invoice_slug, paid_amount, capture_method, installments, receipt_url')
    .eq('order_id', order.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return NextResponse.json({
    order_number: order.order_number,
    status,
    payment_status: paymentStatus,
    paid_at: paidAt,
    checkout_url: status === 'pending' ? (payment?.checkout_url ?? null) : null,
    payment: payment ?? null,
  });
}
