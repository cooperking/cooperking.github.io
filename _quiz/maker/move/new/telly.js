(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='781bb1aaf0'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('781bb1aaf0'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A television that shows a quiz to everybody in the room. Its first page has a square and five letters, and a phone that points at the square, or has the letters typed in, sends a quiz there (worker/telly.js).
// QZ.telly.wait() is the television's side, and offer(), ask() and send() are a phone's. A quiz is remembered with the room it was sent to, so that the phone is quiet in it (room.js)
{
const {esc,API}=QZ,get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const LETTERS=/^[BCDFGHJKLMNPQRSTVWXZ]{5}$/,IDS='abcdefghijklmnopqrstuvwxyz0123456789',five=t=>String(t||'').toUpperCase().replace(/[^A-Z]/g,'');
// The room this television is in, which it keeps
const room=()=>{let r=get('quiz-telly');if(!/^[a-z0-9]{6}$/.test(r||'')){r=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>IDS[x%36]).join('');put('quiz-telly',r)}return r};
const address=()=>(QZ.join?.short?.(QZ.join.site())||QZ.home().replace(/^https?:\/\//,'').replace(/\/$/,''));

// ---- On a television. As in link.js, the service’s own address comes first where a page has two, and then they take turns. drawn(code): it has letters, or none while there is no link. shown(quiz, by): a phone has sent a quiz
function wait(drawn,shown){
  let ws,code='',tries=0,over=false,again,beat;
  const go=()=>{
    if(over)return;clearTimeout(again);let w;try{w=ws=new WebSocket(`${(tries%2?API:window.QUIZ_ALSO||API).replace(/^http/,'ws')}/live/screen?r=${room()}${code?'&c='+code:''}`)}catch{return}
    w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(over||w!==ws)return;if(m.screen){tries=0;code=m.screen;drawn(code)}if(m.show)shown(m.show,String(m.by||''))};
    w.onclose=()=>{if(over||w!==ws)return;ws=null;if(tries++)drawn('');again=setTimeout(go,tries===1&&window.QUIZ_ALSO?200:Math.min(60000,1500*2**Math.min(6,tries)))};
  };
  const look=()=>{if(!document.hidden&&!over&&(!ws||ws.readyState>1)){tries=Math.min(tries,1);go()}};document.addEventListener('visibilitychange',look);addEventListener('online',look);
  beat=setInterval(()=>{if(ws?.readyState===1)ws.send('ping')},30000);go();
  return{stop(){over=true;clearTimeout(again);clearInterval(beat);document.removeEventListener('visibilitychange',look);removeEventListener('online',look);try{ws?.close()}catch{}}};
}

// ---- On a phone. Sends a quiz to the television with these letters, and gives {ok} or {no}
async function send(code,quiz){
  try{const by=String(get('quiz-name')||get('quiz-friends-me')||'').slice(0,18)||'A phone',o=await(await fetch(`${API}/api/screen`,{method:'POST',body:JSON.stringify({code:five(code),quiz,by:by+' (new look)'})})).json();if(o.ok){waiting('');if(o.room)put('quiz-room-'+quiz,{i:o.room,by:'square'})}return o.ok?o:{no:o.no||'code'}}catch{return{no:'net'}}
}
// The quiz that was made for the television whose square this phone pointed at goes there once, when it is run
async function bring(quiz){const c=waiting();if(!c)return;const o=await send(c,quiz);if(o.no&&o.no!=='net')waiting('')}
// What it says when an address has tried too often. n: for how many minutes, when that is known
const later=n=>WHY.wait.replace('a minute',(n=Math.ceil(+n))>1&&n<1e4?`${n} minutes`:'a minute');
const WHY={code:'No television is showing those letters. Look at them again: they change.',wait:'That’s a lot of tries. Wait a minute, and try again.',net:'That didn’t get through. Check your connection and try again.'};
// The television that is waiting for a quiz which is still to be made or chosen, for half an hour
const waiting=c=>{try{if(c!==undefined)c?sessionStorage.setItem('quiz-telly',JSON.stringify({c,at:Date.now()})):sessionStorage.removeItem('quiz-telly');const o=JSON.parse(sessionStorage.getItem('quiz-telly'));return o&&Date.now()-o.at<18e5?o.c:''}catch{return''}};
// Asks for the letters of a television, in a box over the page. d: the page's own dialog, or none. quiz: its code. done: what comes after
function ask(quiz,done,d){
  const own=!d;if(own){d=document.createElement('dialog');d.className='telly-ask';document.body.append(d);d.addEventListener('close',()=>d.remove())}
  d.innerHTML=`<form class="telly-f"><h2>Show it on a television</h2><p>Open Griffquiz on the television. Point this phone’s camera at the square there, or type the five letters beside it.</p><label>The television’s letters<input maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"></label><p role="status"></p><div class="acts row"><button class="solid">Show it</button><button type="button" data-close>Not now</button></div><p><a href="television.html" target="_blank" rel="noopener">How to open it on a television</a></p></form>`;
  const i=d.querySelector('input'),s=d.querySelector('[role=status]');let busy=false;d.querySelector('[data-close]').onclick=()=>d.close();if(!d.open)d.showModal();i.focus();
  const go=async()=>{const c=five(i.value);if(busy)return;if(!LETTERS.test(c)){s.textContent=c.length===5?'Those aren’t a television’s letters. They have no A, E, I, O or U.':'Five letters, as the television shows them.';return i.focus()}busy=true;s.textContent='Sending it…';const o=await send(c,quiz);busy=false;if(!d.open)return;if(!o.ok){s.textContent=WHY[o.no]||WHY.net;return i.focus()}
    d.innerHTML='<h2 tabindex="-1">It’s on the television</h2><p>Everybody in the room joins by pointing a phone at it. The television plays the sound.</p><div class="acts row"><button type="button" class="solid">Good</button></div>';d.querySelector('button').onclick=()=>d.close();d.querySelector('button').focus();done?.(o)};
  d.querySelector('form').onsubmit=e=>{e.preventDefault();go()};i.oninput=()=>{s.textContent='';if(LETTERS.test(five(i.value)))go()};
}
// The page that the square on a television leads to: what it shall show. box: where it goes. o: {mine: this person's quizzes [{code,key,title,n}], maker: they can make one, guest: nobody has signed in on this phone, friends: games are on, open(quiz): the page for one of their own, quick(): chooses a quick game}
function offer(box,code,o){
  const past=c=>QZ.lately?.of(c)?.done?.at,had=new Set(),l=[];for(const q of o.mine||[])if(!past(q.code)&&!had.has(q.code)){had.add(q.code);l.push({code:q.code,t:q.title||'Your quiz',s:q.n?'You run a round of it':'Your quiz',...(q.n?{to:`./#${q.code}`}:{own:q})})}
  // One that is on now comes first, whoever made it
  const now=(QZ.lately?.all()||[]).filter(x=>!x.done?.at&&Date.now()-Math.max(x.at||0,x.on||0)<12*36e5);for(const x of now){const k=l.findIndex(q=>q.code===x.code),q=k<0?{code:x.code,t:x.t||'A quiz',to:`./#${x.code}`}:l.splice(k,1)[0];if(had.has('*'+x.code))continue;had.add('*'+x.code);l.unshift({...q,s:x.n?`You’re playing as ${x.n}`:q.s||'You’ve joined it'})}
  const row=q=>`<button type="button" class="telly-q" data-q="${esc(q.code)}"><span><b>${esc(q.t)}</b><small>${esc(q.s)}</small></span><i>Show it</i></button>`,first=l.slice(0,3),rest=l.slice(3,30);
  const quizzes=first.length?`<div class="telly-l">${first.map(row).join('')}${rest.length?`<details><summary>Another of your quizzes</summary>${rest.map(row).join('')}</details>`:''}</div>`:'',
    others=`<div class="telly-n">${o.friends?`<button type="button" class="telly-g ${first.length?'':'solid'}" data-new="game"><b>Start a game now</b><small>Choose one that’s ready-made. No cameras.</small></button>`:''}${o.maker?`<button type="button" class="telly-g" data-new="quick"><b>A quick game with your cameras on</b><small>Choose a ready-made round. Everybody’s picture is on the television.</small></button><button type="button" class="telly-g" data-new="make"><b>Make a quiz</b><small>Your own questions, or ready-made ones.</small></button>`:''}</div>`,
    makes=o.guest&&!o.maker?'<p class="telly-s">Do you make quizzes? <a href="#signin">Sign in</a> to show one, or to play with your cameras on.</p>':'';
  // Drawn again when more is known, it leaves a box alone that somebody is typing in, where it stands, and what is being said about it
  const was=box.dataset.tv===code&&box.querySelector('form'),kept=!!was&&(was.contains(document.activeElement)||!!was.querySelector('input').value);box.dataset.tv=code;
  if(kept){const at=was.getBoundingClientRect().top;box.querySelector('.telly-l')?.remove();box.querySelector('.telly-s')?.remove();box.querySelector('[role=status]').insertAdjacentHTML('beforebegin',quizzes);box.querySelector('.telly-n').outerHTML=others;was.insertAdjacentHTML('afterend',makes);scrollBy(0,was.getBoundingClientRect().top-at)}
  else box.innerHTML=`<h1 tabindex="-1">What shall the television show?</h1><p class="telly-c" aria-label="The television’s letters: ${code.split('').join(' ')}">${[...code].map(c=>`<b>${c}</b>`).join('')}</p>
${quizzes}<p role="status"></p>
${others}
<form><label>A quiz somebody has sent you<span><input maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="Its five letters"><button>Show it</button></span></label></form>${makes}`;
  const s=box.querySelector('[role=status]'),i=box.querySelector('input');let busy=false;
  const show=async(q,to)=>{if(busy)return;busy=true;s.textContent='Sending it…';s.scrollIntoView({block:'nearest'});const r=await send(code,q);busy=false;if(!r.ok)return void(s.textContent=WHY[r.no]||WHY.net);s.textContent='It’s on the television.';location.href=typeof to==='string'?to:await o.open(to)};
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){const q=l.find(q=>q.code===b.dataset.q);return void show(q.code,q.to||q.own)}const k=b.dataset.new;if(k==='game')location.href=`friends.html#tv=${code}`;else if(k){waiting(code);k==='quick'?o.quick():location.hash='#make'}};
  box.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const c=five(i.value.replace(/^.*#/,''));if(c.length!==5){s.textContent='A code is five letters.';return i.focus()}s.textContent='Looking for it…';
    try{const x=await(await QuizLink.fetch(`${API}/api/exists?code=${c}`)).json();if(x.exists===undefined&&x.error!=='wait')throw 0;if(!x.exists)return void(s.textContent=x.error==='wait'?later(x.mins):x.over?'That game has finished.':`There’s no quiz with the code ${c}. Check it with whoever sent it.`)}catch{return void(s.textContent=WHY.net)}show(c,`./#${c}`);
  };
  if(!kept)box.querySelector('h1').focus({preventScroll:true});
}
QZ.telly={LETTERS,room,wait,send,bring,ask,offer,waiting,address,why:n=>WHY[n]||WHY.net};
}
