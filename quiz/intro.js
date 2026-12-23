// The words about Peter in silence, then the opening show: scenes and music run from one clock
{
const BEAT=.4,BAR=1.6,PRE=25.8,FIN=20.8,WIN=9.6,END=PRE+33.6;
let ctx=null,out=null,run=null;

const N=(n,o)=>440*2**((({c:0,d:2,e:4,f:5,g:7,a:9,b:11})[n]+12*(o+1)-69)/12);
const up=(f,s)=>f*2**(s/12);

// Instruments
function kit(c,dest){
  const len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),da=buf.getChannelData(0);
  for(let i=0;i<len;i++)da[i]=Math.random()*2-1;
  const env=(t,g,d,a=.004)=>{const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0008,t+d);e.connect(dest);return e};
  const osc=(type,f,t,d,to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+d+.05);return o};
  const noise=(t,d,g,type,f,q=.7)=>{const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=buf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(env(t,g,d));s.start(t,Math.random());s.stop(t+d+.05);return b};
  const k={
    kick:t=>osc('sine',150,t,.3,env(t,.9,.3)).frequency.exponentialRampToValueAtTime(42,t+.16),
    snare(t,g=.4){noise(t,.17,g,'highpass',1500);osc('triangle',190,t,.1,env(t,g*.6,.1))},
    hat:(t,g=.12)=>noise(t,.05,g,'highpass',8000),
    crash:(t,g=.4)=>noise(t,1.8,g,'highpass',4200),
    timp:(t,f)=>osc('sine',f*1.25,t,.7,env(t,.8,.7)).frequency.exponentialRampToValueAtTime(f,t+.07),
    bass(t,f,d){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=700;l.connect(env(t,.34,d));osc('sawtooth',f,t,d,l);osc('square',f/2,t,d,l)},
    brass(t,fs,d,g=.13){
      const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=1.5;l.frequency.setValueAtTime(500,t);l.frequency.linearRampToValueAtTime(4200,t+.05);l.frequency.exponentialRampToValueAtTime(1100,t+d);
      const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.02);e.gain.setValueAtTime(g,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);l.connect(e).connect(dest);
      for(const f of fs)for(const x of [-7,6])osc('sawtooth',f,t,d,l).detune.value=x;
    },
    bell(t,f,g=.1){osc('sine',f*2,t,.5,env(t,g,.5));osc('sine',f*5.4,t,.2,env(t,g*.4,.2))},
    whoop(t,a,b,d,g=.22){const e=env(t,g,d*1.4,.03),o=osc('triangle',a,t,d,e);o.frequency.exponentialRampToValueAtTime(b,t+d)},
    boing(t){const o=osc('triangle',160,t,.5,env(t,.45,.5));for(let i=1;i<10;i++)o.frequency.linearRampToValueAtTime(160+(i%2?190:40)*(1-i/11),t+i*.05)},
    honk(t){k.brass(t,[N('f',3),N('b',3)*.97],.16,.2);k.brass(t+.2,[N('f',3)*.94,N('b',3)*.92],.34,.2)}
  };
  return k;
}

// Silence under the words until "fun!", as [time, play] pairs
function prelude(k){
  const s=[],at=(t,f)=>s.push([t,f]);
  at(24.6,()=>{k.brass(24.6,[N('c',3),N('e',4),N('g',4),N('c',5)],.9,.1);k.crash(24.6,.25);k.kick(24.6)});
  for(let i=0;i<8;i++)at(24.7+i*.09,()=>k.bell(24.7+i*.09,up(N('c',5),[0,4,7,12,16,19,24,28][i]),.09));
  return s;
}

