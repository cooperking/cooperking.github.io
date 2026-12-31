(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='70304bbd79'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('70304bbd79'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The quizmaster's controls: they move through the running order, and send players one screen at a time.
// W is what they run in: a page's window, or, for a quiz that runs itself, what the service puts in its place (worker/self.js). There W.unseen is set: nothing is drawn, and the service is given {tick, steer} to work them with
window.quizControls=async W=>{
const {document,location,localStorage,sessionStorage,navigator,history,parent,addEventListener,matchMedia,setTimeout,clearTimeout,setInterval,fetch,BroadcastChannel,ResizeObserver,speechSynthesis,SpeechSynthesisUtterance,QuizLink,QuizCall,QuizStill,quizTogether,quizKeeper,quizReports}=W,unseen=!!W.unseen;
const $=i=>document.getElementById(i),{esc,API,media,each,theme,filled}=QZ,{plan:order,steps:stepsOf,partName,name:nameOf,who:whose,number,straight,solo}=QZ.order,{closes}=QZ,ends=r=>QZ.staysOpen(r);
const practising=/[?&]practice/.test(location.search),[,CODE,KEY]=practising?['','ABCDE','']:/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t};
if(!CODE)return location.replace('./');
// Quizmasters sign in first. The controls inside the players' page open without, and so does a quiz whose key is on this device already
if(!new URLSearchParams(location.search).has('in')&&!practising&&!localStorage.getItem('quiz-who')&&!(()=>{try{return(JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).some(q=>q.code===CODE&&q.key===KEY)}catch{return false}})())return location.replace(`home.html?to=run#${CODE}-${KEY}`);
const asked=new URLSearchParams(location.search),inside=asked.has('in'),trial=asked.has('rehearse')||practising;
let z,raw,saved,sync,role='main',people=[],noMaker=false;
if(practising){raw=QZ.coach.quiz();z=QZ.ready(JSON.parse(JSON.stringify(raw)))}else try{
  const r=await QuizLink.fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}});
  if(r.status===403)return stop('This link doesn’t open a quiz any more. <a href="./">Go to your quizzes</a>');
  const o=await r.json();QZ.pass(CODE,o.files);raw=o.quiz;z=QZ.ready(JSON.parse(JSON.stringify(raw)));saved=o.state;sync=o.sync;role=o.role||'main';noMaker=!!o.nobody;people=trial?[]:o.masters||[];if(trial)saved=sync=null;
}catch{addEventListener('online',()=>location.reload());return stop('That didn’t get through. Check your connection and reload the page.')}
let many=people.length>0;
const boss=role==='main',called=id=>id==='main'?z.me||'the quizmaster':people.find(p=>p.id===id)?.n||'the quizmaster',Called=id=>{const n=called(id);return n[0].toUpperCase()+n.slice(1)};
if(!z.rounds.length)return stop(`This quiz has no questions yet. <a href="edit.html#${CODE}-${KEY}">Add some</a>`);
// What is worked out from the quiz, again whenever it changes. tap: nobody uses a phone, and the quizmaster presses the names of whoever is right
let R,WEAR,T,P,COLS;const phones=z.answers==='phones',tap=z.answers==='aloud',steps=g=>stepsOf(z,g),name=g=>nameOf(z,g);
const hue=r=>T.pal[(r.c|0)%10],rname=r=>r.name||`Round ${number(z,R.indexOf(r))}`;
function build(q){
  z=q;R=z.rounds;WEAR=QZ.looks?.of?.(z)??z.theme;T=theme(WEAR);P=order(z).filter(g=>!trial||(g.r===undefined?boss:!z.rounds[g.r].hid));
  COLS=[...R.map((r,i)=>r.q.length&&!(trial&&r.hid)?{id:r.id,n:rname(r),c:hue(r),i}:null).filter(Boolean),...(R.some(r=>r.bonus)?[{id:'bonus',n:'Bonus questions',c:[T.acc,T.on]}]:[])];
}
build(z);
if(!P.some(g=>g.r!==undefined)&&trial)return stop(`You don’t have any questions to rehearse yet. <a href="edit.html#${CODE}-${KEY}">Write some</a>`);
// A quiz where everyone plays for themselves says player where others say team
const alone_=z.sides==='people',TM=alone_?'player':'team',TMS=TM+'s',NAMES=alone_?'Names':'Team names',no=i=>number(z,i);
const safe=(f,other)=>{try{return f()}catch(e){console.error(e);return other}},kindOf=q=>q?.y?safe(()=>QZ.kindOf(q),{})||{}:{};

