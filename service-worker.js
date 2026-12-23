const CACHE_NAME = "henro-rpg-v4";

const urlsToCache = [
    "./",
    "./title.html",
    "./index.html",
    "./manifest.json",

    "./css/base.css",
    "./css/title.css",
    "./css/map.css",

    "./js/audio.js",
    "./js/game.js",
    "./js/title.js",
    "./js/map.js",

    "./images/icon-180.png",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

self.addEventListener("install", event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});
