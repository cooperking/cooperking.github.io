(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='78891dbf73'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('78891dbf73'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// On a player's page: what somebody sees while a quiz is locked, how they ask to come in, and what they see when the quizmaster has ended their visit
// p, what the page lends: {tv, game(), title(), name(), joined(), send(o), wipe(), again(), tell(words)}. game: it is a game with friends, which has nobody called a quizmaster. title: what the quiz is called. name: the person's name, if it is known. wipe: takes everything of the quiz off the page. again: opens the link again. tell: says it to a screen reader
{
const {esc}=QZ;
window.quizDoor=p=>{
  let e=null,now=null,late=false,soon,asking=false;
  const it=()=>p.game()?'The game is locked':'The quiz is locked',boss=()=>p.game()?'whoever started it':'the quizmaster';
  // What to show: heading, words, and whether there is a button to ask
  function words(d){
    if(late)return{h:it(),l:['You’ve been here a while. Press the button to go on waiting.'],late:true};
    if(d.out)return{h:p.game()?'You’ve been taken out of this game':'The quizmaster has ended your visit to this quiz',l:[d.asked?'You’ve asked to come back. This page opens by itself if they let you.':d.no?'You asked to come back, and they said no.':''],ask:d.ask&&!d.no&&'Ask to come back'};
    if(d.asked)return{h:it(),l:[`You’ve asked ${boss()}. This page opens by itself if they let you in.`]};
    if(d.no)return{h:it(),l:[`You asked ${boss()}, and they said no. If that’s a mistake, get in touch with them. This page opens by itself if they let you in.`]};
    return{h:it(),l:[d.full?'A lot of people are asking just now. Try again in a few minutes.':p.game()?`${d.on?'They’ve started, and there’s still room. ':''}Ask, and ${boss()} gets a message. One press lets you in.`:`Everyone it was waiting for is in. If that should include you, ask ${boss()}.`],ask:(d.ask||d.full)&&'Ask to come in'};
  }
  function draw(){
    const w=now?.wait?{h:'',l:['Opening the quiz…']}:words(now||{});if(!e){e=document.createElement('div');e.id='door';e.className='flow';document.body.append(e)}
    const typed=e.querySelector('input')?.value,h=`<p class="d-t">${esc(now?.t||p.title()||'')}</p>${w.h?`<h1 tabindex="-1">${esc(w.h)}</h1>`:''}${w.l.filter(Boolean).map(t=>`<p role="status">${esc(t)}</p>`).join('')}${w.ask?`<form>${p.tv?'':`<label for="d-n">Your name</label><input id="d-n" maxlength="30" autocomplete="name" enterkeyhint="send">`}<button class="solid">${w.ask}</button><p class="d-w" role="alert"></p></form>`:w.late?'<button type="button" class="solid" data-late>Go on waiting</button>':''}`;
    if(e.dataset.h===h)return;const at=e.contains(document.activeElement);e.dataset.h=h;e.innerHTML=h;document.body.classList.add('shut');
    const i=e.querySelector('input');if(i)i.value=typed??p.name();
    e.querySelector('form')?.addEventListener('submit',x=>{x.preventDefault();const n=p.tv?'A television':i.value.trim();if(!n){e.querySelector('.d-w').textContent='Type your name first, so they know who’s asking.';return i.focus()}asking=true;if(!p.tv)p.name(n);if(p.send({ask:n})===false)e.querySelector('.d-w').textContent='This page is reconnecting. Press it again in a moment.'});
    const b=e.querySelector('[data-late]');if(b)b.onclick=()=>{late=false;now={t:now?.t,wait:1};draw();p.again()};
    if(at||now?.out||p.tv)(p.tv&&e.querySelector('button')||e.querySelector('h1'))?.focus({preventScroll:true});p.tell([w.h,...w.l].filter(Boolean).join('. '));
  }
  return{
    get shut(){return!!e},
    // d: what the service says. null when this screen is in after all. m: the rest of that message
    hear(d,m={}){
      clearTimeout(soon);
      if(d===null){
        const was=asking;now=null;late=asking=false;document.body.classList.remove('shut');if(!e)return;
        // Somebody whose visit had ended starts the page again
        if(m.back||p.joined())return location.reload();
        e.remove();e=null;if(was){const s=document.createElement('p');s.id='u-say';s.setAttribute('role','status');s.textContent=p.game()?'You’ve been let in':'The quizmaster has let you in';document.querySelector('#u-say')?.remove();document.body.append(s);setTimeout(()=>s.remove(),6000)}return;
      }
      // Most screens are let in at once, and see nothing of this. One that is only reconnecting keeps what it was showing
      if(d.wait){if(p.joined()||now&&!now.wait)return;now=d;document.body.classList.add('shut');soon=setTimeout(draw,900);return}now=d;
      p.wipe();draw();
    },
    // The link has closed for good, and another page says why
    over(){clearTimeout(soon);e?.remove();e=null;document.body.classList.remove('shut')},
    // The service has let go of a screen that waited a long time
    late(){late=true;now||={};draw()}
  };
};
}
