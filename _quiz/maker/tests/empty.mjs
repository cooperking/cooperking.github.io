// An empty round: what the editor and the home page say of it, and what the quiz does with it, are the same for every kind of question and every kind of round. node maker/tests/empty.mjs
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site/'),el=()=>({style:{},classList:{add(){},toggle(){}},append(){},setAttribute(){}}),p={console,URL,Math,Date,JSON,Intl,setTimeout,clearTimeout,setInterval(){},crypto,location:{hash:'',search:'',href:'http://x/'},URLSearchParams,navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null},document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:el,documentElement:el(),head:el(),body:el()}};
p.window=p;p.globalThis=p;vm.createContext(p);for(const f of ['screens.js','types.js','types-think.js','types-party.js','order.js','making.js'])vm.runInContext(fs.readFileSync(S+f,'utf8'),p,{filename:f});
const {QZ}=p,M=QZ.make,copy=o=>JSON.parse(JSON.stringify(o)),q=(t,a='x')=>({t,a,n:'',p:1}),bad=[];let same=0,n=0;
const ok=(v,t,...m)=>{n++;if(!v){bad.push(t);console.log('NO ',t,...m)}};
// A quiz with one good round, and this one after it
const quiz=(round,first=[q('Q')])=>{const z=QZ.blank('x','party');z.rounds=[{...QZ.blankR(0),id:'a',q:first},{...QZ.blankR(1),...round,id:'b'}];return z};
const about=z=>({out:M.empties(z).some(r=>r.id==='b'),played:QZ.ready(z).rounds.some(r=>r.id==='b'),left:M.left(z,'main',[]).filter(x=>x.at==='b').map(x=>x.t)});
const differ=[],compare=(name,round)=>{const {out,played,left}=about(quiz(round));if(out===!played)same++;else differ.push(`${name}: ${out?'said to be left out':'not said to be left out'}, and the quiz ${played?'plays it':'leaves it out'}`);ok(!played||left.length,`${name}: played with nothing written in it, it is on the list of what is left`,left);ok(played||!left.length,`${name}: left out, it keeps nothing waiting`,left)};
const blank=k=>{let x={};try{x=k.make?.()||{}}catch{}return{t:'',a:'',n:'',p:1,y:k.id,...copy(x)}},kinds=QZ.kinds();
for(const k of kinds)compare('a question of the kind '+k.id,{q:[blank(k)]});
for(const k of M.rounds()){const r=M.startAs({...QZ.blankR(1),q:[]},k.id);compare('a round begun as '+k.id,r)}
compare('nothing at all',{q:[]});compare('ten empty questions',{});compare('half a bonus question',{bonus:{t:'',a:'',n:'',mc:{l:['one',''],i:-1}}});
console.log('the same:',same);console.log('NOT THE SAME:',differ.length);for(const t of differ)console.log('  ',t);ok(!differ.length,'one rule for an empty round');ok(kinds.length>30&&same+differ.length===kinds.length+M.rounds().length+3,'every kind of question and of round was tried',kinds.length);
// A blank question among good ones is played as well, for the kinds that have their answer from the start
let among=0;for(const k of kinds){const z=quiz({q:[q('One'),blank(k)]}),r=QZ.ready(z).rounds[1].q.length,l=about(z).left;if(r===2){among++;ok(l.length===1&&/question 2: there’s no question yet/.test(l[0]),`a blank ${k.id} after a good question is on the list`,l)}else ok(!l.length,`a blank ${k.id} that the quiz leaves out isn’t`,l)}
ok(among>=12,'there are such kinds',among);
// And a blank example, which is shown before the questions
let shown=0;for(const k of kinds){const z=quiz({q:[q('One')],eg:[blank(k)]}),r=QZ.ready(z).rounds[1].eg.length,l=about(z).left;if(r)shown++;ok(r?l.length===1&&/the example: there’s no question yet/.test(l[0]):!l.length,`a blank example of the kind ${k.id}: ${r?'shown, and on the list':'left out, and it isn’t on the list'}`,l)}ok(shown>0,'there are such examples',shown);
// Something begun and not finished is on the list, and is not called empty
{const z=quiz({q:[{...q('',''),mc:{l:['one','two'],i:-1}}]}),x=about(z);ok(!x.out&&x.left.length===1,'half a question is left to finish',x)}
{const z=quiz({q:[]},[]);ok(M.left(z,'main',[]).length===2,'with nothing written anywhere, every round is on the list',M.left(z,'main',[]))}
{const z=quiz({q:[],by:'nia'});ok(M.left(z,'main',[{id:'nia',n:'Nia'}]).some(x=>x.by==='nia'&&/Nia hasn’t written/.test(x.t))&&!M.empties(z).length,'a round that somebody else was asked for is waited for, by name')}
console.log(bad.length?`${bad.length} of ${n} FAILED`:`All ${n} passed`);process.exit(bad.length?1:0);
