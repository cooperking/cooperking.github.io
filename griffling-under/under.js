{
/* Griffling's own workings, in a page out of sight: what it says, its moods, jobs and steps all come from there */
let W_=null;const ask=f=>{try{return JSON.parse(W_.G(`JSON.stringify((()=>{${f}})()??null)`))}catch(e){return null}};
const Q=JSON.stringify;
/* each mood's sheets, light and dark by turns, and how it moves. tilt: how far off level. pace: how long things take. give: how much they spring. ways: what each sheet can have done to it */
const MOODS={
middle:{c:['#ff5a36','#1c0b45','#ffc81f','#0a37bd','#ff9fd0','#053327'],tilt:1,pace:1,give:1},
playful:{c:['#ff5ab8','#3a0a5e','#ffe600','#a8004f','#7dffcf','#1b1fa6'],tilt:1.45,pace:.95,give:2.3},
curious:{c:['#5fe0d0','#0b3446','#ffe45c','#07545d','#ffb35c','#123c2c'],tilt:1,pace:1,give:.8},
restless:{c:['#ff7a1a','#4a0d05','#ffd21f','#8a1a08','#ffe2a0','#2b1640'],tilt:1.2,pace:.6,give:.7},
serious:{c:['#ffffff','#4a1bb8','#efeafc','#3f12a6','#ffffff','#4a1bb8'],tilt:0,pace:1.05,give:0},
fedup:{c:['#ffb000','#3d0508','#ff8f6b','#6d0a10','#ffc9bd','#1d0c10'],tilt:.8,pace:1,give:.4},
tired:{c:['#8fa2ff','#131a42','#a9b6ff','#1d2760','#b9b4e6','#222e70'],tilt:.45,pace:1.6,give:0}};
const SETS=[['cut','tear','fold','throw'],['hole','mix','fold','copy']],FIRSTSETS={fedup:['cut','tear','fold','throw'],curious:['hole','mix','fold','throw']};
const WAYS={cut:'cut',tear:'tear',fold:'fold',throw:'up',hole:'down',mix:'blend',copy:'many',turn:'turn',shake:'shake',guest:'bring'};
const LABEL={cut:'Cut',tear:'Tear',fold:'Fold',throw:'Throw',hole:'Go close',copy:'Copy',mix:'Blend'};
let mix3=[{id:'middle',w:1}],moodName='Middling',spot=[0,0],talk=0,pal=MOODS.middle.c,tilt=1,pace=1,give=1;
function readMood(){const r=ask('return {l:blend().map(([m,w])=>({id:m.id,w})),n:moodSay(),s:mood,t:tone()}');if(!r)return;mix3=r.l;moodName=r.n;spot=r.s;talk=r.t;
  const q=k=>mix3.reduce((a,m)=>a+MOODS[m.id][k]*m.w,0);tilt=q('tilt');pace=q('pace');give=q('give');
  pal=[0,1,2,3,4,5].map(i=>{let u=(i*.618+.07)%1;for(const m of mix3){if(u<m.w)return MOODS[m.id].c[i];u-=m.w}return MOODS[mix3[0].id].c[i]});pal=readable(pal)}
/* darks are darkened until words on them, and through them, can be read */
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const shade=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
function readable(p){p=[...p];for(const i of [1,3,5]){let n=0;while(n++<24&&(ratio(p[i],p[i-1])<4.6||ratio(p[i],p[(i+1)%6])<4.6))p[i]=shade(p[i],.9)}return p}

let x;const cv=document.getElementById('c'),by=document.getElementById('by'),live=document.getElementById('live'),pen=document.getElementById('pen'),pick=document.getElementById('pick');
x=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let W=0,H=0,R=1,sa=0,sb=0,yl,yr,ny,nx,ty,C,small,st=null,trail=[],busy=false,mode=null,hint=0,seen={},note=null;
let carry=null,ideas=[],dones=[],gone=new Set();
const col=i=>pal[((i%6)+6)%6];
const blendc=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const back=i=>lum(col(i))>.8?blendc(col(i),col(i+1),.2):blendc(col(i),'#ffffff',lum(col(i))<.2?.3:.5);
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const rot=(p,a,o=[0,0])=>{const c=Math.cos(a),s=Math.sin(a),X=p[0]-o[0],Y=p[1]-o[1];return [o[0]+X*c-Y*s,o[1]+X*s+Y*c]};
const half=(P,o,n)=>{const d=p=>(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1],q=[];P.forEach((p,i)=>{const r=P[(i+1)%P.length],a=d(p),b=d(r);if(a>=0)q.push(p);if(a>=0!==b>=0){const k=a/(a-b);q.push([lerp(p[0],r[0],k),lerp(p[1],r[1],k)])}});return q};
const flip=(P,o,n)=>P.map(p=>{const d=(p[0]-o[0])*n[0]+(p[1]-o[1])*n[1];return [p[0]-2*d*n[0],p[1]-2*d*n[1]]});
const inside=(P,p)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const screen=()=>[[0,0],[W,0],[W,H],[0,H]],body=()=>[[0,0],[W,0],[W,yr],[0,yl]];
const round=(c,r)=>Array.from({length:56},(_,i)=>[c[0]+Math.cos(i/56*Math.PI*2)*r,c[1]+Math.sin(i/56*Math.PI*2)*r]);

/* words */
const wght=850;
function font(s,w=wght){x.font=`${w} ${s}px Jost, Arial, sans-serif`;if('letterSpacing' in x)x.letterSpacing=w>800?(-s*.022)+'px':'0px'}
const wide=(t,s,w)=>{font(s,w);return x.measureText(t).width};
function run(P,y0,y1){let a=-1e9,b=1e9;for(let k=0;k<5;k++){const y=lerp(y0,y1,k/4),X=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];if(p[1]>y!==q[1]>y)X.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]))});X.sort((m,n)=>m-n);let best=null;for(let i=0;i+1<X.length;i+=2)if(!best||X[i+1]-X[i]>best[1]-best[0])best=[X[i],X[i+1]];if(!best)return null;a=Math.max(a,best[0]);b=Math.min(b,best[1])}return b>a?[a,b]:null}
function set(P,text,o={}){
  if(P.length<3||!text)return [];const a=o.a||0,q0=P.map(p=>rot(p,-a)),T=Math.min(...q0.map(p=>p[1])),B=Math.max(...q0.map(p=>p[1])),pad=o.pad??22,vt=o.vp??pad*.6,vb=o.vp??pad*.4,w=o.w||wght,lh=o.lh||.95,words=String(text).split(' ').filter(Boolean);
  const at=s=>{const W1=words.map(t=>wide(t,s,w)),sp=wide('n n',s,w)-2*wide('n',s,w),ok=[];
    for(let y=T+vt;y+s*lh<B;y+=Math.max(6,s*.16)){let i=0,Y=y,L=[];while(i<words.length){if(Y+s*lh>B-vb){L=null;break}const r=run(q0,Y,Y+s*lh);if(!r){L=null;break}const l=r[0]+pad,m=r[1]-l-pad;let z=-sp,j=i;while(j<words.length&&z+sp+W1[j]<=m){z+=sp+W1[j];j++}if(j===i){L=null;break}L.push({l,m,z,i,j,y:Y});i=j;Y+=s*lh}if(L){ok.push(L);if(o.top)break}}
    if(!ok.length)return null;const n=Math.min(...ok.map(L=>L.length)),g=ok.filter(L=>L.length===n),L=g[o.top?0:g.length>>1],f=Math.max(...L.map(q=>q.l)),flush=L.every(q=>f+q.z<=q.l+q.m+1);
    const out=[];for(const q of L){let X=flush?f:q.l;for(let k=q.i;k<q.j;k++){const p=rot([X,q.y+s*(lh*.5+.3)],a);out.push({t:words[k],x:p[0],y:p[1],s,a,w,n:W1[k]});X+=W1[k]+sp}}return out};
  for(let s=o.cap||150;s>=(o.min||15);s*=.95){const r=at(s);if(r)return r}
  return at(13)||[]}
function pair(P,big,sm,o={}){const a=o.a||0;if(!sm)return set(P,big,o);const s=small;let best=null;const q0=P.map(p=>rot(p,-a)),T=Math.min(...q0.map(p=>p[1])),B=Math.max(...q0.map(p=>p[1]));
  for(const k of [.82,.76,.7,.63,.56,.5,.44]){const y=lerp(T,B,k),c=rot([0,y],a),n=rot([0,1],a),up=half(P,c,[-n[0],-n[1]]),dn=half(P,c,n);if(up.length<3||dn.length<3)continue;const b=set(up,big,{...o,top:false}),r=set(dn,sm,{a,w:600,lh:1.14,cap:s,min:s*.86,pad:o.pad??22,top:true});if(r.length&&r[0].s>=s*.85&&b.length){const v=b[0].s;if(!best||v>best.v)best={v,b,r}}}
  return best?[...best.b,...best.r]:set(P,big,o)}
