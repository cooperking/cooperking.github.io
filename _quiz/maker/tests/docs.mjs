// Checks the guide, the technical manual and the two quick starts against the code. node maker/tests/docs.mjs
// Words in <b> have to be on a screen of the app, unless the <b> has the class v. No server is needed
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import vm from 'node:vm';
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../site'),read=f=>fs.readFileSync(path.join(site,f),'utf8');
const DOCS=['guide.html','technical.html','quick-quizmasters.html','quick-players.html'],files=fs.readdirSync(site);let n=0,bad=0;
const ok=(v,t)=>{n++;if(!v){bad++;console.log('FAILED',t)}};
const plain=t=>t.replace(/<[^>]*>/g,' ').replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\\'/g,"'").replace(/\s+/g,' ').trim();
const app=files.filter(f=>/\.(js|html)$/.test(f)&&!DOCS.includes(f)&&!['cut.js','docs.js','owner.html'].includes(f)).map(read).join('\n'),screen=plain(app)+' '+app.replace(/\s+/g,' ');
const doc=Object.fromEntries(DOCS.map(f=>[f,read(f)])),ids=Object.fromEntries(DOCS.map(f=>[f,new Set([...doc[f].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]))]));
// ---- Words, links and pictures
for(const f of DOCS){
  if(f!=='technical.html')for(const m of doc[f].matchAll(/<b(| class="[^"]*")>([\s\S]*?)<\/b>/g))if(!/\bv\b/.test(m[1])){const t=plain(m[2]);ok(screen.includes(t),`${f}: “${t}” isn’t on any screen`)}
  for(const m of doc[f].matchAll(/href="([^"]*)"/g)){const [p,h]=m[1].replace(/\?.*?(#|$)/,'$1').split('#');if(/^https?:/.test(p)||p==='./')continue;ok(!p||files.includes(p),`${f}: no page ${p}`);if(h!==undefined&&(!p||DOCS.includes(p)))ok(ids[p||f]?.has(h),`${f}: nothing has the id ${h}`)}
  for(const m of doc[f].matchAll(/<img ([^>]*)>/g)){const s=/src="([^"]+)"/.exec(m[1])?.[1];ok(files.includes(s),`${f}: no picture ${s}`);ok(/alt="[^"]{20,}"/.test(m[1])&&/width="\d+"/.test(m[1]),`${f}: ${s} needs words and a size`)}
  ok(new Set([...doc[f].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])).size===[...doc[f].matchAll(/\sid="([^"]+)"/g)].length,`${f}: an id is there twice`);
  const words=plain(doc[f].replace(/<pre[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>|<svg[\s\S]*?<\/svg>/g,''));
  ok(!/front page|quizmasters’ page/i.test(words),`${f}: it’s called the home page`);if(f!=='technical.html')ok(words.split('cooperking.github.io/quizzes').length===2,`${f}: the address of the home page belongs in it once`);
  ok(!/\bplease\b/i.test(words)&&!/!(?=\s|$)/.test(words.replace('You’re in!','')),`${f}: a please or an exclamation mark`);ok(!/[\w.]+@[\w-]+\.\w/.test(doc[f].replace(/css2\?\S+|@VERSION@/g,''))&&!/\b[0-9a-f]{32,}\b/.test(doc[f])&&!/owner\.html/.test(doc[f]),`${f}: something that shouldn’t be printed`);
}
for(const f of [...DOCS,'television.html']){const w=plain(read(f).replace(/<svg[\s\S]*?<\/svg>/g,''));ok(!/\b(famil(y|ies)|mum|dad)\b/i.test(w),`${f}: it’s for everybody you play with`);ok(!/(front|first) page/i.test(w),`${f}: it’s called the home page`)}
for(const m of app.matchAll(/(guide|technical)\.html#([a-z][\w-]*)/g))ok(ids[m[1]+'.html'].has(m[2]),`the app links to ${m[0]}`);
const size=files.filter(f=>/^guide-.*\.webp$/.test(f)).reduce((n,f)=>n+fs.statSync(path.join(site,f)).size,0);ok(size>0&&size<2e6,`the pictures come to ${size} bytes`);
// ---- Every kind of question
const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){}}),esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const page={console,setTimeout,clearTimeout,URL,Math,Date,JSON,location:{hash:''},navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:el,documentElement:{style:{}},head:{append(){}},body:{append(){}}},QZ:{esc,src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>''}};
page.window=page;page.globalThis=page;vm.createContext(page);for(const f of ['types.js','types-think.js','types-party.js'])vm.runInContext(read(f),page,{filename:f});const {QZ}=page,manual=plain(doc['technical.html']);
for(const k of QZ.kinds()){
  const r=new RegExp(`<tr id="kind-${k.id}">([\\s\\S]*?)</tr>`).exec(doc['guide.html'])?.[1];ok(r&&plain(r).startsWith(k.name+' '),`guide.html: ${k.name} (${k.id}) isn’t in the table of kinds`);
  if(k.make){const m=k.make();ok(manual.includes(`${k.id} ${JSON.stringify(m.x)} ${m.p||1}`),`technical.html: the fields of ${k.id} have changed`)}
}
// ---- Limits, requests and storage
const worker=fs.readFileSync(path.join(here,'../worker/worker.js'),'utf8'),any=fs.readFileSync(path.join(here,'../worker/any.js'),'utf8'),asks=worker+['friends','league'].map(n=>fs.readFileSync(path.join(here,`../worker/${n}.js`),'utf8')).join(''),src=worker+any+app;
for(const [k,v] of Object.entries({TEXT_MAX:600000,FILE_MAX:40e6,QUIZ_MAX:300e6,CHUNK:1500000,SHORT:200,LONG:12000,TEAM_LONG:2e6,ALL_LONG:30e6,FIRST_MAX:700000,FRAME_MAX:900000,SENT_MAX:64e6,PHOTO_MAX:800000,PHOTOS_EACH:60,PHOTOS_ALL:200e6,CHATS:50,LAG_MAX:250,EVENINGS:60,GUESTS:150,AWAY:12000,HOLD:18000,STREAM:100000,AWOL:30000,BEHIND:12e6,PLAYERS:300,ANSWER:3000,GRACE:15000,SETTLE:20000})){const m=new RegExp(`\\b${k} = ([\\de]+)`).exec(worker)||new RegExp(`\\b${k} = ([\\de]+)`).exec(any);ok(m&&+m[1]===v,`the manual says ${v} for ${k}, and the code ${m?.[1]}`)}
for(const p of new Set(manual.match(/\/api\/[a-z]+/g)))ok(asks.includes(p),`technical.html: ${p} isn’t in the service`);
for(const p of new Set([...asks.matchAll(/'(\/api\/[a-z]+)'/g)].map(m=>m[1])))ok(manual.includes(p),`technical.html leaves out ${p}`);
for(const m of doc['technical.html'].matchAll(/<code>([\w./-]+\.(?:js|mjs|py|html|css|json|toml))(?=<|,)/g)){const f=m[1];ok(['quiz.beside.css','show.beside.css','library-all.json','cut.src.js','wrangler.toml',...fs.readdirSync(path.join(here,'../worker')),'kit.py','build.py'].includes(f)||files.includes(f)||fs.existsSync(path.join(here,'..',f))||fs.existsSync(path.join(here,f)),`technical.html: no file ${f}`)}
// ---- The worked example, run as it is written
const un=t=>t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&'),code=un(/<pre id="example-code"><code>([\s\S]*?)<\/code>/.exec(doc['technical.html'])[1]);
vm.runInContext(code,page,{filename:'the example'});const q={y:'both',t:'Who are the cat and the mouse?',p:2,x:{a:'Tom / Thomas',b:'Jerry'}},k=QZ.kindOf(q),mark=v=>QZ.marks(q,[{id:'a',v}]).a;
for(const [v,m] of [['["Jerry","Tom"]',1],['["thomas","jery"]',1],['["Tom",""]',.5],['["Tom","Tom"]',.5],['["Spike","Tyke"]',0],['x',0],['',0]])ok(mark(v)===m,`the example gives ${mark(v)} for ${v}`);
ok(k.id==='both'&&!/Tom|Jerry/.test(JSON.stringify(QZ.ask(q)))&&k.words(q)==='Tom and Jerry'&&!k.check(q).length&&k.check({...q,x:{a:'',b:''}}).length===1&&mark(k.pretend(q,true))===1&&/Tom and Jerry/.test(k.html({},QZ.tell(q,[]).r)),'the example’s other functions');
const T=QZ.typed;for(const [s,a,q,v] of [['Mercuri','Mercury','',1],['quicksilver','Mercury / quicksilver','',1],['six sides','6','How many sides has a hexagon?',1],['Manet','Monet','',0],['1965','1966','',0],['the Beatles','Beatles','',1],['Elizabeth','Elizabeth (the first)','',1],['Rome','Home','',0]])ok(T.matches(s,a,q)===!!v,`“${s}” for “${a}” isn’t what the guide says`);ok(T.perhaps('Carbon monoxide','Carbon dioxide')&&!T.perhaps('Hydrogen','Mercury'),'answers that wait');
const points=(o,m,r,x={})=>QZ.points({rules:r},{p:2,...o},m,x);ok(points({},1,{speed:true},{at:6000,len:30000})===3.5&&points({},0,{stake:true},{stake:3})===-4&&points({},1,{stake:true},{stake:3})===6&&points({},0,{minus:1},{said:true})===-1&&points({},0,{minus:1},{})===0,'the sums for points');
console.log(`${n} checks, ${bad} failed`);process.exit(bad?1:0);
