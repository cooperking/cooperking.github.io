(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The results page: who won, how everyone did, awards, what people said, how each round went with its questions and answers, what's next, and the group's earlier quizzes
// Its address is evenings.html#GROUP/EVENING. Without the second part it shows the latest
{
const {esc,API,theme,wear,story}=QZ,M=QZ.make,box=document.getElementById('ev'),[,ID,EV]=/^#([a-z0-9]{20})(?:\/([a-z0-9]{10}))?$/.exec(location.hash)||[];
// Inside the controls the page has their buttons round it, and its links open beside it
const FRAMED=self!==top,OUT=FRAMED?' target="_blank" rel="noopener"':'';
const say=(t,again)=>{box.innerHTML=`<p id="opening" role="status">${esc(t)}</p>${again?'<button type="button" class="solid" data-e="again">Try again</button>':'<p><a href="./">Go to griffquiz.com/new</a></p>'}`};
const day=ms=>new Date(ms).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',',''),short=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const maker=()=>{try{return!!localStorage.getItem('quiz-who')}catch{return false}},num=n=>Math.round(n*100)/100,{listed,points}=story;
// The keys on this device, for whoever ran one of these
const KEYS=(()=>{try{return Object.fromEntries((JSON.parse(localStorage.getItem('quiz-maker-mine'))||[]).filter(q=>!q.n).map(q=>[q.code,q.key]))}catch{return{}}})();
const winners=e=>{if(e.never)return[];const w=e.rows.filter(r=>r.x&&/^Won /.test(r.x)&&String(r.p)==='1');if(w.length)return w.map(r=>r.n);const l=e.rows.filter(r=>r.p!==''),m=Math.max(0,...l.map(r=>r.s));return m?l.filter(r=>r.s===m).map(r=>r.n):[]};
const runners=e=>[...new Set([e.me,...(e.rounds||[]).map(r=>r.by)].map(n=>String(n||'').trim()).filter(Boolean))];
const icon=d=>`<svg class="e-ic" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const L=QZ.lately,CUP=L.CUP.replace('l-cup','e-cup');
// The name this device played under in one of these quizzes, and in any of the others
const mine=e=>{if(FRAMED||!e)return'';let t=L.of(e.code)?.n;if(!t)try{t=JSON.parse(localStorage.getItem('quiz-team-'+e.code))?.n}catch{}return e.rows.find(r=>L.same(r.n,t))?.n||''},ours=()=>[...new Set((data?.evenings||[]).map(mine).filter(Boolean))],YOU=' <mark class="me">You</mark>';
// A rosette for each award, with its own sign in the middle
const SIGN={back:'<path d="M15 25l5-6 4 3 7-8M26 13h6v6"/>',lead:'<path d="M17 28V13l12 4-12 5"/>',near:'<circle cx="24" cy="20" r="8"/><circle cx="24" cy="20" r="2.500"/>',quick:'<path d="M26 11l-8 11h6l-2 8 8-12h-6z"/>',only:'<path d="M24 11a7 7 0 0 1 4 12.500V26h-8v-2.500A7 7 0 0 1 24 11zM21 29h6"/>',full:'<path d="M16 20l6 6 10-12"/>',late:'<path d="M16 26q8-1 14-12M24 13h7v7"/>',every:'<path d="M16 13h16v11h-8l-4 4v-4h-4z"/>',round:'<path d="M24 11l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L15 18l6-1z"/>',here:'<circle cx="24" cy="20" r="9"/><path d="M20 22q4 4 8 0M21 17v1M27 17v1"/>'};
const rosette=k=>icon(`<path d="M15 26l-4 19 8-4 5 5 5-5 8 4-4-19z" fill="var(--rib)"/><circle cx="24" cy="20" r="18" fill="var(--ros)"/><circle cx="24" cy="20" r="14" fill="#fff"/><g fill="none" stroke="#1c1420" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${SIGN[k]||SIGN.round}</g>`);
function item(x){
  let h='';if(x.pic)h=`<img loading="lazy" src="${API}/kept/${ID}/${esc(x.pic)}" alt="A photo from ${esc(x.n)}">`;
  else if(x.art){try{h=QZ.kindOf({y:'draw'}).seen({},x.art,{small:true})}catch{}if(!/<svg/.test(h))return''}
  else h=`<blockquote>${esc(x.v)}</blockquote>`;
  return `<figure>${h}<figcaption><b>${esc(x.n)}</b>${x.q?`${x.pic||x.art?': ':', answering: '}${esc(x.q)}`:''}</figcaption></figure>`;
}
// Whether a question's answer in words says how it is scored and not what it is
const loose=q=>{if(!q.y)return false;try{const k=QZ.kindOf(q);return['Everyone together','Up on your feet'].includes(k.group)&&!k.secret}catch{return false}};
const pips=q=>q.of?`<p class="q-got">${q.of<=12?`<span aria-hidden="true">${'<i class="on"></i>'.repeat(q.got)}${'<i></i>'.repeat(q.of-q.got)}</span>`:''}${q.got===q.of?q.of>1?'Everyone got it':'Got it':!q.got?'Nobody got it':q.only?`Only ${esc(q.only)} got it`:`${q.got} of ${q.of} got it`}${q.wrote?` ${esc(q.wrote)} wrote it`:''}</p>`:'';
const shot=(e,id)=>id?`<img class="q-pic" loading="lazy" src="${esc(QZ.src(e.code,{k:'pic',id}))}" alt="" onerror="this.remove()">`:'';
const question=(e,q)=>`<li>${shot(e,q.m)}<div><p class="q-t">${esc(q.t||({sound:'A sound to name',video:'A clip to name',film:'A film clip to name'})[q.k]||'A picture to name')}</p>${loose(q)||!q.a?'':`<p class="q-a">${esc(q.a)}</p>`}${q.n?`<p class="q-n">${esc(q.n)}</p>`:''}${e.never?'':pips(q)}</div>${shot(e,q.am)}</li>`;
// Every round in the order its answers were given: what it did to the scores, and inside it everyone's points and its questions
function rounds(e){
  const T=theme(e.look),me=mine(e),l=story.steps(e),many=runners(e).length>1;
  return (e.rounds||[]).map((r,k)=>{
    const x=l.findIndex(s=>s.r===r),c=T.pal[r.c%10]||T.pal[0],s=l[x],head=`<i class="e-badge" style="--c:${esc(c[0])};--t:${esc(c[1])}">${QZ.art(r.art)}</i><span><b>${r.bonus?'Bonus question: ':''}${esc(r.n)}</b>${many&&r.by?`<small>Run by ${esc(r.by)}</small>`:''}${s?`<em>${esc(story.tell(e,x,l))}</em>`:''}</span>`;
    const sum=s?`<table class="e-pts"><thead><tr><th scope="col">${e.people?'Player':'Team'}</th><th scope="col">Here</th><th scope="col">So far</th></tr></thead><tbody>${e.rows.map((w,i)=>`<tr class="${s.best.includes(i)?'best':''} ${L.same(w.n,me)?'you':''}"><th scope="row">${esc(w.n)}</th><td>${num(s.p[i])}</td><td>${num(s.sum[i])}</td></tr>`).join('')}</tbody></table>`:'';
    return !sum&&!r.q.length?`<div class="e-round">${head}</div>`:`<details class="e-round"><summary>${head}</summary>${sum}${r.q.length?`<ol class="e-qs">${r.q.map(q=>question(e,q)).join('')}</ol>`:''}</details>`;
  }).join('');
}
// The totals after each round, drawn to fit the width there is. The winner's line stands out, and every line ends in its name
function race(b,e){
  const l=story.steps(e).filter(x=>!x.r?.top),n=Math.min(e.rows.length,e.rows.length>8?6:8),W=Math.max(260,b.clientWidth),H=n>5?260:220;if(l.length<2||n<2){b.closest('.e-race').hidden=true;return}
  const lab=Math.min(150,W*.36),x0=12,x1=W-lab,y0=H-38,top=Math.max(...l.map(x=>Math.max(...x.sum)),1),low=Math.min(0,...l.map(x=>Math.min(...x.sum))),X=k=>x0+(x1-x0)*k/l.length,Y=v=>y0-(y0-16)*(v-low)/(top-low),w=winners(e),me=mine(e),T=theme(e.look);
  const ends=e.rows.slice(0,n).map((r,i)=>({i,r,y:Y(l[l.length-1].sum[i])})).sort((a,b)=>a.y-b.y||a.i-b.i);for(let k=1;k<ends.length;k++)ends[k].t=Math.max(ends[k].y,(ends[k-1].t??ends[k-1].y)+19);let over=Math.max(0,(ends[ends.length-1].t??ends[ends.length-1].y)-y0);for(let k=ends.length-1;k>=0&&over>0;k--){ends[k].t=(ends[k].t??ends[k].y)-over;if(k)over=Math.max(0,(ends[k-1].t??ends[k-1].y)+19-ends[k].t)}
  const most=Math.max(6,Math.floor((lab-18)/8.200)),cut=t=>t.length>most?t.slice(0,most-1).trim()+'…':t,line=i=>`M${X(0)} ${Y(0)}`+l.map((x,k)=>`L${X(k+1).toFixed(1)} ${Y(x.sum[i]).toFixed(1)}`).join('');
  b.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`The scores after each round. ${l.map((x,k)=>`After ${x.r?story.name(x.r):'the last points'}: ${e.rows.slice(0,n).map((r,i)=>`${r.n} ${num(x.sum[i])}`).join(', ')}`).join('. ')}`)}">
<path d="M${x0} ${Y(0)}H${x1}" class="r-base"/>${l.map((x,k)=>`<path d="M${X(k+1)} 14V${y0}" class="r-grid"/>`).join('')}
${ends.sort((a,b)=>w.includes(a.r.n)-w.includes(b.r.n)).map(({i,r,y,t})=>{const on=w.includes(r.n);return`<g class="${on?'on':''} ${L.same(r.n,me)?'me':''}"><path d="${line(i)}" class="r-line"/>${l.map((x,k)=>`<circle cx="${X(k+1).toFixed(1)}" cy="${Y(x.sum[i]).toFixed(1)}" r="${on?5:4}"><title>${esc(`${r.n}: ${num(x.sum[i])} after ${x.r?story.name(x.r):'the last points'}`)}</title></circle>`).join('')}<text x="${x1+12}" y="${((t??y)+5).toFixed(1)}">${esc(cut(r.n))}</text></g>`}).join('')}
${l.map((x,k)=>`<svg x="${X(k+1)-13}" y="${H-28}" width="26" height="26" viewBox="0 0 100 100">${x.r?`<rect width="100" height="100" rx="24" fill="${esc((T.pal[x.r.c%10]||T.pal[0])[0])}"/><g transform="translate(14 14) scale(.72)">${QZ.ART[x.r.art]||QZ.ART[14]}</g>`:'<circle cx="50" cy="50" r="30" fill="#fff"/><path d="M50 34v32M34 50h32" stroke="#1c1420" stroke-width="9"/>'}</svg>`).join('')}</svg>`;
}
const scores=(e,me=mine(e),w=winners(e))=>e.never?`<ul class="e-names">${e.rows.map(r=>`<li>${esc(r.n)}</li>`).join('')}</ul>`:(top=>`<ol class="e-rows">${e.rows.map(r=>`<li class="${w.includes(r.n)?'top':''} ${L.same(r.n,me)?'you':''}"><span>${esc(r.p)}</span><b>${esc(r.n)}${L.same(r.n,me)?YOU:''}${r.x?`<small>${esc(r.x)}</small>`:''}</b><i aria-hidden="true"><u style="width:${Math.max(1,Math.min(100,r.s/top*100))}%"></u></i><em>${num(r.s)}</em></li>`).join('')}</ol>`)(Math.max(1,...e.rows.map(r=>r.s)));
// Everything about one quiz but its heading. big: it is what the page is about
function evening(e,big){
  QZ.pass?.(e.code,e.files);
  const H=big?'h2':'h3',me=mine(e),a=story.awards(e).sort((a,b)=>L.same(b.n,me)-L.same(a.n,me)),{hard,easy}=e.never?{}:story.picks(e),all=e.never?null:story.together(e),R=e.rounds||[],few=all?.only?.length&&!a.some(x=>x.k==='only')?all.only.slice(0,3):[];
  const card=(h,q)=>`<div class="e-pick"><h3>${h}</h3>${shot(e,q.m)}<p class="q-t">${esc(q.t)}</p>${loose(q)?'':`<p class="q-a">${esc(q.a)}</p>`}${pips(q)}</div>`;
  return `<section class="e-card">${big?`<${H} class="sr">The scores</${H}>`:''}${scores(e)}${all?.of&&e.rows.length>1?`<p class="e-tog"><b>${all.n===all.of?`Between everyone, somebody knew every answer.`:`Between everyone, somebody knew ${all.n} of the ${all.of} answers.`}</b>${few.length?` ${few.map(o=>`Only ${esc(o.n)} knew “${esc(o.q)}”`).join('. ')}.`:''}</p>`:''}</section>
${a.length?`<section class="e-card"><${H}>Awards</${H}><ul class="e-awards">${a.map((x,i)=>`<li class="${L.same(x.n,me)?'you':''}" style="--ros:var(--p${i%4});--rib:var(--p${(i+1)%4})">${rosette(x.k)}<div><small>${esc(x.h)}</small><b>${esc(x.n)}${L.same(x.n,me)?YOU:''}</b><p>${esc(x.t)}</p></div></li>`).join('')}</ul></section>`:''}
${e.any?`<section class="e-card e-any"><${H}>Missed it? Play it yourself</${H}><p>This quiz is open to play on your own, whenever you like. Its questions and answers, and what people said, are kept off this page until it closes.</p><p><a class="solid" href="any.html#${esc(e.code)}"${OUT}>Play it now</a></p></section>`:''}
${e.best.length?`<section class="e-card"><${H}>What people said</${H}><div class="e-best">${e.best.map(item).join('')}</div></section>`:''}
${hard||easy?`<section class="e-two">${hard?card(hard.got?'The hardest one':'The one nobody got',hard):''}${easy?card('The one everybody got',easy):''}</section>`:''}
${R.length?`<section class="e-card"><${H}>How it went</${H}><div class="e-race"><div data-race="${esc(e.id)}"></div></div>${R.some(r=>r.q.length)?`<p><button type="button" class="e-lite" data-e="open">Show every question and answer</button></p>`:''}${rounds(e)}</section>`:''}
${KEYS[e.code]&&!FRAMED?`<p><button type="button" class="e-lite e-down" data-e="down" data-id="${esc(e.id)}">Take this one down</button></p>`:''}`;
}
// Names are matched whatever their capitals and signs. A team that missed some is still in the table
function table(l){
  const t=new Map();for(const e of l){if(e.never)continue;const w=winners(e);for(const r of e.rows){const k=L.bare(r.n),x=t.get(k)||[r.n,0,0,0];x[1]++;x[3]+=r.s;if(w.includes(r.n))x[2]++;t.set(k,x)}}
  return L.table([...t.values()].filter(x=>x[0]).sort((a,b)=>b[2]-a[2]||b[3]-a[3]||b[1]-a[1]),l.length,ours());
}
let data=null,now=null;
const draw=()=>document.querySelectorAll('[data-race]').forEach(b=>{const e=data.evenings.find(e=>e.id===b.dataset.race);if(e&&b.clientWidth)race(b,e)});
async function open(){
  if(!ID)return say('This link isn’t complete. Ask for it again.');
  try{
    const r=await fetch(`${API}/api/group?id=${ID}${EV?`&ev=${EV}`:''}`),o=await r.json();if(r.status===404)return say('There’s nothing here. The page may have been taken down.');if(!o.evenings)throw 0;data=o;
    const e=now=o.evenings.find(e=>EV?e.id===EV:e.full)||o.evenings[0],rest=o.evenings.filter(x=>x!==e),n=o.next[0],look=e?.look||'party';wear(look);const T=theme(look),dark=T.pal.filter(p=>p[1]==='#fff'||p[1]==='#ffffff').map(p=>p[0]);
    document.body.style.cssText=`--a:${T.join[0]};--ink:${T.join[1]};--b:${T.acc};--o:${T.on};--base0:${T.base};--fam:${T.fam};--fs:${T.fs};--sky:linear-gradient(${T.sky.join(',')});--c2:${QZ.mix(T.sky[2],T.sky[1],.45)};--c3:${QZ.mix(T.sky[2],T.sky[0],.62)};--g:${T.acc};${[0,1,2,3].map(i=>`--p${i}:${dark[i]||T.pal[i][0]}`).join(';')}`;
    document.title=e?`${e.title}: the results`:'Our quizzes';const w=e?winners(e):[],who=e?runners(e):[],gap=w.length===1&&e.rows.length>1?num(e.rows[0].s-e.rows[1].s):0;
    const me=mine(e),row=me&&e.rows.find(r=>r.n===me),you=row&&!e.never?L.did(row):'',dated=n?L.next(n,{out:OUT}):'',next=dated?'':o.making?`<section class="e-next"><h2>${esc(o.making)} is making the next one</h2><p>Its date will be here once it has one.</p></section>`:e&&!FRAMED?`<section class="e-next"><h2>Who’s making the next one?</h2>${maker()?`<p>It’s for the same people, and its date goes on this page.</p><a class="solid" href="home.html?group=${ID}#make">Make the next quiz</a>`:`<p>${e.me?`Tell ${esc(e.me)} you will. They send you a link`:'Whoever ran this one can send you a link'}, and it’s yours to make.</p>`}</section>`:'';
    box.innerHTML=`${e?`<header class="e-hero">${QZ.scene(look)}<div>${CUP}<p class="e-day">${esc(day(e.at))}</p><h1>${esc(e.title||'Quiz')}</h1>${you&&!/^you (won|shared)/.test(you)?`<p class="e-you">${esc(me||L.person())}, ${esc(you)}</p>`:''}${w.length?`<p class="e-won">${/^you (won|shared)/.test(you)?`${esc(me||L.person())}, ${esc(you)}`:`${esc(listed(w))} won`}</p>${gap>0?`<p class="e-by">by ${points(gap)}</p>`:w.length>1?'<p class="e-by">all level at the top</p>':''}`:''}${who.length?`<p class="e-who">${who.length>1?'Quizmasters':'Quizmaster'}: ${esc(listed(who))}</p>`:''}</div></header>
${FRAMED?'':`<div class="row e-go"><button type="button" class="solid" data-e="send">Send this page</button><button type="button" class="alt" data-e="print">Print it</button></div>`}${dated}${evening(e,true).replace('</section>',`</section>${rest.length?table(o.evenings):''}`)}`:`<h1>No quizzes here yet</h1>${dated}`}${next}${rest.length?`<section class="e-card"><h2>The others</h2>${rest.map(e=>`<details class="e-old" data-id="${esc(e.id)}"><summary><b>${esc(e.title||'Quiz')}</b><span>${esc(short(e.at))}${winners(e).length?`. ${esc(listed(winners(e)))} won`:''}</span></summary><div>${e.best.length?evening(e):'<p role="status">Opening…</p>'}</div></details>`).join('')}</section>`:''}
<p class="e-small">Only people with this link can see this page. ${e?.me?`${esc(e.me)} can take it down, or anything on it.`:'Whoever ran the quiz can take it down.'}</p>${FRAMED||document.body.classList.contains('tv')?'':'<p class="e-small"><a href="privacy.html">Privacy</a></p>'}`;
    // What this device's own player did comes after the scores, and a television has a code for a phone
    {const c=box.querySelector('.e-card'),tv=document.body.classList.contains('tv'),y=e&&QZ.yours?.(e)||'',q=tv&&QZ.qr?.(`${QZ.home()}evenings.html${location.hash}`);c?.insertAdjacentHTML('afterend',y+(q?`<section class="sofa-code">${q}<p><b>To read this on a phone</b><br>Point its camera at this square.</p></section>`:''))}
    QZ.sofa?.(box,'Back to the quiz');draw();
    // An earlier quiz is fetched the first time it is opened
    box.querySelectorAll('.e-old').forEach(d=>d.addEventListener('toggle',async()=>{
      const i=o.evenings.findIndex(e=>e.id===d.dataset.id);if(!d.open||o.evenings[i].full||o.evenings[i].best.length)return draw();
      try{const x=await(await fetch(`${API}/api/group?id=${ID}&one&ev=${d.dataset.id}`)).json();if(!x.evening)throw 0;o.evenings[i]=x.evening;d.lastElementChild.innerHTML=evening(x.evening);draw()}catch{d.lastElementChild.innerHTML='<p>That didn’t get through. Close it and open it again.</p>'}
    }));
  }catch(x){console.error(x);say('That didn’t get through. Check your connection.',true)}
}
box.onclick=async e=>{
  const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e;if(k==='again')return open();
  if(k==='print')return print();
  if(k==='open'){const l=b.closest('section').querySelectorAll('details.e-round'),on=[...l].some(d=>!d.open);l.forEach(d=>{d.open=on});b.textContent=on?'Close them all':'Show every question and answer';return}
  // The first press asks, and the second does it
  if(k==='down'){
    if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Press again: it goes for everyone';setTimeout(()=>{delete b.dataset.sure;b.textContent='Take this one down'},5000);return}
    const e=data.evenings.find(e=>e.id===b.dataset.id);try{const r=await fetch(`${API}/api/evening?code=${e.code}&id=${e.id}`,{method:'DELETE',headers:{authorization:'Bearer '+KEYS[e.code]}});if(!r.ok)throw 0;if(EV===e.id)location.hash='#'+ID;return location.reload()}catch{b.textContent='That didn’t get through. Try again'}return;
  }
  const w=winners(now),t=`${now.title}: ${w.length?`${listed(w)} won. `:''}${now.any?'The scores are here, and a way to play it yourself if you missed it':'The scores, every answer and what people said'}:\n${QZ.home()}evenings.html#${ID}/${now.id}`,was=b.textContent,o=await M.send(t);
  if(o)b.textContent=o==='copied'?'Copied. Paste it to them':'Sent';else if(o===null)b.textContent='Copy the address at the top of this page';setTimeout(()=>{b.textContent=was},3500);
};
// On paper every round is open
let shut=[];addEventListener('beforeprint',()=>{shut=[...document.querySelectorAll('details.e-round:not([open])')].filter(d=>!d.closest('.e-old:not([open])'));shut.forEach(d=>{d.open=true})});addEventListener('afterprint',()=>{shut.forEach(d=>{d.open=false})});
let wide=innerWidth;addEventListener('resize',()=>{if(data&&innerWidth!==wide){wide=innerWidth;draw()}});
open();
}
