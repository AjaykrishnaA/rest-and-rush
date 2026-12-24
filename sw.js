// Offline play: on the first visit every file is saved on the device, then served from there.
// VERSION and FILES are written by tools/stamp.js. Run it after changing any file, or players keep the old copy.
const VERSION = '9eb32cbda2';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "data.js",
  "body.js",
  "why.js",
  "react.js",
  "micro.js",
  "slides.js",
  "path.js",
  "game.js",
  "patient.js",
  "model/brows.png",
  "model/hair.png",
  "model/lashes.png",
  "model/patient.glb",
  "model/skin.jpg",
  "vendor/archivo.woff2",
  "vendor/figtree.woff2",
  "vendor/three.module.min.js",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];
const CACHE = 'rest-and-rush-' + VERSION;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(
    ks.filter(k => k.startsWith('rest-and-rush-') && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(key, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
