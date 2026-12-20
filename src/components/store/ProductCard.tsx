import Link from 'next/link';
import type { ProductCardData } from '@/lib/types';
import { formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';
import { CompareButton, FavoriteButton, QuickAddButton } from './ProductCardActions';

export function productCardToFavoriteItem(p: ProductCardData) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.image,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    variantId: p.defaultVariantId,
    variantLabel: p.defaultVariantLabel,
    stockQuantity: p.stockQuantity,
    categoryName: p.categoryName,
  };
}

export function productCardToCompareItem(p: ProductCardData) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.image,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    categoryName: p.categoryName,
    brandName: p.brandName,
    stockQuantity: p.stockQuantity,
    variantId: p.defaultVariantId,
    variantLabel: p.defaultVariantLabel,
    installmentText: p.installmentText,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    discountPercent: p.discountPercent,
  };
}

export function productCardToCartItem(p: ProductCardData) {
  return {
    variantId: p.defaultVariantId ?? '',
    productId: p.id,
    name: p.name,
    slug: p.slug,
    variantLabel: p.defaultVariantLabel ?? 'Padrão',
    image: p.image,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    stockQuantity: p.stockQuantity,
  };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const favoriteItem = productCardToFavoriteItem(product);
  const compareItem = productCardToCompareItem(product);
  const quickAddItem = productCardToCartItem(product);
  const canQuickAdd = product.stockQuantity > 0 && product.variantCount <= 1 && Boolean(product.defaultVariantId);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-wine-900/5 bg-white p-3 shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-wine-200 hover:shadow-lift active:translate-y-0 active:scale-[0.995] motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-blush">
        <Link href={`/produto/${product.slug}`} className="absolute inset-0 block" aria-label={product.name}>
          <SmartImage
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
          />
        </Link>
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1.5">
          {product.discountPercent > 0 && <span className="badge-wine">-{product.discountPercent}%</span>}
          {product.stockQuantity <= 0 ? <span className="badge-dark">Esgotado</span> : product.isNew && <span className="badge bg-white/90 text-wine-800 shadow-sm">Novidade</span>}
        </div>
        <div className="absolute right-2.5 top-2.5 z-10">
          <FavoriteButton item={favoriteItem} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-wine-600">{product.categoryName}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink">
          <Link href={`/produto/${product.slug}`} className="transition hover:text-wine-800">
            {product.name}
          </Link>
        </h3>

        <div className="mt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-bold text-wine-900">{formatBRL(product.price)}</span>
            {product.compareAtPrice && <span className="text-xs text-ink-muted line-through">{formatBRL(product.compareAtPrice)}</span>}
          </div>
          {product.installmentText && <p className="mt-0.5 text-xs text-ink-muted">{product.installmentText}</p>}
          {product.pixPrice !== null && (
            <p className="text-xs font-semibold text-emerald-700">{formatBRL(product.pixPrice)} no Pix</p>
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          {canQuickAdd ? (
            <QuickAddButton item={quickAddItem} className="h-9 flex-1" />
          ) : product.stockQuantity > 0 ? (
            <Link href={`/produto/${product.slug}`} className="btn-outline btn-sm h-9 flex-1">
              Ver opções
            </Link>
          ) : (
            <span className="flex h-9 flex-1 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600">
              Esgotado
            </span>
          )}
          <CompareButton item={compareItem} className="h-9 w-9 shrink-0 border border-wine-900/10 bg-white" />
        </div>
      </div>
    </article>
  );
}
