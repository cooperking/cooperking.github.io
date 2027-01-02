{
const JOBS={
'Clean the kitchen':{p:0,
 cut:[['There’s what belongs in here, and what’s visiting.','Take out everything that lives in another room',4],['There’s what belongs in here, and what’s visiting.','Clear one worktop and leave the rest',5]],
 fold:[['The part you wipe every day, next to the part you never do.','Wipe one thing you’ve never wiped',2],['From lower down it’s a different room.','Crouch down and wipe the cupboard doors',4]],
 tear:[['Torn off: the floor.','Clean nothing below the worktop',8],['The drawer everybody’s got has come open.','Take ten things out of the drawer and only put back five',4]],
 throw:[['Limescale’s chalk. Vinegar dissolves it.','Put vinegar in the kettle and leave it while you do the worktop',3],['You walk between the sink, the cooker and the fridge all day.','Clear the way between the sink, the cooker and the fridge',4],['The film on top of the cupboards is cooking oil that’s set, the way varnish does.','Do the top of one cupboard with hot soapy water',5]]},
'Ring the dentist':{p:1,
 cut:[['There’s ringing them, and there’s going. They’re on different days.','Ring the dentist. That’s all there is today',5],['There’s ringing them, and there’s going. They’re on different days.','Look at which days you could go',2]],
 fold:[['The call, next to the time you’ve spent thinking about it.','Ring the dentist, and see how long it takes',5],['They look in mouths all day. Yours isn’t the worst one this morning.','Write down the one thing you’d want them to look at',2]],
 tear:[['Torn off: explaining how long it’s been.','Find the number. They won’t ask why',2],['What you don’t like about it may be one thing, and not all of it.','Write down the exact bit, so you can tell them',2]],
 throw:[['It’s about twenty minutes, now and then.','Find two times in the next month you could go',2],['A lot of them let you book without speaking to anybody.','Look for a way to book online',3],['Enamel’s the hardest thing in your body, and it can’t grow back.','Find the bit your tongue always goes back to',1]]},
'Do my tax return':{p:2,
 cut:[['There’s finding the numbers, and there’s typing them in.','Find one number: what came in',8],['There’s finding the numbers, and there’s typing them in.','Sign in and get as far as the first page',5]],
 fold:[['Last year’s, next to this year’s.','Open last year’s and mark what’ll be different',5],['It all ends in one number.','Look at the last page first',2]],
 tear:[['Torn off: understanding it.','Answer only the questions that are about you',10],['The receipts are out of the bag.','Sort the receipts by what they were for, not when',8]],
 throw:[['It’s five or six numbers in a very long coat.','List the numbers it wants. Don’t find them yet',4],['27,456 people sent theirs in the last hour of the last day, in January 2026.','Do one section now, while it’s quiet',10],['Somebody you know has already done theirs.','Ask somebody what they forgot on theirs',3]]}};
/* light and dark by turns, so what's underneath always reads through what's on top */
const PAL=[
 ['#ff5a36','#1c0b45','#ffc81f','#0a37bd','#ff9fd0','#053327'],
 ['#ff8ec6','#08352a','#ff6a2b','#5c0b35','#c8f04a','#0e2da6'],
 ['#b9a4ff','#4a0d2c','#ffd02b','#0c278a','#ff7a59','#0b3b33']];
let x;const cv=document.getElementById('c'),by=document.getElementById('by'),live=document.getElementById('live');
x=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let W=0,H=0,R=1,pal=PAL[0],yl,yr,ny,nx,ty,C,st=null,trail=[],busy=false,mode=null,hint=0,seen=false,small;
const col=i=>pal[((i%pal.length)+pal.length)%pal.length];
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k))+')'};
const back=i=>mix(col(i),'#ffffff',i%2?.3:.5);
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rot=(p,a,o=[0,0])=>{const c=Math.cos(a),s=Math.sin(a),X=p[0]-o[0],Y=p[1]-o[1];return [o[0]+X*c-Y*s,o[1]+X*s+Y*c]};
/* the part of a shape on the side of a line that n points to */
const half=(P,o,n)=>{const d=p=>(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1],q=[];P.forEach((p,i)=>{const r=P[(i+1)%P.length],a=d(p),b=d(r);if(a>=0)q.push(p);if(a>=0!==b>=0){const k=a/(a-b);q.push([lerp(p[0],r[0],k),lerp(p[1],r[1],k)])}});return q};
const flip=(P,o,n)=>P.map(p=>{const d=(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1];return [p[0]-2*d*n[0],p[1]-2*d*n[1]]});
const inside=(P,p)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const screen=()=>[[0,0],[W,0],[W,H],[0,H]];
const body=()=>[[0,0],[W,0],[W,yr],[0,yl]];

