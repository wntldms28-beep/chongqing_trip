// Change version when publishing a new app build.
const VERSION = 'v4.1';
const PREFIX = 'cq-pwa-' + new URL(self.registration.scope).pathname + '-';
const CACHE = PREFIX + VERSION;
const url = p => new URL(p, self.registration.scope).href;
const SHELL = url('index.html');
const ASSETS = ['index.html','config.js','sync.js','manifest.webmanifest','icon-192.png','icon-512.png'].map(url);
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith(PREFIX)&&k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const r=event.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)) return;
  if(r.mode==='navigate'){
    // Serve this app's two entry URLs only; use cached shell immediately offline.
    const p=new URL(r.url).pathname;
    if(p!==new URL(self.registration.scope).pathname && p!==new URL(SHELL).pathname) return;
    event.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(SHELL);return hit||fetch(r);})());
  } else if(ASSETS.includes(r.url)){
    event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(r))||fetch(r);})());
  }
});
