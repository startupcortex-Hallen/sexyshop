import { describe, expect, it } from 'vitest';
import { quoteShipping, shippingEstimate } from '@/lib/shipping';
import type { ShippingMethodRow, ShippingZoneRow } from '@/lib/types';

const methods: ShippingMethodRow[] = [
  { id: 'local', name: 'Entrega local em Barreiras', description: null, kind: 'local', base_price: 10, free_above: 200, min_days: 1, max_days: 2, city: 'Barreiras', state: 'BA', instructions: null, is_active: true, position: 1 },
  { id: 'pickup', name: 'Retirada', description: null, kind: 'pickup', base_price: 0, free_above: 0, min_days: 0, max_days: 1, city: null, state: null, instructions: null, is_active: true, position: 3 },
  { id: 'national', name: 'Envio para outras cidades', description: null, kind: 'cep_zone', base_price: 0, free_above: 0, min_days: 3, max_days: 12, city: null, state: null, instructions: null, is_active: true, position: 2 },
  { id: 'inactive', name: 'Inativa', description: null, kind: 'local', base_price: 1, free_above: null, min_days: 1, max_days: 1, city: 'Barreiras', state: 'BA', instructions: null, is_active: false, position: 0 },
];

const zones: ShippingZoneRow[] = [
  { id: 'z-ne', method_id: 'national', name: 'Nordeste', cep_from: '40000000', cep_to: '65999999', price: 24.9, min_days: 3, max_days: 9, is_active: true },
  { id: 'z-se', method_id: 'national', name: 'Sudeste', cep_from: '01000000', cep_to: '39999999', price: 29.9, min_days: 4, max_days: 10, is_active: true },
  { id: 'z-off', method_id: 'national', name: 'Inativa', cep_from: '70000000', cep_to: '79999999', price: 1, min_days: 1, max_days: 1, is_active: false },
];

const base = { methods, zones, defaultFreeThreshold: 150 };

describe('quoteShipping', () => {
  it('oferece entrega local para Barreiras/BA com prazo e valor', () => {
    const options = quoteShipping({ ...base, cep: '47800100', city: 'Barreiras', state: 'BA', subtotal: 50 });
    const local = options.find((o) => o.methodId === 'local');
    expect(local).toBeDefined();
    expect(local?.price).toBe(10);
    expect(local?.estimate).toBe('1 a 2 dias úteis');
    expect(local?.requiresAddress).toBe(true);
  });

  it('não oferece entrega local para outra cidade', () => {
    const options = quoteShipping({ ...base, cep: '01001000', city: 'São Paulo', state: 'SP', subtotal: 50 });
    expect(options.some((o) => o.methodId === 'local')).toBe(false);
  });

  it('aplica frete grátis da modalidade quando subtotal atinge free_above', () => {
    const paid = quoteShipping({ ...base, cep: '47800100', city: 'Barreiras', state: 'BA', subtotal: 199.99 });
    expect(paid.find((o) => o.methodId === 'local')?.price).toBe(10);
    const free = quoteShipping({ ...base, cep: '47800100', city: 'Barreiras', state: 'BA', subtotal: 200 });
    expect(free.find((o) => o.methodId === 'local')).toMatchObject({ price: 0, isFree: true, originalPrice: 10 });
  });

  it('free_above = 0 desativa frete grátis por valor na modalidade', () => {
    const options = quoteShipping({ ...base, cep: '47800100', city: 'Barreiras', state: 'BA', subtotal: 5000 });
    const national = options.find((o) => o.methodId === 'national');
    expect(national?.zoneId).toBe('z-ne');
    expect(national?.price).toBe(24.9);
    expect(national?.isFree).toBe(false);
    expect(national?.estimate).toBe('3 a 9 dias úteis');
  });

  it('escolhe a região correta pelo CEP e ignora regiões inativas', () => {
    const sp = quoteShipping({ ...base, cep: '01310100', city: 'São Paulo', state: 'SP', subtotal: 100 });
    expect(sp.find((o) => o.methodId === 'national')?.zoneId).toBe('z-se');
    expect(sp.find((o) => o.methodId === 'national')?.price).toBe(29.9);
    const centroOeste = quoteShipping({ ...base, cep: '70040900', city: 'Brasília', state: 'DF', subtotal: 100 });
    expect(centroOeste.some((o) => o.methodId === 'national')).toBe(false);
  });

  it('cupom de frete grátis zera qualquer modalidade', () => {
    const sp = quoteShipping({ ...base, cep: '01310100', city: 'São Paulo', state: 'SP', subtotal: 100, couponFreeShipping: true });
    expect(sp.find((o) => o.methodId === 'national')).toMatchObject({ price: 0, isFree: true });
  });

  it('retirada não exige endereço e é grátis', () => {
    const options = quoteShipping({ ...base, cep: '01310100', city: 'São Paulo', state: 'SP', subtotal: 100 });
    expect(options.find((o) => o.methodId === 'pickup')).toMatchObject({ price: 0, isFree: true, requiresAddress: false, estimate: 'Retirada' });
  });

  it('retorna vazio para CEP inválido', () => {
    expect(quoteShipping({ ...base, cep: '123', city: 'Barreiras', state: 'BA', subtotal: 100 })).toEqual([]);
  });

  it('formata estimativa', () => {
    expect(shippingEstimate(1, 1)).toBe('1 dia útil');
    expect(shippingEstimate(2, 2)).toBe('2 dias úteis');
    expect(shippingEstimate(0, 0)).toBe('No mesmo dia');
    expect(shippingEstimate(0, 0, true)).toBe('Retirada');
  });
});
