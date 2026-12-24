// The editor: the quiz's settings, rounds and questions, saved as they're changed
(async()=>{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,media,each,filled,art,ART_NAMES}=QZ,{plan,partName,name}=QZ.order;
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
let at=main?'look':Z.rounds.find(own)?.id||'none',back=[],sel=null,withAnswer=false,showSet=false,filmList=null;

// ---- Saving, a moment after each change
let timer,saving=false,again=false,titled=false,stuck=false;
const status=(t,bad)=>{$('saved').textContent=t;$('saved').className=bad?'bad':''};
function changed(){if(stuck)return;status('Saving…');clearTimeout(timer);timer=setTimeout(push,700);todo()}
async function push(){
  if(stuck)return;if(saving){again=true;return}
  saving=true;again=false;
  try{
    const sent=copy(Z),r=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'PUT',headers:auth,body:JSON.stringify({quiz:main?sent:{rounds:sent.rounds.filter(own)},rev,titled})}),o=await r.json();
    if(r.status===409){await fetchNew();again=true}
    else if(r.status===403){stuck=true;status('Your code no longer opens this quiz. Copy anything you’ve just typed, then ask for a new link.',true)}
    else if(o.rev){rev=o.rev;titled=false;settle(sent,o.quiz);if(!again)status('Saved')}
    else throw 0;
  }catch{status('Not saved. Trying again…',true);clearTimeout(timer);timer=setTimeout(push,4000)}
  saving=false;if(again)push();
}
// Takes in what others have changed, and keeps what's been typed here
function settle(was,quiz){
  const now=whole(quiz),before=copy(roundOf()||null),look=Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]);
  Z=merge(was,Z,now);base=copy(now);
  const after=roundOf();
  if(!same(before,after||null))redraw();
  else if(!same(look,Z.rounds.map(r=>[r.id,r.by,r.hid,r.name,r.hid&&r.q.length]))){side();todo();if(at==='people'&&!$('main').contains(document.activeElement))redraw()}
}
let out=gone;
async function fetchNew(quiet){const at=rev,o=await(await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth})).json();if(!o.quiz)throw 0;if(quiet&&(rev!==at||saving||$('saved').textContent!=='Saved'))return;rev=o.rev;out=o.out||[];people=o.masters||[];settle(base,o.quiz)}
const fresh=()=>{if(!document.hidden&&!stuck&&!saving&&!dlg.open&&$('saved').textContent==='Saved')fetchNew(true).catch(()=>{})};
setInterval(fresh,15000);document.addEventListener('visibilitychange',fresh);
addEventListener('beforeunload',e=>{if($('saved').textContent!=='Saved'&&$('saved').textContent)e.preventDefault()});
// Each change can be undone: one step for each box typed in, and for each thing taken out, moved or added
let typing='';
function step(what='',k=''){if(k&&typing===k)return;typing=k;back.push([JSON.stringify([Z,at]),what]);if(back.length>60)back.shift();undoing()}
function undoing(){$('undo').hidden=!back.length;$('undo').textContent=back.length&&back.at(-1)[1]?`Undo ${back.at(-1)[1]}`:'Undo'}
$('undo').onclick=()=>{
  const b=back.pop();if(!b)return;typing='';const [z,a]=JSON.parse(b[0]),now=new Map(Z.rounds.map(r=>[r.id,r]));
  z.rounds=z.rounds.map(r=>{const n=now.get(r.id);return n&&(!own(n)||r.hid)?n:r});Z=z;at=a;undoing();$('title').value=Z.title;sel=null;draw();changed();
};

