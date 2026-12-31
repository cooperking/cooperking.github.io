(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Play any time. any.html#CODE is for players: a front page, the quiz itself drawn by solo.js, and everyone's results.
// any.html#CODE-KEY is a quizmaster's page of results, where marks can be corrected
{
const {esc,API}=QZ,BOX=document.getElementById('solo'),[,CODE,KEY]=/^#?([A-Z]{5})(?:-([a-z0-9-]{14}))?$/i.exec(decodeURIComponent(location.hash))||[],code=(CODE||'').toUpperCase();
const safe=(f,no)=>{try{return f()??no}catch{return no}},STORE='quiz-any-'+code,mine=()=>safe(()=>JSON.parse(localStorage.getItem(STORE)),null)||{},keep=o=>safe(()=>localStorage.setItem(STORE,JSON.stringify(o)));
const num=n=>String(Math.round(n*10)/10).replace(/\.5$/,'½').replace(/^0½/,'½'),many=(n,a,b=a+'s')=>`${n} ${n===1?a:b}`,and=l=>l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),day=ms=>new Date(ms).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),clock=ms=>new Date(ms).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(':','.').replace(/\s/,''),when=ms=>`${day(ms)} at ${clock(ms)}`;
const home=()=>QZ.home(),link=()=>`${home()}any.html#${code}`;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// Asks the service. Tries again twice before giving up; a refusal comes back as {error}
async function ask(op,b={}){
  for(let n=0;;n++){
    const c=window.AbortController?new AbortController():null,t=setTimeout(()=>c?.abort(),12000);
    try{const r=await fetch(`${API}/api/any?code=${code}`,{method:'POST',signal:c?.signal,headers:KEY?{authorization:'Bearer '+KEY.toLowerCase()}:{},body:JSON.stringify({op,...(KEY?{}:{me:mine().me}),...b})}),o=await r.json();if(['failed','later'].includes(o.error))throw 0;QZ.pass(code,o.files);if(o.error==='fast'&&n<2){await pause(1500);continue}return o}catch(e){if(n>1)throw new Error('lost');await pause(400*(n+1))}finally{clearTimeout(t)}
  }
}
const base=()=>{const t=QZ.theme(LOOK?.theme||'party');for(const x of QZ.tones(t.base,'#ffffff').split(';')){const[k,v]=x.split(':');document.documentElement.style.setProperty(k,v)}};
let ui=null,LOOK=null,TABLE=null;
function page(h,cls=''){ui?.stop();ui=null;QZ.wear(LOOK?.theme||'party');base();BOX.innerHTML=`<main class="n-page ${cls}">${QZ.scene(LOOK?.theme||'party')}<div class="n-body">${h}${TV?'':'<p class="n-foot"><a href="privacy.html">Privacy</a></p>'}</div></main>`;QZ.solo.keys();return BOX.querySelector('.n-body')}
const words=(h,t,b)=>{const e=page(`<h1 tabindex="-1">${h}</h1><p class="n-big">${t}</p>${b||`<a class="n-b" href="./">Go to griffquiz.com/new</a>`}`,'n-mid');(e.querySelector('button,a')||e.querySelector('h1')).focus();return e};
const lost=again=>{words('That didn’t get through','Check your connection. Anything you’ve locked in is safe.','<button type="button" class="solid" id="n-re">Try again</button>').querySelector('#n-re').onclick=again};
const isTyping=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');

