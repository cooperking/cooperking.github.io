(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The players' page: a name that is typed is as large as it has room for, and the page that waits for the quiz has a piece of the sheet for everybody who is in
{
const $=i=>document.getElementById(i),tv=()=>document.body.classList.contains('tv');
// ---- The name
const box=$('tname'),fit=()=>{if(tv()||!box.offsetWidth)return;const s=box.value.trim(),c=getComputedStyle(box),w=box.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-4,most=Math.max(46,Math.min(120,innerWidth*.15));box.style.setProperty('--typed',(s?Math.max(20,Math.min(most,w/QZ.pieces.wide(s))):most).toFixed(1)+'px')};
box.addEventListener('input',fit);addEventListener('resize',fit);new MutationObserver(fit).observe($('join'),{attributes:true,attributeFilter:['class','hidden']});
for(const k of['in','in2'])QZ.tick.on($(k)),$(k).addEventListener('click',()=>QZ.tick());
// ---- Who is in
const ORDER=['mint','rose','azure','sun','coral','violet','white','ink'],HOMES=n=>Array.from({length:n},(_,i)=>{const a=i*2.399963+.6,r=n<2?0:.16+.34*Math.sqrt((i+.5)/n);return[.5+r*Math.cos(a)*1.02,.5+r*Math.sin(a)*1.02]});
let host=null,S=null,was='',order=[];
function names(){
  const m=$('root').querySelector('.u-wait .meet'),l=m&&!tv()?[...m.querySelectorAll('li')].map(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').trim()).filter(Boolean):[],on=l.length>0&&l.length<13&&l.every(QZ.pieces.can);
  document.body.classList.toggle('named_',on);if(!on){if(host)host.hidden=true;was='';return}
  if(!host){host=document.createElement('div');host.id='names_';host.setAttribute('aria-hidden','true');document.body.append(host)}
  const y=Math.round(m.getBoundingClientRect().top+18),foot=Math.min(innerHeight,...['strip','line','auto'].map($).filter(e=>e?.offsetHeight).map(e=>e.getBoundingClientRect().top)),h=foot-y;if(h<110){host.hidden=true;document.body.classList.remove('named_');was='';return}
  const r=$('root').getBoundingClientRect(),full=r.width>innerWidth-40;host.hidden=false;const key=[y,h,r.left,r.width,...l].join('|');if(key===was)return;was=key;host.style.top=y+'px';host.style.height=h+'px';host.style.left=(full?0:r.left)+'px';host.style.width=(full?innerWidth:r.width)+'px';if(!S)S=QZ.pieces(host);S.size();
  order=[...order.filter(n=>l.includes(n)),...l.filter(n=>!order.includes(n))];const H=HOMES(order.length);S.M={shut:true};S.scene(order.map((n,i)=>({key:'n'+n,c:ORDER[i%ORDER.length],t:n,home:H[i],el:null})),4.5);
}
let due=0;const soon=()=>{cancelAnimationFrame(due);due=requestAnimationFrame(names)};
new MutationObserver(soon).observe($('root'),{childList:true,subtree:true,characterData:true});new MutationObserver(soon).observe($('strip'),{childList:true,subtree:true,attributes:true});new MutationObserver(soon).observe($('line'),{attributes:true});addEventListener('resize',soon);soon();fit();
}
