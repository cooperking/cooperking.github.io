// The players' page: joins a quiz by its code, shows each screen the quizmaster sends, and takes answers
{
const $=i=>document.getElementById(i),{esc,src,render,wear}=QZ;
const preview=new URLSearchParams(location.search).get('preview');
const API=QZ.API,LIVE=API.replace(/^http/,'ws');
let code='',last='',lastY='',first=true,frame=null,muted=false,ws=null,keep=[],me=null,teams=[],my={},kept={},joined=false;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

function put(f){
  if(!f||typeof f!=='object')return;
  frame=f;remember(f);wear(f.theme);document.title=String(f.title||'Quiz');clock(f.timer);lobby();
  if(Array.isArray(f.ahead))fetchClips(f.ahead.map(m=>src(code,m)).filter(Boolean));
  if(Array.isArray(f.pics)&&!keep.some(i=>i.busy))for(const m of f.pics.slice(0,120)){const u=src(code,m);if(u&&!keep.some(i=>i.src===u)){const i=new Image();i.src=u;keep.push(i)}}
  const joining=first;first=false;
  const c=f.clip?{...f.clip,src:src(code,f.clip.m||{}),kind:f.clip.m?.k}:null;
  const now=JSON.stringify([f.k,f.at,f.title,f.theme,f.c,f.r,f.i,f.t,f.m,f.am,f.ans,f.items,f.rows,f.h,f.p,f.top,f.back,f.end,f.lines,f.eg,f.pic,f.o,f.last,f.when,f.join,f.rules,f.words,f.jokes]),part_=JSON.stringify([f.y,f.d,f.r,f.stage,f.phase,f.v,f.act,f.buzz,f.got,f.stake,secret]);
  if(now===last&&part_!==lastY&&$('root').querySelector('main')){lastY=part_;return again(f,c)}lastY=part_;
  if(now===last){if(f.check&&f.check!==checked){checked=f.check;soundCheck()}sheet();clues(f.clues);yours();return clip(c)}
  setTimeout(callButtons);
  if(TV&&f.k!=='hold'&&!joining)untouched();
  if(TV&&!only&&document.activeElement?.closest('#strip'))document.activeElement.blur();
  checked=f.check;closeCheck();park();last=now;ended_=false;document.body.classList.remove('party');saving(f);
  clues(f.clues);$('scb').hidden=true;$('zoom').hidden=true;
  if(['intro','win','hal'].includes(f.k)){
    $('root').innerHTML='';document.body.style.cssText='';sheet();
    const age=Math.max(0,(Date.now()+skew-f.at)/1000),from=joining&&age>3?age:0;
    if(f.k==='hal')return quizIntro.hal(Math.min(from,quizIntro.HALEND),String(f.name||''),String(f.want||''));
    return quizIntro.start({...f.cfg,theme:f.theme,title:f.title},f.k==='win'?Math.min(from,40):from?Math.min(from,quizIntro.END-quizIntro.PRE+quizIntro.lead(f.cfg).q+1):0,f.k==='win'?f.win:undefined);
  }
  quizIntro.stop();const back=holding();draw(f);
  $('scb').hidden=f.k!=='hold'||!!preview;
  if(TV&&f.cams&&f.k==='hold'&&!(f.join&&QZ.qr))$('root').querySelector('#hold p')?.insertAdjacentHTML('afterend','<p class="tvcam">To be seen and heard, join on a phone or laptop too.</p>');
  if(f.k==='list')requestAnimationFrame(()=>[...document.querySelectorAll('#root .recap li strong')].pop()?.closest('li').scrollIntoView({block:'nearest'}));else scrollTo(0,0);yours();sheet();back();meet();heard_();clip(c);
}
function draw(f){
  const p=render(view(f),code,fits&&document.body.classList.contains('cams'));
  document.body.style.cssText=p.css;$('root').innerHTML=p.h;if(tapped&&f.k==='q'&&f.o&&!f.ans)tiles(f);
}
// Another part of the same question: the words and pictures change, and a sound or clip that is playing carries on
function again(f,c){
  const on=playing&&c?.play===playing,back=holding(),spot=box&&box.id==='spot';draw(f);
  if(on&&$('spot')){$('spot').classList.add('on');if(spot)box=$('spot')}
  yours();sheet();back();if(!on)clip(c);
}
// Remembers what is being typed or touched while the screen is drawn again, and goes back to it
function holding(){
  const at=document.activeElement,d=at?.dataset||{},own=at?.closest?.('.yin')?at:null,typed=at?.tagName==='INPUT'&&d.r?`#root input[data-r="${CSS.escape(d.r)}"][data-q="${d.q}"]`:'';
  return()=>{const e=own||(typed&&document.querySelector(typed));if(e?.isConnected&&document.activeElement!==e)e.focus({preventScroll:true})};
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
  const again='Close this page, open the link again and tap Join.',other='If this device is also on a phone or video call in another app, that may be taking over the sound. Leave the call, or take it on another device.';
  if(TV)return y==='music'?['Choose Test again. The clip may just have been slow to load.','Check the TV’s Wi-Fi.','Leave the quiz with the Back button and open it again.']:['Turn the TV’s volume up, and check it isn’t muted.','If the sound goes to a soundbar or Bluetooth speaker, check that it’s on.','Leave the quiz with the Back button and open it again.'];
  if(y==='music')return['Tap Test again. The clip may just have been slow to load.','Check your Wi-Fi or signal.',...(ios?['Turn off Low Power Mode, which can stop clips playing.']:[]),again,'If a clip shows a Tap to play button during the quiz, tap it.'];
  if(y==='clip')return ios?['Choose Test again.',again]:['Tap Test again.',again,'Try Chrome if you’re using another browser.'];
  return phone?['Press the volume up button while the test is playing.',...(ios?['Turn silent mode off: use the switch or Action button on the side, or Control Centre.']:['Turn up Media volume in Settings, under Sound. It’s separate from the ringtone.']),'Turn Bluetooth off, in case the sound is going to headphones or a speaker.',other,again]
    :['Turn up the volume on the computer, and on the speakers or TV if you’re using them.','Look for a crossed-out speaker on this browser tab. Right-click the tab and choose Unmute site.','Check the computer’s sound output is set to the right speakers or headphones.',other,again];
}
$('sq').onclick=e=>{
  const y=e.target.dataset.y;if(!y)return;
  $('sq').hidden=true;$('sx').hidden=false;$('sa').hidden=y==='both';$('st').hidden=y==='both';
  $('sm').textContent=y==='both'?'You’re all set.':'Try these in order';
  $('st').replaceChildren(...(y==='both'?[]:tips(y)).map(t=>{const i=document.createElement('li');i.textContent=t;return i}));
};
let altered=null;
function park(){altered?.stop();altered=null;clearTimeout(soundOff);if(soundOff){soundOff=0;player.pause()}if(app)appStop();else if(playing||box)vid.pause();playing=0;layOff()}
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
    // A sound that is slower, faster or backwards
    const odd=()=>QZ.effects.play(player,whole[c.src]||c.src,c.m).then(h=>{if(playing!==c.play)return h.stop();altered=h;h.mute(player.muted);s.classList.add('on');h.done.then(()=>{if(altered===h){altered=null;done()}})});
    const go=()=>QZ.effects?.changed(c.m)?odd():player.play().then(()=>{if(playing!==c.play)return;s.classList.add('on');if(len){clearTimeout(soundOff);soundOff=setTimeout(done,len*1000)}});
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
  $('cs').querySelector('ol').innerHTML=c.q.map((t,i)=>`<li>${esc(t)}${me&&can(c.id,i)?field(c.id,i,''):''}</li>`).join('');mount('cs');fill($('cs'));
}
$('cb').onclick=()=>{if(frame?.clues){$('cs').hidden=true;$('cs').dataset.id='';clues(frame.clues)}$('cs').hidden=false;clearTimeout(cluesTimer);if(!me)cluesTimer=setTimeout(()=>{$('cs').hidden=true},60000)};
$('cs').querySelector(':scope>button').onclick=()=>{flush();$('cs').hidden=true;sweep()};

