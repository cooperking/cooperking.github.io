(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='2bb9382519'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('2bb9382519'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Opens the quiz whose code is in the address, or typed on a television's first page
if(!quizPlay.preview){
const $=i=>document.getElementById(i),{API}=QZ,say=t=>{$('cm').textContent=t},mark=t=>t.replace(/^.*#/,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const back=t=>{if(!TV){try{if(t)sessionStorage.setItem('quiz-say',t)}catch{}return location.replace('home.html')}$('opening').hidden=true;$('front').hidden=false;say(t);if(TV)setTimeout(()=>quizPlay.choose(),100)};
async function open(raw){
  const t=mark(raw);
  if(t.length===17)return location.replace(`home.html#${t.slice(0,5)}-${t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-')}`);
  if(t.length!==5)return back(t?'A code is five letters.':'Type the five letters your quizmaster gave you.');
  say('Looking for it…');let any=false;
  try{
    const r=await(await QuizLink.fetch(`${API}/api/exists?code=${t}`)).json();
    if(r.error==='wait')return back('Too many tries. Wait a minute and try again.');
    if(r.exists===undefined)throw 0;
    if(!r.exists)return back(r.over?'That game has finished.':`There’s no quiz with the code ${t}. Check it with your quizmaster.`);any=!!r.any;
  }catch{return back('That didn’t get through. Check your connection and try again.')}
  if(TV)try{localStorage.setItem('quiz-last',t)}catch{}
  history.replaceState(null,'','#'+t);$('front').hidden=$('opening').hidden=true;if($('anyp')){$('anyp').hidden=!any;$('anyp').href='any.html#'+t}quizPlay.play(t);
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
const start=mark(decodeURIComponent(location.hash.slice(1)));
if([5,17].includes(start.length)){$('opening').hidden=false;open(start)}else{const typed=TV?'':mark($('code').value);if([5,17].includes(typed.length))open(typed);else back('')}
// The quiz whose letters are still in the box on a television, once it has been played
{const x=TV&&QZ.lately?.of(mark($('code').value));if(x?.done?.at)document.querySelector('#front .join .say p').textContent=`${x.t||'The last quiz'}, ${QZ.lately.when(x.done.at)}: ${x.done.w?.length?`${QZ.typed.some(x.done.w)} won`:'it’s over'}. Join shows how it went.`}
// What has been played on this television, on the way in to playing on your own, which is beside this page wherever this copy of it is. When it asks who's playing, the highlight starts on the first of them
{const f=()=>{QZ.league?.atHome();const b=document.getElementById('family'),h=QZ.league?.family(QZ.been())||'';if(b.innerHTML!==h&&b._h!==h){const on=b.contains(document.activeElement);b._h=h;b.innerHTML=h;if(on)b.querySelector('.l-ask button,a')?.focus()}b.hidden=!h;b.parentNode.classList.toggle('fam',!!h);if(TV&&!f.on){const a=b.querySelector('.l-here a');if(a&&!$('front').hidden){f.on=1;a.focus({preventScroll:true})}}QZ.been.greet(document.querySelector('#front .own'),!!h&&QZ.league.byPlay().length+QZ.league.screens().length>0);{const L=QZ.league,no=!TV||!L?.on()||L.list().length+L.screens().length+L.asked().length>0;document.getElementById('tvfam').hidden=no;b.parentNode.classList.toggle('lone',!no)}for(const a of document.querySelectorAll('#front a[href^="solo.html"]'))a.href=new URL(a.getAttribute('href'),location.href.replace(/[?#].*$/,'')).href};f();document.addEventListener('league',f);QZ.league?.refresh().then(f)}
addEventListener('hashchange',()=>{if(!location.hash||[5,17].includes(mark(location.hash).length))location.reload()});
}
