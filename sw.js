const CACHE_NAME = "rpgsys-shell-v21.01.21";
const APP_SHELL = [
  "./",
  "index.html",
  "mestre.html",
  "player.html",
  "css/styles.css",
  "js/app.js",
  "js/auth-login.js",
  "js/firebase-config.js",
  "js/firebase-sync.js",
  "js/mestre-sync.js",
  "js/mestre-dice.js",
  "js/register-sw.js",
  "pwa/manifest.webmanifest",
  "img/Icon_192px.png",
  "img/Icon_512px.png",
  "img/dice/d4.svg",
  "img/dice/d6.svg",
  "img/dice/d8.svg",
  "img/dice/d10.svg",
  "img/dice/d12.svg",
  "img/dice/d20.svg",
  "img/dice/d100.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(
        APP_SHELL.map((path) => new URL(path, self.registration.scope))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("rpgsys-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }
          return response;
        } catch (error) {
          const cache = await caches.open(CACHE_NAME);
          const cachedPage = await cache.match(request);
          const cachedIndex = await cache.match(new URL("index.html", self.registration.scope));
          if (cachedPage || cachedIndex) return cachedPage || cachedIndex;
          throw error;
        }
      })()
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(request);
      if (cachedResponse) return cachedResponse;

      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    })
  );
});
