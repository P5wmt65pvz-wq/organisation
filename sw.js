/* Pandodo hors connexion : uniquement les fichiers du site. Changer V à chaque mise en ligne. */
const V = 'pandodo-v1';
const F = ['./', 'index.html', 'style.css', 'ciel.js', 'plan.js', 'persos.js', 'app.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  ...['pantin', 'peints', 'betes', 'eclats', 'peint', 'mascotte'].map(f => `mascotte/${f}.js`), 'polices/bagel.woff2', 'polices/rubik.woff2',
  ...['', '-joie', '-effort', '-compte'].map(h => `persos/panda${h}.webp`), 'persos/vif/panda-1.webp', 'persos/vif/panda-1d.webp', 'persos/vif/eclats.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting() });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^pandodo-v\d+$/.test(n) && n !== V).map(n => caches.delete(n))))); self.clients.claim() });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))) });
