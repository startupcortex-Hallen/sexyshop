import { validateCoupon } from '@/lib/coupons';
import { effectivePriceFor, freeShippingProgress, pricingFromSettings } from '@/lib/pricing';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import type { CartQuote, CartQuoteItem, CouponRow } from '@/lib/types';
import { round2, toNumber } from '@/lib/utils';

export interface ComputeQuoteParams {
  items: { variant_id: string; quantity: number }[];
  couponCode?: string | null;
  customerId?: string | null;
  email?: string | null;
}

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function primaryImage(product: any): string | null {
  const images = [...(product?.store_product_images ?? [])].sort((a: any, b: any) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return toNumber(a.position) - toNumber(b.position);
  });
  return images[0]?.url ?? null;
}

export async function computeQuote(params: ComputeQuoteParams): Promise<CartQuote> {
  const admin = createAdminClient();
  const settings = await getSettings();
  const pricing = pricingFromSettings(settings);

  const progressThreshold = toNumber(settings.free_shipping_threshold);

  // Consolida itens repetidos e limita a quantidade
  const merged = new Map<string, number>();
  for (const item of params.items) {
    if (!item?.variant_id) continue;
    const current = merged.get(item.variant_id) ?? 0;
    merged.set(item.variant_id, Math.min(99, current + Math.max(1, Math.floor(toNumber(item.quantity, 1)))));
  }

  if (merged.size === 0) {
    const emptyProgress = freeShippingProgress(0, progressThreshold);
    return {
      items: [],
      subtotal: 0,
      discountTotal: 0,
      coupon: null,
      total: 0,
      freeShippingThreshold: progressThreshold,
      freeShippingRemaining: emptyProgress.remaining,
      freeShippingPercent: emptyProgress.percent,
      hasIssues: false,
      pricing,
    };
  }

  const variantIds = [...merged.keys()];
  const now = new Date();

  const [variantsRes, promosRes] = await Promise.all([
    admin
      .from('store_product_variants')
      .select(
        'id, product_id, option_type, option_value, price_override, stock_quantity, is_active, product:store_products(id, name, slug, price, compare_at_price, category_id, is_active, store_product_images(url, position, is_primary))',
      )
      .in('id', variantIds),
    admin.from('store_promotions').select('category_id, discount_percent, starts_at, ends_at, is_active').eq('is_active', true),
  ]);

  if (variantsRes.error) throw new Error(variantsRes.error.message);

  const variantsById = new Map<string, any>((variantsRes.data ?? []).map((v: any) => [v.id, v]));
  const promos = (promosRes.data ?? []).filter((p: any) => {
    if (p.starts_at && new Date(p.starts_at).getTime() > now.getTime()) return false;
    if (p.ends_at && new Date(p.ends_at).getTime() <= now.getTime()) return false;
    return true;
  });

  const quoteItems: CartQuoteItem[] = [];
  let subtotal = 0;
  let hasIssues = false;

  for (const [variantId, requestedQuantity] of merged) {
    const variant = variantsById.get(variantId);
    const product = firstRelation(variant?.product);

    if (!variant || !variant.is_active || !product || !product.is_active) {
      hasIssues = true;
      quoteItems.push({
        variantId,
        productId: product?.id ?? '',
        name: product?.name ?? 'Produto indisponível',
        slug: product?.slug ?? '',
        variantLabel:
          variant?.option_type && variant.option_type !== 'Opção'
            ? `${variant.option_type}: ${variant.option_value}`
            : (variant?.option_value ?? ''),
        image: primaryImage(product),
        unitPrice: 0,
        compareAtPrice: null,
        quantity: 0,
        requestedQuantity,
        lineTotal: 0,
        stockQuantity: 0,
        available: false,
        adjusted: true,
        message: 'Produto indisponível. Remova este item do carrinho.',
      });
      continue;
    }

    let promoPercent = 0;
    for (const promo of promos) {
      if (promo.category_id === null || promo.category_id === product.category_id) {
        promoPercent = Math.max(promoPercent, toNumber(promo.discount_percent));
      }
    }

    const base = round2(toNumber(variant.price_override ?? product.price));
    const unitPrice = effectivePriceFor(base, promoPercent);
    const compareCandidate = Math.max(toNumber(product.compare_at_price), promoPercent > 0 ? base : 0);
    const compareAtPrice = compareCandidate > unitPrice ? round2(compareCandidate) : null;
    const stock = Math.max(0, toNumber(variant.stock_quantity));
    const available = stock > 0;
    const quantity = Math.min(requestedQuantity, stock);
    const adjusted = quantity !== requestedQuantity;
    if (!available || adjusted) hasIssues = true;

    quoteItems.push({
      variantId,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      variantLabel: variant.option_type === 'Opção' ? variant.option_value : `${variant.option_type}: ${variant.option_value}`,
      image: primaryImage(product),
      unitPrice,
      compareAtPrice,
      quantity,
      requestedQuantity,
      lineTotal: round2(unitPrice * quantity),
      stockQuantity: stock,
      available,
      adjusted,
      message: !available ? 'Produto esgotado. Remova este item do carrinho.' : adjusted ? `Temos apenas ${stock} unidade(s) em estoque. Ajuste a quantidade.` : null,
    });

    subtotal += round2(unitPrice * quantity);
  }

  subtotal = round2(subtotal);

  // Cupom
  const rawCode = (params.couponCode ?? '').trim().toUpperCase();
  let couponResult: CartQuote['coupon'] = null;
  let discountTotal = 0;

  if (rawCode) {
    const { data: couponData } = await admin.from('store_coupons').select('*').ilike('code', rawCode).maybeSingle();
    const coupon = (couponData as CouponRow | null) ?? null;

    let priorPaidOrders = 0;
    let priorCouponOrders = 0;
    const email = (params.email ?? '').trim().toLowerCase();
    if (email && coupon && (coupon.first_purchase_only || coupon.usage_limit_per_customer)) {
      if (coupon.first_purchase_only) {
        const { count } = await admin
          .from('store_orders')
          .select('id', { count: 'exact', head: true })
          .ilike('customer_email', email)
          .eq('payment_status', 'paid');
        priorPaidOrders = count ?? 0;
      }
      if (coupon.usage_limit_per_customer) {
        const { count } = await admin
          .from('store_orders')
          .select('id', { count: 'exact', head: true })
          .ilike('customer_email', email)
          .ilike('coupon_code', rawCode)
          .neq('status', 'canceled');
        priorCouponOrders = count ?? 0;
      }
    }

    const result = validateCoupon(coupon, {
      subtotal,
      customerId: params.customerId ?? null,
      priorPaidOrders,
      priorCouponOrders,
      now,
    });

    couponResult = {
      code: rawCode,
      valid: result.valid,
      message: result.message,
      discount: result.discount,
      freeShipping: result.freeShipping,
    };
    if (result.valid) discountTotal = Math.min(result.discount, subtotal);
  }

  const total = round2(Math.max(0, subtotal - discountTotal));
  const progress = freeShippingProgress(subtotal, progressThreshold);

  return {
    items: quoteItems,
    subtotal,
    discountTotal,
    coupon: couponResult,
    total,
    freeShippingThreshold: progressThreshold,
    freeShippingRemaining: progress.remaining,
    freeShippingPercent: progress.percent,
    hasIssues,
    pricing,
  };
}
