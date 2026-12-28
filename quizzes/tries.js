(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='a600e5b2b3'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('a600e5b2b3'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Sixteen words sorted four at a time in a live quiz: a team's page offers four, and the service says whether they belong together. Everyone in the team sees the same goes.
// QZ.tries.ctx(round, question, d) gives the controls what they need, and hear() takes in what the service says. send is set by the players' page
{
const all=new Map(),of=(r,q)=>{const k=r+'/'+q;if(!all.has(k))all.set(k,{memo:{slips:0,n:{},no:[]},asks:new Map(),draws:new Set()});return all.get(k)},key=l=>[...l].sort().join('|');
function ctx(r,q,d){
  if(!d?.tries||!QZ.tries.send)return{};const x=of(r,q);
  return{tries:d.tries,memo:x.memo,
    guess:l=>new Promise((yes,no)=>{const k=key(l);x.asks.set(k,yes);setTimeout(()=>{if(x.asks.delete(k))no(new Error('late'))},8000);if(QZ.tries.send({try:{r,q,g:l}})===false){x.asks.delete(k);no(new Error('off'))}}),
    // Asks how far the team has got, and is told again whenever it changes
    listen:f=>{x.draws.add(f);QZ.tries.send({try:{r,q}})}};
}
function hear({r,q,s,g,ok,near}){
  const x=of(r,q);Object.assign(x.memo,{slips:s.n,no:s.no,n:Object.fromEntries(s.g.map((l,i)=>[key(l),s.m[i]]))});
  const yes=g&&x.asks.get(g);x.asks.delete(g);yes?.({right:!!ok,near:!!near,all:s.g,names:s.m,slips:s.n,n:s.m[s.g.findIndex(l=>key(l)===g)]||''});for(const f of x.draws)if(f(s.g)===false)x.draws.delete(f);
}
QZ.tries={ctx,hear,send:null};
}
