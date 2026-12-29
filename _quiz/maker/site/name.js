// The name of whoever uses this device, kept once: for quizzes, for games with friends and for quizzes played any time. A team's name isn't kept here: it stays with its quiz, and with the group that played it
{
const KEY='quiz-name',raw=k=>{try{return localStorage.getItem(k)||''}catch{return''}},read=k=>{const v=raw(k);let n;try{n=JSON.parse(v)}catch{}return String(typeof n==='string'?n:v==='null'?'':v).trim().slice(0,30)};
const name=()=>read(KEY),set=n=>{n=String(n||'').trim().slice(0,30);if(n)try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}};
// Older pages kept a name for games and another for quizzes played any time. The first there is counts where there is no other, and then they go, with the name of the last team, which used to follow a device from one quiz to the next
const old=['quiz-friends-me','quiz-any-name'].map(read).find(n=>n);if(old&&!name())set(old);
for(const k of ['quiz-friends-me','quiz-any-name','quiz-team-last'])try{localStorage.removeItem(k)}catch{}
QZ.name={get:name,set};
}
