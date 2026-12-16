import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CatalogView } from '@/components/store/CatalogView';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Ofertas do dia',
  description: 'Descontos reais em produtos selecionados da Barreiras Sex Shop by Universo Íntimo, com entrega discreta.',
  alternates: { canonical: '/ofertas' },
};

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const snapshot = await getCatalogSnapshot();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Ofertas' }]} />
      <section className="container-page pt-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-wine-950 via-wine-900 to-wine-700 p-7 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-rosegold/25 blur-3xl" aria-hidden />
          <p className="eyebrow text-rosegold">Ofertas do dia</p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight sm:text-4xl">Descontos reais, sem pegadinha</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-blush/85">
            Preços promocionais por tempo limitado ou enquanto durar o estoque. Os descontos exibidos são calculados sobre o preço original de cada produto.
          </p>
        </div>
      </section>
      <CatalogView
        products={snapshot.products}
        categories={snapshot.categories}
        brands={snapshot.brands}
        searchParams={sp}
        basePath="/ofertas"
        onlyOffers
        defaultSort="custo-beneficio"
        emptyMessage="Nenhuma oferta ativa no momento. Volte em breve ou veja o catálogo completo."
      />
    </>
  );
}
