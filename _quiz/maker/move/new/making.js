(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='70304bbd79'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('70304bbd79'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Shared by the editor and the quizmasters' page: starting a quiz, kinds of round, the running order as a list, multiple choice, how long a quiz takes, dates and places, sheets to print and copying a quiz
{
const {esc,media,filled,each,ready,src,API}=QZ,safe=(f,no)=>{try{return f()??no}catch{return no}};
const secs=m=>!m||m.k==='pic'?0:+m.secs||+m.len||20;
// About how many minutes a quiz takes, from its rounds and settings
function length(z){
  let s=0;const R=ready(z).rounds,per=z.after>0?z.after:Math.max(1,R.length);
  // A quiz that runs itself keeps to its own times, unless a round has a time of its own
  const u=z.auto?.on?z.auto:null,self=(r,q)=>(+u.read||5)+(+r.rules?.secs||(+u.think||20)*(1+(QZ.partsOf(q)-1)*.08))+(+u.tell||7)+secs(media(q))+extra(q);
  for(const r of R)s+=u?20+[...r.q,...(r.bonus?[r.bonus]:[])].reduce((n,q)=>n+self(r,q),0):roundLength(r)+r.q.length*(r.rules?.now?8:each(r)?22:18)+(r.bonus?25:0);
  if(!R.length)return 0;
  s+=(u?20:Math.ceil(R.length/per)*120)+(z.intro?.on?60:0)+(z.win?.on?60:0)+(z.interval?.on?(+z.interval.mins||0)*60:0);
  return Math.max(5,Math.round(s/300)*5);
}
// Seconds a newer kind of question adds: its parts, a vote, or a team's turn
const extra=q=>q?.y?safe(()=>(QZ.stages(q)-1)*12+(QZ.phases(q).length-1)*35+(QZ.kindOf(q).secret?40:0),0):0;
// Seconds to ask one round
function roundLength(r){const l=r.q.filter(filled),e=each(r);return 40+l.reduce((n,q)=>n+(e?55:48)+secs(media(q))+extra(q),0)+(r.eg||[]).filter(filled).length*40+(filled(r.bonus)?75+secs(media(r.bonus)):0)}
const spell=m=>{const h=m/60|0,n=m%60;return[h?`${h} ${h===1?'hour':'hours'}`:'',n?`${n} ${n===1?'minute':'minutes'}`:''].filter(Boolean).join(' ')||'less than a minute'};

// ---- Dates, in the person's own time zone
const clock=d=>{const h=d.getHours(),m=d.getMinutes();return `${h%12||12}${m?'.'+String(m).padStart(2,'0'):''}${h<12?'am':'pm'}`};
const day=d=>{const n=new Date();return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',...(d.getFullYear()!==n.getFullYear()&&Math.abs(d-n)>150*864e5?{year:'numeric'}:{})}).replace(',','')};
const when=ms=>{const d=new Date(+ms);return `${day(d)} at ${clock(d)}`};
// How far off a time is, in whole days
const away=ms=>{const a=new Date(),b=new Date(+ms),n=Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':n>0?`In ${n} days`:`${-n} days ago`};

// ---- Multiple choice. `o` holds the options once there are two or more different ones and the right one is chosen. Until then they wait in `mc`
const choices=q=>q?.mc?.l?q.mc:q?.o?.length?{l:q.o,i:q.o.indexOf(q.a)}:null;
function choose(q,l,i){
  const c=l.map(x=>x.trim()),f=c.filter(Boolean),a=i>=0&&c[i]||'',ok=a&&f.length>1&&new Set(f.map(x=>x.toLowerCase())).size===f.length;
  q.a=a;if(ok)q.o=f;else delete q.o;
  if(ok&&f.length===l.length&&l.every((x,k)=>x===c[k]))delete q.mc;else q.mc={l:[...l],i};
  return q;
}
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};

// ---- Sheets to print. A round that belongs to someone else is only ever a number of lines
const LET='ABCDEF';
// What a question has on a team's sheet: a line, a box, nothing to write, or its kind's own lines
const slot=(q,n,code)=>{const h=q.y&&!q.hid?safe(()=>QZ.kindOf(q).sheet?.(q,{code}),'line'):'line';return h==='box'?`<li class="bx"><b>${n}</b><i></i></li>`:h==='none'?`<li class="no"><b>${n}</b><span>Answered on the page</span></li>`:!h||h==='line'?`<li><b>${n}</b><i></i></li>`:`<li class="own"><b>${n}</b><div>${h}</div></li>`};
function teamSheet(z,code){
  const R=ready(z).rounds;
  return `<section class="a4"><header><h1>${esc(z.title)}</h1><p class="team"><span>${['people','mix'].includes(z.sides)?'Name':'Team'}</span><i></i></p></header><div class="rounds">${R.map((r,i)=>`<div class="rd"><h2><b>${i+1}</b>${esc(r.name||`Round ${i+1}`)}</h2><ol>${r.q.map((q,k)=>slot(q,k+1,code)).join('')}${r.bonus?slot(r.bonus,'Bonus',code):''}</ol><p class="pts"><span>Points</span><i></i></p></div>`).join('')}</div></section>`;
}
const line=(z,q,n,code,ask)=>{const m=media(q),o=q.o?.length?q.o:null;return `<li><b class="n">${n}</b><div><p class="ask">${m?.k==='pic'?`<img src="${src(code,m)}" alt="">`:''}<span>${esc(q.t||ask||(m?'What is it?':''))}${m&&m.k!=='pic'?` <em>${({sound:'Sound',video:'Clip',film:'Film clip'})[m.k]}${m.name?`: ${esc(m.name)}`:''}</em>`:''}</span></p>${o?`<p class="os">${o.map((x,i)=>`<span class="${x===q.a?'yes':''}">${LET[i]}. ${esc(x)}</span>`).join('')}</p>`:''}<p class="ansr">${o?'':`<strong>${q.a?esc(q.a):'No answer yet'}</strong>`}${q.n?` <span>${esc(q.n)}</span>`:''}${(+q.p||1)!==1?` <em>${+q.p===.5?'Half a point':`${+q.p} points`}</em>`:''}</p></div><i class="box"></i></li>`};
function ownSheet(z,own,code){
  const R=ready(z).rounds,l=R.map((r,i)=>[r,i]).filter(([r])=>own(r)&&!r.hid);
  return `<section class="a4 mine"><header><h1>${esc(z.title)}</h1><p>Questions and answers. Keep this sheet to yourself.${z.when?` ${esc(when(z.when))}.`:''}</p></header>${l.map(([r,i])=>`<div class="mr"><h2><b>${i+1}</b>${esc(r.name||`Round ${i+1}`)}</h2>${r.eg.length?`<h3>${r.eg.length>1?'Examples':'Example'}</h3><ol>${r.eg.map((q,k)=>line(z,q,k+1,code,r.ask)).join('')}</ol><h3>Questions</h3>`:''}<ol>${r.q.map((q,k)=>line(z,q,k+1,code,r.ask)).join('')}</ol>${r.bonus?`<h3>Bonus question</h3><ol>${line(z,r.bonus,'',code)}</ol>`:''}</div>`).join('')}</section>`;
}

// ---- Copying: puts files into a quiz and points its questions at them
const everyQ=r=>[...(r.q||[]),...(r.eg||[]),...(r.bonus?[r.bonus]:[])];
// Every file a quiz uses, wherever it is in it
const fileIds=z=>[...new Set([...JSON.stringify(z).matchAll(/"([a-z0-9]{20})"/g)].map(m=>m[1]))];
// get(id) gives the file, or null for one that has gone. say(n, all) reports progress
async function fill(to,quiz,get,say){
  const ids=fileIds(quiz),map={};let n=0;
  for(const id of ids){
    say(++n,ids.length);const blob=await get(id);if(!blob)continue;
    const r=await(await fetch(`${API}/api/media?code=${to.code}`,{method:'POST',headers:{authorization:'Bearer '+to.key,'content-type':blob.type.split(';')[0]},body:blob})).json();
    if(!r.id)throw 0;map[id]=r.id;
  }
  if(!ids.length)return;
  for(const r of quiz.rounds)for(const q of everyQ(r))for(const k of ['m','am'])if(q[k]&&q[k].k!=='film'){if(map[q[k].id])q[k].id=map[q[k].id];else delete q[k]}
  // Files anywhere else: in a kind of question's own part, or a note in the running order
  const more=JSON.stringify(quiz).replace(/"([a-z0-9]{20})"/g,(t,id)=>map[id]?`"${map[id]}"`:t);Object.assign(quiz,JSON.parse(more));
  const w=await fetch(`${API}/api/quiz?code=${to.code}`,{method:'PUT',headers:{authorization:'Bearer '+to.key},body:JSON.stringify({quiz,rev:1})});
  // 409: it was saved on an earlier try whose answer didn't arrive
  if(!w.ok&&w.status!==409)throw 0;
}
// A quiz with only the person's own rounds, ready to use again
function again(quiz,role,title){
  const rounds=quiz.rounds.filter(r=>(r.by||'main')===role&&!r.hid&&!r.spot).map(r=>({...r,by:undefined,was:undefined})),b=QZ.blank(title,quiz.theme),z=JSON.parse(JSON.stringify({...(role==='main'?quiz:b),title,theme:quiz.theme,rounds}));
  if(quiz.young)forYoung(z,true);delete z.when;if(z.order)z.order=z.order.filter(e=>!e.spot);if(role==='main'){z.intro={...z.intro,top:b.intro.top,year:b.intro.year};if(z.interval&&+z.interval.after>=rounds.length)z.interval.after=0}
  if(!rounds.length)z.rounds=[QZ.blankR(0)];
  if(z.order)z.order=running(z);if(role!=='main'&&quiz.look)z.look=quiz.look;
  return z;
}
// The next quiz like this one: its look, its rounds with their names, and its settings. Ready-made questions are replaced by others that it and the ones before it haven't had, and a question that somebody wrote leaves its place empty, with what it was (gap).
// had: what every ready-made question so far is known by
async function sameAgain(quiz,title){
  const z=again(quiz,'main',title),every=r=>[...r.q,r.bonus].filter(filled),had=new Set([...(quiz.had||[]),...quiz.rounds.flatMap(r=>r.hid?[]:every(r)).map(QZ.qid)]);delete z.any;delete z.led;
  const empty=q=>({t:'',a:'',n:'',...(q.p?{p:q.p}:{}),gap:(q.t||'').trim().slice(0,160)||'?',...(q.y?{y:q.y,x:copy(QZ.kindOf(q).make().x||{})}:q.o?{mc:{l:q.o.map(x=>/^(true|false)$/i.test(x)?x:''),i:-1}}:{})});
  for(const r of z.rounds){
    const near=[],fresh=async q=>{const pack=await QZ.library.packOf(q),n=pack&&await QZ.library.other({...q,pack},Object.assign(had,{near})).catch(()=>null);if(!n)return empty(q);had.add(QZ.qid(n));near.push(n);return{...n,...(q.p?{p:q.p}:{}),...(q.secs?{secs:q.secs}:{})}},l=[];
    for(const q of r.q.filter(filled))l.push(await fresh(q));r.q=l;if(filled(r.bonus))r.bonus=await fresh(r.bonus);
  }
  z.had=[...had].slice(-600);return z;
}
// Passes on a message: the phone's own share sheet, or the clipboard. Gives 'sent', 'copied', '' when closed, or null when neither works
const phone=()=>!!navigator.share&&matchMedia('(pointer:coarse)').matches;
async function send(text){
  if(phone())try{await navigator.share({text});return'sent'}catch(e){if(e.name==='AbortError')return''}
  try{await navigator.clipboard.writeText(text);return'copied'}catch{return null}
}
const inviteText=(z,name,link,me)=>`Hello ${name}. ${me||'I'}${me?' has':'’ve'} given you a round to write and run in ${z.title}${+z.when>Date.now()?`, on ${when(z.when)}`:''}. This link is only for you, and there’s no password:\n${link}\nNobody else can see your questions.`;
const nudgeText=(z,name,link)=>`Hello ${name}. Your round for ${z.title} is waiting for its questions${+z.when>Date.now()?`. The quiz is on ${when(z.when)}`:''}. This opens it:\n${link}`;

// ---- Kinds of round to start from. Each sets how the round is asked and what its boxes say. eg: a good question, its answer and its options
const ROUNDS=[
  {id:'read',group:'Answer',name:'Questions read out',hint:'You read, players write or type',art:14,set:{show:'theme'},eg:['Which planet is closest to the Sun?','Mercury'],tip:'Keep them short enough to say in one breath. Mix easy ones with one or two that start an argument.'},
  {id:'screen',group:'Answer',name:'One question at a time',hint:'Each on a screen of its own',art:12,set:{show:'each'},eg:['How many sides does a hexagon have?','Six'],tip:'Good for all ages, as everyone can read along. Fifteen words or fewer is easiest to read from the sofa.'},
  {id:'quote',group:'Answer',name:'Who said it?',hint:'Famous people, or people you know',art:3,set:{show:'each'},eg:['“I’m not asleep, I’m resting my eyes”','Grandad'],tip:'Something said at your own table works very well. So does anything said by a politician.',as:'Who said it?',ph:['The words they said, in quotation marks','Who said it']},
  {id:'cryptic',group:'Answer',name:'Cryptic clues',hint:'Puzzles that stay open all evening',art:19,set:{show:'theme'},open:'end',find:'crossword puzzles riddles brain teasers anagrams come back later stays until the end of the quiz any time',eg:['Transport found in orchestra in Naples (5)','Train'],tip:'Give the number of letters, as in (5). Five or six are plenty. If people are new to them, add an example under Round settings.',as:'Cryptic clues',ph:['Clue, with the number of letters','Answer']},
  {id:'link',group:'Answer',name:'Connections',hint:'What do these have in common?',art:5,set:{show:'each'},eg:['What do a comb, a saw and a zip have in common?','They all have teeth'],tip:'Three things are enough. Check there isn’t a second link that also fits.',as:'Connections',ph:['The things that go together','What links them']},
  {id:'mc',group:'Choose',name:'Multiple choice',hint:'One right answer out of two to six',art:8,set:{show:'each'},eg:['What is the capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']],tip:'Make the wrong ones believable, and let one of them be funny.',as:'Multiple choice'},
  {id:'tf',group:'Choose',name:'True or false',hint:'Quick, and anyone can win it',art:15,set:{show:'each'},eg:['The Moon is bigger than the Earth.','False',['True','False']],tip:'The best ones sound wrong but are true. Say why in the note.',as:'True or false',ph:['Something that is true, or isn’t','Answer']},
  {id:'pic',group:'Look and listen',name:'Pictures',hint:'A picture for each question',art:18,set:{show:'each',ask:'What is this?'},eg:[17,'A tree'],tip:'Use one clear thing in each picture. Everyday objects seen very close up suit every age.',as:'Picture round',ph:['Question, if it isn’t the one at the top','Answer']},
  {id:'music',group:'Look and listen',name:'Music and sounds',hint:'Play a few seconds of each',art:10,set:{show:'each',ask:'Name this song'},eg:[10,'The name of the song, with who sings it in the note'],tip:'Start at the bit people know, or just before it. Ten to twenty seconds is plenty.',as:'Music round',ph:['Question, if it isn’t the one at the top','Answer']}
];
const ICON={
  cryptic:'<path d="M4 4h16v16H4zM4 9.500h16M4 15h16M9.500 4v16M15 4v16"/>',read:'<path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/>',screen:'<path d="M3 4h18v12H3zM8 20h8M12 16v4M8 10h8"/>',text:'<path d="M4 7h16v10H4zM8 10v4M11 14h6"/>',quote:'<path d="M9 7q-5 2-5 7v3h6v-6H7q0-2 3-3M20 7q-5 2-5 7v3h6v-6h-3q0-2 3-3"/>',
  link:'<path d="M10 14l4-4M8 11l-3 3a3.500 3.500 0 0 0 5 5l3-3M16 13l3-3a3.500 3.500 0 0 0-5-5l-3 3"/>',mc:'<circle cx="6" cy="7" r="2.500"/><circle cx="6" cy="17" r="2.500"/><path d="M12 7h8M12 17h8M5 17l1 1 2-2"/>',tf:'<path d="M3 12l3.500 4L11 8M15 8l6 8M21 8l-6 8"/>',
  pic:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/><circle cx="16" cy="9" r="1.500"/>',music:'<circle cx="7" cy="17" r="3"/><circle cx="17" cy="15" r="3"/><path d="M10 17V6l10-2v11"/>',other:'<path d="M9 9q0-4 3.500-4T16 9q0 2-4 4.500V15M12 19v.5"/>'};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k?.id]||k?.icon||ICON.other}</svg>`;
const GROUPS=()=>QZ.GROUPS||['Answer'],newer=()=>safe(()=>QZ.kinds().filter(k=>k.id!=='text'&&k.id!=='choice'),[]);
const ART={Answer:14,Choose:8,Arrange:5,'Look and listen':18,'Everyone together':18,'Up on your feet':11};
// Everything a round can start as: the ones above, then one for each newer kind of question
const TF=ROUNDS.find(r=>r.id==='tf'),rounds=()=>[...ROUNDS,...newer().map(k=>({...(k.id==='truth'?{eg:TF.eg,tip:TF.tip,ph:TF.ph}:{}),id:'y:'+k.id,y:k.id,group:k.group,name:k.name,hint:k.hint,icon:k.icon,art:ART[k.group]??14,set:{show:'each'},as:k.name}))];
// Everything one question can be
const kinds=()=>[{id:'text',group:'Answer',name:'Type the answer',hint:'A word or a name'},...['mc','tf','pic','music'].map(i=>ROUNDS.find(r=>r.id===i)),...newer().map(k=>({id:'y:'+k.id,y:k.id,group:k.group,name:k.name,hint:k.hint,icon:k.icon}))];
// True or false is offered once: as a kind of its own where there is one, unless that isn't what the question is now
const once=(l,now)=>l.some(k=>k.id==='y:truth')?l.filter(k=>k.id!==(now==='tf'?'y:truth':'tf')):l;
const roundKind=r=>rounds().find(k=>k.id===r.kind);
// Sets up a round as one kind, without touching a name of its own
function startAs(r,id){
  const was=roundKind(r),k=rounds().find(k=>k.id===id);if(was&&r.name===(was.as||''))r.name='';
  if(!k){r.kind='';r.ask='';r.show='theme';return r}
  if(!r.name)r.name=k.as||'';r.kind=k.id;r.art=k.art;r.ask='';return Object.assign(r,k.set);
}
// An example of what to write in the question box of each kind
const ASKS={number:'How many steps are there up the Eiffel Tower?',several:'Which of these are in Africa?',truth:'A tomato is a fruit',odd:'Which is the odd one out?',pics:'Which of these is a wombat?',order:'Put these inventions in order, earliest first',pairs:'Match each country to its capital',sort:'River or mountain?',wall:'Find the four groups of four',list:'Name the planets',blanks:'What’s missing?',jumble:'A place in London',vowels:'Something to eat',first:'What does this stand for?',letters:'Which animal is it?',clues:'Who am I?',pin:'Where is Machu Picchu?',either:'Which came first?',higher:'How tall is it?',glimpse:'How many sheep were there?',free:'Explain cricket to someone from space',buzzer:'What is the opposite of north-east?',act:'What are they doing?',hum:'What’s the tune?',noise:'What’s that noise?',sketch:'What is it?',describe:'Things in a kitchen'};
const asks=k=>k?`Question, such as: ${ASKS[k.id]||k.ideas?.find(t=>typeof t==='string')||k.name}`:'';
// The kinds chosen lately on this device, latest first
const lately=()=>{try{return JSON.parse(localStorage.getItem('quiz-kinds'))||[]}catch{return[]}},usedKind=id=>{try{localStorage.setItem('quiz-kinds',JSON.stringify([id,...lately().filter(x=>x!==id)].slice(0,8)))}catch{}};
const USUAL=['text','screen','read','cryptic','mc','y:truth','tf','pic','music','y:number','y:buzzer'];
// A chooser of kinds: the latest ones first, then group by group, with a box to search in when there are many
function picker(box,list,done,now){
  list=once(list,now);
  const card=k=>`<button type="button" data-pk="${esc(k.id)}" ${k.id===now?'aria-current="true"':''}>${icon(k)}<span><b>${esc(k.name)}</b><small>${k.id===now?'What it is now':esc(k.hint||'')}</small></span></button>`,many=list.length>12;
  // The kinds most people use come first, and the rest are behind a button until something is looked for
  const usual=many?USUAL.map(i=>list.find(k=>k.id===i)).filter(Boolean):[];
  const recent=many?lately().map(i=>list.find(k=>k.id===i)).filter(Boolean).slice(0,3):[],groups=GROUPS().filter(g=>list.some(k=>k.group===g));for(const k of list)if(!groups.includes(k.group))groups.push(k.group);
  box.innerHTML=`${many?`<div class="kinds usual">${[...new Set([...lately().map(i=>list.find(k=>k.id===i)).filter(Boolean).slice(0,3),...usual,...list.filter(k=>k.id===now)])].map(card).join('')}</div><button type="button" class="pka">All ${list.length} kinds</button><div class="pkall" hidden>`:''}${many?`<div class="pkf"><input type="search" placeholder="Find a kind: drawing, order, music" aria-label="Find a kind of question"><div class="pkg" role="group" aria-label="Show">${['All',...groups].map((g,i)=>`<button type="button" data-g="${i?esc(g):''}" aria-pressed="${!i}">${esc(g)}</button>`).join('')}</div></div>`:''}<div class="pkl">${recent.length?`<section data-r><h3>Used lately</h3><div class="kinds">${recent.map(card).join('')}</div></section>`:''}${groups.map(g=>`<section data-s="${esc(g)}">${many?`<h3>${esc(g)}</h3>`:''}<div class="kinds">${list.filter(k=>k.group===g).map(card).join('')}</div></section>`).join('')}</div><p class="pkn" role="status" hidden></p>${many?'</div>':''}`;
  let g='';const inp=box.querySelector('input'),words=k=>`${k.name} ${k.hint} ${k.group} ${k.find||''}`.toLowerCase();
  const sift=()=>{
    const t=(inp?.value||'').toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
    box.querySelectorAll('section').forEach(s=>{const r='r'in s.dataset;let any=0;s.querySelectorAll('[data-pk]').forEach(b=>{const k=list.find(k=>k.id===b.dataset.pk),on=t.every(w=>words(k).includes(w));b.hidden=!on;any+=on});s.hidden=!any||(r?!!(t.length||g):!!g&&!t.length&&s.dataset.s!==g);if(!s.hidden&&!r)n+=any});
    box.querySelector('.pkn').hidden=n>0;if(!n)box.querySelector('.pkn').textContent=t.some(w=>/^(open|evening|later|back|cryptic|stays?)$/.test(w))?'Any round can stay open all evening. Choose it on the round’s page, under When answering closes.':'Nothing like that. Try another word, or “Type the answer” does for most things.';box.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',!t.length&&b.dataset.g===g));
  };
  if(inp){inp.oninput=sift;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();[...box.querySelectorAll('[data-pk]')].find(b=>b.offsetParent)?.click()}}}
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.matches('.pka')){box.querySelector('.pkall').hidden=false;b.hidden=box.querySelector('.usual').hidden=true;(matchMedia('(pointer:coarse)').matches?box.querySelector('[data-g]'):inp)?.focus();return}
    if(b.dataset.g!==undefined){g=b.dataset.g;if(inp)inp.value='';sift();const f=box.querySelector('.pkf');if(f.getBoundingClientRect().top>box.getBoundingClientRect().top+4)box.scrollIntoView({block:'start'})}else if(b.dataset.pk){usedKind(b.dataset.pk);done(b.dataset.pk)}};
}

