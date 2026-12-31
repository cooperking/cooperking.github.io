(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='70304bbd79'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('70304bbd79'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Joining a team that somebody is in: the line on the page of whoever has asked, and the question on the screens of the people in that team
// p, what the players' page lends: {$, esc, send(o), me(), teams(), alone(), keys(), tell(words), changed(), other() for choosing something else}
window.quizAsking=p=>{
  const {$,esc}=p;let wait=null,wants=[],told=new Set(),put_=new Set(),e=null,since=0;
  // How long after the question has come up, or changed, its buttons begin to count: a finger that was on its way to what stood there a moment ago lets nobody in
  const PRESS=700;
  const nameOf=id=>p.teams().find(t=>t.id===id)?.n||'',their=t=>`${t}’${/s$/i.test(t)?'':'s'} team`;
  const who=x=>esc(x.n||nameOf(x.from)||(x.tv?'A television':'Somebody'));
  function line(x){
    // Somebody in another team, whose people aren't there to be asked
    if(x.to)return p.alone()?`<b>${esc(x.to)}</b> is coming back on another phone. Do you know that it’s them?`:`<b>${who(x)}</b> would like to come back into <b>${esc(their(x.to))}</b>, and nobody else from it is here. Do you know that it’s them?`;
    const from=x.n&&nameOf(x.from)&&nameOf(x.from)!==x.n?`, from ${esc(nameOf(x.from))}`:'',me=p.me()?.n||'your team';
    return p.alone()?`<b>${who(x)}</b> would like to play as ${esc(me)} too, on another device.`:`<b>${who(x)}</b>${from} would like to join your team. They’d see your answers and could change them.`;
  }
  function draw(){
    if(!e){e=document.createElement('div');e.id='wants';$('strip').before(e);e.onclick=press;e.onkeydown=x=>{if(x.repeat&&(x.key==='Enter'||x.key===' '))x.preventDefault()}}
    const h=wants.length&&p.me()?wants.slice(0,3).map(x=>`<div role="group" aria-label="Someone would like to join ${x.to?'a':'your'} team"><p>${line(x)}</p><span><button type="button" class="yes" data-yes="${esc(x.id)}">${x.to?'Yes, it’s them':'Yes'}</button><button type="button" data-no="${esc(x.id)}">${x.to?'I don’t know':'No'}</button></span></div>`).join('')
      :wait?`<div><p role="status">${wait.no?`<b>${esc(wait.n)}</b> said no.`:`<b>${esc(wait.n)}</b> has been asked. You’re in as soon as somebody there says yes.`}${p.me()?` You’re still ${p.alone()?'':'with '}${esc(p.me().n)}.`:''}</p><span>${wait.no&&!wait.over?'<button type="button" data-again>Ask again</button>':''}<button type="button" ${p.me()?'data-off':'data-other'}>${p.me()?wait.no?'Close':'Never mind':p.alone()?'Use another name':'Use another team or name'}</button></span></div>`:'';
    if(e.h!==h){const at=e.contains(document.activeElement)&&document.activeElement.dataset,on=at&&Object.entries(at).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');e.h=h;e.innerHTML=h;since=Date.now();if(at)((on&&e.querySelector(on))||e.querySelector('button'))?.focus();e.hidden=!h;document.body.classList.toggle('wanted',!!h);p.changed()}
  }
  function press(x){
    const b=x.target.closest('button'),d=b?.dataset;if(!b||Date.now()-since<PRESS)return;
    if(d.yes||d.no){const o=wants.find(w=>w.id===(d.yes||d.no));if(d.no&&o?.to)put_.add(o.id);else p.send({wants:d.yes?{yes:d.yes}:{no:d.no}});wants=wants.filter(w=>w.id!==(d.yes||d.no))}
    else if('again'in d){const w=wait;wait=null;p.send({join:{id:w.id,n:w.n}})}
    else{p.send({wants:{off:1}});wait=null;if('other'in d)p.other()}
    draw();
  }
  return{
    waiting:()=>wait&&!wait.no?wait:null,draw,drop(){wait=null;draw()},left(){wait=null;wants=[];draw()},
    // True when the message was only about this
    hear(m){
      if(m.vouched){p.say(`${p.alone()?`${m.vouched.team} is back, on another phone`:`${m.vouched.n||'Somebody'} is back in ${their(m.vouched.team)}`}. ${m.vouched.by} said that it’s them.`);return true}
      if('wants'in m){wants=(Array.isArray(m.wants)?m.wants:[]).filter(x=>!x.to||!put_.has(x.id));const l=wants.filter(x=>!told.has(x.id));for(const x of l){told.add(x.id);p.tell(`${x.n||nameOf(x.from)||'Somebody'} ${x.to&&p.alone()?'is coming back on another phone':`would like to join ${x.to?their(x.to):'your team'}`}`)}if(l.length)QZ.fx?.('pop');draw();return true}
      if('wait'in m){wait=m.wait&&m.wait.id?m.wait:null;if(wait)p.tell(wait.no?`${wait.n} said no`:`${wait.n} has been asked`);draw();return true}
      // Whoever is still waiting for a yes is named again after this, so one that was answered while the link was down goes
      if(m.team){wait=null;wants=[];draw()}return false;
    }
  };
};
