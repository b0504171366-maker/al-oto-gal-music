// Cache only the sealed game and its entry page, under this version's scope.
const CACHE = 'wave-sealed-v36-1-1';
const root = self.registration.scope;
const urls = [root, root + 'wave.bin'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(urls))
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  url.hash = '';
  if (e.request.method !== 'GET' || !urls.includes(url.href)) return;
  e.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(url.href)) || fetch(e.request)));
});
