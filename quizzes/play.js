// The players' page: joins a quiz by its code, shows each screen the quizmaster sends, and takes answers
{
const $=i=>document.getElementById(i),{esc,src,render,wear}=QZ;
const preview=new URLSearchParams(location.search).get('preview');
const API=QZ.API,LIVE=API.replace(/^http/,'ws');
let code='',last='',first=true,frame=null,muted=false,ws=null,keep=[],me=null,teams=[],my={},kept={},joined=false;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

function put(f){
  if(!f||typeof f!=='object')return;
  frame=f;remember(f);wear(f.theme);document.title=String(f.title||'Quiz');clock(f.timer);lobby();
  if(Array.isArray(f.ahead))fetchClips(f.ahead.map(m=>src(code,m)).filter(Boolean));
  if(Array.isArray(f.pics)&&!keep.some(i=>i.busy))for(const m of f.pics.slice(0,120)){const u=src(code,m);if(u&&!keep.some(i=>i.src===u)){const i=new Image();i.src=u;keep.push(i)}}
  const joining=first;first=false;
  const c=f.clip?{...f.clip,src:src(code,f.clip.m||{}),kind:f.clip.m?.k}:null;
  const now=JSON.stringify([f.k,f.at,f.title,f.theme,f.c,f.r,f.i,f.t,f.m,f.am,f.ans,f.items,f.rows,f.h,f.p,f.top,f.back,f.end,f.lines,f.eg,f.pic,f.o,f.last,f.when,f.join]);
  if(now===last){if(f.check&&f.check!==checked){checked=f.check;soundCheck()}sheet();clues(f.clues);yours();return clip(c)}
  setTimeout(callButtons);
  if(TV&&f.k!=='hold'&&!joining)untouched();
  checked=f.check;closeCheck();park();last=now;ended_=false;document.body.classList.remove('party');saving(f);
  clues(f.clues);$('scb').hidden=true;$('zoom').hidden=true;
  if(['intro','win','hal'].includes(f.k)){
    $('root').innerHTML='';document.body.style.cssText='';sheet();
    const age=Math.max(0,(Date.now()+skew-f.at)/1000),from=joining&&age>3?age:0;
    if(f.k==='hal')return quizIntro.hal(Math.min(from,quizIntro.HALEND),String(f.name||''),String(f.want||''));
    return quizIntro.start({...f.cfg,theme:f.theme,title:f.title},f.k==='win'?Math.min(from,40):from?Math.min(from,quizIntro.END-quizIntro.PRE+quizIntro.lead(f.cfg).q+1):0,f.k==='win'?f.win:undefined);
  }
  quizIntro.stop();
  const p=render(view(f),code,fits&&document.body.classList.contains('cams'));
  document.body.style.cssText=p.css;$('root').innerHTML=p.h;if(tapped&&f.k==='q'&&f.o&&!f.ans)tiles(f);
  $('scb').hidden=f.k!=='hold'||!!preview;
  if(TV&&f.cams&&f.k==='hold'&&!(f.join&&QZ.qr))$('root').querySelector('#hold p')?.insertAdjacentHTML('afterend','<p class="tvcam">To be seen and heard, join on a phone or laptop too.</p>');
  if(f.k==='list')requestAnimationFrame(()=>[...document.querySelectorAll('#root .recap li strong')].pop()?.closest('li').scrollIntoView({block:'nearest'}));else scrollTo(0,0);yours();sheet();clip(c);
}

// ---- Sounds and clips. One video element and one sound player are kept, so the tap on Join lets each play with sound
const vid=$('keep'),player=quizIntro.player;
let playing=0,checked,checkRun=0,soundOff=0,call=null;
// The Fire TV app plays video itself, full screen behind the page, which turns see-through once there is a picture
const app=window.QUIZTV||(window.GRIFFLIXTV&&GRIFFLIXTV.nvOpen?GRIFFLIXTV:null);
let appN=0,appOn=false;
// The TV's own player and the pictures of other people take turns
let restful;const rest=v=>{clearTimeout(restful);if(v)call?.rest(true);else restful=setTimeout(()=>call?.rest(false),800)};
function appStop(){if(!appOn)return;appOn=false;appN++;rest(false);document.documentElement.classList.remove('nvon');try{app.nvStop()}catch{}}
function appPlay(src,told,from=0,len=0){
  appStop();rest(true);appOn=true;const n=++appN,clear=()=>{if(appOn&&n===appN)document.documentElement.classList.add('nvon')};
  window.__nv=m=>{
    if(!m||m.n!==n||n!==appN)return;
    if(m.e==='picture'){clear();told('picture');if(len)setTimeout(()=>{if(appOn&&n===appN){appStop();told('ended')}},len*1000)}
    else if(m.e==='playing')setTimeout(clear,1500);
    else if(m.e==='ended'){appStop();told('ended')}
    else if(m.e==='error'||m.e==='novideo'){appStop();told('error')}
  };
  try{app.nvVolume(1);app.nvOpen(new URL(src,document.baseURI).href,from,true,n)}catch{appStop();told('error')}
}
// The video stays where it is in the page and is laid over the box it plays in, once it has a picture
let box=null;
function lay(){
  if(!box?.isConnected){box=null;vid.classList.remove('show','over');vid.style.cssText='';return}
  const r=box.getBoundingClientRect();
  if(vid.classList.contains('show'))Object.assign(vid.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',bottom:'auto'});
  requestAnimationFrame(lay);
}
function layIn(b){const idle=!box;box=b;vid.classList.remove('show');vid.style.cssText='';vid.classList.toggle('over',b.id==='sv');if(idle)lay()}
function layOff(){box=null;vid.classList.remove('show','over');vid.style.cssText=''}
vid.addEventListener('playing',()=>{if(box)vid.classList.add('show')});
quizIntro.setBusy(()=>!!soundOff);
function hushed(on){muted=on;player.muted=vid.muted=on;call?.muffle(on);$('mute').textContent=on?'Turn sound on':'Turn sound off';callButtons()}
$('mute').onclick=()=>hushed(!muted);
// Sound check: half the tune as music, the other half as a film clip
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function closeCheck(){checkRun++;if($('sc').hidden)return;$('sc').hidden=true;vid.pause();vid.onended=ended;appStop();layOff()}
async function soundCheck(){
  if(!joined&&!preview)return;
  closeCheck();const run=++checkRun,say=t=>{$('sm').textContent=t};
  $('sc').hidden=false;$('sq').hidden=$('sa').hidden=$('sx').hidden=$('st').hidden=true;$('sv').hidden=true;
  say('First, the music…');quizIntro.jingle(1);
  await wait(2900);if(run!==checkRun)return;
  say('Now a film clip…');$('sv').hidden=false;vidFor='';if(!app){layIn($('sv'));vid.src='soundcheck.mp4'}
  let blocked=false,going=false;if(app)appPlay('soundcheck.mp4',()=>{going=true});
  else{vid.addEventListener('playing',()=>{going=true},{once:true});vid.play().catch(x=>{if(x.name==='NotAllowedError')blocked=true})}
  for(let k=0;k<40&&!blocked&&!going;k++)await wait(250);
  await wait(blocked?300:3600);if(run!==checkRun)return;appStop();layOff();
  $('sv').hidden=true;$('sa').hidden=true;
  if(blocked){say('This device blocked the clip. Choose Test again.');$('sa').hidden=false;return}
  if(preview)return closeCheck();
  say('Which parts did you hear?');$('sq').hidden=false;
}
$('scb').onclick=$('sa').onclick=$('tsound').onclick=soundCheck;$('sx').onclick=closeCheck;
// Tips for what was missed, on the kind of device in use
function tips(y){
  const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),phone=ios||/Android/.test(ua);
  const again='Close this page, open the link again and tap Join.',zoom='If Zoom is on this same device, it may be taking over the sound. Leave Zoom running on another device if you can.';
  if(TV)return y==='music'?['Choose Test again. The clip may just have been slow to load.','Check the TV’s Wi-Fi.','Leave the quiz with the Back button and open it again.']:['Turn the TV’s volume up, and check it isn’t muted.','If the sound goes to a soundbar or Bluetooth speaker, check that it’s on.','Leave the quiz with the Back button and open it again.'];
  if(y==='music')return['Tap Test again. The clip may just have been slow to load.','Check your Wi-Fi or signal.',...(ios?['Turn off Low Power Mode, which can stop clips playing.']:[]),again,'If a clip shows a Tap to play button during the quiz, tap it.'];
  if(y==='clip')return ios?['Choose Test again.',again]:['Tap Test again.',again,'Try Chrome if you’re using another browser.'];
  return phone?['Press the volume up button while the test is playing.',...(ios?['Turn silent mode off: use the switch or Action button on the side, or Control Centre.']:['Turn up Media volume in Settings, under Sound. It’s separate from the ringtone.']),'Turn Bluetooth off, in case the sound is going to headphones or a speaker.',zoom,again]
    :['Turn up the volume on the computer, and on the speakers or TV if you’re using them.','Look for a crossed-out speaker on this browser tab. Right-click the tab and choose Unmute site.','Check the computer’s sound output is set to the right speakers or headphones.',zoom,again];
}
$('sq').onclick=e=>{
  const y=e.target.dataset.y;if(!y)return;
  $('sq').hidden=true;$('sx').hidden=false;$('sa').hidden=y==='both';$('st').hidden=y==='both';
  $('sm').textContent=y==='both'?'You’re all set.':'Try these in order';
  $('st').replaceChildren(...(y==='both'?[]:tips(y)).map(t=>{const i=document.createElement('li');i.textContent=t;return i}));
};
function park(){clearTimeout(soundOff);if(soundOff){soundOff=0;player.pause()}if(app)appStop();else if(playing||box)vid.pause();playing=0;layOff()}
// Coming sounds and clips are downloaded whole, one after another, the one on screen first. One that can't be downloaded plays as it arrives
const whole={},fails={};
let wanted=[],busy='',stopBusy,vidFor='',latest;
function fetchClips(a){
  wanted=a;
  for(const u in whole)if(!a.includes(u)&&u!==vidFor&&u!==latest?.src){URL.revokeObjectURL(whole[u]);delete whole[u]}
  pull();
}
const due=()=>latest?.play&&!whole[latest.src]&&!(fails[latest.src]>1);
async function pull(){
  const u=due()?latest.src:wanted.find(u=>!whole[u]&&!(fails[u]>3)&&!(app&&!u.includes('/m/')));
  if(!u||busy===u)return;
  if(busy){if(due())stopBusy.abort();return}
  busy=u;const stop=stopBusy=new AbortController();let gap=0;
  try{
    const r=await fetch(u,{signal:stop.signal}),type=r.headers.get('content-type')||'';if(!r.ok||!/^(video|audio)\//.test(type))throw 0;
    const size=+r.headers.get('content-length'),rd=r.body.getReader(),parts=[];let got=0;
    for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;if(size)loading(u,Math.min(99,Math.round(got/size*100)))}
    whole[u]=URL.createObjectURL(new Blob(parts,{type}));
  }catch{if(!stop.signal.aborted){fails[u]=(fails[u]||0)+1;gap=1500}}
  busy='';if(latest?.src===u&&!playing)clip(latest);
  setTimeout(pull,gap);
}
function note(t){const s=$('spot');if(!s)return;let l=s.querySelector('.cload');if(!t)return l?.remove();if(!l){l=document.createElement('p');l.className='cload';s.append(l)}l.textContent=t}
function loading(u,n){if(!$('spot')||!latest?.play||latest.src!==u||playing)return;note(n?`Loading: ${n}%`:'Loading')}
function tapToPlay(go){const b=document.createElement('button');b.textContent=TV?'Press OK to play':'Tap to play';b.onclick=()=>{b.remove();go()};$('spot')?.append(b)}
function clip(c){
  latest=c;
  if(!c||!c.src)return park();
  const s=$('spot'),from=Math.max(0,+c.m?.from||0),len=Math.max(0,+c.m?.len||0);
  if(!c.play){if(playing||soundOff)park();s?.classList.remove('on');note('');s?.querySelector('button')?.remove();if(!app&&c.kind!=='sound'&&whole[c.src]&&vidFor!==c.src){vidFor=c.src;vid.src=whole[c.src];vid.load()}return}
  if(!s||playing===c.play||(!joined&&!preview))return;
  if(app&&c.kind!=='sound'){playing=c.play;note('Loading');return appPlay(c.src,w=>{if(w==='ended')ended();note(w==='error'?'This TV couldn’t play the clip':'')},from,len)}
  if(due()){park();loading(c.src,0);return pull()}
  note('');s.querySelector('button')?.remove();
  if(c.kind==='sound'){
    park();playing=c.play;player.pause();player.src=whole[c.src]||c.src;player.currentTime=from;
    const done=()=>{if(playing!==c.play)return;clearTimeout(soundOff);soundOff=0;player.pause();s.classList.remove('on');ended()};
    soundOff=setTimeout(done,6e5);player.onended=()=>{player.onended=null;done()};
    const go=()=>player.play().then(()=>{if(playing!==c.play)return;s.classList.add('on');if(len){clearTimeout(soundOff);soundOff=setTimeout(done,len*1000)}});
    go().catch(()=>{if(playing===c.play)tapToPlay(go)});return;
  }
  if(vidFor!==c.src){vid.pause();vidFor=c.src;vid.src=whole[c.src]||c.src;vid.load()}
  playing=c.play;layIn(s);s.classList.add('on');vid.currentTime=from;until=len?from+len:0;
  vid.play().catch(()=>{if(playing===c.play)tapToPlay(()=>vid.play())});
}
const ended=n=>{if(preview)channel?.postMessage({ended:n||playing})};
let until=0;
vid.onended=()=>ended();
// A clip added whole stops at the end of the chosen piece
vid.addEventListener('timeupdate',()=>{if(until&&playing&&!vid.paused&&box&&box.id==='spot'&&vid.currentTime>=until){vid.pause();ended()}});

// ---- Clues that stay available until the round is answered
let cluesTimer;
function clues(c){
  $('cb').hidden=!c;document.body.classList.toggle('clued',!!c);
  if(!c){$('cs').hidden=true;return}
  if(!Array.isArray(c.q))c={...c,q:[]};
  $('cb').innerHTML=`Look back<span>: ${esc(c.n)}</span>`;if(!$('cs').hidden&&$('cs').dataset.id===c.id)return;
  $('cs').hidden=true;$('cs').dataset.id=c.id;$('cs').querySelector('h2').textContent=c.n;
  $('cs').querySelector('ol').innerHTML=c.q.map((t,i)=>`<li>${esc(t)}${me&&open(c.id)?field(c.id,i,''):''}</li>`).join('');fill($('cs'));
}
$('cb').onclick=()=>{if(frame?.clues){$('cs').hidden=true;$('cs').dataset.id='';clues(frame.clues)}$('cs').hidden=false;clearTimeout(cluesTimer);if(!me)cluesTimer=setTimeout(()=>{$('cs').hidden=true},60000)};
$('cs').querySelector('button').onclick=()=>{flush();$('cs').hidden=true};

// ---- Answering on this device
const open=id=>(frame?.open||[]).find(o=>o.id===id);
// Choices and questions seen so far, for the boxes on every page
const opts={},texts={};
function remember(f){
  const keep=(r,q,l)=>{if(Array.isArray(l)&&l.length>1)(opts[r]||={})[q]=l.slice(0,6).map(String);else if(opts[r])delete opts[r][q]},word=(r,q,t)=>{if(t)(texts[r]||={})[q]=String(t)};
  for(const o of f.open||[])if(Array.isArray(o.o))o.o.forEach((l,q)=>keep(o.id,q,l));
  if(!f.rid)return;
  if(f.k==='q'){if(f.o)keep(f.rid,f.i,f.o);word(f.rid,f.i,f.t)}
  if(Array.isArray(f.items))f.items.forEach((x,q)=>{if(x.o)keep(f.rid,q,x.o);word(f.rid,q,x.t)});
}
const able=()=>!!me&&!!frame?.phones&&!TV;
// A list whose choices can be tapped on this screen is drawn without them
let tapped=false;
function view(f){
  tapped=able()&&!!f.rid&&!!open(f.rid);if(!tapped)return f;
  if(f.k==='all'&&Array.isArray(f.items))return{...f,items:f.items.map(({o,...x})=>x)};
  return f;
}
const about=(r,q)=>`Answer to question ${+q+1}${texts[r]?.[q]?': '+texts[r][q]:''}`;
const choice=(t,i)=>`<button type="button" data-v="${esc(t)}" aria-pressed="false"><b>${'ABCDEF'[i]}</b><span>${esc(t)}</span></button>`;
// Turns the choices on a question's screen into buttons
function tiles(f){
  const u=$('root').querySelector('.opts'),l=opts[f.rid]?.[f.i];if(!u||!l)return;const d=document.createElement('div');
  d.className=u.className+' choose';d.dataset.r=f.rid;d.dataset.q=f.i;d.setAttribute('role','group');d.setAttribute('aria-label',about(f.rid,f.i));d.innerHTML=l.map(choice).join('')+'<i></i>';u.replaceWith(d);
}
const field=(r,q,label)=>opts[r]?.[q]?`<div class="choose" role="group" aria-label="${esc(about(r,q))}" data-r="${esc(r)}" data-q="${q}">${label?`<span>${label}</span>`:''}<div class="n${opts[r][q].length} ${opts[r][q].some(t=>t.length>16)?'long':''}">${opts[r][q].map(choice).join('')}</div><i></i></div>`
  :`<label class="af">${label?`<span>${label}</span>`:''}<input data-r="${esc(r)}" data-q="${q}" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${frame?.k==='q'?'done':'next'}" aria-label="${esc(about(r,q))}"><i></i></label>`;
function fill(box){
  box.querySelectorAll('input[data-r]').forEach(i=>{if(document.activeElement!==i)i.value=my[i.dataset.r]?.[i.dataset.q]||'';mark(i)});
  box.querySelectorAll('.choose').forEach(c=>{const v=my[c.dataset.r]?.[c.dataset.q]||'';c.querySelectorAll('[data-v]').forEach(b=>{const on=!!v&&plain(b.dataset.v)===plain(v);b.setAttribute('aria-pressed',on);if(on&&!b.querySelector('i'))b.append(c.querySelector('i'))});c.classList.toggle('set',!!c.querySelector('[aria-pressed=true]'));mark(c)});
}
const fillAll=()=>{for(const i of ['sheet','cs','ms','root'])fill($(i));nudge()};
function mark(e){
  const {r,q}=e.dataset,v=my[r]?.[q]||'',k=kept[r+'/'+q],s=(e.classList.contains('choose')?e:e.parentNode).querySelector('i');if(!s)return;
  const [c,w]=k==='shut'?['no','Too late']:v&&k===v?['in','In']:v?(late_.has(r+'/'+q)?['no','Not sent yet']:['go','Sending']):['',''];
  if(s.dataset.c===c)return;const pop=c==='in'&&s.dataset.c==='go';s.dataset.c=c;s.className=c+(pop?' pop':'');s.textContent=w;
  (e.classList.contains('choose')?e:e.parentNode).classList.toggle('ok',c==='in');if(pop)tellSr('Your answer is in');
}
const late_=new Set();
const waiting={};
let renewed=0,renew=()=>{};
function send(r,q){clearTimeout(waiting[r+'/'+q]);delete waiting[r+'/'+q];if(ws?.readyState===1&&me)ws.send(JSON.stringify({ans:{r,q:+q,t:my[r]?.[q]||''}}))}
function flush(){for(const k in waiting){const [r,q]=k.split('/');send(r,q)}}
// Keeps an answer on this device and sends it. One that isn't acknowledged is sent again on a new link
function answer(r,q,t,now){
  (my[r]||={})[q]=t;store.set(`quiz-answers-${code}`,my);const id=r+'/'+q;
  clearTimeout(waiting[id]);if(now)send(r,q);else waiting[id]=setTimeout(()=>send(r,q),400);
  late_.delete(id);setTimeout(()=>{if(kept[id]!=='shut'&&(my[r]?.[q]||'')!==(kept[id]||'')){late_.add(id);fillAll();if(ws?.readyState===1&&Date.now()-renewed>9000){renewed=Date.now();renew()}}},4500);
}
document.addEventListener('input',e=>{
  const d=e.target.dataset;if(!d?.r)return;
  answer(d.r,d.q,e.target.value);mark(e.target);nudge();
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.choose [data-v]');if(!b)return;const {r,q}=b.closest('.choose').dataset;
  answer(r,q,b.dataset.v,true);fillAll();
});
document.addEventListener('focusout',e=>{const d=e.target.dataset;if(d?.r&&waiting[d.r+'/'+d.q])send(d.r,d.q)});
let drawn='';
function sheet(){
  const f=frame||{},o=able()&&f.rid?open(f.rid):null;
  $('strip').hidden=!joined||!!preview||['intro','hal'].includes(f.k)||(f.k==='win'&&!ended_);if($('strip').hidden){$('menu').hidden=true;if(!$('tray').hidden)tray(false)}
  const free=!me&&f.phones&&!TV&&!as;$('mya').hidden=!able()&&!free;$('mya').textContent=free?'Join a team':'My answers';
  $('tchange').hidden=!able();
  if(tapped!==(able()&&!!o)&&(f.k==='q'&&f.o&&!f.ans||f.k==='all'&&f.items?.some(x=>x.o))&&!noisy()){last='';return put(f)}
  // Each question in a list has its box under it. Otherwise the boxes are in a sheet under the screen
  const list=!!o&&f.k==='all';document.body.classList.toggle('inline',list);
  if(list){document.querySelectorAll('#root .recap li').forEach((li,i)=>{if(i<o.k&&!li.querySelector('.af,.choose'))li.insertAdjacentHTML('beforeend',field(o.id,i,''))});fill($('root'))}
  const tile=$('root').querySelector('.opts.choose'),show=!!o&&!list&&!tile&&(f.k==='title'?!!f.boxes:f.k==='q'&&!f.ans),one=show&&f.k==='q';if(tile)fill($('root'));
  document.body.classList.toggle('boxes',show&&!one);document.body.classList.toggle('picks',!!tile||one&&!!opts[o.id]?.[f.i]);
  callButtons();
  const now=show?JSON.stringify([o.id,one?f.i:'all',one?0:o.k,one?opts[o.id]?.[f.i]:opts[o.id]]):'';nudge();
  if(now===drawn){fill($('sheet'));return}
  flush();drawn=now;$('sheet').hidden=!show;$('sheet').classList.toggle('one',one);
  $('sheet').innerHTML=!show?'':one?field(o.id,f.i,opts[o.id]?.[f.i]?'':'Your answer'):`<div class="many ${Object.keys(opts[o.id]||{}).length?'with':''}" style="--n:${Math.ceil(o.k/2)}">${Array.from({length:o.k},(_,i)=>field(o.id,i,i+1)).join('')}</div>`;
  fill($('sheet'));
  if(one&&!usesKeys&&matchMedia('(hover:hover) and (pointer:fine)').matches&&layer()===document.body&&$('ctl').hidden)$('sheet').querySelector('input')?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset?.r)return;
  e.preventDefault();e.stopPropagation();const a=[...e.target.closest('#sheet,#cs,#ms,#root').querySelectorAll('input[data-r]')],n=a[a.indexOf(e.target)+1];send(e.target.dataset.r,e.target.dataset.q);n?n.focus():e.target.blur();
},true);
// Shows what this team said beside each answer as it is revealed, with a tick where it plainly matches
const plain=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();
function close(a,b){
  if(a===b)return true;const lim=b.length>9?2:b.length>4?1:0;if(!lim||Math.abs(a.length-b.length)>lim||/\d/.test(b))return false;
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return p[b.length]<=lim;
}
function got(r,q,a){
  const s=plain(my[r]?.[q]);if(!s||!a)return false;if(opts[r]?.[q])return s===plain(a);
  return[a,...String(a).split(/\s*\/\s*|\s+or\s+/i)].map(plain).some(x=>x&&close(s,x));
}
const TICK='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500"/></svg>';
function yours(){
  const f=frame||{};
  document.querySelectorAll('.mine').forEach(e=>{
    const {r,q}=e.dataset,t=me&&f.phones?my[r]?.[q]:'',a=f.k==='q'?f.ans?.a:f.items?.[q]?.a,yes=!!t&&got(r,q,a),h=t?`<span>You said ${esc(t)}</span>${yes?TICK+'<b>Got it</b>':''}`:'';
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.classList.toggle('yes',yes)}
    if(f.k!=='q')return;e.parentNode.classList.toggle('said',!!t);
    e.parentNode.querySelectorAll('.opts li').forEach(l=>{const on=!!t&&plain(l.querySelector('span').textContent)===plain(t);if(on&&!l.querySelector('small'))l.insertAdjacentHTML('beforeend','<small>You</small>');else if(!on)l.querySelector('small')?.remove()});
  });
}
$('mya').onclick=()=>{
  if(!me)return pickTeam();
  flush();const rounds=(frame?.names||[]);
  $('ms').innerHTML=`<header><h2>${esc(me.n)}: my answers</h2><button>Back to the quiz</button></header>${rounds.filter(r=>open(r.id)||my[r.id]).map(r=>{const o=open(r.id),n=o?o.k:Math.max(0,...Object.keys(my[r.id]||{}).map(k=>+k+1));return `<section><h3>${esc(r.n)}${o?'':' <small>Closed</small>'}</h3>${Array.from({length:n},(_,i)=>`${texts[r.id]?.[i]?`<p class="qt">${i+1}. ${esc(texts[r.id][i])}</p>`:''}${o?field(r.id,i,texts[r.id]?.[i]?'':i+1):`<p><b>${texts[r.id]?.[i]?'':i+1}</b> ${esc(my[r.id]?.[i]||'No answer')}</p>`}`).join('')}</section>`}).join('')||'<p>Nothing to answer yet. Boxes appear here as each round starts.</p>'}`;
  $('ms').hidden=false;fill($('ms'));
};
$('ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v!==undefined)return;flush();$('ms').hidden=true};

// ---- Teams
let edit=false,pend='';
const mineCall=()=>store.get(`quiz-call-${code}`);
// The way in: a team, then the camera. Someone who has been here before goes back in with one press
function lobby(){
  if($('join').hidden)return;
  const t=store.get(`quiz-team-${code}`),teamed=!TV&&!!frame?.phones,back=!joined&&!edit&&(teamed?!!(t?.n||t?.watch):!!(mineCall()&&frame)),ask=teamed&&!back,some=teams.some(t=>t.n.trim()),how=mineCall()?.how;
  $('jt').textContent=joined?'Your team':frame?.k==='interval'?'The quiz':frame?.title||'Quiz';
  $('jb').hidden=!back;$('jb').textContent=t?.n&&teamed?`Welcome back, ${t.n}`:'Welcome back';
  $('team').hidden=$('watch').hidden=!ask;$('join').classList.toggle('ask',ask);
  $('tnew').textContent=some?'Or start a new team':'What’s your team called?';
  const l=some&&ask?`<p>Is your team here? Choose its name</p>${teams.filter(t=>t.n.trim()).map(t=>`<button data-t="${esc(t.id)}">${esc(t.n)}</button>`).join('')}`:'';
  if($('tlist').dataset.h!==l){$('tlist').dataset.h=l;$('tlist').innerHTML=l}
  $('in').textContent=joined?'Join this team':back?'Go back in':'Join the quiz';
  $('jc').hidden=!(back&&!TV)&&!(joined&&me);$('jc').textContent=joined?`Stay with ${me?.n}`:teamed?(callable()?'Change team or camera':'Change team'):'Change camera';
  $('jn').hidden=joined;$('jn').textContent=back&&how==='on'&&callable()?`Your ${mineCall().cam===false?'microphone':mineCall().mic===false?'camera':'camera and microphone'} will come back on.`:'Turn your sound on. You’ll want it.';
  steps($('join'),ask&&!joined&&callable()?0:-1);
}
const steps=(box,n)=>{const l=box.querySelector('.steps');l.hidden=n<0;l.innerHTML=['Team','Camera','Quiz'].map((t,i)=>`<li${i===n?' aria-current="step"':i<n?' class="done"':''}>${t}</li>`).join('')};
function pickTeam(){if(TV||preview||!frame?.phones)return;$('tm').textContent='';$('tname').value='';$('join').hidden=false;lobby()}
const teamOpen=()=>joined&&!$('join').hidden;
function pick(j){pend=j.n||teams.find(t=>t.id===j.id)?.n||'';enter(j);begin()}
$('tlist').onclick=e=>{const b=e.target.closest('[data-t]');if(b)pick({id:b.dataset.t})};
function named(){const n=$('tname').value.trim();if(n)return pick({n});quizIntro.wake();$('tm').textContent=teams.some(t=>t.n.trim())?'Choose your team, or type a new name.':'Type a name for your team first. Everyone in your home can share it.';$('tname').focus()}
$('tform').onsubmit=e=>{e.preventDefault();named()};
$('in').onclick=()=>$('team').hidden?begin():named();
$('jc').onclick=()=>{if(joined){$('join').hidden=true;return}edit=true;lobby()};
let asked=false,begin=()=>{};
$('watch').onclick=()=>{me=null;pend='';wants=null;store.set(`quiz-team-${code}`,{watch:1});begin();yours()};
$('tchange').onclick=()=>pickTeam();
let was_='',wants=null;
const enter=j=>{wants=j;if(ws?.readyState===1)ws.send(JSON.stringify({join:j}))};

// Asks for what hasn't been asked yet: a team, then the camera. The controls come first while they're open
function settleIn(){
  if(!joined||!$('ctl').hidden||teamOpen())return;
  if(!TV&&frame?.phones&&!me&&!wants&&!store.get(`quiz-team-${code}`)?.watch)pickTeam();else if(!asked&&callable()){asked=true;pickCall()}
}
// ---- Cameras and microphones
let canCall=false;
const callable=()=>canCall&&!!frame?.cams&&!preview&&!!window.RTCPeerConnection&&(TV||!!navigator.mediaDevices);
const noisy=()=>!player.paused||(!vid.paused&&!!box);
const fits=!!window.CSS?.supports?.('width','1cqw');
// Pictures fill the screen when there's no question on it, and move beside or above the quiz when there is. A person's own choice for each comes first
const wish={},phoneish=()=>innerWidth<=700||innerHeight<=480;
const bare=()=>['hold','title','card','interval'].includes(frame?.k)&&!(phoneish()&&document.body.classList.contains('boxes'));
function gallery(show){
  const b=bare(),on=show&&$('ctl').hidden&&(wish[b]??b),c=document.body.classList;
  $('gal').hidden=!show||!$('ctl').hidden;$('gal').textContent=on?'Smaller pictures':'Bigger pictures';
  c.toggle('gal',on);c.toggle('asks',on&&!b);c.toggle('invite',on&&b&&frame?.k==='hold'&&!!frame.join&&(innerWidth>=900||TV));arrange();
}
$('gal').onclick=()=>{const b=bare();wish[b]=!(wish[b]??b);menu(false);callButtons()};
// The number of columns that makes n pictures largest in a space
function largest(w,h,n,wide){
  let best=[0,1];
  for(let c=1;c<=Math.max(1,n);c++){const rows=Math.ceil(n/c),t=Math.min((w-6*(c-1))/c,(h-6*(rows-1))/rows*4/3);if(t>best[0]*(wide?.85:1)+.5)best=[t,c]}
  return[Math.max(0,Math.floor(best[0])),best[1],Math.ceil(n/best[1])];
}
// How much of the screen the pictures may have beside or above each kind of screen
function part(over){
  const f=frame||{},k=f.k,c=document.body.classList;
  if(!$('ctl').hidden)return over?.14:.18;
  if(over&&c.contains('boxes'))return open(f.rid)?.k>4||innerHeight<740||opts[f.rid]?.18:.3;
  if(over)return k==='q'?(f.m||f.am||f.o&&(f.o.length>4||f.o.some(x=>x.length>22))?.18:innerHeight<740?.24:f.o||c.contains('picks')?.3:.38):k==='board'?.32:.18;
  return k==='q'?(f.m||f.am?.26:TV?.3:.38):k==='board'?.36:k==='all'||k==='list'?(TV?.22:.25):.3;
}
let sized='';
function arrange(){
  const c=document.body.classList,f=$('faces'),s=document.documentElement.style,on=c.contains('cams')||c.contains('party'),n=f.children.length,one=f.classList.contains('one'),m=n-(one?1:0),H=innerHeight,W=innerWidth,over=W<H;
  c.toggle('over',over);if(c.contains('party')&&!n)return foot();if(!on||!n)return;
  const put=o=>{const k=JSON.stringify(o);if(k===sized)return;sized=k;for(const i in o)s.setProperty('--'+i,o[i]+'px')};
  if(c.contains('party')){const[t]=largest(W-12,H*(over?.26:.2),n);f.classList.toggle('tiny',t<230);put({tw:t});return foot()}
  if(c.contains('gal')){
    const w=f.clientWidth-12,h=f.clientHeight-12,tall=w<h;if(w<50||h<50)return;
    const[t]=one?largest(tall?w:w*.27-10,tall?h*.3:h,m):largest(w,h,n);
    f.dataset.tall=tall;f.classList.toggle('tiny',t<230);return put({tw:t,h:f.clientHeight});
  }
  const p=part(over)*(n===1&&!TV?.6:1),w=over?W-12:W*(one?Math.max(p,.32):p)-12,h=over?H*(one?Math.max(p,.36):p)-12:H-12;
  const fw=one?Math.floor(Math.min(w,(m?h*.68:h)*4/3)):0,left=one?h-fw*.75-6:h,[t,cols,rows]=m?largest(w,left,m,over):[0,1,0];
  f.classList.toggle('tiny',t<230);
  put({tw:t,fw,rail:Math.max(fw,cols*t+6*(cols-1))+12,band:Math.ceil(fw*.75+rows*t*.75+6*(rows-1+(one&&m?1:0))+12)});
}
// The winners' show keeps to the space above the pictures and the buttons
function foot(){
  const s=document.documentElement.style,strip=$('strip').offsetHeight,tray=$('tray').offsetHeight;s.setProperty('--strip',strip+'px');s.setProperty('--lift',strip+tray+'px');
  const p=document.body.classList.contains('cams')&&$('faces').children.length>0;quizIntro.above(strip+tray+(p?$('faces').offsetHeight:0),p);
}
{const o=new ResizeObserver(()=>arrange());for(const i of ['faces','strip','tray'])o.observe($(i))}addEventListener('resize',()=>{if(call)callButtons()});
const ICON=(d,off)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}${off?'<path d="M3 3l18 18"/>':''}</svg>`;
const MIC=off=>ICON('<path d="M9 5.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',off),CAM=off=>ICON('<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 11l5.500-3v8l-5.500-3z"/>',off);
const face=(b,h)=>{if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}};
function callButtons(){
  const s=call?.state,live=!!s?.on,room=$('strip').clientWidth||innerWidth,small=room<760,tight=room<($('cb').hidden?640:760);$('strip').classList.toggle('least',room<388);document.body.classList.toggle('slim',small);$('strip').classList.toggle('tight',tight);
  $('mic').hidden=!live||TV||!s.has;$('cam').hidden=!live||TV||tight||!s.has&&!s.cam;$('cam2').hidden=!live||TV||!tight||!s.has&&!s.cam;$('pics').hidden=!live;$('talk').hidden=!callable()&&!live;
  $('react').hidden=!Array.isArray(QZ.REACT)||!QZ.REACT.length;if(!$('react').hidden)face($('react'),`${QZ.REACT[1]?.svg||QZ.REACT[0].svg}<span>React</span>`);$('react').setAttribute('aria-label','React');
  if(live){
    face($('mic'),MIC(s.held||!s.mic)+(s.held?(small?'Muted':'Muted by the quizmaster'):(small?'Mic ':'Microphone ')+(s.mic?'on':'off')));$('mic').classList.toggle('live',s.mic&&!s.held);$('mic').disabled=s.held;if(s.lost?.mic&&!s.held)face($('mic'),MIC(true)+(small?'Mic lost':'Microphone lost: try again'));
    face($('cam'),CAM(!s.cam)+(s.cam?'Camera on':'Camera off'));$('cam2').textContent=s.cam?'Turn camera off':'Turn camera on';
    $('pics').textContent=s.pics?'Hide everyone':'Show everyone';
  }
  $('talk').textContent=TV?(live?'Choose pictures or voices':'Show everyone on this TV'):!live?'Join the call':s.has||s.cam?'Leave the call':'Turn on your camera and microphone';
  $('slow').hidden=!(live&&(s.slow||s.deaf))&&!muted;$('slow').textContent=live&&s.deaf?(small?'Tap to hear':'Tap to hear everyone'):live&&s.slow?(small?'Show pictures':'Pictures paused, slow connection: show'):small?'Sound off':'Sound is off: turn on';
  {const b=$('cb'),n=b.querySelector('span');b.classList.remove('brief');if(!b.hidden&&n&&n.scrollWidth>n.clientWidth+1)b.classList.add('brief')}
  const show=live&&s.pics&&s.people.length>0;
  gallery(show);
  if(document.body.classList.contains('cams')!==show&&(ended_||!noisy())){
    // Screens are measured against the space beside the pictures
    document.body.classList.toggle('cams',show);
    if(fits)for(const n of ['quiz','show']){const l=document.querySelector(`link[href^="${n}."]`);l.href=l.getAttribute('href').replace(/^\w+(\.beside)?\.css/,`${n}${show?'.beside':''}.css`)}
    arrange();
    if(!['intro','win','hal'].includes(frame?.k)&&frame&&$('root').firstElementChild){last='';put(frame)}
  }
}
// ---- Before going on the call: this device's own picture, and a level that moves with its microphone
let mirror=null,meter=0,wantCam=true,wantMic=true,looking=0,silentFor=0;
const audioKind=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};
function told(t){$('selfn').textContent=t}
function mirrorButtons(){
  const a=mirror?.getAudioTracks()[0],v=mirror?.getVideoTracks()[0];
  if(!mirror)$('dmic').hidden=$('dcam').hidden=true;$('pmic').hidden=!a;$('pcam').hidden=!v;$('level').hidden=!a;
  face($('pmic'),MIC(!wantMic)+(wantMic?'Microphone on':'Microphone off'));face($('pcam'),CAM(!wantCam)+(wantCam?'Camera on':'Camera off'));
  $('pmic').setAttribute('aria-pressed',wantMic);$('pcam').setAttribute('aria-pressed',wantCam);
  if(a)a.enabled=wantMic;if(v)v.enabled=wantCam;$('self').hidden=!v||!wantCam;$('level').classList.toggle('off',!wantMic);
  $('mirror').querySelector('b').textContent=(me?.n||pend||$('cname').value||'').replace(/^the /i,'').slice(0,1).toUpperCase();
}
async function look(){
  if(TV||mirror)return;const run=++looking,mine=store.get('quiz-devices')||{},exact=d=>d?{deviceId:{ideal:d}}:{},video={width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20},...(mine.cam?exact(mine.cam):{facingMode:'user'})},audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true,...exact(mine.mic)};
  told('Choose Allow if your browser asks about your camera and microphone.');mirrorButtons();audioKind('play-and-record');
  let got,why;for(const w of [{audio,video},{audio},{video}])try{got=await navigator.mediaDevices.getUserMedia(w);break}catch(e){why=e;if(e.name==='NotAllowedError')break}
  if(run!==looking)return got?.getTracks().forEach(t=>t.stop());
  if(!got){told('');$('cwhy').textContent=blocked(why);return}
  $('cwhy').textContent='';mirror=got;$('self').srcObject=got;$('self').play().catch(()=>{});
  const NOBODY='Nobody can see or hear you yet.',a=got.getAudioTracks()[0];
  told(a?`${NOBODY} Say hello: the green bar moves when your microphone hears you.`:`${NOBODY} No microphone was found.`);mirrorButtons();
  navigator.mediaDevices.enumerateDevices?.().then(l=>{if(run===looking)devices(l)}).catch(()=>{});
  if(a&&unlock())try{
    const n=beeps.createMediaStreamSource(got),m=beeps.createAnalyser(),d=new Uint8Array(m.fftSize=512);n.connect(m);silentFor=Date.now();
    clearInterval(meter);meter=setInterval(()=>{
      m.getByteTimeDomainData(d);let t=0;for(const x of d)t=Math.max(t,Math.abs(x-128));const l=Math.min(1,t/50);$('level').firstElementChild.style.transform=`scaleX(${wantMic?Math.max(.02,l):0})`;
      if(l>.06||!wantMic)silentFor=Date.now();else if(Date.now()-silentFor>9000){silentFor=Infinity;told('Nothing heard yet. Check that your microphone isn’t covered or muted.')}
    },90);
  }catch{}
}
// Which microphone and camera to use, where there's more than one
function devices(l){
  for(const [i,kind,k,t] of [['dmic','audioinput','mic',mirror?.getAudioTracks()[0]],['dcam','videoinput','cam',mirror?.getVideoTracks()[0]]]){
    const a=l.filter(d=>d.kind===kind&&d.deviceId&&d.label&&!['default','communications'].includes(d.deviceId)),now=t?.getSettings?.().deviceId;
    $(i).hidden=a.length<2||!t;$(i).innerHTML=a.map(d=>`<option value="${esc(d.deviceId)}"${d.deviceId===now?' selected':''}>${esc(d.label.replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/,''))}</option>`).join('');
    $(i).onchange=()=>{store.set('quiz-devices',{...store.get('quiz-devices'),[k]:$(i).value});dropMirror();look()};
  }
}
function dropMirror(keep){looking++;clearInterval(meter);$('self').srcObject=null;if(!keep)mirror?.getTracks().forEach(t=>t.stop());mirror=null}
$('pmic').onclick=()=>{wantMic=!wantMic;mirrorButtons()};$('pcam').onclick=()=>{wantCam=!wantCam;mirrorButtons()};
const blocked=e=>e?.name==='NotAllowedError'?'Your browser is blocking the camera. Press the icon beside the web address, allow Camera and Microphone, then press Join the call. Or choose Just watch and listen.':'No camera or microphone could be used. Close anything else that’s using them, such as Zoom, then press Join the call.';
function closeCall(){$('call').hidden=true;dropMirror();if(!call?.state.has)audioKind('playback')}
function pickCall(asker){
  if(!callable()||(call?.state.on&&!asker))return;$('cwhy').textContent='';
  // The same choice is made again after a reload
  const c=mineCall()||{};
  if(!asker&&c.how==='second')return;
  wantCam=asker||c.cam!==false;wantMic=asker||c.mic!==false;
  if(!asker&&(TV?['pics','voices']:['on','listen']).includes(c.how)&&(TV||me||pend||store.get('quiz-name'))){$('cname').value=store.get('quiz-name')||'';return joinCall(c.how)}
  $('cnbox').hidden=TV||!!me||!!pend;$('cname').value=store.get('quiz-name')||'';$('call').hidden=false;$('call').scrollTop=0;if(!TV)steps($('call'),!asker&&me||pend&&!asker?1:-1);look();
  // A television nobody touches starts with pictures
  clearTimeout(idle);idle=0;if(TV&&!asker){idle=setTimeout(untouched,25000);$('cwhy').textContent='Pictures come on by themselves if nobody chooses.'}
}
let idle=0;function untouched(){if(!idle)return;clearTimeout(idle);idle=0;if(!$('call').hidden)joinCall('pics')}
if(TV)addEventListener('keydown',()=>{if(idle){clearTimeout(idle);idle=0;$('cwhy').textContent=''}},true);
// Hands the next request for a camera the pictures and sound already in hand
const lend=s=>{const d=navigator.mediaDevices;d.getUserMedia=()=>{delete d.getUserMedia;return Promise.resolve(s)}};
async function joinCall(how){
  const name=me?me.n:pend||$('cname').value.trim();
  if(how==='on'&&!name){$('cwhy').textContent='Type your name first, so people know who they’re looking at.';$('cname').focus();return}
  if(!TV&&!me&&!pend&&name)store.set('quiz-name',name);
  const keep=()=>store.set(`quiz-call-${code}`,{how,cam:wantCam,mic:wantMic});
  call?.stop();
  if(how==='second'){keep();closeCall();callButtons();return}
  call||=QuizCall({code,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:noisy,boss:()=>false,changed:w=>{if(w==='off'||w==='full'){$('cwhy').textContent=w==='full'?'The call is full. You can still play the quiz.':'Cameras aren’t switched on for this quiz.';$('call').hidden=false}callButtons()}});
  call.up(ws?.readyState===1);
  if(TV){$('call').hidden=true;try{await call.start({name:'TV',media:false,tv:true,silent:how==='pics'});keep()}catch{}callButtons();return}
  $('cwhy').textContent=$('call').hidden?'':'Connecting…';
  try{
    if(how==='on'){
      if(!mirror&&!wantCam)mirror=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      if(mirror){const v=mirror.getVideoTracks()[0];mirror.getTracks().forEach(t=>{t.enabled=true});if(v&&!wantCam)v.stop();lend(new MediaStream(mirror.getTracks().filter(t=>t!==v||wantCam)));dropMirror(true)}
    }else dropMirror();
    const going=call.start({name:name||'Listening',media:how==='on'});setTimeout(()=>{if(how==='on'&&!wantMic&&call.state.mic)call.mic()});
    await going;$('call').hidden=true;$('cwhy').textContent='';keep();if(how!=='on')audioKind('playback');
  }catch(e){$('cnbox').hidden=!!me||!!pend;$('call').hidden=false;$('cwhy').textContent=blocked(e)}
  callButtons();
}
$('call').querySelector('form').onsubmit=e=>{e.preventDefault();joinCall('on')};
$('cname').oninput=()=>mirrorButtons();
$('call').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c&&c!=='on')joinCall(c)};
const chose=o=>store.set(`quiz-call-${code}`,{...mineCall(),...o});
$('mic').onclick=()=>{call.mic();chose({mic:call.state.mic});callButtons()};
$('cam').onclick=$('cam2').onclick=async()=>{menu(false);await call.cam();chose({cam:call.state.cam});callButtons()};
$('pics').onclick=()=>{menu(false);call.pictures();callButtons()};
$('talk').onclick=()=>{menu(false);const s=call?.state;if(!TV&&s?.on&&(s.has||s.cam)){call.stop();chose({how:'second'});audioKind('playback');callButtons()}else pickCall(true)};
$('slow').onclick=()=>{if(call?.state.on&&call.state.deaf)call.wake?.();else if(call?.state.slow){call.pictures();callButtons()}else hushed(false)};
setInterval(()=>{if(call?.state.on)callButtons()},1000);

// ---- A quizmaster who is playing on this device: the controls open here when it's their turn
let as='',who='',many=false,shutFor='';
const myKey=()=>{try{return(JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).find(q=>q.code===code)?.key||''}catch{return''}};
function controls(open){
  if(open===!$('ctl').hidden)return;
  $('ctl').hidden=!open;document.body.classList.toggle('ctl',open);
  if(open){const f=document.createElement('iframe');f.title='Quizmaster’s controls';f.src=`run.html?in=1#${code}-${myKey()}`;$('ctl').append(f)}else $('ctl').querySelector('iframe')?.remove();
  mineBar();callButtons();sheet();if(!open)settleIn();
}
function mineBar(){$('qm').hidden=!as||TV||!!preview;$('qm').textContent=$('ctl').hidden?(as===who&&many?'Your turn: open the controls':'Controls'):'Back to the quiz';$('qm').classList.toggle('now',as===who&&many&&$('ctl').hidden)}
// The controls open and close by themselves as turns change, unless they're open on another screen
function turned(m){
  const was=who;who=m.who;many=m.many;mineBar();
  if(!as||!many||!joined||TV||was===who)return;
  if(who===as&&!m.open)controls(true);else if(who!==as&&was===as)controls(false);
}
$('qm').onclick=()=>controls($('ctl').hidden);

