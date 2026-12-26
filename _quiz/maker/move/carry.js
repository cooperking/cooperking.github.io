// What a device remembers, from one address to the other. #give.KEY.N at the address that has it, which sends it to the other alone, closed so that only the tab that made KEY can open it. #take.N.OF.PIECE at the address that asked
(()=>{
const HERE='@HERE@',OTHER='@OTHER@',GIVES=@GIVES@,PIECE=30000,MOST=3e6,l=location;
@MINE@
const b64=b=>{let t='';b=new Uint8Array(b);for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')},un64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const EC={name:'ECDH',namedCurve:'P-256'},through=async(b,S)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
// The two halves of the keys and both addresses make the one that closes it
async function lock(priv,pub,said,use){const bits=await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',pub,EC,false,[])},priv,256),k=await crypto.subtle.importKey('raw',bits,'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:new TextEncoder().encode('quiz '+said)},k,{name:'AES-GCM',length:256},false,[use])}

// Too much to carry: the largest things go without, those that are only a record of games first
function fits(o){const all=Object.entries(o.l).map(([k,v])=>[k,v.length,/^quiz-(solo-(\w+~)?now-|told-)/.test(k)?0:1]).sort((a,b)=>a[2]-b[2]||b[1]-a[1]);let n=all.reduce((s,x)=>s+x[1],0);for(const [k,m] of all){if(n<MOST)break;delete o.l[k];n-=m}return o}
async function give(pub,n){
  let p=null;if(n>0)try{p=JSON.parse(sessionStorage.getItem('quiz-parcel'));if(p.pub!==pub)p=null}catch{}
  if(!p){
    n=0;const o=mine(),s=sum(o);if(!some(o))return l.replace(OTHER+'carry.html#take.0.0.none');
    let b=new TextEncoder().encode(JSON.stringify({...fits(o),sum:s})),f=0;if(window.CompressionStream)try{b=await through(b,new CompressionStream('deflate-raw'));f=1}catch{}
    const e=await crypto.subtle.generateKey(EC,false,['deriveBits']),mypub=await crypto.subtle.exportKey('raw',e.publicKey),iv=crypto.getRandomValues(new Uint8Array(12)),k=await lock(e.privateKey,un64(pub),HERE+' '+OTHER+' '+pub,'encrypt'),x=new Uint8Array(b.length+1);x[0]=f;x.set(b,1);
    const t=b64(mypub)+'.'+b64(iv)+'.'+b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,x));p={pub,l:[]};for(let i=0;i<t.length;i+=PIECE)p.l.push(t.slice(i,i+PIECE));
    if(p.l.length>1)sessionStorage.setItem('quiz-parcel',JSON.stringify(p));
  }
  if(!(n<p.l.length))return l.replace('./');
  if(n===p.l.length-1)sessionStorage.removeItem('quiz-parcel');
  l.replace(`${OTHER}carry.html#take.${n}.${p.l.length}.${p.l[n]}`);
}

