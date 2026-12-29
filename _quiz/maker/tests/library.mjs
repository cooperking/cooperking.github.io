// The ready-made questions and quizzes, without a browser: node maker/tests/library.mjs [show, to print the nine quizzes]
import fs from 'node:fs';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const site=fileURLToPath(new URL('../site/',import.meta.url)),packs={};
for(const n of fs.readdirSync(site).sort())if(/^library-.*\.json$/.test(n))packs[n.slice(8,-5)]=JSON.parse(fs.readFileSync(site+n,'utf8')).q;
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='classList'?{contains:()=>false,add(){},remove(){}}:k==='length'?0:k==='querySelectorAll'?()=>[]:el(),apply:()=>el(),set:()=>true}),store={};
const page={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},URL,URLSearchParams,Math,Date,JSON,TextEncoder,TextDecoder,atob,btoa,location:{hash:'',href:'https://x/quizzes/solo.html',origin:'https://x',pathname:'/quizzes/solo.html',search:''},navigator:{},history:{pushState(){},replaceState(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},
 localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}},sessionStorage:{getItem:()=>null,setItem(){}},
 fetch:async u=>({ok:true,json:async()=>JSON.parse(JSON.stringify(/library-all/.test(u)?packs:/days\.json/.test(u)?JSON.parse(fs.readFileSync(site+'days.json','utf8')):{q:packs[/library-(\w+)\.json/.exec(u)[1]]}))}),
 document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>el(),createElement:()=>el(),documentElement:{style:{setProperty(){}}},head:el(),body:el()},
 QZ:{esc:t=>String(t??''),home:()=>'https://x/quizzes/',src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>'',wear(){},scene:()=>'',theme:()=>({pal:[['a','b']],base:'#000000'}),tones:()=>'',badge:()=>'',blankR:i=>({id:'r'+Math.random(),q:[]}),blank:(t,h)=>({title:t,theme:h,rounds:[]}),id:()=>'i'+Math.random()}};