// Eight bars of tune and a last chord, starting at time T
function finale(k,at,T){
  // Finale: eight bars
  const bars=['c','a','f','g','c','a','f','g'],minor={a:1};
  bars.forEach((n,b)=>{
    const t=T+b*BAR,r=N(n,2),ch=[N(n,3),up(N(n,3),minor[n]?3:4),up(N(n,3),7),N(n,4)];
    for(let q=0;q<4;q++){
      const u=t+q*BEAT;
      at(u,()=>{k.kick(u);k.bass(u,q%2?up(r,7):r,.2);if(q%2)k.snare(u)});
      at(u+.2,()=>{k.bass(u+.2,r*2,.15);k.brass(u+.2,ch,.13,.075);k.hat(u+.2,.2)});
    }
    if(b%2===0)at(t,()=>k.crash(t,.35));
  });
  const tune=[[0,'g',4,1],[1,'c',5,1],[2,'e',5,1],[3,'g',5,2],[5,'e',5,1],[6,'g',5,2],[8,'a',5,1.5],[10,'g',5,1],[11,'e',5,1],[12,'c',5,3],[16,'f',5,1],[17,'f',5,1],[18,'a',5,2],[20,'g',5,1],[21,'f',5,1],[22,'e',5,2],[24,'d',5,1],[25,'e',5,1],[26,'f',5,1],[27,'d',5,1],[28,'g',5,1.5],[30,'b',5,1.5]];
  for(let p=0;p<2;p++)for(const [e,n,o,d] of tune){
    const t=T+p*6.4+e*.2,f=N(n,o);
    at(t,()=>{k.brass(t,p?[f,up(f,-5),f/2]:[f,f/2],d*.2,p?.12:.15);k.bell(t,f,p?.09:.05)});
  }
  at(T+12.8,()=>{k.crash(T+12.8,.5);k.kick(T+12.8);k.timp(T+12.8,65);k.brass(T+12.8,[N('c',3),N('g',3),N('c',4),N('e',4),N('g',4),N('c',5)],1.8,.11);k.bass(T+12.8,N('c',2),1.6)});
  at(T+14.7,()=>k.honk(T+14.7));
}

// Drum roll and hits for the places, then the tune for the winners
function winScore(k){
  const s=[],at=(t,f)=>s.push([t,f]);
  for(let t=0;t<WIN-.1;t+=.055)at(t,()=>k.snare(t,.04+.24*(t/WIN)**3));
  [0,2.4,4.8,7.2].forEach((t,i)=>at(t,()=>{k.timp(t,[98,87,82,73][i]);k.crash(t,.2);if(i===1||i===2)k.brass(t,[N('c',4),N('e',4),N('g',4)].map(f=>up(f,i*2)),.5,.1)}));
  at(8.7,()=>k.whoop(8.7,220,1700,.85));
  finale(k,at,WIN);
  return s;
}