// ---- What a new quiz can be. Each is a set of settings, and every one of them can be changed later. go: the page the maker sees first
const like=(...l)=>{const n=newer(),out=[];for(const x of l){const k=n.find(k=>x.test(`${k.id} ${k.name}`.toLowerCase())&&!out.includes(k));if(k)out.push(k)}return out.map(k=>'y:'+k.id)};
const PLANS=[
  {id:'night',name:'A quiz night',hint:'Several rounds, for teams. Run it, or play too',title:'Quiz night',look:'pub',icon:'<path d="M7 4h10v7a5 5 0 0 1-10 0zM7 6H4q0 5 4 5M17 6h3q0 5-4 5M12 16v4M8 20h8"/>',rounds:()=>['','',''],set:{}},
  {id:'each',name:'Everyone writes a round',hint:'You invite people, and they take turns to run it',title:'Our quiz',look:'seventies',icon:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20q0-7 6-7t6 7M15 14q6-1 7 5"/>',rounds:()=>[''],set:{},go:'people'},
  {id:'quick',name:'A quick game now',hint:'It runs itself, and you can play',title:'Quick quiz',look:'space',icon:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',rounds:()=>['mc'],set:{sides:'people',plays:true,auto:{on:true,read:5,think:20,tell:7},intro:0},rules:{now:true},go:'play'},
  {id:'party',name:'A party',hint:'Drawing, guessing and dares',title:'Party games',look:'party',icon:'<path d="M4 21L9 8l7 7zM14 4q2 2 0 4M20 10q-2-2-4 0M18 3l1 1M21 6l.5.5"/>',rounds:()=>{const l=like(/draw/,/\b(act|mime|charade)|describe/,/dare|photo|show/,/vote|bluff|likely|caption/);return l.length?l:['quote','mc']},set:{sides:'mix'},rules:{now:true}},
  {id:'kids',name:'Something for children',hint:'Pictures and choices, no typing and no rush',title:'Children’s quiz',look:'summer',icon:'<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500q3.500 3.500 7 0M9 9.500v.5M15 9.500v.5"/>',rounds:()=>['mc',newer().some(k=>k.id==='truth')?'y:truth':'tf',...(like(/match|pair|memory/).slice(0,1))],set:{young:true,chat:false,cams:false,intro:1},rules:{now:true}},
  {id:'work',name:'An office',hint:'Everyone for themselves, against the clock',title:'Quiz',look:'classic',icon:'<path d="M3 5h18v11H3zM8 20h8M12 16v4M7 12l3-3 3 2 4-4"/>',rounds:()=>['mc'],set:{sides:'people',cams:false,intro:0},rules:{secs:30,speed:true,now:true}},
  {id:'class',more:1,name:'A class on one screen',hint:'They answer out loud, and you press the names',title:'Class quiz',look:'classic',icon:'<path d="M3 4h18v11H3zM7 20q0-3 2-3t2 3M13 20q0-3 2-3t2 3"/>',rounds:()=>['read'],set:{sides:'people',answers:'aloud',cams:false,chat:false,intro:0}},
  {id:'learn',more:1,name:'Revision or a language',hint:'The ones people miss come round again',title:'Revision',look:'classic',icon:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',rounds:()=>['screen'],set:{sides:'people',cams:false,chat:false,intro:0},rules:{now:true,again:true}},
  {id:'about',more:1,name:'A wedding or a birthday',hint:'A quiz about the people it’s for',title:'The big day',look:'party',icon:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',rounds:()=>[{k:'screen',name:'How well do you know them?'},{k:'pic',name:'Then and now'},'quote'],set:{cams:false}},
  {id:'tv',more:1,name:'A game show',hint:'Buzzers, a race, and a final for the top two',title:'The game show',look:'seventies',icon:'<path d="M4 20h16M7 20v-4a5 5 0 0 1 10 0v4M12 4v3M5 6l2 2M19 6l-2 2"/>',rounds:()=>[...like(/buzzer/),{k:'mc',name:'Against the clock',rules:{now:true,secs:15,speed:true}},...like(/buzzer/).map(k=>({k,name:'The final',rules:{now:true,top:2}}))],set:{}},
  {id:'trail',more:1,name:'A treasure trail',hint:'Each right answer opens the next clue',title:'Treasure trail',look:'summer',icon:'<path d="M4 18q4-8 8-4t8-8M17 4l4 4M21 4l-4 4"/>',rounds:()=>like(/trail/),set:{cams:false,intro:0}},
  {id:'media',more:1,name:'Music or pictures',hint:'Every question is something to hear or see',title:'Name that tune',look:'seventies',icon:'<circle cx="7" cy="17" r="3"/><circle cx="17" cy="15" r="3"/><path d="M10 17V6l10-2v11"/>',rounds:()=>['music','pic'],set:{}},
  {id:'chat',more:1,name:'Just for talking',hint:'Questions with no scores and no winner',title:'Tell us',look:'pub',icon:'<path d="M4 5h12v8H9l-4 3v-3H4zM10 16h6l4 3v-9h-2"/>',rounds:()=>like(/all about us|share/,/rather/),set:{scores:'never',intro:0},rules:{now:true}}
];
// Whether whoever makes a quiz plays in it too. Then it runs itself, and the answers to ready-made questions stay covered in the editor until each is opened
const playing=z=>z.plays??!!z.auto?.on;
function playToo(z,on){z.plays=!!on;if(on){z.auto={read:5,think:20,tell:7,...z.auto,on:true};z.answers='phones'}else if(z.auto)z.auto.on=false;return z}
// A new quiz for a plan, with nothing in it that belongs to any other. plays: whether its maker plays too, where that has been asked
function begin(id,title,look,rounds,plays){
  const p=PLANS.find(p=>p.id===id)||PLANS[0],[,top='',rest='']=/^(.*?)\bquiz\b(.*)$/i.exec(title)||[,title],year=rest.trim().slice(0,12),z=QZ.blank(title,look||p.look),{intro=1,...set}=p.set;
  Object.assign(z,{answers:'phones',cams:true,after:1,wait:true,between:true,latecomers:'avg',wrote:'skip'},copy(set));if(plays!==undefined)playToo(z,plays);if(p.rules)z.rules={...p.rules};
  Object.assign(z.intro,{on:!!intro,names:[],quiet:[],late:'',n:'',what:'',top:top.trim(),year:year&&year[0].toUpperCase()+year.slice(1),end:'Good luck!'});
  Object.assign(z.interval,{on:false,title:'Interval',mins:10,pic:'tea',lines:['Time’s up.','Is everyone back?']});z.prank.on=false;z.win.on=true;
  z.rounds=rounds?.length?adopt(rounds,[]):planned(p);
  return z;
}
// The empty rounds a plan starts with. One can be a kind, or {k, name, rules}
const planned=p=>p.rounds().map((x,i)=>{const o=typeof x==='string'?{k:x}:x,r={...QZ.blankR(i),q:[]};if(o.k){startAs(r,o.k);const k=roundKind(r);if(k?.open){r.open=k.open;r.late=k.open==='end'}}if(o.name)r.name=o.name;if(o.rules)r.rules={...o.rules};return r});
// A quiz for children has no typed messages. Turned off, it stays without them until they are turned on
const forYoung=(z,on)=>{if(on){z.young=true;z.chat=false;delete z.talk}else delete z.young;return z};
// Puts a plan's settings on a quiz there is already. One that is for children stays so, and no plan turns its call on. fresh: none of its rounds has been started, so they can be the plan's as well
function settle(z,p,fresh){
  const {intro=1,...set}=p.set,off=z.young&&!z.cams;for(const k of ['sides','auto','chat','talk','scores','rules','joker','plays'])delete z[k];
  Object.assign(z,{answers:'phones',cams:true},copy(set));if(p.rules)z.rules={...p.rules};if(!z.order){z.intro={...z.intro,on:!!intro}}
  if(z.young)forYoung(z,true);if(off)z.cams=false;if(fresh){const l=planned(p);if(l.length){z.rounds=l;delete z.order}}return z;
}
const copy=o=>JSON.parse(JSON.stringify(o));
// Rounds from somewhere else, with ids of their own and a colour that isn't next to it already
const adopt=(l,have)=>l.map((r,i)=>({...QZ.blankR(have.length+i),...copy(r),id:QZ.id(),by:undefined,was:undefined,hid:undefined,c:(have.length+i)%10}));

// ---- The running order as a list. A quiz has one of its own in `order` once someone has arranged it
// The rounds that the quiz leaves out have their places in it as well, and change nothing about the others: which are answered together, the scores and the interval are worked out without them, as they are when it is played.
// The list is also what is kept once somebody arranges it, and those rounds may be written afterwards. So one of them is in a group only while that has fewer rounds than are answered together. The rest have groups of their own.
// l: the list. off: the places in it of scores, and of an interval, that are left out while those rounds are empty
function laid(z){
  const R=z.rounds,out=new Set(unplayed(z)),on=R.filter(r=>!out.has(r)),most=z.after>0?z.after:Infinity;if(!out.size||!on.length)return{l:usual(z),off:[]};
  const G=[],of=r=>G.find(g=>g.l.includes(r)),plain=usual({...z,rounds:on});for(let i=0;i<on.length;i+=most)G.push({l:on.slice(i,i+most),own:[]});
  for(let i=0,j;i<R.length;i=j+1){
    for(j=i;out.has(R[j]);)j++;const E=R.slice(i,j),a=of(R[i-1]),b=of(R[j]),more=[];if(!E.length)continue;
    if(a&&(a===b||!b))a.l.push(...E.splice(0,most-a.l.length));
    while(E.length&&E.length>=most)more.push(E.splice(0,most));if(E.length)if(b&&b!==a&&b.l.length+E.length<=most)b.l.push(...E);else more.push(E);
    // Inside a group that is played they have only their answers. Between two groups they have scores as well, when there are as many of them as in any other
    if(a&&a===b)a.own.push(...more);else G.splice(b?G.indexOf(b):G.length,0,...more.map(l=>({l,own:[],small:l.length<most})));
  }
  const by=(a,b)=>R.indexOf(a)-R.indexOf(b),L=[],off=[],late=[],open=r=>!!QZ.staysOpen?.(QZ.ruled(z,written(r)),z),who=r=>r.was||r.by||'main';
  // The answers of these rounds. Those of rounds that stay open wait for the end
  const give=(l,to=late)=>{const a=usual({...z,after:0,intro:{},interval:{},win:{},rounds:l}).filter(e=>e.k==='answers');if(l.some(r=>open(r)&&written(r).q.length))to.push(...a.pop().ids);return a},scored=(l,a)=>a.length>0||z.how===undefined||!l.some(open);
  // An empty round goes with those of a played group when the same person gives all of them, and otherwise each has its answers by itself
  const answers=l=>{
    const p=l.filter(r=>!out.has(r)),e=l.filter(r=>out.has(r));if(!p.length||!e.length)return give(l);const a=give(p),alone=new Set(p.map(who)).size>1||new Set(l.map(who)).size>1&&!(a[0]?.ids.length>1);let with_=alone?null:a[0];
    for(const r of e){const [x]=give([r]);if(!x)continue;if(!alone&&who(r)===who(p[0])){if(with_){with_.ids.push(r.id);continue}with_=x}a.push(x)}
    const no=id=>R.findIndex(r=>r.id===id);for(const x of a)x.ids.sort((a,b)=>no(a)-no(b));return a.sort((a,b)=>no(a.ids[0])-no(b.ids[0]));
  };
  const iv=plain.findIndex(e=>e.k==='interval'),before=plain.slice(0,Math.max(0,iv)).filter(e=>e.k==='round').at(-1)?.id,mid=iv>0&&plain[iv-1].k==='round';
  if(plain[0]?.k==='intro')L.push(plain[0]);
  G.forEach((g,n)=>{
    const end=n===G.length-1,l=[...g.l].sort(by);
    for(const r of [...l,...g.own.flat()].sort(by)){L.push({k:'round',id:r.id});if(mid&&r.id===before)L.push(plain[iv]);const o=g.own.find(o=>o.at(-1)===r);if(o)L.push(...answers(o))}
    const a=answers(l);L.push(...a);if(end&&late.length)L.push({k:'answers',ids:R.map(r=>r.id).filter(id=>late.includes(id))});
    // What is played has scores after this group when its own rounds have something to score. After the last of them come the final ones
    const p=l.filter(r=>!out.has(r)),had=p.length>0&&scored(p,give(p,[])),last=!G.slice(n+1).some(g=>g.l.some(r=>!out.has(r)));
    if(end||had||!g.small&&scored(l,a)){if(!end&&(!had||last))off.push(L.length);L.push({k:'scores'})}
    if(!mid&&iv>=0&&g.l.some(r=>r.id===before))L.push(plain[iv]);
  });
  if(plain.at(-1)?.k==='win')L.push(plain.at(-1));
  // An interval that isn't played, as with one round written, has the place that it will have
  if(z.interval?.on&&iv<0){
    const all=usual(z),n=all.findIndex(e=>e.k==='interval'),id=all.slice(0,Math.max(0,n)).filter(e=>e.k==='round').at(-1)?.id;
    if(id){let p=L.findIndex(e=>e.k==='round'&&e.id===id)+1;if(all[n-1].k!=='round')while(L[p]?.k==='answers'||L[p]?.k==='scores'&&L.slice(p+1).some(e=>e.k==='scores'))p++;L.splice(p,0,all[n]);off.forEach((x,i)=>{if(x>=p)off[i]++});off.push(p)}
  }
  return{l:copy(L),off};
}
const listOf=z=>laid(z).l,idle=z=>z.order?.length?[]:laid(z).off;
// A round without its empty questions, or as it is once something is written in it
const written=r=>r.q?.some(filled)||filled(r.bonus)?{...r,q:(r.q||[]).filter(filled)}:{...r,q:[{t:'?',a:'?',n:''}]};
// The usual order of these rounds. Those with nothing written count too
function usual(z){
  const R=z.rounds.map(written).map(r=>QZ.ruled(z,r)),y={...z,order:undefined,rounds:R};
  if(QZ.order?.list)return copy(QZ.order.list(y));
  const n=R.length,iv=z.interval||{},l=[],P=safe(()=>QZ.order.plan(y),[]);
  for(const g of P){
    const r=R[g.r];
    if(g.t==='intro')l.push({k:'intro'});else if(g.t==='win')l.push({k:'win'});else if(g.t==='scores')l.push({k:'scores'});
    else if(g.t==='interval')l.push({k:'interval',id:'interval',title:iv.title,mins:iv.mins,lines:iv.lines,pic:iv.pic});
    else if((g.t==='round'||g.t==='bonus')&&!l.some(e=>e.k==='round'&&e.id===r.id))l.push({k:'round',id:r.id});
    else if(g.t==='answers'||g.t==='reveal'){const e=l.at(-1);if(l.some(e=>e.k==='answers'&&e.ids.includes(r.id)))continue;if(e?.k==='answers')e.ids.push(r.id);else l.push({k:'answers',ids:[r.id]})}
  }
  return copy(l);
}
// The list as it stands: rounds that have gone are left out, and new ones are in before the last scores
function running(z){
  const has=new Set(z.rounds.map(r=>r.id)),seen=new Set(),l=[];
  for(const e of copy(z.order?.length?z.order:listOf(z))){
    if(e.k==='round'){if(!has.has(e.id)||seen.has(e.id))continue;seen.add(e.id)}
    if(e.k==='answers'){e.ids=(e.ids||[]).filter(i=>has.has(i));if(!e.ids.length)continue}
    l.push(e);
  }
  const late=z.rounds.filter(r=>!seen.has(r.id)).map(r=>({k:'round',id:r.id}));
  if(late.length){const at=l.map(e=>e.k).lastIndexOf('scores');l.splice(at<0?l.length:at,0,...late)}
  return after(l);
}
const ends=(l,e)=>l.reduce((n,x,i)=>x.k==='round'&&e.ids.includes(x.id)?i:n,-1);
// Answers never come before their rounds: any that do move down to just after the last of them
function after(l){
  l=[...l];
  for(let n=0;n<l.length;n++){const i=l.findIndex((e,i)=>e.k==='answers'&&ends(l,e)>i);if(i<0)break;const [e]=l.splice(i,1);l.splice(ends(l,e)+1,0,e)}
  return l;
}

// ---- Times in other places, from the browser's own list of time zones
const MORE='Wales|London,Scotland|London,England|London,Edinburgh|London,Cardiff|London,Belfast|London,Manchester|London,Ireland|Dublin,France|Paris,Spain|Madrid,Barcelona|Madrid,Portugal|Lisbon,Germany|Berlin,Munich|Berlin,Hamburg|Berlin,Italy|Rome,Milan|Rome,Netherlands|Amsterdam,Belgium|Brussels,Switzerland|Zurich,Geneva|Zurich,Austria|Vienna,Sweden|Stockholm,Norway|Oslo,Denmark|Copenhagen,Finland|Helsinki,Poland|Warsaw,Krakow|Warsaw,Greece|Athens,Cyprus|Asia/Nicosia,Turkey|Istanbul,Ukraine|Kiev,India|Asia/Calcutta,Delhi|Asia/Calcutta,Mumbai|Asia/Calcutta,Bangalore|Asia/Calcutta,Chennai|Asia/Calcutta,Pakistan|Asia/Karachi,Lahore|Asia/Karachi,Bangladesh|Asia/Dhaka,Nepal|Asia/Katmandu,Sri Lanka|Asia/Colombo,China|Asia/Shanghai,Beijing|Asia/Shanghai,Japan|Asia/Tokyo,South Korea|Asia/Seoul,Thailand|Asia/Bangkok,Vietnam|Asia/Saigon,Malaysia|Asia/Kuala_Lumpur,Philippines|Asia/Manila,Israel|Asia/Jerusalem,Tel Aviv|Asia/Jerusalem,Saudi Arabia|Asia/Riyadh,Abu Dhabi|Asia/Dubai,Egypt|Africa/Cairo,Nigeria|Africa/Lagos,Kenya|Africa/Nairobi,Ghana|Africa/Accra,South Africa|Africa/Johannesburg,Cape Town|Africa/Johannesburg,Boston|America/New_York,Washington|America/New_York,Philadelphia|America/New_York,Atlanta|America/New_York,Miami|America/New_York,Florida|America/New_York,Texas|America/Chicago,Dallas|America/Chicago,Houston|America/Chicago,Austin|America/Chicago,Minneapolis|America/Chicago,Colorado|America/Denver,Salt Lake City|America/Denver,California|America/Los_Angeles,San Francisco|America/Los_Angeles,San Diego|America/Los_Angeles,Seattle|America/Los_Angeles,Portland|America/Los_Angeles,Las Vegas|America/Los_Angeles,Hawaii|Pacific/Honolulu,Montreal|America/Toronto,Ottawa|America/Toronto,Calgary|America/Edmonton,Mexico|America/Mexico_City,Brazil|America/Sao_Paulo,Rio de Janeiro|America/Sao_Paulo,Argentina|America/Buenos_Aires,Chile|America/Santiago,Peru|America/Lima,Colombia|America/Bogota,Canberra|Australia/Sydney,Tasmania|Australia/Hobart,New Zealand|Pacific/Auckland,Wellington|Pacific/Auckland,Christchurch|Pacific/Auckland';
const MAIN='Europe/London,Europe/Dublin,Europe/Lisbon,Europe/Madrid,Europe/Paris,Europe/Berlin,Europe/Rome,Europe/Amsterdam,Europe/Brussels,Europe/Zurich,Europe/Vienna,Europe/Prague,Europe/Budapest,Europe/Stockholm,Europe/Oslo,Europe/Copenhagen,Europe/Helsinki,Europe/Warsaw,Europe/Athens,Europe/Istanbul,Europe/Kiev,Europe/Bucharest,Europe/Sofia,Asia/Dubai,Asia/Karachi,Asia/Singapore,Asia/Hong_Kong,Asia/Taipei,Asia/Jakarta,America/New_York,America/Detroit,America/Chicago,America/Denver,America/Phoenix,America/Los_Angeles,America/Anchorage,America/Toronto,America/Winnipeg,America/Edmonton,America/Vancouver,America/Halifax,America/Jamaica,Australia/Sydney,Australia/Melbourne,Australia/Brisbane,Australia/Adelaide,Australia/Darwin,Australia/Perth'.split(',');
let known;
const works=t=>{try{new Intl.DateTimeFormat('en-GB',{timeZone:t});return true}catch{return false}},word=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'');
function places(){
  if(known)return known;const all=safe(()=>Intl.supportedValuesOf('timeZone'),[]),m=new Map();
  for(const x of MORE.split(',')){const [n,t]=x.split('|');m.set(n,t.includes('/')?t:'Europe/'+t)}
  for(const t of [...MAIN,...all])if(!/^(Etc|SystemV|US)\//.test(t)&&t.includes('/')){const n=t.split('/').pop().replace(/_/g,' ');if(!m.has(n))m.set(n,t)}
  return known=[...m].map(([n,z])=>({n,z})).sort((a,b)=>a.n.localeCompare(b.n));
}
// The place someone means by what they typed, or null
const place=t=>{const w=word(t),l=places();if(!w)return null;const p=l.find(p=>word(p.n)===w)||(w.length>2&&l.find(p=>word(p.n).startsWith(w)))||null;return p&&works(p.z)?p:null};
// A time as the clock on the wall says it somewhere else, with the day when it's another one
function there(ms,z){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,weekday:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(+ms)).map(x=>[x.type,x.value])),h=+p.hour%24,m=p.minute;
  return{t:`${h%12||12}${m==='00'?'':'.'+m}${h<12?'am':'pm'}`,day:+p.day===new Date(+ms).getDate()?'':p.weekday};
}
const elsewhere=(z,p)=>{const x=there(z.when,p.z);return `${x.t}${x.day?` on ${x.day}`:''} in ${p.n}`};
// The message that brings people in
function invite(z,link,code){
  const on=+z.when>Date.now()-36e5,far=on?(z.places||[]).filter(p=>works(p.z)).map(p=>elsewhere(z,p)):[],home=on&&far.length?` ${zoneName()?`${zoneName()} time`:''}`.trimEnd():'';
  return `${z.title||'Quiz'}${on?`: ${when(z.when)}${home}${far.length?` (${far.join(', ')})`:''}`:''}.\n\nOpen this on a phone, a computer or a television, give a name, and you’re in:\n${link}\n\nIf it asks for a code, it’s ${code}.`;
}
const zoneName=()=>safe(()=>Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g,' '),'');
// A calendar file. Its times are given in universal time, so every calendar shows its own
function calendar(z,link,code){
  const t=ms=>new Date(ms).toISOString().replace(/[-:]|\.\d+/g,''),x=s=>String(s).replace(/([\\;,])/g,'\\$1').replace(/\r\n?|\n/g,'\\n'),mins=Math.max(60,length(z)||0);
  const fold=l=>{const e=new TextEncoder();let out='',n=0;for(const c of l){const b=e.encode(c).length;if(n+b>73){out+='\r\n ';n=1}out+=c;n+=b}return out};
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Quizzes//EN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${code}@quizzes`,`DTSTAMP:${t(Date.now())}`,`DTSTART:${t(+z.when)}`,`DTEND:${t(+z.when+mins*60000)}`,`SUMMARY:${x(z.title||'Quiz')}`,`DESCRIPTION:${x(`Open this to join: ${link}\nThe code is ${code}.`)}`,`LOCATION:${x(link)}`,`URL:${link}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${x(z.title||'Quiz')}`,'TRIGGER:-PT15M','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
}
// A sheet to put on a wall or a table
const poster=(z,link,code)=>`<section class="a4 poster"><h1>${esc(z.title||'Quiz')}</h1>${+z.when>Date.now()?`<p class="pw">${esc(when(z.when))}</p>`:''}${QZ.qr(link)}<p>Point a phone’s camera at this to join</p><p class="pl">or go to ${esc(link.split('#')[0].replace(/^https?:\/\//,'').replace(/\/$/,''))} and put in</p><p class="pc">${esc(code)}</p></section>`;
// ---- Where a quiz stands: what is left to do before it can be run. The editor's first page and the home page both say it from here
const same=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return a==null&&b==null;return[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k],b[k]))};
const typeOf=q=>q?.y?safe(()=>QZ.kinds().find(k=>k.id===q.y),null):null,isTF=l=>l.length===2&&/^true$/i.test(l[0])&&/^false$/i.test(l[1]);
// Whether anything has been put in a question. A newer kind holds what is its own in `x`: untouched, it is as its kind first makes it
const untouched=q=>{const k=typeOf(q);return!k||same(q.x,safe(()=>copy(k.make?.()||{}),{}).x)};
const begun=q=>!!q?.gap||(q?.y?!!(q.t?.trim()||media(q)||!untouched(q)):filled(q)||!!q?.mc?.l.some(x=>x.trim()&&!/^(true|false)$/i.test(x.trim())));
// What one question lacks, or nothing
function lack(q,bonus){
  if(!q||!begun(q))return'';const t=(q.t||'').trim(),a=(q.a||'').trim(),m=media(q),k=typeOf(q),c=k?null:choices(q);
  if(q.gap&&!t&&!a&&!m)return'A new question of your own goes here.';
  if(k){const l=safe(()=>k.check?.(q),[]);if(l?.length)return/[.?]$/.test(l[0])?l[0]:l[0]+'.';if(!t&&!m&&!k.secret)return'There’s no question yet.'}
  if(c&&!q.o){
    const l=c.l.map(x=>x.trim().toLowerCase()).filter(Boolean);
    return new Set(l).size<l.length?'Two of the options are the same.':l.length<2?'Add at least two options.':isTF(c.l)?'Choose true or false.':'Choose the right answer: tap its letter.';
  }
  if(c&&c.i<0)return'The answer isn’t one of the options. Tap the letter of the right one.';
  if(!k&&!a)return bonus?'The bonus question has no answer.':'No answer yet.';
  return!t&&!m?'There’s an answer but no question.':'';
}
// The rounds that a quiz plays, by their ids. blank: whether it would play this question although nothing has been put in it, as some kinds have their answer from the start
const played=z=>new Set(ready(z).rounds.map(r=>r.id)),blank=x=>!!x?.y&&!begun(x)&&!!ready({rounds:[{q:[x]}]}).rounds.length;
// The rounds that the quiz leaves out, as nothing has been begun in them, and those of one person. leftOut() says so
const unplayed=z=>{const on=played(z);return z.rounds.filter(r=>!on.has(r.id)&&!r.q.some(begun))},empties=(z,role='main')=>unplayed(z).filter(r=>(r.by||'main')===role&&!r.hid);
const leftOut=z=>{const l=empties(z),n=l.map(r=>z.rounds.indexOf(r)+1);return!l.length?'':l.length===1?`${l[0].name||`Round ${n[0]}`} has no questions, so it’s left out`:`Rounds ${n.slice(0,-1).join(', ')} and ${n.at(-1)} have no questions, so they’re left out`};
// Everything left, in the order of the quiz: t the words, at the round, q the place in it. role: whose rounds are looked into. people: the other quizmasters. A round that is left out is on the list only while there is nothing else to play, and one that would be played with a blank question always is
function left(z,role='main',people=[]){
  const l=[],low=t=>t[0].toLowerCase()+t.slice(1),some=z.rounds.some(r=>r.q.some(filled)||filled(r.bonus)),on=played(z);
  if(!z.rounds.length)l.push({t:'There are no rounds yet',at:''});
  z.rounds.forEach((r,i)=>{
    const n=`Round ${i+1}`,any=r.q.some(filled)||filled(r.bonus);
    if((r.by||'main')!==role){if(role==='main'&&!any)l.push({t:`${people.find(p=>p.id===r.by)?.n||'Someone else'} hasn’t written round ${i+1} yet`,at:r.id,by:r.by});return}
    if(!r.q.some(begun)&&!any){if(role!=='main'||!some||on.has(r.id))l.push({t:`${n}${r.name?`, ${r.name},`:''} has no questions yet`,at:r.id,none:1});return}
    let k=0;const all=[...r.eg.map((q,j)=>[`eg/${j}`,'the example',q]),...r.q.map((q,j)=>[`q/${j}`,`question ${begun(q)?++k:k+1}`,q]),...(r.bonus?[['bonus/0','the bonus question',r.bonus]]:[])];
    for(const [q,w,x] of all){const m=lack(x,q[0]==='b')||(q[0]!=='b'&&blank(x)?'There’s no question yet.':'');if(m)l.push({t:/no answer/i.test(m)?`${n}, ${w} has no answer`:`${n}, ${w}: ${low(m).replace(/\.$/,'')}`,at:r.id,q})}
  });
  return l;
}
// When a quiz got to its end, who won and the first three. An older one only has the place it was left at
const ended=y=>y?.done?.at?{w:[],l:[],...y.done}:y?.pos==='board'?{at:y.on||0,w:[],l:[]}:null;
// Where somebody's quizzes stand on the home page. l: for each {done: when it got to its end, live: it has begun and isn't over, on: when it was last moved on, when: its date}, in the order that they are in otherwise. Gives the places in l of those in sight, the one to go on with first, of the earlier ones, how many of the first are on, soon or left in the middle, and how many are on
// One that was moved on in the last twelve hours comes first, then one that starts within four hours, and then one that was left in the middle in the last two days, unless another has been played since. Then the last one played, for a week, and then the others by their date. After a week the last one played is behind them. A date that is twelve hours past, or an earlier end, is among the earlier ones
function standing(l,now=Date.now()){
  const H=36e5,i=l.map((_,i)=>i),is=k=>l[k],going=k=>!!is(k).live&&now-(+is(k).on||0)<12*H,near=k=>+is(k).when&&is(k).when-now<4*H,since=Math.max(0,...l.map(x=>+x.done||0)),left=k=>!going(k)&&!!is(k).live&&now-(+is(k).on||0)<48*H&&since<is(k).on&&(!+is(k).when||near(k)),gone=k=>!going(k)&&!left(k)&&+is(k).when&&+is(k).when<now-12*H,by=(a,b)=>(+is(a).when||Infinity)-(+is(b).when||Infinity)||0;
  const over=i.filter(k=>is(k).done).sort((a,b)=>is(b).done-is(a).done),last=over.slice(0,1),fresh=last.length&&now-is(last[0]).done<7*24*H,rest=i.filter(k=>!is(k).done&&!gone(k)).sort(by),first=[...rest.filter(going),...rest.filter(k=>!going(k)&&!left(k)&&near(k)),...rest.filter(left)],then=rest.filter(k=>!first.includes(k));
  return{first:first.length,on:rest.filter(going).length,now:[...first,...(fresh?[...last,...then]:[...then,...last])],old:[...i.filter(k=>!is(k).done&&gone(k)),...over.slice(1)].sort((a,b)=>(is(b).done||+is(b).when)-(is(a).done||+is(a).when))};
}
// What stands with Run the quiz: that pressing it begins nothing yet
const starts='Run the quiz opens your controls. Nothing starts until you press Start the quiz.';
// The owner has invited somebody they have said no to, and that no stays
const saidNo='You’ve said no to cameras for this person. You can change that on your page.';
QZ.make={starts,saidNo,standing,ended,same,untouched,begun,lack,left,unplayed,empties,leftOut,length,roundLength,spell,secs,when,away,clock,sameAgain,choices,choose,shuffle,LET,teamSheet,ownSheet,poster,fill,fileIds,again,send,phone,inviteText,nudgeText,
  ICON,icon,asks,rounds,kinds,roundKind,startAs,playing,playToo,forYoung,picker,lately,PLANS,begin,settle,adopt,running,idle,after,places,place,there,elsewhere,invite,calendar,zoneName};
}
