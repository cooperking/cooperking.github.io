(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='781bb1aaf0'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('781bb1aaf0'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Kinds of question that are thought out or put together
{
const {esc,kind,GROUPS}=QZ,{plain,matches,close,sense,enough,same,ways,number,shuffled,digits,across,best}=QZ.typed;
const [ANSWER,CHOOSE,ARRANGE,LOOK]=GROUPS,LET='ABCDEFGHIJ';

// ---- Shared by the kinds
const tidy=t=>String(t??'').replace(/\s+/g,' ').trim();
// The rows of a question that have been filled in
const got=(q,...k)=>(q.x?.l||[]).map(r=>({...r,...Object.fromEntries(k.map(n=>[n,tidy(r[n])]))})).filter(r=>k.every(n=>r[n]));
const sorted=l=>[...l].sort((a,b)=>a<b?-1:a>b?1:0);
// An order worked out from the things themselves, so it is the same everywhere and says nothing about the answer
const mixed=(l,not)=>{const s=sorted(l),k=s.join('|');let m=shuffled(s,k);if(not&&new Set(s).size>1)for(let i=0;i<20&&m.every((x,j)=>x===not[j]);i++)m=shuffled(s,k+i);return m};
const list=v=>{try{const l=JSON.parse(v);return Array.isArray(l)?l:[]}catch{return[]}};
const words_=v=>list(v).map(x=>typeof x==='string'?x:'');
const pairs_=v=>list(v).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string');
const some=l=>l[Math.random()*l.length|0];
const twice=l=>{const s=new Set;for(const x of l){const p=plain(x)||x.toLowerCase();if(s.has(p))return x;s.add(p)}return''};
const and=l=>l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
const share=(q,n,all)=>q.x.part==='all'?+(n>=all):Math.max(0,Math.min(1,n/all));
// What is chosen has a dot until the answer is known. A tick is only for what is right
const DOT='<svg class="y-kt" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="currentColor"/></svg>';
const TICK='<svg class="y-kt" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>',CROSS='<svg class="y-kt" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BOX='<span style="display:inline-block;width:.8em;height:.8em;border:1.5px solid;margin:0 .4em 0 0;vertical-align:-.05em"></span>',GAP=(w=9)=>`<span style="display:inline-block;width:${w}em;border-bottom:1.5px solid;margin:0 .3em">&nbsp;</span>`;
const paper=l=>`<p>${l.map(x=>`<span style="display:inline-block;margin:0 1.6em .3em 0">${x}</span>`).join('')}</p>`;
// Large, medium or small lettering for what has to fit
const size=(l,n=l.length)=>{const long=Math.max(0,...l.map(x=>String(x).length)),k=n*(1+long/26);return k<7?'y-s1':k<11?'y-s2':k<17?'y-s3':'y-s4'};
// Who gave each answer, for the moment the answer is shown
const who=(l,of)=>{const w={};for(const e of l){const k=e.v&&e.n?of(e.v):'';if(k)(w[k]=w[k]||[]).push(e.n)}return w};
// On a player's own page each part of the answer says whether they had it. your: what they said instead
const had=(ok,your='')=>`<i class="y-had ${ok?'':'y-not'}">${ok?TICK:CROSS}<span class="y-sr">${ok?'you had this':'you didn’t have this'}</span></i>${!ok&&your?`<small class="y-your">you said ${esc(your)}</small>`:''}`;
const names=l=>l?.length?`<small class="y-who">${esc(l.length>6?`${l.slice(0,5).join(', ')} and ${l.length-5} more`:and(l))}</small>`:'';

// ---- Shared by the controls on a player's page
// Draws again without losing the place of whoever is using the keyboard or a remote control
function paint(box,h,next){
  const a=document.activeElement,f=a&&a!==document.body&&box.contains(a)?a.dataset.f:undefined;box.innerHTML=h;if(f===undefined)return;
  const l=[...box.querySelectorAll('[data-f]')].filter(e=>!e.disabled);((next!==undefined&&l.find(e=>e.dataset.f===next))||l.find(e=>e.dataset.f===f)||l[0])?.focus({preventScroll:true});
}
// The frame every set of controls sits in: a part that is drawn again and a line that screen readers hear
function shell(box,ctx,cls=''){
  box.innerHTML=`<div class="y-in ${cls} ${ctx.tv?'y-tv':''} ${ctx.small?'y-sm':''}" ${ctx.both?'':`role="group" aria-label="${esc(ctx.label||'Your answer')}"`}><div class="y-body"></div><p class="y-sr" role="status"></p></div>`;
  return{b:box.querySelector('.y-body'),say(t){box.querySelector('.y-sr[role=status]').textContent=t}};
}
const narrow=(l,ctx)=>ctx.small&&l.some(t=>t.split(/[\s-]/).some(w=>w.length>8))?'y-kone':'';
const btn=(f,t,o={})=>`<button type="button" class="y-b ${o.cls||''}" data-f="${esc(f)}" ${o.on!==undefined?`aria-pressed="${!!o.on}"`:''} ${o.label?`aria-label="${esc(o.label)}"`:''} ${o.off?'disabled':''}>${t}</button>`;
const press=(b,f)=>{b.onclick=e=>{const x=e.target.closest('button[data-f]');if(x&&b.contains(x)&&!x.disabled)f(x.dataset.f,x)}};
// One choice out of several. items: [{v value, h markup, cls, label}]
function chooser(box,ctx,items,value,set,cls=''){
  const {b}=shell(box,ctx);let v=value;const draw=()=>paint(b,`<div class="y-opts ${cls} y-n${items.length}">${items.map(o=>btn(o.v,`${o.h}${o.v===v?DOT:''}`,{on:o.v===v,cls:o.cls||'',label:o.label})).join('')}</div>`);
  draw();press(b,f=>{v=v===f?'':f;draw();set(v)});return{update(n){v=n;draw()}};
}
// A typed answer. after: called with what is typed
function typing(b,value,set,ctx,o={}){
  b.insertAdjacentHTML('beforeend',`<input class="y-type" type="text" autocomplete="off" autocapitalize="${o.caps||'sentences'}" spellcheck="false" enterkeyhint="done" maxlength="${o.max||120}" aria-label="${esc(ctx.label||'Your answer')}" placeholder="${esc(o.ph||'Type your answer')}">`);
  const i=b.querySelector('.y-type');i.value=value;i.oninput=()=>set(i.value);return i;
}
// An answer that remembers which part of the question it was given at: 'part|answer'
const staged=(v,n=1)=>{const m=/^(\d{1,2})\|([\s\S]*)$/.exec(String(v||''));return m?{s:Math.max(1,Math.min(99,+m[1])),t:m[2]}:{s:n,t:String(v||'')}};
const worth=(s,n)=>Math.max(.25,Math.min(1,(n-s+1)/n)),scale=(q,n)=>and(Array.from({length:n},(_,i)=>String(Math.round((+q.p||1)*worth(i+1,n)*2)/2)));
function stagedInput(b,value,d,set,ctx,what){
  let now=staged(value,d.s);const tip=document.createElement('p');tip.className='y-ktip';
  const say=()=>{tip.textContent=!now.t.trim()?ctx.worth?ctx.worth(d.s):d.n>1?`The sooner you answer, the more it’s worth.`:'':now.s<d.s?`Your answer from ${what} ${now.s} still stands. Change it and it counts from ${what} ${d.s}.`:`Answered at ${what} ${now.s}.`};
  const i=typing(b,now.t,t=>{now=plain(t)&&plain(t)===plain(now.t)?{s:now.s,t}:{s:d.s,t};say();set(t.trim()?`${now.s}|${t}`:'')},ctx);b.append(tip);say();
  return{update(v){now=staged(v,d.s);if(document.activeElement!==i)i.value=now.t;say()}};
}
const stagedText=(v,n,what)=>{const s=staged(v,n);return s.t.trim()?`${s.t.trim()} (${what} ${s.s})`:''};

// ---- Shared by the editor's fields
const opts=(l,v)=>l.map(([k,t])=>`<option value="${esc(k)}" ${String(v??'')===k?'selected':''}>${esc(t)}</option>`).join('');
const pick=(f,label,l,v)=>`<label>${label} <select data-f="${f}">${opts(l,v)}</select></label>`;
const text=(f,label,v,ph='',max=120)=>`<label class="y-kwide">${label} <input data-f="${f}" maxlength="${max}" placeholder="${esc(ph)}" value="${esc(v??'')}"></label>`;
const tick=(f,label,v)=>`<label class="y-tick"><input type="checkbox" data-f="${f}" ${v?'checked':''}> <span>${label}</span></label>`;
const PART=[['','A share for each one that’s right'],['all','Only when all of it is right']];
// Draws a kind's fields and keeps them in q.x. again: fields that change what else is shown
function form(box,q,change,html,o={}){
  const draw=()=>{
    box.innerHTML=`<div class="y-ked">${html(q.x)}</div>`;
    box.querySelectorAll('[data-rows]').forEach(e=>rows(e,{done:change,...o.rows[e.dataset.rows]}));o.drawn?.(box,draw);
  };
  box.oninput=e=>{const f=e.target.dataset.f;if(!f||e.target.type==='file')return;q.x[f]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(q.x[f]===''||q.x[f]===false)delete q.x[f];if(o.again?.includes(f)){draw();box.querySelector(`[data-f="${f}"]`)?.focus()}change()};
  draw();
}
// Rows that can be added, taken out and pasted into. l: the rows, cols: [{k,ph,label,max,small}], min, max, word: what one is called, pick: 'one' or 'many' right ones
function rows(el,o){
  const {l,cols,min,max,word,done}=o;while(l.length<min)l.push({});
  const draw=(i,k)=>{
    el.innerHTML=`<ol class="y-rows">${l.map((r,i)=>`<li>${o.pick?`<label class="y-right"><input type="${o.pick==='one'?'radio':'checkbox'}" name="y-${o.name||'r'}" data-r="${i}" ${r.r?'checked':''} aria-label="${word} ${i+1} is ${o.mark||'right'}"><i>${TICK}</i></label>`:`<b>${i+1}</b>`}${cols.map(c=>`<input data-i="${i}" data-k="${c.k}" maxlength="${c.max||80}" ${c.num?'inputmode="decimal"':''} class="${c.small?'y-brief':''}" placeholder="${esc(typeof c.ph==='function'?c.ph(i):c.ph||'')}" aria-label="${word} ${i+1}${c.label?`, ${c.label}`:''}" value="${esc(r[c.k]??'')}">`).join('')}<button type="button" data-x="${i}" aria-label="Take out ${word.toLowerCase()} ${i+1}" ${l.length>min?'':'disabled'}>×</button></li>`).join('')}</ol>${l.length<max?`<button type="button" class="y-add" data-add>Add ${/^[aeiou]/i.test(word)?'an':'a'} ${word.toLowerCase()}</button>`:''}`;
    if(i!==undefined)el.querySelector(`[data-i="${i}"][data-k="${k||cols[0].k}"]`)?.focus();
  };
  draw();const add=()=>{l.push({});draw(l.length-1);done()};
  el.oninput=e=>{
    e.stopPropagation();const d=e.target.dataset;
    if(d.r!==undefined){if(o.pick==='one')l.forEach(r=>{delete r.r});if(e.target.checked)l[d.r].r=1;else delete l[d.r].r;done();return}
    if(d.k){l[d.i][d.k]=e.target.value;done()}
  };
  el.onclick=e=>{const x=e.target.closest('[data-x]');if(x&&!x.disabled){l.splice(+x.dataset.x,1);draw(Math.min(+x.dataset.x,l.length-1));done()}else if(e.target.closest('[data-add]'))add()};
  el.onkeydown=e=>{const d=e.target.dataset;if(e.key!=='Enter'||!d.k)return;e.preventDefault();const a=[...el.querySelectorAll('[data-k]')],n=a[a.indexOf(e.target)+1];if(n)n.focus();else if(l.length<max)add()};
  el.onpaste=e=>{
    const d=e.target.dataset,L=(e.clipboardData?.getData('text/plain')||'').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);if(L.length<2||!d.k)return;e.preventDefault();e.stopPropagation();
    L.slice(0,max-+d.i).forEach((t,n)=>{const i=+d.i+n;l[i]=l[i]||{};const p=cols.length>1&&d.k===cols[0].k?t.split(/\t|\s+[-–—=]\s+|:\s+/).map(tidy):[tidy(t)];if(p.length>1){l[i][cols[0].k]=p[0].slice(0,80);l[i][cols[1].k]=p.slice(1).join(' ').slice(0,80)}else l[i][d.k]=p[0].slice(0,80)});
    draw(Math.min(l.length,+d.i+L.length)-1);done();
  };
}
const place=(tools,m)=>m?.id?tools?.src?.(m)||QZ.src(tools?.code||String(window.location?.hash||'').slice(1,6),m):'';
// A button that puts a picture in. done: called with {k:'pic',id}
function adder(b,tools,done){
  b.onchange=async e=>{
    const f=e.target.files?.[0];if(!f)return;const s=b.querySelector('.y-msg')||b;
    if(!tools?.upload){s.textContent='Pictures can’t be added here.';return}
    s.textContent='Adding the picture…';try{const m=await tools.upload(f);if(m?.id)done(m);else throw 0}catch(x){s.textContent=x?.message||'That didn’t get through. Try again.'}
  };
}
const file=t=>`<label class="y-file"><input type="file" accept="image/*"><span class="y-msg" role="status">${t}</span></label>`;

// ---- Several right answers
kind({id:'several',left:(d,v)=>d.n?Math.max(0,d.n-words_(v).length):0,settles:d=>d.n?0:7000,did:(d,r,v)=>[words_(v).filter(t=>r.o.includes(t)).length,r.o.length,words_(v).filter(t=>!r.o.includes(t)).length],name:'Several right answers',hint:'Choose all that apply',group:CHOOSE,whole:true,full:true,
  icon:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M4.5 6.5l1.5 1.5 2.5-3M14 6.5h7M14 17.5h7"/>',
  make:()=>({p:2,x:{l:[{},{},{},{}],say:true}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Tick every one that’s right.</p><div data-rows="l"></div></div>${pick('part','Points for',PART,x.part)}${tick('say','Tell teams how many there are',x.say)}`,{rows:{l:{l:q.x.l,cols:[{k:'t'}],min:3,max:10,word:'Choice',pick:'many'}}})},
  check(q){const l=got(q,'t'),r=l.filter(o=>o.r),d=twice(l.map(o=>o.t)),e=[];if(l.length<3)e.push('It needs three choices or more');if(!r.length)e.push('No choice is ticked as right');else if(l.length>2&&r.length===l.length)e.push('Every choice is ticked, so there’s nothing to work out');if(d)e.push(`“${d}” is there twice`);return e},
  words:q=>got(q,'t').filter(o=>o.r).map(o=>o.t).join(', '),
  ask(q){const l=got(q,'t');return{o:mixed(l.map(o=>o.t)),n:q.x.say?l.filter(o=>o.r).length:0}},
  tell:q=>({o:got(q,'t').filter(o=>o.r).map(o=>o.t)}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<ul class="y-tiles ${size(d.o)} y-n${d.o.length}">${d.o.map(t=>{const y=r?.o.includes(t),m=r&&words_(ctx.mine).includes(t);return`<li class="${r?y?'y-kyes':'y-kno':''} ${m?'y-chose':''}">${r?y?TICK:CROSS:'<i class="y-sq"></i>'}<span>${esc(t)}${m?'<span class="y-sr">, you chose this</span>':''}</span>${m?DOT:''}</li>`}).join('')}</ul>${r?best(r):`<p class="y-say">${d.n?`${d.n} of these ${d.n===1?'is':'are'} right`:'Choose all that apply'}</p>`}`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx);let v=words_(value);
    const draw=()=>paint(b,`<div class="y-opts y-n${d.o.length} ${narrow(d.o,ctx)}">${d.o.map(t=>btn(t,`<i class="y-sq">${v.includes(t)?DOT:''}</i><span>${esc(t)}</span>`,{on:v.includes(t)})).join('')}</div><p class="y-ktip">${d.n?`${v.length} of ${d.n} chosen`:v.length?`${v.length} chosen`:''}</p>`);
    draw();press(b,f=>{v=v.includes(f)?v.filter(x=>x!==f):[...v,f];draw();say(b.querySelector('.y-ktip').textContent);set(v.length?JSON.stringify(v):'')});return{update(n){v=words_(n);draw()}};
  },
  text:(d,v)=>words_(v).join(', '),
  mark(q,v){const l=got(q,'t'),r=l.filter(o=>o.r).map(o=>o.t),s=new Set(words_(v)),y=r.filter(t=>s.has(t)).length,n=s.size-y;return r.length?share(q,y-n,r.length):null},
  sheet(q){const d=this.ask(q);return(d.n?`<p>Choose ${d.n}</p>`:'')+paper(d.o.map(t=>BOX+esc(t)))},
  pretend(q,right){const l=got(q,'t'),r=l.filter(o=>o.r);if(right)return JSON.stringify(r.map(o=>o.t));const w=l.filter(o=>!o.r);return JSON.stringify([...r.slice(1).map(o=>o.t),...(w.length?[some(w).t]:[])])}
});

// ---- True or false
const PAIRS=[['True','False'],['Real','Made up'],['Yes','No']];
const two=x=>[tidy(x.w?.[0])||'True',tidy(x.w?.[1])||'False'];
// A name for one set of buttons on a page, so that choosing in one question leaves the others as they are
let sets=0;const setName=()=>'y-set'+ ++sets;
kind({id:'truth',name:'True or false',hint:'Two big buttons. The words on them can be your own',group:CHOOSE,single:false,whole:true,full:true,
  icon:'<path d="M2.5 12.5l3.5 3.5 6-8M15 9l6 7M21 9l-6 7"/>',
  make:()=>({x:{r:0,w:['True','False']}}),
  edit(box,q,change){
    const x=q.x,set=setName();x.w=x.w||[...PAIRS[0]];let own=!PAIRS.some(p=>p[0]===x.w[0]&&p[1]===x.w[1]);
    const draw=()=>{const w=two(x);
      box.innerHTML=`<div class="y-ked"><fieldset class="y-kwide"><legend>The right answer</legend><div class="y-pair">${[0,1].map(i=>`<label class="y-side"><input type="radio" name="${set}" data-r="${i}" ${+x.r===i?'checked':''}><b>${esc(w[i])}</b></label>`).join('')}</div></fieldset><label>Words on the buttons <select data-w>${opts([...PAIRS.map((p,i)=>[String(i),p.join(' or ')]),['own','Your own']],own?'own':String(PAIRS.findIndex(p=>p[0]===x.w[0])))}</select></label>${own?`<label>First <input data-o="0" maxlength="24" value="${esc(x.w[0])}"></label><label>Second <input data-o="1" maxlength="24" value="${esc(x.w[1])}"></label>`:''}</div>`};
    draw();box.oninput=e=>{const d=e.target.dataset;if(d.r!==undefined)x.r=+d.r;else if(d.o!==undefined){x.w[d.o]=e.target.value;box.querySelectorAll('.y-side b')[d.o].textContent=two(x)[d.o]}else if(d.w!==undefined){own=e.target.value==='own';if(!own)x.w=[...PAIRS[+e.target.value]];draw();box.querySelector('[data-w]').focus()}else return;change()};
  },
  check:q=>{const [a,b]=two(q.x);return plain(a)===plain(b)?['Both buttons say the same thing']:[]},
  words:q=>two(q.x)[+q.x.r?1:0],ask:q=>({w:two(q.x)}),
  tell:(q,l)=>({r:+q.x.r?1:0,w:who(l,v=>v==='1'||v==='2'?v:'')}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<ul class="y-ktwo">${d.w.map((t,i)=>`<li class="${r?r.r===i?'y-kyes':'y-kno':''}"><b>${esc(t)}${r&&r.r===i?TICK:''}</b>${names(r?.w?.[i+1])}</li>`).join('')}</ul>`},
  input:(box,d,value,set,ctx)=>chooser(box,ctx,d.w.map((t,i)=>({v:String(i+1),h:`<b>${esc(t)}</b>`})),value,set,'y-big2'),
  text:(d,v)=>v==='1'||v==='2'?d.w[v-1]:'',mark:(q,v)=>+(String((+q.x.r?1:0)+1)===v),
  sheet:q=>paper(two(q.x).map(t=>BOX+esc(t))),pretend:(q,right)=>String((+q.x.r?1:0)===(right?1:0)?2:1)
});

// ---- Odd one out
kind({id:'odd',name:'Odd one out',hint:'One doesn’t belong, and the reason comes with the answer',group:CHOOSE,whole:true,full:true,
  icon:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M15 15h6v6h-6z"/>',
  make:()=>({x:{l:[{},{},{},{}],why:''}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Tick the odd one out.</p><div data-rows="l"></div></div>${text('why','Why it’s the odd one out',x.why,'The others are all rivers',160)}`,{rows:{l:{l:q.x.l,cols:[{k:'t'}],min:3,max:6,word:'Choice',pick:'one',mark:'the odd one out',name:setName()}}})},
  check(q){const l=got(q,'t'),d=twice(l.map(o=>o.t)),e=[];if(l.length<3)e.push('It needs three things or more');if(!l.some(o=>o.r))e.push('The odd one out isn’t ticked');if(d)e.push(`“${d}” is there twice`);if(!tidy(q.x.why))e.push('There’s no reason yet');return e},
  words:q=>got(q,'t').find(o=>o.r)?.t||'',ask:q=>({o:mixed(got(q,'t').map(o=>o.t))}),
  tell(q,l){const o=got(q,'t');return{o:this.words(q),why:tidy(q.x.why),w:who(l,v=>o.some(x=>x.t===v)?v:'')}},
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<ul class="y-tiles ${size(d.o)} y-n${d.o.length} ${narrow(d.o,ctx)}">${d.o.map((t,i)=>`<li class="${r?r.o===t?'y-kyes':'y-kno':''}"><b class="y-let">${LET[i]}</b><span>${esc(t)}${names(r?.w?.[t])}</span></li>`).join('')}</ul>${r?.why?`<p class="y-why">${esc(r.why)}</p>`:''}`},
  input:(box,d,value,set,ctx)=>chooser(box,ctx,d.o.map((t,i)=>({v:t,h:`<b class="y-let">${LET[i]}</b><span>${esc(t)}</span>`})),value,set,narrow(d.o,ctx)),
  text:(d,v)=>d.o.includes(v)?v:'',mark(q,v){const a=this.words(q);return a?+(v===a):null},
  sheet(q){return paper(this.ask(q).o.map(t=>BOX+esc(t)))},
  pretend(q,right){const l=got(q,'t');return(right?l.find(o=>o.r):some(l.filter(o=>!o.r)))?.t||''}
});

// ---- Multiple choice with pictures. The pictures stand in the order of their file names, which are random. alt: what is in one, for a screen reader. say: words that everybody sees under it, such as its colours
const pics=q=>(q.x?.l||[]).filter(o=>/^[\w-]{4,}$/.test(o.id||'')).sort((a,b)=>a.id<b.id?-1:1);
kind({id:'pics',name:'Choose a picture',hint:'Two to six pictures, and one is right',group:CHOOSE,whole:true,full:true,
  icon:'<rect x="2" y="4" width="9" height="16" rx="1.5"/><rect x="13" y="4" width="9" height="16" rx="1.5"/><path d="M2 16l3-4 6 6M15 12l2 2 3-4"/>',
  make:()=>({x:{l:[]}}),
  edit(box,q,change,tools){
    const x=q.x,set=setName();x.l=x.l||[];
    const draw=()=>{
      box.innerHTML=`<div class="y-ked"><div class="y-kwide"><p class="y-hint">Tick the right one. A name is shown with the answer. Teams see the pictures in an order of their own.</p><ul class="y-kpics">${x.l.map((o,i)=>`<li><img src="${esc(place(tools,o))}" alt="Picture ${i+1}"><div><label class="y-right"><input type="radio" name="${set}" data-r="${i}" ${o.r?'checked':''} aria-label="Picture ${i+1} is right"><i>${TICK}</i></label><input data-n="${i}" maxlength="60" placeholder="Name" aria-label="Name of picture ${i+1}" value="${esc(o.t||'')}"><button type="button" data-x="${i}" aria-label="Take out picture ${i+1}">×</button></div></li>`).join('')}${x.l.length<6?`<li>${file('Add a picture')}</li>`:''}</ul></div></div>`;
      adder(box.querySelector('.y-kpics'),tools,m=>{x.l.push({k:'pic',id:m.id,t:'',...(x.l.length?{}:{r:1})});draw();change()});
    };
    draw();box.oninput=e=>{const d=e.target.dataset;if(d.r!==undefined){x.l.forEach((o,i)=>{if(i===+d.r)o.r=1;else delete o.r});draw();change()}else if(d.n!==undefined){x.l[d.n].t=e.target.value;change()}};
    box.onclick=e=>{const b=e.target.closest('[data-x]');if(b){x.l.splice(+b.dataset.x,1);draw();change()}};
  },
  check(q){const l=pics(q),e=[];if(l.length<2)e.push('It needs two pictures or more');if(!l.some(o=>o.r))e.push('No picture is ticked as right');return e},
  words(q){const l=pics(q),i=l.findIndex(o=>o.r);return i<0?'':tidy(l[i].t)||`Picture ${LET[i]}`},ask(q){const l=pics(q);return{o:l.map(o=>o.id),...(l.some(o=>o.alt)?{alt:l.map(o=>o.alt||'')}:{}),...(l.some(o=>o.say)?{say:l.map(o=>o.say||'')}:{})}},
  tell(q,l){const p=pics(q);return{o:p.find(o=>o.r)?.id||'',t:Object.fromEntries(p.filter(o=>tidy(o.t)).map(o=>[o.id,tidy(o.t)])),w:who(l,v=>p.some(o=>o.id===v)?v:'')}},
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<ul class="y-shots y-n${d.o.length}">${d.o.map((id,i)=>`<li class="${r?r.o===id?'y-kyes':'y-kno':''}"><img src="${esc(QZ.src(ctx.code,{k:'pic',id}))}" alt="${esc(d.alt?.[i]||`Picture ${LET[i]}`)}"><p><b class="y-let">${LET[i]}</b>${d.say?.[i]&&!r?`<span>${esc(d.say[i])}</span>`:''}${r?.o===id?TICK:''}${r?.t?.[id]?`<span>${esc(r.t[id])}</span>`:''}${names(r?.w?.[id])}</p></li>`).join('')}</ul>`},
  input:(box,d,value,set,ctx)=>chooser(box,ctx,d.o.map((id,i)=>({v:id,label:`Picture ${LET[i]}${d.alt?.[i]?`: ${d.alt[i]}`:''}`,cls:'y-shot',h:`<img src="${esc(QZ.src(ctx.code,{k:'pic',id}))}" alt=""><b class="y-let">${LET[i]}</b>${d.say?.[i]?`<span class="y-hue">${esc(d.say[i])}</span>`:''}`})),value,set,'y-shots'),
  text:(d,v)=>d.o.includes(v)?`Picture ${LET[d.o.indexOf(v)]}`:'',mark(q,v){const r=pics(q).find(o=>o.r);return r?+(r.id===v):null},
  sheet:(q,ctx)=>paper(pics(q).map((o,i)=>`${BOX}${LET[i]}${ctx?.code?`<br><img src="${esc(QZ.src(ctx.code,{k:'pic',id:o.id}))}" alt="" style="max-width:150px;max-height:110px">`:''}`)),
  pretend(q,right){const l=pics(q);return(right?l.find(o=>o.r):some(l.filter(o=>!o.r)))?.id||''}
});

