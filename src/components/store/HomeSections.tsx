import Link from 'next/link';
import {
  ArrowRight,
  BadgePercent,
  CreditCard,
  HeartHandshake,
  Headphones,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { HomeData } from '@/lib/queries';
import type { BannerRow, HomepageSectionRow, ProductCardData } from '@/lib/types';
import { SmartImage } from '@/components/ui/SmartImage';
import { NewsletterForm } from './NewsletterForm';
import { ProductCarousel } from './ProductCarousel';
import { ProductSection } from './ProductSection';

const BENEFIT_ICONS: Record<string, typeof ShieldCheck> = {
  shield: ShieldCheck,
  truck: Truck,
  'credit-card': CreditCard,
  'message-circle': MessageCircle,
  sparkles: Sparkles,
  'badge-percent': BadgePercent,
  headphones: Headphones,
  heart: HeartHandshake,
};

function iconFor(name: unknown) {
  return BENEFIT_ICONS[String(name ?? '')] ?? Sparkles;
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-title mt-1">{title}</h2>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-wine-800 transition hover:text-wine-600 sm:inline-flex">
          {linkLabel ?? 'Ver todos'} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function SecondaryBanner({ banner }: { banner: BannerRow }) {
  return (
    <Link
      href={banner.cta_url ?? '/produtos'}
      className="group relative flex min-h-[190px] overflow-hidden rounded-[1.75rem] border border-wine-900/5 bg-gradient-to-br from-blush via-wine-50 to-sand p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="relative z-10 flex max-w-[62%] flex-col justify-between gap-4">
        <div>
          {banner.badge && <span className="badge-wine">{banner.badge}</span>}
          <h3 className="mt-2.5 font-display text-2xl leading-tight text-wine-950">{banner.title}</h3>
          {banner.subtitle && <p className="mt-1 text-sm font-semibold text-wine-700">{banner.subtitle}</p>}
          {banner.description && <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{banner.description}</p>}
        </div>
        {banner.cta_label && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-wine-800">
            {banner.cta_label} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
          </span>
        )}
      </div>
      <div className="absolute bottom-4 right-4 top-4 w-[36%]" aria-hidden>
        <div className="relative h-full overflow-hidden rounded-2xl border-4 border-white/70 bg-white shadow-card transition duration-500 group-hover:scale-[1.03]">
          <SmartImage src={banner.image_url} alt={banner.title} fill sizes="200px" className="object-cover" />
        </div>
      </div>
    </Link>
  );
}

export function HomeSections({ data }: { data: HomeData }) {
  const { snapshot, secondaryBanners, offers, featured, bestSellers, newArrivals, kits, recommended } = data;
  const { sections, categories } = snapshot;
  const featuredCategories = categories.filter((c) => c.is_featured);

  const heroProducts: ProductCardData[] = [];
  const seenHero = new Set<string>();
  for (const group of [featured, offers, bestSellers, newArrivals, recommended]) {
    for (const product of group) {
      if (heroProducts.length >= 12) break;
      if (product.stockQuantity > 0 && !seenHero.has(product.id)) {
        seenHero.add(product.id);
        heroProducts.push(product);
      }
    }
  }

  const renderSection = (section: HomepageSectionRow) => {
    const config = (section.config ?? {}) as Record<string, any>;

    switch (section.section_key) {
      case 'hero':
        return heroProducts.length > 0 ? (
          <ProductCarousel
            key={section.id}
            eyebrow="Nossa vitrine"
            title={section.title ?? 'Destaques'}
            subtitle={section.subtitle}
            href="/produtos"
            linkLabel="Ver catálogo completo"
            products={heroProducts}
            headingLevel="h1"
          />
        ) : null;

      case 'benefits': {
        const items: any[] = Array.isArray(config.items) ? config.items : [];
        if (items.length === 0) return null;
        return (
          <section key={section.id} className="container-page mt-5">
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {items.map((item, i) => {
                const Icon = iconFor(item.icon);
                return (
                  <div key={i} className="group flex items-center gap-3 rounded-2xl border border-wine-900/5 bg-white/85 px-4 py-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-wine-200 hover:bg-white hover:shadow-card motion-reduce:transform-none motion-reduce:transition-none">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush text-wine-700 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink sm:text-sm">{item.title}</p>
                      <p className="text-[11px] leading-snug text-ink-muted sm:text-xs">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'categories':
        if (featuredCategories.length === 0) return null;
        return (
          <section key={section.id} className="container-page py-9 sm:py-11">
            <SectionHeading
              eyebrow="Categorias"
              title={section.title ?? 'Navegue por categorias'}
              subtitle={section.subtitle}
              href="/produtos"
              linkLabel="Ver catálogo completo"
            />
            <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
              {featuredCategories.map((category) => (
                <Link key={category.id} href={`/categoria/${category.slug}`} className="group flex flex-col items-center gap-2 text-center">
                  <span className="relative aspect-square w-full overflow-hidden rounded-2xl border border-wine-900/5 bg-blush shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-card">
                    <SmartImage
                      src={category.image_url}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 30vw, 160px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-ink-soft transition group-hover:text-wine-800 sm:text-xs">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'secondary_banners':
        return secondaryBanners.length > 0 ? (
          <section key={section.id} className="container-page py-4">
            <div className="grid gap-4 md:grid-cols-3">
              {secondaryBanners.slice(0, 3).map((banner) => (
                <SecondaryBanner key={banner.id} banner={banner} />
              ))}
            </div>
          </section>
        ) : null;

      case 'offers':
        return (
          <ProductSection
            key={section.id}
            eyebrow="Ofertas do dia"
            title={section.title ?? 'Ofertas do dia'}
            subtitle={section.subtitle}
            href="/ofertas"
            linkLabel="Ver todas as ofertas"
            products={offers}
          />
        );

      case 'featured':
        return (
          <ProductSection
            key={section.id}
            eyebrow="Seleção especial"
            title={section.title ?? 'Produtos em destaque'}
            subtitle={section.subtitle}
            href="/produtos"
            linkLabel="Ver todos os produtos"
            products={featured}
          />
        );

      case 'best_sellers':
        return (
          <ProductSection
            key={section.id}
            eyebrow="Favoritos de quem compra"
            title={section.title ?? 'Mais vendidos'}
            subtitle={section.subtitle}
            products={bestSellers}
          />
        );

      case 'new_arrivals':
        return (
          <ProductSection
            key={section.id}
            eyebrow="Novidades"
            title={section.title ?? 'Acabaram de chegar'}
            subtitle={section.subtitle}
            href="/produtos?sort=novidades"
            linkLabel="Ver novidades"
            products={newArrivals}
          />
        );

      case 'kits':
        return kits.length > 0 ? (
          <ProductSection
            key={section.id}
            eyebrow="Combos"
            title={section.title ?? 'Kits e combos'}
            subtitle={section.subtitle}
            href="/kits"
            linkLabel="Ver kits"
            products={kits}
          />
        ) : null;

      case 'recommended':
        return (
          <ProductSection
            key={section.id}
            eyebrow="Para você"
            title={section.title ?? 'Recomendados para você'}
            subtitle={section.subtitle}
            href="/produtos"
            linkLabel="Explorar mais"
            products={recommended}
          />
        );

      case 'store_benefits': {
        const items: any[] = Array.isArray(config.items) ? config.items : [];
        if (items.length === 0) return null;
        const icons = [BadgePercent, Truck, MessageCircle];
        return (
          <section key={section.id} className="container-page py-9">
            <div className="rounded-[2rem] bg-gradient-to-br from-blush via-wine-50 to-cream p-6 sm:p-10">
              <div className="mx-auto max-w-2xl text-center">
                <p className="eyebrow">Nossos diferenciais</p>
                <h2 className="section-title mt-1">{section.title}</h2>
              </div>
              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {items.map((item, i) => {
                  const Icon = icons[i % icons.length];
                  return (
                    <div key={i} className="group rounded-2xl border border-white bg-white/85 p-5 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-card motion-reduce:transform-none motion-reduce:transition-none">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-wine-800 text-white transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <h3 className="mt-3.5 font-display text-lg text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }

      case 'newsletter':
        return (
          <section key={section.id} className="container-page py-9">
            <div className="relative overflow-hidden rounded-[2rem] bg-wine-900 px-6 py-10 text-white sm:px-12">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-rosegold/25 blur-3xl" aria-hidden />
              <div className="relative grid items-center gap-6 md:grid-cols-[1.1fr,0.9fr]">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-rosegold">Newsletter</p>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl">{section.title ?? 'Receba ofertas com exclusividade'}</h2>
                  <p className="mt-2 max-w-md text-sm text-blush/80">{section.subtitle}</p>
                </div>
                <NewsletterForm />
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <div className="pb-4">{sections.map(renderSection)}</div>;
}
