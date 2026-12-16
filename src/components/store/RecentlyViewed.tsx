'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useRecentStore, type RecentItem } from '@/lib/recent-store';
import { formatBRL } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export function RecentlyViewedTracker({ item }: { item: RecentItem }) {
  const push = useRecentStore((s) => s.push);
  const lastPushed = useRef<string | null>(null);

  useEffect(() => {
    if (lastPushed.current === item.id) return;
    lastPushed.current = item.id;
    push(item);
  }, [item, push]);

  return null;
}

export function RecentlyViewedSection({ excludeId }: { excludeId?: string }) {
  const items = useRecentStore((s) => s.items);
  const hydrated = useRecentStore((s) => s.hydrated);
  if (!hydrated) return null;
  const list = items.filter((i) => i.id !== excludeId).slice(0, 6);
  if (list.length === 0) return null;

  return (
    <section className="container-page py-8">
      <div className="mb-4">
        <p className="eyebrow">Histórico</p>
        <h2 className="section-title mt-1">Produtos que você viu</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {list.map((item) => (
          <Link key={item.id} href={`/produto/${item.slug}`} className="group rounded-2xl border border-wine-900/5 bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
            <span className="relative mb-2 block aspect-square overflow-hidden rounded-xl bg-blush">
              <SmartImage src={item.image} alt={item.name} fill sizes="160px" className="object-cover transition duration-500 group-hover:scale-105" />
            </span>
            <span className="line-clamp-2 min-h-[2.2rem] text-[11px] font-medium leading-snug text-ink-soft group-hover:text-wine-800">{item.name}</span>
            <span className="mt-1 block text-sm font-bold text-wine-900">{formatBRL(item.price)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
