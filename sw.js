// Lets the site be installed as an app. Pages and videos always come fresh from the site, so nothing goes stale.
// The only thing kept on the phone is the "no internet" page.
const KEEP = 'offline-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => c.addAll(['/offline', '/images/app/icon-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== KEEP).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).catch(() => caches.match('/offline')));
  if (new URL(e.request.url).pathname === '/images/app/icon-192.png') e.respondWith(fetch(e.request).catch(() => caches.match('/images/app/icon-192.png')));
});
