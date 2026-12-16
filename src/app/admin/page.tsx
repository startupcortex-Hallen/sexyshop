import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  Package,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES, type OrderStatus } from '@/lib/orders';
import { getEnvStatus, getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatBRL, formatDatePt, formatDateTimePt, toNumber } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Dashboard' };

interface Metrics {
  sales_today: { count: number; revenue: number };
  sales_month: { count: number; revenue: number };
  revenue_total: number;
  pending_orders: number;
  paid_orders: number;
  processing_orders: number;
  shipped_orders: number;
  delivered_orders: number;
  canceled_orders: number;
  average_ticket: number;
  customers_count: number;
  products_count: number;
  low_stock_count: number;
  abandoned_carts_count: number;
  low_stock: { id: string; name: string; slug: string; stock_quantity: number }[];
  top_products: { product_name: string; quantity: number; revenue: number }[];
  recent_orders: { id: string; order_number: number; customer_name: string; total: number; status: OrderStatus; payment_status: string; created_at: string }[];
  daily: { day: string; revenue: number; orders: number }[];
}

const EMPTY_METRICS: Metrics = {
  sales_today: { count: 0, revenue: 0 },
  sales_month: { count: 0, revenue: 0 },
  revenue_total: 0,
  pending_orders: 0,
  paid_orders: 0,
  processing_orders: 0,
  shipped_orders: 0,
  delivered_orders: 0,
  canceled_orders: 0,
  average_ticket: 0,
  customers_count: 0,
  products_count: 0,
  low_stock_count: 0,
  abandoned_carts_count: 0,
  low_stock: [],
  top_products: [],
  recent_orders: [],
  daily: [],
};

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  highlight = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Wallet;
  href?: string;
  highlight?: boolean;
}) {
  const inner = (
    <div className={cn('card flex h-full flex-col gap-2 p-4 transition', href && 'hover:-translate-y-0.5 hover:shadow-lift', highlight && 'border-wine-800 bg-gradient-to-br from-wine-900 to-wine-800 text-white')}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('text-[11px] font-bold uppercase tracking-wider', highlight ? 'text-rosegold' : 'text-ink-muted')}>{label}</span>
        <Icon className={cn('h-4 w-4', highlight ? 'text-rosegold' : 'text-wine-700')} aria-hidden />
      </div>
      <p className={cn('text-2xl font-extrabold tracking-tight', highlight ? 'text-white' : 'text-ink')}>{value}</p>
      {hint && <p className={cn('text-[11px]', highlight ? 'text-blush/75' : 'text-ink-muted')}>{hint}</p>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const [metricsRes, settings, env] = await Promise.all([
    admin.rpc('store_dashboard_metrics'),
    getSettings(),
    Promise.resolve(getEnvStatus()),
  ]);

  const metrics: Metrics = { ...EMPTY_METRICS, ...((metricsRes.data as Partial<Metrics> | null) ?? {}) };
  const salesToday = metrics.sales_today ?? { count: 0, revenue: 0 };
  const salesMonth = metrics.sales_month ?? { count: 0, revenue: 0 };
  const maxDaily = Math.max(1, ...metrics.daily.map((d) => toNumber(d.revenue)));
  const paymentPending = !env.infinitePayHandle;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Visão geral</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-muted">Dados reais calculados a partir dos pedidos, estoque e clientes da loja.</p>
        </div>
        <Link href="/admin/pedidos?status=pending" className="btn-outline btn-sm py-2.5">
          <Bell className="h-4 w-4" aria-hidden /> {metrics.pending_orders} pedido(s) aguardando pagamento
        </Link>
      </div>

      {paymentPending && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              <strong>Pagamento online pendente de configuração:</strong> defina <code>INFINITEPAY_HANDLE</code> (e recomendamos <code>INFINITEPAY_API_KEY</code>) para ativar o checkout. Sem isso, os clientes não conseguem gerar o link de pagamento.
            </span>
          </p>
          <Link href="/admin/configuracoes" className="btn-dark btn-sm shrink-0 py-2">
            Ver configuração <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        <MetricCard label="Vendas do dia" value={formatBRL(salesToday.revenue)} hint={`${salesToday.count} pedido(s) pago(s) hoje`} icon={Wallet} highlight />
        <MetricCard label="Vendas do mês" value={formatBRL(salesMonth.revenue)} hint={`${salesMonth.count} pedido(s) pagos no mês`} icon={TrendingUp} />
        <MetricCard label="Faturamento total" value={formatBRL(metrics.revenue_total)} hint="Soma dos pedidos pagos" icon={BarChart3} />
        <MetricCard label="Ticket médio" value={formatBRL(metrics.average_ticket)} hint="Média dos pedidos pagos" icon={Award} />
        <MetricCard label="Pedidos pendentes" value={String(metrics.pending_orders)} hint="Aguardando pagamento" icon={ShoppingCart} href="/admin/pedidos?status=pending" />
        <MetricCard label="Pedidos pagos" value={String(metrics.paid_orders)} hint="Prontos para separar" icon={ShoppingBag} href="/admin/pedidos?status=paid" />
        <MetricCard label="Em preparação" value={String(metrics.processing_orders)} hint="Separando pedidos" icon={Package} href="/admin/pedidos?status=processing" />
        <MetricCard label="Enviados" value={String(metrics.shipped_orders)} hint={`${metrics.delivered_orders} entregue(s)`} icon={Truck} href="/admin/pedidos?status=shipped" />
        <MetricCard label="Clientes cadastrados" value={String(metrics.customers_count)} hint="Compradores únicos" icon={Users} href="/admin/clientes" />
        <MetricCard label="Produtos ativos" value={String(metrics.products_count)} hint="No catálogo" icon={Package} href="/admin/produtos" />
        <MetricCard label="Estoque baixo" value={String(metrics.low_stock_count)} hint={`Limite: ${settings.low_stock_threshold} un.`} icon={AlertTriangle} href="/admin/produtos?status=low" />
        <MetricCard label="Carrinhos abandonados" value={String(metrics.abandoned_carts_count)} hint="Com consentimento de contato" icon={ShoppingBag} href="/admin/notificacoes" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr,0.85fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl text-ink">Faturamento dos últimos 7 dias</h2>
            <span className="text-[11px] text-ink-muted">Pedidos pagos por dia</span>
          </div>
          <div className="mt-5 flex h-44 items-end gap-2 sm:gap-4">
            {metrics.daily.map((day) => {
              const height = Math.max(4, Math.round((toNumber(day.revenue) / maxDaily) * 100));
              return (
                <div key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] font-semibold text-ink-soft">{toNumber(day.revenue) > 0 ? formatBRL(day.revenue) : ''}</span>
                  <div className="w-full max-w-[42px] rounded-t-lg bg-gradient-to-t from-wine-800 to-rosegold transition-all" style={{ height: `${height}%` }} title={`${day.orders} pedido(s)`} />
                  <span className="text-[10px] text-ink-muted">{formatDatePt(day.day).slice(0, 5)}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-xl text-ink">Produtos mais vendidos</h2>
          {metrics.top_products.length === 0 ? (
            <p className="mt-3 rounded-xl bg-cream p-4 text-xs leading-relaxed text-ink-muted">
              Ainda não há vendas pagas. Quando os primeiros pedidos forem confirmados, o ranking real aparece aqui.
            </p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {metrics.top_products.map((product, index) => (
                <li key={product.product_name} className="flex items-center gap-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-bold text-wine-800">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-ink-soft">{product.product_name}</span>
                  <span className="shrink-0 text-xs text-ink-muted">{product.quantity} un.</span>
                  <span className="shrink-0 text-sm font-bold text-wine-900">{formatBRL(product.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.25fr,0.75fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-wine-900/5 px-5 py-4">
            <h2 className="font-display text-xl text-ink">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="text-xs font-semibold text-wine-800 hover:underline">
              Ver todos
            </Link>
          </div>
          {metrics.recent_orders.length === 0 ? (
            <p className="p-5 text-sm text-ink-muted">Nenhum pedido recebido ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Pedido</th>
                    <th className="px-3 py-2.5 font-semibold">Cliente</th>
                    <th className="px-3 py-2.5 font-semibold">Total</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wine-900/5">
                  {metrics.recent_orders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream/40">
                      <td className="px-5 py-3">
                        <Link href={`/admin/pedidos/${order.id}`} className="font-semibold text-wine-800 hover:underline">
                          #{order.order_number}
                        </Link>
                      </td>
                      <td className="max-w-[160px] truncate px-3 py-3 text-ink-soft">{order.customer_name}</td>
                      <td className="px-3 py-3 font-semibold text-ink">{formatBRL(order.total)}</td>
                      <td className="px-3 py-3">
                        <span className={cn('badge border', ORDER_STATUS_TONES[order.status] ?? 'border-stone-200 bg-stone-100 text-stone-600')}>
                          {ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right text-xs text-ink-muted">{formatDateTimePt(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl text-ink">Estoque baixo</h2>
            <Link href="/admin/produtos?status=low" className="text-xs font-semibold text-wine-800 hover:underline">
              Ver produtos
            </Link>
          </div>
          {metrics.low_stock.length === 0 ? (
            <p className="mt-3 rounded-xl bg-emerald-50 p-4 text-xs text-emerald-800">Nenhum produto ativo com estoque baixo no momento.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {metrics.low_stock.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-2 rounded-xl bg-cream px-3.5 py-2.5 text-sm">
                  <Link href={`/admin/produtos/${product.id}`} className="min-w-0 flex-1 truncate font-medium text-ink hover:text-wine-800">
                    {product.name}
                  </Link>
                  <span className={cn('badge shrink-0', toNumber(product.stock_quantity) <= 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800')}>
                    {product.stock_quantity} un.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
