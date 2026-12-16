'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'loading') return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'home' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error ?? 'Não foi possível cadastrar. Tente novamente.');
        return;
      }
      setStatus('success');
      setMessage(data.message ?? 'Cadastro realizado!');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Não foi possível cadastrar agora. Tente novamente.');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/80 px-5 py-4 text-sm font-medium text-emerald-800">
        <CheckCircle2 className="h-5 w-5" aria-hidden /> {message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Seu melhor e-mail"
          aria-label="Seu e-mail"
          className="input h-12 flex-1 rounded-full border-white/60 bg-white/95"
        />
        <button type="submit" disabled={status === 'loading'} className="btn-primary h-12 shrink-0 px-6">
          {status === 'loading' ? 'Cadastrando…' : 'Quero receber'}
          {status !== 'loading' && <Send className="h-4 w-4" aria-hidden />}
        </button>
      </div>
      {status === 'error' && <p className="mt-2 text-xs font-medium text-rose-700">{message}</p>}
      <p className="mt-2 text-[11px] text-ink-muted">
        Ao cadastrar você concorda com a nossa Política de Privacidade e pode cancelar quando quiser.
      </p>
    </form>
  );
}