// ---- Answering on this device
const open=id=>(frame?.open||[]).find(o=>o.id===id);
// Whether one question can be answered now. only: the one that is open, in a round that goes one at a time
const can=(id,q)=>{const o=open(id);return!!o&&+q<o.k&&(o.only===undefined||o.only===null||o.only===+q)};
// Choices and questions seen so far, for the boxes on every page
const opts={},texts={};
function remember(f){
  const keep=(r,q,l)=>{if(Array.isArray(l)&&l.length>1)(opts[r]||={})[q]=l.slice(0,6).map(String);else if(opts[r])delete opts[r][q]},word=(r,q,t)=>{if(t)(texts[r]||={})[q]=String(t)};
  for(const o of f.open||[]){if(Array.isArray(o.o))o.o.forEach((l,q)=>keep(o.id,q,l));if(Array.isArray(o.d))o.d.forEach((x,q)=>kin(o.id,q,x))}
  if(!f.rid)return;
  if(f.k==='q'){if(f.o)keep(f.rid,f.i,f.o);word(f.rid,f.i,f.t);kin(f.rid,f.i,f.y?{y:f.y,d:f.d}:null);if(f.y&&f.phase==='vote'&&f.v)kin('v-'+f.rid,f.i,{y:f.y,d:{v:f.v}})}
  if(Array.isArray(f.items))f.items.forEach((x,q)=>{if(x.o)keep(f.rid,q,x.o);if(x.y)kin(f.rid,q,x);word(f.rid,q,x.t)});
}
// A television only shows the quiz, until someone chooses to answer on it
let only=TV&&!store.get('quiz-tv-answers');document.body.classList.toggle('answers',!only);
const able=()=>!!me&&!!frame?.phones&&!only;
// A list whose choices can be tapped on this screen is drawn without them
let tapped=false;
function view(f){
  // A screen without a buzzer shows who was first at once
  if(f.k==='q'&&quick&&f.buzz&&!f.buzz.who&&quick.at===f.buzz.id&&!(f.buzz.out||[]).includes(quick.id)&&!able())f={...f,buzz:{...f.buzz,who:quick.n}};
  if(f.k==='q'&&f.y&&able())f={...f,ctx:{me:me?.n||'',mine:my[f.rid]?.[f.i]||'',acting:f.act?isUp(f.rid,f.i):undefined,secret:isUp(f.rid,f.i)&&secret||undefined}};
  if(f.k==='q'&&f.y&&able()&&!f.ans){const q=f.i,vote=f.phase==='vote'&&can('v-'+f.rid,q),k=kindAt(f.rid,q);if(vote)f={...f,voting:true,both:true};else if(k&&takes(k)&&can(f.rid,q)&&f.phase!=='show')f={...f,both:true}}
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
const field=(r,q,label)=>kindAt(r,q)?yinBox(r,q,label):opts[r]?.[q]?`<div class="choose" role="group" aria-label="${esc(about(r,q))}" data-r="${esc(r)}" data-q="${q}">${label?`<span>${label}</span>`:''}<div class="n${opts[r][q].length} ${opts[r][q].some(t=>t.length>16)?'long':''}">${opts[r][q].map(choice).join('')}</div><i></i></div>`
  :`<label class="af">${label?`<span>${label}</span>`:''}<input data-r="${esc(r)}" data-q="${q}" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${frame?.k==='q'?'done':'next'}" aria-label="${esc(about(r,q))}"><i></i></label>`;
function fill(box){
  box.querySelectorAll('input[data-r]').forEach(i=>{if(document.activeElement!==i)i.value=my[i.dataset.r]?.[i.dataset.q]||'';mark(i)});
  box.querySelectorAll('.choose').forEach(c=>{const v=my[c.dataset.r]?.[c.dataset.q]||'';c.querySelectorAll('[data-v]').forEach(b=>{const on=!!v&&plain(b.dataset.v)===plain(v);b.setAttribute('aria-pressed',on);if(on&&!b.querySelector('i'))b.append(c.querySelector('i'))});c.classList.toggle('set',!!c.querySelector('[aria-pressed=true]'));mark(c)});
  freshen(box);
}
const fillAll=()=>{for(const i of ['sheet','cs','ms','root'])fill($(i));nudge()};
function mark(e){
  const {r,q}=e.dataset,v=(my[r]?.[q]||'').replace(/^▸$/,''),k=kept[r+'/'+q],all=e.matches('.choose,.yin'),s=e.matches('.yin')?e.lastElementChild:(all?e:e.parentNode).querySelector('i');if(!s)return;
  const [c,w]=k==='shut'?['no',ownRound.has(r+'/'+q)?'You wrote this one':'Too late']:v&&k===v?['in','In']:v?(late_.has(r+'/'+q)?['no','Not sent yet']:['go','Sending']):['',''];
  if(s.dataset.c===c)return;const pop=c==='in'&&s.dataset.c==='go';s.dataset.c=c;s.className=c+(pop?' pop':'');s.textContent=w;
  (all?e:e.parentNode).classList.toggle('ok',c==='in');if(pop&&!heardIn.has(r+'/'+q)){heardIn.add(r+'/'+q);QZ.fx?.('in');tellSr('Your answer is in')}
}
// Answers whose arrival has been heard once: changing one is silent
const late_=new Set(),ownRound=new Set(),heardIn=new Set();
const waiting={};
let renewed=0,renew=()=>{};
function send(r,q){clearTimeout(waiting[r+'/'+q]);delete waiting[r+'/'+q];if(ws?.readyState===1&&me)ws.send(JSON.stringify({ans:{r,q:+q,t:my[r]?.[q]||''}}))}
function flush(){for(const k in waiting){const [r,q]=k.split('/');send(r,q)}}
// Keeps an answer on this device and sends it. One that isn't acknowledged is sent again on a new link
function answer(r,q,t,now){
  (my[r]||={})[q]=t;store.set(`quiz-answers-${code}`,my);const id=r+'/'+q;
  clearTimeout(waiting[id]);if(now)send(r,q);else waiting[id]=setTimeout(()=>send(r,q),150);
  late_.delete(id);setTimeout(()=>{if(kept[id]!=='shut'&&(my[r]?.[q]||'')!==(kept[id]||'')){late_.add(id);fillAll();if(ws?.readyState===1&&Date.now()-renewed>9000){renewed=Date.now();renew()}}},4500);
}
document.addEventListener('input',e=>{
  const d=e.target.dataset;if(!d?.r||e.target.closest('.yin'))return;
  answer(d.r,d.q,e.target.value);mark(e.target);nudge();
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.choose [data-v]');if(!b||b.closest('.yin'))return;const {r,q}=b.closest('.choose').dataset;
  answer(r,q,b.dataset.v,true);fillAll();
});
document.addEventListener('focusout',e=>{const d=e.target.dataset;if(d?.r&&waiting[d.r+'/'+d.q])send(d.r,d.q)});
let drawn='',mineOn=false,here=false;
// Whether a round that isn't on this screen, or in Look back, can be answered
const elsewhere=()=>(frame?.open||[]).some(o=>!/^([vs]-|joker$)/.test(o.id)&&o.id!==frame.clues?.id&&!(here&&o.id===frame.rid)&&Array.from({length:o.k},(_,i)=>i).some(i=>can(o.id,i)&&takes(kindAt(o.id,i))));
function sheet(){
  const f=frame||{},o=able()&&f.rid?open(f.rid):null;
  $('strip').hidden=!joined||!!preview||['intro','hal'].includes(f.k)||(f.k==='win'&&!ended_);if($('strip').hidden){$('menu').hidden=true;if(!$('tray').hidden)tray(false)}
  const free=!me&&f.phones&&!only&&!as&&(!mixed()||teams.some(t=>t.n.trim()));mineOn=able()||free;$('mya').textContent=free?(people_()?'Join in':'Join a team'):'My answers';
  $('tchange').hidden=!able();$('tchange').textContent=people_()?'Change name':'Change team';
  if(tapped!==(able()&&!!o)&&(f.k==='q'&&f.o&&!f.ans||f.k==='all'&&f.items?.some(x=>x.o))&&!noisy()){last='';return put(f)}
  // Each question in a list has its box under it. Otherwise the boxes are in a sheet under the screen
  const list=!!o&&f.k==='all',q=f.k==='q'&&!f.ans,k=q&&f.rid?kindAt(f.rid,f.i):null,voting=q&&f.phase==='vote'&&able()&&can('v-'+f.rid,f.i)&&!!kindAt('v-'+f.rid,f.i),act=q&&f.act&&joined?f.act:null,ours=!!act&&act.team===me?.id;document.body.classList.toggle('inline',list);
  if(list){document.querySelectorAll('#root .recap li').forEach((li,i)=>{if(can(o.id,i)&&!li.querySelector('.af,.choose,.yin,.jump'))li.insertAdjacentHTML('beforeend',inList(o.id,i,''))});mount('root');fill($('root'))}
  const tile=$('root').querySelector('.opts.choose'),asks=!!o&&!list&&!tile&&(f.k==='title'?!!f.boxes:q&&can(f.rid,f.i)&&!(ours&&!k)&&!['show','vote'].includes(f.phase)&&(!k||takes(k))),one=asks&&f.k==='q';here=asks||list||!!tile||voting;if(tile)fill($('root'));
  const parts=[jokerPart(f),stakePart(f),buzzPart(f),act&&!(ours&&k?.input)&&!(!ours&&k?.secret&&!(only&&secret))?actPart(act,ours):ours&&innerWidth>=1000&&!matchMedia('(pointer:coarse)').matches?['mind','<p class="acting">If other teams can see this screen, use a phone for this one.</p>']:null,voting?['vote'+f.rid+f.i,field('v-'+f.rid,f.i,kindAt(f.rid,f.i)?.voteInput?'':'Your vote')]:null,!asks?null:one?[JSON.stringify([o.id,f.i,k?.id,opts[o.id]?.[f.i]]),field(o.id,f.i,k||opts[o.id]?.[f.i]?'':'Your answer')]
    :[JSON.stringify([o.id,o.k,o.only,opts[o.id],Object.values(ks[o.id]||{}).map(x=>x.y)]),`<div class="many ${Object.keys({...opts[o.id],...ks[o.id]}).length?'with':''}" style="--n:${Math.ceil(o.k/2)}">${Array.from({length:o.k},(_,i)=>can(o.id,i)?inList(o.id,i,i+1):'').join('')}</div>`]].filter(Boolean),show=parts.length>0;
  document.body.classList.toggle('boxes',asks&&!one);document.body.classList.toggle('picks',!!tile||one&&!k&&!!opts[o.id]?.[f.i]);
  const big=voting||one&&!!k||parts.some(p=>p[2]);
  const now=show?JSON.stringify(parts.map(p=>p[0])):'';nudge();
  for(const p of ['ms','cs'])if(!$(p).hidden)mount(p);
  if(now===drawn){mount('sheet');if(easel())shareOut();fill($('sheet'));buzzed();sweep();callButtons();return}
  flush();drawn=now;$('sheet').hidden=!show;$('sheet').classList.toggle('one',one||!asks);document.body.classList.toggle('kinded',big);document.body.classList.toggle('tall',big&&one&&!!k?.tall);
  $('sheet').innerHTML=parts.map(p=>p[1]).join('');
  mount('sheet');easel();fill($('sheet'));buzzed();sweep();$('sheet').scrollTop=0;callButtons();shareOut();fitBuzz();
  if(one&&!usesKeys&&matchMedia('(hover:hover) and (pointer:fine)').matches&&layer()===document.body&&$('ctl').hidden)$('sheet').querySelector('.af input,.yin input:not([type]),.yin input[type=text]')?.focus({preventScroll:true});
}
// Whether there is something to draw on in the sheet. True when that has changed
function easel(){const c=document.body.classList,on=!$('sheet').hidden&&!!$('sheet').querySelector('.y-paper'),was=c.contains('draws');c.toggle('draws',on);return on!==was}
// Beside the question where the screen is wide and the controls are tall, and under it otherwise
function shareOut(){
  const c=document.body.classList;c.remove('split');if(!c.contains('kinded')||c.contains('gal'))return;
  const s=$('sheet'),W=$('root').clientWidth,H=innerHeight;if(W>620&&W>H*1.05&&(c.contains('draws')||s.scrollHeight>H*.4))c.add('split');
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset?.r||e.target.closest('.yin'))return;
  e.preventDefault();e.stopPropagation();const a=[...e.target.closest('#sheet,#cs,#ms,#root').querySelectorAll('input[data-r]')],n=a[a.indexOf(e.target)+1];send(e.target.dataset.r,e.target.dataset.q);n?n.focus():e.target.blur();
},true);
// ---- Kinds of question with controls of their own. ks: what players know of each question. yins: the controls on this page, kept while the screen around them is drawn again
const ks={},yins=new Map(),flatObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function kin(r,q,x){
  const l=ks[r]||={},was=l[q];if(!x?.y){if(x===null)delete l[q];return}
  if(was?.y===x.y&&x.d===undefined)return;const d=x.d??{};if(was?.y!==x.y||!flatObj(was.d)||!flatObj(d)){if(!was||was.y!==x.y||JSON.stringify(was.d)!==JSON.stringify(d))l[q]={y:x.y,d,n:0};return}
  // The same question with another part showing: its controls keep the object they were given
  if(JSON.stringify(was.d)!==JSON.stringify(d)){for(const k in was.d)if(!(k in d))delete was.d[k];Object.assign(was.d,d);was.n++}
}
const kindAt=(r,q)=>{const x=ks[r]?.[q],k=x&&QZ.kindOf({y:x.y});return k&&k.id===x.y?k:null};
// Whether a kind is answered on this page, and not out loud
const takes=k=>!k||!!(k.input||k.photo)&&!k.buzz;
const yinBox=(r,q,label)=>`<div class="yin" role="group" aria-label="${esc(about(r,q))}" data-r="${esc(r)}" data-q="${q}">${label?`<span class="yl">${esc(label)}</span>`:''}<div class="yb"></div><i></i></div>`;
// In a list, a kind that needs room to itself is a button that opens it in My answers
const inList=(r,q,label)=>{const k=kindAt(r,q);return k&&!takes(k)?'':k&&k.single!==false?`<p class="jump">${label?`<b>${label}</b>`:''}<button type="button" data-j="${esc(r)}/${q}">${my[r]?.[q]?'Change your answer':'Answer this one'}</button></p>`:field(r,q,label)};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-j]');if(!b)return;const [r,q]=b.dataset.j.split('/');$('mya').onclick();[...$('ms').querySelectorAll('.yin')].find(y=>y.dataset.r===r&&y.dataset.q===q)?.scrollIntoView({block:'center'})});
// When each question was first seen here, kept through a reload
const openAt=(r,q)=>{const k=`quiz-open-${code}/${r}/${q}`;try{const t=+sessionStorage.getItem(k);if(t)return t;sessionStorage.setItem(k,Date.now())}catch{}return Date.now()};
const isUp=(r,q)=>!!me&&!!frame?.act&&frame.act.team===me.id&&frame.rid===r.replace(/^v-/,'')&&+frame.i===+q;
const ctxOf=(r,q)=>({both:true,voting:r.startsWith('v-'),open:openAt(r,q),v:frame?.rid===r.replace(/^v-/,'')&&+frame.i===+q?frame.v:undefined,teams,act:frame?.act,acting:frame?.act?isUp(r,q):undefined,secret:isUp(r,q)&&secret||undefined,buzz:buzzNow,label:about(r,q),tv:TV,small:phoneish(),code,phase:r.startsWith('v-')?'vote':'ask',mine:my[r.replace(/^v-/,'')]?.[q]||'',seed:`${code}/${r}/${q}`,me:me?.n||'',upload});
const textOf=(r,q)=>{const v=my[r]?.[q]||'',k=kindAt(r,q);if(!k||!v)return v;try{return String(k.text?.(ks[r][q].d,v)??v)}catch{return v}};
// A team's own answer, safe to put on the page
function said(r,q){const k=kindAt(r,q);if(k?.seen)try{const h=k.seen(ks[r][q].d,my[r][q].replace(/^▸(?=D1\.)/,''),{...ctxOf(r,q),small:true});if(/<(svg|img|canvas)/.test(h))return `<span class="yseen">${h}</span>`}catch{return''}return esc(textOf(r,q))}
// What a kind's controls are drawn from, apart from the answer. They are drawn again when it changes
const sigOf=(r,q,x)=>{const up=isUp(r,q);return JSON.stringify([x.n,up,up&&secret,!up&&!r.startsWith('v-')&&!!ctxOf(r,q).v,frame?.act?.team])};
// A team's answer as its controls are given it. What it sent while it was up is not a guess
const own=(r,q)=>{const v=my[r]?.[q]||'';return v[0]==='▸'&&!r.startsWith('v-')&&frame?.act&&frame.rid===r&&+frame.i===+q&&!isUp(r,q)?'':v};
// Puts controls in the boxes waiting for them: the ones already in use, or new ones
function mount(place){
  $(place).querySelectorAll('.yin').forEach(e=>{
    const {r,q}=e.dataset,x=ks[r]?.[q],id=[place,r,q].join('|'),k=kindAt(r,q);let y=yins.get(id),at=null;if(!x||!k)return;const sig=sigOf(r,q,x);
    if(y&&(y.x!==x||y.sig!==sig)){const f=document.activeElement,l=y.box.contains(f)?[...y.box.querySelectorAll('input,textarea')]:[];if(l.includes(f))at=[l.indexOf(f),f.selectionStart];halt(id);y=null}
    if(y){if(!e.contains(y.box))e.querySelector('.yb').replaceWith(y.box);return}
    const vote=r.startsWith('v-');y={x,r,q,sig,v:own(r,q),box:document.createElement('div')};y.box.className='yb';yins.set(id,y);e.querySelector('.yb').replaceWith(y.box);const mine=y;
    const set=v=>{v=String(v??'').slice(0,12000);if(v===mine.v||yins.get(id)!==mine&&!mine.ending)return;mine.v=v;answer(r,q,v);freshen(document,r,q);nudge()},go=f=>{y.h=f(y.box,vote?x.d.v:x.d,y.v,set,ctxOf(r,q))};
    try{go(vote?k.voteInput?.bind(k)||voteList(r.slice(2),q):k.input?.bind(k)||photoInput)}catch(err){console.error(err);y.box.textContent='';go(plainInput)}
    if(at){const f=y.box.querySelectorAll('input,textarea')[at[0]];f?.focus({preventScroll:true});try{f?.setSelectionRange(at[1],at[1])}catch{}}
  });
}
// Gives controls an answer that came from another screen, and any new part of their question
function freshen(box,r,q){
  for(const y of yins.values()){
    if(!box.contains(y.box)||r!==undefined&&(y.r!==r||+y.q!==+q))continue;const v=own(y.r,y.q);
    if(v!==y.v){y.v=v;try{y.h?.update?.(v,y.x.d)}catch(e){console.error(e)}}
    if(y.box.parentNode)mark(y.box.parentNode);
  }
}
function halt(id){const y=yins.get(id);yins.delete(id);if(y)y.ending=true;try{y?.h?.stop?.()}catch(e){console.error(e)}}
// Lets go of controls that have left the page
function sweep(){for(const [id,y] of yins)if(!y.box.isConnected||$(id.split('|')[0]).hidden)halt(id)}
function plainInput(box,d,value,set,ctx){
  box.innerHTML=`<input class="yplain" maxlength="200" autocomplete="off" enterkeyhint="done" aria-label="${esc(ctx.label)}">`;const i=box.firstChild,update=v=>{if(document.activeElement!==i)i.value=v};
  update(value);i.oninput=()=>set(i.value);return{update};
}
// One button for each answer, with a team's own left out
const voteList=(r,q)=>(box,v,value,set,ctx)=>{
  const k=kindAt(r,q),d=ks[r]?.[q]?.d,l=(Array.isArray(v)?v:v?.items||[]).map((x,i)=>flatObj(x)?{id:String(x.id??i),v:x.v,t:x.t}:{id:String(i),v:x});
  const show=x=>{try{if(x.t!==undefined)return esc(x.t);return k?.seen?k.seen(d,x.v,ctx):esc(k?.text?.(d,x.v)??x.v)}catch{return esc(x.t??'')}};
  box.innerHTML=`<div class="yvotes">${l.filter(x=>!ctx.mine||x.v!==ctx.mine&&x.t!==ctx.mine).map(x=>`<button type="button" data-w="${esc(x.id)}" aria-pressed="false">${show(x)}</button>`).join('')}</div>`;
  const update=v=>box.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===v));update(value);
  box.onclick=e=>{const b=e.target.closest('[data-w]');if(b){set(b.dataset.w);update(b.dataset.w)}};return{update};
};
// A photo, from the camera or from the ones on this device
function photoInput(box,d,value,set,ctx){
  let now=value;const camera=matchMedia('(pointer:coarse)').matches;
  const draw=(say='')=>{box.innerHTML=`${now?`<img class="yshot" src="${esc(src(code,{k:'pic',id:now}))}" alt="Your photo">`:''}<div class="yshoot">${camera?`<button type="button" data-g="environment">${now?'Take another':'Take a photo'}</button>`:''}<button type="button" data-g="">${now&&!camera?'Choose another photo':'Choose a photo'}</button></div><p role="status">${esc(say)}</p><input type="file" accept="image/*" hidden>`};draw();
  box.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const i=box.querySelector('input');if(b.dataset.g)i.setAttribute('capture',b.dataset.g);else i.removeAttribute('capture');i.click()};
  box.onchange=async e=>{const f=e.target.files?.[0];if(!f)return;box.querySelector('p').textContent='Sending your photo';try{now=await ctx.upload(f);set(now);draw('Your photo is in')}catch(x){draw(x.message)}};
  return{update(v){now=v;draw()}};
}
// Makes a photo small enough to send quickly: 1600 across at most, as a JPEG
async function smaller(b){
  if(!/^image\//.test(b.type||'image/')||b.type==='image/gif')return b;
  const u=URL.createObjectURL(b);
  try{
    const i=new Image();i.src=u;await new Promise((y,n)=>{i.onload=y;i.onerror=()=>n(new Error('That photo couldn’t be opened. Try another.'))});
    const most=1600,w=i.naturalWidth,h=i.naturalHeight,k=Math.min(1,most/Math.max(w,h));if(k===1&&b.size<4e5)return b;
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
    for(const z of [.84,.7,.5]){const o=await new Promise(y=>c.toBlob(y,'image/jpeg',z));if(o&&(o.size<9e5||z===.5))return o}
    return b;
  }finally{URL.revokeObjectURL(u)}
}
// Sends a picture to the service, one at a time, and gives back its id
let upping=Promise.resolve(),upped=null;
function upload(blob){
  const go=async()=>{
    const b=await smaller(blob),sorry='That didn’t send. Check your connection and try again.';if(ws?.readyState!==1)throw new Error(sorry);
    const o=await new Promise((y,n)=>{const t=setTimeout(()=>{upped=null;n(new Error(sorry))},15000);upped=m=>{clearTimeout(t);upped=null;m?.id&&m.url?y(m):n(new Error(m?.why||'No more pictures can be sent just now.'))};ws.send(JSON.stringify({up:{type:b.type,size:b.size}}))});
    let r;try{r=await fetch(new URL(o.url,API+'/'),{method:'PUT',headers:{'content-type':b.type,...(o.token?{authorization:'Bearer '+o.token}:{})},body:b})}catch{throw new Error(sorry)}
    if(!r.ok)throw new Error(sorry);return o.id;
  };
  const p=upping.then(go,go);upping=p.catch(()=>{});return p;
}

// ---- Stakes: how much a team puts on a question before it is asked
function stakePart(f){
  if(!able()||!f.rid)return null;const id='s-'+f.rid,o=open(id);if(!o)return null;
  const q=o.only??(f.k==='q'&&!f.ans?f.i:f.k==='title'?0:null);if(q===null||!can(id,q))return null;
  const coming=f.k!=='q'||f.i!==q;texts[id]={...texts[id],[q]:'your stake'};
  return[`stake${id}/${q}/${coming}`,`<div class="choose stake" role="group" aria-label="Your stake for question ${q+1}" data-r="${esc(id)}" data-q="${q}"><span>${coming?`Question ${q+1} is next. `:''}How sure are you?</span><div>${[1,2,3].map(n=>`<button type="button" data-v="${n}" aria-pressed="false" aria-label="${n} ${n>1?'points':'point'}"><b>${n}</b><span>${['Not very','Fairly','Certain'][n-1]}</span></button>`).join('')}</div><i></i></div>`,f.k!=='q'];
}
const stakeOf=(r,q)=>{const n=my['s-'+r]?.[q];return n?`<small>Stake ${esc(n)}</small>`:''};
// ---- The joker: once in a quiz, it doubles a team's points for a round
const HAT='<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#cf3219" d="M50 30Q30 6 10 30q14-2 16 12 2 16 6 24h36q4-8 6-24 2-14 16-12Q70 6 50 30z"/><path fill="#1261ad" d="M50 30Q30 6 10 30q14-2 16 12 2 16 6 24h18z"/><path fill="#1c1420" d="M30 66h40v12H30z"/><g fill="#f6b91c" stroke="#1c1420" stroke-width="3"><circle cx="10" cy="34" r="7"/><circle cx="90" cy="34" r="7"/><circle cx="50" cy="28" r="7"/></g></svg>';
const jokerAt=()=>my.joker?.[0]||'',roundName=id=>(frame?.names||[]).find(r=>r.id===id)?.n||'';
function jokerPart(f){
  if(!able()||f.k!=='title'||!f.rid||!open('joker'))return null;const at=jokerAt();if(at&&at!==f.rid)return null;
  texts.joker={0:'your joker'};
  return['joker'+f.rid,`<div class="choose joker" role="group" aria-label="Your joker" data-r="joker" data-q="0"><div><button type="button" class="card" data-v="${esc(f.rid)}" aria-pressed="false">${HAT}<span><b class="jno">Play our joker</b><b class="jyes">Joker played</b><small class="jno">Double points in this round. You get one.</small><small class="jyes">Every point here counts twice</small></span></button><button type="button" class="undo" data-v="">Take it back</button></div><i></i></div>`];
}
const jokerLine=()=>{const n=jokerAt();return n?`<p class="jline">${HAT}<span>Your joker is on ${esc(roundName(n)||'a round')}: double points.</span></p>`:''};
document.addEventListener('click',e=>{const b=e.target.closest?.('.joker .card');if(b)QZ.fx?.('tada')});

// ---- The buzzer. quick: whoever the service says was first, before the quizmaster's screen confirms it
let quick=null,buzzId='',buzzSent=false,buzzWho='';
function buzzPart(f){
  const b=f.k==='q'&&!f.ans?f.buzz:null;if(!b){quick=null;buzzSent=false;buzzId=buzzWho='';return null}
  const id=[f.rid,f.i,b.id].join('/'),who=b.who||'';if(id!==buzzId||buzzWho&&!who){quick=null;buzzSent=false}buzzId=id;buzzWho=who;
  if(quick&&(b.out||[]).includes(quick.id)){quick=null;buzzSent=false}
  if(!joined||!able())return null;
  return['buzz','<div class="buzz"><button type="button" id="buzz"><b></b></button><p role="status"></p></div>',true];
}
function buzzed(){
  const w=$('sheet').querySelector('.buzz'),b=frame?.buzz;if(!w||!b)return;
  const who=quick?.n||b.who||'',mine=!!who&&(quick?quick.id===me?.id:who===me?.n),out=(b.out||[]).includes(me?.id),took=quick?.ms>0?` in ${(quick.ms/1000).toFixed(1)} seconds`:'';
  const [s,t,p]=mine?['first','You’re first','Say your answer out loud']:who?['beaten',who,`Buzzed first${took}`]:out?['out','You’ve had your go','The others can still buzz. Sit back and look wise.']:buzzSent?['sent','Buzzed','Seeing who was first']:b.on?['ready','Buzz',usesKeys||!matchMedia('(pointer:coarse)').matches?'First to buzz answers. The space bar works too.':'First to buzz answers']:['wait','Wait for it','The buzzer opens in a moment'];
  if(w.dataset.s===s+t)return fitBuzz();const was=w.dataset.s;w.dataset.s=s+t;w.className='buzz '+s;const e=w.querySelector('#buzz b');e.textContent=t;w.querySelector('p').textContent=p;fitBuzz();w.querySelector('#buzz')?.setAttribute('aria-disabled',s!=='ready');
  if(was&&(mine||who)){QZ.fx?.(mine?'tada':'buzz');tellSr(mine?'You’re first. Say your answer out loud':`${who} buzzed first`)}
}
// The name on the buzzer, as large as it goes on without breaking a word
function fitBuzz(){const b=$('buzz'),e=b?.firstChild;if(e&&b.clientWidth)QZ.shrink(e,()=>e.scrollWidth>e.clientWidth+1||e.offsetHeight>b.clientHeight*.8,16)}
function buzzNow(){
  const w=$('sheet').querySelector('.buzz');if(!w?.classList.contains('ready')||ws?.readyState!==1)return;
  buzzSent=true;ws.send(JSON.stringify({buzz:frame?.buzz?.id||1}));try{navigator.vibrate?.(40)}catch{}QZ.fx?.('buzz');buzzed();
  const id=buzzId;setTimeout(()=>{if(buzzSent&&buzzId===id&&!quick&&!frame?.buzz?.who){buzzSent=false;buzzed()}},4000);
}
$('sheet').addEventListener('load',()=>shareOut(),true);
$('sheet').addEventListener('pointerdown',e=>{if(e.target.closest('#buzz')){e.preventDefault();buzzNow()}});
$('sheet').addEventListener('click',e=>{if(e.target.closest('#buzz'))buzzNow()});

// ---- A word or picture that only one team may see. It stays covered until someone asks for it
let secret=null,bare_=false;
function actPart(act,ours){
  if(!ours)return[`act${act.team}${only&&!!secret}`,`<p class="acting"><b>${esc(act.n||'Another team')}</b> ${only&&secret?'have a secret word. Everyone can see this television, so it’s only on their phones and laptops.':'are up. Watch and listen.'}</p>`];
  const shared=innerWidth>=1000&&!matchMedia('(pointer:coarse)').matches;
  return[JSON.stringify(['card',secret,bare_]),`<div class="priv ${bare_&&secret?'open':''}"><p>${bare_?'Only your team can see this.':'Your team is up. Only your team can see this card.'}${shared&&!bare_?' If other teams can see this screen, look on a phone instead.':''}</p>${!secret?'<h2>Your card is on its way</h2>':bare_?`<h2><small>${esc(secret.h||'')}</small>${esc(secret.t||'')}</h2>`:'<h2 aria-hidden="true">?</h2>'}${secret?`<button type="button" id="peep">${bare_?'Cover it up':'Show the card'}</button>`:''}</div>`,true];
}
$('sheet').addEventListener('click',e=>{if(e.target.closest('#peep')){bare_=!bare_;sheet();$('peep')?.focus();QZ.fx?.('swap')}});
// Shows what this team said beside each answer as it is revealed, with a tick where it plainly matches
const {plain,matches}=QZ.typed;
function got(r,q,a){
  const v=my[r]?.[q]||(kindAt(r,q)?.guesses?my['v-'+r]?.[q]:''),k=kindAt(r,q);if(!v)return false;
  if(k&&frame?.k==='q'&&frame.r){const w=QZ.won?.(frame.r,me?.n);if(w!==undefined)return w>=1}
  if(!a)return false;
  if(k)return k.secret?v[0]!=='▸'&&matches(textOf(r,q),a):!k.seen&&!!plain(a)&&plain(textOf(r,q))===plain(a);
  return opts[r]?.[q]?plain(v)===plain(a):matches(v,a);
}
const TICK='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500"/></svg>';
function yours(){
  const f=frame||{};
  document.querySelectorAll('.mine').forEach(e=>{
    const {r,q}=e.dataset,g=!my[r]?.[q]&&kindAt(r,q)?.guesses?'v-'+r:r,t=me&&f.phones?my[r]?.[q]||(kindAt(r,q)?.guesses?my[g]?.[q]||'':''):'',a=f.k==='q'?f.ans?.a:f.items?.[q]?.a,yes=!!t&&got(r,q,a),pic=!!t&&/<(svg|img)/.test(said(g,q)),own=t&&(x=>/<(svg|img)/.test(x)||x.replace(/<[^>]*>/g,'').trim()?x:'')(said(g,q)),k=t&&kindAt(r,q),long=!!k&&!pic&&textOf(g,q).length>28,h=own?`<span>${pic?'Your answer':yes&&long?'':`${t[0]==='▸'||k?.group==='Up on your feet'&&!k.photo&&!k.secret?'':'You said '}${own}`}</span>${pic?own:''}${yes?TICK+'<b>Got it</b>':''}${stakeOf(r,q)}`:'';e.classList.toggle('long',long&&!yes);
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.classList.toggle('yes',yes);if(yes&&f.k==='q'&&joined)setTimeout(()=>QZ.fx?.('right'),(parseFloat($('play')?.style.getPropertyValue('--beat'))||0)*1000+350)}
    if(f.k==='q')e.parentNode.classList.toggle('said',!!h);
  });
}
$('mya').onclick=()=>{
  if(!me)return pickTeam();
  flush();const rounds=(frame?.names||[]);
  $('ms').innerHTML=`<header><h2>${esc(me.n)}: my answers</h2><button>Back to the quiz</button></header>${jokerLine()}${rounds.filter(r=>open(r.id)||my[r.id]).map(r=>{const o=open(r.id),n=o?o.k:Math.max(0,...Object.keys(my[r.id]||{}).map(k=>+k+1));return `<section><h3>${esc(r.n)}${o?'':' <small>Closed</small>'}</h3>${Array.from({length:n},(_,i)=>`${texts[r.id]?.[i]?`<p class="qt">${i+1}. ${esc(texts[r.id][i])}</p>`:''}${can(r.id,i)&&takes(kindAt(r.id,i))?field(r.id,i,texts[r.id]?.[i]?'':i+1):`<p class="done"><b>${texts[r.id]?.[i]?'':i+1}</b> ${my[r.id]?.[i]?said(r.id,i):takes(kindAt(r.id,i))?'No answer':'Answered out loud'}</p>`}`).join('')}</section>`}).join('')||'<p>Nothing to answer yet. Boxes appear here as each round starts.</p>'}`;
  $('ms').hidden=false;mount('ms');fill($('ms'));
};
$('mya2').onclick=()=>$('mya').onclick();
$('ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v!==undefined||b.closest('.yin'))return;flush();$('ms').hidden=true;sweep()};

// ---- Teams
let edit=false,pend='';
const mineCall=()=>store.get(`quiz-call-${code}`);
// The way in: a team, then the camera. Someone who has been here before goes back in with one press
function lobby(){
  if($('join').hidden)return;
  const t=store.get(`quiz-team-${code}`),alone=people_(),mix=mixed(),teamed=!only&&(!!frame?.phones||mix),back=!joined&&!edit&&(teamed?!!(t?.n||t?.watch||t?.wait&&person()):!!(mineCall()&&frame)),ask=teamed&&!back,some=!alone&&(!mix||joined)&&teams.some(t=>t.n.trim()),how=mineCall()?.how;
  $('jt').textContent=joined?(alone?'Your name':'Your team'):frame?.k==='interval'?'The quiz':frame?.title||'Quiz';
  $('jb').hidden=!back;$('jb').textContent=t?.n&&teamed?`Welcome back, ${t.n}`:mix&&person()?`Welcome back, ${person()}`:'Welcome back';
  $('team').hidden=$('watch').hidden=!ask;$('join').classList.toggle('ask',ask);
  const byName=alone||mix&&!joined;
  $('tnew').textContent=byName?'What’s your name?':some?'Or start a new team':'What’s your team called?';$('tname').placeholder=byName?'Sam, or Sam in Lisbon':'';
  $('tsay').textContent=mix&&!joined?'The quizmaster mixes everyone into teams, wherever they are.':alone?'Everyone plays for themselves.':'Use one screen or several, in one home or many. The same name puts you in the same team.';
  const l=some&&ask?`<p>Is your team here? Choose its name</p>${teams.filter(t=>t.n.trim()).map(t=>`<button data-t="${esc(t.id)}">${esc(t.n)}</button>`).join('')}`:'';
  if($('tlist').dataset.h!==l){$('tlist').dataset.h=l;$('tlist').innerHTML=l}
  $('in').textContent=joined?(alone?'Use this name':'Join this team'):back?'Go back in':'Join the quiz';
  $('jc').hidden=!(back&&!only)&&!(joined&&me);$('jc').textContent=joined?`Stay with ${me?.n}`:teamed?`Change ${alone||mix?'name':'team'}${callable()?' or camera':''}`:'Change camera';
  $('jn').hidden=joined;$('jn').textContent=back&&how==='on'&&callable()?`Your ${mineCall().cam===false?'microphone':mineCall().mic===false?'camera':'camera and microphone'} will come back on.`:'Turn your sound on. You’ll want it.';
  $('tvplay').hidden=!TV||joined||!frame?.phones;$('tvplay').textContent=only?'No phone here? Answer on this television':'Only show the quiz on this television';
  steps($('join'),ask&&!joined&&callable()?0:-1);
}
const steps=(box,n)=>{const l=box.querySelector('.steps');l.hidden=n<0;l.innerHTML=[people_()||mixed()?'Name':'Team','Camera','Quiz'].map((t,i)=>`<li${i===n?' aria-current="step"':i<n?' class="done"':''}>${t}</li>`).join('')};
function pickTeam(){if(only||preview||!frame?.phones)return;$('tm').textContent='';$('tname').value='';$('join').hidden=false;lobby()}
const teamOpen=()=>joined&&!$('join').hidden;
function pick(j){twice='';pend=j.n||teams.find(t=>t.id===j.id)?.n||'';enter(j);begin()}
$('tlist').onclick=e=>{const b=e.target.closest('[data-t]');if(b)pick({id:b.dataset.t})};
let twice='';
function named(){
  const n=$('tname').value.trim(),byName=people_()||mixed()&&!joined;
  if(!n){quizIntro.wake();$('tm').textContent=byName?'Type your name first, so people know who’s playing.':teams.some(t=>t.n.trim())?'Choose your team, or type a new name.':'Type a name for your team first.';$('tname').focus();return}
  if(mixed()&&!joined){store.set('quiz-name',n.slice(0,30));if(!store.get(`quiz-team-${code}`)?.id)store.set(`quiz-team-${code}`,{wait:1});sendName();begin();meet();return}
  // Two people with the same name would share their answers
  if(people_()&&twice!==n.toLowerCase()&&teams.some(t=>t.n.trim().toLowerCase()===n.toLowerCase()&&t.id!==me?.id)){twice=n.toLowerCase();$('tm').textContent=`Someone called ${n} is already playing. If that’s you, press ${joined?'Use this name':'Join the quiz'} again. If not, add something to yours.`;return}
  pick({n});
}
$('tform').onsubmit=e=>{e.preventDefault();named()};
$('in').onclick=()=>$('team').hidden?begin():named();
$('jc').onclick=()=>{if(joined){$('join').hidden=true;return}edit=true;lobby()};
let asked=false,begin=()=>{};
$('tvplay').onclick=()=>{only=!only;store.set('quiz-tv-answers',!only);document.body.classList.toggle('answers',!only);edit=!only;lobby();$(only?'in':'tname').focus()};
$('watch').onclick=()=>{me=null;pend='';wants=null;store.set(`quiz-team-${code}`,{watch:1});begin();yours()};
$('tchange').onclick=()=>pickTeam();
let was_='',wants=null;
const enter=j=>{wants=j;if(ws?.readyState===1)ws.send(JSON.stringify({join:j}))};

// Asks for what hasn't been asked yet: a team, then the camera. The controls come first while they're open
function settleIn(){
  if(!joined||!$('ctl').hidden||teamOpen())return;
  if(!only&&frame?.phones&&!me&&!wants&&!store.get(`quiz-team-${code}`)?.watch&&!mixed())pickTeam();else if(!asked&&callable()){asked=true;pickCall()}
}
// ---- Cameras and microphones
let canCall=false;
const callable=()=>canCall&&!!frame?.cams&&!preview&&!!window.RTCPeerConnection&&(TV||!!navigator.mediaDevices);
const noisy=()=>!player.paused||(!vid.paused&&!!box);
const fits=!!window.CSS?.supports?.('width','1cqw');
// Pictures fill the screen when there's no question on it, and move beside or above the quiz when there is. A person's own choice for each comes first
const wish={},phoneish=()=>innerWidth<=700||innerHeight<=480;
const bare=()=>['hold','title','card','interval','note'].includes(frame?.k)&&!(phoneish()&&document.body.classList.contains('boxes'));
function gallery(show){
  const b=bare(),on=show&&$('ctl').hidden&&(staying||(wish[b]??b)),c=document.body.classList;
  $('gal').hidden=!show||!$('ctl').hidden||staying;$('gal').textContent=on?'Smaller pictures':'Bigger pictures';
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
  if(c.contains('kinded')||k==='q'&&f.y&&!TV)return over?.15:.2;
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
  f.classList.toggle('tiny',t<230);f.classList.toggle('mini',t<92);
  put({tw:t,fw,rail:Math.max(fw,cols*t+6*(cols-1))+12,band:Math.ceil(fw*.75+rows*t*.75+6*(rows-1+(one&&m?1:0))+12)});
}
// The winners' show keeps to the space above the pictures and the buttons
function foot(){
  const s=document.documentElement.style,strip=$('strip').offsetHeight,tray=$('tray').offsetHeight;s.setProperty('--strip',strip+'px');s.setProperty('--lift',strip+tray+'px');
  const p=document.body.classList.contains('cams')&&$('faces').children.length>0;quizIntro.above(strip+tray+(p?$('faces').offsetHeight:0),p);
}
{const o=new ResizeObserver(()=>arrange());for(const i of ['faces','strip','tray'])o.observe($(i))}addEventListener('resize',()=>{if(call)callButtons();shareOut()});
const ICON=(d,off)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}${off?'<path d="M3 3l18 18"/>':''}</svg>`;
const MIC=off=>ICON('<path d="M9 5.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',off),CAM=off=>ICON('<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 11l5.500-3v8l-5.500-3z"/>',off);
const face=(b,h)=>{if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}};
function callButtons(){
  const s=call?.state,live=!!s?.on,room=$('strip').clientWidth||innerWidth,small=room<760,tight=room<($('cb').hidden?660:780)+(live&&maySay()?170:0);$('strip').classList.toggle('least',room<388);document.body.classList.toggle('slim',small);$('strip').classList.toggle('tight',tight);
  {const brief=tight&&!!me&&!elsewhere();$('mya').hidden=!mineOn||brief;$('mya2').hidden=!mineOn||!brief}$('mic').hidden=!live||TV||!s.has;$('cam').hidden=!live||TV||tight||!s.has&&!s.cam;$('cam2').hidden=!live||TV||!tight||!s.has&&!s.cam;$('pics').hidden=!live;$('talk').hidden=!callable()&&!live;
  $('react').hidden=!Array.isArray(QZ.REACT)||!QZ.REACT.length;if(!$('react').hidden)face($('react'),`${QZ.REACT[1]?.svg||QZ.REACT[0].svg}${tight&&live&&!$('mic').hidden&&!$('mya').hidden?'':'<span>React</span>'}`);$('react').setAttribute('aria-label','React');
  if(live){
    face($('mic'),MIC(s.held||!s.mic)+(s.held?(small?'Muted':'Muted by the quizmaster'):(small?'Mic ':'Microphone ')+(s.mic?'on':'off')));$('mic').classList.toggle('live',s.mic&&!s.held);$('mic').disabled=s.held;if(s.lost?.mic&&!s.held)face($('mic'),MIC(true)+(small?'Mic lost':'Microphone lost: try again'));
    face($('cam'),CAM(!s.cam)+(s.cam?'Camera on':'Camera off'));$('cam2').textContent=s.cam?'Turn camera off':'Turn camera on';
    $('pics').textContent=s.pics?'Hide everyone':'Show everyone';
  }
  $('talk').textContent=TV?(live?'Choose pictures or voices':'Show everyone on this TV'):!live?'Join the call':s.has||s.cam?'Leave the call':'Turn on your camera and microphone';
  $('slow').hidden=!(live&&(s.slow||s.deaf))&&!muted;$('slow').textContent=live&&s.deaf?(small?'Tap to hear':'Tap to hear everyone'):live&&s.slow?(small?'Show pictures':'Pictures paused, slow connection: show'):small?'Sound off':'Sound is off: turn on';
  {const b=$('cb'),n=b.querySelector('span');b.classList.remove('brief');if(!b.hidden&&n&&n.scrollWidth>n.clientWidth+1)b.classList.add('brief')}
  const show=live&&s.pics&&s.people.length>0;
  gallery(show);chatButton();earsNow();mates();stays();if(frame?.k==='hold')meet();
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
  $('mirror').querySelector('b').textContent=($('cname').value||me?.n||pend||'').replace(/^the /i,'').slice(0,1).toUpperCase();
}
async function look(){
  if(TV||mirror)return;const run=++looking,mine=store.get('quiz-devices')||{},exact=d=>d?{deviceId:{ideal:d}}:{},video={width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20},...(mine.cam?exact(mine.cam):{facingMode:'user'})},audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true,...exact(mine.mic)};
  told('Choose Allow if your browser asks about your camera and microphone.');mirrorButtons();audioKind('play-and-record');
  let got,why;for(const w of [{audio,video},{audio},{video}])try{got=await navigator.mediaDevices.getUserMedia(w);break}catch(e){why=e;if(e.name==='NotAllowedError')break}
  if(run!==looking)return got?.getTracks().forEach(t=>t.stop());
  $('call').classList.toggle('blind',!got);if(!got){told('');$('cwhy').textContent=blocked(why);return}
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
const blocked=e=>e?.name==='NotAllowedError'?'Your browser is blocking the camera. Press the icon beside the web address, allow Camera and Microphone, then press Join the call. Or choose Just watch and listen.':'No camera or microphone was found, so you can watch and listen. If you do have one, close whatever else is using it, then press Join the call.';
function closeCall(){$('call').hidden=true;dropMirror();if(!call?.state.has)audioKind('playback')}
function pickCall(asker){
  if(!callable()||(call?.state.on&&!asker))return;$('cwhy').textContent='';
  // The same choice is made again after a reload
  const c=mineCall()||{};
  if(!asker&&c.how==='second')return;
  wantCam=asker||c.cam!==false;wantMic=asker||c.mic!==false;
  if(!asker&&(TV?['pics','voices']:['on','listen']).includes(c.how)&&(TV||me||pend||store.get('quiz-name'))){$('cname').value=person();return joinCall(c.how)}
  $('cnbox').hidden=TV||people_()&&(!!me||!!pend);$('cnbox').querySelector('label').textContent=me||pend?'Who’s on this screen?':'Your name, shown under your picture';$('cname').placeholder=me||pend?'Sam, or Sam and Jo':'';$('cname').value=store.get('quiz-name')||'';$('call').hidden=false;$('call').scrollTop=0;if(!TV)steps($('call'),!asker&&me||pend&&!asker?1:-1);look();
  // A television nobody touches starts with pictures
  clearTimeout(idle);idle=0;if(TV&&!asker){idle=setTimeout(untouched,25000);$('cwhy').textContent='Pictures come on by themselves if nobody chooses.'}
}
let idle=0;function untouched(){if(!idle)return;clearTimeout(idle);idle=0;if(!$('call').hidden)joinCall('pics')}
if(TV)addEventListener('keydown',()=>{if(idle){clearTimeout(idle);idle=0;$('cwhy').textContent=''}},true);
// Hands the next request for a camera the pictures and sound already in hand
const lend=s=>{const d=navigator.mediaDevices;d.getUserMedia=()=>{delete d.getUserMedia;return Promise.resolve(s)}};
async function joinCall(how){
  const typed=$('cname').value.trim();if(!TV&&!$('cnbox').hidden&&typed!==person()){store.set('quiz-name',typed.slice(0,30));sendName()}
  const name=callName();
  if(how==='on'&&!name){$('cwhy').textContent='Type your name first, so people know who they’re looking at.';$('cname').focus();return}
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
  }catch(e){$('call').hidden=false;$('cwhy').textContent=blocked(e)}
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
// A quiz that runs itself from these controls keeps them going out of sight
let running=false,stalled=false;
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('ctl').querySelector('iframe')?.contentWindow&&e.data&&'running'in e.data){const was=running;running=!!e.data.running;if(was&&!running&&$('ctl').hidden){stalled=true;mineBar()}if(!running&&$('ctl').hidden)$('ctl').querySelector('iframe')?.remove()}});
function controls(open){
  if(open===!$('ctl').hidden)return;stalled=false;
  $('ctl').hidden=!open;document.body.classList.toggle('ctl',open);
  if(open&&!$('ctl').querySelector('iframe')){const f=document.createElement('iframe');f.title='Quizmaster’s controls';f.src=`run.html?in=1#${code}-${myKey()}`;$('ctl').append(f)}else if(!running)$('ctl').querySelector('iframe')?.remove();
  mineBar();callButtons();sheet();if(!open)settleIn();
}
// Whether the controls of the one whose turn it is are open on some page
let held=false;
function mineBar(){$('qm').hidden=!as||TV||!!preview;$('qm').textContent=$('ctl').hidden?(as===who&&many||stalled?'Your turn: open the controls':'Controls'):'Back to the quiz';$('qm').classList.toggle('now',$('ctl').hidden&&(as===who&&many||stalled||!!as&&!frame));const w=$('wait');if(w&&as)w.textContent=TV?'Waiting for the quizmaster':'You’re the quizmaster. Press Controls to begin.'}
// The controls open and close by themselves as turns change, unless they're open on another screen
function turned(m){
  const was=who;who=m.who;many=m.many;held=!!m.open;mineBar();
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
    if(!fresh&&(!timing||Date.now()>timing.end)){const d=end-Date.now()-len*1000;QZ.skew=skew=Math.abs(d)>2000?d:0}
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
  if(was>s&&s>0&&s<=5)QZ.fx?.('tick');
  if(was>0&&!s){QZ.fx?.('gong');tellSr('Time’s up')}
  nudge();
}
setInterval(countdown,200);
// While time is running, says quietly which questions this team hasn't answered
function nudge(){
  const n=$('nudge'),vote=frame?.phase==='vote',o=able()&&timing&&!$('clock').hidden&&frame?.rid&&!frame.ans&&!(frame.act?.team===me.id)?open((vote?'v-':'')+frame.rid):null,s=shownS;
  const l=o?Array.from({length:o.k},(_,i)=>i).filter(i=>can(o.id,i)&&takes(kindAt(o.id,i))):[],gap=l.filter(i=>!(my[o.id]?.[i]||'').replace(/^▸/,'').trim()),safe=!!l.length&&!gap.length&&l.every(i=>kept[o.id+'/'+i]===my[o.id][i]);
  n.hidden=!o||!(safe||gap.length&&s<=Math.max(10,timing.len/2));if(n.hidden)return;
  n.disabled=safe;n.dataset.r=o.id;n.dataset.q=gap.includes(frame.i)?frame.i:gap[0]??'';
  n.textContent=vote?(safe?'Your vote is in':'No vote yet'):safe?(l.length>1?'Your answers are in':'Your answer is in'):gap.length===1?(frame.k==='q'&&gap[0]===frame.i?'No answer yet':`No answer to ${gap[0]+1}`):gap.length<4?`No answers to ${gap.slice(0,-1).map(i=>i+1).join(', ')} and ${gap[gap.length-1]+1}`:`${gap.length} without an answer`;
}
$('nudge').onclick=()=>{
  const {r,q}=$('nudge').dataset,find=b=>[...$(b).querySelectorAll('input[data-r],.choose,.yin')].find(e=>e.dataset.r===r&&e.dataset.q===q);let e=find('sheet')||find('root');
  if(!e){$('mya').onclick();e=find('ms')}
  e?.scrollIntoView({block:'center'});(e?.matches('.choose,.yin')?e.querySelector('button,input,[tabindex]'):e)?.focus();
};

