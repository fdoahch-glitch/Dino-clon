/* Guarda el juego en el celular para que abra rápido y funcione sin internet.
   Al publicar una versión nueva cambia VERSION (lo hace el script de publicación). */
const VERSION = 'dinorun-__VERSION__';
const FILES = __FILES__;
self.addEventListener('install', e => {
  self.skipWaiting();
  /* guarda todo el juego en el celular la primera vez (después abre sin internet) */
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(r);
      if (res.ok) c.put(r, res.clone());
      return res;
    } catch (err) {
      return (await c.match('./index.html')) || Response.error();
    }
  }));
});
