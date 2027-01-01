// The first thing on every page, where there are two addresses. HERE: this one, OTHER: the other, GO: whether this one sends people there, MOVED: whether the site has moved here, UNTIL: until when somebody who is new here is looked up at the other, in ms
(()=>{
const HERE='@HERE@',OTHER='@OTHER@',GO=@GO@,MOVED=@MOVED@,UNTIL=@UNTIL@,l=location,d=document,h=new URL(HERE),ua=navigator.userAgent;
@MINE@
const stop=()=>{d.documentElement.style.background='#f4f5fb';d.write('<style>@keyframes mv{to{opacity:1}}</style><p role="status" style="margin:40vh 24px 0;font:700 22px/1.4 system-ui,sans-serif;color:#17213b;text-align:center;opacity:0;animation:mv .2s 1s forwards">'+(GO?'Taking you to @OTHERNAME@…':'Opening @NAME@…')+'</p><plaintext style="display:none">')};
const go=u=>{stop();l.replace(u)};
// Without www, and never without https
if((l.host===h.host||l.host==='www.'+h.host)&&l.origin!==h.origin)return go(h.origin+l.pathname+l.search+l.hash);
// 'moved' and 'stay' in an address are from one of these pages to another, and go at once
const word=/[?&](moved|stay)=(\w*)/.exec(l.search)||[],parts=l.search.slice(1).split('&').filter(x=>x&&!/^(moved|stay)(=|$)/.test(x)),ask=p=>p.length?'?'+p.join('&'):'';
if(word[1])history.replaceState(history.state,'',l.pathname+ask(parts)+l.hash);
// What stays here all the same gives people the other address (join.js)
if(GO)window.QUIZ_HOME=OTHER;
// A page inside another, a television's app that can only open the address it was made for, and an icon on a home screen stay where they are. The app for quizzes keeps both addresses from its version 2
let whole=false;try{whole=self===top}catch{}if(!whole||/QUIZTV(?!\/([2-9]|\d\d))|GRIFFLIXTV/.test(ua)||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)return;
let S,L;try{S=sessionStorage;L=localStorage;S.setItem('quiz-stay',word[1]==='stay'?Date.now():S.getItem('quiz-stay')||0)}catch{if(!GO)return}
const resting=word[1]==='stay'||S&&Date.now()-S.getItem('quiz-stay')<6e5,stay=()=>l.replace(l.pathname+ask([...parts,'stay=1'])+l.hash);
const there=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),@WAIT@);try{const r=await fetch(u,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});return r.ok&&(await r.text()).includes(OTHER)}catch{return false}finally{clearTimeout(t)}};
if(GO){
  if(resting||navigator.onLine===false)return;
  // The other address is asked for first, as some networks refuse a name they don't know. What comes after the # goes along, and 'moved' is n when nothing is kept here, or a number that changes with what is
  stop();there(OTHER+'moved.json').then(ok=>{if(!ok)return stay();const o=mine();l.replace(OTHER+l.pathname.replace(/^\/((grifflix\/)?quizzes\/)?/,'').replace(/^\/+/,'')+ask([...parts.filter(x=>!/^new=/.test(x)),'moved='+(some(o)?sum(o):'n')])+l.hash)}).catch(stay);return;
}
if(l.origin!==h.origin){if(MOVED&&/\.workers\.dev$/.test(l.host))go(HERE+l.pathname.slice(1)+l.search+l.hash);return}
let mark=null;try{mark=JSON.parse(L.getItem('quiz-moved'))}catch{}const from=word[1]==='moved'?word[2]:'',tries=+L.getItem('quiz-asked')||0;
if(from==='n'&&!mark)try{L.setItem('quiz-moved',JSON.stringify({at:Date.now(),n:0}));mark=1}catch{return}
if(!resting&&window.crypto?.subtle&&(from&&from!=='n'&&mark?.s!==from||!from&&!mark&&Date.now()<UNTIL&&tries<3&&navigator.onLine!==false&&!/bot|crawl|spider|slurp|preview/i.test(ua))){
  // Whatever the other address has is asked for with a key made now. The private half stays in this tab, and carry.html needs it to open what comes
  stop();(async()=>{
    if(!from&&!await there(OTHER+'carry.html'))return stay();
    const k=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),j=await crypto.subtle.exportKey('jwk',k.privateKey),p=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
    S.setItem('quiz-ask',JSON.stringify({k:j,p,to:l.pathname+ask(parts)+l.hash,at:Date.now(),l:[]}));L.setItem('quiz-asked',tries+1);l.replace(OTHER+'carry.html#give.'+p+'.0');
  })().catch(stay);return;
}
// What somebody is told once, after their things have come: on the home page, and where the camera is turned on
addEventListener('DOMContentLoaded',()=>{try{
  const front=d.getElementById('front'),cams=+L.getItem('quiz-cams');
  if(L.getItem('quiz-news')&&front&&d.getElementById('name')){const e=d.createElement('div');e.setAttribute('role','status');e.style.cssText='position:fixed;z-index:9;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;padding:14px max(20px,5vw) max(14px,env(safe-area-inset-bottom));background:#17122b;color:#fff;font-size:18px;line-height:1.4';e.innerHTML='<span style="flex:1 1 16em"><b>@OTHERNAME@ is now @NAME@.</b> Everything you had on this device is here.</span><button type="button" style="min-height:48px;padding:0 26px;border:0;border-radius:0;background:#ffcb1f;color:#17122b;font:inherit;font-weight:800">OK</button>';e.lastChild.onclick=()=>{L.removeItem('quiz-news');e.remove()};d.body.append(e)}
  if(cams&&Date.now()-cams<12096e5){const say=()=>{for(const e of d.querySelectorAll('#call form,#tbar'))if(!e.previousElementSibling?.matches('.cam-new')){const p=d.createElement('p');p.className='cam-new ntv';p.style.cssText='margin:8px 0;font-size:17px;line-height:1.4';p.textContent='This is a new address, so your browser asks about the camera and microphone once more. Choose Allow.';e.before(p)}};(navigator.permissions?.query?navigator.permissions.query({name:'camera'}):Promise.reject()).then(p=>p.state==='granted'?L.removeItem('quiz-cams'):say(),say)}
}catch{}});
})();
