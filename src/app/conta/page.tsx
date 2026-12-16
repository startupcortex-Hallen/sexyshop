import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Award, Heart, LogOut, Package, Scale, ShieldCheck } from 'lucide-react';
import { signOutAction } from '@/app/entrar/actions';
import { ProfileForm, RedeemLoyaltyButton } from '@/components/store/AccountClient';
import { getSessionUser } from '@/lib/auth';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES, type OrderStatus } from '@/lib/orders';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatBRL, formatDatePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Minha conta',
  description: 'Acompanhe seus pedidos, dados e fidelidade.',
  robots: { index: false, follow: false },
};

interface OrderSummary {
  id: string;
  order_number: number;
  status: OrderStatus;
  payment_status: string;
  total: number;
  created_at: string;
  shipping_method_name: string | null;
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSessionUser().catch(() => null);
  if (!session) redirect('/entrar?next=/conta');

  const sp = await searchParams;
  const passwordChanged = (Array.isArray(sp.senha) ? sp.senha[0] : sp.senha) === 'alterada';

  const admin = createAdminClient();
  const settings = await getSettings();

  const [customerRes, ordersByUser, ordersByEmail] = await Promise.all([
    admin
      .from('store_customers')
      .select('id, full_name, email, phone, marketing_consent, loyalty_points')
      .eq('user_id', session.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle(),
    admin
      .from('store_orders')
      .select('id, order_number, status, payment_status, total, created_at, shipping_method_name')
      .eq('user_id', session.id)
      .order('created_at', { ascending: false })
      .limit(20),
    session.email
      ? admin
          .from('store_orders')
          .select('id, order_number, status, payment_status, total, created_at, shipping_method_name')
          .ilike('customer_email', session.email)
          .order('created_at', { ascending: false })
          .limit(20)
      : Promise.resolve({ data: [] as OrderSummary[] }),
  ]);

  const customer = customerRes.data;
  const merged = new Map<string, OrderSummary>();
  for (const order of [...((ordersByUser.data ?? []) as OrderSummary[]), ...((ordersByEmail.data ?? []) as OrderSummary[])]) {
    merged.set(order.id, order);
  }
  const orders = [...merged.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 20);

  const loyaltyTransactions = customer
    ? (
        await admin
          .from('store_loyalty_transactions')
          .select('id, points, kind, note, created_at')
          .eq('customer_id', customer.id)
          .order('created_at', { ascending: false })
          .limit(8)
      ).data ?? []
    : [];

  const fullName = customer?.full_name || session.profile?.full_name || session.email?.split('@')[0] || 'Cliente';
  const firstName = fullName.split(' ')[0];
  const email = customer?.email || session.email || '';
  const phone = customer?.phone || session.profile?.phone || '';
  const points = Number(customer?.loyalty_points ?? 0);
  const pointValueCents = Number(settings.loyalty_point_value_cents) || 0;

  return (
    <div className="container-page space-y-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Minha conta</p>
          <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Olá, {firstName}</h1>
          <p className="mt-1 text-sm text-ink-muted">{email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/favoritos" className="btn-outline btn-sm py-2.5">
            <Heart className="h-4 w-4" aria-hidden /> Favoritos
          </Link>
          <Link href="/comparar" className="btn-outline btn-sm py-2.5">
            <Scale className="h-4 w-4" aria-hidden /> Comparar
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="btn-ghost btn-sm py-2.5 text-ink-soft">
              <LogOut className="h-4 w-4" aria-hidden /> Sair
            </button>
          </form>
        </div>
      </div>

      {passwordChanged && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          Sua senha foi alterada com sucesso.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr,360px]">
        <div className="space-y-6">
          <ProfileForm fullName={fullName} email={email} phone={phone} marketingConsent={Boolean(customer?.marketing_consent)} />

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl text-ink">
                <Package className="h-5 w-5 text-wine-700" aria-hidden /> Meus pedidos
              </h2>
              {orders.length > 0 && <span className="badge-muted">{orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}</span>}
            </div>

            {orders.length === 0 ? (
              <div className="mt-4 rounded-2xl bg-cream p-5 text-sm text-ink-muted">
                Você ainda não fez pedidos com esta conta. Quando fizer, eles aparecerão aqui.{' '}
                <Link href="/produtos" className="link-soft font-semibold">
                  Explorar produtos
                </Link>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-wine-900/5">
                {orders.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-semibold text-ink">Pedido #{order.order_number}</p>
                      <p className="text-xs text-ink-muted">
                        {formatDatePt(order.created_at)}
                        {order.shipping_method_name ? ` · ${order.shipping_method_name}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn('badge border', ORDER_STATUS_TONES[order.status] ?? 'bg-stone-100 text-stone-600 border-stone-200')}>
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                      <span className="text-sm font-bold text-wine-900">{formatBRL(order.total)}</span>
                      <Link href={`/pedido/${order.order_number}`} className="btn-outline btn-sm py-1.5">
                        Ver pedido
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 font-display text-lg text-ink">
              <Award className="h-5 w-5 text-wine-700" aria-hidden /> Fidelidade
            </h2>
            {settings.loyalty_enabled ? (
              <>
                <p className="mt-3 text-3xl font-extrabold text-wine-900">{points}</p>
                <p className="text-xs text-ink-muted">
                  pontos acumulados · equivalem a {formatBRL((points * pointValueCents) / 100)}
                </p>
                <RedeemLoyaltyButton points={points} pointValueCents={pointValueCents} />
                {loyaltyTransactions.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-wine-900/5 pt-3 text-xs">
                    {loyaltyTransactions.map((tx: any) => (
                      <li key={tx.id} className="flex items-start justify-between gap-2">
                        <span className="text-ink-muted">
                          {tx.note || (tx.kind === 'earn' ? 'Pontos creditados' : 'Resgate')}
                          <span className="block text-[10px]">{formatDatePt(tx.created_at)}</span>
                        </span>
                        <span className={cn('font-bold', Number(tx.points) >= 0 ? 'text-emerald-700' : 'text-rose-700')}>
                          {Number(tx.points) >= 0 ? '+' : ''}{tx.points}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                O programa de fidelidade ainda não está ativo nesta loja. Quando ativarmos, seus pontos aparecerão aqui automaticamente.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-xs leading-relaxed text-ink-muted">
            <p className="flex items-center gap-1.5 font-semibold text-ink-soft">
              <ShieldCheck className="h-3.5 w-3.5 text-wine-700" aria-hidden /> Privacidade dos seus dados
            </p>
            <p className="mt-1.5">
              Seus dados são usados para processar pedidos e melhorar sua experiência, conforme a{' '}
              <Link href="/politica-de-privacidade" className="link-soft">
                Política de Privacidade
              </Link>
              . Para solicitações LGPD, fale com nosso encarregado pelo e-mail {settings.email || 'de contato'}.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
