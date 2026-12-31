(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='5b298d30a1'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('5b298d30a1'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A television worked by a remote: letters and figures on the page that the arrows and OK type with, for any box, and what every arrow press does.
// QZ.pad.open() puts them up for one box at a time, with what is typed shown once, right above them. A keyboard, or the TV's own with its microphone, types into the same box
{
const make=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e},key=(k,t,c='')=>{const b=make('button',c);b.type='button';b.dataset.k=k;b.textContent=t;return b};
// The kinds of figures a box can ask for in its data-pad: the keys beside the ten figures, what can be chosen, the centuries, and how many figures fit
const FIGURES={number:{more:['.','−'],most:12},money:{more:['.'],most:12},count:{most:6},year:{pick:['AD','BC'],ages:['20','19','18','17'],most:5},clock:{pick:['am','pm'],most:4},long:{most:5},text:{more:[':','.'],most:12}};
const kindOf=i=>i.dataset.pad||(i.type==='time'?'clock':/numeric/.test(i.inputMode)?'count':/decimal/.test(i.inputMode)?'number':'words');
// What a box of figures holds, apart from what is chosen beside them
const parts=(v,k)=>{const l=FIGURES[k]?.pick||[],p=l.find(p=>new RegExp(p+'\\s*$','i').test(v))||'';return{n:p?v.replace(new RegExp('\\s*'+p+'\\s*$','i'),''):v,p}};
const joined=(n,p,k)=>!n?'':k==='year'?p==='BC'?`${n} BC`:n:n+p;
const time=n=>{const d=n.replace(/\D/g,'');return d.length<3?d:`${d.slice(0,-2)}:${d.slice(-2)}`};
// What one key does to the words or figures in a box. fresh: a whole word has just been put in, so a letter starts the next one
function after_(v,k,set,most=12000,fresh=false){
  if(set==='code')return k==='back'?v.slice(0,-1):(v.length>4?'':v)+k;
  if(FIGURES[set]&&set!=='text'){
    const f=FIGURES[set],{n,p}=parts(v,set);if(f.pick?.includes(k))return joined(n,k,set);if(k.length===3)return joined(k.slice(0,2)+(n.length===4?n.slice(2):''),p,set);
    const timed=set==='clock'||set==='long';if(k==='back')return n?joined(timed?time(n.replace(/\D/g,'').slice(0,-1)):n.slice(0,-1),n.length>1?p:'',set):'';
    if(k==='−')return n[0]==='-'?n.slice(1):'-'+n;if(k==='.'&&n.includes('.')||n.replace(/\D/g,'').length>=f.most)return v;return joined(timed?time(n+k):n+k,p,set);
  }
  if(k==='back')return v.slice(0,-1);if(v.length>=most)return v;
  if(k===' ')return v&&!v.endsWith(' ')?v+' ':v;
  if(fresh)v+=' ';return v+(!v||/[ \-]$/.test(v)?k.toUpperCase():k.toLowerCase());
}
// ---- Whole words that begin with what is typed: the names of the people here, then the list in words.js. Nothing about the question is looked at
let asked=false;const list=()=>{if(QZ.words||asked)return;asked=true;const s=document.createElement('script');s.src='v/5b298d30a1/words.js?v=5b298d30a1';s.onload=()=>show();s.onerror=()=>{asked=false;s.remove()};document.head.append(s)};
const SMALL=/^(of|the|and|in|a|on|with|da|de|le|by)$/,LOUD=/^(bbc|nasa|et|u2)$/,titled=t=>t.split(' ').map((w,i)=>LOUD.test(w)?w.toUpperCase():i&&SMALL.test(w)?w:w.replace(/^.|-./g,c=>c.toUpperCase())).join(' ');
const bare=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'');
let flat_=null;const flat=()=>flat_||=!QZ.words?null:[...QZ.words.flatMap(l=>l.map((t,i)=>({t,b:bare(t),i}))).reduce((m,x)=>{const y=m.get(x.b);if(!y||y.i>x.i)m.set(x.b,x);return m},new Map()).values()];
const FIRST=()=>(QZ.words||[]).filter(l=>['john','mary','mum'].includes(l[0])).flat().map(titled);
function words(v,names=[],n=3,only=false){
  const all=bare(v),last=all.slice(all.lastIndexOf(' ')+1),out=[],add=(t,from)=>{if(out.length<n&&bare(v.slice(0,from)+t)!==all.trim()&&!out.some(o=>bare(o.t)===bare(t)))out.push({t,from})};if(!all.trim())return out;
  for(const t of names)if(bare(t).startsWith(all))add(t,0);for(const t of names)if(last&&bare(t).startsWith(last))add(t,v.length-last.length);
  if(all.length<2||only)return out;const l=flat()||[],worth=(x,k)=>x.i*.4-Math.min(6,x.b.length-k)*1.5+(x.b.includes(' ')?9:0);
  const ranked=k=>k.length<2?[]:l.filter(x=>x.b.startsWith(k)&&x.b!==k).sort((a,b)=>worth(a,k.length)-worth(b,k.length));
  if(all.includes(' '))for(const x of ranked(all).slice(0,n))add(titled(x.t),0);for(const x of ranked(last).slice(0,n+1))add(titled(x.t),v.length-last.length);
  return out;
}
// ---- The keys. set: 'code' for the letters of a code, 'words', or one of FIGURES. o: {done words on the last button, back whether letters can be gone back to, own whether the TV's own keyboard has a key, skip words on a button that goes on to the next question}
function board(set,o={}){
  const fig=!!FIGURES[set],e=make('div',`pad pad-${set==='code'?'code':fig?'figures':'words'}`);e.setAttribute('role','group');e.setAttribute('aria-label',fig?'Figures':'Letters');
  const put=(b,r,c,w=1)=>{b.style.gridArea=`${r}/${c}/auto/span ${w}`;e.append(b);return b};
  if(set==='code'){e.style.setProperty('--cols',7);e.append(...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(k=>key(k,k)),key('back','Delete','wide'));return e}
  if(fig){
    const f=FIGURES[set],m=f.more||[],x=f.ages?5:4;[...'123456789'].forEach((k,i)=>put(key(k,k),(i/3|0)+1,i%3+1));put(key('0','0'),4,2);const last=(b,n)=>{b.style.gridArea=`1/${n}/span 4/auto`;e.append(b)};if(m[0])put(key(m[0],m[0]),4,1);if(m[1])put(key(m[1],m[1]),4,3);
    if(f.ages){e.classList.add('pad-year');f.ages.forEach((k,i)=>put(key(k+'_',k+'__'),i+1,4))}
    if(f.pick){const g=make('div','pad-pick');g.setAttribute('role','group');g.setAttribute('aria-label',set==='year'?'Before or after the year 1':'Morning or afternoon');g.append(...f.pick.map(k=>key(k,k,'side')));put(g,1,x+1)}
    if(o.back)put(key('abc','A B C','side'),1,x+1);put(key('back','Delete','side'),2,x+1);if(o.skip)put(key('skip',o.skip,'side'),3,x+1);if(o.done)last(key('done',o.done,'go side'),x);return e;
  }
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((k,i)=>put(key(k,k),(i>>3)+1,i%8+1));put(key(' ','Space','mid'),4,3,2);put(key('back','Delete','mid'),4,5,2);put(key('123','1 2 3','mid'),4,7,2);
  if(o.done){const b=key('done',o.done,'go side');b.style.gridArea=`1/9/span ${4-!!o.own-!!o.skip}/auto`;e.append(b)}if(o.skip)put(key('skip',o.skip,'side'),o.own?3:4,9);return e;
}
// Three buttons for whole words
const offers=()=>{const e=make('div','pad-offer');e.append(...[0,1,2].map(()=>key('word','','word')));for(const b of e.children)b.hidden=true;return e};
// Words and hidden are only written where they are different: every page looks again at what has the highlight after each change
const put_=(e,t)=>{if(e.textContent!==t)e.textContent=t},hide_=(e,on)=>{if(e.hidden!==on)e.hidden=on};
// Puts the whole words that go with what is typed on their buttons
function offer(e,v,names,on,only){
  const l=on?words(v,names,3,only):[];e.querySelectorAll('.word').forEach((b,i)=>{const w=l[i];hide_(b,!w);if(w){put_(b,w.t);b.dataset.from=w.from;b.title=w.t;b.classList.toggle('long',w.t.length>11)}});
}
// Keys that stay on a page, for one box that is always there: a code, or a name, where first names are offered
function keys(i,done,press){
  const set=i.dataset.pad==='code'?'code':'words',box_=make('div','pad-stay');let s=set,e,fresh=false;const say=set==='code'?null:offers(),most=i.maxLength>0?i.maxLength:12000;
  const draw=k=>{e=board(s,{done,back:true});box_.replaceChildren(...say?[say]:[],e);if(k)e.querySelector(`[data-k="${k}"]`)?.focus();fit()},fit=()=>{if(say)offer(say,i.value,FIRST(),s==='words',true)};
  const put=v=>{i.value=v;ours=true;i.dispatchEvent(new Event('input',{bubbles:true}));ours=false;fit()};
  box_.addEventListener('click',x=>{const b=x.target.closest('[data-k]'),k=b?.dataset.k;if(!k)return;x.stopPropagation();if(k==='done')return press();if(k==='123'){s='text';return draw('5')}if(k==='abc'){s='words';return draw('A')}if(k==='word'){put(i.value.slice(0,+b.dataset.from)+b.textContent);fresh=true;return e.querySelector('.go')?.focus()}put(after_(i.value,k,s,most,fresh&&k!=='back'&&k!==' '));fresh=false});
  i.addEventListener('input',()=>{if(!ours)fit()});if(set!=='code')list();draw();return box_;
}
// ---- One box at a time, in the quiz. now: {find() the box on the page, name() words above it, done() the last button, finish(box, whether there is anything in it), over whether a page covers the quiz, before what they go in front of, names(), offer, figures}
let now=null,box=null,ours=false,fresh=false,hold=0,last=0,typedBy='';
const native=()=>!!window.QUIZTV?.keyboard||/Tizen|Web0S|BRAVIA|Android TV|Google ?TV|\bAFT[A-Z0-9]/i.test(navigator.userAgent);
// A television brings up its own keyboard over the page as soon as a box that can be typed in has the highlight, and keeps the press of OK for itself. So there a box is only to be read, until the TV's keyboard is asked for or somebody types on a real one. own() asks for it, for the box that has the highlight
let given=null;
const give=i=>{if(i&&'held'in i.dataset){i.readOnly=false;delete i.dataset.held}given=i};
const own=()=>{const i=document.activeElement;if(takes(i)&&'held'in i.dataset){i.blur();give(i);i.focus({preventScroll:true})}try{window.QUIZTV?.keyboard?.()}catch{}};
if(document.body.classList.contains('tv')){
  document.addEventListener('focusin',e=>{const i=e.target;if(i===given||!takes(i))return;given=null;if(!i.readOnly){i.readOnly=true;i.dataset.held=''}},true);
  document.addEventListener('focusout',e=>{if(e.target===given)given=null},true);
  addEventListener('keydown',e=>{const i=e.target;if(i?.dataset&&'held'in i.dataset&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key.length===1||e.key==='Backspace'))give(i)},true);
  // OK on a box that nothing on the page has letters for
  addEventListener('keydown',e=>{const i=e.target;if(!e.defaultPrevented&&(e.key==='Enter'||e.keyCode===23)&&!e.repeat&&i?.dataset&&'held'in i.dataset){e.preventDefault();own()}});
}
const at=()=>{const i=now?.find();return i?.isConnected?i:null},$q=s=>box?.querySelector(s);
function open(o,wait=0){
  shut();now=o;const i=at();if(!i){now=null;return false}const k=kindOf(i);now.set=k!=='words'?k:o.figures&&/^[\d.:]*$/.test(i.value)?'text':'words';
  box=make('div');box.id='pad';box.setAttribute('role','dialog');box.setAttribute('aria-label','Your answer');box.innerHTML='<div class="pad-top"><p class="pad-of"></p><div class="pad-box"><div class="pad-text"><span></span><b></b><i></i><span></span></div><em role="status"></em><input autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div></div>';if(now.set==='words'&&now.offer!==false)$q('.pad-top').classList.add('two'),$q('.pad-top').append(offers());
  box.addEventListener('click',press);$q('input').inputMode=k==='words'||k==='clock'?'text':'decimal';$q('input').setAttribute('aria-label',i.getAttribute('aria-label')||'Your answer');
  box.classList.toggle('over',!!o.over);box.append(make('div'));if(o.over)document.body.append(box);else o.before.before(box);document.body.classList.add('padded');document.body.classList.toggle('pad-over',!!o.over);list();
  {const f=first_();if(f)f.style.visibility=''}draw();if(wait)still(wait);start();return true;
}
// For a moment after they come up by themselves the letters take no presses, so that one meant for something else isn't typed
function still(ms){hold=Date.now()+ms;box?.classList.add('wait');setTimeout(()=>{if(Date.now()>=hold-20)box?.classList.remove('wait')},ms)}
function draw(k){
  const e=board(now.set,{done:'Done',back:kindOf(at())==='words',own:native(),skip:now.skip});if(native()){const b=key('own','TV keyboard','side pad-own');b.style.gridArea=FIGURES[now.set]?`4/${now.set==='year'?6:5}`:'4/9';e.append(b)}box.lastElementChild.replaceWith(e);show();if(k)$q(`[data-k="${k}"]`)?.focus();
}
// What the page says over the box for whoever was first to buzz. It stands over the letters while they are up, and goes when the answer does
const first_=()=>{const i=at();return i?.closest('#sheet')?document.querySelector('#sheet .b-first'):null};
// The highlight starts on Done when there is an answer already, so that a press too many changes nothing. An answer that was left half typed is gone on with
function start(){(at()?.value.trim()&&!now.unfinished?$q('[data-k=done]'):$q(FIGURES[now.set]?FIGURES[now.set].ages?'[data-k="19_"]':'[data-k="5"]':'[data-k=L]'))?.focus({preventScroll:true})}
function show(){
  const i=at();if(!box||!i)return;const v=i.value,k=now.set,p=FIGURES[k]?.pick,c=p&&parts(v,k).p,b=$q('.pad-box b'),n=now.name?.()||first_()?.textContent||'',d=$q('[data-k=done]'),t=now.done?.(v.trim())||(v.trim()?'Done':'Skip');
  if(b.textContent!==v){b.textContent=v;$q('.pad-text').scrollLeft=1e6}if($q('input')!==document.activeElement||$q('input').value!==v)$q('input').value=v;
  const [pre,,,post]=$q('.pad-text').children;put_(pre,i.dataset.pre||'');put_(post,i.dataset.post||'');const of=$q('.pad-of');put_(of,n);hide_(of,!n);
  if(p)for(const x of $q('.pad-pick').children)x.setAttribute('aria-pressed',c?x.dataset.k===c:k==='year'&&x.dataset.k==='AD');put_(d,t);d.classList.toggle('none',!v.trim());
  if($q('.pad-offer'))offer($q('.pad-offer'),v,now.names?.()||[],k==='words');
}
// What has become of the answer: 'In', 'Sending' and so on, beside the box
function state(i,c,w){if(!box||at()!==i)return;const e=$q('em');if(e.textContent!==w||e.className!==c){e.className=c;e.textContent=w;$q('.pad-text').scrollLeft=1e6}}
function write(v,how){const i=at();if(!i)return shut();i.value=v;last=Date.now();typedBy=how;ours=true;i.dispatchEvent(new Event('input',{bubbles:true}));ours=false;show()}
function press(x){
  const b=x.target.closest('[data-k]'),k=b?.dataset.k;if(!k)return;x.stopPropagation();type(k,b);
}
function type(k,b){
  const i=at();if(!i)return shut();if(k==='done')return finish();if(k==='skip'){const o=shut();return o?.now.skipped?.()}if(k==='own'){$q('input').focus({preventScroll:true});return own()}
  if(k==='123'||k==='abc'){now.set=k==='abc'?'words':'text';return draw(k==='abc'?'L':'5')}
  if(k==='word'){write(i.value.slice(0,+b.dataset.from)+b.textContent,'word');fresh=true;return $q('[data-k=done]').focus({preventScroll:true})}
  const f=fresh&&k!==' '&&k!=='back';write(after_(i.value,k,now.set,i.maxLength>0?i.maxLength:12000,f),'key');fresh=false;
  // After a century the figures come next. A year or a time that is all there goes on to what is left to choose, and then to the last button
  if(k.length===3&&k[2]==='_')return $q('[data-k="5"]').focus({preventScroll:true});const p=FIGURES[now.set]?.pick;if(p&&(p.includes(k)||/\d/.test(k)&&full()))ahead().focus({preventScroll:true});
}
document.addEventListener('input',e=>{if(ours||!box)return;if(e.target===$q('input'))write(e.target.value,'own');else if(e.target===at())show()});
// Takes the letters away. Gives back the box they were for and how long ago the last key was
const full=()=>{const {n}=parts(at()?.value||'',now.set),d=n.replace(/\D/g,'');return d.length===4||now.set==='clock'&&d.length===3&&+d.slice(0,2)>23};
// The next thing to press beside the figures: a choice that hasn't been made, or the last button
const ahead=()=>{const p=$q('.pad-pick');return p&&now.set==='clock'&&!p.querySelector('[aria-pressed=true]')?p.lastChild:$q('[data-k=done]')};
function shut(){
  if(!box)return null;const o={i:at(),now,ago:Date.now()-last,by:typedBy};box.remove();box=now=null;fresh=false;hold=0;last=0;typedBy='';document.body.classList.remove('padded','pad-over','pad-alone');return o;
}
function finish(){const f=first_(),o=shut();if(f&&o?.i)f.style.visibility='hidden';if(o?.i)o.now.finish?.(o.i,!!o.i.value.trim())}
// Whether the box they are for is still there to be typed in
function check(){if(!box)return false;if(!at())return false;show();return true}
// For a page with one question and no quiz round it: OK in a box brings the letters up over the page, and the arrows keep to them. o: then() what has the highlight afterwards, last(box, what is in it) the last button's words, ended(box, whether there is anything in it) true when it has seen to what comes next, skip() the words on the button for the next question and skipped() what that does
let wired=false,bring_=null;
function lone(boxes,o={}){
  if(wired)return;wired=true;
  bring_=(i,wait)=>{
    const n=[...document.querySelectorAll(boxes)].indexOf(i),find=()=>document.querySelectorAll(boxes)[n],adds=/^(enter|go)$/.test(i.enterKeyHint);if(n<0)return false;i.classList.toggle('pad-src',kindOf(i)==='words'&&document.querySelectorAll(boxes).length===1);
    // A box that takes one thing after another keeps its letters until nothing more is typed
    const up=w=>{open({find,over:true,offer:o.offer?.()!==false,figures:o.figures?.(),name:()=>'',done:v=>adds?v?'Add it':'Done':o.last?.(find(),v)||'Done',skip:o.skip?.(),skipped:o.skipped,finish(i,has){if(has&&adds){i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));const b=find();if(b&&!b.value&&!b.disabled)return up()}if(!adds&&o.ended?.(i,has))return;(o.then?.(i)||i).focus()}},w);document.documentElement.style.setProperty('--padh',box.offsetHeight+'px')};up(wait);return true;
  };
  document.addEventListener('keydown',e=>{
    const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};if(!document.body.classList.contains('tv'))return;
    if(box){const a=document.activeElement;if(/^Arrow/.test(e.key)){stop();(box.contains(a)&&a.tagName!=='INPUT'?move(a,e.key):null)?.focus({preventScroll:true});if(!box.contains(document.activeElement)||a.tagName==='INPUT')start()}else if(e.key==='Escape'){stop();shut()?.i?.focus()}return}
    if(e.key!=='Enter'||!e.isTrusted||!takes(e.target)||!e.target.matches(boxes)||e.target===given&&e.target.value)return;stop();bring_(e.target);
  },true);
  document.addEventListener('click',e=>{if(!box&&document.body.classList.contains('tv')&&takes(e.target)&&e.target.matches(boxes)&&e.target!==given)bring_(e.target)});
}
// Whether a box takes words
const takes=i=>!!i&&(i.tagName==='TEXTAREA'||i.tagName==='INPUT'&&!['range','checkbox','radio','file','button','submit','hidden'].includes(i.type));
// Presses on a remote or a keyboard while the letters are up
document.addEventListener('keydown',e=>{
  if(!box||e.altKey||e.ctrlKey||e.metaKey)return;const stop=()=>{e.preventDefault();e.stopImmediatePropagation()},in_=e.target===$q('input'),ok=e.key==='Enter'||e.keyCode===23;
  if(ok&&(e.repeat||Date.now()<hold))return stop();if(in_||ok&&typedBy==='board'){if(ok){stop();finish()}return}
  // Enter ends what a keyboard has typed, until an arrow goes back to the letters on the page
  if(/^Arrow/.test(e.key)&&typedBy==='board')typedBy='key';
  if(e.key==='Backspace'){stop();return type('back')}if(e.key===' '&&typedBy==='board'){stop();return type(' ')}
  if(e.key.length===1&&e.key!==' '){stop();if(e.repeat||Date.now()<hold)return;const k=e.key==='-'&&FIGURES[now.set]?'−':e.key;if(FIGURES[now.set]&&now.set!=='text'&&!/[\d.−]/.test(k)){const p=FIGURES[now.set].pick?.find(p=>p[0].toLowerCase()===k.toLowerCase());return p?type(p):undefined}type(k);typedBy='board'}
},true);
// Which key an arrow goes to: the next one in line with this one, and past the last one round to the other end. row: how high up the last press was, so that a tall key goes back to the row it was reached from
let row=0;
function move(from,k){
  const modal=!!box?.contains(from),e=modal?box:from.closest('.pad-stay');if(!e)return null;
  const mid=b=>{const r=b.getBoundingClientRect();return{b,x:(r.left+r.right)/2,y:(r.top+r.bottom)/2,l:r.left,r:r.right,t:r.top,d:r.bottom,h:r.height}},all=[...e.querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent&&b!==from).map(mid),me=mid(from),s=k==='ArrowRight'||k==='ArrowDown'?1:-1,least=(l,f)=>l.reduce((a,b)=>a&&f(a)<=f(b)?a:b,null);
  const tall=me.h>1.5*Math.min(...all.map(b=>b.h),me.h);if(!tall)row=me.y;let to;
  if(k==='ArrowLeft'||k==='ArrowRight'){
    const line=all.filter(b=>Math.min(b.d,me.d)-Math.max(b.t,me.t)>Math.min(b.h,me.h)*.3),on=line.filter(b=>(b.x-me.x)*s>4),near=b=>Math.abs(b.y-row)*.01;if(!on.length&&!modal)return null;
    to=on.length?least(on,b=>Math.round((s>0?b.l-me.r:me.l-b.r)/12)+near(b)):least(line,b=>Math.round((s>0?b.l:-b.r)/12)+near(b));
  }else{
    const on=all.filter(b=>s>0?b.t>=me.d-6:b.d<=me.t+6);if(!on.length&&!modal)return null;if(!on.length&&tall)return from;const l=on.length?on:all,gap=b=>on.length?s>0?b.t-me.d:me.t-b.d:s>0?b.t:-b.d,first=Math.min(...l.map(gap));
    to=least(l.filter(b=>gap(b)<first+12),b=>Math.max(0,b.l-me.x,me.x-b.r)*10+Math.abs(b.x-me.x));if(to)row=to.y;
  }
  return to?.b||null;
}

