(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='96b2e2843b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('96b2e2843b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The ready-made questions that this device has had, however they came: on its own, in the family's daily quiz, in a quiz, or in a game with friends. It is kept on the device, as quiz-solo-seen: {question's id: when, in ms}.
// QZ.seen.add(ids) puts them in, QZ.seen.all() gives them, and QZ.seen.pack() gives them in a few characters, for a game with friends to choose what nobody there has had
{
const KEY='quiz-solo-seen',MOST=4000,DAY=864e5;
const all=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}};
function add(ids,at=Date.now()){
  const l=[ids].flat().filter(i=>Number.isInteger(+i)&&+i>=0&&+i<1048576);if(!l.length)return;const s=all();for(const i of l)s[i]=at;const k=Object.keys(s);
  if(k.length>MOST)for(const x of k.sort((a,b)=>s[a]-s[b]).slice(0,500))delete s[x];try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}
}
// The latest first, as groups with a full stop between them: the day, counted from 1970, then four characters for each question. most: characters in all
function pack(most=6500){
  const s=all(),days=new Map();let n=0;for(const i of Object.keys(s).sort((a,b)=>s[b]-s[a])){const d=Math.floor(s[i]/DAY);if((n+=days.has(d)?4:10)>most)break;if(!days.has(d))days.set(d,[]);days.get(d).push((+i).toString(36).padStart(4,'0'))}
  return[...days].map(([d,l])=>d.toString(36)+':'+l.join('')).join('.');
}
QZ.seen={all,add,pack};
}
