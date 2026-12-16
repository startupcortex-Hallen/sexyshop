import { requireAdminPage } from '@/lib/admin-guard';
import { getAbandonedCarts } from '@/lib/automations';
import { getEnvStatus, getSiteUrl } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { NotificationQueueActions, RetryNotificationButton } from '@/components/admin/AdminActionButtons';
import { formatDateTimePt } from '@/lib/utils';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Notificações e automações' };

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente',
  sent: 'Enviada',
  failed: 'Falhou',
  skipped: 'Ignorada (sem provedor)',
};

const STATUS_CLASSES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  sent: 'bg-emerald-50 text-emerald-800',
  failed: 'bg-rose-100 text-rose-700',
  skipped: 'bg-stone-100 text-stone-600',
};

const TEMPLATE_LABELS: Record<string, string> = {
  order_created: 'Pedido criado',
  payment_confirmed: 'Pagamento confirmado',
  admin_new_paid_order: 'Novo pedido pago (admin)',
  order_shipped: 'Pedido enviado',
  order_delivered: 'Pedido entregue',
  order_canceled: 'Pedido cancelado',
  abandoned_cart: 'Carrinho abandonado',
  low_stock: 'Alerta de estoque baixo',
  admin_new_review: 'Nova avaliação (admin)',
  admin_payment_review: 'Revisão de pagamento (admin)',
};

export default async function AdminNotificationsPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const env = getEnvStatus();
  const siteUrl = getSiteUrl();

  const [{ data: notificationsData }, carts] = await Promise.all([
    admin.from('store_notifications').select('*').order('created_at', { ascending: false }).limit(60),
    getAbandonedCarts(12),
  ]);
  const notifications = notificationsData ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Automações</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Notificações e automações</h1>
          <p className="mt-1 text-sm text-ink-muted">Fila de mensagens com linguagem discreta (sem nomes de produtos), lembretes de carrinho com consentimento e alertas de estoque.</p>
        </div>
        <NotificationQueueActions />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="card p-4 text-xs leading-relaxed">
          <p className="text-sm font-semibold text-ink">E-mail transacional (Resend)</p>
          <p className={cn('mt-1 font-semibold', env.resend && env.emailFrom ? 'text-emerald-700' : 'text-amber-700')}>
            {env.resend && env.emailFrom ? 'Configurado' : 'Pendente: RESEND_API_KEY e EMAIL_FROM'}
          </p>
          <p className="mt-1 text-ink-muted">Sem provedor, as notificações ficam como &quot;Ignorada&quot; na fila e podem ser reenviadas depois de configurar.</p>
        </div>
        <div className="card p-4 text-xs leading-relaxed">
          <p className="text-sm font-semibold text-ink">WhatsApp Cloud API (opcional)</p>
          <p className={cn('mt-1 font-semibold', env.whatsappCloud ? 'text-emerald-700' : 'text-amber-700')}>
            {env.whatsappCloud ? 'Configurado' : 'Pendente: WHATSAPP_TOKEN e WHATSAPP_PHONE_NUMBER_ID'}
          </p>
          <p className="mt-1 text-ink-muted">Também é possível atender manualmente pelo WhatsApp usando o botão do site e o número da loja.</p>
        </div>
        <div className="card p-4 text-xs leading-relaxed">
          <p className="text-sm font-semibold text-ink">Cron das automações</p>
          <p className={cn('mt-1 font-semibold', env.cronSecret ? 'text-emerald-700' : 'text-amber-700')}>{env.cronSecret ? 'CRON_SECRET definido' : 'Pendente: CRON_SECRET'}</p>
          <p className="mt-1 break-all text-ink-muted">
            Endpoint: <code>{siteUrl}/api/cron/automations</code> com header <code>Authorization: Bearer $CRON_SECRET</code>. Agende a cada 15–60 minutos (ex.: Vercel Cron). Você também pode executar manualmente pelo botão acima.
          </p>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-wine-900/5 px-5 py-4">
          <h2 className="font-display text-xl text-ink">Fila de notificações ({notifications.length})</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Modelos: pedido criado, pagamento confirmado, envio, entrega, cancelamento, carrinho abandonado, estoque baixo e avisos administrativos.</p>
        </div>
        {notifications.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted">Nenhuma notificação gerada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Data</th>
                  <th className="px-3 py-2.5 font-semibold">Modelo</th>
                  <th className="px-3 py-2.5 font-semibold">Canal</th>
                  <th className="px-3 py-2.5 font-semibold">Destinatário</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-900/5">
                {notifications.map((n: any) => (
                  <tr key={n.id} className="align-top hover:bg-cream/40">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-muted">{formatDateTimePt(n.created_at)}</td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{TEMPLATE_LABELS[n.template] ?? n.template}</p>
                      <details className="mt-1">
                        <summary className="cursor-pointer text-[11px] text-wine-800">Ver mensagem</summary>
                        <div className="mt-1.5 max-w-md rounded-xl bg-cream p-3 text-xs leading-relaxed text-ink-soft">
                          <p className="font-semibold text-ink">{n.subject}</p>
                          <p className="mt-1 whitespace-pre-line">{n.body}</p>
                        </div>
                      </details>
                    </td>
                    <td className="px-3 py-3 text-xs uppercase text-ink-soft">{n.channel}</td>
                    <td className="max-w-[180px] break-all px-3 py-3 text-xs text-ink-soft">{n.recipient ?? '—'}</td>
                    <td className="px-3 py-3">
                      <span className={cn('badge', STATUS_CLASSES[n.status] ?? 'bg-stone-100 text-stone-600')}>{STATUS_LABELS[n.status] ?? n.status}</span>
                      {n.error && <p className="mt-1 max-w-[200px] text-[10px] leading-snug text-rose-600">{n.error}</p>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {(n.status === 'failed' || n.status === 'skipped') && <RetryNotificationButton id={n.id} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-wine-900/5 px-5 py-4">
          <h2 className="font-display text-xl text-ink">Carrinhos abandonados ({carts.length})</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Somente carrinhos com e-mail e consentimento de marketing recebem lembrete automático (após {`o período configurado`} de inatividade). Sem consentimento, o carrinho aparece apenas de forma anônima para fins de melhoria da loja, sem contato.
          </p>
        </div>
        {carts.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted">Nenhum carrinho ativo ou abandonado com itens sincronizados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Contato</th>
                  <th className="px-3 py-2.5 font-semibold">Itens</th>
                  <th className="px-3 py-2.5 font-semibold">Consentimento</th>
                  <th className="px-3 py-2.5 font-semibold">Última atividade</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Lembrete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-900/5">
                {carts.map((cart: any) => {
                  const itemCount = Array.isArray(cart.store_cart_items) ? cart.store_cart_items.reduce((sum: number, item: any) => sum + Number(item.quantity ?? 0), 0) : 0;
                  return (
                    <tr key={cart.id}>
                      <td className="px-4 py-3 text-xs text-ink-soft">{cart.contact_email ?? <span className="text-ink-muted">Anônimo</span>}</td>
                      <td className="px-3 py-3 text-xs text-ink-soft">{itemCount} unidade(s)</td>
                      <td className="px-3 py-3 text-xs">{cart.marketing_consent ? <span className="badge-success">Sim</span> : <span className="badge-muted">Não</span>}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-muted">{formatDateTimePt(cart.last_activity_at)}</td>
                      <td className="px-3 py-3 text-xs text-ink-soft">{cart.status === 'abandoned' ? 'Abandonado' : 'Ativo'}</td>
                      <td className="px-4 py-3 text-xs text-ink-muted">{cart.reminded_at ? formatDateTimePt(cart.reminded_at) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
