// Checks every kind of question without a browser: marking, leaks and round trips. node maker/tests/kinds.mjs [part of a name]
// --samples prints the sample questions
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import vm from 'node:vm';
const site=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// The parts of a page that the kinds touch when their files load and when they draw words
const page={console,setTimeout,clearTimeout,URL,Math,Date,JSON,location:{hash:'#ABCDE'},navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},sessionStorage:{getItem:()=>null,setItem(){}},localStorage:{getItem:()=>null,setItem(){}},
  document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){}}),documentElement:{style:{}},head:{append(){}},body:{append(){}}},
  QZ:{esc,src:(c,m)=>`https://quiz/m/${c}/${m.id}`,fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>''}};
page.window=page;page.globalThis=page;vm.createContext(page);
for(const f of ['types.js','types-think.js','types-party.js'])vm.runInContext(fs.readFileSync(path.join(site,f),'utf8'),page,{filename:f});
const QZ=page.QZ,{matches,number,plain}=QZ.typed;

const A='aaaaaaaaaaaaaaaaaaaa',B='bbbbbbbbbbbbbbbbbbbb',C='cccccccccccccccccccc',D='dddddddddddddddddddd';
const T=l=>l.map(t=>t[0]==='*'?{t:t.slice(1),r:1}:{t});
// k kind, t question, x its fields. no: words that mustn't be in what players get. swap: other fields that must look exactly the same to players. is: [answer, mark]
const S=[
 {k:'number',t:'How many miles is it from London to Edinburgh by road?',x:{n:'403',win:'close',unit:'miles'},no:['403'],swap:{n:'12'},is:[['403 miles',1],['403',1]]},
 {k:'number',t:'What share of the Earth is covered by water?',x:{n:'71',win:'by',by:'5',unit:'%',as:'slide',lo:'0',hi:'100'},no:['71'],swap:{n:'12'},is:[['70',1],['66',1],['65',0],['',0]]},
 {k:'number',t:'When did the first person walk on the Moon?',x:{n:'1969',win:'exact',as:'year',unit:''},no:['1969'],swap:{n:'44 BC'},is:[['1969',1],['1968',0]]},
 {k:'number',t:'When was Julius Caesar killed?',x:{n:'44 BC',win:'by',by:'2',as:'year',unit:''},no:['44'],swap:{n:'1066'},is:[['43 BC',1],['43',null],['60',0],['44 B.C.',1]]},
 {k:'number',t:'What did the first Mini cost?',x:{n:'£496.95',win:'under',as:'money',unit:'£'},no:['496'],swap:{n:'20'},is:[['496.95',1],['497',0]]},
 {k:'number',t:'What time does the first train leave?',x:{n:'7:45pm',win:'by',by:'10',as:'clock',unit:''},no:['7:45','19:45','1185'],swap:{n:'noon'},is:[['19:45',1],['19:55',1],['7.36 pm',1],['7:45',0]]},
 {k:'number',t:'How long is the longest film here?',x:{n:'2 h 14 min',win:'exact',as:'long',unit:'h'},no:['14 min','134'],swap:{n:'1:05'},is:[['2 h 14 min',1],['2:14',1],['134 min',1],['2 h',0]]},
 {k:'several',t:'Which of these are capital cities?',x:{l:T(['*Lima','*Ankara','Sydney','Rio de Janeiro','*Ottawa','Geneva']),say:true},swap:{l:T(['Lima','Ankara','*Sydney','*Rio de Janeiro','Ottawa','*Geneva'])},is:[['["Lima","Ankara","Ottawa"]',1],['["Lima","Ankara"]',2/3],['["Lima","Ankara","Ottawa","Geneva"]',2/3],['["Sydney"]',0]]},
 {k:'several',t:'Which of these are fruit?',x:{l:T(['*Tomato','*Pumpkin','Rhubarb']),part:'all'},swap:{l:T(['Tomato','Pumpkin','*Rhubarb'])},is:[['["Pumpkin","Tomato"]',1],['["Tomato"]',0]]},
 {k:'truth',t:'A group of flamingos is called a flamboyance.',x:{r:0,w:['True','False']},swap:{r:1},is:[['1',1],['2',0],['3',0]]},
 {k:'odd',t:'Which is the odd one out?',x:{l:T(['Severn','Thames','*Windermere','Trent']),why:'Windermere is a lake. The others are rivers.'},no:['lake','rivers'],swap:{l:T(['*Severn','Thames','Windermere','Trent']),why:'x'},is:[['Windermere',1],['Trent',0]]},
 {k:'pics',t:'Which one is the Matterhorn?',x:{l:[{k:'pic',id:C,t:'Ben Nevis'},{k:'pic',id:A,t:'Matterhorn',r:1},{k:'pic',id:D,t:'Fuji'},{k:'pic',id:B,t:'Everest'}]},no:['Matterhorn','Fuji'],swap:{l:[{k:'pic',id:A,t:''},{k:'pic',id:B},{k:'pic',id:C},{k:'pic',id:D,r:1}]},is:[[A,1],[B,0]]},
 {k:'order',t:'Put these inventions in order',x:{l:[{t:'Printing press',d:'1440'},{t:'Telescope',d:'1608'},{t:'Steam engine',d:'1712'},{t:'Telephone',d:'1876'},{t:'Television',d:'1926'}],top:'Earliest',end:'Latest'},no:['1440','1926'],swap:{l:[{t:'Telephone'},{t:'Television'},{t:'Printing press'},{t:'Steam engine'},{t:'Telescope'}]},is:[['["Printing press","Telescope","Steam engine","Telephone","Television"]',1],['["Telescope","Printing press","Steam engine","Telephone","Television"]',.6],['["Telescope"]',0]]},
 {k:'order',t:'Nearest the sun first',x:{l:[{t:'Mercury'},{t:'Venus'},{t:'Earth'},{t:'Mars'}],part:'next'},is:[['["Venus","Earth","Mars","Mercury"]',2/3],['["Mars","Earth","Venus","Mercury"]',0]]},
 {k:'pairs',t:'Match each country to its currency',x:{l:[{a:'Japan',b:'Yen'},{a:'India',b:'Rupee'},{a:'Poland',b:'Zloty'},{a:'Thailand',b:'Baht'}]},swap:{l:[{a:'Japan',b:'Baht'},{a:'India',b:'Zloty'},{a:'Poland',b:'Rupee'},{a:'Thailand',b:'Yen'}]},is:[['[["Japan","Yen"],["India","Rupee"]]',.5],['[["Japan","Rupee"]]',0]]},
 {k:'sort',t:'Cheese or pasta?',x:{g:[{n:'Pasta',l:'Orzo\nDitali\nBucatini'},{n:'Cheese',l:'Asiago\nTaleggio\nFontina'}]},swap:{g:[{n:'Cheese',l:'Orzo\nDitali\nFontina'},{n:'Pasta',l:'Bucatini\nAsiago\nTaleggio'}]},is:[['[["Orzo","Pasta"],["Asiago","Cheese"],["Fontina","Pasta"]]',1/3]]},
 {k:'wall',t:'Find the four groups',x:{g:[{n:'Things with keys',l:['Piano','Map','Florida','Typewriter']},{n:'Clocks',l:['Cuckoo','Alarm','Grandfather','Speaking']},{n:'Birds',l:['Robin','Swift','Kite','Crane']},{n:'Lifting machines',l:['Jack','Hoist','Winch','Pulley']}]},no:['keys','Clocks','Birds','Lifting'],swap:{g:[{n:'a',l:['Robin','Map','Jack','Typewriter']},{n:'b',l:['Cuckoo','Alarm','Swift','Speaking']},{n:'c',l:['Piano','Grandfather','Kite','Crane']},{n:'d',l:['Florida','Hoist','Winch','Pulley']}]},is:[['[["Map","Piano","Typewriter","Florida"],["Robin","Swift","Kite","Jack"]]',.25]]},
 {k:'trail',t:'Follow the trail',x:{l:[{t:'What grows in the pot by the door?',a:'Mint / Peppermint'},{t:'What colour is the bin?',a:'Green'},{t:'How many steps?',a:'12'}]},no:['Mint','Green','What colour','How many steps','12'],is:[['["mint","GREEN","12"]',1],['["peppermint","green"]',2/3],['["mint","red","12"]',1/3],['["thyme"]',0]]},
 {k:'list',t:'Name countries beginning with M',x:{l:T(['Mali','Malawi','Malta','Mexico','Monaco','Mongolia','Morocco','Myanmar / Burma','Mozambique','Moldova']),max:5},no:['Mali','Burma','Monaco'],swap:{l:T(['Peru','Chile','Spain','Italy','France','Greece','Japan'])},is:[['["mexico","Morroco","burma","MALTA","Malawi"]',1],['["Mexico","mexico","Mexiko"]',.2],['["Myanmar","Burma"]',.2],['["Peru"]',0],['["Mali","Malta","Malawi","Mexico","Monaco","Mongolia"]',1]]},
 {k:'blanks',t:'Fill in the blanks',x:{t:'The [Great Fire] of London began in [1666] in a [bakery / baker\'s] on [Pudding Lane].'},no:['Great Fire','1666','bakery','Pudding'],swap:{t:'The [Plague] of London began in [1665] in a [pub] on [Fish Street].'},is:[['["great fire","1666","bakers","puding lane"]',1],['["great fire","1665","",""]',.25],['["","","",""]',0]]},
 {k:'blanks',t:'Fill in the blanks',x:{t:'Water boils at [100] degrees and freezes at [0].',pick:'1',more:'32, 212'},swap:{t:'Water boils at [212] degrees and freezes at [32].',more:'0, 100'},is:[['["100","0"]',1],['["100","32"]',.5]]},
 {k:'jumble',t:'A city',x:{a:'Buckingham Palace'},no:['Buckingham','Palace'],is:[['buckingham palace',1],['Buckinghampalace',1],['Buckingam Palace',1],['Windsor',0]]},
 {k:'jumble',t:'A wild animal',x:{a:'Bear',s:'Bare'},no:['Bear'],is:[['bear',1],['Bare',0],['b a r e',0],['Lion',0]]},
 {k:'jumble',t:'A composer',x:{a:'Claude Debussy',s:'Dubya Seduces L'},no:['Claude','Debussy'],is:[['debussy claude',1],['Debussy',null]]},
 {k:'vowels',t:'Something to eat',x:{a:'Fish and chips'},no:['Fish','chips'],is:[['fish & chips',1],['Fish chips',1],['Fosh and chips',1],['pizza',0]]},
 {k:'first',t:'What is this?',x:{a:'52 weeks in a year'},no:['weeks','year'],swap:{a:'52 women in a yurt'},is:[['fifty two weeks in a year',1],['52 weeks in the year',1],['52 whales in a yacht',null],['a pack of cards',0]]},
 {k:'letters',t:'An animal',x:{a:'Hedgehog'},no:['Hedgehog'],is:[['1|hedgehog',1],['5|hedge hog',.25],['3|Badger',0]]},
 {k:'clues',t:'Who is it?',x:{a:'Isaac Newton / Newton',l:T(['I was born on Christmas Day, by the old calendar','I ran the Royal Mint','I have a unit of force named after me','An apple is part of my story'])},no:['Newton'],swap:{a:'Someone Else'},is:[['1|newton',1],['4|Isaac Newton',.25],['2|Einstein',null]]},
 {k:'pin',t:'Where is Machu Picchu?',x:{m:{k:'pic',id:A},x:.31,y:.62,r:2,win:'by',by:.1,a:'Machu Picchu'},no:['.31','.62','Machu'],swap:{x:.8,y:.1,a:''},is:[['0.35,0.6',1],['0.31,0.9',0],['0.31,0.8',1],['nowhere',0]]},
 {k:'either',t:'Which came first?',x:{l:[{a:'The fax machine',b:'The telephone'},{a:'Oxford University',b:'The Aztec Empire'},{a:'The Moon landing',b:'The first email'},{a:'Nintendo',b:'The Eiffel Tower opening at night'}]},swap:{l:[{a:'The telephone',b:'The fax machine'},{a:'The Aztec Empire',b:'Oxford University'},{a:'The first email',b:'The Moon landing'},{a:'The Eiffel Tower opening at night',b:'Nintendo'}]},is:[['["The fax machine","Oxford University","","The Eiffel Tower opening at night"]',.5]]},
 {k:'higher',t:'Is the next one taller or shorter?',x:{l:[{t:'The Shard',v:'310'},{t:'Eiffel Tower',v:'330'},{t:'Big Ben',v:'96'},{t:'Empire State Building',v:'443'},{t:'Blackpool Tower',v:'158'}],unit:'metres'},is:[['h1 l2 h3 l4',1],['h1 h2 - l4',.5],['h2 l2 h4 l4',.5]]},
 {k:'glimpse',t:'How many sheep were there?',x:{m:{k:'pic',id:A},m2:null,secs:5,a:'14'},no:['14'],swap:{a:'3'},is:[['14 sheep',1],['fourteen',1],['15',0]]},
 {k:'glimpse',t:'What has changed?',x:{m:{k:'pic',id:A},m2:{k:'pic',id:B},secs:8,a:'The red umbrella has gone'},no:['umbrella'],is:[['no umbrella',null]]},
 {k:'free',t:'Why is the sky blue?',x:{a:'Air scatters blue light more than red',show:true},no:['scatters'],swap:{a:''},is:[['because of the sea',null],['  ',0]]}
];
const make=(s,x={})=>{const q={t:s.t,a:'',n:'',p:1,y:s.k,x:JSON.parse(JSON.stringify({...s.x,...x}))};q.a=QZ.kindOf(q).words(q);return q};
if(process.argv.includes('--samples')){console.log(JSON.stringify(S.map(s=>({...make(s),p:QZ.kindOf({y:s.k}).make().p||1}))));process.exit()}