// ---- Interval countdown, with a bell when it reaches nought
let rung='';
setInterval(()=>{
  const e=document.querySelector('.count[data-end]');if(!e)return;
  const s=Math.max(0,Math.ceil((e.dataset.end-skew-Date.now())/1000)),b=$('interval'),nag=document.querySelector('.nag'),w=(frame?.lines||[]).map(String).filter(Boolean);
  e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  b.classList.toggle('late',!s&&!!w.length);
  if(s){rung=e.dataset.end;nag.textContent='';return}
  if(rung===e.dataset.end){rung='';quizIntro.bell()}
  if(!w.length)return;
  const t=w[Math.floor((Date.now()-e.dataset.end)/3000)%w.length];
  if(nag.textContent!==t){nag.textContent=t;nag.style.animation='none';nag.offsetWidth;nag.style.animation=''}
},200);
// ---- Words for screen readers, and small sounds
let srT;function tellSr(t){clearTimeout(srT);$('said').textContent='';srT=setTimeout(()=>{$('said').textContent=t},60)}
let beeps=null;
function unlock(){try{beeps||=new(window.AudioContext||window.webkitAudioContext)();if(beeps.state!=='running')beeps.resume()}catch{}return!!beeps}
function beep(f,at,len,loud){
  if(muted||!joined||beeps?.state!=='running')return;const t=beeps.currentTime+at,o=beeps.createOscillator(),g=beeps.createGain();
  o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(beeps.destination);o.start(t);o.stop(t+len+.02);
}

