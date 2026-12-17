const cacheName = "architect-2.0-" + self.registration.scope;
const paths = [
  "./index.html",
  "./manifest.json",
  "./pdf.js",
  "./pdf.worker.js",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const c = await caches.open(cacheName);
      await c.addAll(paths.map((p) => new Request(p, { cache: "reload" })));
      if (
        !(await (await c.match(paths[0])).text()).includes(
          "ARCHITECT ARCHIVE <small>2.0",
        )
      )
        throw Error("배포 중");
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const c = await caches.open(cacheName);
      if (r.mode === "navigate") {
        try {
          let n = await fetch(r, { cache: "no-cache" });
          if (n.ok) return n;
        } catch {}
        return (await c.match(paths[0])) || Response.error();
      }
      return (await c.match(r, { ignoreSearch: true })) || fetch(r);
    })(),
  );
});
