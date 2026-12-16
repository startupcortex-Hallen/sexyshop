'use client';

import { useTransition } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import type { ActionState } from '@/lib/action-state';
import { toast } from '@/lib/toast-store';
import { cn } from '@/lib/utils';

interface DeleteButtonProps {
  action: (id: string) => Promise<ActionState>;
  id: string;
  confirmText?: string;
  label?: string;
  className?: string;
}

export function DeleteButton({ action, id, confirmText = 'Tem certeza que deseja excluir? Esta ação não pode ser desfeita.', label, className }: DeleteButtonProps) {
  const [pending, startTransition] = useTransition();

  const run = () => {
    if (pending) return;
    if (!window.confirm(confirmText)) return;
    startTransition(async () => {
      const res = await action(id);
      if (res.ok) toast(res.message ?? 'Excluído.');
      else toast(res.error ?? 'Não foi possível excluir.', 'error');
    });
  };

  if (label) {
    return (
      <button type="button" onClick={run} disabled={pending} className={cn('btn-ghost btn-sm px-3 py-1.5 text-xs text-ink-soft hover:text-rose-700', className)}>
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />}
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={run}
      disabled={pending}
      aria-label="Excluir"
      title="Excluir"
      className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40', className)}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
    </button>
  );
}
