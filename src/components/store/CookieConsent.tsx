'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'cortex_cookie_consent_v1';

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  const decide = (analytics: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics, essential: true, at: Date.now() }));
    } catch {
      // sem persistencia
    }
    setShow(false);
    window.dispatchEvent(new CustomEvent('cortex-consent', { detail: { analytics } }));
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-4 bottom-20 z-[95] md:bottom-6 md:left-auto md:right-6 md:max-w-sm" role="dialog" aria-label="Preferências de cookies">
      <div className="card p-4 shadow-lift animate-fade-up">
        <p className="text-sm font-semibold text-ink">Privacidade e cookies</p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          Usamos armazenamento essencial para carrinho e sessão. Com o seu consentimento, também usamos cookies de análise e marketing para melhorar a experiência. Saiba mais na{' '}
          <Link href="/politica-de-privacidade" className="link-soft">
            Política de Privacidade
          </Link>
          .
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => decide(false)} className="btn-outline btn-sm flex-1 py-2.5">
            Somente essenciais
          </button>
          <button type="button" onClick={() => decide(true)} className="btn-primary btn-sm flex-1 py-2.5">
            Aceitar todos
          </button>
        </div>
      </div>
    </div>
  );
}
