import type { MetadataRoute } from 'next';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE_DEFAULT } from '@/lib/seo';

/* Phase 0 PWA (live 2026-12-31, Mohammed approved).
   White background matches Mohammed's white Academy icon (2026-12-31);
   navy theme colour for the browser chrome. PNG icons (192/512/maskable)
   are required for Android installability — SVG alone does not qualify. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: SITE_TITLE_DEFAULT,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    lang: 'en',
    dir: 'ltr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0B1A5C',
    categories: ['education', 'productivity'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
    shortcuts: [
      { name: 'Browse courses', url: '/courses' },
      { name: 'Pricing', url: '/pricing' },
    ],
  };
}
