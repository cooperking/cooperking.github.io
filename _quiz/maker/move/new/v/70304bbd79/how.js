(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='70304bbd79'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('70304bbd79'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// How to play, in one line each: for every kind of question, every rule of a round and each way of answering.
// QZ.how(question, kind or id, o) gives {do, tip, host, keys}. A question can be the quizmaster's {y,x} or what players have of it {y,d}.
// QZ.howRound(round, quiz, o) gives up to four lines, the same for a phone, a laptop and a television. o: paper, tv, alone (everyone for themselves), solo (no quizmaster), aloud (nobody uses a phone), exact (spelling counts), role 'up' or 'rest'
{
const own=x=>!!x&&typeof x==='object',safe=(f,other)=>{try{return f()??other}catch{return other}};
// The settings of a question that change what to do or how it scores. Nothing here says what the question or its answer is
const KEEP=['as','win','by','how','part','secs','max','own','tries'];
function setting(q){
  if(!own(q))return{};const d=q.d||(q.y&&q.x?safe(()=>QZ.ask(q,1).d,{}):{}),x=q.x||{},s={};
  for(const k of KEEP){const v=d[k]??x[k];if(v!==undefined&&!own(v))s[k]=v}
  if(q.x&&s.part===undefined)s.part='';
  if(q.y==='truth'&&Array.isArray(d.w))s.w=d.w;if(q.y==='blanks'&&d.w)s.pick=1;if(q.y==='several'&&d.n)s.n=d.n;if(d.id2)s.two=1;
  if(q.y==='order'){s.top=d.top;s.end=d.end}return s;
}
const low=t=>/^.[a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
// How the points go where people vote or the quizmaster chooses
const BY={vote:'Then everyone votes. Most votes wins.',each:'Then everyone votes. Every vote scores.',pick:'The quizmaster chooses the best.',all:'Everyone who has a go scores.'};
const upTo={vote:'When they’re in, press Start the vote.',each:'When they’re in, press Start the vote.',pick:'When they’re in, press Show the answers, then mark the best.',all:'When they’re in, press Show the answers.'};
const PART=(s,each)=>s.part==='all'?'You need them all right to score.':s.part===''?each:'';
const NUM={'':'Type a number.',slide:'Move the slider to your answer.',year:'Type a year.',money:'Type a price.',clock:'Type a time of day.',long:'Type how long it is.'};
const WIN={close:'The closest guess wins.',under:'The closest wins, but go over and you’re out.',exact:'It has to be exactly right.'};
const UP={hum:'Hum it. No words.',la:'Sing it with no words.',back:'Say it backwards.',slow:'Say it very, very slowly.'};
// One team is up and the others guess
const perform=(does,act)=>(s,o)=>({do:o.role==='up'?act(s):o.role==='rest'?'Watch, then type your guess.':`One ${o.one} ${does(s)}. Everyone else types a guess.`,tip:o.typed?'Guess as often as you like. Get it and you both score.':'Guess it and you both score.',host:'Choose who’s up and send them the words. Then start the countdown.'});
// Each kind. s: its settings, o: who is asking
const SAY={
  text:()=>({do:'Type your answer.',tip:'A small spelling mistake is fine.',host:'Read the question out twice.'}),
  choice:()=>({do:'Choose one answer.',tip:'Only one is right.',host:'Read out the question and every choice.'}),
  number:s=>({do:NUM[s.as||'']||NUM[''],tip:s.win==='by'?s.by?`Within ${s.by} is near enough.`:'Near enough scores.':WIN[s.win]||'A guess is better than nothing.',host:'Read it out. Anyone who doesn’t know should guess.'}),
  several:s=>({do:s.n>1?`Choose ${s.n} answers.`:'Choose every right answer.',tip:PART(s,'Each wrong one takes one off.')||'Press one again to take it back.',host:'Read them all out. More than one can be right.'}),
  truth:s=>({do:s.w?`${s.w[0]} or ${low(s.w[1])}? Press one.`:'Press the one you think is right.',tip:'Press the other to change your mind.',host:'Read it out with a straight face.'}),
  odd:()=>({do:'Choose the one that doesn’t belong.',tip:'The others all have something in common.',host:'Read them all out. The reason comes with the answer.'}),
  pics:()=>({do:'Choose the right picture.',tip:'Only one is right.',host:'Read the question out. Everyone has the pictures.'}),
  order:(s,o)=>({do:o.tv||o.round?'Put them in order.':'Drag them into order, or press one and move it.',tip:s.top&&s.end?`${s.top} at the top, ${low(s.end)} at the bottom.`:s.top?`${s.top} at the top.`:s.end?`${s.end} at the bottom.`:'Press one, then the arrows.',host:s.top||s.end?'Read out the list, and say which end is which.':'Read out the list.'}),
  pairs:s=>({do:'Match each one with its partner.',tip:PART(s,'Every right pair scores.')||'Press one to change it.',host:'Leave plenty of time. There’s nothing to read out.'}),
  sort:s=>({do:'Put each one in its group.',tip:PART(s,'Each one in the right group scores.')||'Press one to move it.',host:'Read out the names of the groups.'}),
  wall:s=>({do:'Find four groups of four.',tip:s.tries?`Press four that belong together. ${words[s.tries][0].toUpperCase()+words[s.tries].slice(1)} wrong goes and it’s over.`:'Press four that belong together.',host:'Leave plenty of time. This is a hard one.'}),
  list:s=>({do:s.max>1?`Name ${words[+s.max]||s.max}. Type one, press Add, then type the next.`:'Type one, press Add, then type the next.',tip:'Each right one scores.',host:'Leave plenty of time.'}),
  blanks:s=>({do:s.pick?'Choose a word for each gap.':'Type the missing words.',tip:PART(s,'Every right word scores.')||'You can fill the gaps in any order.',host:'Read it out, and say “blank” at each gap.'}),
  jumble:()=>({do:'Unscramble the letters.',tip:'Press the letters, or type.',host:'Read the question out, not the letters.'}),
  vowels:s=>({do:'Work out what it says, and type it.',tip:s.own?'A, E, I, O and U are missing.':'A, E, I, O and U are missing, and the gaps have moved.',host:'Read the question out, not the letters.'}),
  first:()=>({do:'Each letter starts a word. Type the words.',tip:'Numbers are just numbers.',host:'Read the question out, then the letters.'}),
  letters:()=>({do:'Type the answer as soon as you know it.',tip:'The fewer letters showing, the more it’s worth.',host:'Wait a little, then press Show more letters.'}),
  clues:()=>({do:'Type the answer as soon as you know it.',tip:'The fewer clues you need, the more it’s worth.',host:'Read the clue out, wait, then press Show next clue.'}),
  pin:(s,o)=>({do:o.tv?'Press OK to put your pin in, and move it with the arrows.':o.round?'Put your pin in the picture.':'Press the picture to put your pin in.',tip:s.win==='by'?'Close enough scores.':s.win==='close'?'The closest pin wins.':o.tv?'Press OK on the pin to move it again.':o.round?'You can move it until the question closes.':'Drag the pin to move it.',host:'Give everyone time to look round the picture.'}),
  either:s=>({do:'Choose one from each pair.',tip:PART(s,'Every right one scores.')||'Press the other to change your mind.',host:'Read out each pair.'}),
  higher:()=>({do:'Press Higher or Lower.',tip:'You can’t change it once the figure is showing.',host:'Wait for everyone, then press Show the figure.'}),
  glimpse:s=>({do:'Look closely. The picture won’t stay.',tip:`${s.secs?`You have ${s.secs} seconds. `:''}${s.two?'Then spot what has changed.':'Then type what you remember.'}`,host:'Check that everyone is looking before you go on.'}),
  free:()=>({do:'Answer in your own words.',tip:'The quizmaster decides what it’s worth.',host:'Read the answers out, and give each one a mark.'}),
  buzzer:(s,o)=>({do:o.tv?'Press OK the moment you know.':'Press the buzzer the moment you know.',tip:o.typed?'Then type your answer. If it’s wrong, the others can buzz.':'Then say your answer out loud.',host:'Read it out, then press Open the buzzers.'}),
  draw:s=>({do:'Draw it on your screen.',tip:BY[s.by]||'It doesn’t have to be good.',host:upTo[s.by]||upTo.vote}),
  sketch:(s,o)=>({do:o.role==='up'?'Draw your secret. No letters or numbers.':o.role==='rest'?'Type what it is as soon as you know.':`One ${o.one} draws a secret. Everyone else guesses.`,tip:o.typed?'Guess as often as you like. Get it and you both score.':'Guess it and you both score.',host:'Choose who draws and send them the words. Then start the countdown.'}),
  bluff:()=>({do:'Make up an answer that sounds true.',tip:'Then find the real one. You score for that, and for fooling people.',host:'When they’re in, press Start the vote.'}),
  line:s=>({do:{caption:'Write a funny caption.',finish:'Finish the sentence, and make it funny.'}[s.how]||'Write something funny.',tip:BY[s.by]||'One line is plenty.',host:upTo[s.by]||upTo.vote}),
  act:perform(()=>'acts it out',()=>'Act it out. No talking.'),
  hum:perform(s=>({la:'sings it with no words',back:'says it backwards',slow:'says it very slowly'})[s.how]||'hums it',s=>UP[s.how]||UP.hum),
  noise:perform(()=>'makes the noise',()=>'Make the noise. No words.'),
  describe:(s,o)=>({do:o.role==='up'?'Describe each word without saying it.':o.role==='rest'?'Shout out what you think it is.':`One ${o.one} describes the words. Everyone else shouts guesses.`,tip:'Every word guessed is a point for whoever’s up.',host:'Send the words, start the countdown, and tick each word as it’s guessed.'}),
  who:()=>({do:'Choose who you think it is.',tip:'Only one is right.',host:'Read it out, and don’t look at anyone.'}),
  likely:s=>s.win==='none'?{do:'Choose whoever you like.',tip:'No points. It’s just for fun.',host:'Read it out. Nobody is right or wrong.'}:{do:'Choose the person most people will choose.',tip:'You score if most people choose the same.',host:'Read it out. Nobody is right or wrong.'},
  would:(s,o)=>({do:o.role==='up'?'Wait while the others write.':'Write an answer for that person.',tip:'It can be true, or funny. That person chooses the best one.',host:'This one is only in games with friends.'}),
  poll:s=>({...(s.win==='none'?{do:'Type the first thing you think of.',tip:'No points. It’s just for fun.'}:s.win==='only'?{do:'Type an answer nobody else will give.',tip:'If someone else says it too, neither of you scores.'}:{do:'Type the answer most people will give.',tip:'The most popular answer scores.'}),host:'Read it out. There’s no right answer.'}),
  rather:s=>({do:s.win==='none'?'Choose one of the two.':'Choose one. You score if most people choose the same.',tip:s.win==='none'?'No points. It’s just for fun.':'The most popular choice scores.',host:'Read both out. There’s no right answer.'}),
  knows:(s,o)=>({do:o.role==='up'?'This one’s about you. Be honest.':o.role==='rest'?'Guess what they’ll say.':`One ${o.one} answers. Everyone else guesses what they said.`,tip:'Guess it and you both score.',host:'Choose who it’s about, then wait for the guesses.'}),
  fib:(s,o)=>({do:o.role==='up'?'Write two true things and one fib. Then press the fib.':o.role==='rest'?'Get ready to spot the fib.':`One ${o.one} says two true things and one fib. Spot the fib.`,tip:'Spot it and you score. Miss it and they do.',host:'Choose who’s up. When theirs is in, press Start the vote.'}),
  show:s=>({do:'Find it, and take a photo.',tip:BY[s.by]||'No camera? Say it in words.',host:upTo[s.by]||upTo.vote}),
  hunt:s=>({do:'Find one, press Found it, and hold it up.',tip:{first:'The first one back wins.',all:'Everyone who finds one scores.',pick:'The quizmaster chooses the best.'}[s.win]||'Walk, don’t run.',host:'Say go. Then look at what they’ve found.'}),
  dare:(s,o)=>({do:o.alone?'Do it, then press I did it.':'Do it, then press We did it.',tip:{vote:'Then everyone votes. You can skip it.',pick:'The quizmaster chooses the best. You can skip it.'}[s.by]||'A point for doing it. You can skip it.',host:'Watch them all. Nobody has to do it.'}),
  trail:()=>({do:'Answer the clue to open the next one.',tip:'Every right answer scores. Go at your own pace.',host:'Nothing to press. Watch how far everyone has got.'}),
  share:s=>({do:({photo:'Take a photo to show everyone.',draw:'Draw something to show everyone.'})[s.as]||'Tell everyone in a few words.',tip:'No points, and no wrong answers.',host:'When they’re in, press Show the answers. Ask for the story.'})
};
// The same on paper, where it differs. Kinds that are said out loud are shouted
const PAPER={choice:'Write down the letter.',odd:'Write down the one that doesn’t belong.',pics:'Write down the letter of the right picture.',truth:s=>s.w?`Write down ${low(s.w[0])} or ${low(s.w[1])}.`:'Write down which one.',several:s=>s.n>1?`Write down ${s.n} answers.`:'Write down every right answer.',order:'Write them down in the right order.',pairs:'Write down what goes with each one.',sort:'Write each one under its group.',wall:'Write down four groups of four.',list:s=>s.max>1?`Write down ${words[+s.max]||s.max}.`:'Write down as many as you can.',blanks:'Write down the missing words.',either:'Write down one from each pair.',higher:'Write down higher or lower.',pin:'Put a cross on the picture.',draw:'Draw it on paper.',buzzer:'Shout out the moment you know.',hunt:'Find one, and hold it up.',show:'Find it, and hold it up.',dare:'Do it where everyone can see.',share:'Tell everyone in a few words.'};
const SHOUT=['act','hum','noise','sketch','describe'],kindId=q=>typeof q==='string'?q:own(q)?q.y||(q.id&&q.hint?q.id:'')||(q.o?.length>1?'choice':'text'):'text';
// On a television worked by its remote
const KEYS={type:'OK brings up the letters.',pick:'Arrows move, OK chooses.'},TYPES=['text','vowels','first','letters','clues','list','trail','free','bluff','line','poll','glimpse'];
function how(q,o={}){
  const id=kindId(q),s=setting(q),h=safe(()=>SAY[id](s,{...o,one:o.alone?'player':'team'}),null)||{do:'Answer on your own screen.',host:'Read the question out.'},out={do:h.do,tip:h.tip||'',host:h.host};
  if(o.paper){
    const p=PAPER[id];out.do=typeof p==='function'?p(s):p||(SHOUT.includes(id)?o.role==='up'?h.do:'Shout out what you think it is.':'Write your answer on paper.');
    if(id==='buzzer')out.host='Read it out, and listen for the first shout.';if(['text','truth','jumble','several','pairs','sort','letters','clues','bluff','order','wall'].includes(id)&&!(id==='order'&&(s.top||s.end)))out.tip='';
  }
  if(o.aloud){
    const p=PAPER[id];out.do=SHOUT.includes(id)?o.role==='up'?h.do:'Shout out what you think it is.':['hunt','show','dare','share','buzzer'].includes(id)&&typeof p==='string'?p:'Say your answer out loud.';out.tip='';out.host='Read it out, then press the name of whoever got it.';
  }
  if(o.exact&&['text','vowels','first','letters','clues','jumble','blanks','list'].includes(id))out.tip=id==='text'?'Spelling counts.':out.tip;
  if(o.tv)out.keys=id==='buzzer'||id==='pin'?'':TYPES.includes(id)||id==='number'&&s.as!=='slide'||id==='blanks'&&!s.w&&!s.pick?KEYS.type:KEYS.pick;
  return out;
}
const words=['no','one','two','three','four','five','six','seven','eight','nine','ten'],points=n=>`${n} ${n===1?'point':'points'}`;
const staysOpen=r=>QZ.staysOpen?!!QZ.staysOpen(r):!!r?.late;
function howRound(r,z={},o={}){
  const Q=(r?.q||[]).filter(own),u=r?.rules||{},aloud=o.aloud??(z.answers==='aloud'),paper=!aloud&&(o.paper??(z.answers==='paper')),O={paper,aloud,typed:!!o.typed,exact:!!u.exact,alone:o.alone??z.sides==='people',tv:o.tv,solo:o.solo,round:true},l=[],add=(at,weight,t)=>{if(t&&!l.some(x=>x.t===t))l.push({at,weight,t})};
  const ids=[...new Set(Q.map(kindId))],each=safe(()=>QZ.each(r),true),one_=safe(()=>QZ.order.solo(r),each||!!(u.now||u.out||u.secs||u.speed||u.stake)),tight=safe(()=>QZ.order.tight(r),!!(u.now||u.out||u.secs||u.speed||u.stake)),straight=safe(()=>QZ.order.straight(r),!!(u.now||u.out)),all=Q.map(q=>how(q,O)),one=k=>new Set(all.map(h=>h[k])).size===1?all[0][k]:'';
  if(ids.length===1){
    add(1,9,ids[0]==='text'&&!one_&&!O.solo&&!aloud?paper?'Your quizmaster reads each question out. Write your answers on paper.':'Your quizmaster reads each question out. Type your answer beside its number.':one('do')||how(ids[0],O).do);
    add(2,u.exact&&ids[0]==='text'?7:['text','choice','pics','who'].includes(ids[0])?1:6,one('tip'));
  }else if(Q.length)add(1,9,aloud?'Say your answers out loud.':paper?'Write your answers on paper.':'A mix of questions. Each one says what to do.');
  if(u.exact&&ids.length>1)add(2,6,'Spelling counts.');
  if(+u.top>0)add(0,9,`Only the top ${words[+u.top]||u.top} play this round. It decides their places.`);else if(+u.top<0)add(0,9,'The quizmaster chooses who plays this round.');
  if(u.again)add(7,6,'Any question everyone misses is asked again at the end.');
  const secs=+u.secs||(u.speed?20:0);
  if(secs)add(3,8,`You have ${secs} seconds for each question.${u.speed?' Quicker answers score more.':''}`);
  if(u.stake)add(4,8,'Choose 1, 2 or 3 before each question. You win that many, but a wrong 2 or 3 loses points.');
  else{
    const p=new Set(Q.map(q=>+q.p>0?+q.p:1)),k=+u.pts||1;
    if(p.size===1&&[...p][0]*k!==1)add(4,5,`${points([...p][0]*k)} for each question.`);else if(p.size>1&&k!==1)add(4,4,`Everything is worth ${words[k]||k} times as much.`);
  }
  if(+u.minus&&!u.stake)add(5,8,`A wrong answer loses ${points(Math.abs(+u.minus))}. No answer loses nothing.`);
  if(u.out)add(6,8,'Get one wrong and you’re out until the next round.');
  if(z.joker&&o.joker)add(7,7,'Play your joker now and this round counts double.');
  if(!(Q.length&&Q.every(q=>q.y&&safe(()=>QZ.kindOf(q).buzz,false)))&&!u.out){
    const shuts=safe(()=>QZ.closes(r,z),0)||(staysOpen(r)?'end':tight?'q':'answers');
    add(8,3,O.solo?z.show==='end'?'You see the answers at the end.':'Each answer comes straight after its question.':shuts==='q'?u.now?'Each answer comes straight after its question.':paper||aloud||straight?'':'Answer while the question is on the screen.':aloud?'':paper?'':`You can come back and change your answers until ${shuts==='end'?'the end of the quiz':'they’re read out'}.`);
  }
  return l.sort((a,b)=>b.weight-a.weight||a.at-b.at).slice(0,4).sort((a,b)=>a.at-b.at).map(x=>x.t);
}
Object.assign(QZ,{how,howRound});
// Kinds that are worth stopping to explain. The others say all there is to say on the question itself
how.new=q=>!['text','choice','number','truth','odd','pics','several','who','rather','likely','poll','free','either'].includes(kindId(q));
// A short name for a set of lines, to tell whether they have been shown before
how.mark=l=>{let h=5381;for(const c of l.join('|'))h=(h*33^c.charCodeAt(0))>>>0;return'r'+h.toString(36)};
Object.assign(how,{setting,kindId});
}
