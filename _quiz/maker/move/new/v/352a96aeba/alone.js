(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='352a96aeba'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('352a96aeba'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Playing on your own: today's quiz, a surprise, a subject, and a challenge sent as a link. The questions are the ready-made ones, and solo.js plays them
{
const {esc,art}=QZ,{can,given,told,first}=QZ.solo,{get,put,two,dayId,dateOf,num,some,when}=QZ.been,T=QZ.typed,BOX=document.getElementById('solo'),TV_=document.body.classList.contains('tv');
const HOME_=QZ.home(),ADDRESS=HOME_+'solo.html';
const cap=t=>t[0].toUpperCase()+t.slice(1),L=QZ.league;

// ---- The questions, each with an id made from its words
function hash(t,h=2166136261){for(const c of t){h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13}h=Math.imul(h^h>>>16,2246822507);return(h^h>>>13)>>>0}
const idOf=QZ.qid;
// ALL: the questions there are, {id, pack, q, lv, f, kin}. BY: the same by their ids, and with them the ones that were withdrawn and are still in a day gone by. KEPT: the days that are as the version before this one had them, which carry.mjs puts in days.json: {to: the last of them, ten: each day's, from the first, five: the children's, by their step, or the number of another step that has the same}
let ALL=null,BY=null,KEPT=null;
async function load(){
  if(ALL)return ALL;const [o,kept]=await Promise.all(['v/352a96aeba/library-all.json?v=352a96aeba','v/352a96aeba/days.json?v=352a96aeba'].map(async f=>{const r=await fetch(f);if(!r.ok)throw new Error(r.status);return r.json()})),l=[],gone=[];BY=new Map();KEPT=kept;
  for(const [pack,qs] of Object.entries(o))for(const q of qs)if(can(q)){const id=idOf(q);if(!BY.has(id)){const e={id,pack,q,lv:q.lv||2};BY.set(id,e);l.push(e)}}
  for(const {pack,q} of kept.gone){const id=idOf(q);if(!BY.has(id)){const e={id,pack,q,lv:q.lv||2};BY.set(id,e);gone.push(e)}}
  // Questions that ask the same fact, or give each other away, have a word in common in `f`
  const by={},every=[...l,...gone];for(const e of every){e.f=String(e.q.f||'').split(/\s+/).filter(Boolean);for(const f of e.f)(by[f]||=[]).push(e)}for(const e of every)e.kin=[...new Set(e.f.flatMap(f=>by[f]))].filter(x=>x!==e);
  arrange(l);return ALL=l;
}
// look: what a quiz on the subject wears
const SUBJECTS=[
  {id:'kids',name:'Children under 8',packs:['zoo','school','little'],only:e=>YOUNG.includes(e.pack)&&e.lv===1,art:1,c:6,look:'fair'},
  {id:'kids8',name:'Children 8 to 12',packs:['warm','animals','tf','odd','order','jumble','sort','riddles','school','zoo','pictures'],only:e=>older(e),art:17,c:2,look:'summer'},
  {id:'pics',name:'Pictures',packs:['pictures'],art:14,c:6,look:'party'},
  {id:'general',name:'General knowledge',packs:['mixed','warm','fingers','tf'],art:15,c:1,look:'seventies'},
  {id:'world',name:'Around the world',packs:['capitals','places','hello'],art:9,c:3,look:'summer'},
  {id:'film',name:'Film and television',packs:['film'],art:2,c:0,look:'elegant'},
  {id:'sport',name:'Sport',packs:['sport'],art:11,c:3,look:'stadium'},
  {id:'nature',name:'Animals',packs:['animals'],art:13,c:7,look:'garden'},
  {id:'food',name:'Food and drink',packs:['food'],art:0,c:5,look:'pub'},
  {id:'science',name:'Science',packs:['science'],art:5,c:2,look:'space'},
  {id:'history',name:'History',packs:['history'],art:6,c:4,look:'classic'},
  {id:'words',name:'Books and words',packs:['books','words'],art:7,c:0,look:'school'},
  {id:'music',name:'Music',packs:['music'],art:10,c:6,look:'late'},
  {id:'puzzles',name:'Word puzzles',packs:['vowels','initials','jumble'],art:14,c:8,look:'classic'},
  {id:'sorting',name:'Sorting and matching',packs:['order','match','sort','odd','wall'],art:18,c:9,look:'office'},
  {id:'numbers',name:'Numbers and guesses',packs:['hownum','higher'],art:19,c:3,look:'school'},
  {id:'odder',name:'Hard to believe',packs:['bluff','tf','first'],art:3,c:1,look:'fair'},
  {id:'clues',name:'Clues and lists',packs:['clues','list'],art:8,c:7,look:'late'},
  {id:'hard',name:'Hard but fair',packs:['brainy'],art:4,c:2,look:'elegant'}
];
const LOOKS=['party','space','summer','pub','fair','classic','seventies','garden','stadium','school','late','christmas','halloween','elegant','office','wedding'],ANY=['seventies','fair','space','summer','pub','late','garden','elegant'];

// The packs for children, which are asked only when they are chosen
const YOUNG=['zoo','school','riddles','little'];
// What suits eight to twelve: the easiest of the packs for everyone, and all but the easiest of the children's own
const MIDDLE={warm:1,animals:1,tf:1,odd:1,order:1,jumble:1,sort:1,riddles:2,pictures:1},older=e=>e.lv<=(MIDDLE[e.pack]||0)&&!(e.q.age>12)||YOUNG.includes(e.pack)&&e.lv>1;

// ---- Today's quiz, and five for children
// What the five for children are chosen from: for the youngest their own packs, the easy ones only and all answered by pressing, and for eight to twelve what suits them. None is from the ready-made quizzes that children play
const SMALL=e=>YOUNG.includes(e.pack)&&e.pack!=='riddles'&&e.lv===1&&!!(e.q.o||e.q.y),BIG=e=>older(e)&&!['zoo','little'].includes(e.pack),forKids=age=>ALL.filter(e=>(age===2?BIG:SMALL)(e)&&!/^(kids|family) /.test(e.q.in||''));
// A ready-made round that isn't in any subject here has a subject of its own, and is in today's quiz like the others. One of a time of year has its subject then, before all the rest, and is never in today's quiz or a surprise
const season=id=>!!QZ.library?.seasonal?.(id);
function arrange(l){
  const has=new Set(l.map(e=>e.pack)),known=new Set(SUBJECTS.flatMap(s=>s.packs)),of=id=>QZ.library?.packs?.find(p=>p.id===id);
  for(const s of SUBJECTS)s.packs=s.packs.filter(p=>has.has(p));for(let i=SUBJECTS.length;i--;)if(!SUBJECTS[i].packs.length)SUBJECTS.splice(i,1);
  for(const id of has)if(!known.has(id)){const p=of(id);if(p?.mood==='kids'){YOUNG.push(id);for(const s of SUBJECTS)if(s.only)s.packs.push(id);continue}const s={id,name:p?.name||'More',packs:[id],art:p?.art??15,c:p?.c??1,look:'classic'};if(!season(id))SUBJECTS.splice(-1,0,s);else if(p)SUBJECTS.unshift({...s,season:true})}
}
const dayNo=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,25))/864e5)};
const dayName=(s,long)=>dateOf(s).toLocaleDateString('en-GB',long?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'long'});
// Whether one question gives away the answer to the other. A true or false, a small number and a short word don't count
const FOOT=/football|premier league|\bfa cup\b|goalkeeper|offside|penalty shoot|\bworld cup\b(?!.*(rugby|cricket))|\b(pele|maradona|messi|ronaldo|beckham|wembley|arsenal|liverpool fc|manchester united)\b/;
// The words of a question are compared as they are sorted out for typed answers, small letters without marks
const NONE=/^(true|false|one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})$/,said_=e=>e.says||(e.says=T.plain(first(told(e.q,'').a)||'')),all_=e=>e.all||(e.all=` ${T.plain([e.q.t,e.q.n,e.q.a,...e.q.o||[],JSON.stringify(e.q.x||'')].join(' '))} `);
const tells=(a,b)=>!!a.kin?.includes(b)||[[a,b],[b,a]].some(([x,y])=>said_(x).length>3&&!NONE.test(said_(x))&&all_(y).includes(` ${said_(x)} `));
// How a question is answered. A buzzer is typed here, and one with a picture is a kind of its own
const sort=e=>e.q.m||e.q.y==='pics'?'picture':e.q.y==='buzzer'?'text':e.q.y||(e.q.o?'choice':'text');
// What a question is about, from its pack and its words
const PUZZLES=['vowels','initials','jumble'],PLAIN=['mixed','warm','tf','bluff','first','hownum','fingers','odd','order','match','sort','list','higher','clues','wall','pictures',...PUZZLES],ABOUT={capitals:'world',places:'world',hello:'world',books:'words'};
const TAGS=[['world',/capital|countr|\bcit(y|ies)\b|flag|island|\bseas?\b|ocean|\blakes?\b|\briver|state|mountain|place|equator|north to south/i],['animals',/animal|bird|creature/i],['food',/food|fruit|drink|dish|chees|salad|kitchen|\beat\b/i],['music',/music|compos|instrument|strings/i],['film',/film|televis/i],['words',/writer|book|detective|shakespeare|proverb/i],['science',/planet|scientist|chemical/i],['sport',/\bsports?\b|sporting|players/i]];
const about=e=>e.about||(e.about=[...new Set([...(PLAIN.includes(e.pack)?[]:[ABOUT[e.pack]||e.pack]),...TAGS.filter(([,r])=>r.test(`${e.q.t} ${e.q.x?.why||''}`)).map(([t])=>t)])]),share=(a,b)=>about(a).some(t=>about(b).includes(t));
// What a question is about more nearly than its subject, or which sort of puzzle it is, so that one thing doesn't come day after day. The number: on how many days of fourteen at most, or five
const NEARER=[['composer',/compos|\b(mozart|beethoven|haydn|handel|bach|vivaldi|elgar|holst|chopin|tchaikovsky|verdi|puccini|purcell|gershwin|dvorak)\b|symphon|opera/],['scientist',/(which|each|this) scientist|\b(einstein|darwin|newton|galileo|curie|hawking|fleming|pasteur|edison|faraday|turing)\b/],['painter',/painte[rd]|painting|\b(picasso|van gogh|monet|leonardo|dali|turner|banksy|mona lisa)\b/],['writer',/writer|novel|\b(dickens|austen|shakespeare|tolkien|christie|dahl|orwell|bronte)\b/],['royal',/\b(king|queen|prince|princess|royal|monarch|crown)\b/],['war',/\bwar\b|army|battle|soldier/],['space',/planet|\bmoon\b|solar system|astronaut|\bspace\b|galaxy|comet/],['capital',/capital/],['flag',/\bflags?\b/],['cheese',/chees/],['fruit',/fruit|vegetable/],['bird',/\bbirds?\b/],['body',/\bbody\b|\bbones?\b|\bteeth\b|\bblood\b/],['money',/\b(money|coin|pounds?|dollars?|banknote)\b/],['christmas',/christmas/],['strings',/strings|instrument/],['bond',/bond|disney|star wars|harry potter/],['sums',/\b(add|divide|multiply)\b/],['series',/what comes next/,2],['hidden',/is hiding in this sentence/,2],['joined',/ends one word and starts another/,2],['turned',/\b(read|made)( it| them)? backwards/,2],['sounded',/spelt same .*said differently/,2],['code',/every letter has moved|my fingers were one key/,2],['mixed',/rearrange letters/,2],['written',/what does this say|looks like this|\bi right i\b|\bdice dice\b/,2],['football',FOOT]];
const MOST=Object.fromEntries(NEARER.map(([t,,n=5])=>[t,n])),nearer=e=>e.nearer||(e.nearer=NEARER.filter(([,r])=>r.test(all_(e))).map(([t])=>t)),sporty=e=>e.game??=e.pack==='sport'||about(e).includes('sport'),football=e=>e.ball??=sporty(e)&&FOOT.test(all_(e));
// What makes two questions alike, and how much it costs to ask them within a fortnight of each other: the same words, the same form, the same pack, the same subject, and the same thing
// Each of these things is one object, {u: the days it was on, and for the day that is being filled (at): s how much it has been on lately, n on how many days of fourteen, y whether it was yesterday}
const THINGS=new Map(),thing=k=>{let o=THINGS.get(k);if(!o)THINGS.set(k,o={u:[],at:-1,s:0,n:0,y:false});return o};
const LIKE={q:56,k:28,p:5,a:9,w:56},alike=e=>e.alike||(e.alike=[['q:'+e.q.t,LIKE.q],['k:'+sort(e),{text:1,choice:3,bluff:5}[sort(e)]??(PUZZLES.includes(e.pack)?34:LIKE.k)],['p:'+e.pack,['mixed','warm','brainy','bluff'].includes(e.pack)?1:LIKE.p],...about(e).filter(t=>t!==e.pack||!PLAIN.includes(t)).map(t=>['a:'+t,LIKE.a]),...nearer(e).map(t=>['w:'+t,LIKE.w])].map(([k,w])=>[thing(k),w]));
// The days are filled one after another from the first. What nobody has been asked yet comes first, or not for four months (FAR), then what hasn't been asked for six weeks, nor anything that asks the same, and of that what was asked least often. Of those the one that is least like the last fortnight's is taken
const FIRST=-30,APART_=42,FAR=120,NIGHTS=14,days=[];let pool=null;
const lately=(o,D)=>{if(o.at!==D){o.at=D;o.s=o.n=0;const u=o.u;for(const d of u)if(D-d<=NIGHTS){if(D-d<NIGHTS)o.n++;o.s+=(1-(D-d-1)/NIGHTS)*(D-d===1?1.6:1)}o.y=u[u.length-1]===D-1}return o};
// had: on how many days it has been asked, or what asks the same, since Christmas Day 2026, the first that anybody could play
const cost=(e,D)=>{let c=(e.had||0)*1000-Math.min(130,D-e.last)*.16;for(const [o,w] of alike(e)){const s=lately(o,D).s;c+=w*s*(1+s/2)}return c};
// Whether there has been enough of what a question is about, of its words or of its kind: one thing is on five days of fourteen at most, one sort of puzzle on two, and neither on two days running
const limits=e=>e.limits||(e.limits=[...nearer(e).map(t=>[thing('w:'+t),MOST[t],true]),[thing('q:'+e.q.t),/^Which one doesn’t belong/.test(e.q.t)?7:5],...(['first','vowels','jumble'].includes(sort(e))?[[thing('k:'+sort(e)),6]]:[])]),full=(e,D)=>limits(e).some(([o,most,apart])=>lately(o,D).n>=most||!!apart&&o.y);
// Which days of a week have some sport: four when there is enough of it, and three otherwise. 0 is Monday
const SPORTS=[[[0,2,4],[1,3,6],[0,3,6],[1,4,6]],[[0,2,4,6],[1,3,4,6],[0,2,3,6],[0,1,3,6]]],dow=D=>((D+FIRST+4)%7+7)%7,sportDay=D=>SPORTS[pool.filter(e=>sporty(e)&&!football(e)).length>=40?1:0][Math.floor((D+FIRST+4)/7+50)%4].includes(dow(D));
// A day's ten are put down as asked, with everything that asks the same
function asked_(d){
  const D=days.length,l=d.all||[d.first,...d.mid,...d.end,d.last];days.push(d);for(const e of l)for(const x of [e,...e.kin]){x.last=D;if(D+FIRST>=0)x.had=(x.had||0)+1}
  for(const e of l)for(const o of [...alike(e).map(x=>x[0]),...(sporty(e)?[thing('s:sport')]:[]),...(football(e)?[thing('s:football')]:[])])if(o.u[o.u.length-1]!==D)o.u=[...o.u,D].slice(-24)
}
function dayPick(){
  const D=days.length,rest=(n,f=()=>true)=>{const l=pool.filter(e=>D-e.last>=n&&f(e));for(const e of l)e.price=cost(e,D);return l.sort((a,b)=>a.price-b.price)},both=[true,false],lists={},out=[],n=f=>out.reduce((s,e)=>s+!!f(e),0),puzzle=e=>PUZZLES.includes(e.pack),wall=e=>e.q.y==='wall',tight=all=>e=>sort(e)==='text'?3:sort(e)==='choice'||!all?2:1;
  // One of a kind, or two to choose and three to be typed, one of a pack, two about the same thing, three easy ones, and none that gives away another. all: false when that leaves nothing, and then there can be two of any kind
  const fits=(e,all)=>n(o=>sort(o)===sort(e))<tight(all)(e)&&!(e.lv===1&&n(o=>o.lv===1)>2)&&(!all||n(o=>o.pack===e.pack)<(['mixed','brainy','bluff'].includes(e.pack)?2:1)&&about(e).every(t=>n(o=>about(o).includes(t))<2)&&!nearer(e).some(t=>n(o=>nearer(o).includes(t))))&&!out.some(o=>tells(o,e));
  // Takes one: of the first of these ways to choose that has something which can be asked again, before any is asked again sooner than it should be. Every list has what suits the day best at its front, and is made when it is first looked in, as that takes time
  const WAYS=[['fresh',[true],()=>rest(APART_,e=>(!e.had||D-e.last>=FAR)&&!full(e,D))],['calm',both,()=>rest(APART_,e=>!full(e,D))],['rested',both,()=>rest(APART_)],...[28,14,0].map(n=>[n,both,()=>rest(n)])],take=(...ways)=>{
    for(const [k,twos,make] of WAYS)for(const f of ways)for(const all of twos){const e=(lists[k]||=make()).find(e=>f(e)&&!out.includes(e)&&fits(e,all));if(e){out.push(e);return e}}
  };
  const hard=e=>!puzzle(e)&&!wall(e)&&e.lv===3&&!e.q.x3,mild=e=>!puzzle(e)&&!wall(e)&&e.lv<3&&free(e),own=e=>!out.some(o=>share(o,e)),match_=sportDay(D),free=e=>match_||e.pack!=='sport',guess=e=>['choice','odd','truth','bluff'].includes(sort(e)),other=e=>sort(e)!==sort(last),stiff=e=>mild(e)&&e.lv===2&&['clues','order','list','number','pairs','higher','sort'].includes(sort(e));
  // The last is the hardest: sixteen words in four groups on a Saturday, and on other days one to be worked out, never one that can be guessed from four
  const last=dow(D)===5&&take(wall)||take(e=>e.q.x3&&!wall(e)&&!guess(e),e=>hard(e)&&!guess(e));
  // Some sport on its days, and football one time in three at most
  const weeks=k=>thing(k).u.filter(d=>D-d<=21).length,balls=weeks('s:football'),foot=(balls+1)*3<=weeks('s:sport')+1&&!thing('s:football').u.some(d=>D-d<3),sport=e=>sporty(e)&&!puzzle(e)&&!wall(e)&&!e.q.x3&&(e.lv<3||other(e)),game=match_?take(e=>sport(e)&&football(e)===foot,e=>sport(e)&&!football(e)):null;
  const ninth=game?.lv===3?game:take(e=>hard(e)&&e.pack!=='brainy'&&free(e)&&own(e)&&other(e),e=>hard(e)&&free(e)&&other(e),e=>hard(e)&&other(e),hard),work=game&&stiff(game)?game:take(e=>stiff(e)&&own(e)&&sort(e)!==sort(ninth),stiff,e=>mild(e)&&e.lv===2);
  // One with a picture, where there are any
  if(pool.some(e=>sort(e)==='picture'))take(e=>sort(e)==='picture'&&e.lv<3&&free(e),e=>sort(e)==='picture');
  take(puzzle);const first=take(e=>mild(e)&&e.lv===1&&sort(e)===(D%2?'choice':'bluff'),e=>mild(e)&&e.lv===1&&['choice','bluff'].includes(sort(e)),e=>mild(e)&&['choice','bluff'].includes(sort(e)));
  while(n(e=>e.lv===1)<3&&take(e=>mild(e)&&e.lv===1&&!['choice','bluff'].includes(sort(e)),e=>mild(e)&&e.lv===1));
  while(out.length<10&&(n(e=>sort(e)==='text')<2&&take(e=>mild(e)&&sort(e)==='text'&&e.lv===2,e=>mild(e)&&sort(e)==='text')||take(e=>mild(e)&&e.lv===2&&(!stiff(e)||n(stiff)<2),mild,e=>!wall(e)&&!e.q.x3&&!puzzle(e),()=>true)));
  return{first,mid:out.filter(e=>![first,last,work,ninth].includes(e)),end:[work,ninth],last};
}
// Ten in order: something to press, then easy to hard, with no two of a kind or about the same thing together where it can be helped
// Up to a day, counted from the first. The first ones are kept as the version before had them. What has been worked out after them is kept on the device, for as long as those, the questions and the way of choosing (its name is in sum_) are the same
const four=t=>(t.match(/.{4}/g)||[]).map(x=>BY.get(parseInt(x,36)));let sum_=0;
function filled(k){
  if(!pool){
    pool=ALL.filter(e=>!e.q.in&&!YOUNG.includes(e.pack)&&!season(e.pack)).sort((a,b)=>a.id-b.id);for(const e of pool)e.last=-APART_-hash('d'+e.id)%75;for(const t of KEPT.ten)asked_({all:four(t)});
    sum_=hash(JSON.stringify(['least often 3',KEPT.ten,pool.map(e=>[e.id,e.lv,e.q.x3||0,e.q.f||''])]));const was=get('days',null);if(was?.v===sum_)for(const t of was.d){const l=four(t);if(l.length!==10||l.includes(undefined))break;asked_({first:l[0],mid:l.slice(1,7),end:l.slice(7,9),last:l[9]})}
  }
  if(days.length<=k){while(days.length<=k)asked_(dayPick());put('days',{v:sum_,d:days.slice(KEPT.ten.length).map(d=>[d.first,...d.mid,...d.end,d.last].map(e=>e.id.toString(36).padStart(4,'0')).join(''))})}
  const {all,first,mid,end,last}=days[k];return all||[first,...mid,...end,last];
}
const at_=day=>{const i=dayNo(day)-FIRST;return i<0?(i%365+365)%365:i};
// The questions of some days of today's quiz, and the ones that ask the same as they do
const around=(from,to)=>new Set(Array.from({length:to-from+1},(_,i)=>from+i).filter(k=>k>=0).flatMap(filled).flatMap(e=>[e,...e.kin]));
// The five for children, for one of four steps: 1 to 3 are under 8, and 4 is 8 to 12. The one that was asked longest ago comes first, and never one that is in the grown-ups' quiz in the ten days before or the three weeks after. An easy one to press opens it, the ones that take longest come late, and no two begin with the same words, nor do yesterday's
// STEP: which steps the five of a day are from, easiest first. Under 8 all are answered by pressing, and the last one is from the step above
const LONG=['sort','order','pairs'],young_={},STEP=[,[1,1,1,1,2],[1,2,2,2,3],[2,3,3,3,4]],rung=e=>e.q.u||(YOUNG.includes(e.pack)?e.lv===1?2:4:0),stem=e=>e.q.t.split(' ').slice(0,3).join(' ');
function small(day,step=2){
  const k=at_(day),low=step<4,y=young_[step]||={days:[],queue:(low?[...forKids(1),...forKids(2).filter(e=>YOUNG.includes(e.pack)&&e.q.o&&!e.q.y&&e.lv===2)]:forKids(2)).sort((a,b)=>hash('k'+step+a.id)-hash('k'+step+b.id))};
  // The days that are kept come first, and what they asked goes to the end of the queue
  const five=typeof KEPT.five[step]==='number'?KEPT.five[KEPT.five[step]]:KEPT.five[step];
  while(y.days.length<=k){
    if(five[y.days.length]){const l=four(five[y.days.length]);for(const e of l)for(const x of [e,...e.kin]){const j=y.queue.indexOf(x);if(j>=0)y.queue.push(...y.queue.splice(j,1))}y.days.push(l);continue}
    const n=y.days.length,theirs=around(n-10,n+21),was=(y.days[n-1]||[]).map(stem),out=[],long=e=>LONG.includes(sort(e)),take=(...ways)=>{for(const f of ways){const i=y.queue.findIndex(e=>!out.includes(e)&&!theirs.has(e)&&f(e)&&out.filter(o=>sort(o)===sort(e)).length<(sort(e)!=='choice'?2:low?4:3)&&!out.some(o=>tells(o,e)));if(i<0)continue;const [e]=y.queue.splice(i,1);for(const x of e.kin){const j=y.queue.indexOf(x);if(j>=0)y.queue.push(...y.queue.splice(j,1))}y.queue.push(e);out.push(e);return e}};
    const other=e=>!was.includes(stem(e))&&!out.some(o=>stem(o)===stem(e)),once=e=>!long(e)||!out.some(long);
    if(low){
      const [a,...m]=STEP[step],z=m.pop(),of=u=>[e=>rung(e)===u&&once(e)&&other(e),e=>rung(e)===u&&once(e),e=>rung(e)===u,e=>rung(e)<=step];
      const first=take(e=>rung(e)===a&&sort(e)==='choice'&&other(e),e=>rung(e)===a&&sort(e)==='choice',()=>true),end=take(...of(z));for(const u of m)take(...of(u));y.days.push([first,...out.filter(e=>e!==first&&e!==end).sort((a,b)=>rung(a)-rung(b)||long(a)-long(b)),end]);continue;
    }
    take(e=>sort(e)==='choice');while(out.length<5&&(take(e=>once(e)&&other(e),once,()=>true)));
    const rest=out.slice(1).sort((a,b)=>long(a)-long(b)||(sort(a)==='text')-(sort(b)==='text')),l=[out[0]];while(rest.length){const i=rest.findIndex(e=>sort(e)!==sort(l[l.length-1]));l.push(rest.splice(Math.max(0,i),1)[0])}y.days.push(l);
  }
  return y.days[k].map(e=>e.id);
}
// The same five, but that whatever this device has had in the last three weeks, on another step, makes way for one of its own step that it hasn't
function smallHere(day,step){
  if(at_(day)<KEPT.ten.length)return small(day,step);const had=get('seen',{}),old=Date.now()-21*864e5,l=small(day,step).map(i=>BY.get(i)),free=step<4?forKids(1).filter(e=>!l.includes(e)&&!(had[e.id]>old)).sort((a,b)=>(had[a.id]||0)-(had[b.id]||0)||hash(day+a.id)-hash(day+b.id)):[];
  return l.map((e,i)=>{if(!(had[e.id]>old))return e;const x=free.find(x=>rung(x)===rung(e)&&(i||sort(x)==='choice')&&!l.some(o=>tells(o,x)||stem(o)===stem(x)));if(x)l[i]=x;return x||e}).map(e=>e.id);
}
// Five harder ones, after nine or ten: what this device hasn't had, of the hardest there are, and nothing that today's quiz has had this week or will have in the next three. No two from one pack, but for the ones to be worked out
function harder(day){
  const had=get('seen',{}),k=at_(day),next=new Map(),near=around(k-6,k);for(let n=1;n<=APART_;n++)for(const e of filled(k+n))for(const x of [e,...e.kin])if(!next.has(x))next.set(x,n);
  const out=[],l=ALL.filter(e=>e.lv===3&&!e.q.in&&!YOUNG.includes(e.pack)&&!season(e.pack)&&!PUZZLES.includes(e.pack)&&e.q.y!=='wall'&&!near.has(e)).map(e=>({e,had:Math.max(had[e.id]||0,...e.kin.map(x=>had[x.id]||0)),n:next.get(e)||99,x:e.q.x3?1:0,h:hash(day+e.id)})).sort((a,b)=>(a.n<21)-(b.n<21)||a.had-b.had||a.x-b.x||a.h-b.h);
  for(const most of [1,2,5])for(const {e} of l)if(out.length<5&&!out.includes(e)&&out.filter(o=>o.pack===e.pack).length<(e.pack==='brainy'?Math.max(2,most):most)&&out.filter(o=>sort(o)===sort(e)).length<Math.max(most,sort(e)==='text'?3:2)&&!out.some(o=>tells(o,e)))out.push(e);
  return out.sort((a,b)=>LONG.includes(sort(a))-LONG.includes(sort(b))||(a.pack==='brainy')-(b.pack==='brainy')).map(e=>e.id);
}
// What a subject leaves alone: what today's quiz and the children's have had this week and will have in the next two. far: and in the four after today
let soon_={};
function soon(){
  const t=dayId();if(soon_.t!==t){const k=at_(t),on=n=>{const d=dateOf(t);d.setDate(d.getDate()+n);return dayId(d)},kids=[1,2,3,4].flatMap(a=>Array.from({length:14},(_,i)=>small(on(i),a))).flat().map(i=>BY.get(i)).flatMap(e=>[e,...e.kin]);soon_={t,near:new Set([...around(k-6,k+14),...kids]),far:around(k+15,k+28)}}return soon_;
}
function today(day){
  const k=at_(day),l=filled(k);if(days[k].all)return l.map(e=>e.id);
  const {first,mid,end,last}=days[k],press=e=>['choice','bluff'].includes(sort(e))?'choice':sort(e),step=(a,b)=>(press(a)===press(b)?100:0)+(share(a,b)?60:0)+(a.lv>b.lv?14:0);let best,low=1e9;
  const go=(l,left,c)=>{
    if(c>=low)return;const z=l[l.length-1];
    if(!left.length)for(const [x,y] of [end,[end[1],end[0]]]){const t=c+(x===end[0]?0:400)+step(z,x)+step(x,y)+step(y,last)+hash(day+x.id+l.map(e=>e.id))%5;if(t<low){low=t;best=[...l,x,y,last]}}
    else left.forEach((e,i)=>go([...l,e],left.filter((_,j)=>j!==i),c+step(z,e)+(e.lv===3&&l.length<4?500:0)+(e.lv===1&&l.length>3?8:0)));
  };
  go([first],mid,0);return best.map(e=>e.id);
}
// What a day's quiz wears: the season first, then the day of the week
function lookOfDay(day){
  const d=dateOf(day),md=+day.slice(5).replace('-',''),odd=dayNo(day)/7&1,warm=md>=415&&md<=930;if(md>=1218&&md<=1230)return'christmas';if(md===1231||md===101)return'late';if(md>=1025&&md<=1031)return'halloween';
  return[warm?'garden':'seventies','school',odd?'summer':'classic',odd?'space':'elegant','pub','late',odd?'fair':'stadium'][d.getDay()];
}
// What there is in a day's quiz, in a few words
const NOUN={bluff:'a tall story',first:'which came first',tf:'a true or false',riddles:'a riddle',capitals:'a capital city',places:'somewhere to name',hello:'a hello from abroad',vowels:'some missing vowels',initials:'a row of initials',jumble:'an anagram',animals:'an animal',food:'something to eat',music:'some music',film:'a film',films:'a film',tv:'some television',sport:'some sport',books:'a book',words:'a word with a past',order:'a line to put in order',match:'pairs to match',sort:'a heap to sort',odd:'an odd one out',history:'a bit of history',science:'some science',hownum:'a number to guess',higher:'higher or lower',clues:'a mystery in four clues',list:'a list to fill',wall:'sixteen words to untangle'};
const inside=(ids,day)=>{const l=T.shuffled([...new Set(ids.slice(0,-1).map(i=>BY.get(i)?.pack))].filter(p=>NOUN[p]),day).slice(0,2),z=BY.get(ids[ids.length-1])?.pack;return[...l,...NOUN[z]?[z]:[]].map(p=>NOUN[p])};

