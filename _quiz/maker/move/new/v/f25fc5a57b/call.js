(()=>{if(typeof document==='undefined')return;const s=document.currentScript,v=s&&(/[?&]v=(\w+)/.exec(s.src)||[])[1],l=location,q=l.search.replace(/([?&])new=[^&]*&?/,'$1').replace(/[?&]$/,''),to=n=>l.pathname+q+(q?'&':'?')+'new='+n+l.hash;
const end=()=>{throw new Error('A page from before is being opened again')};
if(window.quizKept)end();if(!v||document.readyState!=='loading')return;
if(v==='f25fc5a57b'){if(q!==l.search)history.replaceState(history.state,'',l.pathname+q+l.hash);return}
window.quizKept=to;let more='';
if(q===l.search)l.replace(to('f25fc5a57b'));
else more='<div role="alert" style="position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#1c1420;color:#fff;font:700 22px/1.4 system-ui,sans-serif;text-align:center"><p>This page has just been updated. Wait a minute, then open it again.</p><button autofocus style="min-height:56px;padding:0 28px;border:0;border-radius:12px;background:#f7b917;color:#1c1420;font:inherit" onclick="location.replace(quizKept(Date.now()))">Open it again</button></div>';
document.write(more+'<plaintext style="display:none">');end()})();
// Cameras and microphones for one quiz. send: puts a message on the quiz's live link. box: where the pictures go.
// call.talk({team:true}) starts team talk, talk({visit:team id}) takes the quizmaster to one team and talk({visit:''}) back.
// loud: whether this page is playing music or a clip. boss: tells whether this page is always heard, whatever is muted. led: whether a person runs the quiz, who is called Quizmaster on their picture
window.QuizCall=function({code,send,box,loud,boss,led=()=>true,changed,buttons,only}){
  const esc=QZ.esc,ICE={iceServers:[{urls:'stun:stun.cloudflare.com:3478'}],bundlePolicy:'max-bundle'};
  const mark='quiz-token-'+code;let on=false,linked=false,name='',token='';try{token=sessionStorage.getItem(mark)||''}catch{}
  let id='',people=[],talk={quiet:false,held:[],hidden:[]},tvs={},mic=true,cam=true,pics=true,downAt=0;
  // shut: the microphone stays closed, as somebody in this room is heard through another phone, or needn't be. unasked: it hasn't been opened, and its button does that
  let shut=false,unasked=false;
  // beside: the people in this room, on their places on the call. Nobody's voice is played to somebody who sits next to them
  let beside=new Set();
  // dry: the month's pictures are nearly used up, so there are voices only. tv: a television, which only watches. silent: its voices come from another device in the room. resting: nothing is received while a clip plays
  let dry=false,tv=false,silent=false,resting=false,muffled=false,n=0;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  const waiting=new Map();
  const ask=(op,o={})=>new Promise((yes,no)=>{const k=++n,t=setTimeout(()=>{waiting.delete(k);no(new Error('slow'))},16000);waiting.set(k,m=>{clearTimeout(t);m.error?no(Object.assign(new Error(m.error),{why:m.why})):yes(m)});send({rtc:{n:k,op,...o}})});
  const alive=pc=>!!pc&&pc.connectionState==='connected';
  const settle=pc=>new Promise((yes,no)=>{
    const end=(f,e)=>{clearTimeout(t);pc.removeEventListener('connectionstatechange',look);f(e)},t=setTimeout(()=>end(no,new Error('connect')),15000);
    const look=()=>{if(pc.connectionState==='connected')end(yes);else if(['failed','closed'].includes(pc.connectionState))end(no,new Error('connect'))};
    pc.addEventListener('connectionstatechange',look);look();
  });

  // ---- This device's own camera and microphone
  // chosen: the devices picked by the person, kept on this device. lost: what another app or an unplugged cable took away
  let stream=null,camTrack=null,blank=null,camRun=0,micRun=0,lost={mic:false,cam:false},refused={mic:0,cam:0},turn=0,chosen={};
  try{chosen=JSON.parse(localStorage.getItem('quiz-devices'))||{}}catch{}
  // A second copy of the microphone, for the team
  let twin=null;const pair=()=>{const a=micTrack();if(twin?.of!==a){twin?.t.stop();twin=a?{of:a,t:a.clone()}:null;if(twin)twin.t.enabled=false}return twin?.t||null};
  const micTrack=()=>stream?.getAudioTracks()[0]||null,seen=()=>!!camTrack&&cam&&!camTrack.muted;
  const held=()=>!lead()&&(talk.quiet||talk.held.includes(id));
  // While the live link is down a mute can't arrive, so after a few seconds nobody hears this device
  const reach=()=>linked||Date.now()-downAt<8000;
  const lead=()=>boss()||!!people.find(p=>p.id===id)?.host,heard=()=>mic&&!shut&&reach()&&!held()&&(boss()||!loud());
  // ---- Team talk. t: a person's team. q: they are the quizmaster whose turn it is. talk.visit: the team that quizmaster is with
  const self=()=>people.find(p=>p.id===id)||{id,t:tvs[id]||'',tv};
  const hears=(l,s)=>s.q?!!l.q||!talk.visit||l.t===talk.visit:l.tv&&!l.t?false:l.q&&talk.visit?s.t===talk.visit:(s.t||'')===(l.t||'');
  // Whether a person's team voice may come to this device
  const shares=p=>(!p.q||!!talk.visit)&&hears(self(),p);
  // Each voice is sent twice, to everyone and to its team, and only one of them has sound in it. Until the second is ready the first carries on, and other teams' pages keep it silent
  const inTeam=()=>!!talk.team&&!!teamLive&&(!self().q||!!talk.visit);
  function apply(){
    const a=micTrack(),h=on&&heard(),w=h&&inTeam();if(a&&a.enabled!==(h&&!w))a.enabled=h&&!w;if(twin&&twin.t.enabled!==w)twin.t.enabled=w;
    for(const g of got.values())if(g.audio||g.ear){
      const q=people.find(x=>x.id===g.id),m=!q||(!q.host&&(talk.quiet||talk.held.includes(g.id)))||muffled,far=!!talk.team&&!!q&&!hears(self(),q);
      if(g.audio&&g.audio.muted!==(m||far))g.audio.muted=m||far;if(g.ear&&g.ear.muted!==(m||far||!talk.team))g.ear.muted=m||far||!talk.team;
    }
  }
  const wants={
    video:d=>({width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20},...(d?{deviceId:{exact:d}}:{facingMode:'user'})}),
    audio:d=>({echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(d?{deviceId:{exact:d}}:{})})
  };
  // Opens the chosen device, or whichever there is if that one isn't plugged in
  const open=w=>navigator.mediaDevices.getUserMedia(w).catch(e=>{if(!['OverconstrainedError','NotFoundError'].includes(e.name)||!Object.values(w).some(x=>x.deviceId))throw e;return navigator.mediaDevices.getUserMedia(Object.fromEntries(Object.keys(w).map(k=>[k,wants[k]()])))});
  async function media(){
    const video=wants.video(chosen.cam),audio=wants.audio(chosen.mic);
    let why;
    for(const w of shut?[{video}]:[{audio,video},{audio},{video}])try{return await open(w)}catch(e){why=e;if(e.name==='NotAllowedError')break}
    throw why;
  }
  // Follows a track that is taken away, falls silent or comes back
  function guard(t,k){
    const mine=()=>(k==='cam'?camTrack:micTrack())===t,told=()=>{if(mine()){tellMe();draw()}};
    t.addEventListener('ended',()=>{if(!mine())return;lost[k]=true;if(k==='cam'){camTrack=null;fill()}else{stream=null;mute()}tellMe();draw();if(!document.hidden)regain(0)});
    t.addEventListener('mute',()=>{setTimeout(()=>{if(t.muted)told()},1200);if(k==='mic')setTimeout(()=>unmuteMic(),3000)});t.addEventListener('unmute',()=>{told();wakeUp()});
    return t;
  }
  // Tries to get back what was taken, a few times, and again when the page is looked at or touched or a device is plugged in.
  // One the browser has refused twice waits until its own button is pressed
  let regaining,busy=false;const missing=k=>lost[k]&&refused[k]<2&&(k==='mic'||cam),no=(k,n=1)=>e=>{if(e.name==='NotAllowedError')refused[k]+=n};
  const alone=async f=>{busy=true;try{return await f()}finally{busy=false}};
  function regain(k){
    clearTimeout(regaining);if(!on||busy||document.hidden||!(missing('mic')||missing('cam')))return;
    regaining=setTimeout(async()=>{
      if(!on||busy)return;
      await alone(async()=>{if(missing('mic'))await openMic().catch(no('mic'));if(on&&missing('cam'))await openCam().catch(no('cam'))});
      if(k<3&&!ios)regain(k+1);
    },[400,3000,8000,20000][k]);
  }
  // Puts a new microphone in place of the old one, without anyone else noticing
  async function openMic(){
    const me=++micRun,old=micTrack();let s;
    // An iPhone gives a microphone to one user at a time
    if(ios&&old){stream=null;old.stop();pair()}
    try{s=await open({audio:wants.audio(chosen.mic)})}catch(e){if(me===micRun&&on&&!micTrack()&&!lost.mic){lost.mic=true;mute();tellMe();draw()}throw e}
    if(me!==micRun||!(on||trying)){s.getTracks().forEach(t=>t.stop());return}
    const t=guard(s.getAudioTracks()[0],'mic');t.enabled=trying||heard();stream=new MediaStream([t]);lost.mic=false;refused.mic=0;meter=null;
    if(asend)await Promise.all([asend.replaceTrack(t),tsend?.replaceTrack(pair())]).catch(()=>publish());else if(on)publish();
    if(old!==t)old?.stop();apply();tellMe();draw();
  }
  async function openCam(){
    const me=++camRun,old=camTrack;if(ios&&old){camTrack=null;old.stop()}
    const s=await open({video:wants.video(chosen.cam)});
    if(me!==camRun||!(on||trying)||!cam){s.getTracks().forEach(t=>t.stop());return}
    camTrack=guard(s.getVideoTracks()[0],'cam');lost.cam=false;refused.cam=0;if(old&&old!==camTrack)old.stop();
    if(sender)await fill();else if(on)publish();
    tellMe();draw();
  }
  // Nothing is sent once the microphone has gone
  function mute(){pair();asend?.replaceTrack(null).catch(()=>{});tsend?.replaceTrack(null).catch(()=>{})}
  // A black picture is sent while the camera is off, which keeps its place
  function black(){
    if(blank)return blank;const c=document.createElement('canvas');c.width=160;c.height=120;const g=c.getContext('2d');let k=0;
    const t=setInterval(()=>{g.fillStyle=k++%2?'#000':'#010101';g.fillRect(0,0,160,120)},500);
    const s=c.captureStream(2).getVideoTracks()[0];blank={track:s,end(){clearInterval(t);s.stop()}};return blank;
  }
  const picture=()=>camTrack&&cam?camTrack:black().track;
  const fill=()=>sender?sender.replaceTrack(picture()).then(()=>{if(camTrack&&cam&&blank){blank.end();blank=null}}).catch(()=>publish()):Promise.resolve();
  async function setCam(v){
    cam=v;
    if(!v){camRun++;camTrack?.stop();camTrack=null;lost.cam=false;await fill()}
    else if(!camTrack)try{refused.cam=0;await alone(openCam)}catch{cam=false}
    tellMe();draw();
  }
  let away=false;
  const tellMe=()=>{if(on&&linked&&id)ask('me',{mic:mic&&!!micTrack()&&!micTrack().muted,cam:seen(),name,...(away?{away}:{})}).catch(()=>{})};

  // ---- Choosing devices, before joining or during the call
  let trying=false,meter=null,ears=null;
  const saveChoice=()=>{try{localStorage.setItem('quiz-devices',JSON.stringify(chosen))}catch{}};
  async function devices(){
    const l=await navigator.mediaDevices.enumerateDevices().catch(()=>[]),of=k=>l.filter(d=>d.kind===k&&d.deviceId&&!['default','communications'].includes(d.deviceId)).map((d,i)=>({id:d.deviceId,n:d.label||`${{audioinput:'Microphone',videoinput:'Camera',audiooutput:'Speaker'}[k]} ${i+1}`}));
    const now=t=>{const i=t?.getSettings?.().deviceId||'';return i==='default'?'':i};
    return{mics:of('audioinput'),cams:of('videoinput'),speakers:'setSinkId'in HTMLMediaElement.prototype?of('audiooutput'):[],mic:now(micTrack()),cam:now(camTrack),speaker:chosen.speaker||''};
  }
  // Changes the microphone, camera or speaker. An empty string goes back to the device's own choice
  async function use(o){
    const was={...chosen};for(const k of ['mic','cam','speaker'])if(typeof o[k]==='string')chosen[k]=o[k];
    if('speaker'in o)for(const g of got.values()){aim(g.audio);aim(g.ear)};
    try{if('mic'in o&&(on||trying))await openMic();if('cam'in o&&cam&&(on||trying))await openCam();saveChoice()}
    catch(e){chosen=was;if(!micTrack()&&'mic'in o){lost.mic=true;regain(0)}if(!camTrack&&'cam'in o){lost.cam=true;regain(0)}tellMe();draw();throw e}
  }
  const aim=a=>a?.setSinkId?.(chosen.speaker||'').catch(()=>{});
  // Headphones plugged in or taken out: a chosen device that has come back is used again, and otherwise the computer's own choice is followed
  let plugged,usual='';
  const usualMic=async()=>(await navigator.mediaDevices.enumerateDevices().catch(()=>[])).find(d=>d.kind==='audioinput'&&d.deviceId==='default')?.groupId||'';
  const onPlug=()=>{clearTimeout(plugged);plugged=setTimeout(async()=>{
    if(!on||!micTrack()&&!lost.mic&&!lost.cam&&!camTrack)return;
    const d=await devices(),u=await usualMic(),new_=u&&usual&&u!==usual;usual=u;
    if(lost.mic||lost.cam)return regain(0);
    if(micTrack()&&(chosen.mic?d.mics.some(m=>m.id===chosen.mic)&&d.mic!==chosen.mic:new_))await openMic().catch(()=>{});
    for(const g of got.values()){aim(g.audio);aim(g.ear)};wakeUp();changed?.('devices');
  },700)};
  navigator.mediaDevices?.addEventListener?.('devicechange',onPlug);
  // How loud this device's microphone is now, from 0 to 1
  function level(){
    const t=micTrack();if(!t)return 0;
    try{
      if(!meter){ears||=new(window.AudioContext||webkitAudioContext)();const a=ears.createAnalyser(),c=t.clone();c.enabled=true;a.fftSize=512;const s=ears.createMediaStreamSource(new MediaStream([c]));s.connect(a);const end=()=>{s.disconnect();c.stop()};t.addEventListener('ended',end);meter={t,a,end,b:new Uint8Array(512)}}
      if(ears.state==='suspended')ears.resume();
      clearTimeout(level.idle);level.idle=setTimeout(quiet,3000);
      meter.a.getByteTimeDomainData(meter.b);let s=0;for(const v of meter.b)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/512)/40);
    }catch{return 0}
  }
  function quiet(){clearTimeout(level.idle);meter?.end();meter=null;ears?.close().catch(()=>{});ears=null}
  const take=s=>{for(const t of [micTrack(),camTrack])if(t&&!s.getTracks().includes(t))t.stop();stream=s.getAudioTracks().length?new MediaStream(s.getAudioTracks()):null;camTrack=s.getVideoTracks()[0]||null;if(stream)guard(micTrack(),'mic');if(camTrack)guard(camTrack,'cam');cam=!!camTrack;mic=mic&&!!stream;lost={mic:false,cam:false};refused={mic:0,cam:0}};
  // Turns on the camera and microphone to try them before joining. Joining afterwards uses the same ones
  async function preview(){
    if(on||trying)return camTrack?new MediaStream([camTrack]):null;
    const me=++turn;mic=true;trying=true;try{const s=await media();if(me!==turn||on){s.getTracks().forEach(t=>t.stop());return null}take(s)}catch(e){if(me===turn)trying=false;throw e}
    return camTrack?new MediaStream([camTrack]):null;
  }
  function letGo(){turn++;trying=false;micRun++;camRun++;clearTimeout(regaining);lost={mic:false,cam:false};quiet();stream?.getTracks().forEach(t=>t.stop());camTrack?.stop();stream=camTrack=null;pair();blank?.end();blank=null}

  // ---- Joining. The sending and receiving connections are looked after separately: one that fails is made again without touching the other
  let run=0,again,tries=0,waits=0;
  async function link(){
    clearTimeout(again);if(!on||!linked)return;const me=++run;
    try{
      const j=await ask('join',{name,token,tv,keep:{pub:alive(pub),sub:alive(sub)&&!halfway}});if(me!==run||!on)return;
      id=j.id;token=j.token;tries=0;if(j.ready)talk.ready=true;try{sessionStorage.setItem(mark,token)}catch{}tellMe();
      if(!j.pub)publish();if(!j.sub)dropSub();sync();
    }catch(e){
      if(me!==run||!on)return;
      if(['off','full'].includes(e.message)){on=false;drop();letGo();window.quizCalling=false;draw();changed?.(e.why==='month'?'month':e.message);return}
      // A television that is still not let in after twenty seconds says so once
      if(tv&&e.message==='name'){waits||=Date.now();if(waits>1&&Date.now()-waits>=20000){waits=1;changed?.('name')}}
      if(linked)again=setTimeout(link,Math.min(20000,1500*2**tries++));
    }
    draw();
  }
  function drop(){run++;clearTimeout(again);dropPub();dropSub()}
  // What to do when a request fails: join again if the service has forgotten this device, wait if the live link is down, otherwise start that connection again
  const lapse=(e,go)=>{if(e?.message==='link'||!linked)return;['join','left'].includes(e?.message)?link():go()};
  function watch(pc,cur,go){pc.addEventListener('connectionstatechange',()=>{
    if(!cur())return;if(pc.connectionState==='failed')go();if(pc.connectionState==='disconnected')setTimeout(()=>{if(cur()&&pc.connectionState==='disconnected')go()},4000);draw();
  })}

  // ---- Sending
  let pub=null,sender=null,asend=null,tsend=null,teamLive=false,widening=false,pubRun=0,pubTries=0,pubTimer,layered=false,shared='',upLow=0,moved={};
  function dropPub(){pubRun++;clearTimeout(pubTimer);try{pub?.close()}catch{}pub=sender=asend=tsend=null;teamLive=widening=false;shared='';layered=false;moved={}}
  const pubAgain=()=>{clearTimeout(pubTimer);pubTimer=setTimeout(()=>{if(on&&linked)publish()},Math.min(20000,1000*2**pubTries++))};
  // Fewer people means a sharper picture from each. a: large, b: small
  const share=()=>{const n=people.filter(p=>p.live||p.cam).length;return n<=3?[400000,1]:n<=6?[260000,1]:[200000,1.34]};
  // Two sizes of the same picture, the small one first, so that it is the one kept when there isn't room for both
  const sizes=()=>{const [rate,down]=share();return[{rid:'b',maxBitrate:90000,maxFramerate:15,scaleResolutionDownBy:down*2},{rid:'a',maxBitrate:rate,maxFramerate:15,scaleResolutionDownBy:down}]};
  const single=()=>{const n=people.filter(p=>p.live||p.cam).length,[rate,down]=n<=3?[300000,1]:n<=6?[180000,1.4]:[110000,2];return[{maxBitrate:rate,maxFramerate:15,scaleResolutionDownBy:down}]};
  const voice=pc=>{const t=pc.addTransceiver(pair(),{direction:'sendonly',sendEncodings:[{maxBitrate:32000,priority:'high',networkPriority:'high'}]});tsend=t.sender;return t};
  // Adds the team voice to a connection that is already sending, without disturbing the rest of it
  async function widen(){
    if(!on||!linked||!talk.ready||widening||tsend||!asend||!alive(pub)||!micTrack())return;const me=pubRun,pc=pub,cur=()=>me===pubRun;widening=true;
    try{
      const t=voice(pc);await pc.setLocalDescription(await pc.createOffer());const r=await ask('push',{more:true,sdp:pc.localDescription.sdp,tracks:[{mid:t.mid,k:'t'}]});if(!cur())return;
      await pc.setRemoteDescription({type:'answer',sdp:r.sdp});await ask('live',{lay:layered});if(!cur())return;teamLive=true;apply();
    }catch(e){if(cur())lapse(e,pubAgain)}
    if(cur())widening=false;
  }
  async function publish(){
    dropPub();if(!on||!linked||!(micTrack()||camTrack))return;const me=pubRun,cur=()=>me===pubRun;
    try{
      const pc=pub=new RTCPeerConnection(ICE),a=micTrack(),list=[];
      if(a){a.enabled=false;const t=pc.addTransceiver(a,{direction:'sendonly',sendEncodings:[{maxBitrate:32000,priority:'high',networkPriority:'high'}]});asend=t.sender;list.push([t,'a']);if(talk.ready){const t=voice(pc);list.push([t,'t'])}}
      let v;try{if(pubTries>2)throw 0;v=pc.addTransceiver(picture(),{direction:'sendonly',sendEncodings:sizes()})}catch{v=pc.addTransceiver(picture(),{direction:'sendonly',sendEncodings:single()})}
      sender=v.sender;list.push([v,'v']);
      await pc.setLocalDescription(await pc.createOffer());
      const r=await ask('push',{sdp:pc.localDescription.sdp,tracks:list.map(([t,k])=>({mid:t.mid,k}))});if(!cur())return;
      await pc.setRemoteDescription({type:'answer',sdp:r.sdp});await settle(pc);if(!cur())return;
      // A service that takes one size only gets one, at the size that suits the number of people
      layered=(sender.getParameters?.().encodings||[]).length>1&&/a=simulcast:recv/.test(r.sdp);shared='';sharpen();
      watch(pc,cur,publish);await ask('live',{lay:layered});if(!cur())return;pubTries=0;moved={};teamLive=!!tsend;widen();
      if(asend&&asend.track!==micTrack()){asend.replaceTrack(micTrack()).catch(()=>{});tsend?.replaceTrack(pair()).catch(()=>{})}if(sender.track!==picture())fill();
      apply();tellMe();
    }catch(e){if(cur())lapse(e,pubAgain)}
    draw();
  }
  function sharpen(){
    const e=sender?.getParameters?.();if(!e?.encodings?.length||!alive(pub))return;
    const l=layered?sizes():single(),k=l.map(x=>[x.maxBitrate,x.scaleResolutionDownBy]).join()+'/'+upLow;if(shared===k)return;
    shared=k;
    e.encodings.forEach((x,i)=>{const w=e.encodings.length===l.length?l[i]:l[0];x.maxBitrate=upLow>1?40000:upLow&&!layered?70000:w.maxBitrate;x.scaleResolutionDownBy=w.scaleResolutionDownBy*(upLow&&!layered?1.5:1);x.maxFramerate=upLow>1?6:15;if(layered&&x.rid==='a')x.active=!upLow});
    sender.setParameters(e).catch(()=>{shared=''});
  }

  // ---- Receiving
  let sub=null,subRun=0,subTries=0,halfway=false,queue=Promise.resolve(),got=new Map(),failing=new Map(),later;
  // low: how far pictures have given way to sound. 1: small ones only. 2: none
  let low=0,front='';
  function dropSub(){subRun++;halfway=false;clearTimeout(later);const s=sub;sub=null;try{s?.close()}catch{}for(const g of got.values())free(g);got.clear();failing.clear();queue=Promise.resolve();tally.clear()}
  // Asks for the sounds and pictures that are missing, and lets go of the ones that have gone, one change at a time
  function sync(){
    const me=subRun;
    queue=queue.then(()=>me===subRun&&on&&linked&&id&&!resting?change(me):0).catch(e=>{if(me!==subRun)return;lapse(e,()=>{dropSub();later=setTimeout(sync,Math.min(20000,1000*2**subTries++));draw()})});
  }
  const count=()=>people.filter(p=>p.id!==id&&p.live.includes('v')&&p.cam).length;
  // The size of picture worth receiving from a person
  const size=p=>low<1&&(p.id===front||count()<=(tv?4:3))||low===1&&p.id===front?'a':'b';
  async function change(me){
    const others=people.filter(p=>p.id!==id&&p.live),bye=[],now=Date.now(),want=[],pic=pics&&low<2;
    const show=new Set(others.filter(p=>p.live.includes('v')).sort((a,b)=>(b.id===front)-(a.id===front)||b.host-a.host).slice(0,tv?9:24).map(p=>p.id));
    for(const g of [...got.values()]){
      const p=others.find(p=>p.id===g.id),old=p&&(p.g||0)!==g.g;
      for(const k of ['a','v','t'])if(g[k]){
        // The service itself takes away a team voice that is no longer for this device
        const lost=k==='t'&&p&&!old&&!shares(p);if(lost){g.t=null;hush(g,'t');continue}
        if(!p||old||g.dead?.[k]||(k==='v'?!pic||!show.has(g.id):silent||beside.has(g.id))){bye.push(g[k]);g[k]=null;if(k==='v')g.stream=null;else hush(g,k)}
      }
      if(g.dead)g.dead=null;if(!p||old){free(g);got.delete(g.id)}
    }
    if(bye.length&&sub)await ask('close',{mids:bye}).catch(e=>{if(e.message!=='service')throw e});
    if(me!==subRun)return;
    // What failed before waits its turn, unless its owner has started sending afresh. What isn't missing any more is forgotten
    const short=new Set(),ready=(p,k)=>{short.add(p.id+k);const f=failing.get(p.id+k);return!f||f.at<=now||f.g!==(p.g||0)};
    for(const p of others){const g=got.get(p.id)||{};
      if(!silent&&!beside.has(p.id)&&talk.ready&&p.live.includes('t')&&!g.t&&shares(p)&&ready(p,'t'))want.push({id:p.id,k:'t',g:p.g||0});
      if(!silent&&!beside.has(p.id)&&p.live.includes('a')&&!g.a&&(!talk.team||p.live.includes('t')||hears(self(),p))&&ready(p,'a'))want.push({id:p.id,k:'a',g:p.g||0});
      if(pic&&show.has(p.id)&&!g.v&&ready(p,'v'))want.push({id:p.id,k:'v',g:p.g||0,rid:size(p)});
    }
    for(const k of [...failing.keys()])if(!short.has(k))failing.delete(k);
    // Voices first, then pictures
    want.sort((a,b)=>(a.k==='v')-(b.k==='v'));const some=want.filter(w=>(w.k==='v')===(want[0].k==='v')).slice(0,40);
    if(some.length){
      if(!sub){
        await ask('subscribe');if(me!==subRun)return;
        sub=new RTCPeerConnection(ICE);watch(sub,()=>me===subRun,()=>{dropSub();sync();draw()});
      }
      const pc=sub;halfway=true;const r=await ask('pull',{want:some.map(({g,...w})=>w)});if(me!==subRun)return;
      if(r.sdp){
        await pc.setRemoteDescription({type:'offer',sdp:r.sdp});await pc.setLocalDescription(await pc.createAnswer());
        await ask('answer',{sdp:pc.localDescription.sdp});if(me!==subRun)return;
      }
      halfway=false;
      for(const w of some){
        const t=r.tracks.find(t=>t.id===w.id&&t.k===w.k),x=t?.mid!=null&&pc.getTransceivers().find(x=>x.mid===String(t.mid)),k=w.id+w.k;
        if(x){failing.delete(k);place(t,x.receiver.track,w.rid)}
        // One that isn't ready is asked for again, less often each time
        else{const f=failing.get(k),n=f&&f.g===w.g?f.n:0;failing.set(k,{g:w.g,n:n+1,at:Date.now()+Math.min(30000,1500*2**n)})}
      }
      if(r.sdp)await settle(pc);if(me!==subRun)return;subTries=0;
      if(want.length>some.length)sync();
    }
    await layers(me);
    if(failing.size){clearTimeout(later);later=setTimeout(sync,Math.max(500,Math.min(...[...failing.values()].map(f=>f.at))-Date.now()+50))}
    draw();
  }
  // Changes the size of pictures that are already arriving
  async function layers(me){
    for(const rid of ['a','b']){
      const l=[...got.values()].filter(g=>g.v&&g.rid!==rid&&people.some(p=>p.id===g.id&&p.lay&&size(p)===rid));if(!l.length)continue;
      await ask('layer',{mids:l.map(g=>g.v),rid}).catch(e=>{if(['link','join'].includes(e.message))throw e});if(me!==subRun)return;l.forEach(g=>{g.rid=rid});
    }
  }
  // Players for the voices. An iPhone lets one play later if it was touched when the person pressed a button
  const spare=[];
  const newEar=()=>{const a=document.createElement('audio');a.autoplay=true;a.playsInline=true;aim(a);return a};
  const prime=()=>{while(spare.length<(ios?32:0)){const a=newEar();a.load();spare.push(a)}};
  // audio and track: a person's voice to everyone. ear and near: their voice to this team
  function hush(g,k){const [e,t]=k==='t'?['ear','near']:['audio','track'],a=g[e];if(a){a.pause();a.srcObject=null;a.remove();spare.push(a)}g[e]=g[t]=null}
  const free=g=>{hush(g,'a');hush(g,'t');g.stream=null};
  let deaf=false;
  const start=a=>a.play().then(()=>{if(deaf){deaf=false;changed?.('sound')}}).catch(e=>{if(e.name==='NotAllowedError'&&!deaf){deaf=true;changed?.('sound')}});
  function place(t,track,rid){
    let g=got.get(t.id);if(!g)got.set(t.id,g={id:t.id,g:t.g||0});
    g[t.k]=String(t.mid);const s=new MediaStream([track]);
    if(t.k==='v'){g.stream=s;g.rid=rid;g.video=track}
    else{hush(g,t.k);const a=spare.pop()||newEar();if(t.k==='t'){g.ear=a;g.near=track}else{g.audio=a;g.track=track}a.muted=true;a.srcObject=s;document.body.append(a);apply();start(a)}
    draw();
  }
  const wakeUp=()=>{if(deaf&&![...got.values()].some(g=>g.audio?.paused||g.ear?.paused)){deaf=false;changed?.('sound')}for(const g of got.values())for(const a of [g.audio,g.ear])if(a?.paused)start(a);for(const v of box?.querySelectorAll('video')||[])if(v.srcObject&&v.paused&&!v.hidden)v.play().catch(()=>{})};
  for(const e of ['click','touchend','keydown'])document.addEventListener(e,()=>{if(on){wakeUp();regain(0)}});

  // ---- The pictures
  const icon=q=>q?'<svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M3 3l18 18"/></svg>':'';
  let drawn='';
  function draw(){
    if(!box)return;
    if(front&&!people.some(p=>p.id===front))front='';sharpen();
    const list=on?people.filter(p=>!only||only(p)||p.id===front).sort((a,b)=>b.host-a.host||(b.id===id)-(a.id===id)||a.n.localeCompare(b.n)):[],key=list.map(p=>p.id).join();
    box.hidden=!list.length;
    if(key!==drawn){
      drawn=key;const keep=new Map([...box.querySelectorAll('.face')].map(f=>[f.dataset.id,f]));
      box.replaceChildren(...list.map(p=>{let f=keep.get(p.id);if(!f){f=document.createElement('div');f.className='face';f.dataset.id=p.id;f.innerHTML=`<b></b><video autoplay playsinline muted></video><span></span><button class="big"></button>${buttons?'<p></p>':''}`}return f}));
      box.style.setProperty('--n',list.length);box.dataset.many=list.length>5?(list.length>10?'lots':'some'):'few';
    }
    for(const p of list){
      const f=[...box.children].find(f=>f.dataset.id===p.id),v=f.querySelector('video'),mine=p.id===id,hush=!p.host&&(talk.quiet||talk.held.includes(p.id)),away=talk.hidden.includes(p.id)||!p.cam;
      const s=mine?(seen()?mineStream():null):got.get(p.id)?.stream||null;
      if(v.srcObject!==s){v.srcObject=s;if(s)v.play().catch(()=>{})}
      v.hidden=away||!s;f.classList.toggle('self',mine);f.classList.toggle('apart',!mine&&!!talk.team&&!hears(self(),p));f.classList.toggle('front',p.id===front);
      const g=f.querySelector('.big'),t=p.id===front?'Put this picture back':`Bring ${mine?'your picture':p.n} forward`;if(g.title!==t){g.title=t;g.setAttribute('aria-label',t)}
      f.style.cssText=window.QZ?.dotted?.(p.n,document.documentElement.dataset.theme)||'';f.querySelector('b').textContent=p.n.replace(/^the /i,'').slice(0,1).toUpperCase();
      const label=`${icon(hush||!p.mic)}${p.q&&talk.visit&&self().t===talk.visit?'<i class="qm">With your team</i>':p.qm&&led()&&p.n!=='Quizmaster'?'<i class="qm">Quizmaster</i>':''}${esc(mine?'You':p.n)}`;if(f.dataset.l!==label){f.dataset.l=label;f.querySelector('span').innerHTML=label}
      if(buttons){const h=buttons(p,mine,talk);const b=f.querySelector('p');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
    }
    box.classList.toggle('one',!!front);changed?.();
  }
  // front: the person whose picture is brought forward on this screen. It's asked for at its larger size
  const forward=i=>{front=front===i?'':i;draw();sync()};
  box?.addEventListener('click',e=>{const f=e.target.closest('.big')?.parentNode;if(f)forward(f.dataset.id)});
  let own=null;const mineStream=()=>{if(!own||own.getVideoTracks()[0]!==camTrack)own=new MediaStream([camTrack]);return own};
  // speaking: whose voices can be heard now
  let speaking=new Set();
  // Lights up whoever is speaking, and follows clips starting and stopping
  setInterval(()=>{
    apply();if(!on||!box)return;const ears_=sub?.getReceivers()||[];
    const heard=g=>!!g&&(loud(g.track,g.audio)||loud(g.near,g.ear));function loud(t,a){const r=t&&a&&!a.muted&&ears_.find(r=>r.track===t);return(r&&r.getSynchronizationSources?.()[0]?.audioLevel||0)>.02}
    speaking=new Set([...got].filter(([,g])=>heard(g)).map(([i])=>i));for(const f of box.children)f.classList.toggle('talks',speaking.has(f.dataset.id));
  },250);
  // ---- How well it's going, looked at every four seconds
  // tally: what each arriving track had received last time, and since when it has stood still
  const tally=new Map();let last=null,bad=0,good=0,patience=1,quality='good',upBad=0,upGood=0,upWait=1,upDown=false,looked=0;
  async function look(){
    if(!on||document.hidden&&ios)return;const now=Date.now(),asleep=now-looked>15000;looked=now;let rtt=0,loss=0;
    if(alive(sub)){
      const me=subRun,st=await sub.getStats();if(me!==subRun)return;
      let gone=0,ok=0,hid=0,all=0;const flow=new Map();
      st.forEach(s=>{
        if(s.type==='inbound-rtp'){
          flow.set(String(s.mid??''),s.packetsReceived||0);
          if(s.kind===(silent?'video':'audio')){gone+=s.packetsLost||0;ok+=s.packetsReceived||0;hid+=(s.concealedSamples||0)-(s.silentConcealedSamples||0);all+=s.totalSamplesReceived||0}
        }
        if(s.type==='candidate-pair'&&s.nominated)rtt=Math.max(rtt,s.currentRoundTripTime||0);
      });
      const v=[gone,ok,hid,all];
      if(last&&!asleep&&ok>=last[1]){const a=Math.max(0,gone-last[0]),b=ok-last[1],c=all-last[3];loss=b>50?Math.max(a/(a+b),c>0?(hid-last[2])/c:0):0;weigh(loss)}last=v;
      still(flow,now,asleep);
    }else last=null;
    let up=0;
    if(alive(pub)){
      const me=pubRun,st=await pub.getStats();if(me!==pubRun)return;let room=0,given=-1;const sent={};
      st.forEach(s=>{
        if(s.type==='remote-inbound-rtp'&&s.kind==='audio'){up=s.fractionLost||0;rtt=Math.max(rtt,s.roundTripTime||0)}
        if(s.type==='outbound-rtp'){sent[s.kind]=(sent[s.kind]||0)+(s.packetsSent||0);if(s.kind==='video'&&s.targetBitrate>=0)given=Math.max(given,0)+s.targetBitrate}
        if(s.type==='candidate-pair'&&s.nominated)room=s.availableOutgoingBitrate||0;
      });
      // The service forgets a sound or picture that has sent nothing for half a minute, so it is sent afresh when it starts again
      for(const k in sent){const m=moved[k]||(moved[k]={n:-1,at:now});if(sent[k]!==m.n){if(m.n>=0&&now-m.at>25000){moved={};publish();break}m.n=sent[k];m.at=now}}
      // A browser never finds much more room than it uses. So a small picture that is given all it may have (given: bits a second), or none at all, says nothing about the line. Each time the picture has to give way again, it waits twice as long before it comes back
      const most=(sender?.getParameters?.().encodings||[]).reduce((n,x)=>n+(x.active===false?0:x.maxBitrate||0),0),enough=!seen()||upLow>0&&most>0&&given>=.9*most;
      const poor=up>.1||(room>0&&room<110000&&!enough);upBad=poor?upBad+1:0;upGood=poor?0:upGood+1;
      if(upBad>=2&&upLow<2){if(!upDown)upWait=Math.min(8,upWait*2);upDown=true;upLow++;upBad=0}else if(upGood>=4*upWait&&upLow){upLow--;upGood=0;upDown=false}else if(upGood>75&&!upLow)upWait=1;
      sharpen();
    }
    const q=!linked||(sub&&!alive(sub))||(pub&&!alive(pub))?'lost':low>1||upLow>1||loss>.08||up>.1?'poor':low||upLow||loss>.03||rtt>.4?'fair':'good';
    if(q!==quality){quality=q;changed?.('quality')}
  }
  // Pictures give way when sound is being lost, first in size and then altogether, and come back by themselves once it's clear
  function weigh(loss){
    if(!pics)return;
    if(loss>.08){good=0;if(++bad<2)return;bad=0;if(low<2){low=low||![...got.values()].some(g=>g.rid==='a'&&people.some(p=>p.id===g.id&&p.lay))?2:1;patience=Math.min(16,patience*2);sync();if(low===2)changed?.('slow')}}
    else{bad=0;if(loss<.03&&low&&++good>=5*patience){good=0;low--;sync()}else if(!low&&++good>75)patience=1}
  }
  // A voice or picture that has stopped arriving, though its owner is still sending, is asked for again
  function still(flow,now,asleep){
    let any=false;
    for(const g of got.values())for(const k of ['a','v','t']){
      const p=people.find(p=>p.id===g.id),key=g.id+k,c=flow.get(g[k]);
      if(!g[k]||!p||p.away||(k==='v'?!p.cam:!p.mic)||c===undefined||asleep){tally.delete(key);continue}
      const t=tally.get(key);if(!t||t.mid!==g[k]||t.c!==c){tally.set(key,{c,mid:g[k],at:now,n:t?.c!==c&&c>0&&t?.mid===g[k]?0:t?.n||0});continue}
      if(now-t.at>11000*2**Math.min(4,t.n)){t.at=now;t.n++;(g.dead||={})[k]=true;any=true}
    }
    if(any)sync();
  }
  setInterval(()=>look().catch(()=>{}),4000);
  // An iPhone can leave the microphone silent after a phone call: it is opened again
  let numb;const unmuteMic=()=>{const t=micTrack();if(ios&&on&&!document.hidden&&t?.muted&&mic){t.stop();stream=null;lost.mic=true;mute();tellMe();draw();regain(0)}};
  document.addEventListener('visibilitychange',()=>{
    if(!on)return;
    // An iPhone stops the camera and microphone while the page is out of sight
    if(document.hidden){if(ios){away=true;tellMe()}return}
    away=false;tellMe();wakeUp();regain(0);clearTimeout(numb);numb=setTimeout(unmuteMic,3000);setTimeout(()=>look().catch(()=>{}),1500);
  });
  addEventListener('pagehide',()=>{if(on&&linked)send({rtc:{n:++n,op:'leave'}})});
  addEventListener('pageshow',e=>{if(e.persisted&&on&&linked){dropPub();dropSub();link()}});

  return{
    // media: with camera and microphone. Without, this device only watches and listens. shut: the camera alone. silent: the voices come from another screen in the room
    async start(o){
      name=o.name;tv=!!o.tv;silent=!!o.silent;shut=!!o.shut;unasked=shut;prime();const me=++turn;
      if(o.media){
        // A microphone turned off while the browser is still asking stays off
        if(!trying||!(stream||camTrack)){trying=false;mic=!shut;const s=await media();if(me!==turn){s.getTracks().forEach(t=>t.stop());return}take(s)}trying=false;window.quizCalling=true;try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}usualMic().then(u=>{usual=u});
      }else letGo();
      on=true;tries=pubTries=subTries=low=upLow=0;looked=Date.now();await link();
    },
    stop(){turn++;if(on&&linked)send({rtc:{n:++n,op:'leave'}});on=false;drop();letGo();window.quizCalling=false;people=[];draw()},
    // The live link came up or went down. Sound and pictures carry on without it for a while
    up(v){if(linked&&!v)downAt=Date.now();linked=v;if(!v){run++;clearTimeout(again);for(const f of waiting.values())f({error:'link'});waiting.clear()}apply();if(v&&on){tries=pubTries=subTries=0;link()}},
    hear(m){
      if(m.re){const f=waiting.get(m.re);if(f){waiting.delete(m.re);f(m)}return}
      // This place was opened again on another page, so this one takes a place of its own
      if(m.moved){token='';try{sessionStorage.removeItem(mark)}catch{}if(on){dropPub();dropSub();link()}return}
      if(m.people){const was=dry;dry=!!m.dry;if(on&&dry&&!was)setTimeout(()=>changed?.('dry'));people=m.people;talk=m.talk;tvs=m.tvs||{};apply();if(on){widen();sync()}draw()}
    },
    // Lets go of everything being received, and asks for it again afterwards
    // Writes the names on the pictures again
    names:()=>draw(),
    rest(v){if(resting===v)return;resting=v;if(v){dropSub();draw()}else if(on)sync()},
    rename(v){name=v;tellMe()},
    mic(){if(lost.mic||unasked&&!micTrack()){refused.mic=0;unasked=false;mic=true;alone(openMic).catch(no('mic',2))}else mic=!mic;apply();tellMe();draw()},
    // In a room with other screens of the quiz: whether the voices come from another one, whether this microphone has to be closed, and who else is in it
    room(o){
      const by=(o.beside||[]).join(),was=[...beside].join();if(!!o.silent!==silent||by!==was){silent=!!o.silent;beside=new Set(o.beside);if(on)sync()}
      if(!!o.shut!==shut){shut=!!o.shut;if(shut){micRun++;stream?.getTracks().forEach(t=>t.stop());stream=null;lost.mic=false;mic=false;unasked=true;mute()}if(on){apply();tellMe();draw()}}
    },cam(){return setCam(!(cam&&camTrack))},pictures(){if(pics&&low>1){low=1;bad=good=0}else pics=!pics;sync();draw()},muffle(v){muffled=v;apply()},
    talk:o=>ask('talk',o),draw,
    // Trying devices, choosing them, and bringing someone forward
    preview,unpreview(){if(!on)letGo()},level,devices,use,forward,wake:wakeUp,
    get state(){const slow=low>1;return{on,mic,cam:seen(),held:held(),quiet:talk.quiet,team:!!talk.team,visit:talk.visit||'',mine:self().t||'',visited:!!talk.team&&!!talk.visit&&self().t===talk.visit&&!self().q,heard:heard()&&!!stream,has:!shut&&(!!stream||lost.mic||unasked),shut,silent,pics:pics&&!slow,slow,people,talk,id,quality,simple:low===1,lost:{...lost},deaf,front,speaking,previewing:trying}},
    get debug(){return{got,pub,sub,stream,low,upLow,layered,twin:twin?.t,teamLive}}
  };
};
// What is said when the month's share of what the call can send is used up, or nearly
QuizCall.why={name:'Pictures come once this television is let in.',month:'Cameras are off for now: this month’s allowance is used up. The quiz carries on without them.',dry:'Pictures are off for now: this month’s allowance is nearly used up. You can still hear each other.'};