/* words */
let wght=850;
function font(s,w=wght){x.font=`${w} ${s}px Jost, Arial, sans-serif`;if('letterSpacing' in x)x.letterSpacing=w>800?(-s*.022)+'px':'0px'}
const wide=(t,s,w)=>{font(s,w);return x.measureText(t).width};
/* the widest clear run across a shape between two heights */
function run(P,y0,y1){let a=-1e9,b=1e9;for(let k=0;k<5;k++){const y=lerp(y0,y1,k/4),X=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];if(p[1]>y!==q[1]>y)X.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]))});X.sort((m,n)=>m-n);let best=null;for(let i=0;i+1<X.length;i+=2)if(!best||X[i+1]-X[i]>best[1]-best[0])best=[X[i],X[i+1]];if(!best)return null;a=Math.max(a,best[0]);b=Math.min(b,best[1])}return b>a?[a,b]:null}
/* words as big as a shape has room for, set at an angle */
function set(P,text,o={}){
  const a=o.a||0,Q=P.map(p=>rot(p,-a)),T=Math.min(...Q.map(p=>p[1])),B=Math.max(...Q.map(p=>p[1])),pad=o.pad??22,w=o.w||wght,lh=o.lh||.95,words=text.split(' ');
  const at=s=>{const W1=words.map(t=>wide(t,s,w)),sp=wide('n n',s,w)-2*wide('n',s,w),ok=[];
    for(let y=T+pad*.6;y+s*lh<B;y+=Math.max(6,s*.16)){let i=0,Y=y,L=[];while(i<words.length){if(Y+s*lh>B-pad*.4){L=null;break}const r=run(Q,Y,Y+s*lh);if(!r){L=null;break}const l=r[0]+pad,m=r[1]-l-pad;let z=-sp,j=i;while(j<words.length&&z+sp+W1[j]<=m){z+=sp+W1[j];j++}if(j===i){L=null;break}L.push({l,m,z,i,j,y:Y});i=j;Y+=s*lh}if(L){ok.push(L);if(o.top)break}}
    if(!ok.length)return null;const n=Math.min(...ok.map(L=>L.length)),g=ok.filter(L=>L.length===n),L=g[o.top?0:g.length>>1],f=Math.max(...L.map(q=>q.l)),flush=L.every(q=>f+q.z<=q.l+q.m+1);
    const out=[];for(const q of L){let X=flush?f:q.l;for(let k=q.i;k<q.j;k++){const p=rot([X,q.y+s*(lh*.5+.3)],a);out.push({t:words[k],x:p[0],y:p[1],s,a,w});X+=W1[k]+sp}}out.end=L[L.length-1].y+s*lh;return out};
  for(let s=o.cap||150;s>=(o.min||15);s*=.95){const r=at(s);if(r)return r}
  return at(13)||[]}
/* the big words with the small ones after them, in one shape */
function pair(P,big,sm,o={}){const a=o.a||0;if(!sm)return set(P,big,o);const s=small;let best=null;const Q=P.map(p=>rot(p,-a)),T=Math.min(...Q.map(p=>p[1])),B=Math.max(...Q.map(p=>p[1]));
  for(const k of [.82,.76,.7,.63,.56,.5]){const y=lerp(T,B,k),c=rot([0,y],a),n=rot([0,1],a),up=half(P,c,[-n[0],-n[1]]),dn=half(P,c,n);if(up.length<3||dn.length<3)continue;const b=set(up,big,{...o,top:false}),r=set(dn,sm,{a,w:600,lh:1.14,cap:s,min:s*.86,pad:o.pad??22,top:true});if(r.length&&r[0].s>=s*.85&&b.length){const v=b[0].s;if(!best||v>best.v)best={v,b,r}}}
  return best?[...best.b,...best.r]:set(P,big,o)}
function ink(L,c,k=1){x.fillStyle=c;for(const q of L){x.save();x.translate(q.x,q.y);x.rotate(q.a);font(q.s,q.w);x.fillText(q.t,0,0);x.restore()}}
function brand(c){x.fillStyle=c;font(15,700);if('letterSpacing' in x)x.letterSpacing='0px';let X=18;for(const k of 'GRIFFLING'){x.fillText(k,X,34+sa);X+=x.measureText(k).width+6}if(trail.length){font(18,800);x.fillText('Back',W-58,35+sa)}}