// ---- Put in order
// Moves the rows of a list with a finger or a mouse. done: called with where from and where to
function sorter(b,done){
  b.onpointerdown=e=>{
    const g=e.target.closest('[data-grip]'),li=g?.closest('li');if(!li||e.button>0)return;e.preventDefault();
    const l=[...li.parentNode.children],from=l.indexOf(li),box=l.map(x=>x.getBoundingClientRect()),x0=e.clientX,y0=e.clientY,mid=r=>[r.left+r.width/2,r.top+r.height/2],at=mid(box[from]);let to=from;
    try{g.setPointerCapture(e.pointerId)}catch{}li.classList.add('y-held');li.parentNode.classList.add('y-moving');
    // The row goes to the place it is nearest, and each of the others moves to the place it would have
    const far=(r,x,y)=>{const [p,q]=mid(r);return(p-x)**2+(q-y)**2},cols=new Set(box.map(r=>Math.round(r.left))).size>1;
    const move=m=>{const dx=cols?m.clientX-x0:0,dy=m.clientY-y0,d=box.map(r=>far(r,at[0]+dx,at[1]+dy));li.style.transform=`translate(${dx}px,${dy}px)`;to=d.indexOf(Math.min(...d));l.forEach((x,i)=>{if(x===li)return;const k=i>from&&i<=to?i-1:i<from&&i>=to?i+1:i;x.style.transform=k===i?'':`translate(${box[k].left-box[i].left}px,${box[k].top-box[i].top}px)`})};
    const end=c=>{g.onpointermove=g.onpointerup=g.onpointercancel=null;l.forEach(x=>{x.style.transform=''});li.classList.remove('y-held');li.parentNode.classList.remove('y-moving');done(from,c?from:to)};
    g.onpointermove=move;g.onpointerup=()=>end(false);g.onpointercancel=()=>end(true);
  };
}
// Numbers that are put in order have no place beside them, which would be one number beside another
const things=q=>got(q,'t').map(o=>o.t),sums=l=>l.some(t=>/^\d+([.,]\d+)?$/.test(t));
kind({id:'order',settles:()=>9000,parts:d=>d.l.length,did:(d,r,v)=>r.next?[r.l.slice(1).filter(([t],i)=>words_(v).indexOf(t)===words_(v).indexOf(r.l[i][0])+1).length,r.l.length-1]:[r.l.filter(([t],i)=>words_(v)[i]===t).length,r.l.length],where:r=>r.next?'after the right one':'in place',name:'Put in order',hint:'Three to eight things to put in the right order',group:ARRANGE,whole:true,full:true,
  icon:'<path d="M4 5h9M4 12h9M4 19h9M18 4v16M15 17l3 3 3-3"/>',
  make:()=>({p:3,x:{l:[{},{},{},{}],top:'',end:'',part:''}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Write them in the right order. Teams get them mixed up. A date or a figure beside one is shown with the answer.</p><div data-rows="l"></div></div>${text('top','The top one is',x.top,'Earliest',30).replace('y-kwide','')}${text('end','The bottom one is',x.end,'Latest',30).replace('y-kwide','')}${pick('part','Points for',[['','Each one in the right place'],['next','Each one followed by the right one'],['all','Only when all of it is right']],x.part)}`,{rows:{l:{l:q.x.l,cols:[{k:'t'},{k:'d',ph:'1969',label:'date or figure',max:24,small:true}],min:3,max:8,word:'Thing'}}})},
  check(q){const l=things(q),d=twice(l),e=[];if(l.length<3)e.push('It needs three things or more');if(d)e.push(`“${d}” is there twice`);return e},
  words:q=>things(q).join(', '),ask:q=>{const l=things(q);return{l:mixed(l,l),top:tidy(q.x.top),end:tidy(q.x.end)}},
  tell:q=>({l:got(q,'t').map(o=>[o.t,tidy(o.d)]),...(q.x.part==='next'?{next:1}:{}),...(q.x.part==='all'?{all:1}:{})}),
  html(d,r,ctx={}){
    if(ctx.both&&!r)return'';const end=t=>t?`<p class="y-end">${esc(t)}</p>`:'',low=t=>/^.[a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t,my=words_(ctx.mine),mark_=(t,i)=>!r||my.length!==r.l.length?'':had(my[i]===t,ctx.small?'':`${my.indexOf(t)+1}`),yours=my.length>0&&!!ctx.small;
    return r?`<div class="y-ord ${size(d.l)}">${end(d.top)}<ol>${r.l.map(([t,n],i,a)=>`<li style="--i:${i}">${sums(a.map(x=>x[0]))?'':`<b class="y-let">${i+1}</b>`}<span>${esc(t)}${n&&yours?` <em>${esc(n)}</em>`:''}</span>${mark_(t,i)}${n&&!yours?`<em>${esc(n)}</em>`:''}</li>`).join('')}</ol>${end(d.end)}</div>${best(r)}`:`<ul class="y-tiles ${size(d.l)} y-n${d.l.length}">${d.l.map(t=>`<li><span>${esc(t)}</span></li>`).join('')}</ul>${d.top||d.end?`<p class="y-say">${esc(d.top&&d.end?`From ${low(d.top)} to ${low(d.end)}`:d.top?`Starting with ${low(d.top)}`:`Ending with ${low(d.end)}`)}</p>`:''}`;
  },
  input(box,d,value,set,ctx){
    // A press on a row picks it up. The two arrows under the list stay where they are and move whichever is picked up, and so do the arrow keys
    const {b,say}=shell(box,ctx),n=d.l.length,read=v=>{const l=words_(v);return l.length===n&&d.l.every(t=>l.includes(t))?l:null};let l=read(value)||[...d.l],on=!!read(value),held=false,at='';
    const arrow=(f,p,name)=>{const i=l.indexOf(at);return btn(f,`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg><span>${name}</span>`,{label:at?`Move ${at} ${name.toLowerCase()}`:`Move ${name.toLowerCase()}`,off:i<0||(f==='u'?i===0:i===n-1),cls:'y-sqb'})};
    const draw=f=>paint(b,`${d.top?`<p class="y-end">${esc(d.top)}</p>`:''}<ol class="y-sort" style="--h:${Math.ceil(n/2)}">${l.map((t,i)=>`<li class="${t===at?'y-lifted':''}"><i data-grip aria-hidden="true"></i><button type="button" data-grip data-f="s${esc(t)}" aria-pressed="${t===at}" aria-label="${sums(l)?`${esc(t)}, ${i+1} of ${n}`:`${i+1}: ${esc(t)}`}">${sums(l)?'':`<b class="y-let">${i+1}</b>`}<span>${esc(t)}</span></button></li>`).join('')}</ol>${d.end?`<p class="y-end">${esc(d.end)}</p>`:''}<div class="y-lift">${arrow('u','M5 15l7-7 7 7','Up')}${arrow('d','M5 9l7 7 7-7','Down')}${on||at?`<p>${at?ctx.tv?'Arrows move it. OK puts it down.':'The arrows move it.':ctx.tv?'OK picks one up.':'Press one to pick it up.'}</p>`:btn('ok','It’s right already')}</div>`,f);
    // Rows that change places slide there
    const go=(from,to,f)=>{held=false;if(from===to||to<0||to>=n)return;const was=new Map([...b.querySelectorAll('.y-sort li')].map((e,i)=>[l[i],e.getBoundingClientRect()])),[t]=l.splice(from,1);l.splice(to,0,t);on=true;say(`${t} is now ${to+1} of ${n}`);draw(f);
      if(f&&!matchMedia('(prefers-reduced-motion:reduce)').matches)b.querySelectorAll('.y-sort li').forEach((e,i)=>{const o=was.get(l[i]),r=e.getBoundingClientRect();if(o&&(o.top!==r.top||o.left!==r.left))e.animate?.([{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}],{duration:180,easing:'ease-out'})});
      set(JSON.stringify(l))};
    const step=(up,f)=>{const i=l.indexOf(at),to=i+(up?-1:1);if(i>=0)go(i,to,f||(to===0?'d':to===n-1?'u':up?'u':'d'))};
    draw();sorter(b,(a,c)=>{held=false;if(a!==c){at=l[a];go(a,c)}});b.addEventListener('pointerdown',e=>{if(e.target.closest('[data-grip]'))held=true});
    press(b,f=>{held=false;if(f==='ok'){on=true;draw();set(JSON.stringify(l));return}if(f==='u'||f==='d')return step(f==='u');const t=f.slice(1);at=at===t?'':t;draw(f);say(at?`${t} picked up`:`${t} put down`)});
    b.onkeydown=e=>{const up=e.key==='ArrowUp';if(!up&&e.key!=='ArrowDown'||!at||e.target.dataset.f!=='s'+at)return;e.preventDefault();e.stopPropagation();step(up,'s'+at)};
    return{update(v){if(held)return;const w=read(v);if(w&&on&&JSON.stringify(w)===JSON.stringify(l))return;l=w||[...d.l];on=!!w;draw()},stop(){b.onkeydown=null}};
  },
  text:(d,v)=>words_(v).join(', '),
  mark(q,v){const a=things(q),l=words_(v);if(!a.length||l.length!==a.length||a.some(t=>!l.includes(t)))return 0;const n=q.x.part==='next'?a.slice(1).filter((t,i)=>l.indexOf(t)===l.indexOf(a[i])+1).length/(a.length-1):a.filter((t,i)=>l[i]===t).length/a.length;return q.x.part==='all'?+(n===1):n},
  sheet(q){return paper(this.ask(q).l.map(t=>BOX+esc(t)))},
  pretend(q,right){const l=things(q);if(!right&&l.length>1){const i=Math.random()*(l.length-1)|0;[l[i],l[i+1]]=[l[i+1],l[i]]}return JSON.stringify(l)}
});

// ---- Filling places from a tray. places: [{k key, h markup, label}], tray: the things
const LATE=700;
function slots(box,ctx,o,value,set){
  // since: when somebody else in the team moved what is asked on to the next thing. A press just after that was meant for the one before
  const {b,say}=shell(box,ctx,o.cls);let v=o.read(value),at=o.keys.find(k=>!v[k])??o.keys[0],since=0;
  const left=t=>o.tray.filter(x=>x===t).length-o.keys.filter(k=>v[k]===t).length;
  const draw=f=>paint(b,`${o.draw(v,at)}<p class="y-ktip">${o.keys.every(k=>v[k])?o.done||'All done. Press one to change it.':esc(o.tip(at))}</p><div class="y-tray">${[...new Set(o.tray)].map(t=>{const n=left(t);return btn('t'+t,esc(t),{off:n<1,cls:'y-chip'})}).join('')}</div>`,f);
  draw();press(b,f=>{
    const t=f.slice(1);if(f[0]==='p'){if(at===t&&v[t]){say(`${v[t]} taken out`);delete v[t];set(o.write(v))}at=t;const n=ctx.tv&&o.tray.find(x=>left(x)>0);draw(n?'t'+n:undefined);return}
    if(!at||Date.now()-since<LATE)return;v[at]=t;say(`${o.name(at)}: ${t}`);const i=o.keys.indexOf(at),n=[...o.keys.slice(i+1),...o.keys.slice(0,i)].find(k=>!v[k]);if(n!==undefined)at=n;const more=ctx.tv&&o.tray.find(x=>left(x)>0);draw(n===undefined?'p'+at:more?'t'+more:undefined);set(o.write(v));
  });
  return{update(n){const was=at;v=o.read(n);if(v[at])at=o.keys.find(k=>!v[k])??at;if(at!==was)since=Date.now();draw()}};
}

// ---- Match the pairs
const couples=q=>got(q,'a','b');
kind({id:'pairs',left:(d,v)=>d.a.length-new Set(pairs_(v).filter(([a,b])=>d.a.includes(a)&&b).map(p=>p[0])).size,did:(d,r,v)=>{const m=new Map(pairs_(v));return[r.l.filter(([a,b])=>m.get(a)===b).length,r.l.length]},name:'Match the pairs',hint:'Two lists, and each thing belongs with one from the other',group:ARRANGE,whole:true,full:true,
  icon:'<circle cx="4" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="18" r="2"/><path d="M6 7l12 10M6 17L18 7"/>',
  make:()=>({p:4,x:{l:[{},{},{},{}],part:''}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Write each pair on one line. Teams get the second list mixed up.</p><div data-rows="l"></div></div>${pick('part','Points for',PART,x.part)}`,{rows:{l:{l:q.x.l,cols:[{k:'a',ph:i=>i?'':'France',label:'first half'},{k:'b',ph:i=>i?'':'Paris',label:'second half'}],min:3,max:8,word:'Pair'}}})},
  check(q){const l=couples(q),d=twice(l.map(o=>o.a))||twice(l.map(o=>o.b)),e=[];if(l.length<3)e.push('It needs three pairs or more');if((q.x.l||[]).some(o=>!tidy(o.a)!==!tidy(o.b)))e.push('One pair has only one half');if(d)e.push(`“${d}” is there twice`);return e},
  words:q=>couples(q).map(o=>`${o.a}: ${o.b}`).join(', '),ask:q=>{const l=couples(q);return{a:l.map(o=>o.a),b:mixed(l.map(o=>o.b),l.map(o=>o.b))}},
  tell:q=>({l:couples(q).map(o=>[o.a,o.b]),...(q.x.part==='all'?{all:1}:{})}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const s=size([...d.a,...d.b],d.a.length*1.15),m=r&&ctx.mine?new Map(pairs_(ctx.mine)):null;return r?`<ul class="y-pairs ${s}">${r.l.map(([a,b],i)=>`<li style="--i:${i}"><span>${esc(a)}</span><i></i><b>${esc(b)}${m?had(m.get(a)===b,m.get(a)):''}</b></li>`).join('')}</ul>${best(r)}`:`<div class="y-cols ${s}"><ul>${d.a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><ul>${d.b.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`},
  input:(box,d,value,set,ctx)=>slots(box,ctx,{keys:d.a,tray:d.b,cls:'y-match',name:k=>k,tip:k=>`Which goes with ${k}?`,done:'All matched. Press one to change it.',
    read:v=>Object.assign(Object.create(null),Object.fromEntries(pairs_(v).filter(([a,b])=>d.a.includes(a)&&d.b.includes(b)))),write:v=>{const l=d.a.filter(a=>v[a]).map(a=>[a,v[a]]);return l.length?JSON.stringify(l):''},
    draw:(v,at)=>`<div class="y-slots">${d.a.map(a=>btn('p'+a,`<span>${esc(a)}</span><b class="${v[a]?'':'y-none'}">${v[a]?esc(v[a]):'?'}</b>`,{on:a===at,cls:'y-slot',label:`${a}: ${v[a]||'nothing yet'}`})).join('')}</div>`},value,set),
  text:(d,v)=>pairs_(v).map(p=>p.join(': ')).join(', '),
  mark(q,v){const l=couples(q),m=new Map(pairs_(v));return l.length?share(q,l.filter(o=>m.get(o.a)===o.b).length,l.length):null},
  sheet(q){const d=this.ask(q);return`<table style="border-spacing:0 .3em">${d.a.map((a,i)=>`<tr><td><b>${i+1}</b> ${esc(a)}</td><td>${GAP(3)}</td><td style="padding-left:2em"><b>${LET[i]}</b> ${esc(d.b[i])}</td></tr>`).join('')}</table>`},
  pretend(q,right){const l=couples(q),b=l.map(o=>o.b);if(!right&&b.length>1){const i=Math.random()*(b.length-1)|0;[b[i],b[i+1]]=[b[i+1],b[i]]}return JSON.stringify(l.map((o,i)=>[o.a,b[i]]))}
});

