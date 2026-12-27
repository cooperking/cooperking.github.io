// Where somebody's quizzes stand on the home page: which one comes first, and which are among the earlier ones. node maker/tests/standing.mjs
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site/'),el=()=>({style:{},classList:{add(){},toggle(){}},append(){},setAttribute(){}}),p={console,URL,Math,Date,JSON,Intl,setTimeout,clearTimeout,setInterval(){},crypto,location:{hash:'',search:'',href:'http://x/'},URLSearchParams,navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null},document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:el,documentElement:el(),head:el(),body:el()}};
p.window=p;p.globalThis=p;vm.createContext(p);for(const f of ['screens.js','types.js','types-think.js','types-party.js','order.js','making.js'])vm.runInContext(fs.readFileSync(S+f,'utf8'),p,{filename:f});
const {standing}=p.QZ.make,H=36e5,D=24*H,now=Date.UTC(2026,11,31,19);let bad=0,n=0;
// l: {a name: what is known of that quiz}. want: the names in sight, in their order, and the earlier ones
const see=(t,l,want,old=[])=>{n++;const k=Object.keys(l),r=standing(Object.values(l),now),got=[r.now.map(i=>k[i]),r.old.map(i=>k[i])],ok=JSON.stringify(got)===JSON.stringify([want,old]);console.log(ok?'ok ':'NO ',t,ok?'':JSON.stringify(got));if(!ok)bad++};
const left=(ago,o={})=>({live:true,on:now-ago,...o}),at=ms=>({when:now+ms}),over=ago=>({done:now-ago}),plain={};
see('left in the middle an hour ago, it comes before tonight’s and before one played today',{tonight:at(H),played:over(3*H),left:left(H)},['left','tonight','played']);
see('left three weeks ago, it is behind tonight’s',{old:left(21*D),tonight:at(H)},['tonight','old']);
see('so is one for next month whose controls were opened once, days ago',{month:left(2*D,at(30*D)),tonight:at(H)},['tonight','month']);
see('left eleven hours ago, it comes before one that starts within four hours',{soon:at(3*H),left:left(11*H)},['left','soon']);see('left yesterday, it comes after that one, and before the others',{later:at(2*D),plain,soon:at(3*H),left:left(25*H)},['soon','left','later','plain']);
see('left yesterday, it comes before one that was played before it',{played:over(26*H),left:left(25*H)},['left','played']);see('and not before one that has been played since',{left:left(25*H),played:over(24*H)},['played','left']);
see('left three days ago, it is one of the others',{played:over(4*D),left:left(3*D)},['played','left']);see('last night’s, left in the middle',{next:at(6*D),last:left(20*H,at(-22*H))},['last','next']);
see('one that starts within four hours comes before the last one played',{played:over(D),tonight:at(3*H),later:at(5*H)},['tonight','played','later']);
see('one that has started and nobody has opened still does',{played:over(D),late:at(-2*H)},['late','played']);
see('played this week, it comes before those that are still to come',{next:at(5*D),plain,played:over(2*D)},['played','next','plain']);
see('played longer ago, it is behind them',{played:over(8*D),next:at(5*D),plain},['next','plain','played']);
see('without a date they stay in the order they were in',{one:plain,two:{...plain},three:{...plain}},['one','two','three']);
see('two were played: the later one is in sight',{a:over(9*D),b:over(2*D)},['b'],['a']);
see('a date that has gone by, never opened: among the earlier ones',{gone:at(-3*D),plain},['plain'],['gone']);
see('a date that has gone by, and left in the middle that night: there as well',{gone:left(21*D,at(-21*D)),tonight:at(H)},['tonight'],['gone']);
see('its details didn’t come: it keeps its place',{one:{done:0,live:undefined,on:undefined,when:undefined},two:plain},['one','two']);
see('nothing at all',{},[]);
{const l=Array.from({length:300},(_,i)=>[left((i*7%40)*H),at((i*13%60-20)*H),over((i*11%400)*H),{}][i%4]),r=standing(l,now),all=[...r.now,...r.old].sort((a,b)=>a-b);n++;const ok=all.length===300&&all.every((k,i)=>k===i);console.log(ok?'ok ':'NO ','of 300, each is somewhere, once');if(!ok)bad++}
console.log(bad?`${bad} of ${n} FAILED`:`All ${n} passed`);process.exit(bad?1:0);
