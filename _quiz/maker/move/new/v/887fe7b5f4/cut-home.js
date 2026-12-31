(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The first page as one sheet: Solo, Friends, Join and Make. The piece that is pressed takes the whole sheet. Solo is then cut into its own four, and Join has five circles for the letters of a code. The back button of the browser goes back to the four
{
const $=i=>document.getElementById(i),host=$('cut'),code=$('code'),form=$('cf'),x=$('cutx'),{round,can}=QZ.pieces,S=QZ.pieces(host),tall=()=>S.H>S.W*1.05,P=(a,b)=>tall()?a:b,touch=matchMedia('(pointer:coarse)').matches;
let level='',run=0;
const link=k=>host.querySelector(`[data-k="${k}"]`),piece=(key,c,t,home,el,o={})=>({key,c,t,home,el,...o});
const one={k:2.6,draw:g=>round(g,1.3,.5,.46)},crowd={k:3,draw(g){for(const [a,b,r] of [[.5,.5,.46],[1.32,.62,.34],[2.05,.46,.42],[2.68,.68,.28]])round(g,a,b,r)}},plus={k:2.6,draw(g){g.fillRect(1.2,.08,.2,.84);g.fillRect(.88,.4,.84,.2)}};
const inked=(g,t,a,b,z)=>{const f=g.fillStyle;g.fillStyle=f===S.INK||f==='#17122b'?'#fff':S.INK;S.write(t,a-S.wide(t)*z/2,b+z*S.CAP/2,z);g.fillStyle=f};
const rings=(l='',over='')=>({k:5.6,id:l,draw(g){for(let i=0;i<5;i++){const a=.56+i*1.12;if(l[i]){round(g,a,.5,.46);const f=g.fillStyle;g.fillStyle=over||S.C.coral[0];const z=.46/S.CAP;S.write(l[i],a-S.wide(l[i])*z/2,.5+z*S.CAP/2,z);g.fillStyle=f}else{g.lineWidth=.085;g.beginPath();g.arc(a,.5,.41,0,7);g.stroke()}}}});
const day={k:2.6,id:new Date().getDate(),draw(g){round(g,1.3,.5,.48);inked(g,String(new Date().getDate()),1.3,.5,.62)}};
const four=()=>{const on=document.body.dataset.friends==='1',F=P([.75,.36],[.4,.6]);link('friends').hidden=!on;
  return[piece('solo','sun',['Solo',one],P([.25,.12],[.12,.4]),link('solo')),...(on?[piece('friends','azure',['Friends',crowd],F,link('friends'))]:[]),piece('join','coral',['Join',rings()],P([.25,.64],[.65,.4]),link('join')),piece('make','mint',['Make',plus],P([.75,.9],[.9,.62]),link('make'))]};
function shut_(){x.hidden=form.hidden=true;code.blur();S.half=1;$('cm').textContent=''}
function start(p=5,now=false){run++;level='';shut_();S.M={lift};for(const e of host.querySelectorAll('a.more_'))e.remove();S.scene(four(),p,now)}
// What Solo is cut into: the day's quiz as this device has it, and three more
function solo(){
  const b=$('ownplay'),own=/#play=today$/.test(b.href),make=(k,t,href)=>{const a=document.createElement('a');a.className='more_';a.dataset.k=k;a.href=href;a.textContent=t;host.append(a);QZ.tick.on(a);return a};
  S.ground('sun');S.M={lift,room:[{x:0,y:0,w:62,h:62}]};S.scene([piece('today','sun',[...(own?['Today']:(S.ways(b.textContent)[b.textContent.length>14?1:0]||S.ways(b.textContent)[0]).l),day],P([.3,.14],[.16,.4]),make('today',b.textContent,b.href)),piece('subjects','violet',['Subjects',{k:3.6,draw(g){[0,1,2].forEach(i=>round(g,.55+i*1.25,.5,.42))}}],P([.75,.42],[.45,.62]),make('subjects','Pick a subject','solo.html')),piece('kids','rose','Under 8',P([.24,.7],[.68,.34]),make('kids','A quiz for under 8','solo.html#play=kids')),piece('kids8','mint','8 to 12',P([.76,.9],[.9,.66]),make('kids8','A quiz for 8 to 12','solo.html#play=kids8'))],5);
}
function join(){
  S.ground('coral');S.M={room:[]};const t=()=>code.value.toUpperCase().replace(/^.*#/,'').replace(/[^A-Z0-9]/g,'').slice(0,5);const one_=()=>[piece('code','coral',[rings(t())],[.5,.5],form)];S.scene(one_(),9);
  S.typed=()=>{const c=S.by('code');if(!c)return;c.t=[rings(t())];if(c.lab)c.lab.l=c.t;S.go();QZ.tick()};
}
async function open(k,back){
  const my=++run;level=k;x.hidden=false;if(k==='join'){form.hidden=false;code.focus({preventScroll:true});if(touch)S.half=.62}
  const href=k==='friends'?'friends.html':'';await S.flood(k);if(my!==run)return;if(!back&&!href)history.pushState({cut:k},'',location.href);
  if(k==='solo')solo();else if(k==='join')join();else if(k==='make'){run++;level='';history.replaceState(null,'',location.href);location.hash='#make'}else location.href=href;
}
function lift(c){
  QZ.tick();const k=c.key;if(['solo','friends','join','make'].includes(k)&&!level){open(k);return}
  const a=c.el;if(a?.href){const my=++run;S.flood(k).then(()=>{if(my===run)location.href=a.href})}
}
x.onclick=()=>{if(history.state?.cut)history.back();else start()};
addEventListener('popstate',e=>{const k=e.state?.cut;if(k&&!level)open(k,true);else if(!k&&level)start()});
code.addEventListener('input',()=>S.typed?.());
code.addEventListener('focus',()=>{if(touch&&level==='join'){S.half=.62;S.plan(7)}});code.addEventListener('blur',()=>{if(touch&&level==='join'){S.half=1;S.plan(7)}});
// The four again whenever this page is come back to, and when Friends is turned on or off
addEventListener('routed',()=>{if(!$('front').hidden&&!level)start(6,true)});new MutationObserver(()=>{if(!level)start()}).observe(document.body,{attributes:true,attributeFilter:['data-friends']});
S.sized=()=>{if(!level&&S.cells.length){const l=four();for(const c of S.cells){const o=l.find(o=>o.key===c.key);if(o)c.home=o.home}}};
for(const e of [host,...host.querySelectorAll('a')])QZ.tick.on(e);
if(history.state?.cut)history.replaceState(null,'',location.href);if(code.value)level='join',x.hidden=form.hidden=false,join();else start(6,'all');
}
