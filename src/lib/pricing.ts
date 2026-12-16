import type { PricingConfig, Settings } from './types';
import { formatBRL, round2, toNumber } from './utils';

export interface InstallmentPlan {
  count: number;
  value: number;
  interestFree: boolean;
  maxInstallments: number;
}

export function pricingFromSettings(settings: Pick<Settings, 'pix_discount_percent' | 'max_installments' | 'interest_free_installments' | 'min_installment_value'>): PricingConfig {
  return {
    pixDiscountPercent: toNumber(settings.pix_discount_percent),
    maxInstallments: toNumber(settings.max_installments, 12),
    interestFreeInstallments: toNumber(settings.interest_free_installments, 3),
    minInstallmentValue: toNumber(settings.min_installment_value, 50),
  };
}

export function effectivePriceFor(basePrice: number, promotionPercent?: number | null): number {
  const base = round2(toNumber(basePrice));
  const promo = toNumber(promotionPercent, 0);
  if (promo <= 0) return base;
  return round2(base * (1 - promo / 100));
}

export function discountPercent(price: number, compareAt?: number | null): number {
  const compare = toNumber(compareAt);
  if (!compare || compare <= price || price <= 0) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

// Parcelamento sem juros seguindo a regra da loja: no maximo N parcelas,
// somente se cada parcela ficar acima do valor minimo configurado.
export function getInstallmentPlan(price: number, cfg: PricingConfig): InstallmentPlan {
  const value = round2(toNumber(price));
  const maxByValue = cfg.minInstallmentValue > 0 ? Math.floor(value / cfg.minInstallmentValue) : cfg.maxInstallments;
  const count = Math.min(cfg.interestFreeInstallments, cfg.maxInstallments, maxByValue, 12);
  if (!Number.isFinite(count) || count < 2) {
    return { count: 0, value: 0, interestFree: true, maxInstallments: cfg.maxInstallments };
  }
  return { count, value: round2(value / count), interestFree: true, maxInstallments: cfg.maxInstallments };
}

export function formatInstallments(price: number, cfg: PricingConfig): string | null {
  const plan = getInstallmentPlan(price, cfg);
  if (plan.count < 2) return null;
  return `${plan.count}x de ${formatBRL(plan.value)} sem juros`;
}

export function pixPriceFor(price: number, cfg: PricingConfig): number | null {
  const pct = toNumber(cfg.pixDiscountPercent);
  if (pct <= 0) return null;
  return round2(toNumber(price) * (1 - pct / 100));
}

export function freeShippingProgress(subtotal: number, threshold: number) {
  const min = toNumber(threshold);
  const sub = toNumber(subtotal);
  if (min <= 0) return { eligible: false, remaining: 0, percent: 0 };
  const remaining = Math.max(0, round2(min - sub));
  const percent = Math.min(100, Math.round((sub / min) * 100));
  return { eligible: sub >= min, remaining, percent };
}