// ---- Sort into groups
const heaps=q=>(q.x?.g||[]).map(g=>({n:tidy(g.n),l:String(g.l||'').split(/\n/).map(tidy).filter(Boolean)})).filter(g=>g.n&&g.l.length);
kind({id:'sort',left:(d,v)=>d.l.length-new Set(pairs_(v).filter(([t,g])=>d.l.includes(t)&&d.g.includes(g)).map(p=>p[0])).size,did:(d,r,v)=>{const m=new Map(pairs_(v)),l=r.g.flatMap(([n,l])=>l.map(t=>[t,n]));return[l.filter(([t,n])=>m.get(t)===n).length,l.length]},name:'Sort into groups',hint:'Everything belongs in one of two, three or four groups',group:ARRANGE,whole:true,full:true,
  icon:'<path d="M3 12v7a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-7M14 12v7a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2v-7M6.5 3v9M4 9.5L6.5 12 9 9.5M17.5 3v9M15 9.5l2.5 2.5L20 9.5"/>',
  make:()=>({p:4,x:{g:[{n:'',l:''},{n:'',l:''}],part:''}}),
  edit(box,q,change){
    const x=q.x,draw=()=>{box.innerHTML=`<div class="y-ked"><div class="y-kwide"><p class="y-hint">Name each group and write what’s in it, one thing on each line.</p><div class="y-heaps">${x.g.map((g,i)=>`<div><div class="y-r1"><input data-g="${i}" data-k="n" maxlength="30" placeholder="${['Rivers','Mountains'][i]||'Group name'}" aria-label="Name of group ${i+1}" value="${esc(g.n)}">${x.g.length>2?`<button type="button" data-x="${i}" aria-label="Take out group ${i+1}">×</button>`:''}</div><textarea data-g="${i}" data-k="l" rows="4" maxlength="400" aria-label="What’s in group ${i+1}, one on each line">${esc(g.l)}</textarea></div>`).join('')}</div>${x.g.length<4?'<button type="button" class="y-add" data-add>Add a group</button>':''}</div>${pick('part','Points for',PART,x.part)}</div>`};
    draw();box.oninput=e=>{const d=e.target.dataset;if(d.g!==undefined)x.g[d.g][d.k]=e.target.value;else if(d.f)x[d.f]=e.target.value;change()};
    box.onclick=e=>{const b=e.target.closest('[data-x]');if(b)x.g.splice(+b.dataset.x,1);else if(e.target.closest('[data-add]'))x.g.push({n:'',l:''});else return;draw();change()};
  },
  check(q){const g=heaps(q),l=g.flatMap(x=>x.l),d=twice(l),e=[];if(g.length<2)e.push('It needs two groups with something in each');if(l.length<4)e.push('It needs four things or more');if(l.length>16)e.push('There are too many things. Sixteen is the most');if(d)e.push(`“${d}” is there twice`);if(twice(g.map(x=>x.n)))e.push('Two groups have the same name');return e},
  words:q=>heaps(q).map(g=>`${g.n}: ${g.l.join(', ')}`).join('; '),ask:q=>{const g=heaps(q);return{g:sorted(g.map(x=>x.n)),l:mixed(g.flatMap(x=>x.l))}},
  tell(q){const g=heaps(q);return{g:sorted(g.map(x=>x.n)).map(n=>[n,g.find(x=>x.n===n).l]),...(q.x.part==='all'?{all:1}:{})}},
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const s=size(d.l,d.l.length),m=r&&ctx.mine?new Map(pairs_(ctx.mine)):null;return r?`<div class="y-heap ${s}" style="--g:${d.g.length}">${r.g.map(([n,l],i)=>`<div style="--i:${i}"><h3>${esc(n)}</h3><ul>${l.map(t=>`<li>${m?`${had(m.get(t)===n)}<span>${esc(t)}</span>`:esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>${best(r)}`:`<ul class="y-chips ${s}">${d.l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="y-say">${esc(d.g.join(' or '))}</p>`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx),read=v=>new Map(pairs_(v).filter(([t,g])=>d.l.includes(t)&&d.g.includes(g)));let v=read(value),at=null,since=0;
    const next=()=>at!==null&&d.l.includes(at)?at:d.l.find(t=>!v.has(t));
    const draw=()=>{const now=next();paint(b,`<div class="y-kcard" ${now?'':'data-done'}><b>${now?esc(now):'All sorted'}</b><small>${now?`Where does it go? ${v.size} of ${d.l.length} sorted`:'Press a thing to move it'}</small></div><div class="y-bins" style="--g:${d.g.length}">${d.g.map((g,i)=>`<div>${btn('g'+g,`<b>${esc(g)}</b>`,{off:!now,cls:'y-bin',label:now?`Put ${now} in ${g}`:g})}<div class="y-inbin">${d.l.filter(t=>v.get(t)===g).map(t=>btn('i'+t,esc(t),{cls:'y-chip',on:t===now,label:`${t}, in ${g}. Move it`})).join('')}</div></div>`).join('')}</div>`)};
    draw();press(b,f=>{const t=f.slice(1);if(f[0]==='i'){at=at===t?null:t;draw();say(`Where does ${t} go?`);return}const now=next();if(!now||Date.now()-since<LATE)return;v.set(now,t);at=null;draw();const n=next();say(`${now} is in ${t}. ${n?`Next: ${n}`:'All sorted'}`);set(JSON.stringify([...v]))});
    return{update(n){const was=next();v=read(n);if(next()!==was)since=Date.now();draw()}};
  },
  text:(d,v)=>{const m=pairs_(v);return[...new Set(m.map(p=>p[1]))].map(g=>`${g}: ${m.filter(p=>p[1]===g).map(p=>p[0]).join(', ')}`).join('; ')},
  mark(q,v){const g=heaps(q),m=new Map(pairs_(v)),all=g.flatMap(x=>x.l.map(t=>[t,x.n]));return all.length?share(q,all.filter(([t,n])=>m.get(t)===n).length,all.length):null},
  sheet(q){const d=this.ask(q);return paper(d.l.map(esc))+d.g.map(g=>`<p><b>${esc(g)}</b>${GAP(20)}</p>`).join('')},
  pretend(q,right){const g=heaps(q);return JSON.stringify(g.flatMap(x=>x.l.map(t=>[t,!right&&Math.random()<.4?some(g).n:x.n])).map((p,i)=>!right&&!i&&g.length>1?[p[0],g[1].n]:p))}
});