// ---- Team talk, typed messages, and who is here
// Each person on the call hears only their own team while it's on
let talkTeam=false,earsT=0;
const theCall=()=>call?.state.on?call.state:null;
const inTeam=(p,t)=>p.team?p.team===t.id:p.n===t.n||p.n.endsWith(', '+t.n);
function talkNow(on){
  if(on===talkTeam)return;talkTeam=on;clearTimeout(earsT);const e=$('ears'),s=theCall();
  if(!on){if(!e.hidden&&s&&!TV){ears('all','Everyone can hear everyone again');beep(523,0,.12,.06);beep(784,.12,.2,.06);tellSr('Everyone can hear everyone again');earsT=setTimeout(()=>{e.hidden=true},6000)}else e.hidden=true}
  else{earsNow();if(!e.hidden){beep(784,0,.12,.06);beep(523,.12,.2,.06);tellSr(e.textContent)}}
  $('faces').classList.toggle('teamed',on);mates();
}
function ears(c,t){const e=$('ears');e.className=c;face(e,ICON(c==='all'?'<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>':'<circle cx="8" cy="9" r="3"/><circle cx="16.500" cy="9" r="3"/><path d="M2.500 19q0-6 5.500-6t5.500 6M14 13.500q1-.5 2.500-.5 5 0 5 6"/>')+`<span>${esc(t)}</span>`);e.hidden=false}
function earsNow(){
  if(!talkTeam)return;const s=theCall();if(!s||!joined){$('ears').hidden=true;return}
  if(TV)return ears('team','Team talk: each team is talking among themselves');
  const alone=me&&!s.people.some(p=>p.id!==s.id&&inTeam(p,me));
  ears('team',!me?'Team talk: each team is talking among themselves':alone?'Team talk: nobody else from your team is on the call':!s.has?`Team talk: you hear only ${me.n}`:!s.mic||s.held?'Team talk. Your microphone is off':'Only your team can hear you');
}
// Marks the pictures of this team while only they can be heard
function mates(){const s=theCall();if(!s||!me)return;for(const f of $('faces').children){const p=s.people.find(p=>p.id===f.dataset.id);f.classList.toggle('mate',!!p&&(p.id===s.id||p.host||inTeam(p,me)))}}

