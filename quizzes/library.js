// Ready-made rounds and quizzes. Each pack is a file of its own, library-ID.json, fetched when it is chosen
{
const {esc,art}=QZ;
const MOODS=[['all','For everyone'],['kids','Children'],['brainy','Brainy'],['silly','Silly'],['know','Get to know each other'],['world','Around the world'],['music','Music and sound'],['feet','Up on your feet']];
const LEVELS=['','Easy','Medium','Hard'];
// n: how many questions. mins: how long ten of them take, or all where there are fewer. kinds: the kinds of question in it. art: its picture. c: its colour
const PACKS=[
{id:'warm',name:'Nice and easy',line:'Quick ones to get everybody going',who:'Good first round for any age.',mood:'all',n:12,mins:10,kinds:['choice'],art:14,c:0,show:'each'},
{id:'fingers',name:'Fingers on buzzers',line:'Quick questions. First to buzz answers out loud',who:'For any group. The quizmaster listens to the answers.',mood:'all',n:15,mins:8,kinds:['buzzer'],art:19,c:4},
{id:'mixed',name:'A bit of everything',line:'Some you’ll know, some you’ll argue about',who:'For any group.',mood:'all',n:14,mins:10,kinds:['text'],art:15,c:1},
{id:'tf',name:'True or false',line:'They sound wrong. Some of them are',who:'For any group, and anyone can win.',mood:'all',n:15,mins:10,kinds:['truth'],art:14,c:3},
{id:'food',name:'Food and drink',line:'From guacamole to Bombay duck',who:'For anyone who eats.',mood:'all',n:14,mins:10,kinds:['text','choice'],art:0,c:5},
{id:'animals',name:'Animals',line:'Vixens, wombats and a well-read parliament of owls',who:'For any group.',mood:'all',n:14,mins:10,kinds:['text','choice'],art:1,c:7},
{id:'hownum',name:'How many, how far, when?',line:'The closest guess wins',who:'Good for mixed ages, as nobody has to know.',mood:'all',n:12,mins:10,kinds:['number'],art:19,c:2},
{id:'order',name:'Put them in order',line:'Smallest, oldest, hottest, furthest',who:'Good for talking over as a team.',mood:'all',n:12,mins:15,kinds:['order'],art:8,c:6},
{id:'odd',name:'Odd one out',line:'Three go together and one doesn’t',who:'For any group.',mood:'all',n:12,mins:10,kinds:['odd'],art:14,c:4},
{id:'match',name:'Matching pairs',line:'Geese and goslings, crisps and potato chips',who:'Good for talking over as a team.',mood:'all',n:10,mins:15,kinds:['pairs'],art:18,c:0},
{id:'sort',name:'Which is which?',line:'River or mountain? Cheese or dance?',who:'For any group, and quick.',mood:'all',n:8,mins:10,kinds:['sort'],art:14,c:1},
{id:'higher',name:'Higher or lower',line:'Is the next one higher or lower than the last?',who:'For any group, and quick.',mood:'all',n:8,mins:15,kinds:['higher'],art:8,c:5},
{id:'list',name:'Name as many as you can',line:'Planets, months, signs and the seven wonders',who:'Good for talking over as a team.',mood:'all',n:8,mins:15,kinds:['list'],art:4,c:7},
{id:'vowels',name:'Missing vowels',line:'Work out the words from what’s left',who:'For anyone who likes word games.',mood:'all',n:14,mins:10,kinds:['vowels'],art:7,c:3},
{id:'initials',name:'7 D in a W',line:'Every letter stands for a word',who:'For anyone who likes word games.',mood:'all',n:14,mins:10,kinds:['first'],art:7,c:6},
{id:'jumble',name:'Anagrams',line:'A word with its letters mixed up, and a small clue',who:'For anyone who likes word games.',mood:'all',n:12,mins:10,kinds:['jumble'],art:14,c:2},
{id:'clues',name:'Who or what am I?',line:'Four clues, from hard to easy',who:'The sooner you know, the better.',mood:'all',n:12,mins:20,kinds:['clues'],art:14,c:5},
{id:'first',name:'Which came first?',line:'The tin can or the can opener?',who:'Two answers to choose from, so anyone can guess.',mood:'all',n:12,mins:10,kinds:['choice'],art:19,c:7,show:'each'},
{id:'zoo',name:'Animal kingdom',line:'Trunks, stripes and prickles',who:'For children from about five.',mood:'kids',n:12,mins:10,kinds:['choice'],art:13,c:0,show:'each'},
{id:'school',name:'Out of school',line:'Wolves, snowflakes, sums and the Sun',who:'For children from about six.',mood:'kids',n:12,mins:10,kinds:['choice'],art:15,c:1,show:'each'},
{id:'riddles',name:'Riddles',line:'What has hands but can’t clap?',who:'For children, and for adults who claim they knew.',mood:'kids',n:12,mins:10,kinds:['text'],art:14,c:2},
{id:'brainy',name:'Hard but fair',line:'Upper Volta, odd triangles and a sea with no coast',who:'For people who say they’re not competitive.',mood:'brainy',n:14,mins:10,kinds:['text'],art:7,c:4},
{id:'science',name:'Science',line:'Planets, metals and dry ice',who:'For anyone who stayed awake in physics.',mood:'brainy',n:14,mins:10,kinds:['text','choice'],art:5,c:3},
{id:'history',name:'History',line:'Machu Picchu, Mayflower and a buried cheese',who:'For anyone who likes a long story.',mood:'brainy',n:14,mins:10,kinds:['text','choice'],art:6,c:7},
{id:'books',name:'Books and writers',line:'Detectives, sisters and a very big whale',who:'For readers.',mood:'brainy',n:14,mins:10,kinds:['text','choice'],art:7,c:5},
{id:'words',name:'Words',line:'Where they come from and what they mean',who:'For readers and crossword people.',mood:'brainy',n:14,mins:10,kinds:['choice','text'],art:7,c:1},
{id:'wall',name:'Four groups of four',line:'Sixteen words, and some could go in two places',who:'For teams that like an argument.',mood:'brainy',n:3,mins:15,kinds:['wall'],art:14,c:6},
{id:'bluff',name:'Strange but true',line:'Fill the gap in a true fact with a convincing lie',who:'For four teams or more, and good liars.',mood:'silly',n:12,mins:25,kinds:['bluff'],art:3,c:2,rules:{now:true}},
{id:'finish',name:'Finish the sentence',line:'The funniest ending wins the vote',who:'For four teams or more.',mood:'silly',n:12,mins:20,kinds:['line'],art:3,c:4,rules:{now:true}},
{id:'wyr',name:'Would you rather?',line:'A cat-sized dragon or a dragon-sized cat?',who:'For any group. No right answers, but it pays to agree with the crowd.',mood:'silly',n:14,mins:10,kinds:['rather'],art:14,c:6,rules:{now:true}},
{id:'poll',name:'What will everyone say?',line:'The most popular answer scores',who:'For four teams or more. Think like the others.',mood:'silly',n:12,mins:10,kinds:['poll'],art:18,c:1,rules:{now:true}},
{id:'likely',name:'Most likely to…',line:'Everyone votes for someone here',who:'For people who know each other.',mood:'know',n:12,mins:10,kinds:['likely'],art:18,c:2,rules:{now:true}},
{id:'knows',name:'How well do you know them?',line:'One team is asked about itself, and the rest guess',who:'For people who think they know each other.',mood:'know',n:10,mins:15,kinds:['knows'],art:18,c:4,rules:{now:true}},
{id:'fib',name:'Two truths and a fib',line:'One team tells three things, and the rest spot the fib',who:'For new friends, and for families with secrets.',mood:'know',n:5,mins:15,kinds:['fib'],art:3,c:6,rules:{now:true}},
{id:'share',name:'Tell us',line:'One question each, and no wrong answers',who:'For new friends, and old ones who never asked.',mood:'know',n:12,mins:15,kinds:['share'],art:18,c:0,rules:{now:true}},
{id:'capitals',name:'Capital cities',line:'Canberra, Kathmandu and the ones between',who:'For anyone who liked the atlas.',mood:'world',n:14,mins:10,kinds:['text'],art:9,c:3},
{id:'places',name:'Places',line:'Boots, gondolas and the deepest lake',who:'For travellers, including armchair ones.',mood:'world',n:14,mins:10,kinds:['text','choice'],art:4,c:0},
{id:'hello',name:'Hello, world',line:'Say it out loud, then name the language',who:'For friends in different countries.',mood:'world',n:13,mins:10,kinds:['choice'],art:16,c:5,show:'each'},
{id:'music',name:'Music',line:'Trombones, tutus and a tune you can’t touch',who:'For any group. No recordings needed.',mood:'music',n:14,mins:10,kinds:['text','choice'],art:10,c:4},
{id:'hum',name:'Hum that tune',line:'One team hums, and everyone else guesses',who:'For any age, in tune or not.',mood:'music',n:12,mins:15,kinds:['hum'],art:10,c:1},
{id:'noise',name:'What’s that noise?',line:'A creaky door, a kettle, a sheep with a complaint',who:'For any age. Children are better at it.',mood:'music',n:12,mins:15,kinds:['noise'],art:10,c:2},
{id:'act',name:'Act it out',line:'No words. Just pancakes, penguins and hammocks',who:'For any age.',mood:'feet',n:14,mins:20,kinds:['act'],art:18,c:7},
{id:'describe',name:'Say it without saying it',line:'Get your team through a list of words',who:'For people who talk with their hands.',mood:'feet',n:6,mins:15,kinds:['describe'],art:12,c:2},
{id:'draw',name:'Draw it',line:'One team draws, and everyone else guesses',who:'For any age. Talent only gets in the way.',mood:'feet',n:14,mins:25,kinds:['sketch'],art:14,c:3},
{id:'drawall',name:'Everybody draws',line:'The same thing, all at once, and then a vote',who:'For any age.',mood:'feet',n:10,mins:30,kinds:['draw'],art:2,c:1,rules:{now:true}},
{id:'show',name:'Show us',line:'Find it, fetch it and hold it up',who:'For homes with cameras on, and plenty of clutter.',mood:'feet',n:12,mins:20,kinds:['show'],art:2,c:5,rules:{now:true}},
{id:'hunt',name:'Treasure hunt',line:'Find it at home and hold it up. First one scores',who:'For homes with cameras on. Children are quickest.',mood:'feet',n:12,mins:15,kinds:['hunt'],art:16,c:0,rules:{now:true}},
{id:'dares',name:'Dares',line:'Small ones. Nobody gets hurt',who:'For any age, and most can be done sitting down.',mood:'feet',n:12,mins:15,kinds:['dare'],art:15,c:6,rules:{now:true}},
];
const packs=()=>PACKS.filter(p=>p.kinds.every(known));
const known=y=>y==='text'||y==='choice'||!QZ.kinds||QZ.kinds().some(k=>k.id===y);
const copy=o=>JSON.parse(JSON.stringify(o)),mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};