// ---- State, shared by every control page of the quiz
const team=n=>({id:QZ.id(8),n:n||'',p:{}});
let S={p:0,i:0,pos:'',brk:false,mins:z.interval?.mins||5,len:5,end:0,teams:phones?[]:[team(),team()],marks:{},reach:{},pts:{},left:{},mt:{},shut:{},opts:{},led:{},tend:0,tlen:0,num:0,stage:1,phase:'',buzz:{},act:{},joker:{},auto:{},turns:{},even:{},fin:{},off:{},words:{},drop:{},same:{},extra:{},only:{},on:0,tfor:'',endfor:'',how:'',hows:'',met:{},inv:false,ear:{},keep:{},again:{},last:{},hits:{},wit:{},picks:{},done:{},seen:{},past:{},since:0,sum:'',tlead:0};
let laid={},high={},shown=0,list=false,lead=false,clipAt=0,armed='',timer,gone={},intro=0,hal=0,sound=0,hand=0,answers={},times={},only=true;
// What has been passed over in the question on the screen, and who has been picked to act
const passed={has:k=>!!S.past[k],add(k){S.past[k]=1}};let chosen='';
let base=null;
// The service's clock, for a device whose own is wrong
let ahead=0;const tnow=()=>Date.now()+ahead;
// A quiz that runs itself is run by the service, where the service can (serves) and has been given it (auto.self). served: it is running it now. follows: this page shows it and steers it, and works nothing out for it
let serves=unseen;const own_=o=>({on:true,...(serves?{self:1}:{}),...o}),served=()=>!!(serves&&S.auto.on&&S.auto.self)&&!trial&&(S.brk||!['hold','board'].includes(P[S.p]?.t)),follows=()=>served()&&!unseen;
// Changes sent to the service that it hasn't confirmed yet, each with its number and time. firm: the shared state without them. ghosts: those sent on a link that has gone, which may still arrive
let sent=[],mark=0,firm=null,ghosts=[],confirms=false;
// What any quizmaster can change at any time. The rest belongs to whoever has the controls
const ANY=['marks','pts','left','hits','wit','tp','tn','order','drop','extra','keep'],any=l=>l.filter(([p])=>ANY.includes(p[0])),spot=o=>JSON.stringify(['pos','i','brk','shown','list','lead','stage','phase'].map(k=>o?.[k]));
// What is worked out here from the answers and marks. It isn't carried over a gap: it is worked out again
const COUNTED=['pts','left','hits','wit','done'],uncounted=l=>l.filter(([p])=>!COUNTED.includes(p[0]));
// Which answers and marks something was worked out from: a sum for each of those rounds
const from=l=>{const o={};for(const x of l)if(x){const r=x.replace(/^b-/,'');o[r]||=QZ.sumOf(answers,r,S.marks)}return Object.keys(o).length?{from:o}:{}};
const copy=o=>JSON.parse(JSON.stringify(o)),plainO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const turn=()=>trial?role:S.brk?'main':whose(z,P[S.p]||P[0]),mine=()=>unseen||turn()===role,known=rid=>{const r=R.find(r=>r.id===rid.replace(/^b-/,''));return!!r&&!r.hid};
const MORE=['stage','phase','buzz','act','joker','auto','turns','fin','off','words','drop','same','extra','only','on','tfor','endfor','how','hows','met','inv','ear','keep','again','last','hits','wit','picks','done','seen','past','since','sum','tlead','even','looked'];
function pack(){
  if(!follows())count();
  return{pos:P[S.p].id,i:S.i,brk:S.brk,mins:S.mins,len:S.len,end:S.end,shown,list,lead,clipAt,intro,hal,sound,hand,who:turn(),order:S.teams.map(t=>t.id),tn:Object.fromEntries(S.teams.map(t=>[t.id,t.n])),tp:Object.fromEntries(S.teams.map(t=>[t.id,t.p])),marks:S.marks,reach:S.reach,pts:S.pts,left:S.left,mt:S.mt,shut:S.shut,opts:S.opts,led:S.led,tend:S.tend,tlen:S.tlen,num:S.num,...Object.fromEntries(MORE.map(k=>[k,S[k]]))};
}
function unpack(o){
  // A place that has gone from the running order becomes the one before it
  const p=P.findIndex(g=>g.id===o.pos);S.num=o.num||0;S.p=p>=0?p:o.pos?Math.max(0,Math.min(S.num,P.length)-1):S.p;
  S.i=p>=0&&o.i||0;S.brk=!!o.brk;S.mins=o.mins||S.mins;S.len=o.len||5;S.end=o.end||0;S.tend=o.tend||0;S.tlen=o.tlen||0;
  shown=o.shown||0;list=!!o.list;lead=!!o.lead;clipAt=o.clipAt||0;intro=o.intro||0;hal=o.hal||0;sound=o.sound||0;hand=o.hand||0;
  S.teams=(o.order||[]).map(id=>({id,n:o.tn?.[id]||'',p:{...o.tp?.[id]}}));
  for(const k of ['marks','reach','pts','left','mt','shut','opts','led','buzz','act','joker','auto','turns','fin','off','words','drop','same','extra','only','keep','again','last','hits','wit','picks','done','seen','past','even'])S[k]=copy(o[k]||{});
  S.on=o.on||0;S.since=o.since||0;S.sum=o.sum||'';S.tlead=o.tlead||0;S.looked=o.looked||0;S.stage=o.stage||1;S.phase=o.phase||'';S.tfor=o.tfor||'';S.endfor=o.endfor||'';S.how=o.how||'';S.hows=o.hows||'';S.met=copy(o.met||{});S.inv=!!o.inv;S.ear=copy(o.ear||{});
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
const where=()=>JSON.stringify([S.p,S.i,S.brk,S.end,S.len,S.mins,S.tend,shown,list,lead,clipAt,intro,hal,sound,hand,S.stage,S.phase,S.buzz,S.act,S.auto,S.off,S.words,S.drop,S.same,S.only,S.how,S.inv,S.keep,S.again,S.last]);
// The quiz is at a place that this page doesn't know yet
const astray=()=>!!base?.pos&&!P.some(g=>g.id===base.pos);
const save=()=>{
  if(trial)count();
  if(!ready||!base)return;tellRes();
  // A page that follows the service never says where the quiz is
  const n=pack(),all=diff(base,n),away=follows()&&astray(),ops=!away&&(role==='main'||!base.who||base.who===role)?all:any(all);
  if(ops.length){++mark;if(confirms)sent.push([mark,ops,tnow()]);else if(firm)put(firm,ops);tell({ops,n:mark,...from(ops.filter(([p])=>COUNTED.includes(p[0])&&p[0]!=='done').map(([p])=>p[1]))})}if(away)put(base,ops);else if(all.length)base=copy(n);
};
// What to put on top of the service's state after a gap: everything done here, or only marks, points and teams if another page has moved the quiz on meanwhile
function catchUp(now){
  const here=base?[...sent.flatMap(x=>x[1]),...diff(base,pack())]:[],was=copy(firm||{}),places=[spot(was),...sent.map(x=>spot(put(was,x[1])))];
  ghosts=[...ghosts,...sent.map(x=>[JSON.stringify(x[1]),tnow()])].filter(x=>tnow()-x[1]<9e4);sent=[];
  return uncounted([...late(),...(!firm||places.includes(spot(now))?here:any(here))]);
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
let shown_=false,asked_again=false;
let frame=null,ws=null,seen=0,ready=false,players=0;
const tell=o=>{if(ready&&ws?.readyState===1)ws.send(JSON.stringify(o))};
const slim=m=>m?{k:m.k,id:m.id,...(m.from?{from:m.from}:{}),...(m.len?{len:m.len}:{}),...Object.fromEntries(['fx','rate','back','alt'].filter(k=>m[k]).map(k=>[k,m[k]]))}:undefined;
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
const spent=g=>!!g&&(g.t==='answers'&&!!R[g.r].hid&&!!S.fin[R[g.r].id]?.given||empty_(g));
// A leaderboard that comes before any answer has been given is passed over, except in a quiz from before `how`
const empty_=g=>g.t==='scores'&&!g.last&&z.how!==undefined&&!Object.keys(S.extra).length&&!P.slice(0,P.indexOf(g)).some(x=>x.t==='answers'||x.t==='reveal'||x.t==='round'&&(straight(R[x.r])||S.fin[R[x.r].id]?.given));
const after_=p=>{let n=p+1;while(spent(P[n]))n++;return n},before_=p=>{let n=p-1;while(spent(P[n]))n--;return n};
const ridOf=g=>g.r===undefined?'':(g.t==='bonus'||g.t==='reveal'?'b-':'')+R[g.r].id;
const seedOf=(rid,q)=>`${CODE}/${rid}/${q}`,stagesOf=q=>q?.y?safe(()=>QZ.stages(q),1):1,phasesOf=q=>q?.y?safe(()=>QZ.phases(byVote(q)),['ask'])||['ask']:['ask'];
// In a quiz that runs itself nobody is there to say what something in people's own words is worth, so everyone votes
function byVote(q,rid,i){return q?.y==='free'&&phones&&(S.auto.on||rid&&votesOf(rid,i).length)?{...q,x:{...q.x,vote:1}}:q}
// What players may see of a question of a newer kind before its answer
const partOf=(q,rid,i,stage)=>q?.y?safe(()=>QZ.ask(q,stage||stagesOf(q),seedOf(rid,i)),{}):{};
const asksOf=(rid,l,k)=>l.some(q=>q?.y)?{d:Array.from({length:k},(_,i)=>{const p=partOf(l[i],rid,i,here()[1].i===i&&rid===ridOf(here()[0])&&here()[0].t!=='reveal'?S.stage:0);return p.y?p:null})}:{};
// How far a round has got, where nobody answers on a phone
function asking_(g,x){const r=R[g.r];if(g.t!=='round'||hand||!r)return;const k=x.k==='q'?x.i+1:x.k==='all'||(x.k==='title'&&!solo(r)&&!ends(r))?r.q.length:0;if(k>(S.reach[r.id]||0))S.reach[r.id]=k}
// Rounds that can be answered on phones now
// A round the quizmaster has kept open or opened again (1), or closed before its answers (0)
const held=rid=>S.keep[rid],finished=(rid,i)=>held(rid)!==1&&!!S.fin[rid]?.[i];
// The words and pictures of questions that have been asked, for players to come back to. A round that is read out has them once it is over, and until then only the words that belong to choices
function looked(r,i,k,rid=r.id,l=r.q){
  const [g,x]=here(),on=rid===ridOf(g)&&g.t!=='answers'&&g.t!=='reveal';if(on&&!solo(r)&&!list&&x.k!=='all'){const k_=l.slice(0,k);return k_.some(choices)?{t:k_.map(q=>choices(q)?q.t||r.ask||'':'')}:{}}if(r.hid)return{told:1};
  const now=on&&x.k==='q'?x.i:on&&x.k==='bonus'?0:-1,q=l.slice(0,k);return{t:q.map(q=>q.t||(l===r.q&&r.ask)||''),...(q.some((q,i)=>i!==now&&media(q))?{m:q.map((q,i)=>i===now?null:slim(media(q))||null)}:{})};
}
const till=r=>held(r.id)===1&&closes(r)!=='end'?{till:'kept'}:ends(r)?{till:'end'}:{};
// Rounds that can be answered on phones now. In a quiz on paper, rounds that stay open can be looked back at
function opened(){
  if(!phones)asking_(...here());
  const o=[],[g,x_]=here(),x=x_.k==='how'&&S.how==='again'?x_.of:x_;
  R.forEach((r,i)=>{
    const a=at('round',i),b=at('answers',i),on=a>=0&&S.p===a&&!hand,kept=held(r.id),each_=closes(r)==='q'&&kept!==1;if(!phones&&!till(r).till)return;
    if(on&&x.k==='stake'&&phones)o.push({id:'s-'+r.id,k:x.i+1,only:x.i});
    if(each_){
      if(on&&x.k==='q'){
        if(x.i+1>(S.reach[r.id]||0))S.reach[r.id]=x.i+1;const one={k:x.i+1,only:x.i};
        const k=kindOf(r.q[x.i]);
        // Nobody writes on a buzzer question, or before the team that is up has its secret
        if(!shown&&!S.fin[r.id]?.[x.i]&&!k.buzz&&!(k.secret&&(!S.act.id||S.act.s===1&&!k.first))&&kept!==0)o.push({id:r.id,...one,...(S.act.s===1?{to:S.act.id}:{}),...offered(r.id,r,r.q,x.i+1),...asksOf(r.id,r.q,x.i+1)});
        // The one that whoever buzzed first is typing the answer to, in a quiz that runs itself. to: the only team that can
        else if(k.buzz&&typing_())o.push({id:r.id,...one,to:S.buzz.who});
        else if(!shown&&S.phase==='vote')o.push({id:'v-'+r.id,...one});
      }
    }else{
      // Only what has been asked is open: a round or question that was passed over stays shut
      if(on){const n=r.q.length,k=x.k==='ready'||x.k==='how'||(ends(r)&&!solo(r)&&x.k!=='all')||x.k==='title'&&!list&&!solo(r)&&types_()?0:!solo(r)||x.k==='all'?n:x.k==='q'?x.i+1:0;if(k>(S.reach[r.id]||0))S.reach[r.id]=k}
      // late: questions opened again after their time, which earn nothing for quickness
      const k=S.reach[r.id];if(k&&a>=0&&(S.p>a||on)&&(S.p<b||b<0)&&!S.shut[r.id]&&kept!==0)o.push({id:r.id,k,...till(r),...(r.rules?.speed?{late:on&&x.k==='q'?x.i:k}:{}),...looked(r,i,k),...offered(r.id,r,r.q,k),...asksOf(r.id,r.q,k)});
    }
    // 1 once an answer has been shown, and 2 while none has: going back then opens it again
    if(b>=0&&S.p>=b&&S.reach[r.id])S.shut[r.id]=S.shut[r.id]===1||S.p>b||shown?1:2;
    const c=at('bonus',i),d=at('reveal',i),e='b-'+r.id;if(!phones)return;if(d>=0&&S.p>=d&&S.reach[e])S.shut[e]=S.shut[e]===1||S.p>d||shown?1:2;
    if(c>=0&&S.p===c&&!hand)S.reach[e]=1;
    if(c>=0&&S.reach[e]&&(S.p>c||(S.p===c&&!hand))&&S.p<d&&!S.shut[e]&&!S.fin[e]?.[0]&&held(e)!==0&&!(S.p===c&&turn_(kindOf(r.bonus))&&(!S.act.id||S.act.s===1&&!kindOf(r.bonus).first)))o.push({id:e,k:1,...(S.p===c&&S.act.s===1?{to:S.act.id}:{}),...looked(r,i,1,e,[r.bonus]),...offered(e,r,[r.bonus],1),...asksOf(e,[r.bonus],1)});
    if(c>=0&&S.p===c&&!hand&&S.phase==='vote')o.push({id:'v-'+e,k:1,only:0});
  });
  if(phones&&z.joker&&g.t==='round'&&(x.k==='ready'||(x.k==='title'&&(solo(R[g.r])||ends(R[g.r]))))&&!hand&&!decides(R[g.r]))o.push({id:'joker',k:1});
  return o;
}
const begun=()=>R.flatMap((r,i)=>[...(at('round',i)>=0&&S.p>=at('round',i)?[{id:r.id,n:rname(r)}]:[]),...(r.bonus&&S.p>=at('bonus',i)?[{id:'b-'+r.id,n:`Bonus question ${no(i)}`}]:[])]);
// What every screen carries
const top_=()=>({v:1,title:z.title,theme:WEAR,phones,cams:!!z.cams,open:opened(),names:phones||opened().length?begun():[],...(z.sides&&z.sides!=='teams'?{sides:z.sides}:{}),...(z.chat===false?{chat:false}:{}),...hers_(),...owes()});
// Where the quiz has got to, and the leaderboard as players last saw it, for someone who comes in late
function sofar(){
  const g=here()[0],n=g.r===undefined?R.filter((r,i)=>at('round',i)>=0&&S.p>=at('round',i)).length:no(g.r),l=z.scores==='end'||z.scores==='never'||g.t==='scores'&&!lead?[]:S.teams.filter(t=>t.n.trim()&&S.led.now?.[t.id]).map(t=>[t.n.trim(),S.led.now[t.id][0]]).sort((a,b)=>b[1]-a[1]).slice(0,12);
  return S.p&&n?{sofar:{n,of:R.filter(r=>r.q.length).length,...(l.length?{l}:{})}}:{};
}
// ---- Answers that are still being typed when their question closes get a few seconds, and the screens they are typed on say so. writers: who is typing which answer, and when they last did
// half: the answers that whoever is writing them hasn't finished, {team:{round:{question:1, or 2 with a television's letters}}}. They don't count as answered. One that nobody has touched for IDLE, or longer on a television, holds nothing up when the quizmaster goes on
let half={};const writes=(t,rid,q)=>!!half[t.id]?.[rid]?.[q]&&!!said(t,rid,q),in_=(t,rid,q)=>!!said(t,rid,q)&&!half[t.id]?.[rid]?.[q]&&upTo(t,rid,q);
// In a kind where every stage has an answer of its own, whether a team has given the one that the screen asks for now
function upTo(t,rid,q){if(S.stage<2||S.phase||shown)return true;const [g,x]=here(),k=kindOf(asked_(g,x));return!k.step||ridOf(g)!==rid||(x.i||0)!==+q||safe(()=>!!k.step(said(t,rid,q),S.stage),true)}
function halve(m){const o=(half[m.team]||={})[m.r]||={};if(m.w&&String(m.t||'').trim())o[m.q]=m.w;else delete o[m.q]}
// Teams that nobody is here for: {team: when that was first so}. They aren't waited for after AWAY, or at once when they have said goodbye
// A phone that has said nothing for QUIET has gone as well, whatever its link says, as far as the service can tell
let nobody={},hereNow=null,far=new Set();const AWAY=12000,QUIET=20000,still_=t=>!unseen||tnow()-W.heard(t.id)<=QUIET;
// far: the teams that are here on a television only
function present(l){if(!Array.isArray(l))return;hereNow=new Set(l.map(p=>p.team).filter(Boolean));far=new Set(l.filter(p=>p.tv).map(p=>p.team));for(const t of S.teams)if(hereNow.has(t.id))delete nobody[t.id];else nobody[t.id]??=tnow();if(!came&&l.some(p=>!p.tv)){came=true;messages()}}
const awaited=l=>{if(!hereNow)return l;const on=l.filter(t=>hereNow.has(t.id)?still_(t):!(tnow()-(nobody[t.id]??=tnow())>AWAY));return on.length?on:l};
// Who has something written for what the screen asks now, and hasn't finished it: the ids of their teams
function stillWriting(){
  const [g,x]=here(),r=R[g.r];if(!r||!phones||shown||S.brk||hand)return[];const rid=(S.phase==='vote'?'v-':'')+ridOf(g),list=g.t==='round'&&(x.k==='title'||x.k==='all'),l=named().filter(t=>!isOwn(t,r)&&!outs(ridOf(g),x.i||0).includes(t.id));
  return l.filter(t=>list?Object.keys(half[t.id]?.[rid]||{}).some(q=>writes(t,rid,q)&&!hers(t,rid,+q)):['q','bonus'].includes(x.k)&&writes(t,rid,x.k==='q'?x.i:0)&&!hers(t,ridOf(g),x.k==='q'?x.i:0)).map(t=>t.id);
}
let writers={},hold=null;const GRACE=6000,IDLE=8000,busy_=(w,ms=IDLE)=>{const x=writers[[w.team,w.r,w.q].join('/')];return!!x&&tnow()-x.at<(x.slow?15000:ms)};
const takes_=(f,r,q)=>(f?.open||[]).some(o=>o.id===r&&q<o.k&&(o.only===undefined||o.only===q));
function cutOff(next){
  if(trial||!frame||frame.timer&&frame.timer.end<=tnow())return[];
  return Object.entries(writers).filter(([id,w])=>busy_(w)&&takes_(frame,w.r,w.q)&&!takes_(next,w.r,w.q)&&nameById(w.team)).map(([,w])=>w);
}
function letGo(){
  if(!hold)return;clearTimeout(hold.t);hold=null;writers={};
  // In a quiz that runs itself, the time for a screen begins when players have it
  if(S.auto.on&&!S.auto.paused)S.auto.key='';$('oops').hidden=true;show.last='';const[g,x]=here();players_(g,x);notesOnly()}
function show(f){
  if(!mine()||follows())return;const c=coming();
  {const next={...f,open:opened()},l=hold?hold.l:cutOff(next);
    if(hold&&hold.l.every(w=>takes_(next,w.r,w.q))){clearTimeout(hold.t);hold=null;$('oops').hidden=true}
    else if(l.length){if(!hold){hold={l,t:setTimeout(letGo,GRACE)};oops(`${QZ.typed.some([...new Set(l.map(w=>nameById(w.team)))])} ${new Set(l.map(w=>w.team)).size===1?'is':'are'} still ${l.every(w=>kindOf(QS(w.r)[w.q]).tall)?'drawing':'typing'}. Players’ screens change in a few seconds.`,letGo,'Don’t wait',GRACE);tell({frame:{...frame,closing:{end:tnow()+GRACE,len:GRACE/1000,l:l.map(w=>w.r+'/'+w.q)}}});setTimeout(notesOnly)}return}}
  frame={...top_(),...(many&&S.p?{next:R[P.slice(S.p+1).find(g=>g.t==='round')?.r]?.id}:{}),...c,...(S.tend&&['q','title','all'].includes(f.k)?{timer:{end:S.tend,len:S.tlen,...(S.tlead?{early:S.tlead}:{})}}:{}),...sofar(),...(S.auto.on&&S.auto.paused?{paused:S.auto.alone?{alone:1}:{n:S.auto.who||''}}:{}),...(S.p&&first_()?{first:1}:{}),...(f.k==='q'&&!f.ans&&phones&&!trial&&named().length>1&&!S.again.id&&allIn()?{whole:1}:{}),...f};
  const t=JSON.stringify(frame);if(t===show.last)return;show.last=t;if(unseen){const h=QZ.sum(t);if(h===S.sum)return;S.sum=h}
  ch.postMessage({frame,files:QZ.pass(CODE)});tell({frame});
  // The words go when the screen leaves their question, so they are sent again when it comes back
  if(!f.act)dealt='';else if(dealt==='')deal();
}
let dealt;
function deal(){const [g,x]=here(),q=asked_(g,x);if(!S.act.id||!q)return;dealt=S.act.id;tell({secret:{to:S.act.id,h:kindOf(q).name||'Your secret',t:String(q.x?.secret||q.a||'')}})}
const see=f=>{frame=f;show.last='';ch.postMessage({frame:f,files:QZ.pass(CODE)})};
function status(on){if(trial)return;$('st').className=on?'on':'';$('st').innerHTML=on?`${players}<span>&nbsp;${players===1?'player screen':'player screens'}</span>`:navigator.onLine===false?'You’re offline. Players’ screens catch up when you’re back':`Reconnecting. Players’ screens catch up in a moment${misses>2?` <a href="check.html" target="_blank" rel="noopener">Check your connection</a>${why?`<small> (${esc(why)})</small>`:''}`:''}`}
let why='',misses=0,step=0,began=0,pinged=0;
let again_;
function connect(){
  clearTimeout(again_);  step=0;began=tnow();
  const w=ws=QuizLink(API,CODE);
  const early_=[];w.onopen=()=>{step=1;seen=tnow();ready=false;w.send(JSON.stringify({key:KEY}))};
  w.onmessage=e=>{
    seen=tnow();if(e.data==='pong')return;
    const m=JSON.parse(e.data);step=Math.max(step,m.host?3:2);
    if(m.rtc){call.hear(m.rtc);talkBar();if(RP?.isOpen)RP.page();return}
    // The first message says so only while it is so: without it there is room again, whatever this page had heard before the link went
    if(m.host)full=m.full?.no?m.full:null;else if('full'in m&&typeof m.full==='object'){full=m.full?.no?m.full:null;return void(ready&&draw())}
    if('typed'in m&&!m.host){quiet_=m.typed===false&&z.chat!==false;messages();if(ready)notesOnly();return}
    // The yes for cameras has come or gone while this page is open, or the owner has turned them off or on
    if(!m.host&&ready&&('allowed'in m||'off'in m||'call'in m)){if('allowed'in m)allowed_=m.allowed||'';if('off'in m)offs=m.off||{};if('call'in m)canCall=!!m.call;if(!unseen){talkBar();notesOnly()}}
    if('maker'in m&&!m.host){maker_=m.maker||'';count();return void soon()}
    if(m.room&&'said'in m.room){roomed(m.room.said);if(!m.host)return}if(m.people&&!m.here)present(m.people);if(m.bye){if(m.bye.team){nobody[m.bye.team]=1;hereNow?.delete(m.bye.team);delete half[m.bye.team]}if(m.bye.n&&mine()){$('heard').textContent=`${m.bye.n} has left`;soon()}return}
    U?.hear(m);if(RP?.hear(m))return;{const done=K.hear(m);if(m.door||m.removed)RP?.page();if(done&&!m.host)return}
    if(m.host){
      ready=true;confirms=!!m.now;canCall=m.call;allowed_=m.allowed||'';offs=m.off||{};serves=unseen||!!m.runs;if(m.chats)msgs=m.chats.filter(c=>c.to!=='team');quiet_=m.typed===false&&z.chat!==false;messages();maker_=m.maker||'';answers=m.answers||{};times=m.times||{};half=m.half||{};toldRes=m.res||{};stale();
      if(m.now){const d=m.now-Date.now();ahead=Math.abs(d)>2000?d:0;seen=tnow()}
      const mineToo=catchUp(m.sync||{});if(m.sync?.order){base=copy(m.sync);unpack(put(copy(m.sync),mineToo))}else base={};firm=copy(base);pinged=0;
      merge(m.teams);call.up(true);talkBar();status(true);show.last='';if(m.frame&&(!mine()||follows()))see(m.frame);draw();asking();
      if(unseen)U?.latecomers(true);for(const t of early_.splice(0))w.onmessage({data:t});
      if(waitsFor){const w=waitsFor;waitsFor='';setTimeout(()=>pressed[w]?.())}
      listed();
      // One that is running while its maker plays here carries on in the players' page. While it is paused these controls stay, with Carry on, and so they do for somebody who hasn't joined on this device
      if(playsHere()&&!inside&&S.auto.on&&S.p>0&&!S.auto.paused&&plays_()&&!['win','board'].includes(P[S.p].t)&&!asked.has('results')&&!asked.has('again'))return goPlay();
      // Come to start the quiz again: that is asked once, and nothing is deleted before somebody says yes
      if(asked.has('again')&&boss&&!trial&&!asked_again){asked_again=true;history.replaceState(null,'',location.pathname+location.hash);$('reset').onclick()}
      // Come for the results of a quiz that has finished
      if(asked.has('results')&&boss&&!shown_&&(S.done.at||P[S.p].t==='board')){shown_=true;history.replaceState(null,'',location.pathname+location.hash);if(P[S.p].t!=='board')go(P.findIndex(g=>g.t==='board'));U?.open()}
      if(canCall&&z.cams&&!inside&&!call.state.on&&sessionStorage.getItem('quiz-call')===CODE)$('tjoin').click();
      return;
    }
    // One that comes before the first message has been read is taken in after it
    if(!ready){if(m.ans)early_.push(e.data);return}
    if(m.sure)return madeSure(m.sure);
    if('waits'in m){const a=m.waits?.a||[];if(a.join()!==dead.join()){dead=a;notesOnly()}return}
    if(m.got){for(const x of sent)if(x[0]<=m.got)put(firm,x[1]);sent=sent.filter(x=>x[0]>m.got);if(!sent.length)try{localStorage.removeItem(LATE)}catch{}return}
    if(m.big){large=place_();const [g,x]=here();hint(g,x);return}
    if(m.react){cheer(m.react);return}
    if(m.want){if(mine()){deaf[m.want.id||m.want.n]=m.want.n||nameById(m.want.id)||'Someone';notesOnly();$('heard').textContent=`${m.want.n||'Someone'} can’t hear the questions`}return}
    if(m.heard){if(m.heard.id&&mine()){S.ear[m.heard.id]=m.heard.v;soon()}return}
    if(m.buzz)return buzzed(m.buzz);
    if(m.chat)return heardMsg(m.chat);if(m.buzzer||(m.people&&!m.here))return;if(m.unsaid||m.unsay){const id=m.unsaid||m.unsay;msgs=msgs.filter(x=>x.id!==id||x.down);return messages()}
    if(m.ops){
      // This page's own changes, held up on a link it has left: they are put right again from here
      if(ghosts.some(x=>x[0]===JSON.stringify(m.ops))){put(base,m.ops);put(firm,m.ops);show.last='';return draw()}
      const was=where(),had=turn(),at_=P[S.p].id+S.i;
      put(base,m.ops);put(firm,m.ops);
      // The quiz has been changed and is at a place this page doesn't know
      if(astray()&&sessionStorage.getItem('quiz-place')!==base.pos){sessionStorage.setItem('quiz-place',base.pos);return renew(true)}
      unpack(base);stale();if(unseen&&P[S.p].id+S.i!==at_)S.since=tnow();
      if(was!==where()){disarm();draw();if(had!==turn())changed()}else soon(m.ops.some(([p])=>['order','tn','tp'].includes(p[0])),true);
    }
    if(m.given){
      // A round has moved to another quizmaster. Its questions come with it for the one who has it now
      const g=m.given,r=R.find(r=>r.id===g.round),was=turn();people=g.people.map(p=>({...people.find(x=>x.id===p.id),...p}));many=people.length>0;
      if(!r)return location.reload();
      if(m.r){Object.assign(r,QZ.ready({rounds:[m.r]}).rounds[0]);delete r.hid;for(const t in m.answers)answers[t]={...answers[t],...m.answers[t]};for(const t in m.half)half[t]={...half[t],...m.half[t]}}else if(role!==g.to&&!unseen)r.hid=true;
      r.by=g.to==='main'?undefined:g.to;r.was=g.was;if(claimed&&g.to===role)hand=0;claimed=false;if($('dlg').open)$('dlg').close();if(marksNext&&g.to===role){marksNext=false;setTimeout(markOpen)}
      if(P[S.p].r===R.indexOf(r)&&!S.brk&&g.to!==role&&(was===role||boss))tell({frame:{...top_(),...over(P[S.p])}});
      show.last='';draw();if(was!==turn())changed();return;
    }
    if(m.here&&onHere)return onHere(m);
    if(m.here)return $('mix').hidden?choosePerson(m.here):mixHere((m.people||m.here).filter(p=>!p.tv));
    if(m.still){tallied=m.still;return soon()}
    if(m.refused)return sure(`${esc(m.refused)} said no`,'','Ask someone else',()=>tell({here:true}),'Close');
    if(m.frame&&(!mine()||follows()))see(m.frame);
    if(m.edited)renew(unseen);
    if(m.cleared){answers={};times={};half={};toldRes={};stale()}
    if('players'in m){players=m.players;status(true);if(mixed)soon()}
    if(m.teams&&merge(m.teams))draw();
    if(m.ans){unstay(m.ans);halve(m.ans);letters_(m.ans);const id=[m.ans.team,m.ans.r,m.ans.q].join('/');if(m.ans.w)writers[id]={team:m.ans.team,r:m.ans.r,q:+m.ans.q,at:tnow(),slow:m.ans.w===2};else if(writers[id]){delete writers[id];if(hold&&!hold.l.some(w=>writers[[w.team,w.r,w.q].join('/')]))setTimeout(letGo,250)}((answers[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.t;if(m.ans.at!==undefined)((times[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.at;stale();asking();soon()}
  };
  w.onclose=e=>{if(w===ws){why=e.reason||`code ${e.code}, step ${step}`;ready=false;misses=step>2?0:misses+1;call.up(false);talkBar();status(false);clearTimeout(again_);again_=setTimeout(connect,misses?1500:300)}};
}
// Before a round is marked, one of its questions is closed or its marks are looked at, the service is asked whether every answer it has is here. It answers only when one isn't, with all of them
function makeSure(rid){const r=rid.replace(/^b-/,'');if(serves&&ready&&phones&&!trial&&!unseen&&!R.find(x=>x.id===r)?.hid)tell({sure:{r,s:QZ.sumOf(answers,r)}})}
function madeSure({r,...m}){
  if(m.res){for(const t in toldRes)for(const x of [r,'b-'+r])delete toldRes[t][x];for(const t in m.res)Object.assign(toldRes[t]||={},m.res[t])}
  const own=x=>!x.startsWith('f-')&&x.replace(/^[vs]-/,'').replace(/^b-/,'')===r;
  for(const [now,l] of [[answers,m.answers],[times,m.times],[half,m.half]]){for(const t in now)for(const x of Object.keys(now[t]))if(own(x))delete now[t][x];for(const t in l||{})for(const x in l[t])if(own(x))(now[t]||={})[x]=l[t][x]}
  redrawAll();asking();
}
// Teams that join on their own phones appear in the scores
function merge(l){
  let new_=false;
  for(const t of l||[]){const h=S.teams.find(x=>x.id===t.id);if(!h){const b=S.teams.find(x=>!x.n.trim()&&!Object.keys(x.p).length);if(b&&phones){b.id=t.id;b.n=t.n}else S.teams.push({id:t.id,n:t.n,p:{}});new_=true}else if(!h.n.trim()&&t.n){h.n=t.n;new_=true}}
  if(new_)save();return new_;
}
// changed_: something other than an answer has changed, so points are added up again
let later;const soon=(table,changed_)=>{if(unseen){U?.latecomers();notesOnly();if(changed_)save();return W.again()}clearTimeout(later);later=setTimeout(()=>{const f=document.activeElement;if(f?.closest?.('#grid'))totals();else if(table||!$('grid').hidden||cameIn())draw();else notesOnly();save()},250)};
// The big button still says Let the others guess, and a guess has come: it says what comes next now, and a press that was on its way to it counts for nothing
const cameIn=()=>owed==='vote'&&kindOf(asked_(...here())).live&&duty(...here())!=='vote'&&(moved=tnow(),true);
const relink=()=>{const w=ws;ws=null;w?.close();ready=false;call.up(false);status(false);connect()};
if(!trial)for(const k of ['online','offline'])addEventListener(k,()=>{if(k==='online'&&ws?.readyState!==1)relink();else if(ws?.readyState!==1)status(false)});
if(!trial)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ws&&(ws.readyState>1||tnow()-seen>12000))relink()});
// A link that has died without saying so is replaced: one that hasn't confirmed a change in five seconds, answered in seven, or opened in forty
setInterval(()=>{
  const now=tnow();if(!ws||trial)return;
  if(!ws.readyState)return now-began>40000&&relink();if(ws.readyState>1)return;
  if((sent[0]&&now-sent[0][2]>5000&&seen<=sent[0][2])||(pinged>seen&&now-pinged>7000))return relink();
  if(now-Math.max(pinged,seen)>8000){pinged=now;ws.send('ping')}
},1000);
ch.onmessage=e=>{
  if(e.data.hello&&frame)ch.postMessage({frame,files:QZ.pass(CODE)});
  if(e.data.ended&&e.data.ended===S.again.play){S.again.play=0;draw()}if(e.data.ended&&e.data.ended===clipAt){clipAt=-clipAt;draw()}
};

// ---- Cameras and microphones: everyone's pictures, with the mute buttons
const slimPage=matchMedia('(max-width:700px),(max-height:500px)');const widePage=matchMedia('(min-width:901px) and (min-height:501px)');let canCall=false,saidWhy='',pics=null;const showPics=()=>pics??(widePage.matches||innerHeight>=700&&innerWidth>700),bigPics=()=>document.body.classList.contains('bigpics')||!!$('faces').querySelector('.front');
const call=QuizCall({code:CODE,send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:()=>false,boss:()=>true,changed:w=>{if(w==='full')saidWhy='The call is full.';else if(QuizCall.why[w])saidWhy=QuizCall.why[w];talkBar()},
  buttons:(p,mine,t)=>p.host?'':`<button data-hold="${p.id}" aria-pressed="${t.held.includes(p.id)}" ${t.quiet?'disabled':''}>${t.held.includes(p.id)?'Unmute':'Mute'}</button><button data-hide="${p.id}" aria-pressed="${t.hidden.includes(p.id)}">${t.hidden.includes(p.id)?'Show':'Hide'}</button>${K.able&&!p.qm&&(boss||mine())&&(call.state.front===p.id||t.held.includes(p.id)||t.hidden.includes(p.id))?`<button data-out="${p.id}" data-n="${esc(p.n)}" aria-label="Remove ${esc(p.n)}">Remove</button>`:''}`});
// Cameras need a yes from the owner for whoever made the quiz: allowed_ is 'yes', 'asked' or 'no', or nothing while that isn't known. noMaker: it was made without signing in. offs: what the owner has turned off for everybody
let allowed_='',offs={};const waitsYes=()=>ready&&!canCall&&['no','asked'].includes(allowed_);
function noCall(){
  const w=z.young?'cameras':'cameras and messages',none=w.replace('and','or');
  if(!waitsYes())return offs.cams?'Cameras and talking are turned off for now.':'Cameras and talking need the video service switching on first.';
  if(noMaker)return`This quiz has no ${none}${boss?', as it was made without signing in':''}.`;
  if(!boss)return`Whoever made this quiz ${allowed_==='asked'?'has asked':'can ask'} for ${w}.`;
  return allowed_==='asked'?`You’ve asked for ${w}. The answer comes under How it’s played.`:`You can ask for ${w} under How it’s played.`;
}
function talkBar(){
  if(!z.cams||trial||unseen)return;const s=call.state,up=inside&&slimPage.matches&&!s.quiet,n=s.people.filter(p=>!p.host).length;
  // On a phone, inside the players' page, muting is under More until everyone is muted
  if((($('tmute').parentNode!==$('tbar')))!==up)up?$('more').lastElementChild.prepend($('tmute')):$('tbar').prepend($('tmute'));
  // On a phone, the camera can be turned on from More once the quiz has started
  const start_=slimPage.matches&&!inside&&!s.on&&S.p>0;if(($('tjoin').parentNode!==$('tbar'))!==start_)start_?$('more').lastElementChild.prepend($('tjoin')):$('tbar').prepend($('tjoin'));
  $('talk').hidden=(up&&!s.team)||((start_||S.p===0&&!S.brk&&!s.on&&!inside)&&canCall&&!saidWhy)||waitsYes()&&(boss||S.p>0||S.brk);$('tjoin').hidden=inside||s.on||!canCall||!ready;$('faces').classList.toggle('away',!showPics());
  const some=s.on&&s.people.length>0,rail=some&&widePage.matches&&showPics()&&!$('talk').hidden,put=(i,menu)=>{const e=$(i),m=$('more').lastElementChild;if((e.parentNode===m)!==menu)menu?m.prepend(e):$('tsay').before(e)};
  document.body.classList.toggle('rail',rail);if(!some)document.body.classList.remove('bigpics');
  // What is seldom needed waits under More, and comes out while it is on
  $('tpics').hidden=!some;$('tpics').textContent=showPics()?'Hide pictures':'Show pictures';$('tbig').hidden=!rail;$('tbig').textContent=bigPics()?'Smaller pictures':'Bigger pictures';
  if(!inside){put('tpics',some&&showPics());put('tteam',!s.team)}
  for(const i of ['tmute','tmic','tcam'])$(i).hidden=!s.on;$('tvisit').hidden=!!z.young&&!s.visit||!s.team||!mine()||!phones||alone_||(!s.on&&!inside);$('tvisit').textContent=s.visit?`Leave ${nameById(s.visit)||'them'}`:'Visit a team';$('tvisit').classList.toggle('visiting',!!s.visit);if(inside)$('tmute').hidden=!s.people.length;$('tmic').hidden=!s.on||!s.has;
  $('tmute').textContent=s.quiet?'Unmute everyone':'Mute everyone';$('tmute').classList.toggle('quiet',s.quiet);
  const words=(e,d,on,t)=>{const h=rail?`<svg viewBox="0 0 24 24" aria-hidden="true">${d}${on?'':'<path d="M3 3l18 18"/>'}</svg>`:'';if(e.dataset.h!==h+t){e.dataset.h=h+t;e.innerHTML=h||t}e.title=rail?t:'';rail?e.setAttribute('aria-label',t):e.removeAttribute('aria-label');e.classList.toggle('isoff',!on)};
  words($('tmic'),'<path d="M9 5.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',s.mic,s.mic?'Microphone on':'Microphone off');words($('tcam'),'<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 11l5.500-3v8l-5.500-3z"/>',s.cam,s.cam?'Camera on':'Camera off');
  $('tsay').classList.toggle('more',!!(saidWhy||s.visit||s.team&&!s.quiet));$('tsay').textContent=!ready?'':!canCall?noCall():saidWhy||(s.visit?`Only ${nameById(s.visit)||'they'} can hear you.`:s.team&&!s.quiet?'Each team can hear only itself and you.':inside?(s.quiet?'Players can hear only the quizmaster.':''):!s.on?'Players can’t hear you until you do.':s.quiet?'Players can hear only you.':n?`${n} ${n===1?'player':'players'} on the call. Everyone can hear each other.`:'Nobody else is on the call yet.');talkSwitch();
}
$('tjoin').onclick=async()=>{saidWhy='Connecting…';talkBar();try{await call.start({name:boss?z.me||'Quizmaster':called(role),media:true,silent:!!oneRoom,shut:!!oneRoom});saidWhy='';sessionStorage.setItem('quiz-call',CODE);draw()}catch(e){sessionStorage.removeItem('quiz-call');saidWhy=e.name==='NotAllowedError'?'The browser blocked the camera and microphone. Allow them for this page, then press the button again.':'No camera or microphone could be used. Close anything else that’s using them, such as Zoom, then try again.'}talkBar()};
const muteAll=()=>{if(call.state.on||inside)call.talk({quiet:!call.state.quiet}).catch(()=>{saidWhy='That didn’t get through. Try again.';talkBar();setTimeout(()=>{saidWhy='';talkBar()},4000)})};
$('tpics').onclick=()=>{pics=!showPics();talkBar()};$('tbig').onclick=()=>{const big=bigPics();if(big)$('faces').querySelector('.front .big')?.click();document.body.classList.toggle('bigpics',!big);talkBar()};$('tmute').onclick=muteAll;
// On a phone held sideways the call's buttons sit in the side column
const low=matchMedia('(max-height:500px)'),tuck=()=>{low.matches?$('side').append($('talk')):$('hint').before($('talk'));$('faces').querySelectorAll('video').forEach(v=>{if(v.srcObject)v.play().catch(()=>{})});talkBar()};
// Safari says that a window has another size before it has worked out whether it is a narrow or a wide one
addEventListener('resize',()=>talkBar());for(const m of [slimPage,widePage])m.addEventListener?.('change',()=>talkBar());low.addEventListener?.('change',tuck);$('tmic').onclick=()=>{call.mic();talkBar()};$('tcam').onclick=()=>call.cam().then(talkBar);
$('faces').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.out)return K.remove('c:'+b.dataset.out,b.dataset.n);const k=b.dataset.hold?'held':'hidden',id=b.dataset.hold||b.dataset.hide;call.talk({[k]:id,on:!call.state.talk[k].includes(id)}).catch(()=>{})};

// ---- Players' screens, as plain data
const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const inWords=n=>n<20?WORDS[n]:n<100?TENS[n/10|0]+(n%10?'-'+WORDS[n%10]:''):String(n);
// What the interval on the screen says
const iv=(g=P[S.p])=>({...z.interval,...(g?.x||{})});
const heckles=()=>{const t=`${inWords(S.len)} minute${S.len===1?'':'s'}`;return(iv().lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',t[0].toUpperCase()+t.slice(1)).replaceAll('{time}',t))};
const answerOf=(q,rid,i)=>{const n=[S.drop[rid]?.[i]?'This one doesn’t count.':'',q.n||''].filter(Boolean).join(' ');return{a:q.a,had:QZ.qid(q),...(q.or?{or:q.or}:{}),...(n?{n}:{})}};
// The music that the chosen opening and pretend restart need, for screens to fetch before it is wanted
const tunes=()=>{const l=[z.intro?.on&&QZ.opening.SHOWS[z.intro.show]&&z.intro.show,z.prank?.on&&z.prank.show!=='daisy'&&QZ.opening.AGAIN[z.prank.show]&&z.prank.show].filter(Boolean);return l.length?{tunes:l}:{}},again__=()=>QZ.opening.AGAIN[z.prank?.show]||QZ.opening.AGAIN.daisy;
const cfg=()=>({...z.intro,on:undefined,...(z.sides?{sides:z.sides}:{}),rounds:R.filter(r=>r.q.length).map(r=>({n:rname(r),c:hue(r),a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length});
function play(m){return isClip(m)?{clip:{m:slim(m),play:Math.abs(clipAt)}}:{}}
// Whether the questions of a round are only read out: players have its name and their boxes. unheard: this quizmaster is not on the call with a microphone, in a quiz that has one
const readOut=(g,x,r)=>g.t==='round'&&x.k==='title'&&!list&&!solo(r)&&!ends(r)&&phones&&!hand&&!S.auto.on,unheard=()=>!!z.cams&&canCall&&!inside&&!trial&&!(call.state.on&&call.state.mic&&!call.state.held);
let deaf={};
// Players who asked to see the questions, or a warning that nobody can hear them being read
function hearing(){
  const l=Object.values(deaf).filter(Boolean),off=unheard();if(!l.length&&!off)return'';
  return`<section class="u-side" role="status"><h2>${l.length?`${esc(QZ.typed.some(l))} can’t hear you`:'Players can’t hear you'}</h2><p>${off?`${call.state.on?'Your microphone is off':'You aren’t on the call'}, so people in other homes can’t hear the questions.`:'Put the questions on the screen, so everyone can read them.'}</p><div class="acts"><button data-do="extra">Show the questions</button>${off?call.state.on?'<button data-do="tmic">Turn your microphone on</button>':'<button data-do="tjoin">Join the call</button>':''}${l.length?'<button data-hush>Not now</button>':''}</div></section>`;
}
function players_(g,x){
  if(!mine())return;
  if(hand)return show(over(g));
  if(S.again.id&&!S.brk&&againQ())return show(againFrame());
  if(S.last.ids&&!S.brk)return show(lastFrame());
  const r=R[g.r],c=r?hue(r):undefined,top=r?`${no(g.r)}. ${rname(r)}`:'';
  if(S.brk||g.t==='hold')return show({k:'hold',back:!!S.brk,check:sound||undefined,join:S.inv?'big':true,when:!S.brk&&+z.when||undefined,...tunes()});
  if(g.t==='interval'&&hal)return show({k:'hal',at:hal,name:z.prank.name,want:z.prank.want,...(QZ.opening.AGAIN[z.prank.show]?{show:z.prank.show,...(z.prank.show==='rewind'?{rounds:cfg().rounds.slice(0,20)}:{})}:{})});
  if(g.t==='interval')return show({k:'interval',title:iv(g).title||'Interval',pic:iv(g).pic,end:S.end,lines:heckles(),...tunes()});
  if(g.t==='note'){const n=g.x,m=media(n);return show(notes_?{k:'note',c:T.pal[1],p:n.p||'',h:n.h||'',m:slim(m),...play(m)}:m?{k:'q',i:0,eg:n.p||' ',top:'',t:n.h||'',m:slim(m),...play(m)}:{k:'card',p:n.p||'',h:n.h||n.p||'',art:15})}
  if(g.t==='board'&&z.scores==='never')return show({k:'card',p:'That’s the quiz',h:'Thank you for playing',art:15});
  if(g.t==='board')return show({k:'board',h:'Final leaderboard',last:true,rows:rows(g.id),all:U?.frame(),...guesses()});
  if(g.t==='intro'){if(!intro)intro=tnow();return show({k:'intro',at:intro,cfg:cfg()})}
  if(g.t==='win'){const w=ranks();if(!w.length)return show({k:'card',p:'That’s the quiz',h:'Final scores coming up',art:15});if(!intro)intro=tnow();return show({k:'win',at:intro,win:w,cfg:cfg()})}
  // Late rounds: their questions can be looked up from when they were shown until they are answered
  const li=R.findIndex((q,i)=>ends(q)&&S.p>at('round',i)&&S.p<at('answers',i)),l=R[li],busy=(r&&solo(r)&&g.t!=='scores')||x.k==='bonus'||x.k==='reveal';
  const clues=l&&!busy&&!solo(l)?{id:l.id,n:rname(l),...(l.hid?{ask:true}:{q:l.q.map(q=>q.t)})}:undefined;
  if(g.t==='scores')return show(lead?{k:'board',h:g.last?'Final scores':'Scores',rows:rows(g.id),all:U?.frame(),...guesses(),clues}:{k:'card',p:g.last?S.auto.on&&undecided()?'A last look at the marks':S.auto.on&&seenAll()&&unmarked()?`${cap(inWords(unmarked()))} ${unmarked()===1?'answer has':'answers have'} the fairest guess`:'That’s the quiz':'Adding up',h:g.last?'Final scores coming up':z.scores==='end'?'The scores are a secret until the end':'Scores',art:8,clues});
  const at_=g.t==='answers'&&x.k==='q'&&!older()?top+': answers':top,bar=g.t==='round'?outs(r.id,x.k==='q'?x.i+(shown?1:0):x.k==='stake'?x.i:0):[],base={c,top:at_,rid:r.id,clues,...(r.rules?.exact?{ex:1}:{}),...(bar.length?{bar:{ids:bar,top:!!S.only[r.id]?.length,n:S.teams.filter(t=>t.n.trim()&&!bar.includes(t.id)).map(t=>t.n)}}:{})};
  if(x.k==='bonus'||x.k==='reveal'){
    const q=r.bonus,on=x.k==='reveal'&&!!shown;
    return show({...base,c:[T.cur[0],'#ffffff'],k:'q',rid:'b-'+r.id,i:0,eg:'Bonus question',top:`Bonus question ${no(g.r)}`,t:q.t||(isClip(media(q))?'What is it?':''),...withO(q),...extras(g,x,q,'b-'+r.id,0,on),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q,'b-'+r.id,0):undefined,box:true,...play(on&&q.am?q.am:media(q))});
  }
  if(x.k==='how'){const h=howFor(g,x.of,true);return show({...base,rid:undefined,k:'title',p:'How it works',h:h.h,art:r.art,rules:h.l,how:h.how})}
  if((x.k==='title'&&!list)||x.k==='ready'){const lines=g.t==='round'&&!S.met['r/'+r.id]&&!howFor(g,steps(g).find(y=>howAt(r,y)))?rulesOf(r,true):[];return show({...base,k:'title',p:`Round ${no(g.r)}${g.t==='answers'?' answers':''}`,h:rname(r),art:r.art,boxes:g.t==='round'&&x.k==='title'&&!solo(r)&&!ends(r)&&!types_(),...(readOut(g,x,r)?{read:{i:reading,...(unheard()?{off:1}:{})}}:{}),...(lines.length?{rules:lines}:{})})}
  if(x.k==='stake')return show({...base,k:'title',i:x.i,p:`Question ${x.i+1}`,h:'How sure are you?',art:r.art,stake:true});
  if(x.k==='list')return show({...base,k:'list',top:top+': answers',items:r.q.map((q,i)=>({t:q.t,...withO(q),...partOf(q,r.id,i),...(i<shown?{a:q.a,had:QZ.qid(q),...(q.or?{or:q.or}:{})}:{})}))});
  if(x.k==='q'||x.k==='eg'){
    const q=(x.k==='eg'?r.eg:r.q)[x.i],on=!!shown;
    return show({...base,k:'q',i:x.i,...(x.k==='eg'?{eg:r.eg.length>1?`Example ${x.i+1}`:'Example',rid:undefined}:{}),t:q.t||r.ask||'',...withO(q),...extras(g,x,q,x.k==='eg'?'e-'+r.id:r.id,x.i,on),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q,r.id,x.k==='eg'?-1:x.i):undefined,...play(on&&q.am?q.am:media(q))});
  }
  show({...base,k:'all',items:r.q.map((q,i)=>({t:q.t||(isClip(media(q))?(r.ask||'Listen again'):r.ask),...withO(q),...partOf(q,r.id,i),m:media(q)?.k==='pic'?slim(q.m):undefined}))});
}

// What a newer kind adds to its screen: its own part, how far it has got, everyone's answers and, once it is given, the answer
function extras(g,x,q,rid,i,on){
  const out=g.t==='round'&&x.k==='q'&&R[g.r].rules?.out?{out:outs(rid,i)}:{};if(media(q)?.fx&&(g.t==='round'||g.t==='bonus'))out.at=S.since;if(!q?.y)return q&&on&&phones&&x.k!=='eg'?{...out,...gotIt(rid,i,kindOf(q),true)}:out;
  const asking=g.t==='round'||g.t==='bonus',k=kindOf(q),many_=phasesOf(q).length>1,phase=asking?S.phase:many_?'show':'',seenNow=phase||(asking&&k.live&&!on&&S.act.id),p=partOf(q,rid,i,asking&&!on?S.stage:0);
  // v is what is shown of everyone's answers. Without any it is emptied, as every screen has a v of its own
  return{...out,...p,v:null,...(stagesOf(q)>1?{stage:asking&&!on?S.stage:stagesOf(q)}:{}),...(phase?{phase}:{}),...(seenNow?{v:safe(()=>k.gallery?.(byVote(q,rid,i),entriesOf(rid,i),seedOf(rid,i),named().length),undefined)}:{}),
    ...(on?told(q,rid,i,k):{}),...(on&&phones&&x.k!=='eg'?gotIt(rid,i,k):{}),
    ...(k.buzz&&asking&&x.k!=='eg'&&phones?{buzz:{on:!!S.buzz.on,who:S.buzz.who?nameById(S.buzz.who):on?named().find(t=>S.marks[t.id]?.[rid]?.[i]>0)?.n||'':'',...(types_()&&!on?{typed:1,...(S.buzz.who?{type:S.buzz.who}:{}),...(S.buzz.said?{said:S.buzz.said}:{})}:{}),id:S.buzz.id||0,out:[...new Set([...(S.buzz.out||[]),...outs(rid,i)])]}}:{}),
    ...(k.secret&&S.act.id?{act:turned_(q,rid,i,k)}:{}),...(k.race&&asking&&!on&&turns_()&&entriesOf(rid,i).length?{back_:entriesOf(rid,i).sort((a,b)=>a.at-b.at).map(e=>e.n)}:{})};
}
// The answer with how each team did, by the marks as they stand
function told(q,rid,i,k){
  const o=safe(()=>QZ.tell(joined_(q,rid,i),entriesOf(rid,i),votesOf(rid,i)),{});if(!o.r||!phones||k.pointless||k.buzz||rid.startsWith('e-'))return o;
  const out=outs(rid,i),l=named().filter(t=>!out.includes(t.id)&&(gave(t,rid,i)||said(t,'v-'+rid,i)||S.turns[rid]?.[i]===t.id||S.marks[t.id]?.[rid]?.[i]!==undefined)).map(t=>[t.n,markOf(t,rid,i)]);
  if(k.hit&&turns_()){const at_=n=>times[named().find(t=>t.n===n)?.id]?.[rid]?.[i]||0;l.sort((a,b)=>b[1]-a[1]||at_(a[0])-at_(b[0]));o.r.o=1}
  if(o.r.none&&turns_())o.r.none=entriesOf(rid,i).length<2?3:2;if(turns_()&&S.turns[rid]?.[i]&&o.r.n==='')o.r.n=nameById(S.turns[rid][i]);o.r.s=l.filter(x=>x[1]!==null).map(([n,m])=>[n,Math.round(m*1000)/1000]);if(l.every(x=>x[1]!==null))delete o.r.wait;
  const r=R.find(r=>r.id===rid.replace(/^b-/,'')),not=named().filter(t=>!out.includes(t.id)&&!isOwn(t,r)&&!hers(t,rid,i)&&(!hereNow||hereNow.has(t.id))&&!l.some(x=>x[0]===t.n)).length;if(not)o.r.quiet=not;return o;
}
// How many teams got it, of all that are playing, and the quickest of them, once nothing is left to check. who: the names of those who did, the quickest first and those without a time after them as the teams stand, while six teams or fewer are playing, and in no quiz that keeps its scores a secret or has none
// plain: an ordinary question, typed or with choices. Where those scores are a secret it says nothing at all, and with more than six teams only how many
function gotIt(rid,i,k,plain){
  const open_=z.scores!=='end'&&z.scores!=='never';if(plain&&!open_)return{};
  if(k.pointless||k.secret||k.buzz||k.even&&turns_()||phasesOf(QS(rid)[i]).length>1)return{};
  const r=R.find(r=>r.id===rid.replace(/^b-/,'')),out=outs(rid,i),here_=t=>!hereNow||hereNow.has(t.id),l=named().filter(t=>!hers(t,rid,i)&&(said(t,rid,i)||!out.includes(t.id)&&!isOwn(t,r)&&here_(t))).map(t=>({n:t.n,said:!!said(t,rid,i),m:markOf(t,rid,i),ms:times[t.id]?.[rid]?.[i]||0})),yes=l.filter(e=>e.m>=1);
  if(!l.some(e=>e.said)||l.some(e=>e.m===null||e.m>0&&e.m<1)||k.counts)return{};const timed=yes.filter(e=>e.ms>0).sort((a,b)=>a.ms-b.ms),f=timed[0],few=named().filter(t=>said(t,rid,i)||here_(t)).length<=6;
  return{got:{n:yes.length,of:l.length,...(yes.length&&few&&open_?{who:[...timed,...yes.filter(e=>!(e.ms>0))].map(e=>e.n)}:{}),...(f&&yes.length>1&&(few||!plain)?{first:f.n,ms:f.ms}:{})}};
}
// Whether the players' screens have one for messages
const notes_=unseen||safe(()=>!!QZ.render({k:'note',theme:WEAR,p:'a',h:'b'},CODE).h,false);
// A round's rules in a few words, for the screen with its name on
function rulesOf(r,players){
  const u=r.rules||{},l=[],pts=+u.pts||1;
  if(u.stake)l.push('Choose 1, 2 or 3 before each question. A wrong 2 costs 1 and a wrong 3 costs 2');
  else if(pts!==1&&r.q.every(q=>worth(q)===1))l.push(`${pts} points for each question`);else if(pts!==1)l.push(`Points are worth ${pts} times as much`);
  if(+u.secs)l.push(`${+u.secs} seconds for each question`);
  if(u.speed)l.push('Quicker answers earn more');
  if(+u.minus&&!u.stake)l.push(`A wrong answer loses ${Math.abs(u.minus)} ${Math.abs(u.minus)===1?'point':'points'}`);
  if(u.out)l.push('A wrong answer knocks you out of the round');
  if(u.top)l.push(u.top>0?`Only the top ${inWords(+u.top)} play, and this round decides their places`:'Only some play, and this round decides their places');
  if(u.exact)l.push('Spelling and accents count');if(u.again&&!r.spot)l.push('The ones people miss are asked again at the end');
  if(r.q.some(q=>kindOf(q).buzz))l.push('First to buzz gets to answer');
  return l;
}

// ---- How it works: a screen before a round that plays in a way nobody has met yet, and before a kind of question that needs explaining
const howsOn=()=>S.hows?S.hows==='on':z.how===true;
// Whether a step is where players first need to know how the round works
const howAt=(r,x)=>['eg','q','stake','all'].includes(x.k)||(x.k==='title'&&!solo(r)&&!QZ.staysOpen(r,z));
// What that screen says at a step, or null when there is nothing new. any: even when it has been seen
function howFor(g,x,any){
  const r=R[g.r];if(!r||r.hid||!x||!['round','bonus'].includes(g.t)||!any&&(!howsOn()||g.t!=='round'||!howAt(r,x)))return null;
  const st=steps(g),q=g.t==='bonus'?r.bonus:x.k==='eg'?r.eg[x.i]:r.q[x.i||0],first=st.indexOf(st.find(y=>howAt(r,y))),here_=st.findIndex(y=>y.k===x.k&&y.i===x.i),kinds=[...new Map(r.q.map(q=>[QZ.how.kindId(q),q])).values()],typed=types_(),l=QZ.howRound(r,z,{typed}),o={paper:z.answers==='paper',aloud:z.answers==='aloud',alone:alone_,typed};
  const pack=(h,l,qs,keys)=>({h,l,keys,how:{y:qs.map(q=>({y:QZ.how.kindId(q),s:typed&&kindOf(q).buzz?{...QZ.how.setting(q),typed}:QZ.how.setting(q)})),...(o.paper?{paper:true}:{}),...(o.aloud?{aloud:true}:{})}}),start=g.t==='round'&&(here_<=first||kinds.length<2);
  const keys=[QZ.how.mark(l),...kinds.map(QZ.how.kindId).filter((k,i)=>!i||!QZ.how.new(kinds[i]))],id=q&&QZ.how.kindId(q);
  if(start)return any||keys.some(k=>!S.met[k])?pack(rname(r),l,kinds.slice(0,3),keys):null;
  if(any||(QZ.how.new(q)&&!S.met[id])){const t=QZ.how(q,o),k=QZ.kindOf(q);return pack(k.name||rname(r),[t.do,t.tip].filter(Boolean),[q],[id])}
  return null;
}
// Puts it up when a step is new. It counts as seen from then on
function explain(){const [g,x]=here(),h=x.k==='how'?null:howFor(g,x);if(h){S.how='on';for(const k of h.keys)S.met[k]=1;if(h.h===rname(R[g.r]))S.met['r/'+R[g.r].id]=1}}
// ---- Going back to an earlier question, and the last chance before answers. Neither moves the quiz or changes a mark
const againR=()=>R.find(r=>r.id===S.again.id.replace(/^b-/,'')),againQ=()=>{const r=againR();return r&&!r.hid?S.again.id[1]==='-'?r.bonus:r.q[S.again.q]:null};
function againFrame(){
  const r=againR(),id=S.again.id,b=id[1]==='-',i=S.again.q,q=againQ(),m=media(q),k=kindOf(q),odd=k.buzz||k.secret||phasesOf(q).length>1;
  return{k:'q',c:hue(r),top:b?`Bonus question ${no(R.indexOf(r))} again`:`${no(R.indexOf(r))}. ${rname(r)}: question ${i+1} again`,rid:id,i,eg:b?'Bonus question again':`Question ${i+1} again`,t:q.t||(!b&&r.ask)||'',...withO(q),...(odd?{}:partOf(q,id,i)),...(m?{m:(({fx,...x})=>m.k==='pic'?x:{...x,...(fx?{fx}:{})})(slim(m))}:{}),...(isClip(m)&&S.again.play?{clip:{m:slim(m),play:Math.abs(S.again.play)}}:{})};
}
// A countdown that is running waits until the quiz comes back
function putAgain(id,q){if(!mine())return;const left_=S.again.id?S.again.left:S.tend?Math.max(0,S.tend-tnow()):0,len=S.again.id?S.again.len:S.tlen;if(clipAt>0)clipAt=-clipAt;S.tend=S.tlen=0;S.again={id,q,left:left_,len,play:0};draw()}
function unask(){const a=S.again;S.again={};if(a.left>0){S.tend=tnow()+a.left;S.tlen=a.len}draw()}
// Rounds that stayed open and whose answers come next. every: those of an older quiz as well
function lastIds(every){
  const l=[],fit=i=>{const r=R[i],k=held(r.id);return!!S.reach[r.id]&&!S.shut[r.id]&&k!==0&&S.p>=at('round',i)&&(k===1||ends(r)&&(every||r.open==='end'))};
  for(let p=after_(S.p);P[p]?.t==='answers'&&fit(P[p].r);p++)l.push(R[P[p].r].id);return l;
}
function lastChance(){const ids=lastIds(true);if(!ids.length)return;clear();S.last={ids};if(S.auto.on){S.tlen=60;S.tend=tnow()+60000}countBlanks();draw()}
const lastRounds=()=>(S.last.ids||[]).map(id=>R.find(r=>r.id===id)).filter(Boolean);
function lastFrame(){const l=lastRounds();return{k:'title',c:[T.acc,T.on],p:'Answers are next',h:S.last.shut?'Time’s up':'Last chance',art:15,last:S.last.shut?2:1,rules:l.map(r=>`${rname(r)}: ${inWords(S.reach[r.id])} ${S.reach[r.id]===1?'question':'questions'}`),...(S.tend?{timer:{end:S.tend,len:S.tlen}}:{})}}
// How many questions each team has left blank in a round. The service counts those of a round this page can't see
let tallied={};const countBlanks=()=>{if(many&&!trial)tell({still:true})},forHand=q=>{const k=kindOf(q);return!q?.y||!!(k.input||k.photo)&&!k.buzz};
const blank=(id,i)=>{const r=R.find(r=>r.id===id.replace(/^b-/,''));return r?.hid||!forHand(QS(id)[i])?0:named().filter(t=>!isOwn(t,r||{})&&!in_(t,id,i)&&!hers(t,id,i)).length};
function blanks(id,n){const r=R.find(r=>r.id===id.replace(/^b-/,''));if(r.hid&&!tallied[id])return null;return named().filter(t=>!isOwn(t,r)).map(t=>({id:t.id,name:t.n,n:r.hid?Math.max(0,n-(tallied[id][t.id]||0)):QS(id).slice(0,n).filter((q,i)=>forHand(q)&&!in_(t,id,i)&&!hers(t,id,i)).length}))}
// Keeps a round open, opens it again, or closes it before its answers
function keepOpen(id,v){S.keep[id]=v;if(!v&&S.last.ids)S.last.ids=S.last.ids.filter(x=>x!==id);if(S.last.ids&&!S.last.ids.length)S.last={};if(v)countBlanks();draw();$('heard').textContent=v?'Open':'Closed'}
const lastNotes=()=>sec('Read this out',S.last.shut?'<p class="ask">Time’s up</p><p>Answers can’t be changed now. Go on to give them.</p>':`<p class="ask">Last chance</p><p>Anything you left blank or wanted to come back to, finish it now.</p>`,'say')+lastRounds().map(r=>{const l=blanks(r.id,S.reach[r.id]);return sec(esc(rname(r)),!l?'<p>Its quizmaster is running it.</p>':l.length?`<ul class="so-t">${l.map(t=>`<li class="${t.n?'':'in'}">${t.n?'':'<i aria-hidden="true">✓</i>'}${esc(t.name)} <small>${t.n?`${t.n} to finish`:'finished'}</small></li>`).join('')}</ul>`:`<p>${phones?`No ${TMS} yet.`:'Everyone is writing on paper.'}</p>`)}).join('');
const againNotes=()=>{const r=againR(),id=S.again.id,q=againQ();return ask(id[1]==='-'?'Bonus question, again':`Question ${S.again.q+1} of ${rname(r)}, again`,q,r,false)+(phones?sec('Who left it blank',(l=>l.length?`<ul class="so-t">${l.map(t=>`<li>${esc(t.n)}</li>`).join('')}</ul>`:'<p>Nobody.</p>')(named().filter(t=>!isOwn(t,r)&&!hers(t,id,S.again.q)&&!said(t,id,S.again.q)))+(opened().some(o=>o.id===id&&S.again.q<o.k&&(o.only===undefined||o.only===S.again.q))?'':'<p>This round is closed, so nobody can change an answer.</p>')):'')};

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
// A mark is the quizmaster's, or a match with the answer, or nought for a blank or another choice. Anything else waits to be checked, in a quiz that runs itself only when it is something like the answer
function markOf(t,rid,q){
  if(hers(t,rid,q))return 0;
  const m=S.marks[t.id]?.[rid]?.[q];if(m!==undefined)return m;
  const x=QS(rid)[q];if(x?.y)return kindMark(t,rid,q,x);const s=said(t,rid,q);if(!s)return 0;
  const a=QZ.typed.right(x),c=x&&picked(x,s);
  if(c)return c.trim()===a.trim()?1:0;
  if(s.toLowerCase()===a.trim().toLowerCase())return 1;
  const u=R.find(r=>r.id===rid)?.rules,self=!!S.auto.on&&!older(),k=`${self?1:0}${rid}/${q}/${s}`;if(!fits.has(k))fits.set(k,QZ.typed.typed(u,s,a,x?.t)?1:u?.exact||!older()&&otherNumber(s,a,x?.t)||self&&a&&!QZ.typed.perhaps(s,a)&&!QZ.typed.close(s,a)&&!QZ.typed.kin(s,a)?0:null);return fits.get(k);
}
// What each thing typed was worth, until the quiz is changed
const fits=new Map();
// Whether what was typed is one number where the answer is another. Any other words in it have to be in the answer or the question
function otherNumber(s,a,t){
  const n=x=>QZ.typed.number(x),one=x=>(x.match(/\d[\d.,]*/g)||[]).length<2&&!/\d\s*[-–:\/]\s*\d|\/|\b(or|to|and)\b/i.test(x),words=x=>QZ.typed.plain(x).split(' ').filter(w=>w&&Number.isNaN(n(w)));
  if(!one(s)||!one(a)||Number.isNaN(n(s))||Number.isNaN(n(a))||n(s)===n(a))return false;
  const had=new Set([...words(a),...words(t||''),'about','around','exactly']);return words(s).every(w=>had.has(w));
}
// In a quiz that runs itself, an answer nobody has marked by the time the quiz has gone on earns the fairest guess, until the quizmaster marks it: right when it says enough to be the answer, half when it is close to it, and otherwise nothing. What only a person can judge counts as right
const guessed=(rid,i)=>{const [g,x]=here();return!!S.auto.on&&z.scores!=='never'&&!(ridOf(g)===rid&&(x.k==='list'?i===shown-1:(x.i||0)===i&&(shown||g.t==='round'||g.t==='bonus')))};
function guess(t,rid,q){const x=QS(rid)[q],s=said(t,rid,q),a=QZ.typed.right(x);if(!s)return 0;if(x?.y&&!wordsOf(x,rid,q,s)||!a)return 1;const w=x?.y?bareOf(x,rid,q,s):s;return(QZ.typed.enough(w,a)||QZ.typed.sense(w,a)||QZ.typed.whole(w,a)?1:QZ.typed.close(w,a)||QZ.typed.kin(w,a)?.5:0)*shareOf(x,s)}
const marked1=(t,rid,i)=>{const m=markOf(t,rid,i);return m===null&&guessed(rid,i)?guess(t,rid,i):m};
// The answers to a question of everybody who plays its round, without any the quizmaster has taken off the screen. all: with those as well
const named=()=>S.teams.filter(t=>t.n.trim()),nameById=id=>S.teams.find(t=>t.id===id)?.n||'';
// The words of a kind that is a list to get through, and what the team that is up has got: its own presses, then the quizmaster's
const listOf=q=>{if(!q?.y||!kindOf(q).secret)return null;const l=safe(()=>QZ.tell(q,[],[]).r?.l,null);return Array.isArray(l)&&l.length&&l.every(w=>Array.isArray(w)&&typeof w[0]==='string')?l.map(w=>w[0]):null};
const gave=(t,rid,q)=>{const v=said(t,rid,q),o=S.words[rid]?.[q];if(!o||S.turns[rid]?.[q]!==t.id)return v;if(o.fix!==undefined){const k=kindOf(QS(rid)[q]);return v&&k.lacks?.(v)?k.fix(v,o.fix):v}const l=v.replace(/^▸+/,'');return'▸'+(listOf(QS(rid)[q])||[]).map((_,i)=>i in o?o[i]?'y':'n':l[i]||'-').join('')};
// What a team sent while it was up, before the turn went to another, isn't an answer
const former=(t,rid,q)=>said(t,rid,q)[0]==='▸'&&!!S.turns[rid]?.[q]&&S.turns[rid][q]!==t.id;
const entriesOf=(rid,q,all)=>named().filter(t=>gave(t,rid,q)&&(!S.only[rid]?.length||S.only[rid].includes(t.id))&&!former(t,rid,q)&&!hers(t,rid,q)&&(all||!S.off[rid]?.[q]?.[t.id])).map(t=>({id:t.id,v:gave(t,rid,q),at:times[t.id]?.[rid]?.[q]||0,n:t.n,...(S.off[rid]?.[q]?.[t.id]?{off:true}:{})}));
const votesOf=(rid,q)=>named().map(t=>({id:t.id,v:said(t,'v-'+rid,q),n:t.n})).filter(e=>e.v);
// A team that has nothing to choose, as it knew the answer
const idle=(t,rid,i)=>{const q=QS(rid)[i],k=q?.y&&kindOf(q);return!!k?.sits&&safe(()=>k.sits(q,said(t,rid,i)),false)};
// Whether a team's vote is for something that is still on the screen
const cast=(t,rid,i)=>{if(idle(t,rid,i))return true;const v=said(t,'v-'+rid,i);if(!v||!Object.keys(S.off[rid]?.[i]||{}).length)return!!v;const l=safe(()=>kindOf(QS(rid)[i]).gallery(byVote(QS(rid)[i],rid,i),entriesOf(rid,i),seedOf(rid,i)).l,null);return!Array.isArray(l)||l.some(o=>o.k===QZ.duel.marked(v).k)};
// Marks a kind gives its own answers, worked out once until something changes
let worked={};const stale=()=>{worked={}};
// The question with the pairs of answers that a quizmaster has counted as one
const joined_=(q,rid,i)=>q?.y==='free'?byVote(q,rid,i):S.same[rid]?.[i]?.length?{...q,x:{...q.x,same:S.same[rid][i]}}:q;
const marksOf=(rid,i,q)=>worked[rid+'/'+i]||=safe(()=>QZ.marks(joined_(q,rid,i),entriesOf(rid,i),votesOf(rid,i)),null)||Object.fromEntries(entriesOf(rid,i).map(e=>[e.id,null]));
// What was typed, without what a kind keeps beside it, such as the clue it was typed at
const bareOf=(q,rid,i,s)=>{const k=kindOf(q);return k.typed?safe(()=>k.typed(s),s):wordsOf(q,rid,i,s)};
// In a quiz that runs itself, an answer that is nothing like the right one is wrong without being looked at, in kinds where any other words are for a person to judge
function unlikely(q,s){const a=QZ.typed.right(q),k=kindOf(q);if(!k.typed||!S.auto.on||older()||!a||!s)return false;const w=safe(()=>k.typed(s),s),T=QZ.typed;return!!w&&!T.perhaps(w,a)&&!T.close(w,a)&&!T.kin(w,a)}
function kindMark(t,rid,i,q){
  const k=kindOf(q),turn_=S.turns[rid]?.[i];if(k.buzz||(k.secret&&!k.input))return 0;
  const own=marksOf(rid,i,q)[t.id];
  // The team that acted earns the best of what the others earned, unless its kind says
  if(turn_===t.id&&own===undefined)return Math.max(0,...named().filter(o=>o.id!==t.id).map(o=>markOf(o,rid,i)||0));
  // Where votes decide and none came in, in a quiz that runs itself, everyone who sent something scores
  const m=own===null&&turns_()&&k.voted?.(q)?1:own;return m===undefined?0:m===null||Number.isNaN(+m)?unlikely(q,said(t,rid,i))?0:null:+m;
}
// Teams that aren't playing a round, and those knocked out of it before a question: the first wrong answer does it, unless it would be the end of everyone
function outs(rid,upto){
  const r=R.find(r=>r.id===rid),p=S.only[rid]?.length?S.teams.filter(t=>!S.only[rid].includes(t.id)).map(t=>t.id):[];if(!r?.rules?.out||r.hid)return p;const out=new Set(p);
  for(let i=0;i<upto;i++){if(!S.fin[rid]?.[i]||S.drop[rid]?.[i])continue;const still=named().filter(t=>!out.has(t.id)&&!isOwn(t,r)&&!hers(t,rid,i)),gone=still.filter(t=>markOf(t,rid,i)===0);if(gone.length<still.length)for(const t of gone)out.add(t.id)}
  return[...out];
}
// Whether quizmasters sit out their own rounds: only where there are several, and not while the quiz runs itself
const sits=()=>many&&!S.auto?.on;
const isOwn=(t,r)=>sits()&&[r.was,r.by||'main'].some(x=>x&&S.mt[x]===t.id);
// The team that whoever made the quiz plays in. A ready-made question (pack) is theirs to answer, unless they opened its answer while it was covered (open). With z.wrote 'skip' a question they wrote, or whose answer they opened, isn't theirs to score while anybody else plays: nobody waits for them, and it is worth to them what the others got on average. With 'fun' the whole team is outside the table
let maker_='';
// A question that its writer knows no more of than anybody else, such as Draw a horse, is theirs like any other. S.even has the ones that were closed since that has been so
const wrote=(rid,i)=>{const r=R.find(r=>r.id===rid.replace(/^b-/,'')),q=QS(rid)[i];return!!q&&!(q.y&&kindOf(q).even&&(S.even[rid]?.[i]||!S.fin[rid]?.[i]))&&(q.pack?!!q.open:!q.shut)&&!r?.hid&&(r?.by||'main')==='main'};
const hers=(t,rid,i)=>z.wrote==='skip'&&!!maker_&&t.id===maker_&&phones&&wrote(rid,i)&&named().length>1;
const forFun=t=>z.wrote==='fun'&&!!maker_&&t.id===maker_&&named().length>1;
// For players' pages: which of the questions so far are hers, for her own team's and for the answers
function hers_(){
  const t=maker_&&named().find(t=>t.id===maker_);if(!t||z.wrote!=='skip')return{};const l={};
  for(const [k,r] of R.entries())for(const [rid,n] of [[r.id,Math.max(S.reach[r.id]||0,P[S.p]?.r===k?S.i+1:0)],...(r.bonus?[['b-'+r.id,1]]:[])]){const q=QS(rid).slice(0,n).map((_,i)=>i).filter(i=>hers(t,rid,i));if(q.length)l[rid]=q}
  return Object.keys(l).length?{hers:{t:t.id,n:t.n,l}}:{};
}
// Points for one question, after the rules of its round
function pay(t,rid,i,q,out){
  if(S.drop[rid]?.[i])return 0;
  const m=marked1(t,rid,i),r=R.find(r=>r.id===rid);if(!q.y&&!r?.rules)return(m||0)*worth(q);if(out?.includes(t.id))return 0;
  return QZ.points(r||{},q,m,{at:times[t.id]?.[rid]?.[i]||0,len:kindOf(q).hit&&S.auto.on?turnFor(q,r):(+q.secs||+r?.rules?.secs||20)*1000,stake:Math.max(1,Math.min(3,+said(t,'s-'+rid,i)||1)),said:!!said(t,rid,i)&&!(kindOf(q).hit&&S.auto.on)||(kindOf(q).buzz&&S.marks[t.id]?.[rid]?.[i]===0)});
}
// What a team said, or its guess during the vote for a kind that takes one
const reply=(t,rid,i)=>said(t,rid,i)||(kindOf(QS(rid)[i]).guesses?said(t,'v-'+rid,i):'');
const answered=rid=>S.teams.filter(t=>t.n.trim()&&answers[t.id]);
const unchecked=rid=>z.scores==='never'?0:QS(rid).reduce((n,_,q)=>S.drop[rid]?.[q]?n:n+answered(rid).filter(t=>markOf(t,rid,q)===null).length,0);
let undos=[],reading=-1,marksNext=false;
// A team's answer as it can be read: in words, or as a picture
const inside_=(q,rid,i,v)=>{if(!q?.y)return esc(picked(q,v)||v);const k=kindOf(q),d=partOf(q,rid,i).d;return safe(()=>k.seen?(h=>/<(svg|img|canvas)\b/.test(h)?`<span class="r-seen">${h}</span>`:h)(k.seen(d,v.replace(/^▸+/,''),{small:true,code:CODE,phase:'ask',teams:named().map(t=>({id:t.id,n:t.n}))})):esc(k.text?k.text(d,v):v),esc(v))};
const wordsOf=(q,rid,i,v)=>{if(!q?.y)return v;const k=kindOf(q);return safe(()=>k.seen?'':String(k.text?k.text(partOf(q,rid,i).d,v):v),v)};
// What a right answer is worth when it is marked by hand: less for some kinds, the later it came
const shareOf=(q,v)=>{const w=q?.y&&v?safe(()=>kindOf(q).worth?.(q,v),1):1;return w>0?w:1};
const MARKS=[[1,'✓','Right'],[.5,'½','Half right'],[0,'✗','Wrong']];
// Teams that gave the same answer are marked together
function marking(rid,one,page){
  if(!phones||(one!==undefined&&S.drop[rid]?.[one])||(z.scores==='never'&&!R.find(r=>r.id===rid)?.rules?.again)||(one!==undefined&&(kindOf(QS(rid)[one]).pointless||listOf(QS(rid)[one]))))return'';
  const byHand=one!==undefined&&QS(rid)[one]?.y&&(k=>k.buzz||(k.secret&&!k.input))(kindOf(QS(rid)[one])),tried=byHand&&only?named().filter(t=>S.marks[t.id]?.[rid]?.[one]!==undefined):[],l=(tried.length?tried:byHand?named():answered(rid)).filter(t=>!S.only[rid]?.length||S.only[rid].includes(t.id));if(!l.length)return'<section><h2>Marking</h2><p>No teams have answered on a phone.</p></section>';
  const left=one===undefined?unchecked(rid):l.filter(t=>markOf(t,rid,one)===null).length,more=one===undefined?0:unchecked(rid)-left;
  // With the answers covered, marks stay out of sight until the answer is showing, as a tick gives it away
  const g=here()[0],showing=i=>!cover||page||(g.t==='reveal'?shown:(g.t==='answers'||g.t==='round')&&here()[1].k==='q'?shown&&i===here()[1].i:here()[1].k==='list'&&i<shown);
  if(cover&&!QS(rid).some((_,i)=>(one===undefined||i===one)&&showing(i)))return`<section class="marking"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:'All marked'}</h2><p>The marks are covered until the answer is showing.</p></section>`;
  const h=QS(rid).map((q,i)=>{
    if((one!==undefined&&i!==one)||!showing(i))return'';
    // Rows that have been drawn keep their place and their teams until the marker goes on, and new ones come after them
    const groups=new Map(),at_=`${rid}/${i}${one===undefined?'/l':''}`,had=laid[at_],placed=t=>{const k=had?had.findIndex(g=>g.includes(t.id)):-1;return k<0?1e3:k};
    for(const t of l){const s=reply(t,rid,i),k=placed(t)+'/'+markOf(t,rid,i)+'/'+(only&&!byHand&&!(q.y&&s&&!wordsOf(q,rid,i,s))?(s?norm(picked(q,s)||wordsOf(q,rid,i,s))||s.toLowerCase():''):t.id);(groups.get(k)||groups.set(k,[]).get(k)).push(t)}
    const rows=[...groups.values()].map(g=>{const m=g.map(t=>markOf(t,rid,i));return{g,m:m.includes(null)?null:m.every(x=>x===m[0])?m[0]:undefined,k:placed(g[0])}}).filter(x=>!only||one!==undefined||x.m===null||x.k<1e3);
    if(!rows.length)return'';
    if(had)rows.sort((a,b)=>a.k-b.k);else if(one!==undefined)rows.sort((a,b)=>(b.m===null)-(a.m===null));laid[at_]=rows.map(x=>x.g.map(t=>t.id));
    return `<div class="mk">${one===undefined?`<h3>${i+1}. ${page?`${text(q,R.find(r=>r.id===rid.replace(/^b-/,'')))} `:''}<b class="a">${esc(q.a)}</b></h3>`:''}${rows.map(({g,m})=>{const s=reply(g[0],rid,i),share=shareOf(q,s),who=g.map(t=>esc(t.n)).join(', '),part=q.y&&typeof m==='number'&&![0,.5,1].includes(m)?` <em>${tidy(m*worth(q))} ${tidy(m*worth(q))===1?'point':'points'}</em>`:'';return `<div class="${m===null?'chk':''}" data-high="${at_}/${esc(g[0].id)}"><p><b>${byHand?who:s?inside_(q,rid,i,s):'No answer'}</b><span>${byHand?S.turns[rid]?.[i]===g[0].id?'Their turn':'':who}${part}</span></p><p class="ticks">${MARKS.map(([v,c,w])=>`<button data-mk="${v*share}" data-t="${esc(g.map(t=>t.id).join(' '))}" data-r="${rid}" data-q="${i}" aria-label="${w}: ${s?esc(wordsOf(q,rid,i,s)||'picture'):'no answer'}, ${who}" aria-pressed="${m===v*share}">${c}</button>`).join('')}</p></div>`}).join('')}</div>`;
  }).join('');
  const place=`${rid}/${one??''}`,rest=laid['rest/'+place]||=left>1&&!byHand;
  return `<section class="marking"><div class="mh" data-high="mh/${place}"><h2>${left?`${left} ${left===1?'answer':'answers'} to mark`:byHand&&!l.some(t=>S.marks[t.id]?.[rid]?.[one]>0)?'Nobody got it':'All marked'}${more?` here, ${more} on other questions`:''}</h2>${rest?`<button data-rest ${left>1?'':'disabled class="gone"'}>The rest are wrong</button>`:''}</div>${h||`<p>${cover&&left?'The marks are covered until the answer is showing.':`Answers that match yours are ticked already${older()?'':', and wrong numbers are crossed'}.`}</p>`}<div class="acts" data-high="ma/${place}">${more&&!page?'<button data-marks>Mark the others</button>':''}${byHand&&!tried.length&&only?'':`<button id="only">${byHand?only?`Show every ${TM}`:`Show only the ${TMS} that buzzed`:only?`Show every ${TM}’s answer`:'Show the same answers together'}</button>`}${page&&page!==rid?'':`<button id="unmark" ${undos.length?'':'disabled'} aria-label="${undos.length?`Undo: ${esc(undos.at(-1).n||'no answer')}`:'Undo'}">Undo</button>`}</div></section>`;
}
// Rounds of this quizmaster's whose answers have been given and still need marks, and the page for marking them. It changes nothing on players' screens
const marked_=()=>R.flatMap((r,i)=>r.hid?[]:[[r.id,given(i),i],...(r.bonus?[['b-'+r.id,at('reveal',i),i]]:[])]).filter(([,a])=>a>=0&&S.p>=a),owing=()=>phones?marked_().filter(([id])=>unchecked(id)):[];
// all: every answer given so far, the newest round first, to change a mark that has been argued about
let paged=[],remark=false;
function markOpen(all){remark=all===true;for(const r of R)if(S.reach[r.id]||S.pts[r.id])makeSure(r.id);only=!remark;paged=(remark?marked_():owing()).map(x=>x[0]);laid={};high={};undos=[];$('marks').querySelector('h1').textContent=remark?'Change a mark':'Answers to mark';$('marks').querySelector('header+p').textContent=remark?'A team hears about it as soon as you press. Nothing else on players’ screens changes.':'Players’ screens don’t change while you mark.';$('marks').hidden=false;markPage();$('k-back').focus()}
function markPage(){
  if($('marks').hidden)return;for(const [id] of owing())if(!paged.includes(id))paged.push(id);const l=marked_().filter(([id])=>paged.includes(id));if(remark)l.sort((a,b)=>b[1]-a[1]);$('k-undo').disabled=!undos.length;
  fill('klist',l.length?l.map(([id,,i])=>`<div><h2>${esc(id[1]==='-'?`Bonus question ${no(i)}`:`${no(i)}. ${rname(R[i])}`)}</h2>${marking(id,undefined,true)}</div>`).join(''):'<p>Nothing to mark.</p>');level();
}
// Nothing gets shorter while the quizmaster stays at a step, so what is under a finger stays there
function level(){for(const e of document.querySelectorAll('#priv [data-high],#klist [data-high],#who [data-high]')){const k=e.dataset.high,n=Math.max(high[k]||0,e.offsetHeight);if(n>e.offsetHeight||!high[k]){high[k]=n;e.style.minHeight=n+'px'}}}
addEventListener('resize',()=>{high={};document.querySelectorAll('[data-high]').forEach(e=>{e.style.minHeight=''})});
// How many answers each of the other quizmasters still has to mark. Their players' pages say so
function owes(){const o={};if(phones&&many)for(const g of P.slice(0,S.p+1)){const r=R[g.r],by=r?.by||'main';if(!r||by===turn()||!['answers','reveal','round'].includes(g.t)||(g.t==='round'&&!(given(g.r)===at('round',g.r))))continue;const n=S.left[(g.t==='reveal'?'b-':'')+r.id];if(n>0)o[by]=(o[by]||0)+n}return Object.keys(o).length?{marks:o}:{}}
// Teams filling in as they answer. q: one question, or every question of the round
function who(g,x){
  if((many&&!mine())||hand||S.again.id||S.last.ids)return'';
  let l=S.teams.filter(t=>t.n.trim());const chips=(l,f)=>`<ul>${l.map(f).join('')}</ul>`;
  if(phones&&mixed&&!l.length&&g.t==='hold')return trial?'':`<section><h2>${players===1?'1 player screen':`${players} player screens`}</h2><p>Mix the teams once everyone is here.</p></section>`;
  if(S.brk||!g.part)return phones?`<section><h2>${l.length===1?`1 ${TM}`:`${l.length} ${TMS}`}</h2>${l.length?chips(l,t=>`<li>${esc(t.n)}</li>`)+twins(l):`<p>${alone_||mixed?'Nobody has':'No teams have'} joined yet.</p>`}</section>`:'';
  if(!phones||x.k==='eg'||!['round','bonus'].includes(g.t))return'';
  const r=R[g.r],rid=g.t==='bonus'?'b-'+r.id:r.id,one=g.t==='bonus'?0:x.k==='q'||x.k==='stake'?x.i:-1,n=QS(rid).length;
  if(z.joker&&(x.k==='ready'||x.k==='title')){const j=l.filter(t=>jokerOf(t)===r.id);if(j.length)return`<section><h2>${j.length===1?'Joker':'Jokers'} on this round</h2>${chips(j,t=>`<li class="in">${esc(t.n)}</li>`)}</section>`}
  if(x.k==='ready'||x.k==='how'||(x.k==='title'&&(solo(r)||ends(r))))return'';
  const Q=QS(rid)[one],kq=kindOf(Q);if(kq.buzz||(kq.secret&&(!kq.input||(S.phase!=='vote'&&!l.some(t=>t.id!==S.act.id&&said(t,rid,one))))))return'';
  const voting=S.phase==='vote'&&!shown,staking=x.k==='stake',out=one>=0?outs(rid,one):[];
  if(one>=0&&!voting&&!staking&&finished(rid,one)){const gone_=shown?outs(rid,one+1):out;return gone_.length?`<section><h2>${S.only[rid]?.length?'Watching this one':'Out of the round'}</h2>${chips(l.filter(t=>gone_.includes(t.id)),t=>`<li>${esc(t.n)}</li>`)}</section>`:''}
  if(held(rid)===0&&!S.shut[rid])return'<section><h2>Answering is closed</h2><p>You closed this round.</p></section>';
  if(S.shut[rid])return `<section><h2>Answering is closed</h2><p>${S.shut[rid]===1?'The answers have been given.':'You went on to the answers.'}</p><div class="acts"><button data-reopen="${rid}">Let ${TMS} answer again</button></div></section>`;
  if(!l.length)return`<section><h2>Answers</h2><p>${alone_?'Nobody has':'No teams have'} joined yet.</p></section>`;
  const own=t=>sits()&&S.mt[role]===t.id,from=(voting?'v-':staking?'s-':'')+rid,verb=voting?'voted':staking?'chosen':'answered',done=t=>one>=0?+(voting?cast(t,rid,one)&&!writes(t,from,one):in_(t,from,one)):QS(rid).filter((_,q)=>in_(t,rid,q)).length,need=one>=0?1:n;
  l=l.filter(t=>!out.includes(t.id)&&S.turns[rid]?.[one]!==t.id);const count=l.filter(t=>!own(t)||done(t)),inn=count.filter(t=>done(t)>=need).length,all=!!count.length&&inn===count.length;
  const h=all?(one>=0?`Everyone has ${verb}`:'Everyone has finished'):`${inn} of ${count.length} ${one>=0?`have ${verb}`:'have finished'}`;
  if(all&&heardAll!==from+one){heardAll=from+one;$('heard').textContent=h}else if(!all&&heardAll===from+one)heardAll='';
  return `<section class="${all?'all':''}"><h2>${h}</h2>${chips(l,t=>{const d=done(t),f=d>=need;return `<li class="${f?'in':''}">${f?'<i>✓</i>':''}${esc(t.n)}${one<0&&!f&&d?` <small>${d} of ${n}</small>`:one>=0&&!f&&stands(t,from,one,2*l.filter(t=>done(t)>=need).length>=l.length)?` <small>${stands(t,from,one,true)}</small>`:own(t)&&!d?` <small>${alone_?'you':'your team'}</small>`:''}<span class="sr">${f?', answered':', not yet'}</span></li>`})}</section>`;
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
// Where the scores at the end are: the winners' show, or the last leaderboard
const last_=()=>{const i=P.findIndex(g=>g.t==='win');return i>=0?i:P.map(g=>g.t).lastIndexOf('scores')};
function places(){
  $('g-all').hidden=S.p===0;$('g-end').hidden=last_()<=S.p;$('g-again').hidden=!boss||trial;
  const label=x=>x.k==='stake'?`Stakes ${x.i+1}`:x.k==='ready'?'Before it starts':x.k==='title'?'Title':x.k==='q'?x.i+1:x.k==='eg'?`Example ${x.i+1}`:x.k==='all'?'All':'Answers list';
  $('goto').hidden=false;
  $('glist').innerHTML=[...new Set(P.map(g=>g.part))].map(n=>`<section><h2>${partName(z,P,n)}</h2>${P.map((g,i)=>{
    if(g.part!==n||spent(g))return'';const st=steps(g),off=may(i)?'':'disabled',w=many&&g.r!==undefined?`<small>${esc(Called(whose(z,g)))}</small>`:'';
    return `<div class="row ${i<S.p?'done':''}"><button data-p="${i}" data-i="0" ${off} class="${i===S.p?'on':''}" ${i===S.p?'aria-current="step"':''}>${esc(name(g))}${w}${i===S.p?'<em>You’re here</em>':''}</button>${!off&&st.length>1?st.map((x,j)=>j&&x.k!=='stake'?`<button data-p="${i}" data-i="${j}" aria-label="${esc(name(g))}, ${x.k==='q'?'question ':''}${label(x)}" class="${i===S.p&&j===S.i?'on':''}">${label(x)}</button>`:'').join(''):''}</div>`;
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
// Other ways of giving the answer that count
const or_=q=>q.or?`<small>Also right: ${esc(q.or.split(' / ').join(', '))}</small>`:'';
// One question to read out, with its answer underneath
const ask=(h,q,r,on,more='')=>sec(h,`<p class="ask ${size(text(q,r))}">${text(q,r)}</p>${picks(q)}<div class="key ${on?'on':''}"><span>${loose(q)?'How it’s scored':on?'Answer, showing to players':'Answer, only you can see this'}</span><p class="a"><b>${letter(q)}${esc(q.a)||'–'}</b>${or_(q)}${q.n?`<small>${esc(q.n)}</small>`:''}</p></div>${more}`,'say');
const qa=(r,from=0)=>`<ol class="qa">${r.q.map((q,i)=>`<li data-read="${i}" class="${reading===i?'cur':''}"><b>${i+1}</b><div><p>${text(q,r)}</p>${picks(q)}</div><p class="a"><b>${letter(q)}${esc(q.a)}</b>${or_(q)}${q.n?`<small>${esc(q.n)}</small>`:''}</p></li>`).slice(from).join('')}</ol>`;
const cap=t=>t[0].toUpperCase()+t.slice(1);
// What to say at the start of a round
function opening(r,i){
  const n=r.q.length,p=new Set(r.q.map(worth)),one=[...p][0];
  const rules=S.met['r/'+r.id]?[]:rulesOf(r);return `<p class="ask">Round ${no(i)}: ${esc(rname(r))}</p><p>${cap(inWords(n))} ${n===1?'question':'questions'}${solo(r)&&n>1?', one at a time':''}.${p.size===1&&one!==1&&!r.rules?.pts?` ${cap(inWords(one))} points each.`:p.size>1?` ${cap(inWords(most({id:r.id,i})))} points to win.`:''} ${tap?'Say your answers out loud.':!phones?'Write your answers down.':r.q.every(q=>kindOf(q).buzz)?'Your phone is your buzzer.':r.q.every(listOf)?'Shout out what you think it is.':'Answer on your phones.'}${ends(r)&&!straight(r)?' The answers come at the end of the quiz.':''}</p>${rules.length?`<ul class="r-rules">${rules.map(t=>`<li>${esc(t)}.</li>`).join('')}</ul>`:''}${z.joker&&phones?`<p>${alone_?'A player':'A team'} with a joker left can play it now, for double points in this round.</p>`:''}`;
}
const U=quizTogether?.({z,CODE,KEY,API,boss,trial,phones,R,asking:()=>K.asking,chats:()=>z.chat!==false&&!quiet_,S:()=>S,answers:()=>answers,named,tell,together:oneTeam,markOf,QS,given,total:t=>total(t),cell:(t,k)=>cell(t,k),most:k=>most(k),worth:q=>worth(q),ranked:()=>[...standing().map(e=>e.t),...live().filter(forFun)],at:(t,r)=>at(t,r),decides:r=>decides(r),times:()=>times,sure:(...a)=>sure(...a),COLS,rows:()=>rows(here()[0].id),kindOf,save,ready:()=>ready,out:(t,rid,i)=>outs(rid,i).includes(t.id),oops:(...a)=>oops(...a),copy,redraw:()=>redrawAll(),draw:()=>{save();draw()},
  wrote:(rid,i)=>{const t=named().find(t=>hers(t,rid,i));return t?t.n:''},typed:q=>!!wordsOf(q,'',0,'x')&&!listOf(q),seen:(q,rid,i,v)=>inside_(q,rid,i,v)});
const K=quizKeeper({$,code:CODE,role,boss,phones,TM,trial,S:()=>S,may:()=>boss||mine(),called,tell,fill:(i,h)=>fill(i,h),draw:only_=>only_?notesOnly():draw(),oops:(...a)=>oops(...a),settle:e=>settle(e),players:()=>players,names:()=>names(),NAMES,chats:()=>z.chat!==false&&!quiet_,tips:()=>{tipAt='';notesOnly()}});
// What players have reported (report-run.js). The service has none of it to do
const teamAt=n=>S.teams.findIndex(t=>t.n.trim().toLowerCase()===String(n||'').trim().toLowerCase()&&t.n.trim()),RP=quizReports?.({$,code:CODE,esc,now:()=>tnow(),tell,fill:(i,h)=>fill(i,h),K,back:()=>backUp(),
  pic(of){const p=pictureOf(of);return p&&{html:inside_(p.q,p.r,p.i,p.v),off:p.ids.every(t=>S.off[p.r]?.[p.i]?.[t])}},off(of){const p=pictureOf(of);if(!p)return;const o=((S.off[p.r]||={})[p.i]||={});for(const t of p.ids)o[t]=1;large='';draw()},
  cam:id=>Promise.all(['hidden','held'].filter(k=>!call.state.talk[k].includes(id)).map(k=>call.talk({[k]:id,on:true}))),off_:id=>['hidden','held'].every(k=>call.state.talk[k].includes(id)),teams:!alone_,team(n,go){const i=boss?teamAt(n):-1;if(i>=0&&go)names(i);return i>=0}});
// Whose answer a reported photo or drawing is: {q, r, i, v, ids: the teams that gave it}. of: 'p:' and a photo's id, or a round, a question, and a team or '~' and the key that the thing has among those people choose from
function pictureOf(of){
  const [,r,i,x]=/^([\w-]{1,40})\/(\d{1,3})\/(~?[^/]+)$/.exec(of)||[],photo=/^p:[a-z0-9]{20}$/.test(of),v_=(t,r,i)=>said(t,r,i).replace(/^▸+/,'').replace(/\s+/g,' ').trim(),key=v=>{let h=2166136261;for(const c of v)h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(36)};
  const at=(r,i,is)=>{const l=S.teams.filter(t=>{const v=v_(t,r,i);return/^(D1\.|p:)/.test(v)&&is(v,t)}),q=safe(()=>QS(r)[i],null);return l.length&&q?{q,r,i:+i,v:v_(l[0],r,i),ids:l.map(t=>t.id)}:null};
  if(photo){for(const t of S.teams)for(const r in answers[t.id]||{})for(const i in answers[t.id][r])if(v_(t,r,i)===of){const f=at(r,i,v=>v===of);if(f)return f}return null}
  return r?at(r,i,(v,t)=>x[0]==='~'?key(v)===x.slice(1):t.id===x):null;
}
function notes(g,x){
  const r=R[g.r];
  if(many&&!mine())return waitFor(g);
  if(hidden_()&&!S.last.ids&&!S.again.id&&g.t!=='hold'&&g.t!=='board'&&!S.brk)return alongNotes(g,x);
  if(S.again.id&&againQ())return againNotes();if(S.last.ids)return lastNotes();
  if(hand)return sec('Your turn',`<p class="ask">${esc(name(g))}</p><p>Players see “Over to ${esc(called(role))}”. Say hello, then press Start.</p>`,'say')+(r&&g.t==='round'?sec('Your questions, only you can see these',qa(r)):'');
  if(S.brk)return sec('Taking a break',`<p class="ask">Players see ${S.auto.on?'the holding page':'“Back soon”'}</p><p>They can test their sound while they wait.</p>`,'say');
  if(g.t==='hold')return holds(g)?doors(g,x):(noRoom_()?sec('This quiz can’t begin yet',`<p class="ask">${monthly()}</p>`,'say'):'')+(z.auto?.on?chooser():'')+(phones||trial?'':sec(CHECKS,QZ.coach.list(before())))+sec(trial?'On the day, players go to':'Players go to',`<p class="ask site">${esc(link().replace(/^https?:\/\//,'').split('#')[0].replace(/\/$/,''))}</p><p>and put in the code</p><p class="code">${CODE}</p>${trial?'':`<div class="acts">${his_()?`<button data-playhere>${plays_()?'Back to your answers':`Play on this ${slimPage.matches?'phone':'page'}`}</button>`:''}<button data-do="invite">Invite people</button>${phones&&QZ.telly?'<button data-do="telly">Show it on a television</button>':''}<button data-do="showjoin" aria-pressed="${S.inv}">${S.inv?'Put the holding page back':'Show how to join'}</button></div>`}`,'say')
    +(z.auto?.on?'':chooser())+(trial||!phones?'':sec(CHECKS,QZ.coach.list(before())))
    +startsAt()
    +(phones?'':sec(alone_?'Players':'Teams',`<p>${tap?z.scores==='never'?'Everyone answers out loud.':'Everyone answers out loud. After each question, press the names of whoever got it.':`${alone_?'Everyone writes':'Teams write'} on paper.${z.scores==='never'?'':' You type in their points on each Scores screen.'}`}</p>${trial?`<div class="acts">${z.scores==='never'?'':`<button data-do="tn">${NAMES}</button>`}</div>`:''}<p class="r-note">Put the big screen on the projector or television, and keep this window to yourself.</p>`));
  if(g.t==='intro')return sec('Opening show',`<p class="ask">Sit back and watch</p><p>${QZ.opening.SHOWS[z.intro.show]?'The name of the quiz stays up':'The dancing at the end carries on'} until you go on.</p>`,'say');
  if(g.t==='win'){const w=ranks();return w.length?sec('Winners’ show',`<p class="ask">Sit back and watch</p><p>The show gives the names. The dancing carries on until you go on.</p>`,'say'):sec('No points yet','<p class="ask">There’s no winner to celebrate</p><p>Go back and enter the scores first.</p>','say')}
  if(g.t==='board'&&z.scores==='never')return sec('The end',`<p class="ask">That’s the quiz</p><p>Nobody was keeping score. Players can stay and talk for as long as they like.</p>`,'say')+(U?.board()||'');
  if(g.t==='board'){const w=ranks();return sec('Final leaderboard',`<p class="ask">${w.length?`${w[0].length>1?'Winners':'Winner'}: ${esc(w[0].join(' and '))}`:'That’s the quiz'}</p><p>That’s everything. Players can stay and talk for as long as they like.</p>`,'say')+(U?.board()||'')}
  if(g.t==='interval'&&hal)return sec('Pretend restart',`<p class="ask">Look worried</p><p>${again__().n}. ${again__().d} About ${Math.round(again__().end/5)*5} seconds.</p><p>Fix the screen goes back to the interval. Nothing has really been restarted.</p>`,'say');
  if(g.t==='note'){const m=media(g.x);return sec('Showing to players',`<p class="ask">${esc(g.x.h||g.x.p||'')}</p>${g.x.h&&g.x.p?`<p>${esc(g.x.p)}</p>`:''}${m?`<p>${m.k==='pic'?'With a picture.':`With a ${kind(m)}.`}</p>`:''}`,'say')}
  if(g.t==='interval')return sec('Time left',`<p class="ask count" data-end="${S.end}"></p><p>A bell rings on every screen at the end${heckles().length?', then your lines for the end of it come up':''}.</p>`,'say')+sec('Length of the interval',minutes()+'<p>Pressing one starts the clock again.</p>');
  if(g.t==='scores'){const l=rows(g.id),top=l.filter(t=>t.s&&t.s===l[0].s);return sec('Leaderboard, showing to players',`<p class="ask">${top.length?(n=>g.last?`${top.length>1?'Winners':'Winner'}: ${n}`:`${n} ${top.length>1?'share the lead':'is in the lead'}`)(esc(QZ.typed.some(top.map(t=>t.n)))):'No points yet'}</p><ol class="lead">${l.map(t=>`<li><span>${esc(t.p)}</span><b>${esc(t.n)}</b><span>${t.s}</span></li>`).join('')}</ol>`,'say')}
  const rid=g.t==='bonus'||g.t==='reveal'?'b-'+r.id:r.id;
  if(x.k==='bonus')return ask('Bonus question',r.bonus,null,false,tools(rid,0))+panels(g,x,r.bonus,rid,0);
  if(x.k==='reveal')return ask('Bonus question',r.bonus,null,shown,tools(rid,0))+tapping(r,rid,0)+panels(g,x,r.bonus,rid,0)+marking(rid,0)+(shown?onScreens(g,x,r.bonus,rid,0):'');
  if(x.k==='stake')return sec('Read this out',`<p class="ask">How sure are you?</p><p>Everyone chooses 1, 2 or 3 before they see question ${x.i+1}. Nobody has to choose: it’s 1 if they don’t.</p>`,'say');
  if(x.k==='how'){const h=howFor(g,x.of,true);return sec('Read this out',`<ol class="r-how">${h.l.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`,'say')+(x.of.k==='q'?sec('Coming next',`<p>${text(r.q[x.of.i],r)}</p>`,'quiet'):'')}
  if(x.k==='ready')return sec('Read this out',opening(r,g.r),'say')+playing_(r)+sec('Questions and answers, only you can see these',qa(r),'quiet');
  if(x.k==='q'||x.k==='eg'){const q=(x.k==='eg'?r.eg:r.q)[x.i],n=x.k==='q'&&r.q[x.i+1];return ask(x.k==='eg'?'Example':`Question ${x.i+1} of ${r.q.length}`,q,r,shown,x.k==='q'?tools(rid,x.i):'')+(x.k==='q'&&(g.t==='answers'||straight(r))?tapping(r,rid,x.i):'')+(x.k==='q'?panels(g,x,q,rid,x.i):'')+(x.k==='q'&&(g.t==='answers'||(g.t==='round'&&straight(r)&&shown&&!S.buzz.who))?marking(rid,x.i):'')+(shown&&x.k==='q'?onScreens(g,x,q,rid,x.i):'')+(n?sec('Coming next',`<p>${text(n,r)}</p>`,'quiet'):'')}
  if(x.k==='list'){const q=r.q[shown];return(shown?tapping(r,rid,shown-1):'')+(q?ask(`Question ${shown+1} of ${r.q.length}`,q,r,false,tools(rid,shown)):sec('Answers','<p class="ask">All the answers are showing</p>','say'))+marking(rid)+sec('Every answer',qa(r),'quiet')}
  if(g.t==='answers')return marking(rid)+sec('Read this out',`<p class="ask">Answers to round ${no(g.r)}: ${esc(rname(r))}</p>`,'say')+sec('Questions and answers, only you can see these',qa(r),'quiet');
  if(x.k==='title'&&!solo(r)&&!ends(r))return sec('Read this out',opening(r,g.r),'say')+playing_(r)+(list||!phones?'':hearing())+sec(list?'Read these out. Players can see the questions':phones?'Read these out. Press each one as you come to it, and players see its number':'Read these out. Players see only the name of the round',qa(r));
  if(x.k==='title')return sec('Read this out',opening(r,g.r),'say')+playing_(r)+sec('Questions and answers, only you can see these',qa(r),'quiet');
  return sec('Read out any they want to hear again',qa(r));
}

// The page before the quiz starts, on phones: how people come in and who has, then who runs it, and then the rest. On a small phone the first two are in sight without moving the page
const CHECKS='Is everything ready?',holds=g=>g.t==='hold'&&!S.brk&&!hand&&phones&&!trial&&!practising&&!(many&&!mine());
const startsAt=()=>(z.when&&+z.when>tnow()-36e5?sec('Start time',`<p class="big">${esc(new Date(+z.when).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(':','.').replace(/\s(am|pm)$/,'$1'))}</p><p>Players see a countdown. You still press Start the quiz.</p>`):'')+(U?.hold()||'');
function doors(g,x){
  const l=before(),n=mixed?2:1,names=named().map(t=>esc(t.n)),nobody_=!names.length&&!players;
  return(noRoom_()?sec('This quiz can’t begin yet',`<p class="ask">${monthly()}</p>`,'say'):'')
    +sec('Players go to',`<p><b class="site">${esc(link().replace(/^https?:\/\//,'').split('#')[0].replace(/\/$/,''))}</b> and put in</p><p class="code">${CODE}</p><div class="acts"><button data-do="invite" ${nobody_?'class="solid"':''}>Invite people</button>${his_()?`<button data-playhere>${plays_()?'Back to your answers':`Play on this ${slimPage.matches?'phone':'page'}`}</button>`:''}</div>${QZ.coach.list(l.slice(0,n))}${names.length?`<p class="in-names">${names.join(', ')}</p>`:''}`,'say doors')
    +way_()+tipHere(g,x)+sec(CHECKS,QZ.coach.list(l.slice(n)))
    +sec('In the room',`<div class="acts">${QZ.telly?'<button data-do="telly">Show it on a television</button>':''}<button data-do="showjoin" aria-pressed="${S.inv}">${S.inv?'Put the holding page back':'Show how to join'}</button></div>`)+startsAt();
}

// What it is called when players see the holding page in the middle of a quiz. One that runs itself has a Pause of its own at the foot, which leaves the question up
const stopped_=()=>S.auto.on?'Holding page':'Paused';
// While another quizmaster has the controls
function waitFor(g){
  const w=turn(),n=esc(called(w)),l=P.slice(S.p+1).filter(x=>x.r!==undefined&&whose(z,x)===role),next=l[0],away=next?P.slice(S.p+1,P.indexOf(next)).filter(x=>x.t==='round').length:0;
  const mineNext=next&&!R[next.r].hid?R[next.r]:null,todo=owing().reduce((n,[id])=>n+unchecked(id),0);
  return(todo?sec('',`<div class="mh"><h2>${waitedOn()?'Everybody is waiting: ':''}${todo} ${todo===1?'answer':'answers'} of yours to mark</h2><button data-marks class="solid">Mark ${todo===1?'it':'them'}</button></div><p>Nobody’s screen changes.</p>`,'owed'):'')+sec(`${esc(Called(w))} has the controls`,`<p class="ask">${esc(S.brk?stopped_():name(g))}</p><p>${hand?`Waiting for ${n} to press Start.`:next?'':boss?'You have the scores and the shows between rounds.':'You have no more rounds to run. Enjoy the rest.'}</p>${hand&&boss&&!S.brk&&S.p>0&&!R[g.r]?.was&&whose(z,P[S.p-1])===role?'<div class="acts"><button id="retake">Take the controls back</button></div>':''}${g.t==='board'&&U?.up()?'<div class="acts"><button data-un="open">See the results</button></div>':''}`,'say')
    +(next?sec(away||next.t!=='round'?'Your next turn':'You’re next',`<p class="big">${esc(name(next))}</p><p>${away?`After ${away===1?'one more round':`${inWords(away)} more rounds`}. `:''}The controls come to you by themselves.</p>${mineNext?`<details data-keep="look" ${kept.has('look')?'open':''}><summary>Look over your questions</summary>${qa(mineNext)}</details>`:''}`):'')
    +(R[g.r]?.hid&&!S.brk?sec('',`<details data-keep="cant" ${kept.has('cant')?'open':''}><summary>If ${n} can’t run this</summary><p>If you run it, you’ll see its questions and answers.</p><div class="acts"><button id="mineNow">${armed==='mine'?'Press again to see the answers':'Run it myself'}</button><button id="other">Ask someone else</button>${boss?'<button id="skip">Skip it</button>':''}</div></details>`,'fold'):'');
}
// Folded parts that are open stay open when the notes are drawn again
const kept=new Set();let claimed=false;
// The controls have come to this quizmaster, or gone to another
function changed(){
  const on=mine();$('heard').textContent=on?'It’s your turn':`${Called(turn())} has the controls`;
  document.title=(on&&many?'Your turn: ':'Quizmaster: ')+z.title;if(on)try{navigator.vibrate?.(200)}catch{}
  $('desk').scrollTop=0;for(const i of ['goto','names','marks'])$(i).hidden=true;still.shut();if(RP?.isOpen)RP.close();if($('dlg').open)$('dlg').close();
}

// ---- Scores: points typed in, or added up from the marks
const num=v=>/^-?\d+([.,]\d+)?$/.test(String(v).trim())?parseFloat(String(v).replace(',','.')):0;
const worth=q=>+q.p>0?+q.p:1,tidy=n=>Math.round(n*100)/100;
// Points from phones, worked out by the page that knows the answers and shared with the others. 'own' is a quizmaster's own round that their team left blank
// What the others got on average for the questions of a round that a team's own quizmaster wrote, to the nearest half
function among(t,rid,own,out){
  const r=R.find(r=>r.id===rid.replace(/^b-/,'')),l=QS(rid).map((q,i)=>[q,i]).filter(([,i])=>hers(t,rid,i)&&!(own&&!S.fin[rid]?.[i]));if(!l.length)return 0;
  return Math.round(l.reduce((a,[q,i])=>{const o=named().filter(o=>o.id!==t.id&&!isOwn(o,r)&&!out[i]?.includes(o.id));return o.length?a+o.reduce((b,o)=>b+pay(o,rid,i,q,out[i]),0)/o.length:a},0)*2)/2;
}
function count(){
  for(const r of R)for(const rid of [r.id,...(r.bonus?['b-'+r.id]:[])]){
    if(r.hid||(!phones&&!byTap(r)))continue;const own=rid===r.id&&straight(r),a=rid===r.id?given(R.indexOf(r)):at('reveal',R.indexOf(r));if(a<0||S.p<a)continue;
    const out=rid===r.id&&(r.rules?.out||S.only[rid]?.length)?QS(rid).map((_,i)=>outs(rid,i)):[];
    S.pts[rid]=Object.fromEntries(S.teams.filter(t=>t.n.trim()||!phones).map(t=>[t.id,sits()&&[r.was,r.by||'main'].some(x=>x&&S.mt[x]===t.id)&&phones&&!Object.values(answers[t.id]?.[rid]||{}).some(v=>v.trim())?'own':tidy(QS(rid).reduce((b,q,i)=>own&&!S.fin[rid]?.[i]||hers(t,rid,i)?b:b+pay(t,rid,i,q,out[i]),0)+among(t,rid,own,out))]));
    S.left[rid]=unchecked(rid);if(!named().length)continue;S.hits[rid]=QS(rid).map((q,i)=>hit(rid,i,q));if(phones&&!boss)S.wit[rid]=wits(rid);
  }
}
// How many got a question, of how many who were playing its round, and the only one to get it. 0 for a question that isn't marked like that
function hit(rid,i,q){
  const k=kindOf(q),r=R.find(r=>r.id===rid.replace(/^b-/,''));if(S.drop[rid]?.[i]||k.pointless||k.secret||k.buzz||phasesOf(q).length>1||loose(q)||(straight(r)&&rid===r.id&&!S.fin[rid]?.[i]))return 0;
  const out=outs(rid,i),l=named().filter(t=>!out.includes(t.id)&&!isOwn(t,r)&&!hers(t,rid,i)&&(!phones||Object.values(answers[t.id]?.[rid]||{}).some(v=>v.trim()))),got_=l.filter(t=>phones?markOf(t,rid,i)>=1:S.marks[t.id]?.[rid]?.[i]>0);
  return l.length?[got_.length,l.length,...(got_.length===1&&l.length>2?[got_[0].id]:[])]:0;
}
// Wrong answers of one team only, and photos, from another quizmaster's round, for the main one to choose from
function wits(rid){
  const l=[];QS(rid).forEach((q,i)=>{if(q.o)return;const all=named().map(t=>[t.id,said(t,rid,i).replace(/^▸+/,'').trim()]);for(const [id,v] of all){const t=S.teams.find(t=>t.id===id);if(!v||v.length>80||S.off[rid]?.[i]?.[id])continue;if(/^p:[a-z0-9]{20}$/.test(v)||!q.y&&markOf(t,rid,i)===0&&all.filter(x=>x[1].toLowerCase()===v.toLowerCase()).length===1)l.push([id,i,v])}});return l.slice(0,16);
}
// ---- How each team did, for its own screens: a mark from 0 to 1, or null while it waits for the quizmaster, and its points. Only for answers players have been shown, and only from the page that has the round
function reveals(g,x){const r=R[g.r];if(!r||hand||S.brk||S.how||!mine())return;const id=ridOf(g),put_=i=>{(S.seen[id]||={})[i]=1};if((x.k==='q'||x.k==='reveal')&&shown)put_(x.i||0);else if(x.k==='list')for(let i=0;i<shown;i++)put_(i)}
let toldRes={},resT=0;const owns=rid=>{const r=R.find(r=>r.id===rid.replace(/^b-/,''));return r&&!r.hid?r:null};
function verdicts(){
  const out={};
  for(const rid in S.seen){
    const r=owns(rid);if(!r)continue;const two=z.joker&&rid===r.id,flat=z.scores==='never'||decides(r);
    QS(rid).forEach((q,i)=>{
      if(!S.seen[rid][i]||S.drop[rid]?.[i]||kindOf(q).pointless)return;const no_=outs(rid,i);
      for(const t of named()){
        if(no_.includes(t.id)||isOwn(t,r)||hers(t,rid,i)||!(said(t,rid,i)||said(t,'v-'+rid,i)||S.marks[t.id]?.[rid]?.[i]!==undefined||S.turns[rid]?.[i]===t.id))continue;
        const m=marked1(t,rid,i),by=m!==null&&markOf(t,rid,i)===null;((out[t.id]||={})[rid]||={})[i]=m===null?[null]:[Math.round(m*1000)/1000,...(flat?[]:[tidy(pay(t,rid,i,q,no_)*(two&&jokerOf(t)===rid?2:1))]),...(by&&!flat?[1]:[])];
      }
    });
  }
  return out;
}
// Sends what has changed since it was last told
function tellRes(){
  if(trial||!phones||follows())return;clearTimeout(resT);
  const go_=()=>{
    if(!ready)return;const now=verdicts(),d={};
    for(const t of new Set([...Object.keys(now),...Object.keys(toldRes)]))for(const r of new Set([...Object.keys(now[t]||{}),...Object.keys(toldRes[t]||{})]))if(owns(r))for(const q of new Set([...Object.keys(now[t]?.[r]||{}),...Object.keys(toldRes[t]?.[r]||{})])){const a=toldRes[t]?.[r]?.[q],b=now[t]?.[r]?.[q];if(JSON.stringify(a)!==JSON.stringify(b)){((d[t]||={})[r]||={})[q]=b||null;if(b)((toldRes[t]||={})[r]||={})[q]=b;else delete toldRes[t][r][q]}}
    if(Object.keys(d).length)tell({res:d,...from(Object.values(d).flatMap(l=>Object.keys(l)))});
  };
  if(unseen)go_();else resT=setTimeout(go_,150);
}
// When the quiz got to its end, and who won it, for everyone who comes back to it
function finish(g){
  if(!boss||trial||g.t!=='board'&&g.t!=='win')return;count();const l=z.scores==='never'?[]:standing(),w=l.filter(e=>e.n===1&&e.s>0).map(e=>tname(e.t));
  S.done={at:S.done.at||tnow(),w,l:l.slice(0,3).map(e=>[tname(e.t),e.s,e.p]),n:l.length,all:Object.fromEntries(l.map(e=>[e.t.id,[e.s,e.p]]))};
}
// The round a joker is on: fixed once that round has started
const jokerOf=t=>S.joker[t.id]||said(t,'joker',0);
const got=(t,rid)=>{const n=S.pts[rid]?.[t.id];return typeof n==='number'&&z.joker&&jokerOf(t)===rid?n*2:n};
function lockJokers(){
  if(!z.joker||!boss)return;const [g,x]=here(),r=R[g.r];
  for(const t of named()){const j=said(t,'joker',0),i=R.findIndex(r=>r.id===j),a=at('round',i);if(!S.joker[t.id]&&i>=0&&(S.p>a||(S.p===a&&!(x.k==='ready'||(x.k==='title'&&(solo(r)||ends(r)))))))S.joker[t.id]=j}
}
// A team can be given its average share of the points in its other rounds, out of what this round is worth, for the round its own quizmaster ran
function fair(t,c){
  if(z.own==='none')return 0;
  const l=COLS.filter(x=>x.id!=='bonus'&&x.id!==c.id&&given(x.i)>=0&&S.p>=given(x.i)).map(x=>[String(t.p[x.id]??'').trim()!==''?num(t.p[x.id]):got(t,x.id),most(x)]).filter(([n,m])=>typeof n==='number'&&m).map(([n,m])=>Math.min(1,n/m));
  return l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*most(c)*2)/2:'';
}
const auto=(t,c)=>{
  if(!phones&&!(c.id==='bonus'?tap:byTap(R[c.i])))return'';const l=c.id==='bonus'?R.filter(r=>r.bonus).map(r=>'b-'+r.id):[c.id];
  const done=l.filter(rid=>{const i=R.findIndex(r=>r.id===rid.replace(/^b-/,''));const a=rid.startsWith('b-')?at('reveal',i):given(i);return a>=0&&S.p>=a});if(!done.length)return'';
  if(c.id!=='bonus'&&got(t,c.id)==='own')return fair(t,c);
  return tidy(done.reduce((a,rid)=>{const n=got(t,rid);return a+(n==='own'?0:n||0)},0));
};
const cell=(t,c)=>String(t.p[c.id]??'').trim()!==''?num(t.p[c.id]):+auto(t,c)||0;
// Rounds that settle the places of the teams that play them: a final or a tie-break. Their points are kept apart
const decides=r=>!!r?.rules?.top&&!!S.only[r.id]?.length,extraOf=t=>tidy(Object.values(S.extra[t.id]||{}).reduce((a,e)=>a+(+e.n||0),0));
const total=t=>tidy(COLS.reduce((a,c)=>decides(R[c.i])?a:a+cell(t,c),extraOf(t)));
// Everyone in order: by points, then by how they did in each round that decides, among the teams that played it. n: the place. p: the same, with = for a tie
function standing(){
  const l=live().filter(t=>!forFun(t)).map(t=>({t,s:total(t)})).sort((a,b)=>b.s-a.s),D=P.filter(g=>g.t==='round'&&decides(R[g.r])&&given(g.r)>=0&&S.p>=given(g.r)).map(g=>R[g.r]),of=(t,r)=>{const c=COLS.find(c=>c.id===r.id);return c?cell(t,c):0},in_=(t,r)=>S.only[r.id].includes(t.id);
  for(const r of D){const at=l.map((e,i)=>in_(e.t,r)?i:-1).filter(i=>i>=0),m=at.map(i=>l[i]).sort((a,b)=>of(b.t,r)-of(a.t,r));at.forEach((i,k)=>{l[i]=m[k]});if(m.length>1&&of(m[0].t,r)>of(m[1].t,r))m[0].won=r.spot==='tie'?'Won the tie-break':'Won the final'}
  const level=(a,b)=>!!a&&!!b&&a.s===b.s&&D.every(r=>in_(a.t,r)===in_(b.t,r)&&(!in_(a.t,r)||of(a.t,r)===of(b.t,r)));let n=0;
  l.forEach((e,i)=>{if(!level(l[i-1],e))n=i+1;e.n=n;e.p=n+(level(l[i-1],e)||level(e,l[i+1])?'=':'')});return l;
}
const live=()=>S.teams.filter(t=>t.n.trim()||total(t)>0||!phones),tname=t=>t.n.trim()||`${cap(TM)} ${S.teams.indexOf(t)+1}`;
// How many of a team's points so far are an average, for questions that its own quizmaster wrote. A round that decides places adds no points
const wroteIn=t=>R.reduce((a,r,n)=>decides(r)?a:a+[r.id,...(r.bonus?['b-'+r.id]:[])].reduce((b,rid)=>{const g=rid===r.id?given(n):at('reveal',n);return g>=0&&S.p>=g&&S.pts[rid]?b+QS(rid).filter((_,i)=>hers(t,rid,i)&&!S.drop[rid]?.[i]).length:b},0),0);
// Rows of the leaderboard. at: the leaderboard being shown, which is compared with the one before it
function rows(at){
  if(S.led.at!==at)S.led={at,was:S.led.now||{},now:{},...(S.led.at?{prev:S.led.at}:{})};
  const l=standing();S.led.now=Object.fromEntries(l.map(e=>[e.t.id,[e.s,e.p]]));
  // Points given with a reason since the last leaderboard are named on this one
  return l.map(e=>{const w=S.led.was?.[e.t.id],y=Object.values(S.extra[e.t.id]||{}).filter(x=>x.why&&[S.led.prev||'',at].includes(x.b||'')).at(-1),h=e.won||y?0:wroteIn(e.t),x=e.won||(h?`Average for the ${h===1?'one':h} they wrote`:y?`${signed(y.n)}: ${y.why}`:'');return{n:tname(e.t),s:e.s,p:String(e.p),...(w?{was:w[0],wp:w[1]}:{}),...(x?{x}:{})}}).concat(live().filter(forFun).map(t=>({n:tname(t),s:total(t),p:'',x:'Playing for fun'})));
}
// How many answers are in the scores by the fairest guess
const guesses=()=>{const n=S.auto.on&&phones&&z.scores!=='never'?unmarked():0;return n?{guess:n}:{}};
const signed=n=>(n>0?'+':'−')+Math.abs(n),ranks=()=>{const l=standing().filter(e=>e.s>0);return[...new Set(l.map(e=>e.n))].slice(0,3).map(n=>S.teams.filter(t=>l.some(e=>e.n===n&&e.t===t)).map(tname))};
function totals(){const any=live().some(t=>total(t)>0),l=standing();S.teams.forEach((t,i)=>{if(!$('tot'+i))return;COLS.forEach((c,j)=>{$(`p${i}-${j}`).placeholder=auto(t,c)});$('tot'+i).textContent=total(t);$('pl'+i).textContent=any?l.find(e=>e.t===t)?.p??'–':'–'})}
const most=c=>tidy(c.id==='bonus'?R.filter(r=>r.bonus).reduce((a,r)=>a+worth(r.bonus),0):(u=>R[c.i].q.reduce((a,q,i)=>S.drop[R[c.i].id]?.[i]?a:a+worth(q),0)*(+u.pts||1)*(u.stake?3:u.speed?2:1))(R[c.i].rules||{}));
function check(e){
  const v=e.value.trim(),{i,j}=e.dataset,c=COLS[j],bad=!!v&&!/^-?\d+([.,]\d+)?$/.test(v),high=c.id==='bonus'?most(c):most(c)*Math.max(1,...R[c.i].q.map(q=>q.y?listOf(q)?.length||(phasesOf(q).length>1?named().length:1):1)),over=!bad&&!R[c.i]?.hid&&num(v)>high*(z.joker?2:1),a=phones&&v?auto(S.teams[i],c):'',m=$(`m${i}-${j}`);
  e.setAttribute('aria-invalid',bad);if(m)m.textContent=bad?'Numbers only, like 2.5':over?`Only ${high*(z.joker?2:1)} to win here`:a!==''&&+a!==num(v)?`Marks say ${a}`:'';
}
let wide=false;
// The teams of a list in the order they were first drawn there. One that has been taken out keeps its line, with a way to put it back, until the quizmaster goes on
const lines=k=>{const l=laid[k]||=[];for(const t of S.teams)if(!l.includes(t.id))l.push(t.id);return l.map(id=>{const i=S.teams.findIndex(t=>t.id===id);return i>=0?{t:S.teams[i],i}:gone[id]?{t:gone[id].t,i:-1}:null}).filter(Boolean)};
const takeOut=t=>{const i=S.teams.indexOf(t);if(i>=0)gone[t.id]={i,t:S.teams.splice(i,1)[0]}},putBack=id=>{const g=gone[id];if(!g)return;delete gone[id];if(!S.teams.some(t=>t.id===id))S.teams.splice(Math.min(g.i,S.teams.length),0,g.t)};
// Answers that have been given and not marked, up to here
const unmarked=()=>phones?COLS.reduce((n,c)=>n+(c.id==='bonus'?0:S.p>given(c.i)?S.left[c.id]||0:0),0)+R.reduce((n,r,i)=>n+(r.bonus&&S.p>at('reveal',i)?S.left['b-'+r.id]||0:0),0):0;
function table(g){$('grid').classList.toggle('wide',wide);
  const now=tap?[]:P.filter(q=>q.part===g.part&&(q.t==='answers'||q.t==='reveal'||(q.t==='round'&&straight(R[q.r])))).map(q=>q.t==='reveal'?'bonus':R[q.r].id),left=unmarked(),owns=phones&&many?S.teams.flatMap(t=>COLS.filter(c=>c.id!=='bonus'&&got(t,c.id)==='own').map(c=>`${esc(tname(t))}: their own quizmaster ran round ${no(c.i)}, so ${z.own==='none'?'the team gets no points for it':fair(t,c)===''?'the team gets its average for it once it has played another round':'the team gets its average for it'}.`)):[];
  const ex_=S.teams.some(t=>Object.keys(S.extra[t.id]||{}).length);
  $('grid').innerHTML=`${waitedOn()?`<button id="s-check" class="wait"><b>Everybody is waiting</b>Mark ${left} ${left===1?'answer':'answers'}. The scores come without ${left===1?'it':'them'} <span id="owait">soon</span></button>`:left?`<button id="s-check">${left} ${left===1?'answer':'answers'} to mark. ${left===1?'It counts':'They count'} ${S.auto.on?'by the fairest guess':'as 0'} until ${left===1?'it is':'they are'}</button>`:''}<table><thead><tr><th class="w">${alone_?'Name':'Team'}</th>${COLS.map(c=>`<th class="${now.includes(c.id)?'now':'old'}" style="--c:${c.c[0]};--t:${c.c[1]}" title="${esc(c.n)}">${c.id==='bonus'?'Bonus':`${no(c.i)}<small>${esc(c.n)}</small>`}</th>`).join('')}${ex_?'<th class="w r">Extra</th>':''}<th class="w r">Total</th><th class="w r pl">Place</th><th class="w x"></th></tr></thead><tbody>${lines('table').map(({t,i})=>i<0?`<tr class="gone"><td colspan="${COLS.length+(ex_?4:3)}">${esc(tname(t))} has been taken out <button data-b="${esc(t.id)}">Put back</button></td><td></td></tr>`:`<tr><td><input id="n${i}" data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of ${TM} ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}"></td>${COLS.map((c,j)=>`<td class="${now.includes(c.id)?'':'old'}"><input id="p${i}-${j}" data-i="${i}" data-j="${j}" inputmode="decimal" maxlength="5" autocomplete="off" aria-label="Team ${i+1}, ${esc(c.n)} points" value="${esc(t.p[c.id]??'')}"><small id="m${i}-${j}"></small></td>`).join('')}${ex_?`<td class="r">${Object.keys(S.extra[t.id]||{}).length?signed(extraOf(t)).replace(/^−0$/,'0'):''}</td>`:''}<td class="tot" id="tot${i}"></td><td class="pl" id="pl${i}"></td><td class="x"><button data-x="${i}" aria-label="Remove team ${i+1}">×</button></td></tr>`).join('')}</tbody></table><div class="acts"><button id="s-add">${alone_?'Add a name':'Add team'}</button><button id="s-pts">Give or take points</button>${phones&&marked_().length?'<button id="s-mark">Change a mark</button>':''}<button id="s-all">${wide?'Show only these rounds':'Show every round'}</button></div><p style="padding:4px">${phones?`Points come from ${many?'each quizmaster’s':'your'} marks. A number you type replaces them until you clear the box.${owns.length?'<br>'+owns.join('<br>'):''}`:tap?'Points come from the names you press. A number you type replaces them until you clear the box.':'Outlined columns are the ones to fill in now.'}${R.some(decides)?`<br>${esc(R.filter(decides).map(rname).join(' and '))} settles the places of whoever played it, and adds nothing to the totals.`:''}</p>`;
  S.teams.forEach((t,i)=>COLS.forEach((c,j)=>check($(`p${i}-${j}`))));
  totals();
}

// ---- Drawing
// ---- Tips, the list to go through before the start, and the practice
const stepNow=(g,x)=>{const r=R[g.r],rid=r?ridOf(g):'',q=asked_(g,x);return{t:g.t,k:x.k,i:x.i||0,q,phones,last:!!g.last,paper:z.answers==='paper',aloud:z.answers==='aloud',tm:TM,cams:!!z.cams,lead,shown:!!shown,phase:S.phase,act:!!S.act.id||!!S.buzz.id,owed,boxes:!!r&&!solo(r)&&!r.late,unmarked:r&&phones?unchecked(rid):0,brk:S.brk,time:S.tend>tnow(),all:allIn(),marked:Object.keys(S.marks).length>0,went:wentTo}};
let wentTo=false;
const tipFor=(g,x)=>practising?QZ.coach.lesson(stepNow(g,x)):hand||S.brk||S.auto.on||K.offering||noRoom_()||(many&&!mine())?'':QZ.coach.tip(stepNow(g,x));
// A tip stays for as long as the quizmaster is at its step, whatever they have done there. A step reached while the lock is offered has none, until the offer is answered
let tipAt='',tipIs='';
function tipHere(g,x){
  if(practising)return tipFor(g,x);const at=JSON.stringify([P[S.p].id,S.i,S.how,shown,list,lead,S.phase,S.stage,S.brk,hand,!!S.auto.on,!!S.act.id,!!S.buzz.id,mine(),noRoom_()]);
  if(at!==tipAt){tipAt=at;tipIs=tipFor(g,x)}return tipIs;
}
if(practising)setInterval(()=>{if($('goto').hidden)notesOnly()},400);
function before(){
  const l=named(),ears=Object.entries(S.ear).filter(([id])=>l.some(t=>t.id===id)),good=ears.filter(([,v])=>v==='both').length,bad=ears.filter(([,v])=>v!=='both').map(([id])=>nameById(id)),lost=R.flatMap(r=>r.hid?[]:[...r.q.map((q,i)=>[q,i+1]),...(r.bonus?[[r.bonus,'the bonus question']]:[])].filter(([q])=>q.y?safe(()=>kindOf(q).check?.(q),[])?.length:!String(q.a||'').trim()||!(q.t||'').trim()&&!media(q)&&!r.ask).map(([,n])=>`${rname(r)}, ${n>0?'question '+n:n}`)),on=call.state.people.filter(p=>!p.host).length,did=flag('quiz-practised')||flag(TRIED),n=l.length||players;
  return[
    phones&&!mixed?{ok:l.length>0,t:l.length?`${l.length===1?`1 ${TM} is`:`${l.length} ${TMS} are`} in`:'Nobody is in yet',...(K.able?{more:['Who’s in','whoin']}:{})}:{ok:players>0,t:players?`${players} ${players===1?'screen is':'screens are'} open`:phones?'Nobody is in yet':'The big screen isn’t open',go:phones?null:['Open it','big']},
    ...(!phones&&z.scores!=='never'?[{ok:l.length>0,t:l.length?`${l.length} ${l.length===1?TM:TMS}`:`No ${alone_?'names':'team names'} yet`,go:['Add them','tn']}]:[]),
    ...(mixed?[{ok:l.length>0,t:l.length?'The teams are mixed':'The teams aren’t mixed yet',go:['Mix the teams','mixbtn']}]:[]),
    ...(phones&&!mixed?[{ok:good>0&&good>=n&&!bad.length,t:bad.length?`Sound isn’t right for ${bad.join(', ')}`:good?`Sound tested: ${good} of ${n} can hear it`:'Sound not tested',go:['Test it','extra']}]:sound?[{ok:true,t:'Sound tested'}]:[{ok:false,t:'Sound not tested',go:['Test it','extra']}]),
    // Somebody who hasn't the yes yet is told what they can do, with a way to it
    ...(z.cams&&waitsYes()?[{ok:allowed_==='asked'&&!noMaker,t:noCall().replace(/\.$/,''),...(boss?{[allowed_==='asked'&&!noMaker?'more':'go']:[allowed_==='asked'||noMaker?'Look':'Ask','askcams']}:{})}]:z.cams?[{ok:call.state.on&&on>0,t:!call.state.on?'Your camera isn’t on':on?`${on} ${on===1?'person is':'people are'} on the call with you`:'You’re on the call. Nobody else is yet',go:call.state.on||!canCall?null:['Turn it on','tjoin']}]:[]),
    ...(K.on?[{ok:true,t:'The quiz is locked: anyone new has to ask you'}]:[]),
    {ok:!lost.length,t:lost.length?`${lost.length===1?'One question needs':`${lost.length} questions need`} an answer: ${lost.slice(0,2).join('; ')}${lost.length>2?' and more':''}`:R.some(r=>!r.hid)?'Every question has an answer':'Your quizmasters have the questions',go:['Edit the quiz','ed']},
    {ok:did,t:did?flag(TRIED)?'You’ve rehearsed it':'You’ve had a practice':'You haven’t had a practice',go:['Two minutes','practice']}
  ];
}
function here(){const g=P[S.p]||P[0],x=steps(g)[S.i]||steps(g)[0];return[g,S.how&&!S.brk?{k:'how',i:x.i,of:x}:x]}
// What the step still owes before the next one, and whether an answer can be shown
function weigh(g,x,off,over_){
  const r=R[g.r],answering=g.t==='answers'||g.t==='reveal';
  // Reveal: only while giving answers, and on the examples
  canShow=!S.brk&&!off&&!hand&&!S.again.id&&!S.last.ids&&(x.k==='list'||x.k==='eg'||(answering&&(x.k==='q'||x.k==='reveal'))||(g.t==='round'&&x.k==='q'&&straight(r)));
  const lay=!S.brk&&!hand&&(S.again.id&&againQ()?'again':S.last.ids?'last':''),m=current(),busy=S.brk||off||!!hand||!!lay,play=!busy&&isClip(m)&&!answering&&!shown&&!clipAt,next_=busy||play?'':duty(g,x);
  const peek=!canShow?'':x.k==='list'?(shown<r.q.length?`Reveal answer ${shown+1}`:'Hide answers'):`${shown?'Hide':'Reveal'} ${loose(asked_(g,x))?'result':'answer'}`;
  // The big button plays a clip that hasn't been played, then reveals an answer, then moves on. Skip passes over it
  owed=play?'play':next_&&next_!=='reveal'?next_:!busy&&g.t==='hold'&&mixed&&!passed.has('mix')&&!named().length?'mix':/^Reveal/.test(peek)?'reveal':!busy&&g.t==='scores'&&!older()&&!tap&&levelled(g)?'tie':!busy&&g.t==='scores'&&!lead&&!(g.last&&z.win?.on)&&!secret_(g)&&scored()?'lead':!busy&&lastOf()&&!passed.has('last')&&lastIds().length?'last':'';
  return{lay,m,busy,play,peek};
}
// Puts HTML in a box only when it is different, and keeps the keyboard's place
function fill(i,h){const b=$(i);if(b.h===h)return;const f=b.contains(document.activeElement)?document.activeElement:null,k=f&&(f.id?'#'+f.id:Object.entries(f.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(''));b.h=h;b.innerHTML=h;if(k)b.querySelector(k)?.focus()}
function notesOnly(){stale();const [g,x]=here();waits_();if(!unseen){fill('priv',(holds(g)?'':tipHere(g,x))+notes(g,x));fill('who',(S.brk||g.t==='hold'?K.section()+who(g,x):who(g,x)+K.section())+(U?.side(g)||''));fill('still',S.brk||S.last.ids?'':still.section());still.draw();messages();markPage();level();hint(g,x)}if(g.t==='scores'&&lead||g.t==='board'||kindOf(asked_(g,x)).live||kindOf(asked_(g,x)).race||S.act.s||(shown&&asked_(g,x)?.y))players_(g,x)}
function draw(){
  stale();
  S.p=Math.max(0,Math.min(S.p,P.length-1));
  const g=P[S.p],st=steps(g);S.i=Math.max(0,Math.min(S.i,st.length-1));
  const x=here()[1],r=R[g.r],over_=won(g,x),nx=x.k==='how'?x.of:over_||allDone()?undefined:st[S.i+1],ng=P[after_(S.p)],rid=ridOf(g),answering=g.t==='answers'||g.t==='reveal';
  if(!follows()&&mine()&&g.t==='interval'&&g.x&&S.endfor!==g.id){S.endfor=g.id;S.end=0;S.mins=+g.x.mins||5}
  if(!follows()&&mine()&&g.t==='interval'&&!S.end){S.len=S.mins;S.end=tnow()+S.mins*60000}
  if(!follows()&&mine()&&!S.brk&&!hand&&!intro&&(g.t==='intro'||(g.t==='win'&&ranks().length)))intro=tnow();
  if(!follows()){lockJokers();finish(g);reveals(g,x);if(mine()){pickPlayers(g,x);countIn(g,x)}}save();players_(g,x);save();
  const off=many&&!mine(),{lay,m,busy,play,peek}=weigh(g,x,off,over_);waits_();if(unseen){teamTalk(g,x);return W.again()}
  document.body.classList.toggle('waiting',off);document.body.classList.toggle('hand',!!hand&&!off);
  $('part').textContent=S.brk||off||g.t==='hold'?'':g.t==='win'||g.t==='board'||g.t==='scores'&&g.last?'The end':partName(z,P,g.part);$('now').textContent=S.brk?stopped_():S.again.id&&againQ()?'Asked again':S.last.ids?'Last chance':name(g);document.body.classList.toggle('nobody',holds(g)&&!named().length&&!players);
  const shut=answering||S.shut[(g.t==='bonus'?'b-':'')+r?.id];
  $('phase').hidden=off||!!hand||S.brk||!!S.again.id||!!S.last.ids||!['round','bonus','answers','reveal'].includes(g.t)||(answering&&!phones)||kindOf(asked_(g,x)).buzz||(kindOf(asked_(g,x)).secret&&!kindOf(asked_(g,x)).input)||!!listOf(asked_(g,x));
  $('phase').textContent=phones?(shut||held(rid)===0||(x.k==='q'&&finished(rid,x.i))?(S.phase==='vote'&&!shown?`${cap(TMS)} can vote now`:'Answering closed'):x.k==='eg'?'Example':x.k==='ready'||(x.k==='how'&&S.how!=='again')||x.k==='stake'||(kindOf(asked_(g,x)).secret&&!S.act.id)||(x.k==='title'&&(solo(r)||ends(r)))?`${cap(TMS)} can’t answer yet`:`${cap(TMS)} can answer now`):'Answers hidden from players';$('phase').className=phones&&/ now$/.test($('phase').textContent)?'ans-on':'';
  fill('pips',!off&&!hand&&!S.brk&&!S.again.id&&!S.last.ids&&r&&st.some(s=>s.k==='q')&&x.k!=='title'&&x.k!=='ready'?r.q.map((_,i)=>`<button data-q="${i}" aria-label="Question ${i+1}" ${x.k==='q'&&x.i===i?'aria-current="true"':''}>${i+1}</button>`).join(''):'');
  document.body.classList.toggle('roomy',['q','eg','bonus','reveal','stake'].includes(x.k)||['hold','intro','win','board','note','interval'].includes(g.t)||(g.t==='scores'&&lead));
  const grid=g.t==='scores'&&!lead&&!S.brk&&!off&&!S.again.id&&!S.last.ids&&!(hidden_()&&phones);
  const other=$('grid').hidden===grid;$('grid').hidden=!grid;$('desk').hidden=grid;if(grid)table(g);
  // What takes the place of the table, and the table itself, begins at its top
  if(other)$('grid').scrollTop=$('desk').scrollTop=0;
  fill('who',(S.brk||g.t==='hold'?K.section()+who(g,x):who(g,x)+K.section())+(U?.side(g)||''));
  $('peek').textContent=owed==='right'?'Wrong':owed?'Skip':slimPage.matches&&/^Hide (answer|result)$/.test(peek)?'Hide':peek;$('peek').hidden=waitedOn()||!owed&&(!peek||!S.auto.on&&/^Hide (answer|result)$/.test(peek));$('peek').setAttribute('aria-label',owed?{right:'Wrong',play:`Go on without playing the ${kind(m)}`,reveal:'Go on without revealing',lead:'Go on without the leaderboard'}[owed]||`Skip: ${DO[owed]?.(g,x)||''}`:peek);
  let ex='';
  if(!off&&!hand&&(S.brk||g.t==='hold'))ex='Test everyone’s sound';
  if(!busy&&!play){
    if(x.k==='how')ex=S.how==='again'?'':'Stop showing these';
    else if(isClip(m))ex=clipAt>0?`Stop ${kind(m)}`:clipAt?`Play ${kind(m)} again`:`Play ${kind(m)}`;
    else if(over_)ex='Ask the rest';
    else if(x.k==='list'&&shown<r.q.length)ex=armed==='all'?'Press again to reveal all':'Reveal them all';
    else if(g.t==='round'&&x.k==='title')ex=solo(r)||ends(r)?'':list?'Hide questions':'Show questions';
    else if(g.t==='intro'||(g.t==='win'&&ranks().length))ex='Play it again';
    else if(g.t==='interval'&&!hal)ex='Add a minute';
    else if(g.t==='scores'&&!secret_(g)&&(lead||(!owed&&scored()&&!(g.last&&z.win?.on))))ex=lead?'Enter points':'Show leaderboard to players';
  }
  // An older quiz has its last chance and its tie-break to one side
  if(!busy&&!ex&&!owed&&lastOf()&&lastIds(true).length)ex='Last chance';if(!busy&&!ex&&(older()||tap)&&g.t==='scores'&&levelled(g))ex=DO.tie();if(lay==='again'&&isClip(media(againQ())))ex=S.again.play>0?`Stop ${kind(media(againQ()))}`:`Play ${kind(media(againQ()))}`;
  menu(g);$('remark').hidden=!phones||z.scores==='never'||!marked_().length;$('extra').textContent=ex;$('extra').hidden=!ex||g.t==='hold'&&!S.brk&&!hand&&before().some(b=>!b.ok&&b.go?.[1]==='extra');
  $('less').hidden=busy||g.t!=='interval'||!!hal;
  $('prank').hidden=busy||g.t!=='interval'||!z.prank?.on;$('prank').textContent=hal?'Fix the screen':'Pretend to restart the quiz';
  $('yours').hidden=g.t==='hold'||!his_();$('brk').hidden=!boss||S.brk||g.t==='hold'||!!S.auto.on;$('hide').hidden=!boss||S.brk||g.t==='hold'||!S.auto.on;$('trybtn').hidden=trial||S.p>0;$('whoin').hidden=!K.able;K.line();
  $('pass').hidden=S.brk||g.r===undefined||trial;$('howb').hidden=busy||x.k==='how'||!howFor(g,x,true)||g.t!=='round'&&g.t!=='bonus';$('hows').hidden=off;$('hows').textContent=howsOn()?'Stop explaining each new round':'Explain each new round';
  $('prev').hidden=S.brk;$('prev').disabled=off||(!S.brk&&!lay&&!(shown&&canShow)&&(first_()||(!boss&&!trial&&S.i===0&&whose(z,P[before_(S.p)])!==role)));
  const to=x.k==='how'?(S.how==='again'?'Back to the question':nx.k==='q'?`Question ${nx.i+1}`:nx.k==='title'?'Start the round':nx.k==='eg'?'Example':nx.k==='stake'?'Choose stakes':'All the questions'):nx&&x.k!=='ready'&&howFor(g,nx)?'How it works':nx?(nx.k==='stake'||nx.k==='q'?`Question ${nx.i+1}`:nx.k==='title'?x.k==='ready'?'Start the round':rname(r):nx.k==='eg'?'Example':nx.k==='all'?'All the questions':'Answers list'):ng?name(ng):'';
  const pass=!trial&&!nx&&ng&&whose(z,ng)!==role;
  const for_=waitedOn(),label=for_?`Go on without ${for_===1?'it':'them'}`:owed==='play'?`Play ${kind(m)}`:owed==='reveal'?peek:owed==='lead'?'Show leaderboard':DO[owed]?DO[owed](g,x):g.t==='hold'&&to?'Start the quiz':pass?`Hand over to ${called(whose(z,ng))}`:['Start the round','Back to the question'].includes(to)?to:to?`Next: ${to.length>26?to.slice(0,25)+'…':to}`:trial?'End rehearsal':'The end';
  const ends_=g.t==='board'&&!S.brk&&!!U?.up();$('next').textContent=ends_?'See the results':owed==='mix'&&!inside&&playsHere()&&!plays_()?'Join on this phone':off?g.t==='board'?'The end':`Waiting for ${called(turn())}`:S.brk?'Carry on':hand?'Start':lay==='again'?'Back to where we were':armed==='go'?`Press again: ${label.replace(/^Next: /,'')}`:label;$('next').disabled=ends_?false:off||noRoom_()||(!S.brk&&!lay&&!to&&!hand&&!owed&&!trial);
  fill('still',S.brk||S.last.ids||off&&!boss&&R.every(r=>r.hid)?'':still.section());still.draw();messages();
  fill('priv',(holds(g)?'':tipHere(g,x))+notes(g,x));
  markPage();level();talkBar();hint(g,x);clock(g,x);selfBar();talkSwitch(g,x);aloud(g,x);
}
// The screen the service said was too large to send
let large='';const place_=()=>JSON.stringify([S.p,S.i,S.phase,shown]);
// What these controls show and whose turn it is, for a button that changes while it is held (screens.js)
if(!unseen)QZ.where=()=>JSON.stringify([S.p,S.i,S.phase,shown,!!S.brk,S.buzz?.who,S.act?.id]);
// Rounds whose answers would be closed by going to a place in the running order
const closing=p=>phones?R.flatMap((r,i)=>[[r.id,at('answers',i),at('round',i),rname(r)],[r.bonus&&'b-'+r.id,at('reveal',i),at('bonus',i),`Bonus question ${no(i)}`]]).filter(([id,a,b])=>id&&b>=0&&S.p>=b&&a>S.p&&a<=p&&S.reach[id]&&!S.shut[id]):[];
const onward=()=>!S.brk&&!hand&&!owed&&!S.again.id&&!S.last.shut&&lastOf()&&(!many||mine());
// A line above the big button when pressing it does something that can't be seen from its name
function hint(g,x){
  const l=onward()?S.last.ids?lastRounds().map(r=>[r.id,0,0,rname(r)]):closing(after_(S.p)):[];let t='';
  if(l.length){
    const slow=l.filter(([id])=>known(id)).flatMap(([id])=>S.teams.filter(t=>t.n.trim()&&!(sits()&&S.mt[role]===t.id)&&QS(id).slice(0,S.reach[id]).some((q,i)=>forHand(q)&&!said(t,id,i))).map(t=>t.n));
    t=`Going on closes answers to ${l.map(c=>c[3]).join(' and ').replace(/[.?!]$/,'')}.${slow.length?(names_=>names_.length>2&&names_.length===S.teams.filter(t=>t.n.trim()).length?' No team has finished.':` Still going: ${names_.join(', ')}.`)([...new Set(slow)]):''}`;
  }
  else if(owed==='tie'&&levelled(g))t=`It’s level at the top: ${QZ.typed.some(levelled(g).map(tname))}.`;
  else if((owed==='show'||owed==='vote')&&!S.phase&&!entriesOf(...spotOf(g,x)).length)t=`No ${TMS} have answered yet.`;
  else if(S.phase==='vote'&&!shown&&phones){const slow=named().filter(t=>!isOwn(t,R[g.r])&&S.act.id!==t.id&&!cast(t,...spotOf(g,x))&&!hers(t,...spotOf(g,x)));t=slow.length?`Still to vote: ${slow.length===named().length&&slow.length>2?'everyone':slow.map(t=>t.n).join(', ')}.`:''}
  else if(owed==='reveal'&&g.t==='round'&&x.k==='q'&&phones&&!S.fin[R[g.r].id]?.[x.i]&&!kindOf(R[g.r].q[x.i]).buzz&&!kindOf(R[g.r].q[x.i]).secret){
    const rid=R[g.r].id,out=outs(rid,x.i),slow=named().filter(t=>!isOwn(t,R[g.r])&&!out.includes(t.id)&&!in_(t,rid,x.i)&&!hers(t,rid,x.i));t=slow.length?`Still answering: ${slow.length===named().length&&slow.length>2?'everyone':slow.map(t=>t.n).join(', ')}.`:'';
  }
  // The line over the table says already what waits for a mark, and where somebody runs the quiz by hand, going on asks
  else if(g.t==='scores'&&g.last&&!lead&&!S.brk&&!hand&&S.auto.on&&(!many||mine())){const u=undecided();if(u&&!waitedOn())t=`${u} ${u===1?'answer':'answers'} still to mark could change who comes in the first three. Skip goes on without marking ${u===1?'it':'them'}.`}
  if(large&&large===place_())t=`That was too large to show, so players still see the screen before. ${S.phase||shown?'Take a drawing or two off, or go on.':'Go on to the next one.'}`;
  $('hint').textContent=t;$('hint').hidden=!t;
}

// ---- Countdown on players' screens
const canTime=(g,x)=>!S.brk&&!hand&&(!many||mine())&&!S.again.id&&(S.last.ids?!S.last.shut:((g.t==='round'&&(x.k==='q'||x.k==='all'||(x.k==='title'&&!solo(R[g.r])&&!ends(R[g.r]))))||g.t==='bonus')&&!(shown&&g.t==='round'&&x.k==='q'));
const left=()=>Math.max(0,Math.min(S.tlen||1e6,Math.ceil((S.tend-tnow())/1000)));
function clock(g,x){
  const on=canTime(g,x)&&(!S.auto.on||!!S.tend)&&(!!S.tend||!['send','start','buzz','right','play'].includes(owed));$('clock').hidden=!on;if(!on)return;
  fill('clock',S.tend?`<b id="secs"></b><button data-sec="add">Add 15</button><button data-sec="0">${left()?'Stop':'Clear'}</button>`:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/></svg><span>Countdown</span>'+(S.last.ids?[30,60,120]:[15,30,60]).map(n=>`<button data-sec="${n}" aria-label="Start a ${n} second countdown">${n}</button>`).join(''));
  tick();
}
let ran=false;
function tick(){const e=$('secs');if(!e)return;const s=left();e.textContent=s?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'Time’s up';e.classList.toggle('low',s<=5);if(!!s!==ran){ran=!!s;const [g,x]=here();clock(g,x)}}
$('clock').onclick=e=>{
  const v=e.target.dataset?.sec;if(!v||(many&&!mine()))return;const now=tnow();
  if(v==='add'){S.tlen=left()?S.tlen+15:15;S.tend=Math.max(now,S.tend)+15000}else if(+v){S.tlen=+v;S.tend=now+v*1000}else S.tend=S.tlen=0;
  draw();
};

// ---- Changing the quiz while it runs
// Rounds where the quizmaster presses the names of whoever is right: a quiz answered out loud, and a final or a tie-break on paper
const byTap=r=>!!r&&(tap||(!phones&&!!r.rules?.top));
const secret_=g=>z.scores==='end'&&!g.last;
// Whether there is anything on the leaderboard yet
const scored=()=>older()||live().some(t=>total(t)!==0)||COLS.some(c=>c.id!=='bonus'&&given(c.i)>=0&&S.p>given(c.i));
let adding=false,onHere=null,renewing,oopsing;
// Says what has just been done, with a way to take it back
function oops(t,back,word='Undo',ms=12000){if(unseen)return;const e=$('oops'),b=e.lastElementChild;clearTimeout(oopsing);e.hidden=false;settle(e);e.firstElementChild.textContent=t;b.textContent=word;b.hidden=!back;b.onclick=()=>{e.hidden=true;back()};oopsing=setTimeout(()=>{e.hidden=true},ms)}
// Something that has just appeared can't be pressed for half a second, so a press meant for what was there does nothing
const settle=e=>{e.classList.add('fresh');clearTimeout(e.settling);e.settling=setTimeout(()=>e.classList.remove('fresh'),500)};
const redrawAll=()=>{stale();show.last='';draw()};
// Does something to the shared state that can be undone. keys: the parts of it that change
function undoably(t,keys,f){const was=copy(Object.fromEntries(keys.map(k=>[k,S[k]])));f();redrawAll();oops(t,()=>{for(const k of keys)S[k]=was[k];redrawAll()})}
// The quiz as it is now takes the place of the one this page has. The place in it, the marks and the points stay
function adopt(o){
  fits.clear();const next=QZ.ready(copy(o.quiz)),g=P[S.p],far=!trial&&astray(),x=here()[1],had=new Map(R.map(r=>[r.id,r])),sort=q=>[q.answers,q.sides||'teams',!!q.cams].join();
  if(!next.rounds.length||sort(next)!==sort(z))return location.reload();
  raw=o.quiz;if(o.masters&&!trial){people=o.masters;many=people.length>0}build(next);
  const p=P.findIndex(y=>y.id===g.id),st=p<0?[]:steps(P[p]),i=st.findIndex(y=>y.k===x.k&&y.i===x.i);S.p=p>=0?p:Math.max(0,Math.min(S.num,P.length)-1);S.i=p<0?0:i>=0?i:Math.min(S.i,st.length-1);if(far&&!astray()){unpack(base);disarm()}else if(mine())S.num=S.p;
  // Marks given by hand to an answer that has since been put right are worked out again
  const again=[];
  if(phones)for(const r of R){
    const w=had.get(r.id);if(!w||r.hid||w.hid)continue;
    for(const [id,i,a,b] of [...r.q.map((q,i)=>[r.id,i,w.q[i],q]),['b-'+r.id,0,w.bonus,r.bonus]])if(a&&b&&JSON.stringify([a.a,a.x,a.o,a.or])!==JSON.stringify([b.a,b.x,b.o,b.or])){
      let n=0;for(const t of S.teams)if(S.marks[t.id]?.[id]?.[i]!==undefined){delete S.marks[t.id][id][i];n++}if(n||named().some(t=>said(t,id,i)))again.push(i+1);
    }
  }
  $('qname').textContent=`${z.title} (${CODE})`;$('fresh').hidden=true;$('ptsbtn').hidden=!boss||z.scores==='never';large='';undos=[];redrawAll();if(!$('goto').hidden)places();
  if(again.length)oops(`The marks for ${again.length===1?`question ${again[0]}`:`${again.length} questions`} have been worked out again.`);
}
const getQuiz=async()=>{const r=await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}}),o=await r.json();if(!o.quiz)throw 0;return o};
// Takes in changes made on another page. One to what players are looking at waits for the button, unless it was asked for
function renew(now){
  clearTimeout(renewing);renewing=setTimeout(async()=>{
    if(!$('edbox').hidden||adding)return renew(now);
    try{
      const o=await getQuiz();if(JSON.stringify(o.quiz)===JSON.stringify(raw)&&JSON.stringify(o.masters)===JSON.stringify(people)){$('fresh').hidden=true;return}
      const id=R[P[S.p].r]?.id,at=q=>JSON.stringify([q.rounds.find(r=>r.id===id),q.rules,q.theme,q.look,q.answers,q.sides,q.cams]),gone=!order(QZ.ready(copy(o.quiz))).some(g=>g.id===P[S.p].id);
      if(now||(S.p===0&&!call.state.on)||(at(o.quiz)===at(raw)&&!gone))adopt(o);else $('fresh').hidden=false;
    }catch{$('fresh').hidden=false}
  },now?0:1200);
}
// Changes the stored quiz and takes the result in. A rehearsal changes only its own copy
async function change(f){
  if(trial){const q=copy(raw);f(q);adopt({quiz:q});return}
  for(let n=0;n<4;n++){
    const o=await getQuiz();f(o.quiz);
    const r=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'PUT',headers:{authorization:'Bearer '+KEY},body:JSON.stringify({quiz:boss?o.quiz:{rounds:o.quiz.rounds.filter(r=>(r.by||'main')===role)},rev:o.rev})});if(r.status===409)continue;
    const a=await r.json();if(!a.rev)throw 0;return adopt({...o,quiz:a.quiz});
  }
  throw 0;
}
// Puts a round in straight after the place on the screen and goes to it. after: lines that follow it. then: what to do once it is in
async function putIn(r,after=[],then){
  if(adding)return;adding=true;const g=P[S.p];
  try{await change(q=>{q.order=QZ.order.insert(q,g,[{k:'round',id:r.id},...after]);q.rounds.push(r)});adding=false;then?.();const p=P.findIndex(y=>y.id==='r'+r.id);p>=0?go(p):draw()}
  catch(e){console.error(e);adding=false;oops('That didn’t get through. Check your connection and try again.');draw()}
}
// Rounds put in while the quiz ran go when it starts again
function tidyUp(){if(raw.rounds.some(r=>r.spot))change(q=>{const ids=new Set(q.rounds.filter(r=>r.spot).map(r=>r.id));q.rounds=q.rounds.filter(r=>!ids.has(r.id));if(q.order)q.order=q.order.filter(e=>!e.spot&&!(e.k==='round'&&ids.has(e.id)))}).catch(()=>{})}

// The editor, over this page. go_: the question to open it at
function edit(at='',go_=''){
  const b=$('edbox');b.hidden=false;b.dataset.sure='';$('e-say').textContent='Players see nothing until you press Done.';b.querySelector('iframe').src=`edit.html?in=1${at?`&at=${at}`:''}${go_?`&go=${go_}`:''}#${CODE}-${KEY}`;$('e-done').disabled=false;$('e-done').focus();$('more').open=false;
}
const rawAt=(r,i)=>raw.rounds.find(x=>x.id===r.id)?.q.map((q,j)=>filled(q)?j:-1).filter(j=>j>=0)[i]??i;
$('e-done').onclick=async()=>{
  const b=$('edbox'),w=b.querySelector('iframe').contentWindow;$('e-say').textContent='Saving…';$('e-done').disabled=true;
  let ok=true;try{ok=w.finish?await w.finish():true}catch{ok=false}$('e-done').disabled=false;
  if(!ok&&b.dataset.sure!=='1'){b.dataset.sure='1';$('e-say').textContent='It isn’t saved yet. Check your connection, or press Done again to leave it.';return}
  b.hidden=true;b.querySelector('iframe').src='about:blank';renew(true);
};
// Under each question: a way to change it, and to leave it out of the scores
const tools=(rid,i)=>`<div class="acts tools"><button data-fix="${rid}/${i}">Change it</button>${z.scores==='never'?'':`<button data-drop="${rid}/${i}">${S.drop[rid]?.[i]?'Count it again':'Leave it out of the scores'}</button>`}${S.drop[rid]?.[i]?'<span>It counts for nobody.</span>':''}</div>`;
// The box in front of a name or a word that can be ticked. It has the same room either way
const tick_=on=>`<i class="tk" aria-hidden="true">${on?'✓':''}</i>`;
// The names to press when nobody answers on a phone
function tapping(r,rid,i){
  if(!byTap(r)||(z.scores==='never'&&!r.rules?.again)||kindOf(QS(rid)[i]).pointless||S.drop[rid]?.[i])return'';
  const no_=outs(rid,i),any=S.teams.some(t=>t.n.trim()),l=S.teams.filter(t=>!no_.includes(t.id)&&(t.n.trim()||!any)),on=t=>S.marks[t.id]?.[rid]?.[i]>0;
  return sec(r.spot==='tie'?'Who was closest?':QS(rid).length>1?`Who got question ${i+1}?`:'Who got it?',`<div class="acts taps">${l.map(t=>`<button data-tap="${esc(t.id)}" data-r="${rid}" data-q="${i}" aria-pressed="${on(t)}">${tick_(on(t))}${esc(tname(t))}</button>`).join('')}</div>${any?'':`<div class="acts"><button data-do="tn">${NAMES}</button></div>`}`);
}
// ---- Who plays a round: everyone, the leaders, or the ones chosen
function pickPlayers(g,x){
  const r=R[g.r],n=+r?.rules?.top;if(g.t!=='round'||hand||S.brk||!(n>0)||S.only[r.id]||!['title','ready'].includes(x.k))return;
  const l=standing();if(l.length<=n||!l.some(e=>e.s>0))return;const last=l[n-1].n;S.only[r.id]=l.filter((e,i)=>i<n||e.n===last).map(e=>e.t.id);
}
function playing_(r){
  if(!r.rules?.top)return'';const on=S.only[r.id]||[],l=S.teams.filter(t=>t.n.trim());
  return sec('Who plays this round',l.length?`<div class="acts">${l.map(t=>`<button data-play="${esc(t.id)}" aria-pressed="${on.includes(t.id)}">${tick_(on.includes(t.id))}${esc(t.n)}</button>`).join('')}</div><p>${on.length?'It decides their places. The others watch.':`Press the ${TMS} that play. Until you do, everyone can.`}</p>`:`<p>No ${TMS} yet.</p>`);
}
// A quiz made before rounds could be explained. What came later waits to one side in it
const older=()=>z.how===undefined;
// The teams that share first place when the last scores are up and every answer has been marked
function levelled(g){
  if(!boss||practising||!g?.last||lead||passed.has('tie')||S.brk||unmarked()&&!seenAll())return null;const l=standing().filter(e=>e.n===1),asked=R.filter(r=>r.spot==='tie'&&S.reach[r.id]).at(-1);
  // A tie-break that nobody answered leaves it a tie
  if(asked&&!S.teams.some(t=>said(t,asked.id,0)||S.marks[t.id]?.[asked.id]?.[0]>0))return null;
  return l.length>1&&l[0].s>0?l.map(e=>e.t):null;
}
let spares=null;
async function tieBreak(){
  const l=levelled(P[S.p]);if(!l)return draw();const had=new Set(raw.rounds.flatMap(r=>(r.q||[]).map(q=>q.t)));let i=0;
  try{spares||=(await(await fetch('v/70304bbd79/library-hownum.json?v=70304bbd79')).json()).q.filter(q=>q.x?.win==='close'&&!q.in).map(q=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}catch{spares=null}
  // After rounds for children it is one of the easy ones, and not a year
  const kids=l_=>l_.length&&l_.every(r=>(r.q||[]).length&&r.q.every(q=>['zoo','little','school'].includes(q.pack))),easy_=kids(raw.rounds.filter(r=>r.spot!=='tie')),of_=(spares||[]).filter(q=>!had.has(q.t)),plain_=of_.filter(q=>q.lv===1&&q.x.as!=='year'),from=easy_&&plain_.length?plain_:of_,clean_=({lv,...q})=>({n:'',...copy(q),a:safe(()=>kindOf(q).words(q),'')});
  const put_=q=>{const r={...QZ.blankR(R.length),name:'Tie-break',spot:'tie',show:'each',c:4,art:19,q:[q],rules:{now:true,secs:0,speed:false,stake:false,out:false,minus:0,top:l.length}};putIn(r,[{k:'scores',spot:1}],()=>{S.only[r.id]=l.map(t=>t.id)})};
  // A quiz that runs itself takes a ready-made question, and a tie that three of them have left level stays a tie
  if(S.auto.on&&phones){if(from.length&&R.filter(r=>r.spot==='tie').length<3)return put_({...clean_(from[0]),pack:'hownum'});passed.add('tie');return draw()}
  const d=$('dlg'),page=own=>{
    const q=from[i%Math.max(1,from.length)];
    d.innerHTML=`<h2>Tie-break</h2><p>${esc(QZ.typed.some(l.map(tname)))} play. The closest answer wins.</p>${own||!q?`<label class="fld">Your question<input id="tb-q" maxlength="300" autocomplete="off" placeholder="How many steps are there up to this room?"></label><label class="fld">The answer, as a number<input id="tb-a" maxlength="30" inputmode="decimal" autocomplete="off"></label><p id="tb-s" role="status"></p>`:`<p class="big">${esc(q.t)}</p><p><b>${esc(clean_(q).a)}</b>${q.n?`. ${esc(q.n)}`:''}</p>`}<div class="acts"><button id="yes" class="solid">Ask it</button>${q&&!own?'<button id="tb-n">Another one</button><button id="tb-o">Write my own</button>':q?'<button id="tb-n">Choose one for me</button>':''}<button id="no">Leave it a tie</button></div>`;
    $('yes').onclick=()=>{let use=q&&clean_(q);if(own||!q){const t=$('tb-q').value.trim(),n=$('tb-a').value.trim();if(!t||!n||Number.isNaN(QZ.typed.number(n))){$('tb-s').textContent=t?'The answer has to be a number.':'Write the question first.';return}use=clean_({t,y:'number',x:{n,win:'close',by:0,unit:'',lo:'',hi:''}})}d.close();put_(use)};
    if($('tb-n'))$('tb-n').onclick=()=>{if(!own)i++;page()};if($('tb-o'))$('tb-o').onclick=()=>{page(true);$('tb-q').focus()};$('no').onclick=()=>{d.close();passed.add('tie');draw()};
  };page();if(!d.open)d.showModal();
}
// The questions of a round that are worth asking again: those that a quarter of the players or more missed
function missed(g,x){
  const r=R[g.r];if(!boss||g.t!=='round'||x.k!=='q'||!r.rules?.again||r.hid||(!phones&&!byTap(r))||S.i<steps(g).length-1||(+r.of||0)>=3)return[];
  return r.q.filter((q,i)=>{if(S.drop[r.id]?.[i]||!S.fin[r.id]?.[i]||kindOf(q).pointless)return false;const no_=outs(r.id,i),l=(phones?named():S.teams).filter(t=>!no_.includes(t.id)&&!isOwn(t,r)&&!hers(t,r.id,i)),bad=l.filter(t=>!(markOf(t,r.id,i)>=1)).length;return!!l.length&&(phones?bad>=Math.max(1,l.length/4):bad===l.length)});
}
function askAgain(){
  const [g,x]=here(),r=R[g.r],l=missed(g,x);if(!l.length)return;const n=(+r.of||0)+1,name_=rname(r).replace(/: (once more|again)$/,'');
  putIn({...copy(raw.rounds.find(y=>y.id===r.id)),id:QZ.id(),name:`${name_.slice(0,46)}: ${n>1?'once more':'again'}`,spot:'again',of:n,eg:[],bonus:null,late:false,open:undefined,q:copy(l),rules:{...r.rules,now:true,again:true}});
}
// ---- Points given or taken with a reason: a head start, a forfeit, a prize for the best name
function givePoints(){
  const d=$('dlg'),back={};let to=[],n=1,why='';
  // What is taken back while this is open keeps its line
  const page=()=>{
    const given_=S.teams.flatMap(t=>Object.entries({...S.extra[t.id],...back[t.id]}).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,e])=>[t,k,e]));
    d.innerHTML=`<h2>Give or take points</h2><div class="acts" role="group" aria-label="Who to">${live().map(t=>`<button data-g="${esc(t.id)}" aria-pressed="${to.includes(t.id)}">${tick_(to.includes(t.id))}${esc(tname(t))}</button>`).join('')||`<p>No ${TMS} yet.</p>`}</div><div class="step"><button id="g-less" aria-label="One fewer">−</button><input id="g-n" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Points" value="${n}"><button id="g-more" aria-label="One more">+</button></div><label class="fld">What for? Everyone sees this with the scores<input id="g-w" maxlength="40" autocomplete="off" placeholder="Best team name" value="${esc(why)}"></label><p id="g-s" role="status"></p><div class="acts"><button id="yes" class="solid"></button><button id="no">Close</button></div>${given_.length?`<h3>Given so far</h3><ul class="given">${given_.map(([t,k,e])=>{const out=!S.extra[t.id]?.[k];return`<li class="${out?'gone':''}"><span>${esc(tname(t))}: ${signed(e.n)}${e.why?`, ${esc(e.why)}`:''}</span><button data-u="${esc(t.id)}/${esc(k)}">${out?'Undo':'Take back'}</button></li>`}).join('')}</ul>`:''}`;
    const say_=()=>{$('yes').textContent=n<0?`Take ${-n} away`:`Give ${n}`},set=v=>{n=Math.max(-999,Math.min(999,v));$('g-n').value=n;say_()};say_();
    $('g-less').onclick=()=>set(n===1?-1:n-1);$('g-more').onclick=()=>set(n===-1?1:n+1);$('g-n').oninput=()=>{const v=num($('g-n').value.replace('−','-'));if(v){n=Math.max(-999,Math.min(999,v));say_()}};$('g-w').oninput=()=>{why=$('g-w').value};
    d.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const i=b.dataset.g;to=to.includes(i)?to.filter(x=>x!==i):[...to,i];page();d.querySelector(`[data-g="${CSS.escape(i)}"]`).focus()});
    d.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const [t,k]=b.dataset.u.split('/');if(S.extra[t]?.[k]){(back[t]||={})[k]=S.extra[t][k];delete S.extra[t][k]}else (S.extra[t]||={})[k]=back[t][k];redrawAll();page();d.querySelector(`[data-u="${CSS.escape(b.dataset.u)}"]`)?.focus()});
    $('no').onclick=()=>d.close();
    $('yes').onclick=()=>{
      if(!to.length){$('g-s').textContent='Press who it’s for first.';return}const k=QZ.id(6),l=to;for(const t of l)(S.extra[t]||={})[k]={n,why:why.trim(),b:S.led.at||''};
      d.close();redrawAll();oops(`${signed(n)} for ${l.map(i=>tname(S.teams.find(t=>t.id===i))).join(' and ')}.`,()=>{for(const t of l)delete S.extra[t]?.[k];redrawAll()});
    };
  };
  page();if(!d.open)d.showModal();
}
// ---- Two teams become one: everyone in the first moves to the second, which keeps the better points of the two in each round
function joinTeams(a){
  const d=$('dlg');d.innerHTML=`<h2>Join ${esc(a.n)} with…</h2><p>They become one team, with the better score of the two in each round.</p><div class="acts">${S.teams.filter(t=>t!==a&&t.n.trim()).map(t=>`<button data-b="${esc(t.id)}">${esc(t.n)}</button>`).join('')}</div><div class="acts"><button id="no">Cancel</button></div>`;
  $('no').onclick=()=>d.close();if(!d.open)d.showModal();
  d.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{d.close();oneTeam(a.id,x.dataset.b)});
}
// who: only this person goes, unless nobody else is in the team
function oneTeam(aid,bid,who){
  const go_=who_=>{
    onHere=null;const a=S.teams.find(t=>t.id===aid),b=S.teams.find(t=>t.id===bid);if(!b)return;
    if(who&&(!a||who_.some(id=>id!==who)))return tell({sides:[{id:bid,n:b.n,who:[who]}]});if(!a)return;const was=copy([S.teams,S.extra,S.only]);
    for(const c of COLS){const m=cell(a,c),n=cell(b,c);if(m>n)b.p[c.id]=String(m)}
    if(S.extra[aid]){S.extra[bid]={...S.extra[aid],...S.extra[bid]};delete S.extra[aid]}for(const k in S.only)S.only[k]=[...new Set(S.only[k].map(i=>i===aid?bid:i))];
    if(phones&&!trial)tell({sides:[{id:bid,n:b.n,who:['t:'+aid,'t:'+bid]}]});
    const list_=()=>{if(!$('names').hidden)names(-1)};S.teams=S.teams.filter(t=>t!==a);redrawAll();list_();
    oops(`${a.n} is now part of ${b.n}.`,()=>{[S.teams,S.extra,S.only]=was;redrawAll();list_();if(phones&&!trial&&who_.length)tell({sides:[{id:aid,n:a.n,who:who_}]})});
  };
  if(!phones||trial)return go_([]);let done=false;const end=l=>{if(!done){done=true;go_(l)}};onHere=m=>end((m.people||[]).filter(p=>p.team===aid).map(p=>p.id));tell({here:true});setTimeout(()=>end([]),2500);
}
// Presses in the notes that change something. True when it was one of them
function changeClick(e){
  const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
  if(d.fix!==undefined){const [rid,i]=d.fix.split('/'),id=rid.replace(/^b-/,''),r=R.find(r=>r.id===id);edit(id,rid===id?`q/${rawAt(r,+i)}`:'bonus/0');return true}
  if(d.drop!==undefined){const [rid,i]=d.drop.split('/'),on=!S.drop[rid]?.[i];undoably(on?'That question counts for nobody.':'That question counts again.',['drop'],()=>{const o=S.drop[rid]||={};if(on)o[i]=1;else delete o[i]});return true}
  if(d.tap!==undefined){const n=tname(S.teams.find(t=>t.id===d.tap)),on=!(S.marks[d.tap]?.[d.r]?.[d.q]>0);undoably(on?`${n} got it.`:`${n} didn’t get it.`,['marks','fin'],()=>{const m=(S.marks[d.tap]||={})[d.r]||={};if(on)m[d.q]=1;else delete m[d.q];(S.fin[d.r]||={})[d.q]=1});return true}
  if(d.play!==undefined){const id=R[P[S.p].r].id,l=S.only[id]||[];S.only[id]=l.includes(d.play)?l.filter(x=>x!==d.play):[...l,d.play];redrawAll();return true}
  return false;
}

