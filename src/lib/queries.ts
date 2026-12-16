import { cache } from 'react';
import { getSettings } from './settings';
import { createAdminClient } from './supabase/admin';
import { discountPercent, effectivePriceFor, formatInstallments, pixPriceFor, pricingFromSettings } from './pricing';
import type {
  BannerRow,
  BrandRow,
  CategoryRow,
  HomepageSectionRow,
  PricingConfig,
  ProductCardData,
  ProductDetail,
  ReviewDisplay,
  Settings,
  VariantDisplay,
} from './types';
import { displayAuthorName, round2, toNumber } from './utils';

interface PromoRow {
  category_id: string | null;
  discount_percent: number;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active?: boolean;
}

const NEW_PRODUCT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const COMPLEMENT_HINTS: Record<string, string[]> = {
  lubrificantes: ['bem-estar-e-autocuidado', 'excitantes', 'oral'],
  anal: ['lubrificantes', 'bem-estar-e-autocuidado', 'kits'],
  vibradores: ['lubrificantes', 'excitantes', 'bem-estar-e-autocuidado'],
  excitantes: ['lubrificantes', 'oral', 'bem-estar-e-autocuidado'],
  'para-eles': ['lubrificantes', 'oral', 'kits'],
  afrodisiacos: ['excitantes', 'bem-estar-e-autocuidado', 'brincadeiras'],
  bolinhas: ['oral', 'excitantes', 'brincadeiras'],
  oral: ['excitantes', 'lubrificantes', 'brincadeiras'],
  brincadeiras: ['excitantes', 'afrodisiacos', 'bem-estar-e-autocuidado'],
  'fetiche-e-acessorios': ['lingerie-e-fantasias', 'lubrificantes', 'bem-estar-e-autocuidado'],
  proteses: ['lubrificantes', 'lingerie-e-fantasias', 'kits'],
  kits: ['bem-estar-e-autocuidado', 'lubrificantes', 'oral'],
  'lingerie-e-fantasias': ['bem-estar-e-autocuidado', 'fetiche-e-acessorios', 'excitantes'],
  'bem-estar-e-autocuidado': ['excitantes', 'lubrificantes', 'lingerie-e-fantasias'],
};

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function promotionPercentFor(promos: PromoRow[], categoryId: string | null | undefined): number {
  if (!categoryId) return 0;
  let max = 0;
  for (const promo of promos) {
    if (promo.category_id === null || promo.category_id === categoryId) {
      max = Math.max(max, toNumber(promo.discount_percent));
    }
  }
  return max;
}

function effectiveAndCompare(basePrice: number, compareAt: number | null | undefined, promoPercent: number) {
  const base = round2(toNumber(basePrice));
  const effective = effectivePriceFor(base, promoPercent);
  const compare = Math.max(toNumber(compareAt), promoPercent > 0 ? base : 0);
  return { effective, compareAt: compare > effective ? round2(compare) : null };
}

function sortImages(images: any[] | null | undefined) {
  return [...(images ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return toNumber(a.position) - toNumber(b.position);
  });
}

function mapProductCard(raw: any, promos: PromoRow[], pricing: PricingConfig): ProductCardData {
  const category = firstRelation(raw.store_categories);
  const brand = firstRelation(raw.store_brands);
  const images = sortImages(raw.store_product_images);
  const variants = [...(raw.store_product_variants ?? [])].sort((a: any, b: any) => toNumber(a.position) - toNumber(b.position));
  const activeVariants = variants.filter((v: any) => v.is_active);
  const defaultVariant = activeVariants.find((v: any) => toNumber(v.stock_quantity) > 0) ?? activeVariants[0] ?? variants[0] ?? null;

  const promoPercent = promotionPercentFor(promos, raw.category_id);
  const { effective, compareAt } = effectiveAndCompare(raw.price, raw.compare_at_price, promoPercent);
  const createdAt = raw.created_at as string;

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    shortDescription: raw.short_description ?? null,
    price: effective,
    compareAtPrice: compareAt,
    discountPercent: discountPercent(effective, compareAt),
    image: images[0]?.url ?? null,
    imageAlt: images[0]?.alt || raw.name,
    categoryName: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    brandName: brand?.name ?? null,
    brandSlug: brand?.slug ?? null,
    stockQuantity: toNumber(raw.stock_quantity),
    isFeatured: Boolean(raw.is_featured),
    isRecommended: Boolean(raw.is_recommended),
    isNew: Date.now() - new Date(createdAt).getTime() <= NEW_PRODUCT_WINDOW_MS,
    salesCount: toNumber(raw.sales_count),
    ratingAvg: toNumber(raw.rating_avg),
    ratingCount: toNumber(raw.rating_count),
    createdAt,
    variantCount: activeVariants.length,
    defaultVariantId: defaultVariant?.id ?? null,
    defaultVariantLabel: defaultVariant
      ? defaultVariant.option_type === 'Opção'
        ? defaultVariant.option_value
        : `${defaultVariant.option_type}: ${defaultVariant.option_value}`
      : null,
    installmentText: formatInstallments(effective, pricing),
    pixPrice: pixPriceFor(effective, pricing),
  };
}

