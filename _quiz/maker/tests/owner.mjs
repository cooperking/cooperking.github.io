// The owner's switches: what the page says is what the service has, also when an answer comes late, when a press isn't taken, and when nothing answers. The page's own script with places that only hold what is put in them. node maker/tests/owner.mjs [OWNER.HTML]
import fs from 'node:fs';
const PAGE=fs.readFileSync(process.argv[2]||new URL('../site/owner.html',import.meta.url),'utf8').match(/<script>\n(\{[\s\S]*?\n\})\n<\/script>/)[1].replaceAll('@VERSION@','0123456789');
let bad=0,n=0,T=Date.UTC(2026,11,31,20);const clock=Date.now;Date.now=()=>T;const nap=(ms=0)=>new Promise(r=>setTimeout(r,ms)),ok=(v,t,...m)=>{n++;console.log(v?'ok ':'NO ',t,...(v?[]:m.map(x=>JSON.stringify(x))));if(!v)bad++};
// The service: has what is off, and answers when it is let. hold(kind) keeps the answers to GET or POST until what it gives is called. The state is read when a request comes. late: a press is taken only when it is let
function service(o={}){
  const s={off:{cams:null,chat:null,pics:null},waiting:0,post:200,get:200,body:null,apply:true,gates:{},asked:0,...o};
  s.hold=k=>{let open;s.gates[k]=new Promise(r=>{open=r});return()=>{open();delete s.gates[k]}};
  s.send=async(u,q={})=>{
    const k=q.method||'GET';if(/owner\/mail/.test(u)&&s.mail){if(k==='POST'){s.to=JSON.parse(q.body).to;s.mail={...s.mail,to:s.to,...s.after}}return new Response(JSON.stringify(s.mail))}if(!/owner\/off/.test(u))return new Response('{}',{status:404});s.asked++;if(k==='POST'&&s.late)await s.gates.POST;if(k==='POST'&&s.apply)for(const [a,v] of Object.entries(JSON.parse(q.body)))s.off[a]=v?s.off[a]||T:null;
    const t=k==='POST'&&s.body||JSON.stringify({...s.off,waiting:s.waiting}),st=k==='POST'?s.post:s.get;await s.gates[k];if(st===0)throw new TypeError('no line');return new Response(t,{status:st})};
  return s;
}
function page(s){
  const els={},el=()=>({hidden:true,textContent:'',innerHTML:'',value:0,disabled:false,dataset:{},querySelector:()=>null,querySelectorAll:()=>[],focus(){},addEventListener(){},classList:{toggle(){}}}),$=i=>els[i]||=el();let timer=null,after=0;
  new Function('document','location','QZ','fetch','localStorage','setTimeout','clearTimeout','addEventListener','history',PAGE)({getElementById:$,activeElement:null},{hash:'#for-this-test'},{esc:String,API:''},s.send,{getItem:()=>null,setItem(){},removeItem(){}},(f,ms)=>{timer=f;after=ms;return 1},()=>{timer=null},()=>{},{replaceState(){}});
  const tap=d=>$('sl').onclick({target:{closest:()=>({dataset:d})}});
  return{press:async k=>{await tap({ask:k});const p=tap({yes:k});await nap(2);return p},poll:()=>{const f=timer;timer=null;f?.()},get after(){return after},get waits(){return!!timer},get card(){return /<b>Cameras<\/b>(.*?)<\/div>/.exec($('sl').innerHTML)?.[1].replace(/<[^>]+>/g,'')||''},get all(){return $('sl').innerHTML.replace(/<[^>]+>/g,' ')},get line(){return $('sm').textContent},get shown(){return !$('own').hidden},get heard(){return $('wq').textContent},$};
}
const off=t=>/^Turned off|^Off for/.test(t);
{ // The plain way
  const s=service(),p=page(s);await nap(5);ok(p.card.startsWith('On.')&&!p.heard&&!p.waits,'opened: on, and nothing is asked again',p.card,p.heard);s.waiting=2;await p.press('cams');await nap(5);ok(off(p.card)&&p.line==='Cameras are off.'&&p.heard.startsWith('2 quizzes haven’t heard yet.')&&p.after===5000,'pressed: off, with two that haven’t heard',p.card,p.line,p.heard);s.waiting=0;p.poll();await nap(5);ok(p.heard==='Every quiz has heard.'&&!p.waits,'and then all have',p.heard);
  await p.press('cams');await nap(5);ok(p.card.startsWith('On.')&&p.line==='Cameras are on.','and on again',p.card,p.line);
}
{ // An answer to a question from before the press, that comes after it
  const s=service({off:{cams:T-6e5,chat:null,pics:null},waiting:1}),p=page(s);await nap(5);const late=s.hold('GET');p.poll();await nap(2);await p.press('cams');await nap(5);ok(p.card.startsWith('On.'),'turned on while an earlier question is still out',p.card);late();await nap(5);ok(p.card.startsWith('On.')&&s.off.cams===null,'the earlier answer comes late, and isn’t believed',p.card);
  s.waiting=0;await off_(p);async function off_(p){p.poll();await nap(5)}ok(p.heard==='Every quiz has heard.','a later one is',p.heard);
}
{ // An answer to a question sent while the press is on its way
  const s=service({waiting:1,late:true}),p=page(s);await nap(5);const post=s.hold('POST');p.press('cams');await nap(5);const get=s.hold('GET');p.poll();await nap(2);post();await nap(5);ok(off(p.card),'turned off while a question is out',p.card);get();await nap(5);ok(off(p.card)&&p.line==='Cameras are off.','that was asked before the press was taken: its answer isn’t believed either',p.card,p.line);
}
for(const [t,o] of [['doesn’t know the request (404)',{post:404}],['fails (500)',{post:500}],['answers with something else',{post:200,body:'{"ok":true}'}],['can’t be reached for a moment',{post:0}]]){
  const s=service({...o,apply:false}),p=page(s);await nap(5);await p.press('cams');await nap(5);ok(/^That didn’t get through\. Cameras are on\. Try again\.$/.test(p.line)&&/Turn cameras off everywhere\?/.test(p.all)&&!p.heard,`a press when the service ${t}: they are said to be on, and can be pressed again`,p.line,p.heard,p.card);
}
{const s=service({body:JSON.stringify({cams:null,chat:null,pics:null,waiting:0}),apply:false}),p=page(s);await nap(5);await p.press('cams');await nap(5);ok(/didn’t do it\. Cameras are on/.test(p.line)&&!p.heard,'an answer that says they are still on is what is said',p.line)}
{const s=service({post:0}),p=page(s);await nap(5);await p.press('cams');await nap(5);ok(off(p.card)&&p.line==='Cameras are off.','a press that was taken, and its answer lost: the page asks, and says so',p.card,p.line)}
{const s=service({post:0,apply:false}),p=page(s);await nap(5);s.get=0;await p.press('cams');await nap(5);ok(/isn’t answering\. Cameras may be on or off/.test(p.line)&&!p.heard,'nothing answers: it says that it doesn’t know',p.line)}
{const s=service({post:0,apply:false}),p=page(s);await nap(5);s.get=404;await p.press('cams');await nap(5);ok(/may be on or off/.test(p.line),'nor does it when the service has stopped knowing them',p.line)}
{ // Over an hour
  const s=service({off:{cams:T-2*36e5,chat:null,pics:null},waiting:3}),p=page(s);await nap(5);ok(/3 quizzes haven’t heard yet\. It’s over an hour/.test(p.heard)&&p.after===60000,'over an hour after a change it says that they hear when they next ask',p.heard,p.after);
}
{const s=service({off:{cams:T,chat:null,pics:null}}),p=page(s);await nap(5);ok(off(p.card)&&p.shown,'the quizzes and the rest don’t load: the switches are there all the same',p.card)}
{const s=service(),p=page(s);await nap(5);ok(/Names, team names and answers that others see go on/.test(p.all)&&/Drawings go on/.test(p.all),'each says what goes on',p.all)}
{ // Whether emails go: {to, last, mail, since} from the service. One from before says neither mail nor since
  let had='';Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async t=>{had=t}}}});const since=Date.UTC(2027,2,14,12),me='me@example.com',LINE='Emails haven’t got through since 14 March: nobody can sign in with a code',tops=p=>[...p.$('tops').innerHTML.matchAll(/data-to="(\w+)">([^<]*)</g)].map(m=>m[1]+' '+m[2]),open=async o=>{const s=service(o),p=page(s);await nap(8);return[s,p]};
  {const [s,p]=await open({off:{cams:T,chat:null,pics:null},mail:{to:me,last:T,mail:false,since},after:{sent:false}});ok(tops(p).join('|')===`em ${LINE}|sw Cameras are off everywhere`&&p.$('hd').textContent==='Two things need you','no email gets through: it is the first thing that needs him, since when, and leads to Emails to you',tops(p),p.$('hd').textContent);
    ok(!p.$('ew').hidden&&p.$('ed').textContent===LINE+'.'&&p.$('et').textContent==='Put your address in again. If the email comes, it’s over.'&&!p.$('ef').hidden&&p.$('ea').value===me&&p.$('em-s').textContent==='Not getting through','there it says so, what to do, and has his address in the box',p.$('ed').textContent,p.$('et').textContent,p.$('ea').value);
    await p.$('ec').onclick();ok(JSON.parse(had).since==='2027-03-14T12:00:00.000Z'&&JSON.parse(had).version==='0123456789'&&!had.includes('@')&&/^Copied/.test(p.$('ep').textContent),'what is copied has the version and since when, and not his address',had);
    p.$('ef').querySelector=()=>({});await p.$('ef').onsubmit({preventDefault(){}});await nap(3);ok(s.to===me&&tops(p)[0]===`em ${LINE}`&&/didn’t go/.test(p.$('es').textContent)&&!p.$('ew').hidden,'put in again, and it doesn’t go: nothing has changed, and it can be tried again',tops(p),p.$('es').textContent);
    s.after={sent:true,mail:true,since:0};await p.$('ef').onsubmit({preventDefault(){}});await nap(3);ok(tops(p).join()==='sw Cameras are off everywhere'&&!/Emails/.test(p.$('tops').innerHTML)&&p.$('ew').hidden&&p.$('em-s').textContent==='On'&&/on its way/.test(p.$('es').textContent),'the next that gets through: the first line doesn’t say it any more',tops(p),p.$('es').textContent)}
  {const [,p]=await open({mail:{to:'',last:0,mail:false,since:0}});ok(tops(p).join()==='em Emails aren’t getting through: nobody can sign in with a code'&&/^Put your address in\. /.test(p.$('et').textContent),'without a day, and without an address',tops(p),p.$('et').textContent)}
  for(const [t,o] of [['a service from before, which says neither',{}],['emails go',{mail:true,since:0}]]){const [,p]=await open({mail:{to:me,last:T,...o}});ok(!p.$('tops').innerHTML&&p.$('ew').hidden&&p.$('em-s').textContent==='On'&&p.$('ef').hidden,`${t}: nothing is said of them`,tops(p),p.$('em-s').textContent)}
}
Date.now=clock;console.log(bad?`${bad} of ${n} FAILED`:`All ${n} passed`);process.exit(bad?1:0);