// ---- Reactions from players, shown beside what they see for a few seconds
function cheer({k,n}){
  const r=QZ.REACT?.[k];if(!r||trial||unseen)return;const b=$('cheer'),old=[...b.children].find(e=>e.dataset.k===String(k));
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
// no: teams that have passed it on. In a quiz that runs itself it is somebody who is here, with something to read the words on that the others can't see, and nobody who wrote the question while there is anybody else
function actor(no=[]){
  const [g,x]=here(),all=named().filter(t=>!isOwn(t,R[g.r]||{}));let l=all.filter(t=>!no.includes(t.id));if(turns_()&&R[g.r]&&!g.x){
    const [rid,i]=spotOf(g,x),some=(l,f)=>{const m=l.filter(f);return m.length?m:l},on=all.filter(isHere);l=l.filter(isHere);if(!l.length){if(no.length)return null;l=all}
    l=some(some(some(l,t=>on.some(o=>o.id!==t.id&&!hers(o,rid,i))),t=>!hers(t,rid,i)),t=>!far.has(t.id));
  }
  const n=t=>Object.values(S.turns).flatMap(o=>Object.values(o)).filter(x=>x===t.id).length;
  return l.find(t=>t.id===chosen)||l.reduce((a,t)=>!a||n(t)<n(a)?t:a,null);
}
// Whether only one team is left in a round that knocks teams out, with questions still to come
function won(g,x){
  const r=R[g.r];if(g.t!=='round'||x.k!=='q'||!shown||!r.rules?.out||S.i>=steps(g).length-1)return false;
  const l=named().filter(t=>!isOwn(t,r)),out=outs(ridOf(g),x.i+1);return l.length>1&&l.filter(t=>!out.includes(t.id)).length===1;
}
const lastOf=()=>!S.how&&S.i>=steps(P[S.p]).length-1||won(...here())||allDone();
// Whether every team has answered every question of the round on the screen, with only the page of all its questions still to come. That page is passed over then. Not in a quiz from before `how`
function allDone(){
  const [g,x]=here(),r=R[g.r];if(older()||!phones||hand||S.brk||S.how||S.again.id||S.last.ids||g.t!=='round'||x.k!=='q'||!r||r.hid||steps(g)[S.i+1]?.k!=='all'||shown)return false;const n=P[after_(S.p)];if(n?.t!=='answers'||n.r!==g.r)return false;
  const l=awaited(named().filter(t=>!isOwn(t,r)&&!outs(r.id,0).includes(t.id)));return!!l.length&&l.every(t=>QS(r.id).every((q,i)=>!forHand(q)||in_(t,r.id,i)||hers(t,r.id,i)))&&!l.every(t=>QS(r.id).every((_,i)=>hers(t,r.id,i)));
}
// Where a part of the running order begins: answers that follow their own round go straight to the first of them when there is nothing to mark
const startOf=p=>{const g=P[p],was=P[S.p],l=g?steps(g):[];return!older()&&phones&&g?.t==='answers'&&was.t==='round'&&was.r===g.r&&!R[g.r].hid&&l[0]?.k==='title'&&l.length>1&&!unchecked(R[g.r].id)?1:0};
// Scores that are all in go up as soon as they are reached. The table is behind Enter points
// Whether its leaderboard is something to show by itself: not a secret, nor what the winners' show gives
const boards=g=>g.t==='scores'&&!secret_(g)&&!(g.last&&z.win?.on)&&scored();
const plainly=g=>!older()&&phones&&g.t==='scores'&&!g.last&&!secret_(g)&&z.scores!=='never'&&!unmarked()&&scored();
// What a question still has to do, in order, before the answer or the next question
function duty(g,x){
  const q=asked_(g,x);if(!q||!(g.t==='round'||g.t==='bonus'))return'';
  const [rid,i]=spotOf(g,x),k=kindOf(q),eg=x.k==='eg',fin=!eg&&!!S.fin[rid]?.[i],live=!eg&&phones&&!fin,todo=w=>!passed.has(w);
  if(q.y&&!eg&&k.buzz&&phones&&S.buzz.who)return'right';
  if(q.y&&!shown){
    if(live&&k.secret&&!S.act.id&&todo('send')&&actor())return'send';
    if(live&&k.secret&&S.act.id&&!S.act.go&&!(S.act.s&&k.first&&phasesOf(q).includes('vote'))&&todo('start'))return'start';
    if(live&&k.buzz&&!S.buzz.id&&todo('buzz'))return'buzz';
    if(!fin&&S.stage<stagesOf(q)&&todo('stage')&&!(k.buzz&&phones&&S.buzz.id&&!rivals().length))return'stage';
    const l=phasesOf(q);if(!eg&&phones&&!(k.live&&entriesOf(rid,i).length>1)&&!(S.act.s&&k.hit)){if(!S.phase&&l.includes('show')&&todo('show')&&(g.t==='bonus'||closes(R[g.r])==='q'))return'show';if(S.phase!=='vote'&&l.includes('vote')&&todo('vote'))return'vote'}
  }
  if(shown&&todo('again')&&missed(g,x).length)return'again';
  return g.t==='round'&&x.k==='q'&&straight(R[g.r])&&!shown?'reveal':'';
}
// The big button's words for each of them
const DO={
  send:()=>`Send the words to ${nameById(actor()?.id)}`,start:()=>'Start the countdown',buzz:()=>'Open the buzzers',right:()=>'Right',
  stage:(g,x)=>kindOf(asked_(g,x)).more||'Show more',show:()=>'Show the answers',vote:(g,x)=>unsaid(...spotOf(g,x))?'Choose the fib first':kindOf(asked_(g,x)).secret?'Let the others guess':'Start the vote',mix:()=>'Mix the teams',
  tie:()=>'Settle it with a tie-break',again:(g,x)=>{const n=missed(g,x).length;return n===1?'Ask the missed one again':`Ask the ${inWords(n)} missed ones again`},last:()=>'Last chance'
};
// Nothing more can be answered on this question
function shutNow(rid,i){makeSure(rid);settled(rid,i);if(QS(rid)[i]?.y&&kindOf(QS(rid)[i]).even)(S.even[rid]||={})[i]=1;(S.fin[rid]||={})[i]=1;if(straight(R.find(r=>r.id===rid)||{}))S.fin[rid].given=1;if(S.buzz.on){S.buzz.on=false;tell({buzzer:{on:false}})}if(S.act.id)tell({secret:null});S.tend=S.tlen=0}
function openBuzzers(out=S.buzz.out||[],who=''){S.buzz={on:true,id:Math.max(tnow(),(S.buzz.id||0)+1),who,out};tell({buzzer:{on:!who,out:[...new Set([...out,...outs(...spotOf(...here()))])],id:S.buzz.id}})}
function doing(k){
  const [g,x]=here(),[rid,i]=spotOf(g,x),q=asked_(g,x);disarm();
  if(k==='mix')return mixing();if(k==='last')return lastChance();
  if(k==='right')return right();
  if(k==='tie')return tieBreak();if(k==='again')return askAgain();
  if(k==='vote'&&unsaid(rid,i)){const b=$('priv').querySelector('.r-first [data-fix]');b?.scrollIntoView({block:'center'});return b?.focus()}
  // In a quiz that runs itself every stage has a countdown of its own
  if(k==='stage'){S.stage++;if(S.auto.on&&String(S.tfor||'').startsWith('self/'))S.tend=S.tlen=S.tlead=0}
  if(k==='buzz')openBuzzers();
  if(k==='send'){const t=actor();if(S.words[rid])delete S.words[rid][i];S.act={id:t.id,...(turn_(kindOf(q))?{s:1,at:tnow()}:{})};(S.turns[rid]||={})[i]=t.id;deal()}
  if(k==='start'&&S.act.s)beginTurn();else if(k==='start'){S.act.go=1;S.tlen=+(q.secs||R[g.r].rules?.secs||q.x?.secs||kindOf(q).secs)||60;S.tend=tnow()+S.tlen*1000}
  // With no answers there is nothing to show or vote on
  if((k==='show'||k==='vote')&&!S.phase&&(!entriesOf(rid,i).length||k==='vote'&&turns_()&&kindOf(q).voted&&entriesOf(rid,i).length<2)){passed.add('show');passed.add('vote');return draw()}
  if(k==='show'||k==='vote'){shutNow(rid,i);S.phase=k;if(S.act.s)S.act.s=3}
  draw();
}
// Marks given with a press, which can be taken back together with whatever the press did
function award(l,n){
  const [g,x]=here(),[rid,i]=spotOf(g,x);
  undos.push({r:rid,q:i,l:l.map(([t])=>[t,S.marks[t]?.[rid]?.[i]]),n,back:copy({fin:S.fin,act:S.act,shown,buzz:S.buzz})});
  for(const [t,v] of l)((S.marks[t]||={})[rid]||={})[i]=v;
}
const giveIt=()=>{const [g,x]=here();if(canShow&&!shown)return reveal();const [rid,i]=spotOf(g,x);if(g.t==='bonus')shutNow(rid,i);draw()};
// In a quiz that runs itself nobody hears an answer, so whoever buzzes first types it, and has TYPING seconds, or more while the letters are still coming, up to MOST. It is right or wrong by itself, and after a wrong one, or none, the buzzer opens again for the others
const SLOW=45000;let slowed={};
const TYPING=25,MOST=75,types_=()=>!!S.auto.on&&phones&&!trial,typing_=()=>types_()&&!!S.buzz.who&&!shown;
// What the one who buzzed has sent, and whether it was passed on. had: what was there before the buzz
const sent_=()=>{const t={id:S.buzz.who},[rid,i]=spotOf(...here());return`${later_(t,rid,i)?1:0}/${said(t,rid,i)}`};
function letters_(m){
  // While letters still come, from a phone's keyboard or one by one from a remote, the countdown isn't let run out, up to SLOW more than it had
  if(m.w&&types_()&&!S.auto.paused&&S.tend&&!typing_()&&takes_(frame,m.r,+m.q)&&S.tfor==='self/'+selfTurn()){const now=tnow(),k=S.tfor;if(slowed.k!==k)slowed={k,to:S.tend+SLOW};const to=Math.min(now+(m.w===2?12000:9000),slowed.to);if(S.tend-now<(m.w===2?8000:6000)&&to>S.tend+1500){if(S.auto.next)S.auto.next=Math.max(S.auto.next,to+900);S.tend=to;S.tlen=Math.max(S.tlen,Math.ceil((to-now)/1000));save();draw()}return}
  if(!typing_()||m.team!==S.buzz.who||!m.w||!S.tend||S.auto.paused)return;const now=tnow(),to=Math.min(now+12000,(S.buzz.from||now)+MOST*1000);if(S.tend-now<8000&&to>S.tend+1500){S.tend=to;S.tlen=Math.max(S.tlen,Math.ceil((to-now)/1000));save()}}
function judged(){
  const [g,x]=here(),[rid,i]=spotOf(g,x),q=asked_(g,x),t=S.teams.find(t=>t.id===S.buzz.who);if(!t||!q)return;const v=said(t,rid,i),a=[q.x?.a,q.or].filter(Boolean).join(' / '),T=QZ.typed;
  v&&(T.typed(R[g.r]?.rules,v,a,q.t)||T.enough(v,a)||T.sense(v,a)||T.whole(v,a)||T.close(v,a)||T.kin(v,a))?right():wrong();
}
function right(){const t=S.buzz.who;if(!t||ask_('right'))return;award([[t,1]],nameById(t));S.buzz.who='';S.buzz.by=t;giveIt()}
function wrong(){
  const t=S.buzz.who;if(!t||ask_('wrong'))return;const [rid,i]=spotOf(...here()),v=typing_()?{n:nameById(t),v:said({id:t},rid,i).slice(0,60),...(later_({id:t},rid,i)?{pass:1}:{})}:null;if(v)S.tend=S.tlen=0;moved=tnow();award([[t,0]],nameById(t));S.buzz.who='';S.buzz.out=[...(S.buzz.out||[]),t];
  if(!shown){if(rivals().length)openBuzzers();else{S.buzz.on=false;tell({buzzer:{on:false}})}if(v)S.buzz.said=v}draw();
}
function buzzed(m){
  if(!mine()||!S.buzz.on||S.buzz.who||S.buzz.by||!rivals().some(t=>t.id===m.id)||(m.race!==undefined&&String(m.race)!==String(S.buzz.id)))return;
  S.buzz.who=m.id;S.buzz.ms=m.ms;S.tend=S.tlen=0;if(typing_()){S.tlen=TYPING;S.tend=tnow()+TYPING*1000;S.buzz.from=tnow();S.buzz.had=sent_()}if(!inside)safe(()=>QZ.fx?.('buzz'));$('heard').textContent=`${nameById(m.id)} buzzed first`;draw();
}
// ---- A turn in a quiz that runs itself. Nobody is there to send the words, hear the guesses or say when to stop
// S.act holds it: {id: who is up, s: 1 while they get ready or, in a kind where they answer first, answer, 2 while the others have a go, and 3 once they vote, at: when that began, no: who has had the turn and passed it on, by: which of them said so themselves, p: the name of the last one, l: the latest guesses, [team, name, words, or '' for the ones that would give it away, 1 right 2 close 0 wrong], k: how many there have been, h: the last guess of each team that has been looked at, t: when that was}
// Whoever is up has READY to begin, or BEGUN to begin answering and then WRITE to finish. After that it is somebody else's turn, and when nobody is left it begins by itself. A team that hasn't guessed for STUCK may be left behind by the others
const READY=25000,BEGUN=35000,WRITE=90000,STUCK=25000,turns_=()=>!!S.auto.on&&phones&&!trial,turn_=k=>turns_()&&!!k.secret&&!!k.input,isHere=t=>!hereNow||hereNow.has(t.id)&&still_(t);
const turnFor=(q,r)=>1000*(+q.secs||Math.max(+r?.rules?.secs||0,Math.round((kindOf(q).turn||60)*Math.min(2,Math.max(1,pace().think/20000)))));
// Everyone who is guessing: not whoever is up, and nobody who wrote the question
const guessers=(rid,i)=>awaited(named().filter(t=>t.id!==S.act.id&&!isOwn(t,R[here()[0].r])&&!outs(rid,i).includes(t.id)&&!hers(t,rid,i))),hasIt=(t,rid,i)=>S.marks[t.id]?.[rid]?.[i]>0;
function beginTurn(){const [g,x]=here(),ms=turnFor(asked_(g,x),R[g.r]);S.act={...S.act,go:1,s:2,at:tnow(),h:{},t:{}};S.tlen=Math.round(ms/1000);S.tend=tnow()+ms}
// The turn goes to somebody else. said: whoever had it asked for that
function passOn(said_){
  const [g,x]=here(),[rid,i]=spotOf(g,x),k=kindOf(asked_(g,x)),was=S.act.id,no=[...(S.act.no||[]),was],by=[...(S.act.by||[]),...(said_?[was]:[])];(S.turns['-'+rid]||={})[i+'/'+no.length]=was;
  const t=actor(no),back=t?null:k.first?null:named().find(t=>no.includes(t.id)&&!by.includes(t.id)&&isHere(t)),to=t||back;tell({secret:null});if(half[was]?.[rid])delete half[was][rid][i];
  if(!to){S.act={};delete S.turns[rid]?.[i];return giveIt()}
  S.act={id:to.id,s:1,at:tnow(),no,by,p:nameById(was)};S.turns[rid][i]=to.id;deal();if(back)beginTurn();draw();
}
// Looks at the guesses that have come since the last look. A wrong one is shown to everybody, a close one only as close
function hear_(){
  if(S.act.s!==2||shown)return false;const [g,x]=here(),q=asked_(g,x),k=q&&kindOf(q);if(!k?.hit)return false;const [rid,i]=spotOf(g,x);let new_=false;
  for(const t of guessers(rid,i)){
    const v=said(t,rid,i);if(!v||v[0]==='▸'||!in_(t,rid,i)||S.act.h?.[t.id]===v||hasIt(t,rid,i))continue;const m=safe(()=>k.hit(q,v),0);(S.act.h||={})[t.id]=v;(S.act.t||={})[t.id]=tnow();new_=true;
    if(m===1)((S.marks[t.id]||={})[rid]||={})[i]=1;S.act.l=[...(S.act.l||[]),[t.id,t.n,m?'':v.slice(0,48),m]].slice(-8);S.act.k=(S.act.k||0)+1;
  }
  return new_;
}
// The turn is over: a guess that wasn't right is wrong, and nobody has to mark it
function settled(rid,i){if(S.act.s!==2||!kindOf(QS(rid)[i]).hit)return;hear_();for(const t of named())if(t.id!==S.act.id&&said(t,rid,i)&&!former(t,rid,i)&&S.marks[t.id]?.[rid]?.[i]===undefined)((S.marks[t.id]||={})[rid]||={})[i]=0}
// What players are told of it
function turned_(q,rid,i,k){
  const a=S.act,o={team:a.id,n:nameById(a.id)},l=a.s&&listOf(q);if(!a.s||a.s>2||shown)return o;const v=l?gave({id:a.id},rid,i).replace(/^▸+/,''):'';
  return{...o,s:a.s,...(a.p?{p:a.p}:{}),...(a.k?{l:a.l,k:a.k}:{}),...(k.hit&&a.s===2?{g:named().filter(t=>hasIt(t,rid,i)).map(t=>t.id)}:{}),...(l&&a.s===2?{w:l.filter((_,j)=>v[j]==='y'),of:l.length}:{})};
}
// Whether whoever is up has begun to answer first, and whether they have finished
const upDid=()=>{const [g,x]=here(),[rid,i]=spotOf(g,x),k=kindOf(asked_(g,x)),t={id:S.act.id},v=said(t,rid,i).replace(/^▸+/,'').trim();return{on:!!v,done:!!v&&in_(t,rid,i)&&!k.lacks?.(gave(t,rid,i))}};
// Whether the turn has nothing left to wait for. left: takes the ids of the teams still guessing
function turnOver(left){
  const [g,x]=here(),[rid,i]=spotOf(g,x),q=asked_(g,x),k=kindOf(q),id=S.act.id;if(nobody[id]===1)return true;if(S.act.s===1)return!!k.first&&upDid().done;
  if(k.hit){const l=guessers(rid,i),no=l.filter(t=>!hasIt(t,rid,i)&&!later_(t,rid,i));left?.push(...no.map(t=>t.id));return!no.length}
  const l=listOf(q),v=l&&gave({id},rid,i).replace(/^▸+/,'');return l?l.every((_,j)=>v[j]==='y'):null;
}
// Those still guessing when all the others have it, once none of them has tried anything for a while, and when that is
function stuck(){const l=[];if(S.act.s!==2||shown||!kindOf(asked_(...here())).hit||turnOver(l)||!l.length||l.length>=guessers(...spotOf(...here())).length)return{l:[],at:Infinity};return{l,at:Math.max(S.act.at,...l.map(id=>S.act.t?.[id]||0))+STUCK}}
const ownTurn=(g,x)=>[R[g.r]?.id,x.i,S.phase].join('/');
// A round's own countdown starts with each question, once anything to play has been played
function countIn(g,x){
  if(boss&&S.auto.on===undefined&&z.auto?.on)S.auto=own_();
  // Whoever made a quiz that runs itself plays too, until they say otherwise here, or have said in its form that they don't
  if(boss&&!trial&&!inside&&along===(z.plays===false)&&z.auto?.on&&S.auto.on&&S.p===0&&!flag(ALONG+'-chosen')&&phones){along=!along;setFlag(ALONG,along)}
  const q=asked_(g,x),u={...R[g.r]?.rules,...(+q?.secs?{secs:+q.secs}:{})};if(g.t!=='round'||x.k!=='q'||hand||S.brk||shown||S.tend||S.again.id||held(ridOf(g))===1||!(u.secs||u.speed))return;
  const k=kindOf(q),at_=ownTurn(g,x);if(S.tfor===at_||S.tfor==='self/'+selfTurn()||k.secret||(k.buzz&&!S.buzz.id)||(isClip(media(q))&&!clipAt)||(S.fin[R[g.r].id]?.[x.i]&&S.phase!=='vote'))return;
  S.tfor=at_;S.tlen=Math.max(+u.secs||20,turns_()&&!+q.secs&&!S.phase?leastOf(q):0);S.tend=tnow()+S.tlen*1000;
}
// When the time for a question is up, nothing more is taken
function timeUp(){
  // The last chance is over: what stayed open closes
  if(S.last.ids&&!S.last.shut&&S.tend&&mine()&&tnow()>=S.tend+1200){for(const id of S.last.ids)S.keep[id]=0;S.last.shut=1;S.tend=S.tlen=0;return draw()}
  if(S.last.ids||S.again.id)return;
  const [g,x]=here(),u={...R[g.r]?.rules,...(+asked_(g,x)?.secs?{secs:1}:{})},rid=ridOf(g);if(!mine()||S.brk||hand||g.t!=='round'||x.k!=='q'||!S.tend||S.phase||shown||!(u.secs||u.speed)||held(rid)===1||S.fin[rid]?.[x.i]||tnow()<S.tend+1200)return;
  if(S.buzz.who)return;if(kindOf(asked_(g,x)).secret)return;const end=S.tend,len=S.tlen;shutNow(rid,x.i);S.tend=end;S.tlen=len;draw();
}
const chip=(k,t,on,more='')=>`<button data-${k}="${esc(t.id)}" ${on===undefined?'':`aria-pressed="${on}"`} ${more}>${esc(t.n)}</button>`;
const undoIt=()=>undos.length&&!shown?`<button id="unmark">Undo: ${esc(undos.at(-1).n)}</button>`:'';
// The lines of the entry of the team that is up, when it hasn't said which of them the others are looking for
const unsaid=(rid,i)=>{const t=S.teams.find(t=>t.id===S.act.id),q=QS(rid)[i],k=kindOf(q);return t&&k.choose?safe(()=>k.choose(gave(t,rid,i)),null):null};
function panels(g,x,q,rid,i){
  if(!q?.y||!phones||x.k==='eg')return'';const k=kindOf(q),asking=g.t==='round'||g.t==='bonus',fin=S.fin[rid]?.[i];let h='';
  if(k.buzz&&asking&&S.buzz.id){
    const b=S.buzz,w=nameById(b.who),out=(b.out||[]).map(nameById),fast=b.ms>0?` in ${(b.ms/1000).toFixed(1)} seconds`:'';
    if(w)h+=`<section class="r-first"><h2>First to buzz${fast}</h2><p class="ask">${esc(w)}</p><p>${shown?'Were they right?':typing_()?'They’re typing their answer. It’s marked by itself.':'Hear their answer, then press Right or Wrong.'}</p></section>`;
    else if(b.on)h+=sec('Buzzers are open',`<p>${out.length?`Wrong so far: ${esc(out.join(', '))}. The others can still buzz.`:'Waiting for the first buzz.'}</p>${undos.length?`<div class="acts">${undoIt()}</div>`:''}<details data-keep="hand" ${kept.has('hand')?'open':''}><summary>Choose who was first</summary><div class="acts">${rivals().map(t=>chip('first',t)).join('')}</div></details>`);
    else if(!shown)h+=sec('Buzzers are closed',`<p>${b.by?`${esc(nameById(b.by))} got it.`:'Nobody got it.'}</p>${undos.length?`<div class="acts">${undoIt()}</div>`:''}`);
  }
  if(k.secret&&asking){
    const a=S.act.id||(shown&&listOf(q)?S.turns[rid]?.[i]:''),who_=actor(),scored=a&&S.marks[a]?.[rid]?.[i]!==undefined,again=S.act.go||shown?'':`<div class="acts"><button data-turn="">Choose another ${TM}</button></div>`;
    if(!a&&!fin&&who_)h+=sec('Whose turn is it?',`<div class="acts">${named().filter(t=>!isOwn(t,R[g.r])).map(t=>chip('turn',t,t.id===who_.id)).join('')}</div><p class="r-note">Only their screens get the words.</p>`);
    else if(a&&listOf(q)){
      const t=S.teams.find(t=>t.id===a),l=listOf(q),v=t?gave(t,rid,i).replace(/^▸+/,''):'';
      h+=`<section class="r-words"><h2>${esc(nameById(a))}: press each word as it’s guessed</h2><p class="big" role="status">${l.filter((_,j)=>v[j]==='y').length} of ${l.length}</p><div class="acts">${l.map((w,j)=>`<button data-word="${j}" data-r="${rid}" data-q="${i}" aria-pressed="${v[j]==='y'}">${tick_(v[j]==='y')}${cover&&!shown?`Word ${j+1}`:esc(w)}</button>`).join('')}</div>${again}</section>`;
    }
    else if(a&&!scored&&!k.input)h+=sec(S.act.go||shown?'Who got it?':`Up now: ${esc(nameById(a))}`,`<div class="acts">${named().filter(t=>t.id!==a).map(t=>chip('got',t)).join('')}<button data-got="">Nobody</button></div><p class="r-note">The ${TM} that got it and ${esc(nameById(a))} both score.</p>${again}`);
    else if(a&&!shown&&!S.phase&&unsaid(rid,i))h+=`<section class="r-first"><h2>${esc(nameById(a))} didn’t say</h2><p class="ask">Which one is the fib?</p><p>Ask them, then press it. It isn’t shown to anyone.</p><div class="acts">${unsaid(rid,i).map((t,j)=>`<button data-fix="${j}" data-r="${rid}" data-q="${i}">${esc(t)}</button>`).join('')}</div></section>`;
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
  // Answers that mean the same are counted together with two presses
  if(k.joins&&asking&&(shown||S.fin[rid]?.[i])){
    const l=safe(()=>QZ.tell(joined_(q,rid,i),entriesOf(rid,i),[]).r.l,[]),at=pairing.at===rid+'/'+i?pairing.t:'';if(l.length>1)h=sec('Do two of them mean the same?',`<p>${at?`Now press the one that means the same as “${esc(at)}”.`:'Press one, then the other. They count as one answer.'}</p><div class="acts">${l.map(o=>`<button data-same="${esc(o.t)}" data-r="${rid}" data-q="${i}" aria-pressed="${o.t===at}">${esc(o.t)} (${o.c})</button>`).join('')}</div>`)+h;
  }
  return h;
}
let pairing={};
// Presses inside those parts. True when it was one of them
function panelClick(e){
  const b=e.target.closest('button');if(!b)return false;const d=b.dataset,[g,x]=here();
  if(d.way!==undefined){chooseWay(d.way);return true}
  if(d.fix!==undefined){undoably('That’s the one they’re looking for.',['words'],()=>{(S.words[d.r]||={})[d.q]={fix:+d.fix}});return true}
  if(d.turn!==undefined){if(d.turn)chosen=d.turn;else{delete S.turns[ridOf(g)]?.[x.i||0];S.act={};tell({secret:null})}draw();return true}
  if(d.first!==undefined){buzzed({id:d.first});return true}
  if(d.got!==undefined){
    const a=S.act.id,l=named().filter(t=>t.id!==a).map(t=>[t.id,t.id===d.got?1:0]);award([...l,[a,d.got?1:0]],d.got?nameById(d.got):'nobody');giveIt();return true;
  }
  if(d.word!==undefined){const o=((S.words[d.r]||={})[d.q]||={});o[d.word]=b.getAttribute('aria-pressed')==='true'?0:1;stale();draw();return true}
  if(d.same!==undefined){
    const id=d.r+'/'+d.q,a=pairing.at===id?pairing.t:'';if(!a||a===d.same){pairing=a?{}:{at:id,t:d.same};draw();return true}
    pairing={};undoably(`“${a}” and “${d.same}” count as one.`,['same'],()=>{((S.same[d.r]||={})[d.q]||=[]).push([a,d.same])});return true;
  }
  if(d.off!==undefined){const o=((S.off[d.r]||={})[d.q]||={});if(o[d.off])delete o[d.off];else o[d.off]=1;large='';draw();return true}
  if(d.hush!==undefined){tell({hush:d.hush==='1'});return true}
  if(d.unsay!==undefined){tell({unsay:d.unsay});for(const m of msgs)if(String(m.id)===d.unsay)m.down=true;messages();return true}
  return false;
}

// A rehearsal of this quiz that got as far as a question
const TRIED='quiz-rehearsed-'+CODE;
// ---- The quiz running itself
const ALONG='quiz-along-'+CODE,ALOUD='quiz-aloud',flag=k=>{try{return!!localStorage.getItem(k)}catch{return false}},setFlag=(k,v)=>{try{v?localStorage.setItem(k,'1'):localStorage.removeItem(k)}catch{}};
let along=boss&&!trial&&flag(ALONG),spoken='',spokeAt=0,voice=flag(ALOUD);
// Whether someone has joined the quiz as a player in this browser
// Whether they play on this device: the players' page opens here, with these controls running out of sight inside it. apart: they play on another one, and this page only shows the quiz
let apart=flag(ALONG+'-apart');const playsHere=()=>along&&phones&&!apart&&boss&&!trial;
// Whoever made the quiz with themselves playing, and runs it by hand from these controls alone: their own answers are on the players' page, on this device too
const his_=()=>boss&&phones&&!trial&&!inside&&!S.auto.on&&(z.plays??!!z.auto?.on);
const plays_=()=>{try{const o=JSON.parse(localStorage.getItem('quiz-team-'+CODE));return!!(o?.id||o?.wait)}catch{return false}};
addEventListener('storage',e=>{if(e.key==='quiz-team-'+CODE&&S.p===0)draw()});
// This quiz goes in this browser's list with its key, however these controls were opened, so that the players' page here has Pause, Carry on and the controls as well
const listed=()=>{if(unseen||trial||practising)return;try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');if(l.some(q=>q.code===CODE&&q.key===KEY))return;localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:CODE,key:KEY,title:z.title,...(boss?{}:{n:called(role)})},...l]))}catch{}};
// Carry on was pressed here by somebody who plays on this device: their own screen comes back once the quiz goes on
let goback=false;
const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,hidden_=()=>along&&!!S.auto.on;
// What becomes of the questions that whoever made the quiz wrote, for somebody who plays too, with the other way beside it
function writes_(){
  const l=R.filter(r=>!r.hid&&(r.by||'main')==='main').flatMap(r=>[...r.q.map((_,i)=>[r.id,i]),...(r.bonus?.t?[['b-'+r.id,0]]:[])]),n=l.filter(([rid,i])=>wrote(rid,i)).length;if(!n)return'';
  const own=n===l.length?n===1?'the question':`all ${n} questions`:n===1?'one of the questions':`${n} of the ${l.length} questions`;
  return z.wrote==='skip'?`<p>You wrote ${own}. ${n===1?'That one doesn’t':'Those don’t'} count for you: you get what the others got on average.</p><div class="acts"><button data-count="count">Count my own questions too</button></div>`:z.wrote==='fun'?'':`<p>You wrote ${own}, and ${n===1?'it counts':'they count'} for you like the rest.</p><div class="acts"><button data-count="skip">Don’t count my own questions</button></div>`;
}
addEventListener('click',e=>{const w=e.target.closest?.('[data-count]')?.dataset.count;if(w)count_(w)});
const count_=w=>change(q=>{q.wrote=w}).then(()=>{if($('dlg').open)wayPage();draw()}).catch(()=>{});
const ways=()=>`<div class="ways" role="group" aria-label="Who runs the quiz">${[['me','I do'],['self','It runs itself'],['play','It runs itself and I play']].map(([k,t])=>`<button data-way="${k}" aria-pressed="${k===(S.auto.on?along?'play':'self':'me')}">${t}</button>`).join('')}</div>${S.auto.on?`<p>${along?playsHere()?`You play on this ${slimPage.matches?'phone':'page'}, like everybody else, with Back, Pause, Next and Go to… at the foot.</p><p>${serves?`<b>The quiz goes on by itself</b>, even if ${slimPage.matches?'your phone goes to sleep':'you close the page'}.`:'<b>The quiz runs from here.</b> If you close the page or the screen goes off, it stops for everyone, and carries on where it was when you come back.'}`:'This device shows only what players see, with Back, Pause, Next and Go to….'+(phones?' Play on another one.':' Type in the points at each Scores screen.'):phones?`It asks, waits, gives the answers and adds up. Go on early or pause whenever you like${serves?', or close this page: it goes on without you':''}.`:'It asks, waits and gives the answers. At each Scores screen you have two minutes to type in the points.'}${along&&!playsHere()&&!serves?' <b>The quiz runs from here</b>, so leave this page open.':''}</p>${along&&phones&&!inside?`<label class="r-tick"><input type="checkbox" id="apart" ${apart?'checked':''}> I’ll play on another device, such as the television. This one keeps Back, Pause and Next</label>`:''}`:''}${along&&phones&&S.auto.on?writes_():''}${canSpeak&&(S.auto.on||voice||$('dlg').open)?`<label class="r-tick"><input type="checkbox" id="speak" ${voice?'checked':''}> Read the questions aloud on this device</label>`:''}`;
const chooser=()=>boss&&!inside&&!practising?sec('Who runs the quiz?',ways()):'';
// One line of it once it has been answered, in the form that made the quiz or here on another day. Change opens it, and it stays open until Done
let wayOpen=!(typeof z.plays==='boolean'||flag(ALONG+'-chosen'));const WAY=()=>S.auto.on?along?'It runs itself and I play':'It runs itself':'I run the quiz';
const way_=()=>!boss||inside?'':wayOpen?sec('Who runs the quiz?',ways()+(typeof z.plays==='boolean'||flag(ALONG+'-chosen')?'<div class="acts"><button data-wayfold>Done</button></div>':'')):`<section class="way"><b>${WAY()}</b><button data-wayfold aria-label="Change who runs the quiz">Change</button>${S.auto.on&&ready&&!serves&&!unseen?'<p>The quiz runs from here, so leave this page open.</p>':''}</section>`;
addEventListener('click',e=>{if(!e.target.closest?.('[data-wayfold]'))return;wayOpen=!wayOpen;draw();$('priv').querySelector(wayOpen?'.ways [aria-pressed=true]':'[data-wayfold]')?.focus({preventScroll:!wayOpen})});
function chooseWay(k){
  along=k==='play';if(!trial){setFlag(ALONG,along);setFlag(ALONG+'-chosen',true)}S.auto=k==='me'?{on:false}:own_({key:''});if(k==='me')S.tend=S.tlen=0;
  if($('dlg').open)wayPage();draw();
}
function wayPage(){
  if(!$('dlg').open)$('dlg').showModal();
  $('dlg').innerHTML=`<h2>Who runs the quiz?</h2>${ways()}<div class="acts"><button id="no" class="solid">Done</button></div>`;$('no').onclick=()=>{$('dlg').close();if(playsHere()&&!inside&&S.p>0)goPlay()};
  $('dlg').querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>chooseWay(b.dataset.way));$('no').focus();
}
$('selfrun').onclick=wayPage;
addEventListener('change',e=>{if(e.target.id==='apart'){apart=e.target.checked;setFlag(ALONG+'-apart',apart);if($('dlg').open)wayPage();return draw()}if(e.target.id!=='speak')return;voice=e.target.checked;setFlag(ALOUD,voice);if(voice)say('This is how the questions will sound.');else speechSynthesis.cancel()});
// Opens the players' page in place of this one. start: the quiz begins as soon as they have joined
function goPlay(start){save();try{if(start)sessionStorage.setItem('quiz-start-'+CODE,Date.now())}catch{}setTimeout(()=>{location.href='./#'+CODE},150)}
// Inside the players' page: what these controls are doing, for the line at its foot, and what is pressed there
let toldUp='',waitsFor='';
function tellUp(){
  if(!inside||parent===window)return;const [g]=here(),a=S.auto,on_=!!a.on&&mine()&&!S.brk&&g.t!=='hold'&&g.t!=='board';
  const m={running:on_,run:{on:!!a.on,...(first_()?{first:1}:{}),keep:playsHere(),serves,at:S.brk?'brk':['hold','board'].includes(g.t)?g.t:'',paused:!!a.paused,...(noRoom_()?{full:full.until}:{}),say:on_?$('when').textContent:'',n:on_&&!a.paused&&a.next?Math.max(0,Math.ceil((a.next-tnow())/1000)):0,who:mine()?'':called(turn()),mark:!!a.on&&phones?owing().reduce((n,[id])=>n+unchecked(id),0):0,ready,mix:owed==='mix'?1:0,near:nearly(),...(waitedOn()?{wait:1}:{})}},t=JSON.stringify(m);
  if(t!==toldUp){toldUp=t;parent.postMessage(m,location.origin)}
}
const pressed={
  // The part of the last page about the next quiz
  following(){const b=document.querySelector('[data-un=next]');b?.scrollIntoView({block:'center'});b?.focus({preventScroll:true})},
  start(){if(!ready){waitsFor='start';return}if(P[S.p].t!=='hold')return;if(!S.auto.on)S.auto=own_({key:''});draw();if(owed==='mix'){parent.postMessage({open:1},location.origin);return mixing()}moved=0;next_()},
  pause:()=>pausing(),skip(){if(!S.brk)$('hop').onclick()},back(){if(S.brk&&!ask_('next')){S.brk=false;draw()}},// Both are asked for over the results too, once those are open
  mark(){U?.shut();markOpen();fromUp=true},reported(){U?.shut();RP?.open();fromUp=true},places(){U?.shut();places();fromUp=true},
  // These controls are out of sight again. A question about where to go is answered with staying here, and Go to… begins at its list the next time. Any other stays open
  left(){if($('dlg').open&&$('dlg').firstElementChild?.dataset.about==='place')$('no').click();$('goto').hidden=true;fromUp=false},results(){U?.open()},judge,count(){count_('count')}
};
// An answer that nobody has marked, for whoever made the quiz to judge while they play: to the newest question first, which players are looking at. Only of questions whose answer players have been shown
const seenAt=rid=>rid.startsWith('b-')?at('reveal',R.findIndex(r=>'b-'+r.id===rid)):given(R.findIndex(r=>r.id===rid));
function nearly(){
  if(!phones||!S.auto.on||z.scores==='never')return null;
  for(const rid of Object.keys(S.seen).sort((a,b)=>seenAt(b)-seenAt(a))){if(!owns(rid))continue;for(const i of Object.keys(S.seen[rid]).reverse()){const q=QS(rid)[i];if(!q||S.drop[rid]?.[i])continue;const l=named().filter(t=>markOf(t,rid,+i)===null);if(!l.length)continue;
    const s=reply(l[0],rid,+i),w=wordsOf(q,rid,+i,s),same=w?l.filter(t=>norm(wordsOf(q,rid,+i,reply(t,rid,+i)))===norm(w)):[l[0]],sh=shareOf(q,s);return{r:rid,q:+i,ids:same.map(t=>t.id),n:QZ.typed.some(same.map(t=>t.n)),v:w,h:w?'':inside_(q,rid,+i,s),a:String(QZ.typed.right(q)||''),m:[sh,sh/2,0],left:l.length}}}
  return null;
}
function judge({r,q,ids,m}){
  const l=(ids||[]).filter(id=>S.teams.some(t=>t.id===id)).map(t=>[t,S.marks[t]?.[r]?.[q]]);for(const [t] of l){const o=(S.marks[t]||={})[r]||={};if(m===null)delete o[q];else o[q]=+m}
  save();notesOnly();
}
let fromUp=false;
if(inside&&parent!==window)addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||!e.data)return;const d=e.data;if(d.ended&&d.ended===clipAt){clipAt=-clipAt;return draw()}if(Object.prototype.hasOwnProperty.call(pressed,d.do))pressed[d.do](d);tellUp()});
// Of several pages of this quiz in one browser, one takes the steps: the one in sight, or the first
const RUNNER='quiz-runner-'+CODE,ME=QZ.id(6);
function leads(){
  const now=Date.now(),seen_=!document.hidden;let r=null;try{r=JSON.parse(localStorage.getItem(RUNNER))}catch{}
  if(r&&r.id!==ME&&now-r.at<3500&&(r.seen||!seen_))return false;
  if(r?.id!==ME||now-r.at>900||r.seen!==seen_)try{localStorage.setItem(RUNNER,JSON.stringify({id:ME,at:now,seen:seen_}))}catch{}return true;
}
addEventListener('pagehide',()=>{try{if(JSON.parse(localStorage.getItem(RUNNER))?.id===ME)localStorage.removeItem(RUNNER)}catch{}});
// This page has been asleep, as a phone's is when its screen goes off. Whatever time was left is still left
let ticked=0;
function woke(){
  const now=tnow(),was=ticked,gap=now-was;ticked=now;if(!was||gap<4000||!S.auto.on||S.auto.paused||!mine())return;
  if(S.auto.next)S.auto.next=Math.max(S.auto.next,was)+gap;if(S.auto.full)S.auto.full+=gap;if(S.tend>was)S.tend+=gap;save();draw();
}
// Reads out what players see: the question and its choices, then the answer once it is showing
// The service waits for the voice: it is told roughly how long the words take, and when they are over
const reads=ms=>{if(follows()&&mine())tell({steer:{do:'reading',v:Math.round(ms)}})};
let hushed=false;const hush=()=>{const p=!!S.auto.paused;if(!canSpeak||p===hushed)return;hushed=p;safe(()=>p?speechSynthesis.pause():speechSynthesis.resume());if(!p&&speaking())reads(wordy)};
let wordy=0;
function say(t,told){if(!canSpeak||!t)return;safe(()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices();u.lang='en-GB';u.voice=v.find(x=>x.lang==='en-GB'&&x.localService)||v.find(x=>/^en/.test(x.lang))||null;u.rate=.95;wordy=Math.min(45000,1500+t.length*95);const at=spokeAt=tnow();if(told){reads(wordy);u.onend=u.onerror=()=>{if(at===spokeAt)reads(0)}}speechSynthesis.speak(u)})}
const speaking=()=>unseen?W.reading():voice&&canSpeak&&(speechSynthesis.speaking||speechSynthesis.pending)&&tnow()-spokeAt<45000;
function wordsFor(g,x){
  if(g.t==='note')return[g.x.p,g.x.h].filter(Boolean).join('. ');const r=R[g.r];if(!r||r.hid)return'';
  if(x.k==='how')return howFor(g,x.of,true).l.join(' ');
  if(x.k==='title'||x.k==='ready')return list&&g.t==='round'?r.q.map((q,i)=>`Question ${i+1}. ${lineOf(q,r)}`).join(' '):x.k==='title'&&z.joker&&!solo(r)?'':`${g.t==='answers'?'The answers to round':'Round'} ${no(g.r)}. ${rname(r)}.`;
  if(x.k==='list')return shown?`${r.q[shown-1].t||''} ${r.q[shown-1].a}`:'';
  const q=asked_(g,x);return!q?'':shown&&(x.k!=='bonus')?`${loose(q)?'':`The answer is ${q.a}. `}${q.n||''}`:S.phase?'':lineOf(q,r);
}
const lineOf=(q,r)=>`${q.t||r?.ask||''}${choices(q)?(/[.?!…]$/.test(q.t||r?.ask||'')?' ':'. ')+choices(q).map((o,i)=>`${'ABCDEF'[i]}, ${o}`).join('. '):''}`;
function aloud(g,x){
  if(voice)hush();
  if(!voice||!canSpeak||!mine()||hand||S.brk)return;const k=[P[S.p].id,S.i,shown,list,S.phase,S.how].join('/');if(k===spoken||clipAt>0)return;spoken=k;const t=wordsFor(g,x);if(t)say(t,true);else speechSynthesis.cancel();
}
const pace=()=>{const a=z.auto||{},n=(v,d)=>+v>0?+v*1000:d;return{read:n(a.read,5000),think:n(a.think,20000),tell:n(a.tell,8000)}};
const selfKey=()=>JSON.stringify([P[S.p].id,S.i,S.how,shown,list,lead,S.stage,S.phase,Math.sign(clipAt),...(hal?[hal]:[]),S.buzz.who||0,S.buzz.id||0,S.act.id||0,S.act.go||0,phones?0:S.teams.map(t=>t.p),hand,!!S.tend,!!S.end,Object.keys(S.past).sort(),S.again,S.last,...(typing_()?[S.tend]:[]),...(S.act.s===1&&kindOf(asked_(...here())).first?[S.act.id,upDid().on]:[]),...(undecided()?[undecided()]:[])]);
// How many answers still to mark could change who is in the first three, when the last scores are about to come. Whoever made the quiz has a last look at them, and after that they earn the fairest guess
// Whether everybody has waited for those already. Kept with the quiz, with how many there were, as a tie-break comes between and the scores after it are the same ones. Only more of them than that are waited for again
const seenAll=()=>passed.has('look')||S.looked>0&&unmarked()<=S.looked,lookOver=()=>{passed.add('look');S.looked=unmarked()};
function undecided(){
  const g=P[S.p];if(!phones||older()||g?.t!=='scores'||!g.last||lead||S.brk||z.scores==='never'||seenAll()||!unmarked())return 0;
  const l=named().map(t=>{let n=0,most_=0;for(const r of R)for(const rid of [r.id,...(r.bonus?['b-'+r.id]:[])])if(!r.hid&&S.pts[rid]&&!decides(r))QS(rid).forEach((q,i)=>{if(S.drop[rid]?.[i]||!said(t,rid,i)||markOf(t,rid,i)!==null)return;const u=r.rules||{};n++;most_+=worth(q)*(+u.pts||1)*(u.stake?3:u.speed?2:1)*(z.joker?2:1)});return{n,s:total(t),most_}}),third=l.map(x=>x.s-x.most_).sort((a,b)=>b-a)[2]??-Infinity;
  return l.reduce((n,x)=>n+(x.n&&x.s+x.most_>=third?x.n:0),0);
}
// Everybody waits for whoever has those answers to mark, in a quiz that runs itself: how many of them this page can mark
const waitedOn=()=>S.auto.on&&!S.auto.paused&&!practising&&undecided()?owing().reduce((n,[id])=>n+unchecked(id),0):0;
// By how much they wait, every second, without drawing the card again
function waitLeft(){const e=$('owait');if(!e)return;const n=S.auto.next?Math.ceil((S.auto.next-tnow())/1000):0,t=n>0?`in ${n} ${n===1?'second':'seconds'}`:'soon';if(e.textContent!==t)e.textContent=t}
// Why a team has no answer yet, for the quizmaster. most: at least half of the others have one. dead: the teams whose phones the service hears nothing from
let dead=[];const stands=(t,rid,i,most)=>hers(t,rid.replace(/^[vs]-/,''),i)?'wrote it':writes(t,rid,i)?'writing':dead.includes(t.id)||hereNow&&!hereNow.has(t.id)?'away':said(t,'f-'+rid,i)==='1'?straight(R.find(r=>r.id===rid)||{})?'skipped it':'coming back to it':most?'not begun':'';
// Whether everyone who can has answered, voted or chosen
// but: the ids of teams not to count. left: a list that takes the ids of the teams still to answer. One that wants to come back to a question has finished with it for now
const later_=(t,rid,i)=>said(t,'f-'+rid,i)==='1';
function allIn(but=[],left){
  if(typing_()){const [rid,i]=spotOf(...here()),t={id:S.buzz.who};return(in_(t,rid,i)||later_(t,rid,i))&&sent_()!==S.buzz.had}
  if(S.act.s&&S.act.s<3&&!shown&&!but.length){const o=turnOver(left);if(o!==null)return o}
  if(S.last.ids)return lastRounds().every(r=>(l=>!!l?.length&&l.every(t=>!t.n||but.includes(t.id)))(blanks(r.id,S.reach[r.id])));
  const [g,x]=here(),r=R[g.r];if(!r||!phones)return false;const rid=ridOf(g),own=awaited(named().filter(t=>!isOwn(t,r)&&!but.includes(t.id))),all=(l,f)=>{const no=l.filter(t=>!f(t));left?.push(...no.map(t=>t.id));return!!l.length&&!no.length};
  if(g.t==='round'&&(x.k==='title'||x.k==='all'))return all(own.filter(t=>!QS(rid).every((_,i)=>hers(t,rid,i))),t=>QS(rid).every((_,i)=>in_(t,rid,i)||hers(t,rid,i)));
  const i=x.k==='q'||x.k==='stake'?x.i:0,k=kindOf(asked_(g,x)),l=own.filter(t=>!outs(rid,i).includes(t.id)&&S.turns[rid]?.[i]!==t.id&&!hers(t,rid,i)),from=x.k==='stake'?'s-':S.phase==='vote'?'v-':'';
  return(x.k==='stake'||x.k==='q'||x.k==='bonus')&&!k.buzz&&!(k.secret&&!k.input)&&all(l,t=>in_(t,from+rid,i)&&!(from===''&&former(t,rid,i))||from==='v-'&&idle(t,rid,i)||!from&&x.k==='q'&&later_(t,rid,i));
}
const press_=()=>{moved=0;if(without())return;if(allIn()&&!kindOf(asked_(...here())).step)passed.add('stage');draw();owed?next_():on(true)};
// How long the screen stays, what happens then, and how soon once everyone has answered
// The question that a quiz running itself was taken back to: it is up for as long as it takes to read again, though its time was over
let again_to='';
function step_(){
  const [g,x]=here(),r=R[g.r],now=tnow(),{read,think,tell:give}=pace(),q=asked_(g,x),slow=t=>Math.max(read,String(t||'').split(/\s+/).length*330);
  // The countdown is set as soon as the question is up. first: how long people have to read it before it begins, which their screens say nothing of
  const count=(ms,first)=>()=>{S.tfor='self/'+selfTurn();S.tlen=Math.max(5,Math.round(ms/1000));S.tlead=Math.round(first);S.tend=tnow()+S.tlead+S.tlen*1000;draw()};
  const timed=(ms,start,quick=1500)=>S.tend?[S.tend-now+900,press_,quick]:S.tfor==='self/'+selfTurn()||S.tfor===ownTurn(g,x)?[1200,press_]:[0,count(ms,start),quick];
  if(S.again.id)return[Math.max(15000,slow(againQ()?.t)+think),unask];
  if(S.last.ids)return S.tend?[S.tend-now+2500,press_,10000]:[3500,press_];
  if(g.t==='hold'||g.t==='board')return[Infinity];
  if(hand)return[6000,()=>{hand=0;draw()}];
  if(g.t==='intro')return[(intro||now)-now+1000*(QZ.opening.length(cfg())+2),press_];
  if(g.t==='win')return[ranks().length?45000:5000,press_];
  if(g.t==='interval')return hal?[hal-now+1000*(again__().end+3),press_]:[Math.max(0,S.end-now)+800,z.prank?.on?()=>{hal=tnow();draw()}:press_];
  if(g.t==='scores')return lead?[12000,press_]:!phones?[12e4,()=>live().some(t=>total(t)>0)?press_():(moved=0,on(true))]:undecided()?[!unseen||tnow()-W.heard()<=QUIET?40000:8000,()=>{lookOver();draw()}]:[seenAll()&&unmarked()?4500:2500,press_];
  const m=current();
  // What there is to hear or see with the answer plays by itself, a moment after the answer, and for LISTEN at the most
  if(shown&&!clipAt&&q?.am&&isClip(q.am))return[1800,()=>{clipAt=tnow();draw()}];
  if(clipAt>0&&isClip(m))return[clipAt-now+Math.min(m.len?m.len*1000+8000:18e4,shown?LISTEN:Infinity),()=>{clipAt=-clipAt;draw()},...(shown?[]:[6000])];
  if(owed==='play')return[g.t==='note'?1500:2500,press_];
  if(g.t==='note')return[+g.x.secs>0?g.x.secs*1000:Math.max(6000,wordsFor(g,x).split(/\s+/).length*400+3000),press_];
  if(x.k==='how')return[Math.min(15000,Math.max(6500,howFor(g,x.of,true).l.join(' ').split(' ').length*380)),press_];
  if(x.k==='ready'||(x.k==='title'&&(g.t==='answers'||solo(r)||ends(r))))return[g.t==='round'&&(z.joker||r.rules)?9000:5000,press_];
  if(x.k==='title')return!list?[5000,()=>{list=true;draw()}]:timed(think*r.q.length,read,4000);
  if(x.k==='stake')return[12000,press_,1200];
  // All of them on one screen have the time of as many questions, unless each has been asked by itself before
  if(x.k==='all'&&phones)return steps(g).some(s=>s.k==='q')?timed(Math.max(15000,ends(r)?read*r.q.length:0),0,2500):timed(think*r.q.length,read,4000);
  if(x.k==='all')return ends(r)?[Math.max(15000,read*r.q.length),press_]:[15000,press_,2500];
  if(x.k==='list')return shown<r.q.length?[shown?Math.max(4500,give*.7):3000,press_]:[give,()=>{moved=0;on(true)}];
  const rid=ridOf(g),i=x.i||0,k=kindOf(q),asking=g.t==='round'||g.t==='bonus',fresh=phones&&q.y&&asking&&x.k!=='eg';
  if(fresh&&S.act.s&&S.act.s<3&&!shown){
    if(S.act.s===2)return[Math.max(0,S.tend-now)+900,()=>{hear_();press_()},k.hit?1200:1500];const did=k.first&&upDid(),wait=did?.on?WRITE:k.first?BEGUN:unseen?READY:12000;
    return[Math.max(0,S.act.at+wait-now),did&&(did.done||did.on&&!k.lacks)||!k.first&&!unseen&&nobody[S.act.id]!==1?press_:did?.on&&nobody[S.act.id]!==1?giveIt:()=>passOn(),500];
  }
  if(fresh&&owed==='right'&&types_())return[(typing_()?Math.max(0,S.tend-now):0)+700,judged,350];
  // Everybody has had a go at it
  if(fresh&&!shown&&k.buzz&&types_()&&S.buzz.id&&!S.buzz.on&&!S.buzz.who)return[2800,press_];
  if(fresh&&owed==='right')return[shown?12000:6000,()=>{if(canShow&&!shown)return reveal();right()}];
  if(shown){const wait_=phones&&x.k==='q'&&!k.buzz&&named().some(t=>markOf(t,rid,i)===null)||(fresh&&k.secret&&S.act.id&&!S.act.s&&S.marks[S.act.id]?.[rid]?.[i]===undefined);return[Math.max(give+(q.n?2500:0),Math.min(24000,2500+(`${q.a||''} ${q.n||''}`.split(/\s+/).length)*(phones&&q.y&&asking?300:240)))+(wait_?8000:0)+(phones&&phasesOf(q).length>1&&!k.unfold?Math.min(8,entriesOf(rid,i).length)*1000:0)+(phones&&q.y&&asking?safe(()=>k.unfold?.(told(q,rid,i,k).r)?.at(-1)?.[0],0)||0:0),press_]}
  if(!asking)return[Math.max(3500,read*.8),press_];
  if(x.k==='eg')return[slow(q.t)+think/2,press_];
  if(fresh&&owed==='send'&&turn_(k))return named().length>1?[900,press_]:[slow(q.t),giveIt];
  if(fresh&&(owed==='buzz'||owed==='send'))return[slow(q.t),press_];
  if(fresh&&owed==='start')return[7000,press_];
  if(S.phase==='show')return[Math.max(give,entriesOf(rid,i).length*3500),press_];
  if(S.fin[rid]?.[i]&&S.phase!=='vote')return[again_to===selfTurn()?slow(q.t)+2000:1200,press_];
  // More time where there is more to do: eight things to sort take longer than one press. A clue with others to come has less than the last one, and a picture that comes clear slowly is clear before the time is up
  const more=S.phase||S.stage>=stagesOf(q)?0:S.stage,parts=S.phase||stagesOf(q)>1?1:QZ.partsOf(q),clear=!S.phase&&media(q)?.k==='pic'&&media(q).fx?.k?Math.max(3,Math.min(180,+media(q).fx.secs||20))*1000+8000:0;
  if(S.phase==='vote')return timed(Math.max(20000,think,8000+4000*(entriesOf(rid,i).length+1)),2500);
  return timed(Math.max(8000,clear,phones?leastOf(q)*1000:0,k.step?think*.5:more?think*.6:think*(1+(parts-1)*.16)),S.stage>1||S.phase?2500:slow(lineOf(q,r)),!S.phase&&(choices(q)||['truth','odd','pics'].includes(q.y))?2600:undefined);
}
// The seconds that a kind takes at the least: drawing, finding or writing something
const leastOf=q=>{const l=q?.y&&kindOf(q).least;return typeof l==='function'?safe(()=>l(kindOf(q).ask(q,1)),0):+l||0};
const LISTEN=60000;
const selfTurn=()=>[P[S.p].id,S.i,S.stage,S.phase,(S.buzz.out||[]).length].join('/');
// Whether this page has given the running of the quiz to the service. Once: an older page that is open somewhere may take it back
let lent=false,reads_=0;
// full: when a step would have come if it hadn't been brought forward
const whole=a=>{if(!a.full)return false;a.next=Math.max(a.next,a.full);delete a.full;return true};
// Somebody has gone back to what was answered already: it isn't hurried there. Kept with the quiz, as the service sleeps between steps, and for this stage of this screen only. An answer to what is asked there ends it, and one to the question they have left doesn't
const stays=()=>S.past.stay===selfTurn(),unstay=a=>{if(!stays())return;const [g,x]=here(),[rid,i]=spotOf(g,x);if(String(a.r).replace(/^[vsf]-/,'')===rid&&(x.k!=='q'||+a.q===i))delete S.past.stay};
function selfTick(){
  if(hold&&!hold.l.some(w=>busy_(w)))letGo();
  if(!unseen)woke();const a=S.auto;if(!unseen&&a.on&&!trial){if(follows()||!leads())return selfTime();if(serves&&ready&&!a.self&&!lent&&mine()){lent=true;S.auto={...a,self:1};save();return selfTime()}}
  if(a.on&&mine()&&(ready||trial)&&hear_())draw();timeUp();if(!a.on||!mine()||(!ready&&!trial)||S.brk||a.paused||$('dlg').open||adding||!$('edbox').hidden||!$('marks').hidden)return selfTime();
  const [ms,what,quick]=step_(),key=selfKey();
  if(a.key!==key){S.auto=own_({key,next:ms===Infinity?0:Math.round(tnow()+Math.max(0,ms))});save()}
  else if(a.next){
    // Once everybody has answered it goes on sooner, but not where somebody went back to what had been answered already, until an answer has come there. When one of them writes theirs again before then, or somebody new has still to answer, it has the time back that it had
    if(quick&&!stays()&&allIn()&&!Object.values(writers).some(w=>busy_(w,2000)&&takes_(frame,w.r,w.q))){if(a.next>tnow()+quick){a.full=Math.max(a.full||0,a.next);a.next=Math.round(tnow()+quick);save()}}
    else if(whole(a))save();
    if(speaking()&&a.next<tnow()+900){a.next=unseen?reads_=W.reading()+900:Math.round(tnow()+900);if(unseen)save()}
    if(tnow()>=a.next){a.next=0;a.key='';unseen?what():safe(what);save()}
  }
  selfTime();
}
// who_: whoever pressed it. at: from when, if that isn't now: the last page had gone then, nobody pressed anything, and a question has the time again that it had left at that moment
function pause(who_,at){
  const a=S.auto,[g]=here();if(!a.on||!mine())return;
  whole(a);
  if(a.paused){
    const same_=a.held===selfKey(),gap=tnow()-a.paused;if(same_&&a.tleft>0){S.tend=tnow()+a.tleft;S.tlen=a.tlen}if(g.t==='interval'&&S.end)S.end+=gap;
    S.auto=own_({key:same_&&a.rest?selfKey():'',next:same_&&a.rest?tnow()+a.rest:0});
  }else{
    const from=at||tnow(),rest=a.next?Math.max(500,a.next-from):0,tleft=S.tend?Math.max(0,S.tend-from):0,tlen=S.tlen;S.tend=S.tlen=0;S.auto=own_({paused:tnow(),...(at?{alone:1}:{who:who_||called(role)}),rest,tleft,tlen,held:selfKey()});
  }
  hush();draw();
}
function selfBar(){
  if(goback&&S.auto.on&&!S.auto.paused){goback=false;return goPlay()}
  const [g]=here(),on_=!!S.auto.on&&mine()&&!S.brk&&g.t!=='hold'&&g.t!=='board';document.body.classList.toggle('along',on_&&along);document.body.classList.toggle('selfrun',on_);
  $('self').hidden=!on_;$('selfrun').hidden=!boss;$('pause').textContent=S.auto.paused?'Carry on':'Pause';$('pause').classList.toggle('on',!!S.auto.paused);$('hop').hidden=!along;$('hop').textContent=!phones&&g.t==='scores'&&!lead?$('next').textContent:'Next';selfTime();tellUp();
}
const ALONE='Paused while nobody was here';
function selfTime(){if(unseen)return;waitLeft();
  if($('self').hidden)return tellUp();const a=S.auto,n=Math.ceil((a.next-tnow())/1000);
  const t=a.paused?a.alone?ALONE:'Paused':a.next?n>90?`Goes on in ${Math.ceil(n/60)} minutes`:n>0?`Goes on in ${n}`:'Going on':a.key&&a.key===selfKey()?'Waiting for you':'';if($('when').textContent!==t)$('when').textContent=t;tellUp();
}
$('pause').onclick=()=>pausing();$('hop').onclick=()=>{if(!ask_('skip'))steers.skip()};
// ---- Steering. Where the service runs the quiz a page only asks, and the service's own controls do it, so two presses at once can't move the quiz twice
const ask_=(k,v)=>follows()&&(moved=tnow(),tell({steer:{do:k,...(v===undefined?{}:{v})}}),true),pausing=()=>{goback=!!S.auto.paused&&playsHere()&&!inside&&plays_();if(!ask_('pause',!S.auto.paused))pause()};
const steers={
  pause(on,who_){if(!!S.auto.paused!==!!on&&!S.brk)pause(who_)},
  // The service says since when nobody has had a page open
  alone(at){if(S.auto.on&&!S.auto.paused&&!S.brk)pause('',at)},skip(){if(S.auto.paused)S.auto=own_({key:''});press_()},next(){if(!adding)next_()},prev,goto(p,i){if(!adding&&P[p]&&steps(P[p])[i])go(p,i)},reveal,peek:()=>peek_(),right,wrong,
  // A page that reads aloud has said all of it
  read(){const a=S.auto;if(reads_&&a.next===reads_)a.next=Math.min(a.next,Math.round(tnow()+900))},
  // What was playing since `at` is over on a screen. The quiz goes on once it is over on half of them. id: the screen, of: how many there are
  ended(at,id,of){const m=current(),clip=at===clipAt&&isClip(m);if(!clip&&(!at||at!==intro)||clip&&m.len&&tnow()-at<m.len*800)return;if(over_at!==at){over_at=at;overs.clear()}overs.add(id);if(overs.size*2<of)return;if(clip){clipAt=-clipAt;draw()}else if(P[S.p].t==='intro')press_()},
  // A team that has finished would rather not wait any longer. More than half of those who have finished decide
  // Whoever is up is ready to begin, or would rather somebody else did it
  onward(id,how){
    if(S.act.s===1&&S.act.id===id&&!shown){if(S.auto.paused)return;if(how==='pass')passOn(true);else if(!kindOf(asked_(...here())).first)press_();return}if(how==='pass')return;const w=left_();if(!w.length||w.includes(id)||!canGo(w))return;const k=selfTurn();if(votesAt!==k){votesAt=k;votes.clear()}votes.add(id);if(votes.size*2>awaited(named()).filter(t=>!w.includes(t.id)).length)press_();else waits_()}
};
let over_at=0,votesAt='';const overs=new Set(),votes=new Set();
// The teams everyone else is waiting for, once all the others have finished
const left_=()=>{if(shown&&asked_(...here()))return[];if(S.act.s&&S.act.s<3&&turnOver()!==null){const o=stuck();return o.at<=tnow()?o.l:[]}const l=[];return!allIn([],l)&&l.length&&allIn(l)?l:[]};
// Those who have finished can go on at once without the ones still writing, and after PATIENCE without the ones who haven't begun or have several things to do. turned: since when they have been waited for
const PATIENCE=10000;let turned={},waited='';
const canGo=l=>{if(S.act.s===2&&kindOf(asked_(...here())).hit)return true;const k=selfTurn(),q=asked_(...here());if(turned.k!==k)turned={k,at:tnow()};const w=stillWriting();return q&&!S.phase&&QZ.partsOf(q)<2&&l.every(id=>w.includes(id))||tnow()-turned.at>=PATIENCE};
// When to look again while somebody is waited for: once in a question
const again_at=()=>{if(S.act.s===2&&!shown){const o=stuck();if(o.at<Infinity)return o.at>tnow()?o.at+20:Infinity}const l=left_();return!l.length||canGo(l)?Infinity:turned.at+PATIENCE+20};
function waits_(){
  if(trial||!phones||!mine()||follows())return;const l=left_(),w=stillWriting(),s=l.filter(id=>!w.includes(id)),n=l.length&&votesAt===selfTurn()?votes.size:0,a=unseen&&hereNow?named().filter(t=>hereNow.has(t.id)&&!still_(t)).map(t=>t.id):[],t=l.length||a.length?JSON.stringify({l,...(s.length?{s}:{}),...(a.length?{a}:{}),...(served()&&canGo(l)?{go:1}:{}),...(n?{n}:{})}):'';
  if(t!==waited){waited=t;tell({waits:t?JSON.parse(t):null})}
}
// When a team that has gone stops being waited for, if it is all that everybody waits for
const gone_=()=>{const l=hereNow?named().filter(t=>!hereNow.has(t.id)&&tnow()-(nobody[t.id]||0)<=AWAY):[];return l.length&&allIn(l.map(t=>t.id))?Math.max(...l.map(t=>nobody[t.id]))+AWAY+50:Infinity};
// Does what is due, for the service, and says when to look again: the time in ms, or Infinity when nothing happens by itself
function due(){
  for(let n=0;n<20;n++){
    const was=S.auto.key;selfTick();const a=S.auto;if(!a.on||a.paused||S.brk||adding)return Infinity;
    // A step that has only just begun may have nothing left to wait for
    if(a.next&&was!==a.key)continue;
    if(a.key===selfKey()){if(!a.next)return Infinity;if(a.next>tnow()){waits_();W.glance(again_at());return Math.min(a.next,gone_())}}
  }
  return tnow()+1000;
}
// A timer that keeps its pace when this page is behind another one
function beat(){try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'})));w.onmessage=selfTick;w.onerror=()=>{w.terminate();setInterval(selfTick,250)}}catch{setInterval(selfTick,250)}}
// What this page says while its quizmaster is playing too: nothing that players can't see
function alongNotes(g,x){
  const r=R[g.r],q=asked_(g,x),[rid,i]=r?spotOf(g,x):['',0],open_=q&&shown;
  return sec('Running itself',`<p class="ask">${x.k==='q'&&r?`Question ${x.i+1} of ${r.q.length}`:S.auto.paused?S.auto.alone?ALONE:'Paused':'Sit back and play'}</p><p>${S.auto.paused?'Press Carry on when everyone is ready.':'Answers and marks appear here when players see them.'}</p>${playsHere()&&!inside?`<div class="acts"><button data-playhere>${plays_()?'Back to your answers':`Play on this ${slimPage.matches?'phone':'page'}`}</button></div>`:''}`,'say')+(open_&&x.k!=='eg'&&phones&&S.buzz.who?sec('Were they right?',`<p class="ask">${esc(nameById(S.buzz.who))}</p><p>It counts as right unless you press Wrong.</p><div class="acts"><button data-judge="1">Right</button><button data-judge="0">Wrong</button></div>`):'')+(open_&&phones&&S.act.id?panels(g,x,q,rid,i):'')+(open_&&phones&&x.k!=='eg'&&!S.buzz.who?marking(rid,i):'')+(x.k==='list'&&shown?marking(rid,shown-1):'');
}

// ---- Team talk and messages
let talked=null,msgs=[];
const wantTalk=g=>!S.brk&&!hand&&!shown&&['round','bonus'].includes(g.t)&&opened().some(o=>!/^(joker|s-)/.test(o.id)&&o.id.replace(/^v-/,'')===ridOf(g));
// A quiz for children has none, whatever was chosen for it before
function teamTalk(g){if(z.cams&&z.talk?.team&&!z.young&&phones&&!alone_){const want=wantTalk(g);if(want!==talked){talked=want;tell({together:want})}}}
function talkSwitch(g,x){
  const t=call.state.talk||{},able_=!!z.cams&&canCall&&t.team!==undefined&&!t.one&&!z.young&&phones&&!alone_;$('tteam').hidden=!able_||(S.p===0&&!t.team);$('tteam').textContent=t.team?'Team talk on':'Team talk off';$('tteam').setAttribute('aria-pressed',!!t.team);
  if(!able_||!z.talk?.team||!mine()||!g||follows())return;
  const want=wantTalk(g);
  if(want!==talked){talked=want;if(want!==!!t.team)call.talk({team:want}).catch(()=>{talked=null})}
}
$('tteam').onclick=()=>call.talk({team:!call.state.talk.team}).catch(()=>{});
// The quizmaster can go to one team, who alone hear them, and come back
$('tvisit').onclick=()=>{
  const go_=id=>call.talk({visit:id}).catch(()=>{saidWhy='That didn’t get through. Try again.';talkBar();setTimeout(()=>{saidWhy='';talkBar()},4000)});if(call.state.visit)return go_('');
  $('dlg').innerHTML=`<h2>Visit a team</h2><p>Only they will hear you, until you leave.</p><div class="acts">${named().map(t=>`<button data-visit="${esc(t.id)}">${esc(t.n)}</button>`).join('')}</div><div class="acts"><button id="no">Cancel</button></div>`;
  $('no').onclick=()=>$('dlg').close();$('dlg').querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>{$('dlg').close();go_(b.dataset.visit)});$('dlg').showModal();
};
// A message that has been taken down keeps its line until the next one comes
function heardMsg(m){if(m.to==='team')return;msgs=[...msgs.filter(x=>x.id!==m.id&&!x.down),m].slice(-30);messages()}
// quiet_: messages have been turned off for everybody while the quiz is on, or aren't allowed. Nothing until the service has said
// came: somebody with a name or a team has been here, who can write, on paper too. canHush(): whether messages are allowed and there is somebody to write them. What a team writes to itself never comes here, so the switch doesn't wait for a message. It is there for those whom the service takes it from
let quiet_,came=false;
const canHush=()=>quiet_!==undefined&&!trial&&z.chat!==false&&!z.young&&!offs.chat&&(boss||mine())&&(came||quiet_||msgs.length>0);
function messages(){
  const b=!canHush()?'':`${msgs.length||quiet_||!phones||alone_?'':'<p>Teams’ messages are only seen by the team.</p>'}<div class="acts"><button id="hushb" data-hush="${quiet_?0:1}">${quiet_?'Messages are off. Turn them on':'Turn messages off for everybody'}</button></div>`;
  if(!msgs.length)return fill('msgs',b?`<section><h2>Messages</h2>${b}</section>`:'');const one=m=>m.down?'<li class="gone"><p>Taken down</p></li>':`<li><p><b>${esc(m.n||'')}</b> ${esc(m.t||'')}</p>${m.id===undefined?'':`<button data-unsay="${esc(m.id)}" aria-label="Take down: ${esc(m.t||'')}">Take down</button>`}</li>`,l=[...msgs].reverse();
  fill('msgs',`<section><h2>Messages</h2><ul>${one(l[0])}</ul>${l.length>1?`<details data-keep="msgs" ${kept.has('msgs')?'open':''}><summary>${l.length-1} earlier</summary><ul>${l.slice(1).map(one).join('')}</ul></details>`:''}${b}</section>`);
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
    :`<div class="sides">${sides.map((s,i)=>`<section><input data-s="${i}" maxlength="40" aria-label="Name of team ${i+1}" value="${esc(s.n)}"><p>${size_(s)} ${size_(s)===1?'person':'people'}</p>${s.who.map(h=>`<button data-h="${esc(h.id)}" aria-pressed="${held_===h.id}">${esc(h.n)}</button>`).join('')}<button class="to ${held_&&!s.who.some(h=>h.id===held_)?'':'gone'}" data-to="${i}">Move here</button></section>`).join('')}</div>`;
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
  // Whoever plays on this phone goes back to where they play
  if(inside&&plays_())parent.postMessage({shut:1},location.origin);
};

