import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES, PAYMENT_STATUS_LABELS, type OrderStatus } from '@/lib/orders';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatBRL, formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Pedidos' };

type SP = Promise<Record<string, string | string[] | undefined>>;

const STATUS_TABS: { value: string; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'pending', label: 'Aguardando pagamento' },
  { value: 'paid', label: 'Pagos' },
  { value: 'processing', label: 'Em preparação' },
  { value: 'shipped', label: 'Enviados' },
  { value: 'delivered', label: 'Entregues' },
  { value: 'canceled', label: 'Cancelados' },
  { value: 'refunded', label: 'Estornados' },
];

export default async function AdminOrdersPage({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const statusFilter = first(sp.status);
  const q = first(sp.q).trim();

  const admin = createAdminClient();
  let query = admin
    .from('store_orders')
    .select('id, order_number, customer_name, customer_email, total, status, payment_status, created_at, shipping_method_name')
    .order('created_at', { ascending: false })
    .limit(100);

  if (statusFilter && STATUS_TABS.some((tab) => tab.value === statusFilter)) query = query.eq('status', statusFilter);
  if (q) {
    const safe = q.replace(/[,()%]/g, ' ').trim();
    if (/^\d+$/.test(safe)) query = query.eq('order_number', Number(safe));
    else if (safe) query = query.or(`customer_name.ilike.%${safe}%,customer_email.ilike.%${safe}%`);
  }

  const { data: orders } = await query;

  const buildHref = (status: string) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    const qs = params.toString();
    return qs ? `/admin/pedidos?${qs}` : '/admin/pedidos';
  };

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Vendas</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Pedidos</h1>
        <p className="mt-1 text-sm text-ink-muted">Acompanhe pagamentos, separe, envie e concilie pedidos. Os pedidos aguardando pagamento expiram automaticamente conforme a configuração da loja.</p>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.value}
            href={buildHref(tab.value)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              statusFilter === tab.value ? 'border-wine-800 bg-wine-800 text-white' : 'border-wine-900/10 bg-white text-ink-soft hover:border-wine-300 hover:text-wine-800',
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form method="GET" className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr,170px,auto]">
        {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Nº do pedido, nome ou e-mail do cliente..." className="input h-11 py-2.5 pl-10" aria-label="Buscar pedidos" />
        </div>
        <span className="hidden sm:block" />
        <button type="submit" className="btn-dark btn-sm h-11 px-5">
          Buscar
        </button>
      </form>

      <div className="card overflow-hidden">
        {(orders ?? []).length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">Nenhum pedido encontrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pedido</th>
                  <th className="px-3 py-3 font-semibold">Cliente</th>
                  <th className="px-3 py-3 font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Pagamento</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-900/5">
                {(orders ?? []).map((order: any) => (
                  <tr key={order.id} className="hover:bg-cream/40">
                    <td className="px-4 py-3">
                      <Link href={`/admin/pedidos/${order.id}`} className="font-semibold text-wine-800 hover:underline">
                        #{order.order_number}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{order.customer_name}</p>
                      <p className="text-[11px] text-ink-muted">{order.customer_email}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold text-ink">{formatBRL(order.total)}</td>
                    <td className="px-3 py-3 text-xs text-ink-soft">{PAYMENT_STATUS_LABELS[order.payment_status as keyof typeof PAYMENT_STATUS_LABELS] ?? order.payment_status}</td>
                    <td className="px-3 py-3">
                      <span className={cn('badge border', ORDER_STATUS_TONES[order.status as OrderStatus] ?? 'border-stone-200 bg-stone-100 text-stone-600')}>
                        {ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-muted">{formatDateTimePt(order.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/pedidos/${order.id}`} className="btn-outline btn-sm px-3.5 py-1.5 text-xs">
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
