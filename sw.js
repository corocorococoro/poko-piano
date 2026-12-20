// Only handle the public app shell inside this registration's scope.
const prefix='poko-piano-shell-'
const cacheName=prefix+'5de2d4684cc6f4'
const base=self.registration.scope
const files=['./','app.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable.png']
const urls=files.map(path=>new URL(path,base).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys()){
  if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET')return
 const key=req.url===new URL('index.html',base).href?base:req.url
 if(!urls.includes(key))return
 e.respondWith((async()=>{
  try{
   const response=await fetch(req)
   if(response.status<500)return response
   return await caches.match(key,{cacheName})||response
  }catch(error){
   const saved=await caches.match(key,{cacheName})
   if(saved)return saved
   throw error
  }
 })())
})
