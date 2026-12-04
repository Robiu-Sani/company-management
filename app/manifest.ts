import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'WEBCRAFTR - Your Vision. Our Web.',
    short_name: 'WEBCRAFTR',
    description:
      'Explore website templates and plan your next digital project with WEBCRAFTR.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#ffffff',
    theme_color: '#4f46e5',
    icons: [
      {
        src: '/pwa-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/app-logo.png',
        sizes: '1714x1358',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
