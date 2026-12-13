const prefix='snack:'+self.registration.scope+':',version=prefix+'4'
const files=['./','./index.html','./config.js','./sync.js','./app.js','./style.css','./manifest.webmanifest','./icon.png','./small.png']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.location.href),{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
await self.clients.claim()
})())
self.onfetch=e=>{
if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}
