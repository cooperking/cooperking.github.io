(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='781bb1aaf0'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('781bb1aaf0'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// A question on the sheet. It has the whole of it while it is read. Then it goes up to its place in one slow movement, and the choices are uncovered under it, each with a piece of its own.
// QZ.askCut(host, {t: the question, ground: [colour, its lettering], cols: colours like it for the choices, opts: [{el: its button, t}], room(): [{x, y, w, h}] that words keep out of, top: what the head of the page takes, quick: hardly any time to read first, at_once: none at all, loose: the buttons stay where they are})
// gives {open, mine, pick, win, end}, or null where the words don't fit or have letters that the drawing hasn't got
{
const SPOTS={2:[[[.36,.5],[.62,.92]],[[.24,.74],[.76,.78]]],3:[[[.2,.5],[.82,.62],[.4,.92]],[[.15,.75],[.5,.8],[.85,.72]]],4:[[[.2,.5],[.84,.54],[.18,.86],[.82,.9]],[[.12,.72],[.38,.8],[.64,.72],[.9,.8]]],5:[[[.2,.47],[.82,.5],[.5,.7],[.18,.92],[.84,.9]],[[.16,.56],[.5,.6],[.84,.56],[.3,.94],[.7,.94]]],6:[[[.2,.46],[.82,.49],[.18,.69],[.84,.71],[.2,.92],[.8,.94]],[[.16,.56],[.5,.6],[.84,.56],[.16,.92],[.5,.94],[.84,.9]]]};
QZ.askCut=(host,{t,ground,cols,opts,room=()=>[],top=0,quick=false,at_once=false,loose=false,opened})=>{
  const can=QZ.pieces.can;if(!can(t)||t.length>130||!opts.every(o=>o.t&&can(o.t)&&o.t.length<44)||!SPOTS[opts.length])return null;
  const S=QZ.pieces(host,{even:true,loose}),{at,put}=S,line=[at(0),at(0)];let ask=null,cut=[0,0],open_=false,over=false,timer=0;
  const tall=()=>S.H>S.W*1.05,rest=(a,b)=>[[0,a],[S.W,b],[S.W,S.H],[0,S.H]],up=(a,b)=>[[0,0],[S.W,0],[S.W,b],[0,a]];
  S.base=goal=>goal?rest(over?-40:cut[0],over?-40:cut[1]):rest(line[0].x,line[1].x);
  // The question: the same breaks between its lines in both places, chosen so that it is as large as it can be while it has the sheet, and still easy to read afterwards
  function poster(){
    const pad=Math.min(22,S.W*.05),lim=Math.max(22,Math.min(S.W,S.H)*.075);let best=null,m=0;
    for(const o of S.ways(t)){const A=S.box([[0,0],[S.W,0],[S.W,S.H],[0,S.H]],0,[o]),B=S.box(up(...cut),0,[o]);if(!A||!B)continue;const small=B.bw/o.m,s=A.bw/o.m*Math.min(1,small/lim)**2*small**.5;if(s>m){m=s;best={l:o.l,k:o.h,m:o.m,small,x:at(A.x),y:at(A.y),bw:at(A.bw),end:[pad+B.bw/2,B.y,B.bw]}}}
    return best;
  }
  const settle=now=>{const n=ask.lab;[n.x.to,n.y.to,n.bw.to]=n.end;if(now)for(const k of['x','y','bw'])put(n[k],n[k].to)};
  function lay(){
    const f=(tall()?.4:.44)+Math.min(.14,Math.max(0,t.length-34)*.0022),y=top+f*(S.H-top),d=S.H*(tall()?.045:.04);cut=[y+d/2,y-d/2];S.M.room=room();
    const lab=poster();if(!lab)return false;ask={c:ground,a:ask?.a||at(0),lab};ask.a.to=over?0:1;
    const F=y/S.H,l=SPOTS[opts.length][tall()?0:1].map(([a,b])=>[a,F+(b-(tall()?.42:.5))/(tall()?.58:.5)*(1-F)]);
    const had=S.cells.length;if(had)S.cells.forEach((c,i)=>{c.home=l[i]});else S.cells=opts.map((o,i)=>({key:'o'+i,c:cols[i%cols.length],t:o.t,el:o.el,home:l[i],size:1,w:at(0),a:at(1),fresh:true}));
    return true;
  }
  S.behind=g=>{if(!ask)return;const p=up(line[0].x,line[1].x);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=ask.c[0];g.fill();g.save();g.clip();g.fillStyle=ask.c[1];S.words(ask.lab,ask.a.x);g.restore()};
  S.moves=move=>{const p=over?3.8:4.2;for(const s of line)move(s,p);if(ask){move(ask.a,7);if(ask.lab)for(const k of['x','y','bw'])move(ask.lab[k],p)}};
  S.M={shut:true};const fine=()=>lay()&&ask.lab.small>=16&&(S.plan(6,true),S.cells.every(c=>c.lab&&c.lab.bw.to/c.lab.m>=15));if(!fine()){S.end();return null}
  put(line[0],S.H+60);put(line[1],S.H+60);S.cover();
  S.sized=()=>{lay();if(open_)settle(true);if(over)return;for(let i=0;i<2;i++)put(line[i],open_?cut[i]:S.H+60)};
  function open(){if(open_)return;open_=true;clearTimeout(timer);settle();line[0].to=cut[0];line[1].to=cut[1];S.M.shut=false;S.cover();S.go();opened?.()}
  const early=e=>{if(!open_&&!e.target.closest('.not_'))open()};host.addEventListener('pointerdown',early);const key=e=>{if(!open_&&/^[1-6a-f]$|^Enter$|^ $|^Arrow/i.test(e.key)&&!e.metaKey&&!e.ctrlKey)open()};addEventListener('keydown',key,true);
  if(at_once){open();for(const s of line)put(s,s.to);settle(true);put(ask.a,1);S.draw()}else timer=setTimeout(open,quick?700:Math.min(4200,900+t.length*36));S.go();
  return{S,open,
    // The choice that this player has pressed, which can still be changed
    mine(i){open();S.M.share=c=>c.key==='o'+i?1.6:1;S.plan(6)},
    // The choice that was pressed stays larger than the others
    pick(i){S.M.at='';S.M.shut=true;S.M.share=c=>c.key==='o'+i?1.7:1;S.plan(7)},
    // The right one takes the sheet
    win(i,{room:r}={}){open();over=true;S.M.at='';S.M.shut=true;const w='o'+i;S.M.big=w;S.M.share=c=>c.key===w?1:0;if(r)S.M.room=r;for(const c of S.cells)c.a.to=c.key===w?1:0;ask.a.to=0;line[0].to=line[1].to=-40;S.plan(3.8);return cols[i%cols.length]},
    end(){clearTimeout(timer);removeEventListener('keydown',key,true);host.removeEventListener('pointerdown',early);S.end()}};
};
}