export interface CatalogSnapshot {
  products: ProductCardData[];
  categories: CategoryRow[];
  brands: BrandRow[];
  banners: BannerRow[];
  sections: HomepageSectionRow[];
  promotions: PromoRow[];
  settings: Settings;
  pricing: PricingConfig;
}

export const getCatalogSnapshot = cache(async (): Promise<CatalogSnapshot> => {
  const admin = createAdminClient();
  const settings = await getSettings();
  const pricing = pricingFromSettings(settings);
  const now = Date.now();

  const [productsRes, categoriesRes, brandsRes, promosRes, bannersRes, sectionsRes] = await Promise.all([
    admin
      .from('store_products')
      .select(
        'id, name, slug, short_description, price, compare_at_price, stock_quantity, is_featured, is_recommended, sales_count, rating_avg, rating_count, category_id, brand_id, created_at, store_categories(id, name, slug), store_brands(name, slug), store_product_images(id, url, alt, position, is_primary), store_product_variants(id, option_type, option_value, price_override, compare_at_override, stock_quantity, is_active, position)',
      )
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
    admin.from('store_categories').select('*').eq('is_active', true).order('position', { ascending: true }).order('name', { ascending: true }),
    admin.from('store_brands').select('*').eq('is_active', true).order('name', { ascending: true }),
    admin.from('store_promotions').select('category_id, discount_percent, starts_at, ends_at, is_active').eq('is_active', true),
    admin.from('store_banners').select('*').eq('is_active', true).order('position', { ascending: true }),
    admin.from('store_homepage_sections').select('*').eq('is_visible', true).order('position', { ascending: true }),
  ]);

  if (productsRes.error) throw new Error(`Falha ao carregar catálogo: ${productsRes.error.message}`);

  const promotions: PromoRow[] = (promosRes.data ?? []).filter((p: any) => {
    if (p.starts_at && new Date(p.starts_at).getTime() > now) return false;
    if (p.ends_at && new Date(p.ends_at).getTime() <= now) return false;
    return true;
  });

  const banners = ((bannersRes.data ?? []) as BannerRow[]).filter((b) => {
    if (b.starts_at && new Date(b.starts_at).getTime() > now) return false;
    if (b.ends_at && new Date(b.ends_at).getTime() <= now) return false;
    return true;
  });

  const products = (productsRes.data ?? []).map((raw: any) => mapProductCard(raw, promotions, pricing));

  return {
    products,
    categories: (categoriesRes.data ?? []) as CategoryRow[],
    brands: (brandsRes.data ?? []) as BrandRow[],
    banners,
    sections: (sectionsRes.data ?? []) as HomepageSectionRow[],
    promotions,
    settings,
    pricing,
  };
});

export const getNavCategories = cache(async (): Promise<CategoryRow[]> => {
  try {
    const snapshot = await getCatalogSnapshot();
    return snapshot.categories;
  } catch {
    return [];
  }
});

function mapReviews(rows: any[] | null | undefined): ReviewDisplay[] {
  return (rows ?? []).map((r) => ({
    id: r.id,
    authorName: r.author_name || displayAuthorName('Cliente'),
    rating: toNumber(r.rating),
    title: r.title ?? null,
    comment: r.comment,
    isVerifiedPurchase: Boolean(r.is_verified_purchase),
    createdAt: r.created_at,
  }));
}

