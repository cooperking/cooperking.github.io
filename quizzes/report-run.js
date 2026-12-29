(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='1d060b465c'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('1d060b465c'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// On the controls: what players have reported in this quiz, for whoever runs it. A number on More says how many are new. The list has what it was, whose it is and what was said about it, never who said so, and beside each what can be done. Players see nothing of any of this
// c, what the controls lend: {$, code, role, tell(o), esc, fill(id,html), pic(of) what a report is about as {html, off} or null, off(of) takes it off the players' screens, cam(id) hides and mutes a camera and gives a promise, off_(id) whether it is hidden and muted, team(name) whether that team's name can be changed here, and with true opens the page for it, teams: whether it is played in teams, where a phone can't be told from the others of its team, K the keeper of the door, back() to where whoever opened the list from the players' page came from}
// The service sends {reports:[{id, k, of, n, t, why, say, at, who}]}, all of them each time. k: 'chat', 'cam', 'pic' or 'name', of: which one. who: what takes whoever made it out of the quiz, a device or 't:' and a team, and nothing when that isn't sure
window.quizReports=c=>{
  const {$,esc}=c,SEEN='quiz-reports-'+c.code,WHY={rude:'It’s rude, or not for children.',unkind:'It’s unkind to somebody.',private:'It gives away something private.'},A={chat:'A message',cam:'A camera',pic:'A picture',name:'A name'},OF={chat:'message',cam:'camera',pic:'picture',name:'name'};
  // rows: what the page has, by a report's id: {x, did: whether it has been taken down here, or 'busy' and 'no' while that is asked and when it didn't get through, shown: whether its picture is uncovered}. The newest is first when the page is opened, and what comes while it is open goes last, so nothing moves under a finger
  // One that somebody else has dealt with goes, and one that was dealt with here stays until the page is closed. moved: when something last went or the page came up. For PRESS after that no press counts, as it was meant for what stood there before
  let moved=0;const PRESS=700;
  let list=[],rows=new Map(),seen=new Set(),ticking;try{seen=new Set(JSON.parse(localStorage.getItem(SEEN)||'[]'))}catch{}
  const isOpen=()=>!$('reported').hidden,fresh=()=>list.filter(x=>!seen.has(x.id)).length,whose=(n,w)=>`${n}${/s$/i.test(n)?'’':'’s'} ${w}`;
  const ago=at=>{const m=Math.max(0,Math.round((c.now()-at)/60000));return m<1?'just now':m<60?`${m} ${m===1?'minute':'minutes'} ago`:`${Math.round(m/60)} ${Math.round(m/60)===1?'hour':'hours'} ago`};
  // The number on More, and the way in, first in its list
  function mark(){
    const n=fresh(),b=$('rnew'),r=$('reps');b.hidden=!n;b.textContent=n||'';if(n)b.parentNode.setAttribute('aria-label',`More, ${n} reported`);else b.parentNode.removeAttribute('aria-label');
    r.hidden=!list.length&&!rows.size;r.textContent=n?`Reported: ${n} new`:'Reported';r.classList.toggle('new',n>0);
  }
  // Looked at: what is there when the page is opened, and of what comes later only what has been in sight. The rest is new once the page is closed
  const inSight=id=>{const e=[...$('rp-list').querySelectorAll('li')].find(e=>e.dataset.id===id)?.getBoundingClientRect();return!!e&&(e.top<innerHeight-140||e.bottom<=innerHeight)};
  const look=all=>{const l=list.filter(x=>!seen.has(x.id)&&(all||inSight(x.id)));if(!l.length)return;for(const x of l)seen.add(x.id);seen=new Set([...seen].slice(-300));try{localStorage.setItem(SEEN,JSON.stringify([...seen]))}catch{}};
  // Out of the quiz by the service's word for them. Without it, a camera by its place on the call, and otherwise the page that says who is in
  const out=x=>x.who||(x.k==='cam'?'c:'+x.of:'');
  function row([id,{x,did,shown}]){
    const n=esc(x.n||''),p=x.k==='pic'?c.pic(x.of):null,down=x.k==='cam'?c.off_(x.of):did===true||!!p?.off,team=c.teams&&String(x.who||'').startsWith('t:'),b=(k,w,cls='')=>`<button data-rp="${k}" data-id="${esc(id)}" class="${cls}">${w}</button>`;
    const what=x.k==='name'?`The name “${esc(x.t||x.n)}”`:n?whose(n,OF[x.k]):A[x.k],hide={chat:'Take down',pic:'Take off the screen',cam:'Hide and mute',name:'Change the name'}[x.k],can=x.k==='pic'?!!p:x.k==='name'?c.team(x.n):true;
    return`<li data-id="${esc(id)}"><h2>${what}</h2><small>${ago(x.at)}</small>${x.k==='chat'?`<blockquote>${esc(x.t)}</blockquote>`:''}${x.k==='pic'?p?shown?`<div class="rp-pic">${p.html}</div>`:b('show','Show the picture'):'<p>It isn’t in the quiz any more.</p>':''}${WHY[x.why]?`<p>${WHY[x.why]}</p>`:''}${x.say?`<p>With it came: “${esc(x.say)}”</p>`:''}${did==='no'&&!down?'<p class="rp-no">That didn’t get through. Try again.</p>':''}`
      +`<div class="acts">${down?`<b>${{chat:'Taken down',pic:'Off the screen',cam:'Hidden and muted'}[x.k]}</b>`:did==='busy'?'<b>One moment…</b>':can?b('hide',hide):''}${c.K.out(out(x))?'<b>Removed</b>':out(x)?b('out',`Remove ${team?`the whole team ${n}`:n||'them'}`):b('who','Who’s in')}${b('done','Done','solid')}</div></li>`;
  }
  function page(){
    if(!isOpen())return mark();
    for(const x of list)rows.set(x.id,Object.assign(rows.get(x.id)||{did:false,shown:false},{x}));for(const [id,r] of rows)if(!r.did&&!list.some(x=>x.id===id)){rows.delete(id);moved=Date.now()}
    // Whoever goes by keys stays where they were, or in the same report when that button has gone
    const at=document.activeElement?.closest?.('#rp-list [data-rp]')?.dataset;c.fill('rp-list',rows.size?`<ul>${[...rows].map(row).join('')}</ul>`:'<p>Nothing to look at.</p>');look();mark();
    if(at&&!$('rp-list').contains(document.activeElement)){const l=[...$('rp-list').querySelectorAll('[data-rp]')].filter(b=>b.dataset.id===at.id);(l.find(b=>b.dataset.rp===at.rp)||l[0]||$('rp-back')).focus({preventScroll:true})}
  }
  function open(){moved=Date.now();rows=new Map([...list].reverse().map(x=>[x.id,{x,did:false,shown:false}]));$('reported').hidden=false;$('reported').scrollTop=0;look(true);page();$('rp-back').focus();clearInterval(ticking);ticking=setInterval(page,30000)}
  // What was uncovered is covered again
  function close(){$('reported').hidden=true;clearInterval(ticking);rows=new Map();c.fill('rp-list','');mark();$('more').firstElementChild.focus()}
  $('reps').onclick=()=>{$('more').open=false;open()};$('rp-back').onclick=()=>{close();c.back?.()};
  $('reported').addEventListener('scroll',()=>{look();mark()},{passive:true});
  $('rp-list').onclick=e=>{
    const b=e.target.closest('[data-rp]'),r=b&&rows.get(b.dataset.id);if(!r||Date.now()-moved<PRESS)return;const {x}=r,k=b.dataset.rp;
    if(k==='show')r.shown=true;
    if(k==='hide'){if(x.k==='name'){close();return c.team(x.n,true)}if(x.k==='cam'){r.did='busy';// Who is hidden comes in a message of its own, about when the answer does
      c.cam(x.of).then(()=>setTimeout(()=>{r.did=true;page()},1500),()=>{r.did='no';page()})}else{r.did=true;if(x.k==='chat')c.tell({unsay:x.of});else c.off(x.of)}}
    if(k==='out')return c.K.remove(out(x),x.n||'',()=>c.K.open());
    if(k==='who'){close();return c.K.open()}
    if(k==='done'){moved=Date.now();rows.delete(x.id);list=list.filter(y=>y.id!==x.id);c.tell({reports:{done:x.id}});page();return $('rp-list').querySelector('button')?.focus()??$('rp-back').focus()}
    page();
  };
  return{
    // True when the message was only about this
    hear(m){
      if(m.host&&!m.reports)list=[];if(!Array.isArray(m.reports)){if(m.host)page();return false}
      const had=new Set(list.map(x=>x.id)),l=m.reports.filter(x=>x&&x.id&&A[x.k]);if(!m.host&&!isOpen()&&l.some(x=>!had.has(x.id)&&!seen.has(x.id)))$('heard').textContent='Something was reported. It’s under More';list=l;page();return!m.host;
    },
    page,open,close,get isOpen(){return isOpen()}
  };
};
