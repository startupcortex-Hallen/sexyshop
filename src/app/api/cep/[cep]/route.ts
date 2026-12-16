import { NextResponse } from 'next/server';
import { lookupCep } from '@/lib/cep';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ cep: string }> }) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`cep:${ip}`, 60, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas consultas. Aguarde um instante.' }, { status: 429 });

  const { cep } = await params;
  const address = await lookupCep(cep);
  if (!address) {
    return NextResponse.json({ error: 'CEP não encontrado. Confira os números digitados.' }, { status: 404 });
  }
  return NextResponse.json({ address });
}
