const CACHE = "violonchelo-shell-v9";
const APP_URL = "https://script.google.com/a/macros/g.educaand.es/s/AKfycbw-3_HpQ-tv5N2IiNbNqtNvBjDDO9uvvc_uMRm__6R9z-JFFt1smvfjPZTltT8ozP5ifg/exec";
const ROOT_PATH = "/violonchelo-app/";

const FILES = [
  ROOT_PATH,
  ROOT_PATH + "index.html",
  ROOT_PATH + "manifest.webmanifest",
  ROOT_PATH + "apple-touch-icon.png",
  ROOT_PATH + "favicon-32.png",
  ROOT_PATH + "icon-192.png",
  ROOT_PATH + "icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE).then(cache => cache.addAll(FILES)),
      self.skipWaiting()
    ])
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(keys =>
        Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
      ),
      self.clients.claim()
    ])
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin || !url.pathname.startsWith(ROOT_PATH)) return;

  // Al abrir el icono instalado, redirigir desde el propio Service Worker
  // al reto original: no se muestra la página introductoria.
  if (
    request.mode === "navigate" &&
    (url.pathname === ROOT_PATH || url.pathname === ROOT_PATH + "index.html")
  ) {
    event.respondWith(Response.redirect(APP_URL, 302));
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request))
  );
});