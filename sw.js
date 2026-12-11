// Rent Tracker offline helper: keeps the app itself on the device so it opens without internet.
// Your data is never stored here; the app keeps its own copy and sends changes to Google Drive.
const C = "rt-app-v77";
const SHELL = ["/", "/fonts/FiraSans-Regular.woff", "/fonts/FiraSans-Medium.woff", "/fonts/FiraSans-SemiBold.woff", "/fonts/FiraSans-Bold.woff", "/fonts/Bitter.woff", "/favicon.svg", "/manifest.webmanifest", "/icon-192.png", "/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api") || u.pathname === "/sw.js") return;
  if (r.mode === "navigate" || u.pathname === "/" || u.pathname === "/index.html") {
    // Open at once from the saved copy; fetch the newest one in the background and say if it changed.
    e.respondWith(caches.open(C).then(async c => {
      const hit = await c.match("/");
      const net = fetch("/", { cache: "no-cache" }).then(async res => {
        if (res.ok) {
          const fresh = await res.clone().text(), old = hit ? await hit.clone().text() : null;
          await c.put("/", res.clone());
          if (old !== null && old !== fresh) (await self.clients.matchAll({ type: "window" })).forEach(cl => cl.postMessage({ type: "update" }));
        }
        return res;
      });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net.catch(() => new Response("Rent Tracker needs the internet the first time it opens.", { status: 503, headers: { "Content-Type": "text/plain" } }));
    }));
    return;
  }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r); if (hit) return hit;
    const res = await fetch(r); if (res.ok && res.type === "basic") c.put(r, res.clone()); return res;
  }));
});