// ---- A wall of sixteen words that make four groups of four
const bulky=(l,n)=>l.some(t=>t.split(/[\s-]/).some(w=>w.length>n));
// Sixteen words sorted four at a time, where each four is looked at when it's offered. ctx: guess(four words) → a promise of {right, near: three of them belong together, n what links them}, tries wrong goes, or of {right, near, n, all the groups found, names, slips} where somebody else keeps count, memo what is remembered {slips, n: the names of the groups found, no: the wrong ones}, keep() writes that down, end() when it's over, none: the answer when it's over with nothing found, tell({tip, left, ready}) where the page has a place of its own for the button and the wrong goes
function hunt(box,d,value,set,ctx){
  const {b,say}=shell(box,ctx),m=ctx.memo,key=l=>sorted(l).join('|');m.n||={};m.no||=[];m.slips||=0;let g=list(value).filter(x=>Array.isArray(x)&&x.length===4),on=[],next=[],tip='',busy=false;const wide=bulky(d.w,ctx.small?8:ctx.tv?10:14),over=()=>g.length===4||m.slips>=ctx.tries;
  const draw=f=>{
    const used=g.flat(),left=ctx.tries-m.slips,ready=on.length===4&&!busy&&!over(),t=tip||(on.length&&on.length<4?`${on.length} of 4 chosen`:on.length?'':over()?g.length===4?'All four found.':'That was the last go.':m.slips||g.length?'Choose four that belong together.':`${ctx.small?'':'Choose four that belong together. '}Four wrong goes and it’s over.`);paint(b,`${g.length?`<ol class="y-found">${g.map((l,i)=>`<li class="y-g${i+1}"><b>${esc(m.n[key(l)]||'')}</b> <span>${esc(l.join(', '))}</span></li>`).join('')}</ol>`:''}<div class="y-kwall ${wide?'y-klong':''}">${d.w.filter(t=>!used.includes(t)).map(t=>btn('w'+t,esc(t),{on:on.includes(t),cls:'y-brick'})).join('')}</div>${ctx.tell?'':`${over()?`<p class="y-ktip">${esc(t)}</p>`:`<div class="y-hunt"><p class="y-ktip">${esc(t)}</p><p class="y-lives" role="img" aria-label="${left} wrong ${left===1?'go':'goes'} left"><span aria-hidden="true">Wrong goes left</span> ${Array.from({length:ctx.tries},(_,i)=>`<i class="${i<left?'':'y-gone'}" aria-hidden="true"></i>`).join('')}</p>${btn('go','Check these four',{cls:'y-kgo',off:!ready})}</div>`}`}`,f);ctx.tell?.({tip:t,left,ready});
  };
  async function offer(){
    if(on.length!==4||busy||over())return;const l=[...on];if(m.no.includes(key(l))){tip='You’ve tried those four.';draw();return say(tip)}
    busy=true;draw();let r;try{r=await ctx.guess(l)}catch{r=null}busy=false;if(!b.isConnected)return;if(!r){next=[];tip='That didn’t get through. Try again.';draw();return say(tip)}
    // Where somebody else keeps count, what they say is what stands
    if(r.all){g=r.all;m.n=Object.fromEntries(g.map((l,i)=>[key(l),r.names?.[i]||'']));m.slips=r.slips}else if(r.right){g.push(l);m.n[key(l)]=r.n||''}else m.slips++;
    const more=next;next=[];if(r.right){on=[];if(g.length===3){const rest=d.w.filter(t=>!g.flat().includes(t)),x=await Promise.resolve(ctx.guess(rest)).catch(()=>null);if(x?.n)m.n[key(rest)]=x.n;g.push(rest)}on=more.filter(t=>!g.flat().includes(t)).slice(0,4);tip=g.length===4?'':`${r.n||'Those four'}. ${g.length===1?'One group':'Two groups'} found.`;try{QZ.fx?.('right')}catch{}}
    else{if(!m.no.includes(key(l)))m.no.push(key(l));tip=m.slips>=ctx.tries?'That was the last go.':r.near?'One away.':'Not those four.';try{QZ.fx?.('wrong')}catch{}}
    ctx.keep?.();set(g.length?JSON.stringify(g):over()&&ctx.none||'');draw();if(tip)say(`${tip} ${over()?'':`${ctx.tries-m.slips} wrong ${ctx.tries-m.slips===1?'go':'goes'} left`}`);if(over())ctx.end?.();
  }
  // Words pressed while four are being looked at are chosen once they have been found
  draw();press(b,f=>{if(over())return;if(busy){const t=f.slice(1);if(f!=='go'&&!on.includes(t)&&!next.includes(t))next.push(t);return}if(f==='go')return offer();const t=f.slice(1);if(!on.includes(t)&&on.length===4){tip='Four are chosen. Press one to take it out.';draw();return say(tip)}on=on.includes(t)?on.filter(x=>x!==t):[...on,t];tip='';draw();say(on.length===4?'Four chosen. Check them.':`${on.length} of 4 chosen`)});
  // The others in the team are at it as well
  ctx.listen?.(all=>{if(!b.isConnected)return false;if(busy)return;const had=g.length;g=all;on=on.filter(t=>!g.flat().includes(t));if(g.length!==had)tip='';draw();if(over())ctx.end?.()});
  if(over())setTimeout(()=>ctx.end?.(),0);return{offer,update(v){const had=g.length;g=list(v).filter(x=>Array.isArray(x)&&x.length===4);if(g.length!==had)tip='';on=on.filter(t=>!g.flat().includes(t));draw()}};
}
const four_=l=>sorted(l.map(String)).join('|'),fours=v=>new Set(list(v).filter(Array.isArray).map(four_));
const wall=q=>(q.x?.g||[]).map(g=>({n:tidy(g.n),l:(g.l||[]).map(tidy).filter(Boolean)}));
kind({id:'wall',left:(d,v)=>4-list(v).filter(g=>Array.isArray(g)&&g.length===4).length,parts:()=>50,did:(d,r,v)=>[r.g.filter(g=>fours(v).has(four_(g[1]))).length,4],what:'groups',name:'Wall of sixteen',hint:'Sixteen words that make four groups of four',group:ARRANGE,whole:true,full:true,
  icon:'<path d="M3 3h18v18H3zM3 7.5h18M3 12h18M3 16.5h18M7.5 3v18M12 3v18M16.5 3v18"/>',
  make:()=>({p:4,x:{g:Array.from({length:4},()=>({n:'',l:['','','','']})),tries:4}}),
  edit(box,q,change){
    const x=q.x;box.innerHTML=`<div class="y-ked"><div class="y-kwide"><p class="y-hint">Four words in each group, and what links them. Words that seem to fit two groups make it harder, as long as only one arrangement works for all sixteen.</p><div class="y-wall-e">${x.g.map((g,i)=>`<fieldset><legend>Group ${i+1}</legend><input data-g="${i}" data-n maxlength="60" placeholder="${i?'What links them':'What links them: things with keys'}" aria-label="What links group ${i+1}" value="${esc(g.n)}"><div>${[0,1,2,3].map(k=>`<input data-g="${i}" data-i="${k}" maxlength="24" placeholder="${i?'':['Piano','Map','Florida','Typewriter'][k]}" aria-label="Group ${i+1}, word ${k+1}" value="${esc(g.l[k]||'')}">`).join('')}</div></fieldset>`).join('')}</div></div>${pick('tries','Checked',[['4','Four at a time, with four wrong goes'],['','All together, at the end']],String(x.tries||''))}</div>`;
    box.oninput=e=>{const d=e.target.dataset;if(d.f==='tries'){if(e.target.value)x.tries=+e.target.value;else delete x.tries;return change()}if(d.g===undefined)return;if(d.n!==undefined)x.g[d.g].n=e.target.value;else x.g[d.g].l[d.i]=e.target.value;change()};
  },
  check(q){const g=wall(q),l=g.flatMap(x=>x.l),d=twice(l),e=[];if(l.length<16)e.push(`It needs sixteen words and has ${l.length}`);if(d)e.push(`“${d}” is there twice`);if(g.some(x=>!x.n))e.push('Not every group says what links it');return e},
  words:q=>wall(q).filter(g=>g.l.length).map(g=>`${g.n||'Group'}: ${g.l.join(', ')}`).join('; '),ask:q=>({w:mixed(wall(q).flatMap(g=>g.l)),...(+q.x.tries?{tries:+q.x.tries}:{})}),
  // Four words offered together: {right, near: three of them belong together, n what links them}. rest: the group that is left when three have been found
  four(q,l){const [n,k]=wall(q).map(g=>[g.n,l.filter(t=>g.l.includes(t)).length]).sort((a,b)=>b[1]-a[1])[0]||[];return k===undefined?null:{right:k===4,near:k===3,n:k===4?n:''}},
  rest(q,l){const g=wall(q).find(g=>!l.some(x=>x.includes(g.l[0])));return[g.n,g.l]},
  tell:q=>({g:wall(q).map(g=>[g.n,g.l])}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return r?`<ol class="y-found">${r.g.map(([n,l],i)=>`<li class="y-g${i+1}" style="--i:${i}"><b>${ctx.mine?had(fours(ctx.mine).has(four_(l))):''}${esc(n)}</b><span>${esc(l.join(', '))}</span></li>`).join('')}</ol>${best(r)}`:`<ul class="y-kwall ${d.w.some(t=>t.length>12)?'y-klong':''} ${bulky(d.w,8)?'y-kbulk':''}">${d.w.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`},
  input(box,d,value,set,ctx){
    if(ctx.guess)return hunt(box,d,value,set,ctx);const {b,say}=shell(box,ctx),read=v=>{const used=new Set;return list(v).filter(g=>Array.isArray(g)&&g.length===4&&g.every(t=>d.w.includes(t)&&!used.has(t)&&used.add(t))).slice(0,4)};let g=read(value),on=[];const wide=bulky(d.w,ctx.small?8:ctx.tv?10:14);
    const draw=f=>{const used=g.flat(),rest=d.w.filter(t=>!used.includes(t));paint(b,`${g.length?`<ol class="y-found">${g.map((l,i)=>`<li class="y-g${i+1}">${btn('x'+i,`<span>${esc(l.join(', '))}</span><b aria-hidden="true">×</b>`,{label:`Group ${i+1}: ${l.join(', ')}. Take it apart`})}</li>`).join('')}</ol>`:''}<div class="y-kwall ${wide?'y-klong':''}">${rest.map(t=>btn('w'+t,esc(t),{on:on.includes(t),cls:'y-brick'})).join('')}</div><p class="y-ktip">${g.length===4?'All sixteen are placed. Press a group to take it apart.':on.length?`${on.length} of 4 chosen`:'Choose four that belong together'}</p>`,f)};
    draw();press(b,(f)=>{
      const t=f.slice(1);if(f[0]==='x'){g.splice(+t,1);on=[];say('Taken apart')}
      else{on=on.includes(t)?on.filter(x=>x!==t):[...on,t];if(on.length<4){draw();say(`${on.length} of 4 chosen`);return}g.push(on);on=[];const u=g.flat();if(g.length===3)g.push(d.w.filter(t=>!u.includes(t)));say(g.length===4?'All sixteen are placed':`${g.length} ${g.length===1?'group':'groups'} made`)}
      draw();set(g.length?JSON.stringify(g):'');
    });
    return{update(v){g=read(v);on=on.filter(t=>!g.flat().includes(t));draw()}};
  },
  text:(d,v)=>list(v).filter(Array.isArray).map(g=>g.join(', ')).join('; '),
  mark(q,v){const g=wall(q),key=l=>sorted(l.map(String)).join('|'),s=new Set(list(v).filter(Array.isArray).map(key));return g.length===4?g.filter(x=>x.l.length===4&&s.has(key(x.l))).length/4:null},
  sheet(q){const w=this.ask(q).w;return`<table style="border-collapse:collapse;width:100%">${[0,4,8,12].map(i=>`<tr>${w.slice(i,i+4).map(t=>`<td style="border:1.5px solid;padding:.4em;text-align:center;width:25%">${esc(t)}</td>`).join('')}</tr>`).join('')}</table>`},
  pretend(q,right){const g=wall(q).map(x=>[...x.l]);if(!right&&g.length===4&&g[0].length&&g[1].length)[g[0][0],g[1][0]]=[g[1][0],g[0][0]];return JSON.stringify(g)}
});

