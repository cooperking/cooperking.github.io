(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='4581b682fc'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('4581b682fc'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The players' page: joins a quiz by its code, shows each screen the quizmaster sends, and takes answers
{
const $=i=>document.getElementById(i),{esc,src,render,wear}=QZ;
const preview=new URLSearchParams(location.search).get('preview');
const API=QZ.API;
let code='',last='',lastY='',first=true,frame=null,muted=false,ws=null,keep=[],me=null,teams=[],my={},kept={},joined=false;
// What this page shows, for a button that changes while it is held (screens.js). Joining is the same whatever is asked meanwhile
QZ.where=()=>JSON.stringify(joined?[code,frame?.rid,frame?.i,frame?.k,frame?.phase]:[code]);
// A second tab in a game with friends is somebody else, who is known by what that tab keeps
let ready_=false;const where=k=>F?.guest()&&/^quiz-(team|place|answers)-/.test(k)?sessionStorage:localStorage,store={get(k){try{return JSON.parse(where(k).getItem(k))}catch{return null}},set(k,v){try{where(k).setItem(k,JSON.stringify(v))}catch{}}};

let U=null,F=null,D=null,A=null,W=null,R=null,P=null;
// The teams that were there when the page that asks for one opened, once the service has said which there are
let atOpen=null,toldTeams=false;
// The part that draws How it works comes a little after the first screen, or when one of those arrives. Until then its lines show as a title
let helping=null;const explainer=()=>helping||=new Promise(y=>{const s=document.createElement('script');s.src='v/4581b682fc/howto.js?v=4581b682fc';s.onload=()=>y(true);s.onerror=()=>{helping=null;s.remove();y(false)};document.head.append(s)});
// Once everybody's answer to a question is in, a chord, one time for each question
let rang='';const whole_=f=>{const at=f.whole?f.rid+'/'+f.i:'';if(at&&at!==rang){rang=at;QZ.fx?.('chord')}};
function put(f){
  if(!f||typeof f!=='object')return;
  // A game with friends has the site's own look
  if(F&&!TV)f.theme='party';
  if(!QZ.how.screen){if(f.how)explainer().then(on=>{if(on&&frame===f){last='';put(f)}});else if(!helping)setTimeout(explainer,4000)}
  frame=f;QZ.now=f;QZ.picNow=m=>src(code,m);whole_(f);remember(f);closing(f);setTimeout(()=>{backs.refresh();counted()});wear(f.theme);document.title=String(f.title||'Quiz');clock(f.timer);halted(f);lobby();if(as)mineBar();
  if(Array.isArray(f.ahead))fetchClips(f.ahead.map(m=>src(code,m)).filter(Boolean));
  if(Array.isArray(f.pics)&&!keep.some(i=>i.busy))for(const m of f.pics.slice(0,120)){const u=src(code,m);if(u&&!keep.some(i=>i.src===u)){const i=new Image();i.src=u;keep.push(i)}}
  const joining=first;first=false;
  const c=f.clip?{...f.clip,src:src(code,f.clip.m||{}),kind:f.clip.m?.k}:null;
  const now=JSON.stringify([f.k,f.at,f.title,f.theme,f.c,f.r,f.i,f.t,f.m,f.am,f.ans,f.items,f.rows,f.h,f.p,f.top,f.back,f.end,f.lines,f.eg,f.pic,f.o,f.last,f.when,f.join,f.how,f.rules,f.words,f.jokes]),part_=JSON.stringify([f.y,f.d,f.r,f.stage,f.phase,f.v,f.act,f.back_,f.buzz,f.got,f.stake,secret]);
  if(now===last&&part_!==lastY&&$('root').querySelector('main')){lastY=part_;return again(f,c)}lastY=part_;
  if(now===last){if(f.check&&f.check!==checked){checked=f.check;soundCheck()}sheet();clues(f.clues);yours();return clip(c)}
  setTimeout(callButtons);
  if(TV&&document.activeElement?.closest(only?'#faces':'#strip,#faces'))document.activeElement.blur();
  checked=f.check;closeCheck();park();last=now;ended_=false;document.body.classList.remove('party');saving(f);
  clues(f.clues);$('scb').hidden=true;$('zoom').hidden=true;
  if(Array.isArray(f.tunes))quizIntro.want?.(f.tunes.map(String).filter(n=>/^[a-z]{2,10}$/.test(n)));
  if(['intro','win','hal'].includes(f.k)){
    $('root').innerHTML='';document.body.style.cssText='';sheet();
    const age=Math.max(0,(Date.now()+skew-f.at)/1000),from=joining&&age>3?age:0;
    if(f.k==='hal')return quizIntro.again(f,from);
    if(f.k==='intro'&&quizIntro.open({...f.cfg,theme:f.theme,title:f.title},from))return;
    return quizIntro.start({...f.cfg,theme:f.theme,title:f.title},f.k==='win'?Math.min(from,40):from?Math.min(from,quizIntro.END-quizIntro.PRE+quizIntro.lead(f.cfg).q+1):0,f.k==='win'?f.win:undefined);
  }
  quizIntro.stop();const back=holding();draw(f);
  $('scb').hidden=f.k!=='hold'||!!preview||!!R?.quiet();
  if(f.k==='list')requestAnimationFrame(()=>{const e=[...document.querySelectorAll('#root .recap li strong')].pop()?.closest('li');if(!e)return;if(!preview)return e.scrollIntoView({block:'nearest'});
    // In the controls only this page scrolls, not the one around it
    const b=e.getBoundingClientRect();scrollBy(0,b.bottom>innerHeight?b.bottom-innerHeight+12:Math.min(0,b.top))});else scrollTo(0,0);yours();sheet();back();meet();R?.here();heard_();clip(c);announce(f);announcePart(f);
}
function draw(f){
  const p=render(view(f),code,fits&&document.body.classList.contains('cams'));
  document.body.style.cssText=p.css;$('root').innerHTML=p.h;if(tapped&&f.k==='q'&&f.o&&!f.ans)tiles(f);if(f.k==='board')ladder();
}
// A leaderboard on a screen with little room: the rows come closer together and lose their bars, then what everybody knew between them is said in one line, then not at all. Where there are too many rows all the same, one's own is in sight
function ladder(){
  const s=$('scores'),l=$('lead'),n=l?.querySelectorAll('[data-s]').length;if(!n||TV||document.body.classList.contains('friends'))return;
  s.classList.remove('tight','few','bare');l.style.removeProperty('--rh');const over=()=>l.scrollHeight>l.clientHeight+2,low=()=>{const h=Math.max(34,Math.floor((l.clientHeight-parseFloat(getComputedStyle(l).paddingBottom))/n));l.style.setProperty('--rh',h+'px');s.classList.toggle('tight',h<46);return!over()};if(!over()||low())return;
  s.classList.add('few');if(low())return;s.classList.add('bare');if(low()||!me)return;const own=(frame?.rows||[]).findIndex(r=>r.n===me.n),e=l.querySelectorAll('[data-s]')[own];if(e)l.scrollTop=e.offsetTop-l.offsetTop-(l.clientHeight-e.offsetHeight)/2;
}
// Another part of the same question: the words and pictures change, and a sound or clip that is playing carries on
function again(f,c){
  if(TV&&!only&&document.activeElement?.closest('#strip'))document.activeElement.blur();
  const on=playing&&c?.play===playing,back=holding(),spot=box&&box.id==='spot';draw(f);
  if(on&&$('spot')){$('spot').classList.add('on');if(spot)box=$('spot')}
  yours();sheet();back();if(!on)clip(c);announcePart(f);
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
// Sound is off when its person turned it off, and in a room where another screen plays it (room.js)
let off_=false;function hushed(on){off_=on;const q=!!R?.quiet();muted=on||q;player.muted=vid.muted=muted;altered?.mute(muted);call?.muffle(on);$('mute').hidden=q;$('mute').textContent=on?'Turn sound on':'Turn sound off';callButtons()}
$('mute').onclick=()=>hushed(!off_);
// This screen has become quiet or not, or may open its microphone or not
function roomed(){if(!R)return;hushed(off_);call?.room({silent:!R.voices(),shut:!R.open(),beside:R.beside()});if(R.isMic()&&call?.state.on&&call.state.cam&&!call.state.mic)call.mic()}
// Sound check: half the tune as music, the other half as a film clip
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function closeCheck(){checkRun++;if($('sc').hidden)return;$('sc').hidden=true;vid.pause();vid.onended=ended;appStop();layOff()}
async function soundCheck(){
  if(!joined&&!preview||R?.quiet())return;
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
  const y=e.target.dataset.y;if(!y)return;if(ws?.readyState===1)ws.send(JSON.stringify({heard:y}));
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
// Something this screen was playing is over. Where the service runs the quiz it waits for half of the screens to say so
const played_=at=>{if(selfrun===2&&joined&&!preview&&at&&ws?.readyState===1)ws.send(JSON.stringify({ended:at}))};
const ended=n=>{if(preview)channel?.postMessage({ended:n||playing});else{if(frame_())tellFrame({ended:n||playing});played_(n||playing)}};
let until=0;
vid.onended=()=>ended();
// A clip added whole stops at the end of the chosen piece
vid.addEventListener('timeupdate',()=>{if(until&&playing&&!vid.paused&&box&&box.id==='spot'&&vid.currentTime>=until){vid.pause();ended()}});

// ---- Clues that stay available until the round is answered
let cluesTimer;
function clues(c){
  // Screens that say what stays open have the list of open questions instead
  if((frame?.open||[]).some(e=>e.till)){const on=!able()&&backs.any();$('cs').hidden=true;$('cs').dataset.id='';$('cb').hidden=!on;document.body.classList.toggle('clued',on);if(on)$('cb').textContent='Look back';return}
  $('cb').hidden=!c;document.body.classList.toggle('clued',!!c);
  if(!c){$('cs').hidden=true;return}
  if(!Array.isArray(c.q))c={...c,q:[]};
  $('cb').innerHTML=`Look back<span>: ${esc(c.n)}</span>`;if(!$('cs').hidden&&$('cs').dataset.id===c.id)return;
  $('cs').hidden=true;$('cs').dataset.id=c.id;$('cs').querySelector('h2').textContent=c.n;
  $('cs').querySelector('ol').innerHTML=c.q.map((t,i)=>`<li>${esc(t)}${me&&can(c.id,i)?field(c.id,i,''):''}</li>`).join('');mount('cs');fill($('cs'));
}
$('cb').onclick=()=>{if((frame?.open||[]).some(e=>e.till))return backs.open();if(frame?.clues){$('cs').hidden=true;$('cs').dataset.id='';clues(frame.clues)}$('cs').hidden=false;clearTimeout(cluesTimer);if(!me)cluesTimer=setTimeout(()=>{$('cs').hidden=true},60000)};
$('cs').querySelector(':scope>button').onclick=()=>{flush();$('cs').hidden=true;sweep()};

// ---- Answering on this device
// Whether this team only watches the round on the screen: it was knocked out, or others play it
const barred=()=>!!me&&!!frame?.bar&&(frame.bar.ids||[]).includes(me.id);
const open=id=>barred()&&id.replace(/^[bvs]-/,'')===frame.rid?undefined:(frame?.open||[]).find(o=>o.id===id);
// Whether one question can be answered now. only: the one that is open, in a round that goes one at a time
// sealed: the questions that were open when this device changed teams. They stay as they are
let sealed=new Set();
const can=(id,q)=>{const o=open(id);return!!o&&!sealed.has(id+'/'+q)&&+q<o.k&&(o.only===undefined||o.only===null||o.only===+q)&&(!o.to||o.to===me?.id)};
// Whether a question was written by whoever made the quiz, in this device's own team. An answer to it isn't needed, and isn't scored
const hersQ=(r,q)=>{const h=frame?.hers;return!!h&&!!me&&h.t===me.id&&!!h.l?.[String(r).replace(/^[fvs]-/,'')]?.includes(+q)};
// Choices and questions seen so far, for the boxes on every page
const opts={},texts={},medias={};
// The questions this device has been shown and their answers, kept so that a team can look back at them on another day: {round id: {n name, q {question: [words, answer, how right theirs was from 0 to 1, what they said]}}}
let past={};
// The questions whose answers have been up on this page, by what ready-made questions are known by
const had_=new Set();
function keepTold(f){
  {const l=[f.ans?.had,...(Array.isArray(f.items)?f.items:[]).map(x=>x.had)].filter(i=>i!==undefined&&!had_.has(i));if(l.length&&joined&&!preview){l.forEach(i=>had_.add(i));QZ.seen?.add(l)}}
  if(!f.rid||f.eg||/^b-/.test(f.rid)||!me)return;const n=roundName(f.rid)||String(f.top||'').replace(/^\d+\. /,''),had=JSON.stringify(past[f.rid]),put=(q,t,a)=>{const r=past[f.rid]||={n,q:{}},was=r.q[q]||[];r.q[q]=[String(t||was[0]||'').slice(0,400),a?String(a).slice(0,200):was[1]||'',res[f.rid]?.[q]?+res[f.rid][q][0]||0:a&&got(f.rid,q,a,t)?1:was[2]||0,a?String(textOf(f.rid,q)||textOf('v-'+f.rid,q)||'').slice(0,300):was[3]||'',...(hersQ(f.rid,q)?[1]:[])]};
  if(f.k==='q')put(+f.i,f.t,f.ans?.a);else if(Array.isArray(f.items))f.items.forEach((x,q)=>{if(x.t||x.a)put(q,x.t,x.a)});
  if(past[f.rid]&&JSON.stringify(past[f.rid])!==had)store.set(`quiz-told-${code}`,past);
}
function remember(f){
  const keep=(r,q,l)=>{if(Array.isArray(l)&&l.length>1)(opts[r]||={})[q]=l.slice(0,6).map(String);else if(opts[r])delete opts[r][q]},word=(r,q,t)=>{if(t)(texts[r]||={})[q]=String(t)};
  for(const o of f.open||[]){if(Array.isArray(o.o))o.o.forEach((l,q)=>keep(o.id,q,l));if(Array.isArray(o.d))o.d.forEach((x,q)=>kin(o.id,q,x));if(Array.isArray(o.t))o.t.forEach((t,q)=>word(o.id,q,t));if(Array.isArray(o.m))medias[o.id]=o.m}
  if(!f.rid)return;setTimeout(()=>keepTold(f));
  if(f.k==='q'){if(f.o)keep(f.rid,f.i,f.o);word(f.rid,f.i,f.t);kin(f.rid,f.i,f.y?{y:f.y,d:f.d}:null);if(f.y&&f.phase==='vote'&&f.v)kin('v-'+f.rid,f.i,{y:f.y,d:{v:f.v}})}
  if(Array.isArray(f.items))f.items.forEach((x,q)=>{if(x.o)keep(f.rid,q,x.o);if(x.y)kin(f.rid,q,x);word(f.rid,q,x.t)});
}
// How a television is used, asked once for each quiz: 'phones', when it only shows the quiz, or 'here', when it is answered on with the remote
let only=TV,way='',near_=false;document.body.classList.toggle('answers',!only);
function useAs(w){way=w;only=TV&&w!=='here';store.set(`quiz-tv-${code}`,w);store.set('quiz-tv-way',w);document.body.classList.toggle('answers',!only)}
const able=()=>!!me&&!!frame?.phones&&!only;
// A list whose choices can be tapped on this screen is drawn without them
let tapped=false;
function view(f){
  // A screen without a buzzer shows who was first at once
  if(f.k==='q'&&quick&&f.buzz&&!f.buzz.who&&quick.at===f.buzz.id&&!(f.buzz.out||[]).includes(quick.id)&&!able())f={...f,buzz:{...f.buzz,who:quick.n}};
  // Whoever marks the answers and plays is told that some are theirs to mark
  if(+f.guess>0&&marker())f={...f,judge:1};
  if(f.k==='q'&&f.y&&able())f={...f,ctx:{me:me?.n||'',mine:my[f.rid]?.[f.i]||'',acting:f.act?isUp(f.rid,f.i):undefined,secret:isUp(f.rid,f.i)&&secret||undefined,pen:penOf(f.rid,f.i)}};
  if(f.k==='q'&&f.y&&able()&&!f.ans){const q=f.i,vote=f.phase==='vote'&&can('v-'+f.rid,q),k=kindAt(f.rid,q);if(vote)f={...f,voting:true,both:true};else if(k&&takes(k)&&can(f.rid,q)&&f.phase!=='show')f={...f,both:true}}
  if(TV&&only&&f.k==='hold'&&f.join&&!f.back)f={...f,join:'big',tv:F?.note?.()||' '};
  tapped=able()&&!!f.rid&&!!open(f.rid);if(!tapped)return f;
  if(f.k==='all'&&Array.isArray(f.items))return{...f,items:f.items.map(({o,...x})=>x)};
  return f;
}
// A television that shows the quiz: until it begins, how everybody in the room joins, with who is in. By itself while there has been no screen yet
const waitTv=()=>{if(!TV||!only||!joined||frame)return;const p=render(view({k:'hold',join:true,title:U?.title()||'Quiz',...(typeof U?.look()==='object'?{look:U.look()}:{theme:U?.look()})}),code);document.body.style.cssText=p.css;$('root').innerHTML=p.h;R?.here()};
$('mhow').onclick=()=>{menu(false);$('tvjoin').firstElementChild.innerHTML=QZ.join.tv(code,{title:frame?.title||U?.title()||'Quiz'});$('tvjoin').hidden=false;$('tvjoin').lastElementChild.focus()};
$('tvjoin').lastElementChild.onclick=()=>{$('tvjoin').hidden=true;choose()};
$('mtv').onclick=()=>{menu(false);QZ.telly.ask(code,o=>R?.into(o.room))};
const about=(r,q)=>`Answer to question ${+q+1}${texts[r]?.[q]?': '+texts[r][q]:''}`;
const choice=(t,i)=>`<button type="button" data-v="${esc(t)}" aria-pressed="false"><b>${'ABCDEF'[i]}</b><span>${esc(t)}</span></button>`;
// Turns the choices on a question's screen into buttons
function tiles(f){
  const u=$('root').querySelector('.opts'),l=opts[f.rid]?.[f.i];if(!u||!l)return;const d=document.createElement('div');
  d.className=u.className+' choose';d.dataset.r=f.rid;d.dataset.q=f.i;d.setAttribute('role','group');d.setAttribute('aria-label',about(f.rid,f.i));d.innerHTML=l.map(choice).join('')+'<i></i>';u.replaceWith(d);
}
const field=(r,q,label)=>kindAt(r,q)&&!kindAt(r,q).buzz?yinBox(r,q,label):opts[r]?.[q]?`<div class="choose" role="group" aria-label="${esc(about(r,q))}" data-r="${esc(r)}" data-q="${q}">${label?`<span>${label}</span>`:''}${label&&frame?.k==='title'&&texts[r]?.[q]?`<p class="cq">${esc(texts[r][q])}</p>`:''}<div class="n${opts[r][q].length} ${opts[r][q].some(t=>t.length>16)?'long':''}">${opts[r][q].map(choice).join('')}</div><i></i></div>`
  :`<label class="af">${label?`<span>${label}</span>`:''}<input data-r="${esc(r)}" data-q="${q}" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${frame?.k==='q'?'done':'next'}" aria-label="${esc(about(r,q))}"><i></i></label>`;
function fill(box){
  box.querySelectorAll('input[data-r]').forEach(i=>{if(document.activeElement!==i||TV&&!$('pad')&&pen!==i.dataset.r+'/'+i.dataset.q)i.value=my[i.dataset.r]?.[i.dataset.q]||'';mark(i)});
  box.querySelectorAll('.choose').forEach(c=>{const v=my[c.dataset.r]?.[c.dataset.q]||'';c.querySelectorAll('[data-v]').forEach(b=>{const on=!!v&&plain(b.dataset.v)===plain(v);b.setAttribute('aria-pressed',on);if(on&&!b.querySelector('i'))b.append(c.querySelector('i'))});c.classList.toggle('set',!!c.querySelector('[aria-pressed=true]'));mark(c)});
  freshen(box);
}
const fillAll=()=>{for(const i of ['sheet','cs','root'])fill($(i));backs.refresh();counted();nudge();guide()};
// What this page knows of the moment, for the line that says what to do and for How do I…?
function moment(){
  const f=frame||{},r=f.rid,q=+f.i,o=r?open(r):null,s=theCall(),list=f.k==='title'||f.k==='all',l=o&&list?Array.from({length:o.k},(_,i)=>i).filter(i=>can(o.id,i)&&takes(kindAt(o.id,i))):[],k=f.k==='q'&&f.y?QZ.kindOf(f):null;
  return{tv:TV,room:TV&&!!R?.others(),joined:joined&&!preview,able:able(),alone:people_(),phones:!!f.phones,paper:!f.phones&&!f.aloud,aloud:!!f.aloud,screen:TV&&only,free:!me&&!!f.phones&&!only,k:f.k,how:!!f.how,y:f.y,d:f.d,o:f.o,read:f.read&&!f.eg?f.read:null,eg:!!f.eg&&!/^b-/.test(r||''),ans:!!f.ans,phase:f.phase||'',boxes:!!f.boxes,buzz:!!f.buzz,taken:!!f.buzz?.who,clock:!!f.timer,
    role:f.act?isUp(r||'',q)?'up':'rest':'',turn:f.act?.s||0,got:!!f.act?.g?.includes(me?.id),guesses:!!k?.hit,waits:!!k?.secret&&!f.act,can:list?l.length>0:!!r&&can(r,q),val:f.y==='higher'?/^[hl]/.test((my[r]?.[q]||'').split(' ')[(f.d?.s||1)-1]||''):!!filled(my[r]?.[q]),knew:!!r&&knows(r,q),left:l.filter(i=>!hersQ(r,i)&&(!(my[r]?.[i]||'').trim()||half[r+'/'+i])).length,wrote:!!r&&hersQ(r,q),maker:as==='main'&&!!frame_(),sealed:!!r&&sealed.has(r+'/'+q),half:!F&&!!r&&(list?l.some(i=>half[r+'/'+i]):!!half[(can('v-'+r,q)?'v-':'')+r+'/'+q]&&(can(r,q)||can('v-'+r,q))),waited:waitedFor(),voting:!!r&&can('v-'+r,q)&&!knows(r,q),vote:!!my['v-'+r]?.[q],two:!!f.v?.two,all:!!f.v?.all,togo:parted.get(r+'/'+q)?.n||0,over:over.has(r+'/'+q),sure:parted.has(r+'/'+q),closed:!!o||!!f.timer||kept[r+'/'+q]==='shut',
    rounds:(f.open||[]).some(o=>!/^([vs]-|joker$)/.test(o.id)&&Array.from({length:o.k},(_,i)=>i).some(i=>can(o.id,i)&&takes(kindAt(o.id,i)))),any:Object.keys(my).length>0,owed:able()?backs.count():0,last:!!f.last,call:callable()||!!s,live:!!s,has:!!s?.has,mic:!!s?.mic&&!s?.held,cam:!!s?.cam,team:talkTeam,muted,chat:maySay(),report:reports_(),game:F?.help()||null,msg:tellNow()};
}
function guide(){if(!preview)QZ.guide?.show(moment())}
const howdo=on=>{on?QZ.guide.open(moment()):QZ.guide.close();if(!on&&usesKeys)$('hb').focus()};
$('hb').onclick=()=>howdo($('howdo').hidden);
$('howdo').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.go;howdo(false);if(g)$(g).onclick?.()};
// The button for coming back to questions, wherever it is
function counted(){laterFace();if(!$('chat').hidden)chatTop();const n=backs.count(),was=$('mya').dataset.n;if(me)for(const i of ['mya','mya2'])$(i).textContent=backs.says(n);$('mya').classList.toggle('owe',!!me&&n>0);document.body.classList.toggle('owes',!!me&&n>0);if(was!==String(n)){$('mya').dataset.n=n;if(ready_)callButtons()}}
// Whether the step that is on the screen is still to be chosen, in a kind that asks for one at each stage
const due_=(r,q)=>{const k=kindAt(r,q);return!!k?.step&&frame?.k==='q'&&frame.rid===r&&+frame.i===+q&&!k.step(my[r]?.[q]||'',frame.d?.s||1)};
// A question that takes one guess after another now: nothing is in until one of them is right
const guessesNow=(r,q)=>frame?.act?.s===2&&frame.rid===r&&+frame.i===+q&&!!kindAt(r,q)?.hit;
function mark(e){
  const {r,q}=e.dataset,open_=half[r+'/'+q],raw=guessesNow(r,q)||frame?.act?.s===2&&kindAt(r,q)?.brief&&isUp(r,q)?'':my[r]?.[q]||'',v=raw&&kindAt(r,q)?.lacks?.(raw)?'':filled(raw)?raw:'',k=kept[r+'/'+q],all=e.matches('.choose,.yin'),s=e.matches('.yin')?e.lastElementChild:(all?e:e.parentNode).querySelector('i');if(!s)return;
  const [c,w]=k==='shut'?['no',ownRound.has(r+'/'+q)?'You wrote this one':'Too late']:v&&open_&&!late_.has(r+'/'+q)?waitedFor()&&pen===r+'/'+q?['wait','The others are waiting']:['','']:v&&k===v?due_(r,q)?['','']:['in','In']:v?(late_.has(r+'/'+q)?['no','Not sent yet']:['go','Sending']):['',''];
  if(TV&&QZ.pad.isOpen()){const i=QZ.pad.at();if(i&&(e.contains(i)||e===i))QZ.pad.state(i,c,w)}const show=c==='wait'?'':w;
  if(s.dataset.c===c)return;const pop=c==='in'&&s.dataset.c==='go';s.dataset.c=c;s.className=c+(pop?' pop':'');s.textContent=show;
  (all?e:e.parentNode).classList.toggle('ok',c==='in');if(pop&&!heardIn.has(r+'/'+q)){heardIn.add(r+'/'+q);QZ.fx?.('in',me?.n);tellSr('Your answer is in')}
}
// Answers whose arrival has been heard once: changing one is silent
const late_=new Set(),ownRound=new Set(),heardIn=new Set();
const waiting={},lateT={};
let renewed=0,renew=()=>{};
function send(r,q){clearTimeout(waiting[r+'/'+q]);delete waiting[r+'/'+q];if(ws?.readyState===1&&me)ws.send(JSON.stringify({ans:{r,q:+q,t:my[r]?.[q]||'',...(F?writing[r+'/'+q]?{w:QZ.pad?.isOpen()?2:1}:{}:half[r+'/'+q]&&(my[r]?.[q]||'').trim()?{w:half[r+'/'+q]}:{})}}))}
// Answers that are still being written, by anybody in this team: {round/question: 1, or 2 with a television's letters}. They are kept as they stand, and count as in once somebody has finished them.
// pen: the one being written on this device. It is finished by I've finished, Enter or Done, by going on to another box or pressing anything else, or when it has been left alone for REST with the keyboard down
let half={},pen='',alone=0,waits_=null;const REST=15000,halfKey=()=>`quiz-half-${code}`,penKey=()=>`quiz-pen-${code}`;
const setPen=id=>{pen=id;alone=0;try{id?sessionStorage.setItem(penKey(),id):sessionStorage.removeItem(penKey())}catch{}};
// In a game with friends, one counts as finished when its box is left, or after a while without a key
const writing={};
function write(r,q){
  const id=r+'/'+q;if(F){clearTimeout(writing[id]);writing[id]=setTimeout(()=>wrote(r,q),QZ.pad?.isOpen()?15000:6000);return}
  if(pen&&pen!==id)finish();const had=half[id];half[id]=QZ.pad?.isOpen()?2:1;setPen(id);if(!had){store.set(halfKey(),half);setTimeout(()=>{if(half[id]&&!(my[r]?.[q]||'').trim())unhalf(id);fillAll()})}
}
// An answer made of several things isn't finished until each of them has something, or I've finished is pressed. One that only its writer can tell is finished counts as that when nobody has touched it for as long as its kind says. over: puzzles that have ended early, with no goes left
const parted=new Map(),over=new Set();
function partly(r,q,k,d,v){
  if(F||preview)return;const id=r+'/'+q;let n=0,ms=0;try{n=v.trim()&&!over.has(id)?k.left?.(d,v)||0:0;ms=n?0:k.settles?.(d)||0}catch{}
  clearTimeout(parted.get(id)?.t);const was=parted.delete(id);
  if(!v.trim()||!n&&!ms){if(was&&half[id])unhalf(id);return}
  if(pen&&pen!==id)finish();if(!half[id]){half[id]=1;store.set(halfKey(),half)}setPen(id);parted.set(id,{n,t:ms?setTimeout(()=>{if(parted.has(id)){parted.delete(id);finish(id)}},ms):0});
}
function wrote(r,q){const id=r+'/'+q;if(!F)return finish(id);if(!writing[id])return;clearTimeout(writing[id]);delete writing[id];if(able()&&can(r,+q))send(r,q)}
function unhalf(id){if(pen===id)setPen('');if(!half[id])return false;delete half[id];store.set(halfKey(),half);return true}
function finish(id=pen,said){if(parted.has(id)){if(!said&&boxesOf(id).length)return;clearTimeout(parted.get(id).t);parted.delete(id)}if(!unhalf(id))return;const [r,q]=id.split('/');if(able()&&can(r,+q))send(r,q);setTimeout(fillAll)}
// Every place on this page where a question is answered
const boxesOf=id=>{const [r,q]=id.split('/');return[...document.querySelectorAll(`:is(input[data-r],.yin)[data-r="${CSS.escape(r)}"][data-q="${q}"]`)].filter(e=>e.offsetParent)};
// The tallest this page has been at each width, which tells whether the keyboard on the screen is up. In some browsers it only covers the foot of the page, and in others the page gets shorter with it, so what the page measures now doesn't tell. With nothing being typed for a second it is as tall as it is
const tallest={},tall=()=>tallest[innerWidth]=Math.max(tallest[innerWidth]||0,innerHeight),typesNow=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);let tallT=0;tall();
addEventListener('resize',()=>{tall();clearTimeout(tallT);tallT=setTimeout(()=>{if(!typesNow())tallest[innerWidth]=innerHeight},1000)});
const keysUp=()=>{const h=tall();return TV?false:matchMedia('(pointer:coarse)').matches&&!!window.visualViewport?h-visualViewport.height>110:true};
setInterval(()=>{
  if(!pen||!joined||!frame||!me)return;if(parted.has(pen)&&boxesOf(pen).length)return void(alone=0);if(!half[pen]||QZ.pad?.isOpen()&&QZ.pad.key()===pen)return void(alone=0);
  // The screen has moved on from under it
  const l=boxesOf(pen);if(!l.length)return cutShort();
  if(l.some(e=>e.contains(document.activeElement))&&document.hasFocus()&&keysUp()){alone=0;return}
  if(!alone)alone=Date.now();else if(Date.now()-alone>(waitedFor()?REST/3:REST))finish();
},1000);
// The question went while it was being written here. What there is counts as this team's answer, and can be changed later where the round stays open. Whoever has opened the controls over it isn't told
function cutShort(){const id=pen,[r,q]=id.split('/');if(!half[id]||!(my[r]?.[q]||'').trim()||/^[vs]-/.test(r)||!can(r,+q))return setPen('');finish(id);backs.refresh();counted();if(!TV&&$('ctl').hidden)U?.say?.(`Question ${+q+1} is in as “${textOf(r,q)}”. You can still change it.`)}
document.addEventListener('focusin',e=>{if(!pen||F)return;const b=e.target.closest?.('.yin,input[data-r]'),d=b?.dataset;if(d?.r&&d.r+'/'+d.q!==pen&&(b.matches('input')||e.target.matches('input,textarea')))finish()});
// A press inside the box finishes it as well where that is what it still lacked
// A finger's press counts for the button that it went down on, also when the page moves under it before the press is over, as when a keyboard comes or goes. A button that slides under a finger which went down on something else isn't pressed
const BUTTONS='button,a[href],summary,select';let finger=null;
// What a finger that came down beside a button may have meant: the ones within its width, and where each was, as a phone gives them a press that just misses. Nothing when it came down on something that takes a press itself
const beside=(on,x,y)=>new Map(on.closest?.('input,textarea,label,canvas,.y-paper,[contenteditable]')?[]:[10,20].flatMap(d=>[[d,0],[-d,0],[0,d],[0,-d],[d,d],[-d,d],[d,-d],[-d,-d]]).map(([a,b])=>document.elementFromPoint(x+a,y+b)?.closest(BUTTONS)).filter(Boolean).map(b=>[b,b.getBoundingClientRect()]));
// The only one there was, or one that has stayed where it was
const meant=(near,b)=>{const r=near?.get(b),n=r&&b.getBoundingClientRect();return!!r&&(near.size===1||Math.hypot(n.left-r.left,n.top-r.top)<=4)};
// What a button is known by when it is drawn again: its name, its data and what a screen reader calls it, and in a question or its answers which question that is. Its words count where it has neither name nor data, and for Pause, which is Carry on as well. Others may change theirs, as when somebody else in the team types
const known_=b=>{if(!b)return b;const own=b.id||Object.keys(b.dataset).length;return JSON.stringify([b.tagName,b.id,Object.entries(b.dataset).filter(([k])=>k!=='h').sort(),b.getAttribute('aria-label'),b.closest('#sheet,#ms,#root .q')?[frame?.rid,frame?.i]:0,!own||b.dataset.do==='pause'?b.textContent:0])};
addEventListener('pointerdown',e=>{const b=e.target.closest?.(BUTTONS)||null;finger=e.pointerType==='touch'&&e.isPrimary?{on:e.target,b,known:known_(b),at:Date.now(),near:b?null:beside(e.target,e.clientX,e.clientY)}:null},true);addEventListener('pointercancel',()=>{finger=null},true);
addEventListener('click',e=>{
  const f=finger;finger=null;if(!f||!e.isTrusted||Date.now()-f.at>1500)return;
  // One that has gone isn't pressed, and neither is what came in its place, unless it is the same button drawn again
  const was=f.b,is=e.target.closest?.(BUTTONS)||null;if(was===is||(was?!was.isConnected&&known_(is)===f.known:meant(f.near,is)))return;
  e.stopImmediatePropagation();e.preventDefault();if(was&&!was.disabled&&was.getClientRects().length)was.click();
},true);
document.addEventListener('click',e=>{if(!pen||F||!joined)return;const b=e.target.closest?.('button,a[href],summary,select');if(!b||b.closest('#pad')||b.id==='nudge'||b.closest('#line,#tmsg,#chat'))return;
  if(boxesOf(pen).some(x=>x.contains(b))){const id=pen,[r,q]=id.split('/'),k=kindAt(r,q);if(k?.lacks)setTimeout(()=>{if(pen===id&&!k.lacks(my[r]?.[q]||''))finish(id)});return}finish(pen,b.id==='fin')},true);
// Enter in a box that has nothing after it. One that takes one thing after another isn't finished by it
document.addEventListener('keydown',e=>{
  const y=e.key==='Enter'&&!F&&pen&&e.target.closest?.('.yin');if(!y||y.dataset.r+'/'+y.dataset.q!==pen||e.target.tagName!=='INPUT'||adds(e.target))return;
  const l=[...y.querySelectorAll('input')].filter(QZ.pad.takes);if(l[l.length-1]===e.target)setTimeout(()=>finish());
},true);
// Whether everybody else has finished what the screen asks. The names of who hasn't come with it
const waitedFor=()=>!!me&&!!waits_&&(waits_.l||[]).includes(me.id);
// The notice on a screen that is still being typed on when its question is about to close
let soonT=0;
function closing(f){
  const e=$('soon'),c=f.closing,l=c&&(c.l||[]).filter(id=>F?writing[id]:pen===id||half[id]&&QZ.pad?.isOpen()&&QZ.pad.key()===id);clearInterval(soonT);if(!l?.length){e.hidden=true;return}
  const end=c.end-skew,tick=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));if(e.firstChild.textContent!==String(s))e.firstChild.textContent=s;if(end-Date.now()<500)flush()};
  const does=$('sheet').querySelector('.y-paper')?'drawing':'typing';e.innerHTML=`<b></b><span>Nearly time. Finish what you’re ${does}: it counts.</span>`;e.hidden=false;tick();soonT=setInterval(tick,200);tellSr(`A few seconds left. Finish what you’re ${does}`);QZ.fx?.('tick');
}
// What somebody typed for a lie turns out to be the truth. Their kind of question says what to do with it, and only this team hears of it
function truly({r,q,t}){
  const v=kindAt(r,q)?.knew?.(my[r]?.[q]||'',String(t||''));if(!v)return;
  if(can(r,q))answer(r,q,v,true);else{my[r][q]=v;kept[r+'/'+q]=v;store.set(`quiz-answers-${code}`,my);halt(['sheet','v-'+r,q].join('|'));mount('sheet')}
  fillAll();tellSr('That’s the truth. Now make one up. You score for knowing');QZ.fx?.('right');const i=can(r,q)&&$('sheet').querySelector(`.yin[data-r="${CSS.escape(r)}"] input`);if(i&&!QZ.pad?.isOpen())i.focus({preventScroll:true});
}
// What there is of an answer, without the marks that say who gave it or what was typed first
const filled=v=>String(v||'').replace(/^(?:▸|✓[^\n]*\n?)/,'').trim(),knows=(r,q)=>kindAt(r,q)?.id==='bluff'&&(my[r]?.[q]||'')[0]==='✓';
function flush(){for(const k in waiting){const [r,q]=k.split('/');send(r,q)}}
// Keeps an answer on this device and sends it. One that isn't acknowledged is sent again on a new link
function answer(r,q,t,now){
  const had=my[r]?.[q]||'';(my[r]||={})[q]=t;store.set(`quiz-answers-${code}`,my);const id=r+'/'+q;
  if(!/^([fvs]-|joker$)/.test(r)&&t.trim()&&t!==had&&backs.flagged(r,q))answer('f-'+r,q,'',true);
  if(half[id]&&!t.trim())unhalf(id);clearTimeout(waiting[id]);if(now)send(r,q);else waiting[id]=setTimeout(()=>send(r,q),150);
  F&&setTimeout(()=>F.bar());late_.delete(id);if(!$('chat').hidden)setTimeout(chatTop);
  // Looked at once nothing more has been typed for a while, so that a letter still on its way isn't called late
  clearTimeout(lateT[id]);lateT[id]=setTimeout(()=>{if(kept[id]!=='shut'&&(my[r]?.[q]||'')!==(kept[id]||'')){late_.add(id);fillAll();if(ws?.readyState===1&&Date.now()-renewed>9000){renewed=Date.now();renew()}}},4500);
}
document.addEventListener('input',e=>{
  if('own'in e.target.dataset)return;const d=e.target.dataset,y=e.target.closest('.yin');if(y&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'&&!['range','checkbox','radio','file'].includes(e.target.type)))write(y.dataset.r,y.dataset.q);if(!d?.r||y)return;
  // The first letter of an answer that was finished goes at once: a quiz that runs itself goes on a moment after the last one is in
  const new_=!F&&!half[d.r+'/'+d.q];write(d.r,d.q);answer(d.r,d.q,e.target.value,new_);mark(e.target);nudge();backs.refresh();counted();
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.choose [data-v]');if(!b||b.closest('.yin'))return;const {r,q}=b.closest('.choose').dataset;
  answer(r,q,b.dataset.v,true);fillAll();
});
// A finger on the box of an answer that is in: it is being written again from then on, before the first letter
let tapped_=0;document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&e.target.closest?.('input[data-r]'))tapped_=Date.now()},true);
document.addEventListener('focusin',e=>{const d=e.target.dataset,go=()=>{if(F||preview||!frame?.phones||document.activeElement!==e.target||Date.now()-tapped_>1200)return;const id=d.r+'/'+d.q;if(half[id]||!(my[d.r]?.[d.q]||'').trim()||!can(d.r,+d.q)||/^[fvs]-/.test(d.r))return;write(d.r,+d.q);send(d.r,+d.q);fillAll()};if(e.target.matches?.('input[data-r]')&&!QZ.pad?.isOpen())setTimeout(go)});
document.addEventListener('focusout',e=>{const d=(e.target.closest('.yin')||e.target).dataset;if(!d?.r)return;const id=d.r+'/'+d.q;if(F&&writing[id]&&QZ.pad?.key()!==id)wrote(d.r,d.q);else if(waiting[id])send(d.r,d.q)});
let drawn='',mineOn=false,here=false,asked1='';
// Whether a show has the whole screen: the opening, the pretend restart, or the winners' until their names are up
const inShow=()=>['intro','hal'].includes(frame?.k)||frame?.k==='win'&&!ended_;
// The foot of the page. During a show it is there only for whoever can move the quiz on, with nothing but the buttons for that, or Controls where they run it by hand, and the show ends above it
function footer(){
  const s=inShow()&&$('ctl').hidden,row=!$('auto').hidden&&$('auto').classList.contains('stage')||!$('qm').hidden&&(as==='main'||as===who),off=!joined||!!preview||s&&!row,was=document.body.classList.contains('staged');$('strip').hidden=off;document.body.classList.toggle('staged',s&&!off);if(was&&!off&&!s)setTimeout(callButtons);
  if(off||s){$('menu').hidden=true;if(!$('tray').hidden)tray(false)}
}
// Whether a round that isn't on this screen, or in Look back, can be answered
const elsewhere=()=>backs.any();
function sheet(){
  const f=frame||{},o=able()&&f.rid?open(f.rid):null;
  if(as)autoBar();footer();
  // On a television the reactions make room for whatever comes next, which then has the highlight
  if(TV&&!$('tray').hidden&&trayAt!==onNow()){tray(false);put_=$('react')}
  const free=!me&&f.phones&&!only&&!as&&(!mixed()||teams.some(t=>t.n.trim()));mineOn=able()||free;if(free)$('mya').textContent=people_()?'Join in':'Join a team';counted();
  $('tchange').hidden=!able();if(TV)$('tchange').hidden=!me||only;$('tchange').textContent=people_()?'Change name':'Change team';$('mname').hidden=!joined||!!F||!!preview||TV||people_();$('mleave').hidden=!joined||!!F||!!preview;
  if(tapped!==(able()&&!!o)&&(f.k==='q'&&f.o&&!f.ans||f.k==='all'&&f.items?.some(x=>x.o))&&!noisy()){last='';return put(f)}
  // Each question in a list has its box under it. Otherwise the boxes are in a sheet under the screen
  const list=!!o&&f.k==='all',q=f.k==='q'&&!f.ans,k=q&&f.rid?kindAt(f.rid,f.i):null,voting=q&&f.phase==='vote'&&able()&&can('v-'+f.rid,f.i)&&!!kindAt('v-'+f.rid,f.i),act=q&&f.act&&joined?f.act:null,ours=!!act&&act.team===me?.id;document.body.classList.toggle('inline',list);document.body.classList.toggle('sketched',q&&f.y==='sketch'&&f.act?.s===2);
  if(list){document.querySelectorAll('#root .recap li').forEach((li,i)=>{if(can(o.id,i)&&!li.querySelector('.af,.choose,.yin,.jump'))li.insertAdjacentHTML('beforeend',inList(o.id,i,''))});mount('root');fill($('root'))}
  const tile=$('root').querySelector('.opts.choose'),asks=!!o&&!list&&!tile&&(f.k==='title'?!!f.boxes:q&&can(f.rid,f.i)&&!(ours&&!k)&&!['show','vote'].includes(f.phase)&&(!k||takes(k)||typesIt(f))),one=asks&&f.k==='q';here=asks||list||!!tile||voting;if(tile)fill($('root'));
  const parts=[harkPart(f),able()&&barred()&&!f.ans?['bar'+(f.bar.n||[]).join(),`<p class="acting">${f.bar.top?'This round is for':'You’re out of this round. Still in:'} ${esc(QZ.typed.some(f.bar.n||[]))}.</p>`]:null,lastPart(f),jokerPart(f),stakePart(f),buzzPart(f),turnPart(f),act&&act.s!==1&&!(ours&&k?.input)&&!(!ours&&k?.secret&&!(only&&secret))?actPart(act,ours):ours&&f.y!=='would'&&innerWidth>=1000&&!matchMedia('(pointer:coarse)').matches?['mind','<p class="acting">If the others can see this screen, use a phone for this one.</p>']:null,voting?['vote'+f.rid+f.i,field('v-'+f.rid,f.i,kindAt(f.rid,f.i)?.voteInput?'':'Your vote')]:null,!asks?null:one?[JSON.stringify([o.id,f.i,k?.id,opts[o.id]?.[f.i]]),field(o.id,f.i,'')]
    :[JSON.stringify([o.id,o.k,o.only,opts[o.id],Object.values(ks[o.id]||{}).map(x=>x.y)]),`<div class="many ${Object.keys({...opts[o.id],...ks[o.id]}).length?'with':''}" style="--n:${Math.ceil(o.k/2)}">${Array.from({length:o.k},(_,i)=>can(o.id,i)?inList(o.id,i,i+1):'').join('')}</div>`],F?.part(f)||null].filter(Boolean),show=parts.length>0;
  // A new question takes the highlight back from the row of buttons at the foot, unless it was moved there just now
  {const k=one||tile||voting?`${f.rid}/${f.i}/${f.phase||''}`:'';if(k&&k!==asked1&&TV&&document.activeElement?.closest?.('#strip')&&Date.now()-touched>1200)document.activeElement.blur();if(k)asked1=k}
  document.body.classList.toggle('boxes',asks&&!one);document.body.classList.toggle('picks',!!tile||one&&!k&&!!opts[o.id]?.[f.i]);
  const big=voting||one&&!!k||parts.some(p=>p[2]);
  const now=show?JSON.stringify(parts.map(p=>p[0])):'';nudge();
  backs.refresh();if(!$('cs').hidden)mount('cs');
  if(now===drawn){mount('sheet');if(easel())shareOut();fill($('sheet'));buzzed();sweep();callButtons();guide();F?.bar();letters();return}
  flush();drawn=now;$('sheet').hidden=!show;$('sheet').classList.toggle('one',one||!asks);document.body.classList.toggle('kinded',big);document.body.classList.toggle('tall',big&&one&&!!k?.tall);
  $('sheet').innerHTML=parts.map(p=>p[1]).join('');if(TV&&$('ready')&&!$('ready').disabled&&layer()===document.body)$('ready').focus({preventScroll:true});
  mount('sheet');easel();fill($('sheet'));buzzed();sweep();$('sheet').scrollTop=0;guide();callButtons();F?.bar();shareOut();fitBuzz();
  letters();if($('pre')&&typesIt(f))ready__();else if(one&&!usesKeys&&matchMedia('(hover:hover) and (pointer:fine)').matches)cursor(now);
}
// Where there is a real keyboard the box of a new question has the cursor by itself, once nobody is in the middle of a word: what is still being typed was meant for the question before. now: what the sheet had when it was drawn
// The rest of what is being typed, when its box has gone, does nothing on the page: a space, Enter or a letter would pick something in the next question, or buzz. inBox: when the last letter was typed of a run that began in a box. A run ends with a rest of PAUSE, with Enter in the box, and with a key that goes somewhere, such as Tab
const PAUSE=800,writesIn=e=>e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&!/^(checkbox|radio|range|file|button|submit)$/.test(e.type);let keyed=0,inBox=0,cursorT=0;
addEventListener('keydown',e=>{
  if(/^(Shift|CapsLock|Control|Alt|AltGraph|Meta)$/.test(e.key))return;const now=Date.now(),was=now-inBox<PAUSE;keyed=now;if((e.ctrlKey||e.metaKey)&&!e.getModifierState?.('AltGraph'))return;
  const letter=e.key?.length===1||/^(Backspace|Process|Dead)$/.test(e.key);if(e.target.tagName&&writesIn(e.target)){inBox=letter?now:0;return}
  if(!was||!letter&&e.key!=='Enter'){inBox=0;return}
  inBox=now;e.preventDefault();e.stopImmediatePropagation();
},true);
function cursor(now){
  clearTimeout(cursorT);if(drawn!==now||layer()!==document.body||!$('ctl').hidden)return;const left=PAUSE-(Date.now()-keyed);if(left>0){cursorT=setTimeout(()=>cursor(now),left+20);return}
  if(!$('sheet').contains(document.activeElement))$('sheet').querySelector('.af input,.yin input:not([type]),.yin input[type=text]')?.focus({preventScroll:true});
}
// A round whose questions are only read out: players who can't hear them can ask to see them
let asked_=0;
function harkPart(f){
  if(f.k!=='title'||!f.boxes||!f.read||!joined||barred())return null;const on=Date.now()-asked_<45000;
  return['read'+[f.read.off,on],`<div class="hark">${f.read.off?'<p>The quizmaster’s microphone is off, so you may not hear the questions.</p>':''}${on?'<p role="status">Asked. The quizmaster can put the questions on the screen.</p>':'<button type="button" data-want>Can’t hear? Ask to see the questions</button>'}</div>`];
}
$('sheet').addEventListener('click',e=>{if(!e.target.closest('[data-want]')||ws?.readyState!==1)return;asked_=Date.now();ws.send(JSON.stringify({want:'words'}));sheet();tellSr('Asked');setTimeout(sheet,45500)});
// Whether there is something to draw on in the sheet. True when that has changed
function easel(){const c=document.body.classList,on=!$('sheet').hidden&&!!$('sheet').querySelector('.y-paper'),was=c.contains('draws');c.toggle('draws',on);return on!==was}
// On an upright phone the question comes first: what is pressed gives it the height that its words need, a little of each row at a time, then the line about how it is done. Only then do the words get smaller, and last of all what is pressed scrolls
const SHARES=[[1,1],[1,.9],[1,.82],[1,.82,1],[.93,.76,1],[.86,.72,1],[.8,.68,1],[.74,.64,1],[.68,.6,1],[.62,.6,1]];
let evened='';
function evenly(){
  const b=document.body,c=b.classList,s=$('sheet'),r=$('root'),q=r.querySelector('.q:not(.told,.given)'),t=q?.querySelector('.qt'),st=[s.style,r.style];evened=t?.textContent||'';
  b.style.removeProperty('--sq');c.remove('brief_');for(const x of st)for(const k of['flex','maxHeight','minHeight'])x[k]='';
  if(!t||innerWidth>700||innerHeight<innerWidth||!c.contains('kinded')||['tv','split','gal','kb','draws','sketched','pad-alone','cutq_'].some(k=>c.contains(k))||s.hidden||q.querySelector('figure,#spot,.opts'))return;
  const all=r.offsetHeight+s.offsetHeight,round=r.offsetHeight-q.clientHeight+10,was=q.style.getPropertyValue('--k');s.style.flex='none';s.style.maxHeight='none';r.style.minHeight='0';let need=0,on=false;
  for(const [k,sq,brief] of SHARES){q.style.setProperty('--k',k);b.style.setProperty('--sq',sq);c.toggle('brief_',!!brief);need=Math.ceil(t.offsetHeight+round);if(need+s.offsetHeight<=all){on=true;break}}
  if(!on){s.style.flex='1 1 0'}r.style.minHeight=need+'px';was?q.style.setProperty('--k',was):q.style.removeProperty('--k');
}
// The words can come after what is pressed for them, and the sheet of the question before can go after both
addEventListener('uncut',()=>shareOut());
addEventListener('fitted',()=>{if((document.querySelector('#root .q:not(.told,.given) .qt')?.textContent||'')!==evened)shareOut()});
// Beside the question where the screen is wide and the controls are tall, and under it otherwise
function shareOut(){shared();evenly()}
function shared(){
  const c=document.body.classList;c.remove('split','wide','room','squeeze');if(!c.contains('kinded')||c.contains('gal')||c.contains('pad-alone'))return;
  const s=$('sheet'),W=$('root').clientWidth,H=innerHeight;if(W>620&&W>H*1.05&&(c.contains('draws')||c.contains('sketched')||s.scrollHeight>H*.4))c.add('split');
  // On a small phone held upright, controls that don't fit get the room of the row above and a lower countdown
  if(!c.contains('split')&&W<=480&&!c.contains('kb')&&s.scrollHeight>s.clientHeight+2)c.add('squeeze');
  // On a phone held sideways, controls that don't fit get more of the width, then the pictures' room as well
  if(!c.contains('split')||H>480)return;const over=()=>s.scrollHeight>s.clientHeight+2;if(over())c.add('wide');if((over()||s.querySelector('.y-sort'))&&c.contains('cams'))c.add('room');
}
// ---- Answering with a television's remote. The letters (tv.js) are up for one box at a time, the one that is being looked at, and never type anywhere else
const PLACES=['ms','cs','sheet','root'],PUZZLE=['vowels','jumble','letters','clues','first','blanks','trail'],SELF=['buzzer','number','vowels','first','letters','clues','list','free','bluff','line','poll'],MANY=/^(in )?(about |roughly |exactly )?(how (many|much|old|long|far|tall|high|deep|heavy|fast|big)|(what|which) (year|age|number|score))\b/i;
// A question's box, wherever the page has drawn it by now
function boxAt(i){
  const y=i.closest('.yin'),{r,q}=(y||i).dataset,place=PLACES.find(p=>$(p).contains(i));if(!r||!place)return{r:'',find:()=>i.isConnected?i:null};
  const all=()=>[...$(place).querySelectorAll(y?`.yin[data-r="${CSS.escape(r)}"][data-q="${q}"] :is(input,textarea)`:`input[data-r="${CSS.escape(r)}"][data-q="${q}"]`)].filter(QZ.pad.takes),n=all().indexOf(i);
  return{r,q:+q,y:!!y,n,of:all().length,place,id:r+'/'+q,find:()=>$(place).hidden?null:all()[n]};
}
// Boxes that take one thing after another, like a list
const adds=i=>!!i.closest('.yin')&&/^(enter|go)$/.test(i.enterKeyHint);
const others=(i,at)=>at.y?[...i.closest('.yin').querySelectorAll('input,textarea')].filter(QZ.pad.takes):at.r?[...$(at.place).querySelectorAll('input[data-r]')]:[];
let skipped='',byHand=null;
// The names of the people playing, which are often answers in a family's own quiz
const people=()=>[...new Set([...teams.map(t=>t.n),...(theCall()?.people||[]).flatMap(p=>String(p.n||'').split(', '))].map(n=>String(n||'').trim()).filter(n=>n&&n!=='TV'&&n.length<25))];
function bring(i,wait=0){
  const at=boxAt(i),k=at.r?kindAt(at.r,at.q):null,t=at.r&&texts[at.r]?.[at.q]||'',over=['ms','cs'].includes(at.place),head=()=>{
    if(!at.r)return i.getAttribute('aria-label')||'';if(F&&frame?.k==='q'&&at.r.replace(/^v-/,'')===frame.rid){if((my[at.r]?.[at.q]||'')[0]==='✓')return'That’s the truth! Now make one up. You score for knowing.';const t=QZ.guide?.line(moment()).replace(/ OK brings up the letters\./,'');if(t)return t}if(at.of>1){const e=at.find();return e?.closest('label')?.querySelector('span')?.textContent||e?.getAttribute('aria-label')||`${at.n+1} of ${at.of}`}
    if(over||at.place==='root'||at.y||frame?.k==='q'&&frame.rid===at.r)return'';return`${at.q+1}. ${t||(frame?.read?.i===at.q?'The question being read now':'Your answer')}`};
  skipped='';if(!QZ.pad.open({key:at.id,find:at.find,over,before:$('strip'),names:people,offer:!(frame?.ex||k&&PUZZLE.includes(k.id)),figures:MANY.test(t),unfinished:!!at.r&&(backs.flagged(at.r,at.q)||!!half[at.id]),name:head,finish:onFrom,
    done:v=>{const e=at.find();if(!v)return e&&adds(e)&&(my[at.r]?.[at.q]||'')?'Done':at.y&&!at.r.startsWith('v-')&&F?.lends?.()?'Give me one':'Skip';if(adds(e))return guessesNow(at.r,at.q)?'Guess':'Add it';return at.place!=='ms'&&others(e,at).slice(at.y?at.n+1:0).some(x=>x!==e&&!x.value.trim())?'Next':'Done'}},wait))return;
  // A box by itself is shown once, with the letters
  document.body.classList.toggle('pad-alone',at.place==='sheet'&&(at.y?at.of===1&&(['number','free','bluff','poll','line'].includes(k?.id)||guessesNow(at.r,at.q)):$('sheet').classList.contains('one')));
  shareOut();document.documentElement.style.setProperty('--padh',QZ.pad.box().offsetHeight+'px');here_(i);if(at.r)mark(at.y?i.closest('.yin'):i);
  if(!over)i.scrollIntoView({block:'nearest'});arrange();if(over){const c=i.closest('.card_');if(c)$(at.place).scrollTop=0}
}
// Marks the box, and the question it belongs to, so that the page shows only that one while the letters are up
function here_(i){for(const c of ['pad-at','pad-here','pad-only'])for(const e of document.querySelectorAll('.'+c))e.classList.remove(c);if(!i)return;i.classList.add('pad-at');{const at=boxAt(i);if(at.y&&at.of===1)i.classList.add('pad-only')}for(const s of ['.af','li','section'])i.closest(s)?.classList.add('pad-here')}
// The next thing after a box that is done with: the next one to fill in, or the box itself, where another press only opens it again
function onFrom(i,has){
  const at=boxAt(i),k=at.r?kindAt(at.r,at.q):null;here_();callButtons();shareOut();if(!at.r)return i.focus();if(!has&&at.y&&!at.r.startsWith('v-')&&F?.lends?.()){F.lend();skipped=at.id;return(at.find()||i).focus({preventScroll:true})}const over=()=>{send(at.r,at.q);wrote(at.r,at.q)};
  if(has&&adds(i)){i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));const n=at.find();if(n&&!n.value&&!n.disabled)return bring(n)}
  const l=at.place==='ms'&&!at.y?[]:others(i,at),n=l.slice(l.indexOf(i)+1).find(x=>!x.value.trim())||(has&&!at.y?l.find(x=>x!==i&&!x.value.trim()):null);if(!(n&&at.y))over();if(n)return bring(n);
  if(at.place==='ms')return backs.next(true);if(!F&&!has&&frame?.k==='q'&&frame.rid===at.r&&+frame.i===at.q&&!(my[at.r]?.[at.q]||'').trim())skipped_(true);skipped=at.id;(at.find()||i).focus({preventScroll:true});
}
// Takes the letters away before they are finished with. What was being typed when the quiz moved on is kept, and marked to come back to where that can be done
function putAway(moved){
  const id=QZ.pad.key(),o=QZ.pad.shut();here_();callButtons();shareOut();if(!o||!id)return o;const [r,q]=id.split('/'),t=my[r]?.[q]||'';if(F)wrote(r,q);
  if(moved&&t.trim()&&(F?o.ago<4000&&o.by!=='word':half[id])&&!/^[vs]-/.test(r)&&can(r,+q)&&frame?.rid&&!(frame.k==='q'&&frame.rid===r&&+frame.i===+q)){if(F)answer('f-'+r,q,'1',true);else finish(id);backs.refresh();counted();U?.say?.(`Question ${+q+1} is ${F?'kept':'in'} as “${textOf(r,q)}”. You can ${F?'finish it later':'still change it'}.`)}
  return o;
}
// After every change of screen: the letters go with the question they were for, and come up for the new one when it has to be typed. While the quiz stands and this television can carry it on, that button comes first
function letters(){
  if(!TV||only||preview||!joined)return;let wait=700;
  if(QZ.pad.isOpen()){if(QZ.pad.check()){const i=QZ.pad.at();if(!i.classList.contains('pad-at'))here_(i);return}const o=putAway(true);if(o?.ago<2500)wait=1600}
  const f=frame||{},q=+f.i,g=!!f.rid&&guessesNow(f.rid,q);if(f.k!=='q'||f.ans||!f.rid||skipped===f.rid+'/'+q||f.m||f.y&&!g&&!SELF.includes(f.y)||!able()||!can(f.rid,q)||['show','vote'].includes(f.phase)||layer()!==document.body||noisy()||seen($('goon'))||!g&&(my[f.rid]?.[q]||'').trim())return;
  const i=[...$('sheet').querySelectorAll('.af input,.yin :is(input,textarea)')].find(i=>QZ.pad.takes(i)&&seen(i));if(i)bring(i,wait);
}
if(TV){
  document.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||!e.isTrusted||!QZ.pad.takes(e.target)||e.target.id==='code'||QZ.pad.box()?.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();
    if(e.target.id==='tname')return e.target.value.trim()?named():QZ.pad.own();
    if(byHand===e.target){byHand=null;return onFrom(e.target,true)}bring(e.target);
  },true);
  // The same with a pointer, in a television's browser
  document.addEventListener('click',e=>{const i=e.target;if(QZ.pad.isOpen()||!QZ.pad.takes(i)||i.id==='code'||QZ.pad.given(i))return;if(i.id==='tname')return QZ.pad.own();bring(i)});
  // A box that another keyboard has typed in needs no letters
  document.addEventListener('input',e=>{if(e.isTrusted&&!QZ.pad.isOpen())byHand=e.target});document.addEventListener('focusin',e=>{if(e.target!==byHand)byHand=null});
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset?.r||e.target.closest('.yin'))return;
  e.preventDefault();e.stopPropagation();const {r:r_,q:q_}=e.target.dataset;if(!F&&half[r_+'/'+q_])finish(r_+'/'+q_);if(e.target.closest('#ms')){send(r_,q_);return backs.next(true)}const a=[...e.target.closest('#sheet,#cs,#ms,#root').querySelectorAll('input[data-r]')],n=a[a.indexOf(e.target)+1];send(e.target.dataset.r,e.target.dataset.q);n?n.focus():e.target.blur();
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
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-j]');if(!b)return;const [r,q]=b.dataset.j.split('/');backs.open(r,q)});
// When each question was first seen here, kept through a reload
const openAt=(r,q)=>{const k=`quiz-open-${code}/${r}/${q}`;try{const t=+sessionStorage.getItem(k);if(t)return t;sessionStorage.setItem(k,Date.now())}catch{}return Date.now()};
// Which device of this team, while it is up, has the pen: 'me', or the name of who it belongs to. '' while nobody has it
const penOf=(r,q)=>isUp(r,q)&&secret?.pen?secret.pen.me?'me':secret.pen.n||'Somebody else':'';
const isUp=(r,q)=>!!me&&!!frame?.act&&frame.act.team===me.id&&frame.rid===r.replace(/^v-/,'')&&+frame.i===+q;
const ctxOf=(r,q)=>({both:true,voting:r.startsWith('v-'),open:openAt(r,q),v:frame?.rid===r.replace(/^v-/,'')&&+frame.i===+q?frame.v:undefined,teams,act:frame?.act,acting:frame?.act?isUp(r,q):undefined,secret:isUp(r,q)&&secret||undefined,pen:penOf(r,q),take:isUp(r,q)&&secret?.pen!==undefined?()=>{readied=r+'/'+q;if(ws?.readyState===1)ws.send('{"pen":1}')}:null,ready:readied===r+'/'+q,id:me?.id,alone:people_(),buzz:buzzNow,label:about(r,q),tv:TV,small:phoneish(),code,phase:r.startsWith('v-')?'vote':'ask',mine:my[r.replace(/^v-/,'')]?.[q]||'',seed:`${code}/${r}/${q}`,me:me?.n||'',upload,...QZ.tries?.ctx(r,+q,ks[r]?.[q]?.d),...(k_=>k_?.id==='wall'&&!F?{none:'[]',end:()=>{const id=r+'/'+q;over.add(id);if(parted.has(id)||half[id])finish(id,true)}}:{})(kindAt(r,q))});
if(QZ.tries)QZ.tries.send=o=>ws?.readyState===1&&me?(ws.send(JSON.stringify(o)),true):false;
// In words, and as it was last put into words when the question itself isn't known here any more: {question: [answer as it is sent, in words]}
let words_=null;const wordsKey=()=>`quiz-words-${code}`;
const textOf=(r,q)=>{const v=my[r]?.[q]||'',k=kindAt(r,q),id=r+'/'+q;if(!v)return v;words_??=store.get(wordsKey())||{};if(!k){const w=words_[id];return w?.[0]===v?w[1]:past[r]?.q?.[q]?.[3]||v}
  try{const t=String(k.text?.(ks[r][q].d,v)??v),at=k.at?.(ks[r][q].d,v)||'',w=words_[id];if(t!==v&&v.length<400&&(w?.[0]!==v||w[1]!==t||at&&w[2]!==at)){words_[id]=[v,t.slice(0,300),...(at?[at]:[])];store.set(wordsKey(),words_)}return t}catch{return v}};
