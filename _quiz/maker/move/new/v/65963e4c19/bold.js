(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='65963e4c19'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('65963e4c19'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The bold look has one font in one width. The choices of a question have letters of one size, as large as the longest of them has room for on its line. A question with a word that is wider than its place has smaller letters, so that no word is cut. Also when the choices or the words change
{
const px=e=>parseFloat(getComputedStyle(e).fontSize),fit=()=>{
  for(const e of document.querySelectorAll('#root :is(.q,.title) h2,#join h1,#hold h1,.b-edit #main h1')){
    if(!e.clientWidth)continue;const c=e.style,had=c.fontSize;c.fontSize='';const size=px(e),key=e.clientWidth+'|'+e.textContent+'|'+size;if(e.dataset.fit===key){c.fontSize=had;continue}e.dataset.fit=key;
    const w=Math.min(e.offsetWidth,document.documentElement.clientWidth-32);c.overflowWrap='normal';c.width='min-content';const m=e.offsetWidth;c.overflowWrap=c.width='';if(m>w)c.fontSize=Math.floor(size*w/m*.99*10)/10+'px';
  }
  for(const l of document.querySelectorAll('#root .q.pick:not(.pic) .opts')){
    const spans=[...l.querySelectorAll('span')].filter(e=>e.clientWidth);if(!spans.length)continue;const key=spans.map(e=>e.clientWidth+e.textContent).join('|')+innerHeight+l.className;if(l.dataset.fit===key)continue;
    for(const e of spans){e.style.fontSize='';e.style.whiteSpace='nowrap'}const size=px(spans[0]),r=document.createRange();
    const k=Math.min(1.25,...spans.map(e=>{r.selectNodeContents(e);return e.clientWidth/Math.max(1,r.getBoundingClientRect().width)}));
    for(const e of spans){if(k<.74)e.style.whiteSpace='';else e.style.fontSize=Math.floor(size*k*.99*10)/10+'px'}l.dataset.fit=spans.map(e=>e.clientWidth+e.textContent).join('|')+innerHeight+l.className;
  }
};
// The way on in the controls: one line, as large as it can be
const way=document.getElementById('next'),one=()=>{const st=way.style;st.fontSize='';const c=getComputedStyle(way),size=px(way),box=way.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);if(box<20)return;
  const r=document.createRange();r.selectNodeContents(way);st.whiteSpace='nowrap';const k=box/Math.max(1,r.getBoundingClientRect().width);if(k<.62)st.whiteSpace='';else if(k<1)st.fontSize=Math.floor(size*k*.99*10)/10+'px'};
if(way&&document.body.classList.contains('b-run')){let d=0;const go=()=>{cancelAnimationFrame(d);d=requestAnimationFrame(one)};new MutationObserver(go).observe(way,{childList:true,characterData:true,subtree:true});addEventListener('resize',go);document.fonts?.addEventListener?.('loadingdone',go);go()}
let due=0;const soon=()=>{cancelAnimationFrame(due);due=requestAnimationFrame(fit)},root=document.getElementById('root')||document.querySelector('.b-edit #main');
if(root){new MutationObserver(soon).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});const j=document.getElementById('join');if(j)new MutationObserver(soon).observe(j,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});addEventListener('resize',soon);addEventListener('fitted',soon);document.fonts?.addEventListener?.('loadingdone',()=>{for(const e of document.querySelectorAll('[data-fit]'))delete e.dataset.fit;soon()});soon()}
}
