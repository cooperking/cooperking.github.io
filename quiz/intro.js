// The words about Peter with quiet music, then the opening show: scenes and music run from one clock
{
const BEAT=.4,BAR=1.6,PRE=27.2,END=PRE+32;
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
    piano(t,f,g=.2,d=3){osc('sine',f,t,d,env(t,g,d,.012));osc('triangle',f,t,d*.6,env(t,g*.35,d*.6,.012));osc('sine',f*2,t,d*.4,env(t,g*.25,d*.4,.012))},
    pad(t,fs,d){const l=c.createBiquadFilter(),e=c.createGain();l.type='lowpass';l.frequency.value=900;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.055,t+1);e.gain.setValueAtTime(.055,t+d-.6);e.gain.linearRampToValueAtTime(0,t+d+.5);l.connect(e).connect(dest);for(const f of fs)for(const x of [-4,4])osc('triangle',f,t,d+.5,l).detune.value=x},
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

// Quiet music under the words, as [time, play] pairs
function prelude(k){
  const s=[],at=(t,f)=>s.push([t,f]),L=3.4,e=L/8;
  const ch=[['c','g','e'],['a','e','c'],['f','c','a'],['g','d','b'],['c','g','e'],['f','c','a'],['g','d','b']];
  const tune=[[[2,'g',4],[4,'c',5],[6,'e',5]],[[0,'e',5],[4,'d',5],[6,'c',5]],[[0,'a',4],[4,'c',5],[6,'f',5]],[[0,'e',5],[3,'d',5],[6,'b',4]],[[0,'c',5],[4,'e',5],[6,'g',5]],[[0,'a',5],[3,'g',5],[6,'f',5]],[[0,'e',5],[3,'d',5]]];
  ch.forEach(([r,f,h],b)=>{
    const t=.6+b*L,o=r==='c'?3:2,up5=r==='c'||r==='f'?o+(r==='f'?1:0):3,low=N(r,o);
    at(t,()=>k.pad(t,[low,N(f,3),N(h,3),N(r,3)],L));
    [low,N(f,up5),low*2,N(h,r==='c'?4:3),low*2,N(f,up5)].forEach((n,i)=>at(t+i*e,()=>k.piano(t+i*e,n,i?.09:.15)));
    for(const [q,n,oc] of tune[b])at(t+q*e,()=>k.piano(t+q*e,N(n,oc),.2));
  });
  at(24.6,()=>{k.brass(24.6,[N('c',3),N('e',4),N('g',4),N('c',5)],.9,.1);k.crash(24.6,.25);k.kick(24.6)});
  for(let i=0;i<8;i++)at(24.7+i*.09,()=>k.bell(24.7+i*.09,up(N('c',5),[0,4,7,12,16,19,24,28][i]),.09));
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
  // Three stops
  [['a',14.4],['d',16],['g',17.6]].forEach(([n,t],i)=>{
    at(t,()=>{k.kick(t);k.crash(t,.4);k.timp(t,70);k.brass(t,maj(N(n,3),1).concat(N(n,4)),.55,.12);k.bass(t,N(n,2),.5)});
    if(i<2)for(let j=0;j<7;j++)at(t+.65+j*.1,()=>k.bell(t+.65+j*.1,up(N('c',5),[0,2,4,5,7,9,11][j]),.07));
  });
  at(18.3,()=>k.honk(18.3));
  for(let j=0;j<4;j++)at(18.8+j*.1,()=>{k.snare(18.8+j*.1,.3+j*.05);k.timp(18.8+j*.1,120-j*15)});
  // Finale: eight bars
  const bars=['c','a','f','g','c','a','f','g'],minor={a:1};
  bars.forEach((n,b)=>{
    const t=19.2+b*BAR,r=N(n,2),ch=[N(n,3),up(N(n,3),minor[n]?3:4),up(N(n,3),7),N(n,4)];
    for(let q=0;q<4;q++){
      const u=t+q*BEAT;
      at(u,()=>{k.kick(u);k.bass(u,q%2?up(r,7):r,.2);if(q%2)k.snare(u)});
      at(u+.2,()=>{k.bass(u+.2,r*2,.15);k.brass(u+.2,ch,.13,.075);k.hat(u+.2,.2)});
    }
    if(b%2===0)at(t,()=>k.crash(t,.35));
  });
  const tune=[[0,'g',4,1],[1,'c',5,1],[2,'e',5,1],[3,'g',5,2],[5,'e',5,1],[6,'g',5,2],[8,'a',5,1.5],[10,'g',5,1],[11,'e',5,1],[12,'c',5,3],[16,'f',5,1],[17,'f',5,1],[18,'a',5,2],[20,'g',5,1],[21,'f',5,1],[22,'e',5,2],[24,'d',5,1],[25,'e',5,1],[26,'f',5,1],[27,'d',5,1],[28,'g',5,1.5],[30,'b',5,1.5]];
  for(let p=0;p<2;p++)for(const [e,n,o,d] of tune){
    const t=19.2+p*6.4+e*.2,f=N(n,o);
    at(t,()=>{k.brass(t,p?[f,up(f,-5),f/2]:[f,f/2],d*.2,p?.12:.15);k.bell(t,f,p?.09:.05)});
  }
  at(32,()=>{k.crash(32,.5);k.kick(32);k.timp(32,65);k.brass(32,[N('c',3),N('g',3),N('c',4),N('e',4),N('g',4),N('c',5)],1.8,.11);k.bass(32,N('c',2),1.6)});
  at(33.9,()=>k.honk(33.9));
  return s.sort((a,b)=>a[0]-b[0]);
}
// Notes are moved so that the piece starts at time t0 of the audio clock
function play(c,t0,from){
  const g=c.createGain(),p=c.createDynamicsCompressor(),v=c.createGain();g.gain.value=.62;v.gain.value=.72;p.threshold.value=-14;p.ratio.value=5;g.connect(p).connect(v).connect(c.destination);
  const k=kit(c,g),later=d=>new Proxy(k,{get:(k,n)=>(t,...r)=>k[n](t+d,...r)});
  const s=[...prelude(later(t0)),...score(later(t0+PRE)).map(([t,f])=>[t+PRE,f])].sort((a,b)=>a[0]-b[0]);let i=s.findIndex(x=>x[0]>=from),timer;
  if(i<0)i=s.length;
  const pump=()=>{while(i<s.length&&s[i][0]+t0<c.currentTime+.6)s[i++][1]();if(i<s.length)timer=setTimeout(pump,150)};
  if(c instanceof OfflineAudioContext)s.slice(i).forEach(x=>x[1]());else pump();
  return()=>{clearTimeout(timer);g.gain.setTargetAtTime(0,c.currentTime,.08);setTimeout(()=>g.disconnect(),600)};
}

