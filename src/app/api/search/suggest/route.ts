import { NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { getCatalogSnapshot } from '@/lib/queries';
import { normalizeText } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`suggest:${ip}`, 120, 60_000);
  if (!limit.allowed) return NextResponse.json({ suggestions: [] });

  const url = new URL(request.url);
  const query = (url.searchParams.get('q') ?? '').trim();
  const normalized = normalizeText(query);
  if (normalized.length < 2) return NextResponse.json({ suggestions: [], query });

  try {
    const snapshot = await getCatalogSnapshot();

    const terms = normalized.split(/\s+/).filter(Boolean);

    const categories = snapshot.categories
      .filter((c) => terms.every((t) => normalizeText(c.name).includes(t)))
      .slice(0, 3)
      .map((c) => ({ type: 'category' as const, name: c.name, slug: c.slug, image: c.image_url }));

    const products = snapshot.products
      .filter((p) => {
        const haystack = normalizeText([p.name, p.categoryName, p.brandName ?? ''].join(' '));
        return terms.every((t) => haystack.includes(t));
      })
      .sort((a, b) => Number(b.stockQuantity > 0) - Number(a.stockQuantity > 0) || Number(b.isFeatured) - Number(a.isFeatured) || b.salesCount - a.salesCount || a.name.localeCompare(b.name, 'pt-BR'))
      .slice(0, 6)
      .map((p) => ({
        type: 'product' as const,
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        image: p.image,
        categoryName: p.categoryName,
        inStock: p.stockQuantity > 0,
      }));

    return NextResponse.json({ suggestions: [...categories, ...products], query });
  } catch {
    return NextResponse.json({ suggestions: [], query });
  }
}
