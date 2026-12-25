// The editor: the quiz's settings, rounds and questions, saved as they're changed
(async()=>{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,media,each,filled,art,ART_NAMES}=QZ,{plan,partName,name}=QZ.order,M=QZ.make;
const [,CODE,KEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t},auth={authorization:'Bearer '+KEY};
if(!CODE)return location.replace('quizmasters.html');
// Quizmasters sign in first
if(!localStorage.getItem('quiz-who'))return location.replace(`quizmasters.html?to=edit#${CODE}-${KEY}`);
let gone=[],Z,rev,role='main',people=[],base;
const copy=o=>JSON.parse(JSON.stringify(o)),same=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return a==null&&b==null;return[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k],b[k]))};
// A stored quiz with every setting filled in
function whole(q){const d=QZ.blank(q.title||'Quiz',q.theme||'party'),z={...d,...q};for(const k of ['intro','interval','prank','win'])z[k]={...d[k],...q[k]};z.rounds=(q.rounds||[]).map(r=>({...QZ.blankR(0),...r}));return z}
// Puts what changed here since `was` on top of what the service has now
function merge(was,here,now){
  // Takes changes from both sides, down to a single box. Where the same box changed twice, this page's stays
  const mix=(w,h,n)=>{
    if(same(h,n))return h;if(same(h,w))return into(h,n);
    const a=Array.isArray(h),ok=h&&n&&w&&[h,n,w].every(x=>typeof x==='object'&&Array.isArray(x)===a)&&(!a||(h.length===n.length&&h.length===w.length&&h.every(x=>x&&typeof x==='object')));
    if(!ok)return h;for(const k of new Set([...Object.keys(h),...Object.keys(n)]))h[k]=mix(w[k],h[k],n[k]);return h;
  },into=(h,n)=>{if(!h||!n||typeof h!=='object'||typeof n!=='object'||Array.isArray(h)||Array.isArray(n))return n;for(const k of Object.keys(h))if(!(k in n))delete h[k];return Object.assign(h,n)};
  const out={...now},W=new Map(was.rounds.map(r=>[r.id,r])),H=new Map(here.rounds.map(r=>[r.id,r])),N=new Map(now.rounds.map(r=>[r.id,r])),ids=z=>z.rounds.map(r=>r.id);
  for(const k of Object.keys(here))if(k!=='rounds')out[k]=mix(was[k],here[k],now[k]);
  const best=id=>{const h=H.get(id),n=N.get(id),w=W.get(id);if(!h)return w?null:n;if(!n)return w&&same(h,w)?null:h;if(n.hid)return same(h,n)?h:n;return h.hid?n:mix(w||h,h,n)};
  const list=same(ids(here),ids(was))?[...ids(now),...ids(here).filter(i=>!N.has(i))]:[...ids(here),...ids(now).filter(i=>!H.has(i))];
  out.rounds=list.map(best).filter(Boolean);return out;
}
try{
  const r=await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth});
  if(r.status===403)return stop('This link doesn’t open a quiz any more. <a href="quizmasters.html">Go to your quizzes</a>');
  const o=await r.json();rev=o.rev;
  role=o.role||'main';people=o.masters||[];gone=o.out||[];Z=whole(o.quiz);base=copy(Z);
}catch{return stop('That didn’t get through. Check your connection and reload the page.')}
const main=role==='main',own=r=>(r.by||'main')===role,person=id=>!id||id==='main'?(main?'You':Z.me||'The main quizmaster'):people.find(p=>p.id===id)?.n||'Someone else';
const asked=new URLSearchParams(location.search),small=()=>matchMedia('(max-width:760px),(max-height:480px)').matches,mineOnly=()=>Z.rounds.filter(own);
let at=main?'look':mineOnly()[0]?.id||'none',back=[],ahead=[],sel=null,withAnswer=false,showSet=false,filmList=null,openMore='',moving=false;
if((main&&['look','people'].includes(asked.get('at')))||asked.get('at')==='print'||Z.rounds.some(r=>r.id===asked.get('at')))at=asked.get('at');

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
    else if(o.rev){rev=o.rev;titled=false;settle(sent,o.quiz);if(n===edits){status('Saved');unkeep()}}
    else throw 0;
  }catch{status(kept?`${navigator.onLine===false?'No connection':'Not sent yet'}. Your changes are safe on this device.`:'Not saved. Trying again…',true);clearTimeout(timer);timer=setTimeout(push,4000)}
  saving=false;if(again)push();
}
addEventListener('online',()=>{if($('saved').className==='bad'&&!stuck){clearTimeout(timer);push()}});
// Takes in what others have changed, and keeps what's been typed here
function settle(was,quiz){
  const now=whole(quiz),before=copy(roundOf()||null),look=Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]);
  Z=merge(was,Z,now);base=copy(now);
  const after=roundOf();
  if(!same(before,after||null))redraw();
  else if(!same(look,Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]))){side();todo();if(at==='people'&&!$('main').contains(document.activeElement))redraw()}
}
let out=gone;
async function fetchNew(quiet){const at=rev,o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth})).json();if(!o.quiz)throw 0;if(quiet&&(rev!==at||saving||moving||$('saved').textContent!=='Saved'))return;rev=o.rev;out=o.out||[];people=o.masters||[];settle(base,o.quiz)}
const fresh=()=>{if(!document.hidden&&!stuck&&!saving&&!moving&&!dlg.open&&$('saved').textContent==='Saved')fetchNew(true).catch(()=>{})};
setInterval(fresh,15000);document.addEventListener('visibilitychange',fresh);
addEventListener('beforeunload',e=>{if($('saved').textContent!=='Saved'&&$('saved').textContent)e.preventDefault()});
// Each change can be undone: one step for each box typed in, and for each thing taken out, moved or added
let typing='';
const shot=()=>JSON.stringify([Z,at,sel]);
function step(what='',k=''){if(!$('toast').hidden)toast('');if(k&&typing===k)return;typing=k;back.push([shot(),what]);ahead=[];if(back.length>60)back.shift();undoing()}
function undoing(){for(const [i,l,w] of [['undo',back,'Undo'],['redo',ahead,'Redo']]){$(i).hidden=!l.length;$(i).textContent=w;const t=l.at(-1)?.[1];$(i).title=t?`${w} ${t}`:w}}
function restore(from,to){
  const b=from.pop();if(!b)return;typing='';to.push([shot(),b[1]]);const [z,a,s]=JSON.parse(b[0]),now=new Map(Z.rounds.map(r=>[r.id,r]));
  z.rounds=z.rounds.map(r=>{const n=now.get(r.id);return n&&(!own(n)||r.hid)?n:r});Z=z;at=a;undoing();toast('');$('title').value=Z.title;sel=null;draw();changed();
  if(small())view('page');if(s&&roundOf()){sel=s;const q=$('main').querySelector(`[data-q="${path(s)}"]`);q?.scrollIntoView({block:'center'});look()}
}
$('undo').onclick=()=>restore(back,ahead);$('redo').onclick=()=>restore(ahead,back);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.target.closest('input:not([type=radio],[type=checkbox]),textarea,select')||dlg.open)return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}else if(k==='y'){e.preventDefault();$('redo').click()}});
let toasting;
function toast(t){clearTimeout(toasting);$('toast').hidden=!t;$('toast').firstElementChild.textContent=t;if(t)toasting=setTimeout(()=>{$('toast').hidden=true},7000)}
$('toast').lastElementChild.onclick=()=>$('undo').click();

// ---- The questions of a round. One empty question always waits at the end, and is added to the round once something is put in it
const path=s=>`${s.g}/${s.i}`,has=q=>filled(q)||!!q?.mc?.l.some(x=>x.trim()&&!/^(true|false)$/i.test(x.trim())),written=r=>r.q.filter(has);
const waiting=r=>r.kind==='tf'?{...QZ.blankQ(),mc:{l:['True','False'],i:-1}}:r.kind==='mc'?{...QZ.blankQ(),mc:{l:['','','',''],i:-1}}:QZ.blankQ();
const last=r=>r.q.reduce((n,q,i)=>has(q)?i+1:n,0),num=(r,i)=>r.q.slice(0,i).filter(has).length+1;
const spot=p=>{const [g,i]=p.split('/');return{g,i:+i}};
function get(r,p){const {g,i}=spot(p);if(g==='bonus')return r.bonus;const q=r[g][i];return g==='q'&&(!q||(!has(q)&&!q.mc&&i>=last(r)))?waiting(r):q}
// The same, put in the round if it isn't there yet
function need(r,p){const {g,i}=spot(p);if(g!=='q')return get(r,p);const q=get(r,p);if(r.q[i]!==q){if(i>=r.q.length){i>r.q.length&&r.q.push(...Array.from({length:i-r.q.length},QZ.blankQ));r.q.push(q)}else r.q[i]=q}return q}

