// Service Worker for offline play
const CACHE_NAME = 'frogswamp-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/styles.css',
  '/js/game.js',
  '/js/frog.js',
  '/js/mutations.js',
  '/js/breeding.js',
  '/js/soup.js',
  '/js/battles.js',
  '/js/ui.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});
