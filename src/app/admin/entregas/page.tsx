import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown, MapPin, Truck } from 'lucide-react';
import {
  deleteShippingMethod,
  deleteShippingZone,
  upsertShippingMethod,
  upsertShippingZone,
} from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatBRL } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Entregas' };

const KIND_LABELS: Record<string, string> = {
  local: 'Entrega local (cidade fixa)',
  pickup: 'Retirada',
  cep_zone: 'Envio por região de CEP',
};

function MethodFields({ method }: { method?: any }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <label className="label">Nome *</label>
        <input name="name" defaultValue={method?.name ?? ''} required className="input" placeholder="Ex.: Entrega local em Barreiras" />
      </div>
      <div>
        <label className="label">Tipo *</label>
        <select name="kind" defaultValue={method?.kind ?? 'local'} className="select">
          <option value="local">Entrega local</option>
          <option value="cep_zone">Envio por região de CEP</option>
          <option value="pickup">Retirada</option>
        </select>
      </div>
      <div className="sm:col-span-3">
        <label className="label">Descrição exibida no checkout</label>
        <input name="description" defaultValue={method?.description ?? ''} className="input" placeholder="Ex.: Entrega discreta em embalagem neutra." />
      </div>
      <div>
        <label className="label">Valor fixo (R$)</label>
        <input name="base_price" defaultValue={method ? String(Number(method.base_price)) : '0'} inputMode="decimal" className="input" />
        <p className="mt-1 text-[10px] text-ink-muted">Usado nas modalidades local e retirada.</p>
      </div>
      <div>
        <label className="label">Frete grátis acima de (R$)</label>
        <input name="free_above" defaultValue={method?.free_above !== null && method?.free_above !== undefined ? String(Number(method.free_above)) : ''} inputMode="decimal" className="input" placeholder="Vazio = padrão da loja" />
        <p className="mt-1 text-[10px] text-ink-muted">0 = sem frete grátis por valor nesta modalidade.</p>
      </div>
      <div>
        <label className="label">Ordem</label>
        <input name="position" type="number" min={0} defaultValue={method?.position ?? 0} className="input" />
      </div>
      <div>
        <label className="label">Prazo mínimo (dias)</label>
        <input name="min_days" type="number" min={0} defaultValue={method?.min_days ?? 1} className="input" />
      </div>
      <div>
        <label className="label">Prazo máximo (dias)</label>
        <input name="max_days" type="number" min={0} defaultValue={method?.max_days ?? 5} className="input" />
      </div>
      <div>
        <label className="label">Cidade (entrega local)</label>
        <input name="city" defaultValue={method?.city ?? ''} className="input" placeholder="Barreiras" />
      </div>
      <div>
        <label className="label">UF (entrega local)</label>
        <input name="state" defaultValue={method?.state ?? ''} maxLength={2} className="input uppercase" placeholder="BA" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Instruções (exibidas no checkout)</label>
        <textarea name="instructions" defaultValue={method?.instructions ?? ''} className="textarea min-h-[64px]" placeholder="Orientações sobre prazo, retirada ou entrega" />
      </div>
      <div className="sm:col-span-3">
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="is_active" defaultChecked={method?.is_active ?? true} className="h-4 w-4 accent-wine-800" /> Modalidade ativa
        </label>
      </div>
    </div>
  );
}

function ZoneFields({ methodId, zone }: { methodId?: string; zone?: any }) {
  return (
    <div className="grid gap-3 sm:grid-cols-12">
      {methodId && <input type="hidden" name="method_id" value={methodId} />}
      <div className="sm:col-span-3">
        <label className="label">Região *</label>
        <input name="name" defaultValue={zone?.name ?? ''} required className="input" placeholder="Ex.: Nordeste" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">CEP inicial *</label>
        <input name="cep_from" defaultValue={zone?.cep_from ?? ''} required className="input font-mono text-xs" placeholder="40000000" maxLength={8} />
      </div>
      <div className="sm:col-span-2">
        <label className="label">CEP final *</label>
        <input name="cep_to" defaultValue={zone?.cep_to ?? ''} required className="input font-mono text-xs" placeholder="65999999" maxLength={8} />
      </div>
      <div className="sm:col-span-1">
        <label className="label">Valor (R$) *</label>
        <input name="price" defaultValue={zone ? String(Number(zone.price)) : ''} required inputMode="decimal" className="input" />
      </div>
      <div className="sm:col-span-1">
        <label className="label">Mín. dias</label>
        <input name="min_days" type="number" min={0} defaultValue={zone?.min_days ?? 2} className="input" />
      </div>
      <div className="sm:col-span-1">
        <label className="label">Máx. dias</label>
        <input name="max_days" type="number" min={0} defaultValue={zone?.max_days ?? 8} className="input" />
      </div>
      <div className="flex items-end pb-2 sm:col-span-2">
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="is_active" defaultChecked={zone?.is_active ?? true} className="h-4 w-4 accent-wine-800" /> Ativa
        </label>
      </div>
    </div>
  );
}

