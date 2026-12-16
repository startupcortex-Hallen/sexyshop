'use client';

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToastStore } from '@/lib/toast-store';
import { cn } from '@/lib/utils';

export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[130] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6" aria-live="polite">
      {toasts.map((t) => {
        const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertCircle : Info;
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm shadow-lift animate-fade-up',
              t.tone === 'success' && 'border-emerald-100 bg-white text-emerald-900',
              t.tone === 'error' && 'border-rose-100 bg-white text-rose-900',
              t.tone === 'info' && 'border-wine-100 bg-white text-wine-900',
            )}
            role="status"
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p className="flex-1 leading-snug">{t.message}</p>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Fechar aviso" className="rounded-full p-0.5 text-ink-muted hover:bg-black/5">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
