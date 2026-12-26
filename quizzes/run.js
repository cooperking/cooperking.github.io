// The quizmaster's page: moves through the running order, and sends players one screen at a time
(async()=>{
const $=i=>document.getElementById(i),{esc,API,media,each,theme,filled}=QZ,{plan:order,steps:stepsOf,partName,name:nameOf,who:whose,number,straight,tight,solo}=QZ.order;
const [,CODE,KEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t};
if(!CODE)return location.replace('quizmasters.html');
// Quizmasters sign in first. The controls inside the players' page open without
if(!new URLSearchParams(location.search).has('in')&&!localStorage.getItem('quiz-who'))return location.replace(`quizmasters.html?to=run#${CODE}-${KEY}`);
const asked=new URLSearchParams(location.search),inside=asked.has('in'),trial=asked.has('rehearse');
let z,saved,sync,role='main',people=[];
try{
  const r=await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}});
  if(r.status===403)return stop('This link doesn’t open a quiz any more. <a href="quizmasters.html">Go to your quizzes</a>');
  const o=await r.json();z=QZ.ready(o.quiz);saved=o.state;sync=o.sync;role=o.role||'main';people=trial?[]:o.masters||[];if(trial)saved=sync=null;
}catch{return stop('That didn’t get through. Check your connection and reload the page.')}
let many=people.length>0;
const boss=role==='main',called=id=>id==='main'?z.me||'the quizmaster':people.find(p=>p.id===id)?.n||'the quizmaster',Called=id=>{const n=called(id);return n[0].toUpperCase()+n.slice(1)};
if(!z.rounds.length)return stop(`This quiz has no questions yet. <a href="edit.html#${CODE}-${KEY}">Add some</a>`);
const R=z.rounds,WEAR=QZ.looks?.of?.(z)??z.theme,T=theme(WEAR),phones=z.answers==='phones',P=order(z).filter(g=>!trial||(g.r===undefined?boss:!z.rounds[g.r].hid)),steps=g=>stepsOf(z,g),name=g=>nameOf(z,g);
if(!P.some(g=>g.r!==undefined)&&trial)return stop(`You don’t have any questions to rehearse yet. <a href="edit.html#${CODE}-${KEY}">Write some</a>`);
// A quiz where everyone plays for themselves says player where others say team
const alone_=z.sides==='people',TM=alone_?'player':'team',TMS=TM+'s',NAMES=alone_?'Names':'Team names',no=i=>number(z,i);
const safe=(f,other)=>{try{return f()}catch(e){console.error(e);return other}},kindOf=q=>q?.y?safe(()=>QZ.kindOf(q),{})||{}:{};
const hue=r=>T.pal[(r.c|0)%10],rname=r=>r.name||`Round ${no(R.indexOf(r))}`;
const COLS=[...R.map((r,i)=>r.q.length&&!(trial&&r.hid)?{id:r.id,n:rname(r),c:hue(r),i}:null).filter(Boolean),...(R.some(r=>r.bonus)?[{id:'bonus',n:'Bonus questions',c:[T.acc,T.on]}]:[])];

// ---- State, shared by every control page of the quiz
const team=n=>({id:QZ.id(8),n:n||'',p:{}});
let S={p:0,i:0,pos:'',brk:false,mins:z.interval?.mins||5,len:5,end:0,teams:phones?[]:[team(),team()],marks:{},reach:{},pts:{},left:{},mt:{},shut:{},back:'',opts:{},led:{},tend:0,tlen:0,num:0,stage:1,phase:'',buzz:{},act:{},joker:{},auto:{},turns:{},fin:{},off:{},words:{},tfor:'',endfor:''};
let just=new Set(),shown=0,list=false,lead=false,clipAt=0,armed='',timer,gone=null,intro=0,hal=0,sound=0,hand=0,answers={},times={},only=true;
// What has been passed over in the question on the screen, and who has been picked to act
let passed=new Set(),chosen='',since=0;
let base=null;
// The service's clock, for a device whose own is wrong
let ahead=0;const tnow=()=>Date.now()+ahead;
// Changes sent to the service that it hasn't confirmed yet, each with its number and time. firm: the shared state without them. ghosts: those sent on a link that has gone, which may still arrive
let sent=[],mark=0,firm=null,ghosts=[],confirms=false;
// What any quizmaster can change at any time. The rest belongs to whoever has the controls
const ANY=['marks','pts','left','tp','tn','order'],any=l=>l.filter(([p])=>ANY.includes(p[0])),spot=o=>JSON.stringify(['pos','i','brk','shown','list','lead','stage','phase'].map(k=>o?.[k]));
const copy=o=>JSON.parse(JSON.stringify(o)),plainO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const turn=()=>trial?role:S.brk?'main':whose(z,P[S.p]||P[0]),mine=()=>turn()===role,known=rid=>{const r=R.find(r=>r.id===rid.replace(/^b-/,''));return!!r&&!r.hid};
const MORE=['stage','phase','buzz','act','joker','auto','turns','fin','off','words','tfor','endfor'];
function pack(){
  count();
  return{pos:P[S.p].id,i:S.i,brk:S.brk,mins:S.mins,len:S.len,end:S.end,shown,list,lead,clipAt,intro,hal,sound,hand,who:turn(),order:S.teams.map(t=>t.id),tn:Object.fromEntries(S.teams.map(t=>[t.id,t.n])),tp:Object.fromEntries(S.teams.map(t=>[t.id,t.p])),marks:S.marks,reach:S.reach,pts:S.pts,left:S.left,mt:S.mt,shut:S.shut,back:S.back,opts:S.opts,led:S.led,tend:S.tend,tlen:S.tlen,num:S.num,...Object.fromEntries(MORE.map(k=>[k,S[k]]))};
}
function unpack(o){
  // A place that has gone from the running order becomes the one before it
  const p=P.findIndex(g=>g.id===o.pos);S.num=o.num||0;S.p=p>=0?p:o.pos?Math.max(0,Math.min(S.num,P.length)-1):S.p;
  S.i=p>=0&&o.i||0;S.brk=!!o.brk;S.mins=o.mins||S.mins;S.len=o.len||5;S.end=o.end||0;S.back=o.back||'';S.tend=o.tend||0;S.tlen=o.tlen||0;
  shown=o.shown||0;list=!!o.list;lead=!!o.lead;clipAt=o.clipAt||0;intro=o.intro||0;hal=o.hal||0;sound=o.sound||0;hand=o.hand||0;
  S.teams=(o.order||[]).map(id=>({id,n:o.tn?.[id]||'',p:{...o.tp?.[id]}}));
  for(const k of ['marks','reach','pts','left','mt','shut','opts','led','buzz','act','joker','auto','turns','fin','off','words'])S[k]=copy(o[k]||{});
  S.stage=o.stage||1;S.phase=o.phase||'';S.tfor=o.tfor||'';S.endfor=o.endfor||'';
}
// The differences between two states, as places and their new values
function diff(a,b,at=[]){
  const l=[];
  for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){
    const x=a?.[k],y=b?.[k];
    if(plainO(y)&&(plainO(x)||x===undefined)&&at.length<3)l.push(...diff(x,y,[...at,k]));
    else if(JSON.stringify(x)!==JSON.stringify(y))l.push([[...at,k],y===undefined?null:y]);
  }
  return l;
}
function put(o,ops){for(const [path,v] of ops){let x=o;for(const k of path.slice(0,-1))x=plainO(x[k])?x[k]:(x[k]={});if(v===null)delete x[path.at(-1)];else x[path.at(-1)]=copy(v)}return o}
if(sync?.order){unpack(sync);base=copy(sync)}
else if(saved&&Array.isArray(saved.teams)){S={...S,mins:saved.mins||S.mins,teams:saved.teams,marks:saved.marks||{},reach:saved.reach||{}};const p=P.findIndex(g=>g.id===saved.pos);if(p>=0)S.p=p}
const where=()=>JSON.stringify([S.p,S.i,S.brk,S.end,S.len,S.mins,S.tend,shown,list,lead,clipAt,intro,hal,sound,hand,S.stage,S.phase,S.buzz,S.act,S.auto,S.off,S.words]);
const save=()=>{
  if(trial)count();
  if(!ready||!base)return;const n=pack(),all=diff(base,n),ops=role==='main'||!base.who||base.who===role?all:any(all);
  if(ops.length){++mark;if(confirms)sent.push([mark,ops,tnow()]);else if(firm)put(firm,ops);tell({ops,n:mark})}if(all.length)base=copy(n);
};
// What to put on top of the service's state after a gap: everything done here, or only marks, points and teams if another page has moved the quiz on meanwhile
function catchUp(now){
  const here=base?[...sent.flatMap(x=>x[1]),...diff(base,pack())]:[],was=copy(firm||{}),places=[spot(was),...sent.map(x=>spot(put(was,x[1])))];
  ghosts=[...ghosts,...sent.map(x=>[JSON.stringify(x[1]),tnow()])].filter(x=>tnow()-x[1]<9e4);sent=[];
  return[...late(),...(!firm||places.includes(spot(now))?here:any(here))];
}
// Marks and points that hadn't been sent when this page closed wait on this device for half an hour
const LATE=`quiz-late-${CODE}-${role}`;
function late(){try{const [at,l]=JSON.parse(localStorage.getItem(LATE))||[];localStorage.removeItem(LATE);return Date.now()-at<18e5?l:[]}catch{return[]}}
function putBy(){if(trial||!base)return;const l=any([...sent.flatMap(x=>x[1]),...(ready?[]:diff(base,pack()))]);if(l.length)try{localStorage.setItem(LATE,JSON.stringify([Date.now(),l]))}catch{}}
addEventListener('pagehide',putBy);document.addEventListener('visibilitychange',()=>{if(document.hidden)putBy()});
const disarm=()=>{clearTimeout(timer);armed=''};
// First press arms, second press within four seconds confirms
const confirmed=k=>{if(armed===k){disarm();return true}disarm();armed=k;timer=setTimeout(()=>{disarm();draw()},4000);return false};