// ---- Choosing: what hasn't been asked on this device comes first, whatever its level, and what has been asked comes back only when nothing else is left, the one from longest ago first
const heavy=e=>['clues','list','wall'].includes(e.q.y),rank={easy:{1:0,2:1,3:2},mix:{1:0,2:0,3:0},hard:{3:0,2:1,1:2}};
// Without a subject it's everything but what is for children or for a time of year
const inIt=(e,from)=>typeof from==='function'?from(e):from?from.includes(e.pack):!YOUNG.includes(e.pack)&&!season(e.pack);
function choose(from,n,level){
  const seen=get('seen',{}),{near,far}=soon(),l=ALL.filter(e=>inIt(e,from)).map(e=>{
    const s=Math.max(seen[e.id]||0,...e.kin.map(k=>seen[k.id]||0));
    // k: 0 to 2 it is new, by how near its level is to the one that was asked for; 3 it is new and in a day's quiz about now; 4 it has been asked
    return{e,s,k:s?4:near.has(e)?3:rank[level||'mix'][e.lv],r:Math.random()+(far.has(e)?1:0)};
  }).sort((a,b)=>a.k-b.k||a.s-b.s||a.r-b.r);
  const packs=new Set(l.map(x=>x.e.pack)).size,most=Math.max(1,Math.ceil(n/packs*(packs>6?1:1.5))),used={},out=[];
  // Not many of one pack, and none that gives away another. Only when that leaves too few do these give way: first the packs, then what was asked before, and the giving away last
  for(const [many,old,both] of [[most,0,0],[most*2,0,0],[99,0,0],[99,1,0],[99,1,1]])for(const x of l){
    if(out.length>=n)break;
    if(out.includes(x)||(used[x.e.pack]||0)>=many||!old&&x.k>3||!both&&out.some(y=>tells(y.e,x.e)))continue;
    used[x.e.pack]=(used[x.e.pack]||0)+1;out.push(x);
  }
  // No two of a sort together where it can be helped, and the longest ones last
  const rest=out.map(x=>x.e).sort(()=>Math.random()-.5).sort((a,b)=>heavy(a)-heavy(b)),order=[];
  while(rest.length){const i=rest.findIndex(e=>e.pack!==order[order.length-1]?.pack);order.push(rest.splice(Math.max(0,i),1)[0])}
  // One that is answered with a press opens it: an easy one for children, and one of middling difficulty for everyone else
  const ease=e=>(typeof from==='function'?e.lv*2:[0,2.5,0,3][e.lv])+(e.q.o||['truth','odd','bluff'].includes(e.q.y)?0:1)+(heavy(e)?9:0),b=order.reduce((a,e)=>ease(e)<ease(a)?e:a,order[0]);
  return[b,...order.filter(e=>e!==b)].filter(Boolean).map(e=>e.id);
}
// slips: wrong guesses before this one, at a question that goes on after them
const mark=(e,m,slips=0)=>m===null?null:e.q.y==='clues'?m>=.75&&!slips?1:m>0?.5:0:m>=.999?1:m>=.4||e.q.y==='wall'&&m>0?.5:0;
const SLOW={list:4,wall:6,clues:3,order:2,pairs:2.5,sort:2.5,higher:2.5};

