/* Portadas guardadas en el equipo de quien usa el tablero.
   Instagram tarda cerca de un segundo en entregar cada portada (primero contesta con un desvío) y la pide de nuevo en cada visita. Este archivo guarda en el navegador
   las portadas de Instagram y YouTube que ya se vieron, y la siguiente vez salen de ahí al instante.
   Solo toca esas imágenes, que son de publicaciones públicas. Los datos de la base, el inicio de sesión y los archivos del tablero pasan de largo: aquí no se guarda nada de eso.
   Si una portada llegó mal, la página la borra de aquí (pstBad, en views.js) y se pide otra vez. Para vaciar lo guardado basta con cambiar el número de C. */
const C = 'smx-portadas-1', MAX = 360;
const mine = u => u.hostname === 'www.instagram.com' && /^\/p\/[\w-]+\/media\/$/.test(u.pathname) || u.hostname === 'i.ytimg.com' && u.pathname.startsWith('/vi/');

self.addEventListener('install', e => {
  self.skipWaiting();
  /* Donde el navegador lo permite, todo lo que no es portada va directo a la red sin despertar a este archivo: así no le suma nada al arranque */
  if (e.addRoutes) try {
    e.waitUntil(e.addRoutes([
      { condition: { urlPattern: 'https://www.instagram.com/p/*' }, source: 'fetch-event' },
      { condition: { urlPattern: 'https://i.ytimg.com/vi/*' }, source: 'fetch-event' },
      { condition: { urlPattern: new URLPattern({}) }, source: 'network' }
    ]).catch(() => {}));
  } catch (x) {}
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('smx-portadas-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.destination !== 'image') return;
  let u; try { u = new URL(r.url); } catch (x) { return; }
  if (mine(u)) e.respondWith(cover(r, e));
});

async function cover(r, e) {
  let c = null, hit = null; try { c = await caches.open(C); hit = await c.match(r.url, { ignoreVary: true }); } catch (x) {}
  if (hit) return hit;
  const res = await fetch(r);
  if (c && (res.type === 'opaque' || res.ok)) { const copy = res.clone(); e.waitUntil(keep(c, r.url, copy)); }
  return res;
}
async function keep(c, url, res) {
  try { await c.put(url, res); if (Math.random() < .12) await trim(c, MAX); }
  catch (x) { try { await trim(c, 120); } catch (y) {} } /* sin espacio en el equipo: se queda con lo más reciente */
}
async function trim(c, n) { const k = await c.keys(); for (const q of k.slice(0, Math.max(0, k.length - n))) await c.delete(q); }
