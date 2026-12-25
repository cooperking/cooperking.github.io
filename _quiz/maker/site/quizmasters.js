// The quizmasters' page: sign in with an email, then the person's quizzes and making a new one
{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,filled,media,art}=QZ,M=QZ.make;
const list=()=>{try{return JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]}catch{return[]}};
const keepList=l=>{try{localStorage.setItem('quiz-maker-mine',JSON.stringify(l))}catch{}};
const token=()=>{try{return localStorage.getItem('quiz-who')||''}catch{return''}},say=(i,t)=>{$(i).textContent=t};
const [,LCODE,LKEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[],ASKED=new URLSearchParams(location.search),TO=ASKED.get('to');
let look='party',plan=null,me=null;
const INVITE=/^#in=([a-z0-9]{40})$/.exec(location.hash)?.[1];
const only=i=>{for(const k of ['opening','signin','front'])$(k).hidden=k!==i};

// ---- Signing in
let email='';
const ask=b=>fetch(`${API}/api/signin`,{method:'POST',body:JSON.stringify(b)}).then(r=>r.json());
$('ef').onsubmit=async e=>{
  e.preventDefault();email=$('em').value.trim();say('sm','Sending it…');
  try{
    const o=await ask({email});if(o.error)return say('sm',({email:'That doesn’t look like an email address.',wait:'That’s a lot of codes this hour. Try again later.',mail:'The email couldn’t be sent. Try again in a minute.'})[o.error]||'That didn’t work. Try again.');
    $('ef').hidden=true;$('kf').hidden=false;$('kc').value='';$('kc').focus();say('sm',`A code is on its way to ${email}. It works for ten minutes. If it isn’t there, look in your junk mail.`);
  }catch{say('sm','That didn’t get through. Check your connection and try again.')}
};
$('addem').onclick=()=>{only('signin');$('em').focus();say('sm','Sign in with your email address and these quizzes come with you. Then you can open them on any device.')};
$('again').onclick=()=>{$('kf').hidden=true;$('ef').hidden=false;say('sm','');$('em').focus()};
$('kf').onsubmit=async e=>{
  e.preventDefault();say('sm','Checking it…');
  try{
    const o=await ask({email,code:$('kc').value});if(!o.token)return say('sm',o.error==='code'?'That isn’t the code. Check the email and try again.':'That code has run out. Send a new one.');
    localStorage.setItem('quiz-who',o.token);await enter();
  }catch{say('sm','That didn’t get through. Check your connection and try again.')}
};
// Someone who hasn't been invited can use the password instead
$('pf').onsubmit=async e=>{
  e.preventDefault();say('pm','Checking it…');
  try{const o=await(await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({password:$('pw').value})})).json();if(o.ok){$('pw').value='';await enter()}else say('pm',o.error==='wait'?'Too many tries. Wait ten minutes, then try again.':'That password isn’t right.')}catch{say('pm','That didn’t get through. Try again.')}
};
$('out').onclick=async()=>{await fetch(`${API}/api/me`,{method:'DELETE',headers:{authorization:'Bearer '+token()}}).catch(()=>{});try{localStorage.removeItem('quiz-who')}catch{}keepList([]);history.replaceState(null,'',location.pathname);location.reload()};
// Quizzes already on this device, and the one in the link, join the person's list
async function enter(){
  const add=[...(LCODE?[{code:LCODE,key:LKEY}]:[]),...list().map(q=>({code:q.code,key:q.key}))];
  const r=await fetch(`${API}/api/me`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({add})});
  if(r.status===401){try{localStorage.removeItem('quiz-who')}catch{}only('signin');return}
  me=await r.json();if(!me.quizzes)throw 0;
  keepList(me.quizzes.map(q=>({code:q.code,key:q.key,title:q.title,...(q.n?{n:q.n}:{})})));
  say('who',me.email||me.name);$('addem').hidden=!!me.email;$('make').hidden=!me.maker;$('nomake').hidden=me.maker;$('invite').hidden=!me.maker;$('mbox').open=!me.quizzes.length;if(!me.quizzes.length){$('front').querySelector('h1').textContent='Welcome';$('mbox').querySelector('b').textContent='Make your first quiz'}mine();only('front');details();
  if(LCODE){const q=me.quizzes.find(q=>q.code===LCODE&&q.key===LKEY);history.replaceState(null,'',location.pathname);if(q){if(['edit','run'].includes(TO))return location.replace(`${TO}.html#${LCODE}-${LKEY}`);if(q.n)await show(q);else if(!me.maker)only('front')}else tell('That link doesn’t open a quiz any more. Ask for a new one.')}
  // Someone who came by an emailed invitation goes to the round that’s waiting for them
  else if(INVITE){const q=me.quizzes.find(q=>q.n&&q.rounds.length)||me.quizzes.find(q=>q.n);if(q)await show(q)}
  const c=ASKED.get('copy'),q=c&&me.quizzes.find(q=>q.code===c);if(c)history.replaceState(null,'',location.pathname);if(q)copyOf(q);
}

