(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='098dbd54aa'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('098dbd54aa'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The guides: the list of contents, a link beside each heading, and the search box
{
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),main=$('text'),nav=$('contents');
const heads=[...main.querySelectorAll('h3[id],h4[id]')],words=e=>{const c=e.cloneNode(true);c.querySelectorAll('.hl').forEach(x=>x.remove());return c.textContent.trim()};
// ---- Contents, from the headings of each part
nav.innerHTML=[...main.querySelectorAll('.part')].map(p=>{
  const l=[];for(const h of p.querySelectorAll('h3[id],h4[id]'))if(h.tagName==='H3'||!l.length)l.push([h,[]]);else l[l.length-1][1].push(h);
  const a=h=>`<a href="#${h.id}">${esc(words(h))}</a>`;
  return`${p.dataset.part?`<h2><a href="#${p.id}">${esc(p.dataset.part)}</a></h2>`:''}<ol>${l.map(([h,s])=>`<li>${a(h)}${s.length?`<ol>${s.map(x=>`<li>${a(x)}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol>`;
}).join('');
for(const h of heads){const a=document.createElement('a');a.className='hl';a.href='#'+h.id;a.textContent='#';a.setAttribute('aria-label',`Link to “${words(h)}”`);h.append(a)}
const menu=on=>{document.body.classList.toggle('menu',on);$('toc').setAttribute('aria-expanded',on);$('toc').textContent=on?'Close':'Contents'};
$('toc').onclick=()=>menu(!document.body.classList.contains('menu'));
nav.onclick=e=>{if(e.target.closest('a'))menu(false)};
// Marks the heading being read
let now='';
function where(){
  let at=heads[0];for(const h of heads)if(h.getBoundingClientRect().top<150)at=h;else break;if(!at||at.id===now)return;now=at.id;
  nav.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'));nav.querySelectorAll('.on').forEach(l=>l.classList.remove('on'));
  const a=nav.querySelector(`a[href="#${now}"]`);if(!a)return;a.setAttribute('aria-current','true');for(let l=a.closest('li');l;l=l.parentElement.closest('li'))l.classList.add('on');
  const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect();if(!document.body.classList.contains('menu')&&(r.top<n.top||r.bottom>n.bottom))nav.scrollTop+=r.top-n.top-n.height/3;
}
let due=0;addEventListener('scroll',()=>{if(!due)due=requestAnimationFrame(()=>{due=0;where()})},{passive:true});where();

// ---- Search: every paragraph, line and row, each under its nearest heading
const plain=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'");
const items=[];{
  let h=null,h3='';for(const e of main.querySelectorAll('h2[id],section[id],h3[id],h4[id],p,li,tr,figcaption,pre')){
    if(/^H[234]$/.test(e.tagName)){h=e;if(e.tagName==='H3')h3=words(e);items.push({e,h,t:words(e),head:1,up:e.tagName==='H4'?h3:''});continue}
    if(!h||e.tagName==='SECTION'||e.querySelector('li,p')||e.closest('thead'))continue;items.push({e,h,t:e.tagName==='TR'?[...e.children].map(c=>c.textContent.trim()).filter(Boolean).join('. '):e.textContent.trim().replace(/\s+/g,' '),up:h.tagName==='H4'?h3:''});
  }
  for(const i of items)i.p=plain(i.t);
}
const box=document.createElement('div');box.className='res';box.hidden=true;box.id='found';$('find').after(box);$('q').setAttribute('aria-controls','found');
const live=document.createElement('p');live.setAttribute('role','status');live.className='skip';document.body.append(live);
let list=[],at=-1;
function search(){
  const q=plain($('q').value.trim()),w=q.split(/\s+/).filter(Boolean);if(!w.length){box.hidden=true;list=[];return}
  const start=(t,x)=>new RegExp(`(^|[^a-z0-9])${x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}`).test(t);
  const score=i=>{const under=i.head?'':plain(words(i.h));if(!w.every(x=>i.p.includes(x)||under.includes(x))||!w.some(x=>i.p.includes(x)))return 0;return(i.p.includes(q)?6:0)+w.reduce((n,x)=>n+(start(i.p,x)?3:1),0)+(i.head?8:0)+(i.e.tagName==='TR'&&w.every(x=>plain(i.e.children[0].textContent).includes(x))?6:0)};
  list=items.map(i=>[score(i),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,12).map(x=>x[1]);at=-1;
  const bit=t=>{const p=plain(t),i=Math.max(0,Math.min(...w.map(x=>p.indexOf(x)).filter(n=>n>=0))-50),s=t.slice(i,i+150);let h=esc((i?'…':'')+s+(i+150<t.length?'…':''));return h};
  box.innerHTML=list.length?list.map((i,n)=>`<a href="#${i.h.id||''}" data-n="${n}"><b>${esc(i.head?i.t:words(i.h))}</b><small>${i.head?esc(i.up||i.e.closest('.part')?.dataset.part||''):bit(i.t)}</small></a>`).join(''):'<p>Nothing on this page has that. Try one word, such as “camera”.</p>';
  box.hidden=false;live.textContent=list.length?`${list.length} found`:'Nothing found';
}
function to(i){
  box.hidden=true;menu(false);if(i.h.id)history.pushState(null,'','#'+i.h.id);const e=i.e;for(let d=e.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
  const r=e.getBoundingClientRect(),off=innerWidth<=900?140:96;scrollTo({top:scrollY+r.top-off,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  e.classList.remove('lit');void e.offsetWidth;e.classList.add('lit');e.tabIndex=-1;e.focus({preventScroll:true});setTimeout(()=>e.classList.remove('lit'),2600);
}
const mark=()=>box.querySelectorAll('a').forEach((a,n)=>{a.classList.toggle('at',n===at);if(n===at)a.scrollIntoView({block:'nearest'})});
$('q').oninput=search;$('q').onfocus=()=>{if($('q').value.trim())search()};
$('q').onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!list.length)return;e.preventDefault();at=(at+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;mark()}else if(e.key==='Escape'){box.hidden=true;$('q').value=''}};
$('find').onsubmit=e=>{e.preventDefault();if(list.length)to(list[Math.max(0,at)])};
box.onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();to(list[a.dataset.n])};
addEventListener('click',e=>{if(!e.target.closest('.res,#find'))box.hidden=true});
addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();$('q').focus()}if(e.key==='Escape')menu(false)});
}
