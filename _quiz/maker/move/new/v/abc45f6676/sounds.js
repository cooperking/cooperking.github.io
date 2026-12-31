(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='abc45f6676'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('abc45f6676'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Short made sounds. The site is silent: with SILENT on, none of them plays, and music, clips and the shows are heard as before. With it off QZ.fx(name) plays one of: tick, open, in, right, wrong, buzz, drum, tada, pop, swap, gong, chord. in takes a name, and each name has its own note
{
const KEY='quiz-sounds',SILENT=true;
let ctx=null,out=null,touched=false,off=false;const last={};
try{off=localStorage.getItem(KEY)==='off'}catch{}
// Everything goes through one filter, a small dry room and one limiter, so that no sound is sharp or sudden
function graph(c){
  const f=c.createBiquadFilter(),lim=c.createDynamicsCompressor(),o=c.createGain(),last=c.createGain(),room=c.createConvolver(),wet=c.createGain(),n=Math.round(c.sampleRate*.42),b=c.createBuffer(2,n,c.sampleRate);
  for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=(Math.random()*2-1-y)*.34;d[i]=y*(1-t)**3.4}}
  f.type='lowpass';f.frequency.value=5200;f.Q.value=.2;o.gain.value=1.5;wet.gain.value=.16;lim.threshold.value=-16;lim.ratio.value=14;lim.attack.value=.004;lim.release.value=.16;room.buffer=b;o.connect(f);f.connect(lim);f.connect(room);room.connect(wet);wet.connect(lim);lim.connect(last);last.gain.value=.8;last.connect(c.destination);return o;
}
function context(){
  if(ctx)return ctx;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  try{ctx=new A();out=graph(ctx)}catch{ctx=null;return null}
  return ctx;
}
const wake=()=>{touched=true;if(SILENT)return;const c=context();if(c&&c.state!=='running')c.resume?.().catch?.(()=>{})};
for(const e of ['pointerdown','touchend','keydown'])addEventListener(e,wake,{capture:true,passive:true});
// Whether music, a sound or a clip is playing, or sound is off on this page
const busy=()=>{const p=window.quizIntro?.player,v=document.getElementById('keep'),on=e=>!!e&&!e.paused&&!e.ended;
  return!!p?.muted||!!window.quizIntro?.active?.()||on(p)||on(v)||on(document.querySelector('.s-m video'))||!!QZ.effects?.sounding?.()||document.documentElement.classList.contains('nvon')};
// A felt mallet on wood: the note, the two that ring in a bar of wood with it, which die away sooner, and the touch of the felt
function tone(f,t,len,v,rise=.004){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.setTargetAtTime(0,t+rise,len/4.6);o.connect(g);g.connect(out);o.start(t);o.stop(t+len*1.5+.05)}
const bar=(f,at=0,len=.5,v=.3)=>{const t=ctx.currentTime+.01+at;tone(f,t,len,v);tone(f*3.93,t,len*.2,v*.2,.002);tone(f*9.1,t,len*.06,v*.07,.001);air(at,.018,v*.35,1500,900)};
// A piece of card that slides over another: a breath which comes and goes, low and soft
let hiss=null;
function air(at,len,v,from,to){
  if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ctx.currentTime+.01+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=hiss;s.loop=true;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);for(let i=1;i<=12;i++)g.gain.linearRampToValueAtTime(v*Math.sin(Math.PI*(i/12)**.7)**2,t+len*i/12);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+len+.02);
}
// Something heavy put down on felt
const down=(at,v,f=62)=>{const t=ctx.currentTime+.01+at,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setTargetAtTime(0,t+.01,.075);o.connect(g);g.connect(out);o.start(t);o.stop(t+.6);tone(f*2.9,t,.16,v*.4,.003);air(at,.03,v*.4,700,320)};
// One open chord for the whole evening: every note goes with every other
const D3=146.83,A3=220,D4=293.66,E4=329.63,Fs4=369.99,A4=440,B4=493.88,D5=587.33,E5=659.25,Fs5=739.99,A5=880;
// The notes that people's answers have
const NOTES=[D4,E4,Fs4,A4,B4,D5],own=n=>n?[...String(n).toLowerCase()].reduce((a,c)=>(a*31+c.codePointAt(0))%9973,7)%NOTES.length:0;
const SOUNDS={
  tick:()=>bar(A4,0,.12,.34),
  open:()=>{air(0,.5,.16,380,760);down(.4,.24)},
  in:n=>bar(NOTES[own(n)],0,.42,.42),
  chord:()=>{air(0,.4,.1,360,700);[D4,Fs4,A4,D5].forEach((f,i)=>bar(f,.1+i*.075,.9,.19))},
  right:()=>{down(0,.26);bar(A4,.02,.5,.27);bar(D5,.15,.9,.3);bar(Fs5,.17,.8,.12)},
  wrong:()=>{bar(E4*.5,0,.32,.34);bar(D3*.944,.19,.6,.36);down(.19,.2,52)},
  buzz:()=>{down(0,.5);bar(D4,0,.4,.34);bar(A4,.005,.4,.24);bar(D4,.13,.5,.3)},
  drum:()=>{down(0,.3);down(.42,.36);down(.84,.44);air(.1,1.15,.1,240,620)},
  tada:()=>{down(0,.5);[D3,A3,D4,Fs4,A4,D5,Fs5].forEach((f,i)=>bar(f,.02+i*.045,1.5,.17));bar(A5,.42,1.1,.09)},
  // For a winner: four bars, a mallet on wood over a slow step
  song:()=>{const q=.27,B=[[D3,D4,Fs4,A4],[196,D4,392,B4],[A3,E4,554.37,A4],[D3,Fs4,A4,D5]],M=[[A4,0],[D5,2],[E5,3],[Fs5,4],[D5,6],[B4,8],[D5,10],[E5,11],[Fs5,12],[E5,14],[554.37,16],[E5,18],[Fs5,19],[A5,20],[E5,22],[D5,24],[Fs5,26],[A5,28]];
    down(0,.5);B.forEach((c,b)=>{down(b*8*q,.34);down((b*8+4)*q,.22);c.forEach((f,i)=>{bar(f,(b*8+i)*q,.6,i?.13:.24);if(i&&b<3)bar(f,(b*8+4+i)*q,.5,.1)})});for(const [f,at] of M)bar(f,at*q,at>27?1.8:.7,.21);[D4,Fs4,A4,D5].forEach((f,i)=>bar(f,28*q+i*.03,1.8,.13))},
  pop:()=>bar(D4,0,.16,.42),
  swap:()=>air(0,.46,.2,300,620),
  gong:()=>{down(0,.34);bar(D4,0,1.1,.28);bar(A3,.01,1.2,.26);bar(E5,.02,.8,.07)}
};
const quiet=/[?&]preview=/.test(location.search);
// The same sound isn't played twice within a moment, so a page and its screen can both ask for it
function fx(name,who){
  if(SILENT||off||quiet||!touched||!SOUNDS[name]||document.hidden)return false;const c=context();if(!c||c.state!=='running'||busy())return false;
  const now=performance.now(),gap=name==='buzz'?1500:name==='tick'?300:name==='pop'?60:350;if(now-(last[name]??-1e9)<gap)return false;last[name]=now;
  try{SOUNDS[name](who);return true}catch{return false}
}
// fx.mute(true or false) is remembered on this device. fx.muted() says how it stands
fx.mute=on=>{off=on===undefined?!off:!!on;try{off?localStorage.setItem(KEY,'off'):localStorage.removeItem(KEY)}catch{}return off};
fx.muted=()=>off;fx.silent=SILENT;fx.names=Object.keys(SOUNDS);fx.context=()=>context();
// Plays one into another context, which a test can look at
fx.into=(c,name,who)=>{const k=[ctx,out,hiss];ctx=c;out=graph(c);hiss=null;SOUNDS[name](who);[ctx,out,hiss]=k};
QZ.fx=fx;
}