// ---- Countdown. skew: how far this device's clock is behind the quizmaster's, from the service's clock, then from a countdown that starts while this page is watching
let timing=null,skew=0,fresh=true,shownS=-1;
function clock(t){
  const end=+t?.end||0,len=Math.max(1,+t?.len||0);
  if(!end){if(timing&&!$('clock').hidden){$('clock').hidden=true;document.body.classList.remove('ticking')}return}
  if(timing?.raw!==end){
    if(!fresh&&(!timing||Date.now()>timing.end)){const d=end-Date.now()-len*1000;skew=Math.abs(d)>2000?d:0}
    timing={raw:end,end:end-skew,len,said:0};shownS=-1;
  }
  timing.len=len;countdown();
}
function countdown(){
  if(!timing||!frame?.timer)return;const left=timing.end-Date.now(),s=Math.max(0,Math.ceil(left/1000)),c=$('clock');
  const old=left<-60000||['intro','win','hal'].includes(frame.k);if(c.hidden!==old){c.hidden=old;document.body.classList.toggle('ticking',!old)}if(old||s===shownS)return;
  const was=shownS;shownS=s;c.querySelector('b').textContent=s?`${s>59?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s}`:'Time’s up';c.classList.toggle('last',s<=5);c.classList.toggle('done',!s);
  c.querySelector('i').style.transform=`scaleX(${Math.min(1,s/timing.len)})`;
  if(was<0)tellSr(s?`${s} seconds to answer`:'');else if(s===10)tellSr('10 seconds left');
  if(was>s&&s>0&&s<=5)beep(660,0,.09,.07);
  if(was>0&&!s){beep(523,0,.3,.09);beep(392,.18,.5,.09);tellSr('Time’s up')}
  nudge();
}
setInterval(countdown,200);
// While time is running, says quietly which questions this team hasn't answered
function nudge(){
  const n=$('nudge'),o=able()&&timing&&!$('clock').hidden&&frame?.rid&&!frame.ans?open(frame.rid):null,s=shownS;
  const gap=o?Array.from({length:o.k},(_,i)=>i).filter(i=>!(my[o.id]?.[i]||'').trim()):[],safe=!!o&&!gap.length&&Array.from({length:o.k},(_,i)=>i).every(i=>kept[o.id+'/'+i]===my[o.id][i]);
  n.hidden=!o||!(safe||gap.length&&s<=Math.max(10,timing.len/2));if(n.hidden)return;
  n.disabled=safe;n.dataset.r=o.id;n.dataset.q=gap.includes(frame.i)?frame.i:gap[0]??'';
  n.textContent=safe?(o.k>1?'Your answers are in':'Your answer is in'):gap.length===1?(frame.k==='q'&&gap[0]===frame.i?'No answer yet':`No answer to ${gap[0]+1}`):gap.length<4?`No answers to ${gap.slice(0,-1).map(i=>i+1).join(', ')} and ${gap[gap.length-1]+1}`:`${gap.length} without an answer`;
}
$('nudge').onclick=()=>{
  const {r,q}=$('nudge').dataset,find=b=>[...$(b).querySelectorAll('input[data-r],.choose')].find(e=>e.dataset.r===r&&e.dataset.q===q);let e=find('sheet')||find('root');
  if(!e){$('mya').onclick();e=find('ms')}
  e?.scrollIntoView({block:'center'});(e?.matches('.choose')?e.querySelector('button'):e)?.focus();
};

