(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='887fe7b5f4'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('887fe7b5f4'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Kinds of question that people do together: drawing, bluffing, acting, voting, finding things and telling each other about themselves.
// Shared parts come first (choosing, typing, drawing, photos, galleries, votes, counting the crowd), then the kinds.
{
const {kind,esc,typed:{plain,matches,near,sense,ways,shuffled,across,some,gist,whole,enough,close,perhaps,kin},duel:{marking,pair,polls,outOf,verdict,fate}}=QZ;
const X=q=>q?.x||{},say=t=>`<p class="y-say">${t}</p>`,fx=n=>{try{QZ.fx?.(n)}catch{}};
const list=t=>(Array.isArray(t)?t:String(t||'').split('\n')).map(s=>String(s).trim()).filter(Boolean);
const hash=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(36)};
const sum=l=>l.reduce((a,b)=>a+b,0);

// ---- Whether two things people typed are the same answer
const SMALL=/\b(his|her|hers|its|their|my|your|our|of|in|on|at|to|some|was|were|is|are|it|and|with)\b/g;
const core=t=>{const p=plain(t),c=p.replace(SMALL,' ').replace(/\s+/g,' ').trim()||p;return c.split(' ').map(w=>w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w).join(' ')||String(t||'').trim().toLowerCase()};
// One letter added, dropped, changed or swapped with the next, in words of seven letters or more
function slip(a,b){
  if(Math.min(a.length,b.length)<7||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
  return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2);
}
const same=(a,b)=>{a=core(a);b=core(b);return!!a&&!!b&&(a===b||slip(a,b)&&!QZ.typed?.unlike(a,b))};
const truth=(t,a)=>[a,...String(a||'').split(/\s*\/\s*|\s+or\s+/i)].some(x=>same(t,x));
// The same as the marking would have it: near misses, the words in another order, and whatever people put in front of what they mean
const LEAD=/^(?:(?:oh|well|er|um|because|just|probably|i (?:ve|m|d|am|have|had)|got|have|having|that s|that is|it s|it is|he s|she s|they re|they are|my|your|his|her|our|some)\s+)+/,bald=t=>plain(t).replace(LEAD,'');
// Words that say how much or what sort of the same thing: an old tissue and some tissues are both a tissue. Not where they are part of a name, or make it something else
const SORT=/^(?:(?:old|big|little|small|tiny|huge|large|great big|massive|some|few|lots?|loads?|loads of|lots of|lot of|bits?|bit of|bits of|pieces?|piece of|pieces of|couple of|pairs? of|pack of|packet of|bunch of|pile of|nice|lovely|horrible|smelly|used|dirty|mucky|spare|empty|broken|random|odd|single|very|really|more|another|one|two|several|many|any|all the|your own|my own)\s+)+/,
  FIXED=/^(?:big (?:ben|mac|toes?|wheel|bang|brother|issue|dipper|top|apple|bird|game|cats?|sisters?|boys?|girls?)|little (?:fingers?|toes?|mermaid|red|women|chef|owls?|brothers?|sisters?|ones?|terns?)|small (?:talk|print|hours)|old (?:man|men|woman|women|lady|ladies|people|person|age|spice|trafford|bill|english|friends?|boys?|girls?|kent road|testament|school|fashioned)|great (?:big )?(?:aunts?|uncles?|dane|wall)|odd (?:jobs?|ones?)|two (?:left feet|pence|faced|tone)|one (?:direction|way|day|another)|all the (?:time|best)|single (?:malt|bed|people)|spare (?:rooms?|time|ribs?|tyres?|parts?)|dirty (?:dancing|harry|dishes|washing|laundry|plates)|dead|empty nest|broken (?:heart|leg|arm)|some(?:one|body|thing)|used cars?|another (?:time|day))(?:\s|$)/;
const kernel=t=>{const b=bald(t),k=FIXED.test(b)?b:b.replace(SORT,'');return core((k.trim()||b).replace(/([a-z]{2})ies\b/g,'$1y').replace(/(x|ch|sh|ss)es\b/g,'$1'))};
const alike=(a,b)=>{if(same(a,b))return true;const m=kernel(a);if(m.length>2&&m===kernel(b))return true;const x=bald(a),y=bald(b);return!!x&&!!y&&(x===y||near(x,y)||near(y,x)||sense(x,y))};

// ---- One team up, the others guessing. What the team that is up sends begins with this mark
const UP='▸',up=e=>String(e?.v||'').startsWith(UP),guess=v=>String(v||'').replace(/^▸+/,'');
// 'up', 'rest', or 'all' when the page hasn't said who is up
const part=ctx=>ctx.acting===true||ctx.secret?'up':ctx.act?ctx.act.n&&ctx.act.n===ctx.me?'up':'rest':ctx.acting===false?'rest':'all';
// Whether another device of the team that is up has the pen. What there is to do then: to take it over, with what there is so far
const lent=ctx=>part(ctx)==='up'&&!!ctx.pen&&ctx.pen!=='me';
function lending(box,ctx,what,take){box.innerHTML=`<p class="y-note"><b>${esc(ctx.pen)}</b> ${what}</p><p class="y-taking"><button type="button" class="y-alt">${take}</button></p>`;box.onclick=e=>{if(e.target.closest('button'))ctx.take?.()};return{update(){},stop(){box.onclick=null}}}
// soon: what whoever is up does before the others can guess, in a quiz that runs itself. act.s is 1 then, and 2 once they have begun
const upNow=(ctx,does,soon)=>{
  const a=ctx?.act,mine=part(ctx)==='up',up_=`<p class="y-up">Up now <b>${esc(a?.n)}</b></p>`;if(!a?.n||!a.s)return a?.n&&!mine?`${up_}${does?say(does):''}`:say(does);
  if(a.s===1)return mine?'':`${up_}${say(soon||'Getting ready')}${a.p?help(`Instead of ${esc(a.p)}`):''}`;
  const l=tried(ctx);return mine?l:`<div class="${l?'y-upto':''}">${up_}${does?say(does):''}</div>${l}`;
};
// The guesses so far, the newest first. The words of one that is close are never sent, only that it was. A new one comes in, and the others stay as they are when the screen is drawn again
let shownK='';
function tried(ctx){
  const a=ctx?.act,l=a?.l||[];if(!l.length)return'';const k=ctx.seed+'/'+a.k,new_=k!==shownK;shownK=k;
  return`<ul class="y-tries ${ctx.small?'y-small':''}">${l.slice(ctx.small?ctx.v?.g?-2:-4:-6).reverse().map(([,n,v,m],i)=>`<li class="${m===1?'y-yes':m===2?'y-near':''} ${new_&&!i?'y-new':''}"><b>${esc(n)}</b> ${m===1?'has got it':m===2?'is very close':`“${esc(v)}”`}</li>`).join('')}</ul>`;
}
// How good a guess is: right, worth the quizmaster's look, or wrong
function grade(v,a){
  v=guess(v);if(!v.trim())return 0;if(matches(v,a)||truth(v,a))return 1;
  const w=core(a).split(' ').filter(s=>s.length>2),g=core(v).split(' ');return w.length>1&&w.some(s=>g.includes(s))?null:0;
}
// ---- Guesses that the computer judges as they come, in a quiz that runs itself: 1 right, 2 close, 0 wrong
// What was drawn or done is enough without how or where: a penguin for a penguin in a hurry, a kite for flying a kite
const BARE=/^(mak(e|ing)|do(ing)?|go(ing)?|gett?(ing)?|hav(e|ing)|be(ing)?|play(ing)?|us(e|ing)|putt?(ing)?|tak(e|ing)|start(ing)?|try(ing)?|look(ing)?|someone|somebody|person|people|man|woman|men|women|boy|girl|kid|thing|something|very|really|too|many|big|small|little|old|up|out|down|off|over|into|onto|just|like|of)$/,
  WHERE=/^(in|on|at|with|without|that|who|which|from|into|through|under|over)$/i,SORTED=/([^a]y|ed|en|ful|ous|ish)$/,
  SAME=new Map('bike bicycle cycle|tv television telly|phone telephone mobile|plane aeroplane airplane aircraft|fridge refrigerator|hoover hoovering vacuum vacuuming|rabbit bunny|ship boat|lorry truck|sofa settee couch|photo photograph picture|mum mummy mother|dad daddy father|santa claus|ladybird ladybug|trousers pants|biscuit cookie|autumn fall|football soccer footballer|film movie|spectacles glasses specs|teeth tooth|goalkeeper goalie|tap faucet|torch flashlight|frying cooking'.split('|').flatMap(l=>(w=>w.map(x=>[x,w[0]]))(l.split(' '))));
const telling=t=>(l=>l.filter(w=>!BARE.test(w)).length?l.filter(w=>!BARE.test(w)):l)(gist(t).map(w=>SAME.get(w)||w));
// Whether a word is what somebody does, and not a thing that ends in the same way
const DOES=w=>/ing$/.test(w)&&!/^(morning|evening|building|ceiling|king|ring|wing|spring|string|swing|wedding|pudding|stocking|thing|viking|clothing|earring|painting|lightning)$/.test(w);
// The part of an answer that says what it is, and the rest says only where, how or doing what
const about=a=>{const w=String(a).split(/\s+/),i=w.findIndex((t,i)=>i>0&&(WHERE.test(t)||DOES(plain(t)))&&gist(w.slice(0,i).join(' ')).some(x=>!BARE.test(x)&&!DOES(x)));return i>0?w.slice(0,i).join(' '):''};
function hit(v,a,title){
  v=tidy(v);if(!v||!tidy(a))return 0;if(matches(v,a)||truth(v,a)||ways(a).some(w=>alike(v,w)||whole(v,w)))return 1;const x=telling(v),is=(a,b)=>near(a,b);
  if(!title)for(const w of ways(a))for(const p of [about(w),w]){
    let y=p?telling(p):[];if(y.some(t=>!DOES(t)))y=y.filter(t=>!DOES(t));if(!y.length)continue;const last=y[y.length-1],rest=y.slice(0,-1),sort=rest.filter(t=>SORTED.test(t)),need=rest.filter(t=>!SORTED.test(t));
    if(x.some(t=>is(t,last))&&need.every(n=>x.some(t=>is(t,n)||t.length>3&&(n.endsWith(t)||n.startsWith(t))))&&(!sort.length||x.length>1))return 1;
    if(/^\w+ing\b/i.test(tidy(p))&&enough(x.join(' '),y.join(' ')))return 1;
  }
  const u=x.join(' '),start=(a,b)=>{let n=0;while(n<a.length&&a[n]===b[n])n++;return n>3};
  return ways(a).some(w=>{const y=telling(w),z=y.join(' ');return x.some(t=>!BARE.test(t)&&y.some(n=>is(t,n)||start(t,n)||t.length>3&&(n.includes(t)||t.includes(n)&&n.length>3)))||!BARE.test(u)&&(close(u,z)||perhaps(u,z)||kin(u,z))})?2:0;
}
// Everyone who guesses right scores. The team that was up is left out: the pages give it the best of what the others earn
function guessed(entries,votes,a){
  const o={};for(const e of entries)if(!up(e))o[e.id]=grade(e.v,a);
  const who=new Set(entries.filter(up).map(e=>e.id));
  for(const e of votes)if(!who.has(e.id)){const g=grade(e.v,a);o[e.id]=o[e.id]===1||g===1?1:o[e.id]===null||g===null?null:0}
  return o;
}
// The answer to something performed or drawn, and who guessed it. said: what the answer says of the team that was up
// The first of several ways to say an answer
const main_=t=>tidy(t).split(' / ')[0];
const revealed=(r,said,also='')=>{
  const l=(r.s||[]).filter(x=>x[0]!==r.n),w=l.filter(x=>x[1]>=1).map(x=>x[0]),by=r.o&&w.length>1?`${esc(w[0])} got it first, then ${esc(some(w.slice(1)))}`:`Guessed by ${esc(some(w))}`;
  return`<p class="y-num y-pop"><b>${esc(main_(r.a))}</b></p>${also}${w.length?say(by):l.length&&!r.wait?say('Nobody got it'):''}${r.n?`<p class="y-help">${said} by ${esc(r.n)}</p>`:''}`;
};
// Whether any guess waits for the quizmaster
const waiting=(l,v,a)=>[...l.filter(e=>!up(e)),...v].some(e=>grade(e.v,a)===null)?{wait:1}:{};

// ---- Choosing one thing. items: [{v value, h markup, l spoken label}]
function chooser(box,items,value,set,o={}){
  box.innerHTML=`${o.top||''}<div class="y-pick ${o.cls||''}" role="group" aria-label="${esc(o.label||'Choose one')}">${items.map((it,i)=>`<button type="button" data-n="${i}" ${it.l?`aria-label="${esc(it.l)}"`:''}>${it.h}<i aria-hidden="true"></i></button>`).join('')}</div>`;
  const g=box.querySelector('.y-pick'),bs=[...g.children],show=v=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',items[i].v===v));show(value);
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=items[b.dataset.n].v;show(v);set(v)};
  return{update:show,stop(){}};
}
// Typing one thing
function typing(box,value,set,o={}){
  box.innerHTML=`<label class="y-t">${o.head?`<span>${o.head}</span>`:''}<input type="text" autocomplete="off" enterkeyhint="done" maxlength="${o.max||80}" placeholder="${esc(o.ph||'')}" ${o.head?'':`aria-label="${esc(o.label||'Your answer')}"`}></label>`;
  const i=box.querySelector('input'),show=v=>{if(document.activeElement!==i)i.value=v||''};show(value);
  i.oninput=()=>set(i.value);i.onkeydown=e=>{if(e.key==='Enter')i.blur()};return{update:show,stop(){}};
}
// One guess after another, each sent whole and judged by itself, in a quiz that runs itself. What is half typed is kept while the screen round it is drawn again
const drafts={};
function guessing(box,value,set,ctx,o={}){
  const id=ctx.seed;let sent='',told=-1;box.innerHTML=`<div class="y-guess"><label class="y-t"><input type="text" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="${o.max||60}" placeholder="${esc(o.ph||'What is it?')}" aria-label="${esc(ctx.label||'Your guess')}" data-own></label><button type="button" class="y-go">Guess</button></div><p class="y-tip" role="status">Guess as often as you like.</p>`;
  const w=box.firstChild,i=box.querySelector('input'),b=box.querySelector('button'),tip=box.lastChild;i.value=drafts[id]||'';i.oninput=()=>{drafts[id]=i.value;if(i.value)tip.classList.remove('y-no-')};
  const go=()=>{const t=tidy(i.value);if(!t)return i.focus();i.value=drafts[id]='';i.dispatchEvent(new Event('input',{bubbles:true}));if(plain(t)===plain(sent)){tip.textContent='You’ve said that one.';return}sent=t;tip.textContent='';tip.className='y-tip';set(t)};
  b.onpointerdown=e=>e.preventDefault();b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}};
  const turn=c=>{
    const a=c?.act||{},got=(a.g||[]).includes(c?.id),l=(a.l||[]).filter(x=>x[0]===c?.id),x=l[l.length-1],k=`${a.k}/${got}`;
    if(got){if(told!=='got'){told='got';if(sent||x)fx('right');box.innerHTML='<p class="y-ready">You’ve got it</p><p class="y-note">Not a word. The others are still guessing.</p>'}return}
    if(!x||k===told||tidy(x[2])&&sent&&plain(x[2])!==plain(sent))return;const first=told===-1;told=k;if(first&&!sent)return;if(tip.dataset.x===JSON.stringify(x)&&!sent)return;tip.dataset.x=JSON.stringify(x);
    tip.textContent=x[3]===2?'So close. Say it another way.':`“${x[2]}”? Not that. Have another go.`;tip.className='y-tip '+(x[3]===2?'y-near':'y-no-');if(x[3]!==2)fx('wrong');
  };turn(ctx);
  return{update(){},turn,stop(){}};
}
const note=(box,h)=>{box.innerHTML=`<p class="y-note">${h}</p>`;return{update(){},stop(){}}};