// ---- For players
// Makes room for another person on this device. The service is told who was here before, and the results say so
const next_=()=>{const m=mine();keep({was:m.me||m.was});boot()},shared=p=>p.same?`<small class="n-same">Same device as ${esc(and(p.same))}</small>`:'';
async function boot(){
  let l;try{l=await ask('look')}catch{return lost(boot)}
  if(l.error==='live')return words('It’s being played now',`${esc(l.title||'This quiz')} is being played together. Join it, or play it on your own once it’s over.`,`<a class="solid" href="./?join#${code}">Join it</a><button type="button" id="n-re">Try again</button>`).querySelector('#n-re').onclick=boot;
  if(l.error==='locked')return words('The quiz is locked',`Only the people who are playing ${esc(l.title||'it')} together can see it just now. You can play it when they’ve finished.`,'<button type="button" class="solid" id="n-re">Try again</button>').querySelector('#n-re').onclick=boot;
  if(l.error)return words('This quiz isn’t here',l.error==='none'?'The link may be old, or the quiz isn’t open for playing any time. Ask whoever sent it to you.':'Wait a minute and try again.');
  LOOK=l;document.title=l.title||'Play any time';if(l.you?.done)return play();if(!l.you&&mine().me)keep({was:mine().was});front();
}
const howLong=l=>{const m=Math.max(2,Math.round(l.n*35/60));return m<5?'a few minutes':`about ${Math.round(m/5)*5} minutes`};
function front(){
  const l=LOOK,y=l.you,k=y?Object.values(y.locked).reduce((n,r)=>n+Object.keys(r).length,0):0,p=l.played,others=[...p.slice(0,6),...(p.length+l.more>6?[many(p.length+l.more-6,'other')]:[])];
  if(l.shut)return words(esc(l.title||'Quiz'),`${l.until&&l.until<Date.now()?`It closed on ${esc(when(l.until))}.`:'It isn’t open now.'}${p.length?` ${esc(and(others))} played.`:''}`,y?'<button type="button" class="solid" id="n-in">See how you did</button>':'').querySelector('#n-in')?.addEventListener('click',end);
  const e=page(`<h1 tabindex="-1">${esc(l.title||'Quiz')}</h1><p class="n-big">${l.by?`A quiz by ${esc(l.by)}. `:''}${many(l.n,'question')}${l.rounds.length>1?` in ${l.rounds.length} rounds`:''}, ${howLong(l)}.</p>
${y?`<p class="n-big">You’ve answered ${k} of ${l.n}, ${esc(y.n)}.</p><div class="n-row"><button type="button" class="solid" id="n-go">${k?'Carry on':'Start'}</button><button type="button" id="n-not">I’m not ${esc(y.n)}</button></div>`:
`<form id="n-f"><label for="n-n">Your name</label><div class="n-row"><input id="n-n" maxlength="30" autocomplete="given-name" enterkeyhint="go"><button class="solid">Start</button></div><p id="n-s" role="status">Everyone who plays sees it in the results.${mine().was?' They’ll also say that somebody else played on this device.':''}</p></form>`}
<ul class="n-how"><li>Play whenever you like, on your own. You can stop and carry on later on this device.</li><li>${l.show==='end'?'The answers come at the end.':'The answer comes after each question.'} Skip any question and it comes back at the end.</li>${l.until?`<li>It’s open until ${esc(when(l.until))}.</li>`:''}${others.length?`<li>${esc(and(others))} ${p.length+l.more===1?'has':'have'} finished. You’ll see how they did when you have.</li>`:''}</ul>`);
  const go=e.querySelector('#n-go'),f=e.querySelector('#n-f');
  if(go){go.onclick=play;go.focus();e.querySelector('#n-not').onclick=next_;return}
  const i=e.querySelector('#n-n'),s=e.querySelector('#n-s');i.value=mine().was?'':QZ.name.get();if(!matchMedia('(pointer:coarse)').matches)i.focus();
  f.onsubmit=async x=>{
    x.preventDefault();const n=i.value.trim(),b=f.querySelector('button');if(!n){s.textContent='Type a name first.';return i.focus()}
    b.disabled=true;let o;try{o=await ask('start',{n,was:mine().was})}catch{b.disabled=false;s.textContent='That didn’t get through. Check your connection and try again.';return}
    if(o.me){if(!mine().was)QZ.name.set(n);keep({me:o.me,was:mine().was});try{LOOK=await ask('look')}catch{return lost(boot)}if(LOOK.you)return play();return boot()}
    b.disabled=false;if(o.error==='month')return void(s.textContent=`New quizzes can’t begin until ${new Date(o.until).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}: this month’s allowance is used up. Quizzes that have begun go on.`);s.textContent=({name:'That name can’t be used. Try another.',fast:'A lot of people have just started from here. Try again in ten minutes.',full:'This quiz is full: 300 people are playing.',shut:'It has just closed.',locked:'The quiz is locked just now. Try again when it’s over.'})[o.error]||'That didn’t work. Try again.';
  };
}
// Ends the quiz where it is, for someone who hasn't finished, and shows how they did
async function end(){try{await ask('done');LOOK=await ask('look')}catch{return lost(end)}play()}
function play(){const box=document.createElement('div');box.className='n-play';BOX.replaceChildren(box);ui=QZ.solo(box,source())}
function source(){
  const l=LOOK,ids=l.rounds.map(r=>r.ids.join()).join('|'),idOf=(r,q)=>l.rounds.find(x=>x.id===r).ids[q];
  // What the service refuses. A quiz that has changed or closed meanwhile opens again as it is now
  const got=async(op,b)=>{const o=await ask(op,b);if(!o.error)return o;if(o.error==='shut'){setTimeout(end);return new Promise(()=>{})}if(['moved','who','over','none'].includes(o.error)){setTimeout(boot);return new Promise(()=>{})}throw new Error(o.error)};
  // How a mark that depends on everyone who plays is put
  const say=o=>!o.sofar?undefined:o.wait?undefined:o.mark>=1?'That scores, so far.':o.mark>0?undefined:'No points for that one so far.';
  return{code,title:l.title,look:l.theme,me:l.you.n,show:l.show,strict:true,locked:l.you.locked,rounds:l.rounds.map((r,i)=>({id:r.id,name:r.name||`Round ${i+1}`,ask:r.ask,c:r.c,art:r.art,rules:r.rules||{},n:r.n})),
    of:(r,q)=>l.rounds.find(x=>x.id===r).of[q],
    next:(r,q)=>got('next',{r,q,id:idOf(r,q)}),more:async(r,q,stage,v)=>{const {d,stage:s}=await got('more',{r,q,id:idOf(r,q),stage,v});return{d,stage:s}},
    // Where answers come straight after their questions, a wrong guess isn't the end of one
    ...(l.show==='end'?{}:{guess:async(r,q,v)=>got('guess',{r,q,id:idOf(r,q),v})}),
    answer:async(r,q,v)=>{const o=await got('answer',{r,q,id:idOf(r,q),v});if(o.had!==undefined)QZ.seen.add(o.had);return l.show==='end'?{}:{...o,say:o.late?'Too late for that one.':say(o)}},
    done:async()=>{const o=await got('done');TABLE=o.results;const me=TABLE.table.find(t=>t.you),n=TABLE.table.length;return{points:o.points,of:o.of,review:o.review,...(me?.wait?{extra:`${many(me.wait,'answer')} of yours ${me.wait===1?'is':'are'} waiting for the quizmaster to mark.`}:n>1&&me?{extra:`You’re ${nth(me.no)} of the ${n} who have finished.`}:{extra:'You’re the first to finish.'})}},
    save:s=>keep({...mine(),ids,s}),load:()=>{const m=mine();return m.ids===ids?m.s:null},leave:()=>boot(),
    acts:()=>[...(l.shut?[]:[{t:'Send it to someone',main:true,go:send},{t:'Someone else’s turn',go:next_}]),{t:'Make your own quiz',go:()=>{location.href='./#make'}}],end:box=>results(box)};
}
async function send(say){
  const t=`${LOOK.title}: ${many(LOOK.n,'question')}. Play it whenever you like, then see how we all did.\n${link()}`;
  if(TV)return say(`On a phone, open ${link().replace(/^https?:\/\//,'')}`);
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:t});return say('Sent')}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);say('Copied. Paste it wherever you like.')}catch{say(link())}
}
// Everyone's results, under a player's own score. The box for a line to the others is left out while messages are off: `typed` is false in the results, or the service says so of one that was sent
let refused=false;
function results(box){
  const draw=()=>{
    const T=TABLE,me=T.table.find(t=>t.you),solo_=T.table.length<2,q=(h,x)=>x?`<div><h3>${h}</h3><p>${esc(x.q)}</p><p><b>${esc(x.a)}</b></p><p>${x.share}% right</p></div>`:'';
    box.innerHTML=`<section class="n-res"><h2>${solo_?'You’re the first':'Everyone so far'}</h2><ol>${T.table.map(p=>`<li class="${p.you?'n-me':''}"><i>${p.no}</i><span><b>${esc(p.n)}</b>${p.say?`<q>${esc(p.say)}</q>`:''}${shared(p)}</span><strong>${num(p.points)}${p.wait?`<small>${p.wait} to mark</small>`:''}</strong></li>`).join('')}</ol>
${T.playing.length?`<p class="n-on">Still playing: ${esc(and(T.playing.length>8?[...T.playing.slice(0,8),`${T.playing.length-8} more`]:T.playing))}</p>`:''}
${T.typed===false||refused?refused?'<p class="n-on" role="status">Your line wasn’t sent, as messages are off.</p>':'':`<form><label for="n-say">${me?.say?'Your line for the others':'Leave a line for the others'}</label><div class="n-row"><input id="n-say" maxlength="140" autocomplete="off" enterkeyhint="send" value="${esc(me?.say||'')}"><button class="solid">${me?.say?'Change it':'Leave it'}</button></div><p role="status">Only people who have finished can read it, so you can mention the answers.</p></form>`}
${T.hard||T.wrong.length?`<div class="n-facts">${q('The hardest question',T.hard)}${q('The easiest question',T.easy)}${T.wrong.length?`<div class="n-wide"><h3>The best wrong answers</h3><ul>${T.wrong.map(w=>`<li><b>${esc(w.t)}</b> <span>${esc(w.q)} It was ${esc(w.a)}.${w.k>1?` ${w.k} people said it.`:''}</span></li>`).join('')}</ul></div>`:''}</div>`:''}
<p class="n-on">Come back to this page to see how others do.</p></section>`;
    const f=box.querySelector('form');if(!f)return;const s=f.querySelector('[role=status]'),i=f.querySelector('input');
    f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;try{const o=await ask('say',{t:i.value});if(o.error==='off'){refused=true;return draw()}if(o.error)throw 0;TABLE=o;draw();box.querySelector('[role=status]').textContent=i.value.trim()?'It’s there for everyone who finishes.':'Taken away.'}catch{b.disabled=false;s.textContent='That didn’t get through. Try again.'}};
  };
  draw();clearInterval(results.t);results.t=setInterval(async()=>{if(!box.isConnected)return clearInterval(results.t);if(document.hidden||box.contains(document.activeElement)&&isTyping())return;const o=await ask('results').catch(()=>null);if(o?.table&&box.isConnected&&!(box.contains(document.activeElement)&&isTyping())&&JSON.stringify(o)!==JSON.stringify(TABLE)){TABLE=o;draw()}},45000);
}

