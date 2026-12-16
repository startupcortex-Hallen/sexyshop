import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { ExternalLink, Eye, EyeOff } from 'lucide-react';
import { updateHomepageSection } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Homepage' };

const SECTION_INFO: Record<string, string> = {
  hero: 'Carrossel principal com os banners da posição "hero". Edite os banners na página Banners.',
  benefits: 'Faixa de benefícios com 4 itens (config.items: [{icon, title, text}]). Ícones: shield, truck, credit-card, message-circle, sparkles, badge-percent, headphones, heart.',
  categories: 'Grade de categorias com imagem (categorias marcadas com "Exibir na home").',
  secondary_banners: 'Cards de banners da posição "secundário". Edite na página Banners.',
  offers: 'Produtos com desconto real (preço "de" ou promoção ativa). config.limit define a quantidade.',
  featured: 'Produtos marcados como "Destaque na home". config.limit define a quantidade.',
  best_sellers: 'Produtos ordenados pelas vendas reais confirmadas. Sem vendas, usa destaques e novidades.',
  new_arrivals: 'Produtos mais recentes do catálogo. config.limit define a quantidade.',
  kits: 'Produtos da categoria Kits. config.limit define a quantidade.',
  recommended: 'Produtos marcados como "Recomendado". config.limit define a quantidade.',
  store_benefits: 'Cards de diferenciais da loja (config.items: [{title, text}]).',
  newsletter: 'Bloco de cadastro na newsletter.',
};

export default async function AdminHomePage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin.from('store_homepage_sections').select('*').order('position', { ascending: true });
  const sections = data ?? [];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Conteúdo da homepage</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Seções da home</h1>
          <p className="mt-1 text-sm text-ink-muted">Altere ordem, visibilidade, títulos e configurações de cada seção sem modificar código.</p>
        </div>
        <Link href="/" target="_blank" className="btn-outline btn-sm py-2.5">
          <ExternalLink className="h-4 w-4" aria-hidden /> Ver homepage
        </Link>
      </div>

      <div className="mb-5 rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-xs leading-relaxed text-ink-muted">
        A ordem das seções é definida pelo campo <strong>Posição</strong> (menor primeiro). Seções ocultas não são renderizadas. A configuração avançada é um objeto JSON — exemplos: {'{"limit": 8}'} para limitar produtos, {'{"items": [...]}'} nos blocos de benefícios. Se a lista de ofertas ficar vazia (nenhum desconto ativo), a seção é ocultada automaticamente.
      </div>

      <div className="space-y-4">
        {sections.map((section: any) => (
          <section key={section.id} className="card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl text-ink">
                  {section.is_visible ? <Eye className="h-4 w-4 text-emerald-600" aria-hidden /> : <EyeOff className="h-4 w-4 text-stone-400" aria-hidden />}
                  {section.title || section.section_key}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-ink-muted">section_key: {section.section_key} · posição {section.position}</p>
              </div>
              <span className={section.is_visible ? 'badge-success' : 'badge-muted'}>{section.is_visible ? 'Visível' : 'Oculta'}</span>
            </div>
            <p className="mb-4 rounded-xl bg-cream px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">{SECTION_INFO[section.section_key] ?? 'Seção personalizada.'}</p>
            <ActionForm action={updateHomepageSection} submitLabel="Salvar seção">
              <input type="hidden" name="id" value={section.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Título</label>
                  <input name="title" defaultValue={section.title ?? ''} className="input" placeholder="Deixe vazio para usar o padrão" />
                </div>
                <div>
                  <label className="label">Subtítulo</label>
                  <input name="subtitle" defaultValue={section.subtitle ?? ''} className="input" placeholder="Opcional" />
                </div>
                <div>
                  <label className="label">Posição</label>
                  <input name="position" type="number" min={0} defaultValue={section.position} className="input" />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm text-ink-soft">
                    <input type="checkbox" name="is_visible" defaultChecked={section.is_visible} className="h-4 w-4 accent-wine-800" /> Seção visível na home
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Configuração avançada (JSON)</label>
                  <textarea name="config" defaultValue={JSON.stringify(section.config ?? {}, null, 2)} className="textarea min-h-[90px] font-mono text-xs" spellCheck={false} />
                </div>
              </div>
            </ActionForm>
          </section>
        ))}
      </div>
    </div>
  );
}
