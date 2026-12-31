(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// How large the letters are. The pages are measured in px, which doesn't follow the letters a device or a browser is set to, so a page is made larger here by as much: the browser's own letters against the usual 16 px, or an iPhone's or iPad's against its usual 17, and then this device's choice, 'quiz-size' in localStorage: '', or a number such as 1.25.
// <html> has --z, how much larger, and data-z when it is any larger at all. A page whose <body> has data-grow is made larger as well: on a phone or a tablet as if its screen were that much smaller, so that the page is laid out for the room there is, and elsewhere by zoom, which is in --grow. quizSize.now() gives it, and quizSize.next() goes to the next choice
{
const R=document.documentElement,B=document.body,V=document.querySelector('meta[name=viewport]'),plain=V?.content||'',CHOICES=['','1.25','1.5'],NARROW=300;
const mine=()=>{try{const v=localStorage.getItem('quiz-size')||'';return+v>1?v:''}catch{return''}};
function own(){
  let z=parseFloat(getComputedStyle(R).fontSize)/16||1;
  if(window.CSS?.supports?.('font','-apple-system-body')){const e=document.createElement('i');e.style.cssText='font:-apple-system-body;position:absolute;visibility:hidden';B.append(e);z=Math.max(z,matchMedia('(pointer:coarse)').matches?parseFloat(getComputedStyle(e).fontSize)/17||1:1);e.remove()}
  return Math.max(1,z);
}
let z=1;
function set(){
  if(B.classList.contains('tv'))return;z=Math.round(Math.min(2,own()*(+mine()||1))*100)/100;R.style.setProperty('--z',z);if(z>1)R.dataset.z=z;else delete R.dataset.z;if(!('grow'in B.dataset))return;
  // A page is never laid out narrower than the narrowest phone
  const small=matchMedia('(pointer:coarse)').matches&&!!V,room=n=>Math.max(1,Math.min(z,n/NARROW)),wide=Math.min(screen.width||innerWidth,small?screen.width||innerWidth:innerWidth),k=room(wide);
  R.style.removeProperty('--grow');if(V)V.content=small&&k>1?`initial-scale=${k.toFixed(3)},viewport-fit=cover`:plain;
  // Where a page can't be laid out for a smaller screen, it is zoomed
  const zoom=()=>{const k=room(innerWidth);if(k>1&&!(small&&innerWidth<(screen.width||innerWidth)*.97))R.style.setProperty('--grow',k.toFixed(3));else R.style.removeProperty('--grow')};
  if(small)setTimeout(zoom,60);else zoom();
}
set();addEventListener('resize',()=>{if(z>1&&!matchMedia('(pointer:coarse)').matches)set()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Math.round(Math.min(2,own()*(+mine()||1))*100)/100!==z)set()});
window.quizSize={now:()=>z,mine,next(){const n=CHOICES[(CHOICES.indexOf(mine())+1)%CHOICES.length];try{n?localStorage.setItem('quiz-size',n):localStorage.removeItem('quiz-size')}catch{}set();return n}};
}
