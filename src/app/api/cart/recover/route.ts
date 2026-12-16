import { NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';
import { effectivePriceFor } from '@/lib/pricing';
import { isUuid, round2, toNumber } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function GET(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`recover:${ip}`, 30, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas consultas. Aguarde um instante.' }, { status: 429 });

  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  if (!isUuid(token)) return NextResponse.json({ error: 'Link inválido.' }, { status: 400 });

  try {
    const admin = createAdminClient();
    const { data: cart } = await admin
      .from('store_carts')
      .select('id, token, coupon_code, status, store_cart_items(quantity, variant_id, product_id)')
      .eq('token', token)
      .maybeSingle();

    if (!cart) return NextResponse.json({ error: 'Carrinho não encontrado.' }, { status: 404 });
    const cartItems = ((cart as any).store_cart_items ?? []) as { quantity: number; variant_id: string; product_id: string }[];
    if (cartItems.length === 0) return NextResponse.json({ items: [], couponCode: cart.coupon_code ?? null });

    const ids = cartItems.map((i) => i.variant_id);
    const [variantsRes, promosRes] = await Promise.all([
      admin
        .from('store_product_variants')
        .select(
          'id, product_id, option_type, option_value, price_override, stock_quantity, is_active, product:store_products(id, name, slug, price, compare_at_price, category_id, is_active, store_product_images(url, position, is_primary))',
        )
        .in('id', ids),
      admin.from('store_promotions').select('category_id, discount_percent, starts_at, ends_at').eq('is_active', true),
    ]);

    const now = Date.now();
    const promos = (promosRes.data ?? []).filter((p: any) => {
      if (p.starts_at && new Date(p.starts_at).getTime() > now) return false;
      if (p.ends_at && new Date(p.ends_at).getTime() <= now) return false;
      return true;
    });
    const variantMap = new Map<string, any>((variantsRes.data ?? []).map((v: any) => [v.id, v]));

    const items = cartItems
      .map((ci) => {
        const variant = variantMap.get(ci.variant_id);
        const product = firstRelation(variant?.product);
        if (!variant || !variant.is_active || !product || !product.is_active) return null;
        let promoPercent = 0;
        for (const promo of promos) {
          if (promo.category_id === null || promo.category_id === product.category_id) {
            promoPercent = Math.max(promoPercent, toNumber(promo.discount_percent));
          }
        }
        const base = round2(toNumber(variant.price_override ?? product.price));
        const price = effectivePriceFor(base, promoPercent);
        const compareCandidate = Math.max(toNumber(product.compare_at_price), promoPercent > 0 ? base : 0);
        const images = [...(product.store_product_images ?? [])].sort((a: any, b: any) => {
          if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
          return toNumber(a.position) - toNumber(b.position);
        });
        return {
          variantId: variant.id,
          productId: product.id,
          quantity: Math.min(99, Math.max(1, ci.quantity)),
          name: product.name,
          slug: product.slug,
          variantLabel: variant.option_type === 'Opção' ? variant.option_value : `${variant.option_type}: ${variant.option_value}`,
          image: images[0]?.url ?? null,
          price,
          compareAtPrice: compareCandidate > price ? round2(compareCandidate) : null,
          stockQuantity: Math.max(0, toNumber(variant.stock_quantity)),
        };
      })
      .filter(Boolean);

    return NextResponse.json({ items, couponCode: cart.coupon_code ?? null });
  } catch {
    return NextResponse.json({ error: 'Não foi possível recuperar o carrinho.' }, { status: 500 });
  }
}
