// The quizmaster's page: moves through the running order, and sends players one screen at a time
(async()=>{
const $=i=>document.getElementById(i),{esc,API,media,each,theme,filled}=QZ,{plan:order,steps:stepsOf,partName,name:nameOf}=QZ.order;
const [,CODE,KEY]=/^#([A-Z]{5})-([a-z0-9-]{14})$/.exec(location.hash)||[];
const stop=t=>{$('lock').innerHTML=t};
if(!CODE)return stop('Open this page from <a href="./">the front page</a>, with your quizmaster’s code.');
let z,saved;
try{
  const r=await fetch(`${API}/api/quiz?code=${CODE}`,{headers:{authorization:'Bearer '+KEY}});
  if(r.status===403)return stop('That quizmaster’s code doesn’t open a quiz. <a href="./">Go to the front page</a>');
  const o=await r.json();z=QZ.ready(o.quiz);saved=o.state;
}catch{return stop('That didn’t get through. Check your connection and reload the page.')}
if(!z.rounds.length)return stop(`This quiz has no questions yet. <a href="edit.html#${CODE}-${KEY}">Add some</a>`);
const R=z.rounds,T=theme(z.theme),phones=z.answers==='phones',P=order(z),steps=g=>stepsOf(z,g),name=g=>nameOf(z,g);
const hue=r=>T.pal[(r.c|0)%10],rname=r=>r.name||`Round ${R.indexOf(r)+1}`;
const COLS=[...R.map((r,i)=>r.q.length?{id:r.id,n:rname(r),c:hue(r),i}:null).filter(Boolean),...(R.some(r=>r.bonus)?[{id:'bonus',n:'Bonus questions',c:[T.acc,T.on]}]:[])];

// ---- State, kept on this device and with the quiz
const team=n=>({id:QZ.id(8),n:n||'',p:{}});
let S={p:0,i:0,pos:'',brk:false,mins:z.interval?.mins||5,len:5,end:0,teams:phones?[]:[team(),team()],marks:{},reach:{},at:0};
let shown=0,list=false,lead=false,clipAt=0,armed='',timer,gone=null,openPart=null,intro=0,hal=0,sound=0,answers={},only=true;
try{
  const here=JSON.parse(localStorage.getItem('quiz-run-'+CODE)||'null'),o=here&&(!saved||here.at>=saved.at)?here:saved;
  if(o&&Array.isArray(o.teams)){S={...S,...o};const p=P.findIndex(g=>g.id===S.pos);if(p>=0)S.p=p}
}catch{}
let pushing;
const save=()=>{S.at=Date.now();S.pos=P[S.p]?.id;try{localStorage.setItem('quiz-run-'+CODE,JSON.stringify(S))}catch{}clearTimeout(pushing);pushing=setTimeout(()=>tell({state:S}),800)};
const disarm=()=>{clearTimeout(timer);armed=''};
// First press arms, second press within four seconds confirms
const confirmed=k=>{if(armed===k){disarm();return true}disarm();armed=k;timer=setTimeout(()=>{disarm();draw()},4000);return false};

// ---- Live link: only the screen being shown is sent, never an answer that hasn't been revealed
const ch=new BroadcastChannel('quiz-maker-'+CODE);
let frame=null,ws=null,seen=0,ready=false,players=0;
const tell=o=>{if(ready&&ws?.readyState===1)ws.send(JSON.stringify(o))};
const sendTeams=()=>tell({teams:S.teams.map(t=>({id:t.id,n:t.n}))});
const slim=m=>m?{k:m.k,id:m.id,...(m.from?{from:m.from}:{}),...(m.len?{len:m.len}:{})}:undefined;
const isClip=m=>m&&m.k!=='pic';
// Sounds, clips and pictures still to come, in order, for screens to fetch early
function coming(){
  const a=[],p=[];
  for(let i=S.p;i<P.length&&a.length<12;i++){
    const g=P[i],r=R[g.r];
    const q=g.t==='bonus'||g.t==='reveal'?[r.bonus]:g.t==='round'||(g.t==='answers'&&each(r))?[...(g.t==='round'?r.eg:[]),...r.q]:[];
    for(const x of q){const m=media(x);if(!m)continue;const l=isClip(m)?a:p;if(!l.some(y=>y.id===m.id))l.push(slim(m))}
  }
  return{ahead:a.slice(0,12),pics:p.slice(0,40)};
}
const at=(t,r)=>P.findIndex(g=>g.t===t&&g.r===r);
// Rounds that can be answered on phones now
function opened(){
  if(!phones)return[];
  const o=[];
  R.forEach((r,i)=>{
    const a=at('round',i),b=at('answers',i);
    if(a>=0&&S.p>=a&&S.p<b){const n=r.q.length;const k=!each(r)||S.p>a?n:Math.max(S.reach[r.id]||0,here()[1].k==='all'?n:here()[1].k==='q'?here()[1].i+1:0);if(k){S.reach[r.id]=Math.max(S.reach[r.id]||0,k);o.push({id:r.id,k})}}
    const c=at('bonus',i),d=at('reveal',i);
    if(c>=0&&S.p>=c&&S.p<d)o.push({id:'b-'+r.id,k:1});
  });
  return o;
}
const begun=()=>R.flatMap((r,i)=>[...(at('round',i)>=0&&S.p>=at('round',i)?[{id:r.id,n:rname(r)}]:[]),...(r.bonus&&S.p>=at('bonus',i)?[{id:'b-'+r.id,n:`Bonus question ${i+1}`}]:[])]);
function show(f){
  const c=coming();
  frame={v:1,title:z.title,theme:z.theme,phones,cams:!!z.cams,open:opened(),names:phones?begun():[],...c,...f};
  const t=JSON.stringify(frame);if(t===show.last)return;show.last=t;
  ch.postMessage({frame});tell({frame});
}
function status(on){$('st').className=on?'on':'';$('st').textContent=on?`Live: ${players} ${players===1?'player screen':'player screens'}`:`Not connected: players’ screens won’t change${why?` (${why})`:''}`}
let why='',step=0;
let other=false;
function connect(){
  step=0;
  const w=ws=new WebSocket(`${API.replace(/^http/,'ws')}/${other?'?live=':'live/'}${CODE}`);
  w.onopen=()=>{step=1;seen=Date.now();ready=false;w.send(JSON.stringify({key:KEY}))};
  w.onmessage=e=>{
    seen=Date.now();if(e.data==='pong')return;
    const m=JSON.parse(e.data);step=Math.max(step,m.host?3:2);
    if(m.rtc){call.hear(m.rtc);talkBar();return}
    if(m.host){ready=true;canCall=m.call;call.up(true);talkBar();answers=m.answers||{};merge(m.teams);sendTeams();tell({frame});tell({state:S});status(true);draw();return}
    if(!ready)return;
    if('players'in m){players=m.players;status(true)}
    if(m.teams&&merge(m.teams))draw();
    if(m.ans){((answers[m.ans.team]||={})[m.ans.r]||={})[m.ans.q]=m.ans.t;soon()}
  };
  w.onclose=e=>{if(w===ws){if(!step)other=!other;why=e.reason||`code ${e.code}, step ${step}`;ready=false;call.up(false);talkBar();status(false);setTimeout(connect,1500)}};
}
// Teams that join on their own phones appear in the scores
function merge(l){
  let new_=false;
  for(const t of l||[]){const h=S.teams.find(x=>x.id===t.id);if(!h){const b=S.teams.find(x=>!x.n.trim()&&!Object.keys(x.p).length);if(b&&phones){b.id=t.id;b.n=t.n}else S.teams.push({id:t.id,n:t.n,p:{}});new_=true}else if(!h.n.trim()&&t.n){h.n=t.n;new_=true}}
  if(new_)save();return new_;
}
let later;const soon=()=>{clearTimeout(later);later=setTimeout(()=>{const f=document.activeElement;if(f?.closest?.('#grid,#mins'))totals();else notesOnly()},250)};
setInterval(()=>{
  if(ws?.readyState!==1)return;
  if(Date.now()-seen>25000){const w=ws;ws=null;w.close();ready=false;call.up(false);status(false);connect();return}
  ws.send('ping');
},8000);
ch.onmessage=e=>{
  if(e.data.hello&&frame)ch.postMessage({frame});
  if(e.data.ended&&e.data.ended===clipAt){clipAt=-clipAt;draw()}
};

// ---- Cameras and microphones: everyone's pictures, with the mute buttons
let canCall=false,saidWhy='';
const call=QuizCall({send:o=>{if(ws?.readyState===1)ws.send(JSON.stringify(o))},box:$('faces'),loud:()=>false,boss:true,changed:w=>{if(w==='full')saidWhy='The call is full.';talkBar()},
  buttons:(p,mine,t)=>p.host?'':`<button data-hold="${p.id}" aria-pressed="${t.held.includes(p.id)}" ${t.quiet?'disabled':''}>${t.held.includes(p.id)?'Unmute':'Mute'}</button><button data-hide="${p.id}" aria-pressed="${t.hidden.includes(p.id)}">${t.hidden.includes(p.id)?'Show':'Hide'}</button>`});
function talkBar(){
  if(!z.cams)return;const s=call.state,n=s.people.filter(p=>!p.host).length;
  $('talk').hidden=false;$('tjoin').hidden=s.on||!canCall||!ready;
  for(const i of ['tmute','tmic','tcam'])$(i).hidden=!s.on;$('tmic').hidden=!s.on||!s.has;
  $('tmute').textContent=s.quiet?'Unmute everyone':'Mute everyone';$('tmute').classList.toggle('solid',!s.quiet);$('tmute').classList.toggle('quiet',s.quiet);
  $('tmic').textContent=s.mic?'Your microphone is on':'Your microphone is off';$('tcam').textContent=s.cam?'Your camera is on':'Your camera is off';
  $('tsay').textContent=!ready?'':!canCall?'Cameras and talking need the video service switching on first.':saidWhy||(!s.on?'Players can’t hear you until you do.':s.quiet?'Players can hear only you.':n?`${n} ${n===1?'player':'players'} on the call. Everyone can hear each other.`:'Nobody else is on the call yet.');
}
$('tjoin').onclick=async()=>{saidWhy='Connecting…';talkBar();try{await call.start({name:'Quizmaster',media:true});saidWhy=''}catch(e){saidWhy=e.name==='NotAllowedError'?'The browser blocked the camera and microphone. Allow them for this page, then press the button again.':'No camera or microphone could be used. Close anything else that’s using them, such as Zoom, then try again.'}talkBar()};
const muteAll=()=>{if(call.state.on)call.talk({quiet:!call.state.quiet}).catch(()=>{saidWhy='That didn’t get through. Try again.';talkBar();setTimeout(()=>{saidWhy='';talkBar()},4000)})};
$('tmute').onclick=muteAll;$('tmic').onclick=()=>{call.mic();talkBar()};$('tcam').onclick=()=>call.cam().then(talkBar);
$('faces').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.hold?'held':'hidden',id=b.dataset.hold||b.dataset.hide;call.talk({[k]:id,on:!call.state.talk[k].includes(id)}).catch(()=>{})};

// ---- Players' screens, as plain data
const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const inWords=n=>n<20?WORDS[n]:n<100?TENS[n/10|0]+(n%10?'-'+WORDS[n%10]:''):String(n);
const heckles=()=>{const t=`${inWords(S.len)} minute${S.len===1?'':'s'}`;return(z.interval.lines||[]).filter(l=>l.trim()).map(l=>l.replaceAll('{Time}',t[0].toUpperCase()+t.slice(1)).replaceAll('{time}',t))};
const answerOf=q=>({a:q.a,...(q.n?{n:q.n}:{})});
const cfg=()=>({...z.intro,on:undefined,rounds:R.filter(r=>r.q.length).map(r=>({n:rname(r),c:hue(r),a:r.art})),questions:R.reduce((n,r)=>n+r.q.length,0),clips:R.filter(r=>r.bonus).length});
function play(m){return isClip(m)?{clip:{m:slim(m),play:Math.abs(clipAt)}}:{}}
function players_(g,x){
  const r=R[g.r],c=r?hue(r):undefined,top=r?`${g.r+1}. ${rname(r)}`:'';
  if(S.brk||g.t==='hold')return show({k:'hold',back:S.p>1,check:sound||undefined});
  if(g.t==='interval'&&hal)return show({k:'hal',at:hal,name:z.prank.name,want:z.prank.want});
  if(g.t==='interval')return show({k:'interval',title:z.interval.title,pic:z.interval.pic,end:S.end,lines:heckles()});
  if(g.t==='board')return show({k:'board',h:'Final leaderboard',rows:rows()});
  if(g.t==='intro'){if(!intro)intro=Date.now();return show({k:'intro',at:intro,cfg:cfg()})}
  if(g.t==='win'){const w=ranks();if(!w.length)return show({k:'card',p:'That’s the quiz',h:'Final scores coming up',art:15});if(!intro)intro=Date.now();return show({k:'win',at:intro,win:w,cfg:cfg()})}
  // Late rounds: their questions can be looked up from when they were shown until they are answered
  const li=R.findIndex((q,i)=>q.late&&S.p>at('round',i)&&S.p<at('answers',i)),l=R[li],busy=(r&&each(r)&&g.t!=='scores')||x.k==='bonus'||x.k==='reveal';
  const clues=l&&!busy&&!each(l)?{id:l.id,n:rname(l),q:l.q.map(q=>q.t)}:undefined;
  if(g.t==='scores')return show(lead?{k:'board',h:g.last?'Final scores':'Scores',rows:rows(),clues}:{k:'card',p:g.last?'That’s the quiz':'Adding up',h:g.last?'Final scores coming up':'Scores',art:8,clues});
  const base={c,top,rid:r.id,clues};
  if(x.k==='bonus'||x.k==='reveal'){
    const q=r.bonus,on=x.k==='reveal'&&shown;
    return show({...base,c:[T.cur[0],'#ffffff'],k:'q',rid:'b-'+r.id,i:0,eg:'Bonus question',top:`Bonus question ${g.r+1}`,t:q.t||(isClip(media(q))?'What is it?':''),m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,box:true,...play(on&&q.am?q.am:media(q))});
  }
  if(x.k==='title'&&!list)return show({...base,k:'title',p:`Round ${g.r+1}${g.t==='answers'?' answers':''}`,h:rname(r),art:r.art,boxes:g.t==='round'&&!each(r)&&!r.late});
  if(x.k==='list')return show({...base,k:'list',top:top+': answers',items:r.q.map((q,i)=>({t:q.t,...(i<shown?{a:q.a}:{})}))});
  if(x.k==='q'||x.k==='eg'){
    const q=(x.k==='eg'?r.eg:r.q)[x.i],on=!!shown;
    return show({...base,k:'q',i:x.i,...(x.k==='eg'?{eg:r.eg.length>1?`Example ${x.i+1}`:'Example',rid:undefined}:{}),t:q.t||r.ask||'',m:slim(media(q)),am:on?slim(q.am):undefined,ans:on?answerOf(q):undefined,...play(on&&q.am?q.am:media(q))});
  }
  show({...base,k:'all',items:r.q.map(q=>({t:q.t||(isClip(media(q))?(r.ask||'Listen again'):r.ask),m:media(q)?.k==='pic'?slim(q.m):undefined}))});
}

// ---- Marking answers sent from phones
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();
function near(a,b){
  if(a===b)return true;const lim=b.length>9?2:b.length>4?1:0;if(!lim||Math.abs(a.length-b.length)>lim||/\d/.test(b))return false;
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return p[b.length]<=lim;
}
const QS=rid=>rid.startsWith('b-')?[R.find(r=>r.id===rid.slice(2))?.bonus].filter(Boolean):R.find(r=>r.id===rid)?.q||[];
const said=(t,rid,q)=>(answers[t.id]?.[rid]?.[q]||'').trim();
// A mark is the quizmaster's, or a match with the answer, or nought for a blank. Anything else waits to be checked
function markOf(t,rid,q){
  const m=S.marks[t.id]?.[rid]?.[q];if(m!==undefined)return m;
  const s=said(t,rid,q);if(!s)return 0;
  const a=QS(rid)[q]?.a||'',n=norm(s);
  return n&&[a,...a.split(/\s*\/\s*|\s+or\s+/i)].some(x=>norm(x)&&near(n,norm(x)))?1:null;
}
const answered=rid=>S.teams.filter(t=>t.n.trim()&&answers[t.id]);
const unchecked=rid=>QS(rid).reduce((n,_,q)=>n+answered(rid).filter(t=>markOf(t,rid,q)===null).length,0);
function marking(rid,one){
  if(!phones)return'';
  const l=answered(rid);if(!l.length)return'<section><h2>Answers from phones</h2><p>No teams have answered on a phone yet.</p></section>';
  const left=unchecked(rid),some=one===undefined&&only;
  const h=QS(rid).map((q,i)=>{
    if(one!==undefined&&i!==one)return'';
    const t=l.filter(t=>!some||markOf(t,rid,i)===null);if(!t.length)return'';
    return `<div class="mk" style="display:block;border:0;padding:0"><h3>${one===undefined?`${i+1}. `:''}<b>${esc(q.a)}</b></h3>${t.map(t=>{const m=markOf(t,rid,i);return `<div class="${m===null?'chk':''}"><em>${esc(t.n)}</em><span>${esc(said(t,rid,i)||'–')}</span><p>${[[1,'✓','Right'],[.5,'½','Half right'],[0,'✗','Wrong']].map(([v,s,w])=>`<button data-mk="${v}" data-t="${esc(t.id)}" data-r="${rid}" data-q="${i}" aria-label="${w}" aria-pressed="${m===v}">${s}</button>`).join('')}</p></div>`}).join('')}</div>`;
  }).join('');
  return `<section><h2>Answers from phones</h2><div id="mkbar"><span>${left?`${left} to check`:'All checked'}</span>${one===undefined?`<button id="only">${only?'Show every answer':'Show only ones to check'}</button>`:''}</div>${h||(some?'<p>Matching answers are ticked already.</p>':'')}</section>`;
}
const waitingFor=(rid,q)=>{if(!phones)return'';const l=S.teams.filter(t=>t.n.trim()),n=q===undefined?l.filter(t=>Object.values(answers[t.id]?.[rid]||{}).some(v=>v.trim())).length:l.filter(t=>said(t,rid,q)).length;return `<section><h2>On phones</h2><p>${n} of ${l.length} teams ${q===undefined?'have started answering':'have answered'}</p></section>`};

// ---- Private notes
const minutes=()=>`<div id="mins">${[3,5,10,15,20].map(n=>`<button data-m="${n}" class="${S.mins===n?'on':''}">${n}</button>`).join('')}<input id="mm" type="number" min="1" max="99" step="1" value="${S.mins}" aria-label="Minutes"><button data-m="set">Set minutes</button></div>`;
function setMinutes(n){n=Math.round(+n);if(!(n>=1&&n<=99))return;S.mins=S.len=n;if(P[S.p].t==='interval'&&!S.brk)S.end=Date.now()+n*60000;draw();if(!$('goto').hidden)places()}
const minsClick=e=>{const b=e.target.closest('[data-m]');if(b)setMinutes(b.dataset.m==='set'?b.parentNode.querySelector('input').value:b.dataset.m)};
const addMinute=d=>{S.len=Math.max(1,S.len+d);S.end=Math.max(Date.now(),S.end+(d>0?Math.max(0,Date.now()-S.end):0)+d*60000);draw()};
function places(){
  const label=x=>x.k==='title'?'Title':x.k==='q'?x.i+1:x.k==='eg'?`Example ${x.i+1}`:x.k==='all'?'All':'Answers list';
  $('goto').hidden=false;
  $('glist').innerHTML=[...new Set(P.map(g=>g.part))].map(n=>`<section><h2>${partName(z,P,n)}</h2>${P.map((g,i)=>{
    if(g.part!==n)return'';const st=steps(g);
    return `<div class="row"><button data-p="${i}" data-i="0" class="${i===S.p&&S.i===0?'on':''}">${esc(name(g))}</button>${st.length>1?st.map((x,j)=>j?`<button data-p="${i}" data-i="${j}" class="${i===S.p&&j===S.i?'on':''}">${label(x)}</button>`:'').join(''):''}</div>${g.t==='interval'?minutes():''}`;
  }).join('')}</section>`).join('');
}
const kind=m=>m?.k==='sound'?'sound':'clip';
function notes(g,x){
  const r=R[g.r],full=q=>esc(q.a)+(q.n?` (${esc(q.n)})`:''),sec=(h,b)=>`<section><h2>${h}</h2>${b}</section>`;
  const text=q=>esc(q.t||r.ask||'')||(media(q)?`(${({pic:'picture',sound:'sound',video:'clip',film:'film clip'})[q.m.k]})`:'');
  const qa=()=>`<ol>${r.q.map(q=>`<li>${text(q)}<b>${full(q)}</b></li>`).join('')}</ol>`;
  const one=(q,on)=>sec(on?'Answer, now showing to players':'Answer, only you can see this',`<p class="big">${esc(q.a)}</p>${q.n?`<p>${esc(q.n)}</p>`:''}`);
  const playIt=q=>isClip(media(q))?sec('What to do',`<p>Press Play ${kind(media(q))}. Every screen plays it at the same time.</p>`):'';
  if(S.brk)return sec('Break','<p>Players see the holding page. Press End break to carry on where you were. Players can test their sound here too.</p>');
  if(g.t==='hold')return sec('Before you start',`<p>Players go to</p><p class="big" style="overflow-wrap:anywhere">${esc(link().replace(/^https?:\/\//,'').split('#')[0])}</p><p>and put in the code</p><p class="big">${CODE}</p><p>Copy players’ link has the code in it already.</p>`)+(phones?sec('Teams',`<p>${S.teams.filter(t=>t.n.trim()).map(t=>esc(t.n)).join(', ')||'No teams have joined yet.'}</p><p>Each team chooses its name on a phone or laptop. A team can use more than one.</p>`):sec('Teams','<p>Teams write on paper. Type their names with the Team names button, and their points on each Scores screen.</p>'))+sec('Sound','<p>Everyone has a Test your sound button. Sound check for everyone runs the same test on every screen at once.</p>');
  if(g.t==='intro')return sec('Now playing to players','<p>The dancing at the end carries on until you press Next.</p>');
  if(g.t==='win'){const w=ranks();return w.length?sec('Now playing to players',`<p class="big">${esc(w[0].join(' and '))}</p><p>${w[1]?'Second: '+esc(w[1].join(' and '))+'. ':''}${w[2]?'Third: '+esc(w[2].join(' and '))+'. ':''}The dancing carries on until you press Next.</p>`):sec('No points yet','<p>Press Back and enter the scores, so there’s a winner to celebrate.</p>')}
  if(g.t==='board')return sec('Final leaderboard','<p>Players can see the full leaderboard. That’s everything.</p>');
  if(g.t==='interval'&&hal)return sec('Pretend restart','<p>The button gets pressed, the computer refuses, sings, then the screen malfunctions. About 45 seconds.</p><p>Fix the screen goes back to the interval. Nothing has really been restarted.</p>');
  if(g.t==='interval')return sec('Time left',`<p class="big count" data-end="${S.end}"></p><p>A bell rings on every screen at the end${heckles().length?', then your heckles start and carry on until you press Next':''}.</p>`)+sec('Length of the interval',minutes()+'<p>Choosing a length starts the clock again from there.</p>');
  if(g.t==='scores')return sec('Leaderboard showing','<p>Players can see the leaderboard. Press Next to carry on, or Enter points to go back to the table.</p>');
  const rid=g.t==='bonus'||g.t==='reveal'?'b-'+r.id:r.id;
  if(x.k==='bonus')return one(r.bonus,false)+playIt(r.bonus)+waitingFor(rid,0);
  if(x.k==='reveal')return one(r.bonus,shown)+marking(rid,0);
  if(x.k==='q'||x.k==='eg'){const q=(x.k==='eg'?r.eg:r.q)[x.i],n=x.k==='q'&&r.q[x.i+1];return one(q,shown)+playIt(q)+(x.k==='q'?(g.t==='answers'?marking(rid,x.i):waitingFor(rid,x.i)):'')+(n?sec('Coming next',`<p>${x.i+2}. ${text(n)} <b>${full(n)}</b></p>`):'')}
  if(g.t==='answers')return marking(rid)+sec(x.k==='list'?`${shown} of ${r.q.length} answers showing`:'Questions and answers, only you can see these',qa());
  if(x.k==='title'&&!each(r)&&!r.late)return waitingFor(rid)+sec(list?'Read these out. Players can see the questions':'Read these out. Players see only the name of the round',qa());
  return waitingFor(rid)+sec('Questions and answers, only you can see these',qa());
}

// ---- Scores: points typed in, or added up from the marks
const num=v=>/^\d+([.,]\d+)?$/.test(String(v).trim())?parseFloat(String(v).replace(',','.')):0;
const worth=q=>+q.p>0?+q.p:1,tidy=n=>Math.round(n*100)/100;
const auto=(t,c)=>{
  if(!phones)return'';const l=c.id==='bonus'?R.filter(r=>r.bonus).map(r=>'b-'+r.id):[c.id];
  const done=l.filter(rid=>{const i=R.findIndex(r=>r.id===rid.replace(/^b-/,''));return S.p>=at(rid.startsWith('b-')?'reveal':'answers',i)});if(!done.length)return'';
  return tidy(done.reduce((a,rid)=>a+QS(rid).reduce((b,q,i)=>b+(markOf(t,rid,i)||0)*worth(q),0),0));
};
const cell=(t,c)=>String(t.p[c.id]??'').trim()!==''?num(t.p[c.id]):+auto(t,c)||0;
const total=t=>tidy(COLS.reduce((a,c)=>a+cell(t,c),0));
const live=()=>S.teams.filter(t=>t.n.trim()||total(t)>0||!phones),tname=t=>t.n.trim()||`Team ${S.teams.indexOf(t)+1}`;
const place=t=>{const n=total(t),a=live().map(total);return 1+a.filter(x=>x>n).length+(a.filter(x=>x===n).length>1?'=':'')};
const rows=()=>live().map(t=>({n:tname(t),s:total(t),p:String(place(t))})).sort((a,b)=>b.s-a.s);
const ranks=()=>[...new Set(live().map(total).filter(n=>n>0))].sort((a,b)=>b-a).slice(0,3).map(n=>live().filter(t=>total(t)===n).map(tname));
function totals(){const any=live().some(t=>total(t)>0);S.teams.forEach((t,i)=>{if(!$('tot'+i))return;COLS.forEach((c,j)=>{$(`p${i}-${j}`).placeholder=auto(t,c)});$('tot'+i).textContent=total(t);$('pl'+i).textContent=any?place(t):'–'})}
const check=e=>{const v=e.value.trim();e.setAttribute('aria-invalid',!!v&&!/^\d+([.,]\d+)?$/.test(v))};
function table(g){
  const now=P.filter(q=>q.part===g.part&&(q.t==='answers'||q.t==='reveal')).map(q=>q.t==='reveal'?'bonus':R[q.r].id),left=phones?COLS.reduce((n,c)=>n+(c.id==='bonus'?0:S.p>at('answers',c.i)?unchecked(c.id):0),0):0;
  $('grid').innerHTML=`<table><thead><tr><th class="w">Team</th>${COLS.map(c=>`<th class="${now.includes(c.id)?'now':''}" style="--c:${c.c[0]};--t:${c.c[1]}" title="${esc(c.n)}">${c.id==='bonus'?'Bonus':c.i+1}</th>`).join('')}<th class="w r">Total</th><th class="w r">Place</th><th class="w"></th></tr></thead><tbody>${S.teams.map((t,i)=>`<tr><td><input id="n${i}" data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of team ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}"></td>${COLS.map((c,j)=>`<td><input id="p${i}-${j}" data-i="${i}" data-j="${j}" inputmode="decimal" maxlength="5" autocomplete="off" aria-label="Team ${i+1}, ${esc(c.n)} points" value="${esc(t.p[c.id]??'')}"></td>`).join('')}<td class="tot" id="tot${i}"></td><td class="pl" id="pl${i}"></td><td class="x"><button data-x="${i}" aria-label="Remove team ${i+1}">×</button></td></tr>`).join('')}</tbody></table><button id="s-add" class="solid" style="margin:10px 4px">Add team</button><p style="padding:4px">${phones?`Points from phones are filled in from your marks. Type over one to change it.${left?` ${left} ${left===1?'answer still needs':'answers still need'} checking.`:''}`:'Outlined columns are the ones to fill in now.'}</p>`;
  S.teams.forEach((t,i)=>COLS.forEach((c,j)=>check($(`p${i}-${j}`))));
  totals();
}

