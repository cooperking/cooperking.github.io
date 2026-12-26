// What the results page says happened: who led when, awards, and the questions it picks out. node maker/tests/story.mjs
import fs from 'fs';import vm from 'vm';
const c=vm.createContext({console});vm.runInContext('globalThis.QZ={}',c);vm.runInContext(fs.readFileSync(new URL('../site/story.js',import.meta.url),'utf8'),c);const S=c.QZ.story;let bad=0;
const same=(a,b,t)=>{const y=JSON.stringify(a)===JSON.stringify(b);console.log(y?'ok ':'NO ',t,y?'':`\n   got  ${JSON.stringify(a)}\n   want ${JSON.stringify(b)}`);if(!y)bad++};
const rows=(...l)=>l.map(([n,s],i)=>({n,s,p:String(i+1)})),R=(n,of,p,q=[])=>({n,of,p,q});
const e={rows:rows(['Gran',12],['Sofa',11],['Rob',7],['Tom',0]),rounds:[
  R('Food',5,[1,5,3,0],[{t:'Easy one',a:'Yes',got:3,of:3},{t:'Hard one',a:'No',got:1,of:3,only:'Sofa'}]),R('Films',5,[4,4,2,0]),R('Clues',6,[6,2,2,0],[{t:'Nobody',a:'X',got:0,of:3}]),{...R('Clues',1,[1,0,0,0]),bonus:true}],quick:{n:'Rob',q:'Easy one',ms:2400}};
const l=S.steps(e);same(l.map(x=>x.lead),[[1],[1],[0,1],[0]],'who led after each round');same(l.at(-1).sum,[12,11,7,0],'the totals come to the final scores');
same(l.map((_,k)=>S.tell(e,k)),['Sofa got full marks and went in front.','Gran and Sofa did best here, with 4 out of 5. Sofa pulled further ahead.','Gran got full marks and drew level with Sofa.','Gran got it and won it at the last.'],'told in words');
same(S.awards(e).map(a=>[a.n,a.k]),[['Gran','back'],['Sofa','near'],['Rob','quick'],['Tom','here']],'an award for everyone');
same([S.picks(e).hard.t,S.picks(e).easy.t],['Nobody','Easy one'],'the hardest and the one everyone got');same(S.together(e),{n:2,of:3,only:[{n:'Sofa',q:'Hard one'}]},'between everyone');
const x={rows:rows(['A',9],['B',9]),rounds:[R('One',5,[3,3]),R('Two',5,[4,5])]};same(S.steps(x).map(s=>[s.extra||false,s.sum]),[[false,[3,3]],[false,[7,8]],[true,[9,9]]],'points that belong to no round');same(S.steps(x).map((_,k)=>S.tell(x,k)),['A and B started level.','B got full marks and went clear.','A drew level with B.'],'level, ahead and level again');
const d={rows:[{n:'A',s:5,p:'1',x:'Won the final'},{n:'B',s:7,p:'2'},{n:'C',s:1,p:'3'}],rounds:[R('One',7,[5,7,1])]};same(S.awards(d).map(a=>[a.n,a.k]),[['A','round'],['B','full'],['C','round']],'a final settled it, so nobody was near');
const f={rows:[{n:'A',s:5,p:'1',x:'Won the tie-break'},{n:'B',s:5,p:'2'}],rounds:[R('One',5,[5,5]),{...R('Tie-break',1,[1,0]),top:true}]};same([S.steps(f).at(-1).sum,S.tell(f,1)],[[5,5],'A won it.'],'a tie-break adds nothing');
same([S.steps({rows:rows(['A',3]),rounds:[]}).length,S.awards({rows:rows(['A',3]),rounds:[]}),S.awards({rows:rows(['A',0],['B',0]),never:true})],[0,[],[]],'an evening kept before there was a story');
for(let n=0;n<300;n++){const k=1+n%9,rr=Array.from({length:n%6},(_,j)=>R('R'+j,6,Array.from({length:k},(_,i)=>(i*7+j*n)%7),[{t:'q',a:'a',got:n%3,of:n%4}])),z={rows:Array.from({length:k},(_,i)=>({n:'T'+i,s:rr.reduce((a,r)=>a+r.p[i],0)+(n%5?0:i),p:'1'})),rounds:rr};z.rows.map((r,i)=>[r,i]);S.steps(z).forEach((_,j)=>{if(/undefined|NaN/.test(S.tell(z,j)))same(S.tell(z,j),'','words '+n)});const a=S.awards(z);if(a.length>8||new Set(a.map(a=>a.n)).size!==a.length||/undefined|NaN/.test(JSON.stringify(a)))same(a,[],'awards '+n);S.picks(z);S.together(z)}
console.log(bad?`${bad} FAILED`:'All right');process.exit(bad?1:0);