function ink(L,c){x.fillStyle=c;for(const q of L){x.save();x.translate(q.x,q.y);x.rotate(q.a);font(q.s,q.w);x.fillText(q.t,0,0);if(q.t.includes('\u00a0bother'))x.fillRect(0,q.s*.17,q.n,q.s*.1);x.restore()}}
function tag(t,px,py,o={}){x.save();x.translate(px,py);x.rotate(o.a||0);font(o.s||18,800);if('letterSpacing' in x)x.letterSpacing='0px';x.textAlign=o.al||'left';x.fillText(t,0,0);x.restore()}
const BAR=()=>st&&st.k==='front'?[['How',W-148],['Yours',W-98]]:[['Back',18],['Home',70],...(st&&/^(job|look)$/.test(st.k)?[['More',W-98]]:[])];
function brand(c){x.fillStyle=c;if(st&&st.k==='front'){font(15,700);if('letterSpacing' in x)x.letterSpacing='0px';let X=18;for(const k of 'GRIFFLING'){x.fillText(k,X,34+sa);X+=x.measureText(k).width+5}}for(const [t,X] of BAR())tag(t,X,35+sa)}
/* the mood disc */
const DISC=()=>[W-28,29+sa];
function wheel(c,r,live_){const A=['playful','curious','restless','serious','fedup','tired'],hue=id=>({playful:'#ff5ab8',curious:'#5fe0d0',restless:'#ff7a1a',serious:'#5b21d9',fedup:'#c81e1e',tired:'#33459e'})[id],n=live_?96:40;
  for(let i=0;i<n;i++){const t=i/n*6,j=Math.floor(t),k=blendc(hue(A[j%6]),hue(A[(j+1)%6]),t-j),a=-i/n*Math.PI*2;x.fillStyle=k;x.beginPath();x.moveTo(c[0],c[1]);x.arc(c[0],c[1],r,a-Math.PI*2/n-.02,a+.02);x.closePath();x.fill()}
  const g=x.createRadialGradient(c[0],c[1],0,c[0],c[1],r);g.addColorStop(0,'#fff');g.addColorStop(.62,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(c[0],c[1],r,0,7);x.fill()}
function disc(){if(mode&&mode.k==='mood'||st.flat&&st.k!=='strips')return;const c=DISC();x.fillStyle='#160a24';x.beginPath();x.arc(c[0],c[1],16.5,0,7);x.fill();wheel(c,13.5)}
/* somebody's in there */
let look=[.1,.2],blinkT=0;
function eyes(c,r,i){const shut=(performance.now()-blinkT)%4200<130;for(const k of [-1,1]){x.fillStyle='#fff';x.beginPath();x.ellipse(c[0]+k*r*1.06,c[1],r,shut?r*.1:r*(k<0?1:.86),0,0,7);x.fill();if(!shut){x.fillStyle='#160a24';x.beginPath();x.arc(c[0]+k*r*1.06+look[0]*r*.5,c[1]+look[1]*r*.5,r*.46,0,7);x.fill()}}}

/* shapes made by hand */
const jag=Array.from({length:120},(_,i)=>((Math.sin(i*127.1+3)*43758.5453)%1)*9);
function rough(a,b,o=0,amp=1){const d=hyp(b[0]-a[0],b[1]-a[1])||1,n=Math.max(3,Math.round(d/15)),N=[-(b[1]-a[1])/d,(b[0]-a[0])/d],q=[];for(let i=0;i<=n;i++){const k=i/n,j=i&&i<n?jag[(i+o)%120]*amp*(i%2?1:-.7):0;q.push([lerp(a[0],b[0],k)+N[0]*j,lerp(a[1],b[1],k)+N[1]*j])}return q}
const rag=(tip,w,y=ty)=>w<1?[[W,y],[W,y],[W,y]]:[...rough([W+6,y-w],tip,0,Math.min(1,w/24)),...rough(tip,[W+6,y+w],47,Math.min(1,w/24)).slice(1)];
const notch=(tip,w)=>[[0,ny-w],tip,[0,ny+w]];
const crease=q=>{const v=[q[0]-C[0],q[1]-C[1]],l=hyp(...v)||1;return {o:[(q[0]+C[0])/2,(q[1]+C[1])/2],n:[v[0]/l,v[1]/l],d:l/2}};
const pulled=(d,t)=>[C[0]-Math.sin(t)*2*d,C[1]-Math.cos(t)*2*d];
const rest0=()=>.62*clamp(tilt,.9,1.15),Q0=()=>pulled(Math.min(74,W*.19),rest0());
const PEEP=()=>[52,ny+2];
const tabOf=s=>{const w=wide(s.tab?s.tab.n:'',17,800)+40;return [[W-w,ty-24],[W+9,ty-24-9*tilt],[W+9,ty+24],[W-w-9*tilt,ty+20]]};

/* a sheet: one colour with its words cut out of it */
function sheet(o){const s={used:0,h:1,...o};lay(s);return s}
const room=s=>{const T=(s.k==='front'&&carry?118:66)+sa;return [[0,T],[W,T],[W,H*.6],[0,H*.6]]};
function lay(s){if(s.k==='strips'||s.k==='going'||s.k==='did'||s.k==='breath'){s.lay&&s.lay();return}
  const sm=s.sub?s.sub+(s.go&&s.why?' Why\u00a0bother?':''):'';s.L=s.k==='typing'?[]:pair(room(s),s.t,sm,{cap:Math.min(W*.27,H*.2,190),pad:W*.05,top:false});s.im=null}
const goBox=()=>{const w=clamp(W*.42,150,230),h=62,y=H*.795,t=7*tilt;return [[20,y],[20+w,y-t],[20+w,y+h-t],[20,y+h]]};
function using(k,f){const X=x;x=k;f();x=X}
function path(k,L){k.beginPath();for(const P of L){P.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.closePath()}}
const fill=(P,c)=>{x.fillStyle=c;path(x,[P]);x.fill()};
function paint(s){if(s.im&&s.pal===pal.join())return s.im;const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const k=c.getContext('2d');k.scale(R,R);k.fillStyle=col(s.i);k.fillRect(0,0,W,H);k.globalCompositeOperation='destination-out';
  const was=st;using(k,()=>{st=s;ink(s.L,'#000');brand('#000');if(s.go){const b=goBox();path(k,[b]);k.fill();k.globalCompositeOperation='source-over';ink(set(b,'Start',{pad:16,cap:44,a:-.03*tilt}),col(s.i));k.globalCompositeOperation='destination-out'}if(s.foot)s.foot()});st=was;s.im=c;s.pal=pal.join();return c}
const shift=(t,f)=>{x.save();if(t){x.translate(t.x||0,t.y||0);if(t.a){x.translate(...t.o);x.rotate(t.a);x.translate(-t.o[0],-t.o[1])}}f();x.restore()};
function part(s,L,t){shift(t,()=>{path(x,L);x.clip('evenodd');x.drawImage(paint(s),0,0,W,H)})}
const moved=(P,t)=>t?P.map(p=>{const q=t.a?rot(p,t.a,t.o):p;return [q[0]+(t.x||0),q[1]+(t.y||0)]}):P;
function bare(L,f){x.save();path(x,[screen(),...L]);x.clip('evenodd');f();x.restore()}
/* what's underneath: a colour, or a photo */
function under(s){x.fillStyle=col(s.i+1);x.fillRect(0,0,W,H);if(s.photo){const p=s.photo,k=Math.max(W/p.width,H/p.height);x.drawImage(p,(W-p.width*k)/2,(H-p.height*k)/2,p.width*k,p.height*k);x.fillStyle=lum(col(s.i))>.3?'rgba(16,8,36,.42)':'rgba(255,255,255,.38)';x.fillRect(0,0,W,H)}}

/* what a sheet can have done to it. every sheet has different edges, and the mood has a say */
function handsFor(n){const top=mix3[0];if(top.id==='tired'&&top.w>.4)return n%2?['hole','fold']:['fold','throw'];const f=FIRSTSETS[top.id];return top.w>.5&&f&&n%2===0?f:SETS[n%2]}
const has=k=>!!(st.hands&&st.hands.includes(k));
const hv=k=>!mode&&hint&&hint[k]||0;
function rest(s,h,skip){const L=[body()],B=body(),on=k=>has(k)&&skip!==k&&h>.02;
  if(on('cut'))L.push(notch([nx*h*(1+hv('cut')*.5),ny-14*h*tilt],23*h));
  if(on('tear'))L.push(rag([W-nx*h*(1+hv('tear')*.5),ty-20*h*tilt],31*h));
  if(on('hole'))L.push(round(PEEP(),31*h*(1+hv('hole')*.35)));
  let fl=null;if(on('fold')){const q=Q0(),z=h*(1+hv('fold')*.4)*(s.k==='front'||s.k==='typing'?1.8:1),c=crease([lerp(C[0],q[0],z),lerp(C[1],q[1],z)]),cut=half(B,c.o,[-c.n[0],-c.n[1]]);L.push(cut);fl=flip(cut,c.o,c.n)}
  return {L,fl}}
function drawRest(s,h,skip,t){const {L,fl}=rest(s,h,skip),on=k=>has(k)&&skip!==k;part(s,L,t);shift(t,()=>{if(fl)fill(fl,back(s.i));
  if(h>.6){x.globalAlpha=(h-.6)/.4;const u=s.photo?col(s.i):col(s.i+2);x.fillStyle=u;if(on('cut'))tag('Cut',10,ny+5);if(on('tear'))tag('Tear',W-12,ty+6,{al:'right'});if(on('fold')&&s.k!=='front'&&s.k!=='typing')tag('Fold',W-12,yr-9,{al:'right'});
    if(on('hole')){x.fillStyle=col(s.i+1);tag('Go close',PEEP()[0]+54,PEEP()[1]+6);if(talk){eyes(PEEP(),12)}}x.globalAlpha=1}})}
function foot(s,h){const u=s.photo?col(s.i):col(s.i+2);
  if(has('copy')&&h>.1){const g=n=>[[0,lerp(H,yl+n*14,h)],[W,lerp(H,yr+n*9,h)],[W,H],[0,H]];fill(g(1),col(s.i+2));fill(g(2),col(s.i+3));x.fillStyle=col(s.i+4);tag('Copy',18,H-sb-13)}
  else if(has('throw')){x.fillStyle=u;tag('Throw',18,H-sb-16)}
  else if(s.k==='front'){x.fillStyle=u;tag('Rather not say',18,H-sb-16)}
  if(has('mix')&&!(mode&&mode.k==='mix')&&h>.1&&s.tab){const P=tabOf(s).map(p=>[p[0]+(1-h)*200-hv('mix')*26,p[1]]);fill(P,col(s.i+3));x.fillStyle=col(s.i+2);tag(s.tab.n,P[0][0]+15,ty+6,{s:17})}}
function strip(s){if(s.k!=='front'||!carry)return;const y=58+sa,P=[[0,y],[W,y-6*tilt],[W,y+44-6*tilt],[0,y+44]];fill(P,col(s.i+2));x.fillStyle=col(s.i+1);const t=carry.t;let q=t;font(17,800);while(x.measureText(q+'…').width>W-100&&q.length>6)q=q.slice(0,-1).trim();tag(q===t?t:q+'…',18,y+27,{s:17});tag('Bin',W-18,y+25,{s:17,al:'right'})}

function draw(){
  x.setTransform(R,0,0,R,0,0);x.globalAlpha=1;const s=st;if(!s)return;
  if(s.draw){s.draw();disc();drawNote();return}
  const m=mode;if(m&&m.draw){m.draw(s);drawNote();return}
  under(s);const u=s.photo?col(s.i):col(s.i+2);
  if(!m){const d=hv('throw')||hv('copy');if(has('copy'))foot(s,s.h);drawRest(s,s.h,null,d?{x:0,y:-d*22,a:-d*.02*tilt,o:[W,H]}:null);if(!has('copy'))foot(s,s.h);else if(s.tab&&has('mix')){const k=s.hands;s.hands=k.filter(q=>q!=='copy');foot(s,s.h);s.hands=k}
    if(s.k==='front'||s.k==='typing'){x.fillStyle=u;const l=s.k==='typing'?['That’s','the one']:['Show me','some'];if(s.h>.6){tag(l[0],W-16,yr-32,{s:21,al:'right'});tag(l[1],W-16,yr-10,{s:21,al:'right'})}strip(s)}disc();drawNote();return}
  const S=m.parts();
  if(m.bands)m.bands();
  bare(S.map(p=>moved(p.P,p.t)),()=>{if(m.A)ink(m.A,u);if(m.B)ink(m.B,m.bc||u);if(m.face)eyes(m.face,W*.055);if(/^(tear|throw|turn|shake|hole|mix|guest)$/.test(m.k)&&m.bar!==false)brand(u)});
  if(m.live){if(m.k!=='throw'&&!has('copy')&&!has('mix'))bare(S.map(p=>moved(p.P,p.t)),()=>{x.fillStyle=u;if(has('throw'))tag('Throw',18,H-sb-16)});m.live(s,1-clamp(m.q*4,0,1))}
  else{for(const p of S)part(s,[p.P],p.t);if(m.top)m.top(s);openTags(m,s)}
  disc();drawNote()}
function drawNote(){if(!note)return;const k=clamp(Math.min(note.t/180,(note.for-note.t)/260),0,1),w=wide(note.s,18,800)+44,y=H-sb-lerp(0,112,k);x.fillStyle='#160a24';x.fillRect(16,y,w,50);x.fillStyle='#fff';tag(note.s,38,y+31)}
function tell(s){const n=note={s,t:0,for:1700},a=performance.now(),g=()=>{if(note!==n)return;n.t=performance.now()-a;if(n.t>n.for)note=null;draw();if(note)requestAnimationFrame(g)};g();live.textContent=s}

/* movement */
let tick=0;const frame=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;draw()})};
const out=k=>1-Math.pow(1-k,3),soft=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,over=k=>{const c=1.05*give;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function go(ms,f,e=out){ms*=pace;return new Promise(r=>{if(calm.matches)ms=1;const t=performance.now(),g=n=>{const k=clamp((n-t)/ms,0,1);f(e(k));draw();k<1?requestAnimationFrame(g):r()};requestAnimationFrame(g)})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ask Griffling what's underneath */
function next(k,thing){for(let i=0;i<4;i++){const r=next1(k,thing);if(r.picks||thing!==undefined||r.t!==st.t&&!trail.some(s=>s.t===r.t)||i===3)return r}}
function next1(k,thing){const w=WAYS[k],was=st.was,r=ask(`found(${Q(w)},${Q(thing!==undefined?{thing}:{})},undefined,${was?Q(was):'undefined'});const o=S.sc;return {see:o.see,act:o.act,m:o.m,picks:o.picks,rows:o.rows,rowsP:o.rowsP,add:o.add,say:o.say,why:o.act?whyText(o.act,o.wo):[]}`)||{see:'',act:'Do the first minute of it',m:1,why:[]};
  const so=[...(was&&was.so||[]),{w}],one=(t,m,rows,full)=>({t,full:full||t,sub:r.see||'',m:m||5,say:r.say||'',why:r.why&&r.why.length?r.why:ask(`return whyText(${Q(t)})`)||[],was:{act:full||t,see:r.see,m:m||5,so,rows,add:t!==full?t:undefined}});
  if(r.picks)return {picks:r.picks.map((p,i)=>one(p[0],p[1],r.rowsP&&r.rowsP[i],p[2])),see:r.see,say:r.say};return one(r.act,r.m,r.rows)}
const shorter=a=>a&&a.was&&a.was.add&&a.t.length>95?a.was.add:a.t;
function region(m){if(m.k==='cut'){const g=m.gap/2,n=[-Math.sin(m.a),Math.cos(m.a)],a=[m.o[0]-n[0]*g,m.o[1]-n[1]*g],b=[m.o[0]+n[0]*g,m.o[1]+n[1]*g];return half(half(screen(),a,n),b,[-n[0],-n[1]])}
  if(m.k==='fold'){const c=crease(m.end);return half(half(screen(),c.o,[-c.n[0],-c.n[1]]),[0,H-sb-38],[0,-1])}
  if(m.k==='tear')return half(half(screen(),[W,ty-12],[Math.sin(m.a),-Math.cos(m.a)]),[0,58+sa],[0,1]);return room({go:1})}
function answer(m,thing){const got=st.got||(st.got={});m.ans=got[m.k]||(got[m.k]=next(m.k,thing));if(m.ans.picks){if(m.k==='cut'){m.rows=cutRows(m);m.A=m.rows[0].L;m.B=m.rows[1].L;m.bc=col(st.i+2);return}m.ans=m.ans.picks[0]}
  const a=m.k==='cut'?m.a:m.k==='fold'?Math.atan2(crease(m.end).n[0],-crease(m.end).n[1]):m.k==='tear'?m.a:0,eye=talk&&/^(cut|fold|tear)$/.test(m.k);m.A=pair(region(m),shorter(m.ans),eye&&m.k==='fold'?'':talk&&m.ans.say?m.ans.say:m.ans.sub,{a,cap:Math.min(W*.19,H*.13,120),pad:W>700?40:20});
  if(eye)m.face=m.k==='tear'?[W-76,96+sa]:m.k==='fold'?[W-60,H-sb-46]:[W-70,H*.5]}
/* the two halves of a cut, each somewhere to start */
function cutRows(m){const P=region(m),n=[-Math.sin(m.a),Math.cos(m.a)],up=half(P,m.o,[-n[0],-n[1]]),dn=half(P,m.o,n),o={a:m.a,cap:Math.min(W*.13,H*.085,84),pad:W>700?40:20};return m.ans.picks.map((p,i)=>({ans:p,Z:i?dn:up,i:st.i+(i?3:1),L:set(i?dn:up,shorter(p),o)}))}

const drawFold=(s,h)=>{const r=rest(s,h,mode.k);if(r.fl&&mode.k!=='fold')fill(r.fl,back(s.i))};
function cutting(S){const m={k:'cut',q:0,S,Q:[nx,S[1]-14*tilt],parts:()=>m.g?m.two():[{P:body()}],
  live(s,h){const L=rest(s,h,'cut').L,w=Math.min(34,16+m.q*40);L.push([[0,S[1]-w],m.Q,[0,S[1]+w]]);part(s,L);drawFold(s,h)},
  drag(p){m.Q=[Math.max(40,p[0]),p[1]];m.q=(m.Q[0]-S[0])/W},
  async finish(){const lim=(W>700?.16:.38)*Math.min(1.25,tilt);m.a=clamp(Math.atan2(m.Q[1]-S[1],m.Q[0]-S[0]),-lim,lim);const end=[W,S[1]+Math.tan(m.a)*W],f=[...m.Q];await go(190,k=>{m.Q=[lerp(f[0],end[0],k),lerp(f[1],end[1],k)];m.q=1});
    m.o=[W/2,(S[1]+end[1])/2];const n=[-Math.sin(m.a),Math.cos(m.a)],B=[[0,-H],[W,-H],[W,yr],[0,yl]];m.up=half(B,m.o,[-n[0],-n[1]]);m.dn=half(B,m.o,n);const mid=m.o[1]-H*.5;m.ctr=-mid;m.o=[W/2,H*.5];m.gap=Math.min(H*.6,W>700?430:470);answer(m);if(!m.rows){m.gap=Math.min(H*.42,W>700?360:330);m.A=null;const t=m.ans;m.A=pair(region(m),shorter(t),talk&&t.say?t.say:t.sub,{a:m.a,cap:Math.min(W*.19,H*.13,120),pad:W>700?40:20})}m.live=null;m.g=.001;
    if(m.rows)m.bands=m.bands0=()=>{fill(half(screen(),m.o,n),col(st.i+3));if(ratio(col(st.i+1),col(st.i+3))<1.35)fill([[-9,-4],[W+9,-4],[W+9,4],[-9,4]].map(q=>{const z=rot([q[0]-W/2,q[1]],m.a);return [z[0]+m.o[0],z[1]+m.o[1]]}),col(st.i))};
    m.two=()=>{const v=m.gap/2/Math.cos(m.a),f=(m.off||0)*H*.9;return [{P:m.up,t:{x:0,y:(m.ctr-v)*m.g-f}},{P:m.dn,t:{x:0,y:(m.ctr+v)*m.g+f}}]};
    await go(620,k=>m.g=Math.max(.001,k),over)},
  async undo(){m.open=0;if(m.g){const f=m.g;await go(380,k=>m.g=Math.max(.001,f*(1-k)))}else{const f=m.Q;await go(220,k=>{m.Q=[lerp(f[0],20,k),lerp(f[1],S[1],k)];m.q=Math.abs(m.Q[0]-S[0])/W})}}};return m}
function folding(){const m={k:'fold',q:0,Q:st.k==='front'||st.k==='typing'?pulled(Math.min(74,W*.19)*1.8,rest0()):Q0(),
  geo(){const c=crease(m.Q),B=body(),keep=half(B,c.o,c.n),cut=half(B,c.o,[-c.n[0],-c.n[1]]);return {keep,fl:flip(cut,c.o,c.n),c}},
  slide:()=>m.off?{x:-m.off*W*.9,y:-m.off*H*.9}:null,parts:()=>{const k=m.geo().keep;return k.length>2?[{P:k,t:m.slide()}]:[]},
  live(s,h){const g=m.geo(),r=rest(s,h,'fold');part(s,[g.keep,...r.L.slice(1)]);fill(g.fl,back(s.i))},
  top(s){const g=m.geo();if(g.fl.length>2)shift(m.slide(),()=>fill(g.fl,back(s.i)))},
  drag(p){m.Q=[Math.min(p[0],C[0]-6),Math.min(p[1],C[1]-6)];m.q=crease(m.Q).d/(H*.3)-.3},
  async finish(){const v=crease(m.Q),T=clamp(tilt,0,1.15),t=clamp(Math.atan2(-v.n[0],-v.n[1]),(W>700?.16:.24)*T,(W>700?.4:.62)*T),f=m.Q;
    if(st.k!=='front'&&v.d>hyp(W,H)*.43){m.k='turn';m.live=null;m.end=pulled(hyp(W,H)*1.15,t);answer(m);await go(620,k=>m.Q=[lerp(f[0],m.end[0],k),lerp(f[1],m.end[1],k)],soft);return}
    m.end=pulled(st.k==='front'?H*.5:clamp(v.d,H*.38,H*.46),t);if(st.k==='front')m.list();else answer(m);m.live=null;await go(560,k=>{m.Q=[lerp(f[0],m.end[0],k),lerp(f[1],m.end[1],k)]},over)},
  async undo(){m.open=0;const f=m.Q,q=st.k==='front'?pulled(Math.min(74,W*.19)*1.8,rest0()):Q0();await go(320,k=>m.Q=[lerp(f[0],q[0],k),lerp(f[1],q[1],k)])},
  list(){const c=crease(m.end),a=Math.atan2(c.n[0],-c.n[1]),P=half(screen(),c.o,[-c.n[0],-c.n[1]]),o=k=>[c.o[0]-c.n[0]*k,c.o[1]-c.n[1]*k],cutb=(d,e)=>half(half(P,o(d),[-c.n[0],-c.n[1]]),o(e),c.n);
    const three=some(3);m.rows=three.map((t,i)=>{const Z=cutb(H*[.03,.17,.285][i],H*[.17,.285,.385][i]);return {t,Z,i:st.i+1,L:set(Z,t.replace(/ /g,'\u00a0'),{a,cap:Math.min(W*.2,H*.1,84),pad:18})}});const Z=cutb(H*.395,H*.455);m.rows.push({more:1,t:'More of them',Z,i:st.i+1,L:set(Z,'More\u00a0of\u00a0them',{a,cap:19,pad:14,w:800})});m.A=m.rows.flatMap(r=>r.L)}};return m}
function tearing(S){const m={k:'tear',q:0,Q:[W-nx,ty-16],parts:()=>m.live?[{P:body()}]:[{P:m.dn,t:{y:(m.off||0)*H}},...(m.gone?[]:[{P:m.up,t:m.fly}])],
  live(s,h){const r=rest(s,h,'tear');part(s,[...r.L,rag(m.Q,Math.min(40,20+m.q*44),S[1])]);drawFold(s,h)},
  drag(p){m.Q=[Math.min(W-40,p[0]),p[1]];m.q=(W-m.Q[0])/W},
  async finish(){const T=Math.min(1.2,tilt),lim=(W>700?.15:.42)*T;m.a=clamp(Math.atan2(S[1]-m.Q[1],W-m.Q[0]),Math.min(lim,(W>700?.04:.16)*T),lim);const e=[0,S[1]-Math.tan(m.a)*W],f=[...m.Q];answer(m);await go(200,k=>{m.Q=[lerp(f[0],-4,k),lerp(f[1],e[1],k)];m.q=1});
    const E=rough([-4,e[1]],[W+4,S[1]],11);m.up=[[-4,-4],[W+4,-4],...[...E].reverse()];m.dn=[...E,[W+4,yr],[-4,yl]];m.live0=m.live;m.live=null;await go(520,k=>m.fly={x:k*W*.5,y:-k*H*1.05,a:k*.55,o:[W,S[1]]},k=>k*k);m.gone=true;draw()},
  async undo(){m.open=0;if(!m.live){m.gone=false;await go(420,k=>m.fly={x:(1-k)*W*.5,y:-(1-k)*H*1.05,a:(1-k)*.55,o:[W,S[1]]});m.live=m.live0}const f=m.Q;await go(300,k=>{m.Q=[lerp(f[0],W-nx,k),lerp(f[1],ty-16,k)];m.q=(W-m.Q[0])/W})}};return m}
function throwing(S){let px=S[0],dir=0;const m={k:'throw',q:0,t:{x:0,y:0,a:0,o:S},turns:0,parts:()=>m.slabs?m.slabs:[{P:body(),t:m.t}],
  live(s){if(has('copy'))foot(s,1);drawRest(s,1,null,m.t)},
  drag(p){const dx=p[0]-S[0],dy=p[1]-S[1],e=p[0]-px;if(Math.abs(e)>16){const n=Math.sign(e);if(dir&&n!==dir)m.turns++;dir=n;px=p[0]}m.t={x:dx,y:dy,a:clamp(dx*.0011*(S[1]>H/2?-1:1),-.5,.5),o:S};m.q=hyp(dx,dy)/(Math.min(W,H)*.5);m.v=[dx,dy];if(m.turns>3&&m.k==='throw'){m.k='shake';m.A=null}else if(!m.A&&m.k==='throw')answer(m)},
  async finish(){const f={...m.t};if(m.k==='shake'){answer(m);await go(160,k=>m.t={x:f.x*(1-k),y:f.y*(1-k),a:f.a*(1-k),o:f.o});m.live=null;const B=body(),y=[0,.2,.38,.57,.78,1.01].map(k=>k*yl),lean=18*tilt,cutl=i=>[[0,y[i]+(i%2?lean:-lean)],[W,y[i]+(i%2?-lean:lean)]],P=[0,1,2,3,4].map(i=>{const a=i?cutl(i):[[0,0],[W,0]],b=i<4?cutl(i+1):[[0,yl],[W,yr]];return [a[0],a[1],b[1],b[0]]});
      await go(760,k=>m.slabs=P.map((p,i)=>{const q=clamp(k*1.5-(4-i)*.11,0,1);return {P:p,t:{x:(i%2?1:-1)*q*q*W*.16,y:q*q*H*1.25,a:(i%2?1:-1)*q*.5*(tilt?1:0),o:[W/2,(y[i]+y[i+1])/2]}}}),k=>k);m.slabs=[];return}
    if(!m.A)answer(m);const v=m.v||[W*.35*tilt,-H*.6],l=hyp(...v)||1,far=hyp(W,H)*1.25;await go(430,k=>m.t={x:f.x+v[0]/l*far*k,y:f.y+v[1]/l*far*k,a:f.a+(f.a<0?-1:1)*k*.8*Math.min(1,tilt),o:f.o},k=>k*(.5+.5*k));m.dir=[v[0]/l,v[1]/l]},
  async undo(){const f={...m.t};await go(360,k=>m.t={x:f.x*(1-k),y:f.y*(1-k),a:f.a*(1-k),o:f.o},over)}};return m}
/* go close: a hole opens under a finger */
function closing(S){const m={k:'hole',q:0,r:has('hole')&&hyp(S[0]-PEEP()[0],S[1]-PEEP()[1])<60?31:4,S,parts:()=>[{P:body()}],
  live(s,h){const g=rest(s,h,has('hole')?'hole':null);x.save();path(x,[screen(),round(S,m.r)]);x.clip('evenodd');part(s,g.L);if(g.fl)fill(g.fl,back(s.i));x.restore();bare2(round(S,m.r),()=>{if(m.A)ink(m.A,s.photo?col(s.i):col(s.i+2));if(talk&&m.q<.5)eyes(S,Math.min(m.r*.36,W*.07))})},bar:false,
  drag(){},grow(ms){m.r=lerp(has('hole')?31:4,W*.3,clamp(ms/900,0,1));m.q=ms/900},
  async finish(){answer(m);const f=m.r,far=hyp(Math.max(S[0],W-S[0]),Math.max(S[1],H-S[1]))+10;await go(620,k=>{m.r=lerp(f,far,k);m.q=1},soft)},
  async undo(){const f=m.r;await go(240,k=>{m.r=lerp(f,has('hole')?31:1,k);m.q=(1-k)*.2})}};return m}
const bare2=(P,f)=>{x.save();path(x,[P]);x.clip();f();x.restore()};
/* blend: another sheet goes over this one, and they're one colour where they meet */
function mixing(S){const m={k:'mix',q:0,d:[0,0],P0:tabOf(st),parts:()=>[{P:body()}],bar:false,
  poly(){const k=clamp(m.q,0,1),p=m.P0,g=[[-20,H*.1],[W+20,H*.06],[W+20,H*.94],[-20,H*.98]];return p.map((q,i)=>[lerp(q[0]+m.d[0],g[i][0],m.g||0),lerp(q[1]+m.d[1],g[i][1],m.g||0)])},
  live(s,h){if(has('copy')){const k=s.hands;s.hands=k.filter(q=>q!=='mix');foot(s,h);s.hands=k}drawRest(s,h,'mix');const P=m.poly();x.save();x.globalCompositeOperation='multiply';fill(P,lum(col(s.i+2))>.2?col(s.i+2):back(s.i+2));x.restore();
    if(m.w){const X=lerp(-60,W+60,m.w);bare2([[0,0],[X+50*tilt,0],[X-50*tilt,H],[0,H]],()=>{x.fillStyle=col(s.i+1);x.fillRect(0,0,W,H);ink(m.A,col(s.i+2));brand(col(s.i+2))})}else if(!m.g){x.fillStyle='#160a24';tag(s.tab.n,P[0][0]+15,(P[0][1]+P[3][1])/2+6,{s:17})}},
  drag(p){m.d=[p[0]-S[0],p[1]-S[1]];m.q=hyp(...m.d)/(W*.5)},
  async finish(){answer(m,st.tab.i);await go(380,k=>m.g=k);await wait(120*pace);await go(420,k=>m.w=k,soft)},
  async undo(){const f=m.d;await go(300,k=>{m.d=[f[0]*(1-k),f[1]*(1-k)];m.q=(1-k)*.3},over)}};return m}
/* left alone, somebody turns up */
function visiting(){const m={k:'guest',q:0,parts:()=>[{P:body()}],bar:false,x:1,
  live(s){if(has('copy'))foot(s,1);drawRest(s,1,null);if(!has('copy'))foot(s,1);const dx=-m.x*W,y=H*.34,P=[[dx,y],[dx+W*.93,y-22*tilt],[dx+W*.88,H*.83-22*tilt],[dx,H*.83]];m.Z=P;fill(P,col(s.i+3));x.save();path(x,[P]);x.clip();ink(m.A.map(q=>({...q,x:q.x+dx})),col(s.i+2));if(talk)eyes([dx+W*.72,y+34],W*.05);x.restore()}};
  {const got=st.got||(st.got={});m.ans=got.guest||(got.guest=next('guest'))}if(m.ans.picks)m.ans=m.ans.picks[0];const y=H*.34;m.A=pair([[0,y+(talk?44:8)],[W*.9,y-14*tilt+(talk?44:8)],[W*.86,H*.82-20*tilt],[0,H*.82]],shorter(m.ans),m.ans.sub,{cap:46,pad:20});m.q=0;return m}

/* the mood disc, under the sheet: the colours, the angles, the pace and what's said change while it's moved */
const MN=['Playful','Curious','Restless','Serious','Fed up','Tired'];
function mooding(){const m={k:'mood',p:0,parts:()=>[],
  lay(){m.c=[W/2,H-sb-Math.min(H*.25,215)];m.r=Math.min(W*.27,H*.15,132);m.top=m.c[1]-m.r-78},
  draw(s){if(s.draw)s.draw();else{under(s)}const Y=lerp(H+30,m.top,m.p),t=26*tilt;
    if(!s.draw){const hs=s.hands;s.hands=[];const P=[[0,0],[W,0],[W,Math.min(yr,Y-t)],[0,Math.min(yl,Y+t*.4)]];part(s,[P]);s.hands=hs}
    const u=s.i+1;fill([[0,Y+t*.4],[W,Y-t],[W,H],[0,H]],col(u));const c=col(u+1),dy=Y-m.top,cc=[m.c[0],m.c[1]+dy];x.fillStyle=c;tag(moodName,18,Y+44,{s:clamp(W*.064,22,34)});
    x.fillStyle='#160a24';x.beginPath();x.arc(cc[0],cc[1],m.r+5,0,7);x.fill();wheel(cc,m.r,1);const q=[cc[0]+spot[0]*m.r,cc[1]-spot[1]*m.r];eyes([q[0],q[1]],15);
    MN.forEach((n,i)=>{const a=i*Math.PI/3,X=cc[0]+Math.cos(a)*(m.r+15),Y2=cc[1]-Math.sin(a)*(m.r+17)+6;x.fillStyle=c;tag(n,X,Y2,{s:17,al:i===0||i===1||i===5?'left':'right'})});
    x.fillStyle=c;tag('Back to the middle',18,H-sb-18+dy);tag('Done',W-18,H-sb-18+dy,{al:'right'})},
  at(p){let X=(p[0]-m.c[0])/m.r,Y=-(p[1]-m.c[1])/m.r;const r=hyp(X,Y);if(r>1){X/=r;Y/=r}m.to(X,Y)},
  to(X,Y){ask(`setMood(${X.toFixed(3)},${Y.toFixed(3)})`);remood();draw()},
  tap(p){if(p[1]>H-sb-52){if(p[0]>W/2)m.shut();else m.to(0,0);return}if(hyp(p[0]-m.c[0],p[1]-m.c[1])<m.r+10){m.at(p);return}for(let i=0;i<6;i++){const a=i*Math.PI/3,X=m.c[0]+Math.cos(a)*(m.r+50),Y=m.c[1]-Math.sin(a)*(m.r+20);if(hyp((p[0]-X)*.6,p[1]-Y)<34){m.to(Math.cos(a)*.86,Math.sin(a)*.86);return}}if(p[1]<m.top)m.shut()},
  async open(){busy=true;mode=m;m.lay();await go(420,k=>m.p=k,over);busy=false;say()},
  async shut(){busy=true;await go(320,k=>m.p=1-k);mode=null;if(st.hands&&st.hands.length&&st.k!=='front')st.hands=handsFor(st.used);busy=false;draw();say()}};return m}
function remood(){readMood();for(const s of [st,...trail])if(s){s.im=null;s.got=null;shape();lay(s)}document.body.style.background=col(st.i);pen.style.color=col(st.i+1)}
function shape(){const q=30*tilt;yl=H-sb-54-q*.45;yr=H-sb-54+q*.55;ny=H*.715;ty=H*.655;nx=Math.min(128,W*.31);C=[W,yr]}

/* everything else a sheet can do, in the drawer behind it */
function drawer(){const s=st,l=[['Save this',()=>{ideas.unshift(s.t);tell('Saved')}],['All the steps',steps],['Too big',tiny],['Later',later],['Use a photo',()=>pick.click()],['Ask Claude',claude]].filter(r=>s.k==='job'?r[0]!=='Save this':true);
  const m={k:'more',p:0,parts:()=>[],lay(){m.h=Math.min(54,H*.075);m.D=62+sa+l.length*m.h+14},
  draw(s){under(s);const D=m.D*m.p,c=s.photo?col(s.i):col(s.i+2);x.fillStyle=c;brand(c);l.forEach(([t],i)=>tag(t,18,62+sa+m.h*(i+.66),{s:clamp(m.h*.6,24,32)}));const t={x:0,y:D},hs=s.hands;x.save();x.beginPath();x.moveTo(0,D+(D?10*tilt:0));x.lineTo(W,D-(D?10*tilt:0));x.lineTo(W,H);x.lineTo(0,H);x.clip();s.hands=[];drawRest(s,0,null,t);s.hands=hs;x.restore();disc()},
  tap(p){const i=Math.floor((p[1]-62-sa)/m.h);if(p[1]>m.D||i<0||i>=l.length)return m.shut();m.shut().then(l[i][1])},
  async open(){busy=true;mode=m;m.lay();await go(420,k=>m.p=k,over);busy=false;say()},async shut(){busy=true;await go(260,k=>m.p=1-k);mode=null;busy=false;draw();say()},items:l};return m}

/* a screen of strips, each one to press. some can be pulled off to the side */
function strips(o){const s={k:'strips',hands:[],flat:1,p:1,...o,lay(){const T=(s.title?clamp(H*.13,92,120):60)+sa,F=s.foot?56+sb:sb,n=s.rows.length,h=Math.max(s.min||54,(H-T-F)/Math.max(1,Math.min(n,s.most||9))),g=12*tilt;s.H=T+h*n+F;s.y=clamp(s.y||0,Math.min(0,H-s.H),0);s.rows.forEach((r,i)=>{const a=T+h*i,b=a+h,k=i%2?1:-1;r.P=[[0,a+(i?k*g:0)],[W,a-(i?k*g:0)],[W,b+k*g+1],[0,b-k*g+1]];const w=r.end?wide(r.end,18,800)+34:0;r.L=set([[0,a+g],[W-w,a+g],[W-w,b-g],[0,b-g]],r.t,{cap:Math.min(W*.13,h*.6,64),pad:20,min:17,lh:1,vp:1});r.c=s.i+2+i;r.mid=(a+b)/2});s.T=T;s.F=F;s.tl=s.title?set([[0,50+sa],[W,50+sa],[W,T-6],[0,T-6]],s.title,{cap:clamp(W*.09,26,44),pad:20}):[]},
  draw(){x.fillStyle=col(s.i+1);x.fillRect(0,0,W,H);ink(s.tl,col(s.i+2));x.save();x.beginPath();x.rect(0,s.T-14,W,H-s.T-s.F+14);x.clip();x.translate(0,s.y||0);s.rows.forEach((r,i)=>{const off=(1-clamp(s.p*1.5-i*.06,0,1))*(i%2?1:-1)*W*1.1+(r.dx||0);if(r.off)return;x.save();x.translate(off,0);let c=r.c;if(((c-s.i-1)%6+6)%6===0)c+=2;fill(r.P,col(c));ink(r.L,col(c+1));if(r.end){x.fillStyle=col(c+1);tag(r.end,W-18,r.mid+6,{al:'right'})}x.restore()});x.restore();x.fillStyle=col(s.i+1);x.fillRect(0,0,W,48+sa);brand(col(s.i+2));if(s.foot){fill([[0,H-s.F+6*tilt],[W,H-s.F-6*tilt],[W,H],[0,H]],col(s.i+1));x.fillStyle=col(s.i+2);tag(s.foot[0],18,H-sb-18)}},
  tap(p){if(s.foot&&p[1]>H-s.F)return s.foot[1]();const q=[p[0],p[1]-(s.y||0)],r=s.rows.find(r=>!r.off&&inside(r.P,q));if(!r)return;if(r.end&&r.bin&&p[0]>W-80)return r.bin(r);if(r.go)r.go(r)}};return s}
async function to(s,keepTrail){busy=true;if(!keepTrail&&st)trail.push(st);mode=null;st=s;shape();lay(s);document.body.style.background=col(s.i);if(s.k==='strips'){s.p=0;await go(520,k=>s.p=k,k=>k);s.p=1}else if(s.h===0){draw();await go(520,k=>s.h=k,over);s.h=1}busy=false;draw();say();idle()}

/* the pages */
const some=n=>{const mine=ask('return mineJobs.filter(m=>m.t.length<34).map(m=>m.t)')||[],l=ask('return mix(CROWD).map(c=>c[1]).filter(t=>t.length<24)')||['Clean the kitchen'];return [...mine.filter(t=>!gone.has(t)).slice(0,1),...l].slice(0,n)};
function front(){const l=ask('return S.text&&0');return sheet({k:'front',i:mix3[0].id==='tired'&&mix3[0].w>.4?1:0,t:'What needs doing?',hands:['fold']})}
function home(){trail=[];mode=null;pen.hidden=true;st=null;st=front();shape();lay(st);document.body.style.background=col(st.i);draw();say();idle()}
function jobSheet(t,i,anon){ask(anon?'openAnon()':`open_(${Q(t)})`);const s=sheet({k:'job',i,t:anon?'The thing you’re not saying':t,job:t,anon,h:0,hands:handsFor(0)});
  tabFor(s);return s}
function tabFor(s){if(!s.hands.includes('mix'))return;const l=ask('const A=askSet(),b=someBits([]);return (b.length?b:[0]).map(i=>({i,n:A[i][1]}))')||[];const q=l.filter(z=>z.n&&z.n.length<20);if(q.length)s.tab=q[0];else s.hands=s.hands.map(k=>k==='mix'?'tear':k)}
function lookSheet(a,i,used){const s=sheet({k:'look',i,t:a.full.length>120?a.t:a.full,sub:a.sub,min:a.m,why:a.why,was:a.was,job:st.job||'',go:1,h:0,used,hands:handsFor(used)});tabFor(s);return s}
async function pickJob(t,anon){if(mode&&mode.rows){await take(mode.rows.find(r=>r.t===t));return}const first=!ask('return !!begunToday()');await to(jobSheet(t,(st?st.i:0)+1,anon));breatheFirst()}
/* before the first thing: in for four, out for six, as long as you like */
function breatheFirst(){const b=ask('return M().breaths');if(!b||seen.breath){if(!seen.nudge)nudge();return}seen.breath=1;const s=st;breathing(s)}
function breathing(s){const b={k:'breath',i:s.i,hands:[],flat:1,t0:performance.now(),t:'Breathe in',draw(){const T=(performance.now()-b.t0)/1000%10,inn=T<4,k=inn?soft(T/4):1-soft((T-4)/6),g=lerp(H*.1,H*.5,k),a=-.22*tilt,o=[W/2,H*.46],n=[-Math.sin(a),Math.cos(a)];b.t=inn?'Breathe in':'Breathe out';x.fillStyle=col(b.i+1);x.fillRect(0,0,W,H);const u=half(screen(),[o[0]-n[0]*g/2,o[1]-n[1]*g/2],[-n[0],-n[1]]),d=half(screen(),[o[0]+n[0]*g/2,o[1]+n[1]*g/2],n);fill(u,col(b.i));fill(d,col(b.i));const sz=clamp(W*.11,34,70);font(sz);x.save();x.translate(o[0],o[1]);x.rotate(a);x.globalAlpha=clamp(Math.min(inn?T:T-4,inn?4-T:10-T)*3,0,1);x.fillStyle=col(b.i+2);x.textAlign='center';font(sz);x.fillText(b.t,0,sz*.3);x.restore();x.fillStyle=col(b.i+1);tag('The first bit is the hard bit.',20,sa+40,{s:19});tag('As long as you like.',20,H-sb-22);tag('I’m ready',W-20,H-sb-22,{al:'right',s:24})},tap(){st=s;b.stop=1;draw();say();idle();nudge()}};st=b;say();const g=()=>{if(st!==b)return;if(!mode)draw();requestAnimationFrame(g)};g()}
function steps(){const r=ask(`const l=(S.made&&S.made.job===S.text?S.made.rows:undone().map(ver));return l.slice(0,9).map(v=>({t:textOf(v),m:v.m,why:whyText(textOf(v),v.wo)}))`)||[],s=st;to(strips({i:s.i,title:'Any one of these',min:94,job:s.job,rows:r.map(v=>({t:v.t,end:v.m+' min',go:()=>to(lookSheet({t:v.t,full:v.t,sub:v.why[0]||'',m:v.m,why:v.why.slice(1),was:{act:v.t,see:'',m:v.m,so:[],rows:undefined}},s.i+2,s.used+1))}))}))}
function tiny(){const r=ask('const l=moves();return mix(Array.isArray(l)?l:[]).map(m=>Array.isArray(m)?m[0]:m.a||m)[0]'),t=typeof r==='string'?r:'Stand where it is for a minute';to(lookSheet({t,full:t,sub:'That’s all of it, for now.',m:1,why:ask(`return whyText(${Q(t)})`)||[],was:{act:t,see:'',m:1,so:[]}},st.i+1,st.used+1))}
function later(){const s=st;to(strips({i:s.i,title:'When?',job:s.job,rows:(ask('return MOMENTS')||[]).map(t=>({t,go:()=>{const q=(ask(`return momentOf(${Q(t)})`)||t)+': '+s.t[0].toLowerCase()+s.t.slice(1);carry={t:q,s};to(sheet({k:'note',i:s.i+3,t:q,sub:'Nothing’s going to remind you. It’ll be on the first page.',hands:[],h:0}))}}))}))}
function claude(){to(sheet({k:'note',i:st.i+1,t:'Which way should it go?',sub:'You’d type it here. Your Claude looks at the job in the mood you’ve picked, and what it finds goes underneath. It isn’t connected in this demo.',hands:[],h:0}))}
const HOW={Cut:['Pull the slit','Pull the slit across, as far as you like. It lands at the angle you cut.'],Tear:['Pull the ragged edge','Pull the ragged edge across.'],Fold:['Pull the corner','Pull the corner.'],'Turn over':['Pull the corner right over','Pull the corner all the way.'],'Go close':['Press the hole','Press the hole, or hold your finger anywhere.'],Throw:['Flick it away','Flick the sheet away.'],Shake:['Hold it and shake','Hold the sheet and shake it.'],Copy:['Press the stack','Press the stack at the bottom, or tap four times.'],Blend:['Pull the other sheet over','Pull the other sheet over this one.'],'Leave it':['Don’t touch it','Don’t touch it. Somebody turns up.']};
function how(){const s=st;to(strips({i:s.i,title:'Ten ways in',most:10,min:58,rows:Object.keys(HOW).map(a=>({t:a,end:HOW[a][0],go:()=>to(sheet({k:'note',i:s.i+2,t:a,sub:HOW[a][1],hands:[],h:0}))}))}))}
function yours(){const d=ask('return doneToday().map(e=>e.t)')||[],m=(ask('return mineJobs.map(m=>m.t)')||[]).filter(t=>!gone.has(t)),i=[...ideas,...(ask('return ideas.map(i=>i.t).filter(Boolean)')||[])],l=[...dones,...d];
  const list=(title,a,bin,go)=>()=>a.length?to(strips({i:st.i,title,rows:a.map(t=>({t,end:bin?'Bin':'',bin:bin?r=>{r.off=1;gone.add(t);r.P=r.P.map(q=>[q[0]+9999,q[1]]);draw();tell('Binned')}:null,go:go?()=>pickJob(t):null}))})):tell('Nothing yet');
  to(strips({i:st.i,title:'Yours',rows:[{t:'Done today',end:l.length?String(l.length):'',go:list('Done today',l)},{t:'My jobs',end:m.length?String(m.length):'',go:list('My jobs',m,1,1)},{t:'My ideas',end:i.length?String(i.length):'',go:list('My ideas',i,1)},{t:'Sign in',go:()=>to(sheet({k:'note',i:st.i+2,t:'Sign in',sub:'With your passkey, or a code by email, the same as now.',hands:[],h:0}))}]}))}
/* started: one flat colour and nothing to pull */
async function begin(){if(mode||busy)return;clearTimeout(idleT);busy=true;const s=st;await go(420,k=>s.h=1-k);carry={t:s.t,s};
  const g={k:'going',flat:1,hands:[],i:s.i,t:s.t,min:s.min||5,t0:Date.now(),from:s,hide:mix3[0].id==='tired',lay(){g.L=set([[0,H*.44],[W,H*.44],[W,H*.74],[0,H*.74]],g.t,{cap:Math.min(W*.13,70),pad:W*.05,top:true})},
  draw(){x.fillStyle=col(g.i);x.fillRect(0,0,W,H);const c=col(g.i+1),left=Math.max(0,g.min*60-Math.floor((Date.now()-g.t0)/1000)),T=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');x.fillStyle=c;if(!g.hide){const sz=Math.min(W*.4,H*.24);font(sz);x.fillText(T,W*.05-sz*.03,H*.37)}ink(g.L,c);x.fillStyle=c;tag(g.hide?'Show the clock':'Hide the clock',W*.05,sa+36);if(g.g===undefined){tag('Guess how it’ll be',W*.05,H*.775,{s:17});WORDS.forEach((w,i)=>tag(w,W*.05+i*W*.225,H*.815,{s:20}))}else tag('You guessed: '+WORDS[g.g].toLowerCase(),W*.05,H*.8,{s:17});tag('Done it',W*.05,H-sb-34,{s:40});tag('Stop',W-18,H-sb-34,{s:20,al:'right'})},
  tap(p){if(p[1]<60+sa){g.hide=!g.hide;draw();return}if(g.g===undefined&&p[1]>H*.785&&p[1]<H*.835){g.g=clamp(Math.floor((p[0]-W*.03)/(W*.225)),0,3);draw();return}if(p[1]>H-sb-90){if(p[0]>W*.7){home();return}finished()}}};
  trail.push(s);st=g;lay(g);draw();clearInterval(begin.iv);begin.iv=setInterval(()=>{if(st===g){if(!mode)draw()}else clearInterval(begin.iv)},500);busy=false;say()}
const WORDS=['Nice','Fine','Dull','Horrible'];
const box=P=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
/* done: the picture the cuts made, how it was, and what's next if they'd like */
async function finished(){const used=trail.filter(s=>s.reg||s.dir),g=st,sec=Math.round((Date.now()-g.t0)/1000),did=ask(`return typeof didIt==='function'?didIt(${Q(g.t)}):''`)||g.t;dones.unshift(did);carry=null;busy=true;
  const left=ask(`return (S.made?S.made.rows:undone().map(ver)).map(textOf)`)||[],nx_=left.find(t=>t!==g.t&&!g.t.includes(t)&&!t.includes(g.t));
  const p={k:'did',flat:1,hands:[],i:g.i,t:did,f:0,lay(){const y=H*.55;p.T=set([[0,y],[W,y],[W,y+H*.13],[0,y+H*.13]],did,{cap:34,pad:20,top:true});const a=H*.815;p.N=nx_?set([[0,a+18],[W,a+18],[W,H-sb-44],[0,H-sb-44]],nx_,{cap:30,pad:20}):[]},
  draw(){x.fillStyle=col(g.i);x.fillRect(0,0,W,H);const h=H*.53;x.save();x.beginPath();x.rect(0,0,W,h);x.clip();x.scale(1,h/H);
      const one=j=>{const s=used[j];if(!s){x.fillStyle=col(g.i);x.fillRect(0,0,W,H);return}const k=out(clamp(p.f*used.length-j,0,1));x.fillStyle=col(s.i);x.fillRect(0,0,W,H);if(k<=0)return;
        if(s.dir){one(j+1);x.save();x.translate(s.dir[0]*W*.6*k,s.dir[1]*H*.55*k);x.translate(W/2,H/2);x.rotate((s.dir[0]<0?-.3:.3)*k*Math.min(1,tilt));x.translate(-W/2,-H/2);x.fillStyle=col(s.i);x.fillRect(0,0,W,H);x.restore();return}
        const c=box(s.reg),m=[(c[0]+c[2])/2,(c[1]+c[3])/2],P=s.reg.map(q=>[lerp(m[0],q[0],k),lerp(m[1],q[1],k)]);x.save();path(x,[P]);x.clip();x.translate(c[0],c[1]);x.scale((c[2]-c[0])/W,(c[3]-c[1])/H);one(j+1);x.restore();if(s.flap&&k>.5){x.globalAlpha=(k-.5)*2;fill(s.flap,back(s.i));x.globalAlpha=1}};one(0);x.restore();
      x.fillStyle=col(g.i+1);x.fillRect(0,h,W,H-h);const c=col(g.i+2);ink(p.T,c);x.fillStyle=c;tag(sec<60?'Took under a minute.':'Took '+Math.round(sec/60)+' min.',20,H*.71,{s:17});tag(p.g===undefined?'How was it?':g.g===undefined?'It was '+WORDS[p.g].toLowerCase()+'.':p.g===g.g?'Just as you guessed.':'You’d guessed '+WORDS[g.g].toLowerCase()+'.',20,H*.748,{s:19});if(p.g===undefined)WORDS.forEach((w,i)=>tag(w,20+i*W*.225,H*.786,{s:20}));
      if(nx_){fill([[0,H*.812+8*tilt],[W,H*.812-8*tilt],[W,H-sb-40],[0,H-sb-40]],col(g.i+2));x.fillStyle=col(g.i+1);tag('Next, if you like',20,H*.845,{s:16});ink(p.N,col(g.i+1))}x.fillStyle=c;tag('Done today: '+dones.length,20,H-sb-13,{s:17});tag('Home',W-18,H-sb-13,{s:17,al:'right'})},
  tap(q){if(q[1]>H-sb-42){if(q[0]>W/2)home();else yours();return}if(nx_&&q[1]>H*.81){st=g.from;to(lookSheet({t:nx_,full:nx_,sub:'',m:5,why:ask(`return whyText(${Q(nx_)})`)||[],was:{act:nx_,see:'',m:5,so:[]}},g.i+1,g.from.used+1));return}if(p.g===undefined&&q[1]>H*.755){p.g=clamp(Math.floor((q[0]-8)/(W*.225)),0,3);draw()}}};
  trail=[];st=p;lay(p);await go(300+used.length*480,k=>p.f=k,k=>k);p.f=1;busy=false;draw();say()}

/* typing a job: the words are cut out of the sheet as they're typed */
function type(t=''){const s=st;const q=sheet({k:'typing',i:s.i,t:'',hands:['fold']});st=q;pen.hidden=false;pen.value=t;pen.style.color=col(s.i+1);fitPen();draw();pen.focus();say()}
function fitPen(){const T=66+sa,t=pen.value||'What needs doing?',L=set([[0,T],[W,T],[W,H*.56],[0,H*.56]],t,{cap:Math.min(W*.27,H*.2,190),pad:W*.05,top:true}),s=L.length?L[0].s:60;Object.assign(pen.style,{left:W*.05+'px',top:T+'px',width:W*.91+'px',height:H*.5+'px',fontSize:s*.97+'px',letterSpacing:-s*.022+'px'})}
pen.addEventListener('input',fitPen);pen.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();typed()}if(e.key==='Escape'){pen.hidden=true;home()}});
function typed(){const t=pen.value.replace(/\s+/g,' ').trim();pen.blur();pen.hidden=true;if(!t){home();return}st=front();pickJob(t[0].toUpperCase()+t.slice(1))}
pick.addEventListener('change',async()=>{const f=pick.files[0];pick.value='';if(!f)return;try{st.photo=await createImageBitmap(f);st.im=null;draw();tell('It’s underneath')}catch(e){tell('That one wouldn’t open')}});

