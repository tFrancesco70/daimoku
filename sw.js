const CACHE = 'daimoku-v13';
const FILES = ['./', './manifest.json', './Crane_192.png', './Crane_256.png', './Crane_512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('daimoku-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// Network first, solo per i file dell'app (stessa origine, GET).
// Le chiamate a Supabase non passano mai dalla cache.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const clone = res.clone(); caches.open(CACHE).then(c => c.put(req, clone)); }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
