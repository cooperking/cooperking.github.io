(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='99fd128218'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('99fd128218'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Opening words in silence, then the opening show: scenes and music run from one clock
{
const BRIEF=1.4,BEAT=.4,BAR=1.6,{PRE,END,SHORT}=window.QZ.opening,FIN=20.8,WIN=9.6;
let run=null;

// Music comes from audio files on one player, which the tap on Join unlocks and silent mode doesn't mute
const player=new Audio(),files={};
let unlocked=false,active=false,busy=()=>false;
player.preload='auto';
const path=n=>files[n]||`music-${n}.mp3`;
// Every file is fetched whole when the page opens, the longest wait first
let loading=false;
async function load(){
  if(loading)return;loading=true;
  for(const n of ['intro','jingle','bell','hal','win'])await fetched(n);
}
// The music of the opening and the pretend restart that this quiz has, before the rest
async function want(l){for(const n of l)if(n&&!files[n])await fetched(n)}
const asked_=new Set();
async function fetched(n){
  if(asked_.has(n))return;asked_.add(n);
  for(let k=0;k<4&&!files[n];k++){
    try{const r=await fetch(`music-${n}.mp3`);if(!r.ok)throw 0;files[n]=URL.createObjectURL(await r.blob())}
    catch{await new Promise(r=>setTimeout(r,1500*(k+1)))}
  }
}
function wake(){
  if(active){if(player.paused)player.play().then(()=>{unlocked=true}).catch(()=>{});return}
  if(unlocked||!player.paused)return;
  try{if(navigator.audioSession)navigator.audioSession.type=window.quizCalling||(()=>{try{return parent!==window&&parent.quizCalling}catch{}})()?'play-and-record':'playback'}catch{}
  player.src='blank.mp3';player.play().then(()=>{unlocked=true}).catch(()=>{});
}
// Plays a file alongside the scenes, and starts it again if the device interrupts it.
// Small differences move the scenes, not the music. The whole file is used once it's here; until then nothing plays before `hold` seconds
function track(name,now,shift,len,blocked,quiet=[0,0],hold=0){
  let dead=false,using='',moved=-9;active=true;
  const sync=()=>{
    if(dead)return;
    const t=now(),whole=files[name];
    if(t>=len){if(!player.paused&&t>len+1)player.pause();return}
    if(!using&&!whole&&t<hold)return;
    if(!using||(using==='part'&&whole&&(t<hold||player.readyState<3))){using=whole?'whole':'part';player.pause();player.src=path(name)}
    if(t>quiet[0]&&t<quiet[1])return;
    if(player.paused){player.currentTime=Math.max(0,t);player.play().then(()=>document.querySelector('.snd')?.remove()).catch(e=>{if(e.name==='NotAllowedError')blocked?.()});return}
    if(player.readyState<3||player.seeking)return;
    const d=player.currentTime-t;
    if(Math.abs(d)>1.5){if(t-moved>6){moved=t;player.currentTime=t}}
    else if(Math.abs(d)>.2)shift(d);
  };
  sync();const timer=setInterval(sync,500);
  return()=>{dead=true;active=false;clearInterval(timer);player.pause()};
}
function once(name){if(run||busy())return;player.src=path(name);player.play().catch(()=>{})}
const jingle=()=>once('jingle'),bell=()=>once('bell');

const N=(n,o)=>440*2**((({c:0,d:2,e:4,f:5,g:7,a:9,b:11})[n]+12*(o+1)-69)/12);
const up=(f,s)=>f*2**(s/12);

const CUP='<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 26H8q0 34 32 38M90 26h22q0 34-32 38" fill="none" stroke="#c98a0c" stroke-width="8"/><path d="M26 12h68q2 58-34 62-36-4-34-62z" fill="#f6b91c"/><path d="M76 12h18q2 58-34 62 20-14 16-62z" fill="#d9990f"/><path d="M36 20q0 28 10 40" stroke="#fff2c0" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="12" rx="34" ry="5" fill="#ffd968"/><path d="M54 72h12v16H54z" fill="#c98a0c"/><path d="M38 88h44l6 12H32z" fill="#f6b91c"/><path d="M26 100h68v14H26z" fill="#1c1420"/><path d="m60 26 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/></svg>';
function stop(){if(!run)return;run.quiet?.();run.dead=true;run.hush?.();run.el.remove();run=null}

const MEDAL=(n,c,d)=>`<svg class="medal" viewBox="0 0 100 120" aria-hidden="true"><path fill="#cf3219" d="M22 2h24l12 44H36z"/><path fill="#fff" d="M78 2H54L42 46h22z"/><circle cx="50" cy="78" r="38" fill="${c}"/><circle cx="50" cy="78" r="29" fill="none" stroke="${d}" stroke-width="4"/><text x="50" y="93" text-anchor="middle" font-family="Jost,sans-serif" font-weight="800" font-size="42" fill="#1c1420">${n}</text></svg>`;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),QZ=window.QZ;
const {lead,length}=QZ.opening;
// The quiz this page is showing, from its address
const room=()=>((/[?&]preview=([A-Z]{5})/i.exec(location.search)||/^#([A-Z]{5})/i.exec(location.hash)||[])[1]||'').toUpperCase();
// cfg: the quizmaster's words. rounds: name, colours and picture of each. win: the winning teams, for the winners' show
function start(cfg,from,win){
  stop();
  const rounds=(cfg.rounds||[]).slice(0,40).map(r=>({n:esc(r.n),c:QZ.hue(r.c?.[0]),t:QZ.hue(r.c?.[1]),art:QZ.art(+r.a)})),talkFirst=lead(cfg);
  // The clock starts part of the way through the quiet when there are few opening words
  const short=!win&&!!cfg.short,opens=short?PRE+SHORT:PRE;
  // brief: a small game's winner is named within two seconds, and its people dance
  if(win&&cfg.brief)from+=WIN-BRIEF;
  if(!win)from=Math.min(END+1,from+(short?opens:PRE-talkFirst.q));
  const el=document.createElement('div'),me=run={el};
  let t0=performance.now()-from*1000;
  el.id='show';document.body.append(el);
  const now=()=>(performance.now()-t0)/1000;
  const sound=()=>{
    me.hush=track(win?'win':'intro',now,d=>{t0-=d*1000},win?WIN+14.5:END+1.5,()=>{
      if(me.dead||el.querySelector('.snd'))return;
      const b=document.createElement('button');b.className='snd';b.textContent='Tap for sound';el.append(b);
      b.onclick=()=>{b.remove();player.currentTime=now();player.play().catch(()=>{})};
    },[0,0],win?0:PRE-3);
  };
  el.innerHTML='<div class="cur cl"></div><div class="cur cr"></div><div class="pel"></div><div class="spot s1"></div><div class="spot s2"></div><div id="act" style="inset:0;z-index:1"></div><div id="talk" style="inset:0;z-index:7"></div><div class="words">'+QZ.scene(cfg.theme)+'<div></div></div><canvas></canvas>';
  const act=el.querySelector('#act'),talk=el.querySelector('#talk');
  const look=QZ.lookOf(cfg.theme);
  const over=(e,box)=>()=>e.scrollWidth>e.clientWidth+1||e.offsetHeight>box.clientHeight-parseFloat(getComputedStyle(box).paddingTop)*2+1;
  // Makes lettering fit its place, measured with everything standing still
  const fit=(e,test,min)=>{el.classList.add('still');QZ.shrink(e,test,min);el.classList.remove('still')};
  const say=(t,long)=>{talk.innerHTML=t?`<div class="say ${long?'long':''}" style="position:absolute"><span>${t}</span></div>`:'';const b=talk.firstElementChild;if(b)fit(b.firstElementChild,over(b.firstElementChild,b),20)};

  const words=el.querySelector('.words'),line=(t,c='')=>{words.lastElementChild.innerHTML=`<p class="${c}">${t}</p>`};
  const quiet=[[PRE,()=>{words.remove();el.classList.remove('hush')}]];
  {let t=PRE-talkFirst.q+1;talkFirst.w.forEach((l,i)=>{const last=i===talkFirst.w.length-1,big=last&&l.t.length<9;quiet.push([t,()=>{line(esc(l.t),big?'fun':i?'':'name');if(big)cannons(60)}]);t+=l.d})}
  if(win||short)words.remove();else el.classList.add('hush');

  const {burst,cannons,flutter}=paper(el.querySelector('canvas'),cfg.theme);

  // The look's own things, bouncing at the sides
  const toys=()=>`<div class="side">${[0,1,2,1,2,0].map((k,i)=>`<i style="--i:${i}"><svg viewBox="0 0 100 100" aria-hidden="true">${QZ.toys(look)[k]}</svg></i>`).join('')}</div>`;
  const names=a=>a.map(esc).join(' and ');
  const winCues=()=>{
    const [first,second,third]=win,c=cfg.brief?[[WIN-BRIEF,()=>{say(first.length>1?'It’s a draw!':'And the winner is…');el.classList.add('hold')}]]:[[0,()=>say('The scores are in…')]];
    if(!cfg.brief){if(third)c.push([2.4,()=>say(`${MEDAL(3,'#d98a4a','#9c5a26')}<small>In third place</small>${names(third)}`,1)]);
    if(second)c.push([4.8,()=>say(`${MEDAL(2,'#d5dbe8','#8d97ab')}<small>In second place</small>${names(second)}`,1)]);
    c.push([7.2,()=>{say(first.length>1?'And it’s a draw!':'And the winner is…');el.classList.add('hold')}])}
    c.push([WIN,()=>{
      say('');el.classList.add('open');
      const n=names(first),row=cfg.brief?.length?Array.from({length:Math.ceil(10/cfg.brief.length)*cfg.brief.length},(_,i)=>{const w=String(cfg.brief[i%cfg.brief.length]),[c,t]=QZ.theme(cfg.theme).pal[(w.length*7+w.charCodeAt(0))%10];return`<i class="who" style="--c:${c};--i:${t}">${esc([...w.replace(/^the /i,'')][0]||'').toUpperCase()}</i>`}).join(''):Array.from({length:Math.max(10,rounds.length)},(_,i)=>rounds[i%rounds.length]||{c:'#1261ad',art:QZ.art(14)}).map(r=>`<i style="--c:${r.c}">${r.art}</i>`).join('');
      act.innerHTML=`<div class="fin champ" style="position:absolute"><div class="rays"></div><div class="cup">${CUP}</div>${toys()}<div class="mid"><h1><span>${n}</span></h1><h3>${esc(cfg.champs||(cfg.sides==='people'?first.length>1?'Winners of':'Winner of':'Champions of'))} ${esc(cfg.title)}</h3></div><div class="conga">${row+row}</div></div>`;
      me.refit=()=>{const m=act.querySelector('.mid');if(!m)return;const h=m.firstElementChild;fit(m.lastElementChild,()=>m.lastElementChild.offsetHeight>m.clientHeight*.36,16);fit(h,()=>m.scrollHeight>m.clientHeight+1||h.scrollWidth>h.clientWidth+1,22)};
      me.refit();
      me.won=performance.now();cannons(130);
    }]);
    for(let b=1;b<60;b++)c.push([WIN+b*(b<9?BAR:BAR*2),()=>cannons(b<9?60:35)]);
    c.push([WIN+12.8,()=>{cannons(110);burst(.5,.5,120,-1.57,1.3)}]);
    return c;
  };
  const who=(cfg.names||[]).map(t=>String(t).trim()).filter(Boolean).slice(0,12),gap=Math.min(BEAT*1.5,2.4/Math.max(1,who.length));
  const shown=rounds.length?rounds:[{n:esc(cfg.title),c:'#1261ad',t:'#fff',art:QZ.art(14)}];
  // With only a few rounds they go round again, so that each change stays on the beat
  const turns=shown.length>=5?shown.length:Math.min(10,shown.length*Math.ceil(5/shown.length)),every=8/turns;
  const count=(cfg.rounds||[]).length,questions=+cfg.questions||0,clips=+cfg.clips||0,pal=QZ.theme(cfg.theme).pal;
  const stats=[[count,count===1?'round':'rounds'],[questions,questions===1?'question':'questions'],clips?[clips,clips===1?'bonus question':'bonus questions']:null,[cfg.n||'0',cfg.what||'']].filter(s=>s&&s[1]);
  const word=[...String(cfg.word||'QUIZ').slice(0,12)],year=[...String(cfg.year||'').slice(0,12)],top=String(cfg.top||'').slice(0,40);
  const spell=(w,at)=>w.map((c,i)=>`<span style="animation-delay:${at+i*.2}s,${at+3+i*.2}s">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  // A picture of the quizmaster's own takes the first place among the numbers
  const shot=!short&&cfg.pic?.id&&QZ.src(room(),{k:'pic',id:cfg.pic.id});if(shot){new Image().src=shot;stats.unshift(null);if(stats.length>4)stats.pop()}
  const hello=esc(cfg.hello||(who.length?'Ladies and gentlemen':'Are you ready?')),t0_=short?SHORT:0,after=short?1.2:1.6,each=short?Math.min(.4,1.4/Math.max(1,who.length)):gap;
  const cues=[
    [t0_,()=>say(hello,hello.length>24)],...who.map((n,i,a)=>[t0_+after+i*each,()=>{
      if(!i)say(a.map(x=>`<i>${esc(x)}</i>`).join(a.length<4?'<br>':' '),1);
      const t=talk.querySelectorAll('i')[i];if(t)t.className='in';
    }]),
    ...(short?who.length?[]:[[SHORT+1.6,()=>say(esc(cfg.title||''),1)]]:[...(cfg.late?[[4.3,()=>say(esc(cfg.late),1)]]:[]),[5.4,()=>say(esc(cfg.welcome||'Please welcome…'),String(cfg.welcome||'').length>20)]]),
    [6.4,()=>{say('');el.classList.add('open');cannons(50)}],
    ...Array.from({length:turns},(_,i)=>{const k=i%shown.length,r=shown[k];return[6.4+i*every,()=>{act.innerHTML=`<div class="rnd m${i%10} ${r.n.length>26?'long':''}" style="position:absolute;--c:${r.c};--t:${r.t}"><div class="rays"></div><b>${k+1}</b>${r.art}<p>${r.n}</p></div>`;const p=act.querySelector('p');fit(p,()=>p.scrollWidth>p.clientWidth+1||p.offsetHeight>innerHeight*.3,20)}]}),
    ...stats.map((s,i)=>[14.4+i*6.4/stats.length,()=>{
      if(!s){act.innerHTML=`<div class="stat shot" style="position:absolute"><div class="rays"></div><figure><img src="${shot}" alt=""></figure>${cfg.picline?`<p class="${String(cfg.picline).length>12?'long':''}">${esc(cfg.picline)}</p>`:''}</div>`;return}
      const [b,p]=s,[c,t]=pal[(i*3+1)%10];act.innerHTML=`<div class="stat" style="position:absolute;${QZ.tones(c,t)}">${QZ.scene(look)}${QZ.badge(look,'back')}<b class="${String(b).length>3?'small':''}">${esc(b)}</b><p class="${p.length>12?'long':''}">${esc(p)}</p></div>`;burst(.5,.6,50,-1.57,1)}]),
    [FIN,()=>{
      say('');el.classList.add('open');
      const row=Array.from({length:Math.max(10,shown.length)},(_,i)=>shown[i%shown.length]).map(r=>`<i style="--c:${r.c}">${r.art}</i>`).join('');
      act.innerHTML=`<div class="fin" style="position:absolute"><div class="rays"></div><h1 class="${word.length>5||year.length>7?'w':''} ${year.length?'':'noyear'}" style="--l:${Math.max(word.length,year.length*.62)};--e:${Math.max(8,top.length)}">${top?`<em class="${top.length>18?'long':''}">${esc(top)}</em>`:''}${spell(word,0)}<div>${spell(year,.8)}</div></h1>${toys()}<div class="conga">${row+row}</div></div>`;
      cannons();
    }],
    ...[1,2,3,4,5,6,7].map(b=>[FIN+b*BAR,()=>cannons(45)]),
    ...(cfg.end?[[27.2,()=>{act.firstElementChild.insertAdjacentHTML('beforeend',`<p class="${cfg.end.length>16?'long':''}"><span>${esc(cfg.end)}</span></p>`)}]]:[]),
    [33.6,()=>{cannons(110);burst(.5,.5,120,-1.57,1.3)}]
  ];
  if(win)cues.splice(0,cues.length,...winCues());else{if(short)cues.splice(0,cues.length,...cues.filter(c=>c[0]>=SHORT));cues.forEach(c=>{c[0]+=PRE});if(!short)cues.push(...quiet)}cues.sort((a,b)=>a[0]-b[0]);
  let i=0,prev=now();
  if(win){if(from>WIN){i=cues.findIndex(c=>c[0]===WIN);el.classList.add('open')}}
  else if(from>PRE+FIN){i=cues.findIndex(c=>c[0]===PRE+FIN);el.classList.add('open');el.classList.remove('hush');words.remove()}
  else if(from>opens)i=cues.findIndex(c=>c[0]===opens);
  const tick=()=>{
    if(me.dead)return;
    const t=now(),dt=Math.min(.05,t-prev);prev=t;
    while(i<cues.length&&cues[i][0]<=t)cues[i++][1]();
    flutter(dt);requestAnimationFrame(tick);
  };
  tick();
  if(from<(win?WIN+13:END))sound();
}
// Confetti on a canvas of its own. flutter draws it, dt seconds on
function paper(cv,theme){
  const g=cv.getContext('2d'),bits=[],cols=[...QZ.theme(theme).pal.map(p=>p[0]).slice(0,8),'#fff'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tv=document.body.classList.contains('tv'),px=tv?.5:1,size=()=>{cv.width=Math.round(innerWidth*px);cv.height=Math.round(innerHeight*px)};size();let clean=true;
  const burst=(x,y,n,dir,pow)=>{if(tv)n=Math.ceil(n/3);for(let i=0;i<n&&bits.length<420;i++){const a=dir+(Math.random()-.5)*1.1,v=(.45+Math.random()*.75)*pow*innerHeight;bits.push({x:x*innerWidth,y:y*innerHeight,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:6+Math.random()*innerHeight*.014,r:Math.random()*6,w:(Math.random()-.5)*14,c:cols[i%cols.length]})}};
  const cannons=(n=70)=>{burst(0,1,n,-1.05,1.5);burst(1,1,n,-2.09,1.5)};
  const flutter=dt=>{
    if(cv.width!==Math.round(innerWidth*px)||cv.height!==Math.round(innerHeight*px))size();
    if(calm)bits.length=0;
    if(!clean)g.clearRect(0,0,cv.width,cv.height);clean=!bits.length;
    for(let j=bits.length;j--;){
      const b=bits[j];b.vy+=innerHeight*1.1*dt;b.vx*=1-1.1*dt;b.vy*=1-.9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt;
      if(b.y>innerHeight+40&&b.vy>0){bits.splice(j,1);continue}
      {const f=Math.cos(b.r*2),c=Math.cos(b.r)*px,s=Math.sin(b.r)*px;g.setTransform(c,s,-s*f,c*f,b.x*px,b.y*px);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66)}
    }
    g.setTransform(1,0,0,1,0,0);
  };
  return{burst,cannons,flutter};
}
// A stage for the shows in shows.js: one clock, the music on it and what happens when. o: cls, theme, html, file, len (of the music), words (opening words that come before it, in silence), cues(tools)
function stage(from,o){
  stop();const q=o.words?.q||0,el=document.createElement('div'),me=run={el};let t0=performance.now()-from*1000;const now=()=>(performance.now()-t0)/1000-q;
  el.id='show';el.className=o.cls;document.body.append(el);el.innerHTML=`${o.html}${q?`<div class="words">${QZ.scene(o.theme)}<div></div></div>`:''}<canvas class="paper"></canvas>`;
  const p=paper(el.querySelector('.paper'),o.theme),words=el.querySelector('.words'),snd=()=>{
    if(now()<o.len)me.hush=track(o.file,now,d=>{t0-=d*1000},o.len,()=>{
      if(me.dead||el.querySelector('.snd'))return;const b=document.createElement('button');b.className='snd';b.textContent='Tap for sound';el.append(b);b.onclick=()=>{b.remove();player.currentTime=Math.max(0,now());player.play().catch(()=>{})};
    })};
  // Lettering is measured with everything standing still
  const fit=(e,test,min=14)=>{if(!e)return;el.classList.add('still');QZ.shrink(e,test,min);el.classList.remove('still')};
  const cues=[...o.cues({el,$:s=>el.querySelector(s),fit,...p,now,say:t=>speak(t),dead:()=>me.dead}),[0,()=>{words?.remove();el.classList.remove('hush')}]].sort((a,b)=>a[0]-b[0]);
  if(q){el.classList.add('hush');let t=1-q;o.words.w.forEach((l,i)=>{const big=i===o.words.w.length-1&&l.t.length<9;cues.push([t,()=>{if(!words.isConnected)return;words.lastElementChild.innerHTML=`<p class="${big?'fun':i?'':'name'}">${esc(l.t)}</p>`;if(big)p.cannons(60)}]);t+=l.d});cues.sort((a,b)=>a[0]-b[0])}
  me.quiet=()=>{try{speechSynthesis.cancel()}catch{}};let i=0,prev=now(),on=false;
  const tick=()=>{
    if(me.dead)return;const t=now(),dt=Math.min(.05,t-prev);prev=t;if(!on&&t>=0){on=true;snd()}
    while(i<cues.length&&cues[i][0]<=t)cues[i++][1](t);
    p.flutter(dt);requestAnimationFrame(tick);
  };
  tick();
}
const speak=t=>{if(player.muted)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.82;u.pitch=.75;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}};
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
const BRAIN='<svg viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="glow"><stop offset="0" stop-color="#8fdcff" stop-opacity=".75"/><stop offset=".45" stop-color="#2f8fe0" stop-opacity=".28"/><stop offset="1" stop-color="#2f8fe0" stop-opacity="0"/></radialGradient><radialGradient id="core"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#e3f6ff"/><stop offset="1" stop-color="#7ccaff"/></radialGradient></defs><circle class="mouth" cx="150" cy="150" r="104" fill="url(#glow)"/><circle class="core" cx="150" cy="150" r="42" fill="url(#core)"/></svg>';
function hal(from,name,want){
  stop();
  let t0=performance.now()-from*1000;
  const el=document.createElement('div'),me=run={el},now=()=>(performance.now()-t0)/1000;
  el.id='show';el.className='hal';document.body.append(el);
  el.innerHTML=`<div class="desk"><div class="btn">Restart quiz</div><div class="load"><i></i></div><svg class="ptr" viewBox="0 0 24 30"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="#1c1420" stroke-width="2"/></svg></div><div class="brain">${BRAIN}<p></p></div><canvas width="192" height="108"></canvas><div class="bars"><div>${['#c8c8c8','#c9b52b','#2fb5b0','#35a83a','#b23bb0','#c4302b','#2b3fc0'].map(c=>`<i style="background:${c}"></i>`).join('')}</div><b>Please stand by</b></div>`;
  const cap=el.querySelector('.brain p'),mouth=el.querySelector('.mouth');
  me.quiet=()=>{try{speechSynthesis.cancel()}catch{}};
  const line=(a,b)=>{cap.innerHTML=TUNE.slice(a,b).map((n,i)=>`<span>${n[0]}${/^(Dai|an|cra|sty|mar)$/.test(n[0])?'':' '}</span>`).join('')};
  const cues=[
    [2.3,()=>el.classList.add('press')],
    [5.1,()=>el.classList.add('dark')],
    [6.4,()=>{cap.textContent=`I’m afraid I can’t do that, ${name}.`;speak(cap.textContent)}],
    [10.2,()=>{cap.textContent=want||'I need a break too.';speak(cap.textContent)}],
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
  if(from<HALEND)me.hush=track('hal',now,d=>{t0-=d*1000},HALEND+.5,null,[6.1,SONG-.3]);
}
// Keeps the winners above whatever covers the bottom of the screen. n: its height. people: whether everyone's pictures are there
function above(n,people){
  const e=run?.el;if(!e||!run.refit||run.foot===n+'/'+people+innerWidth+'x'+innerHeight)return;run.foot=n+'/'+people+innerWidth+'x'+innerHeight;
  e.style.setProperty('--foot',n+'px');e.classList.toggle('people',!!people||n>innerHeight*.25);if(performance.now()-run.won>1200)e.classList.add('landed');run.refit();
}
window.quizIntro={stage,want,CUP,above,length,setBusy(f){busy=f},active:()=>active,lead,PRE,player,files,jingle,bell,load,wake,hal,HALEND,start,stop,END};
}
