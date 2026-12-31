(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='70304bbd79'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('70304bbd79'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The editor: the quiz's settings, rounds and questions, saved as they're changed
(async()=>{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,media,filled,art,ART_NAMES}=QZ,{plan,partName,name}=QZ.order,M=QZ.make;
const [,CODE,KEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t},auth={authorization:'Bearer '+KEY};
if(!CODE)return location.replace('./');
// Quizmasters sign in first
const inside=new URLSearchParams(location.search).has('in');document.body.classList.toggle('inrun',inside);
// A quiz whose key is on this device already opens without signing in
const held=(()=>{try{return(JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).some(q=>q.code===CODE&&q.key===KEY)}catch{return false}})();
if(!inside&&!held&&!localStorage.getItem('quiz-who'))return location.replace(`home.html?to=edit#${CODE}-${KEY}`);
// may: whether whoever made this quiz may have cameras and typed messages: 'yes', 'asked' or 'no', or nothing where that isn't asked for. nobody: it was made without signing in, so it can't
let sync=null,results='',gone=[],Z,rev,role='main',people=[],base,may='',nobody=false;const safe=(f,no)=>{try{return f()??no}catch{return no}};
// A round with the quiz's own rules under it
const eff=r=>QZ.ruled(Z,r),each=r=>QZ.each(eff(r));
const copy=o=>JSON.parse(JSON.stringify(o)),same=M.same;
// A stored quiz with every setting filled in
function whole(q){const {how,...d}=QZ.blank(q.title||'Quiz',q.theme||'party'),z={...d,...q};for(const k of ['intro','interval','prank','win'])z[k]={...d[k],...q[k]};z.rounds=(q.rounds||[]).map(r=>({...QZ.blankR(0),...r}));return z}
// Puts what changed here since `was` on top of what the service has now
function merge(was,here,now){
  // Takes changes from both sides, down to a single box. Where the same box changed twice, this page's stays
  const mix=(w,h,n)=>{
    if(same(h,n))return h;if(same(h,w))return into(h,n);
    const a=Array.isArray(h),ok=h&&n&&w&&[h,n,w].every(x=>typeof x==='object'&&Array.isArray(x)===a)&&(!a||(h.length===n.length&&h.length===w.length&&h.every(x=>x&&typeof x==='object')));
    if(!ok)return h;for(const k of new Set([...Object.keys(h),...Object.keys(n)]))h[k]=mix(w[k],h[k],n[k]);return h;
  },into=(h,n)=>{if(!h||!n||typeof h!=='object'||typeof n!=='object'||Array.isArray(h)||Array.isArray(n))return n;for(const k of Object.keys(h))if(!(k in n))delete h[k];return Object.assign(h,n)};
  const out={...now},W=new Map(was.rounds.map(r=>[r.id,r])),H=new Map(here.rounds.map(r=>[r.id,r])),N=new Map(now.rounds.map(r=>[r.id,r])),ids=z=>z.rounds.map(r=>r.id);
  // The running order and the list of places are taken whole, so two arrangements never mix
  for(const k of Object.keys(here))if(['order','places'].includes(k))out[k]=same(here[k],was[k])?now[k]:here[k];else if(k!=='rounds')out[k]=mix(was[k],here[k],now[k]);
  for(const k of Object.keys(was))if(!(k in here)&&same(was[k],now[k]))delete out[k];
  const best=id=>{const h=H.get(id),n=N.get(id),w=W.get(id);if(!h)return w?null:n;if(!n)return w&&same(h,w)?null:h;if(n.hid)return same(h,n)?h:n;return h.hid?n:mix(w||h,h,n)};
  const list=same(ids(here),ids(was))?[...ids(now),...ids(here).filter(i=>!N.has(i))]:[...ids(here),...ids(now).filter(i=>!H.has(i))];
  out.rounds=list.map(best).filter(Boolean);
  // An arranged order decides the order of the rounds
  if(out.order?.length){const at=new Map(out.order.filter(e=>e.k==='round').map((e,i)=>[e.id,i]));out.rounds.sort((a,b)=>(at.get(a.id)??999)-(at.get(b.id)??999))}
  return out;
}
try{
  const r=await QuizLink.fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth});
  if(r.status===403)return stop('This link doesn’t open a quiz any more. <a href="./">Go to your quizzes</a>');
  const o=await r.json();rev=o.rev;QZ.pass(CODE,o.files);
  role=o.role||'main';may=o.may||'';nobody=!!o.nobody;people=o.masters||[];gone=o.out||[];sync=o.sync||null;results=o.page?`evenings.html#${o.page.group}/${o.page.id}`:`run.html?results=1#${CODE}-${KEY}`;Z=whole(o.quiz);base=copy(Z);
}catch{addEventListener('online',()=>location.reload());return stop('That didn’t get through. Check your connection and reload the page.')}
const main=role==='main',own=r=>(r.by||'main')===role,person=id=>!id||id==='main'?(main?'You':Z.me||'The main quizmaster'):people.find(p=>p.id===id)?.n||'Someone else';
const asked=new URLSearchParams(location.search),small=()=>matchMedia('(max-width:760px),(max-height:480px)').matches,mineOnly=()=>Z.rounds.filter(own);
let at=main?'order':mineOnly()[0]?.id||'none',back=[],ahead=[],sel=null,withAnswer=false,showSet=false,filmList=null,openMore='',moving=false,openEntry=null;
if((main&&['look','people','order','how','file'].includes(asked.get('at')))||['print','share'].includes(asked.get('at'))||Z.rounds.some(r=>r.id===asked.get('at')))at=asked.get('at');
// A page opened again is at the place it was left
else if(main&&(['share','look','how','people','print','file'].includes(history.state?.at)||Z.rounds.some(r=>r.id===history.state?.at)))at=history.state.at;

// ---- Saving, a moment after each change. What isn't saved yet is also kept on this device and goes in when the page next opens
let timer,saving=false,again=false,titled=false,stuck=false,edits=0,kept=false;
const DRAFT=`quiz-draft-${CODE}-${role}`;
const status=(t,bad)=>{$('saved').textContent=t;$('saved').className=bad?'bad':t==='Saved'?'ok':''};
const keep=()=>{try{localStorage.setItem(DRAFT,JSON.stringify({z:Z,base,titled}));kept=true}catch{kept=false}},unkeep=()=>{try{localStorage.removeItem(DRAFT)}catch{}};
function changed(){if(stuck)return;edits++;status('Saving…');clearTimeout(timer);timer=setTimeout(push,700);keep();todo()}
async function push(){
  if(stuck)return;if(saving){again=true;return}
  saving=true;again=false;const n=edits;
  try{
    const sent=copy(Z),r=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'PUT',headers:auth,body:JSON.stringify({quiz:main?sent:{rounds:sent.rounds.filter(own)},rev,titled})}),o=await r.json();
    if(r.status===409){await fetchNew();again=true}
    else if(r.status===403){stuck=true;status('Your link no longer opens this quiz. Copy anything you’ve just typed, then ask for a new link.',true)}
    else if(o.rev){rev=o.rev;titled=false;settle(sent,o.quiz);if(o.kept)toast('That question has been asked already, so it’s back. In the controls you can leave it out of the scores.',true);if(n===edits){status('Saved');unkeep();if(at==='share')anyway.look()}}
    else throw 0;
  }catch{status(kept?`${navigator.onLine===false?'No connection':'Not sent yet'}. Your changes are safe on this device.`:'Not saved. Trying again…',true);clearTimeout(timer);timer=setTimeout(push,4000)}
  saving=false;if(again)push();
}
addEventListener('online',()=>{if($('saved').className==='bad'&&!stuck){clearTimeout(timer);push()}});
// Takes in what others have changed, and keeps what's been typed here
function settle(was,quiz){
  const now=whole(quiz),before=copy(roundOf()||null),line=openEntry===null?null:runs()[openEntry],look=Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]);
  Z=merge(was,Z,now);base=copy(now);
  const after=roundOf();
  if(!same(before,after||null))redraw();
  else if(!same(look,Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]))){side();todo();if(line){openEntry=runs().findIndex(x=>sameLine(x,line));if(openEntry<0)openEntry=null}if(at==='order'||(at==='people'&&!$('main').contains(document.activeElement)))redraw()}
}
let out=gone;
// The owner's answer comes with the quiz. Nothing is said while the service doesn't know
function heardMay(o){if(!o.may||o.may===may)return;mayText=$('mayt')?.value??mayText;const had=barred();may=o.may;nobody=!!o.nobody;if(at!=='how')return;redraw();if(had&&!barred())toast(`You can have ${both()} now.`,true)}
async function fetchNew(quiet){const at=rev,o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth})).json();if(!o.quiz)throw 0;heardMay(o);if(quiet&&(rev!==at||saving||moving||$('saved').textContent!=='Saved'))return;rev=o.rev;out=o.out||[];people=o.masters||[];settle(base,o.quiz)}
const fresh=()=>{if(!document.hidden&&!stuck&&!saving&&!moving&&!dlg.open&&$('saved').textContent==='Saved')fetchNew(true).catch(()=>{})};
setInterval(fresh,15000);document.addEventListener('visibilitychange',fresh);
addEventListener('beforeunload',e=>{if($('saved').textContent!=='Saved'&&$('saved').textContent)e.preventDefault()});
// Each change can be undone: one step for each box typed in, and for each thing taken out, moved or added
let typing='';
// part: something already changed in place, and was: what it held before
const shot=(part,was)=>JSON.stringify([Z,at,sel],part?(k,v)=>v===part?{...v,...was}:v:undefined);
function step(what='',k='',part,was){if(!$('toast').hidden)toast('');if(k&&typing===k)return;typing=k;back.push([shot(part,was),what]);ahead=[];if(back.length>60)back.shift();undoing()}
function undoing(){for(const [i,l,w] of [['undo',back,'Undo'],['redo',ahead,'Redo']]){$(i).hidden=!l.length;$(i).textContent=w;const t=l.at(-1)?.[1];$(i).title=t?`${w} ${t}`:w}}
function restore(from,to){
  const b=from.pop();if(!b)return;typing='';to.push([shot(),b[1]]);ghost=null;const [z,a,s]=JSON.parse(b[0]),now=new Map(Z.rounds.map(r=>[r.id,r]));
  z.rounds=z.rounds.map(r=>{const n=now.get(r.id);return n&&(!own(n)||r.hid)?n:r});Z=z;at=a;undoing();toast('');$('title').value=Z.title;sel=null;draw();changed();
  if(small())view('page');if(s&&roundOf()){sel=s;const q=$('main').querySelector(`[data-q="${path(s)}"]`);q?.scrollIntoView({block:'center'});look()}
}
$('undo').onclick=()=>restore(back,ahead);$('redo').onclick=()=>restore(ahead,back);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.target.closest('input:not([type=radio],[type=checkbox]),textarea,select')||dlg.open)return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}else if(k==='y'){e.preventDefault();$('redo').click()}});
let toasting;
// alone: with nothing to undo
function toast(t,alone){clearTimeout(toasting);$('toast').lastElementChild.hidden=!!alone;$('toast').hidden=!t;$('toast').firstElementChild.textContent=t;if(t)toasting=setTimeout(()=>{$('toast').hidden=true},7000)}
$('toast').lastElementChild.onclick=()=>$('undo').click();

// ---- The questions of a round. One empty question always waits at the end, and is added to the round once something is put in it
const path=s=>`${s.g}/${s.i}`,written=r=>r.q.filter(has);
// A newer kind of question holds what is its own in `x`. Untouched, it is as its kind first makes it
const newKind=q=>q?.y?QZ.kinds().find(k=>k.id===q.y):null,made=k=>safe(()=>copy(k.make?.()||{}),{}),untouched=M.untouched,has=M.begun;
// Whether somebody has put something in a question, a note to its answer included, and in a round: its questions, examples, bonus question, and a question for pictures that isn't its kind's own
const noted=q=>has(q)||!!q?.n?.trim(),holds=r=>[...r.q,...r.eg,r.bonus].some(noted)||!!r.ask?.trim()&&r.ask!==(M.roundKind(r)?.set.ask||'');
const setWords=q=>{q.a=untouched(q)?'':String(safe(()=>newKind(q).words?.(q),'')).slice(0,400)};
const ofKind=id=>{const k=QZ.kinds().find(k=>k.id===id);return k?{...QZ.blankQ(),...made(k),y:id}:QZ.blankQ()};
const waiting=r=>r.kind==='tf'?{...QZ.blankQ(),mc:{l:['True','False'],i:-1}}:r.kind==='mc'?{...QZ.blankQ(),mc:{l:['','','',''],i:-1}}:r.kind?.startsWith('y:')?ofKind(r.kind.slice(2)):QZ.blankQ();
// The question waiting at the end is the same one until it goes into its round
let ghost=null;const waits=r=>{if(ghost?.id!==r.id||ghost.kind!==r.kind||r.q.includes(ghost.q))ghost={id:r.id,kind:r.kind,q:waiting(r)};return ghost.q};
const last=r=>r.q.reduce((n,q,i)=>has(q)?i+1:n,0),num=(r,i)=>r.q.slice(0,i).filter(has).length+1;
const spot=p=>{const [g,i]=p.split('/');return{g,i:+i}};
function get(r,p){const {g,i}=spot(p);if(g==='bonus')return r.bonus;const q=r[g][i];return g==='q'&&(!q||(!has(q)&&!q.mc&&!q.y&&i>=last(r)))?waits(r):q}
// The same, put in the round if it isn't there yet
function need(r,p){const {g,i}=spot(p);if(g!=='q')return get(r,p);const q=get(r,p);
  // The first question of a round that hasn't been given a kind: each has its own screen, unless the other rounds are all read out
  if(!r.kind&&!r.q.some(has)&&r.show==='theme'){const l=Z.rounds.filter(x=>x!==r&&own(x)&&written(x).length&&!QZ.staysOpen(x,Z));if(!l.length||l.some(each))r.show='each'}
  if(r.q[i]!==q){if(i>=r.q.length){i>r.q.length&&r.q.push(...Array.from({length:i-r.q.length},QZ.blankQ));r.q.push(q)}else r.q[i]=q;ghost=null}return q}

