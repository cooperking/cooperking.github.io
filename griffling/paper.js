/* paper: torn edges, pieces drawn from words or lifted out of a photo, and the scissors */
const INK='#160a24';
/* the same numbers for the same seed */
const numbers=seed=>{let s=(seed>>>0)||7;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const blankCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
/* the outline of a torn strip, for clip-path: it holds its shape at any size */
function tornCss(seed,plain){if(plain)return 'none';const r=numbers(seed),o=[],n=11,j=()=>(r()*5).toFixed(1);for(let i=0;i<=n;i++)o.push(`${(i/n*100).toFixed(1)}% ${j()}px`);for(let i=1;i<3;i++)o.push(`calc(100% - ${j()}px) ${i*33}%`);for(let i=n;i>=0;i--)o.push(`${(i/n*100).toFixed(1)}% calc(100% - ${j()}px)`);for(let i=2;i>0;i--)o.push(`${j()}px ${i*33}%`);return `polygon(${o.join(',')})`}
/* the same kind of outline as points, for a canvas */
function tornPoints(w,h,seed,plain,j=6){if(plain)return [[0,0],[w,0],[w,h],[0,h]];const r=numbers(seed),o=[],n=Math.max(5,Math.round(w/18)),m=Math.max(2,Math.round(h/26));for(let i=0;i<=n;i++)o.push([w*i/n,r()*j]);for(let i=1;i<m;i++)o.push([w-r()*j,h*i/m]);for(let i=n;i>=0;i--)o.push([w*i/n,h-r()*j]);for(let i=m-1;i>0;i--)o.push([r()*j,h*i/m]);return o}
const trace=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()};