// The show's tune, as [time, play] pairs
function score(k){
  const s=[],at=(t,f)=>s.push([t,f]);
  const maj=(f,seven)=>[f,up(f,4),up(f,7),seven?up(f,10):up(f,12)];
  // Drum roll behind the curtain
  for(let t=0;t<6.3;t+=.055)at(t,()=>k.snare(t,.05+.2*(t/6.3)**2));
  [0,1.6,3.2,4.8].forEach((t,i)=>{at(t,()=>k.timp(t,i%2?73:98));at(t,()=>k.crash(t,.18))});
  at(4,()=>k.honk(4));at(5.6,()=>k.whoop(5.6,250,1500,.75));
  // Ten rounds, one step higher each time
  for(let i=0;i<10;i++){
    const t=6.4+i*.8,f=up(N('c',3),i);
    at(t,()=>{k.brass(t,maj(f*2,1),.34);k.crash(t,.16);k.kick(t);k.bass(t,f/2,.36)});
    at(t+.4,()=>{k.snare(t+.4);k.bass(t+.4,f*.75,.3)});
    at(t+.6,()=>k.brass(t+.6,maj(f*2,1),.13,.1));at(t+.6,()=>k.kick(t+.6));
    for(let h=0;h<4;h++)at(t+h*.2,()=>k.hat(t+h*.2));
  }
  at(6.9,()=>k.bell(6.9,N('c',6)));at(7.3,()=>k.boing(7.3));at(9.7,()=>k.whoop(9.7,300,1300,.4,.14));at(10.5,()=>k.whoop(10.5,1200,300,.4,.14));at(13.7,()=>k.boing(13.7));
  // Four stops
  [['e',14.4],['a',16],['d',17.6],['g',19.2]].forEach(([n,t],i)=>{
    at(t,()=>{k.kick(t);k.crash(t,.4);k.timp(t,70);k.brass(t,maj(N(n,3),1).concat(N(n,4)),.55,.12);k.bass(t,N(n,2),.5)});
    if(i<3)for(let j=0;j<7;j++)at(t+.65+j*.1,()=>k.bell(t+.65+j*.1,up(N('c',5),[0,2,4,5,7,9,11][j]),.07));
  });
  at(19.9,()=>k.honk(19.9));
  for(let j=0;j<4;j++)at(20.4+j*.1,()=>{k.snare(20.4+j*.1,.3+j*.05);k.timp(20.4+j*.1,120-j*15)});
  finale(k,at,FIN);
  return s.sort((a,b)=>a[0]-b[0]);
}
// Notes are moved so that the piece starts at time t0 of the audio clock
function play(c,t0,from,win){
  const g=c.createGain(),p=c.createDynamicsCompressor(),v=c.createGain();g.gain.value=.62;v.gain.value=.72;p.threshold.value=-14;p.ratio.value=5;g.connect(p).connect(v).connect(c.destination);
  const k=kit(c,g),later=d=>new Proxy(k,{get:(k,n)=>(t,...r)=>k[n](t+d,...r)});
  const s=win?winScore(later(t0)).sort((a,b)=>a[0]-b[0]):[...prelude(later(t0)),...score(later(t0+PRE)).map(([t,f])=>[t+PRE,f])].sort((a,b)=>a[0]-b[0]);let i=s.findIndex(x=>x[0]>=from),timer;
  if(i<0)i=s.length;
  const pump=()=>{while(i<s.length&&s[i][0]+t0<c.currentTime+.6)s[i++][1]();if(i<s.length)timer=setTimeout(pump,150)};
  if(c instanceof OfflineAudioContext)s.slice(i).forEach(x=>x[1]());else pump();
  return()=>{clearTimeout(timer);g.gain.setTargetAtTime(0,c.currentTime,.08);setTimeout(()=>g.disconnect(),600)};
}

const CUP='<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 26H8q0 34 32 38M90 26h22q0 34-32 38" fill="none" stroke="#c98a0c" stroke-width="8"/><path d="M26 12h68q2 58-34 62-36-4-34-62z" fill="#f6b91c"/><path d="M76 12h18q2 58-34 62 20-14 16-62z" fill="#d9990f"/><path d="M36 20q0 28 10 40" stroke="#fff2c0" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="12" rx="34" ry="5" fill="#ffd968"/><path d="M54 72h12v16H54z" fill="#c98a0c"/><path d="M38 88h44l6 12H32z" fill="#f6b91c"/><path d="M26 100h68v14H26z" fill="#1c1420"/><path d="m60 26 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/></svg>';
function stop(){if(!run)return;run.quiet?.();run.dead=true;run.hush?.();run.el.remove();run=null}