// ---- Preview
const ch=new BroadcastChannel(`quiz-maker-${CODE}/edit`);let frame=null,clipAt=0;
const slim=m=>m?{k:m.k,id:m.id,from:m.from,len:m.len}:undefined,isClip=m=>m&&m.k!=='pic';
ch.onmessage=e=>{if(e.data.hello&&frame)ch.postMessage({frame})};
function see(f){frame={v:1,title:Z.title,theme:Z.theme,...f};ch.postMessage({frame})}
const roundOf=()=>Z.rounds.find(r=>r.id===at);
function look(){
  const r=roundOf(),T=theme(Z.theme);let bar='';
  if(r){
    const i=Z.rounds.indexOf(r),c=T.pal[(r.c|0)%10],top=`${i+1}. ${r.name||'Round '+(i+1)}`,q=sel&&(sel.g==='bonus'?r.bonus:r[sel.g]?.[sel.i]);
    if(q){
      const b=sel.g==='bonus',m=withAnswer&&q.am?q.am:media(q);
      see({k:'q',c:b?[T.cur[0],'#ffffff']:c,top:b?`Bonus question ${i+1}`:top,i:sel.i,eg:b?'Bonus question':sel.g==='eg'?'Example':undefined,t:q.t||(b?'What is it?':r.ask||''),m:slim(media(q)),am:withAnswer?slim(q.am):undefined,ans:withAnswer?{a:q.a,...(q.n?{n:q.n}:{})}:undefined,...(isClip(m)?{clip:{m:slim(m),play:clipAt}}:{})});
      bar=`<button data-b="q" aria-pressed="${!withAnswer}">Question</button><button data-b="a" aria-pressed="${withAnswer}">With the answer</button>${isClip(m)?`<button data-b="play">${clipAt?'Stop':'Play'}</button>`:''}`;
    }else see({k:'title',c,p:`Round ${i+1}`,h:r.name||`Round ${i+1}`,art:r.art});
  }else if(at==='intro'||at==='extras'){
    const R=QZ.ready(Z).rounds,cfg={...Z.intro,rounds:(R.length?R:Z.rounds).map((r,i)=>({n:r.name||`Round ${i+1}`,c:T.pal[(r.c|0)%10],a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length};
    if(showing==='intro')see({k:'intro',at:showAt,cfg});
    else if(showing==='win')see({k:'win',at:showAt,win:[['The Winners'],['Runners-up'],['Third Place']],cfg});
    else if(showing==='hal')see({k:'hal',at:showAt,name:Z.prank.name,want:Z.prank.want});
    else if(showing==='late'||at==='extras')see({k:'interval',title:Z.interval.title,pic:Z.interval.pic,end:showing==='late'?showAt:Date.now()+Z.interval.mins*60000,lines:heckles()});
    else see({k:'hold'});
    bar=at==='intro'?`<button data-b="intro">${showing==='intro'?'Stop':'Play the opening show'}</button>`:`<button data-b="late">${showing==='late'?'Back to the countdown':'Show the heckles'}</button><button data-b="hal">${showing==='hal'?'Stop':'Play the pretend restart'}</button><button data-b="win">${showing==='win'?'Stop':'Play the winners’ show'}</button>`;
  }else see({k:'hold'});
  $('pvbar').innerHTML=bar;
}
let showing='',showAt=0;
$('pvbar').onclick=e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;if(b==='q'||b==='a'){withAnswer=b==='a';clipAt=0}else if(b==='play')clipAt=clipAt?0:Date.now();else{showing=showing===b?'':b;showAt=Date.now()}look()};
const heckles=()=>(Z.interval.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',`${Z.interval.mins} minutes`).replaceAll('{time}',`${Z.interval.mins} minutes`));

// ---- Side list
const SETS=[['look','Name and look'],['how','How it runs'],['people','Quizmasters'],['intro','Opening show'],['extras','Interval and extras'],['file','Copies and deleting']];
function side(){
  const T=theme(Z.theme);
  $('sets').innerHTML=!main?'':SETS.map(([k,n])=>`<button data-at="${k}" ${at===k?'aria-current="true"':''}>${n}</button>`).join('');
  $('rounds').innerHTML=Z.rounds.map((r,i)=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(filled).length;return `<li><button data-at="${r.id}" ${at===r.id?'aria-current="true"':''}><i style="--c:${c[0]};--t:${c[1]}">${i+1}</i><span>${esc(r.name||(own(r)?'Untitled round':`${person(r.by)}’s round`))}<small>${people.length?`${esc(person(r.by))}: `:''}${n} ${n===1?'question':'questions'}${r.bonus&&filled(r.bonus)?' and a bonus':''}</small></span></button></li>`}).join('');
}
// What's still missing, in words
function gaps(){
  const g=[],say=l=>{const n=l.map(i=>i+1);return n.length===1?`question ${n[0]} has`:`questions ${n.slice(0,-1).join(', ')} and ${n.at(-1)} have`};
  Z.rounds.forEach((r,i)=>{
    const l=r.q.filter(filled),n=r.name||`Round ${i+1}`,add=(t,q)=>g.push({t:`${n}: ${t}`,at:r.id,q});
    if(!own(r)){if(main&&!l.length)g.push({t:`${person(r.by)} hasn’t written any questions yet.`,at:r.id});return}
    const no=r.q.map((q,k)=>filled(q)&&!q.a.trim()?k:-1).filter(k=>k>=0),blank=r.q.map((q,k)=>filled(q)&&!q.t.trim()&&!media(q)?k:-1).filter(k=>k>=0);
    if(!l.length&&!filled(r.bonus))add('no questions yet, so it will be left out.');
    if(no.length)add(`${say(no)} no answer.`,`q/${no[0]}`);
    if(blank.length)add(`${say(blank)} an answer but no question.`,`q/${blank[0]}`);
    if(filled(r.bonus)&&!r.bonus.a.trim())add('the bonus question has no answer.','bonus/0');
  });
  return g;
}
function todo(){const g=gaps();$('todo').innerHTML=g.length?`<b>Still to finish</b>${g.map(x=>`<button data-at="${x.at}" ${x.q?`data-go="${x.q}"`:''}>${esc(x.t)}</button>`).join('')}`:''}
$('side').onclick=e=>{const b=e.target.closest('[data-at]');if(b){open(b.dataset.at);if(b.dataset.go){const q=$('main').querySelector(`[data-q="${b.dataset.go}"]`);q?.scrollIntoView({block:'center'});q?.querySelector('[data-k=a]')?.focus({preventScroll:true})}}};
function open(k){typing='';showSet=false;at=k;sel=null;withAnswer=false;clipAt=0;showing='';draw();$('main').scrollTop=0;if(innerWidth<=760)$('main').scrollIntoView()}
$('all').onclick=()=>$('side').scrollIntoView();$('see').onclick=()=>document.body.classList.toggle('peek',true);$('unsee').onclick=()=>document.body.classList.remove('peek');
$('codes2').onclick=()=>$('codes').click();$('run2').onclick=()=>$('run').click();
$('addr').onclick=async()=>{
  if(!main){const r=QZ.blankR(Z.rounds.length);try{await flush();await ask({op:'more',r});status('Saved');open(r.id)}catch{status('That didn’t get through. Try again.',true)}return}
  step('adding a round');const r=QZ.blankR(Z.rounds.length);Z.rounds.push(r);changed();open(r.id);$('main').querySelector('input')?.focus({preventScroll:true})};

// ---- Pages
const F=(label,path,o={})=>`<div class="f"><label for="f-${path}">${label}</label>${o.area?`<textarea id="f-${path}" data-f="${path}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(o.v)}</textarea>`:`<input id="f-${path}" data-f="${path}" value="${esc(o.v)}" maxlength="${o.max||80}" autocomplete="off" placeholder="${esc(o.ph||'')}" ${o.type?`type="${o.type}" min="${o.min}" max="${o.top}"`:''}>`}${o.hint?`<small>${o.hint}</small>`:''}</div>`;
const tick=(path,on,b,s)=>`<label class="tick"><input type="checkbox" data-f="${path}" ${on?'checked':''}><span><b>${b}</b><span>${s||''}</span></span></label>`;
const radio=(path,v,l)=>`<div class="pick">${l.map(([k,b,s])=>`<label><input type="radio" name="${path}" data-f="${path}" value="${k}" ${String(v)===String(k)?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>`;
function order(){
  const z=QZ.ready(Z);if(!z.rounds.length)return'<p class="hint">Add some questions to see the running order.</p>';
  const P=plan(z);return `<table>${[...new Set(P.map(g=>g.part))].map(n=>`<tr><td><b>${partName(z,P,n)}</b></td><td>${P.filter(g=>g.part===n).map(g=>esc(name(z,g))).join(', then ')}</td></tr>`).join('')}</table>`;
}
const PAGES={
  look:()=>`<h1>Name and look</h1>${F('Name of the quiz','title',{v:Z.title,max:60})}<div class="looks">${Object.entries(THEMES).map(([k,t])=>`<button data-theme-k="${k}" aria-pressed="${Z.theme===k}" style="--a:${t.join[0]};--d:${t.join[1]}"><em style='font-family:${t.fam};font-size:${27*t.fs}px'>${t.n}</em><span>${t.pal.map(p=>`<i style="--c:${p[0]}"></i>`).join('')}</span></button>`).join('')}</div><p class="hint" style="margin-top:14px">The look sets the lettering, the colours for each round, the holding page and the opening show.</p>`,
  how:()=>`<h1>How it runs</h1><fieldset><legend>How teams answer</legend>${radio('answers',Z.answers,[['paper','On paper','You type in the points after marking.'],['phones','On their phones','Teams type answers. Matching ones are ticked for you, and you check the rest.']])}</fieldset>${tick('cams',Z.cams,'Cameras and talking on the quiz page','Everyone can see and hear each other, so you don’t need Zoom. You mute and unmute the players. Each person chooses whether to turn on their camera and microphone.')}<p class="hint" id="vid" role="status">Checking the video service…</p><fieldset><legend>When you go through the answers</legend>${radio('after',Z.after,[[1,'After every round',''],[2,'After every two rounds',''],[3,'After every three rounds',''],[0,'All at the end','']])}</fieldset>${people.length&&Z.answers==='phones'?`<fieldset><legend>When a team’s own quizmaster runs a round</legend>${radio('own',Z.own||'avg',[['avg','Give the team its average','The average of its other rounds, if nobody in the team answers.'],['none','No points','The team misses out on that round.']])}</fieldset>`:''}<div class="sec"><h2>Running order</h2><div id="ord">${order()}</div></div>`,
  people:()=>`<h1>Quizmasters</h1><p class="hint" style="margin-bottom:18px">Give each person a round to write and run. They get their own link, and nobody else can see their questions or answers. That includes you. Someone can have as many rounds as you like, and can add more themselves.</p>
<form id="padd" class="f"><label for="pn">Add a quizmaster</label><div class="row" style="margin:0"><input id="pn" maxlength="30" autocomplete="off" placeholder="Their name" style="flex:1 1 160px;width:auto"><input id="pe" type="email" maxlength="190" autocomplete="off" aria-label="Their email address" placeholder="Their email address, if you have it" style="flex:1 1 230px;width:auto"><button class="solid">Add</button></div><small id="pm" role="status">With an email address, they’re sent an invitation and sign in with it. Without one, copy their link and send it yourself.</small></form>
${people.map(p=>{const l=Z.rounds.map((r,i)=>[r,i]).filter(([r])=>r.by===p.id);return `<div class="who" data-p="${p.id}"><div><b>${esc(p.n)}</b>${p.email?`<span>${esc(p.email)}</span>`:''}${l.map(([r,i])=>`<span>Round ${i+1}${r.name?`, ${esc(r.name)}`:''}: ${r.q.filter(filled).length||'no'} ${r.q.filter(filled).length===1?'question':'questions'} so far</span>`).join('')||'<span>No round yet. Open a round and choose who runs it.</span>'}</div><button class="solid" data-w="link">Copy their link</button><button data-w="more">Give them another round</button>${p.email?'':'<button data-w="email">Invite by email</button>'}<button data-w="key">Make a new link</button>${l.length?'':'<button data-w="remove" class="del">Remove</button>'}</div>`}).join('')}
${out.length?`<div class="sec"><h2>Removed rounds</h2>${out.map(r=>`<div class="who"><div><b>${esc(r.name||`${person(r.by)}’s round`)}</b><span>${esc(person(r.by))}: ${r.q.length} ${r.q.length===1?'question':'questions'}</span></div><button data-back="${r.id}">Put it back</button></div>`).join('')}</div>`:''}
${F('Your name','me',{v:Z.me||'',max:30,hint:'Players see “Over to” and this name when it’s your round.'})}`,
  none:()=>`<h1>No round yet</h1><p>You’ll be able to write your round here once ${esc(Z.me||'the main quizmaster')} gives you one.</p>`,
  intro:()=>{const i=Z.intro;return `<h1>Opening show</h1>${tick('intro.on',i.on,'Start with the opening show','Curtains, music and every round’s name. About 35 seconds, plus any opening words.')}${F('Opening words, before the music','intro.quiet',{area:1,rows:4,v:(i.quiet||[]).join('\n'),ph:'Tonight’s quiz is for Gran,\nwho never once let us win…\nfun!',hint:'One line for each screen, up to six. A short last line, such as “fun!”, bursts out in big letters. Leave it empty to go straight to the music.'})}${F('Who’s here','intro.names',{area:1,rows:3,v:(i.names||[]).join('\n'),ph:'Griffiths,\nFoleys,\nLoughlins…',hint:'After “Ladies and gentlemen”. One on each line, and each pops up in turn.'})}${F('Line after the names','intro.late',{v:i.late,hint:'Leave it empty to skip it.'})}<div class="two">${F('Line above the big word','intro.top',{v:i.top,max:40})}${F('The big word','intro.word',{v:i.word,max:12})}${F('Line below the big word, such as the year','intro.year',{v:i.year,max:12,ph:'2027'})}${F('Closing words','intro.end',{v:i.end,max:40})}</div><p class="hint" style="margin-bottom:8px">The show counts your rounds, questions and bonus questions, then finishes with this:</p><div class="two">${F('Joke count: how many','intro.n',{v:i.n,max:6})}${F('Joke count: of what','intro.what',{v:i.what,max:26})}</div>`},
  extras:()=>{const v=Z.interval,p=Z.prank;return `<h1>Interval and extras</h1>${tick('interval.on',v.on,'Have an interval','A countdown on every screen, with a bell at the end.')}<div class="two">${F('What it’s called','interval.title',{v:v.title,max:40,ph:'Cheese and wine'})}${F('Minutes','interval.mins',{v:v.mins,type:'number',min:1,top:99})}</div><fieldset><legend>Picture</legend><div class="pick">${[['tea','Tea and biscuits'],['cheese','Cheese and wine'],['popcorn','Popcorn']].map(([k,n])=>`<label><input type="radio" name="ipic" data-f="interval.pic" value="${k}" ${v.pic===k?'checked':''}><b>${n}</b></label>`).join('')}</div></fieldset><div class="f"><label for="f-ia">When</label><select id="f-ia" data-f="interval.after"><option value="0">Halfway through</option>${Z.rounds.slice(0,-1).map((r,i)=>`<option value="${i+1}" ${+v.after===i+1?'selected':''}>After round ${i+1}${r.name?`, ${esc(r.name)}`:''}</option>`).join('')}</select></div>${F('Heckles when time’s up','interval.lines',{area:1,rows:6,v:(v.lines||[]).join('\n'),hint:'One line each. They take turns, three seconds each, until you carry on. {Time} or {time} becomes the length, such as “Five minutes”.'})}<div class="sec"><h2>Pretend restart</h2>${tick('prank.on',p.on,'Give me the pretend restart button','In the interval, you can pretend to restart the quiz. The computer refuses, sings Daisy Bell and breaks down.')}<div class="two">${F('It says: I’m afraid I can’t do that,','prank.name',{v:p.name,max:30})}${F('Then it says','prank.want',{v:p.want,max:50})}</div></div><div class="sec"><h2>Winners’ show</h2>${tick('win.on',Z.win.on,'Finish with the winners’ show','Third, second, then the winning team’s name in lights, before the final leaderboard.')}</div>`},
  file:()=>`<h1>Copies and deleting</h1><div class="f"><b>Save a copy as a file</b><small>Holds the questions with their pictures, sounds and clips. Open it from the quizmasters’ page to make another quiz from this one.${Z.rounds.some(r=>r.hid)?' Rounds that belong to other quizmasters are left out.':''}</small><div class="row"><button id="copy">Save a copy</button><span id="copym" role="status"></span></div></div><div class="f"><b>Delete this quiz</b><small>Its code stops working and its questions, pictures and scores are removed for good. Save a copy first if you might want it again.</small><div class="row"><button id="kill" class="del">Delete the quiz</button></div></div>`
};
const mediaBox=(q,g,i)=>{const m=media(q);return m?`<button class="m has" data-m="${g}/${i}" aria-label="Change the ${({pic:'picture',sound:'sound',video:'clip',film:'film clip'})[m.k]}">${m.k==='pic'?`<img src="${QZ.src(CODE,m)}" alt="">`:`${({sound:'Sound',video:'Video clip',film:'Film clip'})[m.k]}${m.name?`<br>${esc(m.name).slice(0,28)}`:''}`}</button>`:`<button class="m" data-m="${g}/${i}">Add a picture, sound or clip</button>`};
const card=(q,g,i,n)=>`<div class="q" data-q="${g}/${i}"><b>${g==='q'?i+1:''}</b><div class="in"><textarea rows="1" data-k="t" maxlength="400" placeholder="Question" aria-label="Question">${esc(q.t)}</textarea><input data-k="a" maxlength="160" autocomplete="off" placeholder="Answer" aria-label="Answer" value="${esc(q.a)}"><input data-k="n" maxlength="160" autocomplete="off" placeholder="Extra note with the answer" aria-label="Extra note with the answer" value="${esc(q.n||'')}"></div>${mediaBox(q,g,i)}<div class="t"><label>Points <select data-k="p" aria-label="Points">${[.5,1,2,3,4,5,10].map(p=>`<option ${(+q.p||1)===p?'selected':''}>${p}</option>`).join('')}</select></label><button data-am="${g}/${i}">${q.am?'Change the answer’s picture':'Picture with the answer'}</button>${g==='q'?`<button data-up="${i}" ${i?'':'disabled'} aria-label="Move question ${i+1} up">Up</button><button data-dn="${i}" ${i<n-1?'':'disabled'} aria-label="Move question ${i+1} down">Down</button>`:''}<button data-x="${g}/${i}" class="del">Remove</button></div></div>`;
const chooser=r=>people.length&&main?`<div class="f"><label for="by">Who runs this round</label><select id="by">${[['main','You'],...people.map(p=>[p.id,p.n])].map(([k,n])=>`<option value="${k}" ${(r.by||'main')===k?'selected':''}>${esc(n)}</option>`).join('')}</select><small>${own(r)?'Give it to someone else and its questions are hidden from you.':'Choose You to take it over. You’ll see its questions and answers.'}</small></div>`:'';
const moves=(r,i)=>`<div class="row"><button data-rup ${i?'':'disabled'}>Move round up</button><button data-rdn ${i<Z.rounds.length-1?'':'disabled'}>Move round down</button>${own(r)?'<button id="dupr">Copy this round</button>':''}<button id="delr" class="del">Remove this round</button></div>`;
function roundPage(r){
  const i=Z.rounds.indexOf(r),T=theme(Z.theme),c=T.pal[(r.c|0)%10],pics=r.q.some(media);
  if(!own(r)){const n=r.q.length;return `<h1>Round ${i+1}${r.name?`: ${esc(r.name)}`:''}</h1><div class="shut"><b>${esc(person(r.by))} is running this round</b><p>${n?`${n} ${n===1?'question':'questions'} written so far.`:'Nothing written yet.'} The questions and answers are hidden${main?' from you':''} until they’re asked.</p></div>${chooser(r)}${main?moves(r,i):''}`}
  return `<h1>Round ${i+1}</h1>${people.length||!main?'<p class="only">Only you can see these questions and answers.</p>':''}${F('Name of the round','name',{v:r.name,max:60,ph:'Food and drink'})}${chooser(r)}
<div class="sec first"><h2>Questions</h2><div class="row"><button id="paste">Paste in a list</button><button id="many">Add several pictures</button><input id="manyf" type="file" accept="image/*" multiple hidden><span id="manym" role="status"></span></div>${pics||r.ask?F('Question for pictures or clips that have none of their own','ask',{v:r.ask,max:120,ph:'Who is this?'}):''}<div id="qs">${r.q.map((q,k)=>card(q,'q',k,r.q.length)).join('')}</div><div class="row"><button id="addq" class="solid">Add a question</button></div></div>
<div class="sec"><h2>Bonus question after this round</h2><p class="hint">One extra question on its own screen, such as naming a film from a clip. Bonus points have their own column in the scores.</p>${r.bonus?card(r.bonus,'bonus',0):'<div class="row"><button id="addb">Add a bonus question</button></div>'}</div>
<details class="sec" id="rset" ${showSet?'open':''}><summary><h2>Round settings</h2><span class="hint">How you ask it, colour, picture and examples</span></summary>
<fieldset><legend>How you ask it</legend>${radio('show',each(r)?'each':r.show,[['theme','Read the questions out',pics?'Not available, because a question in this round has a picture, sound or clip.':'Players see only the name of the round, unless you choose to show the questions.'],['each','Show one question at a time','Each question has its own screen.']]).replace('value="theme"',`value="theme" ${pics?'disabled':''}`)}</fieldset>
${tick('late',r.late,'Keep this round open to the end','Players can look back at its questions during the quiz, and you give the answers before the final scores.')}
<fieldset><legend>Colour</legend><div class="sw">${T.pal.map((p,k)=>`<button data-c="${k}" aria-label="Colour ${k+1}" aria-pressed="${k===(r.c|0)%10}" style="--c:${p[0]};--t:${p[1]}">Aa</button>`).join('')}</div></fieldset>
<fieldset><legend>Picture for the round</legend><div class="sw icons" style="--c:${c[0]}">${ART_NAMES.map((n,k)=>`<button data-art="${k}" aria-label="${n}" title="${n}" aria-pressed="${k===r.art}">${art(k)}</button>`).join('')}</div></fieldset>
<h3>Examples</h3><p class="hint">Shown before the questions, with a button to reveal the answer. Useful for puzzles.</p>${r.eg.map((q,k)=>card(q,'eg',k)).join('')}<div class="row"><button id="addeg">Add an example</button></div></details>
${main?`<div class="sec">${moves(r,i)}</div>`:Z.rounds.filter(own).length>1?'<div class="row sec"><button id="delr" class="del">Remove this round</button></div>':''}`;
}
function draw(){const r=roundOf();if(!r&&(!PAGES[at]||(!main&&at!=='none')))at=main?'look':Z.rounds.find(own)?.id||'none';$('main').innerHTML=r?roundPage(r):PAGES[at]();if($('rset'))$('rset').ontoggle=()=>{showSet=$('rset').open};side();look();todo();video()}
let vidSays;
async function video(){
  if(!$('vid'))return;
  if(!vidSays)try{
    const v=await(await fetch(`${API}/api/video?code=${CODE}`,{headers:auth})).json();
    vidSays=v.video==='on'?'Video service: ready.':v.video==='off'?`Video service: not switched on. ${!v.id&&!v.secret?'The App ID and App Secret are':v.id?'The App Secret is':'The App ID is'} missing.`:v.video?`Video service: Cloudflare refused the App ID and App Secret (${v.why}).`:'';
  }catch{}
  if($('vid'))$('vid').textContent=vidSays||'The video service couldn’t be checked.';
}
const find=p=>{const [g,i]=p.split('/'),r=roundOf();return g==='bonus'?r.bonus:r[g][+i]};
// Redraws the page without losing the place
function redraw(focus){const s=$('main').scrollTop,a=document.activeElement,k=a&&$('main').contains(a)&&(a.dataset.k?`[data-q="${a.closest('[data-q]').dataset.q}"] [data-k=${a.dataset.k}]`:a.id&&a.id.startsWith('f-')?`[id="${a.id}"]`:''),c=k&&a.selectionStart;draw();$('main').scrollTop=s;if(!focus&&k){const e=$('main').querySelector(k);e?.focus({preventScroll:true});try{e?.setSelectionRange(c,c)}catch{}}if(focus)$('main').querySelector(focus)?.focus()}

$('main').addEventListener('input',e=>{
  const t=e.target,f=t.dataset.f,k=t.dataset.k,r=roundOf();
  if(k||f)step('',`${at}/${k?t.closest('[data-q]').dataset.q+'/'+k:f}`);
  if(k){const q=find(t.closest('[data-q]').dataset.q);if(k==='p')q.p=+t.value;else q[k]=t.value;changed();side();look();return}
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
$('main').addEventListener('focusin',e=>{const q=e.target.closest('[data-q]');if(!q)return;const [g,i]=q.dataset.q.split('/');if(sel&&sel.g===g&&sel.i===+i)return;sel={g,i:+i};withAnswer=false;clipAt=0;look()});
$('main').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset.k)return;
  const p=e.target.closest('[data-q]').dataset.q,[g,i]=p.split('/');e.preventDefault();
  if(e.target.dataset.k==='t')return $('main').querySelector(`[data-q="${p}"] [data-k=a]`).focus();
  if(g!=='q')return;const r=roundOf();if(+i===r.q.length-1){step('adding a question');r.q.push(QZ.blankQ());changed();redraw()}
  $('main').querySelector(`[data-q="q/${+i+1}"] [data-k=t]`)?.focus();
});
$('main').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,r=roundOf(),move=(l,i,j)=>{[l[i],l[j]]=[l[j],l[i]]};
  if(d.w)return peopleClick(b.closest('[data-p]').dataset.p,d.w,b);
  if(d.themeK){step();Z.theme=d.themeK;changed();draw()}
  else if(d.c){step();r.c=+d.c;changed();redraw(`[data-c="${d.c}"]`)}
  else if(d.art){step();r.art=+d.art;changed();$('main').querySelectorAll('[data-art]').forEach(x=>x.setAttribute('aria-pressed',x===b));look()}
  else if(d.m)pickMedia(d.m,'m');else if(d.am)pickMedia(d.am,'am');
  else if(d.up){step();move(r.q,+d.up,+d.up-1);changed();redraw(`[data-up="${+d.up-1}"]`)}
  else if(d.dn){step();move(r.q,+d.dn,+d.dn+1);changed();redraw(`[data-dn="${+d.dn+1}"]`)}
  else if(d.x){step('remove');const [g,i]=d.x.split('/');if(g==='bonus')r.bonus=null;else r[g].splice(+i,1);sel=null;changed();redraw()}
  else if('rup'in d||'rdn'in d){step('move');const i=Z.rounds.indexOf(r);move(Z.rounds,i,i+('rup'in d?-1:1));changed();redraw()}
  else if(b.id==='addq'){step('adding a question');r.q.push(QZ.blankQ());changed();redraw(`[data-q="q/${r.q.length-1}"] textarea`)}
  else if(b.id==='addeg'){step('adding an example');r.eg.push(QZ.blankQ());changed();redraw(`[data-q="eg/${r.eg.length-1}"] textarea`)}
  else if(b.id==='addb'){step('adding a bonus');r.bonus=QZ.blankQ();changed();redraw('[data-q="bonus/0"] textarea')}
  else if(b.id==='dupr'){step();const c=JSON.parse(JSON.stringify(r));c.id=QZ.id();c.name=c.name?c.name+' (copy)':'';Z.rounds.splice(Z.rounds.indexOf(r)+1,0,c);changed();open(c.id)}
  else if(b.id==='delr'&&!main)dialog(`<h2>Remove ${esc(r.name||'this round')}?</h2><p>It’s left out of the quiz. ${esc(person('main'))} can put it back.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{try{await flush();await ask({op:'drop',round:r.id});status('Saved');dlg.close();open(Z.rounds.find(own)?.id||'none')}catch{$('yes').textContent='That didn’t work. Try again'}}});
  else if(b.id==='delr'){
    const go=()=>{step('remove');const i=Z.rounds.indexOf(roundOf());if(!own(r))out=[...out,r];Z.rounds.splice(i,1);changed();open(Z.rounds[Math.max(0,i-1)]?.id||'look')};
    if(own(r))go();else dialog(`<h2>Remove ${esc(person(r.by))}’s round?</h2><p>It’s left out of the quiz. You can put it back from the Quizmasters page.</p><div class="row"><button id="yes" class="del">Remove it</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=()=>{dlg.close();go()}});
  }
  else if(d.back){const x=out.find(x=>x.id===d.back);out=out.filter(y=>y!==x);if(x&&!Z.rounds.some(y=>y.id===x.id)){step();Z.rounds.push(x);changed();redraw()}}
  else if(b.id==='paste')pasteList(r);
  else if(b.id==='many')$('manyf').click();
  else if(b.id==='copy')saveCopy();
  else if(b.id==='kill')dialog(`<h2>Delete “${esc(Z.title)}”?</h2><p>This can’t be undone. The players’ code ${CODE} stops working.</p><div class="row"><button class="del" id="yes">Delete it for good</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{const o=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'DELETE',headers:auth}).catch(()=>null);if(!o?.ok){$('yes').textContent='That didn’t work. Try again';return}stuck=true;status('');try{localStorage.setItem('quiz-maker-mine',JSON.stringify(JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]').filter(q=>q.code!==CODE)))}catch{}location.href='quizmasters.html'}});
};

// ---- Dialogs
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
const typed=()=>[...dlg.querySelectorAll('textarea')].some(t=>t.value.trim());
dlg.onclick=e=>{if((e.target===dlg&&!typed())||e.target.closest('[data-close]'))dlg.close()};
dlg.addEventListener('cancel',e=>{if(typed())e.preventDefault()});
dlg.addEventListener('close',()=>{dlg.innerHTML=''});
$('codes').onclick=()=>{const u=new URL('./',location.href).href.split('#')[0]+'#'+CODE;dialog(`<h2>Codes</h2><dl><dt>Players’ code</dt><dd>${CODE}</dd></dl><p>To open this quiz on another device, sign in there with the same email address.</p><div class="row"><button id="cpl" class="solid">Copy players’ link</button><button data-close>Close</button></div>`,()=>{$('cpl').onclick=()=>clip($('cpl'),u)})};
async function clip(b,t){const was=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{dialog(`<h2>Copy this</h2><textarea rows="3" readonly>${esc(t)}</textarea><div class="row"><button data-close>Close</button></div>`)}setTimeout(()=>{b.textContent=was},3000)}

// ---- Other quizmasters
const ask=async b=>{const r=await fetch(`${API}/api/masters?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify(b)}),o=await r.json();if(!o.masters)throw 0;people=o.masters;rev=o.rev;settle(base,o.quiz);return o};
const flush=async()=>{clearTimeout(timer);for(let i=0;i<40&&(saving||$('saved').textContent!=='Saved');i++){if(!saving)await push();else await new Promise(r=>setTimeout(r,150))}};
const signIn=new URL('quizmasters.html',location.href).href,linkOf=p=>`${signIn}#${CODE}-${p.key}`,mailbox=t=>/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(t);
$('main').addEventListener('submit',async e=>{
  e.preventDefault();if(e.target.id!=='padd')return;const n=$('pn').value.trim();if(!n)return $('pn').focus();
  $('pm').textContent='Adding…';
  try{
    const had=new Set(people.map(p=>p.id));const e=$('pe').value.trim();if(e&&!mailbox(e)){$('pm').textContent='That email address doesn’t look right.';return}
    await flush();const o=await ask({op:'add',n,email:e,page:signIn});const p=people.find(p=>!had.has(p.id));
    // An empty round nobody has started is used first
    let r=Z.rounds.find(r=>own(r)&&!r.name&&!r.q.some(filled)&&!filled(r.bonus));if(!r){r=QZ.blankR(Z.rounds.length);Z.rounds.push(r)}
    r.by=p.id;back=[];undoing();changed();await flush();draw();$('pm').textContent=!e?`${n} is added. Copy their link and send it to them.`:o.sent?`${n} is added, and an invitation is on its way to ${e}.`:`${n} is added and can sign in with ${e}, but the invitation couldn’t be emailed. Copy their link and send it to them.`;$('pn').focus();
  }catch{$('pm').textContent='That didn’t get through. Try again.'}
});
function peopleClick(id,what,b){
  const p=people.find(p=>p.id===id);if(!p)return;
  if(what==='link')return clip(b,linkOf(p));
  if(what==='more'){step('adding a round');Z.rounds.push({...QZ.blankR(Z.rounds.length),by:id});changed();return redraw()}
  if(what==='email')return dialog(`<h2>Invite ${esc(p.n)} by email</h2><div class="f"><label for="ie">Their email address</label><input id="ie" type="email" maxlength="190" autocomplete="off"></div><p class="say" role="status"></p><div class="row"><button id="yes" class="solid">Send the invitation</button><button data-close>Cancel</button></div>`,()=>{$('yes').onclick=async()=>{const e=$('ie').value.trim(),s=dlg.querySelector('.say');if(!mailbox(e)){s.textContent='That email address doesn’t look right.';return}s.textContent='Sending it…';try{const o=await ask({op:'email',id,email:e,page:signIn});if(o.sent){dlg.close();draw()}else s.textContent=`${p.n} can sign in with that address, but the invitation couldn’t be emailed. Copy their link and send it to them.`}catch{s.textContent='That didn’t get through. Try again.'}}});
  const go=async()=>{try{await ask({op:what,id});dlg.close();draw()}catch{$('yes').textContent='That didn’t work. Try again'}};
  dialog(what==='key'?`<h2>Make a new link for ${esc(p.n)}?</h2><p>The link they have now stops working. Their questions are kept.</p><div class="row"><button id="yes" class="solid">Make a new link</button><button data-close>Cancel</button></div>`:`<h2>Remove ${esc(p.n)}?</h2><p>Their link stops working.</p><div class="row"><button id="yes" class="del">Remove</button><button data-close>Cancel</button></div>`,()=>{$('yes').onclick=go});
}
$('main').addEventListener('change',async e=>{
  if(e.target.id!=='by')return;const r=roundOf(),to=e.target.value;
  const go=async()=>{status('Saving…');try{await flush();await ask({op:'give',round:r.id,to});back=[];undoing();status('Saved');dlg.close();draw()}catch{status('That didn’t get through. Try again.',true);draw()}};
  if(own(r)||to!=='main')return go();
  dialog(`<h2>Take over this round?</h2><p>You’ll see its questions and answers, and ${esc(person(r.by))} won’t be able to change it any more.</p><div class="row"><button id="yes" class="solid">Take it over</button><button data-close>Leave it with ${esc(person(r.by))}</button></div>`,()=>{$('yes').onclick=go});dlg.addEventListener('close',()=>draw(),{once:true});
});

// Questions pasted from a document or spreadsheet
function parse(text){
  const out=[],num=/^(?:q(?:uestion)?\s*)?(\d{1,3})\s*[.):\t-]\s*/i,L=text.replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(Boolean);
  // Numbers at the start are taken off only when they count up from one
  const ns=L.slice(0,(L.findIndex(l=>/^answers?\s*:?$/i.test(l))+1||L.length+1)-1).map(l=>num.exec(l)).filter(Boolean).map(m=>+m[1]),counted=ns.length>0&&ns.every((n,i)=>n===i+1);
  if(/^(?:no\.?|number|#)?\s*\|?\s*questions?\s*[\t|,]\s*answers?/i.test(L[0]||''))L.shift();
  // A list of answers underneath, in the same order
  const cut=L.findIndex((l,i)=>i&&/^answers?\s*:?$/i.test(l)),tail=cut>0?L.splice(cut).slice(1):[];
  let open=false;
  for(let l of L){
    const an=/^(?:a|ans|answer)\s*[:.)-]\s*(.+)$/i.exec(l);if(an&&out.length&&!out.at(-1).a){out.at(-1).a=an[1].trim();open=false;continue}
    const numbered=counted&&num.test(l);
    if(open&&!numbered&&!l.includes('?')&&!/\t|\|/.test(l)){out.at(-1).a=l;open=false;continue}
    if(numbered)l=l.replace(num,'');l=l.replace(/^q\s*[:.)]\s*/i,'');
    let p=l.split(/\t+|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
    if(p.length===1){const m=/^(.*\?["”’)]?)\s*(?:[-–—:=]\s*)?(\S.*)$/.exec(l)||(!l.includes('?')&&/^(.+)\s[-–—]\s+(\S.*)$/.exec(l));if(m)p=[m[1],m[2]]}
    out.push({t:p[0]||'',a:p[1]||'',n:p[2]||''});open=!p[1]&&(numbered||/\?["”’)]?$/.test(l));
  }
  tail.forEach((l,i)=>{const m=num.exec(l),q=out[m?m[1]-1:i];if(q&&!q.a)q.a=m?l.replace(num,''):l});
  for(const q of out)q.a=q.a.replace(/^[,;:]\s*/,'').replace(/^\((.*)\)$/,'$1').trim();
  return out;
}
function pasteList(r){
  dialog(`<h2>Paste in a list</h2><p class="hint">Put each question on its own line, with the answer after the question mark or on the line below. You can also copy two columns from a spreadsheet.</p><div class="f" style="margin-top:10px"><textarea id="pt" rows="8" aria-label="Questions" placeholder="Which country does halloumi come from? Cyprus&#10;What is the capital of Peru?&#10;Lima"></textarea></div><div id="pr"></div><div class="row"><button id="pok" class="solid" disabled>Add them</button><button data-close>Cancel</button></div>`,()=>{
    let l=[];$('pt').focus();
    $('pt').oninput=()=>{l=parse($('pt').value);$('pr').innerHTML=l.length?`<table>${l.slice(0,60).map((q,i)=>`<tr><td>${i+1}</td><td>${esc(q.t)}</td><td>${q.a?`<b>${esc(q.a)}</b>`:'<span class="del">No answer</span>'}</td></tr>`).join('')}</table>`:'';$('pok').disabled=!l.length;$('pok').textContent=l.length?`Add ${l.length} ${l.length===1?'question':'questions'}`:'Add them'};
    $('pok').onclick=()=>{step();r.q=[...r.q.filter(filled),...l];changed();dlg.close();redraw()};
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
  step();r.q=r.q.filter(filled);let n=0,bad=0;
  for(const f of files){$('manym')&&($('manym').textContent=`Adding ${++n} of ${files.length}…`);try{const id=await picture(f);r.q.push({t:'',a:/^(img|dsc|image|photo|screenshot|pxl)?[\s_-]*\d*$/i.test(plain(f.name))?'':plain(f.name),n:'',m:{k:'pic',id}})}catch{bad++}}
  changed();if(roundOf()===r)redraw();if(bad&&$('manym'))$('manym').textContent=`${bad} couldn’t be added`;
});
// A picture dropped or pasted on a question goes straight in
const card_=e=>e.target.closest?.('[data-q]');
async function put(el,file){const p=el.dataset.q,q=find(p);status('Adding the picture…');try{const id=await picture(file);step();q.m={k:'pic',id};changed();redraw()}catch(x){status(x.message,true)}}
$('main').addEventListener('dragover',e=>{if(card_(e)&&[...e.dataTransfer.items].some(i=>i.kind==='file')){e.preventDefault();card_(e).classList.add('drop')}});
$('main').addEventListener('dragleave',e=>card_(e)?.classList.remove('drop'));
$('main').addEventListener('drop',e=>{const c=card_(e),f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}c?.classList.remove('drop')});
$('main').addEventListener('paste',e=>{const c=card_(e),f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}});

let tab='pic';
function pickMedia(p,key){
  const q=find(p),had=q[key],tabs=key==='am'?[['pic','Picture']]:[['pic','Picture'],['sound','Sound'],['video','My own video'],['film','Film clip from our list']];
  if(key==='am')tab='pic';else if(had)tab=had.k;
  let file=null,url='',busy=false;
  const done=m=>{q[key]=m;if(m)changed();else{delete q[key];changed()}dlg.close();withAnswer=key==='am';redraw()};
  const say=t=>{const s=dlg.querySelector('.say');if(s)s.textContent=t};
  const body=async()=>{
    URL.revokeObjectURL(url);file=null;
    dlg.innerHTML=`<h2>${key==='am'?'Picture with the answer':'Picture, sound or clip'}</h2>${tabs.length>1?`<div class="tabs">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div>`:''}<div id="mb"></div><p class="say" role="status"></p><div class="row">${had?'<button id="mx" class="del">Remove what’s there</button>':''}<button data-close>Cancel</button></div>`;
    if(had)$('mx').onclick=()=>{step();done(null)};
    dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(busy)return;tab=b.dataset.tab;body()});
    if(tab==='film'){
      $('mb').innerHTML='<p>Getting the list…</p>';
      try{filmList||=(await(await fetch(`${API}/api/films?code=${CODE}`,{headers:auth})).json()).films}catch{$('mb').innerHTML='<p>The list didn’t load. Close this and try again.</p>';return}
      if(tab!=='film'||!$('mb'))return;
      $('mb').innerHTML=`<video id="fv" controls playsinline hidden></video><div class="films">${filmList.map((f,i)=>`<button data-film="${i}">${esc(f[1])} (${f[2]})<span>${esc(f[3])}</span></button>`).join('')}</div><div class="row"><button id="fok" class="solid" hidden>Use this clip</button></div>`;
      let f=null;
      $('mb').querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{f=filmList[+b.dataset.film];$('fv').hidden=$('fok').hidden=false;$('fv').src=QZ.src(CODE,{k:'film',id:f[0]});$('fv').play().catch(()=>{});$('fok').textContent=`Use ${f[1]}`;$('fv').scrollIntoView({block:'nearest'})});
      $('fok').onclick=()=>{if(!q.t.trim()&&(p.startsWith('bonus')||!roundOf().ask))q.t='Name the film';if(!q.a.trim()){q.a=f[1];q.n=String(f[2])}done({k:'film',id:f[0],name:f[1]})};
      return;
    }
    const kind=({pic:'image/*',sound:'audio/*,video/*',video:'video/*'})[tab];
    $('mb').innerHTML=`<input id="mf" type="file" accept="${kind}" hidden><button id="mc" class="solid">Choose a ${({pic:'picture',sound:'sound or music file',video:'video'})[tab]}</button><div id="mt"></div>`;
    $('mc').onclick=()=>$('mf').click();
    $('mf').onchange=async()=>{
      file=$('mf').files[0];if(!file)return;const k=tab;say('');
      if(k==='pic'){busy=true;say('Adding it…');try{const id=await picture(file);step();done({k:'pic',id})}catch(x){busy=false;say(x.message)}return}
      url=URL.createObjectURL(file);
      $('mt').innerHTML=`<${k==='sound'?'audio':'video'} id="mv" src="${url}" controls playsinline></${k==='sound'?'audio':'video'}><div class="two"><div class="f"><label for="ms">Start at (seconds)</label><input id="ms" type="number" min="0" step="0.5" value="0"></div><div class="f"><label for="ml">Length (seconds)</label><input id="ml" type="number" min="1" max="90" step="1" value="20"></div></div><div class="row"><button id="mh">Start from where it’s playing</button><button id="mp">Hear the piece</button><button id="mk" class="solid">Use this piece</button></div>`;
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
            if(!window.QuizCut)await new Promise((y,n)=>{const s=document.createElement('script');s.src='cut.js?v=ab1ade4b5c';s.onload=y;s.onerror=n;document.head.append(s)});
            const blob=await QuizCut(file,k,from,len,p=>say(`Cutting out the piece: ${Math.round(p*100)}%`));say('Adding it…');m={k,id:await upload(blob)};
          }catch(x){
            // A browser that can't cut it: the whole file goes in, and only the piece is played
            if(x.message&&/^(That|This)/.test(x.message))throw x;
            if(!/^(audio\/|video\/(mp4|webm|quicktime))/.test(file.type)||file.size>38e6)throw new Error('This browser can’t shorten that file, and it’s too big to add whole. Try Chrome on a computer, or a smaller file.');
            say('Adding it…');m={k,id:await upload(file),from,len};
          }
          m.name=plain(file.name).slice(0,60);step();done(m);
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
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'quiz-maker',quiz:{...Z,rounds:Z.rounds.filter(own).map(r=>({...r,by:undefined}))},files})],{type:'application/json'}));a.download=(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')+'.json';a.click();say('Saved to your downloads');
  }catch{say('That didn’t get through. Try again.')}
}

$('title').value=Z.title;$('title').oninput=()=>{step('','title');Z.title=$('title').value;titled=true;changed();look()};
try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:CODE,key:KEY,title:Z.title,...(main?{}:{n:person(role)})},...l.filter(q=>q.code!==CODE||q.key!==KEY)]))}catch{}
document.title=`Edit: ${Z.title}`;$('run').href=main?`run.html#${CODE}-${KEY}`:`./#${CODE}`;if(!main){$('run').textContent=$('run2').textContent='Join the quiz';$('title').readOnly=true;$('sidet').hidden=true}$('run').onclick=async e=>{if($('saved').textContent==='Saving…'){e.preventDefault();clearTimeout(timer);await push();location.href=$('run').href}};
for(const t of Object.values(THEMES)){const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${t.font}&text=${encodeURIComponent(t.n)}&display=swap`;document.head.append(l)}
$('lock').hidden=true;$('bar').hidden=$('app').hidden=false;
$('pv').firstElementChild.src=`./?preview=${CODE}/edit`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
draw();status('Saved');
})();