// ---- Fields in the editor
const field=(l,f,v,more='')=>`<label class="y-f">${l} <input data-f="${f}" value="${esc(v??'')}" ${more}></label>`;
const lines=(l,f,v,more='',rows=4)=>`<label class="y-f">${l} <textarea data-f="${f}" rows="${rows}" ${more}>${esc(list(v).join('\n'))}</textarea></label>`;
const choice=(l,f,v,os)=>`<label class="y-f">${l} <select data-f="${f}">${os.map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('')}</select></label>`;
const help=t=>`<p class="y-help">${t}</p>`;
// Keeps a question's own fields up to date. LISTS holds one thing on each line. again: fields that change what else is shown
const LISTS=['more','names','o'];
function fields(box,q,change,h,again=[]){
  q.x=q.x||{};const draw=()=>{box.innerHTML=`<div class="y-ed">${h(q.x)}</div>`};draw();
  box.oninput=e=>{const f=e.target.dataset?.f;if(!f)return;const v=e.target.value;q.x[f]=LISTS.includes(f)?v.split('\n').map(s=>s.trim()).filter(Boolean):v;change();if(again.includes(f)){draw();box.querySelector(`[data-f="${f}"]`)?.focus()}};
  box.onchange=null;
}

// ---- Drawings. Kept as D1. and then each stroke: a colour, a thickness, its first point, and the way to each next point
const W=800,H=600,CH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',ROOM=11600;
const INK=[['Black','#1c1420'],['Red','#cf3219'],['Yellow','#f6b91c'],['Green','#1f7a45'],['Blue','#1261ad'],['Pink','#ee86a6'],['Brown','#8a5426'],['Rubber','#ffffff']],NIB=[6,16,40],NIBS=['Thin','Medium','Thick'];
const at2=n=>CH[n>>6]+CH[n&63];
const strokeText=s=>{
  let o=CH[s.c]+CH[s.w]+at2(s.p[0][0])+at2(s.p[0][1]),[x,y]=s.p[0];
  for(const [a,b] of s.p.slice(1)){const i=a-x,j=b-y;o+=Math.abs(i)<=31&&Math.abs(j)<=31?CH[i+31]+CH[j+31]:'_'+at2(a)+at2(b);x=a;y=b}
  return o;
};
const pack=l=>l.length?'D1.'+l.map(strokeText).join('.'):'';
// Reads a drawing. Anything that isn't one gives no strokes
function unpack(t){
  t=String(t||'');if(!/^D1(\.[\w-]{6,})+$/.test(t)||t.length>14000)return[];
  const out=[],num=s=>CH.indexOf(s[0])*64+CH.indexOf(s[1]);
  for(const s of t.split('.').slice(1)){
    const c=CH.indexOf(s[0]),w=CH.indexOf(s[1]);let x=num(s.slice(2,4)),y=num(s.slice(4,6)),i=6;if(!INK[c]||!NIB[w]||x>W||y>H)continue;const p=[[x,y]];
    while(i<s.length){if(s[i]==='_'){if(i+5>s.length)break;x=num(s.slice(i+1,i+3));y=num(s.slice(i+3,i+5));i+=5}else{if(i+2>s.length)break;x+=CH.indexOf(s[i])-31;y+=CH.indexOf(s[i+1])-31;i+=2}
      x=Math.max(0,Math.min(W,x));y=Math.max(0,Math.min(H,y));p.push([x,y])}
    out.push({c,w,p});
  }
  return out;
}
// Leaves out points that hardly bend the line
function thin(p,e){
  if(p.length<3)return p;const keep=new Set([0,p.length-1]),todo=[[0,p.length-1]];
  while(todo.length){const [a,b]=todo.pop(),[x,y]=p[a],dx=p[b][0]-x,dy=p[b][1]-y,l=Math.hypot(dx,dy);let far=0,at=0;
    for(let i=a+1;i<b;i++){const d=l?Math.abs((p[i][0]-x)*dy-(p[i][1]-y)*dx)/l:Math.hypot(p[i][0]-x,p[i][1]-y);if(d>far){far=d;at=i}}
    if(far>e){keep.add(at);todo.push([a,at],[at,b])}}
  return p.filter((_,i)=>keep.has(i));
}
// The same drawing in no more than so many characters
function lighter(t,room){for(const e of [2,4,7,12,20]){if(t.length<=room)break;t=pack(unpack(t).map(s=>({...s,p:thin(s.p,e)})))}
  if(t.length<=room)return t;const l=t.split('.');while(l.length>2&&l.join('.').length>room)l.pop();return l.join('.')}
const path=p=>{let d=`M${p[0]}`;if(p.length===1)return d+'h.1';for(let i=1;i<p.length-1;i++)d+=`Q${p[i]} ${(p[i][0]+p[i+1][0])/2},${(p[i][1]+p[i+1][1])/2}`;return d+`L${p[p.length-1]}`};
// A drawing as a picture. again: its strokes come up one after another
function svg(t,label,again){
  const l=unpack(t),each=again?Math.min(.35,6/Math.max(1,l.length)):0;
  return `<svg class="y-art ${again?'y-again':''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label||'A drawing')}"><rect width="${W}" height="${H}" fill="#fff"/>${l.map((s,i)=>`<path d="${path(s.p)}" fill="none" stroke="${INK[s.c][1]}" stroke-width="${s.c===7?NIB[s.w]*1.5:NIB[s.w]}" stroke-linecap="round" stroke-linejoin="round" ${again?`style="animation-delay:${(i*each).toFixed(2)}s"`:''}/>`).join('')}</svg>`;
}
let wide='',left=0;
const hands='<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',back='<path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12H9"/>',bin='<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',grow='<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',shrinkI='<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>';
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
// Paper to draw on with a finger, a mouse, a stylus, or the arrow keys. live: sends the drawing while a line is still being drawn
function pad(box,value,set,o={}){
  const can=!!window.HTMLDialogElement?.prototype.showModal&&!o.tv,name=o.label||'Your drawing';
  box.innerHTML=`<div class="y-draw ${o.tv?'y-far':''}"><div class="y-paper" role="application" tabindex="0" aria-label="${esc(name)}: paper. Press Enter to draw with the arrow keys"><canvas></canvas><b class="y-pen" hidden></b></div>
<div class="y-tools"><div class="y-inks" role="group" aria-label="Colour">${INK.map(([n,c],i)=>`<button type="button" data-c="${i}" aria-label="${n}" title="${n}" style="--ink:${c}"><span>${i===7?'Rub':''}</span></button>`).join('')}</div>
<div class="y-nibs" role="group" aria-label="Thickness">${NIB.map((n,i)=>`<button type="button" data-w="${i}" aria-label="${NIBS[i]}" title="${NIBS[i]}"><span style="--nib:${[5,12,24][i]}px"></span></button>`).join('')}</div>
<div class="y-does"><button type="button" data-d="undo">${ic(back)}<em>Undo</em></button><button type="button" data-d="clear">${ic(bin)}<em>Clear</em></button>${can?`<button type="button" data-d="wide">${ic(grow)}<em>Bigger</em></button>`:''}</div></div><p class="y-tip" role="status"></p></div>`;
  const all=box.firstElementChild,paper=all.querySelector('.y-paper'),cv=paper.firstElementChild,pen=paper.lastElementChild,tip=all.querySelector('.y-tip'),g=cv.getContext('2d');
  if(o.tv)tip.textContent='Press OK to draw with the arrows.';let l=unpack(value),past=[],now=null,id=null,c=0,w=1,k=1,sent=new Set([value||'']),last=value||'',dlg=null,late=0,stylus=0,keys=false,down=false,x=W/2,y=H/2,step=0,off=false;
  const ink=s=>{g.strokeStyle=g.fillStyle=INK[s.c][1];g.lineWidth=s.c===7?NIB[s.w]*1.5:NIB[s.w];g.lineCap=g.lineJoin='round'};
  function line(s){const p=s.p;ink(s);g.beginPath();g.moveTo(...p[0]);if(p.length===1)g.lineTo(p[0][0]+.1,p[0][1]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);if(p.length>1)g.lineTo(...p[p.length-1]);g.stroke()}
  function draw(){g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);l.forEach(line);if(now)line(now)}
  let asked=0;const soon=()=>{if(!asked)asked=requestAnimationFrame(()=>{asked=0;draw()})};
  function fit(){const r=cv.getBoundingClientRect();if(!r.width)return;const n=Math.round(r.width*Math.min(3,window.devicePixelRatio||1));if(cv.width!==n){cv.width=n;cv.height=Math.round(n*H/W);k=n/W}draw();move()}
  const move=()=>{pen.hidden=!keys;pen.style.left=x/W*100+'%';pen.style.top=y/H*100+'%';pen.classList.toggle('on',down)};
  const tools=()=>{for(const b of all.querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',+b.dataset.c===c);for(const b of all.querySelectorAll('[data-w]'))b.setAttribute('aria-pressed',+b.dataset.w===w);all.querySelector('[data-d=undo]').disabled=!l.length&&!past.length;all.querySelector('[data-d=clear]').disabled=!l.length};
  function tell(){if(off)return;const t=pack(now&&now.p.length>1?[...l,{...now,p:thin(now.p,1)}]:l);if(t.length>ROOM||t===last)return;last=t;sent.add(t);set(t)}
  function start(px,py){now={c,w,p:[[px,py]]};past.push({l});if(past.length>60)past.shift();soon()}
  function on(px,py){const q=now.p[now.p.length-1];if(Math.hypot(px-q[0],py-q[1])<2)return;now.p.push([px,py]);soon();if(o.live&&Date.now()-late>700){late=Date.now();tell()}}
  function end(){
    if(!now)return;const s={...now,p:thin(now.p,1)};now=null;let n=[...l,s];
    if(pack(n).length>ROOM)n=n.map(s=>({...s,p:thin(s.p,2.5)}));
    if(pack(n).length>ROOM){past.pop();tip.textContent='The paper is full. Undo a line to draw another.'}else{l=n;tip.textContent=''}
    draw();tools();tell();
  }
  const spot=e=>{const r=cv.getBoundingClientRect();return[Math.round(Math.max(0,Math.min(W,(e.clientX-r.left)/r.width*W))),Math.round(Math.max(0,Math.min(H,(e.clientY-r.top)/r.height*H)))]};
  paper.onpointerdown=e=>{
    if(id!==null||e.button>0)return;if(e.pointerType==='pen')stylus=Date.now();else if(e.pointerType==='touch'&&Date.now()-stylus<900)return;
    e.preventDefault();stopKeys();id=e.pointerId;try{paper.setPointerCapture(id)}catch{}start(...spot(e));
  };
  paper.onpointermove=e=>{if(e.pointerId!==id||!now)return;if(e.pointerType==='pen')stylus=Date.now();const m=e.getCoalescedEvents?.();for(const p of m?.length?m:[e])on(...spot(p))};
  paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{if(e.pointerId!==id)return;id=null;end()};
  const still=e=>{if(e.cancelable)e.preventDefault()};paper.addEventListener('touchstart',still,{passive:false});paper.addEventListener('touchmove',still,{passive:false});paper.oncontextmenu=e=>e.preventDefault();
  function stopKeys(){if(down){down=false;end()}if(keys){keys=false;tip.textContent=o.tv?'Press OK to draw with the arrows.':'';move()}}
  // Enter starts the pen, puts it down and lifts it. The arrows move it, and Escape puts it away
  paper.addEventListener('keydown',e=>{
    const enter=e.key==='Enter'||e.key===' '||e.keyCode===23,a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!keys){if(enter){e.preventDefault();e.stopPropagation();keys=true;down=false;tip.textContent=o.tv?'OK puts the pen down and lifts it. Back ends it.':'Arrows move the pen. Enter puts it down and lifts it. Escape when you’re done.';move()}return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();stopKeys();return}
    if(!enter&&!a)return;e.preventDefault();e.stopPropagation();
    if(enter){if(e.repeat)return;if(down){down=false;end()}else{down=true;start(x,y)}}
    else{step=e.repeat?Math.min(30,step+2):10;x=Math.max(0,Math.min(W,x+a[0]*step));y=Math.max(0,Math.min(H,y+a[1]*step));if(down)on(x,y)}
    move();
  });
  paper.onblur=stopKeys;
  function big(v){
    const b=all.querySelector('[data-d=wide]');if(!b)return;
    if(v&&!dlg){dlg=document.createElement('dialog');dlg.className='y-wide';dlg.setAttribute('aria-label',name);document.body.append(dlg);dlg.append(all);dlg.addEventListener('close',()=>big(false));for(const t of ['keydown','click'])dlg.addEventListener(t,e=>e.stopPropagation());dlg.showModal();wide=name}
    else if(!v&&dlg){const d=dlg;dlg=null;if(!off)box.append(all);if(d.open)d.close();d.remove();wide=''}
    b.innerHTML=dlg?`${ic(shrinkI)}<em>Done</em>`:`${ic(grow)}<em>Bigger</em>`;b.classList.toggle('y-done',!!dlg);fit();
  }
  all.querySelector('.y-tools').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.c)c=+d.c;else if(d.w)w=+d.w;else if(d.d==='wide'){big(!dlg);return}
    else{if(now)end();if(d.d==='undo'){if(past.length)l=past.pop().l;else l=l.slice(0,-1)}else{past.push({l});l=[]}tip.textContent=d.d==='clear'?'Undo brings it back.':'';draw();tell()}
    tools();
  };
  const ro=window.ResizeObserver?new ResizeObserver(fit):null;ro?.observe(cv);addEventListener('resize',fit);
  tools();fit();requestAnimationFrame(fit);if(can&&wide===name&&Date.now()-left<1500)big(true);else wide='';
  return{update(v){v=v||'';if(now||v===last||sent.has(v))return;sent.add(v);last=v;l=unpack(v);past=[];draw();tools()},
    stop(){if(now)end();const w=wide;off=true;ro?.disconnect();removeEventListener('resize',fit);cancelAnimationFrame(asked);big(false);wide=w;left=Date.now()}};
}
// Small drawings for rehearsals
const DOODLES=[[[0,1,[[250,480],[250,290],[400,160],[550,290],[550,480],[250,480]]],[1,1,[[370,480],[370,380],[430,380],[430,480]]],[2,2,[[660,120]]],[3,2,[[80,510],[720,510]]]],[[0,1,[[300,250],[280,140],[360,200],[440,200],[520,140],[500,250],[510,340],[400,400],[290,340],[300,250]]],[3,1,[[350,270]]],[3,1,[[450,270]]],[0,0,[[380,330],[400,345],[420,330]]],[0,0,[[340,310],[200,290]]],[0,0,[[460,310],[600,290]]]],[[4,2,[[120,460],[250,420],[400,470],[550,420],[690,460]]],[1,1,[[250,380],[560,380],[500,440],[300,440],[250,380]]],[0,1,[[400,380],[400,150],[520,330],[400,330]]]]];
const doodle=i=>pack(DOODLES[i%3].map(([c,w,p])=>({c,w,p})));

