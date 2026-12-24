// Cameras and microphones for one quiz. send: puts a message on the quiz's live link. box: where the pictures go.
// loud: whether this page is playing music or a clip. boss: tells whether this page is always heard, whatever is muted
window.QuizCall=function({code,send,box,loud,boss,changed,buttons}){
  const esc=QZ.esc,ICE={iceServers:[{urls:'stun:stun.cloudflare.com:3478'}],bundlePolicy:'max-bundle'};
  const mark='quiz-token-'+code;let on=false,linked=false,name='',token='';try{token=sessionStorage.getItem(mark)||''}catch{}
  let id='',people=[],talk={quiet:false,held:[],hidden:[]},stream=null,mic=true,cam=true,pics=true,slow=false;
  let pub=null,sub=null,run=0,n=0,queue=Promise.resolve(),got=new Map(),again,camTrack=null,sender=null,blank=null;
  // tv: a television, which only watches. silent: its voices come from another device in the room. resting: nothing is received while a clip plays
  let tv=false,silent=false,resting=false;
  const waiting=new Map(),nap=ms=>new Promise(r=>setTimeout(r,ms));
  const ask=(op,o={})=>new Promise((yes,no)=>{const k=++n,t=setTimeout(()=>{waiting.delete(k);no(new Error('slow'))},15000);waiting.set(k,m=>{clearTimeout(t);m.error?no(new Error(m.error)):yes(m)});send({rtc:{n:k,op,...o}})});
  const settle=pc=>new Promise((yes,no)=>{const f=()=>{if(pc.connectionState==='connected')yes();else if(['failed','closed'].includes(pc.connectionState))no(new Error('link'))};pc.addEventListener('connectionstatechange',f);f();setTimeout(()=>no(new Error('link')),15000)});

  // ---- This device's own camera and microphone
  const held=()=>!lead()&&(talk.quiet||talk.held.includes(id));
  const lead=()=>boss()||!!people.find(p=>p.id===id)?.host,heard=()=>mic&&linked&&!held()&&(boss()||!loud());
  function apply(){
    const a=stream?.getAudioTracks()[0];if(a)a.enabled=heard();
    for(const p of got.values())if(p.audio){const q=people.find(x=>x.id===p.id);p.audio.muted=!q||(!q.host&&(talk.quiet||talk.held.includes(p.id)))||muffled}
  }
  let muffled=false;
  async function media(){
    const video={width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20},facingMode:'user'},audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
    let why;
    for(const w of [{audio,video},{audio},{video}])try{return await navigator.mediaDevices.getUserMedia(w)}catch(e){why=e;if(e.name==='NotAllowedError')break}
    throw why;
  }
  // A black picture is sent while the camera is off, which keeps its place
  function black(){
    if(blank)return blank;const c=document.createElement('canvas');c.width=160;c.height=120;const g=c.getContext('2d');let k=0;
    const t=setInterval(()=>{g.fillStyle=k++%2?'#000':'#010101';g.fillRect(0,0,160,120)},500);
    const s=c.captureStream(2).getVideoTracks()[0];blank={track:s,end(){clearInterval(t);s.stop()}};return blank;
  }
  async function setCam(v){
    cam=v;
    if(!v){camTrack?.stop();camTrack=null;if(sender)await sender.replaceTrack(black().track)}
    else if(!camTrack)try{const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20},facingMode:'user'}});camTrack=s.getVideoTracks()[0];if(sender)await sender.replaceTrack(camTrack);else if(on)link()}catch{cam=false}
    tellMe();draw();
  }
  const tellMe=()=>{if(on&&linked&&id)ask('me',{mic,cam:cam&&!!camTrack,name}).catch(()=>{})};

  // Fewer people means a sharper picture from each
  const share=()=>{const n=people.filter(p=>p.live||p.cam).length;return n<=3?[300000,1]:n<=6?[180000,1.4]:[110000,2]};
  let shared='';
  function sharpen(){
    const [rate,down]=share(),k=rate+'';if(!sender||shared===k)return;const e=sender.getParameters?.();if(!e?.encodings?.length)return;
    shared=k;e.encodings[0].maxBitrate=rate;e.encodings[0].scaleResolutionDownBy=down;sender.setParameters(e).catch(()=>{shared=''});
  }

  // ---- Links to the video service: one connection sends, one receives
  function drop(){run++;for(const p of [pub,sub])try{p?.close()}catch{}pub=sub=sender=null;shared='';for(const g of got.values())g.audio?.remove();got.clear();queue=Promise.resolve()}
  async function link(){
    clearTimeout(again);if(!on||!linked)return;
    drop();const me=run;
    try{
      const j=await ask('join',{name,token,tv});if(me!==run)return;id=j.id;token=j.token;try{sessionStorage.setItem(mark,token)}catch{}tellMe();
      if(stream||camTrack){
        const pc=pub=new RTCPeerConnection(ICE),a=stream?.getAudioTracks()[0],list=[];
        if(a){a.enabled=false;list.push([pc.addTransceiver(a,{direction:'sendonly',sendEncodings:[{maxBitrate:32000}]}),'a'])}
        const v=pc.addTransceiver(camTrack&&cam?camTrack:black().track,{direction:'sendonly',sendEncodings:[{maxBitrate:share()[0],maxFramerate:15,scaleResolutionDownBy:share()[1]}]});sender=v.sender;list.push([v,'v']);
        await pc.setLocalDescription(await pc.createOffer());
        const r=await ask('push',{sdp:pc.localDescription.sdp,tracks:list.map(([t,k])=>({mid:t.mid,k}))});if(me!==run)return;
        await pc.setRemoteDescription({type:'answer',sdp:r.sdp});await settle(pc);if(me!==run)return;
        watch(pc,me);await ask('live');apply();
      }
      sync();
    }catch(e){if(me===run)retry(e)}
    draw();
  }
  let tries=0;
  function retry(e){if(['off','full'].includes(e?.message)){on=false;drop();changed?.(e.message);return}clearTimeout(again);again=setTimeout(link,Math.min(20000,1500*2**tries++))}
  function watch(pc,me){pc.addEventListener('connectionstatechange',()=>{if(me!==run)return;if(pc.connectionState==='connected')tries=0;if(pc.connectionState==='failed')retry();if(pc.connectionState==='disconnected')setTimeout(()=>{if(me===run&&pc.connectionState==='disconnected')retry()},6000)})}
  // Asks for the sounds and pictures that are missing, and lets go of the ones that have gone, one change at a time
  function sync(){const me=run;queue=queue.then(()=>me===run&&on&&linked&&!resting?change(me):0).catch(e=>{if(me===run)retry(e)})}
  async function change(me){
    const others=people.filter(p=>p.id!==id&&p.live),want=[],bye=[];
    const show=new Set(others.filter(p=>p.live.includes('v')).sort((a,b)=>b.host-a.host).slice(0,tv?9:24).map(p=>p.id));
    for(const p of others){const g=got.get(p.id)||{};if(!silent&&p.live.includes('a')&&!g.a)want.push({id:p.id,k:'a'});if(pics&&!slow&&show.has(p.id)&&!g.v)want.push({id:p.id,k:'v'})}
    for(const g of got.values()){const p=others.find(p=>p.id===g.id);for(const k of ['a','v'])if(g[k]&&(!p||(k==='v'&&(!pics||slow||!show.has(g.id))))){bye.push(g[k]);g[k]=null;if(k==='v')g.stream=null}if(!p){g.audio?.remove();got.delete(g.id)}}
    if(bye.length&&sub)await ask('close',{mids:bye});
    if(me!==run)return;
    if(want.length){
      if(!sub){
        await ask('subscribe');if(me!==run)return;
        sub=new RTCPeerConnection(ICE);watch(sub,me);
        sub.ontrack=e=>{arrived.set(e.transceiver.mid,e.track);place()};
      }
      const pc=sub,r=await ask('pull',{want});if(me!==run)return;
      if(r.sdp){
        for(const t of r.tracks)if(t.mid!=null)mids.set(String(t.mid),t);
        await pc.setRemoteDescription({type:'offer',sdp:r.sdp});await pc.setLocalDescription(await pc.createAnswer());
        await ask('answer',{sdp:pc.localDescription.sdp});if(me!==run)return;
        place();await settle(pc);
      }
    }
    draw();
  }
  const mids=new Map(),arrived=new Map();
  function place(){
    for(const [mid,track] of arrived){
      const t=mids.get(mid);if(!t)continue;arrived.delete(mid);mids.delete(mid);
      let g=got.get(t.id);if(!g)got.set(t.id,g={id:t.id});
      g[t.k]=mid;const s=new MediaStream([track]);
      if(t.k==='v')g.stream=s;
      else{g.audio?.remove();const a=g.audio=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.muted=true;a.srcObject=s;document.body.append(a);g.track=track;apply();a.play().catch(()=>{})}
    }
    draw();
  }
  const wakeUp=()=>{for(const g of got.values())if(g.audio?.paused)g.audio.play().catch(()=>{})};
  document.addEventListener('click',wakeUp);

  // ---- The pictures
  const icon=q=>q?'<svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M3 3l18 18"/></svg>':'';
  // front: the person whose picture is brought forward on this screen
  let drawn='',front='';
  function draw(){
    if(!box)return;
    if(front&&!people.some(p=>p.id===front))front='';sharpen();
    const list=on?[...people].sort((a,b)=>b.host-a.host||(b.id===id)-(a.id===id)||a.n.localeCompare(b.n)):[],key=list.map(p=>p.id).join();
    box.hidden=!list.length;
    if(key!==drawn){
      drawn=key;const keep=new Map([...box.querySelectorAll('.face')].map(f=>[f.dataset.id,f]));
      box.replaceChildren(...list.map(p=>{let f=keep.get(p.id);if(!f){f=document.createElement('div');f.className='face';f.dataset.id=p.id;f.innerHTML=`<b></b><video autoplay playsinline muted></video><span></span><button class="big"></button>${buttons?'<p></p>':''}`}return f}));
      box.style.setProperty('--n',list.length);box.dataset.many=list.length>5?(list.length>10?'lots':'some'):'few';
    }
    for(const p of list){
      const f=[...box.children].find(f=>f.dataset.id===p.id),v=f.querySelector('video'),mine=p.id===id,hush=!p.host&&(talk.quiet||talk.held.includes(p.id)),away=talk.hidden.includes(p.id)||!p.cam;
      const s=mine?(camTrack&&cam?mineStream():null):got.get(p.id)?.stream||null;
      if(v.srcObject!==s){v.srcObject=s;if(s)v.play().catch(()=>{})}
      v.hidden=away||!s;f.classList.toggle('self',mine);f.classList.toggle('front',p.id===front);
      const g=f.querySelector('.big'),t=p.id===front?'Put this picture back':`Bring ${mine?'your picture':p.n} forward`;if(g.title!==t){g.title=t;g.setAttribute('aria-label',t)}
      f.querySelector('b').textContent=p.n.replace(/^the /i,'').slice(0,1).toUpperCase();
      const label=`${icon(hush||!p.mic)}${p.qm&&p.n!=='Quizmaster'?'<i class="qm">Quizmaster</i>':''}${esc(mine?'You':p.n)}`;if(f.dataset.l!==label){f.dataset.l=label;f.querySelector('span').innerHTML=label}
      if(buttons){const h=buttons(p,mine,talk);const b=f.querySelector('p');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
    }
    box.classList.toggle('one',!!front);changed?.();
  }
  box?.addEventListener('click',e=>{const f=e.target.closest('.big')?.parentNode;if(f){front=front===f.dataset.id?'':f.dataset.id;draw()}});
  let own=null;const mineStream=()=>{if(!own||own.getVideoTracks()[0]!==camTrack)own=new MediaStream([camTrack]);return own};
  // Lights up whoever is speaking, and follows clips starting and stopping
  setInterval(()=>{
    apply();if(!on||!box)return;
    for(const f of box.children){const g=got.get(f.dataset.id),r=sub?.getReceivers().find(r=>r.track===g?.track),l=r?.getSynchronizationSources?.()[0]?.audioLevel||0;f.classList.toggle('talks',l>.02&&!!g?.audio&&!g.audio.muted)}
  },250);
  // Pictures give way when sound is being lost
  let last=null,bad=0;
  setInterval(async()=>{
    if(!sub||sub.connectionState!=='connected'||!pics||slow)return;
    let lost=0,ok=0;(await sub.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind===(silent?'video':'audio')){lost+=s.packetsLost;ok+=s.packetsReceived}});
    if(last){const a=lost-last[0],b=ok-last[1];bad=b>50&&a/(a+b)>.08?bad+1:0}last=[lost,ok];
    if(bad>=2){slow=true;bad=0;sync();changed?.('slow')}
  },5000);

  return{
    // media: with camera and microphone. Without, this device only watches and listens
    async start(o){
      name=o.name;tv=!!o.tv;silent=!!o.silent;if(o.media){const s=await media();stream=s.getAudioTracks().length?new MediaStream(s.getAudioTracks()):null;camTrack=s.getVideoTracks()[0]||null;cam=!!camTrack;mic=!!stream;window.quizCalling=true;try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}}
      on=true;tries=0;await link();
    },
    stop(){if(on&&linked)send({rtc:{n:++n,op:'leave'}});on=false;drop();stream?.getTracks().forEach(t=>t.stop());camTrack?.stop();stream=camTrack=null;blank?.end();blank=null;window.quizCalling=false;people=[];draw()},
    // The live link came up or went down. While it's down nobody can hear this device
    up(v){linked=v;if(!v){for(const f of waiting.values())f({error:'link'});waiting.clear()}apply();if(v&&on){tries=0;link()}},
    hear(m){
      if(m.re){const f=waiting.get(m.re);if(f){waiting.delete(m.re);f(m)}return}
      if(m.people){people=m.people;talk=m.talk;apply();if(on)sync();draw()}
    },
    // Lets go of everything being received, and asks for it again afterwards
    rest(v){
      if(resting===v)return;resting=v;
      if(v){const s=sub;sub=null;try{s?.close()}catch{}for(const g of got.values())g.audio?.remove();got.clear();mids.clear();arrived.clear();draw()}else if(on)sync();
    },
    rename(v){name=v;tellMe()},
    mic(){mic=!mic;apply();tellMe();draw()},cam(){return setCam(!cam)},pictures(){if(slow){slow=false;pics=true}else pics=!pics;sync();draw()},muffle(v){muffled=v;apply()},
    talk:o=>ask('talk',o),draw,
    get state(){return{on,mic,cam:cam&&!!camTrack,held:held(),quiet:talk.quiet,heard:heard()&&!!stream,has:!!stream,pics:pics&&!slow,slow,people,talk,id}},
    get debug(){return{got,pub,sub,stream}}
  };
};