/* what's done by hand, as shapes */
const jag=Array.from({length:120},(_,i)=>((Math.sin(i*127.1+3)*43758.5453)%1)*9);
function rough(a,b,o=0,amp=1){const n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/15)),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,N=[-(b[1]-a[1])/d,(b[0]-a[0])/d],q=[];for(let i=0;i<=n;i++){const k=i/n,j=i&&i<n?jag[(i+o)%120]*amp*(i%2?1:-.7):0;q.push([lerp(a[0],b[0],k)+N[0]*j,lerp(a[1],b[1],k)+N[1]*j])}return q}
const rag=(tip,w,y=ty)=>w<1?[[W,y],[W,y],[W,y]]:[...rough([W+6,y-w],tip,0,Math.min(1,w/24)),...rough(tip,[W+6,y+w],47,Math.min(1,w/24)).slice(1)];
const notch=(tip,w)=>[[0,ny-w],tip,[0,ny+w]];
const crease=Q=>{const v=[Q[0]-C[0],Q[1]-C[1]],l=Math.hypot(...v)||1;return {o:[(Q[0]+C[0])/2,(Q[1]+C[1])/2],n:[v[0]/l,v[1]/l],d:l/2}};
const pulled=(d,t)=>[C[0]-Math.sin(t)*2*d,C[1]-Math.cos(t)*2*d];
const Q0=()=>pulled(Math.min(74,W*.19),.62);

/* a sheet: one colour with its words cut out of it */
function sheet(o){const s={...o};lay(s);return s}
function room(s){const T=66+sa;return [[0,T],[W,T],[W,H*.6],[0,H*.6]]}
function lay(s){s.L=s.fixed||pair(room(s),s.t,s.sub,{cap:Math.min(W*.27,H*.2,190),pad:W*.05,top:false});s.im=null}
const goBox=()=>{const w=clamp(W*.42,150,230),h=64,y=H*.795;return [[20,y],[20+w,y-7],[20+w,y+h-7],[20,y+h]]};
function paint(s){if(s.im)return s.im;const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const k=c.getContext('2d');k.scale(R,R);k.fillStyle=col(s.i);k.fillRect(0,0,W,H);k.globalCompositeOperation='destination-out';
  using(k,()=>{ink(s.L,'#000');brand('#000');if(s.go){const b=goBox();path(k,[b]);k.fill();k.globalCompositeOperation='source-over';ink(set(b,'Start',{pad:16,cap:44,a:-.03}),col(s.i));k.globalCompositeOperation='destination-out'}});s.im=c;return c}
function using(k,f){const X=x;x=k;f();x=X}
function path(k,L){k.beginPath();for(const P of L){P.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.closePath()}}
function part(s,L,t){x.save();if(t){x.translate(t.x||0,t.y||0);if(t.a){x.translate(...t.o);x.rotate(t.a);x.translate(-t.o[0],-t.o[1])}}path(x,L);x.clip('evenodd');x.drawImage(paint(s),0,0,W,H);x.restore()}
const moved=(P,t)=>t?P.map(p=>{let q=t.a?rot(p,t.a,t.o):p;return [q[0]+(t.x||0),q[1]+(t.y||0)]}):P;
/* draw only where the sheet on top isn't */
function bare(L,f){x.save();path(x,[screen(),...L]);x.clip('evenodd');f();x.restore()}
function tag(t,px,py,a=0,s=18){x.save();x.translate(px,py);x.rotate(a);font(s,800);if('letterSpacing' in x)x.letterSpacing='0px';x.fillText(t,0,0);x.restore()}

const has=k=>!st.hands||st.hands.includes(k);
/* the sheet with every way into it showing: h is how far open they are */
function rest(s,h,skip,t){const L=[body()],B=body();
  if(has('cut')&&skip!=='cut')L.push(notch([nx*h*(1+hint_('cut')*.5),ny-14*h],23*h));
  if(has('tear')&&skip!=='tear'&&h>.02)L.push(rag([W-nx*h*(1+hint_('tear')*.5),ty-20*h],31*h));
  let fl=null;if(has('fold')&&skip!=='fold'&&h>.02){const q=Q0(),z=h*(1+hint_('fold')*.4)*(s.k==='front'?1.8:1),c=crease([lerp(C[0],q[0],z),lerp(C[1],q[1],z)]),cut=half(B,c.o,[-c.n[0],-c.n[1]]);L.push(cut);fl=flip(cut,c.o,c.n)}
  return {L,fl}}