// ---- Preview
const ch=new BroadcastChannel(`quiz-maker-${CODE}/edit`);let frame=null,clipAt=0,onPhone=matchMedia('(max-width:760px)').matches;
const slim=m=>m?{k:m.k,id:m.id,from:m.from,len:m.len,fx:m.fx,rate:m.rate,back:m.back,alt:m.alt}:undefined,isClip=m=>m&&m.k!=='pic';
ch.onmessage=e=>{if(e.data.hello&&frame)ch.postMessage({frame,files:QZ.pass(CODE)})};
function see(f){frame={v:1,title:Z.title,theme:wears(),...f};ch.postMessage({frame,files:QZ.pass(CODE)})}
const roundOf=()=>Z.rounds.find(r=>r.id===at);
// The quiz's own look when it has one, or the ready-made one
const wears=()=>QZ.looks?.of?.(Z)??Z.theme;
const viewed=()=>roundOf()||(at===FRONT&&seeing?.k==='round'?byId(seeing.id):null);let seeAt=0;
function look(){
  const r=viewed(),T=theme(wears());let bar='',say='';
  if(r){
    const i=Z.rounds.indexOf(r),c=T.pal[(r.c|0)%10],top=`${i+1}. ${r.name||'Round '+(i+1)}`,q=sel&&own(r)?get(r,path(sel)):null,l=written(r).filter(filled);
    const title=()=>see({k:'title',c,p:`Round ${i+1}`,h:r.name||`Round ${i+1}`,art:r.art});
    if(q&&sel.g==='q'&&!each(r)){
      const n=num(r,sel.i),list=withAnswer!=='read'&&filled(q);
      if(list){see({k:'list',c,top:`${top}: answers`,items:l.map(q=>({t:q.t,a:covers(q)?'…':q.a,o:q.o}))});say=`You read question ${n} out. Players see it here when you go through the answers.`}
      else{title();say='While you read the questions out, players see the name of the round.'}
      if(l.length)bar=`<button data-b="read" aria-pressed="${!list}">While you read</button><button data-b="q" aria-pressed="${list}" ${filled(q)?'':'disabled'}>With the answers</button><button data-b="own">Give each question its own screen</button>`;
    }else if(q){
      const b=sel.g==='bonus',on=withAnswer===true&&!covers(q),m=on&&q.am?q.am:media(q),any=filled(q);
      if(!any&&!b){title();say=`${sel.g==='eg'?'The example':`Question ${num(r,sel.i)}`} appears here as you write it.`}
      else see({k:'q',...own_(q,on),c:b?[T.cur[0],'#ffffff']:c,top:b?`Bonus question ${i+1}`:top,i:sel.g==='q'?num(r,sel.i)-1:sel.i,eg:b?'Bonus question':sel.g==='eg'?'Example':undefined,t:q.t||(b?'What is it?':r.ask||''),o:q.o,m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?{a:q.a,...(q.n?{n:q.n}:{})}:undefined,...(isClip(m)?{clip:{m:slim(m),play:clipAt}}:{})});
      if(any||b)bar=`<button data-b="q" aria-pressed="${!on}">Question</button>${covers(q)?'':`<button data-b="a" aria-pressed="${on}">With the answer</button>`}${parts(q)>1&&!on?`<button data-b="part">Part ${Math.min(stage,parts(q))} of ${parts(q)}</button>`:''}${any&&!covers(q)?`<button data-b="try" aria-pressed="${trying}">Try it</button>`:''}${isClip(m)?`<button data-b="play">${clipAt?'Stop':'Play'}</button>`:''}`;
    }else title();
    if(at===FRONT&&own(r)){const n=last(r),i=sel?sel.i:-1;bar=bar.replace(/<button data-b="(own|try)"[^]*?<\/button>/g,'')+(n?`<span class="nx"><button data-b="prev" ${i<0?'disabled':''}>Previous</button><button data-b="next" ${i<n-1?'':'disabled'}>${i<0?'First question':'Next'}</button></span>`:'')}
    else if(q&&sel.g==='q'&&r.q.some(has))bar+=`<span class="nx"><button data-b="prev" ${sel.i?'':'disabled'}>Previous</button><button data-b="next" ${sel.i<last(r)?'':'disabled'}>Next</button></span>`;
  }else if(at===FRONT&&main){
    const l=runs(),oi=seeing?seeAt:openEntry,e=seeing||l[openEntry]||(openOff?{k:openOff,...(openOff==='interval'?Z.interval:{})}:{}),x=e.k==='round'&&byId(e.id),i=x?Z.rounds.indexOf(x):0,R=QZ.ready(Z).rounds,cfg={...Z.intro,rounds:(R.length?R:Z.rounds).map((r,i)=>({n:r.name||`Round ${i+1}`,c:T.pal[(r.c|0)%10],a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length},play=(k,t)=>`<button data-b="${k}">${showing===k?'Stop':t}</button>`;
    if(showing==='intro')see({k:'intro',at:showAt,cfg});
    else if(showing==='win')see({k:'win',at:showAt,win:[['The Winners'],['Runners-up'],['Third Place']],cfg});
    else if(showing==='hal')see({k:'hal',at:showAt,name:Z.prank.name,want:Z.prank.want,show:Z.prank.show,rounds:cfg.rounds});
    else if(e.k==='interval')see({k:'interval',title:e.title||'Interval',pic:e.pic,end:showing==='late'?showAt:Date.now()+(+e.mins||5)*60000,lines:timesUp(e)});
    else if(e.k==='note')see(noteFrame(e,T));
    else if(e.k==='scores'||e.k==='win')see({k:'board',h:l.slice(oi+1).some(y=>y.k==='scores')?'Scores':'Final scores',last:!l.slice(oi+1).some(y=>y.k==='scores'),rows:[['Team one',14],['Team two',11],['Team three',9],['Team four',6]].map(([n,s],i)=>({p:String(i+1),n,s}))});
    else if(x||e.k==='answers'){const r=x||byId(e.ids[0]);see({k:'title',c:T.pal[(r.c|0)%10],p:x?`Round ${i+1}`:'Answers',h:nameOf(r),art:r.art})}
    else see({k:'hold',when:Z.when||undefined});
    if(!e.k)say='What people see when they arrive. Press See it on any line to play it here.';
    bar=e.k==='intro'?play('intro','Play the opening show'):e.k==='win'?play('win','Play the winners’ show'):e.k==='interval'?`<button data-b="late">${showing==='late'?'Back to the countdown':'Show what it says at the end'}</button>`:e.k==='prank'?play('hal','Play the pretend restart'):e.k==='note'&&isClip(e.m)?`<button data-b="play">${clipAt?'Stop':'Play'}</button>`:'';
  }else{see({k:'hold',when:Z.when||undefined});say='What people see when they arrive.'}
  tryOut(r&&sel&&own(r)?get(r,path(sel)):null,!!r&&(sel?.g!=='q'||each(r)));
  $('pvsay').textContent=say;$('pvbar').innerHTML=bar+`<button data-b="phone" aria-pressed="${onPhone}">On a phone</button>`;
  $('pv').classList.toggle('phone',onPhone);fitPv();
}
const fitPv=()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/(onPhone?390:1280)})`};
let showing='',showAt=0;
// What a newer kind of question adds to its screen. tried: what the maker has answered while trying it
let stage=1,trying=false,tried={};
const parts=q=>q?.y?safe(()=>QZ.stages(q),1):1,seed=()=>`${at}/${sel?path(sel):''}`;
const mineAs=q=>tried.v?[{id:'me',v:tried.v,at:4000,n:'You'}]:[];
// Made-up teams, so the screens with everyone's answers look as they will. They stay the same while the question does
let crowd={};
function others(q,right=true){
  const k=newKind(q),key=JSON.stringify([q.y,q.t,q.x]);if(crowd.key!==key)crowd={key,l:k.pretend?[1,2,3].map(i=>({id:'t'+i,v:String(safe(()=>k.pretend(q,right&&i===1),'')),at:i*4000,n:['Team one','Team two','Team three'][i-1]})).filter(e=>e.v):[]};
  return crowd.l;
}
const everyone=q=>[...mineAs(q),...others(q)],ballots=(q,v)=>{const k=newKind(q);return k.pretendVote&&v?(crowd.b||=others(q).map(e=>({id:e.id,v:String(safe(()=>k.pretendVote(v),''))})).filter(e=>e.v)):[]};
function own_(q,on){
  if(!newKind(q))return{};
  try{const d=QZ.ask(q,Math.min(stage,parts(q)),seed()),v=QZ.phases(q).length>1?newKind(q).gallery?.(q,everyone(q),seed()):undefined,vote=tried.vote&&!on?{phase:QZ.phases(q)[1],v}:{};return{...d,...(on?QZ.tell(q,everyone(q),ballots(q,v)):{}),...vote,...(parts(q)>1?{stage:Math.min(stage,parts(q))}:{})}}catch{return{}}
}
// The player's side of a question, for the maker to try
function tryOut(q,shown){
  const box=$('try'),on=trying&&shown&&has(q);box.hidden=!on;if(!on){tried={};box.innerHTML='';box.dataset.for='';return}
  const k=newKind(q),d=k?safe(()=>QZ.ask(q,Math.min(stage,parts(q)),seed()).d,{}):{},o=!k&&q.o,key=JSON.stringify([seed(),q.y,d,o,k?.secret?q.x?.secret:0]);
  if(box.dataset.for===key)return;box.dataset.for=key;tried.vote=false;const T=theme(wears()),c=T.pal[(roundOf().c|0)%10];
  box.style.cssText=QZ.tones(c[0],c[1]);
  box.innerHTML=`<h3>What players do</h3>${k?.secret?`<p>One team is shown this, and nobody else:</p><p class="sec_">${esc(q.x?.secret||'')}</p><p>The others answer here.</p>`:''}${k?.buzz?'<button class="bz">Buzz</button>':`<div class="tb">${k?'':o?`<div class="to">${o.map((x,i)=>`<button data-v="${esc(x)}" aria-pressed="false"><b>${M.LET[i]}</b> ${esc(x)}</button>`).join('')}</div>`:'<input aria-label="Your answer" placeholder="Your answer" autocomplete="off">'}</div><button class="solid ck">Hand it in</button>`}<p class="tr" role="status"></p>`;
  const say=t=>{box.querySelector('.tr').textContent=t},set=v=>{tried.v=String(v);say('')},tb=box.querySelector('.tb');
  if(k?.buzz){box.querySelector('.bz').onclick=()=>{QZ.fx?.('buzz');say('You’re in first. The quizmaster says whether you’re right.')};return}
  if(k){try{k.input?.(tb,d,tried.v||'',set,{label:'Your answer',tv:false,small:true,code:CODE,phase:'ask',mine:tried.v||'',upload,seed:seed(),me:'You',teams:['Team one','Team two','Team three'].map((n,i)=>({id:'t'+(i+1),n})),both:false,open:Date.now(),buzz(){}})}catch{tb.textContent='This kind can’t be tried here.'}}
  else if(o)tb.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;set(b.dataset.v);tb.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
  else tb.firstElementChild.oninput=e=>set(e.target.value);
  box.querySelector('.ck').onclick=()=>{
    if(!tried.v?.trim())return say('Answer it first.');
    if(k&&safe(()=>QZ.phases(q).length,1)>1){tried.vote=true;withAnswer=false;look();return say(QZ.phases(q)[1]==='vote'?'In the quiz, everyone’s answers go up now, and teams vote.':'In the quiz, everyone’s answers go up on the screen now.')}
    const m=safe(()=>QZ.marks(q,[{id:'me',v:tried.v,at:4000,n:'You'}],[]).me,null);withAnswer=true;look();
    say(m===null?'You’d decide this one yourself.':m>=1?'Right.':m>0?`Partly right: ${Math.round(m*100)}% of the points.`:`Wrong. It’s ${q.a||'not written yet'}.`);
  };
}
$('pvbar').onclick=e=>{
  const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;
  if(b==='q'||b==='a'||b==='read'){withAnswer=b==='read'?'read':b==='a';clipAt=0}else if(b==='play')clipAt=clipAt?0:Date.now();else if(b==='part'){const n=parts(get(viewed(),path(sel)));stage=stage%n+1}else if(b==='try'){trying=!trying;tried={}}else if(b==='phone')onPhone=!onPhone;else if(b==='own'){step('changing how you ask it');roundOf().show='each';withAnswer=false;changed();redraw()}
  else if(at===FRONT&&(b==='prev'||b==='next')){const i=(sel?sel.i:-1)+(b==='next'?1:-1);sel=i<0?null:{g:'q',i};withAnswer=false;clipAt=0;stage=1;tried={}}
  else if(b==='prev'||b==='next'){sel={g:'q',i:sel.i+(b==='next'?1:-1)};clipAt=0;stage=1;tried={};mark();$('main').querySelector(`[data-q="${path(sel)}"]`)?.scrollIntoView({block:'center'})}
  else{showing=showing===b?'':b;showAt=Date.now()}look();$('pvbar').querySelector(`[data-b="${b}"]:not(:disabled)`)?.focus();
};
const timesUp=e=>(e.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',`${+e.mins||5} minutes`).replaceAll('{time}',`${+e.mins||5} minutes`));
// A message from the running order, or its words on a title page where notes can’t be drawn
let notes;
function noteFrame(e,T){
  notes??=safe(()=>!!QZ.render({k:'note',theme:wears(),p:'a',h:'b',c:T.pal[0]},CODE).h,false);const f={p:e.p||'',h:e.h||(e.m?'':'Your message'),c:T.pal[1],art:15};
  return notes?{k:'note',...f,m:slim(e.m),...(isClip(e.m)?{clip:{m:slim(e.m),play:clipAt}}:{})}:e.m?{k:'q',c:f.c,top:f.p,i:0,eg:' ',t:f.h,m:slim(e.m),...(isClip(e.m)?{clip:{m:slim(e.m),play:clipAt}}:{})}:{k:'title',...f};
}

// ---- Side list
const SETS=[['order','Whole quiz'],['share','Invite people'],['look','Name, date and look'],['how','How it’s played'],['people','Quizmasters'],['print','Printing'],['file','Copies and deleting']];
const howMany=(n,b)=>`${n||'No'} ${n===1?'question':'questions'}${b?' and a bonus question':''}`;
function side(){
  if(moving)return;const T=theme(wears());$('sidet').textContent=Z.title||'Untitled quiz';
  $('sets').innerHTML=SETS.filter(([k])=>main||k==='print'||k==='share').map(([k,n])=>`<button data-at="${k}" ${at===k?'aria-current="true"':''}>${n}</button>`).join('');
  $('rounds').innerHTML=Z.rounds.map((r,i)=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(has).length;return `<li ${main?'data-sort':''}><button data-at="${r.id}" ${at===r.id?'aria-current="true"':''}><i ${main?`data-grip title="Drag to move this round"`:''} style="--c:${c[0]};--t:${c[1]}">${i+1}</i><span>${esc(r.name||(own(r)?'Untitled round':`${person(r.by)}’s round`))}<small>${people.length?`${esc(person(r.by))}: ${howMany(n,filled(r.bonus)).replace(/^N/,'n')}`:howMany(n,filled(r.bonus))}</small></span></button></li>`}).join('');
  const m=M.length(Z);$('long').textContent=m&&!main?`The quiz takes about ${M.spell(m)}.`:'';$('rehearse').hidden=main||!mineOnly().some(r=>r.q.some(filled)||filled(r.bonus));$('rehearse').textContent='Rehearse your part';
}

// ---- Gentle checks. What's missing comes first, then things worth a look, which can be waved away
const plainText=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const fineList=()=>{try{return JSON.parse(localStorage.getItem('quiz-fine'))||[]}catch{return[]}};
const isFine=id=>fineList().includes(id),setFine=id=>{try{localStorage.setItem('quiz-fine',JSON.stringify([id,...fineList()].slice(0,300)))}catch{}};
const middle=l=>{l=[...l].sort((a,b)=>a-b);return l[l.length>>1]||0};
// What to say about one question, if anything
function remark(r,p){
  const q=get(r,p);if(!q||!has(q))return null;const t=plainText(q.t),a=plainText(q.a),m=media(q),nk=newKind(q),miss=M.lack(q,p[0]==='b');if(miss)return{miss:1,t:miss};
  const soft=[];
  if(t||m){const all=mineOnly().flatMap(x=>[...x.q,x.bonus].filter(Boolean).map(y=>[x,y])),twin=all.slice(0,Math.max(0,all.findIndex(([,y])=>y===q))).find(([,y])=>(t?plainText(y.t)===t&&plainText(y.a)===a&&(media(y)?.id||'')===(m?.id||''):!y.t.trim()&&media(y)?.id===m.id));if(twin)soft.push([`The same question is ${twin[0]===r?'in this round twice':`also in ${twin[0].name||`round ${Z.rounds.indexOf(twin[0])+1}`}`}.`,'twin'])}
  if(!nk&&a.length>3&&!/^(true|false)$/.test(a)&&!/\bor\b/.test(t)&&` ${t} `.includes(` ${a} `))soft.push(['The answer is in the question.','given']);
  const s=isClip(m)&&m.k!=='film'?+m.secs||+m.len||0:0;if(s>30)soft.push([`This ${m.k==='sound'?'sound':'clip'} is ${s} seconds long. Ten to twenty is usually plenty.`,'clip']);
  for(const [x,k] of soft){const id=`${k}:${t.slice(0,60)}:${m?.id||''}`;if(!isFine(id))return{t:x,id}}
  return null;
}
// What to say about a whole round
function overall(r){
  const n=r.q.filter(filled).length,others=Z.rounds.filter(x=>x!==r).map(x=>x.q.filter(filled).length).filter(Boolean),mid=middle(others),l=r.q.filter(q=>q.o&&!/^(true|false)$/i.test(q.a)),same_=l.length>3&&new Set(l.map(q=>q.o.indexOf(q.a))).size===1;
  if(same_)return{t:`The right answer is ${M.LET[l[0].o.indexOf(l[0].a)]} every time.`,id:`letter:${r.id}:${l.length}`,mix:1};
  if(others.length>1&&n>7&&n>mid*1.7)return{t:`This round has ${n} questions. The others have about ${mid}.`,id:`long:${r.id}:${n}`};
  return null;
}
function gaps(){
  const soft=[];
  Z.rounds.forEach((r,i)=>{
    const n=`Round ${i+1}`;if(!own(r)){const k=r.q.filter(filled).length;if(main&&k&&k<5)soft.push({t:`${n}: ${person(r.by)} has written ${k} ${k===1?'question':'questions'} so far`,at:r.id});return}
    for(const [p,w] of [...r.q.map((q,k)=>[`q/${k}`,`question ${num(r,k)}`]),...r.eg.map((q,k)=>[`eg/${k}`,'the example']),...(r.bonus?[['bonus/0','the bonus question']]:[])]){const m=remark(r,p);if(m&&!m.miss)soft.push({t:`${n}, ${w}: ${m.t[0].toLowerCase()+m.t.slice(1).replace(/\.$/,'')}`,at:r.id,q:p})}
    const o=overall(r);if(o&&!isFine(o.id))soft.push({t:`${n}: ${o.t[0].toLowerCase()+o.t.slice(1).replace(/\.$/,'')}`,at:r.id});
  });
  return[M.left(Z,role,people),soft];
}
// A quiz of an hour or more with no interval is offered one, until somebody says no
const longOne=()=>main&&M.length(Z)>=60&&!runs().some(e=>e.k==='interval')&&!isFine('interval:'+CODE);
function todo(){
  const [g,soft]=gaps(),any=Z.rounds.some(r=>r.q.some(filled)),ready=!g.length&&(main?any:+Z.when&&Z.when-Date.now()<4*36e5);
  for(const i of ['run','run2'])$(i).className=ready?'solid':'';
  // The main quizmaster has all of it on the first page, and one line of it beside the others
  if(main){became(ready);if($('stand')){const h=stand(g,soft,any);if($('stand').h!==h){$('stand').h=h;$('stand').innerHTML=h;$('stand').className='stand '+(g.length?'':'ok')+(news?' fresh':'')}}$('todo').innerHTML=at===FRONT?'':`<button data-at="${FRONT}" class="${g.length?'':'ok'}">${g.length?`Not ready yet: ${g.length} ${g.length===1?'thing':'things'} left`:'Ready to run'}</button>`;return}
  const list=(h,l)=>l.length?`<b>${h}</b>${l.slice(0,6).map(x=>`<button data-at="${x.at}" ${x.q?`data-go="${x.q}"`:''}>${esc(x.t)}</button>`).join('')}${l.length>6?`<span>And ${l.length-6} more.</span>`:''}`:'';
  $('todo').innerHTML=list('Still to finish',g)+list('Worth a look',soft)+(!g.length&&!soft.length&&any&&mineOnly().every(r=>written(r).length>4)?`<b class="ok">${mineOnly().length>1?'Your rounds are ready':'Your round is ready'}</b><p>Nothing more to do${+Z.when>Date.now()?` until ${esc(M.when(Z.when))}`:' until the quiz'}. Then open your invitation again and press Join the quiz.</p>`:'');
}
// ---- The first page: where the quiz stands, its settings, and the evening from top to bottom
const FRONT='order';let allLeft=false;
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>';
// The box at the top. What is left goes to its place with a press. What could only be better never keeps a quiz from being ready
function stand(g,soft,any){
  const R=QZ.ready(Z).rounds,n=R.reduce((s,r)=>s+r.q.length+(r.bonus?1:0),0),m=M.length(Z),go=x=>`<button data-to="${x.at}" ${x.q?`data-at_="${x.q}"`:''}>${esc(x.t)}</button>`,most=allLeft?999:g.length?3:2,done=M.ended(sync),live=!done&&sync?.pos&&sync.pos!=='hold'&&(!Z.when||Z.when-Date.now()<4*36e5||Date.now()-(+sync.on||0)<12*36e5),first=!any&&(mineOnly().find(r=>!written(r).length)||mineOnly()[0]);
  const facts=l=>`<ul class="facts">${l.filter(Boolean).map(t=>`<li>${t}</li>`).join('')}</ul>`,size=any?`${R.length} ${R.length===1?'round':'rounds'}, ${n} ${n===1?'question':'questions'}, about ${esc(M.spell(m))}`:'Nothing written yet',code=`Players’ code <b class="pc">${CODE}</b>`,date=Z.when?`<b>${esc(M.when(Z.when))}</b>`:'<button class="lk" data-to="look" data-when>Say when it starts</button>';
  if(done)return `<h2><i>${TICK}</i>It’s been played</h2>${facts([done.w.length?`<b>${esc(QZ.typed.some(done.w))} won</b>`:'',done.at?`${M.away(done.at)}, ${esc(M.when(done.at))}`:'',size])}<div class="row"><a class="btn solid" href="${results}">See the results</a><a class="btn" href="home.html?again=${CODE}">Play it again</a></div>`;
  if(live)return `<h2>It has started</h2>${facts([size,code])}<div class="row"><button class="solid" id="srun">Carry on</button></div>`;
  const list=(h,l)=>l.length?`<b class="lh">${h}</b><div class="todo_">${l.slice(0,most).join('')}${l.length>most?`<button data-allleft>Show the other ${l.length-most}</button>`:''}</div>`:'';
  if(!any)return `<h2>Not ready yet</h2>${facts([size,code])}<div class="row">${first?`<button class="solid" data-to="${first.id}">Write round ${roundNo(first)}</button>${QZ.library?.pick?`<button data-lib="${first.id}">Choose a ready-made round</button>`:''}`:'<button class="solid" data-can_>Add a round</button>'}${Z.when?'<button data-to="share">Invite people</button>':''}</div>${list('Not started yet',g.filter(x=>x.by).map(go))}`;
  const better=[...(longOne()?[`<span class="two_"><button data-sw_="interval">It’s about ${esc(M.spell(m))} long: add an interval</button><button data-fine="interval:${CODE}">No, thank you</button></span>`]:[]),...soft.map(go)];
  const out_=M.empties(Z),none=esc(M.leftOut(Z)),more=!g.length&&out_[0];
  return `<h2>${g.length?'Not ready yet':`<i>${TICK}</i>Ready to run`}</h2>${news?'<p class="news" role="status">That’s everything. The quiz is ready.</p>':''}${facts([size,none,date,code])}${g.length?list(g.length===1?'One thing left':`${g.length} things left`,g.map(go)):''}
<div class="row">${g.length?'':'<button class="solid" id="srun">Run the quiz</button>'}<button data-to="share">Invite people</button>${more?`<button data-to="${more.id}">Write round ${roundNo(more)}</button>`:''}<button id="sreh">Rehearse</button>${g.length?'<button id="srun" class="lk">Run it as it is</button>':''}</div>${g.length||Z.when||anyway.on()?'':`<p class="when_">${M.starts}</p>`}${g.length?'':list('It could be better still',better)}`;
}
// Says once that every round is written and the quiz ready: in the box, and at the top of the page as well where the box is out of sight
let news=false,wasReady=null,newsT;
function became(can){
  const ready=can&&!M.empties(Z).length,now=ready&&(wasReady===false||wasReady===null&&asked.has('new'));wasReady=ready;if(!ready)news=false;if(!now)return;news=true;
  requestAnimationFrame(()=>{const b=$('stand')?.getBoundingClientRect();if(b&&b.bottom>80&&b.top<innerHeight-60)return;$('news').hidden=false;clearTimeout(newsT);newsT=setTimeout(()=>{$('news').hidden=true},9000)});
}
// Puts the remarks under the questions, leaving out what's missing from the one being written
function remarks(){
  const r=roundOf();if(!r||!own(r)||!$('qs'))return;
  const html=(m,k)=>m?`${esc(m.t)}${m.mix?`<button data-mix>Mix them up</button>`:''}${m.id?`<button data-fine="${esc(m.id)}">That’s fine</button>`:''}`:'';
  $('main').querySelectorAll('[data-q]').forEach(el=>{const p=el.dataset.q,m=covers(get(r,p))?null:remark(r,p),n=el.querySelector('.note'),h=m&&!(m.miss&&el.contains(document.activeElement))?html(m):'';if(n.dataset.h!==h){n.dataset.h=h;n.innerHTML=h}});
  const o=overall(r);$('whole').innerHTML=o&&!isFine(o.id)?html(o):'';foot(r);
}
// At the foot of a round Done stands out once the round has five questions and nothing in it is unfinished. Until then it is the next question
function foot(r){
  const n=$('nextq'),d=$('rdone');if(!n||!d||!r)return;const done=written(r).length>4&&![...r.q.map((q,i)=>'q/'+i),...(r.bonus?['bonus/0']:[])].some(p=>{const q=get(r,p);return M.begun(q)&&!!M.lack(q,p[0]==='b')});n.classList.toggle('solid',!done);d.classList.toggle('solid',done);
}
let soonNote;const noteSoon=()=>{clearTimeout(soonNote);soonNote=setTimeout(remarks,900)};

// ---- Going from page to page. On a phone the list and the page take turns, and Back goes between them
const view=v=>{document.body.dataset.view=v};
$('side').onclick=e=>{const b=e.target.closest('[data-at]');if(b){open(b.dataset.at);if(b.dataset.go)go(b.dataset.go)}};
function go(p){const q=$('main').querySelector(`[data-q="${p}"]`);if(!q)return;q.scrollIntoView({block:'center'});const l=[...q.querySelectorAll('[data-k=t],[data-k=o]:not([type=hidden]),[data-k=a]')];(l.find(x=>!x.value.trim())||l[0])?.focus({preventScroll:true})}
let frontY=0,frontOpen=null;
function open(k){
  const was=at,front=main&&small();if(k==='intro'){k=FRONT;opensOn='intro'}if(was===FRONT&&k!==FRONT){frontY=scrollY;frontOpen=[runs()[openEntry],openOff];news=false}
  giving=false;  toast('');openEntry=null;openOff='';seeing=null;stage=1;tried={};typing='';showSet=false;openMore='';at=k;sel=null;withAnswer=false;clipAt=0;showing='';if(opensOn){openLine(opensOn);opensOn=''}draw();$('main').scrollTop=0;if(k==='share')anyway.look();
  if(front){if(k!==FRONT&&was===FRONT)history.pushState({page:1,at:k},'');else history.replaceState(k===FRONT?{}:{...history.state,page:1,at:k},'');scrollTo(0,0);fitSheet()}
  else if(main)history.replaceState({...history.state,at:k===FRONT?undefined:k},'');
  else if(small()){if(document.body.dataset.view!=='page'){view('page');history.pushState({page:1},'')}scrollTo(0,0);fitSheet()}
}
// Back to the first page, where it was left
function home_(){at=FRONT;sel=null;seeing=null;openMore='';toast('');$('news').hidden=true;const [e,o]=frontOpen||[],i=e?runs().findIndex(x=>sameLine(x,e)):-1;openEntry=i<0?null:i;openOff=o||'';draw();scrollTo(0,frontY)}
$('all').onclick=()=>{if(history.state?.page&&!history.state.first)return history.back();history.replaceState({},'');if(main)home_();else{view('list');scrollTo(0,0)}};
$('see').onclick=()=>{document.body.classList.add('peek');history.pushState({page:document.body.dataset.view==='page'?1:0,peek:1},'');fitPv();$('unsee').focus()};
$('unsee').onclick=()=>{if(history.state?.peek)history.back();else unpeek()};
function unpeek(){document.body.classList.remove('peek');if(clipAt||seeing||showing){clipAt=0;seeing=null;showing='';if(at===FRONT)sel=null;look()}if(sel)$('main').querySelector(`[data-q="${path(sel)}"]`)?.scrollIntoView({block:'center'})}
addEventListener('popstate',()=>{if(document.body.classList.contains('peek'))unpeek();else if(!history.state?.page&&small()){if(main){if(at!==FRONT)home_()}else{view('list');scrollTo(0,0)}}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('peek')&&!dlg.open)$('unsee').click()});
// Runs the person's own part with made-up players, once what was typed is saved
$('rehearse').onclick=async()=>{await flush();location.href=`run.html?rehearse=1&from=edit#${CODE}-${KEY}`};
$('codes2').onclick=()=>$('codes').click();$('run2').onclick=()=>$('run').click();
$('addr').onclick=async()=>{
  if(!main){const r=QZ.blankR(Z.rounds.length);r.q=[];try{await flush();await ask({op:'more',r});status('Saved');open(r.id)}catch{status('That didn’t get through. Try again.',true)}return}
  step('adding a round');const r=QZ.blankR(Z.rounds.length),u=Z.rules?null:Z.rounds[0]?.rules;r.q=[];
  // Rules that every round has go to a new one as well
  if(u&&!u.top&&Z.rounds.every(x=>!x.hid&&same(x.rules,u)))r.rules=copy(u);Z.rounds.push(r);changed();open(r.id)};

// ---- Kinds of round to start from. Each sets how the round is asked and what its boxes say
const kindOf=r=>M.roundKind(r);
// An empty round: its first question to write, a round to take instead, and under them the kinds to start from. Then what the round's kind brings: an example for one that has been started
const starter=r=>`<div class="sec first"><h2>Questions</h2><p class="hint" id="tally">${tally(r)}</p><div class="row">${QZ.library?.pick?'<button id="lib">Choose a ready-made round</button>':''}<button id="paste">Paste in a list</button>${mineList().length?'<button id="mine_">From another of your quizzes</button>':''}</div><p class="note" id="whole"></p><div id="qs">${cards(r)}</div></div><div class="sec" id="kinds_"><h2>Or start from a kind of round</h2><p class="hint">Pictures, buzzers, drawing and more. You can still mix in any kind of question.</p><div id="pick"></div></div>`;
const example=r=>{
  const k=kindOf(r);if(!k||written(r).length>2)return'';const other=written(r).length?'':'<button data-kind="">Choose another kind of round</button>';
  if(!k.eg)return `<div class="good line"><i>${M.icon(k)}</i><p><b>${esc(k.name)}</b><br>${esc(k.hint||'')}</p>${other}</div>`;const [q,a,o]=k.eg;
  return `<div class="good"><b>A good one looks like this</b><p class="gq">${typeof q==='number'?`<i>${art(q)}</i>${esc(k.set.ask)}`:esc(q)}</p>${o?`<p class="go">${o.map((x,i)=>`<span class="${x===a?'yes':''}">${M.LET[i]}. ${esc(x)}</span>`).join('')}</p>`:`<p class="ga">${esc(a)}</p>`}<p>${esc(k.tip)}</p>${other}</div>`};
function setKind(r,k){
  step('choosing a kind of round');const was=kindOf(r);r.q=r.q.filter(noted);M.startAs(r,k);const open=kindOf(r)?.open;if(open)QZ.closing.put(r,open,Z);else if(was?.open&&r.open===was.open)QZ.closing.put(r,'',Z);changed();redraw();
  if(k&&k!=='pic'&&k!=='music')go(`q/${last(r)}`);
}
// Rounds that people come back to all evening: what that means, and the offer of it for a round that looks like one
const puzzling=r=>/\b(cryptic|crossword|puzzles?|riddles?|brain ?teasers?|anagrams?|conundrums?)\b/i.test(r.name||'');
function evening(r){
  if(Z.answers!=='phones'&&!QZ.staysOpen(r,Z))return'';const i=Z.rounds.indexOf(r);
  if(QZ.staysOpen(r,Z))return`<div class="eve"><p><b>Open all evening.</b> People can come back to it until you give its answers, at the end.${i&&main?' It works best as the first round.':''}</p>${i&&main?'<button data-front>Make it the first round</button>':''}</div>`;
  return puzzling(r)&&!QZ.whyShut(r)?'<div class="eve"><p>Puzzles like these can stay open all evening.</p><button data-eve>Keep it open all evening</button></div>':'';
}
// ---- The kind of one question
const isTF=l=>l.length===2&&l[0]==='True'&&l[1]==='False';
const nowKind=q=>{const c=q.y?null:M.choices(q);return newKind(q)?'y:'+q.y:c?isTF(c.l)?'tf':'mc':'text'};
const wasKind=new WeakMap();
// Turns a question into another kind. Its text, picture, note and points stay, its answer goes across when it can, and going back brings back what it had
function toKind(p,id){
  const r=roundOf(),pic=id==='pic'||id==='music',wanted=id==='music'?'sound':'pic';if(pic)id=newKind(get(r,p))?'text':nowKind(get(r,p));
  if(id!==nowKind(get(r,p))){
    step('changing the kind of question');const q=need(r,p),c=q.y?null:M.choices(q),box=wasKind.get(q)||{};box[nowKind(q)]=copy({x:q.x,o:q.o,mc:q.mc,a:q.a});wasKind.set(q,box);
    const word=c?c.l[c.i]?.trim()||q.a||'':q.a||'',said=o=>typeof o==='string'?o:o&&typeof o.t==='string'?o.t:'',lists=['o','l','items'].map(k=>q.x?.[k]).filter(Array.isArray).map(l=>l.map(said)).find(l=>l.some(Boolean)),right=q.x?.l?.find?.(o=>o?.r&&o.t)?.t||word,given=newKind(q)&&made(newKind(q)).p,list=(c&&!isTF(c.l)?c.l:lists||[]).filter(x=>x.trim()),had=box[id];
    for(const k of ['y','x','o','mc'])delete q[k];if(given&&q.p===given)delete q.p;
    if(id.startsWith('y:')){
      const k=QZ.kinds().find(k=>'y:'+k.id===id),m=made(k);for(const f of Object.keys(m))if(f==='x'||!q[f])q[f]=m[f];q.y=k.id;
      if(had)q.x=had.x;else{
        const x=q.x||={},as=copy(x),n=QZ.typed?.number(word);
        if(x.n===''&&/^[^a-z]*\d/i.test(word)&&!Number.isNaN(n))x.n=String(n);if(x.a==='')x.a=word;for(const f of ['o','l','items'])if(list.length>1&&Array.isArray(x[f])&&x[f].every(v=>typeof v==='string'))x[f]=[...list];
        // Kinds whose things are in rows: the right one keeps its tick where a kind has one
        if(list.length>1&&Array.isArray(x.l)&&x.l.length&&x.l.every(o=>o&&typeof o==='object'&&!Object.keys(o).length)){x.l=list.slice(0,8).map(t=>({t,...(k.group==='Choose'&&t===right?{r:1}:{})}));if(!safe(()=>k.words(q),'').includes(k.group==='Choose'?right:list[0]))q.x.l=as.l}
        if(k.id==='truth'&&/^f/i.test(word))x.r=1;
        if(safe(()=>{k.words?.(q);k.check?.(q);return true},false)!==true)q.x=as;
      }
      setWords(q);
    }else if(had){q.a=had.a||'';if(had.o)q.o=had.o;if(had.mc)q.mc=had.mc}
    else if(id==='tf')M.choose(q,['True','False'],/^t/i.test(word)?0:/^f/i.test(word)?1:-1);
    else if(id==='mc'){let l=list.length>1?list.slice(0,6).map(x=>x.slice(0,60)):['','','',''],i=l.findIndex(x=>x&&x===right);if(i<0&&word&&!/^(true|false)$/i.test(word)){i=l.findIndex(x=>!x);if(i>=0&&list.length<2)i=Math.random()*l.length|0;if(i>=0)l[i]=word.slice(0,60);else i=-1}M.choose(q,l,i)}
    else q.a=word;
    changed();openMore=openMore===p?p:'';if(!each(r)||spot(p).g!=='q')redraw();else recard(p);tried={};stage=1;look();side();
  }
  if(pic)return pickMedia(p,'m',wanted);
  const el=$('main').querySelector(`[data-q="${p}"]`),e=el&&[...el.querySelectorAll('[data-k=t],[data-k=o]:not([type=hidden]),[data-k=a],.kx input:not([type=hidden],[type=file],[type=radio],[type=checkbox]),.kx textarea')].find(x=>!x.value.trim());(e||el?.querySelector('[data-pick]'))?.focus();
}
// The chooser for one question. An example is only shown and explained, so kinds that need the teams to do something aren't offered for one
const kindsFor=(p,q)=>M.kinds().filter(k=>!k.y||spot(p).g!=='eg'||'y:'+q.y===k.id||(!['Everyone together','Up on your feet'].includes(k.group)&&!QZ.kindOf({y:k.y}).buzz));
function chooseKind(p){
  const q=get(roundOf(),p);
  dialog(`<h2>What kind of question?</h2><div id="pick"></div><div class="row"><button data-close>Leave it as it is</button></div>`,()=>{dlg.classList.add('wide');M.picker($('pick'),kindsFor(p,q),id=>{dlg.close();toKind(p,id)},nowKind(q))});
}
// Draws the fields of newer kinds of question. Each change they make is a step that can be undone
function mount(){
  $('main').querySelectorAll('.kx:not([data-on])').forEach(box=>{
    box.dataset.on=1;const p=box.closest('[data-q]').dataset.q,q=get(roundOf(),p),k=newKind(q);if(!k)return;let was=copy({x:q.x,a:q.a});
    const change=()=>{
      const r=roundOf();if(!r)return;step('changing a question',`${at}/${p}/x${[...box.querySelectorAll('*')].indexOf(document.activeElement)}`,q,was);
      setWords(q);if(get(r,p)===q)need(r,p);was=copy({x:q.x,a:q.a});tried={};changed();grown(r,p);side();look();remarks();noteSoon();
    };
    try{k.edit?.(box,q,change,tools)}catch{box.textContent='The boxes for this kind of question didn’t open. Reload the page.'}
  });
  if($('pick')&&$('main').contains($('pick'))&&!$('pick').childElementCount)M.picker($('pick'),M.rounds(),id=>setKind(roundOf(),id));
}
// What a kind's own boxes can use for pictures
const tools={code:CODE,upload:async f=>({k:'pic',id:await picture(f)}),src:m=>QZ.src(CODE,m)};

// ---- Pages
// What stays when a quiz is deleted. The guide says for how long
const STAYS='If something in it was reported, that report is kept for a while, with its words or a copy of the picture. <a href="guide.html#p-report" target="_blank" rel="noopener">The guide says for how long</a>';
const F=(label,path,o={})=>`<div class="f"><label for="f-${path}">${label}</label>${o.area?`<textarea id="f-${path}" data-f="${path}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(o.v)}</textarea>`:`<input id="f-${path}" data-f="${path}" value="${esc(o.v)}" maxlength="${o.max||80}" autocomplete="off" placeholder="${esc(o.ph||'')}" ${o.type?`type="${o.type}" min="${o.min}" max="${o.top}"`:''}>`}${o.hint?`<small>${o.hint}</small>`:''}</div>`;
const tick=(path,on,b,s)=>`<label class="tick"><input type="checkbox" data-f="${path}" ${on?'checked':''}><span><b>${b}</b><span>${s||''}</span></span></label>`;
const radio=(path,v,l)=>`<div class="pick">${l.map(([k,b,s])=>`<label><input type="radio" name="${path}" data-f="${path}" value="${k}" ${String(v)===String(k)?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>`;

// ---- The running order. Nothing of its own is stored until the maker changes it
const runs=()=>M.running(Z),byId=id=>Z.rounds.find(r=>r.id===id),nameOf=r=>r.name||(own(r)?`Round ${Z.rounds.indexOf(r)+1}`:`${person(r.by)}’s round`);
const SIGN={prank:'<path d="M4 4h16v11H4zM8 20h8M12 15v5M9 8l6 4M15 8l-6 4"/>',clip:'<path d="M4 5h16v14H4zM10 9l5 3-5 3z"/>',round:'<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>',play:'<path d="M8 5l11 7-11 7z"/>',intro:'<path d="M4 4h16M5 4q0 10-1 16h4q3-8 3-16M19 4q0 10 1 16h-4q-3-8-3-16"/>',answers:'<path d="M4 12l5 5L20 6"/>',scores:'<path d="M5 20v-8M12 20V5M19 20v-5"/>',interval:'<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>',note:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',win:'<path d="M7 4h10v7a5 5 0 0 1-10 0zM7 6H4q0 5 4 5M17 6h3q0 5-4 5M12 16v4M8 20h8"/>'};
const sign=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${SIGN[k]}</svg>`,arrow=up=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="${up?'M6 14l6-6 6 6':'M6 10l6 6 6-6'}"/></svg>`;
const listed=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||'',straight=r=>QZ.order.straight(eff(r,Z));
// The name of one line of the running order, and what it does
const roundNo=r=>Z.rounds.indexOf(r)+1;
function lineOf(e,i,l){
  if(e.k==='round'){const r=byId(e.id),n=r.q.filter(filled).length;return[nameOf(r),!n&&!filled(r.bonus)?QZ.ready(Z).rounds.some(x=>x.id===r.id)?'No questions yet':'No questions, so it’s left out':`${howMany(n,filled(r.bonus))}${straight(r)?', with each answer as you go':QZ.staysOpen(r,Z)?', open to the end':''}${people.length?`. ${person(r.by)}${own(r)&&main?' run it':' runs it'}`:''}`]}
  const none=M.unplayed(Z),to=w=>w.length===1?`to round ${roundNo(w[0])}`:`to rounds ${listed(w.map(roundNo))}`;
  if(e.k==='answers'){const w=[...new Set(e.ids)].map(byId),on=w.filter(r=>!none.includes(r));return on.length?['Answers',to(on)]:['Answers',to(w)+', left out as well',1]}
  if(e.k==='scores'&&Z.scores==='never')return['Scores','left out, as this quiz has none'];if(e.k==='win'&&Z.scores==='never')return['Winners’ show','Left out, as this quiz has no scores'];
  if(e.k==='scores'&&Z.scores==='end'&&l.slice(i+1).some(x=>x.k==='scores'))return['Scores',Z.answers==='paper'?'only you see them until the end':'left out, as they’re secret until the end'];
  // In the usual order the scores of a group with nothing to score are left out, and so are the last ones before the final scores when no round is played in between
  const plays=l=>l.some(x=>x.k==='round'&&!none.includes(byId(x.id)));
  if(e.k==='scores'){
    const from=l.slice(0,i).map(x=>x.k).lastIndexOf('scores');if(!l.slice(i+1).some(x=>x.k==='scores'))return['Final scores',''];
    return!M.idle(Z).includes(i)?['Scores','so far']:plays(l.slice(from+1,i))&&!plays(l.slice(i+1))?['Scores','so far, left out, as the final scores come next',1]:['Scores','left out, as there’s nothing new to score',1];
  }
  if(e.k==='interval'&&M.idle(Z).includes(i))return[e.title||'Interval',`Left out, as no round is played ${plays(l.slice(0,i))?'after':'before'} it`,1];
  if(e.k==='interval'){const b=l.slice(0,i).filter(x=>x.k==='round').length;return[e.title||'Interval',`${b?`After round ${b}. `:''}${+e.mins||5} ${+e.mins===1?'minute':'minutes'}, with ${{tea:'tea and biscuits',cheese:'cheese and wine',popcorn:'popcorn'}[e.pic||'tea']||'a countdown'}`]}
  if(e.k==='note')return[e.h||e.p||'A message',e.m?`${{pic:'A picture',sound:'A sound',video:'A clip',film:'A film clip'}[e.m.k]}${e.h||e.p?' with a message':''}`:e.h||e.p?'A message on every screen':'Nothing in it yet'];
  return e.k==='intro'?['Opening show',(x=>x?`${x.n}. About ${Math.round(x.end/5)*5} seconds`:Z.intro.short?'Curtain up, the short one. 16 seconds':'Curtain up. About 35 seconds')(QZ.opening.SHOWS[Z.intro.show])]:['Winners’ show','Third, second, then the winners’ name in lights'];
}
// About how many seconds one line takes
const lasts=e=>{const r=e.k==='round'&&byId(e.id);return r?(filled(r.bonus)||r.q.some(filled)?M.roundLength(r):0):e.k==='answers'?e.ids.reduce((n,id)=>n+(byId(id)?.q.filter(filled).length||0)*20,0):e.k==='interval'?(+e.mins||5)*60:e.k==='note'?+e.secs||20:60};
const OF=(label,i,key,v,o={})=>`<div class="f"><label for="oz-${key}">${label}</label>${o.rows?`<textarea id="oz-${key}" data-oz="${key}" data-i="${i}" rows="${o.rows}" maxlength="${o.max||400}" placeholder="${esc(o.ph||'')}">${esc(v)}</textarea>`:`<input id="oz-${key}" data-oz="${key}" data-i="${i}" value="${esc(v)}" maxlength="${o.max||80}" autocomplete="off" placeholder="${esc(o.ph||'')}" ${o.type||''}>`}${o.hint?`<small>${o.hint}</small>`:''}</div>`;
function lineSet(e,i,l){
  const out_=`<button data-oout="${i}" class="del">Take out ${{intro:'the opening show',win:'the winners’ show',interval:'this interval',note:'this message',scores:'these scores',answers:'these answers'}[e.k]}</button>`;
  if(e.k==='intro')return introBox();if(e.k==='win')return '<p class="hint">It names the teams from the final scores, so there’s nothing to set.</p>';
  if(e.k==='answers'){const before=l.slice(0,i).filter(x=>x.k==='round').map(x=>byId(x.id)).filter(r=>!straight(r));return `<fieldset><legend>Give the answers to</legend>${before.map(r=>`<label class="tick"><input type="checkbox" data-oa="${r.id}" data-i="${i}" ${e.ids.includes(r.id)?'checked':''}><span><b>${esc(nameOf(r))}</b></span></label>`).join('')}</fieldset><p class="hint">A round that isn’t ticked anywhere has its answers as soon as it ends.</p><div class="row">${out_}</div>`}
  if(e.k==='interval'){const first=l.findIndex(x=>x.k==='interval')===i;return `<div class="two">${OF('What it’s called',i,'title',e.title||'',{max:40,ph:'Interval'})}${OF('Minutes',i,'mins',+e.mins||5,{type:'type="number" min="1" max="99"'})}</div><fieldset><legend>Picture</legend><div class="pick">${[['tea','Tea and biscuits'],['cheese','Cheese and wine'],['popcorn','Popcorn']].map(([k,n])=>`<label><input type="radio" name="oz-pic" data-oz="pic" data-i="${i}" value="${k}" ${(e.pic||'tea')===k?'checked':''}><b>${n}</b></label>`).join('')}</div></fieldset>${OF('What it says when time’s up',i,'lines',(e.lines||[]).join('\n'),{rows:3,max:1200,hint:'One line each. They take turns until you carry on. {Time} or {time} becomes the length, such as “Five minutes”.'})}${first?'':`<div class="row">${out_}</div>`}`}
  if(e.k==='note')return `<div class="${Z.auto?.on?'two':''}">${OF('Title',i,'p',e.p||'',{max:60,ph:'Before we go on'})}${Z.auto?.on?OF('Seconds it stays',i,'secs',e.secs||20,{type:'type="number" min="3" max="600"'}):''}</div>${OF('Message',i,'h',e.h||'',{rows:2,max:200,ph:'Happy birthday, Sam'})}<div class="row">${mediaBox(e,'note/'+e.id).replace('class="m has"','class="m has nm"')}<button data-m="note/${e.id}">${e.m?'Change it':'Add a picture, sound or clip'}</button>${out_}</div>`;
  return `<div class="row">${out_}</div>`;
}
// ---- The extras a quiz can have. Each has its line on the first page whether it is on or off. off: what it does, for somebody who has never seen it
const EXTRA={
  intro:{n:'Opening show',off:'A show with music and every round’s name, before round 1. There are four to choose from.',see:'intro'},
  interval:{n:'Interval',off:'A break about halfway, with a countdown on every screen.'},
  prank:{n:'Pretend restart',off:'When the interval ends, something goes wrong with the quiz. Nothing really has. There are four to choose from.',see:'hal'},
  win:{n:'Winners’ show',off:'Third, second, then the winners’ name in lights, after the final scores.',see:'win'}
};
// openOff: the extra whose line is open and that has no place of its own in the list. seeing: the line that See it plays. backAt: where the interval was before it was switched off
let openOff='',opensOn='',seeing=null,backAt=null;
const isOn=(k,l=runs())=>k==='prank'?!!Z.prank.on&&l.some(e=>e.k==='interval'):l.some(e=>e.k===k);
// The place after the middle round and whatever belongs to it
function halfway(l){
  if(backAt!==null&&backAt<=l.length)return backAt;const at_=l.map((e,i)=>e.k==='round'?i:-1).filter(i=>i>=0),n=at_.length;if(!n)return l.length;
  const u=safe(()=>M.running({...Z,order:undefined,interval:{...Z.interval,on:true}}),[]),b=u.slice(0,u.findIndex(e=>e.k==='interval')).filter(e=>e.k==='round').length;
  let k=at_[Math.min(n,Math.max(1,b||Math.ceil(n/2)))-1]+1;while(l[k]?.k==='answers'||l[k]?.k==='scores'&&l.slice(k+1).some(e=>e.k==='scores'))k++;return k;
}
const toggle=(k,on)=>`<label class="sw_"><input type="checkbox" role="switch" data-sw="${k}" ${on?'checked':''} aria-label="${EXTRA[k].n}"><i aria-hidden="true"></i></label>`;
const seeIt=(k,n)=>`<button class="osee" data-osee="${k}" aria-label="See it: ${esc(n)}">${sign('play')}See it</button>`;
const arrows=(i,l,t)=>`<button class="om" data-ou="${i}" ${i?'':'disabled'} aria-label="Move ${esc(t)} up">${arrow(1)}</button><button class="om" data-od="${i}" ${i<l.length-1?'':'disabled'} aria-label="Move ${esc(t)} down">${arrow(0)}</button>`;
// The line of an extra that is off, or of the pretend restart, which goes with the interval
function extraLine(k,on){
  const x=EXTRA[k],open_=openOff===k,none=k==='win'&&Z.scores==='never',p=Z.prank;
  return `<div class="card k-${k} ${on?'':'off'} ${open_?'open':''}" data-ex="${k}"><div class="ol"><span class="og"><i>${sign(k)}</i></span><button class="on" data-ox_="${k}" aria-expanded="${open_}"><span><b>${x.n}</b><small>${esc(on?`${(QZ.opening.AGAIN[p.show]||QZ.opening.AGAIN.daisy).n}. ${Z.auto?.on?'It comes by itself when the interval ends':'You press the button for it when the interval ends'}`:none?'Left out, as this quiz has no scores':k==='interval'&&longOne()?`${x.off} It’s about ${M.spell(M.length(Z))} long, so one would help.`:x.off)}</small></span></button><span class="oc">${none?'':toggle(k,on)}</span>${seeIt(k,x.n)}</div>${open_?`<div class="ox">${on?`<fieldset><legend>What goes wrong</legend>${radio('prank.show',QZ.opening.AGAIN[p.show]?p.show:'daisy',Object.entries(QZ.opening.AGAIN).map(([k,x])=>[k,x.n,x.d]))}</fieldset><div class="two">${F(!QZ.opening.AGAIN[p.show]||p.show==='daisy'?'It says: I’m afraid I can’t do that,':'Whose name comes up in it','prank.name',{v:p.name,max:30})}${F('What the quiz wants','prank.want',{v:p.want,max:50})}</div><p class="hint">${Z.auto?.on?'The quiz goes on by itself afterwards.':'In the interval your controls have the button Pretend to restart the quiz.'}</p>`:none?'<p class="hint">Scores are set under How it’s played.</p>':`<div class="row"><button class="solid" data-sw_="${k}">Turn it on</button></div>`}</div>`:''}</div>`;
}
// A new quiz: nothing written in any round, and nobody has arranged its order
const bare_=()=>!Z.order&&!Z.rounds.some(r=>r.q.some(filled)||filled(r.bonus));
function orderPage(){
  const l=runs(),T=theme(wears()),lefts=new Map(),iv=l.findIndex(e=>e.k==='interval'),gap=iv<0?halfway(l):-1;let secs=0;for(const x of M.left(Z,role,people))if(x.q)lefts.set(x.at,(lefts.get(x.at)||0)+1);
  const line=(e,i)=>{
    const [t,s,away]=lineOf(e,i,l),r=e.k==='round'&&byId(e.id),c=r?T.pal[(r.c|0)%10]:null,on=openEntry===i,thin=e.k==='answers'||e.k==='scores',at_=Z.when&&(e.k==='interval'||(e.k==='scores'&&t==='Final scores'))&&secs>600?`About ${M.clock(new Date(+Z.when+Math.round(secs/300)*3e5))}`:'',n=r&&lefts.get(r.id);secs+=lasts(e);
    const extra=EXTRA[e.k]&&(e.k!=='interval'||i===iv),said=[s,at_].filter(Boolean).join('. ');
    return `<div class="card k-${e.k} ${thin?'thin':''} ${away||r&&M.empties(Z).includes(r)?'away':''} ${on?'open':''}"><div class="ol"><button class="og" data-grip tabindex="-1" aria-hidden="true" title="Drag to move" ${c?`style="--c:${c[0]};--t:${c[1]}"`:''}><i>${r?roundNo(r):sign(e.k==='note'&&e.m?'clip':e.k)}</i></button><button class="on" ${r?`data-to="${r.id}"`:`data-oe="${i}" aria-expanded="${on}"`}><span><b>${esc(t)}</b><small>${esc(said)}</small>${n?`<small class="need">${n===1?'One thing':`${n} things`} left to do</small>`:''}</span></button><span class="oc">${extra?toggle(e.k,true):arrows(i,l,t)}</span>${thin?'':seeIt(extra?e.k:i,t)}</div>${on?`<div class="ox">${lineSet(e,i,l)}${extra&&e.k==='interval'||thin?`<div class="row mv">${e.k==='interval'?`<span>Move it</span>${arrows(i,l,t)}`:seeIt(i,t)}</div>`:''}</div>`:''}</div>`;
  };
  const top=`<h1>${esc(Z.title||'Untitled quiz')}</h1><section id="stand" class="stand" aria-label="Where the quiz stands"></section>
<nav class="sets_" aria-label="Settings">${SETS.filter(([k])=>k!==FRONT&&k!=='share').map(([k,n])=>`<button data-to="${k}">${n}</button>`).join('')}</nav>`;
  // Until something is written there are only the rounds to show
  if(bare_())return `${top}
<h2 id="evh">Rounds</h2><p class="hint">Once a question is written, the running order is here.</p>
<ol id="ordl">${Z.rounds.map((r,i)=>{const c=T.pal[(r.c|0)%10];return `<li><div class="card k-round"><div class="ol"><span class="og" style="--c:${c[0]};--t:${c[1]}"><i>${i+1}</i></span><button class="on" data-to="${r.id}"><span><b>${esc(nameOf(r))}</b><small>${own(r)?'No questions yet':`${esc(person(r.by))} writes it`}</small></span></button></div></div></li>`}).join('')}</ol>
<div class="row"><button data-can_>Add a round</button></div>`;
  return `${top}
<h2 id="evh">Running order</h2><p class="hint">Press a line to change it. Drag it, or use its arrows, to move it.</p>
<ol id="ordl">${isOn('intro',l)?'':`<li>${extraLine('intro',false)}</li>`}${l.map((e,i)=>`<li data-sort data-oi="${i}">${line(e,i)}${i===iv?extraLine('prank',isOn('prank',l)):''}${gap===i+1&&l.some(e=>e.k==='round')?extraLine('interval',false)+extraLine('prank',false):''}</li>`).join('')}${isOn('win',l)?'':`<li>${extraLine('win',false)}</li>`}</ol>
<div class="row"><button id="addsome" class="solid">Add something</button>${Z.order?'<button id="ousual">Put it back to the usual order</button>':''}</div>
<div class="f"><label for="oafter">When you give the answers</label><select id="oafter">${Z.order?'<option value="">As it’s arranged above</option>':''}${[[1,'After every round'],[2,'After every two rounds'],[3,'After every three rounds'],[0,'All at the end']].map(([v,t])=>`<option value="${v}" ${!Z.order&&+Z.after===v?'selected':''}>${t}</option>`).join('')}</select></div>`;
}
// Opens the line of an extra
function openLine(k){const i=runs().findIndex(e=>e.k===k);if(i>=0){openEntry=i;openOff=''}else{openOff=k;openEntry=null}}
// Switches an extra on or off. The pretend restart needs an interval to come after
function flip(k,on){
  if(k==='prank'){step(on?'adding the pretend restart':'taking out the pretend restart');const l=runs();Z.prank.on=on;if(on&&!l.some(e=>e.k==='interval')){putInterval(l);toast('The interval is on as well, as it comes at the end of it.')}changed()}
  else if(on)addLine(k,true);else dropLine(runs().findIndex(e=>e.k===k));
  if(on)openOff=k==='prank'?openOff:'';redraw(`[data-sw="${k}"]`);
}
function putInterval(l){
  const iv=Z.interval;if(!Z.order){iv.on=true;return}
  l.splice(halfway(l),0,{k:'interval',id:'interval',title:iv.title||'Interval',mins:+iv.mins||10,pic:iv.pic||'tea',lines:copy(iv.lines||[])});backAt=null;arrange(l);
}
// What can be put in, each with what it is
const CAN=[['round','A round','Questions of your own, or ready-made ones.'],['interval','An interval','A break, with a countdown on every screen.'],['note','A message','A title and a few words, such as a birthday or a thank you.'],['clip','A film clip, picture or sound','On a screen of its own, between rounds.','clip'],['scores','Scores','The leaderboard so far.']];
function addSomething(){
  dialog(`<h2>Add something</h2><div class="plans_ can_">${CAN.map(([k,n,t])=>`<button data-can="${k}"><i>${sign(k)}</i><span><b>${n}</b><small>${t}</small></span></button>`).join('')}</div><div class="row"><button data-close>Cancel</button></div>`,()=>{dlg.querySelectorAll('[data-can]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.can;dlg.close();if(k!=='clip')return addLine(k);addLine('note');const e=runs()[openEntry];if(e)pickMedia('note/'+e.id,'m');
  })});
}
// Plays one line of the evening, as players see it
function seeLine(k){
  const l=runs(),x=EXTRA[k],e=x?k==='prank'?{k:'prank'}:l.find(e=>e.k===k)||{k,...(k==='interval'?Z.interval:{})}:l[+k];if(!e)return;
  seeing=e;seeAt=x?l.findIndex(y=>y.k===k):+k;sel=null;withAnswer=false;stage=1;tried={};clipAt=e.k==='note'&&isClip(e.m)?Date.now():0;showing=EXTRA[e.k]?.see||'';showAt=Date.now();look();
  if(getComputedStyle($('look')).display==='none')$('see').click();
}
// Keeps an arranged order, the numbers of the rounds and the older settings in step
function arrange(l){
  l=M.after(l);Z.order=l;const at_=new Map(l.filter(e=>e.k==='round').map((e,i)=>[e.id,i]));Z.rounds=[...Z.rounds].sort((a,b)=>(at_.get(a.id)??999)-(at_.get(b.id)??999));
  const iv=l.find(e=>e.k==='interval');Z.intro.on=l.some(e=>e.k==='intro');Z.win.on=l.some(e=>e.k==='win');Z.interval.on=!!iv;if(iv)for(const k of ['title','mins','lines','pic'])if(iv[k]!==undefined)Z.interval[k]=copy(iv[k]);
  changed();
}
const sameLine=(a,b)=>!!a&&!!b&&a.k===b.k&&(a.id||'')===(b.id||'')&&same(a.ids,b.ids);
// Puts the line at i in place j of what is left without it
function moveLine(i,j,focus){
  const l=runs();if(j<0||j>=l.length||i===j)return;backAt=null;step('changing the running order');const open_=openEntry===null?null:l[openEntry],[e]=l.splice(i,1);l.splice(j,0,e);arrange(l);
  const now=runs(),to=now.indexOf(now.find(x=>sameLine(x,e)))<0?j:e.k==='scores'?now.reduce((b,x,k)=>x.k==='scores'&&Math.abs(k-j)<Math.abs(b-j)?k:b,-99):now.findIndex(x=>sameLine(x,e));
  openEntry=open_===null?null:open_===e?to:now.findIndex(x=>sameLine(x,open_));if(openEntry<0)openEntry=null;
  redraw();if(to!==j&&e.k==='answers')toast('Answers stay after the rounds they belong to.');if(focus)($('main').querySelector(`[data-oi="${to}"] [data-${focus}]:not(:disabled)`)||$('main').querySelector(`[data-oi="${to}"] .on`))?.focus();
}
function addLine(k,quiet){
  if(k==='round')return $('addr').click();const iv=k==='interval'&&!runs().some(e=>e.k==='interval');
  const usual=!Z.order;step(`adding ${{note:'a message',interval:'an interval',scores:'the scores',intro:'the opening show',win:'the winners’ show'}[k]}`);
  if(iv){putInterval(runs());changed()}
  else if(usual&&(k==='intro'||k==='win')){Z[k].on=true;changed()}
  else{
    const l=runs(),end=l.map(e=>e.k).lastIndexOf('scores'),e=k==='note'?{k,id:QZ.id(),p:'',h:''}:k==='interval'?{k,id:l.some(e=>e.k==='interval')?QZ.id():'interval',title:'Interval',mins:10,pic:'tea',lines:[]}:{k};
    l.splice(k==='intro'?0:k==='win'?(end<0?l.length:end+1):openEntry!==null?openEntry+1:end<0?l.length:end,0,e);arrange(l);
    openEntry=runs().findIndex((x,i)=>e.id?x.id===e.id:x.k===k&&(k!=='scores'||i>=(openEntry??end-1)));
  }
  if(quiet){openEntry=null;return}
  if(iv||usual&&k!=='note')openEntry=runs().findIndex(x=>x.k===k);openOff='';
  if(k!=='interval'&&!iv)toast('It’s before the final scores. Move it to where you want it.',true);
  redraw(`[data-oi="${openEntry}"] ${k==='note'?'#oz-h':'.on'}`);$('main').querySelector(`[data-oi="${openEntry}"]`)?.scrollIntoView({block:'center'});
}
function dropLine(i){
  const l=runs(),e=l[i];if(!e)return;const [t]=lineOf(e,i,l);if(e.k==='interval')backAt=i;step(`taking out ${t[0].toLowerCase()+t.slice(1)}`);openEntry=null;
  if(!Z.order&&['intro','win','interval'].includes(e.k)){Z[e.k].on=false;changed()}else{l.splice(i,1);arrange(l)}
  redraw();toast(`${t} ${['answers','scores'].includes(e.k)?'are':'is'} taken out.`);
}
// Gives the answers at another pace. Messages and other extras stay after the round they followed
function pace(v){
  step('changing when answers are given');Z.after=v;
  if(Z.order){
    const old=runs(),l=M.running({...Z,order:undefined});let after_=null;
    for(const e of old){if(e.k==='round')after_=e.id;else if(!['answers','scores'].includes(e.k)&&!l.some(x=>sameLine(x,e))){let p=after_?l.findIndex(x=>x.k==='round'&&x.id===after_)+1:0;while(['answers','note'].includes(l[p]?.k))p++;l.splice(p,0,e)}}
    const kept_=l.filter(e=>!['intro','win','interval'].includes(e.k)||old.some(x=>x.k===e.k));openEntry=null;arrange(kept_);
  }else changed();
  redraw();
}
// Changes one thing in a line. The usual interval keeps its words in the quiz's own settings
function setLine(i,k,v){
  const l=runs(),e=l[i];if(!e)return;
  if(!Z.order&&e.k==='interval'){Z.interval[k]=v;changed();return}
  e[k]=v;arrange(l);
}

const two=n=>String(n).padStart(2,'0'),dateBox=ms=>{const d=new Date(ms);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`},timeBox=ms=>{const d=new Date(ms);return`${two(d.getHours())}:${two(d.getMinutes())}`};
const zone=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g,' ')}catch{return''}};
const startSays=()=>!Z.when?'Leave it empty if you haven’t decided. Players see a countdown to it on the holding page.':Z.when<Date.now()-36e5?`${M.when(Z.when)} has already gone. Choose a new day, or clear it.`:`${M.when(Z.when)}${zone()?`, ${zone()} time`:''}. ${M.away(Z.when)}. Players see a countdown to it on the holding page.`;
const firstEmpty=()=>mineOnly().find(r=>!written(r).length)||mineOnly()[0];
let sheet='teams';
const sheetHTML=()=>sheet==='teams'?M.teamSheet(Z,CODE):M.ownSheet(Z,own,CODE);
let introMore=false,moreSet=false,message=null;
// Cameras and typed messages for somebody whose quizzes don't have them yet: they can be asked for here, and the answer comes here as well
const barred=()=>may==='no'||may==='asked',signedIn=()=>{try{return localStorage.getItem('quiz-who')||''}catch{return''}},both=()=>Z.young?'cameras':'cameras and typed messages';
const askBox=()=>`<fieldset id="mayb"><legend>${both().replace(/^./,c=>c.toUpperCase())}</legend>${nobody?`<p class="hint">This quiz was made without signing in, so it can’t have them. You can have them, or ask for them, in a copy that you make while you’re signed in.</p><div class="row"><a class="btn" href="home.html?copy=${CODE}${signedIn()?'':'#signin'}">${signedIn()?'Make a copy':'Sign in and make a copy'}</a></div>`
  :may==='asked'?`<p class="hint" role="status">You’ve asked for them. The answer shows here, and nobody sends an email. Until then the quiz works without them.</p>`
  :`<p class="hint">They’re for people we’ve said yes to, so that nobody is bothered by a stranger. The quiz works without them.</p><div class="f"><label for="mayt">Who are your quizzes for?</label><input id="mayt" maxlength="140" autocomplete="off" value="${esc(mayText)}"><small>A few words are enough, such as “My family, and friends from work”.</small></div><div class="row"><button id="mayask">Ask for ${both()}</button></div><p class="say" id="mays" role="status"></p>`}</fieldset>`;
