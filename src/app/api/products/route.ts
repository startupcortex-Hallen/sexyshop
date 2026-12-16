import { NextResponse } from 'next/server';
import { getProductCardsByIds } from '@/lib/queries';
import { isUuid } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = (url.searchParams.get('ids') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter((id) => isUuid(id))
    .slice(0, 8);

  try {
    const products = await getProductCardsByIds(ids);
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ products: [] });
  }
}
