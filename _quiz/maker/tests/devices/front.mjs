// Puts the copy of the pages (8540), the service (8541) and the word with a Fire Stick (/stick) at one address, and gives that address to the Stick.
// The Stick's side is the app Griffquiz test (_quiz/tvapp/test). It says hello once, and from then on asks what to do next: each question is open for up to 25 seconds, and each brings the answer to the last.
// Where a request comes from is dropped here: neither the service nor any file has it. Every screen that comes through this address is in one home
import http from 'node:http';import https from 'node:https';import net from 'node:net';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn,execFileSync} from 'node:child_process';import {randomBytes} from 'node:crypto';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),HOME='198.51.100.23',DROP=/^(cf-|x-forwarded|x-real-ip|true-client-ip|forwarded|cdn-loop|via$)/i;
// Makes a page silent: whatever it plays has no sound, and it doesn't notice
export const QUIET=`(function(){if(window.__quiet)return;window.__quiet=1;var P=HTMLMediaElement.prototype,V=Object.getOwnPropertyDescriptor(P,'volume'),play=P.play,no=function(e){try{V.set.call(e,0)}catch(x){}};
Object.defineProperty(P,'volume',{configurable:true,get:function(){return this.__v===undefined?1:this.__v},set:function(x){this.__v=+x;no(this)}});P.play=function(){no(this);return play.apply(this,arguments)};addEventListener('play',function(e){no(e.target)},true);
var B=window.BaseAudioContext||window.AudioContext;if(B){var D=Object.getOwnPropertyDescriptor(B.prototype,'destination');if(D)Object.defineProperty(B.prototype,'destination',{configurable:true,get:function(){if(!this.__out){var o=D.get.call(this);if(!this.createGain)return o;this.__out=this.createGain();this.__out.gain.value=0;this.__out.connect(o)}return this.__out}})}
if(window.speechSynthesis)try{speechSynthesis.speak=function(){}}catch(x){}})()`;
// In a corner of every page of a test, for whoever comes into the room. It isn't in the pictures
const TAG=`(function(){var d=document,e=d.createElement('div');e.id='stick-tag';e.setAttribute('aria-hidden','true');e.textContent='A test is on. Back ends it';e.style.cssText='position:fixed;right:0;top:0;z-index:2147483647;pointer-events:none;background:#1c1420;color:#ffd23f;font:700 2.6vh sans-serif;padding:.5vh 1.2vh;border-radius:0 0 0 1vh';d.documentElement.appendChild(e)})()`;
const CARD=(h,l)=>`<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;height:100vh;display:grid;place-content:center;gap:3vh;background:#1c1420;color:#fff;font:600 5vh/1.3 sans-serif;text-align:center"><h1 style="margin:0;font-size:9vh;color:#ffd23f">${h}</h1>${l.map(t=>`<p style="margin:0">${t}</p>`).join('')}</body></html>`;
const clean=h=>{const o={};for(const k in h)if(!DROP.test(k))o[k]=h[k];return o};
const body=q=>new Promise((yes,no)=>{const l=[];let n=0;q.on('data',b=>{n+=b.length;if(n>2e7)return q.destroy();l.push(b)}).on('end',()=>yes(Buffer.concat(l))).on('error',no)});

