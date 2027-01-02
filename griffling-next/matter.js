/* what gets cut: where its edges are, and where each bit of it ends up. everything's in hundredths of the box it's drawn in */
const Matter=(()=>{
const I=[1,0,0,1,0,0];
/* m after n */
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const at=(m,[x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const inv=m=>{const d=m[0]*m[3]-m[1]*m[2]||1e-9;return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
/* moved, turned and sized about the middle */
const about=(tx,ty,deg=0,s=1,cx=50,cy=50)=>{const a=deg*Math.PI/180,c=Math.cos(a)*s,n=Math.sin(a)*s;return [c,n,-n,c,cx+tx-c*cx+n*cy,cy+ty-n*cx-c*cy]};
const mirror={r:x=>[-1,0,0,1,2*x,0],b:y=>[1,0,0,-1,0,2*y]};mirror.l=mirror.r;mirror.t=mirror.b;
/* the part of a shape on one side of a line */
const side=(P,[x1,y1,x2,y2],k)=>{const f=([x,y])=>((x2-x1)*(y-y1)-(y2-y1)*(x-x1))*k,o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=f(a),v=f(b);if(u>=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return o};
const area=P=>Math.abs(P.reduce((n,a,i)=>{const b=P[(i+1)%P.length];return n+a[0]*b[1]-b[0]*a[1]},0))/2;
const boxOf=L=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const f of L)for(const p of f.p){const [x,y]=at(f.m,p);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return [a,b,c,d]};
const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
/* a jagged half, for a tear */
const jag=([x1,y1,x2,y2],k,amp)=>{const n=13,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,ux=-dy/l*k,uy=dx/l*k,o=[];for(let i=0;i<=n;i++){const a=i===0||i===n?0:(i%2?1:-1)*amp*(.5+(i*7%5)/5);o.push([x1+dx*i/n-dy/l*a,y1+dy*i/n+dx/l*a])}return [...o,[x2+ux*400,y2+uy*400],[x1+ux*400,y1+uy*400]]};
const cutOf=(f,l,k)=>{const q=inv(f.m),p=side(f.p.map(v=>at(f.m,v)),l,k);return p.length>2&&area(p)>.6?{...f,p:p.map(v=>at(q,v))}:null};
const LINE=[62,-10,38,110];
/* what each thing that's done to it does: which side of which line, and where that goes */
function parts(w,g={}){const l=g.l||LINE;
  if(w==='cut'){const n=Math.hypot(l[2]-l[0],l[3]-l[1])||1,nx=-(l[3]-l[1])/n,ny=(l[2]-l[0])/n,s=nx<0?-1:1;return [1,-1].map(k=>({l,k,t:[nx*k*9,ny*k*9,k*4*s,1]}))}
  if(w==='tear'){const a=g.a===undefined?1.2:g.a,ux=Math.cos(a),uy=Math.sin(a),z=[50+ux*12+uy*90,50+uy*12-ux*90,50+ux*12-uy*90,50+uy*12+ux*90];return [1,-1].map(k=>{const near=((z[2]-z[0])*(50-z[1])-(z[3]-z[1])*(50-z[0]))*k>0;return {l:z,k,jag:3.2,gone:!near,t:near?[-ux*5,-uy*5,-2,1]:[ux*34,uy*34+10,ux<0?-18:18,1]}}).sort((a,b)=>a.gone-b.gone)}
  if(w==='fold'){const e=g.e||'r',v=g.f||{r:58,l:42,b:58,t:42}[e],z=e==='r'||e==='l'?[v,-200,v,300]:[300,v,-200,v],far=e==='r'||e==='b'?-1:1;const flip=e==='r'||e==='l';return [{l:z,k:flip?(e==='r'?1:-1):(e==='b'?-1:1)*-1,t:[0,0,0,1]},{l:z,k:flip?(e==='r'?-1:1):(e==='b'?1:-1)*-1,fold:e,v,t:null}]}
  if(w==='shake')return [[0,0,-7,-3,-9],[1,0,8,-9,11],[0,1,-9,8,7],[1,1,9,5,-12]].map(([x,y,dx,dy,r])=>({q:[x,y],t:[dx,dy,r,1]}));
  if(w==='turn')return [{t:[0,0,180,1]}];
  if(w==='blend')return [{l:[-60,54,160,44],k:-1,t:[-2,-17,-3,1]},{l:[-60,54,160,44],k:1,t:[2,17,2,1]},{src:'other',t:[g.side<0?-22:22,0,8,.5]}];
  if(w==='bring')return [{t:[-22,0,0,.86]},{src:'guest',t:[40,13,0,.62]}];
  return [{t:[0,0,0,1]}]}
/* one more thing done to a set of bits */
function act(L,s,last){const g=s.geo||{},out=[],whole={p:rect([0,0,100,100]),m:I,z:[]};
  if(s.w==='many'||s.w==='up')return L;
  if(s.w==='down'){const c=g.at||[50,46],r=27;let o=L;for(const [l,k] of [[[c[0]-r,-300,c[0]-r,400],-1],[[c[0]+r,-300,c[0]+r,400],1],[[-300,c[1]-r,400,c[1]-r],1],[[-300,c[1]+r,400,c[1]+r],-1]])o=o.map(f=>cutOf(f,l,k)).filter(Boolean);return o.length?o:L}
  parts(s.w,g).forEach((q,i)=>{if(s.w==='cut'&&s.pick!==undefined&&i!==s.pick)return;if(q.gone&&!last)return;
    const base=q.src?[{...whole,src:q.src,thing:s.thing===undefined?g.thing:s.thing,see:s.see||''}]:L;
    for(const f of base){let h=f;if(q.l){h=cutOf(f,q.l,q.k);if(!h)continue;if(q.jag){const v=inv(f.m);h={...h,z:[...f.z,jag(q.l,q.k,q.jag).map(p=>at(v,p))]}}}
      if(q.q){const [x,y]=q.q;h=cutOf(h,[50,-300,50,400],x?-1:1);h=h&&cutOf(h,[-300,50,400,50],y?1:-1);if(!h)continue}
      const t=q.fold?mirror[q.fold](q.v):about(...(s.w==='cut'&&s.pick!==undefined?[0,0,q.t[2],1]:q.t));out.push({...h,m:mul(t,h.m),back:q.fold?!h.back:h.back,gone:q.gone||h.gone})}});
  return out.length?out.slice(0,40):L}
/* made as big as the box allows, in the middle. gives the bits and how they were moved */
function fit(L,zoom=1){const b=boxOf(L.filter(f=>!f.gone).length?L.filter(f=>!f.gone):L),w=b[2]-b[0]||1,h=b[3]-b[1]||1,s=Math.min(100/w,100/h)*zoom,c=[(b[0]+b[2])/2,(b[1]+b[3])/2],m=[s,0,0,s,50-s*c[0],50-s*c[1]];return {L:L.map(f=>({...f,m:mul(m,f.m)})),s,c,w:w*s,h:h*s}}
/* all of it so far */
function state(box,steps){let r=fit([{p:rect(box),m:I,z:[]}]);(steps||[]).forEach((s,i)=>{r=fit(act(r.L,s,i===steps.length-1),s.w==='up'?.5:1)});return r}
const poly=P=>'polygon('+P.map(p=>p[0].toFixed(2)+'% '+p[1].toFixed(2)+'%').join(',')+')';
const css=m=>`translate(${m[4].toFixed(2)}%,${m[5].toFixed(2)}%) matrix(${[m[0],m[1],m[2],m[3]].map(v=>v.toFixed(4)).join(',')},0,0)`;
/* the bits as html. art gives what each one's a copy of */
const html=(r,art)=>r.L.map(f=>{let h=art(f);for(const z of f.z)h=`<div class="in_" style="clip-path:${poly(z)}">${h}</div>`;return `<div class="lay${f.back?' back_':''}${f.gone?' gone__':''}" style="transform:${css(f.m)};clip-path:${poly(f.p)}">${h}</div>`}).join('');
return {state,html,parts,about,jag,poly,rect,side}})();

/* words set as tight as a poster: every line as wide as the next, the lines that read best together */
const Lockup=(()=>{let x=null;const seen={};const F=s=>`900 ${s}px Archivo,Arial,sans-serif`;
  const wide=t=>{if(!x)x=document.createElement('canvas').getContext('2d');x.font=F(100);return x.measureText(t).width/100-t.length*.035+.035};
  return (text,W=200,most=132,cap=92)=>{const key=text+W+'|'+most+(document.fonts&&document.fonts.check(F(20))?1:0);if(seen[key])return seen[key];const w=text.split(/\s+/).filter(Boolean),n=w.length;let best=null;
    const tryOut=cuts=>{const L=[];let a=0;for(const c of [...cuts,n]){L.push(w.slice(a,c).join(' '));a=c}const S=L.map(t=>Math.min(cap,W/wide(t))),H=S.reduce((q,s)=>q+s*.86,0),big=Math.max(...S),k=Math.min(1,most/H),small=Math.min(...S)*k,score=small*2-Math.max(0,1-k)*40-(big/Math.min(...S)-1)*3+Math.min(H,most)*.22;if(!best||score>best.score)best={score,L,S,H,k}};
    const go=(from,cuts,left)=>{if(!left)return tryOut(cuts);for(let i=from;i<=n-left;i++)go(i+1,[...cuts,i],left-1)};for(let k=0;k<Math.min(5,n);k++)if(n<11||k<4)go(1,[],k);
    let y=0;const lines=best.L.map((t,i)=>{const s=best.S[i]*best.k;y+=s*.86;return {t,s,y:y-s*.1,w:wide(t)*s}}),r={lines,h:y+Math.min(...lines.slice(-1).map(l=>/[gjpqy,]/.test(l.t)?l.s*.13:l.s*.03)),w:Math.max(...lines.map(l=>l.w))};return seen[key]=r}})();

/* photos stay on the device */
const Pics=(()=>{let db=null;const mem={};
  const open=()=>db=db||new Promise((ok,no)=>{try{const q=indexedDB.open('griffling',1);q.onupgradeneeded=()=>q.result.createObjectStore('pics');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});
  const run=(mode,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction('pics',mode),q=f(t.objectStore('pics'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
  return {mem,put(k,v){mem[k]=v;return run('readwrite',s=>s.put(v,k)).catch(()=>{})},
    get(k){return k in mem?Promise.resolve(mem[k]):run('readonly',s=>s.get(k)).then(v=>mem[k]=v===undefined?null:v).catch(()=>mem[k]=null)},
    drop(k){mem[k]=null;return run('readwrite',s=>s.delete(k)).catch(()=>{})},clear(){for(const k in mem)mem[k]=null;return run('readwrite',s=>s.clear()).catch(()=>{})},
    async shrink(file,most=1100){const u=URL.createObjectURL(file);try{const i=await new Promise((ok,no)=>{const q=new Image();q.onload=()=>ok(q);q.onerror=no;q.src=u}),k=Math.min(1,most/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return {u:c.toDataURL('image/jpeg',.82),w:c.width,h:c.height}}finally{URL.revokeObjectURL(u)}}}})();