// Typed messages, to this team or to everyone
let chats=[],unread=0,toTeam=false,lineId=null;
const chatOn=()=>joined&&!preview&&!!frame&&frame.chat!==false,maySay=()=>chatOn()&&!TV&&(!!me||!!person());
function chatButton(){
  const on=maySay()||chatOn()&&!TV&&chats.length>0,tight=$('strip').classList.contains('tight');$('say').hidden=!on||tight&&!unread&&$('chat').hidden&&!$('mic').hidden&&innerWidth<360;if(!chatOn()){chatShow(false);$('line').hidden=true}
  face($('say'),ICON('<path d="M4 5h16v11H11l-5 4v-4H4z"/>')+(tight?'':'<span>Messages</span>')+(unread?`<em>${unread>9?'9+':unread}</em>`:''));$('say').setAttribute('aria-label',unread?`Messages, ${unread} new`:'Messages');
}
const line=(m,all)=>`<b>${esc(m.mine?'You':m.n||'Someone')}</b>${m.to==='team'?' <i>to your team</i>':''} ${esc(m.t)}`;
function hearChat(m){
  if(!m||typeof m.t!=='string'||frame?.chat===false)return;m={id:String(m.id??''),n:String(m.n||'').slice(0,40),t:m.t.slice(0,300),to:m.to,at:m.at};
  // A person's own message comes back with its number
  const own=chats.find(c=>c.mine&&!c.id&&c.t===m.t&&c.to===m.to);if(own){own.id=m.id;return}
  if(m.id&&chats.some(c=>c.id===m.id))return;
  chats=[...chats,m].slice(-100);if($('chat').hidden){unread++;lineId=m;$('line').innerHTML=line(m);$('line').hidden=!$('ctl').hidden||(frame?.k==='win'&&!ended_)||['intro','hal'].includes(frame?.k);tellSr(`${m.n||'Someone'} says ${m.t}`)}
  chatList();chatButton();
}
// Messages from before this page was opened
function earlier(l){if(!chatOn())return;const old=l.filter(c=>c&&typeof c.t==='string'&&!chats.some(x=>x.id===String(c.id))).map(c=>({id:String(c.id),n:String(c.n||'').slice(0,40),t:c.t.slice(0,300),to:c.to,at:c.at}));if(!old.length)return;chats=[...old,...chats].sort((a,b)=>(a.at||Infinity)-(b.at||Infinity)).slice(-100);chatList();chatButton()}
function unsay(id){id=String(id);if(!chats.some(c=>c.id===id))return;chats=chats.filter(c=>c.id!==id);if(unread)unread--;if(lineId?.id===id)$('line').hidden=true;chatList();chatButton()}
function chatList(){const l=$('chat').querySelector('ol'),low=l.scrollHeight-l.scrollTop-l.clientHeight<60;l.innerHTML=chats.map(m=>`<li class="${m.mine?'mine_':''} ${m.to==='team'?'team':''}">${line(m)}</li>`).join('')||'<li class="none">No messages yet</li>';if(low)l.scrollTop=1e6}
function chatShow(on){
  const c=$('chat');if(c.hidden===!on)return;c.hidden=!on;$('say').setAttribute('aria-expanded',on);
  if(on){
    unread=0;$('line').hidden=true;toTeam=!!me&&frame?.sides!=='people'&&(talkTeam||toTeam);chatTo();chatList();$('chat').querySelector('ol').scrollTop=1e6;$('chat').querySelector('form').hidden=!maySay();
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)$('ct').focus();else c.querySelector('header button').focus();
  }else if($('chat').contains(document.activeElement)||usesKeys)$('say').focus();
  chatButton();
}
function chatTo(){const b=$('cto');b.hidden=!me||frame?.sides==='people';b.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.to==='team')===toTeam));$('ct').placeholder=toTeam?'Message your team':'Message everyone';$('ct').setAttribute('aria-label',$('ct').placeholder)}
$('cto').onclick=e=>{const b=e.target.closest('[data-to]');if(b){toTeam=b.dataset.to==='team';chatTo();$('ct').focus()}};
$('say').onclick=$('line').onclick=()=>chatShow($('chat').hidden);
$('chat').querySelector('header button').onclick=()=>chatShow(false);
$('chat').querySelector('form').onsubmit=e=>{
  e.preventDefault();const t=$('ct').value.trim(),note=$('cn');note.textContent='';if(!t)return;
  if(ws?.readyState!==1){note.textContent='Not sent: this page is reconnecting. Press Send again in a moment.';return}
  const to=toTeam&&me?'team':'all';const s=t.replace(/\s+/g,' ').trim().slice(0,300);ws.send(JSON.stringify({chat:{t:s,to}}));chats=[...chats,{id:'',mine:true,n:'',t:s,to}].slice(-100);$('ct').value='';chatList();$('chat').querySelector('ol').scrollTop=1e6;
};
// The line with the last message goes when the screen changes
function heard_(){$('line').hidden=true}

