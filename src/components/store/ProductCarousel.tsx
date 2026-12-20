'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductCardData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  href?: string;
  linkLabel?: string;
  products: ProductCardData[];
  intervalMs?: number;
  headingLevel?: 'h1' | 'h2';
}

function perViewForWidth(width: number) {
  if (width >= 1024) return 4;
  if (width >= 640) return 3;
  return 2;
}

export function ProductCarousel({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel = 'Ver todos',
  products,
  intervalMs = 4500,
  headingLevel = 'h2',
}: ProductCarouselProps) {
  const Heading = headingLevel;
  const [perView, setPerView] = useState(2);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const pageCount = Math.max(1, Math.ceil(products.length / perView));
  const maxStart = Math.max(0, products.length - perView);
  const start = Math.min(page * perView, maxStart);
  const offset = perView > 0 ? (start * 100) / perView : 0;

  useEffect(() => {
    const update = () => setPerView(perViewForWidth(window.innerWidth));
    update();
    setMounted(true);
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    setPage(0);
  }, [perView, products.length]);

  useEffect(() => {
    if (paused || pageCount <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setPage((current) => (current + 1) % pageCount), intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, page, pageCount, intervalMs]);

  const goPrev = useCallback(() => setPage((current) => (current - 1 + pageCount) % pageCount), [pageCount]);
  const goNext = useCallback(() => setPage((current) => (current + 1) % pageCount), [pageCount]);

  if (products.length === 0) return null;

  return (
    <section className="container-page pt-5 sm:pt-7" aria-roledescription="carrossel" aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <Heading className="section-title mt-1">{title}</Heading>
          {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {href && (
            <Link href={href} className="hidden items-center gap-1.5 text-sm font-semibold text-wine-800 transition hover:text-wine-600 sm:inline-flex">
              {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
          {pageCount > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Página anterior do carrossel"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-wine-900/10 bg-white text-wine-800 shadow-sm transition hover:border-wine-300 hover:bg-wine-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Próxima página do carrossel"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-wine-900/10 bg-white text-wine-800 shadow-sm transition hover:border-wine-300 hover:bg-wine-50"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        className="-mx-1.5 overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={(event) => {
          const startX = touchStartX.current;
          touchStartX.current = null;
          setPaused(false);
          if (startX === null) return;
          const deltaX = event.changedTouches[0].clientX - startX;
          if (Math.abs(deltaX) < 40) return;
          if (deltaX < 0) goNext();
          else goPrev();
        }}
      >
        <div
          className={cn(
            'flex motion-reduce:transition-none',
            mounted && 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
          )}
          style={{ transform: `translateX(-${offset}%)` }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="h-full shrink-0 px-1.5 [&>article]:h-full"
              style={{ width: `${100 / perView}%` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      {pageCount > 1 && (
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i)}
              aria-label={`Ir para a página ${i + 1} do carrossel`}
              aria-current={i === page}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i === page ? 'w-6 bg-wine-500' : 'w-1.5 bg-wine-200 hover:bg-wine-300',
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