const hint_=k=>mode?0:hint&&hint[k]||0;
function drawRest(s,h,skip,t){const {L,fl}=rest(s,h,skip);part(s,L,t);x.save();if(t){x.translate(t.x||0,t.y||0);if(t.a){x.translate(...t.o);x.rotate(t.a);x.translate(-t.o[0],-t.o[1])}}
  if(fl){x.fillStyle=back(s.i);path(x,[fl]);x.fill()}
  if(h>.6){x.fillStyle=col(s.i+2);x.globalAlpha=(h-.6)/.4;if(has('cut')&&skip!=='cut')tag('Cut',10,ny+5);if(has('tear')&&skip!=='tear')tag('Tear',W-45,ty+6);if(has('fold')&&skip!=='fold'&&s.k!=='front')tag('Fold',W-49,yr-9);x.globalAlpha=1}
  x.restore()}

function draw(){
  x.setTransform(R,0,0,R,0,0);const s=st;if(!s)return;
  if(s.k==='going'||s.k==='pic'){s.draw();return}
  x.fillStyle=col(s.i+1);x.fillRect(0,0,W,H);const u=col(s.i+2),m=mode;
  if(!m){if(has('throw')){x.fillStyle=u;tag('Throw',18,H-sb-18)}const d=hint_('throw');drawRest(s,s.h,null,d?{x:0,y:-d*22,a:-d*.02,o:[W,H]}:null);
    if(s.k==='front'&&s.h>.6){x.fillStyle=u;x.globalAlpha=(s.h-.6)/.4;const q=crease(pulled(Math.min(74,W*.19)*1.55,.62));x.textAlign='right';tag('Show me',W-16,yr-32,0,21);tag('some',W-16,yr-10,0,21);x.textAlign='left';x.globalAlpha=1}return}
  const S=m.parts();
  bare(S.map(p=>moved(p.P,p.t)),()=>{if(m.A)ink(m.A,u);if(m.more)m.more(u);if(m.k==='tear'||m.k==='throw')brand(u)});
  if(m.live){if(has('throw')&&m.k!=='throw'){x.fillStyle=u;bare(S.map(p=>moved(p.P,p.t)),()=>tag('Throw',18,H-sb-18))}m.live(s,1-clamp(m.q*4,0,1));return}
  for(const p of S)part(s,[p.P],p.t);
  if(m.top)m.top(s)}