// ---- The person's quizzes
// What a quiz wears: its own look when it has one
const worn=z=>QZ.looks?.of?.(z)??z?.theme;
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
dlg.onclick=e=>{if(e.target===dlg&&!dlg.querySelector('input,textarea')||e.target.closest('[data-close]'))dlg.close()};
const tell=t=>dialog(`<p class="lead">${esc(t)}</p><div class="row"><button class="solid" data-close>Close</button></div>`);
const page=(n,q,x='')=>`${n}.html${x}#${esc(q.code)}-${esc(q.key)}`,here=new URL('quizmasters.html',location.href).href.split(/[?#]/)[0];
const roundsOf=q=>q.rounds.map(r=>`round ${r.i}${r.name?`, ${r.name}`:''}`),listed=l=>l.length>1?l.slice(0,-1).join('; ')+' and '+l.at(-1):l[0]||'',cap=t=>t[0].toUpperCase()+t.slice(1);
// Everything the service lets this person see of a quiz: their own rounds, and names and numbers for the rest
async function detail(q){
  if(q.d!==undefined)return q.d;
  try{const o=await(await fetch(`${API}/api/quiz?code=${q.code}`,{headers:{authorization:'Bearer '+q.key}})).json();if(!o.quiz)throw 0;q.d={z:{...o.quiz,rounds:o.quiz.rounds||[]},role:o.role||'main',people:o.masters||[],live:!!(o.sync?.pos&&o.sync.pos!=='hold')}}catch{q.d=null}
  return q.d;
}
const lacks=x=>filled(x)&&!x.a.trim()||!filled(x)&&x?.mc?.l.some(t=>t.trim()&&!/^(true|false)$/i.test(t.trim()));
// The one next thing to do for a quiz: [what the button says, where it goes or who to remind, why]
function next(q){
  const run=page('run',q),{z,role,people}=q.d,own=z.rounds.map((r,i)=>({r,i})).filter(({r})=>(r.by||'main')===role),w=+z.when||0,left=w-Date.now(),soon=w&&left<4*36e5&&left>-12*36e5;
  const at=x=>page('edit',q,`?at=${x.r.id}`),label=x=>`round ${x.i+1}`,none=own.find(({r})=>!r.q.some(filled)&&!filled(r.bonus)),part=own.find(({r})=>[...r.q,r.bonus].some(lacks));
  if(q.d.live&&(!w||soon))return q.n?['Join the quiz',`./?join#${q.code}`,'It has started.']:['Carry on running it',run,'It has started.'];
  if(soon&&(q.n||!none))return q.n?['Join the quiz',`./?join#${q.code}`,'When it’s your turn, your controls open by themselves.']:['Run the quiz',run,'It’s nearly time.'];
  if(none)return[`Write ${q.n&&own.length===1?'your round':label(none)}`,at(none),none.r.name?`${none.r.name} has no questions yet.`:'It has no questions yet.'];
  if(part)return[`Finish ${q.n&&own.length===1?'your round':label(part)}`,at(part),'Something is missing an answer.'];
  const few=own.find(({r})=>r.q.filter(filled).length<5);
  if(q.n&&few){const n=few.r.q.filter(filled).length;return[`Carry on with ${own.length===1?'your round':label(few)}`,at(few),`It has ${n} ${n===1?'question':'questions'} so far.`]}
  if(q.n)return own.length?['Look over your round'+(own.length>1?'s':''),at(own[0]),'It’s ready.']:['Add a round of your own',page('edit',q),'You don’t have a round yet.'];
  const wait=z.rounds.map((r,i)=>({r,i,p:people.find(p=>p.id===r.by)})).find(x=>x.p&&!x.r.q.length&&!x.r.bonus);
  if(wait)return[`Remind ${wait.p.n}`,{p:wait.p},`${wait.p.n} hasn’t started round ${wait.i+1}.`];
  if(!w)return['Say when it starts',page('edit',q,'?at=look'),'The questions are ready.'];
  return left>4*36e5?['Rehearse',page('run',q,'?rehearse=1'),'Everything’s ready. Practise before the day.']:['Run the quiz',run,'Everything’s ready.'];
}
function cardOf(q,i){
  const d=q.d,z=d?.z,T=theme(worn(z)),w=+z?.when||0,m=z&&M.length(z);let body='<p class="wait">Looking at how it’s going…</p>';
  if(d===null)body=`<p class="wait">Its details didn’t load. You can still open it.</p><div class="acts"><a class="go" href="${page('edit',q)}">${q.n?'Your rounds':'Edit the quiz'}</a></div>`;
  if(d){
    const [say,to,why]=next(q),name=r=>(r.by||'main')===d.role?'You':r.by?d.people.find(p=>p.id===r.by)?.n||'Someone else':z.me||'The main quizmaster',many=d.people.length>0;
    body=`<ol>${z.rounds.map((r,k)=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(filled).length;return `<li><i style="--c:${c[0]};--t:${c[1]}">${k+1}</i><span><b>${esc(r.name||`Round ${k+1}`)}</b>${many?`<small>${esc(name(r))}</small>`:''}</span><em>${n?`${n} ${n===1?'question':'questions'}`:'Not started'}</em></li>`}).join('')||'<li><span>No rounds yet</span></li>'}</ol><p class="why">${esc(why)}</p><div class="acts">${typeof to==='string'?`<a class="go" href="${esc(to)}">${esc(say)}</a>`:`<button class="go" data-nudge="${i}" data-to="${esc(to.p.id)}">${esc(say)}</button>`}${q.n?`${say.startsWith('Join')?'':`<a href="./?join#${esc(q.code)}">Join the quiz</a>`}`:`<a href="${page('edit',q)}">Edit</a>${say.includes('unning')||say.startsWith('Run')?'':`<a href="${page('run',q)}">Run</a>`}`}<button data-xs aria-expanded="${opened.has(q.key)}">More</button><div class="xs" ${opened.has(q.key)?'':'hidden'}>${q.n?'':`<a href="./?join#${esc(q.code)}">Join as a player</a>`}<a href="${page('edit',q,'?at=share')}">Share</a><a href="${page('edit',q,'?at=print')}">Print</a>${me.maker&&z.rounds.some(r=>(r.by||'main')===d.role&&r.q.some(filled))?`<button data-copy="${i}">Make a copy</button>`:''}</div></div>`;
  }
  return `<article data-n="${i}" style="--a:${T.join[0]};--d:${T.join[1]}"><header><h2 style='font-family:${T.fam},Gabarito,sans-serif;font-size:${29*T.fs}px'>${esc(q.title||'Untitled')}</h2><p>${w?`<b>${M.away(w)}</b>: ${esc(M.when(w))}`:d?'No date yet':''}</p><p>Players’ code <b class="pc">${esc(q.code)}</b>${m?`<span class="ln">About ${M.spell(m)}</span>`:''}</p></header>${body}</article>`;
}
let fonts=new Set(),opened=new Set();
const past=q=>+q.d?.z.when&&+q.d.z.when<Date.now()-12*36e5;
function mine(){
  const l=me.quizzes,up=l.map((q,i)=>[q,i]),order=([a],[b])=>(+a.d?.z.when||Infinity)-(+b.d?.z.when||Infinity)||0;$('yours').hidden=!l.length;
  $('ylist').innerHTML=up.filter(([q])=>!past(q)).sort(order).map(([q,i])=>cardOf(q,i)).join('')||'<p>Nothing coming up.</p>';
  const old=up.filter(([q])=>past(q)).sort(order).reverse();$('older').hidden=!old.length;$('olist').innerHTML=old.map(([q,i])=>cardOf(q,i)).join('');
  for(const q of l){const t=q.d&&theme(worn(q.d.z));if(t&&!fonts.has(t.font)){fonts.add(t.font);const e=document.createElement('link');e.rel='stylesheet';e.href=`https://fonts.googleapis.com/css2?family=${t.font}&display=swap`;document.head.append(e)}}
}
// Fills in the cards a few at a time
async function details(){const l=me.quizzes.filter(q=>q.d===undefined);await Promise.all([0,1,2,3].map(async()=>{for(let q;q=l.shift();)await detail(q)}));mine()}
async function pass(b,t){const was=b.textContent,o=await M.send(t);if(o==='copied'||o==='sent')b.textContent=o==='copied'?'Copied':'Sent';else if(o===null)dialog(`<h2>Copy this</h2><textarea rows="6" readonly>${esc(t)}</textarea><div class="row"><button data-close>Close</button></div>`);setTimeout(()=>{b.textContent=was},3000)}
const playersLink=q=>new URL('./',location.href).href.split(/[?#]/)[0]+'#'+q.code;
$('yours').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('xs'in d){const k=me.quizzes[b.closest('article').dataset.n].key,on=!opened.has(k);on?opened.add(k):opened.delete(k);b.setAttribute('aria-expanded',on);b.nextElementSibling.hidden=!on;return}
  const q=me.quizzes[d.nudge??d.link??d.copy];if(!q)return;
  if(d.link!==undefined)pass(b,playersLink(q));
  else if(d.copy!==undefined)copyOf(q);
  else if(d.nudge!==undefined){const p=q.d.people.find(p=>p.id===d.to);if(p)pass(b,M.nudgeText(q.d.z,p.n,`${here}#${q.code}-${p.key}`))}
};
// What an invited quizmaster sees first: who asked, what for, when, and one thing to press
async function show(q){
  const d=await detail(q),z=d?.z,T=theme(worn(z)),{code,title}=q,own=z?z.rounds.map((r,i)=>({r,i})).filter(({r})=>r.by===d.role):q.rounds.map(r=>({r,i:r.i-1})),n=own.reduce((n,{r})=>n+(r.q||[]).filter(filled).length,0),one=own.length===1,w=+z?.when||0,first=own.find(({r})=>!(r.q||[]).some(filled))||own[0],[go,to]=d?next(q):[n?`Carry on with your ${one?'round':'rounds'}`:'Write your round',page('edit',q)],join=go.startsWith('Join');
  $('codes').className='hello';$('codes').style.cssText=`--a:${T.join[0]};--d:${T.join[1]};--b:${T.acc};--o:${T.on}`;
  $('codes').innerHTML=`<div>${first?.r.art!==undefined?`<i class="ha">${art(first.r.art)}</i>`:''}<h1 style='font-family:${T.fam},Gabarito,sans-serif'>Hello, ${esc(q.n)}</h1><p class="lead">${own.length?`${esc(z?.me||'You’ve been asked')} ${z?.me?'would like you ':''}to write and run ${one?`round ${own[0].i+1}`:`${own.length} rounds`} of <b>${esc(title||'a quiz')}</b>${one&&own[0].r.name?`: ${esc(own[0].r.name)}`:''}.`:`You’re a quizmaster for <b>${esc(title||'this quiz')}</b>. You can add a round of your own.`}</p>${w?`<p class="lead"><b>${esc(M.when(w))}</b></p>`:''}
<div class="row"><a class="go" href="${esc(to)}">${esc(go)}</a>${join&&own.length?`<a class="alt" href="${page('edit',q,`?at=${own[0].r.id}`)}">Look over your ${one?'round':'rounds'}</a>`:'<button id="cx">Not now</button>'}</div>
${join?'<p class="lead">When it’s your turn, your controls open by themselves.</p>':'<ol><li><b>Write it when you like.</b> Eight to twelve questions takes about ten minutes. It saves as you go, and nobody else can see your questions.</li><li><b>On the day, open this page again.</b> You play like everyone else.</li><li><b>When it’s your turn, your controls open by themselves.</b> You press Next, and everyone’s screen follows.</li></ol>'}</div>`;
  $('codes').hidden=false;$('front').inert=true;if($('cx'))$('cx').onclick=unshow;const h=$('codes').querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
const unshow=()=>{$('codes').hidden=true;$('front').inert=false};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('codes').hidden&&!dlg.open)unshow()});
// A new quiz from the person's own rounds, with its pictures and clips
function copyOf(q){
  dialog(`<h2>Make a copy</h2><p id="cpw">Getting it ready…</p><form id="cpf"><label for="cpn">Name of the new quiz</label><input id="cpn" maxlength="60" autocomplete="off" value="${esc((q.title||'Quiz').slice(0,53))} (copy)"><p id="cps" role="status"></p><div class="row"><button class="solid">Make the copy</button><button type="button" data-close>Cancel</button></div></form>`,async()=>{
    let busy=false;dlg.oncancel=e=>{if(busy)e.preventDefault()};$('cpn').select();const d=await detail(q);if(!$('cpw'))return;
    if(!d)return void($('cpw').textContent='The quiz didn’t load. Close this and try again.');
    const own=d.z.rounds.filter(r=>(r.by||'main')===d.role),others=d.z.rounds.length-own.length;
    $('cpw').textContent=`The new quiz has ${own.length===1?'your round':`your ${own.length} rounds`}, with a players’ code of its own.${others?` ${others===1?'The round':`The ${others} rounds`} that belong${others===1?'s':''} to other people stay${others===1?'s':''} out.`:''} Teams and scores aren’t copied.`;
    $('cpf').onsubmit=async e=>{
      e.preventDefault();if(busy)return;const title=$('cpn').value.trim();if(!title)return $('cpn').focus();busy=true;dlg.querySelectorAll('button').forEach(b=>{b.disabled=true});$('cps').textContent='Making it…';
      try{
        q.d=undefined;const now=await detail(q);if(!now)throw 0;
        const z=M.again(now.z,now.role,title),b=await make(z);if(!b)throw 0;
        await M.fill(b,z,async id=>{const r=await fetch(`${API}/m/${q.code}/${id}`);if(r.status===404)return null;if(!r.ok)throw 0;return r.blob()},(n,all)=>{$('cps').textContent=`Copying pictures and clips: ${n} of ${all}`});
        location.href=page('edit',b,'?at=look');
      }catch{busy=false;dlg.querySelectorAll('button').forEach(b=>{b.disabled=false});$('cps').textContent='That didn’t get through. Try again.'}
    };
  });
}
$('mlooks').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="look" data-k="${k}" style="--a:${t.join[0]};--b:${t.acc};--d:${t.join[1]}">${t.n}</button>`).join('');
const wear=k=>{look=k;$('mlooks').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k))};
$('mlooks').onclick=e=>{const b=e.target.closest('[data-k]');if(b)wear(b.dataset.k)};
// First what it's for, then its name and look
$('plans').innerHTML=M.PLANS.map(p=>`<button type="button" data-plan="${p.id}">${M.icon(p)}<span><b>${p.name}</b><small>${p.hint}</small></span></button>`).join('');
$('plans').onclick=e=>{
  const b=e.target.closest('[data-plan]');if(!b)return;plan=M.PLANS.find(p=>p.id===b.dataset.plan);
  // A quick game is only a round to choose: its name and its look are set, and can be changed later
  if(plan.go==='play'&&QZ.library?.pick)return quick();
  $('plan').hidden=true;$('mf').hidden=false;$('mwhat').innerHTML=`${M.icon(plan)}<span><b>${plan.name}</b> ${plan.hint}. You can change any of it later.</span>`;$('mt').value=plan.title;wear(plan.look);say('mm','');$('mt').focus();$('mt').select();
};
const quick=()=>dialog('<div id="libbox"></div><p id="lbs" role="status"></p><div class="row"><button data-close>Cancel</button></div>',()=>{dlg.classList.add('wide');QZ.library.pick($('libbox'),async(r,p)=>{
  if(making)return;making=true;$('lbs').textContent='Making it…';try{const b=await make(M.begin('quick',p.name,plan.look,[r]));if(b)return void(location.href=page('edit',b,'?at=share'));$('lbs').textContent='That didn’t work. Try again.'}catch{$('lbs').textContent='That didn’t get through. Try again.'}making=false},
  {title:'Choose something to play',only:M.runsItself,add:n=>`Play ${n===1?'this question':`these ${n} questions`}`})});
$('mback').onclick=()=>{$('plan').hidden=false;$('mf').hidden=true;say('mm','');$('plans').querySelector(`[data-plan="${plan.id}"]`).focus()};
// Makes the quiz and puts it in the person's list
async function make(quiz){
  const r=await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({quiz})}),b=await r.json();
  if(b.code){me.quizzes=[{code:b.code,key:b.key,role:'main',title:quiz.title},...me.quizzes];keepList([{code:b.code,key:b.key,title:quiz.title},...list()]);return b}
  say('mm','That didn’t work. Try again.');return null;
}
let making=false;
// A whole quiz from the library, ready to share as it is
$('mready').hidden=!QZ.library?.pickQuiz;
$('mready').onclick=()=>dialog('<div id="libbox"></div><p id="lbs" role="status"></p><div class="row"><button data-close>Cancel</button></div>',()=>{dlg.classList.add('wide');QZ.library.pickQuiz($('libbox'),async z=>{
  if(making)return;making=true;try{const b=await make(z);if(b)return void(location.href=page('edit',b,'?at=share'));$('lbs').textContent='That didn’t work. Try again.'}catch{$('lbs').textContent='That didn’t get through. Try again.'}making=false})});
dlg.addEventListener('close',()=>dlg.classList.remove('wide'));
$('mf').onsubmit=async e=>{
  e.preventDefault();if(making)return;const title=$('mt').value.trim();if(!title){say('mm','Give the quiz a name first.');return $('mt').focus()}
  making=true;say('mm','Making it…');
  try{const z=M.begin(plan.id,title,look),b=await make(z);if(b)location.href=page('edit',b,plan.go==='people'?'?at=people&new':`?at=${z.rounds[0].id}&new`)}catch{say('mm','That didn’t get through. Check your connection and try again.')}
  making=false;
};
// A saved quiz file holds the questions with their pictures, sounds and clips
$('mfile').onclick=()=>{$('ff').click()};
$('ff').onchange=async()=>{
  const file=$('ff').files[0];$('ff').value='';if(!file)return;
  try{
    say('mm','Opening the file…');
    let o=null;try{o=JSON.parse(await file.text())}catch{}
    if(!o?.quiz?.rounds)return say('mm','That isn’t a saved quiz file.');
    const b=await make(o.quiz);if(!b)return;
    await M.fill(b,o.quiz,async id=>o.files?.[id]?(await fetch(o.files[id])).blob():null,(n,all)=>say('mm',`Adding its pictures and clips: ${n} of ${all}`));
    location.href=page('edit',b,'?at=look');
  }catch{say('mm','That file couldn’t be opened all the way. Check your connection and try again.')}
};

// ---- Inviting someone to make quizzes of their own
$('if').onsubmit=async e=>{e.preventDefault();invite($('ie').value.trim())};$('il').onclick=()=>invite('');
async function invite(email){
  if(!email&&document.activeElement!==$('il'))return say('im','Type their email address, or copy a link instead.');
  say('im',email?'Sending it…':'Making it…');
  try{
    const o=await(await fetch(`${API}/api/invite`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({email,name:$('in').value.trim(),page:new URL('quizmasters.html',location.href).href})})).json();
    if(o.sent){$('ie').value='';return say('im',`An invitation is on its way to ${email}.`)}
    if(!o.link)return say('im',({email:'That doesn’t look like an email address.',wait:'That’s a lot of invitations this hour. Try again later.'})[o.error]||'That didn’t work. Try again.');
    try{await navigator.clipboard.writeText(o.link);say('im',email?'The email couldn’t be sent. The invitation link is copied, so you can send it yourself.':'Copied. Send it to one person: it signs them in. It works for thirty days.')}catch{say('im',o.link)}
  }catch{say('im','That didn’t get through. Check your connection and try again.')}
}

// An invitation, or a quizmaster's own link, signs its owner in
async function arrive(){
  const b=INVITE?{invite:INVITE}:LCODE&&!token()?{quiz:LCODE,key:LKEY}:null;
  if(b){
    const o=await ask(b);if(INVITE)history.replaceState(null,'',location.pathname);
    if(o.token)localStorage.setItem('quiz-who',o.token);else if(INVITE&&!token()){only('signin');return say('sm','That invitation has run out. Sign in with the email address it was sent to, or ask for a new one.')}
  }
  if(token())await enter();else only('signin');
}
arrive().catch(()=>{only('signin');say('sm','That didn’t get through. Check your connection and reload the page.')});
addEventListener('hashchange',()=>{if(/^#([A-Z]{5}-|in=)/.test(location.hash))location.reload()});
}
