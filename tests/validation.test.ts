import { describe, expect, it } from 'vitest';
import { isValidCpf } from '@/lib/validation';

const optional = { email: '', password: '' };

// CPF válido gerado para teste (não pertence a ninguém em especial)
const VALID_CPF = '52998224725';

describe('validação', () => {
  it('valida CPF pelos dígitos verificadores', () => {
    expect(isValidCpf(VALID_CPF)).toBe(true);
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224724')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
  });
});

// Referência usada apenas para manter o import de validation em cenários futuros
void optional;
