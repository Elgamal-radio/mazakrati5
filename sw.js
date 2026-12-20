// Installability only. HTML always fetched fresh (no-store), never cached,
// so a newly published version is never hidden by a stale cache.
const CACHE = 'mazakrati5-icons-v1';
const ASSETS = ['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==self.location.origin) return;
  const scope=new URL(self.registration.scope).pathname;
  if(!url.pathname.startsWith(scope)) return;
  const rel=url.pathname.slice(scope.length);
  const isApp=rel===''||rel==='index.html';
  const isAsset=ASSETS.includes(rel);
  if(!isApp&&!isAsset) return;
  if(isApp){e.respondWith(fetch(e.request,{cache:'no-store'}));return;}
  e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return res;}).catch(()=>caches.match(e.request)));
});