// ---- A challenge in a link: the questions, and how each person did, mixed up so that it can't be read or changed by hand
const SALT='two geese and a trombone';
function stream(seed,n){let h=hash(SALT+seed);return Array.from({length:n},()=>{h=Math.imul(h^h>>>15,2246822519)>>>0;h=(h+0x9e3779b9)>>>0;return h>>>24})}
const b64=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=t=>[...atob(t.replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0));
const KINDS=['day','free','general','world','nature','food','science','history','words','music','puzzles','sorting','numbers','odder','clues','hard','kids','film','sport','kids8','pics'];
// g: {ids, what, day, secs, look, players:[{n name, m marks: 0 none, 1 half, 2 whole, 3 not reached}]}
function pack(g){
  const day=g.what==='day',a=[1+(KINDS.indexOf(g.what)<0?1:KINDS.indexOf(g.what))*4,g.ids.length+(g.secs?g.secs===15?128:64:0),LOOKS.indexOf(g.look)&255];if(day){const n=dayNo(g.day)+30000;a.push(n>>8,n&255)}
  let bits='';for(const i of g.ids)bits+=i.toString(2).padStart(20,'0');for(const p of g.players)for(const m of p.m)bits+=m.toString(2).padStart(2,'0');a.push(g.players.length);
  for(let i=0;i<bits.length;i+=8)a.push(parseInt(bits.slice(i,i+8).padEnd(8,'0'),2));
  for(const p of g.players){const n=[...new TextEncoder().encode(p.n)].slice(0,40);a.push(n.length,...n)}
  const s=hash(SALT+a.join())&0xffff,all=[s>>8,s&255,...a],r=all.reduce((x,y)=>x*31+y&255,7),k=stream(r,all.length);return b64([r,...all.map((x,i)=>x^k[i])]);
}
function unpack(t){
  try{
    const [r,...x]=un64(t),k=stream(r,x.length),[s1,s2,...a]=x.map((y,i)=>y^k[i]);if((s1<<8|s2)!==(hash(SALT+a.join())&0xffff)||(a[0]&3)!==1)return null;
    let i=3;const what=KINDS[a[0]>>2],n=a[1]&63,secs=a[1]&128?15:a[1]&64?30:0,look=LOOKS[a[2]]||'party',g={what,secs,look,ids:[],players:[]};if(what==='day'){const d=(a[i]<<8|a[i+1])-30000;i+=2;g.day=dayId(new Date(2026,11,25+d))}
    const P=a[i++],size=Math.ceil((n*20+P*n*2)/8);let bits=a.slice(i,i+size).map(b=>b.toString(2).padStart(8,'0')).join('');i+=size;
    for(let q=0;q<n;q++)g.ids.push(parseInt(bits.slice(q*20,q*20+20),2));bits=bits.slice(n*20);
    for(let p=0;p<P;p++){const m=Array.from({length:n},(_,q)=>parseInt(bits.slice((p*n+q)*2,(p*n+q)*2+2),2)),l=a[i++];g.players.push({m,n:new TextDecoder().decode(new Uint8Array(a.slice(i,i+l)))||'Someone'});i+=l}
    return n&&P?g:null;
  }catch{return null}
}
const points=m=>m.reduce((s,x)=>s+(x===1?.5:x===2?1:0),0);

// ---- A game: {key, title, what, ids, secs, look, day, others, to who it is for}. It is kept on the device until it is finished
let game=null,ui=null;
const AGES=['','under 8','8 to 12'],nameOf=g=>g.kid?`${g.kid.n}’s five`:g.small?g.day===dayId()?`Today’s five, ${AGES[g.small]}`:`The five for ${AGES[g.small]}, ${dayName(g.day)}`:g.what==='day'?g.day===dayId()?'Today’s quiz':L.counts(g.day)?`${cap(L.its(g.day))} quiz`:`The quiz for ${dayName(g.day)}`:g.what==='harder'?'Five harder ones':g.what==='free'?'A bit of everything':g.what==='missed'?'The ones that got away':SUBJECTS.find(s=>s.id===g.what)?.name||'A quiz';
const matchOf=ids=>hash(ids.join()).toString(36),names=l=>l.length>1?`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`:l[0],half=n=>n===.5?'half a point':num(n),low=t=>/^(Today|The|A )/.test(t)?t[0].toLowerCase()+t.slice(1):t;
// The next one of a list, a different one each time on this device
function turn(k,l){const s=get('said',{}),n=s[k]=((s[k]??-1)+1)%l.length;put('said',s);return l[n]}
// The questions that were wrong, and when. One that is right leaves the list
function away(id,right){const m=get('missed',{}),was=m[id];if(right)delete m[id];else m[id]=Date.now();const l=Object.keys(m);if(l.length>300)delete m[l.sort((a,b)=>m[a]-m[b])[0]];put('missed',m);return was}
const atLarge=()=>{const m=get('missed',{});return Object.keys(m).map(Number).filter(i=>BY.has(i)).sort((a,b)=>m[a]-m[b])};
function source(g){
  const l=g.ids.map(i=>BY.get(i)).filter(Boolean),of=q=>l[q],title=g.over&&!g.tell&&g.others.length===1?`${g.others[0].n} took your challenge`:g.others?.length===1?`${g.others[0].n}’s challenge: ${low(nameOf(g))}`:nameOf(g);
  return{title,look:'party',me:'You',...(g.small?{aloud:g.small===1?2:1,words:KID}:{}),...(g.there?{hello:'Carrying on from your other device'}:{}),show:'each',dear:'leaves it worth half',whole:2,seed:matchOf(g.ids)+(g.at||''),rounds:[{id:'solo',name:title,n:l.length,c:g.c||0}],
    next:(r,q)=>{const e=of(q),x=given(e.q,1,'s'+e.id);if(x.y==='wall')x.d.tries=4;if(g.secs)x.secs=Math.round(g.secs*(SLOW[e.q.y]||1));delete x.p;seen(e.id);return x},
    more:(r,q,s)=>({d:given(of(q).q,s,'s'+of(q).id).d}),
    answer:(r,q,v,o={})=>{
      const e=of(q),x=told(e.q,v),m=mark(e,x.mark,o.slips),was=m===null?0:m>=.5||m>0&&heavy(e)?m>=1&&away(e.id,true):(g.small||away(e.id,false),0);
      if(was)x.say=`Got it this time. It got away ${when(dayId(new Date(was))).replace('today','earlier')}.`;
      return{...x,mark:m,points:m||0};
    },
    // A guess at a question that goes on after a wrong one: at one clue of several, or at four of the sixteen words
    guess:(r,q,v)=>{
      const e=of(q);if(e.q.y!=='wall'){const x=told(e.q,v);return{right:x.mark>0,close:!!x.close}}
      return QZ.kindOf(e.q).four(e.q,JSON.parse(v)[0]);
    },
    // The player's own word for something that was close. What it is worth is the same as for the answer itself: less for a later clue, and half after a wrong guess
    judge:(r,q,m,o={})=>{const e=of(q),late=+/^(\d+)\|/.exec(o.v||'')?.[1]||1,n=QZ.stages(e.q)||1;if(m&&['clues','letters'].includes(e.q.y))m=mark(e,(n-late+1)/n,o.slips)||.5;away(e.id,m>=1);return{mark:m,points:m}},
    save:s=>put('now-'+g.key,{g,s,at:Date.now()}),load:()=>{const k=get('now-'+g.key,null);return k&&k.g.ids.join()===g.ids.join()?k.s:null},
    done:R=>finished(g,R),leave:()=>{gone();go('')},acts:R=>acts(g,R),end:(b,R,more)=>compare(g,R,b,more)};
}
// What a child is told of an answer, and of a score out of five
const KID={right:['Yes.','That’s right.','You got it.','Well done.','Right.'],quick:['Yes, and quick.','That was fast.','Right.'],back:['That’s it.','Right again.','Yes.'],part:['Nearly all of it.','Some of it.','Nearly.'],wrong:['Not that one.','Good try.','Not this time.','Now you know.','No.'],soft:['That was a hard one.','Good try.','No.'],none:['Here it is.','Now you know.','Here it is.']},
  FIVE=[['Five questions, five answers.','You had a go at all five.'],['One of them, and four new things to know.'],['Two right. More tomorrow.'],['Three right. That’s most of them.','Three out of five.'],['Four right. So close to all five.','Four out of five. That’s very good.'],['All five. You got every one.','Five out of five.','You knew them all.']];
// Which questions this device has had, and when
const seen=id=>QZ.seen.add(id);
// The marks that go in a challenge or to a league, the same as the player sees: 3 for a question that isn't in this copy
function marksOf(g,R){let i=0;return g.ids.map(id=>{if(!BY.has(id))return 3;const e=R.list[i++];return e.mark>=1?2:e.mark>0?1:0})}
// Everyone's points, over the questions that count for all of them, best first
function tally(ids,l){const on=ids.map((id,i)=>BY.has(id)&&l.every(p=>(p.m[i]??3)!==3));return{on,n:on.filter(Boolean).length,l:l.map(p=>({...p,s:points(p.m.filter((_,i)=>on[i]))})).sort((a,b)=>b.s-a.s)}}

// A day's quiz that is left part of the way can be gone on with on this person's other devices. What has been answered there is filled in here
function gone(){const g=game;if(!ui||g?.what!=='day'||g.others?.length||g.over)return;const k=get('now-'+g.key,null);if(!k?.s||k.counted)return;let j=0;const m=g.ids.map(id=>{if(!BY.has(id))return'3';const e=k.s.done[j++];return!e?'-':e.mark>=1?'2':e.mark>0?'1':'0'}).join('');L.leaveOff(g.day,matchOf(g.ids),m)}
function fromElsewhere(k,g){
  const m=k?.counted?'':L.pickUp(g.day,matchOf(g.ids));if(!m)return k;const s=k?.s||{at:0,stage:1,v:'',done:{},skip:[],met:[],ms:0,memo:{}};let j=0,any=0;
  g.ids.forEach((id,i)=>{if(!BY.has(id))return;const c=m[i],at=j++;if(c==='-'||c==='3'||s.done[at])return;const {q}=BY.get(id),x=told(q,'');s.done[at]={t:q.t,v:'',said:'',a:x.a,n:x.n,mark:c/2,points:c/2,of:1,there:1};any++});
  if(any){s.ms=Math.max(s.ms,any*1000);g={...g,there:Object.values(s.done).filter(e=>e.there).length};k={g,s,at:Date.now()};put('now-'+g.key,k)}return k;
}
addEventListener('pagehide',gone);document.addEventListener('visibilitychange',()=>{if(document.hidden)gone()});
// ---- Who won. Every pair of people has a running score, kept on each one's device by the other's name
function record(match,n,gap){const l=get('rivals',{}),k=n.toLowerCase(),r=l[k]||{n,w:0,l:0,d:0,seen:[]};if(!r.seen.includes(match)){r[gap>0?'w':gap<0?'l':'d']++;r.seen=[...r.seen,match].slice(-40)}r.n=n;r.at=Date.now();l[k]=r;put('rivals',l);return r}
const standing=r=>r.w>r.l?`${r.w}–${r.l} to you`:r.l>r.w?`${r.l}–${r.w} to ${r.n}`:`${r.w} all`;
const WON=['Be gracious. Or don’t.','Somebody should tell them. Gently.','Modesty is available, if you want it.','Say nothing. Hum a little.'],LOST=['You could always lose the link.','Lucky guesses, every one of them.','They’ll be insufferable. There’s always tomorrow.','Nobody has to know. Except that they do.'],DREW=['Neither of you will be happy.','Honours even. How very polite.','Somebody will have to go again.'];
function news(g,mine){
  const {n,l}=tally(g.ids,[...g.others,{n:'You',m:mine,me:1}]),me=l.find(p=>p.me),rest=l.filter(p=>!p.me),top=rest[0],gap=me.s-top.s,one=rest.length===1,place=l.findIndex(p=>p.s===me.s)+1,close=Math.abs(gap)<=1;
  const html=`<ol class="a-bars" style="--n:${l.length}">${l.map((p,i)=>`<li class="${p.me?'me':''}"><b>${esc(p.n)}</b><i><i style="--w:${n?p.s/n:0};--d:${i*90}ms"></i></i><strong>${num(p.s)}</strong></li>`).join('')}</ol>`;
  return{n,gap,rest,news:{win:gap>0,html,t:gap>0?one?`You beat ${top.n} by ${half(gap)}`:'You beat the lot of them':gap<0?one?`${top.n} wins by ${half(-gap)}`:`${top.n} wins`:`A draw with ${names(rest.filter(p=>p.s===top.s).map(p=>p.n))}`},
    line:()=>gap>0?close?'By a whisker. It still counts.':turn('won',WON):gap<0?!one&&place<l.length?`You’re ${['','first','second','third','fourth'][place]} of ${some(l.length)}.`:close?'One question. That’s all it was.':turn('lost',LOST):turn('drew',DREW)};
}
// Which of the three steps the five under 8 are on for somebody in no family, by the same rule as the service has for the others: up after two days with all five right or three with nearly all, and down after days with hardly any
function moved(was,n){
  const at=was?.y||2,l=[...(was?.r||[]),n].slice(-3),mean=k=>l.length>=k?l.slice(-k).reduce((a,b)=>a+b,0)/k:NaN,to=Math.max(1,Math.min(3,mean(2)===5||mean(3)>=4.5?at+1:mean(2)<=1||mean(3)<=2?at-1:at));return to===at?{y:at,r:l}:{y:to,r:[]};
}
function finished(g,R){
  const kept=get('now-'+g.key,null)||{g,s:R.state},match=matchOf(g.ids),mine=marksOf(g,R),v=g.others?.length?news(g,mine):null;let end=kept.end;
  if(!end){
    const share=R.of?R.points/R.of:0,me=get('me',{days:{},best:{},games:0}),b=QZ.been();me.days=me.days||{};me.best=me.best||{};if(!g.over)me.games=(me.games||0)+1;end={line:g.small?turn('five'+Math.floor(R.points),FIVE[Math.min(5,Math.floor(R.points))]):QZ.solo.lineOf(share,'',turn('score'+Math.floor(share*10),Array.from({length:12},(_,i)=>i))),extra:''};
    if(v){
      end.line=v.line();for(const p of v.rest){const r=record(match,p.n,points(mine.filter((m,i)=>m!==3&&p.m[i]!==3))-points(p.m.filter((m,i)=>m!==3&&mine[i]!==3)));if(v.rest.length===1&&r.w+r.l+r.d>1)end.extra=`That’s ${standing(r)}.`}
      if(g.tell)end.extra=`You’d played ${R.n===2?'both':`all ${some(R.n)}`} already. ${end.extra}`;
    }else if(g.what==='missed'){const n=R.right,left=atLarge().length;end.line=n?`${cap(some(n))} caught.`:'They got away again.';end.extra=left?`${cap(some(left))} still at large.`:'None left at large. Peace, for now.'}
    keepMatch(match,R,mine,me.name||'');
    if((g.what==='day'||g.kid||g.what==='harder')&&!g.over)L.played(result(g,R));
    if(g.what==='day'&&!g.over){
      const first=me.days[g.day]===undefined;if(first)me.days[g.day]=R.points;
      if(!v&&first&&g.day===b.today.day){const d=b.last?R.points-b.last.got:0,w=b.last&&when(b.last.day);end.extra=`${b.played&&R.points>b.best&&!me.part?`Your best yet. It was ${num(b.best)}. `:d>0?`${d===.5?'Half a point':cap(num(d))} better than ${w.replace(/^on /,'')}. `:b.last&&!d?`Level with ${w.replace(/^on /,'')}. `:''}There’s a new ten tomorrow.`}
      else if(!v&&!first&&me.days[g.day]!==R.points)end.extra=`You got ${num(me.days[g.day])} the first time, and that’s the one that’s kept.`;
      else if(!v&&L.list().length)end.extra=counting(g.day)?`That’s ${L.its(g.day)} caught up, and it counts.`:'That week is over, so this one is for fun.';
    }else if(!v&&g.what!=='missed'&&!g.over){const key=`${g.what}/${R.n}/${g.secs||0}`,was=me.best[key];if(was===undefined||R.points>was)me.best[key]=R.points;if(was!==undefined&&R.points>was)end.extra=`Your best yet at this. It was ${num(was)}.`}
    if(g.small){const id=g.kid?.id||'-',all=me.stickers||={},s=all[id]||={n:0};if(s.day!==g.day&&g.day===dayId()){s.n=Math.max(s.n,(L.children().find(k=>k.id===id)?.t||0))+1;s.day=g.day}}if(g.kid)end.extra='';else if(g.small){if(g.small===1&&g.day===dayId())me.step=moved(me.step,R.points);me.small={day:g.day,got:R.points};if(L.children().length)end.extra='This one was just for fun. It doesn’t count in the scores.'}
    put('me',me);put('now-'+g.key,{g,s:R.state,at:Date.now(),counted:1,end:{...end,got:R.points}});
  }
  const now=g.day===dayId(),soon_a=now&&g.what==='day'&&dateOf(g.day).getDay()===5?'Tomorrow ends with sixteen words to untangle.':'',near=!v&&(g.what==='day'||g.kid)&&L.on()&&L.list().some(x=>now||L.dayIn(x.v,g.day)||counting(g.day));return{line:end.line,extra:g.note||(near&&now?[/^Your best yet[^.]*\.[^.]*\./.exec(end.extra)?.[0],soon_a].filter(Boolean).join(' '):soon_a&&!v?end.extra.replace('There’s a new ten tomorrow.',soon_a):now||g.what!=='day'?end.extra:end.extra.replace(/ ?There’s a new ten tomorrow\.$/,'')),between:near,...(v?{news:v.news,others:g.others.map(p=>({n:p.n,m:p.m.filter((_,i)=>BY.has(g.ids[i]))}))}:{})};
}
// What this device did with a set of questions, so that a challenge that comes back is known
function keepMatch(match,R,mine,n){const l=get('played',{});l[match]={n,m:mine,at:Date.now(),said:R.list.map(e=>e.said||'')};const k=Object.keys(l);if(k.length>60)delete l[k.sort((a,b)=>l[a].at-l[b].at)[0]];put('played',l)}
const dots=m=>m.map(x=>x===2?'●':x===1?'◐':x===0?'○':'').join('');
function acts(g,R){
  const n=g.ids.length,done={t:'Done',go:()=>go('')},again=()=>start({what:g.what==='day'?'free':g.what,secs:g.secs,n,level:g.small?'easy':g.level||opts().level}),one=g.others?.length===1&&g.others[0].n,once={t:'Challenge someone',go:say=>challenge(g,R,say)};
  if(g.kid){const next=L.here(L.byPlay()[0].v,QZ.been()).find(p=>p.id&&p.id!==g.kid.id&&!p.done),more={t:'Another five, for fun',go:()=>start({what:g.what,n:5,level:'easy'})};return next?[{t:`${next.n}’s turn`,main:true,go:()=>go(next.go)},more,done]:[{...done,main:true},more]}
  const tell_={t:'Share your score',go:say=>tellAll(g,R,say)},own=g.what==='day'&&!g.small&&!g.others?.length,five=own&&g.day===dayId()&&!L.self().c&&points(marksOf(g,R))>=9&&!get('now-hard-'+g.day,null)?.counted?{t:'Five harder ones',go:()=>go('play=hard')}:null;
  if(own&&TV_&&(five||L.on()))return five?[{...five,main:true},done]:[{...done,main:true},...(!L.list().length&&!L.screens().length?[{t:'Link it to your phone',go:()=>go('link')},once]:[])];if(own&&five)return[{...five,main:true},tell_,done];
  if(own&&g.over&&!TV_&&!L.list().length)return[{...done,main:true},tell_];
  if(own&&L.on()&&(L.list().length||L.asked().length))return[{...tell_,main:true},done];if(g.what==='harder')return[{...done,main:true},...(TV_?[]:[once])];
  if(g.what==='missed')return atLarge().length?[{t:'Go after the rest',main:true,go:hunt},done]:[{...done,main:true}];
  // Somebody who has been beaten once can be played every day, unless they are already
  const daily=one&&L.on()&&L.list().length<6&&!L.list().some(l=>L.others(l.v).some(x=>x.toLowerCase()===one.toLowerCase()))?[{t:`Play ${one} every day`,go:()=>begin(one)}]:[];
  if(g.over&&!g.tell)return daily.length?[{...daily[0],main:true},done]:[{...done,main:true}];
  if(one)return[{t:`Tell ${one}`,main:true,go:say=>challenge(g,R,say)},...daily,done];
  if(g.others?.length)return[{t:'Send it on',main:true,go:say=>challenge(g,R,say)},done];
  if(g.what==='day'&&!g.small)return!L.on()?[{...once,main:true},...(TV_?[]:[tell_]),done]:[{t:'Play with someone',main:true,go:say=>together(g,R,say)},tell_,done];
  return[{t:`Another ${some(n)}`,main:true,go:again},once,done];
}
// Sends words and a link with whatever the device has, or copies them. say(what happened, a second thing to press)
async function send(text,link,say,who,where=`to ${who||'whoever you like'}`){
  const t=`${text}\n${link}`;if(TV_)return show_(link,who?`Scan this with a phone and send it to ${who}`:'Scan this with a phone to send it');
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:t});return say('Sent.')}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);say(`Copied. Paste it ${where}.`)}catch{show_(link,'Copy this link')}
}
function dialog(h,cls=''){const d=document.createElement('dialog');d.className='s-dlg a-dlg '+cls;d.innerHTML=h;document.body.append(d);d.onclose=()=>{d.remove();if(open_===d)open_=null};d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()});open_=d;d.showModal?d.showModal():d.setAttribute('open','');return d}
let open_=null;
function show_(link,title,note=''){const q=QZ.qr(link),d=dialog(`<h2>${esc(title)}</h2>${note?`<p>${esc(note)}</p>`:''}${q?`<div class="a-qr">${q}</div>`:''}<label>The link<input readonly value="${esc(link)}"></label><button type="button" class="solid" data-close>Done</button>`);d.querySelector('input').onfocus=e=>e.target.select();return d}
// A challenge is the result and the questions in one link. It asks for a name the first time
function challenge(g,R,say){
  const name=get('me',{}).name,one=g.others?.length===1&&g.others[0].n,who=one||'';
  const go=n=>{
    const mine=marksOf(g,R),others=(g.others||[]).filter(p=>p.n!==n).slice(TV_?-2:-4),c=mine.filter(m=>m!==3).length,s=points(mine),match=matchOf(g.ids),what=g.what==='day'?`the quiz for ${dayName(g.day)}`:low(nameOf(g));keepMatch(match,R,mine,n);
    const link=`${ADDRESS}#b=${pack({...g,players:[...others,{n,m:mine}]})}`,{l}=tally(g.ids,[...(g.others||[]),{n,m:mine,me:1}]),me=l.find(p=>p.me),him=l.find(p=>!p.me);
    const text=one?`${me.s===him.s?`We drew ${num(me.s)} all`:me.s>him.s?`I beat you ${num(me.s)} to ${num(him.s)}`:`You beat me ${num(him.s)} to ${num(me.s)}`} on ${what}. See who knew what:`:`I got ${num(s)} out of ${c} on ${what}. ${g.others?.length?'Who’s next?':'Can you beat that on the same questions?'}\n${dots(mine)}`;
    return send(text,link,t=>say(t,{t:`Not ${n}?`,go:()=>ask(n)}),who);
  };
  const ask=was=>{
    const d=dialog(`<form method="dialog"><h2>${who?`Who shall we tell ${esc(who)} it’s from?`:'Who is it from?'}</h2><p>Whoever opens the link sees this name and your score, and nothing else of yours.</p><label>Your name<input maxlength="20" autocomplete="given-name" enterkeyhint="done" value="${esc(was||'')}"></label><p role="status"></p><div class="a-acts"><button type="submit" class="solid">${TV_?'Show a code to scan':matchMedia('(pointer:coarse)').matches&&navigator.share?'Send it':'Copy the link'}</button><button type="button" data-close>Not now</button></div></form>`),i=d.querySelector('input');i.focus();
    d.querySelector('form').onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(!n){d.querySelector('[role=status]').textContent='They’ll want to know who sent it.';i.focus();return}const m=get('me',{days:{},best:{},games:0});m.name=n;m.open=1;put('me',m);d.close();go(n)};
  };
  // The name that is kept is seen before it goes
  const known=n=>{
    const d=dialog(`<form method="dialog"><h2 tabindex="-1">${one?`Challenge ${esc(one)}`:'Challenge someone'}</h2><p class="a-from">From <b>${esc(n)}</b> <button type="button" data-other>Change</button></p><div class="a-acts"><button type="submit" class="solid">${TV_?'Show a code to scan':matchMedia('(pointer:coarse)').matches&&navigator.share?'Send it':'Copy the link'}</button><button type="button" data-close>Not now</button></div></form>`);
    d.querySelector('[data-other]').onclick=()=>{d.close();ask(n)};d.querySelector('form').onsubmit=e=>{e.preventDefault();d.close();go(n)};d.querySelector('[type=submit]').focus();
  };
  return name&&get('me',{}).open?known(name):ask(name||'');
}

