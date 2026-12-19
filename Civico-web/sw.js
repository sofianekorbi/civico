const prefix='civico-'+self.registration.scope+'-',cacheName=prefix+'c77ec84366f8'
const files=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!files.some(file=>new URL(file,self.registration.scope).pathname===url.pathname)||url.origin!==location.origin)return
 e.respondWith(caches.open(cacheName).then(cache=>cache.match(e.request,{ignoreSearch:true})).then(found=>found||fetch(e.request)))
})