export async function getProductDetail(slug: string): Promise<ProductDetail | null> {
  if (!slug) return null;
  const admin = createAdminClient();
  const snapshot = await getCatalogSnapshot();

  const { data: raw, error } = await admin
    .from('store_products')
    .select(
      'id, name, slug, short_description, description, price, compare_at_price, sku, stock_quantity, weight_grams, is_active, is_featured, is_recommended, sales_count, rating_avg, rating_count, seo_title, seo_description, category_id, brand_id, created_at, store_categories(id, name, slug), store_brands(name, slug), store_product_images(id, url, alt, position, is_primary), store_product_variants(id, option_type, option_value, price_override, compare_at_override, stock_quantity, sku, is_active, position)',
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !raw) return null;

  const category = firstRelation((raw as any).store_categories);
  const brand = firstRelation((raw as any).store_brands);
  const pricing = snapshot.pricing;
  const promoPercent = promotionPercentFor(snapshot.promotions, raw.category_id);
  const base = effectiveAndCompare(raw.price, raw.compare_at_price, promoPercent);

  const images = sortImages((raw as any).store_product_images).map((img: any) => ({
    id: img.id,
    url: img.url,
    alt: img.alt ?? null,
    position: toNumber(img.position),
  }));

  const variants: VariantDisplay[] = [...((raw as any).store_product_variants ?? [])]
    .filter((v: any) => v.is_active)
    .sort((a: any, b: any) => toNumber(a.position) - toNumber(b.position))
    .map((v: any) => {
      const variantBase = round2(toNumber(v.price_override ?? raw.price));
      const computed = effectiveAndCompare(variantBase, v.compare_at_override ?? raw.compare_at_price, promoPercent);
      return {
        id: v.id,
        optionType: v.option_type,
        optionValue: v.option_value,
        label: v.option_type === 'Opção' ? v.option_value : `${v.option_type}: ${v.option_value}`,
        price: computed.effective,
        basePrice: variantBase,
        compareAtPrice: computed.compareAt,
        stockQuantity: toNumber(v.stock_quantity),
        sku: v.sku ?? null,
        isActive: Boolean(v.is_active),
        position: toNumber(v.position),
      };
    });

  const [reviewsRes, relationsRes] = await Promise.all([
    admin
      .from('store_reviews')
      .select('id, author_name, rating, title, comment, is_verified_purchase, created_at')
      .eq('product_id', raw.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(30),
    admin.from('store_product_relations').select('related_product_id, kind').eq('product_id', raw.id),
  ]);

  const cardsById = new Map(snapshot.products.map((p) => [p.id, p]));
  const relations = relationsRes.data ?? [];
  const currentId = raw.id as string;

  const pick = (ids: string[], limit: number) => {
    const out: ProductCardData[] = [];
    for (const id of ids) {
      if (id === currentId || out.some((p) => p.id === id)) continue;
      const card = cardsById.get(id);
      if (card) out.push(card);
      if (out.length >= limit) break;
    }
    return out;
  };

  const relatedIds = relations.filter((r: any) => r.kind === 'related').map((r: any) => r.related_product_id);
  const complementaryIds = relations.filter((r: any) => r.kind === 'complementary').map((r: any) => r.related_product_id);
  const frequentIds = relations.filter((r: any) => r.kind === 'frequently_bought').map((r: any) => r.related_product_id);

  const sameCategory = snapshot.products
    .filter((p) => p.categorySlug === category?.slug && p.id !== currentId && p.stockQuantity > 0)
    .map((p) => p.id);

  const related = pick([...relatedIds, ...sameCategory], 8);

  const hintedSlugs = COMPLEMENT_HINTS[category?.slug ?? ''] ?? [];
  const hintedIds = hintedSlugs.flatMap((s) => snapshot.products.filter((p) => p.categorySlug === s && p.id !== currentId && p.stockQuantity > 0).map((p) => p.id));
  const complementary = pick([...complementaryIds, ...hintedIds], 4);

  const frequentlyBought = pick(
    [...frequentIds, ...complementary.filter((p) => p.stockQuantity > 0).map((p) => p.id), ...related.filter((p) => p.stockQuantity > 0).map((p) => p.id)],
    4,
  );

  const sortReviews = mapReviews(reviewsRes.data);

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    shortDescription: raw.short_description ?? null,
    description: raw.description ?? null,
    basePrice: round2(toNumber(raw.price)),
    price: base.effective,
    compareAtPrice: base.compareAt,
    discountPercent: discountPercent(base.effective, base.compareAt),
    categoryId: raw.category_id,
    categoryName: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    brandName: brand?.name ?? null,
    sku: raw.sku ?? null,
    stockQuantity: toNumber(raw.stock_quantity),
    weightGrams: toNumber(raw.weight_grams, 500),
    isActive: Boolean(raw.is_active),
    isFeatured: Boolean(raw.is_featured),
    isRecommended: Boolean(raw.is_recommended),
    salesCount: toNumber(raw.sales_count),
    ratingAvg: toNumber(raw.rating_avg),
    ratingCount: toNumber(raw.rating_count),
    createdAt: raw.created_at,
    seoTitle: raw.seo_title ?? null,
    seoDescription: raw.seo_description ?? null,
    installmentText: formatInstallments(base.effective, pricing),
    pixPrice: pixPriceFor(base.effective, pricing),
    images,
    variants,
    reviews: sortReviews,
    related,
    complementary,
    frequentlyBought,
  };
}

