'use client';

import { useTransition } from 'react';
import { BellRing, Loader2, Play, RotateCcw, ShieldCheck, ShieldOff, Star, Trash2 } from 'lucide-react';
import {
  deleteReview,
  processNotificationsAction,
  retryNotificationAction,
  runAutomationsAction,
  setReviewApproval,
} from '@/app/admin/actions';
import { toast } from '@/lib/toast-store';
import { cn } from '@/lib/utils';

export function NotificationQueueActions() {
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) => {
    if (pending) return;
    startTransition(async () => {
      const res = await fn();
      if (res.ok) toast(res.message ?? 'Concluído.');
      else toast(res.error ?? 'Não foi possível concluir.', 'error');
    });
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => run(processNotificationsAction)} disabled={pending} className="btn-primary btn-sm px-4 py-2.5">
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <BellRing className="h-3.5 w-3.5" aria-hidden />}
        Processar fila de notificações
      </button>
      <button
        type="button"
        onClick={() => {
          if (!window.confirm('Executar agora as automações (expirar pedidos pendentes, lembretes de carrinho, estoque baixo e envio da fila)?')) return;
          run(runAutomationsAction);
        }}
        disabled={pending}
        className="btn-outline btn-sm px-4 py-2.5"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
        Executar automações agora
      </button>
    </div>
  );
}

export function RetryNotificationButton({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const res = await retryNotificationAction(id);
          if (res.ok) toast(res.message ?? 'Recolocado na fila.');
          else toast(res.error ?? 'Erro.', 'error');
        });
      }}
      className="btn-ghost btn-sm px-2.5 py-1.5 text-[11px]"
      title="Recolocar na fila"
    >
      {pending ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> : <RotateCcw className="h-3 w-3" aria-hidden />}
      Reenviar
    </button>
  );
}

export function ReviewActions({ id, approved }: { id: string; approved: boolean }) {
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) => {
    if (pending) return;
    startTransition(async () => {
      const res = await fn();
      if (res.ok) toast(res.message ?? 'Atualizado.');
      else toast(res.error ?? 'Erro.', 'error');
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {approved ? (
        <button type="button" onClick={() => run(() => setReviewApproval(id, false))} disabled={pending} className="btn-outline btn-sm px-3 py-2">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ShieldOff className="h-3.5 w-3.5" aria-hidden />}
          Despublicar
        </button>
      ) : (
        <button type="button" onClick={() => run(() => setReviewApproval(id, true))} disabled={pending} className="btn-primary btn-sm px-3 py-2">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
          Aprovar e publicar
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm('Excluir esta avaliação definitivamente?')) return;
          run(() => deleteReview(id));
        }}
        className={cn('btn-ghost btn-sm px-3 py-2 text-ink-soft hover:text-rose-700')}
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />}
        Excluir
      </button>
    </div>
  );
}

export function ReviewStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn('h-3.5 w-3.5', i <= rating ? 'fill-gold text-gold' : 'fill-transparent text-wine-900/15')} aria-hidden />
      ))}
    </span>
  );
}
