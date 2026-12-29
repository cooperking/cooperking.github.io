// Carries the days of the version that is published into the one that is about to be: node carry.mjs LIVE [NEW] [--at 2026-12-26T12:00Z]
// LIVE: the maker/ folder of the published version, or its site/. NEW: the same of this one, which is where this file is if it isn't said. It asks the published version for every day from the first up to and including the Sunday after it is replaced, today's ten and the children's fives, and writes them into NEW/site/days.json, with every question of theirs that NEW doesn't have any more. On those days NEW gives just these, and from the Monday it chooses for itself.
// Then it opens both and compares them. It ends with an error, and says why, when anything about those days isn't the same. --check only compares, and wants days.json to reach that Sunday already.
// The Sunday is the one of the week that it is anywhere in the world, a few hours from now: a day begins fourteen hours early in Kiribati
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const DAY=864e5,FIRST='2026-11-25',iso=t=>new Date(t).toISOString().slice(0,10),SITE=d=>fs.existsSync(path.join(d,'site','alone.js'))?path.join(d,'site'):d;
export const lastDay=(now=Date.now())=>{const d=Date.parse(iso(now+20*36e5)),wd=(new Date(d).getUTCDay()+6)%7;return iso(d+(6-wd)*DAY)};
// The pages for playing on your own, without a browser: what they choose is worked out by their own code. store: what the device keeps, an object that several can share
export async function open(dir,store={}){
  const site=SITE(dir),packs={};for(const n of fs.readdirSync(site).sort())if(/^library-(?!all).*\.json$/.test(n))packs[n.slice(8,-5)]=JSON.parse(fs.readFileSync(path.join(site,n),'utf8')).q;
  const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='classList'?{contains:()=>false,add(){},remove(){}}:k==='length'?0:k==='querySelectorAll'?()=>[]:el(),apply:()=>el(),set:()=>true}),box={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};
  const page={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){},URL,URLSearchParams,Math,Date,JSON,TextEncoder,TextDecoder,atob,btoa,location:{hash:'',href:'https://x/quizzes/solo.html',origin:'https://x',pathname:'/quizzes/solo.html',search:''},navigator:{},history:{pushState(){},replaceState(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},localStorage:box,sessionStorage:box,
    fetch:async u=>{u=String(u);if(/library-all/.test(u))return{ok:true,json:async()=>JSON.parse(JSON.stringify(packs))};const f=path.join(site,path.basename(u.split('?')[0])),ok=/\.json$/.test(f)&&fs.existsSync(f);return{ok,status:ok?200:404,json:async()=>JSON.parse(fs.readFileSync(f,'utf8'))}},
    document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>el(),createElement:()=>el(),documentElement:{style:{setProperty(){}}},head:el(),body:el()},
    QZ:{esc:t=>String(t??''),home:()=>'https://x/quizzes/',src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>'',wear(){},scene:()=>'',theme:()=>({pal:[['a','b']],base:'#000000'}),tones:()=>'',badge:()=>'',blankR:i=>({id:'r'+Math.random(),q:[]}),blank:(t,h)=>({title:t,theme:h,rounds:[]}),id:()=>'i'+Math.random()}};
  page.window=page;page.globalThis=page;vm.createContext(page);for(const f of ['types.js','types-think.js','types-party.js','library.js','been.js','solo.js','alone.js'])vm.runInContext(fs.readFileSync(path.join(site,f),'utf8'),page,{filename:f});
  const T=page.QZ.aloneTest;await T.load();return T;
}
// The children's five on one of four steps, 1 to 3 under 8 and 4 for 8 to 12. A version with two groups has the same for the first three
const five=(T,day,step)=>T.small(day,T.STEP?step:step===4?2:1),code=l=>l.map(i=>i.toString(36).padStart(4,'0')).join(''),until=to=>Array.from({length:(Date.parse(to)-Date.parse(FIRST))/DAY+1},(_,i)=>iso(Date.parse(FIRST)+i*DAY));
// What isn't the same in the two, as words
export function differ(A,B,to){
  const bad=[],say=(d,what,a,b)=>{if(code(a)!==code(b))bad.push(`${d}: ${what} is ${b.filter(i=>!a.includes(i)).length?`another one, with “${b.filter(i=>!a.includes(i)).map(i=>B.BY.get(i)?.q.t).slice(0,2).join('” and “')}”`:'in another order'}`);for(const i of b)if(!B.BY.get(i)?.q?.t)bad.push(`${d}: a question of ${what} can’t be read, ${i}`)};
  for(const d of until(to)){say(d,'the ten',A.today(d),B.today(d));for(const s of [1,2,3,4])say(d,`the five on step ${s}`,five(A,d,s),five(B,d,s))}return bad;
}
export function carry(A,B,to){
  const days=until(to),o={to,ten:days.map(d=>code(A.today(d))),five:{}},had=new Map();for(const s of [1,2,3,4]){const l=days.map(d=>code(five(A,d,s))),k=[1,2,3].find(k=>k<s&&Array.isArray(o.five[k])&&o.five[k].join()===l.join());o.five[s]=k||l}
  for(const l of [o.ten,...Object.values(o.five).filter(Array.isArray)])for(const t of l)for(const x of t.match(/.{4}/g)){const i=parseInt(x,36),e=A.BY.get(i);if(!has(B,i))had.set(i,{pack:e.pack,q:e.q})}o.gone=[...had.values()];return o;
}
const has=(T,i)=>T.ALL.some(e=>e.id===i);

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  process.on('unhandledRejection',e=>{console.error('THE DAYS WERE NOT CARRIED OVER:',e);process.exit(1)});const stop=t=>{console.error('\nTHE DAYS WERE NOT CARRIED OVER. Don’t publish this.\n'+t);process.exit(1)};
  const l=process.argv.slice(2),at=l.includes('--at')?Date.parse(l.splice(l.indexOf('--at'),2)[1]):Date.now(),check=l.includes('--check')&&!!l.splice(l.indexOf('--check'),1),[live,here=path.dirname(fileURLToPath(import.meta.url))]=l,to=lastDay(at);
  if(!live||!fs.existsSync(path.join(SITE(live),'alone.js')))stop(`There is no published version at ${live}.`);if(path.resolve(SITE(live))===path.resolve(SITE(here)))stop('The published version and this one are the same folder.');const file=path.join(SITE(here),'days.json'),A=await open(live);
  if(!check){const was=fs.existsSync(file)?fs.readFileSync(file):null;if(!was)fs.writeFileSync(file,JSON.stringify({to:'',ten:[],five:{1:[],4:[]},gone:[]}));const o=carry(A,await open(here),to);fs.writeFileSync(file,JSON.stringify(o));console.log(`${o.ten.length} days carried over, up to ${to}, in ${JSON.stringify(o).length} characters. ${o.gone.length?`${o.gone.length} of their questions aren’t in this version, and are kept for them. If one of these was only corrected, give the new one its number, "was", and days gone by have it corrected:\n${o.gone.map(({pack,q})=>`   ${pack}: ${q.t} | "was":${idOf(A,q)}`).join('\n')}`:'All of their questions are in this version.'}`)}
  const B=await open(here);if(B.KEPT.to<to)stop(`days.json ends on ${B.KEPT.to||'no day at all'}, and ${to} may have begun before this is replaced.`);const bad=differ(A,B,to);if(bad.length)stop(`${bad.length} things differ from the published version:\n${bad.slice(0,12).join('\n')}`);
  // Two devices in one family, one with the pages from before and one with these: what the service knows a day's ten by is the same
  const marks=until(to).filter(d=>B.matchOf&&A.matchOf&&A.matchOf(A.today(d))!==B.matchOf(B.today(d)));if(marks.length)stop(`The service would take these days for others: ${marks}`);
  console.log(`Every day from ${FIRST} to ${to} is the same in both: ${until(to).length} tens and ${until(to).length*4} fives. This version chooses for itself from ${iso(Date.parse(to)+DAY)}.`);process.exit(0);
}
function idOf(T,q){for(const [i,e] of T.BY)if(e.q===q||JSON.stringify(e.q)===JSON.stringify(q))return i}
