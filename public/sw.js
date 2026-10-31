// Service worker minimal : site installable + page d'accueil consultable hors-ligne.
const C = "lh-v1";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.add("/")).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || r.url.includes("/api/") || r.url.includes("/admin")) return;
  if (r.mode === "navigate") { e.respondWith(fetch(r).then((x) => { caches.open(C).then((c) => c.put(r, x.clone())); return x; }).catch(() => caches.match(r).then((m) => m || caches.match("/")))); return; }
  e.respondWith(caches.match(r).then((m) => m || fetch(r).then((x) => { if (x.ok) caches.open(C).then((c) => c.put(r, x.clone())); return x; })));
});
