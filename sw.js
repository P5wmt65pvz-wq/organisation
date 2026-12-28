/* Pandodo : hors connexion (uniquement les fichiers du site) et alertes reçues appli fermée. Changer V à chaque mise en ligne. */
const V = 'pandodo-v15';
const F = ['./', 'index.html', 'mentions.html', 'style.css', 'pages.css', 'gouts.css', 'gouts.js', 'ciel.js', 'coffre.js', 'plan.js', 'moyenne.js', 'copie.js', 'demande.js', 'trajet.js', 'veille.js', 'photo.js', 'persos.js', 'sons.js', 'app.js', 'pages.js', 'vitrine.js', 'garderobe.js', 'ecole.js', 'calcul.js', 'traversee.js', 'reveil.js', 'prevenir.js', 'potes.js', 'comptes.js', 'jours.js', 'mur.js', 'papier.js', 'lecon.js', 'travail.js', 'salon.js', 'bilan.js', 'guide.js', 'qr/qrcode.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  ...['pantin', 'peints', 'betes', 'eclats', 'habits', 'peint', 'mascotte'].map(f => `mascotte/${f}.js`), ...['bagel', 'rubik', 'fredoka', 'patrick', 'bangers', 'jersey', 'mono', 'mono-gras', 'playfair', 'atkinson'].map(f => `polices/${f}.woff2`),
  ...['', '-joie', '-effort'].map(h => `persos/panda${h}.webp`), 'persos/vif/panda-1.webp', 'persos/vif/panda-1d.webp', 'persos/vif/eclats.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting() });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^pandodo-v\d+$/.test(n) && n !== V).map(n => caches.delete(n))))); self.clients.claim() });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
/* à plusieurs sur le même appareil, on dit pour qui sonne la notification : les prénoms sont lus ici, le serveur ne les connaît pas */
const profils = () => new Promise(oui => { try { const r = indexedDB.open('pandodo', 1); r.onupgradeneeded = () => r.result.createObjectStore('fichiers'); r.onerror = r.onblocked = () => oui(null); r.onsuccess = () => { const b = r.result; try { const q = b.transaction('fichiers').objectStore('fichiers').get('*profils'); q.onsuccess = () => { oui(q.result); b.close() }; q.onerror = () => { oui(null); b.close() } } catch (e) { oui(null); b.close() } } } catch (e) { oui(null) } });
self.addEventListener('push', e => { let m = {}; try { m = e.data.json() } catch (x) { } const change = m.k === 'change' ? 'change' : 'pandodo';
  e.waitUntil(profils().then(l => { const p = Array.isArray(l) && l.length > 1 && l.find(x => x.id === (m.qui || '')); return self.registration.showNotification('🐼 ' + (p && p.nom ? p.nom + ' : ' : '') + (m.titre || 'Pandodo'), { body: m.txt || '', icon: 'icone-192.png', badge: 'icone-192.png', tag: change + (m.qui || ''), lang: 'fr', ...(m.muet ? { silent: true } : { renotify: true, vibrate: [90, 60, 90] }) }) })) });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./'))) });
