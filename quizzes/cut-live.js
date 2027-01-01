(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='4c6811cc84'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('4c6811cc84'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A quiz with other people: a question with a few short choices is asked on a sheet that lies over the page's own. The page goes on underneath as it always has, and its buttons are what the pieces press
{
const $=i=>document.getElementById(i),root=$('root'),SIX=['#ffcb1f','#2f5bff','#ff5a3c','#1fc98a','#ff9ad5','#5a2fd6'].map(c=>[c,['#2f5bff','#5a2fd6'].includes(c)?'#fff':'#17122b']);
let A=null,host=null,key='',said=-1,told=false,no='',turn=0;
const plain=QZ.pieces.plain,rgb=c=>c.match(/\d+/g).slice(0,3).map(Number),near=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)<110,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// What can be asked like this: {t, l: the choices, b: their buttons}
function asked(){
  const f=QZ.now,q=root.querySelector('.q');if(!f||f.k!=='q'||!q||plain()||f.m&&(f.m.k!=='pic'||f.m.fx?.k||!QZ.picNow?.(f.m))||f.ans&&(f.ans.m||f.ans.am)||!f.t||f.phase==='show')return null;
  if(!f.y&&Array.isArray(f.o)&&f.o.length>1)return{t:f.t,l:f.o.map(String),b:[...root.querySelectorAll('.opts [data-v]')]};
  if(f.y==='number'&&f.d?.as==='slide'&&!f.m){const i=$('sheet').querySelector('.y-slide input[type=range]');return i||f.ans?{t:f.t,l:[],b:[],slide:i,low:true}:null}
  if(['truth','odd'].includes(f.y)){const sheet=$('sheet'),b=[...sheet.querySelectorAll('.y-opts .y-b')],l=f.y==='truth'?['True','False']:f.d?.o||[];if([...sheet.children].some(e=>e.offsetHeight&&!e.matches('#todo,.yin,#f-bar')))return null;return{t:f.t,l:l.map(String),b,low:true}}
  return null;
}
// The sheet goes from the top of the question down to what has to stay in sight. Returns whether there is room, and says in moved whether it is another place than before
let moved=false,since={k:'',at:0};
function place(h_){
  const r=root.getBoundingClientRect(),see=e=>e?.offsetHeight>7?e.getBoundingClientRect().top:1e9,flow=[...document.body.children].filter(e=>e!==root&&e.offsetHeight>7&&!['fixed','absolute'].includes(getComputedStyle(e).position)).map(see).filter(y=>y>r.top+40),foot=Math.min(innerHeight,r.bottom>r.top+40?1e9:innerHeight,see($('strip')),...(h_===hall&&document.body.classList.contains('tv')?[see($('scb'))]:[]),...flow,...(h_===host?[...root.querySelectorAll('.ans,em.mine')].map(see):[])),full=r.width>innerWidth-40;
  const t=Math.round(r.top),h=Math.round(foot-t);if(h<(told?150:240))return false;const l=full?0:r.left,w=full?innerWidth:r.width,k=[t,h,l,w].join();moved=h_._k!==k;h_._k=k;if(moved){const s=h_.style;s.top=t+'px';s.height=h+'px';s.left=l+'px';s.width=w+'px'}return true;
}
function drop(){const on=document.body.classList.contains('cutq_');A?.end();A=null;if(host)host.hidden=true;key='';said=-1;told=false;document.body.classList.remove('cutq_','told_','low_');if(on)dispatchEvent(new Event('uncut'))}
function sync(){
  const q=asked(),f=QZ.now;if(!q){if(key)drop();no='';return}
  const k=[f.rid,f.i,q.t,q.l.join('|')].join('/');if(k===no)return;
  if(k!==key){
    const again=key===''&&!!f.ans;drop();if(!host){host=document.createElement('div');host.id='cutq';host.setAttribute('aria-hidden','true');document.body.append(host)}host.hidden=false;host._k='';document.body.classList.add('cutq_');document.body.classList.toggle('low_',!!q.low);const none=()=>{host.hidden=true;if(since.k!==k)since={k,at:Date.now()};if(Date.now()-since.at>1500)no=k;else setTimeout(soon,160);document.body.classList.remove('cutq_','low_')};if(!place(host))return none();
    const c=getComputedStyle(document.body),ground=[c.getPropertyValue('--c').trim()||'#17122b',c.getPropertyValue('--t').trim()||'#fff'],g=document.createElement('i');g.style.color=ground[0];host.append(g);const at=rgb(getComputedStyle(g).color);g.remove();
    const six=SIX.filter(x=>!near(hex(x[0]),at)),cols=six.map((_,i)=>six[(i+turn)%six.length]);turn++;
    let pic=null;host.querySelector('.shot_')?.remove();if(f.m){pic=document.createElement('div');pic.className='shot_';const i=new Image();i.src=QZ.picNow(f.m);pic.append(i);host.append(pic)}
    if('slide'in q){const e=q.slide;A=e&&QZ.askSlide(host,{t:q.t,ground,col:cols[0],input:e,out:e.closest('.y-in').querySelector('.y-kout'),ends:[...e.closest('.y-slide').querySelectorAll('span')].map(x=>x.textContent.trim()),quick:!!f.timer,loose:true});if(!A)return none();key=k;return}
    A=QZ.askCut(host,{t:q.t,ground,cols,pic,opts:q.l.map((t,i)=>({t,el:q.b[i]||null})),loose:true,quick:!!f.timer,at_once:!!f.ans||!document.body.classList.contains('tv')&&(!q.b.length||q.b.some(b=>b.disabled)),top:0});if(!A)return none();key=k;
    if(!q.b.length)A.S.M.shut=true;
  }else if(place(host)&&moved)A.S.size(!told);
  if(A.slide){if(f.ans&&!told){told=true;document.body.classList.add('told_'),setTimeout(soon,60),setTimeout(soon,420);A.told(f.r?.t??String(f.ans.a||''),+f.r?.n)}return}
  q.l.forEach((_,i)=>{const c=A.S.cells.find(c=>c.key==='o'+i);if(c)c.el=q.b[i]||null});
  const p=q.b.findIndex(b=>b.getAttribute('aria-pressed')==='true');if(p!==said&&!f.ans){if(p>=0)A.mine(p);said=p}
  if(f.ans&&!told){
    const flat=t=>String(t??'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),w=q.l.findIndex(t=>flat(t)===flat(f.ans.a));if(w<0)return drop();told=true;A.S.size(false);A.win(w);document.body.classList.add('told_'),setTimeout(soon,60),setTimeout(soon,420)
  }
}
// ---- Before it starts: who is in, and what can be done, each with a piece. What is hardly ever wanted is behind one of them
let H=null,hall=null,more=false,last='';
const NAMES={send:'Send',start:'Start',telly:'TV',self:'Head start',swap:'Another game',near:'One room',far:'Different places',lock:'Lock',more:'More time',card:'Invitation'},HUES=['mint','rose','azure','coral','violet','sun'];
const dots3={k:3.6,draw(g){[0,1,2].forEach(i=>QZ.pieces.round(g,.6+i*1.2,.5,.3))}},square=e=>{const p=[...(e?.querySelectorAll('path')||[])].pop(),v=+(e?.getAttribute('viewBox')||'').split(' ')[2],o=+(e?.getAttribute('viewBox')||'').split(' ')[0]||0;if(!p||!v)return null;const d=new Path2D(p.getAttribute('d'));return{k:1,id:p.getAttribute('d').length,draw(g){g.scale(1/v,1/v);g.translate(-o,-o);g.fill(d)}}};
// A title, and the scores: everybody has as much of the sheet as they have points
const figure=n=>({k:n.length<2?1.25:n.length<3?1.05:.62*n.length,id:n,draw(g){const w=this.k,z=Math.min(.78/H.CAP,w*.96/H.wide(n));H.write(n,0,.5+z*H.CAP/2,z)}});
function page(){
  const f=QZ.now,bar=$('f-bar'),go=bar?.querySelector('[data-f=next]:not(:disabled)'),said=root.querySelector('.why_');if(f?.k==='title'&&!f.how&&f.next!==undefined&&f.h)return{l:[{key:'title',c:'azure',t:String(f.h),size:2},{key:'go',c:'sun',t:go?['Ready',QZ.steps.draw.go]:'Ready',el:go||null,size:go?1:.5}],w:[f.p,...(Array.isArray(f.rules)?f.rules:[])].filter(x=>typeof x==='string').join('. '),low:true};
  if((f?.k==='title'&&!f.how||f?.k==='card')&&f.h&&!($('sheet').offsetHeight>7)&&QZ.pieces.can(String(f.h)))return{l:[{key:'t'+f.h,c:HUES[Math.abs(Number.isInteger(f.c)?f.c:String(f.h).length)%6],t:String(f.h)}],w:[f.p,...(Array.isArray(f.rules)?f.rules:[])].filter(x=>typeof x==='string').join('. ')};
  if(f?.k!=='board'||!Array.isArray(f.rows)||f.rows.length<2||f.rows.length>12)return null;const l=f.rows.filter(x=>x.n).map(x=>({n:String(x.n),s:+x.s||0})),top=Math.max(...l.map(x=>x.s));if(!top||!l.every(x=>QZ.pieces.can(x.n)))return null;
  return{l:l.map(x=>({key:'n'+x.n,c:colour_(x.n),t:[x.n,figure(String(x.s))],size:.42+2*(x.s/top)**1.2})),w:f.h||'Scores'};
}
const seen_=[],colour_=n=>{let i=seen_.indexOf(n);if(i<0)i=seen_.push(n)-1;return HUES[i%6]};
function lobby(){
  const P=page(),h=root.querySelector('#hold:not(.joining)'),say=h?.querySelector('.say'),f=QZ.now,J=root.querySelector('#hold.joining .j-in');if(plain()||!say&&!P&&!J||plain()||f?.back||document.querySelector('#hold .until')||!$('join').hidden){if(hall)hall.hidden=true;last='';more=false;document.body.classList.remove('hall_','low_h');return}
  if(!hall){hall=document.createElement('div');hall.id='hall';hall.innerHTML='<p class="not_"></p>';document.body.append(hall)}const back_=hall.hidden;hall.hidden=false;if(back_&&H){H.cells=[];last=''}document.body.classList.add('hall_');document.body.classList.toggle('low_h',!!P?.low);if(!place(hall)){hall.hidden=true;document.body.classList.remove('hall_','low_h');return}document.body.classList.add('hall_');
  if(!H)H=QZ.pieces(hall,{loose:true});else if(moved)H.size(false);if(P)return put_(P.l,P.w);
  if(J){const code=[...J.querySelectorAll('.j-code i')].map(e=>e.textContent).join(''),q=square(J.querySelector('.j-qr svg')),in_=[...J.querySelectorAll('.j-here li')].map(e=>e.textContent.trim()).filter(Boolean),t=J.querySelector('h1')?.textContent.trim()||'';
    return put_([...(q?[{key:'qr',c:'white',t:[q],size:3}]:[]),{key:'code',c:'sun',t:[J.querySelector('.j-or_ b')?.textContent||'griffquiz.com',QZ.steps.draw.rings(H,code,'sun')],size:2.4},...(t&&QZ.pieces.can(t)?[{key:'t',c:'azure',t,size:1.3}]:[]),...in_.slice(0,14).map(n=>({key:'n'+n,c:colour_(n),t:QZ.pieces.can(n)?n:n.replace(/[^\x20-\x7e]/g,'').trim()||'…',size:.6})),...(in_.length>14?[{key:'and',c:'ink',t:`and ${in_.length-14} more`,size:.4}]:[])],[J.querySelector('.j-do')?.textContent,J.querySelector('.j-note')?.textContent].filter(Boolean).join('. '))}
  const D=QZ.steps.draw,act=[...say.querySelectorAll('button[data-f]:not(:disabled)')].filter(b=>b.offsetWidth||b.textContent),of=k=>act.find(b=>b.dataset.f===k),names=[...say.querySelectorAll('.meet li')].map(e=>[...e.childNodes].filter(n=>n.nodeType===3||n.nodeType===1&&!n.matches('b,button')).map(n=>n.textContent).join('').replace(/ *\(you\)/,'').trim()).filter(Boolean),code=/#([A-Z]{5})/.exec(location.hash)?.[1]||'';
  const start=of('start'),send=of('send'),alone=names.length<2,l=[],rest=act.filter(b=>!['send','start','out','let','no','back'].includes(b.dataset.f)&&!(b.dataset.f==='slow'||b.dataset.f==='usual')),slow=act.find(b=>['slow','usual'].includes(b.dataset.f)&&b.getAttribute('aria-pressed')==='false'),note=[...say.querySelectorAll('.f-note,.f-champ')].map(e=>e.textContent).join(' '),q=innerWidth>=900?square(h.querySelector('.scanme svg')):null;
  if(more&&(rest.length||slow)){
    l.push({key:'less',c:'ink',t:'Back',size:.6});rest.forEach((b,i)=>l.push({key:'b'+b.dataset.f,c:HUES[i%6],t:NAMES[b.dataset.f]||b.textContent.trim(),el:b}));if(slow)l.push({key:'slow',c:'white',t:slow.dataset.f==='slow'?'Usual pace':'No rush',el:slow});
  }else{
    more=false;if(q)l.push({key:'qr',c:'white',t:[q],size:1.6});if(send)l.push({key:'send',c:'sun',t:['Send',D.rings(H,code,'sun')],el:send,size:alone?1.8:1});if(start)l.push({key:'start',c:'coral',t:alone?'Start alone':['Start',D.go],el:start,size:alone?.8:1.9});if(!act.length)l.push({key:'in',c:'sun',t:f?.title||'You’re in',size:1.5});
    names.slice(0,10).forEach(n=>l.push({key:'n'+n,c:colour_(n),t:QZ.pieces.can(n)?n:n.replace(/[^\x20-\x7e]/g,'').trim()||'…',size:.75}));if(!$('scb').hidden&&!document.body.classList.contains('tv')&&getComputedStyle($('scb')).display!=='none')l.push({key:'snd',c:'ink',t:'Test your sound',el:$('scb'),size:.55});if(names.length>10)l.push({key:'and',c:'ink',t:`and ${names.length-10} more`,size:.5});if(rest.length||slow)l.push({key:'more',c:'ink',t:[dots3],size:.5});
  }
  put_(l,[say.querySelector('.sub')?.textContent,note].filter(Boolean).join(' '));
}
// Cuts the sheet into these, with a few words at its head
function put_(l,w){
  const e=hall.querySelector('p');if(e.textContent!==w)e.textContent=w;const top_=QZ.steps.rows(l.length,H.H>H.W*1.05).reduce((b,p,i,q)=>p[1]+p[0]*.1<q[b][1]+q[b][0]*.1?i:b,0);e.style.color=H.hue(l[top_].c)[1];const top=w?e.offsetHeight+20:0,k=JSON.stringify([l.map(o=>[o.key,o.t,o.size,o.c]),top,hall._k]);
  for(const o of l){const c=H.by(o.key);if(c)c.el=o.el}if(k===last)return;last=k;const homes=QZ.steps.rows(l.length,H.H>H.W*1.05),y=top/H.H*.6;
  H.M={room:[{x:0,y:0,w:H.W,h:top}],lift(c){if(c.key==='more'||c.key==='less'){more=c.key==='more';last='';soon();return}if(c.el)c.el.click()}};H.scene(l.map((o,i)=>({...o,home:[homes[i][0],y+homes[i][1]*(1-y)]})),4.5,!H.cells.length);
}
// A question that has less room than its letters need has smaller ones
// The answer to a typed question is as large as there is room for. Where there isn't room for all of it with the question, the answer gets smaller, then the names of whoever had it right go, and last how many they were
const LESS_=['only-best','only-count','no-tally','close_'],great=()=>{
  const a=root.querySelector('#stage>.q.given:not(.kind,.pick,.pic)~.ans'),b=a?.querySelector(':scope>b'),h=root.querySelector('#stage>.q.given h2');if(!b||!h||!a.offsetHeight)return;const st=a.parentNode,c=a.classList,q=h.closest('.q');
  // Where things are once they have come to rest: they can be on their way
  const y=e=>{let t=0;for(;e;e=e.offsetParent)t+=e.offsetTop;return t},end=e=>y(e)+e.offsetHeight;
  const over=()=>{const last=[...st.children].filter(e=>e.offsetHeight>7).pop();if(!last)return false;return end(last)>end(st)+1||h.offsetHeight>7&&(end(h)>y(a)+1||y(h)<Math.max(y(st),y(q))-1)||b.scrollWidth>a.clientWidth-parseFloat(getComputedStyle(a).paddingLeft)*2+1};
  const t=[b.textContent,innerWidth,innerHeight].join(),k=[b.textContent,st.clientHeight,st.clientWidth,parseInt(getComputedStyle(h).fontSize)].join();if(a._k===k&&!over()&&a._s===a.style.getPropertyValue("--a_")||(a._n=(a._t===t?a._n||0:0)+1)>12)return;a._t=t;
  let s=1;const to=n=>{for(;s>n&&over();){s*=.93;a.style.setProperty('--a_',s)}return!over()},fresh=()=>{s=1;a.style.setProperty('--a_',1)};c.remove(...LESS_);fresh();
  const low=document.body.classList.contains('tv')?.34:.5;if(!to(low)){let on=false;if(low<.5){c.add('close_');fresh();on=to(low);if(!on)c.remove('close_')}if(!on)for(const l of LESS_.slice(0,2)){if(!a.querySelector(l==='only-best'?'.gots .quick':'.gots,.got u+u'))continue;c.remove(...LESS_);c.add(l);fresh();if(to(low)){on=true;break}}if(!on&&!to(.34)){c.add('close_');if(!to(.3))c.add('no-tally')}}
  a._k=k;a._s=a.style.getPropertyValue("--a_")};
const fits=()=>{const h=root.querySelector('.q:not(.pick,.pic,.told,.given,.f-out) h2');if(!h||document.body.classList.contains('tv')||document.body.classList.contains('cutq_'))return;const q=h.closest('.q'),k=[h.textContent,root.clientHeight,root.clientWidth].join();if(h._k===k)return;h.style.removeProperty('font-size');const has=q.getBoundingClientRect(),c=getComputedStyle(q),room=Math.min(root.clientHeight,has.height)-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom);let s=parseFloat(getComputedStyle(h).fontSize);for(let i=0;i<16&&s>18&&(h.offsetHeight>room||h.scrollWidth>h.clientWidth+1);i++){s*=.94;h.style.setProperty('font-size',s+'px','important')}h._k=k};
let due=0,was_='';const tones=()=>{const c=getComputedStyle(document.body).getPropertyValue('--c').trim();if(c&&c!==was_){was_=c;QZ.hues(c)}},soon=()=>{cancelAnimationFrame(due);due=requestAnimationFrame(()=>{tones();sync();lobby();fits();great()})};
for(const e of['root','sheet','strip'].map($))new MutationObserver(soon).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-pressed','disabled','hidden']});addEventListener('resize',soon);new ResizeObserver(soon).observe(root);
}