function start(rounds,from,win){
  stop();
  const el=document.createElement('div'),t0=performance.now()-from*1000,me=run={el};
  el.id='show';document.body.append(el);
  const now=()=>(performance.now()-t0)/1000;
  const sound=()=>{if(!me.hush&&!me.dead&&now()<(win?WIN+13:END))me.hush=play(ctx,ctx.currentTime-now()+.05,now()+.05,win)};
  el.innerHTML='<div class="cur cl"></div><div class="cur cr"></div><div class="pel"></div><div class="spot s1"></div><div class="spot s2"></div><div id="act" style="inset:0;z-index:1"></div><div id="talk" style="inset:0;z-index:7"></div><div class="words"></div><canvas></canvas>';
  const act=el.querySelector('#act'),talk=el.querySelector('#talk');
  const say=(t,long)=>{talk.innerHTML=t?`<div class="say ${long?'long':''}" style="position:absolute"><span>${t}</span></div>`:''};

  const words=el.querySelector('.words'),line=(t,c='')=>{words.innerHTML=`<p class="${c}">${t}</p>`};
  const quiet=[
    [1,()=>{words.innerHTML='<p class="name">Peter, Dad, Taid,</p><p class="also">the original Quizmaster,</p><p class="later">will be much missed…</p>'}],
    [9,()=>line('But I know he would have loved the thought of leaving this to bamboozle us…')],
    [15,()=>line('The most important thing is (really) not the score…')],
    [19.8,()=>line('What he would have wanted above all else is that we have…')],
    [24.6,()=>{line('fun!','fun');cannons(60)}],
    [PRE,()=>{words.remove();el.classList.remove('hush')}]
  ];
  if(win)words.remove();else el.classList.add('hush');

  // Confetti
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),bits=[],cols=['#cf3219','#f6b91c','#f49ab4','#1261ad','#08746c','#93cfea','#fff','#5a1c48'];
  const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();
  const burst=(x,y,n,dir,pow)=>{if(document.body.classList.contains('tv'))n=Math.ceil(n/3);for(let i=0;i<n&&bits.length<420;i++){const a=dir+(Math.random()-.5)*1.1,v=(.45+Math.random()*.75)*pow*innerHeight;bits.push({x:x*innerWidth,y:y*innerHeight,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:6+Math.random()*innerHeight*.014,r:Math.random()*6,w:(Math.random()-.5)*14,c:cols[i%cols.length]})}};
  const cannons=(n=70)=>{burst(0,1,n,-1.05,1.5);burst(1,1,n,-2.09,1.5)};

  const names=a=>a.map(n=>n.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)).join(' and ');
  const winCues=()=>{
    const [first,second,third]=win,c=[[0,()=>say('The scores are in…')]];
    if(third)c.push([2.4,()=>say(`<small>In third place</small>${names(third)}`,1)]);
    if(second)c.push([4.8,()=>say(`<small>In second place</small>${names(second)}`,1)]);
    c.push([7.2,()=>say(first.length>1?'And it’s a draw!':'And the winner is…')]);
    c.push([WIN,()=>{
      say('');el.classList.add('open');
      const all=first.join(' and '),word=Math.max(...all.split(/\s+/).map(w=>w.length)),k=lines=>Math.max(7,word+1,all.length>13?Math.ceil(all.length/lines)+3:all.length);
      const n=names(first),row=rounds.map(r=>`<i style="--c:${r.c}">${r.art}</i>`).join('');
      act.innerHTML=`<div class="fin champ" style="position:absolute"><div class="rays"></div><div class="cup">${CUP}</div><h1 style="--k:${k(2)};--m:${k(3)}"><span>${n}</span></h1><h3>Champions of Peter’s Christmas Quiz 2026</h3><div class="conga">${row+row}</div></div>`;
      cannons(130);
    }]);
    for(let b=1;b<60;b++)c.push([WIN+b*(b<9?BAR:BAR*2),()=>cannons(b<9?60:35)]);
    c.push([WIN+12.8,()=>{cannons(110);burst(.5,.5,120,-1.57,1.3)}]);
    return c;
  };
  const cues=[
    [0,()=>say('Ladies and gentlemen')],...['Griffiths','(and Griffiths Thomas),','Foleys,','Loughlins,','Bishtis…'].map((n,i,a)=>[1.6+i*BEAT,()=>{
      if(!i)say(a.map(x=>`<i>${x}</i>`).join(' '),1);
      talk.querySelectorAll('i')[i].className='in';
    }]),
    [4.3,()=>say('And whoever is still on mute',1)],[5.4,()=>say('Please welcome…')],
    [6.4,()=>{say('');el.classList.add('open');cannons(50)}],
    ...rounds.map((r,i)=>[6.4+i*.8,()=>{act.innerHTML=`<div class="rnd m${i}" style="position:absolute;--c:${r.c};--t:${r.t}"><div class="rays"></div><b>${i+1}</b>${r.art}<p>${r.n}</p></div>`}]),
    ...[['10','rounds','#1261ad','#fff'],['100','questions','#f6b91c','#1c1420'],['10','of Peter’s favourite films','#cf3219','#fff'],['0','Googling','#1c1420','#fff']].map(([b,p,c,t],i)=>[14.4+i*BAR,()=>{act.innerHTML=`<div class="stat" style="position:absolute;--c:${c};--t:${t}"><b>${b}</b><p class="${p.length>12?'long':''}">${p}</p></div>`;burst(.5,.6,50,-1.57,1)}]),
    [FIN,()=>{
      const row=rounds.map(r=>`<i style="--c:${r.c}">${r.art}</i>`).join('');
      act.innerHTML=`<div class="fin" style="position:absolute"><div class="rays"></div><h1><em>Peter’s Christmas</em>${[...'QUIZ'].map((c,i)=>`<span style="animation-delay:${i*.2}s,${3+i*.2}s">${c}</span>`).join('')}<div>${[...'2026'].map((c,i)=>`<span style="animation-delay:${.8+i*.2}s,${3.8+i*.2}s">${c}</span>`).join('')}</div></h1><div class="conga">${row+row}</div></div>`;
      cannons();
    }],
    ...[1,2,3,4,5,6,7].map(b=>[FIN+b*BAR,()=>cannons(45)]),
    [27.2,()=>{act.firstElementChild.insertAdjacentHTML('beforeend','<p><span>Iechyd da!</span></p>')}],
    [33.6,()=>{cannons(110);burst(.5,.5,120,-1.57,1.3)}]
  ];
  if(win)cues.splice(0,cues.length,...winCues());else{cues.forEach(c=>{c[0]+=PRE});cues.push(...quiet)}cues.sort((a,b)=>a[0]-b[0]);
  let i=0,prev=now();
  if(win){if(from>WIN){i=cues.findIndex(c=>c[0]===WIN);el.classList.add('open')}}
  else if(from>PRE+FIN){i=cues.findIndex(c=>c[0]===PRE+FIN);el.classList.add('open');el.classList.remove('hush');words.remove()}
  else if(from>PRE)i=cues.findIndex(c=>c[0]===PRE);
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tick=()=>{
    if(me.dead)return;
    const t=now(),dt=Math.min(.05,t-prev);prev=t;
    while(i<cues.length&&cues[i][0]<=t)cues[i++][1]();
    if(cv.width!==innerWidth||cv.height!==innerHeight)size();
    g.clearRect(0,0,cv.width,cv.height);
    if(calm)bits.length=0;
    for(let j=bits.length;j--;){
      const b=bits[j];b.vy+=innerHeight*1.1*dt;b.vx*=1-1.1*dt;b.vy*=1-.9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt;
      if(b.y>innerHeight+40&&b.vy>0){bits.splice(j,1);continue}
      g.save();g.translate(b.x,b.y);g.rotate(b.r);g.scale(1,Math.cos(b.r*2));g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66);g.restore();
    }
    requestAnimationFrame(tick);
  };
  tick();
  if(from<(win?WIN+13:END)){
    wake();
    if(ctx.state==='running')sound();
    else{
      const b=document.createElement('button');b.className='snd';b.textContent='Tap for sound';el.append(b);
      ctx.addEventListener('statechange',()=>{if(ctx.state==='running'){b.remove();sound()}});
      b.onclick=wake;
    }
  }
}
function wake(){ctx=ctx||new AudioContext();if(ctx.state!=='running')ctx.resume().catch(()=>{})}
// ---- The pretend restart: the computer refuses, sings and makes the screen malfunction
const SONG=13.4,B=.36;
// Each note: word, pitch, octave, beats, vowel, hiss at the start
const TUNE=[['Dai','g',4,3,'ei'],['sy,','e',4,3,'i','s'],['Dai','c',4,3,'ei'],['sy,','g',3,3,'i','s'],['give','a',3,1,'I'],['me','b',3,1,'i'],['your','c',4,1,'o'],['an','a',3,2,'a'],['swer,','c',4,1,'er','s'],['do.','g',3,6,'u','t'],
 ['I’m','d',4,3,'ai'],['half','g',4,3,'a','h'],['cra','e',4,3,'ei','k'],['zy,','c',4,3,'i','s'],['all','a',3,1,'o'],['for','b',3,1,'o','h'],['the','c',4,1,'er'],['love','d',4,2,'a'],['of','e',4,1,'o'],['you.','d',4,5,'u'],
 ['It','e',4,1,'I'],['won’t','f',4,1,'o'],['be','e',4,1,'i'],['a','d',4,1,'er'],['sty','g',4,2,'ai','s'],['lish','e',4,1,'I'],['mar','d',4,1,'a'],['riage…','c',4,3,'I']];