/* pictures stay on the device, in a small store of their own */
const Pics=(()=>{let db=null;const mem={};
  const open=()=>db=db||new Promise((ok,no)=>{try{const q=indexedDB.open('griffling',1);q.onupgradeneeded=()=>q.result.createObjectStore('pics');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});
  const run=(mode,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction('pics',mode),q=f(t.objectStore('pics'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
  return {
    put(k,v){mem[k]=v;return run('readwrite',s=>s.put(v,k)).catch(()=>{})},
    get(k){return k in mem?Promise.resolve(mem[k]):run('readonly',s=>s.get(k)).then(v=>v===undefined?null:mem[k]=v).catch(()=>null)},
    drop(k){delete mem[k];return run('readwrite',s=>s.delete(k)).catch(()=>{})},
    keys(){return run('readonly',s=>s.getAllKeys()).catch(()=>Object.keys(mem))},
    clear(){for(const k in mem)delete mem[k];return run('readwrite',s=>s.clear()).catch(()=>{})}}})();
const loadImage=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
/* a chosen file as a canvas no longer than most on its long side */
async function fileToCanvas(file,most=1280){const u=URL.createObjectURL(file);try{const i=await loadImage(u),k=Math.min(1,most/Math.max(i.naturalWidth,i.naturalHeight)),c=blankCanvas(i.naturalWidth*k,i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
/* a cut-out is kept as a photo and a stencil, which take far less room than one picture with holes */
const packCut=c=>{const j=blankCanvas(c.width,c.height),x=j.getContext('2d');x.fillStyle=INK;x.fillRect(0,0,j.width,j.height);x.drawImage(c,0,0);const k=blankCanvas(c.width,c.height),y=k.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,k.width,k.height);return {j:j.toDataURL('image/jpeg',.82),k:k.toDataURL('image/png'),w:c.width,h:c.height}};
async function unpackCut(q){const [j,k]=await Promise.all([loadImage(q.j),loadImage(q.k)]),c=blankCanvas(q.w,q.h),x=c.getContext('2d');x.drawImage(j,0,0);x.globalCompositeOperation='destination-in';x.drawImage(k,0,0);return c}

/* a piece as a picture. everything is measured in units: a phone is about 375 of them across */
const sizeFor=n=>n<=12?50:n<=24?42:n<=42?34:n<=70?28:n<=120?23:19;
const wrapTo=(x,t,w)=>{const o=[];for(const para of String(t).split('\n')){let l='';for(const k of para.split(/[ \t]+/)){const n=l?l+' '+k:k;if(l&&x.measureText(n).width>w){o.push(l);l=k}else l=n}o.push(l)}return o};
const probe=blankCanvas(8,8).getContext('2d');
const face_=s=>`900 ${s}px Archivo,Arial,sans-serif`;
const PAPERS=['#ffffff','#c8ff3d','#ffffff','#9fe3ff','#ffffff','#ffb35c','#ffffff','#ff9ccb'];
function paintWords(p,plain){const t=p.t||p.job||'',s=sizeFor(t.length),W=Math.min(286,t.length<=12?300:286);probe.font=face_(s);const L=wrapTo(probe,t,W-44).slice(0,14),s2=Math.max(17,s*.56),lw=Math.max(96,...L.map(l=>probe.measureText(l).width));probe.font=face_(s2).replace('900','700');const B=p.b?wrapTo(probe,p.b,W-44).slice(0,6):[],w=Math.max(lw,...B.map(l=>probe.measureText(l).width))+44,top=plain||!p.e?4:26,hb=B.length?B.length*s2*1.15+6:0,h=L.length*s*1.08+40+hb;
  return {w:w+8,h:h+top+6,eye:!plain&&p.e?[w*(.34+(p.sd%7)/20),top+2,17]:null,draw(x){x.translate(4,top);trace(x,tornPoints(w,h,p.sd,plain));x.fillStyle=p.c||'#fff';x.strokeStyle=INK;x.lineWidth=5;x.lineJoin='round';x.stroke();x.fill();x.fillStyle=INK;x.font=face_(s);x.textBaseline='alphabetic';L.forEach((l,i)=>x.fillText(l,22,20+s*.86+i*s*1.08));x.font=face_(s2).replace('900','700');B.forEach((l,i)=>x.fillText(l,22,26+L.length*s*1.08+s2*.86+i*s2*1.15))}}}
function paintCut(p,c){const k=262/Math.max(c.width,c.height);return {w:c.width*k,h:c.height*k,eye:p.e&&p.ey?[p.ey[0]*c.width*k,p.ey[1]*c.height*k,Math.max(11,Math.min(21,Math.min(c.width,c.height)*k*.11))]:null,draw(x){x.drawImage(c,0,0,c.width*k,c.height*k)}}}
const painted={};
/* gives {cv, w, h, eye}; words wait for the lettering to arrive */
function paintPiece(p,plain,res=2.5){const key=[p.id,p.t,p.b||'',p.c,p.e,p.pic,plain,res].join('|');return painted[key]=painted[key]||(async()=>{let q=null;if(p.pic){const s=await Pics.get(p.pic);if(s)q=paintCut(p,await unpackCut(s))}if(!q){try{await document.fonts.load(face_(40))}catch(e){}q=paintWords(p,plain)}const cv=blankCanvas(q.w*res,q.h*res),x=cv.getContext('2d');x.scale(res,res);q.draw(x);return {cv,w:q.w,h:q.h,eye:q.eye}})()}
/* eyes drawn straight on, for a picture that leaves the app */
function inkEyes(x,[ex,ey,r]){for(const k of [-1,1]){x.beginPath();x.arc(ex+k*r*1.05,ey,r,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=r*.24;x.strokeStyle=INK;x.stroke();x.beginPath();x.arc(ex+k*r*1.05+r*.15,ey+r*.2,r*.44,0,7);x.fillStyle=INK;x.fill()}}

/* the scissors. a photo on a canvas: draw round something and it lifts out, draw across and it's in two, hold and everything that colour comes, fold a corner, flick it far off, shake a piece loose */
class Scissors{
  constructor(el,base,o={}){this.el=el;this.x=el.getContext('2d');this.o=o;this.B=base;this.w=base.width;this.h=base.height;this.A=blankCanvas(this.w,this.h);const a=this.A.getContext('2d');if(o.mask)a.drawImage(o.mask,0,0,this.w,this.h);else{a.fillStyle='#000';a.fillRect(0,0,this.w,this.h)}
    this.V=blankCanvas(this.w,this.h);this.z=1;this.zx=this.zy=0;this.folds={};this.fingers=new Map;this.path=null;this.out=[];this.fresh();this.on=[['pointerdown',this.down],['pointermove',this.move],['pointerup',this.up],['pointercancel',this.up]].map(([k,f])=>{const g=f.bind(this);el.addEventListener(k,g);return [k,g]});this.fit();this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(el)}
  stop(){this.dead=true;this.ro.disconnect();clearInterval(this.holdT);this.on.forEach(([k,g])=>this.el.removeEventListener(k,g))}
  /* what's showing: the photo where the stencil still has it, with an ink edge round every hole */
  fresh(){const x=this.V.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,this.w,this.h);x.drawImage(this.B,0,0);x.globalCompositeOperation='destination-in';x.drawImage(this.A,0,0);x.globalCompositeOperation='source-over';if(!this.o.mask)return;const n=blankCanvas(this.w,this.h),y=n.getContext('2d');y.fillStyle=INK;y.fillRect(0,0,this.w,this.h);y.globalCompositeOperation='destination-out';y.drawImage(this.A,0,0);const e=Math.max(3,this.w*.006);x.globalCompositeOperation='source-atop';for(let i=0;i<12;i++)x.drawImage(n,Math.cos(i*.5236)*e,Math.sin(i*.5236)*e);x.globalCompositeOperation='source-over'}
  fit(){const d=Math.min(2.5,window.devicePixelRatio||1),W=this.el.clientWidth,H=this.el.clientHeight;if(!W||!H)return;this.el.width=W*d;this.el.height=H*d;this.d=d;this.W=W;this.H=H;this.s=Math.min((W-8)/this.w,(H-8)/this.h);this.draw();this.o.onfit&&this.o.onfit()}
  get at(){const s=this.s*this.z;return [this.W/2+this.zx-this.w*s/2,this.H/2+this.zy-this.h*s/2,s]}
  toPhoto(x,y){const [a,b,s]=this.at;return [(x-a)/s,(y-b)/s]}
  toScreen(x,y){const [a,b,s]=this.at;return [a+x*s,b+y*s]}
  put(x,c,dx=0,dy=0,r=0){const [a,b,s]=this.at;x.save();x.translate(a+dx+this.w*s/2,b+dy+this.h*s/2);x.rotate(r);x.scale(s,s);x.drawImage(c,-this.w/2,-this.h/2);x.restore()}
  draw(){if(this.dead)return;const x=this.x,d=this.d;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,this.W,this.H);
    if(this.blocks)return this.drawBlocks(x);
    if(this.halves){const h=this.halves,k=h.k*Math.min(26,this.W*.06);this.put(x,h.c[0],h.n[0]*k,h.n[1]*k,h.k*.02);this.put(x,h.c[1],-h.n[0]*k,-h.n[1]*k,-h.k*.02);return}
    if(this.fill){const f=this.fill,[a,b,s]=this.at;x.save();x.translate(a+f.x,b+f.y);x.drawImage(f.img,0,0,this.w*s*f.k,f.img.height/f.img.width*this.w*s*f.k);x.restore()}
    const F=Object.entries(this.folds);x.save();if(F.length){x.beginPath();x.rect(-9999,-9999,2e4,2e4);for(const [c,p] of F){const q=this.crease(+c,p);x.moveTo(...q.off[0]);for(const v of q.off.slice(1))x.lineTo(...v);x.closePath()}x.clip('evenodd')}
    this.put(x,this.V);
    if(this.glow){x.imageSmoothingEnabled=false;const [a,b,s]=this.at;x.drawImage(this.glow,a,b,this.w*s,this.h*s);x.imageSmoothingEnabled=true}
    x.restore();
    for(const [c,p] of F){const q=this.crease(+c,p);trace(x,q.flap);x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=4;x.lineJoin='round';x.fill();x.stroke()}
    if(this.path&&this.path.length>1&&!this.folding){x.lineJoin=x.lineCap='round';for(const [c,w] of [[INK,9],['#fff',4]]){x.beginPath();this.path.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=c;x.lineWidth=w;x.stroke()}}}
  /* a corner turned over to where the finger is: the part that's hidden, and the flap */
  crease(c,at){const [a,b,s]=this.at,p=[a+at[0]*s,b+at[1]*s],R=[a,b,a+this.w*s,b+this.h*s],C=[[R[0],R[1]],[R[2],R[1]],[R[2],R[3]],[R[0],R[3]]],k=C[c],m=[(k[0]+p[0])/2,(k[1]+p[1])/2],n=[p[0]-k[0],p[1]-k[1]],f=q=>(q[0]-m[0])*n[0]+(q[1]-m[1])*n[1],o=[];for(let i=0;i<4;i++){const u=C[i],v=C[(i+1)%4],fu=f(u),fv=f(v);if(fu<=0)o.push(u);if(fu*fv<0){const t=fu/(fu-fv);o.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t])}}const l=n[0]*n[0]+n[1]*n[1]||1;return {off:o.length>2?o:[k,k,k],flap:o.map(q=>{const t=2*f(q)/l;return [q[0]-n[0]*t,q[1]-n[1]*t]})}}
  spot(e){const r=this.el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  down(e){if(this.busy)return;e.preventDefault();try{this.el.setPointerCapture(e.pointerId)}catch(_){}const p=this.spot(e);this.fingers.set(e.pointerId,p);clearInterval(this.holdT);this.o.ontouch&&this.o.ontouch();
    if(this.fingers.size===2){const [a,b]=[...this.fingers.values()];this.path=null;this.glow=null;this.folding=null;this.two={d:Math.hypot(a[0]-b[0],a[1]-b[1]),a:Math.atan2(b[1]-a[1],b[0]-a[0]),z:this.z,x:this.zx,y:this.zy,m:[(a[0]+b[0])/2,(a[1]+b[1])/2],spin:0};this.draw();return}
    if(this.fill){this.grab={p,x:this.fill.x,y:this.fill.y};return}
    this.t0=performance.now();this.path=[[...p,this.t0]];this.turns=0;this.dir=null;this.run=0;
    if(this.blocks||this.halves)return;
    const [a,b,s]=this.at,R=[[a,b],[a+this.w*s,b],[a+this.w*s,b+this.h*s],[a,b+this.h*s]],c=R.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<46);if(c>=0&&this.z===1){this.folding=c;return}
    this.holdT=setInterval(()=>{if(!this.path){clearInterval(this.holdT);return}const q=this.path,far=Math.hypot(q[q.length-1][0]-q[0][0],q[q.length-1][1]-q[0][1]);if(far>9&&!this.holding){clearInterval(this.holdT);return}const k=performance.now()-this.t0;if(k>380)this.spread(q[0],(k-380)/1000)},45)}
  move(e){if(!this.fingers.has(e.pointerId))return;const p=this.spot(e);this.fingers.set(e.pointerId,p);
    if(this.two&&this.fingers.size>1){const [a,b]=[...this.fingers.values()],t=this.two,d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=Math.atan2(b[1]-a[1],b[0]-a[0])-t.a;if(s>Math.PI)s-=2*Math.PI;if(s<-Math.PI)s+=2*Math.PI;t.spin=s;this.z=Math.max(1,Math.min(5,t.z*d/t.d));const k=this.z/t.z,c=[this.W/2,this.H/2];this.zx=this.z===1?0:(t.x-(t.m[0]-c[0]))*k+(m[0]-c[0]);this.zy=this.z===1?0:(t.y-(t.m[1]-c[1]))*k+(m[1]-c[1]);this.draw();return}
    if(this.grab){this.fill.x=this.grab.x+p[0]-this.grab.p[0];this.fill.y=this.grab.y+p[1]-this.grab.p[1];this.draw();return}
    const P=this.path;if(!P||this.blocks||this.halves||this.holding)return;const l=P[P.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<3)return;
    if(this.folding!=null&&this.folding!==undefined){this.folds[this.folding]=this.toPhoto(p[0],p[1]);P.push([...p,performance.now()]);this.draw();return}
    const v=[p[0]-l[0],p[1]-l[1]];if(this.dir&&v[0]*this.dir[0]+v[1]*this.dir[1]<0&&this.run>26){this.turns++;this.run=0}this.dir=v;this.run+=Math.hypot(...v);P.push([...p,performance.now()]);if(P.length%9===0)this.o.sound&&this.o.sound('snipping');
    if(this.turns>=5){this.path=null;this.draw();this.chance();return}this.draw()}
  up(e){if(!this.fingers.delete(e.pointerId))return;clearInterval(this.holdT);
    if(this.two){if(this.fingers.size<2){const t=this.two;this.two=null;this.path=null;if(Math.abs(t.spin)>1&&this.z<1.4){this.z=1;this.zx=this.zy=0;this.o.onturn&&this.o.onturn()}this.draw()}return}
    if(this.grab){this.grab=null;return}
    const P=this.path;this.path=null;if(!P)return;const a=P[0],z=P[P.length-1],ms=performance.now()-this.t0;
    if(this.blocks)return this.pickBlock(a);if(this.halves)return this.pickHalf(a);
    if(this.holding){this.holding=false;const m=this.glowMask;this.glow=this.glowMask=null;return m?this.lift(m,'hold'):this.draw()}
    if(this.folding!=null&&this.folding!==undefined){const c=this.folding,[q,b,s]=this.at;this.folding=null;const R=[[q,b],[q+this.w*s,b],[q+this.w*s,b+this.h*s],[q,b+this.h*s]][c];if(!this.folds[c]||Math.hypot(z[0]-R[0],z[1]-R[1])<56)delete this.folds[c];else this.o.sound&&this.o.sound('fold');this.draw();return}
    let L=0,area=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length];area+=u[0]*v[1]-v[0]*u[1]}area=Math.abs(area/2);const gap=Math.hypot(a[0]-z[0],a[1]-z[1]);
    if(L<14){this.draw();return this.o.ontap&&this.tapAt(a)}
    if(ms<230&&L>50&&gap/L>.9)return this.far();
    if(area>650&&(gap<Math.max(44,L*.3))&&area/(L*L)>.018)return this.lift(this.shape(P.map(p=>this.toPhoto(p[0],p[1]))),'loop');
    if(gap<36)return this.draw();this.cut(P,L/Math.max(1,ms))}
  shape(P){const c=blankCanvas(this.w,this.h),x=c.getContext('2d');trace(x,P);x.fillStyle='#000';x.fill();return c}
  tapAt(p){const q=this.toPhoto(p[0],p[1]);if(q[0]<0||q[1]<0||q[0]>=this.w||q[1]>=this.h)return;if(!this.solid(q))this.o.ontap('hole',q);else this.o.ontap('photo',q)}
  solid(q){return this.A.getContext('2d').getImageData(Math.floor(q[0]),Math.floor(q[1]),1,1).data[3]>90}
  /* one piece out. gives the cut-out, leaves the hole */
  lift(m,how,quiet){const x=m.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(this.A,0,0);for(const c in this.folds){const o=this.crease(+c,this.folds[c]).off.map(p=>this.toPhoto(p[0],p[1]));x.globalCompositeOperation='destination-out';trace(x,o);x.fill()}x.globalCompositeOperation='source-over';
    const k=200/Math.max(this.w,this.h),sm=blankCanvas(this.w*k,this.h*k),y=sm.getContext('2d',{willReadFrequently:true});y.drawImage(m,0,0,sm.width,sm.height);const D=y.getImageData(0,0,sm.width,sm.height).data;let n=0,x0=1e9,x1=-1,y0=1e9,y1=-1,sx=0,sy=0;for(let i=0;i<D.length/4;i++)if(D[i*4+3]>110){n++;const u=i%sm.width,v=i/sm.width|0;sx+=u;sy+=v;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}
    if(n<24){this.draw();return null}
    const e=Math.max(3,Math.min(9,(x1-x0+y1-y0)/k*.012)),X=Math.max(0,x0/k-e*2),Y=Math.max(0,y0/k-e*2),W=Math.min(this.w,(x1+1)/k+e*2)-X,H=Math.min(this.h,(y1+1)/k+e*2)-Y,f=Math.min(1,560/Math.max(W,H)),c=blankCanvas(W*f+e*2,H*f+e*2),q=c.getContext('2d');
    const ink=blankCanvas(this.w,this.h),i_=ink.getContext('2d');i_.drawImage(m,0,0);i_.globalCompositeOperation='source-in';i_.fillStyle=INK;i_.fillRect(0,0,this.w,this.h);
    q.translate(e,e);for(let i=0;i<16;i++)q.drawImage(ink,X,Y,W,H,Math.cos(i*.3927)*e,Math.sin(i*.3927)*e,W*f,H*f);
    const g=blankCanvas(this.w,this.h),g_=g.getContext('2d');g_.drawImage(this.B,0,0);g_.globalCompositeOperation='destination-in';g_.drawImage(m,0,0);q.drawImage(g,X,Y,W,H,0,0,W*f,H*f);
    const V=this.V.getContext('2d'),r=Math.max(2.5,5/this.s);V.globalCompositeOperation='source-atop';for(let i=0;i<12;i++)V.drawImage(ink,Math.cos(i*.5236)*r,Math.sin(i*.5236)*r);V.globalCompositeOperation='destination-out';for(let i=0;i<4;i++)V.drawImage(m,0,0);V.globalCompositeOperation='source-over';
    const A=this.A.getContext('2d');A.globalCompositeOperation='destination-out';for(let i=0;i<4;i++)A.drawImage(m,0,0);A.globalCompositeOperation='source-over';
    const keep=blankCanvas(this.w*.5,this.h*.5);keep.getContext('2d').drawImage(m,0,0,keep.width,keep.height);this.draw();
    const mid=[sx/n/k,sy/n/k],eye=this.eyeSpot(D,sm.width,sm.height,[x0,y0,x1,y1]),out={cut:c,mask:keep,mid,eye:[(eye[0]/k-X+e)/(W+e*2),(eye[1]/k-Y+e)/(H+e*2)],box:[x0/k,y0/k,x1/k,y1/k],share:n/(sm.width*sm.height),how};this.draw();if(!quiet&&this.o.onlift)this.o.onlift(out);return out}
  /* the roomiest spot in the top half of a shape */
  eyeSpot(D,w,h,[x0,y0,x1,y1]){let best=[(x0+x1)/2,(y0+y1)/2],top=-1;const on=(u,v)=>u>=0&&v>=0&&u<w&&v<h&&D[(v*w+u)*4+3]>110,st=Math.max(1,(x1-x0+y1-y0)/40|0);for(let v=y0;v<=y0+(y1-y0)*.68;v+=st)for(let u=x0;u<=x1;u+=st){if(!on(u,v))continue;let r=1;while(r<40&&on(u-r*1.7|0,v)&&on(u+r*1.7|0,v)&&on(u,v-r)&&on(u,v+r))r++;const sc=r-Math.abs(u-(x0+x1)/2)*.04;if(sc>top){top=sc;best=[u,v]}}return best}
  putBack(mask){const g=blankCanvas(this.w,this.h),x=g.getContext('2d');x.drawImage(this.B,0,0);x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0,this.w,this.h);this.V.getContext('2d').drawImage(g,0,0);this.A.getContext('2d').drawImage(mask,0,0,this.w,this.h);this.draw()}
  /* right across: two halves that come apart. a quick line tears, a slow one cuts */
  cut(P,speed){let q=P.map(p=>this.toPhoto(p[0],p[1]));const big=Math.hypot(this.w,this.h),end=(a,b)=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return [a[0]+(a[0]-b[0])/l*big,a[1]+(a[1]-b[1])/l*big]},n=Math.min(6,q.length-1);
    if(speed>1.05){const r=numbers(P.length*977),o=[];for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/(big*.018)));for(let j=0;j<m;j++){const t=j/m,w=(r()-.5)*big*.026;o.push([a[0]+(b[0]-a[0])*t-(b[1]-a[1])/(l||1)*w,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/(l||1)*w])}}o.push(q[q.length-1]);q=o}
    const s0=end(q[0],q[n]),s1=end(q[q.length-1],q[q.length-1-n]),c=[this.w/2,this.h/2],a0=Math.atan2(s0[1]-c[1],s0[0]-c[0]);let a1=Math.atan2(s1[1]-c[1],s1[0]-c[0]);if(a0>a1)a1+=2*Math.PI;const arc=[];let t=a1;const d=a0+2*Math.PI;while(t<d){arc.push([c[0]+Math.cos(t)*big*2.4,c[1]+Math.sin(t)*big*2.4]);t+=.3}
    const m0=this.shape([s0,...q,s1,...arc]),m1=blankCanvas(this.w,this.h),y=m1.getContext('2d');y.fillRect(0,0,this.w,this.h);y.globalCompositeOperation='destination-out';y.drawImage(m0,0,0);
    const part=m=>{const g=blankCanvas(this.w,this.h),x=g.getContext('2d');x.drawImage(this.V,0,0);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);x.globalCompositeOperation='destination-out';for(const c in this.folds){trace(x,this.crease(+c,this.folds[c]).off.map(p=>this.toPhoto(p[0],p[1])));x.fill()}return g},a=[part(m0),part(m1)],u=[q[0],q[q.length-1]],nx=-(u[1][1]-u[0][1]),ny=u[1][0]-u[0][0],l=Math.hypot(nx,ny)||1,at=[u[0][0]/2+u[1][0]/2+nx/l*this.w*.05,u[0][1]/2+u[1][1]/2+ny/l*this.w*.05],side=m0.getContext('2d').getImageData(Math.max(0,Math.min(this.w-1,at[0]|0)),Math.max(0,Math.min(this.h-1,at[1]|0)),1,1).data[3]>90?1:-1;
    this.halves={m:[m0,m1],c:a,n:[nx/l*side,ny/l*side],k:0};this.o.sound&&this.o.sound(speed>1.05?'tear':'snip');this.ease(260,k=>{if(this.halves)this.halves.k=k});this.o.onhalves&&this.o.onhalves()}
  pickHalf(p){const h=this.halves,k=Math.min(26,this.W*.06),hit=i=>{const s=i?-1:1,q=this.toPhoto(p[0]-h.n[0]*k*s,p[1]-h.n[1]*k*s);return q[0]>=0&&q[1]>=0&&q[0]<this.w&&q[1]<this.h&&h.m[i].getContext('2d').getImageData(q[0]|0,q[1]|0,1,1).data[3]>90},i=hit(0)?0:hit(1)?1:-1;if(i<0){this.ease(200,t=>{if(this.halves)this.halves.k=1-t},()=>{this.halves=null;this.draw();this.o.onwhole&&this.o.onwhole()});return}this.halves=null;this.lift(h.m[i],'cut')}
  /* a small map of the photo's colours, made once */
  map(){if(this.sm)return this.sm;const k=150/Math.max(this.w,this.h),w=Math.round(this.w*k),h=Math.round(this.h*k),c=blankCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(this.B,0,0,w,h);const D=x.getImageData(0,0,w,h).data,L=new Float32Array(w*h*3);for(let i=0;i<w*h;i++){const r=D[i*4]/255,g=D[i*4+1]/255,b=D[i*4+2]/255,l=Math.cbrt(.41*r*r+.54*g*g+.05*b*b),m=Math.cbrt(.21*r*r+.68*g*g+.11*b*b),s=Math.cbrt(.09*r*r+.28*g*g+.63*b*b);L[i*3]=(.21*l+.794*m-.004*s)*62;L[i*3+1]=(1.978*l-2.429*m+.451*s)*190;L[i*3+2]=(.026*l+.783*m-.809*s)*190}return this.sm={w,h,L,D}}
  alphaMap(){const {w,h}=this.map(),c=blankCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(this.A,0,0,w,h);return x.getImageData(0,0,w,h).data}
  /* a stencil from the small map, with its edge made crisp */
  grow(on){const {w,h}=this.map();on=this.calmEdge(on,w,h);const c=blankCanvas(w,h),x=c.getContext('2d'),I=x.createImageData(w,h);for(let i=0;i<w*h;i++)if(on[i])I.data[i*4+3]=255;x.putImageData(I,0,0);const k=Math.min(4,this.w/w),m=blankCanvas(w*k,h*k),y=m.getContext('2d',{willReadFrequently:true});y.filter='none';y.drawImage(c,0,0,m.width,m.height);const E=y.getImageData(0,0,m.width,m.height);for(let i=3;i<E.data.length;i+=4)E.data[i]=E.data[i]>118?255:0;y.putImageData(E,0,0);const o=blankCanvas(this.w,this.h);o.getContext('2d').drawImage(m,0,0,this.w,this.h);return o}
  /* fills pinholes, rounds the edge off, and drops the specks */
  calmEdge(on,w,h){for(let t=0;t<2;t++){const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0,m=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=w||v>=h)continue;m++;n+=on[v*w+u]?1:0}o[y*w+x]=n>m*.48?1:0}on=o}
    const id=new Int32Array(w*h),size=[0];for(let i=0;i<w*h;i++){if(!on[i]||id[i])continue;const k=size.length,st=[i];id[i]=k;let n=0;while(st.length){const j=st.pop(),x=j%w,y=j/w|0;n++;for(const q of [x?j-1:-1,x<w-1?j+1:-1,y?j-w:-1,y<h-1?j+w:-1])if(q>=0&&on[q]&&!id[q]){id[q]=k;st.push(q)}}size.push(n)}const top=Math.max(...size);for(let i=0;i<w*h;i++)if(on[i]&&size[id[i]]<Math.max(14,top*.07))on[i]=0;return on}
  /* everything that colour, spreading for as long as it's held */
  spread(p,t){const {w,h,L}=this.map(),q=this.toPhoto(p[0],p[1]),u=Math.floor(q[0]/this.w*w),v=Math.floor(q[1]/this.h*h);if(u<0||v<0||u>=w||v>=h)return;if(!this.holding){this.holding=true;this.al=this.alphaMap();this.o.sound&&this.o.sound('down')}const i=(v*w+u)*3,far=(5+t*13)**2,on=new Uint8Array(w*h),c=this.gc=this.gc||blankCanvas(w,h),x=c.getContext('2d'),I=x.createImageData(w,h);let n=0;for(let k=0;k<w*h;k++){const a=L[k*3]-L[i],b=L[k*3+1]-L[i+1],d=L[k*3+2]-L[i+2];if(a*a*.55+b*b+d*d<far&&this.al[k*4+3]>90){on[k]=1;n++}else{I.data[k*4]=22;I.data[k*4+1]=10;I.data[k*4+2]=36;I.data[k*4+3]=205}}if(n>w*h*.8)return;x.putImageData(I,0,0);this.glow=c;this.lastOn=on;this.draw();Object.defineProperty(this,'glowMask',{configurable:true,writable:true,value:{late:on}})}
  /* far off: nothing but the colours it's made of, by how much there is of each */
  far(){const {w,h,L,D}=this.map(),al=this.alphaMap(),K=6,ix=[];for(let i=0;i<w*h;i++)if(al[i*4+3]>90)ix.push(i);if(ix.length<60)return this.draw();const r=numbers(ix.length);let C=[ix[r()*ix.length|0]].map(i=>[L[i*3],L[i*3+1],L[i*3+2]]);while(C.length<K){let b=-1,bi=ix[0];for(let n=0;n<220;n++){const i=ix[r()*ix.length|0],d=Math.min(...C.map(c=>(L[i*3]-c[0])**2+(L[i*3+1]-c[1])**2+(L[i*3+2]-c[2])**2));if(d>b){b=d;bi=i}}C.push([L[bi*3],L[bi*3+1],L[bi*3+2]])}
    const G=new Uint8Array(w*h).fill(255);for(let t=0;t<7;t++){const S=C.map(()=>[0,0,0,0]);for(const i of ix){let b=1e9,g=0;for(let c=0;c<K;c++){const d=(L[i*3]-C[c][0])**2+(L[i*3+1]-C[c][1])**2+(L[i*3+2]-C[c][2])**2;if(d<b){b=d;g=c}}G[i]=g;const s=S[g];s[0]+=L[i*3];s[1]+=L[i*3+1];s[2]+=L[i*3+2];s[3]++}C=C.map((c,g)=>S[g][3]?[S[g][0]/S[g][3],S[g][1]/S[g][3],S[g][2]/S[g][3]]:c)}
    const B=C.map((_,g)=>({g,n:0,r:0,gr:0,b:0}));for(const i of ix){const b=B[G[i]];b.n++;b.r+=D[i*4];b.gr+=D[i*4+1];b.b+=D[i*4+2]}const l=B.filter(b=>b.n>ix.length*.006).sort((a,b)=>b.n-a.n),sum=l.reduce((n,b)=>n+Math.max(b.n/ix.length,.075),0);let y=0;this.blocks=l.map(b=>{const k=Math.max(b.n/ix.length,.075)/sum,o={g:b.g,c:`rgb(${b.r/b.n|0},${b.gr/b.n|0},${b.b/b.n|0})`,y,k};y+=k;return o});this.G=G;this.bk=0;this.o.sound&&this.o.sound('up');this.ease(320,k=>{this.bk=k});this.o.onfar&&this.o.onfar()}
  drawBlocks(x){const k=this.bk,H=this.H-16,r=numbers(5);this.put(x,this.V);x.globalAlpha=k;for(const b of this.blocks){const y=8+b.y*H,h=b.k*H,j=()=>r()*9;trace(x,[[8+j()+(1-k)*this.W*.4,y+j()*.5],[this.W-8-j()-(1-k)*this.W*.4,y+j()*.5],[this.W-8-j(),y+h-4],[8+j(),y+h-4]]);x.fillStyle=b.c;x.strokeStyle=INK;x.lineWidth=5;x.lineJoin='round';x.fill();x.stroke()}x.globalAlpha=1}
  pickBlock(p){const H=this.H-16,y=(p[1]-8)/H,b=this.blocks.find(b=>y>=b.y&&y<b.y+b.k);this.blocks=null;if(!b){this.draw();return}const on=new Uint8Array(this.G.length);for(let i=0;i<on.length;i++)on[i]=this.G[i]===b.g?1:0;this.lift(this.grow(on),'far')}
  /* a piece by chance: a ragged one, from somewhere with something in it */
  chance(size=1,quiet){const {w,h,L}=this.map(),al=this.alphaMap(),one=()=>{const r=(.12+Math.random()*.09)*Math.max(w,h)*size,cx=r*.7+Math.random()*(w-r*1.4),cy=r*.7+Math.random()*(h-r*1.4);let n=0,on=0,m=0,v=0;for(let y=Math.max(0,cy-r|0);y<Math.min(h,cy+r);y+=3)for(let x=Math.max(0,cx-r|0);x<Math.min(w,cx+r);x+=3){const i=y*w+x;n++;if(al[i*4+3]>90){on++;m+=L[i*3];v+=L[i*3]**2+L[i*3+1]**2+L[i*3+2]**2}}if(on<n*.6)return null;return {cx,cy,r,s:v/on-(m/on)**2}};let b=null;for(let i=0;i<14;i++){const q=one();if(q&&(!b||q.s>b.s))b=q}if(!b)return this.draw();const k=this.w/w,N=17,P=[];for(let i=0;i<N;i++){const a=i/N*6.283,r=b.r*(.72+Math.random()*.42);P.push([(b.cx+Math.cos(a)*r*1.1)*k,(b.cy+Math.sin(a)*r)*k])}this.o.sound&&this.o.sound('tear');return this.lift(this.shape(P),'shake',quiet)}
  /* all that's left, as one piece */
  rest(){const m=blankCanvas(this.w,this.h);m.getContext('2d').drawImage(this.A,0,0);return this.lift(m,'rest',true)}
  /* the hole somebody's pointed at, and the new photo that goes under it */
  holeAt(q){const {w,h}=this.map(),al=this.alphaMap(),u=Math.floor(q[0]/this.w*w),v=Math.floor(q[1]/this.h*h),on=new Uint8Array(w*h),st=[v*w+u];while(st.length){const i=st.pop();if(on[i]||al[i*4+3]>90)continue;on[i]=1;const x=i%w,y=i/w|0;if(x)st.push(i-1);if(x<w-1)st.push(i+1);if(y)st.push(i-w);if(y<h-1)st.push(i+w)}let X0=w,X1=0,Y0=h,Y1=0;for(let i=0;i<on.length;i++)if(on[i]){const x=i%w,y=i/w|0;X0=Math.min(X0,x);X1=Math.max(X1,x);Y0=Math.min(Y0,y);Y1=Math.max(Y1,y)}for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!on[i]&&(on[i-1]===1||on[i+1]===1||on[i-w]===1||on[i+w]===1))on[i]=2}return {on,box:[X0,Y0,X1,Y1].map((n,i)=>n/(i%2?h:w)*(i%2?this.h:this.w))}}
  startFill(hole,img){this.hole=hole;const same=Math.abs(img.width/img.height-this.w/this.h)<.2,s=this.at[2],k=same?1:Math.max((hole.box[2]-hole.box[0])/this.w,(hole.box[3]-hole.box[1])/(img.height/img.width*this.w))*1.25;this.fill={img,k,x:same?0:(hole.box[0]+hole.box[2])/2*s-this.w*s*k/2,y:same?0:(hole.box[1]+hole.box[3])/2*s-img.height/img.width*this.w*s*k/2};this.draw()}
  endFill(ok){const f=this.fill;this.fill=null;if(ok&&f){const m=this.grow(this.hole.on.map(n=>n?1:0)),g=blankCanvas(this.w,this.h),x=g.getContext('2d'),s=this.at[2];x.drawImage(f.img,f.x/s,f.y/s,this.w*f.k,f.img.height/f.img.width*this.w*f.k);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);this.B.getContext('2d').drawImage(g,0,0);const V=this.V.getContext('2d');V.globalCompositeOperation='destination-over';V.drawImage(g,0,0);V.globalCompositeOperation='source-over';this.A.getContext('2d').drawImage(m,0,0);this.sm=null}this.draw()}
  ease(ms,f,then){if(this.o.still){f(1);this.draw();then&&then();return}this.busy=true;const t0=performance.now(),go=n=>{if(this.dead)return;const t=Math.min(1,(n-t0)/ms);f(1-(1-t)**3);this.draw();t<1?requestAnimationFrame(go):(this.busy=false,then&&then())};requestAnimationFrame(go)}
}
/* a held colour is only a list until it's let go */
{const lift=Scissors.prototype.lift;Scissors.prototype.lift=function(m,how,quiet){return lift.call(this,m&&m.late?this.grow(m.late):m,how,quiet)}}

