// The quizmasters' page: sign in with an email, then the person's quizzes and making a new one
{
const $=i=>document.getElementById(i),{esc,API,THEMES}=QZ;
const list=()=>{try{return JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]}catch{return[]}};
const keepList=l=>{try{localStorage.setItem('quiz-maker-mine',JSON.stringify(l))}catch{}};
const token=()=>{try{return localStorage.getItem('quiz-who')||''}catch{return''}},say=(i,t)=>{$(i).textContent=t};
const [,LCODE,LKEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[],TO=new URLSearchParams(location.search).get('to');
let look='party',me=null;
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
  say('who',me.email||me.name);$('addem').hidden=!!me.email;$('make').hidden=!me.maker;$('nomake').hidden=me.maker;$('invite').hidden=!me.maker;mine();only('front');
  if(LCODE){const q=me.quizzes.find(q=>q.code===LCODE&&q.key===LKEY);history.replaceState(null,'',location.pathname);if(q){if(['edit','run'].includes(TO))return location.replace(`${TO}.html#${LCODE}-${LKEY}`);show(q)}else say('mm','That link doesn’t open a quiz any more. Ask for a new one.')}
}

// ---- The person's quizzes
const roundsOf=q=>q.rounds.map(r=>`Round ${r.i}${r.name?`, ${r.name}`:''}`),join=l=>l.length>1?l.slice(0,-1).join('; ')+' and '+l.at(-1):l[0]||'';
function mine(){
  const l=me.quizzes;$('yours').hidden=!l.length;
  $('ylist').innerHTML=l.map((q,i)=>`<div><b>${esc(q.title||'Untitled')}<small>${q.n?(q.rounds.length?`You’re running ${esc(join(roundsOf(q)))}`:'You don’t have a round yet'):`Players’ code ${esc(q.code)}`}</small></b>${q.n?`<a href="edit.html#${q.code}-${q.key}">${q.rounds.length>1?'Your rounds':'Your round'}</a>`:`<a href="run.html#${q.code}-${q.key}">Run</a><a class="lite" href="edit.html#${q.code}-${q.key}">Edit</a>`}<a class="lite" href="./?join#${q.code}">Join</a>${q.n?'':`<button data-i="${i}">Codes</button>`}</div>`).join('');
}
$('ylist').onclick=e=>{const b=e.target.closest('[data-i]');if(b)show(me.quizzes[b.dataset.i])};
function show(q,fresh){
  const {code,key,title}=q,at=`${esc(code)}-${esc(key)}`;
  $('codes').innerHTML=q.n?`<h1>Hello, ${esc(q.n)}</h1><p class="lead">You’re a quizmaster for ${esc(title||'this quiz')}. ${q.rounds.length?`You’re running ${esc(join(roundsOf(q)))}. Nobody else can see your questions.`:'You can add a round of your own.'}</p><div class="row"><a class="go" href="edit.html#${at}">${q.rounds.length>1?'Write your rounds':'Write your round'}</a><a class="go" href="./?join#${esc(code)}">Join the quiz</a><button id="cx">Close</button></div><p>On the day, join the quiz on this device. When it’s your turn, your controls open by themselves. On another device, sign in here first.</p>`
    :`<h1>${esc(title||'Untitled')}</h1><dl><div><dt>Players’ code</dt><dd>${esc(code)}</dd></div></dl><div class="row"><a class="go" href="edit.html#${at}">Edit the quiz</a><a class="go" href="run.html#${at}">Run the quiz</a><a class="go" href="./?join#${esc(code)}">Join as a player</a><button id="cc">Copy players’ link</button><button id="cx">Close</button></div><p>${fresh?'It’s in your list whenever you sign in, on any device. ':''}If you join as a player on this device, your controls are on the quiz page too.</p>`;
  $('codes').hidden=false;$('cx').onclick=()=>{$('codes').hidden=true};
  if($('cc'))$('cc').onclick=async()=>{const t=new URL('./',location.href).href.split('#')[0].split('?')[0]+'#'+code;try{await navigator.clipboard.writeText(t);$('cc').textContent='Copied'}catch{$('cc').textContent=t}};
}
$('mlooks').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="look" data-k="${k}" aria-pressed="${k===look}" style="--a:${t.join[0]};--b:${t.acc};--d:${t.join[1]}">${t.n}</button>`).join('');
$('mlooks').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;look=b.dataset.k;$('mlooks').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
async function make(quiz){
  
  const r=await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({quiz})}),b=await r.json();
  if(b.code){me.quizzes=[{code:b.code,key:b.key,role:'main',title:quiz.title},...me.quizzes];keepList([{code:b.code,key:b.key,title:quiz.title},...list()]);mine();return b}
  say('mm','That didn’t work. Try again.');return null;
}
$('mf').onsubmit=async e=>{
  e.preventDefault();const title=$('mt').value.trim();if(!title)return say('mm','Give the quiz a name first.');
  say('mm','Making it…');
  try{const b=await make(QZ.blank(title,look));if(b){say('mm','');show({code:b.code,key:b.key,title},true)}}catch{say('mm','That didn’t get through. Check your connection and try again.')}
};
// A saved quiz file holds the questions with their pictures, sounds and clips
$('mfile').onclick=()=>{$('ff').click()};
$('ff').onchange=async()=>{
  const file=$('ff').files[0];$('ff').value='';if(!file)return;
  try{
    say('mm','Opening the file…');
    const o=JSON.parse(await file.text());if(!o.quiz?.rounds)return say('mm','That isn’t a saved quiz file.');
    const b=await make(o.quiz);if(!b)return;
    const map={},all=Object.entries(o.files||{});let n=0;
    for(const [old,url] of all){
      say('mm',`Adding its pictures and clips: ${++n} of ${all.length}`);
      const blob=await(await fetch(url)).blob(),r=await(await fetch(`${API}/api/media?code=${b.code}`,{method:'POST',headers:{authorization:'Bearer '+b.key,'content-type':blob.type.split(';')[0]},body:blob})).json();
      if(!r.id)throw 0;map[old]=r.id;
    }
    const fix=q=>{for(const k of ['m','am'])if(q?.[k]&&q[k].k!=='film'){if(map[q[k].id])q[k].id=map[q[k].id];else delete q[k]}};
    for(const r of o.quiz.rounds){r.q.forEach(fix);(r.eg||[]).forEach(fix);fix(r.bonus)}
    if(all.length){const w=await fetch(`${API}/api/quiz?code=${b.code}`,{method:'PUT',headers:{authorization:'Bearer '+b.key},body:JSON.stringify({quiz:o.quiz,rev:1})});if(!w.ok)throw 0}
    say('mm','');show({code:b.code,key:b.key,title:o.quiz.title},true);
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
