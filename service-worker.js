const CACHE = "violonchelo-shell-v6";
const FILES = [
  "/violonchelo-app/",
  "/violonchelo-app/index.html",
  "/violonchelo-app/manifest.webmanifest",
  "/violonchelo-app/apple-touch-icon.png",
  "/violonchelo-app/favicon-32.png",
  "/violonchelo-app/icon-192.png",
  "/violonchelo-app/icon-512.png",
  "/violonchelo-app/icon-512.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin === self.location.origin && url.pathname.startsWith("/violonchelo-app/")) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});