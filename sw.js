// República Sequestrada — Service Worker
// Estratégia:
//  - cache-first para assets estáticos (CSS/JS/fontes/ícones/páginas do hub)
//  - network-first com fallback de cache para dados dinâmicos (status.json)
//  - fallback de navegação para /offline.html quando não há rede nem cache

const VERSION = 'rs-hub-v1';
const STATIC_CACHE = VERSION + '-static';
const DATA_CACHE = VERSION + '-data';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/sobre.html',
  '/metodologia.html',
  '/offline.html',
  '/css/style.css',
  '/js/app.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith('rs-hub-') && key !== STATIC_CACHE && key !== DATA_CACHE)
        .map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

function isDataRequest(url){
  return url.pathname.endsWith('status.json');
}

function isStaticAsset(url){
  return /\.(css|js|png|jpg|jpeg|svg|webp|woff2?|ico)$/.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // apenas assets same-origin passam pela lógica de cache abaixo;
  // requisições cross-origin (fontes do Google, links externos) seguem direto à rede
  if (url.origin !== self.location.origin) return;

  // dados dinâmicos: network-first, cai para cache, cai para vazio
  if (isDataRequest(url)){
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(DATA_CACHE).then((cache) => cache.put(req, clone));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // assets estáticos: cache-first
  if (isStaticAsset(url)){
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const clone = res.clone();
        caches.open(STATIC_CACHE).then((cache) => cache.put(req, clone));
        return res;
      }))
    );
    return;
  }

  // navegação (HTML): cache-first com fallback de rede, e fallback final /offline.html
  if (req.mode === 'navigate'){
    event.respondWith(
      caches.match(req)
        .then((cached) => cached || fetch(req).then((res) => {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(req, clone));
          return res;
        }))
        .catch(() => caches.match('/offline.html'))
    );
    return;
  }

  // demais requisições: tenta cache, senão rede
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
