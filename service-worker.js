const CACHE = "violonchelo-shell-v11";
const ROOT = "/violonchelo-app/";
const FILES = [
  ROOT,
  ROOT + "index.html",
  ROOT + "instalar/",
  ROOT + "manifest.webmanifest",
  ROOT + "apple-touch-icon.png",
  ROOT + "favicon-32.png",
  ROOT + "icon-192.png",
  ROOT + "icon-512.png"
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
  if (url.origin !== self.location.origin || !url.pathname.startsWith(ROOT)) return;

  // Legacy home-screen links go directly to the challenge.
  if (request.mode === "navigate" && url.pathname === ROOT) {
    event.respondWith(Response.redirect("https://script.google.com/a/macros/g.educaand.es/s/AKfycbw-3_HpQ-tv5N2IiNbNqtNvBjDDO9uvvc_uMRm__6R9z-JFFt1smvfjPZTltT8ozP5ifg/exec", 302));
    return;
  }

  // Keep the installation guide fresh; when opened as an installed app its
  // early script immediately redirects to the challenge without showing the guide.
  if (request.mode === "navigate" && url.pathname === ROOT + "instalar/") {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});