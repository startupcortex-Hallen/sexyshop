import { NextResponse } from 'next/server';
import { runAutomations } from '@/lib/automations';

export const dynamic = 'force-dynamic';

function isAuthorized(request: Request): boolean {
  const secret = (process.env.CRON_SECRET ?? '').trim();
  if (!secret) return false;
  const auth = request.headers.get('authorization');
  if (auth === `Bearer ${secret}`) return true;
  const url = new URL(request.url);
  return url.searchParams.get('secret') === secret;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  try {
    const summary = await runAutomations();
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Erro nas automações.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}