// The holding page says who is here: everyone on the call, and the teams nobody on it belongs to
function meet(){
  const say=$('root').querySelector('#hold .say');if(!say)return;const s=theCall(),pics=document.body.classList.contains('cams'),people=(s?.people||[]).filter(p=>!p.tv),sides=frame.sides;
  const l=[...(pics?[]:people.map(p=>p.n)),...(sides==='mix'?[]:teams).filter(t=>t.n.trim()&&!people.some(p=>inTeam(p,t))).map(t=>t.n)],most=innerWidth<700?8:16;
  const wait=sides==='mix'&&joined&&!me&&!TV,mine=sides==='mix'&&me,h=l.length||wait||mine?`${mine?`<p class="wait">${esc(person()?`${person()}, y`:'Y')}ou’re in ${esc(me.n)}</p>`:''}${wait?`<p class="wait">${esc(person()?`Hello, ${person()}. `:'')}The quizmaster makes the teams. You’ll see yours here.</p>`:''}${l.length?`<h2>${pics?'Also here':sides==='people'||sides==='mix'?'Here so far':'Teams so far'}</h2><ul>${l.slice(0,most).map((n,i)=>`<li><b aria-hidden="true" style="--c:${QZ.theme(frame.theme).pal[(n.length*7+n.charCodeAt(0))%10].join(';--i:')}">${esc(n.replace(/^the /i,'').slice(0,1).toUpperCase())}</b>${esc(n)}</li>`).join('')}${l.length>most?`<li>and ${l.length-most} more</li>`:''}</ul>`:''}`:'';
  let d=say.querySelector('.meet');if(!h){d?.remove();return}if(!d){d=document.createElement('div');d.className='meet';say.append(d)}
  if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h;const m=say.closest('main').style;m.marginRight=m.marginRight?'':'.5px'}
}