// ---- For quizmasters
let H=null,open_={},sure='';
const face=m=>m===null||m===undefined?'to mark':m>=1?'right':m>0?'partly right':'wrong';
const marks=(d,m,fixed)=>`<span class="n-m" role="group" aria-label="Mark">${[[1,'Right'],[.5,'Half'],[0,'Wrong']].map(([v,t])=>`<button type="button" data-a="mark" ${d} data-m="${v}" aria-pressed="${m===v}">${t}</button>`).join('')}${fixed?`<button type="button" data-a="mark" ${d} data-m="">As it was</button>`:''}</span>`;
async function host(op='host',b={},focus){
  let o;try{o=await ask(op,b)}catch{if(!H)return lost(()=>host());const s=document.getElementById('n-note');if(s)s.textContent='That didn’t get through. Try again.';return}
  if(o.error)return words('This link doesn’t open a quiz','It may have been changed. Open your quiz from your own list.','<a class="n-b" href="./">Go to your quizzes</a>');
  H={...H,person:undefined,question:undefined,...o};drawHost(focus);
}
function drawHost(focus){
  if(!H.title){H.title='Results'}LOOK=LOOK||{theme:'classic'};const a=document.activeElement?.closest?.('[data-k]')?.dataset.k,y=BOX.querySelector('.n-page')?.scrollTop||0,h=H,all=(h.done||[]).length+(h.playing||[]).length;
  if(h.total===undefined)return void(page(`<h1 tabindex="-1">${esc(h.title)}</h1><p class="n-big">It isn’t open for playing any time. Open it on the quiz’s page Invite people.</p><a class="n-b" href="edit.html?at=share#${code}-${KEY.toLowerCase()}">Open the quiz</a>`,'n-host'));
  const check=new Map();for(const c of h.check){const k=c.id+'\n'+c.v.trim().toLowerCase(),o=check.get(k)||{...c,who:[]};o.who.push(c.n);check.set(k,o)}
  const row=p=>`<li><button type="button" class="n-row_" data-a="person" data-p="${p.id}" data-k="p${p.id}" aria-expanded="${open_.p===p.id}"><i>${p.no||''}</i><span><b>${esc(p.n)}</b>${p.say?`<q>${esc(p.say)}</q>`:''}${shared(p)}${p.knew?`<small class="n-same">${many(p.knew,'answer')} had been shown on it before ${esc(p.n)} started</small>`:''}</span><strong>${num(p.points)}${p.done?p.wait?`<small>${p.wait} to mark</small>`:'':`<small>${p.k} of ${h.total}</small>`}</strong></button>${open_.p===p.id&&h.person?.id===p.id?`<div class="n-in"><div class="n-row">${p.say?`<button type="button" data-a="unsay" data-p="${p.id}">Take down the message</button>`:''}${h.boss?sure===p.id?`<button type="button" class="n-del" data-a="remove" data-p="${p.id}" data-k="sure">Delete ${esc(p.n)} and every answer</button><button type="button" data-a="no">Keep</button>`:`<button type="button" data-a="sure" data-p="${p.id}" data-k="s${p.id}">Take ${esc(p.n)} out</button>`:''}</div><ol class="n-ans">${h.person.l.map(x=>`<li><p>${esc(x.t||x.round)}</p><p>${x.v?`Said <b>${esc(x.v)}</b>`:'No answer'}. It’s <b>${esc(x.a)}</b>.</p>${x.v?marks(`data-id="${x.id}" data-p="${p.id}" data-k="${x.id}${p.id}"`,x.mark,x.fixed):''}</li>`).join('')||'<li><p>Nothing answered in your rounds yet.</p></li>'}</ol></div>`:''}</li>`;
  const e=page(`<div class="n-top"><a href="edit.html?at=share#${code}-${KEY.toLowerCase()}">Back to the quiz</a><button type="button" data-a="copy" data-k="copy">Copy the link</button></div>
<h1 tabindex="-1">Results: ${esc(h.title)}</h1><p class="n-big">${h.on&&!h.shut?h.until?`Open until ${esc(when(h.until))}.`:'Open, with no closing date.':h.until&&h.until<Date.now()?`Closed on ${esc(when(h.until))}.`:'Closed.'} ${all?`${many(h.done.length,'person has','people have')} finished${h.playing.length?`, and ${h.playing.length} ${h.playing.length===1?'is':'are'} part of the way`:''}.`:'Nobody has played yet.'}</p><p id="n-note" role="status">${h.behind?'You’ve changed the quiz since, but something in it isn’t finished. People play it as it was until it is.':''}</p>
${check.size?`<section><h2>For you to mark</h2><p>One mark counts for everyone who says the same.</p><ol class="n-ans">${[...check.values()].slice(0,40).map(c=>`<li><p>${esc(c.t)} It’s <b>${esc(c.a)}</b>.</p><p><b>${esc(c.v)}</b> <small>${esc(and(c.who.slice(0,4)))}${c.who.length>4?` and ${c.who.length-4} more`:''}</small></p>${marks(`data-id="${c.id}" data-v="${esc(c.v)}" data-k="c${c.id}${esc(c.v)}"`,null)}</li>`).join('')}</ol></section>`:''}
${all?`<section><h2>Who has played</h2><p>Open a name to see the answers and change a mark.</p><ol class="n-tab">${h.done.map(row).join('')}${h.playing.map(row).join('')}</ol></section>`:''}
${all?`<section><h2>The questions</h2><p>${h.hard?`Hardest: ${esc(h.hard.q)} `:''}${h.easy?`Easiest: ${esc(h.easy.q)}`:''}</p><ol class="n-tab">${h.qs.map(q=>q.hid?`<li class="n-hid"><span>${esc(q.round)}, question ${q.i+1}</span><strong>${q.n?q.share+'%':''}</strong></li>`:`<li><button type="button" class="n-row_" data-a="question" data-id="${q.id}" data-k="q${q.id}" aria-expanded="${open_.q===q.id}"><span><b>${esc(q.t||`${q.round}, question ${q.i+1}`)}</b><small>${esc(q.a)}</small></span><em style="--w:${q.share/100}" aria-hidden="true"></em><strong>${q.n?q.share+'%':'–'}<small>right</small></strong></button>${open_.q===q.id&&h.question?.id===q.id?`<ol class="n-ans n-in">${h.question.l.map(x=>`<li><p><b>${esc(x.v||'No answer')}</b> <small>${esc(and(x.n.slice(0,6)))}${x.n.length>6?` and ${x.n.length-6} more`:''}</small> <span class="n-f">${face(x.mark)}</span></p>${x.v?marks(`data-id="${q.id}" data-v="${esc(x.v)}" data-k="w${q.id}${esc(x.v)}"`,x.mark,x.fixed):''}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol></section>`:''}
${h.wrong.length?`<section><h2>The best wrong answers</h2><p>Players see the first five when they finish, without names.</p><ol class="n-ans">${h.wrong.map(w=>`<li><p><b>${esc(w.t)}</b> <small>${esc(w.q)} It’s ${esc(w.a)}.${w.k>1?` ${w.k} people.`:''}</small></p><button type="button" data-a="hide" data-key="${esc(w.key)}" data-k="h${esc(w.key)}">Leave it out</button></li>`).join('')}</ol></section>`:''}
${all&&h.boss?`<section><p>Names, answers and messages are deleted ${h.stay} days after the last person plays.</p><div class="n-row">${sure==='all'?'<button type="button" class="n-del" data-a="empty" data-k="sure">Delete everyone’s results</button><button type="button" data-a="no">Keep them</button>':'<button type="button" data-a="sure" data-p="all" data-k="sall">Delete the results now</button>'}</div></section>`:''}`,'n-host');
  BOX.querySelector('.n-page').scrollTop=y;const to=focus||a,l=to?[...e.querySelectorAll('[data-k]')]:[],f=l.find(x=>x.dataset.k===to&&x.getAttribute('aria-pressed')==='true')||l.find(x=>x.dataset.k===to)||(/^c/.test(to||'')&&to!=='copy'?l.find(x=>/^c/.test(x.dataset.k)&&x.dataset.m)||e.querySelector('h1'):null);f?.focus({preventScroll:true});
  e.onclick=async x=>{
    const b=x.target.closest('[data-a]');if(!b)return;const d=b.dataset,A=d.a,keepOpen=()=>open_.p?['person',{p:open_.p}]:open_.q?['question',{id:open_.q}]:['host',{}];
    if(A==='copy'){try{await navigator.clipboard.writeText(link());b.textContent='Copied'}catch{b.textContent=link()}return}
    if(A==='sure'){sure=d.p;return drawHost('sure')}if(A==='no'){const was=sure;sure='';return drawHost(was==='all'?'sall':'s'+was)}
    if(A==='person'||A==='question'){const k=A==='person'?'p':'q',v=d.p||d.id,on=open_[k]===v;open_=on?{}:{[k]:v};sure='';return on?drawHost(d.k):host(A,{[k==='p'?'p':'id']:v},d.k)}
    b.closest('.n-m')?.querySelectorAll('button').forEach(z=>{z.disabled=true});
    if(A==='mark'){try{await ask('mark',{id:d.id,...(d.p?{p:d.p}:{v:d.v}),m:d.m===''?null:+d.m})}catch{const s=document.getElementById('n-note');s.textContent='That didn’t get through. Try again.';s.scrollIntoView({block:'center'});return}return host(...keepOpen(),d.k)}
    if(A==='remove'||A==='empty'){sure='';open_={}}
    try{await ask(A,{p:d.p,key:d.key})}catch{return host()}host(...keepOpen());
  };
}
async function hostBoot(){
  try{const r=await fetch(`${API}/api/quiz?code=${code}`,{headers:{authorization:'Bearer '+KEY.toLowerCase()}});if(r.status===403)return words('This link doesn’t open a quiz','It may have been changed. Open your quiz from your own list.','<a class="n-b" href="./">Go to your quizzes</a>');const o=await r.json();QZ.pass(code,o.files);LOOK={theme:o.quiz.look||o.quiz.theme,title:o.quiz.title};H={title:o.quiz.title,boss:o.role==='main'};document.title=`Results: ${o.quiz.title}`}catch{return lost(hostBoot)}
  await host();setInterval(()=>{if(document.hidden||sure||isTyping()||!H||BOX.querySelector('#n-re'))return;open_.p?host('person',{p:open_.p}):open_.q?host('question',{id:open_.q}):host()},30000);
}
addEventListener('hashchange',()=>location.reload());
if(TV)window.quizBack=()=>ui?.back()||false;
if(!code)words('This link isn’t complete','Open it again from the message it came in.');else if(KEY)hostBoot();else boot();
}