// ---- Fetching a pack, once for each page
const got=new Map();
function load(id){
  const p=PACKS.find(p=>p.id===id);if(!p)return Promise.reject(new Error('no pack '+id));
  if(!got.has(id)){
    const w=fetch(`library-${id}.json?v=ca1d55cb36`).then(r=>{if(!r.ok)throw new Error('pack '+r.status);return r.json()}).then(o=>o.q.filter(q=>!q.y||known(q.y)));
    got.set(id,w);w.catch(()=>got.delete(id));
  }
  return got.get(id).then(q=>({...p,q:copy(q)}));
}
// A question as a quiz keeps it
const clean=q=>{const o={t:'',a:'',n:'',...copy(q)};delete o.lv;if(o.y)o.a=answer(o);return o};
// A round made from a pack's questions
const round=(p,q)=>({...QZ.blankR(0),name:p.name,art:p.art,c:p.c,show:p.show||(p.rules?'each':'theme'),...(p.rules?{rules:copy(p.rules)}:{}),q:q.map(clean)});
// n questions for a word, a pack or a mood, easiest first
async function questions(topic,n=10,most=3){
  const w=String(topic||'').toLowerCase().trim(),of=p=>[p.id,p.name,p.mood,p.line].join(' ').toLowerCase();
  const exact=packs().filter(p=>p.id===w||p.mood===w||p.name.toLowerCase()===w),l=exact.length?exact:packs().filter(p=>of(p).includes(w));
  const all=(await Promise.all(l.map(p=>load(p.id)))).flatMap(p=>p.q).filter(q=>(q.lv||2)<=most);
  return some(all,n).map(clean);
}
const some=(l,n)=>mix(l).slice(0,n).map((q,i)=>[q,i]).sort((a,b)=>(a[0].lv||2)-(b[0].lv||2)||a[1]-b[1]).map(x=>x[0]);

