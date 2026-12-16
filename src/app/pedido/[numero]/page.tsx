import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Circle, Clock, CreditCard, Mail, MapPin, MessageCircle, Package, ShieldCheck, Truck, XCircle } from 'lucide-react';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { OrderStatusPoller } from '@/components/store/OrderStatusPoller';
import { SmartImage } from '@/components/ui/SmartImage';
import { getSessionUser } from '@/lib/auth';
import { CAPTURE_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '@/lib/orders';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import type { OrderItemRow, OrderRow, PaymentRow, ShippingAddressSnapshot } from '@/lib/types';
import { cn, formatBRL, formatCep, formatDateTimePt, formatPhoneBr } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ numero: string }> }): Promise<Metadata> {
  const { numero } = await params;
  return {
    title: `Pedido #${numero}`,
    robots: { index: false, follow: false },
  };
}

function first(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function statusHeading(status: OrderRow['status'], paymentStatus: OrderRow['payment_status']) {
  if (status === 'pending' && paymentStatus === 'pending') {
    return {
      tone: 'pending' as const,
      title: 'Aguardando pagamento',
      text: 'Seu pedido foi registrado e o estoque está reservado. Assim que a InfinitePay confirmar o pagamento, o status é atualizado automaticamente nesta página.',
    };
  }
  if (paymentStatus === 'failed') {
    return {
      tone: 'canceled' as const,
      title: 'Pagamento não aprovado',
      text: 'A tentativa de pagamento não foi aprovada. Você pode tentar novamente pelo link de pagamento ou falar com a nossa equipe.',
    };
  }
  switch (status) {
    case 'paid':
      return {
        tone: 'ok' as const,
        title: 'Pagamento confirmado!',
        text: 'Recebemos a confirmação do pagamento e já vamos preparar seu pedido com cuidado e discrição. Você receberá uma mensagem quando ele for enviado.',
      };
    case 'processing':
      return {
        tone: 'ok' as const,
        title: 'Pedido em preparação',
        text: 'Estamos separando e embalando os seus itens com discrição. Avisaremos quando o pedido for enviado.',
      };
    case 'shipped':
      return {
        tone: 'ok' as const,
        title: 'Pedido enviado',
        text: 'Seu pedido saiu para entrega em embalagem neutra. Acompanhe abaixo as informações de envio.',
      };
    case 'delivered':
      return {
        tone: 'ok' as const,
        title: 'Pedido entregue',
        text: 'Seu pedido foi entregue. Obrigado por comprar com a gente! Se puder, avalie os produtos que você recebeu.',
      };
    case 'refunded':
      return {
        tone: 'canceled' as const,
        title: 'Pedido cancelado com estorno',
        text: 'O cancelamento e o estorno foram registrados. O prazo de devolução segue as regras do meio de pagamento utilizado.',
      };
    case 'canceled':
      return {
        tone: 'canceled' as const,
        title: 'Pedido cancelado',
        text: 'Este pedido foi cancelado e o estoque reservado foi liberado. Se tiver dúvidas, fale com a nossa equipe.',
      };
    default:
      return { tone: 'pending' as const, title: 'Pedido', text: '' };
  }
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ numero: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ numero }, sp] = await Promise.all([params, searchParams]);
  const orderNumber = Number(numero);
  if (!Number.isInteger(orderNumber) || orderNumber <= 0) notFound();

  const admin = createAdminClient();
  const { data: orderData } = await admin.from('store_orders').select('*').eq('order_number', orderNumber).maybeSingle();
  if (!orderData) notFound();
  const order = orderData as OrderRow;

  const queryToken = first(sp.token);
  const tokenAuthorized = Boolean(queryToken && queryToken === order.access_token);
  let authorized = tokenAuthorized;
  if (!authorized) {
    const session = await getSessionUser().catch(() => null);
    authorized = Boolean(session && (session.id === order.user_id || session.profile?.role === 'admin'));
  }
  if (!authorized) notFound();

  const [itemsRes, paymentRes, settings] = await Promise.all([
    admin.from('store_order_items').select('*').eq('order_id', order.id).order('id', { ascending: true }),
    admin
      .from('store_payments')
      .select('*')
      .eq('order_id', order.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    getSettings(),
  ]);

  const items = (itemsRes.data ?? []) as OrderItemRow[];
  const payment = (paymentRes.data ?? null) as PaymentRow | null;
  const address = (order.shipping_address ?? null) as ShippingAddressSnapshot | null;
  const heading = statusHeading(order.status, order.payment_status);
  const isPending = order.status === 'pending' && order.payment_status === 'pending';
  const isCanceled = order.status === 'canceled' || order.status === 'refunded';
  const whatsappDigits = (settings.whatsapp ?? '').replace(/\D+/g, '');
  const helpMessage = `Olá! Preciso de ajuda com meu pedido #${order.order_number}.`;

  const transactionNsu = first(sp.transaction_nsu);
  const slug = first(sp.slug);
  const receiptUrl = first(sp.receipt_url);

  const steps: { label: string; done: boolean; date: string | null }[] = isCanceled
    ? [
        { label: 'Pedido recebido', done: true, date: order.created_at },
        { label: order.status === 'refunded' ? 'Cancelado com estorno' : 'Cancelado', done: true, date: order.canceled_at },
      ]
    : [
        { label: 'Pedido recebido', done: true, date: order.created_at },
        { label: 'Pagamento confirmado', done: Boolean(order.paid_at), date: order.paid_at },
        { label: 'Em preparação', done: ['processing', 'shipped', 'delivered'].includes(order.status), date: null },
        { label: 'Enviado', done: ['shipped', 'delivered'].includes(order.status), date: order.shipped_at },
        { label: 'Entregue', done: order.status === 'delivered', date: order.delivered_at },
      ];

  const captureLabel = payment?.capture_method ? CAPTURE_METHOD_LABELS[payment.capture_method] ?? payment.capture_method : null;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: `Pedido #${order.order_number}` }]} />

      <div className="container-page space-y-5 py-6">
        <section
          className={cn(
            'relative overflow-hidden rounded-[2rem] p-6 text-white shadow-lift sm:p-8',
            heading.tone === 'pending' && 'bg-gradient-to-br from-wine-950 via-wine-900 to-wine-800',
            heading.tone === 'ok' && 'bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700',
            heading.tone === 'canceled' && 'bg-gradient-to-br from-stone-800 via-stone-700 to-stone-600',
          )}
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" aria-hidden />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/70">Pedido #{order.order_number}</p>
              <h1 className="mt-1.5 flex items-center gap-2.5 font-display text-3xl leading-tight sm:text-4xl">
                {heading.tone === 'pending' && <Clock className="h-7 w-7 shrink-0" aria-hidden />}
                {heading.tone === 'ok' && <Check className="h-7 w-7 shrink-0" aria-hidden />}
                {heading.tone === 'canceled' && <XCircle className="h-7 w-7 shrink-0" aria-hidden />}
                {heading.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/80">{heading.text}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-right backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">Total do pedido</p>
              <p className="text-2xl font-extrabold">{formatBRL(order.total)}</p>
              <p className="mt-0.5 text-[11px] text-white/70">{PAYMENT_STATUS_LABELS[order.payment_status]}</p>
            </div>
          </div>

          {isPending && (
            <div className="relative mt-5 flex flex-wrap gap-2">
              {payment?.checkout_url && (
                <a href={payment.checkout_url} className="btn bg-white px-6 py-3 text-wine-900 shadow-soft hover:bg-blush">
                  Pagar agora
                </a>
              )}
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(helpMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn border border-white/25 px-6 py-3 text-white hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden /> Ajuda pelo WhatsApp
                </a>
              )}
            </div>
          )}
          {!isPending && whatsappDigits && heading.tone === 'ok' && (
            <div className="relative mt-5">
              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(helpMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn border border-white/25 px-6 py-3 text-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden /> Falar com a loja
              </a>
            </div>
          )}
        </section>

        {isPending && (
          <div className="card p-4">
            <OrderStatusPoller
              orderNumber={order.order_number}
              token={tokenAuthorized ? order.access_token : null}
              initialStatus={order.status}
              initialPaymentStatus={order.payment_status}
              transactionNsu={transactionNsu}
              slug={slug}
              receiptUrl={receiptUrl}
            />
            <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
              A confirmação é feita sempre pela verificação oficial da InfinitePay no nosso servidor — nunca apenas pelo retorno do navegador. Se você já pagou e o status não mudar em alguns instantes, toque em “Verificar agora” ou fale com a loja informando apenas o número do pedido.
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
          <div className="space-y-5">
            <section className="card p-5 sm:p-6">
              <h2 className="font-display text-xl text-ink">Itens do pedido</h2>
              <ul className="mt-4 divide-y divide-wine-900/5">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <SmartImage src={item.image_url} alt={item.product_name} fill sizes="64px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-snug text-ink">{item.product_name}</span>
                      {item.variant_name && item.variant_name !== 'Padrão' && (
                        <span className="mt-0.5 block text-xs text-ink-muted">{item.variant_name}</span>
                      )}
                      <span className="mt-1 block text-xs text-ink-muted">
                        {item.quantity} × {formatBRL(item.unit_price)}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-wine-900">{formatBRL(item.total_price)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-1.5 border-t border-wine-900/5 pt-4 text-sm">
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
                  <dt>Entrega {order.shipping_method_name ? `· ${order.shipping_method_name}` : ''}</dt>
                  <dd>{Number(order.shipping_total) > 0 ? formatBRL(order.shipping_total) : 'Grátis'}</dd>
                </div>
                <div className="flex justify-between border-t border-wine-900/5 pt-2.5 text-base font-bold text-wine-900">
                  <dt>Total</dt>
                  <dd>{formatBRL(order.total)}</dd>
                </div>
                {payment?.paid_amount && Number(payment.paid_amount) > 0 && Number(payment.paid_amount) !== Number(order.total) && (
                  <div className="flex justify-between text-xs text-ink-muted">
                    <dt>Valor efetivamente pago</dt>
                    <dd>{formatBRL(payment.paid_amount)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="card p-5 sm:p-6">
              <h2 className="font-display text-xl text-ink">Acompanhamento</h2>
              <ol className="mt-4 space-y-0">
                {steps.map((stepItem, index) => (
                  <li key={stepItem.label} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < steps.length - 1 && (
                      <span className={cn('absolute left-[11px] top-6 h-full w-px', stepItem.done ? 'bg-emerald-300' : 'bg-wine-900/10')} aria-hidden />
                    )}
                    <span
                      className={cn(
                        'relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                        stepItem.done ? 'bg-emerald-600 text-white' : 'bg-wine-50 text-wine-300',
                      )}
                    >
                      {stepItem.done ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Circle className="h-3 w-3" aria-hidden />}
                    </span>
                    <div>
                      <p className={cn('text-sm font-semibold', stepItem.done ? 'text-ink' : 'text-ink-muted')}>{stepItem.label}</p>
                      {stepItem.date && <p className="text-xs text-ink-muted">{formatDateTimePt(stepItem.date)}</p>}
                    </div>
                  </li>
                ))}
              </ol>
              {order.tracking_code && (
                <div className="mt-4 rounded-xl bg-cream px-4 py-3 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Código de rastreio</span>
                  <p className="mt-0.5 font-mono text-sm font-bold text-wine-900">{order.tracking_code}</p>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <Mail className="h-4 w-4 text-wine-700" aria-hidden /> Contato
              </h2>
              <p className="mt-2 text-sm font-semibold text-ink">{order.customer_name}</p>
              <p className="text-xs text-ink-muted">{order.customer_email}</p>
              {order.customer_phone && <p className="text-xs text-ink-muted">{formatPhoneBr(order.customer_phone)}</p>}
            </section>

            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <MapPin className="h-4 w-4 text-wine-700" aria-hidden /> Entrega
              </h2>
              <p className="mt-2 text-sm font-semibold text-ink">{order.shipping_method_name ?? 'Entrega'}</p>
              {order.shipping_estimate && <p className="text-xs text-ink-muted">{order.shipping_estimate}</p>}
              {address ? (
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  {address.recipient_name}
                  <br />
                  {address.street}, {address.number}
                  {address.complement ? ` — ${address.complement}` : ''}
                  <br />
                  {address.neighborhood} · {address.city}/{address.state}
                  <br />
                  CEP {formatCep(address.cep)}
                </p>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">Retirada combinada com a loja.</p>
              )}
            </section>

            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <CreditCard className="h-4 w-4 text-wine-700" aria-hidden /> Pagamento
              </h2>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Provedor</dt>
                  <dd className="font-medium text-ink">InfinitePay</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Status</dt>
                  <dd className="font-medium text-ink">{PAYMENT_STATUS_LABELS[order.payment_status]}</dd>
                </div>
                {captureLabel && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Forma</dt>
                    <dd className="font-medium text-ink">
                      {captureLabel}
                      {payment?.installments && payment.installments > 1 ? ` em ${payment.installments}x` : ''}
                    </dd>
                  </div>
                )}
                {order.paid_at && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">Confirmado em</dt>
                    <dd className="font-medium text-ink">{formatDateTimePt(order.paid_at)}</dd>
                  </div>
                )}
              </dl>
              {(payment?.receipt_url || receiptUrl) && (
                <a
                  href={payment?.receipt_url || (receiptUrl as string)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline btn-sm mt-3 w-full py-2"
                >
                  Ver comprovante
                </a>
              )}
            </section>

            <div className="rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-[11px] leading-relaxed text-ink-muted">
              <p className="flex items-center gap-1.5 font-semibold text-ink-soft">
                <ShieldCheck className="h-3.5 w-3.5 text-wine-700" aria-hidden /> Privacidade e discrição
              </p>
              <p className="mt-1.5">
                Suas notificações não exibem os nomes dos produtos. Guarde o link desta página para acompanhar o pedido. Em caso de dúvida, informe apenas o número #{order.order_number}.
              </p>
              {order.notes && (
                <p className="mt-2 border-t border-wine-900/5 pt-2">
                  <span className="font-semibold text-ink-soft">Observação:</span> {order.notes}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link href="/produtos" className="btn-outline btn-sm flex-1 py-2.5">
                <Package className="h-4 w-4" aria-hidden /> Continuar comprando
              </Link>
              {!tokenAuthorized && (
                <Link href="/conta" className="btn-ghost btn-sm flex-1 py-2.5">
                  <Truck className="h-4 w-4" aria-hidden /> Meus pedidos
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
