'use server';

import { redirect } from 'next/navigation';
import type { AuthState } from '@/lib/action-state';
import { createClient } from '@/lib/supabase/server';
import { getSiteUrl } from '@/lib/settings';

function safeNext(value: FormDataEntryValue | null): string {
  const s = String(value ?? '');
  return s.startsWith('/') && !s.startsWith('//') ? s : '/conta';
}

export async function signInAction(_prev: AuthState | null, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));
  if (!email || !password) return { error: 'Informe e-mail e senha.' };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (/invalid login credentials/i.test(error.message)) return { error: 'E-mail ou senha inválidos.' };
      if (/email not confirmed/i.test(error.message)) return { error: 'Confirme seu e-mail antes de entrar.' };
      return { error: 'Não foi possível entrar. Tente novamente.' };
    }
  } catch {
    return { error: 'Não foi possível conectar ao serviço de autenticação.' };
  }
  redirect(next);
}

export async function signUpAction(_prev: AuthState | null, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get('full_name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const phone = String(formData.get('phone') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));

  if (fullName.length < 2) return { error: 'Informe seu nome completo.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Informe um e-mail válido.' };
  if (password.length < 8) return { error: 'A senha deve ter pelo menos 8 caracteres.' };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone },
        emailRedirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      if (/already registered|already been registered|user already exists/i.test(error.message)) {
        return { error: 'Este e-mail já está cadastrado. Faça login.' };
      }
      return { error: error.message || 'Não foi possível criar a conta.' };
    }
    if (!data.session) {
      return {
        success: 'Conta criada! Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, faça login.',
      };
    }
  } catch {
    return { error: 'Não foi possível conectar ao serviço de autenticação.' };
  }
  redirect(next);
}

export async function requestPasswordResetAction(_prev: AuthState | null, formData: FormData): Promise<AuthState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Informe um e-mail válido.' };
  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${getSiteUrl()}/auth/callback?next=/redefinir-senha`,
    });
  } catch {
    // Nao revelamos existencia do e-mail
  }
  return { success: 'Se este e-mail estiver cadastrado, enviaremos um link para redefinir a senha em alguns instantes.' };
}

export async function updatePasswordAction(_prev: AuthState | null, formData: FormData): Promise<AuthState> {
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm_password') ?? '');
  if (password.length < 8) return { error: 'A nova senha deve ter pelo menos 8 caracteres.' };
  if (password !== confirm) return { error: 'As senhas não conferem.' };

  let failed = false;
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return { error: 'Sessão expirada. Solicite um novo link de redefinição.' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) failed = true;
  } catch {
    failed = true;
  }
  if (failed) return { error: 'Não foi possível alterar a senha. O link pode ter expirado.' };
  redirect('/conta?senha=alterada');
}

export async function signOutAction(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // segue para a home
  }
  redirect('/');
}
