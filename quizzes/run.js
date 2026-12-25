// The quizmaster's page: moves through the running order, and sends players one screen at a time
(async()=>{
const $=i=>document.getElementById(i),{esc,API,media,each,theme,filled}=QZ,{plan:order,steps:stepsOf,partName,name:nameOf,who:whose}=QZ.order;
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
const R=z.rounds,T=theme(z.theme),phones=z.answers==='phones',P=order(z).filter(g=>!trial||(g.r===undefined?boss:!z.rounds[g.r].hid)),steps=g=>stepsOf(z,g),name=g=>nameOf(z,g);
if(!P.some(g=>g.r!==undefined)&&trial)return stop(`You don’t have any questions to rehearse yet. <a href="edit.html#${CODE}-${KEY}">Write some</a>`);
const hue=r=>T.pal[(r.c|0)%10],rname=r=>r.name||`Round ${R.indexOf(r)+1}`;
const COLS=[...R.map((r,i)=>r.q.length&&!(trial&&r.hid)?{id:r.id,n:rname(r),c:hue(r),i}:null).filter(Boolean),...(R.some(r=>r.bonus)?[{id:'bonus',n:'Bonus questions',c:[T.acc,T.on]}]:[])];

// ---- State, shared by every control page of the quiz
const team=n=>({id:QZ.id(8),n:n||'',p:{}});
let S={p:0,i:0,pos:'',brk:false,mins:z.interval?.mins||5,len:5,end:0,teams:phones?[]:[team(),team()],marks:{},reach:{},pts:{},left:{},mt:{},shut:{},back:'',opts:{},led:{},tend:0,tlen:0,num:0};
let just=new Set(),shown=0,list=false,lead=false,clipAt=0,armed='',timer,gone=null,intro=0,hal=0,sound=0,hand=0,answers={},only=true;
let base=null;
// The service's clock, for a device whose own is wrong
let ahead=0;const tnow=()=>Date.now()+ahead;
// Changes sent to the service that it hasn't confirmed yet, each with its number and time. firm: the shared state without them. ghosts: those sent on a link that has gone, which may still arrive
let sent=[],mark=0,firm=null,ghosts=[],confirms=false;
// What any quizmaster can change at any time. The rest belongs to whoever has the controls
const ANY=['marks','pts','left','tp','tn','order'],any=l=>l.filter(([p])=>ANY.includes(p[0])),spot=o=>JSON.stringify(['pos','i','brk','shown','list','lead'].map(k=>o?.[k]));
const copy=o=>JSON.parse(JSON.stringify(o)),plainO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const turn=()=>trial?role:S.brk?'main':whose(z,P[S.p]||P[0]),mine=()=>turn()===role,known=rid=>{const r=R.find(r=>r.id===rid.replace(/^b-/,''));return!!r&&!r.hid};
function pack(){
  count();
  return{pos:P[S.p].id,i:S.i,brk:S.brk,mins:S.mins,len:S.len,end:S.end,shown,list,lead,clipAt,intro,hal,sound,hand,who:turn(),order:S.teams.map(t=>t.id),tn:Object.fromEntries(S.teams.map(t=>[t.id,t.n])),tp:Object.fromEntries(S.teams.map(t=>[t.id,t.p])),marks:S.marks,reach:S.reach,pts:S.pts,left:S.left,mt:S.mt,shut:S.shut,back:S.back,opts:S.opts,led:S.led,tend:S.tend,tlen:S.tlen,num:S.num};
}
function unpack(o){
  // A place that has gone from the running order becomes the one before it
  const p=P.findIndex(g=>g.id===o.pos);S.num=o.num||0;S.p=p>=0?p:o.pos?Math.max(0,Math.min(S.num,P.length)-1):S.p;
  S.i=p>=0&&o.i||0;S.brk=!!o.brk;S.mins=o.mins||S.mins;S.len=o.len||5;S.end=o.end||0;S.back=o.back||'';S.tend=o.tend||0;S.tlen=o.tlen||0;
  shown=o.shown||0;list=!!o.list;lead=!!o.lead;clipAt=o.clipAt||0;intro=o.intro||0;hal=o.hal||0;sound=o.sound||0;hand=o.hand||0;
  S.teams=(o.order||[]).map(id=>({id,n:o.tn?.[id]||'',p:{...o.tp?.[id]}}));
  for(const k of ['marks','reach','pts','left','mt','shut','opts','led'])S[k]=copy(o[k]||{});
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
const where=()=>JSON.stringify([S.p,S.i,S.brk,S.end,S.len,S.mins,S.tend,shown,list,lead,clipAt,intro,hal,sound,hand]);
const save=()=>{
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
const slim=m=>m?{k:m.k,id:m.id,...(m.from?{from:m.from}:{}),...(m.len?{len:m.len}:{})}:undefined;
const isClip=m=>m&&m.k!=='pic';
// Sounds, clips and pictures still to come, in order, for screens to fetch early
function coming(){
  const a=[],p=[];
  for(let i=S.p;i<P.length&&a.length<12;i++){
    const g=P[i],r=R[g.r];
    const q=g.t==='bonus'||g.t==='reveal'?[r.bonus]:g.t==='round'||(g.t==='answers'&&each(r))?[...(g.t==='round'?r.eg:[]),...r.q]:[];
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
// Rounds that can be answered on phones now
function opened(){
  if(!phones)return[];
  const o=[];
  R.forEach((r,i)=>{
    const a=at('round',i),b=at('answers',i);
    // Only what has been asked is open: a round or question that was passed over stays shut
    if(a>=0&&S.p===a&&!hand){const n=r.q.length,x=here()[1],k=!each(r)||x.k==='all'?n:x.k==='q'?x.i+1:0;if(k>(S.reach[r.id]||0))S.reach[r.id]=k}
    const k=S.reach[r.id];if(k&&a>=0&&(S.p>a||(S.p===a&&!hand))&&S.p<b&&!S.shut[r.id])o.push({id:r.id,k,...offered(r.id,r,r.q,k)});
    if(S.p>=b&&b>=0&&S.reach[r.id])S.shut[r.id]=1;
    const c=at('bonus',i),d=at('reveal',i);if(d>=0&&S.p>=d&&S.reach['b-'+r.id])S.shut['b-'+r.id]=1;
    if(c>=0&&S.p===c&&!hand)S.reach['b-'+r.id]=1;
    if(c>=0&&S.reach['b-'+r.id]&&(S.p>c||(S.p===c&&!hand))&&S.p<d&&!S.shut['b-'+r.id])o.push({id:'b-'+r.id,k:1,...offered('b-'+r.id,r,[r.bonus],1)});
  });
  return o;
}
const begun=()=>R.flatMap((r,i)=>[...(at('round',i)>=0&&S.p>=at('round',i)?[{id:r.id,n:rname(r)}]:[]),...(r.bonus&&S.p>=at('bonus',i)?[{id:'b-'+r.id,n:`Bonus question ${i+1}`}]:[])]);
function show(f){
  if(!mine())return;const c=coming();
  frame={v:1,title:z.title,theme:z.theme,phones,cams:!!z.cams,open:opened(),names:phones?begun():[],...(many&&S.p?{next:R[P.slice(S.p+1).find(g=>g.t==='round')?.r]?.id}:{}),...c,...(S.tend&&['q','title','all'].includes(f.k)?{timer:{end:S.tend,len:S.tlen}}:{}),...f};
  const t=JSON.stringify(frame);if(t===show.last)return;show.last=t;
  ch.postMessage({frame});tell({frame});
}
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
      ready=true;confirms=!!m.now;canCall=m.call;answers=m.answers||{};
      if(m.now){const d=m.now-Date.now();ahead=Math.abs(d)>2000?d:0;seen=tnow()}
      const mineToo=catchUp(m.sync||{});if(m.sync?.order){base=copy(m.sync);unpack(put(copy(m.sync),mineToo))}else base={};firm=copy(base);pinged=0;
      merge(m.teams);call.up(true);talkBar();status(true);show.last='';if(m.frame&&!mine())see(m.frame);draw();
      if(canCall&&z.cams&&!inside&&!call.state.on&&sessionStorage.getItem('quiz-call')===CODE)$('tjoin').click();
      return;
    }
    if(!ready)return;
    if(m.got){for(const x of sent)if(x[0]<=m.got)put(firm,x[1]);sent=sent.filter(x=>x[0]>m.got);if(!sent.length)try{localStorage.removeItem(LATE)}catch{}return}
    if(m.react){cheer(m.react);return}
    if(m.ops){
      // This page's own changes, held up on a link it has left: they are put right again from here
      if(ghosts.some(x=>x[0]===JSON.stringify(m.ops))){put(base,m.ops);put(firm,m.ops);show.last='';return draw()}
      const was=where(),had=turn();
      put(base,m.ops);put(firm,m.ops);
      // The quiz has been changed and is at a place this page doesn't know
      if(base.pos&&!P.some(g=>g.id===base.pos)&&sessionStorage.getItem('quiz-place')!==base.pos){sessionStorage.setItem('quiz-place',base.pos);return location.reload()}
      unpack(base);
      if(was!==where()){disarm();draw();if(had!==turn())changed()}else soon(m.ops.some(([p])=>['order','tn','tp'].includes(p[0])));
    }
    if(m.given){
      // A round has moved to another quizmaster. Its questions come with it for the one who has it now
      const g=m.given,r=R.find(r=>r.id===g.round),was=turn();people=g.people.map(p=>({...people.find(x=>x.id===p.id),...p}));many=people.length>0;
      if(!r)return location.reload();
      if(m.r){Object.assign(r,QZ.ready({rounds:[m.r]}).rounds[0]);delete r.hid;for(const t in m.answers)answers[t]={...answers[t],...m.answers[t]}}else if(role!==g.to)r.hid=true;
      r.by=g.to==='main'?undefined:g.to;r.was=g.was;if(claimed&&g.to===role)hand=0;claimed=false;if($('dlg').open)$('dlg').close();
      if(P[S.p].r===R.indexOf(r)&&!S.brk&&g.to!==role&&(was===role||boss))tell({frame:{v:1,title:z.title,theme:z.theme,phones,cams:!!z.cams,open:opened(),names:phones?begun():[],...over(P[S.p])}});
      show.last='';draw();if(was!==turn())changed();return;
    }
    if(m.here)return choosePerson(m.here);
    if(m.refused)return sure(`${esc(m.refused)} said no`,'','Ask someone else',()=>tell({here:true}),'Close');
    if(m.frame&&!mine())see(m.frame);
    if(m.edited){if(S.p===0&&!call.state.on&&$('names').hidden&&$('goto').hidden&&!$('dlg').open)location.reload();else $('fresh').hidden=false}
    if(m.cleared)answers={};
    if('players'in m){players=m.players;status(true)}
    if(m.teams&&merge(m.teams))draw();
    if(m.ans){((answers[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.t;soon()}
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
  $('talk').hidden=up;$('tjoin').hidden=inside||s.on||!canCall||!ready;$('tpics').hidden=!s.on||!s.people.length;$('tpics').textContent=showPics()?'Hide pictures':'Show pictures';$('faces').classList.toggle('away',!showPics());
  for(const i of ['tmute','tmic','tcam'])$(i).hidden=!s.on;if(inside)$('tmute').hidden=!s.people.length;$('tmic').hidden=!s.on||!s.has;
  $('tmute').textContent=s.quiet?'Unmute everyone':'Mute everyone';$('tmute').classList.toggle('quiet',s.quiet);
  $('tmic').textContent=s.mic?'Microphone on':'Microphone off';$('tcam').textContent=s.cam?'Camera on':'Camera off';
  $('tsay').textContent=!ready?'':!canCall?'Cameras and talking need the video service switching on first.':saidWhy||(inside?(s.quiet?'Players can hear only the quizmaster.':''):!s.on?'Players can’t hear you until you do.':s.quiet?'Players can hear only you.':n?`${n} ${n===1?'player':'players'} on the call. Everyone can hear each other.`:'Nobody else is on the call yet.');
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
const heckles=()=>{const t=`${inWords(S.len)} minute${S.len===1?'':'s'}`;return(z.interval.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',t[0].toUpperCase()+t.slice(1)).replaceAll('{time}',t))};
const answerOf=q=>({a:q.a,...(q.n?{n:q.n}:{})});
const cfg=()=>({...z.intro,on:undefined,rounds:R.filter(r=>r.q.length).map(r=>({n:rname(r),c:hue(r),a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length});
function play(m){return isClip(m)?{clip:{m:slim(m),play:Math.abs(clipAt)}}:{}}
function players_(g,x){
  if(!mine())return;
  if(hand)return show(over(g));
  const r=R[g.r],c=r?hue(r):undefined,top=r?`${g.r+1}. ${rname(r)}`:'';
  if(S.brk||g.t==='hold')return show({k:'hold',back:S.p>1,check:sound||undefined,join:true,when:S.p<2&&+z.when||undefined});
  if(g.t==='interval'&&hal)return show({k:'hal',at:hal,name:z.prank.name,want:z.prank.want});
  if(g.t==='interval')return show({k:'interval',title:z.interval.title,pic:z.interval.pic,end:S.end,lines:heckles()});
  if(g.t==='board')return show({k:'board',h:'Final leaderboard',last:true,rows:rows(g.id)});
  if(g.t==='intro'){if(!intro)intro=tnow();return show({k:'intro',at:intro,cfg:cfg()})}
  if(g.t==='win'){const w=ranks();if(!w.length)return show({k:'card',p:'That’s the quiz',h:'Final scores coming up',art:15});if(!intro)intro=tnow();return show({k:'win',at:intro,win:w,cfg:cfg()})}
  // Late rounds: their questions can be looked up from when they were shown until they are answered
  const li=R.findIndex((q,i)=>q.late&&S.p>at('round',i)&&S.p<at('answers',i)),l=R[li],busy=(r&&each(r)&&g.t!=='scores')||x.k==='bonus'||x.k==='reveal';
  const clues=l&&!busy&&!each(l)?{id:l.id,n:rname(l),...(l.hid?{ask:true}:{q:l.q.map(q=>q.t)})}:undefined;
  if(g.t==='scores')return show(lead?{k:'board',h:g.last?'Final scores':'Scores',rows:rows(g.id),clues}:{k:'card',p:g.last?'That’s the quiz':'Adding up',h:g.last?'Final scores coming up':'Scores',art:8,clues});
  const base={c,top,rid:r.id,clues};
  if(x.k==='bonus'||x.k==='reveal'){
    const q=r.bonus,on=x.k==='reveal'&&shown;
    return show({...base,c:[T.cur[0],'#ffffff'],k:'q',rid:'b-'+r.id,i:0,eg:'Bonus question',top:`Bonus question ${g.r+1}`,t:q.t||(isClip(media(q))?'What is it?':''),...withO(q),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,box:true,...play(on&&q.am?q.am:media(q))});
  }
  if(x.k==='title'&&!list)return show({...base,k:'title',p:`Round ${g.r+1}${g.t==='answers'?' answers':''}`,h:rname(r),art:r.art,boxes:g.t==='round'&&!each(r)&&!r.late});
  if(x.k==='list')return show({...base,k:'list',top:top+': answers',items:r.q.map((q,i)=>({t:q.t,...withO(q),...(i<shown?{a:q.a}:{})}))});
  if(x.k==='q'||x.k==='eg'){
    const q=(x.k==='eg'?r.eg:r.q)[x.i],on=!!shown;
    return show({...base,k:'q',i:x.i,...(x.k==='eg'?{eg:r.eg.length>1?`Example ${x.i+1}`:'Example',rid:undefined}:{}),t:q.t||r.ask||'',...withO(q),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,...play(on&&q.am?q.am:media(q))});
  }
  show({...base,k:'all',items:r.q.map(q=>({t:q.t||(isClip(media(q))?(r.ask||'Listen again'):r.ask),...withO(q),m:media(q)?.k==='pic'?slim(q.m):undefined}))});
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
  const s=said(t,rid,q);if(!s)return 0;
  const x=QS(rid)[q],a=x?.a||'',c=x&&picked(x,s),n=norm(s);
  if(c)return c.trim()===a.trim()?1:0;
  if(s.toLowerCase()===a.trim().toLowerCase())return 1;
  return n&&[a,...a.split(/\s*\/\s*|\s+or\s+/i)].some(x=>norm(x)&&near(n,norm(x)))?1:null;
}
const answered=rid=>S.teams.filter(t=>t.n.trim()&&answers[t.id]);
const unchecked=rid=>QS(rid).reduce((n,_,q)=>n+answered(rid).filter(t=>markOf(t,rid,q)===null).length,0);
let undos=[],reading=-1;
const MARKS=[[1,'✓','Right'],[.5,'½','Half right'],[0,'✗','Wrong']];
// Teams that gave the same answer are marked together
function marking(rid,one){
  if(!phones)return'';
  const l=answered(rid);if(!l.length)return'<section><h2>Marking</h2><p>No teams have answered on a phone.</p></section>';
  const left=one===undefined?unchecked(rid):l.filter(t=>markOf(t,rid,one)===null).length,more=one===undefined?0:unchecked(rid)-left;
  // With the answers covered, marks stay out of sight until the answer is showing, as a tick gives it away
  const g=here()[0],showing=i=>!cover||S.back||(g.t==='reveal'?shown:g.t==='answers'&&here()[1].k==='q'?shown&&i===here()[1].i:here()[1].k==='list'&&i<shown);
  if(cover&&!QS(rid).some((_,i)=>(one===undefined||i===one)&&showing(i)))return`<section class="marking"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:'All marked'}</h2><p>The marks are covered until the answer is showing.</p></section>`;
  const h=QS(rid).map((q,i)=>{
    if((one!==undefined&&i!==one)||!showing(i))return'';
    const groups=new Map();
    for(const t of l){const s=said(t,rid,i),k=only?(s?norm(picked(q,s)||s)||s.toLowerCase():''):t.id;(groups.get(k)||groups.set(k,[]).get(k)).push(t)}
    const rows=[...groups.values()].map(g=>{const m=g.map(t=>markOf(t,rid,i));return{g,m:m.includes(null)?null:m.every(x=>x===m[0])?m[0]:undefined,fresh:g.some(t=>just.has(`${t.id}/${rid}/${i}`))}}).filter(x=>!only||one!==undefined||x.m===null||x.fresh);
    if(!rows.length)return'';
    if(one!==undefined)rows.sort((a,b)=>((b.m===null||b.fresh)-(a.m===null||a.fresh)));
    return `<div class="mk">${one===undefined?`<h3>${i+1}. <b class="a">${esc(q.a)}</b></h3>`:''}${rows.map(({g,m})=>{const s=said(g[0],rid,i),who=g.map(t=>esc(t.n)).join(', ');return `<div class="${m===null?'chk':''}"><p><b>${s?esc(picked(QS(rid)[i],s)||s):'No answer'}</b><span>${who}</span></p><p class="ticks">${MARKS.map(([v,c,w])=>`<button data-mk="${v}" data-t="${esc(g.map(t=>t.id).join(' '))}" data-r="${rid}" data-q="${i}" aria-label="${w}: ${s?esc(s):'no answer'}, ${who}" aria-pressed="${m===v}">${c}</button>`).join('')}</p></div>`}).join('')}</div>`;
  }).join('');
  return `<section class="marking"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:'All marked'}${more?` here, ${more} on other questions`:''}</h2>${h||`<p>${cover&&left?'The marks are covered until the answer is showing.':'Answers that match yours are ticked already.'}</p>`}<div class="acts">${undos.length?`<button id="unmark">Undo: ${esc(undos.at(-1).n||'no answer')}</button>`:''}<button id="only">${only?'Show every team’s answer':'Show the same answers together'}</button></div></section>`;
}
// Teams filling in as they answer. q: one question, or every question of the round
function who(g,x){
  if((many&&!mine())||hand)return'';
  const l=S.teams.filter(t=>t.n.trim()),chips=(l,f)=>`<ul>${l.map(f).join('')}</ul>`;
  if(S.brk||!g.part)return phones?`<section><h2>${l.length===1?'1 team':`${l.length} teams`}</h2>${l.length?chips(l,t=>`<li>${esc(t.n)}</li>`)+twins(l):'<p>No teams have joined yet.</p>'}</section>`:'';
  if(!phones||x.k==='eg'||!['round','bonus'].includes(g.t))return'';
  const r=R[g.r],rid=g.t==='bonus'?'b-'+r.id:r.id,one=g.t==='bonus'?0:x.k==='q'?x.i:-1,n=QS(rid).length;
  if(x.k==='title'&&(each(r)||r.late))return'';
  if(S.shut[rid])return `<section><h2>Answering is closed</h2><p>The answers have been given.</p><div class="acts"><button data-reopen="${rid}">Let teams answer again</button></div></section>`;
  if(!l.length)return'<section><h2>Answers</h2><p>No teams have joined yet.</p></section>';
  const own=t=>many&&S.mt[role]===t.id,done=t=>one>=0?+!!said(t,rid,one):QS(rid).filter((_,q)=>said(t,rid,q)).length,need=one>=0?1:n;
  const count=l.filter(t=>!own(t)||done(t)),inn=count.filter(t=>done(t)>=need).length,all=!!count.length&&inn===count.length;
  const h=all?(one>=0?'Everyone has answered':'Everyone has finished'):`${inn} of ${count.length} ${one>=0?'have answered':'have finished'}`;
  if(all&&heardAll!==rid+one){heardAll=rid+one;$('heard').textContent=h}else if(!all&&heardAll===rid+one)heardAll='';
  return `<section class="${all?'all':''}"><h2>${h}</h2>${chips(l,t=>{const d=done(t),f=d>=need;return `<li class="${f?'in':''}">${f?'<i>✓</i>':''}${esc(t.n)}${one<0&&!f&&d?` <small>${d} of ${n}</small>`:own(t)&&!d?' <small>your team</small>':''}<span class="sr">${f?', answered':', not yet'}</span></li>`})}</section>`;
}
let heardAll='';
// Two teams whose names are nearly the same are probably one team that joined twice
function twins(l){
  const bare=t=>norm(t.n).replace(/\b(team|family)\b/g,'').trim()||norm(t.n),n=l.flatMap((a,i)=>l.slice(i+1).filter(b=>near(bare(a),bare(b))).map(b=>[a,b]))[0];
  return n?`<p class="twin">Are <b>${esc(n[0].n)}</b> and <b>${esc(n[1].n)}</b> one team? Ask one of them to press More, then Change team, and choose the other name. Then remove the spare one here.</p><div class="acts"><button data-do="tn">Team names</button></div>`:'';
}

// ---- Private notes
const minutes=()=>`<div id="mins">${[3,5,10,15,20].map(n=>`<button data-m="${n}" class="${S.mins===n?'on':''}">${n}</button>`).join('')}</div>`;
function setMinutes(n){n=Math.round(+n);if(!(n>=1&&n<=99))return;S.mins=S.len=n;if(P[S.p].t==='interval'&&!S.brk)S.end=tnow()+n*60000;draw()}
const minsClick=e=>{const b=e.target.closest('[data-m]');if(b)setMinutes(b.dataset.m)};
const addMinute=d=>{S.len=Math.max(1,S.len+d);S.end=Math.max(tnow(),S.end+(d>0?Math.max(0,tnow()-S.end):0)+d*60000);draw()};
// Every screen of the quiz, to go straight to one
function places(){
  const label=x=>x.k==='title'?'Title':x.k==='q'?x.i+1:x.k==='eg'?`Example ${x.i+1}`:x.k==='all'?'All':'Answers list';
  $('goto').hidden=false;
  $('glist').innerHTML=[...new Set(P.map(g=>g.part))].map(n=>`<section><h2>${partName(z,P,n)}</h2>${P.map((g,i)=>{
    if(g.part!==n)return'';const st=steps(g),off=may(i)?'':'disabled',w=many&&g.r!==undefined?`<small>${esc(Called(whose(z,g)))}</small>`:'';
    return `<div class="row ${i<S.p?'done':''}"><button data-p="${i}" data-i="0" ${off} class="${i===S.p?'on':''}" ${i===S.p?'aria-current="step"':''}>${esc(name(g))}${w}</button>${!off&&st.length>1?st.map((x,j)=>j?`<button data-p="${i}" data-i="${j}" aria-label="${esc(name(g))}, ${x.k==='q'?'question ':''}${label(x)}" class="${i===S.p&&j===S.i?'on':''}">${label(x)}</button>`:'').join(''):''}</div>`;
  }).join('')}</section>`).join('');
  $('glist').querySelector('.on')?.scrollIntoView({block:'center'});$('g-back').focus();
}
const kind=m=>m?.k==='sound'?'sound':'clip';
const text=(q,r)=>esc(q.t||r?.ask||'')||(media(q)?`(${({pic:'Picture',sound:'Sound',video:'Clip',film:'Film clip'})[q.m.k]})`:'');
const sec=(h,b,c='')=>`<section class="${c}"><h2>${h}</h2>${b}</section>`;
// The choices, as players see them
const picks=q=>choices(q)?`<ol class="picks">${choices(q).map((x,i)=>`<li><b>${'ABCDEF'[i]}</b>${esc(x)}</li>`).join('')}</ol>`:'';
const letter=q=>{const i=choices(q)?.findIndex(x=>x.trim()===String(q.a).trim())??-1;return i<0?'':'ABCDEF'[i]+'. '};
// One question to read out, with its answer underneath
const ask=(h,q,r,on)=>sec(h,`<p class="ask">${text(q,r)}</p>${picks(q)}<div class="key ${on?'on':''}"><span>${on?'Answer, showing to players':'Answer, only you can see this'}</span><p class="a"><b>${letter(q)}${esc(q.a)||'–'}</b>${q.n?`<small>${esc(q.n)}</small>`:''}</p></div>`,'say');
const qa=(r,from=0)=>`<ol class="qa">${r.q.map((q,i)=>`<li data-read="${i}" class="${reading===i?'cur':''}"><b>${i+1}</b><div><p>${text(q,r)}</p>${picks(q)}</div><p class="a"><b>${letter(q)}${esc(q.a)}</b>${q.n?`<small>${esc(q.n)}</small>`:''}</p></li>`).slice(from).join('')}</ol>`;
const cap=t=>t[0].toUpperCase()+t.slice(1);
// What to say at the start of a round
function opening(r,i){
  const n=r.q.length,p=new Set(r.q.map(worth)),one=[...p][0];
  return `<p class="ask">Round ${i+1}: ${esc(rname(r))}</p><p>${cap(inWords(n))} ${n===1?'question':'questions'}${each(r)&&n>1?', one at a time':''}.${p.size===1&&one!==1?` ${cap(inWords(one))} points each.`:p.size>1?` ${cap(inWords(most({id:r.id,i})))} points to win.`:''} ${phones?'Answer on your phones.':'Write your answers down.'}${r.late?' The answers come at the end of the quiz.':''}</p>`;
}
function notes(g,x){
  const r=R[g.r];
  if(many&&!mine())return waitFor(g);
  if(hand)return sec('Your turn',`<p class="ask">${esc(name(g))}</p><p>Players see “Over to ${esc(called(role))}”. ${S.back?'Some answers still need your marks. Press Start to see them.':'Say hello, then press Start.'}</p>`,'say')+(r&&g.t==='round'?sec('Your questions, only you can see these',qa(r)):'');
  if(S.brk)return sec('Taking a break','<p class="ask">Players see the holding page</p><p>They can test their sound while they wait.</p>','say');
  if(g.t==='hold')return sec(trial?'On the day, players go to':'Players go to',`<p class="ask site">${esc(link().replace(/^https?:\/\//,'').split('#')[0].replace(/\/$/,''))}</p><p>and put in the code</p><p class="code">${CODE}</p>${trial?'':'<div class="acts"><button data-do="open">Copy players’ link</button></div>'}`,'say')
    +(z.when&&+z.when>tnow()-36e5?sec('Start time',`<p class="big">${esc(new Date(+z.when).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(':','.'))}</p><p>Players see a countdown. You still press Start the quiz.</p>`):'')
    +(phones?'':sec('Teams','<p>Teams write on paper. You type in their points on each Scores screen.</p><div class="acts"><button data-do="tn">Team names</button></div>'))
    +(trial?'':sec('Practise first','<p>Go through the whole quiz on your own. Players see nothing.</p><div class="acts"><button data-do="trybtn">Rehearse</button></div>'));
  if(g.t==='intro')return sec('Opening show','<p class="ask">Sit back and watch</p><p>The dancing at the end carries on until you go on.</p>','say');
  if(g.t==='win'){const w=ranks();return w.length?sec('Winners’ show',`<p class="ask">Sit back and watch</p><p>The show gives the names, so there’s nothing to read out. The dancing carries on until you go on.</p>`,'say'):sec('No points yet','<p class="ask">There’s no winner to celebrate</p><p>Go back and enter the scores first.</p>','say')}
  if(g.t==='board'){const w=ranks();return sec('Final leaderboard',`<p class="ask">${w.length?`${esc(w[0].join(' and '))} ${w[0].length>1?'win':'wins'}`:'That’s the quiz'}</p><p>That’s everything. Players can stay and talk for as long as they like.</p>${boss&&!trial?'<div class="acts"><button data-do="reset">Start quiz again</button></div>':''}`,'say')}
  if(g.t==='interval'&&hal)return sec('Pretend restart','<p class="ask">Look worried</p><p>The button gets pressed, the computer refuses, sings, then the screen malfunctions. About 45 seconds.</p><p>Fix the screen goes back to the interval. Nothing has really been restarted.</p>','say');
  if(g.t==='interval')return sec('Time left',`<p class="ask count" data-end="${S.end}"></p><p>A bell rings on every screen at the end${heckles().length?', then your heckles start and carry on until you go on':''}.</p>`,'say')+sec('Length of the interval',minutes()+'<p>Pressing one starts the clock again.</p>');
  if(g.t==='scores'){const l=rows(g.id),top=l.filter(t=>t.s&&t.s===l[0].s);return sec('Leaderboard, showing to players',`<p class="ask">${top.length?`${esc(top.map(t=>t.n).join(' and '))} ${top.length>1&&!g.last?'share the lead':g.last?(top.length>1?'win':'wins'):'is in the lead'}`:'No points yet'}</p><ol class="lead">${l.map(t=>`<li><span>${esc(t.p)}</span><b>${esc(t.n)}</b><span>${t.s}</span></li>`).join('')}</ol>`,'say')}
  const rid=g.t==='bonus'||g.t==='reveal'?'b-'+r.id:r.id;
  if(x.k==='bonus')return ask('Bonus question',r.bonus,null,false);
  if(x.k==='reveal')return ask('Bonus question',r.bonus,null,shown)+marking(rid,0);
  if(x.k==='q'||x.k==='eg'){const q=(x.k==='eg'?r.eg:r.q)[x.i],n=x.k==='q'&&r.q[x.i+1];return ask(x.k==='eg'?'Example':`Question ${x.i+1} of ${r.q.length}`,q,r,shown)+(x.k==='q'&&g.t==='answers'?marking(rid,S.back?undefined:x.i):'')+(n?sec('Coming next',`<p>${text(n,r)}</p>`,'quiet'):'')}
  if(x.k==='list'){const q=r.q[shown];return(q?ask(`Question ${shown+1} of ${r.q.length}`,q,r,false):sec('Answers','<p class="ask">All the answers are showing</p>','say'))+marking(rid)+sec('Every answer',qa(r),'quiet')}
  if(g.t==='answers')return sec('Say this',`<p class="ask">Answers to round ${g.r+1}: ${esc(rname(r))}</p>`,'say')+marking(rid)+sec('Questions and answers, only you can see these',qa(r),'quiet');
  if(x.k==='title'&&!each(r)&&!r.late)return sec('Say this',opening(r,g.r),'say')+sec(list?'Read these out. Players can see the questions':'Read these out. Players see only the name of the round',qa(r));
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
const num=v=>/^\d+([.,]\d+)?$/.test(String(v).trim())?parseFloat(String(v).replace(',','.')):0;
const worth=q=>+q.p>0?+q.p:1,tidy=n=>Math.round(n*100)/100;
// Points from phones, worked out by the page that knows the answers and shared with the others. 'own' is a quizmaster's own round that their team left blank
function count(){
  if(!phones)return;
  for(const r of R)for(const rid of [r.id,...(r.bonus?['b-'+r.id]:[])]){
    if(r.hid)continue;const a=at(rid===r.id?'answers':'reveal',R.indexOf(r));if(a<0||S.p<a)continue;
    S.pts[rid]=Object.fromEntries(S.teams.filter(t=>t.n.trim()).map(t=>[t.id,many&&[r.was,r.by||'main'].some(x=>x&&S.mt[x]===t.id)&&!Object.values(answers[t.id]?.[rid]||{}).some(v=>v.trim())?'own':tidy(QS(rid).reduce((b,q,i)=>b+(markOf(t,rid,i)||0)*worth(q),0))]));
    S.left[rid]=unchecked(rid);
  }
}
const got=(t,rid)=>S.pts[rid]?.[t.id];
// A team can be given its average share of the points in its other rounds, out of what this round is worth, for the round its own quizmaster ran
function fair(t,c){
  if(z.own==='none')return 0;
  const l=COLS.filter(x=>x.id!=='bonus'&&x.id!==c.id&&S.p>=at('answers',x.i)).map(x=>[String(t.p[x.id]??'').trim()!==''?num(t.p[x.id]):got(t,x.id),most(x)]).filter(([n,m])=>typeof n==='number'&&m).map(([n,m])=>Math.min(1,n/m));
  return l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*most(c)*2)/2:'';
}
const auto=(t,c)=>{
  if(!phones)return'';const l=c.id==='bonus'?R.filter(r=>r.bonus).map(r=>'b-'+r.id):[c.id];
  const done=l.filter(rid=>{const i=R.findIndex(r=>r.id===rid.replace(/^b-/,''));return S.p>=at(rid.startsWith('b-')?'reveal':'answers',i)});if(!done.length)return'';
  if(c.id!=='bonus'&&got(t,c.id)==='own')return fair(t,c);
  return tidy(done.reduce((a,rid)=>{const n=got(t,rid);return a+(n==='own'?0:n||0)},0));
};
const cell=(t,c)=>String(t.p[c.id]??'').trim()!==''?num(t.p[c.id]):+auto(t,c)||0;
const total=t=>tidy(COLS.reduce((a,c)=>a+cell(t,c),0));
const live=()=>S.teams.filter(t=>t.n.trim()||total(t)>0||!phones),tname=t=>t.n.trim()||`Team ${S.teams.indexOf(t)+1}`;
const place=t=>{const n=total(t),a=live().map(total);return 1+a.filter(x=>x>n).length+(a.filter(x=>x===n).length>1?'=':'')};
// Rows of the leaderboard. at: the leaderboard being shown, which is compared with the one before it
function rows(at){
  if(S.led.at!==at)S.led={at,was:S.led.now||{},now:{}};
  S.led.now=Object.fromEntries(live().map(t=>[t.id,[total(t),place(t)]]));
  return live().map(t=>{const w=S.led.was?.[t.id];return{n:tname(t),s:total(t),p:String(place(t)),...(w?{was:w[0],wp:w[1]}:{})}}).sort((a,b)=>b.s-a.s);
}
const ranks=()=>[...new Set(live().map(total).filter(n=>n>0))].sort((a,b)=>b-a).slice(0,3).map(n=>live().filter(t=>total(t)===n).map(tname));
function totals(){const any=live().some(t=>total(t)>0);S.teams.forEach((t,i)=>{if(!$('tot'+i))return;COLS.forEach((c,j)=>{$(`p${i}-${j}`).placeholder=auto(t,c)});$('tot'+i).textContent=total(t);$('pl'+i).textContent=any?place(t):'–'})}
const most=c=>tidy(c.id==='bonus'?R.filter(r=>r.bonus).reduce((a,r)=>a+worth(r.bonus),0):R[c.i].q.reduce((a,q)=>a+worth(q),0));
function check(e){
  const v=e.value.trim(),{i,j}=e.dataset,c=COLS[j],bad=!!v&&!/^\d+([.,]\d+)?$/.test(v),over=!bad&&num(v)>most(c),a=phones&&v?auto(S.teams[i],c):'',m=$(`m${i}-${j}`);
  e.setAttribute('aria-invalid',bad);if(m)m.textContent=bad?'Numbers only, like 2.5':over?`Only ${most(c)} to win here`:a!==''&&+a!==num(v)?`Marks say ${a}`:'';
}
let wide=false;
function table(g){$('grid').classList.toggle('wide',wide);
  const now=P.filter(q=>q.part===g.part&&(q.t==='answers'||q.t==='reveal')).map(q=>q.t==='reveal'?'bonus':R[q.r].id),left=phones?COLS.reduce((n,c)=>n+(c.id==='bonus'?0:S.p>at('answers',c.i)?S.left[c.id]||0:0),0)+R.reduce((n,r,i)=>n+(r.bonus&&S.p>at('reveal',i)?S.left['b-'+r.id]||0:0),0):0,owns=phones&&many?S.teams.flatMap(t=>COLS.filter(c=>c.id!=='bonus'&&got(t,c.id)==='own').map(c=>`${esc(tname(t))}: their own quizmaster ran round ${c.i+1}, so ${z.own==='none'?'the team gets no points for it':fair(t,c)===''?'the team gets its average for it once it has played another round':'the team gets its average for it'}.`)):[];
  $('grid').innerHTML=`${left?`<button id="s-check">${left} ${left===1?'answer':'answers'} to check. ${left===1?'It counts':'They count'} as 0 until ${left===1?'it is':'they are'}</button>`:''}<table><thead><tr><th class="w">Team</th>${COLS.map(c=>`<th class="${now.includes(c.id)?'now':'old'}" style="--c:${c.c[0]};--t:${c.c[1]}" title="${esc(c.n)}">${c.id==='bonus'?'Bonus':`${c.i+1}<small>${esc(c.n)}</small>`}</th>`).join('')}<th class="w r">Total</th><th class="w r pl">Place</th><th class="w x"></th></tr></thead><tbody>${S.teams.map((t,i)=>`<tr><td><input id="n${i}" data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of team ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}"></td>${COLS.map((c,j)=>`<td class="${now.includes(c.id)?'':'old'}"><input id="p${i}-${j}" data-i="${i}" data-j="${j}" inputmode="decimal" maxlength="5" autocomplete="off" aria-label="Team ${i+1}, ${esc(c.n)} points" value="${esc(t.p[c.id]??'')}"><small id="m${i}-${j}"></small></td>`).join('')}<td class="tot" id="tot${i}"></td><td class="pl" id="pl${i}"></td><td class="x"><button data-x="${i}" aria-label="Remove team ${i+1}">×</button></td></tr>`).join('')}</tbody></table><div class="acts"><button id="s-add">Add team</button><button id="s-all">${wide?'Show only these rounds':'Show every round'}</button></div><p style="padding:4px">${phones?`Points come from ${many?'each quizmaster’s':'your'} marks. A number you type replaces them until you clear the box.${owns.length?'<br>'+owns.join('<br>'):''}`:'Outlined columns are the ones to fill in now.'}</p>`;
  S.teams.forEach((t,i)=>COLS.forEach((c,j)=>check($(`p${i}-${j}`))));
  totals();
}

// ---- Drawing
function here(){const g=P[S.p]||P[0];return[g,steps(g)[S.i]||steps(g)[0]]}
// Puts HTML in a box only when it is different, and keeps the keyboard's place
function fill(i,h){const b=$(i);if(b.h===h)return;const f=b.contains(document.activeElement)?document.activeElement:null,k=f&&(f.id?'#'+f.id:Object.entries(f.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(''));b.h=h;b.innerHTML=h;if(k)b.querySelector(k)?.focus()}
function notesOnly(){const [g,x]=here();fill('priv',notes(g,x));fill('who',who(g,x));hint(g,x);if(g.t==='scores'&&lead||g.t==='board')players_(g,x)}
function draw(){
  S.p=Math.max(0,Math.min(S.p,P.length-1));
  const g=P[S.p],st=steps(g);S.i=Math.max(0,Math.min(S.i,st.length-1));
  const x=st[S.i],r=R[g.r],nx=st[S.i+1],ng=P[S.p+1],answering=g.t==='answers'||g.t==='reveal';
  if(mine()&&g.t==='interval'&&!S.end){S.len=S.mins;S.end=tnow()+S.mins*60000}
  if(mine()&&!S.brk&&!hand&&!intro&&(g.t==='intro'||(g.t==='win'&&ranks().length)))intro=tnow();
  save();players_(g,x);save();
  const off=many&&!mine();document.body.classList.toggle('waiting',off);document.body.classList.toggle('hand',!!hand&&!off);
  $('part').textContent=S.brk||off?'':partName(z,P,g.part);$('now').textContent=S.brk?'Holding page':name(g);
  const shut=answering||S.shut[(g.t==='bonus'?'b-':'')+r?.id];
  $('phase').hidden=off||!!hand||S.brk||!['round','bonus','answers','reveal'].includes(g.t)||(answering&&!phones);
  $('phase').textContent=phones?(shut?'Answering closed':x.k==='eg'?'Example':x.k==='title'&&(each(r)||r.late)?'Teams can’t answer yet':'Teams can answer now'):'Answers hidden from players';$('phase').className=phones&&/ now$/.test($('phase').textContent)?'ans-on':'';
  fill('pips',!off&&!hand&&!S.brk&&r&&st.some(s=>s.k==='q')&&x.k!=='title'?r.q.map((_,i)=>`<button data-q="${i}" aria-label="Question ${i+1}" ${x.k==='q'&&x.i===i?'aria-current="true"':''}>${i+1}</button>`).join(''):'');
  const grid=g.t==='scores'&&!lead&&!S.brk&&!off;
  $('grid').hidden=!grid;$('desk').hidden=grid;if(grid)table(g);
  fill('priv',notes(g,x));fill('who',who(g,x));
  // Reveal: only while giving answers, and on the examples
  canShow=!S.brk&&!off&&!hand&&(x.k==='list'||x.k==='eg'||(answering&&(x.k==='q'||x.k==='reveal')));
  const m=current(),busy=S.brk||off||!!hand,play=!busy&&isClip(m)&&!answering&&!shown&&!clipAt;
  const peek=!canShow?'':x.k==='list'?(shown<r.q.length?`Reveal answer ${shown+1}`:'Hide answers'):shown?'Hide answer':'Reveal answer';
  // The big button plays a clip that hasn't been played, then reveals an answer, then moves on. Skip passes over it
  owed=play?'play':/^Reveal/.test(peek)?'reveal':!busy&&g.t==='scores'&&!lead&&!(g.last&&z.win?.on)?'lead':'';
  $('peek').textContent=owed?'Skip':peek;$('peek').hidden=!owed&&!peek;$('peek').setAttribute('aria-label',owed?{play:`Go on without playing the ${kind(m)}`,reveal:'Go on without revealing',lead:'Go on without the leaderboard'}[owed]:peek);
  let ex='';
  if(!off&&!hand&&(S.brk||g.t==='hold'))ex='Test everyone’s sound';
  if(!busy&&!play){
    if(isClip(m))ex=clipAt>0?`Stop ${kind(m)}`:clipAt?`Play ${kind(m)} again`:`Play ${kind(m)}`;
    else if(x.k==='list'&&shown<r.q.length)ex=armed==='all'?'Press again to reveal all':'Reveal them all';
    else if(g.t==='round'&&x.k==='title')ex=each(r)||r.late?'':list?'Hide questions':'Show questions';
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
  $('prev').hidden=S.brk;$('prev').disabled=off||(!S.brk&&(S.p===0&&S.i===0||(!boss&&!trial&&S.i===0&&whose(z,P[S.p-1])!==role)));
  const to=nx?(nx.k==='q'?`Question ${nx.i+1}`:nx.k==='eg'?'Example':nx.k==='all'?'All the questions':'Answers list'):ng?name(ng):'';
  const pass=!trial&&!nx&&ng&&whose(z,ng)!==role;
  const label=owed==='play'?`Play ${kind(m)}`:owed==='reveal'?peek:owed==='lead'?'Show leaderboard':S.back&&!nx?(/^s/.test(S.back)?'Back to scores':'Back to where you were'):g.t==='hold'&&to?'Start the quiz':pass?`Hand over to ${called(whose(z,ng))}`:to?`Next: ${to.length>26?to.slice(0,25)+'…':to}`:trial?'End rehearsal':'The end';
  $('next').textContent=off?`Waiting for ${called(turn())}`:S.brk?'Carry on':hand?'Start':armed==='go'?`Press again: ${label.replace(/^Next: /,'')}`:label;$('next').disabled=off||(!S.brk&&!to&&!hand&&!owed&&!trial);
  hint(g,x);clock(g,x);
}
// Rounds whose answers would be closed by going to a place in the running order
const closing=p=>phones?R.flatMap((r,i)=>[[r.id,at('answers',i),at('round',i),rname(r)],[r.bonus&&'b-'+r.id,at('reveal',i),at('bonus',i),`Bonus question ${i+1}`]]).filter(([id,a,b])=>id&&b>=0&&S.p>=b&&a>S.p&&a<=p&&S.reach[id]&&!S.shut[id]):[];
const onward=()=>!S.brk&&!hand&&!owed&&S.i===steps(P[S.p]).length-1&&!S.back&&(!many||mine());
// A line above the big button when pressing it does something that can't be seen from its name
function hint(g,x){
  const l=onward()?closing(S.p+1):[];let t='';
  if(l.length){
    const slow=l.filter(([id])=>known(id)).flatMap(([id])=>S.teams.filter(t=>t.n.trim()&&!(many&&S.mt[role]===t.id)&&QS(id).some((_,q)=>!said(t,id,q))).map(t=>t.n));
    t=`Going on closes answers to ${l.map(c=>c[3]).join(' and ')}.${slow.length?(names_=>names_.length>2&&names_.length===S.teams.filter(t=>t.n.trim()).length?' No team has finished.':` Still going: ${names_.join(', ')}.`)([...new Set(slow)]):''}`;
  }
  $('hint').textContent=t;$('hint').hidden=!t;
}

// ---- Countdown on players' screens
const canTime=(g,x)=>!S.brk&&!hand&&(!many||mine())&&((g.t==='round'&&(x.k==='q'||x.k==='all'||(x.k==='title'&&!each(R[g.r])&&!R[g.r].late)))||g.t==='bonus');
const left=()=>Math.max(0,Math.ceil((S.tend-tnow())/1000));
function clock(g,x){
  const on=canTime(g,x);$('clock').hidden=!on;if(!on)return;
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
function current(){const [g,x]=here(),r=R[g.r],q=x.k==='bonus'||x.k==='reveal'?r.bonus:x.k==='q'?r.q[x.i]:x.k==='eg'?r.eg[x.i]:null;return q?(shown&&q.am?q.am:media(q)):null}

// ---- Moving about
function clear(){disarm();just.clear();sound=0;hal=0;shown=0;list=false;lead=false;clipAt=0;hand=0;S.tend=S.tlen=0;undos=[];reading=-1}
// A quizmaster moves within their own rounds and on to whatever comes next. The main quizmaster can go anywhere
const may=p=>boss||(S.back&&P[p].id===S.back)||(mine()&&(whose(z,P[p])===role||p===S.p+1));
function go(p,i=0){
  if(!P[p]||!may(p))return;
  if(P[p].id===S.back||!['answers','reveal'].includes(P[p].t))S.back='';
  clear();const was=S.p,before=turn(),g=P[p];S.p=S.num=p;S.i=i;S.brk=false;if(was!==p){intro=0;if(S.end<tnow())S.end=0}
  hand=many&&was!==p&&g.r!==undefined&&whose(z,g)!==before?1:0;
  if(many&&!mine()){save();tell({frame:{v:1,title:z.title,theme:z.theme,phones,cams:!!z.cams,open:opened(),names:phones?begun():[],...over(g)}})}
  draw();$('desk').scrollTop=0}
// Goes back to some answers that need marking, all showing, with the way back to the scores on the main button
function visit(l,from){go(l,steps(P[l]).length-1);S.back=from;shown=P[l].t==='answers'&&!each(R[P[l].r])?R[P[l].r].q.length:1;draw()}
function next(){if((many&&!mine())||tnow()-moved<450)return;moved=tnow();if(owed&&!hand&&!S.brk){if(owed==='reveal')return reveal();if(owed==='play'){clipAt=tnow();return draw()}lead=true;return draw()}if(trial&&S.p===P.length-1&&S.i===steps(P[S.p]).length-1&&!S.brk)return leave();on()}
function on(sured){
  if(hand&&!S.brk){hand=0;return draw()}
  if(S.back&&!S.brk&&S.i===steps(P[S.p]).length-1){const b=P.findIndex(g=>g.id===S.back);if(b>=0)return P[b].t==='scores'?go(b):visit(b,'')}
  if(many&&!S.brk&&sured!==true&&S.i===steps(P[S.p]).length-1&&P[S.p+1]&&whose(z,P[S.p+1])!==role){
    const n=phones?R.reduce((a,r,i)=>a+(r.hid?0:(at('answers',i)>=0&&S.p>=at('answers',i)?unchecked(r.id):0)+(r.bonus&&S.p>=at('reveal',i)?unchecked('b-'+r.id):0)),0):0;
    if(n)return sure(`${n} ${n===1?'answer':'answers'} still to check`,`${n===1?'It counts':'They count'} as 0 until you’ve marked ${n===1?'it':'them'}.`,'Mark them now',()=>{const l=P.findIndex((g,i)=>i<=S.p&&g.r!==undefined&&!R[g.r].hid&&(g.t==='answers'&&unchecked(R[g.r].id)||g.t==='reveal'&&unchecked('b-'+R[g.r].id)));if(l!==S.p)visit(l,P[S.p].id)},'Hand over anyway','solid',()=>on(true));
  }
  if(S.brk){S.brk=false;return draw()}if(S.i<steps(P[S.p]).length-1)go(S.p,S.i+1);else if(S.p<P.length-1)go(S.p+1)}
function prev(){if($('prev').disabled)return;if(S.brk){S.brk=false;return draw()}if(S.i>0)go(S.p,S.i-1);else if(S.p>0)go(S.p-1,steps(P[S.p-1]).length-1)}
let owed='',moved=0,canShow=false;
function reveal(){const [g,x]=here();if(!canShow||hand||(many&&!mine()))return;disarm();if(x.k==='list')shown=shown<R[g.r].q.length?shown+1:0;else{shown=shown?0:1;clipAt=0}draw()}
function extra(){
  const [g,x]=here();if($('extra').hidden||(many&&!mine()))return;
  if(S.brk||g.t==='hold'){sound=tnow();return draw()}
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
$('next').onclick=next;$('prev').onclick=prev;$('peek').onclick=()=>{if(tnow()-moved<450)return;owed?on(false):reveal()};$('extra').onclick=extra;
const leave=()=>location.replace(`run.html${inside?'?in=1':''}#${CODE}-${KEY}`);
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
  const keys=[['Space or →','Press the big button'],['←','Go back'],['↑ ↓','Keep your place in a list of questions'],['A','Reveal or hide the answer, on the answers only'],...(z.cams?[['M','Mute or unmute everyone']]:[]),['?','Show this']];
  $('dlg').innerHTML=`<h2>Help</h2><p>The big yellow button always does the next thing. Players see only what’s in the “Players see” box.</p><p>Need a pause? Show holding page hides everything, and Carry on brings it back.</p><p>Lost your place, or skipping something? Open Running order.</p><h3>Keys</h3><dl>${keys.map(([k,t])=>`<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl><p>Keys ask for a second press before anything that can’t be undone.</p><div class="acts"><button id="no" class="solid">Close</button></div>`;
  $('no').onclick=()=>$('dlg').close();if(!$('dlg').open)$('dlg').showModal();$('no').focus();
}
$('help').onclick=helpMe;

// ---- Rehearsal: the quiz on this page only, with pretend teams. The live link is never opened, so nothing can reach players or be kept
function rehearse(){
  document.body.classList.add('trial');$('trial').hidden=false;for(const i of ['open','ed','reset','st'])$(i).hidden=true;
  S.teams=['The Early Birds','Table for Two','The Dress Rehearsals'].map(team);
  if(!phones)return;
  // Pretend teams answer one question at a time: right, a slip of the keyboard, and wrong
  S.teams.forEach(t=>{answers[t.id]={}});
  setInterval(()=>{
    const open=opened(),shut=Object.keys(S.shut).map(id=>({id,k:QS(id).length,shut:true}));let did=false;
    for(const o of [...shut,...open])for(let q=0;q<o.k;q++)for(let n=0;n<S.teams.length;n++){
      const x=QS(o.id)[q],t=S.teams[n];if(!answers[t.id]||said(t,o.id,q))continue;
      const c=choices(x),wrong=c?c.find(y=>y!==x.a):'Not a clue',v=n===0?x.a||'Yes':n===1?(q%3===1?wrong:c?x.a:String(x.a||'Yes').toLowerCase()):q%2?x.a||'Yes':wrong;
      (answers[t.id][o.id]||={})[q]=v;did=true;if(!o.shut)return soon(false);
    }
    if(did)soon(false);
  },1000);
}
// A rehearsal looks now and then to see whether the real quiz has started
if(trial)setInterval(async()=>{
  try{
    const o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}})).json(),y=o.sync;if(!y?.pos||y.pos==='hold')return;
    if(!boss&&y.who===role)return leave();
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
$('reset').onclick=()=>sure('Start the quiz again?','This deletes every score, mark and phone answer. Team names stay.','Delete scores and start again',()=>{S.teams.forEach(t=>{t.p={}});S.marks={};S.reach={};S.pts={};S.left={};S.shut={};S.opts={};S.led={};answers={};tell({clear:true});go(0)},'Cancel','del');
$('jump').onclick=places;$('less').onclick=()=>addMinute(-1);
function names(focus){
  $('names').hidden=false;
  $('nlist').innerHTML=S.teams.map((t,i)=>`<div><input data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of team ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}">${total(t)>0?'':`<button data-r="${i}" aria-label="Remove team ${i+1}">Remove</button>`}</div>`).join('');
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
    const d=b.dataset,l=d.t.split(' ').map(t=>[t,S.marks[t]?.[d.r]?.[d.q]]);undos.push({r:d.r,q:d.q,l,n:said(S.teams.find(t=>t.id===l[0][0])||{},d.r,d.q)});
    for(const [t] of l){((S.marks[t]||={})[d.r]||={})[d.q]=+d.mk;just.add(`${t}/${d.r}/${d.q}`)}
    save();notesOnly();return;
  }
  if(e.target.id==='unmark'){const u=undos.pop();for(const [t,v] of u.l){const m=(S.marks[t]||={})[u.r]||={};if(v===undefined)delete m[u.q];else m[u.q]=v}save();notesOnly();return}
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
    const from=P[S.p].id,l=P.findIndex((g,i)=>i<S.p&&(g.t==='answers'||g.t==='reveal')&&S.left[(g.t==='reveal'?'b-':'')+R[g.r].id]>0);if(l<0)return;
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
  if(e.key==='Escape'){if(!$('names').hidden)$('n-back').click();$('goto').hidden=true;if($('more').open){$('more').open=false;$('more').firstElementChild.focus()}}
  if($('dlg').open)return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||!$('goto').hidden||!$('names').hidden||['INPUT','SELECT','SUMMARY'].includes(e.target.tagName))return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button'))return;
  // By keyboard, starting the quiz, handing over and closing answers take a second press
  const press=()=>{if(onward()&&(P[S.p].t==='hold'||(P[S.p+1]&&whose(z,P[S.p+1])!==role&&!trial)||closing(S.p+1).length)&&!confirmed('go'))return draw();next()};
  const read=d=>()=>{const l=$('priv').querySelectorAll('.qa>li');if(!l.length)return;reading=Math.max(0,Math.min(l.length-1,reading<0?0:reading+d));notesOnly();$('priv').querySelector('.qa .cur')?.scrollIntoView({block:'nearest'})};
  if(e.key==='?'){e.preventDefault();return helpMe()}
  const f={ArrowRight:press,PageDown:press,' ':press,Enter:press,ArrowLeft:prev,PageUp:prev,ArrowDown:read(1),ArrowUp:read(-1),a:reveal,...(z.cams&&!trial?{m:muteAll}:{})}[e.key.length===1?e.key.toLowerCase():e.key];
  if(f){e.preventDefault();f()}
});
setInterval(()=>document.querySelectorAll('.count[data-end]').forEach(e=>{const s=Math.max(0,Math.ceil((e.dataset.end-tnow())/1000));e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}),200);
setInterval(tick,200);
document.title=`Quizmaster: ${z.title}`;$('qname').textContent=`${z.title} (${CODE})`;$('ed').href=`edit.html#${CODE}-${KEY}`;$('fresh').onclick=()=>location.reload();
for(const i of ['tn','brk','reset'])$(i).hidden=!boss;addEventListener('click',e=>{if((e.target.tagName==='BUTTON'&&e.target.id!=='open')||!e.target.closest('#more'))$('more').open=false});document.body.classList.toggle('inside',inside);
$('lock').hidden=true;$('warn').hidden=$('main').hidden=false;
$('pv').firstElementChild.src=`./?preview=${VIEW}`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
if(trial)rehearse();status(false);tuck();draw();if(!trial)connect();
})();
