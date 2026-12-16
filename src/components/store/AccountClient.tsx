'use client';

import { useActionState, useState, useTransition } from 'react';
import { Copy, Gift, Loader2, Save } from 'lucide-react';
import { updateProfileAction, redeemLoyaltyAction } from '@/app/conta/actions';
import { toast } from '@/lib/toast-store';
import { formatBRL, formatPhoneBr } from '@/lib/utils';

interface ProfileFormProps {
  fullName: string;
  email: string;
  phone: string;
  marketingConsent: boolean;
}

export function ProfileForm({ fullName, email, phone, marketingConsent }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(updateProfileAction, null);
  const [phoneValue, setPhoneValue] = useState(formatPhoneBr(phone));

  return (
    <form action={formAction} className="card p-5 sm:p-6">
      <h2 className="font-display text-xl text-ink">Meus dados</h2>
      <p className="mt-1 text-xs text-ink-muted">Usados para agilizar suas próximas compras e comunicações.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="profile-name" className="label">Nome completo</label>
          <input id="profile-name" name="full_name" defaultValue={fullName} required className="input" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="profile-email" className="label">E-mail</label>
          <input id="profile-email" value={email} readOnly disabled className="input" />
        </div>
        <div>
          <label htmlFor="profile-phone" className="label">Telefone / WhatsApp</label>
          <input id="profile-phone" name="phone" value={phoneValue} onChange={(e) => setPhoneValue(formatPhoneBr(e.target.value))} className="input" autoComplete="tel" placeholder="(77) 99999-9999" />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
        <input type="checkbox" name="marketing_consent" defaultChecked={marketingConsent} className="mt-0.5 h-4 w-4 accent-wine-800" />
        Quero receber novidades, ofertas e lembretes de carrinho por e-mail. Posso cancelar quando quiser.
      </label>

      {state?.error && <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700" role="alert">{state.error}</p>}
      {state?.ok && state.message && <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800" role="status">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-primary btn-sm mt-4 px-5 py-2.5">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
        {pending ? 'Salvando…' : 'Salvar alterações'}
      </button>
    </form>
  );
}

interface RedeemLoyaltyButtonProps {
  points: number;
  pointValueCents: number;
}

export function RedeemLoyaltyButton({ points, pointValueCents }: RedeemLoyaltyButtonProps) {
  const [pending, startTransition] = useTransition();
  const [coupon, setCoupon] = useState<{ code: string; value: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const value = Math.round(points * pointValueCents) / 100;

  const redeem = () => {
    setError(null);
    startTransition(async () => {
      const result = await redeemLoyaltyAction();
      if (!result.ok) {
        setError(result.message ?? 'Não foi possível resgatar.');
        return;
      }
      if (result.code) {
        setCoupon({ code: result.code, value: result.value ?? value });
        toast('Cupom de fidelidade criado!');
      }
    });
  };

  if (coupon) {
    return (
      <div className="mt-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-semibold">Cupom criado: {formatBRL(coupon.value)}</p>
        <p className="mt-1 flex items-center gap-2 font-mono text-base font-bold">
          {coupon.code}
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(coupon.code);
              toast('Código copiado.', 'info');
            }}
            className="rounded-full p-1.5 hover:bg-emerald-100"
            aria-label="Copiar cupom"
          >
            <Copy className="h-4 w-4" />
          </button>
        </p>
        <p className="mt-1 text-xs">Use no carrinho. Válido por 90 dias e para uma única compra.</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <button type="button" onClick={redeem} disabled={pending || points < 1} className="btn-primary btn-sm px-5 py-2.5">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Gift className="h-4 w-4" aria-hidden />}
        {pending ? 'Resgatando…' : `Resgatar ${formatBRL(value)} em cupom`}
      </button>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
      <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
        O resgate converte todos os seus pontos em um cupom de desconto pessoal, válido por 90 dias.
      </p>
    </div>
  );
}