// ---- Playing with someone: every day, in a league, or just this once
// Whether a day's quiz that is finished now counts. One that was going on at midnight still does until three
const NIGHT=3,counting=d=>L.counts(d)||d===L.add(dayId(),-1)&&new Date().getHours()<NIGHT;
// The finished quiz of a day as a league gets it
const result=(g,R)=>{const a=g.small||g.what==='harder'?null:answersOf(g,R),late=g.day<dayId()&&!(g.day===L.add(dayId(),-1)&&new Date().getHours()<NIGHT);return{day:g.day,m:marksOf(g,R).join(''),set:matchOf(g.ids),ms:Math.round(R.ms||0),...(a?.some(Boolean)?{a}:{}),...(late?{late:1}:{}),...(g.kid?{kid:g.kid.id}:{}),...(g.what==='harder'?{x:1}:{})}};

// ---- What somebody answered, as the others may see it: a sum of the word, when it is a word of the quiz's own, or a number. What else was typed stays here
const sum=t=>(hash(T.plain(t))&0xffffff).toString(36),ONE=['text','choice','bluff','buzzer','odd','clues','letters','first','vowels','jumble'],NAMED=new Set(['england','london','thames','everest','eiffel tower','arsenal','beatles','titanic','eastenders','shakespeare','picasso','queen victoria','isaac newton','john','mary','monday','aries','english','google']);
let WORDS=null;
function vocabulary(){
  if(WORDS)return WORDS;WORDS=new Map();const put_=t=>{t=String(t||'').trim();if(t&&t.length<40){const k=sum(t);if(!WORDS.has(k))WORDS.set(k,t)}},ways=t=>T.ways(String(t||'')).forEach(put_);
  for(const {q} of BY.values()){ways(q.a);q.o?.forEach(put_);const x=q.x||{};ways(x.a);(Array.isArray(x.more)?x.more:[]).forEach(put_);for(const o of Array.isArray(x.l)?x.l:[])for(const v of Object.values(o||{}))if(typeof v==='string')ways(v);for(const g of Array.isArray(x.g)?x.g:[])for(const t of Array.isArray(g.l)?g.l:String(g.l||'').split('\n'))put_(t)}
  for(const l of QZ.words||[]){const n=NAMED.has(l[0]);for(const t of l)put_(n?t.replace(/(^| )[a-z]/g,c=>c.toUpperCase()).replace(/ (The|Of|And|Da|De) /g,c=>c.toLowerCase()):t)}
  return WORDS;
}
const offered=q=>[...(q.o||[]),...(q.y==='odd'?q.x.l.map(o=>o.t):[]),...(q.y==='bluff'?[q.x.a,...(q.x.more||[])]:[])],wordOf=(t,q)=>{
  if(!t)return'';const n=/^n(-?[\d.]+)$/.exec(t)?.[1];if(n)return q.y==='number'?String(safe_(()=>QZ.kindOf(q).text({as:q.x.as,unit:q.x.unit},n))||n):n;const o=offered(q).find(x=>sum(x)===t)||vocabulary().get(t);return o?`“${cap(o)}”`:'';
},safe_=f=>{try{return f()}catch{return''}};
function token(q,v){
  v=String(v||'').trim();if(['clues','letters'].includes(q.y))v=v.replace(/^\d{1,2}\|/,'').trim();if(!v)return'';const n=T.number(v),fig=Number.isFinite(n)&&Math.abs(n)<1e7?`n${+n.toFixed(2)}`:'';
  if(q.y==='number')return['','year','money','slide'].includes(q.x.as||'')?fig:'';if(!ONE.includes(sort({q})))return'';const t=sum(v);return wordOf(t,q)?t:/^[\d.,\s]+$/.test(v)?fig:'';
}
function answersOf(g,R){if(g.a)return g.a;let i=0;return g.ids.map(id=>{if(!BY.has(id))return'';const e=R.list[i++];return e.mark>=1?'':token(BY.get(id).q,e.v)})}

