(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='352a96aeba'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('352a96aeba'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Choosing a small game, on the sheet: the game, then a name with how many questions, how hard and how long. Everything sets the form of friends-pick.js, which stays on the page unseen
if(QZ.pieces.plain())for(const i of['cut','cutx'])document.getElementById(i).remove();
else{
const $=i=>document.getElementById(i),host=$('cut'),form=$('f'),box=$('name'),G=QZ.GAMES,HUES=QZ.steps.hues,D=QZ.steps.draw,touch=matchMedia('(pointer:coarse)').matches,games=$('games');
const radios=c=>[...games.querySelectorAll(c+' input[type=radio]')],picked=c=>radios(c).find(r=>r.checked),set=r=>{r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))},sub=games.querySelector('select');
const choose=id=>{const r=radios('.fp-q').find(r=>r.value===id);if(r)set(r);else{sub.value=id;sub.dispatchEvent(new Event('change',{bubbles:true}))}};
// The choices of a setting that can be had, all in sight
const word=c=>picked(c)?.parentNode.querySelector('b')?.textContent||'';
const name_=()=>box.value.trim();
const levels={
  ''(){return[...G.quizzes.map((g,i)=>({key:g.id,c:HUES[i%6],t:g.name,name:`${g.name}. ${g.line}`,to:'who/'+g.id,size:i?1:1.25})),{key:'subjects',c:'ink',t:'Subjects',name:'Or a subject',to:'subjects'}]},
  subjects:()=>G.subjects.map((g,i)=>({key:g.id,c:HUES[(i*5+(i/6|0))%6],t:QZ.steps.brief(g.name),name:g.name,to:'who/'+g.id})),
  // The name has most of the sheet. Each of the others goes on to its next choice when it is pressed
  who(id){
    const g=QZ.gameOf(id),n=picked('.fp-n'),tall=T.S.H>T.S.W*1.05,typing=T.S.half<1,l=[{key:'me',c:'white',t:name_()&&QZ.pieces.can(name_())?name_():name_()?'…':[D.plus],name:'Your name',el:$('who'),field:box,home:tall?[.5,.2]:[.28,.4],size:typing?6:2.6,live:true}],y=tall?.6:.24,add=(k,c,cls,said,brief,more=[])=>{const r=radios(cls).filter(r=>!r.disabled),p=QZ.steps.pick(T.S,k,c,r.map(r=>brief(r.parentNode.querySelector('b')?.textContent||r.value)),r.indexOf(picked(cls)),i=>set(r[i]),{across:tall&&k==='n',under:tall?more[0]||'':''});l.push({key:k,c,t:typing?'':[p.t,...(tall?[]:more)],name:said,pick:p})};
    add('n','sun','.fp-n',`${word('.fp-n')} ${g?.turns?'':'questions'}. Change it`,t=>t,g?.turns?[]:['questions']);if(!games.querySelector('.fp-l').hidden)add('lv','rose','.fp-l',`${word('.fp-l')}. Change it`,t=>t.replace('A mixture','Mixed'));add('slow','azure','.fp-w',`${word('.fp-w')}. Change it`,t=>t.replace('Usual time','Usual').replace('Plenty of time','No rush'));
    l.slice(1).forEach((p,i,a)=>{p.home=tall?[i%2?.7:.3,.47+i*(.36/a.length)]:[.68+(i%2)*.22,y+i*.16];p.size=typing?.8:tall?1.05:1.25});l.push({key:'go',c:'mint',t:typing?'':[D.go],name:$('get').textContent,el:$('get'),home:tall?[.55,.93]:[.8,.88],size:name_()?1.3:.5});return l;
  }
};
const T=QZ.steps({host,x:$('cutx'),cap:$('cutt'),levels,ground:'azure',home(){location.href='./'},words:{who:()=>games.querySelector('.fp-t').textContent},on(l){const w=/^who\//.test(l);if(!w&&l!=='·'){box.blur();T.S.half=1;$('say').textContent=''}if(w)choose(l.slice(4))}});
box.addEventListener('input',()=>{if(/^who/.test(T.level))T.cut(12)});
for(const n of['focus','blur'])box.addEventListener(n,()=>{if(touch&&/^who/.test(T.level)){T.S.half=n==='focus'?.55:1;T.cut(7)}});
// The game is being got ready: the sheet is all one colour until its page opens
form.addEventListener('submit',()=>setTimeout(()=>{if($('get').disabled)T.S.flood('go')}));new MutationObserver(()=>{if(!$('get').disabled&&T.S.M.flood==='go')T.cut(6)}).observe($('get'),{attributes:true,attributeFilter:['disabled']});
setTimeout(()=>T.step(''),30);
}
