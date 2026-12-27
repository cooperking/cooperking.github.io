(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='c577a37f4d'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('c577a37f4d'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Choosing a small game to play with friends, and getting its link
{
// The next game for people who are already in one is chosen on their own page
{const c=/^#again=([A-Z]{5})$/.exec(location.hash)?.[1];if(c)location.replace('./#'+c)}
const $=i=>document.getElementById(i),{API}=QZ,get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const f=$('f'),pick=QZ.gamePick($('games'),{last:get('quiz-friends-last')||{}});$('name').value=String(get('quiz-friends-me')||get('quiz-name')||'').slice(0,24);
// A number that this device keeps, so that the service can count how many games it has begun today
const device=()=>{let d=get('quiz-device');if(!/^[a-z0-9]{16}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x%32]).join('');set('quiz-device',d)}return d};

// Begun for a television, whose square was pointed at: the game goes there, and everybody in the room joins from it
const telly=/^#tv=([A-Za-z]{5})$/.exec(location.hash)?.[1].toUpperCase()||'';if(telly){$('lead').textContent='It comes up on the television, and everybody in the room joins from there.';$('get').textContent='Put it on the television'}

// ---- When none can start
const month=()=>new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth()+1,1)).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
const WHY={off:['No games with friends just now','They’re turned off for the moment.'],month:['This month’s games have all been played',`There are more on ${month()}.`],today:['Today’s games have all been played','There are more tomorrow.'],busy:['Every game is taken','There are only so many at once. Try again in a few minutes.'],yours:['You’ve had today’s games','There are more tomorrow.']};
function none(why){
  const [h,t]=WHY[why]||WHY.busy;$('pick').hidden=true;const n=$('none');n.hidden=false;n.querySelector('h1').textContent=h;n.querySelector('.lead').textContent=t;n.querySelector('h1').focus();document.title=h;
  // The home page goes back to its other door for a day where they're turned off
  if(why==='off')set('quiz-friends',JSON.stringify({on:false,at:Date.now()}));
}
fetch(API+'/api/friends').then(r=>r.json()).then(o=>{if(o.no)none(o.no);else set('quiz-friends',JSON.stringify({on:true,at:Date.now()}))}).catch(()=>{});
let busy=false;
f.onsubmit=async e=>{
  e.preventDefault();if(busy)return;const want=pick.value(),name=$('name').value.trim(),say=t=>{$('say').textContent=t};set('quiz-friends-last',want);
  if(!name){say('Type a name first, so your friends know who it’s from.');$('name').focus();return}
  busy=true;$('get').disabled=true;say('Getting it ready…');
  try{
    const r=await fetch(API+'/api/friends',{method:'POST',body:JSON.stringify({...want,name,device:device()})}),o=await r.json();if(o.no)return none(o.no);if(o.error==='name'){say('That name won’t do. Try another.');$('name').focus();return}if(!o.code)throw 0;
    set('quiz-friends-me',name);set('quiz-friends-'+o.code,o.key);set('quiz-team-'+o.code,{n:name});if(telly){const x=await QZ.telly.send(telly,o.code);if(!x.ok)try{sessionStorage.setItem('quiz-telly-no',x.no)}catch{}}try{sessionStorage.setItem('quiz-in',o.code)}catch{}location.href='./#'+o.code;return;
  }catch{say('That didn’t get through. Check your connection and try again.')}finally{busy=false;$('get').disabled=false}
};
addEventListener('pageshow',e=>{if(e.persisted){busy=false;$('get').disabled=false;$('say').textContent=''}});
}