// ---- What can still be answered
const still=QuizStill({$,esc,QZ,S:()=>S,R:()=>R,at,given,opened,blanks,blank,name:rname,no,phones:()=>phones,boss:()=>boss,mine:()=>!many||mine(),trialOnly:()=>false,busy:()=>S.brk||!!hand,TMS,kindOf,keep:keepOpen,again:putAgain,last:lastChance,atEnd:()=>lastOf(),lastIds,count:countBlanks});
// ---- Moving about
function clear(){laid={};high={};gone={};U?.moved();if(S.act.id)tell({secret:null});if(S.buzz.on)tell({buzzer:{on:false}});S.stage=1;S.phase='';S.buzz={};S.act={};S.again={};S.last={};S.past={};chosen='';S.since=tnow();S.how='';disarm();sound=0;hal=0;shown=0;list=false;lead=false;clipAt=0;hand=0;S.inv=false;S.tend=S.tlen=S.tlead=0;undos=[];reading=-1;deaf={}}
// A quizmaster moves within their own rounds and on to whatever comes next. The main quizmaster can go anywhere
const may=p=>boss||(mine()&&(whose(z,P[p])===role||p===after_(S.p)));
// What a screen showed the last time players saw it: its answer, how many of a list of them, or an example's answer
const seen_=(g,x)=>{const l=S.seen[ridOf(g)]||{};return x.k==='eg'?1:x.k==='list'?Math.min(R[g.r].q.length,Object.keys(l).length):(x.k==='q'||x.k==='reveal')&&(g.t!=='round'||straight(R[g.r]))&&l[x.i||0]?1:0};
// back: the screen comes back as players last saw it
function go(p,i=0,fresh,back){
  if(!P[p]||!may(p))return;
  // Going on from the last chance closes everything it named
  if(S.last.ids&&p>S.p)for(const id of S.last.ids)S.keep[id]=0;
  if(p<S.p&&phones)R.forEach((r,i)=>{if(S.shut[r.id]===2&&p<at('answers',i))delete S.shut[r.id];if(S.shut['b-'+r.id]===2&&p<at('reveal',i))delete S.shut['b-'+r.id]});
  if(trial&&!practising&&P[p].r!==undefined)setFlag(TRIED,true);clear();S.on=tnow();const was=S.p,was_i=S.i,before=turn(),g=P[p];
  // Nothing is paused on the holding page, nor when a quiz begins
  if(S.auto.paused&&(g.t==='hold'||P[was].t==='hold'))S.auto=own_({key:''});if(P[was].t==='hold'&&p>was)K.started();else K.moved();S.p=S.num=p;S.i=i;S.brk=false;if(was!==p){intro=0;if(S.end<tnow())S.end=0}
  hand=many&&was!==p&&g.r!==undefined&&whose(z,g)!==before?1:0;if(was!==p&&mine()&&plainly(g))lead=true;if(back&&!hand&&mine()){if(S.auto.on){S.tfor='';again_to=S.past.stay=selfTurn()}shown=seen_(g,steps(g)[i]);if(boards(g))lead=true}
  if(!back&&mine()&&S.auto.on&&(p<was||p===was&&i<was_i))again_to=S.past.stay=selfTurn();
  if(many&&!mine()){save();tell({frame:{...top_(),...over(g)}})}
  if(fresh&&!hand&&mine())explain();if(was!==p&&['answers','reveal'].includes(g.t))makeSure(ridOf(g));
  draw();$('desk').scrollTop=0}
