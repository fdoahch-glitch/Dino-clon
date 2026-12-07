/* Dino Run: guarda el juego en el celular y se actualiza solo.
   - Primera vez: baja todo el juego (~45 MB) y lo guarda.
   - Cada vez que abres la app con internet, revisa si hay una versión nueva y baja SOLO los
     archivos que cambiaron. La versión nueva se usa la próxima vez que abras el juego.
   - Sin internet: funciona con la última versión guardada.
   FILES lo genera armar_sitio.py: [ruta, huella del contenido]. */
const FILES = __FILES__;
const CACHE = 'dinorun';
const HASH = new Map(FILES);
const key = (p, h) => p + '?v=' + h;
const pathOf = url => { const u = new URL(url); let p = u.pathname.slice(new URL(self.registration.scope).pathname.length - 1); if (p === '/' || p === '') p = '/index.html'; return '.' + p; };

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const [p, h] of FILES) {
      const k = key(p, h);
      if (await c.match(k)) continue;              // ya estaba (no cambió)
      try { const r = await fetch(k, { cache: 'no-store' }); if (r.ok) await c.put(k, r); } catch (err) {}
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), keep = new Set(FILES.map(([p, h]) => new URL(key(p, h), self.registration.scope).href));
    for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);   // borra lo viejo
    for (const n of await caches.keys()) if (n !== CACHE) await caches.delete(n);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const p = pathOf(r.url), h = HASH.get(p);
  if (!h) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(key(p, h))) || fetch(r)));
});
