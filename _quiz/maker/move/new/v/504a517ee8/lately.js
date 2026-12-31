(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='504a517ee8'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('504a517ee8'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// What this device has played with other people, or is going to: for the home page, the results page and a quiz that is opened again afterwards.
// It is kept on the device, as quiz-lately: [{code, at when it was joined, team its number, n its name, t the title, when, look, done {at, w who won, n how many played, you {n, s points, p place}, page {group, id}, next {t, when, code}, making, of, table [[name, played, won, points]], any}}], newest first.
// The service is asked how each of them went when the home page opens, and one whose quiz has gone is forgotten
{
const {esc,API}=QZ,KEY='quiz-lately',get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const all=()=>{const l=get(KEY);return Array.isArray(l)?l.filter(x=>x&&/^[A-Z]{5}$/.test(x.code)):[]},of=code=>all().find(x=>x.code===code)||null;
// Adds what is new about a quiz. What it says about the end goes with what was there
function note(o){const l=all(),had=l.find(x=>x.code===o.code),next={...had,...o,...(o.done?{done:{...had?.done,...o.done}}:{})};if(JSON.stringify(next)===JSON.stringify(had))return;put(KEY,[next,...l.filter(x=>x!==had)].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,12))}
const forget=code=>put(KEY,all().filter(x=>x.code!==code));
const person=()=>QZ.name.get(),ORD=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const nth=n=>ORD[n]||n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
// How somebody did, to say to them: you won, you came second. Empty when there is no place to give
function did(you){const n=parseInt(you?.p,10);if(!n||!(+you.s>0)&&n===1)return'';const tie=/=/.test(you.p);return n===1?tie?'you shared first place':'you won':`you came ${tie?'joint ':''}${nth(n)}`}
const days=ms=>Math.round((new Date().setHours(0,0,0,0)-new Date(ms).setHours(0,0,0,0))/864e5);
// The day a quiz was played, in words that go at the end of a sentence
function when(ms){const d=days(ms),D=new Date(ms);return d<=0?'earlier today':d===1?D.getHours()>=17?'last night':'yesterday':d<7?`on ${D.toLocaleDateString('en-GB',{weekday:'long'})}`:`on ${D.toLocaleDateString('en-GB',{day:'numeric',month:'long',...(d>150?{year:'numeric'}:{})})}`}
const date=ms=>new Date(ms).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(/:(\d\d)/,'.$1').replace(/ (am|pm)$/,'$1').replace(',','');
const page=d=>d?.page?`evenings.html#${esc(d.page.group)}/${esc(d.page.id)}`:'';
// The same name whatever its capitals and signs
const bare=n=>String(n||'').trim().toLowerCase().replace(/^the /,'').replace(/[^\p{L}\p{N}]+/gu,'')||String(n||'').trim(),same=(a,b)=>!!a&&!!b&&bare(a)===bare(b);
// The invitation to the next quiz, on every page that says how the last one went. o.tag: what its heading is, o.out: more for its link
function next(x,o={}){
  if(!x?.code||!(+x.when>Date.now()-36e5))return'';const yes=get(`quiz-coming-${x.code}`),h=o.tag||'h2';
  return`<section class="l-next"><div><${h}>Next: ${esc(x.t||'the next quiz')}</${h}><p><b>${esc(date(+x.when))}</b>${yes?`. You’ve said you’ll be there, ${esc(yes)}`:''}.</p></div><a class="${o.cls||'solid'}" href="./#${esc(x.code)}"${o.out||''}>${yes?'Open the invitation':'Say you’ll be there'}</a></section>`;
}
// The table of the group's quizzes: [name, played, won, points]. mine: the names that are this device's
function table(l,of_,mine=[],o={}){
  if(!Array.isArray(l)||!l.length||!(of_>1))return'';const h=o.tag||'h2',on=n=>mine.some(m=>same(m,n)),few=o.few?l.filter((x,i)=>i<o.few||on(x[0])):l;
  return`<section class="l-table"><${h}>All our quizzes so far</${h}><p>${of_} quizzes. ${esc(QZ.typed.some(l.filter(x=>x[2]===l[0][2]).map(x=>x[0]).slice(0,3)))} ${l.filter(x=>x[2]===l[0][2]).length>1?'have':'has'} won ${l[0][2]===1?'one':l[0][2]===2?'two':l[0][2]}${l.filter(x=>x[2]===l[0][2]).length>1?' each':''}.</p><table><thead><tr><th scope="col">Name</th><th scope="col">Played</th><th scope="col">Won</th><th scope="col">Points</th></tr></thead><tbody>${few.map(([n,at,w,s])=>`<tr class="${on(n)?'you':''}"><th scope="row">${esc(n)}${on(n)?' <i>You</i>':''}</th><td>${at}</td><td>${w}</td><td>${Math.round(s*100)/100}</td></tr>`).join('')}</tbody></table></section>`;
}
const CUP='<svg class="l-cup" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 26H8q0 34 32 38M90 26h22q0 34-32 38" fill="none" stroke="#c98a0c" stroke-width="8"/><path d="M26 12h68q2 58-34 62-36-4-34-62z" fill="#f6b91c"/><path d="M76 12h18q2 58-34 62 20-14 16-62z" fill="#d9990f"/><path d="M36 20q0 28 10 40" stroke="#fff2c0" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="12" rx="34" ry="5" fill="#ffd968"/><path d="M54 72h12v16H54z" fill="#c98a0c"/><path d="M38 88h44l6 12H32z" fill="#f6b91c"/><path d="M26 100h68v14H26z" fill="#1c1420"/><path d="m60 26 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/></svg>';

// ---- On the home page: what was played last, or what is on now or coming. not: quizzes that are on the page already. small: what was played is a line, for a page that has more on it
const WEEK=7*864e5,KEEP=60*864e5;
function card(not=[],small){
  const l=all().filter(x=>!not.includes(x.code)),now=l.find(x=>x.on&&!x.done?.at&&Date.now()-x.on<12*36e5),last=l.filter(x=>x.done?.at&&Date.now()-x.done.at<KEEP).sort((a,b)=>b.done.at-a.done.at)[0];
  const soon=l.filter(x=>!x.done?.at&&!x.on&&+x.when>Date.now()-36e5&&x.code!==last?.done.next?.code&&get(`quiz-coming-${x.code}`)).sort((a,b)=>a.when-b.when)[0];let h='';
  if(now)h+=`<section class="l-card l-now"><div class="l-say"><h2>${esc(now.t||'Your quiz')} is on now</h2><p>${now.n?`You’re playing as ${esc(now.n)}. `:''}Your answers are safe.</p></div><div class="l-do"><a class="go" href="./#${esc(now.code)}">Go back in</a></div></section>`;
  else if(soon)h+=next({t:soon.t,when:soon.when,code:soon.code},{cls:'go'});
  if(last){
    const d=last.done,you=did(d.you),who=d.you?.n||last.n||person(),w=(d.w||[]).filter(n=>!(parseInt(d.you?.p,10)===1&&same(n,d.you?.n))),T=QZ.theme(QZ.looks?.of?.({theme:last.look,look:typeof last.look==='object'?last.look:undefined})??last.look),names=[d.you?.n,last.n].filter(Boolean),fresh=!small&&(Date.now()-d.at<WEEK||d.next);
    const h1=you?`${who?`${who}, `:''}${you}`:`That was ${last.t||'quite a quiz'}`,line=`${esc(you?last.t||'The quiz':'You played')}${you?', ':' '}${esc(when(d.at))}.${w.length?` ${esc(QZ.typed.some(w))} ${you&&parseInt(d.you.p,10)===1?'shared it with you':'won'}.`:''}`,go=`<a class="go" href="${page(d)||`./#${esc(last.code)}`}">See how it went</a>`;
    h+=fresh?`<section class="l-card" style="--a:${T.join[0]};--d:${T.join[1]};--b:${T.acc};--o:${T.on}">${CUP}<div class="l-say"><h2>${esc(h1[0].toUpperCase()+h1.slice(1))}</h2><p>${line}</p></div><div class="l-do">${go}</div></section>${d.next?next(d.next,{cls:'go'}):d.making?`<p class="l-line">${esc(d.making)} is making the next one.</p>`:''}${table(d.table,d.of,names,{few:3})}`
      :`<p class="l-line">${esc(h1[0].toUpperCase()+h1.slice(1))}: ${line} <a href="${page(d)||`./#${esc(last.code)}`}">See how it went</a></p>${d.next?next(d.next,{cls:'go'}):''}`;
  }
  return h;
}
// Asks how each of them went. Gives whether anything has changed
async function ask(){
  const l=all().slice(0,6);if(!l.length)return false;const was=JSON.stringify(all());
  try{
    const r=await fetch(`${API}/api/after`,{method:'POST',body:JSON.stringify({l:l.map(x=>({code:x.code,place:get(`quiz-place-${x.code}`)||'',team:x.team||''}))})});if(!r.ok)return false;const o=await r.json();
    for(const {code,gone,t,me,look,when,on,...d} of o.l||[]){if(gone){forget(code);continue}if(!t)continue;const {at,w,n,you,page,next,making,of,table,any}=d,had=all().find(x=>x.code===code);note({code,t,look,when,on:on||0,...(at?{done:{at,w,n,...(you?{you:{...had?.done?.you,...you}}:{}),page,next,making,of,table,any}}:{})})}
  }catch{return false}
  return was!==JSON.stringify(all());
}
QZ.lately={all,of,note,forget,did,when,date,next,table,card,ask,same,bare,person,CUP};
}