// ---- Reactions rise from the picture of whoever sent them, or from the edge of the screen
let up=0;
function floatUp({k,n}){
  const r=QZ.REACT?.[k];if(!r||!joined||preview||['intro','hal'].includes(frame?.k)||(frame?.k==='win'&&!ended_)||up>=(TV?6:12)||!$('ctl').hidden)return;
  const p=call?.state.on&&call.state.pics?call.state.people.find(p=>p.n===n):null,f=p&&[...$('faces').children].find(f=>f.dataset.id===p.id),b=f?.getBoundingClientRect(),on=b&&b.width>40&&b.right>0&&b.left<innerWidth;
  const d=document.createElement('div'),z=on?Math.max(34,Math.min(120,b.width*.42)):Math.max(48,Math.min(innerWidth,innerHeight)*.1);d.className=on?'float':'float edge';
  d.innerHTML=r.svg+(!on&&n&&n!=='TV'?`<span>${esc(n)}</span>`:'');
  const x=on?b.left+b.width*(.2+Math.random()*.6)-z/2:innerWidth-z-14-Math.random()*z*.6,y=on?b.bottom-z*1.1:($('strip').hidden?innerHeight:$('strip').getBoundingClientRect().top)-z*1.6;
  d.style.cssText=`left:${x}px;top:${y}px;--z:${z}px;--rise:${on?-Math.max(z*.7,b.height*.55):-innerHeight*.3}px;--lean:${(Math.random()-.5)*30}deg`;
  up++;$('floats').append(d);setTimeout(()=>{d.remove();up--},on?1900:2500);
}
function tray(open){
  $('tray').hidden=!open;document.body.classList.toggle('trayed',open);$('react').setAttribute('aria-expanded',open);
  if(open&&!$('tray').firstChild)$('tray').innerHTML=QZ.REACT.slice(0,8).map((r,i)=>`<button data-k="${i}" aria-label="${esc(r.n)}" title="${esc(r.n)}">${r.svg}</button>`).join('');
  if(usesKeys&&!document.body.classList.contains('calm'))(open?$('tray').firstChild:$('react')).focus();if(open)trayIdle();arrange();
}
$('react').onclick=()=>tray($('tray').hidden);
$('tray').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&ws?.readyState===1){ws.send(JSON.stringify({react:+b.dataset.k}));b.classList.remove('sent');b.offsetWidth;b.classList.add('sent');trayIdle()}};
// Reactions close by themselves a while after the last one
let trayT;function trayIdle(){clearTimeout(trayT);trayT=setTimeout(()=>{if($('tray').hidden)return;if($('tray').matches(':hover,:focus-within')&&matchMedia('(hover:hover)').matches)return trayIdle();tray(false)},9000)}
function menu(open){$('menu').hidden=!open;$('tools').setAttribute('aria-expanded',open);if(open)$('menu').querySelector('button:not([hidden])')?.focus();else if(usesKeys)$('tools').focus()}
$('tools').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{if(!$('menu').hidden&&!e.target.closest('#menu,#tools'))menu(false);else if(e.target.closest('#menu')&&e.target.closest('button'))$('menu').hidden=true});
// Once the winners' names are up, everyone's pictures take the dancers' place, with the buttons under them
let ended_=false;
setInterval(()=>{
  if(ended_||!joined||preview||frame?.k!=='win'||!document.querySelector('#show .champ'))return;
  ended_=true;document.body.classList.add('party');sheet();arrange();
},1500);

