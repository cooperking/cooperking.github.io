(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='85acbb14e4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('85acbb14e4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Help for whoever is running the quiz: a line or two at each step until they have done it once, a list to go through before the start, and a practice.
// The controls (run.js) say where the quiz is, in st, and draw what comes back
{
const {esc}=QZ,KEY='quiz-coach',NEXT='the yellow button';
let mem={};try{mem=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch{}};
// What to say and what to do at a step: [name of the step, say, do]
function step(st){
  const {t,k,phones,tm}=st,names=phones?`${tm==='player'?'A name turns':'Names turn'} green when the answer is in.`:'';
  if(t==='hold')return['hold',st.cams?'Can everybody hear me?':'',`When everyone’s here, press ${NEXT}.`];
  if(t==='intro'||k==='how')return null;
  if(k==='ready')return['ready','','Wait a moment, in case anyone wants to play a joker.'];
  if(k==='stake')return['stake','',`Wait until every name is green, then press ${NEXT}.`];
  if(t==='interval')return['interval','Who needs a drink?',`Go on whenever you’re ready. The clock is only a guide.`];
  if(t==='note'||t==='win'||t==='board')return null;
  if(t==='scores')return st.lead?['lead','','Read out the scores, last place first.']:phones?st.last?null:['points','',`The points are added up for you. Press ${NEXT} to show them.`]:st.aloud?null:['paper','What did you all get?','Type each score in its box.'];
  if(t==='answers'&&k==='title')return st.unmarked?['answers','','Mark the yellow ones first: right, half right or wrong.']:null;
  if(k==='list')return['list','','Reveal an answer, read it out, then reveal the next.'];
  if(t==='answers'||k==='reveal')return st.shown?['shown','',`Read the answer out, then press ${NEXT}.`]:['ask','',`Read the question again, then press ${NEXT} to reveal the answer.`];
  if(k==='eg')return['eg','This one’s just an example.','Read it out and give the answer. Nobody scores.'];
  if(k==='all')return['all','Do you want to hear any of them again?',`When they’ve finished, press ${NEXT}.`];
  if(k==='title')return st.boxes?['read','',`Read each question out twice. ${phones?'Everyone types as you go.':'Everyone writes as you go.'} Then press ${NEXT}.`]:['title','',`Say the name of the round, then press ${NEXT}.`];
  if(k==='bonus')return['bonus','This one’s a bonus.',`${st.owed==='play'?'Play it, then ask the question.':'Read it out.'} Then press ${NEXT}.`];
  if(k==='q'){
    if(st.phase==='vote'&&!st.shown)return['vote','','Read them all out. When everyone has voted, reveal the answer.'];
    if(st.shown)return['told','',`Read the answer out, then press ${NEXT}.`];
    const h=QZ.how(st.q,{paper:st.paper,aloud:st.aloud}),id=QZ.how.kindId(st.q);if(!mem['q']&&['text','choice'].includes(id))return['q','',`${h.host} ${names} Then press ${NEXT}.`];
    return st.act?null:['k-'+id,'',h.host];
  }
  return null;
}
const box=(h,b,c='')=>`<section class="tip ${c}"><div>${h}</div><div class="acts">${b}</div></section>`;
const words=(say,go)=>`${say?`<p><b>Say</b> “${esc(say)}”</p>`:''}<p><b>Do</b> ${esc(go)}</p>`;
let now='';
// The tip for this step, or nothing once it has been done
function tip(st){const s=mem.off?null:step(st);now=s&&!mem[s[0]]?s[0]:'';return now?box(words(s[1],s[2]),'<button data-tips="off">No more tips</button>'):''}
// Going on from a step means it has been done
const done=()=>{if(now){mem[now]=1;now='';keep()}};
const off=()=>{mem.off=1;keep()},back=()=>{mem={};keep()};

// ---- Before you start. l: [{ok, t what is true, go [words, button], more: a button that is there either way}]
const list=l=>`<ul class="ready">${l.map(x=>`<li class="${x.ok?'ok':''}"><i aria-hidden="true"></i><span>${esc(x.t)}<span class="sr">${x.ok?', done':', to do'}</span></span>${!x.ok&&x.go?`<button data-do="${x.go[1]}">${esc(x.go[0])}</button>`:x.more?`<button data-do="${x.more[1]}" class="more_">${esc(x.more[0])}</button>`:''}</li>`).join('')}</ul>`;

// ---- A practice: a small quiz with three pretend teams, and one thing to press at a time
const quiz=()=>({...QZ.blank('Practice','party'),answers:'phones',after:0,me:'You',how:false,cams:false,intro:{on:false},interval:{on:false},prank:{on:false},win:{on:false},rounds:[{...QZ.blankR(0),id:'practice1',name:'A short round',show:'each',c:2,art:15,q:[{t:'Which is the largest?',a:'A whale',o:['A mouse','A whale','A horse'],n:'',p:1},{t:'What do bees make?',a:'Honey',n:'',p:1}]}]});
const LESSON=[
  ['Press the yellow button. It always does the next thing.','next',s=>s.t!=='hold'],
  ['Players see only what’s under Players see. The rest is for you. Press the yellow button.','see',s=>s.k==='q'],
  ['Read the question out. Wait until all three names are green.','who',s=>s.k==='q'&&s.all||s.i>0||s.t==='answers'],
  ['Give them 15 more seconds. Press 15.','clock',s=>s.time||s.i>0||s.t==='answers'],
  ['Go on to the next question. You needn’t wait for the clock.','next',s=>s.i>0||s.t==='answers'],
  ['The doorbell rings. Hide everything: press Show holding page.','brk',s=>s.brk],
  ['Players see the holding page. When you’re back, press Carry on.','next',s=>!s.brk],
  ['Now the answers. Keep pressing the yellow button until you can reveal one.','next',s=>s.t==='answers'&&s.k==='q'],
  ['Reveal the answer, and read it out.','next',s=>s.t==='answers'&&s.shown],
  ['On to the second answer. Reveal it too.','next',s=>s.t==='answers'&&s.i===1&&s.shown],
  ['Right answers are ticked for you. The yellow one is for you to decide. Press ✓, ½ or ✗.','.chk',s=>s.marked||s.t==='scores'],
  ['Lost your place? Press Go to…. It lists every part of the quiz. Then close it.','jump',s=>s.went],
  ['Go on to the scores, and show them.','next',s=>s.lead]
];
let at=0,seen=-1;
function lesson(st){
  while(at<LESSON.length&&LESSON[at][2](st))at++;
  document.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));
  if(at>=LESSON.length){try{localStorage.setItem('quiz-practised','1')}catch{}return box('<h2>That’s all of it</h2><p class="go">You can run a quiz.</p>','<button data-do="t-end" class="solid">Finish</button>','lesson')}
  const [t,id]=LESSON[at],e=document.querySelector(id[0]==='.'?id:'#'+id);e?.classList.add('lit');
  // The marks come into view once, when it is their turn
  if(e&&id==='.chk'&&seen!==at){seen=at;setTimeout(()=>{const d=document.querySelector('#desk'),x=d?.querySelector('.lit');if(x)d.scrollTop+=Math.max(0,x.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+12)},60)}
  return box(`<h2>${at+1} of ${LESSON.length}</h2><p class="go">${esc(t)}</p>`,'','lesson');
}
QZ.coach={tip,done,off,back,list,quiz,lesson,step,get on(){return!mem.off}};
}
