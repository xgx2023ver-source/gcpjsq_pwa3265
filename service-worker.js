var CACHE_NAME = 'pwa3265-v1';
var FILES_TO_CACHE = [
  './index.html',
  './manifest.json'
];

self.addEventListener('install', function(evt) {
  evt.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(evt) {
  evt.waitUntil(
    caches.keys().then(function(keyList) {
      return Promise.all(keyList.map(function(key) {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(evt) {
  evt.respondWith(
    caches.match(evt.request).then(function(response) {
      return response || fetch(evt.request).then(function(fetchResponse) {
        return caches.open(CACHE_NAME).then(function(cache) {
          if (evt.request.method === 'GET' && fetchResponse.status === 200) {
            cache.put(evt.request, fetchResponse.clone());
          }
          return fetchResponse;
        });
      });
    }).catch(function() {
      return caches.match('./index.html');
    })
  );
});
