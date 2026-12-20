'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { cartSubtotalEstimate, useCartStore } from '@/lib/cart-store';
import { formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

interface CartDrawerProps {
  freeShippingThreshold: number;
}

export function CartDrawer({ freeShippingThreshold }: CartDrawerProps) {
  const open = useCartStore((s) => s.drawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const quote = useCartStore((s) => s.quote);
  const quoteLoading = useCartStore((s) => s.quoteLoading);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyQuote = useCartStore((s) => s.applyQuote);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, closeDrawer]);

  if (!open) return null;

  const subtotal = quote && items.length > 0 ? quote.subtotal : cartSubtotalEstimate(items);
  const threshold = quote?.freeShippingThreshold ?? freeShippingThreshold;
  const remaining = Math.max(0, Math.round((threshold - subtotal) * 100) / 100);
  const percent = threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0;
  const hasIssues = Boolean(quote?.hasIssues);
  const coupon = quote?.coupon ?? null;
  const discount = coupon?.valid ? coupon.discount : 0;
  const total = Math.max(0, subtotal - discount);
  const count = items.reduce((t, i) => t + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-[110] flex justify-end" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
      <button type="button" aria-label="Fechar carrinho" onClick={closeDrawer} className="absolute inset-0 bg-wine-950/50 backdrop-blur-[2px] animate-fade-in" />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-cream shadow-2xl animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-wine-900/5 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-wine-700" aria-hidden />
            <h2 className="font-display text-xl text-ink">Seu carrinho</h2>
            {count > 0 && <span className="badge-rose">{count} {count === 1 ? 'item' : 'itens'}</span>}
          </div>
          <button type="button" onClick={closeDrawer} className="btn-icon" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blush text-wine-700">
              <ShoppingBag className="h-9 w-9" aria-hidden />
            </span>
            <div>
              <p className="font-display text-xl text-ink">Seu carrinho está vazio</p>
              <p className="mt-1 text-sm text-ink-muted">Explore nossas categorias e encontre algo especial para você.</p>
            </div>
            <Link href="/produtos" onClick={closeDrawer} className="btn-primary">
              Explorar produtos
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-wine-900/5 bg-white px-5 py-3.5">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-ink-soft">
                <Truck className="h-4 w-4 text-wine-700" aria-hidden />
                {threshold > 0 ? (
                  remaining > 0 ? (
                    <span>
                      Faltam <strong className="text-wine-800">{formatBRL(remaining)}</strong> para frete grátis em Barreiras (BA)
                    </span>
                  ) : (
                    <span className="font-semibold text-emerald-700">Você conquistou o frete grátis para Barreiras (BA)!</span>
                  )
                ) : (
                  <span>Consulte as opções de entrega no checkout</span>
                )}
              </div>
              {threshold > 0 && (
                <div className="h-2 overflow-hidden rounded-full bg-blush">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${remaining <= 0 ? 'bg-emerald-500' : 'bg-gradient-to-r from-wine-500 to-rosegold'}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {hasIssues && (
                <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <p className="font-semibold">Alguns itens precisam de atenção</p>
                  <ul className="mt-1 space-y-0.5">
                    {quote?.items.filter((i) => i.message).map((i) => (
                      <li key={i.variantId}>• {i.name}: {i.message}</li>
                    ))}
                  </ul>
                  <button type="button" onClick={applyQuote} className="btn-dark btn-sm mt-2">
                    Ajustar carrinho automaticamente
                  </button>
                </div>
              )}

              <ul className="space-y-3">
                {items.map((item) => {
                  const qItem = quote?.items.find((q) => q.variantId === item.variantId);
                  const unitPrice = qItem?.unitPrice ?? item.price;
                  const stock = qItem?.stockQuantity ?? item.stockQuantity;
                  return (
                    <li key={item.variantId} className="flex gap-3 rounded-2xl border border-wine-900/5 bg-white p-3">
                      <Link href={`/produto/${item.slug}`} onClick={closeDrawer} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-blush">
                        <SmartImage src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/produto/${item.slug}`} onClick={closeDrawer} className="line-clamp-2 text-sm font-medium leading-snug text-ink hover:text-wine-800">
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="rounded-full p-1 text-ink-muted transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remover ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {item.variantLabel && item.variantLabel !== 'Padrão' && (
                          <p className="mt-0.5 text-xs text-ink-muted">{item.variantLabel}</p>
                        )}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center rounded-full border border-wine-900/10 bg-white">
                            <button
                              type="button"
                              onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                              aria-label="Diminuir quantidade"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                              disabled={item.quantity >= Math.max(1, stock)}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                              aria-label="Aumentar quantidade"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-wine-900">{formatBRL(unitPrice * item.quantity)}</p>
                            {unitPrice !== item.price && <p className="text-[10px] text-ink-muted">preço atualizado</p>}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {coupon && !coupon.valid && (
                <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{coupon.message}</p>
              )}
            </div>

            <footer className="border-t border-wine-900/5 bg-white px-5 py-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-soft">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-ink">{formatBRL(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Cupom {coupon?.code}</dt>
                    <dd className="font-medium">− {formatBRL(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-base font-bold text-wine-900">
                  <dt>Total</dt>
                  <dd>
                    {formatBRL(total)}
                    {quoteLoading && <span className="ml-2 text-[10px] font-normal text-ink-muted">atualizando…</span>}
                  </dd>
                </div>
                <p className="text-[11px] text-ink-muted">Frete calculado na etapa de entrega do checkout.</p>
              </dl>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/carrinho" onClick={closeDrawer} className="btn-outline btn-sm py-2.5">
                  Ver carrinho
                </Link>
                {hasIssues ? (
                  <button type="button" onClick={applyQuote} className="btn-primary btn-sm py-2.5">
                    Ajustar itens
                  </button>
                ) : (
                  <Link href="/checkout" onClick={closeDrawer} className="btn-primary btn-sm py-2.5">
                    Finalizar compra
                  </Link>
                )}
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
