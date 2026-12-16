'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { toast } from '@/lib/toast-store';
import { formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export function FavoritesClient() {
  const hydrated = useFavoritesStore((s) => s.hydrated);
  const items = useFavoritesStore((s) => s.items);
  const remove = useFavoritesStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);

  if (!hydrated) {
    return (
      <div className="container-page py-10">
        <div className="card h-48 animate-soft-pulse" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-10">
        <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blush text-wine-700">
            <Heart className="h-9 w-9" aria-hidden />
          </span>
          <h2 className="font-display text-2xl text-ink">Sua lista de favoritos está vazia</h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Toque no coração dos produtos que você gosta para salvá-los aqui. Os favoritos ficam guardados neste navegador.
          </p>
          <Link href="/produtos" className="btn-primary mt-1">
            Explorar produtos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pb-12 pt-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const canAdd = Boolean(item.variantId) && item.stockQuantity > 0;
          return (
            <article key={item.id} className="relative flex flex-col overflow-hidden rounded-3xl border border-wine-900/5 bg-white p-3 shadow-card">
              <button
                type="button"
                onClick={() => {
                  remove(item.id);
                  toast('Removido dos favoritos.', 'info');
                }}
                aria-label={`Remover ${item.name} dos favoritos`}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-wine-700 shadow-sm backdrop-blur transition hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <Link href={`/produto/${item.slug}`} className="relative aspect-square overflow-hidden rounded-2xl bg-blush">
                <SmartImage src={item.image} alt={item.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-500 hover:scale-105" />
              </Link>
              <div className="flex flex-1 flex-col px-1 pt-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-wine-600">{item.categoryName}</p>
                <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink">
                  <Link href={`/produto/${item.slug}`} className="hover:text-wine-800">
                    {item.name}
                  </Link>
                </h3>
                {item.variantLabel && item.variantLabel !== 'Padrão' && <p className="mt-0.5 text-xs text-ink-muted">{item.variantLabel}</p>}
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-bold text-wine-900">{formatBRL(item.price)}</span>
                  {item.compareAtPrice && item.compareAtPrice > item.price && (
                    <span className="text-xs text-ink-muted line-through">{formatBRL(item.compareAtPrice)}</span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!canAdd}
                  onClick={() => {
                    if (!item.variantId) return;
                    const result = addItem(
                      {
                        variantId: item.variantId,
                        productId: item.id,
                        name: item.name,
                        slug: item.slug,
                        variantLabel: item.variantLabel ?? 'Padrão',
                        image: item.image,
                        price: item.price,
                        compareAtPrice: item.compareAtPrice,
                        stockQuantity: item.stockQuantity,
                      },
                      1,
                    );
                    if (result.added) toast(`${item.name} adicionado ao carrinho.`);
                    else toast('Produto esgotado no momento.', 'error');
                  }}
                  className="btn-outline btn-sm mt-3 h-9 w-full"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden /> {canAdd ? 'Adicionar ao carrinho' : 'Indisponível'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
