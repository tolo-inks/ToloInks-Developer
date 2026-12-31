// Primero la red, para mostrar siempre lo último; sin conexión, la copia guardada.
const CAJA = 'toloinks-1';
const RAIZ = new URL('./', self.location).href;
const BASE = ['./', 'estilo.css', 'comun.js', 'datos.json', 'manifest.webmanifest', 'img/logo.webp', 'img/nunito.woff2', 'img/favicon.png'];

async function guardar() {
  const caja = await caches.open(CAJA);
  await caja.addAll(BASE);
  const { proyectos } = await (await caja.match(RAIZ + 'datos.json')).json();
  const imagenes = [proyectos[0]?.portada, ...proyectos.map(p => p.logo)].filter(Boolean);
  // Si falta una imagen, el resto de la app se guarda igual.
  await Promise.allSettled(imagenes.map(i => caja.add(i)));
}

self.addEventListener('install', e => {
  e.waitUntil(guardar().then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Solo se borran cajas propias: los juegos comparten el mismo dominio.
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('toloinks-') && n !== CAJA).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  const url = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || !url.startsWith(RAIZ)) return;
  // Los links cortos (turbo, inkmate…) siguen su camino normal.
  if (request.mode === 'navigate' && url !== RAIZ && url !== RAIZ + 'index.html') return;
  const clave = request.mode === 'navigate' ? RAIZ : url;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    try {
      const r = await fetch(request.mode === 'navigate' ? RAIZ : request, { cache: 'no-cache' });
      if (r.ok) e.waitUntil(caja.put(clave, r.clone()));
      return r;
    } catch (error) {
      const guardada = await caja.match(clave);
      if (guardada) return guardada;
      throw error;
    }
  })());
});
