(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='4c6811cc84'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('4c6811cc84'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The other openings and pretend restarts. Each is a page of html and a list of [second, what happens then], on the clock of its music (maker/music/make.py)
{
const QZ=window.QZ,I=window.quizIntro,esc=QZ.esc,{SHOWS,AGAIN,lead}=QZ.opening;
const cap=t=>String(t).charAt(0).toUpperCase()+String(t).slice(1),list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]||'',num=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]||String(n);
// Shrinks an element until its words fit its own box, or box
const wide=(e,box)=>()=>e.scrollWidth>e.clientWidth+1||(box||e).scrollHeight>(box||e).clientHeight+1;
const roundsOf=c=>(c.rounds||[]).slice(0,40).map((r,i)=>({n:String(r.n||`Round ${i+1}`),c:QZ.hue(r.c?.[0]),t:QZ.hue(r.c?.[1]),art:QZ.art(+r.a)}));
const wordsOf=c=>({hello:String(c.hello||''),who:(c.names||[]).map(t=>String(t).trim().replace(/^and |,$/g,'')).filter(Boolean).slice(0,12),word:String(c.word||'QUIZ').slice(0,12),top:String(c.top||'').slice(0,40),year:String(c.year||'').slice(0,12),end:String(c.end||''),own:c.what?`${c.n||0} ${c.what}`:''});
// The big word with the lines above and below it, a letter at a time
const big=w=>`<h1 class="s-big ${w.word.length>5?'w':''}" style="--l:${Math.max(4,w.word.length)}">${w.top?`<em>${esc(w.top)}</em>`:''}<span>${[...w.word].map((c,i)=>`<i style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</i>`).join('')}</span>${w.year?`<small>${esc(w.year)}</small>`:''}</h1>`;
const fitBig=(fit,h)=>{if(!h)return;for(const e of h.querySelectorAll('em,span,small'))fit(e,()=>e.scrollWidth>e.clientWidth+1,14)};
const at=(t,f)=>[t,f];

// ---- Lift-off
const ROCKET='<svg class="s-rocket" viewBox="0 0 120 260" aria-hidden="true"><path d="M30 150 4 204v22l30-20zM90 150l26 54v22l-30-20z" fill="var(--acc)"/><path d="M60 4c32 30 36 78 34 122l-6 80H32l-6-80C24 82 28 34 60 4z" fill="#fff"/><path d="M60 4c32 30 36 78 34 122l-6 80H66c12-60 14-140-6-202z" fill="#d9dfeb"/><path d="M60 4c15 14 24 33 29 54H31C36 37 45 18 60 4z" fill="var(--acc)"/><circle cx="60" cy="92" r="17" fill="#1c1420"/><circle cx="60" cy="92" r="12" fill="#8fdcff"/><path d="M52 88a10 10 0 0 1 9-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M29 140h62l-1 12H30z" fill="var(--acc)"/><path d="M42 206h36l6 14H36z" fill="#3b3545"/></svg>';
const STARS=[...'abc'].map((_,k)=>`<i class="s-stars s${k}"></i>`).join('');
const REPORT=['Ready','Ready','Ready, I think','Ready','As ready as it gets','Ready'],COUNT={10:'Everybody sit down',8:'Phones where you can see them',6:'Too late to revise',4:'Much too late',2:'Hold on to your drink'};
function launch(c){
  const w=wordsOf(c),R=roundsOf(c),rows=R.length?R:[{n:c.title||'The quiz'}],each=9.6/rows.length,page=5;
  const row=(r,i)=>`<li style="${r.c?`--c:${r.c};--t:${r.t}`:''}"><i>${r.art||''}</i><b>${esc(r.n)}</b><span>${REPORT[i%REPORT.length]}</span></li>`;
  return{html:`${STARS}<div class="s-ground"><div class="s-tower"></div></div><div class="s-ship">${ROCKET}<b class="s-flame"></b></div><div class="s-smoke">${'<i></i>'.repeat(9)}</div><div class="s-say"></div><div class="s-white"></div>`,cues:({el,$,fit,cannons,burst})=>{
    const say=$('.s-say'),put=(h,cls='')=>{say.className='s-say '+cls;say.innerHTML=h};let ul=null;
    const l=[at(0,()=>put(`<p class="s-tag">Mission control</p><h2>${esc(w.hello||'Is everybody on board?')}</h2>${w.who.length?`<ul class="s-crew">${w.who.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}`)),
      ...w.who.map((n,i)=>at(.9+i*Math.min(.4,1.8/w.who.length),()=>say.querySelectorAll('.s-crew li')[i]?.classList.add('on'))),
      at(3,()=>{put('<p class="s-tag">Mission control</p><h2>Is every round ready?</h2><ol class="s-check"></ol>','has');ul=say.querySelector('ol')})];
    rows.forEach((r,i)=>l.push(at(3.25+i*each,()=>{if(!ul?.isConnected)return;if(i%page===0){ul.innerHTML=rows.slice(i,i+page).map((r,j)=>row(r,i+j)).join('');for(const b of ul.querySelectorAll('b'))fit(b,()=>b.scrollWidth>b.clientWidth+1,14)}ul.children[i%page]?.classList.add('on')})));
    l.push(at(13,()=>{if(!ul)return;if(ul.children.length>=page)ul.firstElementChild.remove();ul.insertAdjacentHTML('beforeend',`<li class="wait"><i>${QZ.art(0)}</i><b>${esc(w.own?cap(w.own):'Snacks')}</b><span>…</span></li>`)}),
      at(15,()=>{const e=ul?.lastElementChild;if(e){e.className='on';e.lastElementChild.textContent=w.own?'Ready':'Being eaten'}}));
    for(let s=0;s<10;s++)l.push(at(15.6+s,()=>{const n=10-s;put(`<b class="s-num">${n}</b><p class="s-under">${COUNT[n]||COUNT[n+1]||''}</p>`,'count');if(n===4)el.classList.add('shake');if(n===2)el.classList.add('smoke')}));
    l.push(at(25.6,()=>{put('<h2 class="s-up">Lift-off</h2>','count');el.classList.add('fire','smoke','lift');burst(.5,.95,60,-1.57,1.2)}),
      at(28.4,()=>{el.classList.remove('shake');el.classList.add('space');put('')}),
      at(29.4,()=>{put(big(w)+`<div class="s-orbit">${rows.slice(0,12).map((r,i)=>`<i style="--i:${i};--n:${Math.min(12,rows.length)};--c:${r.c||'#1261ad'}">${r.art||''}</i>`).join('')}</div>`,'title');fitBig(fit,say.querySelector('.s-big'));cannons(60)}),
      at(33.5,()=>{if(w.end)say.insertAdjacentHTML('beforeend',`<p class="s-end">${esc(w.end)}</p>`);cannons(40)}),at(37.2,()=>cannons(40)),at(40.8,()=>{cannons(110);burst(.5,.5,90,-1.57,1.2)}));
    return l;
  }};
}
// ---- The silent film
const CORNER='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56V20Q4 4 20 4h36M12 56V26q0-14 14-14h30M20 34q0-14 14-14 8 0 8 7t-7 7-6-5" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>';
function film(c){
  const w=wordsOf(c),R=roundsOf(c),rows=R.length?R:[{n:c.title||'The quiz',art:QZ.art(14)}],n=Math.min(16,rows.length),each=16/n,per=Math.ceil(rows.length/n),q=+c.questions||0;
  const card=(small,h,low='',cls='')=>`<div class="s-card ${cls}">${CORNER.repeat(4)}<div>${small?`<p>${small}</p>`:''}${h}${low?`<p>${low}</p>`:''}</div></div>`;
  return{html:'<div class="s-gate"></div><i class="s-scratch"></i><i class="s-scratch b"></i><i class="s-flick"></i>',cues:({el,$,fit,cannons})=>{
    const gate=$('.s-gate'),put=(...a)=>{gate.innerHTML=card(...a);const d=gate.querySelector('.s-card>div'),h=d.querySelector('h2');if(h)fit(h,()=>h.scrollWidth>h.clientWidth+1||d.scrollHeight>d.clientHeight+1,16)};
    const l=[5,4,3,2].map((n,i)=>at(i*.8,()=>{gate.innerHTML=`<div class="s-leader"><i></i><b>${n}</b></div>`}));
    l.push(at(3.2,()=>{gate.innerHTML=''}),at(4.5,()=>put(esc(w.hello||'The management is proud to present'),`<h2>${esc(c.title||'The quiz')}</h2>`)),
      at(8.5,()=>put('Starring',`<h2>${esc(w.who.length?list(w.who):'Everybody in this room')}</h2>`,w.who.length?'':'and whoever is still in the kitchen')));
    for(let i=0;i<n;i++)l.push(at(12.5+i*each,()=>{const g=rows.slice(i*per,i*per+per),last=i===n-1&&n>2;put(per>1?'':last?'And finally':`Part ${num(i+1)}`,`${g.length===1?`<figure class="s-disc">${g[0].art}</figure>`:''}<h2>${g.map(r=>esc(r.n)).join('<br>')}</h2>`,'','part')}));
    l.push(at(28.5,()=>put('Also featuring',`<h2>${esc(q?`${num(q)} ${q===1?'question':'questions'}`:'a number of questions')}${w.own?`<br>and ${esc(w.own)}`:''}</h2>`)),
      at(30.5,()=>put('','<h2>Kindly remove your hats</h2>','so that the row behind can see')),
      at(32.5,()=>{gate.innerHTML=`<div class="s-iris">${big(w)}<div class="s-parade">${[...rows,...rows,...rows].slice(0,Math.max(12,rows.length)).map(r=>`<i>${r.art}</i>`).join('').repeat(2)}</div></div>`;fitBig(fit,gate.querySelector('.s-big'))}),
      at(36.2,()=>{if(w.end)gate.firstElementChild.insertAdjacentHTML('beforeend',`<p class="s-end">${esc(w.end)}</p>`)}));
    return l;
  }};
}
// ---- The news
const LINES=[n=>`${n}: experts “fairly sure”`,n=>`${n} to go ahead, despite everything`,n=>`Nobody has revised for ${n}`,n=>`${n}: “I used to know this,” says local`,n=>`Fears that ${n} is harder than it looks`,n=>`${n}: first guess “probably right”`,n=>`Witnesses describe a long silence in ${n}`,n=>`${n}: calls for easier questions rejected`];
const SUN='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#ffd23f" stroke-width="7" stroke-linecap="round"><path d="M50 6v12M50 82v12M6 50h12M82 50h12M19 19l8 8M73 73l8 8M81 19l-8 8M27 73l-8 8"/></g><circle cx="50" cy="50" r="22" fill="#ffd23f"/></svg>',CLOUD=(low='')=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 58a16 16 0 0 1 1-32 22 22 0 0 1 42-4 18 18 0 0 1 5 36z" fill="#fff"/>${low}</svg>`,DROPS_='<g fill="#ffd23f" font-family="Jost,sans-serif" font-weight="800" font-size="26"><text x="24" y="86">?</text><text x="44" y="96">?</text><text x="64" y="86">?</text></g>';
function news(c){
  const w=wordsOf(c),R=roundsOf(c),rows=R.length?R:[{n:c.title||'The quiz',c:'#1261ad',t:'#fff',art:QZ.art(14)}],n=Math.min(6,rows.length),step=n>3?Math.max(2.5,Math.floor(30/n)/2):15/Math.max(n,3);
  // Rounds that don't fit among the headlines go along the bottom, with the rest
  const tick=[...rows.map((r,i)=>LINES[(i+(i<n?3:0))%LINES.length](r.n)),...(w.own?[`Latest count: ${w.own}`]:[]),'Quizmaster “cannot be bribed”, but will listen to offers','Clocks go forward by about an hour each time'];
  const pic=r=>`<div class="s-wall" style="--c:${r.c};--t:${r.t}"><figure>${r.art}</figure></div>`;
  return{html:`<div class="s-back"></div><div class="s-main"></div><div class="s-strap"><b></b><p></p></div><div class="s-tick"><b>Latest</b><div><p>${[...tick,...tick].map(t=>`<span>${esc(t)}</span>`).join('')}</p></div></div>`,cues:({el,$,fit,cannons,burst})=>{
    const main=$('.s-main'),strap=$('.s-strap'),p=strap.lastElementChild,tag=strap.firstElementChild,line=(t,b='Breaking')=>{tag.textContent=b;p.textContent=t;strap.classList.remove('in');void strap.offsetWidth;strap.classList.add('in');fit(p,()=>p.scrollWidth>p.clientWidth+1||p.scrollHeight>p.clientHeight+1,15)};
    const word=(t,i)=>{if(!i)main.innerHTML='<h1 class="s-name"></h1>';main.firstElementChild?.insertAdjacentHTML('beforeend',`<span>${t}</span> `)};
    $('.s-tick p').style.animationDuration=`${Math.round(tick.join('  ').length*.2)}s`;
    const l=[at(0,()=>{el.classList.add('titles');word('The',0)}),at(1,()=>word('Quiz',1)),at(2,()=>word('News',2)),
      at(4,()=>{el.classList.remove('titles');main.innerHTML=pic({c:'var(--cur1)',t:'#fff',art:QZ.art(12)});line(w.hello||`${c.title||'Quiz'} expected within the minute`)})];
    for(let i=0;i<n;i++)l.push(at(6.5+i*step,()=>{main.innerHTML=pic(rows[i]);line(LINES[i%LINES.length](rows[i].n),i%3===1?'Exclusive':i%3===2?'Just in':'Breaking')}));
    l.push(at(6.5+n*step<21.4?6.5+n*step:21.5,()=>{main.innerHTML=pic({c:'var(--cur2)',t:'#fff',art:QZ.art(18)});line(w.who.length?`${list(w.who)} seen looking confident`:'Several people seen looking confident','Pictures')}),
      at(24,()=>{el.classList.add('weather');line('And now the weather','Outlook');main.innerHTML=`<ol class="s-sky"><li>${SUN}<b>To begin with</b><span>Bright</span></li><li>${CLOUD(DROPS_)}<b>Later on</b><span>Questions, heavy at times</span></li><li>${CLOUD()}<b>By the end</b><span>Clearing. Somebody wins</span></li></ol>`}),
      ...[0,1,2].map(i=>at(24.3+i*1.5,()=>main.querySelectorAll('li')[i]?.classList.add('on'))),
      at(30,()=>{el.classList.remove('weather');el.classList.add('titles','last');main.innerHTML=`<p class="s-now">And now</p>${big(w)}`;fitBig(fit,main.querySelector('.s-big'));cannons(60)}),
      at(34,()=>{if(w.end)main.insertAdjacentHTML('beforeend',`<p class="s-end">${esc(w.end)}</p>`);cannons(40)}),at(38,()=>{cannons(110);burst(.5,.5,90,-1.57,1.2)}));
    return l;
  }};
}

// ---- Updates
const DESK='<div class="desk"><div class="btn">On with the quiz</div><div class="load"><i></i></div><svg class="ptr" viewBox="0 0 24 30"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="#1c1420" stroke-width="2"/></svg></div>',PTR='<svg class="s-ptr" viewBox="0 0 24 30" aria-hidden="true"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="#1c1420" stroke-width="2"/></svg>';
const OPENS=[23.4,24.35,25.148,25.818,26.381,26.854,27.252,27.585,27.866,28.101,28.299,28.469,28.639,28.809,28.979,29.149,29.319,29.489,29.659,29.829,29.999,30.169];
const windows=n=>[['Are you sure?','Yes','Fairly'],['Are you really sure?','Yes','I was'],[`Is ${n} sure?`,'Yes','Ask them'],['Do you want to keep this window open?','No','No'],['This window can’t be closed by closing it.','Close'],['Accept all biscuits?','Accept','Just one'],['Some biscuits are essential.','Agreed'],['A window has opened.','Close'],['Another window has opened.','Close'],['There may be too many windows.','Close','Open another'],['Would you like fewer questions?','Yes'],['It’s too late for that.','Fine'],['Remind you in five minutes?','No'],['Reminder','Not now'],['How was your last window?','Good','Bad'],['Thank you for rating your window.','Close'],['Your battery is fine.','Good'],['Somebody has left a door open.','Which'],['Have you tried a different quiz?','No'],['Restart to finish restarting.','Restart'],['Nothing is wrong.','Close'],['Draught detected.','Close a window']];
function update(f){
  const n=f.name||'everyone',steps=[[4,1,'Getting ready'],[5.4,12,'Removing the easy questions'],[7.4,34,'Teaching the buzzer some manners'],[9.4,51,`Looking for ${n}’s glasses`],[11.4,87,'Asking the cat'],[13,99,'Nearly there'],[15,99,'Still nearly there'],[16.4,98,'A small setback'],[17.8,99,'Nearly there again'],[19.3,100,'That’s the first one done'],[21.2,1,'Putting the easy questions back']];
  return{html:`${DESK}<div class="s-up8"><div><h2>Updating the quiz</h2><p class="s-of">1 of 4,206</p><div class="s-bar"><i></i></div><p class="s-do"></p><p class="s-dont">Please don’t switch anybody off</p></div></div><div class="s-wins"></div>${PTR}`,cues:({el,$,fit})=>{
    const wins=$('.s-wins'),W=windows(n),box=(t,b,cls='',i=0)=>{const d=document.createElement('div');d.className='s-win '+cls;d.style.cssText=cls?'':`--x:${[6,55,30,2,60,18,44,8,62,34,50,1,26,58,14,40,4,61,22,47,10,36][i%22]}%;--y:${[8,14,52,60,44,30,4,42,66,20,58,24,68,2,16,36,50,28,6,46,64,12][i%22]}%;--r:${(i*53)%7-3}deg`;d.innerHTML=`<u></u><p>${esc(t)}</p><div>${b.map(x=>`<b>${esc(x)}</b>`).join('')}</div>`;wins.append(d);return d};
    return[at(2.3,()=>el.classList.add('press')),at(4,()=>el.classList.add('on')),...steps.map(([t,p,s])=>at(t,()=>{$('.s-bar i').style.width=p+'%';$('.s-do').textContent=`${p}%. ${s}`;$('.s-of').textContent=t>21?'2 of 4,206':'1 of 4,206'})),
      ...OPENS.map((t,i)=>at(t,()=>{const [q,...b]=W[i%W.length];box(q,b,'',i)})),
      at(31.6,()=>{box('Do you want to go on with the quiz?',['Ask me later','Ask me again later'],'main');el.classList.add('point')}),at(33.2,()=>el.classList.add('p1')),at(34.1,()=>el.classList.add('p2')),at(34.9,()=>el.classList.add('p3')),at(36,()=>wins.lastElementChild?.classList.add('hit')),
      at(36.4,()=>{[...wins.children].reverse().forEach((d,i)=>{d.style.transitionDelay=i*.055+'s';d.classList.add('fall')});el.classList.remove('point')}),
      at(39,()=>{wins.innerHTML='';el.classList.add('done');$('.s-up8>div').innerHTML=`<h2>All done</h2><p class="s-do">Nothing has changed.</p><p class="s-dont"></p>`}),at(40.6,()=>{const p=$('.s-dont');if(p&&f.want)p.textContent=f.want})]
  }};
}
// ---- The cat
const FALL=[11.6,14.9,16.9,18.2,18.62,19,19.36,19.7,20.02,20.32,20.6],HEAD='<g class="c-head"><path d="M-25-8-22-38-6-24Q0-26 6-24L22-38 25-8Q28 6 16 14 8 19 0 19T-16 14Q-28 6-25-8z" fill="var(--cat)"/><path d="M-20-28-19-15-11-22zM20-28 19-15 11-22z" fill="#d98a9a"/><g class="c-eyes"><ellipse cx="-10" cy="-5" rx="6.500" ry="7" fill="#d9f06b"/><ellipse cx="10" cy="-5" rx="6.500" ry="7" fill="#d9f06b"/><g class="c-look"><ellipse cx="-10" cy="-5" rx="2.200" ry="5.600" fill="#14101a"/><ellipse cx="10" cy="-5" rx="2.200" ry="5.600" fill="#14101a"/></g></g><g class="c-shut" stroke="#d9f06b" stroke-width="2.500" fill="none" stroke-linecap="round"><path d="M-16-4q6 5 12 0M4-4q6 5 12 0"/></g><path d="M-3 5h6L0 8.500z" fill="#d98a9a"/><path d="M0 8.500q-1 4-6 3.500M0 8.500q1 4 6 3.500" stroke="#e9dcec" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M-13 6-34 2M-13 9-34 11M13 6 34 2M13 9 34 11" stroke="#e9dcec" stroke-width="1.200" opacity=".7"/></g>';
const CAT=`<svg class="s-cat" viewBox="0 0 200 170" aria-hidden="true"><g class="c-walk"><path class="c-tail" d="M46 78Q14 70 20 26 22 14 32 18" stroke="var(--cat)" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="none" stroke="var(--cat)" stroke-width="13" stroke-linecap="round"><path class="l1" d="M58 96v62"/><path class="l2" d="M72 98v60"/><path class="l3" d="M128 98v60"/><path class="l4" d="M142 96v62"/></g><path d="M42 88Q46 62 84 66q34 4 56-2 22 6 16 34-8 20-34 18-34 0-52 2-32 0-28-30z" fill="var(--cat)"/><g transform="translate(160 62)">${HEAD}</g></g>
<g class="c-sit"><path class="c-tail2" d="M64 152Q14 158 22 120" stroke="var(--cat)" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M100 62Q66 70 60 122 56 160 78 160h50q20 0 16-38Q138 70 100 62z" fill="var(--cat)"/><path d="M86 160v-34M112 160v-34" stroke="var(--cat2)" stroke-width="3" stroke-linecap="round"/><path class="c-paw" d="M122 108Q142 112 150 120" stroke="var(--cat)" stroke-width="15" fill="none" stroke-linecap="round"/><g transform="translate(100 56)">${HEAD}</g></g>
<g class="c-loaf"><path d="M30 160Q18 104 66 98h66q46 4 44 62z" fill="var(--cat)"/><path d="M168 152Q196 150 176 128" stroke="var(--cat)" stroke-width="12" fill="none" stroke-linecap="round"/><g transform="translate(68 104)">${HEAD}</g></g></svg>`;
function cat(f){
  const n=f.name||'everyone',L=[...'WELCOME BACK'];let k=-1;const row=L.map(ch=>ch===' '?'<s></s>':`<i style="--i:${++k}">${ch}</i>`).join('');
  return{html:`<div class="s-room"><p class="s-cap"></p><div class="s-shelf"><div class="s-row">${row}</div><div class="s-puss">${CAT}<b class="s-z">z</b><b class="s-z b">z</b></div></div></div>`,cues:({el,$,now})=>{
    const puss=$('.s-puss'),I_=[...el.querySelectorAll('.s-row i')],caption=$('.s-cap'),type='kkjjjjjjj;;;;;;;,';
    // Where the cat's left edge goes, so that the letter is within reach of its paw
    const go=(x,secs,since)=>{puss.style.transitionDuration=Math.max(0,since===undefined?secs:since+secs-now())+'s';puss.style.left=x};
    const by=i=>{const r=$('.s-shelf').getBoundingClientRect(),b=I_[i];return`${b.offsetLeft+b.parentElement.offsetLeft-puss.offsetWidth*.79}px`},pose=(p,left)=>{puss.className=`s-puss ${p} ${left?'left':''}`};
    const drop=i=>{const e=I_[i];if(e)e.classList.add('fall')};
    const l=[at(0,()=>{pose('walk',1);go('112%',0);el.classList.add('in')}),at(2.6,()=>go(by(0),6.2,2.6)),at(8.9,()=>{pose('sit');go(by(0),0)}),at(9.5,()=>puss.classList.add('stare')),at(10.3,()=>puss.classList.remove('stare')),
      at(12.6,()=>puss.classList.add('stare')),at(12.95,()=>puss.classList.add('l')),at(13.35,()=>{puss.classList.remove('l');puss.classList.add('r')}),at(13.8,()=>puss.classList.remove('r','stare')),
      at(13.9,()=>go(by(1),.35,13.9)),at(15.6,()=>go(by(2),.35,15.6)),
      ...FALL.slice(0,3).flatMap((t,i)=>[at(t-.95,()=>puss.classList.add('reach')),at(t-.55,()=>drop(i)),at(t-.2,()=>puss.classList.remove('reach'))]),
      at(17.35,()=>{pose('walk');go(by(3),.3,17.35)}),at(17.7,()=>go(`${I_[10].offsetLeft+I_[10].parentElement.offsetLeft-puss.offsetWidth*.6}px`,2.9,17.7)),...FALL.slice(3).map((t,i)=>at(t-.55,()=>drop(i+3))),
      at(20.9,()=>pose('sit')),at(21.5,()=>{pose('walk',1);go(`calc(50% - ${puss.offsetWidth/2}px)`,2.9,21.5)}),...[...type].map((_,i)=>at(22.3+i*.13,()=>{caption.className='s-cap keys';caption.textContent=type.slice(0,i+1)})),
      at(24.6,()=>pose('sit')),at(25.2,()=>puss.classList.add('stare')),at(26.2,()=>pose('loaf')),at(27.6,()=>{caption.className='s-cap says';caption.textContent='Miaow.'}),at(29,()=>{if(f.want)caption.innerHTML=`Miaow.<small>${esc(f.want)}</small>`}),
      at(32.2,()=>{caption.className='s-cap';caption.textContent=`${cap(n)}, please move the cat.`}),at(33.6,()=>puss.classList.add('sleep'))];
    return l;
  }};
}
// ---- The tape
const DINO='<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M4 98Q34 92 48 74 62 54 92 54q28 0 38-22 6-18 22-18 14 0 14 9 0 7-14 7-6 0-8 14-6 36-26 44l4 24h-14l-6-20H74l-4 20H56l-2-24Q30 104 4 98z" fill="currentColor"/><circle cx="152" cy="20" r="2" fill="#fff"/></svg>';
const ERA=[{y:'1977',t:'One television. Three channels.',a:12,c:'#b4481b'},{y:'1815',t:'No phones at the table. No phones.',a:10,c:'#3f5a4c'},{y:'10,000 BC',t:'The first question ever asked: can you eat it?',a:13,c:'#7a4a25'},{y:'65 million years ago',t:'Nobody here knows any capitals.',d:DINO,c:'#2f6b3a'}];
function rewind(f){
  const R=(f.rounds||[]).slice(0,20).map((r,i)=>({n:String(r.n||`Round ${i+1}`),i,c:QZ.hue(r.c?.[0]),art:QZ.art(+r.a)})),n=f.name||'everyone',era=e=>`<div class="s-era" style="--c:${e.c}"><figure>${e.d||QZ.art(e.a)}</figure><h2>${e.y}</h2><p>${e.t}</p></div>`,rnd=r=>`<div class="s-era" style="--c:${r.c}"><figure>${r.art}</figure><p>Round ${r.i+1}</p><h2>${esc(r.n)}</h2></div>`;
  const plain=(h,p='',c='var(--cur1)')=>`<div class="s-era" style="--c:${c}"><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`,clock=h=>`${String(Math.floor(h/60)%24).padStart(2,'0')}:${String(Math.floor(h)%60).padStart(2,'0')}`;
  return{html:'<div class="s-tape"></div><i class="s-lines"></i><div class="s-osd"><b></b><span></span></div>',cues:({el,$,fit,now})=>{
    const tape=$('.s-tape'),[mode,count]=$('.s-osd').children,put=h=>{tape.innerHTML=h;const d=tape.firstElementChild;for(const e of d.querySelectorAll('h2,p'))fit(e,()=>e.scrollWidth>e.clientWidth+1||d.scrollHeight>d.clientHeight+1,14)},set=(m,t)=>{el.classList.toggle('wind',m!=='Play');mode.textContent={Play:'▶ Play',Rewind:'◀◀ Rewind',Forward:'▶▶ Forward'}[m];if(t!==undefined)count.textContent=t};
    const d=new Date(),start=d.getHours()*60+d.getMinutes(),back=[...R].reverse(),l=[at(0,()=>{set('Play',clock(start));put(plain('Welcome back','Where were we?'))}),at(2.55,()=>set('Rewind'))];
    // No more than two and a half pictures a second
    const shots=Math.min(10,Math.max(4,back.length));for(let i=0;i<shots;i++)l.push(at(2.7+i*.42,()=>{if(back.length)put(rnd(back[i%back.length]));count.textContent=clock(start+1440-Math.round((i+1)*90/shots))}));
    l.push(at(6.95,()=>{set('Play',clock(start+1440-95));put(plain('Good evening, and welcome','Round 1, question 1. Everybody has nought.'))}),at(8.5,()=>set('Rewind')));
    ERA.forEach((e,i)=>l.push(at(9.6+i*3.6,()=>{set('Play','Before the quiz');put(era(e))}),at(12.12+i*3.6,()=>set('Rewind'))));
    l.push(at(24,()=>{set('Play','00:00');put(plain('','The beginning of everything','#000'))}),at(25.5,()=>{if(f.want)put(plain('',f.want,'#000'))}),at(27.2,()=>{el.classList.add('bang');put('<div class="s-era" style="--c:#fff"></div>')}),
      at(28.6,()=>{el.classList.remove('bang');set('Forward')}));
    const on=[...[...ERA].reverse().map(era),...R.map(rnd)],m=Math.min(8,on.length);for(let i=0;i<m;i++)l.push(at(28.65+i*.44,()=>put(on[Math.round(i*(on.length-1)/Math.max(1,m-1))])));
    l.push(at(32.25,()=>{set('Play',clock(start));put(plain('Where were we?',''))}),at(33.8,()=>{const p=tape.querySelector('p');if(p)p.textContent=`Sorry about that, ${n}.`}));
    return l;
  }};
}
const OPEN={launch,film,news},BACK={update,cat,rewind},LEN={launch:46,film:41,news:42.6,update:42.5,cat:37.8,rewind:36.4};
// from: how many seconds ago it began. A device that comes late starts where the others are
I.open=(cfg,from)=>{
  const k=cfg.show;if(!OPEN[k])return false;const words=lead(cfg);I.stage(Math.min(from,SHOWS[k].end+words.q+.5),{cls:`s-show s-${k}`,theme:cfg.theme,file:k,len:LEN[k],words,...OPEN[k](cfg)});return true;
};
I.again=(f,from)=>{
  const k=f.show;if(!BACK[k])return I.hal(Math.min(from,I.HALEND),String(f.name||''),String(f.want||''));I.stage(Math.min(from,AGAIN[k].end+.5),{cls:`s-show s-${k} ${k==='update'?'hal':''}`,theme:f.theme,file:k,len:LEN[k],...BACK[k](f)});
};
}
