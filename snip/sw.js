addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('snip-')).map(x=>caches.delete(x)))).then(()=>registration.unregister()).then(()=>clients.matchAll()).then(c=>c.forEach(w=>w.navigate(w.url)))));
