/* DAKAR DRIVE — Service Worker PWA
 * - coquille applicative : cache-first pour les assets, réseau d'abord pour la navigation
 * - flotte (/cars/available) : stale-while-revalidate pour un affichage immédiat
 * - images optimisées (/uploads/cars/web/) : cache-first
 * Ne met jamais en cache les requêtes non-GET (réservations, paiements, admin).
 */
const VERSION = 'v1';
const SHELL_CACHE = `dd-shell-${VERSION}`;
const FLEET_CACHE = `dd-fleet-${VERSION}`;
const IMG_CACHE = `dd-img-${VERSION}`;
// Durée maximale pendant laquelle une flotte en cache est servie sans attendre le réseau.
const FLEET_MAX_AGE_MS = 10 * 60 * 1000;
const FLEET_FETCHED_HEADER = 'x-dd-fetched-at';

const SHELL_ASSETS = [
  '/',
  '/favicon.svg',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/site.webmanifest',
  '/images/hero-poster.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('dd-') &&
                ![SHELL_CACHE, FLEET_CACHE, IMG_CACHE].includes(key),
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

const isSameOrigin = (url) => url.origin === self.location.origin;
const isFleetApi = (url) => url.pathname === '/cars/available';
const isFleetImage = (url) => url.pathname.startsWith('/uploads/cars/web/');

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone());
  }
  return response;
}

async function storeFleet(cache, request, response) {
  try {
    const headers = new Headers(response.headers);
    headers.set(FLEET_FETCHED_HEADER, String(Date.now()));
    const body = await response.clone().arrayBuffer();
    await cache.put(
      request,
      new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      }),
    );
  } catch {
    // Échec de mise en cache (stockage plein, réponse non lisible) : sans gravité.
  }
}

async function fleetStaleWhileRevalidate(request) {
  const cache = await caches.open(FLEET_CACHE);
  const cached = await cache.match(request);
  const fetchedAt = Number(cached?.headers.get(FLEET_FETCHED_HEADER)) || 0;
  const cachedIsFresh = Boolean(cached) && Date.now() - fetchedAt < FLEET_MAX_AGE_MS;

  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        return storeFleet(cache, request, response).then(() => response);
      }
      return response;
    })
    .catch(() => null);

  // Cache récent : réponse immédiate, mise à jour en arrière-plan.
  if (cachedIsFresh) return cached;

  // Cache absent ou trop ancien : on attend le réseau.
  const response = await network;
  if (response) return response;
  // Réseau indisponible : on sert la dernière flotte connue si elle existe.
  if (cached) return cached;
  return new Response(
    JSON.stringify({ message: 'Flotte momentanément indisponible.' }),
    { status: 503, headers: { 'Content-Type': 'application/json' } },
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Navigation (routes SPA) : réseau d'abord, repli sur la coquille en cache.
  if (request.mode === 'navigate' && isSameOrigin(url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(SHELL_CACHE);
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            new Response('', { status: 503, statusText: 'Hors ligne' })
          );
        }),
    );
    return;
  }

  // Flotte publique : stale-while-revalidate (même origine ou API Render).
  if (isFleetApi(url)) {
    event.respondWith(fleetStaleWhileRevalidate(request));
    return;
  }

  // Images optimisées de la flotte : cache-first.
  if (isFleetImage(url)) {
    event.respondWith(cacheFirst(request, IMG_CACHE).catch(() => fetch(request)));
    return;
  }

  // Assets statiques du site : cache-first.
  if (
    isSameOrigin(url) &&
    (url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/images/') ||
      url.pathname.startsWith('/brand/') ||
      url.pathname.startsWith('/videos/') ||
      /\.(?:css|js|svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname))
  ) {
    event.respondWith(cacheFirst(request, SHELL_CACHE).catch(() => fetch(request)));
  }
});