// ---- Drawing
function drawPath(){
  const part=P[S.p].part,open=openPart??part,done=n=>P.findLastIndex(g=>g.part===n)<S.p;
  $('path').innerHTML='<h2>Running order</h2>'+[...new Set(P.map(g=>g.part))].map(n=>`<button class="part ${done(n)?'done':''}" data-part="${n}" aria-expanded="${n===open}"><span>${partName(z,P,n)}</span><span>${done(n)?'Done':n===part?'Now':''}</span></button>${n===open?`<ol>${P.map((g,i)=>g.part===n?`<li class="${i<S.p?'done':i===S.p?'now':''}"><button data-p="${i}" ${i===S.p?'aria-current="step"':''}>${esc(name(g))}</button></li>`:'').join('')}</ol>`:''}`).join('');
}
function here(){const g=P[S.p]||P[0];return[g,steps(g)[S.i]||steps(g)[0]]}
function notesOnly(){const [g,x]=here();$('priv').innerHTML=notes(g,x);if(g.t==='scores'&&lead||g.t==='board')players_(g,x)}
function draw(){
  S.p=Math.max(0,Math.min(S.p,P.length-1));
  const g=P[S.p],st=steps(g);S.i=Math.max(0,Math.min(S.i,st.length-1));
  const x=st[S.i],r=R[g.r],nx=st[S.i+1],ng=P[S.p+1],answering=g.t==='answers'||g.t==='reveal';
  if(g.t==='interval'&&!S.end){S.len=S.mins;S.end=Date.now()+S.mins*60000}
  save();drawPath();players_(g,x);
  $('now').textContent=S.brk?'Break':name(g);
  $('phase').hidden=S.brk||!['round','bonus','answers','reveal'].includes(g.t);
  $('phase').textContent=answering?'Answers':'Answers locked';$('phase').className=answering?'ans-on':'';
  $('pips').innerHTML=!S.brk&&r&&st.some(s=>s.k==='q')&&x.k!=='title'?r.q.map((_,i)=>`<button data-q="${i}" aria-label="Question ${i+1}" ${x.k==='q'&&x.i===i?'aria-current="true"':''}>${i+1}</button>`).join(''):'';
  const grid=g.t==='scores'&&!lead&&!S.brk;
  $('grid').hidden=!grid;$('desk').hidden=grid;if(grid)table(g);
  $('priv').innerHTML=notes(g,x);
  $('desk').classList.toggle('read',!S.brk&&!!r&&['title','list','all'].includes(x.k)&&!(phones&&answering));
  // Reveal: only while giving answers, and on the examples
  const peek=S.brk?'':x.k==='list'?(shown<r.q.length?`Reveal answer ${shown+1}`:'Hide answers'):(x.k==='eg'||(answering&&(x.k==='q'||x.k==='reveal')))?(shown?'Hide answer':'Reveal answer'):'';
  $('peek').textContent=peek;$('peek').style.visibility=peek?'':'hidden';
  let ex='',hot=false;const m=current();
  if(S.brk||g.t==='hold')ex='Sound check for everyone';
  if(!S.brk){
    if(isClip(m)){const w=kind(m);ex=clipAt>0?`Stop ${w}`:clipAt?`Play ${w} again`:`Play ${w}`;hot=!answering}
    else if(x.k==='list'&&shown<r.q.length)ex=armed==='all'?'Press again to reveal all':'Reveal them all';
    else if(g.t==='round'&&x.k==='title')ex=each(r)||r.late?'Skip to all the questions':list?'Show just the name':'Show all the questions';
    else if(g.t==='intro'||(g.t==='win'&&ranks().length))ex='Play it again';
    else if(g.t==='interval'&&!hal)ex='Add a minute';
    else if(g.t==='scores')ex=lead?'Enter points':'Show leaderboard to players',hot=!lead;
  }
  $('extra').textContent=ex;$('extra').hidden=!ex;$('extra').classList.toggle('solid',hot);
  $('less').hidden=S.brk||g.t!=='interval'||!!hal;
  $('prank').hidden=S.brk||g.t!=='interval'||!z.prank?.on;$('prank').textContent=hal?'Fix the screen':'Pretend to restart the quiz';
  $('undo').hidden=!gone||!grid;
  $('brk').textContent=S.brk?'End break':'Show holding page';$('reset').textContent=armed==='reset'?'Press again to start over':'Start quiz again';
  $('prev').disabled=!S.brk&&S.p===0&&S.i===0;
  const to=nx?(nx.k==='q'?`Question ${nx.i+1}`:nx.k==='eg'?'Example':nx.k==='all'?'All the questions':'Answers list'):ng?name(ng):'';
  $('next').textContent=S.brk?'End break':to?`Next: ${to.length>26?to.slice(0,25)+'…':to}`:'The end';$('next').disabled=!S.brk&&!to;
}
function current(){const [g,x]=here(),r=R[g.r],q=x.k==='bonus'||x.k==='reveal'?r.bonus:x.k==='q'?r.q[x.i]:x.k==='eg'?r.eg[x.i]:null;return q?(shown&&q.am?q.am:media(q)):null}

