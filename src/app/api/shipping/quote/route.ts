import { NextResponse } from 'next/server';
import { lookupCep } from '@/lib/cep';
import { translateDataError } from '@/lib/errors';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { getSettings } from '@/lib/settings';
import { quoteShipping } from '@/lib/shipping';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ShippingMethodRow, ShippingZoneRow } from '@/lib/types';
import { formatZodError, shippingQuotePayloadSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`shipping:${ip}`, 60, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas consultas. Aguarde um instante.' }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const parsed = shippingQuotePayloadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });

  try {
    const address = await lookupCep(parsed.data.cep);
    if (!address) {
      return NextResponse.json({ error: 'CEP não encontrado. Confira os números digitados.' }, { status: 404 });
    }

    const admin = createAdminClient();
    const settings = await getSettings();
    const [methodsRes, zonesRes] = await Promise.all([
      admin.from('store_shipping_methods').select('*').eq('is_active', true).order('position', { ascending: true }),
      admin.from('store_shipping_zones').select('*').eq('is_active', true),
    ]);

    const options = quoteShipping({
      cep: address.cep,
      city: address.city,
      state: address.state,
      subtotal: parsed.data.subtotal,
      methods: (methodsRes.data ?? []) as ShippingMethodRow[],
      zones: (zonesRes.data ?? []) as ShippingZoneRow[],
      defaultFreeThreshold: settings.free_shipping_threshold,
      couponFreeShipping: parsed.data.coupon_free_shipping,
    });

    return NextResponse.json({ address, options });
  } catch (err) {
    return NextResponse.json({ error: translateDataError(err) }, { status: 500 });
  }
}