// ---- Name as many as you can
// Which of the answers shown each thing is that a team said, or -1. The answers are shown in one form each, so one given in another is found by the marking alone
const mine_=(r,v)=>tally(r.l.map(x=>r.w?.[x[0]]||x[0]),words_(v));
const roll=q=>got(q,'t').map(o=>o.t),limit=q=>Math.max(1,Math.min(+q.x.max||5,roll(q).length||30,30));
// Which of the answers each thing typed is. Exact ones are settled first, and nothing counts twice
function tally(answers,said,t){
  const left=answers.map((a,i)=>[a,i]),to=said.map(()=>-1);
  for(const f of [(s,a)=>ways(a).some(x=>same(s,x)),(s,a)=>matches(s,a,t)])said.forEach((s,i)=>{if(to[i]>=0||!tidy(s))return;const k=left.findIndex(([a])=>f(s,a));if(k>=0)to[i]=left.splice(k,1)[0][1]});
  // A part that can only be one of them is that one
  said.forEach((s,i)=>{if(to[i]>=0||!tidy(s))return;const l=answers.map((a,k)=>k).filter(k=>enough(s,answers[k]));if(l.length!==1)return;const k=left.findIndex(([,n])=>n===l[0]);if(k>=0)to[i]=left.splice(k,1)[0][1]});
  return to;
}
kind({id:'list',parts:d=>d.max*2,fills:(d,v)=>words_(v).length>=d.max,did:(d,r,v)=>[mine_(r,v).filter(k=>k>=0).length,d.max||r.l.length],name:'Name as many as you can',hint:'A list of answers, and each one scores',group:ANSWER,whole:true,full:true,
  icon:'<path d="M9 6h12M9 12h12M9 18h6M4 5v3M3 11h2l-2 3h2M18 16v6M15 19h6"/>',
  make:()=>({p:5,x:{l:[{},{},{},{},{}],max:5}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Everything you’ll accept. Put a slash between two names for the same thing: UK / United Kingdom.</p><div data-rows="l"></div></div><label>How many a team can give <input data-f="max" type="number" min="1" max="30" value="${esc(x.max??5)}"></label><p class="y-hint y-kwide">The question’s points are shared between them, so 5 points for 5 is one each.</p>`,{rows:{l:{l:q.x.l,cols:[{k:'t'}],min:2,max:60,word:'Answer'}}})},
  check(q){const l=roll(q),d=twice(l),e=[];if(l.length<2)e.push('It needs two answers or more');else if((+q.x.max||5)>l.length)e.push(`Teams can give ${+q.x.max||5} but there are only ${l.length} answers`);if(d)e.push(`“${d}” is there twice`);return e},
  words:q=>roll(q).map(t=>ways(t)[1]||t).join(', '),ask:q=>({max:limit(q)}),
  tell(q,l){const a=roll(q),n={};for(const e of l)for(const k of tally(a,words_(e.v),q.t))if(k>=0)n[k]=(n[k]||0)+1;return{l:a.map((t,i)=>[ways(t)[1]||t,n[i]||0]),w:Object.fromEntries(a.filter(t=>ways(t).length>1).map(t=>[ways(t)[1]||t,t]))}},
  html(d,r,ctx={}){const my=r&&ctx.mine?mine_(r,ctx.mine):null,no=my?words_(ctx.mine).filter((t,i)=>my[i]<0&&tidy(t)):[],l=r?my||ctx.small?r.l.map((x,i)=>[...x,i]).sort((a,b)=>(my?.includes(b[2])?1:0)-(my?.includes(a[2])?1:0)||b[1]-a[1]||a[2]-b[2]):r.l:[];
    return r?`${no.length?`<p class="y-say y-off_">${CROSS} Not on the list: ${esc(and(no))}</p>`:''}<ul class="y-chips y-roll ${size(r.l.map(x=>x[0]),r.l.length*.8)}">${l.map(([t,n,i])=>`<li class="${n?'y-hit':''}">${my?.includes(i)?had(true):''}${esc(t)}${n?`<b aria-label="given ${n} times">${n}</b>`:''}</li>`).join('')}</ul>${best(r)}`:ctx.both?'':`<p class="y-say">${d.max>1?`Name ${d.max}`:'Name one'}</p>`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx);let v=words_(value).slice(0,d.max),wip=[];b.innerHTML='<div class="y-line"></div><div class="y-said"></div><p class="y-ktip"></p>';
    const line=b.children[0],said=b.children[1],i=typing(line,'',()=>{},ctx,{ph:'Type one, then Add',max:60});line.insertAdjacentHTML('beforeend',btn('add','Add',{cls:'y-kgo'}));const add=line.querySelector('button');
    const draw=()=>{paint(said,v.map((t,k)=>btn(String(k),`<span>${esc(t)}</span><b aria-hidden="true">×</b>`,{cls:'y-chip',label:`Take out ${t}`})).join(''));b.children[2].textContent=v.length>=d.max?`That’s all ${d.max}. Take one out to change it.`:`${v.length} of ${d.max}`;add.disabled=i.disabled=v.length>=d.max};
    const put=()=>{const l=i.value.split(/[,;\n]/).map(tidy).filter(Boolean);if(!l.length)return i.focus();const old=[];for(const t of l){if(v.length>=d.max)break;if(v.some(x=>same(x,t)))old.push(t);else v.push(t.slice(0,60))}i.value='';wip=[];draw();set(v.length?JSON.stringify(v):'',v.length>=d.max);say(old.length?`${old[0]} is there already`:`${v[v.length-1]} added, ${v.length} of ${d.max}`);if(old.length)b.children[2].textContent=`${old[0]} is there already.`;if(!i.disabled)i.focus()};
    draw();across(b,ctx);i.oninput=()=>{wip=i.value.split(/[,;\n]/).map(tidy).filter(Boolean);const l=[...v,...wip].slice(0,d.max);set(l.length?JSON.stringify(l):'')};i.enterKeyHint='enter';i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();put()}});i.onblur=()=>{if(tidy(i.value)&&v.length<d.max)setTimeout(()=>{if(i.isConnected&&document.activeElement!==i&&tidy(i.value))put()},250)};line.onclick=e=>{if(e.target.closest('button'))put()};
    press(said,f=>{v.splice(+f,1);draw();set(v.length?JSON.stringify(v):'');if(ctx.tv)(said.querySelectorAll('button')[Math.min(+f,v.length-1)]||i).focus()});return{update(n){v=words_(n).filter(t=>!wip.includes(t)).slice(0,d.max);draw()},stop(){if(tidy(i.value))put()}};
  },
  text:(d,v)=>words_(v).filter(Boolean).join(', '),mark(q,v){const a=roll(q);return a.length?tally(a,words_(v).slice(0,limit(q)),q.t).filter(i=>i>=0).length/limit(q):null},
  sheet:q=>paper(Array.from({length:limit(q)},(_,i)=>`${i+1}${GAP()}`)),
  pretend(q,right){const a=shuffled(roll(q).map(t=>ways(t)[1]||t),Math.random()),n=limit(q);return JSON.stringify(right?a.slice(0,n):[...a.slice(0,n>>1),'Not one of them'])}
});

// ---- Fill in the blanks. Blanks are written in square brackets
const holes=q=>{const t=String(q.x?.t||'').split(/\[([^\]\n]*)\]/);return{t:t.filter((_,i)=>i%2===0),a:t.filter((_,i)=>i%2).map(tidy)}};
// Whether what was put in a blank was right, for the answer as it is shown. r.w: the other forms it may have
const filled_=(t,r,i)=>!!tidy(t)&&(matches(t,r.w?.[i]||r.a[i])||sense(t,r.w?.[i]||r.a[i]));
const firsts=l=>l.map(a=>ways(a)[1]||a),also=q=>String(q.x.more||'').split(/[,\n]/).map(tidy).filter(Boolean);
kind({id:'blanks',left:(d,v)=>{const w=words_(v);return d.t.length-1-w.filter(t=>tidy(t)).length},parts:d=>(d.t.length-1)*(d.w?1:2),did:(d,r,v)=>{const w=words_(v);return[r.a.filter((x,i)=>filled_(w[i],r,i)).length,r.a.length]},name:'Fill in the blanks',hint:'A passage with words missing',group:ANSWER,whole:true,full:true,
  icon:'<path d="M3 6h18M3 12h4M17 12h4M3 18h11"/><rect x="9" y="9.5" width="6" height="5" rx="1"/>',
  make:()=>({p:3,x:{t:'',pick:'',more:''}}),
  edit(box,q,change){
    form(box,q,change,x=>`<div class="y-kwide"><label>The passage <textarea data-f="t" rows="3" maxlength="600" placeholder="The first [Moon] landing was in [1969].">${esc(x.t||'')}</textarea></label><div class="y-r1"><button type="button" class="y-add" data-hole>Make a blank of the word chosen</button><span class="y-hint" role="status"></span></div></div>${pick('pick','Teams',[['','Type the missing words'],['1','Choose from the words']],x.pick)}${pick('part','Points for',PART,x.part)}${x.pick?text('more','Wrong words to mix in, with commas between',x.more,'Mars, 1972',200):''}`,{again:['pick'],drawn(b){
      const t=b.querySelector('textarea'),say=b.querySelector('[role=status]'),n=()=>{const k=holes(q).a.length;say.textContent=`${k||'No'} ${k===1?'blank':'blanks'}${k?'':' yet'}`};n();t.addEventListener('input',()=>setTimeout(n));
      b.querySelector('[data-hole]').onclick=()=>{let a=t.selectionStart,z=t.selectionEnd;const s=t.value;if(a===z){while(a>0&&/[\p{L}\p{N}'’-]/u.test(s[a-1]))a--;while(z<s.length&&/[\p{L}\p{N}'’-]/u.test(s[z]))z++}while(a<z&&s[a]===' ')a++;while(z>a&&s[z-1]===' ')z--;if(a===z||/[[\]]/.test(s.slice(a,z))||s.slice(0,a).lastIndexOf('[')>s.slice(0,a).lastIndexOf(']')){say.textContent='Choose a word in the passage first';return}t.value=q.x.t=`${s.slice(0,a)}[${s.slice(a,z)}]${s.slice(z)}`;n();change();t.focus();t.setSelectionRange(z+2,z+2)};
    }});
  },
  check(q){const h=holes(q),e=[];if(!h.a.length)e.push('There are no blanks yet. Put square brackets round a word');if(h.a.some(a=>!a))e.push('One blank has no word in it');if(h.a.length>10)e.push('Ten blanks is the most');const l=firsts(h.a),w=also(q);if(q.x.pick&&w.some(t=>l.some(a=>same(a,t))))e.push('A wrong word is the same as a right one');return e},
  words(q){const h=holes(q);return tidy(h.t.map((t,i)=>t+(i<h.a.length?ways(h.a[i])[1]||h.a[i]:'')).join(''))},
  ask(q){const h=holes(q);return{t:h.t,...(q.x.pick?{w:mixed([...firsts(h.a),...also(q)])}:{})}},tell:q=>({a:firsts(holes(q).a),...(holes(q).a.some(a=>ways(a).length>1)?{w:holes(q).a}:{}),...(q.x.part==='all'?{all:1}:{})}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const my=r&&ctx.mine?words_(ctx.mine):null,n=d.t.join('').length+d.t.length*10;return`<p class="y-pass ${n<90?'y-s1':n<170?'y-s2':n<300?'y-s3':'y-s4'}">${d.t.map((t,i)=>`${esc(t)}${i<d.t.length-1?`<b class="${r?'y-fill':''}" style="--i:${i}">${r?esc(r.a[i]):`<span class="y-sr">blank ${i+1}</span>`}</b>${my?had(filled_(my[i],r,i),tidy(my[i])):''}`:''}`).join('')}</p>${r?best(r):''}${d.w&&!r?`<ul class="y-chips y-s2">${d.w.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`},
  input(box,d,value,set,ctx){
    const n=d.t.length-1,keys=Array.from({length:n},(_,i)=>String(i)),write=l=>l.some(t=>tidy(t))?JSON.stringify(l.map(t=>t||'')):'';
    if(d.w)return slots(box,ctx,{keys,tray:d.w,cls:'y-passage',name:k=>`Blank ${+k+1}`,tip:k=>`Choose a word for blank ${+k+1}`,done:'All filled. Press one to change it.',read:v=>{const o={};words_(v).slice(0,n).forEach((t,i)=>{if(d.w.includes(t))o[i]=t});return o},write:v=>write(keys.map(k=>v[k])),
      draw:(v,at)=>`<div class="y-pass">${d.t.map((t,i)=>`${esc(t)}${i<n?btn('p'+i,v[i]?esc(v[i]):String(i+1),{on:String(i)===at,cls:`y-hole ${v[i]?'':'y-none'}`,label:`Blank ${i+1}: ${v[i]||'nothing yet'}`}):''}`).join('')}</div>`},value,set);
    const {b}=shell(box,ctx,'y-passage');b.innerHTML=`<div class="y-pass">${d.t.map((t,i)=>`${esc(t)}${i<n?`<input class="y-hole" type="text" maxlength="60" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Blank ${i+1}" enterkeyhint="${i<n-1?'next':'done'}">`:''}`).join('')}</div>`;
    const l=[...b.querySelectorAll('input')],put=v=>{const w=words_(v);l.forEach((e,i)=>{if(document.activeElement!==e)e.value=w[i]||''})};put(value);across(b,ctx);
    b.oninput=()=>set(write(l.map(e=>e.value)));b.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();const x=l[l.indexOf(e.target)+1];x?x.focus():e.target.blur()}};return{update:put};
  },
  text:(d,v)=>{const w=words_(v);return w.some(t=>tidy(t))?w.map(t=>tidy(t)||'–').join(', '):''},
  mark(q,v){const a=holes(q).a,w=words_(v);return a.length?share(q,a.filter((x,i)=>tidy(w[i])&&(q.x.pick?w[i]===(ways(x)[1]||x):matches(w[i],x)||sense(w[i],x))).length,a.length):null},
  sheet(q){const d=this.ask(q);return`<p>${d.t.map((t,i)=>esc(t)+(i<d.t.length-1?GAP(6):'')).join('')}</p>${d.w?paper(d.w.map(esc)):''}`},
  pretend(q,right){const l=firsts(holes(q).a);if(!right&&l.length)l[0]=q.x.pick?also(q)[0]||l[1]||'':'something';return JSON.stringify(l)}
});

// ---- Word puzzles made from the answer: anagram, missing vowels, first letters, and letters that appear one at a time
const letters=t=>String(t||'').normalize('NFC').toUpperCase().match(/[\p{L}\p{N}]\p{M}*/gu)||[];
const parts=t=>String(t||'').normalize('NFC').split(/[\s\-–—]+/).map(w=>letters(w)).filter(w=>w.length);
const base=c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const VOWEL=/^[aeiouæœøаеёиоуыэюяіїєαεηιουω]$/;
const answer=q=>ways(q.x?.a).length>1&&/\//.test(q.x.a)?ways(q.x.a)[1]:tidy(q.x?.a),bag=l=>sorted(l.map(base)).join('');
const asked=(q,change,box,ph,more='',o)=>form(box,q,change,x=>text('a','Answer',x.a,ph,80)+(typeof more==='function'?more(x):more)+'<p class="y-made y-kwide" aria-live="polite"></p>',o);
// Shows in the editor what teams will get
const preview=(box,q,f)=>{const p=box.querySelector('.y-made'),s=()=>{const t=answer(q)?f():'';if(p)p.innerHTML=t?`Teams see <b>${esc(t)}</b>`:''};s();return s};
const letterTiles=(l,cls='')=>`<span class="y-word ${cls}">${l.map(c=>`<b>${esc(c)}</b>`).join('')}</span>`;
// The letters of an answer in another order, never with a word of it left standing
function scramble(q){
  const own=letters(q.x.s),a=answer(q),l=letters(a);if(own.length&&bag(own)===bag(l)&&own.join('')!==l.join(''))return parts(q.x.s);
  const s=sorted(l),w=parts(a).map(x=>x.join('')).filter(x=>x.length>2),whole=l.join('');let best=s;
  for(let i=0;i<60;i++){const m=shuffled(s,s.join('')+i),j=m.join('');if(j===whole)continue;best=m;if(!w.some(x=>j.includes(x))&&m.filter((c,k)=>c===l[k]).length<=l.length/3)break}
  return[best];
}
// The letters as they are shown are no answer, however near the right word they come: Bare isn't Bear
kind({id:'jumble',name:'Anagram',hint:'The answer with its letters mixed up',group:ARRANGE,whole:true,full:true,
  icon:'<path d="M3 17l3-8 3 8M4 14.5h4M15 9h3a2 2 0 0 1 0 4h-3zM15 13h3.5a2 2 0 0 1 0 4H15zM10 5c2-2 5-2 7 0M17 2.5V5h-2.5"/>',
  make:()=>({p:2,x:{a:'',s:''}}),
  edit(box,q,change){let show;asked(q,()=>{show();change()},box,'Buckingham Palace',x=>text('s','Your own anagram, if you have a better one',x.s,'',80));show=preview(box,q,()=>scramble(q).map(w=>w.join('')).join(' '));show()},
  check(q){const l=letters(answer(q)),own=letters(q.x.s),e=[];if(!l.length)return['There’s no answer yet'];if(l.length<4)e.push('An anagram needs four letters or more');else if(new Set(l).size<3)e.push('Those letters can’t be mixed up enough');if(l.length>32)e.push('That’s too many letters to mix up');if(own.length&&bag(own)!==bag(l))e.push('Your anagram doesn’t use the same letters as the answer');else if(own.length&&own.join('')===l.join(''))e.push('Your anagram is the answer');return e},
  words:answer,ask:q=>({w:scramble(q),n:parts(answer(q)).map(w=>w.length)}),tell:q=>({w:parts(answer(q))}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const w=r?r.w:d.w,n=w.flat().length;return`<p class="y-letters ${n<12?'y-s1':n<20?'y-s2':'y-s3'} ${r?'y-solved':''}" aria-label="${esc(w.map(x=>x.join(r?'':' ')).join(', '))}">${w.map(l=>letterTiles(l)).join('')}</p>${r?'':`<p class="y-say">${d.n.length>1?`${d.n.length} words: ${d.n.join(', ')} letters`:`${d.n[0]||0} letters`}</p>`}`},
  input(box,d,value,set,ctx){
    const {b}=shell(box,ctx),all=d.w.flat();b.innerHTML='<div class="y-keys"></div>';const keys=b.firstChild,i=typing(b,value,()=>{draw();set(i.value)},ctx,{caps:'characters',max:60});
    b.insertAdjacentHTML('beforeend',`<p class="y-ktip">${d.n.length>1?`${d.n.length} words: ${d.n.join(', ')} letters. `:''}Press the letters or type.</p>`);
    const draw=()=>{const left=letters(i.value).map(base);paint(keys,all.map((c,k)=>{const at=left.indexOf(base(c)),used=at>=0;if(used)left.splice(at,1);return btn(String(k),esc(c),{off:used,cls:'y-key'})}).join('')+btn('back','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h12v14H9l-7-7zM12 9l6 6M18 9l-6 6"/></svg>',{cls:'y-key y-del',label:'Take out the last letter',off:!i.value}))};
    draw();press(keys,f=>{if(f==='back')i.value=[...i.value.trimEnd()].slice(0,-1).join('').trimEnd();else{const n=letters(i.value).length;let sum=0;const gap=d.n.some(x=>{sum+=x;return sum===n})&&n;i.value+=(gap&&!/\s$/.test(i.value)?' ':'')+all[+f]}draw();set(i.value)});
    return{update(v){if(document.activeElement!==i)i.value=v;draw()}};
  },
  text:(d,v)=>tidy(v),mark:(q,v)=>{const l=x=>x.map(base).join(''),w=l(letters(v));return w!==l(letters(answer(q)))&&w===l(scramble(q).flat())?0:matches(v,q.x.a,q.t)?1:bag(letters(v))===bag(letters(answer(q)))||close(v,q.x.a)?null:0},sheet(q){return`<p style="letter-spacing:.25em">${esc(this.ask(q).w.map(w=>w.join('')).join('  '))}</p><p>${GAP(16)}</p>`},
  pretend(q,right){return right?answer(q):scramble(q).flat().join('').toLowerCase()}
});
// The consonants of an answer, with new gaps between them unless its own are kept
const own=q=>parts(answer(q)).map(l=>l.filter(c=>!VOWEL.test(base(c))).join('')).filter(Boolean).join(' ');
function bony(q){
  const w=parts(answer(q)).map(l=>l.filter(c=>!VOWEL.test(base(c)))),l=w.flat(),own=w.filter(x=>x.length).map(x=>x.join('')).join(' ');if(q.x.gap==='keep'||l.length<4)return own;
  let s='';for(let i=0;i<30;i++){let k=0;s='';const cut=shuffled([2,3,3,4,4,5,2,3,4,3,2,4],l.join('')+i);for(const n of [...cut,...cut,...cut]){if(k>=l.length)break;const m=l.length-k-n===1?n+1:n;s+=(s?' ':'')+l.slice(k,k+m).join('');k+=m}if(s!==own)break}return s;
}
const puzzle=(o)=>kind({whole:true,full:true,group:ANSWER,words:answer,tell:q=>({a:answer(q)}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const t=r?r.a:d.s,n=t.length;return`<p class="y-bones ${n<14?'y-s1':n<26?'y-s2':n<44?'y-s3':'y-s4'} ${r?'y-pop':''}" ${r?'':`aria-label="${esc([...t].join(' '))}"`}>${esc(t)}</p>${r?'':`<p class="y-say">${this.how(d)}</p>`}`},
  input(box,d,value,set,ctx){const {b}=shell(box,ctx);b.innerHTML=`<p class="y-bones">${esc(d.s)}</p>`;const i=typing(b,value,set,ctx);if(this.id!=='first')b.insertAdjacentHTML('beforeend',`<p class="y-ktip">${this.how(d)}</p>`);return{update(v){if(document.activeElement!==i)i.value=v}}},
  text:(d,v)=>tidy(v),sheet(q){return`<p style="letter-spacing:.12em"><b>${esc(this.ask(q).s)}</b></p><p>${GAP(16)}</p>`},pretend:(q,right)=>right?answer(q):'No idea',...o});
