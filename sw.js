const CACHE="mezan-shell-v1";
self.addEventListener("install",function(e){ self.skipWaiting(); });
self.addEventListener("activate",function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET") return;
  var url=new URL(req.url);
  if(url.origin!==location.origin) return;
  var isHtml=(req.mode==="navigate")||/\.html$/.test(url.pathname);
  if(isHtml){
    e.respondWith(fetch(req).then(function(r){ var c=r.clone(); caches.open(CACHE).then(function(x){ x.put(req,c); }); return r; }).catch(function(){ return caches.match(req).then(function(m){ return m||caches.match("./index.html"); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(m){ return m||fetch(req).then(function(r){ var c=r.clone(); caches.open(CACHE).then(function(x){ x.put(req,c); }); return r; }); }));
});