// Under the score: how the others did, which question caught whom and what they said, and how everyone did. What is known already is drawn at once
let drawn=null;
function compare(g,R,box,more){
  if(g.small)return young(g,box,more);if(g.what==='harder'){const paint=()=>{if(more.isConnected&&L.on())redraw(more,L.byPlay().map(x=>L.draw(x,{at:'five',n:points(marksOf(g,R))})).join(''))};drawn=paint;paint();return void L.refresh(true).then(paint)}if(g.what!=='day')return;const now=g.day===dayId(),set=matchOf(g.ids),marks=marksOf(g,R),mine=answersOf(g,R),texts=g.ids.filter(i=>BY.has(i)).map(i=>BY.get(i).q.t);
  const paint=()=>{
    if(!more.isConnected)return;const l=L.on()&&!g.others?.length?L.byPlay().filter(x=>L.dayIn(x.v,g.day)):[];if(l.length||!more.querySelector('.l-wait'))redraw(more,l.map(x=>L.draw(x,{at:'end',day:g.day})).join(''));if(!L.list().length&&!g.others?.length&&!more.innerHTML)more.innerHTML=L.waitsHere();if(TV_&&l.length&&!more._on){more._on=1;const say=more.querySelector('[data-l=say],[data-allow]');say?say.focus({preventScroll:true}):BOX.querySelector('.s-acts .solid')?.focus()}
    const h=l.map(x=>L.draw(x,{at:'week',day:g.day})).join('')+(now&&!l.length&&!g.others?.length&&mine_(QZ.been())?`<section class="l-fam"><h2>How you’ve done</h2>${mine_(QZ.been())}</section>`:'')+(now?offer(g)+L.everyone(half2(marks),texts):'');if(box._h!==h){box._h=h;box.innerHTML=h}
    if(!g.others?.length)BOX.querySelectorAll('.s-list li').forEach((e,i)=>{const q=BY.get(g.ids[i])?.q,t=q&&L.caught(i,set,marks[i]===2,g.day,mine[i],t=>wordOf(t,q));let p=e.querySelector('.l-caught');if(!t)return p?.remove();if(!p){p=document.createElement('p');p.className='l-caught';(e.querySelector('.s-ly')||e.querySelector('.s-la')).after(p)}p.textContent=t});
  };
  drawn=paint;paint();if(L.friends()===false||marks.length!==10||!now&&!counting(g.day)&&!L.list().some(x=>L.dayIn(x.v,g.day)))return;
  if(L.list().length&&!more.innerHTML&&!g.others?.length)more.innerHTML='<p class="l-wait">Seeing how the others did…</p>';
  L.refresh().then(()=>{
    if(!more.isConnected)return;
    // The first go is the one that counts, wherever it was
    const c=!g.others?.length&&L.counted(g.day);if(c&&c.m!==marks.join(''))return route();paint();if(more.querySelector('.l-wait'))more.innerHTML=L.list().length?'<p class="l-wait">The others’ scores haven’t come through. They’ll be here next time you look.</p>':'';
  });
}
// Under a child's five: the sticker for today, and how they did beside the family
function young(g,box,more){
  const id=g.kid?.id||'-',l=g.kid&&L.on()?L.byPlay().map(x=>[x,L.children().find(k=>k.id===id)?.in.find(y=>y[0]===x.id)?.[1]]).filter(x=>x[1]):[];
  const paint=()=>{if(!more.isConnected)return;const h=book(id,g.day===dayId()&&!g.over)+l.map(([x,i])=>L.draw(L.list().find(y=>y.id===x.id)||x,{at:'kid',kid:i})).join('');redraw(more,h)};drawn=paint;paint();if(l.length)L.refresh().then(paint);
}
// The stickers a child has: one for each day they have played, the same ones in the same order on every device. fresh: the last of them has just been stuck in
const stuck=id=>Math.max(get('me',{}).stickers?.[id]?.n||0,L.children().find(k=>k.id===id)?.t||0);
function book(id,fresh){const n=stuck(id);if(!n||!QZ.sticker)return'';const from=Math.max(0,Math.floor((n-1)/12)*12),l=Array.from({length:12},(_,i)=>from+i);return`<section class="l-fam l-book"><h2>${fresh?n===1?'Your first sticker':'A new sticker':`${cap(some(n))} ${n===1?'sticker':'stickers'}`}</h2><ol>${l.map(i=>`<li class="${i<n?i===n-1&&fresh?'l-stuck':'':'l-empty'}">${i<n?QZ.sticker(i):`<span class="s-sr">empty</span>`}</li>`).join('')}</ol><p>${n%12?`${cap(some(12-n%12))} more to fill the page. There’s one for every day you play.`:'That’s a full page. A new one starts next time.'}</p></section>`}
// The day's score in a message that can go anywhere: the day, the marks as signs and the address of the site. No names, no answers, and no way in to anybody's quiz
function tellAll(g,R,say){
  const m=marksOf(g,R);send(`The daily quiz, ${dayName(g.day)}: ${num(points(m))} out of ${m.filter(x=>x!==3).length}\n${dots(m)}`,L.site(),say,'','wherever you like');
}
const half2=m=>m.reduce((s,x)=>s+(x===3?0:x),0);
// Draws leagues again without losing the place of whoever is using the keyboard or a remote control
function redraw(box,h){
  if(box.innerHTML===h||box._h===h)return;const a=document.activeElement,d=a&&box.contains(a)?{...a.dataset}:null;box._h=h;box.innerHTML=h;if(!d)return;
  const l=[...box.querySelectorAll('button,a[data-go]')];(l.find(b=>b.dataset.l===d.l&&b.dataset.id===d.id&&b.dataset.to===d.to&&b.dataset.go===d.go)||l.find(b=>b.dataset.l===d.l&&b.dataset.id===d.id)||l.find(b=>b.dataset.id===d.id)||l[0])?.focus({preventScroll:true});
}
const repaint=()=>{const w=BOX.querySelector('.a-leagues');if(w)redraw(w,leaguesHere());else drawn?.()};
// One button for both: every day, or just this once
function together(g,R,say){
  const d=dialog(`<h2 tabindex="-1">Play with someone</h2><button type="button" class="l-how" data-how="day"><b>Every day</b><span>A link for anyone you like, wherever they are. You all get the same ten questions each day, and see how each other did.</span></button><button type="button" class="l-how" data-how="once"><b>Just this once</b><span>Send today’s ten with your score, and see if they can beat it.</span></button><button type="button" data-close>Not now</button>`);
  d.addEventListener('click',e=>{const h=e.target.closest('[data-how]')?.dataset.how;if(!h)return;d.close();h==='day'?begin():challenge(g,R,say)});d.querySelector('[data-how]').focus();
}
const WHY={net:'That didn’t get through. Check your connection and try again.',name:'A name with a letter or two in it.',taken:'Somebody there has that name already.',full:'No more can be started today. You can still challenge somebody just once.',gone:'That link has stopped working.',yours:'That’s a lot for one day. Try again tomorrow.'},why=o=>WHY[o.no]||'That can’t be done just now. Try again later.';
const callMe=n=>{const m=get('me',{days:{},best:{},games:0});m.name=n;put('me',m)};
// Starts a league. The name is asked for once
function begin(who=''){
  const make=async(n,d)=>{const s=d.querySelector('[role=status]'),b=d.querySelector('[type=submit]');b.disabled=true;s.textContent='One moment…';const o=await L.enter('start',{n});if(o.no){b.disabled=false;s.textContent=why(o);return}callMe(n);d.close();invite(L.list().find(l=>l.id===o.id),who,()=>ui?route():home())};
  const d=dialog(`<form method="dialog"><h2>Play every day</h2><p>You and ${who?esc(who):'whoever you invite'} get the same ten questions each day. Play when it suits you. Once you have, you see how the others did.</p><label>Your name<input maxlength="24" autocomplete="given-name" enterkeyhint="next" value="${esc(get('me',{}).name||'')}"></label><p role="status"></p><div class="a-acts"><button type="submit" class="solid">Next</button><button type="button" data-close>Not now</button></div></form>`),i=d.querySelector('input');
  (i.value?d.querySelector('[type=submit]'):i).focus();d.querySelector('form').onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(!n){d.querySelector('[role=status]').textContent='They’ll want to know who’s asking.';return i.focus()}make(n,d)};
}
// An invitation: for one person by name, whose link lets them straight in, once; or one link for several people, who each wait for a yes. after: what happens when it is over
function invite(l,who='',after){
  if(TV_){const d=show_(L.link(l),'Scan this and send it to them','Whoever opens it gives a name and asks to join. One of you says yes.');if(after)d.addEventListener('close',after);return}
  const d=dialog(`<form method="dialog"><h2 tabindex="-1">Invite someone</h2><label>Who is it?<input maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(who)}"></label><p class="l-small">You get a link to send them. It lets one person straight in, once.</p><p role="status"></p><div class="a-acts"><button type="submit" class="solid">Make their link</button><button type="button" data-all>One link for several people</button><button type="button" data-close>Not now</button></div></form>`),i=d.querySelector('input'),s=d.querySelector('[role=status]'),on=o=>{d._on=1;d.close();ready(l,o,after)};
  d.addEventListener('close',()=>{if(!d._on)after?.()});d.querySelector('[data-all]').onclick=()=>on({});
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const n=i.value.trim();if(!n){s.textContent='A name, so that the link is theirs.';return i.focus()}if(d._busy)return;d._busy=1;s.textContent='One moment…';const o=await L.ask('invite',{id:l.id,n});d._busy=0;if(!d.isConnected)return;if(o.no){s.textContent=why(o);return}on({n,v:o.v})};(i.value?d.querySelector('[type=submit]'):i).focus();
}
// The link, and a way to send it. n, v: whose it is, and what makes it theirs
function ready(l,{n='',v=''}={},after){
  const got=L.results()[dayId()],beat=got?`I got ${num(half2([...got.m].map(Number))/2)} out of 10 on today’s quiz. See if you can beat it. `:'',text=n?`${n}, will you play a quiz with me every day? ${beat}We get the same ten questions, whenever it suits us. This link is yours alone:`:`${beat||'A quiz for all of us, every day. '}We all get the same ten questions, whenever it suits us. Open this and type your name, and one of us lets you in:`,link=L.link(l,v),share=navigator.share&&matchMedia('(pointer:coarse)').matches;
  const d=dialog(`<h2 tabindex="-1">${n?`${esc(n)}’s link is ready`:'A link for several people'}</h2><p>${n?`Send it to ${esc(n)} and nobody else. It lets one person straight in, and works once.`:'Whoever opens it gives a name and asks to join. They see nobody’s name until one of you says yes, on this page.'}</p><textarea readonly rows="8" aria-label="The message">${esc(`${text}\n${link}`)}</textarea><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-go>${share?'Send it':'Copy the message'}</button><button type="button" data-close>Done</button></div>`),s=d.querySelector('[role=status]');if(after)d.addEventListener('close',after);
  d.querySelector('textarea').onfocus=e=>e.target.select();d.querySelector('[data-go]').onclick=()=>{L.soon();send(text,link,t=>{s.textContent=t},n||'whoever you’d like to play')};d.querySelector('[data-go]').focus();return d;
}
// The people in one: each with what can be changed about them, inviting, somebody else on this device, a television, a break, and leaving
const THIS=()=>TV_?'television':innerWidth>1000?'computer':matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)>700?'tablet':matchMedia('(pointer:coarse)').matches||innerWidth<700?'phone':'computer';
function peopleOf(id){
  const l=L.list().find(l=>l.id===id);if(!l)return;const v=l.v,child=L.self().c,tag=t=>` <small>${esc(t)}</small>`,rest=L.resting(v,v.me);
  const d=dialog(`<h2 tabindex="-1">${esc(L.title(v))}</h2><ul class="l-who">${v.p.map(p=>{const i=p[0],age=p[2];const n=L.name(v,i),up=v.up?.find(x=>x[0]===i),b=L.resting(v,i);return`<li><span>${esc(n)}${tag([i===v.me&&!L.shared()?'you':'',age?`questions for ${STEPS[stepOf(p)].replace('A','a')}`:'',b?'having a break':'',up?`head start of ${num(up[1]/2)} a day`:''].filter(Boolean).join(', '))}</span><button type="button" data-one="${i}" aria-label="Change something about ${esc(n)}">Change</button></li>`}).join('')}${(v.left||[]).map(([i,n,on,by,mine])=>`<li class="l-left"><span>${esc(n)}${tag(`${by?`taken out by ${by}`:'left'} ${on===dayId()?'today':when(on)}`)}</span>${mine?`<button type="button" data-back="${i}">Put back</button>`:''}</li>`).join('')}${(v.tv||[]).map(([i,on])=>`<li class="l-left"><span>A television${tag(`linked ${on===dayId()?'today':when(on)}`)}</span><button type="button" data-untv="${i}">Take off</button></li>`).join('')}</ul><p role="status"></p><button type="button" class="solid" data-send>Invite someone</button><div class="l-acts">${child?'':'<button type="button" data-child>Add a child</button>'}<button type="button" data-other>Someone else plays here</button>${TV_?'':`${child?'':'<button type="button" data-tv>Link a television</button>'}<button type="button" data-remind>A reminder</button>`}${v.out?'':`<button type="button" data-rest>${rest?'End the break':'Have a break'}</button><button type="button" data-leave>Leave</button>`}<button type="button" data-close>Close</button></div>`),s=d.querySelector('[role=status]');
  d.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const x=b.dataset,then=f=>{d.close();f()};if('send'in x)then(()=>invite(l));else if('tv'in x)then(()=>typeTv(l));else if(x.untv)tell(d,'out',{id,to:x.untv});else if('child'in x)then(()=>addChild(id));else if('other'in x)then(()=>another(l));else if('remind'in x)then(reminder);else if(x.one)then(()=>oneOf(id,x.one));
    else if('rest'in x)rest?tell(d,'rest',{id}):then(()=>pauseOf(l));else if('leave'in x)then(()=>leaving(l));else if(x.back)tell(d,'back',{id,to:x.back});
  });d.querySelector('[data-send]').focus();
}
// Asks the service for a change, and draws the page again when it's made
async function tell(d,op,o,then){const s=d.querySelector('[role=status]');s.textContent='One moment…';const x=await L.ask(op,o);if(x.no){s.textContent=why(x);return x}d.close();if(!ui)home();else repaint();then?.(x);return x}
// One person: another name, a break, what they are called on this device, or taking them out
function oneOf(id,i){
  const l=L.list().find(l=>l.id===id),v=l?.v,p=v?.p.find(p=>p[0]===i);if(!p)return;const me=i===v.me,own=me&&(!!L.self().c||!L.children().some(k=>k.in.some(x=>x[1]===i))),mine=!!p[3],n=L.name(v,i),kids=L.self().c?'k':'g',b=L.resting(v,i);
  const d=dialog(`<form method="dialog"><h2 tabindex="-1">${esc(n)}${me&&!L.shared()?', which is you':''}</h2><label>${own?'Your name, as everybody sees it':`What this ${THIS()} calls them`}<input maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(own?p[1]:n)}"></label>${own?'':'<p class="l-small">Only here. Nobody else sees it.</p>'}<p role="status"></p><div class="a-acts"><button type="submit" class="solid">Save</button><button type="button" data-close>Close</button></div>
${own||mine?`<button type="button" data-rest>${b?'End the break':'Have a break'}</button>`:''}${p[2]&&!L.self().c&&(mine||v.host)?`<button type="button" data-level>Harder or easier questions</button>`:''}${own&&v.may?`<button type="button" data-ahead>A head start this week</button>`:''}${mine&&!me||p[2]&&v.p.some(q=>!q[2])&&mine?`<button type="button" data-calls>What ${esc(n)} calls everybody</button>`:''}${(v.host||mine&&!L.self().c)&&!own?`<button type="button" data-out>Take ${esc(n)} out</button>`:''}</form>`),t=d.querySelector('input');
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const x=t.value.trim();if(own)return x&&x!==p[1]?void tell(d,'name',{id,n:x},()=>{callMe(x);if(!QZ.been.who())QZ.name?.set(x)}):d.close();L.call(v,kids,i,x);d.close();if(!ui)home();else repaint()};
  d.addEventListener('click',e=>{const x=e.target.closest('button')?.dataset;if(!x)return;if('rest'in x){if(b)return void tell(d,'rest',{id,...(own?{}:{to:i})});d.close();pauseOf(l,own?'':i)}else if('level'in x){d.close();levelOf(l,i)}else if('ahead'in x){d.close();headStart(l)}else if('calls'in x){d.close();called(l)}else if('out'in x){d.close();takeOut(l,i)}});(own?t:d.querySelector('h2')).focus();
}
// What the children who play here call the grown-ups
function called(l){
  const v=l.v,g=v.p.filter(p=>!p[2]);const names=L.and(L.children().map(k=>k.n)),d=dialog(`<form method="dialog"><h2 tabindex="-1">What ${L.children().length>1?'do':'does'} ${esc(names)} call them?</h2><p>For the pages the children see on this ${THIS()}. Nobody else sees these.</p>${g.map(p=>`<label>${esc(p[1])}<input data-i="${p[0]}" maxlength="24" autocomplete="off" value="${esc(L.seenBy('k',()=>L.name(v,p[0])))}"></label>`).join('')}<div class="a-acts"><button type="submit" class="solid">Save</button><button type="button" data-close>Not now</button></div></form>`,'l-calls');
  d.querySelector('form').onsubmit=e=>{e.preventDefault();for(const i of d.querySelectorAll('[data-i]'))L.call(v,'k',i.dataset.i,i.value.trim());d.close();if(!ui)home();else repaint()};d.querySelector('input').focus();
}
const boys=v=>v.p.filter(p=>p[3]&&p[0]!==v.me).map(p=>L.name(v,p[0]));
// A break, and what it does and doesn't do
function pauseOf(l,i=''){const v=l.v,k=boys(v),n=i&&L.name(v,i),d=dialog(`<h2 tabindex="-1">${n?`A break for ${esc(n)}?`:'Have a break?'}</h2><p>${n?`${esc(n)}’s place and scores`:'Your place and your scores'} stay as they are. The others see that ${n?`${esc(n)} is`:'you’re'} having a break, and nobody waits${n?'':' for you'}.${!n&&k.length?` ${esc(L.and(k))} can go on playing.`:''}</p><p>It ends with the next quiz${n?` ${esc(n)} plays`:' you play'}.</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-yes>${n?'Yes, a break':'Yes, have a break'}</button><button type="button" data-close>Not now</button></div>`);d.querySelector('[data-yes]').onclick=()=>tell(d,'rest',{id:l.id,...(i?{to:i}:{}),on:true});d.querySelector('[data-yes]').focus()}
// A television that isn't everybody's any more
function unlink(id){const d=dialog(`<h2 tabindex="-1">Take it off this ${THIS()}?</h2><p>Nobody can play here as themselves until it is linked again. The scores stay as they are.</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-close>Keep it</button><button type="button" data-yes>Take it off</button></div>`);d.querySelector('[data-yes]').onclick=()=>tell(d,'leave',{id});d.querySelector('.solid').focus()}
// Leaving: who goes, who stays, what the others see, and the way back
function leaving(l){
  const v=l.v,k=boys(v),rest=L.others(v).filter(n=>!k.includes(n)),alone_=!L.others(v).length,own=!L.self().c;
  const d=dialog(own&&!alone_?`<h2 tabindex="-1">Leave?</h2><p>Only you go. ${rest.length?`${esc(L.few(rest,4))} ${rest.length>1?'see':'sees'} that you’ve left, and your scores go from the page.`:''}${k.length?` ${esc(L.and(k))} ${k.length>1?'stay in it, and still play':'stays in it, and still plays'} on this ${THIS()}.`:''}</p><p>If you come back from here, your place and your scores come back too.</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-rest>Have a break instead</button><button type="button" data-yes>Leave</button><button type="button" data-close>Stay</button></div>`:
    `<h2 tabindex="-1">${alone_?'Stop this one?':'Take it off here?'}</h2><p>${alone_?'Nobody else has joined, so the link stops working.':`This ${THIS()} stops showing it. Everybody stays in the quiz, and so do the scores. The link brings it back.`}</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-yes>${alone_?'Stop it':'Take it off'}</button><button type="button" data-close>Keep it</button></div>`),q=x=>d.querySelector(x);
  q('[data-yes]').onclick=()=>tell(d,'leave',{id:l.id});if(q('[data-rest]'))q('[data-rest]').onclick=()=>{d.close();pauseOf(l)};q('.solid').focus();
}
// Taking somebody out is said to both of them, and can be undone
function takeOut(l,i){
  const v=l.v,n=L.name(v,i),p=v.p.find(p=>p[0]===i),d=dialog(`<h2 tabindex="-1">Take ${esc(n)} out?</h2><p>${p[3]?`${esc(n)} stops playing here, and the scores are kept.`:`${esc(n)} will read that you took them out${p[2]?'':', and any children they added go with them'}. The link for several people stops working, and there’s a new one.`}</p><p>You can put ${esc(n)} back under People.</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-close>Keep ${esc(n)}</button><button type="button" data-yes>Take out</button></div>`);
  d.querySelector('[data-yes]').onclick=()=>tell(d,'out',{id:l.id,to:i});d.querySelector('.solid').focus();
}
// Somebody else who plays on this device: one of the people who are in it already, a child, or somebody new. Each has their own quiz and their own scores
function another(l){
  const v=l.v,have=new Set([v.me,...v.p.filter(p=>p[3]).map(p=>p[0])]),in_=v.p.filter(p=>!have.has(p[0])&&!QZ.been.people().some(q=>q.n===p[1]));
  const d=dialog(`<form method="dialog"><h2 tabindex="-1">Who else plays here?</h2><p>Each person has their own quiz and scores on this ${THIS()}, and starts with one press.</p>${in_.length?`<div class="l-says">${in_.map(p=>`<button type="button" data-is="${p[0]}">${esc(L.name(v,p[0]))}</button>`).join('')}</div>`:''}<label>${in_.length?'Or somebody':'Somebody'} new<input maxlength="24" autocomplete="off" enterkeyhint="done"></label><p role="status"></p><div class="a-acts"><button type="submit" class="solid">Add them</button>${L.self().c?'':'<button type="button" data-child>Add a child</button>'}<button type="button" data-close>Close</button></div></form>`),s=d.querySelector('[role=status]'),i=d.querySelector('input');
  const add=async(n,same)=>{if(d._busy)return;d._busy=1;s.textContent='One moment…';const was=QZ.been.who(),by=L.key(),id=QZ.been.add(n),x=await L.ask('join',{id:l.id,j:l.j,n,by,...(same?{same:true}:{})});d._busy=0;if(x.no){QZ.been.drop(id);QZ.been.be(was);s.textContent=x.no==='taken'?`${n} is in it already. Choose the name above, or add a letter.`:why(x);return}callMe(n);const m=get('me',{});if(same)m.part=1;put('me',m);d.close();if(ui)go('');else home()};
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(!n){s.textContent='A name for them.';return i.focus()}add(n)};
  d.addEventListener('click',e=>{const x=e.target.closest('button')?.dataset;if(!x)return;if(x.is)add(v.p.find(p=>p[0]===x.is)[1],true);else if('child'in x){d.close();addChild(l.id)}});(d.querySelector('[data-is]')||i).focus();
}
// A head start: what it is, how much, and who sees it
function headStart(l){const v=l.v,n=L.by(v.may).replace(/^a /,'one '),d=dialog(`<h2 tabindex="-1">A head start this week</h2><p>You had less than the winner last week. A head start of ${esc(n)} for each day you play makes up for it, until Sunday, and never takes a day over ten.</p><p>Everybody sees that you have it.</p><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-yes>Take it</button><button type="button" data-close>No, thanks</button></div>`);d.querySelector('[data-yes]').onclick=()=>tell(d,'ahead',{id:l.id});d.querySelector('[data-yes]').focus()}
// Words for somebody who has gone quiet, sent by whoever presses it with whatever the device has
function nudge(l,i){
  const v=l.v,n=v.p.find(p=>p[0]===i)?.[1]||'',me=v.p.find(p=>p[0]===v.me)?.[1],[s,best]=v.sum||[0,0],open=(v.week.find(r=>r.i===i)?.d||[]).slice(0,L.place(dayId())).map((x,k)=>x===null?L.weekday(L.add(L.monday(dayId()),k)):'').filter(Boolean),text=`${n}, today’s quiz is waiting for you.${open.length?` ${open.length>2?`${cap(some(open.length))} other days`:L.and(open)} ${open.length>1?'are':'is'} still open as well, until Sunday.`:''} We have ${num(s/2)} points between us this week${best>s?`, and ${num(best/2)} to beat`:best?', our best yet':''}. ${me}`,link=L.site(),share=navigator.share&&matchMedia('(pointer:coarse)').matches;
  if(TV_)return show_(link,`Scan this and send it to ${n}`);const d=dialog(`<h2 tabindex="-1">Nudge ${esc(L.name(v,i))}</h2><p>It goes from you, by whatever you send messages with.</p><textarea rows="6" aria-label="The message">${esc(text)}</textarea><p role="status"></p><div class="a-acts"><button type="button" class="solid" data-yes>${share?'Send it':'Copy the message'}</button><button type="button" data-close>Not now</button></div>`),t=d.querySelector('[role=status]');
  d.querySelector('[data-yes]').onclick=async()=>{await send(d.querySelector('textarea').value,link,x=>{t.textContent=x;L.nudged(i);BOX.querySelector('.l-nudge')?.remove()},n)};d.querySelector('[data-yes]').focus();
}
// Which questions a child has: one of four steps, the last of them for 8 to 12. The service moves them up and down with how the child does, unless somebody has chosen
const STEPS=['','About 5','About 6','About 7','8 to 12'],steps=s=>s?s===4?{c:2}:{c:1,y:s}:{},stepOf=p=>p[4]||(p[2]===2?4:2);
const agesBox=()=>`<fieldset class="l-ages"><legend>Which questions to begin with?</legend>${STEPS.slice(1).map((t,i)=>`<button type="button" data-c="${i+1}" aria-pressed="false">${t}</button>`).join('')}<p class="l-small">They get harder or easier by themselves, as the days go.</p></fieldset>`,agesOf=(box,f)=>{const l=[...box.querySelectorAll('[data-c]')];for(const b of l)b.onclick=()=>{for(const x of l)x.setAttribute('aria-pressed',x===b);f?.()};return()=>+l.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.c||0};
// Another step for a child, by somebody grown up, or none, and they move by themselves again
function levelOf(l,i){
  const v=l.v,p=v.p.find(p=>p[0]===i),n=L.name(v,i),at=stepOf(p),set=v.yl?.includes(i),d=dialog(`<h2 tabindex="-1">${esc(n)}’s questions</h2><p>${set?`You’ve chosen these. They stay as they are until you change them.`:'They get harder after good days and easier after hard ones. Choose, and they stay as you say.'}</p><div class="l-says">${STEPS.slice(1).map((t,k)=>`<button type="button" data-y="${k+1}" aria-pressed="${k+1===at}">${t}${k+1===at?' <small>now</small>':''}</button>`).join('')}</div>${set?'<button type="button" data-y="0">Let them move by themselves</button>':''}<p role="status"></p><button type="button" data-close>Close</button>`);
  d.addEventListener('click',e=>{const y=e.target.closest('[data-y]')?.dataset.y;if(y!==undefined)tell(d,'level',{id:l.id,to:i,...(+y?{y:+y}:{})})});(d.querySelector('[aria-pressed=true]')||d.querySelector('button')).focus();
}
// A child who plays on this device: a name of one word, and which five questions
function addChild(id){
  const d=dialog(`<form method="dialog"><h2>Add a child</h2><p>Five questions of their own each day, played here. The score goes beside yours, and only the people you play with see it.</p><label>First name or nickname<input maxlength="16" autocomplete="off" enterkeyhint="done"></label>${agesBox()}<p role="status"></p><div class="a-acts"><button type="submit" class="solid">Add</button><button type="button" data-close>Not now</button></div></form>`),i=d.querySelector('input'),s=d.querySelector('[role=status]'),age=agesOf(d,()=>{s.textContent=''});i.focus();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const n=i.value.trim().split(/\s+/)[0],c=age();if(!n){s.textContent='A first name or a nickname.';return i.focus()}if(!c){s.textContent='Which questions suit them?';return d.querySelector('[data-c]').focus()}
    s.textContent='One moment…';const o=await L.ask('child',{id,n,...steps(c)});if(o.no){s.textContent=o.no==='full'?'There’s no room for another.':why(o);return}d.close();if(!ui)home();else repaint();const l=L.list().find(l=>l.id===id);if(L.children().length===1&&l.v.p.some(p=>!p[2]&&p[0]!==l.v.me)&&!TV_)called(l)};
}
// Something to say about somebody's result, or an answer to what they said, from a short list
function speak(b){
  const {l:op,id,to,day}=b.dataset,v=L.list().find(l=>l.id===id)?.v,x=v&&L.dayIn(v,day);if(!x?.[v.me])return;const back=op==='back',n=L.name(v,to),was=back&&x[v.me].r?.[to],ks=back?L.answers:L.choices(x[v.me].s,x[to]?.s,L.kid(v,to));
  const d=dialog(`<h2 tabindex="-1">${back?was===1?`${esc(n)} clapped`:`${esc(n)} said ${esc(L.quote(was))}`:`${esc(n)} got ${num(x[to].s/2)}`}</h2><div class="l-says">${ks.map(k=>`<button type="button" data-k="${k}">${esc(L.SAY[k])}</button>`).join('')}</div><p role="status"></p><button type="button" data-close>Say nothing</button>`,'l-talk'),s=d.querySelector('[role=status]');
  d.addEventListener('click',async e=>{
    const k=+e.target.closest('[data-k]')?.dataset.k;if(!k||d._busy)return;d._busy=1;QZ.fx?.('pop');s.textContent='One moment…';const o=await L.ask('react',{id,to,k,of:day,...(back?{back:true}:{})});d._busy=0;if(o.no){s.textContent=why(o);return}
    d.close();repaint();if(!BOX.contains(document.activeElement)||document.activeElement===document.body)(BOX.querySelector(`[data-l=say][data-id="${id}"],[data-l=back][data-id="${id}"]`)||BOX.querySelector(`[data-l=people][data-id="${id}"]`)||BOX.querySelector('.s-acts .solid'))?.focus({preventScroll:!TV_});
  });d.querySelector('[data-k]').focus();
}