// At which step or clue it came, for a question that this page has seen no more of since it was opened, from what was kept with the words
const cameAt=(r,q)=>{textOf(r,q);const w=words_?.[r+'/'+q];return w?.[2]&&w[0]===my[r]?.[q]?{at:w[2]}:null};
// A team's own answer, safe to put on the page
function said(r,q){const k=kindAt(r,q);if(k?.seen)try{const h=k.seen(ks[r][q].d,my[r][q].replace(/^▸(?=D1\.)/,''),{...ctxOf(r,q),small:true});if(/<(svg|img|canvas)/.test(h))return `<span class="yseen">${h}</span>`}catch{return''}return esc(textOf(r,q))}
// What a kind's controls are drawn from, apart from the answer. They are drawn again when it changes, and not when this device has only been given the pen, as somebody may be drawing with it
const sigOf=(r,q,x)=>{const up=isUp(r,q);return JSON.stringify([x.n,phoneish(),up,up&&secret&&[secret.h,secret.t],penOf(r,q).replace(/^me$/,''),!up&&!r.startsWith('v-')&&!!ctxOf(r,q).v,frame?.act?.team])};
// A team's answer as its controls are given it. What it sent while it was up is not a guess
const own=(r,q)=>{const v=my[r]?.[q]||'';return v[0]==='▸'&&!r.startsWith('v-')&&frame?.act&&frame.rid===r&&+frame.i===+q&&!isUp(r,q)?'':v};
// Puts controls in the boxes waiting for them: the ones already in use, or new ones
function mount(place){
  $(place).querySelectorAll('.yin').forEach(e=>{
    const {r,q}=e.dataset,x=ks[r]?.[q],id=[place,r,q].join('|'),k=kindAt(r,q);let y=yins.get(id),at=null;if(!x||!k)return;const sig=sigOf(r,q,x);
    if(y&&(y.x!==x||y.sig!==sig)){const f=document.activeElement,l=y.box.contains(f)?[...y.box.querySelectorAll('input,textarea')]:[];if(l.includes(f))at=[l.indexOf(f),f.selectionStart];halt(id);y=null}
    if(y){if(!e.contains(y.box))e.querySelector('.yb').replaceWith(y.box);return}
    const vote=r.startsWith('v-');y={x,r,q,sig,v:own(r,q),box:document.createElement('div')};y.box.className='yb';yins.set(id,y);e.querySelector('.yb').replaceWith(y.box);const mine=y;
    // done: there is no room for more, so whoever is writing it has finished
    const set=(v,done)=>{v=String(v??'').slice(0,12000);if(done&&!vote)setTimeout(()=>{if(F)wrote(r,q);else if(half[r+'/'+q])finish(r+'/'+q,true)});if(v===mine.v||yins.get(id)!==mine&&!mine.ending)return;mine.v=v;if(!vote)partly(r,q,k,x.d,v);answer(r,q,v);freshen(document,r,q);nudge();if(place!=='ms')backs.refresh();else setTimeout(()=>{backs.refresh();counted()});counted()},go=f=>{y.h=f(y.box,vote?x.d.v:x.d,y.v,set,ctxOf(r,q))};
    try{go(vote?k.voteInput?.bind(k)||voteList(r.slice(2),q):k.input?.bind(k)||photoInput)}catch(err){console.error(err);y.box.textContent='';go(plainInput)}
    if(!vote&&y.v&&half[r+'/'+q]&&!parted.has(r+'/'+q))partly(r,q,k,x.d,y.v);
    if(at){const f=y.box.querySelectorAll('input,textarea')[at[0]];f?.focus({preventScroll:true});try{f?.setSelectionRange(at[1],at[1])}catch{}}
  });
}
// Gives controls an answer that came from another screen, and any new part of their question
function freshen(box,r,q){
  for(const y of yins.values()){
    if(!box.contains(y.box)||r!==undefined&&(y.r!==r||+y.q!==+q))continue;const v=own(y.r,y.q);
    if(v!==y.v){y.v=v;try{y.h?.update?.(v,y.x.d)}catch(e){console.error(e)}}if(y.h?.turn)try{y.h.turn(ctxOf(y.r,y.q))}catch(e){console.error(e)}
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
// The most that a photo may have when it goes, in bytes: a little less than what the service takes, which is PHOTO_MAX in worker.js
const PHOTO=78e4;
// Makes a photo small enough to send quickly: 1600 across at most, as a JPEG of no more than PHOTO. One with so much in it that this isn't enough goes less wide. Only what is a JPEG by its first bytes, whatever its name says, goes as it is when it is small, as the service takes the notes out of those. Anything else may have a place in it, and is drawn again. What can't be drawn isn't sent
async function smaller(b){
  const sorry='That photo couldn’t be opened. Try another.',[x,y,z]=new Uint8Array(await b.slice(0,3).arrayBuffer()),jpeg=x===0xff&&y===0xd8&&z===0xff,u=URL.createObjectURL(b);
  try{
    const i=new Image();i.src=u;await new Promise((y,n)=>{i.onload=y;i.onerror=()=>n(new Error(sorry))});
    const w=i.naturalWidth,h=i.naturalHeight;if(!w||!h)throw new Error(sorry);if(jpeg&&Math.max(w,h)<=1600&&b.size<4e5)return b.type==='image/jpeg'?b:new Blob([b],{type:'image/jpeg'});
    for(let most=1600;most>300;most*=.75){
      const k=Math.min(1,most/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
      for(const z of [.84,.7,.5]){const o=await new Promise(y=>c.toBlob(y,'image/jpeg',z));if(o&&o.size<=PHOTO)return o}
    }
    throw new Error(sorry);
  }finally{URL.revokeObjectURL(u)}
}
// Sends a picture to the service, one at a time, and gives back its id
let upping=Promise.resolve(),upped=null;
function upload(blob){
  const go=async()=>{
    const b=await smaller(blob),sorry='That didn’t send. Check your connection and try again.';for(let i=0;i<20&&ws?.readyState!==1;i++)await new Promise(y=>setTimeout(y,500));if(ws?.readyState!==1)throw new Error(sorry);
    const o=await new Promise((y,n)=>{const t=setTimeout(()=>{upped=null;n(new Error(sorry))},25000);upped=m=>{clearTimeout(t);upped=null;m?.id&&m.url?y(m):n(new Error(m?.why||'No more pictures can be sent just now.'))};ws.send(JSON.stringify({up:{type:b.type,size:b.size}}))});
    let r;try{r=await QuizLink.fetch(new URL(o.url,API+'/'),{method:'PUT',headers:{'content-type':b.type,...(o.token?{authorization:'Bearer '+o.token}:{})},body:b})}catch{throw new Error(sorry)}
    // One whose answer was lost on the way back is there already
    if(!r.ok&&!(r.status===403&&(await fetch(`${API}/m/${code}/${o.id}`).catch(()=>r)).ok))throw new Error(sorry);return o.id;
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
let quick=null,buzzId='',buzzSent=false,buzzWho='',early_=false;
// In a quiz that runs itself: whether this team was first to buzz, and is to type the answer
const typesIt=f=>!!f.buzz?.type&&!f.ans&&!!me&&f.buzz.type===me.id;
function buzzPart(f){
  const b=f.k==='q'&&!f.ans?f.buzz:null;if(!b){quick=null;buzzSent=false;buzzId=buzzWho='';return null}
  const id=[f.rid,f.i,b.id].join('/'),who=b.who||'';if(id!==buzzId||buzzWho&&!who){quick=null;buzzSent=false}buzzId=id;buzzWho=who;
  if(quick&&(b.out||[]).includes(quick.id)){quick=null;buzzSent=false}
  if(!joined||!able())return null;if(typesIt(f)){if(!early_){QZ.fx?.('tada');tellSr('You’re first. Type your answer')}early_=true;return['first'+b.id,'<p class="acting b-first">You’re first. Type your answer.</p>']}early_=false;
  return['buzz','<div class="buzz"><button type="button" id="buzz"><b></b></button><p role="status"></p></div>',true];
}
function buzzed(){
  const w=$('sheet').querySelector('.buzz'),b=frame?.buzz;if(!w||!b)return;
  const who=quick?.n||b.who||'',mine=!!who&&(quick?quick.id===me?.id:who===me?.n),out=(b.out||[]).includes(me?.id),took=quick?.ms>0?` in ${(quick.ms/1000).toFixed(1)} seconds`:'';
  const nope=b.said&&!who?`${QZ.nope(b.said)} `:'',[s,t,p]=mine?['first','You’re first',b.typed?'Now type your answer':'Say your answer out loud']:who?['beaten',who,b.type||b.typed?`Buzzed first${took}, and is typing the answer`:`Buzzed first${took}`]:out?['out',b.said?.v&&!b.said.pass&&b.said.n===me?.n?'Not that':'You’ve had your go',b.on?'The others can still buzz. Sit back and look wise.':'Nobody is left. Here comes the answer.']:buzzSent?['sent','Buzzed','Seeing who was first']:b.on?['ready','Buzz',nope?`${nope}Your turn, if you know it.`:TV?'First to buzz answers. Press OK.':usesKeys||!matchMedia('(pointer:coarse)').matches?'First to buzz answers. The space bar works too.':'First to buzz answers']:['wait','Wait for it','The buzzer opens in a moment'];
  if(w.dataset.s===s+t){const e=w.querySelector('p');if(e.textContent!==p)e.textContent=p;return fitBuzz()}const was=w.dataset.s;if(who&&!mine)ready__();w.dataset.s=s+t;w.className='buzz '+s;const e=w.querySelector('#buzz b');e.textContent=t;w.querySelector('p').textContent=p;fitBuzz();w.querySelector('#buzz')?.setAttribute('aria-disabled',s!=='ready');if(TV&&s==='ready'&&layer()===document.body)w.querySelector('#buzz').focus({preventScroll:true});
  if(was&&(mine||who)){QZ.fx?.(mine?'tada':'buzz');tellSr(mine?`You’re first. ${b.typed?'Type your answer':'Say your answer out loud'}`:`${who} buzzed first`)}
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
$('sheet').addEventListener('click',e=>{if(!e.target.closest('#buzz'))return;buzzNow();if(buzzSent&&frame?.buzz?.typed&&!TV)ready__(true)});
// A phone brings its keyboard up only for a press, so the press on the buzzer brings it up, and what is typed goes into the box as soon as it is there. Without on: into the box if there is one, and away
function ready__(on){
  let e=$('pre');if(on){if(e)return;e=document.createElement('input');e.id='pre';e.autocomplete='off';e.setAttribute('aria-label','Your answer');e.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0';document.body.append(e);e.focus({preventScroll:true});setTimeout(()=>ready__(),6000);return}
  if(!e)return;const i=typesIt(frame||{})&&$('sheet').querySelector('.af input'),t=e.value;if(i){i.focus({preventScroll:true});if(t&&!i.value){i.value=t;i.dispatchEvent(new Event('input',{bubbles:true}))}}e.remove();
}

// ---- A turn in a quiz that runs itself: whoever is up says when they are ready, and has the words from then on, or passes the turn on. readied: the question this device said so for
let readied='',asked2='';
function turnPart(f){
  const a=f.k==='q'&&!f.ans&&able()?f.act:null,k=a?.s===1&&QZ.kindOf(f);if(!k||k.first||a.team!==me?.id)return null;const id=f.rid+'/'+f.i,on=asked2===id+a.team;
  return['turn'+id+on,`<div class="turn_"><h2>You’re up</h2><p>${esc(k.brief?.(f.d||{})||'')}</p><button type="button" id="ready" ${on?'disabled':''}>I’m ready. Show me</button><button type="button" id="notme" ${on?'disabled':''}>Somebody else can do this one</button></div>`,true];
}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('#ready,#notme');if(!b||ws?.readyState!==1||!frame?.act)return;const id=frame.rid+'/'+frame.i;asked2=id+frame.act.team;if(b.id==='ready'){readied=id;QZ.fx?.('swap')}ws.send(JSON.stringify({onward:b.id==='ready'?1:'pass',...(b.id==='ready'&&secret?.pen!==undefined?{pen:1}:{})}));sheet();setTimeout(()=>{if(asked2.startsWith(id)){asked2='';sheet()}},4000)});
// ---- A word or picture that only one team may see. It stays covered until someone asks for it
let secret=null,bare_=false;
function actPart(act,ours){
  if(!ours)return[`act${act.team}${only&&!!secret}`,`<p class="acting"><b>${esc(act.n||'Another team')}</b> ${only&&secret?'have a secret word. Everyone can see this television, so it’s only on their phones and laptops.':'are up.'}</p>`];
  const shared=innerWidth>=1000&&!matchMedia('(pointer:coarse)').matches;
  return[JSON.stringify(['card',secret,bare_]),`<div class="priv ${bare_&&secret?'open':''}"><p>${bare_?'Only your team can see this.':'Your team is up. Only your team can see this card.'}${shared&&!bare_?' If other teams can see this screen, look on a phone instead.':''}</p>${!secret?'<h2>Your card is on its way</h2>':bare_?`<h2><small>${esc(secret.h||'')}</small>${esc(secret.t||'')}</h2>`:'<h2 aria-hidden="true">?</h2>'}${secret?`<button type="button" id="peep">${bare_?'Cover it up':'Show the card'}</button>`:''}</div>`,true];
}
$('sheet').addEventListener('click',e=>{if(e.target.closest('#peep')){bare_=!bare_;sheet();$('peep')?.focus();QZ.fx?.('swap')}});
// Shows what this team said beside each answer as it is revealed, with a tick where it plainly matches
const {plain,matches}=QZ.typed;
function got(r,q,a,t){
  const v=my[r]?.[q]||(kindAt(r,q)?.guesses?my['v-'+r]?.[q]:''),k=kindAt(r,q),now=res[r]?.[q];if(now)return now[0]>=1;if(!v)return false;
  if(k&&frame?.k==='q'&&frame.r){const w=QZ.won?.(frame.r,me?.n);if(w!==undefined)return w>=1}
  if(!a)return false;
  if(k)return k.secret?v[0]!=='▸'&&matches(textOf(r,q),a):!k.seen&&!!plain(a)&&plain(textOf(r,q))===plain(a);
  return opts[r]?.[q]?plain(v)===plain(a):frame?.ex?QZ.typed.typed({exact:true},v,a):matches(v,a,t);
}
const TICK='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500"/></svg>',CROSS='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',WAIT='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5.500l3.500 2"/><circle cx="12" cy="12" r="9"/></svg>';
// ---- How this team did with each answer it has been shown, from the marks: {round:{question:[mark, points] or [null] while it waits for the quizmaster}}
let res={};const RIGHT='Right',NOT='Not this time';
const halves=n=>{const w=Math.trunc(Math.abs(n)),f=Math.abs(n)-w;return Math.abs(f-.5)<.001?`${w||''}½`:String(Math.round(Math.abs(n)*100)/100)},points=n=>`${halves(n)} ${Math.abs(n)<=1&&n?'point':'points'}`;
// A mark in words: k is yes, some, no or wait, and w what to say. One with a 1 at its end is the fairest guess, which the quizmaster can still change
// h: how each part of the answer went, from QZ.fared()
// Whether the one who plays on this page marks the answers as well
const marker=()=>!!as&&!TV&&!preview&&(as==='main'&&!many||owed_()>0||!$('auto').hidden&&run?.mark>0);
document.addEventListener('click',e=>{if(e.target.closest('.markit')){if(!frame_())run=null;placing='mark';controls(true);lists_()}});
function told_(v,h){
  if(!v)return null;const [m,p,g]=v;if(m===null)return marker()?{k:'wait',i:WAIT,w:'Yours to mark',own:1}:{k:'wait',i:WAIT,w:'The quizmaster is looking at it'};
  if(g&&m>0)return{k:m>=1?'yes':'some',i:m===.5?'<b class="half" aria-hidden="true">½</b>':TICK,w:`Taken as ${m>=1?'right':'half right'}${p>0&&p!==1?`: ${points(p)}`:''}`};
  const worth=p>0&&p!==1?`: ${points(p)}`:'',lost=p<0?`: ${points(p)} lost`:'';if(h?.at&&m>0&&m<=1)return{k:'yes',i:TICK,w:`${RIGHT} ${h.at}${p>0?`: ${points(p)}`:''}`};
  if(h?.near&&m>0&&m<1&&h.near[2])return{k:'some',i:TICK,w:h.near[2]+(p>0?`: ${points(p)}`:'')};
  if(h?.near&&(m===0||m>=1))return m?{k:'yes',i:TICK,w:h.near[0]+worth}:{k:'no',i:CROSS,w:h.near[1]+lost};
  if(h?.of>1&&(h.no||h.all?m<=1:Math.abs(h.n/h.of-m)<.02)){
    const what=h.what?` ${h.what}`:h.where?` ${h.where}`:' right',k=m>=1?'yes':m>0?'some':'no',i=m>=1?TICK:m>0?`<b class="half" aria-hidden="true">${h.n}/${h.of}</b>`:CROSS;
    if(m>=1)return{k,i,w:`${h.of===2?'Both':`All ${h.of}`}${what}${worth}`};if(h.no)return{k,i:m>0?TICK:CROSS,w:`${h.n} right and ${h.no} wrong${m>0?`: ${points(p)}`:lost}`};
    return{k,i:m>0?TICK:CROSS,w:!h.n?`None of the ${h.of}${what}${lost}`:`${h.n} of ${h.of}${what}${m>0?`: ${points(p)}`:h.all?'. It takes all of them':lost}`};
  }
  if(m>=1)return{k:'yes',i:TICK,w:p===undefined||p===1?RIGHT:`${RIGHT}: ${points(p)}`};if(m>0)return{k:'some',i:m===.5?'<b class="half" aria-hidden="true">½</b>':TICK,w:(m===.5?'Half right':'Partly right')+(p>0?`: ${points(p)}`:'')};
  return{k:'no',i:CROSS,w:p<0?`${NOT}: ${points(p)} lost`:NOT};
}
const quoted=(r,q)=>{const t=textOf(r,q)||textOf('v-'+r,q);return t&&t.length<60?`“${t}”`:`question ${+q+1}`};
// Marks that have changed. What is on the screen says so by itself, and a change to one that had been told is said as well
function marked(d){
  let say='',fx='';const f=frame||{},here_=(r,q)=>f.rid===r&&(f.k==='q'?!!f.ans&&+f.i===+q:f.k==='list');
  for(const r in d)for(const q in d[r]){
    const a=res[r]?.[q],b=d[r][q];if(b)(res[r]||={})[q]=b;else{if(res[r])delete res[r][q];continue}
    if(!a||b[0]===null)continue;const now=told_(b),here=here_(r,q),it=here?'that one':quoted(r,q);
    if(b[2]){if(!here)say=`${it[0]==='“'?it:`Your answer to ${it}`} has been taken as ${b[0]>=1?'right':b[0]>0?'half right':'wrong'}${b[1]>0?`: ${points(b[1])}`:''}. ${marker()?`You can still change that${run?.mark>0?`: press “${run.mark} to mark”`:''}`:'The quizmaster can still change that'}`;continue}
    if(a[0]===null){if(!here)say=now.k==='yes'?`The quizmaster has marked ${it} right${b[1]!==undefined&&b[1]!==1?`: ${points(b[1])}`:''}`:now.k==='some'?`The quizmaster has given you half for ${it}`:`The quizmaster has marked ${it}: not this time`;continue}
    if(b[0]>a[0]){say=b[0]>=1?`The quizmaster has given you ${it}${b[1]!==undefined?`: ${points(b[1])}`:''}`:`The quizmaster has given you ${b[0]===.5?'half':'some of it'} for ${it}${b[1]!==undefined?`: ${points(b[1])}`:''}`;fx='tada'}
    else if(b[0]<a[0])say=`The quizmaster has looked at ${it} again: ${b[0]>0?`${b[1]!==undefined?points(b[1]):'half right'}`:'not this time'}`;
  }
  let kept_=false;for(const r in d)for(const q in d[r]){const x=past[r]?.q?.[q];if(x&&d[r][q]){x[2]=+d[r][q][0]||0;kept_=true}}if(kept_)store.set(`quiz-told-${code}`,past);
  yours();backs.refresh();if(say&&!only){U?.say(say);tellSr(say);if(fx)QZ.fx?.(fx)}
}
function yours(){
  const f=frame||{};if($('play')?.classList.contains('unfolds'))return;
  document.querySelectorAll('.mine').forEach(e=>{
    const {r,q}=e.dataset,g=!my[r]?.[q]&&kindAt(r,q)?.guesses?'v-'+r:r,t=me&&f.phones?my[r]?.[q]||(kindAt(r,q)?.guesses?my[g]?.[q]||'':''):'',a=QZ.typed.right(f.k==='q'?f.ans:f.items?.[q]),tells=f.k==='q'?!!f.ans:!!f.items?.[q]?.a,yes=(!!t||!!res[r]?.[q])&&tells&&got(r,q,a,f.k==='q'?f.t:f.items?.[q]?.t),pic=!!t&&/<(svg|img)/.test(said(g,q)),own=t&&(x=>/<(svg|img)/.test(x)||x.replace(/<[^>]*>/g,'').trim()?x:'')(kindAt(r,q)?.typed&&g===r?esc(kindAt(r,q).typed(t)):said(g,q)),k=(t||f.k==='q'&&f.r&&me&&f.phones&&kindAt(r,q)?.mine)&&kindAt(r,q),votes=!!k&&!k.guesses&&f.k==='q'&&(k.id==='describe'||(QZ.phases(f)||[]).includes('vote')),ruled=['number','pin'].includes(k?.id)&&!!res[r]?.[q],h_=k&&!votes?QZ.fared?.({y:k.id,d:ks[r]?.[q]?.d,r:f.k==='q'?f.r:undefined},t,me?.n):null,parted_=f.k==='q'&&!!f.r&&(!!h_?.of||k?.id==='pin'),taste=!!k?.counts&&!ruled,tale=k?.mine&&!ruled&&f.k==='q'&&f.r?k.mine(ks[r]?.[q]?.d,f.r,me?.n):null,up=pic&&k?.id!=='pin'&&f.k==='q'&&!!f.v,long=!!k&&!pic&&textOf(g,q).length>28,how=!tells||!me||hersQ(r,q)||!f.phones||only||taste||tale?null:told_(res[r]?.[q],h_)||(yes?{k:'yes',i:TICK,w:votes?'Points for you':RIGHT}:F&&t&&!votes?{k:'no',i:CROSS,w:NOT}:null),
      acted=tells&&f.k==='q'&&isUp(r,q)&&!!kindAt(r,q)?.hit&&res[r]?.[q]?.[0]!==null?res[r]?.[q]?.[0]>0||(f.r?.s||[]).some(([n,m])=>n!==me?.n&&m>0)?1:2:0,
      h0=acted?acted===1?`${TICK}<b>They got it${res[r]?.[q]?.[1]>0?`: ${points(res[r][q][1])} for you`:''}</b>`:'<b>They didn’t get it this time</b>':hersQ(r,q)&&tells?'<b>You wrote this one</b>':tale?tale.t?`${tale.yes?TICK:''}<b>${esc(tale.t)}</b>${stakeOf(r,q)}`:'':up?yes?`${TICK}<b>Most votes: yours</b>`:how&&res[r]?.[q]?`${how.i}<b>${how.w}</b>`:'':(!own||parted_&&h_)&&how?`${how.i}<b>${how.w}</b>${stakeOf(r,q)}`:!own&&tells&&f.k==='q'&&able()&&!barred()&&takes(k)&&!f.eg?.startsWith('Example')&&kept[r+'/'+q]!==undefined?'<span>You left this one blank</span>':own?`<span>${pic?'Your answer':yes&&long?'':`${t[0]==='▸'||k?.group==='Up on your feet'&&!k.photo&&!k.secret?'':'You said '}${own}`}</span>${pic?own:''}${how?`${how.i}<b>${how.w}</b>`:taste&&yes?`<b>${ks[r]?.[q]?.d?.win==='only'?'And nobody else did':frame?.r?.toss?'The coin chose yours':k?.id==='pin'?'Closest':'Most people said that'}</b>`:''}${stakeOf(r,q)}`:'',won=!hersQ(r,q)&&(tale?!!tale.yes:yes&&!taste||how?.k==='yes');e.classList.toggle('tale',!!tale);e.classList.toggle('long',long&&!yes&&!tale);for(const c of ['some','no','wait'])e.classList.toggle(c,how?.k===c);
    const h=h0+(h0&&how?.own&&joined&&!(run?.near&&run.near.r===r&&+run.near.q===+q)?'<button type="button" class="markit">Mark it</button>':'');
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.classList.toggle('yes',won);if(won&&f.k==='q'&&joined)setTimeout(()=>QZ.fx?.('right'),(parseFloat($('play')?.style.getPropertyValue('--beat'))||0)*1000+350)}
    if(f.k==='q')e.parentNode.classList.toggle('said',!!h);if(F&&f.k==='q'&&f.ans&&f.rid===r&&+f.i===+q)F.record(textOf(r,q)||textOf('v-'+r,q));
  });
}
// ---- Coming back to questions
const backs=QuizBack({hers:hersQ,half:(r,q)=>!!half[r+'/'+q],$,esc,tv:TV,frame:()=>frame,my:()=>my,me:()=>me,able:()=>able(),can,takes,kindAt,kin:(r,q)=>ks[r]?.[q],ctx:(r,q)=>ctxOf(r,q),field,mount,fill,sweep,flush,answer,said:(r,q)=>F?.kept(r,q)?esc(F.kept(r,q)[0]):said(r,q),
  how:(r,q)=>{const v=F?.kept(r,q);return v?{k:v[1],i:v[1]==='no'?CROSS:TICK,w:esc(v[2])}:told_(res[r]?.[q],ks[r]?.[q]?QZ.fared?.({y:ks[r][q].y,d:ks[r][q].d},my[r]?.[q]||'',me?.n):cameAt(r,q))},text:(r,q)=>texts[r]?.[q]||past[r]?.q?.[q]?.[0]||'',opts:(r,q)=>opts[r]?.[q],media:(r,q)=>medias[r]?.[q]||null,src:m=>src(code,m),names:()=>frame?.names||[],roundName:id=>(frame?.names||[]).find(r=>r.id===id)?.n||(frame?.rid===id?String(frame.top||'').replace(/^\d+\. /,''):''),joker:()=>jokerLine(),
  say:t=>tellSr(t),noisy:()=>noisy()||appOn&&playing,muted:()=>muted,appPlay:app?appPlay:null,appStop,keys:()=>usesKeys,left:()=>timing&&!$('clock').hidden&&frame?.timer?Math.max(0,Math.ceil((timing.end-Date.now())/1000)):null,
  letters:i=>bring(i,400),changed(){backs.refresh();counted();callButtons()},closed(){$($('mya').hidden?'tools':'mya').focus({preventScroll:true})}});
$('mya').onclick=()=>me?backs.open():pickTeam();
$('mya2').onclick=()=>$('mya').onclick();$('cb2').onclick=()=>$('cb').onclick();$('hb2').onclick=()=>howdo(true);$('say2').onclick=()=>$('say').onclick();$('react2').onclick=()=>{menu(false);tray(true)};
// A question that can be answered later can be marked while it is on the screen
const markable=()=>{const f=frame;return!!f&&able()&&f.k==='q'&&!f.ans&&!!f.rid&&!(f.act?.s&&(isUp(f.rid,f.i)||f.y==='describe'))&&can(f.rid,f.i)&&(takes(kindAt(f.rid,f.i))||typesIt(f))},returns=()=>open(frame.rid).only===undefined;
// A question that can't be come back to is skipped instead: it stays as it is, and the others don't wait for this team
function skipped_(on=!backs.flagged(frame.rid,frame.i),quiet){
  if(!markable())return;if(returns()){if(on!==backs.flagged(frame.rid,frame.i))backs.flag(frame.rid,frame.i);return}
  answer('f-'+frame.rid,frame.i,on?'1':'',true);if(!quiet&&!typesIt(frame))U?.say(on?'Skipped. You can still answer until the quiz goes on':'Not skipped any more');backs.refresh();counted();callButtons();
}
$('later').onclick=()=>skipped_();
// The last chance before answers: what this team still has to do
function lastPart(f){
  if(!f.last||f.k==='board'||!able())return null;const n=backs.count(),shut=+f.last===2,open_=backs.any();
  return['last'+[n,shut,open_],`<div class="bk-last"><p>${shut||!open_?'Answering has closed.':n?`You have ${n} to finish.`:'You’ve answered everything.'}</p>${shut||!open_?'':`<button type="button" data-finish>${n?n===1?'Finish it now':'Finish them now':'Look over your answers'}</button>`}</div>`,true];
}
$('sheet').addEventListener('click',e=>{if(e.target.closest('[data-finish]'))backs.open()});

// ---- Teams
let edit=false,pend='';
const mineCall=()=>store.get(`quiz-call-${code}`);
// What this device knows its player as: the name kept here, or else the one from the invitation, or from an invitation to run a round. A team's name belongs to its quiz, so in a new one nothing is known of it
const lastly=()=>F?F.name():sort().sides==='teams'?'':String(person()||store.get(`quiz-coming-${code}`)||mineEntry()?.n||'').trim().slice(0,40);
// The way in, all on one page: a name when none is known, then in, with or without the camera. Nothing known is asked again
let known='',camera='',cameIn=false;
const eyes=()=>callable()&&!TV&&!joined&&(edit||!mineCall()?.how);
// Whoever chose to do without a camera last time is offered it again on the way in
const blind=()=>callable()&&!TV&&!joined&&!!mineCall()?.how&&mineCall().how!=='on';
function lobby(){
  if($('join').hidden)return;
  // Until the service has said what sort of quiz it is there is nothing to join, and no way to know what to ask for. Then a television is asked how it will be used before anything else
  const met=!!U?.sort()||!!frame,early=!met&&!(slow_&&(TV||F)),asks=TV&&!early&&!way&&answers_();$('join').classList.toggle('way',asks);$('tvway').hidden=!asks;
  const t=store.get(`quiz-team-${code}`),alone=people_(),mix=mixed(),byName=alone||mix&&!joined,teamed=!only&&(!!sort().phones||mix),back=!joined&&!edit&&(teamed?!!(t?.n||t?.watch||t?.wait&&person()):!!(mineCall()&&frame));
  known=!joined&&!edit&&!back&&teamed?cameIn&&person()||lastly():'';const ask=teamed&&!back&&!known,some=!alone&&(!mix||joined)&&teams.some(t=>t.n.trim()),how=mineCall()?.how,cam=eyes();
  $('jt').textContent=joined?(alone?'Your name':'Your team'):frame?.k==='interval'?'The quiz':frame?.title||U?.title()||'Quiz';
  const mine_=!!known&&byName;$('jb').hidden=mine_||!back&&!known;$('jb').textContent=known?`Joining as ${known}`:t?.n&&teamed?`Welcome back, ${t.n}`:mix&&person()?`Welcome back, ${person()}`:'Welcome back';
  // Whose device this is stands there before anything is sent, with a way to put it right. The last team of the same group is offered, and only a press puts it in
  {const n=mine_?known:joined||F||preview||TV||byName||early||!(sort().phones||callable())||cameIn&&known?'':person();$('jme').hidden=!n;$('jme').firstChild.textContent=n?`You’re ${n}`:'';const b=ask&&!joined&&!byName&&!F&&U?.before()||'';$('jagain').hidden=!b;$('jagain').textContent=b?`${b} again`:''}
  $('team').hidden=!ask;$('ways').hidden=!ask&&!cam;$('w2').hidden=!cam;$('join').classList.toggle('ask',ask);$('join').classList.toggle('two',cam);
  $('tnew').textContent=byName?'What’s your name?':TV?some?'Or type your name':'Type your name, or your team’s':$('tnew').textContent;{
    const w=$('jw'),l=joined||preview||TV||F||myKey()||!met?[]:U?.whose()||[],h=early&&!joined&&!preview?opening_():l.map(t=>`<span>${esc(t)}</span>`).join(' ');$('join').classList.toggle('early',early);if(w.innerHTML!==h)w.innerHTML=h;w.hidden=!h}$('tname').placeholder=byName?'Sam, or Sam in Lisbon':'';
  $('tsay').textContent=joined&&me&&!F&&frame&&frame.k!=='hold'?`Your points stay with ${me.n}. A new ${alone?'name':'team'} starts with none.`:mix&&!joined?'The quizmaster mixes everyone into teams, wherever they are.':alone?'Everyone plays for themselves.':TV&&some?'':'Use one screen or several, in one home or many.';
  // The teams that are here when the page opens come first, and the box for a new one after them. One that turns up later stands under everything there is to press, so that it moves nothing, and one that goes leaves its place empty. A television has them all first
  const them=some&&(ask||!!known&&!byName)?teams.filter(t=>t.n.trim()&&t.id!==me?.id&&![known,ask&&!joined&&!byName&&U?.before()||''].some(n=>n.toLowerCase()===t.n.trim().toLowerCase())):[],list=$('tlist'),more=$('tmore'),again_=$('jagain'),before=(e,x)=>{if(e.nextElementSibling!==x)x.before(e)};
  if(TV||!ask||early||!toldTeams||$('join').hidden)atOpen=null;else atOpen||=them.map(t=>({id:t.id,n:t.n}));
  const top_=!!atOpen?.length,one=t=>`<button type="button" data-t="${esc(t.id)}">${esc(t.n)}</button>`,group=(l,w)=>l?`<p>${w}</p>${l}`:'',low='Or are you with one of these?',put=(e,l)=>{if(e.dataset.h!==l){const on=e.contains(document.activeElement)&&document.activeElement.dataset.t;e.dataset.h=l;e.innerHTML=l;if(on)e.querySelector(`[data-t="${CSS.escape(on)}"]`)?.focus()}e.hidden=!l};
  if(!TV){if(top_){before(list,$('tform'));before(again_,list)}else{before(again_,$('tm'));before(list,more)}$('join').classList.toggle('teams',top_);if(!byName)$('tnew').textContent=top_?'Or what’s your team called?':'What’s your team called?'}
  put(list,top_?group(atOpen.map(o=>{const t=them.find(t=>t.id===o.id);return t?one(t):`<button type="button" disabled style="visibility:hidden">${esc(o.n)}</button>`}).join(''),'Is your team here?'):group(them.map(one).join(''),TV?'Is your team here? Choose its name':low));
  put(more,top_?group(them.filter(t=>!atOpen.some(o=>o.id===t.id)).map(one).join(''),low):'');
  $('in').textContent=!joined&&starting()&&!TV&&!cam?'Start the quiz':joined?(alone?'Use this name':'Join this team'):cam?'Join with your camera':back?'Go back in':'Join the quiz';
  {const on=!cam&&blind()&&(back||!!known);$('in2').hidden=!cam&&!on;$('in2').dataset.on=on?1:'';$('in2').textContent=on?back?'Go back in with your camera':'Join with your camera':'Join without a camera'}
  $('jc').hidden=mine_||!(back&&!only)&&!known&&!(joined&&me);$('jc').textContent=joined?`Stay with ${me?.n}`:known?'Use another team or name':teamed?`Change ${alone||mix?'name':'team'}${callable()?' or camera':''}`:'Change camera';
  $('jn').hidden=joined||!TV&&!cam&&!!R?.sits()&&!camless();$('jn').textContent=!joined&&starting()&&!TV?'The quiz starts as soon as you’re in.':back&&how==='on'&&callable()?`Your ${mineCall().cam===false?'microphone':mineCall().mic===false?'camera':'camera and microphone'} will come back on.`:cam?'With your camera, everyone sees and hears you. You can turn it on or off later.':camless()?'There’s no camera in this window. Open the link in Safari or Chrome to see each other.':'Turn your sound on. You’ll want it.';
  if(TV&&ask&&!$('tkeys')){const d=document.createElement('div');d.id='tkeys';$('tm').after(d);$('tname').dataset.pad='words';d.append(QZ.pad.keys($('tname'),'Join',()=>named()))}
  $('jon').hidden=joined||!steers_();R?.lobby();{const h=cam&&R?.hint();if(h&&!(back&&how==='on'))$('jn').textContent=h}
  U?.alone();U?.invited();F?.lobby();
}
function pickTeam(){atOpen=null;if(only||preview||!sort().phones)return;$('tm').textContent='';$('tname').value='';$('join').hidden=false;lobby();if(TV)first_()}
const teamOpen=()=>joined&&!$('join').hidden;
// A team that this device has been in, here or the last time this group played
const ours=t=>store.get(`quiz-team-${code}`)?.id===t.id||[U?.before(),QZ.lately?.of(code)?.n].some(n=>n&&n.trim().toLowerCase()===t.n.trim().toLowerCase());
// Asks before joining somebody else's team. how: 'pick' when the camera hasn't been chosen about yet
function sureOf(t,how,then){
  const e=$('sure'),cam=how==='pick'&&eyes(),b=(k,w,c='')=>`<button type="button" data-k="${k}" class="${c}">${w}</button>`;e.dataset.t=t.id;
  $('sure-t').textContent=people_()?`Is ${t.n} you?`:whose_(`Ask to join ${t.n}’s team?`);e.querySelector('p').textContent=people_()?`Somebody called ${t.n} is playing. If that’s you on another device, press Yes there.`:(how==='pick'?'Somebody there presses Yes, and then you answer together.':`There’s a team called ${t.n} here already. If they’re with you, one of them presses Yes. If not, choose another name.`)+(me?` Your points stay with ${me.n}.`:'');
  // Whoever is asked sees a name
  const nm=!person()&&!people_()&&!me;let i=e.querySelector('#sname');if(nm&&!i){i=document.createElement('label');i.id='sname';i.innerHTML='Your own name, so they know who’s asking<input maxlength="30" autocomplete="name" enterkeyhint="done">';e.querySelector('p').after(i)}else if(!nm)i?.remove();
  e.querySelector('#nform')?.remove();e.querySelector('.row').innerHTML=(cam?b('on','Ask, and join with your camera','solid')+b('listen','Ask, and join without a camera'):b('yes',people_()?'Yes, that’s me':'Ask them','solid'))+b('no',how==='pick'?'No, go back':'No, use another name');
  // What has just come can't be pressed for a moment, in case the press was meant for what was there
  e.querySelectorAll('button').forEach(b=>{b.disabled=true});setTimeout(()=>{e.querySelectorAll('button').forEach(b=>{b.disabled=false});if(usesKeys||TV)e.querySelector('.solid')?.focus()},450);
  e.hidden=false;e.onclick=x=>{const k=x.target.closest('[data-k]')?.dataset.k;if(!k)return;e.hidden=true;if(k==='no'){camera='';if(how!=='pick'){if(known){edit=true;lobby()}$('tname').value='';$('tname').focus()}else if(TV)first_();return}{const n=e.querySelector('#sname input')?.value.trim();if(n)store.set('quiz-name',n.slice(0,30))}if(k!=='yes')camera=k;joinedOther=t.id;then()};
}
const whose_=t=>t.replace(/(s)’s team/i,'$1’ team');let joinedOther='',slow_=false;
// What stands in the middle of the page until the quiz is there: here, and in front.js while the page asks whether there is such a quiz. Its clock starts with the first of them. full_: the service has said why there is nothing yet, and the line at the top says it
let opened_=0,full_=false;
const opening_=()=>{const s=performance.now()-(opened_||=performance.now());return'<span>Opening the quiz…</span>'+(navigator.onLine===false?' <span>You’re offline. This page goes on by itself when you’re back.</span>':full_||s<2000?'':s<15000?' <span>This page goes on by itself.</span>':' <span>It’s taking longer than usual. This page is still trying.</span> <button type="button">Try again</button>')};
addEventListener('online',()=>{opened_=0});
for(const i of['jw','opening'])$(i).addEventListener('click',e=>{if(e.target.closest('button'))location.reload()});
// Leaves a team that was joined by mistake, for the page that asks which one
function leave_(){if(ws?.readyState===1)ws.send(JSON.stringify({leave:1}));me=null;otherTeam();A?.left();pend='';wants=null;my={};half={};setPen('');store.set(halfKey(),half);kept={};res={};joinedOther='';store.set(`quiz-team-${code}`,null);QZ.lately?.note({code,team:'',n:''});sheet();yours();lobby();pickTeam()}
function pick(j){twice='';pend=j.n||teams.find(t=>t.id===j.id)?.n||'';enter(j);begin()}
$('tmore').onclick=$('tlist').onclick=e=>{const t=teams.find(t=>t.id===e.target.closest('[data-t]')?.dataset.t);if(t)sureOf(t,'pick',()=>pick({id:t.id}))};
if(TV)$('team').prepend($('tlist'));
let twice='';
function named(){
  const n=known||$('tname').value.trim(),byName=people_()||mixed()&&!joined;
  if(!n){quizIntro.wake();$('tm').textContent=byName?'Type your name first, so people know who’s playing.':teams.some(t=>t.n.trim())?'Choose your team, or type a new name.':'Type a name for your team first.';$('tname').focus();return}
  if(mixed()&&!joined){store.set('quiz-name',n.slice(0,30));if(!store.get(`quiz-team-${code}`)?.id)store.set(`quiz-team-${code}`,{wait:1});sendName(true);begin();meet();return}
  // Two people with the same name would share their answers
  if(people_()&&!F&&twice!==n.toLowerCase()&&teams.some(t=>t.n.trim().toLowerCase()===n.toLowerCase()&&t.id!==me?.id)){twice=n.toLowerCase();if(known){edit=true;lobby();$('tname').value=n}$('tm').textContent=`Someone called ${n} is already playing. If that’s you, press ${$('in').textContent} again. If not, add something to yours.`;return}
  // Somebody else's team is joined only when that is what they mean
  const t=sort().sides==='teams'&&teams.find(t=>t.n.trim().toLowerCase()===n.toLowerCase());
  if(t&&t.id!==me?.id&&!ours(t))return sureOf(t,'name',()=>pick({id:t.id}));
  if(byName&&!F)store.set('quiz-name',n.slice(0,30));
  pick({n});
}
// The keyboard's own key goes on, or to the button that turns the camera on: that takes a press of its own
$('tform').onsubmit=e=>{e.preventDefault();if(eyes()&&$('tname').value.trim()){$('tname').blur();$('in').focus();return}go_('')};
const go_=how=>{camera=eyes()?how:'';$('team').hidden&&!known?begin():named()};
$('in').onclick=()=>go_('on');$('in2').onclick=()=>{if($('in2').dataset.on){store.set(`quiz-call-${code}`,null);edit=false}go_($('in2').dataset.on?'on':'listen')};$('w2').onclick=()=>go_('second');
$('jon').onclick=()=>steered('pause');
$('jc').onclick=()=>{if(joined){$('join').hidden=true;return}edit=true;lobby();if(!usesKeys&&!TV)$('tname').focus()};
$('jmc').onclick=()=>known&&(people_()||mixed())?$('jc').onclick():nameBox();
$('jagain').onclick=()=>{$('tname').value=U?.before()||'';if(eyes())$('in').focus();else go_('')};
// One's own name, on the way in and later from More. It is kept on this device for the next quiz, and everybody in this one sees it at once
function nameBox(){
  const e=$('sure'),on=document.activeElement;menu(false);e.dataset.t='';$('sure-t').textContent='What’s your name?';e.querySelector('p').textContent='The people you play with see it.';e.querySelector('#sname')?.remove();
  const f=document.createElement('form');f.id='nform';f.innerHTML='<label id="sname">Your name<input maxlength="30" autocomplete="given-name" enterkeyhint="done"></label>';e.querySelector('p').after(f);const i=f.querySelector('input');i.value=person();
  e.querySelector('.row').innerHTML='<button type="button" class="solid" data-k="yes">Use this name</button><button type="button" data-k="no">Cancel</button>';
  const shut=()=>{e.hidden=true;f.remove();on?.isConnected&&on.offsetWidth&&on.focus({preventScroll:true})},use=()=>{const n=i.value.trim();if(!n)return i.focus();store.set('quiz-name',n.slice(0,30));shut();if(joined){sendName();if(call?.state.on)call.rename(callName());meet();U?.say(`You’re ${person()} now`)}lobby()};
  f.onsubmit=x=>{x.preventDefault();use()};e.onclick=x=>{const k=x.target.closest('[data-k]')?.dataset.k;if(k==='yes')use();else if(k==='no')shut()};e.hidden=false;i.focus();i.select();
}
$('mname').onclick=()=>nameBox();
let asked=false,begin=()=>{};
$('tvway').onclick=e=>{const w=e.target.closest('[data-w]')?.dataset.w;if(w)take(w)};
// Uses this television one way or the other. Answering on it needs a name first
function take(w){
  const had=way;useAs(w);if(w==='phones'){me=null;wants=null;store.set(`quiz-team-${code}`,null)}last='';
  if(!joined){if(w==='phones')begin();else{edit=false;lobby();if(!$('team').hidden)first_();else if(known)$('in').focus();else begin()}return}
  drawn='-';if(frame)put(frame);if(w==='here'&&!me)pickTeam();else{$('join').hidden=true;sheet()}callButtons();if(had!==w&&callable()&&(w==='phones'||me)){asked=true;joinCall(w==='here'?'voices':'pics')}
}
// Leaving for good, or for now: everyone is told, the score stays, and this same link has the results afterwards
function bye_(){
  const e=$('sure'),n=me?.n||'',l=frame?.sofar?.l||[],mine=l.find(([x])=>x===n),runs=hosts();delete e.dataset.t;e.querySelector('#sname')?.remove();$('sure-t').textContent='Leave the quiz?';
  e.querySelector('p').textContent=`${runs?'The quiz runs from this page, so it stops for everyone until you’re back. ':''}${n?`${mine?`${n} has ${points(+mine[1])}, and keeps them. `:'Your answers and points stay. '}`:''}You can come back with the same link, and it has the results once the quiz is over.`;
  e.querySelector('.row').innerHTML='<button type="button" class="solid" data-k="go">Leave</button><button type="button" data-k="no">Stay</button>';e.hidden=false;e.querySelector('[data-k=no]').focus();
  e.onclick=x=>{const k=x.target.closest('[data-k]')?.dataset.k;if(!k)return;e.hidden=true;if(k==='go')gone_(mine)};
}
function gone_(mine){
  flush();if(ws?.readyState===1)ws.send(JSON.stringify({bye:1}));const t=frame?.title||U?.title()||'the quiz',n=person()||me?.n||'';over_();call?.stop();closeCheck();park();player.pause();try{speechSynthesis.cancel()}catch{}
  QZ.lately?.note({code,at:Date.now()});const e=document.createElement('main');e.id='byebye';e.className='flow';e.innerHTML=`<h1 tabindex="-1">Goodbye${n?`, ${esc(n)}`:''}</h1><p>Thank you for playing ${esc(t)}.${mine?` ${esc(me.n)} has ${points(+mine[1])} so far.`:''} The scores go on without you.</p><p>When it’s over, the results are on this page and at griffquiz.com/new.</p><div class="row"><button type="button" class="solid" data-b="back">Come back in</button><a class="b" href="${TV?'./':'home.html'}">Go to griffquiz.com/new</a></div>`;
  document.body.append(e);e.querySelector('[data-b]').onclick=()=>location.reload();e.querySelector(usesKeys?'button':'h1').focus({preventScroll:true});
}
let over_=()=>{};
const first_=()=>(near_&&$('tlist').querySelector('button')||$('tkeys')?.querySelector('.pad button')||$('tname'))?.focus();
$('here').onclick=()=>take('here');$('here2').onclick=()=>{menu(false);take('here')};$('away').onclick=()=>take('phones');
$('watch').onclick=()=>{camera=eyes()?'listen':'';me=null;pend='';wants=null;store.set(`quiz-team-${code}`,{watch:1});begin();yours()};
$('tchange').onclick=()=>pickTeam();$('mleave').onclick=()=>{menu(false);bye_()};
let was_='',wants=null;
const enter=j=>{wants=j;if(ws?.readyState===1)ws.send(JSON.stringify({join:{...j,...(person()?{me:person()}:{}),...(F?.self&&Object.keys(F.self()).length?{self:F.self()}:{})}}))};

// Asks for what hasn't been asked yet: a team, then the camera. The controls come first while they're open
function settleIn(){
  if(!joined||!$('ctl').hidden||teamOpen())return;
  if(TV&&!way&&answers_()){$('join').hidden=false;return lobby()}
  if(!only&&sort().phones&&!me&&!wants&&!A?.waiting()&&!store.get(`quiz-team-${code}`)?.watch&&!mixed())pickTeam();else if(!asked&&callable()){asked=true;pickCall()}
}
// ---- Cameras and microphones
let canCall=false;
const callable=()=>canCall&&!!sort().cams&&!preview&&!!window.RTCPeerConnection&&(TV||!!navigator.mediaDevices);
// The quiz has a call that can be joined, and this window has no way to a camera
const camless=()=>canCall&&!!sort().cams&&!preview&&!TV&&!callable();
// Something is playing that people hear. The silent clip that a press on Join starts, so that the browser lets later ones play, isn't
const silent=e=>/\/blank\.mp[34]$/.test(e.src),noisy=()=>!player.paused&&!silent(player)||!vid.paused&&!silent(vid)&&!!box;
const fits=!!window.CSS?.supports?.('width','1cqw');
// Pictures fill the screen when there's no question on it, and move beside or above the quiz when there is. A person's own choice for each comes first
const wish={},phoneish=()=>innerWidth<=700||innerHeight<=480;
// What is on the screen. A television that shows a quiz nobody has opened yet says how to join it
const upNow=()=>frame||(TV&&only&&joined?{k:'hold',join:true}:null);
const bare=()=>['hold','title','card','interval','note'].includes(upNow()?.k)&&!(TV&&upNow().how)&&!(phoneish()&&document.body.classList.contains('boxes'));
function gallery(show){
  const b=bare(),on=show&&$('ctl').hidden&&(staying||(wish[b]??b)),c=document.body.classList;
  $('gal').hidden=!show||!$('ctl').hidden||staying;$('gal').textContent=on?'Smaller pictures':'Bigger pictures';
  c.toggle('gal',on);c.toggle('asks',on&&!b);c.toggle('invite',on&&b&&upNow()?.k==='hold'&&!!upNow().join&&(innerWidth>=900||TV));arrange();
}
$('gal').onclick=()=>{const b=bare();wish[b]=!(wish[b]??b);menu(false);callButtons()};
// The number of columns that makes n pictures largest in a space
function largest(w,h,n,wide){
  let best=[0,1];
  for(let c=1;c<=Math.max(1,n);c++){const rows=Math.ceil(n/c),t=Math.min((w-6*(c-1))/c,(h-6*(rows-1))/rows);if(t>best[0]*(wide?.85:1)+.5)best=[t,c]}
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
// How much of their usual room the faces have. A question that has come out small, or on an upright phone one that doesn't all fit, takes some of it, and keeps it, so that nothing jumps from one question to the next
let give=1;
addEventListener('fitted',e=>{
  const c=document.body.classList;if(!c.contains('cams')||c.contains('gal')||c.contains('kb')||c.contains('ctl')||preview||give<=.46||(c.contains('over')?!$('root').querySelector('.q.spill'):e.detail>=innerHeight*(TV?.05:.036)))return;
  give=Math.max(.45,give*.8);arrange();
});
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
  const p=part(over)*(n===1&&!TV?.6:1)*give,w=over?W-12:W*(one?Math.max(p,.32*give):p)-12,h=over?H*(one?Math.max(p,.36*give):p)-12:H-12;
  const fw=one?Math.floor(Math.min(w,(m?h*.68:h)*4/3)):0,left=one?h-fw*.75-6:h,[t,cols,rows]=m?largest(w,left,m,over):[0,1,0];
  f.classList.toggle('tiny',t<230);f.classList.toggle('mini',t<92);
  put({tw:t,fw,rail:Math.max(fw,cols*t+6*(cols-1))+12,band:Math.ceil(fw*.75+rows*t+6*(rows-1+(one&&m?1:0))+12)});
}
// The winners' show keeps to the space above the pictures and the buttons
function foot(){
  const s=document.documentElement.style,strip=$('strip').offsetHeight,tray=$('tray').offsetHeight;s.setProperty('--strip',strip+'px');s.setProperty('--lift',strip+tray+'px');
  const p=document.body.classList.contains('cams')&&$('faces').children.length>0;quizIntro.above((document.body.classList.contains('staged')?0:strip)+tray+(p?$('faces').offsetHeight:0),p);
}
new ResizeObserver(()=>{ladder();barFits()}).observe($('root'));{const o=new ResizeObserver(()=>{arrange();barFits()});for(const i of ['faces','strip','tray'])o.observe($(i));new ResizeObserver(()=>document.documentElement.style.setProperty('--strip',$('strip').offsetHeight+'px')).observe($('strip'))}{let was=phoneish();addEventListener('resize',()=>{callButtons();if(was!==(was=phoneish())){for(const i of ['sheet','root','ms'])mount(i);fillAll()}shareOut()})}
const ICON=(d,off)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}${off?'<path d="M3 3l18 18"/>':''}</svg>`;
const MIC=off=>ICON('<path d="M9 5.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',off),CAM=off=>ICON('<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 11l5.500-3v8l-5.500-3z"/>',off);
const face=(b,h)=>{if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}};
// The button beside My answers: Skip (only for this team; whoever made the quiz has one for everybody in the same place) while there is nothing in the question that is on the screen, and Come back to this once there is
function laterFace(){
  const b=$('later'),can_=$('ctl').hidden&&markable(),f=can_&&backs.flagged(frame.rid,frame.i),back=can_&&returns()&&!!(my[frame.rid]?.[frame.i]||'').trim(),on=can_&&(back||!$('auto').querySelector('[data-do=skip]')||$('auto').hidden);const moved=b.hidden===on;if(moved)b.hidden=!on;if(!on)return moved&&chatButton();
  b.classList.toggle('skips',!back);face(b,back?`${backs.FLAG}<span>${f?'Coming back to this':'Come back to this'}</span>`:`<span>${f?'Skipped':'Skip'}</span>`);b.setAttribute('aria-pressed',f);b.setAttribute('aria-label',back?'Come back to this':'Skip this question');if(moved)chatButton();
}
function callButtons(){
  const s=call?.state,live=!!s?.on,room=$('strip').clientWidth||innerWidth,small=room<760,tight=room<(($('cb').hidden?660:780)+(live&&maySay()?230:0)+(markable()?170:0)+($('qm').hidden?0:130))*(TV?1.3*innerWidth/1280:1);document.body.classList.toggle('slim',small);$('strip').classList.toggle('tight',tight);
  laterFace();
  {const brief=tight&&!!me&&!elsewhere();$('mya').hidden=!mineOn||brief;$('mya2').hidden=!mineOn||!brief}{const M=live&&R?R.mic():null,b=$('mic');b.hidden=TV||(M?!M.show:!live||!s.has);b.dataset.room=M&&M.show?1:'';if(M&&M.show){face(b,MIC(true)+`<span>${esc(small?M.t:M.long)}</span>`);b.classList.remove('live');b.disabled=false;b.setAttribute('aria-label',M.say)}else b.setAttribute('aria-label',s?.held?'Muted by the quizmaster':`Your microphone is ${s?.mic?'on. Turn it off':'off. Turn it on'}`)}R?.button();const seen_=live&&(s.has||s.cam);$('cam').hidden=TV||!joined||!live&&!callable();$('cam2').hidden=true;$('cam2').textContent=live&&s.cam?'Turn your camera off':'Turn your camera on';$('cam').dataset.ask=seen_?'':1;if(!live)face($('cam'),CAM(true)+(tight?'':'<span>Camera off</span>'));$('cam').setAttribute('aria-label',seen_&&s.cam?'Your camera is on. Turn it off':'Your camera is off. Turn it on');$('pics').hidden=!live;$('talk').hidden=!callable()&&!live;
  if(TV){$('here').hidden=!joined||way!=='phones'||!frame?.phones||!!R?.others();$('here2').hidden=!joined||way!=='phones'||!frame?.phones||!R?.others();$('away').hidden=way!=='here'||!frame?.phones}$('mhow').hidden=!TV||!joined||frame?.k==='hold'||!frame?.phones;$('mtv').hidden=TV||!joined||!!preview||!!R?.inside();
  $('react').hidden=!Array.isArray(QZ.REACT)||!QZ.REACT.length;if(!$('react').hidden)face($('react'),`${QZ.REACT[1]?.svg||QZ.REACT[0].svg}${tight&&live&&!$('mic').hidden&&!$('mya').hidden?'':'<span>React</span>'}`);$('react').setAttribute('aria-label','React');
  if(live){
    if(!R?.mic())face($('mic'),MIC(s.held||!s.mic)+(s.held?(small?'Muted':'Muted by the quizmaster'):`<span>${small?'Mic':'Microphone'} ${s.mic?'on':'off'}</span>`));if(!R?.mic()){$('mic').classList.toggle('live',s.mic&&!s.held);$('mic').disabled=s.held&&as!=='main'}if(s.lost?.mic&&!s.held)face($('mic'),MIC(true)+(small?'Mic lost':'Microphone lost: try again'));
    face($('cam'),CAM(!s.cam)+(tight?'':`<span>${s.cam?'Camera on':'Camera off'}</span>`));
    $('pics').textContent=s.pics?'Hide everyone':'Show everyone';
  }
  $('talk').textContent=TV?(live?'Show everyone, or only the quiz':'Show everyone on this TV'):!live?'Join the call':s.has||s.cam?'Leave the call':'Turn on your camera and microphone';
  face($('hb'),tight?'?':'How do I…?');
  $('slow').hidden=!(live&&(s.slow||s.deaf))&&!off_;$('slow').textContent=live&&s.deaf?(small?'Tap to hear':'Tap to hear everyone'):live&&s.slow?(small?'Show pictures':'Pictures paused, slow connection: show'):small?'Sound off':'Sound is off: turn on';
  {const b=$('cb'),n=b.querySelector('span');b.classList.toggle('brief',tight&&!$('auto').hidden);if(!b.hidden&&n&&n.offsetWidth&&n.scrollWidth>n.clientWidth+1)b.classList.add('brief')}
  const show=live&&s.pics&&s.people.some(p=>p.cam);
  gallery(show);W?.draw();chatButton();letIn();earsNow();mates();stays();if(frame?.k==='hold')meet();
  if(document.body.classList.contains('cams')!==show&&(ended_||!noisy())){
    // Screens are measured against the space beside the pictures
    document.body.classList.toggle('cams',show);
    if(fits)for(const n of ['quiz','show','bold']){const l=document.querySelector(`link[href^="${n}."],link[href*="/${n}."]`);l.href=l.getAttribute('href').replace(/\w+(\.beside)?\.css/,`${n}${show?'.beside':''}.css`)}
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
  const shut=R&&!R.open();let got,why;for(const w of shut?[{video}]:[{audio,video},{audio},{video}])try{got=await navigator.mediaDevices.getUserMedia(w);break}catch(e){why=e;if(e.name==='NotAllowedError')break}
  if(run!==looking)return got?.getTracks().forEach(t=>t.stop());
  $('call').classList.toggle('blind',!got);if(!got){told('');$('cwhy').textContent=blocked(why);return}
  $('cwhy').textContent='';mirror=got;$('self').srcObject=got;$('self').play().catch(()=>{});
  const NOBODY='Nobody can see or hear you yet.',a=got.getAudioTracks()[0];
  told(shut?`${NOBODY} Your microphone stays off, as you’re in one room with the others.`:a?`${NOBODY} Say hello: the green bar moves when your microphone hears you.`:`${NOBODY} No microphone was found.`);mirrorButtons();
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
const blocked=e=>e?.name==='NotAllowedError'?'Your browser is blocking the camera. Press the icon beside the web address, allow Camera and Microphone, then press Join the call. If you can’t see a web address, open the link in Safari or Chrome. Or choose Just watch and listen.':'No camera or microphone was found, so you can watch and listen. If you do have one, close whatever else is using it, then press Join the call.';
function closeCall(){$('call').hidden=true;dropMirror();if(!call?.state.has)audioKind('playback')}
function pickCall(asker){
  if(!callable()||(call?.state.on&&!asker))return;$('cwhy').textContent='';
  // The same choice is made again after a reload
  const c=mineCall()||{};
  if(!asker&&c.how==='second')return;
  if(TV&&!asker)return joinCall(['pics','voices'].includes(c.how)&&c.as===way?c.how:way==='here'?'voices':'pics');
  wantCam=asker||c.cam!==false;wantMic=asker||c.mic!==false;
  if(!asker&&(TV?['pics','voices']:['on','listen']).includes(c.how)&&(TV||me||pend||store.get('quiz-name'))){$('cname').value=person();return joinCall(c.how)}
  $('cnbox').hidden=TV||people_()&&(!!me||!!pend);$('cnbox').querySelector('label').textContent=me||pend?'Who’s on this screen?':'Your name, shown under your picture';$('cname').placeholder=me||pend?'Sam, or Sam and Jo':'';$('cname').value=store.get('quiz-name')||'';$('call').hidden=false;$('call').scrollTop=0;look();
}
// Hands the next request for a camera the pictures and sound already in hand
const lend=s=>{const d=navigator.mediaDevices;d.getUserMedia=()=>{delete d.getUserMedia;return Promise.resolve(s)}};
async function joinCall(how){
  const typed=$('cname').value.trim();if(!TV&&!$('cnbox').hidden&&typed!==person()){store.set('quiz-name',typed.slice(0,30));sendName()}
  const name=callName();
  if(how==='on'&&!name){$('cwhy').textContent='Type your name first, so people know who they’re looking at.';$('cname').focus();return}
  const keep=()=>store.set(`quiz-call-${code}`,{how,cam:wantCam,mic:wantMic,...(TV?{as:way}:{})});
  call?.stop();
  if(how==='second'){keep();closeCall();callButtons();return}
  call||=QuizCall({code,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:noisy,boss:()=>false,led:()=>!selfrun,only:p=>p.cam,changed:w=>{if(QuizCall.why[w]){const e=$('ears');ears('all',QuizCall.why[w]);tellSr(QuizCall.why[w]);clearTimeout(earsT);earsT=setTimeout(()=>{if(!talkTeam)e.hidden=true},15000)}if(w==='off'||w==='full'){$('cwhy').textContent=w==='full'?'The call is full. You can still play the quiz.':'Cameras aren’t switched on for this quiz.';$('call').hidden=false}callButtons()}});
  call.up(ws?.readyState===1);
  if(TV){$('call').hidden=true;try{await call.start({name:'TV',media:false,tv:true,silent:R?!R.voices():how==='pics'});keep()}catch{}callButtons();return}
  $('cwhy').textContent=$('call').hidden?'':'Connecting…';
  try{
    if(how==='on'){
      if(!mirror&&!wantCam)mirror=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      if(mirror){const v=mirror.getVideoTracks()[0];mirror.getTracks().forEach(t=>{t.enabled=true});if(v&&!wantCam)v.stop();lend(new MediaStream(mirror.getTracks().filter(t=>t!==v||wantCam)));dropMirror(true)}
    }else dropMirror();
    const going=call.start({name:name||'Listening',media:how==='on',shut:R?!R.open():false,silent:R?!R.voices():false});roomed();setTimeout(()=>{if(how==='on'&&!wantMic&&call.state.mic)call.mic()});
    await going;$('call').hidden=true;$('cwhy').textContent='';keep();if(how!=='on')audioKind('playback');
  }catch(e){if($('call').hidden){$('cnbox').hidden=people_()&&(!!me||!!pend);$('cname').value=name}$('call').classList.toggle('blind',!mirror);$('call').hidden=false;$('cwhy').textContent=blocked(e)}
  callButtons();
}
$('call').querySelector('form').onsubmit=e=>{e.preventDefault();joinCall('on')};
$('cname').oninput=()=>mirrorButtons();
$('call').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(c&&c!=='on')joinCall(c)};
const chose=o=>store.set(`quiz-call-${code}`,{...mineCall(),...o});
// Whoever made the quiz can end a mute from here as well, everybody's or their own
$('mic').onclick=()=>{const s=call.state;if(R?.mic()||R?.isMic())return R.talk();if(s.held&&as==='main'){if(s.quiet)call.talk({quiet:false}).catch(()=>{});if(s.talk.held.includes(s.id))call.talk({held:s.id,on:false}).catch(()=>{});return U?.say(s.quiet?'Everyone can be heard again':'You can be heard again')}call.mic();chose({mic:call.state.mic});callButtons()};
$('cam').onclick=$('cam2').onclick=async()=>{menu(false);if($('cam').dataset.ask){pickCall(true);return}await call.cam();chose({cam:call.state.cam});callButtons()};
$('pics').onclick=()=>{menu(false);call.pictures();callButtons()};
$('talk').onclick=()=>{menu(false);const s=call?.state;if(!TV&&s?.on&&(s.has||s.cam)){call.stop();chose({how:'second'});audioKind('playback');callButtons()}else pickCall(true)};
$('slow').onclick=()=>{if(call?.state.on&&call.state.deaf)call.wake?.();else if(call?.state.slow){call.pictures();callButtons()}else hushed(false)};
setInterval(()=>{if(call?.state.on)callButtons()},1000);

// ---- A quizmaster who is playing on this device: the controls open here when it's their turn
let as='',who='',many=false,shutFor='';
const mineEntry=()=>{try{return(JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).find(q=>q.code===code)}catch{}},myKey=()=>mineEntry()?.key||'';
// ---- A quiz that runs itself, for whoever made it and plays: the controls stay in their frame, out of sight. The service takes the steps, and Pause and Skip ask it. With a service that can't, the controls take them, and the quiz waits when the page is closed or asleep.
// run: what the controls last said. mine_: another quizmaster's turn to have them, in a quiz that runs itself. selfrun: how the service says that it does, 1 from a page or 2 from the service
let running=false,stalled=false,run=null,mine_=false,selfrun=false;
const frame_=()=>$('ctl').querySelector('iframe'),flagged=k=>{try{return!!localStorage.getItem(k+code)}catch{return false}},apart=()=>{try{return!!localStorage.getItem(`quiz-along-${code}-apart`)}catch{return false}};
// Whether this page keeps the controls going: its maker plays here, or it is the turn of the quizmaster who does
const hosts=()=>!TV&&!preview&&!!myKey()&&(mine_||flagged('quiz-along-')&&!apart()&&(!as||as==='main')&&run?.keep!==false);
const tellFrame=o=>frame_()?.contentWindow?.postMessage(o,location.origin);
function hosting(){if(hosts()&&!frame_())frameIn();else if(!hosts()&&!running&&$('ctl').hidden)frame_()?.remove();autoBar()}
function frameIn(){const f=document.createElement('iframe');f.title='Quizmaster’s controls';f.src=`run.html?in=1#${code}-${myKey()}`;$('ctl').append(f)}
// Start was pressed on the controls, which this page has taken the place of
const starting=()=>{try{return Date.now()-(+sessionStorage.getItem('quiz-start-'+code)||0)<9e5}catch{return false}};
const started_=()=>{try{sessionStorage.removeItem('quiz-start-'+code)}catch{}};
// When this page last told the controls to begin. Until the first screen comes there is nothing left to press
let begins=0;const beginning=()=>starting()||Date.now()-begins<8000;
function goNow(){if(begins&&run&&run.at!=='hold'){begins=0;clearTimeout(ordersT)}if(run?.full&&starting()){started_();lobby()}if(joined&&starting()&&run?.at==='hold'&&run.ready){started_();begins=Date.now();setTimeout(autoBar,8100);orders(3)}}
// The order to begin goes again while the quiz still waits, as one is lost when the controls load again. Once the quiz has been seen to begin no more are sent: whoever goes back to its first page is there because they want to be
let ordersT=0;
function orders(n){if(!n||!joined||run?.at!=='hold'||run.mix||run.full)return;if(run.ready)tellFrame({do:'start'});ordersT=setTimeout(()=>orders(n-1),2500)}
let since=0;
function autoBar(){
  const e=$('auto'),r=run,b=(k,t,c='')=>`<button type="button" data-do="${k}" class="${c}">${t}</button>`;let h='',c='';
  // What moves the quiz: back a screen, stop and go on, on a screen, and to any part of it. n: the seconds until it goes on by itself
  // A show plays on whatever is pressed, so it has no Pause: only the way on from one that was there already
  // On the first screen of the quiz there is nothing to go back to
  const prev=`<button type="button" data-do="prev"${r?.first?' disabled':''}>Back</button>`,stage=inShow(),four=(p,n,mine)=>stage?`${prev}${p?b('pause','Carry on','go'):''}${b('skip',`Next<small>${frame.k==='intro'?'skips the opening':frame.k==='win'?'skips the show':'skips this'}</small>`)}${b('places','Go to…')}`:`${prev}${b('pause',p?'Carry on':'Pause',p?'go':'')}${b('skip','Next',!p&&mine?'go':'')}<span aria-hidden="true">${p||!n?'':n>90?`in ${Math.ceil(n/60)} min`:`in ${n}`}</span>${b('places','Go to…')}`;
  const by=selfrun===2&&frame&&!['hold','board'].includes(frame.k);
  if((joined||by&&frame.paused)&&$('ctl').hidden&&(hosts()&&frame_()||by&&!TV&&!preview&&as&&(as==='main'||as===who))){
    const p=by?!!frame.paused:r?.paused;
    if(!r?.ready&&!by)h='<span>Opening the quiz…</span>';
    else if(!r?.ready){c='four';h=four(p)}
    // The month has no room for another quiz
    else if(r.at==='hold'&&r.full){c='full';h=`<span>New quizzes can’t begin until ${esc(new Date(r.full).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}))}: this month’s allowance is used up. Quizzes that have begun go on.</span>`}
    else if(r.at==='hold'&&r.mix){c='full';h=`<span>Once everybody’s here, mix the teams.</span>${b('start','Mix the teams','go')}`}
    else if(r.at==='hold'&&beginning()){c='quiet begins';h='<span role="status">It begins now</span>'}
    else if(r.at==='hold'){c='full';h=`<span>${r.serves?'Start when you like. It goes on by itself, even with your phone asleep.':'The quiz runs from this page. Close it, or let the screen go off, and it waits for you.'}</span>${b('start','Start the quiz','go')}`}
    else if(r.at==='brk'){c='full';h=`<span>Players see the holding page</span>${b('back','Carry on','go')}`}
    else if(r.at==='board'){c='full';h=mine_?'':`${nearCard(r.near)}<span>That’s the quiz</span>${b('places','Go to…')}${frame?.k==='board'&&U?.page?.()?b('open','The next quiz'):b('results','See the results','go')}`}
    else if(r.who&&!by){c='full';h=`<span>${esc(held?`It’s ${whose_(`${r.who}’s`)} turn`:`Waiting for ${r.who}. Open the controls to run it yourself`)}</span>`}
    else if(r.on||by){c='four';h=nearCard(r.near,r.wait)+four(p,r.n,r.say==='Waiting for you')}
  }
  // Everybody else is told when the page that runs the quiz has gone quiet
  else if(selfrun===1&&!held&&joined&&!preview&&!as&&frame&&!['hold','board','win'].includes(frame.k)){if(!since)since=Date.now();if(Date.now()-since>3500){c='quiet';h='<span role="status">The quiz has stopped for a moment: the screen it runs from is away. It goes on when that’s back.</span>'}else setTimeout(autoBar,3600)}
  if(!(selfrun===1&&!held))since=0;if(stage&&c==='four')c='four stage';
  setTimeout(laterFace);document.body.classList.toggle('auto',!!h);e.className=c;e.hidden=!h;mineBar();if(stage||document.body.classList.contains('staged'))footer();
  if(e.dataset.h!==h){const on=e.contains(document.activeElement)&&document.activeElement.dataset.do;e.dataset.h=h;
    // The words change every second, and the buttons are left alone while they are the same
    const was=e.querySelector(':scope>span'),d=document.createElement('div');d.innerHTML=h;const now=d.querySelector(':scope>span'),rest=x=>[...x.querySelectorAll('button,.near p')].map(b=>b.outerHTML).join('');
    if(was&&now&&rest(e)===rest(d)){if(was.innerHTML!==now.innerHTML)was.innerHTML=now.innerHTML}else{e.innerHTML=h;if(on)e.querySelector(`[data-do="${on}"]`)?.focus()}}
}
// An answer that is close, put to whoever made the quiz while players look at an answer or the scores, never while there is a question to answer. nb: the words, as they were typed
// The first few ways of giving an answer that has many
const few_=a=>{const l=a.split(' / ');return l.length>3?`${l.slice(0,3).join(', ')} and others`:a};
const nearCard=(n,wait)=>{const f=frame;if(!n||!f||f.paused||!$('letin').hidden||!(f.k==='q'?f.ans:['board','card','title','list','interval','note'].includes(f.k)))return'';
  return`<div class="near"><p>${wait?'<small>Everybody is waiting</small>':''}<b>${n.h||`“${esc(n.v)}”`}</b> from ${esc(n.n)}${n.a?`. The answer: ${esc(few_(n.a))}`:''}</p>${[[0,'✓','Right'],[1,'½','Half right'],[2,'✗','Wrong']].map(([i,t,w])=>`<button type="button" data-near="${i}" data-k="${n.r}/${n.q}" aria-label="${w}: ${esc(n.v||'picture')}">${t}</button>`).join('')}</div>`};
// Back, Pause, Carry on and Next, where the service runs the quiz: it is asked by this page itself
function steered(k){if(k==='pause')paused_=!frame?.paused;if(ws?.readyState===1)ws.send(JSON.stringify(k==='pause'&&carry_&&frame?.paused?{carry:1}:{steer:{do:k,...(k==='pause'?{v:!frame?.paused}:{})}}));else U?.say('No connection just now. Try again in a moment')}
// Whoever made the quiz and plays can have the questions they wrote count as well, from the question itself
document.addEventListener('click',e=>{if(e.target.id!=='counts')return;tellFrame({do:'count'});e.target.hidden=true;U?.say('Your own questions count now')});
// Whether whoever has this page may end a pause. carry_: the quiz stood still while nobody was there, and as nobody who runs it is back, this device, which was in before, may carry on, a television too. The service says so
let carry_=false;const steers_=()=>!!frame?.paused&&!preview&&(carry_||selfrun===2&&!TV&&!!as&&(as==='main'||as===who));
// The list of all the parts of the quiz, and the answers to mark, are the controls' own, and open as soon as they are there. placing: which of the two is wanted
let placing='';const lists_=()=>{if(placing&&run?.ready){const k=placing;placing='';tellFrame({do:k})}};
$('auto').onclick=e=>{
  const j=e.target.closest('[data-near]');if(j&&run?.near){const n=run.near,i=+j.dataset.near,o={r:n.r,q:n.q,ids:n.ids};run={...run,near:null};autoBar();tellFrame({do:'judge',...o,m:n.m[i]});return U?.say(`${n.v?`“${n.v}”`:n.n}: ${['right','half right','wrong'][i]}`,'Undo',()=>tellFrame({do:'judge',...o,m:null}))}
  const k=e.target.closest('[data-do]')?.dataset.do;if(!k)return;if(k==='open'){controls(true);return tellFrame({do:'following'})}
  if(['pause','skip','prev'].includes(k)&&selfrun===2&&as)return steered(k);
  if(k==='places'){placing='places';controls(true);return lists_()}
  if(k==='mark'||k==='results')controls(true);tellFrame({do:k});
};
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('ctl').querySelector('iframe')?.contentWindow&&e.data&&'running'in e.data){const was=running;running=!!e.data.running;if(e.data.run)run=e.data.run;lists_();if(was&&!running&&$('ctl').hidden&&!hosts()){stalled=true;mineBar()}if(!running&&!hosts()&&$('ctl').hidden)frame_()?.remove();autoBar();goNow()}if(e.origin===location.origin&&e.source===frame_()?.contentWindow&&e.data){if(e.data.open)controls(true);if(e.data.shut)controls(false)}});
function controls(open){
  if(open===!$('ctl').hidden)return;stalled=false;
  $('ctl').hidden=!open;document.body.classList.toggle('ctl',open);if(!open)tellFrame({do:'left'});partying();
  if(open&&!frame_())frameIn();else if(!open&&!running&&!hosts())frame_()?.remove();autoBar();
  mineBar();callButtons();letIn();sheet();if(!open)settleIn();arrange();
}
const owed_=()=>+frame?.marks?.[as]||0;
// knocks: how many people are asking to come in, without the screens that would like to join the call, which have a line of their own. asks_: both together, as the service counts them
let knocks=0,asks_=0,asksT=0;
function knocked(){const was=knocks;knocks=Math.max(0,asks_-fresh_.length);if(knocks>was&&$('ctl').hidden)tellSr('Someone wants to come in');mineBar()}
// ---- The line in the foot. Whoever may answer is asked there about those who came after the first question, in a quiz with cameras, and about a television that would like to join the call. fresh_: the ones that wait, as the service gave them to this page
// The same line tells somebody who came late, once, that their camera and messages come with a yes, and then that they have come. news_: which of the two is still to be said, 'wait' or 'yes'. newHere: whether this page waits for its yes
// On a phone it has the place of the second row until it is answered, so the question and its box stay as they are, and the microphone stands in the first. Where there is only one row it stands above it. It doesn't come up while something is being typed, or over a greeting
let fresh_=[],news_='',newHere=false,letT=0,newsT=0,newsAt=0;
const typingNow=()=>{const a=document.activeElement;return document.body.classList.contains('kb')||!!QZ.pad?.isOpen?.()||!!a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|range|file|button)$/.test(a.type))};
const lateKey=()=>`quiz-late-${code}`,both_=(a,b)=>frame?.chat===false?a:`${a} and ${b}`;
// People are asked about one at a time, whoever has waited longest first, and one stays until they are answered or have gone, whoever else comes meanwhile. Televisions without a name are one question, after the people. From CROWD on they are one question, also when one of them was being asked about: one by one, or no to all of them. There is no yes for all, and a no to one of them leads back to it. byOne: whether they are gone through one by one. one_: the id of the one who is asked about. since_: when each was first heard of here. askedAt: since when the line has had its words
const CROWD=4;let byOne=false,one_='',askedAt=0;const nameless=x=>x.tv&&!x.n,PRESS=700,since_={};
const askedOf=()=>{fresh_.forEach(x=>{since_[x.id]||=Date.now()});const l=fresh_.filter(x=>!nameless(x)).sort((a,b)=>since_[a.id]-since_[b.id]),at=l.find(x=>x.id===one_);if(l.length<CROWD)byOne=false;if(!byOne&&l.length>=CROWD)return l;const x=at||l[0];one_=x?.id||'';return x?[x]:fresh_};
const many_=l=>l.length>1&&!l.every(nameless);
const freshWords=l=>l.every(nameless)?`${l.length>1?`${l.length} televisions`:'A television'} would like to join the call`:many_(l)?`${l.length} people joined late, without camera${frame?.chat===false?'':' or messages'}`:`${l[0].n?String(l[0].n).slice(0,40):'Somebody new'} joined late. Let them use the ${both_('camera','messages')}?`,moreWords=l=>{const n=fresh_.length-l.length;return n>0&&!many_(l)&&!l.every(nameless)?` <small>${n} more ${n>1?'are':'is'} waiting</small>`:''};
const NEWS={wait:()=>[`You’re in. Your ${frame?.chat===false?'camera comes when somebody lets you have it':'camera and messages come when somebody lets you have them'}.`,[['ok','OK']]],
  yes:()=>callable()?[`You can use your ${noChat?'camera':both_('camera','messages')} now`,[['call','Join the call'],['ok','Not now']]]:['You can send messages now',[['ok','OK']]]};
