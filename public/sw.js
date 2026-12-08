// Chrome wants a fetch handler before it offers install. Everything goes straight to the
// network, so nothing is cached and deploys and live data are never stale.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
