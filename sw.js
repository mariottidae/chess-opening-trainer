const CACHE = 'dragon-trainer-v3';
const FILES = [
  './',
  './index.html',
  './study.pgn',
  './kid.pgn',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './lib/chess.js',
  './lib/chessground.js',
  './lib/chessground.base.css',
  './lib/chessground.brown.css',
  './lib/chessground.cburnett.css',
  './lib/stockfish-19-lite-single.js',
  './lib/stockfish-19-lite-single.wasm',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve from cache immediately and refresh it in the background,
// so updates published online show up on the next launch.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