puzzle({id:'vowels',name:'Missing vowels',hint:'The answer without its vowels, and with the gaps moved',
  icon:'<path d="M3 17l3.5-10L10 17M4.2 13.5h4.6M20 9.5a4 4 0 1 0 0 5M2 20L12 4"/>',
  make:()=>({p:1,x:{a:'',gap:''}}),
  edit(box,q,change){let show;asked(q,()=>{show();change()},box,'Fish and chips',x=>pick('gap','The gaps between words',[['','Move them'],['keep','Leave them where they are']],x.gap));show=preview(box,q,()=>bony(q))},
  check(q){const l=letters(answer(q)),v=l.filter(c=>VOWEL.test(base(c))).length;return!l.length?['There’s no answer yet']:!v?['There are no vowels in that to take out']:l.length-v<3?['There aren’t enough letters left without the vowels']:[]},
  ask(q){const s=bony(q);return{s,...(s===own(q)&&{own:1})}},how:d=>d.own?'The vowels are missing':'The vowels are missing, and the gaps have moved',mark:(q,v)=>matches(v,q.x.a,q.t)?1:letters(v).filter(c=>!VOWEL.test(base(c))).map(base).join('')===letters(answer(q)).filter(c=>!VOWEL.test(base(c))).map(base).join('')||close(v,q.x.a)?null:0
});
const heads=t=>tidy(t).split(/[\s–—]+/).map(w=>/^\D*\d/.test(w)?w:(/[\p{L}]\p{M}*/u.exec(w.normalize('NFC'))||[''])[0].toUpperCase()).filter(Boolean);
// An answer without the figures in it, which the question gives already: "blind mice" for 3 blind mice. Figures that are typed have to be the right ones
const figures=t=>(digits(t).match(/\d+/g)||[]),FIGURE=/^(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(thir|four|fif|six|seven|eigh|nine)teen|(twen|thir|for|fif|six|seven|eigh|nine)ty|hundred|thousand)$/,wordy=t=>plain(t).split(/[\s-]+/).filter(w=>!FIGURE.test(w)).join(' ');
function initialled(v,a){
  if(matches(v,a))return 1;const l=ways(a);if(!l.some(x=>/\d/.test(x)))return l.some(x=>sense(v,x))?1:heads(v).join('')===heads(l[0]).join('')||close(v,a)?null:0;
  const said=wordy(v),n=figures(v),fits=l.filter(x=>n.every(k=>figures(x).includes(k)));if(!said||!fits.length)return 0;const w=fits.map(wordy);
  return w.some(x=>matches(said,x)||sense(said,x))?1:w.some(x=>heads(said).join('')===heads(x).join('')||close(said,x))||fits.some(x=>heads(v).join('')===heads(x).join(''))?null:0;
}
puzzle({id:'first',name:'First letters',hint:'Only the first letter of each word: a saying, a title, 7 D in a W',
  icon:'<path d="M3 17L6 7l3 10M4 13.5h4M13 17h2M18 17h2M12 7h9"/>',
  make:()=>({p:1,x:{a:''}}),
  edit(box,q,change){let show;asked(q,()=>{show();change()},box,'7 days in a week');show=preview(box,q,()=>heads(answer(q)).join(' '))},
  check(q){const n=parts(answer(q)).length;return!n?['There’s no answer yet']:n<2?['It needs two words or more']:[]},
  ask:q=>({s:heads(answer(q)).join(' ')}),how:()=>'The first letter of each word',mark:(q,v)=>initialled(v,q.x.a)
});
// The letters showing at each stage, and how many stages there are
const cover=q=>{const l=letters(answer(q)),n=Math.max(1,Math.floor(l.length*.65));return{l,n,s:Math.max(1,Math.min(6,n))}};
kind({id:'letters',typed:v=>staged(v).t.trim(),at:(d,v)=>`at step ${staged(v,d.n).s}`,name:'Letter by letter',hint:'The answer appears a few letters at a time. Quicker answers score more',group:ANSWER,whole:true,full:true,more:'Show more letters',
  icon:'<path d="M3 18h4M10 18h4M17 18h4M10 14l2-7 2 7M10.7 11.5h2.6M3.5 7v7M3.5 7h3M3.5 10.5H6"/>',
  make:()=>({p:4,x:{a:''}}),
  edit(box,q,change){const show=()=>{const c=cover(q),p=box.querySelector('.y-made');p.textContent=c.l.length>3?`${c.s} stages. A right answer is worth ${scale(q,c.s)} points.`:''};asked(q,()=>{show();change()},box,'Hedgehog');show()},
  check(q){const n=letters(answer(q)).length;return!n?['There’s no answer yet']:n<4?['It needs four letters or more']:n>32?['That’s too long for the screen']:[]},
  words:answer,stages:q=>cover(q).s,
  ask(q,stage=1){const c=cover(q),s=Math.min(stage,c.s),on=new Set(shuffled(c.l.map((_,i)=>i),c.l.length).slice(0,Math.ceil(c.n*s/c.s)));let i=0;return{w:parts(answer(q)).map(w=>w.map(l=>on.has(i++)?l:'')),s,n:c.s}},
  tell:q=>({w:parts(answer(q))}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const w=r?r.w:d.w,n=w.flat().length;return`<p class="y-letters y-reveal ${n<12?'y-s1':n<20?'y-s2':'y-s3'} ${r?'y-solved':''}" aria-label="${esc(w.map(x=>r?x.join(''):x.map(c=>c||'blank').join(' ')).join(', '))}">${w.map((l,k)=>`<span class="y-word">${l.map((c,i)=>`<b class="${c?r&&!d.w[k]?.[i]?'y-new':'':'y-hid'}">${esc(c)}</b>`).join('')}</span>`).join('')}</p>`},
  input(box,d,value,set,ctx){const {b}=shell(box,ctx);b.innerHTML=this.html(d,undefined,{});return stagedInput(b,value,d,set,ctx,'step')},
  text:(d,v)=>stagedText(v,d.n,'step'),worth(q,v){const n=cover(q).s;return worth(staged(v,n).s,n)},mark(q,v){const s=staged(v,cover(q).s);return matches(s.t,q.x.a,q.t)?this.worth(q,v):letters(s.t).length===letters(answer(q)).length&&!tidy(s.t).includes('?')||close(s.t,q.x.a)?null:0},
  sheet(q){return`<p style="letter-spacing:.3em">${esc(this.ask(q,99).w.map(w=>w.map(c=>c||'_').join('')).join('   '))}</p>`},
  pretend(q,right){const n=cover(q).s;return right?`${1+(Math.random()*n|0)}|${answer(q)}`:`1|No idea`}
});

// ---- Clues, one after another
const clues=q=>got(q,'t').map(o=>o.t);
kind({id:'clues',typed:v=>staged(v).t.trim(),at:(d,v)=>`at clue ${staged(v,d.n).s}`,name:'One clue at a time',hint:'Two to six clues. The earlier you answer, the more it’s worth',group:ANSWER,whole:true,full:true,more:'Show next clue',
  icon:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  make:()=>({p:4,x:{l:[{},{},{},{}],a:''}}),
  edit(box,q,change){const show=()=>{const n=clues(q).length,p=box.querySelector('.y-made');p.textContent=n>1?`A right answer is worth ${scale(q,n)} points, clue by clue.`:''};
    form(box,q,()=>{show();change()},x=>`${text('a','Answer',x.a,'Isaac Newton')}<div class="y-kwide"><p class="y-hint">The hardest clue first.</p><div data-rows="l"></div></div><p class="y-made y-kwide" aria-live="polite"></p>`,{rows:{l:{l:q.x.l,cols:[{k:'t',max:140}],min:2,max:6,word:'Clue'}}});show()},
  check(q){const l=clues(q),a=tidy(q.x.a),e=[];if(!a)e.push('There’s no answer yet');if(l.length<2)e.push('It needs two clues or more');if(a&&l.some(t=>ways(a).some(w=>plain(w).length>2&&` ${plain(t)} `.includes(` ${plain(w)} `))))e.push('One clue has the answer in it');return e},
  words:answer,stages:q=>clues(q).length||1,ask(q,stage=1){const l=clues(q),s=Math.max(1,Math.min(stage,l.length||1));return{c:l.slice(0,s),s,n:l.length||1}},tell:q=>({a:answer(q),c:clues(q)}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const l=r?r.c:d.c;return`<ol class="y-clues ${size(l,Math.max(3,d.n)*1.1)}">${l.map((t,i)=>`<li class="${!r&&i===l.length-1?'y-latest':''}"><b class="y-let">${i+1}</b><span>${esc(t)}</span></li>`).join('')}${r?'':Array.from({length:d.n-l.length},(_,i)=>`<li class="y-yet"><b class="y-let">${l.length+i+1}</b><span class="y-sr">still to come</span></li>`).join('')}</ol>${r?`<p class="y-num y-pop"><b>${esc(r.a)}</b></p>`:''}`},
  input(box,d,value,set,ctx){const {b}=shell(box,ctx);b.innerHTML=`<ol class="y-clues">${d.c.map((t,i)=>`<li class="${i===d.c.length-1?'y-latest':''}"><b class="y-let">${i+1}</b><span>${esc(t)}</span></li>`).join('')}</ol>`;return stagedInput(b,value,d,set,ctx,'clue')},
  text:(d,v)=>stagedText(v,d.n,'clue'),worth(q,v){const n=clues(q).length||1;return worth(staged(v,n).s,n)},
  mark(q,v){const s=staged(v,clues(q).length||1);return!tidy(s.t)?0:matches(s.t,q.x.a,q.t)?this.worth(q,v):null},
  sheet:()=>'line',pretend(q,right){const n=clues(q).length||1;return right?`${1+(Math.random()*n|0)}|${answer(q)}`:'1|No idea'}
});