export interface HomeData {
  snapshot: CatalogSnapshot;
  heroBanners: BannerRow[];
  secondaryBanners: BannerRow[];
  offers: ProductCardData[];
  featured: ProductCardData[];
  bestSellers: ProductCardData[];
  newArrivals: ProductCardData[];
  kits: ProductCardData[];
  recommended: ProductCardData[];
}

function sectionLimit(sections: HomepageSectionRow[], key: string, fallback: number): number {
  const section = sections.find((s) => s.section_key === key);
  const value = Number((section?.config as Record<string, unknown> | undefined)?.limit);
  return Number.isFinite(value) && value > 0 ? Math.min(value, 24) : fallback;
}

export const getHomeData = cache(async (): Promise<HomeData> => {
  const snapshot = await getCatalogSnapshot();
  const { products, sections, banners } = snapshot;

  const limit = (key: string, fallback: number) => sectionLimit(sections, key, fallback);

  const offers = products
    .filter((p) => p.discountPercent > 0 && p.stockQuantity > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent || b.salesCount - a.salesCount)
    .slice(0, limit('offers', 8));

  const featured = products
    .filter((p) => p.isFeatured && p.stockQuantity > 0)
    .sort((a, b) => b.salesCount - a.salesCount || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit('featured', 8));

  const bestSellers = [...products]
    .filter((p) => p.stockQuantity > 0)
    .sort((a, b) => b.salesCount - a.salesCount || b.isFeatured === a.isFeatured ? b.createdAt.localeCompare(a.createdAt) : a.isFeatured ? -1 : 1)
    .slice(0, limit('best_sellers', 8));

  const newArrivals = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit('new_arrivals', 8));

  const kits = products
    .filter((p) => p.categorySlug === 'kits' && p.stockQuantity > 0)
    .slice(0, limit('kits', 4));

  const recommended = products
    .filter((p) => p.isRecommended && p.stockQuantity > 0)
    .sort((a, b) => b.ratingAvg - a.ratingAvg || b.salesCount - a.salesCount)
    .slice(0, limit('recommended', 8));

  return {
    snapshot,
    heroBanners: banners.filter((b) => b.placement === 'hero'),
    secondaryBanners: banners.filter((b) => b.placement === 'secondary'),
    offers,
    featured,
    bestSellers,
    newArrivals,
    kits,
    recommended,
  };
});

export async function getProductCardsByIds(ids: string[]): Promise<ProductCardData[]> {
  if (ids.length === 0) return [];
  const snapshot = await getCatalogSnapshot();
  const map = new Map(snapshot.products.map((p) => [p.id, p]));
  return ids.map((id) => map.get(id)).filter((p): p is ProductCardData => Boolean(p));
}