/* once it's open it stays open. the words are kept by pressing them, and the sheet can be pulled back by hand or put back by name */
const OPEN=/^(cut|fold|tear)$/;
function backAt(m,s){if(m.k==='fold'){const f=m.geo().fl,c=box(f);return [clamp(c[0]+(c[2]-c[0])*.46,70,W-70),clamp(c[1]+(c[3]-c[1])*.5,90+sa,H-60)]}return m.k==='tear'?[18,H-sb-76]:[18,H-sb-24]}
function openTags(m,s){if(!OPEN.test(m.k)||!m.open||m.off||m.rows&&!m.rows[0].ans)return;const p=backAt(m,s),fold=m.k==='fold';x.globalAlpha=m.open;if(fold){const c=back(s.i);x.fillStyle=ratio(c,col(s.i+1))>ratio(c,col(s.i))?col(s.i+1):col(s.i)}else x.fillStyle=col(s.i+1);tag('Put it back',p[0],p[1],{s:20,al:fold?'center':'left'});
  if(!m.rows){x.fillStyle=s.photo?col(s.i):col(s.i+2);const q=m.k==='fold'?[W-16,H-sb-16]:m.k==='tear'?[W-16,88+sa]:[W-16,H*.5+m.gap*.5-30-Math.tan(m.a)*-W*.5];tag('Keep it',q[0],q[1],{s:20,al:'right'})}x.globalAlpha=1}