// The number of the question being read goes to players who don't have its words
function tellRead(){const [g,x]=here();notesOnly();if(mine()&&R[g.r]&&readOut(g,x,R[g.r]))players_(g,x)}
// Who has answered what the next press closes. Not in a quiz from before `how`. null: nothing closes. l: the teams that can answer. inn: those who have written something. fin: those who have finished it. some: part of a round has been answered
const FEW=(n,l)=>n<l.length/3,early=()=>{const c=atStake();return c&&FEW(c.inn.length,c.l)?c:null};
function atStake(){
  if(!phones||trial||older()||S.auto.on||S.brk||hand||S.again.id||S.last.ids||S.tend&&!left()||(many&&!mine()))return null;
  const [g,x]=here(),r=R[g.r];if(!r||!['round','bonus'].includes(g.t)||x.k==='eg'||S.how)return null;const [rid,i]=spotOf(g,x),q=asked_(g,x),k=kindOf(q),own=named().filter(t=>!isOwn(t,r)&&!hers(t,rid,i));
  const tell_=(l,done,what,some)=>l.length?{l,inn:l.filter(done(said)),fin:l.filter(done(in_)),what,some}:null;
  if(q&&(['reveal','show','vote'].includes(owed)&&!S.phase||!owed&&x.k==='q'&&closes(r)==='q')&&!k.buzz&&!k.secret&&!shown&&!S.fin[rid]?.[i])return tell_(own.filter(t=>!outs(rid,i).includes(t.id)),has=>t=>has(t,rid,i),'this question');
  if(!onward())return null;const c=closing(after_(S.p)).filter(([id])=>known(id)),l=c.map(c=>c[0]);return l.length?tell_(own,has=>t=>l.some(id=>{const n=QS(id).slice(0,S.reach[id]).map((q,i)=>[q,i]).filter(([q])=>forHand(q));return n.filter(([,i])=>has(t,id,i)).length>=n.length/2}),`answers to ${c.map(c=>c[3]).join(' and ')}`,own.some(t=>l.some(id=>QS(id).slice(0,S.reach[id]).some((_,i)=>said(t,id,i))))):null;
}
// Goes on, after asking first when hardly anybody has answered. asks: what has been asked, while its box is open: at which moment, on which screen, and what is done if the answer is yes
// What comes within a MOMENT of the press, and is enough, counts as if it had been there: the box goes, and on it goes. Later than that the box's words follow the answers, and it stays until one of its buttons is pressed
let asks=null;const MOMENT=1000,askWords=c=>{
  const n=c.fin.length,few=FEW(n,c.l),w=few||n<4?QZ.typed.some(c.fin.map(t=>t.n)):`${n} of ${c.l.length}`,has=n===1?'has':'have';
  return few&&c.some?`Most ${TMS} haven’t finished yet`:!n?'Nobody has answered yet':few?`Only ${w} ${has} answered`:n===c.l.length&&n>1?'Everybody has answered':`${w} ${has} answered`};