// ---- How last week ended, on a page of its own: what everybody made together, one thing for each of them, and whoever won. One after another, and whoever won last
function ceremony(l){
  stop();const v=l.v,w=v.last,kids=!!L.self().c,all=L.shine(v),won=all.filter(x=>x.k==='won'),rest=all.filter(x=>x.k!=='won'),me=i=>i===v.me&&!L.shared(),who=x=>me(x.i)?'You':x.n,from=L.add(L.monday(v.day),-7),date=d=>dateOf(d).toLocaleDateString('en-GB',{day:'numeric',month:'long'}),best=w.top&&w.sum>w.top?'That’s your best week yet.':w.top?`Your best week is ${num(w.top/2)}.`:'',wait=i=>`style="--d:${i*450+500}ms"`,names_=L.and(won.map(who));
  shell(`<div class="a-body a-week"><p class="a-top">Last week<br>${date(from)} to ${date(L.add(from,6))}</p><h1 tabindex="-1"><b>${num(w.sum/2)}</b> points between you</h1>${best?`<p class="a-best">${best}</p>`:''}
<ol>${rest.map((x,i)=>`<li ${wait(i)}><b>${esc(who(x))}</b><div><strong>${esc(x.t)}</strong><span>${esc(x.s)}</span></div></li>`).join('')}</ol>
${won.length?`<div class="a-won" ${wait(rest.length+.6)}><svg viewBox="0 0 64 56" aria-hidden="true"><path d="M8 46h48v8H8zM8 42L3 12l15 12L32 4l14 20 15-12-5 30z"/><circle cx="3" cy="11" r="3"/><circle cx="32" cy="4" r="3.5"/><circle cx="61" cy="11" r="3"/></svg><p><b>${esc(names_)}</b><span>won the week, with ${num(w.s/2)}${w.up?' and a head start':''}</span></p></div>`:''}
<div class="a-acts" ${wait(rest.length+1.6)}><button type="button" class="solid" data-on>${kids?'Play today’s five':QZ.been().today.got===undefined?'Play today’s quiz':'Done'}</button><button type="button" data-tell>Tell the others</button></div>${v.may?`<section class="a-start" ${wait(rest.length+2)}><p><b>A head start?</b> ${esc(names_)} ${won.length>1||names_==='You'?'were':'was'} ${esc(L.by(v.may))} a day ahead of you. Take that many for each day you play this week. Everybody sees that you have them.</p><button type="button" data-ahead>Take a head start</button></section>`:''}<p class="s-did" role="status"></p></div>`,'late');
  L.endSeen(v);const did=t=>{const e=BOX.querySelector('.s-did');if(e)e.textContent=t},calm_=matchMedia('(prefers-reduced-motion:reduce)').matches;QZ.fx?.('drum');setTimeout(()=>{const e=BOX.querySelector('.a-won');if(!e)return;QZ.fx?.('tada');if(!calm_&&QZ.fly)e.insertAdjacentHTML('beforeend',`<div class="s-burst">${QZ.fly('late',16)}</div>`)},calm_?0:(rest.length+.6)*450+500);
  BOX.querySelector('[data-on]').onclick=()=>go(L.shared()||kids||QZ.been().today.got!==undefined?'':'play=today');
  BOX.querySelector('[data-tell]').onclick=()=>send(`Last week’s quizzes: ${num(w.sum/2)} points between ${v.p.length===2?'the two':`all ${some(v.p.length)}`} of us.${w.top&&w.sum>w.top?' Our best week yet.':''} See who won, and what everybody did best.`,L.site(),did,'the others');
  const a=BOX.querySelector('[data-ahead]');if(a)a.onclick=async()=>{a.disabled=true;const o=await L.ask('ahead',{id:l.id});if(o.no){a.disabled=false;return did(why(o))}BOX.querySelector('.a-start').innerHTML=`<p>You have a head start of ${esc(L.by(v.may))} a day until Sunday. Good luck.</p>`};
  BOX.querySelector(TV_?'[data-on]':'h1').focus({preventScroll:true});
}

// ---- A reminder in the person's own calendar, on the days they choose. It is offered once, on a day when today's quiz has been finished, and is among the buttons under People after that
const offer=g=>{const me=get('me',{days:{}}),d=dayId();if(TV_||me.cal&&me.cal!==d||!L.list().some(l=>L.others(l.v).length)&&Object.keys(me.days||{}).length<2)return'';if(!me.cal){me.cal=d;put('me',me)}return`<section class="l-all l-remind"><div><h2>Same time tomorrow?</h2><p>Put a reminder in your own calendar, on the days that suit you. Nothing is sent to you.</p></div><div class="a-acts"><button type="button" class="solid" data-l="remind">Add a reminder</button><button type="button" data-l="noremind">No, thanks</button></div></section>`};
const noMore=()=>{const me=get('me',{days:{},best:{},games:0});me.cal='done';put('me',me);BOX.querySelector('.l-remind')?.remove()};
// The same time on each of the chosen days, in the calendar's own time zone, starting with the next one
function reminder(){
  const now=new Date(),at=two(now.getHours())+':'+two(Math.floor(now.getMinutes()/5)*5),DAY_=['MO','TU','WE','TH','FR','SA','SU'],d=dialog(`<form method="dialog"><h2>A reminder</h2><p>It goes in your own calendar, and you can take it out there whenever you like.</p><fieldset class="l-ages a-days"><legend>Which days?</legend>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((t,k)=>`<button type="button" data-day="${k}" aria-pressed="true">${t}</button>`).join('')}</fieldset><label>What time?<input type="time" value="${at}" required></label><div class="a-acts"><button type="button" class="solid" data-ics>Add to my calendar</button><a class="a-btn" data-google target="_blank" rel="noopener noreferrer" href="#">Google Calendar</a></div><p role="status"></p><button type="button" data-close>Close</button></form>`),i=d.querySelector('input'),s=d.querySelector('[role=status]');
  const on=()=>[...d.querySelectorAll('[data-day][aria-pressed=true]')].map(b=>+b.dataset.day),rule=()=>on().length===7?'RRULE:FREQ=DAILY':`RRULE:FREQ=WEEKLY;BYDAY=${on().map(k=>DAY_[k]).join(',')}`,none=()=>on().length?false:(s.textContent='Choose a day or two first.',true);
  for(const b of d.querySelectorAll('[data-day]'))b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');s.textContent=''};
  // The first of the chosen days at that time
  const day=()=>{const [h,m]=(i.value||at).split(':').map(Number),t=new Date();t.setHours(h,m,0,0);while(t<=new Date()||!on().includes((t.getDay()+6)%7))t.setDate(t.getDate()+1);return t},stamp=t=>`${t.getFullYear()}${two(t.getMonth()+1)}${two(t.getDate())}T${two(t.getHours())}${two(t.getMinutes())}00`,home_=HOME_;
  d.querySelector('[data-google]').onclick=e=>{if(none())return e.preventDefault();const t=day(),z=new Date(+t+6e5);e.currentTarget.href=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Today’s quiz')}&dates=${stamp(t)}/${stamp(z)}&recur=${encodeURIComponent(rule())}&details=${encodeURIComponent(home_)}`;noMore()};
  d.querySelector('[data-ics]').onclick=()=>{
    if(none())return;const t=day(),utc=new Date().toISOString().replace(/[-:]|\.\d+/g,''),l=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Quizzes//Reminder//EN','BEGIN:VEVENT',`UID:quiz-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`,`DTSTAMP:${utc}`,`DTSTART:${stamp(t)}`,'DURATION:PT10M',rule(),'SUMMARY:Today’s quiz',`DESCRIPTION:${home_}`,`URL:${home_}`,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Today’s quiz','END:VALARM','END:VEVENT','END:VCALENDAR'];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([l.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));a.download='quiz-reminder.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);s.textContent='Open the file that has just come down, and your calendar will ask to add it.';noMore();
  };
}
BOX.addEventListener('click',e=>{const b=e.target.closest('[data-l]'),x=b?.dataset;if(!b||b.disabled)return;const l=L.list().find(l=>l.id===x.id);if(x.l==='say'||x.l==='back')speak(b);else if(x.l==='people')peopleOf(x.id);else if(x.l==='send'&&l)invite(l);else if(x.l==='unlink')unlink(x.id);else if(x.l==='start')begin();else if(x.l==='nudge'&&l)nudge(l,x.to);else if(x.l==='remind')reminder();else if(x.l==='noremind')noMore()});
// The links in a league's box go where they say without the page being opened again
BOX.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();go(a.dataset.go)}});
// Somebody has opened a league's link. With an invitation of their own they are let straight in, and see who asked them. With the link for several people they see no names, say who they are, and one of the people in it says yes
async function guest(id,j,v=''){
  stop();const wear=lookOfDay(dayId()),msg=(h,p,b)=>shell(`<div class="a-msg"><h1 tabindex="-1">${h}</h1><p>${p}</p>${b}</div>`,wear),done=get('me',{})?.days?.[dayId()]!==undefined,here=location.hash;shell('<div class="a-msg"><p role="status">Opening…</p></div>',wear);const o=await L.ask('look',{id,j,...(v?{v}:{})});if(location.hash!==here)return;
  if(o.in||L.list().some(l=>l.id===id&&l.j===j))return go(done?'play=today':'',true);if(L.asked().some(l=>l.id===id))return go('',true);
  // Whoever left comes back as they were
  if(o.was&&!o.no){msg(`Welcome back, ${esc(o.was)}`,'Your place and your scores are where you left them.','<button type="button" class="solid">Play with them again</button><p role="status"></p>');const b=BOX.querySelector('.solid');b.onclick=async()=>{b.disabled=true;const x=await L.ask('join',{id,j,n:o.was,same:true});b.disabled=false;if(x.no)return void(BOX.querySelector('[role=status]').textContent=why(x));go('',true)};return b.focus()}
  if(o.no){const net=o.no==='net';msg(o.no==='gone'?'That link has stopped working':net?'That didn’t get through':'That can’t be opened just now',`${o.no==='gone'?'Ask whoever sent it for a new one.':net?'Check your connection and try again.':'Try the link again later.'} ${done?'':'Today’s quiz is here all the same.'}`,`<button type="button" class="solid" ${net?'data-again':`data-go="${done?'':'play=today'}"`}>${net?'Try again':done?'See what there is':'Play today’s quiz'}</button>${net&&!done?'<div class="a-two"><button type="button" data-go="play=today">Play today’s quiz</button></div>':''}`);const b=BOX.querySelector('[data-again]');if(b)b.onclick=()=>guest(id,j,v);BOX.querySelector('.solid').focus();return}
  if(o.full){msg('It’s full','That one has as many people as it can hold. You can start one of your own once you’ve played.','<button type="button" class="solid" data-go="play=today">Play today’s quiz</button>');return}
  const go_=done?o.n?'See how you compare':'Ask to join':'Play today’s quiz';
  shell(`<form class="a-msg l-join"><p class="a-top">Ten questions a day</p><h1 tabindex="-1">${o.n?`${esc(o.by||'Somebody')} has asked you to play`:'You’ve been asked to play'}</h1><p>${o.n?'You both get the same ten questions every day, whenever it suits you. Once you’ve played, you see how each other did.':'Everybody in it gets the same ten questions every day, whenever it suits them. Say who you are and start. One of them lets you in, and then you see how each other did.'}</p><label>Your name<input maxlength="24" autocomplete="given-name" enterkeyhint="go" value="${esc(get('me',{}).name||o.n||'')}"></label><div class="l-kid" hidden>${agesBox()}</div><p role="status"></p><button type="submit" class="solid">${go_}</button><div class="a-two" hidden></div><button type="button" class="a-link" data-child>This is for a child</button><p class="l-small">${o.n?'Only the people who play in it see your name, your scores and what you answered.':'Your name goes to the people who play in it, so that they know who is asking. Nobody else sees it.'}</p>${PRIV}</form>`,wear);
  const f=BOX.querySelector('form'),i=f.querySelector('input'),s=f.querySelector('[role=status]'),b=f.querySelector('.solid'),two=f.querySelector('.a-two'),kid=f.querySelector('.l-kid'),age=agesOf(kid,()=>{s.textContent=''}),mine=i.value;
  f.querySelector('[data-child]').onclick=e=>{const on=kid.hidden;kid.hidden=!on;e.currentTarget.textContent=on?'This is for a grown-up':'This is for a child';f.querySelector('label').firstChild.textContent=on?'First name or nickname':'Your name';b.textContent=on?o.n?'Play':'Ask to join':go_;if(on&&i.value===mine&&!o.n)i.value='';i.focus()};
  const join=async same=>{
    const child=!kid.hidden,c=child?age():0,n=child?i.value.trim().split(/\s+/)[0]:i.value.trim();if(!n){s.textContent='They’ll want to know who you are.';return i.focus()}if(child&&!c){s.textContent='Which questions suit you?';return kid.querySelector('button').focus()}b.disabled=true;s.textContent='';const x=await L.enter('join',{id,j,n,...(v?{v}:{}),...steps(c),...(same?{same:true}:{})});b.disabled=false;
    if(x.no==='taken'){s.textContent=x.was?`${n} left ${when(x.was)}. Is that you? Your scores are still here.`:`${n} is in it already. Is that you, on another device?`;two.innerHTML='<button type="button" data-me>Yes, that’s me</button><button type="button" data-not>No, I’m somebody else</button>';two.hidden=false;b.hidden=true;two.querySelector('[data-me]').onclick=()=>join(true);two.querySelector('[data-not]').onclick=()=>{two.hidden=true;b.hidden=false;s.textContent='Add a letter or a second name, so they can tell you apart.';i.focus()};return two.firstChild.focus()}
    if(x.no)return void(s.textContent=x.no==='full'?'Too many people are waiting for a yes already. Ask whoever sent you the link to look.':why(x));callMe(n);if(x.waits)return go(done||child||x.waits===2?'':'play=today',true);
    if(same){const m=get('me',{});m.part=1;put('me',m)}go(L.self().c?L.children().length>1?'':`play=kid-${L.children()[0].id}`:'play=today',true);
  };
  f.onsubmit=e=>{e.preventDefault();join()};if(TV_||!i.value)i.focus();else b.focus();
}
// ---- A television that everybody plays on. It shows five letters, and somebody who plays every day says yes to them on a phone, once
// How long after one another it looks whether that has been said, in seconds: most often at first, and no longer than the letters last
const APART=[6,6,8,10,10,15,15,20,30,30,60,60,60,120,120,180];
async function linkUp(code){
  stop();const wear=lookOfDay(dayId()),o=await L.ask('pair',code?{code}:{});if(location.hash!=='#link')return;if(o.leagues&&L.screens().length)return go('',true);
  if(o.no){shell(`<div class="a-msg"><h1 tabindex="-1">Not just now</h1><p>${esc(o.no==='full'?'Too many televisions are being linked at the moment. Try again in a few minutes.':why(o))}</p><button type="button" class="solid">Try again</button><div class="a-two"><button type="button" data-go="">Back</button></div></div>`,wear);const b=BOX.querySelector('.solid');b.onclick=()=>linkUp();return b.focus()}
  shell(`<div class="a-msg a-pair"><h1 tabindex="-1">Link this ${THIS()}</h1><p>Use a phone that plays the daily quiz already. Point its camera at this. Or open griffquiz.com/new on the phone, press Link a television and type the letters.</p><div class="a-show"><div class="a-qr">${QZ.qr(`${ADDRESS}#tv=${o.code}`)||''}</div><p class="a-code" aria-label="${[...o.code].join(' ')}">${[...o.code].map(c=>`<b>${c}</b>`).join('')}</p></div><p role="status">Everybody you play with can then play on it, as themselves, and it counts.</p><div class="a-acts"><button type="button" class="solid" data-done>It’s done</button><button type="button" data-go="">Not now</button></div></div>`,wear);
  const s=BOX.querySelector('[role=status]'),b=BOX.querySelector('[data-done]'),here=()=>s.isConnected;let n=0;
  const look=async press=>{if(!here())return;const x=await L.ask('pair',{code:o.code});if(!here())return;if(x.leagues&&L.screens().length)return go('',true);if(x.code&&x.code!==o.code)return linkUp(x.code);if(press)s.textContent=x.no?why(x):'Not yet. Say yes on the phone first.'};
  const next=()=>{if(here()&&n<APART.length)setTimeout(async()=>{await look();next()},APART[n++]*1000)};next();b.onclick=()=>look(true);b.focus();
}
// The phone's side of it: yes to the letters a television shows. Without a league here, how somebody who opens the page another way does it there
function sayYes(code){
  stop();const child=L.self().c,ls=child?[]:L.list(),wear=lookOfDay(dayId()),letters=code?`<p class="a-code" aria-label="${[...code].join(' ')}">${[...code].map(c=>`<b>${c}</b>`).join('')}</p>`:'';if(child)return shell(`<div class="a-msg"><h1 tabindex="-1">One for a grown-up</h1><p>A television is linked on the phone of a grown-up who plays.</p><button type="button" class="solid" data-go="">All right</button></div>`,wear);
  if(!ls.length)return shell(`<div class="a-msg a-pair"><h1 tabindex="-1">Which phone do you play on?</h1><p>If it’s this one, open the quiz the way you usually do, from the home screen or at another address. Press Link a television, and type ${code?'these letters':'the letters the television shows'}.</p>${letters}<p>If you don’t play with anybody yet, start here, and link the television afterwards.</p><button type="button" class="solid" data-l="start">Invite someone</button><div class="a-two"><button type="button" data-go="">Not now</button></div></div>`,wear);
  shell(`<div class="a-msg a-pair"><h1 tabindex="-1">Link the television?</h1>${letters}<p>These should be the letters it shows. ${ls.length>1?'':L.others(ls[0].v).length?`${esc(L.title(ls[0].v))} can then play on it, each as themselves. `:'You can then play on it as yourself, and so can whoever you invite. '}Whoever is in the room sees the names and the scores.</p><p role="status"></p>${ls.map((l,i)=>`<button type="button" class="${i?'':'solid'}" data-yes="${l.id}">${ls.length>1?esc(L.title(l.v,3)):'Yes, link it'}</button>`).join('')}<div class="a-two"><button type="button" data-go="">No</button></div></div>`,wear);
  for(const b of BOX.querySelectorAll('[data-yes]'))b.onclick=async()=>{const s=BOX.querySelector('[role=status]');s.textContent='One moment…';const o=await L.ask('link',{id:b.dataset.yes,code});if(o.no)return void(s.textContent=o.no==='code'?'Those letters have run out. The television shows new ones if you go back and link it again.':why(o));shell('<div class="a-msg"><h1 tabindex="-1">It’s linked</h1><p>The television asks who’s playing in a moment. If it doesn’t, press It’s done there.</p><button type="button" class="solid" data-go="">Done</button></div>',wear);BOX.querySelector('.solid').focus()};BOX.querySelector('[data-yes]').focus();
}
// The same with the letters typed
function typeTv(l){
  const d=dialog(`<form method="dialog"><h2>Link a television</h2><p>On the television, press Link it to your phone. It shows five letters.</p><label>The letters<input class="l-five" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done"></label><p role="status"></p><div class="a-acts"><button type="submit" class="solid">Link it</button><button type="button" data-close>Not now</button></div><p><a class="a-link" href="television.html">The quiz isn’t on our television yet</a></p></form>`),i=d.querySelector('input'),s=d.querySelector('[role=status]');i.focus();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const code=i.value.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==5){s.textContent='Five letters, as the television shows them.';return i.focus()}s.textContent='One moment…';const o=await L.ask('link',{id:l.id,code});if(o.no){s.textContent=o.no==='code'?'No television is showing those letters. Check them, or link it again there for new ones.':why(o);return i.focus()}d.innerHTML='<h2 tabindex="-1">It’s linked</h2><p>The television asks who’s playing in a moment. If it doesn’t, press It’s done there.</p><button type="button" class="solid" data-close>Done</button>';d.querySelector('.solid').focus();repaint()};
}
// Somebody chosen on a linked television for the first time: they play there as themselves from now on. Something that was played there today before it was linked may be theirs
async function onScreen(i){
  const l=L.screens().find(l=>l.v.p.some(p=>p[0]===i)),p=l?.v.p.find(p=>p[0]===i);if(!p)return go('',true);const by=L.key(),had=QZ.been.of('','results',{})[dayId()],id=QZ.been.add(p[1],1),o=await L.ask('join',{id:l.id,j:l.j,n:p[1],same:true,by});
  if(o.no){QZ.been.drop(id);go('',true);return void dialog(`<h2 tabindex="-1">Not just now</h2><p>${esc(why(o))}</p><button type="button" class="solid" data-close>Close</button>`)}callMe(p[1]);const m=get('me',{});m.part=1;put('me',m);const next=()=>go(L.self().c?`play=kid-${L.children()[0].id}`:'play=today',true);
  if(p[2]||!had||had.m?.length!==10||L.counted(dayId()))return next();
  shell(`<div class="a-msg"><h1 tabindex="-1">Was that you?</h1><p>Somebody got ${num(half2([...had.m].map(Number))/2)} out of 10 on today’s quiz here, before the television was linked.</p><button type="button" class="solid" data-was>Yes, count it as ${esc(p[1])}’s</button><div class="a-two"><button type="button" data-not>No, it wasn’t me</button></div></div>`,lookOfDay(dayId()));
  BOX.querySelector('[data-was]').onclick=()=>{const w=QZ.been.who(),key='now-day-'+dayId(),game=QZ.been.of('',key,null),was=QZ.been.of('','played',{});QZ.been.be('');const me=get('me',{});if(me.days)delete me.days[dayId()];put('me',me);const r=get('results',{});delete r[dayId()];put('results',r);put(key,null);QZ.been.be(w);if(game)put(key,game);put('played',{...was,...get('played',{})});const mine=get('me',{});(mine.days||={})[dayId()]=half2([...had.m].map(Number))/2;put('me',mine);const {sent,had:_,...rest}=had;L.played(rest).then(next)};
  BOX.querySelector('[data-not]').onclick=next;BOX.querySelector('.solid').focus();
}
// What the first page has of them: somebody waiting for a yes, each one, a screen that everybody plays on, or the way to begin
const leaguesHere=()=>{
  if(!L.on())return'';const l=L.byPlay(),wall=l.length?[]:L.screens(),top=L.waitsHere()+L.goneHere();if(l.length||wall.length)return top+l.map((x,i)=>L.draw(x,{at:'first',short:i>0})).join('')+wall.map(x=>L.drawScreen(x)).join('');if(L.asked().length)return top;
  return top+(TV_?'<section class="l-fam l-new"><div><h2>Do you play with others every day?</h2><p>Link this television once, and everybody plays on it as themselves. Until then a score here stays here, and doesn’t count for them.</p></div><button type="button" data-go="link">Link it to your phone</button></section>':'<section class="l-fam l-new"><div><h2>Play with someone every day</h2><p>Send a link to anyone you like, wherever they are. The same ten questions, and you see how each other did.</p></div><button type="button" data-l="start">Invite someone</button></section>');
};

