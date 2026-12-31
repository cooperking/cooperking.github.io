(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Ready-made rounds and quizzes. Each pack is a file of its own, library-ID.json, fetched when it is chosen
{
const {esc,art}=QZ;
const MOODS=[['all','For everyone'],['kids','Children'],['brainy','Brainy'],['silly','Silly'],['know','Get to know each other'],['world','Around the world'],['music','Music and sound'],['feet','Up on your feet']];
const LEVELS=['','Easy','Medium','Hard'];
// days: a round of a time of year, which is first in the list then and nowhere otherwise. The first and the last of its days, as month and day in one number, or with easter: true as days from Easter Sunday
// n: how many questions. mins: how long ten of them take, or all where there are fewer. kinds: the kinds of question in it. art: its picture. c: its colour
const PACKS=[
{id:'warm',name:'Nice and easy',line:'Quick ones to get everybody going',who:'A good first round for any group.',mood:'all',n:42,mins:10,kinds:['choice'],art:14,c:0,show:'each'},
{id:'fingers',name:'Fingers on buzzers',line:'Quick questions. Whoever buzzes first answers',who:'For any group. Whoever buzzes first says the answer, or types it when the quiz runs itself.',mood:'all',n:20,mins:8,kinds:['buzzer'],art:19,c:4},
{id:'mixed',name:'A bit of everything',line:'Some you’ll know, some you’ll argue about',who:'For any group.',mood:'all',n:68,mins:10,kinds:['text','order','pairs','choice','odd','clues','list','number'],art:15,c:1},
{id:'tf',name:'True or false',line:'They sound wrong. Some of them are',who:'For any group, and anyone can win.',mood:'all',n:26,mins:10,kinds:['truth'],art:14,c:3},
{id:'film',name:'Film and television',line:'Sharks, spies and the world’s busiest scream',who:'For anyone who has ever owned a sofa.',mood:'all',n:200,mins:15,kinds:['text','choice','odd','order','pairs','clues','number','list','truth','sort','higher'],art:2,c:0},
{id:'sport',name:'Sport',line:'Dimples, jerseys and a marathon that went wrong',who:'You don’t have to like it. Plenty can be worked out.',mood:'all',n:162,mins:15,kinds:['text','choice','truth','odd','order','pairs','clues','list','higher','number','sort'],art:11,c:3},
{id:'food',name:'Food and drink',line:'From marzipan to Bombay duck',who:'For anyone who eats.',mood:'all',n:171,mins:15,kinds:['text','choice','odd','order','pairs','clues','list','truth','sort','number','higher'],art:0,c:5},
{id:'animals',name:'Animals',line:'Wombats, woodpeckers and a sheep called Dolly',who:'For any group.',mood:'all',n:149,mins:15,kinds:['text','choice','odd','order','pairs','clues','list','truth','sort','number','higher'],art:1,c:7},
{id:'hownum',name:'How many, how far, when?',line:'The closest guess wins',who:'Good for mixed ages, as nobody has to know.',mood:'all',n:60,mins:10,kinds:['number'],art:19,c:2},
{id:'order',name:'Put them in order',line:'Smallest, oldest, hottest, furthest',who:'Good for talking over as a team.',mood:'all',n:58,mins:15,kinds:['order'],art:8,c:6},
{id:'odd',name:'Odd one out',line:'Three go together and one doesn’t',who:'For any group.',mood:'all',n:63,mins:10,kinds:['odd'],art:14,c:4},
{id:'match',name:'Matching pairs',line:'Geese and goslings, crisps and potato chips',who:'Good for talking over as a team.',mood:'all',n:58,mins:15,kinds:['pairs'],art:18,c:0},
{id:'sort',name:'Which is which?',line:'Cheese or typeface? Pasta or composer?',who:'For any group, and quick.',mood:'all',n:65,mins:10,kinds:['sort'],art:14,c:1},
{id:'higher',name:'Higher or lower',line:'Is the next one higher or lower than the last?',who:'For any group, and quick.',mood:'all',n:56,mins:20,kinds:['higher'],art:8,c:5},
{id:'list',name:'Name as many as you can',line:'Planets, reindeer, signs and the seven wonders',who:'Good for talking over as a team.',mood:'all',n:59,mins:20,kinds:['list'],art:4,c:7},
{id:'vowels',name:'Missing vowels',line:'Work out the words from what’s left',who:'For anyone who likes word games.',mood:'all',n:85,mins:10,kinds:['vowels'],art:7,c:3},
{id:'initials',name:'7 D in a W',line:'Every letter stands for a word',who:'For anyone who likes word games.',mood:'all',n:70,mins:10,kinds:['first'],art:7,c:6},
{id:'jumble',name:'Anagrams',line:'One word hidden in another, and a small clue',who:'For anyone who likes word games.',mood:'all',n:125,mins:10,kinds:['jumble'],art:14,c:2},
{id:'clues',name:'Who or what am I?',line:'Four clues, from hard to easy',who:'The sooner you know, the better.',mood:'all',n:60,mins:20,kinds:['clues'],art:14,c:5},
{id:'first',name:'Older than you think',line:'Tins, matches and a very long-lived hotel',who:'So surprising that anyone can win.',mood:'all',n:90,mins:10,kinds:['choice','number','truth'],art:19,c:7,show:'each'},
{id:'newyear',name:'New Year',line:'Old plates, empty suitcases and a ball on a pole',who:'For the last evening of the year, or the first day of the next.',mood:'all',n:16,mins:10,kinds:['text','choice','order','truth'],art:19,c:4,days:[1227,102]},
{id:'valentine',name:'Valentine’s Day',line:'Swans, sweets and a very old letter',who:'For friends and families, and for people in love as well.',mood:'all',n:15,mins:10,kinds:['text','vowels','choice','pairs','number'],art:18,c:5,days:[208,214]},
{id:'david',name:'St David’s Day',line:'Dragons, spoons and a dog with short legs',who:'For 1 March, in Wales and anywhere else.',mood:'all',n:15,mins:10,kinds:['text','truth','choice'],art:4,c:7,days:[223,301]},
{id:'easter',name:'Easter',line:'Flying bells, little witches and 15,000 eggs',who:'For a table with chocolate on it.',mood:'all',n:16,mins:10,kinds:['text','choice','order','number'],art:13,c:2,days:[-8,1],easter:true},
{id:'zoo',name:'Animal kingdom',line:'Trunks, stripes and prickles',who:'For children from about five.',mood:'kids',n:32,mins:10,kinds:['choice','truth'],art:13,c:0,show:'each'},
{id:'little',name:'For the smallest',line:'Socks, snowmen and a carrot nobody wears',who:'For children under eight.',mood:'kids',n:442,mins:10,kinds:['choice','odd','truth','sort','order'],art:17,c:3,show:'each'},
{id:'school',name:'Out of school',line:'Wolves, snowflakes, sums and the Sun',who:'For children from about six.',mood:'kids',n:138,mins:10,kinds:['choice','text','truth','pairs','order','odd','sort'],art:15,c:1,show:'each'},
{id:'riddles',name:'Riddles',line:'What has hands but can’t clap?',who:'For children, and for adults who claim they knew.',mood:'kids',n:21,mins:10,kinds:['text'],art:14,c:2},
{id:'brainy',name:'Hard but fair',line:'Upper Volta, odd triangles and a sea with no coast',who:'For people who say they’re not competitive.',mood:'brainy',n:261,mins:15,kinds:['text','choice','odd','pairs','number','order','list','clues'],art:7,c:4},
{id:'science',name:'Science',line:'Planets, metals and something melting in a pocket',who:'For anyone who stayed awake in physics.',mood:'brainy',n:147,mins:15,kinds:['text','choice','truth','odd','order','pairs','clues','number','sort','list','higher'],art:5,c:3},
{id:'history',name:'History',line:'Tombs, shipwrecks and an emperor’s favourite horse',who:'For anyone who likes a long story.',mood:'brainy',n:147,mins:15,kinds:['text','choice','odd','order','pairs','clues','number','list','truth','sort','higher'],art:6,c:7},
{id:'books',name:'Books and writers',line:'Detectives, sisters and a bet about ham',who:'For readers.',mood:'brainy',n:136,mins:15,kinds:['text','choice','odd','order','pairs','clues','list','truth','sort','number'],art:7,c:5},
{id:'words',name:'Words',line:'Where they come from and what they mean',who:'For readers and crossword people.',mood:'brainy',n:69,mins:15,kinds:['text','choice','odd','pairs','truth','sort','number'],art:7,c:1},
{id:'wall',name:'Four groups of four',line:'Sixteen words, and some could go in two places',who:'For teams that like an argument.',mood:'brainy',n:30,mins:15,kinds:['wall'],art:14,c:6},
{id:'bluff',name:'Strange but true',line:'Fill the gap in a true fact with a convincing lie',who:'For four teams or more, and good liars.',mood:'silly',n:185,mins:25,kinds:['bluff'],art:3,c:2,rules:{now:true}},
{id:'finish',name:'Finish the sentence',line:'The funniest ending wins the vote',who:'For four teams or more.',mood:'silly',n:12,mins:20,kinds:['line'],art:3,c:4,rules:{now:true}},
{id:'wyr',name:'Would you rather?',line:'A cat-sized dragon or a dragon-sized cat?',who:'For any group. No right answers, but it pays to agree with the crowd.',mood:'silly',n:44,mins:10,kinds:['rather'],art:14,c:6,rules:{now:true}},
{id:'poll',name:'What will everyone say?',line:'The most popular answer scores',who:'For four teams or more. Think like the others.',mood:'silly',n:42,mins:10,kinds:['poll'],art:18,c:1,rules:{now:true}},
{id:'likely',name:'Most likely to…',line:'Everyone votes for someone here',who:'For people who know each other.',mood:'know',n:42,mins:10,kinds:['likely'],art:18,c:2,rules:{now:true}},
{id:'knows',name:'How well do you know them?',line:'One team is asked about itself, and the rest guess',who:'For people who think they know each other.',mood:'know',n:10,mins:15,kinds:['knows'],art:18,c:4,rules:{now:true}},
{id:'fib',name:'Two truths and a fib',line:'One team tells three things, and the rest spot the fib',who:'For new friends, and for old ones with secrets.',mood:'know',n:5,mins:15,kinds:['fib'],art:3,c:6,rules:{now:true}},
{id:'share',name:'Tell us',line:'One question each, and no wrong answers',who:'For new friends, and old ones who never asked.',mood:'know',n:12,mins:15,kinds:['share'],art:18,c:0,rules:{now:true}},
{id:'capitals',name:'Capital cities',line:'The coldest, the furthest south and the one with lions',who:'For anyone who liked the atlas.',mood:'world',n:61,mins:10,kinds:['text','choice','pairs','list','truth','odd','order','clues'],art:9,c:3},
{id:'places',name:'Places',line:'Lakes, flags and a mountain that beats Everest',who:'For travellers, including armchair ones.',mood:'world',n:131,mins:15,kinds:['text','choice','order','pairs','clues','number','truth','odd','sort','list','higher'],art:4,c:0},
{id:'hello',name:'Hello, world',line:'Say it out loud, then name the language',who:'For friends in different countries.',mood:'world',n:13,mins:10,kinds:['choice'],art:16,c:5,show:'each'},
{id:'music',name:'Music',line:'Tutus, bagpipes and the longest concert there is',who:'For any group. No recordings needed.',mood:'music',n:164,mins:15,kinds:['text','choice','odd','order','pairs','clues','list','higher','sort','truth','number'],art:10,c:4},
{id:'pictures',name:'Pictures',line:'Countries, flags, footprints and a clock in a mirror',who:'For any group. Most can be worked out by looking.',mood:'all',n:171,mins:10,kinds:['text','choice','pics','truth'],art:2,c:6,show:'each'},
{id:'hum',name:'Hum that tune',line:'One team hums, and everyone else guesses',who:'For any age, in tune or not.',mood:'music',n:12,mins:15,kinds:['hum'],art:10,c:1},
{id:'noise',name:'What’s that noise?',line:'A creaky door, a kettle, a sheep with a complaint',who:'For any age. Children are better at it.',mood:'music',n:12,mins:15,kinds:['noise'],art:10,c:2},
{id:'act',name:'Act it out',line:'No words. Just pancakes, penguins and hammocks',who:'For any age.',mood:'feet',n:14,mins:20,kinds:['act'],art:18,c:7},
{id:'describe',name:'Say it without saying it',line:'Get your team through a list of words',who:'For people who talk with their hands.',mood:'feet',n:6,mins:15,kinds:['describe'],art:12,c:2},
{id:'draw',name:'Draw it',line:'One team draws, and everyone else guesses',who:'For any age. Talent only gets in the way.',mood:'feet',n:14,mins:25,kinds:['sketch'],art:14,c:3},
{id:'drawall',name:'Everybody draws',line:'The same thing, all at once, and then a vote',who:'For any age.',mood:'feet',n:10,mins:30,kinds:['draw'],art:2,c:1,rules:{now:true}},
{id:'show',name:'Show us',line:'Find it, fetch it and hold it up',who:'For one room with plenty of clutter, or for homes with cameras on.',mood:'feet',n:12,mins:20,kinds:['show'],art:2,c:5,rules:{now:true}},
{id:'hunt',name:'Treasure hunt',line:'Find it at home and hold it up. First one scores',who:'For one room, or for homes with cameras on. Children are quickest.',mood:'feet',n:12,mins:15,kinds:['hunt'],art:16,c:0,rules:{now:true}},
{id:'dares',name:'Dares',line:'Small ones. Nobody gets hurt',who:'For any age, and most can be done sitting down.',mood:'feet',n:12,mins:15,kinds:['dare'],art:15,c:6,rules:{now:true}},
];
// Easter Sunday of a year, as the churches of the west count it
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,n=h+l-7*((a+11*h+22*l)/451|0)+114;return Date.UTC(y,(n/31|0)-1,n%31+1)};
const inDays=(p,t)=>{const [a,b]=p.days,y=t.getFullYear(),m=t.getMonth(),d=t.getDate(),n=p.easter?Math.round((Date.UTC(y,m,d)-easter(y))/864e5):(m+1)*100+d;return a<=b?n>=a&&n<=b:n>=a||n<=b};
// The rounds there are on a day by this device's clock, those of the time of year first
const packs=(t=new Date())=>{const l=PACKS.filter(p=>p.kinds.every(known)&&(!p.days||inDays(p,t)));return[...l.filter(p=>p.days),...l.filter(p=>!p.days)]};
const known=y=>y==='text'||y==='choice'||!QZ.kinds||QZ.kinds().some(k=>k.id===y);
const copy=o=>JSON.parse(JSON.stringify(o)),mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};

