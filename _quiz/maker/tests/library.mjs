// The ready-made questions and quizzes, without a browser: node maker/tests/library.mjs [show, to print the nine quizzes]
import fs from 'node:fs';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const site=fileURLToPath(new URL('../site/',import.meta.url)),packs={};
for(const n of fs.readdirSync(site).sort())if(/^library-.*\.json$/.test(n))packs[n.slice(8,-5)]=JSON.parse(fs.readFileSync(site+n,'utf8')).q;
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='classList'?{contains:()=>false,add(){},remove(){}}:k==='length'?0:k==='querySelectorAll'?()=>[]:el(),apply:()=>el(),set:()=>true}),store={};
const page={console,setTimeout,clearTimeout,URL,URLSearchParams,Math,Date,JSON,TextEncoder,TextDecoder,atob,btoa,location:{hash:'',href:'https://x/quizzes/solo.html',origin:'https://x',pathname:'/quizzes/solo.html',search:''},navigator:{},history:{pushState(){},replaceState(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},
 localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}},sessionStorage:{getItem:()=>null,setItem(){}},
 fetch:async u=>({ok:true,json:async()=>JSON.parse(JSON.stringify(/library-all/.test(u)?packs:/days\.json/.test(u)?JSON.parse(fs.readFileSync(site+'days.json','utf8')):{q:packs[/library-(\w+)\.json/.exec(u)[1]]}))}),
 document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>el(),createElement:()=>el(),documentElement:{style:{setProperty(){}}},head:el(),body:el()},
 QZ:{esc:t=>String(t??''),src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>'',wear(){},scene:()=>'',theme:()=>({pal:[['a','b']],base:'#000000'}),tones:()=>'',badge:()=>'',blankR:i=>({id:'r'+Math.random(),q:[]}),blank:(t,h)=>({title:t,theme:h,rounds:[]}),id:()=>'i'+Math.random()}};
