// The running order of a quiz, made from its rounds and settings, or from the order its maker arranged
{
const {each,media}=QZ;
const kindOf=q=>QZ.kindOf?.(q)||{};
// Rounds whose answers are given straight after each question: by their rules, or because the answer comes out as it is played, or the votes have just been cast
const parts=q=>{try{return QZ.phases?.(q)||[]}catch{return[]}};
const straight=r=>!!(r?.rules?.now||r?.rules?.out||(r?.q||[]).some(q=>q.y&&(kindOf(q).buzz||kindOf(q).secret||parts(q).length>1)));
// Rounds where only the question on the screen can be answered
const tight=r=>{const u=r?.rules||{};return straight(r)||!!(u.secs||u.speed||u.stake)||!!QZ.alone?.(r)};
const solo=r=>each(r)||tight(r);
// The running order written out: what a quiz without one of its own has
function list(z){
  if(Array.isArray(z.order))return z.order;
  const R=z.rounds,n=R.length,L=[],size=z.after>0?z.after:Math.max(1,n),groups=[],ids=l=>l.map(r=>R[r].id);
  if(z.intro?.on)L.push({k:'intro'});
  for(let k=0;k<n;k+=size)groups.push(Array.from({length:Math.min(size,n-k)},(_,i)=>k+i));
  const iv=z.interval?.on&&n?z.interval:null;let at=iv?(iv.after>0?Math.min(iv.after,n):groups.length>1?groups[Math.ceil(groups.length/2)-1].at(-1)+1:Math.max(1,Math.floor(n/2))):0;
  if(groups.length===1&&at>=n)at=Math.max(1,n-1);
  const rest=()=>{L.push({k:'interval',id:'interval',title:iv.title,mins:iv.mins,lines:iv.lines,pic:iv.pic});at=0},late=r=>R[r].late&&!straight(R[r]);
  groups.forEach((g,gi)=>{
    const end=gi===groups.length-1;
    for(const r of g){L.push({k:'round',id:R[r].id});if(at===r+1&&r!==g.at(-1))rest()}
    // Each quizmaster gives all their answers in one go. A late round has only its bonus question here
    const l=g.filter(r=>late(r)||straight(R[r])?R[r].bonus:R[r].q.length||R[r].bonus);
    if(new Set(g.map(r=>R[r].was||R[r].by||'main')).size>1)for(const r of l)L.push({k:'answers',ids:ids([r])});
    else if(l.length)L.push({k:'answers',ids:ids(l)});
    if(end){const l=R.map((_,r)=>r).filter(r=>late(r)&&R[r].q.length);if(l.length)L.push({k:'answers',ids:ids(l)})}
    L.push({k:'scores'});
    if(end){if(z.win?.on)L.push({k:'win'})}else if(at&&at===g.at(-1)+1)rest();
  });
  return L;
}
// The order to follow: rounds that aren't in the list go in before the last scores, and anything that has gone is left out
function whole(z){
  const R=z.rounds,l=list(z),known=new Set(R.map(r=>r.id)),seen=new Set(),out=[];
  for(const e of l){
    if(!e||typeof e!=='object')continue;
    if(e.k==='round'){if(!known.has(e.id)||seen.has(e.id))continue;seen.add(e.id)}
    out.push(e);
  }
  const left=R.filter(r=>!seen.has(r.id)).map(r=>({k:'round',id:r.id}));
  if(left.length){let p=out.map(e=>e.k).lastIndexOf('scores');if(p<0)p=out.findIndex(e=>e.k==='win');if(p<0)p=out.length;out.splice(p,0,...left)}
  return out;
}
// t type, r round, part: group of rounds answered together. x: what an interval or a note says, for a quiz with an order of its own
function plan(z){
  const R=z.rounds,own=Array.isArray(z.order),L=whole(z),no=new Map(R.map((r,i)=>[r.id,i])),P=[{t:'hold',part:0,id:'hold'}],used=new Set(['hold','board']);
  const start=new Map(),first=new Map(),last=new Map();
  L.forEach((e,i)=>{if(e.k==='round')start.set(e.id,i)});
  // Answers can only be given after the round. A round named twice has its bonus answer the first time and its own answers the last
  L.forEach((e,i)=>{if(e.k==='answers')for(const id of new Set(e.ids||[]))if(start.has(id)&&start.get(id)<i){if(!first.has(id))first.set(id,i);last.set(id,i)}});
  let part=0,open=false,scores=0,tail=L.map(e=>e.k).lastIndexOf('scores');if(L.slice(tail+1).some(e=>e.k==='round'||e.k==='answers'))tail=-1;
  const add=g=>{if(!used.has(g.id)){used.add(g.id);P.push(g)}},free=id=>{let n=id,k=2;while(used.has(n))n=id+'-'+k++;return n};
  const answers=r=>{if(R[r].q.length&&!straight(R[r]))add({t:'answers',r,part,id:'a'+R[r].id})},reveal=r=>{if(R[r].bonus)add({t:'reveal',r,part,id:'v'+R[r].id})};
  L.forEach((e,i)=>{
    if(e.k==='round'){
      const r=no.get(e.id);if(!open){part++;open=true}
      if(R[r].q.length)add({t:'round',r,part,id:'r'+e.id});if(R[r].bonus)add({t:'bonus',r,part,id:'b'+e.id});
      if(!last.has(e.id)){answers(r);reveal(r)}
    }else if(e.k==='answers'){
      const l=[...new Set(e.ids||[])].filter(id=>last.has(id)).map(id=>no.get(id));
      for(const r of l)if(last.get(R[r].id)===i)answers(r);for(const r of l)if(first.get(R[r].id)===i)reveal(r);
    }else if(e.k==='scores'){add({t:'scores',part,last:i===tail,id:'s'+scores++});open=false}
    else if(e.k==='interval')add({t:'interval',part,id:e.id==='interval'?'interval':free('i'+(e.id||'')),...(own?{x:e}:{})});
    else if(e.k==='note')add({t:'note',part,id:free('n'+(e.id||'')),x:e});
    else if(e.k==='intro')add({t:'intro',part,id:'intro'});
    else if(e.k==='win')add({t:'win',part,id:'win'});
  });
  if(R.length){const w=P.findIndex(g=>g.t==='win'),b={t:'board',part,id:'board'};w>=0&&!P.slice(w).some(g=>g.r!==undefined)?P.splice(w+1,0,b):P.push(b)}
  return P;
}
// Screens inside one item of the running order. stake: teams choose what a question is worth. ready: the name of the round, before anything can be answered
function steps(z,g){
  const r=z.rounds[g.r],qs=r&&r.q.map((_,i)=>({k:'q',i}));
  if(g.t==='round'){
    const eg=r.eg.map((_,i)=>({k:'eg',i}));
    if(solo(r))return[{k:'title'},...eg,...(r.rules?.stake?qs.flatMap(q=>[{k:'stake',i:q.i},q]):qs),...(tight(r)?[]:[{k:'all'}])];
    return r.late?[{k:'title'},...eg,{k:'all'}]:[...(z.joker?[{k:'ready'}]:[]),{k:'title'},...eg];
  }
  if(g.t==='answers')return solo(r)?[{k:'title'},...qs]:[{k:'title'},{k:'list'}];
  return[{k:g.t}];
}
// The number each round goes by: its place in the running order
function numbers(z){
  if(!Array.isArray(z.order))return z.rounds.map((_,i)=>i+1);
  const l=whole(z).filter(e=>e.k==='round').map(e=>e.id);return z.rounds.map(r=>l.indexOf(r.id)+1);
}
const number=(z,r)=>Array.isArray(z.order)?numbers(z)[r]:r+1;
const partName=(z,P,n)=>{
  if(!n)return'Before we start';
  const no=numbers(z),r=[...new Set(P.filter(g=>g.part===n&&(g.t==='round'||g.t==='bonus')).map(g=>no[g.r]))];
  return !r.length?'':r.length===1?`Round ${r[0]}`:r.length===2?`Rounds ${r[0]} and ${r[1]}`:!Array.isArray(z.order)||r.at(-1)-r[0]===r.length-1?`Rounds ${r[0]} to ${r.at(-1)}`:`Rounds ${r.slice(0,-1).join(', ')} and ${r.at(-1)}`;
};
const name=(z,g)=>{const r=z.rounds[g.r],no=r?number(z,g.r):0,n=r?.name||(r?`Round ${no}`:'');return({hold:()=>'Holding page',intro:()=>'Opening show',win:()=>'Winners’ show',board:()=>'Final leaderboard',interval:()=>g.x?.title||z.interval?.title||'Interval',note:()=>g.x?.h||g.x?.p||'Message',round:()=>`${no}. ${n}`,bonus:()=>`Bonus question ${no}`,answers:()=>`Answers: ${n}`,reveal:()=>`Answer: bonus question ${no}`,scores:()=>g.last?'Final scores':'Scores'})[g.t]()};
// Whose turn it is: the quizmaster of the round, or the main quizmaster for everything else
const who=(z,g)=>g.r===undefined?'main':z.rounds[g.r]?.by||'main';
// Shares people out into n teams as evenly as it can, keeping each home spread over the teams. l: [{id, home, w how many people}]
function mix(l,n,luck=Math.random){
  const teams=Array.from({length:n},()=>[]),size=t=>t.reduce((a,p)=>a+(p.w||1),0),same=(t,p)=>p.home?t.filter(x=>x.home===p.home).length:0;
  const order=l.map(p=>[p,luck()]).sort((a,b)=>(b[0].w||1)-(a[0].w||1)||a[1]-b[1]).map(x=>x[0]);
  for(const p of order){let best=null,low=Infinity;for(const t of teams){const c=size(t)*10+same(t,p)*6+luck();if(c<low){low=c;best=t}}best.push(p)}
  // Swaps people of the same weight while that spreads the homes better
  const cost=(a,b)=>[a,b].reduce((s,t)=>s+t.reduce((x,p)=>x+same(t,p),0),0);
  for(let k=0;k<4;k++)for(const a of teams)for(const b of teams)if(a!==b)for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)if((a[i].w||1)===(b[j].w||1)){const was=cost(a,b);[a[i],b[j]]=[b[j],a[i]];if(cost(a,b)>=was)[a[i],b[j]]=[b[j],a[i]]}
  return teams;
}
QZ.order={who,list,plan,steps,partName,name,number,straight,tight,solo,mix};
}