let bad=0,done=0;const only=process.argv[2]||'';
const ok=(name,v,more='')=>{done++;if(!v){bad++;console.log('FAILED',name,more)}};
const safe=(name,f)=>{try{return f()}catch(e){ok(name,false,e.stack.split('\n').slice(0,3).join(' | '));return undefined}};
const J=JSON.stringify,near=(a,b)=>a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-6),fair=m=>m===null||(typeof m==='number'&&m>=0&&m<=1);
const entries=q=>{const k=QZ.kindOf(q);return[['a','The Quizzards',true],['b','Us <b>two</b>',false],['c','Sofa',false]].map(([id,n,right])=>({id,n,at:4000,v:String(k.pretend?.(q,right)??'')}))};

for(const s of S){
  const N=`${s.k}: ${s.t}`;if(only&&!N.includes(only))continue;const q=make(s),k=QZ.kindOf(q),n=QZ.stages(q);
  ok(N+' is its own kind',k.id===s.k);if(k.id!==s.k)continue;
  ok(N+' has nothing left to do',k.check(q).length===0,J(k.check(q)));ok(N+' has its answer in words',!!q.a.trim());
  const before=J(q);
  for(let i=1;i<=n;i++){
    const d=QZ.ask(q,i,'seed').d,j=J(d);
    ok(N+' is small',j.length<3000,j.length);ok(N+' asks the same twice',J(QZ.ask(JSON.parse(before),i,'seed').d)===j);
    const flat=plain(j),shut=j.toLowerCase().replace(/[^\p{L}\p{N}.:]/gu,'');
    for(const w of s.no||[])ok(`${N} keeps back “${w}” at stage ${i}`,!` ${flat} `.includes(` ${plain(w)} `)&&!shut.includes(w.toLowerCase().replace(/ /g,'')),j);
    if(s.swap)ok(N+' looks the same with another answer',J(QZ.ask(make(s,s.swap),i,'seed').d)===j,`${J(QZ.ask(make(s,s.swap),i,'seed').d)}\n   ${j}`);
    safe(N+' draws its question',()=>{for(const ctx of [{},{small:true},{tv:true},{both:true}]){const h=k.html(JSON.parse(j),undefined,{code:'ABCDE',phase:'ask',...ctx});ok(N+' draws words',typeof h==='string'&&!/undefined|NaN|\[object/.test(h),h)}});
  }
  if(s.k==='higher')for(let i=1;i<=n;i++)ok(`${N} keeps back the next figure at stage ${i}`,!J(QZ.ask(q,i).d).includes(q.x.l[i].v));
  if(s.k==='letters')ok(N+' never shows every letter',QZ.ask(q,99).d.w.flat().filter(c=>!c).length>=2);
  if(s.k==='order'){const d=QZ.ask(q).d;ok(N+' isn’t given in order',J(d.l)!==J(q.x.l.map(o=>o.t)))}
  if(s.k==='pairs'){const d=QZ.ask(q).d;ok(N+' isn’t given in pairs',J(d.b)!==J(q.x.l.map(o=>o.b)))}
  for(const [v,m] of s.is||[]){const g=QZ.marks(q,[{id:'a',v,at:0}]).a;ok(`${N}: ${v} is worth ${m}`,near(g,m),g)}
  for(let i=0;i<12;i++){
    const r=String(k.pretend(q,true)),w=String(k.pretend(q,false)),m=QZ.marks(q,[{id:'r',v:r,at:0},{id:'w',v:w,at:0}]);
    ok(`${N}: the pretend right answer ${r} is right`,s.k==='free'?m.r===null:n>1&&s.k!=='higher'?m.r>0:near(m.r,1),J(m));ok(`${N}: the pretend wrong answer ${w} is wrong`,m.w===null||m.w<1||s.k==='pin',J(m));
    const t=k.text(QZ.ask(q,n).d,r);ok(N+' puts answers in words',typeof t==='string'&&t.trim()&&!/^\[|undefined|NaN/.test(t),t);
  }
  const l=entries(q),r=QZ.tell(q,l,[]).r;safe(N+' draws its answer',()=>{for(const ctx of [{},{small:true},{tv:true},{both:true}]){const h=k.html(QZ.ask(q,n).d,JSON.parse(J(r)),{code:'ABCDE',phase:'ask',...ctx});ok(N+' draws its answer in words',typeof h==='string'&&!/undefined|NaN|\[object/.test(h),h);ok(N+' escapes team names',!h.includes('<b>two'),h)}});
  safe(N+' tells with nobody there',()=>k.html(QZ.ask(q,n).d,QZ.tell(q,[],[]).r,{code:'ABCDE'}));
  ok(N+' is left as it was',J(q)===before);
  safe(N+' prints',()=>ok(N+' prints',typeof k.sheet(q)==='string'));
  // Markup in everything that is written
  const nasty='<img src=x onerror=1>"\'',dirty=o=>typeof o==='string'?/^[a-d]{20}$|^(pic|close|by|under|exact|slide|year|money|clock|long|next|all|keep|h|m|1)$/.test(o)||/^[\d.£: ]+/.test(o)?o:o.replace(/^(\W*)(.*)$/s,(_,a,b)=>a+b+nasty):Array.isArray(o)?o.map(dirty):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([a,b])=>[a,dirty(b)])):o;
  safe(N+' escapes',()=>{const z={...q,x:dirty(q.x)},e=entries(z).map(e=>({...e,n:e.n+nasty}));for(const h of [k.html(QZ.ask(z,n).d,undefined,{code:'ABCDE'}),k.html(QZ.ask(z,n).d,QZ.tell(z,e,[]).r,{code:'ABCDE'}),k.html(QZ.ask(z,n).d,QZ.tell(z,e,[]).r,{code:'ABCDE',small:true}),k.sheet(z),...(k.gallery?[k.html({},undefined,{phase:'show',v:k.gallery(z,[{id:'a',v:nasty}],'s')})]:[]),...(k.seen?[k.seen(QZ.ask(z).d,nasty,{code:'ABCDE'})]:[])])ok(N+' escapes what is written',!/<img src=x|onerror=1>"/.test(h),h)});
}

// Every kind there is, with nothing filled in and with rubbish for answers
const RUBBISH=['','   ','null','[]','{}','[[]]','[null,1,{}]','["__proto__"]','[["__proto__","x"]]','{"a":1}','-1','1e999','99|x','0|','|','h9 l9','0.5,0.5','5,5','[[["a"]]]','"',"'<b>",'x'.repeat(12000),'[[1,2,3,4],["a","b","c","d"]]','😀','٣'];
for(const k of [...QZ.kinds(),QZ.kindOf({y:'would'})]){
  if(only&&!k.id.includes(only))continue;const N='kind '+k.id;
  ok(N+' has a name, a hint and a group',k.name&&k.hint&&QZ.GROUPS.includes(k.group),J([k.name,k.hint,k.group]));ok(N+' keeps to the writing rules',!/!|please|sorry/i.test(k.name+k.hint)&&!/\.$/.test(k.hint));
  if(['text','choice'].includes(k.id))continue;
  for(const f of ['make','edit','check','words','ask','tell','html','text','sheet'])ok(`${N} has ${f}`,typeof k[f]==='function'||(f==='text'&&typeof k.seen==='function'));
  ok(N+' can be marked',!!(k.mark||k.marks));ok(N+' has a picture for the list',/^</.test(k.icon||''));ok(N+' has controls',!!(k.input||k.buzz||k.secret));
  safe(N+' stands being empty',()=>{
    const q={t:'',a:'',n:'',p:1,y:k.id,...k.make()};ok(N+' says what an empty one needs',Array.isArray(k.check(q)));q.a=k.words(q);ok(N+' gives words',typeof q.a==='string');
    const n=QZ.stages(q);ok(N+' has phases',Array.isArray(QZ.phases(q))&&QZ.phases(q)[0]==='ask');
    for(let i=1;i<=n;i++){const d=QZ.ask(q,i,'s').d;ok(N+' draws when empty',typeof(k.html(d,undefined,{code:'ABCDE',phase:'ask'})??'')==='string')}
    k.html(QZ.ask(q,n,'s').d,QZ.tell(q,[],[]).r,{code:'ABCDE',phase:'ask'});k.sheet(q);k.pretend?.(q,true);k.pretend?.(q,false);
  });
  const qs=[{t:'',p:1,y:k.id,...k.make()},...S.filter(s=>s.k===k.id).map(s=>make(s))];
  for(const q of qs)for(const v of RUBBISH)safe(`${N} stands ${v.slice(0,30)}`,()=>{const m=QZ.marks(q,[{id:'a',v,at:0,n:'A'},{id:'b',v:'x',at:9,n:'B'}],[]);ok(`${N} marks ${v.slice(0,30)} fairly`,fair(m.a),J(m));const d=QZ.ask(q,1,'s').d,t=k.text?.(d,v);ok(N+' gives rubbish as words',t===undefined||typeof t==='string');k.html(d,QZ.tell(q,[{id:'a',v,at:0,n:'A'}],[]).r,{code:'ABCDE'});if(!v.trim())ok(N+' gives nothing for nothing',!m.a)});
}

// Typed answers
for(const [s,a,y] of [['spiderman','Spider-Man',1],['spider man','Spiderman',1],['The Beatles','Beatles',1],['beetles','Beatles',1],['salt pepper','Salt and Pepper',1],['Salt & Pepper','Salt and Pepper',1],['1250','1,250',1],['1,250','1250',1],['seven','7',1],['7 dwarfs','Seven Dwarfs',1],['1.5','15',0],['14','15',0],['Zoe','Zoë',1],['lodz','Łódź',1],['strasse','Straße',1],['Oresund','Øresund',1],['москва','Москва',1],['ΑΘΗΝΑΣ','Αθήνας',1],['محمد','مُحَمَّد',1],['東京','東京',1],['京都','東京',0],['हाथी','हिथी',0],['Louis XV','Louis XVI',0],['Morroco','Morocco',1],['Phillipines','Philippines',1],['Freind','Friend',1],['Austria','Australia',0],['twenty-one','21',1],['A','a',1],['B','A',0],['UK','UK / United Kingdom',1],['united kingdom','UK / United Kingdom',1],['Paris','Paris (France)',1],['obrien',"O’Brien",1],['St Johns',"St. John's",1],['-5','5',0],['Iran','Iraq',0],['','x',0],['???','x',0],['Ｔｏｋｙｏ','Tokyo',1]])if(!only||'typed'.includes(only))ok(`typed ${s} for ${a}`,matches(s,a)===!!y);
for(const [s,n] of [['1,250 km',1250],['12 500',12500],['12,5',12.5],['1,250.50',1250.5],['1.250.000',1250000],['2.5 million',2500000],['5k',5000],['5 km',5],['twelve',12],['two hundred and five',205],['three thousand two hundred',3200],['−3',-3],['.5',.5],['٣٥',35],['about 40',40]])if(!only||'numbers'.includes(only))ok(`number ${s}`,number(s)===n,number(s));

// Words from the question round an answer, and words that only look alike
for(const [s,a,q,y] of [['80 days','80 / Eighty','In how many days did he go round the world?',1],['the river seine','Seine','Which river runs through Paris?',1],['six sides','Six','How many sides does a hexagon have?',1],['plums','Plum','Which fruit is dried to make a prune?',1],['north west','South-west','What is the opposite of north-east?',0],['south korea','North Korea','Whose capital is Pyongyang?',0],['Manet','Monet','Who painted water lilies?',0],['stalagmite','Stalactite','Which hangs down?',0],['Gambia','Zambia','Where is Lusaka?',0],['sun moon','Sun','Which is bigger, the Sun or the Moon?',0],['six or seven days','Seven','How many days are in a week?',0],['the river','Seine','Which river runs through Paris?',0],['nineteen eighty five','Nineteen eighty nine','In which year?',0],['johann gutenburg','Johannes Gutenberg','Who printed it?',1],['horse','House','What is it?',0]])if(!only||'typed'.includes(only))ok(`${s} for ${a}`,matches(s,a,q)===!!y);

// A sensible answer is right, or at least somebody's to decide, and never plainly wrong. Figures are read as people anywhere write them
if(!only||'fair'.includes(only)){
  const one=(q,v)=>QZ.marks(q,[{id:'a',v}]).a,first=(a,...l)=>{for(const [v,m] of l){const g=one({t:'What does this stand for?',y:'first',x:{a}},v);ok(`first letters: ${v} for ${a}`,g===m,String(g))}};
  first('3 blind mice',['blind mice',1],['three blind mice',1],['3 blind mice',1],['blind mouse',1],['4 blind mice',0],['big men',null],['no idea',0]);first('26 miles in a marathon / 26 miles of a marathon',['miles in a marathon',1],['26 miles in marathon',1],['marathon miles',1],['kilometres',0]);first('40 days and 40 nights',['days and nights',1],['forty days and forty nights',1]);first('88 keys on a piano',['piano keys',1],['keys',null],['80 keys on a piano',0]);first('A stitch in time saves nine',['a stitch in time saves nine',1],['stitch in time',null]);
  for(const [v,a,m] of [['fetta','Feta',1],['mozarella','Mozzarella',1],['foto','Photo',1],['Krakow','Cracow',1],['90.000','90,000',1],['90 000','90,000',1],['I think it’s Rome','Rome',1],['Rome maybe','Rome',1],['desert','Dessert',0],['Monet','Manet',0],['Henry VII','Henry VIII',0],['80.000','90,000',0]])ok(`typed: ${v} for ${a}`,one({t:'?',a},v)===(m||null),String(one({t:'?',a},v)));
  for(const [v,a,m] of [['nutcracker suite','The Nutcracker',true],['Vivaldi','Antonio Vivaldi',true],['UK','United Kingdom',true],['Death in Venice','The Merchant of Venice',false],['South Korea','North Korea',false],['Alexandra','Alexander',false],['zebra','Vivaldi',false],['Iran','Iraq',false],['Elizabeth II','Elizabeth I',false]])ok(`near: ${v} and ${a}`,QZ.typed.close(v,a)===m);
  for(const [t,...l] of [['90.000',90,9e4],['90,000',9e4,90],['90 000',9e4],['1.5m',1.5,15e5],['1,5',1.5],['ninety thousand',9e4],['1.250.000,50',1250000.5],['90mila',9e4],['1½',1.5],['half a million',5e5],['a hundred',100],['3.142',3.142,3142]])ok(`figures: ${t}`,J(QZ.typed.readings(t))===J(l),J(QZ.typed.readings(t)));
  const n=(x,v)=>QZ.tell({t:'?',y:'number',x:{win:'close',unit:'times',...x}},[{id:'a',n:'A',v}]).r.l[0].t;ok('a figure that can be read two ways is the one nearer the answer',n({n:'100000'},'90.000')==='90,000 times'&&n({n:'95'},'90.000')==='90 times'&&n({n:'3.14159'},'3,142')==='3.142 times');ok('and is shown as it was typed until then',QZ.kindOf({y:'number'}).text({unit:'times'},'90.000')==='90.000 times');
  ok('a part of an answer that can only be one of a list',one({t:'Name the seven wonders of the ancient world.',y:'list',x:{l:[{t:'Statue of Zeus'},{t:'Colossus of Rhodes'},{t:'Lighthouse of Alexandria'}],max:3}},J(['Zeus','it’s the colossus of rhodes','Lighthouse of Alexandria']))===1&&one({t:'Name the parts of the United Kingdom',y:'list',x:{l:[{t:'Northern Ireland'},{t:'Wales'}],max:2}},J(['Ireland','Wales']))===.5);
}
// Teams compared with each other
if(!only||'number'.includes(only)){
  const m=(x,...v)=>Object.values(QZ.marks({y:'number',x:{win:'close',unit:'',...x}},v.map((v,i)=>({id:'t'+i,v})))).join('');
  ok('closest wins',m({n:'100'},'90','111','?')==='100');ok('a tie shares it',m({n:'100'},'90','110')==='11');ok('going over is out',m({n:'100',win:'under'},'101','50','60')==='001');ok('nobody under',m({n:'100',win:'under'},'101','500')==='00');ok('times go round midnight',m({n:'11:50pm',as:'clock'},'00:05','11:20pm')==='10');ok('years before Christ',m({n:'44 BC',as:'year'},'50 BC','44')==='10');
  const p=QZ.marks({y:'pin',x:{m:{k:'pic',id:A},x:.5,y:.5,r:2,win:'close'}},[{id:'a',v:'0.6,0.5'},{id:'b',v:'0.5,0.65'}]);ok('a pin is measured on the picture’s own shape',p.a===0&&p.b===1,J(p));
}
// Guesses judged by the computer: 1 right, 2 close, which is never shown to the others, and 0 wrong. h: a tune, whose name has to be all there
if(!only||'guesses'.includes(only))for(const [a,yes,near,no,h] of [
  ['Snowman','snowman,a snowman,Snow man,snowmen,snowman in a hat','snowball,snow','penguin,man,fridge'],['Giraffe','giraffe,girafe,a girraffe','','horse,dog'],['Umbrella','umberella,umbrela','','rain,mushroom'],['Volcano','volcanoe,a volcano erupting','','mountain'],['Hot-air balloon','hot air balloon,a hot-air balloon','balloon,air','lamp'],['Lighthouse','light house,lighthouse','house','rocket'],
  ['Traffic jam','traffic jam,a traffic jam','traffic,jam','cars,road'],['Haunted house','haunted house,spooky house,a ghost house','house','ghost'],['Goldfish bowl','goldfish bowl,fish bowl','goldfish,bowl','aquarium'],['Tug of war','tug of war,tug-of-war','tug,war','rope'],['Monday morning','monday morning','monday,morning,sunday morning','alarm clock'],['Gravity','gravity','','apple,falling'],
  ['Flying a kite','kite,flying a kite,a man flying a kite,kite flying','flying','fishing,a dog'],['Making pancakes','pancakes,tossing a pancake,making pancakes','','making a mess,cooking,making'],['A penguin in a hurry','penguin,a penguin,running penguin,penguin in a rush','hurry','duck,running'],['Putting up a tent','tent,putting a tent up,pitching a tent','','camping,putting up a shelf'],['Washing an elephant','washing an elephant,elephant','washing a car','car'],
  ['Walking a very big dog','walking the dog,dog,walking a dog','walking','horse'],['Playing in goal','goal,saving a goal,playing in goal','','football'],['Walking on the Moon','moon walking,walking on the moon,moon','walking','astronaut'],['A waiter with too many plates','waiter,a waiter with plates','plates','juggler'],['A robot making tea','robot,a robot','','kettle'],['Losing your glasses on top of your head','losing your glasses,glasses,lost my glasses,lost glasses','','hat'],['Getting out of a hammock','hammock,getting out of a hammock','','bed'],
  ['A kettle coming to the boil','kettle,a kettle boiling','boil','train'],['A creaky door','creaky door,door creaking,squeaky door','door','mouse'],['A sheep with a complaint','sheep,angry sheep','','goat'],['Popcorn in a pan','popcorn','','fireworks'],['A cat that wants to come in','cat,a cat','','dog'],['An old car that won’t start','car,a car,old car,car not starting','','lorry'],['A dripping tap','tap,a tap dripping,dripping tap','dripping','rain'],['A coffee machine','coffee machine','coffee,washing machine','kettle'],
  ['Riding a bike','bike,bicycle,riding a bicycle','riding a horse','running'],['Building flat-pack furniture','furniture,flat pack furniture','building a wall','hammer'],['Father Christmas / Santa','santa,father christmas,santa claus','','reindeer'],['The Eiffel Tower','eiffel tower','eiffel,tower','pylon'],['Someone slipping on a banana','banana,slipping on a banana skin','slipping','falling'],['Swimming','swimming','','fish'],
  ['Jingle Bells','jingle bells','bells','silent night',1],['Happy Birthday to You / Happy Birthday','happy birthday','birthday','jingle bells',1],['The Blue Danube','blue danube,the blue danube','danube','happy birthday',1],['Row, Row, Row Your Boat / Row Your Boat','row row row your boat,row your boat','row,boat','greensleeves',1]
])for(const [l,m] of [[yes,1],[near,2],[no,0]])for(const v of l.split(',').filter(Boolean)){const g=QZ.kindOf({y:h?'hum':'act'}).hit({y:'act',x:{secret:a}},v);ok(`“${v}” for “${a}” is ${['wrong','right','close'][m]}`,g===m,String(g))}
// What comes with the answer: who did what, and the answer itself for something performed
if(!only||'reveal'.includes(only)){
  const T3=(a,b,c)=>[a,b,c].map((v,i)=>({id:'t'+i,n:['Ann','Bob','Cat'][i],v,at:1000*(i+1)})).filter(e=>e.v),say=(q,l,v=[])=>{const o=QZ.tell(q,l,v);return QZ.kindOf(q).html(QZ.ask(q,99).d,JSON.parse(J(o.r)),{code:'ABCDE',phase:'ask'})};
  for(const y of ['act','hum','noise','sketch']){
    const q={t:'What is it?',y,x:{secret:'Making a cup of tea'}},l=T3('▸','making a cup of tea','a kettle'),v=y==='sketch'?[l[1],l[2]]:[],h=say(q,y==='sketch'?[l[0]]:l,v),m=QZ.marks(q,y==='sketch'?[l[0]]:l,v);
    ok(y+' shows its answer and who guessed it',h.includes('Making a cup of tea')&&/Guessed by Bob/.test(h)&&/by Ann/.test(h),h);ok(y+' leaves the team that was up to the pages',!('t0' in m)&&m.t1===1&&m.t2===0,J(m));
    ok(y+' says nothing of a guess that waits',!/Nobody/.test(say(q,T3('▸','a cup',''))),'');ok(y+' says when nobody got it',/Nobody got it/.test(say(q,T3('▸','a kettle',''))));
  }
  const d='D1.AAAAAABB';ok('a drawing by the team that was up is still a drawing',/<svg/.test(QZ.kindOf({y:'sketch'}).seen({},'▸'+d,{}))&&QZ.kindOf({y:'sketch'}).text({},'▸'+d)==='A drawing');
  ok('who shows its answer when nobody chose it',say({t:'Who?',y:'who',x:{a:'Ned',names:['Sam','Ann']}},T3('Sam','Ann','')).includes('Ned'));
  const o={t:'',y:'order',x:{l:[{t:'One'},{t:'Two'},{t:'Three'}]}},r=QZ.tell(o,T3('["One","Two","Three"]','["Two","One","Three"]','')).r;ok('the answer says how each team did',QZ.won(r,'Ann')===1&&Math.abs(QZ.won(r,'Bob')-1/3)<.01&&QZ.won(r,'Cat')===undefined,J(r));
  ok('and who did best',/Ann got it all/.test(say(o,T3('["One","Two","Three"]','["Two","One","Three"]',''))));
  const all_=QZ.tell(o,T3('["One","Two","Three"]','["One","Two","Three"]','')).r,line=r=>QZ.kindOf(o).html(QZ.ask(o,99).d,r,{code:'ABCDE'});ok('everyone who plays got it all',/Everyone got it all/.test(line(all_)));ok('and with somebody who sent nothing, only those who did',/Ann and Bob got it all/.test(line({...all_,quiet:1})),line({...all_,quiet:1}));
  const f={t:'Why?',y:'free',x:{a:'Because',show:true}},g=say(f,T3('No idea','',''));ok('free shows the answer and who wrote what',g.includes('Because')&&g.includes('No idea')&&g.includes('Ann'),g);
}
// A lie, the truth typed for one, and answers that mean the same
if(!only||'crowd'.includes(only)){
  const T=l=>l.map(([n,v])=>({id:n,n,v})),q={t:'Before rubber erasers, people rubbed out pencil marks with …',y:'bluff',or:'stale bread / crusts',x:{a:'bread',more:['candle wax','a goose feather']}},k=QZ.kindOf(q);
  for(const [v,is] of [['Bread',1],['some bread!',1],['their bread',1],['crusts',1],['I think it’s bread',1],['brade',0],['a breadknife',0],['earwax',0],['',0]])ok(`the truth: ${v}`,k.known(q,v)===!!is);
  ok('somebody told of the truth has their lie kept beside it',k.knew('bread','bread')==='✓bread\n'&&k.knew('two geese','bread')===''&&k.lie('✓bread\ntwo geese')==='two geese'&&k.text({},'✓bread\ntwo geese')==='two geese');
  const l=T([['Ann','✓bread\ntwo geese'],['Bob','earwax'],['Cat','Bread'],['Dee','a sock']]),g=k.gallery(q,l,'s').l,at=t=>g.find(o=>o.t===t).k,v=T([['Ann',at('Earwax')],['Bob',at('Two geese')],['Cat',at('Earwax')],['Dee',at('Bread')]]),m=QZ.marks(q,l,v),r=QZ.tell(q,l,v).r;
  ok('nothing in the vote says who knew',!/✓|Ann|Cat/.test(J(g))&&g.length===4,J(g));ok('knowing scores, fooling scores, and whoever knew falls for nothing',J(m)===J({Ann:2,Bob:0,Cat:1,Dee:1}),J(m));
  const u=k.unfold(r),end=u.at(-1);ok('the truth comes last, and each lie says who chose it before who wrote it',end[1]==='end'&&u.at(-2)[1]==='wait'&&u.every((s,i)=>!i||s[0]>=u[i-1][0])&&J(u.filter(s=>r.l[s[2]]?.t==='Two geese').map(s=>s[1]))===J(['lie','fell','by'])&&!u.some(s=>r.l[s[2]]?.yes),J(u));
  ok('nobody hears that their lie fooled nobody',!/obody (fell|chose)|Fooled nobody/.test(k.html({},r,{})+J(['Ann','Bob','Cat','Dee'].map(n=>k.mine({},r,n)))));
  const P={t:'Name something people say to the television.',y:'poll',x:{win:'same'}},n=(l,x={})=>QZ.tell({...P,x:{...P.x,...x}},l.map((v,i)=>({id:'t'+i,n:'T'+i,v}))).r.l.map(o=>o.c).join('');
  ok('one answer in several ways',n(['Rubbish','Rubish','That’s rubbish'])==='3'&&n(['Bad knees','I’ve got a bad knee','bad knee'])==='3'&&n(['tea','coffee','iced tea'])==='111'&&n(['a house','a horse'])==='11');ok('two that somebody has joined',n(['Bad knees','My knee','Two left feet'],{same:[['Bad knees','My knee']]})==='21');
  const W={t:'Who is most likely to sing?',y:'likely',x:{from:'teams',win:'same'}},w=T([['Ann','Dee'],['Bob','Dee'],['Dee','Ann']]);ok('being everybody’s choice scores',J(QZ.marks(W,w))===J({Ann:1,Bob:1,Dee:1})&&/chose you/.test(QZ.kindOf(W).mine({win:'same'},QZ.tell(W,w).r,'Dee').t));
}
// Two teams can only vote for each other's, so each gives a mark out of five, and the higher one wins, or both score where a quiz gives a point for each vote, as its screens say. With more teams it is votes, and a plain vote from a page of the version before is taken
if(!only||'marks'.includes(only)){
  const E=(...l)=>l.map(([n,v])=>({id:n,n,v})),V=(...l)=>l.filter(([,v])=>v).map(([n,v])=>({id:n,n,v})),made=[['Ann','A very old hat'],['Bob','My other car']];
  for(const [name,q,l,lower,own] of [['line',{t:'Finish it',y:'line',x:{by:'vote'}},made,0],['draw',{t:'Draw it',y:'draw',x:{by:'vote'}},[['Ann','D1.0.aa'],['Bob','D1.0.bb']],0],['a point for each',{t:'Show it',y:'show',x:{by:'each'}},made,1],['own words',{t:'Why?',y:'free',p:2,x:{a:'',vote:1}},made,.5],['dare',{t:'Do it',y:'dare',x:{by:'vote'}},[['Ann','We did it'],['Bob','We did it']],0,1]]){
    const k=QZ.kindOf(q),e=E(...l),v=k.gallery(q,e,'s',2),of=n=>v.l.find(o=>own?o.t===n:(o.t||o.g)===e.find(x=>x.n===n).v)?.k||k.gallery(q,e.filter(x=>x.n===n),'s').l[0].k,mark=(n,m)=>of(n)+(v.two&&m?'='+m:''),is=(votes,want,t)=>{const m=QZ.marks(q,e,votes);ok(`${name}, two teams: ${t}`,J([m.Ann,m.Bob])===J(want),J(m))},say=votes=>k.html({},QZ.tell(q,e,votes).r,{}).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
    ok(`${name}: two teams give marks`,v.two===1&&!/Ann|Bob/.test(J(own?{}:v)),J(v));ok(`${name}: three don’t, though only two sent something`,!k.gallery(q,e,'s',3).two&&!k.gallery(q,e,'s').two);ok(`${name}: nor does one`,!k.gallery(q,e.slice(0,1),'s',2).two);
    const won=V(['Ann',mark('Bob',2)],['Bob',mark('Ann',4)]),draw=V(['Ann',mark('Bob',3)],['Bob',mark('Ann',3)]),half=V(['Ann',mark('Bob',5)]);
    const all=q.x.by==='each',note=v=>{const b={innerHTML:'',querySelector:()=>({children:[]})};k.voteInput(b,v,'',()=>{},{mine:l[0][1],me:'Ann'});return b.innerHTML};
    is(won,[1,lower],all?'a point for each, whatever the marks':'the higher mark wins');ok(`${name}: what is said before the marks is what happens`,!!v.all===all&&/The higher mark wins/.test(note(v))===!all&&/You both score/.test(note(v))===all,note(v).slice(0,200));ok(`${name}: and what is said after`,/both score/.test(say(won))===all,say(won));
    ok(`${name}: the screen has both marks and who won`,/The higher mark goes to Ann/.test(say(won))&&/4 out of 5/.test(say(won))&&/2 out of 5/.test(say(won))&&!/vote/.test(say(won)),say(won));
    is(draw,[1,1],'the same mark, and both score');ok(`${name}: and says so`,/The same mark, so both score/.test(say(draw))&&say(draw).match(/3 out of 5/g)?.length===2,say(draw));is(half,[1,1],'one mark alone, and both score');ok(`${name}: and says that too`,/Only one mark came in, so both score/.test(say(half)),say(half));
    is(V(['Ann',of('Bob')],['Bob',of('Ann')]),[1,1],'two plain votes, as before');is(V(['Ann',of('Bob')],['Bob',mark('Ann',1)]),[1,1],'a mark beside a plain vote is a vote');is(V(['Bob',of('Ann')]),[1,0],'one plain vote, as before');is(V(['Ann',mark('Ann',5)],['Bob',mark('Ann',1)]),[1,1],'nobody marks their own');
    const f=k.mine?.({},QZ.tell(q,e,won).r,'Ann');if(k.mine)ok(`${name}: and each hears how it went`,f?.yes===1&&/4 out of 5/.test(f.t)&&!!k.mine({},QZ.tell(q,e,won).r,'Bob').yes===all&&/both score/.test(k.mine({},QZ.tell(q,e,won).r,'Bob').t)===all,J(f));
    const t=[...l,['Cat',own?'We did it':q.y==='draw'?'D1.0.cc':'Three']],g=E(...t),w=k.gallery(q,g,'s',3),m=QZ.marks(q,g,V(['Ann',of('Bob')],['Bob',of('Ann')],['Cat',of('Ann')]));ok(`${name}, three teams: votes, and the most win`,!w.two&&w.l.length===3&&m.Ann===(q.x.by==='each'?2:1)&&m.Bob===(q.x.by==='each'?1:lower)&&m.Cat===0,J(m));
    const c=QZ.marks(q,e,V(['Ann',mark('Bob',5)],['Bob',mark('Ann',1)],['Cat',of('Ann')]));ok(`${name}: a third who comes in meanwhile and votes makes votes of the marks`,c.Ann===(q.x.by==='each'?2:1)&&c.Bob===(q.x.by==='each'?1:lower),J(c));
  }
}
console.log(`${done} checks, ${bad} failed. ${QZ.kinds().length} kinds`);process.exitCode=bad?1:0;
