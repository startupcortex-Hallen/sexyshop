import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CatalogView } from '@/components/store/CatalogView';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Todos os produtos',
  description:
    'Explore o catálogo completo da Barreiras Sex Shop by Universo Íntimo: lubrificantes, vibradores, excitantes, lingerie, bem-estar e muito mais.',
  alternates: { canonical: '/produtos' },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const snapshot = await getCatalogSnapshot();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Produtos' }]} />
      <div className="container-page pb-2 pt-5 sm:pt-7">
        <p className="eyebrow">Catálogo</p>
        <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Todos os produtos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Filtre por categoria, marca, preço e disponibilidade para encontrar exatamente o que você procura.
        </p>
      </div>
      <CatalogView
        products={snapshot.products}
        categories={snapshot.categories}
        brands={snapshot.brands}
        searchParams={sp}
        basePath="/produtos"
      />
    </>
  );
}
