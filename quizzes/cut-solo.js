(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='d19d6c9e85'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('d19d6c9e85'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The first page for playing on your own, on the sheet: the day's quiz, a subject, the ones for children, and what was left half done. Then how many questions, how hard and how long.
// It lies over the page that alone.js draws, and is there only while that page is
{
const begin=()=>{
  const X=QZ.aloneSheet,BOX=X.BOX,HUES=QZ.steps.hues,D=QZ.steps.draw;if(document.body.classList.contains('tv')||!BOX||QZ.pieces.plain())return;
  const host=document.createElement('nav'),x=document.createElement('button');host.id='cut';host.setAttribute('aria-label','Play');host.className='gone_';x.id='cutx';x.type='button';x.hidden=true;x.setAttribute('aria-label','Back');x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';document.body.append(host,x);
  const y=document.createElement('button');y.id='cuta';y.type='button';y.hidden=true;y.textContent='Aa';document.body.append(y);let on=false,at_='';const size=()=>{const b=BOX.querySelector('[data-letters]');y.hidden=!b||!on||!!at_;if(b){y.setAttribute('aria-label',b.textContent);y.setAttribute('aria-pressed',b.getAttribute('aria-pressed'))}};y.onclick=()=>{BOX.querySelector('[data-letters]')?.click();size()};
  const first=()=>BOX.querySelector('.a-home .a-more'),q=s=>BOX.querySelector(s),of=(l,v)=>Math.max(0,l.findIndex(y=>String(y[0]??y)===String(v)));
  const levels={
    ''(){
      const t=X.today(),l=[{key:'today',c:'sun',t:['Today',D.disc(T.S,t.done?t.got:String(t.day),'sun')],name:t.done?`Today’s quiz: you got ${t.got} out of 10. See it again`:'Play today’s quiz',act(){X.go('play=today')},size:t.done?.9:1.5}];
      BOX.querySelectorAll('.a-rows li').forEach((li,i)=>{const b=li.querySelector('button');l.push({key:'r'+i,c:'white',t:li.querySelector('b').textContent,name:`${li.querySelector('b').textContent}. ${b.textContent}`,act(){b.click()},size:.8})});
      l.push({key:'subjects',c:'violet',t:['Subjects',D.three],name:'Pick a subject',to:'subjects'},{key:'free',c:'coral',t:'Surprise me',name:'Surprise me: a bit of everything',to:'set/free',size:.9});
      if(t.league)l.push({key:'fam',c:'azure',t:'Together',name:'The same ten every day, with someone else',to:'page'});
      for(const [k,w,c] of [['kids','Under 8','rose'],['kids8','8 to 12','mint']])if(q(`[data-go="play=${k}"]`))l.push({key:k,c,t:w,name:`A quiz for ${w.toLowerCase()}`,act(){X.go('play='+k)},size:.7});
      if(q('[data-earlier]'))l.push({key:'old',c:'ink',t:'Earlier days',name:'Earlier days',turn(){q('[data-earlier]').click()},size:.6});return l;
    },
    subjects:()=>X.SUBJECTS.filter(s=>X.sizes(s.id).length&&!/^kids/.test(s.id)).map((s,i)=>({key:s.id,c:HUES[(i*5+(i/6|0))%6],t:QZ.steps.brief(s.name),name:s.name,to:'set/'+s.id})),
    // The name of what was chosen, and how many, how hard and how long, each of which goes on to its next choice when it is pressed
    set(id){
      const o=X.opts(),n=X.sizes(id),tall=T.S.H>T.S.W*1.05,s=X.SUBJECTS.find(s=>s.id===id);if(!n.includes(o.n))o.n=n.at(-1)||5;const word=X.LEVELS.find(l=>l[0]===o.level)[1].replace('A mixture','Mixed'),pick=(k,c,w,i,set)=>QZ.steps.pick(T.S,k,c,w,i,set),N=QZ.steps.pick(T.S,'n','sun',n.map(String),of(n,o.n),i=>X.set({n:n[i]}),{across:tall,under:tall?'questions':''}),L=pick('lv','rose',X.LEVELS.map(l=>l[1].replace('A mixture','Mixed')),of(X.LEVELS,o.level),i=>X.set({level:X.LEVELS[i][0]})),C=pick('secs','azure',X.CLOCK.map(l=>+l[0]?`${l[0]} seconds`:'No clock'),of(X.CLOCK,o.secs),i=>X.set({secs:X.CLOCK[i][0]}));
      return[{key:'go',c:'mint',t:[s?.name||'Surprise me',D.go],name:'Start',act(){X.start({what:s?s.id:'free',n:o.n,level:o.level,secs:o.secs})},size:2.4,home:tall?[.5,.2]:[.3,.45]},
        {key:'n',c:'sun',t:tall?[N.t]:[N.t,'questions'],name:`${o.n} questions. Change it`,pick:N,home:tall?[.3,.55]:[.72,.2],size:tall?1:1.15},
        {key:'lv',c:'rose',t:[L.t],name:`${word}. Change it`,pick:L,home:tall?[.7,.73]:[.88,.55],size:tall?1:1.15},
        {key:'secs',c:'azure',t:[C.t],name:o.secs?`${o.secs} seconds. Change it`:'No countdown. Change it',pick:C,home:tall?[.3,.9]:[.66,.85],size:tall?1:1.15}];
    }
  };
  const root=['subjects'].includes(X.at())?X.at():'',page=Object.assign(()=>scrollTo(0,0),{page:true});
  const T=QZ.steps({host,x,levels,root,enter:{page},ground:root?'violet':'sun',home(){location.href='./'},on(l){document.body.classList.toggle('league_',l==='page');at_=l||'';size()}});
  const see=()=>{const f=!!first();if(f===on){if(f)T.again();return}on=f;f?T.step(history.state?.cut||root):(document.body.classList.remove('league_'),T.off());size()};
  new MutationObserver(see).observe(BOX,{childList:true,subtree:true});see();
};
QZ.aloneSheet?begin():addEventListener('solosheet',begin,{once:true});
}
