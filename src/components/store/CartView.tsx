'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { cartSubtotalEstimate, useCartStore } from '@/lib/cart-store';
import { toast } from '@/lib/toast-store';
import { cn, formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

interface CartViewProps {
  recoverToken?: string | null;
  freeShippingThreshold: number;
}

export function CartView({ recoverToken, freeShippingThreshold }: CartViewProps) {
  const router = useRouter();
  const hydrated = useCartStore((s) => s.hydrated);
  const items = useCartStore((s) => s.items);
  const quote = useCartStore((s) => s.quote);
  const quoteLoading = useCartStore((s) => s.quoteLoading);
  const quoteError = useCartStore((s) => s.quoteError);
  const couponCode = useCartStore((s) => s.couponCode);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const applyQuote = useCartStore((s) => s.applyQuote);
  const replaceFromRecover = useCartStore((s) => s.replaceFromRecover);

  const [couponInput, setCouponInput] = useState(couponCode);
  const recoveredRef = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!useCartStore.getState().hydrated) return;
    if (!recoverToken || recoveredRef.current) return;
    recoveredRef.current = true;
    (async () => {
      try {
        const res = await fetch(`/api/cart/recover?token=${encodeURIComponent(recoverToken)}`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.items)) {
          if (data.items.length > 0) {
            replaceFromRecover(data.items, data.couponCode ?? null);
            toast('Carrinho recuperado! Confira os itens abaixo.');
          } else {
            toast('O carrinho recuperado está vazio.', 'info');
          }
        } else {
          toast(data.error ?? 'Não foi possível recuperar o carrinho.', 'error');
        }
      } catch {
        toast('Não foi possível recuperar o carrinho.', 'error');
      } finally {
        router.replace('/carrinho', { scroll: false });
      }
    })();
  }, [recoverToken, hydrated, replaceFromRecover, router]);

  useEffect(() => {
    setCouponInput(couponCode);
  }, [couponCode]);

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
            <ShoppingBag className="h-9 w-9" aria-hidden />
          </span>
          <h2 className="font-display text-2xl text-ink">Seu carrinho está vazio</h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Explore nossas categorias e encontre produtos de bem-estar e autocuidado íntimo com entrega discreta.
          </p>
          <Link href="/produtos" className="btn-primary mt-1">
            Explorar produtos <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = quote?.subtotal ?? cartSubtotalEstimate(items);
  const threshold = quote?.freeShippingThreshold ?? freeShippingThreshold;
  const remaining = quote?.freeShippingRemaining ?? Math.max(0, Math.round((threshold - subtotal) * 100) / 100);
  const percent = quote?.freeShippingPercent ?? (threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0);
  const coupon = quote?.coupon ?? null;
  const discount = coupon?.valid ? coupon.discount : 0;
  const total = Math.max(0, subtotal - discount);
  const hasIssues = Boolean(quote?.hasIssues);

  const applyCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    const code = couponInput.trim();
    if (!code) {
      toast('Digite o código do cupom.', 'info');
      return;
    }
    setCoupon(code);
  };

  return (
    <div className="container-page grid gap-8 pb-12 pt-6 lg:grid-cols-[1fr,380px]">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Carrinho</p>
            <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Seu carrinho</h1>
          </div>
          <Link href="/produtos" className="btn-ghost text-sm">
            Continuar comprando
          </Link>
        </div>

        <div className="mb-5 rounded-2xl border border-wine-900/5 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-sm text-ink-soft">
            <Truck className="h-4 w-4 text-wine-700" aria-hidden />
            {threshold > 0 ? (
              remaining > 0 ? (
                <span>
                  Faltam <strong className="text-wine-800">{formatBRL(remaining)}</strong> para você ganhar frete grátis na entrega local em Barreiras (BA)
                </span>
              ) : (
                <span className="font-semibold text-emerald-700">Você conquistou frete grátis na entrega local em Barreiras (BA)!</span>
              )
            ) : (
              <span>Informe seu CEP no checkout para calcular a entrega.</span>
            )}
          </div>
          {threshold > 0 && (
            <div className="h-2 overflow-hidden rounded-full bg-blush">
              <div
                className={cn('h-full rounded-full transition-all duration-500', remaining <= 0 ? 'bg-emerald-500' : 'bg-gradient-to-r from-wine-500 to-rosegold')}
                style={{ width: `${percent}%` }}
              />
            </div>
          )}
        </div>

        {hasIssues && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <p className="text-sm font-semibold">Alguns itens precisam de atenção</p>
            <ul className="mt-1.5 space-y-1">
              {quote?.items.filter((i) => i.message).map((i) => (
                <li key={i.variantId}>
                  • <strong>{i.name}</strong>: {i.message}
                </li>
              ))}
            </ul>
            <button type="button" onClick={applyQuote} className="btn-dark btn-sm mt-3">
              Ajustar carrinho automaticamente
            </button>
          </div>
        )}

        {quoteError && <p className="mb-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{quoteError}</p>}

        <ul className="space-y-3">
          {items.map((item) => {
            const qItem = quote?.items.find((q) => q.variantId === item.variantId);
            const unitPrice = qItem?.unitPrice ?? item.price;
            const stock = Math.max(1, qItem?.stockQuantity ?? item.stockQuantity);
            return (
              <li key={item.variantId} className="flex flex-col gap-4 rounded-2xl border border-wine-900/5 bg-white p-4 shadow-sm sm:flex-row">
                <Link href={`/produto/${item.slug}`} className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-blush">
                  <SmartImage src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/produto/${item.slug}`} className="text-[15px] font-semibold leading-snug text-ink hover:text-wine-800">
                        {item.name}
                      </Link>
                      {item.variantLabel && item.variantLabel !== 'Padrão' && <p className="mt-0.5 text-xs text-ink-muted">{item.variantLabel}</p>}
                      <p className="mt-1 text-xs text-ink-muted">{formatBRL(unitPrice)} por unidade</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="rounded-full p-2 text-ink-muted transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Remover ${item.name} do carrinho`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full border border-wine-900/10">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                        aria-label="Diminuir quantidade"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                        disabled={item.quantity >= stock}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-base font-bold text-wine-900">{formatBRL(unitPrice * item.quantity)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-40 lg:h-fit">
        <div className="card p-5">
          <h2 className="font-display text-xl text-ink">Resumo do pedido</h2>

          <form onSubmit={applyCoupon} className="mt-4">
            <label htmlFor="coupon" className="label">
              Cupom de desconto
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
                <input
                  id="coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Digite seu cupom"
                  className="input h-11 py-2.5 pl-10 uppercase"
                  autoComplete="off"
                />
              </div>
              <button type="submit" className="btn-dark btn-sm h-11 px-4" disabled={quoteLoading}>
                Aplicar
              </button>
            </div>
            {coupon && (
              <div className={cn('mt-2 flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-xs', coupon.valid ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700')}>
                <span>{coupon.valid ? `Cupom ${coupon.code}: ${coupon.message}` : coupon.message}</span>
                <button type="button" onClick={removeCoupon} aria-label="Remover cupom" className="shrink-0 rounded-full p-0.5 hover:bg-black/5">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </form>

          <dl className="mt-5 space-y-2 border-t border-wine-900/5 pt-4 text-sm">
            <div className="flex justify-between text-ink-soft">
              <dt>Subtotal ({items.reduce((t, i) => t + i.quantity, 0)} {items.reduce((t, i) => t + i.quantity, 0) === 1 ? 'item' : 'itens'})</dt>
              <dd className="font-medium text-ink">{formatBRL(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Desconto do cupom</dt>
                <dd className="font-medium">− {formatBRL(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-ink-soft">
              <dt>Entrega</dt>
              <dd className="text-xs text-ink-muted">calculada no checkout</dd>
            </div>
            <div className="flex justify-between border-t border-wine-900/5 pt-3 text-lg font-bold text-wine-900">
              <dt>Total</dt>
              <dd>
                {formatBRL(total)}
                {quoteLoading && <span className="ml-2 text-[10px] font-normal text-ink-muted">atualizando…</span>}
              </dd>
            </div>
          </dl>

          {quote?.pricing && quote.pricing.pixDiscountPercent > 0 && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              Desconto de {quote.pricing.pixDiscountPercent}% no Pix aplicado no checkout InfinitePay.
            </p>
          )}

          {hasIssues ? (
            <button type="button" onClick={applyQuote} className="btn-primary mt-4 w-full">
              Ajustar itens para continuar
            </button>
          ) : (
            <Link href="/checkout" className="btn-primary mt-4 w-full">
              Ir para o checkout <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-wine-700" aria-hidden /> Pagamento seguro via InfinitePay · Embalagem discreta
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-xs leading-relaxed text-ink-muted">
          O carrinho fica salvo no seu navegador e é recuperado quando você voltar. Os preços e o estoque são revalidados no servidor antes do pagamento.
        </div>
      </aside>
    </div>
  );
}