async function open(m,thing){busy=true;hint=0;mode=m;await m.finish();if(/^(throw|turn|shake|hole|mix)$/.test(m.k)){await take();return}await go(200,k=>m.open=k);m.open=1;busy=false;draw();say()}
async function shut(){busy=true;const m=mode;if(m.shut){busy=false;return m.shut()}await m.undo();mode=null;if(st.h<1)st.h=1;busy=false;draw();say();idle()}
/* what was underneath becomes the sheet */
async function take(row){if(row&&row.more){mode=null;st.h=1;to(strips({i:st.i,title:'Any of these',rows:(ask('return CROWD.map(c=>c[1])')||[]).map(t=>({t,go:()=>pickJob(t)})),foot:['Something of mine',()=>{home();type()}],min:62}));return}
  busy=true;const m=mode,s=st;s.how=m.k==='guest'?null:m;m.keep=[m.A,m.B];m.open=0;s.dir=m.k==='throw'?m.dir:null;s.flap=m.k==='fold'&&s.k!=='front'?m.geo().fl:null;s.reg=s.k==='front'||/^(turn|shake|throw)$/.test(m.k)?null:m.k==='tear'?m.up.map(p=>[clamp(p[0],0,W),clamp(p[1],0,H)]):m.k==='hole'?round(m.S,W*.36):m.k==='mix'||m.k==='guest'?[[W*.3,H*.12],[W,H*.06],[W,H*.8],[W*.22,H*.86]]:region(m);
  const i=row?row.i:m.k==='guest'?s.i+3:s.i+1,n=row&&!row.ans?jobSheet(row.t,i):lookSheet(row?row.ans:m.ans,i,s.used+1);
  const from=row?row.L:m.A||[],tl=n.L;
  if(m.k==='guest'){await go(460,k=>{m.x=-.08*k;});trail.push(s);st=n;mode=null;s.how=null}
  else if(!/^(throw|turn|shake|hole|mix)$/.test(m.k)){const same=from.length===tl.length;m.face=null;m.B=null;if(row&&m.rows&&row.i!==s.i+1){const c=row.i;m.bands=()=>{x.fillStyle=col(c);x.fillRect(0,0,W,H)}}else m.bands=null;await go(600,k=>{m.off=k*1.25;m.A=same?tl.map((w,j)=>{const f=from[j];return {...w,x:lerp(f.x,w.x,k),y:lerp(f.y,w.y,k),s:lerp(f.s,w.s,k),a:lerp(f.a,w.a,k)}}):k<.5?from.map(q=>({...q,s:q.s*(1-k*.2)})):tl},soft);trail.push(s);st=n;mode=null}
  else{trail.push(s);st=n;mode=null}
  n.im=null;document.body.style.background=col(n.i);draw();await go(520,k=>n.h=k,over);n.h=1;busy=false;draw();say();idle();if(n.k==='job')breatheFirst();else if(!seen['n'+n.used%2]&&n.used<3){seen['n'+n.used%2]=1;nudge()}}
