// What there is to report on a player's page, for every kind of question there is: while it is asked, while there is something to vote for and with its answer, nothing in it stops the page, and a photo or a drawing is only offered where somebody made one. It needs neither a browser nor a server
// node maker/tests/things.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import vm from 'node:vm';
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../site'),J=JSON.stringify;let n=0,bad=0;const ok=(t,v,...m)=>{n++;if(!v){bad++;console.log('NO ',t,...m.map(x=>typeof x==='string'?x:J(x)))}};
const el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},dataset:{},append(){},setAttribute(){},addEventListener(){},remove(){},querySelector:()=>null,querySelectorAll:()=>[],showModal(){this.open=true},close(){},innerHTML:''}),dialog=el();
const page={console,setTimeout:()=>0,clearTimeout(){},URL,Math,Date,JSON,location:{hash:'#ABCDE'},navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},sessionStorage:{getItem:()=>null,setItem(){}},localStorage:{getItem:()=>null,setItem(){}},
  document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:()=>dialog,documentElement:{style:{}},head:{append(){}},body:{append(){}}},QZ:{esc:t=>String(t??''),src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>''}};
page.window=page;page.globalThis=page;vm.createContext(page);for(const f of ['types.js','types-think.js','types-party.js','report.js'])vm.runInContext(fs.readFileSync(path.join(site,f),'utf8'),page,{filename:f});
const QZ=page.QZ,all=JSON.parse(execFileSync(process.execPath,[path.join(here,'kinds.mjs'),'--samples'],{encoding:'utf8',maxBuffer:1e8})),kept={},names=['Ann','Bob','Cat'],PHOTO='p:'+'a'.repeat(20);let frame=null,hears=[];
const P=page.quizReport({$:()=>null,esc:t=>String(t??''),code:()=>'ABCDE',store:{get:k=>kept[k]??null,set:(k,v)=>{kept[k]=v}},me:()=>({id:'c',n:'Cat'}),person:()=>'Cat',teams:()=>names.map((n,i)=>({id:'abc'[i],n})),call:()=>null,pictures:()=>false,chats:()=>[],frame:()=>frame,send:()=>true,replay:m=>hears.push(m),changed(){},src:()=>'',art:()=>'',mine:()=>false});
const lines=()=>{P.list();return[...dialog.innerHTML.matchAll(/<span>(.*?)<\/span><\/button>/g)].map(m=>m[1])};
const seen=new Set(),list=QZ.kinds();
// Those that have no sample there, the games that people play with one another, as they are when somebody has just chosen them
for(const k of list)if(!all.some(q=>q.y===k.id)){const q={t:'Which of them is it?',a:'Towy',n:'',p:1,y:k.id,x:{},...k.make?.()};if(q.y)all.push({...q,y:k.id,t:q.t||'Which of them is it?'})}
for(const q of all){
  const k=QZ.kindOf(q),made=/photo/i.test(k.id+k.name)||q.y==='show',N=`${q.y} “${q.t.slice(0,30)}”`,tries=[()=>k.pretend?.(q,true),()=>k.pretend?.(q,false),()=>QZ.typed.plain?.(q.a)||q.a,()=>PHOTO];
  for(const [i,say] of tries.entries()){
    let v;try{v=say()}catch{}if(typeof v!=='string'||!v)continue;const l=names.map((n,j)=>({id:'abc'[j],n,v,at:1000*(j+1)}));let r,g;try{r=JSON.parse(J(QZ.tell(q,l,[]).r??null))}catch{}try{g=JSON.parse(J(k.gallery?.(q,l,'s')??null))}catch{}
    for(const [what,f] of [['asked',{}],['to vote for',{v:g,phase:'vote'}],['answered',{r,ans:true}],['drawn',{act:{id:'a',n:'Ann',s:2},r:r&&{...r}}]]){
      frame={k:'q',rid:'rnd00001',i:0,y:q.y,t:q.t,d:{},...f};let t=[];try{ok(`${N}, ${what}: the page goes on`,P.any()===true);t=lines()}catch(e){ok(`${N}, ${what}: the page goes on`,false,String(e.message))}
      const pics=t.filter(x=>/ photo$|^Photo number/.test(x));ok(`${N}, ${what}: a photo is offered only where somebody sent one`,!pics.length||J(f).includes(PHOTO),pics);ok(`${N}, ${what}: every line has words`,t.every(x=>x&&!/undefined|\[object/.test(x)),t);
      try{P.clean({frame})}catch(e){ok(`${N}, ${what}: what the service says can be read`,false,String(e.message))}if(r)seen.add(q.y);
    }
  }
}
const every=[...new Set(all.map(q=>q.y))],not=every.filter(y=>!seen.has(y));ok('every kind has been seen with its answer',!not.length,not);
console.log(bad?`${bad} of ${n} not right`:`${n} right, ${seen.size} kinds`);process.exit(bad?1:0);