function letIn(){
  clearTimeout(letT);const e=$('letin'),here_=joined&&!TV&&!preview&&$('ctl').hidden,l=here_&&!news_?askedOf():[],many=many_(l),all=JSON.stringify(l.map(x=>x.id)),ids=here_&&news_?news_:many?'many':l.length?all:'';
  if(!ids){if(!e.hidden){e.hidden=true;e.dataset.ids='';document.body.classList.remove('asked');autoBar();setTimeout(callButtons)}return}
  // More who come while many are asked about change the number, and the ones that a no is for, and nothing else
  if(e.dataset.ids===ids&&many){if(e.dataset.all!==all){e.dataset.all=all;e.querySelector('p').textContent=freshWords(l)}return}
  if(e.dataset.ids===ids){const w=news_?'':moreWords(l),p=e.querySelector('p small');if((p?` ${p.outerHTML}`:'')!==w){p?.remove();e.querySelector('p').insertAdjacentHTML('beforeend',w)}return}if(news_)newsAt||=Date.now();
  // The greeting comes a moment after somebody is in
  if(typingNow()||$('hello')||!frame||inShow()||news_&&Date.now()-newsAt<1800){letT=setTimeout(letIn,700);return}
  const [t,b]=news_?NEWS[news_]():[freshWords(l),many?[['one','One by one'],['no','No to all']]:[['yes','Let them'],['no','No']]],new_=e.hidden;e.dataset.ids=ids;e.dataset.all=all;askedAt=Date.now();e.innerHTML=`<p>${esc(t)}${news_?'':moreWords(l)}</p>${b.map(([k,w])=>`<button type="button" data-in="${k}">${w}</button>`).join('')}`;e.hidden=false;document.body.classList.add('asked');if(new_)autoBar();tellSr(t);
  if(news_){store.set(lateKey(),news_==='wait'?1:null);clearTimeout(newsT);newsT=setTimeout(heardNews,news_==='wait'?12000:30000)}
}
const heardNews=()=>{clearTimeout(newsT);news_='';newsAt=0;letIn()};
// What the service says of this page: whether it waits for a yes, and what it may do meanwhile
function lateNow(m){
  const was=newHere||!!store.get(lateKey());newHere=!!m.newcomer;if('typed'in m)noChat=m.typed===false&&frame?.chat!==false;if('call'in m)canCall=!!m.call;if(Array.isArray(m.chats))earlier(m.chats);
  if(newHere)news_=store.get(lateKey())||TV?'':'wait';else if(was){news_=TV?'':'yes';asked=true}
  if(TV&&!only&&newHere&&!store.get(lateKey())){store.set(lateKey(),1);U?.say(NEWS.wait()[0])}
  if(!newHere&&TV)store.set(lateKey(),null);if(newHere&&!$('chat').hidden)chatShow(false);lobby();callButtons();letIn();
}
$('letin').onclick=e=>{
  // A press that was meant for what stood here a moment ago counts for nothing
  const k=e.target.closest('[data-in]')?.dataset.in;if(!k||Date.now()-askedAt<PRESS)return;if(k==='ok'||k==='call'){heardNews();if(k==='call')pickCall(true);return}
  if(k==='one'){byOne=true;return letIn()}
  let ids=[];try{ids=JSON.parse($('letin').dataset.all)}catch{}if(!Array.isArray(ids)||!ids.length)return;if(ws?.readyState!==1)return U?.say('No connection just now. Try again in a moment');
  // The service takes forty in one message
  for(let i=0;i<ids.length;i+=40)ws.send(JSON.stringify({newcomers:{[k]:ids.slice(i,i+40)}}));fresh_=fresh_.filter(x=>!ids.includes(x.id));if(k==='no')byOne=false;letIn();
};
addEventListener('focusout',()=>setTimeout(letIn,400));
// Whether the controls of the one whose turn it is are open on some page
let held=false;
// What players have reported, as the service tells whoever runs the quiz, and how much of it is new: the controls note on this device what has been looked at there
let reported_=[];const newly=()=>{if(!reported_.length||!as||TV||preview)return 0;let l=[];try{l=JSON.parse(localStorage.getItem('quiz-reports-'+code)||'[]')}catch{}return reported_.filter(x=>x?.id&&!l.includes(x.id)).length};
addEventListener('storage',e=>{if(e.key==='quiz-reports-'+code)mineBar()});
// A button's words, with how many reports are new beside them and nothing said out loud
const numbered=(e,t,n)=>{face(e,`${esc(t)}${n?`<b class="news" aria-hidden="true">${n}</b>`:''}`);if(n)e.setAttribute('aria-label',`${t}, ${n} reported`);else e.removeAttribute('aria-label')};
function mineBar(){
  // While the quiz runs itself from here its line has what is wanted, and the controls are under More. n: answers to mark
  const row=!$('auto').hidden&&$('ctl').hidden,n=row&&run?.mark||owed_(),auto=row&&!knocks&&!n,q=$('qm'),put=(e,t)=>{if(e.textContent!==t)e.textContent=t},had=q.hidden+q.textContent;$('qm2').hidden=!auto||!as||TV||!!preview;const new_=newly();numbered($('qm2'),'Open the controls',new_);numbered($('tools'),'More',$('qm2').hidden?0:new_);$('minv').hidden=!asksIn()||waitsFor_();if(!frame)bringIn();q.hidden=!as||TV||!!preview||auto;numbered(q,$('ctl').hidden?(as===who&&many&&!hosts()||stalled?'Your turn: open the controls':knocks?knocks===1?'Someone wants to come in':`${knocks} people want to come in`:n?`${n}${row&&innerWidth<700?'':n===1?' answer':' answers'} to mark`:'Controls'):'Back to the quiz',$('ctl').hidden?new_:0);q.classList.toggle('now',$('ctl').hidden&&(as===who&&many&&!hosts()||stalled||knocks>0||n>0||!!as&&!frame));const w=$('wait');if(w&&as)put(w,TV?'Waiting for the quizmaster':'You’re the quizmaster. Press Controls to begin.');if(had!==q.hidden+q.textContent&&joined)chatButton();if(inShow())footer()}