/* movement */
let tick=0;const frame=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;draw()})};
const out=k=>1-Math.pow(1-k,3),soft=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,over=k=>1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);
function go(ms,f,e=out){return new Promise(r=>{if(calm.matches)ms=1;const t=performance.now(),g=n=>{const k=clamp((n-t)/ms,0,1);f(e(k));draw();k<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* what each one shows, never the same twice until they've all been seen */
function next(k){const J=JOBS[st.job],n=(st.used[k]||0)%J[k].length;return {sub:J[k][n][0],t:J[k][n][1],min:J[k][n][2]}}
function region(m){if(m.k==='cut'){const g=m.gap/2,n=[-Math.sin(m.a),Math.cos(m.a)],a=[m.o[0]-n[0]*g,m.o[1]-n[1]*g],b=[m.o[0]+n[0]*g,m.o[1]+n[1]*g];return half(half(screen(),a,n),b,[-n[0],-n[1]])}
  if(m.k==='fold'){const c=crease(m.end);return half(screen(),c.o,[-c.n[0],-c.n[1]])}
  if(m.k==='tear')return half(half(screen(),[W,ty-12],[Math.sin(m.a),-Math.cos(m.a)]),[0,58+sa],[0,1]);return room({go:1})}
function answer(m){m.ans=next(m.k);const P=region(m),a=m.k==='cut'?m.a:m.k==='fold'?Math.atan2(crease(m.end).n[0],-crease(m.end).n[1]):m.k==='tear'?m.a:0;m.A=pair(P,m.ans.t,m.ans.sub,{a,cap:Math.min(W*.19,H*.13,120),pad:W>700?40:20})}

function cutting(S,right){const m={k:'cut',q:0,S,right,Q:right?[W-nx,S[1]-14]:[nx,S[1]-14],parts:()=>m.g?m.two():[{P:body()}],
  live(s,h){const L=rest(s,h,'cut').L,w=Math.min(34,16+m.q*40),e=right?W:0;L.push([[e,S[1]-w],m.Q,[e,S[1]+w]]);part(s,L);const r=rest(s,h,'cut');if(r.fl){x.fillStyle=back(s.i);path(x,[r.fl]);x.fill()}},
  drag(p){m.Q=right?[Math.min(p[0],W-40),p[1]]:[Math.max(40,p[0]),p[1]];m.q=Math.abs(m.Q[0]-S[0])/W},
  async finish(){const dx=Math.abs(m.Q[0]-S[0]),dy=(m.Q[1]-S[1])*(right?-1:1),lim=W>700?.16:.38;m.a=clamp(Math.atan2(dy,dx),-lim,lim);const end=[right?0:W,S[1]+Math.tan(m.a)*(right?-W:W)],f=[...m.Q];await go(190,k=>{m.Q=[lerp(f[0],end[0],k),lerp(f[1],end[1],k)];m.q=1});
    m.o=[W/2,(S[1]+end[1])/2];m.gap=Math.min(H*.42,W>700?360:330);const n=[-Math.sin(m.a),Math.cos(m.a)],B=[[0,-H],[W,-H],[W,yr],[0,yl]];m.up=half(B,m.o,[-n[0],-n[1]]);m.dn=half(B,m.o,n);const mid=m.o[1]-H*.5;m.ctr=[0,-mid];m.o=[W/2,H*.5];answer(m);m.live=null;m.g=.001;
    m.two=()=>{const v=m.gap/2/Math.cos(m.a),f=(m.off||0)*H*.8;return [{P:m.up,t:{x:0,y:(m.ctr[1]-v)*m.g-f}},{P:m.dn,t:{x:0,y:(m.ctr[1]+v)*m.g+f}}]};
    await go(620,k=>m.g=Math.max(.001,k),over)},
  async undo(){if(m.g){await go(380,k=>m.g=Math.max(.001,1-k));}else{const f=m.Q;await go(220,k=>{m.Q=[lerp(f[0],right?W-20:20,k),lerp(f[1],S[1],k)];m.q=Math.abs(m.Q[0]-S[0])/W})}}};return m}
function folding(){const m={k:'fold',q:0,Q:Q0(),
  geo(){const c=crease(m.Q),B=body(),keep=half(B,c.o,c.n),cut=half(B,c.o,[-c.n[0],-c.n[1]]);return {keep,fl:flip(cut,c.o,c.n),c}},
  parts:()=>[{P:m.geo().keep,t:m.off?{x:-m.off*W*.9,y:-m.off*H*.9}:null}],
  live(s,h){const g=m.geo(),r=rest(s,h,'fold'),L=[g.keep,...r.L.slice(1)];part(s,L);x.fillStyle=back(s.i);path(x,[g.fl]);x.fill()},
  top(s){const g=m.geo();x.save();if(m.off)x.translate(-m.off*W*.9,-m.off*H*.9);x.fillStyle=back(s.i);path(x,[g.fl]);x.fill();x.restore()},
  drag(p){m.Q=[Math.min(p[0],C[0]-6),Math.min(p[1],C[1]-6)];m.q=crease(m.Q).d/(H*.3)-.3},
  async finish(){const v=crease(m.Q),t=clamp(Math.atan2(-v.n[0],-v.n[1]),W>700?.16:.24,W>700?.4:.62);m.end=pulled(st.k==='front'?H*.5:clamp(v.d,H*.38,H*.46),t);if(st.k==='front')m.list();else answer(m);const f=m.Q;m.live=null;await go(560,k=>{m.Q=[lerp(f[0],m.end[0],k),lerp(f[1],m.end[1],k)]},over)},
  async undo(){const f=m.Q,q=Q0();await go(320,k=>m.Q=[lerp(f[0],q[0],k),lerp(f[1],q[1],k)])},
  list(){const c=crease(m.end),a=Math.atan2(c.n[0],-c.n[1]),P=half(screen(),c.o,[-c.n[0],-c.n[1]]);m.rows=Object.keys(JOBS).map((t,i)=>{const d=[H*.045,H*.215,H*.35][i],e=[H*.215,H*.35,H*.47][i],o=k=>[c.o[0]-c.n[0]*k,c.o[1]-c.n[1]*k],Z=half(half(P,o(d),[-c.n[0],-c.n[1]]),o(e),c.n);return {t,Z,L:set(Z,t.replace(/ /g,'\u00a0'),{a,cap:Math.min(W*.2,H*.1,84),pad:18})}});m.A=m.rows.flatMap(r=>r.L)}};return m}
function tearing(S){const m={k:'tear',q:0,Q:[W-nx,ty-16],parts:()=>m.live?[{P:body()}]:[{P:m.dn,t:{y:(m.off||0)*H}},...(m.gone?[]:[{P:m.up,t:m.fly}])],
  live(s,h){const r=rest(s,h,'tear');part(s,[...r.L,rag(m.Q,Math.min(40,20+m.q*44),S[1])]);if(r.fl){x.fillStyle=back(s.i);path(x,[r.fl]);x.fill()}},
  drag(p){m.Q=[Math.min(W-40,p[0]),p[1]];m.q=(W-m.Q[0])/W},
  async finish(){const lim=W>700?.15:.42;m.a=clamp(Math.atan2(S[1]-m.Q[1],W-m.Q[0]),W>700?.04:.16,lim);const e=[0,S[1]-Math.tan(m.a)*W],f=[...m.Q];answer(m);await go(200,k=>{m.Q=[lerp(f[0],-4,k),lerp(f[1],e[1],k)];m.q=1});
    const E=rough([-4,e[1]],[W+4,S[1]],11);m.up=[[-4,-4],[W+4,-4],...[...E].reverse()];m.dn=[...E,[W+4,yr],[-4,yl]];m.live0=m.live;m.live=null;await go(520,k=>m.fly={x:k*W*.5,y:-k*H*1.05,a:k*.55,o:[W,S[1]]},k=>k*k);m.gone=true;draw()},
  async undo(){if(!m.live){m.gone=false;await go(420,k=>m.fly={x:(1-k)*W*.5,y:-(1-k)*H*1.05,a:(1-k)*.55,o:[W,S[1]]});m.live=m.live0}const f=m.Q;await go(300,k=>{m.Q=[lerp(f[0],W-nx,k),lerp(f[1],ty-16,k)];m.q=(W-m.Q[0])/W})}};return m}
function throwing(S){const m={k:'throw',q:0,t:{x:0,y:0,a:0,o:S},parts:()=>[{P:body(),t:m.t}],
  live(s,h){drawRest(s,1,null,m.t)},
  drag(p){const dx=p[0]-S[0],dy=p[1]-S[1];m.t={x:dx,y:dy,a:clamp(dx*.0011*(S[1]>H/2?-1:1),-.5,.5),o:S};m.q=Math.hypot(dx,dy)/(Math.min(W,H)*.5);m.v=[dx,dy]},
  async finish(){if(!m.A)answer(m);const v=m.v||[W*.35,-H*.6],l=Math.hypot(...v)||1,f={...m.t},far=Math.hypot(W,H)*1.25;await go(430,k=>m.t={x:f.x+v[0]/l*far*k,y:f.y+v[1]/l*far*k,a:f.a+(f.a<0?-1:1)*k*.8,o:f.o},k=>k*(.5+.5*k));m.dir=[v[0]/l,v[1]/l]},
  async undo(){const f={...m.t};await go(360,k=>m.t={x:f.x*(1-k),y:f.y*(1-k),a:f.a*(1-k),o:f.o},over)}};answer(m);return m}

async function open(m){busy=true;mode=m;buzz();await m.finish();if(m.k==='throw'){await take();return}busy=false;say();if(!m.rows)setTimeout(()=>{if(mode===m&&!busy&&!d)take()},calm.matches?2500:1500)}
async function shut(){busy=true;const m=mode;await m.undo();mode=null;if(st.h<1)st.h=1;busy=false;draw();say()}
/* what was underneath becomes the sheet */
async function take(job){busy=true;const m=mode,s=st;let n;
  if(job)n=sheet({k:'job',i:s.i+1,t:job,job,used:{},h:0});
  else n=sheet({k:'look',i:s.i+1,t:m.ans.t,sub:m.ans.sub,min:m.ans.min,job:s.job,used:{...s.used,[m.k]:(s.used[m.k]||0)+1},h:0,go:1});
  if(job)pal=mixed(JOBS[job].p,s.i+1);
  const from=job?m.rows.find(r=>r.t===job).L:m.A,to=n.L;
  s.dir=m.k==='throw'?m.dir:null;s.flap=m.k==='fold'?m.geo().fl:null;s.reg=m.k==='tear'?m.up.map(p=>[clamp(p[0],0,W),clamp(p[1],0,H)]):m.k==='throw'?null:region(m);
  if(m.k!=='throw'){m.more=null;const same=from.length===to.length;const L0=from;m.A=from;if(job)m.rows=null;await go(600,k=>{m.off=k*1.25;m.A=same?to.map((w,i)=>{const f=L0[i];return {t:w.t,w:w.w,x:lerp(f.x,w.x,k),y:lerp(f.y,w.y,k),s:lerp(f.s,w.s,k),a:lerp(f.a,w.a,k)}}):k<.5?L0:to},soft)}
  trail.push(s);st=n;mode=null;n.im=null;document.body.style.background=col(n.i);draw();await go(520,k=>n.h=k,over);n.h=1;busy=false;say();if(!seen&&!calm.matches){seen=true;nudge()}}
/* the job keeps the colour it was picked in, then takes its own */
const mixed=(p,i)=>{const q=PAL[p],r=[];for(let k=0;k<6;k++)r[(i+k)%6]=q[(k+(i%2))%6];r[i%6]=pal[i%6];return r};
const buzz=()=>{};
/* each way in moves once, in turn */
async function nudge(all){if(mode||busy)return;const K=['cut','fold','tear','throw'].filter(has);if(all){await go(620,k=>{const v=Math.sin(k*Math.PI);hint=Object.fromEntries(K.map(q=>[q,v]))},k=>k);hint=0;draw();return}for(const q of K){if(mode||busy)break;await go(520,k=>{hint={[q]:Math.sin(k*Math.PI)}},k=>k);hint=0;if(!mode)draw();await wait(60)}}

/* started: one flat colour and nothing to pull */
async function begin(){busy=true;const s=st,t0=Date.now();const P=[[0,H*.42],[W,H*.42],[W,H*.8],[0,H*.8]],L=set(P,s.t,{cap:Math.min(W*.13,70),pad:W*.05,top:true}),from=s.L.filter(q=>q.w===wght);await go(420,k=>s.h=1-k);
  trail.push(s);const g={k:'going',i:s.i,t:s.t,min:s.min,job:s.job,t0,draw(){x.fillStyle=col(g.i);x.fillRect(0,0,W,H);const c=col(g.i+1),left=Math.max(0,g.min*60-Math.floor((Date.now()-g.t0)/1000)),T=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');x.fillStyle=c;const sz=Math.min(W*.4,H*.24);font(sz);x.fillText(T,W*.05-sz*.03,H*.37);ink(L,c);font(38);x.fillText('Done it',W*.05,H-sb-44)}};
  st=g;draw();clearInterval(g.iv);g.iv=setInterval(()=>{if(st===g)draw();else clearInterval(g.iv)},250);busy=false;say()}
/* the picture the cuts made */
const box=P=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
async function picture(){const used=trail.filter(s=>(s.reg||s.dir)&&s.k!=='front'),g=st,job=g.job;busy=true;
  const p={k:'pic',i:g.i,t:g.t,f:0,draw(){x.fillStyle='#fff';x.fillRect(0,0,W,H);const h=H-sb-64;x.save();x.scale(1,h/H);
      const one=j=>{const s=used[j];if(!s){x.fillStyle=col(g.i);x.fillRect(0,0,W,H);return}const k=out(clamp(p.f*used.length-j,0,1));x.fillStyle=col(s.i);x.fillRect(0,0,W,H);if(k<=0)return;
        if(s.dir){x.save();one(j+1);x.restore();x.save();x.translate(s.dir[0]*W*.6*k,s.dir[1]*H*.55*k);x.translate(W/2,H/2);x.rotate((s.dir[0]<0?-.3:.3)*k);x.translate(-W/2,-H/2);x.fillStyle=col(s.i);x.fillRect(0,0,W,H);x.restore();return}
        const c=box(s.reg),m=[(c[0]+c[2])/2,(c[1]+c[3])/2],P=s.reg.map(q=>[lerp(m[0],q[0],k),lerp(m[1],q[1],k)]);x.save();path(x,[P]);x.clip();x.translate(c[0],c[1]);x.scale((c[2]-c[0])/W,(c[3]-c[1])/H);one(j+1);x.restore();
        if(s.flap&&k>.5){x.globalAlpha=(k-.5)*2;x.fillStyle=back(s.i);path(x,[s.flap]);x.fill();x.globalAlpha=1}};
      x.beginPath();x.rect(0,0,W,H);x.clip();one(0);x.restore();x.fillStyle='#16092b';font(19,800);if('letterSpacing' in x)x.letterSpacing='0px';x.fillText(job,18,H-sb-25);x.textAlign='right';x.fillText('Home',W-18,H-sb-25);x.textAlign='left'}};
  st=p;await go(300+used.length*520,k=>p.f=k,k=>k);p.f=1;busy=false;draw();say()}

function home(){trail=[];mode=null;pal=PAL[0].slice();st=sheet({k:'front',i:0,t:'What needs doing?',hands:['fold'],h:1});document.body.style.background=col(0);draw();say()}
async function goBack(){if(busy||!trail.length)return;if(mode){await shut();return}const s=trail.pop();st=s;s.reg=s.dir=s.flap=null;if(s.k==='front'){home();return}s.h=1;s.im=null;draw();say()}

/* fingers */
let d=null;const at=e=>[e.clientX,e.clientY];
function grab(p){const near=(a,r)=>Math.hypot(p[0]-a[0],p[1]-a[1])<r;
  if(has('fold')&&(near([C[0]-30,C[1]-30],st.k==='front'?190:112)))return ()=>folding();
  if(!has('throw'))return null;
  if(p[0]>W-nx-14&&Math.abs(p[1]-ty)<48)return ()=>tearing([W,ty]);
  if((p[0]<nx+14&&Math.abs(p[1]-ny)<46)||p[0]<30&&p[1]>90&&p[1]<yl)return ()=>cutting([0,p[0]<nx+14&&Math.abs(p[1]-ny)<46?ny:p[1]]);
  if(p[0]>W-26&&p[1]>.2*H&&p[1]<yr-120)return ()=>tearing([W,p[1]]);
  return ()=>throwing(p)}
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||busy)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=at(e);hint=0;d={p,t:performance.now(),mk:null,id:e.pointerId};if(st.k==='going'||st.k==='pic'||mode)return;
  if(p[1]<62+sa&&p[0]>W-90)return;if(st.go&&inside(goBox(),p))return;d.mk=grab(p)});
cv.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const p=at(e);d.v=[p[0]-(d.l||d.p)[0],p[1]-(d.l||d.p)[1]];d.l=p;if(!d.m&&Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>7&&d.mk){d.m=mode=d.mk()}if(d.m){d.m.drag(p);frame()}});
const lift=e=>{if(!d||e.pointerId!==d.id)return;const g=d,p=g.l||g.p;d=null;
  if(g.m){const fast=Math.hypot(...(g.v||[0,0]))>9,need=g.m.k==='throw'?.55:g.m.k==='cut'?.42:.34;if(e.type!=='pointercancel'&&(g.m.q>need||(fast&&g.m.q>need*.45)))open(g.m);else shut();return}
  if(Math.hypot(p[0]-g.p[0],p[1]-g.p[1])<10&&e.type!=='pointercancel')tap(g.p)};
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
function tap(p){if(busy)return;
  if(st.k==='going'){if(p[1]>H-130)picture();return}
  if(st.k==='pic'){if(p[1]>H-sb-80&&p[0]>W/2)home();return}
  if(mode){if(p[1]<62+sa&&p[0]>W-90){shut();return}if(mode.rows){const r=mode.rows.find(r=>inside(r.Z,p));if(r)take(r.t);else shut();return}take();return}
  if(p[1]<62+sa&&p[0]>W-90){goBack();return}if(st.go&&inside(goBox(),p)){begin();return}
  const near=(a,r)=>Math.hypot(p[0]-a[0],p[1]-a[1])<r;
  if(st.k==='front'){play('fold');return}
  if(near(C,118))play('fold');else if(p[0]<nx+10&&Math.abs(p[1]-ny)<40)play('cut');else if(p[0]>W-nx-10&&Math.abs(p[1]-ty)<44)play('tear');else if(p[1]>H-sb-62&&p[0]<160)play('throw');else nudge(true)}
function play(k){if(busy||mode)return;const m=k==='cut'?cutting([0,ny]):k==='fold'?folding():k==='tear'?tearing([W,ty]):throwing([W*.4,H*.7]);if(k==='cut')m.Q=[nx,ny-nx*.36];if(k==='tear')m.Q=[W-nx,ty-nx*.36];m.q=.05;open(m)}
/* the same things as buttons, for a keyboard or a screen reader */
function say(){const B=[];if(mode){if(mode.rows)mode.rows.forEach(r=>B.push([r.t,()=>take(r.t)]));else B.push([mode.ans.t,()=>take()]);B.push(['Put it back',shut])}
  else if(st.k==='going')B.push(['Done it',picture]);else if(st.k==='pic')B.push(['Home',home]);else if(st.k==='front')B.push(['Show me some',()=>play('fold')]);
  else{if(st.go)B.push(['Start',begin]);for(const k of ['Cut','Fold','Tear','Throw'])B.push([k,()=>play(k.toLowerCase())]);B.push(['Back',goBack])}
  by.replaceChildren(...B.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;return b}));live.textContent=mode&&mode.ans?mode.ans.sub+' '+mode.ans.t:st.t}

let sa=0,sb=0;
function size(){const a=W,b=H;W=innerWidth;H=innerHeight;if(a===W&&b===H)return;R=Math.min(3,devicePixelRatio||1);cv.width=W*R;cv.height=H*R;const q=document.createElement('div');q.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.append(q);const c=getComputedStyle(q);sa=parseFloat(c.paddingTop)||0;sb=parseFloat(c.paddingBottom)||0;q.remove();small=W>700?24:18;
  yl=H-sb-56;yr=H-sb-26;ny=H*.715;ty=H*.655;nx=Math.min(128,W*.31);C=[W,yr];if(st){mode=null;for(const s of [...trail,st])if(s.L){lay(s)}draw()}}
addEventListener('resize',size);
Promise.all([document.fonts.load('850 40px Jost'),document.fonts.load('600 20px Jost')]).catch(()=>{}).then(()=>{size();home()});
}
