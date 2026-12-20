import type { Metadata, Viewport } from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';
import { AgeGate } from '@/components/store/AgeGate';
import { Analytics } from '@/components/store/Analytics';
import { CartDrawer } from '@/components/store/CartDrawer';
import { CartQuoteSync } from '@/components/store/CartQuoteSync';
import { CookieConsent } from '@/components/store/CookieConsent';
import { Footer } from '@/components/store/Footer';
import { Header } from '@/components/store/Header';
import { FloatingBottomNav } from '@/components/store/FloatingBottomNav';
import { PageTransition } from '@/components/store/PageTransition';
import { ToastViewport } from '@/components/store/ToastViewport';
import { WhatsAppButton } from '@/components/store/WhatsAppButton';
import { getSettings } from '@/lib/settings';

const display = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const title = settings.seo_title || `${settings.store_name} ${settings.tagline}`;
  const description =
    settings.seo_description ||
    'Produtos de bem-estar e autocuidado íntimo com entrega discreta, pagamento seguro e atendimento humano.';

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${settings.store_name}` },
    description,
    applicationName: settings.store_name,
    keywords: [
      'barreiras sex shop',
      'universo íntimo',
      'bem-estar íntimo',
      'lubrificantes',
      'vibradores',
      'lingerie',
      'cosméticos íntimos',
      'Barreiras Bahia',
    ],
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: siteUrl,
      siteName: `${settings.store_name} ${settings.tagline}`,
      title,
      description,
      images: settings.og_image_url ? [{ url: settings.og_image_url, alt: settings.store_name }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: settings.og_image_url ? [settings.og_image_url] : undefined,
    },
    robots: { index: true, follow: true },
    icons: { icon: '/icon.svg', shortcut: '/icon.svg' },
  };
}

export const viewport: Viewport = {
  themeColor: '#24131d',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-screen flex-col pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] md:pb-0">
        <AgeGate enabled={Boolean(settings.age_gate_enabled)} storeName={settings.store_name} tagline={settings.tagline} />
        <Header />
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        <CartDrawer freeShippingThreshold={Number(settings.free_shipping_threshold) || 0} />
        <CartQuoteSync />
        <ToastViewport />
        <CookieConsent />
        <Analytics gaId={settings.ga_measurement_id} pixelId={settings.meta_pixel_id} />
        <WhatsAppButton whatsapp={settings.whatsapp} />
        <FloatingBottomNav />
      </body>
    </html>
  );
}