let mayText='';
async function askMay(){
  const b=$('mayask'),say=h=>{if($('mays'))$('mays').innerHTML=h};mayText=$('mayt').value.trim();b.disabled=true;say('Asking…');let o={};
  try{o=await(await fetch(`${API}/api/ask`,{method:'POST',headers:{authorization:'Bearer '+signedIn()},body:JSON.stringify({t:mayText})})).json()}catch{}
  if(o.may){
    // The answer is about whoever asked. What this quiz has goes by whoever made it, and that is what the quiz says. A quiz hears of a request a moment after it has been answered, so one that still says no is asked again before it counts as somebody else's
    let q={};const look=async()=>{try{q=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth})).json()}catch{}};await look();
    for(let i=0;i<3&&o.may==='asked'&&q.may==='no';i++){await new Promise(r=>setTimeout(r,1000));await look()}
    if(q.may==='no')return say(`${o.may==='yes'?'You have them already':'You’ve asked'}, for the quizzes you make yourself. This one was made by somebody else, and they can ask for it.`);
    if(!q.may&&o.may==='yes')return say('That’s a yes for you. Reload the page to see whether it’s so for this quiz.');
    return heardMay({may:q.may||o.may,nobody:q.nobody});
  }
  if($('mayask'))$('mayask').disabled=false;say(o.error==='in'?signedIn()?'We need to know who’s asking. Press <b>Add your email address</b> at <a href="./">griffquiz.com/new</a> first.':'We need to know who’s asking. <a href="home.html#signin">Sign in</a> with your email address first.':o.error==='wait'?'You’ve asked a few times. Try again in an hour.':'That didn’t get through. Try again.');
}
const moreSays=()=>{const l=[Z.joker?'jokers':'',Z.cams&&Z.talk?.team&&Z.sides!=='people'&&!Z.young?'team talk':'',Z.chat===false?'no typed messages':''].filter(Boolean);return l.length?listed(l).replace(/^./,c=>c.toUpperCase()):barred()?Z.answers==='phones'&&Z.scores!=='never'?'Jokers and what players see':'What players see':Z.answers==='phones'&&Z.scores!=='never'?Z.young?'Jokers and what players see':'Jokers, team talk and messages':Z.young?'What players see':'Team talk, messages and what players see'};
// ---- Sharing: everything that brings people to the quiz
const front=()=>QZ.home(),players=()=>front()+'#'+CODE;
const anyway=QZ.anyMake({code:CODE,key:KEY,main,Z:()=>Z,own,radio,theme:()=>theme(wears()).join,phone:()=>M.phone(),change:(what,f)=>{step(what);f();changed();redraw()},draw:()=>{if(at==='share')redraw()}});
function sharePage(){
  const u=players(),on=+Z.when>Date.now()-36e5,ps=Z.places||[],say=message??M.invite(Z,u,CODE),any=QZ.ready(Z).rounds.length;
  if(!main||anyway.on()){const own_=anyway.mine();if(anyway.on())return`<h1>Invite people</h1>${anyway.choice()}${main?anyway.page():`<p class="hint lead">People play this quiz on their own, whenever they like.</p>${own_}<div class="row"><a class="btn" href="any.html#${CODE}-${KEY}">See the results</a></div>`}`}
  return `<h1>Invite people</h1>${anyway.choice()}<p class="hint lead">Anyone with the code can join, on a phone, a computer or a television.${any?'':' You can send this now and write the questions later.'}</p>
<div class="ticket" style="--a:${theme(wears()).join[0]};--d:${theme(wears()).join[1]}"><div><p>Players’ code</p><p class="bigcode">${CODE}</p><p class="ta">${esc(u.split('#')[0].replace(/^https?:\/\//,'').replace(/\/$/,''))}</p><div class="row"><button id="cpl">Copy the link</button><button id="poster">Print a poster</button></div></div><div class="qr">${QZ.qr(u)}<span>Scan to join</span></div></div>
<div class="f"><label for="inv">A message to send</label><textarea id="inv" rows="7">${esc(say)}</textarea></div><div class="row"><button class="solid" id="sendit">${M.phone()?'Send it':'Copy the message'}</button>${message===null?'':'<button id="invx">Start the message again</button>'}${main&&any?'<button id="runit">Run the quiz</button>':''}</div>
<div class="sec"><h2>When it starts</h2>${on?`<p class="big_"><b>${esc(M.when(Z.when))}</b>${M.zoneName()?` ${esc(M.zoneName())} time`:''}. ${esc(M.away(Z.when))}.</p>
<ul class="pls">${ps.map((p,i)=>`<li><span>${esc(M.elsewhere(Z,p))}</span>${main?`<button data-px="${i}" aria-label="Take out ${esc(p.n)}">Take out</button>`:''}</li>`).join('')}</ul>
${main?`<form id="plf" class="f"><label for="pl">Someone joining from another country? Add where they are</label><div class="row"><input id="pl" list="pll" autocomplete="off" placeholder="New York"><button>Add</button></div><datalist id="pll">${M.places().map(p=>`<option value="${esc(p.n)}">`).join('')}</datalist><small id="plm" role="status">Their own time goes in the message.</small></form>`:''}
<div class="row"><button id="ics">${canFile()?'Send it for calendars':'Get a calendar file'}</button></div><p class="hint">It has the right time in every country.</p>`:`<p class="hint">${main?'Choose a day and a time, and they go in the message, with a file for calendars.':'It has no date yet.'}</p>${main?'<div class="row"><button data-to="look" id="setwhen">Choose when</button></div>':''}`}</div>
<div class="sec"><h2>On a television</h2><p class="hint">Open griffquiz.com/new on the television, and send the quiz there from here. Everybody in the room answers on a phone.</p><div class="row"><button id="telly">Show it on a television</button><a class="btn" href="television.html" target="_blank" rel="noopener">How to open it there</a></div></div>`;
}
const icsFile=()=>new File([M.calendar(Z,players(),CODE)],`${(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')}.ics`,{type:'text/calendar'});
const canFile=()=>M.phone()&&safe(()=>navigator.canShare({files:[icsFile()]}),false);
async function giveIcs(b){
  const f=icsFile();if(canFile())try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);const was=b.textContent;b.textContent='It’s in your downloads';setTimeout(()=>{b.textContent=was},4000);
}
function addPlace(){
  const t=$('pl').value.trim();if(!t)return $('pl').focus();const p=M.place(t);
  if(!p){$('plm').textContent='That place isn’t in the list. Try the nearest big city, or the country.';return}
  if((Z.places||[]).some(x=>x.n===p.n)){$('plm').textContent=`${p.n} is there already.`;return}
  step('adding a place');Z.places=[...Z.places||[],{n:p.n,z:p.z}].slice(0,12);message=null;changed();redraw('#pl');
}

