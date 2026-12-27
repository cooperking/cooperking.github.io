// Gives a copy of worker.js the password and the owner's key of maker-secrets.json. node own.mjs worker.js
import fs from 'node:fs';import {webcrypto as c} from 'node:crypto';
const f=process.argv[2],S=JSON.parse(fs.readFileSync('/home/claude/maker-secrets.json','utf8')),e=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const k=await c.subtle.importKey('raw',e.encode(S.password),'PBKDF2',false,['deriveBits']),h=hex(await c.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(S.salt.match(/../g),x=>parseInt(x,16)),iterations:100000},k,256)),o=hex(await c.subtle.digest('SHA-256',e.encode('owner:'+S.owner)));
let s=fs.readFileSync(f,'utf8');const a=s.replace(/const FIRST = \{[^}]*\};/,`const FIRST = { salt: '${S.salt}', hash: '${h}' };`).replace(/const OWNER = '[0-9a-f]{64}'/,`const OWNER = '${o}'`);if(!a.includes(h)||!a.includes(o))throw Error('no password or key to change in '+f);fs.writeFileSync(f,a);