// ---- A picture of the final results to keep
let photo=null;
function saving(f){
  const on=f.k==='board'&&!!f.last&&!TV&&!preview&&(f.rows||[]).some(r=>+r.s>0);$('save').hidden=!on;photo=null;
  if(on)picture(f).then(b=>{if(frame===f||frame?.last)photo=b}).catch(()=>{$('save').hidden=true});
}
async function picture(f){
  const t=QZ.theme(f.theme),fam=t.fam,W=1080,rows=f.rows.slice(0,20),more=f.rows.length-rows.length,rh=Math.max(58,Math.min(118,1000/Math.max(6,rows.length))),H=Math.round(430+rows.length*rh+(more?50:0)+110),c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=W;c.height=H;try{await Promise.race([document.fonts.load(`800 60px ${fam}`,'Aa1'),new Promise(r=>setTimeout(r,2500))])}catch{}
  const font=(z,s=1)=>{g.font=`800 ${z*s}px ${fam}, Gabarito, "Trebuchet MS", sans-serif`},squeeze=(x,z,w,s)=>{font(z,s);while(z>18&&g.measureText(x).width>w)font(z-=2,s);return z};
  const cut=(x,w)=>{x=String(x);if(g.measureText(x).width<=w)return x;while(x.length>2&&g.measureText(x+'…').width>w)x=x.slice(0,-1);return x.trim()+'…'};
  g.fillStyle=t.base;g.fillRect(0,0,W,H);
  // The top is the look's sky, with a ray for each of its colours
  const sky=g.createLinearGradient(0,0,0,360);t.sky.forEach((s,i)=>sky.addColorStop(i/2,s));g.fillStyle=sky;g.fillRect(0,0,W,350);
  g.save();g.beginPath();g.rect(0,0,W,350);g.clip();g.globalAlpha=.13;g.fillStyle='#fff';for(let i=0;i<14;i++){g.beginPath();g.moveTo(W/2,420);g.arc(W/2,420,900,Math.PI+i*Math.PI/14,Math.PI+(i+.5)*Math.PI/14);g.fill()}g.restore();
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=t.ink||'#fff';const top=t.ink||'#fff',name=String(f.title||'Quiz');
  squeeze(name,92,W-120,t.fs);g.fillText(name,W/2,150);
  const best=rows.filter(r=>+r.s===+rows[0].s).map(r=>r.n),champ=best.join(' and ');font(34);g.globalAlpha=.9;g.fillText(best.length>1?'Joint winners':'Winners',W/2,212);g.globalAlpha=1;
  const z=squeeze(champ,74,W-200,t.fs);const w=Math.min(W-120,g.measureText(cut(champ,W-200)).width+80);
  g.fillStyle=t.acc;round(g,(W-w)/2,236,w,104,20);g.fill();g.fillStyle=t.on;g.fillText(cut(champ,W-200),W/2,288+z*t.fs*.34);
  g.textBaseline='middle';const most=+rows[0].s||1,cols=t.pal.map(p=>p[0]).filter(c=>c.toLowerCase()!==t.acc.toLowerCase()&&c!==t.base);
  rows.forEach((r,i)=>{
    const y=390+i*rh,h=rh-12,first=+r.s===most,bg=cols[i%cols.length];g.fillStyle='#ffffff1c';round(g,60,y,W-120,h,14);g.fill();
    g.fillStyle=first?t.acc:bg;round(g,60,y,Math.max(16,(W-120)*Math.max(0,+r.s)/most),h,14);g.save();g.globalAlpha=first?1:.95;g.fill();g.restore();
    // Names sit on a dark plate so that they read on every colour
    const q=Math.min(46,h*.5);font(q);g.textAlign='left';const l=cut(`${r.p}  ${r.n}`,W-360),lw=g.measureText(l).width;g.fillStyle='#000000b8';round(g,74,y+h*.14,lw+36,h*.72,10);g.fill();g.fillStyle='#fff';g.fillText(l,92,y+h/2+2);
    g.textAlign='right';const sw=g.measureText(String(+r.s)).width;g.fillStyle='#000000b8';round(g,W-110-sw,y+h*.14,sw+36,h*.72,10);g.fill();g.fillStyle='#fff';g.fillText(String(+r.s),W-92,y+h/2+2);
  });
  g.textAlign='center';g.fillStyle='#fff';font(30);if(more)g.fillText(`and ${more} more`,W/2,390+rows.length*rh+20);g.globalAlpha=.8;g.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),W/2,H-56);
  return new Promise((yes,no)=>c.toBlob(b=>b?yes(b):no(new Error('blob')),'image/png'));
}
function round(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
$('save').onclick=async()=>{
  const say=t=>{$('save').textContent=t;setTimeout(()=>{$('save').textContent='Save a picture of the results'},2500)};
  try{
    const b=photo||await picture(frame),name=`${String(frame.title||'Quiz').replace(/[^\w ]+/g,'').trim()||'Quiz'} results.png`,file=new File([b],name,{type:'image/png'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]});
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);say('Saved');
  }catch(e){if(e.name!=='AbortError')say('That didn’t work. Try again.')}
};

