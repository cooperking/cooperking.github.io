(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='aa14995988'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('aa14995988'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// How whoever plays on this device did, on the results page: who they beat, who beat them, and each of their answers with its question.
// The answers come from this device: quiz-team-CODE, quiz-answers-CODE, quiz-words-CODE and quiz-told-CODE, kept by play.js. Nobody else's are here
{
const {esc}=QZ,get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},same=(a,b)=>!!a&&!!b&&String(a).trim().toLowerCase()===String(b).trim().toLowerCase(),some=l=>QZ.typed.some(l),num=n=>Math.round(n*100)/100,points=n=>`${num(n)} ${num(n)===1?'point':'points'}`;
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500"/></svg>';
// Who came below and above, in a sentence or two
function beat(e,me){
  if(e.never||e.rows.length<2)return'';const i=e.rows.indexOf(me),won=r=>/^Won /.test(r.x||''),under=e.rows.filter((r,k)=>r!==me&&(r.s<me.s||r.s===me.s&&k>i&&won(me))),over=e.rows.filter((r,k)=>r!==me&&(r.s>me.s||r.s===me.s&&k<i&&won(r))),level=e.rows.filter(r=>r!==me&&!under.includes(r)&&!over.includes(r)),name=l=>esc(some(l.map(r=>r.n)));
  const by=(l,n)=>l.length===1&&n>0?` by ${points(n)}`:'';
  return[!over.length&&!level.length?`You beat everyone: ${name(under)}.`:under.length?`You beat ${name(under)}${by(under,me.s-under[0].s)}.`:'',level.length?`You were level with ${name(level)}.`:'',over.length?`${name(over)} beat you${by(over,over[0].s-me.s)}.`:''].filter(Boolean).join(' ');
}
// What a team said, in words. A drawing, a photo or anything else that isn't words is only named
function words(v){v=String(v||'').replace(/^▸/,'').trim();if(/^D1\./.test(v))return'A drawing';if(/^p:/.test(v))return'A photo';if(v[0]==='['||v[0]==='{')try{const l=JSON.parse(v),f=x=>Array.isArray(x)?x.map(f).filter(Boolean).join(': '):String(x??'');return(Array.isArray(l)?l:Object.values(l)).map(f).filter(Boolean).join(', ')}catch{}return v.replace(/^\d\|/,'')}
QZ.yours=(e,o={})=>{
  const t=get('quiz-team-'+e.code),me=t?.n&&e.rows.find(r=>same(r.n,t.n));if(!me)return'';const my=get('quiz-answers-'+e.code)||{},told=get('quiz-told-'+e.code)||{},said=get('quiz-words-'+e.code)||{},put=(id,q)=>{const v=my[id]?.[q],w=said[id+'/'+q];return w&&w[0]===v?w[1]:v},H=o.tag||'h2',line=beat(e,me);
  const l=e.any?[]:Object.entries(told).map(([id,r])=>({n:r.n,q:Object.entries(r.q||{}).filter(([,x])=>x[1]).sort((a,b)=>a[0]-b[0]).map(([q,x])=>({q:+q,t:x[0],a:x[1],yes:x[2]>=1,half:x[2]>0&&x[2]<1,wrote:!!x[4],v:words(x[3]||put(id,q)||put('v-'+id,q))}))})).filter(r=>r.q.length);if(!line&&!l.length)return'';
  return`<section class="e-card y-ours"><${H}>How you did</${H}>${line?`<p class="o-beat">${line}</p>`:''}${l.map(r=>`<h3>${esc(r.n)}</h3><ol>${r.q.map(x=>`<li value="${x.q+1}"><p class="q-t">${esc(x.t||`Question ${x.q+1}`)}</p><p class="o-said ${x.yes&&!x.wrote?'yes':''}">${x.wrote?'<span>You wrote this one</span>':x.v?`${x.yes?TICK:''}<span>You said <b>${esc(x.v)}</b>${x.half?', which was half right':''}</span>`:'<span>You left this one</span>'}${x.yes&&x.v&&QZ.typed.plain(x.v)===QZ.typed.plain(x.a)?'':`<span>Answer: <b>${esc(x.a)}</b></span>`}</p></li>`).join('')}</ol>`).join('')}</section>`;
};
}
