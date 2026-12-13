const CACHE="mezan-shell-1797120100";
self.addEventListener("install",function(e){ self.skipWaiting(); });
self.addEventListener("activate",function(e){
  e.waitUntil((async function(){
    var ks=await caches.keys();
    await Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET") return;
  var url=new URL(req.url);
  if(url.origin!==location.origin) return;
  var isHtml=(req.mode==="navigate")||/\.html$/.test(url.pathname)||/\/$/.test(url.pathname);
  var isVersion=/version\.json$/.test(url.pathname);
  if(isHtml||isVersion){
    e.respondWith(fetch(req,{cache:"no-store"}).catch(function(){
      return caches.match(req).then(function(m){ return m||Response.error(); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(m){
    return m||fetch(req).then(function(r){ var c=r.clone(); caches.open(CACHE).then(function(x){ x.put(req,c); }); return r; });
  }));
});



