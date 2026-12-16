import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CatalogView } from '@/components/store/CatalogView';
import { getCatalogSnapshot } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const q = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  return {
    title: q ? `Busca: ${q}` : 'Buscar produtos',
    description: q ? `Resultados para "${q}" na Barreiras Sex Shop by Universo Íntimo.` : 'Busque produtos na Barreiras Sex Shop.',
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? '';
  const snapshot = await getCatalogSnapshot();

  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Busca' }]} />
      <div className="container-page pb-2 pt-5 sm:pt-7">
        <p className="eyebrow">Busca inteligente</p>
        <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">
          {q ? (
            <>
              Resultados para <span className="text-wine-800">“{q}”</span>
            </>
          ) : (
            'O que você procura?'
          )}
        </h1>
        {!q && <p className="mt-2 max-w-xl text-sm text-ink-muted">Use a barra de busca no topo da página ou navegue pelas categorias abaixo.</p>}
      </div>

      {q ? (
        <CatalogView
          products={snapshot.products}
          categories={snapshot.categories}
          brands={snapshot.brands}
          searchParams={sp}
          basePath="/busca"
          emptyMessage={`Não encontramos produtos para “${q}”. Tente outro termo ou explore as categorias.`}
        />
      ) : (
        <div className="container-page pb-10 pt-4">
          <div className="card flex flex-col items-center gap-4 px-6 py-12 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-wine-700">
              <Search className="h-7 w-7" aria-hidden />
            </span>
            <p className="max-w-md text-sm text-ink-muted">
              Digite o nome do produto, marca ou categoria na busca do topo. Algumas sugestões:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['Gel excitante', 'Vibrador', 'Lubrificante', 'Lingerie', 'Kit'].map((term) => (
                <Link key={term} href={`/busca?q=${encodeURIComponent(term)}`} className="btn-outline btn-sm">
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
