import type { ShippingMethodRow, ShippingQuoteOption, ShippingZoneRow } from './types';
import { normalizeText, round2, toNumber } from './utils';

export interface ShippingQuoteInput {
  cep: string;
  city: string;
  state: string;
  subtotal: number;
  methods: ShippingMethodRow[];
  zones: ShippingZoneRow[];
  defaultFreeThreshold: number;
  couponFreeShipping?: boolean;
}

export function shippingEstimate(minDays: number, maxDays: number, pickup = false): string {
  if (pickup) return 'Retirada';
  if (minDays === maxDays) {
    if (minDays === 0) return 'No mesmo dia';
    return minDays === 1 ? '1 dia útil' : `${minDays} dias úteis`;
  }
  return `${minDays} a ${maxDays} dias úteis`;
}

export function quoteShipping(input: ShippingQuoteInput): ShippingQuoteOption[] {
  const cep = (input.cep ?? '').replace(/\D+/g, '');
  if (cep.length !== 8) return [];

  const subtotal = toNumber(input.subtotal);
  const city = normalizeText(input.city);
  const state = (input.state ?? '').trim().toUpperCase();
  const options: ShippingQuoteOption[] = [];

  for (const method of [...input.methods].sort((a, b) => a.position - b.position)) {
    if (!method.is_active) continue;

    if (method.kind === 'pickup') {
      options.push({
        methodId: method.id,
        zoneId: null,
        name: method.name,
        description: method.description,
        price: 0,
        originalPrice: 0,
        isFree: true,
        estimate: 'Retirada',
        kind: 'pickup',
        requiresAddress: false,
        instructions: method.instructions,
        minDays: method.min_days,
        maxDays: method.max_days,
      });
      continue;
    }

    if (method.kind === 'local') {
      if (method.city && normalizeText(method.city) !== city) continue;
      if (method.state && method.state.trim().toUpperCase() !== state) continue;

      const basePrice = round2(toNumber(method.base_price));
      const threshold = method.free_above === null || method.free_above === undefined ? toNumber(input.defaultFreeThreshold) : toNumber(method.free_above);
      const freeByThreshold = threshold > 0 && subtotal >= threshold;
      const isFree = freeByThreshold || Boolean(input.couponFreeShipping);
      const price = isFree ? 0 : basePrice;

      options.push({
        methodId: method.id,
        zoneId: null,
        name: method.name,
        description: method.description,
        price,
        originalPrice: basePrice,
        isFree,
        estimate: shippingEstimate(method.min_days, method.max_days),
        kind: 'local',
        requiresAddress: true,
        instructions: method.instructions,
        minDays: method.min_days,
        maxDays: method.max_days,
      });
      continue;
    }

    // cep_zone: procura a regiao que cobre o CEP dentro deste metodo
    const zone = input.zones.find(
      (z) => z.method_id === method.id && z.is_active && cep >= z.cep_from && cep <= z.cep_to,
    );
    if (!zone) continue;

    const basePrice = round2(toNumber(zone.price));
    const threshold = method.free_above === null || method.free_above === undefined ? toNumber(input.defaultFreeThreshold) : toNumber(method.free_above);
    const freeByThreshold = threshold > 0 && subtotal >= threshold;
    const isFree = freeByThreshold || Boolean(input.couponFreeShipping);
    const price = isFree ? 0 : basePrice;

    options.push({
      methodId: method.id,
      zoneId: zone.id,
      name: method.name,
      description: method.description,
      price,
      originalPrice: basePrice,
      isFree,
      estimate: shippingEstimate(zone.min_days, zone.max_days),
      kind: 'cep_zone',
      requiresAddress: true,
      instructions: method.instructions,
      minDays: zone.min_days,
      maxDays: zone.max_days,
    });
  }

  return options;
}
