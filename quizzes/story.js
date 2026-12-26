(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='91301ff539'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('91301ff539'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// What happened in a quiz, worked out from what the results page keeps of it: who led when, the hardest question and the one everyone got, and awards
// e: {rows:[{n,s,p,x}] in order, rounds:[{n,by,bonus,top,of,p:[points for each row],q:[{t,a,got,of,only}]}] in the order their answers were given, quick, every}
{
const listed=l=>l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`,num=n=>Math.round(n*100)/100,points=n=>`${num(n)} ${num(n)===1?'point':'points'}`;
const name=r=>r.bonus?`the bonus question in ${r.n}`:r.n;
// Each round with the totals after it: who led, by how much, and who did best in it. The last step is points that belong to no round
function steps(e){
  const n=e.rows.length,sum=Array(n).fill(0),out=[];if(e.never||!n)return out;
  const first=l=>{const m=Math.max(...l);return m>0?l.map((x,i)=>x===m?i:-1).filter(i=>i>=0):[]};let before=[];
  const add=(r,p,extra)=>{
    const was=[...sum];if(!r?.top)p.forEach((x,i)=>{sum[i]=num(sum[i]+x)});const lead=first(sum),best=first(p),s=[...sum].sort((a,b)=>b-a);
    out.push({r,p,extra,sum:[...sum],was,lead,before,best,by:num((s[0]||0)-(s[1]||0))});before=lead;
  };
  for(const r of e.rounds||[])if(r.p?.length)add(r,r.p);
  const rest=e.rows.map((r,i)=>num(r.s-sum[i]));if(out.length&&rest.some(x=>x))add(null,rest,true);
  return out;
}
// A line or two for a step: who was best in the round, and what it did to the lead
function tell(e,k,l=steps(e)){
  const x=l[k],n=i=>e.rows[i].n,N=a=>listed(a.map(n)),end=k===l.length-1,same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i)),was=x.before,one=x.lead.length===1,drew=x.lead.filter(i=>!was.includes(i));
  if(x.r?.top)return x.best.length?`${N(x.best)} won it.`:'';
  if(x.p.every(p=>p<=0)&&!x.p.some(p=>p<0))return x.r?.bonus?'Nobody got it.':'Nobody scored in this one.';
  if(!x.lead.length)return'Nobody was ahead yet.';
  // What the leaders did, as words to follow their name
  const did=!was.length?one?'went in front':'started level':same(was,x.lead)?!one?'were still level':end?'held on':k&&x.by>l[k-1].by?'pulled further ahead':x.by<=1?'stayed just in front':'stayed in front'
    :one?end?'won it at the last':drew.length?'took the lead':'went clear':drew.length?`drew level with ${N(x.lead.filter(i=>!drew.includes(i)))||'each other'}`:'were level',who=!one&&drew.length&&was.length&&!same(was,x.lead)?drew:x.lead;
  if(x.extra||!x.best.length||x.best.length>3||x.best.length===e.rows.length)return`${N(who)} ${did}.`;
  const m=x.p[x.best[0]],best=x.r.bonus?'got it':x.r.of&&m===x.r.of?'got full marks':`did best here, with ${x.r.of?`${num(m)} out of ${num(x.r.of)}`:points(m)}`;
  return same(who,x.best)?`${N(who)} ${best}${/^did/.test(best)?',':''} and ${did}.`:`${N(x.best)} ${best}. ${N(who)} ${did}.`;
}
const asked=e=>(e.rounds||[]).flatMap(r=>(r.q||[]).filter(q=>q.of>0).map(q=>({...q,r})));
// The question fewest got, and one that everyone did
function picks(e){
  const l=asked(e).filter(q=>q.of>1),hard=[...l].sort((a,b)=>a.got/a.of-b.got/b.of||b.of-a.of)[0],easy=l.filter(q=>q.got===q.of).sort((a,b)=>b.of-a.of)[0];
  return{hard:hard&&hard.got<hard.of?hard:null,easy:easy||null};
}
// Between everyone: how many somebody got, and the ones only one team knew
function together(e){
  const l=asked(e);return l.length?{n:l.filter(q=>q.got).length,of:l.length,only:l.filter(q=>q.only).map(q=>({n:q.only,q:q.t}))}:e.all||null;
}
// Awards for what really happened, one for each team that earned one, the winner's crown apart. With few teams everyone has something
function awards(e){
  if(e.never||e.rows.length<2)return[];
  const l=steps(e),n=e.rows.length,out=[],has=new Set(),give=(i,k,h,t)=>{if(i<0||i>=n||has.has(i)||!e.rows[i].n)return;has.add(i);out.push({i,k,h,t,n:e.rows[i].n})};
  const real=l.filter(x=>x.r&&!x.r.top&&!x.r.bonus),win=!e.rows.some(r=>/^Won /.test(r.x||''))&&e.rows.filter(r=>r.s===e.rows[0].s).length===1&&e.rows[0].s>0,of=nm=>e.rows.findIndex(r=>r.n===nm);
  // Behind for a while: the most places made up between a round and the end
  if(real.length>1){
    const place=(s,i)=>1+s.filter(x=>x>s[i]).length,last=l[l.length-1].sum;let top=null;
    e.rows.forEach((_,i)=>real.slice(0,-1).forEach(x=>{const up=place(x.sum,i)-place(last,i);if(up>(top?.up||1))top={i,up,x}}));
    if(top){const p=place(top.x.sum,top.i);give(top.i,'back','Comeback of the night',`${p===n?'Last':ORD[p]||`${p}th`} after ${top.x.r.n}, ${(ORD[place(last,top.i)]||'').toLowerCase()||place(last,top.i)+'th'} at the end.`)}
  }
  if(win&&real.length>2&&l.every(x=>x.r?.top||x.lead.length===1&&x.lead[0]===0))give(0,'lead','In front all the way','Led after every single round.');
  if(win&&n>2&&e.rows[0].s-e.rows[1].s<=Math.max(1,e.rows[0].s*.06)&&e.rows[1].s>0)give(1,'near','So near',`${points(e.rows[0].s-e.rows[1].s)} from winning.`);
  if(e.quick)give(of(e.quick.n),'quick','Quickest off the mark',`${(e.quick.ms/1000).toFixed(1)} seconds${e.quick.q?` for “${e.quick.q}”`:' for one right answer'}.`);
  const own={};for(const o of together(e)?.only||[])(own[o.n]||=[]).push(o.q);
  for(const [nm,q] of Object.entries(own).sort((a,b)=>b[1].length-a[1].length).slice(0,2))give(of(nm),'only','Nobody else knew',q.length>1?`The only ones to get ${q.length} of the questions.`:`The only ones to get “${q[0]}”.`);
  for(const x of real)if(x.r.of>=3)for(const i of x.best)if(x.p[i]===x.r.of)give(i,'full','Full marks',`Everything right in ${x.r.n}.`);
  const fin=real[real.length-1];if(real.length>2&&fin.best.length===1&&fin.best[0])give(fin.best[0],'late','Strong finish',`The most points in the last round.`);
  for(const nm of e.every||[])give(of(nm),'every','Never stuck for an answer','Answered every question, right or wrong.');
  if(n<=8)e.rows.forEach((r,i)=>{
    if(has.has(i)||!i&&win)return;const best=real.map(x=>({x,k:x.p[i]/(x.r.of||Math.max(...x.p,1))})).filter(b=>b.k>0).sort((a,b)=>b.k-a.k)[0];
    if(best)give(i,'round','Best subject',`${best.x.r.n}: ${best.x.r.of?`${num(best.x.p[i])} out of ${num(best.x.r.of)}`:points(best.x.p[i])}.`);else give(i,'here','Good company','The scores don’t measure everything.');
  });
  return out.sort((a,b)=>a.i-b.i).slice(0,8);
}
const ORD=['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth'];
QZ.story={steps,tell,picks,together,awards,listed,points,name};
}
