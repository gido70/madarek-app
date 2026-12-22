/* Madarek service worker: offline app shell. Bump VERSION on every release. */
const VERSION='madarek-1.10.2';
const SHELL=['./','index.html','admin.html','teacher.html','student.html','legal.html','teachers.html','guide.html','assets/style.css','assets/core.js','assets/admin.js','assets/portal.js','manifest.webmanifest','assets/logo.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;if(new URL(r.url).pathname.endsWith('version.json'))return; // always from network
  // network first, fall back to cache (so updates show up immediately when online)
  e.respondWith(fetch(r).then(res=>{if(res.ok&&new URL(r.url).origin===location.origin){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
