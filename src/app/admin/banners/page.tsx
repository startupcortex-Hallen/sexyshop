import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown } from 'lucide-react';
import { deleteBanner, upsertBanner } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { SmartImage } from '@/components/ui/SmartImage';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Banners' };

const PLACEMENT_LABELS: Record<string, string> = {
  hero: 'Hero (carrossel principal)',
  secondary: 'Secundário (cards na home)',
  strip: 'Faixa (reservado)',
};

function toLocalInput(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function BannerFields({ banner }: { banner?: any }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label">Título *</label>
        <input name="title" defaultValue={banner?.title ?? ''} required className="input" placeholder="Título exibido no banner" />
      </div>
      <div>
        <label className="label">Selo (badge)</label>
        <input name="badge" defaultValue={banner?.badge ?? ''} className="input" placeholder="Ex.: Oferta" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Subtítulo</label>
        <input name="subtitle" defaultValue={banner?.subtitle ?? ''} className="input" placeholder="Texto de apoio" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Descrição (cards secundários)</label>
        <textarea name="description" defaultValue={banner?.description ?? ''} className="textarea min-h-[60px]" />
      </div>
      <div>
        <label className="label">URL da imagem</label>
        <input name="image_url" defaultValue={banner?.image_url ?? ''} className="input" placeholder="https://..." />
      </div>
      <div>
        <label className="label">URL da imagem mobile (opcional)</label>
        <input name="mobile_image_url" defaultValue={banner?.mobile_image_url ?? ''} className="input" placeholder="https://..." />
      </div>
      <div>
        <label className="label">Texto do botão (CTA)</label>
        <input name="cta_label" defaultValue={banner?.cta_label ?? ''} className="input" placeholder="Ex.: Ver ofertas" />
      </div>
      <div>
        <label className="label">Link do botão (CTA)</label>
        <input name="cta_url" defaultValue={banner?.cta_url ?? ''} className="input" placeholder="/produtos ou /produto/slug" />
      </div>
      <div>
        <label className="label">Posição (local) *</label>
        <select name="placement" defaultValue={banner?.placement ?? 'hero'} className="select">
          <option value="hero">Hero — carrossel principal</option>
          <option value="secondary">Secundário — cards na home</option>
          <option value="strip">Faixa (reservado)</option>
        </select>
      </div>
      <div>
        <label className="label">Ordem</label>
        <input name="position" type="number" min={0} defaultValue={banner?.position ?? 0} className="input" />
      </div>
      <div>
        <label className="label">Início (opcional)</label>
        <input name="starts_at" type="datetime-local" defaultValue={toLocalInput(banner?.starts_at ?? null)} className="input" />
      </div>
      <div>
        <label className="label">Término (opcional)</label>
        <input name="ends_at" type="datetime-local" defaultValue={toLocalInput(banner?.ends_at ?? null)} className="input" />
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-soft sm:col-span-2">
        <input type="checkbox" name="is_active" defaultChecked={banner?.is_active ?? true} className="h-4 w-4 accent-wine-800" /> Banner ativo
      </label>
    </div>
  );
}

export default async function AdminBannersPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin.from('store_banners').select('*').order('placement').order('position').order('created_at');
  const banners = data ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Conteúdo da homepage</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Banners</h1>
        <p className="mt-1 text-sm text-ink-muted">Altere banners, textos, imagens e links da homepage sem mexer no código. Banners &quot;hero&quot; viram slides do carrossel; &quot;secundários&quot; aparecem em cards.</p>
      </div>

      <section className="card mb-5 p-5">
        <h2 className="font-display text-xl text-ink">Novo banner</h2>
        <ActionForm action={upsertBanner} submitLabel="Criar banner" resetOnSuccess className="mt-3">
          <BannerFields />
        </ActionForm>
      </section>

      <div className="space-y-3">
        {banners.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhum banner cadastrado.</p>}
        {banners.map((banner: any) => (
          <details key={banner.id} className="card p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-blush">
                  <SmartImage src={banner.image_url} alt={banner.title} fill sizes="80px" className="object-cover" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{banner.title}</p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {PLACEMENT_LABELS[banner.placement] ?? banner.placement} · ordem {banner.position}
                    {banner.ends_at ? ` · até ${formatDateTimePt(banner.ends_at)}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {!banner.is_active && <span className="badge-muted">Inativo</span>}
                <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden />
              </div>
            </summary>
            <div className="mt-4 border-t border-wine-900/5 pt-4">
              <ActionForm action={upsertBanner} submitLabel="Salvar banner">
                <input type="hidden" name="id" value={banner.id} />
                <BannerFields banner={banner} />
              </ActionForm>
              <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                <DeleteButton action={deleteBanner} id={banner.id} label="Excluir banner" confirmText={`Excluir o banner "${banner.title}"?`} />
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
