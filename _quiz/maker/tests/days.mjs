// Days that have begun stay as they were when a new version is published: node maker/tests/days.mjs [LIVE, the maker/ of the published version]
// With LIVE it compares this version, as it is now, with that one. Without, or after that, it publishes three times on a made-up calendar, with questions added, corrected and withdrawn each time, and compares what people with the old pages and the new have
import './place.mjs';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync,spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {open,carry,differ,lastDay} from '../carry.mjs';
process.on('unhandledRejection',e=>{console.error(e);process.exit(1)});
const here=path.dirname(path.dirname(fileURLToPath(import.meta.url))),DAY=864e5,iso=t=>new Date(t).toISOString().slice(0,10),from=(d,n)=>Array.from({length:n},(_,i)=>iso(Date.parse(d)+i*DAY));let n=0,bad=0;const ok=(v,t)=>{n++;if(!v)bad++;if(!v||!/^ /.test(t))console.log(v?'ok ':'NO ',t.trim())};
const run=(...a)=>spawnSync(process.execPath,[path.join(here,'carry.mjs'),...a],{encoding:'utf8'});
// The Sunday up to which days are kept: of the week that has begun somewhere, or will have in a few hours
for(const [at,to] of [['2026-12-26T12:00Z','2026-12-27'],['2026-12-27T03:00Z','2026-12-27'],['2026-12-27T05:00Z','2027-01-03'],['2026-12-28T00:00Z','2027-01-03'],['2027-01-02T23:00Z','2027-01-03']])ok(lastDay(Date.parse(at))===to,` published at ${at}, days are kept up to ${to}: ${lastDay(Date.parse(at))}`);
if(process.argv[2]){const r=run(process.argv[2],'--check');ok(r.status===0,'against the published version: '+(r.stdout+r.stderr).trim())}

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'days-')),make=(name,src)=>{const d=path.join(tmp,name,'site');fs.mkdirSync(d,{recursive:true});for(const f of fs.readdirSync(src))if(/\.(js|json)$/.test(f)&&!/^(cut|library-all)/.test(f))fs.copyFileSync(path.join(src,f),path.join(d,f));return path.join(tmp,name)};
const pack=(d,p,f)=>{const file=path.join(d,'site',`library-${p}.json`),o=JSON.parse(fs.readFileSync(file,'utf8'));o.q=f(o.q);fs.writeFileSync(file,JSON.stringify(o))};
// The calendar begins on the Monday after the days that are kept already
let live=make('one',path.join(here,'site'));const all=[],kept=JSON.parse(fs.readFileSync(path.join(here,'site','days.json'),'utf8')).to,on=(n,t='')=>iso(Date.parse(kept)+n*DAY)+t;
for(const [i,at] of [on(3,'T09:00Z'),on(10,'T18:00Z'),on(14,'T06:00Z')].entries()){
  const next=make('v'+i,path.join(live,'site')),A=await open(live),to=lastDay(Date.parse(at)),week=from(iso(Date.parse(to)-6*DAY),7),asked=[...new Set(week.flatMap(d=>[...A.today(d),...A.small(d,1)]))].map(x=>A.BY.get(x)),plain=asked.filter(e=>!e.q.y&&e.q.a&&!e.q.f);
  // One question of this week is withdrawn, one is corrected, and there are forty new ones
  const [gone,fixed]=[plain[1],plain.find(e=>e.pack!==plain[1].pack&&!e.q.o)],text=fixed.q.t.replace(/\?$/,', do you think?'),id=q=>[...A.BY.values()].find(e=>JSON.stringify(e.q)===JSON.stringify(q))?.id;
  pack(next,gone.pack,l=>l.filter(q=>id(q)!==gone.id));pack(next,fixed.pack,l=>l.map(q=>id(q)===fixed.id?{...q,t:text,was:fixed.id}:q));pack(next,'mixed',l=>[...l,...Array.from({length:40},(_,k)=>({lv:1+k%3,t:`What is number ${k} of the ${i+1}th batch?`,a:`Thing ${i}${k}`}))]);
  const early=run(live,next,'--check','--at',at);ok(early.status===1&&/NOT CARRIED OVER/.test(early.stderr),` ${at}: without the script it is stopped`);
  const r=run(live,next,'--at',at);ok(r.status===0&&r.stdout.includes(`"was":${gone.id}`)&&!r.stdout.includes(`"was":${fixed.id}`),`published at ${at}: every day up to ${to} is as it was, and the withdrawn question is named. ${r.stderr}`);
  const B=await open(next);ok(week.every(d=>A.today(d).join()===B.today(d).join()&&A.matchOf(A.today(d))===B.matchOf(B.today(d))),`two people in one family have the same ten all week, ${week[0]} to ${week[6]}, one with the old pages and one with the new`);
  ok(B.BY.get(gone.id)?.q.t===gone.q.t&&!B.ALL.some(e=>e.id===gone.id),' the withdrawn one can still be read, and isn’t asked again');ok(B.BY.get(fixed.id)?.q.t===text,' the corrected one is corrected in days gone by as well');ok(differ(A,B,to).length===0,' nothing else differs');
  const after=from(iso(Date.parse(to)+DAY),40);ok(after.some(d=>B.today(d).some(x=>/ batch\?$/.test(B.BY.get(x).q.t))),' the new ones come from the Monday');ok(!after.some(d=>B.today(d).includes(gone.id)),' and the withdrawn one doesn’t');ok(!after.slice(0,14).some(d=>B.today(d).some(x=>from(iso(Date.parse(d)-14*DAY),14).some(p=>B.today(p).includes(x)))),' nothing comes back within a fortnight of the change');
  // A day from before is the same after any number of versions
  for(const [d,l] of all)ok(B.today(d).join()===l,` ${d} is still what it was when it was played`);for(const d of week)all.push([d,B.today(d).join()]);live=next;
}
// What a stale file, or the wrong folder, comes to
{const next=make('late',path.join(live,'site')),r=run(live,next,'--check','--at',on(24,'T09:00Z'));ok(r.status===1&&r.stderr.includes('ends on '+on(21)),'a file from the week before is refused: '+r.stderr.split('\n').filter(Boolean).pop());fs.writeFileSync(path.join(next,'site','days.json'),fs.readFileSync(path.join(next,'site','days.json'),'utf8').replace(/"ten":\["(.{4})(.{4})/,'"ten":["$2$1'));const q=run(live,next,'--check','--at',on(14,'T06:00Z'));ok(q.status===1&&/another order/.test(q.stderr),'and so is one day in another order');ok(run('/nowhere').status===1&&run(here).status===1,' and no version, or this one, to compare with')}
fs.rmSync(tmp,{recursive:true,force:true});console.log(`${n} checks, ${bad} failed`);process.exit(bad?1:0);
