'use client';

import { useEffect, useRef } from 'react';
import { useCartStore } from '@/lib/cart-store';

// Mantem o carrinho sincronizado com o servidor (precos, estoque, cupom)
// e registra o carrinho para recuperacao quando ha consentimento.
export function CartQuoteSync() {
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const contactEmail = useCartStore((s) => s.contactEmail);
  const marketingConsent = useCartStore((s) => s.marketingConsent);
  const hydrated = useCartStore((s) => s.hydrated);
  const setQuote = useCartStore((s) => s.setQuote);
  const setQuoteLoading = useCartStore((s) => s.setQuoteLoading);
  const setQuoteError = useCartStore((s) => s.setQuoteError);
  const ensureToken = useCartStore((s) => s.ensureToken);
  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    if (items.length === 0) {
      setQuote(null);
      setQuoteError(null);
      setQuoteLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;
      setQuoteLoading(true);
      try {
        const token = ensureToken();
        const res = await fetch('/api/cart/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
            coupon_code: couponCode || null,
            cart_token: token,
            contact_email: contactEmail || null,
            marketing_consent: marketingConsent,
          }),
        });
        const data = await res.json();
        if (controller.signal.aborted) return;
        if (res.ok && data.quote) {
          setQuote(data.quote);
          setQuoteError(null);
        } else {
          setQuoteError(data.error ?? 'Não foi possível atualizar o carrinho.');
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setQuoteError('Não foi possível atualizar o carrinho agora.');
      } finally {
        if (!controller.signal.aborted) setQuoteLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [items, couponCode, contactEmail, marketingConsent, hydrated, setQuote, setQuoteLoading, setQuoteError, ensureToken]);

  return null;
}
