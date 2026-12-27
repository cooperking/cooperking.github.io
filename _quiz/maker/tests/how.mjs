// Checks the lines and examples for every kind of question, without a browser. node maker/tests/how.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import vm from 'node:vm';
const site=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site'),el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},append(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},addEventListener(){}});
const page={console,setTimeout,clearTimeout,URL,Math,Date,JSON,location:{hash:'#ABCDE'},navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},sessionStorage:{getItem:()=>null,setItem(){}},localStorage:{getItem:()=>null,setItem(){}},encodeURIComponent,
  document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:el,documentElement:{style:{}},head:{append(){}},body:{append(){}}},QZ:{esc:t=>String(t??''),src:()=>'',fx(){},effects:{},media:q=>q?.m||null,API:'',art:()=>'',each:r=>r.show==='each'||!!page.QZ.alone(r)}};
page.window=page;page.globalThis=page;vm.createContext(page);
for(const f of ['types','types-think','types-party','order','how'])vm.runInContext(fs.readFileSync(path.join(site,f+'.js'),'utf8'),page,{filename:f});
const {QZ}=page,eg=fs.readFileSync(path.join(site,'howto.js'),'utf8');let n=0,bad=0;const ok=(t,w)=>{n++;if(!t){bad++;console.log('FAILED',w)}};
ok(!/team that’s up/.test(eg),'the examples are for people who play for themselves as well as for teams');
for(const k of QZ.kinds()){
  const q={t:'Zebra question',y:['text','choice'].includes(k.id)?undefined:k.id,a:'Quagga',p:1,...k.make?.()};if(q.x)for(const f of ['a','secret'])if(f in q.x||f==='secret')q.x[f]='Quagga';
  for(const o of [{},{paper:true},{aloud:true},{tv:true},{alone:true},{role:'up'},{role:'rest'}])for(const w of [q,k.id]){
    const h=QZ.how(w,o),all=[h.do,h.tip,h.host].join(' ');ok(h.do&&h.host&&h.do!=='Answer on your own screen.',`${k.id}: no line`);ok(h.do.length<75&&h.tip.length<75&&h.host.length<95,`${k.id}: too long: ${all}`);ok(!/Quagga|Zebra|undefined|null|please|!/i.test(all),`${k.id}: ${all}`);
  }
  const l=QZ.howRound({q:[q],rules:{secs:20,speed:true,minus:1,pts:2}},{});ok(l.length&&l.length<5,`${k.id}: ${l.length} lines`);ok(new RegExp(`\\n  ${k.id}:`).test(eg),`${k.id}: no example`);
}
const T={t:'a',a:'b'},has=(r,z,t)=>ok(QZ.howRound({q:[T,T],...r},z||{}).some(x=>x.includes(t)),`${JSON.stringify(r)}: ${t}`);
has({},{},'until they’re read out');has({late:true},{},'end of the quiz');has({open:'end'},{},'end of the quiz');has({rules:{now:true}},{},'straight after');has({rules:{secs:20}},{},'20 seconds');has({rules:{speed:true}},{},'Quicker');has({rules:{minus:2}},{},'loses 2 points');has({rules:{stake:true}},{},'1, 2 or 3');has({rules:{out:true}},{},'out until');has({rules:{pts:3}},{},'3 points');has({rules:{exact:true}},{},'Spelling counts');has({rules:{top:2}},{},'top two');has({rules:{again:true}},{},'asked again');has({},{answers:'paper'},'on paper');has({},{answers:'aloud'},'out loud');
console.log(`${n} checks, ${bad} failed`);process.exit(bad?1:0);
