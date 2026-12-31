// Offline-Kopie: erst Netz, sonst Cache. Jede Datei wird unter ihrer eigenen Adresse gespeichert.
const C='quiz-v10',FILES=['./','index.html','pause.jpg','fernbedienung.html','figuren.js','host.js','quiz-vorlage.xlsx',
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js',
'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r})
  .catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))});
