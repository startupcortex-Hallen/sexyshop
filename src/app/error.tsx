'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Erro na aplicação:', error.message);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Algo inesperado aconteceu</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Não foi possível carregar esta página</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        Tivemos uma instabilidade momentânea. Tente novamente em instantes ou volte para a página inicial.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => reset()} className="btn-primary">
          Tentar novamente
        </button>
        <Link href="/" className="btn-outline">
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
