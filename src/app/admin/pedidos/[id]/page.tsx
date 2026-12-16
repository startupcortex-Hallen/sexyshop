import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CreditCard, MapPin, User } from 'lucide-react';
import { OrderActions } from '@/components/admin/OrderActions';
import { SmartImage } from '@/components/ui/SmartImage';
import { CAPTURE_METHOD_LABELS, ORDER_STATUS_LABELS, ORDER_STATUS_TONES, PAYMENT_STATUS_LABELS, getNextAdminStatuses } from '@/lib/orders';
import { createAdminClient } from '@/lib/supabase/admin';
import type { OrderItemRow, OrderRow, PaymentRow, ShippingAddressSnapshot } from '@/lib/types';
import { cn, formatBRL, formatCep, formatDatePt, formatDateTimePt, formatPhoneBr } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Detalhes do pedido' };

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const admin = createAdminClient();

  const [{ data: orderData }, itemsRes, paymentsRes] = await Promise.all([
    admin.from('store_orders').select('*').eq('id', id).maybeSingle(),
    admin.from('store_order_items').select('*').eq('order_id', id).order('id', { ascending: true }),
    admin.from('store_payments').select('*').eq('order_id', id).order('created_at', { ascending: false }),
  ]);

  if (!orderData) notFound();
  const order = orderData as OrderRow;
  const items = (itemsRes.data ?? []) as OrderItemRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const address = (order.shipping_address ?? null) as ShippingAddressSnapshot | null;
  const nextStatuses = getNextAdminStatuses(order.status);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/pedidos" className="inline-flex items-center gap-1 text-xs font-semibold text-wine-800 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Pedidos
          </Link>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 font-display text-3xl text-ink">
            Pedido #{order.order_number}
            <span className={cn('badge border text-[10px]', ORDER_STATUS_TONES[order.status] ?? 'border-stone-200 bg-stone-100 text-stone-600')}>
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Criado em {formatDateTimePt(order.created_at)} · Pagamento: {PAYMENT_STATUS_LABELS[order.payment_status]} · Total {formatBRL(order.total)}</p>
        </div>
        <Link href={`/pedido/${order.order_number}?token=${order.access_token}`} target="_blank" className="btn-outline btn-sm py-2.5">
          Ver página do cliente
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr,340px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <h2 className="border-b border-wine-900/5 px-5 py-4 font-display text-xl text-ink">Itens do pedido</h2>
            <ul className="divide-y divide-wine-900/5 px-5">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-blush">
                    <SmartImage src={item.image_url} alt={item.product_name} fill sizes="56px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{item.product_name}</p>
                    {item.variant_name && item.variant_name !== 'Padrão' && <p className="text-xs text-ink-muted">{item.variant_name}</p>}
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {item.quantity} × {formatBRL(item.unit_price)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-wine-900">{formatBRL(item.total_price)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-wine-900/5 px-5 py-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>Subtotal</dt>
                <dd>{formatBRL(order.subtotal)}</dd>
              </div>
              {Number(order.discount_total) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Desconto {order.coupon_code ? `(${order.coupon_code})` : ''}</dt>
                  <dd>− {formatBRL(order.discount_total)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <dt>Entrega · {order.shipping_method_name ?? '—'}</dt>
                <dd>{Number(order.shipping_total) > 0 ? formatBRL(order.shipping_total) : 'Grátis'}</dd>
              </div>
              <div className="flex justify-between border-t border-wine-900/5 pt-2 text-base font-bold text-wine-900">
                <dt>Total</dt>
                <dd>{formatBRL(order.total)}</dd>
              </div>
            </dl>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <User className="h-4 w-4 text-wine-700" aria-hidden /> Cliente
              </h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-muted">Nome</dt>
                  <dd className="font-medium text-ink">{order.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-muted">E-mail</dt>
                  <dd className="break-all text-ink-soft">{order.customer_email}</dd>
                </div>
                {order.customer_phone && (
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-ink-muted">Telefone / WhatsApp</dt>
                    <dd className="text-ink-soft">{formatPhoneBr(order.customer_phone)}</dd>
                  </div>
                )}
                {order.customer_cpf && (
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-ink-muted">CPF</dt>
                    <dd className="text-ink-soft">{order.customer_cpf}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <MapPin className="h-4 w-4 text-wine-700" aria-hidden /> Entrega
              </h2>
              <p className="mt-2 text-sm font-semibold text-ink">{order.shipping_method_name ?? '—'}</p>
              {order.shipping_estimate && <p className="text-xs text-ink-muted">{order.shipping_estimate}</p>}
              {address ? (
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {address.recipient_name}
                  {address.phone ? ` · ${formatPhoneBr(address.phone)}` : ''}
                  <br />
                  {address.street}, {address.number}
                  {address.complement ? ` — ${address.complement}` : ''}
                  <br />
                  {address.neighborhood} · {address.city}/{address.state}
                  <br />
                  CEP {formatCep(address.cep)}
                </p>
              ) : (
                <p className="mt-2 text-sm text-ink-soft">Retirada combinada com a loja.</p>
              )}
              {order.tracking_code && (
                <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs">
                  Rastreio: <strong className="font-mono text-ink">{order.tracking_code}</strong>
                </p>
              )}
              {order.notes && <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs leading-relaxed text-ink-soft">Observação do cliente: {order.notes}</p>}
            </section>
          </div>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl text-ink">
              <CreditCard className="h-4 w-4 text-wine-700" aria-hidden /> Pagamentos e transações
            </h2>
            {payments.length === 0 ? (
              <p className="mt-3 rounded-xl bg-cream p-4 text-sm text-ink-muted">Nenhum registro de pagamento. O link InfinitePay ainda não foi gerado para este pedido.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {payments.map((payment) => (
                  <li key={payment.id} className="rounded-2xl border border-wine-900/10 bg-cream/50 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-ink">
                        {payment.provider} · {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
                      </span>
                      <span className="text-xs text-ink-muted">{formatDateTimePt(payment.created_at)}</span>
                    </div>
                    <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-ink-muted">Valor da cobrança</dt>
                        <dd className="font-medium text-ink">{formatBRL(payment.amount)}</dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-ink-muted">Valor pago</dt>
                        <dd className="font-medium text-ink">{payment.paid_amount !== null ? formatBRL(payment.paid_amount) : '—'}</dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-ink-muted">Forma / parcelas</dt>
                        <dd className="font-medium text-ink">
                          {payment.capture_method ? CAPTURE_METHOD_LABELS[payment.capture_method] ?? payment.capture_method : '—'}
                          {payment.installments && payment.installments > 1 ? ` · ${payment.installments}x` : ''}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 sm:block">
                        <dt className="text-ink-muted">Pago em</dt>
                        <dd className="font-medium text-ink">{payment.paid_at ? formatDateTimePt(payment.paid_at) : '—'}</dd>
                      </div>
                      <div className="min-w-0 sm:col-span-2">
                        <dt className="text-ink-muted">transaction_nsu</dt>
                        <dd className="break-all font-mono text-[11px] text-ink-soft">{payment.transaction_nsu ?? '—'}</dd>
                      </div>
                      <div className="min-w-0 sm:col-span-2">
                        <dt className="text-ink-muted">invoice_slug</dt>
                        <dd className="break-all font-mono text-[11px] text-ink-soft">{payment.invoice_slug ?? '—'}</dd>
                      </div>
                    </dl>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {payment.checkout_url && (
                        <a href={payment.checkout_url} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm px-3 py-1.5 text-[11px]">
                          Abrir link InfinitePay
                        </a>
                      )}
                      {payment.receipt_url && (
                        <a href={payment.receipt_url} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm px-3 py-1.5 text-[11px]">
                          Ver comprovante
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <OrderActions orderId={order.id} orderNumber={order.order_number} status={order.status} paymentStatus={order.payment_status} nextStatuses={nextStatuses} trackingCode={order.tracking_code} />

          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Histórico do pedido</h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex justify-between gap-2">
                <span className="text-ink-muted">Criado</span>
                <span className="font-medium text-ink">{formatDatePt(order.created_at)}</span>
              </li>
              {order.paid_at && (
                <li className="flex justify-between gap-2">
                  <span className="text-ink-muted">Pago</span>
                  <span className="font-medium text-ink">{formatDateTimePt(order.paid_at)}</span>
                </li>
              )}
              {order.shipped_at && (
                <li className="flex justify-between gap-2">
                  <span className="text-ink-muted">Enviado</span>
                  <span className="font-medium text-ink">{formatDateTimePt(order.shipped_at)}</span>
                </li>
              )}
              {order.delivered_at && (
                <li className="flex justify-between gap-2">
                  <span className="text-ink-muted">Entregue</span>
                  <span className="font-medium text-ink">{formatDateTimePt(order.delivered_at)}</span>
                </li>
              )}
              {order.canceled_at && (
                <li className="flex justify-between gap-2">
                  <span className="text-ink-muted">Cancelado</span>
                  <span className="font-medium text-ink">{formatDateTimePt(order.canceled_at)}</span>
                </li>
              )}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
