// Prepares a copy for serve.sh: its own password, the stand-in for video, and a drawn camera for a device that has none
import fs from 'node:fs';import path from 'node:path';import {webcrypto as c} from 'node:crypto';
const D=process.argv[2],hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),salt='00112233445566778899aabbccddeeff';
const k=await c.subtle.importKey('raw',new TextEncoder().encode('try-it-out'),'PBKDF2',false,['deriveBits']),hash=hex(await c.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),h=>parseInt(h,16)),iterations:100000},k,256));
const w=path.join(D,'maker/worker/worker.js'),s=fs.readFileSync(w,'utf8'),t=s.replace(/const FIRST = \{[^}]*\};/,`const FIRST = { salt: '${salt}', hash: '${hash}' };`);if(t===s)throw Error('no password to change in worker.js');
// The same password turns the games with friends on
const own=hex(await c.subtle.digest('SHA-256',new TextEncoder().encode('owner:try-it-out')));fs.writeFileSync(w,t.replace(/const OWNER = '[^']*'/,`const OWNER = '${own}'`));
fs.writeFileSync(path.join(D,'maker/worker/.dev.vars'),'REALTIME_APP_ID=x\nREALTIME_APP_SECRET=x\nREALTIME_BASE=http://localhost:8792\n');
const pretend=fs.readFileSync(new URL('./camera.js',import.meta.url),'utf8'),dir=path.join(D,'out/quizzes');
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.html'))){const p=path.join(dir,f),h=fs.readFileSync(p,'utf8');fs.writeFileSync(p,h.replace(/<head>|<meta charset[^>]*>/i,m=>m+`<script>${pretend}</script>`))}