// ---- Preview
const ch=new BroadcastChannel(`quiz-maker-${CODE}/edit`);let frame=null,clipAt=0,onPhone=false;
const slim=m=>m?{k:m.k,id:m.id,from:m.from,len:m.len}:undefined,isClip=m=>m&&m.k!=='pic';
ch.onmessage=e=>{if(e.data.hello&&frame)ch.postMessage({frame})};
function see(f){frame={v:1,title:Z.title,theme:Z.theme,...f};ch.postMessage({frame})}
const roundOf=()=>Z.rounds.find(r=>r.id===at);
function look(){
  const r=roundOf(),T=theme(Z.theme);let bar='',say='';
  if(r){
    const i=Z.rounds.indexOf(r),c=T.pal[(r.c|0)%10],top=`${i+1}. ${r.name||'Round '+(i+1)}`,q=sel&&own(r)?get(r,path(sel)):null,l=written(r).filter(filled);
    const title=()=>see({k:'title',c,p:`Round ${i+1}`,h:r.name||`Round ${i+1}`,art:r.art});
    if(q&&sel.g==='q'&&!each(r)){
      const n=num(r,sel.i),list=withAnswer!=='read'&&filled(q);
      if(list){see({k:'list',c,top:`${top}: answers`,items:l.map(q=>({t:q.t,a:q.a,o:q.o}))});say=`You read question ${n} out. Players see it here when you go through the answers.`}
      else{title();say='While you read the questions out, players see the name of the round.'}
      if(l.length)bar=`<button data-b="read" aria-pressed="${!list}">While you read</button><button data-b="q" aria-pressed="${list}" ${filled(q)?'':'disabled'}>With the answers</button><button data-b="own">Give each question its own screen</button>`;
    }else if(q){
      const b=sel.g==='bonus',on=withAnswer===true,m=on&&q.am?q.am:media(q),any=filled(q);
      if(!any&&!b){title();say=`${sel.g==='eg'?'The example':`Question ${num(r,sel.i)}`} appears here as you write it.`}
      else see({k:'q',c:b?[T.cur[0],'#ffffff']:c,top:b?`Bonus question ${i+1}`:top,i:sel.g==='q'?num(r,sel.i)-1:sel.i,eg:b?'Bonus question':sel.g==='eg'?'Example':undefined,t:q.t||(b?'What is it?':r.ask||''),o:q.o,m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?{a:q.a,...(q.n?{n:q.n}:{})}:undefined,...(isClip(m)?{clip:{m:slim(m),play:clipAt}}:{})});
      if(any||b)bar=`<button data-b="q" aria-pressed="${!on}">Question</button><button data-b="a" aria-pressed="${on}">With the answer</button>${isClip(m)?`<button data-b="play">${clipAt?'Stop':'Play'}</button>`:''}`;
    }else title();
    if(q&&sel.g==='q'&&r.q.some(has))bar+=`<span class="nx"><button data-b="prev" ${sel.i?'':'disabled'}>Previous</button><button data-b="next" ${sel.i<last(r)?'':'disabled'}>Next</button></span>`;
  }else if(at==='intro'||at==='extras'){
    const R=QZ.ready(Z).rounds,cfg={...Z.intro,rounds:(R.length?R:Z.rounds).map((r,i)=>({n:r.name||`Round ${i+1}`,c:T.pal[(r.c|0)%10],a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length};
    if(showing==='intro')see({k:'intro',at:showAt,cfg});
    else if(showing==='win')see({k:'win',at:showAt,win:[['The Winners'],['Runners-up'],['Third Place']],cfg});
    else if(showing==='hal')see({k:'hal',at:showAt,name:Z.prank.name,want:Z.prank.want});
    else if(showing==='late'||at==='extras')see({k:'interval',title:Z.interval.title,pic:Z.interval.pic,end:showing==='late'?showAt:Date.now()+Z.interval.mins*60000,lines:heckles()});
    else see({k:'hold',when:Z.when||undefined});
    bar=at==='intro'?`<button data-b="intro">${showing==='intro'?'Stop':'Play the opening show'}</button>`:`<button data-b="late">${showing==='late'?'Back to the countdown':'Show the heckles'}</button><button data-b="hal">${showing==='hal'?'Stop':'Play the pretend restart'}</button><button data-b="win">${showing==='win'?'Stop':'Play the winners’ show'}</button>`;
  }else{see({k:'hold',when:Z.when||undefined});say='The holding page, while everyone arrives.'}
  $('pvsay').textContent=say;$('pvbar').innerHTML=bar+`<button data-b="phone" aria-pressed="${onPhone}">On a phone</button>`;
  $('pv').classList.toggle('phone',onPhone);fitPv();
}
const fitPv=()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/(onPhone?390:1280)})`};
let showing='',showAt=0;
$('pvbar').onclick=e=>{
  const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;
  if(b==='q'||b==='a'||b==='read'){withAnswer=b==='read'?'read':b==='a';clipAt=0}else if(b==='play')clipAt=clipAt?0:Date.now();else if(b==='phone')onPhone=!onPhone;else if(b==='own'){step('changing how you ask it');roundOf().show='each';withAnswer=false;changed();redraw()}
  else if(b==='prev'||b==='next'){sel={g:'q',i:sel.i+(b==='next'?1:-1)};clipAt=0;mark();$('main').querySelector(`[data-q="${path(sel)}"]`)?.scrollIntoView({block:'center'})}
  else{showing=showing===b?'':b;showAt=Date.now()}look();$('pvbar').querySelector(`[data-b="${b}"]:not(:disabled)`)?.focus();
};
const heckles=()=>(Z.interval.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',`${Z.interval.mins} minutes`).replaceAll('{time}',`${Z.interval.mins} minutes`));

// ---- Side list
const SETS=[['look','Name, date and look'],['how','How it runs'],['people','Quizmasters'],['intro','Opening show'],['extras','Interval and extras'],['print','Printing'],['file','Copies and deleting']];
const howMany=(n,b)=>`${n||'No'} ${n===1?'question':'questions'}${b?' and a bonus question':''}`;
function side(){
  if(moving)return;const T=theme(Z.theme);$('sidet').textContent=Z.title||'Untitled quiz';
  $('sets').innerHTML=SETS.filter(([k])=>main||k==='print').map(([k,n])=>`<button data-at="${k}" ${at===k?'aria-current="true"':''}>${n}</button>`).join('');
  $('rounds').innerHTML=Z.rounds.map((r,i)=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(has).length;return `<li ${main?'data-sort':''}><button data-at="${r.id}" ${at===r.id?'aria-current="true"':''}><i ${main?`data-grip title="Drag to move this round"`:''} style="--c:${c[0]};--t:${c[1]}">${i+1}</i><span>${esc(r.name||(own(r)?'Untitled round':`${person(r.by)}’s round`))}<small>${people.length?`${esc(person(r.by))}: ${howMany(n,filled(r.bonus)).replace(/^N/,'n')}`:howMany(n,filled(r.bonus))}</small></span></button></li>`}).join('');
  const m=M.length(Z);$('long').textContent=m?`The quiz takes about ${M.spell(m)}.`:'';
}

// ---- Gentle checks. What's missing comes first, then things worth a look, which can be waved away
const plainText=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const fineList=()=>{try{return JSON.parse(localStorage.getItem('quiz-fine'))||[]}catch{return[]}};
const isFine=id=>fineList().includes(id),setFine=id=>{try{localStorage.setItem('quiz-fine',JSON.stringify([id,...fineList()].slice(0,300)))}catch{}};
const middle=l=>{l=[...l].sort((a,b)=>a-b);return l[l.length>>1]||0};
// What to say about one question, if anything
function remark(r,p){
  const q=get(r,p);if(!q||!has(q))return null;const t=plainText(q.t),a=plainText(q.a),m=media(q),c=M.choices(q);
  if(c&&!q.o){
    const l=c.l.map(x=>x.trim().toLowerCase()).filter(Boolean);
    if(new Set(l).size<l.length)return{miss:1,t:'Two of the options are the same.'};if(l.length<2)return{miss:1,t:'Add at least two options.'};return{miss:1,t:isTF(c.l)?'Choose true or false.':'Choose the right answer: tap its letter.'};
  }
  if(c&&c.i<0)return{miss:1,t:'The answer isn’t one of the options. Tap the letter of the right one.'};
  if(!q.a.trim())return{miss:1,t:p[0]==='b'?'The bonus question has no answer.':'No answer yet.'};
  if(!q.t.trim()&&!m)return{miss:1,t:'There’s an answer but no question.'};
  const soft=[];
  if(t||m){const all=mineOnly().flatMap(x=>[...x.q,x.bonus].filter(Boolean).map(y=>[x,y])),twin=all.slice(0,Math.max(0,all.findIndex(([,y])=>y===q))).find(([,y])=>(t?plainText(y.t)===t&&(media(y)?.id||'')===(m?.id||''):!y.t.trim()&&media(y)?.id===m.id));if(twin)soft.push([`The same question is ${twin[0]===r?'in this round twice':`also in ${twin[0].name||`round ${Z.rounds.indexOf(twin[0])+1}`}`}.`,'twin'])}
  if(a.length>3&&!/^(true|false)$/.test(a)&&!/\bor\b/.test(t)&&` ${t} `.includes(` ${a} `))soft.push(['The answer is in the question.','given']);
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
  const g=[],soft=[];
  Z.rounds.forEach((r,i)=>{
    const n=r.name||`Round ${i+1}`,l=r.q.filter(filled);
    if(!own(r)){if(main&&!l.length)g.push({t:`${n}: ${person(r.by)} hasn’t written any questions yet.`,at:r.id});return}
    if(!written(r).length&&!filled(r.bonus)){g.push({t:`${n}: no questions yet, so it’s left out for now.`,at:r.id});return}
    const all=[...r.q.map((q,k)=>[`q/${k}`,`question ${num(r,k)}`]),...r.eg.map((q,k)=>[`eg/${k}`,'example']),...(r.bonus?[['bonus/0','bonus question']]:[])];
    for(const [p,w] of all){const m=remark(r,p);if(m)(m.miss?g:soft).push({t:`${n}, ${w}: ${m.t[0].toLowerCase()+m.t.slice(1)}`,at:r.id,q:p})}
    const o=overall(r);if(o&&!isFine(o.id))soft.push({t:`${n}: ${o.t[0].toLowerCase()+o.t.slice(1)}`,at:r.id});
  });
  return[g,soft];
}
function todo(){
  const [g,soft]=gaps(),list=(h,l)=>l.length?`<b>${h}</b>${l.slice(0,6).map(x=>`<button data-at="${x.at}" ${x.q?`data-go="${x.q}"`:''}>${esc(x.t)}</button>`).join('')}${l.length>6?`<span>And ${l.length-6} more.</span>`:''}`:'';
  $('todo').innerHTML=list('Still to finish',g)+list('Worth a look',soft)+(!g.length&&!soft.length&&Z.rounds.some(r=>r.q.some(filled))?`<b class="ok">${main?'Everything’s ready':mineOnly().length>1?'Your rounds are ready':'Your round is ready'}</b>${main?'':`<p>Nothing more to do${+Z.when>Date.now()?` until ${esc(M.when(Z.when))}`:' until the quiz'}. Then open your invitation again and press Join the quiz.</p>`}`:'');
  const ready=!g.length&&(main||!Z.when||Z.when-Date.now()<4*36e5);for(const i of ['run','run2'])$(i).className=ready?'solid':'';
}
// Puts the remarks under the questions, leaving out what's missing from the one being written
function remarks(){
  const r=roundOf();if(!r||!own(r)||!$('qs'))return;
  const html=(m,k)=>m?`${esc(m.t)}${m.mix?`<button data-mix>Mix them up</button>`:''}${m.id?`<button data-fine="${esc(m.id)}">That’s fine</button>`:''}`:'';
  $('main').querySelectorAll('[data-q]').forEach(el=>{const p=el.dataset.q,m=remark(r,p),n=el.querySelector('.note'),h=m&&!(m.miss&&el.contains(document.activeElement))?html(m):'';if(n.dataset.h!==h){n.dataset.h=h;n.innerHTML=h}});
  const o=overall(r);$('whole').innerHTML=o&&!isFine(o.id)?html(o):'';
}
let soonNote;const noteSoon=()=>{clearTimeout(soonNote);soonNote=setTimeout(remarks,900)};

// ---- Going from page to page. On a phone the list and the page take turns, and Back goes between them
const view=v=>{document.body.dataset.view=v};
$('side').onclick=e=>{const b=e.target.closest('[data-at]');if(b){open(b.dataset.at);if(b.dataset.go)go(b.dataset.go)}};
function go(p){const q=$('main').querySelector(`[data-q="${p}"]`);if(!q)return;q.scrollIntoView({block:'center'});const l=[...q.querySelectorAll('[data-k=t],[data-k=o]:not([type=hidden]),[data-k=a]')];(l.find(x=>!x.value.trim())||l[0])?.focus({preventScroll:true})}
function open(k){
  toast('');typing='';showSet=false;openMore='';at=k;sel=null;withAnswer=false;clipAt=0;showing='';draw();$('main').scrollTop=0;
  if(small()){if(document.body.dataset.view!=='page'){view('page');history.pushState({page:1},'')}scrollTo(0,0);fitSheet()}
}
$('all').onclick=()=>{if(history.state?.page&&!history.state.first)history.back();else{history.replaceState({},'');view('list');scrollTo(0,0)}};
$('see').onclick=()=>{document.body.classList.add('peek');history.pushState({page:document.body.dataset.view==='page'?1:0,peek:1},'');fitPv();$('unsee').focus()};
$('unsee').onclick=()=>{if(history.state?.peek)history.back();else unpeek()};
function unpeek(){document.body.classList.remove('peek');if(clipAt){clipAt=0;look()}if(sel)$('main').querySelector(`[data-q="${path(sel)}"]`)?.scrollIntoView({block:'center'})}
addEventListener('popstate',()=>{if(document.body.classList.contains('peek'))unpeek();if(!history.state?.page&&small()){view('list');scrollTo(0,0)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('peek')&&!dlg.open)$('unsee').click()});
$('codes2').onclick=()=>$('codes').click();$('run2').onclick=()=>$('run').click();
$('addr').onclick=async()=>{
  if(!main){const r=QZ.blankR(Z.rounds.length);r.q=[];try{await flush();await ask({op:'more',r});status('Saved');open(r.id)}catch{status('That didn’t get through. Try again.',true)}return}
  step('adding a round');const r=QZ.blankR(Z.rounds.length);r.q=[];Z.rounds.push(r);changed();open(r.id)};

// ---- Kinds of round to start from. Each sets how the round is asked and what its boxes say
const KINDS=[
  ['read','Questions read out','You read, players write or type',14,{show:'theme'},['Which planet is closest to the Sun?','Mercury'],'Keep them short enough to say in one breath. Mix easy ones with one or two that start an argument.'],
  ['screen','One question at a time','Each on a screen of its own',12,{show:'each'},['How many sides does a hexagon have?','Six'],'Good for all ages, as everyone can read along. Fifteen words or fewer is easiest to read from the sofa.'],
  ['pic','Picture round','A picture for each question',18,{show:'each',ask:'What is this?'},[17,'A tree'],'Use one clear thing in each picture. Everyday objects seen very close up suit every age.','Picture round'],
  ['music','Music round','Play a few seconds of each',10,{show:'each',ask:'Name this song'},[10,'The name of the song, with who sings it in the note'],'Start at the bit people know, or just before it. Ten to twenty seconds is plenty.','Music round'],
  ['mc','Multiple choice','Players choose from a few options',8,{show:'each'},['What is the capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']],'Make the wrong ones believable, and let one of them be funny.','Multiple choice'],
  ['tf','True or false','Quick, and anyone can win it',15,{show:'each'},['The Moon is bigger than the Earth.','False',['True','False']],'The best ones sound wrong but are true. Say why in the note.','True or false'],
  ['quote','Who said it?','Famous people, or people in the family',3,{show:'each'},['“To be, or not to be”','Hamlet'],'Leave out the ones everybody gets wrong. Something said at your own table works very well.','Who said it?'],
  ['link','Connections','What do these have in common?',5,{show:'each'},['What do a comb, a saw and a zip have in common?','They all have teeth'],'Three things are enough. Check there isn’t a second link that also fits.','Connections']
];
const kindOf=r=>KINDS.find(k=>k[0]===r.kind);
const HINT={quote:['The words they said, in quotation marks','Who said it'],link:['The things that go together','What links them'],tf:['Something that is true, or isn’t','Answer'],pic:['Question, if it isn’t the one at the top','Answer'],music:['Question, if it isn’t the one at the top','Answer']};
const starter=r=>`<div class="sec first"><h2>What kind of round is it?</h2><p class="hint">This only sets things up. You can mix in anything you like, and change it later.</p><div class="kinds">${KINDS.map(k=>`<button data-kind="${k[0]}">${art(k[3])}<span><b>${k[1]}</b><small>${k[2]}</small></span></button>`).join('')}</div><div class="row"><button id="paste">Paste in a list instead</button></div></div>`;
const example=r=>{const k=kindOf(r);if(!k||written(r).length>2)return'';const [q,a,o]=k[5];return `<div class="good"><b>A good one looks like this</b><p class="gq">${typeof q==='number'?`<i>${art(q)}</i>`:''}${typeof q==='number'?esc(k[4].ask):esc(q)}</p>${o?`<p class="go">${o.map((x,i)=>`<span class="${x===a?'yes':''}">${M.LET[i]}. ${esc(x)}</span>`).join('')}</p>`:`<p class="ga">${esc(a)}</p>`}<p>${esc(k[6])}</p>${written(r).length?'':'<button data-kind="">Choose another kind of round</button>'}</div>`};
function setKind(r,k){
  step('choosing a kind of round');const was=kindOf(r);r.q=r.q.filter(has);
  if(!k){if(was&&r.name===was[7])r.name='';delete r.kind;r.kind='';r.ask='';r.show='theme';changed();return redraw()}
  const K=KINDS.find(x=>x[0]===k);if(!r.name||(was&&r.name===was[7]))r.name=K[7]||'';r.kind=k;r.art=K[3];Object.assign(r,{ask:''},K[4]);changed();redraw();
  if(k!=='pic'&&k!=='music')$('qs').querySelector('textarea')?.focus({preventScroll:small()});
}

// ---- Pages
const F=(label,path,o={})=>`<div class="f"><label for="f-${path}">${label}</label>${o.area?`<textarea id="f-${path}" data-f="${path}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(o.v)}</textarea>`:`<input id="f-${path}" data-f="${path}" value="${esc(o.v)}" maxlength="${o.max||80}" autocomplete="off" placeholder="${esc(o.ph||'')}" ${o.type?`type="${o.type}" min="${o.min}" max="${o.top}"`:''}>`}${o.hint?`<small>${o.hint}</small>`:''}</div>`;
const tick=(path,on,b,s)=>`<label class="tick"><input type="checkbox" data-f="${path}" ${on?'checked':''}><span><b>${b}</b><span>${s||''}</span></span></label>`;
const radio=(path,v,l)=>`<div class="pick">${l.map(([k,b,s])=>`<label><input type="radio" name="${path}" data-f="${path}" value="${k}" ${String(v)===String(k)?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>`;
function order(){
  const z=QZ.ready(Z);if(!z.rounds.length)return'<p class="hint">Add some questions to see the running order.</p>';
  const P=plan(z);return `<p class="hint">It takes about ${M.spell(M.length(Z))}, give or take the talking.</p><table>${[...new Set(P.map(g=>g.part))].map(n=>`<tr><td><b>${partName(z,P,n)}</b></td><td>${P.filter(g=>g.part===n).map(g=>esc(name(z,g))).join(', then ')}</td></tr>`).join('')}</table>`;
}
const two=n=>String(n).padStart(2,'0'),dateBox=ms=>{const d=new Date(ms);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`},timeBox=ms=>{const d=new Date(ms);return`${two(d.getHours())}:${two(d.getMinutes())}`};
const zone=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g,' ')}catch{return''}};
const startSays=()=>!Z.when?'Leave it empty if you haven’t decided. Players see a countdown to it on the holding page.':Z.when<Date.now()-36e5?`${M.when(Z.when)} has already gone. Choose a new day, or clear it.`:`${M.when(Z.when)}${zone()?`, ${zone()} time`:''}. ${M.away(Z.when)}. Players see a countdown to it on the holding page.`;
const firstEmpty=()=>mineOnly().find(r=>!written(r).length)||mineOnly()[0];
let sheet='teams';
const sheetHTML=()=>sheet==='teams'?M.teamSheet(Z):M.ownSheet(Z,own,CODE);
const PAGES={
  look:()=>{const n=firstEmpty();return `<h1>Name, date and look</h1>${F('Name of the quiz','title',{v:Z.title,max:60})}<fieldset class="f"><legend>When it starts</legend><div class="row when"><input type="date" id="wd" aria-label="Day" value="${Z.when?dateBox(Z.when):''}"><input type="time" id="wt" aria-label="Time" value="${Z.when?timeBox(Z.when):''}"><button id="wx" ${Z.when?'':'hidden'}>Clear</button></div><small id="ws" role="status">${esc(startSays())}</small></fieldset><fieldset><legend>Look</legend><div class="looks">${Object.entries(THEMES).map(([k,t])=>`<button data-theme-k="${k}" aria-pressed="${Z.theme===k}" style="--a:${t.join[0]};--d:${t.join[1]}"><em style='font-family:${t.fam};font-size:${27*t.fs}px'>${t.n}</em><span>${t.pal.map(p=>`<i style="--c:${p[0]}"></i>`).join('')}</span></button>`).join('')}</div><p class="hint" style="margin-top:10px">It sets the lettering and colours on every screen, the holding page and the opening show.</p></fieldset>${n?`<div class="row"><button class="solid" data-to="${n.id}">${written(n).length?'Go to your rounds':`Write round ${Z.rounds.indexOf(n)+1}`}</button><button data-to="people">Invite a quizmaster</button></div>`:''}`},
  how:()=>`<h1>How it runs</h1><fieldset><legend>How teams answer</legend>${radio('answers',Z.answers,[['paper','On paper','You type in the points after marking.'],['phones','On their phones','Teams type or tap their answers. Matching ones are ticked for you, and you check the rest.']])}</fieldset>${tick('cams',Z.cams,'See and hear each other on the quiz page','Everyone can join a call with cameras and talking, so you don’t need Zoom. You can mute the players. Each person chooses whether to turn on their camera and microphone.')}<p class="hint" id="vid" role="status">Checking the call…</p><fieldset><legend>When you go through the answers</legend>${radio('after',Z.after,[[1,'After every round',''],[2,'After every two rounds',''],[3,'After every three rounds',''],[0,'All at the end','']])}</fieldset>${people.length&&Z.answers==='phones'?`<fieldset><legend>When a team’s own quizmaster runs a round</legend>${radio('own',Z.own||'avg',[['avg','Give the team its average','The average of its other rounds, if nobody in the team answers.'],['none','No points','The team misses out on that round.']])}</fieldset>`:''}<div class="sec"><h2>Running order</h2><div id="ord">${order()}</div></div>`,
  people:()=>`<h1>Quizmasters</h1><p class="hint lead">Give each person a round to write and run. Nobody else can see their questions or answers, and that includes you. Anyone can add more rounds of their own.</p>
${F('Your name','me',{v:Z.me||'',max:30,ph:'Alex',hint:'It goes on the invitations, and players see “Over to” and this name when it’s your turn.'})}
<form id="padd" class="f add"><label for="pn">Invite a quizmaster</label><div class="row"><input id="pn" maxlength="30" autocomplete="off" placeholder="Their name"><input id="pe" type="email" maxlength="190" autocomplete="off" aria-label="Their email address" placeholder="Their email address, if you have it"><button class="solid">Invite</button></div><small id="pm" role="status">With an email address, the invitation is sent for you. Without one, you send their link yourself.</small></form>
${people.map(p=>{const l=Z.rounds.map((r,i)=>[r,i]).filter(([r])=>r.by===p.id),T=theme(Z.theme);return `<div class="who" data-p="${p.id}"><div><b>${esc(p.n)}</b>${p.email?`<span>${esc(p.email)}</span>`:''}${l.map(([r,i])=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(filled).length;return `<span class="rl"><i style="--c:${c[0]};--t:${c[1]}">${i+1}</i>${esc(r.name||`Round ${i+1}`)}: ${n?`${n} ${n===1?'question':'questions'} so far`:'not started'}</span>`}).join('')||'<span>No round yet. Open a round and choose who runs it.</span>'}</div><button ${p.email?'':'class="solid"'} data-w="link">${M.phone()?'Send their link':'Copy their link'}</button><details><summary>More</summary><div class="row">${p.email?'':'<button data-w="email">Invite by email</button>'}<button data-w="more">Give another round</button><button data-w="key">Make a new link</button>${l.length?'':'<button data-w="remove" class="del">Remove</button>'}</div></details></div>`}).join('')}
${out.length?`<div class="sec"><h2>Removed rounds</h2>${out.map(r=>`<div class="who"><div><b>${esc(r.name||`${person(r.by)}’s round`)}</b><span>${esc(person(r.by))}: ${r.q.length} ${r.q.length===1?'question':'questions'}</span></div><button data-back="${r.id}">Put it back</button></div>`).join('')}</div>`:''}`,
  none:()=>`<h1>No round yet</h1><p>Add a round of your own, or wait for ${esc(Z.me||'the main quizmaster')} to give you one.</p><div class="row"><button class="solid" id="addmine">Add a round</button></div>`,
  intro:()=>{const i=Z.intro;return `<h1>Opening show</h1>${tick('intro.on',i.on,'Start with the opening show','Curtains, music and every round’s name. About 35 seconds, plus any opening words.')}${F('Opening words, before the music','intro.quiet',{area:1,rows:4,v:(i.quiet||[]).join('\n'),ph:'Tonight’s quiz is for Gran,\nwho never once let us win…\nfun!',hint:'One line for each screen, up to six. A short last line, such as “fun!”, bursts out in big letters. Leave it empty to go straight to the music.'})}${F('Who’s here','intro.names',{area:1,rows:3,v:(i.names||[]).join('\n'),ph:'Griffiths,\nFoleys,\nLoughlins…',hint:'After “Ladies and gentlemen”. One on each line, and each pops up in turn.'})}${F('Line after the names','intro.late',{v:i.late,hint:'Leave it empty to skip it.'})}<div class="two">${F('Line above the big word','intro.top',{v:i.top,max:40})}${F('The big word','intro.word',{v:i.word,max:12})}${F('Line below the big word','intro.year',{v:i.year,max:12,ph:'2027'})}${F('Closing words','intro.end',{v:i.end,max:40})}</div><p class="hint" style="margin-bottom:8px">The show counts your rounds, questions and bonus questions, then finishes with a joke count, such as “0 Googling”:</p><div class="two">${F('How many','intro.n',{v:i.n,max:6})}${F('Of what','intro.what',{v:i.what,max:26})}</div>`},
  extras:()=>{const v=Z.interval,p=Z.prank;return `<h1>Interval and extras</h1>${tick('interval.on',v.on,'Have an interval','A countdown on every screen, with a bell at the end.')}<div class="two">${F('What it’s called','interval.title',{v:v.title,max:40,ph:'Cheese and wine'})}${F('Minutes','interval.mins',{v:v.mins,type:'number',min:1,top:99})}</div><fieldset><legend>Picture</legend><div class="pick">${[['tea','Tea and biscuits'],['cheese','Cheese and wine'],['popcorn','Popcorn']].map(([k,n])=>`<label><input type="radio" name="ipic" data-f="interval.pic" value="${k}" ${v.pic===k?'checked':''}><b>${n}</b></label>`).join('')}</div></fieldset><div class="f"><label for="f-ia">When</label><select id="f-ia" data-f="interval.after"><option value="0">Halfway through</option>${Z.rounds.slice(0,-1).map((r,i)=>`<option value="${i+1}" ${+v.after===i+1?'selected':''}>After round ${i+1}${r.name?`, ${esc(r.name)}`:''}</option>`).join('')}</select></div>${F('Heckles when time’s up','interval.lines',{area:1,rows:6,v:(v.lines||[]).join('\n'),hint:'One line each. They take turns, three seconds each, until you carry on. {Time} or {time} becomes the length, such as “Five minutes”.'})}<div class="sec"><h2>Pretend restart</h2>${tick('prank.on',p.on,'Give me the pretend restart button','In the interval, you can pretend to restart the quiz. The computer refuses, sings Daisy Bell and breaks down.')}<div class="two">${F('It says: I’m afraid I can’t do that,','prank.name',{v:p.name,max:30})}${F('Then it says','prank.want',{v:p.want,max:50})}</div></div><div class="sec"><h2>Winners’ show</h2>${tick('win.on',Z.win.on,'Finish with the winners’ show','Third, second, then the winning team’s name in lights, before the final leaderboard.')}</div>`},
  print:()=>{const mineN=mineOnly().filter(r=>r.q.some(filled)||filled(r.bonus)).length,any=QZ.ready(Z).rounds.length,left=Z.rounds.length-any;if(!mineN&&sheet==='mine')sheet='teams';return `<h1>Printing</h1><div class="pick">${[['teams','Answer sheet for teams','A line for every question. Print one for each team.'],...(mineN?[['mine','Your questions and answers',people.length||!main?'Your own rounds only.':'To read from on the night.']]:[])].map(([k,b,s])=>`<label><input type="radio" name="sheet" value="${k}" ${sheet===k?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>${any?`<div class="row"><button class="solid" id="print">Print</button></div>${left?`<p class="hint">${left===1?'A round':`${left} rounds`} with no questions yet ${left===1?'is':'are'} left out.</p>`:''}<div id="sheet">${sheetHTML()}</div>`:'<p class="hint" style="margin-top:16px">Write some questions first, and the sheets appear here.</p>'}`},
  file:()=>`<h1>Copies and deleting</h1><div class="f"><b>Use it again</b><small>To make a new quiz from ${people.length?'your own rounds':'this one'}, choose Make a copy on the quizmasters’ page.</small><div class="row"><a class="btn" href="quizmasters.html?copy=${CODE}">Make a copy</a></div></div><div class="f"><b>Save it as a file</b><small>Holds the questions with their pictures, sounds and clips. Open it from the quizmasters’ page.${Z.rounds.some(r=>r.hid)?' Rounds that belong to other quizmasters are left out.':''}</small><div class="row"><button id="copy">Save a file</button><span id="copym" role="status"></span></div></div><div class="f"><b>Delete this quiz</b><small>Its code stops working and its questions, pictures and scores are removed for good. Save it as a file first if you might want it again.</small><div class="row"><button id="kill" class="del">Delete the quiz</button></div></div>`
};
const mediaBox=(q,p)=>{const m=media(q),s=m&&isClip(m)?m.secs||m.len:0;return m?`<button class="m has" data-m="${p}" aria-label="Change the ${({pic:'picture',sound:'sound',video:'clip',film:'film clip'})[m.k]}">${m.k==='pic'?`<img src="${QZ.src(CODE,m)}" alt="">`:`<span><b>${({sound:'Sound',video:'Clip',film:'Film clip'})[m.k]}</b>${m.name?`${esc(m.name).slice(0,28)}`:''}${s?` (${s} seconds)`:''}</span>`}</button>`:''};
const isTF=l=>l.length===2&&l[0]==='True'&&l[1]==='False';
const opts=(q,p)=>{const c=M.choices(q);if(isTF(c.l))return `<div class="tf" role="group" aria-label="The right answer">${c.l.map((x,i)=>`<label><input type="radio" name="o-${p}" data-k="r" data-i="${i}" ${c.i===i?'checked':''}><b>${x}</b><input type="hidden" data-k="o" value="${x}"></label>`).join('')}</div><p class="which" ${c.i<0?'':'hidden'}>Tap the right one.</p>`;return `<div class="opts" role="group" aria-label="Options">${c.l.map((x,i)=>`<div class="opt"><label title="The right answer"><input type="radio" name="o-${p}" data-k="r" data-i="${i}" ${c.i===i?'checked':''} aria-label="Option ${M.LET[i]} is the right answer"><b>${M.LET[i]}</b></label><input data-k="o" data-i="${i}" maxlength="60" autocomplete="off" enterkeyhint="next" placeholder="Option ${M.LET[i]}" aria-label="Option ${M.LET[i]}" value="${esc(x)}">${c.l.length>2?`<button data-ox="${p}/${i}" aria-label="Take out option ${M.LET[i]}">×</button>`:''}</div>`).join('')}</div><p class="which" ${c.i<0?'':'hidden'}>Tap the letter of the right answer.</p>`};
function card(r,p){
  const {g,i}=spot(p),q=get(r,p),empty=!has(q),h=HINT[r.kind]||['Question','Answer'],c=M.choices(q),n=g==='q'?(empty&&i<last(r)?'':num(r,i)):'',more=openMore===p,pts=+q.p||1,what=g==='q'?`question ${n||i+1}`:g==='eg'?'example':'bonus question',m=media(q),ph=g==='q'?h:['Question','Answer'],lead=g==='q'&&{pic:'Add a picture',music:'Add the music'}[r.kind];
  return `<div class="q ${empty&&g==='q'?'ghost':''} ${sel&&path(sel)===p?'now':''} ${m?'med':''}" data-q="${p}" ${g==='q'&&!empty?'data-sort':''}>${g==='q'?`<button class="grip" data-grip tabindex="-1" title="Drag to move" aria-label="Move ${what}"><b>${n}</b></button>`:'<b class="grip"></b>'}<div class="in"><textarea rows="1" data-k="t" maxlength="400" enterkeyhint="next" placeholder="${esc(ph[0])}" aria-label="${esc(what[0].toUpperCase()+what.slice(1))}">${esc(q.t)}</textarea>${c?opts(q,p):`<input data-k="a" maxlength="160" autocomplete="off" enterkeyhint="next" placeholder="${esc(ph[1])}" aria-label="Answer" value="${esc(q.a)}">`}${q.n||more?`<input data-k="n" class="${c?'wide':''}" maxlength="160" autocomplete="off" enterkeyhint="next" placeholder="Note shown with the answer" aria-label="Note shown with the answer" value="${esc(q.n||'')}">`:''}</div>${mediaBox(q,p)}
<div class="t">${m?'':`<button data-m="${p}" ${lead?'class="solid"':''}>${lead||'Picture or clip'}</button>`}${c?'':`<button data-mc="${p}">Multiple choice</button>`}<button data-more="${p}" aria-expanded="${more}">${more?'Less':`More${pts!==1||q.am?': '+[pts!==1?`${pts===.5?'half a point':pts+' points'}`:'',q.am?'picture with the answer':''].filter(Boolean).join(', '):''}`}</button>${more&&c?`${c.l.length<6&&!isTF(c.l)?`<button data-oa="${p}">Add an option</button>`:''}<button data-mc="${p}">Take out the options</button>`:''}${more?`<label>Points <select data-k="p" aria-label="Points">${[.5,1,2,3,4,5,10].map(p=>`<option ${pts===p?'selected':''}>${p}</option>`).join('')}</select></label><button data-am="${p}">${q.am?'Change the picture with the answer':'Picture with the answer'}</button>${g==='q'&&!empty?`<button data-up="${i}" ${i?'':'disabled'}>Move up</button><button data-dn="${i}" ${i<last(r)-1?'':'disabled'}>Move down</button><button data-dup="${i}">Copy</button>`:''}${empty&&g==='q'?'':`<button data-x="${p}" class="del">Remove</button>`}`:''}</div><p class="note" role="note"></p></div>`;
}
const cards=r=>Array.from({length:last(r)+1},(_,i)=>card(r,`q/${i}`)).join('');
const chooser=r=>people.length&&main?`<div class="f"><label for="by">Who runs this round</label><select id="by">${[['main','You'],...people.map(p=>[p.id,p.n])].map(([k,n])=>`<option value="${k}" ${(r.by||'main')===k?'selected':''}>${esc(n)}</option>`).join('')}</select><small>${own(r)?'Give it to someone else and its questions are hidden from you.':'Choose You to take it over. You’ll see its questions and answers.'}</small></div>`:'';
const moves=(r,i)=>`<div class="row"><button data-rup ${i?'':'disabled'}>Move round up</button><button data-rdn ${i<Z.rounds.length-1?'':'disabled'}>Move round down</button>${own(r)?'<button id="dupr">Copy this round</button>':''}<button id="delr" class="del">Remove this round</button></div>`;
const tally=r=>{const n=written(r).length;return n?`${n} ${n===1?'question':'questions'}. About ${M.spell(Math.max(1,Math.round(M.roundLength(r)/60)))} to ask.${n<5?' Eight to twelve makes a good round.':''}`:'Eight to twelve makes a good round.'};
function roundPage(r){
  const i=Z.rounds.indexOf(r),T=theme(Z.theme),c=T.pal[(r.c|0)%10],pics=r.q.some(media),chip=`<i class="chip" style="--c:${c[0]}">${art(r.art)}</i>`;
  if(!own(r)){const n=r.q.length;return `<h1>${chip}Round ${i+1}${r.name?`: ${esc(r.name)}`:''}</h1><div class="shut"><b>${esc(person(r.by))} is running this round</b><p>${n?`${n} ${n===1?'question':'questions'} written so far.`:'Nothing written yet.'} The questions and answers are hidden${main?' from you':''} until they’re asked.</p></div>${chooser(r)}${main?moves(r,i):''}`}
  const start=!written(r).length&&!filled(r.bonus)&&!r.kind&&!r.eg.some(filled);
  return `<h1>${chip}Round ${i+1}</h1>${people.length||!main?'<p class="only">Only you can see these questions and answers.</p>':''}<div class="${people.length&&main?'two':''}">${F('Name of the round','name',{v:r.name,max:60,ph:'Food and drink'})}${chooser(r)}</div>
${start?starter(r):`<div class="sec first"><h2>Questions</h2><p class="hint" id="tally">${tally(r)}</p>${example(r)}<div class="row"><button id="many" class="${r.kind==='pic'&&!written(r).length?'solid':''}" ${r.kind&&r.kind!=='pic'?'hidden':''}>Add several pictures</button><button id="paste">Paste in a list</button><input id="manyf" type="file" accept="image/*" multiple hidden><span id="manym" role="status"></span></div>${pics||r.ask||r.kind==='pic'||r.kind==='music'?F('Question for pictures or clips that have none of their own','ask',{v:r.ask,max:120,ph:'Who is this?'}):''}<p class="note" id="whole"></p><div id="qs">${cards(r)}</div></div>`}
${start?'':`<div class="sec"><h2>Bonus question after this round</h2><p class="hint">One extra question on its own screen, such as naming a film from a clip. Bonus points have their own column in the scores.</p>${r.bonus?card(r,'bonus/0'):'<div class="row"><button id="addb">Add a bonus question</button></div>'}</div>`}
<details class="sec" id="rset" ${showSet?'open':''}><summary><h2>Round settings</h2><span class="hint">How you ask it, colour, picture and examples</span></summary>
<fieldset><legend>How you ask it</legend>${radio('show',each(r)?'each':r.show,[['theme','Read the questions out',pics?'Not available, because a question in this round has a picture, sound or clip.':'Players see only the name of the round, unless you choose to show the questions.'],['each','Show one question at a time','Each question has its own screen.']]).replace('value="theme"',`value="theme" ${pics?'disabled':''}`)}</fieldset>
${tick('late',r.late,'Keep this round open to the end','Players can look back at its questions during the quiz, and you give the answers before the final scores.')}
<fieldset><legend>Colour</legend><div class="sw">${T.pal.map((p,k)=>`<button data-c="${k}" aria-label="Colour ${k+1}" aria-pressed="${k===(r.c|0)%10}" style="--c:${p[0]};--t:${p[1]}">Aa</button>`).join('')}</div></fieldset>
<fieldset><legend>Picture for the round</legend><div class="sw icons" style="--c:${c[0]}">${ART_NAMES.map((n,k)=>`<button data-art="${k}" aria-label="${n}" title="${n}" aria-pressed="${k===r.art}">${art(k)}</button>`).join('')}</div></fieldset>
<h3>Examples</h3><p class="hint">Shown before the questions, with a button to reveal the answer. Useful for puzzles.</p>${r.eg.map((q,k)=>card(r,`eg/${k}`)).join('')}<div class="row"><button id="addeg">Add an example</button></div></details>
${main?`<div class="sec">${moves(r,i)}</div>`:`<div class="row sec">${mineOnly().length>1?'<button id="delr" class="del">Remove this round</button>':''}<button id="another">Add another round</button></div>`}${start?'':`<div id="thumb"><button id="nextq" class="solid">Next question</button><button id="see2">Preview</button></div>`}`;
}
function draw(){
  const r=roundOf();if(!r&&(!PAGES[at]||(!main&&!['none','print'].includes(at))))at=main?'look':mineOnly()[0]?.id||'none';
  $('main').innerHTML=(r=>r?roundPage(r):PAGES[at]())(roundOf());if($('rset'))$('rset').ontoggle=()=>{showSet=$('rset').open};side();look();todo();remarks();video();fitSheet();
}
const fitSheet=()=>{const s=$('sheet');if(s)s.style.setProperty('--z',Math.min(1,s.clientWidth/794))};
addEventListener('resize',fitSheet);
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
const where=a=>a&&$('main').contains(a)?a.dataset.k?`[data-q="${a.closest('[data-q]').dataset.q}"] [data-k=${a.dataset.k}]${a.dataset.i?`[data-i="${a.dataset.i}"]`:''}`:a.id?`[id="${a.id}"]`:'':'';
function redraw(focus){
  if(moving)return;const page=small()?document.scrollingElement:$('main'),s=page.scrollTop,a=document.activeElement,k=where(a),c=k&&a.selectionStart,had=k&&['TEXTAREA','INPUT'].includes(a.tagName)?a.value:null;draw();page.scrollTop=s;
  if(!focus&&k){const e=$('main').querySelector(k);if(e&&had!==null&&e.value!==had&&e.value===had.trim()&&e.type!=='radio')e.value=had;e?.focus({preventScroll:true});try{e?.setSelectionRange(c,c)}catch{}}
  if(focus)$('main').querySelector(focus)?.focus();
}
function recard(p,focus){const el=$('main').querySelector(`[data-q="${p}"]`);if(!el)return redraw(focus);el.outerHTML=card(roundOf(),p);remarks();if(focus)$('main').querySelector(`[data-q="${p}"] ${focus}`)?.focus()}
const mark=()=>$('main').querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('now',!!sel&&x.dataset.q===path(sel)));
// Turns the waiting question into a written one, with a new one after it
function grown(r,p){
  const el=$('main').querySelector(`[data-q="${p}"]`),{g,i}=spot(p);if(g!=='q'||!el)return;const on=has(r.q[i]||{});
  if(on===el.classList.contains('ghost')){el.classList.toggle('ghost',!on);el.toggleAttribute('data-sort',on)}
  if($('qs').childElementCount<=last(r))$('qs').insertAdjacentHTML('beforeend',card(r,`q/${$('qs').childElementCount}`));
  $('tally').textContent=tally(r);
}
function readOptions(q,el){const l=[...el.querySelectorAll('[data-k=o]')].map(x=>x.value),i=[...el.querySelectorAll('[data-k=r]')].findIndex(x=>x.checked);M.choose(q,l,i);el.querySelector('.which').hidden=i>=0}

$('main').addEventListener('input',e=>{
  const t=e.target,f=t.dataset.f,k=t.dataset.k,r=roundOf(),el=k&&t.closest('[data-q]'),p=el?.dataset.q;
  if(k||f)step('',`${at}/${k?p+'/'+(k==='r'||k==='o'?'o':k):f}`);
  if(k){const q=need(r,p);if(k==='p')q.p=+t.value;else if(k==='o'||k==='r')readOptions(q,el);else q[k]=t.value;changed();grown(r,p);side();look();noteSoon();return}
  if(!f)return;
  let v=t.type==='checkbox'?t.checked:t.value;
  if(f==='intro.quiet'||f==='interval.lines')v=v.split('\n');
  if(f==='intro.names')v=v.split(/\n|\|/).map(x=>x.trim()).filter(Boolean);
  if(['after','interval.after'].includes(f))v=+v;
  if(f==='interval.mins'){v=Math.round(+v);if(!(v>=1&&v<=99))return}
  if(r)r[f]=v;else{const [a,b]=f.split('.');if(b)Z[a][b]=v;else Z[a]=v}
  if(f==='title'){$('title').value=v;titled=true}
  changed();side();if(f!=='intro.quiet'||showing!=='intro')look();if($('ord'))$('ord').innerHTML=order();
});
// The start time. A day on its own means half past seven in the evening
$('main').addEventListener('change',e=>{
  const i=e.target.id;
  if(e.target.name==='sheet'){sheet=e.target.value;$('sheet')&&($('sheet').innerHTML=sheetHTML());return}
  if(i!=='wd'&&i!=='wt')return;const d=$('wd').value;
  if(!d){if($('wt').value&&!Z.when)$('ws').textContent='Choose the day as well.';else if(Z.when)clearWhen();return}
  if(!$('wt').value)$('wt').value=Z.when?timeBox(Z.when):'19:30';
  const [y,m,a]=d.split('-').map(Number),[h,n]=$('wt').value.split(':').map(Number);if(y<2020||y>2199)return;
  step('','when');Z.when=new Date(y,m-1,a,h,n).getTime();changed();$('ws').textContent=startSays();$('wx').hidden=false;look();
});
function clearWhen(){step('clearing the date');Z.when=null;changed();$('wd').value=$('wt').value='';$('ws').textContent=startSays();$('wx').hidden=true;look()}
$('main').addEventListener('focusin',e=>{const q=e.target.closest('[data-q]');if(!q)return;const s=spot(q.dataset.q);if(sel&&sel.g===s.g&&sel.i===s.i)return;sel=s;if(withAnswer!=='read')withAnswer=false;clipAt=0;mark();look();noteSoon()});
$('main').addEventListener('keydown',e=>{
  const c=e.target.closest?.('[data-q]');if(!c)return;const p=c.dataset.q,{g,i}=spot(p),r=roundOf();
  if(g==='q'&&e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){const j=i+(e.key==='ArrowUp'?-1:1);if(!has(r.q[i]||{})||j<0||j>=last(r))return;e.preventDefault();shift(r,i,j);$('main').querySelector(`[data-q="q/${j}"] [data-k=t]`)?.focus();return}
  if(e.key!=='Enter'||!e.target.dataset.k||e.isComposing||e.target.tagName==='SELECT')return;
  e.preventDefault();const l=[...c.querySelectorAll('[data-k=t],[data-k=o]:not([type=hidden]),[data-k=a],[data-k=n]')],n=e.target.dataset.k==='r'?null:l[l.indexOf(e.target)+1];
  if(n&&(n.dataset.k!=='n'||n.value))return n.focus();
  if(g==='q')$('main').querySelector(`[data-q="q/${i+1}"] [data-k=t]`)?.focus();
});
function shift(r,i,j){step('moving a question');r.q.splice(j,0,...r.q.splice(i,1));if(sel?.g==='q')sel={g:'q',i:sel.i===i?j:sel.i};openMore=openMore===`q/${i}`?`q/${j}`:'';changed();redraw()}

// ---- Dragging, by mouse or finger. Escape puts it back
function sortable(box,scroller,done){
  box.addEventListener('pointerdown',e=>{
    const grip=e.target.closest('[data-grip]'),el=grip?.closest('[data-sort]');if(!el||e.button||moving)return;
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
sortable($('main'),()=>small()?document.scrollingElement:$('main'),(el,from,to)=>{const r=roundOf(),at=[...$('qs').children].filter(x=>'sort'in x.dataset).map(x=>spot(x.dataset.q).i);shift(r,at[from],at[to])});
sortable($('rounds'),()=>small()?document.scrollingElement:$('side'),(el,from,to)=>{step('moving a round');Z.rounds.splice(to,0,...Z.rounds.splice(from,1));changed();redraw()});

$('main').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,r=roundOf(),swap=(l,i,j)=>{[l[i],l[j]]=[l[j],l[i]]};
  if(d.w)return peopleClick(b.closest('[data-p]').dataset.p,d.w,b);
  if(d.themeK){step('changing the look');Z.theme=d.themeK;changed();redraw(`[data-theme-k="${d.themeK}"]`)}
  else if(d.to)open(d.to);
  else if('kind'in d)setKind(r,d.kind);
  else if('fine'in d){setFine(d.fine);remarks();todo()}
  else if('mix'in d){step('mixing the options');for(const q of r.q)if(q.o&&q.o.length>2){const l=M.shuffle(q.o);M.choose(q,l,l.indexOf(q.a))}changed();redraw()}
  else if(d.mc){
    step(M.choices(get(r,d.mc))?'taking out the options':'adding options');const q=need(r,d.mc),c=M.choices(q);
    if(c){q.a=c.l[c.i]?.trim()||q.a||'';delete q.o;delete q.mc}
    else if(/^(true|false)$/i.test(q.a.trim()))M.choose(q,['True','False'],/^t/i.test(q.a.trim())?0:1);
    else{const l=['','','',''],i=q.a.trim()?Math.random()*4|0:-1;if(i>=0)l[i]=q.a.trim().slice(0,60);M.choose(q,l,i)}
    changed();recard(d.mc,q.t.trim()?c?'[data-k=a]':'[data-k=o][value=""]':'[data-k=t]');look();
  }
  else if(d.oa){step('adding an option');const q=need(r,d.oa),c=M.choices(q);M.choose(q,[...c.l,''],c.i);changed();recard(d.oa,`[data-k=o][data-i="${c.l.length}"]`)}
  else if(d.ox){const [g,i,k]=d.ox.split('/'),p=`${g}/${i}`,q=need(r,p),c=M.choices(q);step('taking out an option');M.choose(q,c.l.filter((_,j)=>j!==+k),+k===c.i?-1:c.i>+k?c.i-1:c.i);changed();recard(p,'[data-k=o]');look()}
  else if(d.more){const was=openMore;openMore=was===d.more?'':d.more;if(was&&was!==d.more)recard(was);recard(d.more,'[data-more]')}
  else if(d.c){step('changing the colour');r.c=+d.c;changed();redraw(`[data-c="${d.c}"]`)}
  else if(d.art){step('changing the picture');r.art=+d.art;changed();$('main').querySelectorAll('[data-art]').forEach(x=>x.setAttribute('aria-pressed',x===b));look()}
  else if(d.m)pickMedia(d.m,'m');else if(d.am)pickMedia(d.am,'am');
  else if(d.up){shift(r,+d.up,+d.up-1);$('main').querySelector(`[data-up="${+d.up-1}"]:not(:disabled)`)?.focus()}
  else if(d.dn){shift(r,+d.dn,+d.dn+1);$('main').querySelector(`[data-dn="${+d.dn+1}"]:not(:disabled)`)?.focus()}
  else if(d.dup){step('copying a question');r.q.splice(+d.dup+1,0,copy(r.q[+d.dup]));openMore='';changed();redraw(`[data-q="q/${+d.dup+1}"] textarea`)}
  else if(d.x){const {g,i}=spot(d.x),t=g==='q'?`Question ${num(r,i)}`:g==='eg'?'The example':'The bonus question';step(`removing ${t[0].toLowerCase()+t.slice(1)}`);if(g==='bonus')r.bonus=null;else r[g].splice(i,1);sel=null;openMore='';changed();redraw();toast(`${t} is removed.`)}
  else if('rup'in d||'rdn'in d){step('moving a round');const i=Z.rounds.indexOf(r);swap(Z.rounds,i,i+('rup'in d?-1:1));changed();redraw()}
  else if(b.id==='nextq')go(`q/${last(r)}`);
  else if(b.id==='see2'){if(!sel&&written(r).length)sel={g:'q',i:0};look();$('see').click()}
  else if(b.id==='wx'){clearWhen();$('wd').focus()}
  else if(b.id==='print')printSheet();
  else if(b.id==='another'||b.id==='addmine')$('addr').click();
  else if(b.id==='addeg'){step('adding an example');r.eg.push(QZ.blankQ());changed();redraw(`[data-q="eg/${r.eg.length-1}"] textarea`)}
  else if(b.id==='addb'){step('adding a bonus question');r.bonus=QZ.blankQ();changed();redraw('[data-q="bonus/0"] textarea')}
  else if(b.id==='dupr'){step('copying a round');const c=copy(r);c.id=QZ.id();c.name=c.name?c.name+' (copy)':'';Z.rounds.splice(Z.rounds.indexOf(r)+1,0,c);changed();open(c.id);toast('This is the copy.')}
  else if(b.id==='delr'&&!main)dialog(`<h2>Remove ${esc(r.name||'this round')}?</h2><p>It’s left out of the quiz. ${esc(person('main'))} can put it back.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{try{await flush();await ask({op:'drop',round:r.id});status('Saved');dlg.close();open(mineOnly()[0]?.id||'none')}catch{$('yes').textContent='That didn’t work. Try again'}}});
  else if(b.id==='delr'){
    const go=()=>{step('removing a round');const r=roundOf(),i=Z.rounds.indexOf(r);if(!own(r))out=[...out,r];Z.rounds.splice(i,1);changed();open(Z.rounds[Math.max(0,i-1)]?.id||'look');toast(`${r.name||`Round ${i+1}`} is removed.`)};
    if(own(r))go();else dialog(`<h2>Remove ${esc(person(r.by))}’s round?</h2><p>It’s left out of the quiz. You can put it back from the Quizmasters page.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=()=>{dlg.close();go()}});
  }
  else if(d.back){const x=out.find(x=>x.id===d.back);out=out.filter(y=>y!==x);if(x&&!Z.rounds.some(y=>y.id===x.id)){step('putting a round back');Z.rounds.push(x);changed();redraw()}}
  else if(b.id==='paste')pasteList(r);
  else if(b.id==='many')$('manyf').click();
  else if(b.id==='copy')saveCopy();
  else if(b.id==='kill')dialog(`<h2>Delete “${esc(Z.title)}”?</h2><p>This can’t be undone. The players’ code ${CODE} stops working.</p><div class="row"><button class="del" id="yes">Delete it for good</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{const o=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'DELETE',headers:auth}).catch(()=>null);if(!o?.ok){$('yes').textContent='That didn’t work. Try again';return}stuck=true;status('');unkeep();try{localStorage.setItem('quiz-maker-mine',JSON.stringify(JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]').filter(q=>q.code!==CODE)))}catch{}location.href='quizmasters.html'}});
};
// Prints the sheet once its pictures have arrived
async function printSheet(){
  $('paper').innerHTML=sheetHTML();const was=document.title;document.title=`${Z.title}: ${sheet==='teams'?'answer sheet':'questions and answers'}`;
  await Promise.race([Promise.all([...$('paper').querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),new Promise(y=>setTimeout(y,6000))]);
  addEventListener('afterprint',()=>{document.title=was},{once:true});print();
}

// ---- Dialogs
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
const typed=()=>[...dlg.querySelectorAll('textarea')].some(t=>t.value.trim());
dlg.onclick=e=>{if((e.target===dlg&&!typed())||e.target.closest('[data-close]'))dlg.close()};
dlg.addEventListener('cancel',e=>{if(typed())e.preventDefault()});
dlg.addEventListener('close',()=>{dlg.innerHTML=''});
$('codes').onclick=()=>{const u=new URL('./',location.href).href.split('#')[0].split('?')[0]+'#'+CODE;dialog(`<h2>Players’ code</h2><p class="bigcode">${CODE}</p><p>Players go to <b>${esc(u.split('#')[0].replace(/^https?:\/\//,'').replace(/\/$/,''))}</b> and put in this code, or open the link. On a Fire TV, open the Quizzes app and put it in there.</p><div class="row"><button id="cpl" class="solid">${M.phone()?'Send the link':'Copy the link'}</button><button data-close>Close</button></div>`,()=>{$('cpl').onclick=()=>clip($('cpl'),u)})};
async function clip(b,t){const was=b.textContent,o=await M.send(t);if(o==='copied'||o==='sent')b.textContent=o==='copied'?'Copied':'Sent';else if(o===null)dialog(`<h2>Copy this</h2><textarea rows="5" readonly>${esc(t)}</textarea><div class="row"><button data-close>Close</button></div>`);setTimeout(()=>{b.textContent=was},3000)}

// ---- Other quizmasters
const ask=async b=>{const r=await fetch(`${API}/api/masters?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify(b)}),o=await r.json();if(!o.masters)throw 0;people=o.masters;rev=o.rev;settle(base,o.quiz);return o};
const flush=async()=>{clearTimeout(timer);for(let i=0;i<40&&(saving||$('saved').textContent!=='Saved');i++){if(!saving)await push();else await new Promise(r=>setTimeout(r,150))}};
const signIn=new URL('quizmasters.html',location.href).href.split('?')[0],linkOf=p=>`${signIn}#${CODE}-${p.key}`,mailbox=t=>/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(t);
$('main').addEventListener('submit',async e=>{
  e.preventDefault();if(e.target.id!=='padd')return;const n=$('pn').value.trim();if(!n)return $('pn').focus();
  $('pm').textContent='Adding…';
  try{
    const had=new Set(people.map(p=>p.id));const e=$('pe').value.trim();if(e&&!mailbox(e)){$('pm').textContent='That email address doesn’t look right.';return}
    await flush();const o=await ask({op:'add',n,email:e,page:signIn});const p=people.find(p=>!had.has(p.id));
    // An empty round nobody has started is used first
    let r=Z.rounds.find(r=>own(r)&&!r.name&&!r.kind&&!r.q.some(has)&&!filled(r.bonus));if(!r){r=QZ.blankR(Z.rounds.length);r.q=[];Z.rounds.push(r)}
    r.by=p.id;back=[];ahead=[];undoing();changed();await flush();draw();$('pm').textContent=!e?`${n} has round ${Z.rounds.findIndex(x=>x.id===r.id)+1}. Now send them their link.`:o.sent?`${n} has round ${Z.rounds.findIndex(x=>x.id===r.id)+1}, and an invitation is on its way to ${e}.`:`${n} is added and can sign in with ${e}, but the invitation couldn’t be emailed. Send them their link yourself.`;
    if(e)$('pn').focus();else $('main').querySelector(`[data-p="${p.id}"] [data-w=link]`)?.focus();
  }catch{$('pm').textContent='That didn’t get through. Try again.'}
});
function peopleClick(id,what,b){
  const p=people.find(p=>p.id===id);if(!p)return;
  if(what==='link')return clip(b,M.inviteText(Z,p.n,linkOf(p),Z.me));
  if(what==='more'){step('adding a round');Z.rounds.push({...QZ.blankR(Z.rounds.length),q:[],by:id});changed();redraw();return toast(`${p.n} has another round.`)}
  if(what==='email')return dialog(`<h2>Invite ${esc(p.n)} by email</h2><form class="f" id="ief"><label for="ie">Their email address</label><input id="ie" type="email" maxlength="190" autocomplete="off"></form><p class="say" role="status"></p><div class="row"><button id="yes" class="solid" form="ief">Send the invitation</button><button data-close>Cancel</button></div>`,()=>{$('ief').onsubmit=async ev=>{ev.preventDefault();const e=$('ie').value.trim(),s=dlg.querySelector('.say');if(!mailbox(e)){s.textContent='That email address doesn’t look right.';return}s.textContent='Sending it…';try{const o=await ask({op:'email',id,email:e,page:signIn});if(o.sent){dlg.close();draw()}else s.textContent=`${p.n} can sign in with that address, but the invitation couldn’t be emailed. Send them their link yourself.`}catch{s.textContent='That didn’t get through. Try again.'}}});
  const go=async()=>{try{await ask({op:what,id});dlg.close();draw()}catch{$('yes').textContent='That didn’t work. Try again'}};
  dialog(what==='key'?`<h2>Make a new link for ${esc(p.n)}?</h2><p>The link they have now stops working. Their questions are kept.</p><div class="row"><button id="yes" class="solid">Make a new link</button><button data-close>Cancel</button></div>`:`<h2>Remove ${esc(p.n)}?</h2><p>Their link stops working.</p><div class="row"><button id="yes" class="del">Remove</button><button data-close>Cancel</button></div>`,()=>{$('yes').onclick=go});
}
$('main').addEventListener('change',async e=>{
  if(e.target.id!=='by')return;const r=roundOf(),to=e.target.value;
  const go=async()=>{status('Saving…');try{await flush();await ask({op:'give',round:r.id,to});back=[];ahead=[];undoing();status('Saved');dlg.close();draw()}catch{status('That didn’t get through. Try again.',true);draw()}};
  if(own(r)&&!written(r).length)return go();
  const n=person(to);
  if(own(r)){dialog(`<h2>Give this round to ${esc(n)}?</h2><p>Its questions move to ${esc(n)} and you won’t be able to see them any more.</p><div class="row"><button id="yes" class="solid">Give it to ${esc(n)}</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=go});dlg.addEventListener('close',()=>draw(),{once:true});return}
  if(to!=='main')return go();
  dialog(`<h2>Take over this round?</h2><p>You’ll see its questions and answers, and ${esc(person(r.by))} won’t be able to change it any more.</p><div class="row"><button id="yes" class="solid">Take it over</button><button data-close>Leave it with ${esc(person(r.by))}</button></div>`,()=>{$('yes').onclick=go});dlg.addEventListener('close',()=>draw(),{once:true});
});

// ---- Questions pasted from a document or spreadsheet, with their options if they have any
const OPT=/^[*✓✔]?\s*[([]?([a-f])[)\].:]\s*(\S.*)$/i,RIGHT=/\s*(?:\*+|[✓✔]|\((?:correct|right|answer)\))\s*$/i;
// Options written one after another on a line, with whatever comes before them
function inline(l){
  const m=[...l.matchAll(/(^|\s)([*✓✔]?)[([]?([a-f])[)\].:]\s*(?=\S)/gi)],k=m.findIndex((x,i)=>x[3].toLowerCase()==='a'&&m[i+1]?.[3].toLowerCase()==='b');if(k<0)return null;
  const s=[m[k]];for(const x of m.slice(k+1))if(x[3].toLowerCase()==='abcdef'[s.length])s.push(x);
  return{before:l.slice(0,s[0].index).trim(),l:s.map((x,i)=>x[2]+l.slice(x.index+x[0].length,s[i+1]?.index??l.length).trim())};
}
function parse(text,kind){
  const out=[],num=/^(?:q(?:uestion)?\s*)?(\d{1,3})\s*[.):\t-]\s*/i,L=text.replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(Boolean),head=/^answers?\s*:?$/i;
  // Numbers at the start are taken off only when they count up from one
  const ns=L.slice(0,(L.findIndex(l=>head.test(l))+1||L.length+1)-1).map(l=>num.exec(l)).filter(Boolean).map(m=>+m[1]),counted=ns.length>0&&ns.every((n,i)=>n===i+1);
  if(/^(?:no\.?|number|#)?\s*\|?\s*questions?\s*(?:[\t|,]\s*(?:correct |right )?answers?|[\t|].*[\t|])/i.test(L[0]||''))L.shift();
  // A list of answers underneath, in the same order
  const cut=L.findIndex((l,i)=>i&&head.test(l)),tail=cut>0?L.splice(cut).slice(1):[];
  let open=false;
  const add=(q,x)=>{q.o||=[];if(RIGHT.test(x)||/^[*✓✔]/.test(x))q.right=q.o.length;q.o.push(x.replace(RIGHT,'').replace(/^[*✓✔]\s*/,'').trim())};
  const pickOf=(q,a)=>{const t=String(a||'').trim(),m=/^[([]?([a-f])(?:[)\].:](.*))?$/i.exec(t),same=x=>plainText(x)&&plainText(x)===plainText(t),i=q.o.findIndex(same);if(i>=0)return i;const k=m?'abcdef'.indexOf(m[1].toLowerCase()):-1;return k<q.o.length?k:-1};
  L.forEach((l,at)=>{
    const was=out.at(-1),o1=OPT.exec(l),next=was?'abcdef'[was.o?.length||0]:'';
    const row=inline(l);
    if(row){const q=row.before?{t:row.before.replace(counted?num:/^$/,'').replace(/^q\s*[:.)]\s*/i,''),a:'',n:''}:was;if(q){if(row.before)out.push(q);if(!q.o){row.l.forEach(x=>add(q,x));open=true;return}}}
    if(o1&&was&&!was.a&&o1[1].toLowerCase()===next&&(was.o||/^b$/i.test(OPT.exec(L[at+1]||'')?.[1]||''))){add(was,(/^[*✓✔]/.exec(l)?.[0]||'')+o1[2]);open=true;return}
    const an=/^(?:(?:the )?(?:correct|right) answer|answer|ans|a)(?: is)?\s*[:.)-]\s*(.+)$/i.exec(l);if(an&&was&&!was.a){was.a=an[1].trim();open=false;return}
    const numbered=counted&&num.test(l);
    if(open&&was.o){if(!numbered&&pickOf(was,l)>=0){was.a=l;open=false;return}}
    else if(open&&!numbered&&!l.includes('?')&&!/\t|\|/.test(l)){was.a=l;open=false;return}
    if(numbered)l=l.replace(num,'');l=l.replace(/^q\s*[:.)]\s*/i,'');
    let p=l.split(/\t+|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
    // Columns: the question, its options, and the right one either again or by its letter
    if(p.length>3){
      const [t,...c]=p,q={t,a:'',n:''},z=c.at(-1),same=(a,b)=>plainText(a)===plainText(b);let o=null;
      if(c.length>2&&c.slice(0,-1).some(x=>same(x,z)))[o,q.a]=[c.slice(0,-1),z];
      else if(c.length>2&&/^[a-f]$/i.test(z)&&'abcdef'.indexOf(z.toLowerCase())<c.length-1)[o,q.a]=[c.slice(0,-1),z];
      else if(c.slice(1).some(x=>same(x,c[0])))[o,q.a]=[c.slice(1),c[0]];
      else if(c.length>3)o=c;
      if(o){o.slice(0,6).forEach(x=>add(q,x));out.push(q);open=false;return}
    }
    if(p.length===1){const m=/^(.*\?["”’)]?)\s*(?:[-–—:=]\s*)?(\S.*)$/.exec(l)||(!l.includes('?')&&/^(.+)\s[-–—]\s+(\S.*)$/.exec(l));if(m)p=[m[1],m[2]]}
    out.push({t:p[0]||'',a:p[1]||'',n:p[2]||''});open=!p[1]&&(numbered||/\?["”’)]?$/.test(l));
  });
  tail.forEach((l,i)=>{const m=num.exec(l),q=out[m?m[1]-1:i];if(q&&!q.a)q.a=m?l.replace(num,''):l});
  for(const q of out){
    q.a=q.a.replace(/^[,;:]\s*/,'').replace(/^\((.*)\)$/,'$1').trim();
    if(q.o){
      const o=q.o.filter(Boolean).slice(0,6).map(x=>x.slice(0,60));let i=q.right??(q.a?pickOf(q,q.a):-1);
      // An answer that isn't among the options goes in as one of them
      if(i<0&&q.a&&o.length<6){i=o.length;o.push(q.a.slice(0,60))}
      delete q.o;delete q.right;M.choose(q,o,i);
    }else if((kind==='tf'||/^true or false/i.test(q.t))&&/^(t|true|f|false)$/i.test(q.a))M.choose(q,['True','False'],/^t/i.test(q.a)?0:1);
  }
  return out;
}
function pasteList(r,text=''){
  dialog(`<h2>Paste in a list</h2><p class="hint">Put each question on its own line, with the answer after the question mark or on the line below. For multiple choice, put a), b) and c) in front of the options and a star after the right one. Columns from a spreadsheet work too.</p><div class="f" style="margin-top:10px"><textarea id="pt" rows="8" aria-label="Questions" placeholder="Where does halloumi come from? Cyprus&#10;What is the capital of Peru?&#10;a) Quito&#10;b) Lima *&#10;c) Bogotá"></textarea></div><div id="pr"></div><div class="row"><button id="pok" class="solid" disabled>Add them</button><button data-close>Cancel</button></div>`,()=>{
    let l=[];$('pt').value=text;$('pt').focus();
    const right=q=>{const c=M.choices(q);return c?`${c.l.map((x,i)=>i===c.i?`<b>${esc(x)}</b>`:esc(x)).join(', ')}${c.i<0?'<br><span class="del">Choose the right one after adding it</span>':''}`:q.a?`<b>${esc(q.a)}</b>`:'<span class="del">No answer</span>'};
    ($('pt').oninput=()=>{l=parse($('pt').value,r.kind);$('pr').innerHTML=l.length?`<table>${l.slice(0,60).map((q,i)=>`<tr><td>${i+1}</td><td>${esc(q.t)}</td><td>${right(q)}</td></tr>`).join('')}</table>`:'';$('pok').disabled=!l.length;$('pok').textContent=l.length?`Add ${l.length} ${l.length===1?'question':'questions'}`:'Add them'})();
    $('pok').onclick=()=>{step('pasting a list');const x=Z.rounds.find(x=>x.id===r.id)||r;x.q=[...x.q.filter(has),...l];if(!x.kind)x.kind='read';if(l.every(q=>M.choices(q))&&x.kind==='read'&&l.length===x.q.length){x.kind='mc';x.show='each'}changed();dlg.close();redraw();toast(`${l.length} ${l.length===1?'question is':'questions are'} added.`)};
  });
}

// ---- Pictures, sounds and clips
async function upload(blob){
  const go=()=>fetch(`${API}/api/media?code=${CODE}`,{method:'POST',headers:{...auth,'content-type':blob.type.split(';')[0]},body:blob});
  let r=await go(),o=await r.json();
  if(o.error==='full'){
    // Makes room by clearing files the quiz no longer uses
    const used=[...JSON.stringify(Z).matchAll(/"id":"([a-z0-9]{20})"/g)].map(m=>m[1]);
    await fetch(`${API}/api/sweep?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify({used})});r=await go();o=await r.json();
  }
  if(!o.id)throw new Error({size:'That file is too big, even after shrinking. Choose a shorter piece.',full:'This quiz is full. Remove some clips first.',type:'That kind of file can’t be used here.'}[o.error]||'That didn’t get through. Try again.');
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
  step('adding pictures');const id=r.id,now=()=>Z.rounds.find(x=>x.id===id);let n=0,bad=0;r.q=r.q.filter(has);
  for(const f of files){$('manym')&&($('manym').textContent=`Adding ${++n} of ${files.length}…`);try{const id=await picture(f),r=now();if(!r)return;r.q.push({t:'',a:/^(img|dsc|image|photo|screenshot|pxl)?[\s_-]*\d*$/i.test(plain(f.name))?'':plain(f.name),n:'',m:{k:'pic',id}})}catch{bad++}}
  if(!now()?.kind&&now())now().kind='pic';changed();if(at===id)redraw();if(bad&&$('manym'))$('manym').textContent=`${bad} couldn’t be added`;
});
// A picture dropped or pasted on a question goes straight in
const card_=e=>e.target.closest?.('[data-q]');
async function put(el,file){const p=el.dataset.q,aim=aimAt(p);status('Adding the picture…');try{const id=await picture(file),q=aim();if(!q)return;step('adding a picture');aim(true).m={k:'pic',id};changed();redraw()}catch(x){status(x.message,true)}}
// Finds the same question again after a wait, even if its round has been redrawn or left
function aimAt(p){const id=at,r0=Z.rounds.find(r=>r.id===id),was=spot(p).g==='q'?r0.q[spot(p).i]:null;return add=>{const r=Z.rounds.find(r=>r.id===id);if(!r||!own(r))return null;const i=was?r.q.indexOf(was):-1,at_=i>=0?`q/${i}`:p;return add?need(r,at_):get(r,at_)}}
$('main').addEventListener('dragover',e=>{if(card_(e)&&[...e.dataTransfer.items].some(i=>i.kind==='file')){e.preventDefault();card_(e).classList.add('drop')}});
$('main').addEventListener('dragleave',e=>card_(e)?.classList.remove('drop'));
$('main').addEventListener('drop',e=>{const c=card_(e),f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}c?.classList.remove('drop')});
$('main').addEventListener('paste',e=>{const c=card_(e),f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();return put(c,f)}
  // Several lines pasted at once fill the options, or go to the list
  const t=e.clipboardData.getData('text/plain'),k=e.target.dataset?.k,L=t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(L.length<2||!c)return;
  if(k==='o'){e.preventDefault();const p=c.dataset.q,from=+e.target.dataset.i;step('pasting options');const q=need(roundOf(),p),o=M.choices(q),l=[...o.l];L.map(x=>x.replace(OPT,'$2')).forEach((x,i)=>{if(from+i<6)l[from+i]=x.slice(0,60)});M.choose(q,l,o.i);changed();recard(p,`[data-k=o][data-i="${Math.min(from+L.length,l.length)-1}"]`);look()}
  else if(k==='t'){const l=parse(t,roundOf().kind);if(l.length>1&&l.every(q=>q.t&&(q.a||M.choices(q)))){e.preventDefault();pasteList(roundOf(),t)}}});

let tab='pic';
function pickMedia(p,key){
  const aim=aimAt(p),q=aim(),had=q[key],tabs=key==='am'?[['pic','Picture']]:[['pic','Picture'],['sound','Sound'],['video','My own video'],['film','Film clip from our list']];
  if(key==='am')tab='pic';else if(had)tab=had.k;else tab=roundOf().kind==='music'?'sound':roundOf().kind==='pic'?'pic':tab;
  let file=null,url='',busy=false;
  const done=(m,more)=>{const q=aim(true);if(!q)return dlg.close();if(m){q[key]=m;more?.(q)}else delete q[key];changed();dlg.close();withAnswer=key==='am';if(spot(p).g==='q')sel=spot(p);redraw()};
  const say=t=>{const s=dlg.querySelector('.say');if(s)s.textContent=t};
  const body=async()=>{
    URL.revokeObjectURL(url);file=null;
    dlg.innerHTML=`<h2>${key==='am'?'Picture with the answer':'Picture or clip'}</h2>${tabs.length>1?`<div class="tabs">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div>`:''}<div id="mb"></div><p class="say" role="status"></p><div class="row">${had?'<button id="mx" class="del">Remove what’s there</button>':''}<button data-close>Cancel</button></div>`;
    if(had)$('mx').onclick=()=>{step('removing a picture or clip');done(null)};
    dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(busy)return;tab=b.dataset.tab;body()});
    if(tab==='film'){
      $('mb').innerHTML='<p>Getting the list…</p>';
      try{filmList||=(await(await fetch(`${API}/api/films?code=${CODE}`,{headers:auth})).json()).films}catch{$('mb').innerHTML='<p>The list didn’t load. Close this and try again.</p>';return}
      if(tab!=='film'||!$('mb'))return;
      $('mb').innerHTML=`<video id="fv" controls playsinline hidden></video><div class="films">${filmList.map((f,i)=>`<button data-film="${i}">${esc(f[1])} (${f[2]})<span>${esc(f[3])}</span></button>`).join('')}</div><div class="row"><button id="fok" class="solid" hidden>Use this clip</button></div>`;
      let f=null;
      $('mb').querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{f=filmList[+b.dataset.film];$('fv').hidden=$('fok').hidden=false;$('fv').src=QZ.src(CODE,{k:'film',id:f[0]});$('fv').play().catch(()=>{});$('fok').textContent=`Use ${f[1]}`;$('fv').scrollIntoView({block:'nearest'})});
      $('fok').onclick=()=>{step('adding a clip');done({k:'film',id:f[0],name:f[1]},q=>{if(!q.t.trim()&&(p.startsWith('bonus')||!roundOf().ask))q.t='Name the film';if(!q.a.trim()&&!M.choices(q)){q.a=f[1];q.n=String(f[2])}})};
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
            if(!window.QuizCut)await new Promise((y,n)=>{const s=document.createElement('script');s.src='cut.js?v=37bff95398';s.onload=y;s.onerror=n;document.head.append(s)});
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
    const ids=[...new Set([...JSON.stringify(Z.rounds).matchAll(/"id":"([a-z0-9]{20})"/g)].map(m=>m[1]))],files={};let n=0;
    for(const id of ids){say(`Getting ${++n} of ${ids.length}…`);const r=await fetch(`${API}/m/${CODE}/${id}`);if(!r.ok)continue;const b=await r.blob();files[id]=await new Promise(y=>{const f=new FileReader();f.onload=()=>y(f.result);f.readAsDataURL(b)})}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'quiz-maker',quiz:{...Z,when:undefined,rounds:Z.rounds.filter(own).map(r=>({...r,by:undefined,was:undefined}))},files})],{type:'application/json'}));a.download=(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')+'.json';a.click();say('Saved to your downloads');
  }catch{say('That didn’t get through. Try again.')}
}