// ---- Live link: only the screen being shown is sent, never an answer that hasn't been revealed
// A rehearsal has a preview of its own, which no other page listens to
const VIEW=trial?`${CODE}/r${QZ.id(6)}`:CODE;
const ch=new BroadcastChannel('quiz-maker-'+VIEW);
let frame=null,ws=null,seen=0,ready=false,players=0;
const tell=o=>{if(ready&&ws?.readyState===1)ws.send(JSON.stringify(o))};
const slim=m=>m?{k:m.k,id:m.id,...(m.from?{from:m.from}:{}),...(m.len?{len:m.len}:{}),...Object.fromEntries(['fx','rate','back'].filter(k=>m[k]).map(k=>[k,m[k]]))}:undefined;
const isClip=m=>m&&m.k!=='pic';
// Sounds, clips and pictures still to come, in order, for screens to fetch early
function coming(){
  const a=[],p=[];
  for(let i=S.p;i<P.length&&a.length<12;i++){
    const g=P[i],r=R[g.r];
    const q=g.t==='note'?[g.x]:g.t==='bonus'||g.t==='reveal'?[r.bonus]:g.t==='round'||(g.t==='answers'&&solo(r))?[...(g.t==='round'?r.eg:[]),...r.q]:[];
    for(const x of q){const m=media(x);if(!m)continue;const l=isClip(m)?a:p;if(!l.some(y=>y.id===m.id))l.push(slim(m))}
  }
  return{ahead:a.slice(0,12),pics:p.slice(0,40)};
}
const at=(t,r)=>P.findIndex(g=>g.t===t&&g.r===r);
// The choices of a multiple choice question
const choices=q=>Array.isArray(q?.o)&&q.o.filter(x=>String(x).trim()).length>1?q.o.map(String):null;
const withO=q=>choices(q)?{o:choices(q)}:{};
// Choices of the questions that have been asked are shared, so whoever has the controls can pass them on
function offered(rid,r,l,k){
  if(!r.hid&&l.some(choices))S.opts[rid]=l.map((q,i)=>i<k?choices(q):null);
  return S.opts[rid]?.some(Boolean)?{o:Array.from({length:k},(_,i)=>S.opts[rid][i]||null)}:{};
}
// Where a round's answers start to count: the place they are given, or the round itself when they come straight after each question
const given=i=>{const r=R[i];return r&&(straight(r)||S.fin[r.id]?.given)?at('round',i):at('answers',i)};
// The answers to another quizmaster's round may have been given in the round itself, which only its own page knows beforehand
const spent=g=>!!g&&g.t==='answers'&&!!R[g.r].hid&&!!S.fin[R[g.r].id]?.given;
const after_=p=>{let n=p+1;while(spent(P[n]))n++;return n},before_=p=>{let n=p-1;while(spent(P[n]))n--;return n};
const ridOf=g=>g.r===undefined?'':(g.t==='bonus'||g.t==='reveal'?'b-':'')+R[g.r].id;
const seedOf=(rid,q)=>`${CODE}/${rid}/${q}`,stagesOf=q=>q?.y?safe(()=>QZ.stages(q),1):1,phasesOf=q=>q?.y?safe(()=>QZ.phases(q),['ask'])||['ask']:['ask'];
// What players may see of a question of a newer kind before its answer
const partOf=(q,rid,i,stage)=>q?.y?safe(()=>QZ.ask(q,stage||stagesOf(q),seedOf(rid,i)),{}):{};
const asksOf=(rid,l,k)=>l.some(q=>q?.y)?{d:Array.from({length:k},(_,i)=>{const p=partOf(l[i],rid,i,here()[1].i===i&&rid===ridOf(here()[0])&&here()[0].t!=='reveal'?S.stage:0);return p.y?p:null})}:{};
// Rounds that can be answered on phones now
function opened(){
  if(!phones)return[];
  const o=[],[g,x]=here();
  R.forEach((r,i)=>{
    const a=at('round',i),b=at('answers',i);
    if(tight(r)&&!r.hid){
      if(a>=0&&S.p===a&&!hand){
        if(x.k==='q'){
          if(x.i+1>(S.reach[r.id]||0))S.reach[r.id]=x.i+1;const one={k:x.i+1,only:x.i};
          const k=kindOf(r.q[x.i]);
          // Nobody writes on a buzzer question, or before the team that is up has its secret
          if(!shown&&!S.fin[r.id]?.[x.i]&&!k.buzz&&!(k.secret&&!S.act.id))o.push({id:r.id,...one,...offered(r.id,r,r.q,x.i+1),...asksOf(r.id,r.q,x.i+1)});
          else if(!shown&&S.phase==='vote')o.push({id:'v-'+r.id,...one});
        }
        if(x.k==='stake')o.push({id:'s-'+r.id,k:x.i+1,only:x.i});
      }
      if(b>=0&&S.p>=b&&S.reach[r.id])S.shut[r.id]=1;
    }else{
      // Only what has been asked is open: a round or question that was passed over stays shut
      if(a>=0&&S.p===a&&!hand){const n=r.q.length,k=x.k==='ready'?0:!each(r)||x.k==='all'?n:x.k==='q'?x.i+1:0;if(k>(S.reach[r.id]||0))S.reach[r.id]=k}
      const k=S.reach[r.id];if(k&&a>=0&&(S.p>a||(S.p===a&&!hand))&&S.p<b&&!S.shut[r.id])o.push({id:r.id,k,...offered(r.id,r,r.q,k),...asksOf(r.id,r.q,k)});
      if(S.p>=b&&b>=0&&S.reach[r.id])S.shut[r.id]=1;
    }
    const c=at('bonus',i),d=at('reveal',i),e='b-'+r.id;if(d>=0&&S.p>=d&&S.reach[e])S.shut[e]=1;
    if(c>=0&&S.p===c&&!hand)S.reach[e]=1;
    if(c>=0&&S.reach[e]&&(S.p>c||(S.p===c&&!hand))&&S.p<d&&!S.shut[e]&&!S.fin[e]?.[0])o.push({id:e,k:1,...offered(e,r,[r.bonus],1),...asksOf(e,[r.bonus],1)});
    if(c>=0&&S.p===c&&!hand&&S.phase==='vote')o.push({id:'v-'+e,k:1,only:0});
  });
  if(z.joker&&g.t==='round'&&(x.k==='ready'||(x.k==='title'&&(solo(R[g.r])||R[g.r].late)))&&!hand)o.push({id:'joker',k:1});
  return o;
}
const begun=()=>R.flatMap((r,i)=>[...(at('round',i)>=0&&S.p>=at('round',i)?[{id:r.id,n:rname(r)}]:[]),...(r.bonus&&S.p>=at('bonus',i)?[{id:'b-'+r.id,n:`Bonus question ${no(i)}`}]:[])]);
// What every screen carries
const top_=()=>({v:1,title:z.title,theme:WEAR,phones,cams:!!z.cams,open:opened(),names:phones?begun():[],...(z.sides&&z.sides!=='teams'?{sides:z.sides}:{}),...(z.chat===false?{chat:false}:{})});
function show(f){
  if(!mine())return;const c=coming();
  frame={...top_(),...(many&&S.p?{next:R[P.slice(S.p+1).find(g=>g.t==='round')?.r]?.id}:{}),...c,...(S.tend&&['q','title','all'].includes(f.k)?{timer:{end:S.tend,len:S.tlen}}:{}),...f};
  const t=JSON.stringify(frame);if(t===show.last)return;show.last=t;
  ch.postMessage({frame});tell({frame});
  // The words go when the screen leaves their question, so they are sent again when it comes back
  if(!f.act)dealt='';else if(dealt==='')deal();
}
let dealt;
function deal(){const [g,x]=here(),q=asked_(g,x);if(!S.act.id||!q)return;dealt=S.act.id;tell({secret:{to:S.act.id,h:kindOf(q).name||'Your secret',t:String(q.x?.secret||q.a||'')}})}
const see=f=>{frame=f;show.last='';ch.postMessage({frame:f})};
function status(on){if(trial)return;$('st').className=on?'on':'';$('st').innerHTML=on?`${players}<span>&nbsp;${players===1?'player screen':'player screens'}</span>`:`Not connected. Players’ screens won’t change${why?`<small> (${esc(why)})</small>`:''}`}
let why='',step=0,began=0,pinged=0;
let other=false;
function connect(){
  step=0;began=tnow();
  const w=ws=new WebSocket(`${API.replace(/^http/,'ws')}/${other?'?live=':'live/'}${CODE}`);
  w.onopen=()=>{step=1;seen=tnow();ready=false;w.send(JSON.stringify({key:KEY}))};
  w.onmessage=e=>{
    seen=tnow();if(e.data==='pong')return;
    const m=JSON.parse(e.data);step=Math.max(step,m.host?3:2);
    if(m.rtc){call.hear(m.rtc);talkBar();return}
    if(m.host){
      ready=true;confirms=!!m.now;canCall=m.call;if(m.chats)msgs=m.chats.filter(c=>c.to!=='team');messages();answers=m.answers||{};times=m.times||{};stale();
      if(m.now){const d=m.now-Date.now();ahead=Math.abs(d)>2000?d:0;seen=tnow()}
      const mineToo=catchUp(m.sync||{});if(m.sync?.order){base=copy(m.sync);unpack(put(copy(m.sync),mineToo))}else base={};firm=copy(base);pinged=0;
      merge(m.teams);call.up(true);talkBar();status(true);show.last='';if(m.frame&&!mine())see(m.frame);draw();
      if(canCall&&z.cams&&!inside&&!call.state.on&&sessionStorage.getItem('quiz-call')===CODE)$('tjoin').click();
      return;
    }
    if(!ready)return;
    if(m.got){for(const x of sent)if(x[0]<=m.got)put(firm,x[1]);sent=sent.filter(x=>x[0]>m.got);if(!sent.length)try{localStorage.removeItem(LATE)}catch{}return}
    if(m.big){large=place_();const [g,x]=here();hint(g,x);return}
    if(m.react){cheer(m.react);return}
    if(m.buzz)return buzzed(m.buzz);
    if(m.chat)return heardMsg(m.chat);if(m.buzzer||(m.people&&!m.here))return;if(m.unsaid||m.unsay){msgs=msgs.filter(x=>x.id!==(m.unsaid||m.unsay));return messages()}
    if(m.ops){
      // This page's own changes, held up on a link it has left: they are put right again from here
      if(ghosts.some(x=>x[0]===JSON.stringify(m.ops))){put(base,m.ops);put(firm,m.ops);show.last='';return draw()}
      const was=where(),had=turn();
      put(base,m.ops);put(firm,m.ops);
      // The quiz has been changed and is at a place this page doesn't know
      if(base.pos&&!P.some(g=>g.id===base.pos)&&sessionStorage.getItem('quiz-place')!==base.pos){sessionStorage.setItem('quiz-place',base.pos);return location.reload()}
      unpack(base);stale();
      if(was!==where()){disarm();draw();if(had!==turn())changed()}else soon(m.ops.some(([p])=>['order','tn','tp'].includes(p[0])));
    }
    if(m.given){
      // A round has moved to another quizmaster. Its questions come with it for the one who has it now
      const g=m.given,r=R.find(r=>r.id===g.round),was=turn();people=g.people.map(p=>({...people.find(x=>x.id===p.id),...p}));many=people.length>0;
      if(!r)return location.reload();
      if(m.r){Object.assign(r,QZ.ready({rounds:[m.r]}).rounds[0]);delete r.hid;for(const t in m.answers)answers[t]={...answers[t],...m.answers[t]}}else if(role!==g.to)r.hid=true;
      r.by=g.to==='main'?undefined:g.to;r.was=g.was;if(claimed&&g.to===role)hand=0;claimed=false;if($('dlg').open)$('dlg').close();
      if(P[S.p].r===R.indexOf(r)&&!S.brk&&g.to!==role&&(was===role||boss))tell({frame:{...top_(),...over(P[S.p])}});
      show.last='';draw();if(was!==turn())changed();return;
    }
    if(m.here)return $('mix').hidden?choosePerson(m.here):mixHere((m.people||m.here).filter(p=>!p.tv));
    if(m.refused)return sure(`${esc(m.refused)} said no`,'','Ask someone else',()=>tell({here:true}),'Close');
    if(m.frame&&!mine())see(m.frame);
    if(m.edited){if(S.p===0&&!call.state.on&&$('names').hidden&&$('goto').hidden&&!$('dlg').open)location.reload();else $('fresh').hidden=false}
    if(m.cleared){answers={};times={};stale()}
    if('players'in m){players=m.players;status(true);if(mixed)soon()}
    if(m.teams&&merge(m.teams))draw();
    if(m.ans){((answers[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.t;if(m.ans.at!==undefined)((times[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.at;stale();soon()}
  };
  w.onclose=e=>{if(w===ws){if(!step)other=!other;why=e.reason||`code ${e.code}, step ${step}`;ready=false;call.up(false);talkBar();status(false);setTimeout(connect,1500)}};
}
// Teams that join on their own phones appear in the scores
function merge(l){
  let new_=false;
  for(const t of l||[]){const h=S.teams.find(x=>x.id===t.id);if(!h){const b=S.teams.find(x=>!x.n.trim()&&!Object.keys(x.p).length);if(b&&phones){b.id=t.id;b.n=t.n}else S.teams.push({id:t.id,n:t.n,p:{}});new_=true}else if(!h.n.trim()&&t.n){h.n=t.n;new_=true}}
  if(new_)save();return new_;
}
let later;const soon=table=>{clearTimeout(later);later=setTimeout(()=>{const f=document.activeElement;if(f?.closest?.('#grid'))totals();else if(table||!$('grid').hidden)draw();else notesOnly();save()},250)};
const relink=()=>{const w=ws;ws=null;w?.close();ready=false;call.up(false);status(false);connect()};
if(!trial)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ws&&(ws.readyState>1||tnow()-seen>12000))relink()});
// A link that has died without saying so is replaced: one that hasn't confirmed a change in five seconds, answered in seven, or opened in ten
setInterval(()=>{
  const now=tnow();if(!ws||trial)return;
  if(!ws.readyState)return now-began>10000&&relink();if(ws.readyState>1)return;
  if((sent[0]&&now-sent[0][2]>5000&&seen<=sent[0][2])||(pinged>seen&&now-pinged>7000))return relink();
  if(now-Math.max(pinged,seen)>8000){pinged=now;ws.send('ping')}
},1000);
ch.onmessage=e=>{
  if(e.data.hello&&frame)ch.postMessage({frame});
  if(e.data.ended&&e.data.ended===clipAt){clipAt=-clipAt;draw()}
};

// ---- Cameras and microphones: everyone's pictures, with the mute buttons
const slimPage=matchMedia('(max-width:700px),(max-height:500px)');let canCall=false,saidWhy='',pics=null;const showPics=()=>pics??(innerHeight>=700&&innerWidth>700);
const call=QuizCall({code:CODE,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:()=>false,boss:()=>true,changed:w=>{if(w==='full')saidWhy='The call is full.';talkBar()},
  buttons:(p,mine,t)=>p.host?'':`<button data-hold="${p.id}" aria-pressed="${t.held.includes(p.id)}" ${t.quiet?'disabled':''}>${t.held.includes(p.id)?'Unmute':'Mute'}</button><button data-hide="${p.id}" aria-pressed="${t.hidden.includes(p.id)}">${t.hidden.includes(p.id)?'Show':'Hide'}</button>`});
function talkBar(){
  if(!z.cams||trial)return;const s=call.state,up=inside&&slimPage.matches&&!s.quiet,n=s.people.filter(p=>!p.host).length;
  // On a phone, inside the players' page, muting is under More until everyone is muted
  if((($('tmute').parentNode!==$('tbar')))!==up)up?$('more').lastElementChild.prepend($('tmute')):$('tbar').prepend($('tmute'));
  // On a phone, the camera can be turned on from More once the quiz has started
  const start_=slimPage.matches&&!inside&&!s.on&&S.p>0;if(($('tjoin').parentNode!==$('tbar'))!==start_)start_?$('more').lastElementChild.prepend($('tjoin')):$('tbar').prepend($('tjoin'));
  $('talk').hidden=(up&&!s.team)||(start_&&!saidWhy);$('tjoin').hidden=inside||s.on||!canCall||!ready;$('tpics').hidden=!s.on||!s.people.length;$('tpics').textContent=showPics()?'Hide pictures':'Show pictures';$('faces').classList.toggle('away',!showPics());
  for(const i of ['tmute','tmic','tcam'])$(i).hidden=!s.on;$('tvisit').hidden=!s.team||!mine()||!phones||alone_||(!s.on&&!inside);$('tvisit').textContent=s.visit?`Leave ${nameById(s.visit)||'them'}`:'Visit a team';$('tvisit').classList.toggle('visiting',!!s.visit);if(inside)$('tmute').hidden=!s.people.length;$('tmic').hidden=!s.on||!s.has;
  $('tmute').textContent=s.quiet?'Unmute everyone':'Mute everyone';$('tmute').classList.toggle('quiet',s.quiet);
  $('tmic').textContent=s.mic?'Microphone on':'Microphone off';$('tcam').textContent=s.cam?'Camera on':'Camera off';
  $('tsay').textContent=!ready?'':!canCall?'Cameras and talking need the video service switching on first.':saidWhy||(s.visit?`Only ${nameById(s.visit)||'they'} can hear you.`:s.team&&!s.quiet?'Each team can hear only itself and you.':inside?(s.quiet?'Players can hear only the quizmaster.':''):!s.on?'Players can’t hear you until you do.':s.quiet?'Players can hear only you.':n?`${n} ${n===1?'player':'players'} on the call. Everyone can hear each other.`:'Nobody else is on the call yet.');talkSwitch();
}
$('tjoin').onclick=async()=>{saidWhy='Connecting…';talkBar();try{await call.start({name:boss?z.me||'Quizmaster':called(role),media:true});saidWhy='';sessionStorage.setItem('quiz-call',CODE);draw()}catch(e){sessionStorage.removeItem('quiz-call');saidWhy=e.name==='NotAllowedError'?'The browser blocked the camera and microphone. Allow them for this page, then press the button again.':'No camera or microphone could be used. Close anything else that’s using them, such as Zoom, then try again.'}talkBar()};
const muteAll=()=>{if(call.state.on||inside)call.talk({quiet:!call.state.quiet}).catch(()=>{saidWhy='That didn’t get through. Try again.';talkBar();setTimeout(()=>{saidWhy='';talkBar()},4000)})};
$('tpics').onclick=()=>{pics=!showPics();talkBar()};$('tmute').onclick=muteAll;
// On a phone held sideways the call's buttons sit in the side column
const low=matchMedia('(max-height:500px)'),tuck=()=>{low.matches?$('side').append($('talk')):$('hint').before($('talk'));$('faces').querySelectorAll('video').forEach(v=>{if(v.srcObject)v.play().catch(()=>{})});talkBar()};
addEventListener('resize',()=>talkBar());low.addEventListener?.('change',tuck);$('tmic').onclick=()=>{call.mic();talkBar()};$('tcam').onclick=()=>call.cam().then(talkBar);
$('faces').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.hold?'held':'hidden',id=b.dataset.hold||b.dataset.hide;call.talk({[k]:id,on:!call.state.talk[k].includes(id)}).catch(()=>{})};

// ---- Players' screens, as plain data
const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const inWords=n=>n<20?WORDS[n]:n<100?TENS[n/10|0]+(n%10?'-'+WORDS[n%10]:''):String(n);
// What the interval on the screen says
const iv=(g=P[S.p])=>({...z.interval,...(g?.x||{})});
const heckles=()=>{const t=`${inWords(S.len)} minute${S.len===1?'':'s'}`;return(iv().lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',t[0].toUpperCase()+t.slice(1)).replaceAll('{time}',t))};
const answerOf=q=>({a:q.a,...(q.n?{n:q.n}:{})});
const cfg=()=>({...z.intro,on:undefined,...(z.sides?{sides:z.sides}:{}),rounds:R.filter(r=>r.q.length).map(r=>({n:rname(r),c:hue(r),a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length});
function play(m){return isClip(m)?{clip:{m:slim(m),play:Math.abs(clipAt)}}:{}}
function players_(g,x){
  if(!mine())return;
  if(hand)return show(over(g));
  const r=R[g.r],c=r?hue(r):undefined,top=r?`${no(g.r)}. ${rname(r)}`:'';
  if(S.brk||g.t==='hold')return show({k:'hold',back:S.p>1,check:sound||undefined,join:true,when:S.p<2&&+z.when||undefined});
  if(g.t==='interval'&&hal)return show({k:'hal',at:hal,name:z.prank.name,want:z.prank.want});
  if(g.t==='interval')return show({k:'interval',title:iv(g).title||'Interval',pic:iv(g).pic,end:S.end,lines:heckles()});
  if(g.t==='note'){const n=g.x,m=media(n);return show(notes_?{k:'note',c:T.pal[1],p:n.p||'',h:n.h||'',m:slim(m),...play(m)}:m?{k:'q',i:0,eg:n.p||' ',top:'',t:n.h||'',m:slim(m),...play(m)}:{k:'card',p:n.p||'',h:n.h||n.p||'',art:15})}
  if(g.t==='board')return show({k:'board',h:'Final leaderboard',last:true,rows:rows(g.id)});
  if(g.t==='intro'){if(!intro)intro=tnow();return show({k:'intro',at:intro,cfg:cfg()})}
  if(g.t==='win'){const w=ranks();if(!w.length)return show({k:'card',p:'That’s the quiz',h:'Final scores coming up',art:15});if(!intro)intro=tnow();return show({k:'win',at:intro,win:w,cfg:cfg()})}
  // Late rounds: their questions can be looked up from when they were shown until they are answered
  const li=R.findIndex((q,i)=>q.late&&S.p>at('round',i)&&S.p<at('answers',i)),l=R[li],busy=(r&&solo(r)&&g.t!=='scores')||x.k==='bonus'||x.k==='reveal';
  const clues=l&&!busy&&!solo(l)?{id:l.id,n:rname(l),...(l.hid?{ask:true}:{q:l.q.map(q=>q.t)})}:undefined;
  if(g.t==='scores')return show(lead?{k:'board',h:g.last?'Final scores':'Scores',rows:rows(g.id),clues}:{k:'card',p:g.last?'That’s the quiz':'Adding up',h:g.last?'Final scores coming up':'Scores',art:8,clues});
  const base={c,top,rid:r.id,clues};
  if(x.k==='bonus'||x.k==='reveal'){
    const q=r.bonus,on=x.k==='reveal'&&!!shown;
    return show({...base,c:[T.cur[0],'#ffffff'],k:'q',rid:'b-'+r.id,i:0,eg:'Bonus question',top:`Bonus question ${no(g.r)}`,t:q.t||(isClip(media(q))?'What is it?':''),...withO(q),...extras(g,x,q,'b-'+r.id,0,on),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,box:true,...play(on&&q.am?q.am:media(q))});
  }
  if((x.k==='title'&&!list)||x.k==='ready'){const lines=g.t==='round'?rulesOf(r,true):[];return show({...base,k:'title',p:`Round ${no(g.r)}${g.t==='answers'?' answers':''}`,h:rname(r),art:r.art,boxes:g.t==='round'&&x.k==='title'&&!solo(r)&&!r.late,...(lines.length?{rules:lines}:{})})}
  if(x.k==='stake')return show({...base,k:'title',i:x.i,p:`Question ${x.i+1}`,h:'How sure are you?',art:r.art,stake:true});
  if(x.k==='list')return show({...base,k:'list',top:top+': answers',items:r.q.map((q,i)=>({t:q.t,...withO(q),...partOf(q,r.id,i),...(i<shown?{a:q.a}:{})}))});
  if(x.k==='q'||x.k==='eg'){
    const q=(x.k==='eg'?r.eg:r.q)[x.i],on=!!shown;
    return show({...base,k:'q',i:x.i,...(x.k==='eg'?{eg:r.eg.length>1?`Example ${x.i+1}`:'Example',rid:undefined}:{}),t:q.t||r.ask||'',...withO(q),...extras(g,x,q,x.k==='eg'?'e-'+r.id:r.id,x.i,on),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,...play(on&&q.am?q.am:media(q))});
  }
  show({...base,k:'all',items:r.q.map((q,i)=>({t:q.t||(isClip(media(q))?(r.ask||'Listen again'):r.ask),...withO(q),...partOf(q,r.id,i),m:media(q)?.k==='pic'?slim(q.m):undefined}))});
}

// What a newer kind adds to its screen: its own part, how far it has got, everyone's answers and, once it is given, the answer
function extras(g,x,q,rid,i,on){
  const out=g.t==='round'&&x.k==='q'&&R[g.r].rules?.out?{out:outs(rid,i)}:{};if(media(q)?.fx&&(g.t==='round'||g.t==='bonus'))out.at=since;if(!q?.y)return out;
  const asking=g.t==='round'||g.t==='bonus',k=kindOf(q),many_=phasesOf(q).length>1,phase=asking?S.phase:many_?'show':'',seenNow=phase||(asking&&k.live&&!on&&S.act.id),p=partOf(q,rid,i,asking&&!on?S.stage:0);
  // v is what is shown of everyone's answers. Without any it is emptied, as every screen has a v of its own
  return{...out,...p,v:null,...(stagesOf(q)>1?{stage:asking&&!on?S.stage:stagesOf(q)}:{}),...(phase?{phase}:{}),...(seenNow?{v:safe(()=>k.gallery?.(q,entriesOf(rid,i),seedOf(rid,i)),undefined)}:{}),
    ...(on?told(q,rid,i,k):{}),...(on&&phones&&x.k!=='eg'?gotIt(rid,i,k):{}),
    ...(k.buzz&&asking&&x.k!=='eg'&&phones?{buzz:{on:!!S.buzz.on,who:S.buzz.who?nameById(S.buzz.who):on?named().find(t=>S.marks[t.id]?.[rid]?.[i]>0)?.n||'':'',id:S.buzz.id||0,out:S.buzz.out||[]}}:{}),
    ...(k.secret&&S.act.id?{act:{team:S.act.id,n:nameById(S.act.id)}}:{})};
}
// The answer with how each team did, by the marks as they stand
function told(q,rid,i,k){
  const o=safe(()=>QZ.tell(q,entriesOf(rid,i),votesOf(rid,i)),{});if(!o.r||!phones||k.pointless||k.buzz||rid.startsWith('e-'))return o;
  const out=outs(rid,i),l=named().filter(t=>!out.includes(t.id)&&(gave(t,rid,i)||said(t,'v-'+rid,i)||S.turns[rid]?.[i]===t.id||S.marks[t.id]?.[rid]?.[i]!==undefined)).map(t=>[t.n,markOf(t,rid,i)]);
  o.r.s=l.filter(x=>x[1]!==null).map(([n,m])=>[n,Math.round(m*1000)/1000]);if(l.every(x=>x[1]!==null))delete o.r.wait;return o;
}
// How many teams got it, and the quickest of them, once nothing is left to check
function gotIt(rid,i,k){
  if(k.pointless||k.secret||k.buzz||phasesOf(QS(rid)[i]).length>1)return{};
  const l=named().filter(t=>said(t,rid,i)).map(t=>({n:t.n,m:markOf(t,rid,i),ms:times[t.id]?.[rid]?.[i]||0})),yes=l.filter(e=>e.m>=1);
  if(!l.length||l.some(e=>e.m===null||e.m>0&&e.m<1)||k.counts)return{};const f=yes.filter(e=>e.ms>0).sort((a,b)=>a.ms-b.ms)[0];
  return{got:{n:yes.length,of:l.length,...(f&&yes.length>1?{first:f.n,ms:f.ms}:{})}};
}
// Whether the players' screens have one for messages
const notes_=safe(()=>!!QZ.render({k:'note',theme:WEAR,p:'a',h:'b'},CODE).h,false);
// A round's rules in a few words, for the screen with its name on
function rulesOf(r,players){
  const u=r.rules||{},l=[],pts=+u.pts||1;
  if(u.stake)l.push('Choose 1, 2 or 3 before each question. A wrong 2 costs 1 and a wrong 3 costs 2');
  else if(pts!==1&&r.q.every(q=>worth(q)===1))l.push(`${pts} points for each question`);else if(pts!==1)l.push(`Points are worth ${pts} times as much`);
  if(+u.secs)l.push(`${+u.secs} seconds for each question`);
  if(u.speed)l.push('Quicker answers earn more');
  if(+u.minus&&!u.stake)l.push(`A wrong answer loses ${Math.abs(u.minus)} ${Math.abs(u.minus)===1?'point':'points'}`);
  if(u.out)l.push('A wrong answer knocks you out of the round');
  if(r.q.some(q=>kindOf(q).buzz))l.push('First to buzz gets to answer');
  return l;
}

// The screen between two quizmasters
const over=g=>({k:'card',over:true,p:`Over to ${called(whose(z,g))}`,...(g.r===undefined?{}:{c:hue(R[g.r])}),h:g.r===undefined?name(g):(g.t==='answers'||g.t==='reveal'?'Answers: ':'')+rname(R[g.r]),art:g.r===undefined?8:R[g.r].art});

// ---- Marking answers sent from phones
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();
function near(a,b){
  if(a===b)return true;const lim=b.length>9?2:b.length>4?1:0;if(!lim||Math.abs(a.length-b.length)>lim||/\d/.test(b))return false;
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return p[b.length]<=lim;
}
const QS=rid=>rid.startsWith('b-')?[R.find(r=>r.id===rid.slice(2))?.bonus].filter(Boolean):R.find(r=>r.id===rid)?.q||[];
const said=(t,rid,q)=>(answers[t.id]?.[rid]?.[q]||'').trim();
// The choice a team meant: its text, or the letter it is shown with
function picked(q,s){
  const o=choices(q);if(!o)return null;const low=x=>x.trim().toLowerCase(),i=s.trim().length===1?'abcdef'.indexOf(low(s)):-1;
  return o.find(x=>low(x)===low(s))??(i>=0?o[i]:undefined)??o.find(x=>norm(x)&&norm(x)===norm(s))??null;
}
// A mark is the quizmaster's, or a match with the answer, or nought for a blank or another choice. Anything else waits to be checked
function markOf(t,rid,q){
  const m=S.marks[t.id]?.[rid]?.[q];if(m!==undefined)return m;
  const x=QS(rid)[q];if(x?.y)return kindMark(t,rid,q,x);const s=said(t,rid,q);if(!s)return 0;
  const a=x?.a||'',c=x&&picked(x,s);
  if(c)return c.trim()===a.trim()?1:0;
  if(s.toLowerCase()===a.trim().toLowerCase())return 1;
  return QZ.typed.matches(s,a)?1:null;
}
// Everyone's answers to a question, without any the quizmaster has taken off the screen. all: with those as well
const named=()=>S.teams.filter(t=>t.n.trim()),nameById=id=>S.teams.find(t=>t.id===id)?.n||'';
// The words of a kind that is a list to get through, and what the team that is up has got: its own presses, then the quizmaster's
const listOf=q=>{if(!q?.y||!kindOf(q).secret)return null;const l=safe(()=>QZ.tell(q,[],[]).r?.l,null);return Array.isArray(l)&&l.length&&l.every(w=>Array.isArray(w)&&typeof w[0]==='string')?l.map(w=>w[0]):null};
const gave=(t,rid,q)=>{const v=said(t,rid,q),o=S.words[rid]?.[q];if(!o||S.turns[rid]?.[q]!==t.id)return v;const l=v.replace(/^▸+/,'');return'▸'+(listOf(QS(rid)[q])||[]).map((_,i)=>i in o?o[i]?'y':'n':l[i]||'-').join('')};
const entriesOf=(rid,q,all)=>named().filter(t=>gave(t,rid,q)&&(all||!S.off[rid]?.[q]?.[t.id])).map(t=>({id:t.id,v:gave(t,rid,q),at:times[t.id]?.[rid]?.[q]||0,n:t.n,...(S.off[rid]?.[q]?.[t.id]?{off:true}:{})}));
const votesOf=(rid,q)=>named().map(t=>({id:t.id,v:said(t,'v-'+rid,q),n:t.n})).filter(e=>e.v);
// Whether a team's vote is for something that is still on the screen
const cast=(t,rid,i)=>{const v=said(t,'v-'+rid,i);if(!v||!Object.keys(S.off[rid]?.[i]||{}).length)return!!v;const l=safe(()=>kindOf(QS(rid)[i]).gallery(QS(rid)[i],entriesOf(rid,i),seedOf(rid,i)).l,null);return!Array.isArray(l)||l.some(o=>o.k===v)};
// Marks a kind gives its own answers, worked out once until something changes
let worked={};const stale=()=>{worked={}};
const marksOf=(rid,i,q)=>worked[rid+'/'+i]||=safe(()=>QZ.marks(q,entriesOf(rid,i),votesOf(rid,i)),null)||Object.fromEntries(entriesOf(rid,i).map(e=>[e.id,null]));
function kindMark(t,rid,i,q){
  const k=kindOf(q),turn_=S.turns[rid]?.[i];if(k.buzz||(k.secret&&!k.input))return 0;
  const own=marksOf(rid,i,q)[t.id];
  // The team that acted earns the best of what the others earned, unless its kind says
  if(turn_===t.id&&own===undefined)return Math.max(0,...named().filter(o=>o.id!==t.id).map(o=>markOf(o,rid,i)||0));
  const m=own;return m===undefined?0:m===null||Number.isNaN(+m)?null:+m;
}
// Teams knocked out of a round before a question: the first wrong answer does it, unless it would be the end of everyone
function outs(rid,upto){
  const r=R.find(r=>r.id===rid);if(!r?.rules?.out||r.hid)return[];const out=new Set();
  for(let i=0;i<upto;i++){if(!S.fin[rid]?.[i])continue;const still=named().filter(t=>!out.has(t.id)&&!isOwn(t,r)),gone=still.filter(t=>markOf(t,rid,i)===0);if(gone.length<still.length)for(const t of gone)out.add(t.id)}
  return[...out];
}
// Whether quizmasters sit out their own rounds: only where there are several, and not while the quiz runs itself
const sits=()=>many&&!S.auto?.on;
const isOwn=(t,r)=>sits()&&[r.was,r.by||'main'].some(x=>x&&S.mt[x]===t.id);
// Points for one question, after the rules of its round
function pay(t,rid,i,q,out){
  const m=markOf(t,rid,i),r=R.find(r=>r.id===rid);if(!q.y&&!r?.rules)return(m||0)*worth(q);if(out?.includes(t.id))return 0;
  return QZ.points(r||{},q,m,{at:times[t.id]?.[rid]?.[i]||0,len:(+r?.rules?.secs||20)*1000,stake:Math.max(1,Math.min(3,+said(t,'s-'+rid,i)||1)),said:!!said(t,rid,i)||(kindOf(q).buzz&&S.marks[t.id]?.[rid]?.[i]===0)});
}
// What a team said, or its guess during the vote for a kind that takes one
const reply=(t,rid,i)=>said(t,rid,i)||(kindOf(QS(rid)[i]).guesses?said(t,'v-'+rid,i):'');
const answered=rid=>S.teams.filter(t=>t.n.trim()&&answers[t.id]);
const unchecked=rid=>QS(rid).reduce((n,_,q)=>n+answered(rid).filter(t=>markOf(t,rid,q)===null).length,0);
let undos=[],reading=-1;
// A team's answer as it can be read: in words, or as a picture
const inside_=(q,rid,i,v)=>{if(!q?.y)return esc(picked(q,v)||v);const k=kindOf(q),d=partOf(q,rid,i).d;return safe(()=>k.seen?(h=>/<(svg|img|canvas)\b/.test(h)?`<span class="r-seen">${h}</span>`:h)(k.seen(d,v.replace(/^▸+/,''),{small:true,code:CODE,phase:'ask',teams:named().map(t=>({id:t.id,n:t.n}))})):esc(k.text?k.text(d,v):v),esc(v))};
const wordsOf=(q,rid,i,v)=>{if(!q?.y)return v;const k=kindOf(q);return safe(()=>k.seen?'':String(k.text?k.text(partOf(q,rid,i).d,v):v),v)};
// What a right answer is worth when it is marked by hand: less for some kinds, the later it came
const shareOf=(q,v)=>{const w=q?.y&&v?safe(()=>kindOf(q).worth?.(q,v),1):1;return w>0?w:1};
const MARKS=[[1,'✓','Right'],[.5,'½','Half right'],[0,'✗','Wrong']];
// Teams that gave the same answer are marked together
function marking(rid,one){
  if(!phones||(one!==undefined&&(kindOf(QS(rid)[one]).pointless||listOf(QS(rid)[one]))))return'';
  const byHand=one!==undefined&&QS(rid)[one]?.y&&(k=>k.buzz||(k.secret&&!k.input))(kindOf(QS(rid)[one])),tried=byHand&&only?named().filter(t=>S.marks[t.id]?.[rid]?.[one]!==undefined):[],l=tried.length?tried:byHand?named():answered(rid);if(!l.length)return'<section><h2>Marking</h2><p>No teams have answered on a phone.</p></section>';
  const left=one===undefined?unchecked(rid):l.filter(t=>markOf(t,rid,one)===null).length,more=one===undefined?0:unchecked(rid)-left;
  // With the answers covered, marks stay out of sight until the answer is showing, as a tick gives it away
  const g=here()[0],showing=i=>!cover||S.back||(g.t==='reveal'?shown:(g.t==='answers'||g.t==='round')&&here()[1].k==='q'?shown&&i===here()[1].i:here()[1].k==='list'&&i<shown);
  if(cover&&!QS(rid).some((_,i)=>(one===undefined||i===one)&&showing(i)))return`<section class="marking"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:'All marked'}</h2><p>The marks are covered until the answer is showing.</p></section>`;
  const h=QS(rid).map((q,i)=>{
    if((one!==undefined&&i!==one)||!showing(i))return'';
    const groups=new Map();
    for(const t of l){const s=reply(t,rid,i),k=markOf(t,rid,i)+'/'+(only&&!byHand&&!(q.y&&s&&!wordsOf(q,rid,i,s))?(s?norm(picked(q,s)||wordsOf(q,rid,i,s))||s.toLowerCase():''):t.id);(groups.get(k)||groups.set(k,[]).get(k)).push(t)}
    const rows=[...groups.values()].map(g=>{const m=g.map(t=>markOf(t,rid,i));return{g,m:m.includes(null)?null:m.every(x=>x===m[0])?m[0]:undefined,fresh:g.some(t=>just.has(`${t.id}/${rid}/${i}`))}}).filter(x=>!only||one!==undefined||x.m===null||x.fresh);
    if(!rows.length)return'';
    if(one!==undefined)rows.sort((a,b)=>((b.m===null||b.fresh)-(a.m===null||a.fresh)));
    return `<div class="mk">${one===undefined?`<h3>${i+1}. <b class="a">${esc(q.a)}</b></h3>`:''}${rows.map(({g,m})=>{const s=reply(g[0],rid,i),share=shareOf(q,s),who=g.map(t=>esc(t.n)).join(', '),part=q.y&&typeof m==='number'&&![0,.5,1].includes(m)?` <em>${tidy(m*worth(q))} ${tidy(m*worth(q))===1?'point':'points'}</em>`:'';return `<div class="${m===null?'chk':''}"><p><b>${byHand?who:s?inside_(q,rid,i,s):'No answer'}</b><span>${byHand?S.turns[rid]?.[i]===g[0].id?'Their turn':'':who}${part}</span></p><p class="ticks">${MARKS.map(([v,c,w])=>`<button data-mk="${v*share}" data-t="${esc(g.map(t=>t.id).join(' '))}" data-r="${rid}" data-q="${i}" aria-label="${w}: ${s?esc(wordsOf(q,rid,i,s)||'picture'):'no answer'}, ${who}" aria-pressed="${m===v*share}">${c}</button>`).join('')}</p></div>`}).join('')}</div>`;
  }).join('');
  return `<section class="marking"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:byHand&&!l.some(t=>S.marks[t.id]?.[rid]?.[one]>0)?'Nobody got it':'All marked'}${more?` here, ${more} on other questions`:''}</h2>${h||`<p>${cover&&left?'The marks are covered until the answer is showing.':'Answers that match yours are ticked already.'}</p>`}<div class="acts">${undos.length?`<button id="unmark">Undo: ${esc(undos.at(-1).n||'no answer')}</button>`:''}${byHand&&!tried.length&&only?'':`<button id="only">${byHand?only?`Show every ${TM}`:`Show only the ${TMS} that buzzed`:only?`Show every ${TM}’s answer`:'Show the same answers together'}</button>`}</div></section>`;
}
// Teams filling in as they answer. q: one question, or every question of the round
function who(g,x){
  if((many&&!mine())||hand)return'';
  let l=S.teams.filter(t=>t.n.trim());const chips=(l,f)=>`<ul>${l.map(f).join('')}</ul>`;
  if(phones&&mixed&&!l.length&&g.t==='hold')return trial?'':`<section><h2>${players===1?'1 player screen':`${players} player screens`}</h2><p>Mix the teams once everyone is here.</p></section>`;
  if(S.brk||!g.part)return phones?`<section><h2>${l.length===1?`1 ${TM}`:`${l.length} ${TMS}`}</h2>${l.length?chips(l,t=>`<li>${esc(t.n)}</li>`)+twins(l):`<p>${alone_||mixed?'Nobody has':'No teams have'} joined yet.</p>`}</section>`:'';
  if(!phones||x.k==='eg'||!['round','bonus'].includes(g.t))return'';
  const r=R[g.r],rid=g.t==='bonus'?'b-'+r.id:r.id,one=g.t==='bonus'?0:x.k==='q'||x.k==='stake'?x.i:-1,n=QS(rid).length;
  if(z.joker&&(x.k==='ready'||x.k==='title')){const j=l.filter(t=>jokerOf(t)===r.id);if(j.length)return`<section><h2>${j.length===1?'Joker':'Jokers'} on this round</h2>${chips(j,t=>`<li class="in">${esc(t.n)}</li>`)}</section>`}
  if(x.k==='ready'||(x.k==='title'&&(solo(r)||r.late)))return'';
  const Q=QS(rid)[one],kq=kindOf(Q);if(kq.buzz||(kq.secret&&(!kq.input||(S.phase!=='vote'&&!l.some(t=>t.id!==S.act.id&&said(t,rid,one))))))return'';
  const voting=S.phase==='vote'&&!shown,staking=x.k==='stake',out=one>=0?outs(rid,one):[];
  if(one>=0&&!voting&&!staking&&S.fin[rid]?.[one]){const gone_=shown?outs(rid,one+1):out;return gone_.length?`<section><h2>Out of the round</h2>${chips(l.filter(t=>gone_.includes(t.id)),t=>`<li>${esc(t.n)}</li>`)}</section>`:''}
  if(S.shut[rid])return `<section><h2>Answering is closed</h2><p>The answers have been given.</p><div class="acts"><button data-reopen="${rid}">Let ${TMS} answer again</button></div></section>`;
  if(!l.length)return`<section><h2>Answers</h2><p>${alone_?'Nobody has':'No teams have'} joined yet.</p></section>`;
  const own=t=>sits()&&S.mt[role]===t.id,from=(voting?'v-':staking?'s-':'')+rid,verb=voting?'voted':staking?'chosen':'answered',done=t=>one>=0?+(voting?cast(t,rid,one):!!said(t,from,one)):QS(rid).filter((_,q)=>said(t,rid,q)).length,need=one>=0?1:n;
  l=l.filter(t=>!out.includes(t.id)&&S.turns[rid]?.[one]!==t.id);const count=l.filter(t=>!own(t)||done(t)),inn=count.filter(t=>done(t)>=need).length,all=!!count.length&&inn===count.length;
  const h=all?(one>=0?`Everyone has ${verb}`:'Everyone has finished'):`${inn} of ${count.length} ${one>=0?`have ${verb}`:'have finished'}`;
  if(all&&heardAll!==from+one){heardAll=from+one;$('heard').textContent=h}else if(!all&&heardAll===from+one)heardAll='';
  return `<section class="${all?'all':''}"><h2>${h}</h2>${chips(l,t=>{const d=done(t),f=d>=need;return `<li class="${f?'in':''}">${f?'<i>✓</i>':''}${esc(t.n)}${one<0&&!f&&d?` <small>${d} of ${n}</small>`:own(t)&&!d?` <small>${alone_?'you':'your team'}</small>`:''}<span class="sr">${f?', answered':', not yet'}</span></li>`})}</section>`;
}
let heardAll='';
// Two teams whose names are nearly the same are probably one team that joined twice
function twins(l){
  if(alone_)return'';const bare=t=>norm(t.n).replace(/\b(team|family)\b/g,'').trim()||norm(t.n),n=l.flatMap((a,i)=>l.slice(i+1).filter(b=>near(bare(a),bare(b))).map(b=>[a,b]))[0];
  return n?`<p class="twin">Are <b>${esc(n[0].n)}</b> and <b>${esc(n[1].n)}</b> one team? Ask one of them to press More, then Change team, and choose the other name. Then remove the spare one here.</p><div class="acts"><button data-do="tn">Team names</button></div>`:'';
}

// ---- Private notes
const minutes=()=>`<div id="mins">${[3,5,10,15,20].map(n=>`<button data-m="${n}" class="${S.mins===n?'on':''}">${n}</button>`).join('')}</div>`;
function setMinutes(n){n=Math.round(+n);if(!(n>=1&&n<=99))return;S.mins=S.len=n;if(P[S.p].t==='interval'&&!S.brk)S.end=tnow()+n*60000;draw()}
const minsClick=e=>{const b=e.target.closest('[data-m]');if(b)setMinutes(b.dataset.m)};
const addMinute=d=>{S.len=Math.max(1,S.len+d);S.end=Math.max(tnow(),S.end+(d>0?Math.max(0,tnow()-S.end):0)+d*60000);draw()};
// Every screen of the quiz, to go straight to one
function places(){
  const label=x=>x.k==='stake'?`Stakes ${x.i+1}`:x.k==='ready'?'Before it starts':x.k==='title'?'Title':x.k==='q'?x.i+1:x.k==='eg'?`Example ${x.i+1}`:x.k==='all'?'All':'Answers list';
  $('goto').hidden=false;
  $('glist').innerHTML=[...new Set(P.map(g=>g.part))].map(n=>`<section><h2>${partName(z,P,n)}</h2>${P.map((g,i)=>{
    if(g.part!==n||spent(g))return'';const st=steps(g),off=may(i)?'':'disabled',w=many&&g.r!==undefined?`<small>${esc(Called(whose(z,g)))}</small>`:'';
    return `<div class="row ${i<S.p?'done':''}"><button data-p="${i}" data-i="0" ${off} class="${i===S.p?'on':''}" ${i===S.p?'aria-current="step"':''}>${esc(name(g))}${w}</button>${!off&&st.length>1?st.map((x,j)=>j&&x.k!=='stake'?`<button data-p="${i}" data-i="${j}" aria-label="${esc(name(g))}, ${x.k==='q'?'question ':''}${label(x)}" class="${i===S.p&&j===S.i?'on':''}">${label(x)}</button>`:'').join(''):''}</div>`;
  }).join('')}</section>`).join('');
  $('glist').querySelector('.on')?.scrollIntoView({block:'center'});$('g-back').focus();
}
const kind=m=>m?.k==='sound'?'sound':'clip';
const text=(q,r)=>esc(q.t||r?.ask||(q.y?kindOf(q).name:'')||'')||(media(q)?`(${({pic:'Picture',sound:'Sound',video:'Clip',film:'Film clip'})[q.m.k]})`:'');
// Shorter questions are larger
const size=t=>t.length<50?'l1':t.length<110?'l2':'';
const sec=(h,b,c='')=>`<section class="${c}"><h2>${h}</h2>${b}</section>`;
// The choices, as players see them
const picks=q=>choices(q)?`<ol class="picks">${choices(q).map((x,i)=>`<li><b>${'ABCDEF'[i]}</b>${esc(x)}</li>`).join('')}</ol>`:'';
const letter=q=>{const i=choices(q)?.findIndex(x=>x.trim()===String(q.a).trim())??-1;return i<0?'':'ABCDEF'[i]+'. '};
// Whether a question's answer in words only says how it is scored
const loose=q=>{const k=kindOf(q),a=norm(q?.a);return!!q?.y&&['Everyone together','Up on your feet'].includes(k.group)&&!listOf(q)&&!norm(JSON.stringify(q.x||{})).includes(a)};
// One question to read out, with its answer underneath
const ask=(h,q,r,on)=>sec(h,`<p class="ask ${size(text(q,r))}">${text(q,r)}</p>${picks(q)}<div class="key ${on?'on':''}"><span>${loose(q)?'How it’s scored':on?'Answer, showing to players':'Answer, only you can see this'}</span><p class="a"><b>${letter(q)}${esc(q.a)||'–'}</b>${q.n?`<small>${esc(q.n)}</small>`:''}</p></div>`,'say');
const qa=(r,from=0)=>`<ol class="qa">${r.q.map((q,i)=>`<li data-read="${i}" class="${reading===i?'cur':''}"><b>${i+1}</b><div><p>${text(q,r)}</p>${picks(q)}</div><p class="a"><b>${letter(q)}${esc(q.a)}</b>${q.n?`<small>${esc(q.n)}</small>`:''}</p></li>`).slice(from).join('')}</ol>`;
const cap=t=>t[0].toUpperCase()+t.slice(1);
// What to say at the start of a round
function opening(r,i){
  const n=r.q.length,p=new Set(r.q.map(worth)),one=[...p][0];
  const rules=rulesOf(r);return `<p class="ask">Round ${no(i)}: ${esc(rname(r))}</p><p>${cap(inWords(n))} ${n===1?'question':'questions'}${solo(r)&&n>1?', one at a time':''}.${p.size===1&&one!==1&&!r.rules?.pts?` ${cap(inWords(one))} points each.`:p.size>1?` ${cap(inWords(most({id:r.id,i})))} points to win.`:''} ${!phones?'Write your answers down.':r.q.every(q=>kindOf(q).buzz)?'Your phone is your buzzer.':r.q.every(listOf)?'Shout out what you think it is.':'Answer on your phones.'}${r.late&&!straight(r)?' The answers come at the end of the quiz.':''}</p>${rules.length?`<ul class="r-rules">${rules.map(t=>`<li>${esc(t)}.</li>`).join('')}</ul>`:''}${z.joker&&phones?`<p>${alone_?'A player':'A team'} with a joker left can play it now, for double points in this round.</p>`:''}`;
}
function notes(g,x){
  const r=R[g.r];
  if(many&&!mine())return waitFor(g);
  if(hidden_()&&g.t!=='hold'&&g.t!=='board'&&!S.brk)return alongNotes(g,x);
  if(hand)return sec('Your turn',`<p class="ask">${esc(name(g))}</p><p>Players see “Over to ${esc(called(role))}”. ${S.back?'Some answers still need your marks. Press Start to see them.':'Say hello, then press Start.'}</p>`,'say')+(r&&g.t==='round'?sec('Your questions, only you can see these',qa(r)):'');
  if(S.brk)return sec('Taking a break','<p class="ask">Players see the holding page</p><p>They can test their sound while they wait.</p>','say');
  if(g.t==='hold')return(z.auto?.on?chooser():'')+sec(trial?'On the day, players go to':'Players go to',`<p class="ask site">${esc(link().replace(/^https?:\/\//,'').split('#')[0].replace(/\/$/,''))}</p><p>and put in the code</p><p class="code">${CODE}</p>${trial?'':'<div class="acts"><button data-do="open">Copy players’ link</button></div>'}`,'say')
    +(z.when&&+z.when>tnow()-36e5?sec('Start time',`<p class="big">${esc(new Date(+z.when).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(':','.'))}</p><p>Players see a countdown. You still press Start the quiz.</p>`):'')+(z.auto?.on?'':chooser())
    +(phones?'':sec(alone_?'Players':'Teams',`<p>${alone_?'Everyone writes':'Teams write'} on paper. You type in their points on each Scores screen.</p><div class="acts"><button data-do="tn">${NAMES}</button></div>`))
    +(trial?'':sec('Practise first','<p>Go through the whole quiz on your own. Players see nothing.</p><div class="acts"><button data-do="trybtn">Rehearse</button></div>'));
  if(g.t==='intro')return sec('Opening show','<p class="ask">Sit back and watch</p><p>The dancing at the end carries on until you go on.</p>','say');
  if(g.t==='win'){const w=ranks();return w.length?sec('Winners’ show',`<p class="ask">Sit back and watch</p><p>The show gives the names, so there’s nothing to read out. The dancing carries on until you go on.</p>`,'say'):sec('No points yet','<p class="ask">There’s no winner to celebrate</p><p>Go back and enter the scores first.</p>','say')}
  if(g.t==='board'){const w=ranks();return sec('Final leaderboard',`<p class="ask">${w.length?`${esc(w[0].join(' and '))} ${w[0].length>1?'win':'wins'}`:'That’s the quiz'}</p><p>That’s everything. Players can stay and talk for as long as they like.</p>${boss&&!trial?'<div class="acts"><button data-do="reset">Start quiz again</button></div>':''}`,'say')}
  if(g.t==='interval'&&hal)return sec('Pretend restart','<p class="ask">Look worried</p><p>The button gets pressed, the computer refuses, sings, then the screen malfunctions. About 45 seconds.</p><p>Fix the screen goes back to the interval. Nothing has really been restarted.</p>','say');
  if(g.t==='note'){const m=media(g.x);return sec('Showing to players',`<p class="ask">${esc(g.x.h||g.x.p||'')}</p>${g.x.h&&g.x.p?`<p>${esc(g.x.p)}</p>`:''}${m?`<p>${m.k==='pic'?'With a picture.':`With a ${kind(m)}.`}</p>`:''}`,'say')}
  if(g.t==='interval')return sec('Time left',`<p class="ask count" data-end="${S.end}"></p><p>A bell rings on every screen at the end${heckles().length?', then your heckles start and carry on until you go on':''}.</p>`,'say')+sec('Length of the interval',minutes()+'<p>Pressing one starts the clock again.</p>');
  if(g.t==='scores'){const l=rows(g.id),top=l.filter(t=>t.s&&t.s===l[0].s);return sec('Leaderboard, showing to players',`<p class="ask">${top.length?`${esc(top.map(t=>t.n).join(' and '))} ${top.length>1&&!g.last?'share the lead':g.last?(top.length>1?'win':'wins'):'is in the lead'}`:'No points yet'}</p><ol class="lead">${l.map(t=>`<li><span>${esc(t.p)}</span><b>${esc(t.n)}</b><span>${t.s}</span></li>`).join('')}</ol>`,'say')}
  const rid=g.t==='bonus'||g.t==='reveal'?'b-'+r.id:r.id;
  if(x.k==='bonus')return ask('Bonus question',r.bonus,null,false)+panels(g,x,r.bonus,rid,0);
  if(x.k==='reveal')return ask('Bonus question',r.bonus,null,shown)+panels(g,x,r.bonus,rid,0)+marking(rid,0)+(shown?onScreens(g,x,r.bonus,rid,0):'');
  if(x.k==='stake')return sec('Say this',`<p class="ask">How sure are you?</p><p>Everyone chooses 1, 2 or 3 before they see question ${x.i+1}. Nobody has to choose: it’s 1 if they don’t.</p>`,'say');
  if(x.k==='ready')return sec('Say this',opening(r,g.r),'say')+sec('Questions and answers, only you can see these',qa(r),'quiet');
  if(x.k==='q'||x.k==='eg'){const q=(x.k==='eg'?r.eg:r.q)[x.i],n=x.k==='q'&&r.q[x.i+1];return ask(x.k==='eg'?'Example':`Question ${x.i+1} of ${r.q.length}`,q,r,shown)+(x.k==='q'?panels(g,x,q,rid,x.i):'')+(x.k==='q'&&(g.t==='answers'||(g.t==='round'&&straight(r)&&(shown||S.back)&&!S.buzz.who))?marking(rid,S.back?undefined:x.i):'')+(shown&&x.k==='q'?onScreens(g,x,q,rid,x.i):'')+(n?sec('Coming next',`<p>${text(n,r)}</p>`,'quiet'):'')}
  if(x.k==='list'){const q=r.q[shown];return(q?ask(`Question ${shown+1} of ${r.q.length}`,q,r,false):sec('Answers','<p class="ask">All the answers are showing</p>','say'))+marking(rid)+sec('Every answer',qa(r),'quiet')}
  if(g.t==='answers')return sec('Say this',`<p class="ask">Answers to round ${no(g.r)}: ${esc(rname(r))}</p>`,'say')+marking(rid)+sec('Questions and answers, only you can see these',qa(r),'quiet');
  if(x.k==='title'&&!solo(r)&&!r.late)return sec('Say this',opening(r,g.r),'say')+sec(list?'Read these out. Players can see the questions':'Read these out. Players see only the name of the round',qa(r));
  if(x.k==='title')return sec('Say this',opening(r,g.r),'say')+sec('Questions and answers, only you can see these',qa(r),'quiet');
  return sec('Read out any they want to hear again',qa(r));
}

// While another quizmaster has the controls
function waitFor(g){
  const w=turn(),n=esc(called(w)),l=P.slice(S.p+1).filter(x=>x.r!==undefined&&whose(z,x)===role),next=l[0],away=next?P.slice(S.p+1,P.indexOf(next)).filter(x=>x.t==='round').length:0;
  const mineNext=next&&!R[next.r].hid?R[next.r]:null;
  return sec(`${esc(Called(w))} has the controls`,`<p class="ask">${esc(S.brk?'Holding page':name(g))}</p><p>${hand?`Waiting for ${n} to press Start.`:next?'':boss?'You have the scores and the shows between rounds.':'You have no more rounds to run. Enjoy the rest.'}</p>${hand&&boss&&!S.brk&&S.p>0&&!R[g.r]?.was&&whose(z,P[S.p-1])===role?'<div class="acts"><button id="retake">Take the controls back</button></div>':''}`,'say')
    +(next?sec(away||next.t!=='round'?'Your next turn':'You’re next',`<p class="big">${esc(name(next))}</p><p>${away?`After ${away===1?'one more round':`${inWords(away)} more rounds`}. `:''}The controls come to you by themselves.</p>${mineNext?`<details data-keep="look" ${kept.has('look')?'open':''}><summary>Look over your questions</summary>${qa(mineNext)}</details>`:''}`):'')
    +(R[g.r]?.hid&&!S.brk?sec('',`<details data-keep="cant" ${kept.has('cant')?'open':''}><summary>If ${n} can’t run this</summary><p>If you run it, you’ll see its questions and answers.</p><div class="acts"><button id="mineNow">${armed==='mine'?'Press again to see the answers':'Run it myself'}</button><button id="other">Ask someone else</button>${boss?'<button id="skip">Skip it</button>':''}</div></details>`,'fold'):'');
}
// Folded parts that are open stay open when the notes are drawn again
const kept=new Set();let claimed=false;
// The controls have come to this quizmaster, or gone to another
function changed(){
  const on=mine();$('heard').textContent=on?'It’s your turn':`${Called(turn())} has the controls`;
  document.title=(on&&many?'Your turn: ':'Quizmaster: ')+z.title;if(on)try{navigator.vibrate?.(200)}catch{}
  $('desk').scrollTop=0;for(const i of ['goto','names'])$(i).hidden=true;if($('dlg').open)$('dlg').close();
}

// ---- Scores: points typed in, or added up from the marks
const num=v=>/^-?\d+([.,]\d+)?$/.test(String(v).trim())?parseFloat(String(v).replace(',','.')):0;
const worth=q=>+q.p>0?+q.p:1,tidy=n=>Math.round(n*100)/100;
// Points from phones, worked out by the page that knows the answers and shared with the others. 'own' is a quizmaster's own round that their team left blank
function count(){
  if(!phones)return;
  for(const r of R)for(const rid of [r.id,...(r.bonus?['b-'+r.id]:[])]){
    if(r.hid)continue;const own=rid===r.id&&straight(r),a=rid===r.id?given(R.indexOf(r)):at('reveal',R.indexOf(r));if(a<0||S.p<a)continue;
    const out=rid===r.id&&r.rules?.out?QS(rid).map((_,i)=>outs(rid,i)):[];
    S.pts[rid]=Object.fromEntries(S.teams.filter(t=>t.n.trim()).map(t=>[t.id,sits()&&[r.was,r.by||'main'].some(x=>x&&S.mt[x]===t.id)&&!Object.values(answers[t.id]?.[rid]||{}).some(v=>v.trim())?'own':tidy(QS(rid).reduce((b,q,i)=>own&&!S.fin[rid]?.[i]?b:b+pay(t,rid,i,q,out[i]),0))]));
    S.left[rid]=unchecked(rid);
  }
}
// The round a joker is on: fixed once that round has started
const jokerOf=t=>S.joker[t.id]||said(t,'joker',0);
const got=(t,rid)=>{const n=S.pts[rid]?.[t.id];return typeof n==='number'&&z.joker&&jokerOf(t)===rid?n*2:n};
function lockJokers(){
  if(!z.joker||!boss)return;const [g,x]=here(),r=R[g.r];
  for(const t of named()){const j=said(t,'joker',0),i=R.findIndex(r=>r.id===j),a=at('round',i);if(!S.joker[t.id]&&i>=0&&(S.p>a||(S.p===a&&!(x.k==='ready'||(x.k==='title'&&(solo(r)||r.late))))))S.joker[t.id]=j}
}
// A team can be given its average share of the points in its other rounds, out of what this round is worth, for the round its own quizmaster ran
function fair(t,c){
  if(z.own==='none')return 0;
  const l=COLS.filter(x=>x.id!=='bonus'&&x.id!==c.id&&given(x.i)>=0&&S.p>=given(x.i)).map(x=>[String(t.p[x.id]??'').trim()!==''?num(t.p[x.id]):got(t,x.id),most(x)]).filter(([n,m])=>typeof n==='number'&&m).map(([n,m])=>Math.min(1,n/m));
  return l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*most(c)*2)/2:'';
}
const auto=(t,c)=>{
  if(!phones)return'';const l=c.id==='bonus'?R.filter(r=>r.bonus).map(r=>'b-'+r.id):[c.id];
  const done=l.filter(rid=>{const i=R.findIndex(r=>r.id===rid.replace(/^b-/,''));const a=rid.startsWith('b-')?at('reveal',i):given(i);return a>=0&&S.p>=a});if(!done.length)return'';
  if(c.id!=='bonus'&&got(t,c.id)==='own')return fair(t,c);
  return tidy(done.reduce((a,rid)=>{const n=got(t,rid);return a+(n==='own'?0:n||0)},0));
};
const cell=(t,c)=>String(t.p[c.id]??'').trim()!==''?num(t.p[c.id]):+auto(t,c)||0;
const total=t=>tidy(COLS.reduce((a,c)=>a+cell(t,c),0));
const live=()=>S.teams.filter(t=>t.n.trim()||total(t)>0||!phones),tname=t=>t.n.trim()||`${cap(TM)} ${S.teams.indexOf(t)+1}`;
const place=t=>{const n=total(t),a=live().map(total);return 1+a.filter(x=>x>n).length+(a.filter(x=>x===n).length>1?'=':'')};
// Rows of the leaderboard. at: the leaderboard being shown, which is compared with the one before it
function rows(at){
  if(S.led.at!==at)S.led={at,was:S.led.now||{},now:{}};
  S.led.now=Object.fromEntries(live().map(t=>[t.id,[total(t),place(t)]]));
  return live().map(t=>{const w=S.led.was?.[t.id];return{n:tname(t),s:total(t),p:String(place(t)),...(w?{was:w[0],wp:w[1]}:{})}}).sort((a,b)=>b.s-a.s);
}
const ranks=()=>[...new Set(live().map(total).filter(n=>n>0))].sort((a,b)=>b-a).slice(0,3).map(n=>live().filter(t=>total(t)===n).map(tname));
function totals(){const any=live().some(t=>total(t)>0);S.teams.forEach((t,i)=>{if(!$('tot'+i))return;COLS.forEach((c,j)=>{$(`p${i}-${j}`).placeholder=auto(t,c)});$('tot'+i).textContent=total(t);$('pl'+i).textContent=any?place(t):'–'})}
const most=c=>tidy(c.id==='bonus'?R.filter(r=>r.bonus).reduce((a,r)=>a+worth(r.bonus),0):(u=>R[c.i].q.reduce((a,q)=>a+worth(q),0)*(+u.pts||1)*(u.stake?3:u.speed?2:1))(R[c.i].rules||{}));
function check(e){
  const v=e.value.trim(),{i,j}=e.dataset,c=COLS[j],bad=!!v&&!/^-?\d+([.,]\d+)?$/.test(v),high=c.id==='bonus'?most(c):most(c)*Math.max(1,...R[c.i].q.map(q=>q.y?listOf(q)?.length||(phasesOf(q).length>1?named().length:1):1)),over=!bad&&!R[c.i]?.hid&&num(v)>high*(z.joker?2:1),a=phones&&v?auto(S.teams[i],c):'',m=$(`m${i}-${j}`);
  e.setAttribute('aria-invalid',bad);if(m)m.textContent=bad?'Numbers only, like 2.5':over?`Only ${high*(z.joker?2:1)} to win here`:a!==''&&+a!==num(v)?`Marks say ${a}`:'';
}
let wide=false;
// Answers that have been given and not marked, up to here
const unmarked=()=>phones?COLS.reduce((n,c)=>n+(c.id==='bonus'?0:S.p>given(c.i)?S.left[c.id]||0:0),0)+R.reduce((n,r,i)=>n+(r.bonus&&S.p>at('reveal',i)?S.left['b-'+r.id]||0:0),0):0;
function table(g){$('grid').classList.toggle('wide',wide);
  const now=P.filter(q=>q.part===g.part&&(q.t==='answers'||q.t==='reveal'||(q.t==='round'&&straight(R[q.r])))).map(q=>q.t==='reveal'?'bonus':R[q.r].id),left=unmarked(),owns=phones&&many?S.teams.flatMap(t=>COLS.filter(c=>c.id!=='bonus'&&got(t,c.id)==='own').map(c=>`${esc(tname(t))}: their own quizmaster ran round ${no(c.i)}, so ${z.own==='none'?'the team gets no points for it':fair(t,c)===''?'the team gets its average for it once it has played another round':'the team gets its average for it'}.`)):[];
  $('grid').innerHTML=`${left?`<button id="s-check">${left} ${left===1?'answer':'answers'} to check. ${left===1?'It counts':'They count'} as 0 until ${left===1?'it is':'they are'}</button>`:''}<table><thead><tr><th class="w">${alone_?'Name':'Team'}</th>${COLS.map(c=>`<th class="${now.includes(c.id)?'now':'old'}" style="--c:${c.c[0]};--t:${c.c[1]}" title="${esc(c.n)}">${c.id==='bonus'?'Bonus':`${no(c.i)}<small>${esc(c.n)}</small>`}</th>`).join('')}<th class="w r">Total</th><th class="w r pl">Place</th><th class="w x"></th></tr></thead><tbody>${S.teams.map((t,i)=>`<tr><td><input id="n${i}" data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of ${TM} ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}"></td>${COLS.map((c,j)=>`<td class="${now.includes(c.id)?'':'old'}"><input id="p${i}-${j}" data-i="${i}" data-j="${j}" inputmode="decimal" maxlength="5" autocomplete="off" aria-label="Team ${i+1}, ${esc(c.n)} points" value="${esc(t.p[c.id]??'')}"><small id="m${i}-${j}"></small></td>`).join('')}<td class="tot" id="tot${i}"></td><td class="pl" id="pl${i}"></td><td class="x"><button data-x="${i}" aria-label="Remove team ${i+1}">×</button></td></tr>`).join('')}</tbody></table><div class="acts"><button id="s-add">${alone_?'Add a name':'Add team'}</button><button id="s-all">${wide?'Show only these rounds':'Show every round'}</button></div><p style="padding:4px">${phones?`Points come from ${many?'each quizmaster’s':'your'} marks. A number you type replaces them until you clear the box.${owns.length?'<br>'+owns.join('<br>'):''}`:'Outlined columns are the ones to fill in now.'}</p>`;
  S.teams.forEach((t,i)=>COLS.forEach((c,j)=>check($(`p${i}-${j}`))));
  totals();
}

// ---- Drawing
function here(){const g=P[S.p]||P[0];return[g,steps(g)[S.i]||steps(g)[0]]}
// Puts HTML in a box only when it is different, and keeps the keyboard's place
function fill(i,h){const b=$(i);if(b.h===h)return;const f=b.contains(document.activeElement)?document.activeElement:null,k=f&&(f.id?'#'+f.id:Object.entries(f.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(''));b.h=h;b.innerHTML=h;if(k)b.querySelector(k)?.focus()}
function notesOnly(){stale();const [g,x]=here();fill('priv',notes(g,x));fill('who',who(g,x));hint(g,x);if(g.t==='scores'&&lead||g.t==='board'||kindOf(asked_(g,x)).live||(shown&&asked_(g,x)?.y))players_(g,x)}
function draw(){
  stale();
  S.p=Math.max(0,Math.min(S.p,P.length-1));
  const g=P[S.p],st=steps(g);S.i=Math.max(0,Math.min(S.i,st.length-1));
  const x=st[S.i],r=R[g.r],over_=won(g,x),nx=over_?undefined:st[S.i+1],ng=P[after_(S.p)],rid=ridOf(g),answering=g.t==='answers'||g.t==='reveal';
  if(mine()&&g.t==='interval'&&g.x&&S.endfor!==g.id){S.endfor=g.id;S.end=0;S.mins=+g.x.mins||5}
  if(mine()&&g.t==='interval'&&!S.end){S.len=S.mins;S.end=tnow()+S.mins*60000}
  if(mine()&&!S.brk&&!hand&&!intro&&(g.t==='intro'||(g.t==='win'&&ranks().length)))intro=tnow();
  lockJokers();if(mine())countIn(g,x);save();players_(g,x);save();
  const off=many&&!mine();document.body.classList.toggle('waiting',off);document.body.classList.toggle('hand',!!hand&&!off);
  $('part').textContent=S.brk||off?'':partName(z,P,g.part);$('now').textContent=S.brk?'Holding page':name(g);
  const shut=answering||S.shut[(g.t==='bonus'?'b-':'')+r?.id];
  $('phase').hidden=off||!!hand||S.brk||!['round','bonus','answers','reveal'].includes(g.t)||(answering&&!phones)||kindOf(asked_(g,x)).buzz||(kindOf(asked_(g,x)).secret&&!kindOf(asked_(g,x)).input)||!!listOf(asked_(g,x));
  $('phase').textContent=phones?(shut||(x.k==='q'&&S.fin[rid]?.[x.i])?(S.phase==='vote'&&!shown?`${cap(TMS)} can vote now`:'Answering closed'):x.k==='eg'?'Example':x.k==='ready'||x.k==='stake'||(kindOf(asked_(g,x)).secret&&!S.act.id)||(x.k==='title'&&(solo(r)||r.late))?`${cap(TMS)} can’t answer yet`:`${cap(TMS)} can answer now`):'Answers hidden from players';$('phase').className=phones&&/ now$/.test($('phase').textContent)?'ans-on':'';
  fill('pips',!off&&!hand&&!S.brk&&r&&st.some(s=>s.k==='q')&&x.k!=='title'&&x.k!=='ready'?r.q.map((_,i)=>`<button data-q="${i}" aria-label="Question ${i+1}" ${x.k==='q'&&x.i===i?'aria-current="true"':''}>${i+1}</button>`).join(''):'');
  document.body.classList.toggle('roomy',['q','eg','bonus','reveal','stake'].includes(x.k)||['hold','intro','win','board','note','interval'].includes(g.t)||(g.t==='scores'&&lead));
  const grid=g.t==='scores'&&!lead&&!S.brk&&!off&&!(hidden_()&&phones);
  $('grid').hidden=!grid;$('desk').hidden=grid;if(grid)table(g);
  fill('priv',notes(g,x));fill('who',who(g,x));
  // Reveal: only while giving answers, and on the examples
  canShow=!S.brk&&!off&&!hand&&(x.k==='list'||x.k==='eg'||(answering&&(x.k==='q'||x.k==='reveal'))||(g.t==='round'&&x.k==='q'&&straight(r)));
  const m=current(),busy=S.brk||off||!!hand,play=!busy&&isClip(m)&&!answering&&!shown&&!clipAt,next_=busy||play?'':duty(g,x);
  const peek=!canShow?'':x.k==='list'?(shown<r.q.length?`Reveal answer ${shown+1}`:'Hide answers'):`${shown?'Hide':'Reveal'} ${loose(asked_(g,x))?'result':'answer'}`;
  // The big button plays a clip that hasn't been played, then reveals an answer, then moves on. Skip passes over it
  owed=play?'play':next_&&next_!=='reveal'?next_:!busy&&g.t==='hold'&&mixed&&!passed.has('mix')&&!named().length?'mix':/^Reveal/.test(peek)?'reveal':!busy&&g.t==='scores'&&!lead&&!(g.last&&z.win?.on)?'lead':'';
  $('peek').textContent=owed==='right'?'Wrong':owed?'Skip':slimPage.matches&&/^Hide (answer|result)$/.test(peek)?'Hide':peek;$('peek').hidden=!owed&&!peek;$('peek').setAttribute('aria-label',owed?{right:'Wrong',play:`Go on without playing the ${kind(m)}`,reveal:'Go on without revealing',lead:'Go on without the leaderboard'}[owed]||`Skip: ${DO[owed]?.(g,x)||''}`:peek);
  let ex='';
  if(!off&&!hand&&(S.brk||g.t==='hold'))ex='Test everyone’s sound';
  if(!busy&&!play){
    if(isClip(m))ex=clipAt>0?`Stop ${kind(m)}`:clipAt?`Play ${kind(m)} again`:`Play ${kind(m)}`;
    else if(over_)ex='Ask the rest';
    else if(x.k==='list'&&shown<r.q.length)ex=armed==='all'?'Press again to reveal all':'Reveal them all';
    else if(g.t==='round'&&x.k==='title')ex=solo(r)||r.late?'':list?'Hide questions':'Show questions';
    else if(g.t==='intro'||(g.t==='win'&&ranks().length))ex='Play it again';
    else if(g.t==='interval'&&!hal)ex='Add a minute';
    else if(g.t==='scores'&&(lead||(!owed&&!(g.last&&z.win?.on))))ex=lead?'Enter points':'Show leaderboard to players';
  }
  $('extra').textContent=ex;$('extra').hidden=!ex;
  $('less').hidden=busy||g.t!=='interval'||!!hal;
  $('prank').hidden=busy||g.t!=='interval'||!z.prank?.on;$('prank').textContent=hal?'Fix the screen':'Pretend to restart the quiz';
  $('undo').hidden=!gone||!grid;if(gone)$('undo').textContent=`Put ${gone.t.n.trim()||'the team'} back`;
  $('brk').hidden=!boss||S.brk||g.t==='hold';
  $('pass').hidden=S.brk||g.r===undefined||trial;
  $('prev').hidden=S.brk;$('prev').disabled=off||(!S.brk&&(S.p===0&&S.i===0||(!boss&&!trial&&S.i===0&&whose(z,P[before_(S.p)])!==role)));
  const to=nx?(nx.k==='stake'||nx.k==='q'?`Question ${nx.i+1}`:nx.k==='title'?x.k==='ready'?'Start the round':rname(r):nx.k==='eg'?'Example':nx.k==='all'?'All the questions':'Answers list'):ng?name(ng):'';
  const pass=!trial&&!nx&&ng&&whose(z,ng)!==role;
  const label=owed==='play'?`Play ${kind(m)}`:owed==='reveal'?peek:owed==='lead'?'Show leaderboard':DO[owed]?DO[owed](g,x):S.back&&!nx?(/^s/.test(S.back)?'Back to scores':'Back to where you were'):g.t==='hold'&&to?'Start the quiz':pass?`Hand over to ${called(whose(z,ng))}`:to==='Start the round'?to:to?`Next: ${to.length>26?to.slice(0,25)+'…':to}`:trial?'End rehearsal':'The end';
  $('next').textContent=off?`Waiting for ${called(turn())}`:S.brk?'Carry on':hand?'Start':armed==='go'?`Press again: ${label.replace(/^Next: /,'')}`:label;$('next').disabled=off||(!S.brk&&!to&&!hand&&!owed&&!trial);
  talkBar();hint(g,x);clock(g,x);selfBar();talkSwitch(g,x);aloud(g,x);
}
// The screen the service said was too large to send
let large='';const place_=()=>JSON.stringify([S.p,S.i,S.phase,shown]);
// Rounds whose answers would be closed by going to a place in the running order
const closing=p=>phones?R.flatMap((r,i)=>[[r.id,at('answers',i),at('round',i),rname(r)],[r.bonus&&'b-'+r.id,at('reveal',i),at('bonus',i),`Bonus question ${no(i)}`]]).filter(([id,a,b])=>id&&b>=0&&S.p>=b&&a>S.p&&a<=p&&S.reach[id]&&!S.shut[id]):[];
const onward=()=>!S.brk&&!hand&&!owed&&lastOf()&&!S.back&&(!many||mine());
// A line above the big button when pressing it does something that can't be seen from its name
function hint(g,x){
  const l=onward()?closing(after_(S.p)):[];let t='';
  if(l.length){
    const slow=l.filter(([id])=>known(id)).flatMap(([id])=>S.teams.filter(t=>t.n.trim()&&!(sits()&&S.mt[role]===t.id)&&QS(id).some((_,q)=>!said(t,id,q))).map(t=>t.n));
    t=`Going on closes answers to ${l.map(c=>c[3]).join(' and ').replace(/[.?!]$/,'')}.${slow.length?(names_=>names_.length>2&&names_.length===S.teams.filter(t=>t.n.trim()).length?' No team has finished.':` Still going: ${names_.join(', ')}.`)([...new Set(slow)]):''}`;
  }
  else if((owed==='show'||owed==='vote')&&!S.phase&&!entriesOf(...spotOf(g,x)).length)t=`No ${TMS} have answered yet.`;
  else if(S.phase==='vote'&&!shown&&phones){const slow=named().filter(t=>!isOwn(t,R[g.r])&&S.act.id!==t.id&&!cast(t,...spotOf(g,x)));t=slow.length?`Still to vote: ${slow.length===named().length&&slow.length>2?'everyone':slow.map(t=>t.n).join(', ')}.`:''}
  else if(owed==='reveal'&&g.t==='round'&&phones&&!S.fin[R[g.r].id]?.[x.i]&&!kindOf(R[g.r].q[x.i]).buzz&&!kindOf(R[g.r].q[x.i]).secret){
    const rid=R[g.r].id,out=outs(rid,x.i),slow=named().filter(t=>!isOwn(t,R[g.r])&&!out.includes(t.id)&&!said(t,rid,x.i));t=slow.length?`Still answering: ${slow.length===named().length&&slow.length>2?'everyone':slow.map(t=>t.n).join(', ')}.`:'';
  }
  else if(g.t==='scores'&&g.last&&!lead&&!S.brk&&!hand&&(!many||mine())){const n=unmarked();if(n)t=`${n} ${n===1?'answer still counts':'answers still count'} as 0.`}
  if(large&&large===place_())t=`That was too large to show, so players still see the screen before. ${S.phase||shown?'Take a drawing or two off, or go on.':'Go on to the next one.'}`;
  $('hint').textContent=t;$('hint').hidden=!t;
}

// ---- Countdown on players' screens
const canTime=(g,x)=>!S.brk&&!hand&&(!many||mine())&&((g.t==='round'&&(x.k==='q'||x.k==='all'||(x.k==='title'&&!solo(R[g.r])&&!R[g.r].late)))||g.t==='bonus')&&!(shown&&g.t==='round'&&x.k==='q');
const left=()=>Math.max(0,Math.ceil((S.tend-tnow())/1000));
function clock(g,x){
  const on=canTime(g,x)&&(!S.auto.on||!!S.tend)&&(!!S.tend||!['send','start','buzz','right','play'].includes(owed));$('clock').hidden=!on;if(!on)return;
  fill('clock',S.tend?`<b id="secs"></b><button data-sec="add">Add 15</button><button data-sec="0">${left()?'Stop':'Clear'}</button>`:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/></svg><span>Countdown</span>'+[15,30,60].map(n=>`<button data-sec="${n}" aria-label="Start a ${n} second countdown">${n}</button>`).join(''));
  tick();
}
let ran=false;
function tick(){const e=$('secs');if(!e)return;const s=left();e.textContent=s?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'Time’s up';e.classList.toggle('low',s<=5);if(!!s!==ran){ran=!!s;const [g,x]=here();clock(g,x)}}
$('clock').onclick=e=>{
  const v=e.target.dataset?.sec;if(!v||(many&&!mine()))return;const now=tnow();
  if(v==='add'){S.tlen=left()?S.tlen+15:15;S.tend=Math.max(now,S.tend)+15000}else if(+v){S.tlen=+v;S.tend=now+v*1000}else S.tend=S.tlen=0;
  draw();
};

// ---- Reactions from players, shown beside what they see for a few seconds
function cheer({k,n}){
  const r=QZ.REACT?.[k];if(!r||trial)return;const b=$('cheer'),old=[...b.children].find(e=>e.dataset.k===String(k));
  const e=old||document.createElement('span');clearTimeout(e.t);e.n=(e.n||0)+1;
  if(!old){e.dataset.k=k;e.innerHTML=`${r.svg}<b></b>`;b.append(e)}
  e.lastChild.textContent=e.n>1?e.n:n;e.t=setTimeout(()=>e.remove(),4000);
}
function current(){const [g,x]=here(),r=R[g.r],q=x.k==='bonus'||x.k==='reveal'?r.bonus:x.k==='q'?r.q[x.i]:x.k==='eg'?r.eg[x.i]:g.t==='note'?g.x:null;return q?(shown&&q.am?q.am:media(q)):null}

// ---- Questions with more than one part: clues, votes, buzzers and secret words
const mixed=z.sides==='mix'&&boss;
const asked_=(g,x)=>{const r=R[g.r];return x.k==='q'?r.q[x.i]:x.k==='eg'?r.eg[x.i]:x.k==='bonus'||x.k==='reveal'?r.bonus:null};
const spotOf=(g,x)=>[x.k==='eg'?'e-'+R[g.r].id:ridOf(g),x.k==='q'||x.k==='eg'?x.i:0];
const rivals=()=>named().filter(t=>!(S.buzz.out||[]).includes(t.id)&&!outs(spotOf(...here())[0],spotOf(...here())[1]).includes(t.id));
// The team to act next: the one picked, or whoever has had the fewest turns
function actor(){
  const [g]=here(),l=named().filter(t=>!isOwn(t,R[g.r]||{})),n=t=>Object.values(S.turns).flatMap(o=>Object.values(o)).filter(x=>x===t.id).length;
  return l.find(t=>t.id===chosen)||l.reduce((a,t)=>!a||n(t)<n(a)?t:a,null);
}
// Whether only one team is left in a round that knocks teams out, with questions still to come
function won(g,x){
  const r=R[g.r];if(g.t!=='round'||x.k!=='q'||!shown||!r.rules?.out||S.i>=steps(g).length-1)return false;
  const l=named().filter(t=>!isOwn(t,r)),out=outs(ridOf(g),x.i+1);return l.length>1&&l.filter(t=>!out.includes(t.id)).length===1;
}
const lastOf=()=>S.i>=steps(P[S.p]).length-1||won(...here());
// What a question still has to do, in order, before the answer or the next question
function duty(g,x){
  const q=asked_(g,x);if(!q||!(g.t==='round'||g.t==='bonus'))return'';
  const [rid,i]=spotOf(g,x),k=kindOf(q),eg=x.k==='eg',fin=!eg&&!!S.fin[rid]?.[i],live=!eg&&phones&&!fin,todo=w=>!passed.has(w);
  if(q.y&&!eg&&k.buzz&&phones&&S.buzz.who)return'right';
  if(q.y&&!shown){
    if(live&&k.secret&&!S.act.id&&todo('send')&&actor())return'send';
    if(live&&k.secret&&S.act.id&&!S.act.go&&todo('start'))return'start';
    if(live&&k.buzz&&!S.buzz.id&&todo('buzz'))return'buzz';
    if(!fin&&S.stage<stagesOf(q)&&todo('stage')&&!(k.buzz&&phones&&S.buzz.id&&!rivals().length))return'stage';
    const l=phasesOf(q);if(!eg&&phones&&!(k.live&&entriesOf(rid,i).length>1)){if(!S.phase&&l.includes('show')&&todo('show'))return'show';if(S.phase!=='vote'&&l.includes('vote')&&todo('vote'))return'vote'}
  }
  return g.t==='round'&&x.k==='q'&&straight(R[g.r])&&!shown?'reveal':'';
}
// The big button's words for each of them
const DO={
  send:()=>`Send the words to ${nameById(actor()?.id)}`,start:()=>'Start the countdown',buzz:()=>'Open the buzzers',right:()=>'Right',
  stage:(g,x)=>kindOf(asked_(g,x)).more||'Show more',show:()=>'Show the answers',vote:(g,x)=>kindOf(asked_(g,x)).secret?'Let the others guess':'Start the vote',mix:()=>'Mix the teams'
};
// Nothing more can be answered on this question
function shutNow(rid,i){(S.fin[rid]||={})[i]=1;if(straight(R.find(r=>r.id===rid)||{}))S.fin[rid].given=1;if(S.buzz.on){S.buzz.on=false;tell({buzzer:{on:false}})}if(S.act.id)tell({secret:null});S.tend=S.tlen=0}
function openBuzzers(out=S.buzz.out||[],who=''){S.buzz={on:true,id:Math.max(tnow(),(S.buzz.id||0)+1),who,out};tell({buzzer:{on:!who,out,id:S.buzz.id}})}
function doing(k){
  const [g,x]=here(),[rid,i]=spotOf(g,x),q=asked_(g,x);disarm();
  if(k==='mix')return mixing();
  if(k==='right')return right();
  if(k==='stage')S.stage++;
  if(k==='buzz')openBuzzers();
  if(k==='send'){const t=actor();S.act={id:t.id};if(S.words[rid])delete S.words[rid][i];(S.turns[rid]||={})[i]=t.id;deal()}
  if(k==='start'){S.act.go=1;S.tlen=+(R[g.r].rules?.secs||q.x?.secs||kindOf(q).secs)||60;S.tend=tnow()+S.tlen*1000}
  // With no answers there is nothing to show or vote on
  if((k==='show'||k==='vote')&&!S.phase&&!entriesOf(rid,i).length){passed.add('show');passed.add('vote');return draw()}
  if(k==='show'||k==='vote'){shutNow(rid,i);S.phase=k}
  draw();
}
// Marks given with a press, which can be taken back together with whatever the press did
function award(l,n){
  const [g,x]=here(),[rid,i]=spotOf(g,x);
  undos.push({r:rid,q:i,l:l.map(([t])=>[t,S.marks[t]?.[rid]?.[i]]),n,back:copy({fin:S.fin,act:S.act,shown,buzz:S.buzz})});
  for(const [t,v] of l)((S.marks[t]||={})[rid]||={})[i]=v;
}
const giveIt=()=>{const [g,x]=here();if(canShow&&!shown)return reveal();const [rid,i]=spotOf(g,x);if(g.t==='bonus')shutNow(rid,i);draw()};
function right(){const t=S.buzz.who;if(!t)return;award([[t,1]],nameById(t));S.buzz.who='';S.buzz.by=t;giveIt()}
function wrong(){
  const t=S.buzz.who;if(!t)return;moved=tnow();award([[t,0]],nameById(t));S.buzz.who='';S.buzz.out=[...(S.buzz.out||[]),t];
  if(!shown){if(rivals().length)openBuzzers();else{S.buzz.on=false;tell({buzzer:{on:false}})}}draw();
}
function buzzed(m){
  if(!mine()||!S.buzz.on||S.buzz.who||S.buzz.by||!rivals().some(t=>t.id===m.id)||(m.race!==undefined&&String(m.race)!==String(S.buzz.id)))return;
  S.buzz.who=m.id;S.buzz.ms=m.ms;S.tend=S.tlen=0;if(!inside)safe(()=>QZ.fx?.('buzz'));$('heard').textContent=`${nameById(m.id)} buzzed first`;draw();
}
const ownTurn=(g,x)=>[R[g.r]?.id,x.i,S.phase].join('/');
// A round's own countdown starts with each question, once anything to play has been played
function countIn(g,x){
  if(boss&&S.auto.on===undefined&&z.auto?.on)S.auto={on:true};
  if(boss&&!trial&&!inside&&!along&&z.auto?.on&&S.auto.on&&S.p===0&&!flag(ALONG+'-chosen')&&plays_()){along=true;setFlag(ALONG,true)}
  const u=R[g.r]?.rules||{},q=asked_(g,x);if(g.t!=='round'||x.k!=='q'||hand||S.brk||shown||S.tend||!(u.secs||u.speed))return;
  const k=kindOf(q),at_=ownTurn(g,x);if(S.tfor===at_||S.tfor==='self/'+selfTurn()||k.secret||(k.buzz&&!S.buzz.id)||(isClip(media(q))&&!clipAt)||(S.fin[R[g.r].id]?.[x.i]&&S.phase!=='vote'))return;
  S.tfor=at_;S.tlen=+u.secs||20;S.tend=tnow()+S.tlen*1000;
}
// When the time for a question is up, nothing more is taken
function timeUp(){
  const [g,x]=here(),u=R[g.r]?.rules||{},rid=ridOf(g);if(!mine()||S.brk||hand||g.t!=='round'||x.k!=='q'||!S.tend||S.phase||shown||!(u.secs||u.speed)||S.fin[rid]?.[x.i]||tnow()<S.tend+1200)return;
  if(S.buzz.who)return;if(kindOf(asked_(g,x)).secret)return;const end=S.tend,len=S.tlen;shutNow(rid,x.i);S.tend=end;S.tlen=len;draw();
}
const chip=(k,t,on,more='')=>`<button data-${k}="${esc(t.id)}" ${on===undefined?'':`aria-pressed="${on}"`} ${more}>${esc(t.n)}</button>`;
const undoIt=()=>undos.length&&!shown?`<button id="unmark">Undo: ${esc(undos.at(-1).n)}</button>`:'';
function panels(g,x,q,rid,i){
  if(!q?.y||!phones||x.k==='eg')return'';const k=kindOf(q),asking=g.t==='round'||g.t==='bonus',fin=S.fin[rid]?.[i];let h='';
  if(k.buzz&&asking&&S.buzz.id){
    const b=S.buzz,w=nameById(b.who),out=(b.out||[]).map(nameById),fast=b.ms>0?` in ${(b.ms/1000).toFixed(1)} seconds`:'';
    if(w)h+=`<section class="r-first"><h2>First to buzz${fast}</h2><p class="ask">${esc(w)}</p><p>${shown?'Were they right?':'Hear their answer, then press Right or Wrong.'}</p></section>`;
    else if(b.on)h+=sec('Buzzers are open',`<p>${out.length?`Wrong so far: ${esc(out.join(', '))}. The others can still buzz.`:'Waiting for the first buzz.'}</p>${undos.length?`<div class="acts">${undoIt()}</div>`:''}<details data-keep="hand" ${kept.has('hand')?'open':''}><summary>Choose who was first</summary><div class="acts">${rivals().map(t=>chip('first',t)).join('')}</div></details>`);
    else if(!shown)h+=sec('Buzzers are closed',`<p>${b.by?`${esc(nameById(b.by))} got it.`:'Nobody got it.'}</p>${undos.length?`<div class="acts">${undoIt()}</div>`:''}`);
  }
  if(k.secret&&asking){
    const a=S.act.id||(shown&&listOf(q)?S.turns[rid]?.[i]:''),who_=actor(),scored=a&&S.marks[a]?.[rid]?.[i]!==undefined,again=S.act.go||shown?'':`<div class="acts"><button data-turn="">Choose another ${TM}</button></div>`;
    if(!a&&!fin&&who_)h+=sec('Whose turn is it?',`<div class="acts">${named().filter(t=>!isOwn(t,R[g.r])).map(t=>chip('turn',t,t.id===who_.id)).join('')}</div><p class="r-note">Only their screens get the words.</p>`);
    else if(a&&listOf(q)){
      const t=S.teams.find(t=>t.id===a),l=listOf(q),v=t?gave(t,rid,i).replace(/^▸+/,''):'';
      h+=`<section class="r-words"><h2>${esc(nameById(a))}: press each word as it’s guessed</h2><p class="big" role="status">${l.filter((_,j)=>v[j]==='y').length} of ${l.length}</p><div class="acts">${l.map((w,j)=>`<button data-word="${j}" data-r="${rid}" data-q="${i}" aria-pressed="${v[j]==='y'}">${v[j]==='y'?'<i aria-hidden="true">✓</i>':''}${cover&&!shown?`Word ${j+1}`:esc(w)}</button>`).join('')}</div>${again}</section>`;
    }
    else if(a&&!scored&&!k.input)h+=sec(S.act.go||shown?'Who got it?':`Up now: ${esc(nameById(a))}`,`<div class="acts">${named().filter(t=>t.id!==a).map(t=>chip('got',t)).join('')}<button data-got="">Nobody</button></div><p class="r-note">The ${TM} that got it and ${esc(nameById(a))} both score.</p>${again}`);
    else if(a&&!scored&&!shown)h+=sec('Up now',`<p class="big">${esc(nameById(a))}</p><p>The words are on their screen. Everyone else answers on their phones.</p>${again}`);
  }
  return h+(shown?'':onScreens(g,x,q,rid,i));
}
// Everyone's answers as they are on players' screens, each with a way to take it off. They come after the marks once the answer is showing
function onScreens(g,x,q,rid,i){
  if(!q?.y||!phones||x.k==='eg')return'';const k=kindOf(q),asking=g.t==='round'||g.t==='bonus';let h='';
  if(k.gallery&&(S.phase||(!asking&&phasesOf(q).length>1)||shown)){
    const l=entriesOf(rid,i,true),v=votesOf(rid,i);
    if(l.length)h+=sec(S.phase==='vote'&&!shown?`On players’ screens, without names. ${v.length} ${v.length===1?'vote':'votes'} in`:'On players’ screens',`<ul class="r-ents">${l.map(e=>{const t=S.teams.find(t=>t.id===e.id);return`<li class="${e.off?'gone':''}"><div>${e.off?'Taken off the screen':inside_(q,rid,i,said(t,rid,i))}</div><span>${esc(e.n)}</span><button data-off="${esc(e.id)}" data-r="${rid}" data-q="${i}" aria-label="${e.off?'Put back':'Take off the screen'}: ${esc(e.n)}">${e.off?'Put back':'Take off'}</button></li>`}).join('')}</ul>`);
  }
  return h;
}
// Presses inside those parts. True when it was one of them
function panelClick(e){
  const b=e.target.closest('button');if(!b)return false;const d=b.dataset,[g,x]=here();
  if(d.way!==undefined){chooseWay(d.way);return true}
  if(d.turn!==undefined){if(d.turn)chosen=d.turn;else{delete S.turns[ridOf(g)]?.[x.i||0];S.act={};tell({secret:null})}draw();return true}
  if(d.first!==undefined){buzzed({id:d.first});return true}
  if(d.got!==undefined){
    const a=S.act.id,l=named().filter(t=>t.id!==a).map(t=>[t.id,t.id===d.got?1:0]);award([...l,[a,d.got?1:0]],d.got?nameById(d.got):'nobody');giveIt();return true;
  }
  if(d.word!==undefined){const o=((S.words[d.r]||={})[d.q]||={});o[d.word]=b.getAttribute('aria-pressed')==='true'?0:1;stale();draw();return true}
  if(d.off!==undefined){const o=((S.off[d.r]||={})[d.q]||={});if(o[d.off])delete o[d.off];else o[d.off]=1;large='';draw();return true}
  if(d.unsay!==undefined){tell({unsay:d.unsay});msgs=msgs.filter(m=>String(m.id)!==d.unsay);messages();return true}
  return false;
}

// ---- The quiz running itself
const ALONG='quiz-along-'+CODE,ALOUD='quiz-aloud',flag=k=>{try{return!!localStorage.getItem(k)}catch{return false}},setFlag=(k,v)=>{try{v?localStorage.setItem(k,'1'):localStorage.removeItem(k)}catch{}};
let along=boss&&!trial&&flag(ALONG),spoken='',spokeAt=0,voice=flag(ALOUD);
// Whether someone has joined the quiz as a player in this browser
const plays_=()=>{try{const o=JSON.parse(localStorage.getItem('quiz-team-'+CODE));return!!(o?.id||o?.wait)}catch{return false}};
addEventListener('storage',e=>{if(e.key==='quiz-team-'+CODE&&S.p===0)draw()});
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,hidden_=()=>along&&!!S.auto.on;
const ways=()=>`<div class="ways" role="group" aria-label="Who runs the quiz">${[['me','I do'],['self','It runs itself'],['play','It runs itself and I play']].map(([k,t])=>`<button data-way="${k}" aria-pressed="${k===(S.auto.on?along?'play':'self':'me')}">${t}</button>`).join('')}</div>${S.auto.on?`<p>${along?'This device shows only what players see, with Pause and Skip. Play on your phone, or in another tab.'+(phones?'':' Type in the points at each Scores screen.'):phones?'It asks, waits, gives the answers and adds up. Go on early or pause whenever you like.':'It asks, waits and gives the answers. At each Scores screen you have two minutes to type in the points.'}${along?' Leave this page open.':''}</p>`:''}${canSpeak&&(S.auto.on||voice||$('dlg').open)?`<label class="r-tick"><input type="checkbox" id="speak" ${voice?'checked':''}> Read the questions aloud on this device</label>`:''}`;
const chooser=()=>boss&&!inside?sec('Who runs the quiz?',ways()):'';
function chooseWay(k){
  along=k==='play';if(!trial){setFlag(ALONG,along);setFlag(ALONG+'-chosen',true)}S.auto=k==='me'?{on:false}:{on:true,key:''};if(k==='me')S.tend=S.tlen=0;
  if($('dlg').open)wayPage();draw();
}
function wayPage(){
  if(!$('dlg').open)$('dlg').showModal();
  $('dlg').innerHTML=`<h2>Who runs the quiz?</h2>${ways()}<div class="acts"><button id="no" class="solid">Done</button></div>`;$('no').onclick=()=>$('dlg').close();
  $('dlg').querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>chooseWay(b.dataset.way));$('no').focus();
}
$('selfrun').onclick=wayPage;
addEventListener('change',e=>{if(e.target.id!=='speak')return;voice=e.target.checked;setFlag(ALOUD,voice);if(voice)say('This is how the questions will sound.');else speechSynthesis.cancel()});
// Reads out what players see: the question and its choices, then the answer once it is showing
function say(t){if(!canSpeak||!t)return;safe(()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices();u.lang='en-GB';u.voice=v.find(x=>x.lang==='en-GB'&&x.localService)||v.find(x=>/^en/.test(x.lang))||null;u.rate=.95;speechSynthesis.speak(u);spokeAt=tnow()})}
const speaking=()=>voice&&canSpeak&&(speechSynthesis.speaking||speechSynthesis.pending)&&tnow()-spokeAt<45000;
function wordsFor(g,x){
  if(g.t==='note')return[g.x.p,g.x.h].filter(Boolean).join('. ');const r=R[g.r];if(!r||r.hid)return'';
  if(x.k==='title'||x.k==='ready')return list&&g.t==='round'?r.q.map((q,i)=>`Question ${i+1}. ${lineOf(q,r)}`).join(' '):x.k==='title'&&z.joker&&!solo(r)?'':`${g.t==='answers'?'The answers to round':'Round'} ${no(g.r)}. ${rname(r)}.`;
  if(x.k==='list')return shown?`${r.q[shown-1].t||''} ${r.q[shown-1].a}`:'';
  const q=asked_(g,x);return!q?'':shown&&(x.k!=='bonus')?`${loose(q)?'':`The answer is ${q.a}. `}${q.n||''}`:S.phase?'':lineOf(q,r);
}
const lineOf=(q,r)=>`${q.t||r?.ask||''}${choices(q)?(/[.?!…]$/.test(q.t||r?.ask||'')?' ':'. ')+choices(q).map((o,i)=>`${'ABCDEF'[i]}, ${o}`).join('. '):''}`;
function aloud(g,x){
  if(!voice||!canSpeak||!mine()||hand||S.brk)return;const k=[P[S.p].id,S.i,shown,list,S.phase].join('/');if(k===spoken||clipAt>0)return;spoken=k;const t=wordsFor(g,x);if(t)say(t);else speechSynthesis.cancel();
}
const pace=()=>{const a=z.auto||{},n=(v,d)=>+v>0?+v*1000:d;return{read:n(a.read,5000),think:n(a.think,20000),tell:n(a.tell,8000)}};
const selfKey=()=>JSON.stringify([P[S.p].id,S.i,shown,list,lead,S.stage,S.phase,Math.sign(clipAt),S.buzz.who||0,S.buzz.id||0,S.act.id||0,S.act.go||0,phones?0:S.teams.map(t=>t.p),hand,!!S.tend,!!S.end,[...passed]]);
// Whether everyone who can has answered, voted or chosen
function allIn(){
  const [g,x]=here(),r=R[g.r];if(!r||!phones)return false;const rid=ridOf(g),own=named().filter(t=>!isOwn(t,r));
  if(g.t==='round'&&(x.k==='title'||x.k==='all'))return!!own.length&&own.every(t=>QS(rid).every((_,i)=>said(t,rid,i)));
  const i=x.k==='q'||x.k==='stake'?x.i:0,k=kindOf(asked_(g,x)),l=own.filter(t=>!outs(rid,i).includes(t.id)&&S.turns[rid]?.[i]!==t.id),from=x.k==='stake'?'s-':S.phase==='vote'?'v-':'';
  return!!l.length&&(x.k==='stake'||x.k==='q'||x.k==='bonus')&&!k.buzz&&!(k.secret&&!k.input)&&l.every(t=>said(t,from+rid,i));
}
const press_=()=>{moved=0;if(allIn())passed.add('stage');draw();owed?next():on(true)};
// How long the screen stays, what happens then, and how soon once everyone has answered
function step_(){
  const [g,x]=here(),r=R[g.r],now=tnow(),{read,think,tell:give}=pace(),q=asked_(g,x),slow=t=>Math.max(read,String(t||'').split(/\s+/).length*330);
  const count=ms=>()=>{S.tfor='self/'+selfTurn();S.tlen=Math.max(5,Math.round(ms/1000));S.tend=tnow()+S.tlen*1000;draw()};
  const timed=(ms,start,quick=1500)=>S.tend?[S.tend-now+900,press_,quick]:S.tfor==='self/'+selfTurn()||S.tfor===ownTurn(g,x)?[1200,press_]:[start,count(ms),quick];
  if(g.t==='hold'||g.t==='board')return[Infinity];
  if(hand)return[6000,()=>{hand=0;draw()}];
  if(g.t==='intro'){const w=safe(()=>$('pv').firstElementChild.contentWindow.quizIntro,null);return[(intro||now)-now+1000*(w?w.END-w.PRE+w.lead(cfg()).q+2:62),press_]}
  if(g.t==='win')return[ranks().length?45000:5000,press_];
  if(g.t==='interval')return[Math.max(0,S.end-now)+800,press_];
  if(g.t==='scores')return lead?[12000,press_]:!phones?[12e4,()=>live().some(t=>total(t)>0)?press_():(moved=0,on(true))]:[2500,press_];
  const m=current();
  if(clipAt>0&&isClip(m))return[clipAt-now+(m.len?m.len*1000+8000:18e4),()=>{clipAt=-clipAt;draw()}];
  if(owed==='play')return[g.t==='note'?1500:2500,press_];
  if(g.t==='note')return[+g.x.secs>0?g.x.secs*1000:Math.max(6000,wordsFor(g,x).split(/\s+/).length*400+3000),press_];
  if(x.k==='ready'||(x.k==='title'&&(g.t==='answers'||solo(r)||r.late)))return[g.t==='round'&&(z.joker||r.rules)?9000:5000,press_];
  if(x.k==='title')return!list?[5000,()=>{list=true;draw()}]:timed(think*r.q.length,read,4000);
  if(x.k==='stake')return[12000,press_,1200];
  if(x.k==='all')return r.late?[Math.max(15000,read*r.q.length),press_]:[15000,press_,2500];
  if(x.k==='list')return shown<r.q.length?[shown?Math.max(4500,give*.7):3000,press_]:[give,()=>{moved=0;on(true)}];
  const rid=ridOf(g),i=x.i||0,k=kindOf(q),asking=g.t==='round'||g.t==='bonus',fresh=phones&&q.y&&asking&&x.k!=='eg';
  if(fresh&&owed==='right')return[shown?12000:6000,()=>{if(canShow&&!shown)return reveal();right()}];
  if(shown){const wait_=phones&&x.k==='q'&&!k.buzz&&named().some(t=>markOf(t,rid,i)===null)||(fresh&&k.secret&&S.act.id&&S.marks[S.act.id]?.[rid]?.[i]===undefined);return[give+(q.n?2500:0)+(wait_?8000:0),press_]}
  if(!asking)return[Math.max(3500,read*.8),press_];
  if(x.k==='eg')return[slow(q.t)+think/2,press_];
  if(fresh&&(owed==='buzz'||owed==='send'))return[slow(q.t),press_];
  if(fresh&&owed==='start')return[7000,press_];
  if(S.phase==='show')return[Math.max(give,entriesOf(rid,i).length*3500),press_];
  if(S.fin[rid]?.[i]&&S.phase!=='vote')return[1200,press_];
  return timed(Math.max(8000,think/(S.phase?1:Math.min(stagesOf(q),3))),S.stage>1||S.phase?2500:slow(lineOf(q,r)));
}
const selfTurn=()=>[P[S.p].id,S.i,S.stage,S.phase,(S.buzz.out||[]).length].join('/');
function selfTick(){
  timeUp();const a=S.auto;if(!a.on||!mine()||(!ready&&!trial)||S.brk||a.paused||$('dlg').open)return selfTime();
  const [ms,what,quick]=step_(),key=selfKey();
  if(a.key!==key){S.auto={on:true,key,next:ms===Infinity?0:Math.round(tnow()+Math.max(0,ms))};save()}
  else if(a.next){
    if(quick&&a.next>tnow()+quick&&allIn()){a.next=Math.round(tnow()+quick);save()}
    if(speaking()&&a.next<tnow()+900)a.next=Math.round(tnow()+900);
    if(tnow()>=a.next){a.next=0;a.key='';safe(what);save()}
  }
  selfTime();
}
function pause(){
  const a=S.auto,[g]=here();if(!a.on||!mine())return;
  if(a.paused){
    const same_=a.held===selfKey(),gap=tnow()-a.paused;if(same_&&a.tleft>0){S.tend=tnow()+a.tleft;S.tlen=a.tlen}if(g.t==='interval'&&S.end)S.end+=gap;
    S.auto={on:true,key:same_?selfKey():'',next:same_&&a.rest?tnow()+a.rest:0};
  }else{
    const rest=a.next?Math.max(500,a.next-tnow()):0,tleft=S.tend?Math.max(0,S.tend-tnow()):0,tlen=S.tlen;S.tend=S.tlen=0;S.auto={on:true,paused:tnow(),rest,tleft,tlen,held:selfKey()};
  }
  safe(()=>canSpeak&&(S.auto.paused?speechSynthesis.pause():speechSynthesis.resume()));draw();
}
function selfBar(){
  const [g]=here(),on_=!!S.auto.on&&mine()&&!S.brk&&g.t!=='hold'&&g.t!=='board';document.body.classList.toggle('along',on_&&along);document.body.classList.toggle('selfrun',on_);if(inside&&parent!==window)parent.postMessage({running:on_},location.origin);
  $('self').hidden=!on_;$('selfrun').hidden=!boss;$('pause').textContent=S.auto.paused?'Carry on':'Pause';$('pause').classList.toggle('on',!!S.auto.paused);$('hop').hidden=!along;$('hop').textContent=!phones&&g.t==='scores'&&!lead?$('next').textContent:'Skip';selfTime();
}
function selfTime(){
  if($('self').hidden)return;const a=S.auto,n=Math.ceil((a.next-tnow())/1000);
  const t=a.paused?'Paused':a.next?n>90?`Next step in ${Math.ceil(n/60)} minutes`:n>0?`Next step in ${n}`:'Next step now':a.key&&a.key===selfKey()?'Waiting for you':'';if($('when').textContent!==t)$('when').textContent=t;
}
$('pause').onclick=pause;$('hop').onclick=()=>{if(S.auto.paused)S.auto={on:true,key:''};press_()};
// A timer that keeps its pace when this page is behind another one
function beat(){try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'})));w.onmessage=selfTick;w.onerror=()=>{w.terminate();setInterval(selfTick,250)}}catch{setInterval(selfTick,250)}}
// What this page says while its quizmaster is playing too: nothing that players can't see
function alongNotes(g,x){
  const r=R[g.r],q=asked_(g,x),[rid,i]=r?spotOf(g,x):['',0],open_=q&&shown;
  return sec('Running itself',`<p class="ask">${x.k==='q'&&r?`Question ${x.i+1} of ${r.q.length}`:S.auto.paused?'Paused':'Sit back and play'}</p><p>${S.auto.paused?'Press Carry on when everyone is ready.':'Answers and marks appear here when players see them.'}</p>`,'say')+(open_&&x.k!=='eg'&&phones&&S.buzz.who?sec('Were they right?',`<p class="ask">${esc(nameById(S.buzz.who))}</p><p>It counts as right unless you press Wrong.</p><div class="acts"><button data-judge="1">Right</button><button data-judge="0">Wrong</button></div>`):'')+(open_&&phones&&S.act.id?panels(g,x,q,rid,i):'')+(open_&&phones&&x.k!=='eg'&&!S.buzz.who?marking(rid,i):'')+(x.k==='list'&&shown?marking(rid,shown-1):'');
}

// ---- Team talk and messages
let talked=null,msgs=[];
function talkSwitch(g,x){
  const t=call.state.talk||{},able_=!!z.cams&&t.team!==undefined&&phones&&!alone_;$('tteam').hidden=!able_;$('tteam').textContent=t.team?'Team talk on':'Team talk off';$('tteam').setAttribute('aria-pressed',!!t.team);
  if(!able_||!z.talk?.team||!mine()||!g)return;
  const want=!S.brk&&!hand&&!shown&&['round','bonus'].includes(g.t)&&opened().some(o=>!/^(joker|s-)/.test(o.id)&&o.id.replace(/^v-/,'')===ridOf(g));
  if(want!==talked){talked=want;if(want!==!!t.team)call.talk({team:want}).catch(()=>{talked=null})}
}
$('tteam').onclick=()=>call.talk({team:!call.state.talk.team}).catch(()=>{});
// The quizmaster can go to one team, who alone hear them, and come back
$('tvisit').onclick=()=>{
  const go_=id=>call.talk({visit:id}).catch(()=>{saidWhy='That didn’t get through. Try again.';talkBar();setTimeout(()=>{saidWhy='';talkBar()},4000)});if(call.state.visit)return go_('');
  $('dlg').innerHTML=`<h2>Visit a team</h2><p>Only they will hear you, until you leave.</p><div class="acts">${named().map(t=>`<button data-visit="${esc(t.id)}">${esc(t.n)}</button>`).join('')}</div><div class="acts"><button id="no">Cancel</button></div>`;
  $('no').onclick=()=>$('dlg').close();$('dlg').querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>{$('dlg').close();go_(b.dataset.visit)});$('dlg').showModal();
};
function heardMsg(m){if(m.to==='team')return;msgs=[...msgs.filter(x=>x.id!==m.id),m].slice(-30);messages()}
function messages(){
  if(!msgs.length)return fill('msgs','');const one=m=>`<li><p><b>${esc(m.n||'')}</b> ${esc(m.t||'')}</p>${m.id===undefined?'':`<button data-unsay="${esc(m.id)}" aria-label="Take down: ${esc(m.t||'')}">Take down</button>`}</li>`,l=[...msgs].reverse();
  fill('msgs',`<section><h2>Messages</h2><ul>${one(l[0])}</ul>${l.length>1?`<details data-keep="msgs" ${kept.has('msgs')?'open':''}><summary>${l.length-1} earlier</summary><ul>${l.slice(1).map(one).join('')}</ul></details>`:''}</section>`);
}
$('msgs').onclick=panelClick;$('msgs').addEventListener('toggle',e=>{const k=e.target.dataset?.keep;if(k)kept[e.target.open?'add':'delete'](k)},true);

// ---- Mixing the people who are here into teams
const TEAMS=['The Early Birds','Table for Six','The Long Shots','Hedge Your Bets','The Second Guessers','Rough Diamonds','The Tie Breakers','Educated Guesses','The Night Owls','Plan B','The Usual Suspects','Quick Off the Mark'];
let here_=null,mixN=0,sides=[],held_='',mixAsk;
const heads=n=>Math.max(1,String(n||'').split(/\s*(?:,|&|\+|\band\b)\s*/i).filter(Boolean).length);
function mixHere(l){
  const p=l.map(h=>({id:String(h.id||h.k||''),n:h.n||S.teams.find(t=>t.id===h.team)?.n||'Someone',home:h.home||'',team:h.team})).filter(h=>h.id),old=JSON.stringify(here_);here_=p;
  // Someone who arrives after the mixing joins the smallest team, and someone who leaves goes
  if(sides.length){for(const s of sides)s.who=s.who.filter(w=>p.some(h=>h.id===w.id)).map(w=>p.find(h=>h.id===w.id));for(const h of p)if(!sides.some(s=>s.who.includes(h)))sides.reduce((a,s)=>size_(s)<size_(a)?s:a).who.push(h)}
  if(JSON.stringify(p)!==old)mixPage();
}
const size_=s=>s.who.reduce((n,h)=>n+heads(h.n),0);
function shuffleTeams(){
  const n=Math.max(2,Math.min(mixN,here_.length)),was_=sides;sides=QZ.order.mix(here_.map(h=>({...h,w:heads(h.n)})),n).map((who_,i)=>({n:was_[i]?.n||TEAMS[(i+mixFrom)%TEAMS.length],who:who_.map(w=>here_.find(h=>h.id===w.id))}));held_='';mixPage();
}
let mixFrom=0;
function mixing(){
  $('mix').hidden=false;mixFrom=Math.floor(Math.random()*TEAMS.length);sides=[];here_=null;mixN=0;held_='';mixPage();const look=()=>trial?mixHere(PRETEND):tell({here:true});look();clearInterval(mixAsk);mixAsk=setInterval(look,4000);$('m-back').focus();
}
const mixShut=()=>{clearInterval(mixAsk);$('mix').hidden=true;draw()};
function mixPage(){
  const l=here_||[],people_=l.reduce((n,h)=>n+heads(h.n),0);if(!mixN||!sides.length)mixN=mixN||Math.max(2,Math.round(people_/4));
  const f=document.activeElement?.closest?.('#mix')?document.activeElement:null,key=f&&(f.id||f.dataset.h||f.dataset.s&&'s'+f.dataset.s),from=f?.selectionStart;
  $('m-say').textContent=here_===null?'Looking for who’s here…':l.length<2?'Mixing needs at least two people. They appear here as they join.':sides.length?'Press a name, then the team to move it to. People on one device stay together.':`${people_} ${people_===1?'person':'people'} here. Anyone else who joins appears by itself.`;
  $('m-body').innerHTML=!sides.length?`<div class="pool">${l.map(h=>`<span>${esc(h.n)}</span>`).join('')}</div>`
    :`<div class="sides">${sides.map((s,i)=>`<section><input data-s="${i}" maxlength="40" aria-label="Name of team ${i+1}" value="${esc(s.n)}"><p>${size_(s)} ${size_(s)===1?'person':'people'}</p>${s.who.map(h=>`<button data-h="${esc(h.id)}" aria-pressed="${held_===h.id}">${esc(h.n)}</button>`).join('')}${held_&&!s.who.some(h=>h.id===held_)?`<button class="to" data-to="${i}">Move here</button>`:''}</section>`).join('')}</div>`;
  $('m-count').textContent=`${mixN} teams`;$('m-few').disabled=mixN<=2;$('m-many').disabled=mixN>=Math.max(2,l.length);
  $('m-mix').textContent=sides.length?'Mix again':'Mix';$('m-mix').disabled=l.length<2;$('m-mix').classList.toggle('solid',!sides.length);$('m-use').hidden=!sides.length;
  if(key){const e=$(key)||[...$('m-body').querySelectorAll('[data-h],[data-s]')].find(b=>b.dataset.h===key||'s'+b.dataset.s===key);e?.focus();if(from!==undefined&&from!==null&&e?.setSelectionRange)safe(()=>e.setSelectionRange(from,from))}
}
$('m-back').onclick=mixShut;$('m-mix').onclick=shuffleTeams;$('mixbtn').onclick=mixing;
const howMany=d=>()=>{mixN=Math.max(2,mixN+d);sides.length?shuffleTeams():mixPage()};$('m-few').onclick=howMany(-1);$('m-many').onclick=howMany(1);
$('m-body').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h)held_=held_===b.dataset.h?'':b.dataset.h;else{const h=here_.find(h=>h.id===held_);for(const s of sides)s.who=s.who.filter(w=>w!==h);sides[b.dataset.to].who.push(h);held_=''}mixPage()};
$('m-body').oninput=e=>{if(e.target.dataset.s)sides[e.target.dataset.s].n=e.target.value};
$('m-use').onclick=()=>{
  const l=sides.filter(s=>s.who.length).map((s,i)=>({n:s.n.trim()||`Team ${i+1}`,who:s.who.map(h=>h.id)}));
  if(trial)S.teams=l.map(s=>team(s.n));else tell({sides:l});passed.add('mix');mixShut();
};

// ---- Moving about
function clear(){if(S.act.id)tell({secret:null});if(S.buzz.on)tell({buzzer:{on:false}});S.stage=1;S.phase='';S.buzz={};S.act={};passed=new Set();chosen='';since=tnow();disarm();just.clear();sound=0;hal=0;shown=0;list=false;lead=false;clipAt=0;hand=0;S.tend=S.tlen=0;undos=[];reading=-1}
// A quizmaster moves within their own rounds and on to whatever comes next. The main quizmaster can go anywhere
const may=p=>boss||(S.back&&P[p].id===S.back)||(mine()&&(whose(z,P[p])===role||p===after_(S.p)));
function go(p,i=0){
  if(!P[p]||!may(p))return;
  if(P[p].id===S.back||!['answers','reveal'].includes(P[p].t))S.back='';
  clear();const was=S.p,before=turn(),g=P[p];S.p=S.num=p;S.i=i;S.brk=false;if(was!==p){intro=0;if(S.end<tnow())S.end=0}
  hand=many&&was!==p&&g.r!==undefined&&whose(z,g)!==before?1:0;
  if(many&&!mine()){save();tell({frame:{...top_(),...over(g)}})}
  draw();$('desk').scrollTop=0}
// Goes back to some answers that need marking, all showing, with the way back to the scores on the main button
function visit(l,from){go(l,steps(P[l]).length-1);S.back=from;shown=P[l].t==='answers'&&!solo(R[P[l].r])?R[P[l].r].q.length:1;draw()}
function next(){if((many&&!mine())||tnow()-moved<450)return;moved=tnow();if(owed&&!hand&&!S.brk){if(owed==='reveal')return reveal();if(owed==='play'){clipAt=tnow();if(duty(P[S.p],here()[1])==='buzz')openBuzzers();return draw()}if(DO[owed])return doing(owed);lead=true;return draw()}if(trial&&S.p===P.length-1&&S.i===steps(P[S.p]).length-1&&!S.brk)return leave();on()}
function on(sured){
  if(hand&&!S.brk){hand=0;return draw()}
  if(S.back&&!S.brk&&lastOf()){const b=P.findIndex(g=>g.id===S.back);if(b>=0)return P[b].t==='scores'?go(b):visit(b,'')}
  if(many&&!S.brk&&sured!==true&&lastOf()&&P[after_(S.p)]&&whose(z,P[after_(S.p)])!==role){
    const n=phones?R.reduce((a,r,i)=>a+(r.hid?0:(given(i)>=0&&S.p>=given(i)?unchecked(r.id):0)+(r.bonus&&S.p>=at('reveal',i)?unchecked('b-'+r.id):0)),0):0;
    if(n)return sure(`${n} ${n===1?'answer':'answers'} still to check`,`${n===1?'It counts':'They count'} as 0 until you’ve marked ${n===1?'it':'them'}.`,'Mark them now',()=>{const l=P.findIndex((g,i)=>i<=S.p&&g.r!==undefined&&!R[g.r].hid&&((g.t==='answers'||(g.t==='round'&&straight(R[g.r])))&&unchecked(R[g.r].id)||g.t==='reveal'&&unchecked('b-'+R[g.r].id)));if(l!==S.p)visit(l,P[S.p].id)},'Hand over anyway','solid',()=>on(true));
  }
  if(S.brk){S.brk=false;return draw()}if(!lastOf())go(S.p,S.i+1);else if(S.p<P.length-1)go(after_(S.p))}
function prev(){if($('prev').disabled)return;if(S.brk){S.brk=false;return draw()}if(S.i>0)go(S.p,S.i-1);else if(S.p>0){const p=before_(S.p);go(p,steps(P[p]).length-1)}}
let owed='',moved=0,canShow=false;
function reveal(){const [g,x]=here();if(!canShow||hand||(many&&!mine()))return;disarm();if(x.k==='list')shown=shown<R[g.r].q.length?shown+1:0;else{shown=shown?0:1;clipAt=0;if(shown&&g.t==='round')shutNow(ridOf(g),x.i)}draw()}
function extra(){
  const [g,x]=here();if($('extra').hidden||(many&&!mine()))return;
  if(S.brk||g.t==='hold'){sound=tnow();return draw()}
  if(won(g,x))return go(S.p,S.i+1);
  if(isClip(current()))clipAt=clipAt>0?0:tnow();
  else if(x.k==='list'){if(confirmed('all'))shown=R[g.r].q.length}
  else if(g.t==='round')list=!list
  else if(g.t==='intro'||g.t==='win')intro=0;
  else if(g.t==='interval')return addMinute(1);
  else if(g.t==='scores')lead=!lead;
  draw();
}
const link=()=>new URL('./',location.href).href.split('#')[0]+'#'+CODE;

// ---- Controls
addEventListener('click',e=>{if(e.detail&&e.target.closest?.('button'))document.activeElement?.blur()},true);
$('prank').onclick=()=>{hal=hal?0:tnow();draw()};
$('next').onclick=next;$('prev').onclick=prev;$('peek').onclick=()=>{if(tnow()-moved<450)return;owed==='right'?wrong():DO[owed]?(moved=tnow(),passed.add(owed),draw()):owed?on(false):reveal()};$('extra').onclick=extra;
const leave=()=>location.replace(asked.get('from')==='edit'||/\/edit\.html/.test(document.referrer)?`edit.html#${CODE}-${KEY}`:`run.html${inside?'?in=1':''}#${CODE}-${KEY}`);
$('t-end').onclick=leave;$('trybtn').onclick=()=>location.replace(`run.html?rehearse=1${inside?'&in=1':''}#${CODE}-${KEY}`);
// Goes to a screen after saying what that does, unless it is next to this one
function jumpTo(p,i){
  if(!may(p))return;const go_=()=>{$('goto').hidden=true;go(p,i)},same=p===S.p;
  if(same&&i===S.i){$('goto').hidden=true;return}
  if(same||p===S.p-1)return go_();
  const l=closing(p),to=steps(P[p])[i];
  sure(`Show players “${esc(name(P[p]))}”${to.k==='q'?`, question ${to.i+1}`:''}?`,l.length?`This closes answers to ${l.map(c=>esc(c[3])).join(' and ')}.`:'','Show it',go_,'Stay here');
}
// Answers on this page can be covered, so someone looking over the quizmaster's shoulder can't read them
let cover=false;try{cover=!!localStorage.getItem('quiz-cover')}catch{}
const covers=()=>{document.body.classList.toggle('cover',cover);$('cover').textContent=cover?'Uncover the answers':'Cover the answers';$('cover').setAttribute('aria-pressed',cover)};covers();
$('cover').onclick=()=>{cover=!cover;try{cover?localStorage.setItem('quiz-cover','1'):localStorage.removeItem('quiz-cover')}catch{}covers();notesOnly()};
$('priv').addEventListener('click',e=>{if(!cover)return;const a=e.target.closest('.a');if(a&&!e.target.closest('button'))a.classList.toggle('see')},true);
$('priv').addEventListener('toggle',e=>{const k=e.target.dataset?.keep;if(k)kept[e.target.open?'add':'delete'](k)},true);
function helpMe(){
  const keys=[['Space or →','Press the big button'],['←','Go back'],['↑ ↓','Keep your place in a list of questions'],['A','Reveal or hide the answer, on the answers only'],...(z.cams?[['M','Mute or unmute everyone']]:[]),['X','Wrong, when someone has buzzed'],['?','Show this']];
  $('dlg').innerHTML=`<h2>Help</h2><p>The big yellow button always does the next thing. Players see only what’s in the “Players see” box.</p><p>Need a pause? Show holding page hides everything, and Carry on brings it back.</p><p>Lost your place, or skipping something? Open Running order.</p><h3>Keys</h3><dl>${keys.map(([k,t])=>`<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl><p>Keys ask for a second press before anything that can’t be undone.</p><div class="acts"><button id="no" class="solid">Close</button></div>`;
  $('no').onclick=()=>$('dlg').close();if(!$('dlg').open)$('dlg').showModal();$('no').focus();
}
$('help').onclick=helpMe;

// ---- Rehearsal: the quiz on this page only, with pretend teams. The live link is never opened, so nothing can reach players or be kept
function rehearse(){
  document.body.classList.add('trial');$('trial').hidden=false;for(const i of ['open','ed','reset','st'])$(i).hidden=true;
  S.teams=mixed?[]:(alone_?['Alex','Bobbie','Charlie','Dee']:['The Early Birds','Table for Two','The Dress Rehearsals']).map(team);
  if(!phones)return;
  // Pretend teams answer one question at a time: right, a slip of the keyboard, and wrong. They vote, choose stakes, play a joker and buzz as well
  const some=(id,n)=>[...`${id}${n}`].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7),put_=(t,r,q,v)=>{((answers[t.id]||={})[r]||={})[q]=v;const [g,x]=here();((times[t.id]||={})[r]||={})[q]=S.tend?Math.max(500,S.tlen*1000-(S.tend-tnow())):3000;stale()};
  const guess=(x,q,n)=>{
    if(x?.y){const k=kindOf(x);return safe(()=>k.pretend?k.pretend(x,n===0||(n===1&&q%3!==1)||(n>1&&q%2===1)):'','')||''}
    const c=choices(x),wrong=c?c.find(y=>y!==x.a):'Not a clue';return n===0?x.a||'Yes':n===1?(q%3===1?wrong:c?x.a:String(x.a||'Yes').toLowerCase()):q%2?x.a||'Yes':wrong;
  };
  let buzzAt=0,tried=new Set();
  setInterval(()=>{
    const [g,x]=here(),open=opened(),shut=Object.keys(S.shut).map(id=>({id,k:QS(id).length,shut:true}));let did=false;if(S.auto.paused||hand)return;
    for(const o of [...shut,...open])for(let q=o.only??0;q<(o.only===undefined?o.k:o.only+1);q++)for(let n=0;n<S.teams.length;n++){
      const t=S.teams[n],r=o.id.replace(/^[vs]-/,''),key=`${t.id}/${o.id}/${q}`;if(said(t,o.id,q)||tried.has(key))continue;let v='';const mine_=S.turns[r]?.[q]===t.id,kq=kindOf(QS(r)[q]);if(kq.secret&&(!S.act.go||(mine_&&o.id.startsWith('v-'))))continue;
      if(o.id==='joker')v=some(R[g.r].id,n)%3===0?R[g.r].id:'';
      else if(o.id.startsWith('s-'))v=String(1+some(o.id,q+n)%3);
      else if(o.id.startsWith('v-'))v=safe(()=>{const x=QS(r)[q],k=kindOf(x),w=k.gallery(x,entriesOf(r,q),seedOf(r,q));return k.pretendVote?k.pretendVote(w):k.secret?guess(x,q,n):''},'')||'';
      else if(mine_)v=safe(()=>kq.pretendUp?.(QS(r)[q]),'')||'';
      else if(kq.secret&&kq.live)continue;
      else v=guess(QS(o.id)[q],q,n);
      tried.add(key);if(!v)continue;put_(t,o.id,q,v);did=true;if(!o.shut)return soon(false);
    }
    // One team buzzes a couple of seconds after the buzzers open
    if(S.buzz.on&&!S.buzz.who&&!S.buzz.by){const l=rivals();if(buzzAt!==S.buzz.id){buzzAt=S.buzz.id;const id=buzzAt,t=l[some(ridOf(g),(x.i||0)+(S.buzz.out||[]).length)%Math.max(1,l.length)];if(t)setTimeout(()=>{if(S.buzz.id===id)buzzed({id:t.id,ms:2400})},2400)}}
    if(did)soon(false);
  },1000);
}
const PRETEND=[['Sam','a'],['Jo and Priya','a'],['Huw','b'],['Ines','b'],['Grandad','c'],['Mo','d'],['Kit and Wren','d'],['Dana','e']].map(([n,home],i)=>({id:'p'+i,n,home}));
// A rehearsal looks now and then to see whether the real quiz has started
if(trial)setInterval(async()=>{
  try{
    const o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}})).json(),y=o.sync;if(!y?.pos||y.pos==='hold')return;
    if(!boss&&y.who===role)return location.replace(`run.html${inside?'?in=1':''}#${CODE}-${KEY}`);
    $('tnote').textContent='The real quiz has started.';$('trial').classList.add('real');
  }catch{}
},15000);

// Keeps a phone or tablet awake while the quiz is run
let lock=null;const awake=async()=>{if(document.hidden||(lock&&!lock.released))return;try{lock=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',awake);addEventListener('click',awake);awake();
$('pips').onclick=e=>{const b=e.target.closest('[data-q]');if(b)go(S.p,steps(P[S.p]).findIndex(x=>x.k==='q'&&x.i===+b.dataset.q))};
$('brk').onclick=()=>{S.brk=!S.brk;clipAt=0;draw()};
// Lists who could run the round that's on: the other quizmasters, then everyone else who has joined
function choosePerson(here){
  const r=R[P[S.p].r];if(!r)return;const now=whose(z,P[S.p]),own=[...(role!=='main'&&now!=='main'?[{id:'main',n:Called('main')}]:[]),...people.filter(p=>p.id!==role&&p.id!==now)];
  const rest=here.map(h=>({k:h.k,n:(h.team&&S.teams.find(t=>t.id===h.team)?.n)||h.n})).filter(h=>h.n);
  $('dlg').innerHTML=`<h2>Who should run ${esc(rname(r))}?</h2>${own.length?`<h3>Quizmasters</h3><div class="acts">${own.map(p=>`<button data-to="${esc(p.id)}">${esc(p.n)}</button>`).join('')}</div>`:''}${rest.length?`<h3>${own.length?'Everyone else':'People playing'}</h3><p>They’re asked first. If they say yes, they see the questions and answers.</p><div class="acts">${rest.map(h=>`<button data-ask="${esc(h.k)}">${esc(h.n)}</button>`).join('')}</div>`:''}${own.length||rest.length?'':'<p>Nobody else has joined yet. People are listed here once they’ve joined with a team name or a camera.</p>'}<div class="acts"><button id="no">Cancel</button></div>`;
  $('no').onclick=()=>$('dlg').close();
  $('dlg').querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{tell({pass:{round:r.id,to:b.dataset.to}})});
  $('dlg').querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{tell({offer:{round:r.id,to:b.dataset.ask}});$('dlg').innerHTML=`<h2>Asking ${esc(b.textContent)}…</h2><p>A question is on their screen now.</p><div class="acts"><button id="no">Close</button></div>`;$('no').onclick=()=>$('dlg').close()});
  if(!$('dlg').open)$('dlg').showModal();
}
$('pass').onclick=()=>tell({here:true});
const sure=(h,t,yes,then,no='Cancel',cls='solid',other)=>{$('dlg').innerHTML=`<h2>${h}</h2>${t?`<p>${t}</p>`:''}<div class="acts"><button id="yes" class="${cls}">${yes}</button><button id="no">${no}</button></div>`;$('yes').onclick=()=>{$('dlg').close();then()};$('no').onclick=()=>{$('dlg').close();other?.()};$('dlg').showModal();$(other?'yes':'no').focus()};
$('reset').onclick=()=>sure('Start the quiz again?','This deletes every score, mark and phone answer. Team names stay.','Delete scores and start again',()=>{S.teams.forEach(t=>{t.p={}});S.marks={};S.reach={};S.pts={};S.left={};S.shut={};S.opts={};S.led={};S.fin={};S.off={};S.words={};S.turns={};S.joker={};S.auto={};S.tfor='';answers={};times={};tell({clear:true});go(0)},'Cancel','del');
$('jump').onclick=places;$('less').onclick=()=>addMinute(-1);
function names(focus){
  $('names').hidden=false;
  $('nlist').innerHTML=S.teams.map((t,i)=>`<div><input data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of ${TM} ${i+1}" placeholder="${cap(TM)} ${i+1}" value="${esc(t.n)}">${total(t)>0?'':`<button data-r="${i}" aria-label="Remove team ${i+1}">Remove</button>`}</div>`).join('');
  $('nlist').querySelectorAll('input')[focus]?.focus();
}
$('tn').onclick=()=>names(S.teams.findIndex(t=>!t.n.trim()));
$('nlist').oninput=e=>{S.teams[e.target.dataset.i].n=e.target.value;save()};
$('nlist').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){const i=+e.target.dataset.i+1;if(i===S.teams.length)S.teams.push(team());save();names(i)}};
$('nlist').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const i=+b.dataset.r,t=S.teams[i],out=()=>{const j=S.teams.indexOf(t);if(j>=0)S.teams.splice(j,1);save();names(-1)};
  t.n.trim()?sure(`Remove ${esc(t.n)}?`,phones?'Its answers go too. Anyone still in the team has to join again.':'','Remove',out,'Cancel','del'):out()};
