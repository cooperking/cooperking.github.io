// Compares the running order with the one the first version made, for many made-up quizzes, and checks quizzes with an order of their own.
// ORDER_OLD: that version's order.js
import fs from 'node:fs';import path from 'node:path';import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../site/');let bad=0;
const media=q=>q&&q.m?q.m:null,each=r=>r.show==='each'||r.q.some(media)||!!globalThis.QZ.alone?.(r);
function load(f,types){globalThis.QZ={each,media,esc:x=>x};const go=p=>(0,eval)(fs.readFileSync(p,'utf8'));if(types)go(site+'types.js');go(f);return globalThis.QZ}
const same=(a,b,t)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;if(bad<6)console.log('FAILED',t,'\n',JSON.stringify(a),'\n',JSON.stringify(b))}};
const neu=load(site+'order.js',true),A=neu.order;
QZ.kind({id:'buzz',name:'b',buzz:true});
let n=0;const rnd=k=>Math.floor(Math.random()*k);
const make=()=>{
  const c=rnd(9),masters=rnd(3);return{after:rnd(6)-1,intro:{on:!!rnd(2)},win:{on:!!rnd(2)},interval:rnd(4)?{on:!!rnd(3),after:rnd(12)-1,title:'Tea',mins:5,lines:[],pic:'tea'}:undefined,
    rounds:Array.from({length:c},(_,i)=>({id:'rnd0000'+i,name:rnd(3)?'N'+i:'',late:!rnd(4),show:rnd(2)?'each':'theme',eg:Array(rnd(2)).fill({t:'e'}),q:Array(rnd(5)).fill({t:'q',a:'a'}),bonus:rnd(3)?null:{t:'b'},...(masters&&rnd(2)?{by:'m'+rnd(masters+1)}:{}),...(rnd(6)?{}:{was:'m1'})}))};
};
if(process.env.ORDER_OLD){
  const old=load(process.env.ORDER_OLD).order;globalThis.QZ=neu;
  const first={after:2,intro:{on:true},win:{on:true},interval:{on:true,after:0,title:'Mince pies',mins:5},rounds:Array.from({length:10},(_,i)=>({id:'r'+i,name:'R'+i,late:i===0||i===6,show:'theme',eg:[],q:Array(10).fill({t:'q',a:'a'}),bonus:{t:'b'}}))};
  for(const z of [first,...Array.from({length:40000},make)]){
    n++;const a=old.plan(z),b=A.plan(z);same(a,b,'plan');
    // The same list, written out by the maker, gives the same places
    const w=A.plan({...z,order:A.list(z)}).map(({x,...g})=>g);same(a,w,'written out');
    for(const g of a){same(old.steps(z,g),A.steps(z,g),'steps');same(old.name(z,g),A.name(z,g),'name')}
    for(const p of new Set(a.map(g=>g.part)))if(a.some(g=>g.part===p&&['round','bonus'].includes(g.t)))same(old.partName(z,a,p),A.partName(z,a,p),'part');
  }
}
const q=[{t:'1'},{t:'2'}],R=(id,o={})=>({id,name:id,show:'theme',eg:[],q,bonus:null,...o}),ids=z=>A.plan(z).map(g=>g.id).join(' ');
const is=(z,w,t)=>{n++;if(ids(z)!==w){bad++;console.log('FAILED',t,'\n ',ids(z),'\n ',w)}};
const T=['a','b','c'].map(i=>R(i));
is({rounds:T,order:[{k:'note',id:'1',h:'Hi'},{k:'round',id:'b'},{k:'interval',id:'x',title:'Tea'},{k:'round',id:'a'},{k:'answers',ids:['b','a']},{k:'scores'},{k:'interval',id:'y'},{k:'scores'},{k:'win'}]},'hold n1 rb ix ra ab aa s0 iy rc ac s1 win board','new round before the last scores');
is({rounds:T,order:[]},'hold ra aa rb ab rc ac board','empty order');
is({rounds:[R('a',{rules:{now:true}}),R('b',{bonus:{t:'x'}})]},'hold ra rb bb ab vb s0 board','answers straight after');
is({rounds:[R('a',{q:[{t:'x',y:'buzz'}]})]},'hold ra s0 board','buzzers');
is({rounds:T.slice(0,1),order:[{k:'answers',ids:['a']},{k:'round',id:'a'},{k:'round',id:'a'},{k:'round',id:'gone'},{k:'interval'},{k:'interval'},null]},'hold ra aa i i-2 board','muddled order');
is({rounds:[]},'hold','no rounds');
console.log(bad?`${bad} FAILED`:'All right',`(${n} quizzes)`);process.exit(bad?1:0);
