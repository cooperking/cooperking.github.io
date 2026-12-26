(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='8c0a91b1b5'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('8c0a91b1b5'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Pictures that come clear slowly, and sounds played faster, slower or backwards
{
const {esc}=QZ,calm=matchMedia('(prefers-reduced-motion:reduce)'),between=(n,a,b)=>Math.max(a,Math.min(b,n));
const WAYS=[['closer','Zooming out'],['blur','Blurred, then sharp'],['tiles','Uncovered in tiles'],['blocks','Big blocks, getting smaller'],['strip','From a narrow strip']];
// The time by the quizmaster's clock, when the page has set QZ.skew, how far this device is behind
const clock=()=>Date.now()+(+QZ.skew||0);
const secsOf=fx=>between(+fx?.secs||20,3,180);
function order(n,seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);const l=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){h=Math.imul(h^h>>>15,2246822519)>>>0;const j=h%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l}

// ---- Pictures. One is running at a time
let job=null;const begun=new Map(),photos=new Map();
function stop(){if(!job)return;clearInterval(job.timer);job.see?.disconnect();job.moves?.forEach(a=>a.cancel());job=null}
// Paints a picture into fig, clearer as the time passes. o: u its address, fx {k,secs}, at when it began by the shared clock, id, hold to keep it as it is
function picture(fig,o){
  stop();if(!fig||!o)return;const id=o.id||o.u;let t=begun.get(id);
  if(!t||(o.at&&t.at!==o.at)){t={at:o.at||clock(),held:0};begun.set(id,t);if(begun.size>200)begun.delete(begun.keys().next().value)}
  if(o.hold)t.since||=clock();else if(t.since){t.held+=clock()-t.since;t.since=0}
  const pane=document.createElement('div');pane.className='pane';fig.replaceChildren(pane);
  let img=photos.get(o.u);if(!img){img=new Image();img.src=o.u;photos.set(o.u,img);if(photos.size>4)photos.delete(photos.keys().next().value)}
  const me=job={fig,pane,img,fx:o.fx||{},t,id,moves:[]};
  const go=()=>{if(job!==me)return;place(me);build(me);step(me);me.timer=setInterval(()=>step(me),200);if(window.ResizeObserver){me.see=new ResizeObserver(()=>place(me));me.see.observe(fig)}};
  img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true});
}
const part=j=>between(((j.t.since||clock())-j.t.at-j.t.held)/(secsOf(j.fx)*1000),0,1);
function place(j){
  const w=j.img.naturalWidth,h=j.img.naturalHeight,W=j.fig.clientWidth,H=j.fig.clientHeight,q=j.fig.closest('.q');if(!w||!W||!H)return;
  if(q){q.classList.toggle('tall',w/h<.85);q.classList.toggle('broad',w/h>1.9)}
  const s=Math.min(j.fig.clientWidth/w,j.fig.clientHeight/h);j.pane.style.width=Math.floor(w*s)+'px';j.pane.style.height=Math.floor(h*s)+'px';
}
function canvas(j,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');j.pane.append(c);return c}
function whole(j,most){const {naturalWidth:w,naturalHeight:h}=j.img,s=Math.min(1,most/Math.max(w,h)),c=canvas(j,Math.round(w*s),Math.round(h*s));c.getContext('2d').drawImage(j.img,0,0,c.width,c.height);return c}
// Moves an element along with the clock, in twelve steps for anyone who has asked for less movement
function move(j,e,frames){
  const len=secsOf(j.fx)*1000;if(!e.animate){j.jump=()=>{const f=frames[Math.round(part(j)*(frames.length-1))];e.style.transform=f.transform};return}
  const a=e.animate(calm.matches?frames.map(f=>({...f,easing:'steps(1,end)'})):frames,{duration:len,fill:'both'});a.currentTime=part(j)*len;if(j.t.since)a.pause();j.moves.push(a);
}
function build(j){
  const {k}=j.fx,W=j.img.naturalWidth,H=j.img.naturalHeight,line=f=>Array.from({length:13},(_,i)=>({transform:f(i/12)}));
  if(k==='closer'){const c=whole(j,1400);c.style.transformOrigin=`${between(+(j.fx.x??50),0,100)}% ${between(+(j.fx.y??50),0,100)}%`;move(j,c,line(p=>`scale(${(8**(1-p)).toFixed(3)})`))}
  else if(k==='tiles'){
    whole(j,1400);const [c,r]=W>=H?[8,5]:[5,8],l=order(c*r,j.id);
    j.tiles=l.map(n=>{const i=document.createElement('i');i.style.cssText=`left:${n%c*100/c}%;top:${Math.floor(n/c)*100/r}%;width:${100/c+.3}%;height:${100/r+.3}%`;j.pane.append(i);return i});
  }
  else if(k==='strip'){
    whole(j,1400);for(const s of [0,1]){const i=document.createElement('i');i.style.cssText=`${s?'right':'left'}:0;top:0;bottom:0;width:50.200%;transform-origin:${s?'100%':'0'} 50%`;j.pane.append(i);move(j,i,line(p=>`scaleX(${(.93*(1-p)).toFixed(4)})`))}
  }
  else if(k==='blocks'){j.c=canvas(j,4,4);j.c.className='hard'}
  else{j.c=canvas(j,4,4);j.a=document.createElement('canvas');j.b=document.createElement('canvas')}
}
function step(j){
  if(!j.fig.isConnected)return stop();const p=part(j),k=j.fx.k,W=j.img.naturalWidth,H=j.img.naturalHeight,tv=document.body.classList.contains('tv');
  if(p>=1){if(j.c&&!j.done){j.done=true;j.c.remove();whole(j,1400)}j.tiles?.forEach(i=>{i.style.opacity=0});clearInterval(j.timer);return}
  if(j.tiles)j.tiles.forEach((i,n)=>{i.style.opacity=n<Math.floor(p*j.tiles.length+.001)?0:1});
  else if(k==='blocks'){const n=Math.floor(p*16);if(n===j.at)return;j.at=n;const w=Math.max(3,Math.round(4*(45**((n/16)**1.25)))),h=Math.max(3,Math.round(w*H/W));down(j,j.c,w,h)}
  else if(j.c){
    const n=Math.floor(p*(tv?24:60));if(n===j.at)return;j.at=n;const w=Math.max(4,Math.round(5*(130**(p**1.4)))),h=Math.max(4,Math.round(w*H/W)),m=Math.min(4*w,520);
    down(j,j.a,w,h);j.b.width=m;j.b.height=Math.round(m*H/W);smooth(j.b).drawImage(j.a,0,0,j.b.width,j.b.height);j.c.width=640;j.c.height=Math.round(640*H/W);smooth(j.c).drawImage(j.b,0,0,j.c.width,j.c.height);
  }
  else j.jump?.();
}
const smooth=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return g};
// Makes a picture small in halves, so that each dot is the average of what was there
function down(j,c,w,h){
  if(!j.half){j.half=[];let s=j.img,x=j.img.naturalWidth,y=j.img.naturalHeight;while(Math.min(x,y)>8){x=Math.min(1024,Math.round(x/2));y=Math.round(x*j.img.naturalHeight/j.img.naturalWidth);const n=document.createElement('canvas');n.width=x;n.height=Math.max(1,y);smooth(n).drawImage(s,0,0,n.width,n.height);j.half.push(n);s=n}}
  const from=[...j.half].reverse().find(n=>n.width>=w)||j.img;c.width=w;c.height=h;smooth(c).drawImage(from,0,0,w,h);
}

