import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown } from 'lucide-react';
import { deletePromotion, upsertPromotion } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Promoções' };

function toLocalInput(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function PromotionFields({ promotion, categories }: { promotion?: any; categories: { id: string; name: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label">Título *</label>
        <input name="title" defaultValue={promotion?.title ?? ''} required className="input" placeholder="Ex.: Semana do casal" />
      </div>
      <div>
        <label className="label">Desconto (%) *</label>
        <input name="discount_percent" defaultValue={promotion ? String(Number(promotion.discount_percent)) : ''} required inputMode="decimal" className="input" placeholder="Ex.: 10" />
      </div>
      <div>
        <label className="label">Categoria</label>
        <select name="category_id" defaultValue={promotion?.category_id ?? ''} className="select">
          <option value="">Todos os produtos</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end pb-2">
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="is_active" defaultChecked={promotion?.is_active ?? true} className="h-4 w-4 accent-wine-800" /> Promoção ativa
        </label>
      </div>
      <div>
        <label className="label">Início (opcional)</label>
        <input name="starts_at" type="datetime-local" defaultValue={toLocalInput(promotion?.starts_at ?? null)} className="input" />
      </div>
      <div>
        <label className="label">Término (opcional)</label>
        <input name="ends_at" type="datetime-local" defaultValue={toLocalInput(promotion?.ends_at ?? null)} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Descrição (uso interno)</label>
        <textarea name="description" defaultValue={promotion?.description ?? ''} className="textarea min-h-[64px]" placeholder="Anotações da campanha" />
      </div>
    </div>
  );
}

export default async function AdminPromotionsPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const [{ data: promotionsData }, { data: categoriesData }] = await Promise.all([
    admin.from('store_promotions').select('*, store_categories(name)').order('created_at', { ascending: false }).limit(100),
    admin.from('store_categories').select('id, name').order('position', { ascending: true }),
  ]);
  const promotions = promotionsData ?? [];
  const categories = (categoriesData ?? []) as { id: string; name: string }[];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Marketing</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Promoções</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Descontos percentuais programados aplicados automaticamente sobre o preço dos produtos (por categoria ou em todo o catálogo) durante o período definido. O preço com desconto é calculado no servidor no carrinho e no pedido.
        </p>
      </div>

      <section className="card mb-5 p-5">
        <h2 className="font-display text-xl text-ink">Nova promoção</h2>
        <ActionForm action={upsertPromotion} submitLabel="Criar promoção" resetOnSuccess className="mt-3">
          <PromotionFields categories={categories} />
        </ActionForm>
      </section>

      <div className="space-y-3">
        {promotions.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhuma promoção cadastrada. As ofertas atuais do catálogo usam o preço &quot;de&quot; dos produtos.</p>}
        {promotions.map((promotion: any) => {
          const now = Date.now();
          const notStarted = promotion.starts_at && new Date(promotion.starts_at).getTime() > now;
          const ended = promotion.ends_at && new Date(promotion.ends_at).getTime() <= now;
          const running = promotion.is_active && !notStarted && !ended;
          const category = Array.isArray(promotion.store_categories) ? promotion.store_categories[0] : promotion.store_categories;
          return (
            <details key={promotion.id} className="card p-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-ink">{promotion.title}</span>
                  <span className="badge-wine">-{Number(promotion.discount_percent)}%</span>
                  <span className="badge-muted">{category?.name ?? 'Todo o catálogo'}</span>
                  <span className={cn('badge', running ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500')}>
                    {running ? 'Em vigência' : !promotion.is_active ? 'Inativa' : notStarted ? 'Agendada' : 'Encerrada'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                  {promotion.starts_at && <span>Início {formatDateTimePt(promotion.starts_at)}</span>}
                  {promotion.ends_at && <span>Fim {formatDateTimePt(promotion.ends_at)}</span>}
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </div>
              </summary>
              <div className="mt-4 border-t border-wine-900/5 pt-4">
                <ActionForm action={upsertPromotion} submitLabel="Salvar promoção">
                  <input type="hidden" name="id" value={promotion.id} />
                  <PromotionFields promotion={promotion} categories={categories} />
                </ActionForm>
                <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                  <DeleteButton action={deletePromotion} id={promotion.id} label="Excluir promoção" confirmText={`Excluir a promoção "${promotion.title}"?`} />
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
