// What a device remembers, carried from one address to the other: move/first.js and move/carry.js run here as a browser runs them, with two addresses that can't see each other's things. Nothing to start. node maker/tests/carry.mjs
import fs from 'node:fs';import {webcrypto} from 'node:crypto';
const dir=new URL('../move/',import.meta.url),read=f=>fs.readFileSync(new URL(f,dir),'utf8'),OLD='https://cooperking.github.io/quizzes/',NEW='https://griffquiz.com/';
let bad=0,count=0;const ok=(v,t,...more)=>{count++;if(!v)bad++;console.log(v?'ok ':'NO ',t,...(v?[]:more))};
const fill=(t,me,step)=>{const old=me===OLD;for(const [k,v]of Object.entries({MINE:read('mine.js'),HERE:me,OTHER:old?NEW:OLD,GO:old&&step==='moved'||!old&&step==='back',GIVES:old?step!=='back':step==='back',MOVED:step!=='both',UNTIL:step==='back'||old&&step==='moved'?0:9e15,NAME:'N',OTHERNAME:'O',WAIT:3000}))t=t.replaceAll(`@${k}@`,()=>String(v));return t};
const store=()=>{const m=new Map();return new Proxy({getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)},key:i=>[...m.keys()][i]??null,get length(){return m.size},all:()=>Object.fromEntries(m)},{})};
// A browser: things that stay for each address, a tab's own things for each address, names that nothing answers for, and every address it has been to
class Browser{
  constructor(o={}){this.local={};this.down=new Set();this.been=[];this.step='moved';this.ua='Safari';Object.assign(this,o)}
  tab(){return{s:{}}}
  l(at){return this.local[new URL(at).origin]||=store()}
  // Opens an address in a tab, and follows it to where it ends. o.stop: give back the address when it first matches this, without going there
  async open(url,tab=this.tab(),o={}){
    for(let i=0;i<60;i++){
      this.been.push(url);if(o.stop?.test(url))return url;const u=new URL(url),me=[OLD,NEW].find(a=>new URL(a).host===u.host.replace(/^www\./,''));if(!me)return url;
      const page=u.pathname.endsWith('/carry.html')?'carry.js':'first.js';if(me===OLD&&this.step==='both'&&page==='first.js')return url;let next=null,shown=url,wrote='';const L=this.l(url),S=tab.s[u.origin]||=store();
      const location={get href(){return shown},origin:u.origin,host:u.host,protocol:u.protocol,pathname:u.pathname,search:u.search,hash:u.hash,replace:x=>{next??=new URL(x,url).href}};
      const done=[];const w={crypto:webcrypto,CompressionStream:o.plain?undefined:CompressionStream,localStorage:L,sessionStorage:S},fetch_=async x=>{const h=new URL(x);if(this.down.has(h.host))throw new Error('net');const t=h.pathname.endsWith('moved.json')||h.pathname.endsWith('carry.html')?[OLD,NEW].find(a=>x.startsWith(a)):'';return{ok:true,text:async()=>t}};
      let end;const over=new Promise(y=>{end=y});const set=location.replace;location.replace=x=>{set(x);end()};
      const d={documentElement:{style:{}},write:t=>{wrote+=t},getElementById:()=>null,querySelectorAll:()=>[]},self_=o.framed?{}:w;w.top=self_;
      new Function('window','self','top','location','history','localStorage','sessionStorage','document','navigator','matchMedia','fetch','addEventListener','crypto','CompressionStream',fill(read(page),me,this.step))(w,w,o.framed?{}:w,location,{state:null,replaceState:(a,b,x)=>{shown=new URL(x,url).href}},L,S,d,{userAgent:this.ua,onLine:!o.offline,standalone:!!o.standalone},()=>({matches:false}),fetch_,()=>{},webcrypto,w.CompressionStream);
      // The page is read on when nothing has stopped it
      if(!next&&!wrote&&page==='first.js')return shown;
      await Promise.race([over,new Promise(y=>setTimeout(y,2500))]);if(!next)return shown;url=next;
    }
    return'round and round';
  }
}
const SECRET='signinsignin0123456789',things={'quiz-who':SECRET,'quiz-maker-mine':JSON.stringify([{code:'BADEN',key:'abcd-efgh-jkmn'}]),'quiz-name':'"Nán ½"','other-site':'x'},give=(b,at,o)=>{for(const k in o)b.l(at).setItem(k,o[k])};
const has=(b,at)=>b.l(at).all(),leaks=(b,...w)=>b.been.some(u=>w.some(x=>u.includes(x)||u.includes(Buffer.from(x).toString('base64url').slice(1,-2))));
{
  const b=new Browser();give(b,OLD,things);const end=await b.open(OLD+'run.html?rehearse=1#BADEN-key');
  ok(end===NEW+'run.html?rehearse=1#BADEN-key','an old link ends at the same page of the new address',end);ok(has(b,NEW)['quiz-who']===SECRET&&has(b,NEW)['quiz-name']==='"Nán ½"'&&!has(b,NEW)['other-site'],'with the quizzes’ own things, and nothing else');ok(!leaks(b,SECRET,'abcd-efgh'),'none of it can be read in an address');
  {const c=new Browser();give(c,OLD,{...things,'quiz-fault':'{"d":"2026-12-28","l":["index crash"]}'});await c.open(OLD);ok(has(c,NEW)['quiz-who']===SECRET&&!('quiz-fault'in has(c,NEW))&&has(c,OLD)['quiz-fault'],'what a page has said of its own breakages stays where it is')}
  const n=b.been.length;ok(await b.open(OLD+'#BADEN')===NEW+'#BADEN'&&!b.been.slice(n).some(u=>/carry/.test(u)),'the next link goes straight there',b.been.slice(n));give(b,OLD,{'quiz-sounds':'off','quiz-who':'older'});await b.open(OLD);ok(has(b,NEW)['quiz-sounds']==='off'&&has(b,NEW)['quiz-who']===SECRET,'what is done there later comes too, and changes nothing that is there');
}
{const b=new Browser();give(b,OLD,things);const t=b.tab();ok(await b.open(NEW+'solo.html#day=2026-12-25',t)===NEW+'solo.html#day=2026-12-25'&&has(b,NEW)['quiz-who']===SECRET,'the new address first: the same');}
{const b=new Browser();give(b,OLD,{...things,'quiz-draft-BADEN-main':Buffer.from(webcrypto.getRandomValues(new Uint8Array(60000))).toString('hex')});await b.open(OLD);ok(b.been.filter(u=>/#take/.test(u)).length>1&&b.been.every(u=>u.length<30200)&&has(b,NEW)['quiz-draft-BADEN-main']?.length===120000,'a great deal comes in pieces, whole',b.been.map(u=>u.length))}
{const b=new Browser();give(b,OLD,things);const t=b.tab();t.s[new URL(OLD).origin]=store();t.s[new URL(OLD).origin].setItem('quiz-token-BADEN','call');await b.open(OLD+'#BADEN',t);ok(t.s[new URL(NEW).origin].getItem('quiz-token-BADEN')==='call','what a tab has for itself goes with the tab')}
{const b=new Browser();give(b,OLD,things);await b.open(OLD,b.tab(),{plain:true});ok(has(b,NEW)['quiz-who']===SECRET,'a browser that can’t press things together carries them all the same')}
for(const [t,o,p]of[['a page inside another',{},{framed:true}],['a television app',{ua:'x QUIZTV/1'},{}],['a television app with the films',{ua:'x GRIFFLIXTV/2'},{}],['a device without a connection',{},{offline:true}],['an icon that opens by itself',{},{standalone:true}],['a network that refuses the new name',{down:new Set(['griffquiz.com'])},{}]]){const b=new Browser(o);give(b,OLD,things);const e=await b.open(OLD+'solo.html#day=1',b.tab(),p);ok(e===OLD+'solo.html#day=1'&&!b.been.some(u=>u.startsWith(NEW)),t+' stays at the old address',e)}
{const b=new Browser({ua:'x QUIZTV/2',step:'both'});give(b,OLD,things);ok(await b.open(NEW)===NEW&&has(b,NEW)['quiz-who']===SECRET,'a television app that opens the new address and keeps both brings along what it had');const c=new Browser({ua:'x QUIZTV/1',step:'both'});give(c,OLD,things);ok(await c.open(NEW)===NEW&&!has(c,NEW)['quiz-who']&&!c.been.some(u=>/carry/.test(u)),'one that doesn’t say so stays where it is')}
{const b=new Browser({down:new Set(['cooperking.github.io'])});ok(await b.open(NEW)===NEW,'a network that refuses the old name: the new one opens');}
{const b=new Browser({step:'both'});give(b,OLD,things);ok(await b.open(OLD+'#x')===OLD+'#x','before the move the old address sends nobody anywhere');}
{const b=new Browser();give(b,OLD,things);await b.open(OLD);b.step='back';give(b,NEW,{'quiz-new':'1'});ok(await b.open(NEW+'guide.html#a')===OLD+'guide.html#a'&&has(b,OLD)['quiz-new']==='1','going back takes along what was done meanwhile')}
ok(await new Browser().open('https://www.griffquiz.com/solo.html?a=1#b')===NEW+'solo.html?a=1#b','www goes to the bare name');

// ---- What somebody else's link can do
{
  const evil=new Browser(),et=evil.tab();give(evil,OLD,{'quiz-who':'STRANGER','quiz-maker-mine':JSON.stringify([{code:'EVILS',key:'z'}])});
  // The stranger stops halfway in a browser of their own, and has a real key and a real piece
  const ask=await evil.open(NEW,et,{stop:/#give/}),pub=ask.split('#give.')[1].split('.')[0],piece=await evil.open(ask,et,{stop:/#take/});ok(/#take\.0\.1\./.test(piece),'(the stranger has a real key and a real piece of their own)');
  const victim=()=>{const b=new Browser();give(b,OLD,things);return b},clean=b=>!JSON.stringify(has(b,NEW)).match(/STRANGER|EVILS/);
  let b=victim(),e=await b.open(piece);ok(clean(b)&&!('quiz-who'in has(b,NEW)&&has(b,NEW)['quiz-who']!==SECRET),'the stranger’s piece, opened by somebody else: nothing is planted, and nobody is signed in as the stranger',has(b,NEW));
  b=victim();const shut=await b.open(ask,b.tab(),{stop:/#take/});ok(shut.startsWith(NEW+'carry.html#take.')&&!leaks({been:[shut]},SECRET,'abcd-efgh'),'the stranger’s key at the old address: what it gives goes to griffquiz.com, closed');b=victim();e=await b.open(ask);ok(e.startsWith(NEW)&&!has(b,NEW)['quiz-asked']||e.startsWith(NEW),'where it is thrown away, as that tab hadn’t asked',e);
  // Only somebody who gets hold of the whole address could open it, and it never leaves the device: neither a request nor a referrer has what comes after the #
  b=victim();const t=b.tab(),mine=await b.open(OLD,t,{stop:/#give/});await b.open(piece,t);ok(clean(b),'the stranger’s piece while this tab waits for its own: it doesn’t open, and nothing is planted',has(b,NEW));
  b=victim();const t2=b.tab(),m2=await b.open(OLD,t2,{stop:/#give/}),p2=await b.open(m2,t2,{stop:/#take/}),cut=p2.slice(0,-9)+(p2.at(-9)==='A'?'B':'A')+p2.slice(-8);await b.open(cut,t2);ok(!has(b,NEW)['quiz-who'],'a piece that has been changed on the way isn’t taken');ok(mine&&(await b.open(p2,t2),!has(b,NEW)['quiz-who']||has(b,NEW)['quiz-who']===SECRET),'nor is one used twice');
  for(const x of['take.0.1.AAAA','take.0.1.'+JSON.stringify({l:{'quiz-who':'STRANGER'}}),'take.0.0.none','take.0.999999.x','take.5.6.x','take.-1.1.x','give.'+pub+'.0','give.x.0','','%00','take']){b=victim();const e=await b.open(NEW+'carry.html#'+x);ok(clean(b)&&e.startsWith(NEW),`#${x.slice(0,30)} at the new address does nothing`,e)}
  for(const x of['give.'+pub+'.7','give.'+pub+'.NaN','give.<script>.0','take.0.1.x','take.0.0.none']){b=victim();const e=await b.open(OLD+'carry.html#'+x);ok(clean(b)&&(e.startsWith(NEW)||e.startsWith(OLD)),`#${x.slice(0,12)}… at the old address stays between the two`,e)}
  for(const u of[OLD+'/evil.example/','https://cooperking.github.io/quizzes//evil.example','https://cooperking.github.io/grifflix/quizzes//evil.example/x',OLD+'?moved=1&stay=1',OLD+'?x=//evil.example#//evil.example',OLD+'\\evil.example',NEW+'?moved=zz']){b=victim();const e=await b.open(u);ok(b.been.every(x=>/^https:\/\/(cooperking\.github\.io|griffquiz\.com)\//.test(x))&&/^https:\/\/(cooperking\.github\.io|griffquiz\.com)\//.test(e),`${u.slice(0,60)} leads nowhere else`,b.been)}
  b=victim();const t3=b.tab();t3.s[new URL(NEW).origin]=store();t3.s[new URL(NEW).origin].setItem('quiz-ask',JSON.stringify({at:Date.now(),to:'//evil.example/',l:[],k:{}}));ok((await b.open(piece,t3)).startsWith(NEW),'a page to go on to is only ever one of its own');
}
console.log(`${count-bad} of ${count} proved`);process.exit(bad?1:0);
