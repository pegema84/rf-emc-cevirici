// Çevrimdışı çalışma: tüm dosyalar önbelleğe alınır. Güncellemede SURUM değiştirilir.
const SURUM = 'rf-cevirici-v1.1';
const DOSYALAR = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM)
    .then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Önce önbellek: internet olmasa da, sinyal zayıf olsa da hemen açılır.
// Ağ yalnızca arka planda, bir sonraki açılış için önbelleği tazelemekte kullanılır.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(SURUM).then(c =>
    c.match(e.request, { ignoreSearch: true }).then(onbellek => {
      const ag = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
      if (onbellek) { e.waitUntil(ag.catch(() => {})); return onbellek; }
      return ag.catch(() => c.match('index.html'));
    })));
});
