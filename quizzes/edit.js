// The editor: the quiz's settings, rounds and questions, saved as they're changed
(async()=>{
const $=i=>document.getElementById(i),{esc,API,THEMES,theme,media,each,filled,art,ART_NAMES}=QZ,{plan,partName,name}=QZ.order;
const [,CODE,KEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t},auth={authorization:'Bearer '+KEY};
if(!CODE)return stop('Open this page from <a href="./">the front page</a>, with your quizmaster’s code.');
let Z,rev;
try{
  const r=await fetch(`${API}/api/quiz?code=${CODE}`,{headers:auth});
  if(r.status===403)return stop('That quizmaster’s code doesn’t open a quiz. <a href="./">Go to the front page</a>');
  const o=await r.json();rev=o.rev;
  const d=QZ.blank(o.quiz.title||'Quiz',o.quiz.theme||'party');Z={...d,...o.quiz};for(const k of ['intro','interval','prank','win'])Z[k]={...d[k],...o.quiz[k]};
  Z.rounds=(Z.rounds||[]).map(r=>({...QZ.blankR(0),...r}));
}catch{return stop('That didn’t get through. Check your connection and reload the page.')}
let at='look',back=[],sel=null,withAnswer=false,filmList=null;

// ---- Saving, a moment after each change
let timer,saving=false,again=false,titled=false,stuck=false;
const status=(t,bad)=>{$('saved').textContent=t;$('saved').className=bad?'bad':''};
function changed(){if(stuck)return;status('Saving…');clearTimeout(timer);timer=setTimeout(push,700);todo()}
async function push(){
  if(stuck)return;if(saving){again=true;return}
  saving=true;again=false;
  try{
    const r=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'PUT',headers:auth,body:JSON.stringify({quiz:Z,rev,titled})}),o=await r.json();
    if(r.status===409){stuck=true;status('This quiz was changed on another device. Reload the page to carry on from there.',true)}
    else if(o.rev){rev=o.rev;titled=false;if(!again)status('Saved')}
    else throw 0;
  }catch{status('Not saved. Trying again…',true);clearTimeout(timer);timer=setTimeout(push,4000)}
  saving=false;if(again)push();
}
addEventListener('beforeunload',e=>{if($('saved').textContent!=='Saved'&&$('saved').textContent)e.preventDefault()});
// Taking something out, moving or adding a list can be undone
function step(){back.push(JSON.stringify([Z,at]));if(back.length>40)back.shift();$('undo').hidden=false}
$('undo').onclick=()=>{const b=back.pop();if(!b)return;[Z,at]=JSON.parse(b);$('undo').hidden=!back.length;$('title').value=Z.title;sel=null;draw();changed()};

