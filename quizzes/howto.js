(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='0e25a22eec'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('0e25a22eec'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The "How it works" screen: up to four lines, and a small phone that shows the kind of question being answered.
// QZ.how.screen(f, page, o) draws it from a frame with f.how: {y: [{y kind, s its settings}], paper, aloud}. QZ.how.fit makes it fit and QZ.how.play moves it
{
const {esc,how}=QZ,calm=matchMedia('(prefers-reduced-motion:reduce)');
const L=(...l)=>l.map(t=>t[0]==='*'?{t:t.slice(1),r:1}:{t}),J=JSON.stringify,id=c=>c.repeat(20),svg=(w,h,s)=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`)}`;
// Drawings that stand in for pictures
const PIC={
  [id('a')]:svg(400,300,'<rect width="400" height="300" fill="#a8dcef"/><path d="M60 90q50-50 120-30t110 0 70 60-30 90-110 40-120-30-40-130z" fill="#5cab7c"/><path d="M120 170l40-60 30 40 20-24 40 54z" fill="#f4f6fa"/><path d="M230 90q30 40 10 90" fill="none" stroke="#1261ad" stroke-width="7"/>'),
  [id('b')]:svg(200,200,'<rect width="200" height="200" fill="#ffd9a0"/><path d="M55 60h80v70q0 30-40 30t-40-30z" fill="#cf3219"/><path d="M135 78q34 0 30 28t-34 24" fill="none" stroke="#cf3219" stroke-width="13"/>'),
  [id('c')]:svg(200,200,'<rect width="200" height="200" fill="#cfe8b9"/><path d="M96 90h10v80H96z" fill="#5b3a1e"/><circle cx="101" cy="76" r="46" fill="#2f7d4f"/>'),
  [id('d')]:svg(200,200,'<rect width="200" height="200" fill="#a9c4ff"/><path d="M40 130h120l-22 36H62z" fill="#8a5426"/><path d="M96 36h7v90h-7z" fill="#1c1420"/><path d="M108 40l46 76h-46z" fill="#fff"/>'),
  [id('e')]:svg(200,200,'<rect width="200" height="200" fill="#f49ab4"/><circle cx="100" cy="104" r="52" fill="#f6b91c"/><circle cx="82" cy="94" r="7" fill="#1c1420"/><circle cx="118" cy="94" r="7" fill="#1c1420"/><path d="M76 118q24 24 48 0" fill="none" stroke="#1c1420" stroke-width="7" stroke-linecap="round"/>'),
  [id('f')]:svg(360,240,'<rect width="360" height="240" fill="#93cfea"/><path d="M0 190h360v50H0z" fill="#5cab7c"/><g stroke="#fff" stroke-width="3"><path d="M90 120v70M180 110v80M270 126v64"/></g><g><ellipse cx="90" cy="84" rx="32" ry="40" fill="#cf3219"/><ellipse cx="180" cy="72" rx="32" ry="40" fill="#f6b91c"/><ellipse cx="270" cy="90" rx="32" ry="40" fill="#5a1c48"/></g>')
};
// Two other teams, for screens that compare teams
const at=(us,...o)=>[{id:'u',n:'You',v:us,at:1},...o.map((v,i)=>({id:'o'+i,n:['Table four','The Smiths','Lisbon'][i],v,at:2+i}))];
const UPS='The team that’s up',REST='Everyone else',G='▸',act=(does,secret,guess)=>({x:{secret},f:[{who:UPS,up:0},{who:UPS,up:1},{who:REST,rest:guess.slice(0,2)},{who:REST,rest:guess}]});
// A drawing in the way the paper keeps it: a colour, a thickness and points
const CH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',n2=n=>CH[n>>6]+CH[n&63],stroke=(c,w,p)=>CH[c]+CH[w]+n2(p[0][0])+n2(p[0][1])+p.slice(1).map(([x,y])=>'_'+n2(x)+n2(y)).join('');
const CAT=[[0,1,[[300,250],[280,140],[360,200],[440,200],[520,140],[500,250],[510,340],[400,400],[290,340],[300,250]]],[3,1,[[350,270],[351,271]]],[3,1,[[450,270],[451,271]]],[0,0,[[380,330],[400,345],[420,330]]],[0,0,[[340,310],[200,290]]],[0,0,[[460,310],[600,290]]]].map(s=>stroke(...s)),cat=n=>'D1.'+CAT.slice(0,n).join('.');
// Each kind: t a question, x its fields, f the moments shown one after another.
// v an answer in the kind's own controls, vote the same for a vote, r the answer given, with everyone's answers, h anything else
const EG={
  text:()=>({t:'What is the capital of France?',f:[{type:''},{type:'Par'},{type:'Paris',in:1}]}),
  choice:()=>({t:'Which is the largest?',f:[{pick:-1},{pick:1},{pick:1,in:1}],o:['A mouse','A whale','A horse']}),
  number:s=>({year:{t:'When did people first walk on the Moon?',n:'1969',v:['19','1965'],o:'1980'},money:{t:'What does this mug cost?',n:'8',v:['','7.50'],o:'12'},clock:{t:'What time does the sun rise?',n:'6:10am',v:['','6:30am'],o:'8am'},long:{t:'How long is the song?',n:'3:45',v:['','3:30'],o:'5:00'},slide:{t:'How much of the Earth is sea?',n:'71',v:['50','65'],o:'40',u:'%',lo:'0',hi:'100'}})[s.as]||{t:'How many sweets are in the jar?',n:'240',v:['2','210'],o:'400'},
  several:()=>({t:'Which of these can fly?',x:{l:L('*Owl','Pig','*Bee','Snail'),say:true},f:[{v:''},{v:J(['Owl'])},{v:J(['Owl','Bee'])},{r:J(['Owl','Bee'])}]}),
  truth:()=>({t:'A duck can swim.',x:{r:0,w:['True','False']},f:[{v:''},{v:'1'},{r:'1'}]}),
  odd:()=>({t:'Which is the odd one out?',x:{l:L('Pear','Plum','*Cup','Fig'),why:'You can eat the others.'},f:[{v:''},{v:'Cup'},{r:'Cup'}]}),
  pics:()=>({t:'Which one would you drink from?',x:{l:['b','c','d','e'].map(c=>({k:'pic',id:id(c),...(c==='b'?{r:1}:{})}))},f:[{v:''},{v:id('b')}]}),
  order:()=>({t:'Smallest first',x:{l:L('Ant','Cat','Horse','Whale'),top:'Smallest',end:'Largest'},f:[{v:''},{v:J(['Ant','Whale','Cat','Horse'])},{v:J(['Ant','Cat','Horse','Whale'])}]}),
  pairs:()=>({t:'Who lives where?',x:{l:[{a:'Bird',b:'Nest'},{a:'Bee',b:'Hive'},{a:'Horse',b:'Stable'}]},f:[{v:''},{v:J([['Bird','Nest']])},{v:J([['Bird','Nest'],['Bee','Hive']])},{v:J([['Bird','Nest'],['Bee','Hive'],['Horse','Stable']])}]}),
  sort:()=>({t:'Hot or cold?',x:{g:[{n:'Hot',l:'Soup\nToast'},{n:'Cold',l:'Ice cream\nSnow'}]},f:[{v:''},{v:J([['Ice cream','Cold']])},{v:J([['Ice cream','Cold'],['Snow','Cold']])},{v:J([['Ice cream','Cold'],['Snow','Cold'],['Soup','Hot'],['Toast','Hot']])}]}),
  wall:()=>{const g=[['Red','Blue','Pink','Green'],['Cat','Dog','Cow','Pig'],['Hat','Sock','Coat','Glove'],['Tea','Milk','Water','Juice']];return{t:'Find the groups',x:{g:g.map((l,i)=>({n:'Group '+(i+1),l}))},f:[{v:''},{v:J(g.slice(0,1))},{v:J(g.slice(0,2))},{v:J(g)}]}},
  list:()=>({t:'Name some vegetables',x:{l:L('Carrot','Pea','Potato','Onion','Leek'),max:3},f:[{v:''},{v:J(['Carrot'])},{v:J(['Carrot','Pea'])},{v:J(['Carrot','Pea','Leek'])}]}),
  blanks:s=>({t:'What’s missing?',x:{t:'The cat [sat] on the [mat].',...(s.pick?{pick:'1',more:'hat'}:{})},f:[{v:''},{v:J(['sat',''])},{v:J(['sat','mat'])}]}),
  jumble:()=>({t:'It’s an animal',x:{a:'Tiger',s:'Greti'},f:[{v:''},{v:'TIG'},{v:'TIGER'}]}),
  vowels:s=>({t:'It’s a meal',x:{a:'Fish and chips',gap:s.own?'keep':''},f:[{v:''},{v:'Fish'},{v:'Fish and chips'}]}),
  first:()=>({t:'What does it stand for?',x:{a:'7 days in a week'},f:[{v:''},{v:'7 days'},{v:'7 days in a week'}]}),
  letters:()=>({t:'It’s an animal',x:{a:'Tiger'},f:[{v:'',stage:1},{v:'',stage:2},{v:'2|Tiger',stage:2}]}),
  clues:()=>({t:'What am I?',x:{l:L('I have hands','I have a face','I tell the time'),a:'A clock'},f:[{v:'',stage:1},{v:'',stage:2},{v:'2|A clock',stage:2}]}),
  pin:s=>({t:'Where are the mountains?',x:{m:{k:'pic',id:id('a')},x:.46,y:.5,r:1.33,win:s.win||'close',by:.08},f:[{v:''},{v:'.62,.36'},{v:'.45,.48'}]}),
  either:()=>({t:'Which is bigger?',x:{l:[{a:'The Sun',b:'The Moon'},{a:'A bus',b:'A bike'},{a:'A lake',b:'A pond'}]},f:[{v:''},{v:J(['The Sun','',''])},{v:J(['The Sun','A bus','A lake'])}]}),
  higher:()=>({t:'Which weighs more?',x:{l:[{t:'A cat',v:'4'},{t:'A cow',v:'600'},{t:'A dog',v:'20'}],unit:'kg'},f:[{v:'',stage:1},{v:'h1',stage:1},{v:'h1',stage:2},{v:'h1 l2',stage:2}]}),
  glimpse:s=>({t:s.two?'What has changed?':'How many balloons were there?',f:[{h:`<img class="h-pic" src="${PIC[id('f')]}" alt="">`},{h:'<p class="h-gone">Gone</p>'},{h:'<p class="h-gone">Gone</p>',type:s.two?'':'3',in:1}]}),
  free:()=>({t:'Why is the sky up?',x:{a:''},f:[{v:''},{v:'Because it got'},{v:'Because it got tired of being down.'}]}),
  buzzer:s=>({t:'What is the capital of Italy?',f:[{buzz:'Buzz',c:'ready'},{buzz:'Buzz',c:'ready down'},...(s?.typed?[{type:'Ro'},{type:'Rome',in:1}]:[{buzz:'You’re first',c:'first',h:'<p class="h-say">Rome</p>'}])]}),
  draw:()=>({t:'Draw a cat',f:[1,3,4,6].map(n=>({art:cat(n)}))}),
  sketch:()=>({t:'What is it?',f:[{who:UPS,secret:'A cat'},{who:UPS,art:cat(1)},{who:REST,art:cat(4),type:'A c'},{who:REST,art:cat(6),type:'A cat',in:1}]}),
  bluff:()=>({t:'Snails can sleep for how long?',x:{a:'Three years',more:['A month']},f:[{v:'A whole'},{v:'A whole summer'},{vote:''},{vote:'Three years'}]}),
  line:s=>({t:s.how==='caption'?'What is he thinking?':'I knew the party was over when…',x:{how:s.how||'finish'},f:[{v:''},{v:s.how==='caption'?'Not Monday again':'the cake left'},{vote:'',l:['the cake left','someone hoovered','the dog went home']},{vote:'someone hoovered',l:['the cake left','someone hoovered','the dog went home']}]}),
  act:()=>({t:'What are they doing?',...act('','Riding a horse','Riding a horse')}),
  hum:()=>({t:'What’s the tune?',...act('','Any song','Is it a waltz')}),
  noise:()=>({t:'What’s this noise?',...act('','A drill','A drill')}),
  describe:()=>({t:'What are they describing?',x:{secret:'Windmill\nBicycle: wheels'},f:[{who:UPS,secret:'Windmill',go:1},{who:REST,h:'<p class="h-say">Windmill</p>'},{who:UPS,secret:'Bicycle',go:1}]}),
  who:()=>({t:'Who said this?',x:{from:'names',names:['Ana','Ben','Cho'],a:'Ben'},f:[{v:''},{v:'Ben'}]}),
  likely:s=>({t:'Who’s most likely to be late?',x:{from:'names',names:['Ana','Ben','Cho'],win:s.win||'same'},f:[{v:''},{v:'Ben'},{r:'Ben',only:['Ben','Cho']}]}),
  poll:s=>({t:'Name a yellow fruit',x:{win:s.win||'same'},f:[{v:''},{v:s.win==='only'?'A quince':'A banana'},{r:s.win==='only'?'A quince':'A banana',only:['A banana','A lemon']}]}),
  rather:s=>({t:'Would you rather…',x:{o:['Only eat soup','Only eat toast'],win:s.win||'same'},f:[{v:''},{v:'Only eat toast'},{r:'Only eat toast',only:['Only eat soup','Only eat toast']}]}),
  knows:()=>({t:'What’s their favourite biscuit?',x:{o:['Ginger nut','Toffee','Wafer']},f:[{who:UPS,v:G+'Toffee',me:1},{who:REST,v:''},{who:REST,v:'Toffee'}]}),
  fib:()=>({t:'Which one isn’t true?',x:{},f:[{who:UPS,v:`${G}-\nWe have two cats\nI was born on a boat\nWe never lock the shed`,me:1},{who:UPS,v:`${G}1\nWe have two cats\nI was born on a boat\nWe never lock the shed`,me:1},{who:REST,vote:'',fib:1},{who:REST,vote:'I was born on a boat',fib:1}]}),
  show:()=>({t:'Show us your oldest mug',x:{by:'vote'},f:[{v:''},{v:'p:'+id('b')}]}),
  hunt:()=>({t:'Find something with a handle',x:{win:'first'},f:[{v:''},{v:'Found it'}]}),
  dare:()=>({t:'Pat your head and rub your tummy',x:{by:'all'},f:[{v:''},{v:'We did it'}]}),
  trail:()=>({t:'Follow the trail',x:{l:[{t:'I bark',a:'Dog'},{t:'I purr',a:'Cat'},{t:'I moo',a:'Cow'}]},f:[{v:''},{v:J(['Dog'])},{v:J(['Dog','Cat'])}]}),
  share:s=>({t:'What can you see from your window?',x:{as:s.as||'words'},f:s.as==='draw'?[{art:cat(2)},{art:cat(6)}]:s.as==='photo'?[{v:''},{v:'p:'+id('c')}]:[{v:''},{v:'A very fat pigeon'}]})
};
const IN='<i class="in">In</i>',line=(v,on)=>`<label class="af ${on?'ok':''}"><input tabindex="-1" value="${esc(v)}" placeholder="Type your answer">${on?IN:''}</label>`;
const card=(t,say)=>`<div class="h-card"><b>${esc(t)}</b><span>${esc(say)}</span></div>`;
// One moment of an example, drawn by the kind itself
function moment(e,k,f){
  if(f.buzz)return`<div class="h-buzz ${f.c}">${esc(f.buzz)}</div>${f.h||''}`;
  if(f.pick!==undefined)return`<div class="choose"><div>${e.o.map((t,i)=>`<button type="button" tabindex="-1" aria-pressed="${i===f.pick}"><b>${'ABC'[i]}</b><span>${esc(t)}</span>${i===f.pick&&f.in?IN:''}</button>`).join('')}</div></div>`;
  if(f.secret)return card(f.secret,f.go?'Don’t say this word':'Only you can see this');
  const art=f.art?`<div class="h-art">${k.seen({},f.art,{})}</div>`:'';if(f.art||f.h||f.type!==undefined)return art+(f.h||'')+(f.type!==undefined?line(f.type,f.in):'');
  if(f.up!==undefined)return f.up?card(e.x.secret,'Only you can see this'):card('You’re up','Press to see your secret');
  if(f.rest!==undefined)return line(f.rest,f.rest.length>2);
  const q={t:e.t,p:1,y:k.id,x:e.x},ctx={label:'',small:true,both:true,code:'',phase:f.vote===undefined?'ask':'vote',seed:'eg',me:'You',teams:[],upload(){},...(f.who?{acting:!!f.me,act:{n:f.me?'You':'Table four'}}:{})},d=QZ.ask(q,f.stage||1,'eg').d||{},b=document.createElement('div');
  if(f.r!==undefined)return`<div class="h-big">${k.html(d,QZ.tell(q,at(f.r,...(f.only||[]))).r,{...ctx,both:false})}</div>`;
  if(f.vote!==undefined){const l=f.fib?[{id:'o0',n:'Table four',v:e.f[1].v}]:at(...(f.l||['A whole summer','Forty winks'])),v=k.gallery(q,l,'eg');k.voteInput(b,v,v.l.find(o=>o.t===f.vote)?.k||'',()=>{},{...ctx,voting:true,v,mine:f.fib?'':f.l?f.l[0]:'A whole summer'})}
  else k.input(b,d,f.v,()=>{},ctx);
  for(const i of b.querySelectorAll('input'))i.setAttribute('value',i.value);for(const i of b.querySelectorAll('textarea'))i.textContent=i.value;for(const i of b.querySelectorAll('button,input,textarea,[tabindex]'))i.tabIndex=-1;
  return b.innerHTML;
}
const number=(e,s)=>e.f?e:{t:e.t,x:{as:s.as||'',n:e.n,win:s.win||'close',by:'5',unit:e.u||(s.as==='money'?'£':s.as==='long'?'m':''),lo:e.lo||'',hi:e.hi||''},f:[{v:e.v[0]},{v:e.v[1]},...(s.win==='exact'?[]:[{r:e.v[1],only:[e.o]}])]};
// The moments of one kind of question, as pages of a small phone
function pages({y,s={}}){
  const make=EG[y]||EG.text;const src=QZ.src,k=QZ.kinds().find(k=>k.id===y);
  try{QZ.src=(c,m)=>PIC[m?.id]||src(c,m);const e=number(make(s),s);return e.f.map(f=>`<p class="h-who">${esc(f.who||'')}</p><p class="h-q">${esc(e.t)}</p><div class="h-in yin">${moment(e,k,f)}</div>`)}catch(x){console.error(x);return[]}finally{QZ.src=src}
}
const PAPER='<div class="h-paper"><p><b>1</b><i>Paris</i></p><p><b>2</b><i>17</i></p><p><b>3</b><i>A penguin</i></p><p><b>4</b><i></i></p></div>',ALOUD='<div class="h-loud"><p>What is the capital of Italy?</p><p class="h-say">Rome</p></div>';
how.screen=(f,page,o)=>{
  const h=f.how,l=(Array.isArray(f.rules)?f.rules:[]).slice(0,4).map(String),kinds=(Array.isArray(h.y)?h.y:[]).slice(0,3),all=h.paper||h.aloud?[]:kinds.flatMap(pages),who=/<p class="h-who">[^<]/.test(all.join(''));
  return page(String(f.top||''),`<div class="how"><div class="h-words"><p class="r">How it works</p><h2>${esc(f.h||'')}</h2><ol>${l.map((t,i)=>`<li style="--i:${i}">${esc(t)}</li>`).join('')}</ol></div><div class="h-eg" aria-hidden="true"><div class="h-phone ${who?'':'h-solo'} ${all.length?'':'h-flat'}">${all.length?all.map((p,i)=>`<div class="h-page ${i?'':'on'}">${p}</div>`).join(''):h.aloud?ALOUD:PAPER}</div></div></div>`,o);
};
// The lines get smaller until they fit beside the phone, and the phone is made as large as its space
how.fit=main=>{
  const w=main.querySelector('.how');if(!w)return;const tv=document.body.classList.contains('tv'),words=w.querySelector('.h-words'),eg=w.querySelector('.h-eg'),p=eg.firstElementChild;
  const under=eg.offsetTop>words.offsetTop+9,most=under?w.clientHeight*(eg.offsetParent===null?1:.6):words.clientHeight+1,tall=()=>words.lastElementChild.getBoundingClientRect().bottom-words.firstElementChild.getBoundingClientRect().top;
  words.style.setProperty('--k',1);for(let k=1;k>.45&&(tall()>most||words.scrollWidth>words.clientWidth+1);){k*=.94;words.style.setProperty('--k',k.toFixed(3))}
  const z=Math.min(eg.clientWidth/(p.offsetWidth+8),eg.clientHeight/(p.offsetHeight+8),tv?1.9:1.7);p.style.transform=`translate(-50%,-50%) scale(${Math.max(.1,z).toFixed(3)})`;eg.classList.toggle('h-tiny',z<.45);
};
let timer=0;
how.play=main=>{
  const l=[...(main?.querySelectorAll('.h-page')||[])];if(l[0]?.dataset.going)return;clearTimeout(timer);if(l.length<2)return;let i=0;
  const show=n=>l.forEach((p,j)=>p.classList.toggle('on',j===n));if(calm.matches)return show(l.length-1);l[0].dataset.going=1;
  const go=()=>{if(!l[0].isConnected)return;i=(i+1)%l.length;show(i);timer=setTimeout(go,i===l.length-1?3200:1500)};timer=setTimeout(go,1700);
};
}
