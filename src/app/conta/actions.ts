'use server';

import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/lib/action-state';
import { translateDataError } from '@/lib/errors';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { onlyDigits } from '@/lib/utils';

export async function updateProfileAction(_prev: ActionState | null, formData: FormData): Promise<ActionState> {
  const fullName = String(formData.get('full_name') ?? '').trim();
  const phone = onlyDigits(String(formData.get('phone') ?? ''));
  const marketingConsent = formData.get('marketing_consent') === 'on';

  if (fullName.length < 2) return { ok: false, error: 'Informe seu nome completo.' };
  if (phone && (phone.length < 10 || phone.length > 11)) return { ok: false, error: 'Informe um telefone com DDD.' };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Sessão expirada. Faça login novamente.' };

    const admin = createAdminClient();
    const { error: profileError } = await admin
      .from('store_profiles')
      .update({ full_name: fullName, phone: phone || null })
      .eq('id', user.id);
    if (profileError) return { ok: false, error: 'Não foi possível salvar seu perfil.' };

    const { data: customer } = await admin
      .from('store_customers')
      .select('id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (customer) {
      await admin
        .from('store_customers')
        .update({ full_name: fullName, phone: phone || null, marketing_consent: marketingConsent })
        .eq('id', customer.id);
    }

    revalidatePath('/conta');
    return { ok: true, message: 'Dados atualizados com sucesso.' };
  } catch {
    return { ok: false, error: 'Não foi possível salvar agora. Tente novamente.' };
  }
}

export interface RedeemResult {
  ok: boolean;
  message?: string;
  code?: string;
  value?: number;
}

export async function redeemLoyaltyAction(): Promise<RedeemResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, message: 'Faça login para continuar.' };
    const { data, error } = await supabase.rpc('store_redeem_loyalty_points');
    if (error) return { ok: false, message: translateDataError(error) };
    const result = data as { code?: string; value?: number } | null;
    revalidatePath('/conta');
    return { ok: true, code: result?.code, value: result?.value, message: 'Cupom de fidelidade criado! Use o código no carrinho.' };
  } catch {
    return { ok: false, message: 'Não foi possível resgatar seus pontos agora.' };
  }
}
