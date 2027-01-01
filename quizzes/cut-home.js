(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='d19d6c9e85'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('d19d6c9e85'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The first page: Solo, Friends, Join, Make, and the quizzes of whoever has some. What needs a form or a list to read opens as a page of its own.
// Everything here is made from the links and buttons of home.js, which stay on the page unseen
{
const $=i=>document.getElementById(i),host=$('cut'),front=$('front'),code=$('code'),form=$('cf'),dots=$('cutm'),touch=matchMedia('(pointer:coarse)').matches,HUES=QZ.steps.hues,D=QZ.steps.draw,shown=e=>!!e&&!e.hidden;
// The parts of this page that home.js shows by themselves
const to_=h=>{history.pushState(null,'',location.pathname+h);dispatchEvent(new PopStateEvent('popstate',{state:null}));scrollTo(0,0)};
const articles=()=>[...document.querySelectorAll('#ylist>article')],title=a=>(a.querySelector(':is(h2,h3) b')||a.querySelector('h2,h3'))?.textContent.trim()||'',plans=()=>shown($('make'))?[...document.querySelectorAll('#plans button')]:[];
const levels={
  ''(){
    const on=document.body.dataset.friends==='1',now=shown($('onnow'))&&$('onnow').querySelector('article'),n=articles().length,mine=n>0||shown($('none'));
    return[...(shown($('waits'))?[{key:'waits',c:'white',t:['Waiting',D.disc(T.S,String([...$('waits').textContent.matchAll(/\d+/g)].reduce((s,n)=>s+ +n[0],0)||1),'white')],name:$('waits').textContent.trim(),href:'owner.html',size:1.2}]:[]),...(now?[{key:'now',c:'white',t:title(now),name:title(now),to:'now',size:1.5}]:[]),{key:'solo',c:'sun',t:['Solo',D.one],name:'Solo',to:'solo'},...(on?[{key:'friends',c:'azure',t:['Friends',D.crowd],name:'Friends',href:'friends.html'}]:[]),{key:'join',c:'coral',t:['Join',D.rings(T.S,'','coral')],name:'Join',to:'join',field:code,first(){form.classList.remove('off_');form.hidden=false;code.focus({preventScroll:true});if(touch)T.S.half=.6}},...(mine?[{key:'mine',c:'violet',t:['Mine',n?D.disc(T.S,String(n),'violet'):D.one],name:'My quizzes',to:n?'mine':'page/none'}]:[]),{key:'make',c:'mint',t:['Make',D.plus],name:'Make a quiz',...(plans().length?{to:'make'}:{act(){to_('#make')}})}];
  },
  solo(){
    const b=$('ownplay'),own=/#play=today$/.test(b.href);
    return[{key:'today',c:'sun',t:own?['Today',D.disc(T.S,String(new Date().getDate()),'sun')]:b.textContent,name:b.textContent,href:b.href,size:1.3},{key:'subjects',c:'violet',t:['Subjects',D.three],name:'Pick a subject',href:'solo.html#subjects'},{key:'together',c:'azure',t:'Together',name:'The same ten every day, with someone else',...(shown($('daily'))?{to:'page/daily'}:{href:'solo.html#play=together'}),size:.9},{key:'kids',c:'rose',t:'Under 8',name:'A quiz for under 8',href:'solo.html#play=kids',size:.8},{key:'kids8',c:'mint',t:'8 to 12',name:'A quiz for 8 to 12',href:'solo.html#play=kids8',size:.8}];
  },
  // Eight at a time, and the rest behind More
  mine(r){const n=+r||0,l=articles(),more=l.length>n*8+9;return[...l.slice(n*8,more?n*8+8:undefined).map((a,i)=>({key:'q'+a.dataset.n,c:HUES[(i+4)%6],t:title(a),name:title(a),to:'quiz/'+a.dataset.n,size:Math.max(.55,1-i*.09)})),...(more?[{key:'rest',c:'ink',t:'More',name:'More of my quizzes',to:'mine/'+(n+1),size:.6}]:[])]},
  now:()=>quiz($('onnow').querySelector('article')),
  quiz:k=>quiz(articles().find(a=>a.dataset.n===k)),
  // What is being planned. The one that is pressed opens the few questions that go with it
  make:()=>[...plans(),...['mready','mfile'].map($).filter(shown)].map((b,i)=>{const n=(b.querySelector('b')||b).textContent.trim();return{key:'p'+(b.dataset.plan||b.id),c:HUES[i%6],t:({'Choose a ready-made quiz':'Ready-made','Start from a file':'From a file'})[n]||n.replace(/^An? (?=.{4})/,'').replace(/^./,c=>c.toUpperCase()),name:n,...(b.id==='pmore'?{turn(){b.click()}}:{act(){to_('#make');b.click()}}),size:i?1:1.25}}),
  more(){
    const l=[{key:'tv',c:'azure',t:'TV',name:'On your television',href:'television.html'},{key:'guide',c:'sun',t:'Guide',name:'Read the guide',href:'guide.html'}],add=(e,k,c,t,o)=>{if(shown(e))l.push({key:k,c,t,name:e.textContent.trim()||t,...o})};
    add($('last'),'last','violet','Last game',{to:'page/last',name:'The last game'});add($('invite'),'invite','rose','Invite a maker',{to:'page/deskbox',name:'Invite someone to make quizzes'});
    l.push({key:'practise',c:'coral',t:'Practise',name:'Practise running a quiz',href:'run.html?practice=1'});if(shown($('in_')))l.push({key:'in',c:'mint',t:'Sign in',name:'Sign in',act(){to_('#signin')}});add($('addem'),'addem','mint','Add your email',{act(){$('addem').click()}});add($('out'),'out','mint','Sign out',{act(){$('out').click()}});
    l.push({key:'check',c:'rose',t:'Check',name:'Check your connection',href:'check.html',size:.7},{key:'privacy',c:'ink',t:'Privacy',name:'Privacy',href:'privacy.html',size:.7});return l;
  }
};
// One quiz: what can be done with it, with the thing to do next as the largest piece
const SHORT={'Run the quiz':'Run','Invite people':'Invite','Join as a player':'Join','Make a copy':'Copy','Play it again':'Again','Join the quiz':'Join','See the results':'Results','Write your questions':'Write'};
function quiz(a){
  if(!a)return[];const c=a.querySelector('.pc')?.textContent||'';
  return[...a.querySelectorAll('.acts a,.acts button:not([data-xs])')].filter((e,i,l)=>l.findIndex(o=>o.textContent===e.textContent)===i).map((e,i)=>{const n=e.textContent.trim(),s=SHORT[n]||n,h=HUES[(i+3)%6];return{key:'a'+i,c:h,t:s==='Invite'&&c?[s,D.rings(T.S,c,h)]:s,name:n,...(e.href?{href:e.href}:{act(){e.click()}}),size:e.matches('.go')?1.9:s==='Invite'?1.3:.9}});
}
const facts=a=>a?`${title(a)}. ${(a.querySelector('.st,.fold span')?.textContent||'').trim()}`.replace(/\.? *$/,'.').replace('..','.'):'';
// Five circles, and the letters go into them as they are typed
const letters=()=>code.value.toUpperCase().replace(/^.*#/,'').replace(/[^A-Z0-9]/g,'').slice(0,5);
function join(){T.S.scene([{key:'code',c:'coral',t:[D.rings(T.S,letters(),'coral')],home:[.5,.5],el:form,field:code}],9);T.S.M.lift=()=>{code.focus({preventScroll:true})};form.hidden=false}
code.addEventListener('input',()=>{const c=T.S.by('code');if(!c)return;c.t=[D.rings(T.S,letters(),'coral')];if(c.lab)c.lab.l=c.t;T.S.go()});
for(const n of['focus','blur'])code.addEventListener(n,()=>{if(touch&&T.level==='join'){T.S.half=n==='focus'?.6:1;T.S.plan(7)}});
const page=Object.assign((r,c)=>{scrollTo(0,0);const [a,b]=T.S.hue(c||'violet');front.style.setProperty('--ground',a);front.style.setProperty('--on',b)},{page:true});
const T=QZ.steps({host,x:$('cutx'),cap:$('cutt'),levels,enter:{join,page},words:{now:()=>facts($('onnow').querySelector('article')),quiz:k=>facts(articles().find(a=>a.dataset.n===k))},head:l=>l?0:60,
  on(l){const [k,r]=l.split('/');front.classList.toggle('page_',k==='page');front.dataset.page=k==='page'?r:'';document.body.classList.toggle('deep_',!!l);dots.hidden=!!l;if(k!=='join'&&l!=='·'){form.hidden=true;code.blur();T.S.half=1;$('cm').textContent=''}}});
dots.onclick=()=>{QZ.tick();T.go('more')};QZ.tick.on(dots);
// The page is come back to, or what it is made of has changed
addEventListener('routed',()=>{if(!front.hidden){if(T.level&&!history.state?.cut)T.step('',{quick:true});else T.again()}});
// A quizmaster's own link opens at that quiz
const opens=()=>{const k=document.body.dataset.open;if(!k||front.hidden||T.level||!articles().some(a=>a.dataset.n===k))return;delete document.body.dataset.open;T.go('quiz/'+k)};
// The list is folded after its first few, which is for the page without the sheet
const whole=()=>{if(!QZ.pieces.plain())$('yall')?.click()};whole();
new MutationObserver(()=>{whole();opens();T.again()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-friends','data-open']});
code.value?T.step('join'):T.step('',{quick:'all'});
}