// The controls open and close by themselves as turns change, unless they're open on another screen
function turned(m){
  const was=who;who=m.who;many=m.many;held=!!m.open;mineBar();
  {const s=selfrun;selfrun=+m.self||0;if(!s!==!selfrun)call?.names()}if(!as||!many||!joined||TV||was===who)return autoBar();
  // In a quiz that runs itself, the controls of whoever's turn it is run out of sight on their page
  if(selfrun&&as!=='main'){mine_=selfrun===1&&who===as&&!m.open;return hosting()}
  if(hosts())return autoBar();
  if(who===as&&!m.open)controls(true);else if(who!==as&&was===as)controls(false);
}
// The list of reports opens straight away where some are new, unless the button's words are about something else
const looks=()=>{if(!frame_())run=null;placing='reported';controls(true);lists_()};
$('qm').onclick=()=>{const m=$('ctl').hidden&&!$('auto').hidden&&!knocks&&run?.mark;if($('ctl').hidden&&newly()&&/^Controls/.test($('qm').textContent))return looks();controls($('ctl').hidden);if(m)tellFrame({do:'mark'})};$('qm2').onclick=()=>{menu(false);newly()?looks():controls(true)};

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
let srT,srL=[];function tellSr(t){if(!t)return;clearTimeout(srT);srL.push(t);$('said').textContent='';srT=setTimeout(()=>{$('said').textContent=srL.map(t=>t.replace(/\.$/,'')).join('. ');srL=[]},60)}
// A new screen in words: the question, its answer and how this team did, or the heading
function announce(f){
  if(!joined||preview||backs.isOpen()||$('play')?.classList.contains('unfolds'))return;const end=t=>String(t||'').trim();
  if(f.k==='q'&&f.ans){const crowd=/^(draw|line|likely|poll|rather|knows|fib|show|hunt|dare|share)$/.test(f.y||'')||f.y==='free'&&!f.r?.a,shown=end($('root').querySelector('.kpart')?.innerText).replace(/\s*\n\s*/g,', ').slice(0,300),a=crowd?'':end(f.ans.a)||shown,m=end($('root').querySelector('.mine')?.innerText).replace(/\s*\n\s*/g,', ');return tellSr([a?`The answer: ${a.replace(/\.$/,'')}`:shown,m].filter(Boolean).join('. '))}
  if(f.k==='q')return tellSr(`${f.eg?end(f.eg):`Question ${+f.i+1}`}: ${end(f.t)}${f.m?` (with a ${f.m.k==='pic'?'picture':f.m.k==='sound'?'sound':'clip'})`:''}`);
  if(['intro','win','hal'].includes(f.k))return;tellSr([...$('root').querySelectorAll('h1,h2')].slice(0,2).map(e=>end(e.textContent)).filter(Boolean).join(': '));
}
// An answer that comes up a piece at a time is said as it does, and this team hears how it did once it is all there
document.addEventListener('quiz-unfold',e=>{const {what,live,t}=e.detail;if(what==='end'){yours();sheet();if(frame)announce(frame)}else if(live&&joined&&!preview)tellSr(what==='votes'?'The votes are in':what==='wait'?'And the truth is':t||'')});
// Another part of the question that is on the screen
let partOf='';function announcePart(f){
  const now=[f.rid,f.i,f.phase||'',f.stage||''].join('/'),was=partOf;partOf=now;if(now===was||!joined||preview||backs.isOpen()||f.ans)return;const [r,i,p,s]=was.split('/');if(r!==String(f.rid)||i!==String(f.i))return;
  if((f.phase||'')!==p)return tellSr(f.phase==='vote'?'Now choose one of the answers':f.phase==='show'?'Everyone’s answers are up':'');
  if(String(f.stage||'')!==s)setTimeout(()=>{const c=document.querySelector('.y-latest'),n=document.querySelector('.y-than');tellSr(c?`Clue ${f.stage}: ${(c.querySelector('span')||c).textContent}`:n?[...n.children].map(e=>e.textContent.trim()).join(', '):f.y==='letters'?'More letters are showing':'More of the question is showing')});
}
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
  if(!end){if(timing&&!$('clock').hidden&&!frame?.paused){$('clock').hidden=true;document.body.classList.remove('ticking')}return}
  if(timing?.raw!==end){
    if(!fresh&&(!timing||Date.now()>timing.end)){const d=end-Date.now()-len*1000-(+t.early||0);QZ.skew=skew=Math.abs(d)>2000?d:0}
    timing={raw:end,end:end-skew,len,said:0};shownS=-1;
  }
  timing.len=len;countdown();
}
function countdown(){
  if(!timing||!frame?.timer||frame.paused)return;const left=timing.end-Date.now(),s=Math.max(0,Math.min(timing.len,Math.ceil(left/1000))),c=$('clock');
  // It comes up when it begins, after the time to read the question
  const old=left<-60000||left>timing.len*1000+300||['intro','win','hal'].includes(frame.k);if(c.hidden!==old){c.hidden=old;document.body.classList.toggle('ticking',!old);shareOut()}if(old||s===shownS)return;
  const was=shownS;shownS=s;c.querySelector('b').textContent=s?`${s>59?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s}`:'Time’s up';c.classList.toggle('last',s<=5);c.classList.toggle('done',!s);
  c.querySelector('i').style.transform=`scaleX(${Math.min(1,s/timing.len)})`;
  if(was<0)tellSr(s?`${s} seconds to answer`:'');else if(s===10)tellSr('10 seconds left');
  if(was>s&&s>0&&s<=5)QZ.fx?.('tick');
  if(was>0&&!s){QZ.fx?.('gong');tellSr('Time’s up')}
  nudge();if(!$('chat').hidden)chatTop();
}
setInterval(countdown,200);
// The words on the line of the countdown: who has paused the quiz, or who everybody else is waiting for, with a way to go on without them
let was_p=null;
function halted(f){if(as)autoBar();
  const c=$('clock'),p=f.paused;c.classList.toggle('halt',!!p);
  if(p){c.hidden=false;c.querySelector('b').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z"/></svg>';shownS=-1;if(!was_p)QZ.fx?.('swap')}
  else if(was_p){if(!f.timer)c.hidden=true;U?.say('The quiz goes on');tellSr('The quiz goes on');paused_=false}was_p=p||null;slowly();
}
// Whether anybody can still answer the question on the screen, or vote or stake something on it. Where its answer is about to be told, a blank keeps nobody waiting
const stillAsked=f=>f?.k!=='q'||!!f.act||(f.open||[]).some(o=>o.id.replace(/^[vs]-/,'')===f.rid&&+f.i<o.k&&(o.only==null||+o.only===+f.i));
function slowly(){
  const p=frame?.paused,l=!p&&waits_?.l?.length&&!waitedFor()&&stillAsked(frame)?waits_.l.map(id=>teams.find(t=>t.id===id)?.n).filter(Boolean):[],w=$('word'),b=$('goon'),mine_=p&&paused_;
  const t=p?p.alone?'Paused while nobody was here':mine_?'You’ve paused the quiz':p.n?`${p.n} has paused the quiz`:'The quiz is paused':l.length?waits_.s?.length?`Waiting for ${QZ.typed.some(l)}`:`${QZ.typed.some(l)} ${l.length>1?'are':'is'} still ${QZ.kindOf(frame).group==='Answer'?'writing':'answering'}`:'';if(w.textContent!==t)w.textContent=t;w.hidden=!t;$('clock').classList.toggle('slow',!!l.length);
  const may=steers_();$('clock').classList.toggle('may',may);b.hidden=!may&&!(l.length&&waits_.go&&me&&!as);if(!l.length)went=false;b.disabled=went;b.textContent=may?'Carry on':went?'Asked':'Go on';const by=!!l.length&&$('clock').hidden&&!document.body.classList.contains('ctl');if(by&&said_!==t)U?.say(t);else if(!by&&said_&&$('u-say')?.textContent===said_)$('u-say').hidden=true;said_=by?t:'';
}
let went=false,said_='',paused_=false;
$('goon').onclick=()=>{if(steers_())return steered('pause');if(ws?.readyState!==1)return;went=true;ws.send('{"onward":1}');slowly()};
// While time is running, says quietly which questions this team hasn't answered
function nudge(){
  const n=$('nudge'),vote=frame?.phase==='vote',o=able()&&!(vote&&knows(frame.rid,frame.i))&&timing&&!$('clock').hidden&&frame?.rid&&!frame.ans&&!(frame.act?.team===me.id)&&!guessesNow(frame.rid,frame.i)?open((vote?'v-':'')+frame.rid):null,s=shownS;
  const l=o?Array.from({length:o.k},(_,i)=>i).filter(i=>can(o.id,i)&&takes(kindAt(o.id,i))&&!hersQ(o.id,i)):[],gap=l.filter(i=>!filled(my[o.id]?.[i])),safe=!!l.length&&!gap.length&&l.every(i=>!half[o.id+'/'+i]&&kept[o.id+'/'+i]===my[o.id]?.[i]);
  n.hidden=!o||safe&&l.length<2||!(safe||gap.length&&s<=Math.max(10,timing.len/2));if(n.hidden)return;
  n.disabled=safe;n.dataset.r=o.id;n.dataset.q=gap.includes(frame.i)?frame.i:gap[0]??'';
  n.textContent=vote?(safe?'Your vote is in':'No vote yet'):safe?(l.length>1?'Your answers are in':'Your answer is in'):gap.length===1?frame.k==='q'&&gap[0]===frame.i?'No answer yet':`No answer to ${gap[0]+1}`:gap.length<4?`No answers to ${gap.slice(0,-1).map(i=>i+1).join(', ')} and ${gap[gap.length-1]+1}`:`${gap.length} without an answer`;
}
$('nudge').onclick=()=>toBox($('nudge').dataset.r,$('nudge').dataset.q);
// To where this question is answered: the cursor in its box, or its choices in sight
function toBox(r,q){
  const find=b=>[...$(b).querySelectorAll('input[data-r],.choose,.yin')].find(e=>e.dataset.r===r&&e.dataset.q===q);let e=find('sheet')||find('root');
  if(!e){backs.open(r,q);e=find('ms')}
  e?.scrollIntoView({block:'center'});(e?.matches('.choose,.yin')?[...e.querySelectorAll('button,input,textarea,[tabindex]')].find(b=>!b.disabled&&b.offsetParent):e)?.focus();
}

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
  ears('team',!me?'Team talk: each team is talking among themselves':alone?'Only the quizmaster can hear you':!s.has?`Team talk: you hear only ${me.n}`:!s.mic||s.held?'Team talk. Your microphone is off':'Only your team can hear you');
}
// Marks the pictures of this team while only they can be heard
function mates(){const s=theCall();if(!s)return;for(const f of $('faces').children){const p=s.people.find(p=>p.id===f.dataset.id);f.classList.toggle('mate',!!p&&(p.id===s.id||p.host||(me?inTeam(p,me):!TV&&!p.t)))}}

