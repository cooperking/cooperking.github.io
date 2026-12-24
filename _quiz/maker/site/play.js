// The players' page: joins a quiz by its code, shows each screen the quizmaster sends, and takes answers
{
const $=i=>document.getElementById(i),{esc,src,render,wear}=QZ;
const preview=new URLSearchParams(location.search).get('preview');
const API=QZ.API,LIVE=API.replace(/^http/,'ws');
let code='',last='',first=true,frame=null,muted=false,ws=null,keep=[],me=null,teams=[],my={},kept={},joined=false;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

function put(f){
  if(!f||typeof f!=='object')return;
  frame=f;wear(f.theme);document.title=String(f.title||'Quiz');$('jt').textContent=f.title||'Quiz';
  if(Array.isArray(f.ahead))fetchClips(f.ahead.map(m=>src(code,m)).filter(Boolean));
  if(Array.isArray(f.pics)&&!keep.some(i=>i.busy))for(const m of f.pics.slice(0,120)){const u=src(code,m);if(u&&!keep.some(i=>i.src===u)){const i=new Image();i.src=u;keep.push(i)}}
  const joining=first;first=false;
  const c=f.clip?{...f.clip,src:src(code,f.clip.m||{}),kind:f.clip.m?.k}:null;
  const now=JSON.stringify([f.k,f.at,f.title,f.theme,f.c,f.r,f.i,f.t,f.m,f.am,f.ans,f.items,f.rows,f.h,f.p,f.top,f.back,f.end,f.lines,f.eg,f.pic]);
  if(now===last){if(f.check&&f.check!==checked){checked=f.check;soundCheck()}sheet();clues(f.clues);return clip(c)}
  setTimeout(callButtons);
  checked=f.check;closeCheck();park();last=now;
  clues(f.clues);$('scb').hidden=true;$('zoom').hidden=true;
  if(['intro','win','hal'].includes(f.k)){
    $('root').innerHTML='';document.body.style.cssText='';sheet();
    const age=Math.max(0,(Date.now()-f.at)/1000),from=joining&&age>3?age:0;
    if(f.k==='hal')return quizIntro.hal(Math.min(from,quizIntro.HALEND),String(f.name||''),String(f.want||''));
    return quizIntro.start({...f.cfg,theme:f.theme,title:f.title},f.k==='win'?Math.min(from,40):from?Math.min(from,quizIntro.END-quizIntro.PRE+quizIntro.lead(f.cfg).q+1):0,f.k==='win'?f.win:undefined);
  }
  quizIntro.stop();
  const p=render(f,code,document.body.classList.contains('cams'));
  document.body.style.cssText=p.css;$('root').innerHTML=p.h;
  $('scb').hidden=f.k!=='hold'||!!preview;
  if(TV&&f.cams&&f.k==='hold')$('root').querySelector('#hold p')?.insertAdjacentHTML('afterend','<p class="tvcam">To be seen and heard, join on a phone or laptop too.</p>');
  if(f.k==='list')requestAnimationFrame(()=>[...document.querySelectorAll('#root .recap li:has(strong)')].at(-1)?.scrollIntoView({block:'nearest'}));else scrollTo(0,0);yours();sheet();clip(c);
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
function hushed(on){muted=on;player.muted=vid.muted=on;call?.muffle(on);$('mute').textContent=on?'Sound off':'Sound on';$('mute').setAttribute('aria-pressed',on)}
$('mute').onclick=()=>hushed(!muted);
// Sound check: half the tune as music, the other half as a film clip
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function closeCheck(){checkRun++;if($('sc').hidden)return;$('sc').hidden=true;vid.pause();vid.onended=ended;appStop();layOff()}
async function soundCheck(){
  if(!$('join').hidden&&!preview)return;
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
$('scb').onclick=$('sa').onclick=soundCheck;$('sx').onclick=closeCheck;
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
  if(!s||playing===c.play||(!$('join').hidden&&!preview))return;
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
  $('cb').innerHTML=`<span>Look back: </span>${esc(c.n)}`;if(!$('cs').hidden&&$('cs').dataset.id===c.id)return;
  $('cs').hidden=true;$('cs').dataset.id=c.id;$('cs').querySelector('h2').textContent=c.n;
  $('cs').querySelector('ol').innerHTML=c.q.map((t,i)=>`<li>${esc(t)}${me&&open(c.id)?field(c.id,i,''):''}</li>`).join('');fill($('cs'));
}
$('cb').onclick=()=>{if(frame?.clues){$('cs').hidden=true;$('cs').dataset.id='';clues(frame.clues)}$('cs').hidden=false;clearTimeout(cluesTimer);if(!me)cluesTimer=setTimeout(()=>{$('cs').hidden=true},60000)};
$('cs').querySelector('button').onclick=()=>{flush();$('cs').hidden=true};

// ---- Answering on this device
const open=id=>(frame?.open||[]).find(o=>o.id===id);
const field=(r,q,label)=>`<label class="af">${label?`<span>${label}</span>`:''}<input data-r="${esc(r)}" data-q="${q}" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="Answer to question ${q+1}"><i></i></label>`;
function fill(box){box.querySelectorAll('input[data-r]').forEach(i=>{if(document.activeElement!==i)i.value=my[i.dataset.r]?.[i.dataset.q]||'';mark(i)})}
function mark(i){const {r,q}=i.dataset,v=my[r]?.[q]||'',k=kept[r+'/'+q];const t=i.parentNode.querySelector('i');if(t)t.textContent=k==='shut'?'Too late':v&&k===v?'Saved':v?(late_.has(r+'/'+q)?'Not sent yet':'…'):''}
const late_=new Set();
const waiting={};
function send(r,q){clearTimeout(waiting[r+'/'+q]);delete waiting[r+'/'+q];if(ws?.readyState===1&&me)ws.send(JSON.stringify({ans:{r,q:+q,t:my[r]?.[q]||''}}))}
function flush(){for(const k in waiting){const [r,q]=k.split('/');send(r,q)}}
document.addEventListener('input',e=>{
  const d=e.target.dataset;if(!d?.r)return;
  (my[d.r]||={})[d.q]=e.target.value;store.set(`quiz-answers-${code}`,my);mark(e.target);
  clearTimeout(waiting[d.r+'/'+d.q]);waiting[d.r+'/'+d.q]=setTimeout(()=>send(d.r,d.q),500);
  const id=d.r+'/'+d.q,box=e.target;late_.delete(id);setTimeout(()=>{if((my[d.r]?.[d.q]||'')!==(kept[id]||'')){late_.add(id);if(box.isConnected)mark(box)}},4500);
});
document.addEventListener('focusout',e=>{const d=e.target.dataset;if(d?.r&&waiting[d.r+'/'+d.q])send(d.r,d.q)});
let drawn='';
function sheet(){
  const f=frame||{},able=!!me&&f.phones&&!TV,o=able&&f.rid?open(f.rid):null;
  $('strip').hidden=!joined||!!preview||['intro','win','hal'].includes(f.k)||TV&&$('cb').hidden&&!call?.state.on&&!callable();
  $('mute').hidden=TV;callButtons();
  const free=!me&&f.phones&&!TV&&!as;$('mya').hidden=!able&&!free;$('mya').innerHTML=free?'Join a team':`<span>${esc(me?.n)}: </span>my answers`;
  const small=innerWidth<=700||innerHeight<=480,under=!!o&&f.k==='all'&&small;document.body.classList.toggle('under',under||(!!o&&small&&f.k==='title'&&f.boxes));
  if(under){document.querySelectorAll('#root .recap li').forEach((li,i)=>{if(i<o.k&&!li.querySelector('.af'))li.insertAdjacentHTML('beforeend',field(o.id,i,''))});fill($('root'))}
  const show=o&&!under&&(f.k==='title'?f.boxes:f.k==='all'?true:f.k==='q'&&!f.ans),one=show&&f.k==='q';
  const now=show?JSON.stringify([o.id,one?f.i:'all',one?0:o.k]):'';
  if(now===drawn){fill($('sheet'));return}
  flush();drawn=now;$('sheet').hidden=!show;$('sheet').classList.toggle('one',!!one);
  $('sheet').innerHTML=!show?'':one?field(o.id,f.i,'Your answer'):`<div class="many" style="--n:${Math.ceil(o.k/2)}">${Array.from({length:o.k},(_,i)=>field(o.id,i,i+1)).join('')}</div>`;
  fill($('sheet'));
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset?.r)return;
  e.preventDefault();e.stopPropagation();const a=[...e.target.closest('#sheet,#cs,#ms,#root').querySelectorAll('input')],n=a[a.indexOf(e.target)+1];send(e.target.dataset.r,e.target.dataset.q);n?n.focus():e.target.blur();
},true);
// Shows what this team wrote beside each answer as it is revealed
function yours(){document.querySelectorAll('.mine').forEach(e=>{const t=me&&frame?.phones?my[e.dataset.r]?.[e.dataset.q]:'';e.textContent=t?`You said: ${t}`:''})}
$('mya').onclick=()=>{
  if(!me)return pickTeam();
  flush();const rounds=(frame?.names||[]);
  $('ms').innerHTML=`<header><h2>My answers</h2><button>Back to the quiz</button></header>${rounds.filter(r=>open(r.id)||my[r.id]).map(r=>{const o=open(r.id),n=o?o.k:Math.max(0,...Object.keys(my[r.id]||{}).map(k=>+k+1));return `<section><h3>${esc(r.n)}${o?'':' <small>Closed</small>'}</h3>${Array.from({length:n},(_,i)=>o?field(r.id,i,i+1):`<p><b>${i+1}</b> ${esc(my[r.id]?.[i]||'–')}</p>`).join('')}</section>`}).join('')||'<p>Nothing to answer yet.</p>'}<button id="tchange">Change team</button>`;
  $('ms').hidden=false;fill($('ms'));
};
$('ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;flush();$('ms').hidden=true;if(b.id==='tchange')pickTeam()};

// ---- Teams
function pickTeam(){
  if(TV||preview||!frame?.phones)return;
  const some=teams.some(t=>t.n.trim());$('tnew').textContent=some?'Or start a new team':'Name your team';
  $('tlist').innerHTML=some?`<p>Is your team here? Press its name</p>${teams.filter(t=>t.n.trim()).map(t=>`<button data-t="${esc(t.id)}">${esc(t.n)}</button>`).join('')}`:'';
  $('team').hidden=false;
}
$('tlist').onclick=e=>{const b=e.target.closest('[data-t]');if(b)enter({id:b.dataset.t})};
$('team').querySelector('form').onsubmit=e=>{e.preventDefault();const n=$('tname').value.trim();if(n)enter({n})};
let asked=false;
$('watch').onclick=()=>{if(!asked){asked=true;setTimeout(()=>pickCall())}$('team').hidden=true;me=null;store.set(`quiz-team-${code}`,{watch:1});sheet();yours()};
let was_='';
const enter=j=>{if(ws?.readyState===1)ws.send(JSON.stringify({join:j}))};

// ---- Cameras and microphones
let canCall=false;
const callable=()=>canCall&&!!frame?.cams&&!preview&&!!window.RTCPeerConnection&&(TV||!!navigator.mediaDevices);
const noisy=()=>!player.paused||(!vid.paused&&!!box);
// Pictures fill the screen when there's no question on it, and move beside the quiz when there is. A person's own choice for each comes first
const bare=()=>['hold','title','card','interval'].includes(frame?.k)&&!(innerWidth<=700&&!$('sheet').hidden),wish={};
function gallery(show){
  const b=bare(),on=show&&$('ctl').hidden&&(wish[b]??b);
  $('gal').hidden=!show||!$('ctl').hidden;$('gal').textContent=$('strip').clientWidth<900?(on?'Smaller':'Bigger'):on?'Smaller pictures':'Bigger pictures';
  document.body.classList.toggle('gal',on);document.body.classList.toggle('asks',on&&!b);if(on)spread();
}
$('tools').onclick=()=>{const o=$('strip').classList.toggle('open');$('tools').textContent=o?'Less':'More'};
$('gal').onclick=()=>{const b=bare();wish[b]=!(wish[b]??b);callButtons()};
// The number of columns that makes the pictures largest
function spread(){
  const f=$('faces'),w=f.clientWidth-12,h=f.clientHeight-12,one=f.classList.contains('one'),n=f.children.length-(one?1:0);if(!n&&!one||w<50||h<50)return;
  const tall=w<h,W=one?(tall?w:w*.27-10):w,H=one?(tall?h*.3:h):h;let best=[0,1];
  for(let c=1;c<=Math.max(1,n);c++){const rows=Math.ceil(n/c),t=Math.min((W-6*(c-1))/c,(H-6*(rows-1))/rows*4/3);if(t>best[0])best=[t,c]}
  f.style.setProperty('--tw',Math.floor(best[0])+'px');f.style.setProperty('--cols',best[1]);f.dataset.tall=tall;f.classList.toggle('tiny',best[0]<230);f.style.setProperty('--h',f.clientHeight+'px');
}
new ResizeObserver(()=>{if(document.body.classList.contains('gal'))spread()}).observe($('faces'));
function callButtons(){
  const s=call?.state,live=!!s?.on,room=$('strip').clientWidth||innerWidth,small=room<900;document.body.classList.toggle('slim',small);$('strip').classList.toggle('tight',room<620);
  for(const i of ['mic','cam'])$(i).hidden=!live||TV||(i==='mic'&&!s.has);$('pics').hidden=!live&&!callable();
  if(live){
    $('mic').textContent=s.held?(small?'Muted':'Muted by the quizmaster'):(small?'Mic ':'Microphone ')+(s.mic?'on':'off');$('mic').classList.toggle('live',s.heard);$('mic').disabled=s.held;
    $('cam').textContent=s.cam?'Camera on':'Camera off';$('tools').hidden=false;
    $('pics').textContent=s.slow?(small?'Slow: show':'Pictures paused: slow connection'):small?(s.pics?'Hide':'Show'):s.pics?'Hide everyone':'Show everyone';
  }else $('pics').textContent=small?'Cameras':'Cameras and talking';
  const show=live&&s.pics&&s.people.length>0;
  gallery(show);
  if(document.body.classList.contains('cams')!==show&&!noisy()){
    // Screens are measured against the space beside the pictures
    document.body.classList.toggle('cams',show);
    for(const n of ['quiz','show']){const l=document.querySelector(`link[href^="${n}."]`);l.href=l.getAttribute('href').replace(/^\w+(\.beside)?\.css/,`${n}${show?'.beside':''}.css`)}
    if(!['intro','win','hal'].includes(frame?.k)&&frame&&$('root').firstElementChild){last='';put(frame)}
  }
}
function pickCall(asker){
  if(!callable()||call?.state.on)return;$('cwhy').textContent='';
  // After a reload the same choice is made again
  let was='';try{was=sessionStorage.getItem('quiz-call')}catch{}
  if(!asker&&was==='second')return;
  if(!asker&&(TV?['pics','voices'].includes(was):['on','listen'].includes(was)&&(me||store.get('quiz-name')))){$('cname').value=store.get('quiz-name')||'';return joinCall(was)}
  $('cnbox').hidden=TV||!!me;$('cname').value=me?me.n:store.get('quiz-name')||'';$('call').hidden=false;
}
async function joinCall(how){
  const name=me?me.n:$('cname').value.trim();
  if(how==='on'&&!name){$('cwhy').textContent='Type your name first, so people know who they’re looking at.';$('cname').focus();return}
  if(!TV&&!me&&name)store.set('quiz-name',name);
  if(how==='second'){$('call').hidden=true;try{sessionStorage.setItem('quiz-call',how)}catch{}return}
  call||=QuizCall({code,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:noisy,boss:()=>false,changed:w=>{if(w==='off'||w==='full'){$('cwhy').textContent=w==='full'?'The call is full. You can still play the quiz.':'Cameras aren’t switched on for this quiz.';$('call').hidden=false}callButtons()}});
  call.up(ws?.readyState===1);
  if(TV){$('call').hidden=true;try{await call.start({name:'TV',media:false,tv:true,silent:how==='pics'});sessionStorage.setItem('quiz-call',how)}catch{}callButtons();return}
  $('cwhy').textContent='Connecting…';
  try{await call.start({name:name||'Listening',media:how==='on'});$('call').hidden=true;$('cwhy').textContent='';try{sessionStorage.setItem('quiz-call',how)}catch{}}
  catch(e){$('cnbox').hidden=!!me;$('call').hidden=false;$('cwhy').textContent=e.name==='NotAllowedError'?'Your browser is blocking the camera. Press the icon beside the web address, allow Camera and Microphone, then reload this page. Or choose No, just watch and listen.':'No camera or microphone could be used. Close anything else that’s using them, such as Zoom, then try again.'}
  callButtons();
}
$('call').querySelector('form').onsubmit=e=>{e.preventDefault();joinCall('on')};
$('call').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c&&c!=='on')joinCall(c)};
$('mic').onclick=()=>{call.mic();callButtons()};$('cam').onclick=()=>call.cam();
$('pics').onclick=()=>{if(call?.state.on){call.pictures();callButtons()}else pickCall(true)};
setInterval(()=>{if(call?.state.on)callButtons()},1000);