// ---- Photos, kept as p: and the picture's id
const shot=v=>/^p:([a-z0-9]{20})$/.exec(v||'')?.[1];
const photo=(v,ctx,label)=>`<img class="y-photo" alt="${esc(label||'A photo')}" src="${esc(QZ.src(ctx?.code,{k:'pic',id:shot(v)}))}">`;
// Makes a photo small enough to send, without anything else kept in its file
async function small(file){
  const u=URL.createObjectURL(file);
  try{const i=new Image();await new Promise((y,n)=>{i.onload=y;i.onerror=n;i.src=u});
    const s=Math.min(1,1280/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*s));c.height=Math.max(1,Math.round(i.naturalHeight*s));c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    return await new Promise((y,n)=>c.toBlob(b=>b?y(b):n(new Error('empty')),'image/jpeg',.82));
  }finally{URL.revokeObjectURL(u)}
}
// A photo, or words for anyone without a camera
function snap(box,value,set,ctx){
  const can=typeof ctx.upload==='function'&&!ctx.tv;let v=value||'',words=!can||!!v&&!shot(v),n=0,off=false,url='';
  const draw=(msg='',busy)=>{
    box.innerHTML=words?`<label class="y-t"><span>${can?'Tell us about it':'Hold it up, and say what it is'}</span><input type="text" maxlength="120" autocomplete="off" enterkeyhint="done"></label>${can?'<button type="button" class="y-link" data-g="pic">Take a photo instead</button>':''}`
      :`<div class="y-snap">${shot(v)||url?`<img class="y-photo" alt="Your photo" src="${esc(url||QZ.src(ctx.code,{k:'pic',id:shot(v)}))}">`:''}<div class="y-row"><label class="y-go ${busy?'y-busy':''}"><input type="file" accept="image/*" capture="environment" ${busy?'disabled':''}>${busy?'Sending your photo':shot(v)?'Take another':'Take a photo'}</label>${busy?'':'<label class="y-alt"><input type="file" accept="image/*">Choose a photo</label>'}</div><p class="y-tip" role="status">${esc(msg)}</p>${busy||shot(v)?'':'<button type="button" class="y-link" data-g="words">No camera? Say it in words</button>'}</div>`;
    const i=box.querySelector('input[type=text]');if(i){i.value=shot(v)?'':v;i.oninput=()=>{v=i.value.replace(/^p:/,'');set(v)};i.onkeydown=e=>{if(e.key==='Enter')i.blur()}}
    for(const f of box.querySelectorAll('input[type=file]'))f.onchange=()=>f.files[0]&&send(f.files[0]);
    const b=box.querySelector('[data-g]');if(b)b.onclick=()=>{words=b.dataset.g==='words';draw();box.querySelector('input')?.focus()};
  };
  async function send(file){
    const me=++n,old=url;draw('',true);
    try{const b=await small(file),id=await ctx.upload(b);if(off||me!==n)return;if(!/^[a-z0-9]{20}$/.test(id))throw 0;v='p:'+id;url=URL.createObjectURL(b);if(old)URL.revokeObjectURL(old);set(v);draw('Your photo is in.')}
    catch{if(!off&&me===n)draw('That photo didn’t go. Try it again.')}
  }
  draw();
  return{update(t){t=t||'';if(t===v||document.activeElement===box.querySelector('input[type=text]'))return;v=t;if(url)URL.revokeObjectURL(url);url='';n++;if(can)words=!!t&&!shot(t);draw()},stop(){off=true;if(url)URL.revokeObjectURL(url)}};
}

const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
// ---- What everyone made, drawing, photo or words, without names. The key of each comes from what it is, never from who made it
const tidy=t=>String(t||'').replace(/\s+/g,' ').trim();
const isArt=v=>/^D1\./.test(v||'');
// Entries that say the same thing are one item with more than one maker
function made(entries){
  const out=[];for(const e of [...entries].sort((a,b)=>tidy(a.v)<tidy(b.v)?-1:tidy(a.v)>tidy(b.v)?1:0)){
    const v=tidy(e.v);if(!v)continue;const kindof=isArt(v)?'g':shot(v)?'p':'t',old=out.find(o=>o[kindof]&&(kindof==='t'?plain(o.t)===plain(v)&&(plain(v)||o.t===v):o[kindof]===v));
    if(old){old.ids.push(e.id);old.n.push(e.n)}else out.push({k:hash(v),[kindof]:v,ids:[e.id],n:[e.n]});
  }
  return out;
}
const slim=(l,room=90000)=>l.map(o=>o.g?{...o,g:lighter(o.g,Math.max(1500,Math.floor(room/l.length)))}:o);
const bare=({k,t,g,p})=>({k,...(t&&{t}),...(g&&{g}),...(p&&{p})});
// two: they are given marks and not votes. all: both score, whatever the marks are
const gallery=(q,entries,seed,teams)=>{const l=made(entries);return{l:shuffled(slim(l).map(bare),'gallery'+seed+(q.t||'')),...(voted(q)&&pair(l,teams)&&{two:1,...both(q)})}};
const isMine=(o,m)=>{m=tidy(m);return!!m&&(o.k===hash(m)||!!o.t&&plain(o.t)===plain(m)&&(!!plain(m)||o.t===m))};
const look=(o,ctx,label)=>o.g?svg(o.g,label):o.p?photo(o.p,ctx,label):`<span class="y-w ${(o.t||'').length>70?'y-long':''}">${esc(o.t||'')}</span>`;
// How many columns give the largest pictures on a wide screen
const cols=n=>{let b=1,s=0;for(let c=1;c<=n;c++){const w=Math.min(84/c,28/Math.ceil(n/c)*4/3);if(w>s+.01){s=w;b=c}}return b};
function wall(l,ctx,o={}){
  const n=l.length,pics=l.some(i=>!i.t),c=pics?cols(n):n<4?1:n<9?2:3;
  return `<ol class="y-wall ${pics?'y-pics':'y-words'} ${ctx?.small?'y-small':''} ${o.cls||''}" style="--c:${c};--r:${Math.ceil(n/c)}">${l.map((i,j)=>`<li class="${i.top?'y-top':''}" style="--i:${o.cls?Math.min(n-1-j,12):Math.min(j,12)}">${o.plain?'':`<b class="y-no">${j+1}</b>`}${look(i,ctx,`Number ${j+1}`)}${i.n?`<span class="y-by">${i.mark?`<b>${outOf(i.mark)}</b> `:i.votes?`<b>${i.votes} vote${i.votes===1?'':'s'}</b> `:''}${esc(i.n.join(', '))}</span>`:''}</li>`).join('')}</ol>`;
}
// Choosing from the gallery. A team's own is left out
function voting(box,v,value,set,ctx,o={}){
  const l=(v?.l||[]).map((i,j)=>({...i,no:j+1})),own=l.filter(i=>isMine(i,ctx.mine)),rest=l.filter(i=>!own.includes(i));
  if(v?.two&&own.length===1&&rest.length===1)return marking(box,look(rest[0],ctx,'Theirs'),rest[0].k,value,set,v.all);
  if(!rest.length)return note(box,own.length?'Yours is the only one, so there’s nothing to vote for.':'Nobody has sent anything yet.');
  return chooser(box,rest.map(i=>({v:i.k,h:`<b class="y-no">${i.no}</b>${look(i,ctx,'')}`,l:`Number ${i.no}${i.t?': '+i.t:''}`})),value,set,{label:ctx.label||'Vote',cls:rest.some(i=>!i.t)?'y-pics':'y-lines',top:own.length?`<p class="y-note">Yours is number ${own[0].no}</p>`:''});
}
const seen=(d,v,ctx)=>(v=guess(v),isArt(v)?svg(v,'A drawing'):shot(v)?photo(v,ctx):esc(v));
const words=(d,v)=>!(v=guess(v))?'':isArt(v)?'A drawing':shot(v)?'A photo':v;

// ---- Votes: the most votes, a point for each, everyone who has a go, or the quizmaster's choice
const BY=[['vote','The most votes'],['each','Everyone, a point for each vote'],['pick','The quizmaster’s choice'],['all','Everyone who has a go']];
const byWords={vote:'Most votes wins',each:'A point for every vote',pick:'The quizmaster chooses',all:'A point for having a go'};
const by=q=>byWords[X(q).by]?X(q).by:'vote',voted=q=>['vote','each'].includes(by(q));
// What votes, or marks from two teams, are worth. With a point for each vote, a mark is the one vote there is, so both score. i: one of polls()
const worth=(w,i)=>w!=='each'?i.m:i.two?1:i.votes,both=q=>by(q)==='each'&&{all:1};
function judged(q,entries,votes){
  const w=by(q),o=Object.fromEntries(entries.map(e=>[e.id,0])),l=polls(made(entries),votes),any=l.some(i=>i.votes);
  for(const i of l)for(const id of i.ids)o[id]=w==='all'?1:w==='pick'||!any?null:worth(w,i);
  return o;
}
function results(q,entries,votes){
  const l=polls(slim(made(entries)),votes),v=voted(q),two=v&&l[0]?.two;
  return{none:v&&!!l.length&&!l.some(o=>o.votes),...(two&&{two,...both(q)}),l:l.map(o=>({...bare(o),n:o.n.filter(Boolean),...(two?{mark:o.mark}:v&&o.votes&&{votes:o.votes}),...(v&&o.m&&two!==2&&{top:1})})).sort((a,b)=>(b.mark||b.votes||0)-(a.mark||a.votes||0))};
}
// A kind where everyone makes something and it all goes up together
// least: the seconds a question has at the least in a quiz that runs itself. voted: whether votes decide. even: whoever wrote the question knows no more of it than anybody else
const together=o=>kind({parts:()=>5,least:60,voted,even:true,group:'Everyone together',phases:q=>['ask',voted(q)?'vote':'show'],words:q=>byWords[by(q)],check:()=>[],ask:q=>({}),
  tell:results,gallery,voteInput:(box,v,value,set,ctx)=>voting(box,v,value,set,ctx,o),marks:judged,seen,text:words,pretendVote:v=>v?.l?.length?v.l[Math.floor(Math.random()*v.l.length)].k:'',
  mine:(d,r,me)=>r?.two?fate(r.l,me,r.all):null,...o,
  html(d,r,ctx){if(r)return r.l?.length?`${r.none?say(r.none===3?'Only one came in, so it wins':r.none===2?'Nobody voted, so everyone who sent one scores':'No votes came in, so the quizmaster chooses'):r.two?say(esc(verdict(r.l,r.all))):''}${wall(r.l,ctx,{cls:'y-out',plain:true})}`:say('Nobody sent one this time');
    if(ctx?.v)return ctx.voting&&ctx.small?'':ctx.v.l?.length?wall(ctx.v.l,ctx):say('Nothing has come in yet');return say(o.say(d))}});