function going(f){
  const e=early();if(!e)return f();if($('dlg').open)return;
  sure(esc(askWords(e)),`Going on closes ${esc(e.what)}.`,'Wait for them',()=>{},'Go on anyway','solid',()=>{moved=0;f()});
  // Its buttons keep their width whatever they say, so neither slides under a finger that was on its way to the other
  const h=$('dlg').firstElementChild;h.dataset.about='early';h.setAttribute('aria-live','polite');for(const b of [$('yes'),$('no')])b.style.minWidth=Math.ceil(b.getBoundingClientRect().width)+'px';asks={at:tnow(),on:place_(),f};
}
// An answer has come, or all of them at once: the service sends every one it has when one was missing here, and when the link is back
function asking(){
  if(!asks)return;const d=$('dlg'),h=d.firstElementChild,put=(e,t)=>{if(e.textContent!==t)e.textContent=t};if(!d.open||h?.dataset.about!=='early'||asks.on!==place_()){asks=null;return}
  const c=atStake();if(!c)return;if(tnow()-asks.at<MOMENT&&!FEW(c.fin.length,c.l)){const f=asks.f;asks=null;d.close();moved=0;return f()}
  const all=c.fin.length===c.l.length;put(h,askWords(c));put($('yes'),all?'Stay here':'Wait for them');put($('no'),all?'Go on':'Go on anyway');
}
const next=()=>{if(P[S.p].t==='board'&&!S.brk&&U?.up())return U.open();if(P[S.p].t==='hold'&&!S.brk&&!inside&&playsHere()&&(owed!=='mix'||!plays_()))return goPlay(owed!=='mix');if((many&&!mine())||tnow()-moved<450||adding||ask_('next'))return;
  // While players' screens wait for somebody who is still writing, another press is for not waiting. What comes next has a press of its own
  if(hold){moved=tnow();return letGo()}
  const n=S.auto.on||practising?0:undecided();if(n&&!$('dlg').open)return sure(`${n} ${n===1?'answer':'answers'} still to mark`,`${n===1?'It':'They'} could change who comes in the first three.`,`Mark ${n===1?'it':'them'} now`,markOpen,'Go on anyway','solid',()=>{lookOver();moved=0;draw();going(next_)});going(next_)};