// ---- The rules of a round
const RU=r=>r.rules||{},cap_=t=>t[0].toUpperCase()+t.slice(1);
const ruleList=u=>[+u.pts>1?`${u.pts} points for each question`:'',+u.secs?`${u.secs} seconds each`:'',u.speed?'quicker answers earn more':'',u.stake?'players bet 1, 2 or 3':'',+u.minus&&!u.stake?`a wrong answer loses ${u.minus}`:'',u.out?'last one standing':'',u.exact?'spelling counts':'',u.now?'answers as you go':'',u.again?'missed ones come round again':'',+u.top>0?`only the top ${u.top} play`:u.top?'only some play':''].filter(Boolean);
const ruleSays=r=>{const l=ruleList(eff(r).rules||{}),t=l.length?listed(l):'one point for each right answer',q=Z.rules&&Object.keys(Z.rules).length;return t[0].toUpperCase()+t.slice(1)+'.'+(q&&r.rules?' Some of this is for this round only.':q?' The same as the rest of the quiz.':'')};
// quiz: whether the boxes are for every round, and not for the one that is open
const ruTick=(k,on,b,s)=>`<label class="tick"><input type="checkbox" data-ru="${k}" ${on?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`,ruPick=(k,v,t,l,s)=>`<div class="f"><label for="ru-${k}">${t}</label><select id="ru-${k}" data-ru="${k}">${l.map(([n,w])=>`<option value="${n}" ${+v===n?'selected':''}>${w}</option>`).join('')}</select>${s?`<small>${s}</small>`:''}</div>`;
const TIMES=[10,15,20,30,45,60,90,120].map(n=>[n,n<60?`${n} seconds`:n===60?'1 minute':n===90?'A minute and a half':'2 minutes']);
let showRules=false,moreRules=false;
function ruleBoxes(u,quiz){
  const loud=Z.answers==='aloud',phone=Z.answers==='phones',rest=ruleList({speed:u.speed,minus:u.minus,stake:u.stake,out:u.out,exact:u.exact,again:u.again,top:u.top});
  return `<div class="two">${ruPick('pts',u.pts||1,'A right answer is worth',[[1,'1 point'],[2,'2 points'],[3,'3 points'],[5,'5 points'],[10,'10 points']])}${ruPick('secs',u.secs||0,'Time for each question',[[0,'As long as you like'],...TIMES])}</div>
${loud?'':ruTick('now',u.now,'Give each answer straight after its question','Instead of all together later.')}<details class="mr_" id="rmore" ${moreRules?'open':''}><summary><b>More rules</b><span class="hint">${rest.length?cap_(listed(rest)):phone?'Speed, bets, a final, asking missed ones again':'A final, and more'}</span></summary>
${quiz?'':ruPick('top',u.top||0,'Who plays',[[0,'Everyone'],[2,'A final: only the top two'],[3,'Only the top three'],[4,'Only the top four'],[-1,'Only the ones you choose']],u.top?'It decides their places, and its points stay out of the totals.':'')}
${!phone&&!u.speed?'':ruTick('speed',u.speed,'Quicker answers earn more','The fastest can get nearly double.')}${u.stake||!phone&&!u.minus?'':ruPick('minus',u.minus||0,'A wrong answer',[[0,'Costs nothing'],[.5,'Loses half a point'],[1,'Loses 1 point'],[2,'Loses 2 points'],[3,'Loses 3 points']])}${!phone&&!u.stake?'':ruTick('stake',u.stake,'Bet on yourself','Before each question, choose 1, 2 or 3. If you’re right, your points are multiplied by it. If you’re wrong, 2 and 3 lose points.')}${Z.answers==='paper'&&!u.out?'':ruTick('out',u.out,'One wrong answer and you’re out','The last one standing wins the round.')}${Z.answers==='paper'?'':ruTick('again',u.again,'Ask the missed ones again','At the end of the round, the questions people got wrong come round again, up to three times.')}${!phone&&!u.exact?'':ruTick('exact',u.exact,'Spelling and accents count','Without this, a small slip is still right.')}</details>`;
}
const rules=r=>`<details class="sec" id="rrul" ${showRules?'open':''}><summary><h2>Rules</h2><span class="hint" id="rsay">${ruleSays(r)}</span></summary>${Z.rules&&Object.keys(Z.rules).length?`<p class="hint">Anything you change here is for this round only.${main?' <button class="lk" data-to="how">Rules for every round</button>':''}</p>`:''}${ruleBoxes(eff(r).rules||{})}${r.rules&&Z.rules&&Object.keys(Z.rules).length?'<div class="row"><button id="rsame">Use the same rules as the rest of the quiz</button></div>':''}</details>`;
// One rule of the round that is open, or of the whole quiz. Only what differs from the quiz's own is kept on a round
function setRule(k,v){
  const r=roundOf(),base=r?Z.rules||{}:{};step('changing the rules');const u={...(r?RU(r):Z.rules)},val=x=>x===true?1:+x||(k==='pts'?1:0);
  const put=(k,v)=>{const w=base[k]||0;if((v||0)===w||(k==='pts'&&+v===1&&!w))delete u[k];else u[k]=v||0};
  put(k,v===true?true:val(v));const now=()=>({...base,...u});
  if(k==='speed'&&v&&!now().secs)put('secs',30);if(k==='secs'&&!+v&&now().speed)put('speed',0);if(k==='again'&&v&&!now().now)put('now',true);if(k==='now'&&!v&&now().again)put('again',0);if(k==='stake'&&v)delete u.minus;
  if(r){if(now().now||now().out){r.late=false;if(r.open!=='q')delete r.open}if(one(u)&&!each(r))r.show='each';if(Object.keys(u).length)r.rules=u;else delete r.rules}
  else if(Object.keys(u).length)Z.rules=u;else delete Z.rules;
  changed();redraw();
}
// Rules that need each question to have its own screen
const one=u=>!!(u?.secs||u?.speed||u?.stake||u?.out||u?.now);
// The name a round has of its own, and not only from the kind it was begun as
const ownName=r=>r.name.trim()===(M.roundKind(r)?.as||'')?'':r.name.trim();
// Rounds from the library. A round with something in it stays as it is: they go into the next empty one, or after it. For somebody who isn't the main quizmaster, their questions go after the ones in it
function fromLibrary(into){
  dialog('<div id="libbox"></div><div class="row"><button data-close>Cancel</button></div>',()=>{dlg.classList.add('wide');QZ.library.pick($('libbox'),x=>{
    const l=[x].flat().filter(r=>r?.q?.length);dlg.close();if(!l.length)return;step('adding ready-made rounds');const at_=into?byId(into.id):null,full=at_&&holds(at_);
    if(full&&!main){const q=l.flatMap(r=>r.q);at_.q=[...at_.q.filter(noted),...q];changed();redraw();return toast(`${q.length} ${q.length===1?'question is':'questions are'} added after yours.`)}
    if(at_)into=full?Z.rounds.slice(Z.rounds.indexOf(at_)+1).find(r=>own(r)&&!r.name&&!r.kind&&!holds(r)):at_;const i=into?Z.rounds.indexOf(into):-1,got=M.adopt(l,Z.rounds.filter(r=>r!==into)),mine=Z.rounds.filter(r=>r!==into&&own(r)&&r.kind&&written(r).length&&!QZ.staysOpen(r,Z)),aloud=mine.length>0&&mine.every(r=>!each(r));for(const x of got)if(x.show==='theme'&&!aloud)x.show='each';
    if(i>=0){got[0]={...got[0],id:into.id,by:into.by,c:into.c,name:ownName(into)||got[0].name,rules:got[0].rules||into.rules};Z.rounds.splice(i,1,...got)}else Z.rounds.splice(at_?Z.rounds.indexOf(at_)+1:Z.rounds.length,0,...got);
    if(Z.order)inStep();changed();if(at===got[0].id)redraw();else open(got[0].id);toast(got.length>1?`${got.length} rounds are added.`:full?`It’s round ${roundNo(got[0])}. ${nameOf(at_)} is as you left it.`:'The round is added.')},{covers:M.playing(Z)})});
}
// The words of the opening show
function introBox(){
  const i=Z.intro,other=!!QZ.opening.SHOWS[i.show],full=!i.short||other,more=full&&(introMore||(i.quiet||[]).some(x=>x.trim())||!!(i.late||i.what||i.pic));
    return `<fieldset><legend>Which show</legend>${radio('intro.show',other?i.show:'curtain',[['curtain',QZ.opening.CURTAIN.n,QZ.opening.CURTAIN.d],...Object.entries(QZ.opening.SHOWS).map(([k,x])=>[k,x.n,x.d])])}</fieldset>
${other?'':tick('intro.short',i.short,'Keep it short','Leaves out the rounds one by one and the count.')}
${F('Who’s here','intro.names',{area:1,rows:3,v:(i.names||[]).join('\n'),ph:'The upstairs flat,\nthe downstairs flat\nand Bristol',hint:'One on each line, and each pops up in turn. Leave it empty and it asks “Are you ready?” instead.'})}
${F('First words','intro.hello',{v:i.hello||'',max:40,ph:{launch:'Is everybody on board?',film:'The management is proud to present',news:'Quiz expected within the minute'}[i.show]||((i.names||[]).length?'Ladies and gentlemen':'Are you ready?')})}
<div class="two">${F('Line above the big word','intro.top',{v:i.top,max:40})}${F('The big word','intro.word',{v:i.word,max:12})}${F('Line below the big word','intro.year',{v:i.year,max:12,ph:'2027'})}${F('Closing words','intro.end',{v:i.end,max:40})}</div>
${full?`<details class="sec" id="imore" ${more?'open':''}><summary><h2>Add to it</h2><span class="hint">${other?'Words before the music, a count of your own':'Words before the music, a picture, a count of your own'}</span></summary>${F('Words before the music','intro.quiet',{area:1,rows:4,v:(i.quiet||[]).join('\n'),ph:'Good evening.\nPhones out, answers in…\nfun!',hint:'One line for each screen, up to six. A short last line, such as “fun!”, bursts out in big letters.'})}
${other?'':`<div class="f"><b>A picture</b><small>Someone’s birthday, the pub, the cup. It comes after the rounds’ names.</small><div class="row">${i.pic?`<button class="nm" data-pic aria-label="Change the picture"><img src="${QZ.src(CODE,i.pic)}" alt=""></button>`:''}<button data-pic>${i.pic?'Change it':'Add a picture'}</button></div></div>${i.pic?F('Words with the picture','intro.picline',{v:i.picline||'',max:40}):''}
${F('Line after the names','intro.late',{v:i.late,max:60})}`}<div class="two">${F('A count of your own: how many','intro.n',{v:i.n,max:6,ph:'3'})}${F('Of what','intro.what',{v:i.what,max:26,ph:'biscuits left',hint:'It joins the count of rounds and questions.'})}</div></details>`:''}`;
}
const PAGES={
  look:()=>{const n=firstEmpty();return `<h1>Name, date and look</h1>${F('Name of the quiz','title',{v:Z.title,max:60})}<fieldset class="f"><legend>When it starts</legend><div class="row when"><input type="date" id="wd" aria-label="Day" value="${Z.when?dateBox(Z.when):''}"><input type="time" id="wt" aria-label="Time" value="${Z.when?timeBox(Z.when):''}"><button id="wx" ${Z.when?'':'hidden'}>Clear</button></div><small id="ws" role="status">${esc(startSays())}</small></fieldset><fieldset><legend>Look</legend>${Z.look?'':`<div class="looks">${Object.entries(THEMES).map(([k,t])=>`<button data-theme-k="${k}" aria-pressed="${!Z.look&&Z.theme===k}" style="--a:${t.join[0]};--d:${t.join[1]}"><em style='font-family:${t.fam};font-size:${27*t.fs}px'>${t.n}</em><span>${t.pal.map(p=>`<i style="--c:${p[0]}"></i>`).join('')}</span></button>`).join('')}</div>`}<p class="hint" style="margin:10px 0">The lettering and colours of every screen.</p>${QZ.looks?.edit?'<div id="lookbox"></div>':''}</fieldset>${n?`<div class="row"><button class="solid" data-to="${n.id}">${written(n).length?'Go to your rounds':`Write round ${Z.rounds.indexOf(n)+1}`}</button><button data-to="people">Invite a quizmaster</button><button data-to="share">Invite people</button></div>`:''}`},
  how:()=>{
    const wroteSays=()=>{const l=mineOnly().flatMap(r=>[...r.q,r.bonus]).filter(filled),k=l.filter(q=>q.pack?q.open:!q.shut).length,w=Z.wrote||'count';return w==='skip'?`For those you get what the others got on average, so that the table is fair.${k?` That’s ${k===l.length?l.length===1?'your only question':`all ${l.length}`:`${k} of ${l.length}`} so far: ready-made ones count for you until you open their answers.`:''}`:w==='fun'?'Your score is shown under the table, and you can’t win.':'You know those answers already, so you’ll do well.'};
    const a=Z.auto||{},ph=Z.answers==='phones',who=Z.sides||'teams',num=(k,t,d)=>`<div class="f"><label for="f-auto.${k}">${t}</label><input id="f-auto.${k}" data-f="auto.${k}" type="number" min="1" max="600" value="${+a[k]||d}"></div>`;
    return `<h1>How it’s played</h1><div class="row lead_"><button id="idea">Set it up for…</button><span class="hint">A pub, a class, a wedding, a game show. You can undo it.</span></div>${main?`<fieldset id="plays"><legend>Are you playing too?</legend>${radio('plays',playing_()?'yes':'no',[['no','No, I’ll run it','You see the answers, and you say when to go on.'],['yes','Yes','It runs itself, and you answer like everybody else. You can pause it at any time.']])}${playing_()?`<div class="f sub_"><label for="f-wrote">Questions you wrote yourself</label><select id="f-wrote" data-f="wrote">${[['skip','Don’t count for you'],['count','Count for you too'],['fun','You play for fun, outside the table']].map(([k,t])=>`<option value="${k}" ${(Z.wrote||'count')===k?'selected':''}>${t}</option>`).join('')}</select><small>${esc(wroteSays())}</small></div>`:''}</fieldset>`:''}<fieldset><legend>Who plays</legend>${radio('sides',who,[['teams','Teams','Everyone sharing a screen is a team.'],['people','Everyone for themselves','Each person gives their own name.'],['mix','Mixed teams','People give their names, and you mix them into teams across homes.']])}</fieldset>
<fieldset><legend>How ${who==='teams'?'teams':'people'} answer</legend>${radio('answers',Z.answers,[['phones','On their phones','They type, tap or draw. Matching answers are ticked for you, and you check the rest.'],['paper','On paper','You type in the points after marking.'],['aloud','Out loud','Hands up, on one screen. You press the names of whoever got it.']])}</fieldset>
${Z.answers!=='phones'?'':QZ.closing.ofQuiz(Z,own)}
<div class="f"><label for="f-scores">Scores</label><select id="f-scores" data-f="scores">${[['','Shown as you go'],['end','Secret until the end'],['never','No scores']].map(([k,t])=>`<option value="${k}" ${(Z.scores||'')===k?'selected':''}>${t}</option>`).join('')}</select></div>
<details class="sec" id="hrul" ${showRules?'open':''}><summary><h2>Rules for every round</h2><span class="hint">${esc(cap_(listed(ruleList(Z.rules||{}))||'one point for each right answer'))}</span></summary><p class="hint">A round can have rules of its own, at the end of its page.</p>${ruleBoxes(Z.rules||{},true)}</details>
${tick('young',!!Z.young,'This quiz is for children','Nobody can send typed messages, and no team can talk without the others hearing. Names, team names and answers are still shown.')}${barred()?askBox():tick('cams',Z.cams,'See and hear each other on the quiz page','Everyone can join a call with cameras and talking, so you don’t need another app. Each person chooses whether to turn on their camera and microphone, and you can mute them.')+`<p class="hint" id="vid" role="status">${Z.cams?'Checking the call…':''}</p>`}
${tick('auto.on',!!a.on,'Let it run itself','Questions, countdowns and answers follow one another, so you can play too. You can pause it at any time.'+(ph?'':' People answer on their phones.'))}${a.on?`<div class="three">${num('read','Seconds to read',5)}${num('think','Seconds to answer',20)}${num('tell','Seconds on the answer',7)}</div>`:''}
<details class="sec" id="more" ${moreSet?'open':''}><summary><h2>More settings</h2><span class="hint">${esc(moreSays())}</span></summary>
${(!ph||Z.scores==='never')&&!Z.joker?'':tick('joker',!!Z.joker,'Give everyone a joker','Played before a round starts, it doubles their points in that round. Each can be used once.')}${Z.cams&&!barred()&&who!=='people'&&!Z.young?tick('talk.team',!!Z.talk?.team,'Team talk','While a round can be answered, each team hears only itself and the quizmaster.'):''}${Z.young||barred()?'':tick('chat',Z.chat!==false,'Typed messages','Players can send messages to everyone, or to their own team.')}${tick('how',!!Z.how,'Explain each new kind of round','Players see how it works, with an example, before the first one.')}${tick('wait',Z.wait===undefined?Z.how!==undefined:!!Z.wait,'An invitation, and something to do while waiting','Before the day, the players’ link says when the quiz is and who’s coming. Five quick questions, with no right answers, show who has what in common.')}${ph?tick('between',!!Z.between,'What everyone knew between them','Each Scores screen also counts the questions that anyone at all got right.'):''}
${ph&&Z.scores!=='never'?`<fieldset><legend>When somebody joins late</legend>${radio('latecomers',Z.latecomers||'zero',[['avg','They start with the average','What the other teams have averaged in the rounds they missed.'],['zero','They start from nought','They score from the round they join in.']])}<p class="hint">This is for a quiz that runs itself. When you run it, you’re asked each time.</p></fieldset>`:''}${people.length&&ph?`<fieldset><legend>When a team’s own quizmaster runs a round</legend>${radio('own',Z.own||'avg',[['avg','Give the team its average','The average of its other rounds, if nobody in the team answers.'],['none','No points','The team misses out on that round.']])}</fieldset>`:''}</details>`},
  order:orderPage,
  share:sharePage,
  people:()=>`<h1>Quizmasters</h1><p class="hint lead">Give each person a round to write and run. Nobody else can see their questions or answers, and that includes you. Anyone can add more rounds of their own.</p>
${F('Your name','me',{v:Z.me||'',max:30,ph:'Alex',hint:'It goes on the invitations, and players see “Over to” and this name when it’s your turn.'})}
<form id="padd" class="f add"><label for="pn">Invite a quizmaster</label><div class="row"><input id="pn" maxlength="30" autocomplete="off" placeholder="Their name"><input id="pe" type="email" maxlength="190" autocomplete="off" aria-label="Their email address" placeholder="Their email address, if you have it"><button class="solid">Invite</button></div><small id="pm" role="status">With an email address, the invitation is sent for you. Without one, you send their link yourself.</small></form>
${people.map(p=>{const l=Z.rounds.map((r,i)=>[r,i]).filter(([r])=>r.by===p.id),T=theme(wears());return `<div class="who" data-p="${p.id}"><div><b>${esc(p.n)}</b>${p.email?`<span>${esc(p.email)}</span>`:''}${l.map(([r,i])=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(filled).length;return `<span class="rl"><i style="--c:${c[0]};--t:${c[1]}">${i+1}</i>${esc(r.name||`Round ${i+1}`)}: ${n?`${n} ${n===1?'question':'questions'} so far`:'not started'}</span>`}).join('')||'<span>No round yet. Open a round and choose who runs it.</span>'}</div><button ${p.email?'':'class="solid"'} data-w="link">${M.phone()?'Send their link':'Copy their link'}</button><details><summary>More</summary><div class="row">${p.email?'':'<button data-w="email">Invite by email</button>'}<button data-w="more">Give another round</button><button data-w="key">Make a new link</button>${l.length?'':'<button data-w="remove" class="del">Remove</button>'}</div></details></div>`}).join('')}
${out.length?`<div class="sec"><h2>Removed rounds</h2>${out.map(r=>`<div class="who"><div><b>${esc(r.name||`${person(r.by)}’s round`)}</b><span>${esc(person(r.by))}: ${r.q.length} ${r.q.length===1?'question':'questions'}</span></div><button data-back="${r.id}">Put it back</button></div>`).join('')}</div>`:''}`,
  none:()=>`<h1>No round yet</h1><p>Add a round of your own, or wait for ${esc(Z.me||'the main quizmaster')} to give you one.</p><div class="row"><button class="solid" id="addmine">Add a round</button></div>`,
  print:()=>{const mineN=mineOnly().filter(r=>r.q.some(filled)||filled(r.bonus)).length,any=QZ.ready(Z).rounds.length,left=Z.rounds.length-any;if(!mineN&&sheet==='mine')sheet='teams';return `<h1>Printing</h1><div class="pick">${[['teams',`Answer sheet for ${Z.sides==='people'?'players':'teams'}`,`Room for every answer. Print one for each ${Z.sides==='people'?'person':'team'}.`],...(mineN?[['mine','Your questions and answers',people.length||!main?'Your own rounds only.':'To read from on the night.']]:[])].map(([k,b,s])=>`<label><input type="radio" name="sheet" value="${k}" ${sheet===k?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>${any?`<div class="row"><button class="solid" id="print">Print</button></div>${left?`<p class="hint">${left===1?'A round':`${left} rounds`} with no questions yet ${left===1?'is':'are'} left out.</p>`:''}<div id="sheet">${sheetHTML()}</div>`:'<p class="hint" style="margin-top:16px">Write some questions first, and the sheets appear here.</p>'}`},
  file:()=>`<h1>Copies and deleting</h1><div class="f"><b>Use it again</b><small>To make a new quiz from ${people.length?'your own rounds':'this one'}, press Make a copy.</small><div class="row"><a class="btn" href="home.html?copy=${CODE}">Make a copy</a></div></div><div class="f"><b>Save it as a file</b><small>Holds the questions with their pictures, sounds and clips. To open it, press Make a quiz at griffquiz.com/new, then Start from a file.${Z.rounds.some(r=>r.hid)?' Rounds that belong to other quizmasters are left out.':''}</small><div class="row"><button id="copy">Save a file</button><span id="copym" role="status"></span></div></div><div class="f"><b>Take the questions somewhere else</b><small>As words, or as columns for a spreadsheet. Either can be pasted into another quiz.</small><div class="row"><button id="astext">Copy the questions as text</button><button id="ascsv">Save for a spreadsheet</button></div></div><div class="f"><b>Delete this quiz</b><small>Its code stops working and its questions, pictures and scores are removed for good. ${STAYS}. Save it as a file first if you might want it again.</small><div class="row"><button id="kill" class="del">Delete the quiz</button></div></div>`
};
const mediaBox=(q,p)=>{const m=media(q),s=m&&isClip(m)?m.secs||m.len:0;return m?`<button class="m has" data-m="${p}" aria-label="Change the ${({pic:'picture',sound:'sound',video:'clip',film:'film clip'})[m.k]}">${m.k==='pic'?`<img src="${QZ.src(CODE,m)}" alt="">`:`<span><b>${({sound:'Sound',video:'Clip',film:'Film clip'})[m.k]}</b>${m.name?`${esc(m.name).slice(0,28)}`:''}${s?` (${s} seconds)`:''}</span>`}</button>`:''};
// The effect a picture or sound has now
const fxSays=m=>{const f=m.fx,w=!f?'':m.k==='pic'?QZ.effects.WAYS.find(([k])=>k===f.k)?.[1]||'':[f.rate>1?'faster':f.rate?'slower':'',f.back?'backwards':''].filter(Boolean).join(', ');return w?`: ${w[0].toLowerCase()+w.slice(1)}`:''};
const opts=(q,p)=>{const c=M.choices(q);if(isTF(c.l))return `<div class="tf" role="group" aria-label="The right answer">${c.l.map((x,i)=>`<label><input type="radio" name="o-${p}" data-k="r" data-i="${i}" ${c.i===i?'checked':''}><b>${x}</b><input type="hidden" data-k="o" value="${x}"></label>`).join('')}</div><p class="which" ${c.i<0?'':'hidden'}>Tap the right one.</p>`;return `<div class="opts" role="group" aria-label="Options">${c.l.map((x,i)=>`<div class="opt"><label title="The right answer"><input type="radio" name="o-${p}" data-k="r" data-i="${i}" ${c.i===i?'checked':''} aria-label="Option ${M.LET[i]} is the right answer"><b>${M.LET[i]}</b></label><input data-k="o" data-i="${i}" maxlength="60" autocomplete="off" enterkeyhint="next" placeholder="Option ${M.LET[i]}" aria-label="Option ${M.LET[i]}" value="${esc(x)}">${c.l.length>2?`<button data-ox="${p}/${i}" aria-label="Take out option ${M.LET[i]}">×</button>`:''}</div>`).join('')}</div><p class="which" ${c.i<0?'':'hidden'}>Tap the letter of the right answer.</p>`};
const label=q=>M.kinds().find(k=>k.id===nowKind(q))?.name||'Type the answer';
// Other answers that would need marking by hand, to add with a press. Only under an answer that is being written now
const touched=new WeakSet();let alsoT=0;
const alsoBox=(r,q,p)=>{const l=eff(r).rules?.exact?[]:QZ.typed.also(q);return l.length?`<div class="also" role="group" aria-label="Other answers that could count"><span>Count these too?</span>${l.map(t=>`<button type="button" data-also="${p}" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''};
function alsoSoon(p){clearTimeout(alsoT);alsoT=setTimeout(()=>{const r=roundOf(),q=r&&get(r,p),el=q&&$('main').querySelector(`[data-q="${p}"]`),i=el?.querySelector('[data-k=a]');if(!i)return;touched.add(q);const h=alsoBox(r,q,p),was=el.querySelector('.also');if((was?.outerHTML||'')===h)return;was?.remove();i.insertAdjacentHTML('afterend',h)},500)}
// A ready-made question whose answer whoever made the quiz hasn't seen, while they play too: its words and choices, and a press for its answer or for another question
const covers=q=>!!q?.shut&&M.playing(Z);
function coveredCard(r,q,p,i){
  const g=QZ.library.gist(q),n=num(r,i),m=media(q),more=openMore===p;return `<div class="q cov ${sel&&path(sel)===p?'now':''} ${m?'med':''}" data-q="${p}" data-sort><button class="grip" data-grip tabindex="-1" title="Drag to move" aria-label="Move question ${n}"><b>${n}</b></button><div class="in"><p class="cov-t">${esc(g.t||label(q))}</p>${g.l.length?`<p class="cov-l">${g.l.map(esc).join(' · ')}</p>`:''}</div>${m?.k==='pic'?`<div class="m has"><img src="${QZ.src(CODE,m)}" alt="" loading="lazy"></div>`:''}
<div class="t"><button data-open_="${p}" aria-label="Show the answer to question ${n}">Show the answer</button><button data-other="${p}" aria-label="Swap question ${n} for another">Swap</button><button data-more="${p}" aria-expanded="${more}">${more?'Less':'More'}</button>${more?`<button data-up="${i}" ${i?'':'disabled'}>Move up</button><button data-dn="${i}" ${i<last(r)-1?'':'disabled'}>Move down</button><button data-x="${p}" class="del">Remove</button>`:''}</div><p class="note" role="note"></p></div>`;
}
// Puts another ready-made question in the place of one, with its answer covered
let swapping=false;
async function swapOne(p){
  const r=roundOf(),q=r&&get(r,p);if(!q||swapping)return;swapping=true;const all=mineOnly().flatMap(r=>[...r.q,r.bonus]).filter(filled),have=new Set([...(Z.had||[]),...all.map(QZ.qid)]);have.near=r.q.filter(x=>x!==q&&filled(x));
  const n=await QZ.library.other(q,have).catch(()=>null);swapping=false;if(!n)return toast('There’s no other question like it.');if(get(r,p)!==q)return;
  step('swapping a question');const l=r.q,i=l.indexOf(q);if(i<0)return;l[i]={...n,p:q.p??n.p,...(q.secs?{secs:q.secs}:{})};if(!playing_())delete l[i].shut;changed();recard(p,'[data-other]');side();look();toast('Swapped.',true)
}
const playing_=()=>M.playing(Z);
function card(r,p){
  {const {g,i}=spot(p),q=get(r,p);if(g==='q'&&covers(q))return coveredCard(r,q,p,i);if(q?.shut)delete q.shut}
  const {g,i}=spot(p),q=get(r,p),empty=!has(q),h=kindOf(r)?.ph||['Question','Answer'],nk=newKind(q),c=nk?null:M.choices(q),n=g==='q'?(empty&&i<last(r)?'':num(r,i)):'',more=openMore===p,pts=+q.p||1,what=g==='q'?`question ${n||i+1}`:g==='eg'?'example':'bonus question',m=media(q),ph=g==='q'?h:['Question','Answer'],lead=g==='q'&&{pic:'Add a picture',music:'Add the music'}[r.kind];
  return `<div class="q ${empty&&g==='q'?'ghost':''} ${sel&&path(sel)===p?'now':''} ${m?'med':''}" data-q="${p}" ${g==='q'&&!empty?'data-sort':''}>${g==='q'?`<button class="grip" data-grip tabindex="-1" title="Drag to move" aria-label="Move ${what}"><b>${n}</b></button>`:'<b class="grip"></b>'}<div class="in"><textarea rows="1" data-k="t" maxlength="400" enterkeyhint="next" placeholder="${esc(q.gap&&q.gap!=='?'?`Last time: ${q.gap}`:nk?M.asks(nk):ph[0])}" aria-label="${esc(what[0].toUpperCase()+what.slice(1))}">${esc(q.t)}</textarea>${nk?'<div class="kx"></div>':c?opts(q,p):`<input data-k="a" maxlength="160" autocomplete="off" enterkeyhint="next" placeholder="${esc(ph[1])}" aria-label="Answer" value="${esc(QZ.typed.right(q))}">${touched.has(q)?alsoBox(r,q,p):''}`}${q.n||more?`<input data-k="n" class="${c||nk?'wide':''}" maxlength="160" autocomplete="off" enterkeyhint="next" placeholder="Note shown with the answer" aria-label="Note shown with the answer" value="${esc(q.n||'')}">`:''}</div>${mediaBox(q,p)}
<div class="t"><button data-pick="${p}" class="kd" aria-label="Kind of question: ${esc(label(q))}. Change it">${M.icon(M.kinds().find(k=>k.id===nowKind(q)))}${esc(label(q))}</button>${nk?.ideas?.length&&!q.t.trim()?`<button data-idea="${p}">Give me an idea</button>`:''}${!m?`<button data-m="${p}" ${lead?'class="solid"':''}>${lead||'Picture or clip'}</button>`:QZ.effects?.edit&&['pic','sound'].includes(m.k)?`<button data-m="${p}">Effects${fxSays(m)}</button>`:''}${q.pack&&g==='q'&&!empty?`<button data-other="${p}">Swap</button>`:''}<button data-more="${p}" aria-expanded="${more}">${more?'Less':`More${pts!==1||q.am?': '+[pts!==1?`${pts===.5?'half a point':pts+' points'}`:'',q.am?'picture with the answer':''].filter(Boolean).join(', '):''}`}</button>${more&&c?`${c.l.length<6&&!isTF(c.l)?`<button data-oa="${p}">Add an option</button>`:''}`:''}${more&&!nk?.pointless?`<label>Points <select data-k="p" aria-label="Points">${[.5,1,2,3,4,5,10].map(p=>`<option ${pts===p?'selected':''}>${p}</option>`).join('')}</select></label>`:''}${more&&g==='q'&&each(r)&&!nk?.secret?`<label>Time <select data-k="s" aria-label="Time for this question">${[[0,eff(r).rules?.secs?`As the round: ${eff(r).rules.secs} seconds`:'As the round'],...TIMES].map(([n,t])=>`<option value="${n}" ${(+q.secs||0)===n?'selected':''}>${t}</option>`).join('')}</select></label>`:''}${more&&g==='q'&&!empty&&mineOnly().length>1?`<label>Round <select data-k="w" aria-label="Move to another round">${mineOnly().map(x=>`<option value="${x.id}" ${x===r?'selected':''}>${esc(nameOf(x))}</option>`).join('')}</select></label>`:''}${more?`<button data-am="${p}">${q.am?'Change the picture with the answer':'Picture with the answer'}</button>${g==='q'&&!empty?`<button data-up="${i}" ${i?'':'disabled'}>Move up</button><button data-dn="${i}" ${i<last(r)-1?'':'disabled'}>Move down</button><button data-dup="${i}">Copy</button>`:''}${empty&&g==='q'?'':`<button data-x="${p}" class="del">Remove</button>`}`:''}</div><p class="note" role="note"></p></div>`;
}
const cards=r=>Array.from({length:last(r)+1},(_,i)=>card(r,`q/${i}`)).join('');
// Who runs a round: the main quizmaster, or somebody else, who can be asked there and then
let giving=false;
const chooser=r=>main?`<fieldset class="f runs"><legend>Who runs this round?</legend><div class="tabs"><button data-run="main" aria-pressed="${own(r)}">Me</button><button data-run="" aria-pressed="${!own(r)}" aria-expanded="${giving}">${own(r)?'Someone else':esc(person(r.by))}</button></div></fieldset>`:'';
const giver=r=>{
  if(!giving||!main)return'';const l=people.filter(p=>p.id!==r.by),n=own(r)&&written(r).length;
  return`<form id="wadd" class="f add"><b>${own(r)?'Who writes it and runs it?':'Who runs it instead?'}</b>${l.length?`<div class="row">${l.map(p=>`<button type="button" data-run="${p.id}">${esc(p.n)}</button>`).join('')}</div>`:''}<div class="row"><input id="wn" maxlength="30" autocomplete="off" aria-label="Their name" placeholder="${l.length?'Or someone new: their name':'Their name'}"><input id="we" type="email" maxlength="190" autocomplete="off" aria-label="Their email address" placeholder="Their email address, if you have it"><button class="solid">Give them this round</button></div><small id="wm" role="status">${n?'Its questions go to them, and you won’t see them any more.':own(r)?'You won’t see its questions or answers.':`${esc(person(r.by))} won’t see it any more.`}</small></form>`;
};
const moves=(r,i)=>`<div class="row"><button data-rup ${i?'':'disabled'}>Move round up</button><button data-rdn ${i<Z.rounds.length-1?'':'disabled'}>Move round down</button>${own(r)?'<button id="dupr">Copy this round</button>':''}<button id="delr" class="del">Remove this round</button></div>`;
const tally=r=>{const n=written(r).length;return n?`${n} ${n===1?'question':'questions'}. About ${M.spell(Math.max(1,Math.round(M.roundLength(r)/60)))} to ask.${n<5?' Eight to twelve makes a good round.':''}`:'Eight to twelve makes a good round.'};
function roundPage(r){
  const i=Z.rounds.indexOf(r),T=theme(wears()),c=T.pal[(r.c|0)%10],pics=r.q.some(media),chip=`<i class="chip" style="--c:${c[0]}">${art(r.art)}</i>`;
  if(!own(r)){const n=r.q.length;return `<h1>${chip}Round ${i+1}${r.name?`: ${esc(r.name)}`:''}</h1><div class="shut"><b>${esc(person(r.by))} is running this round</b><p>${n?`${n} ${n===1?'question':'questions'} written so far.`:'Nothing written yet.'} The questions and answers are hidden${main?' from you':''} until they’re asked.</p>${main&&people.some(p=>p.id===r.by)?`<div class="row" data-p="${r.by}"><button data-w="link" ${n?'':'class="solid"'}>${M.phone()?'Send':'Copy'} ${esc(person(r.by))}’s invitation</button><span class="hint" id="wsent" role="status">${sentTo[r.by]||'It opens the round for them, with no password.'}</span></div>`:''}</div>${chooser(r)}${giver(r)}${main?moves(r,i):''}`}
  const start=!written(r).length&&!filled(r.bonus)&&!r.kind&&!r.eg.some(filled);
  return `<h1>${chip}Round ${i+1}</h1>${people.length||!main?'<p class="only">Only you can see these questions and answers.</p>':''}<div class="${main?'two':''}">${F('Name of the round','name',{v:r.name,max:60,ph:'Food and drink'})}${chooser(r)}</div>${giver(r)}
${start?`<div id="eve">${evening(r)}</div>${starter(r)}`:`<div class="sec first"><h2>Questions</h2><p class="hint" id="tally">${tally(r)}</p>${example(r)}<div class="row">${!written(r).length&&QZ.library?.pick?'<button id="lib">Choose a ready-made round</button>':''}<button id="many" class="${r.kind==='pic'&&!written(r).length?'solid':''}" ${r.kind&&r.kind!=='pic'?'hidden':''}>Add several pictures</button><button id="paste">Paste in a list</button>${mineList().length?'<button id="mine_">From another quiz</button>':''}<input id="manyf" type="file" accept="image/*" multiple hidden><span id="manym" role="status"></span></div>${pics||r.ask||r.kind==='pic'||r.kind==='music'?F('Question for pictures or clips that have none of their own','ask',{v:r.ask,max:120,ph:'Who is this?'}):''}<div id="eve">${evening(r)}</div><p class="note" id="whole"></p><div id="qs">${cards(r)}</div></div>`}
${start?'':`<div class="sec">${r.bonus?`<h2>Bonus question</h2><p class="hint">It’s asked after the round, on its own screen. Bonus points have their own column in the scores.</p>${card(r,'bonus/0')}`:'<button id="addb">Add a bonus question</button>'}</div>`}
${start||Z.answers!=='phones'?'':QZ.closing.ofRound(r,Z)}
${start?'':rules(r)}
<details class="sec" id="rset" ${showSet?'open':''}><summary><h2>Round settings</h2><span class="hint">How you ask it, colour, picture and examples</span></summary>
<fieldset><legend>How you ask it</legend>${radio('show',each(r)?'each':r.show,[['theme','Read the questions out',pics?'Not available, because a question in this round has a picture, sound or clip.':each(r)&&r.show!=='each'?'Not available, because a question in this round needs a screen of its own.':one(eff(r).rules)?'Not available with a countdown, bets or answers as you go.':'Players see only the name of the round, unless you choose to show the questions.'],['each','Show one question at a time','Each question has its own screen.']]).replace('value="theme"',`value="theme" ${pics||(each(r)&&r.show!=='each')||one(eff(r).rules)?'disabled':''}`)}</fieldset>
<fieldset><legend>Colour</legend><div class="sw">${T.pal.map((p,k)=>`<button data-c="${k}" aria-label="Colour ${k+1}" aria-pressed="${k===(r.c|0)%10}" style="--c:${p[0]};--t:${p[1]}">Aa</button>`).join('')}</div></fieldset>
<fieldset><legend>Picture for the round</legend><div class="sw icons" style="--c:${c[0]}">${ART_NAMES.map((n,k)=>`<button data-art="${k}" aria-label="${n}" title="${n}" aria-pressed="${k===r.art}">${art(k)}</button>`).join('')}</div></fieldset>
<h3>Examples</h3><p class="hint">Shown before the questions, with a button to reveal the answer.</p>${r.eg.map((q,k)=>card(r,`eg/${k}`)).join('')}<div class="row"><button id="addeg">Add an example</button></div></details>
${main?`<div class="sec">${moves(r,i)}</div>`:`<div class="row sec">${mineOnly().length>1?'<button id="delr" class="del">Remove this round</button>':''}<button id="another">Add another round</button></div>`}<div id="thumb"><button id="nextq" class="solid">Next question</button><button id="see2">Preview</button>${main?'<button id="rdone">Done</button>':''}</div>`;
}
// The part of the guide for each page
const GUIDE={share:'q-share',look:'s-look',how:'s-how',order:'q-order',people:'q-masters',print:'q-paper',file:'q-after'};
// The boxes for a look of the quiz's own
function ownLook(){
  const box=$('lookbox');if(!box)return;const held=()=>({look:undefined,...copy({look:Z.look})});let was=held();
  // The quiz as it is at any moment, as saving can put a new object in its place
  const now=new Proxy({},{get:(_,k)=>Z[k],set:(_,k,v)=>{Z[k]=v;return true},deleteProperty:(_,k)=>delete Z[k]});
  try{QZ.looks.edit(box,now,()=>{
    const on=!!was.look;step('changing the look',`look/${document.activeElement?.dataset?.l}`,Z,was);was=held();changed();side();look();
    // The ready-made looks above show which one is worn
    if(on!==!!Z.look)queueMicrotask(()=>redraw(Z.look?'#lookbox input':'#lookbox button'));
  })}catch{box.remove()}
}
function draw(){
  if(at==='extras')at='order';const r=roundOf();if(!r&&(!PAGES[at]||(!main&&!['none','print','share'].includes(at))))at=main?FRONT:mineOnly()[0]?.id||'none';document.body.dataset.at=at===FRONT?'front':'page';
  $('main').innerHTML=(r=>r?roundPage(r):PAGES[at]())(roundOf());{const t=$('thumb'),l='<p class="privacy"><a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>';t?t.insertAdjacentHTML('beforebegin',l):$('main').insertAdjacentHTML('beforeend',l)}const h_=$('main').querySelector('h1');if(h_)h_.insertAdjacentHTML('beforeend',`<a class="gd" href="guide.html#${r?'q-round':GUIDE[at]||'quizmasters'}" target="_blank" rel="noopener">Guide</a>`);if($('rclose'))$('rclose').ontoggle=()=>{QZ.closing.shown=$('rclose').open};if($('rset'))$('rset').ontoggle=()=>{showSet=$('rset').open};if($('rrul'))$('rrul').ontoggle=()=>{showRules=$('rrul').open};if($('rmore'))$('rmore').ontoggle=e=>{e.stopPropagation();moreRules=$('rmore').open};if($('hrul'))$('hrul').ontoggle=()=>{showRules=$('hrul').open};if($('imore'))$('imore').ontoggle=()=>{introMore=$('imore').open};if($('more'))$('more').ontoggle=()=>{moreSet=$('more').open};ownLook();mount();side();look();todo();remarks();video();fitSheet();
}
const fitSheet=()=>{const s=$('sheet');if(s)s.style.setProperty('--z',Math.min(1,s.clientWidth/794))};
addEventListener('resize',fitSheet);
function clearOf(e){
  if(!small()||!e?.isConnected||!$('main').contains(e)||!e.matches('input,textarea,select'))return;const b=e.getBoundingClientRect(),v=window.visualViewport,end=v?v.offsetTop+v.height:innerHeight,bar=$('thumb')?.getBoundingClientRect().top??end,low=Math.min(end,bar)-14,top=$('bar').getBoundingClientRect().bottom+8;
  if(b.bottom>low)scrollBy(0,Math.min(b.bottom-low,b.top-top));else if(b.top<top)scrollBy(0,b.top-top);
}
for(const k of ['focusin','input'])$('main').addEventListener(k,e=>{requestAnimationFrame(()=>clearOf(e.target));if(k==='focusin')setTimeout(()=>clearOf(e.target),350)});
window.visualViewport?.addEventListener('resize',()=>clearOf(document.activeElement));
let vidSays;
async function video(){
  if(!$('vid'))return;
  if(!vidSays)try{
    const v=await(await fetch(`${API}/api/video?code=${CODE}`,{headers:auth})).json();
    vidSays=v.video==='on'?'The call is ready to use.':v.video==='off'?`The call isn’t switched on. ${!v.id&&!v.secret?'The App ID and App Secret are':v.id?'The App Secret is':'The App ID is'} missing.`:v.video?`The call won’t work: Cloudflare refused the App ID and App Secret (${v.why}).`:'';
  }catch{}
  if($('vid'))$('vid').textContent=vidSays||'The call couldn’t be checked.';
}
// Redraws the page, or one question, without losing the place
const where=a=>a&&$('main').contains(a)?a.dataset.k?`[data-q="${a.closest('[data-q]').dataset.q}"] [data-k=${a.dataset.k}]${a.dataset.i?`[data-i="${a.dataset.i}"]`:''}`:a.id?`[id="${a.id}"]`:'':'',inKx=a=>{const b=a?.closest?.('.kx');return b&&{p:b.closest('[data-q]').dataset.q,i:[...b.querySelectorAll('*')].indexOf(a)}};
function redraw(focus){
  if(moving)return;const page=small()?document.scrollingElement:$('main'),s=page.scrollTop,a=document.activeElement,x=inKx(a),k=x?'':where(a),c=(k||x)&&safe(()=>a.selectionStart,null),had=k&&['TEXTAREA','INPUT'].includes(a.tagName)?a.value:null;draw();page.scrollTop=s;
  if(!focus&&x){const e=$('main').querySelector(`[data-q="${x.p}"] .kx`)?.querySelectorAll('*')[x.i];e?.focus({preventScroll:true});try{if(c!==null)e?.setSelectionRange(c,c)}catch{}}
  if(!focus&&k){const e=$('main').querySelector(k);if(e&&had!==null&&e.value!==had&&e.value===had.trim()&&e.type!=='radio')e.value=had;e?.focus({preventScroll:true});try{e?.setSelectionRange(c,c)}catch{}}
  if(focus)$('main').querySelector(focus)?.focus();
}
function recard(p,focus){const el=$('main').querySelector(`[data-q="${p}"]`);if(!el)return redraw(focus);el.outerHTML=card(roundOf(),p);mount();if(focus)$('main').querySelector(`[data-q="${p}"] ${focus}`)?.focus();remarks()}
const mark=()=>$('main').querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('now',!!sel&&x.dataset.q===path(sel)));
// Turns the waiting question into a written one, with a new one after it
function grown(r,p){
  const el=$('main').querySelector(`[data-q="${p}"]`),{g,i}=spot(p);if(g!=='q'||!el)return;const on=has(r.q[i]||{});
  if(on===el.classList.contains('ghost')){el.classList.toggle('ghost',!on);el.toggleAttribute('data-sort',on)}
  if($('qs').childElementCount<=last(r)){$('qs').insertAdjacentHTML('beforeend',card(r,`q/${$('qs').childElementCount}`));mount()}
  $('tally').textContent=tally(r);if($('kinds_'))$('kinds_').hidden=on;
}
function readOptions(q,el){const l=[...el.querySelectorAll('[data-k=o]')].map(x=>x.value),i=[...el.querySelectorAll('[data-k=r]')].findIndex(x=>x.checked);M.choose(q,l,i);el.querySelector('.which').hidden=i>=0}

$('main').addEventListener('input',e=>{
  if(e.target.id==='anym')return void anyway.changed(e.target);if(e.target.dataset?.any)return;
  const t=e.target;if(t.closest('.kx,#pick,.fxe,#lookbox')||t.dataset.sw)return;
  if(t.id==='inv'){message=t.value;return}
  if(t.dataset.cl){step('changing when answering closes');if(t.dataset.cl==='quiz')QZ.closing.setAll(Z,t.value,own);else QZ.closing.put(roundOf(),t.value,Z);changed();return redraw()}
  if(t.dataset.ru)return setRule(t.dataset.ru,t.type==='checkbox'?t.checked:+t.value);
  if(t.dataset.oz){let v=t.value;const k=t.dataset.oz;if(k==='lines')v=v.split('\n');if(k==='mins'||k==='secs'){v=Math.round(+v);if(!(v>=1&&v<=(k==='mins'?99:600)))return}step('',`order/${t.dataset.i}/${k}`);setLine(+t.dataset.i,k,v);const l=runs(),i=+t.dataset.i,[a,b]=lineOf(l[i],i,l),x=$('main').querySelector(`[data-oe="${i}"] span`);if(x)x.innerHTML=`<b>${esc(a)}</b><small>${esc(b)}</small>`;side();look();return}const f=t.dataset.f,k=t.dataset.k,r=roundOf(),el=k&&t.closest('[data-q]'),p=el?.dataset.q;
  if(k||f)step('',`${at}/${k?p+'/'+(k==='r'||k==='o'?'o':k):f}`);
  if(k){const q=need(r,p);if(k==='w')return moveTo(p,t.value);if(k==='s'){if(+t.value)q.secs=+t.value;else delete q.secs}else if(k==='p')q.p=+t.value;else if(k==='o'||k==='r')readOptions(q,el);else if(k==='a'&&'or'in q){const [a,...l]=t.value.split(' / ');q.a=a;q.or=l.join(' / ')}else q[k]=t.value;if(k==='a'||k==='t')alsoSoon(p);if(q.gap&&(k==='t'||k==='a')&&t.value.trim())delete q.gap;if(k==='t')el.querySelector('[data-idea]')?.toggleAttribute('hidden',!!t.value.trim());changed();grown(r,p);side();look();noteSoon();return}
  if(!f)return;
  let v=t.type==='checkbox'?t.checked:t.value;
  if(f==='intro.quiet')v=v.split('\n');
  if(f==='intro.names')v=v.split(/\n|\|/).map(x=>x.trim()).filter(Boolean);
    if(r){r[f]=v;if(f==='name'&&$('eve'))$('eve').innerHTML=evening(r)}else{const [a,b]=f.split('.');if(a==='auto'&&b!=='on'){v=Math.round(+v);if(!(v>=1&&v<=600))return}if(b)(Z[a]||={})[b]=v;else Z[a]=v;if(f==='plays')M.playToo(Z,v==='yes');if(f==='young')M.forYoung(Z,v);if(f==='auto.on'){delete Z.plays;if(v){Z.auto={read:5,think:20,tell:7,...Z.auto,on:true};Z.answers='phones'}}if(f==='answers'&&v!=='phones'&&Z.auto?.on)Z.auto.on=false;if(f==='scores'&&!v)delete Z.scores}
  if(f==='title'){$('title').value=v;titled=true}
  if(f==='intro.short')showing='';if(f==='intro.show'){showing='intro';showAt=Date.now()}if(f==='prank.show'){showing='hal';showAt=Date.now();seeing=null}
  changed();side();if(f!=='intro.quiet'||showing!=='intro')look();if(['young','auto.on','plays','wrote','sides','answers','scores','cams','joker','talk.team','chat','how','late','intro.short','intro.show','prank.show'].includes(f))redraw(t.type==='radio'?`[data-f="${f}"]:checked`:undefined);
});
// The start time. A day on its own means half past seven in the evening
$('main').addEventListener('change',e=>{
  if(e.target.dataset?.any)return void anyway.changed(e.target);
  const i=e.target.id;if(e.target.dataset.sw)return flip(e.target.dataset.sw,e.target.checked);
  if(i==='oafter'){if(e.target.value!=='')pace(+e.target.value);return}
  if(e.target.dataset.oa){const l=runs(),n=+e.target.dataset.i,id=e.target.dataset.oa,x=l[n];step('changing which answers are given');if(e.target.checked){for(const y of l)if(y!==x&&y.k==='answers'&&!byId(id).bonus)y.ids=y.ids.filter(k=>k!==id);x.ids=[...x.ids,id]}else x.ids=x.ids.filter(k=>k!==id);if(!x.ids.length)openEntry=null;const l2=l.filter(y=>y.k!=='answers'||y.ids.length);arrange(l2);if(openEntry!==null)openEntry=l2.indexOf(x);redraw();return}
  if(e.target.name==='sheet'){sheet=e.target.value;$('sheet')&&($('sheet').innerHTML=sheetHTML());return}
  if(i!=='wd'&&i!=='wt')return;const d=$('wd').value;
  if(!d){if($('wt').value&&!Z.when)$('ws').textContent='Choose the day as well.';else if(Z.when)clearWhen();return}
  if(!$('wt').value)$('wt').value=Z.when?timeBox(Z.when):'19:30';
  const [y,m,a]=d.split('-').map(Number),[h,n]=$('wt').value.split(':').map(Number);if(y<2020||y>2199)return;
  step('','when');Z.when=new Date(y,m-1,a,h,n).getTime();changed();$('ws').textContent=startSays();$('wx').hidden=false;look();
});
function clearWhen(){step('clearing the date');Z.when=null;changed();$('wd').value=$('wt').value='';$('ws').textContent=startSays();$('wx').hidden=true;look()}
$('main').addEventListener('focusin',e=>{const q=e.target.closest('[data-q]');if(!q)return;const s=spot(q.dataset.q);if(sel&&sel.g===s.g&&sel.i===s.i)return;sel=s;if(withAnswer!=='read')withAnswer=false;clipAt=0;stage=1;tried={};mark();look();noteSoon()});
$('main').addEventListener('keydown',e=>{
  const c=e.target.closest?.('[data-q]');if(!c)return;const p=c.dataset.q,{g,i}=spot(p),r=roundOf();
  if(g==='q'&&e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){const j=i+(e.key==='ArrowUp'?-1:1);if(!has(r.q[i]||{})||j<0||j>=last(r))return;e.preventDefault();shift(r,i,j);$('main').querySelector(`[data-q="q/${j}"] [data-k=t]`)?.focus();return}
  if(e.key!=='Enter'||!e.target.dataset.k||e.target.closest('.kx')||e.isComposing||e.target.tagName==='SELECT')return;
  e.preventDefault();const l=[...c.querySelectorAll('[data-k=t],[data-k=o]:not([type=hidden]),[data-k=a],[data-k=n]')],n=e.target.dataset.k==='r'?null:l[l.indexOf(e.target)+1];
  if(n&&(n.dataset.k!=='n'||n.value))return n.focus();
  if(g==='q')$('main').querySelector(`[data-q="q/${i+1}"] [data-k=t]`)?.focus();
});
// Moves a question to the end of another round
function moveTo(p,id){
  const r=roundOf(),to=Z.rounds.find(x=>x.id===id),{i}=spot(p);if(!to||to===r)return;step('moving a question to another round');to.q=[...to.q.filter(noted),...r.q.splice(i,1)];sel=null;openMore='';changed();redraw();toast(`It’s now at the end of ${nameOf(to)}.`);
}
// Puts the settings of one of the plans on this quiz. Its rounds stay, unless none has been started
function setUp(){
  dialog(`<h2>Set it up for…</h2><p class="hint">This changes how it’s played. Questions you’ve written stay as they are.</p><div class="plans_">${M.PLANS.map(p=>`<button data-plan="${p.id}">${M.icon(p)}<span><b>${p.name}</b><small>${p.hint}</small></span></button>`).join('')}</div><div class="row"><button data-close>Cancel</button></div>`,()=>{dlg.classList.add('wide');dlg.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{
    step('setting it up');const p=M.PLANS.find(p=>p.id===b.dataset.plan);M.settle(Z,p,!Z.rounds.some(r=>!own(r)||holds(r)||r.name));changed();dlg.close();redraw();toast(`It’s set up for: ${p.name.toLowerCase()}.`);
  })});
}
function shift(r,i,j){step('moving a question');r.q.splice(j,0,...r.q.splice(i,1));if(sel?.g==='q')sel={g:'q',i:sel.i===i?j:sel.i};openMore=openMore===`q/${i}`?`q/${j}`:'';changed();redraw()}

// An arranged running order takes the rounds in their new order, each in a round's place
function inStep(){if(!Z.order)return;const l=runs(),ids=Z.rounds.map(r=>r.id);for(const e of l)if(e.k==='round')e.id=ids.shift();arrange(l)}

// ---- Dragging, by mouse or finger. Escape puts it back
function sortable(box,scroller,done){
  box.addEventListener('pointerdown',e=>{
    const grip=e.target.closest('.kx')?null:e.target.closest('[data-grip]'),el=grip?.closest('[data-sort]');if(!el||e.button||moving)return;
    const list=[...el.parentElement.children].filter(x=>'sort'in x.dataset),from=list.indexOf(el),S=scroller(),y0=e.clientY,s0=S.scrollTop,R=list.map(x=>x.getBoundingClientRect());
    let y=y0,to=from,run=false,raf=0;
    const place=()=>{
      const d=y-y0+S.scrollTop-s0,t=R[from].top+d,l=t+R[from].height;el.style.transform=`translateY(${d}px)`;
      to=R.reduce((n,b,i)=>i!==from&&(i>from?l:t)>b.top+b.height/2?n+1:n,0);
      list.forEach((x,i)=>{if(x!==el)x.style.transform=i>from&&i<=to?`translateY(${-R[from].height}px)`:i<from&&i>=to?`translateY(${R[from].height}px)`:''});
    };
    const roll=()=>{const edge=70,b=S===document.scrollingElement?{top:56,bottom:innerHeight}:S.getBoundingClientRect(),v=y<b.top+edge?-(b.top+edge-y)/6:y>b.bottom-edge?(y-b.bottom+edge)/6:0;if(v){S.scrollTop+=v;place()}raf=requestAnimationFrame(roll)};
    const move=e=>{y=e.clientY;if(!run){if(Math.abs(y-y0)<6)return;run=moving=true;el.classList.add('held');el.parentElement.classList.add('sorting');raf=requestAnimationFrame(roll)}e.preventDefault();place()};
    const end=keep=>{
      removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',no);removeEventListener('keydown',esc_,true);cancelAnimationFrame(raf);if(!run)return;
      moving=false;list.forEach(x=>{x.style.transform=''});el.classList.remove('held');el.parentElement.classList.remove('sorting');
      const stop=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),50);
      if(keep&&to!==from)done(el,from,to);else redraw();
    };
    const up=()=>end(true),no=()=>end(false),esc_=e=>{if(e.key==='Escape'){e.stopPropagation();no()}};
    addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',no);addEventListener('keydown',esc_,true);
    if(e.pointerType==='mouse')e.preventDefault();
  });
}
sortable($('main'),()=>small()?document.scrollingElement:$('main'),(el,from,to)=>{const r=roundOf(),at=[...$('qs')?.children||[]].filter(x=>'sort'in x.dataset).map(x=>spot(x.dataset.q).i);if(el.parentElement.id==='ordl')return moveLine(from,to);shift(r,at[from],at[to])});
sortable($('rounds'),()=>small()?document.scrollingElement:$('side'),(el,from,to)=>{step('moving a round');Z.rounds.splice(to,0,...Z.rounds.splice(from,1));inStep();changed();redraw()});

$('main').onclick=async e=>{
  {const b=e.target.closest('[data-any]');if(b){if(b.tagName==='BUTTON')anyway.pressed(b);return}}
  const b=e.target.closest('button');if(!b||b.closest('.kx,.fxe,#lookbox'))return;const d=b.dataset,r=roundOf(),swap=(l,i,j)=>{[l[i],l[j]]=[l[j],l[i]]};
  if(d.w)return peopleClick(b.closest('[data-p]').dataset.p,d.w,b);
  if(d.run!==undefined)return runBy(d.run);
  if('eve'in d){step('keeping the round open');QZ.closing.put(r,'end',Z);changed();redraw();return}
  if('front'in d){step('moving a round');Z.rounds.splice(0,0,...Z.rounds.splice(Z.rounds.indexOf(r),1));inStep();changed();redraw();return toast('It’s the first round now.')}
  if(d.themeK){step('changing the look');Z.theme=d.themeK;if(Z.look)delete Z.look;changed();redraw(`[data-theme-k="${d.themeK}"]`)}
  else if(d.to){open(d.to);if(d.at_)go(d.at_);else if('when'in d){$('wd').scrollIntoView({block:'center'});$('wd').focus()}}
  else if(d.osee!==undefined)seeLine(d.osee);
  else if(d.ox_){openOff=openOff===d.ox_?'':d.ox_;openEntry=null;seeing=null;showing='';redraw()}
  else if(d.sw_)flip(d.sw_,true);
  else if('allleft'in d){allLeft=true;todo()}
  else if(d.lib){open(d.lib);fromLibrary(roundOf())}
  else if('can_'in d)$('addr').click();
  else if(b.id==='addsome')addSomething();
  else if(b.id==='srun')$('run').click();else if(b.id==='sreh')$('rehearse').click();
  else if(d.oe!==undefined){const i=+d.oe;openEntry=openEntry===i?null:i;openOff='';seeing=null;showing='';redraw()}
  else if(d.ou!==undefined)moveLine(+d.ou,+d.ou-1,'ou');else if(d.od!==undefined)moveLine(+d.od,+d.od+1,'od');
  else if(d.oout!==undefined)dropLine(+d.oout);else if(d.add)addLine(d.add);
  else if(b.id==='ousual'){step('going back to the usual order');Z.order=null;openEntry=null;changed();redraw();toast('It’s back to the usual order.')}
  else if(b.id==='cpl')clip(b,players(),true);else if(b.id==='sendit')clip(b,$('inv').value).then(()=>{if($('runit')&&!(+Z.when>Date.now()+4*36e5))$('runit').className='solid'});else if(b.id==='invx'){message=null;redraw('#inv')}
  else if(b.id==='runit')$('run').click();else if(b.id==='telly')QZ.telly.ask(CODE,null,dlg);
  else if(b.id==='ics')giveIcs(b);else if(b.id==='poster')printThis(M.poster(Z,players(),CODE),`${Z.title}: poster`);
  else if(d.px!==undefined){step('taking out a place');Z.places=Z.places.filter((_,i)=>i!==+d.px);changed();message=null;redraw('#pl')}
  else if(b.id==='lib')fromLibrary(r);
  else if('kind'in d)setKind(r,d.kind);
  else if('fine'in d){setFine(d.fine);if(at==='order')redraw();remarks();todo()}
  else if('mix'in d){step('mixing the options');for(const q of r.q)if(q.o&&q.o.length>2){const l=M.shuffle(q.o);M.choose(q,l,l.indexOf(q.a))}changed();redraw()}
  else if(d.pick)chooseKind(d.pick);
  else if(d.open_){step('showing an answer');{const q=need(r,d.open_);delete q.shut;if(q.pack)q.open=1}changed();recard(d.open_,'[data-k=a],.kx input,.kx select,[data-k=o]');look()}
  else if(d.other)swapOne(d.other);
  else if(d.idea){step('using an idea');const q=need(r,d.idea),had=new Set(mineOnly().flatMap(r=>r.q).map(q=>q.t)),l=newKind(q).ideas,n=l.filter(t=>!had.has(t));q.t=(n.length?n:l)[Math.random()*(n.length||l.length)|0];changed();grown(r,d.idea);recard(d.idea,'[data-k=t]');side();look()}
  else if(d.also){step('adding an answer that counts');const q=need(r,d.also),[a,...l]=QZ.typed.right(q).split(' / ');q.a=a;q.or=[...l,d.v].join(' / ');touched.add(q);changed();recard(d.also,'[data-k=a]')}
  else if(d.oa){step('adding an option');const q=need(r,d.oa),c=M.choices(q);M.choose(q,[...c.l,''],c.i);changed();recard(d.oa,`[data-k=o][data-i="${c.l.length}"]`)}
  else if(d.ox){const [g,i,k]=d.ox.split('/'),p=`${g}/${i}`,q=need(r,p),c=M.choices(q);step('taking out an option');M.choose(q,c.l.filter((_,j)=>j!==+k),+k===c.i?-1:c.i>+k?c.i-1:c.i);changed();recard(p,'[data-k=o]');look()}
  else if(d.more){const was=openMore;openMore=was===d.more?'':d.more;if(was&&was!==d.more)recard(was);recard(d.more,'[data-more]')}
  else if(d.c){step('changing the colour');r.c=+d.c;changed();redraw(`[data-c="${d.c}"]`)}
  else if(d.art){step('changing the picture');r.art=+d.art;changed();$('main').querySelectorAll('[data-art]').forEach(x=>x.setAttribute('aria-pressed',x===b));look()}
  else if('pic'in d)pickMedia('intro/pic','pic');
  else if(d.m)pickMedia(d.m,'m');else if(d.am)pickMedia(d.am,'am');
  else if(d.up){shift(r,+d.up,+d.up-1);$('main').querySelector(`[data-up="${+d.up-1}"]:not(:disabled)`)?.focus()}
  else if(d.dn){shift(r,+d.dn,+d.dn+1);$('main').querySelector(`[data-dn="${+d.dn+1}"]:not(:disabled)`)?.focus()}
  else if(d.dup){step('copying a question');r.q.splice(+d.dup+1,0,copy(r.q[+d.dup]));openMore='';changed();redraw(`[data-q="q/${+d.dup+1}"] textarea`)}
  else if(d.x){const {g,i}=spot(d.x),t=g==='q'?`Question ${num(r,i)}`:g==='eg'?'The example':'The bonus question';step(`removing ${t[0].toLowerCase()+t.slice(1)}`);if(g==='bonus')r.bonus=null;else r[g].splice(i,1);sel=null;openMore='';changed();redraw();toast(`${t} is removed.`)}
  else if('rup'in d||'rdn'in d){step('moving a round');const i=Z.rounds.indexOf(r);swap(Z.rounds,i,i+('rup'in d?-1:1));inStep();changed();redraw()}
  else if(b.id==='nextq')go(`q/${last(r)}`);
  // To the box that says where the quiz stands and what can be done next
  else if(b.id==='rdone'){frontY=0;$('all').click()}
  else if(b.id==='see2'){if(!sel&&written(r).length)sel={g:'q',i:0};look();$('see').click()}
  else if(b.id==='wx'){clearWhen();$('wd').focus()}
  else if(b.id==='print')printSheet();
  else if(b.id==='another'||b.id==='addmine')$('addr').click();
  else if(b.id==='addeg'){step('adding an example');r.eg.push(QZ.blankQ());changed();redraw(`[data-q="eg/${r.eg.length-1}"] textarea`)}
  else if(b.id==='addb'){step('adding a bonus question');r.bonus=QZ.blankQ();changed();redraw('[data-q="bonus/0"] textarea')}
  else if(b.dataset.clfix){step('changing when answering closes');const made=QZ.closing.fix(r,b.dataset.clfix,Z);changed();redraw();toast(made?'They’re in the round after this one now.':'Done. Choose when answering closes.')}
  else if(b.id==='dupr'){step('copying a round');const c=copy(r);c.id=QZ.id();c.name=c.name?c.name+' (copy)':'';Z.rounds.splice(Z.rounds.indexOf(r)+1,0,c);changed();open(c.id);toast('This is the copy.')}
  else if(b.id==='delr'&&!main)dialog(`<h2>Remove ${esc(r.name||'this round')}?</h2><p>It’s left out of the quiz. ${esc(person('main'))} can put it back.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{try{await flush();await ask({op:'drop',round:r.id});status('Saved');dlg.close();open(mineOnly()[0]?.id||'none')}catch{$('yes').textContent='That didn’t work. Try again'}}});
  else if(b.id==='delr'){
    const go=()=>{step('removing a round');const r=roundOf(),i=Z.rounds.indexOf(r);if(!own(r))out=[...out,r];Z.rounds.splice(i,1);changed();open(main?FRONT:Z.rounds[Math.max(0,i-1)]?.id||'look');toast(`${r.name||`Round ${i+1}`} is removed.`)};
    if(own(r))go();else dialog(`<h2>Remove ${esc(person(r.by))}’s round?</h2><p>It’s left out of the quiz. You can put it back from the Quizmasters page.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=()=>{dlg.close();go()}});
  }
  else if(d.back){const x=out.find(x=>x.id===d.back);out=out.filter(y=>y!==x);if(x&&!Z.rounds.some(y=>y.id===x.id)){step('putting a round back');Z.rounds.push(x);changed();redraw()}}
  else if(b.id==='paste')pasteList(r);else if(b.id==='mine_')fromMine(r);
  else if(b.id==='rsame'){step('using the rules of the quiz');delete r.rules;changed();redraw()}
  else if(b.id==='idea')setUp();else if(b.id==='mayask')askMay();
  else if(b.id==='astext'){const w=b.textContent;M.send(QZ.paste.text(Z,own)).then(o=>{if(o)b.textContent=o==='sent'?'Sent':'Copied';setTimeout(()=>{b.textContent=w},3000)})}
  else if(b.id==='ascsv'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([QZ.paste.csv(Z,own)],{type:'text/csv'}));a.download=(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')+'.csv';a.click()}
  else if(b.id==='many')$('manyf').click();
  else if(b.id==='copy')saveCopy();
  else if(b.id==='kill'){
    // A page kept from the quiz can go with it
    const pages=(await fetch(`${API}/api/evening?code=${CODE}`,{headers:auth}).then(r=>r.ok?r.json():null).catch(()=>null))?.pages||0,it=pages>1?'them':'it';
    dialog(`<h2>Delete “${esc(Z.title)}”?</h2><p>This can’t be undone. The players’ code ${CODE} stops working.</p><p>${STAYS}.</p>${pages?`<label class="tick"><input type="checkbox" id="pagetoo" checked><span><b>Take down its results ${pages>1?'pages':'page'} too</b><span>Untick this to leave the scores, drawings and photos up for everyone with the link. Nobody can take ${it} down after that.</span></span></label>`:''}<div class="row"><button class="del" id="yes">Delete it for good</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{const o=await fetch(`${API}/api/quiz?code=${CODE}${$('pagetoo')&&!$('pagetoo').checked?'&pages=keep':''}`,{method:'DELETE',headers:auth}).catch(()=>null);if(!o?.ok){$('yes').textContent='That didn’t work. Try again';return}stuck=true;status('');unkeep();try{localStorage.setItem('quiz-maker-mine',JSON.stringify(JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]').filter(q=>q.code!==CODE)))}catch{}location.href='./'}})}
};
// Prints the sheet once its pictures have arrived
const printSheet=()=>printThis(sheetHTML(),`${Z.title}: ${sheet==='teams'?'answer sheet':'questions and answers'}`);
async function printThis(h,t){
  $('paper').innerHTML=h;const was=document.title;document.title=t;
  await Promise.race([Promise.all([...$('paper').querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),new Promise(y=>setTimeout(y,6000))]);
  addEventListener('afterprint',()=>{document.title=was},{once:true});print();
}

// ---- Dialogs
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
const typed=()=>[...dlg.querySelectorAll('textarea')].some(t=>t.value.trim());
dlg.onclick=e=>{if((e.target===dlg&&!typed())||e.target.closest('[data-close]'))dlg.close()};
dlg.addEventListener('cancel',e=>{if(typed())e.preventDefault()});
dlg.addEventListener('close',()=>{dlg.innerHTML='';dlg.classList.remove('wide')});
$('codes').onclick=()=>open('share');
async function clip(b,t,here){const was=b.textContent,o=here?await navigator.clipboard.writeText(t).then(()=>'copied',()=>null):await M.send(t);if(o==='copied'||o==='sent')b.textContent=o==='copied'?'Copied':'Sent';else if(o===null)dialog(`<h2>Copy this</h2><textarea rows="5" readonly>${esc(t)}</textarea><div class="row"><button data-close>Close</button></div>`);setTimeout(()=>{b.textContent=was},3000)}

// ---- Other quizmasters
const ask=async b=>{const r=await fetch(`${API}/api/masters?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify({...b,who:signedIn()})}),o=await r.json();if(!o.masters)throw 0;people=o.masters;rev=o.rev;settle(base,o.quiz);return o};
const flush=async()=>{clearTimeout(timer);for(let i=0;i<40&&(saving||$('saved').textContent!=='Saved');i++){if(!saving)await push();else await new Promise(r=>setTimeout(r,150))}};
const signIn=QZ.home(),linkOf=p=>`${signIn}#${CODE}-${p.key}`,mailbox=t=>/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(t);
// The controls ask for everything to be saved before they take the changes in
window.finish=async()=>{document.activeElement?.blur();await flush();return $('saved').textContent==='Saved'};
// What was said about each invitation, for the page of their round
const sentTo={},unsent=o=>o.later?`no more invitations can go by email today. Send them their link yourself, or try the email again tomorrow.`:`the invitation couldn’t be emailed. Send them their link yourself.`;
// Adds a quizmaster and says how their invitation went: {p, sent}
async function newMaster(n,email){
  const had=new Set(people.map(p=>p.id));await flush();const o=await ask({op:'add',n,email,page:signIn}),p=people.find(p=>!had.has(p.id));
  sentTo[p.id]=!email?'It opens the round for them, with no password.':o.sent?`An invitation is on its way to ${esc(email)}.`:`${esc(p.n)} can sign in with ${esc(email)}, but ${unsent(o)}`;if(o.no)sentTo[p.id]+=' '+M.saidNo;return{p,sent:!!o.sent,o};
}
// Gives the round on the page to someone. With nothing written in it, it only changes hands
async function give(r,to){
  status('Saving…');try{await flush();await ask({op:'give',round:r.id,to});back=[];ahead=[];undoing();status('Saved');giving=false;if(dlg.open)dlg.close();draw()}catch{status('That didn’t get through. Try again.',true);draw()}
}
$('main').addEventListener('submit',async e=>{
  e.preventDefault();if(e.target.id==='plf')return addPlace();
  if(e.target.id==='wadd'){
    const n=$('wn').value.trim(),m=$('we').value.trim(),r=roundOf();if(!n)return $('wn').focus();if(m&&!mailbox(m)){$('wm').textContent='That email address doesn’t look right.';return}$('wm').textContent='Adding…';
    try{const {p}=await newMaster(n,m);await give(Z.rounds.find(x=>x.id===r.id),p.id);$('main').querySelector('[data-w=link]')?.focus()}catch{if($('wm'))$('wm').textContent='That didn’t get through. Try again.'}return;
  }
  if(e.target.id!=='padd')return;const n=$('pn').value.trim();if(!n)return $('pn').focus();
  $('pm').textContent='Adding…';
  try{
    const e=$('pe').value.trim();if(e&&!mailbox(e)){$('pm').textContent='That email address doesn’t look right.';return}
    const {p,sent,o}=await newMaster(n,e);
    // An empty round nobody has started is used first
    let r=Z.rounds.find(r=>own(r)&&!r.name&&!r.kind&&!r.q.some(has)&&!filled(r.bonus));if(!r){r=QZ.blankR(Z.rounds.length);r.q=[];Z.rounds.push(r)}
    r.by=p.id;back=[];ahead=[];undoing();changed();await flush();draw();const no=Z.rounds.findIndex(x=>x.id===r.id)+1;$('pm').textContent=!e?`${n} has round ${no}. Now send them their link.`:sent?`${n} has round ${no}, and an invitation is on its way to ${e}.`:`${n} is added and can sign in with ${e}, but ${unsent(o)}`;if(o.no)$('pm').textContent+=' '+M.saidNo;
    if(e)$('pn').focus();else $('main').querySelector(`[data-p="${p.id}"] [data-w=link]`)?.focus();
  }catch{$('pm').textContent='That didn’t get through. Try again.'}
});
function peopleClick(id,what,b){
  const p=people.find(p=>p.id===id);if(!p)return;
  if(what==='link')return clip(b,M.inviteText(Z,p.n,linkOf(p),Z.me));
  if(what==='more'){step('adding a round');Z.rounds.push({...QZ.blankR(Z.rounds.length),q:[],by:id});changed();redraw();return toast(`${p.n} has another round.`)}
  if(what==='email')return dialog(`<h2>Invite ${esc(p.n)} by email</h2><form class="f" id="ief"><label for="ie">Their email address</label><input id="ie" type="email" maxlength="190" autocomplete="off"></form><p class="say" role="status"></p><div class="row"><button id="yes" class="solid" form="ief">Send the invitation</button><button data-close>Cancel</button></div>`,()=>{$('ief').onsubmit=async ev=>{ev.preventDefault();const e=$('ie').value.trim(),s=dlg.querySelector('.say');if(!mailbox(e)){s.textContent='That email address doesn’t look right.';return}s.textContent='Sending it…';try{const o=await ask({op:'email',id,email:e,page:signIn});if(o.sent)draw();if(o.sent&&!o.no)dlg.close();else{s.textContent=(o.sent?`An invitation is on its way to ${e}.`:`${p.n} can sign in with that address, but ${unsent(o)}`)+(o.no?' '+M.saidNo:'');if(o.sent){$('yes').hidden=true;dlg.querySelector('[data-close]').textContent='Close'}}}catch{s.textContent='That didn’t get through. Try again.'}}});
  const go=async()=>{try{await ask({op:what,id});dlg.close();draw()}catch{$('yes').textContent='That didn’t work. Try again'}};
  dialog(what==='key'?`<h2>Make a new link for ${esc(p.n)}?</h2><p>The link they have now stops working. Their questions are kept.</p><div class="row"><button id="yes" class="solid">Make a new link</button><button data-close>Cancel</button></div>`:`<h2>Remove ${esc(p.n)}?</h2><p>Their link stops working.</p><div class="row"><button id="yes" class="del">Remove</button><button data-close>Cancel</button></div>`,()=>{$('yes').onclick=go});
}
// Me, someone else, or one of the people who are quizmasters already
function runBy(to){
  const r=roundOf();if(to===''){giving=!giving;redraw();return $(giving?'wn':'')?.focus()}
  if(to==='main'?own(r):to===r.by){giving=false;return redraw('[data-run=main]')}
  if(to!=='main')return give(r,to);
  dialog(`<h2>Take over this round?</h2><p>You’ll see its questions and answers, and ${esc(person(r.by))} won’t be able to change it any more.</p><div class="row"><button id="yes" class="solid">Take it over</button><button data-close>Leave it with ${esc(person(r.by))}</button></div>`,()=>{$('yes').onclick=()=>give(r,to)});
}

// ---- Questions pasted from a document or spreadsheet, with their options if they have any
const {OPT,parse}=QZ.paste;
// Rounds that have been read, in place of an empty one or after it. Someone who isn't the main quizmaster keeps to the round they are in
function takeIn(r,l,said){
  step('adding questions');const x=Z.rounds.find(x=>x.id===r.id)||r,all=n=>l.reduce((a,p)=>a+p.q.length,0);
  if(l.length>1&&!main)l=[{name:l[0].name,q:l.flatMap(p=>p.q)}];
  for(const p of l)if(x.kind?.startsWith('y:'))p.q=p.q.map(q=>asKind(q,x.kind.slice(2)));
  const [p,...rest]=l,had=x.q.filter(noted);if(!had.length&&p.name&&!x.name)x.name=p.name;x.q=[...had,...p.q];if(!x.kind){x.kind='screen';x.show='each'}
  if(['read','screen'].includes(x.kind)&&x.q.every(q=>M.choices(q))){x.kind='mc';x.show='each'}
  let i=Z.rounds.indexOf(x);for(const p of rest)Z.rounds.splice(++i,0,QZ.paste.made(p,Z.rounds.length));if(rest.length&&Z.order)inStep();
  changed();dlg.close();redraw();toast(said||(rest.length?`${l.length} rounds are added.`:`${all()} ${all()===1?'question is':'questions are'} added.`));
}
// A typed question and answer as the kind its round is made of, where that kind has a place for one answer
function asKind(q,id){
  const k=QZ.kinds().find(k=>k.id===id);if(!k||q.y||q.o||q.mc||!q.a)return q;const m=made(k),x={...m.x},n=QZ.typed.number(q.a);
  if(x.n==='')x.n=q.a;else if(x.a==='')x.a=q.a;else return q;const y={...m,...q,y:id,x};if(x.n!==undefined&&Number.isNaN(n))return q;
  if(safe(()=>k.check?.(y)||[],['']).length)return q;y.a=safe(()=>k.words(y),q.a);return y;
}
function pasteList(r,text=''){
  dialog(`<h2>Paste in a list</h2><p class="hint">Put each question on its own line, with its answer after it or on the line below. Lists from a message, a document or a spreadsheet work.</p><details class="hint"><summary>Multiple choice${main?', or several rounds':''}</summary>Start the options with a), b) and c), and put a star after the right one.${main?' A line such as “Round 2: Food” starts another round.':''}</details><div class="f" style="margin-top:10px"><textarea id="pt" rows="8" aria-label="Questions" placeholder="Where does paella come from? Spain&#10;What is the capital of Peru?&#10;a) Quito&#10;b) Lima *&#10;c) Bogotá"></textarea></div><div id="pr"></div><div class="row"><button id="pok" class="solid" disabled>Add them</button><button id="pfb">Open a file</button><input id="pf" type="file" accept=".csv,.tsv,.txt,.md,text/csv,text/plain" hidden><button data-close>Cancel</button></div>`,()=>{
    let l=[];$('pt').value=text;$('pt').focus();$('pfb').onclick=()=>$('pf').click();$('pf').onchange=async()=>{const f=$('pf').files[0];if(f&&f.size<3e6){$('pt').value=await f.text();$('pt').oninput()}};
    const right=q=>{const c=M.choices(q);return c?`${c.l.map((x,i)=>i===c.i?`<b>${esc(x)}</b>`:esc(x)).join(', ')}${c.i<0?'<br><span class="del">Choose the right one after adding it</span>':''}`:q.a?`<b>${esc(q.a)}</b>`:'<span class="del">No answer</span>'};
    ($('pt').oninput=()=>{
      l=QZ.paste.rounds($('pt').value,r.kind);const n=l.reduce((a,p)=>a+p.q.length,0);let left=80;
      $('pr').innerHTML=l.map(p=>{const q=p.q.slice(0,Math.max(0,left));left-=q.length;return q.length?`${p.name||l.length>1?`<h3>${esc(p.name||'With no round')}</h3>`:''}<table>${q.map((q,i)=>`<tr><td>${i+1}</td><td>${esc(q.t)}</td><td>${right(q)}</td></tr>`).join('')}</table>`:''}).join('');
      $('pok').disabled=!n;$('pok').textContent=!n?'Add them':l.length>1&&main?`Add ${l.length} rounds, ${n} questions`:`Add ${n} ${n===1?'question':'questions'}`})();
    $('pok').onclick=()=>takeIn(r,l);
  });
}
// ---- Rounds and questions from the person's other quizzes. Pictures and clips come with them
const mineList=()=>{try{return JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]').filter(q=>q.code!==CODE)}catch{return[]}};
function fromMine(r){
  const l=mineList();dialog(`<h2>From another of your quizzes</h2><div class="row">${l.map((q,i)=>`<button data-mq="${i}">${esc(q.title||q.code)}</button>`).join('')}</div><div class="row"><button data-close>Cancel</button></div>`,()=>{
    dlg.querySelectorAll('[data-mq]').forEach(b=>b.onclick=async()=>{
      const q=l[+b.dataset.mq];b.textContent='Opening it…';let o=null;try{o=await(await fetch(`${API}/api/quiz?code=${q.code}`,{headers:{authorization:'Bearer '+q.key}})).json()}catch{}
      if(!o?.quiz){b.textContent='That didn’t open. Try again';return}QZ.pass(q.code,o.files);
      const R=o.quiz.rounds.filter(r=>(r.by||'main')===(o.role||'main')&&!r.hid).map(x=>({...x,q:(x.q||[]).filter(filled)})).filter(x=>x.q.length);
      dlg.innerHTML=`<h2>${esc(o.quiz.title||'')}</h2>${R.length?`<p class="hint">Tick a whole round, or open it and choose questions.</p>${R.map((x,i)=>`<details class="tk"><summary><input type="checkbox" data-tr="${i}" aria-label="All of ${esc(x.name||`Round ${i+1}`)}"><span><b>${esc(x.name||`Round ${i+1}`)}</b> ${howMany(x.q.length)}</span></summary>${x.q.map((q,k)=>`<label class="tick"><input type="checkbox" data-tq="${i}/${k}"><span><b>${esc(q.t||(media(q)?'(picture, sound or clip)':''))}</b><span>${esc(q.a||'')}</span></span></label>`).join('')}</details>`).join('')}`:'<p>It has no questions of yours in it.</p>'}<p class="say" role="status"></p><div class="row"><button id="yes" class="solid" disabled>Add them</button><button data-close>Cancel</button></div>`;
      const on=()=>R.map((x,i)=>({...x,q:x.q.filter((_,k)=>dlg.querySelector(`[data-tq="${i}/${k}"]`).checked)})).filter(x=>x.q.length),n=()=>on().reduce((a,x)=>a+x.q.length,0);
      dlg.onchange=e=>{const t=e.target.dataset;if(t.tr!==undefined)dlg.querySelectorAll(`[data-tq^="${t.tr}/"]`).forEach(x=>{x.checked=e.target.checked});else if(t.tq){const i=t.tq.split('/')[0],a=[...dlg.querySelectorAll(`[data-tq^="${i}/"]`)],b=dlg.querySelector(`[data-tr="${i}"]`);b.checked=a.every(x=>x.checked);b.indeterminate=!b.checked&&a.some(x=>x.checked)}$('yes').disabled=!n();$('yes').textContent=n()?`Add ${n()} ${n()===1?'question':'questions'}`:'Add them'};
      $('yes').onclick=async()=>{
        const S=dlg.querySelector('.say'),got=copy(on()),ids=M.fileIds(got),map={};$('yes').disabled=true;
        try{let k=0;for(const id of ids){S.textContent=`Copying pictures and clips: ${++k} of ${ids.length}`;const f=await fetch(QZ.src(q.code,{id}));if(f.ok)map[id]=await upload(await f.blob())}}catch(e){S.textContent=e.message||'That didn’t get through. Try again.';$('yes').disabled=false;return}
        const here_=JSON.parse(JSON.stringify(got).replace(/"([a-z0-9]{20})"/g,(t,id)=>map[id]?`"${map[id]}"`:t)),x=Z.rounds.find(y=>y.id===r.id)||r;
        // Into an empty round, whole rounds come as they are. Into one that has been started, only the questions
        if(holds(x)||!main)return takeIn(x,[{name:here_.length===1?here_[0].name:'',q:here_.flatMap(p=>p.q)}]);
        step('adding rounds');const i=Z.rounds.indexOf(x),l=M.adopt(here_,Z.rounds.filter(y=>y!==x)).map(p=>{delete p.spot;delete p.of;return p});l[0]={...l[0],id:x.id,c:x.c,name:ownName(x)||l[0].name};Z.rounds.splice(i,1,...l);if(Z.order)inStep();changed();dlg.close();redraw();toast(l.length>1?`${l.length} rounds are added.`:'The round is added.');
      };
    });
  });
}

// ---- Pictures, sounds and clips
// A sound or a clip without what is written in it beside: where it was made, with what and by whom. In an MP4, MOV or M4A those parts stay as long as they were, empty, so that nothing else in the file moves. An MP3 has them at its two ends
async function bare(blob){
  const b=new Uint8Array(await blob.arrayBuffer()),v=new DataView(b.buffer),word=(i,n=4)=>String.fromCharCode(...b.subarray(i,i+n)),back=(...a)=>new Blob([b.subarray(...a)],{type:blob.type});
  if(word(0,3)==='ID3'||/^audio\/(mpeg|mp3)/.test(blob.type)){
    let i=0,end=b.length;while(word(i,3)==='ID3'&&i+10<end)i+=10+(b[i+6]<<21|b[i+7]<<14|b[i+8]<<7|b[i+9])+(b[i+5]&16?10:0);if(end-i>128&&word(end-128,3)==='TAG')end-=128;return i<end?back(i,end):blob;
  }
  const walk=(i,end)=>{
    while(i+8<=end){
      let n=v.getUint32(i),h=8;if(n===1&&i+16<=end){n=v.getUint32(i+8)*2**32+v.getUint32(i+12);h=16}else if(!n)n=end-i;if(n<h||i+n>end)return;const k=word(i+4);
      if(['udta','meta','uuid'].includes(k)){b.set([102,114,101,101],i+4);b.fill(0,i+h,i+n)}else if(['moov','trak','moof','traf'].includes(k))walk(i+h,i+n);i+=n;
    }
  };
  if(['ftyp','moov','mdat','wide','free','skip'].includes(word(4)))walk(0,b.length);return back();
}
async function upload(blob){
  if(!blob.type.startsWith('image/'))blob=await bare(blob);
  const go=()=>QuizLink.fetch(`${API}/api/media?code=${CODE}`,{method:'POST',headers:{...auth,'content-type':blob.type.split(';')[0]},body:blob});
  let r=await go(),o=await r.json();
  if(o.error==='full'){
    // Makes room by clearing files the quiz no longer uses
    const used=M.fileIds(Z);
    await fetch(`${API}/api/sweep?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify({used})});r=await go();o=await r.json();
  }
  if(!o.id)throw new Error({size:'That file is too big, even after shrinking. Choose a shorter piece.',full:o.why==='yours'?'All your quizzes together have used their room for pictures, sounds and clips. Take some out of this one, or delete a quiz you don’t need any more.':o.why==='all'?'There’s no room for more pictures, sounds and clips here just now. Everything that’s in your quizzes stays.':'This quiz is full. Remove some clips first.',type:'That kind of file can’t be used here.'}[o.error]||'That didn’t get through. Try again.');
  return o.id;
}
async function picture(file){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw new Error('That picture couldn’t be opened. Try a JPEG or PNG.')}
  const k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
  return upload(await new Promise(r=>c.toBlob(r,'image/jpeg',.86)));
}
const plain=n=>n.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').replace(/^\d{1,2}[\s.)-]+/,'').trim();
$('main').addEventListener('change',async e=>{
  if(e.target.id!=='manyf')return;const files=[...e.target.files],r=roundOf();if(!files.length||!r)return;
  step('adding pictures');const id=r.id,now=()=>Z.rounds.find(x=>x.id===id);let n=0,bad=0,why='';r.q=r.q.filter(noted);
  for(const f of files){$('manym')&&($('manym').textContent=`Adding ${++n} of ${files.length}…`);try{const id=await picture(f),r=now();if(!r)return;r.q.push({t:'',a:/^(img|dsc|image|photo|screenshot|pxl)?[\s_-]*\d*$/i.test(plain(f.name))?'':plain(f.name),n:'',m:{k:'pic',id}})}catch(x){bad++;why=x.message||''}}
  if(!now()?.kind&&now())now().kind='pic';changed();if(at===id)redraw();if(bad&&$('manym'))$('manym').textContent=`${bad} couldn’t be added. ${why}`;
});
// A picture dropped or pasted on a question goes straight in
const card_=e=>e.target.closest?.('.kx')?null:e.target.closest?.('[data-q]');
async function put(el,file){const p=el.dataset.q,aim=aimAt(p);status('Adding the picture…');try{const id=await picture(file),q=aim();if(!q)return;step('adding a picture');aim(true).m={k:'pic',id};changed();redraw()}catch(x){status(x.message,true)}}
// Finds the same question again after a wait, even if its round has been redrawn or left
function aimAt(p){if(p==='intro/pic')return()=>Z.intro;if(p.startsWith('note/'))return()=>(Z.order||[]).find(e=>e.id===p.slice(5));const id=at,r0=Z.rounds.find(r=>r.id===id),was=spot(p).g==='q'?r0.q[spot(p).i]:null;return add=>{const r=Z.rounds.find(r=>r.id===id);if(!r||!own(r))return null;const i=was?r.q.indexOf(was):-1,at_=i>=0?`q/${i}`:p;return add?need(r,at_):get(r,at_)}}
$('main').addEventListener('dragover',e=>{if(card_(e)&&[...e.dataTransfer.items].some(i=>i.kind==='file')){e.preventDefault();card_(e).classList.add('drop')}});
$('main').addEventListener('dragleave',e=>card_(e)?.classList.remove('drop'));
$('main').addEventListener('drop',e=>{const c=card_(e),f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}c?.classList.remove('drop')});
$('main').addEventListener('paste',e=>{if(e.target.closest?.('.kx'))return;const c=card_(e),f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();return put(c,f)}
  // Several lines pasted at once fill the options, or go to the list
  const t=e.clipboardData.getData('text/plain'),k=e.target.dataset?.k,L=t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(L.length<2||!c)return;
  if(k==='o'){e.preventDefault();const p=c.dataset.q,from=+e.target.dataset.i;step('pasting options');const q=need(roundOf(),p),o=M.choices(q),l=[...o.l];L.map(x=>x.replace(OPT,'$2')).forEach((x,i)=>{if(from+i<6)l[from+i]=x.slice(0,60)});M.choose(q,l,o.i);changed();recard(p,`[data-k=o][data-i="${Math.min(from+L.length,l.length)-1}"]`);look()}
  else if(k==='t'){const l=parse(t,roundOf().kind);if(l.length>1&&l.every(q=>q.t&&(q.a||M.choices(q)))){e.preventDefault();pasteList(roundOf(),t)}}});

// How a picture comes clear, or a sound is changed. m is changed in place
function effects(box,aim,p){
  const m=box&&aim()?.m;if(!m)return;if(!QZ.effects?.edit)return box.remove();const none={fx:undefined,rate:undefined,back:undefined};let was={...none,...copy(m)};
  try{QZ.effects.edit(box,m,()=>{step('changing an effect','fx',m,was);was={...none,...copy(m)};changed();if(roundOf())recard(p);side();look()})}catch{box.remove()}
}
let tab='pic';
function pickMedia(p,key,want){
  const aim=aimAt(p),q=aim(),had=q[key],tabs=key!=='m'?[['pic','Picture']]:[['pic','Picture'],['sound','Sound'],['video','My own video'],['film','Film clip from our list']];
  if(key!=='m')tab='pic';else if(had)tab=had.k;else tab=want||(roundOf()?.kind==='music'?'sound':roundOf()?.kind==='pic'?'pic':tab);
  let file=null,url='',busy=false;
  const done=(m,more)=>{const q=aim(true);if(!q)return dlg.close();if(m){q[key]=m;more?.(q)}else delete q[key];changed();dlg.close();withAnswer=key==='am';introMore=introMore||key==='pic';if(spot(p).g==='q')sel=spot(p);redraw()};
  const say=t=>{const s=dlg.querySelector('.say');if(s)s.textContent=t};
  const body=async()=>{
    URL.revokeObjectURL(url);file=null;
    dlg.innerHTML=`<h2>${({am:'Picture with the answer',pic:'Picture in the opening show'})[key]||'Picture or clip'}</h2>${tabs.length>1?`<div class="tabs">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div>`:''}${had&&tab===had.k&&key==='m'&&['pic','sound'].includes(tab)?'<div class="fxe"></div>':''}<div id="mb"></div><p class="say" role="status"></p><div class="row">${had?'<button id="mx" class="del">Remove what’s there</button>':''}<button data-close>${had?'Close':'Cancel'}</button></div>`;
    effects(dlg.querySelector('.fxe'),aim,p);if(had)$('mx').onclick=()=>{step('removing a picture or clip');done(null)};
    dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(busy)return;tab=b.dataset.tab;body()});
    if(tab==='film'){
      $('mb').innerHTML='<p>Getting the list…</p>';
      try{filmList||=(await(await fetch(`${API}/api/films?code=${CODE}`,{headers:auth})).json()).films}catch{$('mb').innerHTML='<p>The list didn’t load. Close this and try again.</p>';return}
      if(tab!=='film'||!$('mb'))return;
      $('mb').innerHTML=`<video id="fv" controls playsinline hidden></video><div class="films">${filmList.map((f,i)=>`<button data-film="${i}">${esc(f[1])} (${f[2]})<span>${esc(f[3])}</span></button>`).join('')}</div><div class="row"><button id="fok" class="solid" hidden>Use this clip</button></div>`;
      let f=null;
      $('mb').querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{f=filmList[+b.dataset.film];$('fv').hidden=$('fok').hidden=false;$('fv').src=QZ.src(CODE,{k:'film',id:f[0]});$('fv').play().catch(()=>{});$('fok').textContent=`Use ${f[1]}`;$('fv').scrollIntoView({block:'nearest'})});
      $('fok').onclick=()=>{step('adding a clip');done({k:'film',id:f[0],name:f[1]},q=>{if(p.startsWith('note/')||newKind(q))return;if(!q.t.trim()&&(p.startsWith('bonus')||!roundOf().ask))q.t='Name the film';if(!q.a.trim()&&!M.choices(q)){q.a=f[1];q.n=String(f[2])}})};
      return;
    }
    const kind=({pic:'image/*',sound:'audio/*,video/*',video:'video/*'})[tab];
    $('mb').innerHTML=`<input id="mf" type="file" accept="${kind}" hidden><button id="mc" class="solid">Choose a ${({pic:'picture',sound:'sound or music file',video:'video'})[tab]}</button><div id="mt"></div>`;
    $('mc').onclick=()=>$('mf').click();
    $('mf').onchange=async()=>{
      file=$('mf').files[0];if(!file)return;const k=tab;say('');
      if(k==='pic'){busy=true;say('Adding it…');try{const id=await picture(file);step('adding a picture');done({k:'pic',id})}catch(x){busy=false;say(x.message)}return}
      url=URL.createObjectURL(file);
      $('mt').innerHTML=`<${k==='sound'?'audio':'video'} id="mv" src="${url}" controls playsinline></${k==='sound'?'audio':'video'}><div class="two"><div class="f"><label for="ms">Start at (seconds)</label><input id="ms" type="number" min="0" step="0.5" value="0"></div><div class="f"><label for="ml">Length (seconds)</label><input id="ml" type="number" min="1" max="90" step="1" value="20"></div></div><div class="row"><button id="mh">Start from where it’s playing</button><button id="mp">Play the piece</button><button id="mk" class="solid">Use this piece</button></div>`;
      const v=$('mv'),num=i=>Math.max(0,+$(i).value||0);let end;
      v.onloadedmetadata=()=>{if(isFinite(v.duration)&&v.duration<20)$('ml').value=Math.max(1,Math.ceil(v.duration))};
      v.onerror=()=>say(k==='sound'?'This browser can’t play that file. Try an MP3 or M4A.':'This browser can’t play that video. Try an MP4.');
      $('mh').onclick=()=>{$('ms').value=Math.round(v.currentTime*2)/2};
      $('mp').onclick=()=>{clearTimeout(end);v.currentTime=num('ms');v.play();end=setTimeout(()=>v.pause(),num('ml')*1000)};
      $('mk').onclick=async()=>{
        if(busy)return;busy=true;v.pause();const from=num('ms'),len=Math.min(90,Math.max(1,num('ml')));$('mk').disabled=true;say('Cutting out the piece…');
        try{
          let m;
          try{
            if(!window.QuizCut)await new Promise((y,n)=>{const s=document.createElement('script');s.src='v/70304bbd79/cut.js?v=70304bbd79';s.onload=y;s.onerror=n;document.head.append(s)});
            const blob=await QuizCut(file,k,from,len,p=>say(`Cutting out the piece: ${Math.round(p*100)}%`));say('Adding it…');m={k,id:await upload(blob)};
          }catch(x){
            // A browser that can't cut it: the whole file goes in, and only the piece is played
            if(x.message&&/^(That|This)/.test(x.message))throw x;
            if(!/^(audio\/|video\/(mp4|webm|quicktime))/.test(file.type)||file.size>38e6)throw new Error('This browser can’t shorten that file, and it’s too big to add whole. Try Chrome on a computer, or a smaller file.');
            say('Adding it…');m={k,id:await upload(file),from,len};
          }
          m.name=plain(file.name).slice(0,60);m.secs=Math.round(isFinite(v.duration)?Math.max(1,Math.min(len,v.duration-from)):len);step(k==='sound'?'adding a sound':'adding a clip');done(m);
        }catch(x){busy=false;if($('mk'))$('mk').disabled=false;say(x.message||'That didn’t work. Try again.')}
      };
    };
  };
  dialog('');body();
}
async function saveCopy(){
  const say=t=>{if($('copym'))$('copym').textContent=t};
  try{
    const ids=M.fileIds({...Z,rounds:Z.rounds.filter(own)}),files={};let n=0;
    for(const id of ids){say(`Getting ${++n} of ${ids.length}…`);const r=await fetch(QZ.src(CODE,{id}));if(!r.ok)continue;const b=await r.blob();files[id]=await new Promise(y=>{const f=new FileReader();f.onload=()=>y(f.result);f.readAsDataURL(b)})}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'quiz-maker',quiz:{...Z,when:undefined,rounds:Z.rounds.filter(own).map(r=>({...r,by:undefined,was:undefined}))},files})],{type:'application/json'}));a.download=(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')+'.json';a.click();say('Saved to your downloads');
  }catch{say('That didn’t get through. Try again.')}
}

$('title').value=Z.title;$('title').oninput=()=>{step('','title');Z.title=$('title').value;if($('f-title'))$('f-title').value=Z.title;titled=true;changed();side();look()};
try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:CODE,key:KEY,title:Z.title,...(main?{}:{n:person(role)})},...l.filter(q=>q.code!==CODE||q.key!==KEY)]))}catch{}
document.title=`Edit: ${Z.title}`;$('run').href=main?`run.html#${CODE}-${KEY}`:`./#${CODE}`;if(!main){$('run').textContent=$('run2').textContent='Join the quiz';$('all').textContent='Done';$('title').readOnly=true}$('run').onclick=async e=>{if($('saved').textContent!=='Saved'){e.preventDefault();clearTimeout(timer);await push();location.href=$('run').href}};
for(const t of Object.values(THEMES))if(t.font){const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${t.font}&text=${encodeURIComponent(t.n)}&display=swap`;document.head.append(l)}
$('lock').hidden=true;$('bar').hidden=$('app').hidden=false;
$('pv').firstElementChild.src=`./?preview=${CODE}/edit`;
new ResizeObserver(()=>fitPv()).observe($('pv'));
// On a phone the main quizmaster starts at the list, and someone with a round to write starts in it
view(small()&&!main&&!asked.has('at')&&!asked.has('new')&&mineOnly().length!==1?'list':'page');
// first: the page the person came in on, with no list behind it to go back to
if(document.body.dataset.view==='page'&&at!==FRONT&&!history.state?.page)history.replaceState({...history.state,page:1,first:1},'');
// Changes that never reached the service from this device last time
let saved_=null;try{saved_=JSON.parse(localStorage.getItem(DRAFT))}catch{}
if(saved_?.z?.rounds&&saved_.base?.rounds){Z=merge(saved_.base,saved_.z,Z);titled=!!saved_.titled;$('title').value=Z.title}
draw();status('Saved');if(asked.has('new'))history.replaceState(history.state,'',location.pathname+location.hash);if(at==='share')anyway.look();
if(saved_&&!same(Z,base)){changed();toast('Changes from last time are back.');$('toast').lastElementChild.hidden=true}else unkeep();
if(asked.get('go')==='cams')$('mayb')?.scrollIntoView({block:'center'});else if(asked.get('go'))go(asked.get('go'));
// A new quiz opens ready for its first question to be typed
else if(asked.has('new')&&!small()&&roundOf()?.kind)go('q/0');
})();
