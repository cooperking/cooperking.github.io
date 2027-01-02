/* sounds made on the spot, and the recorded voices */
let au=null,loud=false;try{loud=localStorage.getItem('snipsound')==='1'}catch(e){}
const audio=()=>{au=au||new (window.AudioContext||window.webkitAudioContext)();if(au.state!=='running')au.resume();return au};
/* small sounds: soft notes and brushes, none of them sudden */
function effect(c,out,k,n){
  const note=(t,f,to,len,v)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,n+t);o.frequency.exponentialRampToValueAtTime(to,n+t+len);g.gain.setValueAtTime(0,n+t);g.gain.linearRampToValueAtTime(v,n+t+Math.min(.04,len*.3));g.gain.exponentialRampToValueAtTime(.0004,n+t+len);o.connect(g).connect(out);o.start(n+t);o.stop(n+t+len+.02)},
  brush=(t,len,f,v)=>{const N=Math.max(1,c.sampleRate*len|0),b=c.createBuffer(1,N,c.sampleRate),a=b.getChannelData(0);let y=0;for(let i=0;i<N;i++){y+=((Math.random()*2-1)-y)*.35;a[i]=y*Math.sin(i/N*Math.PI)**2}const q=c.createBufferSource(),w=c.createBiquadFilter(),g=c.createGain();q.buffer=b;w.type='lowpass';w.frequency.value=f;g.gain.value=v;q.connect(w).connect(g).connect(out);q.start(n+t)};
  if(k==='tick')note(0,620,560,.09,.03);
  if(k==='snip'){brush(0,.1,1500,.11);brush(.09,.16,1100,.09)}
  if(k==='strips')for(let i=0;i<4;i++)brush(i*.06,.09,900+i*120,.07);
  if(k==='keep'){note(0,392,392,.28,.06);note(.11,523,523,.42,.055)}
  if(k==='rip')brush(0,.12,800,.07);if(k==='tear')brush(0,.45,900,.13);
  if(k==='fold'){brush(0,.24,700,.1);note(.26,330,300,.16,.03)}
  if(k==='many')[392,440,523,587,659].forEach((f,i)=>note(i*.07,f,f,.2,.028));
  if(k==='up')note(0,294,440,.5,.045);if(k==='down')note(0,440,294,.5,.045);
  if(k==='bring'){note(.22,262,247,.22,.05);note(.36,330,311,.26,.05)}
}
function snd(k){if(!loud)return;try{const c=audio();media(1.2);effect(c,c.destination,k,c.currentTime+.03)}catch(e){}}
const seedOf=t=>{let h=7;for(const c of String(t))h=(h*33+c.charCodeAt(0))>>>0;return h};
/* on an iPhone or iPad, sound that's been turned on here plays as media does, whatever the silent switch says */
const APPLE=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
let hum=null,hummed=false;
function makeHum(){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),t=(o,x)=>[...x].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);b.fill(128,44);const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.setAttribute('playsinline','');a.disableRemotePlayback=true;return a}
let mediaT=0;const media=sec=>{if(!APPLE)return;asMedia(true);clearTimeout(mediaT);mediaT=setTimeout(()=>asMedia(false),sec*1000+500)};
const asMedia=on=>{if(!APPLE)return;try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch(e){}try{if(on){hum=hum||makeHum();hum.play().then(()=>{hummed=true},()=>{})}else if(hum)hum.pause()}catch(e){}};
document.addEventListener('click',()=>{if(APPLE&&loud&&!hummed)asMedia(true)},true);
/* words arrive in the bubble as they're said */
let words_=null;
function hideWords(){if(!loud||!tone())return;const b=document.querySelector('#app .bub p');if(!b)return;if(!b.firstElementChild){let n=0;b.innerHTML=b.textContent.split(/(\s+)/).map(w=>{const at=n;n+=w.length;return /\S/.test(w)?`<span data-at="${at}">${String(w).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}</span>`:w}).join('')}b.classList.add('saying');b.querySelectorAll('span').forEach(s=>s.classList.remove('said'));clearTimeout(hideWords.t);hideWords.t=setTimeout(()=>showTo(b,1e9),2600);return b}
function showTo(b,n){if(b)b.querySelectorAll('span').forEach(s=>{if(+s.dataset.at<=n)s.classList.add('said')})}
/* voices: each line is a recording of one small voice, played a little higher or lower for each character. lines people write are read by the device, high and quiet */
let saying=null;const voiceFile={},heard={},VOICES=['voice.js','voice2.js','voice3.js'];
const getVoice=n=>voiceFile[n]=voiceFile[n]||new Promise((ok,no)=>{const V=()=>(window.GRIFFVOICE||{})[n];if(V())return ok(V());const s=document.createElement('script');s.src=VOICES[n];s.onload=()=>V()?ok(V()):no();s.onerror=()=>{voiceFile[n]=null;no()};document.head.append(s)});
async function recording(t,n){const V=await getVoice(n),q=V.l[t],k=n+t;if(!q)return null;if(!heard[k]){const raw=atob(V.b.slice(q[0],q[0]+q[1])),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);heard[k]=await new Promise((ok,no)=>audio().decodeAudioData(a.buffer,ok,no))}return {buf:heard[k],at:q[2]}}
/* which letter has been reached after k seconds; at lists when each sentence starts and ends, and where it is */
const reached=(at,k)=>{let n=-1;for(const [a,b,i,j] of at){if(k<a)break;n=i+(j-i)*Math.min(1,(k-a)/(b-a))}return n};
function speak(t,key,force){if(!loud&&!force||!tone())return;hushUp();const b=hideWords(),h=seedOf(key||''),q=saying={},mineStill=()=>saying===q,finish=()=>{if(!mineStill())return;saying=null;clearInterval(words_);clearTimeout(hideWords.t);showTo(b,1e9)};
  try{audio()}catch(e){return finish()}media(8);
  recording(t,h%3).catch(()=>recording(t,0)).then(r=>{if(!mineStill())return;if(!r)return finish();const c=audio(),s=c.createBufferSource(),g=c.createGain(),rate=[.93,1,1.07,1.12,.965,1.035,.9][h%7]*.95*blend().reduce((k,x)=>k+x[0].rate*x[1],0);s.buffer=r.buf;s.playbackRate.value=rate;g.gain.value=M().id==='tired'?.42:.62;s.connect(g).connect(c.destination);q.bus=g;q.src=s;const len=r.buf.duration/rate,t0=performance.now()+60;s.start(c.currentTime+.06);media(len);clearTimeout(hideWords.t);words_=setInterval(()=>{const k=(performance.now()-t0)/1000*rate;showTo(b,reached(r.at,k));if(k>r.buf.duration)finish()},40)}).catch(()=>{if(mineStill())finish()})}
function hushUp(){const q=saying;saying=null;clearInterval(words_);clearTimeout(hideWords.t);if(!q)return;try{if(q.bus){q.bus.gain.setTargetAtTime(0,au.currentTime,.03);q.src.stop(au.currentTime+.2)}}catch(e){}}
