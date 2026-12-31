(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='876420fbd7'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('876420fbd7'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The name of whoever uses this device, kept once: for quizzes, for games with friends and for quizzes played any time. A team's name isn't kept here: it stays with its quiz, and with the group that played it
{
const KEY='quiz-name',raw=k=>{try{return localStorage.getItem(k)||''}catch{return''}},read=k=>{const v=raw(k);let n;try{n=JSON.parse(v)}catch{}return String(typeof n==='string'?n:v==='null'?'':v).trim().slice(0,30)};
const name=()=>read(KEY),set=n=>{n=String(n||'').trim().slice(0,30);if(n)try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}};
// Older pages kept a name for games and another for quizzes played any time. The first there is counts where there is no other, and then they go, with the name of the last team, which used to follow a device from one quiz to the next
const old=['quiz-friends-me','quiz-any-name'].map(read).find(n=>n);if(old&&!name())set(old);
for(const k of ['quiz-friends-me','quiz-any-name','quiz-team-last'])try{localStorage.removeItem(k)}catch{}
QZ.name={get:name,set};
}
