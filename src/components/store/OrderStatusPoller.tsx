'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCw } from 'lucide-react';

interface OrderStatusPollerProps {
  orderNumber: number;
  token: string | null;
  initialStatus: string;
  initialPaymentStatus: string;
  transactionNsu: string | null;
  slug: string | null;
  receiptUrl: string | null;
}

export function OrderStatusPoller({
  orderNumber,
  token,
  initialStatus,
  initialPaymentStatus,
  transactionNsu,
  slug,
  receiptUrl,
}: OrderStatusPollerProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const attempts = useRef(0);
  const done = useRef(initialStatus !== 'pending' || initialPaymentStatus !== 'pending');

  const check = async () => {
    if (done.current) return;
    setChecking(true);
    try {
      const params = new URLSearchParams();
      if (token) params.set('token', token);
      if (transactionNsu) params.set('transaction_nsu', transactionNsu);
      if (slug) params.set('slug', slug);
      if (receiptUrl) params.set('receipt_url', receiptUrl);
      const res = await fetch(`/api/orders/${orderNumber}/status?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.status !== initialStatus || data.payment_status !== initialPaymentStatus) {
        done.current = true;
        router.refresh();
      } else {
        setMessage(null);
      }
    } catch {
      // silencioso: tenta novamente no proximo ciclo
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (done.current) return;
    let cancelled = false;
    const tick = async () => {
      if (cancelled) return;
      attempts.current += 1;
      if (attempts.current > 120) return;
      await check();
      if (!done.current && !cancelled) {
        // interval gerenciado abaixo
      }
    };
    void tick();
    const timer = setInterval(() => {
      if (cancelled || done.current) {
        clearInterval(timer);
        return;
      }
      attempts.current += 1;
      if (attempts.current > 120) {
        clearInterval(timer);
        return;
      }
      void check();
    }, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber, token, transactionNsu, slug, receiptUrl]);

  if (initialStatus !== 'pending' || initialPaymentStatus !== 'pending') return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
      <span className="inline-flex items-center gap-1.5">
        {checking ? <Loader2 className="h-3.5 w-3.5 animate-spin text-wine-700" aria-hidden /> : <span className="h-2 w-2 animate-soft-pulse rounded-full bg-wine-600" aria-hidden />}
        Verificando o pagamento automaticamente…
      </span>
      <button type="button" onClick={() => void check()} className="inline-flex items-center gap-1 rounded-full border border-wine-900/10 bg-white px-2.5 py-1 font-semibold text-wine-800 hover:bg-wine-50">
        <RefreshCw className="h-3 w-3" aria-hidden /> Verificar agora
      </button>
      {message && <span>{message}</span>}
    </div>
  );
}
