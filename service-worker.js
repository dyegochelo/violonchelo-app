const CACHE = "violonchelo-shell-v8";
const FILES = [
  "/violonchelo-app/",
  "/violonchelo-app/index.html",
  "/violonchelo-app/manifest.webmanifest",
  "/violonchelo-app/apple-touch-icon.png",
  "/violonchelo-app/favicon-32.png",
  "/violonchelo-app/icon-192.png",
  "/violonchelo-app/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/violonchelo-app/")) return;

  if (request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname === "/violonchelo-app/") {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
        return response;
      }).catch(() => caches.match(request))
    );
  } else {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});