// ---- Where on the picture. x.x and x.y are the right place as shares of its width and height, x.r its width over its height, x.by how near is near enough as a share of its width
const spot=v=>{const m=/^(\d*\.?\d+),(\d*\.?\d+)$/.exec(String(v||'').trim());return m&&+m[1]<=1&&+m[2]<=1?[+m[1],+m[2]]:null},fix=n=>+Math.max(0,Math.min(1,n)).toFixed(4);
const gap=(q,[x,y])=>Math.hypot(x-q.x.x,(y-q.x.y)/(+q.x.r||1));
const PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 23C7 16 4 12.5 4 9a8 8 0 0 1 16 0c0 3.5-3 7-8 14z"/><circle cx="12" cy="9" r="3"/></svg>';
const at=(x,y)=>`left:${(x*100).toFixed(2)}%;top:${(y*100).toFixed(2)}%`;
kind({id:'pin',settles:()=>5000,near:d=>d.win==='by'?['Near enough','Too far away']:['Closest','Not the closest'],name:'Pin on a picture',hint:'Where is it? Teams put a pin on your map or picture',group:LOOK,whole:true,full:true,counts:true,
  icon:'<path d="M12 16c-3.5-4.5-5-6.5-5-9a5 5 0 0 1 10 0c0 2.5-1.5 4.5-5 9z"/><circle cx="12" cy="7" r="1.5"/><path d="M7 13l-4 1.5V21l6-2 6 2 6-2v-6.5L17 11"/>',
  make:()=>({p:2,x:{m:null,x:null,y:null,r:1,win:'close',by:.08,a:''}}),
  edit(box,q,change,tools){
    const x=q.x,draw=()=>{
      box.innerHTML=`<div class="y-ked"><div class="y-kwide">${x.m?`<p class="y-hint">${x.x===null?'Press the right place on the picture.':'Press the picture to move the right place.'}</p><div class="y-map y-edmap" tabindex="0" role="application" aria-label="The right place on the picture. Arrow keys move it"><img src="${esc(place(tools,x.m))}" alt="">${x.x===null?'':`${x.win==='by'?`<i class="y-ring" style="${at(x.x,x.y)};width:${x.by*200}%"></i>`:''}<span class="y-pin y-true" style="${at(x.x,x.y)}">${PIN}</span>`}</div>`:'<p class="y-hint">A map, a photograph, a painting, a street plan.</p>'}${file(x.m?'Use another picture':'Add the picture')}</div>${text('a','What’s there',x.a,'Machu Picchu',60)}<label>Points go to <select data-f="win">${opts([['close','The closest team'],['by','Everyone near enough']],x.win)}</select></label>${x.win==='by'?`<label>How near <input data-f="by" type="range" min="0.02" max="0.3" step="0.01" value="${x.by}"></label>`:''}</div>`;
      adder(box.querySelector('.y-file'),tools,m=>{x.m={k:'pic',id:m.id};x.x=x.y=null;draw();change()});const i=box.querySelector('.y-map img');if(i){const r=()=>{const n=+(i.naturalWidth/i.naturalHeight).toFixed(4);if(n&&n!==x.r){x.r=n;change()}};i.complete?r():i.onload=r}
    };
    draw();const put=(a,b)=>{x.x=fix(a);x.y=fix(b);draw();change()};
    box.oninput=e=>{const f=e.target.dataset.f;if(!f)return;x[f]=f==='by'?+e.target.value:e.target.value;if(f==='win'){draw();box.querySelector('[data-f=win]').focus()}const g=box.querySelector('.y-ring');if(f==='by'&&g)g.style.width=x.by*200+'%';change()};
    box.onclick=e=>{const m=e.target.closest('.y-map');if(!m)return;const r=m.getBoundingClientRect();put((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
    box.onkeydown=e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||!e.target.closest('.y-map'))return;e.preventDefault();const s=e.shiftKey?.05:.01;put((x.x??.5)+k[0]*s,(x.y??.5)+k[1]*s);box.querySelector('.y-map').focus()};
  },
  check(q){return!q.x.m?.id?['There’s no picture yet']:q.x.x===null||q.x.x===undefined?['The right place isn’t marked yet']:[]},
  words:q=>tidy(q.x.a)||(q.x.x===null||q.x.x===undefined?'':'Marked on the picture'),ask:q=>({id:q.x.m?.id||'',win:q.x.win}),
  tell(q,l){const m=this.marks(q,l);return{x:q.x.x,y:q.x.y,a:tidy(q.x.a),...(q.x.win==='by'?{by:q.x.by}:{}),l:l.map(e=>({n:e.n||'',p:spot(e.v),b:m[e.id]>0?1:0})).filter(e=>e.p&&e.n).sort((a,b)=>gap(q,a.p)-gap(q,b.p)).slice(0,30)}},
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<div class="y-where"><div class="y-map"><img src="${esc(QZ.src(ctx.code,{k:'pic',id:d.id}))}" alt="${r?'The picture with the right place and everyone’s pins':'The picture to put a pin on'}">${r?`${r.by?`<i class="y-ring" style="${at(r.x,r.y)};width:${r.by*200}%"></i>`:''}${r.l.map((e,i)=>`<span class="y-dot ${e.b?'y-best':''}" style="${at(...e.p)};--i:${i}">${i+1}</span>`).join('')}<span class="y-pin y-true" style="${at(r.x,r.y)}">${PIN}</span>`:''}</div>${r?`<div>${r.a?`<p class="y-say y-pop">${esc(r.a)}</p>`:''}<ol class="y-key">${r.l.map((e,i)=>`<li class="${e.b?'y-best':''}"><b>${i+1}</b> ${esc(e.n)}${e.b?TICK:''}</li>`).join('')}</ol></div>`:d.win==='by'?'':'<p class="y-say">Closest wins</p>'}</div>`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx),src=esc(QZ.src(ctx.code,{k:'pic',id:d.id}));let v=spot(value),busy=false,on=false,fast=0,last=0;
    b.innerHTML=`<div class="y-map"><img src="${src}" alt="The picture to put a pin on" draggable="false"><button type="button" class="y-pin" data-f="pin" hidden>${PIN}</button></div><div class="y-loupe" hidden aria-hidden="true"><img src="${src}" alt="">${PIN}</div><p class="y-ktip"></p><div class="y-foot ${ctx.tv?'':'y-quiet'}">${btn('put','Put a pin in the middle')}</div>`;
    const m=b.querySelector('.y-map'),p=m.querySelector('.y-pin'),t=b.querySelector('.y-ktip'),l=b.querySelector('.y-loupe'),put=b.querySelector('.y-foot');
    const draw=()=>{p.hidden=!v;put.hidden=!!v;p.classList.toggle('y-on',on);if(v){p.style.left=v[0]*100+'%';p.style.top=v[1]*100+'%';p.setAttribute('aria-label',`Your pin, ${Math.round(v[0]*100)}% across and ${Math.round(v[1]*100)}% down. ${ctx.tv?on?'Arrows move it, OK leaves it there':'OK to move it':'Arrow keys move it'}`)}t.textContent=!v?ctx.tv?'Put a pin in, then move it with the arrows':'':ctx.tv?on?'Arrows move the pin. OK leaves it there.':'Press OK on the pin to move it.':'Drag the pin to move it.'};
    const go=(x,y,send=true)=>{v=[fix(x),fix(y)];draw();if(send)set(v.join(','))};
    const from=e=>{const r=m.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
    // A larger view of what is under the finger
    const zoom=(e,h)=>{if(!h||e.pointerType==='mouse'){l.hidden=true;return}l.hidden=false;const r=m.getBoundingClientRect(),o=b.getBoundingClientRect(),z=2.5,s=130,i=l.firstChild,X=v[0]*r.width,Y=v[1]*r.height;l.style.left=Math.max(0,Math.min(o.width-s,r.left-o.left+X-s/2))+'px';l.style.top=r.top-o.top+(Y>s+50?Y-s-50:Y+50)+'px';i.style.width=r.width*z+'px';i.style.transform=`translate(${s/2-X*z}px,${s/2-Y*z}px)`};
    m.onclick=e=>{if(!e.target.closest('.y-pin')&&!busy)go(...from(e))};
    p.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();p.focus({preventScroll:true});try{p.setPointerCapture(e.pointerId)}catch{}const [x,y]=from(e),dx=v[0]-x,dy=v[1]-y;let moved=false;busy=true;zoom(e,true);p.onpointermove=n=>{const [a,c]=from(n);moved=true;go(a+dx,c+dy,false);zoom(n,true)};p.onpointerup=p.onpointercancel=n=>{p.onpointermove=p.onpointerup=p.onpointercancel=null;zoom(n,false);if(moved)set(v.join(','));setTimeout(()=>{busy=false})}};
    p.onclick=e=>{e.stopPropagation();if(ctx.tv){on=!on;draw();say(on?'Moving':'The pin is in')}};p.onblur=()=>{if(on){on=false;draw()}};
    p.onkeydown=e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(on&&e.key==='Escape'){e.preventDefault();e.stopPropagation();on=false;draw();return}if(!k||(ctx.tv&&!on))return;e.preventDefault();e.stopPropagation();fast=Date.now()-last<450?Math.min(5,fast+.5):1;last=Date.now();const s=e.shiftKey?.03:.01*fast;go(v[0]+k[0]*s,v[1]+k[1]*s*(m.clientWidth/m.clientHeight||1))};
    put.onclick=()=>{go(.5,.5);if(ctx.tv)on=true;draw();p.focus({preventScroll:true})};
    draw();return{update(n){if(busy||on)return;v=spot(n);draw()}};
  },
  text:(d,v)=>{const p=spot(v);return p?`${Math.round(p[0]*100)}% across, ${Math.round(p[1]*100)}% down`:''},
  seen:(d,v,ctx={})=>{const p=spot(v);return p?`<div class="y-map y-mini"><img src="${esc(QZ.src(ctx.code,{k:'pic',id:d.id}))}" alt=""><span class="y-pin" style="${at(...p)}">${PIN}</span></div>`:''},
  marks(q,l){const d=l.map(e=>{const p=spot(e.v);return p&&q.x.x!==null?gap(q,p):NaN}),best=Math.min(...d.filter(x=>!Number.isNaN(x)));return Object.fromEntries(l.map((e,i)=>[e.id,Number.isNaN(d[i])?0:q.x.win==='by'?+(d[i]<=q.x.by+1e-9):+(d[i]<=best+1e-9)]))},
  sheet:(q,ctx)=>ctx?.code&&q.x.m?.id?`<p>Put a cross on the picture.</p><img src="${esc(QZ.src(ctx.code,q.x.m))}" alt="" style="max-width:100%;max-height:300px">`:'none',
  pretend(q,right){const x=q.x;if(x.x===null)return'.5,.5';const k=right?.01:.2;return[fix(x.x+(x.x>.5?-1:1)*k*Math.random()*(right?1:2)),fix(x.y+(x.y>.5?-1:1)*(right?k*Math.random():.12+k*Math.random()))].join(',')}
});

// ---- Several quick choices between two things. The right one is written first
const forks=q=>couples(q).map(o=>{const s=sorted([o.a,o.b]);return{o:shuffled(s,s.join('|')),a:o.a}});
kind({id:'either',left:(d,v)=>{const w=words_(v);return d.l.filter((p,i)=>!p.includes(w[i])).length},did:(d,r,v)=>{const w=words_(v);return[r.l.filter((t,i)=>w[i]===t).length,r.l.length]},name:'This or that',hint:'A run of quick choices: which came first, which is bigger',group:CHOOSE,whole:true,full:true,
  icon:'<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M19 12V7h-5"/>',
  make:()=>({p:4,x:{l:[{},{},{},{}],part:''}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">Write the right one first. Teams see each two either way round. Ask it as the question: which came first?</p><div data-rows="l"></div></div>${pick('part','Points for',PART,x.part)}`,{rows:{l:{l:q.x.l,cols:[{k:'a',ph:i=>i?'Right':'The fax machine',label:'the right one'},{k:'b',ph:i=>i?'Wrong':'The telephone',label:'the wrong one'}],min:2,max:8,word:'Choice'}}})},
  check(q){const l=couples(q),e=[];if(l.length<2)e.push('It needs two choices or more');if((q.x.l||[]).some(o=>!tidy(o.a)!==!tidy(o.b)))e.push('One choice has only one side');if(l.some(o=>plain(o.a)===plain(o.b)))e.push('One choice has the same thing on both sides');return e},
  words:q=>couples(q).map(o=>o.a).join(', '),ask:q=>({l:forks(q).map(f=>f.o)}),tell:q=>({l:forks(q).map(f=>f.a),...(q.x.part==='all'?{all:1}:{})}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';return`<ol class="y-forks ${size(d.l.flat(),d.l.length*1.05)}">${d.l.map((p,i)=>`<li>${p.map(t=>`<span class="${r?r.l[i]===t?'y-kyes':'y-kno':''} ${r&&words_(ctx.mine)[i]===t?'y-chose':''}">${r&&r.l[i]===t?TICK:''}${esc(t)}${r&&words_(ctx.mine)[i]===t?'<span class="y-sr">, you chose this</span>':''}</span>`).join('<i>or</i>')}</li>`).join('')}</ol>${r?best(r):''}`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx),read=v=>{const w=words_(v);return d.l.map((p,i)=>p.includes(w[i])?w[i]:'')};let v=read(value);
    const draw=()=>paint(b,`<ol class="y-forks">${d.l.map((p,i)=>`<li role="group" aria-label="Choice ${i+1}">${p.map((t,k)=>btn(`${i}.${k}`,`<span>${esc(t)}</span>${v[i]===t?DOT:''}`,{on:v[i]===t})).join('')}</li>`).join('')}</ol><p class="y-ktip">${v.filter(Boolean).length} of ${d.l.length} chosen</p>`);
    draw();press(b,f=>{const [i,k]=f.split('.');v[i]=v[i]===d.l[i][k]?'':d.l[i][k];draw();say(b.querySelector('.y-ktip').textContent);set(v.some(Boolean)?JSON.stringify(v):'')});return{update(n){v=read(n);draw()}};
  },
  text(d,v){const w=words_(v);while(w.length&&!w[w.length-1])w.pop();return w.map(t=>t||'–').join(', ')},mark(q,v){const l=couples(q),w=words_(v);return l.length?share(q,l.filter((o,i)=>w[i]===o.a).length,l.length):null},
  sheet(q){return this.ask(q).l.map(p=>paper(p.map(t=>BOX+esc(t)))).join('')},
  pretend(q,right){const l=couples(q);return JSON.stringify(l.map((o,i)=>right||(i&&Math.random()<.5)?o.a:o.b))}
});

// ---- Higher or lower: each thing's figure is shown once the next step is asked. An answer holds each step's choice and the stage it was made at: 'h1 l2'
const ladder=q=>got(q,'t','v').map(o=>({t:o.t,v:o.v,n:number(o.v)}));
const steps=v=>String(v||'').split(' ').map(s=>/^([hl])(\d)$/.exec(s)).map(m=>m?{c:m[1],s:+m[2]}:null);
// Whether a team said rightly how the thing in place i of the chain compares with the one before it
const rose=(l,i,w)=>!!w[i-1]&&w[i-1].s<=i&&w[i-1].c===(number(l[i][1])>number(l[i-1][1])?'h':'l');
// A figure with what it's counted in: £12, 95%, 40 metres
const measured=(t,unit)=>unit&&unit.length<2&&!/[%°]/.test(unit)?unit+t:t+(unit?(/^[%°]/.test(unit)?'':' ')+unit:'');
kind({id:'higher',step:(v,s)=>!!steps(v)[s-1],did:(d,r,v)=>{const w=steps(v);return[r.l.slice(1).filter((x,i)=>rose(r.l,i+1,w)).length,r.l.length-1]},name:'Higher or lower',hint:'A chain of things. Is the next one higher or lower than the last?',group:CHOOSE,whole:true,full:true,more:'Show the figure',
  icon:'<path d="M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4"/>',
  make:()=>({p:4,x:{l:[{},{},{},{},{}],unit:''}}),
  edit(box,q,change){form(box,q,change,x=>`<div class="y-kwide"><p class="y-hint">In the order they’re asked. Each figure is shown before the next choice, and teams can’t go back.</p><div data-rows="l"></div></div>${text('unit','Counted in',x.unit,'metres, people, £',20).replace('y-kwide','')}`,{rows:{l:{l:q.x.l,cols:[{k:'t',ph:i=>i?'':'The Shard'},{k:'v',ph:i=>i?'':'310',label:'figure',max:20,small:true,num:true}],min:3,max:8,word:'Thing'}}})},
  check(q){const l=ladder(q),e=[];if(l.length<3)e.push('It needs three things with figures');if((q.x.l||[]).some(o=>!tidy(o.t)!==!tidy(o.v)))e.push('One thing has no name or no figure');if(l.some(o=>Number.isNaN(o.n)))e.push('One figure can’t be read as a number');else if(l.some((o,i)=>i&&o.n===l[i-1].n))e.push('Two in a row have the same figure');return e},
  words:q=>ladder(q).map(o=>`${o.t} ${o.v}`).join(', '),stages:q=>Math.max(1,ladder(q).length-1),
  ask(q,stage=1){const l=ladder(q),s=Math.max(1,Math.min(stage,l.length-1||1));return{l:l.slice(0,s+1).map((o,i)=>i<s?[o.t,o.v]:[o.t]),s,n:Math.max(1,l.length-1),unit:tidy(q.x.unit)}},tell:q=>({l:ladder(q).map(o=>[o.t,o.v])}),
  html(d,r,ctx={}){if(ctx.both&&!r)return'';const l=r?r.l:d.l,u=t=>measured(t,d.unit),w=r&&ctx.mine?steps(ctx.mine):null;return`<ol class="y-chain ${size(l.map(x=>x[0]),Math.max(4,l.length))}">${l.map(([t,v],i)=>{const up=i&&v!==undefined&&number(v)>number(l[i-1][1]);return`<li class="${v===undefined?'y-latest':''}">${i&&v!==undefined?`<i class="${up?'y-kup':'y-down'}"><span class="y-sr">${up?'higher':'lower'}</span></i>`:'<i></i>'}<span>${esc(t)}${w&&i?had(rose(l,i,w)):''}</span><b>${v===undefined?'?':esc(u(v))}</b></li>`}).join('')}</ol>${r?best(r):''}`},
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx),read=v=>{const l=steps(v);return Array.from({length:d.n},(_,i)=>l[i]&&l[i].s<=i+1?l[i]:null)};let v=read(value);const i=d.s-1,name=c=>c==='h'?'Higher':'Lower',cur=d.l[i+1]?.[0]||'',was=d.l[i]||['',''];
    const draw=()=>paint(b,`<p class="y-than"><b>${esc(cur)}</b><span>compared with ${esc(was[0].replace(/^(A|An|The) /,m=>m.toLowerCase()))}${was[1]?`, ${esc(measured(was[1],d.unit))}`:''}</span></p><div class="y-opts y-n2 y-big2">${['h','l'].map(c=>btn(c,`<i class="${c==='h'?'y-kup':'y-down'}"></i><b>${name(c)}</b>${v[i]?.c===c?DOT:''}`,{on:v[i]?.c===c})).join('')}</div>${i?`<ul class="y-past">${Array.from({length:i},(_,k)=>{const up=number(d.l[k+1][1])>number(d.l[k][1]),y=v[k]?.c===(up?'h':'l');return`<li class="${y?'y-ok':'y-bad'}">${y?TICK:CROSS}<span>${esc(d.l[k+1][0])}: ${v[k]?`you said ${name(v[k].c).toLowerCase()}`:'no answer'}</span></li>`}).join('')}</ul>`:''}<p class="y-ktip">${d.s} of ${d.n}</p>`);
    draw();press(b,f=>{v[i]={c:f,s:d.s};draw();say(`${cur}: ${name(f).toLowerCase()}`);set(v.map(x=>x?x.c+x.s:'-').join(' '))});return{update(n){v=read(n);draw()}};
  },
  text:(d,v)=>{const l=steps(v);return l.some(Boolean)?l.map(x=>x?x.c==='h'?'higher':'lower':'–').join(', '):''},
  mark(q,v){const l=ladder(q),w=steps(v);return l.length>1?l.slice(1).filter((o,i)=>w[i]&&w[i].s<=i+1&&w[i].c===(o.n>l[i].n?'h':'l')).length/(l.length-1):null},
  sheet(q){const l=ladder(q);return l.slice(1).map(o=>`<p>${esc(o.t)}: ${BOX}Higher &nbsp; ${BOX}Lower</p>`).join('')},
  pretend(q,right){const l=ladder(q);return l.slice(1).map((o,i)=>{const c=o.n>l[i].n?'h':'l';return(right||(i&&Math.random()<.5)?c:c==='h'?'l':'h')+(i+1)}).join(' ')}
});

