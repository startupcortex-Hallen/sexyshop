'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2, Lock } from 'lucide-react';
import { updatePasswordAction } from '@/app/entrar/actions';

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePasswordAction, null);

  return (
    <div className="card p-6 sm:p-8">
      <p className="eyebrow">Segurança</p>
      <h1 className="mt-1 font-display text-3xl text-ink">Definir nova senha</h1>
      <p className="mt-1.5 text-sm text-ink-muted">Escolha uma nova senha com pelo menos 8 caracteres.</p>

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label htmlFor="new-password" className="label">Nova senha</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input id="new-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input pl-11" placeholder="Mínimo de 8 caracteres" />
          </div>
        </div>
        <div>
          <label htmlFor="confirm-password" className="label">Confirmar nova senha</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input id="confirm-password" name="confirm_password" type="password" required minLength={8} autoComplete="new-password" className="input pl-11" placeholder="Repita a nova senha" />
          </div>
        </div>
        {state?.error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">{state.error}</p>}
        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {pending ? 'Salvando…' : 'Salvar nova senha'}
        </button>
        <Link href="/entrar" className="mx-auto block text-center text-xs font-medium text-wine-800 hover:underline">
          Voltar para o login
        </Link>
      </form>
    </div>
  );
}
