import { cache } from 'react';
import { createAdminClient } from './supabase/admin';
import type { Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  store_name: 'Barreiras Sex Shop',
  tagline: 'by Universo Íntimo',
  logo_url: null,
  og_image_url: null,
  seo_title: 'Barreiras Sex Shop by Universo Íntimo | Bem-estar e autocuidado íntimo',
  seo_description:
    'Loja online de Barreiras (BA), desde 2017, com produtos de bem-estar e autocuidado íntimo. Entrega discreta, parcelamento e atendimento pelo WhatsApp.',
  whatsapp: '5577999510020',
  email: 'universointimobrrs@gmail.com',
  phone: '77999510020',
  instagram: null,
  facebook: null,
  tiktok: null,
  legal_name: null,
  cnpj: null,
  address_text: 'Barreiras - BA · Loja online',
  announcement_text: 'Entrega discreta · 3x sem juros acima de R$ 100 · Frete grátis acima de R$ 200 para Barreiras',
  free_shipping_threshold: 200,
  pix_discount_percent: 0,
  max_installments: 12,
  interest_free_installments: 3,
  min_installment_value: 50,
  low_stock_threshold: 3,
  order_expiry_hours: 48,
  abandoned_cart_hours: 24,
  age_gate_enabled: true,
  loyalty_enabled: false,
  loyalty_points_per_real: 1,
  loyalty_point_value_cents: 5,
  ga_measurement_id: null,
  meta_pixel_id: null,
  updated_at: new Date(0).toISOString(),
};

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const admin = createAdminClient();
    const { data } = await admin.from('store_settings').select('*').eq('id', 1).maybeSingle();
    if (!data) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...data } as Settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function isPaymentConfigured(): boolean {
  return Boolean((process.env.INFINITEPAY_HANDLE ?? '').trim());
}

export function getEnvStatus() {
  return {
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || '',
    infinitePayHandle: Boolean((process.env.INFINITEPAY_HANDLE ?? '').trim()),
    infinitePayApiKey: Boolean((process.env.INFINITEPAY_API_KEY ?? '').trim()),
    paymentProvider: (process.env.PAYMENT_PROVIDER || 'infinitepay').trim(),
    resend: Boolean((process.env.RESEND_API_KEY ?? '').trim()),
    emailFrom: Boolean((process.env.EMAIL_FROM ?? '').trim()),
    whatsappCloud: Boolean((process.env.WHATSAPP_TOKEN ?? '').trim() && (process.env.WHATSAPP_PHONE_NUMBER_ID ?? '').trim()),
    cronSecret: Boolean((process.env.CRON_SECRET ?? '').trim()),
  };
}
