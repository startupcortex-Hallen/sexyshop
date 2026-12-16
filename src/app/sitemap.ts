import type { MetadataRoute } from 'next';
import { FOOTER_PAGES } from '@/lib/content/pages';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

  const base: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/produtos`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/ofertas`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/kits`, changeFrequency: 'weekly', priority: 0.6 },
  ];

  let categoryEntries: MetadataRoute.Sitemap = [];
  let productEntries: MetadataRoute.Sitemap = [];

  try {
    const snapshot = await getCatalogSnapshot();
    categoryEntries = snapshot.categories.map((category) => ({
      url: `${siteUrl}/categoria/${category.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
    productEntries = snapshot.products.map((product) => ({
      url: `${siteUrl}/produto/${product.slug}`,
      lastModified: new Date(product.createdAt),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch {
    // Sitemap basico mesmo se o banco estiver indisponivel no momento
  }

  const pages: MetadataRoute.Sitemap = FOOTER_PAGES.map((page) => ({
    url: `${siteUrl}${page.href}`,
    changeFrequency: 'monthly' as const,
    priority: 0.3,
  }));

  return [...base, ...categoryEntries, ...productEntries, ...pages];
}
