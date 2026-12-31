(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='c455ae5a90'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('c455ae5a90'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The home page, for everyone: playing on your own, joining with a code, and making a quiz. For someone signed in it has their quizzes too
{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,filled,media,art}=QZ,M=QZ.make;
const list=()=>{try{return JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]}catch{return[]}};
// What is open on this page, as this device last left it: {open: My quizzes, daily: Together, every day, at: the key of the quiz whose buttons are out}
const home_=o=>{let h={};try{h=JSON.parse(localStorage.getItem('quiz-home'))||{}}catch{}if(o)try{localStorage.setItem('quiz-home',JSON.stringify({...h,...o}))}catch{}return o?{...h,...o}:h};
// The quiz that was made in this visit, until My quizzes is folded away
const made_=k=>{try{if(k===undefined)return sessionStorage.getItem('quiz-home-made')||'';k?sessionStorage.setItem('quiz-home-made',k):sessionStorage.removeItem('quiz-home-made')}catch{}return''};
const keepList=l=>{try{localStorage.setItem('quiz-maker-mine',JSON.stringify(l))}catch{}};
const token=()=>{try{return localStorage.getItem('quiz-who')||''}catch{return''}},say=(i,t)=>{$(i).textContent=t};
const [,LCODE,LKEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[],ASKED=new URLSearchParams(location.search),TO=ASKED.get('to');
const GROUP=/^[a-z0-9]{20}$/.test(ASKED.get('group')||'')?ASKED.get('group'):'';
let look='party',plan=null,me=null;
const INVITE=/^#in=([a-z0-9]{40})$/.exec(location.hash)?.[1];
const only=i=>{for(const k of ['opening','signin','front','making','tvshow'])$(k).hidden=k!==i};
// The letters of a television whose square was pointed at
const telly=()=>/^#tv=([A-Za-z]{5})$/.exec(location.hash)?.[1].toUpperCase()||'';
// Which part the address asks for: the page itself, #signin, #make, or #tv= and a television's letters
const part=()=>telly()?'telly':location.hash==='#make'?'making':location.hash==='#signin'||(LCODE&&!me&&!token())?'signin':'front';
function go(h){history.replaceState(null,'',location.pathname+h);route()}
let tvOn='';
function route(){
  // Whoever signs in on the way to a television goes on to it
  const p=part(),tv_=QZ.telly.waiting;if(p==='signin'&&me&&!me.device)return go(tv_()?'#tv='+tv_():'');if(p==='signin'&&tvOn)tv_(tvOn);tvOn=p==='telly'?telly():'';
  if(p==='telly'){tv_('');only('tvshow');const l=me?.quizzes||list();return QZ.telly.offer($('tvshow'),telly(),{mine:l,maker:me?!!me.maker:l.some(q=>!q.n),friends:document.body.dataset.friends==='1',guest:!token(),open:show_,quick:()=>{history.pushState(null,'',location.pathname+'#make');route();plan=M.PLANS.find(p=>p.id==='quick');quick()}})}
  if(p==='making'&&me)only('making');else if(p==='front')only('front');
  else{only('signin');needs(p==='making');$('signin').querySelector('h1').textContent=p==='making'?'Make a quiz':LCODE?'Sign in to open your quiz':'Sign in';$('signin').querySelector('.lead').textContent=p==='making'?'Quizzes are made by invitation for now.':LCODE?'We email you six numbers to type here. There’s no password.':'To open quizzes you’ve made. We email you six numbers to type here.'}
  scrollTo(0,0);const f=p==='front'?null:$(p==='making'&&me?'making':'signin').querySelector('h1');if(f&&moved)f.focus({preventScroll:true});
}
let moved=false;
// Making a quiz: what is needed is said before anything is asked for. known: the password, once it has been found right
let known='',making_=false;
function needs(on){making_=on;$('haspw').hidden=!on||!!known||!$('kf').hidden;$('neither').hidden=!on||!!known;$('byinv').hidden=!on||!!known||!$('kf').hidden;$('wf').hidden=true;$('ef').hidden=!$('kf').hidden;$('ef').querySelector('label').textContent=on?known?'Your email address, so that your quizzes are there on any device':'The email address you were invited with':'Your email address'}
$('haspw').onclick=()=>{$('ef').hidden=$('haspw').hidden=true;$('wf').hidden=false;say('sm','');$('wp').focus()};$('wback').onclick=()=>{needs(true);say('sm','');$('em').focus()};
$('wf').onsubmit=async e=>{
  e.preventDefault();const t=$('wp').value.trim();if(!t)return;say('sm','Checking it…');
  try{const o=await(await fetch(`${API}/api/new`,{method:'POST',body:JSON.stringify({password:t})})).json();if(!o.ok)return say('sm',o.error==='wait'?'Too many tries. Wait ten minutes, then try again.':'That password isn’t right.');known=t;$('wp').value='';needs(true);say('sm','That’s right. One more thing.');$('em').focus()}catch{say('sm','That didn’t get through. Try again.')}
};

// ---- Joining with a code
const five=t=>t.replace(/^.*#/,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
async function join(box,out,raw){
  const t=five(raw);if(t.length===17){location.hash=`${t.slice(0,5)}-${t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-')}`;return}
  if(t.length!==5){say(out,'A code is five letters.');return $(box).focus()}
  // The letters beside the square on a television
  if(QZ.telly.LETTERS.test(t)){location.hash='tv='+t;return}
  say(out,'Looking for it…');
  try{
    const o=await(await QuizLink.fetch(`${API}/api/exists?code=${t}`)).json();if(o.error==='wait')return say(out,'Too many tries. Wait a minute and try again.');if(o.exists===undefined)throw 0;
    if(!o.exists)return say(out,o.over?'That game has finished.':`There’s no quiz with the code ${t}. Check it with your quizmaster.`);
    location.hash=t;
  }catch{say(out,'That didn’t get through. Check your connection and try again.')}
}
for(const [f,b,o] of [['cf','code','cm'],['cf2','code2','cm2']]){
  let was='',soon;$(f).onsubmit=e=>{e.preventDefault();clearTimeout(soon);join(b,o,$(b).value)};
  $(b).oninput=()=>{const t=five($(b).value);clearTimeout(soon);if([5,17].includes(t.length)&&t!==was)soon=setTimeout(()=>{was=t;join(b,o,t)},t.length===5?700:0);else if(t.length<5){was='';say(o,'')}};
  if([5,17].includes(five($(b).value).length))join(b,o,$(b).value);
}
$('tjoin').onclick=()=>{const f=$('cf2');f.hidden=!f.hidden;$('tjoin').setAttribute('aria-expanded',!f.hidden);if(!f.hidden)$('code2').focus()};

// ---- Play with friends: whether it is on, asked at most every ten minutes. Then who has played in this device's leagues
QZ.league.door().then(()=>{const on=QZ.league.friends();if(on!==undefined&&document.body.dataset.friends!==String(+on)){document.body.dataset.friends=on?1:0;if(!$('tvshow').hidden)route()}return QZ.league.refresh()}).then(own);

// ---- What this device last played with other people, over the ways in. A person's own quizzes have their cards further down
const lately=()=>{const b=$('last'),many=!$('tiles').hidden,h=QZ.lately.card(list().filter(q=>!q.n).map(q=>q.code),many);if(b.h!==h){b.h=h;b.innerHTML=h}b.hidden=!h;
  // Whoever has quizzes has the ways of playing first, then the quizzes, and what was played under them. A game that is on now stays above everything
  const at=!many||/l-now/.test(h)?$('onnow'):$('yours');if(at.nextElementSibling!==b)at.after(b)};
// ---- The family's place, at the top, for whoever plays every day with somebody; for everybody else, how to begin. Then playing on your own: what has been played today, on this device
function own(){
  const L=QZ.league;L.atHome();const h=L.family(QZ.been()),f=$('family');if(f._h!==h){f._h=h;f.innerHTML=h}daily(h);const fam=L.on()&&L.byPlay().length+L.screens().length>0;$('everyday').hidden=fam||!L.on()||L.asked().length>0;$('tlink').hidden=!L.on()||!L.byPlay().length||!!L.self().c;
  const d=QZ.been.greet($('ownplay').closest('.door'),fam);if(d)$('ownsmall').textContent=d[1];
}
// For whoever has quizzes it is folded away to a line, unless somebody waits for an answer there
function daily(h){
  const L=QZ.league,v=!$('tiles').hidden&&L.on()&&L.byPlay()[0]?.v,must=/class="l-ask"|l-gone/.test(h),fold=!!h&&!!v&&!must,on=!fold||!!home_().daily;$('dh').hidden=!fold;$('daily').hidden=!h;$('daily').classList.toggle('folds',fold);$('family').hidden=!h||!on;
  if(fold){$('db').setAttribute('aria-expanded',on);$('db').innerHTML=`<b>Together, every day</b><span>${esc(L.title(v))}. ${esc(L.stands(v))}</span>`}
}
$('db').onclick=()=>{home_({daily:!home_().daily});daily($('family')._h)};
document.addEventListener('league',own);addEventListener('pageshow',e=>{if(e.persisted){own();QZ.league.refresh().then(own)}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('front').hidden){own();QZ.league.refresh().then(own)}});

// ---- Signing in
let email='';
const ask=b=>fetch(`${API}/api/signin`,{method:'POST',body:JSON.stringify(b)}).then(r=>r.json());
$('ef').onsubmit=async e=>{
  e.preventDefault();email=$('em').value.trim();say('sm','Sending it…');
  try{
    const o=await ask({email});if(o.error==='wait'&&o.at){
      // No more codes for now: when there can be another, and what to do until then
      const t='You can have another at '+new Date(o.at).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit',hour12:true}).replace(/:00/,'').replace(/\s/,'').replace(':','.')+'.',many=o.day&&`That’s a lot of codes for one day${o.home?' from this connection. Try again tomorrow, or on another connection, such as mobile data.':'. Try again tomorrow.'}`,rest=list().length?' The quizzes on this device open without one, at griffquiz.com/new.':' Playing needs no code.';if(!o.live)return say('sm',many?many+rest:`That’s all the codes there are for this address this hour. ${t} Another address of yours works now.${rest}`);
      $('ef').hidden=$('haspw').hidden=true;$('kf').hidden=false;$('kc').value='';$('kc').focus();return say('sm',many?`${many} The last code still works: it’s in the newest email to ${email}.`:`That’s all the codes for this hour, but the last one still works. It’s in the newest email to ${email}. ${t}`);
    }
    if(o.error)return say('sm',({email:'That doesn’t look like an email address.',wait:'That’s a lot of codes this hour. Try again later.',mail:'The email couldn’t be sent. Try again in a minute.'})[o.error]||'That didn’t work. Try again.');
    $('ef').hidden=$('haspw').hidden=true;$('kf').hidden=false;$('kc').value='';$('kc').focus();say('sm',`A code is on its way to ${email}. It works for ten minutes. If it isn’t there, look in your junk mail.`);
  }catch{say('sm','That didn’t get through. Check your connection and try again.')}
};
$('addem').onclick=()=>{only('signin');needs(false);$('signin').querySelector('h1').textContent='Sign in';$('signin').querySelector('.lead').textContent='';$('em').focus();say('sm','Sign in with your email address and these quizzes come with you. Then you can open them on any device.')};
$('again').onclick=()=>{$('kf').hidden=true;needs(making_);say('sm','');$('em').focus()};
$('kf').onsubmit=async e=>{
  e.preventDefault();say('sm','Checking it…');
  try{
    const o=await ask({email,code:$('kc').value,was:token()});if(!o.token)return say('sm',o.error==='code'?'That isn’t the code. Check the email and try again.':'That code has run out. Send a new one.');
    localStorage.setItem('quiz-who',o.token);moved=true;$('kf').hidden=true;if(known)await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({password:known})}).catch(()=>{});known='';await enter();route();
  }catch{say('sm','That didn’t get through. Check your connection and try again.')}
};
// Someone who hasn't been invited can use the password instead
$('pf').onsubmit=async e=>{
  e.preventDefault();say('pm','Checking it…');
  try{const o=await(await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({password:$('pw').value})})).json();if(o.ok){$('pw').value='';await enter();route()}else say('pm',o.error==='wait'?'Too many tries. Wait ten minutes, then try again.':'That password isn’t right.')}catch{say('pm','That didn’t get through. Try again.')}
};
const leave=async to=>{await fetch(`${API}/api/me`,{method:'DELETE',headers:{authorization:'Bearer '+token()}}).catch(()=>{});try{localStorage.removeItem('quiz-who');localStorage.removeItem('quiz-home');sessionStorage.removeItem('quiz-home-y')}catch{}made_('');keepList([]);history.replaceState(null,'',location.pathname+to);location.reload()};$('out').onclick=()=>leave('');
const SAME='It’s for the same people as last time. Give it a date, and those who played see the invitation at griffquiz.com/new.';
// The quizzes on this device open without signing in, as each has its key here. This is what there is when nobody has signed in, or when a browser has cleared the sign-in away
const atHand=()=>{const l=list().filter(q=>q.code&&q.key);return l.length?{email:'',name:'',device:true,maker:l.some(q=>!q.n),quizzes:l.map(q=>({code:q.code,key:q.key,title:q.title||'',rounds:[],role:q.n?'':'main',...(q.n?{n:q.n}:{})}))}:null};
function unsigned(){
  me=atHand();if(LCODE&&!me?.quizzes.some(q=>q.code===LCODE&&q.key===LKEY))me=null;shown();if(!me)return;$('make').hidden=!me.maker;$('nomake').hidden=me.maker;if(GROUP&&me.maker){again_();$('mwhy').textContent=SAME;history.replaceState(null,'',location.pathname+'#make')}mine();details().then(offerSame);if(location.hash!=='#signin')wanted();
  if(LCODE){history.replaceState(null,'',location.pathname);if(['edit','run'].includes(TO))location.replace(`${TO}.html#${LCODE}-${LKEY}`)}
}
// ?again= and ?copy= with a quiz's code: it is to be played again, or copied. With #signin that waits until somebody has signed in
function wanted(){const g=ASKED.get('again'),c=ASKED.get('copy')||g,q=c&&me.quizzes.find(q=>q.code===c);if(c)history.replaceState(null,'',location.pathname);if(q)(g?replay:copyOf)(q)}
// Quizzes already on this device, and the one in the link, join the person's list
async function enter(){
  const had=list().map(q=>q.key),add=[...(LCODE?[{code:LCODE,key:LKEY}]:[]),...list().map(q=>({code:q.code,key:q.key}))];
  const r=await fetch(`${API}/api/me`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({add})});
  if(r.status===401){try{localStorage.removeItem('quiz-who')}catch{}return unsigned()}
  me=await r.json();if(!me.quizzes)throw 0;
  // The order that this device has, where the one opened last comes first. Before them, those that it hasn't had yet
  me.quizzes=me.quizzes.map((q,i)=>[had.indexOf(q.key),i,q]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  keepList(me.quizzes.map(q=>({code:q.code,key:q.key,title:q.title,...(q.n?{n:q.n}:{})})));lately();
  say('who',me.email||me.name);$('addem').hidden=!!me.email;shown();$('make').hidden=!me.maker;$('nomake').hidden=me.maker;$('invite').hidden=!me.maker;if(GROUP)$('mwhy').textContent=SAME,moved=true,again_();if(GROUP&&me.maker)history.replaceState(null,'',location.pathname+'#make');mine();details().then(offerSame);
  if(LCODE){const q=me.quizzes.find(q=>q.code===LCODE&&q.key===LKEY);history.replaceState(null,'',location.pathname);if(q){if(['edit','run'].includes(TO))return location.replace(`${TO}.html#${LCODE}-${LKEY}`);if(q.n)await show(q);else if(!me.maker)only('front')}else tell('That link doesn’t open a quiz any more. Ask for a new one.')}
  // Someone who came by an emailed invitation goes to the round that’s waiting for them
  else if(INVITE){const q=me.quizzes.find(q=>q.n&&q.rounds.length)||me.quizzes.find(q=>q.n);if(q)await show(q)}
  wanted();
}

