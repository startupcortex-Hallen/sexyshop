import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CatalogView } from '@/components/store/CatalogView';
import { SmartImage } from '@/components/ui/SmartImage';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const snapshot = await getCatalogSnapshot();
    const category = snapshot.categories.find((c) => c.slug === slug);
    if (!category) return { title: 'Categoria não encontrada' };
    const description =
      category.description ?? `Produtos de ${category.name} com entrega discreta na Barreiras Sex Shop by Universo Íntimo.`;
    return {
      title: category.name,
      description,
      alternates: { canonical: `/categoria/${category.slug}` },
      openGraph: {
        title: `${category.name} | ${snapshot.settings.store_name}`,
        description,
        url: `/categoria/${category.slug}`,
        images: category.image_url ? [category.image_url] : undefined,
      },
    };
  } catch {
    return { title: 'Categoria' };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const snapshot = await getCatalogSnapshot();
  const category = snapshot.categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = snapshot.products.filter((p) => p.categorySlug === category.slug);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Produtos', href: '/produtos' }, { label: category.name }]} />

      <section className="container-page pt-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-wine-900 to-wine-800 p-7 text-white shadow-lift sm:p-10">
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-rosegold/20 blur-3xl" aria-hidden />
          <div className="relative z-10 max-w-2xl">
            <p className="eyebrow text-rosegold">Categoria</p>
            <h1 className="mt-1.5 font-display text-3xl leading-tight sm:text-4xl">{category.name}</h1>
            {category.description && <p className="mt-3 max-w-xl text-sm leading-relaxed text-blush/85">{category.description}</p>}
          </div>
          {category.image_url && (
            <div className="pointer-events-none absolute -right-4 -top-4 hidden h-48 w-48 rotate-6 overflow-hidden rounded-3xl border-4 border-white/20 bg-white opacity-95 md:block" aria-hidden>
              <SmartImage src={category.image_url} alt={category.name} fill sizes="200px" className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <CatalogView
        products={products}
        categories={snapshot.categories}
        brands={snapshot.brands}
        searchParams={sp}
        basePath={`/categoria/${category.slug}`}
        hideCategoryFilter
        emptyMessage={`Ainda não encontramos produtos em ${category.name} com esses filtros.`}
      />
    </>
  );
}
