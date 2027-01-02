/* takes away the copy that was kept here */
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('griffling-next-')).map(x=>caches.delete(x)))).then(()=>registration.unregister()).then(()=>clients.matchAll({type:'window'})).then(l=>l.forEach(c=>c.navigate(c.url)))));
