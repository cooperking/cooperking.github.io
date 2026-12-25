// Kinds of question. Each kind is one object that knows how a question of that kind is written, asked, answered, shown and marked.
// The pages never look inside a kind: they use the functions at the end of this file. README.md lists what an object can hold.
{
const {esc}=QZ,KINDS=new Map(),GROUPS=['Answer','Choose','Arrange','Look and listen','Everyone together','Up on your feet'];
const kind=o=>{KINDS.set(o.id,{group:'Answer',phases:['ask'],single:true,...o})};
// The kind of a question: its own `y`, or typed or multiple choice for one without
const kindOf=q=>KINDS.get(q?.y)||KINDS.get(q?.o?.length?'choice':'text');
const copy=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
const old=q=>!q?.y;

// ---- Matching typed answers
// Letters that are the same letter with a mark, digits of every script, and marks that may be left out
const LIKE={ø:'o',ł:'l',ß:'ss',æ:'ae',œ:'oe',đ:'d',ð:'d',þ:'th',ı:'i',ŋ:'n',ς:'σ'};
const digits=t=>String(t??'').normalize('NFKC').replace(/[−‒–—](?=\d)/g,'-').replace(/[^\x00-\x7f]/g,c=>{if(!/\p{Nd}/u.test(c))return c;let n=0;while(n<9&&/\p{Nd}/u.test(String.fromCharCode(c.charCodeAt(0)-n-1)))n++;return n});
function plain(t){
  const s=digits(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670]/g,'').replace(/[øłßæœđðþıŋς]/g,c=>LIKE[c]).replace(/&/g,' and ').replace(/(^|\s)-(?=\d)/g,'$1 minus ').replace(/[^\p{L}\p{M}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
  return(s.replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim()||s).normalize('NFC');
}
const NUMS='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),TENS='twenty thirty forty fifty sixty seventy eighty ninety'.split(' '),BIG={hundred:100,thousand:1e3,million:1e6,billion:1e9,trillion:1e12};
const word=w=>NUMS.includes(w)?NUMS.indexOf(w):TENS.includes(w)?TENS.indexOf(w)*10+20:NaN;
// The same words without spaces, "and", or a difference between 7 and seven
const bare=t=>plain(digits(t).replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/(\d)[.,](?=\d)/g,'$1point')).split(' ').filter(w=>w!=='and').reduce((l,w)=>{const v=word(w),b=l[l.length-1];if(v>0&&v<10&&b>=20&&b<100&&b%10===0&&typeof b==='number')l[l.length-1]+=v;else l.push(Number.isNaN(v)?w:v);return l},[]).join('');
const roman=t=>t.split(' ').filter(w=>/^[ivxlc]+$/.test(w)).join(' ');
// Doubled letters count as one, and two letters the wrong way round as one slip
const single=t=>t.replace(/(.)\1+/gu,'$1');
function near(a,b){
  if(a===b)return true;const lim=b.length>9?2:b.length>4?1:0;if(!lim||Math.abs(a.length-b.length)>lim||/\d/.test(b)||roman(a)!==roman(b))return false;
  if(single(a)===single(b))return true;
  let o=null,p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],o[j-2]+1)}o=p;p=c}
  return p[b.length]<=lim;
}
// Everything an answer accepts: the whole of it, each part between slashes or "or", and each without what is in brackets
const ways=a=>[...new Set([a,...String(a||'').split(/\s*\/\s*|\s+or\s+/i)].flatMap(x=>[x,String(x||'').replace(/\s*\([^)]*\)/g,'')]).map(x=>String(x||'').trim()).filter(Boolean))];
// Whether something typed matches an answer, which may give several with a slash or "or"
const same=(s,x)=>{const n=plain(s),m=plain(x);return n&&m?n===m||bare(s)===bare(x):String(s).trim().toLowerCase()===x.toLowerCase()};
const matches=(s,a)=>!!String(s||'').trim()&&ways(a).some(x=>same(s,x)||(!!plain(s)&&!!plain(x)&&near(plain(s),plain(x))));
// A number out of something typed: '1,250 km' is 1250, '2.5 million' is 2500000, 'twelve' is 12
function number(t){
  const s=digits(t).toLowerCase(),m=/-?(?:\d{1,3}(?:[,\s'’]\d{3})+(?!\d)|\d{1,3}(?:\.\d{3}){2,}(?!\d)|\d+)(?:[.,]\d+)?|-?\.\d+/.exec(s);
  if(m){
    let x=m[0].replace(/[\s'’]/g,'');x=/^-?\d{1,3}(\.\d{3}){2,}/.test(x)?x.replace(/\./g,''):x.replace(/,(?=\d{3}(?!\d))/g,'');
    const k=/^\s*(thousand|million|billion|trillion|k|bn)(?![a-z])/.exec(s.slice(m.index+m[0].length))?.[1];
    return +x.replace(',','.')*(k?BIG[k]||(k==='k'?1e3:1e9):1);
  }
  let all=0,n=0,any=false;
  for(const w of s.replace(/[^a-z ]/g,' ').split(/\s+/)){const v=word(w);if(!Number.isNaN(v)){n+=v;any=true}else if(BIG[w]&&(any||w!=='hundred')){if(w==='hundred')n*=100;else{all+=(n||1)*BIG[w];n=0}any=true}else if(any&&w&&w!=='and')break}
  return any?(all+n)*(/^\s*minus\b/.test(s)?-1:1):NaN;
}
// The same shuffle on every screen for the same words
function shuffled(l,seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);l=[...l];for(let i=l.length-1;i>0;i--){h=Math.imul(h^h>>>15,2246822519)>>>0;const j=h%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l}

// ---- The kinds every quiz has had from the start. Their screens are drawn by screens.js
kind({id:'text',name:'Type the answer',hint:'Teams type a word or a name',group:'Answer',single:false,
  words:q=>q.a||'',text:(d,v)=>v,mark:(q,v)=>!v.trim()?0:matches(v,q.a)?1:null});
kind({id:'choice',name:'Multiple choice',hint:'One right answer out of two to six',group:'Choose',single:false,
  words:q=>q.a||'',text:(d,v)=>v,mark:(q,v)=>plain(v)===plain(q.a)?1:0});

// ---- A number: a figure, a year, money, a time or a point on a slider. Exact, within a margin, or the closest team wins
// x.as: '' a number, 'slide', 'year', 'money', 'clock' a time of day in minutes, 'long' a length of time in x.unit 'm' (minutes and seconds) or 'h' (hours and minutes)
// Names in a sentence, the first few of them when there are many
const some=(l,n=4)=>l.length>n+1?`${l.slice(0,n).join(', ')} and ${l.length-n} more`:l.length<2?l.join(''):`${l.slice(0,-1).join(', ')} and ${l[l.length-1]}`;
// On a television, left and right go from one box to the next once the end of what is typed is reached
function across(box,ctx){
  if(!ctx.tv)return;
  box.addEventListener('keydown',e=>{
    const s={ArrowLeft:-1,ArrowRight:1}[e.key],i=e.target;if(!s||i.tagName!=='INPUT'||i.type==='range')return;let at=0;try{at=i.selectionStart??0}catch{}if(at!==(s<0?0:i.value.length))return;
    const l=[...box.querySelectorAll('input,button')].filter(b=>!b.disabled&&b.offsetParent),n=l[l.indexOf(i)+s];if(n){e.preventDefault();e.stopPropagation();n.focus()}
  });
}
const two=n=>String(n).padStart(2,'0');
function reading(as,unit,t){
  const s=digits(t).trim().toLowerCase();if(!s)return NaN;
  if(as==='year'){const n=number(s.replace(/[,\s](?=\d)/g,''));return/\bb\.?\s?c/.test(s)?-Math.abs(n):n}
  if(as==='money')return number(s.replace(/(\d)\s*m\b/,'$1 million'));
  if(as==='clock'){
    if(/^(12 )?(noon|midday)$/.test(s))return 720;if(/^(12 )?midnight$/.test(s))return 0;
    const m=/^(\d{1,2})(?:[:.\s]?(\d{2}))?\s*([ap])?\.?\s*m?\.?$/.exec(s.replace(/o.?clock/,'').trim());if(!m)return NaN;
    let h=+m[1];const k=+(m[2]||0);if(h>24||k>59)return NaN;if(m[3])h=h%12+(m[3]==='p'?12:0);return h%24*60+k;
  }
  if(as==='long'){
    const c=/^(?:(\d+):)?(\d+):(\d{1,2})$/.exec(s),g=k=>+(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:${k})`).exec(s)?.[1]||0);
    if(c)return(+c[1]||0)*3600+c[2]*60+ +c[3];
    const h=g('h'),m=g('m(?!s)'),z=g('s');return h||m||z?unit==='h'?h*60+m:h*3600+m*60+z:number(s)*60;
  }
  return number(s);
}
function figure(as,unit,n){
  if(Number.isNaN(n)||n===null||n===undefined)return'';const abs=Math.abs(n);
  const f=abs.toLocaleString('en-GB',{useGrouping:abs>=(as==='money'?1000:10000),maximumFractionDigits:6});
  if(as==='year')return n<0?`${abs} BC`:String(n);
  if(as==='clock')return`${(Math.floor(n/60)+11)%12+1}:${two(n%60)}${n<720?'am':'pm'}`;
  if(as==='long'){const h=unit==='h',a=Math.floor(n/60),b=Math.round(n%60);return[a?`${a} ${h?a===1?'hour':'hours':'min'}`:'',b||!a?`${b} ${h?'min':'sec'}`:''].filter(Boolean).join(' ')}
  if(as==='money')return`${n<0?'−':''}${unit.length<3?unit:''}${abs%1?abs.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):f}${unit.length<3?'':' '+unit}`;
  return`${n<0?'−':''}${f}${unit?(/^[%°]/.test(unit)?'':' ')+unit:''}`;
}
const read=(q,t)=>reading(q.x.as,q.x.unit,t),target=q=>read(q,q.x.n),show=(d,n)=>figure(d.as,d.unit,n);
// How far apart two of them are. Times of day go round the clock
const apart=(as,a,b)=>{const d=Math.abs(a-b);return as==='clock'?Math.min(d,1440-d):d};
// How far one press moves a slider, from its two ends alone
const notch=(lo,hi)=>{const r=hi-lo;if(r>=20&&r<=400&&Number.isInteger(lo)&&Number.isInteger(hi))return 1;const u=r/200,p=10**Math.floor(Math.log10(u)),k=[1,2,5,10].find(k=>k*p>=u*.999);return Math.max(+(k*p).toPrecision(3),r>=20&&Number.isInteger(r)?1:0)};
const RULE=d=>d.win==='close'?'Closest wins':d.win==='under'?'Closest wins, but going over is out':d.win==='by'&&d.by?`Within ${d.by} is near enough`:d.win==='by'?'Near enough counts':'It has to be exact';
// Who came closest, where the closest team wins
function nearest(d,r){
  const l=r.l||[],w=l.filter(e=>e.b).map(e=>e.n);if(!l.length||!['close','under'].includes(d.win))return'';
  return`<p class="y-say">${w.length?`Closest: ${esc(some(w))}`:'Everyone went over'}</p>`;
}
// A line with everyone's answers on it. a: the answer {n,t}, l: [{n name, v number, t in words, b best}]
function axis(a,l,lo,hi,ctx={}){
  const small=ctx.small||l.length>6,off=l.map(e=>Math.abs(e.v-a.n)).sort((x,y)=>x-y),mid=off[off.length>>1]||0,fixed=hi>lo;
  if(!fixed){const far=Math.max(...off.filter(x=>x<=mid*6),Math.abs(a.n)*.02,1e-6),in_=l.filter(e=>Math.abs(e.v-a.n)<=far).map(e=>e.v);lo=Math.min(a.n,...in_);hi=Math.max(a.n,...in_);const pad=(hi-lo||far)*.08;lo-=pad;hi+=pad}
  const at=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),near_=[...l].sort((x,y)=>Math.abs(x.v-a.n)-Math.abs(y.v-a.n)||(x.n<y.n?-1:1)),rows=[];
  const pins=near_.map((e,i)=>{
    const p=at(e.v),out=e.v<lo?'‹ ':'',on=e.v>hi?' ›':'',w=small?ctx.small?10:5:(String(e.n).length+String(e.t).length)*1.8+4,from=p-p*w/100,to=from+w;let r=0;while(rows[r]?.some(([x,y])=>from<y&&to>x))r++;(rows[r]=rows[r]||[]).push([from,to]);
    return`<span class="y-ax-p ${e.b?'y-best':''}" style="left:${p.toFixed(2)}%;--r:${r};--p:${p.toFixed(1)}%"><i></i><span>${small?i+1:`<b>${out}${esc(e.n)}${on}</b> ${esc(e.t)}`}</span></span>`;
  });
  return`<div class="y-ax ${small?'y-ax-s':''}" style="--rows:${rows.length}" aria-hidden="true"><div class="y-ax-l"><em style="left:${at(a.n).toFixed(2)}%;--p:${at(a.n).toFixed(1)}%"><b>${esc(a.t)}</b></em>${pins.join('')}</div></div><ol class="${small?'y-ax-k':'y-sr'}">${near_.map(e=>`<li class="${e.b?'y-best':''}"><b>${esc(e.n)}</b> ${esc(e.t)}${e.b?' <span class="y-sr">scores</span>':''}</li>`).join('')}</ol>`;
}
kind({id:'number',name:'Guess the number',hint:'A figure, a year, a time or a price. Closest wins, or it has to be exact',group:'Answer',single:false,whole:true,full:true,counts:true,
  icon:'<path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  make:()=>({x:{n:'',win:'close',by:0,unit:'',lo:'',hi:''}}),
  edit(box,q,change){
    const x=q.x,opts=(l,v)=>l.map(([k,t])=>`<option value="${k}" ${(v||'')===k?'selected':''}>${t}</option>`).join('');
    const draw=()=>{
      const as=x.as||'',by=as==='clock'?'minutes':as==='long'?x.unit==='h'?'minutes':'seconds':as==='year'?'years':'';
      box.innerHTML=`<div class="y-ked"><label>The answer is <select data-f="as">${opts([['','A number'],['slide','A number on a slider'],['year','A year'],['money','Money'],['clock','A time of day'],['long','A length of time']],as)}</select></label>
<label>Answer <input data-f="n" ${as===''||as==='slide'||as==='money'?'inputmode="decimal"':''} placeholder="${({year:'1969, or 44 BC',clock:'7:45pm',long:x.unit==='h'?'2 h 14 min':'3 min 45 sec',money:'1,250'})[as]||''}" value="${esc(x.n)}"></label>
${as==='long'?`<label>Counted in <select data-f="unit">${opts([['m','Minutes and seconds'],['h','Hours and minutes']],x.unit)}</select></label>`:as==='money'?`<label>Currency <input data-f="unit" maxlength="12" value="${esc(x.unit)}"></label>`:as==='year'||as==='clock'?'':`<label>Counted in <input data-f="unit" maxlength="20" placeholder="miles, sheep, %" value="${esc(x.unit)}"></label>`}
${as==='slide'?`<label>Slider goes from <input data-f="lo" inputmode="decimal" value="${esc(x.lo)}"></label><label>Up to <input data-f="hi" inputmode="decimal" value="${esc(x.hi)}"></label>`:''}
<label>Points go to <select data-f="win">${opts([['close','The closest team'],['under','The closest without going over'],['by','Everyone near enough'],['exact','Exact answers only']],x.win)}</select></label>${x.win==='by'?`<label>Near enough is within <input data-f="by" inputmode="decimal" value="${esc(x.by||'')}">${by?` <span>${by}</span>`:''}</label>`:''}</div>`;
    };
    draw();
    box.oninput=e=>{const f=e.target.dataset.f;if(!f)return;const was=x.as||'';x[f]=e.target.value;if(f==='as'&&x.as!==was){if(x.as==='')delete x.as;x.unit=x.as==='money'?'£':x.as==='long'?'m':['money','long'].includes(was)?'':x.unit||''}if(['as','win','unit'].includes(f)&&e.target.tagName==='SELECT'){draw();box.querySelector(`[data-f=${f}]`)?.focus()}change()};
  },
  check(q){
    const x=q.x,n=target(q),lo=number(x.lo),hi=number(x.hi),l=[];
    if(!String(x.n??'').trim())return['There’s no number for the answer yet'];if(Number.isNaN(n))return[`“${String(x.n).trim()}” can’t be read as ${({year:'a year',clock:'a time',long:'a length of time'})[x.as]||'a number'}`];
    if(x.as==='slide'){if(Number.isNaN(lo)||Number.isNaN(hi))l.push('The slider needs both its ends');else if(hi<=lo)l.push('The slider’s second end has to be the higher one');else if(n<lo||n>hi)l.push('The answer isn’t between the ends of the slider');else if(x.win==='exact'&&Math.abs((n-lo)/notch(lo,hi)-Math.round((n-lo)/notch(lo,hi)))>1e-6)l.push('The slider can’t stop exactly on the answer')}
    if(x.win==='by'&&!(Math.abs(number(x.by))>0))l.push('Say how near is near enough');return l;
  },
  ask(q){const x=q.x,d={unit:x.unit||'',win:x.win};if(x.as)d.as=x.as;if(x.as==='slide'){d.lo=number(x.lo);d.hi=number(x.hi);if(!(d.hi>d.lo)){d.lo=0;d.hi=100}}if(x.win==='by')d.by=`${x.by}${x.as==='clock'||(x.as==='long'&&x.unit==='h')?' minutes':x.as==='long'?' seconds':x.as==='year'?' years':''}`;return d},
  tell(q,l){const m=this.marks(q,l),n=target(q);return{n,t:figure(q.x.as,q.x.unit||'',n),l:l.map(e=>({n:e.n||'',v:read(q,e.v),t:figure(q.x.as,q.x.unit||'',read(q,e.v)),b:m[e.id]>0?1:0})).filter(e=>e.n&&!Number.isNaN(e.v)).slice(0,30)}},
  html(d,r,ctx={}){
    if(r)return`<p class="y-num y-pop"><b>${esc(r.t??Number(r.n).toLocaleString('en-GB'))}</b></p>${nearest(d,r)}${r.l?.length?axis({n:r.n,t:r.t},r.l,d.lo,d.hi,ctx):''}`;
    if(ctx.both)return'';
    return`${d.as==='slide'?`<div class="y-ends"><b>${esc(show(d,d.lo))}</b><i></i><b>${esc(show(d,d.hi))}</b></div>`:''}${d.win==='exact'?'':`<p class="y-say">${esc(RULE(d))}</p>`}`;
  },
  input(box,d,value,set,ctx){
    const as=d.as||'',L=esc(ctx.label),tv=ctx.tv?'y-tv':'',rule=d.win==='exact'?'':`<p class="y-ktip">${esc(RULE(d))}</p>`;
    if(as==='slide'){
      const st=notch(d.lo,d.hi),far=(d.hi-d.lo)/st>40?st*10:0,snap=v=>+Math.max(d.lo,Math.min(d.hi,d.lo+Math.round((v-d.lo)/st)*st)).toPrecision(12);
      let v=reading('slide',d.unit,value);const b=(k,t,n)=>`<button type="button" class="y-b y-step" data-s="${k}" aria-label="${n}">${t}</button>`;
      box.innerHTML=`<div class="y-in ${tv}"><output class="y-kout"></output><div class="y-slide"><input type="range" min="${d.lo}" max="${d.hi}" step="${st}" aria-label="${L}"><span>${esc(show(d,d.lo))}</span><span>${esc(show(d,d.hi))}</span></div><div class="y-steps">${far?b(-far,'−'+far.toLocaleString('en-GB'),`Down ${far}`):''}${b(-st,'−'+st.toLocaleString('en-GB'),`Down ${st}`)}${b(st,'+'+st.toLocaleString('en-GB'),`Up ${st}`)}${far?b(far,'+'+far.toLocaleString('en-GB'),`Up ${far}`):''}</div>${rule}</div>`;
      const i=box.querySelector('input'),o=box.querySelector('output'),paint=()=>{const on=!Number.isNaN(v);i.value=on?v:(d.lo+d.hi)/2;o.textContent=on?show(d,v):'Slide to your answer';o.classList.toggle('y-off',!on);i.classList.toggle('y-off',!on);i.style.setProperty('--at',`${(i.value-d.lo)/(d.hi-d.lo)*100}%`);i.setAttribute('aria-valuetext',on?show(d,v):'Not set')},go=n=>{v=snap(n);paint();set(String(v))};
      paint();i.oninput=()=>go(+i.value);i.onpointerup=()=>{if(Number.isNaN(v))go(+i.value)};
      box.querySelector('.y-steps').onclick=e=>{const s=e.target.closest('[data-s]');if(s)go((Number.isNaN(v)?snap((d.lo+d.hi)/2):v)+ +s.dataset.s)};
      return{update(t){if(document.activeElement!==i||String(v)!==t){v=reading('slide',d.unit,t);paint()}}};
    }
    if(as==='long'){
      const u=d.unit==='h'?['hours','minutes']:['minutes','seconds'],put=t=>{const n=reading('long',d.unit,t);[...box.querySelectorAll('input')].forEach((i,k)=>{if(document.activeElement!==i)i.value=Number.isNaN(n)?'':k?Math.round(n%60):Math.floor(n/60)})};
      box.innerHTML=`<div class="y-in ${tv}" role="group" aria-label="${L}"><div class="y-n">${u.map(n=>`<label><input inputmode="numeric" autocomplete="off" maxlength="4" class="y-brief"><span>${n}</span></label>`).join('')}</div>${rule}</div>`;put(value);across(box.firstChild,ctx);
      box.oninput=()=>{const [a,b]=[...box.querySelectorAll('input')].map(i=>i.value.replace(/\D/g,''));set(a||b?d.unit==='h'?`${a||0} h ${b||0} min`:`${a||0} min ${b||0} sec`:'')};return{update:put};
    }
    const clock=as==='clock'&&!ctx.tv,bc=as==='year',pre=as==='money'&&d.unit.length<3?d.unit:'',post=as==='money'&&!pre?d.unit:['','slide'].includes(as)?d.unit:'';
    box.innerHTML=`<div class="y-in ${tv}"><div class="y-n">${pre?`<span>${esc(pre)}</span>`:''}<input ${clock?'type="time"':`inputmode="${as==='year'?'numeric':as==='clock'?'text':'decimal'}" maxlength="24" ${as==='clock'?'placeholder="7:45pm"':''}`} autocomplete="off" enterkeyhint="done" aria-label="${L}${post?', in '+esc(post):''}">${post?`<span>${esc(post)}</span>`:''}${bc?'<button type="button" class="y-b y-bc" aria-pressed="false">BC</button>':''}</div>${rule}</div>`;
    across(box.firstChild,ctx);const i=box.querySelector('input'),t=box.querySelector('.y-bc'),send=()=>set(i.value.trim()?i.value.trim()+(t?.getAttribute('aria-pressed')==='true'?' BC':''):'');
    const put=v=>{if(t){t.setAttribute('aria-pressed',/bc/i.test(v));v=v.replace(/\s*bc/i,'')}if(pre)v=v.replace(pre,'').trim();if(clock){const n=reading('clock','',v);v=Number.isNaN(n)?'':`${two(Math.floor(n/60))}:${two(n%60)}`}if(document.activeElement!==i)i.value=v};
    put(String(value||''));i.oninput=send;if(t)t.onclick=()=>{t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true');send()};return{update:put};
  },
  text(d,v){const s=String(v||'').trim();if(!s)return'';const n=reading(d.as,d.unit,s);return Number.isNaN(n)?s:show(d,n)},
  words:q=>{const n=target(q);return Number.isNaN(n)?String(q.x.n||'').trim():figure(q.x.as,q.x.unit||'',n)},
  marks(q,l){
    const x=q.x,n=target(q),over=x.win==='under',fits=o=>eq(o,0)||(x.win==='by'&&o<=Math.abs(number(x.by))+1e-9),off=l.map(e=>{const v=read(q,e.v);return over&&v>n?NaN:apart(x.as,v,n)}),best=Math.min(...off.filter(x=>!Number.isNaN(x))),eq=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(n));
    return Object.fromEntries(l.map((e,i)=>[e.id,Number.isNaN(off[i])?0:eq(off[i],0)||((x.win==='close'||over)&&eq(off[i],best))||fits(off[i])?1:x.as==='year'&&['by','exact'].includes(x.win)&&fits(Math.abs(read(q,e.v)+n))?null:0]));
  },
  sheet:()=>'line',
  pretend(q,right){
    const x=q.x,n=target(q);if(Number.isNaN(n))return'';if(right)return String(x.n);if(x.win==='by')for(let i=0;i<40;i++){const v=this.pretend({...q,x:{...x,win:''}},false);if(!this.marks(q,[{id:0,v}])[0])return v}const as=x.as,lo=number(x.lo),hi=number(x.hi),k=(Math.random()<.5&&!(as==='clock'&&n<60)?-1:1)*(.08+Math.random()*.4);
    if(as==='slide'){const v=lo+Math.round(Math.random()*(hi-lo)/notch(lo,hi))*notch(lo,hi);return String(+(v===n?lo:v).toPrecision(12))}
    if(as==='clock'){const v=(n+Math.round(k*300)+1441)%1440;return figure('clock','',v===n?(v+7)%1440:v)}
    if(as==='year'){const v=n+(Math.round(k*60)||3);return figure('year','',v)}
    if(as==='long')return figure('long',x.unit,Math.max(1,Math.round(n*(1+k))+1));
    const v=Math.abs(n)>=20?Math.round(n*(1+k)):n+(Math.ceil(k*8)||-1);return String(v===n?v+1:v);
  }
});

// ---- What the pages use
// Everything players may see of a question before its answer: its kind, and the kind's own part. stage: how many parts of it are showing
const ask=(q,stage=1,seed='')=>{const k=kindOf(q);return old(q)?{}:{y:k.id,d:copy(k.ask?.(q,stage,seed)??{})}};
// The answer, for the moment it is given
// r.s is how each team did, [name, share of the points], for teams whose answers are marked already
const tell=(q,entries=[],votes=[])=>{
  const k=kindOf(q);if(old(q))return{};const r=copy(k.tell?.(q,entries,votes)??{});
  if(!k.pointless&&!k.buzz){let m={};try{m=marks(q,entries,votes)}catch{}const n=new Map([...entries,...votes].filter(e=>e.n).map(e=>[e.id,e.n]));r.s=[...n].filter(([i])=>typeof m[i]==='number').map(([i,n])=>[n,Math.round(m[i]*1000)/1000])}
  return{r};
};
// How a team did, out of what came with the answer: 1 for right, a share for part right, 0 for wrong, and undefined when nobody has said
const won=(r,name)=>(Array.isArray(r?.s)?r.s:[]).find(x=>x[0]===name)?.[1];
// A line that says who did best on a question with several parts
function best(r){
  const l=Array.isArray(r?.s)?r.s:[],top=Math.max(0,...l.map(x=>x[1])),w=l.filter(x=>x[1]===top).map(x=>x[0]);if(!l.length)return'';
  return`<p class="y-say">${!top?'Nobody scored. That was a hard one':top>=1?`${w.length>1&&w.length===l.length?'Everyone':esc(some(w))} got it all`:`Nobody got it all. Best: ${esc(some(w))}`}</p>`;
}
// How many parts a question has while it is asked
const stages=q=>Math.max(1,kindOf(q).stages?.(q)||1);
const phases=q=>{const k=kindOf(q);return typeof k.phases==='function'?k.phases(q):k.phases};
// Points for each team, from 0 up, before the round's own rules. null needs the quizmaster to decide
// entries: [{id team, v answer, at ms after the question opened, n team name}]
function marks(q,entries,votes=[]){
  const k=kindOf(q);if(k.marks)return k.marks(q,entries,votes);
  return Object.fromEntries(entries.map(e=>[e.id,e.v?k.mark?k.mark(q,e.v,e):null:0]));
}
// ---- A round's own rules: r.rules={pts,secs,speed,minus,stake,out,now}
// m: the mark from marks(). o: {at, len ms allowed, stake 1 to 3, joker}
function points(r,q,m,o={}){
  if(m===null||m===undefined)return 0;const u=r?.rules||{},worth=(+q?.p||1)*(+u.pts||1);
  let n=m>0?m*worth:u.minus&&o.said?-Math.abs(+u.minus):0;
  if(m>0&&u.speed&&o.len>0)n+=worth*Math.max(0,1-Math.min(1,(o.at||0)/o.len));
  if(u.stake)n=m>0?n*(o.stake||1):-((o.stake||1)-1)*worth;
  return Math.round(n*(o.joker?2:1)*2)/2;
}
// Rounds with a kind that needs the screen to itself go one question at a time
const alone=r=>(r?.q||[]).some(q=>q.y&&kindOf(q).single);
Object.assign(QZ,{kind,kinds:()=>[...KINDS.values()],kindOf,GROUPS,ask,tell,stages,phases,marks,points,alone,won,typed:{plain,near,matches,same,ways,number,shuffled,digits,some,across,best}});
}