// ---- The person's quizzes
// What a quiz wears: its own look when it has one
const worn=z=>QZ.looks?.of?.(z)??z?.theme;
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
dlg.onclick=e=>{if(e.target===dlg&&!dlg.querySelector('input,textarea')||e.target.closest('[data-close]'))dlg.close()};
const tell=t=>dialog(`<p class="lead">${esc(t)}</p><div class="row"><button class="solid" data-close>Close</button></div>`);
const page=(n,q,x='')=>`${n}.html${x}#${esc(q.code)}-${esc(q.key)}`,here=QZ.home();
const roundsOf=q=>q.rounds.map(r=>`round ${r.i}${r.name?`, ${r.name}`:''}`),listed=l=>l.length>1?l.slice(0,-1).join('; ')+' and '+l.at(-1):l[0]||'',cap=t=>t[0].toUpperCase()+t.slice(1);
// When a quiz got to its end, who won and the first three. An older one only has the place it was left at
const ended=M.ended;
// Everything the service lets this person see of a quiz: their own rounds, and names and numbers for the rest
async function detail(q){
  if(q.d!==undefined)return q.d;
  try{const o=await(await fetch(`${API}/api/quiz?code=${q.code}`,{headers:{authorization:'Bearer '+q.key}})).json();if(!o.quiz)throw 0;QZ.pass(q.code,o.files);q.d={z:{...o.quiz,rounds:o.quiz.rounds||[]},role:o.role||'main',people:o.masters||[],done:ended(o.sync),live:!!(o.sync?.pos&&o.sync.pos!=='hold')&&!ended(o.sync),pos:o.sync?.pos||'',on:o.sync?.on||0,page:o.page||null,coming:o.coming||[],group:o.group||''}}catch{q.d=null}
  return q.d;
}
const lacks=x=>filled(x)&&!x.a.trim()||!filled(x)&&x?.mc?.l.some(t=>t.trim()&&!/^(true|false)$/i.test(t.trim()));
// The one next thing to do for a quiz: [what the button says, where it goes or who to remind, why]
function next(q){
  const run=page('run',q),{z,role,people}=q.d,own=z.rounds.map((r,i)=>({r,i})).filter(({r})=>(r.by||'main')===role),w=+z.when||0,left=w-Date.now(),soon=w&&left<4*36e5&&left>-12*36e5;
  const at=x=>page('edit',q,`?at=${x.r.id}`),label=x=>`round ${x.i+1}`,none=own.find(({r})=>!r.q.some(filled)&&!filled(r.bonus)),part=own.find(({r})=>[...r.q,r.bonus].some(lacks));
  // What keeps the main quizmaster's quiz from being ready is the same as in the editor
  const gaps=q.n?[]:M.left(z,role,people),g=gaps[0],had=!z.rounds.some(r=>r.q.some(filled))?'Nothing written yet':gaps.length===1?'One thing left':`${gaps.length} things left`;
  if(q.d.live&&(!w||left<4*36e5||Date.now()-q.d.on<12*36e5))return q.n?['Join the quiz',`./?join#${q.code}`,'It has started.']:['Carry on',run,`It has started, and got as far as ${(r=>r?r.name||`round ${z.rounds.indexOf(r)+1}`:'the scores')(z.rounds.find(r=>q.d.pos.slice(1)===r.id))}.`];
  if(soon&&(q.n||z.rounds.some(r=>r.q.some(filled))))return q.n?['Join the quiz',`./?join#${q.code}`,'When it’s your turn, your controls open by themselves.']:['Run the quiz',run,'It’s nearly time.'];
  if(g&&g.by)return[`Remind ${people.find(p=>p.id===g.by)?.n||'them'}`,{p:people.find(p=>p.id===g.by)||{id:g.by}},had];
  if(g)return[g.none?`Write ${label({i:z.rounds.findIndex(r=>r.id===g.at)})}`:g.at?`Finish ${label({i:z.rounds.findIndex(r=>r.id===g.at)})}`:'Add a round',page('edit',q,g.at?`?at=${g.at}${g.q?`&go=${g.q}`:''}`:''),had];
  if(none&&q.n)return[`Write ${own.length===1?'your round':label(none)}`,at(none),none.r.name?`${none.r.name} has no questions yet.`:`${cap(label(none))} has no questions yet.`];
  if(part)return[`Finish ${q.n&&own.length===1?'your round':label(part)}`,at(part),'A question is missing its answer.'];
  const few=own.find(({r})=>r.q.filter(filled).length<5);
  if(q.n&&few){const n=few.r.q.filter(filled).length;return[`Carry on with ${own.length===1?'your round':label(few)}`,at(few),`It has ${n} ${n===1?'question':'questions'} so far.`]}
  if(q.n)return own.length?['Look over your round'+(own.length>1?'s':''),at(own[0]),'It’s ready.']:['Add a round of your own',page('edit',q),'You don’t have a round yet.'];
  if(!w)return['Run the quiz',run,'Ready to run'];
  return left>4*36e5?['Rehearse',page('run',q,'?rehearse=1'),'Ready to run']:['Run the quiz',run,'Ready to run'];
}
// A quiz that has been played: who won, and what can be done with it now
const past_=(ms,at)=>ms?`${M.away(ms)}: ${new Date(ms).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',...(Date.now()-ms>150*864e5?{year:'numeric'}:{})}).replace(',','')}${at?`, ${M.clock(new Date(ms))}`:''}`:'Played';
// Whether another quiz of the same name was played on the same day. The time tells them apart
const twin=q=>me.quizzes.some(x=>x!==q&&x.title===q.title&&x.d?.done?.at&&new Date(x.d.done.at).toDateString()===new Date(q.d.done.at).toDateString());
const resultsOf=q=>q.d.page?`evenings.html#${esc(q.d.page.group)}/${esc(q.d.page.id)}`:q.n?'':page('run',q,'?results=1');
// ---- One line for each quiz: its name and how it stands. A press puts its buttons under it, those of one quiz at a time
// When it starts, or was played, in few words: Today at 7.30pm, Thursday at 7.30pm, 6 February at 3pm
const day_=ms=>{const n=Math.round((new Date(ms).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5),D=new Date(ms);return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>0&&n<7?D.toLocaleDateString('en-GB',{weekday:'long'}):D.toLocaleDateString('en-GB',{day:'numeric',month:'long',...(Math.abs(n)>150?{year:'numeric'}:{})})},time_=ms=>`${day_(ms)} at ${M.clock(new Date(ms))}`;
function state(q){
  const d=q.d;if(!d)return d===null?'It didn’t load':'…';if(d.done)return!d.done.at?'Played':`Played ${twin(q)?time_(d.done.at):/^\d/.test(day_(d.done.at))?'on '+day_(d.done.at):day_(d.done.at)}`;
  const w=+d.z.when||0,why=next(q)[2];if(d.live&&(!w||w-Date.now()<4*36e5||Date.now()-d.on<12*36e5))return Date.now()-d.on<12*36e5?'It’s on now':'Not finished';if(w&&w<Date.now()-12*36e5)return`${d.z.any?.on?'':'Not played. '}It was for ${day_(w)}`;
  const own=q.n?d.z.rounds.some(r=>r.by===d.role)?`Your round ${why==='It’s ready.'?'is ready':'isn’t ready yet'}`:'No round of yours yet':/^(Ready to run|It’s nearly time\.)$/.test(why)?'Ready':'Not ready yet';return own+(w?`. ${cap(time_(w))}`:'');
}
// i: the quiz's key, which every button carries. What can be done with one that has been played
function played(q,i){
  const d=q.d,y=d.done,to=resultsOf(q),own=d.z.rounds.some(r=>(r.by||'main')===d.role&&r.q.some(filled)),more=y.n-y.l.length,t=d.z.sides==='people'?'player':'team';
  // Making the next one comes first, until there is one. When one team played, or none, playing it again does
  const on=!q.n&&me.maker,made=on&&d.group&&me.quizzes.some(x=>x!==q&&x.d&&x.d.group===d.group&&!x.d.done),make=c=>`<button data-next="${i}" class="${c}">Make the next one for the same people</button>`,see=c=>to?`<a class="${c}" href="${to}">See the results</a>`:own?`<a class="${c}" href="${page('edit',q)}">Look over your round</a>`:'',can=!q.n&&own&&me.maker,again=c=>can?`<button data-again="${i}" class="${c}">Play it again</button>`:'',solo=can&&y.n<2,next_=on&&!made;
  return `<p class="facts">${y.w.length?`<b>${esc(QZ.typed.some(y.w))} won.</b> `:''}${y.l.length?`${y.l.map(([n,s])=>`${esc(n)} ${s}`).join(', ')}${more>0?`, and ${more} more ${more===1?t:t+'s'}`:''}. `:''}${esc(past_(y.at,twin(q)))}</p><div class="acts">${solo?again('go')+see('also_'):next_?make('go')+see('also_')+again('also_'):see('go')+again('also_')}${d.page&&!q.n?`<button data-share="${i}" class="also_">Send everyone the results</button>`:''}<button data-xs aria-expanded="${opened.has(q.key)}">More</button><div class="xs" ${opened.has(q.key)?'':'hidden'}>${made||solo&&next_?make(''):''}${q.n?'':`<button data-missed="${i}">For people who missed it</button>`}${to&&own?`<a href="${page('edit',q)}">${q.n?'Your round':'Edit'}</a>`:''}${q.n?'':`<a href="${page('run',q)}">Open the controls</a>`}<a href="${page('edit',q,'?at=print')}">Print</a>${me.maker&&own?`<button data-copy="${i}">Make a copy</button>`:''}</div></div>`;
}
// What is under the line of any other: when, its code, what to do next and the rest
function under(q,i){
  const d=q.d,z=d?.z,w=+z?.when||0,m=z&&M.length(z);if(d===undefined)return'<p class="facts">Looking at how it’s going…</p>';if(d===null)return`<p class="facts">Its details didn’t load. You can still open it.</p><div class="acts"><a class="go" href="${page('edit',q)}">${q.n?'Your rounds':'Edit the quiz'}</a></div>`;if(d.done)return played(q,i);
  const [say,to,why]=next(q),set=!q.n&&!d.live&&/^(Run|Rehearse)/.test(say),ask=`<a class="${set?'also_':''}" href="${page('edit',q,'?at=share')}">Invite people</a>`,name=r=>(r.by||'main')===d.role?'You':r.by?d.people.find(p=>p.id===r.by)?.n||'Someone else':z.me||'The main quizmaster',many=d.people.length>0,q_=z.rounds.reduce((n,r)=>n+r.q.filter(filled).length,0);
  const rounds=z.rounds.length?`<details class="rs" ${unfolded.has(i)?'open':''}><summary>${z.rounds.length} ${z.rounds.length===1?'round':'rounds'}, ${q_} ${q_===1?'question':'questions'}</summary><ol>${z.rounds.map((r,k)=>{const n=r.q.filter(filled).length;return`<li><i>${k+1}</i><span><b>${esc(r.name||`Round ${k+1}`)}</b>${many?`<small>${esc(name(r))}</small>`:''}</span><em>${n?`${n} ${n===1?'question':'questions'}`:z.rounds.some(r=>r.q.some(filled))&&M.empties(z).includes(r)?'No questions, left out':'Not started'}</em></li>`}).join('')}</ol></details>`:'';
  return `<p class="facts">${w?`<b>${M.away(w)}</b>: ${esc(M.when(w))}. `:''}Players’ code <b class="pc">${esc(q.code)}</b>.${m?` About ${M.spell(m)}.`:''}${!w&&!q.n&&!d.live?` <a href="${page('edit',q,'?at=look')}">Say when it starts</a>`:''}</p>${why==='Ready to run'?'':`<p class="why">${esc(why)}</p>`}<div class="acts">${typeof to==='string'?`<a class="go" href="${esc(to)}">${esc(say)}</a>`:`<button class="go" data-nudge="${i}" data-to="${esc(to.p.id)}">${esc(say)}</button>`}${q.n?`${say.startsWith('Join')?'':`<a href="./?join#${esc(q.code)}">Join the quiz</a>`}`:`${set?ask:''}<a href="${page('edit',q)}">Edit</a>${say==='Carry on'||say.startsWith('Run')?'':`<a href="${page('run',q)}">Run</a>`}`}<button data-xs aria-expanded="${opened.has(q.key)}">More</button><div class="xs" ${opened.has(q.key)?'':'hidden'}>${q.n?'':`<a href="./?join#${esc(q.code)}">Join as a player</a>`}${set?'':ask}<a href="${page('edit',q,'?at=print')}">Print</a>${d.group&&!q.n?`<a href="evenings.html#${esc(d.group)}">Results of earlier quizzes</a>`:''}${me.maker&&z.rounds.some(r=>(r.by||'main')===d.role&&r.q.some(filled))?`<button data-copy="${i}">Make a copy</button>`:''}</div></div>${set&&!w&&!z.any?.on?`<p class="why when_">${M.starts}</p>`:''}${d.coming.length?`<p class="why who"><b>${d.coming.length===1?'One person is':`${d.coming.length} people are`} coming:</b> ${esc(QZ.typed.some(d.coming,6))}</p>`:''}${rounds}`;
}
const line=(q,on)=>`<article data-n="${q.key}" class="${q.d?.done?'played':''}"><h3><button type="button" class="fold" data-q aria-expanded="${on}"><b>${esc(q.title||'Untitled')}</b><span>${esc(state(q))}</span></button></h3><div class="in_" ${on?'':'hidden'}>${under(q,q.key)}</div></article>`,above=q=>`<article data-n="${q.key}"><h2>${esc(q.title||'Untitled')}</h2><p class="st">${esc(state(q))}</p>${under(q,q.key)}</article>`;
let opened=new Set(),unfolded=new Set(),every_=false;const FEW_=5;
// One quiz has its buttons out from the start. Several are folded away to one line, as this device left them. The one that was made in this visit is out
function mine(){
  const all=me.quizzes,{now,old,first,on}=M.standing(all.map(q=>({done:q.d?.done?q.d.done.at||1:0,live:q.d?.live,on:q.d?.on,when:q.d?.z.when}))),up=now.slice(0,on||Math.min(1,first)).map(k=>all[k]),l=[...now,...old].map(k=>all[k]).filter(q=>!up.includes(q)),one=all.length===1,h=home_(),made=made_(),open=one||!!made||!!h.open;
  const had=document.activeElement,key=had?.closest?.('#yours article')?.dataset.n,on_q=had?.matches?.('[data-q]');
  // What is on stands above everything, or else the one that starts within four hours or was left in the middle
  const o=$('onnow');o.hidden=!up.length;o.innerHTML=up.map(above).join('');
  $('yours').hidden=!l.length;$('ylist').hidden=!open;let at=made||h.at;if(!l.some(q=>q.key===at))at='';if(one&&!shut)at=l[0]?.key||'';const most=every_||l.length<=FEW_+1||l.findIndex(q=>q.key===at)>=FEW_?l.length:FEW_;
  const soon=l.filter(q=>q.d&&!q.d.done&&+q.d.z.when>Date.now()).sort((a,b)=>a.d.z.when-b.d.z.when)[0],text=`<b>My quizzes${one?'':`, ${l.length}`}</b>${soon&&!one?`<span>Next: ${esc(soon.title||'Untitled')}, ${esc(time_(+soon.d.z.when))}</span>`:''}`;
  const b=$('yb');if(one)$('yh').innerHTML=text;else if(b){b.innerHTML=text;b.setAttribute('aria-expanded',open)}else $('yh').innerHTML=`<button type="button" class="fold" id="yb" aria-controls="ylist" aria-expanded="${open}">${text}</button>`;
  $('ylist').innerHTML=l.slice(0,most).map(q=>line(q,q.key===at)).join('')+(most<l.length?`<button type="button" id="yall">Show all ${l.length}</button>`:'');if(on_q)$('ylist').querySelector(`article[data-n="${key}"] [data-q]`)?.focus({preventScroll:true});
}
let shut=false;
function press(q){
  const a=$('ylist').querySelector(`article[data-n="${q}"]`),on=a.querySelector('.in_').hidden;for(const x of $('ylist').querySelectorAll('article')){const is=x===a&&on;x.querySelector('.in_').hidden=!is;x.querySelector('[data-q]').setAttribute('aria-expanded',is)}
  shut=!on;if(made_()&&(!on||made_()!==q)){if(me.quizzes.length>1)home_({open:true});made_('')}home_({at:on?q:''});if(on){const r=a.getBoundingClientRect();if(r.bottom>innerHeight)a.scrollIntoView({block:r.height>innerHeight?'start':'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
}
// Coming back to this page: where it was, once the quizzes are there again. While one of them is on, it is at the top, and so is the page
try{history.scrollRestoration='manual'}catch{}
// A page that the browser had kept is loaded again, and is still where it was before that
let kept_=false;addEventListener('pageshow',e=>{kept_=e.persisted});addEventListener('pagehide',()=>{if(!kept_)try{sessionStorage.setItem('quiz-home-y',$('front').hidden?0:Math.round(scrollY))}catch{}});
// The folder's address leads here by index.html, which says how it was come to
let back_=(()=>{let t='';try{t=sessionStorage.getItem('quiz-came')||'';sessionStorage.removeItem('quiz-came')}catch{}return t||performance.getEntriesByType?.('navigation')[0]?.type})();const place_=()=>{if(back_&&back_!=='navigate'&&!$('front').hidden&&$('onnow').hidden&&!scrollY)try{scrollTo(0,+sessionStorage.getItem('quiz-home-y')||0)}catch{}back_=''};
// Fills in the lines a few at a time
async function details(){const l=me.quizzes.filter(q=>q.d===undefined);await Promise.all([0,1,2,3].map(async()=>{for(let q;q=l.shift();)await detail(q)}));mine();place_()}
async function pass(b,t){const was=b.textContent,o=await M.send(t);if(o==='copied'||o==='sent')b.textContent=o==='copied'?'Copied':'Sent';else if(o===null)dialog(`<h2>Copy this</h2><textarea rows="6" readonly>${esc(t)}</textarea><div class="row"><button data-close>Close</button></div>`);setTimeout(()=>{b.textContent=was},3000)}
const playersLink=q=>QZ.home()+'#'+q.code;
// The rounds that somebody has opened stay open when the lines are drawn again
document.addEventListener('toggle',e=>{const k=e.target.matches?.('details.rs')&&e.target.closest('article')?.dataset.n;if(k)e.target.open?unfolded.add(k):unfolded.delete(k)},true);
$('yours').onclick=$('onnow').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='yb'){const on=$('ylist').hidden;home_({open:on});if(!on)made_('');$('ylist').hidden=!on;return b.setAttribute('aria-expanded',on)}if(b.id==='yall'){every_=true;mine();return $('ylist').children[FEW_]?.querySelector('[data-q]').focus()}if('q'in d)return press(b.closest('article').dataset.n);
  if('xs'in d){const k=b.closest('article').dataset.n,on=!opened.has(k);on?opened.add(k):opened.delete(k);b.setAttribute('aria-expanded',on);b.nextElementSibling.hidden=!on;return}
  const k=d.nudge??d.link??d.copy??d.again??d.missed??d.next??d.share,q=me.quizzes.find(q=>q.key===k);if(!q)return;
  if(d.next!==undefined)return nextOf(q,b);if(d.share!==undefined)return pass(b,`${q.title}: ${q.d.done.w.length?`${QZ.typed.some(q.d.done.w)} won. `:''}The scores, every answer and what people said:\n${here}evenings.html#${q.d.page.group}/${q.d.page.id}`);
  if(d.link!==undefined)pass(b,playersLink(q));
  else if(d.again!==undefined)replay(q);
  else if(d.copy!==undefined)copyOf(q);
  else if(d.missed!==undefined)missed(q);
  else if(d.nudge!==undefined){const p=q.d.people.find(p=>p.id===d.to);if(p)pass(b,M.nudgeText(q.d.z,p.n,`${here}#${q.code}-${p.key}`))}
};
// Makes the next quiz for the people who played this one. Their group is made the first time it is needed
async function nextOf(q,b){
  const go_=g=>{location.href=`home.html?group=${g}#make`};if(q.d.group)return go_(q.d.group);b.disabled=true;
  try{const o=await(await fetch(`${API}/api/evening?code=${q.code}`,{method:'POST',headers:{authorization:'Bearer '+q.key},body:JSON.stringify({only:'group'})})).json();if(!o.group)throw 0;go_(o.group)}catch{b.disabled=false;const was=b.textContent;b.textContent='That didn’t get through. Try again';setTimeout(()=>{b.textContent=was},3000)}
}
// What an invited quizmaster sees first: who asked, what for, when, and one thing to press
async function show(q){
  const d=await detail(q),z=d?.z,T=theme(worn(z)),{code,title}=q,own=z?z.rounds.map((r,i)=>({r,i})).filter(({r})=>r.by===d.role):q.rounds.map(r=>({r,i:r.i-1})),n=own.reduce((n,{r})=>n+(r.q||[]).filter(filled).length,0),one=own.length===1,w=+z?.when||0,first=own.find(({r})=>!(r.q||[]).some(filled))||own[0],[go,to]=d?next(q):[n?`Carry on with your ${one?'round':'rounds'}`:'Write your round',page('edit',q)],join=go.startsWith('Join');
  $('codes').className='hello';$('codes').style.cssText=`--a:${T.join[0]};--d:${T.join[1]};--b:${T.acc};--o:${T.on}`;
  $('codes').innerHTML=`<div>${first?.r.art!==undefined?`<i class="ha">${art(first.r.art)}</i>`:''}<h1 style='font-family:${T.fam},var(--title)'>Hello, ${esc(q.n)}</h1><p class="lead">${own.length?`${esc(z?.me||'You’ve been asked')} ${z?.me?'would like you ':''}to write and run ${one?`round ${own[0].i+1}`:`${own.length} rounds`} of <b>${esc(title||'a quiz')}</b>${one&&own[0].r.name?`: ${esc(own[0].r.name)}`:''}.`:`You’re a quizmaster for <b>${esc(title||'this quiz')}</b>. You can add a round of your own.`}</p>${w?`<p class="lead"><b>${esc(M.when(w))}</b></p>`:''}
<div class="row"><a class="go" href="${esc(to)}">${esc(go)}</a>${join&&own.length?`<a class="alt" href="${page('edit',q,`?at=${own[0].r.id}`)}">Look over your ${one?'round':'rounds'}</a>`:'<button id="cx">Not now</button>'}</div>
${join?'<p class="lead">When it’s your turn, your controls open by themselves.</p>':'<ol><li><b>Write it when you like.</b> Eight to twelve questions takes about ten minutes. It saves as you go, and nobody else can see your questions.</li><li><b>On the day, open this page again.</b> You play like everyone else.</li><li><b>When it’s your turn, your controls open by themselves.</b> You press Next, and everyone’s screen follows.</li></ol>'}</div>`;
  $('codes').hidden=false;$('front').inert=$('top').inert=true;if($('cx'))$('cx').onclick=unshow;const h=$('codes').querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
const unshow=()=>{$('codes').hidden=true;$('front').inert=$('top').inert=false};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('codes').hidden&&!dlg.open)unshow()});
// Opens a quiz that has been played to anyone who missed it, each when it suits them
function missed(q){
  const share=()=>{location.href=page('edit',q,'?at=share')};if(q.d.z.any?.on)return share();
  dialog(`<h2>For people who missed it</h2><p>They play it on their own, whenever they like, from a link you send. Their results meet in one table.</p><p>While it’s open, the questions and answers are kept off the results page.</p><p id="mis" role="status"></p><div class="row"><button class="solid" id="mgo">Open it to them</button><button data-close>Not now</button></div>`,()=>{
    $('mgo').onclick=async()=>{
      $('mgo').disabled=true;$('mis').textContent='Opening it…';const auth={authorization:'Bearer '+q.key};
      try{for(let n=0;n<4;n++){const o=await(await fetch(`${API}/api/quiz?code=${q.code}`,{headers:auth})).json();if(!o.quiz)throw 0;const r=await fetch(`${API}/api/quiz?code=${q.code}`,{method:'PUT',headers:auth,body:JSON.stringify({quiz:{...o.quiz,any:{show:'each',...o.quiz.any,on:true,until:undefined}},rev:o.rev})});if(r.status===409)continue;if(!r.ok)throw 0;return share()}throw 0}
      catch{$('mgo').disabled=false;$('mis').textContent='That didn’t get through. Try again.'}
    };
  });
}
// A new quiz from the person's own rounds, with its pictures and clips
// Gives a way to make one quiz and put its pictures in it. When these don't get through, the next try goes on with the quiz that was made
const maker=()=>{let b=null,z=null;return async(q,build,say)=>{if(!b){const x=await build(),y=await make(x);if(!y)throw 0;z=x;b=y;mine();details()}await M.fill(b,JSON.parse(JSON.stringify(z)),file_(q),say).catch(()=>{throw NOPICS});return{b,z}}},NOPICS='The quiz is made, but its pictures didn’t all get through. Try again.',why_=e=>e===NOPICS?e:'That didn’t get through. Try again.';
const file_=q=>async id=>{const r=await fetch(QZ.src(q.code,{id}));if(r.status===404)return null;if(!r.ok)throw 0;return r.blob()};
function copyOf(q){
  const name=(q.title||'Quiz').slice(0,53)+' (copy)';
  dialog(`<h2>Make a copy</h2><p id="cpw">Getting it ready…</p><form id="cpf"><label for="cpn">Name of the new quiz</label><input id="cpn" maxlength="60" autocomplete="off" value="${esc(name)}"><p id="cps" role="status"></p><div class="row"><button class="solid">Make the copy</button><button type="button" data-close>Cancel</button></div></form>`,async()=>{
    let busy=false;const made=maker();dlg.oncancel=e=>{if(busy)e.preventDefault()};$('cpn').select();const d=await detail(q);if(!$('cpw'))return;
    if(!d)return void($('cpw').textContent='The quiz didn’t load. Close this and try again.');
    const own=d.z.rounds.filter(r=>(r.by||'main')===d.role),rest=d.z.rounds.length-own.length;
    $('cpw').textContent=`The new quiz has ${own.length===1?'your round':`your ${own.length} rounds`}, with a players’ code of its own.${rest?` ${rest===1?'The round':`The ${rest} rounds`} that belong${rest===1?'s':''} to other people stay${rest===1?'s':''} out.`:''} Teams and scores aren’t copied.`;
    $('cpf').onsubmit=async e=>{
      e.preventDefault();if(busy)return;const title=$('cpn').value.trim();if(!title)return $('cpn').focus();busy=true;dlg.querySelectorAll('button').forEach(b=>{b.disabled=true});$('cps').textContent='Making it…';
      try{
        const {b}=await made(q,async()=>{q.d=undefined;const now=await detail(q);if(!now)throw 0;const z=M.again(now.z,now.role,title);if(now.group)z.group=now.group;return z},(n,all)=>{$('cps').textContent=`Copying pictures and clips: ${n} of ${all}`});toEdit(b,'?new');
      }catch(e){busy=false;dlg.querySelectorAll('button').forEach(b=>{b.disabled=false});$('cps').textContent=why_(e)}
    };
  });
}
// A quiz that has been played, once more: the same questions with a players' code of its own, so that the scores of last time stay. It opens where it is played, or at its controls when somebody runs it by hand
function replay(q){
  dialog(`<h2 tabindex="-1">Play it again</h2><p id="cpw">Getting it ready…</p><form id="cpf"><button type="button" id="cpo" class="lk" hidden>Give it another name</button><div id="cpl" hidden><label for="cpn">Its name</label><input id="cpn" maxlength="60" autocomplete="off" value="${esc((q.title||'Quiz').slice(0,60))}"></div><p id="cps" role="status"></p><div class="row"><button class="solid" id="cpg" disabled>Play it again</button><button type="button" data-close>Cancel</button></div></form>`,async()=>{
    let busy=false;const made=maker();dlg.oncancel=e=>{if(busy)e.preventDefault()};dlg.querySelector('h2').focus({preventScroll:true});$('cpo').onclick=()=>{$('cpl').hidden=false;$('cpo').hidden=true;$('cpn').focus()};
    const [d,was]=await Promise.all([whole(q),detail(q)]);if(!$('cpg'))return;if(!d)return void($('cpw').textContent='The quiz didn’t load. Close this and try again.');
    // Whoever ran a round last time, and what isn't in it this time
    const in_=new Set(d.z.rounds.filter(r=>!r.hid&&(r.q.some(filled)||filled(r.bonus))).map(r=>r.id)),by=(was?.z.rounds||[]).filter(r=>r.by&&r.by!=='main'&&in_.has(r.id)).map(r=>was.people.find(p=>p.id===r.by)?.n).filter(Boolean),who=[...new Set(by)];
    $('cpw').textContent=`The same questions. Last time’s scores are kept.${who.length?` ${QZ.typed.some(who.map(n=>n+'’s'))} ${by.length===1?'round is':'rounds are'} yours to run this time.`:''}${others_(d)}`;$('cpg').disabled=false;$('cpo').hidden=false;
    $('cpf').onsubmit=async e=>{
      e.preventDefault();if(busy)return;const title=$('cpn').value.trim()||q.title;busy=true;dlg.querySelectorAll('button').forEach(b=>{b.disabled=true});$('cps').textContent='Getting it ready…';
      try{
        const {b,z}=await made(q,async()=>{
          const now=await whole(q);if(!now)throw 0;const z=M.again(now.z,'main',title);delete z.any;delete z.group;
          // Whoever played last time in a quiz that ran itself, as was chosen in its controls, plays this time
          if(!M.playing(z)&&z.answers==='phones'&&flag('quiz-along-'+q.code))M.playToo(z,true);return z;
        },(n,all)=>{$('cps').textContent=`Copying pictures and clips: ${n} of ${all}`});
        busy=false;dlg.oncancel=null;
        if(M.playing(z)&&z.auto?.on)return void await together(b,z);history.replaceState(null,'',location.pathname);location.href=page('run',b);
      }catch(e){busy=false;dlg.querySelectorAll('button').forEach(b=>{b.disabled=false});$('cps').textContent=why_(e)}
    };
  });
}
const flag=k=>{try{return!!localStorage.getItem(k)}catch{return false}};
// Every round of a quiz that has been played, whoever ran it: its questions are no secret any more
async function whole(q){try{const o=await(await fetch(`${API}/api/quiz?code=${q.code}&played=1`,{headers:{authorization:'Bearer '+q.key}})).json();if(o.quiz)QZ.pass(q.code,o.files);return o.quiz?{z:{...o.quiz,rounds:o.quiz.rounds.map(r=>r.hid?r:{...r,by:undefined})},role:'main',people:[],group:''}:null}catch{return null}}
const others_=d=>{const n=d.z.rounds.filter(r=>r.hid).length;return n?` ${n===1?'One round that wasn’t':`${n} rounds that weren’t`} asked to the end ${n===1?'stays':'stay'} out.`:''};
$('mlooks').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="look" data-k="${k}" style="--a:${t.join[0]};--b:${t.acc};--d:${t.join[1]}">${t.n}</button>`).join('');
const wear=k=>{look=k;$('mlooks').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k))};
// A narrow screen starts with four: the one the plan wears, and the first of the others
const few=()=>{$('mlooks').classList.add('few');let n=0;for(const b of [...$('mlooks').children]){const on=b.dataset.k===look;b.classList.toggle('first',on||n++<3);b.style.order=on?-1:''}};
$('mall').onclick=()=>{$('mlooks').classList.remove('few');for(const b of $('mlooks').children)b.style.order='';$('mlooks').querySelector('button:not(.first)').focus()};
$('mlooks').onclick=e=>{const b=e.target.closest('[data-k]');if(b)wear(b.dataset.k)};
// First what it's for, then its name and look
const planCard=p=>`<button type="button" data-plan="${p.id}">${M.icon(p)}<span><b>${p.name}</b><small>${p.hint}</small></span></button>`;
$('plans').innerHTML=M.PLANS.filter(p=>!p.more).map(planCard).join('')+'<button type="button" id="pmore"><span><b>More ideas</b><small>A class, a wedding, a game show, a treasure trail</small></span></button>';
$('plans').onclick=e=>{
  if(e.target.closest('#pmore')){const l=M.PLANS.filter(p=>p.more);$('pmore').insertAdjacentHTML('beforebegin',l.map(planCard).join(''));$('pmore').remove();$('plans').querySelector(`[data-plan="${l[0].id}"]`).focus();return}
  const b=e.target.closest('[data-plan]');if(!b)return;plan=M.PLANS.find(p=>p.id===b.dataset.plan);
  // A quick game is only a round to choose: its name and its look are set, and can be changed later
  if(plan.go==='play'&&QZ.library?.pick)return quick();
  toForm();
};
function toForm(){
  $('plan').hidden=true;$('mwhy').hidden=!GROUP;$('mf').hidden=false;$('mwhat').innerHTML=`${plan.icon?M.icon(plan):''}<span><b>${plan.name}</b> ${plan.hint}. You can change any of it later.</span>`;$('mt').value=nextName||plan.title;wear(plan.look);few();say('mm','');$('mplay').hidden=noAsk();$('mplay').querySelector(`[value=${plan.set.plays?'yes':'no'}]`).checked=true;
  if(!history.state?.form)history.pushState({form:1},'',location.href);scrollTo(0,0);
  // On a phone the keyboard waits until the name is pressed, which then chooses all of it
  if(matchMedia('(pointer:coarse)').matches){$('mwhat').tabIndex=-1;$('mwhat').focus({preventScroll:true})}else{$('mt').focus();$('mt').select()}
}
$('mt').onfocus=()=>{if(plan&&$('mt').value===(nextName||plan.title))setTimeout(()=>$('mt').select())};
// Plans where the answer is known: people take turns, or somebody presses the names of whoever answers out loud
function noAsk(){return plan.id==='each'||plan.set.answers==='aloud'}
// The next quiz for a group is called what the last one was, with the number after it
let nextName='';
async function again_(){
  $('mwb').hidden=false;
  try{const o=await(await fetch(`${API}/api/group?id=${GROUP}`)).json(),t=o.evenings?.[0]?.title;if(!t)return;const n=/^(.*?)(\d{1,3})$/.exec(t);nextName=(n?n[1]+(+n[2]+1):t+' 2').slice(0,60)}catch{}
}
// The last quiz that these people played and this person made: the next one can be the same with new questions
async function offerSame(){
  if(!GROUP||!me?.maker)return;await Promise.all(me.quizzes.filter(q=>!q.n).slice(0,30).map(detail));
  const l=me.quizzes.filter(q=>!q.n&&q.d?.group===GROUP&&q.d.z.rounds.some(r=>r.q.some(filled))),q=l.filter(q=>q.d.done).sort((a,b)=>b.d.done.at-a.d.done.at)[0]||l[0];if(!q)return;
  const e=$('msame');e.innerHTML=`${M.icon({icon:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>'})}<span><b>The same again, with new questions</b><small>${esc(q.d.z.title)}: the same rounds, look and settings. Ready-made questions change to ones it hasn’t had. The ones you wrote leave a place for new ones.</small></span>`;e.hidden=false;
  e.onclick=()=>{plan={id:'same',same:q,made:maker(),name:'The same again, with new questions.',hint:'The same rounds, look and settings',title:nextName||q.d.z.title,look:q.d.z.theme,set:{plays:M.playing(q.d.z)}};toForm()};
}
// Opens a quick game where it is played, with Start at its foot. The page left behind is the home page, for the phone's own Back
function playNow(b){
  try{localStorage.setItem('quiz-along-'+b.code,'1');localStorage.setItem('quiz-along-'+b.code+'-chosen','1')}catch{}history.replaceState(null,'',location.pathname);location.href='./#'+b.code;
}
// Asks the others in before it opens. A television that is waiting gets the game and shows them how to join, so nothing is asked then
async function together(b,z){
  const tv=QZ.telly.waiting();if(tv){if((await QZ.telly.send(tv,b.code)).ok)return playNow(b);QZ.telly.waiting('')}
  // Shut while the quiz was being made: the home page has it
  if(!dlg.open){history.replaceState(null,'',location.pathname);return location.reload()}
  dlg.classList.remove('wide');dlg.innerHTML=`<h2 tabindex="-1">${esc(z.title)} is ready</h2><p>Who’s playing with you? They point a phone at the square, or go to <b>${esc(QZ.home().replace(/^https?:\/\//,'').replace(/\/$/,''))}</b> and put in the code.</p><div class="qin">${QZ.qr(playersLink(b))}<p class="qcode">${esc(b.code)}</p></div><div class="row"><button class="solid" id="qgo">Go and play</button><button id="qsend">Send the link</button></div><p class="qkept">It’s kept under Your quizzes. <a href="${page('edit',b,'?new')}" id="qedit">Change the questions first</a></p>`;dlg.scrollTop=0;dlg.querySelector('h2').focus({preventScroll:true});
  $('qsend').onclick=()=>pass($('qsend'),M.invite(z,playersLink(b),b.code));$('qgo').onclick=()=>playNow(b);dlg.addEventListener('close',()=>{history.replaceState(null,'',location.pathname);location.reload()},{once:true});
}
// From a television: a quiz of this person's that runs itself while they play opens where they play it, and any other its controls
async function show_(q){let z=null;try{z=(await(await fetch(`${API}/api/quiz?code=${q.code}`,{headers:{authorization:'Bearer '+q.key}})).json()).quiz}catch{}if(z&&M.playing(z)&&z.auto?.on){try{localStorage.setItem('quiz-along-'+q.code,'1');localStorage.setItem('quiz-along-'+q.code+'-chosen','1')}catch{}return'./#'+q.code}return page('run',q)}
// A quick game: a round is chosen and played
const quick=()=>dialog('<div id="libbox"></div><p id="lbs" role="status"></p><div class="row"><button data-close>Cancel</button></div>',()=>{dlg.classList.add('wide');QZ.library.pick($('libbox'),async(r,p)=>{
  if(making)return;making=true;$('lbs').textContent='Making it…';try{const z=M.begin('quick',p.name,plan.look,[r]),b=await make(z);if(b)return void await together(b,z);$('lbs').textContent='That didn’t work. Try again.'}catch{$('lbs').textContent='That didn’t get through. Try again.'}making=false},
  {title:'Choose something to play',covers:true,add:n=>`Play ${n===1?'this question':`these ${n} questions`}`})});
// Back from the form to the plans: the link at the top, and the phone's own
const toPlans=()=>{$('plan').hidden=$('mwhy').hidden=false;$('mf').hidden=true;say('mm','');(plan.same?$('msame'):$('plans').querySelector(`[data-plan="${plan.id}"]`))?.focus()};
$('mup').onclick=e=>{if($('mf').hidden)return;e.preventDefault();history.back()};
addEventListener('popstate',()=>{if(!$('mf').hidden&&!history.state?.form)toPlans()});
// Goes to the editor for a new quiz. Behind it, for the phone's own Back, is the home page with the quiz on it
const toEdit=(b,x)=>{history.replaceState(null,'',location.pathname);location.href=page('edit',b,x)};
// Makes the quiz and puts it in the person's list
async function make(quiz){
  if(GROUP&&!quiz.group)quiz.group=GROUP;
  const r=await fetch(`${API}/api/new`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({quiz,...(me?.device?{from:me.quizzes.filter(q=>!q.n).slice(0,5).map(q=>({code:q.code,key:q.key}))}:{})})}),b=await r.json();
  if(b.code){me.quizzes=[{code:b.code,key:b.key,role:'main',title:quiz.title},...me.quizzes];keepList([{code:b.code,key:b.key,title:quiz.title},...list()]);made_(b.key);home_({at:b.key});return b}
  say('mm','That didn’t work. Try again.');return null;
}
// Enter in the name goes on to the next question, and leaves making the quiz to the button
$('mt').onkeydown=e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();const n=$('mplay').hidden?$('mf').querySelector('.solid'):$('mplay').querySelector(':checked');n.focus({preventScroll:true});($('mplay').hidden?n:$('mplay')).scrollIntoView({block:'center'})};
let making=false;
// A whole quiz from the library, ready to share as it is
$('mready').hidden=!QZ.library?.pickQuiz;
$('mready').onclick=()=>dialog('<div id="libbox"></div><p id="lbs" role="status"></p><div class="row"><button data-close>Cancel</button></div>',()=>{dlg.classList.add('wide');QZ.library.pickQuiz($('libbox'),async z=>{
  for(const r of z.rounds)if(r.show==='theme')r.show='each';
  if(making)return;making=true;try{const b=await make(z);if(b)return void(toEdit(b,'?new'));$('lbs').textContent='That didn’t work. Try again.'}catch{$('lbs').textContent='That didn’t get through. Try again.'}making=false})});