// ---- An on-screen keyboard: the page keeps to the space above it
const view_=window.visualViewport;
function typingRoom(){
  const t=document.activeElement?.tagName==='INPUT',up=t&&view_.scale<1.05&&innerHeight-view_.height>110,c=document.body.classList;
  document.documentElement.style.setProperty('--room',up?view_.height+'px':'100%');if(c.contains('kb')!==up)c.toggle('kb',up);
  if(up){if(scrollY||view_.offsetTop)scrollTo(0,0);if(!document.activeElement.closest('#sheet.one'))document.activeElement.scrollIntoView({block:'center'})}
}
if(view_&&!TV){view_.addEventListener('resize',typingRoom);view_.addEventListener('scroll',()=>{if(document.body.classList.contains('kb')&&view_.offsetTop)scrollTo(0,0)});document.addEventListener('focusout',()=>setTimeout(typingRoom,250))}

// ---- Remote control: arrows move between buttons or scroll, OK presses
const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const layer=()=>['join','ask','call','sc','cs','ms','menu'].map($).find(e=>!e.hidden)||document.body;
const choices=()=>[...(($('front')&&!$('front').hidden)?$('front'):layer()).querySelectorAll('button,input')].filter(b=>!b.disabled&&b.id!=='zoom'&&seen(b));
let usesKeys=TV;
// A television shows only the quiz and the people until the remote is used. The first press brings the buttons back
let touched=Date.now();
const restless=()=>!joined||layer()!==document.body||!$('front').hidden||!!$('spot')?.querySelector('button')||!!document.querySelector('#show .snd')||call?.state.deaf||!$('ask').hidden;
function calm(on){$('hint').hidden=!on||frame?.k!=='hold';if(document.body.classList.contains('calm')===on)return;document.body.classList.toggle('calm',on);if(on){if(!$('tray').hidden)tray(false);document.activeElement?.blur()}else choose();arrange()}
if(TV&&!preview){
  setInterval(()=>calm(!restless()&&Date.now()-touched>6000),500);
  addEventListener('keydown',e=>{touched=Date.now();if(!document.body.classList.contains('calm')||e.key==='Escape')return;calm(false);e.preventDefault();e.stopImmediatePropagation()},true);
  for(const t of ['pointermove','pointerdown'])addEventListener(t,()=>{touched=Date.now();calm(false)});
}
function choose(){
  if(!usesKeys||preview||document.body.classList.contains('calm'))return;
  const c=choices();if(c.length&&!c.includes(document.activeElement))(c.find(b=>b.id==='scb')||c.find(b=>b.matches('.solid,.choose [aria-pressed=true]'))||c.find(b=>!b.matches('.big,#cb'))||c[0]).focus({preventScroll:true});
}
new MutationObserver(()=>requestAnimationFrame(choose)).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
function step(k){
  const c=choices(),at=document.activeElement,v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1;
  if(!c.includes(at)){choose();if(c.length>0&&c.includes(document.activeElement)&&!v)return}
  const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
  if(c.includes(at)){
    const [x,y]=mid(at);let best=null,low=1e9;
    for(const b of c){if(b===at)continue;const [p,q]=mid(b),along=(v?q-y:p-x)*s,side=Math.abs(v?p-x:q-y);if(along<8)continue;const d=along+side*2;if(d<low){low=d;best=b}}
    if(best){best.focus();best.scrollIntoView({block:'nearest'});return}
  }
  if(v){const box=[$('sc'),$('cs'),...document.querySelectorAll('.recap')].find(e=>seen(e)&&e.scrollHeight>e.clientHeight+4);box?.scrollBy({top:s*box.clientHeight*.6,behavior:'smooth'})}
}
addEventListener('keydown',e=>{
  if(preview||e.altKey||e.ctrlKey||e.metaKey)return;
  const typing=e.target.tagName==='INPUT';
  // The letter of a choice picks it
  const pick=!typing&&layer()===document.body&&document.body.classList.contains('picks')&&/^[a-f]$/i.test(e.key)&&document.querySelectorAll('#root .opts [data-v],#sheet .choose [data-v]')[e.key.toLowerCase().charCodeAt(0)-97];if(pick){pick.click();pick.focus();return}
  if(/^Arrow/.test(e.key)&&!(typing&&/Left|Right/.test(e.key))){usesKeys=true;e.preventDefault();step(e.key)}
  else if(typing&&e.key!=='Escape')return;
  else if((e.key==='Enter'||e.key===' '||e.keyCode===23)&&!choices().includes(document.activeElement)){usesKeys=true;const c=choices();if(c.length){e.preventDefault();choose();if(c.length===1)c[0].click()}}
  else if(e.key==='Escape'&&back())e.preventDefault();
});
// Back closes whatever is open, and asks once before leaving the quiz
let leaving=0;
function back(){
  if(!$('menu').hidden){menu(false);return true}
  if(!$('call').hidden){closeCall();return true}
  for(const i of ['cs','ms','zoom'])if(!$(i).hidden){flush();$(i).hidden=true;return true}
  if(teamOpen()&&me){$('join').hidden=true;return true}
  if(!$('sc').hidden){closeCheck();return true}
  if(!$('tray').hidden){tray(false);return true}
  if(!code||!joined||Date.now()-leaving<4000)return false;
  leaving=Date.now();$('leave').hidden=false;setTimeout(()=>{$('leave').hidden=true},4000);return true;
}
window.grifflixTV={back:()=>back()?'done':'back',key(){}};
// The screen stays on during the quiz
let lock=null;
async function keepAwake(){
  try{app?.playing(true)}catch{}
  try{if(!document.hidden&&(!lock||lock.released))lock=await navigator.wakeLock?.request('screen')}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code)keepAwake()});
