(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='51ff310e4a'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('51ff310e4a'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Keeps the pages for playing on your own on the device, so that they open without a connection. Its scope is solo.html alone
const V='solo-51ff310e4a',FILES=['solo.html',...['quiz.css','size.js','types.css','types-party.css','solo.css','alone.css','league.css','tv.css','bold.css','cut.css','kinds.css','tv.js','screens.js','sounds.js','effects.js','types.js','types-think.js','types-party.js','how.js','library.js','seen.js','been.js','name.js','words.js','league.js','stickers.js','letters.js','pieces.js','cut-ask.js','solo.js','steps.js','alone.js','cut-solo.js','library-all.json','days.json',...['pop','in','right','wrong','drum','song'].map(n=>`snd-${n}.mpga`)].map(f=>`${f}?v=51ff310e4a`)];
addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('solo-')&&k!==V&&k!=='solo-fonts').map(k=>caches.delete(k)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  // The page itself comes from the site, or from the device after three seconds or without a connection
  if(q.mode==='navigate'){e.respondWith((async()=>{const kept=await caches.match('solo.html',{cacheName:V});try{const c=new AbortController(),t=kept&&setTimeout(()=>c.abort(),3000),r=await fetch(q.url,{signal:c.signal});clearTimeout(t);return r}catch{return kept||Response.error()}})());return}
  if(u.origin===location.origin&&u.searchParams.has('v')){e.respondWith(caches.match(q).then(r=>r||fetch(q)));return}
  // The pictures of the questions, and the letters of the site, are kept as they are seen
  if(u.origin===location.origin&&/\/(pictures\/pic-[a-z0-9]+\.svg|type-[\w-]+\.woff2)$/.test(u.pathname)){e.respondWith(caches.open(V).then(async c=>{const r=await c.match(q);if(r)return r;const n=await fetch(q);if(n.ok)c.put(q,n.clone());return n}));return}
  if(/fonts\.g(oogleapis|static)\.com$/.test(u.hostname))e.respondWith(caches.open('solo-fonts').then(async c=>{const r=await c.match(q);if(r)return r;const n=await fetch(q);if(n.ok||n.type==='opaque')c.put(q,n.clone());return n}).catch(()=>Response.error()));
});
