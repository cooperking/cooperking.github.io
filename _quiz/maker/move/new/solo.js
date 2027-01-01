(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='80d63e909d'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('80d63e909d'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A quiz for one player. QZ.solo(box,src) draws it in a box and gives {stop(), back()}. It runs nothing by itself.
// src says where the questions come from, and any of its promises may fail:
// title, look, code of the quiz (for its pictures), me (a name), rounds [{id,name,rules,n,c}], show 'each' or 'end'
// seed: what the remarks are shuffled by, words(share) → a line for the end
// next(r,q) → {t,m,o,y,d,stages,p,secs}: what is shown of question q (from 0) of the round with the id r. Called only when it goes on the screen
// more(r,q,stage,v) → {d}: the next part of a question that comes in parts
// answer(r,q,v,{at,stage}) → {a,n,am,r,mark,points,wait,say}. say: words instead of the usual ones. mark is 0 to 1. null: the player says, when there is judge(); wait: someone else will. {} when answers come at the end
// guess(r,q,v) → {right,close,near,n}, or a promise of it: whether a guess is right, before the question is over. With it a wrong guess at a clue brings the next one, and sixteen words whose d has tries, how many wrong goes there are, are sorted four at a time. answer() then has slips, how many were wrong
// judge(r,q,mark,{v, slips}) → {mark,points}, src(m) → a file's address, of(r,q) → points it is worth, unit: a word for them
// whole: with how many clues, and no wrong guess, a question with clues is still worth all of it. After that it is worth half
// hello: words over the first question that is shown
// words {right, wrong and the others in WORDS: [a remark]}: other remarks than the usual ones. aloud: whether the questions can be read out by the device's own voice, 2 when the button for it is large
// save(state), load(), locked {r:{q:{t,v,a,n,mark,points}}}: what is answered already
// done(result) → {points,of,review:[{r,q,t,m,o,y,d,v,a,n,am,x,mark,points}],line,extra,news,others,between}, end(box,result,more) draws under the buttons, and in more, which is under the score. between: there is something to draw there, so the score gives it room
// news: {t, html, win} goes in the place of the score. others: [{n, m: a mark for each question: 0 none, 1 half, 2 whole, 3 not counted}], shown beside each answer
// leave(): the Leave button. acts(result) → [{t,go(say),main}]: the buttons at the end. say(words, {t,go}) writes under them, with a small button when it's given
{
const {esc}=QZ,T=QZ.typed,calm=matchMedia('(prefers-reduced-motion:reduce)');
const tv=()=>document.body.classList.contains('tv'),fx=n=>{try{QZ.fx?.(n)}catch{}},safe=(f,x)=>{try{return f()??x}catch{return x}};
const TICK='<svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>',CROSS='<svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',HALF='<svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
// 7.5 is written 7½
const num=n=>{n=Math.round(n*2)/2;return n%1?`${n<0?'−':''}${Math.trunc(Math.abs(n))||''}½`:String(n)};
// One of a list, by the words of the seed and a number that moves along it
const pick=(l,seed,n=0)=>l[((Math.abs([...String(seed)].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>1)+n)%l.length+l.length)%l.length];
// What is said of an answer. Each list is shuffled for each quiz and gone through once. The last of a list is said when it has run out
const WORDS={
  right:['Yes.','Correct.','Spot on.','Quite right.','That’s the one.','Right. Look pleased.','You knew that.','Nicely done.','Of course it is.','Got it.','Exactly so.','No arguing with that.','Well remembered.','That’s it.','Sharp.','Absolutely.','Right, and you made it look easy.','Just so.','Top marks for that one.','Right answer, no fuss.','Right.'],
  quick:['Right, and quick.','That was fast.','No hesitation.','You didn’t need long.','Right.'],
  back:['That’s more like it.','Back on form.','And you’re off again.','Right.'],
  part:['Partly right.','Some of it.','Half a cheer.','Most of the way there.','Part of the way.','Partly right.'],
  wrong:['Not this time.','Not that one.','Afraid not.','Sadly not.','It was worth a try.','That one got away.','Not on this occasion.','That question was showing off.','No, but you’ll know next time.','One to the quiz.','A fair guess, but no.','Not this one.','No.'],
  soft:['That was a hard one.','They can’t all be easy.','It happens to everyone.','No.'],
  none:['Here it is.','Now you know.','One for next time.','Fair enough. Here it is.','That’s what answers are for.','Filed away for later.','Here it is.']
};
// What is said of a score, from full marks down
const LINES=[
  [1,['Every single one. Frame it.','Full marks. Somebody should be told.','Nothing got past you.','All of them. You must be unbearable in a pub quiz.']],
  [.9,['Very nearly showing off.','So close to perfect that it must be annoying.','That’s a score to mention casually.','One more and there’d have been no living with you.']],
  [.8,['A proper score, that.','You’d be picked first for the team.','Impressive, and you know it.','Clearly not your first quiz.']],
  [.7,['A good, solid score.','Enough to be smug about until tomorrow.','You’ve been paying attention.','Well above guessing.']],
  [.6,['More right than wrong, with room to spare.','Good company on a quiz team.','Better than it felt, probably.','A score with its shoes polished.']],
  [.5,['The glass is half full. At least.','Respectable. Nobody can say otherwise.','Half for you, half for the questions.','A very balanced performance.']],
  [.4,['Nearly half. Rounding up is allowed.','Close to even, and it was a sly lot of questions.','Plenty known, and a bit more learnt.']],
  [.3,['Some of those were mean.','You know more than when you started, which is the idea.','The questions had the better of that one.']],
  [.2,['You’ll have learned something, at least.','That was a hard one. That’s the official line.','Every one of those is a fact you can use now.']],
  [.001,['The questions had a good day.','Not many, but they’re all yours.','A modest harvest.']],
  [0,['Nought. There’s only one way to go.','None this time, and all those answers to use on somebody else.']]
];
const lineOf=(share,seed='',n=0)=>pick(LINES.find(([s])=>share>=s-1e-9)[1],seed,n);
// ---- What is given out and how it is marked, for a page that has the answers itself
const lies=q=>(q.x?.more||[]).map(t=>String(t||'').trim()).filter(Boolean);
// Whether one person can play it alone
function can(q){
  if(!q||!String(q.t||'').trim()&&!q.m)return false;if(q.y==='bluff')return!!q.x?.a&&lies(q).length>0;if(q.y==='buzzer')return!!q.x?.a;
  if(q.y==='who')return q.x?.from==='names'&&!!q.x.a;
  return!q.y||['number','several','truth','odd','pics','order','pairs','sort','wall','list','blanks','jumble','vowels','first','letters','clues','pin','either','higher','glimpse','free'].includes(q.y)&&!!QZ.kinds().find(k=>k.id===q.y);
}
// A question of two kinds is asked another way: a bluff has its false answers ready, and a buzzer is typed
function plainly(q){
  if(q.y==='bluff'){const o=T.shuffled([q.x.a,...lies(q)].map(t=>String(t).trim()).sort(),q.t);return{...q,y:undefined,x:undefined,a:String(q.x.a).trim(),o}}
  if(q.y==='buzzer')return{...q,y:undefined,x:undefined,a:T.right({a:q.x.a,or:q.or})};
  return q;
}
const words=q=>q.y?safe(()=>QZ.kindOf(q).words(q),q.a||''):T.right(q);
// The first of the ways of saying an answer
const first=a=>/\s\/\s/.test(a)?a.split(/\s\/\s/)[0].trim():a;
function given(q0,stage=1,seed=''){
  const q=plainly(q0),o={t:q.t,p:+q.p||1,stages:QZ.stages(q)};if(q.m)o.m=q.m;if(q.o?.length)o.o=q.o;
  if(q.y){Object.assign(o,QZ.ask(q,stage,seed));if(q.y==='number'&&['close','under'].includes(q.x.win)){o.d.win='exact';o[q0.sum?'sum':'close']=1}}
  return o;
}
// How near a guess has to be when there is nobody else to be closer than: a tenth of the answer, or five years, for all of it, and three times that for half
function reach(q){const k=QZ.kindOf(q),x=q.x,n=Math.abs(T.number(x.n))||1;return x.as==='year'?(n>1800?5:n>1000?20:100):x.as==='clock'?20:x.as==='long'?Math.max(2,(safe(()=>k.tell(q,[]).n,60)||60)*.1):x.as==='slide'?Math.abs(T.number(x.hi)-T.number(x.lo))*.05:Math.max(n*.1,n<20?1:2)}
// How far one number is from the other, and which way. Times of day go round the clock
const gap=(as,v,n)=>as==='clock'?((v-n+720)%1440+1440)%1440-720:v-n;
// That distance in words
function distance(x,off){
  const k=QZ.kinds().find(k=>k.id==='number'),a=+Math.abs(off).toPrecision(6),as=x.as||'',on=off>0,say=(as,unit,t)=>k.text({as,unit},t);
  if(as==='year')return`${a} ${a===1?'year':'years'} ${on?'late':'early'}`;if(as==='clock')return`${a<60?`${a} ${a===1?'minute':'minutes'}`:say('long','h',`${Math.floor(a/60)} h ${a%60} min`)} ${on?'late':'early'}`;
  if(as==='long')return`${say('long',x.unit||'',`${Math.floor(a/60)} ${x.unit==='h'?'h':'min'} ${Math.round(a%60)} ${x.unit==='h'?'min':'sec'}`)} ${on?'over':'under'}`;
  return`${a===1&&/s$/.test(x.unit||'')?'One':say(as,x.unit||'',String(a))} ${on?'over':'under'}`;
}
function closeness(q,v){
  const k=QZ.kindOf(q),l=safe(()=>k.tell(q,[{id:1,v,n:'You'}]),null),near=reach(q);if(!l?.l?.length)return{m:0,near};
  const v_=l.l[0].v,off=+gap(q.x.as,v_,q.x.show?T.number(q.x.show):l.n).toPrecision(q.x.show?3:12),a=Math.abs(off),m=a<=near*(1+1e-9)?1:a<=near*3*(1+1e-9)?.5:0;return{m,near,off};
}
// How many parts a question is marked in, for one that has several
const parts=q=>{const x=q.x||{},l=(x.l||[]).length;return({order:l,pairs:l,either:l,higher:l-1,wall:4,several:0,sort:(x.g||[]).reduce((n,g)=>n+String(g.l||'').split('\n').filter(t=>t.trim()).length,0),list:Math.min(+x.max||5,l),blanks:(String(x.t||'').match(/\[[^\]\n]*\]/g)||[]).length})[q.y]||0};
// The consonants of a word as they sound
const sound=s=>s.replace(/ph/g,'f').replace(/x/g,'ks').replace(/c(?=[eiy])|z/g,'s').replace(/[ck]+|q/g,'k').replace(/[aeiouyhw ]+/g,'').replace(/(.)\1+/g,'$1');
// Whether something typed is the answer spelt as it sounds
function spelt(t,w){const a=T.plain(t);return T.ways(w).map(T.plain).some(b=>b.length>5&&a[0]===b[0]&&Math.abs(a.length-b.length)<3&&a.split(' ').length===b.split(' ').length&&sound(b).length>3&&sound(a)===sound(b)&&!T.unlike(a,b))}
const NEARLY=new Set(['text','vowels','first','jumble','clues','letters','glimpse']);
// told(question, answer, name) → {a,n,am,r,mark,got,close,fits,why,not}. close: not the answer, but so like it that only the player can say. fits: another answer that fits the same letters. not: what was typed that isn't on a list. got: [how many parts were right, how many there are]
function told(q0,v,name='You'){
  const q=plainly(q0),o={a:first(words(q)),n:q.n||''};if(q.am)o.am=q.am;const e=v?[{id:1,v,n:name,at:0}]:[];
  let m=v?safe(()=>QZ.marks(q,e)[1],null):0;
  if(q.y==='number'&&['close','under'].includes(q.x.win)){
    // A sum has one right answer, and nothing near it counts
    const c=closeness(q,v);if(q0.sum){if(c.off)c.m=0;else if(c.off===0)c.m=1}else o.near=c.near;if(v){m=c.m;if(c.off!==undefined){const d=distance(q.x,c.off);const n=Math.abs(T.number(q.x.show||q.x.n))||1,hair=!['year','clock','long'].includes(q.x.as)&&Math.abs(c.off)<1&&Math.abs(c.off)/n<=.05;o.say=Math.abs(c.off)<1e-9?'Exactly right.':hair?`A whisker ${c.off>0?'over':'under'}.${m===1?' That counts.':''}`:m===1?`Only ${d[0].toLowerCase()+d.slice(1)}. That counts.`:m?`${d}. Worth half.`:`${d}.`}}
  }
  if(m===undefined)m=null;
  // Another number is wrong. Other words that aren't the answer may be near it
  if(m===null&&!q.o&&NEARLY.has(q.y||'text')){const t=safe(()=>q.y?QZ.kindOf(q).text(QZ.ask(q,99,'').d,v):v,v),w=words(q);if(/^[\d.,\s]+$/.test(t)&&T.ways(w).some(x=>/^[\d.,\s]+$/.test(x)))m=0;else if((!q.y||q.y==='glimpse')&&spelt(t,w))m=1;else if(T.close(t,w))o.close=1;else if(['vowels','first'].includes(q.y))o.close=o.fits=1;else m=0}
  o.mark=m;const n=parts(q);if(v&&n>1&&m!==null&&!q.x.part)o.got=[Math.round(m*n),n];
  // What the answer alone doesn't say: why it's the odd one out, or how big, far or old each thing is
  const why=q.y==='odd'?q.x.why:q.y==='order'?(q.x.l||[]).filter(x=>x.d).map(x=>`${x.t}: ${x.d[0].toLowerCase()+x.d.slice(1)}`).join('. '):'';if(why)o.why=why;
  if(q.y==='list'&&v&&m<1)o.not=safe(()=>JSON.parse(v).filter(t=>String(t).trim()&&!QZ.kindOf(q).mark(q,JSON.stringify([t]))),[]);
  if(q.y){o.r=safe(()=>QZ.tell(q,e).r,{})||{};delete o.r.s;if(q.y==='number')o.r.l=(o.r.l||[]).map(x=>({...x,b:m===1?1:0}))}
  return o;
}

// Each part of an answer beside what the player said, for the kinds that have parts: [{t what it is, a its answer, y what they said when that was something else, ok}]. d, r: as the kind gave them
const NTHS=['first','second','third','fourth','fifth','sixth','seventh','eighth'];
function sides(y,d,r,v){
  const l=safe(()=>JSON.parse(v),null),low=t=>t?t[0].toLowerCase()+t.slice(1):'';
  if(y==='pairs'&&l){const m=new Map(l);return r.l.map(([a,b])=>({t:a,a:b,y:m.get(a)||'nothing',ok:m.get(a)===b}))}
  if(y==='order'&&l)return r.l.map(([t,x],i)=>({n:r.l.every(y=>/^[\d.,]+$/.test(y[0]))?0:i+1,t,a:x,y:`it ${NTHS[l.indexOf(t)]||'nowhere'}`,had:1,ok:l[i]===t}));
  if(y==='sort'&&l){const m=new Map(l);return r.g.flatMap(([g,x])=>x.map(t=>({g,t,y:m.get(t)||'nothing',ok:m.get(t)===g})))}
  if(y==='either'&&l)return r.l.map((a,i)=>({t:a,a:`not ${d.l[i].find(x=>x!==a)}`,y:l[i]||'nothing',ok:l[i]===a}));
  if(y==='blanks'&&l)return r.a.map((a,i)=>({n:i+1,t:a,y:l[i]||'nothing',ok:T.matches(l[i]||'',a)}));
  if(y==='wall'&&l){const k=x=>[...x].sort().join('|'),s=new Set(l.map(k));return r.g.map(([n,x])=>({t:n,a:x.join(', '),ok:s.has(k(x))}))}
  if(y==='higher'){const n=x=>T.number(x),w=String(v).split(' ');return r.l.slice(1).map(([t,x],i)=>{const up=n(x)>n(r.l[i][1]),c=w[i]?.[0];return{t,a:`${x}${d.unit?' '+d.unit:''}: ${up?'higher':'lower'}`,y:c==='h'?'higher':c==='l'?'lower':'nothing',ok:c===(up?'h':'l')}})}
  return null;
}
// Their mistakes in a line, for the list at the end
const slipsOf=l=>l.every(x=>x.ok||!x.y)?`Not found: ${l.filter(x=>!x.ok).map(x=>x.t).join(', ')}`:l.filter(x=>!x.ok).map(x=>x.had?`${x.t} ${x.y.slice(3)}`:x.y?`${x.t}: ${x.y}`:x.t).join(', ');

// ---- Arrow keys and a remote control move between buttons, on any page that has asked for it
// How wide the page is laid out, where it has been made larger
const wide=()=>innerWidth/(parseFloat(document.documentElement.style.getPropertyValue('--grow'))||1);
const seen=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const choices=()=>{const d=document.querySelector('dialog[open]');return[...(d||document).querySelectorAll('button,input,textarea,a[href],select,summary')].filter(b=>!b.disabled&&b.type!=='file'&&b.tabIndex>=0&&seen(b))};
function step(k){
  const c=choices(),at=document.activeElement,v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1,mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width/2,r.height/2]};
  if(!c.includes(at)){(c.find(b=>b.matches('[data-first]'))||c.find(b=>b.closest('.s-a'))||c.find(b=>b.matches('.solid'))||c[0])?.focus();return}
  const [x,y,w,h]=mid(at);let best=null,low=1e9;
  for(const b of c){if(b===at)continue;const [p,q,bw,bh]=mid(b),along=(v?q-y:p-x)*s,off=Math.max(0,(v?Math.abs(p-x)-w-bw:Math.abs(q-y)-h-bh)),side=v?Math.max(0,Math.abs(p-x)-bw):Math.abs(q-y);if(along<8||(!v&&off>0))continue;const d=along+off*3+side*(v?.4:2);if(d<low){low=d;best=b}}
  if(best){best.focus();best.scrollIntoView({block:'nearest'})}
  if(v&&!best){const m=document.querySelector('.s-mid,.s-page');m?.scrollBy({top:s*m.clientHeight*.6,behavior:calm.matches?'auto':'smooth'})}
}
// What the letters on a television say and do for the question that is up: {last, ended, skip, skipped}, as lone() in tv.js has them
let wired=false,LETTERS=null;
function keys(){
  if(wired)return;wired=true;
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;const i=e.target,typing=['INPUT','TEXTAREA'].includes(i.tagName);
    if(/^Arrow/.test(e.key)){if(typing&&(/Left|Right/.test(e.key)||i.tagName==='TEXTAREA'&&!tv()))return;e.preventDefault();step(e.key)}
    else if(tv()&&!typing&&(e.key==='Enter'||e.keyCode===23)&&!choices().includes(document.activeElement)){e.preventDefault();step('ArrowDown')}
  });
  // On a television OK in a box brings up the letters, and the button that checks the answer comes after them
  QZ.pad?.lone?.('.s-a input:not([type=range]),.s-a textarea',{offer:()=>!/^(vowels|jumble|letters|clues|first|blanks|trail)$/.test(document.querySelector('.s-a')?.dataset.y),figures:()=>/^(in )?(about )?(how (many|much|old|long|far)|(what|which) year)\b/i.test(document.querySelector('.s-h h2')?.textContent||''),then:()=>document.querySelector('[data-main]:not([hidden])'),last:(i,v)=>LETTERS?.last(i,v),ended:(i,has)=>LETTERS?.ended(i,has),skip:()=>LETTERS?.skip(),skipped:()=>LETTERS?.skipped()});
}

