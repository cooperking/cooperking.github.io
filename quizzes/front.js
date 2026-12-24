// The front page: put in a code, or make a quiz
if(!quizPlay.preview){
const $=i=>document.getElementById(i),{esc,API,THEMES}=QZ;
const list=()=>{try{return JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]}catch{return[]}};
const keepList=l=>{try{localStorage.setItem('quiz-maker-mine',JSON.stringify(l))}catch{}};
const say=(i,t)=>{$(i).textContent=t};
const mark=t=>t.toUpperCase().replace(/[^A-Z0-9]/g,'');
let look='party';
async function open(raw){
  const t=mark(raw);
  if(t.length===5){
    say('cm','Looking for it…');
    try{
      const r=await(await fetch(`${API}/api/exists?code=${t}`)).json();
      if(!r.exists)return say('cm',`There’s no quiz with the code ${t}. Check it with your quizmaster.`);
    }catch{return say('cm','That didn’t get through. Check your connection and try again.')}
    history.replaceState(null,'','#'+t);$('front').hidden=true;quizPlay.play(t);return;
  }
  if(t.length===17){
    const code=t.slice(0,5),k=t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-');
    say('cm','Opening it…');
    try{
      const r=await fetch(`${API}/api/quiz?code=${code}`,{headers:{authorization:'Bearer '+k}});
      if(!r.ok)return say('cm','That quizmaster’s code doesn’t open a quiz. Check each letter and number.');
      const q=await r.json(),me=q.masters?.find(m=>m.id===q.role);history.replaceState(null,'',location.pathname+location.search);say('cm','');remember(code,k,q.quiz.title,me?.n);show(code,k,q.quiz.title,false,me&&{n:me.n,r:q.quiz.rounds.map((r,i)=>r.by===me.id?`Round ${i+1}${r.name?`, ${r.name}`:''}`:'').filter(Boolean)});
    }catch{say('cm','That didn’t get through. Check your connection and try again.')}
    return;
  }
  say('cm','A code to play is five letters. A quizmaster’s code is longer, like ABCDE-ab12-cd34-ef56.');
}
function remember(code,key,title,n){keepList([{code,key,title,...(n?{n}:{})},...list().filter(q=>q.code!==code||q.key!==key)]);mine()}
function mine(){
  const l=list();$('yours').hidden=!l.length;
  $('ylist').innerHTML=l.map(q=>`<div><b>${esc(q.title||'Untitled')}<small>${esc(q.code)}${q.n?`, as ${esc(q.n)}`:''}</small></b>${q.n?`<a href="./?join#${esc(q.code)}">Join</a><a class="lite" href="edit.html#${esc(q.code)}-${esc(q.key)}">Your round</a>`:`<a href="run.html#${esc(q.code)}-${esc(q.key)}">Run</a><a class="lite" href="edit.html#${esc(q.code)}-${esc(q.key)}">Edit</a><a class="lite" href="./?join#${esc(q.code)}">Join</a>`}<button data-c="${esc(q.code)}" data-key="${esc(q.key)}">${q.n?'Open':'Codes'}</button></div>`).join('');
}
$('ylist').onclick=e=>{const b=e.target.closest('[data-c]');if(b){const q=list().find(q=>q.code===b.dataset.c&&q.key===b.dataset.key);open(`${q.code}${q.key}`)}};
function show(code,key,title,fresh,me){
  if(me){
    $('codes').innerHTML=`<h1>Hello, ${esc(me.n)}</h1><p class="lead">You’re a quizmaster for ${esc(title||'this quiz')}. ${me.r.length?`You’re running ${esc((me.r.length>1?me.r.slice(0,-1).join('; ')+' and '+me.r.at(-1):me.r[0]))}. Nobody else can see your questions.`:'You don’t have a round yet.'}</p><div class="row"><a class="go" href="edit.html#${esc(code)}-${esc(key)}">${me.r.length>1?'Write your rounds':'Write your round'}</a><a class="go" href="./?join#${esc(code)}">Join the quiz</a><button id="cx">Close</button></div><p>On the day, join the quiz on this device. When it’s your turn, your controls open by themselves. To use another device, open your link on it first.</p>`;
    $('codes').hidden=false;$('cx').onclick=()=>{$('codes').hidden=true};return;
  }
  $('codes').innerHTML=`<h1>${esc(title||'Untitled')}</h1><dl><div><dt>Players’ code</dt><dd>${esc(code)}</dd></div><div><dt>Quizmaster’s code. Keep it to yourself</dt><dd>${esc(code)}-${esc(key)}</dd></div></dl><p>${fresh?'Save the quizmaster’s code now. It opens the quiz on any device, and there’s no way to get it back if it’s lost. ':''}Anyone with it can change the quiz.${fresh?'':' If you join as a player on this device, your controls are on the quiz page too.'}</p><div class="row"><a class="go" href="edit.html#${esc(code)}-${esc(key)}">Edit the quiz</a><a class="go" href="run.html#${esc(code)}-${esc(key)}">Run the quiz</a><a class="go" href="./?join#${esc(code)}">Join as a player</a><button id="cc">Copy both codes</button><button id="cx">Close</button></div>`;
  $('codes').hidden=false;
  $('cx').onclick=()=>{$('codes').hidden=true};
  $('cc').onclick=async()=>{const t=`${title}\nTo play: ${new URL('./',location.href).href.split('#')[0]}#${code}\nQuizmaster’s code: ${code}-${key}`;try{await navigator.clipboard.writeText(t);$('cc').textContent='Copied'}catch{$('cc').textContent='Couldn’t copy'}};
}
$('cf').onsubmit=e=>{e.preventDefault();open($('code').value)};
$('mlooks').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="look" data-k="${k}" aria-pressed="${k===look}" style="--a:${t.join[0]};--b:${t.acc};--d:${t.join[1]}">${t.n}</button>`).join('');
$('mlooks').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;look=b.dataset.k;$('mlooks').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
async function make(quiz){
  const password=$('mp').value;if(!password)return say('mm','Type the password for making quizzes first.'),null;
  const r=await fetch(`${API}/api/new`,{method:'POST',body:JSON.stringify({password,quiz})}),b=await r.json();
  if(b.code){remember(b.code,b.key,quiz.title);return b}
  say('mm',b.error==='wait'?'Too many tries. Wait ten minutes, then try again.':b.error==='password'?'That password isn’t right. Ask whoever runs this page for it.':'That didn’t work. Try again.');return null;
}
$('mf').onsubmit=async e=>{
  e.preventDefault();const title=$('mt').value.trim();if(!title)return say('mm','Give the quiz a name first.');
  say('mm','Making it…');
  try{const b=await make(QZ.blank(title,look));if(b){say('mm','');show(b.code,b.key,title,true)}}catch{say('mm','That didn’t get through. Check your connection and try again.')}
};
// A saved quiz file holds the questions with their pictures, sounds and clips
$('mfile').onclick=()=>{if(!$('mp').value)return say('mm','Type the password for making quizzes first.');$('ff').click()};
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
    say('mm','');show(b.code,b.key,o.quiz.title,true);
  }catch{say('mm','That file couldn’t be opened all the way. Check your connection and try again.')}
};
mine();
const start=decodeURIComponent(location.hash.slice(1));
if([5,17].includes(mark(start).length))open(start);
$('front').hidden=false;if(TV)setTimeout(()=>quizPlay.choose(),100);
addEventListener('hashchange',()=>{if([5,17].includes(mark(location.hash).length))location.reload()});
}
