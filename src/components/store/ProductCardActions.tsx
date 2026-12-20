'use client';

import { Heart, Scale, ShoppingBag } from 'lucide-react';
import { useCartStore, type CartItem } from '@/lib/cart-store';
import { useCompareStore, type CompareItem } from '@/lib/compare-store';
import { useFavoritesStore, type FavoriteItem } from '@/lib/favorites-store';
import { toast } from '@/lib/toast-store';
import { cn, formatBRL } from '@/lib/utils';

export function FavoriteButton({ item, className, withLabel = false }: { item: FavoriteItem; className?: string; withLabel?: boolean }) {
  const items = useFavoritesStore((s) => s.items);
  const toggle = useFavoritesStore((s) => s.toggle);
  const hydrated = useFavoritesStore((s) => s.hydrated);
  const active = hydrated && items.some((i) => i.id === item.id);

  return (
    <button
      type="button"
      aria-label={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        const added = toggle(item);
        toast(added ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.', 'info');
      }}
      className={cn(
        withLabel ? cn('btn-outline', className) : cn('flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink-soft shadow-sm backdrop-blur transition hover:text-wine-700 active:scale-95', className),
      )}
    >
      <Heart className={cn('h-4 w-4', active && 'fill-wine-700 text-wine-700')} aria-hidden />
      {withLabel && <span>{active ? 'Nos favoritos' : 'Favoritar'}</span>}
    </button>
  );
}

export function CompareButton({ item, className, withLabel = false }: { item: CompareItem; className?: string; withLabel?: boolean }) {
  const items = useCompareStore((s) => s.items);
  const toggle = useCompareStore((s) => s.toggle);
  const hydrated = useCompareStore((s) => s.hydrated);
  const active = hydrated && items.some((i) => i.id === item.id);

  return (
    <button
      type="button"
      aria-label={active ? 'Remover da comparação' : 'Adicionar à comparação'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        const result = toggle(item);
        if (result === 'added') toast('Produto adicionado à comparação.', 'info');
        else if (result === 'removed') toast('Produto removido da comparação.', 'info');
        else toast('Você pode comparar até 4 produtos. Remova um para adicionar outro.', 'error');
      }}
      className={cn(
        withLabel ? cn('btn-outline', className) : cn('flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink-soft shadow-sm backdrop-blur transition hover:text-wine-700 active:scale-95', className),
      )}
    >
      <Scale className={cn('h-4 w-4', active && 'text-wine-700')} aria-hidden />
      {withLabel && <span>{active ? 'Na comparação' : 'Comparar'}</span>}
    </button>
  );
}

export function QuickAddButton({
  item,
  className,
  label = 'Adicionar',
}: {
  item: Omit<CartItem, 'quantity'>;
  className?: string;
  label?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        const result = addItem(item, 1);
        if (!result.added) {
          toast('Este produto está esgotado no momento.', 'error');
          return;
        }
        if (result.quantity < 1) return;
        toast(`${item.name} adicionado ao carrinho.`);
      }}
      className={cn('btn-outline btn-sm h-9', className)}
    >
      <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
      {label}
    </button>
  );
}

export function PriceTag({ price, compareAtPrice }: { price: number; compareAtPrice: number | null }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-lg font-bold text-wine-900">{formatBRL(price)}</span>
      {compareAtPrice && <span className="text-xs text-ink-muted line-through">{formatBRL(compareAtPrice)}</span>}
    </span>
  );
}
