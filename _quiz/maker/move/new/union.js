(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='504a517ee8'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('504a517ee8'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// What brings players together, on their own page: the invitation, a question to pass the time, asking for a team, what everyone knew between them, and what is kept
{
const $=i=>document.getElementById(i),{esc}=QZ,TVS=typeof TV!=='undefined'&&TV;
// Two choices each. A quiz uses five of them, picked by its code, so everyone has the same ones
const ICE=[['The last slice of pizza','Take it','Offer it round'],['On a plane','The window','The aisle'],['A film you’ve seen ten times','Watch it again','Never again'],['Jam and cream on a scone','Jam first','Cream first'],['At a party','The dance floor','The kitchen'],['Biscuits','Dunk them','Keep them dry'],['A cold swimming pool','Jump in','One toe at a time'],['Flat-pack furniture','Read the instructions','Guess'],['Early or late','First to arrive','Last to arrive'],['Crisps','Salt and vinegar','Cheese and onion'],['A spider in the bath','Rescue it','Leave the house'],['Roast potatoes','Three is plenty','Three is a start'],['Losing at a board game','Shake hands','Demand a rematch'],['The best pet','Cats','Dogs'],['Holidays','By the sea','Up a mountain'],['Pineapple on pizza','Yes','Certainly not'],['Socks in bed','On','Off'],['Tidy or not','A place for everything','I know where it is'],['Phone calls','Lovely','Send a message'],['Getting lost','Ask someone','Walk faster'],['Superpower','Flying','Being invisible'],['Leftovers','For breakfast','Never'],['Karaoke','First up','Not without a mask'],['An hour to spare','A walk','A nap']];
const COME=16;
// p: what the players' page lends: {store,code(),frame(),me(),joined(),person(),send(o),enter(),preview}
window.quizUnion=p=>{
  let about=null,guests=[],ice=[],page=null,asking=false,may,nextBy='',offered=false,made=null,known=false,inn=false,shut=false,helper=null;
  const mineId=()=>{let k=p.store.get('quiz-guest');if(!/^[a-z0-9]{16}$/.test(k||'')){k=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>'abcdefghijklmnopqrstuvwxyz234567'[x%32]).join('');p.store.set('quiz-guest',k)}return k};
  // The number a device gives is different for each quiz
  let own='';const id=()=>{if(!own){own=mineId();const c=p.code();own=[...own].map((x,i)=>'abcdefghijklmnopqrstuvwxyz234567'['abcdefghijklmnopqrstuvwxyz234567'.indexOf(x)+c.charCodeAt(i%5)*(i+3)&31]).join('')}return own};
  const picks=()=>p.store.get(`quiz-ice-${p.code()}`)||{},coming=()=>p.store.get(`quiz-coming-${p.code()}`)||'';
  const set=()=>{const c=p.code();let n=[...c].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7);const l=[...ICE],out=[];while(out.length<5){n=(n*1103515245+12345)%2147483648;out.push(l.splice(n%l.length,1)[0])}return out};
  const names=l=>l.length<3?l.join(' and '):l.length<5?`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`:`${l.slice(0,3).join(', ')} and ${l.length-3} more`;
  const chip=n=>`<li><b aria-hidden="true">${esc(n.replace(/^the /i,'').slice(0,1).toUpperCase())}</b>${esc(n)}</li>`;
  const myName=()=>coming()||p.person()||p.me()?.n||'';
  // The name of anyone but this person
  const others=l=>{const k=l.findIndex(n=>n.toLowerCase()===myName().toLowerCase());return l.filter((_,i)=>i!==k)};

  // ---- A question to pass the time
  let seen=-1;
  function twin(){const m=picks(),t={};set().forEach((_,q)=>{if(m[q]===undefined)return;for(const n of others(ice[q]?.[m[q]]||[]))t[n]=(t[n]||0)+1});const b=Object.entries(t).sort((a,b)=>b[1]-a[1])[0];return b?`You and ${b[0]} agree on ${b[1]} of the 5.`:'Nobody agrees with you yet. More people may turn up.'}
  function iceHtml(){
    const l=set(),m=picks(),done=Object.keys(m).length;let q=seen>=0?seen:l.findIndex((_,i)=>m[i]===undefined);if(q<0)return`<p class="u-q">${esc(twin())}</p>`;
    const [t,...o]=l[q],mine=m[q],a=ice[q]||[[],[]],all=a[0].length+a[1].length;
    if(TVS)return'';
    return `<p class="u-n">While we wait: ${q+1} of 5</p><p class="u-q">${esc(t)}</p><div class="u-two" role="group" aria-label="${esc(t)}">${o.map((x,i)=>{const w=others(a[i]);return`<button type="button" data-ice="${q}/${i}" aria-pressed="${mine===i}"><span>${esc(x)}</span>${mine===undefined?'':`<small>${esc(mine===i?w.length?`You, ${names(w)}`.replace(/^You, ([^,]+)$/,'You and $1'):'You':w.length?names(w):'Nobody yet')}</small>`}</button>`}).join('')}</div>${mine===undefined?`<p class="u-s">${all?`${all} ${all===1?'person has':'people have'} chosen. Pick one to see who.`:'Pick one. Everyone sees who chose what.'}</p>`:`<button type="button" class="u-next" data-next>${done<5?'Next':'Who agrees with you?'}</button>`}`;
  }
  function choose(q,v){const m=picks();m[q]=v;p.store.set(`quiz-ice-${p.code()}`,m);seen=q;p.send({party:{id:id(),ice:[q,v]}});QZ.fx?.('pop');draw()}
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ice]');if(b){const[q,v]=b.dataset.ice.split('/').map(Number);return choose(q,v)}if(e.target.closest?.('.u-ice [data-next]')){const m=picks(),i=set().findIndex((_,i)=>m[i]===undefined);seen=-1;draw();if(i<0){const q=document.querySelector('.u-ice .u-q');if(q){q.tabIndex=-1;q.focus()}}else document.querySelector('.u-ice [data-ice]')?.focus()}});

  // ---- The invitation: when it is, who's coming, and a place in the calendar
  const far=()=>!!about?.wait&&!p.starting?.()&&!about.on&&about.when-Date.now()>30*60000&&(!p.frame()||p.frame().k==='hold'&&!p.frame().back);
  const when=ms=>new Date(ms).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(/:(\d\d)/,'.$1').replace(/ (am|pm)$/,'$1').replace(/(\d) (?=[A-Z])/,'$1\u00a0');
  const zone=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g,' ')}catch{return''}};
  const away=ms=>{const day=t=>new Date(t).setHours(0,0,0,0),d=Math.round((day(ms)-day(Date.now()))/864e5),m=Math.round((ms-Date.now())/60000);return d>1?`In ${d} days`:d===1?'Tomorrow':m>90?`In ${Math.round(m/60)} hours`:`In ${m} minutes`};
  function invite(){
    const on=!p.preview&&!TVS&&!p.joined()&&!shut&&far();let e=$('invite');const over=ended();document.body.classList.toggle('u-on',on||over);
    if(!on){e?.remove();if(inn&&!p.joined()){inn=false}return false}
    inn=true;if(!e){e=document.createElement('div');e.id='invite';e.className='flow';e.innerHTML='<p class="i-by"></p><h1></h1><p class="i-when"></p><p class="i-zone"></p><form><label for="iname">Your name</label><div><input id="iname" maxlength="30" autocomplete="name" enterkeyhint="done"><button class="solid">I’ll be there</button></div></form><div class="i-mine"><p>Anybody else who opens this link before the day sees the invitation, and can say that they’re coming.</p><div class="row"><button type="button" class="solid" data-i="in">Go in now</button><a class="btn" data-i="run">Open the controls</a><button type="button" data-i="send">Send this to someone</button></div></div><div class="i-yes"><p role="status"></p><div class="row"><button type="button" class="solid" data-i="cal">Add it to my calendar</button><button type="button" data-i="send">Send this to someone</button></div></div><div class="i-who"></div><div class="u-ice"></div><p class="i-foot"><button type="button" data-i="in">Go in now</button><button type="button" data-i="no">I can’t come after all</button></p><p class="i-small">Names show only to people with this link, and go two days after the quiz.</p><p class="i-foot"><a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>';
      $('join').before(e);e.querySelector('input').value=p.person();
      e.querySelector('form').onsubmit=x=>{x.preventDefault();const i=$('iname'),n=i.value.trim();if(!n)return i.focus();p.store.set(`quiz-coming-${p.code()}`,n);p.store.set('quiz-name',n);QZ.lately?.note({code:p.code(),at:Date.now(),t:about.t,when:about.when,look:about.look});p.send({party:{id:id(),coming:n}});QZ.fx?.('tada');draw();e.querySelector('.i-yes p').tabIndex=-1;e.querySelector('.i-yes p').focus()};
      e.onclick=x=>{const b=x.target.closest('[data-i]'),k=b?.dataset.i;if(k==='in'){shut=true;invite();p.lobby();$('in')?.focus()}else if(k==='no'){p.send({party:{id:id(),coming:''}});p.store.set(`quiz-coming-${p.code()}`,'');p.store.set(`quiz-ice-${p.code()}`,{});seen=-1;draw();$('iname').focus()}else if(k==='cal')calendar(b);else if(k==='send')send(b)};
      help().catch(()=>{});
    }
    const y=coming();const mine_=p.maker?.()||'';e.classList.toggle('mine',!!mine_);if(mine_)e.querySelector('[data-i=run]').href=`run.html#${p.code()}-${mine_}`;e.querySelector('.i-by').textContent=mine_?'Your quiz':about.me?`${about.me} has invited you to`:'You’re invited to';e.querySelector('h1').textContent=about.t||'A quiz';e.querySelector('.i-when').textContent=when(about.when);
    e.querySelector('.i-zone').textContent=`${zone()?`${zone()} time. `:''}${away(about.when)}.`;
    e.querySelector('form').hidden=!!y||!!mine_;e.querySelector('.i-mine').hidden=!mine_||!!y;e.querySelector('.i-yes').hidden=!y;const s=e.querySelector('.i-yes p'),t=`See you there, ${y}. This same link opens the quiz.`;if(s.textContent!==t)s.textContent=t;e.querySelector('[data-i=no]').hidden=!y;
    const w=e.querySelector('.i-who'),h=guests.length?`<h2>${guests.length===1?'One person is coming':`${guests.length} people are coming`}</h2><ul>${guests.slice(0,COME).map(chip).join('')}${guests.length>COME?`<li>and ${guests.length-COME} more</li>`:''}</ul>`:`<h2>${mine_?'Nobody has said yes yet.':'Nobody has said yes yet. Someone has to be first.'}</h2>`;if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h}
    // The question waits until there is a name to put beside the answer
    fill(e.querySelector('.u-ice'),y?iceHtml():'');return true;
  }
  // ---- A quiz that has been played: who won, the way to its results, a way in for anyone who wants one, and the way home. On a device of whoever made it, the results open from the controls until they have a page, and it can be played again
  let gone=false;
  const results=()=>`evenings.html#${esc(page.group)}${page.id?'/'+esc(page.id):''}`;
  function ended(){
    const d=about?.done,on=!!d&&!p.preview&&!TVS&&!p.joined()&&!gone;let e=$('ended');if(!on){e?.remove();return false}
    if(!e){e=document.createElement('div');e.id='ended';e.className='flow';$('join').before(e);e.onclick=x=>{if(!x.target.closest('[data-i=in]'))return;gone=true;invite();p.lobby?.();$('in')?.focus()}}
    const day=new Date(d.at).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',...(Date.now()-d.at>150*864e5?{year:'numeric'}:{})}).replace(',',''),w=d.w||[];
    const L=QZ.lately,own=L?.of(p.code()),you=L?.did(own?.done?.you),won=/^you (won|shared)/.test(you||''),key=p.maker?.()||'';
    const h=`<p class="i-by">${new Date(d.at).toDateString()===new Date().toDateString()?'Played today':`Played on ${esc(day)}`}</p><h1>${esc(about.t||'Quiz')}</h1>${you||key?'':'<p class="i-when">This quiz is over</p>'}${you?`<p class="i-when">${esc(L.person()||own.done.you.n)}, ${esc(you)}</p>`:''}${w.length&&!won?`<p class="${you?'i-by':'i-when'}">${esc(QZ.typed.some(w))} won</p>`:''}<div class="i-do">${page||key?`<a class="solid" href="${page?results():`run.html?results=1#${esc(p.code())}-${esc(key)}`}">See the results</a>${key?`<a href="home.html?again=${esc(p.code())}">Play it again</a>`:''}`:''}${d.any?`<a class="${page?'':'solid'}" href="any.html#${esc(p.code())}">Missed it? Play it on your own</a>`:''}</div>${page||key?'':`<p>Its results aren’t on a page yet. ${esc(about.me||'Whoever ran it')} can put them up.</p>`}${L?.next(d.next||about.next)||''}<p class="i-foot"><button type="button" data-i="in">Go in, to talk or look round</button><a href="./">Home</a><a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>`;
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}return true;
  }
  // The part of the editor's own code that writes calendar files and passes messages on
  const help=()=>helper||=(async()=>{if(!QZ.make){await new Promise((y,n)=>{const s=document.createElement('script');s.src='making.js'+(document.querySelector('script[src^="play.js"]')?.getAttribute('src').replace(/^[^?]*/,'')||'');s.onload=y;s.onerror=()=>{helper=null;s.remove();n(new Error('load'))};document.head.append(s)})}return QZ.make})();
  const link=()=>QZ.home()+'#'+p.code(),quiz=()=>({title:about.t,when:about.when,rounds:[]});
  const saying=(b,t)=>{const was=b.dataset.was||=b.textContent;b.textContent=t;setTimeout(()=>{b.textContent=was},3000)};
  async function calendar(b){
    try{const M=await help(),f=new Blob([M.calendar(quiz(),link(),p.code())],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=`${about.t.replace(/[^\w ]+/g,'').trim()||'Quiz'}.ics`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);saying(b,'Open the file to add it')}catch{saying(b,'That didn’t work. Try again')}
  }
  async function send(b){try{const M=await help(),o=await M.send(M.invite(quiz(),link(),p.code()));if(o)saying(b,o==='copied'?'Copied. Paste it to them':'Sent')}catch{saying(b,'That didn’t work. Try again')}}
  // Puts something in a box without losing which button was being used
  function fill(box,h){if(box.dataset.h===h)return;const at=box.contains(document.activeElement)&&document.activeElement.dataset.ice;box.dataset.h=h;box.innerHTML=h;box.hidden=!h;if(at)box.querySelector(`[data-ice="${at}"]`)?.focus()}

  // ---- The holding page: the same question, in the jokes' place until all five are answered
  function hold(){
    // Whoever is in already is told so in the heading, and what they wait for under it
    const w=document.querySelector('#root>#wait');if(w){let d=document.querySelector('#root>.say');if(!d){d=document.createElement('div');d.className='say u-wait';d.append(document.createElement('p'));w.after(d)}const t=`${about?.when>Date.now()?`It starts on ${when(about.when)}. `:p.joined()&&p.me()?`${about?.me?`${about.me} hasn’t`:'The quizmaster hasn’t'} started it yet. `:''}This page opens by itself.`,l=d.querySelector('p');if(l.textContent!==t)l.textContent=t}
    const s=document.querySelector('#root #hold .say,#root>.u-wait');if(!s||!about?.wait||p.preview||!p.joined()||p.frame()?.back)return;
    let e=s.querySelector('.u-ice');if(!e){e=document.createElement('div');e.className='u-ice';const j=s.querySelector('.joke');if(j)j.after(e);else s.append(e)}
    const all=set().every((_,q)=>picks()[q]!==undefined)&&seen<0,h=TVS?tvHtml():all?'':myName()?iceHtml():'';fill(e,h);s.classList.toggle('u-asking',!!h);$('hold')?.classList.toggle('asking',!!h)
  }
  // A television shows how people have chosen, and someone with a phone does the choosing
  function tvHtml(){const l=set(),q=l.map((_,i)=>i).filter(i=>(ice[i]?.[0].length||0)+(ice[i]?.[1].length||0));if(!q.length)return'';const i=q[Math.floor(Date.now()/9000)%q.length];return`<p class="u-q">${esc(l[i][0])}</p><div class="u-two">${[0,1].map(k=>`<div><span>${esc(l[i][k+1])}</span><small>${esc(ice[i][k].length?names(ice[i][k]):'Nobody yet')}</small></div>`).join('')}</div>`}
  if(TVS)setInterval(hold,3000);

  // ---- After the results: the evening's page, what may go on it, and the next quiz
  // Three things at most: the results (a picture of them until their page is up), staying to talk or something else to play, and the way home. The rest is under More
  function after(){
    const last=p.frame()?.k==='board'&&!!p.frame().last&&p.joined()&&!p.preview,box=$('after'),me=p.me(),out=(i,on)=>{const b=$(i);if(b)b.hidden=!on};let e=$('u-after');
    const ask=last&&asking&&!!me&&may===undefined,code=TVS&&!!page&&!ask;
    out('mnext',last&&!TVS&&!!about&&!!me&&!offered&&!nextBy&&!made);out('moff',last&&!!page&&!!me&&may===1);out('msave',last&&!TVS&&!!page);
    box.classList.toggle('u-asking',ask);box.classList.toggle('u-has',last&&!!page);box.classList.toggle('u-made',last&&!!made);
    if(!last||TVS&&!ask&&!code){e?.remove();return}
    // Someone who can't make quizzes yet isn't sent to a page that turns them away
    if($('own'))$('own').hidden=$('own').hidden||!TVS&&!$('stay').hidden||!!about&&$('own').getAttribute('href')==='./';
    if(!e){e=document.createElement('div');e.id='u-after';box.prepend(e);e.onclick=x=>{const k=x.target.closest('[data-u]')?.dataset.u;if(k)agree(k==='yes')}}
    const who=about?.me||'The quizmaster',alone=p.frame()?.sides==='people';
    const h=ask?`<div class="u-ask" role="group" aria-label="Your answers on the results page"><p><b>${esc(who)} is putting up the results</b>, on a page for everyone with its link. Can ${alone?'your':`${esc(me.n)}’${/s$/i.test(me.n)?'':'s'}`} funniest wrong answers, drawings and photos go on it too?</p><div class="row"><button type="button" class="solid" data-u="yes">${alone?'Yes, use mine':'Yes, use ours'}</button><button type="button" data-u="no">${alone?'Only my score':'Only our score'}</button></div></div>`
      :code?`<a class="u-page u-res" href="${results().replace('#',/[?&]tv=/.test(location.search)?'?tv=1#':'#')}">See the results</a>`:`${page?`<a class="u-page u-res" href="${results()}" target="_blank" rel="noopener">See the results</a>`:''}${made?`<a class="u-page" href="home.html?group=${esc(made.group)}#in=${esc(made.token)}" target="_blank" rel="noopener">Make the next quiz</a>`:''}`;
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;if(ask&&TVS)e.querySelector('button').focus()}
  }
  function agree(yes){may=yes?1:0;p.send({party:{may:yes}});after()}
  for(const [i,f] of [['mnext',()=>{offered=true;p.send({party:{next:true}});after();say(`You’ve offered to make the next one. ${about?.me||'The quizmaster'} hands it to you from the controls.`)}],['moff',()=>{agree(false);say('They’re off the results page. Your score stays.')}],['msave',()=>$('save').click()]])if($(i))$(i).onclick=f;

  // ---- On your own? A button beside joining that also asks the quizmaster for a team
  function alone(){
    let b=$('u-alone');const f=p.frame(),q=f||about||{},on=about&&!TVS&&!$('team').hidden&&!p.me()&&!!q.phones&&!['people','mix'].includes(q.sides);
    if(!on){b?.remove();return}
    if(!b){b=document.createElement('button');b.id='u-alone';b.type='button';b.textContent='On your own? Join and ask for a team';$('watch').before(b);b.onclick=()=>{const n=$('tname').value.trim()||p.person();if(!n){$('tm').textContent='Type your own name, then press this again.';$('tname').focus();return}p.store.set('quiz-name',n.slice(0,30));$('tname').value=n;lone=true;($('in2').hidden?$('in'):$('in2')).click()}}
  }
  let lone=false,mates=null,toast=0;
  // A line that comes and goes by itself, with a button when there is something to do about it. low: it begins above the foot, and not at the top. It never lies over anything that can be pressed: it takes the nearest place that is free, moves when something to press comes up under it, and waits unseen while there is no room. Its time counts from when it is first seen, and after half a minute without room it is dropped, or as soon as another question has come, which it wasn't about
  const PRESS='button,input,textarea,select,summary,a[href],[role=button],[role=application]',EDGE=8,NO_ROOM=30000;let placing=0;
  // What can be pressed on the screen as it is, from its top to its bottom. The pictures of a call can lie under a line
  // A choice that fills a band of the screen can be pressed anywhere in it, so only its letter and its words are kept clear
  function words(b,r){const l=[...b.querySelectorAll('b,span')].map(x=>x.getBoundingClientRect()).filter(x=>x.height),t=Math.min(...l.map(x=>x.top))-6,d=Math.max(...l.map(x=>x.bottom))+6;return l.length&&r.height>d-t+40?{top:t,bottom:d,left:r.left,right:r.right,width:r.width,height:d-t}:r}
  function presses(e){
    const o=[],w=innerWidth,h=innerHeight;for(const b of document.querySelectorAll(PRESS)){
      if(e.contains(b)||b.disabled||b.closest('#faces,[hidden]'))continue;const r=b.getBoundingClientRect(),x=Math.max(r.left,0)+Math.min(r.right,w),y=Math.max(r.top,0)+Math.min(r.bottom,h);if(r.width<2||r.height<2||r.bottom<=1||r.top>=h-1||r.right<=1||r.left>=w-1)continue;
      const top=document.elementsFromPoint(x/2,y/2).find(t=>!e.contains(t));if(top&&(b.contains(top)||top.contains(b)&&top.closest('label')))o.push(b.matches('.opts.choose>*')?words(b,r):r);
    }return o;
  }
  // The place for a line that is this high and wide: where it is, at the top, above the foot, or in the nearest gap, off the names of who is here, at the top or before the start, and off the words of a question about joining a team, when there is such a place, where it covers the least of what is written. null: there is none, or the controls are open, which have buttons and words of their own everywhere
  function room(e,low){
    if(document.body.classList.contains('ctl'))return null;
    const h=e.offsetHeight,w=e.offsetWidth/2,mid=innerWidth/2,s=$('strip')?.getBoundingClientRect(),end=(s?.height&&s.top>innerHeight/2?s.top-12:innerHeight-14)-h,near=r=>r.height>0&&r.right>mid-w&&r.left<mid+w,press=presses(e).filter(near),at=q=>[...document.querySelectorAll(q)].map(x=>x.getBoundingClientRect()).filter(near),heads=at('#root :is(h1,h2),#lead .top'),names=at('#herenow,#root .meet li,#wants p'),texts=at('#root :is(p,li):not(.meet li),#lead [data-s],#todo,#sheet:not([hidden]),#root .q .n');
    const was=e.dataset.y===undefined?NaN:+e.dataset.y,first=low?[end,14]:[14,end],kb=document.body.classList.contains('kb'),all=[...press,...names,...heads,...texts],on=(r,y)=>Math.max(0,Math.min(r.bottom,y+h+2)-Math.max(r.top,y-2))*Math.min(r.width,2*w);
    // How much of what is written a line covers there: a heading and whoever leads the scores count three times
    const hides=y=>heads.reduce((n,r)=>n+3*on(r,y),0)+texts.reduce((n,r)=>n+on(r,y),0),ys=[was,...first,...all.flatMap(r=>[r.top-h-EDGE,r.bottom+EDGE]).sort((a,b)=>Math.abs(a-first[0])-Math.abs(b-first[0]))].filter(y=>y>=EDGE&&y<=end);
    // With a keyboard on the screen there is room for the question and its box and no more, so the headings count like buttons
    for(const l of kb?[[...press,...heads]]:[[...press,...names],press]){
      const free=ys.filter(y=>l.every(r=>!on(r,y)));if(free.length)return free.reduce((a,y)=>hides(y)<hides(a)-1?y:a);
    }return null;
  }
  function say(t,b,go,low){
    let e=$('u-say');if(!e){e=document.createElement('p');e.id='u-say';e.setAttribute('role','status');document.body.append(e)}
    e.classList.toggle('low',!!low);delete e.dataset.y;e.style.visibility='hidden';e.textContent=t;if(b){const x=document.createElement('button');x.type='button';x.textContent=b;x.onclick=()=>{e.hidden=true;go()};e.append(x)}e.hidden=false;clearTimeout(toast);clearInterval(placing);
    const on=()=>{const f=p.frame?.()||{};return f.rid+'/'+f.i},about_=on(),since=Date.now();let seen=false;const put=()=>{
      if(!seen&&on()!==about_)e.hidden=true;if(e.hidden)return clearInterval(placing);const y=room(e,low);
      if(y===null){e.style.visibility='hidden';delete e.dataset.y;if(!seen&&Date.now()-since>NO_ROOM)e.hidden=true;return}
      if(e.dataset.y!==String(y)){e.dataset.y=y;e.style.top=y+'px';e.style.bottom='auto'}if(e.style.visibility){e.style.visibility='';if(!seen){seen=true;toast=setTimeout(()=>{e.hidden=true},b?low?9000:14000:7000)}}
    };put();placing=setInterval(put,200);
  }
  // One with a button closes when anything is opened over the page
  const opened=new MutationObserver(l=>{const e=$('u-say');if(e&&!e.hidden&&e.querySelector('button')&&l.some(m=>!m.target.hidden))e.hidden=true});
  for(const i of ['ms','menu','tray','chat','howdo','sc','cs','call'])if($(i))opened.observe($(i),{attributes:true,attributeFilter:['hidden']});

  // Somebody has pressed Leave
  function left(b){const n=String(b?.n||'');if(n&&p.joined()&&!['intro','win','hal'].includes(p.frame()?.k)){folk?.delete(n);say(`${n} ${/ (and|&) /i.test(n)?'have':'has'} gone. Goodbye!`)}}
  // ---- Coming in after the start: hello by name, where the quiz has got to, the score, what can still be answered, and what became of asking for a team
  let folk=null,waves=[],teams=[],askT=0;
  const called=x=>x.n||teams.find(t=>t.id===x.team)?.n||'',self=()=>[p.person(),p.me()?.n].filter(Boolean).map(n=>n.toLowerCase());
  function welcome(){
    const f=p.frame(),me=p.me();if(!f||!me||p.preview||$('hello'))return;const e=document.createElement('div');e.id='hello';e.className='flow';e.setAttribute('role','dialog');e.setAttribute('aria-labelledby','h-hi');
    e.innerHTML='<h1 id="h-hi"></h1><p class="u-hw"></p><p class="u-ht" role="status"></p><div class="u-hs"></div><p class="u-ho" role="status"></p><p class="u-hl"></p><div class="row"><button type="button" class="solid" data-h="go">Right, let’s play</button><button type="button" data-h="back">Answer the earlier ones first</button></div>';
    e.onclick=x=>{const k=x.target.closest('[data-h]')?.dataset.h;if(k){e.remove();if(k==='back')p.back();else p.settled?.()}};document.body.append(e);greet();e.querySelector('.solid').focus({preventScroll:true});
  }
  let told_='';
  // What there still is for somebody who has just come in. Nothing is promised where the page can't know it: in the last round, between its questions and its answers
  const ahead=(f,s)=>{
    const answers=f.k==='title'&&/ answers$/.test(f.p||'');if(f.phones===false||f.open?.length||f.k==='eg'||f.k==='title'&&!answers||!s.n)return'You can answer from here on.';
    // names: the rounds that have begun. The answers to one can come after others have been asked
    if(Math.max(s.n,(f.names||[]).filter(x=>!/^b-/.test(x.id)).length)<s.of)return'You can answer as soon as there’s a new question.';return answers||['card','board','win'].includes(f.k)?'The questions are over, and you’re in time for the scores.':'';
  };
  function greet(){
    const e=$('hello');if(!e)return;const f=p.frame()||{},s=f.sofar||{},put=(c,h)=>{const x=e.querySelector(c);if(x.dataset.h!==h){x.dataset.h=h;x.innerHTML=h;x.hidden=!h}},top=p.place().top,n=p.left(),l=(folk?[...folk]:[]).filter(n=>!self().includes(n.toLowerCase()));
    e.querySelector('h1').textContent=`Hello, ${p.person()||p.me()?.n||'you'}`;
    put('.u-hw',s.n?`You’ve come in at round ${s.n} of ${s.of}${top?`: <b>${esc(top)}</b>`:''}. ${ahead(f,s)}`:`The quiz has started. ${ahead(f,s)}`);
    put('.u-ht',told_);put('.u-hs',s.l?.length?`<h2>The score so far</h2><ol>${s.l.slice(0,5).map(([n,s])=>`<li><span>${esc(n)}</span><b>${+s}</b></li>`).join('')}</ol>`:'');
    put('.u-ho',waves.length?`Hello from <b>${esc(names(waves))}</b>.`:l.length?`Here too: <b>${esc(names(l))}</b>. They know you’ve arrived.`:'');
    put('.u-hl',n?`${n===1?'One question':`${n} questions`} from earlier can still be answered.`:'');e.querySelector('[data-h=back]').hidden=!n;
  }
  // Everyone hears who has just come in, and can say hello to them. nobody: what somebody is called whose name is hidden on this page
  function arrived(l){
    const now=l.map(called).filter(Boolean);if(!folk){folk=new Set(now);return}const new_=[...new Set(now)].filter(n=>!folk.has(n)&&!self().includes(n.toLowerCase())&&n!==p.nobody);now.forEach(n=>folk.add(n));greet();
    if(!new_.length||!p.joined()||p.frame()?.k==='hold'||['intro','win','hal'].includes(p.frame()?.k)||mates&&l.some(x=>x.team===mates.id&&new_.includes(called(x))))return;
    // A television that says how to join names them there
    if(!document.querySelector('#hold.joining'))say(`${names(new_)} ${new_.length>1||/ (and|&) /i.test(new_[0])?'have':'has'} joined the quiz`,...(p.me()?['Say hello',()=>{for(const n of new_)p.send({wave:n})}]:[]));
  }
  function waved(w){const n=String(w?.n||'');if(!n||!self().includes(String(w.to||'').toLowerCase()))return;if(!waves.includes(n))waves.push(n);if($('hello'))greet();else say(`Hello from ${n}`);QZ.fx?.('pop')}
  // What has become of asking for a team. It is said when it is asked, when it is answered, and after a minute without an answer
  function team_(k){
    clearTimeout(askT);const pick=['Choose a team',()=>p.choose()];
    if(k==='asked'){told_='The quizmaster has been told that you’d like a team. Play as you are until then.';askT=setTimeout(()=>team_('late'),60000);if($('hello'))greet();else say(told_)}
    else if(k==='no'){told_='The quizmaster has left you playing as you are. You can still choose a team yourself.';if($('hello'))greet();else say(told_,...pick)}
    else if(k==='late'){told_='No word yet about a team. Play as you are, or choose one yourself.';if($('hello'))greet();else say(told_,...pick)}
    else told_='';
  }
  // Says who has just come into this team, and nothing about the people who were in it already
  function joined(l){const me=p.me();if(!me||!p.joined())return void(mates=null);const now=l.filter(x=>x.n&&x.team===me.id).map(x=>x.n),is=mates?.id===me.id;if(is){const new_=now.filter(n=>!mates.l.includes(n)&&n!==p.person());if(new_.length&&(p.frame()?.sides||about?.sides)!=='people')say(`${names(new_)} ${new_.length>1?'have':'has'} joined your team`)}mates={id:me.id,l:is?[...new Set([...mates.l,...now])]:now}}
  // This team's name is kept on this device for the next time the same group plays
  async function remember(){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('group:'+page.group)),g=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,12);if(p.me())p.store.set('quiz-group-'+g,p.me().n)}catch{}}
  function draw(){invite();hold();after()}
  setInterval(()=>{if($('invite')||inn)invite()},20000);
  known=!!p.store.get(`quiz-team-${p.code()}`)?.id;
  return{
    draw,alone,after,say,invited:invite,when:()=>+about?.when||0,page:()=>page,asks:()=>asking&&!!p.me()&&may===undefined,title:()=>about?.t||'',look:()=>about?.look,
    // How the quiz is played, before its first screen has come
    // Under the quiz's name, before joining: whose it is, as the invitation has it, and how far it has got. Never who is in it
    whose(){if(!about)return[];const f=p.frame(),s=f?.sofar,on=f?f.k!=='hold'||!!f.back:!!about.on;return[about.me&&`A quiz with ${about.me}.`,f?.k==='board'&&f.last?'It has got to the final scores.':on?`It has begun${s?.of>1?`: round ${+s.n} of ${+s.of}`:''}.`:'It hasn’t begun yet.'].filter(Boolean)},
    sort:()=>about?.sides?{phones:about.phones,cams:about.cams,sides:about.sides}:null,
    // The team this device was in the last time this group played
    before:()=>about?.g&&p.store.get('quiz-group-'+about.g)||'',
    hear(m){
      if(m.about){about=m.about;asking=!!m.asking;if(!p.frame()&&!p.preview)QZ.wear(about.look)}if(m.guests)guests=m.guests.filter(x=>typeof x==='string');if(m.ice)ice=m.ice;if('page'in m)page=m.page;if('asking'in m)asking=!!m.asking;if('mine_may'in m)may=m.mine_may;if(m.nextby){nextBy=m.nextby;if(!made&&!m.make&&p.joined()&&!p.preview)say(`${nextBy} is making the next one`)}if(m.make){made=m.make;say('The next quiz is yours to make')}if(m.cleared){page=null;if(about)delete about.done;asking=false;may=undefined;nextBy='';offered=false}
      if(m.page)remember();
      if(m.team&&about?.g)p.store.set('quiz-group-'+about.g,m.team.n);
      if(m.teams)teams=m.teams;if(Array.isArray(m.people)){arrived(m.people);joined(m.people)}if(m.wave)waved(m.wave);if(m.bye)left(m.bye);if(m.lone==='no')team_('no');if(m.side){clearTimeout(askT);told_='';$('hello')?.remove()}
      if(m.team&&lone){lone=false;p.send({party:{lone:true}});team_('asked')}
      if(m.team&&p.joined()&&!known&&p.frame()&&!document.body.classList.contains('friends')&&!['hold','board','win','intro'].includes(p.frame().k)){if(p.frame().sides==='mix')say('The quiz has started. You’re in, and you can answer from here on.');else setTimeout(welcome)}if(m.team)known=true;if($('hello')&&m.frame)setTimeout(greet);
      if(['about','guests','ice','page','asking','mine_may','nextby','make','cleared'].some(k=>k in m))draw();
    }
  };
};
}
