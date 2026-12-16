import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { FavoritesClient } from '@/components/store/FavoritesClient';

export const metadata: Metadata = {
  title: 'Meus favoritos',
  description: 'Produtos salvos nos seus favoritos.',
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Favoritos' }]} />
      <div className="container-page pb-2 pt-5 sm:pt-7">
        <p className="eyebrow">Sua lista</p>
        <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Meus favoritos</h1>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">Os produtos que você marcou com o coração ficam salvos aqui neste navegador.</p>
      </div>
      <FavoritesClient />
    </>
  );
}