// ---- The highlight. Which button an arrow goes to: the nearest whose edge is beyond this one's, in line with it before anything to one side
function towards(from,k,list){
  const v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1,r=from.getBoundingClientRect();let best=null,low=1e9;
  for(const b of list){
    if(b===from||from.contains(b)||b.contains(from))continue;const q=b.getBoundingClientRect(),[a,z,c,d]=v?[r.top,r.bottom,q.top,q.bottom]:[r.left,r.right,q.left,q.right],gap=s>0?c-z:a-d,mid=((c+d)-(a+z))/2*s;
    if(mid<4||gap<-Math.min(z-a,d-c)*.5)continue;
    const [e,f,g,h]=v?[r.left,r.right,q.left,q.right]:[r.top,r.bottom,q.top,q.bottom],over=Math.min(f,h)-Math.max(e,g),side=over>Math.min(f-e,h-g)*.2?0:Math.max(0,-over)+12,near=over>0&&(h-g)<(f-e)*.6?Math.abs(g-e):Math.abs((g+h)-(e+f))/2;
    // Left and right keep to the row, when there is anything more in it
    const n=Math.max(0,gap)+side*(v?2.500:6)+near*.08+(!v&&side?1e5:0);if(n<low){low=n;best=b}
  }
  return best;
}
// Among the things that belong together, such as the words to choose from: up and down go to the next row there is, wherever in it is nearest, and left and right go along the row and on to the next one. Nothing when there is no more that way
function among(from,k,list){
  const box=e=>e.getBoundingClientRect(),r=box(from),v=k==='ArrowUp'||k==='ArrowDown',s=k==='ArrowDown'||k==='ArrowRight'?1:-1,mid=q=>(q.left+q.right)/2,l=list.filter(b=>b!==from).map(b=>({b,q:box(b)})),row=(q,z)=>Math.min(q.bottom,z.bottom)-Math.max(q.top,z.top)>Math.min(q.height,z.height)*.5;
  if(!v){const on=l.filter(x=>row(x.q,r)),to=on.filter(x=>(mid(x.q)-mid(r))*s>4).sort((a,b)=>(mid(a.q)-mid(b.q))*s)[0];if(to||!on.length)return to?.b||null}
  const all=l.filter(x=>s>0?x.q.top>=r.bottom-6:x.q.bottom<=r.top+6);if(!all.length)return null;const edge=x=>s>0?x.q.top:-x.q.bottom,first=all.reduce((a,b)=>edge(b)<edge(a)-.5?b:a),next=all.filter(x=>row(x.q,first.q));
  return next.sort(v?(a,b)=>Math.max(0,a.q.left-r.right,r.left-a.q.right)*4+Math.abs(mid(a.q)-mid(r))-Math.max(0,b.q.left-r.right,r.left-b.q.right)*4-Math.abs(mid(b.q)-mid(r)):(a,b)=>(a.q.left-b.q.left)*s)[0].b;
}
// Moves the page so that the highlight is on it, with room for its ring
function sight(e){
  if(!e?.isConnected||e===document.body)return;const room=16;
  for(let p=e.parentElement;p;p=p.parentElement){
    const o=getComputedStyle(p),y=/auto|scroll/.test(o.overflowY)&&p.scrollHeight>p.clientHeight+1,x=/auto|scroll/.test(o.overflowX)&&p.scrollWidth>p.clientWidth+1;if(!x&&!y)continue;
    const r=e.getBoundingClientRect(),q=p.getBoundingClientRect(),top=q.top+(parseFloat(o.scrollPaddingTop)||0);
    if(y){if(r.top-room<top)p.scrollTop+=r.top-room-top;else if(r.bottom+room>q.bottom)p.scrollTop+=Math.min(r.bottom+room-q.bottom,r.top-room-top)}
    if(x){if(r.left-room<q.left)p.scrollLeft+=r.left-room-q.left;else if(r.right+room>q.right)p.scrollLeft+=r.right+room-q.right}
  }
}
// ---- A long page to read on a television. The arrows go from one button to the next, and move the page where there are none. Back leaves it
function sofa(main,leave){
  if(!document.body.classList.contains('tv')||document.querySelector('.sofa'))return;const bar=make('div','sofa'),out=key('out',leave),more=make('p','more-down','Down for more');bar.append(out,make('span','','Arrows up and down to read'));main.before(bar);main.after(more);
  const back=()=>{if(history.length>1)history.back();else location.href='./';return'done'},all=()=>[...main.querySelectorAll('button,a[href],summary')].filter(b=>!b.disabled&&b.offsetParent),top=()=>bar.getBoundingClientRect().bottom,seen=b=>{const r=b.getBoundingClientRect();return r.top>=top()-4&&r.bottom<=innerHeight+4-(more.hidden?0:more.offsetHeight*1.6)};
  const end=()=>{more.hidden=scrollY+innerHeight>document.documentElement.scrollHeight-40};out.onclick=back;window.grifflixTV={back,key(){}};
  const move=k=>{
    const at=document.activeElement,on=main.contains(at)&&seen(at),l=all().filter(seen),v=k==='ArrowDown'?1:-1;
    if(k==='ArrowLeft'||k==='ArrowRight'){const n=on&&towards(at,k,l);if(n)n.focus({preventScroll:true});return}
    const y=on?at.getBoundingClientRect().top:v>0?0:1e6,next=(v>0?l.filter(b=>b.getBoundingClientRect().top>y+4):l.filter(b=>b.getBoundingClientRect().top<y-4).reverse())[0];
    if(next&&(v>0||on||scrollY<4))return next.focus({preventScroll:true});if(v<0&&scrollY<4)return out.focus({preventScroll:true});
    scrollBy({top:v*(innerHeight-top())*.7});setTimeout(()=>{const e=document.activeElement;if(!main.contains(e)||!seen(e))out.focus({preventScroll:true});end()},30);
  };
  document.addEventListener('keydown',e=>{if(/^Arrow/.test(e.key)){e.preventDefault();move(e.key)}else if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();back()}});
  addEventListener('scroll',end);main.addEventListener('toggle',()=>setTimeout(end),true);out.focus({preventScroll:true});scrollTo(0,0);setTimeout(end,300);
}
if(document.body.classList.contains('tv'))document.addEventListener('focusin',e=>{const t=e.target;sight(t);requestAnimationFrame(()=>{if(document.activeElement===t)sight(t)})});
Object.assign(QZ,{pad:{keys,open,shut,finish,takes,own,check,state,still,move,words,start,lone,bring:(i,wait)=>!!bring_?.(i,wait),given:i=>i===given,isOpen:()=>!!box,box:()=>box,at:()=>at(),key:()=>now?.key,since:()=>Date.now()-last},towards,among,sight,sofa});
}
