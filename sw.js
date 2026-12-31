// Cache hors ligne de l'application (les appels OneDrive passent toujours par le réseau)
const CACHE = "budgetperso-v6", LECTEUR = "budgetperso-lecteur-7" /* lecteur de factures : conservé entre les versions */;
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "xlsx.full.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LECTEUR).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || /microsoftonline|graph\.microsoft/.test(u.host)) return;
  if (u.origin === location.origin) {
    // réseau d'abord (mises à jour), cache en secours
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
  } else if (u.host === "cdn.jsdelivr.net") {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); if (n.ok || n.type === "opaque") caches.open(LECTEUR).then(x => x.put(e.request, c)); return n; })));
  }
});
 