// Typed messages, to this team or to everyone
// One bar under the answers says who else is in this team and what has just been written, and one panel behind it has two sides, the team's and everyone's
// side: the one that is up, 'team' or 'all'. unseen: the messages of each side that nobody here has seen. lately_: what the bar says of something new, {m} a message or {t} the words for a change. mates_: the others in this team who are here, as the service says it: {l: names, none: how many have given none}. wroteFor and wroteTo: the team that was meant when the first letter was typed, and whether it was for them or for everyone. spots: when a question came up, and its number
let chats=[],side='all',unseen={team:[],all:[]},lineId=null,lately_=null,mates_=null,folk_=[],wroteFor='',wroteTo='',askedTo=0,barFor={k:'',on:false},spots=[],gave={k:'',on:false};
// noChat: whoever runs the quiz has turned messages off for everybody while it is on
let noChat=false;
const chatOn=()=>joined&&!preview&&!!frame&&frame.chat!==false&&(!noChat||as==='main'),maySay=()=>chatOn()&&!noChat&&!TV&&(!!me||!!person());
// Whoever made the quiz and plays in it can turn messages off and on for everybody
function hushing(){const b=$('hush');b.hidden=as!=='main'||!chatOn();b.textContent=noChat?'Messages are off. Turn them on':'Turn messages off for everybody'}
$('hush').onclick=()=>{if(ws?.readyState===1)ws.send(JSON.stringify({hush:!noChat}))};
// What this phone's part in a room is, once the greeting for somebody who has come in late has gone
function roomSays(t,b,go){if($('hello'))return void setTimeout(()=>roomSays(t,b,go),500);U?.say(t,b,go,$('sheet').hidden);tellSr(t)}
// Whether this device answers for a team of a quiz in teams, which is when there is a My team
const teamed_=()=>joined&&!preview&&!F&&!only&&!!me&&!people_()&&!!sort().phones;
// The others in this team who are here. A service from before doesn't say it, and then they are among the people it names
function mateList(){
  if(!me)return{l:[],none:0};if(mates_)return mates_;const own=person().toLowerCase(),l=folk_.filter(x=>x?.team===me.id),i=l.findIndex(x=>String(x.n||'').toLowerCase()===own);l.splice(i<0?0:i,1);
  return{l:l.map(x=>String(x.n||'')).filter(Boolean),none:l.filter(x=>!x.n).length};
}
// Their names in words, no more than this many of them. you: this person comes last
function namesOf(most,you){const o=mateList(),all=o.l.length+o.none,l=o.l.slice(0,all>most+1||o.none?most:most+1),rest=all-l.length;return QZ.typed.some([...l.map(n=>esc(P?P.named(n):n)),...(rest?[l.length?`${rest} more`:rest===1?'Somebody':`${rest} others`]:[]),...(you?['you']:[])])}
// In another team nothing of the last one's is new, or said to be
function otherTeam(){mates_=null;unseen.team=[];if(lately_?.m?.to!=='all')lately_=null}
const showing_=()=>['intro','hal'].includes(frame?.k)||frame?.k==='win'&&!ended_;
// The bar is there while two or more devices are in the team, but not over a show. For a team on one phone it is there only where there is nothing to answer. While something can be answered it neither comes nor goes by itself, as everything over it would move: somebody whose phone wakes is in it from the next screen, or from their first message
function barOn(){
  if(!teamed_()||showing_())return false;if($('sheet').hidden&&!['q','all'].includes(frame?.k)){barFor.k='';return true}
  const o=mateList(),two=o.l.length+o.none>0,k=[me.id,frame?.rid,frame?.i,frame?.k,!!frame?.ans].join();if(!mates_)return two;if(barFor.k!==k)barFor={k,on:two};return barFor.on;
}
// Nothing gets smaller for it: with a question that has a picture, a clip or a drawing of its own, with a list of a whole round on a wide screen, whose words are made to fit, and wherever more would have to be scrolled for than without it, the bar gives way to its button at the foot, until something else is on the screen
function givesWay(){
  const R=$('root'),q=R.querySelector('.q'),c=document.body.classList,k=[frame?.rid,frame?.i,frame?.k,!!frame?.ans,innerWidth,innerHeight,$('sheet').hidden,c.contains('gal'),$('faces').children.length,!!$('hold')&&TV&&!!$('scb').offsetWidth,c.contains('wanted'),c.contains('invite')].join();if(k===gave.k||c.contains('kb')||c.contains('ctl'))return gave.on;
  gave={k,on:!!q?.matches('.pic,.bonus,.kind')||c.contains('kinded')||c.contains('draws')||!!R.querySelector('.recap')&&(TV||innerWidth>=700&&innerWidth>innerHeight)};if(gave.on||$('hold')&&!TV)return gave.on;
  // In a call it is looked at a moment later, when the pictures have their places
  if(c.contains('cams')){barFits();return false}
  $('line').hidden=false;return gave.on=noRoom();
}
// Whether something has to be scrolled for with the bar there, read from how the screen stands. The bar isn't put away and back to compare: each time the pictures of a call would be laid out at two sizes in one go, and Safari's engine can fall over it. Where there would be too little room without the bar as well, it gives way too
function noRoom(){
  const R=$('root');if($('hold'))return document.body.scrollHeight>innerHeight+2;if(frame?.k==='board')ladder();const s=$('scores');if(s?.matches('.few,.bare'))return true;
  // A page that can't be scrolled itself isn't asked: what comes in from beyond its edge, with a title or the scores, counts there as if it had to be scrolled for. What a question lacks its own part says
  const m=R.firstElementChild,q=R.querySelector('.q');if(q?.matches('.spill'))return true;
  // Nor are the boxes for a long list, where they have all the height that they may have: the bar takes nothing from them
  const e=$('sheet'),most=getComputedStyle(e).maxHeight,full=/px$/.test(most)&&e.clientHeight>=parseFloat(most)-2;
  // Words that are still sliding in take more room than they will: each is put at its end while this looks, and back again
  const l=(R.getAnimations?.({subtree:true})||[]).filter(a=>isFinite(a.effect?.getComputedTiming().endTime)).map(a=>[a,a.currentTime]);
  try{
    for(const[a]of l)a.currentTime=a.effect.getComputedTiming().endTime;
    // A title says it by its place, and one with rules by what it would scroll
    const T=R.querySelector('.title.ruled');if(T&&T.scrollHeight>T.clientHeight+2)return true;
    const w=R.querySelector('.title>div')?.getBoundingClientRect(),r=R.getBoundingClientRect();if(w&&(w.bottom>r.bottom+2||w.top<r.top-2))return true;
    return[R,/hidden|clip/.test(m&&getComputedStyle(m).overflowY)?null:m,q,full?null:e,$('lead')].reduce((n,e)=>n+(e?Math.max(0,e.scrollHeight-e.clientHeight):0),0)>2;
  }finally{for(const[a,at]of l)a.currentTime=at}
}
// Looked at again when the screen itself or the pictures of a call have changed their size, as they find their places a little later than the words. A bar that has given way isn't brought back by it
// Never while the sizes are being told, only once they have stood still, once for each size on each screen, and twelve times for a screen at the most: so a size that goes to and fro can't keep it busy
let fitT=0,fitFor='',fitSeen=new Set();
function barFits(){clearTimeout(fitT);fitT=setTimeout(()=>{
  const c=document.body.classList;if(!joined||!barOn()||c.contains('kb')||c.contains('ctl'))return;const was=gave.on,way=givesWay();if(way!==was)return chatButton();if(way){$('line').hidden=true;return}
  const R=$('root'),f=$('faces'),on=[frame?.rid,frame?.i,frame?.k,!!frame?.ans,c.contains('wanted')].join(),size=[R.clientWidth,R.clientHeight,f.offsetWidth,f.offsetHeight,$('strip').offsetHeight].join();
  // A size without room isn't kept: when the bar has come back meanwhile, it is looked at again
  if(on!==fitFor){fitFor=on;fitSeen=new Set()}if(fitSeen.has(size)||fitSeen.size>11)return;fitSeen.add(size);if(noRoom()){fitSeen.delete(size);gave.on=true;chatButton()}
},120)}
function teamBar(){
  const b=$('line'),on=barOn();document.body.classList.toggle('myteam',on);if(!on){if(b.matches('.bar')){b.className='';b.hidden=true}return false}
  const n=unseen.team.length,m=lately_?.m,o=mateList(),kb=document.body.classList.contains('kb'),fresh_=m?.to==='team'||!m&&!lately_&&n>0;
  const h=m?`<b>${m.to==='team'?whoSays(m):`${whoSays(m)} to everyone`}</b><span>${esc(m.t)}</span>${m.to==='team'&&n>1?`<em>${n>9?'9+':n}</em>`:''}`:lately_?`<span>${lately_.t}</span>`:n?`<b>My team</b><span>${n} new</span>`:`<b>My team</b><span>${o.l.length+o.none?namesOf(2):barFor.k?'Just this phone now':'Just this phone so far'}</span>`;
  b.className='bar'+(fresh_?' new':'')+(m||lately_||n?'':' rest');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}b.setAttribute('aria-expanded',!$('chat').hidden);b.setAttribute('aria-controls','chat');
  const way=givesWay();b.hidden=way||!$('ctl').hidden;if(kb!==teamBar.kb||teamBar.n!==n){teamBar.kb=kb;teamBar.n=n;guide()}return!way;
}
// The newest message of the team's that hasn't been seen, for the line over the answers while the keyboard hides the bar
const tellNow=()=>{const m=document.body.classList.contains('kb')&&$('chat').hidden&&teamed_()&&chats.find(c=>c.id===unseen.team[unseen.team.length-1]);return m?`<b>${whoSays(m)}</b> ${esc(m.t)}`:''};
function chatButton(){
  hushing();const bar=teamBar(),mine=barOn(),on=!bar&&(maySay()||mine||chatOn()&&!TV&&(chats.length>0||as==='main')),tight=$('strip').classList.contains('tight'),unread=unseen.team.length+unseen.all.length,name=mine?'My team':'Messages';if(!chatOn()){if(!mine)chatShow(false);if(!mine)$('line').hidden=true}
  face($('say'),ICON('<path d="M4 5h16v11H11l-5 4v-4H4z"/>')+(tight&&!mine?'':`<span>${name}</span>`)+(unread?`<em>${unread>9?'9+':unread}</em>`:''));$('say').classList.toggle('new',mine&&unseen.team.length>0);$('say').setAttribute('aria-label',unread?`${name}, ${unread} new`:name);$('say2').textContent=unread?`${name}, ${unread} new`:name;oneLine(on);if(!$('chat').hidden)chatTop();
}
// Somebody else in the team has put another answer in the place of one that was in. It is said in the bar until something else is there, or for twelve seconds. It isn't new or counted, and it never covers a message that nobody has read. In a list of questions its number says which
function changedBy(a){
  if(!barOn()||/^([fvs]-|joker$)/.test(a.r)||!open(a.r))return;const w=kindAt(a.r,+a.q)?.seen?'':String(textOf(a.r,+a.q)||''),who=a.by?P?P.named(a.by):a.by:'Somebody',it=frame?.k==='q'&&frame.rid===a.r&&+frame.i===+a.q?'it':/^b-/.test(a.r)?'the bonus':`question ${+a.q+1}`,to=w&&!/[,;\n]/.test(w)?` to ${w.length>40?w.slice(0,38)+'…':w}`:'',t=`${who} changed ${it}${to}`;
  tellSr(t);if(unseen.team.length||lately_?.m)return;if(gave.on||$('pad')){passing=t;U?.say(t);return}
  const s=lately_={t:`<b>${esc(who)}</b> changed ${esc(it)}${esc(to)}`};chatButton();setTimeout(()=>{if(lately_===s){lately_=null;chatButton()}},12000);
}
// Where the buttons don't fit in one line, React loses its word, How do I…? and Messages go into More, the microphone loses its word, the camera and Messages with something new go into More, Quiet loses its word, and Look back and then My answers, with nothing to finish, go into More last. The button for one's team, where its bar has given way, goes there after all the others. say: whether Messages is wanted. Measured again only when something about the line has changed, and never while the line is out of sight
let line_={k:''};
function oneLine(say){
  const s=$('strip'),c=s.classList,tight=c.contains('tight'),put=(b,hide)=>{if($(b).hidden!==hide)$(b).hidden=hide},lay=o=>{c.toggle('least',o.least);c.toggle('mute',!!o.mute);c.toggle('wordless',!!o.wordless);c.toggle('nocam',!!o.nocam);c.toggle('nolook',!!o.nolook);c.toggle('nomine',!!o.nomine);if(o.nomine)put('mya2',false);put('cam2',!o.nocam||$('cam').hidden);put('cb2',!o.nolook||$('cb').hidden);c.toggle('noreact',!!o.noreact);put('react2',!o.noreact||$('react').hidden);put('hb',!o.hb);put('hb2',o.hb);put('say',!(say&&o.say));put('say2',!say||o.say)};
  c.toggle('both',!$('cb').hidden&&!$('qm').hidden);if(document.body.classList.contains('staged')||tight&&document.body.classList.contains('asked')&&!($('auto').hidden&&$('qm').hidden)||!s.hidden&&!s.clientWidth)return;
  const unread=unseen.team.length+unseen.all.length,k=JSON.stringify([s.hidden,s.clientWidth,tight,say,unread,document.fonts?.status,$('auto').hidden,[...s.children].map(b=>['hb','say','auto','letin'].includes(b.id)?0:b.hidden?1:[b.className,b.textContent])]);if(k===line_.k)return lay(line_);
  const o=line_={k,least:tight&&(s.clientWidth||innerWidth)<388,hb:true,say:true};lay(o);if(!tight||s.hidden)return;
  const own=$('auto').hidden?['cb','qm','auto','letin']:['auto','letin'],over=()=>{const l=[...s.children].filter(b=>b.offsetWidth&&!own.includes(b.id));return s.scrollWidth>s.clientWidth+1||l.some(b=>Math.abs(b.offsetTop-l[0].offsetTop)>9)},then=(d,on=true)=>{if(on&&over()){Object.assign(o,d);lay(o)}};
  const mine=barOn();then({least:true});then({hb:false});then({say:false},say&&!unread&&!mine);then({noreact:true},say&&mine&&!$('react').hidden);then({wordless:true},!$('mic').hidden&&!$('mic').dataset.room);then({nocam:true},!$('cam').hidden);then({say:false},say&&o.say&&!mine);then({mute:true},!$('quiet').hidden);then({nolook:true},!$('cb').hidden&&!own.includes('cb'));then({nomine:true},(mine||!$('auto').hidden)&&!$('mya').hidden&&!$('mya').classList.contains('owe'));then({nomine:true},say&&mine&&!$('mya').hidden);
}
// Who wrote a message. Somebody who has given no name is called that, and never by their team's
const whoSays=m=>m.mine?'You':m.nameless&&m.to==='team'?'Somebody':esc((P?P.named(m.n):m.n)||'Somebody'),line=m=>`<b>${whoSays(m)}</b> ${esc(m.t)}`,sideOf=m=>m.to==='team'?'team':'all';
const kept_=c=>({id:String(c.id??''),n:String(c.n||'').slice(0,40),t:c.t.slice(0,300),to:c.to,at:c.at,team:c.to==='team'?c.team||me?.id:undefined,...(c.nameless?{nameless:1}:{})});
// What another team than the one this device is in now has said isn't shown on it
const ours_=c=>c.to!=='team'||!!me&&c.team===me.id;
function hearChat(m){
  if(!m||typeof m.t!=='string'||frame?.chat===false||noChat)return;m=kept_(m);if(!ours_(m))return;
  // A person's own message comes back with its number
  const own=chats.find(c=>c.mine&&!c.id&&!c.no&&c.t===m.t&&c.to===m.to);if(own){own.id=m.id;return}
  if(m.id&&chats.some(c=>c.id===m.id))return;
  chats=[...chats,m].slice(-100);if($('cn').textContent.startsWith('Sent.'))$('cn').textContent='';const s=sideOf(m);if(s==='team')barFor.on=true;
  if($('chat').hidden||side!==s){
    unseen[s].push(m.id);if(s==='team'||lately_?.m?.to!=='team')lately_={m};lineId=m;
    if(!barOn()){$('line').innerHTML=line(m);$('line').hidden=!$('ctl').hidden||showing_()}else if((gave.on||$('pad'))&&s==='team'&&$('chat').hidden){passing=`${(P?P.named(m.n):m.n)&&!m.nameless?(P?P.named(m.n):m.n):'Somebody'}: ${m.t.length>90?m.t.slice(0,88)+'…':m.t}`;U?.say(passing)}
    tellSr(says(m));
  }
  chatList();chatButton();
}
// Messages from before this page was opened
function earlier(l){if(!chatOn())return;const old=l.filter(c=>c&&typeof c.t==='string'&&!chats.some(x=>x.id===String(c.id))).map(kept_).filter(ours_);if(!old.length)return;chats=[...old,...chats].sort((a,b)=>(a.at||Infinity)-(b.at||Infinity)).slice(-100);chatList();chatButton()}
// A message that has gone isn't left in the line that is read out
const unheard=m=>{const t=says(m);srL=srL.filter(x=>x!==t);if($('said').textContent.includes(t.replace(/\.$/,'')))$('said').textContent=''},says=m=>`${m.nameless?'Somebody':m.n||'Someone'}${barOn()&&m.to==='team'?', in your team,':''} says ${m.t}`;
function unsay(id){id=String(id);const c=chats.find(c=>c.id===id);if(!c)return;unheard(c);chats=chats.filter(c=>c.id!==id);for(const s in unseen)unseen[s]=unseen[s].filter(x=>x!==id);if(lately_?.m?.id===id)lately_=null;if(lineId?.id===id&&!barOn())$('line').hidden=true;chatList();chatButton()}
// Of the side that is up, with a thin line where the quiz went on to another question between two messages
function chatList(){
  const l=$('chat').querySelector('ol'),low=l.scrollHeight-l.scrollTop-l.clientHeight<60;let was=null;
  // A television is sent none of a team's messages while somebody else could read them in the same room, and it isn't told that
  l.innerHTML=chats.filter(m=>!P?.is('chat',m.id)&&ours_(m)&&sideOf(m)===side).map(m=>{const s=was&&m.at&&spots.findLast?.(s=>s.at>was&&s.at<=m.at);was=m.at||was;return`${s?`<li class="spot">${esc(s.t)}</li>`:''}<li class="${m.mine?'mine_':''} ${m.to==='team'?'team':''}"><span>${line(m)}</span>${m.no?'<em>Not sent</em>':''}${P&&!TV&&!m.mine&&m.id?`<button type="button" data-rep="${esc(m.id)}" aria-label="Report this message from ${m.nameless&&m.to==='team'?'somebody':esc(m.n||'somebody')}">Report</button>`:''}</li>`}).join('')||(TV&&side==='team'?mateList().l.length+mateList().none?'<li class="none">Your team’s messages are on your phones.</li>':'':'<li class="none">No messages yet</li>');l.hidden=!chatOn();if(low)l.scrollTop=1e6;
}
// Whether something can be answered now: the panel opens on the team's side then, whichever way somebody came
const asking_=()=>(frame?.open||[]).some(o=>!/^(f-|joker$)/.test(o.id));
// The box that somebody was typing in when they pressed a message over the keyboard, to go back to
let cameFrom=null,passing='';document.addEventListener('pointerdown',e=>{const a=document.activeElement;cameFrom=e.target.closest?.('#tmsg')&&a?.matches?.('input[data-r]')?[a.dataset.r,a.dataset.q]:e.target.closest?.('#chat,#tmsg')?cameFrom:null},true);
function chatShow(on){
  const c=$('chat');if(c.hidden===!on)return;
  if(on){
    // Alone in the team, and with nothing said in it, there is nobody there to ask
    const o=mateList(),alone=!o.l.length&&!o.none&&!chats.some(c=>c.to==='team');side=teamed_()&&!alone&&(asking_()||lately_?.m?.to!=='all'||talkTeam)?'team':'all';if(!$('ct').value){wroteFor=me?.id||'';wroteTo=side}
    if(passing&&$('u-say')?.textContent===passing)$('u-say').hidden=true;c.hidden=false;document.body.classList.toggle('talks',true);sawSide();$('cn').textContent='';chatTop();chatList();c.querySelector('ol').scrollTop=1e6;
    if(!c.querySelector('form').hidden)$('ct').focus();else $('cx').focus();
  }else{
    // Safari gives a button that is pressed no cursor, and takes it from the box: so whoever came from an answer goes back to it wherever the cursor is
    const had=c.contains(document.activeElement);c.hidden=true;document.body.classList.remove('talks');const b=cameFrom&&!TV&&document.querySelector(`:is(#sheet,#root) input[data-r="${CSS.escape(cameFrom[0])}"][data-q="${cameFrom[1]}"]`);cameFrom=null;
    if(b?.offsetParent&&!b.disabled)b.focus();else if(had||usesKeys)($('line').matches('.bar:not([hidden])')?$('line'):$('say')).focus();
  }
  for(const i of['say','line'])$(i).setAttribute('aria-expanded',on);chatButton();
}
function sawSide(){unseen[side]=[];if(!lately_?.m||sideOf(lately_.m)===side)lately_=null;if(!barOn())$('line').hidden=true}
// What stands over the messages: the two sides, the question with this team's answer, and who is in the team
function chatTop(){
  const two=teamed_()||side==='team',c=$('chat'),b=$('cto'),put=(e,h)=>{if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}e.hidden=!h},n={team:unseen.team.length,all:unseen.all.length};
  b.hidden=!two;c.querySelector('h2').hidden=two;b.querySelectorAll('button').forEach(x=>{const s=x.dataset.to;x.setAttribute('aria-pressed',s===side);const h=`${s==='team'?'My team':'Everyone'}${n[s]&&s!==side?`<em>${n[s]>9?'9+':n[s]}</em>`:''}`;if(x.dataset.h!==h){x.dataset.h=h;x.innerHTML=h}});b.querySelector('[data-to=all]').hidden=two&&!chatOn();
  c.setAttribute('aria-label',two?'My team':'Messages');const ct=$('ct');ct.placeholder=side==='team'?'Message your team':'Message everyone';ct.setAttribute('aria-label',ct.placeholder);$('csend').textContent=side==='team'||!two?'Send':'Send to everyone';c.querySelector('form').hidden=!maySay();
  put($('cq'),two?nowAsked():'');askedFits();
  // Whoever has given no name can do so here, also with the keyboard up, as the cursor is in the box at once
  const naming=$('cnames').querySelector('input'),add=teamed_()&&maySay()&&!person();$('cnames').classList.toggle('add',add);if(!naming||!add)put($('cnames'),two&&side==='team'?`<span>${mateList().l.length+mateList().none?namesOf(6,true):'Just this phone so far'}</span>${add?'<button type="button" data-nm>Add your name</button>':''}`:'');
}
// The seconds that are left, as the clock has them, and null without one
const secondsLeft=()=>timing&&frame?.timer&&!frame.paused&&!$('clock').hidden?shownS:null;
// The question has two lines there. One that is longer loses words from its middle, as the last ones say what is asked
function askedFits(){
  const e=$('cq').querySelector('span'),c=$('cq').querySelector('em'),s=secondsLeft();if(c){c.hidden=!s;c.textContent=s>59?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:s||''}if(!e)return;
  const t=askedAt_.t,k=e.clientWidth+t;if(e.k===k)return;e.k=k;e.textContent=t;const l=t.split(/\s+/),over=()=>e.scrollHeight>e.clientHeight+3;
  for(let n=l.length-1;n>3&&over();n--){const end=Math.ceil(n/2);e.textContent=`${l.slice(0,n-end).join(' ')} … ${l.slice(-end).join(' ')}`}
}
// The question on the screen that can be answered, and what this team has said to it, in one line. Without an answer it has a button that goes to where it's given, as a message to the team is no answer. In a list, the one that is being written, or the first without an answer
let askedAt_={};
function nowAsked(){
  const f=frame||{},r=f.rid,list=['title','all'].includes(f.k),o=r?open(r):null;if(!me||!able()||!r||f.ans||f.eg||!(f.k==='q'||list)||!o)return'';
  const l=Array.from({length:o.k},(_,i)=>i).filter(i=>can(r,i)&&(!list||takes(kindAt(r,i))));let q=list?pen&&pen.startsWith(r+'/')?+pen.split('/')[1]:l.find(i=>!(my[r]?.[i]||'').trim())??l[l.length-1]:+f.i;if(q===undefined||!l.includes(q))return'';
  const v=(my[r]?.[q]||'').trim(),t=list?texts[r]?.[q]||'':f.t||'',a=v?kindAt(r,q)?.seen?'':esc(textOf(r,q)):'';
  askedAt_={r,q,t,v:v&&!half[r+'/'+q]};
  return`<b>${/^b-/.test(r)?'Bonus':t?q+1:`Question ${q+1}`}</b>${t?`<span>${esc(t)}</span>`:''}${v?a?`<strong>${a}</strong>`:'':secondsLeft()===0?'<strong class="none">Time’s up</strong>':'<em hidden></em><strong class="go">Answer it</strong>'}${v&&!half[r+'/'+q]?'<i>In</i>':''}`;
}
$('cx').onclick=()=>chatShow(false);$('cq').onclick=()=>{const{r,q,v}=askedAt_,go=!v&&secondsLeft()!==0;chatShow(false);if(go)toBox(r,String(q))};
$('cto').onclick=e=>{const b=e.target.closest('[data-to]');if(!b)return;side=b.dataset.to==='team'?'team':'all';if(!$('ct').value)wroteTo=side;sawSide();$('cn').textContent='';chatTop();chatList();$('chat').querySelector('ol').scrollTop=1e6;chatButton();if(!$('chat').querySelector('form').hidden)$('ct').focus()};
$('cnames').onclick=e=>{if(!e.target.closest('[data-nm]'))return;const d=$('cnames');d.dataset.h='-';d.innerHTML='<form><label for="cnm">Your name</label><input id="cnm" maxlength="30" autocomplete="given-name" enterkeyhint="done"><button class="solid">OK</button></form>';$('cnm').focus();d.querySelector('form').onsubmit=x=>{x.preventDefault();const n=$('cnm').value.trim();if(!n)return $('cnm').focus();store.set('quiz-name',n.slice(0,30));d.innerHTML='';sendName();if(call?.state.on)call.rename(callName());meet();chatTop();$('ct').focus()}};
$('ct').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault()});
$('ct').addEventListener('input',()=>{if($('ct').value.length<2){wroteFor=me?.id||'';wroteTo=side}});
// The keyboard stays up for the next message: Send doesn't take the cursor out of the box
$('csend').onmousedown=e=>{if(document.activeElement===$('ct'))e.preventDefault()};
$('say').onclick=$('line').onclick=()=>chatShow($('chat').hidden);
$('chat').querySelector('#cf_').onsubmit=e=>{
  e.preventDefault();const t=$('ct').value.trim(),note=$('cn'),to=side==='team'?'team':'all';if(Date.now()-askedTo<700)return;note.textContent='';if(!t)return;
  // What was written for one team never goes to another, and never to everyone, without a second press. One that comes with the first, or from a key that is held down, isn't it
  if(to==='team'){if(!me){note.textContent='Not sent: you’re not in a team just now.';return}if(wroteFor&&wroteFor!==me.id){wroteFor=me.id;askedTo=Date.now();note.textContent=`Not sent yet: you’re in ${me.n} now. Press Send again to send it to them.`;return}}
  if(to==='all'&&wroteTo==='team'){wroteTo='all';askedTo=Date.now();note.textContent='Not sent yet: you wrote this for your team. Press Send to everyone again if everyone may read it.';return}
  if(ws?.readyState!==1){note.textContent='Not sent: this page is reconnecting. Press Send again in a moment.';return}
  const s=t.replace(/\s+/g,' ').trim().slice(0,300);ws.send(JSON.stringify({chat:{t:s,to,...(to==='team'?{team:me.id}:{})}}));chats=[...chats,{id:'',mine:true,n:'',t:s,to,at:Date.now()+skew,...(to==='team'?{team:me.id}:{})}].slice(-100);$('ct').value='';if(!usesKeys)$('ct').focus();chatList();$('chat').querySelector('ol').scrollTop=1e6;
  if(to==='all'&&(frame?.open||[]).some(o=>!/^([fvs]-|joker$)/.test(o.id)))note.textContent='Sent. If it could be somebody’s answer, the others see it when the question has closed.';
};
// When the screen changes, what was new becomes a number, and what nobody has to read goes
function heard_(){
  lately_=null;if(!barOn())$('line').hidden=true;const f=frame||{},t=f.k==='q'&&!f.ans&&!f.eg?/^b-/.test(f.rid||'')?'Bonus question':`Question ${+f.i+1}`:f.k==='title'&&f.boxes?String(f.h||''):'';
  if(t&&spots[spots.length-1]?.t!==t)spots=[...spots,{at:Date.now()+skew,t}].slice(-60);
}