// ---- Fetching a pack, once for each page
const got=new Map();
function load(id){
  const p=PACKS.find(p=>p.id===id);if(!p)return Promise.reject(new Error('no pack '+id));
  if(!got.has(id)){
    const w=fetch(`v/887fe7b5f4/library-${id}.json?v=887fe7b5f4`).then(r=>{if(!r.ok)throw new Error('pack '+r.status);return r.json()}).then(o=>o.q.filter(q=>!q.y||known(q.y)));
    got.set(id,w);w.catch(()=>got.delete(id));
  }
  return got.get(id).then(q=>({...p,q:copy(q).map(q=>({...q,pk:id}))}));
}
// A question as a quiz keeps it. pack: the round it came from. shut: whoever made the quiz hasn't seen its answer. open: they looked at it
const clean=(q,open)=>{const o=QZ.typed.oneAnswer({t:'',a:'',n:'',...copy(q)});delete o.lv;delete o.in;delete o.age;delete o.f;delete o.u;delete o.x3;delete o.sum;delete o.was;delete o.pk;if(q.pk)o.pack=q.pk;if(o.y==='wall')o.x.tries??=4;if(o.y)o.a=answer(o);if(open)o.open=1;else if(o.a||o.n)o.shut=1;return o};
// A round made from a pack's questions
const round=(p,q,open)=>({...QZ.blankR(0),name:p.name,art:p.art,c:p.c,show:p.show||(p.rules?'each':'theme'),...(p.rules?{rules:copy(p.rules)}:{}),q:q.map(x=>clean(x,open?.has(x)))});
// n questions for a word, a pack or a mood, easiest first
async function questions(topic,n=10,most=3){
  const w=String(topic||'').toLowerCase().trim(),of=p=>[p.id,p.name,p.mood,p.line].join(' ').toLowerCase();
  const exact=packs().filter(p=>p.id===w||p.mood===w||p.name.toLowerCase()===w),l=exact.length?exact:packs().filter(p=>of(p).includes(w));
  const all=(await Promise.all(l.map(p=>load(p.id)))).flatMap(p=>p.q).filter(q=>(q.lv||2)<=most);
  return some(all,n).map(x=>clean(x));
}
// Another question from the round that one came from, for its place: the same kind and as hard where there is one, not in `have` (what the quiz has now, by what each is known by) and not one that this device has had, while there are others
async function other(q,have){
  const id=q.pack||await packOf(q);if(!id)return null;const p=await load(id),was=p.q.find(x=>QZ.qid(x)===QZ.qid(q)),had=QZ.seen?.all()||{},l=mix(p.q.filter(x=>!have.has(QZ.qid(x))));
  const far=x=>(QZ.qid(x) in had?100:0)+(kindIn(x)===kindIn(q)?0:10)+Math.abs((x.lv||2)-(was?.lv||2))+(have.near?.some(y=>gives(y,x))?3:0);return l.length?clean(l.sort((a,b)=>far(a)-far(b))[0]):null;
}
// The round a question came from, as it is there: nothing for one that somebody wrote or has changed
let index;
async function packOf(q){
  index??=fetch('v/887fe7b5f4/library-all.json?v=887fe7b5f4').then(r=>r.json()).then(o=>new Map(Object.entries(o).flatMap(([id,l])=>l.map(x=>[QZ.qid(x),id])))).catch(()=>{index=undefined;return new Map()});
  return(await index).get(QZ.qid(q))||'';
}
const kindIn=q=>q.y||(q.o?'choice':'text');
// Whether one question gives away the answer to the other, or asks the same: those have a word in common in `f`. A small number and a short word don't count
const flat=t=>(QZ.typed?QZ.typed.plain(t):String(t).toLowerCase()),told=q=>flat(answer(q).split(' / ')[0]),all_=q=>` ${flat([q.t,q.n,q.a,...q.o||[],JSON.stringify(q.x||'')].join(' '))} `;
const facts=q=>String(q.f||'').split(/\s+/).filter(Boolean),gives=(a,b)=>facts(a).some(f=>facts(b).includes(f))||[[a,b],[b,a]].some(([x,y])=>{const t=told(x);return t.length>3&&!/^(true|false|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(t)&&all_(y).includes(` ${t} `)});
// n of a list, easiest first: a few of each of the slower kinds, and none that gives away another, or one of `had`, while there are others to take
function some(l,n,had=[]){
  const all=mix(l),slow=q=>!['text','choice'].includes(kindIn(q)),many=all.some(q=>!slow(q))&&all.some(slow),most=Math.max(1,Math.round(n/7)),used={},out=[];
  if(n<all.length)for(const q of all){if(out.length>=n)break;const k=kindIn(q);if(many&&slow(q)&&(used[k]||0)>=most||[...had,...out].some(x=>gives(x,q)))continue;used[k]=(used[k]||0)+1;out.push(q)}
  for(const q of all){if(out.length>=n)break;if(!out.includes(q))out.push(q)}
  return out.map((q,i)=>[q,i]).sort((a,b)=>(a[0].lv||2)-(b[0].lv||2)||a[1]-b[1]).map(x=>x[0]);
}

// ---- Whole quizzes. rounds: [packs, how many questions, hardest level, what is different]. What is different can have least, the easiest level, and only, the kinds to choose from. set: the quiz's settings. order: its running order, with rounds by number
// A question with `in`, such as 'family 2.3', has been chosen by hand for that quiz: round 2, question 3. Drawn again, a quiz has the same rounds with questions that nobody has chosen
const now={now:true},iv=(mins,...lines)=>({k:'interval',title:'Interval',mins,pic:'tea',lines:[...lines,'{Time} means {time}!']}),R_=r=>({k:'round',r}),A_=(...r)=>({k:'answers',r}),SC={k:'scores'},WIN={k:'win'};
const QUIZZES=[
{id:'family',mins:55,title:'The quiz for all ages',line:'Something for the six-year-old, and something for whoever knows everything',who:'Children, grown-ups and anybody between',art:18,theme:'party',set:{answers:'phones',cams:true,joker:true,interval:{on:true,title:'Interval',mins:5,pic:'tea',lines:['Kettle on.','{Time} means {time}!']},intro:{on:true,top:'The all-ages'}},
  rounds:[['warm',5,1],['zoo',5,1,{name:'Children first'}],['act',3,1],['film',5,1,{show:'each'}],['noise',3,1],['odd order hownum animals list',5,1,{name:'Talk it over',only:['odd','order','number','list'],show:'each',art:15}]],order:[{k:'intro'},R_(0),R_(1),A_(0,1),SC,R_(2),iv(5,'Kettle on.'),R_(3),R_(4),R_(5),A_(3,5),SC,WIN]},
{id:'apart',mins:50,title:'Far apart',line:'For friends in several countries, with everyone’s cameras on',who:'Friends far apart',art:4,theme:'space',set:{answers:'phones',cams:true,sides:'people',intro:{on:false}},
  rounds:[['hello',5],['share',3],['places',6,3,{show:'each'}],['finish',3],['wyr',4],['hownum',4,3,{name:'How far, how deep, how fast?',rules:now}]],order:[R_(0),R_(1),R_(2),A_(0,2),SC,R_(3),R_(4),SC,R_(5),SC,WIN]},
{id:'office',mins:25,title:'Half an hour at work',line:'Mixes everyone into teams, and runs itself',who:'An office',art:9,theme:'classic',set:{answers:'phones',cams:true,sides:'mix',talk:{team:true},auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false}},
  rounds:[['warm',5,2,{name:'Happy accidents',rules:now}],['tf',6,3,{rules:{now:true,secs:20}}],['odd',5,3,{rules:{now:true,secs:25}}],['hownum',4,3,{rules:{now:true,secs:30}}],['finish',3]],order:[R_(0),R_(1),SC,R_(2),R_(3),R_(4),SC,WIN]},
{id:'kids',mins:40,title:'The children’s quiz',line:'Animals, riddles, noises and running about',who:'Children from about five',art:13,theme:'summer',set:{answers:'phones',cams:false,young:true,chat:false,interval:{on:false},intro:{on:true,quiet:[],names:['Children','and grown-ups'],late:'',top:'The children’s',n:'0',what:'Boring bits',end:'Ready, steady…'}},
  rounds:[['zoo',5,1,{rules:now}],['noise',3,1],['school',6,1,{rules:now}],['hunt',3,1],['riddles',4,2,{show:'each',rules:now}],['drawall',2,1]],order:[{k:'intro'},R_(0),R_(1),SC,R_(2),R_(3),SC,R_(4),R_(5),SC,WIN]},
{id:'twenty',mins:20,title:'Two homes, twenty minutes',line:'Runs itself, with no quizmaster',who:'Two homes and not much time',art:19,theme:'pub',set:{answers:'phones',cams:true,auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false},win:{on:true}},
  rounds:[['warm',5,2,{rules:now}],['film',5,3,{only:['text','choice','odd'],rules:now}],['order',4,3,{rules:now}],['first',6,3,{rules:{now:true,speed:true}}]],order:[R_(0),R_(1),SC,R_(2),R_(3),SC,WIN]},
{id:'sofa',mins:15,title:'Two on a sofa',line:'Fifteen minutes, everyone for themselves, and it runs itself',who:'Two people, or a few',art:15,theme:'summer',set:{answers:'phones',cams:false,sides:'people',auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false}},
  rounds:[['warm',5,2,{rules:now}],['sport',5,2,{only:['text','choice','odd'],rules:now}],['tf',5,3,{rules:now}],['hownum brainy',5,3,{name:'The closest guess wins',only:['number'],rules:now}]],order:[R_(0),R_(1),SC,R_(2),R_(3),SC,WIN]},
{id:'party',mins:60,title:'The big one',line:'An hour with an interval, a joker each and points for speed',who:'A big party',art:8,theme:'seventies',set:{answers:'phones',cams:true,joker:true,intro:{on:true,top:'The big'}},
  rounds:[['warm',5,2,{name:'Fingers on phones',rules:{now:true,secs:20,speed:true}}],['film',5,2,{show:'each'}],['hum',3,2],['sport',5,3,{show:'each'}],['bluff',3],['act',2,2],['tf',6,3,{name:'Last team standing',rules:{now:true,secs:20,out:true}}]],order:[{k:'intro'},R_(0),R_(1),A_(1),SC,R_(2),R_(3),A_(3),iv(7,'Fill your glasses.'),R_(4),R_(5),SC,R_(6),SC,WIN]},
{id:'clever',mins:50,title:'Hard but fair',line:'For people who read the footnotes. Teams bet on their answers in the last round',who:'A brainy lot',art:7,theme:'classic',set:{answers:'phones',cams:true,joker:true,intro:{on:false}},
  rounds:[['brainy',5,3,{name:'Think again',least:2}],['history',5,3,{least:2}],['clues',3,3,{least:2}],['science',5,3,{least:2}],['wall',1,3,{least:2}],['words',5,3,{name:'Words, with a bet',least:2,only:['text','choice'],rules:{stake:true,now:true}}]],order:[R_(0),R_(1),A_(0,1),SC,R_(2),iv(5,'No looking anything up.'),R_(3),R_(4),A_(3,4),SC,R_(5),SC,WIN]},
{id:'silly',mins:35,title:'Nothing serious',line:'Hardly a fact in it',who:'Anyone in the mood',art:2,theme:'halloween',set:{answers:'phones',cams:true,intro:{on:false},interval:{on:false}},
  rounds:[['wyr',4],['finish',4],['hum',3],['poll',4],['bluff',3],['dares',3]],order:[R_(0),R_(1),SC,R_(2),R_(3),SC,R_(4),R_(5),SC,WIN]},
];
const quizzes=()=>QUIZZES.filter(z=>z.rounds.every(([l])=>l.split(' ').every(id=>packs().some(p=>p.id===id))));
// The questions chosen for one round of a quiz, in order
const chosen=(l,id,r)=>l.map(q=>[/^(\S+) (\d+)\.(\d+)$/.exec(q.in||''),q]).filter(([m])=>m&&m[1]===id&&+m[2]===r+1).sort((a,b)=>a[0][3]-b[0][3]).map(x=>x[1]);
// A quiz ready to be saved: the questions chosen for it, or with `again`, others drawn at random, first from those that no quiz has
async function make(id,title,again){
  const s=QUIZZES.find(z=>z.id===id),z=QZ.blank(title||s.title,s.theme),set=copy(s.set||{}),T=10,had=[];
  for(const [k,v] of Object.entries(set))z[k]=v&&typeof v==='object'&&!Array.isArray(v)&&z[k]&&typeof z[k]==='object'?{...z[k],...v}:v;
  const got=await Promise.all(s.rounds.map(r=>Promise.all(r[0].split(' ').map(load))));
  z.rounds=got.map((ps,i)=>{
    const [,n,most,x]=s.rounds[i],{least,only,...own}=x||{},all=ps.flatMap(p=>p.q),mine=again?[]:chosen(all,id,i),fits=q=>(q.lv||2)<=(most||3)&&(q.lv||2)>=(least||1)&&(!only||only.includes(kindIn(q))),free=all.filter(q=>!q.in&&fits(q)),others=all.filter(q=>q.in&&!q.in.startsWith(id+' ')&&fits(q));
    const q=mine.length?mine:some(free.length<n?[...free,...mix(others).slice(0,n-free.length)]:free,n,had);had.push(...q);
    return{...round(ps[0],q),c:i%T,...(own.rules?{show:'each'}:{}),...copy(own)};
  });
  z.wrote='skip';if(s.order)z.order=copy(s.order).map(e=>e.k==='round'?{k:'round',id:z.rounds[e.r].id}:e.k==='answers'?{k:'answers',ids:e.r.map(r=>z.rounds[r].id)}:e.k==='interval'||e.k==='note'?{id:QZ.id(),...e}:e);
  return z;
}

