const CACHE='griffling-next-1';
const FILES=['./','index.html','style.css','app.js','matter.js','heads.js','nlp.js','jobs.js','things.js','deep.js','worth.js','looks.js','mix.js','emoji.js','voice.js','archivo.woff2','jost-700.woff2','icons/icon.svg','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('griffling-next-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* answers from the saved copy; the saved copy changes when CACHE does */
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(f=>{if(f.ok&&/\/voice\d\.js$/.test(u.pathname)){const k=f.clone();caches.open(CACHE).then(c=>c.put(e.request,k))}return f})))});
