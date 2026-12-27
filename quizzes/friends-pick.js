(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='a9db70ee4b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('a9db70ee4b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Choosing a small game: which one, how many questions, and how hard. The page that gets a link uses it, and so does the players' page for the next game.
// QZ.gamePick(box,{last,likes,only}) draws it in a box and gives {value(),likes(l)}, which shows who fancies what from then on. last: {quiz,n,lv,slow} what was chosen before, and fresh: {id: how many questions of it these people haven't had, where that is few}. likes: [[name,id]] who fancies what. only: a function that is given the id of whatever is pressed, for somebody who only suggests
{
const {esc,art,GAMES}=QZ,all=[...GAMES.quizzes,...GAMES.subjects],COLOURS=['#ff7ab0','#f6b91c','#93cfea','#8fd3a6','#ffb27d','#c3b4f0'];let made=0;
QZ.gameOf=id=>all.find(g=>g.id===id);
QZ.gamePick=(box,o={})=>{
  const k=++made,last=o.last||{},by=(id,l)=>{l=l.filter(x=>x[1]===id).map(x=>x[0]);return l.length?`${esc(QZ.some(l))} would like this`:''},seg=(name,legend,l,cls)=>`<fieldset class="fp-s ${cls}"><legend>${legend}</legend><div>${l.map(([v,t,s])=>`<label><input type="radio" name="${name+k}" value="${v}"><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></label>`).join('')}</div></fieldset>`;
  box.innerHTML=`<fieldset class="fp-q"><legend>${o.only?'What would you like to play?':'Choose a game'}</legend><div>${GAMES.quizzes.map((g,i)=>`<label class="${i?'':'fp-1'}" style="--p:${COLOURS[i%COLOURS.length]}"><input type="radio" name="quiz${k}" value="${g.id}"><i aria-hidden="true">${art(g.art)}</i><span><b>${esc(g.name)}</b><small>${esc(g.line)}</small><em data-l="${g.id}"></em></span></label>`).join('')}<label class="fp-o"><span><b>Or a subject</b><em data-l=""></em></span><select aria-label="A subject"><option value="">Choose one</option>${GAMES.subjects.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label></div></fieldset><p class="fp-t" role="status"></p>
${o.only?'':`${seg('n','How many questions?',GAMES.lengths.map(([n,m])=>[n,n,`about ${m} minutes`]),'fp-n')}${seg('lv','How hard?',GAMES.levels,'fp-l')}${seg('slow','How long to answer?',[['','Usual time'],['1','Plenty of time']],'fp-w')}`}`;
  const $=s=>box.querySelector(s),radios=n=>[...box.querySelectorAll(`input[name="${n+k}"]`)],select=$('select'),tip=$('.fp-t'),now=()=>select.value||radios('quiz').find(r=>r.checked)?.value||'',val=n=>radios(n).find(r=>r.checked)?.value;
  // A game that has only so many questions leaves out the longer ones, and one with a level of its own doesn't ask how hard
  function fit(){
    const g=QZ.gameOf(now());$('.fp-o').classList.toggle('on',!!select.value);if(o.only)return;const l=radios('n');l.forEach((x,i)=>{const s=x.parentNode.querySelector('small'),b=s.previousSibling;x.disabled=!!g?.most&&+x.value>g.most;b.textContent=g?.turns&&!x.disabled?i?'Two turns':'One turn':x.value;s.textContent=x.disabled?'Not this one':g?.turns?'for each of you':`about ${GAMES.minutes(g,+x.value,!!val('slow'))} minutes`});$('.fp-n legend').textContent=g?.turns?'How many turns?':'How many questions?';const few=o.last?.fresh?.[g?.id];
    if(l.find(x=>x.checked)?.disabled)l.filter(x=>!x.disabled).at(-1).checked=true;$('.fp-l').hidden=!!g?.set;tip.textContent=few!==undefined&&few<+val('n')?few?`You’ve had all but ${few===1?'one':few} of these. The others would be old ones again.`:'You’ve had all of these. They would be old ones again.':g?.needs&&!o.last?.people?'This one needs three of you.':g?.least&&!o.last?.people?`Best with ${g.least===3?'three':g.least} or more. Two will do.`:'';
  }
  function choose(id){const r=radios('quiz').find(r=>r.value===id);for(const x of radios('quiz'))x.checked=x===r;select.value=r?'':id;fit()}
  if(!o.only){(radios('n').find(r=>+r.value===last.n)||radios('n')[1]).checked=true;(radios('lv').find(r=>r.value===last.lv)||radios('lv')[1]).checked=true;radios('slow')[+!!last.slow].checked=true;choose(QZ.gameOf(last.quiz)?last.quiz:GAMES.quizzes[0].id)}
  box.addEventListener('change',e=>{if(e.target.name===`quiz${k}`)choose(e.target.value);else if(e.target===select)choose(e.target.value||GAMES.quizzes[0].id);else fit();if(o.only&&(e.target===select?select.value:e.target.name===`quiz${k}`))o.only(now())});
  // Who fancies what, beside each one. A subject is named beside the list of them
  function likes(l){
    for(const e of box.querySelectorAll('[data-l]')){const id=e.dataset.l,t=id?by(id,l):[...new Set(l.map(x=>x[1]))].filter(x=>GAMES.subjects.some(g=>g.id===x)).slice(0,2).map(x=>`${esc(QZ.gameOf(x).name)}: ${esc(QZ.some(l.filter(y=>y[1]===x).map(y=>y[0])))}`).join('<br>');if(e.dataset.h!==t){e.dataset.h=t;e.innerHTML=t}e.hidden=!t}
  }
  likes(o.likes||[]);
  return{likes,value:()=>({quiz:now(),n:+val('n')||10,lv:val('lv')||'mix',slow:!!val('slow')})};
};
QZ.some=l=>l.length<2?l.join(''):l.length>4?`${l.slice(0,3).join(', ')} and ${l.length-3} more`:`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
}
