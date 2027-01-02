// Rent Tracker offline helper: keeps the app itself on the device so it opens without internet.
// Your data is never stored here; the app keeps its own copy and sends changes to Google Drive.
const C = "rt-app-v101";
const SHELL = ["/", "/fonts/FiraSans-Regular.woff", "/fonts/FiraSans-Medium.woff", "/fonts/FiraSans-SemiBold.woff", "/fonts/FiraSans-Bold.woff", "/fonts/Bitter.woff", "/favicon.svg", "/manifest.webmanifest", "/icon-192.png", "/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api") || u.pathname === "/sw.js") return;
  if (r.mode === "navigate" || u.pathname === "/" || u.pathname === "/index.html") {
    // With internet: always the newest app (saved for later). No internet or no answer in 4 seconds: the saved copy.
    e.respondWith((async () => {
      const c = await caches.open(C);
      const net = fetch("/", { cache: "no-store" }).then(res => { if (res.ok) c.put("/", res.clone()); return res; });
      const late = new Promise(res => setTimeout(res, 4000));
      try {
        const res = await Promise.race([net, late.then(() => null)]);
        if (res) return res;
      } catch (_) {}
      const hit = await c.match("/");
      if (hit) return hit;
      try { return await net; } catch (_) { return new Response("Rent Tracker needs the internet the first time it opens.", { status: 503, headers: { "Content-Type": "text/plain" } }); }
    })());
    return;
  }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r); if (hit) return hit;
    const res = await fetch(r); if (res.ok && res.type === "basic") c.put(r, res.clone()); return res;
  }));
});