// ---- Whole quizzes. rounds: [pack, how many questions, hardest level, what is different]. set: the quiz's settings. order: its running order, with rounds by number
const QUIZZES=[
{id:'family',mins:55,title:'The family quiz',line:'Something for the six-year-old, and something for whoever knows everything',who:'A family of mixed ages',art:18,theme:'party',set:{answers:'phones',cams:true,joker:true,interval:{on:true,title:'Interval',mins:5,pic:'tea',lines:['Kettle on.','{Time} means {time}!']},intro:{on:true,top:'The family'}},rounds:[['warm',6],['zoo',5,1,{name:'Children first'}],['act',4,2],['tf',6],['noise',3,1],['mixed',6,2]],order:[{k:'intro'},{k:'round',r:0},{k:'round',r:1},{k:'answers',r:[0,1]},{k:'scores'},{k:'round',r:2},{k:'interval',title:'Interval',mins:5,pic:'tea',lines:['Kettle on.','{Time} means {time}!']},{k:'round',r:3},{k:'round',r:4},{k:'round',r:5},{k:'answers',r:[3,5]},{k:'scores'},{k:'win'}]},
{id:'apart',mins:50,title:'Far apart',line:'For friends in several countries, with everyone’s cameras on',who:'Friends far apart',art:4,theme:'space',set:{answers:'phones',cams:true,sides:'people',intro:{on:false}},rounds:[['hello',5],['share',3],['places',6],['finish',4],['hownum',5],['wyr',4]],order:[{k:'round',r:0},{k:'round',r:1},{k:'round',r:2},{k:'answers',r:[0,2]},{k:'scores'},{k:'round',r:3},{k:'round',r:4},{k:'answers',r:[4]},{k:'round',r:5},{k:'scores'},{k:'win'}]},
{id:'office',mins:30,title:'Half an hour at work',line:'Mixes everyone into teams, and runs itself',who:'An office',art:9,theme:'classic',set:{answers:'phones',cams:true,sides:'mix',talk:{team:true},auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false}},rounds:[['warm',5,2,{name:'Warm-up',rules:{now:true}}],['tf',7,3,{rules:{now:true,secs:20}}],['odd',6,3,{rules:{now:true,secs:25}}],['hownum',5,3,{rules:{now:true,secs:30}}],['finish',3]],order:[{k:'round',r:0},{k:'round',r:1},{k:'scores'},{k:'round',r:2},{k:'round',r:3},{k:'round',r:4},{k:'scores'},{k:'win'}]},
{id:'kids',mins:40,title:'The children’s quiz',line:'Animals, noises, drawing and running about',who:'Children from about five',art:13,theme:'summer',set:{answers:'phones',cams:true,interval:{on:false},intro:{on:true,quiet:[],names:['Children','and grown-ups'],late:'',top:'The children’s',n:'0',what:'Boring bits',end:'Ready, steady…'}},rounds:[['zoo',6,1,{rules:{now:true}}],['noise',3,1],['school',6,2,{rules:{now:true}}],['hunt',3,1],['draw',3,1]],order:[{k:'intro'},{k:'round',r:0},{k:'round',r:1},{k:'scores'},{k:'round',r:2},{k:'round',r:3},{k:'round',r:4},{k:'scores'},{k:'win'}]},
{id:'twenty',mins:20,title:'Two homes, twenty minutes',line:'Runs itself, so nobody has to be quizmaster',who:'Two homes and not much time',art:19,theme:'pub',set:{answers:'phones',cams:true,auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false},win:{on:true}},rounds:[['warm',5,2,{rules:{now:true}}],['tf',6,3,{rules:{now:true}}],['order',4,2,{rules:{now:true}}],['first',5,3,{rules:{now:true}}]],order:[{k:'round',r:0},{k:'round',r:1},{k:'scores'},{k:'round',r:2},{k:'round',r:3},{k:'scores'},{k:'win'}]},
{id:'sofa',mins:15,title:'Two on a sofa',line:'Fifteen minutes, everyone for themselves, and it runs itself',who:'Two people, or a few',art:15,theme:'summer',set:{answers:'phones',cams:false,sides:'people',auto:{on:true,read:6,think:25,tell:9},intro:{on:false},interval:{on:false}},rounds:[['first',4,3,{rules:{now:true}}],['hownum',4,3,{rules:{now:true}}],['tf',5,3,{rules:{now:true}}]],order:[{k:'round',r:0},{k:'round',r:1},{k:'round',r:2},{k:'scores'},{k:'win'}]},
{id:'party',mins:60,title:'The big one',line:'An hour with an interval, a joker each and points for speed',who:'A big party',art:8,theme:'seventies',set:{answers:'phones',cams:true,joker:true,intro:{on:true,top:'The big'}},rounds:[['warm',6,2,{name:'Fingers on phones',rules:{now:true,secs:20,speed:true}}],['food',6],['hum',4,2],['music',6],['bluff',3],['act',3,2],['tf',7,3,{name:'Last team standing',rules:{now:true,secs:20,out:true}}]],order:[{k:'intro'},{k:'round',r:0},{k:'round',r:1},{k:'answers',r:[1]},{k:'scores'},{k:'round',r:2},{k:'round',r:3},{k:'answers',r:[3]},{k:'interval',title:'Interval',mins:7,pic:'tea',lines:['Fill your glasses.','{Time} means {time}!']},{k:'round',r:4},{k:'round',r:5},{k:'scores'},{k:'round',r:6},{k:'scores'},{k:'win'}]},
{id:'clever',mins:50,title:'Hard but fair',line:'For people who read the footnotes. Teams bet on their answers in the last round',who:'A brainy lot',art:7,theme:'classic',set:{answers:'phones',cams:true,joker:true,intro:{on:false}},rounds:[['brainy',7],['history',7],['clues',3,3],['science',7],['wall',1,3],['books',5,3,{name:'Books, with a bet',rules:{stake:true}}]],order:[{k:'round',r:0},{k:'round',r:1},{k:'answers',r:[0,1]},{k:'scores'},{k:'round',r:2},{k:'interval',title:'Interval',mins:5,pic:'tea',lines:['No looking anything up.','{Time} means {time}!']},{k:'round',r:3},{k:'round',r:4},{k:'answers',r:[3,4]},{k:'scores'},{k:'round',r:5},{k:'scores'},{k:'win'}]},
{id:'silly',mins:35,title:'Nothing serious',line:'Hardly a fact in it',who:'Anyone in the mood',art:2,theme:'halloween',set:{answers:'phones',cams:true,intro:{on:false},interval:{on:false}},rounds:[['wyr',5],['finish',4],['hum',3,2],['bluff',3],['dares',4]],order:[{k:'round',r:0},{k:'round',r:1},{k:'scores'},{k:'round',r:2},{k:'round',r:3},{k:'round',r:4},{k:'scores'},{k:'win'}]},
];
const quizzes=()=>QUIZZES.filter(z=>z.rounds.every(([id])=>packs().some(p=>p.id===id)));
async function make(id,title){
  const s=QUIZZES.find(z=>z.id===id),z=QZ.blank(title||s.title,s.theme),set=copy(s.set||{}),T=10;
  for(const [k,v] of Object.entries(set))z[k]=v&&typeof v==='object'&&!Array.isArray(v)&&z[k]&&typeof z[k]==='object'?{...z[k],...v}:v;
  z.rounds=(await Promise.all(s.rounds.map(async([id,n,most,x],i)=>{const p=await load(id);return{...round(p,some(p.q.filter(q=>(q.lv||2)<=(most||3)),n)),c:i%T,...(x?.rules?{show:'each'}:{}),...copy(x||{})}})));
  if(s.order)z.order=copy(s.order).map(e=>e.k==='round'?{k:'round',id:z.rounds[e.r].id}:e.k==='answers'?{k:'answers',ids:e.r.map(r=>z.rounds[r].id)}:e.k==='interval'||e.k==='note'?{id:QZ.id(),...e}:e);
  return z;
}

