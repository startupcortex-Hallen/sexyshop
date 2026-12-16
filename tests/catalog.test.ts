import { describe, expect, it } from 'vitest';
import { filterAndSortProducts, parseListParam, priceBounds } from '@/lib/catalog';
import type { ProductCardData } from '@/lib/types';

function product(partial: Partial<ProductCardData> & { id: string; name: string }): ProductCardData {
  return {
    slug: partial.id,
    shortDescription: null,
    price: 50,
    compareAtPrice: null,
    discountPercent: 0,
    image: null,
    imageAlt: partial.name,
    categoryName: 'Categoria',
    categorySlug: 'categoria',
    brandName: null,
    brandSlug: null,
    stockQuantity: 5,
    isFeatured: false,
    isRecommended: false,
    isNew: false,
    salesCount: 0,
    ratingAvg: 0,
    ratingCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    variantCount: 1,
    defaultVariantId: 'v',
    defaultVariantLabel: 'Padrão',
    installmentText: null,
    pixPrice: null,
    ...partial,
  };
}

const products = [
  product({ id: 'a', name: 'Gel Excitante Sedenta', price: 29.9, categorySlug: 'excitantes', categoryName: 'Excitantes', brandSlug: 'sedenta', brandName: 'Sedenta', stockQuantity: 0, discountPercent: 0 }),
  product({ id: 'b', name: 'Vibrador Triplo Orgásmico', price: 489.9, categorySlug: 'vibradores', categoryName: 'Vibradores', stockQuantity: 2, salesCount: 7, isFeatured: true }),
  product({ id: 'c', name: 'Kit 4 Plugs Anais', price: 44.9, compareAtPrice: 89.9, discountPercent: 50, categorySlug: 'kits', categoryName: 'Kits', stockQuantity: 2, salesCount: 1 }),
  product({ id: 'd', name: 'Calcinha Renda Vermelha', price: 29.9, categorySlug: 'lingerie-e-fantasias', categoryName: 'Lingerie e Fantasias', brandName: 'Nix', brandSlug: 'nix', stockQuantity: 10, createdAt: '2026-06-01T00:00:00.000Z' }),
];

describe('filterAndSortProducts', () => {
  it('busca sem diferenciar acentos e maiúsculas', () => {
    const result = filterAndSortProducts(products, { q: 'orgasmico' });
    expect(result.items.map((p) => p.id)).toEqual(['b']);
  });

  it('busca por múltiplos termos (todos precisam aparecer)', () => {
    const result = filterAndSortProducts(products, { q: 'kit anais' });
    expect(result.items.map((p) => p.id)).toEqual(['c']);
  });

  it('filtra por categoria, marca, preço, disponibilidade e ofertas', () => {
    expect(filterAndSortProducts(products, { categories: ['excitantes'] }).items.map((p) => p.id)).toEqual(['a']);
    expect(filterAndSortProducts(products, { brands: ['nix'] }).items.map((p) => p.id)).toEqual(['d']);
    expect(filterAndSortProducts(products, { minPrice: 40, maxPrice: 100 }).items.map((p) => p.id)).toEqual(['c']);
    expect(filterAndSortProducts(products, { inStock: true }).items.some((p) => p.id === 'a')).toBe(false);
    expect(filterAndSortProducts(products, { onlyOffers: true }).items.map((p) => p.id)).toEqual(['c']);
  });

  it('ordena por relevância, preço, vendas, novidades e custo-benefício', () => {
    expect(filterAndSortProducts(products, {}).items[0].id).toBe('b');
    expect(filterAndSortProducts(products, { sort: 'menor-preco' }).items.map((p) => p.id)).toEqual(['d', 'a', 'c', 'b']);
    expect(filterAndSortProducts(products, { sort: 'maior-preco' }).items[0].id).toBe('b');
    expect(filterAndSortProducts(products, { sort: 'mais-vendidos' }).items[0].id).toBe('b');
    expect(filterAndSortProducts(products, { sort: 'novidades' }).items[0].id).toBe('d');
    expect(filterAndSortProducts(products, { sort: 'custo-beneficio' }).items[0].id).toBe('c');
  });

  it('pagina resultados e limita a página ao total de páginas', () => {
    const page1 = filterAndSortProducts(products, { perPage: 2, page: 1, sort: 'menor-preco' });
    expect(page1.items).toHaveLength(2);
    expect(page1.pages).toBe(2);
    expect(page1.total).toBe(4);
    const page99 = filterAndSortProducts(products, { perPage: 2, page: 99, sort: 'menor-preco' });
    expect(page99.page).toBe(2);
    expect(page99.items).toHaveLength(2);
  });

  it('calcula faixa de preço e interpreta parâmetros de lista', () => {
    expect(priceBounds(products)).toEqual({ min: 29, max: 490 });
    expect(parseListParam('a,b')).toEqual(['a', 'b']);
    expect(parseListParam(['a', 'b,c'])).toEqual(['a', 'b', 'c']);
    expect(parseListParam(undefined)).toEqual([]);
  });
});
