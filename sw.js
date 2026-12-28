// Hält die Seite für den Fall ohne WLAN vor: erst Netz, sonst Kopie.
self.addEventListener('install',e=>e.waitUntil(caches.open('quiz').then(c=>c.add('./')).then(()=>skipWaiting())));
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open('quiz').then(x=>x.put('./',c))}return r}).catch(()=>caches.match('./')))});
