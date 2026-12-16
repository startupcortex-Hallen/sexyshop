'use client';

import { useEffect } from 'react';

interface AnalyticsProps {
  gaId: string | null;
  pixelId: string | null;
}

const STORAGE_KEY = 'cortex_cookie_consent_v1';

function hasAnalyticsConsent(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

// Carrega Google Analytics 4 e Meta Pixel somente apos consentimento (LGPD).
export function Analytics({ gaId, pixelId }: AnalyticsProps) {
  useEffect(() => {
    const safeGa = (gaId ?? '').trim();
    const safePixel = (pixelId ?? '').trim();

    const load = () => {
      if (!hasAnalyticsConsent()) return;

      if (/^G-[A-Z0-9]+$/i.test(safeGa) && !document.getElementById('cortex-ga4')) {
        const script = document.createElement('script');
        script.id = 'cortex-ga4';
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(safeGa)}`;
        document.head.appendChild(script);
        const inline = document.createElement('script');
        inline.id = 'cortex-ga4-config';
        inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${safeGa}');`;
        document.head.appendChild(inline);
      }

      if (/^\d{8,20}$/.test(safePixel) && !document.getElementById('cortex-meta-pixel')) {
        const script = document.createElement('script');
        script.id = 'cortex-meta-pixel';
        script.textContent = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${safePixel}');fbq('track','PageView');`;
        document.head.appendChild(script);
      }
    };

    load();
    const handler = () => load();
    window.addEventListener('cortex-consent', handler);
    return () => window.removeEventListener('cortex-consent', handler);
  }, [gaId, pixelId]);

  return null;
}