// The word with a Stick. come: when it has said hello
export class Stick{
  constructor(o={}){Object.assign(this,{sound:!!o.sound,spoke:false,line:[],given:null,wants:new Map(),n:0,held:null,gone:'',last:0});this.come=new Promise(r=>this.came=r)}
  answer(r,o,s=200){if(r.writableEnded||r.destroyed)return false;const t=JSON.stringify(o);r.writeHead(s,{'content-type':'application/json','content-length':Buffer.byteLength(t),'cache-control':'no-store'});r.end(t);return true}
  async hear(q,r,what){
    if(what==='card'){const t=Buffer.from(CARD(...(this.card||['A test',[]])));r.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':t.length,'cache-control':'no-store'});return r.end(t)}
    if(what==='up')return this.answer(r,{up:this.mark||1});if(q.method!=='POST')return this.answer(r,{},404);let b={};try{b=JSON.parse(await body(q))}catch{return this.answer(r,{},400)}
    // Until it has asked what to do, its hello may come again: the answer to the first can have been lost
    if(what==='hello'){if(this.spoke)return this.answer(r,{},409);this.id=randomBytes(16).toString('hex');this.about=b;this.last=Date.now();this.answer(r,{id:this.id,first:QUIET,sound:this.sound});return this.came(b)}
    if(!this.id||b.id!==this.id)return this.answer(r,{},403);this.last=Date.now();this.spoke=true;
    if(what==='bye'){this.over('the app was closed on the Stick');return this.answer(r,{})}
    if(what!=='next')return this.answer(r,{},404);
    // What it was told and doesn't answer never reached it, and is told again
    if(this.given){if(!b.went&&this.wants.has(this.given.n))this.line.unshift(this.given);this.given=null}
    if(b.went){const w=this.wants.get(b.went.n);if(w){this.wants.delete(b.went.n);clearTimeout(w.t);b.went.error===undefined?w.yes(b.went.v):w.no(Error(b.went.error))}}
    if(this.held)this.answer(this.held.r,{});clearTimeout(this.held?.t);const h=this.held={r,t:setTimeout(()=>{if(this.held===h){this.held=null;this.last=Date.now();this.answer(r,{})}},25000)};r.on('close',()=>{if(this.held===h&&!r.writableEnded){clearTimeout(h.t);this.held=null}});this.next();
  }
  next(){if(!this.held||!this.line.length)return;const h=this.held;this.held=null;clearTimeout(h.t);this.last=Date.now();const o=this.line.shift();if(this.answer(h.r,o,o.do==='end'?410:200))this.given=o;else this.line.unshift(o)}
  // Tells it one thing, and gives its answer. t: how many seconds it has
  ask(what,o={},t=30){if(this.gone)return Promise.reject(Error(this.gone));const n=++this.n;return new Promise((yes,no)=>{const x={yes,no,t:setTimeout(()=>{this.wants.delete(n);no(Error(`the Stick gave no answer to ${what} in ${t+20} seconds`))},(t+20)*1000)};this.wants.set(n,x);this.line.push({do:what,n,t,...o});this.next()})}
  over(why){if(this.gone)return;this.gone=why;for(const w of this.wants.values()){clearTimeout(w.t);w.no(Error(why))}this.wants.clear()}
  // Lets it go: the app goes back to waiting
  async end(){if(this.gone||!this.id)return;this.line=[{do:'end'}];this.next();for(let i=0;i<50&&this.line.length;i++)await wait(100);this.over('the test has ended')}
}
export function front(stick,port=8530,{pages=8540,service=8541}={}){
  const s=http.createServer((q,r)=>{
    const u=q.url||'/';if(u.startsWith('/stick/'))return stick.hear(q,r,u.slice(7).split('?')[0]).catch(()=>{try{r.destroy()}catch{}});
    const page=u.startsWith('/quizzes'),to=page?pages:service,h={...clean(q.headers),host:'localhost:'+to,...(page?{'accept-encoding':'identity'}:{'cf-connecting-ip':HOME})};
    const p=http.request({host:'127.0.0.1',port:to,path:u,method:q.method,headers:h},a=>{
      if(!page||!/html/.test(a.headers['content-type']||'')||a.statusCode!==200){r.writeHead(a.statusCode,a.headers);return a.pipe(r)}
      // A page finds its service at this same address, says that it is griffquiz.com as the real one does, and is silent
      const l=[];a.on('data',b=>l.push(b)).on('end',()=>{let t=Buffer.concat(l).toString('utf8').replace(/window\.QUIZ_API='http:\/\/localhost:\d+'/,"window.QUIZ_API=location.origin;window.QUIZ_HOME='https://griffquiz.com/'");if(!stick.sound)t=t.replace(/<head>|<meta charset[^>]*>/i,m=>m+`<script>${QUIET}</script>`);t=t.replace(/<head>|<meta charset[^>]*>/i,m=>m+`<script>${TAG}</script>`);const b=Buffer.from(t),k={...a.headers,'content-length':b.length,'cache-control':'no-store'};for(const x of ['last-modified','transfer-encoding','connection','etag'])delete k[x];r.writeHead(200,k);r.end(b)});
    });p.on('error',()=>{if(!r.headersSent)r.writeHead(502);r.end()});q.pipe(p);r.on('close',()=>p.destroy());
  });
  s.on('upgrade',(q,c,head)=>{
    const o=net.connect(service,'127.0.0.1',()=>{o.write(`GET ${q.url} HTTP/1.1\r\n`+Object.entries({...clean(q.headers),host:'localhost:'+service,'cf-connecting-ip':HOME,connection:'Upgrade',upgrade:'websocket'}).map(([k,v])=>`${k}: ${v}`).join('\r\n')+'\r\n\r\n');if(head?.length)o.write(head);o.pipe(c);c.pipe(o)});for(const [a,b] of [[o,c],[c,o]]){a.on('error',()=>b.destroy());a.on('close',()=>b.destroy())}
  });
  s.requestTimeout=0;s.headersTimeout=65000;s.keepAliveTimeout=65000;return new Promise(r=>s.listen(port,'127.0.0.1',()=>r(s)));
}
// An address on the internet for that port, for as long as this runs. It is given once Cloudflare has said that the line to it is there. file: where everything cloudflared says is kept, without the numbers of computers
export function tunnel(port,log,file){return new Promise((yes,no)=>{
  const p=spawn(process.env.CLOUDFLARED||'cloudflared',['tunnel','--no-autoupdate','--protocol','http2','--url',`http://127.0.0.1:${port}`],{stdio:['ignore','ignore','pipe']}),hide=t=>t.replace(/\b\d+\.\d+\.\d+\.\d+\b/g,'…').replace(/\b(?:[0-9a-f]{1,4}:){3,}[0-9a-f:]*/gi,'…');let t='',at='',done=false;
  const late=setTimeout(()=>{if(!done){p.kill();no(Error((at?'the line to the address never came: ':'no address came: ')+hide(t).split('\n').slice(-4).join(' ').slice(-500)))}},90000);
  p.on('error',e=>{clearTimeout(late);no(e)});p.on('exit',c=>{clearTimeout(late);if(!done)no(Error(`cloudflared stopped (${c}): `+hide(t).slice(-500)))});
  p.stderr.on('data',b=>{t=(t+b).slice(-20000);if(file)fs.appendFileSync(file,hide(String(b)));if(!at){at=[...t.matchAll(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/g)].map(m=>m[0]).find(a=>!/\/\/api\./.test(a))||'';if(at)log?.('the address: '+at)}if(at&&!done&&/Registered tunnel connection/.test(t)){done=true;clearTimeout(late);log?.('the line to it is there');yes({at,close:()=>p.kill()})}});
})}
// Where a name leads, asked of two that answer for everybody. The computer's own answer is not used: it would remember for minutes that a new name isn't known yet
const leads=async n=>{for(const u of ['https://1.1.1.1/dns-query','https://8.8.8.8/resolve']){const o=await fetch(`${u}?name=${n}&type=A`,{headers:{accept:'application/dns-json'},signal:AbortSignal.timeout(6000)}).then(r=>r.json()).catch(()=>null),a=o?.Answer?.find(x=>x.type===1)?.data;if(a)return a}return''};
const seen=(ip,n)=>new Promise(r=>{const q=https.get({host:ip,servername:n,path:'/stick/up',headers:{host:n},timeout:8000},a=>{let t='';a.on('data',b=>t+=b).on('end',()=>r([a.statusCode,t]))});q.on('timeout',()=>q.destroy()).on('error',e=>r([0,e.message]))});
// Whether the address leads here. The first look is a few seconds after the line is there
export async function reaches(at,stick,ms=120000,first=5000){const n=new URL(at).hostname;stick.mark=randomBytes(8).toString('hex');await wait(first);let why='';for(const end=Date.now()+ms;Date.now()<end;await wait(4000)){const ip=await leads(n);if(!ip){why='its name isn’t known yet';continue}const [s,t]=await seen(ip,n);if(t.includes(stick.mark))return'';why=`it answers ${s} ${t.slice(0,80)}`}return why}
// Writes on the branch that a Stick looks at where it is wanted: one commit that holds nothing. TOKEN and GITHUB_REPOSITORY have to be set
export function call(at){
  const d=fs.mkdtempSync(path.join(os.tmpdir(),'call-')),git=(...a)=>execFileSync('git',['-c','user.name=griffquiz','-c','user.email=griffquiz@users.noreply.github.com',...a],{cwd:d,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();git('init','-q');
  const tree=execFileSync('git',['mktree'],{cwd:d,input:'',encoding:'utf8'}).trim(),c=git('commit-tree',tree,'-m',`stick ${at} ${Math.floor(Date.now()/1000)}`);
  try{git('push','-q','-f',`https://x-access-token:${process.env.TOKEN}@github.com/${process.env.GITHUB_REPOSITORY}.git`,`${c}:refs/heads/griffquiz-stick`)}catch{throw Error('the branch couldn’t be written')}finally{fs.rmSync(d,{recursive:true,force:true})}
}
