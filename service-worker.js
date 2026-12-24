const CACHE = "caderno-v29-categorias-e-tecnicas";
const PHOTO_CACHE = "caderno-fotos-v1";
const PHOTO_LIMIT = 400;
const FILES = ["./index.html", "./styles.css", "./app.js", "./assets.js", "./data-user.js", "./data-content.js", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(FILES.map(f => cache.add(new Request(f, {cache: "reload"})).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PHOTO_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function trimPhotoCache(cache) {
  const keys = await cache.keys();
  if (keys.length > PHOTO_LIMIT) {
    await Promise.all(keys.slice(0, keys.length - PHOTO_LIMIT).map(k => cache.delete(k)));
  }
}
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isPhoto = url.hostname === "upload.wikimedia.org" || url.hostname === "thumb.wikimedia.org";
  if (isPhoto) {
    // Fotos reais: cache primeiro (offline depois de vistas), rede guarda cópia.
    event.respondWith(
      caches.open(PHOTO_CACHE).then(cache =>
        cache.match(event.request, {ignoreSearch: true}).then(hit => {
          if (hit) return hit;
          return fetch(event.request).then(response => {
            if (response && (response.ok || response.type === "opaque")) {
              cache.put(event.request, response.clone()).then(() => trimPhotoCache(cache)).catch(() => {});
            }
            return response;
          });
        })
      )
    );
    return;
  }
  // APIs (Wikimedia/Wikipedia) e fontes: rede direta, sem guardar erro no cache.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {});
      }
      return response;
    }).catch(() => caches.match(event.request, {ignoreSearch: true}).then(hit => hit || (event.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
