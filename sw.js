/**
 * Service Worker для проекта «Навигатор по инновационному Китаю» (PRJ-CHINANAV)
 * Регламент: Safe-by-Design Offline-First (ADR-001)
 * Обеспечивает полную автономную работу на глубоких станциях метро Шанхая и объектах CAS без сети.
 * 0 внешних CDN, 0 аналитических трекеров, 0 внешних вызовов.
 */

const CACHE_NAME = 'chinanav-offline-v6.1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './theme.css',
  './app_shell.js',
  './runtime_adapter.js',
  './data_bundle.js',
  './shanghai_metro.html',
  './shanghai_navigator.html',
  './field_journal.html',
  './user_guide.html',
  './ide_engine.js',
  './cross_region_engine.js',
  './field_logger.js',
  './manifest.json',
  './data/shanghai_internship_calibration_matrix-v2.2.json',
  './data/china_macro_regions.json'
];

// Установка Service Worker и предварительное кеширование ядра системы
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Кэшируем локальные ассеты, игнорируя ошибки единичных опциональных путей
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) =>
          fetch(url)
            .then((res) => {
              if (res.ok) return cache.put(url, res);
            })
            .catch(() => {
              // В среде file:// или оффлайн-развертывания единичные пути могут быть недоступны через fetch
            })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// Активация и очистка устаревших кешей
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('chinanav-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Маршруты полевого LAN-сервера, которые НИКОГДА не кэшируются (Network-Only bypass)
const NETWORK_ONLY_EXACT_PATHS = ['/api', '/version.json', '/qr.svg', '/qr.html', '/qr'];

function isNetworkOnlyRequest(requestUrl) {
  try {
    const pathname = new URL(requestUrl).pathname;
    return pathname.startsWith('/api/') || NETWORK_ONLY_EXACT_PATHS.includes(pathname);
  } catch (e) {
    return false;
  }
}

// Стратегия: Network-Only bypass для LAN API/QR + Cache-First с отказоустойчивым оффлайн-фоллбэком
self.addEventListener('fetch', (event) => {
  // Игнорируем не-GET запросы и схемы отличные от http/https
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  // Network-Only bypass: /api/*, /version.json, /qr.svg, /qr.html, /qr не перехватываются и не кэшируются
  if (isNetworkOnlyRequest(event.request.url)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request)
        .then((networkResponse) => {
          // Если ресурс валиден и локален, кешируем его для оффлайна
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Оффлайн фоллбэк для HTML страниц
          if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
            return caches.match('./shanghai_navigator.html') || caches.match('./index.html');
          }
        });
    })
  );
});
