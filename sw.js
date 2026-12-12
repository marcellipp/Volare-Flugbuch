/* Flugbuch: Start ohne Netz. Immer zuerst die neueste Version holen, bei fehlendem Netz die zuletzt gespeicherte. */
const V = "flugbuch-v1";
const CORE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: "no-cache" }).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r.mode === "navigate" ? "./" : r, c)); }
      return res;
    }).catch(() => caches.match(r.mode === "navigate" ? "./" : r, { ignoreSearch: true }).then(x => x || caches.match("./")))
  );
});
