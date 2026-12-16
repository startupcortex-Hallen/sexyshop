import { NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatZodError, newsletterSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`newsletter:${ip}`, 8, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Aguarde um instante.' }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });

  try {
    const admin = createAdminClient();
    const email = parsed.data.email;
    const { data: existing } = await admin
      .from('store_newsletter_subscribers')
      .select('id')
      .ilike('email', email)
      .maybeSingle();

    if (existing) {
      await admin
        .from('store_newsletter_subscribers')
        .update({ is_active: true, unsubscribed_at: null, source: parsed.data.source ?? 'site' })
        .eq('id', existing.id);
    } else {
      const { error } = await admin.from('store_newsletter_subscribers').insert({
        email,
        source: parsed.data.source ?? 'site',
        is_active: true,
      });
      if (error) {
        if (/duplicate/i.test(error.message)) {
          return NextResponse.json({ ok: true, message: 'Você já está na nossa lista de novidades.' });
        }
        throw new Error(error.message);
      }
    }

    return NextResponse.json({ ok: true, message: 'Cadastro realizado! Em breve você receberá nossas novidades.' });
  } catch {
    return NextResponse.json({ error: 'Não foi possível cadastrar agora. Tente novamente em instantes.' }, { status: 500 });
  }
}