// ---- A name for the person on this device, beside the team's
const person=()=>String(store.get('quiz-name')||'').trim(),people_=()=>frame?.sides==='people',mixed=()=>frame?.sides==='mix';
const callName=()=>{const p=people_()?'':person(),t=me?.n||(mixed()?'':pend);return p&&t&&p.toLowerCase()!==t.toLowerCase()?(p+', '+t).length<=40?p+', '+t:p:t||p};
// The place the service gave this device brings it back to the same team
const sendName=()=>{const n=people_()?me?.n||'':person(),place=store.get(`quiz-place-${code}`);if((n||place)&&!only&&ws?.readyState===1)ws.send(JSON.stringify({name:n,...(place?{place}:{})}))};
// The moment a team is made: its name, and everyone in it
let sideT=0;
function sided(m){
  const s=m.side;if(!s?.id)return;const same=me?.id===s.id;me={id:s.id,n:String(s.n||'')};store.set(`quiz-team-${code}`,me);wants=null;teams=[...teams.filter(t=>t.id!==s.id),{id:s.id,n:me.n}];
  my={};kept={};enter({id:s.id,n:s.n});if(call?.state.on)call.rename(callName());sheet();yours();lobby();meet();if(same||!joined||TV)return;
  const show=()=>{const names=[...new Set([...(Array.isArray(s.who)?s.who.map(x=>String(x?.n??x)):[]),...(theCall()?.people||[]).filter(p=>inTeam(p,me)).map(p=>p.n.replace(', '+me.n,''))])].filter(n=>n&&n!==person());
    $('side').querySelector('h1').textContent=me.n;$('side').querySelector('ul').innerHTML=[person()||'You',...names].map((n,i)=>`<li style="--i:${i}"><b aria-hidden="true">${esc(n.slice(0,1).toUpperCase())}</b>${esc(i?n:n==='You'?n:n+' (you)')}</li>`).join('');$('side').querySelector('.with').textContent=names.length?'':'Your team can be in different places. Look for its name under their pictures.'};
  show();$('side').hidden=false;QZ.fx?.('tada');tellSr(`You’re in ${me.n}`);clearInterval(sideT);let k=0;sideT=setInterval(()=>{if(++k>8||$('side').hidden)return sideShut();show()},1500);
}
function sideShut(){clearInterval(sideT);$('side').hidden=true}
$('side').querySelector('button').onclick=()=>{sideShut();choose()};

