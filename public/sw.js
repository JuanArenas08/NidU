/* NidU · service worker (v26)
   1. Sin internet: guarda la app en el dispositivo.
      - Páginas: primero la red (para ver lo último); si no hay conexión, la copia guardada.
      - Archivos con versión (assets/…-hash.js, ?v=…): de la copia guardada, que nunca cambia.
      - Imágenes y fuentes: copia guardada y se actualiza en segundo plano.
      - Nunca se guardan respuestas de Supabase (datos de cuentas) ni nada que no sea GET.
   2. Notificaciones push: muestra el aviso y, al tocarlo, abre la pantalla indicada. */
const VERSION = 'nidu-v26.2';
const SHELL = ['./', './index.html', './config.js', './boot/theme.js', './boot/skeleton.js', './boot/skeleton.css', './manifest.webmanifest', './favicon-32.png', './icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);   // limpiar versiones viejas
    await self.clients.claim();
  })());
});

const sameOrigin = (u) => u.origin === self.location.origin;
async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const res = await fetch(req);
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch (_) {
    return (await c.match(req)) || (await c.match('./index.html')) || Response.error();
  }
}
async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) c.put(req, res.clone());
  return res;
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (!sameOrigin(u)) {
    if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(staleWhileRevalidate(req));
    return; // Supabase y cualquier otro sitio: siempre directo a la red
  }
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
  if (u.pathname.includes('/assets/') || u.searchParams.has('v')) { e.respondWith(cacheFirst(req)); return; }
  if (/\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(u.pathname)) { e.respondWith(staleWhileRevalidate(req)); return; }
  e.respondWith(networkFirst(req));
});

/* ---------- notificaciones push ---------- */
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  const title = String(d.title || 'NidU').slice(0, 80);
  e.waitUntil(self.registration.showNotification(title, {
    body: String(d.body || '').slice(0, 200),
    icon: './icon-192.png',
    badge: './favicon-32.png',
    tag: d.tag || 'nidu',
    data: { view: /^[a-z]+(\/\d+)?$/.test(d.view || '') ? d.view : 'inicio' }, // solo pantallas de NidU
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(`./#${e.notification.data.view}`, self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (w) { await w.focus(); return w.navigate(url); }
    return self.clients.openWindow(url);
  })());
});
