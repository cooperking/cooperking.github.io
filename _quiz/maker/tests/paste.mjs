// Reading lists and spreadsheets, and writing them out. node maker/tests/paste.mjs
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../site/'),el=()=>({style:{},classList:{add(){},toggle(){}},append(){},setAttribute(){}}),p={console,URL,Math,Date,JSON,Intl,setTimeout,clearTimeout,setInterval(){},crypto,location:{hash:'',search:'',href:'http://x/'},URLSearchParams,navigator:{},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null},document:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,createElement:el,documentElement:el(),head:el(),body:el()}};
p.window=p;p.globalThis=p;vm.createContext(p);for(const f of ['screens.js','types.js','types-think.js','types-party.js','order.js','making.js','paste.js'])vm.runInContext(fs.readFileSync(S+f,'utf8'),p,{filename:f});
const P=p.QZ.paste,show=r=>r.map(x=>`${x.name||'-'}[${x.q.map(q=>`${q.t}=>${q.o?q.o.map(o=>o===q.a?'*'+o:o).join('/'):q.mc?'?'+q.mc.l.join('/'):q.a}${q.n?` (${q.n})`:''}${q.p?` p${q.p}`:''}${q.secs?` s${q.secs}`:''}`).join(' ; ')}]`).join(' || ');
let bad=0,looked=0;const is=(t,w)=>{looked++;const g=show(P.rounds(t));if(g!==w){bad++;console.log('FAILED\n ',g,'\n ',w)}};
is('Where does halloumi come from? Cyprus\nWhat is the capital of Peru?\na) Quito\nb) Lima *\nc) Bogotá','-[Where does halloumi come from?=>Cyprus ; What is the capital of Peru?=>Quito/*Lima/Bogotá]');
is('Round 1: Food\n1. Where is halloumi from?\nCyprus\n2. Main ingredient of hummus? Chickpeas\n\nRound Two - Places\n1. Capital of Peru - Lima\n2. Capital of Wales - Cardiff','Food[Where is halloumi from?=>Cyprus ; Main ingredient of hummus?=>Chickpeas] || Places[Capital of Peru=>Lima ; Capital of Wales=>Cardiff]');
is('Question\tAnswer 1\tAnswer 2\tAnswer 3\tAnswer 4\tTime limit\tCorrect answer(s)\nBiggest planet?\tMars\tJupiter\tVenus\tEarth\t20\t2','-[Biggest planet?=>Mars/*Jupiter/Venus/Earth s20]');
is('Round,Question,Answer,Option A,Option B,Points,Note\nFood,"Pink, spicy?",Harissa,,,2,From Tunisia\nFood,Is it hot?,Yes,Yes,No,1,\nSums,2+2,4,,,,','Food[Pink, spicy?=>Harissa (From Tunisia) p2 ; Is it hot?=>*Yes/No] || Sums[2+2=>4]');
is('Capital of Peru?,Lima\nCapital of Wales?,Cardiff','-[Capital of Peru?=>Lima ; Capital of Wales?=>Cardiff]');
is('Capital of Peru?\tLima\nCapital of Wales?\tCardiff','-[Capital of Peru?=>Lima ; Capital of Wales?=>Cardiff]');
is('chien = dog\nchat = cat','-[chien=>dog ; chat=>cat]');
is('1) One?\n2) Two?\n3) Three?\nAnswers\n1) A\n2) B\n3) C','-[One?=>A ; Two?=>B ; Three?=>C]');
is('## Music\nQ: Who sang Hello? A: Adele\nWhat, exactly, is a lute? A string instrument, plucked','Music[Who sang Hello?=>Adele ; What, exactly, is a lute?=>A string instrument, plucked]');
is('Term;Definition\nle pain;bread','-[le pain=>bread]');
is('Is the Moon bigger? A. Yes B. No C. Same\nAnswer: B','-[Is the Moon bigger?=>Yes/*No/Same]');
is('Xmas food!!\n\n1. Which bird? Turkey\n2. True or false: mince pies once had meat in them. True\n3. Fish can sing. (False)','Xmas food!![Which bird?=>Turkey ; True or false: mince pies once had meat in them.=>*True/False ; Fish can sing.=>True/*False]');
const z={rounds:[{name:'Food',q:[{t:'Where from?',a:'Cyprus',n:'An island'},{t:'Pick',a:'B1',o:['A1','B1','C1'],n:''}]},{name:'Two',q:[{t:'x, "y"?',a:'z',n:''}]}]};
is(P.text(z),'Food[Where from?=>Cyprus (An island) ; Pick=>A1/*B1/C1] || Two[x, "y"?=>z]');
const c=show(P.rounds(P.csv(z)));if(c!=='Food[Where from?=>Cyprus (An island) ; Pick=>A1/*B1/C1] || Two[x, "y"?=>z]'){bad++;console.log('csv',c)}
// What a spreadsheet would work out is kept as words, and comes back as it was
const odd={rounds:[{name:'=1+1',q:[{t:'@SUM(1)',a:'-5 degrees',n:' =HYPERLINK("http://x")'},{t:'+1?',a:'-3',n:''}]}]},sheet=P.csv(odd);
for(const w of ["'=1+1","'@SUM(1)","'-5 degrees","' =HYPERLINK",',-3,'])if(!sheet.includes(w)){bad++;console.log('a cell a spreadsheet would work out:',w,sheet)}
{const g=P.rounds(sheet)[0];if(g.name!=='=1+1'||g.q[0].t!=='@SUM(1)'||g.q[0].a!=='-5 degrees'){bad++;console.log('signs',JSON.stringify(g))}}
console.log(bad?bad+' FAILED':`All right (${looked} lists)`);process.exit(bad?1:0);
