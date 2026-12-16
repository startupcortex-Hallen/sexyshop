import Link from 'next/link';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { CONTACT, type ContentPage } from '@/lib/content/pages';
import { Breadcrumbs } from './Breadcrumbs';

function renderParagraph(text: string, key: number) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <p key={key}>
      {parts.map((part, index) => {
        if (/^https?:\/\//.test(part)) {
          return (
            <a key={index} href={part} target="_blank" rel="noopener noreferrer">
              {part}
            </a>
          );
        }
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(part)) {
          return (
            <a key={index} href={`mailto:${part}`}>
              {part}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </p>
  );
}

export function StaticPage({ page }: { page: ContentPage }) {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: page.title }]} />
      <article className="container-page max-w-4xl py-8">
        <header className="mb-8">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1 className="mt-1.5 text-balance font-display text-3xl text-ink sm:text-4xl">{page.title}</h1>
          {page.updatedAt && <p className="mt-2 text-xs text-ink-muted">Atualizado em {page.updatedAt}</p>}
        </header>

        {page.slug === 'contato' && (
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Olá! Gostaria de atendimento pelo site.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="card group flex flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/15 text-[#1faa59]">
                <MessageCircle className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-ink">WhatsApp</span>
              <span className="text-xs text-ink-muted">{CONTACT.whatsappLabel}</span>
            </a>
            <a href={`mailto:${CONTACT.email}`} className="card group flex flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-wine-700">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-ink">E-mail</span>
              <span className="break-all text-xs text-ink-muted">{CONTACT.email}</span>
            </a>
            <div className="card flex flex-col gap-2 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-wine-700">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold text-ink">Loja online</span>
              <span className="text-xs text-ink-muted">{CONTACT.city} · desde {CONTACT.since}</span>
            </div>
          </div>
        )}

        <div className="prose-legal card p-6 sm:p-9">
          {page.sections.map((section, index) => (
            <section key={index}>
              {section.heading && <h2>{section.heading}</h2>}
              {section.paragraphs?.map((paragraph, pIndex) => renderParagraph(paragraph, pIndex))}
              {section.list && (
                <ul>
                  {section.list.map((item, lIndex) => (
                    <li key={lIndex}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/70 px-5 py-4 text-xs text-ink-muted">
          <span>Conteúdo destinado a maiores de 18 anos. Em caso de dúvidas, fale com a nossa equipe.</span>
          <Link href="/contato" className="link-soft font-semibold">
            Ir para contato
          </Link>
        </div>
      </article>
    </>
  );
}
