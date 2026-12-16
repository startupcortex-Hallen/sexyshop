import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ProductCardData } from '@/lib/types';
import { ProductCard } from './ProductCard';

interface ProductSectionProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  href?: string;
  linkLabel?: string;
  products: ProductCardData[];
  columns?: 3 | 4;
}

export function ProductSection({ id, eyebrow, title, subtitle, href, linkLabel = 'Ver todos', products, columns = 4 }: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section id={id} className="container-page py-8 sm:py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="section-title mt-1">{title}</h2>
          {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">{subtitle}</p>}
        </div>
        {href && (
          <Link href={href} className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-wine-800 transition hover:text-wine-600 sm:inline-flex">
            {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>

      <div
        className={
          columns === 3
            ? 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3'
            : 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4'
        }
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {href && (
        <div className="mt-6 text-center sm:hidden">
          <Link href={href} className="btn-outline btn-sm">
            {linkLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      )}
    </section>
  );
}