// ---- The chooser
const CSS=`
.lib{display:grid;gap:14px;font:500 17px/1.4 Gabarito,"Trebuchet MS",sans-serif;color:#17213b;text-align:left}.lib *{box-sizing:border-box;min-width:0}.lib [hidden]{display:none!important}
.lib :is(h2,h3,p,ul,ol){margin:0;padding:0;border:0}.lib :is(ul,ol){list-style:none}.lib h2{font-size:28px;line-height:1.1;font-weight:800}.lib h2:focus{outline:0}
.lib .lib-b{font:700 16px/1.15 Gabarito,"Trebuchet MS",sans-serif;min-height:44px;padding:0 14px;border:0;border-radius:8px;background:#17213b17;color:#17213b;cursor:pointer;display:inline-flex;align-items:center;gap:8px;margin:0;width:auto}
.lib .lib-b:focus-visible,.lib input:focus-visible,.lib .lib-card:focus-visible{outline:3px solid #2667ff;outline-offset:2px}
.lib .lib-go{background:#f6b91c;color:#1c1420;min-height:50px;font-size:18px;padding:0 20px}.lib .lib-go:disabled{opacity:.45;cursor:default}.lib .lib-link{background:none;color:#1747c4;padding:0 10px}.lib .lib-link:hover{background:#1747c414}
.lib-moods{display:flex;flex-wrap:wrap;gap:6px}.lib .lib-moods .lib-b[aria-pressed=true]{background:#17213b;color:#fff}
.lib .lib-sel{display:none;width:100%;min-height:48px;font:700 17px/1.2 Gabarito,"Trebuchet MS",sans-serif;border:2px solid #17213b2e;border-radius:9px;background:#fff;color:#17213b;padding:8px 12px}.lib .lib-sel:focus-visible{outline:3px solid #2667ff;outline-offset:1px}
.lib-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:10px}
.lib .lib-card{width:100%;height:100%;min-height:92px;display:grid;grid-template-columns:56px minmax(0,1fr);gap:4px 14px;align-content:center;align-items:center;text-align:left;font:500 16px/1.3 Gabarito,"Trebuchet MS",sans-serif;padding:12px 14px;background:#fff;color:#17213b;border:2px solid #17213b2e;border-radius:12px;cursor:pointer;margin:0;transition:transform .2s}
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
    try{const w=await load(id);if(mine!==turn)return;const l=some(w.q,w.q.length),n=Math.min(o.n||10,l.length),on=some(l.slice(),n);state={p:w,on,off:on.map(()=>false),spare:l.filter(q=>!on.includes(q)),shown:new Set()};draw(true)}
    catch{if(mine===turn){root.innerHTML=`${top}<p role="status">They didn’t load. Check your connection and try again.</p><div><button type="button" class="lib-b lib-go" data-pack="${id}">Try again</button></div>`;root.querySelector('.lib-go').focus()}}
  }
  const row=(q,i)=>{const g=gist(q),a=answer(q),open=state.shown.has(q),more=a||q.n;return `<li class="lib-q" data-i="${i}"><label><input type="checkbox" ${state.off[i]?'':'checked'}><span><b>${esc(g.t)}</b>${g.l.length?`<span class="lib-o">${g.l.map(esc).join(' · ')}</span>`:''}</span></label><div class="lib-t">${more?`<button type="button" class="lib-b lib-link" data-show aria-expanded="${open}" aria-label="${open?'Cover':'Show'} the answer to question ${i+1}">${open?'Cover it':'Answer'}</button>`:''}${state.spare.length?`<button type="button" class="lib-b lib-link" data-swap aria-label="Swap question ${i+1} for another">Swap</button>`:''}</div>${open?`<p class="lib-a"><b>${esc(a)}</b>${q.n?`<span>${esc(q.n)}</span>`:''}</p>`:''}</li>`};
  function foot(){const n=state.off.filter(x=>!x).length,b=root.querySelector('[data-add]');b.disabled=!n;b.textContent=n?o.add?o.add(n):`Add ${n===1?'this question':`these ${n} questions`}`:'Choose at least one';}
  function draw(first){
    const {p,on,spare,shown}=state,any=on.some(q=>answer(q)||q.n),all=on.every(q=>shown.has(q)||!(answer(q)||q.n)),levels=[...new Set(on.map(q=>q.lv||2))].sort();
    root.innerHTML=`<div class="lib-top"><button type="button" class="lib-b" data-back>All rounds</button></div><h2 tabindex="-1">${esc(p.name)}</h2><p class="lib-about">${esc(p.who)} About ${p.mins} minutes for ${Math.min(10,p.n)}. ${levels.length>1?`${LEVELS[levels[0]]} to ${LEVELS[levels.at(-1)].toLowerCase()}.`:`${LEVELS[levels[0]]}.`}</p>