// ---- The chooser
const CSS=`
.lib{display:grid;gap:14px;font:500 17px/1.4 var(--ui);color:#17213b;text-align:left}.lib *{box-sizing:border-box;min-width:0}.lib [hidden]{display:none!important}
.lib :is(h2,h3,p,ul,ol){margin:0;padding:0;border:0}.lib :is(ul,ol){list-style:none}.lib h2{font-size:28px;line-height:1.1;font-weight:800}.lib h2:focus{outline:0}
.lib .lib-b{font:700 16px/1.15 var(--ui);min-height:44px;padding:0 14px;border:0;border-radius:8px;background:#17213b17;color:#17213b;cursor:pointer;display:inline-flex;align-items:center;gap:8px;margin:0;width:auto}
.lib .lib-b:focus-visible,.lib input:focus-visible,.lib .lib-card:focus-visible{outline:3px solid #2667ff;outline-offset:2px}
.lib .lib-go{background:#f6b91c;color:#1c1420;min-height:50px;font-size:18px;padding:0 20px}.lib .lib-go:disabled{opacity:.45;cursor:default}.lib .lib-link{background:none;color:#1747c4;padding:0 10px}.lib .lib-link:hover{background:#1747c414}
.lib-moods{display:flex;flex-wrap:wrap;gap:6px}.lib .lib-moods .lib-b[aria-pressed=true]{background:#17213b;color:#fff}
.lib .lib-sel{display:none;width:100%;min-height:48px;font:700 17px/1.2 var(--ui);border:2px solid #17213b2e;border-radius:9px;background:#fff;color:#17213b;padding:8px 12px}.lib .lib-sel:focus-visible{outline:3px solid #2667ff;outline-offset:1px}
.lib-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:10px}
.lib .lib-card{width:100%;height:100%;min-height:92px;display:grid;grid-template-columns:56px minmax(0,1fr);gap:4px 14px;align-content:center;align-items:center;text-align:left;font:500 16px/1.3 var(--ui);padding:12px 14px;background:#fff;color:#17213b;border:2px solid #17213b2e;border-radius:12px;cursor:pointer;margin:0;transition:transform .2s}
.lib .lib-card:hover{border-color:#17213b}.lib .lib-card:active{transform:scale(.98)}.lib-card i{width:56px;height:56px;border-radius:12px;padding:7px;background:var(--lc);display:block}.lib-card svg{width:100%;height:100%;display:block}.lib-card b{display:block;font-size:19px;line-height:1.15;font-weight:800}.lib-card span span{display:block;color:#4a546d;margin-top:3px}
.lib-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}.lib-about{color:#4a546d}
.lib-qs{border-bottom:1px solid #17213b2e}.lib-q{border-top:1px solid #17213b2e;padding:10px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:start}
.lib .lib-q label{display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;cursor:pointer;padding:8px 0;margin:0;font-weight:500}.lib .lib-q input{width:24px;height:24px;min-height:0;margin:0;padding:0;accent-color:#17213b}.lib-q label b{font-weight:700;overflow-wrap:anywhere}.lib-q label:has(input:not(:checked)) b{font-weight:500;color:#4a546d}
.lib-o{display:block;color:#4a546d}.lib-t{display:flex;align-items:center}
.lib-a{grid-column:1/-1;margin-left:36px!important;background:#dff3e6;color:#123a24;border-radius:10px;padding:9px 14px!important}.lib-a b{font-weight:800}.lib-a span{display:block}
.lib-foot{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--lib,#fff);padding:12px 0;z-index:1;box-shadow:0 40px 0 var(--lib,#fff)}.lib-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(max-width:560px){.lib .lib-moods{display:none}.lib .lib-sel{display:block}.lib-q{grid-template-columns:minmax(0,1fr)}.lib-t{margin-left:26px}.lib .lib-moods .lib-b{padding:0 12px}.lib-foot .lib-go{flex:1 1 100%;justify-content:center}}
@media(max-height:480px){.lib-foot{position:static}}
@media(prefers-reduced-motion:reduce){.lib .lib-card{transition:none}}
`;
function dress(){if(!document.getElementById('lib-css')){const s=document.createElement('style');s.id='lib-css';s.textContent=CSS;document.head.append(s)}}
const COLOURS=['#93cfea','#b7c9f7','#f49ab4','#8fd3a6','#c3b4f0','#ffb27d','#9be3d4','#d8c79a'];
// The colour behind the chooser, for the strip its button stands on
function ground(root){for(let e=root;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c&&!/^(transparent|rgba\(.*, 0\))$/.test(c)){root.style.setProperty('--lib',c);return}}}
const tint=p=>COLOURS[p.c%COLOURS.length],counted=n=>`${n} ${n===1?'question':'questions'}`;
// What can be seen of a question before its answer is asked for
function gist(q){
  const x=q.x||{};let l=[],t=q.t;
  if(q.o)l=q.o;
  else if(x.secret&&q.y!=='knows'&&q.y!=='fib')l=[LEVELS[q.lv||2]];
  else if(q.y==='rather'||q.y==='knows')l=x.o||[];
  else if(q.y==='truth')l=x.w||[];
  else if(q.y==='odd'||q.y==='order')l=sorted((x.l||[]).map(o=>o.t));
  else if(q.y==='pairs'||q.y==='higher')l=(x.l||[]).map(o=>o.a||o.t);
  else if(q.y==='sort')l=(x.g||[]).map(g=>g.n);
  else if(q.y==='wall')l=sorted((x.g||[]).flatMap(g=>g.l));
  else if(q.y==='clues')l=(x.l||[]).slice(0,1).map(o=>o.t);
  else if(q.y==='vowels'||q.y==='first'){try{l=[QZ.kindOf(q).ask(q).s]}catch{}}
  else if(q.y==='jumble'){try{l=[QZ.kindOf(q).ask(q).w.map(w=>w.join('')).join(' ')]}catch{}}
  return{t,l};
}
// The answer in words
function answer(q){if(!q.y)return q.a||'';try{return QZ.kindOf(q).words(q)||''}catch{return q.a||''}}
const sorted=l=>[...l].sort((a,b)=>a<b?-1:1);