// Whoever goes on without the marks that everybody waits for does what the clock would have done: the fairest guess is taken and said to be one, and two who are level then still have their tie-break
const without=()=>S.auto.on&&!!undecided()&&(lookOver(),draw(),true);
function next_(){if(noRoom_())return draw();moved=tnow();if(!practising&&!unseen)QZ.coach.done();if(!hand&&without())return;if(S.again.id&&!S.brk&&!hand)return unask();if(owed&&!hand&&!S.brk){if(owed==='reveal')return reveal();if(owed==='play'){clipAt=tnow();if(duty(P[S.p],here()[1])==='buzz')openBuzzers();return draw()}if(DO[owed])return doing(owed);lead=true;return draw()}if(trial&&S.p===P.length-1&&S.i===steps(P[S.p]).length-1&&!S.brk)return leave();on()}
function on(sured){
  if(hand&&!S.brk){hand=0;explain();return draw()}
  if(S.how&&!S.brk){S.how='';S.since=tnow();return draw()}
  if(many&&!unseen&&!S.brk&&sured!==true&&lastOf()&&P[after_(S.p)]&&whose(z,P[after_(S.p)])!==role){
    const n=phones?R.reduce((a,r,i)=>a+(r.hid?0:(given(i)>=0&&S.p>=given(i)?unchecked(r.id):0)+(r.bonus&&S.p>=at('reveal',i)?unchecked('b-'+r.id):0)),0):0;
    if(n)return sure(`${n} ${n===1?'answer':'answers'} still to mark`,`${n===1?'It counts':'They count'} as 0 until you’ve marked ${n===1?'it':'them'}. You can also do it later.`,'Mark them now',markOpen,'Hand over anyway','solid',()=>on(true));
  }
  if(S.brk){S.brk=false;return draw()}if(!lastOf())go(S.p,S.i+1,true);else if(S.p<P.length-1)go(after_(S.p),startOf(after_(S.p)),true)}
