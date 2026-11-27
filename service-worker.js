const appUrl = self.registration.scope;
const indexUrl = new URL("index.html", appUrl).href;
const cacheName = `pick-wheel:${appUrl}`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => {
    return cache.add(new Request(appUrl, { cache: "reload" }));
  }));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const url = new URL(request.url);
  url.search = "";
  if (url.href !== appUrl && url.href !== indexUrl) return;

  event.respondWith(loadPage(request));
});

async function loadPage(request) {
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const cached = await caches.match(appUrl, { cacheName });
    if (cached) return cached;
    throw error;
  }

  if (response.ok && !response.redirected) {
    try {
      const cache = await caches.open(cacheName);
      await cache.put(appUrl, response.clone());
    } catch {
      // A cache write failure should not prevent opening the page online.
    }
  }
  return response;
}
