'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

interface GalleryImage {
  id: string;
  url: string;
  alt: string | null;
}

interface ProductGalleryProps {
  images: GalleryImage[];
  productName: string;
  discountPercent: number;
}

export function ProductGallery({ images, productName, discountPercent }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const list = images.length > 0 ? images : [{ id: 'placeholder', url: '', alt: productName }];
  const current = list[Math.min(index, list.length - 1)];

  useEffect(() => {
    if (!lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % list.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, list.length]);

  return (
    <div>
      <div className="relative">
        <div
          className="group relative aspect-square overflow-hidden rounded-[2rem] border border-wine-900/5 bg-white shadow-card"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setOrigin({
              x: ((e.clientX - rect.left) / rect.width) * 100,
              y: ((e.clientY - rect.top) / rect.height) * 100,
            });
          }}
          onMouseEnter={() => setZoom(true)}
          onMouseLeave={() => {
            setZoom(false);
            setOrigin({ x: 50, y: 50 });
          }}
        >
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className={cn(
              'absolute inset-0 z-0 block h-full w-full cursor-zoom-in transition-transform duration-300 ease-out',
              zoom && 'scale-[1.8]',
            )}
            style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
            aria-label="Ampliar imagem do produto"
          >
            <SmartImage
              src={current.url || null}
              alt={current.alt || productName}
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              priority
              className="object-cover"
            />
          </button>

          {discountPercent > 0 && (
            <span className="badge-wine absolute left-4 top-4 z-10 shadow-sm">-{discountPercent}%</span>
          )}

          {list.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)}
                aria-label="Imagem anterior"
                className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-card backdrop-blur transition hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % list.length)}
                aria-label="Próxima imagem"
                className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-card backdrop-blur transition hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <span className="pointer-events-none absolute bottom-4 right-4 z-10 hidden items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-ink-soft shadow-sm backdrop-blur md:inline-flex">
            <Expand className="h-3.5 w-3.5" aria-hidden /> Passe o mouse para ampliar
          </span>
        </div>
      </div>

      {list.length > 1 && (
        <div className="mt-3.5 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {list.map((image, i) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver imagem ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition',
                i === index ? 'border-wine-700 shadow-card' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <SmartImage src={image.url || null} alt={image.alt || `${productName} ${i + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center bg-wine-950/95 p-4 animate-fade-in" role="dialog" aria-modal="true" aria-label="Imagem ampliada">
          <button type="button" aria-label="Fechar imagem ampliada" onClick={() => setLightbox(false)} className="absolute inset-0 cursor-zoom-out" />
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
          {list.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)}
                className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
                aria-label="Imagem anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % list.length)}
                className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
                aria-label="Próxima imagem"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <div className="relative z-10 h-[82vh] w-[88vw] max-w-4xl">
            <SmartImage src={current.url || null} alt={current.alt || productName} fill sizes="90vw" className="object-contain" priority />
          </div>
          {current.url && <span className="sr-only">{current.alt || productName}</span>}
        </div>
      )}
    </div>
  );
}