${any?`<div class="lib-top"><button type="button" class="lib-b" data-all aria-pressed="${all}">${all?'Cover the answers':'Show the answers'}</button></div>`:''}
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
    else if('show'in d){const q=state.on[i];state.shown.has(q)?state.shown.delete(q):state.shown.add(q);again(`[data-i="${i}"] [data-show]`);if(state.shown.has(q))say(`${answer(q)}. ${q.n||''}`)}
    else if('swap'in d){const q=state.on[i],n=state.spare.shift();state.spare.push(q);state.shown.delete(q);state.on[i]=n;state.off[i]=false;again(`[data-i="${i}"] [data-swap]`);say(`Now: ${[gist(n).t,...gist(n).l].join(', ')}`)}
    else if('all'in d){const every=b.getAttribute('aria-pressed')!=='true';state.shown=new Set(every?state.on:[]);again('[data-all]')}
    else if('more'in d){const k=state.on.length;state.on.push(...state.spare);state.off.push(...state.spare.map(()=>false));state.spare=[];again(`[data-i="${k}"] input`);say(counted(state.on.length))}
    else if('add'in d){const l=state.on.filter((q,k)=>!state.off[k]);if(l.length)done(round(state.p,l),state.p)}
  };
  root.onchange=e=>{if(e.target.matches('.lib-sel')){mood=e.target.value;cards();root.querySelector('.lib-sel').focus();return}const i=e.target.closest('.lib-q')?.dataset.i;if(i!==undefined&&state){state.off[i]=!e.target.checked;foot()}};
  cards();if(root.closest('dialog'))head();
  return{stop(){turn++;root.remove()}};
}
// Draws the whole quizzes in a box and calls done(quiz) with one that is ready to be made
function pickQuiz(box,done,o={}){
  dress();const root=document.createElement('div');root.className='lib';box.replaceChildren(root);let busy=false;
  root.innerHTML=`<h2 tabindex="-1">${esc(o.title||'Ready-made quizzes')}</h2><ul class="lib-cards">${quizzes().map((z,i)=>`<li><button type="button" class="lib-card" data-quiz="${z.id}" style="--lc:${tint({c:i})}"><i>${art(z.art)}</i><span><b>${esc(z.title)}</b><span>${esc(z.line)}</span><span>About ${z.mins} minutes, ${z.rounds.length} rounds</span></span></button></li>`).join('')}</ul><p role="status"></p>`;
  root.onclick=async e=>{
    const b=e.target.closest('[data-quiz]');if(!b||busy)return;busy=true;const s=root.querySelector('[role=status]');s.textContent='Putting it together…';
    try{const z=await make(b.dataset.quiz);s.textContent='';if(root.isConnected)done(z,QUIZZES.find(x=>x.id===b.dataset.quiz))}catch{s.textContent='It didn’t load. Check your connection and try again.'}busy=false;
  };
  if(root.closest('dialog'))root.querySelector('h2').focus({preventScroll:true});
  return{stop(){root.remove()}};
}
QZ.library={get packs(){return packs()},get quizzes(){return quizzes()},moods:MOODS,load,pick,pickQuiz,make,questions};
}
