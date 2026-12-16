'use client';

import { useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { toast } from '@/lib/toast-store';
import { cn, formatBRL, round2 } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export interface BoughtItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  variantId: string | null;
  variantLabel: string | null;
  stockQuantity: number;
}

interface FrequentlyBoughtProps {
  items: BoughtItem[];
}

export function FrequentlyBought({ items }: FrequentlyBoughtProps) {
  const addItem = useCartStore((s) => s.addItem);
  const available = items.filter((item) => item.variantId && item.stockQuantity > 0);
  const [selected, setSelected] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    items.forEach((item, index) => {
      init[item.id] = Boolean(item.variantId) && item.stockQuantity > 0 && index < 2;
    });
    return init;
  });

  if (items.length === 0 || available.length === 0) return null;

  const toggle = (id: string) => setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  const chosen = items.filter((item) => selected[item.id] && item.variantId && item.stockQuantity > 0);
  const total = round2(chosen.reduce((sum, item) => sum + item.price, 0));

  const addAll = () => {
    if (chosen.length === 0) return;
    let added = 0;
    for (const item of chosen) {
      if (!item.variantId) continue;
      const result = addItem(
        {
          variantId: item.variantId,
          productId: item.id,
          name: item.name,
          slug: item.slug,
          variantLabel: item.variantLabel ?? 'Padrão',
          image: item.image,
          price: item.price,
          compareAtPrice: null,
          stockQuantity: item.stockQuantity,
        },
        1,
      );
      if (result.added) added += 1;
    }
    if (added > 0) toast(`${added} ${added === 1 ? 'item adicionado' : 'itens adicionados'} ao carrinho.`);
  };

  return (
    <div className="rounded-[2rem] border border-wine-900/5 bg-white p-5 shadow-card sm:p-6">
      <h2 className="font-display text-xl text-ink">Frequentemente comprados juntos</h2>
      <p className="mt-1 text-xs text-ink-muted">Selecione os itens que deseja levar em uma única compra.</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {items.map((item, index) => {
          const out = !item.variantId || item.stockQuantity <= 0;
          const isChecked = Boolean(selected[item.id]) && !out;
          return (
            <div key={item.id} className="flex items-center gap-3">
              {index > 0 && <Plus className="h-4 w-4 shrink-0 text-wine-400" aria-hidden />}
              <label
                className={cn(
                  'relative flex w-36 cursor-pointer flex-col rounded-2xl border p-2.5 transition sm:w-40',
                  isChecked ? 'border-wine-700 bg-wine-50/50' : 'border-wine-900/10 hover:border-wine-200',
                  out && 'cursor-not-allowed opacity-50',
                )}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={out}
                  onChange={() => toggle(item.id)}
                  className="absolute left-3.5 top-3.5 z-10 h-4 w-4 accent-wine-800"
                  aria-label={`Incluir ${item.name}`}
                />
                <span className="relative mb-2 block aspect-square overflow-hidden rounded-xl bg-blush">
                  <SmartImage src={item.image} alt={item.name} fill sizes="140px" className="object-cover" />
                </span>
                <span className="line-clamp-2 min-h-[2.2rem] text-[11px] font-medium leading-snug text-ink">{item.name}</span>
                <span className="mt-1 text-sm font-bold text-wine-900">{formatBRL(item.price)}</span>
                {out && <span className="mt-0.5 text-[10px] font-semibold text-stone-500">Esgotado</span>}
              </label>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-wine-900/5 pt-4">
        <p className="text-sm text-ink-soft">
          Total selecionado: <strong className="text-lg font-bold text-wine-900">{formatBRL(total)}</strong>
        </p>
        <button type="button" onClick={addAll} disabled={chosen.length === 0} className="btn-primary btn-sm px-5 py-2.5">
          <ShoppingBag className="h-4 w-4" aria-hidden /> Adicionar selecionados
        </button>
      </div>
    </div>
  );
}