dlg.addEventListener('close',()=>dlg.classList.remove('wide'));
$('mf').onsubmit=async e=>{
  e.preventDefault();if(making)return;const title=$('mt').value.trim();if(!title){say('mm','Give the quiz a name first.');return $('mt').focus()}
  making=true;say('mm','Making it…');
  const yes=$('mplay').querySelector(':checked').value==='yes',when=GROUP&&$('mw').value?new Date($('mw').value).getTime():0;
  if(plan.same){
    try{
      const q=plan.same,{b}=await plan.made(q,async()=>{const z=await M.sameAgain(q.d.z,title);if(look!==q.d.z.theme){z.theme=look;delete z.look}if(yes!==M.playing(z)||z.plays===undefined)M.playToo(z,yes);if(when>Date.now())z.when=when;return z},(n,all)=>say('mm',`Copying pictures: ${n} of ${all}`));
      return void(toEdit(b,'?new'));
    }catch(e){making=false;return say('mm',why_(e))}
  }
  try{const z=M.begin(plan.id,title,look,null,noAsk()?undefined:yes);if(when>Date.now())z.when=when;const b=await make(z);if(b)toEdit(b,plan.go==='people'?'?at=people&new':'?new')}catch{say('mm','That didn’t get through. Check your connection and try again.')}
  making=false;
};
// A saved quiz file holds the questions with their pictures, sounds and clips
$('mfile').onclick=()=>{$('ff').click()};
$('ff').onchange=async()=>{
  const file=$('ff').files[0];$('ff').value='';if(!file)return;
  try{
    say('mm','Opening the file…');
    let o=null;try{o=JSON.parse(await file.text())}catch{}
    // Anything else with questions in it, such as a list or a spreadsheet saved with commas
    if(!o?.quiz?.rounds){const l=file.size<3e6&&!/^image|^audio|^video/.test(file.type)?QZ.paste.rounds(await file.text().catch(()=>'')):[];if(!l.length||!l.some(p=>p.q.some(q=>q.a||q.mc)))return say('mm','There are no questions in that file. It can be a saved quiz, or a list or spreadsheet saved as text or CSV.');const z=M.begin('night',file.name.replace(/\.[^.]+$/,'').slice(0,60)||'Quiz','pub');z.rounds=l.map(QZ.paste.made);const b=await make(z);if(b)toEdit(b,`?at=${z.rounds[0].id}`);return}
    const b=await make(o.quiz);if(!b)return;
    await M.fill(b,o.quiz,async id=>o.files?.[id]?(await fetch(o.files[id])).blob():null,(n,all)=>say('mm',`Adding its pictures and clips: ${n} of ${all}`));
    toEdit(b,'?new');
  }catch{say('mm','That file couldn’t be opened all the way. Check your connection and try again.')}
};

