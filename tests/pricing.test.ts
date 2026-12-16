import { describe, expect, it } from 'vitest';
import {
  discountPercent,
  effectivePriceFor,
  formatInstallments,
  freeShippingProgress,
  getInstallmentPlan,
  pixPriceFor,
  pricingFromSettings,
} from '@/lib/pricing';

const cfg = pricingFromSettings({
  pix_discount_percent: 5,
  max_installments: 12,
  interest_free_installments: 3,
  min_installment_value: 50,
});

describe('pricing', () => {
  it('aplica promoção percentual com arredondamento', () => {
    expect(effectivePriceFor(100, 10)).toBe(90);
    expect(effectivePriceFor(24.9, 0)).toBe(24.9);
    expect(effectivePriceFor(12, 66)).toBe(4.08);
    expect(effectivePriceFor(10, null)).toBe(10);
  });

  it('calcula percentual de desconto apenas quando compareAt é maior', () => {
    expect(discountPercent(12, 21.9)).toBe(45);
    expect(discountPercent(10, 10)).toBe(0);
    expect(discountPercent(10, null)).toBe(0);
  });

  it('parcelamento sem juros segue o valor mínimo da parcela (regra da referência)', () => {
    expect(getInstallmentPlan(24.9, cfg).count).toBe(0);
    expect(getInstallmentPlan(99, cfg).count).toBe(0);
    expect(getInstallmentPlan(109.9, cfg)).toMatchObject({ count: 2, value: 54.95 });
    expect(getInstallmentPlan(119.9, cfg)).toMatchObject({ count: 2, value: 59.95 });
    expect(getInstallmentPlan(289.9, cfg)).toMatchObject({ count: 3, value: 96.63 });
    expect(getInstallmentPlan(489.9, cfg)).toMatchObject({ count: 3, value: 163.3 });
    expect(getInstallmentPlan(149.9, cfg)).toMatchObject({ count: 2, value: 74.95 });
    expect(formatInstallments(109.9, cfg)).toContain('2x de');
    expect(formatInstallments(24.9, cfg)).toBeNull();
  });

  it('nunca ultrapassa o máximo de parcelas sem juros configurado', () => {
    const small = { ...cfg, interestFreeInstallments: 2, maxInstallments: 2 };
    expect(getInstallmentPlan(500, small).count).toBe(2);
    expect(getInstallmentPlan(500, small).value).toBe(250);
  });

  it('calcula preço no Pix com desconto configurado', () => {
    expect(pixPriceFor(100, cfg)).toBe(95);
    expect(pixPriceFor(24.9, cfg)).toBe(23.66);
    expect(pixPriceFor(100, { ...cfg, pixDiscountPercent: 0 })).toBeNull();
  });

  it('progresso do frete grátis', () => {
    expect(freeShippingProgress(50, 200)).toEqual({ eligible: false, remaining: 150, percent: 25 });
    expect(freeShippingProgress(200, 200)).toEqual({ eligible: true, remaining: 0, percent: 100 });
    expect(freeShippingProgress(260, 200)).toEqual({ eligible: true, remaining: 0, percent: 100 });
    expect(freeShippingProgress(10, 0)).toEqual({ eligible: false, remaining: 0, percent: 0 });
  });
});
