import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Erro 404</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Página não encontrada</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        O endereço pode ter mudado ou não existe mais. Continue navegando pelas nossas categorias e produtos.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">
          Voltar ao início
        </Link>
        <Link href="/produtos" className="btn-outline">
          Ver produtos
        </Link>
      </div>
    </div>
  );
}