// ---- After the results: everyone's pictures large, and a quiz of one's own
let staying=false;
function stays(){
  const last=frame?.k==='board'&&!!frame.last&&joined&&!preview,c=document.body.classList;if(!last)staying=false;const pics=c.contains('cams');
  $('after').hidden=!last||TV&&!pics;$('stay').hidden=!last||!(pics||callable());$('own').hidden=!last||TV;$('stay').textContent=pics?(staying?'Back to the results':'Stay and talk'):'Join the call and talk';c.toggle('stay',staying&&pics);
}
$('stay').onclick=()=>{if(!document.body.classList.contains('cams')){if(theCall())call.pictures();else pickCall(true);return}staying=!staying;callButtons()};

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
  const on=f.k==='board'&&!!f.last&&!TV&&!preview&&(f.rows||[]).some(r=>+r.s>0);$('save').hidden=!on;stays();photo=null;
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
  const t=['INPUT','TEXTAREA'].includes(document.activeElement?.tagName),up=t&&view_.scale<1.05&&innerHeight-view_.height>110,c=document.body.classList;
  document.documentElement.style.setProperty('--room',up?view_.height+'px':'100%');if(c.contains('kb')!==up)c.toggle('kb',up);
  if(up){if(scrollY||view_.offsetTop)scrollTo(0,0);if(!document.activeElement.closest('#sheet.one'))document.activeElement.scrollIntoView({block:'center'})}
}
if(view_&&!TV){view_.addEventListener('resize',typingRoom);view_.addEventListener('scroll',()=>{if(document.body.classList.contains('kb')&&view_.offsetTop)scrollTo(0,0)});document.addEventListener('focusout',()=>setTimeout(typingRoom,250))}