/* copy: four of them */
function copying(){const s=st,got=s.got||(s.got={}),r=got.copy||(got.copy=next('copy')),p=r.picks||[r];to(strips({i:s.i,title:r.see||'Four ways in.',min:94,job:s.job,rows:p.map((q,j)=>({t:q.t,end:(q.m||5)+' min',go:()=>{st=s;trail.pop();to(lookSheet(q,s.i+2+j,s.used+1))}}))}))}
async function nudge(all){if(mode||busy||calm.matches||!st.hands||!st.hands.length)return;seen.nudge=1;const s=st,K=[...st.hands],f=all?[K]:K.map(k=>[k]);for(const g of f){if(mode||busy||st!==s)break;await go(all?620:520,k=>{hint=Object.fromEntries(g.map(q=>[q,Math.sin(k*Math.PI)]))},k=>k);hint=0;if(!mode&&st===s)draw();await wait(60)}}
let idleT=0;function idle(){clearTimeout(idleT);if(!st||!/^(job|look)$/.test(st.k)||mode)return;const s=st;idleT=setTimeout(async()=>{if(st!==s||mode||busy||d||document.hidden)return;const m=visiting();mode=m;busy=true;await go(620,k=>m.x=1-k,over);busy=false;say();setTimeout(async()=>{if(mode!==m||busy)return;busy=true;await go(420,k=>m.x=k);mode=null;busy=false;draw();say()},9000)},15000)}
async function goBack(){if(busy)return;clearTimeout(idleT);if(mode){await shut();return}if(!trail.length)return home();const s=trail.pop(),m=s.how;s.how=null;if(s.k==='front'||s.k==='typing'){home();return}
  if(m&&!calm.matches&&st&&/^(look|job)$/.test(st.k)){busy=true;const f=st.h;await go(160,k=>st.h=f*(1-k));st=s;s.reg=s.dir=s.flap=null;s.h=1;s.im=null;s.tab&&0;lay(s);[m.A,m.B]=m.keep;m.face=null;if(m.rows)m.bands=m.bands0;mode=m;document.body.style.background=col(s.i);if(m.off){const o=m.off;await go(360,k=>m.off=o*(1-k));m.off=0}if(m.slabs){m.slabs=null;m.live=s0=>drawRest(s0,1,null,m.t);m.t={x:0,y:H*1.2,a:0,o:[W/2,H/2]}}if(m.k==='mix'){await go(260,k=>m.w=1-k);m.w=0;await go(260,k=>m.g=1-k);m.g=0}await m.undo();mode=null;busy=false;draw();say();idle();return}mode=null;st=s;s.reg=s.dir=s.flap=null;s.h=1;s.im=null;if(s.k==='strips'){s.p=1}shape();lay(s);document.body.style.background=col(s.i);draw();say();idle()}

