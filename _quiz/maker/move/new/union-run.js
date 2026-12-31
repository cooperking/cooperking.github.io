(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// What brings people together, on the controls: who's coming, someone who would like a team or came late, a team that has gone quiet, what everyone knew between them, and the page that is kept
// c: what the controls lend: {z,CODE,KEY,API,boss,trial,phones,R,S(),answers(),times(),named(),tell,draw(),markOf,QS,given,at,total,cell,most,worth,decides,ranked() the teams in order,COLS,rows(),kindOf,seen,typed,sure,save(),ready(),out(t,rid,i)}
window.quizTogether=c=>{
  const {esc}=QZ,{z,R}=c,on=c.boss&&!c.trial;
  let guests=[],lone=[],vol=[],may={},asking=false,page=null,busy=false,note='',handed='',able=false,first=new Map(),asked=new Set(),late=new Set(),offered=new Set(),had='',soon=0,laid=new Map(),off=new Map(),order=[];
  const nameOf=id=>c.S().teams.find(t=>t.id===id)?.n.trim()||'',plain=v=>String(v||'').replace(/^▸+/,'').trim(),art=v=>/^D1\./.test(v),pic=v=>/^p:([a-z0-9]{20})$/.exec(v)?.[1];
  const counts=q=>{const k=c.kindOf(q);return!k.pointless&&!k.buzz&&!k.secret&&!k.live};
  // Every question whose answer has been given, in the order they were asked, without a tie-break
  const over=()=>R.flatMap((r,i)=>r.hid||r.spot==='tie'?[]:r.q.map((q,k)=>({r,i,q,k})).filter(x=>counts(x.q)&&(c.given(i)>=0&&c.S().p>c.given(i)||c.S().fin[r.id]?.[x.k])));

  // ---- What everyone knew between them. A question counts once one team, any team, has it right
  function between(){
    if(!z.between||!c.phones||R.some((r,i)=>r.hid&&c.given(i)>=0&&c.S().p>c.given(i)))return;
    const l=c.named(),qs=over().filter(({q})=>{const f=c.kindOf(q).phases,l=typeof f==='function'?f(q):f;return!(l?.length>1)});if(l.length<2||!qs.length)return;
    let n=0;const only=[];for(const x of qs){const w=l.filter(t=>c.markOf(t,x.r.id,x.k)===1);if(w.length)n++;if(w.length===1&&l.length>2)only.push({n:w[0].n.trim(),q:String(x.q.t||'').slice(0,140),t:w[0],i:x.i})}
    // The newest round's, and of those the one belonging to whoever is furthest behind
    const last=only.filter(o=>o.q&&o.i===Math.max(...only.map(o=>o.i))).sort((a,b)=>c.total(a.t)-c.total(b.t)),show=o=>({n:o.n,q:o.q});
    return{n,of:qs.length,only:last.slice(0,1).map(show),every:only.map(show)};
  }
  const frame=()=>{const b=between();return b?.n&&{n:b.n,of:b.of,only:b.only}};

  // ---- A team that has stopped answering, someone who came late, and someone who would like a team
  // Notices teams that have come after the answers of a round were given. A quiz that runs itself does what its maker chose beforehand (latecomers on the quiz), and otherwise the quizmaster is asked, once for each. Nothing of the page is used here
  // known: the teams here now have been before
  function latecomers(known){
    if(!on||!c.phones)return;const S=c.S(),done=over();
    for(const t of c.named())if(!first.has(t.id)){first.set(t.id,done.length);if(!known&&c.ready()&&able&&S.p>0&&!done.some(x=>c.answers()[t.id]?.[x.r.id])&&(c.COLS.some(x=>x.id!=='bonus'&&c.given(x.i)>=0&&S.p>c.given(x.i))))late.add(t.id)}
    if(S.auto?.on)for(const id of [...late])if(z.latecomers==='avg')average(id,true);else late.delete(id);
    // Whether somebody may come in, or have a camera and messages, comes first, and this once that line has gone
    else if(!c.asking?.())for(const id of late)if(!offered.has(id)&&z.scores!=='never'){offered.add(id);c.oops(`${nameOf(id)} joined after the start.`,()=>{average(id);off.set('a'+id,`${nameOf(id)} has the average so far.`)},'Give them the average so far',20000)}
  }
  function side(g){
    if(!on||!c.phones||g.t==='board')return'';const S=c.S(),l=c.named(),done=over(),out=[];
    latecomers();
    const put=(k,h)=>out.push([k,h]);for(const x of lone){const to=l.filter(t=>t.id!==x.team).sort((a,b)=>(lone.some(y=>y.team===b.id)-lone.some(y=>y.team===a.id))||c.total(a)-c.total(b));put('l'+x.id,`<p><b>${esc(x.n||nameOf(x.team))}</b> is alone and would like a team.</p><div class="acts">${to.slice(0,3).map(t=>`<button data-un="with" data-id="${esc(x.id)}" data-to="${esc(t.id)}">Put with ${esc(t.n)}</button>`).join('')}<button data-un="alone" data-id="${esc(x.id)}">Leave as they are</button></div>`)}
    for(const id of late){const t=l.find(t=>t.id===id);if(!t){late.delete(id);continue}if(lone.some(x=>x.team===id))continue;put('a'+id,`<p><b>${esc(t.n)}</b> joined after the start.</p><div class="acts"><button data-un="avg" data-id="${id}">Give them the average so far</button><button data-un="noavg" data-id="${id}">Start from nought</button></div>`)}
    for(const t of l){const own=done.slice(first.get(t.id)||0).filter(x=>!Object.values(S.mt||{}).includes(t.id)&&!c.out(t,x.r.id,x.k)),last=own.slice(-3);if(last.length<3||asked.has(t.id+own.length)||last.some(x=>plain(c.answers()[t.id]?.[x.r.id]?.[x.k])))continue;put('q'+t.id,`<p>Nothing from <b>${esc(t.n)}</b> for three questions.</p><div class="acts">${!c.chats?.()?'':`<button data-un="nudge" data-id="${esc(t.id)}" data-k="${esc(t.id+own.length)}">Ask if they’re all right</button>`}<button data-un="hush" data-id="${esc(t.id)}" data-k="${esc(t.id+own.length)}">They’re fine</button></div>`)}
    // Each keeps its place, and one that has been seen to says so, until the quiz moves on
    for(const [k] of out)if(!order.includes(k))order.push(k);
    const now=new Map(out);return order.length?`<section class="u-side"><h2>Someone to look after</h2>${order.map(k=>`<div class="u-it" data-high="u/${esc(k)}">${off.has(k)?`<p>${esc(off.get(k))}</p>`:now.get(k)||'<p>That one has sorted itself out.</p>'}</div>`).join('')}</section>`:'';
  }
  // The average of the other teams in each round that has gone
  function average(id,quiet){
    const S=c.S(),was=c.copy(S.teams.find(t=>t.id===id)?.p||{}),t=S.teams.find(t=>t.id===id),l=c.named().filter(x=>x.id!==id&&!late.has(x.id));if(!t||!l.length)return;
    for(const x of c.COLS)if(x.id!=='bonus'&&c.given(x.i)>=0&&S.p>c.given(x.i)&&String(t.p[x.id]??'').trim()==='')t.p[x.id]=String(Math.round(l.reduce((a,o)=>a+c.cell(o,x),0)/l.length*2)/2);
    late.delete(id);c.save();if(!quiet)c.oops(`${t.n.trim()} has the average so far.`,()=>{t.p=was;late.add(id);off.delete('a'+id);c.redraw()});
  }

  // ---- The holding page: who has said they're coming
  // A name that has been taken off keeps its place until the quiz moves on
  function hold(){
    if(!on||!guests.length&&!off.size)return'';for(const g of guests)if(!laid.has(g.id))laid.set(g.id,g.n);
    return`<section><h2>${guests.length===1?'1 person is coming':`${guests.length} people are coming`}</h2><ul class="u-names">${[...laid].map(([id,n])=>{const g=guests.find(g=>g.id===id);return g?`<li>${esc(g.n)}<button data-un="off" data-id="${esc(id)}" aria-label="Take ${esc(g.n)} off the list">✕</button></li>`:off.has(id)?`<li class="gone">${esc(n)}: taken off</li>`:''}).join('')}</ul></section>`;
  }

  // ---- The end: the results page, and the next quiz
  // What can go on it from the teams that said yes: drawings, photos and wrong answers, with the ones it takes by itself marked: a team's first six pictures and its two best wrong answers, unless the quizmaster chose otherwise
  let picked=[];const MOST=24,fun=v=>{const w=v.split(/\s+/).length;return Math.min(w,8)*2+Math.min(v.length,40)/20+(/[?!…]/.test(v)?1:0)-(/^(no idea|don.?t know|dunno|pass|not a clue|\W+|.)$/i.test(v)?20:0)};
  function choices(){
    const S=c.S(),l=[],put=(t,rid,k,q,v)=>{const shown=art(v)||pic(v),key=`${t.id}/${rid}/${k}`;l.push({key,t,rid,k,q,v,shown,say:S.picks[key]})};
    for(const x of over())for(const t of c.named()){if(!may[t.id])continue;const v=plain(c.answers()[t.id]?.[x.r.id]?.[x.k]),shown=art(v)||pic(v);if(!v||x.q.o||S.off[x.r.id]?.[x.k]?.[t.id]||(v.length>300&&!art(v)))continue;if(x.q.y&&!shown&&!['text'].includes(x.q.y)&&!c.typed(x.q))continue;if(shown||c.markOf(t,x.r.id,x.k)!==1)put(t,x.r.id,x.k,x.q,v)}
    // Those of another quizmaster's rounds are chosen from by their own page
    for(const [rid,w] of Object.entries(S.wit))for(const [id,k,v] of Array.isArray(w)?w:[]){const t=c.named().find(t=>t.id===id);if(t&&may[id])put(t,rid,k,null,v)}
    let n=l.filter(x=>x.say===1).length;const add=x=>{if(x.say===undefined&&n<MOST){x.on=true;n++}else x.on=x.say===1};
    for(const t of c.named()){const own=l.filter(x=>x.t===t),pics=own.filter(x=>x.shown),words=own.filter(x=>!x.shown&&x.v.length>2&&!own.some(y=>y.shown&&y.k===x.k&&y.rid===x.rid)).sort((a,b)=>fun(b.v)-fun(a.v)).filter((x,i)=>fun(x.v)>(i?4:0));[...pics.slice(0,6),...words.slice(0,2)].forEach(add)}
    for(const x of l)x.on=x.on??x.say===1;l.sort((a,b)=>!!b.on-!!a.on||!!b.shown-!!a.shown);
    // What has been listed keeps its place when it is ticked or unticked
    for(const x of l)if(!picked.includes(x.key))picked.push(x.key);return l.sort((a,b)=>picked.indexOf(a.key)-picked.indexOf(b.key)).slice(0,80);
  }
  // The rounds in the order their answers were given: each one's points for every row, and how many got each question
  function chapters(){
    const S=c.S(),l=c.ranked(),out=[],who=id=>nameOf(id),q_=(rid,n,ok)=>Array.from({length:n},(_,i)=>{if(!ok(i))return null;const h=S.hits[rid]?.[i];const w=c.wrote?.(rid,i);return h?[i,h[0],h[1],h[2]?who(h[2]):'',...(w?[w]:[])]:[i]}).filter(Boolean);
    R.forEach((r,i)=>{
      const g=c.given(i),col=c.COLS.find(x=>x.id===r.id),rv=c.at('reveal',i),b='b-'+r.id;
      if(r.q.length&&col&&g>=0&&S.p>g&&(S.reach[r.id]||S.fin[r.id]))out.push({at:g,id:r.id,of:c.most(col),...(c.decides(r)?{top:true}:{}),p:l.map(t=>c.cell(t,col)),q:q_(r.id,r.q.length,k=>S.fin[r.id]?.[k]||k<(S.reach[r.id]||0))});
      if(r.bonus&&rv>=0&&S.p>rv&&(S.reach[b]||!c.phones))out.push({at:rv,id:r.id,bonus:true,of:c.worth(r.bonus),p:S.pts[b]?l.map(t=>{const n=S.pts[b][t.id];return typeof n==='number'?n:0}):[],q:q_(b,1,()=>true)});
    });
    return out.sort((a,b)=>a.at-b.at).map(({at,...x})=>x);
  }
  // The quickest right answer, and who answered every question
  function facts(){
    if(!c.phones||z.scores==='never')return{};const T=c.times(),l=c.named(),qs=over();let quick=null;
    for(const x of qs)for(const t of l){const ms=T[t.id]?.[x.r.id]?.[x.k];if(ms>400&&ms<2e4&&x.q.t&&c.markOf(t,x.r.id,x.k)===1&&(!quick||ms<quick.ms))quick={n:t.n.trim(),q:x.q.t,ms}}
    const every=R.some(r=>r.hid)||qs.length<5?[]:l.filter(t=>qs.every(x=>plain(c.answers()[t.id]?.[x.r.id]?.[x.k]))).map(t=>t.n.trim());return{...(quick?{quick}:{}),...(every.length&&every.length<l.length?{every}:{})};
  }
  const body=()=>({rows:c.rows().map(({n,s,p,x})=>({n,s,p,...(x?{x}:{})})),rounds:chapters(),...facts(),best:choices().filter(x=>x.on).slice(0,MOST).map(x=>({team:x.t.id,q:x.q?.t||'',r:x.rid,i:x.k,...(pic(x.v)?{pic:pic(x.v)}:art(x.v)?{art:x.v}:{v:x.v})}))});
  const link=()=>`${QZ.home()}evenings.html#${page.group}/${page.id}`,home=()=>QZ.home()+'home.html',alone=z.sides==='people';
  const asks=(n,said)=>!n?'':said?`${n} ${alone?n===1?'player':'players':n===1?'team':'teams'} still to say whether ${n===1&&!alone?'its':'their'} answers can go on it.`:'Everyone has been asked whether their answers can go on it.';
  function board(){
    if(!on||!able)return'';const l=c.named(),yes=l.filter(t=>may[t.id]===1).length,no=l.filter(t=>may[t.id]===0).length,o=page?choices():[],wait=l.length-yes-no;refresh();
    const pics=o.map(x=>`<label class="u-pick"><input type="checkbox" data-uk="${esc(x.key)}" ${x.on?'checked':''}><span>${x.shown&&x.q?c.seen(x.q,x.rid,x.k,x.v):x.shown?'A photo':`“${esc(x.v)}”`}<small>${esc(x.t.n)}${x.q?.t?`, ${esc(x.q.t)}`:''}</small></span></label>`).join('');
    const offers=vol.map(v=>`<p><b>${esc(v.n)}</b> has offered to make it.</p><div class="acts"><button data-un="hand" data-id="${esc(v.id)}">Hand it over to ${esc(v.n)}</button></div>`).join('');
    return `<section class="u-keep"><h2>The results page</h2>${page?`<p>It’s up, and everyone has a button for it. It keeps up with anything you change here.</p><div class="acts"><button data-un="copy">Send it</button><button data-un="down">Take it down</button></div>${c.phones&&(o.length||wait)?`<p>${asks(wait,yes+no)}${o.length?' Untick anything to leave out.':''}</p>${pics?`<div class="u-picks">${pics}</div>`:''}`:''}`
      :`<p>The scores round by round, every question and answer, and a few awards, on a page to send to everyone.</p><p>Only people with its link can see it.${c.phones?` ${alone?'Players':'Teams'} are asked before anything they said goes on it.`:''}</p>`}${note?`<p role="status">${esc(note)}</p>`:''}</section>
<section class="u-side"><h2>The next quiz</h2>${handed?`<p role="status">${esc(handed)}</p>`:''}${offers}<div class="acts"><button data-un="next">Make it, for the same people</button><button data-un="pass">Hand it to someone else</button><a class="btn" href="./">Home</a></div></section>`;
  }
  const up=()=>!c.trial&&(on&&able||!!page);
  async function api(method,body){const r=await fetch(`${c.API}/api/evening?code=${c.CODE}`,{method,headers:{authorization:'Bearer '+c.KEY},body:body&&JSON.stringify(body)});if(!r.ok)throw 0;return r.json()}
  // Puts the page up, or what has changed since on it
  async function keep(quiet){
    if(busy)return;busy=true;const now=body();if(!quiet){note='Putting it up…';c.draw()}
    try{page=await api('POST',now);had=JSON.stringify(now);if(note)note=''}catch{note='That didn’t get through. Try again.'}busy=false;c.draw();
  }
  // A page that is up follows what changes on the controls
  function refresh(){
    if(!page||busy||!on||!c.ready())return;const now=JSON.stringify(body());if(now===had)return;
    // One that was put up long ago stays as it was until something is changed here
    if(!had&&Date.now()-(c.S().done?.at||0)>12*36e5){had=now;return}
    clearTimeout(soon);soon=setTimeout(()=>{if(page&&c.S().done?.at&&JSON.stringify(body())!==had)keep(true)},1500);
  }
  // coming: the results have been asked for and not been closed since, as putting them up can take a moment
  let coming=false;
  async function open_(){
    if(!page){if(!on)return;if(c.phones){asking=true;c.tell({party:{ask:1}})}coming=true;await keep();if(!page||!coming)return}
    const b=$('resbox');b.hidden=false;b.querySelector('iframe').src=`evenings.html#${page.group}/${page.id}`;$('r-say').textContent='';$('r-close').focus();
  }
  const $=i=>document.getElementById(i),shut=()=>{coming=false;const b=$('resbox');if(!b||b.hidden)return;b.hidden=true;b.querySelector('iframe').src='about:blank';$('next')?.focus()};
  if($('resbox')){$('r-close').onclick=shut;addEventListener('keydown',e=>{if(e.key==='Escape')shut()});$('r-send').onclick=async()=>{$('r-say').textContent=await pass(line())}}
  const line=()=>{const w=c.S().done?.w||[];return`${z.title}: ${w.length?`${QZ.typed.some(w)} won. `:''}${z.any?.on?'The scores are here, and a way to play it yourself if you missed it':'The scores, every answer and what people said'}:\n${link()}`};
  // Sends words on by the phone's own sheet, or copies them. Says which
  async function pass(t){
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:t});return'Sent.'}catch(e){if(e.name==='AbortError')return''}
    try{await navigator.clipboard.writeText(t);return'Copied. Paste it to them.'}catch{return t}
  }
  const group=async()=>page?.group||(await api('POST',{only:'group'})).group;
  // Hands the next quiz on: to someone who has offered, or by a link for anyone
  function handOn(){
    const d=$('dlg');d.innerHTML=`<h2>Who makes the next one?</h2><p>They get a button or a link that opens it, ready to make, for the same people. You get to play.</p>${vol.length?`<div class="acts">${vol.map(v=>`<button data-un="hand" data-id="${esc(v.id)}">${esc(v.n)}, who offered</button>`).join('')}</div>`:c.phones?`<p>Anyone here can offer: <b>I’ll make the next quiz</b> is under <b>More</b> on their own screen.</p>`:''}<p id="ho-s" role="status"></p><div class="acts"><button id="ho" class="solid">Get a link to send</button><button id="no">Close</button></div>`;
    $('no').onclick=()=>d.close();if(!d.open)d.showModal();
    $('ho').onclick=async()=>{
      $('ho-s').textContent='Making it…';
      try{
        const g=await group(),r=await fetch(`${c.API}/api/invite`,{method:'POST',headers:{authorization:'Bearer '+(localStorage.getItem('quiz-who')||'')},body:JSON.stringify({page:home()})}),o=await r.json();if(!o.link)throw o.error;
        $('ho-s').textContent=await pass(`The next quiz is yours to make. This opens it, for the same people as ${z.title}:\n${o.link.replace('#',`?group=${g}#`)}`)||'';
      }catch(e){$('ho-s').textContent=e==='wait'?'That’s a lot of invitations this hour. Try again later.':e==='in'?'Sign in at griffquiz.com/new first, then try again.':'That didn’t get through. Try again.'}
    };
  }
  document.addEventListener('change',e=>{const k=e.target.dataset?.uk;if(!k)return;const S=c.S();if(e.target.checked&&choices().filter(x=>x.on).length>=MOST){e.target.checked=false;note=`The page has room for ${MOST}. Untick one first.`}else{S.picks[k]=e.target.checked?1:0;note=''}c.draw()});
  document.addEventListener('click',async e=>{
    const b=e.target.closest?.('[data-un]');if(!b)return;const{un,id,to,k}=b.dataset;
    const who=lone.find(x=>x.id===id),name=who?who.n||nameOf(who.team):nameOf(id);
    if(un==='with')off.set('l'+id,`${name} is with ${nameOf(to)} now.`);if(un==='alone')off.set('l'+id,`${name} plays alone.`);if(un==='off')off.set(id,1);if(un==='avg')off.set('a'+id,`${name} has the average so far.`);if(un==='noavg')off.set('a'+id,`${name} starts from nought.`);if(un==='nudge')off.set('q'+id,`You’ve asked ${name}.`);if(un==='hush')off.set('q'+(b.dataset.id||''),`${name}: fine.`);
    if(un==='with'){const x=lone.find(x=>x.id===id);if(x){c.together(x.team,to,id);for(const y of lone)if(y.team===to)c.tell({party:{alone:y.id}})}}
    if(un==='alone')c.tell({party:{alone:id,no:1}});if(un==='off')c.tell({party:{off:id}});
    if(un==='avg')average(id);if(un==='noavg')late.delete(id);
    if(un==='nudge'){c.tell({chat:{t:'Are you all right there? If something isn’t working, reload the page: your answers are safe.',to:id}});asked.add(k)}if(un==='hush')asked.add(k);
    if(un==='open')return open_();if(un==='hand'){handed='';$('dlg').close();c.tell({party:{hand:id}})}if(un==='pass')return handOn();
    // The next quiz has the page to itself, also where these controls are inside the page that somebody plays on
    if(un==='next'){try{const g=await group();(/[?&]in\b/.test(location.search)?parent:window).location.href=new URL(`home.html?group=${g}#make`,location.href).href}catch{note='That didn’t get through. Try again.'}}
    if(un==='copy')note=await pass(line());
    if(un==='down')return c.sure('Take the results page down?','It goes for everyone, with what people said on it. The scores stay here.','Take it down',async()=>{clearTimeout(soon);try{await api('DELETE');page=null;had='';note='It’s gone, for everyone.'}catch{note='That didn’t get through. Try again.'}c.draw()},'Leave it up','del');
    c.draw();
  });
  return{
    side,latecomers,hold,board,frame,up,open:open_,shut,
    // The quiz has gone on to another step
    moved(){laid.clear();off.clear();order=[]},
    hear(m){
      if(m.host)able=!!m.about;let any=false;const on_=k=>k in m&&(any=true);
      if(on_('guests'))guests=m.guests.filter(x=>x?.id);if(on_('lone'))lone=m.lone;if(on_('vol'))vol=m.vol;if(on_('may'))may=m.may||{};if(on_('page'))page=m.page;if('asking'in m&&m.host)asking=m.asking;
      if(on_('handed'))handed=m.handed.gone?`${m.handed.n} has gone. Ask someone else.`:m.handed.wait?'That’s a lot of invitations this hour. Try again later.':`${m.handed.n} has a button that opens the next quiz, ready to make.`;
      if(m.cleared){picked=[];may={};asking=false;page=null;had='';clearTimeout(soon);first.clear();late.clear();offered.clear();asked.clear();vol=[];handed=note='';any=true}
      if(any&&!m.host)c.draw();
    }
  };
};
