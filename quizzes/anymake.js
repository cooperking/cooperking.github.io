(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='8c0a91b1b5'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('8c0a91b1b5'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The editor's part of playing any time: the choice on the Share page, its settings, and what still stops it from opening
QZ.anyMake=o=>{
  // o: {code,key,main,Z() the quiz,own(r),radio,theme() its colours,phone,change(what,f) makes a change and saves it,draw(focus) draws the page again}
  const {esc}=QZ,two=n=>String(n).padStart(2,'0'),link=()=>new URL('./',location.href).href.split(/[?#]/)[0]+'any.html#'+o.code,and=l=>l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
  let H=null,busy=false,again=false,message=null,failed=false;
  const on=()=>!!o.Z().any?.on,dateBox=ms=>{const d=new Date(ms);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`},timeBox=ms=>{const d=new Date(ms);return`${two(d.getHours())}:${two(d.getMinutes())}`};
  const when=ms=>QZ.make.when(ms),roundName=(id,n)=>n||`Round ${o.Z().rounds.findIndex(r=>r.id===id)+1}`;
  const invite=()=>`${o.Z().title||'A quiz'}: play it whenever you like, on your own${o.Z().any?.until?`, before ${when(o.Z().any.until)}`:''}. When you’ve finished you see how everyone else did.\n\n${link()}`;
  // Asks the service how things stand. Called when the page opens and each time the quiz has been saved
  async function look(){
    if(!on()&&!H?.total)return;if(busy){again=true;return}busy=true;again=false;const was=JSON.stringify([H,failed]);
    try{const r=await fetch(`${QZ.API}/api/any?code=${o.code}`,{method:'POST',headers:{authorization:'Bearer '+o.key},body:JSON.stringify({op:o.main&&on()?'open':'host'})}),x=await r.json();if(x.error)throw 0;const {done=[],playing=[],check=[],...y}=x;H={on:y.on,shut:y.shut,plan:y.plan,behind:y.behind,total:y.total,done:done.length,playing:playing.length,check:check.length};failed=false}catch{failed=true}
    busy=false;if(JSON.stringify([H,failed])!==was)o.draw();if(again)look();
  }
  const stops=()=>{
    const p=H.plan,l=[...p.bad.map(b=>b.by?[`${esc(roundName(b.id,b.name))}: ${esc(b.by)} has ${b.k===1?'a question':`${b.k} questions`} to finish.`]:[`${esc(roundName(b.id,b.name))}: ${b.k===1?'1 question isn’t':`${b.k} questions aren’t`} finished.`,b.id]),...p.waiting.map(w=>[w.why==='empty'?`${esc(w.by||'Someone')} hasn’t written any questions yet.`:`${esc(roundName(w.id,w.name))}: ${esc(w.by||'its quizmaster')} hasn’t said it’s ready. They do that on their own Share page.`])];
    if(!p.n&&!l.length)l.push([p.left.length?'Every question so far needs people together.':'There are no questions yet.']);
    return`<div class="sec"><h2>Not open yet</h2><p class="hint">It opens by itself when this is done:</p><ul class="pls">${l.map(([t,at])=>`<li><span>${t}</span>${at?`<button data-at="${at}">Go to it</button>`:''}</li>`).join('')}</ul></div>`;
  };
  const leftOut=()=>{
    const p=H.plan,n=p.left.reduce((a,l)=>a+l.k,0),R={stake:'bets',out:'last one standing',joker:'jokers'},l=[];
    if(n)l.push(`${n} of ${n+p.n} questions ${n===1?'is':'are'} left out, because ${n===1?'it needs':'they need'} people together: ${and(p.left.map(x=>`${esc(x.n)}${x.k>1?` (${x.k})`:''}`))}. ${n===1?'It’s':'They’re'} still there when you play live.`);
    if(p.rules.length){const t=and(p.rules.map(r=>R[r]));l.push(`${t[0].toUpperCase()+t.slice(1)} ${p.rules.length>1||p.rules[0]!=='out'?'are':'is'} for playing live, so ${p.rules.length>1||p.rules[0]!=='out'?'they don’t':'it doesn’t'} count here.`)}
    return l.map(t=>`<p class="hint">${t}</p>`).join('');
  };
  return{
    on,look,link,
    // The choice at the top of the Share page
    choice:()=>o.main?`<fieldset class="f"><legend>How people play it</legend>${o.radio('anyhow',on()?'any':'live',[['live','Together, live','Everyone at the same time, with a quizmaster.'],['any','Any time, on their own','Each person when it suits them. Everyone’s results meet in one table.']]).replace(/data-f=/g,'data-any=')}</fieldset>`:'',
    // What a quizmaster who has been given a round says about it
    mine(){const l=o.main?[]:o.Z().rounds.filter(o.own);return on()&&l.length?`<div class="sec"><h2>Playing any time</h2><label class="tick"><input type="checkbox" data-any="ok" ${l.every(r=>r.anyok)?'checked':''}><span><b>${l.length===1?'My round is':'My rounds are'} ready to be played any time</b><span>People then play the quiz on their own whenever they like. Nobody sees your questions before they play them.</span></span></label></div>`:''},
    page(){
      const z=o.Z(),a=z.any||{},c=o.theme();
      if(!H)return failed?'<p class="hint" role="status">That didn’t get through. It tries again when you change something, or reload the page.</p>':'<p class="hint" role="status">Checking the questions…</p>';
      const n=H.done+H.playing;
      return`${H.on?`<div class="ticket" style="--a:${c[0]};--d:${c[1]}"><div><p>${H.shut?'It has closed':'Open now'}</p><p class="ta" style="font-weight:800">${esc(link().replace(/^https?:\/\//,'')).replace(/\/any/,'/<wbr>any')}</p><div class="row"><button data-any="copy">Copy the link</button><a class="btn" data-any="try" href="${esc(link())}" target="_blank" rel="noopener">Try it</a></div></div><div class="qr">${QZ.qr(link())}<span>Scan to play</span></div></div>
${H.behind?'<p class="hint">You’ve changed the quiz, but something in it isn’t finished, so people still play it as it was.</p>':''}
<div class="f"><label for="anym">A message to send</label><textarea id="anym" rows="5">${esc(message??invite())}</textarea></div><div class="row"><button class="solid" data-any="send">${o.phone()?'Send it':'Copy the message'}</button></div>
<div class="sec"><h2>Results</h2><p class="hint">${n?`${H.done} finished${H.playing?`, ${H.playing} part of the way`:''}.${H.check?` ${H.check===1?'1 answer needs':`${H.check} answers need`} you to mark ${H.check===1?'it':'them'}.`:''}`:'Nobody has played yet.'}</p><div class="row"><a class="btn" href="any.html#${o.code}-${o.key}">See the results</a></div></div>`:stops()}
${leftOut()}
<div class="sec"><h2>Settings</h2>${o.radio('anyshow',a.show==='end'?'end':'each',[['each','An answer after each question','People find out as they go.'],['end','All the answers at the end','Harder to pass answers on.']]).replace(/data-f=/g,'data-any=')}
<fieldset class="f"><legend>When it closes</legend><div class="row when"><input type="date" data-any="day" aria-label="Closing day" value="${a.until?dateBox(a.until):''}" ${a.until&&a.until<Date.now()?'':`min="${dateBox(Date.now())}"`}><input type="time" data-any="time" aria-label="Closing time" value="${a.until?timeBox(a.until):'21:00'}" ${a.until?'':'disabled'}>${a.until?'<button data-any="never">Leave it open</button>':''}</div><small>${a.until?a.until<Date.now()?`It closed on ${esc(when(a.until))}. Choose a later day to open it again.`:`People can play until ${esc(when(a.until))}. The results stay.`:'It stays open until you choose a day, or go back to playing live.'}</small></fieldset></div>
<p class="hint">You can still play it live as well: the players’ code is <b>${o.code}</b>.</p>`;
    },
    // Returns true when the change or press was for this part
    changed(e){
      const k=e.dataset?.any;if(!k)return e.id==='anym'?(message=e.value,true):false;const set=x=>{const z=o.Z();z.any={...z.any,...x};message=null};
      if(e.name==='anyhow')o.change('how people play',()=>{H=null;set({on:e.value==='any'});if(!o.Z().any.show)o.Z().any.show='each'});
      else if(e.name==='anyshow')o.change('when answers show',()=>set({show:e.value}));
      else if(k==='ok')o.change('your rounds being ready',()=>{for(const r of o.Z().rounds.filter(o.own))if(e.checked)r.anyok=true;else delete r.anyok});
      else if(k==='day'||k==='time'){const d=document.querySelector('[data-any=day]').value,t=document.querySelector('[data-any=time]').value||'21:00',ms=d?new Date(`${d}T${t}`).getTime():0;if(d&&!(ms>0))return true;o.change('the closing date',()=>{set({until:ms});if(!ms)delete o.Z().any.until})}
      else return false;return true;
    },
    async pressed(b){
      const k=b.dataset.any;if(!k||b.tagName!=='BUTTON')return false;const say=t=>{const was=b.textContent;b.textContent=t;setTimeout(()=>{b.textContent=was},2500)};
      if(k==='never')o.change('the closing date',()=>{const z=o.Z();z.any={...z.any};delete z.any.until;message=null});
      else{const t=k==='copy'?link():document.getElementById('anym').value;if(k==='send'&&o.phone()&&navigator.share)try{await navigator.share({text:t});return true}catch(e){if(e.name==='AbortError')return true}try{await navigator.clipboard.writeText(t);say('Copied')}catch{say('Select it and copy it')}}
      return true;
    }
  };
};