// ---- Starting, and the addresses: nothing for the first page, play=today, day=…, b=… a challenge, play=game the one being played, play=b-… a challenge that is kept, l=… a league's link, play=kid-… a child's five, play=hard five harder ones, play=together a new league, link a television that is to be everybody's, tv=… a yes to its letters, new=… somebody on it for the first time
const opts=()=>({n:10,level:'mix',secs:0,...get('opts',{})});
function start(o){
  stop();const n=o.n||10,s=SUBJECTS.find(s=>s.id===o.what),key='free',g={key,what:s?s.id:'free',secs:o.secs||0,level:o.level,look:s?.look||ANY[Math.random()*ANY.length|0],c:s?.c??(Math.random()*10|0),at:Date.now(),ids:choose(s?.only||s?.packs,n,o.level)};
  put('now-'+key,{g,s:null,at:Date.now()});go('play=game');
}
// The questions that got away, the oldest first, in no order
function hunt(){const l=atLarge().slice(0,10);if(!l.length)return go('');stop();put('now-free',{g:{key:'free',what:'missed',secs:0,look:'garden',c:2,at:Date.now(),ids:T.shuffled(l,String(Date.now()))},s:null,at:Date.now()});go('play=game')}
function play(g){game=g;stop();BOX.className='';ui=QZ.solo(BOX,source(g))}
const stop=()=>{ui?.stop();ui=null;open_?.close()};
function go(h,replace){const u=location.pathname+location.search+(h?'#'+h:'');history[replace?'replaceState':'pushState'](null,'',u);route()}
async function route(){
  if(ALL&&dawn())return;
  const h=location.hash.slice(1);
  L.door();drawn=null;try{await load()}catch{stop();BOX.innerHTML='<main class="a-home"><div class="a-msg"><h1>The questions didn’t load</h1><p>Check your connection and try again.</p><button type="button" class="solid">Try again</button></div></main>';BOX.querySelector('button').onclick=route;BOX.querySelector('button').focus();return}
  if(h!==location.hash.slice(1))return;stop();let m;sweep();
  // On a television that everybody plays on, whoever plays says who they are first
  if(!QZ.been.who()&&L.screens().length&&!L.list().length&&/^(play=(today|hard)|day=)/.test(h)){history.replaceState(null,'',location.pathname+location.search);return home()}
  if(h==='play=today'||(m=/^day=(\d{4}-\d\d-\d\d)$/.exec(h))){
    let d=m?m[1]:dayId();if(!(dayNo(d)<=dayNo(dayId())+1))d=dayId();const key='day-'+d;let k=get('now-'+key,null);const g=k?.g||{key,what:'day',day:d,look:lookOfDay(d),c:((dayNo(d)*3)%10+10)%10,ids:today(d),secs:0},had=get('played',{})[matchOf(g.ids)],mine=!k&&had,c=L.counted(d);
    // It was played on another device, or there first: that is the one that counts
    if(c&&(!k?.counted&&!mine||had?.m.join('')!==c.m))return c.q===matchOf(g.ids)?outcome({...g,a:c.a||Array(10).fill(''),note:k?.counted||mine?`You got ${num(points(had?.m||[]))} here, but the first go counts, and that was on another device.`:'You played this one on another device.'},[...c.m].map(Number),[],(c.a||[]).map((t,i)=>BY.has(g.ids[i])?wordOf(t,BY.get(g.ids[i]).q).replace(/[“”]/g,''):'')):elsewhere(d,c);
    if(mine)return outcome(g,mine.m,[],mine.said);k=fromElsewhere(k,g);return play(k?.g||g);
  }
  if(m=/^play=kids(8?)$/.exec(h))if(L.on()&&L.children().length)return whose(m[1]);
  if(m=/^play=(?:kids|fun)(8?)$/.exec(h)){const age=m[1]?2:1,d=dayId(),key=`kids${m[1]}-${d}`,k=get('now-'+key,null),season=lookOfDay(d);return play(k?.g||{key,what:'kids'+m[1],small:age,day:d,look:['christmas','halloween'].includes(season)?season:['fair','space','summer','garden'][(dayNo(d)%4+4)%4],c:((dayNo(d)*7)%10+10)%10,ids:smallHere(d,age===2?4:get('me',{}).step?.y||2),secs:0})}
  if(m=/^play=kid-(\w+)$/.exec(h)){const kid=L.children().find(k=>k.id===m[1]),d=dayId();if(!kid)return go('',true);const key=`kid-${kid.id}-${d}`,k=get('now-'+key,null),season=lookOfDay(d);return play(k?.g||{key,what:kid.c===2?'kids8':'kids',small:kid.c,step:kid.y,kid:{id:kid.id,n:kid.n},day:d,look:['christmas','halloween'].includes(season)?season:['fair','space','summer','garden'][(dayNo(d)%4+4)%4],c:((dayNo(d)*7)%10+10)%10,ids:smallHere(d,kid.y),secs:0})}
  // Somebody else who plays on this device; and coming back to a league, or reading that somebody was taken out of it
  if(m=/^as=(\w*)(?:&kid=(\w+))?$/.exec(h)){QZ.been.be(m[1]);const c=L.self().c&&L.children()[0]?.id;return go(m[2]||c?`play=kid-${m[2]||c}`:'play=today',true)}
  if(m=/^(back|bye)=(\w+)$/.exec(h)){const id=m[2];if(m[1]==='bye')L.bye(id);history.replaceState(null,'',location.pathname+location.search);home();if(m[1]==='back'){const o=await L.ask('back',{id});if(o.no)dialog(`<h2 tabindex="-1">Not just now</h2><p>${esc(o.no==='gone'?'That one isn’t there any more.':why(o))}</p><button type="button" class="solid" data-close>Close</button>`);else if(!ui)home()}return}
  if(h==='play=week'){const l=[...L.byPlay(),...L.screens()].find(x=>x.v.last&&!x.v.last.open);if(l)return ceremony(l)}
  if(h==='play=together'){history.replaceState(null,'',location.pathname+location.search);home();return begin()}
  if(m=/^b=([\w-]+)$/.exec(h)){const g=unpack(m[1]);return g&&g.ids.some(i=>BY.has(i))?arrived(g):lost()}
  if(m=/^l=([a-z0-9]{8})([a-z0-9]{6})([a-z0-9]{6})?$/.exec(h))return guest(m[1],m[2],m[3]);
  if(h==='link')return linkUp();if(h==='tv'){const l=L.self().c?null:L.byPlay()[0]||L.list()[0];if(!l)return sayYes('');history.replaceState(null,'',location.pathname+location.search);home();return typeTv(l)}if(m=/^tv=([A-Za-z]{5})$/.exec(h))return sayYes(m[1].toUpperCase());if(m=/^new=(\w+)$/.exec(h))return onScreen(m[1]);
  if(h==='play=hard'){const d=dayId(),key='hard-'+d;if((L.counted(d)?L.counted(d).s/2:get('me',{}).days?.[d]||0)<9||L.self().c)return go('',true);const k=get('now-'+key,null);return play(k?.g||{key,what:'harder',day:d,look:'late',c:((dayNo(d)*7)%10+10)%10,ids:harder(d),secs:0})}
  if(h==='play=game'){const k=get('now-free',null);if(k?.g)return play(k.g)}
  if(m=/^play=(b-\w+)$/.exec(h)){const k=get('now-'+m[1],null);if(k?.g)return k.s||k.counted?play(k.g):invited(k.g)}
  home();
}
// The five for children where children play for the family: whose turn is it?
function whose(age){
  shell(`<div class="a-msg"><h1 tabindex="-1">Who’s playing?</h1><p>These count in the quiz you share.</p><div class="a-whose">${L.here(L.byPlay()[0].v,QZ.been()).filter(p=>p.id).map(p=>`<button type="button" class="solid" data-go="${p.go}"><b>${esc(p.n)}</b><span>${esc(p.t)}</span></button>`).join('')}</div><button type="button" data-go="play=fun${age}">Somebody else, just for fun</button></div>`,'fair');BOX.querySelector('.solid').focus();
}
// A day that was played on another device, with other questions than this copy of the pages has
function elsewhere(d,c){shell(`<div class="a-body"><h1 tabindex="-1">You got ${num(c.s/2)} out of 10</h1><p>You played ${L.its(d)} quiz on another device, and the first go is the one that counts.</p><div class="a-leagues">${L.byPlay().filter(x=>L.dayIn(x.v,d)).map(x=>L.draw(x,{at:'end',day:d})).join('')}</div><button type="button" class="solid" data-go="">See what there is</button></div>`,lookOfDay(d));BOX.querySelector('h1').focus()}
// Games from long ago that were left or finished are tidied away
function sweep(){try{for(const k of Object.keys(localStorage))if(/^quiz-solo-(\w+~)?now-(day-|hard-|kids8?-|kid-|b-)/.test(k)){const v=JSON.parse(localStorage.getItem(k)),d=/(?:day|hard|kids8?|kid-\w+)-(\d{4}-\d\d-\d\d)/.exec(k)?.[1];if(d?dayNo(d)<dayNo(dayId())-14:Date.now()-(v?.at||Date.now())>(v?.s||v?.counted?60:14)*864e5)localStorage.removeItem(k)}}catch{}}
function lost(){stop();shell(`<div class="a-msg"><h1 tabindex="-1">That link isn’t complete</h1><p>Part of it may have been lost on the way. Ask for it again, or play something else.</p><button type="button" class="solid" data-go="">See what there is</button></div>`,'classic')}
// A link to a challenge: somebody's answer to one from this device, one that is under way here, or a new one
function arrived(l){
  const match=matchOf(l.ids),key='b-'+match,mine=get('played',{})[match],k=get('now-'+key,null),g={...l,key,others:l.players,c:l.ids[0]%10};delete g.players;
  if(mine){const me=mine.n&&l.players.find(p=>p.n===mine.n&&p.m.join()===mine.m.join()),others=l.players.filter(p=>p!==me);return others.length?outcome(g,mine.m,others,mine.said,!me):own()}
  if(k?.s||k?.counted)return play(k.g);
  put('now-'+key,{g,s:null,at:Date.now()});invited(g);
}
// The player's own challenge, opened before anyone has answered it
function own(){stop();shell(`<div class="a-msg"><h1 tabindex="-1">This one’s yours</h1><p>Send the link to somebody. When they’ve played, they can send it back, and it shows you who won.</p><button type="button" class="solid" data-go="">Play something else</button></div>`,'classic')}
// The result of questions that this device's player has had already. tell: the others don't know it yet
function outcome(g,mine,others,said=[],tell){
  const x={...g,others,over:1,key:g.key+'x'+others.length,...(tell?{tell:1}:{})},done={};let i=0;
  g.ids.forEach((id,q)=>{const e=BY.get(id);if(!e)return;const m=mine[q];done[i]={t:e.q.t,v:'',said:said[i]||'',a:told(e.q,'').a,n:e.q.n||'',mark:m===2?1:m===1?.5:0,points:m===2?1:m===1?.5:0,of:1,...(m===3?{loud:1}:{})};i++});
  const was=get('now-'+x.key,null);put('now-'+x.key,{g:x,s:{at:i,done},at:Date.now(),...(was?.end?{counted:1,end:was.end}:{counted:1})});play(x);
}
function invited(g){
  const who=g.others.map(p=>p.n),from=who[who.length-1],n=g.ids.filter(i=>BY.has(i)).length,{n:of,l}=tally(g.ids,g.others),top=l[0],what=nameOf(g).replace(/^T/,'t');stop();
  shell(`<div class="a-msg"><p class="a-top">${esc(nameOf(g))}</p><h1 tabindex="-1">${esc(from)} has challenged you</h1><p>${who.length>1?`${esc(names(l.map(p=>`${p.n} got ${num(p.s)}`)))}, out of ${num(of)}.`:`${esc(from)} got ${num(top.s)} out of ${num(of)}.`} You get the same ${some(n)} questions${g.secs?`, with ${g.secs} seconds for most of them`:''}.</p><button type="button" class="solid" data-first>Play</button><div class="a-two">${who.length===2?`<button type="button" data-was="0">I’m ${esc(who[0])}</button>`:''}<button type="button" data-go="">Later</button>${who.length===2?'':'<button type="button" data-no>No, thanks</button>'}</div>${who.length>2?`<p class="a-were">${who.slice(0,-1).map((n,i)=>`<button type="button" data-was="${i}">I’m ${esc(n)}</button>`).join('')}</p>`:''}${PRIV}</div>`,g.look);
  BOX.querySelector('[data-first]').onclick=()=>play(g);for(const b of BOX.querySelectorAll('[data-no]'))b.onclick=()=>{put('now-'+g.key,null);go('')};
  for(const b of BOX.querySelectorAll('[data-was]'))b.onclick=()=>{const p=g.others[b.dataset.was],me=p,m=get('me',{days:{},best:{},games:0});if(!m.name){m.name=p.n;put('me',m)}put('now-'+g.key,null);outcome(g,me.m,g.others.filter(p=>p!==me))};BOX.querySelector('[data-first]').focus();
}

