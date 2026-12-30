(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='1eb6b0dd97'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('1eb6b0dd97'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// How to join a quiz: a screen for a television, a page to print, and a message to send
{
const {esc}=QZ,HOME='https://griffquiz.com/';
// The address people type, without what a browser adds by itself. QUIZ_HOME, where a page has it, is the one to give them
const short=u=>u.replace(/^https?:\/\//,'').replace(/[?#].*$/,'').replace(/\/$/,'');
const site=()=>window.QUIZ_HOME||(/^https:/.test(location.protocol)&&!/^localhost|^127\./.test(location.hostname)?new URL('./',location.href).href.split(/[?#]/)[0].replace(/grifflix\/quizzes\/$/,'quizzes/'):HOME);
const link=(code,room)=>site()+(room?'?r='+room:'')+'#'+code;
const time=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(':','.').replace(/\s/,'');
const day=t=>new Date(t).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
// The clock's own name, so that people in other countries can work out theirs
const zone=t=>{try{return new Intl.DateTimeFormat('en-GB',{timeZoneName:'short'}).formatToParts(new Date(t)).find(p=>p.type==='timeZoneName').value.replace(/^(UTC|GMT[+]0)$/,'GMT')}catch{return''}};
const starts=t=>`${day(t)} at ${time(t)} ${zone(t)}`.trim();
// A short message for WhatsApp or an email
const message=(z,code)=>`${z.title||'Quiz'}${+z.when>Date.now()?`: ${starts(+z.when)}`:''}\n\nJoin here: ${link(code)}\n\n${z.answers==='phones'?z.cams?'Use a phone, a tablet or a laptop. You can see and hear everyone, and there’s nothing to install.':'Use a phone, a tablet or a laptop. There’s nothing to install.':'Open it on the biggest screen you have. There’s nothing to install.'}${z.answers==='paper'?' Bring a pen and paper.':''}\nIf it asks for a code, it’s ${code}.`;
const big=code=>`<b class="j-code" aria-label="${esc(code.split('').join(' '))}">${esc(code)}</b>`;
// Fills a screen: scan, or type the address and the code. o: title, when, answers
const screen=(code,o={})=>`<div class="j-in"><div class="j-qr">${QZ.qr(link(code))}</div><div class="j-words"><h1>${esc(o.title||'Join the quiz')}</h1><ol><li><i>1</i><span>Point a phone’s camera at the square${o.print?'':', and press the link'}</span></li><li class="j-or"><i>or</i><span>Go to <b>${esc(short(site()))}</b> and type the code</span></li><li><i>2</i><span>${o.sides?'Type your name':'Type a name for your team'}</span></li></ol><p>The code is</p>${big(code)}${+o.when>0&&o.when>Date.now()-36e5?`<p class="j-when">${esc(starts(+o.when))}</p>`:''}</div></div>`;
// The same on a television that shows a quiz to the room it is in, for somebody across the room. note: words under it. Who is in goes into .j-here
const tv=(code,o={})=>`<div class="j-in j-tv"><div class="j-qr">${QZ.qr(link(code,QZ.inRoom))}</div><div class="j-words"><h1>${esc(o.title||'Quiz')}</h1><p class="j-do">Point a phone’s camera at the square to play</p><p class="j-or_">or go to <b>${esc(short(site()))}</b> and type</p>${big(code)}<p class="j-note">${esc(String(o.note||'').trim())}</p><div class="j-here"></div></div></div>`;
const page=(z,code,print)=>`join.html${print?'?print=1':''}#${code}${encodeURIComponent(JSON.stringify({title:z.title,when:+z.when||0,theme:QZ.looks?.of?.(z)??z.theme,sides:z.sides&&z.sides!=='teams'?1:0}))}`;
// Everything for inviting people, in a dialog: the message, the page and the screen
function panel(dlg,z,code){
  const text=message(z,code),share=!!navigator.share&&matchMedia('(pointer:coarse)').matches;
  dlg.innerHTML=`<h2>Invite people</h2><label for="j-text">A message to send</label><textarea id="j-text" rows="8">${esc(text)}</textarea><div class="acts"><button type="button" id="j-copy" class="solid">Copy the message</button>${share?'<button type="button" id="j-share">Send it</button>':''}<button type="button" id="j-link">Copy only the link</button></div><div class="acts j-more"><a class="j-a" target="_blank" rel="noopener" href="${esc(page(z,code))}">How to join, for a big screen</a><a class="j-a" target="_blank" rel="noopener" href="${esc(page(z,code,true))}">A page to print</a></div><div class="acts"><button type="button" id="j-no">Close</button></div>`;
  const t=dlg.querySelector('#j-text'),copy=(b,what)=>async()=>{const was=b.textContent;try{await navigator.clipboard.writeText(what());b.textContent='Copied'}catch{t.value=what();t.focus();t.select();b.textContent='Copy it from the box'}setTimeout(()=>{b.textContent=was},3000)},on=i=>dlg.querySelector(i);
  on('#j-copy').onclick=copy(on('#j-copy'),()=>t.value);on('#j-link').onclick=copy(on('#j-link'),()=>link(code));if(share)on('#j-share').onclick=()=>navigator.share({text:t.value}).catch(()=>{});on('#j-no').onclick=()=>dlg.close();
  if(!dlg.open)dlg.showModal();on('#j-copy').focus();
}
QZ.join={link,site,short,message,screen,tv,panel,page,starts};
}