export default async function AdminShippingPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const settings = await getSettings();
  const [{ data: methodsData }, { data: zonesData }] = await Promise.all([
    admin.from('store_shipping_methods').select('*').order('position', { ascending: true }),
    admin.from('store_shipping_zones').select('*').order('cep_from', { ascending: true }),
  ]);
  const methods = methodsData ?? [];
  const zones = zonesData ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Logística</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Entregas e frete</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Configure entrega local, retirada e envio por região de CEP. O frete é recalculado no servidor ao criar o pedido, usando exatamente estas regras.
        </p>
      </div>

      <div className="mb-5 rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-xs leading-relaxed text-ink-muted">
        <strong className="text-ink-soft">Regras atuais:</strong> frete grátis padrão da loja acima de <strong className="text-wine-800">{formatBRL(settings.free_shipping_threshold)}</strong> em produtos (aplicado quando o campo &quot;Frete grátis acima de&quot; da modalidade fica vazio). Para modalidades com valor próprio (ex.: 0 na retirada ou 200 na entrega local), preencha o campo na modalidade. O prazo e o valor por CEP são definidos nas regiões. A alteração do limite padrão fica em Configurações.
      </div>

      <section className="card mb-6 p-5">
        <h2 className="flex items-center gap-2 font-display text-xl text-ink">
          <Truck className="h-5 w-5 text-wine-700" aria-hidden /> Nova modalidade
        </h2>
        <ActionForm action={upsertShippingMethod} submitLabel="Criar modalidade" resetOnSuccess className="mt-3">
          <MethodFields />
        </ActionForm>
      </section>

      <div className="space-y-4">
        {methods.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhuma modalidade cadastrada.</p>}
        {methods.map((method: any) => {
          const methodZones = zones.filter((z: any) => z.method_id === method.id);
          return (
            <section key={method.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-ink">{method.name}</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {KIND_LABELS[method.kind] ?? method.kind} · {method.kind === 'cep_zone' ? `${methodZones.length} região(ões)` : formatBRL(method.base_price)} · prazo {method.min_days}–{method.max_days} dias
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={method.is_active ? 'badge-success' : 'badge-muted'}>{method.is_active ? 'Ativa' : 'Inativa'}</span>
                  <DeleteButton action={deleteShippingMethod} id={method.id} confirmText={`Excluir a modalidade "${method.name}"? As regiões vinculadas também serão removidas.`} />
                </div>
              </div>

              <details className="mt-3 rounded-xl border border-wine-900/10 bg-cream/40 p-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink-soft">
                  Editar modalidade <ChevronDown className="h-4 w-4" aria-hidden />
                </summary>
                <div className="mt-3 border-t border-wine-900/10 pt-3">
                  <ActionForm action={upsertShippingMethod} submitLabel="Salvar modalidade">
                    <input type="hidden" name="id" value={method.id} />
                    <MethodFields method={method} />
                  </ActionForm>
                </div>
              </details>

              {method.kind === 'cep_zone' && (
                <div className="mt-4 border-t border-wine-900/5 pt-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                    <MapPin className="h-4 w-4 text-wine-700" aria-hidden /> Regiões por faixa de CEP
                  </h3>
                  <div className="mt-3 space-y-2">
                    {methodZones.length === 0 && <p className="text-xs text-ink-muted">Nenhuma região cadastrada. Sem regiões, esta modalidade não aparece no checkout.</p>}
                    {methodZones.map((zone: any) => (
                      <details key={zone.id} className="rounded-xl border border-wine-900/10 bg-white p-3">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm">
                          <span className="font-medium text-ink">
                            {zone.name}{' '}
                            <span className="font-normal text-ink-muted">
                              · CEP {zone.cep_from}–{zone.cep_to} · {formatBRL(zone.price)} · {zone.min_days}–{zone.max_days} dias
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            {!zone.is_active && <span className="badge-muted">Inativa</span>}
                            <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden />
                          </span>
                        </summary>
                        <div className="mt-3 border-t border-wine-900/5 pt-3">
                          <ActionForm action={upsertShippingZone} submitLabel="Salvar região">
                            <input type="hidden" name="id" value={zone.id} />
                            <input type="hidden" name="method_id" value={method.id} />
                            <ZoneFields zone={zone} />
                          </ActionForm>
                          <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                            <DeleteButton action={deleteShippingZone} id={zone.id} label="Excluir região" confirmText={`Excluir a região "${zone.name}"?`} />
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                  <details className="mt-3 rounded-xl border border-dashed border-wine-900/15 bg-white p-3">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-wine-800">+ Nova região de CEP</summary>
                    <div className="mt-3 border-t border-wine-900/5 pt-3">
                      <ActionForm action={upsertShippingZone} submitLabel="Adicionar região" resetOnSuccess>
                        <input type="hidden" name="method_id" value={method.id} />
                        <ZoneFields />
                      </ActionForm>
                    </div>
                  </details>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
