// Minimal offline support: cache the app shell and last-seen pages; network first.
const CACHE = "church-v2";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      // Only cache static assets and public files — never personal pages on shared phones.
      const u = new URL(req.url).pathname;
      if (res.ok && (u.startsWith("/_next/static") || u.startsWith("/files/") || u === "/app-icon" || /^\/bible\/(KJV|WEB)\//.test(u))) {
        const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then((r) => r || new Response("You are offline.", { status: 503 })))
  );
});
