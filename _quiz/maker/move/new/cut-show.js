(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='feb3e14a8e'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('feb3e14a8e'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The opening and the winner, on the sheet, in place of the curtain (show.js): the same words at the same times by the same clock. A television has the curtain
{
const I=window.quizIntro,start=I.start,stop=I.stop,above=I.above,HUES=['sun','azure','coral','mint','violet','rose'],{PRE,END,SHORT,lead}=QZ.opening,WIN=9.6,FIN=20.8;
let run=null;
const fit=(t,n=44)=>{t=[...String(t??'').replace(/[‐‑]/g,'-')].filter(c=>QZ.pieces.can(c)).join('').trim();return t.length>n?t.slice(0,n-1).trim()+'…':t},all=l=>l.length<3?l.join(' and '):`${l.slice(0,-1).join(', ')} and ${l.at(-1)}`;
const end=()=>{if(!run)return;clearTimeout(run.t);run.dead=true;run.S.end();run.el.remove();run=null};
I.stop=()=>{end();stop()};
I.above=(n,people)=>{if(!run)return above(n,people);const k=n+innerWidth+'x'+innerHeight;if(run.foot===k)return;run.foot=k;run.el.style.bottom=n+'px'};
I.start=(cfg,from,win)=>{
  if(QZ.pieces.plain()||document.body.classList.contains('tv')||/[?&]preview=/.test(location.search))return start(cfg,from,win);
  I.stop();const el=document.createElement('div');el.id='show';el.className='sheet_show';document.body.append(el);const S=QZ.pieces(el,{loose:true}),D=QZ.steps.draw,me=run={el,S,t:0,dead:false};S.M={shut:true};
  const tell=document.createElement('p');tell.className='s-sr';tell.setAttribute('role','status');el.append(tell);
  const tall=()=>S.H>S.W*1.05,cut=(l,said='',p=4)=>{const h=QZ.steps.rows(l.length,tall());S.scene(l.map((o,i)=>({size:1,...o,home:o.home||h[i]})),p,!S.cells.length);if(said)tell.textContent=said};
  S.sized=()=>{const l=S.cells.filter(c=>!c.gone&&!c.fixed),h=QZ.steps.rows(l.length,tall());l.forEach((c,i)=>{c.home=h[i]})};
  const cues=[];
  if(win){
    const [first,second,third]=win.map(l=>l.map(n=>fit(n,30))),draw_=first.length>1,brief=cfg.brief;if(brief)from+=WIN-1.4;
    const p2=()=>second?.length?[{key:'2',c:'azure',t:[D.disc(S,'2','azure'),...second],size:.62,home:tall()?[.26,.9]:[.86,.28],fixed:1}]:[],p3=()=>third?.length?[{key:'3',c:'coral',t:[D.disc(S,'3','coral'),...third],size:.42,home:tall()?[.8,.93]:[.88,.82],fixed:1}]:[],who=draw_?'It’s a draw':'The winner is',wait=()=>({key:'w',c:'ink',t:who,home:tall()?[.5,.35]:[.35,.5],size:2.2,fixed:1});
    if(!brief){cues.push([0,()=>cut([{key:'w',c:'ink',t:'The scores are in',home:tall()?[.5,.35]:[.35,.5],size:2.2,fixed:1}],'The scores are in')]);
      if(third)cues.push([2.4,()=>{QZ.fx?.('pop');cut([{...wait(),t:'The scores are in'},...p3()],`In third place, ${all(third)}`)}]);if(second)cues.push([4.8,()=>{QZ.fx?.('pop');cut([{...wait(),t:'The scores are in'},...p2(),...p3()],`In second place, ${all(second)}`)}])}
    cues.push([brief?WIN-1.4:7.2,()=>{QZ.fx?.('drum');cut([wait(),...(brief?[]:[...p2(),...p3()])],who)}]);
    cues.push([WIN,()=>{
      const others=brief?brief.map(String).filter(n=>!win[0].includes(n)).slice(0,6).map((n,i)=>({key:'p'+i,c:HUES[1+i%5],t:fit(n,20)||'…',size:.34,home:tall()?[(i%3+.5)/3,.86+(i/3|0)*.1]:[.9,(i+.5)/6],fixed:1})):[...p2(),...p3()];
      QZ.fx?.('song');QZ.tick?.(18);cut([{key:'one',c:'sun',t:[D.crown,...(draw_?first:S.ways(first[0]).at(S.W<600&&first[0].includes(' ')?1:0)?.l||first)],size:3.4,home:tall()?[.5,.38]:[.4,.5],fixed:1},...others],`${all(first)} ${draw_?'have':'has'} won`,3.4);
      const m=document.createElement('i');m.className='champ';m.hidden=true;el.append(m)}]);
  }else{
    const short=!!cfg.short,talk=lead(cfg),opens=short?PRE+SHORT:PRE,O=short?SHORT:0;from=Math.min(END+1,from+(short?opens:PRE-talk.q));
    const R=(cfg.rounds||[]).slice(0,24).map(r=>fit(r.n,30)).filter(Boolean),who=(cfg.names||[]).map(n=>fit(n,24)).filter(Boolean).slice(0,12),title=fit(cfg.title,60)||'Quiz',name=[fit(cfg.top,30),fit(cfg.word||'',14),fit(cfg.year||'',14)].filter(Boolean);
    let t=PRE-talk.q+1;talk.w.forEach((l,i)=>{const at=t;cues.push([at,()=>cut([{key:'q'+i,c:i%2?'violet':'ink',t:fit(l.t,110),size:1}],l.t)]);t+=l.d});
    const n=(cfg.rounds||[]).length,facts=[[n,n===1?'round':'rounds'],[+cfg.questions||0,'questions'],[fit(cfg.n,8),fit(cfg.what,20)]].filter(f=>f[0]&&f[0]!=='0'&&f[1]);
    cues.push([PRE+O,()=>cut([{key:'t',c:'sun',t:title,size:1}],title)]);
    if(who.length)cues.push([PRE+O+2,()=>cut([{key:'t',c:'sun',t:title,size:who.length>5?2.4:1.8},...who.map((n,i)=>({key:'n'+i,c:HUES[1+i%5],t:n}))],all(who))]);
    if(!short&&R.length)cues.push([PRE+6.4,()=>{QZ.fx?.('swap');cut(R.map((n,i)=>({key:'r'+i,c:HUES[(i*5+(i/6|0))%6],t:n})),all(R))}]);
    if(!short&&facts.length)cues.push([PRE+14.4,()=>{QZ.fx?.('swap');cut(facts.map((f,i)=>({key:'f'+i,c:HUES[(i*2+1)%6],t:[String(f[0]),f[1]]})),facts.map(f=>f.join(' ')).join(', '))}]);
    cues.push([PRE+FIN,()=>{QZ.fx?.('song');cut([{key:'t',c:'sun',t:name.length?name:title,size:1}],name.join(' ')||title,3.4)}]);if(cfg.end)cues.push([PRE+27.2,()=>cut([{key:'t',c:'sun',t:name.length?name:title,size:2},{key:'e',c:'coral',t:fit(cfg.end,60),size:1}],cfg.end)]);
  }
  cues.sort((a,b)=>a[0]-b[0]);const t0=performance.now()-from*1000,now=()=>(performance.now()-t0)/1000;let i=0;for(let k=0;k<cues.length;k++)if(cues[k][0]<=from)i=k;
  const step=()=>{if(me.dead)return;while(i<cues.length&&cues[i][0]<=now())cues[i++][1]();if(i<cues.length)me.t=setTimeout(step,Math.max(16,(cues[i][0]-now())*1000))};step();
};
}