// ---- Inviting someone to make quizzes of their own
$('if').onsubmit=async e=>{e.preventDefault();invite($('ie').value.trim())};$('il').onclick=()=>invite('');
async function invite(email){
  if(!email&&document.activeElement!==$('il'))return say('im','Type their email address, or copy a link instead.');
  say('im',email?'Sending it…':'Making it…');
  try{
    const o=await(await fetch(`${API}/api/invite`,{method:'POST',headers:{authorization:'Bearer '+token()},body:JSON.stringify({email,name:$('in').value.trim(),page:here})})).json();
    if(o.sent){$('ie').value='';return say('im',`An invitation is on its way to ${email}.${o.no?' '+M.saidNo:''}`)}
    if(!o.link)return say('im',({email:'That doesn’t look like an email address.',wait:'That’s a lot of invitations this hour. Try again later.'})[o.error]||'That didn’t work. Try again.');
    try{await navigator.clipboard.writeText(o.link);say('im',email?`${o.later?'No more invitations can go by email today.':'The email couldn’t be sent.'} The invitation link is copied, so you can send it yourself${o.later?', or try the email again tomorrow':''}.`:'Copied. Send it to one person: it signs them in. It works for thirty days.')}catch{say('im',o.link)}
  }catch{say('im','That didn’t get through. Check your connection and try again.')}
}

