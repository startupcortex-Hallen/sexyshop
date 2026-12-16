'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BannerRow } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export function HeroCarousel({ banners }: { banners: BannerRow[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (banners.length <= 1 || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 6500);
    return () => clearInterval(timer);
  }, [banners.length, paused]);

  if (banners.length === 0) return null;
  const banner = banners[Math.min(index, banners.length - 1)];
  const image = banner.image_url ?? banner.mobile_image_url;

  return (
    <section className="container-page pt-5 sm:pt-7" aria-roledescription="carrossel" aria-label="Destaques da loja">
      <div
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-wine-950 via-wine-900 to-wine-800 text-white shadow-lift"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-rosegold/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-wine-500/25 blur-3xl" />

        <div key={banner.id} className="relative grid items-center gap-6 p-6 sm:p-10 md:grid-cols-[1.05fr,0.95fr] md:gap-10 md:p-14">
          <div className="animate-fade-up">
            {banner.badge && (
              <span className="inline-flex items-center rounded-full border border-rosegold/40 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-rosegold">
                {banner.badge}
              </span>
            )}
            <h1 className="mt-4 text-balance font-display text-3xl leading-[1.1] sm:text-4xl lg:text-[3.4rem]">
              {banner.title}
            </h1>
            {banner.subtitle && <p className="mt-4 max-w-lg text-sm leading-relaxed text-blush/85 sm:text-base">{banner.subtitle}</p>}
            {banner.cta_label && banner.cta_url && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={banner.cta_url} className="btn bg-white px-7 py-3.5 text-wine-900 shadow-soft hover:bg-blush">
                  {banner.cta_label} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[17rem] sm:max-w-sm md:max-w-md">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-rosegold/30 to-transparent blur-xl" aria-hidden />
            <div className="relative aspect-square overflow-hidden rounded-[1.8rem] border border-white/15 bg-white shadow-2xl">
              <SmartImage
                src={image}
                alt={banner.title}
                fill
                sizes="(max-width: 768px) 70vw, 420px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>

        {banners.length > 1 && (
          <>
            <div className="absolute bottom-5 left-6 flex items-center gap-1.5 sm:left-10 md:left-14">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir para destaque ${i + 1}`}
                  aria-current={i === index}
                  className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70')}
                />
              ))}
            </div>
            <div className="absolute bottom-4 right-5 flex gap-1.5 sm:right-8">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + banners.length) % banners.length)}
                aria-label="Destaque anterior"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % banners.length)}
                aria-label="Próximo destaque"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
