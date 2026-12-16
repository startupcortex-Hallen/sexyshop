import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES, type OrderStatus } from '@/lib/orders';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatBRL, formatDatePt, formatDateTimePt, formatPhoneBr } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Clientes' };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminCustomersPage({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? '';

  const admin = createAdminClient();
  let query = admin.from('store_customers').select('*').order('created_at', { ascending: false }).limit(200);
  if (q) {
    const safe = q.replace(/[,()%]/g, ' ').trim();
    if (safe) query = query.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%`);
  }

  const [{ data: customersData }, { data: ordersData }] = await Promise.all([
    query,
    admin
      .from('store_orders')
      .select('id, order_number, customer_id, customer_email, total, status, payment_status, created_at')
      .order('created_at', { ascending: false })
      .limit(2000),
  ]);

  const customers = customersData ?? [];
  const orders = ordersData ?? [];

  const ordersFor = (customer: any) =>
    orders.filter((order: any) => order.customer_id === customer.id || (order.customer_email ?? '').toLowerCase() === (customer.email ?? '').toLowerCase());

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Relacionamento</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Clientes</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {customers.length} cliente(s) cadastrado(s) — inclui compradores como visitante (agrupados pelo e-mail) e contas criadas no site. O acesso a estes dados é restrito ao painel administrativo e registrado na auditoria.
        </p>
      </div>

      <form method="GET" className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr,auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Buscar por nome ou e-mail..." className="input h-11 py-2.5 pl-10" aria-label="Buscar clientes" />
        </div>
        <button type="submit" className="btn-dark btn-sm h-11 px-5">
          Buscar
        </button>
      </form>

      <div className="space-y-3">
        {customers.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhum cliente encontrado.</p>}
        {customers.map((customer: any) => {
          const customerOrders = ordersFor(customer);
          const paidOrders = customerOrders.filter((order: any) => order.payment_status === 'paid');
          const totalSpent = paidOrders.reduce((sum: number, order: any) => sum + Number(order.total ?? 0), 0);
          return (
            <details key={customer.id} className="card p-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{customer.full_name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {customer.email}
                    {customer.phone ? ` · ${formatPhoneBr(customer.phone)}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                  {customer.user_id && <span className="badge bg-blush text-wine-800">Conta no site</span>}
                  {customer.marketing_consent ? <span className="badge-success">Aceita marketing</span> : <span className="badge-muted">Sem consentimento</span>}
                  <span>{customerOrders.length} pedido(s)</span>
                  <span className="font-semibold text-ink">{formatBRL(totalSpent)} em compras pagas</span>
                  <span>{customer.loyalty_points} ponto(s)</span>
                </div>
              </summary>
              <div className="mt-4 grid gap-4 border-t border-wine-900/5 pt-4 text-xs md:grid-cols-[260px,1fr]">
                <dl className="space-y-2">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Cadastro</dt>
                    <dd className="text-ink-soft">{formatDateTimePt(customer.created_at)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">CPF</dt>
                    <dd className="text-ink-soft">{customer.cpf ?? 'Não informado'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Consentimento de marketing</dt>
                    <dd className="text-ink-soft">{customer.marketing_consent ? 'Sim — pode receber ofertas e lembretes de carrinho' : 'Não — não recebe comunicações de marketing'}</dd>
                  </div>
                  {customer.notes && (
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Observações internas</dt>
                      <dd className="text-ink-soft">{customer.notes}</dd>
                    </div>
                  )}
                </dl>
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Histórico de compras</p>
                  {customerOrders.length === 0 ? (
                    <p className="rounded-xl bg-cream p-3 text-ink-muted">Nenhum pedido registrado.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {customerOrders.slice(0, 8).map((order: any) => (
                        <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-3 py-2">
                          <Link href={`/admin/pedidos/${order.id}`} className="font-semibold text-wine-800 hover:underline">
                            #{order.order_number}
                          </Link>
                          <span className="text-ink-muted">{formatDatePt(order.created_at)}</span>
                          <span className="font-semibold text-ink">{formatBRL(order.total)}</span>
                          <span className={`badge border ${ORDER_STATUS_TONES[order.status as OrderStatus] ?? 'border-stone-200 bg-stone-100 text-stone-600'}`}>
                            {ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
