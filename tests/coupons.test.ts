import { describe, expect, it } from 'vitest';
import { validateCoupon } from '@/lib/coupons';
import type { CouponRow } from '@/lib/types';

function makeCoupon(overrides: Partial<CouponRow> = {}): CouponRow {
  return {
    id: 'c1',
    code: 'TESTE10',
    description: null,
    discount_type: 'percent',
    discount_value: 10,
    min_subtotal: 0,
    max_discount: null,
    first_purchase_only: false,
    starts_at: null,
    expires_at: null,
    usage_limit: null,
    usage_limit_per_customer: null,
    used_count: 0,
    is_active: true,
    customer_id: null,
    ...overrides,
  };
}

describe('validateCoupon', () => {
  it('aplica percentual com teto de desconto máximo', () => {
    const result = validateCoupon(makeCoupon({ discount_value: 10, max_discount: 20 }), { subtotal: 500 });
    expect(result.valid).toBe(true);
    expect(result.discount).toBe(20);
  });

  it('aplica valor fixo limitado ao subtotal', () => {
    const result = validateCoupon(makeCoupon({ discount_type: 'fixed', discount_value: 50 }), { subtotal: 30 });
    expect(result.valid).toBe(true);
    expect(result.discount).toBe(30);
  });

  it('cupom de frete grátis não gera desconto em produtos', () => {
    const result = validateCoupon(makeCoupon({ discount_type: 'free_shipping', discount_value: 0 }), { subtotal: 100 });
    expect(result.valid).toBe(true);
    expect(result.discount).toBe(0);
    expect(result.freeShipping).toBe(true);
  });

  it('rejeita cupom inexistente, inativo, expirado, não iniciado, esgotado e abaixo do mínimo', () => {
    expect(validateCoupon(null, { subtotal: 100 }).errorCode).toBe('COUPON_INVALID');
    expect(validateCoupon(makeCoupon({ is_active: false }), { subtotal: 100 }).errorCode).toBe('COUPON_INVALID');
    expect(validateCoupon(makeCoupon({ expires_at: '2020-01-01T00:00:00Z' }), { subtotal: 100, now: new Date('2026-01-01') }).errorCode).toBe('COUPON_EXPIRED');
    expect(validateCoupon(makeCoupon({ starts_at: '2030-01-01T00:00:00Z' }), { subtotal: 100, now: new Date('2026-01-01') }).errorCode).toBe('COUPON_NOT_STARTED');
    expect(validateCoupon(makeCoupon({ usage_limit: 5, used_count: 5 }), { subtotal: 100 }).errorCode).toBe('COUPON_LIMIT');
    const min = validateCoupon(makeCoupon({ min_subtotal: 150 }), { subtotal: 100 });
    expect(min.valid).toBe(false);
    expect(min.errorCode).toBe('COUPON_MIN_SUBTOTAL');
  });

  it('valida primeira compra e limite por cliente', () => {
    expect(validateCoupon(makeCoupon({ first_purchase_only: true }), { subtotal: 100, priorPaidOrders: 1 }).errorCode).toBe('COUPON_FIRST_PURCHASE');
    expect(validateCoupon(makeCoupon({ first_purchase_only: true }), { subtotal: 100, priorPaidOrders: 0 }).valid).toBe(true);
    expect(validateCoupon(makeCoupon({ usage_limit_per_customer: 1 }), { subtotal: 100, priorCouponOrders: 1 }).errorCode).toBe('COUPON_LIMIT');
  });

  it('cupom pessoal só vale para o cliente vinculado', () => {
    const coupon = makeCoupon({ customer_id: 'cust-1', discount_type: 'fixed', discount_value: 15 });
    expect(validateCoupon(coupon, { subtotal: 100, customerId: 'cust-1' }).valid).toBe(true);
    expect(validateCoupon(coupon, { subtotal: 100, customerId: 'cust-2' }).errorCode).toBe('COUPON_CUSTOMER');
    expect(validateCoupon(coupon, { subtotal: 100, customerId: null }).valid).toBe(false);
  });
});
