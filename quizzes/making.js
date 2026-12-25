// Shared by the editor and the quizmasters' page: multiple choice, how long a quiz takes, dates, sheets to print and copying a quiz
{
const {esc,media,filled,each,ready,src,API}=QZ;
const secs=m=>!m||m.k==='pic'?0:+m.secs||+m.len||20;
// About how many minutes a quiz takes, from its rounds and settings
function length(z){
  let s=0;const R=ready(z).rounds,per=z.after>0?z.after:Math.max(1,R.length);
  for(const r of R)s+=roundLength(r)+r.q.length*(each(r)?22:18)+(r.bonus?25:0);
  if(!R.length)return 0;
  s+=Math.ceil(R.length/per)*120+(z.intro?.on?60:0)+(z.win?.on?60:0)+(z.interval?.on?(+z.interval.mins||0)*60:0);
  return Math.max(5,Math.round(s/300)*5);
}
// Seconds to ask one round
function roundLength(r){const l=r.q.filter(filled),e=each(r);return 40+l.reduce((n,q)=>n+(e?55:48)+secs(media(q)),0)+(r.eg||[]).filter(filled).length*40+(filled(r.bonus)?75+secs(media(r.bonus)):0)}
const spell=m=>{const h=m/60|0,n=m%60;return[h?`${h} ${h===1?'hour':'hours'}`:'',n?`${n} ${n===1?'minute':'minutes'}`:''].filter(Boolean).join(' ')||'less than a minute'};

// ---- Dates, in the person's own time zone
const clock=d=>{const h=d.getHours(),m=d.getMinutes();return `${h%12||12}${m?'.'+String(m).padStart(2,'0'):''} ${h<12?'am':'pm'}`};
const day=d=>{const n=new Date();return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',...(d.getFullYear()!==n.getFullYear()&&Math.abs(d-n)>150*864e5?{year:'numeric'}:{})}).replace(',','')};
const when=ms=>{const d=new Date(+ms);return `${day(d)} at ${clock(d)}`};
// How far off a time is, in whole days
const away=ms=>{const a=new Date(),b=new Date(+ms),n=Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':n>0?`In ${n} days`:`${-n} days ago`};

// ---- Multiple choice. `o` holds the options once there are two or more different ones and the right one is chosen. Until then they wait in `mc`
const choices=q=>q?.mc?.l?q.mc:q?.o?.length?{l:q.o,i:q.o.indexOf(q.a)}:null;
function choose(q,l,i){
  const c=l.map(x=>x.trim()),f=c.filter(Boolean),a=i>=0&&c[i]||'',ok=a&&f.length>1&&new Set(f.map(x=>x.toLowerCase())).size===f.length;
  q.a=a;if(ok)q.o=f;else delete q.o;
  if(ok&&f.length===l.length&&l.every((x,k)=>x===c[k]))delete q.mc;else q.mc={l:[...l],i};
  return q;
}
const shuffle=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};

// ---- Sheets to print. A round that belongs to someone else is only ever a number of lines
const LET='ABCDEF';
function teamSheet(z){
  const R=ready(z).rounds;
  return `<section class="a4"><header><h1>${esc(z.title)}</h1><p class="team"><span>Team</span><i></i></p></header><div class="rounds">${R.map((r,i)=>`<div class="rd"><h2><b>${i+1}</b>${esc(r.name||`Round ${i+1}`)}</h2><ol>${r.q.map((q,k)=>`<li><b>${k+1}</b><i></i></li>`).join('')}${r.bonus?'<li class="bn"><b>Bonus</b><i></i></li>':''}</ol><p class="pts"><span>Points</span><i></i></p></div>`).join('')}</div></section>`;
}
const line=(z,q,n,code,ask)=>{const m=media(q),o=q.o?.length?q.o:null;return `<li><b class="n">${n}</b><div><p class="ask">${m?.k==='pic'?`<img src="${src(code,m)}" alt="">`:''}<span>${esc(q.t||ask||(m?'What is it?':''))}${m&&m.k!=='pic'?` <em>${({sound:'Sound',video:'Clip',film:'Film clip'})[m.k]}${m.name?`: ${esc(m.name)}`:''}</em>`:''}</span></p>${o?`<p class="os">${o.map((x,i)=>`<span class="${x===q.a?'yes':''}">${LET[i]}. ${esc(x)}</span>`).join('')}</p>`:''}<p class="ansr">${o?'':`<strong>${q.a?esc(q.a):'No answer yet'}</strong>`}${q.n?` <span>${esc(q.n)}</span>`:''}${(+q.p||1)!==1?` <em>${+q.p===.5?'Half a point':`${+q.p} points`}</em>`:''}</p></div><i class="box"></i></li>`};
function ownSheet(z,own,code){
  const R=ready(z).rounds,l=R.map((r,i)=>[r,i]).filter(([r])=>own(r)&&!r.hid);
  return `<section class="a4 mine"><header><h1>${esc(z.title)}</h1><p>Questions and answers. Keep this sheet to yourself.${z.when?` ${esc(when(z.when))}.`:''}</p></header>${l.map(([r,i])=>`<div class="mr"><h2><b>${i+1}</b>${esc(r.name||`Round ${i+1}`)}</h2>${r.eg.length?`<h3>${r.eg.length>1?'Examples':'Example'}</h3><ol>${r.eg.map((q,k)=>line(z,q,k+1,code,r.ask)).join('')}</ol><h3>Questions</h3>`:''}<ol>${r.q.map((q,k)=>line(z,q,k+1,code,r.ask)).join('')}</ol>${r.bonus?`<h3>Bonus question</h3><ol>${line(z,r.bonus,'',code)}</ol>`:''}</div>`).join('')}</section>`;
}

// ---- Copying: puts files into a quiz and points its questions at them
const everyQ=r=>[...(r.q||[]),...(r.eg||[]),...(r.bonus?[r.bonus]:[])];
const fileIds=l=>[...new Set(l.flatMap(everyQ).flatMap(q=>[q.m,q.am]).filter(m=>m&&m.k!=='film'&&/^[a-z0-9]{20}$/.test(m.id)).map(m=>m.id))];
// get(id) gives the file, or null for one that has gone. say(n, all) reports progress
async function fill(to,quiz,get,say){
  const ids=fileIds(quiz.rounds),map={};let n=0;
  for(const id of ids){
    say(++n,ids.length);const blob=await get(id);if(!blob)continue;
    const r=await(await fetch(`${API}/api/media?code=${to.code}`,{method:'POST',headers:{authorization:'Bearer '+to.key,'content-type':blob.type.split(';')[0]},body:blob})).json();
    if(!r.id)throw 0;map[id]=r.id;
  }
  if(!ids.length)return;
  for(const r of quiz.rounds)for(const q of everyQ(r))for(const k of ['m','am'])if(q[k]&&q[k].k!=='film'){if(map[q[k].id])q[k].id=map[q[k].id];else delete q[k]}
  const w=await fetch(`${API}/api/quiz?code=${to.code}`,{method:'PUT',headers:{authorization:'Bearer '+to.key},body:JSON.stringify({quiz,rev:1})});if(!w.ok)throw 0;
}
// A quiz with only the person's own rounds, ready to use again
function again(quiz,role,title){
  const rounds=quiz.rounds.filter(r=>(r.by||'main')===role&&!r.hid).map(r=>({...r,by:undefined,was:undefined})),b=QZ.blank(title,quiz.theme),z=JSON.parse(JSON.stringify({...(role==='main'?quiz:b),title,theme:quiz.theme,rounds}));
  delete z.when;if(role==='main'){z.intro={...z.intro,top:b.intro.top,year:b.intro.year};if(z.interval&&+z.interval.after>=rounds.length)z.interval.after=0}
  if(!rounds.length)z.rounds=[QZ.blankR(0)];
  return z;
}
// Passes on a message: the phone's own share sheet, or the clipboard. Gives 'sent', 'copied', '' when closed, or null when neither works
const phone=()=>!!navigator.share&&matchMedia('(pointer:coarse)').matches;
async function send(text){
  if(phone())try{await navigator.share({text});return'sent'}catch(e){if(e.name==='AbortError')return''}
  try{await navigator.clipboard.writeText(text);return'copied'}catch{return null}
}
const inviteText=(z,name,link,me)=>`Hello ${name}. ${me||'I'}${me?' has':'’ve'} given you a round to write and run in ${z.title}${+z.when>Date.now()?`, on ${when(z.when)}`:''}. This link is only for you, and there’s no password:\n${link}\nNobody else can see your questions.`;
const nudgeText=(z,name,link)=>`Hello ${name}. Your round for ${z.title} is waiting for its questions${+z.when>Date.now()?`. The quiz is on ${when(z.when)}`:''}. This opens it:\n${link}`;
QZ.make={length,roundLength,spell,secs,when,away,clock,choices,choose,shuffle,LET,teamSheet,ownSheet,fill,again,send,phone,inviteText,nudgeText};
}
