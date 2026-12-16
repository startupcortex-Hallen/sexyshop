'use client';

import { useActionState, useState } from 'react';
import { Loader2, Lock, Mail, Phone, User } from 'lucide-react';
import {
  requestPasswordResetAction,
  signInAction,
  signUpAction,
} from '@/app/entrar/actions';
import { cn } from '@/lib/utils';

type Mode = 'login' | 'signup' | 'reset';

export function AuthForms({ next, initialNotice }: { next: string; initialNotice?: string | null }) {
  const [mode, setMode] = useState<Mode>('login');
  const [loginState, loginAction, loginPending] = useActionState(signInAction, null);
  const [signupState, signupAction, signupPending] = useActionState(signUpAction, null);
  const [resetState, resetAction, resetPending] = useActionState(requestPasswordResetAction, null);

  const notice = initialNotice;

  return (
    <div className="card p-6 sm:p-8">
      <p className="eyebrow">Sua conta</p>
      <h1 className="mt-1 font-display text-3xl text-ink">
        {mode === 'login' ? 'Entrar na conta' : mode === 'signup' ? 'Criar conta' : 'Recuperar senha'}
      </h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        {mode === 'reset'
          ? 'Informe seu e-mail para receber o link de redefinição de senha.'
          : 'Acompanhe pedidos, favorite produtos e participe do programa de fidelidade quando ativo.'}
      </p>

      {notice && (
        <div className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900" role="alert">
          {notice}
        </div>
      )}

      {mode !== 'reset' && (
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-full bg-cream p-1" role="tablist" aria-label="Entrar ou criar conta">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => setMode('login')}
            className={cn('rounded-full px-4 py-2.5 text-sm font-semibold transition', mode === 'login' ? 'bg-wine-800 text-white shadow-sm' : 'text-ink-soft hover:text-wine-800')}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => setMode('signup')}
            className={cn('rounded-full px-4 py-2.5 text-sm font-semibold transition', mode === 'signup' ? 'bg-wine-800 text-white shadow-sm' : 'text-ink-soft hover:text-wine-800')}
          >
            Criar conta
          </button>
        </div>
      )}

      {mode === 'login' && (
        <form action={loginAction} className="mt-5 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="login-email" className="label">E-mail</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="login-email" name="email" type="email" required autoComplete="email" className="input pl-11" placeholder="voce@email.com" />
            </div>
          </div>
          <div>
            <label htmlFor="login-password" className="label">Senha</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="login-password" name="password" type="password" required autoComplete="current-password" className="input pl-11" placeholder="Sua senha" />
            </div>
          </div>
          {loginState?.error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">{loginState.error}</p>}
          <button type="submit" disabled={loginPending} className="btn-primary w-full">
            {loginPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {loginPending ? 'Entrando…' : 'Entrar'}
          </button>
          <button type="button" onClick={() => setMode('reset')} className="mx-auto block text-xs font-medium text-wine-800 hover:underline">
            Esqueci minha senha
          </button>
        </form>
      )}

      {mode === 'signup' && (
        <form action={signupAction} className="mt-5 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="signup-name" className="label">Nome completo</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="signup-name" name="full_name" required autoComplete="name" className="input pl-11" placeholder="Seu nome completo" />
            </div>
          </div>
          <div>
            <label htmlFor="signup-email" className="label">E-mail</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="signup-email" name="email" type="email" required autoComplete="email" className="input pl-11" placeholder="voce@email.com" />
            </div>
          </div>
          <div>
            <label htmlFor="signup-phone" className="label">Telefone / WhatsApp (opcional)</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="signup-phone" name="phone" autoComplete="tel" className="input pl-11" placeholder="(77) 99999-9999" />
            </div>
          </div>
          <div>
            <label htmlFor="signup-password" className="label">Senha</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="signup-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input pl-11" placeholder="Mínimo de 8 caracteres" />
            </div>
          </div>
          {signupState?.error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">{signupState.error}</p>}
          {signupState?.success && <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800" role="status">{signupState.success}</p>}
          <button type="submit" disabled={signupPending} className="btn-primary w-full">
            {signupPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {signupPending ? 'Criando conta…' : 'Criar minha conta'}
          </button>
          <p className="text-center text-[11px] leading-relaxed text-ink-muted">
            Ao criar sua conta você confirma ter 18 anos ou mais e concorda com os Termos de Uso e a Política de Privacidade.
          </p>
        </form>
      )}

      {mode === 'reset' && (
        <form action={resetAction} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reset-email" className="label">E-mail cadastrado</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input id="reset-email" name="email" type="email" required autoComplete="email" className="input pl-11" placeholder="voce@email.com" />
            </div>
          </div>
          {resetState?.error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">{resetState.error}</p>}
          {resetState?.success && <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800" role="status">{resetState.success}</p>}
          <button type="submit" disabled={resetPending} className="btn-primary w-full">
            {resetPending ? 'Enviando…' : 'Enviar link de redefinição'}
          </button>
          <button type="button" onClick={() => setMode('login')} className="mx-auto block text-xs font-medium text-wine-800 hover:underline">
            Voltar para entrar
          </button>
        </form>
      )}
    </div>
  );
}
