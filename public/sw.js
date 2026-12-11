// Service worker : garde l'appli en cache pour l'ouvrir sans réseau.
// Stratégie : réseau d'abord, cache si hors ligne. Change VERSION à chaque mise en ligne.
const VERSION = 'comptoir-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(req).then(res => {
      const copie = res.clone();
      caches.open(VERSION).then(c => c.put(req, copie));
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