// ---- Moving about
function clear(){disarm();sound=0;hal=0;shown=0;list=false;lead=false;clipAt=0;gone=null;openPart=null}
function go(p,i=0){clear();const was=S.p;S.p=p;S.i=i;S.brk=false;if(was!==p){intro=0;S.end=0}draw();$('path').querySelector('.now')?.scrollIntoView({block:'nearest'})}
function next(){if(S.brk){S.brk=false;return draw()}if(S.i<steps(P[S.p]).length-1)go(S.p,S.i+1);else if(S.p<P.length-1)go(S.p+1)}
function prev(){if(S.brk){S.brk=false;return draw()}if(S.i>0)go(S.p,S.i-1);else if(S.p>0)go(S.p-1,steps(P[S.p-1]).length-1)}
function reveal(){const [g,x]=here();if($('peek').style.visibility)return;disarm();if(x.k==='list')shown=shown<R[g.r].q.length?shown+1:0;else{shown=shown?0:1;clipAt=0}draw()}
function extra(){
  const [g,x]=here();if($('extra').hidden)return;
  if(S.brk||g.t==='hold'){sound=Date.now();return draw()}
  if(isClip(current()))clipAt=clipAt>0?0:Date.now();
  else if(x.k==='list'){if(confirmed('all'))shown=R[g.r].q.length}
  else if(g.t==='round'){if(each(R[g.r])||R[g.r].late)return go(S.p,steps(g).length-1);list=!list}
  else if(g.t==='intro'||g.t==='win')intro=0;
  else if(g.t==='interval')return addMinute(1);
  else if(g.t==='scores')lead=!lead;
  draw();
}
const link=()=>new URL('./',location.href).href.split('#')[0]+'#'+CODE;

