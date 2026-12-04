const CACHE_VERSION = 'webcraftr-pwa-v1';
const APP_CACHE = `${CACHE_VERSION}-app`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;
const SHELL_URLS = [
  '/',
  '/offline',
  '/app-logo.png',
  '/pwa-192.png',
  '/pwa-512.png',
];

async function cacheShellAsset(cache, assetUrl, visited = new Set()) {
  const absoluteUrl = new URL(assetUrl, self.location.origin);
  if (
    absoluteUrl.origin !== self.location.origin ||
    visited.has(absoluteUrl.href)
  ) {
    return;
  }
  visited.add(absoluteUrl.href);

  try {
    const response = await fetch(absoluteUrl.href, { cache: 'reload' });
    if (!response.ok || response.type !== 'basic') return;

    await cache.put(absoluteUrl.href, response.clone());
    if (response.headers.get('content-type')?.includes('text/css')) {
      const css = await response.text();
      const urls = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)]
        .map((match) => match[1])
        .filter((url) => url.startsWith('/_next/static/'));
      await Promise.all(
        urls.map((url) => cacheShellAsset(cache, url, visited)),
      );
    }
  } catch {
    // Continue with the rest of the app shell when an asset is unavailable.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      const shellResponses = await Promise.all(
        SHELL_URLS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' });
            if (response.ok && response.type === 'basic') {
              await cache.put(url, response.clone());
              return url === '/' ? response.text() : null;
            }
          } catch {
            // One unavailable shell asset should not prevent SW installation.
          }
          return null;
        }),
      );

      const homeHtml = shellResponses.find((value) => value !== null);
      if (homeHtml) {
        const assets = [...homeHtml.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
          .map((match) => match[1])
          .filter((url) => {
            try {
              const asset = new URL(url, self.location.origin);
              return (
                asset.origin === self.location.origin &&
                (asset.pathname.startsWith('/_next/static/') ||
                  asset.pathname.startsWith('/_next/image'))
              );
            } catch {
              return false;
            }
          });
        await Promise.all(assets.map((url) => cacheShellAsset(cache, url)));
      }

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith('webcraftr-pwa-') &&
              !key.startsWith(CACHE_VERSION),
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/_next/image') {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)),
    );
    return;
  }

  if (
    url.pathname.startsWith('/_next/static/') ||
    ['font', 'style', 'script'].includes(request.destination) ||
    (request.destination === 'image' && url.pathname !== '/_next/image')
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_CACHE);
        const cached = await cache.match(request);
        const update = fetch(request)
          .then(async (response) => {
            if (response.ok && response.type === 'basic') {
              try {
                await cache.put(request, response.clone());
              } catch {
                // A cache write failure should not block the online response.
              }
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(update);
          return cached;
        }

        return (await update) || Response.error();
      })(),
    );
    return;
  }

  if (request.mode !== 'navigate') return;

  const isPrivatePath = /^\/(api|dashboard|profile)(\/|$)/.test(url.pathname);
  if (isPrivatePath) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match('/offline')) || Response.error();
      }),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          try {
            await cache.put(url.pathname, response.clone());
          } catch {
            // Keep returning the live page if the browser cannot store it.
          }
        }
        return response;
      } catch {
        return (
          (await caches.match(url.pathname)) ||
          (await caches.match('/')) ||
          (await caches.match('/offline')) ||
          Response.error()
        );
      }
    })(),
  );
});
