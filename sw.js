const C="dw-v52-optional-place", F=["./","index.html","legal.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(F.map(p=>new Request(p,{cache:"reload"})));await self.skipWaiting()})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith("dw-")&&k!==C).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==self.location.origin||u.pathname.startsWith("/api/"))return;
  e.respondWith((async()=>{const c=await caches.open(C);try{const r=await fetch(q,{cache:"no-store"});if(r.ok){await c.put(q,r.clone());}return r}catch(err){const hit=await c.match(q);if(hit)return hit;if(q.mode==="navigate"){const shell=await c.match("index.html");if(shell)return shell}throw err}})());
});
