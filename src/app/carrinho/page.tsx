import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CartView } from '@/components/store/CartView';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Carrinho de compras',
  description: 'Revise os itens do seu carrinho na Barreiras Sex Shop by Universo Íntimo.',
  robots: { index: false, follow: true },
};

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSettings()]);
  const rawToken = Array.isArray(sp.recuperar) ? sp.recuperar[0] : sp.recuperar;
  const recoverToken = rawToken && /^[0-9a-f-]{36}$/i.test(rawToken) ? rawToken : null;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Carrinho' }]} />
      <CartView recoverToken={recoverToken} freeShippingThreshold={Number(settings.free_shipping_threshold) || 0} />
    </>
  );
}
