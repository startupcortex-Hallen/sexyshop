import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { deleteProduct } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { SmartImage } from '@/components/ui/SmartImage';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatBRL, toNumber } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Produtos' };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const q = first(sp.q).trim();
  const categoryFilter = first(sp.categoria);
  const statusFilter = first(sp.status);

  const admin = createAdminClient();
  const settings = await getSettings();

  const categoriesPromise = admin.from('store_categories').select('id, name').order('position', { ascending: true }).order('name');
  let productsQuery = admin
    .from('store_products')
    .select(
      'id, name, slug, price, compare_at_price, stock_quantity, is_active, is_featured, is_recommended, sales_count, created_at, category_id, store_categories(name), store_product_images(url, alt, position, is_primary)',
    )
    .order('created_at', { ascending: false })
    .limit(300);

  if (q) productsQuery = productsQuery.ilike('name', `%${q}%`);
  if (categoryFilter) productsQuery = productsQuery.eq('category_id', categoryFilter);
  if (statusFilter === 'active') productsQuery = productsQuery.eq('is_active', true);
  else if (statusFilter === 'inactive') productsQuery = productsQuery.eq('is_active', false);
  else if (statusFilter === 'low') productsQuery = productsQuery.lte('stock_quantity', settings.low_stock_threshold).eq('is_active', true);
  else if (statusFilter === 'out') productsQuery = productsQuery.eq('stock_quantity', 0);

  const [{ data: categories }, { data: productsData }] = await Promise.all([categoriesPromise, productsQuery]);
  const products = productsData ?? [];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Produtos</h1>
          <p className="mt-1 text-sm text-ink-muted">{products.length} produto(s) listado(s). Gerencie preços, estoque, variações e imagens.</p>
        </div>
        <Link href="/admin/produtos/novo" className="btn-primary btn-sm px-5 py-2.5">
          <Plus className="h-4 w-4" aria-hidden /> Novo produto
        </Link>
      </div>

      <form method="GET" className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr,180px,150px,auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Buscar por nome..." className="input h-11 py-2.5 pl-10" aria-label="Buscar produto" />
        </div>
        <select name="categoria" defaultValue={categoryFilter} className="select h-11 py-2.5" aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          {(categories ?? []).map((c: any) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={statusFilter} className="select h-11 py-2.5" aria-label="Filtrar por status">
          <option value="">Todos os status</option>
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
          <option value="low">Estoque baixo</option>
          <option value="out">Esgotados</option>
        </select>
        <button type="submit" className="btn-dark btn-sm h-11 px-5">
          Filtrar
        </button>
      </form>

      <div className="card overflow-hidden">
        {products.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">Nenhum produto encontrado com esses filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-cream/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-3 py-3 font-semibold">Categoria</th>
                  <th className="px-3 py-3 font-semibold">Preço</th>
                  <th className="px-3 py-3 font-semibold">Estoque</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Vendas</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-900/5">
                {products.map((product: any) => {
                  const images = [...(product.store_product_images ?? [])].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position);
                  const stock = toNumber(product.stock_quantity);
                  const category = Array.isArray(product.store_categories) ? product.store_categories[0] : product.store_categories;
                  return (
                    <tr key={product.id} className="hover:bg-cream/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-blush">
                            <SmartImage src={images[0]?.url ?? null} alt={product.name} fill sizes="48px" className="object-cover" />
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/produtos/${product.id}`} className="line-clamp-1 font-semibold text-ink hover:text-wine-800">
                              {product.name}
                            </Link>
                            <p className="truncate text-[11px] text-ink-muted">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-soft">{category?.name ?? '—'}</td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <span className="font-semibold text-ink">{formatBRL(product.price)}</span>
                        {product.compare_at_price && (
                          <span className="block text-[11px] text-ink-muted line-through">{formatBRL(product.compare_at_price)}</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            'badge',
                            stock <= 0 ? 'bg-rose-100 text-rose-700' : stock <= settings.low_stock_threshold ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-800',
                          )}
                        >
                          {stock} un.
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          <span className={cn('badge', product.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500')}>
                            {product.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                          {product.is_featured && <span className="badge bg-blush text-wine-800">Destaque</span>}
                          {product.is_recommended && <span className="badge bg-wine-50 text-wine-700">Recomendado</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-muted">{product.sales_count}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/admin/produtos/${product.id}`} className="btn-outline btn-sm px-3.5 py-1.5 text-xs">
                            Editar
                          </Link>
                          <DeleteButton
                            action={deleteProduct}
                            id={product.id}
                            confirmText={`Excluir definitivamente o produto "${product.name}"? O histórico de pedidos mantém o nome do item, mas o produto sai do catálogo.`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
