// Ramón Menor - PWA Service Worker
const CACHE_NAME = 'rm-hub-v9';
const STATIC_ASSETS = [
  '/',
  '/hud/',
  '/blog/',
  '/blog/indice.json',
  '/myapps/',
  '/catalogo/',
  '/catalogo/indice.json',
  '/juegos/',
  '/juegos/indice.json',
  '/programar-con-ia/',
  '/cv/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/apps/shared/app-icons.js',
  '/apps/shared/app-theme.css',
  '/apps/shared/auth-guard.js',
  '/apps/shared/command-palette.js',
  '/apps/shared/quick-answers.js',
  '/apps/shared/theme.js',
  '/apps/shared/tokens.css',
  '/apps/amigo-invisible/',
  '/apps/base64-converter/',
  '/apps/calculadora-propinas/',
  '/apps/color-converter/',
  '/apps/contador-palabras/',
  '/apps/contrasenas/',
  '/apps/conversor-unidades/',
  '/apps/diferencia-fechas/',
  '/apps/dividir-cuenta/',
  '/apps/habitos/',
  '/apps/hash-uuid/',
  '/apps/herramientas-externas/',
  '/apps/json-formatter/',
  '/apps/lorem-ipsum/',
  '/apps/mis-servidores/',
  '/apps/notas-privadas/',
  '/apps/panel-control/',
  '/apps/pomodoro/',
  '/apps/porcentajes/',
  '/apps/sql-formatter/'
];

// Install: Cache core static assets
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Uno a uno: con addAll, un solo fallo dejaba la caché vacía
      return Promise.allSettled(STATIC_ASSETS.map((url) => cache.add(url)));
    })
  );
});

// Activate: Clean up older caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network first with Cache fallback for freshness
self.addEventListener('fetch', (event) => {
  // Only handle GET requests and http/https schemes
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // If response is valid, update the cache clone
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        // Fallback to cache if network fails (offline)
        const cached = await caches.match(event.request);
        if (cached) return cached;

        // El mismo archivo con otra versión (?v=) sirve sin conexión
        const other = await caches.match(event.request, { ignoreSearch: true });
        if (other) return other;

        // /apps/x/ y /apps/x/index.html son la misma página
        const url = new URL(event.request.url);
        if (url.origin === location.origin && url.pathname.endsWith('/index.html')) {
          const page = await caches.match(url.pathname.replace(/index\.html$/, ''));
          if (page) return page;
        }

        // If requesting a page navigation, return cached home
        if (event.request.mode === 'navigate') {
          const home = await caches.match('/');
          if (home) return home;
        }
        return Response.error();
      })
  );
});
