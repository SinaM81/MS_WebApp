/* eslint-disable no-restricted-globals */

const CACHE_NAME = "ms-mate-v1";
const urlsToCache = [
  "/",
  "/static/css/main.css",
  "/static/js/bundle.js",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.ico",
];

// API های که باید کش شوند
const API_CACHE = "ms-mate-api-v1";
const API_ROUTES = [
  "/api/medications",
  "/api/therapy",
  "/api/blogs",
  "/api/exercises",
];

// Install Event
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("کش باز شد");
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== API_CACHE) {
            console.log("حذف کش قدیمی:", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // استراتژی برای API ها
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      caches.open(API_CACHE).then((cache) => {
        return fetch(request)
          .then((response) => {
            // فقط GET های موفق را کش کن
            if (request.method === "GET" && response.status === 200) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => {
            // در صورت آفلاین بودن، از کش استفاده کن
            return cache.match(request);
          });
      })
    );
    return;
  }

  // استراتژی برای سایر منابع
  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        return response;
      }
      return fetch(request).then((response) => {
        // فقط درخواست‌های موفق را کش کن
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }

        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });

        return response;
      });
    })
  );
});

// پیام‌رسانی به کلاینت
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