// ---- What the crowd says. match: whether two answers are the same
function crowd(entries,match=(a,b)=>plain(a)===plain(b)){
  const l=[];for(const e of entries){const v=tidy(e.v);if(!v)continue;const o=l.find(i=>core(i.t)===core(v)&&match(i.t,v));o?(o.ids.push(e.id),o.n.push(e.n),o.all.push(v)):l.push({t:v,ids:[e.id],n:[e.n],all:[v]})}
  const order=()=>l.sort((a,b)=>b.ids.length-a.ids.length||(a.t.toLowerCase()<b.t.toLowerCase()?-1:1));order();
  // Two that are each the same as a third are the same as one another
  const one=(a,b)=>[...new Set(a.all)].some(x=>[...new Set(b.all)].some(y=>match(x,y)));
  for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(one(l[i],l[j])){for(const k of ['ids','n','all'])l[i][k].push(...l[j][k]);l.splice(j,1);j=i}
  return order();
}
// Agreeing with the most others scores. An answer nobody shares isn't agreement
function agreed(entries,l,win,coin){
  const o=Object.fromEntries(entries.map(e=>[e.id,0])),most=l[0]?.ids.length||0;
  const toss=coin&&win==='same'?tossed(l,coin):-1;for(const [n,g] of l.entries())if(win==='only'?g.ids.length===1:win!=='none'&&most>1&&g.ids.length===most&&(toss<0||n===toss))for(const i of g.ids)o[i]=1;return o;
}
// Where the most is shared, a coin settles it in games that have one, x.coin: which of the first ones it falls for, or -1 when there is nothing to settle
const tossed=(l,coin)=>{const most=l[0]?.ids.length||0,n=l.filter(g=>g.ids.length===most).length;return most>1&&n>1&&coin?coin%n:-1};
const COIN=['The coin says','The coin was asked, and says','The coin fell, and it says','One throw of the coin, and it says'];
const toss=(r,ctx)=>r.toss?`<p class="y-toss y-pop"><i aria-hidden="true"></i><span>${r.toss.n===2?'A draw.':`A draw between ${r.toss.n}.`} ${COIN[r.toss.c%COIN.length]}: <b>${esc(r.toss.t)}</b></span></p>`:'';
const counted=(l,coin)=>({...(t=>t<0?{}:{toss:{t:l[t].t.charAt(0).toUpperCase()+l[t].t.slice(1),n:l.filter(g=>g.ids.length===l[0].ids.length).length,c:coin,i:t}})(tossed(l,coin)),l:l.slice(0,8).map(g=>({t:g.t.charAt(0).toUpperCase()+g.t.slice(1),c:g.ids.length,n:g.n.filter(Boolean)})),more:sum(l.slice(8).map(g=>g.ids.length))});
const bars=(r,ctx,right=()=>false)=>r.l?.length?`<ol class="y-bars ${ctx?.small?'y-small':r.l.length>5?'y-half':''}" style="--rows:${r.l.length>5?Math.ceil(r.l.length/2):r.l.length}">${r.l.map((g,i)=>`<li class="${right(g.t)?'y-yes':r.toss?.i===i?'y-won':''}" style="--i:${r.l.length-1-i}"><i style="--w:${g.c/r.l[0].c}"></i><b>${esc(g.t)}</b><em>${g.c}</em><span>${esc(g.n.join(', '))}</span></li>`).join('')}</ol>${r.more?`<p class="y-help">and ${r.more} more</p>`:''}`:say('Nobody answered this time');
const WIN=[['same','The most popular answer'],['only','Answers nobody else gave'],['none','Nobody. It’s just for fun']];
const winWords={same:'Match the most popular answer',only:'Think of one nobody else will',none:'Just for fun'};

// ---- People to choose from: the maker's own list, or the teams playing (ctx.teams: names, or {n})
const FROM=[['names','A list of names'],['teams','The teams playing']];
const people=(d,ctx)=>[...new Set((d?.l?.length?d.l:(ctx.teams||[]).map(t=>typeof t==='string'?t:t?.n)).map(tidy).filter(Boolean))];
const pickPerson=(box,d,value,set,ctx)=>{const l=people(d,ctx);return l.length>1?chooser(box,l.map(n=>({v:n,h:`<span class="y-w">${esc(n)}</span>`})),value,set,{label:ctx.label,cls:'y-names'}):typing(box,value,set,{label:ctx.label,ph:'Type a name',max:60})};

// ==== The kinds
const pics={
  buzzer:'<path d="M4 19h16M6 19v-3h12v3M8 16a4 4 0 0 1 8 0M12 8V3M6 9L3 6M18 9l3-3"/>',draw:hands+'<path d="M12 20h8"/>',sketch:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 12c2-6 4 3 6-1s3 0 4 0M9 20h6M12 16v4"/>',
  bluff:'<path d="M3 7c6-3 12-3 18 0 0 8-3 12-9 12S3 15 3 7zM7 10q2-1 3 1M17 10q-2-1-3 1M9 15q3 2 6 0"/>',line:'<path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/>',act:'<circle cx="12" cy="5" r="2.500"/><path d="M12 8v6M12 10L5 7M12 10l7-3M12 14l-4 7M12 14l4 7"/>',
  hum:'<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',noise:'<path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12"/>',describe:'<path d="M3 5h13v9H9l-3 3v-3H3zM19 9h2v8h-2v3l-3-3h-4"/>',
  who:'<circle cx="10" cy="8" r="4"/><path d="M3 20q0-7 7-7 3 0 5 2M18 14q0-2 2-2t1.500 2.500q-1.500 1-1.500 2.500M20 20.500v.1"/>',likely:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20q0-6 6-6 3 0 4 2 1-2 4-2 6 0 6 6M12 2v3"/>',
  poll:'<path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M3 20h18"/>',rather:'<path d="M12 21v-9M12 12L5 5M12 12l7-7M5 10V5h5M14 5h5v5"/>',knows:'<path d="M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20zM10.500 11q0-1.500 1.500-1.500t1.500 1.500q0 1-1.500 1.500M12 15v.1"/>',
  fib:'<path d="M4 6h10M4 12h10M4 18h7M17 5l3 3M20 5l-3 3M17 12l1.500 1.500L21 11"/>',show:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>',hunt:'<circle cx="10" cy="10" r="6"/><path d="M14.500 14.500L21 21M10 7v3l2 1"/>',
  dare:'<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>',share:'<path d="M3 11l9-7 9 7M6 9v11h12V9M12 17s-3-1.800-3-3.700 2.400-1.900 3-.5c.6-1.400 3-1.400 3 .5S12 17 12 17z"/>'
};

// First to buzz says it aloud. The page draws the buzzer, or this does when it is given ctx.buzz
kind({id:'buzzer',name:'Buzzer',hint:'First to buzz says it aloud',group:'Answer',icon:pics.buzzer,buzz:true,make:()=>({x:{a:''}}),
  edit(box,q,change){fields(box,q,change,x=>field('Answer','a',x.a,'maxlength="200"'))},check:q=>tidy(X(q).a)?[]:['There’s no answer yet'],words:q=>tidy(X(q).a),
  ask:()=>({}),tell:()=>({}),html:(d,r,ctx)=>r||ctx?.buzzed?'':say(ctx?.typed?'First to buzz types the answer':'First to buzz says it aloud'),
  input(box,d,value,set,ctx){if(typeof ctx.buzz!=='function'){box.innerHTML='';return{update(){},stop(){}}}box.innerHTML='<button type="button" class="y-buzz">Buzz</button>';box.firstChild.onclick=()=>{fx('buzz');ctx.buzz()};return{update(){},stop(){}}},
  text:(d,v)=>v,mark:()=>null,marks:(q,l)=>Object.fromEntries(l.map(e=>[e.id,e.v?null:0])),pretend:(q,right)=>right?X(q).a:'No idea',sheet:()=>'line',
  ideas:['What is the only letter that isn’t in the name of any American state?','How many sides does a fifty pence piece have?']});

together({id:'draw',least:90,settles:()=>20000,name:'Draw it',hint:'Everyone draws the same thing, then votes',icon:pics.draw,tall:true,make:()=>({x:{by:'vote'}}),say:()=>'Everyone draws it',ask:()=>({}),
  edit(box,q,change){fields(box,q,change,x=>choice('Points go to','by',x.by,BY))},
  input:(box,d,value,set,ctx)=>pad(box,value,set,{label:ctx.label,tv:ctx.tv}),pretend:()=>doodle(Math.floor(Math.random()*3)),sheet:()=>'box',
  ideas:['Draw a horse from memory','Draw a bicycle, with every part that makes it go','Draw the quizmaster as a superhero','Draw a map of your country','Draw a cat, with your eyes shut','Draw what’s in the middle of the Earth']});

// One team draws in the first part, or live when the page sends the drawing on. The others guess
kind({id:'sketch',hit:(q,v)=>hit(guess(v),X(q).secret),turn:90,parts:()=>13,name:'Draw and guess',hint:'One team draws a secret word, the others guess',group:'Everyone together',icon:pics.sketch,secret:true,live:true,tall:true,guesses:true,phases:['ask','vote'],make:()=>({x:{secret:''}}),
  edit(box,q,change){fields(box,q,change,x=>field('What to draw','secret',x.secret,'maxlength="60" placeholder="A penguin on holiday"')+help('Only the team that draws sees this.'))},
  check:q=>tidy(X(q).secret)?[]:['There’s nothing to draw yet'],words:q=>tidy(X(q).secret),ask:()=>({}),
  gallery:(q,l)=>{const e=l.find(e=>up(e)&&isArt(guess(e.v)));return{g:e?lighter(guess(e.v),12000):''}},
  tell:(q,l,v)=>{const e=l.find(e=>up(e)&&isArt(guess(e.v)))||l.find(up);return{g:isArt(guess(e?.v))?guess(e.v):'',n:e?.n||'',a:tidy(X(q).secret),...waiting(l,v||[],X(q).secret)}},
  html(d,r,ctx){const g=r?r.g:ctx?.v?.g,live=ctx?.phase!=='vote',art=g?`<div class="y-one ${ctx?.small?'y-small':''} ${r?'y-told':''}">${svg(g,'The drawing',!r&&!live)}</div>`:'';
    if(r)return revealed(r,'Drawn',art||(r.n?say('There’s no drawing this time'):''));if(ctx?.act?.s&&part(ctx)==='up'&&!lent(ctx))return upNow(ctx,'','');if(live&&ctx?.acting===true&&!lent(ctx))return say('No letters or numbers');
    if(g&&ctx?.act?.s)return`<div class="y-live">${art}<div><p class="y-help">Drawn by ${esc(lent(ctx)?ctx.pen:ctx.act.n)}</p>${tried(ctx)}</div></div>`;
    if(g)return art+(ctx?.voting&&ctx.small?'':lent(ctx)?help(`Drawn by ${esc(ctx.pen)}`):say('What is it?'));return ctx?.v&&!live?say('There’s no drawing this time'):upNow(ctx,'Drawing, with no letters or numbers','Getting ready to draw')},brief:()=>'Draw what it says here, for everyone else to guess. No letters or numbers.',
  input(box,d,value,set,ctx){
    if(lent(ctx))return lending(box,ctx,'is drawing for your team.','Draw here instead');
    if(part(ctx)==='up'){box.innerHTML='<div class="y-slim"></div><div></div>';const [a,b]=box.children;card(a,ctx,'Draw this. No letters or numbers');return pad2(b,value,set,ctx)}
    if(ctx.act?.s)return guessing(box,value,set,ctx);return typing(box,value,v=>set(guess(v)),{label:ctx.label||'Your guess',ph:'Type it as soon as you know',max:60})},
  voteInput:(box,v,value,set,ctx)=>part(ctx)==='up'||up({v:ctx.mine})?note(box,'This one is yours. Not a word.'):typing(box,value||guess(ctx.mine),s=>set(guess(s)),{label:'Your guess',ph:'What is it?',max:60}),
  marks:(q,l,v)=>guessed(l,v||[],X(q).secret),seen,text:words,pretend:(q,right)=>right?tidy(X(q).secret):'A potato',pretendUp:()=>UP+doodle(1),sheet:()=>'none',
  ideas:['Guess the animal','Guess the saying','Guess the film']});
function pad2(box,value,set,ctx){
  const p=pad(box,guess(value),v=>set(UP+v),{label:'Your drawing',tv:ctx.tv,live:true});if(!up({v:value}))set(UP);let e=null;if(ctx.act?.s){e=document.createElement('p');e.className='y-heard';box.prepend(e)}
  // The latest guess, over the paper: whoever draws sees little else
  const turn=c=>{const l=c?.act?.l,x=l?.[l.length-1],t=!x?'Everyone sees it as you draw.':x[3]===1?`${x[1]} has got it`:x[3]===2?`${x[1]} is very close`:`${x[1]}: “${x[2]}”`;if(e.textContent!==t){e.textContent=t;e.classList.toggle('y-yes',x?.[3]===1)}};if(e)turn(ctx);
  return{update:v=>p.update(guess(v)),stop:p.stop,...(e?{turn}:{})};
}

