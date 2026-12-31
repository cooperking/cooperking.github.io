(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='feb3e14a8e'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('feb3e14a8e'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:0;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A question on the sheet. It has the whole of it while it is read. Then it goes up to its place in one slow movement, and the choices are uncovered under it, each with a piece of its own.
// QZ.askCut(host, {t: the question, ground: [colour, its lettering], cols: colours like it for the choices, opts: [{el: its button, t}], room(): [{x, y, w, h}] that words keep out of, top: what the head of the page takes, quick: hardly any time to read first, at_once: none at all, loose: the buttons stay where they are, pic: an element with a picture, which is large while the question is read and has its place beside it afterwards})
// gives {open, mine, pick, win, end}, or null where the words don't fit or have letters that the drawing hasn't got
{
// The colours that go with a ground, for whatever is pressed and isn't on the sheet: --p1 to --p5 on the page, each with its lettering, --q1 to --q5
const SIX=['#ffcb1f','#2f5bff','#1fc98a','#ff5a3c','#ff9ad5','#5a2fd6'],light=c=>!['#2f5bff','#5a2fd6'].includes(c);
QZ.hues=(c,e=document.documentElement)=>{const t=document.createElement('i');t.style.color=c;document.body.append(t);const at=getComputedStyle(t).color.match(/[\d.]+/g).slice(0,3).map(Number);t.remove();const six=SIX.filter(h=>[1,3,5].reduce((s,i,k)=>s+Math.abs(parseInt(h.slice(i,i+2),16)-at[k]),0)>=110);e.style.setProperty('--pb',six.find(light));for(let i=0;i<5;i++){e.style.setProperty('--p'+(i+1),six[i]);e.style.setProperty('--q'+(i+1),light(six[i])?'#17122b':'#fff')}};
const SPOTS={2:[[[.36,.5],[.62,.92]],[[.24,.74],[.76,.78]]],3:[[[.2,.5],[.82,.62],[.4,.92]],[[.15,.75],[.5,.8],[.85,.72]]],4:[[[.2,.5],[.84,.54],[.18,.86],[.82,.9]],[[.12,.72],[.38,.8],[.64,.72],[.9,.8]]],5:[[[.2,.47],[.82,.5],[.5,.7],[.18,.92],[.84,.9]],[[.16,.56],[.5,.6],[.84,.56],[.3,.94],[.7,.94]]],6:[[[.2,.46],[.82,.49],[.18,.69],[.84,.71],[.2,.92],[.8,.94]],[[.16,.56],[.5,.6],[.84,.56],[.16,.92],[.5,.94],[.84,.9]]]};
QZ.askCut=(host,{t,ground,cols,opts,room=()=>[],top=0,quick=false,at_once=false,loose=false,pic=null,opened,foot=0})=>{
  const can=QZ.pieces.can;if(QZ.pieces.plain()||!can(t)||t.length>130||!opts.every(o=>o.t&&can(o.t)&&o.t.length<44)||!SPOTS[opts.length])return null;
  const S=QZ.pieces(host,{even:true,loose}),{at,put}=S,line=[at(0),at(0)];let ask=null,cut=[0,0],open_=false,over=false,timer=0;
  const tall=()=>S.H>S.W*1.05,low=()=>S.H-(over?0:foot),rest=(a,b)=>[[0,a],[S.W,b],[S.W,Math.max(b+1,low())],[0,Math.max(a+1,low())]],up=(a,b)=>[[0,0],[S.W,0],[S.W,b],[0,a]];
  S.base=goal=>goal?rest(over?-40:cut[0],over?-40:cut[1]):rest(line[0].x,line[1].x);
  // Where the picture is, and the place that is left for the question: at first, and once the choices are there
  const shot=pic?{x:at(0),y:at(0),w:at(0),h:at(0)}:null,rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const parts=()=>{const W=S.W,H=low(),p=Math.min(22,W*.05),y=Math.min(...cut);if(!pic)return{A:rect(0,0,W,H),B:up(...cut)};return tall()?{a:[p,top+p*.3,W-2*p,(H-top)*.5],b:[p,top+p*.3,W-2*p,(y-top)*.62],A:rect(0,top+(H-top)*.5,W,H-top-(H-top)*.5),B:[[0,top+(y-top)*.62],[W,top+(y-top)*.62],[W,cut[1]],[0,cut[0]]]}:{a:[p,top+p,W*.46-p,H-top-2*p],b:[p,top+p*.4,W*.4-p,y-top-p*1.4],A:rect(W*.46,top,W*.54,H-top),B:[[W*.4,top],[W,top],[W,cut[1]],[W*.4,cut[0]+(cut[1]-cut[0])*.4]]}};
  const hang=(l,now)=>['x','y','w','h'].forEach((k,i)=>{if(now)put(shot[k],l[i]);else shot[k].to=l[i]}),show=()=>{const s=pic.style;s.left=shot.x.x+'px';s.top=shot.y.x+'px';s.width=shot.w.x+'px';s.height=shot.h.x+'px'};
  // The question: the same breaks between its lines in both places, chosen so that it is as large as it can be while it has the sheet, and still easy to read afterwards
  function poster(){
    const pad=Math.min(22,S.W*.05),lim=Math.max(22,Math.min(S.W,S.H)*.075);let best=null,m=0;const P=parts();
    for(const o of S.ways(t)){const A=S.box(P.A,0,[o]),B=S.box(P.B,0,[o]);if(!A||!B)continue;const small=B.bw/o.m,s=A.bw/o.m*Math.min(1,small/lim)**2*small**.5;if(s>m){m=s;best={l:o.l,k:o.h,m:o.m,small,x:at(A.x),y:at(A.y),bw:at(A.bw),end:[(pic&&!tall()?S.W*.4:0)+pad+B.bw/2,B.y,B.bw]}}}
    return best;
  }
  const settle=now=>{const n=ask.lab;[n.x.to,n.y.to,n.bw.to]=n.end;if(now)for(const k of['x','y','bw'])put(n[k],n[k].to)};
  let told=null;
  // What the answer keeps out of: what was said, and the picture
  const away=()=>[...(told||room()),...(pic?[{x:tall()?0:shot.x.to,y:0,w:tall()?S.W:shot.w.to+10,h:shot.y.to+shot.h.to+4}]:[])];
  function lay(){
    const f=(tall()?.4:.44)+Math.min(.14,Math.max(0,t.length-34)*.0022)+(pic?tall()?.14:.08:0),y=top+f*(low()-top),d=S.H*(tall()?.045:.04);cut=[y+d/2,y-d/2];S.M.room=over?away():room();
    const lab=poster();if(!lab)return false;ask={c:ground,a:ask?.a||at(0),lab};ask.a.to=over?0:1;if(pic)hang(open_?parts().b:parts().a,true),show();if(over)S.M.room=away();
    const F=y/S.H,Z=low()/S.H,l=SPOTS[opts.length][tall()?0:1].map(([a,b])=>[a,F+(b-(tall()?.42:.5))/(tall()?.58:.5)*(Z-F)]);
    const had=S.cells.length;if(had)S.cells.forEach((c,i)=>{c.home=l[i]});else S.cells=opts.map((o,i)=>({key:'o'+i,c:cols[i%cols.length],t:o.t,el:o.el,home:l[i],size:1,w:at(0),a:at(1),fresh:true}));
    return true;
  }
  S.behind=g=>{if(!ask)return;const p=up(line[0].x,line[1].x);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=ask.c[0];g.fill();g.save();g.clip();g.fillStyle=ask.c[1];S.words(ask.lab,ask.a.x);g.restore()};
  S.moves=move=>{const p=over?3.8:5;for(const s of line)move(s,p);if(ask){move(ask.a,7);if(ask.lab)for(const k of['x','y','bw'])move(ask.lab[k],p)}if(pic){for(const k in shot)move(shot[k],p);show()}};
  S.M={shut:true};const fine=()=>lay()&&ask.lab.small>=16&&(S.plan(6,true),S.cells.every(c=>c.lab&&c.lab.bw.to/c.lab.m>=15));if(!fine()){S.end();return null}
  put(line[0],S.H+60);put(line[1],S.H+60);S.cover();
  S.sized=()=>{lay();if(open_)settle(true);if(over)return;for(let i=0;i<2;i++)put(line[i],open_?cut[i]:S.H+60)};
  function open(){if(open_)return;open_=true;clearTimeout(timer);settle();if(pic)hang(parts().b);line[0].to=cut[0];line[1].to=cut[1];S.M.shut=false;S.hush(quick?620:860);S.cover();S.go();opened?.()}
  const early=e=>{if(!open_&&!e.target.closest('.not_'))open()};host.addEventListener('pointerdown',early);const key=e=>{if(!open_&&/^[1-6a-f]$|^Enter$|^ $|^Arrow/i.test(e.key)&&!e.metaKey&&!e.ctrlKey)open()};addEventListener('keydown',key,true);
  if(at_once){open();for(const s of line)put(s,s.to);settle(true);if(pic)hang(parts().b,true),show();put(ask.a,1);for(const c of S.cells){c.wait=0;put(c.a,1)}S.draw()}else timer=setTimeout(open,quick?700:Math.min(4200,900+t.length*36));S.go();
  return{S,open,
    // The choice that this player has pressed, which can still be changed
    mine(i){open();S.M.share=c=>c.key==='o'+i?1.4:1;S.plan(6);S.choose('o'+i)},
    // The choice that was pressed stays larger than the others
    pick(i){S.M.at='';S.M.shut=true;S.M.share=c=>c.key==='o'+i?1.4:1;S.plan(7);S.choose('o'+i)},
    // The right one takes the sheet
    win(i,{room:r}={}){open();over=true;S.M.at='';S.M.shut=true;const w='o'+i;S.M.big=w;S.M.share=c=>c.key===w?1:0;if(r)told=r;S.M.room=away();for(const c of S.cells)c.a.to=c.key===w?1:0;S.choose();ask.a.to=0;S.go();setTimeout(()=>{line[0].to=line[1].to=-40;S.plan(3.8)},matchMedia('(prefers-reduced-motion:reduce)').matches?0:260);return cols[i%cols.length]},
    end(){clearTimeout(timer);removeEventListener('keydown',key,true);host.removeEventListener('pointerdown',early);S.end()}};
};
}
// A number that is slid to, on the sheet: the number stands still, and the colour rises and falls behind it with the finger, from where it was. Slowly for one at a time, quickly for a long way. A tap changes nothing.
// QZ.askSlide(host, {input: the page's own slider, which has the value, out: where the page says it, ends: how the least and the most are said, ...as for askCut, col: [colour, its lettering], foot: what has to stay in sight below})
// gives {open, told(text, value), end}
{
const mix=(a,b,t)=>a+(b-a)*t,between=(x,a,b)=>Math.max(a,Math.min(b,x));
QZ.askSlide=(host,{t,ground,col,input,out,ends=[],room=()=>[],top=0,foot=0,quick=false,at_once=false,loose=false})=>{
  if(QZ.pieces.plain()||!QZ.pieces.can(t)||t.length>130||!input||!(+input.max>+input.min))return null;
  const S=QZ.pieces(host,{loose}),{at,put}=S,lo=+input.min,hi=+input.max,st=+input.step||1,level=at(0),a=at(0),grip=at(0),fade=at(1);let v=between(+input.value,lo,hi),ask=null,num=null,open_=false,over=false,timer=0,text='',from=0,when_=0,pace=4;
  const Y=n=>{const low=S.H-Math.max(foot+30,S.H*.07),high=top+(S.H-top)*.42;return low+(high-low)*(n-lo)/(hi-lo)},isD=c=>/\d/.test(c),cell=Math.max(...'0123456789'.split('').map(QZ.pieces.wide)),wid=s=>[...s].reduce((w,c)=>w+(isD(c)?cell:QZ.pieces.wide(c)+.02),0),said=()=>out?.textContent.trim().replace(/^Slide to your answer$/,'')||(e=>/\d/.test(e)?e.replace(/[\d.,]*\d/,String(+v.toPrecision(12))):String(+v.toPrecision(12)))(ends[1]||'');
  function poster(){let best=null,m=0;const W=S.W,H=S.H,pad=Math.min(22,W*.05),lim=Math.max(22,Math.min(W,H)*.075);for(const o of S.ways(t)){const A=S.box([[0,0],[W,0],[W,H],[0,H]],0,[o]),B=S.box([[0,0],[W,0],[W,top+(H-top)*.36],[0,top+(H-top)*.36]],0,[o]);if(!A||!B)continue;const small=B.bw/o.m,s=A.bw/o.m*Math.min(1,small/lim)**2*small**.5;if(s>m){m=s;best={l:o.l,k:o.h,m:o.m,small,x:at(A.x),y:at(A.y),bw:at(A.bw),end:[pad+B.bw/2,B.y,B.bw]}}}return best}
  const settle=now=>{const n=ask;[n.x.to,n.y.to,n.bw.to]=n.end;if(now)for(const k of['x','y','bw'])put(n[k],n[k].to)};
  function lay(){S.M.room=room();ask=poster();if(!ask||ask.small<16)return false;const y0=top+(S.H-top)*.4,y1=S.H-Math.max(foot,S.H*.05),w=Math.max(1.2,...ends.map(wid),wid(said()));const z=Math.min((y1-y0)*.92/S.CAP,(S.W-96)/w);num={z,x:at(over?S.W/2:Math.min(S.W/2,S.W-74-w*z/2)),y:at((y0+y1)/2+z*S.CAP/2)};return z>30}
  function figures(g){const s=text,z=num.z;let x=num.x.x-wid(s)*z/2;for(const c of s){const w=isD(c)?cell:QZ.pieces.wide(c)+.02;S.write(c,x+(w-QZ.pieces.wide(c))*z/2,num.y.x,z);x+=w*z}}
  S.behind=g=>{
    const y=level.x;for(const [y0,h,c] of [[0,y,ground],[y,S.H-y,col]]){if(h<=0)continue;g.save();g.beginPath();g.rect(0,y0,S.W,h);g.clip();g.fillStyle=c[0];g.fillRect(0,y0,S.W,h);g.fillStyle=c[1];if(y0===0&&ask)S.words(ask,fade.x);if(a.x>.01){g.globalAlpha=a.x;figures(g);g.globalAlpha=1}g.restore()}
    if(grip.x>.01){const x=S.W-38,r=20;g.globalAlpha=grip.x;g.lineWidth=5;g.lineCap=g.lineJoin='round';for(const u of[-1,1]){const yy=y+u*(r+15);g.strokeStyle=u<0?ground[1]:col[1];g.beginPath();g.moveTo(x-9,yy);g.lineTo(x,yy+u*9);g.lineTo(x+9,yy);g.stroke()}g.beginPath();g.arc(x,y,r+3,0,7);g.fillStyle=S.INK;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#fff';g.fill();g.globalAlpha=1}
  };
  S.moves=move=>{move(level,pace);move(a,7);move(grip,8);move(fade,7);if(num){move(num.x,4);move(num.y,4)}if(ask)for(const k of['x','y','bw'])move(ask[k],4.2)};
  S.M={shut:true};if(!lay()){S.end();return null}put(level,S.H+60);text=said();
  S.sized=()=>{lay();if(open_)settle(true);put(level,over?-40:open_?Y(v):S.H+60)};
  const change=n=>{v=between(n,lo,hi);const w=between(lo+Math.round((v-lo)/st)*st,lo,hi);input.value=w;input.dispatchEvent(new Event('input',{bubbles:true}));text=said();level.to=Y(w);S.go()};
  function open(){if(open_)return;open_=true;clearTimeout(timer);settle();level.to=Y(v);S.go();setTimeout(()=>{if(over)return;a.to=1;grip.to=input.disabled?0:1;S.go()},650)}
  const down=e=>{if(e.target.closest('.not_'))return;if(!open_)return open();from=e.clientY;when_=performance.now();moved=0;held=true;try{host.setPointerCapture(e.pointerId)}catch{}},drag=e=>{if(!held||over||input.disabled)return;const now=performance.now(),d=from-e.clientY,quickly=Math.abs(d)/Math.max(8,now-when_);from=e.clientY;when_=now;if(moved<9){moved+=Math.abs(d);return}pace=22;change(v+d*(hi-lo)/Math.max(60,Y(lo)-Y(hi))*mix(.35,1.15,between((quickly-.12)/.5,0,1)))},up=()=>{held=false};let held=false,moved=0;
  const own=()=>{if(+input.value!==v&&!held){v=+input.value;pace=12;text=said();level.to=Y(v);S.go()}};host.addEventListener('pointerdown',down);host.addEventListener('pointermove',drag);for(const n of['pointerup','pointercancel'])host.addEventListener(n,up);input.addEventListener('input',own);
  if(at_once){open();settle(true);for(const k of['x','y','bw'])put(ask[k],ask[k].to)}else timer=setTimeout(open,quick?700:Math.min(4200,900+t.length*36));S.go();
  return{S,open,slide:true,
    // The right number: the colour goes to it, and then takes the sheet
    told(w,n,low=0){open();over=true;grip.to=fade.to=0;held=false;pace=2.6;num.x.to=S.W/2;if(Number.isFinite(n))level.to=Y(between(n,lo,hi));a.to=0;S.go();setTimeout(()=>{text=String(w);const z=Math.min(num.z,(S.W-40)/wid(text));num.z=z;if(low){const m=(top+S.H-low)/2+z*S.CAP/2;put(num.y,m)}a.to=1;S.go()},420);setTimeout(()=>{pace=3.6;level.to=-40;S.go()},1500);return col},
    end(){clearTimeout(timer);for(const [n,f] of [['pointerdown',down],['pointermove',drag],['pointerup',up],['pointercancel',up]])host.removeEventListener(n,f);input.removeEventListener('input',own);S.end()}};
};
}
