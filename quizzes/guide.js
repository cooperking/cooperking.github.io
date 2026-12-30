(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='45338f292b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('45338f292b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// On a player's page: one line that says what to do now, and "How do I…?", which answers for the moment the player is in.
// QZ.guide.line(s) and QZ.guide.list(s) work from what the page knows, s, made by moment() in play.js
{
const {esc}=QZ,$=i=>document.getElementById(i);
const VOTE={would:'Choose the truest answer, or the funniest.',sketch:'What is it? Type your guess.',bluff:'Which one is true? Choose it.',fib:'Which one is the fib? Choose it.',dare:'Vote for the best one.'};
const opts=s=>({tv:s.tv,paper:s.paper,aloud:s.aloud,alone:s.alone,role:s.role});
// How this question is answered: {do, tip, keys}, or null when no question is on the screen
const way=s=>s.k==='q'?QZ.how(s.y?{y:s.y,d:s.d}:s.o?'choice':'text',opts(s)):null;
// What is left to answer from earlier, and how to get to it
const left=s=>`You still have ${s.owed} ${s.owed===1?'question':'questions'} to finish.${s.k==='interval'?' There’s time now.':''} ${s.tv?`Go to “${s.owed} to finish” and press OK.`:`Press “${s.owed} to finish”.`}`;
// What to do now. '' when the screen says it already
function line(s){
  if(!s.joined)return'';if(s.wrote&&s.k==='q'&&!s.ans&&s.able&&!(s.turn&&s.role==='up'))return'You wrote this one, so it doesn’t count for you. The others are answering.';if(s.over&&s.k==='q'&&!s.ans&&s.able)return'That’s the end of this one for you.';if(s.half&&s.able)return s.waited?`The others are waiting.${s.togo?` ${s.togo} still to do.`:''}`:s.togo?`${s.togo} still to do.`:s.sure?'You can still change it.':s.k==='q'?'You’re still writing.':'You’re still writing one.';
  // room: phones are playing in the room of this television, so nobody needs the remote
  const here=s.room?'.':', or press OK to answer here.';if(s.screen&&s.tv&&s.phones&&s.read)return`${s.read.i>=0?`Question ${s.read.i+1} is`:'The questions are'} being read out. Answer on your phones${here}`;
  // Nothing on a screen of answers, where there is nothing to answer
  if(s.screen&&s.tv&&s.phones&&(s.k==='hold'||['title','all'].includes(s.k)&&(s.boxes||s.can)))return s.k==='hold'?'':`Answer on your phones${here}`;
  if(s.tv&&s.able&&s.k==='hold')return'You answer here, with the remote. Arrows move, OK chooses.';
  if(s.k==='title'&&s.boxes&&s.read&&(s.able||s.paper))return`${s.read.i>=0?`Listen: the quizmaster is reading out question ${s.read.i+1}.`:'Listen: the quizmaster is reading out the questions.'} ${s.left===0?'All your answers are in.':`Type each answer beside its number.${s.tv?' OK brings up the letters.':''}`}`;
  if(s.k==='title'&&s.boxes&&s.able&&s.can)return s.left===0?'Your answers are all in. You can still change them.':`Type each answer beside its number.${s.tv?' OK brings up the letters.':''}`;
  if(s.k==='all'&&s.able&&s.can)return s.left===0?'Your answers are all in. You can still change them.':`Answer under each question.${s.tv?' OK in a box brings up the letters.':''}`;
  if(s.able&&s.owed&&!s.last&&s.k!=='q')return left(s);
  if(s.k!=='q'||s.ans)return'';
  if(s.eg)return'Just an example. Nothing to answer.';
  if(s.paper||s.aloud)return way(s).do;
  // A big screen: nothing once someone has buzzed or while a countdown needs the room, or for the kinds that are said out loud or that one team writes
  if(s.screen&&s.turn&&s.turn<3&&s.phones)return s.turn===2&&s.guesses&&s.tv?`Guess on your phones${s.room?'.':', or press OK to guess here.'}`:'';
  if(s.screen&&s.tv&&s.phones&&s.phase==='vote')return s.two?`Give theirs a mark out of five on your phones. ${s.all?'You both score':'The higher mark wins'}.`:`${{bluff:'Which one is true?',fib:'Which one is the fib?',sketch:'What is it?'}[s.y]||'Vote for your favourite, not your own.'} ${s.y==='sketch'?'Guess':'Choose'} on your phones.`;
  if(s.screen)return s.buzz&&s.taken?'':s.tv&&s.phones?!s.can&&!s.buzz&&!s.voting?'':`${s.buzz?'Buzz':'Answer'} on your phones${here}`:s.clock?'':s.buzz?'Buzz on your phone.':s.can&&!s.phase&&!['describe','fib'].includes(s.y)?'Answer on your phone or laptop.':'';
  if(!s.able||s.buzz)return'';
  if(s.phase==='vote')return s.role==='up'&&s.y!=='would'?'':s.voting?s.y==='would'&&s.role!=='up'&&!s.vote?`Guess: which answer will ${s.game?.up||'that person'} choose?`:s.two?s.vote?'You can still change your mark.':'Give theirs a mark out of five.':s.vote?'You can still change your vote.':s.y==='bluff'&&s.val?'Which one is true? Yours is left out.':VOTE[s.y]||'Vote for your favourite.':'';
  if(s.phase==='show')return'Have a look at everyone’s answers.';
  // A turn in a quiz that runs itself: guesses are judged one by one
  if(s.turn&&s.turn<3&&s.role==='rest'&&!s.can)return s.guesses?'Get ready to guess.':'';if(s.turn===2&&s.role==='rest'&&s.guesses)return s.tv&&!s.got?'Guess as often as you like. OK brings up the letters.':'';if(s.turn===2&&s.y==='describe')return'';
  // The card a team is given says what to do with it
  if(s.role==='up'||s.y==='fib'||s.y==='would'&&s.val)return'';
  if(!s.can)return s.sealed?'This one stays as it was. You answer again from the next question.':s.waits?'Wait to see who’s up.':s.val?'Your answer is in. Now wait and see.':s.closed?'This question is closed.':'';
  if(s.y==='would')return`Write an answer for ${s.game?.up||'that person'}. It can be true, or funny.`;
  const w=way(s);if(s.knew&&!s.val)return'';if(s.val&&['letters','clues','hunt','dare','trail'].includes(s.y))return'';return s.val&&s.y!=='describe'?'You can still change it.':[w.do,s.tv&&w.keys].filter(Boolean).join(' ');
}
const LULL={hold:'Nothing yet. The quiz starts when everyone’s here.',interval:'Nothing. We’re back when the clock runs out.',board:'Nothing. Have a look at the scores.',list:'Nothing. Watch the answers come up.',all:'Look over the questions again.',card:'Nothing. The next part is coming.',note:'Nothing. Just look.',intro:'Sit back and watch.',win:'Sit back and watch.',hal:'Sit back and watch.'};
// Every question a player might have just now, each with its answer and a button that does it. b: [words, id of the button to press]
function list(s){
  const l=[],add=(q,a,...b)=>{if(a)l.push({q,a,b:b.filter(Boolean)})},w=way(s),now=line(s),owes=s.able&&s.owed>0,mine=s.able&&!s.alone;
  add('What do I do now?',s.game?.now||now||(s.k==='q'?s.ans?'Nothing. The next question comes by itself.':s.buzz?w.do:s.role==='up'?w.do:s.screen||s.able?'Watch the screen.':'Watch, or join a team to answer.':s.how?'See how this part works. It starts in a moment.':LULL[s.k]||'Nothing yet. A question is coming.'),owes?[s.owed===1?'Finish it now':'Finish them now','mya']:null);
  if(s.game)add('get somebody else in?',`They open ${s.game.site} and type the code ${s.game.code}. The same goes for you on another phone or tablet: type the same name.`);
  if(s.paper||s.aloud)add('answer?',s.paper?'Write your answers on paper. The quizmaster adds up the points.':'Say your answer out loud. The quizmaster gives the points.');
  else if(s.screen)add('answer?',s.tv?'Use your phone: point its camera at the square under Show how to join. Or play here, with the remote.':'Join a team first.',s.tv&&s.phones?['Show how to join','mhow']:null,s.tv&&s.phones?['Play here, with the remote','here']:null);
  else if(!s.able)add('answer?','Join first, and the boxes and buttons appear here.',s.free?[s.alone?'Join in':'Join a team','mya']:null);
  else add('answer?',w&&!s.ans&&!s.eg?[w.do,s.tv&&w.keys||w.tip].join(' ').trim():'When a question comes, its boxes or buttons appear on this screen. Nothing needs sending.',s.tv?['Just watch on this TV','away']:null);
  if(s.able&&!s.buzz)add('change an answer?','Answer again. The last one counts.');
  if(owes)add('finish the ones I left?',`You have ${s.owed} still to answer. ${s.tv?'Your letters go in the box under each question, and Skip goes on to the next.':'They wait in the list until the round closes.'}`,[`${s.owed} to finish`,'mya']);else if(s.able)add('go back to an earlier question?',s.rounds?'Open My answers. Everything you can still change is there.':'You can’t just now. The earlier ones are closed.',s.rounds||s.any?['My answers','mya']:null);
  if(s.tv)add('use the remote?',`Arrows move and OK chooses. Back closes things. Press it twice to leave the quiz.${s.able?' TV keyboard, beside the letters, brings up the television’s own. On many remotes its microphone button takes words there.':''}`);
  if(s.call)add('see and hear everyone?',s.live?s.has?`Your microphone is ${s.mic?'on':'off'} and your camera is ${s.cam?'on':'off'}.`:'You can see and hear them. They can’t see or hear you.':'Join the call. You choose whether your camera and microphone are on.',...(s.live?s.tv?[]:s.has?[[s.mic?'Turn microphone off':'Turn microphone on','mic'],[s.cam?'Turn camera off':'Turn camera on','cam']]:[['Turn on your camera and microphone','talk']]:[[s.tv?'Show everyone on this TV':'Join the call','talk']]));
  add(s.muted?'turn the sound on?':'fix the sound?',s.muted?'It’s off on this screen.':'Test it. It says what to try if you hear nothing.',s.muted?['Turn sound on','mute']:['Test your sound','tsound']);
  if(s.live&&!s.tv)add('know who can hear me?',!s.has||!s.mic?'Nobody can. Your microphone is off.':s.team?'Only your team and the quizmaster. Everyone can again after the question.':'Everyone on the call.');
  if(s.chat&&!s.tv)add('send a message?',mine?'Press My team. Everyone is beside it, for a message to the whole quiz.':'Everyone in the quiz sees it.',[mine?'My team':'Messages','line']);
  if(s.report)add('report something?','A message, a camera, a picture or a name that isn’t right. It’s hidden on your screen at once, and nobody is told that it came from you.',['Report something','mrep']);
  add('get back in if the connection drops?',s.able?'Wait. It comes back by itself, and your answers are kept. If it doesn’t, open the link again.':'Wait. It comes back by itself. If it doesn’t, open the link again.');
  if(s.able)add(s.alone?'change my name?':'play as a team on two screens?',s.alone?'A new name starts with no points. The quizmaster can change the one you have, and then they stay.':'Open the same link there and give the same team name. If the quiz is locked, it asks the quizmaster first.',[s.alone?'Change name':'Change team','tchange']);
  return l;
}
// The line sits at the top of the answer sheet, or above the buttons when there is no sheet
let e=null,said=null;
function show(s){
  if(!e){e=document.createElement('p');e.id='todo';e.innerHTML='<span></span><button type="button" id="fin" hidden>I’ve finished</button><button type="button" id="counts" hidden>Count my own questions too</button><button type="button" id="tmsg" hidden></button>';e.lastChild.onclick=()=>$('line').onclick()}const t=line(s),[words,fin,counts,msg]=e.children,sheet=$('sheet'),box=!sheet.hidden&&!sheet.querySelector('.buzz,.priv')?sheet:null;
  const none=box?.querySelector('.yb>.y-note:only-child');e.hidden=!t||!!none&&s.phase==='vote';if(words.textContent!==t)words.textContent=t;fin.hidden=!(s.half&&s.able);counts.hidden=!(s.wrote&&!(s.turn&&s.role==='up')&&s.k==='q'&&!s.ans&&s.able&&s.maker);e.classList.toggle('fins',!fin.hidden);e.classList.toggle('types',!!box&&s.k==='q'&&s.can&&!!box.querySelector('.af input,.yin :is(input:not([type=range]):not([type=file]),textarea)'));
  // One's own question that doesn't count has nothing to type in, until it is made to count
  sheet.classList.toggle('hers',!!(s.wrote&&!(s.turn&&s.role==='up')&&s.k==='q'&&!s.ans&&s.able));
  // What a team-mate has just written takes the place of these words while the keyboard is up, and none of the room of anything else
  const say_=box&&!e.hidden&&s.msg||'';if(msg.dataset.h!==say_){msg.dataset.h=say_;msg.innerHTML=say_}msg.hidden=!say_;e.classList.toggle('told',!!say_);
  if(box){if(box.firstElementChild!==e)box.prepend(e)}else if(e.nextElementSibling!==$('strip'))$('strip').before(e);
  e.classList.toggle('in-sheet',!!box);if(say_)msg.style.right=fin.hidden?'0':Math.max(0,e.clientWidth-fin.offsetLeft+8)+'px';if(said!==null&&!$('howdo').hidden)panel(s);
}
function panel(s){
  const l=list(s),h=`<header><h2>How do I…?</h2><button type="button" data-x>Close</button></header><div class="hd"><section class="now"><h3>${esc(l[0].q)}</h3><p>${esc(l[0].a)}</p>${l[0].b.length?`<div>${l[0].b.map(([t,i])=>`<button type="button" data-go="${i}">${esc(t)}</button>`).join('')}</div>`:''}</section>${l.slice(1).map(x=>`<section><h3>…${esc(x.q)}</h3><p>${esc(x.a)}</p>${x.b.length?`<div>${x.b.map(([t,i])=>`<button type="button" data-go="${i}">${esc(t)}</button>`).join('')}</div>`:''}</section>`).join('')}${s.tv?'':`<p class="more"><a href="guide.html#${s.buzz||s.k==='q'?'p-answer':'players'}" target="_blank" rel="noopener">Read the guide for players</a></p>`}</div>`;
  if(h===said)return;const at=$('howdo').querySelector('.hd')?.scrollTop||0,f=document.activeElement?.dataset?.go;said=h;$('howdo').innerHTML=h;$('howdo').querySelector('.hd').scrollTop=at;if(f)$('howdo').querySelector(`[data-go="${f}"]`)?.focus();
}
QZ.guide={line,list,show,open(s){said='';panel(s);$('howdo').hidden=false;($('howdo').querySelector('.now [data-go]')||$('howdo').querySelector('header button')).focus()},close(){$('howdo').hidden=true;said=null}};
}
