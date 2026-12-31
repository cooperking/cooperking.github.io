(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The first page is one sheet, as large as the screen: Solo, Friends, Join, Make, and the quizzes of whoever has some. The piece that is pressed takes the sheet, and is then cut into what belongs to it. What needs a form or a list to read opens as a page of its own. The browser's back button goes back one step, as the cross does.
// Everything here is made from the links and buttons of home.js, which stay on the page unseen
{
const $=i=>document.getElementById(i),host=$('cut'),front=$('front'),code=$('code'),form=$('cf'),x=$('cutx'),dots=$('cutm'),cap=$('cutt'),{round}=QZ.pieces,S=QZ.pieces(host),tall=()=>S.H>S.W*1.05,touch=matchMedia('(pointer:coarse)').matches,HUES=['sun','azure','coral','mint','violet','rose'];
let level='',run=0;const top_=S.at(60);
const shown=e=>!!e&&!e.hidden,made=[];
// The sheet begins under the head of the page, and takes its place too once a piece has been pressed
S.base=goal=>{const y=goal?top_.to:top_.x;return[[0,y],[S.W,y],[S.W,S.H],[0,S.H]]};S.moves=move=>move(top_,6.5);
const SPOTS={2:[[[.4,.2],[.6,.8]],[[.25,.45],[.75,.55]]],3:[[[.25,.15],[.75,.5],[.3,.88]],[[.15,.4],[.5,.6],[.85,.4]]],4:[[[.25,.12],[.75,.36],[.25,.64],[.75,.9]],[[.12,.4],[.4,.6],[.65,.4],[.9,.62]]],5:[[[.24,.1],[.78,.28],[.22,.5],[.8,.68],[.3,.93]],[[.1,.4],[.32,.66],[.52,.35],[.72,.66],[.92,.4]]],6:[[[.24,.08],[.78,.24],[.22,.42],[.8,.58],[.22,.76],[.8,.93]],[[.16,.26],[.5,.22],[.84,.26],[.16,.78],[.5,.76],[.84,.78]]]};
const homes=n=>SPOTS[n]?.[tall()?0:1]||QZ.pieces.homes(n);
// ---- Drawings for the pieces
const one={k:2.6,draw:g=>round(g,1.3,.5,.46)},crowd={k:3,draw(g){for(const [a,b,r] of [[.5,.5,.46],[1.32,.62,.34],[2.05,.46,.42],[2.68,.68,.28]])round(g,a,b,r)}},plus={k:2.6,draw(g){g.fillRect(1.2,.08,.2,.84);g.fillRect(.88,.4,.84,.2)}},three={k:3.6,draw(g){[0,1,2].forEach(i=>round(g,.55+i*1.25,.5,.42))}};
// Letters on a round ground, in the colour of the piece
const on_=(g,c,t,a,b,z)=>{const f=g.fillStyle;g.fillStyle=S.hue(c)[0];S.write(t,a-S.wide(t)*z/2,b+z*S.CAP/2,z);g.fillStyle=f};
const rings=(l,c)=>({k:5.6,id:l+c,draw(g){for(let i=0;i<5;i++){const a=.56+i*1.12;if(l[i]){round(g,a,.5,.46);on_(g,c,l[i],a,.5,.46/S.CAP)}else{g.lineWidth=.085;g.beginPath();g.arc(a,.5,.41,0,7);g.stroke()}}}});
const disc=(t,c)=>({k:2.6,id:t+c,draw(g){round(g,1.3,.5,.48);on_(g,c,t,1.3,.5,Math.min(.62,.72/S.wide(t)))}});
// ---- What each step is made of: [{key, c, t, el or href or act, size}]. act: does it at once; to: the step it leads to
// The parts of this page that home.js shows by themselves
const to_=h=>{history.pushState(null,'',location.pathname+h);dispatchEvent(new PopStateEvent('popstate',{state:null}));scrollTo(0,0)};
const press=(name,href)=>{const e=document.createElement(href?'a':'button');if(href)e.href=href;else e.type='button';e.className='more_';e.textContent=name;host.append(e);made.push(e);return e};
const articles=()=>[...document.querySelectorAll('#ylist>article')],title=a=>(a.querySelector(':is(h2,h3) b')||a.querySelector('h2,h3'))?.textContent.trim()||'';
const LV={
  ''(){
    const on=document.body.dataset.friends==='1',now=shown($('onnow'))&&$('onnow').querySelector('article'),l=articles(),mine=l.length>0||shown($('none'));
    return[...(now?[{key:'now',c:'white',t:title(now),name:title(now),to:'now',size:1.5}]:[]),{key:'solo',c:'sun',t:['Solo',one],name:'Solo',to:'solo'},...(on?[{key:'friends',c:'azure',t:['Friends',crowd],name:'Friends',href:'friends.html'}]:[]),{key:'join',c:'coral',t:['Join',rings('','coral')],name:'Join',to:'join'},...(mine?[{key:'mine',c:'violet',t:['Mine',l.length?disc(String(l.length),'violet'):one],name:'My quizzes',to:l.length?'mine':'page/none'}]:[]),{key:'make',c:'mint',t:['Make',plus],name:'Make a quiz',act(){to_('#make')}}];
  },
  solo(){
    const b=$('ownplay'),own=/#play=today$/.test(b.href),fam=shown($('daily'));
    return[{key:'today',c:'sun',t:own?['Today',disc(String(new Date().getDate()),'sun')]:b.textContent,name:b.textContent,href:b.href,size:1.3},{key:'subjects',c:'violet',t:['Subjects',three],name:'Pick a subject',href:'solo.html'},{key:'together',c:'azure',t:'Together',name:'The same ten every day, with someone else',...(fam?{to:'page/daily'}:{href:'solo.html#play=together'}),size:.9},{key:'kids',c:'rose',t:'Under 8',name:'A quiz for under 8',href:'solo.html#play=kids',size:.8},{key:'kids8',c:'mint',t:'8 to 12',name:'A quiz for 8 to 12',href:'solo.html#play=kids8',size:.8}];
  },
  mine(){const l=articles();return l.map((a,i)=>({key:'q'+a.dataset.n,c:HUES[(i+4)%6],t:title(a),name:title(a),to:'quiz/'+a.dataset.n,size:Math.max(.55,1-i*.09)}))},
  now(){return quiz($('onnow').querySelector('article'))},
  quiz(k){return quiz(articles().find(a=>a.dataset.n===k))},
  more(){
    const l=[{key:'tv',c:'azure',t:'TV',name:'On your television',href:'television.html'},{key:'guide',c:'sun',t:'Guide',name:'Read the guide',href:'guide.html'}],add=(e,k,c,t,o)=>{if(shown(e))l.push({key:k,c,t,name:e.textContent.trim()||t,...o})};
    add($('waits'),'waits','white','Waiting',{href:'owner.html'});add($('last'),'last','violet','Last game',{to:'page/last',name:'The last game'});add($('invite'),'invite','rose','Invite a maker',{to:'page/deskbox',name:'Invite someone to make quizzes'});
    l.push({key:'practise',c:'coral',t:'Practise',name:'Practise running a quiz',href:'run.html?practice=1'});if(shown($('in_')))l.push({key:'in',c:'mint',t:'Sign in',name:'Sign in',act(){to_('#signin')}});add($('addem'),'addem','mint','Add your email',{act(){$('addem').click()}});add($('out'),'out','mint','Sign out',{act(){$('out').click()}});
    l.push({key:'check',c:'rose',t:'Check',name:'Check your connection',href:'check.html',size:.7},{key:'privacy',c:'ink',t:'Privacy',name:'Privacy',href:'privacy.html',size:.7});return l;
  }
};
// One quiz: what can be done with it, with the thing to do next as the largest piece
const SHORT={'Run the quiz':'Run','Invite people':'Invite','Join as a player':'Join','Make a copy':'Copy','Play it again':'Again','Join the quiz':'Join','See the results':'Results','Write your questions':'Write'};
function quiz(a){
  if(!a)return[];const c=a.querySelector('.pc')?.textContent||'';
  return[...a.querySelectorAll('.acts a,.acts button:not([data-xs])')].filter((e,i,l)=>l.findIndex(o=>o.textContent===e.textContent)===i).map((e,i)=>{const n=e.textContent.trim(),s=SHORT[n]||n,h=HUES[(i+3)%6];return{key:'a'+i,c:h,t:s==='Invite'&&c?[s,rings(c,h)]:s,name:n,...(e.href?{href:e.href}:{act(){back();setTimeout(()=>e.click(),60)}}),size:e.matches('.go')?1.9:s==='Invite'?1.3:.9}});
}
const words={now:()=>facts($('onnow').querySelector('article')),quiz:k=>facts(articles().find(a=>a.dataset.n===k))},facts=a=>a?`${title(a)}. ${(a.querySelector('.st,.fold span')?.textContent||'').trim()}`.replace(/\.? *$/,'.').replace('..','.'):'';

// ---- From one step to another
const part=l=>{const [k,...r]=l.split('/');return[k,r.join('/')]};
function clean(){for(const e of made.splice(0))e.remove()}
function cut_(p=5,now=false){
  const [k,r]=part(level),l=LV[k](r).slice(0,14),H=homes(l.length);clean();S.M={lift,room:level?[{x:0,y:0,w:66,h:66},...(cap.hidden?[]:[{x:0,y:0,w:S.W,h:66}])]:[]};S.scene(l.map((o,i)=>({size:1,...o,home:H[i],el:press(o.name,o.href)})),p,now);S.list=l;
}
function step(to,{from,quick}={}){
  const my=++run;level=to;const [k,r]=part(to),page=k==='page',c=S.cells.find(c=>c.key===from&&!c.gone)?.c;
  front.classList.toggle('page_',page);front.dataset.page=page?r:'';document.body.classList.toggle('deep_',!!to);x.hidden=!to;dots.hidden=!!to;top_.to=to?0:60;const w=words[k]?.(r)||'';cap.textContent=w;cap.hidden=!w;
  form.hidden=k!=='join';if(k!=='join'){code.blur();S.half=1;$('cm').textContent=''}if(page){host.classList.add('gone_');scrollTo(0,0);front.style.setProperty('--ground',S.hue(c||'violet')[0]);front.style.setProperty('--on',S.hue(c||'violet')[1]);return}
  host.classList.remove('gone_');if(k==='join'){if(c)S.ground(c);join();return}
  if(c)S.ground(c);cut_(quick?6:5,quick);
}
async function lift(c){
  const o=S.list?.find(o=>o.key===c.key);if(!o)return;const my=++run;
  if(o.to==='join'){form.hidden=false;code.focus({preventScroll:true});if(touch)S.half=.6}
  document.body.classList.add('deep_');dots.hidden=true;top_.to=0;await S.flood(c.key);if(my!==run)return;
  if(o.to){history.pushState({cut:o.to},'',location.href);step(o.to,{from:c.key})}else if(o.href)location.href=o.href;else{level='';step('',{quick:true});o.act()}
}
function join(){
  const t=()=>code.value.toUpperCase().replace(/^.*#/,'').replace(/[^A-Z0-9]/g,'').slice(0,5);S.M={room:[]};S.scene([{key:'code',c:'coral',t:[rings(t(),'coral')],home:[.5,.5],el:form}],9);
  S.typed=()=>{const c=S.by('code');if(!c)return;c.t=[rings(t(),'coral')];if(c.lab)c.lab.l=c.t;S.go()};
}
function back(){if(history.state?.cut)history.back();else step('')}
x.onclick=back;dots.onclick=()=>{QZ.tick();history.pushState({cut:'more'},'',location.href);step('more')};QZ.tick.on(dots);QZ.tick.on(x);
addEventListener('popstate',e=>{const k=e.state?.cut||'';if(k!==level)step(k)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&level&&!document.querySelector('dialog[open]')&&!front.hidden)back()});
code.addEventListener('input',()=>S.typed?.());for(const n of['focus','blur'])code.addEventListener(n,()=>{if(touch&&level==='join'){S.half=n==='focus'?.6:1;S.plan(7)}});
// The page is come back to, or what it is made of has changed: the same step is cut again
let due=0;const again=()=>{clearTimeout(due);due=setTimeout(()=>{if(front.hidden||S.M.shut||part(level)[0]==='join'||part(level)[0]==='page')return;const l=LV[part(level)[0]](part(level)[1]);if(!l.length&&level)return step('');if(l.map(o=>o.key+o.name).join()!==(S.list||[]).map(o=>o.key+o.name).join())cut_(5)},40)};
addEventListener('routed',()=>{if(!front.hidden){if(level&&!history.state?.cut)step('',{quick:true});else again()}});
new MutationObserver(again).observe(front,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});new MutationObserver(again).observe(document.body,{attributes:true,attributeFilter:['data-friends']});new MutationObserver(again).observe($('top'),{subtree:true,attributes:true,attributeFilter:['hidden']});
S.sized=()=>{if(!S.list||['join','page'].includes(part(level)[0]))return;const H=homes(S.list.length);S.list.forEach((o,i)=>{const c=S.by(o.key);if(c)c.home=H[i]})};
if(code.value)step('join');else{if(history.state?.cut)history.replaceState(null,'',location.href);cut_(6,'all')}
}
