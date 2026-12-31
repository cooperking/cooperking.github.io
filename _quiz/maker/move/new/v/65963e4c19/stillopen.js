(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='65963e4c19'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('65963e4c19'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The controls' page of rounds that can still be answered: who has what left, keeping a round open or opening it again, asking a question again, and Last chance
window.QuizStill=o=>{
  const {$,esc,QZ}=o,cap=t=>t[0].toUpperCase()+t.slice(1),page=$('openp'),list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]||'';
  let timer=0;
  // Why a round can't be answered later
  const WHY={out:()=>'Each answer is given at once in this round, to see who is out.',now:()=>'Each answer is given straight after its question in this round.',buzz:()=>'Buzzers are answered out loud, there and then.',secret:()=>'One team acts while the others guess, so it can’t be answered later.',show:()=>'Everyone’s answers go on the screen straight after the question.'};
  // hard: nothing in it can be answered later, as its answers come out while it is played
  const hard=r=>{const w=QZ.whyShut(r);return w&&w.k!=='secs'?(WHY[w.k]||WHY.now)():''};
  // Each round that has been asked, with where it stands
  function rounds(){
    const S=o.S(),open=o.opened();
    // A bonus question is open from when it is asked until its answer
    const bonus=o.R().flatMap((r,i)=>{const id='b-'+r.id,c=o.at('bonus',i);if(!r.bonus||!S.reach[id]||c<0||S.p<c)return[];const x={id,name:`Bonus question ${o.no(i)}`,q:[r.bonus],hid:r.hid},given=!!S.shut[id]||S.p>=o.at('reveal',i);return[{r:x,i,n:1,on:S.p===c,given,open:open.some(e=>e.id===id),hard:hard({q:x.q}),left:given?null:o.blanks(id,1)}]});
    return[...o.R().map((r,i)=>{const n=S.reach[r.id]||0,a=o.at('round',i),on=S.p===a;if(!n||a<0||S.p<a)return null;const given=!!S.shut[r.id]||o.given(i)<=S.p&&!on||S.fin[r.id]?.given,isOpen=open.some(e=>e.id===r.id&&(e.only===undefined));return{r,i,n,on,given,open:isOpen,hard:hard(r),left:given?null:o.blanks(r.id,n)}}).filter(Boolean),...bonus];
  }
  const may=r=>!o.trialOnly()&&(o.boss()||o.mine()||!r.hid);
  function says(x){
    if(!x.left)return'';const l=x.left.filter(t=>t.n>0);if(!x.left.length)return'';if(!l.length)return'Everyone has finished';
    return l.length>4?`${l.length} ${o.TMS} still have some to finish`:`${list(l.map(t=>`${esc(t.name)} ${t.n}`))} to finish`;
  }
  // The short version, beside what players see
  function section(){
    if(!o.phones())return'';const l=rounds().filter(x=>!x.given&&may(x.r)),open=l.filter(x=>x.open&&!x.on),keep=l.find(x=>x.on&&!x.open&&!x.hard&&x.n>1);if(!open.length&&!keep)return'';
    return`<section><h2>Still open</h2>${open.map(x=>`<p class="so"><b>${esc(x.r.name&&x.r.id[1]==='-'?x.r.name:o.name(x.r))}</b><span>${says(x)}</span></p>`).join('')}${keep?`<p class="so"><b>${esc(o.name(keep.r))}</b><span>Each question closes when you go on</span></p>`:''}<div class="acts">${keep?`<button data-keep-open="${keep.r.id}">Keep it open</button>`:''}<button data-openp>See and change</button></div></section>`;
  }
  const chips=x=>x.left?.length?`<ul class="so-t">${x.left.map(t=>`<li class="${t.n?'':'in'}">${t.n?'':'<i aria-hidden="true">✓</i>'}${esc(t.name)} ${t.n?`<small>${t.n} blank</small>`:'<span class="sr">finished</span>'}</li>`).join('')}</ul>`:'';
  const quote=(q,r)=>{const t=q.t||r.ask||(q.m?({pic:'A picture',sound:'A sound'})[q.m.k]||'A clip':'Question');return t.length>70?t.slice(0,69)+'…':t};
  function asks(x){
    if(x.r.hid||!o.mine()||o.busy())return'';const l=x.r.q.slice(0,x.n).map((q,i)=>[q,i]).filter(([q])=>!o.kindOf(q).secret);if(!l.length)return'';
    return`<details data-so="${x.r.id}" ${kept.has(x.r.id)?'open':''}><summary>Ask a question again</summary><div class="so-q">${l.map(([q,i])=>{const n=x.left?o.blank(x.r.id,i):0;return`<button data-again="${x.r.id}/${i}"><b>${i+1}</b><span>${esc(quote(q,x.r))}${n?`<small>${n} blank</small>`:''}</span></button>`}).join('')}</div></details>`;
  }
  const kept=new Set();
  function draw(){
    if(page.hidden)return;const l=rounds(),now=l.filter(x=>!x.given),past=l.filter(x=>x.given&&!x.r.hid),last=o.atEnd()?o.lastIds(true):[],phones=o.phones(),at=page.scrollTop;
    const h=`<header><h1>Still open</h1><button data-shut-page class="solid">Close</button></header>
<p>${phones?`${cap(o.TMS)} can come back to every question in a round that’s open, until you give its answers.`:'Players can look back at the questions of a round that’s open.'}</p>
${last.length&&o.mine()&&!o.busy()?`<div class="so-last"><p><b>Last chance</b> Shows everyone what’s still open, before you give the answers.</p><button data-last class="solid">Show Last chance</button></div>`:''}
${now.length?now.map(x=>`<section><h2>${esc(x.r.name&&x.r.id[1]==='-'?x.r.name:o.name(x.r))}</h2><p class="so-s ${x.open?'yes':''}">${x.open?QZ.closes(x.r)==='end'?'Open to the end of the quiz':'Open until its answers are given':x.hard?`Closed. ${x.hard}`:x.on?'Each question closes when you go on':'Closed'}</p>${phones?chips(x):''}
${may(x.r)&&!x.hard?`<div class="acts">${x.open?`<button data-close="${x.r.id}">Close it now</button>`:`<button data-keep-open="${x.r.id}" class="solid">${x.on?'Keep it open':'Open it again'}</button>`}</div>`:''}${asks(x)}</section>`).join(''):'<p>Nothing yet. Rounds appear here once they’ve been asked.</p>'}
${past.some(x=>asks(x))?`<h2 class="so-h">Answers given</h2>${past.map(x=>`<section><h2>${esc(x.r.name&&x.r.id[1]==='-'?x.r.name:o.name(x.r))}</h2>${asks(x)}</section>`).join('')}`:''}`;
    if(page.h===h)return;const f=page.contains(document.activeElement)&&document.activeElement.closest('[data-keep-open],[data-close],[data-shut-page]');page.h=h;page.innerHTML=h;page.scrollTop=at;if(f)(page.querySelector(`[data-close="${f.dataset.keepOpen||''}"],[data-keep-open="${f.dataset.close||''}"]`)||page.querySelector('[data-shut-page]')).focus();
  }
  // The service counts for the rounds this page can't see
  function open(){page.hidden=false;page.h='';draw();page.querySelector('[data-shut-page]').focus();o.count();clearInterval(timer);timer=setInterval(()=>page.hidden?clearInterval(timer):o.count(),4000)}
  const shut=()=>{page.hidden=true;page.h='';page.innerHTML='';clearInterval(timer)};
  function press(e){
    const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
    if(d.openp!==undefined)open();else if(d.shutPage!==undefined)shut();else if(d.keepOpen)o.keep(d.keepOpen,1);else if(d.close)o.keep(d.close,0);
    else if(d.again){shut();const[r,i]=d.again.split('/');o.again(r,+i)}else if(d.last!==undefined){shut();o.last(true)}else return false;return true;
  }
  page.addEventListener('click',press);page.addEventListener('toggle',e=>{const k=e.target.dataset?.so;if(k)kept[e.target.open?'add':'delete'](k)},true);$('still').addEventListener('click',press);
  return{section,draw,open,shut,rounds,says};
};