// An invitation, or a quizmaster's own link, signs its owner in
async function arrive(){
  // Someone who can already make quizzes stays signed in as they are
  const has=GROUP&&INVITE&&token()&&await fetch(`${API}/api/me`,{headers:{authorization:'Bearer '+token()}}).then(r=>r.ok?r.json():null).then(o=>!!o?.maker).catch(()=>false);if(has)history.replaceState(null,'',location.pathname);
  const b=has?null:INVITE?{invite:INVITE}:LCODE&&!token()?{quiz:LCODE,key:LKEY}:null;
  if(b){
    const o=await ask(b);if(INVITE)history.replaceState(null,'',location.pathname);
    if(o.token)localStorage.setItem('quiz-who',o.token);else if(INVITE&&!token()){only('signin');return say('sm','That invitation has run out. Sign in with the email address it was sent to, or ask for a new one.')}
  }
  if(token())await enter();else unsigned();
}
// Whoever has begun to type a code goes on in the other box, as theirs goes with the doors
function carry(){
  const a=$('code'),b=$('code2'),on=document.activeElement===a;if($('doors').hidden||!on&&!a.value)return;
  b.value=a.value;a.value='';$('cf2').hidden=false;$('tjoin').setAttribute('aria-expanded',true);if(on)b.focus({preventScroll:true});
}
// What someone signed in has on this page: their name, small doors once they have quizzes, and the quizzes
function shown(){
  const on=!!me,many=!!me?.quizzes?.length;$('in_').hidden=on&&!me.device;$('who').hidden=$('out').hidden=!on||!!me.device;if(!on)$('yours').hidden=$('onnow').hidden=$('invite').hidden=$('addem').hidden=true;else if(me.device)$('addem').hidden=$('invite').hidden=true;
  $('makesay').textContent=`Your questions or ready-made ones, played together from anywhere.${me?.maker?'':' By invitation.'}`;$('tiles').hidden=!many;if($(many?'hello':'doors').nextElementSibling!==$('tiles'))$(many?'hello':'doors').after($('tiles'));if(many)carry();$('doors').hidden=many;lately();daily($('family')._h||'');$('hello').textContent=many?'What next?':on?'You’re signed in':'Griffquiz';
  const n=$('none');n.hidden=!on||many;if(n.hidden)return n.innerHTML='';const at=me.email?` for <b>${esc(me.email)}</b>`:'';
  n.innerHTML=me.maker?`<p class="lead">You haven’t made a quiz yet. Your first one appears here.</p><div class="row"><a class="solid" href="#make">Make your first quiz</a></div><p>Expecting one that’s already made? It may be under another address. <button type="button" id="other">Sign in with another address</button></p>`
    :`<p class="lead">There are no quizzes${at} yet.</p><p>If you’re expecting one:</p><ul><li><b>Open the link you were given.</b> It puts the quiz here, and it stays.</li><li><b>Look for an email from Griffquiz.</b> It may have gone to another address of yours. <button type="button" id="other">Sign in with another address</button></li><li><b>Ask the person who runs it</b> to send you the link again.</li></ul>`;
  $('other').onclick=()=>leave('#signin');
}
// On a device where the owner's link has been opened: how many people are waiting for the owner's yes, and how many reports there are to look at. Asked again when the page is looked at again, once in a minute at most
let waited=0;
async function waiting(){
  let k='';try{k=localStorage.getItem('quiz-owner')}catch{}if(!k||Date.now()-waited<60000)return;waited=Date.now();const ask=p=>fetch(`${API}/api/owner/${p}`,{headers:{authorization:'Bearer '+k}}).then(async r=>{if(r.status===403)localStorage.removeItem('quiz-owner');return r.ok?r.json():null}).catch(()=>null);
  const [l,o]=await Promise.all([ask('makers'),ask('reports')]),n=Array.isArray(l)?l.filter(p=>p.may==='asked').length:0,m=Array.isArray(o?.list)?o.list.length:0;$('waits').hidden=!n&&!m;$('waits').textContent=[n?`${n} ${n===1?'person is':'people are'} waiting for your yes`:'',m?`${m.toLocaleString('en-GB')} ${m===1?'report':'reports'} to look at`:''].filter(Boolean).join('. ');
}
waiting().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)waiting().catch(()=>{})});
own();lately();QZ.lately.ask().then(x=>{if(x)lately()});try{const t=sessionStorage.getItem('quiz-say');if(t){sessionStorage.removeItem('quiz-say');say('cm',t);say('cm2',t);$('cf2').hidden=false}}catch{}
const waits=!!(INVITE||LCODE||GROUP||ASKED.get('copy')||ASKED.get('again'));if(waits)only('opening');else if(!token()||['front','telly'].includes(part()))route();
arrive().then(()=>{moved=true;if($('signin').hidden||!$('sm').textContent)route()}).catch(()=>{
  moved=true;if(!token()){only('signin');return say('sm','That didn’t get through. Check your connection and reload the page.')}
  route();$('in_').hidden=true;$('yours').hidden=$('ylist').hidden=false;$('yh').innerHTML='<b>My quizzes</b>';$('ylist').innerHTML='<p>Your quizzes didn’t load. Check your connection. <button type="button" id="retry">Try again</button></p>';$('retry').onclick=()=>location.reload();
});
addEventListener('hashchange',()=>{if(['','#make','#signin'].includes(location.hash)||telly())return route();location.reload()});
for(const a of document.querySelectorAll('a[href="./"]'))a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;if(e.defaultPrevented)return;e.preventDefault();if(location.hash)history.pushState(null,'',location.pathname);route()});
addEventListener('popstate',()=>{if(['','#make','#signin'].includes(location.hash)||telly())route()});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
