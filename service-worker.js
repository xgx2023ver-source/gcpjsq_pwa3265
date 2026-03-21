var CACHE_NAME='p3261-v1';
var ASSETS=[
  './P3261.html',
  './manifest.json',
  './icon-16.png','./icon-32.png','./icon-72.png','./icon-96.png',
  './icon-128.png','./icon-144.png','./icon-152.png','./icon-180.png',
  './icon-192.png','./icon-384.png','./icon-512.png',
  './favicon-16.png','./favicon-32.png'
];

// 安装：立即缓存所有资源，跳过等待
self.addEventListener('install',function(e){
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(c){return c.addAll(ASSETS)})
    .then(function(){return self.skipWaiting()})
  );
});

// 激活：立即接管所有页面，清除旧缓存
self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(names.filter(function(n){return n!==CACHE_NAME}).map(function(n){return caches.delete(n)}))
    }).then(function(){return self.clients.claim()})
  );
});

// 拦截所有请求：纯缓存优先，离线兜底
self.addEventListener('fetch',function(e){
  // 只处理GET请求
  if(e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request).then(function(cached){
      if(cached)return cached;
      return fetch(e.request).then(function(resp){
        if(resp&&resp.status===200){
          var cl=resp.clone();
          caches.open(CACHE_NAME).then(function(c){c.put(e.request,cl)});
        }
        return resp;
      }).catch(function(){
        // 离线兜底：导航请求返回主页面
        if(e.request.mode==='navigate')return caches.match('./P3261.html');
        return new Response('',{status:503,statusText:'Offline'});
      });
    })
  );
});