// ---- Sounds. Plays m's sound at src on the page's own player, or through Web Audio when it is to go backwards
// Gives {stop(), mute(on), done}: done is kept when the sound has finished. Fails as player.play() does when a tap is needed first
let running=0;const PITCH=['preservesPitch','mozPreservesPitch','webkitPreservesPitch'];
const changed=m=>!!(m?.fx&&(m.fx.back||+m.fx.rate&&+m.fx.rate!==1));
async function play(player,src,m){
  const fx=m?.fx||{},rate=between(+fx.rate||1,.25,4),from=Math.max(0,+m?.from||0),len=Math.max(0,+m?.len||0);
  if(fx.back)try{return await backwards(src,rate,from,len,!!player?.muted)}catch(e){if(e?.name==='NotAllowedError')throw e}
  player.src=src;for(const k of PITCH)if(k in player)player[k]=rate===1;player.defaultPlaybackRate=player.playbackRate=rate;player.currentTime=from;await player.play();player.playbackRate=rate;running++;
  let end,timer,over=false;const done=new Promise(r=>{end=r}),finish=()=>{if(over)return;over=true;running--;clearTimeout(timer);player.removeEventListener('ended',finish);player.pause();player.defaultPlaybackRate=player.playbackRate=1;for(const k of PITCH)if(k in player)player[k]=true;end()};
  player.addEventListener('ended',finish);if(len)timer=setTimeout(finish,len/rate*1000);
  return{stop:finish,mute:on=>{player.muted=on},done};
}
async function backwards(src,rate,from,len,muted){
  const ctx=QZ.fx?.context?.();if(!ctx)throw 0;if(ctx.state!=='running'){await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,400))]);if(ctx.state!=='running')throw Object.assign(new Error('tap'),{name:'NotAllowedError'})}
  const r=await fetch(src),b=await r.arrayBuffer();if(!r.ok||b.byteLength>12e6)throw 0;
  const whole=await new Promise((yes,no)=>{const p=ctx.decodeAudioData(b,yes,no);p?.catch?.(no)}),R=whole.sampleRate,a=Math.min(whole.length-1,Math.floor(from*R)),n=Math.max(1,Math.min(whole.length-a,len?Math.floor(len*R):Math.floor(120*R)));
  const cut=ctx.createBuffer(whole.numberOfChannels,n,R);for(let c=0;c<whole.numberOfChannels;c++){const x=whole.getChannelData(c),y=cut.getChannelData(c);for(let i=0;i<n;i++)y[i]=x[a+n-1-i]}
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=cut;s.playbackRate.value=rate;g.gain.value=muted?0:1;s.connect(g);g.connect(ctx.destination);
  let end,over=false;const done=new Promise(r=>{end=r}),finish=()=>{if(over)return;over=true;running--;try{s.stop()}catch{}g.disconnect();end()};running++;s.onended=finish;s.start();
  return{stop:finish,mute:on=>{g.gain.value=on?0:1},done};
}

