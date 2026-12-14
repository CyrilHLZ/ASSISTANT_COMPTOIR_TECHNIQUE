// Service worker : l'appli complète est mise en cache dès l'installation, pour marcher sans réseau au comptoir.
// - PRECACHE et VERSION sont remplis automatiquement par « npm run build » (vite.config.js, plugin precache).
// - Pages et fichiers de l'appli : réseau d'abord (4 s maxi), sinon le cache.
// - Fichiers de build à empreinte (assets/…-hash.js) : cache d'abord, ils ne changent jamais.
// - Polices Google : cache après le premier chargement.
const VERSION = 'comptoir-dev';
const PRECACHE = [];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      // un fichier manquant ne doit pas bloquer l'installation : on les ajoute un par un
      .then(c => Promise.all(PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const POLICES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const enCache = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return res; };
const duCache = req => caches.match(req, { ignoreSearch: true });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (POLICES.test(req.url)) { // polices : cache, sinon réseau
    e.respondWith(duCache(req).then(r => r || fetch(req).then(res => enCache(req, res)).catch(() => new Response('', { status: 504 }))));
    return;
  }
  if (url.origin !== self.location.origin) return; // Téréva, CDN de secours… : navigateur normal

  if (/\/assets\/.+-[\w-]{8,}\.\w+$/.test(url.pathname)) { // fichiers à empreinte
    e.respondWith(duCache(req).then(r => r || fetch(req).then(res => enCache(req, res))));
    return;
  }
  // réseau d'abord, avec un délai maxi : un Wi-Fi de magasin lent ne doit pas bloquer l'appli
  e.respondWith(new Promise(resolve => {
    let fini = false;
    const secours = () => duCache(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
    const t = setTimeout(() => secours().then(r => { if (r && !fini) { fini = true; resolve(r); } }), 4000);
    fetch(req).then(res => { clearTimeout(t); enCache(req, res); if (!fini) { fini = true; resolve(res); } })
      .catch(() => { clearTimeout(t); secours().then(r => { if (!fini) { fini = true; resolve(r || new Response('Hors connexion', { status: 503 })); } }); });
  }));
});
