const CACHE = "caderno-v13-receitas-conferidas";
const PHOTO_CACHE = "caderno-fotos-v1";
const FILES = ["./index.html", "./styles.css", "./app.js", "./assets.js", "./data-user.js", "./data-content.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./README.md"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== PHOTO_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isPhoto = url.hostname === "upload.wikimedia.org" || url.hostname === "thumb.wikimedia.org" || url.hostname === "commons.wikimedia.org";
  if (isPhoto) {
    // Fotos reais: cache primeiro (offline depois de vistas), rede guarda cópia.
    event.respondWith(
      caches.open(PHOTO_CACHE).then(cache =>
        cache.match(event.request, {ignoreSearch: true}).then(hit => {
          if (hit) return hit;
          return fetch(event.request).then(response => {
            if (response && (response.ok || response.type === "opaque")) {
              cache.put(event.request, response.clone()).catch(() => {});
            }
            return response;
          });
        })
      )
    );
    return;
  }
  event.respondWith(
    fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {});
      return response;
    }).catch(() => caches.match(event.request, {ignoreSearch: true}).then(hit => hit || (event.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