$('n-add').onclick=()=>{S.teams.push(team());save();names(S.teams.length-1)};
$('n-back').onclick=()=>{while(S.teams.length>1&&!S.teams.at(-1).n.trim()&&!total(S.teams.at(-1)))S.teams.pop();$('names').hidden=true;draw()};
$('g-back').onclick=()=>{$('goto').hidden=true};
$('glist').onclick=e=>{const b=e.target.closest('[data-p]');if(b)jumpTo(+b.dataset.p,+b.dataset.i)};
$('priv').onclick=$('who').onclick=e=>{
  const b=e.target.closest('[data-mk]');
  if(b){
    const d=b.dataset,l=d.t.split(' ').map(t=>[t,S.marks[t]?.[d.r]?.[d.q]]);undos.push({r:d.r,q:d.q,l,n:wordsOf(QS(d.r)[d.q],d.r,d.q,reply(S.teams.find(t=>t.id===l[0][0])||{},d.r,d.q))||(QS(d.r)[d.q]?.y?nameById(l[0][0]):'')});
    for(const [t] of l){((S.marks[t]||={})[d.r]||={})[d.q]=+d.mk;just.add(`${t}/${d.r}/${d.q}`)}
    save();notesOnly();return;
  }
  if(panelClick(e))return;
  if(e.target.dataset.judge)return e.target.dataset.judge==='1'?right():wrong();
  if(e.target.id==='unmark'){const u=undos.pop();if(u.back){const b=u.back;S.fin=b.fin;S.act=b.act;shown=b.shown;S.buzz=b.buzz;if(b.buzz.id)openBuzzers(b.buzz.out,b.buzz.who)}for(const [t,v] of u.l){const m=(S.marks[t]||={})[u.r]||={};if(v===undefined)delete m[u.q];else m[u.q]=v}save();u.back?draw():notesOnly();return}
  const line=e.target.closest('[data-read]');if(line&&!(cover&&e.target.closest('.a'))){reading=reading===+line.dataset.read?-1:+line.dataset.read;return notesOnly()}
  if(e.target.dataset.reopen){delete S.shut[e.target.dataset.reopen];return draw()}
  if(e.target.dataset.do)return $(e.target.dataset.do).click();
  if(e.target.id==='skip'){const w=turn();let p=S.p+1;while(p<P.length-1&&whose(z,P[p])===w)p++;return go(p)}
  if(e.target.id==='retake'){go(S.p-1,steps(P[S.p-1]).length-1);hand=0;draw();return changed()}
  if(e.target.id==='other')return tell({here:true});
  if(e.target.id==='mineNow'){
    if(!confirmed('mine'))return notesOnly();
    claimed=true;tell({pass:{round:R[P[S.p].r].id,to:role}});return;
  }
  if(e.target.id==='only'){only=!only;just.clear();notesOnly();return}
  minsClick(e);
};
$('undo').onclick=()=>{S.teams.splice(gone.i,0,gone.t);gone=null;draw()};
$('grid').onclick=e=>{
  if(e.target.id==='s-check'){
    const from=P[S.p].id,l=P.findIndex((g,i)=>i<S.p&&(g.t==='answers'||g.t==='reveal'||(g.t==='round'&&straight(R[g.r])))&&S.left[(g.t==='reveal'?'b-':'')+R[g.r].id]>0);if(l<0)return;
    if(R[P[l].r].hid)return sure(`${esc(Called(whose(z,P[l])))} still has answers to check`,`They’re in ${esc(name(P[l]))}. Hand over so they can be marked, then come back to the scores.`,'Hand over',()=>visit(l,from),'Not now');
    return visit(l,from);
  }
  if(e.target.id==='s-all'){wide=!wide;return draw()}
  if(e.target.id==='s-add'){S.teams.push(team());draw();return $('n'+(S.teams.length-1)).focus()}
  const b=e.target.closest('[data-x]');if(b){const i=+b.dataset.x;const out=()=>{gone={i,t:S.teams.splice(i,1)[0]};draw()},t=S.teams[i];total(t)>0?sure(`Remove ${esc(tname(t))}?`,`It has ${total(t)} points.`,'Remove',out):out()}
};
$('grid').oninput=e=>{const d=e.target.dataset,t=S.teams[d.i];if(d.j===undefined)t.n=e.target.value;else{t.p[COLS[d.j].id]=e.target.value;check(e.target)}totals();save()};
$('grid').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;const d=e.target.dataset,i=+d.i+1;(d.j===undefined?$('n'+i):$(`p${i}-${d.j}`))?.focus()});
$('open').onclick=async()=>{try{await navigator.clipboard.writeText(link());$('open').textContent='Copied'}catch{$('open').textContent=link()}setTimeout(()=>{$('open').textContent='Copy players’ link'},4000)};
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!$('names').hidden)$('n-back').click();$('goto').hidden=true;if(!$('mix').hidden)mixShut();if($('more').open){$('more').open=false;$('more').firstElementChild.focus()}}
  if($('dlg').open)return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||!$('goto').hidden||!$('names').hidden||!$('mix').hidden||['INPUT','SELECT','SUMMARY'].includes(e.target.tagName))return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button'))return;
  // By keyboard, starting the quiz, handing over and closing answers take a second press
  const press=()=>{if(onward()&&(P[S.p].t==='hold'||(P[after_(S.p)]&&whose(z,P[after_(S.p)])!==role&&!trial)||closing(after_(S.p)).length)&&!confirmed('go'))return draw();next()};
  const read=d=>()=>{const l=$('priv').querySelectorAll('.qa>li');if(!l.length)return;reading=Math.max(0,Math.min(l.length-1,reading<0?0:reading+d));notesOnly();$('priv').querySelector('.qa .cur')?.scrollIntoView({block:'nearest'})};
  if(e.key==='?'){e.preventDefault();return helpMe()}
  const f={ArrowRight:press,PageDown:press,' ':press,Enter:press,ArrowLeft:prev,PageUp:prev,ArrowDown:read(1),ArrowUp:read(-1),a:reveal,x:()=>{if(owed==='right')wrong()},p:()=>{if(S.auto.on)pause()},...(z.cams&&!trial?{m:muteAll}:{})}[e.key.length===1?e.key.toLowerCase():e.key];
  if(f){e.preventDefault();f()}
});
setInterval(()=>document.querySelectorAll('.count[data-end]').forEach(e=>{const s=Math.max(0,Math.ceil((e.dataset.end-tnow())/1000));e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}),200);
setInterval(tick,200);beat();
document.title=`Quizmaster: ${z.title}`;$('qname').textContent=`${z.title} (${CODE})`;$('tn').textContent=NAMES;$('names').querySelector('h1').textContent=NAMES;$('n-add').textContent=alone_?'Add a name':'Add a team';$('ed').href=`edit.html#${CODE}-${KEY}`;$('fresh').onclick=()=>location.reload();
for(const i of ['tn','brk','reset'])$(i).hidden=!boss;$('mixbtn').hidden=!mixed||!phones;addEventListener('click',e=>{if((e.target.tagName==='BUTTON'&&e.target.id!=='open')||!e.target.closest('#more'))$('more').open=false});document.body.classList.toggle('inside',inside);
$('lock').hidden=true;$('warn').hidden=$('main').hidden=false;
$('pv').firstElementChild.src=`./?preview=${VIEW}`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
if(trial)rehearse();status(false);tuck();draw();if(!trial)connect();
})();
