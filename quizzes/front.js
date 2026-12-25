// The front page: one box, for the code of the quiz to join
if(!quizPlay.preview){
const $=i=>document.getElementById(i),{API}=QZ,say=t=>{$('cm').textContent=t},mark=t=>t.replace(/^.*#/,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const back=t=>{$('opening').hidden=true;$('front').hidden=false;say(t);if(TV)setTimeout(()=>quizPlay.choose(),100)};
async function open(raw){
  const t=mark(raw);
  if(t.length===17)return location.replace(`quizmasters.html#${t.slice(0,5)}-${t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-')}`);
  if(t.length!==5)return back(t?'A code is five letters.':'Type the five letters your quizmaster gave you.');
  say('Looking for it…');
  try{
    const r=await(await fetch(`${API}/api/exists?code=${t}`)).json();
    if(r.error==='wait')return back('Too many tries. Wait a minute and try again.');
    if(!r.exists)return back(`There’s no quiz with the code ${t}. Check it with your quizmaster.`);
  }catch{return back('That didn’t get through. Check your connection and try again.')}
  if(TV)try{localStorage.setItem('quiz-last',t)}catch{}
  history.replaceState(null,'','#'+t);$('front').hidden=$('opening').hidden=true;quizPlay.play(t);
}
$('cf').onsubmit=e=>{e.preventDefault();open($('code').value)};
// The fifth letter opens the quiz. On a TV the last code is there already, and OK on the box brings up the keyboard
let shown='',soon;
if(TV){
  try{$('code').value=localStorage.getItem('quiz-last')||''}catch{}
  const keys=()=>window.QUIZTV?.keyboard();shown=$('code').value;
  $('code').onclick=keys;$('code').addEventListener('keydown',e=>{if(e.key==='Enter'&&(mark($('code').value).length!==5)){e.preventDefault();e.stopPropagation();keys()}});
}
$('code').oninput=()=>{const t=mark($('code').value);clearTimeout(soon);if(t.length===5&&t!==shown)soon=setTimeout(()=>{shown=t;open(t)},TV?0:700);else if(t.length===17)open(t);else if(t.length<5)shown=''};
const start=mark(decodeURIComponent(location.hash.slice(1)));
if([5,17].includes(start.length)){$('opening').hidden=false;open(start)}else back('Five letters, from your quizmaster.');
addEventListener('hashchange',()=>{if([5,17].includes(mark(location.hash).length))location.reload()});
}
