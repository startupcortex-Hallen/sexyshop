import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { displayAuthorName } from '@/lib/utils';
import { formatZodError, reviewSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

async function hasPaidPurchase(userId: string, email: string | null, productId: string): Promise<boolean> {
  const admin = createAdminClient();
  const base = () =>
    admin
      .from('store_orders')
      .select('id, store_order_items!inner(product_id)')
      .eq('payment_status', 'paid')
      .eq('store_order_items.product_id', productId)
      .limit(1);

  const { data: byUser } = await base().eq('user_id', userId);
  if (byUser && byUser.length > 0) return true;
  if (email) {
    const { data: byEmail } = await base().ilike('customer_email', email);
    if (byEmail && byEmail.length > 0) return true;
  }
  return false;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`review:${ip}`, 6, 10 * 60_000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Aguarde alguns minutos.' }, { status: 429 });

  const session = await getSessionUser().catch(() => null);
  if (!session) {
    return NextResponse.json({ error: 'Entre na sua conta para enviar uma avaliação.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  const data = parsed.data;

  try {
    const admin = createAdminClient();
    const { data: product } = await admin
      .from('store_products')
      .select('id, name')
      .eq('id', data.product_id)
      .eq('is_active', true)
      .maybeSingle();
    if (!product) return NextResponse.json({ error: 'Produto não encontrado.' }, { status: 404 });

    // Uma avaliacao por comprador/produto
    const { data: existing } = await admin
      .from('store_reviews')
      .select('id')
      .eq('product_id', data.product_id)
      .eq('user_id', session.id)
      .limit(1);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: 'Você já enviou uma avaliação para este produto.' }, { status: 409 });
    }

    const verified = await hasPaidPurchase(session.id, session.email, data.product_id);
    const fullName = session.profile?.full_name || session.email?.split('@')[0] || 'Cliente';
    const authorName = displayAuthorName(fullName);

    const { error } = await admin.from('store_reviews').insert({
      product_id: data.product_id,
      user_id: session.id,
      customer_id: session.customerId,
      author_name: authorName,
      rating: data.rating,
      title: data.title?.trim() || null,
      comment: data.comment.trim(),
      is_approved: false,
      is_verified_purchase: verified,
    });
    if (error) throw new Error(error.message);

    const settings = await getSettings();
    await admin.from('store_notifications').insert({
      channel: 'email',
      template: 'admin_new_review',
      recipient: settings.email,
      subject: `Nova avaliação aguardando moderação: ${product.name}`,
      body: `${authorName} enviou uma avaliação de ${data.rating}/5 para "${product.name}".${verified ? ' Compra verificada.' : ''}\n\nAcesse o painel administrativo para aprovar ou recusar.`,
      metadata: { product_id: product.id },
    }).then(() => undefined);

    await logAudit({
      actorId: session.id,
      actorEmail: session.email,
      action: 'review_submitted',
      entity: 'product',
      entityId: product.id,
      details: { rating: data.rating, verified },
    });

    return NextResponse.json({ ok: true, message: 'Avaliação enviada! Ela será publicada após moderação.' });
  } catch {
    return NextResponse.json({ error: 'Não foi possível enviar sua avaliação agora. Tente novamente.' }, { status: 500 });
  }
}