// ---- The player
const STEPS=['clues','letters'];
const NOW=new Set(['truth','odd','pics']),TYPED=new Set(['text','vowels','first','jumble','clues','letters','glimpse']);
function solo(box,src){
  const flat=src.rounds.flatMap((r,k)=>Array.from({length:r.n},(_,q)=>({r:r.id,q,k}))),N=flat.length,look=src.look||'party',pal=QZ.theme(look).pal,held=src.show==='end';
  // done: what became of each question, by its place. skip: the ones to come back to
  const kept=safe(()=>src.load?.(),null),S=Object.assign({at:0,stage:1,v:'',done:{},skip:[],met:[],ms:0,memo:{}},kept&&typeof kept==='object'?kept:{});
  let G=null,D=null,ctl=null,run=0,phase='',began=0,shut=false,timer=0,left=0,player=null,pause=null,was='',saving=0,ended=null,dlg=null,from=0;
  for(const [r,l] of Object.entries(src.locked||{}))for(const [q,e] of Object.entries(l||{})){const i=flat.findIndex(f=>f.r===r&&f.q===+q);if(i>=0&&!S.done[i])S.done[i]={mark:null,points:0,...e}}
  QZ.wear(look);keys();box.innerHTML='<div class="s-box"></div><p class="s-sr" role="status"></p>';const root=box.firstChild,live=box.lastChild;
  const say=t=>{live.textContent='';setTimeout(()=>{live.textContent=t},60)},$=s=>root.querySelector(s);
  const save=now=>{clearTimeout(saving);if(shut||ended)return;const f=()=>{if(began){S.ms+=Date.now()-began;began=Date.now()}safe(()=>src.save?.({...S}))};now?f():saving=setTimeout(f,400)};
  // The colour that the last answer filled the sheet with is the ground of the next question
  const tint={};let last_=null,A=null;
  const colour=i=>{if(tint[i])return{c:tint[i][0],t:tint[i][1]};const [c,t]=pal[((+src.rounds[flat[i]?.k||0].c||0)+i)%pal.length];return{c,t}};
  function paint(c,t){for(const x of QZ.tones(c,t).split(';')){const[k,v]=x.split(':');document.documentElement.style.setProperty(k,v)}}
  const wipe=c=>was&&was!==c&&!calm.matches?`<div class="wipe" style="--o:${was}" aria-hidden="true"><i></i><i></i><i></i>${QZ.edge(look)}</div>`:'';
  const state=i=>{const e=S.done[i];return e?held&&!ended?'in':e.wait?'wait':e.mark>=1?'right':e.mark>0?'part':'wrong':S.skip.includes(i)?'skip':''};
  const STATE={right:'right',part:'partly right',wrong:'wrong',wait:'waiting to be marked',in:'answered',skip:'to come back to','':'not answered yet'};
  const pips=()=>`<span class="s-pips" aria-hidden="true">${flat.map((_,i)=>`<i class="${state(i)} ${i===S.at&&phase!=='end'?'now':''}"></i>`).join('')}</span>`;
  const head=()=>`<header class="s-top"><button type="button" data-a="leave">Leave</button><button type="button" data-a="all" class="s-all" aria-haspopup="dialog" aria-label="Question ${S.at+1} of ${N}. See all the questions">${N<=20?pips():''}<span><b>${S.at+1}</b> of ${N}</span></button>${QZ.fx?.silent?'':`<button type="button" data-a="sound" aria-pressed="${!QZ.fx?.muted?.()}" aria-label="Sound">${soundIcon()}</button>`}</header>`;
  const soundIcon=()=>`<svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${QZ.fx?.muted?.()?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M17 8q3 4 0 8"/>'}</svg>`;
  const at=()=>flat[S.at],round=()=>src.rounds[at().k],go=(k,...a)=>Promise.resolve().then(()=>src[k](...a));

  // ---- Which question comes next: the ones not seen, in order, then the ones that were skipped
  function following(){
    for(let i=S.at+1;i<N;i++)if(!S.done[i]&&!S.skip.includes(i))return i;for(let i=0;i<N;i++)if(!S.done[i]&&!S.skip.includes(i))return i;
    const l=S.skip.filter(i=>!S.done[i]);return l.length?l.find(i=>i>S.at)??l[0]:-1;
  }
  const again=()=>!flat.some((_,i)=>!S.done[i]&&!S.skip.includes(i));
  function on(){clear();const i=following();if(i<0)return finish();const back=again()&&!S.back;if(back)S.back=1;S.at=i;S.stage=1;S.v=S.drafts?.[i]||'';save(true);show(back)}
  // A television's letters belong to one question, and go with it. They come up by themselves for a question that has one box and nothing to look at first, and their last button checks what was typed, or gives the next clue or the answer when nothing was
  const boxes=()=>[...root.querySelectorAll('.s-a input:not([type=range]),.s-a textarea')].filter(i=>QZ.pad?.takes(i)),lone=()=>boxes().length===1&&!root.querySelector('.s-a button');
  const next_=()=>kind()?.more&&steps()&&S.stage<G.stages;
  const letters={
    last:(i,v)=>lone()?v?held?'Lock it in':'Check':next_()?kind().more:outLoud()?ALOUD:main()[1]:boxes().slice(boxes().indexOf(i)+1).some(x=>!x.value.trim())?'Next':'Done',
    ended(i,has){
      if(lone()){if(has)check();else if(next_())more();else if(outLoud())check(false,true);else check(true);return true}
      const l=boxes(),n=l.slice(l.indexOf(i)+1).find(x=>!x.value.trim());return n?QZ.pad.bring(n):false;
    },
    skip:()=>root.querySelector('.s-foot [data-a=skip]')?'Skip':'',skipped:()=>skip()};
  const lettersOn=()=>{if(!tv()||shut||!lone()||root.querySelector('.s-m *,.s-kf :is(img,svg,canvas,video)'))return false;LETTERS=letters;return QZ.pad?.bring(boxes()[0],700)};
  const lettersOff=()=>{QZ.pad?.shut?.()};
  function clear(){hush();lettersOff();clearInterval(timer);timer=0;clearTimeout(clear.t);ctl?.stop?.();ctl=null;A?.end();A=null;player?.();player=pause=null;safe(()=>QZ.effects?.stop())}

  // ---- A question
  async function show(back){
    const mine=++run,R=round();phase='';D=null;if(shut)return;
    if(src.rounds.length>1&&!S.met.includes(R.id))return card(R);
    if(last_){tint[S.at]=last_;last_=null}const {c,t}=colour(S.at);QZ.hues?.(c);const late=setTimeout(()=>{if(mine===run)waiting('Getting the question…')},350);
    try{G=await go('next',at().r,at().q);if(S.stage>1&&G.stages>1&&src.more)for(let k=2;k<=S.stage;k++)G={...G,...await go('more',at().r,at().q,k,S.v)};}catch{clearTimeout(late);if(mine===run)failed(()=>show(back));return}
    clearTimeout(late);if(mine!==run||shut)return;(S.texts=S.texts||{})[S.at]=G.t;
    paint(c,t);phase='ask';four=null;began=from=Date.now();draw(wipe(c),back);was=c;fx('swap');clock();
    say(`${back?'Back to the ones you skipped. ':''}Question ${S.at+1} of ${N}. ${G.t||''}`);
  }
  // ---- Read out by the device's own voice, when it has one that needs no connection. Once it has been asked for, each question is read as it comes
  const VOICE=()=>{const l=safe(()=>speechSynthesis.getVoices(),[]).filter(v=>v.localService&&/^en/i.test(v.lang));return l.find(v=>/^en.GB/i.test(v.lang))||l[0]},hush=()=>safe(()=>speechSynthesis.cancel());
  function voice(){
    if(!src.aloud)return;const h=$('.s-tx');if(!h||$('.s-loud'))return;
    if(!VOICE()){safe(()=>speechSynthesis.addEventListener('voiceschanged',()=>{if(phase==='ask'&&VOICE())voice()},{once:true}));return}
    const b=document.createElement('button');b.type='button';b.dataset.a='loud';b.className='s-loud'+(src.aloud>1?' s-big':'');b.innerHTML=`<svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8q3 4 0 8M20 5q5 7 0 14"/></svg><span>${S.loud?'Read it again':'Read it to me'}</span>`;$('.s-h').after(b);fit();if(S.loud)setTimeout(()=>{if(phase==='ask'&&!shut)readOut()},calm.matches?100:500);
  }
  // Says each part in turn, and marks the choice that is being said
  function speak(parts){hush();const v=VOICE();if(!v)return;for(const [t,e] of parts){const u=new SpeechSynthesisUtterance(String(t).replace(/_{2,}/g,' something '));u.voice=v;u.lang=v.lang;u.rate=.92;u.onstart=()=>{root.querySelectorAll('.s-said').forEach(x=>x.classList.remove('s-said'));e?.isConnected&&e.classList.add('s-said')};u.onend=()=>e?.classList.remove('s-said');speechSynthesis.speak(u)}}
  function readOut(){const a=$('.s-a'),l=[[G.t||'']],how=$('.s-how')?.textContent;if(how)l.push([how]);if(G.o||NOW.has(G.y))a.querySelectorAll('button').forEach(b=>l.push([(b.querySelector('span')||b).textContent,b]));else if(a)a.querySelectorAll('button b,.y-ord button,.y-tray button').forEach(b=>{const t=b.textContent.trim();if(/\w\w/.test(t)&&!l.some(x=>x[0]===t))l.push([t,b.closest('button')])});speak(l)}
  // The next remark of a list that hasn't been made in this quiz
  function remark(k){const l=src.words?.[k]||WORDS[k],n=((S.said=S.said||{})[k]=(S.said[k]||0)+1)-1,o=T.shuffled(l.slice(0,-1),`${src.seed||src.title||''}${k}`);return o[n]??l[l.length-1]}
  const waiting=t=>{root.innerHTML=`<main class="s-play">${head()}<div class="s-mid"><p class="s-wait" role="status">${esc(t)}</p></div></main>`};
  function failed(retry){
    phase='lost';root.innerHTML=`<main class="s-play">${head()}<div class="s-mid"><div class="s-card"><h2 tabindex="-1">That didn’t get through</h2><p>Check your connection. Nothing you’ve answered is lost.</p><button type="button" class="solid" data-a="retry" data-first>Try again</button></div></div></main>`;
    $('[data-a=retry]').onclick=retry;$('[data-a=retry]').focus();
  }
  function card(R){
    phase='card';const {c,t}=colour(S.at),how=safe(()=>QZ.howRound?.(R,src,{solo:true,tv:tv()}),[])||[],w=wipe(c);paint(c,t);was=c;
    root.innerHTML=`<main class="s-play in">${w}${QZ.scene(look)}${head()}<div class="s-mid"><div class="s-card"><p>Round ${at().k+1} of ${src.rounds.length}</p><h2 tabindex="-1">${esc(R.name)}</h2>${R.ask?`<p>${esc(R.ask)}</p>`:''}${how.length?`<ul>${how.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}<button type="button" class="solid" data-a="start" data-first>Start</button></div></div></main>`;
    fx('swap');$('[data-a=start]').onclick=()=>{S.met.push(R.id);show()};$('[data-a=start]').focus();say(`Round ${at().k+1}. ${R.name}. ${how.join('. ')}`);
  }
  const kind=()=>G?.y?QZ.kinds().find(k=>k.id===G.y)||null:null;
  const ctx=x=>({label:G.t||'Your answer',tv:tv(),small:wide()<=700&&!tv(),...(G.y==='clues'&&src.whole&&steps()?{worth:n=>n<=src.whole&&!memo().slips?'Worth the whole point now.':'Worth half a point now.'}:{}),code:src.code||'',phase:'ask',mine:S.v,seed:at().r,me:src.me||'You',teams:[],...(hunting()?{tries:G.d.tries,memo:memo(),keep:()=>save(),tell:x=>{four=x;if(phase==='ask'&&$('.s-foot'))foot()},guess:g=>go('guess',at().r,at().q,JSON.stringify([g])),end:()=>setTimeout(()=>{if(phase==='ask')check(!S.v)},calm.matches?0:500)}:{}),...x});
  // What the foot says while sixteen words are being sorted: {tip, left wrong goes, ready}
  let four=null;
  // What is remembered of a question that is guessed at more than once: slips, how many guesses were wrong, and what the kind keeps of its own
  const memo=()=>S.memo[S.at]||={slips:0},hunting=()=>G?.y==='wall'&&!!G.d?.tries&&!!src.guess,steps=()=>STEPS.includes(G?.y)&&!!src.guess&&G.stages>1;
  const file=m=>src.src?src.src(m):QZ.src(src.code||'',m);
  const typed=()=>!G.o&&(!G.y||TYPED.has(G.y));
  let hello=src.hello||'';
  function draw(w='',back){
    const k=kind(),n=S.at+1,h=k&&!k.whole?safe(()=>k.html(G.d,undefined,ctx()),''):'',how=!G.y||G.y==='truth'||G.y==='wall'?'':steps()&&G.y==='clues'&&src.whole?`${src.whole>1?`With one clue or ${FEW[src.whole].toLowerCase()}`:'With one clue'}, and no wrong guess, it’s worth the whole point. After that, half. A wrong guess brings the next clue.`:steps()?`Type the answer as soon as you know it. A wrong guess brings the next ${G.y==='clues'?'clue':'letters'}, and ${src.dear||'it’s worth less'}.`:safe(()=>QZ.how?.(G,{solo:true,tv:tv()})?.do,'');
    root.innerHTML=`<main class="s-play in ${hunting()?'s-hunt':''} ${G.o?'s-pick':''} ${G.m?'s-has':''}">${w}${QZ.scene(look)}${head()}<div class="s-mid"><section class="s-q">${back?'<p class="s-back">Back to the ones you skipped</p>':hello?`<p class="s-back">${esc(hello)}</p>`:''}${G.m?'<div class="s-m"></div>':''}<div class="s-h"><p class="n ${n>9?'two':''}" aria-hidden="true">${QZ.badge(look)}<b>${n}</b></p><div class="s-tx"><h2 tabindex="-1" class="${String(G.t||'').length>90||hunting()?'s-long':''}">${esc(G.t||'')}</h2>${how||G.close||G.sum?`<p class="s-how">${esc(G.close?'You don’t have to be exact. Close counts.':G.sum?'One number is right, and near isn’t near enough.':how)}</p>`:''}</div></div>${h?`<div class="s-kf">${h}</div>`:''}</section><section class="s-a" aria-label="Your answer"></section></div><div class="s-time" hidden><i></i><b></b></div><footer class="s-foot"></footer></main>`;
    if(G.m)media($('.s-m'),G.m);controls();foot();fit();voice();sheet();
    const i=$('.s-a input:not([type=range]),.s-a textarea');hello='';LETTERS=letters;if(lettersOn())return;if(tv())($('.s-a button:not(:disabled),.s-a input')||$('.s-foot button'))?.focus();else if(i&&matchMedia('(pointer:fine)').matches)i.focus();else $('h2').focus({preventScroll:true});
  }
  // A question with a few short choices is asked on a sheet that is cut into them (pieces.js, cut-ask.js). Everything else is asked as before
  function sheet(){
    A?.end();A=null;const m=$('.s-play'),a=$('.s-a');const pic=G.m?.k==='pic'&&!G.m.fx?.k?$('.s-q .s-m'):null;if(!QZ.askCut||tv()||G.m&&!pic||!G.t)return;
    const range=G.y==='number'&&!G.m?a.querySelector('.y-slide input[type=range]'):null;if(range)return slider(m,a,range);
    const l=(G.o?[...a.querySelectorAll('[data-v]')].map(el=>({el,t:el.dataset.v})):['truth','odd'].includes(G.y)?[...a.querySelectorAll('button')].map(el=>({el,t:(el.querySelector('span')||el).textContent.trim()})):[]);if(l.length<2)return;
    const {c,t}=colour(S.at),pal_=pal.slice(0,6).filter(x=>x[0]!==c),cols=pal_.map((_,i)=>pal_[(i+S.at)%pal_.length]),kept=[...m.querySelectorAll('.s-top,.s-foot,.s-time,.s-loud')];m.classList.add('cut_');for(const e of kept)e.classList.add('not_');
    A=QZ.askCut(m,{t:G.t,ground:[c,t],cols,opts:l,quick:!!+(G.secs??round().rules?.secs),top:$('.s-top').offsetHeight,foot:$('.s-foot')?.offsetHeight||0,pic,room:()=>rects('.s-top,.s-foot button:not([hidden]),.s-time:not([hidden]),.s-loud,.s-band')});if(A)A.l=l;else m.classList.remove('cut_');
  }
  function slider(m,a,input){
    const {c,t}=colour(S.at),l=pal.slice(0,6).filter(x=>x[0]!==c);m.classList.add('cut_');for(const e of m.querySelectorAll('.s-top,.s-foot,.s-time'))e.classList.add('not_');
    A=QZ.askSlide(m,{t:G.t,ground:[c,t],col:l[S.at%l.length],input,out:a.querySelector('.y-kout'),ends:[...a.querySelectorAll('.y-slide span')].map(e=>e.textContent.trim()),quick:!!+(G.secs??round().rules?.secs),top:$('.s-top').offsetHeight,foot:$('.s-foot').offsetHeight,room:()=>[{x:0,y:0,w:m.clientWidth,h:$('.s-top').offsetHeight}]});if(!A)m.classList.remove('cut_');
  }
  const rects=q=>{const m=$('.s-play'),b=m.getBoundingClientRect(),k=m.clientWidth/b.width;return[...m.querySelectorAll(q)].filter(e=>e.offsetHeight).map(e=>{const x=e.getBoundingClientRect();return{x:(x.left-b.left)*k-8,y:(x.top-b.top)*k-6,w:x.width*k+16,h:x.height*k+12}})};
  // The right choice fills the sheet
  function sheetTold(x){
    if(A.slide){$('.s-band')?.classList.add('not_');last_=A.told(x.r?.t??String(x.a||''),+x.r?.n,$('.s-band')?.offsetHeight||0);const mine=run;setTimeout(()=>{if(run===mine&&last_)paint(...last_)},1700);return}
    const i=A.l.findIndex(o=>T.plain(o.t)===T.plain(String(x.a||''))),mine=run,a=A;if(i<0){A.end();A=null;$('.s-play').classList.remove('cut_');return}
    $('.s-band')?.classList.add('not_');setTimeout(()=>{if(run!==mine||A!==a)return;last_=a.win(i,{room:rects('.s-top,.s-band')});paint(...last_)},calm.matches?0:360);
  }
  function controls(){
    const a=$('.s-a'),k=kind();ctl?.stop?.();ctl=null;a.dataset.y=G.y||'';
    if(G.o){
      const l=G.o,wide=l.some(x=>x.length>22),short=!wide&&l.length%2===0&&l.every(x=>x.length<17&&x.split(' ').every(w=>w.length<11));
      a.innerHTML=`<div class="opts ${wide?'wide':short?'short':''}">${l.map((x,i)=>`<button type="button" data-v="${esc(x)}"><b aria-hidden="true">${'ABCDEF'[i]}</b><span>${esc(x)}</span></button>`).join('')}</div>`;return;
    }
    if(!k){a.innerHTML='<input class="s-type" type="text" maxlength="200" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Type your answer">';const i=a.firstChild;i.setAttribute('aria-label',G.t||'Your answer');i.value=S.v;i.oninput=()=>set(i.value);return}
    try{ctl=k.input(a,G.d,S.v,v=>set(String(v??'')),ctx())}catch{a.innerHTML='<p>This one can’t be shown here. Skip this one, or see the answer.</p>'}
  }
  function set(v){
    if(phase!=='ask')return;if(S.sure===S.at&&v!==S.v){S.sure=-1;$('.s-foot>p:not(.s-four)')?.remove()}S.v=v;(S.drafts=S.drafts||{})[S.at]=v;save();const b=$('[data-main]'),[a,t]=main();if(b)b.hidden=a==='show'&&outLoud();if(b&&b.dataset.a!==a){b.dataset.a=a;b.textContent=t;b.classList.toggle('solid',a==='check')}
    if(v&&NOW.has(G.y))return check();
    if(v&&G.y==='higher'){const l=v.split(' ');if(l[S.stage-1]&&l[S.stage-1]!=='-'){fx('pop');clearTimeout(set.t);set.t=setTimeout(()=>{if(phase==='ask')S.stage<G.stages?more():check()},calm.matches?0:240)}}
  }
  // The next clue, letters or figure
  async function more(){
    const mine=run,b=$('[data-a=more]');if(b)b.disabled=true;let x;
    try{x=await go('more',at().r,at().q,S.stage+1,S.v)}catch{if(mine===run){say('That didn’t get through. Try again.');if(b){b.disabled=false;b.focus()}else{foot('That didn’t get through.')}}return}
    if(mine!==run||phase!=='ask')return;S.stage++;Object.assign(G,x);save(true);const i=document.activeElement?.dataset?.f;fx('pop');controls();foot();fit();
    if(G.y==='higher'){$(`.s-a [data-f="${i}"]`)?.focus()}else if(!lettersOn())($('.s-a input')&&!tv()&&matchMedia('(pointer:fine)').matches?$('.s-a input'):$('[data-a=more]')||$('[data-a=check]'))?.focus();
    const l=G.d?.c;if(l)say(l[l.length-1]);
  }
  // How much of an answer with several parts isn't there yet: [how many are missing, what they are, their first control]
  const COUNTED={sort:()=>[G.d.l.length,'to sort'],pairs:()=>[G.d.a.length,'to match'],either:()=>[G.d.l.length,'to choose'],blanks:()=>[G.d.t.length-1,'to fill in'],list:()=>[+G.d.max||0,'to name']};
  function missing(){const f=COUNTED[G.y],l=f&&safe(()=>JSON.parse(S.v),null);if(!Array.isArray(l))return null;const [n,t]=safe(f,[0,'']),left=n-l.filter(x=>Array.isArray(x)?x[1]:String(x??'').trim()).length;return left>0?[left,t]:null}
  const FEW=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
  // What the main button does: see the answer while there's nothing there, and check what is
  const main=()=>S.v&&!hunting()||G.y==='order'?['check',held?'Lock it in':'Check']:['show',held?'Leave it out':'I don’t know'];
  const ALOUD='Say it, then see the answer',outLoud=()=>tv()&&(typed()||G.y==='list')&&!!src.judge;
  function foot(note=''){
    const k=kind(),last=again()||N-Object.keys(S.done).length<2,auto=G.o||NOW.has(G.y)||G.y==='higher'||hunting(),aloud=outLoud();
    const was_=document.activeElement?.closest?.('.s-foot')?document.activeElement.dataset.a:'';
    $('.s-foot').innerHTML=`${note?`<p>${esc(note)}</p>`:hunting()&&four?`<p class="s-four"><span>${esc(four.tip)}</span><span class="s-lives" role="img" aria-label="${four.left} wrong ${four.left===1?'go':'goes'} left">${four.left===G.d.tries?'':'Wrong goes left'} ${Array.from({length:G.d.tries},(_,i)=>`<i class="${i<four.left?'':'gone'}"></i>`).join('')}</span></p>`:''}${last?auto||G.y==='order'?`<button type="button" data-a="show">${held?'Leave it out':hunting()?'Give up':'I don’t know'}</button>`:'':'<button type="button" data-a="skip">Skip</button>'}${k?.more&&G.y!=='higher'&&S.stage<G.stages?`<button type="button" data-a="more">${esc(k.more)}</button>`:''}${note&&G.y==='higher'?'<button type="button" class="solid" data-a="more">Try again</button>':''}${aloud?'<button type="button" data-a="aloud" class="solid">'+ALOUD+'</button>':''}${auto?'':`<button type="button" class="${main()[0]==='check'?'solid':''}" data-main ${aloud&&main()[0]==='show'?'hidden':''} data-a="${main()[0]}">${main()[1]}</button>`}${hunting()&&four?`<button type="button" class="solid" data-a="four" ${four.ready?'':'disabled'}>Check</button>`:''}`;if(was_)($(`.s-foot [data-a="${was_}"]:not(:disabled)`)||hunting()&&$('.s-a button'))?.focus?.();below();
  }
  function skip(){if(!S.skip.includes(S.at))S.skip.push(S.at);else{S.skip=S.skip.filter(i=>i!==S.at);S.skip.push(S.at)}fx('swap');on()}

  // ---- The countdown, where there is one
  function clock(){
    clearInterval(timer);const secs=+(G.secs??round().rules?.secs)||0,b=$('.s-time');if(!secs||!b)return;left=secs*1000;let then=Date.now(),said=0;b.hidden=false;
    const tick=()=>{const now=Date.now();left-=document.hidden&&!src.strict?0:now-then;then=now;const s=Math.max(0,Math.ceil(left/1000));const e=$('.s-time');if(!e||phase!=='ask')return clearInterval(timer);e.firstChild.style.transform=`scaleX(${Math.max(0,left/secs/1000)})`;e.lastChild.textContent=s;e.classList.toggle('s-soon',s<=5);if(s<=5&&s>0&&s!==said){said=s;fx('tick')}if(left<=0){clearInterval(timer);fx('gong');check('time')}};
    timer=setInterval(tick,200);tick();
  }

  // ---- The answer
  async function check(out,aloud){
    if(phase!=='ask')return;
    // An order that hasn't been touched is an answer too
    if(!out&&!aloud){if(G.y==='order'&&!S.v)$('.s-a [data-f=ok]')?.click();ctl?.stop?.()}
    const v=aloud?'':String(S.v||'');if(!out&&!aloud&&!v.trim()){say('There’s no answer yet');const i=$('.s-a input,.s-a textarea,.s-a button');i?.focus();const a=$('.s-a');a.classList.remove('s-nudge');a.offsetWidth;a.classList.add('s-nudge');return}
    // What is missing is said first, and the same button then checks what there is
    const gap_=!out&&!aloud&&missing();if(gap_&&S.sure!==S.at){S.sure=S.at;foot(`${FEW[gap_[0]]||gap_[0]} still ${gap_[1]}. Press again to check what you have.`);say($('.s-foot p')?.textContent||'');$('[data-main]')?.focus({preventScroll:true});return}
    // A wrong guess with something still to come brings it, and isn't the end
    if(!out&&!aloud&&steps()&&S.stage<G.stages){
      const mine=run;phase='sent';let y=null;try{y=await go('guess',at().r,at().q,v)}catch{}if(mine!==run||shut)return;phase='ask';
      if(y&&!y.right&&!y.close){memo().slips++;const t=safe(()=>kind().text(G.d,v),v).replace(/ \([^)]*\)$/,'');S.v='';if(S.drafts)delete S.drafts[S.at];fx('wrong');await more();if(mine===run&&phase==='ask'){const p=document.createElement('p');p.className='s-slip';p.textContent=`Not ${t}.`;$('.s-a').append(p);say(`Not ${t}. ${G.d?.c?.at(-1)||''}`);fit()}return}
    }
    lettersOff();phase='sent';clearInterval(timer);{const i=A&&!A.slide&&v?A.l.findIndex(o=>o.t===v||o.el.dataset.v===v):-1;if(i>=0)A.pick(i)}const mine=run,took=Date.now()-from,i=S.at;let x;
    try{x=await go('answer',at().r,at().q,v,{at:took,stage:S.stage,slips:S.memo[i]?.slips||0})}catch{if(mine===run)failed(()=>{phase='ask';draw();check(out,aloud)});return}
    if(mine!==run||shut)return;const k=kind(),said=!v?'':k?safe(()=>k.text?.(G.d,v),v):v;
    const part=v&&x.mark<1&&x.r?safe(()=>sides(G.y,G.d,x.r,v),null):null;x.sides=part;
    const e=S.done[i]={t:G.t,v,said:x.not?.length?`${x.not.join(', ')}, not on the list`:String(part?slipsOf(part):said||''),a:x.a,n:x.n,...(x.why?{why:x.why}:{}),mark:x.mark??null,points:x.points||0,of:src.of?.(at().r,at().q)??G.p??1,...(x.wait?{wait:1}:{}),...(aloud?{loud:1}:{}),...(out==='time'?{late:1}:{})};
    S.skip=S.skip.filter(j=>j!==i);if(S.drafts)delete S.drafts[i];S.v='';D=x;
    if(held&&x.a===undefined){save(true);fx('in');say('Locked in');return on()}
    // The player says whether they had it when they said it out loud, or typed something like it
    const must=!!aloud||x.mark===null&&!x.wait&&!!src.judge&&(G.y==='free'||!!x.close);if(x.mark===null&&!x.wait)e.mark=0;
    save(true);phase='told';tell(e,x,{took,must,time:out==='time'});
  }
  function verdict(e,x,o){
    if(o.time)return e.mark>=1?'Right, just as the time ran out.':`Out of time.${e.v?x.say?` ${x.say}`:' It wasn’t that.':''}`;
    if(x.say)return x.say;const late=/^(\d+)\|/.exec(e.v||'');if(late&&G.y==='clues'&&src.whole&&e.mark>0&&!e.self&&!S.memo[S.at]?.slips)return`Right, with ${late[1]==='1'?'one clue':`${FEW[late[1]].toLowerCase()} clues`}. ${e.mark>=1?'That’s the whole point.':'That’s worth half.'}`;if(late&&STEPS.includes(G.y)&&e.mark>0&&e.mark<1)return S.memo[S.at]?.slips?e.self?'It counts, and is worth half after a wrong guess.':'Right, and worth half after a wrong guess.':`Right, with ${late[1]} ${G.y==='clues'?'clues':'goes at the letters'}.`;if(hunting()&&e.mark>=1)return S.memo[S.at]?.slips?`All four, with ${S.memo[S.at].slips===1?'one wrong go':`${S.memo[S.at].slips} wrong goes`}.`:'All four, and not one wrong go.';
    if(e.wait)return'Someone will mark this one.';if(x.got&&x.got[0]&&x.got[0]<x.got[1])return G.y==='wall'?`${FEW[x.got[0]]} of the four groups${e.mark>0?', and that’s worth half':''}.`:`${x.got[0]} of ${x.got[1]} right${e.mark===.5?', and that’s worth half':''}.`;const l=Object.keys(S.done).length,right=e.mark>=1;let run_=0,bad=0;
    for(const j of S.order||[]){const m=S.done[j]?.mark||0;run_=m>=1?run_+1:0;bad=m>0?0:bad+1}
    if(right&&run_>=2&&[3,5,7,10,15,20].includes(run_+1))return`${({3:'Three',5:'Five',7:'Seven',10:'Ten',15:'Fifteen',20:'Twenty'})[run_+1]} in a row.`;
    return remark(right?bad>=2?'back':o.took<4000&&l%3===0?'quick':'right':e.mark>0?'part':!e.v?'none':bad>=2?'soft':'wrong');
  }
  function tell(e,x,o){
    const k=kind(),a=$('.s-a'),m=$('main'),c=ctx({small:wide()<=700&&!tv()}),aH=$('.s-foot');let shown=false;m.classList.remove('in');m.classList.add('told');ctl?.stop?.();ctl=null;pause?.();
    // A picture that was coming clear is shown whole
    if(G.m?.k==='pic'&&G.m.fx?.k){safe(()=>QZ.effects?.stop());const q=$('.s-q .s-m');if(q){q.innerHTML='';media(q,G.m)}}
    if(G.o){a.querySelectorAll('[data-v]').forEach(b=>{const r=T.plain(b.dataset.v)===T.plain(String(x.a||''));b.disabled=true;b.classList.add(r?'right':'wrong');shown=shown||r;if(b.dataset.v===e.v){b.classList.add('s-mine');b.insertAdjacentHTML('beforeend',`<em>${r?TICK:CROSS}<span>You</span></em>`)}else if(r)b.insertAdjacentHTML('beforeend',`<em>${TICK}</em>`)})}
    else if(x.sides){a.innerHTML=sided(x.sides);shown=true;$('.s-q .s-kf')?.remove()}
    else if(k){const h=G.y==='number'&&x.r?.n!==undefined?gauge(G.d,x.r,x.near):safe(()=>k.html(G.d,x.r||{},c),''),bare=safe(()=>k.html(G.d,undefined,c),'');if(h&&(k.full||h!==bare)&&G.y!=='free'){a.innerHTML=`<div class="s-kf">${h}</div>`;shown=true;const q=$('.s-q .s-kf');if(q)q.remove()}else a.innerHTML=''}
    else a.innerHTML='';
    if(x.am){const q=$('.s-q .s-m');if(q&&x.am.k!=='sound')q.remove();a.insertAdjacentHTML('afterbegin','<div class="s-m"></div>');media(a.firstChild,x.am)}
    const mine_=A?!!e.v&&e.mark<1:e.said&&!x.sides&&!G.o&&!['truth','odd','pics','pin'].includes(G.y)&&e.mark<1&&!(e.mark>0&&['clues','letters'].includes(G.y));
    const f=document.createElement('div');f.className='s-band';aH.replaceWith(f);
    const fill=(v,must)=>{f.innerHTML=`${QZ.edge(look)}${v.good&&!calm.matches?QZ.fly(look,12):''}<div class="s-say"><p class="s-v ${v.cls}">${v.cls==='right'?TICK:v.cls==='part'?HALF:v.cls==='wrong'&&e.v?CROSS:''}<span>${esc(v.t)}</span></p>${shown||A||!x.a?'':`<p class="s-ans">${esc(x.a)}</p>`}${mine_?`<p class="s-yours">${x.not?.length?`Not on the list: ${esc(x.not.join(', '))}`:`You said ${esc(e.said)}`}</p>`:''}${x.n?`<p class="s-note">${esc(x.n)}</p>`:''}</div><div class="s-go">${must?`<button type="button" data-a="yes" class="solid">${x.fits?'Count it':'I had it'}</button><button type="button" data-a="no">${x.fits?'Leave it':'I didn’t'}</button>`:`<button type="button" class="solid" data-a="next">${following()<0?'See how you did':'Next'}</button>`}</div>`;(f.querySelector('.solid'))?.focus({preventScroll:true})};
    const cls=()=>e.wait?'wait':e.mark>=1?'right':e.mark>0?'part':'wrong',end=()=>{const v={cls:cls(),t:verdict(e,x,o),good:e.mark>=1};(S.order=S.order||[]).push(S.at);fill(v);fx(e.wait?'in':v.good?'right':e.mark>0?'open':e.v||o.must?'wrong':'open');bars();save(true);say(`${v.t} ${x.a?`The answer is ${x.a}.`:''} ${x.n||''}`);if(S.loud&&src.aloud)speak([[v.t],...(x.a&&!v.good?[[`It’s ${x.a}`]]:[]),...(x.n?[[x.n]]:[])])};
    const judged=async m=>{const b=[...f.querySelectorAll('button')];b.forEach(y=>y.disabled=true);try{const y=await go('judge',at().r,at().q,m,{v:e.v,slips:S.memo[S.at]?.slips||0});e.mark=y?.mark??m;e.points=y?.points??e.points;if(m)e.self=1;delete e.wait;delete x.say;end()}catch{b.forEach(y=>y.disabled=false);say('That didn’t get through. Try again.')}};
    f.onclick=y=>{const d=y.target.closest('[data-a]')?.dataset.a;if(d==='yes')judged(1);else if(d==='no')judged(0)};
    if(o.must){fill({cls:'ask',t:x.fits?'That fits as well. Shall it count?':x.close?'That’s close. Is it what you meant?':G.y==='list'?'Did you name them?':'Did you have it?'},true);fx('open');say(`The answer is ${x.a}. ${x.fits?'Yours fits as well. Shall it count?':x.close?'You were close. Is it what you meant?':'Did you have it?'}`)}else end();
    fit();if(A)sheetTold(x);
  }
  // The answer and the guess on one line, to scale. near: how far off still counts, which is drawn as a band, with a wider one for half
  function gauge(d,r,near){
    const k=kind(),n=+r.n,e=r.l?.[0],say=v=>k.text({as:d.as,unit:d.unit},d.as==='clock'?`${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`:d.as==='long'?d.unit==='h'?`${Math.floor(v/60)} h ${v%60} min`:`${Math.floor(v/60)} min ${v%60} sec`:v<0&&d.as==='year'?`${-v} BC`:String(v)),head=`<p class="y-num y-pop"><b>${esc(r.t??say(n))}</b></p>`;if(!e||!Number.isFinite(n))return head;
    const off=gap(d.as,e.v,n),v=n+off;let lo,hi;if(d.as==='slide'){lo=+d.lo;hi=+d.hi}else if(near||d.as==='year'||d.as==='clock'){const w=Math.max((near||10)*3.8,Math.abs(off)*1.15);lo=n-w;hi=n+w;if(!d.as&&n>=0&&v>=0)lo=Math.max(0,lo)}else{lo=Math.min(0,n,v);hi=Math.max(n,v)*1.12||1}
    const at=x=>Math.max(0,Math.min(100,(x-lo)/(hi-lo)*100)),band=(w,c)=>`<i class="${c}" style="left:${at(n-w).toFixed(2)}%;width:${(at(n+w)-at(n-w)).toFixed(2)}%"></i>`,pin=(x,c,h)=>`<span class="${c}" style="left:${at(x).toFixed(2)}%;--p:${at(x).toFixed(1)}%"><b>${h}</b></span>`;
    return`${head}<div class="s-ga" aria-hidden="true"><div>${near?band(near*3,'s-ga-h')+band(near,'s-ga-f'):''}${pin(v,'s-ga-y',`You: ${esc(e.t)}`)}${pin(n,'s-ga-n','')}</div></div>${near&&off&&at(n+near)-at(n-near)>5?'<p class="s-ga-k" aria-hidden="true">Inside the solid band counts. Inside the pale one is worth half.</p>':''}`;
  }
  // The parts of an answer, each with whether the player had it, and what they said where they hadn't
  function sided(l){
    const row=x=>`<li class="${x.ok?'ok':'no'}">${x.ok?TICK:CROSS}<div><p><b>${x.n?`${x.n}. `:''}${esc(x.t)}</b>${x.a?`<span>${esc(x.a)}</span>`:''}</p>${!x.ok&&x.y?`<small>You ${x.had?'had':'said'} ${esc(x.y)}</small>`:''}<span class="s-sr">${x.ok?'right':'wrong'}</span></div></li>`,g=[...new Set(l.map(x=>x.g))];
    return g[0]===undefined?`<ul class="s-sides">${l.map(row).join('')}</ul>`:`<div class="s-heaps">${g.map(n=>`<div><h3>${esc(n)}</h3><ul class="s-sides">${l.filter(x=>x.g===n).map(row).join('')}</ul></div>`).join('')}</div>`;
  }
  const bars=()=>{const p=$('.s-pips');if(p)p.outerHTML=pips()};

  // ---- Pictures, sounds and clips
  function media(b,m){
    const u=file(m);if(!u){b.remove();return}
    if(m.k==='pic'){const fig=document.createElement('figure');b.append(fig);if(m.fx?.k&&phase==='ask'&&QZ.effects?.picture)QZ.effects.picture(fig,{u,fx:m.fx,id:'solo'+S.at});else{const i=new Image();i.alt=m.alt||'The picture for this question';if(G.y==='pics'&&/^pictures\//.test(u)){fig.className='s-low';i.width=480;i.height=190}i.onload=()=>{fig.classList.toggle('s-low',i.naturalWidth>2*i.naturalHeight);fit()};i.onerror=()=>{fig.innerHTML='<p>The picture didn’t load.</p>'};i.src=u;fig.append(i)}return}
    if(m.k==='sound'){
      const au=new Audio();let h=null;b.innerHTML='<button type="button" class="s-play-b">Play the sound</button>';const bt=b.firstChild;const stop=()=>{h?.stop();h=null;bt.textContent='Play it again'};
      bt.onclick=async()=>{if(h)return stop();bt.textContent='Stop';h={stop(){}};try{const y=await QZ.effects.play(au,u,m);if(!bt.isConnected)return y.stop();h=y;y.done.then(()=>{if(h===y)stop()})}catch(z){h=null;bt.textContent=z?.name==='NotAllowedError'?'Play the sound':'It didn’t play. Try again'}};{const was=player;pause=()=>{if(h)stop();au.pause()};const mine=pause;player=()=>{was?.();mine()}}bt.click();return;
    }
    const v=document.createElement('video');v.playsInline=true;v.src=u;v.setAttribute('aria-label','The clip for this question');b.append(v);const from=+m.from||0,len=+m.len||0;
    const go_=()=>{if(from&&Math.abs(v.currentTime-from)>.5||v.ended)v.currentTime=from;v.play().catch(()=>{})};if(from)v.addEventListener('loadedmetadata',()=>{v.currentTime=from},{once:true});if(len)v.ontimeupdate=()=>{if(v.currentTime>from+len)v.pause()};
    const bt=document.createElement('button');bt.type='button';bt.className='s-play-b';bt.textContent='Play the clip';bt.onclick=()=>v.paused?go_():v.pause();v.onplay=()=>bt.textContent='Pause';v.onpause=()=>bt.textContent='Play it again';b.append(bt);v.onerror=()=>{if(!v.getAttribute('src'))return;v.hidden=true;bt.disabled=true;bt.textContent='The clip didn’t load'};{const was=player;pause=()=>v.pause();player=()=>{was?.();v.pause();v.removeAttribute('src');v.load()}}go_();
  }
  // The question goes beside its answers when the two don't fit one under the other
  function fit(){
    const m=$('.s-play'),mid=$('.s-mid');if(!m||!mid)return;document.querySelectorAll('.s-m figure,.y-shot img').forEach(e=>e.style.height='');m.classList.remove('side','tight','tightest');m.classList.toggle('s-slim',wide()<=700&&!tv());m.style.removeProperty('--k');const o=$('.s-a>.opts:not(.wide)');if(o&&[...o.querySelectorAll('button>span')].some(s=>s.scrollWidth>s.clientWidth+1))o.className='opts wide';const over=()=>mid.scrollHeight>mid.clientHeight+1&&long();
    if(over()&&wide()>=640&&innerWidth>innerHeight)m.classList.add('side');if(over())m.classList.add('tight');if(over()&&wide()<=640)m.classList.add('tightest');
    // A long question comes down in size where that makes the difference
    const q=$('.s-q'),a=$('.s-a');if(m.classList.contains('side')&&q.offsetHeight<=a.offsetHeight){roomy();return below()}for(let k=.95;k>.68&&over();k-=.07)m.style.setProperty('--k',k.toFixed(2));if(over()&&!tv())m.style.removeProperty('--k');roomy();below();
  }
  // Whether the question and its answers are taller than their place, without what is still sliding in. spare: so much of it is to stay empty. one: where they stand side by side, only this one is measured
  function long(spare=-1,one=''){
    const mid=$('.s-mid'),y=getComputedStyle(mid),n=v=>parseFloat(v)||0,side=$('.s-play').classList.contains('side'),l=[...mid.children].filter(e=>e.offsetHeight&&(!one||!side||e.matches(one))).map(e=>{const c=getComputedStyle(e);return e.offsetHeight+n(c.marginTop)+n(c.marginBottom)});
    return(side?Math.max(...l):l.reduce((a,b)=>a+b,0)+(l.length-1)*n(y.rowGap))>mid.clientHeight-n(y.paddingTop)-n(y.paddingBottom)-spare;
  }
  // On a wide screen the ready-made drawings take the room that is left, and those to choose from come down in size where they don't fit
  const drawings=()=>['.s-q .s-m figure:not(.s-low):has(img[src^="pictures/"])','.y-shot img[src^="pictures/"]'].flatMap(s=>[...document.querySelectorAll(s)]);
  function roomy(){
    if(innerWidth<640||innerWidth<innerHeight)return;const big=drawings().filter(e=>e.tagName!=='IMG'),few=drawings().filter(e=>e.tagName==='IMG'),set=(l,h)=>l.forEach(e=>e.style.height=h?h+'px':'');
    const fill=(l,shape,one)=>{if(!l.length)return;const low=l[0].offsetHeight;for(let h=Math.floor(l[0].clientWidth/shape);h>low;h-=8){set(l,h);if(!long(10,one))return}set(l,0)};
    if(few.length&&long(-1,'.s-a')){const low=few[0].offsetHeight;for(let h=low;h>low*.55&&long(-1,'.s-a');h-=6)set(few,h);if(long(-1,'.s-a'))set(few,0)}else{fill(few,4/3,'.s-a');fill(big,3/2,'.s-q')}
  }
  // Says that a question goes on below what is in sight, until it has been scrolled to
  function below(){const mid=$('.s-mid'),f=$('.s-foot');if(!mid||!f)return;let b=$('.s-down');if(!b){b=document.createElement('button');b.type='button';b.className='s-down';b.dataset.a='down';b.tabIndex=-1;b.innerHTML='More below <svg class="s-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';f.append(b);if(!mid._on){mid._on=1;mid.addEventListener('scroll',below,{passive:true})}}b.hidden=tv()||mid.scrollHeight-mid.clientHeight-mid.scrollTop<14||!long()}

  // ---- Every question, and how each has gone. One that isn't answered can be gone to
  function all(){
    if(dlg)return;save(true);const d=dlg=document.createElement('dialog');d.className='s-dlg';
    d.innerHTML=`<h2 tabindex="-1">All ${N} questions</h2><p>Go to any you haven’t answered. The rest come round again before the end.</p><ol>${flat.map((f,i)=>{const e=S.done[i],s=state(i),t=e?.t||S.texts?.[i]||(i===S.at?G?.t:'')||'';return`<li><button type="button" data-i="${i}" ${e?'disabled':''} ${i===S.at?'aria-current="true"':''}><i class="${s}">${s==='right'?TICK:s==='wrong'?CROSS:s==='part'?HALF:i+1}</i><span>${t?esc(t):`Question ${i+1}`}<small>${i===S.at&&!e?'you’re here':STATE[s]}</small></span></button></li>`}).join('')}</ol><button type="button" class="solid" data-close>Back to question ${S.at+1}</button>`;
    root.append(d);d.onclose=()=>{d.remove();dlg=null;$('[data-a=all]')?.focus()};d.onclick=e=>{const b=e.target.closest('button');if(e.target===d||b&&'close'in b.dataset)return d.close();if(b?.dataset.i!==undefined){const i=+b.dataset.i;d.onclose=null;d.remove();dlg=null;if(i===S.at&&phase!=='told')return;clear();S.at=i;S.stage=1;S.v=S.drafts?.[i]||'';save(true);show()}};
    d.showModal?d.showModal():d.setAttribute('open','');(d.querySelector('[aria-current]:not(:disabled)')||d.querySelector('[data-close]')).focus();d.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
  }

  // ---- The end
  async function finish(){
    clear();phase='end';if(began){S.ms+=Date.now()-began;began=0}const mine=++run;let y=null;
    const res=()=>{const l=flat.map((f,i)=>({r:f.r,q:f.q,...(S.done[i]||{t:'',a:'',mark:0,points:0,of:1})}));return{list:l,n:N,ms:S.ms,right:l.filter(e=>e.mark>=1).length,points:l.reduce((s,e)=>s+(+e.points||0),0),of:l.reduce((s,e)=>s+(+e.of||1),0),state:S}};let R=res();
    if(src.done){const late=setTimeout(()=>{if(mine===run)waiting('Adding it up…')},300);try{y=await go('done',R)}catch{clearTimeout(late);if(mine===run)failed(finish);return}clearTimeout(late)}
    if(mine!==run||shut)return;
    if(y?.review)for(const x of y.review){const e=R.list.find(e=>e.r===x.r&&e.q===x.q);if(e)Object.assign(e,{t:x.t??e.t,v:x.v??e.v,a:x.a,n:x.n,mark:x.mark??null,points:x.points||0,said:e.said||(x.y?safe(()=>QZ.kindOf(x).text?.(x.d,x.v),x.v):x.v)||''});const d=S.done[flat.findIndex(f=>f.r===x.r&&f.q===x.q)];if(d){Object.assign(d,{mark:x.mark??null,points:x.points||0});if(x.mark===null||x.mark===undefined)d.wait=1;else delete d.wait}}
    if(y&&typeof y.points==='number')R.points=y.points;if(y&&typeof y.of==='number')R.of=y.of;R.right=R.list.filter(e=>e.mark>=1).length;ended=R;end(R,y||{});
  }
  function end(R,y){
    const t=QZ.theme(look),share=R.of?R.points/R.of:0,news=y.news,line=y.line||lineOf(share,src.seed||src.title),good=news?news.win:share>=.65,others=y.others||[];
    const cls=e=>e.wait||e.mark===null?'wait':e.mark>=1?'right':e.mark>0?'part':'wrong',icon={right:TICK,part:HALF,wrong:CROSS,wait:'?',off:'·'},of=m=>['wrong','part','right','off'][m]||'off',WAS={right:'right',part:'partly right',wrong:'wrong',wait:'waiting to be marked',off:'not counted'};
    const item=(e,i)=>{const c=cls(e);return`<li class="${c}"><i class="s-li" aria-hidden="true">${icon[c]}</i><div><p class="s-lq"><span class="s-sr">Question </span>${i+1}. ${esc(e.t||'')}<span class="s-sr"> ${WAS[c]}</span></p><p class="s-la ${(e.a||'').length>60?'s-lm':''}">${esc(e.a||'')}</p>${e.why?`<p class="s-ln">${esc(e.why)}</p>`:''}${others.length?`<p class="s-lw">${[{n:'You',c},...others.map(p=>({n:p.n,c:of(p.m[i])}))].map(p=>`<span class="${p.c}">${icon[p.c]}${esc(p.n)}<span class="s-sr"> ${WAS[p.c]}</span></span>`).join('')}</p>`:''}${e.said&&c!=='right'?`<p class="s-ly">${/^Not found: |, not on the list$/.test(e.said)?esc(e.said):`You said ${esc(e.said)}`}</p>`:e.late&&c!=='right'?'<p class="s-ly">Out of time</p>':''}${e.n&&c!=='right'?`<p class="s-ln">${esc(e.n)}</p>`:''}</div></li>`};
    const w=wipe(t.base);paint(t.base,'#ffffff');was=t.base;const acts=safe(()=>src.acts?.(R),[])||[];
    const top=news?`<h1 tabindex="-1" class="s-news">${esc(news.t)}</h1>${news.html||''}`:`<h1 tabindex="-1" aria-label="${num(R.points)} out of ${num(R.of)}"><b>${calm.matches?num(R.points):'0'}</b><span>out of ${num(R.of)}</span></h1>`;
    root.innerHTML=`<main class="s-page in">${w}${QZ.scene(look)}<div class="s-endtop ${news?'s-vs':''} ${y.between?'s-room':''}"><p class="s-t">${esc(src.title||'')}</p>${top}${QZ.fly&&good&&!calm.matches?'<div class="s-burst"></div>':''}<p class="s-line">${esc(line)}</p>${y.extra?`<p class="s-extra">${esc(y.extra)}</p>`:''}<div class="s-more"></div>${N<=30&&!news&&!y.between?pips():''}<div class="s-acts">${acts.map((a,i)=>`<button type="button" data-n="${i}" class="${a.main?'solid':''}">${esc(a.t)}</button>`).join('')}</div><p class="s-did" role="status"></p></div><div class="s-mineown"></div>
${R.list.some(e=>e.a)?`<section class="s-list"><h2>${others.length?'Who knew what':'The questions and answers'}</h2><ol>${R.list.map(item).join('')}</ol></section>`:''}</main>`;
    won(R);
    const did=(t,more)=>{const d=$('.s-did');if(!d)return;d.textContent=t;if(more){const b=document.createElement('button');b.type='button';b.textContent=more.t;b.onclick=more.go;d.append(' ',b)}};
    $('.s-acts').onclick=e=>{const b=e.target.closest('[data-n]');if(b)acts[b.dataset.n].go(did,b)};
    safe(()=>src.end?.($('.s-mineown'),R,$('.s-more')));($('.s-acts .solid')||$('.s-acts button')||$('h1')).focus({preventScroll:true});say(`${news?`${news.t}. `:''}${num(R.points)} out of ${num(R.of)}. ${line}`);
    const burst=()=>{fx(good?'tada':'open');const s=$('.s-burst');if(s)s.innerHTML=QZ.fly(look,16)};if(news||calm.matches)return news?setTimeout(burst,calm.matches?0:350):fx('tada');
    const b=$('h1 b'),long=Math.min(1300,300+R.points*110),t0=performance.now();fx(R.points>2?'drum':'');
    const roll=now=>{if(!b.isConnected)return;const k=Math.min(1,(now-t0)/long);b.textContent=num(k<1?Math.floor(R.points*k):R.points);if(k<1)return requestAnimationFrame(roll);b.classList.add('s-hit');burst()};requestAnimationFrame(roll);
  }

  // Every question has a piece of the sheet: large, with its answer, where the player had it, and small and dark where not
  function won(R){
    const l=R.list,m=$('.s-page');if(!QZ.askCut||tv()||l.length<3||l.length>20||!l.some(e=>e.mark>0))return;const e=document.createElement('div');e.className='s-won not_';e.setAttribute('aria-hidden','true');m.prepend(e);m.classList.add('cut_');
    const S_=QZ.pieces(e),H=QZ.pieces.homes(l.length),cross={k:2.4,draw(g){g.lineWidth=.2;g.lineCap='round';g.beginPath();g.moveTo(.95,.25);g.lineTo(1.45,.75);g.moveTo(1.45,.25);g.lineTo(.95,.75);g.stroke()}},dot={k:2.4,draw:g=>QZ.pieces.round(g,1.2,.5,.4)},six=pal.slice(0,6);S_.M={shut:true};
    const at_=k=>l.slice(0,k).map((x,i)=>({key:'w'+i,c:x.mark>0?six[i%6]:'ink',t:x.mark>0?QZ.pieces.can(x.a||'')&&x.a.length<27?x.a:[dot]:[cross],home:H[i],size:x.mark>=1?1.7:x.mark>0?1:.42}));
    if(calm.matches)return S_.scene(at_(l.length),6,'all');let k=1;const more=()=>{if(!e.isConnected)return S_.end();S_.scene(at_(k),4.6);if(k++<l.length)setTimeout(more,130)};more();
  }

  // ---- What is pressed
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled||dlg?.contains(b))return;const a=b.dataset.a;
    if(b.dataset.v!==undefined&&b.closest('.s-a>.opts')){if(phase==='ask'){S.v=b.dataset.v;check()}return}
    if(a==='leave'){save(true);src.leave?.()}else if(a==='all')all();else if(a==='sound'){QZ.fx?.mute();b.innerHTML=soundIcon();b.setAttribute('aria-pressed',!QZ.fx?.muted());fx('pop')}
    else if(a==='loud'){S.loud=1;b.lastChild.textContent='Read it again';phase==='ask'?readOut():0}else if(a==='down'){const m=$('.s-mid');m.scrollBy({top:m.clientHeight*.7,behavior:calm.matches?'auto':'smooth'})}else if(a==='skip')skip();else if(a==='show'){if(!hunting())S.v='';phase='ask';check(true)}else if(a==='aloud')check(false,true);else if(a==='check')check();else if(a==='more')more();else if(a==='four')ctl?.offer?.();else if(a==='next')on();
  });
  const key=e=>{
    if(shut||!root.isConnected||e.altKey||e.ctrlKey||e.metaKey||dlg)return;const typing=['INPUT','TEXTAREA'].includes(e.target.tagName);
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.closest('.s-a')&&phase==='ask'&&!e.defaultPrevented&&!(tv()&&!e.target.value)){
      const l=[...root.querySelectorAll('.s-a input:not([type=range])')],n=l.slice(l.indexOf(e.target)+1).find(i=>!i.value);e.preventDefault();e.stopPropagation();if(n)n.focus();else check();return}
    if(typing||phase!=='ask')return;const i=/^[a-f]$/i.test(e.key)?e.key.toLowerCase().charCodeAt(0)-97:/^[1-6]$/.test(e.key)?e.key-1:-1;
    if(i>=0&&(G.o||NOW.has(G.y))){const c=root.querySelectorAll('.s-a [data-v],.s-a [data-f]')[i];if(c){e.preventDefault();c.click()}}
  };
  addEventListener('keydown',key);const away=()=>save(true),size=()=>fit();addEventListener('pagehide',away);addEventListener('resize',size);
  const quit=()=>{if(shut)return;hush();save(true);clear();shut=true;run++;removeEventListener('keydown',key);removeEventListener('pagehide',away);removeEventListener('resize',size)};
  if(S.done[S.at]||S.at>=N){const i=following();if(i<0){finish();return{stop:quit,back:()=>false}}S.at=i;S.stage=1;S.v=S.drafts?.[i]||''}
  show();return{stop:quit,back(){if(dlg){dlg.close();return true}return false}};
}
QZ.solo=Object.assign(solo,{can,parts,given,told,keys,num,step,first,lineOf});
}