// Whoever made the quiz can ask people in from here: with the players' code on the page that waits for it to begin, and under More after that
const asksIn=()=>as==='main'&&joined&&!TV&&!preview&&!F&&!!QZ.join,waitsFor_=()=>!frame||frame.k==='hold'&&!frame.back;
function bringIn(){
  const say=$('root').querySelector('#hold .say'),w=$('wait'),after=say?say.querySelector('.sub'):w,on=asksIn()&&waitsFor_()&&!!after;let b=$('root').querySelector('.bring');if(!on)return b?.remove();if(b)return;
  b=document.createElement('div');b.className='bring';b.innerHTML=`<p>Players’ code <b aria-label="${esc(code.split('').join(' '))}">${esc(code)}</b></p><button type="button">Invite people</button>`;b.lastChild.onclick=askIn;after.after(b);
  // “We’ll start when everyone’s here” is for those who wait for somebody else to start
  if(say){if(!frame.when)after.hidden=true;const m=say.closest('main').style;m.marginRight=m.marginRight?'':'.5px'}
}
function askIn(){
  menu(false);let d=$('bring');if(!d){d=document.createElement('dialog');d.id='bring';d.setAttribute('aria-label','Invite people');document.body.append(d);d.addEventListener('close',()=>d.remove())}
  QZ.join.panel(d,{title:frame?.title||U?.title()||'Quiz',when:frame?.when,answers:answers_()?'phones':frame?.aloud?'':'paper',cams:!!sort().cams,theme:frame?.theme,sides:sort().sides},code);
}
$('minv').onclick=askIn;
// Whether there is something here that somebody else made
const reports_=()=>!!P&&joined&&!TV&&!preview&&P.any();
$('mrep').onclick=()=>{menu(false);P.list()};$('chat').querySelector('ol').onclick=e=>{const b=e.target.closest('[data-rep]');if(b)P.ask('chat',b.dataset.rep)};
// The holding page says who is here: everyone on the call, and the teams nobody on it belongs to. So does the page of somebody who is in before there is anything to show
function meet(){
  const say=$('root').querySelector('#hold .say')||!frame&&joined&&!F&&!TV&&!preview&&$('root').querySelector('.u-wait');if(!say)return R?.here();if(F)return F.draw();
  bringIn();
  const s=theCall(),pics=document.body.classList.contains('cams'),people=(s?.people||[]).filter(p=>!p.tv),sides=sort().sides,box=say.closest('main')||say;
  const l=[...(pics?people.filter(p=>!p.cam):people).map(p=>p.n),...(sides==='mix'?[]:teams).filter(t=>t.n.trim()&&!people.some(p=>inTeam(p,t))).map(t=>t.n)],most=innerWidth<700?8:16;
  U?.draw();
  {const h=frame?say.querySelector('h1'):$('wait'),n=people_()?me?.n:person()||me?.n;if(h&&!F&&!frame?.back&&n&&!(TV&&only)){const t=me?.other&&!person()?whose_(`You’re in ${me.n}’s team`):`You’re in, ${n}!`;if(h.textContent!==t)h.textContent=t}}
  const wait=sides==='mix'&&joined&&!me&&!TV,mine=sides==='mix'&&me,h=l.length||wait||mine?`${mine?`<p class="wait">${esc(person()?`${person()}, y`:'Y')}ou’re in ${esc(me.n)}</p>`:''}${wait?`<p class="wait">${esc(person()?`Hello, ${person()}. `:'')}${as==='main'?'You mix the teams, with the button below.':'The quizmaster makes the teams. You’ll see yours here.'}</p>`:''}${l.length?`<h2>${pics?'Also here':sides==='people'||sides==='mix'?'Here so far':'Teams so far'}</h2><ul>${l.slice(0,most).map((n,i)=>`<li><b aria-hidden="true" style="--c:${QZ.theme(frame?.theme).pal[(n.length*7+n.charCodeAt(0))%10].join(';--i:')}">${esc(n.replace(/^the /i,'').slice(0,1).toUpperCase())}</b>${esc(n)}</li>`).join('')}${l.length>most?`<li>and ${l.length-most} more</li>`:''}</ul>`:''}`:'';
  let d=say.querySelector('.meet');if(!h){d?.remove();return}if(!d){d=document.createElement('div');d.className='meet';say.append(d)}
  if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h;const m=box.style;if(frame)m.marginRight=m.marginRight?'':'.5px'}
}