// ---- A quizmaster who is playing on this device: the controls open here when it's their turn
let as='',who='',many=false,shutFor='';
const myKey=()=>{try{return(JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).find(q=>q.code===code)?.key||''}catch{return''}};
function controls(open){
  if(open===!$('ctl').hidden)return;
  $('ctl').hidden=!open;document.body.classList.toggle('ctl',open);
  if(open){const f=document.createElement('iframe');f.title='Quizmaster’s controls';f.src=`run.html?in=1#${code}-${myKey()}`;$('ctl').append(f)}else $('ctl').querySelector('iframe')?.remove();
  mineBar();callButtons();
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
  const s=Math.max(0,Math.ceil((e.dataset.end-Date.now())/1000)),b=$('interval'),nag=document.querySelector('.nag'),w=(frame?.lines||[]).map(String).filter(Boolean);
  e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  b.classList.toggle('late',!s&&!!w.length);
  if(s){rung=e.dataset.end;nag.textContent='';return}
  if(rung===e.dataset.end){rung='';quizIntro.bell()}
  if(!w.length)return;
  const t=w[Math.floor((Date.now()-e.dataset.end)/3000)%w.length];
  if(nag.textContent!==t){nag.textContent=t;nag.style.animation='none';nag.offsetWidth;nag.style.animation=''}
},200);
// ---- Remote control: arrows move between buttons or scroll, OK presses
const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const layer=()=>['join','ask','team','call','sc','cs','ms'].map($).find(e=>!e.hidden)||document.body;
const choices=()=>[...(($('front')&&!$('front').hidden)?$('front'):layer()).querySelectorAll('button,input')].filter(b=>!b.disabled&&b.id!=='zoom'&&seen(b));
let usesKeys=TV;
function choose(){
  if(!usesKeys||preview)return;
  const c=choices();if(c.length&&!c.includes(document.activeElement))(c.find(b=>!['cb','mute'].includes(b.id))||c[0]).focus({preventScroll:true});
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
  if(preview||(e.target.tagName==='INPUT'&&!TV))return;
  const typing=e.target.tagName==='INPUT';
  if(/^Arrow/.test(e.key)&&!(typing&&/Left|Right/.test(e.key))){usesKeys=true;e.preventDefault();step(e.key)}
  else if(typing)return;
  else if((e.key==='Enter'||e.key===' '||e.keyCode===23)&&!choices().includes(document.activeElement)){usesKeys=true;const c=choices();if(c.length){e.preventDefault();choose();if(c.length===1)c[0].click()}}
  else if(e.key==='Escape'&&back())e.preventDefault();
});
// Back closes whatever is open, and asks once before leaving the quiz
let leaving=0;
function back(){
  for(const i of ['call','cs','ms','zoom'])if(!$(i).hidden){flush();$(i).hidden=true;return true}
  if(!$('sc').hidden){closeCheck();return true}
  if(!code||!$('join').hidden||Date.now()-leaving<4000)return false;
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
  let seenAt=0,timer,other=false;
  const connect=()=>{
    clearTimeout(timer);
    const w=ws=new WebSocket(`${LIVE}/${other?'?live=':'live/'}${code}`);let met=false;seenAt=Date.now();
    w.onopen=()=>{met=true;const k=TV?'':myKey();if(k)w.send(JSON.stringify({as:k}));seenAt=Date.now();$('lost').hidden=true;call?.up(true);const t=store.get(`quiz-team-${code}`);if(t?.n)enter({id:t.id,n:t.n})};
    w.onmessage=e=>{
      seenAt=Date.now();if(e.data==='pong')return;
      const m=JSON.parse(e.data);
      if(m.rtc){call?.hear(m.rtc);return}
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
      if('call'in m)canCall=m.call;
      if(m.teams){teams=m.teams;if(me){const t=teams.find(t=>t.id===me.id);if(t)me.n=t.n;else{was_=me.id;me=null;store.set(`quiz-team-${code}`,null);if(joined)pickTeam()}}if(!me&&was_&&teams.some(t=>t.id===was_)){const id=was_;was_='';enter({id})}if(!$('team').hidden)pickTeam()}
      if(m.cleared){my={};kept={};store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours()}
      if('team'in m){
        if(m.team){
          const same=store.get(`quiz-team-${code}`)?.id===m.team.id;
          me={id:m.team.id,n:m.team.n};store.set(`quiz-team-${code}`,me);$('team').hidden=true;if(call?.state.on)call.rename(m.team.n);else if(joined&&!asked&&callable()){asked=true;pickCall()}
          // Anything typed while the link was down is sent again
          const late=same?my:{};my=m.mine||{};
          for(const r in my)for(const q in my[r])kept[r+'/'+q]=my[r][q];
          for(const r in late)if(open(r))for(const q in late[r])if((my[r]?.[q]||'')!==late[r][q]){(my[r]||={})[q]=late[r][q];send(r,q)}
          store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours();if(frame)clues(frame.clues);
        }
      }
      if(m.kept){kept[m.kept.r+'/'+m.kept.q]=m.kept.t;['sheet','cs','ms','root'].forEach(i=>fill($(i)))}
      if(m.shut){kept[m.shut.r+'/'+m.shut.q]='shut';['sheet','cs','ms','root'].forEach(i=>fill($(i)))}
      if(m.ans){(my[m.ans.r]||={})[m.ans.q]=m.ans.t;kept[m.ans.r+'/'+m.ans.q]=m.ans.t;store.set(`quiz-answers-${code}`,my);['sheet','cs','ms','root'].forEach(i=>fill($(i)))}
      if(m.frame){const was=frame?.phones;put(m.frame);if(!TV&&joined&&!was&&frame.phones&&!me&&!store.get(`quiz-team-${code}`)?.watch)pickTeam();else if(joined&&!asked&&callable()&&$('team').hidden){asked=true;pickCall()}}
    };
    w.onclose=e=>{if(w!==ws)return;if(!met)other=!other;call?.up(false);if(e.code===4004){$('lost').textContent='This quiz has been deleted';$('lost').hidden=false;return}$('lost').hidden=false;clearTimeout(timer);timer=setTimeout(connect,1000+Math.random()*2000)};
  };
  const renew=()=>{const w=ws;ws=null;w?.close();call?.up(false);connect()};
  setInterval(()=>{if(ws?.readyState===1){if(Date.now()-seenAt>25000)renew();else ws.send('ping')}},8000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(ws?.readyState!==1||Date.now()-seenAt>12000))renew()});
  addEventListener('online',renew);addEventListener('offline',()=>{$('lost').hidden=false});
  connect();
  $('join').hidden=false;keepAwake();choose();
  $('in').onclick=()=>{
    joined=true;near.postMessage({joined:1});quizIntro.wake();try{speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch{}
    if(!playing&&!app){vidFor='';vid.src='blank.mp4';vid.play().catch(()=>{}).then(()=>{if(!playing&&$('sc').hidden)clip(latest)})}
    $('join').hidden=true;if(as&&many&&who===as){const w=who;who='';turned({who:w,many,open:false})}keepAwake();if(app)clip(latest);sheet();
    if(!TV&&frame?.phones&&!me&&!store.get(`quiz-team-${code}`)?.watch)pickTeam();else if(callable()){asked=true;pickCall()}
  };
  document.addEventListener('click',()=>quizIntro.wake());
  $('root').onclick=e=>{const i=e.target.closest('figure img');if(i){$('zoom').innerHTML=`<img src="${i.getAttribute('src')}" alt="">`;$('zoom').hidden=false}};
  $('zoom').onclick=()=>{$('zoom').hidden=true};
}
window.quizPlay={play,watch,preview,choose};
if(preview)watch(preview);
}