page.window=page;page.globalThis=page;vm.createContext(page);process.on('unhandledRejection',()=>{});
for(const f of ['types.js','types-think.js','types-party.js','library.js','been.js','solo.js','alone.js'])vm.runInContext(fs.readFileSync(site+f,'utf8'),page,{filename:f});
const QZ=page.QZ,T=QZ.aloneTest,L=QZ.library;await T.load();
let n=0,bad=0;const ok=(v,t)=>{n++;if(!v){bad++;console.log('NO ',t)}},same=(a,b)=>[...a].sort().join()===[...b].sort().join(),kind=q=>q.y||(q.o?'choice':'text'),key=q=>JSON.stringify([q.t,q.a||'',q.o||'',q.x||'']);
// The packs
for(const [id,l] of Object.entries(packs)){
  const p=L.every.find(p=>p.id===id);ok(p,id+' is in library.js');if(!p)continue;ok(p.n===l.length,`${id}: n is ${p.n}, and it holds ${l.length}`);ok(same(new Set(l.map(kind)),p.kinds),`${id}: kinds are ${[...new Set(l.map(kind))]}`);
  for(const q of l){
    const w=`${id}: ${q.t} ${q.a||q.x?.a||q.x?.why||''}`;ok([1,2,3].includes(q.lv),'level, '+w);ok(!/['"!]|  /.test([q.t,q.n,q.a,...q.o||[]].join('|')),'straight quotes, '+w);
    // No longer than what tests/crowd.py has shown whole on the smallest screens, with twelve people
    if(!q.y&&!q.m)ok(q.t.length<=(q.o?185:140),`${q.t.length} letters are too many for ${q.o?'one with choices, 185':'one that is typed, 140'}, `+w);
    if(q.o)ok(q.o.includes(q.a)&&new Set(q.o).size===q.o.length,'the right choice is there once, '+w);
    if(q.y==='jumble'&&q.x.s)ok(same(q.x.s.toLowerCase().replace(/\W/g,''),q.x.a.toLowerCase()),'the letters, '+w);
    if(q.y==='jumble')ok(QZ.kindOf(q).mark(q,QZ.kindOf(q).ask(q).w.flat().join(''))===0,'the letters as they are shown are not the answer, '+w);
    if(q.y==='wall')ok(new Set(q.x.g.flatMap(g=>g.l)).size===16,'sixteen different words, '+w);
    if(q.y==='odd')ok(q.x.l.filter(o=>o.r).length===1,'one odd one, '+w);
    if(q.y)ok(!QZ.kindOf(q).check(q).length,`${QZ.kindOf(q).check(q)}, ${w}`);
  }
}
// A round of a time of year is the first of all in its days, and nowhere on the others: not in the list, not found by its name, not in today's quiz and not in a surprise
{const on=(y,m,d)=>L.packsOn(new Date(y,m-1,d,12)).map(p=>p.id),of=L.every.filter(p=>p.days).map(p=>p.id),all=L.every.filter(p=>!p.days).map(p=>p.id);
  for(const [id,yes,no] of [['newyear',[[2026,12,27],[2026,12,31],[2027,1,1],[2027,1,2],[2027,12,27]],[[2026,12,26],[2027,1,3],[2027,6,30]]],['valentine',[[2027,2,8],[2027,2,14],[2028,2,14]],[[2027,2,7],[2027,2,15]]],['david',[[2027,2,23],[2027,3,1],[2028,2,29]],[[2027,2,22],[2027,3,2]]],['easter',[[2027,3,20],[2027,3,28],[2027,3,29],[2028,4,8],[2028,4,16],[2028,4,17]],[[2027,3,19],[2027,3,30],[2028,3,28],[2028,4,18]]]]){
    ok(of.includes(id),id+' has days of its own');for(const d of yes)ok(on(...d)[0]===id&&same(on(...d).slice(1),all),`${id} comes first on ${d}: ${on(...d)[0]}`);for(const d of no)ok(!on(...d).includes(id),`${id} isn’t there on ${d}`)}
  ok(on(2027,6,30).join()===all.join(),'on other days the list is as it was');for(const id of of){ok(L.seasonal(id)&&T.ALL.some(e=>e.pack===id),id+' can be played');ok(!T.ALL.some(e=>e.pack===id&&T.inIt(e)),id+' isn’t in a surprise')}
  const days=new Set(Array.from({length:400},(_,i)=>new Date(Date.UTC(2027,0,4+i)).toISOString().slice(0,10)).flatMap(d=>T.today(d)).map(i=>T.BY.get(i).pack));ok(!of.some(id=>days.has(id)),'none of them is in today’s quiz');ok(!T.harder('2027-02-01').some(i=>of.includes(T.BY.get(i).pack)),'nor in the five harder ones')}
const every=Object.values(packs).flat(),ids=new Set(every.map(key));ok(ids.size===every.length,'every question is there once');
// What asks the same fact is marked as one, with a word of its own in \`f\`. A question with the same words, or the same answer to nearly the same words, has to be marked, or named here as asking something else
{const by={};for(const [id,l] of Object.entries(packs))for(const q of l)for(const f of String(q.f||'').split(/\s+/).filter(Boolean))(by[f]||=[]).push(q);for(const [f,l] of Object.entries(by))ok(/^[a-z0-9]+$/.test(f)&&l.length>1,`${f} is on one question only`);
  const NONE=new Set('act describe draw drawall noise hum hunt show dares share likely poll knows fib finish wyr'.split(' ')),STOP=new Set('a an the of in on at to for and or is are was were be been it its he she they his her their them this that these those which who whom what when where why how many much with from by as into out up down over after before not no do does did has have had can could would will you your i my me we our us name put order each match people make makes call called word words one two first last most more than old new part way same thing things kind there about some any all other another comes come use used only'.split(' '));
  const plain=t=>QZ.typed.plain(String(t||'')),told=q=>{const x=q.x||{};return[q.t,q.a,...q.o||[],...(Array.isArray(x.l)?x.l:[]).flatMap(o=>typeof o==='string'?[o]:Object.values(o).filter(v=>typeof v==='string')),...(x.g||[]).flatMap(g=>[g.n,...String(g.l||'').split('\n')]),x.a||'',x.n?`${x.n} ${x.unit||''}`:''].join(' ')},L_=Object.entries(packs).filter(([id])=>!NONE.has(id)).flatMap(([id,l])=>l.map(q=>({id,q,w:new Set(plain(told(q)).split(' ').filter(w=>w.length>2&&!STOP.has(w))),a:plain((q.a||q.x?.a||'').split(' / ')[0]).replace(/^(a|an|the) /,'')}))),df={};
  for(const e of L_)for(const w of e.w)df[w]=(df[w]||0)+1;const v=w=>Math.log(L_.length/df[w]),all=e=>[...e.w].reduce((n,w)=>n+v(w),0),OTHER=JSON.parse(fs.readFileSync(fileURLToPath(new URL('apart.json',import.meta.url)),'utf8')),apart=new Set(OTHER.map(p=>p.join('|')));
  const nameOf=q=>`${q.t} ${q.a||q.x?.a||q.x?.why||(q.x?.l||[]).map(o=>o.t||o.a).join(', ')||(q.x?.g||[]).map(g=>g.n).join(', ')}`.slice(0,110),kin=(a,b)=>String(a.f||'').split(/\s+/).filter(Boolean).some(f=>String(b.f||'').split(/\s+/).includes(f)),list=[];
  for(const e of L_)e.n=all(e);for(let i=0;i<L_.length;i++)for(let j=i+1;j<L_.length;j++){const a=L_[i],b=L_[j];let n=0;for(const w of a.w)if(b.w.has(w))n+=v(w);const same=a.a&&a.a===b.a&&a.a.length>1&&!/^(true|false)$/.test(a.a);if(!(n>=16&&n/Math.min(a.n,b.n)>.5||same&&n>=9)||kin(a.q,b.q))continue;const p=[nameOf(a.q),nameOf(b.q)].sort();list.push(p);ok(apart.has(p.join('|')),`one fact, or two? Mark both with the same word in f, or put them in tests/apart.json: ${p.join('  /  ')}`)}
  if(process.argv[2]==='apart')fs.writeFileSync(fileURLToPath(new URL('apart.json',import.meta.url)),JSON.stringify(list,null,1)+'\n')}
// What people type for some of the answers, and what is wrong for them however near it looks: [how the question starts, right, wrong]
for(const [t,yes,no] of JSON.parse(fs.readFileSync(fileURLToPath(new URL('typed-answers.json',import.meta.url)),'utf8'))){
  const l=Object.values(packs).flat().filter(q=>q.t.startsWith(t)&&!q.o),M=QZ.typed;ok(l.length===1,`one question starts ${t}`);
  for(const q of l){for(const s of yes.split('|'))ok(M.matches(s,q.a,q.t),`${s} is right for ${q.t}`);for(const s of no.split('|'))ok(!M.matches(s,q.a,q.t)&&!M.enough(s,q.a)&&!M.sense(s,q.a),`${s} is wrong for ${q.t}`)}
}
// The card that asks the maker about a near answer names a few of the ways of giving it, over the page they play on
{const few=vm.runInNewContext(/const few_=(.*);\n/.exec(fs.readFileSync(site+'play.js','utf8'))[1]);ok(few('Bottle / Guitar / Violin / Jumper / Shirt')==='Bottle, Guitar, Violin and others'&&few('Left / The left')==='Left / The left','the card names a few ways of giving an answer')}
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
// The children's quiz is marked as one for children, so nobody can send typed messages in it, with its own questions and with others. The rest aren't marked
for(const s of L.quizzes)for(const again of [false,true]){const z=await L.make(s.id,'',again);ok(s.id==='kids'?z.young===true&&z.chat===false:!('young' in z),`${s.id}${again?', drawn again':''}: for children, ${z.young}, messages, ${z.chat}`)}
ok(L.quizzes.length===9,'nine quizzes');ok(Object.keys(where).length===used.size,'every marked question is in a quiz');
// Today's quiz: how it starts, how it climbs, and what is never side by side
// The days that are kept as the published version had them are looked at by days.mjs. This version's own begin on the Monday after them
const OWN=Date.parse(T.KEPT.to)+864e5,last={},press=e=>['choice','bluff'].includes(T.sort(e))?'choice':T.sort(e),count=(l,f)=>l.filter(f).length;let near=999,themes=0;
for(let d=0;d<730;d++){
  const day=new Date(OWN+d*864e5).toISOString().slice(0,10),l=T.today(day).map(i=>T.BY.get(i)),kinds={};for(const e of l)kinds[T.sort(e)]=(kinds[T.sort(e)]||0)+1;
  ok(new Set(l).size===10,day+' has ten');ok(!l.some(e=>e.q.in||T.YOUNG.includes(e.pack)),day+' has none from the ready-made quizzes or for children');ok(press(l[0])==='choice'&&l[0].lv<3,day+' opens with one press');ok(!l.slice(0,4).some(e=>e.lv===3),day+' has nothing hard among the first four');
  ok(l[7].lv>1&&l[8].lv===3&&(l[9].lv===3||l[9].q.y==='wall')&&!['choice','odd','truth'].includes(T.sort(l[9])),day+' ends with one to work out and two hard ones, the last not to be guessed');ok((l[9].q.y==='wall')===(new Date(day+'T12:00Z').getUTCDay()===6)&&!l.slice(0,9).some(e=>e.q.y==='wall'),day+' has sixteen words on a Saturday, and only then');ok(count(l,e=>e.lv===1)<4,day+' has three easy ones at most');ok(count(l,e=>['vowels','initials','jumble'].includes(e.pack))===1,day+' has one word puzzle');
  ok(Object.entries(kinds).every(([k,v])=>v<(k==='text'?4:3)),day+' has two of a kind at most, or three to type: '+JSON.stringify(kinds));for(let i=1;i<10;i++){ok(press(l[i])!==press(l[i-1])||i===9&&press(l[9])==='text',`${day}: two of a kind together, ${l[i].q.t}`);if(T.about(l[i]).some(t=>T.about(l[i-1]).includes(t)))themes++;for(let j=0;j<i;j++)ok(!T.tells(l[i],l[j]),`${day}: one gives away the other, ${l[i].q.t} / ${l[j].q.t}`)}
  for(const e of l){for(const x of [e,...e.kin])if(last[x.id]!==undefined)near=Math.min(near,d-last[x.id]);last[e.id]=d}
}
ok(near>=42,`nothing comes back within six weeks, nor anything that asks the same: ${near} days`);ok(themes<20,`about the same thing side by side ${themes} times in two years`);
// How a fortnight is spread, over two years: any fourteen days together, and two days running. A thing here is what questions are about more nearly than their subject, such as a composer
{const N=730,on=n=>new Date(OWN+n*864e5).toISOString().slice(0,10),D=Array.from({length:N},(_,i)=>T.today(on(i)).map(x=>T.BY.get(x))),most=f=>{const l=D.map(d=>+d.some(f));let w=0;for(let i=0;i+14<=N;i++)w=Math.max(w,l.slice(i,i+14).reduce((a,b)=>a+b,0));return w},running=f=>D.filter((d,i)=>i&&d.some(f)&&D[i-1].some(f)).length;
  for(const [t] of T.NEARER){const f=e=>T.nearer(e).includes(t),m=most(f),r=running(f);ok(m<=5,`${t}: on ${m} days of fourteen`);ok(r<=N/60,`${t}: on two days running ${r} times in two years`)}
  const words={};for(const d of D)for(const e of d)words[e.q.t]=(words[e.q.t]||0)+1;for(const t in words)if(words[t]>40){const f=e=>e.q.t===t,m=most(f),r=running(f),plain_=/^(Which one doesn’t belong)/.test(t);ok(m<=(plain_?8:5),`“${t}” is asked on ${m} days of fourteen`);ok(r<=(plain_?N/25:N/60),`“${t}” is asked on two days running ${r} times in two years`)}
  for(const k of ['first','vowels','jumble']){const m=most(e=>T.sort(e)===k);ok(m<=7,`${k}: on ${m} days of fourteen`)}
  // Sport on three days of every week, and football a third of it at most
  let sport=0,balls=0;for(let i=0;i+7<=N;i+=7){const d=D.slice(i,i+7).filter(l=>l.some(T.sporty)).length;ok(d>=3,`${on(i)}: sport on ${d} days of the week`)}for(const e of D.flat())if(T.sporty(e)){sport++;if(T.football(e))balls++}ok(balls<=sport*.34,`football is ${balls} of ${sport} questions on sport`);
  // Every subject there is comes in every fortnight, and each place in the quiz is as hard as the one before it, or harder
  for(const t of ['world','animals','food','music','film','words','science','history','sport'])for(let i=0;i+14<=N;i+=14)ok(D.slice(i,i+14).some(d=>d.some(e=>T.about(e).includes(t))),`nothing on ${t} in the fortnight from ${on(i)}`);
  const hard=Array.from({length:10},(_,i)=>D.reduce((n,d)=>n+d[i].lv,0)/N);ok(hard.every((x,i)=>!i||x>=hard[i-1]-.15),'it rises gently: '+hard.map(x=>x.toFixed(2)));ok(D.filter(d=>d[9].q.x3||d[9].q.y==='wall').length>N*.75,'the last is one of the hardest on most days');console.log(`a day’s ten, how hard on average: ${hard.map(x=>x.toFixed(1)).join(' ')}`)}
// Five harder ones after nine or ten: five of the hardest, and nothing that today's quiz has had this week or has in the next three
for(let d=0;d<60;d+=3){const on=n=>new Date(OWN+(d+n)*864e5).toISOString().slice(0,10),l=T.harder(on(0)).map(i=>T.BY.get(i)),near=new Set(Array.from({length:27},(_,i)=>i-6).filter(n=>d+n>=0).flatMap(n=>T.today(on(n))).flatMap(i=>[i,...T.BY.get(i).kin.map(e=>e.id)]));ok(new Set(l).size===5&&l.every(e=>e.lv===3&&!T.YOUNG.includes(e.pack)),on(0)+' has five hard ones more');ok(!l.some(e=>near.has(e.id)),on(0)+': one of the five is in today’s quiz about then');for(let i=0;i<5;i++)for(let j=0;j<i;j++)ok(!T.tells(l[i],l[j]),on(0)+': one of the five gives away another')}
// The five for children: nothing back for weeks, nothing that the grown-ups have about then, and how a day of it is made
const back={};for(const step of [1,2,3,4]){
  const had={};let low=999,was=[];const stem=e=>e.q.t.split(' ').slice(0,3).join(' ');for(let d=0;d<400;d++){
    const on=n=>new Date(OWN+(d+n)*864e5).toISOString().slice(0,10),day=on(0),l=T.small(day,step).map(i=>T.BY.get(i)),w=`${day}, the five on step ${step}`,sorts=l.map(T.sort);ok(new Set(l).size===5&&l[0].q.o,w+' are five, and open with one press');ok(!l.some(e=>e.q.age>12||/^(kids|family) /.test(e.q.in||'')),w+' suit them');
    if(step<4){const u=l.map(e=>e.q.u||4);ok(l.every(e=>T.YOUNG.includes(e.pack)&&e.lv<=(e===l[4]&&step===3?2:1))&&!sorts.includes('text'),w+' are from their own packs, all to be pressed');ok(u.join('')===['','11112','12223','23334'][step],`${w} are a step at a time: ${u}`);ok(sorts.some(s=>s!=='choice'),w+' aren’t all alike')}
    else ok(!l.some(e=>['zoo','little'].includes(e.pack)||e.pack==='school'&&e.lv<2),w+' are from their own packs');
    ok(sorts.every(s=>count(sorts,x=>x===s)<(s!=='choice'?3:step<4?5:4)),`${w} have two of a kind at most, but for the ones to choose from: ${sorts}`);for(let i=0;i<5;i++)for(let j=0;j<i;j++)ok(!T.tells(l[i],l[j]),w+': one gives away the other');
    if(d%7===0&&d<200)for(let n=-10;n<=20;n++)for(const i of T.today(on(n))){const e=T.BY.get(i);ok(!l.some(x=>x===e||x.kin.includes(e)),`${w}: the grown-ups have ${e.q.t} on ${on(n)}`)}
    for(const e of l){for(const x of [e,...e.kin])if(had[x.id]!==undefined)low=Math.min(low,d-had[x.id]);had[e.id]=d}ok(count(l,e=>was.includes(stem(e)))<2,w+' begin like yesterday’s');was=l.map(stem);
  }
  back[step]=low;ok(low>=(step===2||step===4?21:14),`the children’s step ${step}: something is back after ${low} days`);
}
// Pictures of our own: each one that is asked about is a drawing in pictures.json, and is told in words that don't give the answer away
{const files=JSON.parse(fs.readFileSync(site+'pictures.json','utf8')),used=new Set(),plain=t=>QZ.typed.plain(String(t||'')),says=(alt,a)=>a.length>2&&` ${plain(alt)} `.includes(` ${a} `);
  for(const q of every){const l=[...q.m?.k==='pic'?[q.m]:[],...q.y==='pics'?q.x.l:[]];for(const m of l){used.add(m.id);const w=`${q.t} ${q.a||m.t||''}`;ok(/^pic-[a-z0-9]{6}$/.test(m.id)&&files[m.id],`a drawing for ${w}`);ok(String(m.alt||'').length>5,`words for ${w}`);ok(!String(q.m?m===q.m&&q.a||'':m.t||'').split(' / ').some(a=>says(m.alt,plain(a))),`the words give it away: ${w}, ${m.alt}`)}}
  for(const [id,x] of Object.entries(files)){ok(used.has(id),`${id} is asked about`);ok(/^<svg [^>]*viewBox=/.test(x)&&!/<(script|image|foreignObject|style|a)\b|href=|url\(\s*['"]?http|\son\w+=/i.test(x),`${id} is a plain drawing`);ok(x.length<9000,`${id} has ${x.length} bytes`)}}
// A subject has nothing that today's quiz or the children's will have in the next two weeks
{const now=QZ.been.dayId(),next=new Set(Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return QZ.been.dayId(d)}).flatMap(d=>[...T.today(d),...[1,2,3,4].flatMap(s=>T.small(d,s))]).flatMap(i=>[i,...T.BY.get(i).kin.map(e=>e.id)]));for(const s of T.SUBJECTS)for(const n of [5,10])for(let k=0;k<6;k++){const l=T.choose(s.only||s.packs,n);ok(l.length===n&&!l.some(i=>next.has(i)),`${s.name}: ${l.filter(i=>next.has(i)).map(i=>T.BY.get(i).q.t)} is in a quiz of the next two weeks, from ${now}`)}ok(!T.choose(null,20).some(i=>next.has(i)),'nor has a surprise')}
console.log(`${n} checks, ${bad} failed. ${every.length} questions, nothing back in today’s quiz within ${near} days, nor in the children’s within ${[1,2,3,4].map(s=>back[s]).join(', ')}`);process.exit(bad?1:0);
