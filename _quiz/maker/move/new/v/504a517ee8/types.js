(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='504a517ee8'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('504a517ee8'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Kinds of question. Each kind is one object that knows how a question of that kind is written, asked, answered, shown and marked.
// The pages never look inside a kind: they use the functions at the end of this file. README.md lists what an object can hold.
{
const {esc}=QZ,KINDS=new Map(),GROUPS=['Answer','Choose','Arrange','Look and listen','Everyone together','Up on your feet'];
const kind=o=>{KINDS.set(o.id,{group:'Answer',phases:['ask'],single:true,...o})};
// The kind of a question: its own `y`, or typed or multiple choice for one without
const kindOf=q=>KINDS.get(q?.y)||KINDS.get(q?.o?.length?'choice':'text');
// How far an answer has got, in kinds with more than one thing to do. left(d,v): how many of them have nothing yet. settles(d): for one that only its writer knows is finished, such as an order, ms without a touch after which it is. parts(d): how much there is to do, where left doesn't say, for the time it is given
const partsOf=(q,stage=1)=>{try{const k=kindOf(q),d=k.ask?k.ask(q,stage):{};return Math.max(1,Math.min(120,+(k.parts?k.parts(d):k.left?k.left(d,''):1)||1))}catch{return 1}},toGo=(q,v)=>{try{const k=kindOf(q);return k.left?Math.max(0,k.left(k.ask(q,1),v)||0):0}catch{return 0}};
// Whether there is no more to do: each part has something, or there is no room for more. Undefined in kinds that can't tell
const allSet=(q,v)=>{try{const k=kindOf(q),d=k.ask?k.ask(q,1):{};return k.left?!k.left(d,v):k.fills?!!k.fills(d,v):undefined}catch{return undefined}};
// How a team did in the parts of a question whose answer is known, in words' reach: {n right, of how many, no: wrong ones chosen as well, all: only all of them score, what, where, near: the words for a guess that won or didn't, at: when it was given}. q: {y,d,r} as on a screen
const fared=(q,v,me)=>{try{const k=kindOf(q);if(old(q)||!v)return null;const o={};if(k.at)o.at=k.at(q.d,v);if(k.near&&q.r)o.near=k.near(q.d,q.r,me);if(k.did&&q.r){const [n,of,no]=k.did(q.d,q.r,v);Object.assign(o,{n,of,no:no||0,all:!!q.r.all,what:k.what||'',where:k.where?.(q.r)||''})}return o}catch{return null}};
const copy=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
const old=q=>!q?.y;

// ---- Matching typed answers
// Letters that are the same letter with a mark, digits of every script, and marks that may be left out
const LIKE={ø:'o',ł:'l',ß:'ss',æ:'ae',œ:'oe',đ:'d',ð:'d',þ:'th',ı:'i',ŋ:'n',ς:'σ'};
const digits=t=>String(t??'').normalize('NFKC').replace(/[−‒–—](?=\d)/g,'-').replace(/[^\x00-\x7f]/g,c=>{if(!/\p{Nd}/u.test(c))return c;let n=0;while(n<9&&/\p{Nd}/u.test(String.fromCharCode(c.charCodeAt(0)-n-1)))n++;return n});
function plain(t){
  const s=digits(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670]/g,'').replace(/[øłßæœđðþıŋς]/g,c=>LIKE[c]).replace(/&/g,' and ').replace(/(^|\s)-(?=\d)/g,'$1 minus ').replace(/[^\p{L}\p{M}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
  return(s.replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim()||s).normalize('NFC');
}
const NUMS='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),TENS='twenty thirty forty fifty sixty seventy eighty ninety'.split(' '),BIG={hundred:100,thousand:1e3,million:1e6,billion:1e9,trillion:1e12};
const word=w=>NUMS.includes(w)?NUMS.indexOf(w):TENS.includes(w)?TENS.indexOf(w)*10+20:NaN;
// The same words without spaces, "and", or a difference between 7 and seven
const bared=l=>l.filter(w=>w!=='and').reduce((l,w)=>{const v=word(w),b=l[l.length-1];if(v>0&&v<10&&b>=20&&b<100&&b%10===0&&typeof b==='number')l[l.length-1]+=v;else l.push(Number.isNaN(v)?w:v);return l},[]);
const bare=t=>bared(plain(digits(t).replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/(\d)[.,](?=\d)/g,'$1point')).split(' ')).join('');
const roman=t=>t.split(' ').filter(w=>/^[ivxlc]+$/.test(w)).join(' ');
// Doubled letters count as one, and two letters the wrong way round as one slip
const single=t=>t.replace(/(.)\1+/gu,'$1');
// Words that differ by a letter or two and mean different things, a group to a line. Neither passes for the other
const TWINS=new Map();'north south|east west|left right|million billion trillion|monet manet|zambia gambia|granada grenada|stalactite stalagmite|niger nigeria|austria australia|slovakia slovenia|mauritius mauritania|paraguay uruguay|alexander alexandra|latitude altitude|dioxide monoxide|inhale exhale|convex concave|major minor|mother brother father|sulphate sulphite sulphide|sulfate sulfite sulfide|chlorine chloride|magnesium manganese|horse house mouse moose|green greek|crow crown|derby derry|leeds lewes|peach perch|snail snake|planet plane plant|stoat goat|trumpet crumpet|internal external|sunday monday|tuesday thursday|spring string|desert dessert|diner dinner|super supper|coma comma|later latter|holy holly|ton tonne|metal mettle|tin thin|mali malawi malta|paris pairs|rome room|venice venus|google googol|germany gemini|sauna sonar|punching pinching|hitting eating|swearing sweating|customs costumes custom costume'.split('|').forEach((l,i)=>l.split(' ').forEach(w=>TWINS.set(w,i)));
const NTH='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split(' '),sort=w=>TWINS.has(w)?TWINS.get(w):NTH.includes(w)?'nth':Number.isNaN(word(w))?null:'n';
const cut=t=>t.replace(/\b(north|south)(?=east|west)/g,'$1 ').split(' '),unlike=(a,b)=>{const x=cut(a),y=cut(b);return x.length===y.length&&x.some((w,i)=>w!==y[i]&&sort(w)!==null&&sort(w)===sort(y[i]))};
// The consonants of a word as they sound: ph and f are one, so are k, q and a hard c
const sound=t=>t.replace(/ph/g,'f').replace(/x/g,'ks').replace(/c(?=[eiy])|z/g,'s').replace(/[cq]/g,'k').replace(/[aeiouyhw]+/g,'').replace(/(.)\1+/g,'$1');
// A word as other people and other languages spell it: doubled letters, ph and f, k and c, y and i, z and s
const spelling=t=>single(t.replace(/ph/g,'f').replace(/x/g,'ks').replace(/ae|oe/g,'e').replace(/c(?=[eiy])|z/g,'s').replace(/c(?!h)|ck|q/g,'k').replace(/y/g,'i').replace(t.length>5?/th/g:/$^/,'t'));
// A word as it sounds: a list of its sounds, each a consonant or the vowels that its letters may stand for. A vowel after the first one may be any, as nobody says it clearly
const LONG={a:'A',e:'E',i:'I',o:'O',u:'U'},VOWEL=[[/^(eau)/,'OU'],[/^(eigh|aigh)/,'A'],[/^(igh)/,'I'],[/^(ough)/,'OUoQ'],[/^(augh)/,'Qa'],[/^(oar|oor|ore|our|or(?![aeiou])|aur)/,'QO'],[/^(aw|au)/,'Qo'],[/^(al(?=[kfm]))/,'Qa'],[/^(ear|eer|ier|ere)/,'E@'],[/^(air|are|eir)/,'eA'],[/^(ar(?![aeiou]))/,'aR'],[/^(er|ir|ur|yr)(?![aeiou])/,'@'],[/^(ee|ie|ei)/,'EIi'],[/^(ea)/,'Ee'],[/^(ai|ay|ey)/,'Ae'],[/^(oa|oe)/,'OU'],[/^(ow)/,'OW'],[/^(ou)/,'WUuO'],[/^(oo|ew|ue|ui|eu)/,'Uu'],[/^(oi|oy)/,'Y'],[/^(a)/,'a'],[/^(e)/,'e'],[/^(i|y)/,'i'],[/^(o)/,'o'],[/^(u)/,'uU']];
const SAID=[[/^(tch)/,'C'],[/^(ch)/,'X'],[/^(sch)/,'sk'],[/^(sh)/,'S'],[/^(ph)/,'f'],[/^(th)/,'T'],[/^(ck|cc(?![eiy]))/,'k'],[/^(dge|dg|j|gi(?=[aou])|dj)/,'J'],[/^(ti|ci|ssi|si|ce|sh)(?=(on|an|ous|al))/,'S'],[/^(sc|c)(?=[eiy])/,'s'],[/^(qu)/,'kw'],[/^(q|c)/,'k'],[/^(x)/,'ks'],[/^(gn)$/,'n'],[/^(gh)(?=(t|$))/,''],[/^(gh)/,'g'],[/^(g)(?=[eiy])/,'G'],[/^(mb|mn)$/,'m'],[/^(st)(?=(el|en)$)/,'s'],[/^(lf)$/,'f'],[/^(wh)/,'w']];
// Words that aren't said as they are written, and groups of everyday words that are said alike
const SPOKEN={yacht:'yot',colonel:'kernel',wednesday:'wensday',leicester:'lester',worcester:'wuster',gloucester:'gloster',sandwich:'sanwich',raspberry:'rasbery',christmas:'krismas',soldier:'soljer',ostrich:'ostrij',guitar:'gitar',choir:'kwire',island:'iland',isle:'ile',aisle:'ile',biscuit:'biskit',muscle:'mussel',castle:'cassel',scissors:'sizzers',pharaoh:'fairow',edinburgh:'edinbura',autumn:'autum',february:'febuary',queue:'kew',ewe:'you',shoe:'shoo',canoe:'canoo',tomb:'toom',plait:'plat',mosquito:'moskeeto',lasagne:'lazanya',champagne:'shampane',ballet:'balay',bouquet:'bookay',cafe:'cafay',penguin:'pengwin',tortoise:'tortus',recipe:'resipy',cocoa:'coco',sword:'sord',salmon:'sammon',almond:'armond',iron:'iern',lettuce:'lettis',vegetable:'vejtable',chocolate:'choclit',different:'diffrent',business:'bizness',women:'wimin',busy:'bizzy',beauty:'buty',cupboard:'cubberd',handkerchief:'hankerchif',norwich:'norridge',greenwich:'grenitch',thames:'tems',tchaikovsky:'chaikofski'};
const ALIKE=new Map();'knight night|write right rite|bear bare|muscle mussel|queue cue kew|desert dessert|pear pair pare|whale wale wail|horse hoarse|hare hair|deer dear|sea see|son sun|meat meet|steak stake|steel steal|tail tale|sail sale|male mail|plane plain|pain pane|rain reign rein|road rode rowed|rose rows|sew sow so|soul sole|flower flour|bean been|beach beech|beat beet|bee be|berry bury|blue blew|board bored|bow bough|brake break|buy by bye|ceiling sealing|cell sell|cent scent sent|cereal serial|cheep cheap|chilli chilly|cord chord|coarse course|creek creak|crews cruise|current currant|dye die|doe dough|draft draught|ewe yew you|eight ate|eye i|fair fare|feet feat|fir fur|flea flee|four for fore|gate gait|gone gon|genes jeans|great grate|groan grown|hall haul|heal heel|hear here|heard herd|hole whole|hour our|idle idol|key quay|knead need|knee nee|knew new gnu|knot not|leek leak|lead led|lessen lesson|loan lone|maize maze|mane main|mare mayor|medal meddle|missed mist|moose mousse|morning mourning|mussel muscle|nose knows|nun none|oar or ore|pause paws|peace piece|pedal peddle|peel peal|pie pi|place plaice|pole poll|pour poor paw pore|prints prince|prophet profit|read red|ring wring|role roll|root route|sauce source|saw sore soar|scene seen|sheer shear|sign sine|site sight|slay sleigh|some sum|stair stare|storey story|suite sweet|sword soared|tea tee|team teem|there their|throne thrown|tide tied|time thyme|toad towed|toe tow|vain vein|waist waste|wait weight|war wore|warn worn|way weigh whey|week weak|which witch|wine whine|wood would|yolk yoke|tyre tire|ant aunt|ball bawl|bald balled|tart tarte|ghost gost|nit knit|lynx links|mustard mustered|seal ceil|cat kat|mouse mice|goose geese|foot feet|tooth teeth|man men|woman women|child children|leaf leaves|wolf wolves|knife knives|wife wives|thief thieves|loaf loaves|shelf shelves|calf calves|half halves|ox oxen|penny pence'.split('|').forEach((l,i)=>l.split(' ').forEach(w=>ALIKE.set(w,[...(ALIKE.get(w)||[]),i])));
const sameSaid=(a,b)=>a===b||(ALIKE.get(a)||[]).some(i=>ALIKE.get(b)?.includes(i));
function sounds(w){
  w=(SPOKEN[w]||w).replace(/^(kn|gn|pn)/,'n').replace(/^spha/,'spa').replace(/ture$/,'cher').replace(/ah$/,'a').replace(/([^aeiou])le$/,'$1el').replace(/^wr/,'r').replace(/^ps/,'s').replace(/^x/,'z').replace(/^gh/,'g').replace(/^rh/,'r').replace(/^y(?=[aeiou])/,'j_').replace(/que$/,'k').replace(/gue$/,'g').replace(/([aeiou].*[^aeiou])re$/,'$1er').replace(/([^aeiou])\1/g,'$1');
  const out=[];let i=0,first=true;if(w.startsWith('j_')){out.push('y');i=2}
  while(i<w.length){
    const r=w.slice(i),v=/[aeiou]/.test(r[0])||r[0]==='y'&&i>0;
    if(v){
      if(/^e$/.test(r)&&out.length>1&&out.some(x=>x[0]==='v'))break;const [re,to]=VOWEL.find(([re])=>re.test(r)),n=re.exec(r)[1].length;let set=to;
      if(n===1){const long=LONG[r[0]==='y'?'i':r[0]];if(/^.[^aeiouwxy]es?$/.test(r)&&first)set=long;else if(/^.[^aeiouwxy][aeiouy]/.test(r))set+=long;if(r.length===1&&'ieyo'.includes(r[0]))set+=r[0]==='o'?'OU':'IE';if(r[0]==='a'&&!first||r==='a')set+='@';if(r[0]==='o')set+='u'}
      out.push('v'+set+(first?'':'*'));first=false;i+=n;
    }else{const x=SAID.find(([re])=>re.test(r));if(x){out.push(...x[1]);i+=x[0].exec(r)[1].length;if(/^(ti|ci|ssi|si|ce)/.test(r)&&x[1]==='S')out.push('v@*'),i+=/^(on|an|al)/.test(w.slice(i))?1:0}else{out.push(r[0]);i++}}
  }
  return out.filter((c,i)=>c!==out[i-1]||c[0]==='v');
}
// How unlike two sounds are, from 0 to 1. Sounds that are made in the same way, and those that the same letters stand for, are nearly the same
const NEARLY={XC:0,XS:.1,Xk:.1,XJ:.4,XT:.4,CG:.4,XG:.4,Xt:.5,SC:.4,kC:.4,sz:.1,GJ:0,Gg:0,CJ:.4,SJ:.5,TC:.4,Tt:.5,Tf:.4,fv:.6,mn:.5,dt:.7,JC:.4,SZ:.2,Ss:.5,dJ:.5,tC:.5};
const differ=(x,y)=>{if(x===y)return 0;const v=x[0]==='v',w=y[0]==='v';if(v!==w)return 1.6;if(v)return x.endsWith('*')&&y.endsWith('*')?[...x.slice(1,-1)].some(c=>y.includes(c,1))?0:.14:[...x.slice(1)].some(c=>y.includes(c,1))?0:.55;return NEARLY[x+y]??NEARLY[y+x]??1};
// Leaving a sound out: an r or an h that isn't said, a vowel nobody says clearly, a t or a d in the middle of others
const lost=(l,i)=>{const c=l[i];return c[0]==='v'?c.endsWith('*')?i===l.length-1?.5:.35:.9:c==='r'?i&&l[i-1][0]==='v'?.29:.8:c==='h'?.5:c==='w'?.6:'tdn'.includes(c)&&i&&i<l.length-1&&l[i-1][0]!=='v'&&l[i+1][0]!=='v'?.35:1};
const heard_=new Map(),heard=w=>{let l=heard_.get(w);if(!l){if(heard_.size>4000)heard_.clear();heard_.set(w,l=sounds(w.replace(/ /g,'')))}return l};
// How far apart two words sound
function off(a,b){
  const x=heard(a),y=heard(b);let p=[0];for(let j=0;j<y.length;j++)p.push(p[j]+lost(y,j));
  for(let i=0;i<x.length;i++){const c=[p[0]+lost(x,i)];for(let j=0;j<y.length;j++)c.push(Math.min(p[j]+differ(x[i],y[j]),p[j+1]+lost(x,i),c[j]+lost(y,j)));p=c}
  return p[y.length];
}
// Whether one word is another spelt as somebody hears it. The first sound has to be right, and the longer the word the more may be a little off
const alike_=(a,b)=>{if(sameSaid(a,b))return true;const y=heard(b),x=heard(a);return x.length>1&&y.length>1&&differ(x[0],y[0])<=.12&&off(a,b)<=(a.split(' ').length===b.split(' ').length?[0,0,-1,.13,.28,.42,.56,.72,.85][Math.min(8,y.length)]:.02)};
// Everyday words. One of these is never a slip for another word, unless the two sound the same
const DAILY=new Set('ale almond angle ankle ant ape app art aunt axe bach back bad ball bar basket bass bat batch bath batter bay beach beak bean bear bed bee beef beer beet bell below belt bench better bias big bike bill bird biscuit blizzard boat bolt bone book boot boss boulder bout brad brain bras brawn bread breed breeze bridge brine brisket broom brown brush built bull bun burn bus butter cake call camp can cap cape car carat card care carrot cart castle cat cattle cave chain chair chalk chase cheek cheery cheese cherry chess chest child chip church cider circle city claw clay clean clock cloth cloud clove clown coal coat coffee coin coke cold comb coo cook cool cooper copper core corn cot cough court cow crab crane cream crib cricket crow crown crumpet cube cup cut dance dare dark dart daughter deep deer desert deserve desk dickers dig dinner dish dock doctor dog doll donkey door dove drag dragon drain dram dread dream dress drill drink dross drum duck dust eager eagle ears earth east edge eel egg elbow elegant empire eyes face fall fan far farm fast feather fence field film finger fire fish flag flash flat flea fleece float flood floor flour flower flute fly fog fold food foot fork fort four fox frog frost fruit funnel fur game garden gate geese ghost giant girl glass globe gloss glove glue gnu goal goat goblin gold golf goose grain grape grass grave gravy green grey grin ground guard guest gulf hair hall ham hammer hand handel handle harbour hare harm harp harry hat head heart hedge heel hen hera herb hero hidden hill hoarse hole hone honey hook hope horn horse hose hot hotel house hum hungry hurry hurt hut ice ink ion iron irony island jacket jail jam jar jaw jelly jewel jolly judge juice jump kettle key kick king kiss kitchen kite kites kitten knee knife knight knot ladder lady lake lamb lamp land lane laugh lawn lead leaf leather leg lemon leopard let letter light lime line lion lip list lit lizard load loam loan lobster lock log lorry lot lunch magnet mail man map marble march market mars mask mass mast match meal mean meat melon metal meter mice mile milk mill mint mirror mist mitten mobster mole money monkey month moon moose mop moss mother mouse mouth mud mug mule nail name nap neat neck needle nest net new night north nose nurse nut oak oar oat oil onion orange oven owl oxen pack page pail paint pairs palm pan paper park parrot party pat path paw pay pea peach pear peel peg pen pencil pepper pet pie pier pig pigeon pillow pilot pin pink pipe pirate pit plain plan plane plate play plug plum plump pocket pole polo pond pony pool popcorn popper pot potato powder pram prince private prize pull pump puppet purse put queen queer quill quilt rabbit race rack racket raft rag rail rain rake ram ran rang rat rate reef ribbon rice ridge ring rise river road robin rock rocket rod roof room root rope rose rot row ruby rug ruin ruler run sack saddle sail sailor salad salt sand sang sauce saw scale scarf school sea seal seat seed sell send shade shadow shark sharp shed sheep sheet shelf shell shepherd sherry shield ship shirt shoe shop shore short shot shoulder show shower sick side sign silk silver sink sister skirt sky sleep sleeve slice slide slip sliver smile smoke snack snail snake snore snow soap sock socks soil son song sorry sound soup south sow space spade span spark spear spice spider spine spoon spot spring square stage stair stale stamp star steam steel stem step stick sting stir stomach stomp stone storm stove straw stream street string suck sugar suit summer sun sup swam swan sweet swim sword table tack tail tailor tan tang tank tap tape target tart taste tax taxi tea teacher team tear teeth ten tennis tents thief thread throne thumb tick ticket tide tie tier tiger tiles time tin tip toad toast tock toe toffee tomb tongs tongue took tooth top torch towel tower town toy track trail train tram trap tray tree treed trick truck trumpet trunk tube tunnel turkey turnip twig uncle valley van vanilla vase vest village vine vinegar viola violet voice wagon waiter wall wallet wand wane wasp watch water wave wax web west whale wheat wheel while whip whisk wind window wine wing winner winter wire wish witch wizard wolf wood wool word worm wrench wrist yard year yolk zeus zinc zoos'.split(' '));
const other=(a,b)=>{const x=a.split(' '),y=b.split(' ');return x.length===y.length&&x.length<3&&x.some((w,i)=>w!==y[i]&&DAILY.has(w)&&w.replace(/s$/,'')!==y[i].replace(/s$/,'')&&!sameSaid(w,y[i]))};
function near(a,b){
  if(a===b)return true;if(unlike(a,b)||other(a,b))return false;if(b.length>2&&/^[a-z ]+$/.test(a+b)&&roman(a)===roman(b)&&Math.abs(a.length-b.length)<4&&alike_(a,b))return true;if(b.length>3&&/^[a-z ]+$/.test(a+b)&&roman(a)===roman(b)&&spelling(a)===spelling(b))return true;if(b.length>6&&/^[a-z ]+$/.test(a+b)&&a.split(' ').length===b.split(' ').length&&Math.abs(a.length-b.length)<3&&roman(a)===roman(b)&&sound(a)===sound(b)&&slips(a,b)<=3)return true;
  // Another first letter makes another word
  if(a.length===b.length&&a.slice(1)===b.slice(1)&&/[a-z]/.test(b[0])&&sound(a[0])!==sound(b[0]))return false;
  const lim=b.length>9?2:b.length>4?1:0;if(!lim||Math.abs(a.length-b.length)>lim||/\d/.test(b)||roman(a)!==roman(b))return false;
  return single(a)===single(b)||slips(a,b)<=lim;
}
// How many letters are wrong, missing or extra. Two the wrong way round count as one
function slips(a,b){
  let o=null,p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],o[j-2]+1)}o=p;p=c}
  return p[b.length];
}
// Everything an answer accepts: the whole of it, each part between slashes or "or", and each without what is in brackets
const ways=a=>[...new Set([a,...String(a||'').split(/\s*\/\s*|\s+or\s+/i)].flatMap(x=>[x,String(x||'').replace(/\s*\([^)]*\)/g,'')]).map(x=>String(x||'').trim()).filter(Boolean))];
// Whether something typed matches an answer, which may give several with a slash or "or"
// A figure with its thousands marked by a full stop, as in 90.000
const dotted=/(\d)\.(?=\d{3}(?!\d))/g;
const same=(s,x)=>{const n=plain(s),m=plain(x);return n&&m?n===m||bare(s)===bare(x)||m.length>3&&bare(s)==='the'+bare(x)||/\d\.\d{3}(?!\d)/.test(s)&&bare(String(s).replace(dotted,'$1'))===bare(x):String(s).trim().toLowerCase()===x.toLowerCase()};
// One of a thing or several of it
const lone=w=>w.length<4?w:/ies$/.test(w)?w.slice(0,-3)+'y':/(o|ch|sh|x|ss)es$/.test(w)?w.slice(0,-2):/[^siu]s$/.test(w)?w.slice(0,-1):w;
const parted=t=>plain(digits(t).replace(/(\d),(?=\d{3}(?!\d))/g,'$1')).split(' ').filter(Boolean).map(lone),SMALL='of in on it is its they are was by for at from called some'.split(' ');
// The answer with words from the question around it: "80 days", "the River Seine", "six sides"
function around(s,x,t){
  const a=parted(x),q=new Set([...parted(t||''),...SMALL]);if(!a.length||a.every(w=>q.has(w)))return false;
  const l=bared(parted(s).filter(w=>a.includes(w)||!q.has(w)||!Number.isNaN(+w)||!Number.isNaN(word(w)))),b=bared(a),m=l.join(' '),n=b.join(' ');return!!m&&(m===n||!!t&&([...l].sort().join(' ')===[...b].sort().join(' ')||near(m,n)));
}
// What people say round an answer: "I think it's Rome", "Rome maybe"
const HEDGE=/^\s*(?:(?:i think|i guess|i believe|maybe|perhaps|probably|possibly|is it|it[’' ]?s|it is|could it be|that[’' ]?s|they[’' ]?re|they are|was it|it was)\s+)+|[\s,]+(?:i think|i guess|i believe|maybe|perhaps|probably)\s*$/gi,said=s=>{const t=String(s||'').replace(HEDGE,'');return t.trim()&&plain(t)?t:s};
// What people shorten at the start of a name: N Ireland, S. Korea, L Erie, St Helena
const SHORT={n:['north','northern'],nth:['north','northern'],s:['south','southern'],sth:['south','southern'],e:['east','eastern'],w:['west','western'],l:['lake'],st:['saint'],mt:['mount']},full=s=>{const m=/^\s*(nth|sth|st|mt|[nsewl])\.?\s+(\p{L}{3}.*)$/iu.exec(String(s||''));return m?SHORT[m[1].toLowerCase()].map(w=>`${w} ${m[2]}`):[]};
// t: the question's words, which may stand round the answer
const matches=(s,a,t)=>right_(s,a,t)||said(s)!==s&&right_(said(s),a,t);
const right_=(s,a,t)=>!!String(s||'').trim()&&ways(a).some(x=>same(s,x)||full(s).some(y=>same(y,x)||near(plain(y),plain(x)))||!!plain(s)&&!!plain(x)&&(near(plain(s),plain(x))||around(s,x,t)));
// Whether something that doesn't match is near enough for a person to look at: a word in common, or most of the letters
function perhaps(s,a){
  const p=t=>Array.from({length:Math.max(0,t.length-1)},(_,i)=>t.slice(i,i+2)),big=t=>t.split(' ').filter(w=>w.length>3),said=plain(String(s||'').replace(/ \((clue|step) \d+\)$/,''));
  const alike=(a,b)=>{const x=p(a),y=p(b),all=x.length+y.length;let n=0;for(const c of x){const i=y.indexOf(c);if(i>=0){n++;y.splice(i,1)}}return all?2*n/all:0};
  return ways(a).map(plain).some(a=>big(a).some(w=>big(said).includes(w))||alike(said,a)>=.6);
}
// The words of an answer that carry its meaning, each as one of its kind
const LITTLE=new Set([...SMALL,'and','to','with','per','his','her','my','your','i','you','that','this','as']),gist=t=>parted(t).filter(w=>!LITTLE.has(w)),into=(a,b)=>a.length>0&&a.every(x=>b.some(y=>near(x,y)));
// Whether something typed has the same words as an answer, in any order and with any small words round them
const sense=(s,x)=>{const a=gist(s),b=gist(x);return a.length===b.length&&into(a,b)&&into(b,a)};
// Whether something typed is enough of an answer to say which one it is: "Zeus" for the Statue of Zeus. A compass point, "new" and the like make another thing, and a first name alone says too little
const TELLING=/^(north|south|east|west|new|old|great|little|upper|lower|high|long|red|black|white|blue|green|central|big|small|second|third)(ern)?$/;
const enough=(s,a)=>{const x=gist(s);return x.some(w=>w.length>3)&&ways(a).some(w=>{const y=gist(w);return into(x,y)&&near(x[x.length-1],y[y.length-1])&&!y.some(w=>TELLING.test(w)&&!x.some(v=>near(v,w)))})};
// Whether something typed has the whole answer in it and one word more: "avocado pear" for avocado. Two answers with "or" between them are not one
const whole=(s,a)=>{const x=gist(s);return!/\bor\b|[,\/]/i.test(s)&&ways(a).some(w=>{const y=gist(w);return into(y,x)&&x.length<=y.length+1})};
// Whether something typed that doesn't match may be the answer all the same: a part of it, more than it, its initials, or much the same letters or sound. Another number or a word that means something else can't be
function close(s,a){
  const n=plain(String(s||'').replace(/ \((clue|step) \d+\)$/,'')),p=t=>Array.from({length:Math.max(0,t.length-1)},(_,i)=>t.slice(i,i+2)),figures=t=>(t.match(/\d+/g)||[]).join(' ');if(n.length<2)return false;
  const alike=(a,b)=>{const x=p(a),y=p(b),all=x.length+y.length;let k=0;for(const c of x){const i=y.indexOf(c);if(i>=0){k++;y.splice(i,1)}}return all?2*k/all:0};
  return ways(a).some(w=>{
    const m=plain(w),f=figures(n),g=figures(m),x=gist(n),y=gist(m);if(!m||unlike(n,m)||f&&g&&f!==g||roman(n)&&roman(m)&&roman(n)!==roman(m)||x.length===y.length&&x.some((w,i)=>unlike(w,y[i])))return false;
    if((into(x,y)||into(y,x))&&(x.length!==y.length||into(x,y)&&into(y,x)))return true;
    if(m.length>4&&alike(n,m)>=.6||sound(n).length>2&&sound(n)===sound(m)&&Math.abs(n.length-m.length)<4)return true;
    return!/\s/.test(n)&&m.split(' ').length>1&&m.split(' ').map(x=>x[0]).join('')===n;
  });
}
// Whether two single words begin alike and differ in how they end: French and France, Welsh and Wales. It is for a person to judge, and isn't enough to be right
// PEOPLE has the peoples whose names begin otherwise than their country's, or are too short to tell by
const PEOPLE=Object.entries({welsh:'wales',scottish:'scotland',scots:'scotland',irish:'ireland,northern ireland,republic of ireland',british:'britain,great britain,united kingdom,uk',dutch:'netherlands,holland',swiss:'switzerland',polish:'poland',pole:'poland',danish:'denmark',dane:'denmark',finnish:'finland',finn:'finland',american:'america,united states,united states of america,usa,us',burmese:'myanmar,burma'}).map(([p,l])=>[p,l.split(',')]),folk=(s,a)=>{const n=x=>plain(x).replace(/^the /,''),x=n(s),y=n(a);return PEOPLE.some(([p,l])=>[p,p+'s',p+' people'].includes(x)&&l.includes(y)||y===p&&l.includes(x))};
const stem=w=>w.replace(/[aeiouy]+/g,'*'),kin=(s,a)=>{if(ways(a).some(w=>folk(s,w)))return true;const x=gist(plain(s));return x.length===1&&ways(a).some(w=>{const y=gist(plain(w));if(y.length!==1||unlike(x[0],y[0])||x[0].length<4||y[0].length<4||x[0].length+y[0].length<9||/\d/.test(x[0]+y[0]))return false;const p=stem(x[0]),q=stem(y[0]);let n=0;while(n<p.length&&p[n]===q[n])n++;return n>=3&&x[0][0]===y[0][0]&&p.length-n<4&&q.length-n<4&&p.replace(/\*/g,'').slice(0,3)===q.replace(/\*/g,'').slice(0,3)})};
// Everything a question accepts. `or` has other ways of giving the answer, which mark it and are never shown to players
const right=q=>q?.or?`${q.a} / ${q.or}`:q?.a||'';
// A typed or buzzed question with several answers between slashes, with the first as its answer and the rest in `or`
const oneAnswer=q=>{const b=q.y==='buzzer',[a,...l]=String((b?q.x?.a:q.a)||'').split(' / ');return q.o||q.y&&!b||!l.length?q:{...q,a,or:l.join(' / '),...(b?{x:{...q.x,a}}:{})}};
// What a ready-made question is known by, wherever it is asked: a number of twenty bits made from its words, its answer and its x, as they are in its pack. What a quiz or a game adds to it changes nothing. was: the number it had before it was corrected, which it keeps
function qid(q){
  if(Number.isInteger(q.was))return q.was;
  const {tries,same,coin,who,...x}=q.x||{},a=q.y?'':right(q);if(q.y==='buzzer'&&q.or)x.a=`${x.a} / ${q.or}`;let h=2166136261;
  for(const c of JSON.stringify([q.t,a,q.o||'',q.x?x:''])){h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13}h=Math.imul(h^h>>>16,2246822507);return((h^h>>>13)>>>0)&0xfffff;
}
// Shorter ways of giving an answer that the marking would leave for a person to decide, for its writer to add if they count: "grapes" for Twelve grapes, "Burns" for Robert Burns, "BBC" for its three words. Only what says which one it is (enough), and nothing that counts already
const VAGUE=/^(major|minor|junior|senior|corporation|company|building|street|road|square|avenue|tower|palace|abbey|cathedral|union|kingdom|states|republic|nations|party|service|association|organisation|organization|islands?|mountains?|valley|national|museum|university|college|club|orchestra|awards?|games|cup|day|night|war|world|people|group|band|brothers|sisters|street|show|test|theory|law|effect|century)$/,BODY=/^(Corporation|Union|Nations|Organi[sz]ation|Association|Service|States|America|Kingdom|Agency|Party|Bank|Company|Society|Council|Fund|Club|Office|Administration|Institute|Federation|League)$/;
function also(q){
  const a=String(q?.a||'').split(' / ')[0].replace(/\s*\([^)]*\)/g,'').trim(),l=a.split(/\s+/).filter(Boolean),full=right(q),out=[];if(q?.y||q?.o?.length||l.length<2||l.length>6||a.length>60)return out;
  const lower=t=>/^[A-Z][^A-Z]*$/.test(t)&&!/^[A-Z]/.test(l[1]||'')?t[0].toLowerCase()+t.slice(1):t,put=t=>{t=t.trim();if(plain(t).length>2&&!out.some(x=>plain(x)===plain(t))&&!matches(t,full,q.t)&&!/[,;:]$/.test(t))out.push(t)};
  const bare_=l.filter(w=>Number.isNaN(word(plain(w)))&&!/^\d[\d.,]*$/.test(w)&&!BIG[plain(w)]);if(bare_.length&&bare_.length<l.length&&enough(bare_.join(' '),a))put(lower(bare_.join(' ')));
  // The last word of a name, unless it is one that says too little by itself
  const last=l[l.length-1],w=plain(last),from=/^(da|de|del|della|di|du|la|le|los|al|el)$/i.test(l[l.length-2])?l.slice(-2).join(' '):last;if(l.length<5&&!/^\d/.test(last)&&!roman(w)&&!/ and /i.test(a)&&!VAGUE.test(w)&&!DAILY.has(w)&&!(/^[a-z]/.test(last)&&DAILY.has(lone(w)))&&enough(last,a))put(from);
  const big=l.filter(w=>/^[A-Z]/.test(w));if(big.length>2&&BODY.test(big[big.length-1])&&big.length===l.filter(w=>!LITTLE.has(plain(w))).length)put(big.map(w=>w[0]).join(''));
  return out.slice(0,3);
}
// The same words with every letter and accent as they should be. Capitals, spaces and full stops may differ
const strict=t=>String(t??'').normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:"“”¿¡]/g,' ').replace(/\s+/g,' ').trim();
// Whether something typed is right by the rules of its round
const typed=(u,s,a,t)=>u?.exact?!!strict(s)&&ways(a).some(x=>strict(x)===strict(s)):matches(s,a,t);
// The words for thousands, millions and billions that people write after a figure. A lone m may also be metres or miles
const AFTER=[[1e3,/^\s*(?:thousand|k|mila|mille|mil|tausend|duizend|tusen|tusind)(?![a-z])/],[1e6,/^\s*(?:millions?|mill?|mln|mio|milioni?|millones|millionen)(?![a-z])/],[1e9,/^\s*(?:billions?|bn|mrd|mld|miliardi?)(?![a-z])/],[1e12,/^\s*trillions?(?![a-z])/]];
// The numbers that something typed may mean, the likeliest first. '1,250 km' is 1250, '2.5 million' is 2500000, 'twelve' is 12, '90 000' is 90000, and '90.000' is 90 or 90000
function readings(t){
  const s=digits(String(t??'').replace(/(\d)\s*½/g,'$1.5').replace(/½/g,'0.5')).toLowerCase(),m=/-?(?:\d{1,3}(?:\.\d{3})+,\d+|\d{1,3}(?:[,\s'’]\d{3})+(?!\d)(?:\.\d+)?|\d{1,3}(?:\.\d{3}){2,}(?!\d)|\d+(?:[.,]\d+)?)|-?[.,]\d+/.exec(s);
  if(m){
    const x=m[0].replace(/[\s'’]/g,''),rest=s.slice(m.index+m[0].length),k=AFTER.find(([,r])=>r.test(rest))?.[0]||1,out=[];
    if(/^-?\d{1,3}(\.\d{3})+,\d+$|^-?\d{1,3}(\.\d{3}){2,}$/.test(x))out.push(+x.replace(/\./g,'').replace(',','.'));
    else if(/^-?\d{1,3}\.\d{3}$/.test(x))out.push(+x,...(k===1&&!/^-?0/.test(x)?[+x.replace('.','')]:[]));
    else if(/^-?\d{1,3},\d{3}$/.test(x))out.push(...(k===1&&!/^-?0/.test(x)?[+x.replace(',','')]:[]),+x.replace(',','.'));
    else out.push(+x.replace(/,(?=\d{3}(?!\d))/g,'').replace(',','.'));
    return[...out.map(n=>n*k),...(k===1&&/^\s*m\.?(?![a-z])/.test(rest)?[out[0]*1e6]:[])];
  }
  let all=0,n=0,any=false,part=0;
  for(const w of s.replace(/[^a-z ]/g,' ').split(/\s+/)){
    const v=w==='dozen'?12:w==='couple'?2:word(w);if(!Number.isNaN(v)){n=w==='dozen'&&n?n*12:n+v;any=true}
    else if(w==='half'||w==='halves'){if(part)break;part=.5;n+=.5;any=true}
    else if(BIG[w]){if(w==='hundred')n=(n||1)*100;else{all+=(n||1)*BIG[w];n=0}any=true}
    else if(any&&w&&!['and','a','of'].includes(w))break;
  }
  return any?[(all+n)*(/^\s*minus\b/.test(s)?-1:1)]:[];
}
const number=t=>readings(t)[0]??NaN;
// The same shuffle on every screen for the same words
function shuffled(l,seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);l=[...l];for(let i=l.length-1;i>0;i--){h=Math.imul(h^h>>>15,2246822519)>>>0;const j=h%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l}

// ---- The kinds every quiz has had from the start. Their screens are drawn by screens.js
kind({id:'text',name:'Type the answer',hint:'Teams type a word or a name',group:'Answer',single:false,
  words:q=>q.a||'',text:(d,v)=>v,mark:(q,v)=>!v.trim()?0:matches(v,right(q),q.t)?1:null});
kind({id:'choice',name:'Multiple choice',hint:'One right answer out of two to six',group:'Choose',single:false,
  words:q=>q.a||'',text:(d,v)=>v,mark:(q,v)=>plain(v)===plain(q.a)?1:0});

// ---- A number: a figure, a year, money, a time or a point on a slider. Exact, within a margin, or the closest team wins
// x.as: '' a number, 'slide', 'year', 'money', 'clock' a time of day in minutes, 'long' a length of time in x.unit 'm' (minutes and seconds) or 'h' (hours and minutes)
// Names in a sentence, the first few of them when there are many
const some=(l,n=4)=>l.length>n+1?`${l.slice(0,n).join(', ')} and ${l.length-n} more`:l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
// On a television, left and right go from one box to the next once the end of what is typed is reached
function across(box,ctx){
  if(!ctx.tv)return;
  box.addEventListener('keydown',e=>{
    const s={ArrowLeft:-1,ArrowRight:1}[e.key],i=e.target;if(!s||i.tagName!=='INPUT'||i.type==='range')return;let at=0;try{at=i.selectionStart??0}catch{}if(at!==(s<0?0:i.value.length))return;
    const l=[...box.querySelectorAll('input,button')].filter(b=>!b.disabled&&b.offsetParent),n=l[l.indexOf(i)+s];if(n){e.preventDefault();e.stopPropagation();n.focus()}
  });
}
const two=n=>String(n).padStart(2,'0');
// Units, by what they measure: how many of the first one each is, and the words people type for it. A temperature has where its nought is as well
const UNITS=[
  [[1,'km ?/ ?h(?:r|our)?|km ?p ?h|kmh|kph|k(?:ilo)?m(?:et(?:re|er)s?)? (?:an|a|per) h(?:ou)?r'],[1.609344,'mph|m\\.p\\.h\\.?|mi(?:les?)? ?/ ?h(?:r|our)?|mi(?:les?)? (?:an|a|per) h(?:ou)?r'],[3.6,'m ?/ ?s(?:ec)?|met(?:re|er)s? (?:a|per) sec(?:ond)?'],[1.852,'knots?|kts?']],
  [[1,'met(?:re|er)s?|m'],[1000,'kilomet(?:re|er)s?|kms?'],[.01,'centimet(?:re|er)s?|cms?'],[.001,'millimet(?:re|er)s?|mms?'],[1609.344,'miles?|mi'],[.9144,'yards?|yds?'],[.3048,'foot|feet|ft'],[.0254,'inch(?:es)?']],
  [[1,'kilogram(?:me)?s?|kilos?|kgs?'],[.001,'gram(?:me)?s?|g'],[1000,'tonnes?'],[1016.0469,'tons?'],[6.35029318,'stones?'],[.45359237,'pounds?|lbs?'],[.0283495,'ounces?|oz']],
  [[1,'lit(?:re|er)s?|l'],[.001,'millilit(?:re|er)s?|mls?'],[.56826125,'pints?'],[4.54609,'gallons?']],
  [[1,'seconds?|secs?'],[60,'minutes?|mins?'],[3600,'hours?|hrs?'],[86400,'days?'],[604800,'weeks?'],[2629800,'months?'],[31557600,'years?|yrs?']],
  [[1,'(?:°|degrees?) ?c(?:elsius|entigrade)?|celsius|centigrade',0],[5/9,'(?:°|degrees?) ?f(?:ahrenheit)?|fahrenheit',32]]
].map(l=>l.map(([k,w,o=0])=>({k,o,whole:new RegExp(`^(?:${w})$`),at:new RegExp(`(?:^|[^a-z])(?:${w})(?![a-z])`)})));
// What was typed when it's in another unit than was asked for: {n the number in the unit that was asked for}, or {no:1} when it measures something else. Nothing when there is nothing to turn
function turned(unit,t){
  const u=String(unit||'').trim().toLowerCase(),s=digits(String(t??'')).toLowerCase().replace(/^[^\d]*[\d.,\s'’½-]*(?:thousand|million|billion)?/,m=>/\d/.test(m)?' ':m),i=UNITS.findIndex(l=>l.some(x=>x.whole.test(u)));if(!u||i<0)return null;
  const j=UNITS.findIndex(l=>l.some(x=>x.at.test(s)));if(j<0)return null;const a=UNITS[i].find(x=>x.whole.test(u)),b=UNITS[j].find(x=>x.at.test(s)),n=number(t);if(i!==j)return/^\s*\S+$/.test(s)?{no:1}:null;
  return b===a||Number.isNaN(n)?null:{n:(n-b.o)*b.k/a.k+a.o};
}
// A number that was turned from another unit, short enough to read
const brief=n=>+n.toPrecision(Math.abs(n)>=100?Math.max(3,Math.ceil(Math.log10(Math.abs(n)))):3);
function reading(as,unit,t){
  const s=digits(t).trim().toLowerCase();if(!s)return NaN;
  if(as==='year'){const n=number(s.replace(/[,\s](?=\d)/g,''));return/\bb\.?\s?c/.test(s)?-Math.abs(n):n}
  if(as==='money')return number(s.replace(/(\d)\s*m\b/,'$1 million'));
  if(as==='clock'){
    if(/^(12 )?(noon|midday)$/.test(s))return 720;if(/^(12 )?midnight$/.test(s))return 0;
    const m=/^(\d{1,2})(?:[:.\s]?(\d{2}))?\s*([ap])?\.?\s*m?\.?$/.exec(s.replace(/o.?clock/,'').trim());if(!m)return NaN;
    let h=+m[1];const k=+(m[2]||0);if(h>24||k>59)return NaN;if(m[3])h=h%12+(m[3]==='p'?12:0);return h%24*60+k;
  }
  if(as==='long'){
    const c=/^(?:(\d+):)?(\d+):(\d{1,2})$/.exec(s),g=k=>+(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:${k})`).exec(s)?.[1]||0);
    if(c)return(+c[1]||0)*3600+c[2]*60+ +c[3];
    const h=g('h'),m=g('m(?!s)'),z=g('s');return h||m||z?unit==='h'?h*60+m:h*3600+m*60+z:number(s)*60;
  }
  return turned(unit,s)?.n??number(s);
}
function figure(as,unit,n){
  if(Number.isNaN(n)||n===null||n===undefined)return'';const abs=Math.abs(n);
  const f=abs.toLocaleString('en-GB',{useGrouping:abs>=(as==='money'?1000:10000),maximumFractionDigits:6});
  if(as==='year')return n<0?`${abs} BC`:String(n);
  if(as==='clock')return`${(Math.floor(n/60)+11)%12+1}:${two(n%60)}${n<720?'am':'pm'}`;
  if(as==='long'){const h=unit==='h',a=Math.floor(n/60),b=Math.round(n%60);return[a?`${a} ${h?a===1?'hour':'hours':'min'}`:'',b||!a?`${b} ${h?'min':'sec'}`:''].filter(Boolean).join(' ')}
  if(as==='money')return`${n<0?'−':''}${unit.length<3?unit:''}${abs%1?abs.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):f}${unit.length<3?'':' '+unit}`;
  return`${n<0?'−':''}${f}${unit?(/^[%°]/.test(unit)?'':' ')+unit:''}`;
}
const target=q=>reading(q.x.as,q.x.unit,q.x.n),show=(d,n)=>figure(d.as,d.unit,n);
// What was typed in another unit, in the one that was asked for and as it was typed
const swapped=(d,t)=>{const c=['','slide'].includes(d.as||'')&&turned(d.unit,t);return c&&c.n!==undefined?`${show(d,brief(c.n))} (${String(t).trim()})`:''};
// Whether a figure can be read two ways, as 90.000 can: 90 in some countries and 90,000 in others
const unsure=(as,t)=>['','money','year'].includes(as||'')&&!/\bb\.?\s?c/i.test(t)&&readings(t).length>1;
// What a team's figure means. One that can be read two ways is taken as whichever is nearer the answer
function read(q,t){
  const v=reading(q.x.as,q.x.unit,t),n=target(q);if(Number.isNaN(n)||!unsure(q.x.as,t)||!q.x.as&&turned(q.x.unit,t))return v;
  const far=x=>x>0&&n>0?Math.abs(Math.log(x/n)):Math.abs(x-n);return readings(t).reduce((a,x)=>far(x)<far(a)-1e-12?x:a,v);
}
// How far apart two of them are. Times of day go round the clock
const apart=(as,a,b)=>{const d=Math.abs(a-b);return as==='clock'?Math.min(d,1440-d):d};
// How far one press moves a slider, from its two ends alone
const notch=(lo,hi)=>{const r=hi-lo;if(r>=20&&r<=400&&Number.isInteger(lo)&&Number.isInteger(hi))return 1;const u=r/200,p=10**Math.floor(Math.log10(u)),k=[1,2,5,10].find(k=>k*p>=u*.999);return Math.max(+(k*p).toPrecision(3),r>=20&&Number.isInteger(r)?1:0)};
const RULE=d=>d.win==='close'?'Closest wins':d.win==='under'?'Closest wins, but going over is out':d.win==='by'&&d.by?`Within ${d.by} is near enough`:d.win==='by'?'Near enough counts':'It has to be exact';
// Who came closest, where the closest team wins
function nearest(d,r){
  const l=r.l||[],w=l.filter(e=>e.b).map(e=>e.n);if(!l.length||!['close','under'].includes(d.win))return'';
  return`<p class="y-say">${w.length?`Closest: ${esc(some(w))}`:'Everyone went over'}</p>`;
}
// A line with everyone's answers on it. a: the answer {n,t}, l: [{n name, v number, t in words, b best}]
function axis(a,l,lo,hi,ctx={}){
  const small=ctx.small||l.length>6,off=l.map(e=>Math.abs(e.v-a.n)).sort((x,y)=>x-y),mid=off[off.length>>1]||0,fixed=hi>lo;
  if(!fixed){const far=Math.max(...off.filter(x=>x<=mid*6),Math.abs(a.n)*.02,1e-6),in_=l.filter(e=>Math.abs(e.v-a.n)<=far).map(e=>e.v);lo=Math.min(a.n,...in_);hi=Math.max(a.n,...in_);const pad=(hi-lo||far)*.08;lo-=pad;hi+=pad}
  const at=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),near_=[...l].sort((x,y)=>Math.abs(x.v-a.n)-Math.abs(y.v-a.n)||(x.n<y.n?-1:1)),rows=[];
  const pins=near_.map((e,i)=>{
    const p=at(e.v),out=e.v<lo?'‹ ':'',on=e.v>hi?' ›':'',w=small?ctx.small?10:5:(String(e.n).length+String(e.t).length)*1.8+4,from=p-p*w/100,to=from+w;let r=0;while(rows[r]?.some(([x,y])=>from<y&&to>x))r++;(rows[r]=rows[r]||[]).push([from,to]);
    return`<span class="y-ax-p ${e.b?'y-best':''}" style="left:${p.toFixed(2)}%;--r:${r};--p:${p.toFixed(1)}%"><i></i><span>${small?i+1:`<b>${out}${esc(e.n)}${on}</b> ${esc(e.t)}`}</span></span>`;
  });
  return`<div class="y-ax ${small?'y-ax-s':''}" style="--rows:${rows.length}" aria-hidden="true"><div class="y-ax-l"><em style="left:${at(a.n).toFixed(2)}%;--p:${at(a.n).toFixed(1)}%"><b>${esc(a.t)}</b></em>${pins.join('')}</div></div><ol class="${small?'y-ax-k':'y-sr'}">${near_.map(e=>`<li class="${e.b?'y-best':''}"><b>${esc(e.n)}</b> ${esc(e.t)}${e.b?' <span class="y-sr">scores</span>':''}</li>`).join('')}</ol>`;
}
kind({id:'number',settles:d=>d.as==='slide'?5000:0,near(d,r,me){const e=(r.l||[]).find(e=>e.n===me);return e&&Math.abs(e.v-r.n)<1e-9?['Exactly right','Not this time']:d.win==='by'?['Near enough','Not near enough']:d.win==='under'?['Closest',e&&e.v>r.n?'That went over':'Not the closest']:d.win==='close'?['Closest','Not the closest']:null},name:'Guess the number',hint:'A figure, a year, a time or a price. Closest wins, or it has to be exact',group:'Answer',single:false,whole:true,full:true,counts:true,
  icon:'<path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  make:()=>({x:{n:'',win:'close',by:0,unit:'',lo:'',hi:''}}),
  edit(box,q,change){
    const x=q.x,opts=(l,v)=>l.map(([k,t])=>`<option value="${k}" ${(v||'')===k?'selected':''}>${t}</option>`).join('');
    const draw=()=>{
      const as=x.as||'',by=as==='clock'?'minutes':as==='long'?x.unit==='h'?'minutes':'seconds':as==='year'?'years':'';
      box.innerHTML=`<div class="y-ked"><label>The answer is <select data-f="as">${opts([['','A number'],['slide','A number on a slider'],['year','A year'],['money','Money'],['clock','A time of day'],['long','A length of time']],as)}</select></label>
<label>Answer <input data-f="n" ${as===''||as==='slide'||as==='money'?'inputmode="decimal"':''} placeholder="${({year:'1969, or 44 BC',clock:'7:45pm',long:x.unit==='h'?'2 h 14 min':'3 min 45 sec',money:'1,250'})[as]||''}" value="${esc(x.n)}"></label>
${as==='long'?`<label>Counted in <select data-f="unit">${opts([['m','Minutes and seconds'],['h','Hours and minutes']],x.unit)}</select></label>`:as==='money'?`<label>Currency <input data-f="unit" maxlength="12" value="${esc(x.unit)}"></label>`:as==='year'||as==='clock'?'':`<label>Counted in <input data-f="unit" maxlength="20" placeholder="miles, sheep, %" value="${esc(x.unit)}"></label>`}
${as==='slide'?`<label>Slider goes from <input data-f="lo" inputmode="decimal" value="${esc(x.lo)}"></label><label>Up to <input data-f="hi" inputmode="decimal" value="${esc(x.hi)}"></label>`:''}
<label>Points go to <select data-f="win">${opts([['close','The closest team'],['under','The closest without going over'],['by','Everyone near enough'],['exact','Exact answers only']],x.win)}</select></label>${x.win==='by'?`<label>Near enough is within <input data-f="by" inputmode="decimal" value="${esc(x.by||'')}">${by?` <span>${by}</span>`:''}</label>`:''}</div>`;
    };
    draw();
    box.oninput=e=>{const f=e.target.dataset.f;if(!f)return;const was=x.as||'';x[f]=e.target.value;if(f==='as'&&x.as!==was){if(x.as==='')delete x.as;x.unit=x.as==='money'?'£':x.as==='long'?'m':['money','long'].includes(was)?'':x.unit||''}if(['as','win','unit'].includes(f)&&e.target.tagName==='SELECT'){draw();box.querySelector(`[data-f=${f}]`)?.focus()}change()};
  },
  check(q){
    const x=q.x,n=target(q),lo=number(x.lo),hi=number(x.hi),l=[];
    if(!String(x.n??'').trim())return['There’s no number for the answer yet'];if(Number.isNaN(n))return[`“${String(x.n).trim()}” can’t be read as ${({year:'a year',clock:'a time',long:'a length of time'})[x.as]||'a number'}`];
    if(x.as==='slide'){if(Number.isNaN(lo)||Number.isNaN(hi))l.push('The slider needs both its ends');else if(hi<=lo)l.push('The slider’s second end has to be the higher one');else if(n<lo||n>hi)l.push('The answer isn’t between the ends of the slider');else if(x.win==='exact'&&Math.abs((n-lo)/notch(lo,hi)-Math.round((n-lo)/notch(lo,hi)))>1e-6)l.push('The slider can’t stop exactly on the answer')}
    if(x.win==='by'&&!(Math.abs(number(x.by))>0))l.push('Say how near is near enough');return l;
  },
  ask(q){const x=q.x,d={unit:x.unit||'',win:x.win};if(x.as)d.as=x.as;if(x.as==='slide'){d.lo=number(x.lo);d.hi=number(x.hi);if(!(d.hi>d.lo)){d.lo=0;d.hi=100}}if(x.win==='by')d.by=`${x.by}${x.as==='clock'||(x.as==='long'&&x.unit==='h')?' minutes':x.as==='long'?' seconds':x.as==='year'?' years':''}`;return d},
  tell(q,l){const m=this.marks(q,l),n=target(q),d={as:q.x.as,unit:q.x.unit||''};return{n,t:this.words(q),l:l.map(e=>({n:e.n||'',v:read(q,e.v),t:swapped(d,e.v)||figure(q.x.as,q.x.unit||'',read(q,e.v)),b:m[e.id]>0?1:0})).filter(e=>e.n&&!Number.isNaN(e.v)).slice(0,30)}},
  html(d,r,ctx={}){
    if(r)return`<p class="y-num y-pop"><b>${esc(r.t??Number(r.n).toLocaleString('en-GB'))}</b></p>${nearest(d,r)}${r.l?.length?axis({n:r.n,t:r.t},r.l,d.lo,d.hi,ctx):''}`;
    if(ctx.both)return'';
    return`${d.as==='slide'?`<div class="y-ends"><b>${esc(show(d,d.lo))}</b><i></i><b>${esc(show(d,d.hi))}</b></div>`:''}${d.win==='exact'?'':`<p class="y-say">${esc(RULE(d))}</p>`}`;
  },
  input(box,d,value,set,ctx){
    const as=d.as||'',L=esc(ctx.label),tv=ctx.tv?'y-tv':'',rule=d.win==='exact'?'':`<p class="y-ktip">${esc(RULE(d))}</p>`;
    if(as==='slide'){
      const st=notch(d.lo,d.hi),far=(d.hi-d.lo)/st>40?st*10:0,snap=v=>+Math.max(d.lo,Math.min(d.hi,d.lo+Math.round((v-d.lo)/st)*st)).toPrecision(12);
      let v=reading('slide',d.unit,value);const b=(k,t,n)=>`<button type="button" class="y-b y-step" data-s="${k}" aria-label="${n}">${t}</button>`;
      box.innerHTML=`<div class="y-in ${tv}"><output class="y-kout"></output><div class="y-slide"><input type="range" min="${d.lo}" max="${d.hi}" step="${st}" aria-label="${L}"><span>${esc(show(d,d.lo))}</span><span>${esc(show(d,d.hi))}</span></div><div class="y-steps">${far?b(-far,'−'+far.toLocaleString('en-GB'),`Down ${far}`):''}${b(-st,'−'+st.toLocaleString('en-GB'),`Down ${st}`)}${b(st,'+'+st.toLocaleString('en-GB'),`Up ${st}`)}${far?b(far,'+'+far.toLocaleString('en-GB'),`Up ${far}`):''}</div>${rule}</div>`;
      const i=box.querySelector('input'),o=box.querySelector('output'),paint=()=>{const on=!Number.isNaN(v);i.value=on?v:(d.lo+d.hi)/2;o.textContent=on?show(d,v):'Slide to your answer';o.classList.toggle('y-off',!on);i.classList.toggle('y-off',!on);i.style.setProperty('--at',`${(i.value-d.lo)/(d.hi-d.lo)*100}%`);i.setAttribute('aria-valuetext',on?show(d,v):'Not set')},go=n=>{v=snap(n);paint();set(String(v))};
      paint();i.oninput=()=>go(+i.value);i.onpointerup=()=>{if(Number.isNaN(v))go(+i.value)};
      box.querySelector('.y-steps').onclick=e=>{const s=e.target.closest('[data-s]');if(s)go((Number.isNaN(v)?snap((d.lo+d.hi)/2):v)+ +s.dataset.s)};
      return{update(t){if(document.activeElement!==i||String(v)!==t){v=reading('slide',d.unit,t);paint()}}};
    }
    if(as==='long'&&!ctx.tv){
      const u=d.unit==='h'?['hours','minutes']:['minutes','seconds'],put=t=>{const n=reading('long',d.unit,t);[...box.querySelectorAll('input')].forEach((i,k)=>{if(document.activeElement!==i)i.value=Number.isNaN(n)?'':k?Math.round(n%60):Math.floor(n/60)})};
      box.innerHTML=`<div class="y-in ${tv}" role="group" aria-label="${L}"><div class="y-n">${u.map(n=>`<label><input inputmode="numeric" autocomplete="off" maxlength="4" class="y-brief"><span>${n}</span></label>`).join('')}</div>${rule}</div>`;put(value);across(box.firstChild,ctx);
      box.oninput=()=>{const [a,b]=[...box.querySelectorAll('input')].map(i=>i.value.replace(/\D/g,''));set(a||b?d.unit==='h'?`${a||0} h ${b||0} min`:`${a||0} min ${b||0} sec`:'')};return{update:put};
    }
    const clock=as==='clock'&&!ctx.tv,bc=as==='year'&&!ctx.tv,pre=as==='money'&&d.unit.length<3?d.unit:'',post=as==='money'&&!pre?d.unit:['','slide'].includes(as)?d.unit:as==='long'?d.unit==='h'?'hours and minutes':'minutes and seconds':'';
    box.innerHTML=`<div class="y-in ${tv}"><div class="y-n">${pre?`<span>${esc(pre)}</span>`:''}<input ${clock?'type="time"':`inputmode="${as==='year'?'numeric':as==='clock'?'text':'decimal'}" maxlength="24" ${as==='clock'?'placeholder="7:45pm"':''}`} autocomplete="off" enterkeyhint="done" ${ctx.tv?`data-pad="${as||'number'}" data-pre="${esc(pre)}" data-post="${esc(post)}"`:''} aria-label="${L}${post?', in '+esc(post):''}">${post?`<span>${esc(post)}</span>`:''}${bc?'<button type="button" class="y-b y-bc" aria-pressed="false">BC</button>':''}</div>${rule}<p class="y-ktip y-unit" role="status"></p></div>`;
    across(box.firstChild,ctx);const i=box.querySelector('input'),t=box.querySelector('.y-bc'),told=()=>{const c=['','slide'].includes(as)&&turned(d.unit,i.value),w=!c?'':c.no?`This one is in ${d.unit}`:`That’s ${show(d,brief(c.n))}`,e=box.querySelector('.y-unit');if(e.textContent!==w)e.textContent=w},send=()=>{told();set(i.value.trim()?i.value.trim()+(t?.getAttribute('aria-pressed')==='true'?' BC':''):'')};
    const put=v=>{if(t){t.setAttribute('aria-pressed',/bc/i.test(v));v=v.replace(/\s*bc/i,'')}if(pre)v=v.replace(pre,'').trim();if(as==='long'){const n=reading('long',d.unit,v);v=Number.isNaN(n)?'':`${Math.floor(n/60)}:${two(Math.round(n%60))}`}if(clock){const n=reading('clock','',v);v=Number.isNaN(n)?'':`${two(Math.floor(n/60))}:${two(n%60)}`}if(document.activeElement!==i)i.value=v;told()};
    put(String(value||''));i.oninput=send;if(t)t.onclick=()=>{t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true');send()};return{update:put};
  },
  text(d,v){const s=String(v||'').trim(),w=swapped(d,s);if(!s||w)return w;const n=reading(d.as,d.unit,s);return Number.isNaN(n)?s:unsure(d.as,s)&&!/^[^\d-]*\d{1,3},\d{3}\D*$/.test(s)?/[a-z]/i.test(s)||!d.unit?s:d.as==='money'&&d.unit.length<3?s.startsWith(d.unit)?s:d.unit+s:`${s} ${d.unit}`:show(d,n)},
  // x.show: the answer as it is shown, where that is rounder than the one that is marked by
  words:q=>{const n=target(q);return Number.isNaN(n)?String(q.x.n||'').trim():figure(q.x.as,q.x.unit||'',q.x.show?reading(q.x.as,q.x.unit,q.x.show):n)},
  mine(d,r,me){const e=(r?.l||[]).find(e=>e.n===me);if(!me||!e||!e.b&&d?.as==='year'&&e.v===-r.n)return null;return e.b?{t:`${e.t===r.t||Math.abs(e.v-r.n)<1e-9?'Right':['by'].includes(d?.win)?'Near enough':'Closest'}. You said ${e.t}`,yes:1}:{t:`Not this time. You said ${e.t}`}},
  marks(q,l){
    const x=q.x,n=target(q),over=x.win==='under',fits=o=>eq(o,0)||(x.win==='by'&&o<=Math.abs(number(x.by))+1e-9),off=l.map(e=>{const v=read(q,e.v);return over&&v>n?NaN:apart(x.as,v,n)}),best=Math.min(...off.filter(x=>!Number.isNaN(x))),eq=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(n));
    return Object.fromEntries(l.map((e,i)=>[e.id,Number.isNaN(off[i])?0:eq(off[i],0)||((x.win==='close'||over)&&eq(off[i],best))||fits(off[i])?1:x.as==='year'&&['by','exact'].includes(x.win)&&fits(Math.abs(read(q,e.v)+n))?null:0]));
  },
  sheet:()=>'line',
  pretend(q,right){
    const x=q.x,n=target(q);if(Number.isNaN(n))return'';if(right)return String(x.n);if(x.win==='by')for(let i=0;i<40;i++){const v=this.pretend({...q,x:{...x,win:''}},false);if(!this.marks(q,[{id:0,v}])[0])return v}const as=x.as,lo=number(x.lo),hi=number(x.hi),k=(Math.random()<.5&&!(as==='clock'&&n<60)?-1:1)*(.08+Math.random()*.4);
    if(as==='slide'){const v=lo+Math.round(Math.random()*(hi-lo)/notch(lo,hi))*notch(lo,hi);return String(+(v===n?lo:v).toPrecision(12))}
    if(as==='clock'){const v=(n+Math.round(k*300)+1441)%1440;return figure('clock','',v===n?(v+7)%1440:v)}
    if(as==='year'){const v=n+(Math.round(k*60)||3);return figure('year','',v)}
    if(as==='long')return figure('long',x.unit,Math.max(1,Math.round(n*(1+k))+1));
    const v=Math.abs(n)>=20?Math.round(n*(1+k)):n+(Math.ceil(k*8)||-1);return String(v===n?v+1:v);
  }
});

// ---- What the pages use
// Everything players may see of a question before its answer: its kind, and the kind's own part. stage: how many parts of it are showing
const ask=(q,stage=1,seed='')=>{const k=kindOf(q);return old(q)?{}:{y:k.id,d:copy(k.ask?.(q,stage,seed)??{})}};
// The answer, for the moment it is given
// r.s is how each team did, [name, share of the points], for teams whose answers are marked already
const tell=(q,entries=[],votes=[])=>{
  const k=kindOf(q);if(old(q))return{};const r=copy(k.tell?.(q,entries,votes)??{});
  if(!k.pointless&&!k.buzz){let m={};try{m=marks(q,entries,votes)}catch{}const n=new Map([...entries,...votes].filter(e=>e.n).map(e=>[e.id,e.n]));r.s=[...n].filter(([i])=>typeof m[i]==='number').map(([i,n])=>[n,Math.round(m[i]*1000)/1000])}
  return{r};
};
// How a team did, out of what came with the answer: 1 for right, a share for part right, 0 for wrong, and undefined when nobody has said
const won=(r,name)=>(Array.isArray(r?.s)?r.s:[]).find(x=>x[0]===name)?.[1];
// A line that says who did best on a question with several parts. r.quiet: how many who play it sent nothing
function best(r){
  const l=Array.isArray(r?.s)?r.s:[],top=Math.max(0,...l.map(x=>x[1])),w=l.filter(x=>x[1]===top).map(x=>x[0]);if(!l.length)return'';
  return`<p class="y-say y-topped">${!top?'Nobody scored. That was a hard one':top>=1?`${w.length>1&&w.length===l.length&&!r.quiet?'Everyone':esc(some(w))} got it all`:`Nobody got it all. Best: ${esc(some(w))}`}</p>`;
}
// ---- Votes, and marks out of five where there are two teams, as each can only vote for the other's
// A vote is the key of what it is for. A mark has '=' and 1 to 5 after the key
const marked=v=>{const m=/^(.*)=([1-5])$/.exec(String(v??''));return m?{k:m[1],n:+m[2]}:{k:String(v??''),n:0}};
// Whether what has come in is two things, one from each of the two teams there are. l: [{ids}], teams: how many there are
const pair=(l,teams)=>teams===2&&l.length===2&&l.every(o=>o.ids.length===1);
// The votes for each of l, [{k,ids}], without a team's vote for its own. m is 1 for what wins, when any vote is in
// Where each vote is a mark from one of the two teams that made the two things, mark is what each was given, and two is 1, or 2 when only one mark is in, which both win by. A mark beside a plain vote counts as a vote
function polls(l,votes=[]){
  const given=votes.map(v=>({id:v.id,...marked(v.v)})).filter(v=>l.some(o=>o.k===v.k&&!o.ids.includes(v.id))),two=given.length&&l.length===2&&l.every(o=>o.ids.length===1)&&given.every(v=>v.n&&l.some(o=>o.ids[0]===v.id))?3-given.length:0;
  const a=l.map(o=>{const g=given.filter(v=>v.k===o.k);return{...o,votes:g.length,...(two&&{two,mark:g[0]?.n||0})}}),n=o=>two?o.mark:o.votes,most=Math.max(0,...a.map(n));
  return a.map(o=>({...o,m:most&&(two===2||n(o)===most)?1:0}));
}
const outOf=n=>`${n} out of 5`;
// How the marks came out, in one line. l: [{mark, n names}]. all: both score, whatever the marks are
const verdict=(l,all)=>{const [a,b]=[...l].sort((a,b)=>(b.mark||0)-(a.mark||0));return!b?.mark?'Only one mark came in, so both score':a.mark===b.mark?'The same mark, so both score':a.n?.[0]?`The higher mark goes to ${a.n[0]}${all?', and both score':''}`:all?'Both score':'The higher mark wins'};
// How it went for one of the two, by name
const fate=(l,me,all)=>{const o=l.find(o=>o.n?.includes(me)),b=l.find(x=>x!==o);return!o?null:!o.mark?{t:'No mark came in for yours, so you score',yes:1}:!b?.mark?{t:`${outOf(o.mark)}, and you both score`,yes:1}:o.mark===b.mark?{t:`${outOf(o.mark)} each`,yes:1}:o.mark>b.mark?{t:`${outOf(o.mark)}, the higher mark`,yes:1}:all?{t:`${outOf(o.mark)}, and you both score`,yes:1}:{t:outOf(o.mark)}};
// Five buttons under what the other team made. h: its markup, k: its key
function marking(box,h,k,value,set,all){
  box.innerHTML=`<div class="y-duel"><p class="y-note">${all?'You both score, whatever the marks are.':'The higher mark wins.'}</p><div class="y-theirs ${/<(svg|img)/.test(h)?'':'y-said'}">${h}</div><div class="y-pick y-marks" role="group" aria-label="Your mark for theirs, out of five">${[1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-label="${outOf(n)}">${n}<i aria-hidden="true"></i></button>`).join('')}</div></div>`;
  const g=box.querySelector('.y-marks'),show=v=>{const m=marked(v);for(const b of g.children)b.setAttribute('aria-pressed',m.k===k&&m.n===+b.dataset.n)};show(value);
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=`${k}=${b.dataset.n}`;show(v);set(v)};return{update:show,stop(){}};
}
// How many parts a question has while it is asked
const stages=q=>Math.max(1,kindOf(q).stages?.(q)||1);
const phases=q=>{const k=kindOf(q);return typeof k.phases==='function'?k.phases(q):k.phases};
// Points for each team, from 0 up, before the round's own rules. null needs the quizmaster to decide
// entries: [{id team, v answer, at ms after the question opened, n team name}]
function marks(q,entries,votes=[]){
  const k=kindOf(q);if(k.marks)return k.marks(q,entries,votes);
  return Object.fromEntries(entries.map(e=>[e.id,e.v?k.mark?k.mark(q,e.v,e):null:0]));
}
// ---- A round's own rules: r.rules={pts,secs,speed,minus,stake,out,now}
// m: the mark from marks(). o: {at, len ms allowed, stake 1 to 3, joker}
function points(r,q,m,o={}){
  if(m===null||m===undefined)return 0;const u=r?.rules||{},worth=(+q?.p||1)*(+u.pts||1);
  let n=m>0?m*worth:u.minus&&o.said?-Math.abs(+u.minus):0;
  if(m>0&&u.speed&&o.len>0)n+=worth*Math.max(0,1-Math.min(1,(o.at||0)/o.len));
  if(u.stake)n=m>0?n*(o.stake||1):-((o.stake||1)-1)*worth;
  return Math.round(n*(o.joker?2:1)*2)/2;
}
// Rounds with a kind that needs the screen to itself go one question at a time
const alone=r=>(r?.q||[]).some(q=>q.y&&kindOf(q).single);
// Whether one person can answer a question by themselves, whenever they like: '' they can, 'crowd' it is scored against what others say, 'together' it needs people at the same moment
function lonely(q){
  if(old(q))return'';const k=kindOf(q),x=q.x||{};if(k.id==='free')return'';
  if(k.id==='share')return(x.as||'words')==='words'?'crowd':'together';
  if(k.buzz||k.secret||k.photo||['hunt','dare'].includes(k.id)||(phases(q)||[]).some(p=>p!=='ask')||(x.from==='teams'&&['who','likely'].includes(k.id)))return'together';
  return['poll','likely','rather'].includes(k.id)?'crowd':'';
}
// A short sum of a text, to tell whether two are the same. sumOf: of every answer to a round, {team:{round:{question:text}}}, and of the marks given by hand if there are any, in the same shape
const sum=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36)};
const sumOf=(l,rid,marks)=>{const o=[];for(const t in marks)for(const r of [rid,'b-'+rid])for(const q in marks[t]?.[r])if(marks[t][r][q]!==null&&marks[t][r][q]!==undefined)o.push(`${t}/${r}/${q}#${+marks[t][r][q]}`);for(const t in l)for(const r in l[t])if(!r.startsWith('f-')&&r.replace(/^[vs]-/,'').replace(/^b-/,'')===rid)for(const q in l[t][r])if(l[t][r][q])o.push(`${t}/${r}/${q}=${l[t][r][q]}`);return sum(o.sort().join('\n'))};
// apart: a kind that only the games with friends have, which nobody chooses for a quiz
Object.assign(QZ,{partsOf,toGo,allSet,fared,qid,sum,sumOf,kind,kinds:()=>[...KINDS.values()].filter(k=>!k.apart),kindOf,GROUPS,ask,tell,stages,phases,marks,points,alone,lonely,won,duel:{marked,pair,polls,outOf,verdict,fate,marking},typed:{right,oneAnswer,gist,plain,near,unlike,matches,perhaps,close,kin,sense,enough,also,whole,typed,same,ways,number,readings,shuffled,digits,some,across,best}});
}