// ---- The editor's choices for a picture or a sound
const STYLE='.fxed{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:end}.fxed label{display:grid;gap:4px;font-weight:700;font-size:16px}.fxed select{min-height:46px;font:inherit;padding:0 10px;border-radius:9px;border:2px solid #1c142066;background:#fff;color:#1c1420}.fxed .ck{display:flex;align-items:center;gap:9px;min-height:46px}.fxed input[type=checkbox]{width:22px;height:22px}.fxed button{min-height:46px;font:700 16px Gabarito,sans-serif;padding:0 16px;border-radius:9px;border:0;background:#1c1420;color:#fff;cursor:pointer}.fxed figure{position:relative;flex:1 1 100%;height:240px;margin:0;--c3:#31243a}.fxed .pane{position:absolute;inset:0;margin:0;overflow:hidden;border-radius:8px}.fxed canvas{position:absolute;inset:0;width:100%;height:100%}.fxed .hard{image-rendering:pixelated}.fxed .pane i{position:absolute;background:var(--c3);transition:opacity .45s}.fxed [role=status]{font-size:16px;align-self:center}';
let tried=null;
function edit(box,m,change){
  if(!document.getElementById('fxcss')){const s=document.createElement('style');s.id='fxcss';s.textContent=STYLE;document.head.append(s)}
  const code=(/^#([A-Z]{5})/.exec(location.hash)||[])[1]||'',src=QZ.src(code,m),opt=(l,on)=>l.map(([v,t])=>`<option value="${v}" ${String(v)===String(on)?'selected':''}>${esc(t)}</option>`).join('');
  const save=x=>{if(x)m.fx=x;else delete m.fx;change?.(m)};stop();tried?.stop();tried=null;
  if(m.k==='pic'){
    const f=m.fx||{},n=secsOf(f);box.innerHTML=`<div class="fxed"><label>How it appears<select data-fx="k"><option value="">All at once</option>${opt(WAYS,f.k)}</select></label><label ${f.k?'':'hidden'}>Time it takes<select data-fx="secs">${opt([...new Set([10,15,20,30,45,60,n])].sort((a,b)=>a-b).map(s=>[s,`${s} seconds`]),n)}</select></label>${src?`<button type="button" ${f.k?'':'hidden'}>Try it</button>`:''}</div>`;
    const w=box.firstElementChild,[k,s]=w.querySelectorAll('select'),b=w.querySelector('button'),clear=()=>{stop();w.querySelector('figure')?.remove()};
    w.onchange=()=>{clear();for(const e of [s.parentNode,b])if(e)e.hidden=!k.value;save(k.value?{...f,k:k.value,secs:+s.value}:null)};
    if(b)b.onclick=()=>{clear();const fig=document.createElement('figure');w.append(fig);picture(fig,{u:src,fx:{...m.fx,secs:Math.min(8,secsOf(m.fx))},id:'try'+Math.random()})};
  }else if(m.k==='sound'){
    const f=m.fx||{};box.innerHTML=`<div class="fxed"><label>Speed<select>${opt([[.5,'Half speed'],[.75,'Slower'],[1,'Normal'],[1.5,'Faster'],[2,'Double speed']],+f.rate||1)}</select></label><label class="ck"><input type="checkbox" ${f.back?'checked':''}>Backwards</label>${src?'<button type="button">Listen</button>':''}<span role="status"></span></div>`;
    const w=box.firstElementChild,s=w.querySelector('select'),c=w.querySelector('input'),b=w.querySelector('button'),say=w.querySelector('[role=status]'),hush=()=>{tried?.stop();tried=null;if(b)b.textContent='Listen'};
    w.onchange=()=>{hush();const x={...(+s.value!==1?{rate:+s.value}:{}),...(c.checked?{back:true}:{})};save(Object.keys(x).length?x:null)};
    if(b)b.onclick=async()=>{if(tried)return hush();b.textContent='Stop';const h=tried={stop(){}};try{const t=await play(new Audio(),src,m);if(tried!==h)return t.stop();tried=t;t.done.then(()=>{if(tried===t)hush()})}catch{hush();say.textContent='This browser couldn’t play it.'}};
  }else box.innerHTML='';
}
QZ.effects={WAYS,edit,picture,stop,play,changed,sounding:()=>running>0};
}
