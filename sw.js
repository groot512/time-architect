const CACHE = 'time-architect-v0.4.1';
const SHELL = ['./', './index.html', './start.html', './styles.css?v=0.4.1', './data.js?v=0.4.1', './app.js?v=0.4.1', './small.js?v=0.4.1', './social.js?v=0.4.1', './self-lenses.js?v=0.4.1', './diagnose.js?v=0.4.1', './auth.js?v=0.4.1', './icon.svg', './manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (!r.ok) return r; const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match(u.pathname.endsWith('/start.html') ? './start.html' : './index.html') : Response.error()))));
});
