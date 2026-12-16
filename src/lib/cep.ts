export interface CepAddress {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

const cache = new Map<string, { data: CepAddress | null; at: number }>();
const TTL_MS = 1000 * 60 * 60 * 24;

export async function lookupCep(rawCep: string): Promise<CepAddress | null> {
  const cep = (rawCep ?? '').replace(/\D+/g, '');
  if (cep.length !== 8) return null;

  const cached = cache.get(cep);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(7000),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    if (data.erro) {
      cache.set(cep, { data: null, at: Date.now() });
      return null;
    }
    const address: CepAddress = {
      cep,
      street: String(data.logradouro ?? '').trim(),
      neighborhood: String(data.bairro ?? '').trim(),
      city: String(data.localidade ?? '').trim(),
      state: String(data.uf ?? '').trim().toUpperCase(),
    };
    cache.set(cep, { data: address, at: Date.now() });
    return address;
  } catch {
    return null;
  }
}
