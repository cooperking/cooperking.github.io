(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// What this device has played on its own. The home page and playing on your own both read it
{
// Everything is kept for one person at a time. More than one can play on a device: 'people' [{id, n, s}] are the others, and 'who' is the one who is playing now. SAME is the same for all of them
const SAME=new Set(['people','who','seen','opts','league-off','days']),raw=(k,x)=>{try{return JSON.parse(localStorage.getItem('quiz-solo-'+k))??x}catch{return x}},who=()=>{const w=raw('who','');return w&&raw('people',[]).some(p=>p.id===w)?w:''},key_=(k,w)=>w&&!SAME.has(k)?`${w}~${k}`:k;
const of=(w,k,x)=>raw(key_(k,w),x),get=(k,x)=>of(who(),k,x),put=(k,v)=>{const n='quiz-solo-'+key_(k,who());try{v===null?localStorage.removeItem(n):localStorage.setItem(n,JSON.stringify(v))}catch{}};
// people(): everybody who has played here as themselves, the device's first person first. be(id): who is playing now. add(name, s) makes another and gives their id, and s is for somebody chosen on a television that is everybody's. drop(id) forgets one
const people=()=>[{id:'',n:raw('me',{})?.name||''},...raw('people',[])],be=id=>put('who',id||null),add=(n,s)=>{const id=Math.random().toString(36).slice(2,8).padEnd(6,'0');put('people',[...raw('people',[]),{id,n,...(s?{s:1}:{})}].slice(-12));be(id);return id},drop=id=>{put('people',raw('people',[]).filter(p=>p.id!==id));if(raw('who','')===id)be('');try{for(const k of Object.keys(localStorage))if(k.startsWith(`quiz-solo-${id}~`))localStorage.removeItem(k)}catch{}};
const two=n=>String(n).padStart(2,'0'),dayId=(d=new Date())=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`,dateOf=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
// 7.5 is written 7½
const num=n=>{n=Math.round(n*2)/2;return n%1?`${n<0?'−':''}${Math.trunc(Math.abs(n))||''}½`:String(n)};
const some=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n);
// A day in words: yesterday, on Tuesday, on 3 December
function when(day,now=new Date()){const d=dateOf(day),n=Math.round((dateOf(dayId(now))-d)/864e5);return n===0?'today':n===1?'yesterday':n>1&&n<7?`on ${d.toLocaleDateString('en-GB',{weekday:'long'})}`:`on ${d.toLocaleDateString('en-GB',{day:'numeric',month:'long'})}`}
// Every game that was left part of the way, or a challenge that hasn't been started
function kept(){const l=[];try{const from='quiz-solo-'+key_('now-',who());for(const k of Object.keys(localStorage))if(k.startsWith(from)){const v=JSON.parse(localStorage.getItem(k));if(v?.g&&!v.counted)l.push({key:k.slice(from.length),g:v.g,at:v.at||0,n:Object.keys(v.s?.done||{}).length,of:v.g.ids.length})}}catch{}return l.sort((a,b)=>b.at-a.at)}
// today {day, got, at how many are answered}, last {day, got}, days: up to six that were played, oldest first, played, best, open: challenges, left: another game, halves: the days of this week that were left part of the way [{day, n}], oldest first
function been(now=new Date()){
  const days=get('me',{})?.days||{},day=dayId(now),l=Object.keys(days).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d<=day).sort(),before=l.filter(d=>d!==day),all=kept(),scores=l.map(d=>+days[d]||0),mine=all.find(k=>k.key==='day-'+day),from=dayId(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7)),last=before[before.length-1];
  return{today:{day,got:days[day],at:mine?.n||0},last:last&&{day:last,got:+days[last]||0},days:l.slice(-6).map(d=>({day:d,got:+days[d]||0})),played:l.length,best:l.length?Math.max(...scores):0,
    open:all.filter(k=>k.g.others?.length).map(k=>({...k,who:k.g.others[k.g.others.length-1].n})),left:all.find(k=>k.key==='free'&&k.n)||null,missed:Object.keys(get('missed',{})||{}).length,
    halves:all.map(k=>({day:/^day-(.{10})$/.exec(k.key)?.[1],n:k.n})).filter(k=>k.day&&k.n&&k.day<day&&k.day>=from&&days[k.day]===undefined).sort((a,b)=>a.day<b.day?-1:1)};
}
// The days that have been played, as a small row. o.tag: what each one is. o.at(day): its attributes
const DAY=d=>dateOf(d).toLocaleDateString('en-GB',{weekday:'short'});
const row=(b,o={})=>b.days.map(({day,got})=>{const t=o.tag||'span';return`<li><${t} class="been-d ${got===b.best?'been-b':''}" ${o.at?.(day,got)||''} style="--s:${got/10}"><small>${DAY(day)}</small><b>${num(got)}</b><i></i></${t}></li>`}).join('');
// What the yellow way in says to somebody who has played: [a sentence, a few words, [the button, where it goes], [the smaller one, where it goes]]
function door(b=been(),family){
  const c=b.open[0],hers=c&&[`${c.who}’s challenge`,`solo.html#play=${c.key}`],subject=['Pick a subject','solo.html'],Z=b.last,h=b.halves[0],half=h&&[`Finish ${when(h.day)==='yesterday'?'yesterday’s':dateOf(h.day).toLocaleDateString('en-GB',{weekday:'long'})+'’s'}`,`solo.html#day=${h.day}`];
  // Today's quiz is in the family's own place when there is one
  if(family)return[c?`${c.who} has challenged you to ${some(c.of)} questions.`:'A subject you like, a surprise, or five easier ones for children.',c?`${c.who} has challenged you`:'Subjects and surprises',c?[`Play ${hers[0]}`,hers[1]]:subject,c?subject:null];
  if(b.today.got!==undefined)return[c?`You got ${num(b.today.got)} out of 10 today, and ${c.who} has challenged you.`:`You got ${num(b.today.got)} out of 10 today. A new ten tomorrow.`,c?`${c.who} has challenged you`:`${num(b.today.got)} out of 10 today`,c?[`Play ${hers[0]}`,hers[1]]:['Play something else','solo.html'],half||null];
  if(b.today.at)return[`You’ve answered ${some(b.today.at)} of today’s ten questions.`,c?`${c.who} has challenged you`:`${b.today.at} of 10 answered`,['Carry on','solo.html#play=today'],hers||half||subject];
  if(Z)return[`You got ${num(Z.got)} ${when(Z.day)}${b.played>1&&b.best>Z.got?`, and your best is ${num(b.best)}`:''}. Ten new ones today.`,c?`${c.who} has challenged you`:'Ten new ones today',['Play today’s quiz','solo.html#play=today'],hers||half||subject];
  return c?[`${c.who} has challenged you to ${some(c.of)} questions.`,`${c.who} has challenged you`,[`Play ${hers[0]}`,hers[1]],['Today’s quiz','solo.html#play=today']]:null;
}
// Puts that on a page: box has .say p, .big and .less
function greet(box,family){
  const b=been(),d=door(b,family),row_=b.played>1&&!family;if(!d)return null;const set=(e,x)=>{e.hidden=!x;if(x){e.textContent=x[0];e.href=x[1]}};box.querySelector('.say p').textContent=d[0];set(box.querySelector('.big'),d[2]);set(box.querySelector('.less'),d[3]);
  box.querySelector('.been')?.remove();box.classList.toggle('back',row_);box.classList.add('said');if(row_)box.querySelector('.say').insertAdjacentHTML('afterend',`<ol class="been" aria-label="Your last days">${row(b)}</ol>`);return d;
}
QZ.been=Object.assign(been,{get,put,of,who,people,be,add,drop,two,dayId,dateOf,num,some,when,kept,row,door,greet});
}
