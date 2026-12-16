import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { translateDataError } from '@/lib/errors';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { computeQuote } from '@/lib/server/quote';
import { createAdminClient } from '@/lib/supabase/admin';
import { isUuid } from '@/lib/utils';
import { formatZodError, quotePayloadSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface SyncArgs {
  token: string;
  items: { variant_id: string; quantity: number }[];
  couponCode: string | null;
  contactEmail: string | null;
  consent: boolean;
  customerId: string | null;
}

async function syncCart(args: SyncArgs) {
  try {
    const admin = createAdminClient();
    const validItems = args.items.filter((i) => i.quantity > 0);
    const { data: cart, error } = await admin
      .from('store_carts')
      .upsert(
        {
          token: args.token,
          customer_id: args.customerId,
          contact_email: args.contactEmail,
          marketing_consent: args.consent,
          coupon_code: args.couponCode,
          status: 'active',
          last_activity_at: new Date().toISOString(),
        },
        { onConflict: 'token' },
      )
      .select('id')
      .single();
    if (error || !cart) return;

    await admin.from('store_cart_items').delete().eq('cart_id', cart.id);
    if (validItems.length === 0) return;

    const ids = validItems.map((i) => i.variant_id);
    const { data: variants } = await admin.from('store_product_variants').select('id, product_id, is_active').in('id', ids);
    const productByVariant = new Map((variants ?? []).filter((v: any) => v.is_active).map((v: any) => [v.id, v.product_id]));
    const rows = validItems
      .filter((i) => productByVariant.has(i.variant_id))
      .map((i) => ({
        cart_id: cart.id,
        product_id: productByVariant.get(i.variant_id),
        variant_id: i.variant_id,
        quantity: Math.min(99, i.quantity),
      }));
    if (rows.length > 0) await admin.from('store_cart_items').insert(rows);
  } catch {
    // A sincronizacao do carrinho para recuperacao nunca bloqueia a loja.
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`quote:${ip}`, 180, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Muitas requisições. Aguarde alguns segundos.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const parsed = quotePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    const session = await getSessionUser().catch(() => null);
    const quote = await computeQuote({
      items: parsed.data.items,
      couponCode: parsed.data.coupon_code ?? null,
      customerId: session?.customerId ?? null,
      email: parsed.data.contact_email ?? session?.email ?? null,
    });

    if (isUuid(parsed.data.cart_token) && parsed.data.cart_token) {
      const consent = Boolean(parsed.data.marketing_consent && parsed.data.contact_email);
      await syncCart({
        token: parsed.data.cart_token,
        items: parsed.data.items,
        couponCode: parsed.data.coupon_code ?? null,
        contactEmail: consent ? (parsed.data.contact_email ?? null) : null,
        consent,
        customerId: session?.customerId ?? null,
      });
    }

    return NextResponse.json({ quote });
  } catch (err) {
    return NextResponse.json({ error: translateDataError(err) }, { status: 500 });
  }
}
