import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown } from 'lucide-react';
import { deleteCategory, upsertCategory } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { SmartImage } from '@/components/ui/SmartImage';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Categorias' };

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin
    .from('store_categories')
    .select('*, store_products(count)')
    .order('position', { ascending: true })
    .order('name', { ascending: true });
  const categories = data ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Catálogo</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Categorias</h1>
        <p className="mt-1 text-sm text-ink-muted">Crie, edite, organize e destaque as categorias exibidas no menu e na homepage.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[340px,1fr]">
        <section className="card h-fit p-5">
          <h2 className="font-display text-xl text-ink">Nova categoria</h2>
          <ActionForm action={upsertCategory} submitLabel="Criar categoria" resetOnSuccess className="mt-3 space-y-3">
            <div>
              <label className="label">Nome *</label>
              <input name="name" required className="input" placeholder="Ex.: Lubrificantes" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Slug (opcional)</label>
                <input name="slug" className="input font-mono text-xs" placeholder="gerado pelo nome" />
              </div>
              <div>
                <label className="label">Posição</label>
                <input name="position" type="number" min={0} defaultValue={categories.length + 1} className="input" />
              </div>
            </div>
            <div>
              <label className="label">URL da imagem</label>
              <input name="image_url" className="input" placeholder="https://..." />
            </div>
            <div>
              <label className="label">Descrição</label>
              <textarea name="description" className="textarea min-h-[70px]" placeholder="Texto exibido no topo da categoria" />
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-ink-soft">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-wine-800" /> Ativa
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="is_featured" defaultChecked className="h-4 w-4 accent-wine-800" /> Exibir na home
              </label>
            </div>
          </ActionForm>
        </section>

        <div className="space-y-3">
          {categories.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhuma categoria cadastrada.</p>}
          {categories.map((category: any) => {
            const count = Array.isArray(category.store_products) ? Number(category.store_products[0]?.count ?? 0) : 0;
            return (
              <details key={category.id} className="card p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <SmartImage src={category.image_url} alt={category.name} fill sizes="44px" className="object-cover" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{category.name}</p>
                      <p className="truncate text-[11px] text-ink-muted">
                        /{category.slug} · posição {category.position} · {count} produto(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {!category.is_active && <span className="badge-muted">Inativa</span>}
                    {!category.is_featured && <span className="badge-muted">Fora da home</span>}
                    <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden />
                  </div>
                </summary>
                <div className="mt-4 border-t border-wine-900/5 pt-4">
                  <ActionForm action={upsertCategory} submitLabel="Salvar categoria">
                    <input type="hidden" name="id" value={category.id} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label">Nome *</label>
                        <input name="name" defaultValue={category.name} required className="input" />
                      </div>
                      <div>
                        <label className="label">Slug *</label>
                        <input name="slug" defaultValue={category.slug} required className="input font-mono text-xs" />
                      </div>
                      <div>
                        <label className="label">Posição</label>
                        <input name="position" type="number" min={0} defaultValue={category.position} className="input" />
                      </div>
                      <div>
                        <label className="label">URL da imagem</label>
                        <input name="image_url" defaultValue={category.image_url ?? ''} className="input" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label">Descrição</label>
                        <textarea name="description" defaultValue={category.description ?? ''} className="textarea min-h-[70px]" />
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-ink-soft sm:col-span-2">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" name="is_active" defaultChecked={category.is_active} className="h-4 w-4 accent-wine-800" /> Ativa
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" name="is_featured" defaultChecked={category.is_featured} className="h-4 w-4 accent-wine-800" /> Exibir na home
                        </label>
                      </div>
                    </div>
                  </ActionForm>
                  <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                    <DeleteButton
                      action={deleteCategory}
                      id={category.id}
                      label="Excluir categoria"
                      confirmText={`Excluir a categoria "${category.name}"? Só é possível se não houver produtos vinculados.`}
                    />
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