/* an emoji flattened to ink, white and one colour, with an outline */
function makePic(e,colour){const N=320,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.font='234px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,N/2,N/2+12);let im;try{im=x.getImageData(0,0,N,N)}catch(_){return null}
  const p=im.data,on=new Uint8Array(N*N);let n=0,hue=0,x0=N,x1=0,y0=N,y1=0;for(let i=0;i<N*N;i++)if(p[i*4+3]>110){on[i]=1;n++;hue+=Math.max(p[i*4],p[i*4+1],p[i*4+2])-Math.min(p[i*4],p[i*4+1],p[i*4+2]);const X=i%N,Y=i/N|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
  if(n<2300||x1-x0<48)return null;const main=[1,3,5].map(k=>parseInt(colour.slice(k,k+2),16)),W=[255,255,255],K=[22,10,36],ls=[];for(let i=0;i<N*N;i+=7)if(on[i])ls.push(p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11);ls.sort((a,b)=>a-b);const lo=Math.min(85,ls[ls.length*.16|0]),hi=Math.max(190,ls[ls.length*.84|0]);
  const out=x.createImageData(N,N),o=out.data;for(let i=0;i<N*N;i++){let q=null;if(on[i]){const l=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;q=l<lo?K:l>hi?W:main}else{const X=i%N,Y=i/N|0;for(let a=0;a<12&&!q;a++){const u=Math.round(X+Math.cos(a*.5236)*8.5),v=Math.round(Y+Math.sin(a*.5236)*8.5);if(u>=0&&v>=0&&u<N&&v<N&&on[v*N+u])q=K}}if(q){o[i*4]=q[0];o[i*4+1]=q[1];o[i*4+2]=q[2];o[i*4+3]=255}}
  x.putImageData(out,0,0);let sx=0,sn=0;const top=y0+(y1-y0)*.42;for(let Y=y0;Y<top;Y++)for(let X=x0;X<=x1;X++)if(on[Y*N+X]){sx+=X;sn++}
  return {img:c.toDataURL('image/png'),e:[Math.round((sn?sx/sn:N/2)/N*100),Math.round((y0+(y1-y0)*.33)/N*100),21]}}
