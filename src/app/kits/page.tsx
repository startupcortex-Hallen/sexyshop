import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { KitBuilder, type KitGroup } from '@/components/store/KitBuilder';
import { ProductSection } from '@/components/store/ProductSection';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kits e combos',
  description: 'Kits e combos promocionais para uma experiência completa, com entrega discreta na Barreiras Sex Shop by Universo Íntimo.',
  alternates: { canonical: '/kits' },
};

const BUILDER_CATEGORIES = [
  { slug: 'lubrificantes', label: 'Lubrificante' },
  { slug: 'oral', label: 'Oral' },
  { slug: 'bem-estar-e-autocuidado', label: 'Bem-estar e autocuidado' },
];

export default async function KitsPage() {
  const snapshot = await getCatalogSnapshot();
  const kitProducts = snapshot.products.filter((p) => p.categorySlug === 'kits');

  const groups: KitGroup[] = BUILDER_CATEGORIES.map(({ slug, label }) => ({
    slug,
    name: label,
    options: snapshot.products
      .filter((p) => p.categorySlug === slug && p.stockQuantity > 0 && p.defaultVariantId)
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.salesCount - a.salesCount || a.name.localeCompare(b.name, 'pt-BR'))
      .slice(0, 10)
      .map((p) => ({
        variantId: p.defaultVariantId as string,
        productId: p.id,
        name: p.name,
        slug: p.slug,
        image: p.image,
        price: p.price,
        variantLabel: p.defaultVariantLabel ?? 'Padrão',
        stockQuantity: p.stockQuantity,
      })),
  }));

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Kits e combos' }]} />

      <section className="container-page pt-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-wine-950 via-wine-900 to-wine-700 p-7 text-white shadow-lift sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-rosegold/25 blur-3xl" aria-hidden />
          <p className="eyebrow text-rosegold">Kits e combos</p>
          <h1 className="mt-1.5 max-w-2xl font-display text-3xl leading-tight sm:text-4xl">Tudo junto para uma experiência completa</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-blush/85">
            Kits prontos com desconto ou monte o seu do seu jeito escolhendo os produtos que combinam com você.
          </p>
        </div>
      </section>

      {kitProducts.length > 0 ? (
        <ProductSection eyebrow="Prontos para levar" title="Kits da loja" products={kitProducts} columns={3} />
      ) : (
        <section className="container-page py-8">
          <div className="card p-8 text-center text-sm text-ink-muted">
            Ainda não há kits cadastrados. Enquanto isso, <Link href="/produtos" className="link-soft font-semibold">explore o catálogo completo</Link>.
          </div>
        </section>
      )}

      <section className="container-page pb-12 pt-2">
        <KitBuilder groups={groups} />
      </section>
    </>
  );
}
