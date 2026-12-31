(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='07f498d29e'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('07f498d29e'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Short sounds, which are files: snd-SET-NAME.mpga. QZ.fx(name) plays one of: pop, tick, open, in, chord, right, wrong, buzz, drum, tada, song, swap, gong. The site is silent, except on a page whose address has had ?sounds= and the number of a set, for as long as its tab is open
{
const KEY='quiz-sounds',TRY='quiz-sounds-try';
let SET='';try{const m=/[?&]sounds=(\d)/.exec(location.search);if(m)+m[1]?sessionStorage.setItem(TRY,m[1]):sessionStorage.removeItem(TRY);SET=sessionStorage.getItem(TRY)||''}catch{}
const SILENT=!SET;
let ctx=null,out=null,touched=false,off=false;const last={},made={},fetched={};
try{off=localStorage.getItem(KEY)==='off'}catch{}
// Which file each name has, and how loud it is. A name that isn't here makes no sound
const FILES={pop:['pop',1],tick:['pop',.8],in:['in',1],buzz:['in',1.3],right:['right',1],tada:['right',1.1],wrong:['wrong',1],drum:['drum',1],song:['song',1]};
const file=n=>fetched[n]||=fetch(`snd-${SET}-${n}.mpga`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
if(!SILENT)for(const n of['pop','in','right','wrong','drum','song'])file(n);
const ready=async()=>{for(const n in fetched)if(!made[n]){const b=await file(n);if(b&&ctx)try{ctx.decodeAudioData(b.slice(0),x=>made[n]=x,()=>{})}catch{}}};
function context(){
  if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  try{ctx=new A();out=ctx.createGain();out.connect(ctx.destination);ready()}catch{ctx=null;return null}
  return ctx;
}
const wake=()=>{touched=true;if(SILENT)return;const c=context();if(c&&c.state!=='running')c.resume?.().catch?.(()=>{})};
for(const e of ['pointerdown','touchend','keydown'])addEventListener(e,wake,{capture:true,passive:true});
// Whether music, a sound or a clip is playing, or sound is off on this page
const busy=()=>{const p=window.quizIntro?.player,v=document.getElementById('keep'),on=e=>!!e&&!e.paused&&!e.ended;
  return!!p?.muted||!!window.quizIntro?.active?.()||on(p)||on(v)||on(document.querySelector('.s-m video'))||!!QZ.effects?.sounding?.()||document.documentElement.classList.contains('nvon')};
const quiet=/[?&]preview=/.test(location.search);
// The same sound isn't played twice within a moment, so a page and its screen can both ask for it
function fx(name){
  if(SILENT||off||quiet||!touched||!FILES[name]?.[1]||document.hidden)return false;const c=context();if(!c||c.state!=='running'||busy())return false;
  const now=performance.now(),gap=name==='buzz'?1500:name==='tick'?300:name==='pop'?60:350;if(now-(last[name]??-1e9)<gap)return false;last[name]=now;
  const [n,v]=FILES[name];if(!made[n]){ready();return false}
  try{const s=c.createBufferSource(),g=c.createGain();s.buffer=made[n];g.gain.value=v;s.connect(g);g.connect(out);s.start();return true}catch{return false}
}
// fx.mute(true or false) is remembered on this device. fx.muted() says how it stands
fx.mute=on=>{off=on===undefined?!off:!!on;try{off?localStorage.setItem(KEY,'off'):localStorage.removeItem(KEY)}catch{}return off};
fx.muted=()=>off;fx.silent=SILENT;fx.names=Object.keys(FILES).filter(n=>FILES[n][1]);fx.context=()=>context();
// The sound of a name once it has come, for a test
fx.of=name=>made[FILES[name][0]];
QZ.fx=fx;
}