// ---- Quick look: a picture is shown for a few seconds and then hidden, or changed for another
// When each picture was first seen on this screen, so that drawing it again doesn't start it again
// LEAD: how long 'Look closely' is up before the picture
const LEAD=1600,seenAt=new Map(),SEEN='quiz-looked-';
function first(id){let t=seenAt.get(id)||0;if(!t)try{t=+sessionStorage.getItem(SEEN+id)||0}catch{}if(Date.now()-t>18e5)return 0;seenAt.set(id,t);return t}
const begin=id=>{const t=first(id)||Date.now();seenAt.set(id,t);try{sessionStorage.setItem(SEEN+id,t)}catch{}return t};
function hide(e){const o=e.closest('.y-look');if(!o)return;o.classList.add('y-gone');e.remove()}
function look(e){const s=+e.dataset.secs,left=begin(e.dataset.look)+LEAD+s*1000-Date.now(),bar=e.closest('.y-look')?.querySelector('.y-fuse i');if(bar&&bar.animate)bar.animate([{transform:`scaleX(${Math.max(0,Math.min(1,left/s/1000))})`},{transform:'scaleX(0)'}],{duration:Math.max(1,Math.min(left,s*1000)),delay:Math.max(0,left-s*1000),fill:'both'});setTimeout(()=>{if(e.isConnected)hide(e)},Math.max(0,left))}
document.addEventListener?.('load',e=>{if(e.target.dataset?.look)look(e.target)},true);
kind({id:'glimpse',typed:v=>tidy(v),name:'Quick look',hint:'A picture for a few seconds, then gone: how many, what colour, what changed?',group:LOOK,full:true,
  icon:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 21L20 3"/>',
  make:()=>({x:{m:null,m2:null,secs:8,a:''}}),
  edit(box,q,change,tools){
    const x=q.x,draw=()=>{box.innerHTML=`<div class="y-ked"><div class="y-kwide y-pics2">${[['m','First picture','Shown, then hidden'],['m2','Second picture','Takes its place, for “what’s changed?”. Leave it out to show nothing']].map(([k,t,h])=>`<div data-m="${k}"><b>${t}</b><p class="y-hint">${h}</p>${x[k]?`<img src="${esc(place(tools,x[k]))}" alt="${t}"><button type="button" data-x="${k}">Take it out</button>`:file('Add a picture')}</div>`).join('')}</div>${text('a','Answer',x.a,'14, or the red umbrella has gone')}<label>Shown for <select data-f="secs">${opts([3,5,8,10,15,20,30].map(n=>[String(n),`${n} seconds`]),x.secs)}</select></label></div>`;
      box.querySelectorAll('[data-m]').forEach(e=>adder(e,tools,m=>{x[e.dataset.m]={k:'pic',id:m.id};draw();change()}))};
    draw();box.oninput=e=>{const f=e.target.dataset.f;if(f){x[f]=f==='secs'?+e.target.value:e.target.value;change()}};box.onclick=e=>{const b=e.target.closest('[data-x]');if(b){x[b.dataset.x]=null;draw();change()}};
  },
  check(q){const e=[];if(!q.x.m?.id)e.push('There’s no picture yet');if(!tidy(q.x.a))e.push('There’s no answer yet');return e},
  words:answer,ask:q=>({id:q.x.m?.id||'',secs:+q.x.secs||8,...(q.x.m2?.id?{id2:q.x.m2.id}:{})}),tell:q=>({a:answer(q)}),
  html(d,r,ctx={}){
    const img=(id,x='',alt='')=>`<img src="${esc(QZ.src(ctx.code,{k:'pic',id}))}" ${x} alt="${alt}">`;
    if(r)return`<div class="y-after ${d.id2?'y-both':''}">${img(d.id,'','The picture')}${d.id2?img(d.id2,'','The second picture'):''}</div><p class="y-num y-pop"><b>${esc(r.a)}</b></p>`;
    const key=`${ctx.code}-${ctx.open||''}-${d.id}`,at_=first(key),gone=at_?Date.now()-at_:0,wait=Math.max(0,LEAD-gone),over=at_&&gone>=LEAD+d.secs*1000;
    return`<div class="y-look ${over?'y-gone':''}">${d.id2?img(d.id2,'class="y-second"','The second picture'):'<p class="y-shut">Gone. What do you remember?</p>'}${over?'':`${wait?`<p class="y-shut y-lead" style="animation-delay:${wait}ms">Look closely</p>`:''}${img(d.id,`class="y-firstp" style="animation-delay:${wait}ms" data-look="${esc(key)}" data-secs="${d.secs}"`,`A picture, for ${d.secs} seconds`)}<div class="y-fuse" aria-hidden="true"><i></i></div>`}</div>`;
  },
  input(box,d,value,set,ctx){const {b}=shell(box,ctx);const i=typing(b,value,set,ctx);return{update(v){if(document.activeElement!==i)i.value=v}}},
  text:(d,v)=>tidy(v),mark(q,v){if(!tidy(v))return 0;if(matches(v,q.x.a))return 1;const a=ways(q.x.a).filter(x=>/^\D{0,3}[\d,.]+$/.test(digits(x))),n=number(v);return a.length&&!Number.isNaN(n)?+a.some(x=>number(x)===n):null},
  sheet:()=>'line',pretend:(q,right)=>right?answer(q):/^\d+$/.test(answer(q))?String(+answer(q)+1+(Math.random()*3|0)):'Something blue'
});

// ---- Free writing, marked by the quizmaster. x.vote: nobody is there to mark it, as the quiz runs itself, and everyone votes for the best. The most votes earn all of the points, and any vote earns half
const said_=v=>tidy(v).slice(0,400),keyed=t=>QZ.sum('free '+t);
// Each thing that was written once, with who wrote it and its votes. A team's vote for its own doesn't count
function polled(l,votes=[]){
  const m=new Map();for(const e of l){const t=said_(e.v);if(!t)continue;const o=m.get(t)||{k:keyed(t),t,ids:[],n:[]};o.ids.push(e.id);if(e.n)o.n.push(e.n);m.set(t,o)}
  const all=QZ.duel.polls([...m.values()],votes),any=all.some(o=>o.votes);return all.map(o=>({...o,m:!any||o.m?1:o.votes?.5:0})).sort((a,b)=>(b.mark||b.votes)-(a.mark||a.votes));
}
kind({id:'free',parts:()=>5,name:'In your own words',hint:'Teams write a sentence or two, and you decide what each is worth',group:ANSWER,single:false,whole:true,full:true,
  icon:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M12 20h8"/>',
  make:()=>({p:2,x:{a:'',show:''}}),phases:q=>q.x?.vote?['ask','vote']:q.x?.show?['ask','show']:['ask'],
  near:(d,r,me)=>{if(!r.v)return null;const o=r.l.find(o=>o.who?.includes(me));if(r.two){const t=QZ.duel.fate(r.l.map(o=>({...o,n:o.who})),me)?.t||'';return[t,t,t]}return['Everyone’s favourite','No votes this time',`${o?.votes||0} ${o?.votes===1?'vote':'votes'}`]},
  edit(box,q,change){form(box,q,change,x=>`<label class="y-kwide">What a good answer says <textarea data-f="a" rows="2" maxlength="300" placeholder="Shown to everyone with the answer, and beside you while you mark">${esc(x.a||'')}</textarea></label>${tick('show','Put everyone’s answers on the screen before the points',x.show)}<p class="y-hint y-kwide">In a quiz that runs itself, everyone votes for the best one.</p>`)},
  check:()=>[],words:q=>tidy(q.x.a)||'The quizmaster decides',ask:()=>({}),tell:(q,l,votes)=>{if(q.x.vote){const g=polled(l,votes),two=g[0]?.two;return{a:tidy(q.x.a),v:1,...(two&&{two}),l:g.map(o=>({t:o.t,n:o.n.join(', '),who:o.n,votes:o.votes,...(two&&{mark:o.mark}),...(o.votes&&o.m===1&&two!==2?{top:1}:{})})).slice(0,30)}}return({a:tidy(q.x.a),...(q.x.show&&{l:l.filter(e=>tidy(e.v)).map(e=>({t:tidy(e.v).slice(0,400),n:e.n||''})).slice(0,30)})})},
  gallery:(q,l,seed,teams)=>{const t=shuffled(sorted(l.map(e=>said_(e.v)).filter(Boolean)),seed);return q.x.vote?{l:[...new Set(t)].map(t=>({k:keyed(t),t})),...(QZ.duel.pair(polled(l),teams)&&{two:1})}:t.map(t=>({t}))},
  voteInput(box,v,value,set,ctx){
    const l=(v?.l||[]).filter(o=>o.t!==said_(ctx.mine));if(!l.length){box.innerHTML='<p class="y-ktip">Yours is the only one, so there’s nothing to vote for.</p>';return{update(){}}}
    if(v.two&&l.length===1)return QZ.duel.marking(box,`<span class="y-w">${esc(l[0].t)}</span>`,l[0].k,value,set);
    return chooser(box,ctx,l.map(o=>({v:o.k,h:`<span>${esc(o.t)}</span>`})),value,set,'y-kone');
  },
  marks(q,l,votes){if(!q.x.vote)return Object.fromEntries(l.map(e=>[e.id,tidy(e.v)?null:0]));const all=polled(l,votes);return Object.fromEntries(l.map(e=>[e.id,all.find(o=>o.ids.includes(e.id))?.m||0]))},
  html(d,r,ctx={}){
    const l=r?r.l||[]:ctx.phase==='show'&&Array.isArray(ctx.v)?ctx.v:ctx.phase==='vote'?ctx.v?.l||[]:[];if(ctx.voting&&!r)return'';
    return(r?.a?`<p class="y-why ${l.length?'':'y-num-s'}">${esc(r.a)}</p>`:'')+(r?.two?`<p class="y-say">${esc(QZ.duel.verdict(r.l.map(o=>({...o,n:o.who}))))}</p>`:'')+(l.length?`<ul class="y-quotes ${size(l.map(x=>x.t.slice(0,60)),l.length*2+(r?1:0))}">${l.map(x=>`<li class="${x.top?'y-kyes':''}">${esc(x.t)}${x.n?`<small class="y-who">${esc(x.n)}${x.mark?`, ${QZ.duel.outOf(x.mark)}`:r?.v&&!r.two&&x.votes?`, ${x.votes} ${x.votes===1?'vote':'votes'}`:''}</small>`:''}</li>`).join('')}</ul>`:'');
  },
  input(box,d,value,set,ctx){
    const {b}=shell(box,ctx);b.innerHTML=ctx.tv?'':`<textarea class="y-type y-free" rows="3" maxlength="400" aria-label="${esc(ctx.label||'Your answer')}" placeholder="Write your answer"></textarea><p class="y-ktip"></p>`;const i=ctx.tv?typing(b,'',set,ctx,{max:400}):b.querySelector('textarea'),c=b.querySelector('.y-ktip'),n=()=>{if(c)c.textContent=i.value.length>300?`${400-i.value.length} letters left`:''};
    i.value=value;n();i.oninput=()=>{n();set(i.value)};return{update(v){if(document.activeElement!==i)i.value=v;n()}};
  },
  text:(d,v)=>tidy(v),mark:(q,v)=>tidy(v)?null:0,sheet:()=>'box',pretend:(q,right)=>right&&tidy(q.x.a)?tidy(q.x.a):'Because it always has been'
});

// ---- A trail: each right answer opens the next clue on that team's own screen
// What comes next is locked with the answer before it, so a page can open it only once the answer has been typed, and nothing in it can be read before
const lockOf=t=>{let a=0x9e3779b9,b=0x243f6a88,c=0xb7e15162,d=0xdeadbeef;for(let k=0;k<40;k++)for(let i=0;i<=t.length;i++){const x=i<t.length?t.charCodeAt(i):k;a=Math.imul(a^x,597399067)+b|0;b=Math.imul(b^x^a>>>9,2869860233)+c|0;c=Math.imul(c^x^b>>>13,951274213)+d|0;d=Math.imul(d^x^c>>>7,2716044179)+a|0}return()=>{const n=a+b+d|0;d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=(c<<21|c>>>11)+n|0;return(n>>>8)&0xffff}};
const shut=(t,key)=>{const n=lockOf(key);return[...Array(('ok'+t).length)].map((_,i)=>(('ok'+t).charCodeAt(i)^n()).toString(16).padStart(4,'0').replace(/./g,c=>'abcdefghijklmnop'[parseInt(c,16)])).join('')};
const unlock=(h,key)=>{const n=lockOf(key);let t='';for(let i=0;i<h.length;i+=4){t+=String.fromCharCode([...h.slice(i,i+4)].reduce((n,c)=>n*16+c.charCodeAt(0)-97,0)^n());if(t.length===2&&t!=='ok')return null}return t.slice(2)};
const keyOf=t=>plain(t).replace(/ /g,''),steps_=q=>got(q,'t','a');
// The clues a team has opened with what it has typed so far, one answer for each. next: the clue it is at, or undefined at the end
function opened(d,l){
  const clues=[d.t];for(let i=0;i<d.s.length;i++){
    const k=keyOf(l[i]||'');if(!k)break;let at=null;for(const w of d.s[i][0]){const key=unlock(w,`${i}/${k}`);if(key!==null){at=unlock(d.s[i][1],key);break}}
    if(at===null)break;clues.push(at);
  }
  return clues;
}
kind({id:'trail',left:(d,v)=>d.n-words_(v).length,parts:d=>d.n*12,did:(d,r,v)=>[words_(v).length,r.l.length],what:'clues',name:'Trail',hint:'Each right answer opens the next clue',group:ANSWER,whole:true,full:true,auto:true,
  icon:'<path d="M4 18q4-8 8-4t8-8"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="6" r="2"/>',ideas:['Follow the trail','Find where it’s hidden'],
  make:()=>({p:5,x:{l:[{},{},{}]}}),
  edit(box,q,change){form(box,q,change,()=>`<div class="y-kwide"><p class="y-hint">Players see the first clue. Each right answer opens the next one on their own screen, so an answer can be something they have to go and look at.</p><div data-rows="l" class="y-tred"></div></div>`,{rows:{l:{l:q.x.l,cols:[{k:'t',ph:i=>i?'':'What’s under the kettle? The first word on the note',label:'clue',max:200},{k:'a',ph:i=>i?'':'Garden',label:'answer',max:60}],min:2,max:12,word:'Clue'}}})},
  check(q){const l=steps_(q),e=[];if((q.x.l||[]).some(r=>!tidy(r.t)!==!tidy(r.a)))e.push('A clue has no answer, or an answer has no clue');if(l.length<2)e.push('A trail needs two clues or more');if(l.some(r=>!ways(r.a).some(keyOf)))e.push('An answer needs letters or numbers in it');return e},
  words:q=>steps_(q).map(r=>ways(r.a)[1]||r.a).join(', '),
  ask(q){
    const l=steps_(q);return{t:l[0]?.t||'',n:l.length,s:l.map((r,i)=>{const k=lockOf(l.map(x=>x.t+x.a).join('/')+i),key=[k(),k(),k()].join('.');return[[...new Set(ways(r.a).map(keyOf).filter(Boolean))].map(k=>shut(key,`${i}/${k}`)),shut(l[i+1]?.t||'',key)]})};
  },
  far(q,v){const l=steps_(q),a=words_(v);let n=0;while(n<l.length&&ways(l[n].a).some(w=>keyOf(w)===keyOf(a[n])&&keyOf(w)))n++;return n},
  tell(q,l){return{l:steps_(q).map(r=>[r.t,ways(r.a)[1]||r.a]),w:l.map(e=>[e.n||'',this.far(q,e.v)]).filter(e=>e[0]).sort((a,b)=>b[1]-a[1]).slice(0,30)}},
  html(d,r,ctx={}){
    if(!r)return ctx.both?'':`<p class="y-pass y-s2">${esc(d.t)}</p><p class="y-say">The first of ${d.n} clues</p>`;const done=r.w.filter(e=>e[1]>=r.l.length).map(e=>e[0]);
    const my=ctx.mine?words_(ctx.mine).length:-1;return`<ol class="y-tr ${size(r.l.map(x=>x.join('')),r.l.length*1.6)}">${r.l.map(([t,a],i)=>`<li><span>${esc(t)}</span> <b>${esc(a)}${my<0?'':had(i<my)}</b></li>`).join('')}</ol>${r.w.length?`<p class="y-say">${done.length?`${esc(QZ.typed.some(done))} got to the end`:`Furthest: ${esc(r.w[0][0])}, ${r.w[0][1]} of ${r.l.length}`}</p>`:''}`;
  },
  input(box,d,value,set,ctx){
    const {b,say}=shell(box,ctx);let l=words_(value),n=0;
    const draw=(t='',focus)=>{
      const c=opened(d,l);l=l.slice(0,c.length-1);n=c.length-1;const end=n>=d.n;
      b.innerHTML=`<ol class="y-tr y-mine">${c.slice(0,n).map((x,i)=>`<li><span>${esc(x)}</span> <b>${esc(l[i])}</b></li>`).join('')}${end?'':`<li class="y-now"><span>${esc(c[n])}</span></li>`}</ol>${end?'<p class="y-ktip"><b>You’ve reached the end of the trail.</b></p>':`<div class="y-line"></div><p class="y-ktip">${esc(t||`Clue ${n+1} of ${d.n}`)}</p>`}`;
      if(end){say('You’ve reached the end of the trail');return}
      const line=b.querySelector('.y-line'),i=typing(line,'',()=>{},ctx,{ph:'Type the answer',max:60});line.insertAdjacentHTML('beforeend',btn('try','Try it',{cls:'y-kgo'}));
      const go=()=>{const v=tidy(i.value);if(!v)return i.focus();const was=n,m=[...l,v];if(opened(d,m).length-1>was){l=m;set(JSON.stringify(l));QZ.fx?.('right');draw('',true);say(n<d.n?`Right. Clue ${n+1}: ${opened(d,l)[n]}`:'You’ve reached the end of the trail')}else{QZ.fx?.('wrong');b.querySelector('.y-ktip').textContent='Not that. Check the spelling, or think again.';say('Not that');i.select()}};
      i.oninput=()=>{const v=tidy(i.value),m=v&&opened(d,[...l,v]).length-1>n?[...l,v]:l;set(m.length?JSON.stringify(m):'')};i.enterKeyHint='go';i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}});line.onclick=e=>{if(e.target.closest('button'))go()};across(b,ctx);if(focus)i.focus({preventScroll:true});
    };
    draw();return{update(v){const m=words_(v);if(JSON.stringify(m)!==JSON.stringify(l)&&m.length>=l.length){l=m;draw()}}};
  },
  text:(d,v)=>{const l=words_(v);return l.length?`${l.length} of ${d.n}: ${l.join(', ')}`:''},mark(q,v){const n=steps_(q).length;return n?this.far(q,v)/n:null},
  sheet:q=>paper(steps_(q).map((_,i)=>`${i+1}${GAP()}`)),
  pretend(q,right){const l=steps_(q).map(r=>ways(r.a)[1]||r.a);return JSON.stringify(right?l:l.slice(0,l.length>>1||1))}
});
}
