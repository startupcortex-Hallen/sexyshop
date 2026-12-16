'use client';

import Link from 'next/link';
import { Scale, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useCompareStore } from '@/lib/compare-store';
import { toast } from '@/lib/toast-store';
import { cn, formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export function CompareClient() {
  const hydrated = useCompareStore((s) => s.hydrated);
  const items = useCompareStore((s) => s.items);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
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
            <Scale className="h-9 w-9" aria-hidden />
          </span>
          <h2 className="font-display text-2xl text-ink">Nenhum produto em comparação</h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Use o ícone de comparação nos produtos (até 4 por vez) para ver preço, categoria, avaliações e disponibilidade lado a lado.
          </p>
          <Link href="/produtos" className="btn-primary mt-1">
            Explorar produtos
          </Link>
        </div>
      </div>
    );
  }

  const rows: { label: string; render: (item: (typeof items)[number]) => React.ReactNode }[] = [
    {
      label: 'Preço',
      render: (item) => (
        <div>
          <p className="text-lg font-bold text-wine-900">{formatBRL(item.price)}</p>
          {item.compareAtPrice && item.compareAtPrice > item.price && (
            <p className="text-xs text-ink-muted line-through">{formatBRL(item.compareAtPrice)}</p>
          )}
          {item.discountPercent > 0 && <span className="badge-wine mt-1">-{item.discountPercent}%</span>}
        </div>
      ),
    },
    {
      label: 'Parcelamento',
      render: (item) => <span className="text-sm text-ink-soft">{item.installmentText ?? 'Consulte no checkout'}</span>,
    },
    {
      label: 'Categoria',
      render: (item) => <span className="text-sm text-ink-soft">{item.categoryName}</span>,
    },
    {
      label: 'Marca',
      render: (item) => <span className="text-sm text-ink-soft">{item.brandName ?? '—'}</span>,
    },
    {
      label: 'Avaliação',
      render: (item) =>
        item.ratingCount > 0 ? (
          <span className="text-sm text-ink-soft">
            ★ {item.ratingAvg.toFixed(1)} <span className="text-xs text-ink-muted">({item.ratingCount})</span>
          </span>
        ) : (
          <span className="text-xs text-ink-muted">Sem avaliações</span>
        ),
    },
    {
      label: 'Disponibilidade',
      render: (item) =>
        item.stockQuantity > 0 ? (
          <span className="badge-success">Em estoque</span>
        ) : (
          <span className="badge-muted">Esgotado</span>
        ),
    },
    {
      label: 'Ação',
      render: (item) => {
        const canAdd = Boolean(item.variantId) && item.stockQuantity > 0;
        return (
          <div className="flex flex-col gap-2">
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
              className="btn-primary btn-sm whitespace-nowrap py-2"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden /> {canAdd ? 'Adicionar' : 'Indisponível'}
            </button>
            <Link href={`/produto/${item.slug}`} className="btn-outline btn-sm py-2 text-center">
              Ver produto
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-page pb-12 pt-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">{items.length} de 4 produtos em comparação</p>
        <button
          type="button"
          onClick={() => {
            clear();
            toast('Comparação limpa.', 'info');
          }}
          className="btn-ghost btn-sm text-ink-soft"
        >
          Limpar comparação
        </button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-wine-900/5 bg-white shadow-card">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-wine-900/5 bg-cream/60">
              <th className="w-32 p-4 text-xs font-bold uppercase tracking-wider text-ink-muted">Produto</th>
              {items.map((item) => (
                <th key={item.id} className="min-w-[180px] p-4 align-top">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label={`Remover ${item.name} da comparação`}
                      className="absolute right-0 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink-muted shadow-sm hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Link href={`/produto/${item.slug}`} className="block">
                      <span className="relative mb-3 block aspect-square overflow-hidden rounded-2xl bg-blush">
                        <SmartImage src={item.image} alt={item.name} fill sizes="180px" className="object-cover" />
                      </span>
                      <span className="block text-sm font-semibold leading-snug text-ink hover:text-wine-800">{item.name}</span>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.label} className={cn('border-b border-wine-900/5 last:border-0', rowIndex % 2 === 1 && 'bg-cream/40')}>
                <th className="p-4 align-top text-xs font-bold uppercase tracking-wider text-ink-muted">{row.label}</th>
                {items.map((item) => (
                  <td key={item.id} className="p-4 align-top">
                    {row.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-ink-muted">
        Preços, estoque e condições são revalidados no carrinho e no checkout antes do pagamento.
      </p>
    </div>
  );
}
