(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='80d63e909d'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('80d63e909d'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A page that is one sheet, gone through step by step: the piece that is pressed takes the whole sheet, which is then cut into what belongs to it. The browser's back button goes back one step, as the cross does.
// QZ.steps({host, x: the cross, cap: where a few words can stand beside it, levels: {name(rest){return pieces}}, enter: {name(rest, colour){a step that is made in its own way}}, words: {name(rest)}, head(level): how much of the top the page's own head takes, on(level), home(): where the cross leads from the first step, root: the step the page was opened at, ground: the colour to begin with})
// A piece: {key, c: colour, t: words, name: what a screen reader says, size, and one of href, to: the step it leads to ('name' or 'name/rest'), act(): done at once, turn(): done without leaving the step}
{
const {round}=QZ.pieces,SPOTS={1:[[[.5,.5]],[[.5,.5]]],2:[[[.4,.2],[.6,.8]],[[.25,.45],[.75,.55]]],3:[[[.25,.15],[.75,.5],[.3,.88]],[[.15,.4],[.5,.6],[.85,.4]]],4:[[[.25,.12],[.75,.36],[.25,.64],[.75,.9]],[[.12,.4],[.4,.6],[.65,.4],[.9,.62]]],5:[[[.24,.1],[.78,.28],[.22,.5],[.8,.68],[.3,.93]],[[.1,.4],[.32,.66],[.52,.35],[.72,.66],[.92,.4]]],6:[[[.24,.08],[.78,.24],[.22,.42],[.8,.58],[.22,.76],[.8,.93]],[[.16,.26],[.5,.22],[.84,.26],[.16,.78],[.5,.76],[.84,.78]]]};
// So many in rows, each row a little out of line with the one before
const rows=(n,tall)=>{const k=tall?n>14?3:2:Math.ceil(n/(n>14?4:n>8?3:2)),r=Math.ceil(n/k),l=[];for(let i=0;i<n;i++){const y=Math.floor(i/k),m=y===r-1?n-y*k:k,a=i-y*k;l.push([(a+.5+(y%2?.09:-.09))/m,(y+.5+(a%2?.1:-.1))/r])}return l};
QZ.steps=o=>{
  const {host,x,cap,levels,enter={},words={}}=o,S=QZ.pieces(host),tall=()=>S.H>S.W*1.05,top_=S.at(o.head?.('')||0),made=[];let level='',run=0,on=false;
  const part=l=>{const [k,...r]=l.split('/');return[k,r.join('/')]},homes=n=>SPOTS[n]?.[tall()?0:1]||rows(n,tall());
  S.base=goal=>{const y=goal?top_.to:top_.x;return[[0,y],[S.W,y],[S.W,S.H],[0,S.H]]};S.moves=move=>{for(const k in glides)move(glides[k],11);return move(top_,6.5)};
  const press=p=>{if(p.el)return p.el;const e=document.createElement(p.href?'a':'button');if(p.href)e.href=p.href;else e.type='button';e.className='more_';e.textContent=p.name;host.append(e);made.push(e);return e};
  function cut(p=5,now=false){
    const [k,r]=part(level),l=levels[k](r).slice(0,24),H=homes(l.length),keep=x.hidden?[]:[{x:0,y:0,w:66,h:66},...(cap&&!cap.hidden?[{x:0,y:0,w:S.W,h:66}]:[])];for(const e of made.splice(0))e.remove();
    S.M={...S.M,at:'',shut:false,flood:'',lift,room:keep};S.scene(l.map((q,i)=>({size:1,live:false,...q,home:q.home||H[i],el:press(q)})),p,now);S.list=l;
  }
  function step(to,{from,quick}={}){
    ++run;on=true;const [k,r]=part(to),c=S.cells.find(c=>c.key===from&&!c.gone)?.c;level=to;o.on?.(to);top_.to=o.head?.(to)||0;x.hidden=!to&&!o.home;const w=words[k]?.(r)||'';if(cap){cap.textContent=w;cap.hidden=!w}
    if(enter[k]){host.classList.toggle('gone_',!!enter[k].page);if(c&&!enter[k].page)S.ground(c);S.M={};S.list=null;enter[k](r,c);return}
    host.classList.remove('gone_');if(c)S.ground(c);cut(quick?6:5,quick);
  }
  async function lift(c,e){
    const p=S.list?.find(p=>p.key===c.key);if(!p)return;if(p.field&&p.to===undefined){p.field.focus({preventScroll:true});return}if(p.pick){const w=S.within(c,e),l=p.pick,n=l.words.length;l.set(w?l.at(...w):(l.i+1)%n);QZ.fx?.('pop');cut(7);return}if(p.turn){p.turn();return cut(7)}
    const my=++run;p.first?.();if(p.to!==undefined||p.href)o.on?.('·');if(p.to!==undefined||p.href)top_.to=0;await S.flood(c.key);if(my!==run)return;
    if(p.to!==undefined)go(p.to,c.key);else if(p.href)location.href=p.href;else{step('',{quick:true});p.act()}
  }
  function go(to,from){history.pushState({cut:to},'',location.href);step(to,{from})}
  const back=()=>{if(history.state?.cut)history.back();else if(level&&level!==o.root)step('');else o.home?.()};
  x.onclick=()=>{QZ.tick();back()};QZ.tick.on(x);
  addEventListener('popstate',e=>{const k=e.state?.cut||o.root||'';if(on&&k!==level)step(k)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&(level||o.home)&&host.offsetWidth&&!document.querySelector('dialog[open]'))back()});
  // What the step is made of has changed: it is cut again
  let due=0;const again=()=>{clearTimeout(due);due=setTimeout(()=>{const [k,r]=part(level);if(!on||!host.offsetWidth||S.M.shut||enter[k])return;const l=levels[k](r);if(!l.length&&level)return step('');if(l.map(p=>p.key+p.name).join()!==(S.list||[]).map(p=>p.key+p.name).join())cut()},40)};
  S.sized=()=>{if(!S.list)return;const H=homes(S.list.length);S.list.forEach((p,i)=>{const c=S.by(p.key);if(c)c.home=p.home||H[i]})};
  if(history.state?.cut)history.replaceState(null,'',location.href);if(o.ground)S.ground(o.ground);
  return{S,step,go,back,again,cut,get level(){return level},part,off(){on=false;++run;host.classList.add('gone_');x.hidden=true}};
};
// ---- Drawings for the pieces
// All the choices of a setting, in rows or beside each other, with a block of ink over the one that is chosen, which moves to another when that is pressed. key: whose they are; set(i): chooses another
const glides={};
QZ.steps.pick=(S,key,c,words,i,set,{across=false,under=''}={})=>{
  const n=words.length,R=across?under?.64:1:1/n,z=R*.5/S.CAP,gap=R*.42,w=words.map(t=>S.wide(t)*z+gap*2),k=across?w.reduce((a,b)=>a+b,0):Math.max(...w),x=w.map((_,j)=>across?w.slice(0,j).reduce((a,b)=>a+b,0):0),u_=under&&across?Math.min(.3/S.CAP*.8,(k-gap*2)/S.wide(under)):0,g_=glides[key]??=S.at(i);if(g_.of!==words.join())S.put(g_,i);g_.of=words.join();g_.to=i;
  const put=()=>words.forEach((t,j)=>across?S.write(t,x[j]+gap,R/2+z*S.CAP/2,z):S.write(t,gap,(j+.5)*R+z*S.CAP/2,z)),bar=()=>{const p=Math.max(0,Math.min(n-1,g_.x));if(!across)return[0,p*R,k,R];const a=Math.floor(p),b=Math.min(n-1,a+1),f=p-a;return[x[a]+(x[b]-x[a])*f,0,w[a]+(w[b]-w[a])*f,R]};
  return{t:{k,id:key+c+words.join()+across+under,draw(g){put();if(u_)S.write(under,gap,.98,u_);const b=bar(),f=g.fillStyle;g.fillRect(...b);g.save();g.beginPath();g.rect(...b);g.clip();g.fillStyle=S.hue(c)[0];put();g.restore();g.fillStyle=f}},words,i,set,at:(u,v)=>across?Math.max(0,x.findLastIndex(a=>a<=u*k)):Math.floor(v*n)};
};
const letter=(S,g,c,t,a,b,z)=>{const f=g.fillStyle;g.fillStyle=S.hue(c)[0];S.write(t,a-S.wide(t)*z/2,b+z*S.CAP/2,z);g.fillStyle=f};
QZ.steps.draw={
  one:{k:2.6,draw:g=>round(g,1.3,.5,.46)},plus:{k:2.6,draw(g){g.fillRect(1.2,.08,.2,.84);g.fillRect(.88,.4,.84,.2)}},three:{k:3.6,draw(g){[0,1,2].forEach(i=>round(g,.55+i*1.25,.5,.42))}},
  crowd:{k:3,draw(g){for(const [a,b,r] of [[.5,.5,.46],[1.32,.62,.34],[2.05,.46,.42],[2.68,.68,.28]])round(g,a,b,r)}},
  go:{k:2.4,draw(g){g.beginPath();g.moveTo(.85,.04);g.lineTo(1.72,.5);g.lineTo(.85,.96);g.closePath();g.fill()}},
  // Five circles with the letters of a code, and one with a word or a number in it. S: the sheet; c: the colour of the piece
  rings:(S,l,c)=>({k:5.6,id:l+c,draw(g){for(let i=0;i<5;i++){const a=.56+i*1.12;if(l[i]){round(g,a,.5,.46);letter(S,g,c,l[i],a,.5,.46/S.CAP)}else{g.lineWidth=.085;g.beginPath();g.arc(a,.5,.41,0,7);g.stroke()}}}}),
  crown:{k:1.5,draw(g){g.beginPath();g.moveTo(.1,.92);g.lineTo(0,.2);g.lineTo(.4,.52);g.lineTo(.75,.02);g.lineTo(1.1,.52);g.lineTo(1.5,.2);g.lineTo(1.4,.92);g.closePath();g.fill()}},
  disc:(S,t,c)=>({k:2.6,id:t+c,draw(g){round(g,1.3,.5,.48);letter(S,g,c,t,1.3,.5,Math.min(.62,.72/S.wide(t)))}})
};
QZ.steps.rows=(n,tall)=>SPOTS[n]?.[tall?0:1]||rows(n,tall);
// A subject in as few words as it can be known by, where there are many side by side
const BRIEF={'General knowledge':'General','Film and television':'Film and TV','Numbers and guesses':'Numbers','Sorting and matching':'Sorting','Clues and lists':'Clues','Books and words':'Books','Food and drink':'Food','Around the world':'World','Word puzzles':'Puzzles','Hard but fair':'Hard','Hard to believe':'Unbelievable'};
QZ.steps.brief=n=>BRIEF[n]||n;
QZ.steps.hues=['sun','azure','coral','mint','violet','rose'];
}
