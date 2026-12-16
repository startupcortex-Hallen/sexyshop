import Link from 'next/link';
import { PackageSearch, SlidersHorizontal } from 'lucide-react';
import { filterAndSortProducts, parseListParam, parseNumberParam, priceBounds, SORT_OPTIONS } from '@/lib/catalog';
import type { BrandRow, CategoryRow, ProductCardData } from '@/lib/types';
import { formatBRL } from '@/lib/utils';
import { ProductCard } from './ProductCard';
import { SortSelect } from './CatalogFilters';

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function pageUrl(basePath: string, sp: SearchParamsRecord, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (key === 'page' || value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
    else params.set(key, value);
  }
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

interface FilterFieldsProps {
  categories: CategoryRow[];
  brands: BrandRow[];
  selectedCategories: string[];
  selectedBrands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  bounds: { min: number; max: number };
  basePath: string;
  preserve: Record<string, string | undefined>;
  hideCategoryFilter: boolean;
}

function FilterFields({
  categories,
  brands,
  selectedCategories,
  selectedBrands,
  minPrice,
  maxPrice,
  inStock,
  bounds,
  basePath,
  preserve,
  hideCategoryFilter,
}: FilterFieldsProps) {
  return (
    <form method="GET" action={basePath} className="space-y-6">
      {Object.entries(preserve).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}

      {!hideCategoryFilter && categories.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Categorias</legend>
          <div className="space-y-2">
            {categories.map((category) => (
              <label key={category.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft transition hover:text-wine-800">
                <input
                  type="checkbox"
                  name="categoria"
                  value={category.slug}
                  defaultChecked={selectedCategories.includes(category.slug)}
                  className="h-4 w-4 rounded border-wine-900/20 accent-wine-800"
                />
                {category.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {brands.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Marcas</legend>
          <div className="space-y-2">
            {brands.map((brand) => (
              <label key={brand.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft transition hover:text-wine-800">
                <input
                  type="checkbox"
                  name="marca"
                  value={brand.slug}
                  defaultChecked={selectedBrands.includes(brand.slug)}
                  className="h-4 w-4 rounded border-wine-900/20 accent-wine-800"
                />
                {brand.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Preço</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="min"
            min={0}
            step="0.01"
            inputMode="decimal"
            placeholder={bounds.min > 0 ? String(bounds.min) : 'Mín.'}
            defaultValue={minPrice ?? ''}
            aria-label="Preço mínimo"
            className="input h-10 px-3 py-2 text-sm"
          />
          <span className="text-ink-muted">até</span>
          <input
            type="number"
            name="max"
            min={0}
            step="0.01"
            inputMode="decimal"
            placeholder={bounds.max > 0 ? String(bounds.max) : 'Máx.'}
            defaultValue={maxPrice ?? ''}
            aria-label="Preço máximo"
            className="input h-10 px-3 py-2 text-sm"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-ink-muted">
          Faixa atual: {formatBRL(bounds.min)} a {formatBRL(bounds.max)}
        </p>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Disponibilidade</legend>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
          <input type="checkbox" name="estoque" value="1" defaultChecked={inStock} className="h-4 w-4 rounded border-wine-900/20 accent-wine-800" />
          Somente produtos em estoque
        </label>
      </fieldset>

      <div className="flex flex-col gap-2">
        <button type="submit" className="btn-primary w-full py-2.5">
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Aplicar filtros
        </button>
        <Link href={basePath} className="btn-ghost w-full justify-center py-2 text-xs">
          Limpar filtros
        </Link>
      </div>
    </form>
  );
}

interface CatalogViewProps {
  products: ProductCardData[];
  categories: CategoryRow[];
  brands: BrandRow[];
  searchParams: SearchParamsRecord;
  basePath: string;
  hideCategoryFilter?: boolean;
  onlyOffers?: boolean;
  defaultSort?: string;
  emptyMessage?: string;
}

export function CatalogView({
  products,
  categories,
  brands,
  searchParams,
  basePath,
  hideCategoryFilter = false,
  onlyOffers = false,
  defaultSort = 'relevancia',
  emptyMessage = 'Nenhum produto encontrado com os filtros selecionados.',
}: CatalogViewProps) {
  const sp = searchParams;
  const q = firstParam(sp.q) ?? null;
  const selectedCategories = parseListParam(sp.categoria);
  const selectedBrands = parseListParam(sp.marca);
  const minPrice = parseNumberParam(sp.min);
  const maxPrice = parseNumberParam(sp.max);
  const inStock = firstParam(sp.estoque) === '1';
  const sortRaw = firstParam(sp.sort) || defaultSort;
  const sort = SORT_OPTIONS.some((o) => o.value === sortRaw) ? sortRaw : 'relevancia';
  const pageRaw = Number(firstParam(sp.page) ?? '1');
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  const result = filterAndSortProducts(products, {
    q,
    categories: hideCategoryFilter ? [] : selectedCategories,
    brands: selectedBrands,
    minPrice,
    maxPrice,
    inStock,
    sort,
    page,
    perPage: 12,
    onlyOffers,
  });

  const bounds = priceBounds(products);
  const preserve = {
    q: q ?? undefined,
    sort: firstParam(sp.sort) ?? undefined,
  };

  const pagesToShow: (number | 'ellipsis')[] = [];
  for (let p = 1; p <= result.pages; p++) {
    if (p === 1 || p === result.pages || Math.abs(p - result.page) <= 1) pagesToShow.push(p);
    else if (pagesToShow[pagesToShow.length - 1] !== 'ellipsis') pagesToShow.push('ellipsis');
  }

  const filterProps = {
    categories,
    brands,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    inStock,
    bounds,
    basePath,
    preserve,
    hideCategoryFilter,
  };

  return (
    <div className="container-page grid gap-8 pb-10 pt-6 lg:grid-cols-[250px,1fr]">
      <aside className="hidden lg:block">
        <div className="card sticky top-40 p-5">
          <FilterFields {...filterProps} />
        </div>
      </aside>

      <div>
        <details className="mb-5 rounded-2xl border border-wine-900/5 bg-white p-4 shadow-sm lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink">
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-wine-700" aria-hidden /> Filtros
            </span>
            <span className="text-xs font-normal text-wine-700">Abrir / fechar</span>
          </summary>
          <div className="mt-4 border-t border-wine-900/5 pt-4">
            <FilterFields {...filterProps} />
          </div>
        </details>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            <strong className="font-semibold text-ink">{result.total}</strong>{' '}
            {result.total === 1 ? 'produto encontrado' : 'produtos encontrados'}
            {q && (
              <>
                {' '}para <strong className="text-ink">“{q}”</strong>
              </>
            )}
          </p>
          <SortSelect value={sort} />
        </div>

        {result.items.length === 0 ? (
          <div className="card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-wine-700">
              <PackageSearch className="h-7 w-7" aria-hidden />
            </span>
            <p className="font-display text-xl text-ink">Nada por aqui ainda</p>
            <p className="max-w-sm text-sm text-ink-muted">{emptyMessage}</p>
            <Link href={basePath} className="btn-outline btn-sm mt-2">
              Limpar filtros
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {result.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {result.pages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Paginação">
            {result.page > 1 && (
              <Link href={pageUrl(basePath, sp, result.page - 1)} className="btn-outline btn-sm h-9 px-3">
                Anterior
              </Link>
            )}
            {pagesToShow.map((item, index) =>
              item === 'ellipsis' ? (
                <span key={`ellipsis-${index}`} className="px-1 text-sm text-ink-muted">
                  …
                </span>
              ) : (
                <Link
                  key={item}
                  href={pageUrl(basePath, sp, item)}
                  aria-current={item === result.page ? 'page' : undefined}
                  className={
                    item === result.page
                      ? 'flex h-9 w-9 items-center justify-center rounded-full bg-wine-800 text-sm font-bold text-white'
                      : 'flex h-9 w-9 items-center justify-center rounded-full border border-wine-900/10 bg-white text-sm text-ink-soft transition hover:border-wine-300 hover:text-wine-800'
                  }
                >
                  {item}
                </Link>
              ),
            )}
            {result.page < result.pages && (
              <Link href={pageUrl(basePath, sp, result.page + 1)} className="btn-outline btn-sm h-9 px-3">
                Próxima
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
