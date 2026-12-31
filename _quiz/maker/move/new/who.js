(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Who is here, in one slim row on a player's page: everybody without a picture of their own just now, televisions too, with this person first
// p, what the players' page lends: {$, esc, me(), person(), teams(), call() the state of the call or null, pictures() whether pictures are showing, frame(), joined(), colour(name), alone()}
window.quizWho=p=>{
  const {$,esc}=p;let folk=[],e=null,was='',on=false,far=Object.create(null),next=null;
  // How far along each is, from 0 to 1, by the scores that were last up on this page. It counts once they have gone
  const reach=f=>{const l=f?.k==='board'&&Array.isArray(f.rows)?f.rows:null;if(!l){if(next){far=next;next=null}return}const top=Math.max(0,...l.map(r=>+r.s||0));next=Object.create(null);for(const r of l)if(r?.n)next[String(r.n).trim().toLowerCase()]=top?Math.max(0,+r.s||0)/top:0},along=x=>far[x.n.trim().toLowerCase()]??far[(x.t||'').trim().toLowerCase()]??0;
  const same=(a,b)=>!!a&&!!b&&a.trim().toLowerCase()===b.trim().toLowerCase(),teamOf=id=>p.teams().find(t=>t.id===id)?.n||'';
  // Everyone the service names, one for each person and one for each team where nobody has given a name, and with them whoever is only on the call
  function list(){
    const s=p.call(),me=p.me(),own=p.person(),on_=(s?.people||[]).filter(x=>!x.tv),used=new Set(),l=folk.map(x=>{
      const t=teamOf(x.team),n=x.n||t,c=on_.find(c=>!used.has(c.id)&&(same(c.n,n)||same(c.n,t)||x.n&&t&&same(c.n,`${x.n}, ${t}`)));if(c)used.add(c.id);
      return n&&{n,t:x.n&&t&&!same(x.n,t)&&!p.alone()?t:'',c,me:c?c.id===s.id:!!me&&x.team===me.id&&(!x.n||p.alone()||same(x.n,own))||!x.team&&same(x.n,own)};
    }).filter(Boolean);
    for(const c of on_)if(!used.has(c.id)&&!c.away)l.push({n:c.n,t:'',c,me:c.id===s.id});
    // Only one of them is this device
    let mine=false;for(const x of l){if(x.me&&mine)x.me=false;mine||=x.me}
    return l.filter(x=>!(p.pictures()&&x.c?.cam)).sort((a,b)=>b.me-a.me||a.n.localeCompare(b.n));
  }
  const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.500a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/></svg>';
  function draw(){
    const f=p.frame();reach(f);const l=p.joined()&&f&&!['hold','intro','win','hal'].includes(f.k)?list():[],all=folk.length+(p.call()?.people||[]).length>1;on=all&&l.length>0;
    if(!e){e=document.createElement('div');e.id='herenow';e.innerHTML='<ul></ul>';e.setAttribute('role','group');e.setAttribute('aria-label','Who is here');document.body.prepend(e)}
    const h=on?l.map(x=>`<li class="${x.me?'me':''}" ${x.c?`data-id="${esc(x.c.id)}"`:''}><b aria-hidden="true" style="${p.colour(x.n)};--far_:${along(x).toFixed(2)}">${esc(x.n.replace(/^the /i,'').slice(0,1).toUpperCase())}</b><span>${esc(x.n)}${x.me?' <small>(you)</small>':x.t?` <small>${esc(x.t)}</small>`:''}</span>${x.c?.mic?`<i>${MIC}<span class="sr">, microphone on</span></i>`:''}</li>`).join('')+'<li class="rest" hidden></li>':'';
    if(h!==was){was=h;e.firstChild.innerHTML=h}e.hidden=!on;document.body.classList.toggle('whos',on);if(on)fit();
  }
  // As many as there is room for, and how many more
  function fit(){
    const u=e.firstChild,l=[...u.children],rest=l.pop();if(!rest)return;for(const x of l)x.hidden=false;rest.hidden=true;let n=0;
    while(u.scrollWidth>u.clientWidth+1&&n<l.length-1){n++;l[l.length-n].hidden=true;rest.hidden=false;rest.textContent=`and ${n} more`}
  }
  addEventListener('resize',()=>{if(on)fit()});
  setInterval(()=>{if(!on)return;const s=p.call()?.speaking;for(const x of e.querySelectorAll('li[data-id]'))x.classList.toggle('talks',!!s?.has(x.dataset.id))},300);
  return{draw,hear(m){if(Array.isArray(m.people)&&!m.here){folk=m.people.filter(x=>x&&typeof x==='object');setTimeout(draw)}else if(m.teams)setTimeout(draw)},of:id=>[...(e?.querySelectorAll('li[data-id]')||[])].find(x=>x.dataset.id===id&&!x.hidden)};
};