// ---- Putting it with what is here. What is here already wins, and lists have both
const J=t=>{try{return JSON.parse(t)}catch{return undefined}},is=o=>!!o&&typeof o==='object'&&!Array.isArray(o),list=x=>Array.isArray(x)?x:[];
// b with everything of a that it lacks, all the way down
const both=(a,b)=>{if(!is(a)||!is(b))return b===undefined?a:b;const o={...a};for(const k of Object.keys(b))o[k]=k in a?both(a[k],b[k]):b[k];return o};
function join(now,old){
  const out={},has=k=>now[k]!==undefined,N=k=>J(now[k]),O=k=>J(old[k]),put=(k,v)=>{const t=typeof v==='string'?v:JSON.stringify(v);if(t!==now[k]&&(typeof v==='string'||t!==JSON.stringify(N(k))))out[k]=t},done=new Set(),keys=Object.keys(old);
  const fold=(k,f)=>{done.add(k);if(old[k]===undefined)return;if(!has(k))return put(k,old[k]);let v;try{v=f(N(k),O(k))}catch{}if(v!==undefined&&v!==null)put(k,v)};
  // The keys of quizzes, the quizzes played with others, and questions that have been had
  fold('quiz-maker-mine',(n,o)=>[...list(n),...list(o).filter(q=>q&&!list(n).some(x=>x.code===q.code&&x.key===q.key))]);
  fold('quiz-lately',(n,o)=>[...list(n).map(x=>both(list(o).find(y=>y.code===x.code)||{},x)),...list(o).filter(y=>!list(n).some(x=>x.code===y.code))].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,12));
  fold('quiz-solo-seen',(n,o)=>{const r={...o,...n};for(const k in o)if(n[k]<o[k])r[k]=o[k];return r});
  fold('quiz-coach',(n,o)=>both(o,n));fold('quiz-fine',(n,o)=>[...new Set([...list(n),...list(o)])]);
  // One quiz: the team, the device's place in it and its answers belong together. A team that is here stays, with the answers it lacks
  for(const c of new Set(keys.map(k=>/^quiz-(?:team|place|answers|half|told|open)-([A-Z]{5})/.exec(k)?.[1]).filter(Boolean))){
    const of=n=>`quiz-${n}-${c}`,n=N(of('team')),o=O(of('team')),names=['team','place','answers','half','told'].map(of),same=n&&o&&n.id===o.id;
    if(!n)for(const k of names){done.add(k);if(old[k]!==undefined&&(o||!has(k)))put(k,old[k])}
    else{names.forEach(k=>done.add(k));if(same)for(const k of [of('answers'),of('told')])if(old[k]!==undefined)put(k,has(k)?both(O(k),N(k)):old[k])}
  }
  // Playing alone, for each person on the device: whoever hasn't played here is taken over whole
  const P=k=>/^quiz-solo-(\w+~)?(.+)$/.exec(k),whos=new Set(keys.map(P).filter(Boolean).map(m=>m[1]||''));
  fold('quiz-solo-people',(n,o)=>[...list(n),...list(o).filter(p=>!list(n).some(x=>x.id===p.id))].slice(0,6));
  for(const w of whos){
    const at=k=>`quiz-solo-${w}${k}`,all=keys.filter(k=>{const m=P(k);return m&&(m[1]||'')===w&&!done.has(k)}),days=o=>Object.keys(o?.days||{}).length,steps=v=>v?.counted?1e3:Object.keys(v?.s?.done||{}).length,mine_=list(N(at('leagues'))),was=list(O(at('leagues')));
    const games=Object.keys(now).filter(k=>k.startsWith(at('now-'))),fresh=!days(N(at('me')))&&!mine_.length&&!games.some(k=>steps(N(k)));
    for(const k of all){
      done.add(k);const n=P(k)[2];if(!has(k)&&!['key','leagues'].includes(n)){put(k,old[k]);continue}
      if(n.startsWith('now-')){if(steps(O(k))>steps(N(k)))put(k,old[k])}
      else if(['key','leagues'].includes(n)){if(!mine_.length&&(was.length||fresh||!has(k)))put(k,old[k])}
      else if(fresh)put(k,n==='me'?both(O(k),N(k)):old[k]);
      else if(n==='me'){const a=O(k)||{},b=N(k)||{},o=both(a,b);for(const s of Object.keys(a.best||{}))o.best[s]=Math.max(+a.best[s]||0,+(b.best||{})[s]||0)||o.best[s];if(+a.games>+b.games)o.games=a.games;put(k,o)}
      else if(n==='rivals'){const a=O(k)||{},b=N(k)||{},o={...a,...b},g=r=>(r?.w||0)+(r?.l||0)+(r?.d||0);for(const x in a)if(b[x]&&g(a[x])>g(b[x]))o[x]=a[x];put(k,o)}
      else if(n==='results'){const a=O(k)||{},b=N(k)||{},o={...a,...b};for(const x in a)if(b[x]&&a[x].sent&&!b[x].sent)o[x]=a[x];put(k,o)}
      else if(['played','missed','calls','nudged','week-seen'].includes(n))put(k,both(O(k),N(k)));
    }
    // Leagues at both addresses, under two keys: the ones only the old address knew stay with the person they belonged to, who joins the others on this device
    if(mine_.length&&was.some(x=>!mine_.some(y=>y.id===x.id))&&now[at('key')]!==old[at('key')]){
      const people=list(J(out['quiz-solo-people']??now['quiz-solo-people'])),id=(old[at('key')]||'').replace(/[^a-z0-9]/g,'').slice(0,6).padEnd(6,'0');
      if(people.length<6&&!people.some(p=>p.id===id)){put('quiz-solo-people',[...people,{id,n:O(at('me'))?.name||'Me'}]);for(const k of keys){const m=P(k);if(m&&(m[1]||'')===w&&!['people','who','seen','opts','league-off'].includes(m[2]))put(`quiz-solo-${id}~${m[2]}`,old[k])}}
    }
  }
  // Everything else is taken where there is nothing yet
  for(const k of keys)if(!done.has(k)&&!has(k))put(k,old[k]);
  return out;
}
async function take(n,of,piece){
  const S=sessionStorage,a=J(S.getItem('quiz-ask'));if(!a||Date.now()-a.at>3e5)return l.replace('./');
  const on=()=>{S.removeItem('quiz-ask');l.replace(/^\/(?![\/\\])/.test(a.to)?a.to:'./')},mark=(n,s)=>{localStorage.setItem('quiz-moved',JSON.stringify({at:Date.now(),n,s}));localStorage.removeItem('quiz-asked')};
  try{
    if(of===0){if(piece!=='none')throw 0;mark(0);return on()}if(n!==a.l.length||of>200)throw 0;
    a.l.push(piece);if(a.l.length<of){S.setItem('quiz-ask',JSON.stringify(a));return l.replace(`${OTHER}carry.html#give.${a.p}.${a.l.length}`)}
    const [pub,iv,x]=a.l.join('').split('.').map(un64),k=await lock(await crypto.subtle.importKey('jwk',a.k,EC,false,['deriveBits']),pub,OTHER+' '+HERE+' '+a.p,'decrypt');
    let b=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv},k,x));b=b[0]?await through(b.subarray(1),new DecompressionStream('deflate-raw')):b.subarray(1);
    const o=JSON.parse(new TextDecoder().decode(b)),good=x=>Object.fromEntries(Object.entries(x||{}).filter(([k,v])=>/^quiz-/.test(k)&&!SKIP.test(k)&&k.length<200&&typeof v==='string')),was=mine().l,add=join(was,good(o.l));let c=0;
    for(const [k,v] of Object.entries(add).sort((a,b)=>a[1].length-b[1].length))try{localStorage.setItem(k,v);c++}catch{}
    for(const [k,v] of Object.entries(good(o.s)))if(S.getItem(k)===null)try{S.setItem(k,v)}catch{}
    if(c){localStorage.setItem('quiz-news','1');if(good(o.l)['quiz-devices'])localStorage.setItem('quiz-cams',Date.now())}mark(c,String(o.sum||''));on();
  }catch{S.setItem('quiz-stay',Date.now());on()}
}
window.quizJoin=join;if(!/^https?:/.test(l.protocol))return;
const [what,...x]=l.hash.slice(1).split('.');history.replaceState(null,'',l.pathname);let whole=false;try{whole=self===top}catch{}
if(!whole)return;
if(what==='give'&&GIVES&&/^[\w-]{80,100}$/.test(x[0]))give(x[0],+x[1]||0).catch(()=>l.replace(OTHER+'carry.html#take.0.0.no'));
else if(what==='take'&&!GIVES&&/^\d+$/.test(x[0])&&/^\d+$/.test(x[1]))take(+x[0],+x[1],x.slice(2).join('.'));
else l.replace('./');
})();