// ---- Remote control: arrows move between buttons or scroll, OK presses
const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const layer=()=>['join','ask','call','side','sc','cs','ms','chat','menu'].map($).find(e=>!e.hidden)||document.body;
const choices=()=>[...(($('front')&&!$('front').hidden)?$('front'):layer()).querySelectorAll('button,input,a[href],select')].filter(b=>!b.disabled&&b.id!=='zoom'&&b.type!=='file'&&seen(b));
let usesKeys=TV;
// A television shows only the quiz and the people until the remote is used. The first press brings the buttons back
let touched=Date.now();
const restless=()=>!joined||!only&&!!document.querySelector('.yin,.choose,.af')||layer()!==document.body||!$('front').hidden||!!$('spot')?.querySelector('button')||!!document.querySelector('#show .snd')||call?.state.deaf||!$('ask').hidden;
function calm(on){$('hint').hidden=!on||frame?.k!=='hold';if(document.body.classList.contains('calm')===on)return;document.body.classList.toggle('calm',on);if(on){if(!$('tray').hidden)tray(false);document.activeElement?.blur()}else choose();arrange()}
if(TV&&!preview){
  setInterval(()=>calm(!restless()&&Date.now()-touched>6000),500);
  addEventListener('keydown',e=>{touched=Date.now();if(!document.body.classList.contains('calm')||e.key==='Escape')return;calm(false);e.preventDefault();e.stopImmediatePropagation()},true);
  for(const t of ['pointermove','pointerdown'])addEventListener(t,()=>{touched=Date.now();calm(false)});
}
function choose(){
  if(!usesKeys||preview||document.body.classList.contains('calm'))return;
  if(document.querySelector('dialog[open]')||document.activeElement?.closest('.yin')&&seen(document.activeElement))return;
  const c=choices();if(c.length&&!c.includes(document.activeElement))(c.find(b=>b.closest('.choose,.yin,.af')&&layer()===document.body)||c.find(b=>b.id==='scb'||b.id==='code'&&!b.value)||c.find(b=>b.matches('.solid,.choose [aria-pressed=true]'))||c.find(b=>!b.matches('.big,#cb'))||c[0]).focus({preventScroll:true});
}
new MutationObserver(()=>requestAnimationFrame(choose)).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
function step(k){
  const c=choices(),at=document.activeElement,v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1;
  if(!c.includes(at)){choose();if(c.length>0&&c.includes(document.activeElement)&&!v)return}
  const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
  if(c.includes(at)){
    const [x,y]=mid(at);let best=null,low=1e9;
    for(const b of c){if(b===at)continue;const [p,q]=mid(b),along=(v?q-y:p-x)*s,side=Math.abs(v?p-x:q-y);if(along<8)continue;const d=along+side*(v?2:6);if(d<low){low=d;best=b}}
    if(best){best.focus();best.scrollIntoView({block:'nearest'});return}
  }
  if(v){const box=[$('sc'),$('cs'),...document.querySelectorAll('.recap')].find(e=>seen(e)&&e.scrollHeight>e.clientHeight+4);box?.scrollBy({top:s*box.clientHeight*.6,behavior:'smooth'})}
}
addEventListener('keydown',e=>{
  if(preview||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
  const typing=['INPUT','TEXTAREA'].includes(e.target.tagName),bz=$('buzz');
  // The space bar is a buzzer too
  if(bz&&!typing&&e.key===' '&&layer()===document.body&&!e.target.closest('button:not(#buzz),.yin')){e.preventDefault();if(!e.repeat)buzzNow();return}
  if(e.target.closest('.yin')&&(e.key==='Enter'||e.key===' '))return;
  // The letter of a choice picks it
  const pick=!typing&&layer()===document.body&&document.body.classList.contains('picks')&&/^[a-f]$/i.test(e.key)&&document.querySelectorAll('#root .opts [data-v],#sheet .choose:not(.stake,.joker) [data-v]')[e.key.toLowerCase().charCodeAt(0)-97];if(pick){pick.click();pick.focus();return}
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
  if(!$('side').hidden){sideShut();return true}
  if(!$('chat').hidden){chatShow(false);return true}
  for(const i of ['cs','ms','zoom'])if(!$(i).hidden){flush();$(i).hidden=true;sweep();return true}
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
    w.onopen=()=>{met=true;const k=TV?'':myKey();if(k)w.send(JSON.stringify({as:k}));sendName();seenAt=Date.now();$('lost').hidden=true;call?.up(true);fresh=true;const t=wants||store.get(`quiz-team-${code}`);if(t?.n||t?.id)enter(t.id?{id:t.id,n:t.n}:{n:t.n})};
    w.onmessage=e=>{
      seenAt=Date.now();if(e.data==='pong')return;
      const m=JSON.parse(e.data);
      if(m.rtc){call?.hear(m.rtc);if(m.rtc.talk)talkNow(!!m.rtc.talk.team);return}
      if(m.react){floatUp(m.react);return}
      if(m.up){upped?.(m.up);return}
      if(m.chat){hearChat(m.chat);return}
      if('unsay'in m){unsay(m.unsay);return}
      if(m.buzz){if(frame?.buzz){quick={...m.buzz,at:frame.buzz.id};if(able()){sheet();buzzed()}else again(frame,latest)}return}
      if('secret'in m){secret=m.secret||null;bare_=false;sheet();return}
      if(m.side){sided(m);return}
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
      if(m.place&&!store.get(`quiz-place-${code}`))store.set(`quiz-place-${code}`,m.place);
      if(Array.isArray(m.chats))earlier(m.chats);
      if(m.now&&!timing){const d=m.now-Date.now();QZ.skew=skew=Math.abs(d)>2000?d:0}
      if('call'in m){canCall=m.call;lobby()}
      if(m.teams){teams=m.teams;if(me){const t=teams.find(t=>t.id===me.id);if(t)me.n=t.n;else{was_=me.id;me=null;store.set(`quiz-team-${code}`,mixed()?{wait:1}:null);if(joined&&!mixed())pickTeam();else sheet()}}if(!me&&was_&&teams.some(t=>t.id===was_)){const id=was_;was_='';enter({id})}lobby();meet()}
      if(m.cleared){my={};kept={};store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours()}
      if('team'in m){
        wants=null;
        if(m.team){
          const same=store.get(`quiz-team-${code}`)?.id===m.team.id;
          const new_=!me;me={id:m.team.id,n:m.team.n};store.set(`quiz-team-${code}`,me);sendName();if(call?.state.on)call.rename(callName());else if(joined&&!asked&&callable()&&!teamOpen()){asked=true;pickCall()}
          // Anything typed while the link was down is sent again
          const late=same?my:{};my=m.mine||{};
          for(const r in my)for(const q in my[r])kept[r+'/'+q]=my[r][q];
          for(const r in late)if(open(r))for(const q in late[r])if((my[r]?.[q]||'')!==late[r][q]){(my[r]||={})[q]=late[r][q];send(r,q)}
          store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours();lobby();if(frame)clues(frame.clues);if(new_&&frame?.y){last='';lastY='';put(frame)}
        }
      }
      if(m.kept){kept[m.kept.r+'/'+m.kept.q]=m.kept.t;fillAll()}
      if(m.shut){const id=m.shut.r+'/'+m.shut.q;kept[id]='shut';ownRound[m.shut.own?'add':'delete'](id);fillAll()}
      if(m.ans){(my[m.ans.r]||={})[m.ans.q]=m.ans.t;kept[m.ans.r+'/'+m.ans.q]=m.ans.t;store.set(`quiz-answers-${code}`,my);fillAll()}
      if(m.frame){const was=frame?.phones;const first=!was;put(m.frame);fresh=false;if(first||!asked)settleIn()}
    };
    w.onclose=e=>{if(w!==ws)return;if(!met)other=!other;call?.up(false);if(e.code===4004){$('lost').textContent='This quiz has been deleted';$('lost').hidden=false;return}missed=met?0:missed+1;if(missed>2){$('lost').innerHTML=`Still trying to connect. <a href="check.html" target="_blank" rel="noopener">Check your connection</a>, or reload the page. <small></small>`;$('lost').lastChild.textContent=`(${e.reason||'code '+e.code})`}else $('lost').textContent='Reconnecting… Your answers are safe here.';$('lost').hidden=false;clearTimeout(timer);timer=setTimeout(connect,1000+Math.random()*2000)};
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
    if(as&&many&&who===as){const w=who;who='';turned({who:w,many,open:held})}keepAwake();if(app)clip(latest);sheet();
    if(callable()){asked=true;pickCall()}
  };
  document.addEventListener('click',()=>quizIntro.wake());
  $('root').onclick=e=>{const i=e.target.closest('figure img');if(i){$('zoom').innerHTML=`<img src="${i.getAttribute('src')}" alt="">`;$('zoom').hidden=false}};
  $('zoom').onclick=()=>{$('zoom').hidden=true};
}
window.quizPlay={play,watch,preview,choose};
if(preview)watch(preview);
}