function stop(){if(!run)return;run.dead=true;run.hush?.();run.el.remove();run=null}

function start(rounds,from){
  stop();
  const el=document.createElement('div'),t0=performance.now()-from*1000,me=run={el};
  el.id='show';document.body.append(el);
  const now=()=>(performance.now()-t0)/1000;
  const sound=()=>{if(!me.hush&&!me.dead&&now()<END)me.hush=play(ctx,ctx.currentTime-now()+.05,now()+.05)};
  el.innerHTML='<div class="cur cl"></div><div class="cur cr"></div><div class="pel"></div><div class="spot s1"></div><div class="spot s2"></div><div id="act" style="inset:0;z-index:1"></div><div id="talk" style="inset:0;z-index:7"></div><div class="words"></div><canvas></canvas>';
  const act=el.querySelector('#act'),talk=el.querySelector('#talk');
  const say=(t,long)=>{talk.innerHTML=t?`<div class="say ${long?'long':''}" style="position:absolute"><span>${t}</span></div>`:''};

  const words=el.querySelector('.words'),line=(t,c='')=>{words.innerHTML=`<p class="${c}">${t}</p>`};
  const quiet=[
    [1,()=>{words.innerHTML='<p class="name">Peter, Dad, Taid</p><p class="later">will be much missed from the quiz this year…</p>'}],
    [9,()=>line('But I know he would have loved the thought of leaving this to bamboozle and entertain you…')],
    [16,()=>line('The most important thing is (really) not the score.')],
    [20.2,()=>line('What he would have wanted above all else was we had…')],
    [24.6,()=>{line('fun!','fun');cannons(60)}],
    [PRE,()=>{words.remove();el.classList.remove('hush')}]
  ];
  el.classList.add('hush');

  // Confetti
  const cv=el.querySelector('canvas'),g=cv.getContext('2d'),bits=[],cols=['#cf3219','#f6b91c','#f49ab4','#1261ad','#08746c','#93cfea','#fff','#5a1c48'];
  const size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();
  const burst=(x,y,n,dir,pow)=>{for(let i=0;i<n&&bits.length<420;i++){const a=dir+(Math.random()-.5)*1.1,v=(.45+Math.random()*.75)*pow*innerHeight;bits.push({x:x*innerWidth,y:y*innerHeight,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:6+Math.random()*innerHeight*.014,r:Math.random()*6,w:(Math.random()-.5)*14,c:cols[i%cols.length]})}};
  const cannons=(n=70)=>{burst(0,1,n,-1.05,1.5);burst(1,1,n,-2.09,1.5)};

  const cues=[
    [0,()=>say('Ladies and gentlemen')],[1.6,()=>say('Boys and girls')],[3.2,()=>say('And whoever is still on mute',1)],[4.8,()=>say('Please welcome…')],
    [6.4,()=>{say('');el.classList.add('open');cannons(50)}],
    ...rounds.map((r,i)=>[6.4+i*.8,()=>{act.innerHTML=`<div class="rnd m${i}" style="position:absolute;--c:${r.c};--t:${r.t}"><div class="rays"></div><b>${i+1}</b>${r.art}<p>${r.n}</p></div>`}]),
    ...[['10','rounds','#1261ad','#fff'],['100','questions','#f6b91c','#1c1420'],['0','Googling','#1c1420','#fff']].map(([b,p,c,t],i)=>[14.4+i*BAR,()=>{act.innerHTML=`<div class="stat" style="position:absolute;--c:${c};--t:${t}"><b>${b}</b><p>${p}</p></div>`;burst(.5,.6,50,-1.57,1)}]),
    [19.2,()=>{
      const row=rounds.map(r=>`<i style="--c:${r.c}">${r.art}</i>`).join('');
      act.innerHTML=`<div class="fin" style="position:absolute"><div class="rays"></div><h1><em>Peter’s Christmas</em>${[...'QUIZ'].map((c,i)=>`<span style="animation-delay:${i*.2}s,${3+i*.2}s">${c}</span>`).join('')}<div>${[...'2026'].map((c,i)=>`<span style="animation-delay:${.8+i*.2}s,${3.8+i*.2}s">${c}</span>`).join('')}</div></h1><div class="conga">${row+row}</div></div>`;
      cannons();
    }],
    ...[1,2,3,4,5,6,7].map(b=>[19.2+b*BAR,()=>cannons(45)]),
    [25.6,()=>{act.firstElementChild.insertAdjacentHTML('beforeend','<p><span>Let’s get quizzical</span></p>')}],
    [32,()=>{cannons(110);burst(.5,.5,120,-1.57,1.3)}]
  ];
  cues.forEach(c=>{c[0]+=PRE});cues.push(...quiet);cues.sort((a,b)=>a[0]-b[0]);
  let i=0,prev=now();
  if(from>PRE+19.2){i=cues.findIndex(c=>c[0]===PRE+19.2);el.classList.add('open');el.classList.remove('hush');words.remove()}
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
  if(from<END){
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
window.quizIntro={start,stop,wake,play,END};
}
