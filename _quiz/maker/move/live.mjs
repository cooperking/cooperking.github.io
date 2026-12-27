// Whether a live link opens at each address of the service, once a version is in place: node live.mjs. A page that can't open one still works, by ordinary requests, so nobody would notice
// It ends with an error when the service's own address doesn't open any. For the other it says what came back instead
import {execFileSync} from 'node:child_process';
const OWN='https://quiz-maker.cooperking.workers.dev',NAME='https://griffquiz.com';let bad=0;
const go=(u,good)=>new Promise(done=>{
  const t=Date.now();let w,over=false;const end=(ok,why)=>{if(over)return;over=true;clearTimeout(late);try{w?.close()}catch{}done([ok,`${why}, ${Date.now()-t} ms`])},late=setTimeout(()=>end(false,'no answer'),15000);
  try{w=new WebSocket(u.replace(/^http/,'ws'))}catch(e){return end(false,String(e))}
  w.onmessage=e=>good.message&&end(good.message.test(e.data),'a message came');w.onclose=e=>end(!!good.code&&e.code===good.code,`closed with ${e.code} ${e.reason}`);w.onerror=()=>{};
});
// The answer to the same request as plain words: its status, and the headers that say who gave it
const plain=u=>{try{const t=execFileSync('curl',['-s','-i','-N','--http1.1','-m','6','-H','Connection: Upgrade','-H','Upgrade: websocket','-H','Sec-WebSocket-Version: 13','-H','Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',u],{encoding:'latin1'});return t}catch(e){return e.stdout||String(e.message)}};
const short=t=>t.split(/\r?\n\r?\n/).slice(0,2).join(' | ').split(/\r?\n/).filter(l=>/^HTTP|^server|^cf-|^upgrade|^content-type|\|/i.test(l)).join('; ').slice(0,400);
for(const at of [OWN,NAME])for(const [what,path,good] of [['A quiz','/live/AAAAA',{code:4000}],['A television','/live/screen?r=check1',{message:/^\{"screen":"[A-Z]{5}"\}$/}]]){
  let r;for(let i=0;i<3&&!r?.[0];i++){if(i)await new Promise(y=>setTimeout(y,4000));r=await go(at+path,good)}
  if(r[0]){console.log(`${what} at ${at}: opens (${r[1]})`);continue}
  if(at===OWN)bad++;console.log(`::${at===OWN?'error':'warning'} title=${what} can’t open a live link at ${at}::${r[1]}. As plain words: ${short(plain(at+path)).replace(/%/g,'%25')}`);
}
process.exit(bad?1:0);
