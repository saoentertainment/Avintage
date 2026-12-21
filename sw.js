// sw.js - AVINTAGE (Offline First)
const CACHE_NAME = 'avintage-cache-v1';

const urlsToCache = [
  './',
  './index.html',
  './guias.js',
  './logo-avintage.jpg',
  './manifest.json',
  './icon.svg'
  // Cuando tengas guías, agregalas acá para que queden offline desde el arranque:
  // './guias-bajo/ac-dc-highway-to-hell.html',
  // './guias/ac-dc-highway-to-hell.html',
  // './letras/ac-dc-highway-to-hell.html',
  // './mp3/ac-dc-highway-to-hell.mp3'
];

// Instalar y activar de inmediato
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

// Limpiar cachés viejas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames.map(name => {
          if (name !== CACHE_NAME) return caches.delete(name);
        })
      )
    ).then(() => self.clients.claim())
  );
});

// Estrategia: caché primero, si no está va a internet y guarda copia
self.addEventListener('fetch', event => {
  const req = event.request;

  // Solo GET y solo http/https (ignora extensiones, etc.)
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req).then(res => {
        // Solo cachear respuestas válidas
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return res;
      }).catch(() => {
        // Si es navegación y no hay red, devolver index cacheado
        if (req.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
