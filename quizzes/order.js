// The running order of a quiz, made from its rounds and settings
{
const {each,media}=QZ;
// t type, r round, part: group of rounds answered together
function plan(z){
  const R=z.rounds,n=R.length,P=[{t:'hold',part:0,id:'hold'}],size=z.after>0?z.after:Math.max(1,n),groups=[];
  if(z.intro?.on)P.push({t:'intro',part:0,id:'intro'});
  for(let k=0;k<n;k+=size)groups.push(Array.from({length:Math.min(size,n-k)},(_,i)=>k+i));
  const iv=z.interval?.on&&n?z.interval:null;let at=iv?(iv.after>0?Math.min(iv.after,n):groups.length>1?groups[Math.ceil(groups.length/2)-1].at(-1)+1:Math.max(1,Math.floor(n/2))):0;
  if(groups.length===1&&at>=n)at=Math.max(1,n-1);
  const rest=part=>{P.push({t:'interval',part,id:'interval'});at=0};
  groups.forEach((g,gi)=>{
    const part=gi+1,end=gi===groups.length-1;
    for(const r of g){
      if(R[r].q.length)P.push({t:'round',r,part,id:'r'+R[r].id});
      if(R[r].bonus)P.push({t:'bonus',r,part,id:'b'+R[r].id});
      if(at===r+1&&r!==g.at(-1))rest(part);
    }
    const answers=r=>{if(!R[r].late&&R[r].q.length)P.push({t:'answers',r,part,id:'a'+R[r].id})},reveal=r=>{if(R[r].bonus)P.push({t:'reveal',r,part,id:'v'+R[r].id})};
    // Each quizmaster gives all their answers in one go
    if(new Set(g.map(r=>R[r].was||R[r].by||'main')).size>1)for(const r of g){answers(r);reveal(r)}
    else{g.forEach(answers);g.forEach(reveal)}
    if(end)R.forEach((x,r)=>{if(x.late&&x.q.length)P.push({t:'answers',r,part,id:'a'+x.id})});
    P.push({t:'scores',part,last:end,id:'s'+gi});
    if(end){if(z.win?.on)P.push({t:'win',part,id:'win'});P.push({t:'board',part,id:'board'})}
    else if(at&&at===g.at(-1)+1)rest(part);
  });
  return P;
}
// Screens inside one item of the running order
function steps(z,g){
  const r=z.rounds[g.r],qs=r&&r.q.map((_,i)=>({k:'q',i}));
  if(g.t==='round'){
    const eg=r.eg.map((_,i)=>({k:'eg',i}));
    return each(r)?[{k:'title'},...eg,...qs,{k:'all'}]:r.late?[{k:'title'},...eg,{k:'all'}]:[{k:'title'},...eg];
  }
  if(g.t==='answers')return each(r)?[{k:'title'},...qs]:[{k:'title'},{k:'list'}];
  return[{k:g.t}];
}
const partName=(z,P,n)=>{
  if(!n)return'Before we start';
  const r=[...new Set(P.filter(g=>g.part===n&&(g.t==='round'||g.t==='bonus')).map(g=>g.r+1))];
  return r.length===1?`Round ${r[0]}`:r.length===2?`Rounds ${r[0]} and ${r[1]}`:`Rounds ${r[0]} to ${r.at(-1)}`;
};
const name=(z,g)=>{const r=z.rounds[g.r],n=r?.name||(r?`Round ${g.r+1}`:'');return({hold:()=>'Holding page',intro:()=>'Opening show',win:()=>'Winners’ show',board:()=>'Final leaderboard',interval:()=>z.interval.title||'Interval',round:()=>`${g.r+1}. ${n}`,bonus:()=>`Bonus question ${g.r+1}`,answers:()=>`Answers: ${n}`,reveal:()=>`Answer: bonus question ${g.r+1}`,scores:()=>g.last?'Final scores':'Scores'})[g.t]()};
// Whose turn it is: the quizmaster of the round, or the main quizmaster for everything else
const who=(z,g)=>g.r===undefined?'main':z.rounds[g.r]?.by||'main';
QZ.order={who,plan,steps,partName,name};
}
