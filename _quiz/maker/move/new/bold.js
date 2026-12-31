(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='876420fbd7'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('876420fbd7'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The bold look's letters stretch: the words of a choice fill the width of its band, as wide or as narrow as the lettering goes, and a question with a word that is wider than its place has narrower letters, so that no word is cut. Also when the band or the words change
{
const WIDE=140,fit=()=>{
  for(const e of document.querySelectorAll('#root :is(.q,.title) h2')){
    const key=e.clientWidth+'|'+e.textContent+'|'+getComputedStyle(e).fontSize;if(!e.clientWidth||e.dataset.fit===key)continue;e.dataset.fit=key;
    const w=e.offsetWidth,c=e.style;c.fontStretch='';c.overflowWrap='normal';c.width='min-content';for(let s=Math.min(90,parseFloat(getComputedStyle(e).fontStretch)-6);s>=54&&e.offsetWidth>w;s-=6)c.fontStretch=s+'%';c.overflowWrap=c.width='';
  }
  for(const e of document.querySelectorAll('#root .q.pick:not(.pic) .opts span')){
    const box=e.clientWidth,NARROW=e.closest('.wide')?84:62;if(!box)continue;const key=box+'|'+e.textContent+'|'+getComputedStyle(e).fontSize;if(e.dataset.fit===key)continue;e.dataset.fit=key;
    const r=document.createRange(),wide=s=>{e.style.fontStretch=s+'%';r.selectNodeContents(e);return r.getBoundingClientRect().width};
    e.style.whiteSpace='nowrap';const a=wide(NARROW),b=wide(WIDE);
    if(a>box){e.style.whiteSpace='';e.style.fontStretch=NARROW+'%'}else e.style.fontStretch=Math.floor(Math.min(WIDE,NARROW+(WIDE-NARROW)*(box-a)/Math.max(1,b-a)))+'%';
  }
};
let due=0;const soon=()=>{cancelAnimationFrame(due);due=requestAnimationFrame(fit)},root=document.getElementById('root');
if(root){new MutationObserver(soon).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});addEventListener('resize',soon);addEventListener('fitted',soon);document.fonts?.addEventListener?.('loadingdone',()=>{for(const e of root.querySelectorAll('[data-fit]'))delete e.dataset.fit;soon()});soon()}
}
