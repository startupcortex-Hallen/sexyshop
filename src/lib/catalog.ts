import type { ProductCardData } from './types';
import { normalizeText, toNumber } from './utils';

export type CatalogSort =
  | 'relevancia'
  | 'menor-preco'
  | 'maior-preco'
  | 'mais-vendidos'
  | 'novidades'
  | 'custo-beneficio'
  | 'melhor-avaliados';

export const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: 'relevancia', label: 'Relevância' },
  { value: 'mais-vendidos', label: 'Mais vendidos' },
  { value: 'menor-preco', label: 'Menor preço' },
  { value: 'maior-preco', label: 'Maior preço' },
  { value: 'novidades', label: 'Mais recentes' },
  { value: 'custo-beneficio', label: 'Melhor custo-benefício' },
  { value: 'melhor-avaliados', label: 'Melhor avaliados' },
];

export interface CatalogQueryParams {
  q?: string | null;
  categories?: string[];
  brands?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean;
  sort?: string | null;
  page?: number;
  perPage?: number;
  onlyOffers?: boolean;
}

export interface CatalogResult {
  items: ProductCardData[];
  total: number;
  page: number;
  pages: number;
  perPage: number;
}

function normalizeSort(sort?: string | null): CatalogSort {
  const found = SORT_OPTIONS.find((option) => option.value === sort);
  return found ? found.value : 'relevancia';
}

function compareBySort(sort: CatalogSort) {
  return (a: ProductCardData, b: ProductCardData): number => {
    switch (sort) {
      case 'menor-preco':
        return a.price - b.price || a.name.localeCompare(b.name, 'pt-BR');
      case 'maior-preco':
        return b.price - a.price || a.name.localeCompare(b.name, 'pt-BR');
      case 'mais-vendidos':
        return b.salesCount - a.salesCount || b.createdAt.localeCompare(a.createdAt);
      case 'novidades':
        return b.createdAt.localeCompare(a.createdAt);
      case 'custo-beneficio':
        return b.discountPercent - a.discountPercent || a.price - b.price;
      case 'melhor-avaliados':
        return b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount || b.salesCount - a.salesCount;
      case 'relevancia':
      default:
        return (
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.salesCount - a.salesCount ||
          b.createdAt.localeCompare(a.createdAt)
        );
    }
  };
}

export function filterAndSortProducts(products: ProductCardData[], params: CatalogQueryParams): CatalogResult {
  const perPage = Math.min(Math.max(params.perPage ?? 12, 1), 48);
  const sort = normalizeSort(params.sort);
  const terms = normalizeText(params.q ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const categorySet = new Set((params.categories ?? []).filter(Boolean));
  const brandSet = new Set((params.brands ?? []).filter(Boolean));
  const minPrice = params.minPrice !== null && params.minPrice !== undefined ? toNumber(params.minPrice) : null;
  const maxPrice = params.maxPrice !== null && params.maxPrice !== undefined ? toNumber(params.maxPrice) : null;

  const filtered = products.filter((product) => {
    if (params.onlyOffers && product.discountPercent <= 0) return false;
    if (categorySet.size > 0 && !categorySet.has(product.categorySlug)) return false;
    if (brandSet.size > 0 && (!product.brandSlug || !brandSet.has(product.brandSlug))) return false;
    if (minPrice !== null && product.price < minPrice) return false;
    if (maxPrice !== null && product.price > maxPrice) return false;
    if (params.inStock && product.stockQuantity <= 0) return false;
    if (terms.length > 0) {
      const haystack = normalizeText(
        [product.name, product.shortDescription ?? '', product.categoryName, product.brandName ?? ''].join(' '),
      );
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort(compareBySort(sort));
  const total = sorted.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Math.floor(params.page ?? 1)), pages);
  const start = (page - 1) * perPage;

  return {
    items: sorted.slice(start, start + perPage),
    total,
    page,
    pages,
    perPage,
  };
}

export function priceBounds(products: ProductCardData[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 };
  let min = Infinity;
  let max = 0;
  for (const product of products) {
    if (product.price < min) min = product.price;
    if (product.price > max) max = product.price;
  }
  return { min: Math.floor(min), max: Math.ceil(max) };
}

export function parseListParam(value: string | string[] | undefined | null): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : [value];
  return raw
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean);
}

export function parseNumberParam(value: string | string[] | undefined | null): number | null {
  if (!value) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const n = Number(String(raw).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