/* fingers */
let d=null,taps=[];const at=e=>[e.clientX,e.clientY];
function grab(p){const near=(a,r)=>hyp(p[0]-a[0],p[1]-a[1])<r;
  if(has('fold')&&near([C[0]-30,C[1]-30],st.k==='front'?200:112))return ()=>folding();
  if(!/^(job|look)$/.test(st.k))return null;
  if(has('tear')&&p[0]>W-nx-14&&Math.abs(p[1]-ty)<48)return ()=>tearing([W,ty]);
  if(has('mix')&&st.tab&&inside(tabOf(st).map(q=>[q[0]-(q[0]<W?10:0),q[1]+(q[1]<ty?-12:12)]),p))return ()=>mixing(p);
  if(has('cut')&&p[0]<nx+14&&Math.abs(p[1]-ny)<46)return ()=>cutting([0,ny]);
  if(p[0]<26&&p[1]>90&&p[1]<yl)return ()=>cutting([0,p[1]]);if(p[0]>W-26&&p[1]>.2*H&&p[1]<yr-120)return ()=>tearing([W,p[1]]);
  return ()=>throwing(p)}
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;look=[clamp((e.clientX/W-.5)*1.6,-.8,.8),clamp((e.clientY/H-.5)*1.6,-.8,.8)];if(busy)return;clearTimeout(idleT);try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=at(e);hint=0;const g=d={p,l:p,t:performance.now(),id:e.pointerId};
  if(mode){if(mode.k==='mood'&&hyp(p[0]-mode.c[0],p[1]-mode.c[1])<mode.r+12){g.wheel=1;mode.at(p)}else if(OPEN.test(mode.k)&&mode.open&&!(mode.k==='fold'&&!inside(mode.geo().fl,p)&&!inside(mode.geo().keep,p)))g.back=mode;return}if(st.draw){g.scroll=st.k==='strips'?st.y||0:undefined;return}
  if(p[1]<54+sa)return;if(st.go&&inside(goBox(),p))return;if(st.k==='front'&&p[1]>H-sb-50&&p[0]<W*.5)return;g.mk=grab(p);
  if(/^(job|look)$/.test(st.k)){const inHole=has('hole')&&hyp(p[0]-PEEP()[0],p[1]-PEEP()[1])<58;const go_=()=>{if(d!==g||g.m||hyp(g.l[0]-p[0],g.l[1]-p[1])>10)return;const m=g.m=mode=closing(inHole?PEEP():p),t0=performance.now();g.hold=1;const f=()=>{if(d!==g||mode!==m||busy)return;const ms=performance.now()-t0;m.grow(ms);if(ms>900){d=null;open(m);return}draw();requestAnimationFrame(f)};f()};setTimeout(go_,inHole?120:430)}});