// ---- A name for the person on this device, beside the team's
const sort=()=>frame?{phones:!!frame.phones,cams:!!frame.cams,sides:frame.sides||'teams'}:U?.sort()||{};
// Whether people answer on phones, which is taken as so until it is known
const answers_=()=>sort().phones??true;
const person=()=>String(store.get('quiz-name')||'').trim(),people_=()=>sort().sides==='people',mixed=()=>sort().sides==='mix';
const callName=()=>{const p=people_()?'':person(),t=me?.n||(mixed()?'':pend);return p&&t&&p.toLowerCase()!==t.toLowerCase()?(p+', '+t).length<=40?p+', '+t:p:t||p};
// The place the service gave this device brings it back to the same team
const sendName=now=>{if(!now&&!joined&&!store.get(`quiz-team-${code}`))return;const n=people_()?me?.n||'':person(),place=store.get(`quiz-place-${code}`);if((n||place)&&!only&&ws?.readyState===1)ws.send(JSON.stringify({name:n,...(place?{place}:{}),...(mixed()&&!me&&!store.get(`quiz-team-${code}`)?.watch?{seat:1}:{})}))};
// The moment a team is made: its name, and everyone in it
let sideT=0;
function sided(m){
  const s=m.side;if(!s?.id)return;const same=me?.id===s.id;if(!same)otherTeam();me={id:s.id,n:String(s.n||'')};store.set(`quiz-team-${code}`,me);wants=null;teams=[...teams.filter(t=>t.id!==s.id),{id:s.id,n:me.n}];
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
  $('after').hidden=!last;$('stay').hidden=!last||!(pics||callable()&&!theCall());for(const i of ['own','gohome']){$(i).hidden=!last;if(!TV&&theCall())$(i).target='_blank';else $(i).removeAttribute('target')}
  // A television that only shows goes back to its first page, where the room chooses again
  if(TV&&only)$('own').hidden=true;$('gohome').textContent=TV&&only?'Play something else':'Home';$('stay').textContent=pics?(staying?'Back to the results':'Stay and talk'):'Join the call and talk';c.toggle('stay',staying&&pics);U?.after();F?.after();
}
$('stay').onclick=()=>{if(!document.body.classList.contains('cams')){if(theCall())call.pictures();else pickCall(true);return}staying=!staying;callButtons()};

// ---- Reactions rise from the picture of whoever sent them, or from the edge of the screen
let up=0;
function floatUp({k,n}){
  const r=QZ.REACT?.[k];if(!r||!joined||preview||['intro','hal'].includes(frame?.k)||(frame?.k==='win'&&!ended_)||up>=(TV?6:12)||!$('ctl').hidden)return;
  const p=call?.state.on&&call.state.pics?call.state.people.find(p=>p.n===n):null,f=p&&([...$('faces').children].find(f=>f.dataset.id===p.id)||W?.of(p.id)),b=f?.getBoundingClientRect(),on=b&&b.width>40&&b.height>40&&b.right>0&&b.left<innerWidth;
  const d=document.createElement('div'),z=on?Math.max(34,Math.min(120,b.width*.42)):Math.max(48,Math.min(innerWidth,innerHeight)*.1);d.className=on?'float':'float edge';
  d.innerHTML=r.svg+(!on&&n&&n!=='TV'?`<span>${esc(n)}</span>`:'');
  const x=on?b.left+b.width*(.2+Math.random()*.6)-z/2:innerWidth-z-14-Math.random()*z*.6,y=on?b.bottom-z*1.1:($('strip').hidden?innerHeight:$('strip').getBoundingClientRect().top)-z*1.6;
  d.style.cssText=`left:${x}px;top:${y}px;--z:${z}px;--rise:${on?-Math.max(z*.7,b.height*.55):-innerHeight*.3}px;--lean:${(Math.random()-.5)*30}deg`;
  up++;$('floats').append(d);setTimeout(()=>{d.remove();up--},on?1900:2500);
}
let trayAt='';const onNow=()=>[frame?.k,frame?.rid,frame?.i,!!frame?.ans,frame?.phase].join();
function tray(open){
  if(open)trayAt=onNow();  $('tray').hidden=!open;document.body.classList.toggle('trayed',open);$('react').setAttribute('aria-expanded',open);
  if(open&&!$('tray').firstChild)$('tray').innerHTML=QZ.REACT.slice(0,8).map((r,i)=>`<button data-k="${i}" aria-label="${esc(r.n)}" title="${esc(r.n)}">${r.svg}</button>`).join('');
  if(usesKeys&&!document.body.classList.contains('calm'))(open?$('tray').firstChild:$('react')).focus();if(open)trayIdle();arrange();
}
$('react').onclick=()=>tray($('tray').hidden);
$('tray').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&ws?.readyState===1){ws.send(JSON.stringify({react:+b.dataset.k}));b.classList.remove('sent');b.offsetWidth;b.classList.add('sent');trayIdle()}};
// Reactions close by themselves a while after the last one
let trayT;function trayIdle(){clearTimeout(trayT);trayT=setTimeout(()=>{if($('tray').hidden)return;if($('tray').matches(':hover,:focus-within')&&matchMedia('(hover:hover)').matches)return trayIdle();tray(false)},9000)}
function menu(open){$('mrep').hidden=!reports_();$('menu').hidden=!open;$('tools').setAttribute('aria-expanded',open);if(open)$('menu').querySelector('button:not([hidden])')?.focus();else if(usesKeys)$('tools').focus()}
$('tools').onclick=()=>menu($('menu').hidden);
document.addEventListener('click',e=>{if(!$('menu').hidden&&!e.target.closest('#menu,#tools'))menu(false);else if(e.target.closest('#menu')&&e.target.closest('button'))$('menu').hidden=true});
// Once the winners' names are up, everyone's pictures take the dancers' place, with the buttons under them
let ended_=false;
// While the controls are open the pictures are where they are on every other screen
function partying(){document.body.classList.toggle('party',ended_&&$('ctl').hidden)}
setInterval(()=>{
  if(ended_||!joined||preview||frame?.k!=='win'||!document.querySelector('#show .champ'))return;
  ended_=true;partying();sheet();arrange();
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
  const font=(z,s=1)=>{g.font=`800 ${z*s}px ${fam}, Jost, "Trebuchet MS", sans-serif`},squeeze=(x,z,w,s)=>{font(z,s);while(z>18&&g.measureText(x).width>w)font(z-=2,s);return z};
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
  // A computer has no keyboard on its screen, and its window may be made shorter while the cursor is in a box
  const up=typesNow()&&view_.scale<1.05&&(matchMedia('(hover:hover) and (pointer:fine)').matches?innerHeight:tall())-view_.height>110,c=document.body.classList;
  document.documentElement.style.setProperty('--room',up?view_.height+'px':'100%');if(c.contains('kb')!==up){c.toggle('kb',up);chatButton();if(!up&&scrollY)scrollTo(0,0)}
  if(up){if(scrollY||view_.offsetTop)scrollTo(0,0);if(!document.activeElement.closest('#sheet.one'))document.activeElement.scrollIntoView({block:'center'})}
}
// Safari scrolls the page by itself to show the box, also when it is in sight already, and some versions do so a moment after the keyboard has come, and again when it is put back. A small move hides nothing and is left alone, and a larger one is put back three times at the most for each box, so that the page and the browser don't push each other to and fro
let pushed=0;const still=()=>{if(document.body.classList.contains('kb')&&Math.max(view_.offsetTop,scrollY)>30&&pushed<3){pushed++;scrollTo(0,0)}};
addEventListener('focusin',()=>{pushed=0});
if(view_&&!TV){for(const w of [view_,window]){w.addEventListener('resize',()=>{typingRoom();setTimeout(still,350)});w.addEventListener('scroll',still)}document.addEventListener('focusout',()=>setTimeout(typingRoom,250))}

// ---- Remote control: arrows move between buttons or scroll, OK presses
const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
// On a wide screen the panel with the messages stands beside the quiz, which can be used as well
const beside_=()=>matchMedia('(min-width:701px) and (min-aspect-ratio:1/1)').matches&&!TV&&!$('chat').contains(document.activeElement);
const layer=()=>['byebye','door','sure','tvjoin','join','ask','call','side','hello','sc','cs','ms','howdo','chat','menu'].map($).find(e=>e&&!e.hidden&&!(e.id==='chat'&&beside_()))||document.body;
const choices=()=>[...(QZ.pad?.isOpen()?[...QZ.pad.box().querySelectorAll(document.activeElement?.tagName==='INPUT'?'button,input':'button')]:(($('front')&&!$('front').hidden)?$('front'):$('tpick')&&!$('tpick').hidden?$('tpick'):layer()).querySelectorAll('button,input,a[href],select,textarea,summary,.y-paper'))].filter(b=>!b.disabled&&!b.closest('.h-eg')&&b.id!=='zoom'&&b.type!=='file'&&seen(b));
let usesKeys=TV;
// While there is nothing to do, a television shows only the quiz and the people. The first press after that brings the buttons back, with the highlight where it was
let touched=Date.now(),used=null,lastUp_=0;
// The last leaderboard keeps its buttons for a minute after it has come, or after the last press
const ending=()=>{const on=frame?.k==='board'&&!!frame.last;lastUp_=on?lastUp_||Date.now():0;return on};
const restless=()=>!joined||frame?.k==='hold'||ending()&&Date.now()-Math.max(touched,lastUp_)<60000||backs.count()>0||!only&&!!document.querySelector('.yin,.choose,.af,#buzz,#ready,#f-bar [data-f=next]:not(:disabled)')||!!document.querySelector('#u-after .u-ask')||layer()!==document.body||!$('front').hidden||!$('tpick').hidden||!!QZ.pad?.isOpen()||!!$('spot')?.querySelector('button')||!!document.querySelector('#show .snd')||call?.state.deaf||!$('ask').hidden;
function calm(on){if(document.body.classList.contains('calm')===on)return;document.body.classList.toggle('calm',on);if(on){if(!$('tray').hidden)tray(false);document.activeElement?.blur()}else{const e=ending()&&!used?.closest('#after')?null:used;arrange();if(e?.isConnected&&choices().includes(e)&&!(e.closest('#strip')&&$('sheet').querySelector('.yin,.choose,.af,#ready,#buzz')))e.focus();else choose()}arrange()}
if(TV&&!preview){
  document.addEventListener('focusin',e=>{if(e.target.closest('#strip,#sheet,#root,#faces,#after'))used=e.target});
  // More that somebody has left open goes too, and the highlight starts on what there is to do
  setInterval(()=>{if(!$('menu').hidden&&Date.now()-touched>20000){menu(false);document.activeElement?.blur()}calm(!restless()&&Date.now()-touched>12000)},500);
  addEventListener('keydown',e=>{touched=Date.now();if(!document.body.classList.contains('calm')||e.key==='Escape')return;calm(false);if($('buzz')?.getAttribute('aria-disabled')==='false'&&(e.key==='Enter'||e.keyCode===23))return;e.preventDefault();e.stopImmediatePropagation()},true);
  for(const t of ['pointermove','pointerdown'])addEventListener(t,()=>{touched=Date.now();calm(false)});
}
// Where the highlight starts on each screen: the thing there is to do, before the buttons that are always there
function start_(c){
  const has=s=>c.find(b=>b.matches(s)),body=layer()===document.body;
  if($('front')&&!$('front').hidden)return $('code').value.length===5?has('#cf .big'):has('#tgame');
  if(!$('join').hidden&&!$('tvway').hidden)return has(`[data-w=${!near_&&store.get('quiz-tv-way')==='here'?'here':'phones'}]`);
  if(TV&&!$('join').hidden&&!$('team').hidden)return has(near_?'#tlist button,#tkeys .pad button':'#tkeys .pad button');
  if(body&&frame?.k==='board'&&frame.last&&!backs.count())return has('#after .solid,#after .u-res')||has('#own')||c[0];
  return body&&(has('#ready')||has('[data-finish]')||has('.y-paper')||c.find(b=>b.closest('.choose,.yin,.af'))||TV&&frame?.k!=='hold'&&has('#mya.owe,#here'))||has('#scb')||has('.solid,.choose [aria-pressed=true]')||c.find(b=>!b.matches('.big,#cb'))||c[0];
}
// Where the page itself has put the highlight. Until an arrow is pressed it goes on to whatever there is to do, as soon as that is there
let put_=null;
// The same button after a part of the page has been drawn again
const again_=(a,b)=>!!a&&(a===b||!a.isConnected&&!!a.dataset.f&&a.dataset.f===b?.dataset.f);
function choose(){
  if(!usesKeys||preview||document.body.classList.contains('calm'))return;
  if(document.querySelector('dialog[open]')||document.activeElement?.closest('.yin')&&seen(document.activeElement))return;
  const c=choices(),at=document.activeElement,idle=TV&&again_(put_,at)&&!QZ.pad?.isOpen();if(c.length&&(!c.includes(at)||idle)){if(QZ.pad?.isOpen())QZ.pad.start();else{const to=start_(c);if(to!==at)to?.focus({preventScroll:!TV});put_=to||null}}
}
new MutationObserver(()=>requestAnimationFrame(()=>{letters();choose()})).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
function step(k){
  put_=null;
  const c=choices(),at=document.activeElement,v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1;
  if(!c.includes(at)){choose();if(c.length>0&&c.includes(document.activeElement)&&(!v||TV))return}
  if(QZ.pad?.isOpen()&&at?.tagName==='INPUT')return QZ.pad.start();
  if(c.includes(at)){
    let best=QZ.pad?.move(at,k);if(best){best.focus({preventScroll:true});return}best=QZ.towards(at,k,c);
    // What there is to choose from is gone through before the highlight leaves it
    const own_=at.closest('.yin,.choose:not(.opts)');if(own_&&(!best||!own_.contains(best))){const in_=QZ.among?.(at,k,c.filter(b=>own_.contains(b)));if(in_)best=in_;else if(!v)return}
    // Down from an answer goes to the questions still to finish
    if(best&&k==='ArrowDown'&&best.closest('#strip')&&!at.closest('#strip')&&$('mya').matches('.owe')&&c.includes($('mya')))best=$('mya');
    // and in the list of questions, to the button that goes on
    const on=k==='ArrowDown'&&best&&at.closest('.bk-a')&&!best.closest('.bk-a')&&at.closest('.card_')?.querySelector('.bk-b .solid');if(on&&c.includes(on))best=on;
    if(best){best.focus();best.scrollIntoView({block:'nearest'});QZ.sight(best);return}
  }
  if(v){const box=[$('howdo').querySelector('.hd'),$('sc'),$('cs'),$('ms'),...document.querySelectorAll('.recap,.ruled'),$('lead')].find(e=>e&&seen(e)&&e.scrollHeight>e.clientHeight+4);box?.scrollBy({top:s*box.clientHeight*.6,behavior:'smooth'})}
}
addEventListener('keydown',e=>{
  if(preview||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
  // A dialog has the keys to itself. Nothing behind it is picked or pressed
  if(document.querySelector('dialog[open]')){if(e.key==='Escape'&&back())e.preventDefault();return}
  const typing=['INPUT','TEXTAREA'].includes(e.target.tagName),bz=$('buzz');
  // OK on a remote is the buzzer, wherever the frame was left, as long as the buzzer is open and nothing lies over it
  if(TV&&bz&&!typing&&(e.key==='Enter'||e.keyCode===23)&&layer()===document.body&&bz.getAttribute('aria-disabled')==='false'&&(e.target===document.body||e.target===bz)){e.preventDefault();if(!e.repeat)buzzNow();return}
  // The space bar is a buzzer too
  if(bz&&!typing&&e.key===' '&&layer()===document.body&&!e.target.closest('button:not(#buzz),.yin')){e.preventDefault();if(!e.repeat)buzzNow();return}
  if(e.target.closest('.yin')&&(e.key==='Enter'||e.key===' '))return;
  // The letter of a choice picks it
  const pick=!typing&&layer()===document.body&&document.body.classList.contains('picks')&&/^[a-f]$/i.test(e.key)&&document.querySelectorAll('#root .opts [data-v],#sheet .choose:not(.stake,.joker) [data-v]')[e.key.toLowerCase().charCodeAt(0)-97];if(pick){pick.click();pick.focus();return}
  // On a television, Left and Right go on from a box at the start and the end of its words
  const leaves=()=>{const i=e.target,n=i.value.length;if(!TV||i.closest('.yin')||i.type==='range')return false;if(i.id==='code')return true;let at=n;try{at=i.selectionStart??n}catch{}return e.key==='ArrowLeft'?!at:at===n};
  if(/^Arrow/.test(e.key)&&(!typing||!/Left|Right/.test(e.key)||leaves())){usesKeys=true;e.preventDefault();step(e.key)}
  else if(typing&&e.key!=='Escape')return;
  else if((e.key==='Enter'||e.key===' '||e.keyCode===23)&&!choices().includes(document.activeElement)){usesKeys=true;const c=choices();if(c.length){e.preventDefault();choose();if(c.length===1)c[0].click()}}
  else if(e.key==='Escape'&&back())e.preventDefault();
});
// Back closes whatever is open, and asks once before leaving the quiz
let leaving=0;
function back(){
  if(window.quizPlay?.leaves?.())return true;
  // One that has to be answered says no to this, and stays
  {const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}}
  // The app of a television calls this and presses no key, so what has the highlight is given one first: a pen or a pin that is taken up is put down with it
  if(TV&&!QZ.pad?.isOpen()&&document.activeElement&&document.activeElement!==document.body&&!document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true})))return true;
  if(QZ.pad?.isOpen()){skipped=QZ.pad.key();const o=putAway();o?.i?.focus();return true}
  if(TV&&!$('join').hidden&&!joined&&way&&frame?.phones){way='';only=true;edit=false;store.set(`quiz-tv-${code}`,null);document.body.classList.remove('answers');lobby();return true}
  if(!$('sure').hidden){$('sure').querySelector('[data-k=no]').click();return true}
  // Play here, before there is a name: Back goes on showing the quiz
  if(TV&&teamOpen()&&way==='here'&&!me){take('phones');choose();return true}
  if(!$('tvjoin').hidden){$('tvjoin').hidden=true;choose();return true}
  if(!$('menu').hidden){menu(false);return true}
  if(!$('call').hidden){closeCall();return true}
  if(!$('side').hidden){sideShut();return true}
  if($('hello')){$('hello').remove();choose();return true}
  if(!$('howdo').hidden){howdo(false);return true}
  if(!$('chat').hidden){chatShow(false);return true}
  if(backs.isOpen()){backs.close();return true}
  for(const i of ['cs','zoom'])if(!$(i).hidden){flush();$(i).hidden=true;sweep();return true}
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

