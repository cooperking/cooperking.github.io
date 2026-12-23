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
function stop(){if(!run)return;run.dead=true;run.hush?.();run.el.remove();run=null}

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
  const burst=(x,y,n,dir,pow)=>{for(let i=0;i<n&&bits.length<420;i++){const a=dir+(Math.random()-.5)*1.1,v=(.45+Math.random()*.75)*pow*innerHeight;bits.push({x:x*innerWidth,y:y*innerHeight,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:6+Math.random()*innerHeight*.014,r:Math.random()*6,w:(Math.random()-.5)*14,c:cols[i%cols.length]})}};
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
// Three rings of a dinner bell
function bell(){
  if(ctx?.state!=='running')return;
  const g=ctx.createGain(),k=(g.gain.value=1.6,g.connect(ctx.destination),kit(ctx,g));
  for(let i=0;i<9;i++)k.bell(ctx.currentTime+.05+Math.floor(i/3)*.75+i%3*.12,up(N('c',5),[0,4,7][i%3]),.16);
}
window.quizIntro={start,stop,wake,play,bell,END};
}
