const CACHE_NAME = 'idf-wallet-demo-v1';
const APP_BASE = '/idf-wallet-demo/';
const PRECACHE = [
  "/idf-wallet-demo/",
  "/idf-wallet-demo/_expo/static/js/web/__expo-metro-runtime-97703ae02682710149335928b974f18d.js",
  "/idf-wallet-demo/_expo/static/js/web/_layout-90fb009d0fb8df3437813246613624d0.js",
  "/idf-wallet-demo/_expo/static/js/web/index-e14677aeb073cf3a1c0e82662b2a8d75.js",
  "/idf-wallet-demo/_expo/static/js/web/__common-4b8368bc2e12cde14440abb59ba45537.js",
  "/idf-wallet-demo/_expo/static/js/web/entry-cdf8411a745c218e9d3af9fd678ebfce.js",
  "/idf-wallet-demo/assets/assets/fonts/NarkissBlockCondensed-Medium.992bce0f6927dfe0937d01e5b323d07c.ttf",
  "/idf-wallet-demo/assets/assets/fonts/Arimo-Regular.9fe23bf225eecfcdb736e063b08a6123.ttf",
  "/idf-wallet-demo/assets/assets/fonts/Arimo-Bold.a60638237a8eca001cd56ad1e4c63e37.ttf",
  "/idf-wallet-demo/apple-touch-icon.png",
  "/idf-wallet-demo/icon-512.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))),
    self.clients.claim(),
  ]));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(APP_BASE)) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
      }
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match(APP_BASE))));
    return;
  }

  if (url.pathname.startsWith(APP_BASE + '_expo/') || url.pathname.startsWith(APP_BASE + 'assets/') || /\.(?:png|ico)$/.test(url.pathname)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
      }
      return response;
    })));
  }
});