// ---- Outside a locked quiz, or after the quizmaster has ended this visit: nothing of the quiz stays on the page
function wipe(){
  call?.stop();closeCall();closeCheck();park();quizIntro.stop();player.pause();clock(null);if(!$('ctl').hidden)controls(false);running=false;$('ctl').querySelector('iframe')?.remove();
  wanted=[];stopBusy?.abort();for(const u in whole){URL.revokeObjectURL(whole[u]);delete whole[u]}vid.removeAttribute('src');vidFor='';keep=[];latest=null;frame=null;last=lastY='';drawn='-';secret=null;teams=[];toldTeams=false;chats=[];otherTeam();unseen.all=[];chatList();
  res={};for(const o of [ks,opts,texts,medias])for(const k in o)delete o[k];for(const i of ['chat','ms','cs','howdo','menu','tray','side','hello','ask','zoom','line','sheet','after'])if($(i))$(i).hidden=true;$('root').innerHTML='';$('sheet').innerHTML='';sweep();document.title='Quiz';
}
// The place the service gave this device, by which it is known again
let place_='';const placeKey=()=>`quiz-place-${code}`,sayIn=()=>JSON.stringify({in:{place:store.get(placeKey())||place_,...(joined?{on:1}:{}),...(TV?{tv:1}:{})}});

// ---- Links: from the quizmaster's page to its preview, and from the live service to players
let channel;
function watch(name){
  channel=new BroadcastChannel('quiz-maker-'+name);code=name.split('/')[0];
  let heard=0;const hush=()=>{player.muted=vid.muted=/quiet/.test(location.search)||Date.now()-heard<11000};
  channel.onmessage=e=>{const d=e.data;if(d.joined){heard=Date.now();hush()}else if(d.left){heard=0;hush();channel.postMessage({who:1})}else if(d.frame){QZ.pass(code,d.files);put(d.frame)}};
  channel.postMessage({who:1});setInterval(()=>{channel.postMessage({who:1});hush()},4000);hush();
  if(!/quiet/.test(location.search))quizIntro.load();
  channel.postMessage({hello:1});
}
// sent: a phone has sent the quiz to this television, which shows it without asking anything
function play(c,sent){
  code=c;$('root').innerHTML='<p id="wait">Waiting for the quizmaster</p>';
  my=store.get(`quiz-answers-${code}`)||{};half=store.get(halfKey())||{};words_=null;try{pen=sessionStorage.getItem(penKey())||''}catch{}past=store.get(`quiz-told-${code}`)||{};
  if(TV){const w=store.get(`quiz-tv-${code}`);if(w)useAs(w)}
  U=window.quizUnion?.({store,preview,code:()=>code,frame:()=>frame,me:()=>me,joined:()=>joined,person,settled:()=>choose(),starting:()=>starting(),get nobody(){return P?.A_NAME},maker:()=>{const e=mineEntry();return e?.key&&!e.n?e.key:''},choose:()=>pickTeam(),back:()=>backs.open(),left:()=>backs.count(),place:()=>({top:roundName(frame?.rid)||String(frame?.top||'').replace(/^\d+\. /,'')}),lobby:()=>lobby(),send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))}});
  F=window.quizFriends?.({store,tv:TV,code:()=>code,frame:()=>frame,me:()=>me,teams:()=>teams,joined:()=>joined,tell:tellSr,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},only:()=>only||!me,roomed:()=>!!R?.inside(),flush,back:()=>sheet(),clock:t=>{if(frame?.timer){frame.timer=t;clock(t)}},
    said:()=>{const f=frame||{};return String(my[(f.phase==='vote'?'v-':'')+f.rid]?.[f.i]||'').replace(/^(▸|\d+\||✓[^\n]*\n?)/,'').trim()},vote:()=>frame?.phase==='vote'&&!knows(frame.rid,frame.i)})||null;
  D=window.quizDoor?.({tv:TV,game:()=>!!F,title:()=>U?.title()||'',name:n=>F?F.name(n):n===undefined?person()||store.get(`quiz-coming-${code}`)||'':store.set('quiz-name',n.slice(0,30)),joined:()=>joined,send:o=>ws?.readyState===1&&(ws.send(JSON.stringify(o)),true),wipe,again:()=>renew(),tell:tellSr})||null;
  R=window.quizRoom?.({store,tv:TV,code:()=>code,joined:()=>joined,way:()=>way,call:()=>call?.state||null,main:()=>as==='main'||!!F?.says(),game:()=>!!F,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},say:roomSays,changed:roomed,lobby:()=>lobby()})||null;roomed();
  quizIntro.load();
  const near=new BroadcastChannel('quiz-maker-'+code);
  near.onmessage=e=>{if(e.data.who&&joined)near.postMessage({joined:1})};
  addEventListener('pagehide',()=>near.postMessage({left:1}));
  let seenAt=0,timer,missed=0,telling,why='',done_=false;over_=()=>{done_=true;clearTimeout(timer);clearTimeout(telling);const w=ws;ws=null;setTimeout(()=>w?.close(),250);$('lost').hidden=true;near.postMessage({left:1})};
  // What is said while there is no link. A gap of a moment or two isn't mentioned
  const trouble=()=>{
    if(ws?.readyState===1||done_)return;const b=$('lost'),off=navigator.onLine===false;full_=/^(503|429)/.test(why);
    // Offline and Connecting are said in the middle of the page until the quiz is there, by opening_()
    if(!met_&&!F&&$('join').classList.contains('early')&&!$('join').hidden&&(off||!full_&&missed<3)){b.hidden=true;return}
    b.hidden=false;
    if(navigator.onLine===false)b.textContent='You’re offline. Your answers are kept here and go in when you’re back.';
    else if(F?.trouble(why))b.textContent=F.trouble(why);
    else if(/^503/.test(why))b.textContent='The quiz is full. This screen joins when there’s room.';
    else if(/^429/.test(why)){const n=+why.split(' ')[2]||10;b.textContent=`Too many wrong codes have come from your internet connection. This page opens the quiz by itself in about ${n} ${n===1?'minute':'minutes'}.`}
    else if(missed>2&&TV)b.textContent='Still trying to connect. Check that this television is online.';
    else if(missed>2){b.innerHTML='Still trying to connect. Your answers are safe here. <a href="check.html" target="_blank" rel="noopener">Check your connection</a> <small></small>';b.lastChild.textContent=`(${why})`}
    else b.textContent=met_?'Reconnecting. Your answers are safe here.':'Connecting';
  };
  let met_=false;
  const connect=()=>{
    clearTimeout(timer);if(done_)return;if(!met_)telling=setTimeout(trouble,4000);
    const w=ws=QuizLink(API,code);let met=false;carry_=false;seenAt=Date.now();
    w.onopen=()=>{met=met_=true;missed=0;clearTimeout(telling);const k=TV?'':myKey();if(k)w.send(JSON.stringify({as:k}));w.send(sayIn());R?.up();if(F)F.up();else sendName();seenAt=Date.now();$('lost').hidden=true;call?.up(true);fresh=true;const t=wants||store.get(`quiz-team-${code}`);if(t?.n||t?.id)enter(t.id?{id:t.id,n:t.n}:{n:t.n})};
    w.onmessage=e=>{
      seenAt=Date.now();if(e.data==='pong')return;
      let m=JSON.parse(e.data);if(P)m=P.clean(m);
      if('reported'in m){P?.heard(m.reported);return}
      if(m.files)QZ.pass(code,m.files);if(m.place){if(m.keep||!store.get(placeKey()))store.set(placeKey(),m.place);if(m.keep||!place_)place_=m.place}
      if('door'in m){const in_=m.say&&!m.back&&!joined;if(in_){cameIn=true;w.onopen()}D?.hear(m.door,m);
        // Somebody who asked by name and was let into a game with friends goes straight in
        if(in_&&F?.name())setTimeout(()=>pick({n:F.name()}));return}if(m.keep)return;
      if(m.rtc){call?.hear(m.rtc);if(m.rtc.talk)talkNow(!!m.rtc.talk.team);return}
      if(m.react){floatUp(m.react);return}
      if(m.up){upped?.(m.up);return}
      R?.hear(m);W?.hear(m);if(A?.hear(m)){if(m.wait?.id){joinedOther=m.wait.no||people_()?'':m.wait.id;wants=m.wait.no?null:{id:m.wait.id,n:m.wait.n};$('hello')?.remove()}else if('wait'in m)wants=null;return}
      U?.hear(m);F?.hear(m);if(m.about)waitTv();
      if(m.mates&&typeof m.mates==='object'){mates_={l:(Array.isArray(m.mates.l)?m.mates.l:[]).filter(n=>typeof n==='string').slice(0,60),none:+m.mates.none||0};chatButton();return}
      if(Array.isArray(m.people)&&!m.here){folk_=m.people.filter(x=>x&&typeof x==='object');setTimeout(chatButton)}
      if(m.chat){hearChat(m.chat);return}
      if('newcomer'in m)return lateNow(m);
      if('typed'in m&&!('frame'in m)){noChat=m.typed===false&&frame?.chat!==false;if(noChat&&$('chat').hidden===false&&as!=='main')U?.say('Messages have been turned off');if(!$('chat').hidden){chatTop();chatList()}chatButton();return}
      if(m.nochat){const c=chats.find(c=>c.mine&&!c.id&&!c.no);if(c){if($('ct').value)c.no=1;else{$('ct').value=c.t;wroteTo=sideOf(c);wroteFor=c.team||me?.id||'';chats=chats.filter(x=>x!==c)}chatList()}$('cn').textContent={off:'Messages are off for now.',fast:'That’s a lot at once. Wait a few seconds, then send it again.',team:'You’re not in that team any more, so this wasn’t sent.',name:'Add your name first.'}[m.nochat]||'That wasn’t sent. Try again.';return}
      if('unsay'in m){unsay(m.unsay);return}
      if(m.res&&!('team'in m)){marked(m.res);return}
      if(m.buzz){if(frame?.buzz){quick={...m.buzz,at:frame.buzz.id};if(able()){sheet();buzzed()}else again(frame,latest)}return}
      if(m.truth){truly(m.truth);return}if(m.tried){QZ.tries?.hear(m.tried);return}
      if('secret'in m){secret=m.secret||null;bare_=false;sheet();return}
      if(m.side){sided(m);return}
      if('as'in m){
        as=m.as;setTimeout(chatButton);
        if(m.key)try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code,key:m.key,title:frame?.title||'',n:m.n},...l.filter(q=>q.code!==code||q.key!==m.key)]))}catch{}
        mineBar();hosting();lobby();if(frame)slowly();return;
      }
      if('offer'in m){
        $('ask').hidden=!m.offer||!joined;
        if(m.offer){$('askt').textContent=`${m.offer.n} would like you to run ${m.offer.round||'this round'}`;$('ask').onclick=e=>{const a=e.target.dataset.a;if(!a)return;$('ask').hidden=true;ws.send(JSON.stringify({[a]:m.offer.id}))}}
        return;
      }
      // The count comes just before the list of those who would like to join the call, which are taken out of it
      if(Array.isArray(m.reports)){reported_=m.reports;mineBar();return}
      if('asks'in m){asks_=+m.asks||0;clearTimeout(asksT);asksT=setTimeout(knocked,150);return}
      if(m.newcomers&&Array.isArray(m.newcomers.l)){fresh_=m.newcomers.l.filter(x=>x&&typeof x.id==='string').slice(0,300);letIn();clearTimeout(asksT);knocked();return}
      if('who'in m){turned(m);return}
      if('carry'in m){carry_=!!m.carry;if(frame)slowly();lobby();return}
      if(Array.isArray(m.chats))earlier(m.chats);
      if(m.now&&!timing){const d=m.now-Date.now();QZ.skew=skew=Math.abs(d)>2000?d:0}
      if(m.near)near_=true;if('call'in m){canCall=m.call;lobby();if(!joined&&!TV&&starting()&&store.get(`quiz-team-${code}`)?.id)setTimeout(()=>{if(!joined)begin()})}
      if(m.teams){teams=m.teams;toldTeams=true;if(me){const t=teams.find(t=>t.id===me.id);if(t)me.n=t.n;else{was_=me.id;me=null;store.set(`quiz-team-${code}`,mixed()?{wait:1}:null);if(joined&&!mixed())pickTeam();else sheet()}}if(!me&&was_&&teams.some(t=>t.id===was_)){const id=was_;was_='';enter({id})}lobby();meet()}
      if(m.cleared){my={};half={};over.clear();parted.clear();words_={};store.set(wordsKey(),words_);setPen('');store.set(halfKey(),half);kept={};past={};res={};QZ.lately?.note({code,done:{at:0}});store.set(`quiz-told-${code}`,past);store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours()}
      if('team'in m){
        wants=null;sealed=new Set(m.sealed||[]);
        if(m.team){
          const same=store.get(`quiz-team-${code}`)?.id===m.team.id;
          if(me?.id!==m.team.id)otherTeam();const new_=!me,other=joinedOther===m.team.id;joinedOther='';res=m.res||{};me={id:m.team.id,n:m.team.n,...(other||me?.id===m.team.id&&me.other?{other:true}:{})};if(!F&&!preview)QZ.lately?.note({code,at:Date.now(),team:me.id,n:me.n,t:frame?.title||U?.title()||'',when:U?.when()||0,...U?.look()?{look:U.look()}:{}});if(other)setTimeout(()=>U?.say(whose_(`You’re in ${me?.n}’s team`),'That’s not my team',leave_),joined?0:900);store.set(`quiz-team-${code}`,me);if(!F)sendName();if(call?.state.on)call.rename(callName());else if(joined&&!asked&&callable()&&!teamOpen()){asked=true;pickCall()}
          // Anything typed while the link was down is sent again
          const late=same?my:{},open_=same?half:{};my=m.mine||{};half={...m.half};
          for(const r in my)for(const q in my[r])kept[r+'/'+q]=my[r][q];
          for(const r in late)if(open(r.replace(/^f-/,'')))for(const q in late[r])if((my[r]?.[q]||'')!==late[r][q]){(my[r]||={})[q]=late[r][q];if(open_[r+'/'+q])half[r+'/'+q]=open_[r+'/'+q];else delete half[r+'/'+q];send(r,q)}store.set(halfKey(),half);if(!half[pen])setPen('');
          store.set(`quiz-answers-${code}`,my);drawn='-';sheet();yours();lobby();if(frame)clues(frame.clues);else meet();if(new_&&frame?.y){last='';lastY='';put(frame)}
        }
      }
      if(m.kept){kept[m.kept.r+'/'+m.kept.q]=m.kept.t;fillAll()}
      if('waits'in m){waits_=m.waits;fillAll();slowly();return}
      if(m.shut){const id=m.shut.r+'/'+m.shut.q;kept[id]='shut';unhalf(id);ownRound[m.shut.own?'add':'delete'](id);if(m.shut.sealed)sealed.add(id);fillAll()}
      if(m.ans){(my[m.ans.r]||={})[m.ans.q]=m.ans.t;kept[m.ans.r+'/'+m.ans.q]=m.ans.t;{const id=m.ans.r+'/'+m.ans.q;if(m.ans.w)half[id]=m.ans.w;else{delete half[id];clearTimeout(parted.get(id)?.t);parted.delete(id)}if(pen===id)setPen('');store.set(halfKey(),half)}store.set(`quiz-answers-${code}`,my);fillAll();if(m.ans.was&&!m.ans.w&&typeof m.ans.by==='string')changedBy(m.ans)}
      if(m.frame&&m.frame.k==='board'&&m.frame.last&&!F&&!preview&&joined)over_note(m.frame);if(m.page!==undefined&&!F&&QZ.lately?.of(code)?.done?.at)QZ.lately.note({code,done:{page:m.page||undefined}});
      if('typed'in m&&'frame'in m)noChat=m.typed===false&&m.frame?.chat!==false;if(m.frame){const was=frame?.phones;const first=!was;put(m.frame);fresh=false;if(first||!asked)settleIn()}
    };
    w.onclose=e=>{
      if(w!==ws)return;call?.up(false);clearTimeout(timer);
      if(e.code===4003&&e.reason==='outside'){clearTimeout(telling);D?.late();return}
      if(e.code===4004||(e.code===4000&&/^404/.test(e.reason))){clearTimeout(telling);D?.over();$('lost').textContent=e.code===4004?'This quiz has been deleted':'This quiz isn’t here any more';$('lost').hidden=false;done_=true;return}
      const slow=F?.closed(e.code,String(e.reason||''));if(slow===true){clearTimeout(telling);D?.over();done_=true;return}
      missed=met?0:missed+1;why=e.reason||`code ${e.code}`;if(missed||!$('lost').hidden)trouble();else{clearTimeout(telling);telling=setTimeout(trouble,2500)}
      timer=setTimeout(connect,(slow||0)+(missed?1000+Math.random()*2000:100+Math.random()*900));
    };
  };
  renew=()=>{const w=ws;ws=null;w?.close();call?.up(false);connect()};
  setInterval(()=>{if(ws?.readyState===1){if(Date.now()-seenAt>25000)renew();else ws.send('ping')}},8000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(ws?.readyState!==1||Date.now()-seenAt>12000))renew()});
  addEventListener('online',renew);addEventListener('offline',()=>{if(ws?.readyState!==1)return trouble();$('lost').textContent='You’re offline. Your answers are kept here and go in when you’re back.';$('lost').hidden=false});
  if(F)F.tabs().then(()=>{my=store.get(`quiz-answers-${code}`)||{};lobby();if(!ws)connect()});else connect();
  $('join').hidden=false;lobby();keepAwake();choose();
  begin=()=>{
    const first=!joined;joined=true;edit=false;$('join').hidden=true;
    if(!first){sheet();return}
    if(ws?.readyState===1)ws.send(sayIn());if(!F&&!mixed())sendName();U?.draw();R?.begin();
    near.postMessage({joined:1});quizIntro.wake();unlock();try{speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch{}
    if(!playing&&!app){vidFor='';vid.src='blank.mp4';vid.play().catch(()=>{}).then(()=>{if(!playing&&$('sc').hidden)clip(latest)})}
    if(as&&many&&who===as){const w=who;who='';turned({who:w,many,open:held,self:selfrun})}keepAwake();if(app)clip(latest);sheet();hosting();goNow();
    waitTv();if(callable()){asked=true;if(camera){const how=camera;camera='';$('cname').value=person();wantCam=wantMic=true;joinCall(how)}else pickCall()}
  };
  // The end of the quiz as this device saw it, for its home page
  const over_note=f=>{const l=(f.rows||[]).filter(r=>r.n),mine=me&&l.find(r=>r.n===me.n);QZ.lately?.note({code,at:QZ.lately.of(code)?.at||Date.now(),t:f.title,look:f.theme,done:{at:QZ.lately.of(code)?.done?.at||Date.now(),w:l.filter(r=>r.p==='1'||r.p==='1=').filter(r=>+r.s>0).map(r=>r.n),n:l.length,...(mine?{you:{n:mine.n,s:+mine.s,p:String(mine.p)}}:{})}})};
  P=window.quizReport?.({game:!!F,wrote:()=>{const v=my[frame?.rid]?.[frame?.i];try{return v?kindAt(frame.rid,frame.i)?.text?.({},v)||v:''}catch{return''}},$,esc,code:()=>code,store,me:()=>me,person,teams:()=>teams,call:theCall,chats:()=>chats,frame:()=>frame,send:o=>ws?.readyState===1&&(ws.send(JSON.stringify(o)),true),replay:m=>ws?.onmessage?.({data:JSON.stringify(m)}),
    changed(){if(lineId&&P.is('chat',lineId.id)){$('line').hidden=true;unheard(lineId)}
      // What was reported goes from the bar, from the number beside it and from what passes by
      if(P.is('chat',lately_?.m?.id)){lately_=null;if(passing&&$('u-say')?.textContent===passing)$('u-say').hidden=true}for(const s in unseen)unseen[s]=unseen[s].filter(id=>!P.is('chat',id));chatList();chatButton();W?.draw()},src:id=>src(code,{k:'pic',id}),mine:o=>{const v=(my[frame.rid]?.[frame.i]||'').replace(/^▸/,'');return!!v&&(o.g===v||o.p===v)},art(g){try{return kindAt(frame.rid,frame.i)?.seen?.({},g,{code,small:true})||''}catch{return''}}})||null;
  W=F?null:window.quizWho?.({$,esc,me:()=>me,person,teams:()=>teams,call:theCall,pictures:()=>document.body.classList.contains('cams'),frame:()=>frame,joined:()=>joined&&!preview,alone:people_,colour:n=>{const [c,t]=QZ.theme(frame?.theme).pal[(n.length*7+n.charCodeAt(0))%10];return`--c:${c};--i:${t}`}})||null;
  A=window.quizAsking?.({$,esc,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},me:()=>me,teams:()=>teams,alone:people_,tell:tellSr,say:t=>{U?.say(t);tellSr(t)},changed:()=>{chatButton();arrange();choose()},other:()=>{wants=null;store.set(`quiz-team-${code}`,null);pickTeam()}})||null;
  setTimeout(()=>{slow_=true;lobby()},2500);{const t=setInterval(()=>{if($('join').classList.contains('early')&&!$('join').hidden)lobby();else if(slow_)clearInterval(t)},1000)}if(TV&&sent)take('phones');
  if(F?.straight())begin();
  document.addEventListener('click',()=>quizIntro.wake());
  $('root').onclick=e=>{const i=e.target.closest('figure img');if(i){$('zoom').innerHTML=`<img src="${i.getAttribute('src')}" alt="">`;$('zoom').hidden=false}};
  $('zoom').onclick=()=>{$('zoom').hidden=true};
}
ready_=true;window.quizPlay={play,opening:opening_,watch,preview,choose,choices,rest:()=>{touched=0;calm(true)}};
if(preview)watch(preview);
}
