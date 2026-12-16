import type { Metadata } from 'next';
import { HomeSections } from '@/components/store/HomeSections';
import { getHomeData } from '@/lib/queries';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.seo_title || `${settings.store_name} ${settings.tagline}`;
  const description = settings.seo_description ?? undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      images: settings.og_image_url ? [settings.og_image_url] : undefined,
    },
  };
}

export default async function HomePage() {
  const data = await getHomeData();
  const settings = data.snapshot.settings;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: `${settings.store_name} ${settings.tagline}`,
    url: siteUrl,
    email: settings.email ?? undefined,
    telephone: settings.phone ? `+55${settings.phone.replace(/\D+/g, '')}` : undefined,
    sameAs: [settings.instagram, settings.facebook].filter(Boolean),
    description: settings.seo_description ?? undefined,
  };
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.store_name,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/busca?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd).replace(/</g, '\\u003c') }}
      />
      <HomeSections data={data} />
    </>
  );
}
