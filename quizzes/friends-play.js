(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='4c6811cc84'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('4c6811cc84'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Play with friends on a player's page: the link to send and who has come, who has finished with a question and who hasn't, the scores and what people said after each one,
// the next game with the same people, letting people in and taking them out, and what is said when a game has closed
{
const $=i=>document.getElementById(i),{esc}=QZ,MINE=/^[CJSW][AEIOU][BDGHKLMNPRTVZ][AEIOU][BDGHKLMNPRTVZ]$/,COUNT={5:'five',10:'ten',20:'twenty'};
const and=l=>l.length<2?l.join(''):l.length>4?`${l.slice(0,3).join(', ')} and ${l.length-3} more`:`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`,num=n=>Math.abs(n%1)===.5?`${Math.trunc(n)||''}½`:String(Math.round(n*100)/100);
// p: what the players' page lends: {store,code(),frame(),me(),teams(),joined(),send(o),tell(t),tv,only(),said() this device's answer to the question on the screen,vote() whether it has something to choose,flush(),clock(t),back(e)}
window.quizFriends=p=>{
  if(!MINE.test(p.code()))return null;
  // guest: the name that another tab of this browser is playing under, when this tab is somebody else
  let x=null,guest='',own_='',sent=false,champ=null,going=false,went='',pace=null,fun={n:{}},undo=null;const code=p.code(),key=()=>guest?null:p.store.get('quiz-friends-'+code),link=()=>QZ.home()+'#'+code,site=()=>link().replace(/^https?:\/\//,'').replace(/\/?#.*$/,'');
  // Every tab of the game in this browser answers when another one opens
  try{guest=sessionStorage.getItem('quiz-guest-'+code)||''}catch{}let near=null,found=()=>{};try{near=new BroadcastChannel('quiz-friends-'+code);near.onmessage=e=>{if(e.data.who&&p.joined()&&!guest&&p.me())near.postMessage({in:p.me().n});else if(e.data.in)found(e.data.in)}}catch{}
  const acts=()=>!!x&&(x.host||x.stand)&&!p.tv,tvSays=()=>!!x&&!!(x.host||x.stand)&&p.tv&&p.joined()&&!p.only(),people=()=>p.teams().filter(t=>t.n.trim()),many=n=>`${COUNT[n]||n} ${n===1?'question':'questions'}`,by=()=>x?.by||'Someone',boss=()=>x?.boss||by(),me=()=>p.me()?.id,nameOf=id=>people().find(t=>t.id===id)?.n||'';
  // What there is to choose from comes when it is wanted
  let games_=null;const add=(t,k,u)=>new Promise((y,n)=>{const e=document.createElement(t);e[k]=u+'?v=4c6811cc84';if(t==='link')e.rel='stylesheet';e.onload=y;e.onerror=()=>{e.remove();n()};document.head.append(e)}),games=()=>games_||=add('link','href','friends-pick.css').then(()=>add('script','src','games.js')).then(()=>add('script','src','friends-pick.js')).catch(e=>{games_=null;throw e});
  const game=id=>QZ.gameOf?.(id)?.name||'';setTimeout(()=>games().then(()=>all()).catch(()=>{}),900);
  const NO={off:'Games with friends have just been turned off.',month:'This month’s games have all been played.',today:'Today’s games have all been played. There are more tomorrow.',busy:'Every game is taken just now. Try again in a minute.',yours:'You’ve had all the games there are for you today. There are more tomorrow.',few:'That one needs three of you.'};
  const long=()=>x.mins?`, about ${x.mins} minutes`:'',title=()=>x.t+(/[?!]$/.test(x.t)?' ':', '),words=()=>`${by()} has a game for you: ${title()}${many(x.n)}${long()}. Open the link, type your name and you’re in.`;
  // Hands the link to whatever this device sends things with, or copies it
  async function share(b){
    const t=`${words()}\n${link()}`,say=m=>{const s=$('f-say');if(s)s.textContent=m};sent=true;
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:t});draw();return}catch(e){if(e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(t);say('Copied. Paste it into a message.')}catch{const i=document.createElement('input');i.readOnly=true;i.value=link();i.setAttribute('aria-label','The link');b.after(i);i.focus();i.select();say('Copy this link and send it.')}
  }
  // Everybody has a colour of their own, and a letter, or two where somebody else's name begins the same way
  const COLOURS=[['#2f95ff'],['#ffd23f'],['#c8102e',1],['#35c46f'],['#6d28d9',1],['#ff8a1f'],['#ff9fd0'],['#0b5345',1],['#5fe0ee'],['#7a4320',1],['#c6ec3f'],['#1b2a6b',1]];
  const marks=l=>{
    const plain=t=>[...t.n.replace(/^the /i,'').toUpperCase()].filter(c=>/[\p{L}\p{N}\p{So}]/u.test(c)),o={},had=new Set();
    for(const t of l){const a=plain(t),first=a[0]||'?',w=t.n.replace(/^the /i,'').toUpperCase().split(/\s+/).filter(Boolean),tries=l.some(x=>x!==t&&(plain(x)[0]||'?')===first)?[...(w.length>1?[first+[...w[w.length-1]][0]]:[]),...a.slice(1).map(c=>first+c.toLowerCase()),...Array.from({length:12},(_,i)=>first+(i+2))]:[first];o[t.id]=tries.find(k=>!had.has(k.toLowerCase()))||first;had.add(o[t.id].toLowerCase())}
    return o;
  };
  // The bars of the scores have the colour of the same person's circle
  QZ.tint=n=>{if(!x)return null;const l=people(),t=l.find(x=>x.n===n);if(!t)return null;const [c,light]=COLOURS[(t.c??l.indexOf(t))%12];return[c,light?'#fff':'#1c1420']};
  const dot=t=>{const l=people(),[c,light]=COLOURS[(t.c??Math.max(0,l.findIndex(x=>x.id===t.id)))%12],m=marks(l)[t.id]||'?';return`<b aria-hidden="true" class="${[...m].length>1?'two':''}" style="--c:${c};--i:${light?'#fff':'#1c1420'}">${esc(m)}</b>`};
  const chip=t=>`<li class="${champ?.win.includes(t.n)?'champ':''}">${dot(t)}<span>${esc(t.n)}${t.id===me()?' (you)':''}${t.u&&x?.up?` <small>+${x.up[t.u-1]}<i class="vh"> to begin with</i></small>`:''}</span>${x.host&&t.id!==me()&&!p.tv?`<button type="button" data-f="out" data-id="${esc(t.id)}" aria-label="Remove ${esc(t.n)}">×</button>`:''}</li>`;

  // ---- A line at the top for a few seconds, with one button or none
  function toast(t,b,ms=5000){
    let e=$('f-toast');if(!e){e=document.createElement('div');e.id='f-toast';document.body.append(e)}
    const d=document.createElement('p');d.innerHTML=`<span>${esc(t)}</span>${b?`<button type="button">${esc(b.t)}</button>${b.no?`<button type="button" class="f-not">${esc(b.no)}</button>`:''}`:''}`;e.append(d);while(e.children.length>2)e.firstChild.remove();
    if(b){const [y,n]=d.querySelectorAll('button');y.onclick=()=>{d.remove();b.go()};if(n)n.onclick=()=>{d.remove();b.not?.()}}p.tell(t);setTimeout(()=>d.remove(),b?.ms||(b?9000:ms));return d;
  }
  // Takes somebody out at once, locks the game so that they can't come in again as somebody new, and offers to put it right
  function remove(t){p.send({door:{out:[t.id],lock:true}});undo=t.n;setTimeout(()=>{if(undo===t.n)undo=null},4000)}
  function undone(){const o=undo&&x.door?.out?.find(o=>o.n===undo);if(!o)return;const n=undo;undo=null;toast(`${n} is out, and the game is locked`,{t:'Undo',go:()=>p.send({door:{back:o.id}})})}
  function news(g){
    if(g.say)toast(g.say);if(g.count){const p_=pace?.p,no=()=>p.send({friends:{hold:p_,no:1}});$('f-toast')?.replaceChildren();toast(`${g.count.n} asks: does “${g.count.t}” count?`,{t:'Yes, count it',go:()=>p.send({friends:{right:g.count.k,p:p_}}),no:'No',not:no,ms:19000})}if(g.more)toast(`${g.more} wants more time to answer`,{t:'Give plenty',go:()=>slow(true)});if(!g.came)return;QZ.fx?.('pop');if(!x||x.phase==='wait'||p.frame()?.k==='hold')return p.tell(`${g.came} is in`);
    const t={id:g.id,n:g.came};toast(`${g.came} has joined`,x.host&&!p.tv?{t:'Remove',go:()=>remove(t)}:null);
  }

  // ---- Letting people in: the ones who are asking, whether they have to, and the ones who were taken out
  const asks=d=>d.asks.map(a=>`<li><p><b>${esc(a.n)}</b> would like to come ${a.out?'back':'in'}.${a.near?`<small>On the same internet connection as ${esc(a.near)}</small>`:''}</p><button type="button" class="solid" data-f="let" data-id="${esc(a.id)}" aria-label="Let ${esc(a.n)} in">Let in</button><button type="button" data-f="no" data-id="${esc(a.id)}" aria-label="Say no to ${esc(a.n)}">No</button></li>`).join('');
  const asking=d=>d.asks.length?`<ul class="f-asks">${asks(d)}</ul>${d.full?'<p class="f-note">All twelve screens are in use, so nobody else can come in yet.</p>':''}`:'';
  const lock=d=>`<div class="f-lock"><p>${d.on?'<b>The game is locked.</b> New people have to ask you.':'Anyone with the link can come in, now or later.'}</p><button type="button" class="f-lite" data-f="lock">${d.on?'Unlock it':'Lock the game'}</button></div>`;
  const removed=d=>d.out.length&&x.host?`<ul class="f-gone">${d.out.map(o=>`<li><p>${esc(o.n)} was taken out</p><button type="button" class="f-lite" data-f="back" data-id="${esc(o.id)}" aria-label="Let ${esc(o.n)} back">Let them back</button></li>`).join('')}</ul>`:'';
  // While the game is on, people asking are in a line at the top
  function knock(){
    const d=acts()&&p.joined()&&x.door,s=d?d.asks.map(a=>a.id).join():'';if(d&&s!==went){const n=d.asks.filter(a=>!went.split(',').includes(a.id));went=s;if(n.length){p.tell(`${n[0].n} would like to come in`);QZ.fx?.('pop')}}
    let e=$('f-knock');const h=d&&!document.querySelector('#root .f-door')&&!list?.open?asking(d):'';if(!h){e?.remove();return}if(!e){e=document.createElement('div');e.id='f-knock';document.body.append(e)}if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}
  }

  // ---- Time to answer: usual or plenty, which this device remembers for the games that it starts
  function slow(on){p.store.set('quiz-friends-last',{...last(),slow:on});p.send({friends:{slow:on}})}
  const time=can=>!x.had?'':can?`<div class="f-time" role="group" aria-label="Time to answer"><button type="button" data-f="usual" aria-pressed="${!x.slow}">Usual time</button><button type="button" data-f="slow" aria-pressed="${!!x.slow}">Plenty of time</button></div>`:x.slow?'<p class="f-note">There’s plenty of time to answer.</p>':x.had?`<button type="button" class="f-text" data-f="more" ${asked?'disabled':''}>${asked?`${esc(boss())} has been asked`:'Ask for more time to answer'}</button>`:'';let asked=false;
  // Another game to suggest when these people have had most of what is in this one: the first that has enough they haven't had
  const used=(q,n)=>x.fresh?.[q]!==undefined&&x.fresh[q]<n;
  const other=n=>QZ.GAMES?.quizzes.find(g=>g.id!==x.quiz&&!used(g.id,n)&&!(g.least>people().length))?.id;
  const spent=(q,n,k)=>{if(!used(q,n))return'';const c=x.fresh[q],o=other(n);return`<div class="f-used"><p>${people().length>1?'Between you, you’ve':'You’ve'} had all ${c?`but ${c===1?'one':c} `:''}of these. ${c?`The other ${n-c===1?'one':n-c} would be old ones again`:'You’d get old ones again'}, from longest ago.</p>${o&&game(o)?`<button type="button" class="f-lite" data-f="${k}" data-q="${esc(o)}">Play ${esc(game(o))} instead</button>`:''}</div>`};
  const room=()=>x.left===undefined||x.left>3?'':x.left<1?'This is probably the last game for today. There are more tomorrow.':`There’s room for about ${x.left===1?'one more game':`${x.left===2?'two':'three'} more games`} today.`;
  // Who won when the same people last played, from what this device remembers
  const PAST='quiz-friends-past',past=()=>{const l=p.store.get(PAST);return Array.isArray(l)?l.filter(o=>o&&Array.isArray(o.names)&&Array.isArray(o.win)):[]};
  function reigning(){
    const here=people().map(t=>t.n.toLowerCase()),o=past().filter(o=>o.id!==code+x?.k).reverse().find(o=>o.names.filter(n=>here.includes(String(n).toLowerCase())).length>1&&o.names.length>1),win=o?.win.filter(n=>here.includes(String(n).toLowerCase()));
    if(!win?.length||here.length<2)return null;const day=t=>Math.floor((t-new Date().getTimezoneOffset()*6e4)/864e5),d=day(Date.now())-day(+o.at),when=d<1?'last time':d<2?'yesterday':d<7?`on ${new Date(+o.at).toLocaleDateString('en-GB',{weekday:'long'})}`:d<14?'last week':'last time';return{win:people().filter(t=>win.some(n=>n.toLowerCase()===t.n.toLowerCase())).map(t=>t.n),when};
  }
  function record(f){const l=(f.rows||[]).filter(r=>r.n),id=code+x.k,win=l.filter(r=>+r.s>0&&+r.s===+l[0].s).map(r=>r.n);if(l.length<2||!win.length)return;const old=past();if(old.some(o=>o.id===id))return;p.store.set(PAST,[...old,{id,at:Date.now(),names:l.map(r=>r.n),win}].slice(-20))}
  const crown=()=>champ?`<p class="f-champ">${esc(and(champ.win))} won ${champ.when}. Who will it be this time?</p>`:'';

  // ---- The waiting page
  // What a television says under how to join
  const note=()=>x?`${many(x.n)[0].toUpperCase()+many(x.n).slice(1)}${long()}. ${boss()&&boss()!=='Someone'?`${boss()} starts it.`:'Whoever comes in first starts it, on their phone.'}`:'';
  function draw(){
    {const e=p.tv&&document.querySelector('#hold.joining .j-note');if(e&&e.textContent!==note())e.textContent=note()}
    const s=document.querySelector('#root #hold .say');if(!s||!x||!p.joined()&&!p.tv)return;const l=people(),alone=l.filter(t=>t.id!==me()).length<1,can=acts(),few=x.least&&l.length<x.least,short=x.needs&&l.length<x.needs?x.needs-l.length:0,h1=s.querySelector('h1'),sub=s.querySelector('.sub');
    const near=!!x.telly||!!p.roomed?.();champ=reigning();$('hold').classList.toggle('f-can',can);h1.textContent=p.tv?x.t:can?alone?near?'You’re the first in':'Now send the link':'They’re coming in':'You’re in!';sub.textContent=p.tv?`${many(x.n)[0].toUpperCase()+many(x.n).slice(1)}${long()}. ${boss()} starts it.`:`${title()}${many(x.n)}${long()}.${can?'':` ${boss()} starts it.`}`;
    const h=`${can?`<div class="f-do"><button type="button" class="${alone&&!near?'solid':'f-lite'}" data-f="send">${near?'Send the link to someone else':alone&&!sent?'Send this to your friends':'Send the link again'}</button>${l.length&&!short?`<button type="button" class="${alone?'f-lite':'solid'}" data-f="start" ${going?'disabled':''}>${going?'Starting…':alone?'Start on your own':'Start'}</button>`:''}</div><p id="f-say" role="status"></p>${near?'':'<button type="button" class="f-text" data-f="telly">Show it on a television</button>'}${near&&alone?'<p class="f-note">The others point a phone at the square on the television.</p>':x.stand&&!x.telly?`<p class="f-note">${esc(by())} isn’t here, so you can start it.</p>`:short?`<p class="f-note">This one needs three of you. ${short===1?'One more':'Two more'}, and you can start.</p>`:few&&!alone?`<p class="f-note">This one is best with ${x.least===3?'three':x.least} or more.</p>`:''}${spent(x.quiz,x.n,'instead')}`:tvSays()?`<div class="f-do"><button type="button" class="solid" data-f="start" ${going||short?'disabled':''}>${going?'Starting…':alone?'Start on your own':'Start'}</button></div>${short?`<p class="f-note">This one needs three of you. ${short===1?'One more':'Two more'}, and you can start.</p>`:''}`:''}${crown()}${l.length?`<div class="meet">${can?'':`<h2>${l.length} here</h2>`}<ul>${l.map(chip).join('')}</ul></div>`:''}${p.tv||!p.joined()?'':time(can)}${p.joined()&&x.up&&!p.only()?`<button type="button" class="f-text" data-f="self">${can?'A head start, or a child playing?':'I’d like a head start, or I’m a child'}</button>`:''}${can&&x.room!==undefined&&l.length>2?`<div class="f-time" role="group" aria-label="Where you all are"><button type="button" data-f="near" aria-pressed="${x.room}">All in one room</button><button type="button" data-f="far" aria-pressed="${!x.room}">In different places</button></div>`:''}${can&&room()?`<p class="f-note">${room()}</p>`:''}<p class="f-code">${p.tv?'On a phone, open':can?'Or they open':'Anybody else opens'} <b>${esc(site())}</b> and ${p.tv||can?'type':'types'} the code <b class="f-word">${code}</b></p>${can?'<button type="button" class="f-text" data-f="swap">Play a different game</button>':''}`;
    let d=s.querySelector('.f-wait');if(!d){d=document.createElement('div');d.className='f-wait';s.append(d)}
    if(d.dataset.h!==h){const at=d.contains(document.activeElement)?document.activeElement.dataset.f:'',said=$('f-say')?.textContent||'';d.dataset.h=h;d.innerHTML=h;if($('f-say'))$('f-say').textContent=said;if(at)d.querySelector(`[data-f="${at}"]`)?.focus()}
    // Who may come in later is there once somebody else has come
    let k=s.querySelector('.f-door');const door=can&&x.door&&(!alone||x.door.on||x.door.asks.length||x.door.out.length)?asking(x.door)+lock(x.door)+removed(x.door):'';if(!door){k?.remove();return}if(!k){k=document.createElement('div');k.className='f-door';d.after(k)}if(k.dataset.h!==door){k.dataset.h=door;k.innerHTML=door}
  }

  // ---- Under every question: everyone who is playing, who has finished, and what to do about it. After its answer: the scores, what people said, and Next
  const mode=f=>!f||!p.joined()?'':f.k==='title'&&f.next!==undefined?'go':f.k==='q'?f.ans?'told':'ask':'';
  const FACE=QZ.REACT?.[1]?.svg||'';
  // A button to laugh at what somebody said, with how many have
  const ha=(k,who,t)=>{const n=fun.n?.[k]||0,own=who.includes(p.me()?.n),done=mineFun.has(k);return own||p.only()?n?`<span class="f-ha">${FACE}<i>${n}</i></span>`:'':`<button type="button" class="f-ha" data-f="ha" data-k="${k}" aria-pressed="${done}" aria-label="Laugh at ${esc(t)}, ${esc(and(who))}${n?`: ${n} so far`:''}">${FACE}<i>${n||''}</i></button>`};
  let mineFun=new Set(),pressed=-1,nudged=-1,rung=-1,place=-1,joining=-1,ended='',woke=-1,laughed=false;
  // The answer is still coming up a piece at a time, or everything about it can be shown
  const hush=()=>!!$('play')?.classList.contains('unfolds'),left=()=>pace?.end?Math.max(0,Math.ceil((pace.end-Date.now()-(QZ.skew||0))/1000)):0;
  // Whether more than half of the time to answer has gone
  const half=()=>!!pace?.len&&left()<pace.len/2;let halved=-1;
  // The moment before the answer comes up, when nothing gives it away
  let later=0;
  const waits=f=>{if(!f.beat)return false;const ms=pace?.p===f.next?(pace.from||0)-Date.now()-(QZ.skew||0):900;if(ms<150)return false;clearTimeout(later);later=setTimeout(bar,Math.min(ms,3000));return true};
  // How the time to answer stands: 3 is plenty, 2 is some, 1 is a little and 0 hardly any
  const stands=()=>{const n=left();return n>30?3:n>15?2:n>6?1:0};let stood=-1;
  const leftSay=f=>pace?.hold?'':`${f?.fin?'The winner':'Next question'} in ${left()}`;
  setInterval(()=>{const e=document.querySelector('#f-bar .f-left');if(e){const t=leftSay(p.frame());if(e.textContent!==t)e.textContent=t}const ask=mode(p.frame())==='ask';document.body.classList.toggle('f-slow',!!x?.slow);document.body.classList.toggle('f-soon',ask&&left()<=15);if(ask&&pace&&(halved!==pace.p&&half()||stood!==stands())){if(half())halved=pace.p;stood=stands();bar()}},250);
  // Somebody the others have stopped waiting for has only to touch the screen
  const here=()=>{if(pace?.off?.includes(me())&&woke!==pace.p&&!p.only()){woke=pace.p;p.send({friends:{here:1}})}};document.addEventListener('pointerdown',here,true);document.addEventListener('keydown',here,true);
  function bar(){
    const e=$('f-bar'),f=p.frame(),m=mode(f);if(!e||!m||!x)return;const now=pace||{},at=now.p??f.next;if(at!==place){place=at;fun={n:{}};mineFun=new Set();joining=-1}
    if(m==='told'&&(hush()||waits(f))){e.dataset.h=e.innerHTML='';e.className='';return}if(m==='ask'&&(f.times||1)>1&&ended!==f.rid+f.times){const n=ended;ended=f.rid+f.times;const w=f.times>2?'triple points':'double points';if(n!==ended&&innerHeight>=700)toast(f.fin?`The last one, for ${w}`:`From here on, ${w}`)}
    const got=new Map((f.score||[]).map(s=>[s[0],s])),l=people().filter(t=>got.has(t.id)||m==='ask'||m==='go').sort((a,b)=>(got.get(b.id)?.[2]||0)-(got.get(a.id)?.[2]||0)),best=fun.best||[],plus=id=>best.includes(id)?fun.pt||1:0,sum=id=>(got.get(id)?.[2]||0)+plus(id),top=Math.max(0,...l.map(t=>sum(t.id))),wait=now.wait||[],inn=now.in||[],off=now.off||[],mine=me(),own=!!mine&&!p.only();
    const table=m==='go'||m==='told'&&f.fin?'':`<ul class="f-tab ${l.length>4?'few':''} ${l.length>4&&l.length<7?'five':''}" style="--n:${Math.min(6,l.length)}">${l.map(t=>{const s=sum(t.id),d=(got.get(t.id)?.[3]||0)+plus(t.id),is=m==='ask'?inn.includes(t.id)?'in':wait.includes(t.id)?'wait':'away':off.includes(t.id)?'away':'';return`<li class="${is} ${t.id===mine?'me':''} ${top&&s===top?'top':''} ${m==='told'&&d&&((num(s)+num(d)).length>2||l.length===4)?'f-both':''}">${dot(t)}<span>${esc(t.id===mine?'You':t.n)}</span>${m==='told'?`<em>${num(s)}</em>${d?`<u class="${d>9||d%1?'f-wide':''}">+${num(d)}</u>`:''}`:`<small>${is==='in'?'In':is==='wait'?'<i></i><i></i><i></i><span class="vh">not yet</span>':'Away'}</small>`}</li>`}).join('')}</ul>`;
    document.body.classList.toggle('f-busy',m==='ask'&&own&&!inn.includes(mine));if(m==='told')document.querySelector('#play .q')?.classList.add('f-out');let line='',b='';
    if(m==='ask'){
      const others=wait.filter(id=>id!==mine),has=own&&!!p.said();
      if(spell&&spell.q===f.i&&own&&f.phase!=='vote'){line=`Shall we spell it “${spell.to}”?`;b='<button type="button" class="solid" data-f="spell" data-k="1">Yes</button><button type="button" class="f-lite" data-f="spell" data-k="0">No, leave it</button>'}
      else if(own&&off.includes(mine)&&!has)line='The game goes on while you’re away. Press anything, and it waits for you again.';
      else if(own&&!inn.includes(mine)){if(has)b=`<button type="button" class="solid" data-f="done">Done</button>`;line=!others.length&&inn.length?has?'Press Done when you’ve finished.':`The others have finished.${x.slow&&stands()>2?' Take your time.':stands()>1?' There’s still time.':''}`:'';if(!has&&f.y==='bluff'&&f.phase!=='vote'&&x.more){b='<button type="button" class="f-lite" data-f="lend">Give me one</button>';line=line||'Nothing comes to mind? One of ours earns half.'}}
      else if(others.length&&inn.length){line=`Waiting for ${and(others.map(nameOf))}`;if(own&&inn.includes(mine)&&others.length<4&&!x.slow&&half())b=`<button type="button" class="f-lite" data-f="nudge" ${nudged===now.p?'disabled':''}>${nudged===now.p?'Asked':'Ask if they’re there'}</button>`}
      else if(inn.length&&!wait.length){if(inn.length>1&&rung!==now.p){rung=now.p;QZ.fx?.('chord')}line=now.on?`Everyone’s in.${own&&['choice','truth','odd','pics','likely','rather','bluff','would'].includes(f.y||'choice')?' You can still change yours.':''}`:'Everyone’s in'}
    }else{
      const need=Math.max(0,(now.need||1)-(now.n||0)),mineNext=pressed===at;if(own)b=`<button type="button" class="solid" data-f="next" ${mineNext?'disabled':''}>${m==='go'?mineNext?'Ready':'I’m ready':mineNext&&need?`${need} more to go`:f.fin?'Who won?':'Next'}</button>`;
      if(now.hold)line=acts()?'The game waits while you decide.':`${now.hold} is deciding whether an answer counts.`;else if(now.n&&!mineNext)line=`${now.n} ${m==='go'?now.n===1?'is ready':'are ready':now.n===1?'has pressed Next':'have pressed Next'}`;
    }
    // What can be done with what people wrote, until it has been done once
    const lines=m==='told'&&own&&(f.y==='bluff'?(f.r?.l||[]).filter(o=>!o.yes&&o.n.length):f.y==='poll'||f.y==='would'?f.r?.l||[]:f.said?.map(([,n,t])=>({n,t}))||[]),star=(m==='told'&&fun.best?(f.r?.l&&['bluff','poll','would'].includes(f.y)?f.r.l.filter(o=>!o.yes):(f.said||[]).map(([,n,t])=>({n,t}))).filter(tops):[]),reads=f.read&&m==='told'&&!f.fin&&(star.length||f.r?.l&&['bluff','poll','would'].includes(f.y))?f.read===p.me()?.n?star.length?'Read the best one out loud':'Read them out loud to everybody':star.length?`${esc(f.read)} reads the best one out loud`:`${esc(f.read)} reads them out loud`:'',tip=!lines?'':joining>=0?`Now press the one that means the same as “${esc(f.r.l[joining]?.t)}”.`:joins(f)&&lines.length>1?'Two that mean the same? Press one, then the other.':!laughed&&people().length>2&&lines.some(o=>!o.n.includes(p.me()?.n))?`Funny? Press ${FACE} Most laughs: ${f.times||1} ${f.times>1?'points':'point'}.`:mends(f)&&lines.length&&!mended?'Does one of them count as right? Press it.':'',best_=star.length&&reads&&(p.tv||innerWidth<=700)?`<b>${f.read===p.me()?.n?'Read out':`${esc(f.read)} reads out`}:</b> “${esc(star[0].t)}”`:star.length?`${reads?`<b>${reads}:</b> `:'<b>Funniest so far:</b> '}${esc(and(star.slice(0,star.length>1&&star[0].t.length+star[1].t.length<36?2:1).map(o=>`“${o.t}”`)))}`:reads?`<b>${reads}.</b>`:'';
    const isMe=n=>n.includes(p.me()?.n),claims=(k,n)=>own&&!acts()&&x.more&&isMe(n)&&claimed!==f.rid+f.i&&['','clues','vowels','first','jumble'].includes(f.y||'');
    const said=m==='told'&&f.said?.length?`<div class="f-said"><h3>Also said</h3><ul>${[...f.said].sort((a,b)=>isMe(b[1])-isMe(a[1])).map(([k,n,t])=>`<li class="${isMe(n)?'f-me':''} ${claims(k,n)?'f-ask':''}" ${mends(f)?`data-f="right" data-k="${k}" tabindex="0" role="button" aria-label="${esc(t)}, ${esc(and(n))}: count it as right too"`:''}><q>${esc(t)}</q><span>${esc(and(n))}</span>${claims(k,n)?'<button type="button" class="f-lite" data-f="mine">Count mine?</button>':''}<div class="f-hold">${ha(k,n,t)}${tops({n})?'<b class="f-pt"><span class="vh">Best line</span></b>':''}</div></li>`).join('')}</ul></div>`:'';
    const h=`${best_?`<p class="f-star ${star.length?'has':''} ${reads?'':'f-only-best'}" role="status">${best_}</p>`:''}${tip?`<p class="f-tip" role="status">${tip}</p>`:''}${said}${table}${line||b||m==='ask'?`<div class="f-row"><p role="status">${esc(line)}</p>${m==='told'&&now.end?`<em class="f-left" aria-hidden="true">${leftSay(f)}</em>`:''}${b}</div>`:''}`;e.className=m+(f.phase==='vote'&&!f.ans?' vote':'')+(m==='ask'&&(['order','pairs','sort','list','jumble'].includes(f.y)||f.m&&!f.y&&!f.o)?' slim':'')+(m==='ask'&&(f.m||f.y==='pics')?f.m&&f.y==='pics'?' seen four':' seen':'')+(line||b?'':' idle');document.body.classList.toggle('f-mine',m==='told'&&(f.said||[]).some(s=>s[1].includes(p.me()?.n)));
    if(e.dataset.h!==h){afresh();const a=e.contains(document.activeElement)?document.activeElement.dataset.f+'|'+(document.activeElement.dataset.k||''):'',was=e.dataset.h;e.dataset.h=h;e.innerHTML=h;if(a){const [k,n]=a.split('|');(e.querySelector(`[data-f="${k}"]${n?`[data-k="${n}"]`:''}:not(:disabled)`)||(p.tv?e.querySelector('button:not(:disabled)'):null))?.focus({preventScroll:true})}if(!was)e.classList.add('fresh')}
    if(m==='told'&&['bluff','poll','would'].includes(f.y)){faces(f);fit()}if(m==='told'){tight();whole()}
  }
  // Where everything that was said is on the screen itself, so are the buttons to laugh at it
  function faces(f){
    // On a phone what there is to know about the answer stands with the truth, or after everything that was said
    const l=document.querySelector('#root :is(.y-lies,.y-bars)'),yes=l?.querySelector('.y-yes');if(l&&f.ans.n&&!l.querySelector('.f-n')){const e=document.createElement(yes?'p':'li');e.className='f-n';e.textContent=f.ans.n;(yes||l).append(e)}
    document.querySelectorAll('#root :is(.y-lies,.y-bars)>li').forEach((li,j)=>{const k=li.dataset.u===undefined?j:+li.dataset.u,o=li.matches('.y-hush')?null:f.r?.l?.[k];if(!o||o.yes||!o.n.length)return;const h=ha(k,o.n,o.t)+(tops(o)?`<b class="f-pt"><span class="vh">Best line</span></b>`:'');let e=li.querySelector('.f-hold');if(!e){e=document.createElement('div');e.className='f-hold';li.append(e)}if(e.dataset.h!==h){const at=e.contains(document.activeElement);e.dataset.h=h;e.innerHTML=h;if(at)e.querySelector('button')?.focus({preventScroll:true})}
    li.classList.toggle('f-top',tops(o));li.classList.toggle('f-me',o.n.includes(p.me()?.n));
    if(mends(f)&&f.y==='bluff'&&li.dataset.f!=='right'){li.dataset.f='right';li.dataset.k=k;li.tabIndex=0;li.setAttribute('role','button');li.setAttribute('aria-label',`${o.t}: count it as right too`)}
    if(joins(f)){li.classList.toggle('f-on',joining===k);if(li.dataset.f!=='join'){li.dataset.f='join';li.dataset.k=k;li.tabIndex=0;li.setAttribute('role','button');li.setAttribute('aria-label',`${o.t}: count it with another`)}}
  })}
  // The largest letters that show all that was written, in one to four columns, and never smaller than can be read from where people sit. When that isn't enough the words run on in one line each,
  // then a television leaves out the ones that fooled nobody and says how many, and any other screen scrolls. The truth, one's own and the ones that fooled somebody come first
  let fitted='',came_='',watched=null;const sizes=window.ResizeObserver?new ResizeObserver(()=>rests(()=>{fit();tight();whole()})):null,watch=q=>{if(watched!==q&&sizes){sizes.disconnect();sizes.observe(watched=q);sizes.observe($('sheet'));marked?.disconnect();marked?.observe(q,{attributes:true,attributeFilter:['class']})}};
  // The page marks a question that doesn't fit after it has been drawn, and then it stands at the top of its place. whole() doesn't change those marks
  const marked=window.MutationObserver?new MutationObserver(()=>rests(()=>{fit();whole()})):null;
  // Each of these can set off the other. Marks and sizes that come up a third time would go round for ever: then all stays as it is, until there is something new to show or the window changes
  let been=new Map(),now_='';const afresh=()=>{been.clear();now_=''},rests=work=>{if(been.get('')||hush())return;work();const e=[$('stage')?.className,document.querySelector('#root .q')?.className,document.querySelector('#f-bar .f-said ul')?.style.maxHeight].join('|');if(e===now_)return;now_=e;const n=(been.get(e)||0)+1;been.set(e,n);if(n>2)been.set('',1)};
  // Nothing is measured again while the words, the room and the heights that came out of it are the same. The question and the lines can still change their height after that, as the page sets its own sizes a moment later
  function fit(){
    const l=document.querySelector('#root .y-lies'),kb=l?.closest('.kpart');if(!kb||hush())return;const came=()=>[kb.closest('.q').querySelector('h2')?.offsetHeight,kb.clientHeight,l.offsetHeight].join();if(came()!==came_)fitted='';fit_(l,kb);came_=came();
  }
  function fit_(l,kb){
    const q=kb.closest('.q'),li=[...l.children].filter(e=>!e.matches('.y-hush,.f-n,.f-rest')),B=document.body.classList.contains('f-big'),id=[q.clientWidth,q.clientHeight,innerWidth,li.map(e=>e.textContent).join().length,B].join();if(id===fitted&&l.style.getPropertyValue('--fs'))return;fitted=id;watch(q);
    const tv=p.tv,phone=innerWidth<=700,least=(tv?28:phone?17:20)*(B?1.2:1),low=least,most=Math.max(least,Math.min(tv?44:34,innerWidth*.045)),put=(c,s)=>{l.style.setProperty('--fc',c);l.style.setProperty('--fs',Math.round(s)+'px')},kf=l.closest('.kf'),s=$('stage'),in_=()=>kb.scrollHeight<=kb.clientHeight+2&&kf.offsetHeight<=kb.clientHeight+2;
    // What is in the middle of its place sticks out at both ends of it, and only the lower one counts as something to scroll to
    s.classList.remove(...GIVEN);
    q.classList.add('f-lies');q.classList.remove('f-dense','f-more','f-curt');l.querySelector('.f-rest')?.remove();
    for(const e of li){e.classList.remove('f-gone');e.classList.toggle('f-did',!!e.querySelector('em'));e.classList.toggle('f-wide',phone&&(!!e.querySelector('em')||e.querySelector('b').textContent.length>15))}
    const find=least=>{const W=kb.clientWidth,wide=tv?210:230;let best=null;for(const c of phone?[2]:[1,2,3,4].filter(c=>W/c>=wide))for(let s=most;s>=least;s-=Math.max(1,(most-least)/9)){put(c,s);if(in_()){if(!best||s>best[1]+1.5)best=[c,s];break}}if(best)put(...best);return!!best};
    if(tv)q.classList.add('f-dense');if(find(least))return void(kb.scrollTop=0);
    // On a television the note about the answer gives way before anybody's line does
    if(tv){s.classList.add('f-bare');if(find(least))return void(kb.scrollTop=0)}
    if(phone){
      // What there is to know goes under the lines when one's own would be out of sight below it
      put(2,least);q.classList.add('f-more');kb.scrollTop=0;const own=l.querySelector('.f-me:not(.y-yes)'),n=l.querySelector('.y-yes>.f-n');if(own&&n&&own.getBoundingClientRect().bottom>kb.getBoundingClientRect().bottom-4){const e=document.createElement('li');e.className='f-n';e.textContent=n.textContent;n.remove();l.append(e)}
      // And who found it and who was fooled is said in one line each, when that isn't enough
      if(own&&stands_(own).bottom>stands_(kb).bottom-4)q.classList.add('f-curt');return;
    }
    q.classList.add('f-dense');if(!find(low)){
      if(!tv){put(Math.max(1,Math.min(4,Math.floor(kb.clientWidth/250))),low);q.classList.add('f-more')}
      else{
        const n=[...li].reverse(),can=[...n.filter(e=>!e.matches('.f-did,.f-me,.f-top,.y-yes')),...n.filter(e=>e.matches('.f-did')&&!e.matches('.f-top,.f-me,.y-yes')),...n.filter(e=>e.matches('.f-top:not(.f-me)'))],r=document.createElement('li');r.className='f-rest';
        const cut=c=>{put(c,low);r.remove();for(const e of can)e.classList.remove('f-gone');let k=0;for(const e of can){if(in_())break;e.classList.add('f-gone');r.innerHTML=`<b>And ${++k} more</b>`;l.append(r)}
          for(const e of [...can].reverse().filter(e=>e.matches('.f-gone'))){e.classList.remove('f-gone');if(in_())r.innerHTML=`<b>And ${--k} more</b>`;else e.classList.add('f-gone')}if(!k)r.remove();return k},best=()=>[2,3].map(c=>[cut(c),in_()?0:1,c]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0];cut(best()[2]);if(!in_()){s.classList.add('f-still');cut(best()[2])}if(!in_()){q.classList.add('f-curt');cut(best()[2])}
      }
    }
    kb.scrollTop=0;
  }
  // What was said takes the room there is, and the scores and Next stay in sight under it
  // The question ends where the note begins, and the note has its own margin
  const EDGE=()=>0;
  // Where something stands, from its top to its foot, whatever moves it for a moment as it comes in
  const stands_=e=>{let y=0;for(let n=e;n;n=n.offsetParent)y+=n.offsetTop;return{top:y,bottom:y+e.offsetHeight}};
  function tight(){
    const l=document.querySelector('#f-bar .f-said ul'),s=$('sheet'),q=document.querySelector('#root .q');if(!l)return;if(q)watch(q);l.style.maxHeight='';const least=Math.max(48,(l.querySelector('.f-me')?.offsetHeight||0)+(l.children.length>1&&!p.tv?20:2)),low=over=>{if(over>1)l.style.maxHeight=Math.max(least,l.offsetHeight-over)+'px'};
    low(s.scrollHeight-s.clientHeight);if(!q)return;const k=q.querySelector('.kpart'),h=q.querySelector('h2'),a=document.querySelector('#stage>.ans.on');if(innerWidth<=700)low(Math.max(q.scrollHeight-q.clientHeight,k?k.scrollHeight-k.clientHeight:0));
    // On a television nobody can scroll, so there are only whole lines
    const lines=()=>{if(!p.tv||l.scrollHeight<=l.offsetHeight+1)return;const top=stands_(l).top;let m=least;for(const c of l.children){const b=stands_(c).bottom-top;if(c.offsetHeight&&b<=l.offsetHeight+1)m=Math.max(m,b)}l.style.maxHeight=m+'px'};
    // A question in the middle of its place sticks out at both ends of it
    if(!k&&h)for(let i=0;i<3;i++){const r=stands_(h),b=stands_(q),out=Math.max(b.top-r.top,r.bottom-Math.min(b.bottom,a?.offsetHeight?stands_(a).top-EDGE():1e9));if(out<=1)break;low(out*2)}lines();
  }
  // The right answer is whole and in sight, and the question over it: one of the choices, or, when it was typed, the heading of the note. Where there isn't room for all, the wrong ones go first and it has their width, then the question is written smaller, then the note goes, then the line about who got it, and last the repeat of what one said oneself, though not whether it was right. On a television that goes too, as the scores under it say so. With it go the hint and the heading over what was said, and on a phone the line that names the funniest, which has its star in the list
  const GIVES=['','f-only','f-only f-brief','f-only f-bare','f-only f-brief f-bare','f-only f-still','f-only f-brief f-still','f-only f-brief f-still f-least'],GIVEN=['f-only','f-brief','f-bare','f-still','f-least','f-low','f-none'];
  // On a television the line that names the funniest is still there then. It goes on one line with less room round it, and where that isn't enough it goes as well: somebody who can't read the question has nothing from it
  const LAST=['f-low','f-low f-none'].map(c=>GIVES.at(-1)+' '+c);
  function whole(){
    // In Bluff and the like fit() alone makes room
    if(document.querySelector('#root .y-lies'))return;const s=$('stage'),li=s?.querySelector('.opts.done li:not(.wrong)'),a=s?.querySelector(':scope>.ans.on'),q=li?.closest('.q')||a?.querySelector(':scope>b')&&s.querySelector('.q:not(.kind)');if(!q||hush())return;s.classList.remove(...GIVEN);watch(q);
    // A pixel is let through here as in tight(), so that the two never work against each other
    const foot=()=>{const l=a?.offsetHeight?[...s.children].filter(e=>e.offsetHeight>7).pop():null;return l?stands_(l).bottom-stands_(s).bottom:0},edge=a?EDGE():0,over=()=>{const h=stands_(q.querySelector('h2')),r=li?{top:stands_(li).top,bottom:Math.max(stands_(li).bottom,stands_(li.parentNode).bottom)}:h,b=stands_(q),no=q.querySelector('.qt>.n'),n=no?.offsetHeight?stands_(no):h;return Math.max(b.top-Math.min(r.top,h.top,n.top),Math.max(n.bottom,r.bottom)-b.bottom,a?.offsetHeight?r.bottom-stands_(a).top+edge:0,foot())};
    // What was typed is looked at at a middling size, and made as large as there is room for afterwards (cut-live.js)
    if(!li)a.style.setProperty('--a_',.6);
    for(const c of p.tv&&document.querySelector('#f-bar .f-star')?[...GIVES,...LAST]:GIVES){for(const g of GIVEN)s.classList.toggle(g,c.split(' ').includes(g));if(over()<=1)return}
    // Where what was said can be moved with a finger, it gives what is still missing, down to one line. A question in the middle of its place gets half of that at each end
    const l=document.querySelector('#f-bar .f-said ul');if(l&&!p.tv)for(let i=0;i<8;i++){const o=over(),h=l.offsetHeight;if(o<=1||h<=48)break;l.style.maxHeight=Math.max(48,h-o)+'px'}
  }
  // The question is drawn afresh at times, without the people and buttons under it
  if($('root'))new MutationObserver(()=>{if(mode(p.frame())==='told'&&document.querySelector('#f-bar.told')){afresh();fit();tight();whole()}}).observe($('root'),{childList:true});
  addEventListener('resize',()=>{for(const t of [80,350])setTimeout(()=>{afresh();bar();fit();tight();whole()},t)});
  // Whether a line has the most laughs, which earns its writer a point
  const tops=o=>!!fun.best&&o.n.some(n=>fun.best.includes(people().find(t=>t.n===n)?.id));
  // Whoever has the say can count two answers as one
  let spell=null,claimed='',lending=false;
  // Asks for one of the game's own. A box that has the highlight gives it up for a moment, so that the words can come into it
  const lend=()=>{lending=true;p.send({friends:{lie:pace.p}})},lent=()=>{lending=false;const i=document.activeElement;if(i?.closest?.('#sheet .yin')){i.blur();setTimeout(()=>i.isConnected&&i.focus({preventScroll:true}))}};
  const joins=f=>acts()&&f?.k==='q'&&f.y==='poll'&&!!f.ans&&(f.r?.l||[]).length>1;
  // Whoever has the say can count a wrong answer as right, where answers are typed
  const mends=f=>acts()&&!!x.had&&f?.k==='q'&&!!f.ans&&(!f.y&&!f.o||['clues','vowels','first','jumble','bluff'].includes(f.y));let mended=false;
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('li:is([data-f=join],[data-f=right])')){e.preventDefault();e.target.click()}});
  function done(){if(!pace)return;const a=document.activeElement;if(a?.closest?.('#sheet')&&a.matches('input,textarea'))a.blur();p.flush();p.send({friends:{done:pace.p}});bar()}
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!p.tv&&e.target.matches?.('#sheet .yin input')&&['bluff','would','poll','number','clues','jumble','vowels','first'].includes(p.frame()?.y)&&p.said()){e.preventDefault();done()}});
  function poked(m){toast(`Are you there? ${m.n} is asking`,{t:'I’m here',go:()=>p.send({friends:{here:1}})});try{navigator.vibrate?.(60)}catch{}}

  // ---- Once the scores are up: the best of what was said, and another game. One person chooses it. The others see that, and say what they fancy
  // Something true about everybody, one's own first
  let staying=false;
  const own_e=e=>e[2]===me()&&!p.only(),about=f=>(f.each||[]).filter(e=>e&&e[1]),ownLine=f=>{const e=about(f).find(own_e);return e?`<p class="f-own"><b>You</b> ${esc(e[1].replace(/^was /,'were '))}.</p>`:''},each=f=>{const l=about(f).filter(e=>!own_e(e));return l.length?`<section class="f-each"><h2>One thing about ${l.length===about(f).length?'each of you':'each of the others'}</h2><ul>${l.map(e=>`<li><b>${esc(e[0])}</b> ${esc(e[1])}</li>`).join('')}</ul></section>`:''};
  const stay=()=>tvSays()?`<div class="f-next"><button type="button" class="solid" data-f="again" ${going?'disabled':''}>${going?'Getting it ready…':'Play this again'}</button><a class="f-lite" href="./">Choose another game</a></div>`:`<p>${esc(boss())} is choosing the next game, on a phone.${staying?' It begins here by itself.':''}</p><div class="f-next"><button type="button" class="solid" data-f="stay">${staying?'You’re staying':'Stay for the next game'}</button><button type="button" class="f-lite" data-f="bye">Leave</button></div>`;
  function after(){
    const f=p.frame(),last=f?.k==='board'&&!!f.last&&p.joined()&&!!x,box=$('after');let e=$('f-after');document.body.classList.toggle('f-end',last);if(!last){e?.remove();return}$('own').hidden=$('gohome').hidden=$('save').hidden=true;box.hidden=false;
    if(!e){e=document.createElement('div');e.id='f-after';box.prepend(e);if(!p.tv)record(f);else setTimeout(()=>{if(!document.querySelector('dialog[open]'))$('f-after')?.querySelector('[data-f=stay]')?.focus({preventScroll:true})})}
    const best=(f.best||[]),likes=(x.likes||[]).filter(l=>game(l[1])),want=[...new Set(likes.map(l=>l[1]))].map(id=>[id,likes.filter(l=>l[1]===id).map(l=>l[2]===me()?'you':l[0])]).sort((a,b)=>b[1].length-a[1].length),fancy=([id,n])=>{const only=n.length===1&&n[0]==='you';return`${esc(and([...n].sort(a=>a==='you'?-1:0)).replace(/^you/,'You'))} would like to play ${esc(game(id))}`};
    const mineLike=likes.find(l=>l[2]===me())?.[1],h=`${ownLine(f)}${p.tv?stay():''}${best.length?`<section class="f-best"><h2>${best.length>1?'The funniest answers':'The funniest answer'}</h2><ul>${best.map(b=>`<li><small>${esc(b.q)}</small><q>${esc(b.t)}</q><p><b>${esc(and(b.n))}</b>${b.f?`, who fooled ${b.f===1?'one of you':`${b.f} of you`}`:''}${b.h?` <span class="f-ha">${FACE}<i>${b.h}</i></span>`:''}</p></li>`).join('')}</ul></section>`:''}${p.tv?'':`<div class="f-next ${acts()?'':'f-guest'}">${acts()?`${x.no&&!going?`<p role="status">${esc(NO[x.no]||NO.busy)} You can still <a href="solo.html">play on your own</a>.</p>`:x.telly?'<p>The next one is yours to choose.</p>':x.stand?`<p>${esc(by())} has gone, so the next one is yours to choose.</p>`:''}${want.slice(0,2).map(w=>`<div class="f-like"><p>${fancy(w)}${/[?!]$/.test(game(w[0]))?'':'.'} Play that:</p><span>${[5,10].map(n=>`<button type="button" class="solid" data-f="again" data-q="${esc(w[0])}" data-n="${n}" aria-label="Play ${esc(game(w[0]))}, ${QZ.gameOf(w[0]).turns?n>5?'two turns each':'one turn each':many(n)}" ${going?'disabled':''}><b>${QZ.gameOf(w[0]).turns?n>5?'Two turns':'One turn':`${n} questions`}</b><small>about ${QZ.GAMES.minutes(QZ.gameOf(w[0]),n,x.slow)} minutes</small></button>`).join('')}</span></div>`).join('')}<button type="button" class="${want.length?'f-lite':'solid'}" data-f="pick" ${going?'disabled':''}>${going?'Getting it ready…':'Choose the next game'}</button><button type="button" class="f-lite" data-f="again" ${going?'disabled':''}><b>Play this again</b><small>${x.mins?`about ${x.mins} minutes`:`${x.n} questions`}</small></button>${spent(x.quiz,x.n,'again')}${room()?`<p class="f-note">${room()}</p>`:''}`
      :`<p role="status"><b>${esc(boss())} is choosing the next game.</b> Stay on this page.${want.slice(0,3).map(w=>` ${fancy(w)}${/[?!]$/.test(game(w[0]))?'':'.'}`).join('')}</p><button type="button" class="${mineLike?'f-lite':'solid'}" data-f="like">${mineLike?'Choose something else':'Say what you’d like to play'}</button>`}<button type="button" class="f-lite" data-f="card">${best.length?'Send the best bits':'Send the results'}</button>${x.up&&!p.only()?`<button type="button" class="f-text" data-f="self">${acts()?'A head start, or a child playing?':'A head start for me'}</button>`:''}<button type="button" class="f-lite" data-f="bye">Leave</button></div><p id="f-sent" role="status"></p>`}${each(f)}`;
    if(e.dataset.h!==h){const at=e.contains(document.activeElement)?document.activeElement.dataset.f:'';e.dataset.h=h;e.innerHTML=h;if(at)e.querySelector(`[data-f="${at}"]:not(:disabled)`)?.focus({preventScroll:true})}rows();
  }
  // Every row of the final scores has a place on the screen, in two columns when there isn't the height for one
  let led=null;const leads=window.ResizeObserver?new ResizeObserver(()=>rows()):null;
  function rows(){
    const l=$('lead');if(!l||!document.body.classList.contains('f-end'))return;const n=l.children.length;if(led!==l&&leads){leads.disconnect();leads.observe(led=l)}
    // On a television, which nobody scrolls, what doesn't fit with the scores isn't shown
    if(p.tv){const o=['.f-each','.f-best'].map(s=>$('f-after')?.querySelector(s)).filter(Boolean),need=(n>4?Math.ceil(n/2):n)*42+10;for(const e of o)e.hidden=false;for(const e of o)if(l.clientHeight<need||$('after').scrollHeight>$('after').clientHeight+2)e.hidden=true}
    // On any other screen the scores have the height they need, and what is under them scrolls
    else{const a=$('after'),s=l.closest('#root').getBoundingClientRect(),free=innerHeight-($('strip').offsetHeight||0),k=n>4?Math.ceil(n/2):n;a.style.maxHeight=Math.max(150,Math.min(free*.66,free-(l.getBoundingClientRect().top-s.top)-k*27-14))+'px'}
    const h=l.clientHeight-6,low=p.tv?40:27,two=n>(p.tv?3:4)&&h/n<low,k=two?Math.ceil(n/2):n;
    l.classList.toggle('f-two',two);l.style.setProperty('--k',k);const rh=Math.max(22,Math.min(innerHeight*.09,h/k));l.style.setProperty('--rh',rh.toFixed(1)+'px');l.classList.toggle('f-tight',rh<46);
  }
  addEventListener('resize',()=>setTimeout(rows,60));
  // ---- Boxes that open over the page
  function box(id,h){let d=$(id);if(!d){d=document.createElement('dialog');d.id=id;document.body.append(d);d.addEventListener('click',e=>{if(e.target===d&&id!=='f-twin'||e.target.closest('[data-close]'))d.close()})}d.innerHTML=h;if(!d.open)d.showModal();return d}
  const last=()=>({...(p.store.get('quiz-friends-last')||{}),quiz:x.quiz,n:x.needs?x.n>people().length?10:5:COUNT[x.n]?x.n:10,...(x.lv?{lv:x.lv}:{}),slow:!!x.slow,people:people().length>2});
  let picking=null;const likes_=()=>(x.likes||[]).filter(l=>l[2]!==me()).map(l=>[l[0],l[1]]);
  async function pick(k){
    try{await games()}catch{return toast('That didn’t load. Check your connection and try again.')}
    const only=k==='like'?id=>{p.send({friends:{like:id}});$('f-pick').close();toast(`${boss()} will see that you’d like to play ${game(id)}`)}:null,d=box('f-pick',`<div class="fp"></div><div class="fp-go">${only?'':`<button type="button" class="solid" data-go>${k==='swap'?'Play this instead':'Play this next'}</button>`}<button type="button" class="f-lite" data-close>Back</button></div>`),v=QZ.gamePick(d.firstChild,{last:{...last(),fresh:x.fresh},likes:likes_(),only});picking=v;
    d.scrollTop=0;d.querySelector('[data-go]')?.addEventListener('click',()=>{const w=v.value();p.store.set('quiz-friends-last',w);d.close();if(w.slow!==!!x.slow)p.send({friends:{slow:w.slow}});if(k==='swap')p.send({friends:{swap:w}});else next(w)});
  }
  function next(w){going=true;p.send({friends:{again:w||1}});after();setTimeout(()=>{if(going){going=false;after()}},6000)}
  let list=null;
  function who(){list=box('f-who',`<h2>Who’s in</h2><p class="f-come">To come in, or to come back on another phone, open <b>${esc(site())}</b> and type the code <b class="f-word">${code}</b></p><button type="button" class="f-lite" data-f="send">Send the link</button><p id="f-say" role="status"></p><ul>${people().map(chip).join('')}</ul>${x.door&&acts()?asking(x.door)+lock(x.door)+removed(x.door):''}<button type="button" class="solid" data-close>Close</button>`);list.onclose=()=>knock();knock()}
  function sure(h,t,yes,go){const d=box('f-sure',`<h2>${esc(h)}</h2><p>${esc(t)}</p><div><button type="button" class="solid" data-y>${esc(yes)}</button><button type="button" class="f-lite" data-close>Go on playing</button></div>`);d.querySelector('[data-y]').onclick=()=>{d.close();go()}}
  // Leaving tells the others, and takes this page home
  function bye(){p.send({friends:{bye:1}});p.store.set('quiz-team-'+code,null);setTimeout(()=>{location.href='./'},150)}
  {const m=[['f-men',`Who’s in, and the code: ${code}`,who],['f-skip','Skip this question',()=>pace&&p.send({friends:{skip:pace.p}})],['f-more','Ask for more time',()=>{if(acts())slow(true);else{asked=true;p.send({friends:{more:1}})}}],['f-pause','Pause for everybody',()=>p.send({friends:{pause:1}})],['f-big','Larger letters',()=>big(!document.body.classList.contains('f-big'))],['f-stop','Stop the game',()=>sure('Stop the game?','Everyone goes straight to the scores.','Stop it',()=>p.send({friends:{stop:1}}))],['f-bye','Leave the game',()=>x?.phase==='play'?sure('Leave the game?','The others carry on. The link brings you back.','Leave',bye):bye()]];
    for(const [id,t,go] of m.reverse()){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=t;b.hidden=true;$('menu').prepend(b);b.onclick=()=>{$('menu').hidden=true;go()}}}
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-f]');if(!b||b.disabled)return;const k=b.dataset.f;
    if(k==='spell'&&pace){spell=null;p.send({friends:{spell:pace.p,...(b.dataset.k==='1'?{yes:1}:{})}});bar()}
    else if(k==='lend'&&pace)lend();else if(k==='mine'&&pace){claimed=p.frame().rid+p.frame().i;p.send({friends:{mine:pace.p}});bar()}
    else if(k==='go'){p.send({friends:{go:1}})}else if(k==='stay'){staying=true;after();p.tell('You’re staying. The next game begins here by itself.')}else if(k==='self')self();
    else if(k==='near'||k==='far'){if(!x)return;x={...x,room:k==='near'};p.send({friends:{room:k==='near'}});draw()}else if(k==='usual'||k==='slow'){if(!x)return;x={...x,slow:k==='slow'};slow(k==='slow');draw()}else if(k==='more'){asked=true;p.send({friends:{more:1}});draw()}else if(k==='instead'){const w={...last(),quiz:b.dataset.q};p.send({friends:{swap:w}})}
    else if(k==='right'&&pace){const i=+b.dataset.k,o=p.frame().y==='bluff'?p.frame().r?.l?.[i]?.t:p.frame().said?.find(s=>s[0]===i)?.[2],at=pace.p;if(o){$('f-toast')?.replaceChildren();p.send({friends:{hold:at}});toast(`Does “${o}” count as right?`,{t:'Yes, count it',go:()=>{mended=true;p.send({friends:{right:i,p:at}})},no:'No',not:()=>{mended=true;p.send({friends:{hold:at,no:1}});bar()},ms:19000})}}
    else if(k==='send')share(b);else if(k==='start'){going=true;p.send({friends:{start:1}});draw();setTimeout(()=>{if(going){going=false;draw()}},4000)}
    else if(k==='again')next(b.dataset.q?{...last(),quiz:b.dataset.q,n:+b.dataset.n||last().n}:0);else if(k==='pick'||k==='like'||k==='swap')pick(k);
    else if(k==='out'){const t=people().find(t=>t.id===b.dataset.id);if(t)remove(t)}
    else if(k==='done')done();else if(k==='next'&&pace){pressed=pace.p;p.send({friends:{next:pace.p}});QZ.fx?.('pop');bar()}
    else if(k==='nudge'&&pace){nudged=pace.p;p.send({friends:{nudge:pace.p}});bar()}
    else if(k==='ha'&&pace){const i=+b.dataset.k;if(mineFun.has(i))return;mineFun.add(i);laughed=true;p.send({friends:{ha:i,p:pace.p}});QZ.fx?.('pop');bar()}
    else if(k==='join'){const i=+b.dataset.k;if(!joins(p.frame())||!pace)return;if(joining<0){joining=i;p.send({friends:{hold:pace.p}})}else{p.send({friends:joining!==i?{join:[joining,i],p:pace.p}:{hold:pace.p,no:1}});joining=-1}QZ.fx?.('pop');bar()}
    else if(k==='card')send(b);else if(k==='bye')bye();else if(k==='telly')$('mtv').click();
    else if(k==='lock')p.send({door:{lock:!x?.door?.on}});else if(k==='free')p.send({door:{free:!x?.free}});else if(['let','no','back'].includes(k))p.send({door:{[k]:b.dataset.id}});
  });
  function all(){
    const play=x?.phase==='play',on=!!x&&p.joined()&&!p.tv;draw();after();bar();$('f-men').hidden=!on||x.phase==='wait';$('f-bye').hidden=!on;for(const i of ['f-skip','f-stop'])$(i).hidden=!on||!play||!acts();{const some=!!x&&p.joined();$('f-pause').hidden=!some||!play||!x.more||p.only();$('f-big').hidden=!some;$('f-big').textContent=document.body.classList.contains('f-big')?'Ordinary letters':'Larger letters';if(p.tv)$('f-bye').hidden=!some}$('f-more').hidden=!on||!play||x.slow||!x.had||asked&&!acts();$('f-more').textContent=acts()?'Give more time to answer':'Ask for more time';
    if(play)for(const i of ['f-pick','f-self'])if($(i)?.open)$(i).close();if(!play&&$('f-sure')?.open)$('f-sure').close();if(list?.open)who();knock();undone();if($('f-pick')?.open)picking?.likes(likes_());
  }

  // ---- A picture of the best bits, to send. It can go anywhere, so it names nobody who played, and has the site's address and not the game's
  async function send(b){
    const f=p.frame(),say=t=>{const e=$('f-sent');if(e)e.textContent=t};b.disabled=true;
    try{
      const c=await card(f),file=new File([c],'Best bits.png',{type:'image/png'});
      if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
      try{await navigator.clipboard.write([new ClipboardItem({'image/png':c})]);say('Copied. Paste it into a message.')}catch{const a=document.createElement('a');a.href=URL.createObjectURL(c);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);say('Saved with your downloads.')}
    }catch(e){if(e.name!=='AbortError')say('That didn’t work. Try again.')}finally{b.disabled=false}
  }
  async function card(f){
    const t=QZ.theme(f.theme),fam=t.fam,W=1080,rows=f.rows||[],names=[...new Set([...rows,...people()].map(r=>String(r.n||'').trim()).filter(Boolean))].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),hide=s=>names.length?String(s||'').replace(new RegExp(`(^|[^\\p{L}\\p{N}])(?:${names.join('|')})(?![\\p{L}\\p{N}])`,'giu'),'$1somebody'):String(s||''),best=(f.best||[]).map(b=>({...b,q:hide(b.q),t:hide(b.t)})),c=document.createElement('canvas'),g=c.getContext('2d');try{await Promise.race([document.fonts.load(`800 60px ${fam}`,'Aa1'),new Promise(r=>setTimeout(r,2000))])}catch{}
    const font=(z,own)=>{g.font=`800 ${z*(own?t.fs:1)}px ${own?fam+', ':''}Jost, "Trebuchet MS", sans-serif`},wrap=(s,w)=>{const l=[];let n='';for(const x of String(s).split(' ')){const m=n?n+' '+x:x;if(n&&g.measureText(m).width>w){l.push(n);n=x}else n=m}if(n)l.push(n);return l},cut=(s,w)=>{s=String(s);if(g.measureText(s).width<=w)return s;while(s.length>2&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'};
    // Each line is measured first, so that the picture is as tall as what is in it
    const lines=best.map(b=>{font(54,1);const q=wrap(`“${b.t}”`,W-220).slice(0,3);font(30);const a=wrap(b.q,W-220).slice(0,3);return{b,q,a,h:60+q.length*62+(b.f?46:0)+a.length*38+26}}),H=330+lines.reduce((s,l)=>s+l.h+24,0)+(rows.length?90:0)+110;c.width=W;c.height=H;
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,t.sky[0]);sky.addColorStop(.5,t.sky[1]);sky.addColorStop(1,t.base);g.fillStyle=sky;g.fillRect(0,0,W,H);const ink=t.ink||'#fff',round=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
    g.textAlign='center';g.fillStyle=ink;font(40);g.fillText(String(f.title||'Quiz'),W/2,92);let z=104;font(z,1);const win=best.length?best.length>1?'The funniest answers':'The funniest answer':'That was fun';while(z>44&&g.measureText(win).width>W-120)font(z-=4,1);g.fillStyle=t.acc;const w=Math.min(W-80,g.measureText(win).width+90);round((W-w)/2,136,w,140,26);g.fill();g.fillStyle=t.on;g.textBaseline='middle';g.fillText(cut(win,W-120),W/2,208);
    let y=320;g.textBaseline='alphabetic';g.textAlign='left';for(const {b,q,a,h} of lines){g.fillStyle='#fff';round(70,y,W-140,h,28);g.fill();let k=y+52;g.fillStyle='#4b4450';font(30);for(const s of a){g.fillText(s,110,k);k+=38}k+=26;g.fillStyle='#1c1420';font(54,1);for(const s of q){g.fillText(s,110,k);k+=62}k-=8;font(34);if(b.f)g.fillText(`It fooled ${b.f===1?'one person':`${['','','two','three','four','five','six','seven','eight','nine','ten','eleven'][b.f]||b.f} people`}`,110,k);y+=h+24}
    if(rows.length){y+=50;g.fillStyle='#fff';g.textAlign='center';font(38);g.fillText(`${['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][rows.length]||rows.length} of us played${+rows[0].s>0?`, and the best score was ${num(+rows[0].s)}`:''}`,W/2,y)}
    g.textAlign='center';g.globalAlpha=.85;font(30);g.fillText(link().replace(/^https?:\/\//,'').replace(/\/?#.*$/,''),W/2,H-46);
    return new Promise((y,n)=>c.toBlob(b=>b?y(b):n(new Error('blob')),'image/png'));
  }

  // ---- A pause for everybody, which anybody can end
  function halt(){
    const o=pace?.paused;let e=$('f-halt');if(!o){if(e){e.remove();clearInterval(halts)}return}if(e&&e.dataset.at===String(o.until))return;if(!e){e=document.createElement('div');e.id='f-halt';e.className='flow';e.setAttribute('role','dialog');e.setAttribute('aria-labelledby','f-hh');document.body.append(e)}
    e.dataset.at=o.until;const own=o.n===p.me()?.n;e.innerHTML=`<h1 id="f-hh">Paused</h1><p>${own?'You':esc(o.n)} pressed Pause. Nothing is lost, and nobody loses time.</p><p class="f-hl"></p>${p.only()?'':'<button type="button" class="solid" data-f="go">Carry on</button>'}`;$('menu').hidden=true;
    const say=()=>{const n=Math.max(1,Math.round((o.until-Date.now()-(QZ.skew||0))/60000)),l=e.querySelector('.f-hl'),t=`It carries on by itself in ${n} ${n===1?'minute':'minutes'}.`;if(l&&l.textContent!==t)l.textContent=t};say();clearInterval(halts);halts=setInterval(say,5000);p.tell(`${o.n} has paused the game`);e.querySelector('button')?.focus({preventScroll:true});
  }
  let halts=0;
  // ---- A head start, and a child who is playing
  const SELF='quiz-friends-self',self_=()=>{const o=guest?null:p.store.get(SELF);return{...([1,2].includes(o?.u)?{u:o.u}:{}),...(o?.y===true?{y:true}:{})}};
  function self(){
    const all=acts(),l=all?people():people().filter(t=>t.id===me()),up=x.up||[3,6],d=box('f-self',`<h2>A head start</h2><p>Points to begin with, so that everybody has a chance. All of you see it.</p><ul>${l.map(t=>`<li data-id="${esc(t.id)}">${dot(t)}<span>${esc(t.id===me()?'You':t.n)}</span><div class="f-pts" role="group" aria-label="Points for ${esc(t.n)}">${[0,1,2].map(u=>`<button type="button" data-u="${u}" aria-pressed="${(t.u||0)===u}">${u?`+${up[u-1]}`:'None'}</button>`).join('')}</div><button type="button" class="f-kid" data-kid aria-pressed="${!!x.kids?.includes(t.id)}">${t.id===me()?'I’m under 13':'Under 13'}</button></li>`).join('')}</ul><p>When somebody under 13 is playing, some questions are ones that children know best, and none are the hardest.</p><button type="button" class="solid" data-close>Done</button>`);
    d.onclick=e=>{const b=e.target.closest('[data-u],[data-kid]'),li=b?.closest('li');if(!li)return;const id=li.dataset.id,o={};if(b.dataset.u!==undefined){o.u=+b.dataset.u;for(const c of li.querySelectorAll('[data-u]'))c.setAttribute('aria-pressed',c===b)}else{o.y=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',o.y)}
      p.send({friends:{self:{id,...o}}});if(id===me()&&!guest)p.store.set(SELF,{...self_(),...o})};
  }
  // ---- Larger letters, which this device remembers
  const large=()=>{try{return+(localStorage.getItem('quiz-size')||1)>1}catch{return false}};
  function big(on){document.body.classList.toggle('f-big',on);try{localStorage.setItem('quiz-size',on?'1.25':'')}catch{}$('f-big').textContent=on?'Ordinary letters':'Larger letters';dispatchEvent(new Event('resize'));setTimeout(()=>{bar();after()},60)}
  // ---- How this device did with the question on the screen: what it earned, and what is kept of it for My answers
  function verdict(){
    const f=p.frame(),id=me();if(f?.k!=='q'||!f.ans||!id)return null;const s=(f.score||[]).find(s=>s[0]===id),n=s?s[3]:f.won?.[id];if(n===undefined)return null;const mark=f.r?.s?.find(s=>s[0]===p.me().n)?.[1],pts=`${num(n)} ${n===1||n===.5?'point':'points'}`;
    return n>0?mark!==undefined&&mark<1&&!(f.stage>0)?{k:'some',n,w:`Partly right: ${pts}`}:{k:'yes',n,w:`Right: ${pts}`}:{k:'no',n:0,w:'Not this time'};
  }
  const mineKey='quiz-friends-mine-'+code;
  function record_(t){const f=p.frame(),v=verdict();if(!v||!t)return;const o=p.store.get(mineKey)||{},id=f.rid+'/'+f.i,a=String(f.ans.a||'').split(' / ')[0],own=f.y==='bluff'||f.y==='would'||['likely','poll','rather'].includes(f.y),e=[String(t).slice(0,80),v.k,own?v.n?`${num(v.n)} ${v.n===1?'point':'points'}`:'No points':v.k==='no'?`Not this time. It was ${a}`:v.w];if(JSON.stringify(o[id])!==JSON.stringify(e)){o[id]=e;p.store.set(mineKey,o)}}

  // ---- The same name on another device: the same person, or somebody else with it
  let able=false;
  function twin(){
    const {why,twin:t}=x,typed=$('tname').value.trim()||this_()||t.n,d=box('f-twin',why==='same'?`<h2>There’s ${/^[aeiou]/i.test(t.n)?'an':'a'} ${esc(t.n)} here already</h2><form><label for="f-other">What shall we call you, so that everyone can tell you apart?</label><input id="f-other" maxlength="24" autocomplete="off" value="${esc(typed)}"><button class="solid">Come in</button></form>`:`<h2>Is that you, ${esc(t.n)}, on another device?</h2><p>If it is, both devices play as one.</p><div><button type="button" class="solid" data-y>Yes, that’s me</button><button type="button" class="f-lite" data-n>No, somebody else</button></div>`);
    d.oncancel=e=>e.preventDefault();const name=n=>{if(n)p.send({join:{n,other:true}})};d.querySelector('[data-y]')?.addEventListener('click',()=>p.send({join:{id:t.id}}));d.querySelector('[data-n]')?.addEventListener('click',()=>name(typed));
    const i=$('f-other');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);d.querySelector('form').onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(n){name(n);if(guest)own_=n;else QZ.name.set(n)}}}
  }
  const this_=()=>guest?own_:QZ.name.get().slice(0,24);

  // ---- When the link has closed
  const SHUT={out:()=>[`${by()} has taken you out of this game`,'You can start one of your own.'],late:()=>['Nobody started it in time','Links close after twenty-five minutes of waiting. A new one takes a moment.'],over:()=>['This game has finished','Its link closes ten minutes after the last scores.'],time:()=>['This game ran out of time','One game can last forty-five minutes at most.'],none:()=>['There’s no game at this link','It may have finished a while ago.'],busy:()=>['This game has closed','It had more going on than one game can carry.']};
  function gone(k){
    const [h,t]=(SHUT[k]||SHUT.over)();let e=$('f-over');if(!e){e=document.createElement('div');e.id='f-over';e.className='flow';document.body.append(e)}
    $('f-halt')?.remove();for(const i of ['f-pick','f-who','f-sure','f-twin','f-self'])$(i)?.close?.();for(const i of ['join','lost'])$(i).hidden=true;e.innerHTML=`<h1 tabindex="-1">${esc(h)}</h1>${t?`<p>${esc(t)}</p>`:''}${p.tv?'':'<div class="row"><a class="solid" href="friends.html">Start another game</a><a class="f-lite" href="solo.html">Play on your own</a></div>'}`;e.querySelector('h1').focus();
  }
  // What to do now in this game, for How do I…?, and how somebody else comes in
  function help(){
    const f=p.frame(),m=mode(f),can=acts(),l=people(),short=x?.needs&&l.length<x.needs;if(!x||!p.joined())return{code,site:site()};
    return{code,site:site(),up:f?.act?.n||'',now:x.phase==='wait'?can?l.length<2?'Press Send this to your friends. When they’re here, press Start.':short?'Wait for one more person. Then press Start.':'When everybody is here, press Start.':`Wait. ${boss()} presses Start when everybody is here.`
      :m==='go'?'Read how the game works. Then press I’m ready.':m==='told'?f.read===p.me()?.n?'Read the answers out loud. Then press Next.':'Look at the answers. Press Next when you’ve finished, or wait.':f?.k==='board'&&f.last?can?'Press Choose the next game, or Leave.':`Wait. ${boss()} is choosing the next game.`:m==='ask'&&pace?.in?.includes(me())&&p.said()?'Your answer is in. Wait for the others.':''};
  }
  document.body.classList.add('friends');document.body.classList.toggle('f-big',large());
  return{
    verdict,record:record_,self:self_,lends:()=>{const f=p.frame();return!!pace&&!!x?.more&&f?.k==='q'&&f.y==='bluff'&&f.phase!=='vote'&&!f.ans},lend,kept:(r,q)=>(p.store.get(mineKey)||{})[r+'/'+q]||null,
    help,
    draw:all,after,bar,
    // What stands under the question on this page: a place for the people and the buttons, filled in by bar()
    part(f){const m=mode(f);return m&&x?[`fr${m}${f.i}/${x.k}`,'<div id="f-bar"></div>']:null},
    guest:()=>guest,
    // Waits a moment for the other tabs, and makes this one somebody else when one of them is playing
    tabs:()=>new Promise(y=>{if(!near||guest||p.joined())return y();const t=setTimeout(y,200);found=n=>{if(guest||p.joined())return;clearTimeout(t);guest=n||'Someone';try{sessionStorage.setItem('quiz-guest-'+code,guest)}catch{}y()};near.postMessage({who:1})}),
    // The name this device played with last, or this tab when it is somebody else
    name(n){if(n!==undefined){n=n.trim().slice(0,24);if(guest)own_=n;else QZ.name.set(n);return}return guest?own_:QZ.name.get().slice(0,24)},
    // Someone who has just made the link goes straight in
    straight(){try{if(sessionStorage.getItem('quiz-in')===code){sessionStorage.removeItem('quiz-in');return!!p.store.get('quiz-team-'+code)?.n}}catch{}return false},
    up(){if(key())p.send({friends:{key:key()}})},
    hear(m){
      // What this device has had goes with its first word in a game, and again whenever the link does
      if(m.friends)able=!!m.friends.had;if(m.team&&able&&!guest)p.send({had:QZ.seen?.pack()||''});if(m.team)$('f-twin')?.close();
      if(m.friends){const was=x?.phase;x=m.friends;if(x.phase!==was||x.no)going=false;if(x.phase!==was)$('f-toast')?.replaceChildren();if(!was)p.back?.();if(x.phase==='wait'&&was&&was!=='wait')asked=false;if(x.why==='twin'||x.why==='same')twin();else if(x.why){$('tm').textContent=x.why==='full'?'This game has all the people it can take.':'That name won’t do. Try another.'}}
      // A better spelling is offered at the foot, which was drawn when Done was pressed: it is drawn again when the offer comes, and when it no longer holds
      const offer=()=>spell?`${spell.r}/${spell.q}/${spell.to}`:'',had=offer();if(m.ans&&lending)lent();if(m.spell){spell=m.spell;if(offer()!==had)QZ.fx?.('pop')}if(m.ans&&spell&&m.ans.q===spell.q)spell=null;if(m.frame){spell=null;staying=false}if(offer()!==had)setTimeout(bar);
      if(m.pace){pace=m.pace;halt();if(pace.end)p.clock({end:pace.end,len:pace.len});setTimeout(bar)}
      if(m.fun&&m.fun.p===pace?.p){fun=m.fun;bar()}if(m.game)news(m.game);if(m.poke)poked(m.poke);
      if(m.friends||m.teams)setTimeout(all);
    },
    lobby(){
      const n=$('tname');n.maxLength=24;n.placeholder='Sam, or The Smiths';$('tnew').textContent=p.joined()?'A new name':'Your name, or your team’s';$('tsay').textContent=guest&&!p.joined()?`${guest} is playing in another tab. This one can be somebody else.`:'Sharing one screen? One name does for all of you.';$('watch').textContent='Just show it on this screen';if(n.dataset.f!=='1'){n.dataset.f=1;n.addEventListener('change',()=>{const v=n.value.trim();if(v)this.name(v)})}
      let e=$('f-by');if(!e){e=document.createElement('p');e.id='f-by';$('jt').before(e)}e.hidden=p.joined()||!x;e.textContent=x?x.by||!x.telly?`${by()} has a game for you`:'A game on the television':'';
    },
    // What to do about a link that has closed: true when it's for good, or how many ms to wait before another try
    closed(c,r){if(c===1000&&r==='bye')return true;/* The one who took somebody out has a few seconds to think again, so this page looks once more after that */if(c===4003){let n=0;try{n=+sessionStorage.getItem('quiz-out')||0;sessionStorage.setItem('quiz-out',Date.now())}catch{n=Date.now()}if(Date.now()-n>6e4)setTimeout(()=>{try{sessionStorage.setItem('quiz-in',code)}catch{}location.reload()},12000)}if(c===4010||c===4003){gone(c===4003?'out':r);return true}return/full/.test(r)?15000:/busy|too much/.test(r)?8000:0},
    // What to say while it can't be reached
    note,says:()=>acts(),trouble:r=>/full/.test(r)?'This game has all twelve screens it can take. This one joins when there’s room.':/live/.test(r)?'This network doesn’t let live games through. Try your phone’s own data, or another Wi-Fi.':''
  };
};
}