// The month has no room for more quizzes: {no: 'month', until: the day there is room again}, as the service says it. noRoom_: whether this one can't begin for that. One that players have had a question of goes on to its end, and a rehearsal needs no room
let full=null;const noRoom_=()=>!!full&&!trial&&!S.brk&&P[S.p].t==='hold'&&!Object.keys(S.reach||{}).length&&!Object.keys(S.seen||{}).length;
const untilWhen=()=>new Date(full.until).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),monthly=()=>`New quizzes can’t begin until ${untilWhen()}: this month’s allowance is used up. Quizzes that have begun go on.`;
// The first screen of a quiz that has begun, which Back doesn't lead out of
const first_=()=>!S.brk&&S.how!=='again'&&!S.again.id&&!S.last.ids&&!list&&!shown&&!hal&&S.i===0&&(S.p===0||P[before_(S.p)].t==='hold');
function prev(){if($('prev').disabled||first_()||ask_('prev'))return;if(S.brk){S.brk=false;return draw()}if(S.how==='again'){S.how='';return draw()}
  // From the questions of a round to its title. What has been typed stays, and it is still open. Where the quiz runs itself they have their whole time again when they come back
  if(list&&!S.again.id&&!S.last.ids){list=false;if(S.auto.on){S.tend=S.tlen=S.tlead=0;S.tfor=''}return draw()}
  if(S.again.id)return unask();if(S.last.ids){clear();passed.add('last');return draw()}
  // Whoever runs the quiz by hand takes back their last press first: an answer, the newest of a list of them, a pretend restart, a leaderboard
  if(!S.auto.on){const [g,x]=here();if(shown&&canShow){if(x.k!=='list')return reveal();disarm();shown--;return draw()}if(hal){hal=0;return draw()}if(lead&&!plainly(g)){lead=false;return draw()}}
  if(S.i>0)go(S.p,S.i-1,false,true);else if(S.p>0){const p=before_(S.p);go(p,steps(P[p]).length-1,false,true)}}
let owed='',moved=0,canShow=false;
function reveal(){const [g,x]=here();if(!canShow||hand||(many&&!mine())||ask_('reveal'))return;disarm();if(x.k==='list'){shown=shown<R[g.r].q.length?shown+1:0}else{shown=shown?0:1;clipAt=0;if(shown&&g.t==='round')shutNow(ridOf(g),x.i)}draw();if(x.k==='list')$('desk').scrollTop=0}
function extra(){
  const [g,x]=here();if(!$('extra').textContent||(many&&!mine()))return;
  if(S.brk||g.t==='hold'){sound=tnow();return draw()}
  if(x.k==='how'){S.hows='off';S.how='';return draw()}
  if(S.again.id){S.again.play=S.again.play>0?0:tnow();return draw()}if($('extra').textContent==='Last chance')return lastChance();if($('extra').textContent===DO.tie())return tieBreak();
  if(won(g,x))return go(S.p,S.i+1);
  if(isClip(current()))clipAt=clipAt>0?0:tnow();
  else if(x.k==='list'){if(confirmed('all'))shown=R[g.r].q.length}
  else if(g.t==='round')list=!list
  else if(g.t==='intro'||g.t==='win')intro=0;
  else if(g.t==='interval')return addMinute(1);
  else if(g.t==='scores')lead=!lead;
  draw();
}
const link=()=>QZ.home()+'#'+CODE;

// ---- Controls
addEventListener('click',e=>{if(e.detail&&e.target.closest?.('button'))document.activeElement?.blur()},true);
$('prank').onclick=()=>{hal=hal?0:tnow();draw()};
$('next').onclick=next;$('prev').onclick=prev;$('peek').onclick=()=>{if(tnow()-moved<450||ask_('peek'))return;peek_()};const peek_=()=>owed==='right'?wrong():DO[owed]?(moved=tnow(),passed.add(owed),draw()):owed?on(false):reveal();$('extra').onclick=extra;
const leave=()=>location.replace(asked.get('from')==='edit'||/\/edit\.html/.test(document.referrer)?`edit.html#${CODE}-${KEY}`:`run.html${inside?'?in=1':''}#${CODE}-${KEY}`);
$('t-end').onclick=()=>practising?location.replace('./'):leave();$('trybtn').onclick=()=>location.replace(`run.html?rehearse=1${inside?'&in=1':''}#${CODE}-${KEY}`);
// Goes to any screen of the quiz. Where the service runs it, the service is asked
const moveTo=(p,i)=>{if(!ask_('goto',{p,i}))go(p,i)};
// The players' page, which these controls were opened from for one thing, comes back once that is done
const backUp=()=>{if(fromUp){fromUp=false;parent.postMessage({shut:1},location.origin)}};
// Goes to a screen after saying what that does, unless it is next to this one
function jumpTo(p,i){
  if(!may(p))return;const go_=()=>{$('goto').hidden=true;moveTo(p,i);backUp()},same=p===S.p;
  if(same&&i===S.i){$('goto').hidden=true;return backUp()}
  if(same||p===S.p-1)return go_();
  const l=closing(p),to=steps(P[p])[i];
  // From the page that its maker plays on, only what would close somebody's answers is asked about
  if(fromUp&&!l.length)return go_();
  sure(`Show players “${esc(name(P[p]))}”${to.k==='q'?`, question ${to.i+1}`:''}?`,l.length?`This closes answers to ${l.map(c=>esc(c[3])).join(' and ')}.`:'','Show it',go_,'Stay here');$('dlg').firstElementChild.dataset.about='place';
}
// Answers on this page can be covered, so someone looking over the quizmaster's shoulder can't read them
let cover=false;try{cover=!!localStorage.getItem('quiz-cover')}catch{}
const covers=()=>{document.body.classList.toggle('cover',cover);$('cover').textContent=cover?'Uncover the answers':'Cover the answers';$('cover').setAttribute('aria-pressed',cover)};covers();
$('cover').onclick=()=>{cover=!cover;try{cover?localStorage.setItem('quiz-cover','1'):localStorage.removeItem('quiz-cover')}catch{}covers();notesOnly()};
$('priv').addEventListener('click',e=>{if(!cover)return;const a=e.target.closest('.a');if(a&&!e.target.closest('button'))a.classList.toggle('see')},true);
$('priv').addEventListener('toggle',e=>{const k=e.target.dataset?.keep;if(k)kept[e.target.open?'add':'delete'](k)},true);
function helpMe(){
  const keys=[['Space or →','Press the big button'],['←','Go back'],['↑ ↓','Keep your place in a list of questions'],['A','Reveal or hide the answer, on the answers only'],...(z.cams?[['M','Mute or unmute everyone']]:[]),['X','Wrong, when someone has buzzed'],['?','Show this']];
  $('dlg').innerHTML=`<h2>Help</h2><p>The big yellow button always does the next thing. Players see only what’s in the “Players see” box.</p><p>${S.auto.on?'Need a pause? Pause stops the clock and leaves the question up. Show holding page, under More, hides everything.':'Need a pause? Pause hides everything: players see “Back soon”.'} Carry on goes on where you were.</p><p>Lost your place, skipping something or starting again? Open Go to….</p>${K.able?'<p>Everyone here, or somebody who shouldn’t be? Open Who’s in, under More, to lock the quiz or remove someone.</p>':''}<h3>Keys</h3><dl>${keys.map(([k,t])=>`<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl><p>Keys ask for a second press before anything that can’t be undone.</p><p><a href="guide.html#q-run" target="_blank" rel="noopener">Read the guide</a>, or go to <a href="guide.html#q-wrong" target="_blank" rel="noopener">what to do when something goes wrong</a>.</p><div class="acts"><button id="no" class="solid">Close</button></div>`;
  $('no').onclick=()=>$('dlg').close();if(!$('dlg').open)$('dlg').showModal();$('no').focus();
}
$('help').onclick=helpMe;$('tips').onclick=()=>{QZ.coach.back();tipAt='';draw()};
$('practice').onclick=()=>open('run.html?practice=1','_blank','noopener');
$('invite').onclick=()=>{QZ.join.panel($('dlg'),z,CODE);if(K.on)$('dlg').querySelector('h2').insertAdjacentHTML('afterend','<p>The quiz is locked, so anyone new has to ask to come in.</p>')};$('showjoin').onclick=()=>{S.inv=!S.inv;draw()};
$('telly').onclick=()=>QZ.telly.ask(CODE,null,$('dlg'));if(boss&&!trial&&!inside)QZ.telly?.bring(CODE);
// Everybody is in one room: phones go quiet, and the television plays the sound (room.js on players' pages)
let oneRoom='';function roomed(id){oneRoom=id||'';$('oneroom').textContent=oneRoom?'We’re not all in one room':'We’re all in one room';call.room?.({silent:!!oneRoom,shut:!!oneRoom})}
$('oneroom').onclick=()=>{const on=!oneRoom;tell({room:{all:on}});$('heard').textContent=on?'Every phone goes quiet, and the television plays the sound. Anybody can turn their own back on.':'Every phone plays its own sound again.'};$('oneroom').hidden=!phones||trial;

// ---- Rehearsal: the quiz on this page only, with pretend teams. The live link is never opened, so nothing can reach players or be kept
function rehearse(){
  document.body.classList.add('trial');$('trial').hidden=false;for(const i of ['invite','trybtn','reset','st',...(practising?['more']:[])])$(i).hidden=true;if(practising){$('trial').querySelector('b').textContent='Practice';$('tnote').textContent='Three pretend teams are playing.';$('t-end').textContent='End practice'}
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
if(trial&&!practising)setInterval(async()=>{
  try{
    const o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}})).json(),y=o.sync;if(!y?.pos||y.pos==='hold')return;
    if(!boss&&y.who===role)return location.replace(`run.html${inside?'?in=1':''}#${CODE}-${KEY}`);
    $('tnote').textContent='The real quiz has started.';$('trial').classList.add('real');
  }catch{}
},15000);

// Keeps a phone or tablet awake while the quiz is run
let lock=null;const awake=async()=>{if(document.hidden||(lock&&!lock.released))return;try{lock=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',awake);addEventListener('click',awake);awake();
$('pips').onclick=e=>{const b=e.target.closest('[data-q]');if(b)moveTo(S.p,steps(P[S.p]).findIndex(x=>x.k==='q'&&x.i===+b.dataset.q))};
$('yours').onclick=()=>goPlay();$('brk').onclick=$('hide').onclick=()=>{S.brk=!S.brk;clipAt=0;draw()};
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
$('reset').onclick=()=>{sure('Start the quiz again?',`This deletes every score, mark and phone answer. Team names stay.${full&&!trial?` It couldn’t begin again until ${untilWhen()}: this month’s allowance is used up.`:''}`,'Delete scores and start again',()=>{S.teams.forEach(t=>{t.p={}});S.marks={};S.reach={};S.looked=0;S.pts={};S.left={};S.shut={};S.opts={};S.led={};S.fin={};S.off={};S.words={};S.turns={};S.joker={};S.auto=S.auto.on===undefined?{}:S.auto.on?own_({key:''}):{on:false};S.drop={};S.same={};S.extra={};S.only={};S.on=0;S.keep={};S.again={};S.last={};S.hits={};S.wit={};S.picks={};S.done={};S.seen={};S.tfor='';toldRes={};answers={};times={};tell({clear:true});$('goto').hidden=true;go(0);tidyUp();backUp()},'Cancel','del');$('dlg').firstElementChild.dataset.about='place'};
// The way home. In the middle of a quiz it first says what happens to the players
$('home').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||S.p===0||['win','board'].includes(P[S.p].t)||!mine()||served())return;e.preventDefault();
  sure('Leave the quiz for now?',`${S.auto.on?'This page is running the quiz, so it stops where it is until you’re back.':'Players keep the screen they have, and the quiz waits for you.'}${call.state.on?' You leave the call.':''} Carry on, at griffquiz.com/new, brings you back here.`,'Go home',()=>{location.href='./'},'Stay here');
};
$('howb').onclick=()=>{const [g,x]=here();if(!howFor(g,x,true))return;S.how=x.k==='title'||x.k==='ready'?'on':'again';clipAt=0;draw()};
$('hows').onclick=()=>{S.hows=howsOn()?'off':'on';draw()};
$('jump').onclick=places;$('whoin').onclick=()=>K.open();$('less').onclick=()=>addMinute(-1);
function names(focus){
  $('names').hidden=false;
  $('nlist').innerHTML=lines('names').map(({t,i})=>i<0?`<div class="gone"><span>${esc(tname(t))} has been taken out</span><button data-b="${esc(t.id)}">Put back</button></div>`:`<div><input data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of ${TM} ${i+1}" placeholder="${cap(TM)} ${i+1}" value="${esc(t.n)}">${S.teams.filter(t=>t.n.trim()).length>1&&t.n.trim()&&!alone_?`<button data-join="${i}" aria-label="Join ${esc(t.n)} with another team">Join with…</button>`:''}${total(t)>0?'':`<button data-r="${i}" aria-label="Remove ${TM} ${i+1}">Remove</button>`}</div>`).join('');
  $('nlist').querySelectorAll('input')[focus]?.focus();
}
$('tn').onclick=()=>names(S.teams.findIndex(t=>!t.n.trim()));
$('nlist').oninput=e=>{S.teams[e.target.dataset.i].n=e.target.value;save()};
$('nlist').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){const i=+e.target.dataset.i+1;if(i===S.teams.length)S.teams.push(team());save();names(i)}};
$('nlist').onclick=e=>{const j=e.target.closest('[data-join]');if(j)return joinTeams(S.teams[j.dataset.join]);const p=e.target.closest('[data-b]');if(p){putBack(p.dataset.b);save();return names(-1)}const b=e.target.closest('[data-r]');if(!b)return;const t=S.teams[b.dataset.r],out=()=>{if(t.n.trim())takeOut(t);else S.teams.splice(S.teams.indexOf(t),1);save();names(-1)};
  const old=()=>sure(`Remove ${esc(t.n)}?`,phones?'Its answers go too. Anyone still in the team has to join again.':'','Remove',out,'Cancel','del');!t.n.trim()?out():phones&&K.able?K.team(t.id,old):old()};
// A list of names pasted into one box makes a line for each
$('nlist').addEventListener('paste',e=>{
  const l=e.clipboardData.getData('text/plain').split(/[\n\r\t;,]+/).map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,200);if(l.length<2)return;e.preventDefault();
  const i=+e.target.dataset.i;S.teams[i].n=l[0];S.teams.splice(i+1,0,...l.slice(1).map(team));save();names(-1);
});
$('n-add').onclick=()=>{S.teams.push(team());save();names(S.teams.length-1)};
$('n-back').onclick=()=>{while(S.teams.length>1&&!S.teams.at(-1).n.trim()&&!total(S.teams.at(-1)))S.teams.pop();$('names').hidden=true;delete laid.names;gone={};draw()};
$('g-back').onclick=()=>{$('goto').hidden=true;wentTo=true;if(practising)notesOnly();backUp()};
$('g-end').onclick=()=>jumpTo(last_(),0);$('g-again').onclick=()=>$('reset').onclick();
$('glist').onclick=e=>{const b=e.target.closest('[data-p]');if(b)jumpTo(+b.dataset.p,+b.dataset.i)};
$('priv').onclick=$('who').onclick=$('klist').onclick=e=>{
  const b=e.target.closest('[data-mk]');
  if(b){
    const d=b.dataset,l=d.t.split(' ').map(t=>[t,S.marks[t]?.[d.r]?.[d.q]]);if(l.every(x=>x[1]===+d.mk))return;undos.push({r:d.r,q:d.q,l,n:wordsOf(QS(d.r)[d.q],d.r,d.q,reply(S.teams.find(t=>t.id===l[0][0])||{},d.r,d.q))||(QS(d.r)[d.q]?.y?nameById(l[0][0]):'')});
    for(const [t] of l){((S.marks[t]||={})[d.r]||={})[d.q]=+d.mk}
    save();notesOnly();return;
  }
  if(e.target.dataset.marks!==undefined)return markOpen();
  if(e.target.dataset.rest!==undefined){
    const l=[...e.target.closest('.marking').querySelectorAll('.chk')].flatMap(x=>{const d=x.querySelector('[data-mk="0"]').dataset;return d.t.split(' ').map(t=>[t,S.marks[t]?.[d.r]?.[d.q],d.r,d.q])}),u={l,n:'the rest are wrong'};
    undos.push(u);for(const [t,,r,q] of l){((S.marks[t]||={})[r]||={})[q]=0}
    save();notesOnly();return oops(`${l.length} marked wrong.`,()=>{undos=undos.filter(x=>x!==u);unmark(u)});
  }
  if(panelClick(e)||changeClick(e))return;
  if('playhere'in e.target.dataset)return goPlay();
  if(e.target.dataset.judge)return e.target.dataset.judge==='1'?right():wrong();
  if(e.target.id==='unmark'){const u=undos.pop();if(u)unmark(u);return}
  if(e.target.closest('[data-hush]')){deaf={};return notesOnly()}
  const line=e.target.closest('[data-read]');if(line&&!(cover&&e.target.closest('.a'))){reading=reading===+line.dataset.read?-1:+line.dataset.read;return tellRead()}
  if(e.target.dataset.reopen){const id=e.target.dataset.reopen;delete S.shut[id];if(S.keep[id]===0)delete S.keep[id];return draw()}
  if(e.target.dataset.tips){QZ.coach.off();tipIs='<section class="tip" data-high="tip"><p>No more tips. More, then Everything else, brings them back.</p></section>';return draw()}
  if(e.target.dataset.do==='askcams')return edit('how','cams');
  if(e.target.dataset.do)return $(e.target.dataset.do).click();
  if(e.target.id==='skip'){const w=turn();let p=S.p+1;while(p<P.length-1&&whose(z,P[p])===w)p++;return go(p)}
  if(e.target.id==='retake'){go(S.p-1,steps(P[S.p-1]).length-1);hand=0;draw();return changed()}
  if(e.target.id==='other')return tell({here:true});
  if(e.target.id==='mineNow'){
    if(!confirmed('mine'))return notesOnly();
    claimed=true;tell({pass:{round:R[P[S.p].r].id,to:role}});return;
  }
  if(e.target.id==='only'){only=!only;laid={};high={};notesOnly();return}
  minsClick(e);
};
// Takes marks back: each is a team, the mark it had, and its round and question where those aren't the same for all
function unmark(u){
  if(u.back){const b=u.back;S.fin=b.fin;S.act=b.act;shown=b.shown;S.buzz=b.buzz;if(b.buzz.id)openBuzzers(b.buzz.out,b.buzz.who)}
  for(const [t,v,r=u.r,q=u.q] of u.l){const m=(S.marks[t]||={})[r]||={};if(v===undefined)delete m[q];else m[q]=v}
  save();u.back?draw():notesOnly();
}
$('k-back').onclick=()=>{$('marks').hidden=true;laid={};high={};only=true;undos=[];draw();backUp()};$('k-undo').onclick=()=>{const u=undos.pop();if(u)unmark(u)};$('remark').onclick=()=>markOpen(true);
$('grid').onclick=e=>{
  if(e.target.id==='s-check'){
    if(owing().length)return markOpen();
    const l=P.filter((g,i)=>i<S.p&&g.r!==undefined&&R[g.r].hid&&S.left[(g.t==='reveal'?'b-':'')+R[g.r].id]>0),r=R[l[0]?.r];if(!r)return;const w=esc(Called(r.by||'main')),n=S.left[(l[0].t==='reveal'?'b-':'')+r.id];
    return sure(`${w} still has ${n} ${n===1?'answer':'answers'} to mark`,`${n===1?'It’s':'They’re'} waiting on ${w}’s controls. The scores put themselves right as ${n===1?'it’s':'they’re'} marked, and nobody’s screen changes.`,`Leave ${n===1?'it':'them'} to ${w}`,()=>{},'Mark them myself','solid',()=>sure('You’ll see the questions and answers',`${esc(rname(r))} becomes your round.`,'Go on',()=>{marksNext=true;tell({pass:{round:r.id,to:role}})}));
  }
  if(e.target.id==='s-pts')return givePoints();if(e.target.id==='s-mark')return markOpen(true);
  if(e.target.id==='s-all'){wide=!wide;return draw()}
  if(e.target.id==='s-add'){S.teams.push(team());draw();return $('n'+(S.teams.length-1)).focus()}
  const p=e.target.closest('[data-b]');if(p){putBack(p.dataset.b);return draw()}
  const b=e.target.closest('[data-x]');if(b){const t=S.teams[b.dataset.x],out=()=>{takeOut(t);draw()};total(t)>0?sure(`Remove ${esc(tname(t))}?`,`It has ${total(t)} points.`,'Remove',out):out()}
};
$('grid').oninput=e=>{const d=e.target.dataset,t=S.teams[d.i];if(d.j===undefined)t.n=e.target.value;else{t.p[COLS[d.j].id]=e.target.value;check(e.target)}totals();save()};
$('grid').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;const d=e.target.dataset,i=+d.i+1;(d.j===undefined?$('n'+i):$(`p${i}-${d.j}`))?.focus()});
// Under More, what matters at this step comes first and everything else is one press away
const FIRST={hold:['ed',phones?'whoin':'tn',phones?'oneroom':'','mixbtn','trybtn','help'],on:['ed','remark','ptsbtn','howb','mixbtn','whoin',phones?'':'tn','invite','help'],end:['remark','ptsbtn','tn','help']},LATER=['ed','remark','ptsbtn','pass','howb','mixbtn','whoin','tn','invite','help','showjoin','telly','oneroom','selfrun','hide','hows','cover','trybtn','practice','tips','big','reset'];
function menu(g){const l=FIRST[g.t==='hold'?'hold':g.t==='board'?'end':'on'];for(const i of LATER)$(i).classList.toggle('later',!l.includes(i))}
$('rest').onclick=()=>{const l=$('more').lastElementChild;l.classList.add('all');$('rest').setAttribute('aria-expanded','true');l.querySelector('.later:not([hidden])')?.focus()};
$('more').addEventListener('toggle',()=>{if(!$('more').open){$('more').lastElementChild.classList.remove('all');$('rest').setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!$('names').hidden)$('n-back').click();if(K.isOpen&&!$('dlg').open)$('i-back').click();if(RP?.isOpen&&!$('dlg').open)$('rp-back').click();$('goto').hidden=true;still.shut();if(!$('mix').hidden)mixShut();if(!$('marks').hidden)$('k-back').click();if($('more').open){$('more').open=false;$('more').firstElementChild.focus()}}
  if($('dlg').open||!$('edbox').hidden)return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||!$('goto').hidden||!$('openp').hidden||K.isOpen||RP?.isOpen||!$('names').hidden||!$('mix').hidden||!$('marks').hidden||['INPUT','SELECT','SUMMARY'].includes(e.target.tagName))return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button'))return;
  // By keyboard, starting the quiz, handing over and closing answers take a second press
  const press=()=>{if(P[S.p].t==='board'&&!S.brk&&!trial)return;if(onward()&&(P[S.p].t==='hold'||(P[after_(S.p)]&&whose(z,P[after_(S.p)])!==role&&!trial)||closing(after_(S.p)).length)&&!early()&&!confirmed('go'))return draw();next()};
  const read=d=>()=>{const l=$('priv').querySelectorAll('.qa>li');if(!l.length)return;reading=Math.max(0,Math.min(l.length-1,reading<0?0:reading+d));tellRead();$('priv').querySelector('.qa .cur')?.scrollIntoView({block:'nearest'})};
  if(e.key==='?'){e.preventDefault();return helpMe()}
  const f={ArrowRight:press,PageDown:press,' ':press,Enter:press,ArrowLeft:prev,PageUp:prev,ArrowDown:read(1),ArrowUp:read(-1),a:()=>shown?reveal():going(reveal),x:()=>{if(owed==='right')wrong()},p:()=>{if(S.auto.on)pausing()},...(z.cams&&!trial?{m:muteAll}:{})}[e.key.length===1?e.key.toLowerCase():e.key];
  if(f){e.preventDefault();f()}
});
setInterval(()=>document.querySelectorAll('.count[data-end]').forEach(e=>{const s=Math.max(0,Math.ceil((e.dataset.end-tnow())/1000));e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}),200);
setInterval(tick,200);if(!unseen)beat();
document.title=`Quizmaster: ${z.title}`;$('qname').textContent=`${z.title} (${CODE})`;$('tn').textContent=NAMES;$('names').querySelector('h1').textContent=NAMES;$('n-add').textContent=alone_?'Add a name':'Add a team';$('ed').onclick=()=>{const r=R[P[S.p]?.r];edit(S.p&&r&&!r.hid?r.id:'')};$('ptsbtn').onclick=()=>givePoints();$('big').onclick=()=>window.open('./#'+CODE,'quiz-screen');$('big').hidden=phones;$('ptsbtn').hidden=!boss||z.scores==='never';$('g-edit').hidden=!boss||practising;$('g-edit').onclick=()=>edit('order');$('fresh').onclick=()=>renew(true);
for(const i of ['tn','reset'])$(i).hidden=!boss;$('mixbtn').hidden=!mixed||!phones;addEventListener('click',e=>{if((e.target.tagName==='BUTTON'&&e.target.id!=='rest')||!e.target.closest('#more'))$('more').open=false});document.body.classList.toggle('inside',inside);
if(unseen){connect();return{tick:due,steer(k,...v){if(Object.prototype.hasOwnProperty.call(steers,k))steers[k](...v)},close(){ws=null;clearTimeout(again_)}}}
$('lock').hidden=true;$('warn').hidden=$('main').hidden=false;
$('pv').firstElementChild.src=`./?preview=${VIEW}`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
if(trial)rehearse();status(false);tuck();draw();if(!trial)connect();
};
if(window.document?.getElementById?.('pv'))quizControls(window);
