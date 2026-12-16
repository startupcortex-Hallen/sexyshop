import { requireAdminPage } from '@/lib/admin-guard';
import { ChevronDown } from 'lucide-react';
import { deleteCoupon, upsertCoupon } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/ActionForm';
import { DeleteButton } from '@/components/admin/DeleteButton';
import { createAdminClient } from '@/lib/supabase/admin';
import { cn, formatBRL, formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Cupons' };

function toLocalInput(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function couponValueLabel(coupon: any): string {
  if (coupon.discount_type === 'percent') return `${Number(coupon.discount_value)}%`;
  if (coupon.discount_type === 'fixed') return formatBRL(coupon.discount_value);
  return 'Frete grátis';
}

function CouponFields({ coupon }: { coupon?: any }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label">Código *</label>
        <input name="code" defaultValue={coupon?.code ?? ''} required className="input uppercase" placeholder="PRIMEIRACOMPRA" />
      </div>
      <div>
        <label className="label">Descrição (uso interno)</label>
        <input name="description" defaultValue={coupon?.description ?? ''} className="input" placeholder="Ex.: Campanha de aniversário" />
      </div>
      <div>
        <label className="label">Tipo de desconto *</label>
        <select name="discount_type" defaultValue={coupon?.discount_type ?? 'percent'} className="select">
          <option value="percent">Percentual (%)</option>
          <option value="fixed">Valor fixo (R$)</option>
          <option value="free_shipping">Frete grátis</option>
        </select>
      </div>
      <div>
        <label className="label">Valor do desconto</label>
        <input name="discount_value" defaultValue={coupon ? String(Number(coupon.discount_value)) : ''} inputMode="decimal" className="input" placeholder="Ex.: 10 para 10%" />
      </div>
      <div>
        <label className="label">Compra mínima (R$)</label>
        <input name="min_subtotal" defaultValue={coupon ? String(Number(coupon.min_subtotal)) : '0'} inputMode="decimal" className="input" />
      </div>
      <div>
        <label className="label">Desconto máximo (R$, só percentual)</label>
        <input name="max_discount" defaultValue={coupon?.max_discount ? String(Number(coupon.max_discount)) : ''} inputMode="decimal" className="input" placeholder="Opcional" />
      </div>
      <div>
        <label className="label">Início (opcional)</label>
        <input name="starts_at" type="datetime-local" defaultValue={toLocalInput(coupon?.starts_at ?? null)} className="input" />
      </div>
      <div>
        <label className="label">Validade (opcional)</label>
        <input name="expires_at" type="datetime-local" defaultValue={toLocalInput(coupon?.expires_at ?? null)} className="input" />
      </div>
      <div>
        <label className="label">Limite total de usos</label>
        <input name="usage_limit" type="number" min={1} defaultValue={coupon?.usage_limit ?? ''} className="input" placeholder="Ilimitado" />
      </div>
      <div>
        <label className="label">Limite por cliente</label>
        <input name="usage_limit_per_customer" type="number" min={1} defaultValue={coupon?.usage_limit_per_customer ?? ''} className="input" placeholder="Ilimitado" />
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-ink-soft sm:col-span-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="first_purchase_only" defaultChecked={coupon?.first_purchase_only ?? false} className="h-4 w-4 accent-wine-800" /> Apenas primeira compra
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_active" defaultChecked={coupon?.is_active ?? true} className="h-4 w-4 accent-wine-800" /> Ativo
        </label>
      </div>
    </div>
  );
}

export default async function AdminCouponsPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin.from('store_coupons').select('*').order('created_at', { ascending: false }).limit(200);
  const coupons = data ?? [];

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Marketing</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Cupons</h1>
        <p className="mt-1 text-sm text-ink-muted">Cupons por percentual, valor fixo ou frete grátis, com validade, limite de usos e condições. A validação final acontece no servidor ao criar o pedido.</p>
      </div>

      <section className="card mb-5 p-5">
        <h2 className="font-display text-xl text-ink">Novo cupom</h2>
        <ActionForm action={upsertCoupon} submitLabel="Criar cupom" resetOnSuccess className="mt-3">
          <CouponFields />
        </ActionForm>
      </section>

      <div className="space-y-3">
        {coupons.length === 0 && <p className="card p-6 text-sm text-ink-muted">Nenhum cupom cadastrado ainda.</p>}
        {coupons.map((coupon: any) => {
          const expired = coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now();
          return (
            <details key={coupon.id} className="card p-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-wine-50 px-2.5 py-1 font-mono text-sm font-bold text-wine-900">{coupon.code}</span>
                  <span className="badge-rose">{couponValueLabel(coupon)}</span>
                  <span className={cn('badge', coupon.is_active && !expired ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-500')}>
                    {!coupon.is_active ? 'Inativo' : expired ? 'Expirado' : 'Ativo'}
                  </span>
                  {coupon.customer_id && <span className="badge bg-blur text-wine-700">Pessoal (fidelidade)</span>}
                  {coupon.first_purchase_only && <span className="badge-muted">1ª compra</span>}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                  <span>
                    Usos: {coupon.used_count}
                    {coupon.usage_limit ? `/${coupon.usage_limit}` : ''}
                  </span>
                  {coupon.expires_at && <span>Até {formatDateTimePt(coupon.expires_at)}</span>}
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </div>
              </summary>
              <div className="mt-4 border-t border-wine-900/5 pt-4">
                {coupon.customer_id && (
                  <p className="mb-3 rounded-xl bg-cream px-3 py-2 text-xs text-ink-muted">
                    Cupom pessoal emitido pelo programa de fidelidade. Válido somente para o cliente vinculado e de uso único.
                  </p>
                )}
                <ActionForm action={upsertCoupon} submitLabel="Salvar cupom">
                  <input type="hidden" name="id" value={coupon.id} />
                  <CouponFields coupon={coupon} />
                </ActionForm>
                {!coupon.customer_id && (
                  <div className="mt-2 flex justify-end border-t border-wine-900/5 pt-2">
                    <DeleteButton action={deleteCoupon} id={coupon.id} label="Excluir cupom" confirmText={`Excluir o cupom "${coupon.code}"?`} />
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
