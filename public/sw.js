/* Principia service worker: offline shell + cached static assets. API calls always go to the network. */
const VERSION = 'principia-v2';
const SHELL = ['/', '/index.html', '/favicon.svg', '/manifest.webmanifest', '/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Hashed build assets never change: cache first. Everything else: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return url.pathname.startsWith('/assets/') && hit ? hit : hit || net;
    })
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data && event.data.text() }; }
  event.waitUntil(self.registration.showNotification(data.title || 'Principia', { body: data.body || '', icon: '/icon-192.png', data: { url: data.url || '/' } }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) { c.navigate(target); return c.focus(); } }
      return self.clients.openWindow(target);
    })
  );
});

/* "Tải để học offline": cache every built asset (all lectures and pages) on request. */
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'cache-all') return;
  const reply = (m) => event.source && event.source.postMessage(m);
  event.waitUntil((async () => {
    try {
      const list = await (await fetch('/asset-list.json', { cache: 'no-store' })).json();
      const cache = await caches.open(VERSION);
      let done = 0;
      for (const url of list) {
        if (!(await cache.match(url))) { try { const r = await fetch(url); if (r.ok) await cache.put(url, r); } catch { /* skip */ } }
        done++;
        if (done % 10 === 0 || done === list.length) reply({ type: 'cache-progress', done, total: list.length });
      }
      reply({ type: 'cache-done', total: list.length });
    } catch (e) { reply({ type: 'cache-error' }); }
  })());
});
