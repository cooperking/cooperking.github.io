(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Opens the quiz whose code is in the address, or typed on a television's first page
if(!quizPlay.preview){
const $=i=>document.getElementById(i),{API}=QZ,say=t=>{$('cm').textContent=t},mark=t=>t.replace(/^.*#/,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const back=t=>{if(!TV){try{if(t)sessionStorage.setItem('quiz-say',t)}catch{}return location.replace('home.html')}$('opening').hidden=$('tpick').hidden=true;$('front').hidden=false;say(t);if(TV)setTimeout(()=>{show_();quizPlay.choose()},100)};
const late=ms=>{const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal};
// room: a phone has sent this quiz here, so the television shows it, and its question of what it is for is answered
// turn: the last of the codes that were asked for. times: how often in a row there was no answer
let turn=0,times=0;
async function open(raw,room){
  const t=mark(raw),my=++turn;
  if(t.length===17)return location.replace(`home.html#${t.slice(0,5)}-${t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-')}`);
  if(t.length!==5)return back(t?'A code is five letters.':'Type the five letters your quizmaster gave you.');
  if(QZ.telly.LETTERS.test(t))return TV?back('Those are a television’s letters. A quiz’s code is on its quizmaster’s phone.'):location.replace('home.html#tv='+t);
  say('Looking for it…');let any=false;
  try{
    const r=await(await QuizLink.fetch(`${API}/api/exists?code=${t}`,{signal:late(20000)},$('opening').hidden?3:1)).json();if(my!==turn)return;
    if(r.error==='wait'){if($('opening').hidden)return back('Too many tries. Wait a minute and try again.');times=9;throw 0}
    if(r.exists===undefined)throw 0;
    if(!r.exists)return back(r.over?'That game has finished.':`There’s no quiz with the code ${t}. Check it with your quizmaster.`);any=!!r.any;
  }catch{
    // A link that has been opened stays on this page, which asks again after two seconds, then four, and so on up to thirty, or as soon as the connection is back
    if(my!==turn)return;if($('opening').hidden)return back('That didn’t get through. Check your connection and try again.');
    await new Promise(y=>{setTimeout(y,1000*([2,4,8,15][times++]||30));addEventListener('online',()=>{times=0;y()},{once:true})});return my===turn?open(raw,room):undefined;
  }
  if(TV)try{localStorage.setItem('quiz-last',t);if(room)localStorage.setItem('quiz-tv-'+t,'"phones"')}catch{}wait?.stop();wait=null;
  history.replaceState(null,'','#'+t);$('front').hidden=$('opening').hidden=true;if($('anyp')){$('anyp').hidden=!any;$('anyp').href='any.html#'+t}quizPlay.play(t,room);
}
$('cf').onsubmit=e=>{e.preventDefault();open($('code').value)};
// The fifth letter opens the quiz. A TV has its letters on the page, and OK on the box brings up its own keyboard as well
let shown='',soon;
const slots=()=>{const v=mark($('code').value).slice(0,5);document.querySelectorAll('.t-code b').forEach((b,i)=>{b.textContent=v[i]||'';b.classList.toggle('next',i===v.length)})};
if(TV){
  try{$('code').value=localStorage.getItem('quiz-last')||''}catch{}
  shown=mark($('code').value);slots();$('code').onclick=QZ.pad.own;$('ckeys').append(QZ.pad.keys($('code')));
  $('code').addEventListener('keydown',e=>{if(e.key==='Enter'&&mark($('code').value).length!==5){e.preventDefault();e.stopPropagation();QZ.pad.own()}});
}
$('code').oninput=()=>{slots();if(TV&&$('cm').textContent)say('');const t=mark($('code').value);clearTimeout(soon);if(t.length===5&&t!==shown)soon=setTimeout(()=>{shown=t;open(t)},TV?0:700);else if(t.length===17)open(t);else if(t.length<5)shown=''};
// ---- A television's first page: the square and the letters a phone sends a quiz to, and a game that begins here (telly.js)
let wait=null;const T=QZ.telly;
// A phone that has the new look, whose pages are in new/, sends its quiz with these words after its name, and the television shows it there, where there are such pages. quiz-sent: the quiz that a phone has sent, for the page that opens
const sent=async(quiz,by)=>{
  if(!/\(new look\)$/.test(by)||/\/new\/(index\.html)?$/.test(location.pathname)||!/^[A-Z]{5}$/.test(quiz)||!await fetch('new/',{method:'HEAD',cache:'no-store',signal:late(6000)}).then(r=>r.ok,()=>false))return false;
  try{localStorage.setItem('quiz-tv-'+quiz,'"phones"');sessionStorage.setItem('quiz-sent',quiz)}catch{}location.href='new/#'+quiz;return true;
};
function show_(){
  if(!TV||wait||$('front').hidden)return;const at=document.querySelector('.t-at');at.textContent=T.address();
  wait=T.wait(code=>{const on=!!code,q=document.querySelector('.t-show');q.hidden=!on;document.querySelector('.t-off').hidden=on;if(on){document.querySelector('.t-qr').innerHTML=QZ.qr(`${QZ.home()}#tv=${code}`);document.querySelector('.t-five').innerHTML=[...code].map(c=>`<b>${c}</b>`).join('');document.querySelector('.t-five').setAttribute('aria-label',code.split('').join(' '))}},async(quiz,by)=>{if(await sent(quiz,by))return;$('tpick').hidden=true;$('front').hidden=false;say(by?`${by} has sent a quiz`:'A phone has sent a quiz');open(quiz,true)});
}
// The games to choose from, for whoever holds the remote. The first person who joins it on a phone has the say
let games=null;const load=()=>games||=new Promise((y,n)=>{const s=document.createElement('script');s.src='v/887fe7b5f4/games.js?v=887fe7b5f4';s.onload=y;s.onerror=()=>{games=null;s.remove();n()};document.head.append(s)});
const NO={off:'Games are turned off for the moment.',month:'This month’s games have all been played.',today:'Today’s games have all been played. There are more tomorrow.',busy:'Every game is taken. Try again in a few minutes.',yours:'You’ve had today’s games. There are more tomorrow.'};
async function pickGame(){
  const s=$('tps');try{await load()}catch{return say('That didn’t load. Check the television’s connection and try again.')}
  const l=[...QZ.GAMES.quizzes,QZ.GAMES.subjects[0]],P=['#ff7ab0','#ffb27d','#93cfea','#8fd3a6','#c3b4f0','#f6b91c','#ff9d8a','#a8dcef'];s.textContent='';document.querySelector('.tp-l').innerHTML=l.map((g,i)=>`<button type="button" data-g="${g.id}" style="--p:${P[i]}"><i aria-hidden="true">${QZ.art(g.art)}</i><span><b>${QZ.esc(g.name)}</b><small>${g.needs?'Three of you, or more':g.least?'Best with three or more':QZ.esc(g.line)}</small></span></button>`).join('');
  $('front').hidden=true;$('tpick').hidden=false;document.querySelector('[data-g=mix]').focus();
}
let busy=false;const device=()=>{let d='';try{d=JSON.parse(localStorage.getItem('quiz-device'))||''}catch{}if(!/^[a-z0-9]{16}$/.test(d)){d=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x%32]).join('');try{localStorage.setItem('quiz-device',JSON.stringify(d))}catch{}}return d};
if(TV){
  $('tgame').onclick=pickGame;$('tpback').onclick=()=>quizPlay.leaves();
  document.querySelector('.tp-l').onclick=async e=>{
    const g=e.target.closest('[data-g]')?.dataset.g,s=$('tps');if(!g||busy)return;busy=true;s.textContent='Getting it ready…';
    let o;try{o=await(await fetch(API+'/api/friends',{method:'POST',body:JSON.stringify({quiz:g,n:10,lv:'mix',telly:true,name:'The television',device:device()})})).json();}catch{return void(s.textContent='That didn’t get through. Check the television’s connection and try again.')}finally{busy=false}
    if(o.no||!o.code)return void(s.textContent=NO[o.no]||NO.busy);$('tpick').hidden=true;open(o.code,true);
  };
  // Back, from the games to the first page
  quizPlay.leaves=()=>{if($('tpick').hidden)return false;$('tpick').hidden=true;$('front').hidden=false;$('tgame').focus();return true};
}
// While the page asks whether there is such a quiz
function opens(){const e=$('opening'),draw=()=>{const h=quizPlay.opening();if(opens.h===h)return;opens.h=h;e.innerHTML=h;if(TV)e.querySelector('button')?.focus()};draw();e.hidden=false;const t=setInterval(()=>{if(e.hidden)clearInterval(t);else draw()},500)}
const start=mark(decodeURIComponent(location.hash.slice(1)));
if([5,17].includes(start.length)){{const k=QZ.lately?.of(start)?.look;if(k)QZ.wear(k)}opens();let by=false;try{by=TV&&sessionStorage.getItem('quiz-sent')===start;sessionStorage.removeItem('quiz-sent')}catch{}open(start,by)}else{const typed=TV?'':mark($('code').value);if([5,17].includes(typed.length))open(typed);else back('')}
// The quiz whose letters are still in the box on a television, once it has been played
{const x=TV&&QZ.lately?.of(mark($('code').value));if(x?.done?.at)document.querySelector('#front .join .say p').textContent=`${x.t||'The last quiz'}, ${QZ.lately.when(x.done.at)}: ${x.done.w?.length?`${QZ.typed.some(x.done.w)} won`:'it’s over'}. Join shows how it went.`}
// What has been played on this television, on the way in to playing on your own, which is beside this page wherever this copy of it is. When it asks who's playing, the highlight starts on the first of them
{const f=()=>{QZ.league?.atHome();const b=document.getElementById('family'),h=QZ.league?.family(QZ.been())||'';if(b.innerHTML!==h&&b._h!==h){const on=b.contains(document.activeElement);b._h=h;b.innerHTML=h;if(on)b.querySelector('.l-ask button,a')?.focus()}b.hidden=!h;b.parentNode.classList.toggle('fam',!!h);if(TV&&!f.on){const a=b.querySelector('.l-here a');if(a&&!$('front').hidden){f.on=1;a.focus({preventScroll:true})}}QZ.been.greet(document.querySelector('#front .own'),!!h&&QZ.league.byPlay().length+QZ.league.screens().length>0);{const L=QZ.league,no=!TV||!L?.on()||L.list().length+L.screens().length+L.asked().length>0;document.getElementById('tvfam').hidden=no;b.parentNode.classList.toggle('lone',!no)}for(const a of document.querySelectorAll('#front a[href^="solo.html"]'))a.href=new URL(a.getAttribute('href'),location.href.replace(/[?#].*$/,'')).href};f();document.addEventListener('league',f);QZ.league?.refresh().then(f)}
addEventListener('hashchange',()=>{if(!location.hash||[5,17].includes(mark(location.hash).length))location.reload()});
}