addEventListener('pagehide',()=>{flush();try{app?.playing(false)}catch{}});

// ---- Links: from the quizmaster's page to its preview, and from the live service to players
let channel;
function watch(name){
  channel=new BroadcastChannel('quiz-maker-'+name);code=name.split('/')[0];
  let heard=0;const hush=()=>{player.muted=vid.muted=/quiet/.test(location.search)||Date.now()-heard<11000};
  channel.onmessage=e=>{const d=e.data;if(d.joined){heard=Date.now();hush()}else if(d.left){heard=0;hush();channel.postMessage({who:1})}else if(d.frame)put(d.frame)};
  channel.postMessage({who:1});setInterval(()=>{channel.postMessage({who:1});hush()},4000);hush();
  if(!/quiet/.test(location.search))quizIntro.load();
  channel.postMessage({hello:1});
}
function play(c){
  code=c;$('root').innerHTML='<p id="wait">Waiting for the quizmaster</p>';
  my=store.get(`quiz-answers-${code}`)||{};
  quizIntro.load();
  const near=new BroadcastChannel('quiz-maker-'+code);
  near.onmessage=e=>{if(e.data.who&&joined)near.postMessage({joined:1})};
  addEventListener('pagehide',()=>near.postMessage({left:1}));
  let seenAt=0,timer,other=false,missed=0;
  const connect=()=>{
    clearTimeout(timer);
    const w=ws=new WebSocket(`${LIVE}/${other?'?live=':'live/'}${code}`);let met=false;seenAt=Date.now();
    w.onopen=()=>{met=true;const k=TV?'':myKey();if(k)w.send(JSON.stringify({as:k}));seenAt=Date.now();$('lost').hidden=true;call?.up(true);fresh=true;const t=wants||store.get(`quiz-team-${code}`);if(t?.n||t?.id)enter(t.id?{id:t.id,n:t.n}:{n:t.n})};
    w.onmessage=e=>{
      seenAt=Date.now();if(e.data==='pong')return;
      const m=JSON.parse(e.data);
      if(m.rtc){call?.hear(m.rtc);return}
      if(m.react){floatUp(m.react);return}
      if('as'in m){
        as=m.as;
        if(m.key)try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code,key:m.key,title:frame?.title||'',n:m.n},...l.filter(q=>q.code!==code||q.key!==m.key)]))}catch{}
        mineBar();return;
      }
      if('offer'in m){
        $('ask').hidden=!m.offer||!joined;
        if(m.offer){$('askt').textContent=`${m.offer.n} would like you to run ${m.offer.round||'this round'}`;$('ask').onclick=e=>{const a=e.target.dataset.a;if(!a)return;$('ask').hidden=true;ws.send(JSON.stringify({[a]:m.offer.id}))}}
        return;
      }
      if('who'in m){turned(m);return}
      if(m.now&&!timing){const d=m.now-Date.now();skew=Math.abs(d)>2000?d:0}
      if('call'in m){canCall=m.call;lobby()}
      if(m.teams){teams=m.teams;if(me){const t=teams.find(t=>t.id===me.id);if(t)me.n=t.n;else{was_=me.id;me=null;store.set(`quiz-team-${code}`,null);if(joined)pickTeam()}}if(!me&&was_&&teams.some(t=>t.id===was_)){const id=was_;was_='';enter({id})}lobby()}
      if(m.cleared){my={};kept={};store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours()}
      if('team'in m){
        wants=null;
        if(m.team){
          const same=store.get(`quiz-team-${code}`)?.id===m.team.id;
          me={id:m.team.id,n:m.team.n};store.set(`quiz-team-${code}`,me);if(call?.state.on)call.rename(m.team.n);else if(joined&&!asked&&callable()&&!teamOpen()){asked=true;pickCall()}
          // Anything typed while the link was down is sent again
          const late=same?my:{};my=m.mine||{};
          for(const r in my)for(const q in my[r])kept[r+'/'+q]=my[r][q];
          for(const r in late)if(open(r))for(const q in late[r])if((my[r]?.[q]||'')!==late[r][q]){(my[r]||={})[q]=late[r][q];send(r,q)}
          store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours();lobby();if(frame)clues(frame.clues);
        }
      }
      if(m.kept){kept[m.kept.r+'/'+m.kept.q]=m.kept.t;fillAll()}
      if(m.shut){kept[m.shut.r+'/'+m.shut.q]='shut';fillAll()}
      if(m.ans){(my[m.ans.r]||={})[m.ans.q]=m.ans.t;kept[m.ans.r+'/'+m.ans.q]=m.ans.t;store.set(`quiz-answers-${code}`,my);fillAll()}
      if(m.frame){const was=frame?.phones;const first=!was;put(m.frame);fresh=false;if(first||!asked)settleIn()}
    };
    w.onclose=e=>{if(w!==ws)return;if(!met)other=!other;call?.up(false);if(e.code===4004){$('lost').textContent='This quiz has been deleted';$('lost').hidden=false;return}missed=met?0:missed+1;$('lost').textContent=missed>2?`Still trying to connect. Check your internet, or reload the page. (${e.reason||'code '+e.code})`:'Reconnecting… Your answers are safe here.';$('lost').hidden=false;clearTimeout(timer);timer=setTimeout(connect,1000+Math.random()*2000)};
  };
  renew=()=>{const w=ws;ws=null;w?.close();call?.up(false);connect()};
  setInterval(()=>{if(ws?.readyState===1){if(Date.now()-seenAt>25000)renew();else ws.send('ping')}},8000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(ws?.readyState!==1||Date.now()-seenAt>12000))renew()});
  addEventListener('online',renew);addEventListener('offline',()=>{$('lost').hidden=false});
  connect();
  $('join').hidden=false;lobby();keepAwake();choose();
  begin=()=>{
    const first=!joined;joined=true;edit=false;$('join').hidden=true;
    if(!first){sheet();return}
    near.postMessage({joined:1});quizIntro.wake();unlock();try{speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch{}
    if(!playing&&!app){vidFor='';vid.src='blank.mp4';vid.play().catch(()=>{}).then(()=>{if(!playing&&$('sc').hidden)clip(latest)})}
    if(as&&many&&who===as){const w=who;who='';turned({who:w,many,open:false})}keepAwake();if(app)clip(latest);sheet();
    if(callable()){asked=true;pickCall()}
  };
  document.addEventListener('click',()=>quizIntro.wake());
  $('root').onclick=e=>{const i=e.target.closest('figure img');if(i){$('zoom').innerHTML=`<img src="${i.getAttribute('src')}" alt="">`;$('zoom').hidden=false}};
  $('zoom').onclick=()=>{$('zoom').hidden=true};
}
window.quizPlay={play,watch,preview,choose};
if(preview)watch(preview);
}
