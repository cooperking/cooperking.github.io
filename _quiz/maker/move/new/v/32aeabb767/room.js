(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='32aeabb767'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('32aeabb767'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Several screens of a quiz in one room: this screen's part (worker/rooms.js has the service's). In a room one screen plays the sound, a television wherever there is one, and the others are quiet, so that nothing is heard twice.
// One phone at most is the room's microphone, for people somewhere else. Their voices come from that phone as well, because only what a phone plays itself can be kept out of its microphone. While there is none, they come from the screen with the sound.
// p: what the players' page lends: {store, tv, code(), joined(), way() 'phones' or 'here' on a television, call() the state of the call or null, send(o), say(t,b,go), tell(t), main() whether this page may speak for everybody, cams() whether there is a call, game() whether it is a game with friends, changed(how) when this screen has become quiet or not, or may open its microphone or not, lobby()}
window.quizRoom=p=>{
  const THIS=Math.min(innerWidth,innerHeight)<700?'phone':'screen';
  const $=i=>document.getElementById(i),{esc}=QZ,key='quiz-room-'+p.code(),save=()=>p.store.set(key,mine),some=l=>QZ.typed.some(l);
  // mine: {i the room, by how this screen came to be in it, s 1 when it plays the sound, out 1 when its person has said that it is in none, had 1 once it has joined, mic 1 while it is the microphone}. view: the room as the service tells it. info: the rooms there were when this page opened
  let mine=p.store.get(key)||{},view=null,info=null,ticked=null,far_='',gone=0,had={};
  // Everybody who has been in this room, on their places on the call: one who has turned the sound on again is still sitting there
  const met=new Set();
  const fresh=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
  if(p.tv){mine={i:QZ.telly.room(),by:'tv',s:1}}
  // The square on a television has its room in the address. It goes from the address at once, so that a link that is passed on says nothing of it
  else{const r=/[?&]r=([a-z0-9]{6})(?=&|$)/.exec(location.search)?.[1];if(r){mine={i:r,by:'square'};save();history.replaceState(history.state,'',location.pathname+location.search.replace(/([?&])r=[a-z0-9]{6}(&|$)/,(_,a,b)=>b?a:'')+location.hash)}}
  const inside=()=>!!mine.i,quiet=()=>inside()&&!p.tv&&!mine.s,isMic=()=>!!view?.m&&view.m.id===view.me;
  // Whether the others' voices come from this screen, and whether its microphone may be open
  const voices=()=>p.tv?p.way()==='here'?!view?.m:!!view?.n&&!view.m:!inside()||isMic()||!!mine.s&&!view?.m,open=()=>!inside()||isMic()||!!mine.s&&!view?.m;
  // Whether a television plays the sound here, and what the screen that does is called
  const telly=()=>view?.s.length?view.s.some(x=>x.tv):['square','near'].includes(mine.by)||mine.by==='all'&&info?.screen!==0,screen=()=>telly()?'The television':view?.s[0]?.n?`${view.s[0].n}’s phone`:'Another screen',far=()=>(p.call()?.people||[]).filter(x=>!x.tv&&!met.has(x.id)&&!view?.on.includes(x.id)&&x.id!==p.call().id).map(x=>x.n),beside=()=>inside()?view?.on||[]:[];
  const say=o=>p.send({room:{i:mine.i,s:p.tv||mine.s?1:0,...(p.tv?{t:1}:{}),...o}});
  function apply(){
    const now={q:quiet(),v:voices(),o:open(),b:beside()};if(JSON.stringify(now)!==JSON.stringify(had)){had=now;p.changed(now)}QZ.inRoom=p.tv?mine.i:'';button();
  }
  // ---- Coming into a room, and saying that this phone isn't in one
  function enter(i,by,o){mine={i,by,...(p.tv?{s:1}:{}),...(p.joined()?{had:1}:{})};if(!p.tv)save();view=null;if(p.joined())say(o);apply()}
  function leave(){mine={out:1,had:1};save();view=null;p.send({room:null});apply();p.say(`This ${THIS} plays its own sound now. Its microphone is off`,'Make it quiet again',()=>back())}
  let last='';const back=()=>{const i=last||view?.i||info?.near||info?.all||info?.tv;if(i)enter(i,'said')};
  // Says once what being in a room does
  const quietly=()=>{last=mine.i;p.say(`${screen()} plays the sound, so this ${THIS} is quiet`,'Turn it on here',leave)};
  // ---- On the way in: whether this phone is in a room with another screen, ticked where that is likely
  const offered=()=>{
    if(p.tv)return null;if(mine.i)return{i:mine.i,on:true,t:telly()?'tv':info?.by||''};if(!info)return null;
    if(info.all)return{i:info.all,by:'all',on:!mine.out,t:info.screen===0?info.by:'tv'};if(info.near)return{i:info.near,by:'near',on:!mine.out,t:info.screen===0?info.by:'tv'};
    if(info.tv)return{i:info.tv,by:'said',on:false,t:'tv'};return info.here?{i:mine.new||=fresh(),by:'said',on:false,t:info.here,with:1}:null;
  };
  function lobby(){
    const o=p.joined()?null:offered();let e=$('inroom');if(!o){e?.remove();return}
    if(!e){e=document.createElement('label');e.id='inroom';e.innerHTML='<input type="checkbox"><span><b></b> <small></small></span>';$('jn').before(e);e.querySelector('input').onchange=x=>{ticked=x.target.checked;p.lobby()}}
    const on=ticked??o.on;e.querySelector('input').checked=on;const b=o.t==='tv'?'I’m in the room with the television':`I’m in the same room as ${o.t||'somebody who’s playing'}`,s=o.t==='tv'?`It plays the sound, and this ${THIS} stays quiet.`:'One phone plays the sound, and this one stays quiet.';if(e.querySelector('b').textContent!==b)e.querySelector('b').textContent=b;if(e.querySelector('small').textContent!==s)e.querySelector('small').textContent=s;
  }
  // What joining with a camera does, where it isn't the usual
  // Whether joining makes this phone the room's microphone: the first with somebody elsewhere to hear it, or the one that was it before a reload
  const opens=()=>!!info?.far&&!info.mic&&(!mine.had||!!mine.mic);
  const sits=()=>{const o=p.joined()?null:offered();return!!o&&(ticked??o.on)};
  const hint=()=>{const o=p.tv||p.joined()?null:offered();return !o||!(ticked??o.on)?'':opens()?'With your camera, everyone sees you. The ones who are somewhere else hear this room through you.':'With your camera, everyone sees you. Your microphone stays off.'};
  // Join has been pressed. Gives whether the microphone is to be opened with the camera: in a room, only for the first with people somewhere else to hear it
  function begin(){
    const o=offered();$('inroom')?.remove();if(p.tv)return void(say(),apply());
    if(o){if(ticked??o.on){const mic=opens()?{m:'free'}:{};if(mic.m)view={i:o.i,s:[],on:[],n:0,m:{id:0},me:0};mine={...mine,i:o.i,by:mine.by||o.by,had:1};save();say({...mic,...(o.with?{with:1}:{})});setTimeout(()=>isMic()?heard():quietly(),1200)}else if(o.on||ticked===false){mine={out:1};save()}}
    apply();
  }
  // told: when this phone has said who is in the room with it. What comes after that waits until it can have been read
  let told=0;const READ=6000;
  // Says what being the room's microphone does
  const heard=()=>p.say(`This ${THIS} is the room’s microphone. The others’ voices come from it, so that nobody hears an echo`,'Turn it off',talk);
  // The link is new: the service hears again what this screen is
  const up=()=>{if(p.joined()&&inside())say(isMic()?{m:'free'}:{})};
  // ---- The microphone of the room
  function talk(){const on=isMic();if(!inside())return;say({m:on?0:1})}
  function hears(v){
    const was=view,mic=isMic();if(!mine.i){if(!v.s.some(x=>x.id===v.me))return;mine={i:v.i,s:1,by:'with',had:1};save();told=Date.now()+300;setTimeout(()=>p.say(`${v.w.length?some(v.w):'Somebody'} ${v.w.length>1?'are':'is'} in the room with you. This ${THIS} plays the sound, and theirs is quiet`),300)}
    view=v;if(v.i!==mine.i)return;for(const i of v.on)met.add(i);if(!p.tv&&!!mine.mic!==isMic()){mine={...mine,mic:isMic()?1:undefined};save()}const s=v.s.some(x=>x.id===v.me);if(!p.tv&&!!mine.s!==s){const lost=mine.s;mine={...mine,s:s?1:undefined};save();if(lost&&v.s.length)setTimeout(quietly,300)}
    // A phone that plays the sound is the microphone as well when it has one
    if(mine.s&&!p.tv&&!v.m&&p.call()?.mic)say({m:'free'});apply();
    if(isMic()&&!mic&&was){const ms=told+READ-Date.now();ms>0?setTimeout(()=>{if(isMic())heard()},ms):heard()}else if(mic&&!isMic()&&v.m&&was)p.say(`${v.m.n||'Another'}${v.m.n?'’s':''} phone is the room’s microphone now`);else if(mic&&!isMic()&&was)p.say('The room’s microphone is off');
    // Nothing plays the sound: the television has been turned off, or the phone that did has gone
    clearTimeout(gone);if(!p.tv&&!v.s.length)gone=setTimeout(()=>{if(view&&!view.s.length&&p.joined())button()},8000);
  }
  function hear(m){
    if(Array.isArray(m.people))here(m.people);if(m.teams)here(null,m.teams);
    const r=m.room;if(!r)return;
    if(r.first){info=r.first;{const i=p.tv&&(info.all||info.screen===0&&info.near);if(i&&mine.i!==i){mine={i,by:'all',s:1};if(p.joined())say()}}apply();return p.lobby()}
    if(r.near){info={...info,near:r.near,screen:1};if(!p.joined())return p.lobby();if(!inside()&&!mine.out){enter(r.near,'near');setTimeout(quietly,300)}return}
    if('said'in r){
      if(r.said){if(mine.i===r.said)return;info={...info,all:r.said};if(!p.joined()&&!p.tv)return p.lobby();enter(r.said,'all');if(!p.tv)setTimeout(()=>{if(quiet())quietly()},900)}
      else{info={...info,all:''};if(mine.by==='all'&&mine.i===r.was){if(p.tv)enter(QZ.telly.room(),'tv');else{mine={};save();view=null;p.send({room:null});apply();p.say(`This ${THIS} plays its own sound again`)}}p.lobby()}return;
    }
    if(r.i)hears(r);
  }
  // ---- Everybody in one room, said by whoever made the quiz from the page they play on. Without a television this phone plays the sound
  const all=()=>!!view?.all;
  function everybody(on){p.send({room:{all:on}});if(on&&!p.tv)setTimeout(()=>{if(view&&!view.s.length)sound()},1500);if(on)p.say('Everybody’s phone goes quiet now, as you’re all in one room')}
  const sound=()=>{mine={...mine,s:1};save();say();apply()};
  // ---- The buttons at the foot: Quiet, which gives this phone its sound back, and the microphone, only while there is somebody to hear it
  function button(){
    const q=$('quiet'),m=$('mroom');if(!q)return;const none=quiet()&&p.joined()&&!!view&&!view.s.length&&gone,small=document.body.classList.contains('slim');q.hidden=!quiet()||!p.joined();q.classList.toggle('none',!!none);
    const t=none?small?'No sound':`Nothing plays the sound here. Play it on this ${THIS}`:small?'Quiet':`${screen()} has the sound`;const says=none?`Nothing plays the sound in this room. Play it on this ${THIS}`:`This ${THIS} is quiet, because ${screen().replace(/^The/,'the')} plays the sound. Turn it on here`;if(q.dataset.t!==t){q.dataset.t=t;q.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${none?'<path d="M17 8v5M17 16.500v.5"/>':'<path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>'}</svg><span>${esc(t)}</span>`;}if(q.getAttribute('aria-label')!==says)q.setAttribute('aria-label',says)
    const n=p.tv||!p.joined()?'':!inside()&&(last||info?.near||info?.tv)?'I’m in the room with the television':p.main()?all()?'We’re not all in one room':'We’re all in one room':'';m.hidden=!n;if(m.textContent!==n)m.textContent=n;
  }
  $('quiet').onclick=()=>{if(view&&!view.s.length&&gone)return sound();leave()};
  $('mroom').onclick=()=>{const t=$('mroom').textContent;if(/not all/.test(t))everybody(false);else if(/all in/.test(t))everybody(true);else back()};
  // The microphone's face in a room: null when it is as everywhere else
  const mic=()=>{if(p.tv||!inside()||mine.s&&!view?.m||isMic())return null;if(view?.m?.host)return{show:false};const l=far();return{show:!!l.length&&!!p.call(),t:'Talk',long:view?.m?`${view.m.n||'Another phone'} has the microphone`:`Talk to ${some(l.slice(0,3))}`,say:view?.m?`${view.m.n||'Another'}${view.m.n?'’s':''} phone is this room’s microphone. Use this one instead`:`Be this room’s microphone, so that ${some(l.slice(0,3))} can hear you`}};
  // Everybody hears once that somebody is somewhere else and can't hear this room
  setInterval(()=>{
    if(!p.joined()||!inside()||!view||view.m||!p.call()?.on){return}const l=far(),k=l.join();if(k===far_)return;far_=k;if(!l.length||!(p.tv?view.n:quiet()))return;const t=`${some(l.slice(0,3))} ${l.length>1?'aren’t':'isn’t'} in this room, and can’t hear it`;p.tv?p.say(`${t}. On one phone, press Talk`):p.say(t,`Talk from this ${THIS}`,talk);
  },2000);
  // ---- A television before the quiz has begun: who is in, beside the square. With everybody's pictures up, only those who have none
  let folk=[],teams=[];
  function here(l,t){if(l)folk=l;if(t)teams=t;const e=document.querySelector('#root .j-here');if(!e)return;const seen=document.body.classList.contains('cams')?(p.call()?.people||[]).filter(x=>x.cam&&!x.tv).map(x=>x.n):[],n=[...new Set((p.game()?teams:folk).map(x=>x.n||teams.find(t=>t.id===x.team)?.n||'').filter(x=>x&&!seen.some(s=>s===x||s.startsWith(x+', '))))],h=n.length?`<p>${n.length===1?'One person is in':`${n.length} are in`}</p><ul>${n.slice(0,12).map((x,i)=>`<li style="--i:${i}">${esc(x)}</li>`).join('')}${n.length>12?`<li>and ${n.length-12} more</li>`:''}</ul>`:'';if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
  apply();
  return{sits,beside,others:()=>view?.n||0,into:i=>{enter(i,'square');setTimeout(quietly,300)},hear,begin,up,lobby,hint,quiet,voices,open,inside,talk,mic,isMic,button,all,here:()=>here(),room:()=>mine.i||'',out:()=>!!mine.out};
};
