/* Selective offline cache for the RF Ecosystem shell and static assets.
   Does NOT cache tool inputs, API responses to Formspree, or AI model downloads. */
const VERSION = 'rf-v1';
const PRECACHE = [
  '/',
  '/css/rf/tokens.css',
  '/css/rf/base.css',
  '/css/rf/layout.css',
  '/css/rf/components.css',
  '/css/rf/overlays.css',
  '/js/rf/core/shell.js',
  '/offline.html',
  '/images/logo-rf-72.png',
  '/images/icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/data/') || url.pathname.includes('formspree')) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request).then((response) => {
        if (response.ok && (request.destination === 'style' || request.destination === 'script' || request.destination === 'font' || request.destination === 'image' || url.pathname.endsWith('.css') || url.pathname.endsWith('.js'))) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached || caches.match('/offline.html'));
      return cached || fetchPromise;
    })
  );
});
