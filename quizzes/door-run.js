(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='bd1ea1d9ab'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('bd1ea1d9ab'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// On the controls: locking the quiz, letting people in, and removing someone. The service keeps to it; this shows how things are and passes on what is pressed
// c, what the controls lend: {$, code, role, boss, phones, TM, trial, S(), may(), called(role), tell(o), fill(id,html), draw(), oops(words,undo), players(), names(), NAMES, chats()}. chats: whether the quiz has typed messages. may: this page may change it now. names: opens the page of team names, NAMES: what it is called
window.quizKeeper=c=>{
  const {esc}=QZ,cap=t=>t[0].toUpperCase()+t.slice(1),{$}=c,LOCK=on=>`<svg class="k-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="${on?'M8 10.500V8a4 4 0 0 1 8 0v2.500':'M8 10.500V7a4 4 0 0 1 7.700-1.500'}"/></svg>`;
  // outs: who has been taken out from here, by what was asked, and under which id the service has them
  let outs=new Map(),asked_='',st=null,list=null,then=null,offer=0,waiting,went='',rows=new Map(),clearing,seats=[],known=new Map(),called_={};
  const able=()=>!!st&&!c.trial,tell=o=>c.tell({door:o}),some=l=>l.length>1?`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`:l[0]||'',ONCE='quiz-lock-offer-'+c.code;
  const teamName=id=>c.S().teams.find(t=>t.id===id)?.n.trim()||'',nameOf=x=>x.n||(x.tv?'A television':x.team&&c.phones?teamName(x.team):'')||'A screen with no name';
  // How many are in, to say beside the switch
  const count=()=>{const l=c.phones?c.S().teams.filter(t=>t.n.trim()):[],n=c.players();return l.length?`${l.length} ${l.length===1?c.TM:c.TM+'s'}`:`${n} ${n===1?'screen':'screens'}`};
  const near=x=>x.near?`<small>On the same internet connection as ${esc(x.near.startsWith('q-')?x.near.slice(2)===c.role?'you':c.called(x.near.slice(2)):x.near)}</small>`:x.out?'<small>You ended their visit earlier</small>':'';
  // rows: everyone who has asked, in the order they did. One that has been answered keeps its line and says so until all of them have been
  // Those who joined a quiz with cameras after its first question play already, and are asked about because of the camera and the messages ('s:' and their device). A screen without a name only asks to be on the call. A yes takes back a no, here and in the list of who is in
  const late=x=>x.id.startsWith('s:'),unnamed=x=>late(x)&&['A television','Somebody without a name'].includes(x.n),what=(a='the',o='and')=>c.chats()?`${a} camera ${o} messages`:`${a} camera`;
  const LATE=x=>unnamed(x)?{ask:'would like to join the call.',in:'can join the call.',no:'has been told no.',yes:`Let ${x.n} join the call`}:{ask:`joined late. Let them use ${what()}?`,in:`can use ${what()} now.`,no:`plays on without ${what('a','or')}.`,yes:`Let ${x.n} use ${what()}`};
  const gap=x=>`<button class="solid gone" disabled>${late(x)?'Let them':'Let in'}</button><button class="gone" disabled>No</button>`;
  // several: more than one of them, and nobody else asking. The question is over their names then, once
  const several=()=>st.asks.length>1&&st.asks.every(x=>late(x)&&!unnamed(x));
  const asks=()=>[...rows.values()].map(({x,said})=>{
    const n=`<b>${esc(x.n)}</b>`,w=late(x)?LATE(x):x.to?{ask:`would like to join <b>${esc(x.to)}</b>.`,in:'can join.',no:'has been told no.',yes:`Let ${x.n} join ${x.to}`}:{ask:`would like to come ${x.out?'back':'in'}.`,in:'can come in.',no:'has been told no.',yes:`Let ${x.n} in`};
    if(said==='gone'||said==='in')return`<li class="gone"><p>${n} ${said==='in'?w.in:'has gone.'}</p>${gap(x)}</li>`;
    return`<li><p>${n} ${said?w.no:several()?'':w.ask}${x.to?said?'':'<small>They’d see that team’s answers. Somebody there can say yes too.</small>':near(x)}</p><button data-let="${esc(x.id)}" class="solid" aria-label="${esc(w.yes)}">${late(x)||x.to?'Let them':'Let in'}</button><button data-no="${esc(x.id)}" ${said?'class="gone" disabled':''} aria-label="Say no to ${esc(x.n)}">No</button></li>`}).join('');
  // Over several of them
  const many=l=>{const n=`${l.length||'No'} ${l.length===1?'person':'people'}`;return!l.length?`${n} waiting`:several()?`${n} joined late. Let them use ${what()}?`:l.every(x=>late(x)&&!unnamed(x))?`${n} joined late`:l.some(x=>x.to||late(x))?`${n} asking`:`${n} would like to come in`};
  // Somebody new takes the place of those who have all been answered. swapped: when that was, as a press that was meant for what stood there a moment ago counts for nothing
  let swapped=0;const PRESS=700;
  function gather(){
    if(rows.size&&[...rows.values()].every(r=>r.said)&&st.asks.some(x=>!rows.has(x.id))){rows.clear();swapped=Date.now()}
    for(const x of st.asks)if(!rows.get(x.id)||rows.get(x.id).said)rows.set(x.id,{x,said:''});else rows.get(x.id).x=x;
    for(const r of rows.values())if(!r.said&&!st.asks.some(x=>x.id===r.x.id))r.said='gone';
    clearTimeout(clearing);if(rows.size&&!st.asks.length)clearing=setTimeout(()=>{rows.clear();if(st){line();page();c.draw(true)}},5000);
  }

  // ---- The line above the buttons: people asking to come in, or the offer to lock the quiz once it has started
  const offers=()=>offer>0&&able()&&c.may()&&!st.on&&!rows.size;
  function line(){
    const b=$('knock');if(!b)return;if(!able()||!c.may()){c.fill('knock','');b.hidden=true;document.body.classList.remove('offers');return}
    const h=rows.size?`${rows.size>1?`<h2>${many(st.asks)}</h2>`:''}<ul>${asks()}</ul>`:offer&&!st.on?`<p>${LOCK(false)}<span>${esc(count())} in. Is that everyone?<i> Lock the quiz and nobody new can come in unless you let them.</i></span></p><div><button data-door="lock" class="solid">Lock the quiz</button><button data-door="leave">Leave it open</button></div>`:'';
    b.classList.toggle('asks',rows.size>0);document.body.classList.toggle('offers',offers());c.fill('knock',h);if(b.hidden&&h||st.asks.some(x=>!went.split(',').includes(x.id)))c.settle(b);b.hidden=!h;
    const s=st.asks.map(x=>x.id).join();if(s!==went){const new_=st.asks.filter(x=>!went.split(',').includes(x.id));went=s;if(new_.length){$('heard').textContent=`${some(new_.map(x=>x.n))} ${new_.every(x=>late(x)&&!unnamed(x))?'joined late':new_.some(late)?'asking':'would like to come in'}`;QZ.fx?.('pop')}}
  }
  // ---- The switch, beside who is in
  function section(){
    if(!able()||!c.may()||(!c.phones&&!st.on&&c.players()<2))return'';
    return `<section class="k-door ${st.on?'on':''}">${st.on?`<p>${LOCK(true)}<b>The quiz is locked</b></p>`:''}<button data-door="${st.on?'unlock':'lock'}">${st.on?'Unlock':`${LOCK(false)}Lock the quiz`}</button><button data-door="who">Who’s in</button></section>`;
  }

  // ---- Everyone who is in, by team
  const ask=f=>{then=f||null;tell({who:1});if(f)setTimeout(()=>{if(then===f){then=null;f(list||[])}},2500)};
  function open(){seats=[];list=null;known.clear();$('inside').hidden=false;page();ask();$('i-back').focus()}
  const close=()=>{$('inside').hidden=true};
  function page(){
    if($('inside').hidden||!st)return;const now_=list||[],may=c.may(),groups=new Map();
    // Everyone keeps the place they were first listed in, and somebody who has gone says so there
    for(const x of [...now_].sort((a,b)=>!teamName(a.team)-!teamName(b.team))){const k=x.team&&teamName(x.team)?x.team:'',s=seats.find(s=>s.id===x.id);if(s){if(s.k!==k&&known.get(x.id)?.team!==x.team)s.k=k}else seats.push({id:x.id,k});known.set(x.id,x)}
    const l=seats.map(s=>now_.find(x=>x.id===s.id)||{...known.get(s.id),left:true});seats.forEach((s,i)=>(groups.get(s.k)||groups.set(s.k,[]).get(s.k)).push(l[i]));
    const row=(x,_,l)=>`<li><span><b>${esc(x.n||l.length<2?nameOf(x):x.tv?'A television':'A phone or laptop')}</b>${x.tv&&x.n?'<small>A television</small>':''}${x.left?'<small>Not here any more</small>':x.away?'<small>Away just now</small>':''}${x.as?'<small>Quizmaster</small>':''}${x.new&&!x.left?`<small>${x.tv&&!x.n?'Not on the call':cap(what('no','or'))}</small>`:''}</span>${x.new&&x.dev&&!x.left&&may?`<button data-let="s:${esc(x.dev)}" aria-label="${esc(LATE({id:'s:',n:x.n||nameOf(x)}).yes)}">Let them</button>`:''}${x.as||!may?'':`<button data-out="${esc(x.id)}" ${x.left?'class="gone" disabled':''} aria-label="Remove ${esc(nameOf(x))}">Remove</button>`}</li>`;
    const team=([id,l])=>{if(teamName(id))called_[id]=teamName(id);const n=id?called_[id]||'':c.phones?'Watching':'';return `<section>${l.length===1&&id&&!l[0].n&&!l[0].tv?'':n?`<header><h2>${esc(n)}</h2>${id&&l.length>1&&may&&l.some(x=>!x.as)?`<button data-out="t:${esc(id)}" ${l.some(x=>!x.as&&!x.left)?'':'class="gone" disabled'} aria-label="Remove ${esc(n)}">Remove the ${c.TM}</button>`:''}</header>`:''}<ul>${l.map(row).join('')}</ul></section>`};
    const h=`<div class="k-top ${st.on?'on':''}"><p>${LOCK(st.on)}<span>${st.on?'<b>The quiz is locked.</b> Everyone here stays in, and gets back in if their connection drops. Anyone new has to ask you.':'<b>The quiz is open.</b> Anyone with the code can come in. Lock it once everyone’s here.'}</span></p>${may?`<button data-door="${st.on?'unlock':'lock'}" class="solid">${st.on?'Unlock':'Lock the quiz'}</button>`:''}</div>`
      +(list===null?'<p>Looking for who’s here…</p>':l.length?`<div class="k-in">${[...groups].map(team).join('')}</div>`:'<p>Nobody is in yet.</p>')
      +(st.out.length?`<section class="k-gone"><h2>Removed</h2><ul>${st.out.map(x=>`<li><span><b>${esc(x.n||nameOf(x))}</b>${x.k>1?`<small>${x.k} screens</small>`:''}</span>${may?`<button data-back="${esc(x.id)}" aria-label="Let ${esc(x.n||'them')} back">Let them back</button>`:''}</li>`).join('')}</ul></section>`:'')
      +(c.boss&&c.phones?`<div class="acts"><button data-door="names">${c.NAMES}</button></div>`:'')+(rows.size&&may?`<section class="k-asks"><h2>${several()?many(st.asks):st.asks.length&&st.asks.every(late)?'Joined late':'Asking to come in'}</h2><ul>${asks()}</ul></section>`:'');
    c.fill('i-body',h);
  }

  // ---- Removing someone. who: a device's id, 't:' and a team, or 'c:' and a place on the call. other: what to do instead when nobody is in that team
  function remove(who,n,other){
    ask(l=>{
      const hit=x=>x.id===who||who==='t:'+x.team||who==='c:'+x.call,go=l.filter(x=>hit(x)&&!x.as),stay=l.filter(x=>hit(x)&&x.as);
      if(!go.length){if(stay.length)return c.oops(`${nameOf(stay[0])} is a quizmaster, so can’t be removed here.`);return other?other():c.oops('They’ve already gone.')}
      const teams=[...new Set(go.map(x=>x.team).filter(t=>t&&teamName(t)))],id=teams.length===1&&c.phones?teams[0]:'',left=id&&l.some(x=>x.team===id&&!go.includes(x)),whole=who.startsWith('t:'),name=n||(whole?teamName(who.slice(2)):nameOf(go[0])),many=go.length>1,d=$('dlg'),own=id&&teamName(id)===name;
      d.innerHTML=`<h2>Remove ${esc(name)}?</h2><p>${many?'Their screens say':'Their screen says'} you’ve ended their visit. They can’t see, hear or say anything more, and their messages go.</p>${stay.length?`<p>${esc(nameOf(stay[0]))} is a quizmaster, so stays.</p>`:''}${id&&!left?`<label class="k-tick"><input type="checkbox" id="k-keep" checked><span>Keep ${own?'their':`${esc(teamName(id))}’s`} points and answers</span></label>`:id&&!whole?`<p>${esc(teamName(id))} ${/s$/i.test(teamName(id))?'carry':'carries'} on without them.</p>`:''}${st.on?'':'<label class="k-tick"><input type="checkbox" id="k-lock" checked><span>Lock the quiz too, so they can’t come in again as somebody new</span></label>'}<div class="acts"><button id="yes" class="del">Remove</button><button id="no">Cancel</button></div>`;
      $('no').onclick=()=>d.close();$('yes').onclick=()=>{const keep=$('k-keep')?$('k-keep').checked:true,lock=$('k-lock')?.checked;d.close();offer=0;asked_=who;tell({out:[who],keep,...(lock?{lock:true}:{})})};if(!d.open)d.showModal();$('no').focus();
    });
  }

  // ---- What is pressed
  function press(e){
    const b=e.target.closest?.('button');if(!b)return false;const d=b.dataset;
    if(d.door==='lock'||d.door==='unlock'){tell({lock:d.door==='lock'});if(offer){offer=0;line();c.tips()}return true}
    if(d.door==='leave'){offer=0;line();c.tips();return true}if(d.door==='who'){open();return true}if(d.door==='names'){close();c.names();return true}
    if((d.let||d.no)&&Date.now()-swapped<PRESS)return true;if(d.let||d.no){const r=rows.get(d.let||d.no);if(r)r.said=d.let?'in':'no';tell(d.let?{let:d.let}:{no:d.no});line();page();return true}if(d.back){tell({back:d.back});return true}
    if(d.out){remove(d.out);return true}return false;
  }
  $('knock').onclick=press;$('i-body').onclick=press;$('who').addEventListener('click',e=>{if(e.target.closest('.k-door')&&press(e))e.stopImmediatePropagation()},true);$('i-back').onclick=()=>{close();c.draw()};
  const again=()=>{if($('inside').hidden)return;clearTimeout(waiting);waiting=setTimeout(()=>{if(!then)ask()},350)};
  return{
    // Whether somebody who was taken out from here still is
    out:who=>!!outs.get(who)&&!!st?.out.some(x=>x.id===outs.get(who)),
    section,remove,team:(id,other)=>remove('t:'+id,'',other),open,line,get on(){return able()&&!!st.on},get able(){return able()},get asking(){return able()&&c.may()&&!!st&&rows.size>0},get offering(){return offers()},get isOpen(){return!$('inside').hidden},
    // Offers the lock once, when the quiz starts, for a minute and a half or until the third screen after it
    started(){if(!able()||st.on||!c.may()||c.players()<(c.phones?1:2))return;try{if(sessionStorage.getItem(ONCE))return;sessionStorage.setItem(ONCE,'1')}catch{}offer=3;setTimeout(()=>{offer=0;line()},90000);line()},
    moved(){if(offer&&!--offer)line()},
    // True when the message was only about this
    hear(m){
      if(m.host&&!m.door)st=null;if(m.host)rows.clear();if(m.cleared)try{sessionStorage.removeItem(ONCE)}catch{}
      if(m.inside){list=m.inside;const f=then;then=null;page();f?.(list);return true}
      if(m.removed){const {id,n,stay}=m.removed;if(id&&asked_)outs.set(asked_,id);asked_='';if(id)c.oops(`Removed${n.length?` ${some(n)}`:''}.${stay?` ${stay[0]} is a quizmaster, so stays.`:''}`,()=>tell({back:id}));again();return true}
      if(m.door){const was=st;st={asks:[],out:[],...m.door};if(st.on)offer=0;gather();if(was&&!!was.on!==!!st.on)$('heard').textContent=st.on?'The quiz is locked':'The quiz is open';line();page();again();if(!m.host){c.draw(true);return true}}
      if(m.people||'players'in m)again();return false;
    }
  };
};