// ---- Controls
addEventListener('click',e=>{if(e.detail&&e.target.closest?.('button'))document.activeElement?.blur()},true);
$('prank').onclick=()=>{hal=hal?0:Date.now();draw()};
$('next').onclick=next;$('prev').onclick=prev;$('peek').onclick=reveal;$('extra').onclick=extra;
$('path').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)go(+b.dataset.p);else{openPart=+b.dataset.part;draw()}};
$('pips').onclick=e=>{const b=e.target.closest('[data-q]');if(b)go(S.p,steps(P[S.p]).findIndex(x=>x.k==='q'&&x.i===+b.dataset.q))};
$('brk').onclick=()=>{S.brk=!S.brk;clipAt=0;draw()};
$('reset').onclick=()=>{if(confirmed('reset')){S.teams.forEach(t=>{t.p={}});S.marks={};S.reach={};answers={};tell({clear:true});go(0)}else draw()};
$('jump').onclick=places;$('less').onclick=()=>addMinute(-1);
function names(focus){
  $('names').hidden=false;
  $('nlist').innerHTML=S.teams.map((t,i)=>`<div><input data-i="${i}" maxlength="40" autocomplete="off" aria-label="Name of team ${i+1}" placeholder="Team ${i+1}" value="${esc(t.n)}">${total(t)>0?'':`<button data-r="${i}" aria-label="Remove team ${i+1}">Remove</button>`}</div>`).join('');
  $('nlist').querySelectorAll('input')[focus]?.focus();
}
$('tn').onclick=()=>names(S.teams.findIndex(t=>!t.n.trim()));
$('nlist').oninput=e=>{S.teams[e.target.dataset.i].n=e.target.value;save()};
$('nlist').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){const i=+e.target.dataset.i+1;if(i===S.teams.length)S.teams.push(team());save();names(i)}};
$('nlist').onclick=e=>{const b=e.target.closest('[data-r]');if(b){S.teams.splice(+b.dataset.r,1);save();names(-1)}};
$('n-add').onclick=()=>{S.teams.push(team());save();names(S.teams.length-1)};
$('n-back').onclick=()=>{while(S.teams.length>1&&!S.teams.at(-1).n.trim()&&!total(S.teams.at(-1)))S.teams.pop();$('names').hidden=true;sendTeams();draw()};
$('g-back').onclick=()=>{$('goto').hidden=true};
$('glist').onclick=e=>{const b=e.target.closest('[data-p]');if(b){$('goto').hidden=true;go(+b.dataset.p,+b.dataset.i)}else minsClick(e)};
$('priv').onclick=e=>{
  const b=e.target.closest('[data-mk]');
  if(b){const d=b.dataset;((S.marks[d.t]||={})[d.r]||={})[d.q]=+d.mk;save();notesOnly();return}
  if(e.target.id==='only'){only=!only;notesOnly();return}
  minsClick(e);
};
for(const id of ['glist','priv'])$(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')setMinutes(e.target.value)});
$('undo').onclick=()=>{S.teams.splice(gone.i,0,gone.t);gone=null;sendTeams();draw()};
$('grid').onclick=e=>{
  if(e.target.id==='s-add'){S.teams.push(team());draw();return $('n'+(S.teams.length-1)).focus()}
  const b=e.target.closest('[data-x]');if(b){const i=+b.dataset.x;gone={i,t:S.teams.splice(i,1)[0]};if(phones)sendTeams();draw()}
};
$('grid').oninput=e=>{const d=e.target.dataset,t=S.teams[d.i];if(d.j===undefined)t.n=e.target.value;else{t.p[COLS[d.j].id]=e.target.value;check(e.target)}totals();save()};
$('grid').onchange=e=>{if(e.target.dataset.j===undefined)sendTeams()};
$('grid').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;const d=e.target.dataset,i=+d.i+1;(d.j===undefined?$('n'+i):$(`p${i}-${d.j}`))?.focus()});
$('open').onclick=async()=>{try{await navigator.clipboard.writeText(link());$('open').textContent='Copied'}catch{$('open').textContent=link()}setTimeout(()=>{$('open').textContent='Copy players’ link'},4000)};
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||!$('goto').hidden||!$('names').hidden||['INPUT','SELECT'].includes(e.target.tagName))return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest?.('button'))return;
  const f={ArrowRight:next,PageDown:next,' ':next,Enter:next,ArrowLeft:prev,PageUp:prev,a:reveal,...(z.cams?{m:muteAll}:{})}[e.key.length===1?e.key.toLowerCase():e.key];
  if(f){e.preventDefault();f()}
});
setInterval(()=>document.querySelectorAll('.count[data-end]').forEach(e=>{const s=Math.max(0,Math.ceil((e.dataset.end-Date.now())/1000));e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}),200);
document.title=`Quizmaster: ${z.title}`;$('qname').textContent=`${z.title} (${CODE})`;$('ed').href=`edit.html#${CODE}-${KEY}`;
$('lock').hidden=true;$('warn').hidden=$('main').hidden=false;
$('pv').firstElementChild.src=`./?preview=${CODE}`;
new ResizeObserver(()=>{$('pv').firstElementChild.style.transform=`scale(${$('pv').clientWidth/1280})`}).observe($('pv'));
status(false);talkBar();draw();connect();
})();