// ---- Preview
const ch=new BroadcastChannel(`quiz-maker-${CODE}/edit`);let frame=null,clipAt=0;
const slim=m=>m?{k:m.k,id:m.id,from:m.from,len:m.len}:undefined,isClip=m=>m&&m.k!=='pic';
ch.onmessage=e=>{if(e.data.hello&&frame)ch.postMessage({frame})};
function see(f){frame={v:1,title:Z.title,theme:Z.theme,...f};ch.postMessage({frame})}
const roundOf=()=>Z.rounds.find(r=>r.id===at);
function look(){
  const r=roundOf(),T=theme(Z.theme);let bar='';
  if(r){
    const i=Z.rounds.indexOf(r),c=T.pal[(r.c|0)%10],top=`${i+1}. ${r.name||'Round '+(i+1)}`,q=sel&&(sel.g==='bonus'?r.bonus:r[sel.g]?.[sel.i]);
    if(q){
      const b=sel.g==='bonus',m=withAnswer&&q.am?q.am:media(q);
      see({k:'q',c:b?[T.cur[0],'#ffffff']:c,top:b?`Bonus question ${i+1}`:top,i:sel.i,eg:b?'Bonus question':sel.g==='eg'?'Example':undefined,t:q.t||(b?'What is it?':r.ask||''),m:slim(media(q)),am:withAnswer?slim(q.am):undefined,ans:withAnswer?{a:q.a,...(q.n?{n:q.n}:{})}:undefined,...(isClip(m)?{clip:{m:slim(m),play:clipAt}}:{})});
      bar=`<button data-b="q" aria-pressed="${!withAnswer}">Question</button><button data-b="a" aria-pressed="${withAnswer}">With the answer</button>${isClip(m)?`<button data-b="play">${clipAt?'Stop':'Play'}</button>`:''}`;
    }else see({k:'title',c,p:`Round ${i+1}`,h:r.name||`Round ${i+1}`,art:r.art});
  }else if(at==='intro'||at==='extras'){
    const R=QZ.ready(Z).rounds,cfg={...Z.intro,rounds:(R.length?R:Z.rounds).map((r,i)=>({n:r.name||`Round ${i+1}`,c:T.pal[(r.c|0)%10],a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length};
    if(showing==='intro')see({k:'intro',at:showAt,cfg});
    else if(showing==='win')see({k:'win',at:showAt,win:[['The Winners'],['Runners-up'],['Third Place']],cfg});
    else if(showing==='hal')see({k:'hal',at:showAt,name:Z.prank.name,want:Z.prank.want});
    else if(showing==='late'||at==='extras')see({k:'interval',title:Z.interval.title,pic:Z.interval.pic,end:showing==='late'?showAt:Date.now()+Z.interval.mins*60000,lines:heckles()});
    else see({k:'hold'});
    bar=at==='intro'?`<button data-b="intro">${showing==='intro'?'Stop':'Play the opening show'}</button>`:`<button data-b="late">${showing==='late'?'Back to the countdown':'Show the heckles'}</button><button data-b="hal">${showing==='hal'?'Stop':'Play the pretend restart'}</button><button data-b="win">${showing==='win'?'Stop':'Play the winners’ show'}</button>`;
  }else see({k:'hold'});
  $('pvbar').innerHTML=bar;
}
let showing='',showAt=0;
$('pvbar').onclick=e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;if(b==='q'||b==='a'){withAnswer=b==='a';clipAt=0}else if(b==='play')clipAt=clipAt?0:Date.now();else{showing=showing===b?'':b;showAt=Date.now()}look()};
const heckles=()=>(Z.interval.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',`${Z.interval.mins} minutes`).replaceAll('{time}',`${Z.interval.mins} minutes`));

// ---- Side list
const SETS=[['look','Name and look'],['how','How it runs'],['intro','Opening show'],['extras','Interval and extras'],['file','Copies and deleting']];
function side(){
  const T=theme(Z.theme);
  $('sets').innerHTML=SETS.map(([k,n])=>`<button data-at="${k}" ${at===k?'aria-current="true"':''}>${n}</button>`).join('');
  $('rounds').innerHTML=Z.rounds.map((r,i)=>{const c=T.pal[(r.c|0)%10],n=r.q.filter(filled).length;return `<li><button data-at="${r.id}" ${at===r.id?'aria-current="true"':''}><i style="--c:${c[0]};--t:${c[1]}">${i+1}</i><span>${esc(r.name||'Untitled round')}<small>${n} ${n===1?'question':'questions'}${r.bonus&&filled(r.bonus)?' and a bonus':''}</small></span></button></li>`}).join('');
}
// What's still missing, in words
function gaps(){
  const g=[];
  Z.rounds.forEach((r,i)=>{
    const l=r.q.filter(filled),no=l.filter(q=>!q.a.trim()).length,blank=l.filter(q=>!q.t.trim()&&!media(q)).length,n=r.name||`Round ${i+1}`;
    if(!l.length&&!filled(r.bonus))g.push(`${n} has no questions, so it will be left out.`);
    if(no)g.push(`${n}: ${no} ${no===1?'question has':'questions have'} no answer.`);
    if(blank)g.push(`${n}: ${blank} ${blank===1?'answer has':'answers have'} no question.`);
    if(filled(r.bonus)&&!r.bonus.a.trim())g.push(`${n}: the bonus question has no answer.`);
  });
  return g;
}
function todo(){const g=gaps();$('todo').innerHTML=g.length?`<b>Still to finish</b><br>${g.map(esc).join('<br>')}`:''}
$('side').onclick=e=>{const b=e.target.closest('[data-at]');if(b)open(b.dataset.at)};
function open(k){at=k;sel=null;withAnswer=false;clipAt=0;showing='';draw();$('main').scrollTop=0;if(innerWidth<=760)$('main').scrollIntoView()}
$('addr').onclick=()=>{step();const r=QZ.blankR(Z.rounds.length);Z.rounds.push(r);changed();open(r.id);$('main').querySelector('input')?.focus()};

// ---- Pages
const F=(label,path,o={})=>`<div class="f"><label for="f-${path}">${label}</label>${o.area?`<textarea id="f-${path}" data-f="${path}" rows="${o.rows||3}" placeholder="${esc(o.ph||'')}">${esc(o.v)}</textarea>`:`<input id="f-${path}" data-f="${path}" value="${esc(o.v)}" maxlength="${o.max||80}" autocomplete="off" placeholder="${esc(o.ph||'')}" ${o.type?`type="${o.type}" min="${o.min}" max="${o.top}"`:''}>`}${o.hint?`<small>${o.hint}</small>`:''}</div>`;
const tick=(path,on,b,s)=>`<label class="tick"><input type="checkbox" data-f="${path}" ${on?'checked':''}><span><b>${b}</b><span>${s||''}</span></span></label>`;
const radio=(path,v,l)=>`<div class="pick">${l.map(([k,b,s])=>`<label><input type="radio" name="${path}" data-f="${path}" value="${k}" ${String(v)===String(k)?'checked':''}><span><b>${b}</b><span>${s}</span></span></label>`).join('')}</div>`;
function order(){
  const z=QZ.ready(Z);if(!z.rounds.length)return'<p class="hint">Add some questions to see the running order.</p>';
  const P=plan(z);return `<table>${[...new Set(P.map(g=>g.part))].map(n=>`<tr><td><b>${partName(z,P,n)}</b></td><td>${P.filter(g=>g.part===n).map(g=>esc(name(z,g))).join(', then ')}</td></tr>`).join('')}</table>`;
}
const PAGES={
  look:()=>`<h1>Name and look</h1><div class="looks">${Object.entries(THEMES).map(([k,t])=>`<button data-theme-k="${k}" aria-pressed="${Z.theme===k}" style="--a:${t.join[0]};--d:${t.join[1]}"><em style='font-family:${t.fam};font-size:${27*t.fs}px'>${t.n}</em><span>${t.pal.map(p=>`<i style="--c:${p[0]}"></i>`).join('')}</span></button>`).join('')}</div><p class="hint" style="margin-top:14px">The look sets the lettering, the colours for each round, the holding page and the opening show. The name is at the top of this page.</p>`,
  how:()=>`<h1>How it runs</h1><fieldset><legend>How teams answer</legend>${radio('answers',Z.answers,[['paper','On paper','You type in the points after marking.'],['phones','On their phones','Teams type answers. Matching ones are ticked for you, and you check the rest.']])}</fieldset>${tick('cams',Z.cams,'Cameras and talking on the quiz page','Everyone can see and hear each other, so you don’t need Zoom. You mute and unmute the players. Each person chooses whether to turn on their camera and microphone.')}<p class="hint" id="vid" role="status">Checking the video service…</p><fieldset><legend>When you go through the answers</legend>${radio('after',Z.after,[[1,'After every round',''],[2,'After every two rounds',''],[3,'After every three rounds',''],[0,'All at the end','']])}</fieldset><div class="sec"><h2>Running order</h2><div id="ord">${order()}</div></div>`,
  intro:()=>{const i=Z.intro;return `<h1>Opening show</h1>${tick('intro.on',i.on,'Start with the opening show','Curtains, music and every round’s name. About 35 seconds, plus any opening words.')}${F('Opening words, before the music','intro.quiet',{area:1,rows:4,v:(i.quiet||[]).join('\n'),ph:'Tonight’s quiz is for Gran,\nwho never once let us win…\nfun!',hint:'One line for each screen, up to six. A short last line, such as “fun!”, bursts out in big letters. Leave it empty to go straight to the music.'})}${F('Who’s here','intro.names',{v:(i.names||[]).join(' | '),max:200,ph:'Griffiths, | Foleys, | Loughlins…',hint:'After “Ladies and gentlemen”. Put | between them and each pops up in turn.'})}${F('Then','intro.late',{v:i.late,hint:'Leave it empty to skip it.'})}<div class="two">${F('Line above the big word','intro.top',{v:i.top,max:40})}${F('The big word','intro.word',{v:i.word,max:12})}${F('Under it','intro.year',{v:i.year,max:12,ph:'2027'})}${F('Last line','intro.end',{v:i.end,max:40})}</div><p class="hint" style="margin-bottom:8px">The show counts your rounds, questions and bonus questions, then finishes with this:</p><div class="two">${F('Number','intro.n',{v:i.n,max:6})}${F('Of what','intro.what',{v:i.what,max:26})}</div>`},
  extras:()=>{const v=Z.interval,p=Z.prank;return `<h1>Interval and extras</h1>${tick('interval.on',v.on,'Have an interval','A countdown on every screen, with a bell at the end.')}<div class="two">${F('What it’s called','interval.title',{v:v.title,max:40,ph:'Cheese and wine'})}${F('Minutes','interval.mins',{v:v.mins,type:'number',min:1,top:99})}</div><fieldset><legend>Picture</legend><div class="pick">${[['tea','Tea and biscuits'],['cheese','Cheese and wine'],['popcorn','Popcorn']].map(([k,n])=>`<label><input type="radio" name="ipic" data-f="interval.pic" value="${k}" ${v.pic===k?'checked':''}><b>${n}</b></label>`).join('')}</div></fieldset><div class="f"><label for="f-ia">When</label><select id="f-ia" data-f="interval.after"><option value="0">Halfway through</option>${Z.rounds.slice(0,-1).map((r,i)=>`<option value="${i+1}" ${+v.after===i+1?'selected':''}>After round ${i+1}${r.name?`, ${esc(r.name)}`:''}</option>`).join('')}</select></div>${F('Heckles when time’s up','interval.lines',{area:1,rows:6,v:(v.lines||[]).join('\n'),hint:'One line each. They take turns, three seconds each, until you carry on. {Time} or {time} becomes the length, such as “Five minutes”.'})}<div class="sec"><h2>Pretend restart</h2>${tick('prank.on',p.on,'Give me the pretend restart button','In the interval, you can pretend to restart the quiz. The computer refuses, sings Daisy Bell and breaks down.')}<div class="two">${F('It says: I’m afraid I can’t do that,','prank.name',{v:p.name,max:30})}${F('Then it says','prank.want',{v:p.want,max:50})}</div></div><div class="sec"><h2>Winners</h2>${tick('win.on',Z.win.on,'Celebrate the winners','Third, second, then the winning team’s name in lights, before the final leaderboard.')}</div>`},
  file:()=>`<h1>Copies and deleting</h1><div class="f"><b>Save a copy as a file</b><small>Holds the questions with their pictures, sounds and clips. Open it from the front page to make another quiz from this one.</small><div class="row"><button id="copy">Save a copy</button><span id="copym" role="status"></span></div></div><div class="f"><b>Delete this quiz</b><small>Its codes stop working and its questions, pictures and scores are removed for good. Save a copy first if you might want it again.</small><div class="row"><button id="kill" class="del">Delete the quiz</button></div></div>`
};
const mediaBox=(q,g,i)=>{const m=media(q);return m?`<button class="m has" data-m="${g}/${i}" aria-label="Change the ${({pic:'picture',sound:'sound',video:'clip',film:'film clip'})[m.k]}">${m.k==='pic'?`<img src="${QZ.src(CODE,m)}" alt="">`:`${({sound:'Sound',video:'Video clip',film:'Film clip'})[m.k]}${m.name?`<br>${esc(m.name).slice(0,28)}`:''}`}</button>`:`<button class="m" data-m="${g}/${i}">Add a picture, sound or clip</button>`};
const card=(q,g,i,n)=>`<div class="q" data-q="${g}/${i}"><b>${g==='q'?i+1:''}</b><div class="in"><textarea rows="1" data-k="t" maxlength="400" placeholder="Question" aria-label="Question">${esc(q.t)}</textarea><input data-k="a" maxlength="160" autocomplete="off" placeholder="Answer" aria-label="Answer" value="${esc(q.a)}"><input data-k="n" maxlength="160" autocomplete="off" placeholder="Extra note with the answer" aria-label="Extra note with the answer" value="${esc(q.n||'')}"></div>${mediaBox(q,g,i)}<div class="t"><label>Points <select data-k="p" aria-label="Points">${[.5,1,2,3,4,5,10].map(p=>`<option ${(+q.p||1)===p?'selected':''}>${p}</option>`).join('')}</select></label><button data-am="${g}/${i}">${q.am?'Change the answer’s picture':'Picture with the answer'}</button>${g==='q'?`<button data-up="${i}" ${i?'':'disabled'} aria-label="Move question ${i+1} up">Up</button><button data-dn="${i}" ${i<n-1?'':'disabled'} aria-label="Move question ${i+1} down">Down</button>`:''}<button data-x="${g}/${i}" class="del">Remove</button></div></div>`;
function roundPage(r){
  const i=Z.rounds.indexOf(r),T=theme(Z.theme),c=T.pal[(r.c|0)%10];
  return `<h1>Round ${i+1}</h1>${F('Name of the round','name',{v:r.name,max:60,ph:'Food and drink'})}
<fieldset><legend>Colour</legend><div class="sw">${T.pal.map((p,k)=>`<button data-c="${k}" aria-label="Colour ${k+1}" aria-pressed="${k===(r.c|0)%10}" style="--c:${p[0]};--t:${p[1]}">Aa</button>`).join('')}</div></fieldset>
<details class="f"><summary><b>Picture for the round: ${ART_NAMES[r.art]||''}</b></summary><div class="sw icons" style="--c:${c[0]};margin-top:8px">${ART_NAMES.map((n,k)=>`<button data-art="${k}" aria-label="${n}" title="${n}" aria-pressed="${k===r.art}">${art(k)}</button>`).join('')}</div></details>
<fieldset><legend>How you ask it</legend>${radio('show',each(r)?'each':r.show,[['theme','Read the questions out','Players see only the name of the round, unless you choose to show the questions.'],['each','Show one question at a time','Always used when a question has a picture, sound or clip.']])}</fieldset>
${tick('late',r.late,'Keep this round open to the end','Players can look back at its questions during the quiz, and you give the answers before the final scores.')}
<div class="sec"><h2>Questions</h2>${r.q.some(media)||r.ask?F('Question for pictures or clips that have none of their own','ask',{v:r.ask,max:120,ph:'Who is this?'}):''}<div id="qs">${r.q.map((q,k)=>card(q,'q',k,r.q.length)).join('')}</div><div class="row"><button id="addq" class="solid">Add a question</button><button id="paste">Paste in a list</button><button id="many">Add several pictures</button><input id="manyf" type="file" accept="image/*" multiple hidden><span id="manym" role="status"></span></div></div>
<div class="sec"><h2>Examples</h2><p class="hint">Shown before the questions, with a button to reveal the answer. Useful for puzzles.</p>${r.eg.map((q,k)=>card(q,'eg',k)).join('')}<div class="row"><button id="addeg">Add an example</button></div></div>
<div class="sec"><h2>Bonus question after this round</h2><p class="hint">One extra question on its own screen, such as naming a film from a clip. Bonus points have their own column in the scores.</p>${r.bonus?card(r.bonus,'bonus',0):'<div class="row"><button id="addb">Add a bonus question</button></div>'}</div>
<div class="row sec"><button data-rup ${i?'':'disabled'}>Move round up</button><button data-rdn ${i<Z.rounds.length-1?'':'disabled'}>Move round down</button><button id="dupr">Copy this round</button><button id="delr" class="del">Remove this round</button></div>`;
}
function draw(){const r=roundOf();if(!r&&!PAGES[at])at='look';$('main').innerHTML=r?roundPage(r):PAGES[at]();side();look();todo();video()}
let vidSays;
async function video(){
  if(!$('vid'))return;
  if(!vidSays)try{
    const v=await(await fetch(`${API}/api/video?code=${CODE}`,{headers:auth})).json();
    vidSays=v.video==='on'?'Video service: ready.':v.video==='off'?`Video service: not switched on. ${!v.id&&!v.secret?'The App ID and App Secret are':v.id?'The App Secret is':'The App ID is'} missing.`:v.video?`Video service: Cloudflare refused the App ID and App Secret (${v.why}).`:'';
  }catch{}
  if($('vid'))$('vid').textContent=vidSays||'The video service couldn’t be checked.';
}
const find=p=>{const [g,i]=p.split('/'),r=roundOf();return g==='bonus'?r.bonus:r[g][+i]};
// Redraws the page without losing the place
function redraw(focus){const s=$('main').scrollTop;draw();$('main').scrollTop=s;if(focus)$('main').querySelector(focus)?.focus()}

$('main').addEventListener('input',e=>{
  const t=e.target,f=t.dataset.f,k=t.dataset.k,r=roundOf();
  if(k){const q=find(t.closest('[data-q]').dataset.q);if(k==='p')q.p=+t.value;else q[k]=t.value;changed();side();look();return}
  if(!f)return;
  let v=t.type==='checkbox'?t.checked:t.value;
  if(f==='intro.quiet'||f==='interval.lines')v=v.split('\n');
  if(f==='intro.names')v=v.split('|').map(x=>x.trim()).filter(Boolean);
  if(['after','interval.after'].includes(f))v=+v;
  if(f==='interval.mins'){v=Math.round(+v);if(!(v>=1&&v<=99))return}
  if(r)r[f]=v;else{const [a,b]=f.split('.');if(b)Z[a][b]=v;else Z[a]=v}
  changed();side();if(f!=='intro.quiet'||showing!=='intro')look();if($('ord'))$('ord').innerHTML=order();
});
$('main').addEventListener('focusin',e=>{const q=e.target.closest('[data-q]');if(!q)return;const [g,i]=q.dataset.q.split('/');if(sel&&sel.g===g&&sel.i===+i)return;sel={g,i:+i};withAnswer=false;clipAt=0;look()});
$('main').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.dataset.k)return;
  const p=e.target.closest('[data-q]').dataset.q,[g,i]=p.split('/');e.preventDefault();
  if(e.target.dataset.k==='t')return $('main').querySelector(`[data-q="${p}"] [data-k=a]`).focus();
  if(g!=='q')return;const r=roundOf();if(+i===r.q.length-1){r.q.push(QZ.blankQ());changed();redraw()}
  $('main').querySelector(`[data-q="q/${+i+1}"] [data-k=t]`)?.focus();
});
$('main').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,r=roundOf(),move=(l,i,j)=>{[l[i],l[j]]=[l[j],l[i]]};
  if(d.themeK){Z.theme=d.themeK;changed();draw()}
  else if(d.c){r.c=+d.c;changed();redraw(`[data-c="${d.c}"]`)}
  else if(d.art){r.art=+d.art;changed();$('main').querySelectorAll('[data-art]').forEach(x=>x.setAttribute('aria-pressed',x===b));look()}
  else if(d.m)pickMedia(d.m,'m');else if(d.am)pickMedia(d.am,'am');
  else if(d.up){step();move(r.q,+d.up,+d.up-1);changed();redraw(`[data-up="${+d.up-1}"]`)}
  else if(d.dn){step();move(r.q,+d.dn,+d.dn+1);changed();redraw(`[data-dn="${+d.dn+1}"]`)}
  else if(d.x){step();const [g,i]=d.x.split('/');if(g==='bonus')r.bonus=null;else r[g].splice(+i,1);sel=null;changed();redraw()}
  else if('rup'in d||'rdn'in d){step();const i=Z.rounds.indexOf(r);move(Z.rounds,i,i+('rup'in d?-1:1));changed();redraw()}
  else if(b.id==='addq'){r.q.push(QZ.blankQ());changed();redraw(`[data-q="q/${r.q.length-1}"] textarea`)}
  else if(b.id==='addeg'){r.eg.push(QZ.blankQ());changed();redraw(`[data-q="eg/${r.eg.length-1}"] textarea`)}
  else if(b.id==='addb'){r.bonus=QZ.blankQ();changed();redraw('[data-q="bonus/0"] textarea')}
  else if(b.id==='dupr'){step();const c=JSON.parse(JSON.stringify(r));c.id=QZ.id();c.name=c.name?c.name+' (copy)':'';Z.rounds.splice(Z.rounds.indexOf(r)+1,0,c);changed();open(c.id)}
  else if(b.id==='delr'){step();const i=Z.rounds.indexOf(r);Z.rounds.splice(i,1);changed();open(Z.rounds[Math.max(0,i-1)]?.id||'look')}
  else if(b.id==='paste')pasteList(r);
  else if(b.id==='many')$('manyf').click();
  else if(b.id==='copy')saveCopy();
  else if(b.id==='kill')dialog(`<h2>Delete “${esc(Z.title)}”?</h2><p>This can’t be undone. The players’ code ${CODE} and your quizmaster’s code stop working.</p><div class="row"><button class="del" id="yes">Delete it for good</button><button data-close>Keep it</button></div>`,()=>{$('yes').onclick=async()=>{const o=await fetch(`${API}/api/quiz?code=${CODE}`,{method:'DELETE',headers:auth}).catch(()=>null);if(!o?.ok){$('yes').textContent='That didn’t work. Try again';return}stuck=true;status('');try{localStorage.setItem('quiz-maker-mine',JSON.stringify(JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]').filter(q=>q.code!==CODE)))}catch{}location.href='./'}});
};

// ---- Dialogs
const dlg=$('dlg');
function dialog(html,then){dlg.innerHTML=html;dlg.showModal();then?.()}
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()};
dlg.addEventListener('close',()=>{dlg.innerHTML=''});
$('codes').onclick=()=>{const u=new URL('./',location.href).href.split('#')[0]+'#'+CODE;dialog(`<h2>Codes</h2><dl><dt>Players go to</dt><dd>${esc(u)}</dd><dt>and the code is</dt><dd>${CODE}</dd><dt>Your quizmaster’s code. Keep it to yourself</dt><dd>${CODE}-${KEY}</dd></dl><div class="row"><button id="cpl" class="solid">Copy players’ link</button><button id="cpq">Copy quizmaster’s code</button><button data-close>Close</button></div>`,()=>{const c=(i,t)=>{$(i).onclick=async()=>{try{await navigator.clipboard.writeText(t);$(i).textContent='Copied'}catch{$(i).textContent='Couldn’t copy'}}};c('cpl',u);c('cpq',`${CODE}-${KEY}`)})};

// Questions pasted from a document or spreadsheet
function parse(text){
  const out=[];
  for(let l of text.replace(/\r/g,'').split('\n')){
    l=l.trim();if(!l)continue;
    const an=/^(?:a|ans|answer)\s*[:.)-]\s*(.+)$/i.exec(l);if(an&&out.length&&!out.at(-1).a){out.at(-1).a=an[1].trim();continue}
    l=l.replace(/^(?:q(?:uestion)?\s*)?\d{1,3}\s*[.):\t-]\s*/i,'').replace(/^q\s*[:.)]\s*/i,'');
    let p=l.split(/\t+|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
    if(p.length===1){const m=/^(.*\?["”’)]?)\s*(?:[-–—:=]\s*)?(\S.*)$/.exec(l);if(m)p=[m[1],m[2]]}
    out.push({t:p[0]||'',a:p[1]||'',n:p[2]||''});
  }
  return out;
}
function pasteList(r){
  dialog(`<h2>Paste in a list</h2><p class="hint">One question on each line, with its answer after a |, after a tab, or straight after the question mark. Two columns copied from a spreadsheet work too.</p><div class="f" style="margin-top:10px"><textarea id="pt" rows="8" aria-label="Questions" placeholder="Which country does halloumi come from? Cyprus&#10;Name the capital of Peru | Lima"></textarea></div><div id="pr"></div><div class="row"><button id="pok" class="solid" disabled>Add them</button><button data-close>Cancel</button></div>`,()=>{
    let l=[];$('pt').focus();
    $('pt').oninput=()=>{l=parse($('pt').value);$('pr').innerHTML=l.length?`<table>${l.slice(0,60).map((q,i)=>`<tr><td>${i+1}</td><td>${esc(q.t)}</td><td>${q.a?`<b>${esc(q.a)}</b>`:'<span class="del">No answer</span>'}</td></tr>`).join('')}</table>`:'';$('pok').disabled=!l.length;$('pok').textContent=l.length?`Add ${l.length} ${l.length===1?'question':'questions'}`:'Add them'};
    $('pok').onclick=()=>{step();r.q=[...r.q.filter(filled),...l];changed();dlg.close();redraw()};
  });
}

// ---- Pictures, sounds and clips
async function upload(blob){
  const go=()=>fetch(`${API}/api/media?code=${CODE}`,{method:'POST',headers:{...auth,'content-type':blob.type.split(';')[0]},body:blob});
  let r=await go(),o=await r.json();
  if(o.error==='full'){
    // Makes room by clearing files the quiz no longer uses
    const used=[...JSON.stringify(Z).matchAll(/"id":"([a-z0-9]{20})"/g)].map(m=>m[1]);
    await fetch(`${API}/api/sweep?code=${CODE}`,{method:'POST',headers:auth,body:JSON.stringify({used})});r=await go();o=await r.json();
  }
  if(!o.id)throw new Error({size:'That file is too big, even after shrinking. Choose a shorter piece.',full:'This quiz is full. Remove some clips first.',type:'That kind of file can’t be used here.'}[o.error]||'That didn’t get through. Try again.');
  return o.id;
}
async function picture(file){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw new Error('That picture couldn’t be opened. Try a JPEG or PNG.')}
  const k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
  return upload(await new Promise(r=>c.toBlob(r,'image/jpeg',.86)));
}
const plain=n=>n.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').replace(/^\d{1,2}[\s.)-]+/,'').trim();
$('main').addEventListener('change',async e=>{
  if(e.target.id!=='manyf')return;const files=[...e.target.files],r=roundOf();if(!files.length||!r)return;
  step();r.q=r.q.filter(filled);let n=0,bad=0;
  for(const f of files){$('manym')&&($('manym').textContent=`Adding ${++n} of ${files.length}…`);try{const id=await picture(f);r.q.push({t:'',a:/^(img|dsc|image|photo|screenshot|pxl)?[\s_-]*\d*$/i.test(plain(f.name))?'':plain(f.name),n:'',m:{k:'pic',id}})}catch{bad++}}
  changed();if(roundOf()===r)redraw();if(bad&&$('manym'))$('manym').textContent=`${bad} couldn’t be added`;
});
// A picture dropped or pasted on a question goes straight in
const card_=e=>e.target.closest?.('[data-q]');
async function put(el,file){const p=el.dataset.q,q=find(p);status('Adding the picture…');try{q.m={k:'pic',id:await picture(file)};changed();redraw()}catch(x){status(x.message,true)}}
$('main').addEventListener('dragover',e=>{if(card_(e)&&[...e.dataTransfer.items].some(i=>i.kind==='file')){e.preventDefault();card_(e).classList.add('drop')}});
$('main').addEventListener('dragleave',e=>card_(e)?.classList.remove('drop'));
$('main').addEventListener('drop',e=>{const c=card_(e),f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}c?.classList.remove('drop')});
$('main').addEventListener('paste',e=>{const c=card_(e),f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(c&&f){e.preventDefault();put(c,f)}});

let tab='pic';
function pickMedia(p,key){
  const q=find(p),had=q[key],tabs=key==='am'?[['pic','Picture']]:[['pic','Picture'],['sound','Sound'],['video','Video clip'],['film','Grifflix film clip']];
  if(key==='am')tab='pic';else if(had)tab=had.k;
  let file=null,url='',busy=false;
  const done=m=>{q[key]=m;if(m)changed();else{delete q[key];changed()}dlg.close();withAnswer=key==='am';redraw()};
  const say=t=>{const s=dlg.querySelector('.say');if(s)s.textContent=t};
  const body=async()=>{
    URL.revokeObjectURL(url);file=null;
    dlg.innerHTML=`<h2>${key==='am'?'Picture with the answer':'Picture, sound or clip'}</h2>${tabs.length>1?`<div class="tabs">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}</div>`:''}<div id="mb"></div><p class="say" role="status"></p><div class="row">${had?'<button id="mx" class="del">Remove what’s there</button>':''}<button data-close>Cancel</button></div>`;
    if(had)$('mx').onclick=()=>{step();done(null)};
    dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(busy)return;tab=b.dataset.tab;body()});
    if(tab==='film'){
      $('mb').innerHTML='<p>Getting the list…</p>';
      try{filmList||=(await(await fetch(`${API}/api/films?code=${CODE}`,{headers:auth})).json()).films}catch{$('mb').innerHTML='<p>The list didn’t load. Close this and try again.</p>';return}
      if(tab!=='film'||!$('mb'))return;
      $('mb').innerHTML=`<video id="fv" controls playsinline hidden></video><div class="films">${filmList.map((f,i)=>`<button data-film="${i}">${esc(f[1])} (${f[2]})<span>${esc(f[3])}</span></button>`).join('')}</div><div class="row"><button id="fok" class="solid" hidden>Use this clip</button></div>`;
      let f=null;
      $('mb').querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{f=filmList[+b.dataset.film];$('fv').hidden=$('fok').hidden=false;$('fv').src=QZ.src(CODE,{k:'film',id:f[0]});$('fv').play().catch(()=>{});$('fok').textContent=`Use ${f[1]}`;$('fv').scrollIntoView({block:'nearest'})});
      $('fok').onclick=()=>{if(!q.t.trim()&&(p.startsWith('bonus')||!roundOf().ask))q.t='Name the film';if(!q.a.trim()){q.a=f[1];q.n=String(f[2])}done({k:'film',id:f[0],name:f[1]})};
      return;
    }
    const kind=({pic:'image/*',sound:'audio/*,video/*',video:'video/*'})[tab];
    $('mb').innerHTML=`<input id="mf" type="file" accept="${kind}" hidden><button id="mc" class="solid">Choose a ${({pic:'picture',sound:'sound or music file',video:'video'})[tab]}</button><div id="mt"></div>`;
    $('mc').onclick=()=>$('mf').click();
    $('mf').onchange=async()=>{
      file=$('mf').files[0];if(!file)return;const k=tab;say('');
      if(k==='pic'){busy=true;say('Adding it…');try{const id=await picture(file);step();done({k:'pic',id})}catch(x){busy=false;say(x.message)}return}
      url=URL.createObjectURL(file);
      $('mt').innerHTML=`<${k==='sound'?'audio':'video'} id="mv" src="${url}" controls playsinline></${k==='sound'?'audio':'video'}><div class="two"><div class="f"><label for="ms">Start at (seconds)</label><input id="ms" type="number" min="0" step="0.5" value="0"></div><div class="f"><label for="ml">Length (seconds)</label><input id="ml" type="number" min="1" max="90" step="1" value="20"></div></div><div class="row"><button id="mh">Start from where it’s playing</button><button id="mp">Hear the piece</button><button id="mk" class="solid">Use this piece</button></div>`;
      const v=$('mv'),num=i=>Math.max(0,+$(i).value||0);let end;
      v.onloadedmetadata=()=>{if(isFinite(v.duration)&&v.duration<20)$('ml').value=Math.max(1,Math.ceil(v.duration))};
      v.onerror=()=>say(k==='sound'?'This browser can’t play that file. Try an MP3 or M4A.':'This browser can’t play that video. Try an MP4.');
      $('mh').onclick=()=>{$('ms').value=Math.round(v.currentTime*2)/2};
      $('mp').onclick=()=>{clearTimeout(end);v.currentTime=num('ms');v.play();end=setTimeout(()=>v.pause(),num('ml')*1000)};
      $('mk').onclick=async()=>{
        if(busy)return;busy=true;v.pause();const from=num('ms'),len=Math.min(90,Math.max(1,num('ml')));$('mk').disabled=true;say('Cutting out the piece…');
        try{
          let m;
          try{
            if(!window.QuizCut)await new Promise((y,n)=>{const s=document.createElement('script');s.src='cut.js?v=07ca56cc5e';s.onload=y;s.onerror=n;document.head.append(s)});
            const blob=await QuizCut(file,k,from,len,p=>say(`Cutting out the piece: ${Math.round(p*100)}%`));say('Adding it…');m={k,id:await upload(blob)};
          }catch(x){
            // A browser that can't cut it: the whole file goes in, and only the piece is played
            if(x.message&&/^(That|This)/.test(x.message))throw x;
            if(!/^(audio\/|video\/(mp4|webm|quicktime))/.test(file.type)||file.size>38e6)throw new Error('This browser can’t shorten that file, and it’s too big to add whole. Try Chrome on a computer, or a smaller file.');
            say('Adding it…');m={k,id:await upload(file),from,len};
          }
          m.name=plain(file.name).slice(0,60);step();done(m);
        }catch(x){busy=false;if($('mk'))$('mk').disabled=false;say(x.message||'That didn’t work. Try again.')}
      };
    };
  };
  dialog('');body();
}
async function saveCopy(){
  const say=t=>{if($('copym'))$('copym').textContent=t};
  try{
    const ids=[...new Set([...JSON.stringify(Z.rounds).matchAll(/"id":"([a-z0-9]{20})"/g)].map(m=>m[1]))],files={};let n=0;
    for(const id of ids){say(`Getting ${++n} of ${ids.length}…`);const r=await fetch(`${API}/m/${CODE}/${id}`);if(!r.ok)continue;const b=await r.blob();files[id]=await new Promise(y=>{const f=new FileReader();f.onload=()=>y(f.result);f.readAsDataURL(b)})}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'quiz-maker',quiz:Z,files})],{type:'application/json'}));a.download=(Z.title.replace(/[^\p{L}\d ._-]/gu,'').trim()||'Quiz')+'.json';a.click();say('Saved to your downloads');
  }catch{say('That didn’t get through. Try again.')}
}

$('title').value=Z.title;$('title').oninput=()=>{Z.title=$('title').value;titled=true;changed();look()};
try{const l=JSON.parse(localStorage.getItem('quiz-maker-mine')||'[]');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:CODE,key:KEY,title:Z.title},...l.filter(q=>q.code!==CODE)]))}catch{}
document.title=`Edit: ${Z.title}`;$('run').href=`run.html#${CODE}-${KEY}`;$('run').onclick=async e=>{if($('saved').textContent==='Saving…'){e.preventDefault();clearTimeout(timer);await push();location.href=$('run').href}};
for(const t of Object.values(THEMES)){const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${t.font}&text=${encodeURIComponent(t.n)}&display=swap`;document.head.append(l)}
$('lock').hidden=true;$('bar').hidden=$('app').hidden=false;
$('pv').firstElementChild.src=`./?preview=${CODE}/edit`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
draw();status('Saved');
})();
