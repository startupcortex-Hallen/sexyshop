'use client';

import { useState } from 'react';
import { ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { toast } from '@/lib/toast-store';
import { formatBRL, round2 } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export interface KitOption {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  variantLabel: string;
  stockQuantity: number;
}

export interface KitGroup {
  slug: string;
  name: string;
  options: KitOption[];
}

export function KitBuilder({ groups }: { groups: KitGroup[] }) {
  const addItem = useCartStore((s) => s.addItem);
  const [chosen, setChosen] = useState<Record<string, string>>({});

  const availableGroups = groups.filter((g) => g.options.length > 0);
  if (availableGroups.length === 0) return null;

  const selectedOptions = availableGroups
    .map((group) => ({ group, option: group.options.find((o) => o.variantId === chosen[group.slug]) }))
    .filter((entry): entry is { group: KitGroup; option: KitOption } => Boolean(entry.option));

  const total = round2(selectedOptions.reduce((sum, entry) => sum + entry.option.price, 0));

  const addKit = () => {
    if (selectedOptions.length === 0) return;
    let added = 0;
    for (const { option } of selectedOptions) {
      const result = addItem(
        {
          variantId: option.variantId,
          productId: option.productId,
          name: option.name,
          slug: option.slug,
          variantLabel: option.variantLabel,
          image: option.image,
          price: option.price,
          compareAtPrice: null,
          stockQuantity: option.stockQuantity,
        },
        1,
      );
      if (result.added) added += 1;
    }
    if (added > 0) {
      toast(`Seu kit foi adicionado ao carrinho (${added} ${added === 1 ? 'item' : 'itens'}).`);
      setChosen({});
    }
  };

  return (
    <div className="rounded-[2rem] border border-wine-900/5 bg-white p-5 shadow-card sm:p-8">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-wine-700">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-2xl text-ink">Monte seu kit personalizado</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Escolha um produto de cada etapa para montar uma combinação do seu jeito. Os itens são adicionados individualmente ao carrinho, onde cupons e frete são calculados.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {availableGroups.map((group) => (
          <div key={group.slug} className="rounded-2xl border border-wine-900/5 bg-cream p-4">
            <label htmlFor={`kit-${group.slug}`} className="label">
              {group.name}
            </label>
            <select
              id={`kit-${group.slug}`}
              value={chosen[group.slug] ?? ''}
              onChange={(e) => setChosen((prev) => ({ ...prev, [group.slug]: e.target.value }))}
              className="select text-sm"
            >
              <option value="">Escolha um produto</option>
              {group.options.map((option) => (
                <option key={option.variantId} value={option.variantId}>
                  {option.name} — {formatBRL(option.price)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {selectedOptions.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">Itens escolhidos</p>
          <ul className="mt-2.5 space-y-2">
            {selectedOptions.map(({ group, option }) => (
              <li key={option.variantId} className="flex items-center gap-3 rounded-2xl border border-wine-900/5 bg-white px-3 py-2.5">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-blush">
                  <SmartImage src={option.image} alt={option.name} fill sizes="48px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{option.name}</p>
                  <p className="text-xs text-ink-muted">{group.name}</p>
                </div>
                <span className="text-sm font-bold text-wine-900">{formatBRL(option.price)}</span>
                <button
                  type="button"
                  onClick={() => setChosen((prev) => ({ ...prev, [group.slug]: '' }))}
                  className="rounded-full p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Remover ${option.name} do kit`}
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-wine-900/5 pt-5">
        <p className="text-sm text-ink-soft">
          Total do kit: <strong className="text-xl font-bold text-wine-900">{formatBRL(total)}</strong>
        </p>
        <button type="button" onClick={addKit} disabled={selectedOptions.length === 0} className="btn-primary">
          <ShoppingBag className="h-4 w-4" aria-hidden /> Adicionar kit ao carrinho
        </button>
      </div>
    </div>
  );
}
