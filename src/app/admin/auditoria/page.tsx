import { requireAdminPage } from '@/lib/admin-guard';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Auditoria' };

export default async function AdminAuditPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin.from('store_audit_logs').select('*').order('created_at', { ascending: false }).limit(150);
  const logs = data ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Segurança</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Auditoria</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Registro das operações administrativas e eventos sensíveis (produtos, pedidos, pagamentos, cupons, entregas, configurações e webhooks). Visível apenas para administradores.
        </p>
      </div>

      <div className="card overflow-hidden">
        {logs.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted">Nenhum registro de auditoria ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Data</th>
                  <th className="px-3 py-2.5 font-semibold">Ator</th>
                  <th className="px-3 py-2.5 font-semibold">Ação</th>
                  <th className="px-3 py-2.5 font-semibold">Entidade</th>
                  <th className="px-4 py-2.5 font-semibold">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-900/5">
                {logs.map((log: any) => (
                  <tr key={log.id} className="align-top hover:bg-cream/40">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-muted">{formatDateTimePt(log.created_at)}</td>
                    <td className="px-3 py-3 text-xs text-ink-soft">{log.actor_email ?? 'sistema'}</td>
                    <td className="px-3 py-3 font-mono text-[11px] font-semibold text-wine-800">{log.action}</td>
                    <td className="px-3 py-3 text-xs text-ink-soft">
                      {log.entity ?? '—'}
                      {log.entity_id ? <span className="block break-all text-[10px] text-ink-muted">{log.entity_id}</span> : null}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <details>
                        <summary className="cursor-pointer text-wine-800">Ver JSON</summary>
                        <pre className="mt-1.5 max-h-56 max-w-md overflow-auto rounded-xl bg-wine-950 p-3 text-[10px] leading-relaxed text-blush/90">{JSON.stringify(log.details, null, 2)}</pre>
                      </details>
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
