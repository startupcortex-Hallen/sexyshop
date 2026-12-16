import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CheckoutClient, type CheckoutDefaults } from '@/components/store/CheckoutClient';
import { getSessionUser } from '@/lib/auth';
import { getSettings, isPaymentConfigured } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Finalize sua compra com segurança e discrição.',
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [settings, session] = await Promise.all([getSettings(), getSessionUser().catch(() => null)]);

  let defaults: CheckoutDefaults = { name: '', email: '', phone: '', cpf: '' };
  if (session) {
    try {
      const admin = createAdminClient();
      const { data: customer } = await admin
        .from('store_customers')
        .select('full_name, email, phone, cpf')
        .eq('user_id', session.id)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      defaults = {
        name: customer?.full_name || session.profile?.full_name || '',
        email: customer?.email || session.email || '',
        phone: customer?.phone || session.profile?.phone || '',
        cpf: customer?.cpf || '',
      };
    } catch {
      defaults = { name: session.profile?.full_name ?? '', email: session.email ?? '', phone: session.profile?.phone ?? '', cpf: '' };
    }
  }

  const apiKeyConfigured = Boolean((process.env.INFINITEPAY_API_KEY ?? '').trim());

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Carrinho', href: '/carrinho' }, { label: 'Checkout' }]} />
      <CheckoutClient
        defaults={defaults}
        whatsapp={settings.whatsapp}
        settings={{
          paymentConfigured: isPaymentConfigured(),
          pixDiscountPercent: apiKeyConfigured ? Number(settings.pix_discount_percent) || 0 : 0,
          maxInstallments: Number(settings.max_installments) || 12,
          interestFreeInstallments: Number(settings.interest_free_installments) || 3,
          minInstallmentValue: Number(settings.min_installment_value) || 50,
          freeShippingThreshold: Number(settings.free_shipping_threshold) || 0,
        }}
      />
    </>
  );
}
