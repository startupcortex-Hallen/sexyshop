import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { CompareClient } from '@/components/store/CompareClient';

export const metadata: Metadata = {
  title: 'Comparar produtos',
  description: 'Compare preço, categoria, avaliações e disponibilidade dos seus produtos favoritos.',
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Comparar' }]} />
      <div className="container-page pb-2 pt-5 sm:pt-7">
        <p className="eyebrow">Comparação</p>
        <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Comparar produtos</h1>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">Veja as diferenças lado a lado para escolher com calma.</p>
      </div>
      <CompareClient />
    </>
  );
}
