// Offline support and updates when MK Tutor is served from a web address (installed from Chrome).
// The app is one self-contained index.html: keep the last copy, refresh it whenever online.
// The build writes its own id below, so each deploy is a new worker and the app updates itself
// (see src/lib/update.ts). Caches hold only the app's files; the child's data is in localStorage.
const BUILD = "__BUILD__";
const CACHE = `mk-tutor-${BUILD}`;
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Network first (so a new version arrives), the cached copy when offline.
  e.respondWith(
    // "no-cache": ask the server every time (it answers 304 when nothing changed).
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html"))),
  );
});
