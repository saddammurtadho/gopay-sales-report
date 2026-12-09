const CACHE_NAME='gopay-sales-report-v4';
self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll([
    './','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'
  ])));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(event.request);
    if(cached) return cached;
    try{
      const response=await fetch(event.request);
      if(response.ok && new URL(event.request.url).origin===self.location.origin) cache.put(event.request,response.clone());
      return response;
    }catch(error){
      return cached || Response.error();
    }
  })());
});