cv.addEventListener('pointermove',e=>{look=[clamp((e.clientX/W-.5)*1.6,-.8,.8),clamp((e.clientY/H-.5)*1.6,-.8,.8)];if(!d||e.pointerId!==d.id)return;const p=at(e);d.v=[p[0]-d.l[0],p[1]-d.l[1]];d.l=p;if(d.wheel&&mode){mode.at(p);return}if(d.scroll!==undefined){st.y=clamp(d.scroll+p[1]-d.p[1],Math.min(0,H-st.H),0);frame();return}if(d.hold)return;if(d.back){const m=d.back,dx=p[0]-d.p[0],dy=p[1]-d.p[1];if(!d.pull&&hyp(dx,dy)<8)return;d.pull=1;m.open=0;if(m.k==='fold'){const c=crease(m.end),t=clamp(-(dx*c.n[0]+dy*c.n[1]),-20,2*c.d);m.Q=[m.end[0]-c.n[0]*t,m.end[1]-c.n[1]*t];d.u=t/(2*c.d)}else if(m.k==='cut'){d.u=clamp(Math.abs(dy)/(m.gap*.5),0,1);m.g=Math.max(.001,1-d.u)}else d.u=clamp(Math.max(dy,-dx)/(H*.3),0,1);frame();return}
  if(!d.m&&hyp(p[0]-d.p[0],p[1]-d.p[1])>9&&d.mk)d.m=mode=d.mk();if(d.m){d.m.drag(p);frame()}});