// Draws the chooser in a box and calls done(round) with a round ready for a quiz: {id, name, art, c, show, rules, q}
// o.add: the words on the button. o.n: how many questions to start with. o.title: the heading. o.only(pack): which ones to offer. Gives {stop()}
function pick(box,done,o={}){
  dress();const root=document.createElement('div');root.className='lib';box.replaceChildren(root);ground(root);
  let mood=o.mood||'',from='',state=null,turn=0;
  const say=t=>{const s=root.querySelector('.lib-sr');if(s)s.textContent=t},head=()=>root.querySelector('h2').focus({preventScroll:true});
  const up=()=>{for(let e=root;e;e=e.parentElement)if(e.scrollTop)e.scrollTop=0};
  function cards(focus){
    state=null;turn++;const all=packs().filter(p=>!o.only||o.only(p)),l=all.filter(p=>!mood||p.mood===mood),MOODS_=MOODS.filter(([k])=>all.some(p=>p.mood===k));
    root.innerHTML=`<h2 tabindex="-1">${esc(o.title||'Ready-made rounds')}</h2><div class="lib-moods" role="group" aria-label="Show">${[['','Everything'],...MOODS_].map(([k,t])=>`<button type="button" class="lib-b" data-mood="${k}" aria-pressed="${k===mood}">${t}</button>`).join('')}</div><select class="lib-sel" aria-label="Show">${[['','Everything'],...MOODS_].map(([k,t])=>`<option value="${k}" ${k===mood?'selected':''}>${t}</option>`).join('')}</select>
<ul class="lib-cards">${l.map(p=>`<li><button type="button" class="lib-card" data-pack="${p.id}" style="--lc:${tint(p)}"><i>${art(p.art)}</i><span><b>${esc(p.name)}</b><span>${esc(p.line)}</span></span></button></li>`).join('')}</ul><p class="lib-sr" role="status"></p>`;
    if(focus){const b=root.querySelector(`[data-pack="${from}"]`);if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}else head()}
  }
  async function open(id){
    const mine=++turn,p=PACKS.find(p=>p.id===id);from=id;
    const top=`<div class="lib-top"><button type="button" class="lib-b" data-back>All rounds</button></div><h2 tabindex="-1">${esc(p.name)}</h2>`;
    root.innerHTML=`${top}<p role="status">Getting the questions…</p>`;up();head();
    try{const w=await load(id);if(mine!==turn)return;const l=some(w.q,w.q.length),n=Math.min(o.n||10,l.length),on=some(l.slice(),n);state={p:w,on,off:on.map(()=>false),spare:l.filter(q=>!on.includes(q)),shown:new Set(),opened:new Set()};draw(true)}
    catch{if(mine===turn){root.innerHTML=`${top}<p role="status">They didn’t load. Check your connection and try again.</p><div><button type="button" class="lib-b lib-go" data-pack="${id}">Try again</button></div>`;root.querySelector('.lib-go').focus()}}
  }
  const row=(q,i)=>{const g=gist(q),a=answer(q),open=state.shown.has(q),more=a||q.n;return `<li class="lib-q" data-i="${i}"><label><input type="checkbox" ${state.off[i]?'':'checked'}><span><b>${esc(g.t)}</b>${g.l.length?`<span class="lib-o">${g.l.map(esc).join(' · ')}</span>`:''}</span></label><div class="lib-t">${more?`<button type="button" class="lib-b lib-link" data-show aria-expanded="${open}" aria-label="${open?'Cover':'Show'} the answer to question ${i+1}">${open?'Cover it':'Answer'}</button>`:''}${state.spare.length?`<button type="button" class="lib-b lib-link" data-swap aria-label="Swap question ${i+1} for another">Swap</button>`:''}</div>${open?`<p class="lib-a"><b>${esc(a)}</b>${q.n?`<span>${esc(q.n)}</span>`:''}</p>`:''}</li>`};
  function foot(){const n=state.off.filter(x=>!x).length,b=root.querySelector('[data-add]');b.disabled=!n;b.textContent=n?o.add?o.add(n):`Add ${n===1?'this question':`these ${n} questions`}`:'Choose at least one';}
  function draw(first){
    const {p,on,spare,shown}=state,any=on.some(q=>answer(q)||q.n),all=on.every(q=>shown.has(q)||!(answer(q)||q.n)),levels=[...new Set(on.map(q=>q.lv||2))].sort();
    root.innerHTML=`<div class="lib-top"><button type="button" class="lib-b" data-back>All rounds</button></div><h2 tabindex="-1">${esc(p.name)}</h2><p class="lib-about">${esc(p.who)} About ${p.mins} minutes for ${Math.min(10,p.n)}. ${levels.length>1?`${LEVELS[levels[0]]} to ${LEVELS[levels.at(-1)].toLowerCase()}.`:`${LEVELS[levels[0]]}.`}</p>
${any?`<div class="lib-top">${o.covers?'<p class="lib-about">Their answers stay covered.</p>':''}<button type="button" class="lib-b" data-all aria-pressed="${all}">${all?'Cover the answers':'Show the answers'}</button></div>`:''}
<ol class="lib-qs">${on.map(row).join('')}</ol>${spare.length?`<div><button type="button" class="lib-b" data-more>Show ${spare.length===1?'one more':`the other ${spare.length}`}</button></div>`:''}
<div class="lib-foot"><button type="button" class="lib-b lib-go" data-add></button></div><p class="lib-sr" role="status"></p>`;
    foot();if(first){up();head()}
  }
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset,i=+b.closest('.lib-q')?.dataset.i;
    const again=s=>{draw();root.querySelector(s)?.focus({preventScroll:true})};
    if('mood'in d){mood=d.mood;cards();root.querySelector(`[data-mood="${mood}"]`).focus();say(`${root.querySelectorAll('.lib-card').length} rounds`)}
    else if(d.pack)open(d.pack);
    else if('back'in d){cards(true)}
    else if('show'in d){const q=state.on[i];state.shown.has(q)?state.shown.delete(q):(state.shown.add(q),state.opened.add(q));again(`[data-i="${i}"] [data-show]`);if(state.shown.has(q))say(`${answer(q)}. ${q.n||''}`)}
    else if('swap'in d){const q=state.on[i],n=state.spare.shift();state.spare.push(q);state.shown.delete(q);state.on[i]=n;state.off[i]=false;again(`[data-i="${i}"] [data-swap]`);say(`Now: ${[gist(n).t,...gist(n).l].join(', ')}`)}
    else if('all'in d){const every=b.getAttribute('aria-pressed')!=='true';state.shown=new Set(every?state.on:[]);if(every)state.on.forEach(q=>state.opened.add(q));again('[data-all]')}
    else if('more'in d){const k=state.on.length;state.on.push(...state.spare);state.off.push(...state.spare.map(()=>false));state.spare=[];again(`[data-i="${k}"] input`);say(counted(state.on.length))}
    else if('add'in d){const l=state.on.filter((q,k)=>!state.off[k]);if(l.length)done(round(state.p,l,state.opened),state.p)}
  };
  root.onchange=e=>{if(e.target.matches('.lib-sel')){mood=e.target.value;cards();root.querySelector('.lib-sel').focus();return}const i=e.target.closest('.lib-q')?.dataset.i;if(i!==undefined&&state){state.off[i]=!e.target.checked;foot()}};
  cards();if(root.closest('dialog'))head();
  return{stop(){turn++;root.remove()}};
}
// Draws the whole quizzes in a box and calls done(quiz) with one that is ready to be made. The last card offers the same ones with other questions
function pickQuiz(box,done,o={}){
  dress();const root=document.createElement('div');root.className='lib';box.replaceChildren(root);let busy=false,again=false;
  const card=(k,v,z,i)=>`<li><button type="button" class="lib-card" data-${k}="${v}" style="--lc:${tint({c:i})}"><i>${art(z.art)}</i><span><b>${esc(z.title)}</b><span>${esc(z.line)}</span>${z.mins?`<span>About ${z.mins} minutes, ${z.rounds.length} rounds</span>`:''}</span></button></li>`;
  const draw=focus=>{
    const l=quizzes();root.innerHTML=`${again?'<div class="lib-top"><button type="button" class="lib-b" data-back>All quizzes</button></div>':''}<h2 tabindex="-1">${esc(again?'Something else':o.title||'Ready-made quizzes')}</h2>${again?'<p class="lib-about">The same shapes, with other questions drawn at random. They’re different every time.</p>':''}<ul class="lib-cards">${l.map((z,i)=>card('quiz',z.id,z,i)).join('')}${again?'':card('again','1',{art:14,title:'Something else',line:'Any of these with other questions, for when you’ve played it'},l.length)}</ul><p role="status"></p>`;
    if(focus){const e=root.querySelector(focus);e.focus({preventScroll:true});e.scrollIntoView({block:again?'start':'center'})}
  };
  root.onclick=async e=>{
    const b=e.target.closest('button');if(!b||busy)return;if('again'in b.dataset){again=true;return draw('h2')}if('back'in b.dataset){again=false;return draw('[data-again]')}
    busy=true;const s=root.querySelector('[role=status]'),id=b.dataset.quiz;s.textContent='Putting it together…';
    try{const z=await make(id,'',again);s.textContent='';if(root.isConnected)done(z,QUIZZES.find(x=>x.id===id))}catch{s.textContent='It didn’t load. Check your connection and try again.'}busy=false;
  };
  draw();if(root.closest('dialog'))root.querySelector('h2').focus({preventScroll:true});
  return{stop(){root.remove()}};
}
QZ.library={gist,other,packOf,get packs(){return packs()},packsOn:packs,every:PACKS,seasonal:id=>!!PACKS.find(p=>p.id===id)?.days,get quizzes(){return quizzes()},moods:MOODS,load,pick,pickQuiz,make,questions};
}
