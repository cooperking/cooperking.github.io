(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='80d63e909d'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('80d63e909d'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// The sheet: a place on the page is one sheet of colour, cut into pieces. How large a piece is means something, and the piece that is pressed grows. The words are drawn, in one font, as large as their piece has room for; the buttons and links themselves lie over them unseen, so that a keyboard, a screen reader and a finger find them as ever.
// QZ.pieces(host) gives {scene, plan, flood, put, dots, ...}. host has the size of the sheet. Everything moves once, slowly, without going past its place.
// QZ.tick() is a light touch in the hand
{
const {cap:CAP,L,K}=QZ.letters,EM=1000,TRACK=-20,PAIR={};for(const k in K)for(let i=0;i<K[k].length;i+=2)PAIR[K[k].slice(i,i+2)]=+k;
const INK='#17122b',C={sun:['#ffcb1f',INK],coral:['#ff5a3c',INK],azure:['#2f5bff','#fff'],mint:['#1fc98a',INK],rose:['#ff9ad5',INK],violet:['#5a2fd6','#fff'],ink:[INK,'#fff'],white:['#fff',INK]};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,between=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;

// ---- A touch in the hand. Phones with Android have it from a script; an iPhone gives one when a finger presses the label of a switch, so a label of that kind lies over what is to be felt
let hand=null;
const apple=()=>!navigator.vibrate&&'switch' in HTMLInputElement.prototype&&matchMedia('(pointer:coarse)').matches;
const tick=(ms=9)=>{try{if(matchMedia('(pointer:coarse)').matches)navigator.vibrate?.(ms)}catch{}};
tick.on=e=>{
  // Nothing lies over what is typed in
  if(!apple()||e.querySelector(':scope>.tk')||e.matches('input,textarea,select')||e.id!=='cut'&&e.querySelector('input,textarea,select'))return;
  if(!hand){hand=document.createElement('input');hand.type='checkbox';hand.setAttribute('switch','');hand.id='tk';hand.tabIndex=-1;hand.setAttribute('aria-hidden','true');document.body.append(hand)}
  const l=document.createElement('label');l.className='tk';l.htmlFor='tk';l.setAttribute('aria-hidden','true');e.append(l);
};
tick.off=e=>e.querySelector(':scope>.tk')?.remove();
QZ.tick=tick;

// ---- Something that moves: it sets off gently, never goes past its place and comes to rest
const at=x=>({x,v:0,to:x}),put=(s,x)=>{s.x=s.to=x;s.v=0};
// Returns whether it is still on its way. pace: 4 is slow, 10 is quick
function step(s,pace,dt){if(s.x===s.to&&!s.v)return false;const d=s.x-s.to,n=(s.v+pace*d)*dt,e=Math.exp(-pace*dt);s.x=s.to+(d+n)*e;s.v=(s.v-pace*n)*e;if(Math.abs(s.x-s.to)<.002&&Math.abs(s.v)<.02){s.x=s.to;s.v=0;return false}return true}

// ---- Letters
const known=c=>L[c]?c:L[c.normalize('NFD')[0]]?c.normalize('NFD')[0]:'?',can=t=>[...t].every(c=>L[c]||L[c.normalize('NFD')[0]]),paths=new Map(),sizes=new Map(),kept=new WeakMap();
function outline(c){
  let p=paths.get(c);if(p)return p;const l=L[c],a=l[2];p=new Path2D();let n=0;const x=()=>a[n++],y=()=>-a[n++];
  for(const s of l[0])s==='M'?p.moveTo(x(),y()):s==='L'?p.lineTo(x(),y()):s==='Q'?p.quadraticCurveTo(x(),y(),x(),y()):p.closePath();paths.set(c,p);return p;
}
function wide(s){let w=sizes.get(s);if(w!==undefined)return w;w=0;let last='';for(const r of s){const c=known(r);w+=L[c][1]+TRACK+(PAIR[last+c]||0);last=c}w=Math.max(.1,(w-TRACK)/EM);if(sizes.size>4000)sizes.clear();sizes.set(s,w);return w}
function write(g,s,x,y,size){g.save();g.translate(x,y);g.scale(size/EM,size/EM);let last='';for(const r of s){const c=known(r),k=PAIR[last+c]||0;if(k)g.translate(k,0);g.fill(outline(c));g.translate(L[c][1]+TRACK,0);last=c}g.restore()}
const reach=(s,i)=>Math.max(.015,...[...s].map(c=>L[known(c)][i]/EM)),TOP=s=>reach(s,3),LOW=s=>reach(s,4);
// The lines of a text, all in one size: m, the longest; h, the height for a width of 1; at, where each line stands. A line may also be a drawing: {k: its width for a height of 1, draw(g)}
function rows(l){
  let o=kept.get(l);if(o)return o;const s=l.filter(x=>typeof x==='string'),out=Math.max(0,...s.map(x=>x?L[known([...x][0])][5]/EM:0)),m=s.length?out+Math.max(...s.map(x=>wide(x||'i'))):1,at=[];let gap=.8,y=0;
  for(let i=1;i<s.length;i++)gap=Math.max(gap,LOW(s[i-1])+TOP(s[i])+.07);
  l.forEach((x,i)=>{if(typeof x==='string'){const b=!i?TOP(x):typeof l[i-1]==='string'?at[i-1]+gap:y+.16+TOP(x);at.push(b);y=b+LOW(x)}else{if(i)y+=.17;at.push(y);y+=m/x.k}});
  // poor: a line of its own for a word or two letters
  o={l,m,h:y/m,at,out,poor:s.length>1&&s.some(x=>x.length<3)?.55:1};kept.set(l,o);return o;
}
// A line can end at a space, and after a dash in a word
const parts=t=>t.split(/ |(?<=[\p{L}][-–—])(?=\p{L}{3})/u),glue=(w,i,j)=>w.slice(i,j).reduce((s,x,k)=>k?s+(/\p{L}[-–—]$/u.test(w[i+k-1])?'':' ')+x:x,'');
function split(t,n){
  const w=parts(t),m=(i,j)=>wide(glue(w,i,j)),memo={};
  const best=(i,k)=>memo[i+'/'+k]??=k===1?[m(i,w.length),[glue(w,i,w.length)]]:(()=>{let b=[1e9];for(let j=i+1;j<=w.length-k+1;j++){const r=best(j,k-1),x=Math.max(m(i,j),r[0]);if(x<b[0])b=[x,[glue(w,i,j),...r[1]]]}return b})();
  return best(0,n)[1];
}
const cuts=new Map(),ways=t=>{if(Array.isArray(t))return[rows(t)];let l=cuts.get(t);if(!l){l=(t?Array.from({length:Math.min(9,parts(t).length)},(_,i)=>split(t,i+1)):[['']]).map(rows);if(cuts.size>300)cuts.clear();cuts.set(t,l)}return l};

// ---- Shapes
function clip(p,nx,ny,k){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=nx*a[0]+ny*a[1]-k,db=nx*b[0]+ny*b[1]-k;if(da<=0)o.push(a);if(da<0&&db>0||da>0&&db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o}
function shape(l,i,w,p){const a=l[i];for(let j=0;j<l.length;j++){if(j===i)continue;const b=l[j];p=clip(p,2*(b.px-a.px),2*(b.py-a.py),b.px*b.px+b.py*b.py-a.px*a.px-a.py*a.py+w[i]-w[j]);if(p.length<3)return[]}return p}
const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
const inside=(p,x,y)=>{if(!p||p.length<3)return false;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<0)return false}return true};

// M: how the sheet stands. {press(piece), lift(piece), shut: nothing can be pressed, flood: the key of the piece that has the whole sheet, share(piece): how large each is to be, room: {x, y, w, h} that words keep out of}
QZ.pieces=(host,{even=false,loose=false}={})=>{
  // even: words that come together have letters of one size. loose: the buttons stay where they are on the page, under the sheet, and are pressed from it
  const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.className='sheet_';cv.seen=[];cv.setAttribute('aria-hidden','true');host.prepend(cv);host.classList.add('cut');
  let W=0,H=0,cells=[],M={},pace=6,moving=false,last=0,focus='',D=1,gone=false,half=1;
  const base=goal=>S.base?S.base(goal):[[0,0],[W,0],[W,H],[0,H]],by=k=>cells.find(c=>c.key===k&&!c.gone),pad=()=>Math.min(22,W*.05),under=(x,y)=>cells.find(c=>!c.gone&&inside(c.p,x,y));
  // The place in a piece where a text can be largest, and the way of breaking its lines
  function box(p,foot,l){
    let y0=1e9,y1=-1e9,mx=0,my=0;for(const a of p){y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);mx+=a[0]/p.length;my+=a[1]/p.length}
    y1=Math.min(y1,H*half);if(y1-y0<14)return null;const q=pad(),N=22,I=[],R=M.room||[];let best=null,m=0;
    for(let i=0;i<=N;i++){const y=y0+(y1-y0)*between(i/N,.004,.996);let a0=1e9,a1=-1e9;for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);a0=Math.min(a0,x);a1=Math.max(a1,x)}}I.push([y,a0,a1])}
    for(let i=0;i<N;i++)for(let j=i+1;j<=N;j++){
      let x0=Math.max(I[i][1],I[j][1]),x1=Math.min(I[i][2],I[j][2]);for(const r of R)if(I[j][0]>r.y&&I[i][0]<r.y+r.h&&x0<r.x+r.w&&x1>r.x)r.x-x0>x1-r.x-r.w?x1=r.x:x0=r.x+r.w;
      const w=x1-x0-2*q,h=I[j][0]-I[i][0]-2.3*q-foot;if(w<=0||h<=0)continue;
      for(const o of l){const bw=Math.min(w,h/o.h),s=(bw/o.m)**2*o.poor*(1-.35*(Math.abs((x0+x1)/2-mx)/W+Math.abs((I[i][0]+I[j][0])/2-my)/H));if(s>m){m=s;best={x:(x0+x1)/2,y:(I[i][0]+I[j][0]-foot)/2,bw,k:o.h,o}}}
    }
    return best;
  }
  // Where a piece's words stand in the shape it is going to have. New words are there at once. Words that still fit stay where they are
  function lay(c,p,fresh){
    const foot=c.foot||0,R=M.room||[];
    if(!c.lab||fresh){const b=box(p,foot,ways(c.t??''));if(!b){c.lab??=null;return}
      const was=c.live&&c.lab;c.lab={l:b.o.l,x:was?was.x:at(b.x),y:was?was.y:at(b.y),bw:was?was.bw:at(b.bw)};const n=c.lab;n.x.to=b.x;n.y.to=b.y;n.bw.to=b.bw;n.k=b.k;n.m=b.o.m;return}
    const n=c.lab,w=n.bw.to,h=w*n.k,q=pad()*.55,all=M.flood===c.key||M.big===c.key,on=M.at===c.key&&!c.pick||all,fits=!R.some(r=>n.y.to+h/2+foot>r.y&&n.y.to-h/2<r.y+r.h&&n.x.to+w/2>r.x&&n.x.to-w/2<r.x+r.w)&&n.y.to+h/2<=H*half&&[[-1,-1],[1,-1],[1,1],[-1,1]].every(([a,b])=>inside(p,n.x.to+a*(w/2+q),n.y.to+b*(h/2+q)+(b>0?foot:0)));
    if(fits&&!on)return;const b=box(p,foot,[rows(n.l)]);if(!b)return;
    if(on&&!all){const s=Math.min(b.bw,(n.base??=w)*1.18);if(fits&&s<=w*1.02)return;n.bw.to=s}else{n.base=undefined;n.bw.to=b.bw}n.x.to=b.x;n.y.to=b.y;
  }
  const share=c=>M.flood?c.key===M.flood?1:0:(M.share?M.share(c):c.size||1)*(M.at===c.key&&!M.shut&&!c.pick?1.5:1);
  // Works out once how the sheet is to be cut and where every word goes. Everything then moves there together. now: it is there at once
  function plan(p=6,now=false){
    pace=calm()?40:p;const B=base(true),A=area(B),l=cells;if(!l.length||!A){S.after?.();return go()}
    for(const c of l){c.px=c.home[0]*W;c.py=c.home[1]*H}
    let s=l.map(c=>c.gone?0:share(c));const t=s.reduce((a,b)=>a+b,0)||1;s=s.map(x=>x/t*A);const w=l.map(c=>c.w.to);
    let by_=.5*Math.max(1,W/H,H/W),was=1e18;for(let k=0;k<700;k++){let e=0;const a=l.map((c,i)=>area(shape(l,i,w,B)));for(let i=0;i<l.length;i++){const d=s[i]-a[i];if(s[i]||a[i]){w[i]+=by_*d;e=Math.max(e,Math.abs(d))}}if(e<A*.0008)break;if(k%20===19){if(e>was*.98)by_=Math.max(.12,by_*.6);was=e}}
    l.forEach((c,i)=>{if(!s[i])w[i]-=.06*A});const stay=l.map((c,i)=>i).filter(i=>!l[i].gone),off=stay.reduce((a,i)=>a+w[i]-l[i].w.x,0)/(stay.length||1);
    l.forEach((c,i)=>{c.w.to=w[i]-off;if(now)put(c.w,c.w.to)});const fresh=[];
    l.forEach((c,i)=>{if(c.gone){c.a.to=0;c.q=[];return}c.q=shape(l,i,w,B);if(c.q.length>2){lay(c,c.q,c.fresh);if(c.fresh&&c.lab)fresh.push(c)}c.fresh=false});
    if(even&&!M.flood&&fresh.length>1){const z=Math.min(...fresh.map(c=>c.lab.bw.to/c.lab.m));for(const c of fresh){for(const o of ways(c.t??'')){const b=box(c.q,c.foot||0,[o]);if(b&&b.bw/o.m>z*.999){const n=c.lab;n.l=o.l;n.k=o.h;n.m=o.m;n.x.to=b.x;n.y.to=b.y;n.bw.to=z*o.m;if(!c.live)for(const k of['x','y','bw'])put(n[k],n[k].to);break}}}}
    if(now)for(const c of l){if(c.lab)for(const k of['x','y','bw'])put(c.lab[k],c.lab[k].to);if(now==='all')put(c.a,c.a.to)}
    for(const c of l)if(c.on_?.to)c.tick_=ticked(c);cover();S.after?.();go();
  }
  // The buttons and links lie over their words, and take a finger only while there is something to press
  function cover(){host.classList.toggle('shut_',!!M.shut);if(!loose)for(const c of cells){const e=c.el;if(!e)continue;const n=c.lab,on=!c.gone&&!M.shut&&(!M.flood||M.flood===c.key)&&n&&!(c.a.to===0);e.classList.add('over_');e.classList.toggle('off_',!on);if(!on)continue;const w=Math.max(44,n.bw.to),h=Math.max(44,n.bw.to*n.k);e.style.left=n.x.to-w/2+'px';e.style.top=n.y.to-h/2+'px';e.style.width=w+'px';e.style.height=h+'px'}}
  function scene(list,p=6,now=false){
    for(const c of cells)if(!c.gone&&!list.some(o=>o.key===c.key)){c.gone=true;c.el?.classList.add('over_','off_')}
    for(const o of list){const c=by(o.key);if(c){const same=JSON.stringify(c.t)===JSON.stringify(o.t);Object.assign(c,o);if(c.a.to===0)c.a.to=1;if(!same){c.fresh=true;if(!now&&!c.live&&!calm()){put(c.a,0);c.a.to=1;c.wait=performance.now()+140}}continue}
      const x=o.home[0]*W,y=o.home[1]*H,w=cells.length?-Math.min(...cells.map(b=>((b.home[0]*W-x)**2+(b.home[1]*H-y)**2)-b.w.x)):0;const n={size:1,...o,w:at(w),a:at(1),fresh:true};if(cells.length&&!now&&!calm()){put(n.a,0);n.a.to=1;n.wait=performance.now()+300}cells.push(n);if(o.el&&!loose)tick.on(o.el)}
    plan(p,now);
  }
  // ---- Drawing
  const trace=p=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()},hue=c=>C[c]||c;
  function words(n,a){
    if(!n)return;const o=rows(n.l),bw=n.bw.x,z=bw/o.m;a*=between((z-7)/3,0,1);if(a<.01)return;g.globalAlpha=a;const x=n.x.x-bw/2,y=n.y.x-bw*o.h/2;cv.seen.push([x,y,bw,bw*o.h,a,n.l.filter(s=>typeof s==='string').join(' ')]);
    n.l.forEach((s,i)=>{if(typeof s==='string'){if(s)write(g,s,x+z*o.out,y+z*o.at[i],z)}else{g.save();g.translate(x,y+z*o.at[i]);g.scale(bw/s.k,bw/s.k);s.draw(g);g.restore()}});g.globalAlpha=1;
  }
  // What has been chosen: ink runs over its piece from where it was pressed, its words turn white, and a tick is drawn in the corner that has room
  const ticked=c=>{const n=c.lab;if(!n||!c.q?.length)return null;const h=n.bw.to*n.k,r=between(Math.min(W,H)*.055,17,34),q=pad();let best=null,m=-1e9;const near=(x,y)=>{let d=1e9;for(let i=0;i<c.q.length;i++){const a=c.q[i],b=c.q[(i+1)%c.q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;d=Math.min(d,((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/l)}return d};
    for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){const x=W*i/16,y=H*j/16,e=near(x,y);if(e<r+6)continue;const dx=Math.max(0,Math.abs(x-n.x.to)-n.bw.to/2),dy=Math.max(0,Math.abs(y-n.y.to)-h/2),d=Math.hypot(dx,dy);if(d<r+8)continue;if((M.room||[]).some(R=>x+r>R.x&&x-r<R.x+R.w&&y+r>R.y&&y-r<R.y+R.h))continue;const s=-Math.abs(d-r-16)-Math.abs(e-r-10)*.4;if(s>m){m=s;best={x,y,r}}}return best};
  function chosen(c){
    const k=c.on_.x,p=c.p;if(k<.004)return;const [x,y]=c.tap||[c.lab?.x.x??W/2,c.lab?.y.x??H/2],far=Math.max(...p.map(a=>Math.hypot(a[0]-x,a[1]-y)));
    g.save();trace(p);g.clip();g.beginPath();g.arc(x,y,far*k*1.02,0,7);g.clip();g.fillStyle=INK;g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle='#fff';words(c.lab,c.a.x);
    const t=c.tick_;if(t&&k>.5){const u=between((k-.5)*2,0,1),r=t.r;g.globalAlpha=c.a.x;g.fillStyle=hue(c.c)[0];if(hue(c.c)[0]===INK)g.fillStyle='#fff';g.beginPath();g.arc(t.x,t.y,r*(.7+.3*u),0,7);g.fill();g.strokeStyle=hue(c.c)[1]==='#fff'&&hue(c.c)[0]!==INK?'#fff':INK;g.lineWidth=r*.24;g.lineCap=g.lineJoin='round';const P=[[-.42,.04],[-.1,.36],[.46,-.3]].map(([a,b])=>[t.x+a*r,t.y+b*r]),l1=.45,n=u*1.45;g.beginPath();g.moveTo(...P[0]);const f1=Math.min(1,n/l1),f2=between((n-l1)/1,0,1);g.lineTo(mix(P[0][0],P[1][0],f1),mix(P[0][1],P[1][1],f1));if(f2>0)g.lineTo(mix(P[1][0],P[2][0],f2),mix(P[1][1],P[2][1],f2));g.stroke();g.globalAlpha=1}
    g.restore();
  }
  // Marks the pieces with these keys as the ones that are chosen, and takes the mark from the others
  function choose(...k){for(const c of cells){const to=k.includes(c.key)?1:0;c.on_??=at(0);if(to&&!c.on_.to)c.tap=c.key===M.at||hit?.key===c.key?hit?.at:null;c.on_.to=to}for(const c of cells)c.tick_=c.on_?.to?ticked(c):c.tick_;go()}
  function draw(){
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);cv.seen=[];const B=base(),w=cells.map(c=>c.w.x);cells.forEach((c,i)=>{c.p=shape(cells,i,w,B)});
    S.behind?.(g);for(const c of cells)if(c.p.length>2){trace(c.p);g.fillStyle=g.strokeStyle=hue(c.c)[0];g.lineWidth=1.2;g.fill();g.stroke()}
    for(const c of cells)if(c.p.length>2&&c.p.some(a=>a[1]<H-1)){g.save();trace(c.p);g.clip();g.fillStyle=g.strokeStyle=hue(c.c)[1];words(c.lab,c.a.x);g.restore()}
    for(const c of cells)if(c.on_&&c.p.length>2)chosen(c);
    S.front?.(g);
    const f=focus&&by(focus);if(f?.p?.length>2){g.save();trace(f.p);g.clip();trace(f.p);g.lineWidth=14;g.strokeStyle='#fff';g.stroke();g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.restore()}
  }
  function frame(now){
    if(gone)return;const dt=Math.min(.034,(now-last)/1000||.016);last=now;let on=false;const move=(s,p)=>{if(step(s,p,dt))on=true};
    for(const c of cells){move(c.w,pace);if(c.wait>now)on=true;else move(c.a,9);if(c.on_)move(c.on_,6.5);if(c.lab)for(const k of['x','y','bw'])move(c.lab[k],pace)}if(S.moves?.(move))on=true;
    draw();cells=cells.filter(c=>!(c.gone&&c.p.length<3));if(on)requestAnimationFrame(frame);else moving=false;
  }
  const go=()=>{if(moving||gone)return;moving=true;last=performance.now();requestAnimationFrame(frame)};
  function size(now=true){
    const w=host.clientWidth,h=host.clientHeight,z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grow'))||1,d=Math.min(3,(devicePixelRatio||1)*z);if(!w||!h)return;const same=w===W&&h===H&&d===D;if(same)return;
    W=w;H=h;D=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);S.sized?.();for(const c of cells)c.fresh=true;plan(6,now);draw();
  }
  // ---- A finger, a mouse and a key. A press shows at once; what it does comes with the click, so that a finger which moves the page presses nothing
  const spot=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]},own=e=>cells.find(c=>!c.gone&&c.el&&c.el.contains(e.target))||under(...spot(e));let down=false,hit=null;
  const light=k=>{if(M.shut||M.flood||(M.at||'')===k)return;M.at=k;plan(8)};
  host.addEventListener('pointerdown',e=>{if(e.button||M.shut||e.target.closest('.not_'))return;focus='';down=true;const c=own(e);hit=c&&{key:c.key,at:spot(e)};if(c){light(c.key);M.press?.(c)}});
  host.addEventListener('pointermove',e=>{if(!down||M.shut)return;const c=under(...spot(e));if(c&&c.key!==M.at){light(c.key);M.press?.(c)}});
  for(const n of['pointerup','pointercancel','pointerleave'])host.addEventListener(n,()=>{if(down){down=false;setTimeout(()=>light(''),90)}});
  host.addEventListener('click',e=>{if(M.shut){if(!e.target.closest('.not_'))e.preventDefault();return}if(e.target.closest('.not_')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const c=own(e);if(!c)return;if(e.isTrusted)tick();if(M.lift){if(M.lift(c,e)!==false&&(c.field||!e.target.matches('.tk')))e.preventDefault()}else if(c.el&&!c.el.contains(e.target))c.el.click();if(e.isTrusted)QZ.fx?.('pop')});
  const sees=loose?document:host,into=e=>{const c=cells.find(c=>c.el&&c.el.contains(e.target)),k=c&&e.target.matches(':focus-visible')?c.key:'';if(k!==focus){focus=k;go()}};sees.addEventListener('focusin',into);
  tick.on(host);const see=new ResizeObserver(()=>size());see.observe(host);
  // The words of the pieces come in after this long, once what is over them has gone
  const hush=ms=>{for(const c of cells)if(!c.gone){const to=c.a.to;put(c.a,0);c.a.to=to;c.wait=performance.now()+(calm()?0:ms)}go()};
  // Where in a drawing of a piece something was pressed: from 0 to 1 across and down it, or null beside it
  const within=(c,e)=>{const n=c.lab;if(!n||!e||!e.clientX&&!e.clientY)return null;const [x,y]=spot(e),o=rows(n.l),z=n.bw.to/o.m,i=n.l.findIndex(s=>typeof s!=='string');if(i<0)return null;const h=o.m/n.l[i].k*z,u=(x-n.x.to+n.bw.to/2)/n.bw.to,v=(y-(n.y.to-n.bw.to*o.h/2)-o.at[i]*z)/h;return u<-.04||u>1.04||v<-.04||v>1.04?null:[between(u,0,.999),between(v,0,.999)]};
  const S={scene,plan,choose,hush,within,cover,go,draw,size,at,put,step,write:(...a)=>write(g,...a),wide,ways,rows,box,words,by,under,g,CAP,INK,C,hue,
    get W(){return W},get H(){return H},get M(){return M},set M(m){M=m},get cells(){return cells},set cells(l){cells=l},get still(){return!moving},get half(){return half},set half(x){half=x},
    // One piece takes the whole sheet. Resolves when it has
    flood(k,p=6.5){M.flood=k;M.shut=true;for(const c of cells)c.a.to=0;plan(p);return new Promise(r=>setTimeout(r,calm()?80:560))},
    // The sheet becomes one piece in this colour, from which the next scene is cut
    ground(c){cells=[{key:'·',c,t:'',home:[.5,.5],size:1,w:at(0),a:at(0)}]},
    end(){gone=true;see.disconnect();sees.removeEventListener('focusin',into);cv.remove();tick.off(host);host.classList.remove('cut','shut_');if(!loose)for(const c of cells){const e=c.el;if(e){e.classList.remove('over_','off_');tick.off(e);for(const k of['left','top','width','height'])e.style[k]=''}}}};
  size();return S;
};
// Places for n pieces, spread evenly over the sheet
QZ.pieces.homes=n=>Array.from({length:n},(_,i)=>{const a=i*2.399963+.6,r=n<2?0:.16+.34*Math.sqrt((i+.5)/n);return[.5+r*Math.cos(a)*1.02,.5+r*Math.sin(a)*1.02]});
// 'quiz-sheet' in localStorage is 0 on a device that has the pages without the sheet, as their own buttons and lists
QZ.pieces.plain=()=>{try{return localStorage.getItem('quiz-sheet')==='0'}catch{return false}};
QZ.pieces.can=can;QZ.pieces.wide=wide;QZ.pieces.round=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
}
