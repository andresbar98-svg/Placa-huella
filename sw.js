/* Placa Huella – service worker: SIEMPRE busca primero la versión nueva en internet.
   Solo usa la copia guardada si no hay conexión. Así las actualizaciones llegan al refrescar. */
const V = 'ph-2026-11-30-e';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;           // Firebase / gstatic: no se tocan
  e.respondWith(
    fetch(r, { cache: 'no-store' }).then(res => {
      const c = res.clone();
      caches.open(V).then(ca => ca.put(r, c)).catch(() => {});
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
