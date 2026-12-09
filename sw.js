// Service worker of the web app (computers and phones). build.js replaces 4bef10f172 with a hash of the page,
// so every publish installs a fresh cache. The page is fetched from the network first (to get updates) and falls back to
// the cache when offline or after 4 s; icons and manifest come from the cache. Requests to the server (Supabase) are not cached.
const CACHE = 'jir-icg-__VERSION__';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); } return r; });
    const late = new Promise((_, no) => setTimeout(no, 4000));
    e.respondWith(Promise.race([net, late]).catch(() => caches.match('./index.html').then(r => r || net)));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
