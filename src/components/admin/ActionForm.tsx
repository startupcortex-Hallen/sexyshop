'use client';

import { useActionState, useEffect, useRef } from 'react';
import { Loader2, Save } from 'lucide-react';
import type { ActionState } from '@/lib/action-state';
import { cn } from '@/lib/utils';

interface ActionFormProps {
  action: (prev: ActionState | null, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  buttonClassName?: string;
  resetOnSuccess?: boolean;
}

export function ActionForm({ action, children, submitLabel = 'Salvar', className, buttonClassName, resetOnSuccess = false }: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.ok) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={formRef} action={formAction} className={className}>
      {children}
      {state?.error && (
        <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700" role="alert">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800" role="status">
          {state.message}
        </p>
      )}
      <div className="mt-3 flex justify-end">
        <button type="submit" disabled={pending} className={cn('btn-primary btn-sm px-4 py-2', buttonClassName)}>
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
          {pending ? 'Salvando…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