const lift=e=>{if(!d||e.pointerId!==d.id)return;const g=d,p=g.l;d=null;if(g.wheel)return;if(g.pull){const m=g.back;if(g.u>.3)shut();else{busy=true;const q=[...(m.Q||[0,0])],f=m.g;go(240,k=>{if(m.k==='fold')m.Q=[lerp(q[0],m.end[0],k),lerp(q[1],m.end[1],k)];if(m.k==='cut')m.g=Math.max(.001,lerp(f,1,k));m.open=k}).then(()=>{busy=false;draw()})}return}const far=hyp(p[0]-g.p[0],p[1]-g.p[1]);
  if(g.hold){if(g.m.q>.45)open(g.m);else shut();return}
  if(g.m){const fast=hyp(...(g.v||[0,0]))>9,need=g.m.k==='shake'?0:g.m.k==='throw'?.55:g.m.k==='cut'||g.m.k==='tear'?.42:g.m.k==='mix'?.3:.34;if(e.type!=='pointercancel'&&(g.m.q>=need||(fast&&g.m.q>need*.45)))open(g.m);else shut();return}
  if(far<10&&e.type!=='pointercancel')tap(g.p)};
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
function bar(p){if(p[1]>54+sa)return false;if(p[0]>W-52){if(st.k==='going'||st.k==='did')return false;mooding().open();return true}for(const [t,X] of BAR())if(p[0]>X-14&&p[0]<X+wide(t,18,800)+12){if(t==='Back')goBack();if(t==='Home')home();if(t==='How')how();if(t==='Yours')yours();if(t==='More'&&!st.flat&&st.k!=='note')drawer().open();return true}return false}
function tap(p){if(busy)return;if(mode&&mode.tap)return mode.tap(p);
  if(mode){if(mode.k==='guest'){if(inside(mode.Z,p))take();else{const m=mode;go(300,k=>m.x=k).then(()=>{if(mode===m){mode=null;draw();say();idle()}})}return}if(bar(p))return;const P=mode.parts().map(q=>moved(q.P,q.t)),on=P.some(q=>inside(q,p))||mode.k==='fold'&&inside(mode.geo().fl,p);if(on){shut();return}if(mode.rows){const r=mode.rows.find(r=>inside(r.Z,p));if(r)take(r);return}take();return}
  if(!/^(going|did|breath)$/.test(st.k)&&bar(p))return;if(st.tap)return st.tap(p);
  if(st.k==='front'){if(carry&&p[1]<106+sa){if(p[0]>W-66){carry=null;st=front();draw();tell('Binned')}else if(carry.s){const s=carry.s;trail.push(st);st=s;s.h=1;s.im=null;lay(s);draw();say()}return}if(p[1]>H-sb-52&&p[0]<W*.5)return pickJob('It',1);if(hyp(p[0]-C[0]+30,p[1]-C[1]+30)<190)return play('fold');if(p[1]<H*.66)return type();return nudge(true)}
  if(st.k==='typing')return typed();if(st.k==='note')return goBack();
  if(st.go&&inside(goBox(),p))return begin();
  const w=st.L.find(q=>q.t.includes('\u00a0bother'));if(w&&p[0]>w.x-10&&p[0]<w.x+w.n+10&&Math.abs(p[1]-w.y+5)<24){st.sub=st.why.shift();lay(st);draw();say();return}
  const near=(a,r)=>hyp(p[0]-a[0],p[1]-a[1])<r;
  if(has('fold')&&near(C,118))return play('fold');if(has('hole')&&near(PEEP(),62))return play('hole');if(has('cut')&&p[0]<nx+10&&Math.abs(p[1]-ny)<40)return play('cut');if(has('tear')&&p[0]>W-nx-10&&Math.abs(p[1]-ty)<44)return play('tear');if(has('mix')&&st.tab&&inside(tabOf(st),p))return play('mix');
  if(p[1]>Math.min(yl,yr)-6&&p[0]<W*.6){if(has('copy'))return copying();if(has('throw'))return play('throw')}
  const n=performance.now();taps=[...taps.filter(t=>n-t<1500),n];if(taps.length>3){taps=[];return copying()}if(taps.length===1)nudge(true);idle()}
function play(k){if(busy||mode)return;clearTimeout(idleT);if(k==='copy')return copying();if(k==='turn'){const m=folding();m.Q=pulled(hyp(W,H)*.5,.4*Math.min(1,tilt));return open(m)}if(k==='shake'){const m=throwing([W*.5,H*.5]);m.k='shake';return open(m)}
  const m=k==='cut'?cutting([0,ny]):k==='fold'?folding():k==='tear'?tearing([W,ty]):k==='hole'?closing(has('hole')?PEEP():[W*.5,H*.4]):k==='mix'?mixing([W,ty]):throwing([W*.4,H*.7]);if(k==='cut')m.Q=[nx,ny-nx*.36*tilt];if(k==='tear')m.Q=[W-nx,ty-nx*.36*tilt];m.q=.05;open(m)}
/* the same things as buttons, for a keyboard or a screen reader */
function say(){const B=[];if(mode&&mode.k==='mood'){MN.forEach((n,i)=>B.push([n,()=>mode.to(Math.cos(i*Math.PI/3)*.86,Math.sin(i*Math.PI/3)*.86)]));B.push(['Back to the middle',()=>mode.to(0,0)],['Done',()=>mode.shut()])}
  else if(mode&&mode.items)mode.items.forEach(([t,f])=>B.push([t,()=>mode.shut().then(f)]));
  else if(mode){if(mode.rows)mode.rows.forEach(r=>B.push([r.ans?r.ans.t:r.t,()=>take(r)]));else if(mode.ans)B.push(['Keep it: '+mode.ans.t,()=>take()]);if(mode.k!=='guest')B.push(['Put it back',shut])}
  else if(st.k==='strips')st.rows.forEach(r=>B.push([r.t,()=>r.go&&r.go(r)]));else if(st.k==='breath')B.push(['I’m ready',()=>st.tap()]);
  else if(st.k==='going')B.push(['Done it',finished],['Stop',home]);else if(st.k==='did');else if(st.k==='typing')B.push(['That’s the one',typed]);
  else if(st.k==='front')B.push(['What needs doing?',()=>type()],['Show me some',()=>play('fold')],['Rather not say',()=>pickJob('It',1)],['How',how],['Yours',yours]);
  else if(/^(job|look)$/.test(st.k)){if(st.go)B.push(['Start',begin]);for(const k of ['cut','fold','tear','throw','hole','mix','copy','turn','shake'])if(k!=='mix'||st.tab)B.push([k==='turn'?'Turn over':k==='shake'?'Shake':LABEL[k],()=>play(k)]);B.push(['More',()=>drawer().open()])}
  if(st.k!=='front'&&!mode)B.push(['Back',goBack],['Home',home]);if(!mode&&!/^(going|did)$/.test(st.k))B.push(['Mood',()=>mooding().open()]);
  by.replaceChildren(...B.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(!busy)f()};return b}));const t=mode&&mode.ans?mode.ans.sub+' '+(mode.ans.t||''):st.title||(st.sub?st.sub+' ':'')+(st.t||'');if(live.textContent!==t)live.textContent=t}

function size(){const a=W,b=H,h=pen.hidden?innerHeight:Math.max(innerHeight,H);if(a===innerWidth&&b===h)return;W=innerWidth;H=h;R=Math.min(3,devicePixelRatio||1);cv.width=W*R;cv.height=H*R;cv.style.height=H+'px';const q=document.createElement('div');q.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.append(q);const c=getComputedStyle(q);sa=parseFloat(c.paddingTop)||0;sb=parseFloat(c.paddingBottom)||0;q.remove();small=W>700?24:18;shape();
  if(st){if(mode&&mode.k!=='mood')mode=null;for(const s of [...trail,st])lay(s);if(mode)mode.lay();draw()}}
addEventListener('resize',size);
/* eyes blink, and only when there are some */
setInterval(()=>{if(talk&&st&&!busy&&!d&&(mode||has('hole')))frame()},140);
const ready=new Promise(y=>addEventListener('message',e=>{if(e.origin===location.origin&&/^griffling-/.test(e.data))y(e.data==='griffling-ready')}));
const f=document.createElement('iframe');f.src='engine.html';f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-2000px;top:0;width:390px;height:780px;border:0;visibility:hidden';document.body.append(f);
Promise.all([ready,document.fonts.load('850 40px Jost'),document.fonts.load('600 20px Jost')]).then(([ok])=>{W_=f.contentWindow;if(!ok){live.textContent='It didn’t load. Try again.';return}readMood();size();home()});
if(/localhost/.test(location.hostname))window.U=f=>eval(f);
}