// ---- The first page
// How this person has done: how many quizzes, the run they are on, which a day off doesn't end, their best, and how many there have been of each score
function mine_(b){
  const me=get('me',{}),d=me.days||{},l=Object.keys(d).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)&&x<=b.today.day).sort();if(l.length<3||me.part)return'';let run=0,last=null;for(const x of l){run=last&&dayNo(x)-dayNo(last)<=2?run+1:1;last=x}if(dayNo(b.today.day)-dayNo(last)>2)run=0;
  const bars=Array(11).fill(0);for(const x of l)bars[Math.max(0,Math.min(10,Math.floor(+d[x]||0)))]++;const most=Math.max(...bars),low=bars.findIndex(Boolean),now=b.today.got===undefined?-1:Math.floor(b.today.got);
  return`<div class="a-mine"><dl><div><dt>${l.length===1?'quiz':'quizzes'}</dt><dd>${l.length}</dd></div>${run>1?`<div><dt>in a row</dt><dd>${run}</dd></div>`:''}<div><dt>best</dt><dd>${num(b.best)}</dd></div></dl><ol aria-label="How often you’ve had each score">${bars.map((n,i)=>i<Math.min(low,5)?'':`<li class="${i===now?'me':''}" style="--h:${(n/most).toFixed(3)}" aria-label="${i}: ${n===1?'once':n?`${n} times`:'never'}"><small aria-hidden="true">${n||''}</small><i></i><b aria-hidden="true">${i}</b></li>`).join('')}</ol>${run>2?'<p>A day off doesn’t end a run.</p>':''}</div>`;
}
// The link at the foot of the pages that people land on. A television has none
const PRIV=TV_?'':'<p class="a-foot"><a href="privacy.html">Privacy</a></p>';
function shell(h,look){QZ.wear(look);const t=QZ.theme(look);for(const x of QZ.tones(t.base,'#ffffff').split(';')){const[k,v]=x.split(':');document.documentElement.style.setProperty(k,v)}BOX.innerHTML=`<main class="a-home in">${QZ.scene(look)}${h}</main>`;QZ.solo.keys()}
const LEVELS=[['easy','Easier'],['mix','A mixture'],['hard','Harder']],CLOCK=[[0,'None'],[30,'30'],[15,'15']];
// Days gone by, for whoever wants another
function earlier(){
  const days=get('me',{})?.days||{},l=[];for(let i=1;i<15;i++){const d=new Date();d.setDate(d.getDate()-i);const k=dayId(d),n=days[k];l.push(`<li><button type="button" data-go="day=${k}"><span>${dayName(k,true)}</span><b>${n===undefined?'Play':num(n)}</b></button></li>`)}
  const d=dialog(`<h2 tabindex="-1">Earlier days</h2><p>${L.on()&&L.list().length?`This week’s count ${L.until()}. The others are for fun.`:'The last fourteen are still here, if you fancy one.'}</p><ol class="a-days">${l.join('')}</ol><button type="button" class="solid" data-close>Close</button>`);d.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){d.close();go(b.dataset.go)}});d.querySelector('[data-go]').focus();
}
// How long and how hard, once a subject is chosen. Pressing Start straight away takes what was chosen last time
function step(b){
  const what=b.dataset.s,s=SUBJECTS.find(s=>s.id===what),pool=ALL.filter(e=>inIt(e,s?.only||s?.packs)),had=get('seen',{}),fresh=pool.filter(e=>!had[e.id]).length,o=opts(),sizes=[5,10,20].filter(n=>n<=pool.length);if(!sizes.includes(o.n))o.n=sizes[sizes.length-1]||5;
  // How many of them are new here. What was asked before only comes when the new ones run out
  const told_=()=>`${pool.length} questions`+(fresh===pool.length?', all new to you.':fresh>=o.n?`, ${fresh} new to you. You get those first.`:fresh?`. ${cap(some(fresh))} new to you, then the ones you had longest ago.`:'. You’ve had them all, so it’s the ones from longest ago.');
  const seg=(k,n,l)=>`<fieldset data-k="${k}"><legend>${n}</legend>${l.map(([x,t])=>`<button type="button" data-x="${x}" aria-pressed="${String(x)===String(o[k])}">${t}</button>`).join('')}</fieldset>`,i=b.querySelector('i');
  const d=dialog(`<form method="dialog"><div class="a-pick"><i style="${i.getAttribute('style')}" aria-hidden="true">${i.innerHTML}</i><div><h2 tabindex="-1">${esc(s?.name||'Surprise me')}</h2><p data-new>${told_()}</p></div></div>${seg('n','Questions',sizes.map(n=>[n,n]))}${seg('level','How hard',LEVELS)}${seg('secs','Countdown, in seconds',CLOCK)}<div class="a-acts"><button type="submit" class="solid">Start</button><button type="button" data-close>Back</button></div></form>`,'a-step');
  d.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;const f=x.closest('fieldset'),k=f.dataset.k;o[k]=k==='level'?x.dataset.x:+x.dataset.x;put('opts',o);for(const y of f.querySelectorAll('button'))y.setAttribute('aria-pressed',y===x);d.querySelector('[data-new]').textContent=told_();QZ.fx?.('pop')});
  d.addEventListener('close',()=>{if(b.isConnected)b.focus()});d.querySelector('form').onsubmit=e=>{e.preventDefault();d.close();start({what:s?s.id:'free',...o})};d.querySelector('[type=submit]').focus();
}
const LETTERS={'':'Larger letters','1.25':'Larger still','1.5':'Usual letters'};
function home(){
  stop();L.atHome();const b=QZ.been(),day=b.today.day,wall=L.on()&&!L.byPlay().length&&L.screens().length>0,fam=wall||L.on()&&L.byPlay().length>0,fives=[['kids','Under 8'],['kids8','8 to 12']].map(([k,t])=>{const x=get(`now-${k}-${day}`,null),n=Object.keys(x?.s?.done||{}).length;return`<button type="button" data-go="play=${k}">${t}${x?.counted?`<small>${num(x.end?.got??0)} out of 5</small>`:n?'<small>Carry on</small>':''}</button>`}).join(''),kept=get('now-day-'+day,null),ids=kept?.g?.ids||today(day),done=b.today.got!==undefined,at=done?0:b.today.at,look=lookOfDay(day),pal=QZ.theme(look).pal,has=inside(ids.filter(i=>BY.has(i)),day),lost_=atLarge().length;
  const line=(t,s,a,cls='')=>`<li class="${cls}"><p><b>${t}</b>${s?`<span>${s}</span>`:''}</p><button type="button" ${a[1]}>${a[0]}</button></li>`;
  const rows=[...b.open.slice(0,3).map(k=>line(`${esc(k.who)}’s challenge`,k.n?`${cap(some(k.n))} of ${some(k.of)} answered`:`${esc(nameOf(k.g))}, ${some(k.of)} questions`,[k.n?'Carry on':'Play',`data-go="play=${k.key}"`],'a-hot')),
    ...(fam?[]:b.halves.slice(0,2).map(h=>line(esc(cap(L.its(h.day)))+' quiz',`${cap(some(h.n))} of ten answered`,['Finish it',`data-go="day=${h.day}"`],'a-hot'))),
    ...(b.left?[line(esc(nameOf(b.left.g)),`${cap(some(b.left.n))} of ${some(b.left.of)} answered`,['Carry on','data-go="play=game"'])]:[]),
    ...(lost_&&(b.played||lost_>2)?[line(`${cap(some(lost_))} got away`,'Questions you missed. Catch one and it’s gone.',['Go after them'.replace('them',lost_===1?'it':'them'),'data-hunt'])]:[])];
  shell(`<header class="a-head"><a href="${esc(new URL('.',location.href).pathname)}">Home</a>${TV_||!window.quizSize?'':`<button type="button" data-letters aria-pressed="${!!quizSize.mine()}">${LETTERS[quizSize.mine()]||LETTERS['']}</button>`}${QZ.fx?.silent?'':`<button type="button" data-sound aria-pressed="${!QZ.fx?.muted()}">${QZ.fx?.muted()?'Sound is off':'Sound is on'}</button>`}</header><div class="a-body"><h1 tabindex="-1">${fam?'Today’s quiz':'Play on your own'}</h1>
${fam?`<div class="a-leagues">${leaguesHere()}</div><h2 class="a-h">On your own</h2>`:''}
<section class="a-day ${done?'a-done':''}" ${wall||fam&&L.children().length&&!(b.played>(done?1:0))?'hidden':''}>${fam?'':`<div class="a-disc" aria-hidden="true">${QZ.badge(look)}<b>${+day.slice(8)}</b></div><div><h2>Today’s quiz</h2><p>${done?`You got ${num(b.today.got)} out of 10. A new ten tomorrow.`:at?`You’ve answered ${some(at)} of the ten.`:has.length>1?`Ten questions. Today has ${names(has)}.`:'Ten questions, the same ten for everyone today.'}</p></div><button type="button" class="${done?'':'solid'}" data-go="play=today" ${done?'':'data-first'}>${done?'See it again':at?'Carry on':'Play'}</button>`}
${fam&&L.children().length?'':`<div class="a-small"><p><b>For children</b> Five easier ones</p><div>${fives}</div></div>`}
${b.played>(done?1:0)?`<div class="a-been"><p>${b.last&&!done&&!fam?`You got ${num(b.last.got)} ${when(b.last.day)}. `:''}${b.played===2&&!get('me',{}).part?`Your best of two days is ${num(b.best)}.`:''}</p>${b.played>1&&!fam?`<ol class="been">${QZ.been.row(b,{tag:'button',at:(d,n)=>`type="button" data-go="day=${d}" aria-label="${dayName(d,true)}: ${num(n)} out of 10. See it again"`})}</ol>`:''}<button type="button" class="a-link" data-earlier>Earlier days</button>${mine_(b)}</div>`:''}</section>
${fam?'':`<div class="a-leagues">${leaguesHere()}</div>`}
${rows.length?`<ul class="a-rows">${rows.join('')}</ul>`:''}
<section class="a-more"><button type="button" class="a-any" data-s="free" ${done?'data-first':''}><i style="background:${pal[2][0]};color:${pal[2][1]}">${art(16)}</i><span><b>Surprise me</b><small>A bit of everything</small></span></button><h2 class="a-h">Or pick a subject</h2><ul>${SUBJECTS.map(s=>{const [c,t]=pal[s.c%pal.length];return`<li><button type="button" data-s="${s.id}"><i style="background:${c};color:${t}">${art(s.art)}</i><b>${esc(s.name)}</b></button></li>`}).join('')}</ul></section>${PRIV}</div>`,look);
  if(TV_)(fam?BOX.querySelector('.l-over .solid')||BOX.querySelector('.l-here .solid')||BOX.querySelector('.l-go .solid')||BOX.querySelector('.l-here a'):BOX.querySelector('[data-first]'))?.focus();else BOX.querySelector('h1').focus({preventScroll:true});
  L.refresh().then(repaint);
}
document.addEventListener('league',()=>{if(ui)drawn?.();else if(!location.hash&&!open_)home();else repaint()});
BOX.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||ui)return;const d=b.dataset;
  if('go'in d)go(d.go);else if(d.s)step(b);else if('hunt'in d)hunt();else if('earlier'in d)earlier();
  else if('letters'in d){const n=quizSize.next();b.textContent=LETTERS[n];b.setAttribute('aria-pressed',!!n)}
  else if('sound'in d){QZ.fx?.mute();b.textContent=QZ.fx.muted()?'Sound is off':'Sound is on';b.setAttribute('aria-pressed',!QZ.fx.muted());QZ.fx('pop')}
});
// The remote control's Back button: the letters over the page, what is open, then the first page, then the box for a code
const back=()=>{if(QZ.pad?.isOpen()){QZ.pad.shut()?.i?.focus();return true}if(open_){const d=open_;open_=null;d.close();return true}if(ui?.back())return true;if(location.hash){go('');return true}location.href=new URL('.',location.href).pathname;return true};
window.grifflixTV={back:()=>back()?'done':'back',key(){}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!open_&&!document.querySelector('dialog[open]')&&(TV_||ui)){e.preventDefault();back()}});
// A page that is still open when a day begins is opened again, so that everybody has the day's questions from the same version. A game that is going on is finished first
const BORN=dayId(),dawn=()=>{if(dayId()===BORN||navigator.onLine===false)return false;location.reload();return true};addEventListener('popstate',route);
const wake=()=>{if(!document.hidden&&!ui&&!open_)dawn()};document.addEventListener('visibilitychange',wake);setInterval(wake,60000);
route();
// Kept on the device, so that it opens without a connection next time
if('serviceWorker'in navigator&&!location.pathname.includes('/grifflix/')&&window.isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('solo-offline.js',{scope:'solo.html'}).catch(()=>{}));
// What the sheet over the first page is made from (cut-solo.js)
QZ.aloneSheet={BOX,SUBJECTS,opts,LEVELS,CLOCK,start,go,sizes:id=>{const s=SUBJECTS.find(s=>s.id===id),n=ALL.filter(e=>inIt(e,s?.only||s?.packs)).length;return[5,10,20].filter(x=>x<=n)},set(o){put('opts',{...opts(),...o})},today(){const b=QZ.been();return{done:b.today.got!==undefined,got:b.today.got===undefined?'':num(b.today.got),day:+b.today.day.slice(8),fam:L.on()&&(L.byPlay().length>0||L.screens().length>0),league:L.on()}},at:()=>location.hash.slice(1)};
dispatchEvent(new Event('solosheet'));
QZ.aloneTest={load,STEP,get KEPT(){return KEPT},NEARER,nearer,sporty,football,harder,play,YOUNG,today,soon,forKids,tells,choose,pack,unpack,get BY(){return BY},get game(){return game},get ALL(){return ALL},SUBJECTS,LOOKS,about,sort,lookOfDay,matchOf,tally,small,inIt};
}
