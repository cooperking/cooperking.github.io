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
is({how:true,after:1,rounds:[R('a',{open:'end'}),R('b'),R('c')]},'hold ra rb ab s0 rc ac aa s1 board','no scores after a round that is still open');
is({after:1,rounds:[R('a',{late:true}),R('b'),R('c')]},'hold ra s0 rb ab s1 rc ac aa s2 board','the same from before');
is({how:true,after:1,rounds:[R('a',{open:'end',bonus:{t:'x',a:'y'}}),R('b')]},'hold ra ba va s0 rb ab aa s1 board','with a bonus answer to score');
is({rounds:T,order:[]},'hold ra aa rb ab rc ac board','empty order');
is({rounds:[R('a',{rules:{now:true}}),R('b',{bonus:{t:'x'}})]},'hold ra rb bb ab vb s0 board','answers straight after');
is({rounds:[R('a',{q:[{t:'x',y:'buzz'}]})]},'hold ra s0 board','buzzers');
is({rounds:T.slice(0,1),order:[{k:'answers',ids:['a']},{k:'round',id:'a'},{k:'round',id:'a'},{k:'round',id:'gone'},{k:'interval'},{k:'interval'},null]},'hold ra aa i i-2 board','muddled order');
is({rounds:[]},'hold','no rounds');
// ---- When answering closes
QZ.kind({id:'one',name:'o'});QZ.kind({id:'vote',name:'v',phases:['ask','vote']});QZ.kind({id:'put',name:'p',phases:['ask','show']});
const eq=(a,b,t)=>{n++;if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAILED',t,JSON.stringify(a),JSON.stringify(b))}},y=k=>[{t:'1'},{t:'x',y:k}],both=(r,z)=>[QZ.closes(r,z),QZ.staysOpen(r,z)];
eq(both(R('a')),['answers',false],'as it always was');eq(both(R('a',{late:true})),['end',true],'an older quiz');eq(both(R('a',{open:'q'})),['q',false],'after each question');eq(both(R('a'),{open:'end'}),['end',true],'the whole quiz');eq(both(R('a',{open:'answers'}),{open:'end'}),['answers',false],'a round’s own comes first');
eq(both(R('a',{q:y('one')})),['q',false],'a kind with the screen to itself');eq(both(R('a',{q:y('one'),open:'end'})),['end',true],'and left open');eq(both(R('a',{rules:{stake:true},open:'answers'})),['answers',false],'with stakes');
for(const [o,k] of [[{rules:{secs:20}},'secs'],[{rules:{out:true}},'out'],[{rules:{now:true}},'now'],[{q:y('buzz')},'buzz'],[{q:y('vote')},'show']])eq([QZ.closes(R('a',{...o,open:'end'})),QZ.whyShut(R('a',o))?.k],['q',k],'can’t stay open: '+k);
eq([QZ.closes(R('a',{q:y('put')})),QZ.closes(R('a',{q:y('put'),open:'end'}))],['q','end'],'answers for the screen can wait when asked to');
is({rounds:[R('a',{open:'end'}),R('b')],after:1},'hold ra s0 rb ab aa s1 board','its answers come last');is({rounds:[R('a'),R('b')],after:1,open:'end'},'hold ra s0 rb aa ab s1 board','the whole quiz open to the end');
console.log(bad?`${bad} FAILED`:'All right',`(${n} quizzes)`);process.exit(bad?1:0);
