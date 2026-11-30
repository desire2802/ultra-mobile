const CACHE='ultra-mobile-4.10.0';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const url=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const responses=await Promise.all(FILES.map(p=>fetch(url(p),{cache:'reload'})));
  if(responses.some(r=>!r.ok))throw Error('Incomplete offline cache');
  if(!(await responses[0].clone().text()).includes('V4.10.0'))throw Error('Version mismatch');
  await Promise.all(FILES.map((p,i)=>cache.put(url(p),responses[i])));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('ultra-mobile-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{try{return await fetch(req,{cache:'no-cache'})}catch(e){return (await caches.open(CACHE)).match(url('./index.html')).then(r=>r||Response.error())}})());
  }else if(FILES.some(p=>url(p)===req.url)){
    event.respondWith((async()=> (await (await caches.open(CACHE)).match(req))||fetch(req))());
  }
});
