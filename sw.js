const CACHE_NAME = 'glauco-portfolio-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/images/glauco-guedes.jpg',
  './assets/images/glauco-profile.svg',
  './assets/images/glauco-profile.png',
  './css/main.css',
  './css/components.css',
  './css/dashboard.css',
  './css/games.css',
  './css/responsive.css',
  './js/data.js',
  './js/audio.js',
  './js/fx.js',
  './js/navigation.js',
  './js/notifications.js',
  './js/settings.js',
  './js/search.js',
  './js/dashboard.js',
  './js/profile.js',
  './js/projects.js',
  './js/techlab.js',
  './js/ai-center.js',
  './js/tools.js',
  './js/monitoring.js',
  './js/docs.js',
  './js/tutorial.js',
  './js/app.js',
  './js/games/game-center.js',
  './js/games/doom-datacenter.js',
  './js/games/cs-aim-portfolio.js',
  './js/games/fy-firewall-day.js',
  './js/games/kernel-panic-95.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
    })
  );
});
