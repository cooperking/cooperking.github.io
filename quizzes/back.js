(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f08265ca85'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f08265ca85'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Coming back to questions: the button that says how many are left, and the list of every question that can still be answered
window.QuizBack=o=>{
  const {$,esc}=o,QZ=window.QZ,tv=o.tv,safe=(f,no)=>{try{return f()}catch(e){console.error(e);return no}};
  const ICON=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,FLAG=ICON('M6 21V4h12l-3 4.500 3 4.500H6'),YES=ICON('M4 13l5.500 5.500L20 6.500'),GO=ICON('M9 5l7 7-7 7');
  let at='',where_='',newly=0,heard='',sound=null;
  const box=$('ms'),frame=()=>o.frame()||{},mine=(r,q)=>{const v=String(o.my()[r]?.[q]||'');return v&&o.kindAt(r,q)?.lacks?.(v)?'':v.replace(/^▸/,'').trim()},flagged=(r,q)=>o.my()['f-'+r]?.[q]==='1',key=x=>x.r+'/'+x.q;
  // Whether a question can be answered on the screen that is showing
  const shown=(r,q)=>{const f=frame(),k=o.kindAt(r,q);if(f.rid!==r||!o.able())return false;return f.k==='q'?!f.ans&&+f.i===+q:(f.k==='all'||f.k==='title'&&!!f.boxes)&&!(k&&k.single!==false)};
  // Every question that can still be answered, in the order of the quiz. Someone who isn't answering has those of rounds that stay open, once they have been shown
  function items(){
    const l=[],on=o.able();
    for(const e of frame().open||[]){
      if(/^([fvs]-|joker$)/.test(e.id)||!on&&!e.till)continue;
      for(let q=0;q<e.k;q++)if(on?o.can(e.id,q)&&o.takes(o.kindAt(e.id,q)):!(frame().rid===e.id&&(frame().k!=='q'||+frame().i===q))&&(o.text(e.id,q)||o.media(e.id,q)||o.opts(e.id,q)))l.push({r:e.id,q,till:e.till});
    }
    return l;
  }
  const waits=l=>o.able()?l.filter(x=>!shown(x.r,x.q)&&!(o.hers?.(x.r,x.q)&&!flagged(x.r,x.q))&&(!mine(x.r,x.q)||flagged(x.r,x.q)||o.half(x.r,x.q))):[];
  // Only a question with nothing in it is still to finish. One that is answered and marked to come back to is said apart
  // With nothing waiting elsewhere, what is on the screen may still be blank
  const done=()=>{const n=items().filter(x=>blank(x)&&!o.hers?.(x.r,x.q)).length;return n>1?'Only those on the screen are left':n?'Only the one on the screen is left':'All answered. You can still change them'};
  const blank=x=>!mine(x.r,x.q),count=()=>waits(items()).filter(blank).length,marked=()=>waits(items()).filter(x=>!blank(x)&&flagged(x.r,x.q)).length,any=()=>items().some(x=>!shown(x.r,x.q)),says=(n,m=marked())=>n?`${n} to finish`:m?`${m} to revisit`:'My answers';
  const isOpen=()=>!box.hidden,nameOf=r=>o.roundName(r)||'Questions',elsewhere=()=>items().filter(x=>!shown(x.r,x.q));

  // ---- The list. Each row keeps its place on the page while the quiz goes on, so nothing being typed is lost
  function open(r,q){
    const w=waits(items());at=r!==undefined?r+'/'+q:w[0]?key(w[0]):'';if(at&&shown(...at.split('/')))at='';
    box.innerHTML='<header><div><h2></h2><p class="bk-n"></p></div><button type="button" class="bk-x">Back to the quiz</button><p class="bk-now" role="status"></p></header><div class="bk-l"></div><div class="bk-done"></div>';
    box.hidden=false;box.scrollTop=0;where_=place();newly=0;refresh();toCard(true);
  }
  function close(){if(!isOpen())return;o.flush();hush();box.hidden=true;box.innerHTML='';at='';o.sweep();o.closed()}
  // What the quiz itself is showing, in a few words
  function place(){
    const f=frame(),n=f.k==='q'?f.eg||`Question ${+f.i+1}`:'',top=t=>String(t||'').replace(/^\d+\. /,'');
    return({q:()=>`${n}${f.t&&f.rid?`: ${f.t}`:''}`,title:()=>(/ answers$/.test(f.p||'')?'Answers: ':'')+(f.h||''),card:()=>f.h||'',all:()=>top(f.top),list:()=>top(f.top),interval:()=>f.title||'Interval',board:()=>f.h||'Scores',hold:()=>'Holding page',note:()=>f.h||f.p||'A message',win:()=>'The winners’ show',intro:()=>'The opening show',hal:()=>'Interval'})[f.k]?.()||'';
  }
  const set=(e,h)=>{if(e&&e.h!==h){e.h=h;e.innerHTML=h}};
  function refresh(){
    if(!isOpen())return;const l=items(),w=waits(l),on=o.able(),rounds=[...new Set(l.map(x=>x.r))],list=box.querySelector('.bk-l');if(!list)return;
    set(box.querySelector('h2'),on?'My answers':'Look back');
    const n=box.querySelector('.bk-n');if(!n.classList.contains('shut'))set(n,!l.length?'Nothing can be answered now':!on?'These questions are still open':w.length?[w.filter(blank).length?`${w.filter(blank).length} to finish`:'',marked()?`${marked()} to revisit`:''].filter(Boolean).join(', ')||done():done());
    const spot=place();if(spot!==where_){where_=spot;newly=Date.now();const t=`The quiz has moved on: ${spot}`;if(heard!==t){heard=t;o.say(t)}setTimeout(refresh,7000)}
    const fresh=Date.now()-newly<6500,now=box.querySelector('.bk-now');now.classList.toggle('new',fresh);set(now,where_?`<b>${fresh?'The quiz has moved on':'On the screen now'}</b> <span>${esc(where_)}</span><em></em>`:'');tick();
    // The open question has just closed
    if(at&&!l.some(x=>key(x)===at&&!shown(x.r,x.q))){const [r,q]=at.split('/');at='';hush();if(!shown(r,q))tell(`${nameOf(r)}: answering has closed`)}
    for(const s of [...list.children])if(!rounds.includes(s.dataset.r))s.remove();
    rounds.forEach((r,i)=>{
      let s=[...list.children].find(s=>s.dataset.r===r);const m=l.filter(x=>x.r===r),left=w.filter(x=>x.r===r&&blank(x)).length,again=w.filter(x=>x.r===r&&!blank(x)&&flagged(x.r,x.q)).length;
      if(!s){s=document.createElement('section');s.dataset.r=r;s.innerHTML='<h3></h3><ol></ol>';list.insertBefore(s,[...list.children].find(e=>rounds.indexOf(e.dataset.r)>i)||null)}
      set(s.firstChild,`${esc(nameOf(r))} <small>${[on?left||again?[left?`${left} to finish`:'',again?`${again} to revisit`:''].filter(Boolean).join(', '):m.every(x=>shown(x.r,x.q))?'':'all answered':'',m[0].till==='end'?'open to the end':''].filter(Boolean).join(', ')}</small>`);
      const ol=s.lastChild;for(const e of [...ol.children])if(!m.some(x=>String(x.q)===e.dataset.q))e.remove();
      m.forEach((x,j)=>{let e=[...ol.children].find(e=>e.dataset.q===String(x.q));if(!e){e=document.createElement('li');e.dataset.q=x.q;ol.insertBefore(e,ol.children[j]||null)}row(e,x,w)});
    });
    set(box.querySelector('.bk-done'),on?closed(rounds):'');
    o.mount('ms');o.fill(box);o.sweep();
  }
  function row(e,x,w){
    const {r,q}=x,on=o.able(),t=o.text(r,q),v=mine(r,q),f=flagged(r,q),part=!!v&&o.half(r,q),here=shown(r,q),m=o.media(r,q);
    if(key(x)!==at){
      const said=v?o.said(r,q):'';e.className=here?v?'here in':'here':on&&(!v||f||part)?'left':'';delete e.dataset.on;
      return set(e,`<button type="button" class="bk-row" ${here?'data-back':`data-go="${esc(key(x))}"`} aria-expanded="false"><b>${+q+1}</b><span><span class="t">${esc(t||'Question '+(+q+1))}${m?` <i class="bk-m">${m.k==='pic'?'Picture':m.k==='sound'?'Sound':'Clip'}</i>`:''}</span>${on?`<span class="v">${v?`${said||'Answered'} <i class="bk-in">${part?'Not finished':'In'}</i>`:here?'':o.hers?.(r,q)?'You wrote this one':'Not answered yet'}${here?`<i class="bk-here">${v?'On the screen now':'On the screen now, not answered yet'}</i>`:''}${f?`<em>${FLAG}Come back to this</em>`:''}</span>`:''}</span>${GO}</button>`);
    }
    if(e.dataset.on!=='1'){
      e.dataset.on='1';e.className='card_';e.h='';e.innerHTML=`<div class="bk-q"><b>${+q+1}</b><h4 tabindex="-1">${esc(t||'Question '+(+q+1))}</h4></div>${media(r,q)}${insides(r,q)}<div class="bk-a">${on?o.field(r,q,''):o.opts(r,q)?`<ol class="bk-o">${o.opts(r,q).map((c,i)=>`<li><b>${'ABCDEF'[i]}</b> ${esc(c)}</li>`).join('')}</ol>`:''}</div><div class="bk-b"></div>`;
    }
    const l=elsewhere(),i=l.findIndex(x=>key(x)===at),next=after(w);
    set(e.querySelector('.bk-b'),`${on?`<button type="button" data-flag aria-pressed="${f}">${FLAG}${f?'Coming back to this':'Come back to this'}</button>`:''}<span><button type="button" data-step="-1" ${i>0?'':'disabled'}>Previous</button>${on&&next?`<button type="button" class="solid" data-go="${esc(key(next))}">${blank(next)?'Next to finish':'Next to revisit'}</button>`:i<l.length-1?'<button type="button" data-step="1">Next</button>':''}${on&&!next&&v?'<button type="button" class="solid" data-back>Back to the quiz</button>':''}</span>`);
  }
  // The next question with something still to do after the one that is open, going round to the first
  function after(w=waits(items())){const l=items(),i=l.findIndex(x=>key(x)===at),k=x=>{const n=l.findIndex(y=>key(y)===key(x));return n>i?n:n+l.length};return w.filter(x=>key(x)!==at).sort((a,b)=>k(a)-k(b))[0]}
  function insides(r,q){
    const x=o.kin(r,q),k=o.kindAt(r,q),h=k?.html&&x?safe(()=>k.html(x.d,undefined,{...o.ctx(r,q),both:true,small:true}),''):'';
    return h?`<div class="bk-k kf" data-y="${esc(k.id)}">${h}</div>`:'';
  }
  const named=m=>m.k==='sound'?'Play the sound':'Play the clip';
  function media(r,q){
    const m=o.media(r,q),u=m&&o.src(m);if(!u)return'';
    return m.k==='pic'?`<figure><img src="${esc(u)}" alt="${esc(m.alt||`Picture ${+q+1}`)}"></figure>`:`<div class="bk-clip"><button type="button" data-play>${named(m)}</button></div>`;
  }
  // Answers to rounds that have closed
  function closed(now){
    const l=o.names().filter(n=>!now.includes(n.id)&&Object.keys(o.my()[n.id]||{}).length),j=o.joker();
    return`${j}${l.length?`<details ${now.length?'':'open'}><summary>Rounds that have closed</summary>${l.map(n=>`<section><h3>${esc(n.n)}</h3>${Object.keys(o.my()[n.id]).sort((a,b)=>a-b).map(q=>`<p class="done"><b>${+q+1}</b> ${o.text(n.id,q)?`${esc(o.text(n.id,q))} `:''}<strong>${mine(n.id,q)?o.said(n.id,q)||'Answered':'No answer'}</strong>${(h=>h?` <em class="bk-how ${h.k}">${h.i}${h.w}</em>`:'')(o.how?.(n.id,q))}</p>`).join('')}</section>`).join('')}</details>`:''}`;
  }
  let toastT;function tell(t){const n=box.querySelector('.bk-n');o.say(t);if(!n)return;clearTimeout(toastT);n.classList.add('shut');n.h='';n.textContent=t;toastT=setTimeout(()=>{n.classList.remove('shut');refresh()},5000)}
  // Brings the open question into view, and the keyboard to it where that doesn't bring one up on the screen
  function toCard(first,typing){
    const e=box.querySelector('.card_');if(e&&tv){const i=[...e.querySelectorAll('.bk-a :is(input,textarea)')].find(i=>QZ.pad.takes(i)&&i.offsetParent);if(i)o.letters(i)}if(!e){if(first&&o.keys())box.querySelector('.bk-row,.bk-x')?.focus();return}
    const y=e.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-box.querySelector('header').offsetHeight-8;box.scrollTop=Math.max(0,y);
    const i=e.querySelector('.bk-a input:not([type=file]):not([type=range]),.bk-a textarea'),b=[...e.querySelectorAll('.bk-a button,.bk-a input:not([type=file]),.bk-a [tabindex]')].find(b=>!b.disabled&&b.offsetParent);
    if(QZ.pad?.isOpen())return;if(typing&&i)i.focus({preventScroll:true});else if(tv||o.keys()||matchMedia('(hover:hover) and (pointer:fine)').matches)(i||b||e.querySelector('button'))?.focus({preventScroll:true});else e.querySelector('h4').focus({preventScroll:true});
  }
  function go(k,typing){o.flush();hush();at=k;refresh();toCard(false,typing)}
  function next(typing){const n=after();if(n)return go(key(n),typing);o.flush();document.activeElement?.blur();refresh();box.querySelector('.card_ .solid')?.focus({preventScroll:true})}
  function step(d){const l=elsewhere(),i=l.findIndex(x=>key(x)===at);if(l[i+d])go(key(l[i+d]))}
  function flag(r,q){const on=!flagged(r,q);o.answer('f-'+r,q,on?'1':'',true);o.say(on?'Marked to come back to':'No longer marked');o.changed()}

  // ---- Sounds and clips, on this device alone
  function hush(){if(!sound)return;const s=sound;sound=null;s.stop();const b=box.querySelector('.bk-clip');if(b){b.querySelector('video')?.remove();b.querySelector('button').textContent=s.name}}
  function play(b){
    if(sound)return hush();const [r,q]=at.split('/'),m=o.media(r,q),u=m&&o.src(m);if(!u)return;const name=named(m);
    if(o.noisy()){b.textContent='Wait for the one on the screen to finish';setTimeout(()=>{if(!sound&&b.isConnected)b.textContent=name},2500);return}
    const from=Math.max(0,+m.from||0),len=Math.max(0,+m.len||0),fail=()=>{hush();b.textContent='It didn’t play. Press to try again'};b.textContent='Stop';
    if(m.k!=='sound'&&o.appPlay){let on=true;sound={name,stop(){if(on)o.appStop();on=false}};return o.appPlay(u,w=>{if(w==='ended'){on=false;hush()}else if(w==='error'){on=false;fail()}},from,len)}
    const e=document.createElement(m.k==='sound'?'audio':'video');e.playsInline=true;e.muted=o.muted();if(m.k!=='sound')b.before(e);let odd=null,t=0;
    const me_=sound={name,stop(){clearTimeout(t);odd?.stop();e.pause();e.removeAttribute('src')}};e.onended=()=>{if(sound===me_)hush()};
    if(m.k==='sound'&&QZ.effects?.changed(m)){QZ.effects.play(e,u,m).then(h=>{if(sound!==me_)return h.stop();odd=h;h.mute(o.muted());h.done.then(()=>{if(sound===me_)hush()})}).catch(fail);return}
    e.src=u;if(from)e.currentTime=from;e.play().then(()=>{if(len)t=setTimeout(()=>{if(sound===me_)hush()},len*1000)}).catch(()=>{if(sound===me_)fail()});
  }
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.closest('.yin,.choose'))return;const d=b.dataset;
    if(b.matches('.bk-x')||d.back!==undefined)return close();
    if(d.go)return go(d.go);if(d.step)return step(+d.step);if(d.play!==undefined)return play(b);if(d.flag!==undefined)return flag(...at.split('/'));
  });
  // The countdown of the question on the screen, while this list covers it
  function tick(){
    const e=box.querySelector('.bk-now em');if(!e)return;const f=frame(),s=o.left(),on=s!==null,blank=on&&f.k==='q'&&!f.ans&&o.able()&&o.can(f.rid,f.i)&&!mine(f.rid,f.i),t=on?`${s?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'Time’s up'}${blank?', no answer yet':''}`:'';
    if(e.textContent!==t)e.textContent=t;e.classList.toggle('low',on&&s<=10);if(sound&&o.noisy()&&!o.appPlay)hush();
  }
  setInterval(()=>{if(isOpen())tick()},250);
  return{open,close,refresh,count,any,says,flag,flagged,shown,next,isOpen,FLAG};
};