$('title').value=Z.title;$('title').oninput=()=>{step('','title');Z.title=$('title').value;if($('f-title'))$('f-title').value=Z.title;titled=true;changed();side();look()};
try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:CODE,key:KEY,title:Z.title,...(main?{}:{n:person(role)})},...l.filter(q=>q.code!==CODE||q.key!==KEY)]))}catch{}
document.title=`Edit: ${Z.title}`;$('run').href=main?`run.html#${CODE}-${KEY}`:`./#${CODE}`;if(!main){$('run').textContent=$('run2').textContent='Join the quiz';$('all').textContent='Done';$('title').readOnly=true}$('run').onclick=async e=>{if($('saved').textContent!=='Saved'){e.preventDefault();clearTimeout(timer);await push();location.href=$('run').href}};
for(const t of Object.values(THEMES)){const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${t.font}&text=${encodeURIComponent(t.n)}&display=swap`;document.head.append(l)}
$('lock').hidden=true;$('bar').hidden=$('app').hidden=false;
$('pv').firstElementChild.src=`./?preview=${CODE}/edit`;
new ResizeObserver(()=>fitPv()).observe($('pv'));
// On a phone the main quizmaster starts at the list, and someone with a round to write starts in it
view(small()&&!asked.has('at')&&!asked.has('new')&&(main||mineOnly().length!==1)?'list':'page');
// first: the page the person came in on, with no list behind it to go back to
if(document.body.dataset.view==='page')history.replaceState({page:1,first:1},'');
// Changes that never reached the service from this device last time
let saved_=null;try{saved_=JSON.parse(localStorage.getItem(DRAFT))}catch{}
if(saved_?.z?.rounds&&saved_.base?.rounds){Z=merge(saved_.base,saved_.z,Z);titled=!!saved_.titled;$('title').value=Z.title}
draw();status('Saved');
if(saved_&&!same(Z,base)){changed();toast('Changes from last time are back.');$('toast').lastElementChild.hidden=true;setTimeout(()=>{$('toast').lastElementChild.hidden=false},7000)}else unkeep();
if(asked.get('go'))go(asked.get('go'));
})();
