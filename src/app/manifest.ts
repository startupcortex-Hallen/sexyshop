import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Barreiras Sex Shop by Universo Íntimo',
    short_name: 'Barreiras Sex Shop',
    description: 'Bem-estar e autocuidado íntimo com entrega discreta em Barreiras (BA) e para todo o Brasil.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f5f3f4',
    theme_color: '#24131d',
    lang: 'pt-BR',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