const LINES=[[0,4],[4,10],[10,14],[14,20],[20,28]];
// Times, with the last line slowing down and sinking
const NOTES=(()=>{let t=SONG;return TUNE.map((n,i)=>{const k=Math.max(0,i-20),slow=1+k*.24,d=n[3]*B*slow,o={w:n[0],t,d,f:up(N(n[1],n[2]),-k*k*.2),v:n[4],hiss:n[5],last:i===TUNE.length-1};t+=d;return o})})();
const CRACK=NOTES[NOTES.length-1].t+NOTES[NOTES.length-1].d-.9,HALEND=CRACK+8;
const VOW={ei:[430,2050,2600],i:[300,2250,2950],I:[400,1900,2550],o:[460,850,2700],u:[330,850,2300],a:[700,1200,2550],ai:[680,1350,2550],er:[490,1350,1700]};
function halScore(c,dest,t0){
  const k=kit(c,dest),s=[],at=(t,f)=>s.push([t,()=>f(t+t0)]);
  at(2.3,t=>k.bell(t,N('c',5),.12));
  for(let i=0;i<9;i++)at(2.8+i*.24,t=>k.bell(t,N('g',4),.03));
  at(5.1,t=>{k.whoop(t,520,38,1.5,.35);k.timp(t+.9,50)});
  at(6,t=>k.brass(t,[55,82.5],6.6,.05));
  for(const n of NOTES)at(n.t,t=>{
    const m=c.createGain(),end=t+n.d*(n.last?1:.94);
    m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(.95,t+.05);m.gain.setValueAtTime(.95,end-.07);m.gain.linearRampToValueAtTime(0,end);m.connect(dest);
    VOW[n.v].forEach((f,i)=>{const b=c.createBiquadFilter(),g=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=[7,11,12][i];g.gain.value=[1,.55,.3][i];b.connect(g).connect(m);
      const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(n.f,t);if(n.last)o.frequency.exponentialRampToValueAtTime(n.f*.35,end);o.connect(b);o.start(t);o.stop(end+.05)});
    if(n.hiss){const e=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),l=c.createBuffer(1,c.sampleRate*.09,c.sampleRate),da=l.getChannelData(0);for(let i=0;i<da.length;i++)da[i]=(Math.random()*2-1)*(1-i/da.length);e.buffer=l;b.type='highpass';b.frequency.value=n.hiss==='h'||n.hiss==='k'?1500:5000;g.gain.value=.16;e.connect(b).connect(g).connect(dest);e.start(t)}
  });
  // Oom-pah-pah under the first two lines
  const ch=['c','c','f','c','f','f','c','c','g','c','c','c','f','g','g','g'];
  ch.forEach((n,b)=>{const t=SONG+b*3*B,r=N(n,2);at(t,u=>k.bass(u,r,.25));for(const p of [1,2])at(t+p*B,u=>{k.bell(u,up(r*4,4),.028);k.bell(u,up(r*4,7),.028)})});
  // Two glitches, static, the set switching off, then the test tone
  for(const [d,n] of [[0,4],[.8,8]])for(let i=0;i<n;i++)at(CRACK+d+i*.085,t=>{k.snare(t,.16+i*.02);k.brass(t,[55*(1+i%3),58*(1+i%2)],.07,.13)});
  for(let i=0;i<9;i++)at(CRACK+1.7+i*.24,t=>k.crash(t,.12));
  at(CRACK+3.9,t=>{k.whoop(t,1900,40,.35,.3);k.kick(t)});
  at(CRACK+5.1,t=>{for(let i=0;i<3;i++)k.whoop(t+i*.62,880,880,.4,.07)});
  return s.sort((a,b)=>a[0]-b[0]);
}
function halPlay(c,t0,from){
  const g=c.createGain(),p=c.createDynamicsCompressor(),v=c.createGain();g.gain.value=.9;v.gain.value=.8;p.threshold.value=-16;p.ratio.value=5;g.connect(p).connect(v).connect(c.destination);
  const s=halScore(c,g,t0);let i=s.findIndex(x=>x[0]>=from),timer;if(i<0)i=s.length;
  const pump=()=>{while(i<s.length&&s[i][0]+t0<c.currentTime+.6)s[i++][1]();if(i<s.length)timer=setTimeout(pump,150)};
  if(c instanceof OfflineAudioContext)s.slice(i).forEach(x=>x[1]());else pump();
  return()=>{clearTimeout(timer);g.gain.setTargetAtTime(0,c.currentTime,.05);setTimeout(()=>g.disconnect(),400)};
}
const BRAIN='<svg viewBox="0 0 300 170" aria-hidden="true"><defs><radialGradient id="iris"><stop offset="0" stop-color="#eaffff"/><stop offset=".3" stop-color="#7fe9f5"/><stop offset=".72" stop-color="#1794b3"/><stop offset="1" stop-color="#05303c"/></radialGradient><clipPath id="almond"><path d="M10 85Q150-45 290 85 150 215 10 85z"/></clipPath></defs><g class="lids"><path d="M10 85Q150-45 290 85 150 215 10 85z" fill="#dff3f4"/><g clip-path="url(#almond)"><g class="iris"><circle cx="150" cy="85" r="59" fill="url(#iris)"/>'+Array.from({length:24},(_,i)=>`<path d="M150 58V31" stroke="#05303c" stroke-width="2" opacity=".45" transform="rotate(${i*15} 150 85)"/>`).join('')+'<circle class="mouth" cx="150" cy="85" r="24" fill="#02090c"/><circle cx="170" cy="64" r="9" fill="#fff"/></g><path d="M0 0h300v30Q150-10 0 60z" fill="#02090c" opacity=".35"/></g><path d="M10 85Q150-45 290 85 150 215 10 85z" fill="none" stroke="#1ba8c9" stroke-width="5"/></g></svg>';
function hal(from,name){
  stop();
  const el=document.createElement('div'),t0=performance.now()-from*1000,me=run={el},now=()=>(performance.now()-t0)/1000;
  el.id='show';el.className='hal';document.body.append(el);
  el.innerHTML=`<div class="desk"><div class="btn">Restart quiz</div><div class="load"><i></i></div><svg class="ptr" viewBox="0 0 24 30"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="#1c1420" stroke-width="2"/></svg></div><div class="brain">${BRAIN}<p></p></div><canvas width="192" height="108"></canvas><div class="bars"><div>${['#c8c8c8','#c9b52b','#2fb5b0','#35a83a','#b23bb0','#c4302b','#2b3fc0'].map(c=>`<i style="background:${c}"></i>`).join('')}</div><b>Please stand by</b></div>`;
  const cap=el.querySelector('.brain p'),mouth=el.querySelector('.mouth');
  const speak=t=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.82;u.pitch=.75;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}};
  me.quiet=()=>{try{speechSynthesis.cancel()}catch{}};
  const line=(a,b)=>{cap.innerHTML=TUNE.slice(a,b).map((n,i)=>`<span>${n[0]}${/^(Dai|an|cra|sty|mar)$/.test(n[0])?'':' '}</span>`).join('')};
  const cues=[
    [2.3,()=>el.classList.add('press')],
    [5.1,()=>el.classList.add('dark')],
    [6.4,()=>{cap.textContent=`I’m afraid I can’t do that, ${name}.`;speak(cap.textContent)}],
    [10.2,()=>{cap.textContent='I need cheese too.';speak(cap.textContent)}],
    [SONG-.4,()=>{cap.textContent='';el.classList.add('sing')}],
    ...LINES.map(([a,b])=>[NOTES[a].t-.05,()=>line(a,b)]),
    ...NOTES.map((n,i)=>[n.t,()=>{const l=LINES.find(l=>i<l[1]);cap.children[i-l[0]]?.classList.add('on');mouth.style.transitionDuration='.08s';mouth.style.transform=`scale(${'ai a o ei'.includes(n.v)?1.75:1.4})`;setTimeout(()=>{mouth.style.transform=''},n.d*750)}]),
    [CRACK,()=>{
      el.classList.add('c1');
      const b=el.querySelector('.brain');
      [[0,22],[22,40],[40,55],[55,74],[74,100]].forEach(([a,z],n)=>{const c=b.cloneNode(true);c.classList.add('slice');c.style.cssText=`clip-path:inset(${a}% 0 ${100-z}% 0);--x:${[7,-11,15,-6,10][n]}vw;--d:-${n*.17}s`;el.insertBefore(c,b.nextSibling)});
    }],
    [CRACK+.45,()=>el.classList.remove('c1')],[CRACK+.8,()=>el.classList.add('c1','c2')],
    [CRACK+1.7,()=>{el.classList.remove('c1','c2');el.classList.add('fuzz');fuzz=true}],
    [CRACK+3.9,()=>{fuzz=false;el.classList.add('off')}],
    [CRACK+5,()=>{el.classList.remove('fuzz','off');el.classList.add('standby')}]
  ].sort((a,b)=>a[0]-b[0]);
  // Grey static, redrawn twelve times a second with little contrast
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),im=g.createImageData(192,108);
  let i=0,fuzz=false,drawn=0;
  const tick=()=>{
    if(me.dead)return;
    while(i<cues.length&&cues[i][0]<=now())cues[i++][1]();
    if(fuzz&&performance.now()-drawn>80){drawn=performance.now();for(let p=0;p<im.data.length;p+=4){const v=70+Math.random()*95;im.data[p]=im.data[p+1]=im.data[p+2]=v;im.data[p+3]=255}g.putImageData(im,0,0)}
    requestAnimationFrame(tick);
  };
  tick();
  const sound=()=>{if(!me.hush&&!me.dead&&now()<HALEND)me.hush=halPlay(ctx,ctx.currentTime-now()+.05,now()+.05)};
  wake();if(ctx.state==='running')sound();else ctx.addEventListener('statechange',()=>{if(ctx.state==='running')sound()});
}
// Three rings of a dinner bell
function bell(){
  if(ctx?.state!=='running')return;
  const g=ctx.createGain(),k=(g.gain.value=1.6,g.connect(ctx.destination),kit(ctx,g));
  for(let i=0;i<9;i++)k.bell(ctx.currentTime+.05+Math.floor(i/3)*.75+i%3*.12,up(N('c',5),[0,4,7][i%3]),.16);
}
// A line of Jingle Bells in two halves, for the sound check
function jingle(half,c,t0){
  if(!c){wake();if(ctx.state!=='running')return false;c=ctx;t0=ctx.currentTime+.05}
  const g=c.createGain(),k=kit(c,g);g.gain.value=1.5;g.connect(c.destination);
  const n=half===1?[['e',0,1],['e',1,1],['e',2,2],['e',4,1],['e',5,1],['e',6,2]]:[['e',0,1],['g',1,1],['c',2,1.5],['d',3.5,.5],['e',4,4]];
  for(const [p,b,d] of n){const t=t0+b*.3;k.bell(t,N(p,5),.16);k.brass(t,[N(p,4),N(p,5)],d*.28,.1)}
  for(let b=0;b<8;b+=2){k.bass(t0+b*.3,N(b%4?'g':'c',2),.3);k.hat(t0+b*.3+.3,.2)}
  return true;
}
window.quizIntro={jingle,hal,halPlay,HALEND,start,stop,wake,play,bell,END};
}
