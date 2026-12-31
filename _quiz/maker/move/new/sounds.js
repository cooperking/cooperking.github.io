(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Short made sounds. QZ.fx(name) plays one of: tick, open, in, right, wrong, buzz, drum, tada, pop, swap, gong, chord. in takes a name, and each name has its own note
{
const KEY='quiz-sounds';
let ctx=null,out=null,touched=false,off=false;const last={};
try{off=localStorage.getItem(KEY)==='off'}catch{}
// Everything goes through one soft filter and one limiter, so no sound is sharp or sudden
function context(){
  if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  try{ctx=new A()}catch{return null}
  const f=ctx.createBiquadFilter(),c=ctx.createDynamicsCompressor();out=ctx.createGain();f.type='lowpass';f.frequency.value=3400;f.Q.value=.3;out.gain.value=.55;out.connect(f);f.connect(c);c.connect(ctx.destination);return ctx;
}
const wake=()=>{touched=true;const c=context();if(c&&c.state!=='running')c.resume?.().catch?.(()=>{})};
for(const e of ['pointerdown','touchend','keydown'])addEventListener(e,wake,{capture:true,passive:true});
// Whether music, a sound or a clip is playing, or sound is off on this page
const busy=()=>{const p=window.quizIntro?.player,v=document.getElementById('keep'),on=e=>!!e&&!e.paused&&!e.ended;
  return!!p?.muted||!!window.quizIntro?.active?.()||on(p)||on(v)||on(document.querySelector('.s-m video'))||!!QZ.effects?.sounding?.()||document.documentElement.classList.contains('nvon')};
// One note: f its pitch, at when, len how long, v how loud, type its shape, to the pitch it slides to, rise how long it takes to arrive
function note(f,at,len,v,{type='sine',to=0,rise=.008}={}){
  const t=ctx.currentTime+.01+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03);
}
// A breath of filtered noise
let hiss=null;
function air(at,len,v,from,to){
  if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate/2,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ctx.currentTime+.01+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=hiss;s.loop=true;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+len*.3);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+len+.02);
}
// A warm bell: the note, a softer one an octave up and a short bright start
const bell=(f,at,len,v)=>{note(f,at,len,v,{type:'triangle'});note(f*2,at,len*.6,v*.28);note(f*3,at,.09,v*.12)};
const thump=(at,v,f=210)=>{note(f,at,.2,v,{type:'triangle',to:88});air(at,.05,v*.16,500,220)};
const C4=261.63,D4=293.66,E4=329.63,G4=392,A4=440,C5=523.25,E5=659.25,G5=783.99;
// The notes that people's answers have. They all sound well together
const NOTES=[C5,D4*2,E5,G4,A4],own=n=>n?[...String(n).toLowerCase()].reduce((a,c)=>(a*31+c.codePointAt(0))%9973,7)%NOTES.length:0;
const SOUNDS={
  tick:()=>note(A4*1.5,0,.09,.5,{type:'triangle'}),
  open:()=>{air(0,.22,.05,500,1500);bell(G4,.03,.24,.15);bell(C5,.12,.4,.15)},
  in:n=>{const f=NOTES[own(n)];note(f,0,.12,.24,{type:'triangle'});note(f*1.5,.075,.24,.19,{type:'triangle'})},
  chord:()=>{for(const [f,at] of [[C4,0],[G4,.05],[C5,.1],[E5,.15],[G5,.2]])bell(f,at,1.1,.11)},
  right:()=>{bell(C5,0,.24,.2);bell(E5,.09,.26,.2);bell(G5,.18,.55,.2)},
  wrong:()=>{note(A4,0,.2,.2,{type:'triangle',to:G4});note(E4*.94,.17,.42,.22,{type:'triangle',to:C4*.94})},
  buzz:()=>{for(const f of [220,222.6,329.6])note(f,0,.42,.27,{type:'sawtooth',rise:.012});thump(0,.3)},
  drum:()=>{for(let i=0;i<22;i++)thump(i*.055,.035+i*.007,165+i%2*22);thump(1.24,.5)},
  tada:()=>{thump(0,.42);for(const [f,at] of [[C4,.04],[E4,.07],[G4,.1],[C5,.13]])bell(f,at,.8,.12);bell(E5,.26,.9,.1)},
  pop:()=>note(320,0,.13,.66,{to:760,rise:.005}),
  swap:()=>air(0,.3,.5,420,1600),
  gong:()=>{for(const [f,v] of [[261.6,.15],[393.8,.075],[523.2,.05],[659,.03],[830,.02]])note(f,0,1.5,v,{rise:.02});air(0,.2,.03,900,400)}
};
const quiet=/[?&]preview=/.test(location.search);
// The same sound isn't played twice within a moment, so a page and its screen can both ask for it
function fx(name,who){
  if(off||quiet||!touched||!SOUNDS[name]||document.hidden)return false;const c=context();if(!c||c.state!=='running'||busy())return false;
  const now=performance.now(),gap=name==='buzz'?1500:name==='tick'?300:name==='pop'?60:350;if(now-(last[name]??-1e9)<gap)return false;last[name]=now;
  try{SOUNDS[name](who);return true}catch{return false}
}
// fx.mute(true or false) is remembered on this device. fx.muted() says how it stands
fx.mute=on=>{off=on===undefined?!off:!!on;try{off?localStorage.setItem(KEY,'off'):localStorage.removeItem(KEY)}catch{}return off};
fx.muted=()=>off;fx.names=Object.keys(SOUNDS);fx.context=()=>context();
QZ.fx=fx;
}
