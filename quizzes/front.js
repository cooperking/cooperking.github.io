// The front page: one box, for the code of the quiz to join
if(!quizPlay.preview){
const $=i=>document.getElementById(i),{API}=QZ,say=t=>{$('cm').textContent=t},mark=t=>t.toUpperCase().replace(/[^A-Z0-9]/g,'');
const back=t=>{$('opening').hidden=true;$('front').hidden=false;say(t);if(TV)setTimeout(()=>quizPlay.choose(),100)};
async function open(raw){
  const t=mark(raw);
  if(t.length===17)return location.replace(`quizmasters.html#${t.slice(0,5)}-${t.slice(5).toLowerCase().replace(/(.{4})(?=.)/g,'$1-')}`);
  if(t.length!==5)return back('A code is five letters.');
  say('Looking for it…');
  try{
    const r=await(await fetch(`${API}/api/exists?code=${t}`)).json();
    if(!r.exists)return back(`There’s no quiz with the code ${t}. Check it with your quizmaster.`);
  }catch{return back('That didn’t get through. Check your connection and try again.')}
  history.replaceState(null,'','#'+t);$('front').hidden=$('opening').hidden=true;quizPlay.play(t);
}
$('cf').onsubmit=e=>{e.preventDefault();open($('code').value)};
const start=mark(decodeURIComponent(location.hash.slice(1)));
if([5,17].includes(start.length)){$('opening').hidden=false;open(start)}else back('Five letters, from your quizmaster.');
addEventListener('hashchange',()=>{if([5,17].includes(mark(location.hash).length))location.reload()});
}
