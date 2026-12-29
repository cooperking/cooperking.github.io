(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='1d060b465c'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('1d060b465c'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Reporting what somebody else made: a message, a camera, a photo, a drawing or a name, and in a game with friends a name or what somebody wrote. It is hidden on this device at once, whatever becomes of the report, and can be shown again. The service takes what was said or drawn from its own store: this page only says which it is
// Nothing has to be chosen or written: why is 'other' then
// p, what the players' page lends: {$, esc, code(), store, me(), person(), teams(), call() the state of the call or null, chats(), frame(), send(o) whether it went, replay(m) to hear a message from the service once more, changed() after something was hidden or shown, src(photo), art(drawing) as it is drawn small, mine(o) whether one of those to vote for is their own, game whether it is a game with friends, wrote() what this person has written for the question on the screen}
window.quizReport=p=>{
  const {$,esc}=p,KINDS={chat:'message',cam:'camera',pic:'picture',name:'name',words:'answer'},WHY=[['rude','It’s rude, or not for children'],['unkind','It’s unkind to somebody'],['private','It gives away something private']],A_NAME='A player',GONE='Hidden here',SLOW=8000;
  // hid: what is hidden on this device, [{k, id, n: whose it is, at: the words it is listed by}]. raw: the last messages about people, teams, the call and the screen as they came. now: the thing that the open sheet is about. went: how its report is getting on
  // cams: whose camera has been on while this page was on the call, {id: {n, at: when it was last on}}. lit: those that are on now. self: this page's own id there
  let hid=[],hidOf='',raw={},cams={},lit=[],self='',now=null,went='',late=0,listed=[];const key=()=>`quiz-hid-${p.code()}`;
  const own=()=>{if(hidOf!==p.code()){hidOf=p.code();hid=p.store.get(key())||[];raw={};cams={};lit=[]}return hid},low=t=>String(t||'').trim().toLowerCase();
  // The same words whatever their capitals and signs. Of long ones the beginning is enough, as a game cuts some of them
  const like=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()||low(t),begins=(a,b)=>b.length>40&&a.startsWith(b.replace(/ ?\S*$/,'')),alike=(a,b)=>{a=like(a);b=like(b);return!!a&&(a===b||begins(a,b)||begins(b,a))};
  const is=(k,id,n)=>own().some(h=>h.k===k&&(h.id===id||k==='words'&&alike(h.id,id)||(k==='cam'||k==='name')&&!!n&&low(h.n)===low(n)));
  const photo=v=>/^p:[a-z0-9]{20}$/.test(v||''),teamOf=n=>p.teams().find(t=>low(t.n)===low(n))?.id;
  const still=()=>{const s=p.call();if(!s)return;self=s.id||self;for(const id of lit)cams[id].at=Date.now()};
  // ---- What the service says, with what is hidden taken out of it. A camera stays with its person, who can be neither seen nor heard
  const veil=x=>is('cam',x.id,x.n)?{...x,cam:false,mic:false,live:''}:x,PARTS=['people','teams','rtc','frame','ice','guests'];
  // Where a name comes without being called n: who got it, who buzzed, the score so far, and, before the quiz, who chose what and who is expected
  const NAMED={got:['who','first','fast'],buzz:['who'],sofar:['l'],'':['ice','guests','nextby']};
  function clean(m){
    own();for(const k of PARTS)if(m[k]&&!(k==='people'&&m.here)&&!(k==='rtc'&&!m.rtc.people))raw[k]=m[k];still();if(m.rtc?.people){lit=m.rtc.people.filter(x=>x.cam&&!x.tv).map(x=>{cams[x.id]={n:x.n,at:Date.now()};return x.id})}if(!hid.length||m.chat||m.chats)return m;
    if(m.rtc?.people)m={...m,rtc:{...m.rtc,people:m.rtc.people.map(veil)}};
    const names=new Set(hid.filter(h=>h.k==='name').map(h=>low(h.n)).filter(n=>n!==low(p.me()?.n)&&n!==low(p.person()))),at=m.frame?`${m.frame.rid}/${m.frame.i}/`:'';
    const art=o=>o.p&&is('pic',o.p)||o.g&&(o.k&&is('pic',`${at}~${o.k}`)||is('pic',`${at}*`));
    const other=v=>typeof v==='string'?names.has(low(v))?A_NAME:v:Array.isArray(v)?v.map(other):v;
    // How an answer came out lists people under many names of its own, by kind. What was asked and answered (t, a) and which kind of thing it is (k) are left as they are, as a name can be an answer too
    const told=(v,k)=>typeof v==='string'?!/^[tak]$/.test(k)&&names.has(low(v))?A_NAME:v:Array.isArray(v)?v.map(x=>told(x,'')):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([i,x])=>[i,told(x,i)])):v;
    const walk=(o,k)=>{
      if(typeof o==='string')return k==='n'&&names.has(low(o))?A_NAME:photo(o)&&is('pic',o)?GONE:o;if(!o||typeof o!=='object')return o;if(Array.isArray(o))return o.map(x=>walk(x,k==='n'?'n':'-'));
      const r={};for(const i in o)r[i]=NAMED[k]?.includes(i)?other(o[i]):walk(k==='frame'&&i==='r'?told(o[i],''):o[i],i);if(at&&art(o)){delete r.g;delete r.p;if(o.k)r.t=GONE}return r;
    };
    const w=walk(m,'');return p.game&&w.frame?{...w,frame:game(w.frame,other)}:w;
  }
  // What people wrote in a game: what there is to choose from, what is shown with the answer, what was said beside it, and the best at the end. The words that were in the question itself have no name beside them once the answer is there
  const word=t=>is('words',t)?GONE:t,lies=l=>l.map(o=>o?.t&&!o.yes&&is('words',o.t)?{...o,t:GONE}:o),bluff=f=>f.y==='bluff';
  function game(f,other){
    const r={...f};if(bluff(f)&&f.v?.l)r.v={...f.v,l:lies(f.v.l)};if(bluff(f)&&f.r?.l)r.r={...f.r,l:lies(f.r.l)};if(Array.isArray(f.said))r.said=f.said.map(([k,n,t,...x])=>[k,other(n),word(t),...x]);
    if(Array.isArray(f.best))r.best=f.best.map(o=>o?.t?{...o,t:word(o.t)}:o);if(Array.isArray(f.each))r.each=f.each.map(x=>Array.isArray(x)&&own().some(h=>h.k==='words'&&like(x[1]).includes(like(h.id).slice(0,40)))?[other(x[0]),GONE,...x.slice(2)]:Array.isArray(x)?[other(x[0]),...x.slice(1)]:x);if(typeof f.read==='string')r.read=other(f.read);return r;
  }
  // The cameras of those who are on the call, on now or in the last ten minutes: one can be turned off, or this page leave the call or have its pictures paused, before it is reported
  const filmed=()=>{still();return(raw.rtc?.people||[]).filter(x=>x.id!==self&&cams[x.id]&&(p.call()&&lit.includes(x.id)||Date.now()-cams[x.id].at<6e5))};
  // What somebody is called on this page
  const seen=n=>is('name',n,n)?A_NAME:n;
  // ---- What there is to report, newest and largest first. all: every message, and not only the last eight
  function things(all){
    const l=[],f=p.frame(),me=p.me(),at=`${f?.rid}/${f?.i}/`,add=(k,id,n,t,o={})=>{if(!is(k,id,n))l.push({k,id,n,t,...o})};
    for(const c of p.chats().filter(c=>!c.mine&&c.id).slice(all?0:-8).reverse())add('chat',c.id,c.n,`${seen(c.n)||'Somebody'}: “${c.t}”`,{ours:c.to==='team'});
    for(const x of filmed())add('cam',x.id,x.n,whose(seen(x.n),'camera'));
    if(f?.k==='q'){
      const shown=f.r?.l||f.v?.l||[];for(const [i,o] of (Array.isArray(shown)?shown:[]).entries()){
        if(!o||!o.g&&!photo(o.p)||p.mine(o))continue;const n=[o.n].flat().filter(Boolean);if(me&&n.some(n=>low(n)===low(me.n)))continue;
        if(photo(o.p))add('pic',o.p,n[0]||'',n[0]?whose(n[0],'photo'):`Photo number ${i+1}`,{photo:o.p});else add('pic',`${at}~${o.k}`,n[0]||'',n[0]?whose(n[0],'drawing'):`Drawing number ${i+1}`,{g:o.g});
      }
      const g=f.r?.g||f.v?.g,n=f.r?.n||f.act?.n,to=f.act?.id||teamOf(n);if(typeof g==='string'&&g&&to&&to!==me?.id)add('pic',`${at}*`,n,n?whose(n,'drawing'):'The drawing',{g,to:at+to});
    }
    if(p.game&&f){
      const seen=[p.wrote()].filter(Boolean),of=n=>[n].flat().filter(Boolean),put=(t,n)=>{n=of(n);t=String(t||'').slice(0,120);if(!t||t===GONE||seen.some(x=>alike(x,t))||me&&n.some(n=>low(n)===low(me.n)))return;seen.push(t);add('words',t,n[0]||'',`${n.length?`${QZ.typed.some(n)}: `:''}“${t}”`)};
      if(bluff(f)){if(f.r?.l){for(const o of f.r.l)if(!o.yes&&of(o.n).length)put(o.t,o.n)}else for(const o of f.v?.l||[])put(o.t)}
      for(const [,n,t] of f.said||[])put(t,n);for(const o of f.best||[])put(o.t,o.n);
    }
    // A page isn't given anybody's own id with their name, so the name says which it is. The service looks for it among those who are here
    const had=new Set([low(me?.n),low(p.person())]);for(const n of [...(raw.people||[]).map(x=>x.n),...(raw.teams||p.teams()).map(t=>t.n)])if(n&&!had.has(low(n))){had.add(low(n));add('name',n,n,`The name “${n}”`)}
    return l;
  }
  const whose=(n,w)=>`${n||'Somebody'}${/s$/i.test(n||'')?'’':'’s'} ${w}`;
  // ---- The sheet: which it is, what is wrong with it, and that it was sent
  const sheet=()=>{let d=$('report');if(!d){d=document.createElement('dialog');d.id='report';d.setAttribute('aria-labelledby','rep-h');document.body.append(d);d.addEventListener('close',()=>{d.remove();now=null;went='';clearTimeout(late)});d.addEventListener('click',press)}return d};
  const show=(d,h)=>{d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('button')?.focus({preventScroll:true})};
  const thumb=t=>t.photo?`<img src="${esc(p.src(t.photo.slice(2)))}" alt="">`:t.g?p.art(t.g):'';
  function list(){
    now=null;const l=things(),h=own();
    show(sheet(),`<h2 id="rep-h">Report something</h2><p>${l.length?'Which is it?':'There’s nothing here from anybody else just now.'}</p><ul class="rep-l">${l.map((t,i)=>`<li><button type="button" data-n="${i}">${thumb(t)}<span>${esc(t.t)}</span></button></li>`).join('')}</ul>${h.length?`<h3>Hidden here</h3><ul class="rep-l rep-h">${h.map((x,i)=>`<li><span>${esc(x.at)}</span><button type="button" data-show="${i}">Show again</button></li>`).join('')}</ul>`:''}<div class="acts"><button type="button" data-close>Close</button></div>`);listed=l;
  }
  function ask(t){
    now=t;went='';show(sheet(),`<h2 id="rep-h">Report this ${t.photo?'photo':t.g?'drawing':KINDS[t.k]}</h2><p class="rep-t">${thumb(t)}<span>${esc(t.t)}</span></p>
<form><fieldset><legend>What’s wrong?</legend>${WHY.map(([k,w])=>`<label><input type="radio" name="why" value="${k}"><span>${w}</span></label>`).join('')}</fieldset><label class="rep-w"><span>A few words, if you like. <i>They could give away that it’s you.</i></span><input name="say" maxlength="200" autocomplete="off" enterkeyhint="send"></label>
<p class="rep-s">${p.game?'It goes to Griffquiz alone.':t.ours?'It goes to Griffquiz alone, as this was for your team only.':'It goes to Griffquiz, and to whoever runs the quiz unless it’s about them.'} Nobody is told that it came from you.</p><div class="acts"><button class="solid">Send the report</button><button type="button" data-close>Cancel</button></div></form>`);
    const f=$('report').querySelector('form');f.onsubmit=e=>{e.preventDefault();now.why=f.why.value||'other';now.say=f.say.value.trim().slice(0,200);hide(now);send()};f.querySelector('input').focus({preventScroll:true});
  }
  function send(){
    went=p.send({report:{k:now.k,id:now.to||now.id,why:now.why,say:now.say}})?'going':'not';clearTimeout(late);if(went==='going')late=setTimeout(()=>{if(went==='going'){went='not';told()}},SLOW);told();
  }
  function told(){
    if(!now)return;const off=now.k==='cam'?'You won’t see or hear them here any more.':'You won’t see it here any more.';
    const [h,t]={going:['Sending…',off],ok:['Sent. Thank you',off],gone:['It has gone already',`There was nothing left to report. ${off}`],fast:['That’s as many as it takes',`Many reports have come from here already, and this one wasn’t sent. ${off}`],not:['It didn’t get through',`Check the connection and send it again. ${off}`]}[went];
    show(sheet(),`<h2 id="rep-h" role="status">${h}</h2><p>${t}</p><p>If something here worries you, tell somebody you trust as well.</p><div class="acts">${went==='not'?'<button type="button" class="solid" data-again>Send it again</button>':''}<button type="button" ${went==='not'?'':'class="solid"'} data-close>Back to the ${p.game?'game':'quiz'}</button><button type="button" data-undo>Show it again</button></div>`);
  }
  function press(e){
    const d=$('report'),b=e.target.closest('button'),x=b?.dataset;if(e.target===d||x&&'close'in x)return d.close();if(!x)return;
    if(x.n)ask(listed[+x.n]);else if(x.show){unhide(own()[+x.show]);list()}else if('again'in x)send();else if('undo'in x){const {k,id}=now;unhide(own().find(h=>h.k===k&&h.id===id));d.close()}
  }
  // ---- Hiding and showing. What had come already is heard once more, so that every part of the page draws it as it is now
  const keep=()=>{p.store.set(key(),hid.length?hid:null);for(const k of PARTS)if(raw[k])p.replay({[k]:raw[k]});p.changed()};
  function hide(t){if(!is(t.k,t.id)){hid=[...own(),{k:t.k,id:t.id,n:t.n||'',at:t.k==='name'?'A name':t.k==='words'?`An answer${t.n?` from ${t.n}`:''}`:t.k==='chat'?`A message${t.n?` from ${t.n}`:''}`:t.t}];keep()}}
  function unhide(h){if(h){hid=own().filter(x=>x!==h);keep()}}
  return{A_NAME,clean,is,list,named:seen,ask(k,id){const t=things(true).find(t=>t.k===k&&t.id===id);if(t)ask(t)},any:()=>things().length>0||own().length>0,
    heard(r){if(!now||r.k!==now.k||r.id!==(now.to||now.id)||went!=='going')return;clearTimeout(late);went=r.ok?'ok':r.no==='gone'||r.no==='fast'?r.no:'not';told()}};
};
