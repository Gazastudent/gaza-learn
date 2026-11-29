// Service worker بسيط: كاش أول زيارة + كاش الدروس المحمّلة
// بيخلي التطبيق يفتح حتى لو النت انقطع بعد أول زيارة

const APP_CACHE = 'gazalearn-app-v4';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== APP_CACHE && k !== 'gazalearn-lessons').map((k) => caches.delete(k)))).then(() => clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res.ok && new URL(event.request.url).origin === location.origin) {
            const clone = res.clone();
            caches.open(APP_CACHE).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() => {
          // بدون نت والصفحة مش بالكاش: رجّع الصفحة الرئيسية لو موجودة
          if (event.request.mode === 'navigate') {
            return caches.match('./', { ignoreSearch: true });
          }
          return Response.error();
        });
    })
  );
});
