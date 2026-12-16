import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown } from 'lucide-react';
import { deleteBrand, upsertBrand } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Marcas' };

export default async function AdminBrandsPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin.from('store_brands').select('*, store_products(count)').order('name');
  const brands = data ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Catálogo</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Marcas</h1>
        <p className="mt-1 text-sm text-ink-muted">As marcas aparecem como filtro no catálogo e nos produtos vinculados.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[340px,1fr]">
        <section className="card h-fit p-5">
          <h2 className="font-display text-xl text-ink">Nova marca</h2>
          <ActionForm action={upsertBrand} submitLabel="Criar marca" resetOnSuccess className="mt-3 space-y-3">
            <div>
              <label className="label">Nome *</label>
              <input name="name" required className="input" placeholder="Ex.: Sedenta" />
            </div>
            <div>
              <label className="label">Slug (opcional)</label>
              <input name="slug" className="input font-mono text-xs" placeholder="gerado pelo nome" />
            </div>
            <div>
              <label className="label">URL do logotipo</label>
              <input name="logo_url" className="input" placeholder="https://..." />
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 accent-wine-800" /> Ativa
            </label>
          </ActionForm>
        </section>

        <div className="space-y-3">
          {brands.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhuma marca cadastrada.</p>}
          {brands.map((brand: any) => {
            const count = Array.isArray(brand.store_products) ? Number(brand.store_products[0]?.count ?? 0) : 0;
            return (
              <details key={brand.id} className="card p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{brand.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      /{brand.slug} · {count} produto(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!brand.is_active && <span className="badge-muted">Inativa</span>}
                    <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden />
                  </div>
                </summary>
                <div className="mt-4 border-t border-wine-900/5 pt-4">
                  <ActionForm action={upsertBrand} submitLabel="Salvar marca">
                    <input type="hidden" name="id" value={brand.id} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label">Nome *</label>
                        <input name="name" defaultValue={brand.name} required className="input" />
                      </div>
                      <div>
                        <label className="label">Slug *</label>
                        <input name="slug" defaultValue={brand.slug} required className="input font-mono text-xs" />
                      </div>
                      <div>
                        <label className="label">Logotipo (URL)</label>
                        <input name="logo_url" defaultValue={brand.logo_url ?? ''} className="input" />
                      </div>
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                      <input type="checkbox" name="is_active" defaultChecked={brand.is_active} className="h-4 w-4 accent-wine-800" /> Ativa
                    </label>
                  </ActionForm>
                  <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                    <DeleteButton action={deleteBrand} id={brand.id} label="Excluir marca" confirmText={`Excluir a marca "${brand.name}"? Os produtos ficam sem marca.`} />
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
