'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { StarInput } from '@/components/ui/Stars';

interface ReviewFormProps {
  productId: string;
  isLoggedIn: boolean;
  hasPurchased: boolean;
  loginHref: string;
}

export function ReviewForm({ productId, isLoggedIn, hasPurchased, loginHref }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-wine-900/5 bg-white p-5 shadow-card">
        <h3 className="font-display text-lg text-ink">Avalie este produto</h3>
        <p className="mt-1.5 text-sm text-ink-muted">Entre na sua conta para enviar uma avaliação. Todas passam por moderação antes de serem publicadas.</p>
        <Link href={loginHref} className="btn-primary btn-sm mt-4 w-full py-2.5">
          Entrar para avaliar
        </Link>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-emerald-900">
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-5 w-5" aria-hidden /> Avaliação enviada!
        </p>
        <p className="mt-1.5 text-sm">{message}</p>
      </div>
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'loading') return;
    if (rating < 1) {
      setStatus('error');
      setMessage('Escolha de 1 a 5 estrelas.');
      return;
    }
    if (comment.trim().length < 10) {
      setStatus('error');
      setMessage('Escreva um comentário com pelo menos 10 caracteres.');
      return;
    }
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, rating, title: title.trim() || null, comment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error ?? 'Não foi possível enviar sua avaliação.');
        return;
      }
      setStatus('success');
      setMessage(data.message ?? 'Sua avaliação será publicada após moderação.');
    } catch {
      setStatus('error');
      setMessage('Não foi possível enviar sua avaliação agora.');
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-wine-900/5 bg-white p-5 shadow-card">
      <h3 className="font-display text-lg text-ink">Avalie este produto</h3>
      {hasPurchased && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Compra verificada
        </p>
      )}
      <p className="mt-1.5 text-xs text-ink-muted">Sua avaliação é real e será publicada após moderação.</p>

      <div className="mt-4">
        <span className="label">Sua nota</span>
        <StarInput value={rating} onChange={setRating} />
      </div>

      <div className="mt-3">
        <label htmlFor="review-title" className="label">Título (opcional)</label>
        <input id="review-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="input" placeholder="Resuma sua experiência" />
      </div>

      <div className="mt-3">
        <label htmlFor="review-comment" className="label">Comentário</label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={2000}
          required
          className="textarea"
          placeholder="Conte como foi sua experiência com o produto e a entrega."
        />
      </div>

      {status === 'error' && <p className="mt-2 text-xs font-medium text-rose-600">{message}</p>}

      <button type="submit" disabled={status === 'loading'} className="btn-primary mt-4 w-full py-2.5">
        {status === 'loading' ? 'Enviando…' : 'Enviar avaliação'}
      </button>
    </form>
  );
}
