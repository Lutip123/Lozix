// App version 2.13; 2.13-r4 adds Web Speech dictation, Live Mode echo guard, and sidebar refresh.
const APP_VERSION = '2.13';
const BUILD_REVISION = '2.13-r4';
const CACHE_NAME = `lozix-ai-v${APP_VERSION}-r4-live`;
const ASSETS = [
  './', './index.html', './manifest.json', './version.json', './icon.svg', './logo.svg', './icon.ico',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './icon-192.webp', './icon-512.webp', './icon-maskable-512.webp', './apple-touch-icon.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('lozix-ai-') && key !== CACHE_NAME).map((key) => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const appShell = ['/', '/index.html', '/sw.js', '/manifest.json', '/version.json'].includes(url.pathname);
  event.respondWith(
    fetch(request, appShell ? { cache: 'no-store' } : {}).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});
