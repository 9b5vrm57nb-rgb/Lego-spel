// Zorgt dat het spel ook zonder internet werkt. Elke versie bewaart al haar bestanden samen,
// zodat oude en nieuwe nooit gemengd raken. bouw-site.sh vult het versienummer in.
const V = 'dev', NAAM = 'bouw-maar-' + V, q = V === 'dev' ? '' : '?v=' + V;
const BESTANDEN = [
  './', 'manifest.webmanifest', 'iconen/icoon-180.png', 'iconen/icoon-192.png', 'iconen/icoon-512.png', 'iconen/icoon-rand-512.png',
  'fonts/baloo-2-latin-600-normal.woff2', 'fonts/baloo-2-latin-800-normal.woff2',
  ...['style.css', 'toestel.js', 'vendor/three.min.js', 'vendor/qrcode.js', 'sets.js', 'bricks.js', 'bewaar.js', 'dorp.js', 'app.js'].map(f => f + q),
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAAM).then(c => c.addAll(BESTANDEN.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('bouw-maar-') && n !== NAAM).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.cache === 'reload') return; // 'reload' = de knop Vernieuwen
  if (r.mode === 'navigate') return e.respondWith(pagina(r));
  e.respondWith(caches.match(r).then(a => a || fetch(r)));
});
// De pagina zelf: liefst de nieuwste, maar na 4 seconden wachten (of zonder internet) de bewaarde.
async function pagina(r) {
  const bewaard = () => caches.open(NAAM).then(c => c.match('./'));
  const vers = fetch(r.url, { cache: 'no-cache' }).then(a => (a.ok ? a : Promise.reject(a)));
  try { return await Promise.race([vers, new Promise((_, nee) => setTimeout(nee, 4000))]); }
  catch { return (await bewaard()) || vers.catch(a => (a instanceof Response ? a : Response.error())); }
}