page.window=page;page.globalThis=page;vm.createContext(page);process.on('unhandledRejection',()=>{});
for(const f of ['types.js','types-think.js','types-party.js','library.js','been.js','solo.js','alone.js'])vm.runInContext(fs.readFileSync(site+f,'utf8'),page,{filename:f});
const QZ=page.QZ,T=QZ.aloneTest,L=QZ.library;await T.load();
let n=0,bad=0;const ok=(v,t)=>{n++;if(!v){bad++;console.log('NO ',t)}},same=(a,b)=>[...a].sort().join()===[...b].sort().join(),kind=q=>q.y||(q.o?'choice':'text'),key=q=>JSON.stringify([q.t,q.a||'',q.o||'',q.x||'']);
// The packs
for(const [id,l] of Object.entries(packs)){
  const p=L.packs.find(p=>p.id===id);ok(p,id+' is in library.js');if(!p)continue;ok(p.n===l.length,`${id}: n is ${p.n}, and it holds ${l.length}`);ok(same(new Set(l.map(kind)),p.kinds),`${id}: kinds are ${[...new Set(l.map(kind))]}`);
  for(const q of l){
    const w=`${id}: ${q.t} ${q.a||q.x?.a||q.x?.why||''}`;ok([1,2,3].includes(q.lv),'level, '+w);ok(!/['"!]|  /.test([q.t,q.n,q.a,...q.o||[]].join('|')),'straight quotes, '+w);
    if(q.o)ok(q.o.includes(q.a)&&new Set(q.o).size===q.o.length,'the right choice is there once, '+w);
    if(q.y==='jumble'&&q.x.s)ok(same(q.x.s.toLowerCase().replace(/\W/g,''),q.x.a.toLowerCase()),'the letters, '+w);
    if(q.y==='wall')ok(new Set(q.x.g.flatMap(g=>g.l)).size===16,'sixteen different words, '+w);
    if(q.y==='odd')ok(q.x.l.filter(o=>o.r).length===1,'one odd one, '+w);
    if(q.y)ok(!QZ.kindOf(q).check(q).length,`${QZ.kindOf(q).check(q)}, ${w}`);
  }
}
const every=Object.values(packs).flat(),ids=new Set(every.map(key));ok(ids.size===every.length,'every question is there once');
// What asks the same fact is marked as one, with a word of its own in \`f\`. A question with the same words, or the same answer to nearly the same words, has to be marked, or named here as asking something else
{const by={};for(const [id,l] of Object.entries(packs))for(const q of l)for(const f of String(q.f||'').split(/\s+/).filter(Boolean))(by[f]||=[]).push(q);for(const [f,l] of Object.entries(by))ok(/^[a-z0-9]+$/.test(f)&&l.length>1,`${f} is on one question only`);
  const NONE=new Set('act describe draw drawall noise hum hunt show dares share likely poll knows fib finish wyr'.split(' ')),STOP=new Set('a an the of in on at to for and or is are was were be been it its he she they his her their them this that these those which who whom what when where why how many much with from by as into out up down over after before not no do does did has have had can could would will you your i my me we our us name put order each match people make makes call called word words one two first last most more than old new part way same thing things kind there about some any all other another comes come use used only'.split(' '));
  const plain=t=>QZ.typed.plain(String(t||'')),told=q=>{const x=q.x||{};return[q.t,q.a,...q.o||[],...(Array.isArray(x.l)?x.l:[]).flatMap(o=>typeof o==='string'?[o]:Object.values(o).filter(v=>typeof v==='string')),...(x.g||[]).flatMap(g=>[g.n,...String(g.l||'').split('\n')]),x.a||'',x.n?`${x.n} ${x.unit||''}`:''].join(' ')},L_=Object.entries(packs).filter(([id])=>!NONE.has(id)).flatMap(([id,l])=>l.map(q=>({id,q,w:new Set(plain(told(q)).split(' ').filter(w=>w.length>2&&!STOP.has(w))),a:plain((q.a||q.x?.a||'').split(' / ')[0]).replace(/^(a|an|the) /,'')}))),df={};
  for(const e of L_)for(const w of e.w)df[w]=(df[w]||0)+1;const v=w=>Math.log(L_.length/df[w]),all=e=>[...e.w].reduce((n,w)=>n+v(w),0),OTHER=JSON.parse(fs.readFileSync(fileURLToPath(new URL('apart.json',import.meta.url)),'utf8')),apart=new Set(OTHER.map(p=>p.join('|')));
  const nameOf=q=>`${q.t} ${q.a||q.x?.a||q.x?.why||(q.x?.l||[]).map(o=>o.t||o.a).join(', ')||(q.x?.g||[]).map(g=>g.n).join(', ')}`.slice(0,110),kin=(a,b)=>String(a.f||'').split(/\s+/).filter(Boolean).some(f=>String(b.f||'').split(/\s+/).includes(f)),list=[];
  for(const e of L_)e.n=all(e);for(let i=0;i<L_.length;i++)for(let j=i+1;j<L_.length;j++){const a=L_[i],b=L_[j];let n=0;for(const w of a.w)if(b.w.has(w))n+=v(w);const same=a.a&&a.a===b.a&&a.a.length>1&&!/^(true|false)$/.test(a.a);if(!(n>=16&&n/Math.min(a.n,b.n)>.5||same&&n>=9)||kin(a.q,b.q))continue;const p=[nameOf(a.q),nameOf(b.q)].sort();list.push(p);ok(apart.has(p.join('|')),`one fact, or two? Mark both with the same word in f, or put them in tests/apart.json: ${p.join('  /  ')}`)}
  if(process.argv[2]==='apart')fs.writeFileSync(fileURLToPath(new URL('apart.json',import.meta.url)),JSON.stringify(list,null,1)+'\n')}
// What people really type in a list, and what isn't an answer to it. Every list has some
{const typed=JSON.parse(fs.readFileSync(fileURLToPath(new URL('typed-lists.json',import.meta.url)),'utf8')),lists=every.filter(q=>q.y==='list');for(const q of lists)ok(typed.filter(([t])=>q.t.startsWith(t)).length===1,`${q.t} has one row in tests/typed-lists.json`);
  for(const [t,yes,no] of typed){const q=lists.find(q=>q.t.startsWith(t));if(!q)continue;const m=x=>QZ.kindOf(q).mark(q,JSON.stringify([x]));for(const x of yes)ok(m(x)>0,`${q.t} takes “${x}”`);for(const x of no||[])ok(!m(x),`${q.t} doesn’t take “${x}”`)}}
// The nine quizzes
const where={};for(const q of every)if(q.in){ok(/^\w+ \d+\.\d+$/.test(q.in),'a place that can be read: '+q.in);ok(!where[q.in],`${q.in} is one question`);where[q.in]=q}
const used=new Set();
for(const s of L.quizzes){
  const z=await L.make(s.id),qs=z.rounds.flatMap(r=>r.q),lv=every.filter(q=>q.in?.startsWith(s.id+' '));
  ok(qs.length>=20&&qs.length<=30,`${s.id} has ${qs.length} questions`);ok(qs.length===lv.length,`${s.id}: ${lv.length} are marked for it and ${qs.length} are in it`);ok(!qs.some(q=>(!q.y||q.y==='buzzer')&&/ \/ /.test(q.a)),s.id+': players see one answer');ok(qs.filter(q=>q.or).every(q=>q.or.split(' / ').every(a=>QZ.marks(q,[{id:1,v:a,n:'',at:0}],[])[1]===1)||q.y),s.id+': the other answers count');ok(z.rounds.every((r,i)=>r.q.length===s.rounds[i][1]),s.id+': each round has its number');ok(!/"(in|f|lv|age)":/.test(JSON.stringify(z)),s.id+': the marks aren’t kept');
  for(const q of qs){const k=JSON.stringify([q.t,q.x||'',q.o||'']);ok(!used.has(k),`${s.id}: in another quiz too, ${q.t}`);used.add(k)}
  const e=lv.map(q=>({q}));for(let i=0;i<e.length;i++)for(let j=0;j<i;j++)ok(!T.tells(e[i],e[j])&&!String(e[i].q.f||'').split(' ').some(f=>f&&String(e[j].q.f||'').split(' ').includes(f)),`${s.id}: one gives away the other, ${e[i].q.t} / ${e[j].q.t}`);
  ok(s.order.filter(x=>x.k==='round').map(x=>x.r).join()===s.rounds.map((_,i)=>i).join(),s.id+': every round is in the running order');
  if(process.argv[2]==='show')for(const r of z.rounds)console.log(`${s.id} | ${r.name}\n${r.q.map(q=>`   ${q.t} [${kind(q)}] ${q.a}`).join('\n')}`);
  for(let k=0;k<20;k++){const y=await L.make(s.id,'',true),l=y.rounds.flatMap(r=>r.q);ok(y.rounds.every((r,i)=>r.q.length===s.rounds[i][1]&&r.q.every(Boolean)),`${s.id} drawn again is full: ${y.rounds.map(r=>r.q.length)}`);const m=l.map(q=>JSON.stringify([q.t,q.x||'',q.o||'']));ok(new Set(m).size===m.length,s.id+' drawn again has nothing twice');ok(!m.some(x=>lv.some(q=>JSON.stringify([q.t,q.x||'',q.o||''])===x)),s.id+' drawn again has other questions')}
}
ok(L.quizzes.length===9,'nine quizzes');ok(Object.keys(where).length===used.size,'every marked question is in a quiz');
// Today's quiz: how it starts, how it climbs, and what is never side by side
const last={},press=e=>['choice','bluff'].includes(T.sort(e))?'choice':T.sort(e),count=(l,f)=>l.filter(f).length;let near=999,themes=0;
for(let d=0;d<730;d++){
  const day=new Date(Date.UTC(2026,11,25)+d*864e5).toISOString().slice(0,10),l=T.today(day).map(i=>T.BY.get(i)),kinds={};for(const e of l)kinds[T.sort(e)]=(kinds[T.sort(e)]||0)+1;
  ok(new Set(l).size===10,day+' has ten');ok(!l.some(e=>e.q.in||T.YOUNG.includes(e.pack)),day+' has none from the ready-made quizzes or for children');ok(press(l[0])==='choice'&&l[0].lv<3,day+' opens with one press');ok(!l.slice(0,4).some(e=>e.lv===3),day+' has nothing hard among the first four');
  ok(count(l.slice(7),e=>e.lv===3||e.q.y==='wall')>1&&l.slice(7).every(e=>e.lv>1)&&(l[9].lv===3||l[9].q.y==='wall')&&!['choice','odd','truth'].includes(T.sort(l[9])),day+' ends with one to work out and two hard ones, the last not to be guessed');ok(count(l,e=>e.lv===1)<4,day+' has three easy ones at most');ok(count(l,e=>['vowels','initials','jumble'].includes(e.pack))===1,day+' has one word puzzle');
  ok(Object.values(kinds).every(v=>v<3),day+' has two of a kind at most: '+JSON.stringify(kinds));for(let i=1;i<10;i++){ok(press(l[i])!==press(l[i-1]),`${day}: two of a kind together, ${l[i].q.t}`);if(T.about(l[i]).some(t=>T.about(l[i-1]).includes(t)))themes++;for(let j=0;j<i;j++)ok(!T.tells(l[i],l[j]),`${day}: one gives away the other, ${l[i].q.t} / ${l[j].q.t}`)}
  for(const e of l){for(const x of [e,...e.kin])if(last[x.id]!==undefined)near=Math.min(near,d-last[x.id]);last[e.id]=d}
}
ok(near>=56,`nothing comes back within eight weeks, nor anything that asks the same: ${near} days`);ok(themes<20,`about the same thing side by side ${themes} times in two years`);
// The five for children: nothing back for weeks, nothing that the grown-ups have about then, and how a day of it is made
const back={};for(const age of [1,2]){
  const had={};let low=999;for(let d=0;d<400;d++){
    const on=n=>new Date(Date.UTC(2026,11,25)+(d+n)*864e5).toISOString().slice(0,10),day=on(0),l=T.small(day,age).map(i=>T.BY.get(i)),w=`${day}, the five for ${age===1?'under 8':'8 to 12'}`,sorts=l.map(T.sort);ok(new Set(l).size===5&&l[0].q.o,w+' are five, and open with one press');ok(!l.some(e=>e.q.age>12||/^(kids|family) /.test(e.q.in||'')),w+' suit them');
    ok(age===1?l.every(e=>T.YOUNG.includes(e.pack)&&e.lv===1&&sorts.every(s=>s!=='text')):!l.some(e=>['zoo','little'].includes(e.pack)||e.pack==='school'&&e.lv<2),w+' are from their own packs');ok(sorts.every(s=>count(sorts,x=>x===s)<(s==='choice'?4:3)),`${w} have two of a kind at most, or three to choose from: ${sorts}`);for(let i=0;i<5;i++)for(let j=0;j<i;j++)ok(!T.tells(l[i],l[j]),w+': one gives away the other');
    if(d%7===0&&d<200)for(let n=-10;n<=20;n++)for(const i of T.today(on(n))){const e=T.BY.get(i);ok(!l.some(x=>x===e||x.kin.includes(e)),`${w}: the grown-ups have ${e.q.t} on ${on(n)}`)}
    for(const e of l){for(const x of [e,...e.kin])if(had[x.id]!==undefined)low=Math.min(low,d-had[x.id]);had[e.id]=d}
  }
  back[age]=low;ok(low>=(age===1?28:21),`the children’s ${age}: something is back after ${low} days`);
}
// Pictures of our own: each one that is asked about is a drawing in pictures.json, and is told in words that don't give the answer away
{const files=JSON.parse(fs.readFileSync(site+'pictures.json','utf8')),used=new Set(),plain=t=>QZ.typed.plain(String(t||'')),says=(alt,a)=>a.length>2&&` ${plain(alt)} `.includes(` ${a} `);
  for(const q of every){const l=[...q.m?.k==='pic'?[q.m]:[],...q.y==='pics'?q.x.l:[]];for(const m of l){used.add(m.id);const w=`${q.t} ${q.a||m.t||''}`;ok(/^pic-[a-z0-9]{6}$/.test(m.id)&&files[m.id],`a drawing for ${w}`);ok(String(m.alt||'').length>5,`words for ${w}`);ok(!String(q.m?m===q.m&&q.a||'':m.t||'').split(' / ').some(a=>says(m.alt,plain(a))),`the words give it away: ${w}, ${m.alt}`)}}
  for(const [id,x] of Object.entries(files)){ok(used.has(id),`${id} is asked about`);ok(/^<svg [^>]*viewBox=/.test(x)&&!/<(script|image|foreignObject|style|a)\b|href=|url\(\s*['"]?http|\son\w+=/i.test(x),`${id} is a plain drawing`);ok(x.length<9000,`${id} has ${x.length} bytes`)}}
// A subject has nothing that today's quiz or the children's will have in the next two weeks
{const now=QZ.been.dayId(),next=new Set(Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return QZ.been.dayId(d)}).flatMap(d=>[...T.today(d),...T.small(d,1),...T.small(d,2)]).flatMap(i=>[i,...T.BY.get(i).kin.map(e=>e.id)]));for(const s of T.SUBJECTS)for(const n of [5,10])for(let k=0;k<6;k++){const l=T.choose(s.only||s.packs,n);ok(l.length===n&&!l.some(i=>next.has(i)),`${s.name}: ${l.filter(i=>next.has(i)).map(i=>T.BY.get(i).q.t)} is in a quiz of the next two weeks, from ${now}`)}ok(!T.choose(null,20).some(i=>next.has(i)),'nor has a surprise')}
console.log(`${n} checks, ${bad} failed. ${every.length} questions, nothing back in today’s quiz within ${near} days, nor in the children’s within ${back[1]} and ${back[2]}`);process.exit(bad?1:0);
