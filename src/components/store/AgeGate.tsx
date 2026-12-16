'use client';

import { useEffect, useState } from 'react';

interface AgeGateProps {
  enabled: boolean;
  storeName: string;
  tagline: string;
}

const STORAGE_KEY = 'cortex_age_ok_v1';

export function AgeGate({ enabled, storeName, tagline }: AgeGateProps) {
  const [show, setShow] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setChecked(true);
      return;
    }
    try {
      const ok = window.localStorage.getItem(STORAGE_KEY) === '1';
      setShow(!ok);
    } catch {
      setShow(true);
    }
    setChecked(true);
  }, [enabled]);

  useEffect(() => {
    if (!show) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [show]);

  if (!enabled || !checked || !show) return null;

  const confirm = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // segue sem persistir
    }
    setShow(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-wine-950/97 px-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Confirmação de idade">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-gradient-to-b from-wine-900 to-wine-950 p-8 text-center text-white shadow-2xl animate-fade-up">
        <p className="font-display text-4xl tracking-tight">Barreiras</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.32em] text-rosegold">Sex Shop · {tagline}</p>

        <div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full border border-rosegold/40 text-sm font-bold text-rosegold">
          18+
        </div>

        <h1 className="mt-5 font-display text-3xl leading-tight">Você tem 18 anos ou mais?</h1>
        <p className="mt-3 text-sm leading-relaxed text-blush/75">
          Este site contém produtos e conteúdos destinados exclusivamente a pessoas maiores de idade. Ao confirmar, você declara ter 18 anos ou mais e concorda com os nossos Termos de Uso e Política de Privacidade.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <button type="button" onClick={confirm} className="btn w-full bg-white px-6 py-3.5 text-wine-900 hover:bg-blush">
            Tenho 18 anos ou mais — entrar
          </button>
          <a href="https://www.google.com" className="btn w-full border border-white/15 px-6 py-3 text-sm text-blush/80 hover:bg-white/5">
            Sou menor de 18 anos — sair
          </a>
        </div>
        <p className="mt-5 text-[11px] text-blush/50">{storeName} · Conteúdo adulto com discrição e responsabilidade.</p>
      </div>
    </div>
  );
}