// The secret, covered until it is pressed
function card(box,ctx,rule){
  const t=tidy(ctx.secret?.t??(typeof ctx.secret==='string'?ctx.secret:''));if(!t){box.innerHTML=`<p class="y-note">You’re up. ${esc(rule)}.</p>`;return}
  let on=!!ctx.ready;const draw=()=>{box.innerHTML=`<button type="button" class="y-secret" aria-expanded="${on}">${on?`<b>${esc(main_(t))}</b><span>${ctx.tv?'OK hides it':`${esc(rule)}. Press to hide`}</span>`:'<b>You’re up</b><span>Press to see your secret. Keep it to yourself</span>'}</button>`;box.firstChild.onclick=()=>{on=!on;draw();box.firstChild.focus()}};draw();
}
// Everyone invents a false answer to a strange but true question, then looks for the true one
const invent=t=>{t=tidy(t).replace(/^["'“‘]+|["'”’]+$/g,'').replace(/[.!,;:\s]+$/,'');return t.charAt(0).toUpperCase()+t.slice(1)};
// Whether something typed is the true answer, or near enough. `or` has other ways of putting it, and the question's words may stand round it
const known=(q,t)=>{const a=[X(q).a,q?.or].filter(Boolean).join(' / ');return!!tidy(t)&&!!a&&(truth(t,a)||matches(t,a,q.t)||ways(a).some(w=>sense(t,w)))};
// Somebody who typed the truth is told, and makes up a lie as well. Their answer is then this mark, what they typed first, and their lie on a line of its own
const KNEW='✓',spoke=v=>{v=String(v||'');if(v[0]!==KNEW)return{t:v,k:''};const i=v.indexOf('\n');return i<0?{t:'',k:v.slice(1)}:{t:v.slice(i+1),k:v.slice(1,i)}};
function lies(q,entries){
  const x=X(q),a=invent(String(x.a||'').split(/\s*\/\s*/)[0]),l=[{k:hash(a),t:a,true:1,ids:[],n:[]}],one=e=>({...e,...spoke(e.v)});
  const has=(o,id,n)=>{if(id!==undefined&&!o.ids.includes(id)){o.ids.push(id);o.n.push(n)}},add=(t,id,n)=>{t=invent(t);if(!t)return;const o=known(q,t)?l[0]:l.find(i=>!i.true&&same(i.t,t));if(o)has(o,id,n);else l.push({k:hash(t),t,ids:id===undefined?[]:[id],n:id===undefined?[]:[n],...(id===undefined&&{ours:1})})};
  for(const e of entries.map(one).sort((a,b)=>tidy(a.t)<tidy(b.t)?-1:tidy(a.t)>tidy(b.t)?1:0)){if(e.k&&known(q,e.k))has(l[0],e.id,e.n);add(e.t,e.id,e.n)}
  for(const m of list(x.more))if(l.length<4)add(m);
  return l;
}
const myLie=(o,m)=>!!tidy(spoke(m).t)&&same(o.t,invent(spoke(m).t));
// How the answer comes up, a piece at a time: [ms, what, which of r.l]. 'votes' says that they are in, 'lie' shows one, 'fell' who chose it, 'by' who wrote it, 'wait' the breath before the truth, and 'end' everything.
// Lies that nobody chose go by quickly, the least believed first
function unfold(r){
  if(!r?.l)return[];const l=r.l.map((o,i)=>[o,i]).filter(([o])=>!o.yes).sort((a,b)=>a[0].f.length-b[0].f.length),quiet=l.filter(([o])=>!o.f.length).length,slow=l.length-quiet,out=[[0,'votes']];
  const q=quiet?Math.min(1100,3600/quiet):0,s=slow?Math.min(1,13000/(slow*3300)):1;let t=1300;
  for(const [o,i] of l){out.push([t,'lie',i]);if(o.f.length){out.push([t+1100*s,'fell',i],[t+2200*s,'by',i]);t+=3300*s}else{out.push([t+q*.4,'by',i]);t+=q}}
  out.push([t,'wait'],[t+1500,'end']);return out.map(([t,...x])=>[Math.round(t),...x]);
}
kind({id:'bluff',least:60,parts:()=>5,name:'Bluff',hint:'Invent a false answer, then find the true one',group:'Everyone together',icon:pics.bluff,phases:['ask','vote'],make:()=>({x:{a:'',more:[]}}),
  edit(box,q,change){fields(box,q,change,x=>field('The true answer','a',x.a,'maxlength="80"')+lines('Spare false answers, one on each line','more',x.more,'placeholder="Used when only a few teams are playing"',3)+help('Best with something strange but true. A point for finding the truth, and one for each team you fool.'))},
  check(q){const x=X(q),o=[];if(!tidy(x.a))o.push('There’s no true answer yet');if(tidy(x.a).length>80)o.push('The true answer is long enough to stand out');if(list(x.more).some(m=>known(q,m)))o.push('A spare false answer is the same as the true one');return o},
  words:q=>tidy(X(q).a),ask:()=>({}),
  gallery:(q,l,seed)=>({l:shuffled(lies(q,l).filter(o=>o.t).map(bare).sort((a,b)=>a.k<b.k?-1:1),'bluff'+seed+(q.t||''))}),
  tell(q,l,votes=[]){const g=lies(q,l),name=Object.fromEntries([...l,...votes].filter(e=>e.n).map(e=>[e.id,e.n])),knew=g[0].ids;
    return{l:g.filter(o=>o.t).map(o=>({k:o.k,t:o.t,n:o.n.filter(Boolean),f:votes.filter(v=>v.v===o.k&&!o.ids.includes(v.id)&&!knew.includes(v.id)).map(v=>name[v.id]).filter(Boolean),...(o.true&&{yes:1}),...(o.ours&&{ours:1})})).sort((a,b)=>(a.yes||0)-(b.yes||0)||a.f.length-b.f.length)}},
  // The truth first, then the lies, the most believed first. While it is coming up, one at a time in the same place
  html(d,r,ctx){if(r){const l=r.l.map((o,i)=>({...o,i})).sort((a,b)=>(b.yes||0)-(a.yes||0)||b.f.length-a.f.length);return `<ol class="y-lies ${ctx?.small?'y-small':r.l.length>4?'y-half':''}" style="--rows:${r.l.length>4?Math.ceil(r.l.length/2)+1:r.l.length}">${l.map((o,j)=>`<li class="${o.yes?'y-yes':''}" data-u="${o.i}" style="--i:${(j*Math.min(1,5/r.l.length)).toFixed(2)}"><b>${esc(o.t)}</b><span>${o.yes?`The truth${o.n.length?`. ${esc(some(o.n))} knew it`:''}`:o.ours?'Nobody here wrote this one':o.n.length?`By ${esc(some(o.n))}`:'Made up'}</span>${o.f.length||o.yes&&!o.n.length?`<em class="${o.f.length?'':'y-no1'}">${o.yes?o.f.length?`Found by ${esc(some(o.f))}`:'Nobody found it':`Fooled ${esc(some(o.f))}`}</em>`:''}</li>`).join('')}<li class="y-hush" aria-hidden="true"><b>And the truth is…</b></li></ol>`}
    if(ctx?.v)return ctx.voting&&ctx.small?'':wall(ctx.v.l||[],ctx);return say('Make up an answer that sounds true')},
  unfold,
  // Whether somebody has nothing to choose afterwards, as they knew it
  sits:(q,v)=>!!spoke(v).k||known(q,spoke(v).t),
  // t: what somebody typed that turned out to be true. Gives the answer that says so, with room for a lie, or nothing when they have typed something else since
  knew:(v,t)=>{const o=spoke(v);return tidy(o.t)===tidy(t)?`${KNEW}${o.k||tidy(t)}\n`:''},known,lie:v=>spoke(v).t,
  input(box,d,value,set,ctx){
    let k=spoke(value).k;box.innerHTML='<p class="y-knew" role="status" hidden><b>That’s the truth!</b> Now make one up. You score for knowing.</p><div></div>';const p=box.firstChild,h=typing(box.lastChild,spoke(value).t,t=>set(k?`${KNEW}${k}\n${t}`:t),{label:ctx.label,max:80,ph:'Your made-up answer'}),i=box.querySelector('input'),show=()=>{p.hidden=!k;i.placeholder=k?'A lie this time':'Your made-up answer'};show();
    return{update(v){const o=spoke(v);if(o.k!==k||!o.t&&o.k){const new_=o.k&&!o.t&&!!i.value;k=o.k;if(new_)i.value='';show();if(new_)QZ.pad?.check?.()}h.update(o.t)},stop(){}};
  },
  voteInput(box,v,value,set,ctx){if(spoke(ctx.mine).k)return note(box,'You know the truth, so there’s nothing for you to choose. Don’t tell the others.');const l=(v?.l||[]).map((o,i)=>({...o,no:i+1})).filter(o=>!myLie(o,ctx.mine));if(!l.length)return note(box,'There’s nothing to choose from yet.');
    return chooser(box,l.map(o=>({v:o.k,h:`<b class="y-no">${o.no}</b><span class="y-w">${esc(o.t)}</span>`,l:`Number ${o.no}: ${o.t}`})),value,set,{label:ctx.label,cls:l.length>4?'y-lines y-many':'y-lines'})},
  marks(q,l,votes=[]){const g=lies(q,l),o=Object.fromEntries([...l,...votes].map(e=>[e.id,0])),knew=g[0].ids;for(const i of knew)o[i]=1;
    for(const v of votes){if(knew.includes(v.id))continue;const i=g.find(i=>i.k===v.v);if(!i||i.ids.includes(v.id))continue;if(i.true)o[v.id]+=1;else for(const w of i.ids)o[w]+=1}return o},
  // How it went for one player, in words. A lie that nobody chose isn't mentioned
  mine(d,r,me){const who=l=>l.length>2?`${l.length} of them`:some(l),l=r?.l||[],a=l.find(o=>o.yes)||{n:[],f:[]},own=l.filter(o=>!o.yes&&o.n.includes(me)),got=[...new Set(own.flatMap(o=>o.f))],by=l.find(o=>!o.yes&&o.f.includes(me)),also=got.length?`fooled ${who(got)}`:'';
    if(a.n.includes(me))return{t:`You knew the truth${also?`, and ${also}`:''}`,yes:1};if(a.f.includes(me))return{t:`You found the truth${also?` and ${also}`:''}`,yes:1};
    const fell=by?by.n.length?`${who(by.n)} fooled you`:'You fell for a lie':'';return also?{t:`You ${also}${fell?`, but ${by.n.length?fell:'fell for a lie'}`:''}`,yes:1}:{t:fell}},
  text:(d,v)=>{const o=spoke(v);return o.t||o.k},pretend:(q,right)=>right?tidy(X(q).a).split('/')[0].trim():'A very small trombone',pretendVote:v=>v?.l?.length?v.l[Math.floor(Math.random()*v.l.length)].k:'',auto:true,sheet:()=>'line',
  ideas:['Wombats are the only animals known to make droppings in what shape?','In 1932, the Australian army went out to fight which birds?','Which fruit was once so costly in Britain that people hired one for a party?']});

const HOW={caption:['Caption the picture','Write a caption','Your caption'],finish:['Finish the sentence','Finish the sentence','How does it end?'],any:['Anything funny','Make everyone laugh','Your line']};
together({id:'line',name:'Funniest line',hint:'Caption a picture or finish a sentence, then vote',icon:pics.line,make:()=>({x:{by:'vote',how:'finish'}}),ask:q=>({how:HOW[X(q).how]?X(q).how:'any'}),say:d=>HOW[d?.how]?.[1]||HOW.any[1],
  edit(box,q,change){fields(box,q,change,x=>choice('Teams','how',x.how,Object.entries(HOW).map(([k,v])=>[k,v[0]]))+choice('Points go to','by',x.by,BY))},
  input:(box,d,value,set,ctx)=>typing(box,value,set,{label:HOW[d?.how]?.[2]||'Your line',max:140}),pretend:()=>['and that’s why we can’t go back to the garden centre','It was like that when I got here','He says he’s from the council'][Math.floor(Math.random()*3)],sheet:()=>'line',
  ideas:['The worst thing to say at a wedding is…','I knew it was going to be a long flight when…','The museum’s least popular exhibit is…','You can tell a lot about someone from their…','Nobody at the zoo will talk about…']});

// ---- One team performs, the others type what it is
const performing=(o,does)=>kind({hit:(q,v)=>hit(guess(v),X(q).secret,o.id==='hum'),turn:60,group:'Up on your feet',secret:true,phases:['ask'],words:q=>tidy(X(q).secret),check:q=>tidy(X(q).secret)?[]:['There’s no secret yet'],full:true,tell:(q,l,v)=>({a:tidy(X(q).secret),n:l.find(up)?.n||'',...waiting(l,v||[],X(q).secret)}),
  marks:(q,l,v)=>guessed(l,v||[],X(q).secret),text:(d,v)=>up({v})?'Performed it':v,sheet:()=>'none',pretend:(q,right)=>right?tidy(X(q).secret):'A lighthouse',pretendUp:()=>UP,
  ask:q=>({how:X(q).how||''}),html:(d,r,ctx)=>r?revealed(r,'Performed'):upNow(ctx,does(d)),guesses:true,
  input(box,d,value,set,ctx){if(part(ctx)==='up'){if(!up({v:value}))set(UP);card(box,ctx,ctx.act?.s&&o.order?o.order(d):does(d));return{update(){},stop(){}}}return ctx.act?.s?guessing(box,value,set,ctx):typing(box,value,v=>set(guess(v)),{label:ctx.label,ph:'Your guess',max:60})},...o});
performing({id:'act',order:()=>'Act it out. No talking',turn:75,brief:()=>'Act out what it says here, for everyone else to guess. No talking.',name:'Act it out',hint:'One team acts a secret, the others guess',icon:pics.act,make:()=>({x:{secret:''}}),ask:()=>({}),
  edit(box,q,change){fields(box,q,change,x=>field('What to act','secret',x.secret,'maxlength="60" placeholder="Building flat-pack furniture"')+help('Only the team that’s up sees this. Everyone who guesses it scores, and so do they.'))},ideas:['What are they doing?','Which animal is this?','Which job is this?','What sport is this?']},()=>'Acting, with no talking');
const TUNE={hum:'Humming it',la:'Singing it with no words',back:'Saying it backwards',slow:'Saying it very, very slowly'};
performing({id:'hum',order:d=>({la:'Sing it with no words',back:'Say it backwards',slow:'Say it very, very slowly'})[d?.how]||'Hum it. No words',brief:d=>({la:'Sing the tune it names here, with no words, for everyone else to guess.',back:'Say what it says here, backwards, for everyone else to guess.',slow:'Say what it says here, very, very slowly, for everyone else to guess.'})[d?.how]||'Hum the tune it names here, for everyone else to guess. No words.',name:'Hum it',hint:'Hummed, la-la’d, or said backwards or very slowly',icon:pics.hum,make:()=>({x:{secret:'',how:'hum'}}),
  edit(box,q,change){fields(box,q,change,x=>field('What it is','secret',x.secret,'maxlength="60" placeholder="The name of a song"')+choice('The team that’s up','how',x.how,[['hum','Hums it'],['la','Sings it with no words'],['back','Says it backwards'],['slow','Says it very slowly']]))},ideas:['Name the song','Name the television theme','What are they saying?']},d=>TUNE[d?.how]||TUNE.hum);
performing({id:'noise',order:()=>'Make the noise. No words',brief:()=>'Make the noise it says here, for everyone else to guess. No words.',name:'Make the noise',hint:'One team makes a sound, the others say what it is',icon:pics.noise,make:()=>({x:{secret:''}}),ask:()=>({}),
  edit(box,q,change){fields(box,q,change,x=>field('What to sound like','secret',x.secret,'maxlength="60" placeholder="A kettle coming to the boil"')+help('Only the team that’s up sees this.'))},ideas:['What’s making this noise?','Which animal is this?','Which machine is this?']},()=>'Making the noise, with no words');

// The words that have been guessed so far, once they have been. Whoever describes them has only how many: the next word needs the room
const describing=ctx=>{const a=ctx.act,w=a.w||[],up_=part(ctx)==='up'&&!lent(ctx);return`${up_?'':`<p class="y-up">Up now <b>${esc(a.n)}</b></p>`}<p class="y-say">${w.length?`${w.length} of ${a.of} guessed`:up_?'Everyone else shouts out guesses':'Shout out what you think it is'}</p>${w.length&&!up_?`<ul class="y-deck">${w.map(t=>`<li class="y-yes">${esc(t)}</li>`).join('')}</ul>`:''}`};
// A list of words to get through. Each line is a word, and after a colon the words that can't be said
const deck=t=>list(t).slice(0,20).map(s=>{const [w,...b]=s.split(':');return{w:tidy(w),b:tidy(b.join(':'))}}).filter(o=>o.w);
kind({id:'describe',turn:75,brief:()=>'Describe the words that come up here, one at a time, without saying them. Everyone else shouts out guesses.',name:'Describe it',hint:'Get through a list of words without saying them',group:'Up on your feet',icon:pics.describe,secret:true,phases:['ask'],make:()=>({x:{secret:''}}),
  edit(box,q,change){fields(box,q,change,x=>lines('Words, one on each line','secret',x.secret,'placeholder="Lighthouse&#10;Umbrella: rain, wet"',6)+help('Put a colon after a word to add ones they can’t say. Everyone shouts out guesses, and each word is a point for the team that’s up. Make one of these for each team.'))},
  check:q=>deck(X(q).secret).length?[]:['There are no words yet'],words:q=>deck(X(q).secret).map(o=>o.w).join(', '),ask:()=>({}),
  tell(q,l){const e=l.find(up),v=guess(e?.v);return{n:e?.n||'',l:deck(X(q).secret).map((o,i)=>[o.w,v[i]==='y'?1:0])}},
  html:(d,r,ctx)=>!r&&ctx?.act?.s===2?describing(ctx):r?`<p class="y-up"><b>${sum((r.l||[]).map(o=>o[1]?1:0))}</b> of ${(r.l||[]).length}${r.n?` for ${esc(r.n)}`:''}</p><ul class="y-deck">${(r.l||[]).map(([w,y])=>`<li class="${y?'y-yes':''}">${esc(w)}${y?'<span class="y-vh"> guessed</span>':''}</li>`).join('')}</ul>`:upNow(ctx,part(ctx)==='up'?'Everyone else shouts out guesses':'Shout out what you think it is'),
  input(box,d,value,set,ctx){
    if(part(ctx)!=='up')return note(box,ctx.act?.s?'Shout it out. There’s nothing to type.':'Nothing to type for this one');
    if(lent(ctx))return lending(box,ctx,'has the words. Shout out what you think each one is.','Have the words here instead');
    const l=deck(ctx.secret?.t??ctx.secret);if(!l.length)return note(box,'You’re up. Describe each word without saying it.');
    let v=[...guess(value).slice(0,l.length).padEnd(l.length,'-')].map(c=>'yn'.includes(c)?c:'-'),i=-1,on=!!ctx.ready||/[yn]/.test(guess(value));
    const next=()=>{let j=v.indexOf('-');if(j<0){for(let k=1;k<=l.length;k++){const m=(i+k+l.length)%l.length;if(v[m]==='n'){j=m;break}}}i=j};
    const draw=()=>{const got=v.filter(c=>c==='y').length;box.innerHTML=!on?'<button type="button" class="y-secret" data-a="go"><b>You’re up</b><span>Press to see the first word. Keep it to yourself</span></button>'
        :i<0?`<p class="y-note">That’s all of them. ${got} guessed.</p>`:`<div class="y-card"><b>${esc(l[i].w)}</b>${l[i].b?`<span>Don’t say ${esc(l[i].b)}</span>`:''}</div><div class="y-row"><button type="button" class="y-go" data-a="y">They got it</button><button type="button" class="y-alt" data-a="n">Pass</button></div><p class="y-note" role="status">${got} guessed</p>`};
    if(on)next();draw();if(!up({v:value}))set(UP);
    box.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='go'){on=true;if(!ctx.pen)ctx.take?.()}else{v[i]=a;fx(a==='y'?'right':'swap');set(UP+v.join(''))}next();draw();box.querySelector('button')?.focus()};
    return{update(){},stop(){box.onclick=null}}},
  marks(q,l){const n=deck(X(q).secret).length;return Object.fromEntries(l.map(e=>[e.id,up(e)?[...guess(e.v).slice(0,n)].filter(c=>c==='y').length:0]))},
  text:(d,v)=>up({v})?`${[...guess(v)].filter(c=>c==='y').length} guessed`:v,pretend:()=>'',pretendUp:q=>UP+deck(X(q).secret).map((_,i)=>i%3===2?'n':'y').join(''),sheet:()=>'none',auto:true,
  ideas:['Describe these without saying them','Describe these jobs','Describe these foods']});

// ---- Choosing a person
kind({id:'who',name:'Who is it?',hint:'Who’s in the picture, or who said it',group:'Everyone together',icon:pics.who,single:false,auto:true,full:true,make:()=>({x:{from:'names',names:[],a:''}}),
  edit(box,q,change){fields(box,q,change,x=>field('Answer','a',x.a,'maxlength="60"')+choice('Choose from','from',x.from,FROM)+(x.from==='teams'?help('Write the answer as that team will write its name.'):lines('Names, one on each line','names',x.names)),['from'])},
  check(q){const x=X(q),o=[];if(!tidy(x.a))o.push('There’s no answer yet');if(x.from!=='teams'&&new Set([...list(x.names),tidy(x.a)].map(plain).filter(Boolean)).size<2)o.push('There’s only one name to choose from');return o},
  words:q=>tidy(X(q).a),ask(q,s,seed){const x=X(q);if(x.from==='teams')return{};const l=list(x.names).map(tidy),a=tidy(x.a);if(a&&!l.some(n=>plain(n)===plain(a)))l.push(a);return{l:shuffled([...new Set(l)].sort(),'who'+seed+(q.t||''))}},
  tell:(q,l)=>({...counted(crowd(l)),a:tidy(X(q).a)}),html:(d,r,ctx)=>r?`<p class="y-num y-pop"><b>${esc(r.a)}</b></p>${r.l?.length?bars(r,ctx,t=>matches(t,r.a)):''}`:(ctx?.small||ctx?.both?'':d?.l?.length?`<ul class="y-deck">${d.l.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''),
  input:pickPerson,text:(d,v)=>v,
  marks(q,l){const a=X(q).a,known=X(q).from!=='teams'||l.some(e=>e.n&&matches(e.n,a))||l.some(e=>e.v&&matches(e.v,a));return Object.fromEntries(l.map(e=>[e.id,!tidy(e.v)?0:X(q).from!=='teams'?plain(e.v)===plain(a)?1:0:!known?null:matches(e.v,a)?1:0]))},
  pretend(q,right){const l=list(X(q).names);return right||!l.length?X(q).a:l.find(n=>plain(n)!==plain(X(q).a))||''},sheet:()=>'line',ideas:['Whose baby photo is this?','Who said this?','Whose shoes are these?','Whose first job was this?']});

kind({id:'likely',even:true,name:'Most likely to',hint:'Everyone picks a person. Agree with the crowd',group:'Everyone together',icon:pics.likely,counts:true,single:false,auto:true,make:()=>({x:{from:'teams',names:[],win:'same'}}),
  edit(box,q,change){fields(box,q,change,x=>choice('Choose from','from',x.from,FROM)+(x.from==='teams'?'':lines('Names, one on each line','names',x.names))+choice('Points go to','win',x.win,[WIN[0],WIN[2]])+help('Nobody is right or wrong. Keep it to things people would be glad to be picked for.'),['from'])},
  check:q=>X(q).from==='names'&&list(X(q).names).length<2?['There aren’t two names to choose from yet']:[],words:q=>X(q).win==='none'?winWords.none:'Whoever most people pick',ask:q=>({win:X(q).win,...(X(q).from==='names'&&{l:list(X(q).names).map(tidy)})}),
  tell:(q,l)=>counted(crowd(l),X(q).coin),html:(d,r,ctx)=>r?toss(r)+bars(r,ctx):say(d?.win==='none'?winWords.none:'Pick who you think most people will pick'),input:pickPerson,text:(d,v)=>v,
  // Agreeing with the most others scores, and so does being the one they all chose
  marks(q,l){const g=crowd(l),w=X(q).win||'same',o=agreed(l,g,w,X(q).coin),most=g[0]?.ids.length||0,one=w==='same'?tossed(g,X(q).coin):-1;if(w!=='none'&&most>1)for(const [n,i] of g.entries())if(i.ids.length===most&&(one<0||n===one))for(const e of l)if(e.n&&plain(e.n)===plain(i.t))o[e.id]=1;return o},
  mine(d,r,me){const l=r?.l||[],top=l[0]?.c||0,own=l.find(g=>g.t.toLowerCase()===String(me||'').toLowerCase()),pick=l.find(g=>g.n.includes(me)),of=own?own.n.filter(n=>n!==me):[];if(d?.win==='none'||!me)return{t:pick?`You said ${pick.t}`:''};
    const won=g=>g&&g.c===top&&top>1&&(!r?.toss||l.indexOf(g)===r.toss.i);
    if(won(own)&&of.length)return{t:of.length>2?'Most of them chose you':`${some(of)} chose you`,yes:1};return won(pick)?{t:`You said ${pick.t}. ${r?.toss?'The coin chose yours':'Most of you said that'}`}:{t:pick?`You said ${pick.t}`:''}},
 
  pretend(q){const l=list(X(q).names);return l.length?l[Math.floor(Math.random()*l.length)]:'The quizmaster'},sheet:()=>'line',ideas:['Who’s most likely to talk their way into a palace?','Who’s most likely to befriend a llama?','Who’s most likely to have a spare one in the car?','Who’d last longest on a desert island?']});

// ---- What the crowd says
const agree=q=>{const l=Array.isArray(X(q).same)?X(q).same:[],is=(a,b)=>core(a)===core(b);return(a,b)=>alike(a,b)||l.some(([x,y])=>is(a,x)&&is(b,y)||is(a,y)&&is(b,x))};
kind({id:'poll',even:true,least:30,name:'Match the crowd',hint:'Name something. The most popular answer scores',group:'Everyone together',icon:pics.poll,counts:true,single:false,auto:true,make:()=>({x:{win:'same'}}),
  edit(box,q,change){fields(box,q,change,x=>choice('Points go to','win',x.win,WIN))},check:()=>[],words:q=>X(q).win==='only'?'An answer nobody else gave':X(q).win==='none'?winWords.none:'The most popular answer',ask:q=>({win:X(q).win}),
  tell:(q,l)=>counted(crowd(l,agree(q)),X(q).coin),html:(d,r,ctx)=>r?toss(r)+bars(r,ctx):say(winWords[d?.win]||winWords.same),
  // Pairs of answers that somebody has said are the same, in x.same
  joins:true,
  input:(box,d,value,set,ctx)=>typing(box,value,set,{label:ctx.label,ph:'Your answer',max:40}),text:(d,v)=>v,marks:(q,l)=>agreed(l,crowd(l,agree(q)),X(q).win||'same',X(q).coin),pretend:()=>['Tea','Cheese','A dog','Rain'][Math.floor(Math.random()*4)],sheet:()=>'line',
  ideas:['Name something people always lose','Name a food that’s better cold the next day','Name something you’d find in a kitchen drawer','Name a reason to be late']});

kind({id:'rather',even:true,name:'Would you rather?',hint:'Two choices, no right answer',group:'Everyone together',icon:pics.rather,counts:true,single:false,auto:true,make:()=>({x:{o:['',''],win:'same'}}),
  edit(box,q,change){
    fields(box,q,change,x=>`<label class="y-f">This <input data-s="0" maxlength="80" value="${esc(x.o?.[0]||'')}"></label><label class="y-f">Or this <input data-s="1" maxlength="80" value="${esc(x.o?.[1]||'')}"></label>`+choice('Points go to','win',x.win,[['same','Whichever most people choose'],WIN[2]]));
    const f=box.oninput;box.oninput=e=>{const s=e.target.dataset?.s;if(s===undefined)return f(e);q.x.o=[q.x.o?.[0]||'',q.x.o?.[1]||''];q.x.o[s]=e.target.value;change()}},
  check(q){const l=(X(q).o||[]).map(tidy).filter(Boolean);return l.length<2?['It needs two things to choose between']:plain(l[0])===plain(l[1])&&l[0]===l[1]?['Both choices are the same']:[]},words:q=>(X(q).o||[]).map(tidy).filter(Boolean).join(' or '),
  ask:q=>({o:(X(q).o||[]).slice(0,2).map(tidy),win:X(q).win}),tell:(q,l)=>({...counted(crowd(l,(a,b)=>a===b),X(q).coin).toss&&{toss:counted(crowd(l,(a,b)=>a===b),X(q).coin).toss},l:(X(q).o||[]).slice(0,2).map(tidy).map(t=>l.filter(e=>e.v===t).map(e=>e.n||''))}),
  html:(d,r,ctx)=>ctx?.small&&!r?'':`${r?toss(r):''}<div class="y-two ${ctx?.small?'y-small':''}">${(d?.o||[]).map((t,i)=>`<div class="${r&&(r.toss?cap(t)===r.toss.t:r.l[i]?.length>(r.l[1-i]?.length||0))?'y-most':''}"><b>${esc(t)}</b>${r?`<em>${r.l[i]?.length||0}</em><span>${esc((r.l[i]||[]).filter(Boolean).join(', '))}</span>`:''}</div>`).join('<i>or</i>')}</div>`,
  input:(box,d,value,set,ctx)=>chooser(box,(d?.o||[]).map(t=>({v:t,h:`<span class="y-w">${esc(t)}</span>`})),value,set,{label:ctx.label,cls:'y-either'}),text:(d,v)=>v,
  marks:(q,l)=>agreed(l,crowd(l,(a,b)=>a===b),X(q).win||'same',X(q).coin),pretend:q=>tidy(X(q).o?.[Math.random()<.5?0:1]),sheet:()=>'line',ideas:['Would you rather be able to fly, or be invisible?','Would you rather give up cheese or chocolate?','Would you rather meet your great-grandparents or your great-grandchildren?']});

// Only in games with friends. One player is the subject, x.who and x.n. The others write what they think the subject would answer, and the subject chooses the truest or the funniest. Meanwhile the others guess which one that will be, never their own.
// Whoever wrote it scores, so does everybody who guessed it, and the subject for choosing
const subject=(q,l)=>l.filter(e=>e.id!==X(q).who),chosen=(q,votes)=>votes.find(v=>v.id===X(q).who)?.v;
kind({id:'would',name:'What would they say?',hint:'Answer for somebody else. They choose the best',group:'Everyone together',icon:pics.knows,secret:true,apart:true,counts:true,phases:['ask','vote'],make:()=>({x:{}}),edit(){},check:()=>[],words:()=>'Whatever they choose',ask:()=>({}),
  gallery:(q,l,seed)=>({l:shuffled(made(subject(q,l)).map(bare),'would'+seed+(q.t||''))}),
  tell(q,l,votes=[]){const v=chosen(q,votes),g=made(subject(q,l)).map(o=>({k:o.k,t:o.t,n:o.n.filter(Boolean),...(o.k===v&&{top:1,g:votes.filter(e=>e.id!==X(q).who&&e.v===v&&!o.ids.includes(e.id)).map(e=>e.n||'').filter(Boolean)})}));return{n:X(q).n||'',...(!g.some(o=>o.top)&&{none:1}),l:g.sort((a,b)=>(b.top||0)-(a.top||0))}},
  html(d,r,ctx){
    if(r)return r.l?.length?`<ol class="y-lies ${ctx?.small?'y-small':r.l.length>4?'y-half':''}" style="--rows:${r.l.length>4?Math.ceil(r.l.length/2)+1:r.l.length}">${r.l.map((o,i)=>`<li class="${o.top?'y-yes':''}" data-u="${i}" style="--i:${i}"><b>${esc(o.t)}</b><span>By ${esc(some(o.n))}</span>${o.top?`<em>${esc(r.n)} chose this${o.g?.length?`. Guessed by ${esc(some(o.g))}`:''}</em>`:''}</li>`).join('')}</ol>`:say('Nobody wrote anything this time');
    if(ctx?.v)return part(ctx)==='up'&&ctx.small||ctx.voting&&ctx.small?'':ctx.v.l?.length?wall(ctx.v.l,ctx):say('Nobody wrote anything this time');return''},
  input:(box,d,value,set,ctx)=>part(ctx)==='up'?note(box,'This question is about you. The others are writing answers for you. You choose the best.'):typing(box,value,set,{label:ctx.label,max:80,ph:`${ctx.act?.n||'Their'}${ctx.act?.n?'’s':''} answer`}),
  voteInput(box,v,value,set,ctx){const l=v?.l||[],up=part(ctx)==='up',o=up?l:l.filter(o=>!isMine(o,ctx.mine));if(!o.length||!up&&o.length<2)return note(box,up?'Nobody wrote anything this time.':`${esc(ctx.act?.n||'Somebody')} is choosing.`);
    return chooser(box,o.map(o=>({v:o.k,h:`<b class="y-no">${l.indexOf(o)+1}</b><span class="y-w">${esc(o.t)}</span>`,l:`Number ${l.indexOf(o)+1}: ${o.t}`})),value,set,{label:ctx.label,cls:o.length>4?'y-lines y-many':'y-lines'})},
  marks(q,l,votes=[]){const o=Object.fromEntries([...l,...votes].map(e=>[e.id,0])),v=chosen(q,votes),g=made(subject(q,l)).find(o=>o.k===v);if(g){for(const i of g.ids)o[i]=1;for(const e of votes)if(e.v===v&&e.id!==X(q).who&&!g.ids.includes(e.id))o[e.id]=1;o[X(q).who]=1}return o},
  mine(d,r,me){const top=(r?.l||[]).find(o=>o.top),own=(r?.l||[]).find(o=>o.n.includes(me));if(!me)return{t:''};if(r.n===me)return top?{t:`You chose ${some(top.n)}’s answer`,yes:1}:{t:''};return own?.top?{t:`${r.n} chose yours`,yes:1}:top?.g?.includes(me)?{t:`You guessed what ${r.n} would choose`,yes:1}:{t:''}},
  text:(d,v)=>tidy(v),pretend:()=>'I’d have to check with my cat',pretendVote:v=>v?.l?.[0]?.k||'',sheet:()=>'none'});

// One team answers about itself, the others guess what it said
kind({id:'knows',even:true,first:true,turn:40,name:'How well do you know them?',hint:'One team answers about itself, the others guess what it said',group:'Everyone together',icon:pics.knows,secret:true,phases:['ask'],make:()=>({x:{secret:'This one’s about you. Give the honest answer',o:[]}}),
  edit(box,q,change){fields(box,q,change,x=>lines('Answers to choose from, one on each line','o',x.o,'placeholder="Leave this empty and everyone types"',3)+help('The quizmaster picks who it’s about. Everyone who guesses their answer scores, and so do they. Ask it of the whole group: “What’s their favourite biscuit?”'))},
  check:q=>list(X(q).o).length===1?['There’s only one answer to choose from']:[],words:()=>'Whatever they say',ask:q=>({o:list(X(q).o).map(tidy)}),
  tell(q,l){const e=l.find(up);return{a:tidy(guess(e?.v)),n:e?.n||'',r:l.filter(i=>!up(i)&&e&&know(i.v,e.v)===1).map(i=>i.n).filter(Boolean),...(e&&l.some(i=>!up(i)&&know(i.v,e.v)===null)&&{wait:1})}},
  html:(d,r,ctx)=>r?r.a?`<p class="y-up">${r.n?`${esc(r.n)} said`:'They said'} <b>${esc(r.a)}</b></p>${r.r?.length?say(`Guessed by ${esc(r.r.join(', '))}`):r.wait?'':say('Nobody saw that coming')}`:say('No answer this time'):upNow(ctx,part(ctx)==='up'?'Everyone else guesses what you’ll say':ctx?.act?.s?'They’ve answered. What did they say?':'What will they say?','Answering first. Then you guess what they said'),
  input(box,d,value,set,ctx){const me=part(ctx)==='up',put=v=>set((me?UP:'')+guess(v)),was=guess(value),r=d?.o?.length?chooser(box,d.o.map(t=>({v:t,h:`<span class="y-w">${esc(t)}</span>`})),was,put,{label:ctx.label,cls:'y-names',top:me?'<p class="y-note">This one’s about you. What’s the honest answer?</p>':''})
      :typing(box,was,put,{label:ctx.label,head:me?'This one’s about you. What’s the honest answer?':'',ph:me?'':'What will they say?',max:60});return{update:v=>r.update(guess(v)),stop:r.stop}},
  marks(q,l){const e=l.find(i=>up(i)&&tidy(guess(i.v))),o={};for(const i of l)if(!up(i))o[i.id]=!tidy(i.v)?0:e?know(i.v,e.v):null;if(!e)for(const i of l)if(up(i))o[i.id]=0;return o},
  text:(d,v)=>guess(v),pretend:()=>'Custard creams',pretendUp:()=>UP+'Custard creams',sheet:()=>'line',ideas:['What’s their favourite biscuit?','What do they always forget to pack?','What’s their most used excuse?','Which word do they say too often?']});
function know(v,a){v=guess(v);a=guess(a);if(!tidy(v))return 0;return same(v,a)||matches(v,a)?1:grade(v,a)}

// Three things about one team, one of them made up
const three=v=>{const [n,...l]=guess(v).split('\n');return{n:/^[012]$/.test(n)?+n:-1,l:[0,1,2].map(i=>tidy(l[i]))}},fibbed=v=>{const o=three(v);return o.n>=0&&o.l.every(Boolean)&&new Set(o.l.map(hash)).size===3?o:null};
const teller=(q,l)=>l.filter(e=>up(e)&&fibbed(e.v)).sort((a,b)=>hash(a.v+(q.t||''))<hash(b.v+(q.t||''))?-1:1)[0];
kind({id:'fib',even:true,first:true,parts:()=>12,name:'Two truths and a fib',hint:'One team tells three things, the others spot the fib',group:'Everyone together',icon:pics.fib,secret:true,
  // lacks: what an entry still needs before it counts. choose: its three lines when only the fib hasn't been named. fix: the entry with that one named
  lacks:v=>{const o=three(v);return!o.l.every(Boolean)?'Write all three things.':new Set(o.l.map(hash)).size<3?'Two of those are the same.':o.n<0?'Which one is the fib? Press Fib beside it.':''},
  choose:v=>{const o=three(v);return o.n<0&&o.l.every(Boolean)&&new Set(o.l.map(hash)).size===3?o.l:null},fix:(v,n)=>`${UP}${n}\n${three(v).l.join('\n')}`,auto:true,phases:['ask','vote'],make:()=>({x:{secret:'Write two true things about you, and one that isn’t'}}),
  edit(box,q,change){fields(box,q,change,()=>help('The quizmaster picks a team. They write two true things about themselves and one fib. A point for spotting the fib, and one to them for each team they fool.'))},check:()=>[],words:()=>'Two truths and a fib',ask:()=>({}),
  gallery(q,l,seed){const e=teller(q,l);return{l:e?shuffled(fibbed(e.v).l.map(t=>({k:hash(t),t})).sort((a,b)=>a.k<b.k?-1:1),'fib'+seed+(q.t||'')):[],n:e?.n||''}},
  tell(q,l,votes=[]){const e=teller(q,l);if(!e)return{l:[]};const o=fibbed(e.v),name=Object.fromEntries([...l,...votes].filter(i=>i.n).map(i=>[i.id,i.n]));return{n:e.n||'',l:o.l.map((t,i)=>({t,...(i===o.n&&{fib:1}),f:votes.filter(v=>v.id!==e.id&&v.v===hash(t)).map(v=>name[v.id]).filter(Boolean)})).sort((a,b)=>(a.fib||0)-(b.fib||0))}},
  html(d,r,ctx){if(r)return r.l?.length?`<ol class="y-lies ${ctx?.small?'y-small':''}" style="--rows:3">${r.l.map((o,i)=>`<li class="${o.fib?'y-yes':''}" style="--i:${i}"><b>${esc(o.t)}</b><span>${o.fib?`The fib.${o.f.length?` Spotted by ${esc(o.f.join(', '))}.`:' Nobody spotted it.'}`:`True.${o.f.length?` Fooled ${esc(o.f.join(', '))}.`:''}`}</span></li>`).join('')}</ol>`:say('No fibs this time');
    if(ctx?.v)return ctx.v.l?.length?`${ctx.v.n?`<p class="y-up">All about <b>${esc(ctx.v.n)}</b></p>`:''}${ctx.voting&&ctx.small?'':wall(ctx.v.l,ctx)}`:say('No fibs this time');return upNow(ctx,'Two truths and a fib are on their way','Writing two truths and a fib')},
  input(box,d,value,set,ctx){
    if(part(ctx)==='rest')return note(box,'Get ready to spot the fib');
    let o=three(value);box.innerHTML=`<p class="y-note">Write two true things about you and one that isn’t. Then press the fib.</p><div class="y-three" role="group" aria-label="${esc(ctx.label||'Two truths and a fib')}">${[0,1,2].map(i=>`<div><input type="text" maxlength="90" autocomplete="off" enterkeyhint="${i<2?'next':'done'}" aria-label="Thing ${i+1}"><button type="button" aria-label="Thing ${i+1} is the fib">Fib</button></div>`).join('')}</div><p class="y-tip" role="status"></p>`;
    const is=[...box.querySelectorAll('input')],bs=[...box.querySelectorAll('button')],tip=box.querySelector('.y-tip');across(box.querySelector('.y-three'),ctx);
    // A box is only written in when it says something else: on a television the letters have the highlight and not the box, and a space at its end would go
    const show=()=>{is.forEach((i,n)=>{if(document.activeElement!==i&&tidy(i.value)!==o.l[n])i.value=o.l[n]});bs.forEach((b,n)=>b.setAttribute('aria-pressed',o.n===n));const full=o.l.every(Boolean);const ask=full&&o.n<0&&new Set(o.l.map(hash)).size===3;box.querySelector('.y-note').textContent=ask?'Which one is the fib? Press Fib beside it.':'Write two true things about you and one that isn’t. Then press the fib.';box.querySelector('.y-three').classList.toggle('y-asks',ask);tip.textContent=ask?'Nobody can guess until you’ve said.':full&&!fibbed(value_())?'Two of those are the same.':fibbed(value_())?'That’s ready. Keep a straight face.':''},value_=()=>`${UP}${o.n<0?'-':o.n}\n${o.l.join('\n')}`,put=()=>{set(value_());show()};show();
    is.forEach((i,n)=>{i.oninput=()=>{o.l[n]=tidy(i.value);put()};i.onkeydown=e=>{if(e.key==='Enter')(is[n+1]||i)[is[n+1]?'focus':'blur']()}});bs.forEach((b,n)=>{b.onclick=()=>{o.n=n;put()}});
    return{update(v){o=three(v);show()},stop(){}}},
  voteInput(box,v,value,set,ctx){if(up({v:ctx.mine})&&fibbed(ctx.mine)&&fibbed(ctx.mine).l.every(t=>v?.l?.some(o=>o.k===hash(t))))return note(box,'These are yours. Keep a straight face.');if(!v?.l?.length)return note(box,'There’s nothing to choose from this time.');
    return chooser(box,v.l.map((o,i)=>({v:o.k,h:`<b class="y-no">${i+1}</b><span class="y-w">${esc(o.t)}</span>`,l:`Number ${i+1}: ${o.t}`})),value,set,{label:ctx.label,cls:'y-lines'})},
  marks(q,l,votes=[]){const o=Object.fromEntries([...l,...votes].map(e=>[e.id,0])),e=teller(q,l);if(!e)return o;const f=fibbed(e.v),k=hash(f.l[f.n]);for(const v of votes)if(v.id!==e.id&&f.l.some(t=>hash(t)===v.v))o[v.v===k?v.id:e.id]+=1;return o},
  text:(d,v)=>{const o=three(v);return o.l.map((t,i)=>t&&(o.n===i?t+' (the fib)':t)).filter(Boolean).join('. ')},pretend:()=>'',pretendUp:()=>UP+'1\nWe once missed the same ferry twice\nOur cat has been on the news\nNone of us can whistle',pretendVote:v=>v?.l?.length?v.l[Math.floor(Math.random()*v.l.length)].k:'',sheet:()=>'none',ideas:['Which of these isn’t true?','Two truths and a fib about childhood','Two truths and a fib about holidays']});

// ---- Things to find, show and do
together({id:'show',least:75,name:'Show us',hint:'Take a photo of something at home, then vote',icon:pics.show,photo:true,group:'Up on your feet',make:()=>({x:{by:'vote'}}),say:()=>'Take a photo of it',
  edit(box,q,change){fields(box,q,change,x=>choice('Points go to','by',x.by,BY)+help('Anyone without a camera to hand can say it in words.'))},input:(box,d,value,set,ctx)=>snap(box,value,set,ctx),pretend:()=>'A mug with half a handle',sheet:()=>'none',
  ideas:['Show us something older than you','Show us your worst mug','Show us the view from your window','Show us something you can’t throw away','Show us the oddest thing in your kitchen','Show us your shoes, wearing something that isn’t you']});

const RACE=[['first','The first one back'],['all','Everyone who finds one'],['pick','The quizmaster’s choice']],raceWords={first:'First back wins',all:'Everyone who finds one scores',pick:'The quizmaster chooses the best'},race=q=>raceWords[X(q).win]?X(q).win:'first';
const NTH=['first','second','third','fourth','fifth','sixth','seventh','eighth'],back1=l=>l.filter(e=>tidy(e.v)).sort((a,b)=>(a.at??1e12)-(b.at??1e12));
kind({id:'hunt',even:true,least:75,race:true,parts:()=>12,name:'Treasure hunt',hint:'Find something at home and hold it up. First back wins',group:'Up on your feet',icon:pics.hunt,counts:true,phases:['ask'],make:()=>({x:{win:'first'}}),
  edit(box,q,change){fields(box,q,change,x=>choice('Points go to','win',x.win,RACE)+help('Ask for things within reach.'))},check:()=>[],words:q=>raceWords[race(q)],ask:q=>({win:race(q)}),
  tell:(q,l)=>({win:race(q),l:back1(l).map(e=>e.n).filter(Boolean)}),html:(d,r,ctx)=>r?r.l?.length?`${say(r.win==='first'?'Back in this order':'Found by')}<ol class="y-deck ${r.win==='first'?'y-race':''}">${r.l.map(n=>`<li>${esc(n)}</li>`).join('')}</ol>${help('Hold them up, so everyone can see')}`:say('It stays lost'):ctx?.back?.length?`${say(d?.win==='first'?'Back so far':'Found so far')}<ol class="y-deck ${d?.win==='first'?'y-race':''}">${ctx.back.map(n=>`<li>${esc(n)}</li>`).join('')}</ol>`:say(raceWords[d?.win]||''),
  // How it went for one of them
  mine(d,r,me){const i=(r?.l||[]).indexOf(me);return i<0?{t:''}:r.win!=='first'?{t:'You found one',yes:1}:{t:i?`You were ${NTH[i]||`number ${i+1}`} back`:'You were first back',...(i?{}:{yes:1})}},
  input:(box,d,value,set,ctx)=>pressed(box,value,set,{go:'Found it',v:'Found it',done:'Hold it up for everyone to see',no:'Not found yet'}),text:(d,v)=>v,
  marks(q,l){const w=race(q),b=back1(l),t=b[0]?.at;return Object.fromEntries(l.map(e=>[e.id,!tidy(e.v)?0:w==='pick'?null:w==='all'||t===undefined||e.at===t?1:0]))},pretend:()=>'Found it',sheet:()=>'none',
  ideas:['Find something that smells nice','Find something with a face on it','Find a coin from another country','Find something beginning with Q','Find two things that have never been next to each other']});
// One big button, and a way to take it back
function pressed(box,value,set,o){
  const draw=v=>{const on=v===o.v;box.innerHTML=on?`<p class="y-ready">${o.done}</p><button type="button" class="y-link">${o.no}</button>`:`<button type="button" class="y-go y-huge">${o.go}</button>${o.skip?`<button type="button" class="y-link" data-s>${v===o.skip?'Skipped':o.skip}</button>`:''}`;
    for(const b of box.querySelectorAll('button'))b.onclick=()=>{const n=b.dataset.s!==undefined?o.skip:on?'':o.v;if(n===o.v)fx('pop');set(n);draw(n);box.querySelector('button')?.focus()}};
  let was=value||'';draw(was);return{update(v){v=v||'';if(v!==was){was=v;draw(v)}},stop(){}};
}
const DID='We did it',SKIP='Skip this one',did=l=>l.filter(e=>e.v===DID),dares=l=>did(l).map(e=>({k:hash(e.id+'|'+(e.n||'')),t:e.n||'A team',ids:[e.id],n:[e.n]}));
kind({id:'dare',even:true,least:45,voted,parts:()=>8,name:'Dare',hint:'Something silly in front of everybody. Anyone can skip it',group:'Up on your feet',icon:pics.dare,phases:q=>voted(q)?['ask','vote']:['ask'],make:()=>({x:{by:'all'}}),
  edit(box,q,change){fields(box,q,change,x=>choice('Points go to','by',x.by,[['all','Everyone who does it'],BY[0],BY[2]])+help('Everyone gets a button to skip it, and nobody is told who did.'))},check:()=>[],words:q=>by(q)==='all'?'A point for doing it':byWords[by(q)],ask:q=>({by:by(q)}),
  gallery:(q,l,seed,teams)=>({l:shuffled(dares(l).map(({k,t})=>({k,t})).sort((a,b)=>a.k<b.k?-1:1),'dare'+seed+(q.t||'')),...(voted(q)&&pair(dares(l),teams)&&{two:1,...both(q)})}),
  tell(q,l,votes=[]){const g=polls(dares(l),votes),v=voted(q),two=v&&g[0]?.two;return{...(two&&{two,...both(q)}),l:g.sort((a,b)=>(b.mark||b.votes)-(a.mark||a.votes)).map(o=>({n:o.t,...(v&&o.m&&two!==2&&{top:1}),...(two?{mark:o.mark}:v&&o.votes&&{votes:o.votes})}))}},
  html:(d,r,ctx)=>r?r.l?.length?`${say(r.two?esc(verdict(r.l.map(o=>({...o,n:[o.n]})),r.all)):r.l.some(o=>o.votes)?'The votes are in':'Bravely done')}<ul class="y-deck">${r.l.map(o=>`<li class="${o.top?'y-yes':''}">${esc(o.n)}${o.mark?` <em>${outOf(o.mark)}</em>`:o.votes?` <em>${o.votes} vote${o.votes===1?'':'s'}</em>`:''}</li>`).join('')}</ul>`:say('Very wise'):ctx?.v?ctx.voting&&ctx.small?'':ctx.v.l?.length?`<ul class="y-deck">${ctx.v.l.map(o=>`<li>${esc(o.t)}</li>`).join('')}</ul>`:say('Very wise'):say(d?.by==='all'?'A point for everyone who does it':'Do it where everyone can see'),
  input:(box,d,value,set,ctx)=>pressed(box,value,set,{go:ctx.alone?'I did it':DID,v:DID,done:'Bravely done',no:ctx.alone?'I haven’t yet':'We haven’t yet',skip:SKIP}),
  mine(d,r,me){const o=(r?.l||[]).find(o=>o.n===me);if(o&&r.two)return fate(r.l.map(o=>({...o,n:[o.n]})),me,r.all);return o?{t:o.top?'Most votes: yours':'Bravely done',...(o.top||d?.by!=='vote'?{yes:1}:{})}:{t:''}},
  voteInput(box,v,value,set,ctx){const l=(v?.l||[]).filter(o=>o.t!==ctx.me);if(v?.two&&l.length===1)return marking(box,`<span class="y-w">${esc(l[0].t)}</span>`,l[0].k,value,set,v.all);return l.length?chooser(box,l.map(o=>({v:o.k,h:`<span class="y-w">${esc(o.t)}</span>`})),value,set,{label:ctx.label,cls:'y-names'}):note(box,'There’s nobody to vote for this time.')},
  text:(d,v)=>v===SKIP?'Skipped':v,marks(q,l,votes=[]){const g=polls(dares(l),votes),any=g.some(i=>i.votes),w=by(q),o=Object.fromEntries(l.map(e=>[e.id,0]));for(const i of g)o[i.ids[0]]=w==='all'?1:w==='pick'||!any?null:worth(w,i);return o},
  pretend:()=>DID,pretendVote:v=>v?.l?.length?v.l[Math.floor(Math.random()*v.l.length)].k:'',sheet:()=>'none',ideas:['Stand on one leg until somebody laughs','Say the alphabet backwards, as far as you can','Do your best impression of a kettle','Put something on your head and keep it there until the next round','Give a thirty-second weather forecast for your kitchen']});

// Everyone answers about themselves. First without names, then with them. There are no points
kind({id:'share',even:true,least:d=>({photo:75,draw:90})[d?.as]||45,settles:d=>d?.as==='draw'?20000:0,parts:d=>d?.as==='words'?4:8,name:'All about us',hint:'Everyone answers about their own home. No points',group:'Everyone together',icon:pics.share,photo:false,pointless:true,phases:['ask','show'],make:()=>({x:{as:'words'}}),
  edit(box,q,change){fields(box,q,change,x=>choice('Teams send','as',x.as,[['words','A few words'],['photo','A photo'],['draw','A drawing']])+help('Answers go up without names, for everyone to guess whose is whose. Then the names appear.'))},check:()=>[],words:()=>'Everyone’s own answers',ask:q=>({as:X(q).as}),
  gallery,tell:(q,l)=>({l:shuffled(slim(made(l)).map(o=>({...bare(o),n:o.n.filter(Boolean)})),'share'+(q.t||''))}),
  html(d,r,ctx){const l=(r||ctx?.v)?.l;return r||ctx?.v?l?.length?`${r?'':say('Whose is whose?')}${wall(l,ctx,{plain:true,cls:r?'y-out':''})}`:say('Nobody sent one this time'):say('There’s no wrong answer')},
  input:(box,d,value,set,ctx)=>d?.as==='photo'?snap(box,value,set,ctx):d?.as==='draw'?pad(box,value,set,{label:ctx.label,tv:ctx.tv}):typing(box,value,set,{label:ctx.label,ph:'In your own words',max:140}),
  seen,text:words,marks:(q,l)=>Object.fromEntries(l.map(e=>[e.id,0])),pretend:q=>X(q).as==='draw'?doodle(0):'We painted the shed',sheet:()=>'line',ideas:['What’s the best thing that happened to you this year?','What can you see out of your window?','What did you have for lunch?','What are you looking forward to?','What’s the oldest thing in the room?']});
}
