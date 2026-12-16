import type { CouponRow } from './types';
import { formatBRL, round2, toNumber } from './utils';

export const COUPON_MESSAGES = {
  COUPON_INVALID: 'Cupom inválido ou inexistente.',
  COUPON_NOT_STARTED: 'Este cupom ainda não está válido.',
  COUPON_EXPIRED: 'Este cupom expirou.',
  COUPON_LIMIT: 'Este cupom atingiu o limite de utilizações.',
  COUPON_MIN_SUBTOTAL: 'O valor mínimo para usar este cupom não foi atingido.',
  COUPON_FIRST_PURCHASE: 'Este cupom é válido apenas para a primeira compra.',
  COUPON_CUSTOMER: 'Este cupom é pessoal e está vinculado a outro cadastro.',
} as const;

export interface CouponResult {
  valid: boolean;
  code: string;
  couponId: string | null;
  errorCode: string | null;
  message: string;
  discount: number;
  freeShipping: boolean;
}

export interface CouponContext {
  subtotal: number;
  customerId?: string | null;
  priorPaidOrders?: number;
  priorCouponOrders?: number;
  now?: Date;
}

export function validateCoupon(coupon: CouponRow | null | undefined, ctx: CouponContext): CouponResult {
  const code = (coupon?.code ?? '').toUpperCase();
  const fail = (errorCode: keyof typeof COUPON_MESSAGES, message?: string): CouponResult => ({
    valid: false,
    code,
    couponId: coupon?.id ?? null,
    errorCode,
    message: message ?? COUPON_MESSAGES[errorCode],
    discount: 0,
    freeShipping: false,
  });

  if (!coupon) return fail('COUPON_INVALID');
  if (!coupon.is_active) return fail('COUPON_INVALID');

  const now = ctx.now ?? new Date();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now.getTime()) return fail('COUPON_NOT_STARTED');
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now.getTime()) return fail('COUPON_EXPIRED');
  if (coupon.usage_limit !== null && coupon.usage_limit !== undefined && toNumber(coupon.used_count) >= toNumber(coupon.usage_limit)) {
    return fail('COUPON_LIMIT');
  }
  const minSubtotal = toNumber(coupon.min_subtotal);
  if (ctx.subtotal < minSubtotal) {
    return fail('COUPON_MIN_SUBTOTAL', `Este cupom exige um valor mínimo de ${formatBRL(minSubtotal)} em produtos.`);
  }
  if (coupon.customer_id && coupon.customer_id !== (ctx.customerId ?? null)) {
    return fail('COUPON_CUSTOMER');
  }
  if (coupon.first_purchase_only && (ctx.priorPaidOrders ?? 0) > 0) {
    return fail('COUPON_FIRST_PURCHASE');
  }
  if (
    coupon.usage_limit_per_customer !== null &&
    coupon.usage_limit_per_customer !== undefined &&
    coupon.usage_limit_per_customer > 0 &&
    (ctx.priorCouponOrders ?? 0) >= coupon.usage_limit_per_customer
  ) {
    return fail('COUPON_LIMIT');
  }

  let discount = 0;
  let freeShipping = false;

  if (coupon.discount_type === 'percent') {
    discount = round2((ctx.subtotal * toNumber(coupon.discount_value)) / 100);
    if (coupon.max_discount !== null && coupon.max_discount !== undefined) {
      discount = Math.min(discount, toNumber(coupon.max_discount));
    }
  } else if (coupon.discount_type === 'fixed') {
    discount = Math.min(toNumber(coupon.discount_value), ctx.subtotal);
  } else {
    freeShipping = true;
  }

  discount = Math.min(round2(discount), ctx.subtotal);

  return {
    valid: true,
    code,
    couponId: coupon.id,
    errorCode: null,
    message: freeShipping ? 'Cupom de frete grátis aplicado.' : `Cupom aplicado: ${formatBRL(discount)} de desconto.`,
    discount,
    freeShipping,
  };
}
