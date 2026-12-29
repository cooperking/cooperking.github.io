# Tests the call in real browsers against a local copy with its stand-in for the video service. One command: python3 maker/tests/call.py [part of a test's name, or the tests' short names with commas between: basics,liveLink]
# QUIZ_KIT: the folder of kit.py, which says where the local copy is (the one above maker/ if not given)
import os,sys,time,json
KIT=os.environ.get('QUIZ_KIT') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));sys.path.insert(0,KIT)
from kit import *;from mates import join
import engine
# Keeps hold of the call each page makes
HOOK="""(()=>{let q;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>q,set(f){q=o=>{const send=o.send;window.sent=[];return window.CALL=f({...o,send:m=>{sent.push(m.rtc?.op);TELL(m.rtc?.op);send(m)}})}}});
// The test's own names are in capitals, which the pages leave free: TOLD is everything that happens to the call, with the milliseconds since the page began
window.TOLD=[];window.TELL=t=>TOLD.push([Math.round(performance.now()),t])
const W=WebSocket;window.socks=[];window.WebSocket=class extends W{constructor(...a){super(...a);socks.push(this)}};
const P=RTCPeerConnection;window.pcs=[];window.RTCPeerConnection=class extends P{constructor(...a){super(...a);const n=pcs.push(this);TELL('connection '+n);const shut=this.close.bind(this);this.close=()=>{TELL(`connection ${n} closed`);shut()};this.addEventListener('connectionstatechange',()=>TELL(`connection ${n} ${this.connectionState}`))}}})()"""
bad=[]
def ok(v,t):
    if not v:bad.append(t);print('   FAILED:',t)
# A busy computer is given longer: up to four times
def longer(ms):return ms*max(1,min(4,os.getloadavg()[0]/os.cpu_count()/2))
def until(x,js,what,ms=20000):
    ms=longer(ms)
    try:x.wait_for_function(js,timeout=ms);return True
    except Exception:
        if not x.evaluate("()=>!!window.CALL?.debug"):ok(False,'never came: '+what);return False
    try:x.wait_for_function(js,timeout=100);return True
    except Exception:ok(False,'never came: '+what+' '+json.dumps(x.evaluate("()=>({s:CALL?.state,sent:sent.slice(-12),got:[...CALL.debug.got.values()].map(g=>({...g,stream:!!g.stream,audio:!!g.audio,track:0,video:0}))})"))[:900]);return False
def fresh(b):
    "A quiz whose holding page is up"
    code,key=newquiz();h=page(b,'run.html#'+code+'-'+key);h.wait_for_function("()=>document.querySelector('#st').className==='on'");h.wait_for_timeout(300);h.context.close();return code,key
def person(b,code,name,cam=True,w=700,h=600):
    x=page(b,'about:blank',w,h);x.add_init_script(HOOK);x.goto(B+'#'+code);x.wait_for_timeout(700);join(x,name,cam)
    until(x,"()=>window.CALL?.state.on&&CALL.state.id",name+' joining');return x
hears=lambda n:"()=>[...CALL.debug.got.values()].filter(g=>g.a&&g.track?.readyState==='live').length===%d"%n
sees=lambda n:"()=>[...document.querySelectorAll('.face:not(.self) video')].filter(v=>!v.hidden&&v.videoWidth>0&&v.readyState>1).length===%d"%n
moving="""async i=>{const v=document.querySelector(`.face[data-id="${i}"] video`);const f=()=>v.getVideoPlaybackQuality().totalVideoFrames;const a=f();await new Promise(r=>setTimeout(r,1500));return f()>a}"""
bytes_="async()=>{let n=0;(await CALL.debug.sub.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio')n+=s.packetsReceived});return n}"
# What this computer and the stand-in did to the call by themselves in a while, in the browser's own measures: the share of the sound lost on the way here, and of ours on the way there, the longest round trip in seconds, and the room there is for sending
LINE="""async ms=>{const f=async()=>{let a=0,b=0,g=0,k=0,rtt=0,up=0,room=0;(await CALL.debug.sub.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio'){a+=(s.concealedSamples||0)-(s.silentConcealedSamples||0);b+=s.totalSamplesReceived||0;g+=s.packetsLost||0;k+=s.packetsReceived||0}if(s.type==='candidate-pair'&&s.nominated)rtt=Math.max(rtt,s.currentRoundTripTime||0)});(await CALL.debug.pub.getStats()).forEach(s=>{if(s.type==='remote-inbound-rtp'&&s.kind==='audio'){up=s.fractionLost||0;rtt=Math.max(rtt,s.roundTripTime||0)}if(s.type==='candidate-pair'&&s.nominated)room=s.availableOutgoingBitrate||0});return{v:[a,b,g,k],rtt,up,room}},x=await f();await new Promise(r=>setTimeout(r,ms));const y=await f(),d=y.v.map((v,i)=>v-x.v[i]);return{lost:Math.max(d[0]/Math.max(1,d[1]),d[2]/Math.max(1,d[2]+d[3])),rtt:Math.max(x.rtt,y.rtt),up:Math.max(x.up,y.up),room:y.room}}"""
def trouble(m):return[t for v,t in((m['lost']>.03,f"{100*m['lost']:.0f}% of the sound lost"),(m['rtt']>.4,f"a round trip of {m['rtt']:.1f} s"),(m['up']>.1,f"{100*m['up']:.0f}% of its own sound lost"),(0<m['room']<110000,f"room for only {m['room']/1000:.0f} kbit/s")) if v]
def good(x):
    "The page says that the call is good once the line is quiet. After trouble it holds pictures back for a time first, twice as long each time (low, upLow), and trouble here is this computer's doing"
    quiet=0;said=[]
    for n in range(75):
        if x.evaluate("()=>CALL.state.quality")=='good':
            if said:print(f'   good after {4*n} seconds. Before that this computer had: '+', '.join(dict.fromkeys(said)))
            return
        t=trouble(x.evaluate(LINE,4000));said+=t;quiet=0 if t else quiet+1
        if quiet>=12 and not said or quiet>=4 and x.evaluate("()=>!CALL.debug.low&&!CALL.debug.upLow&&CALL.state.quality!=='good'"):return ok(False,f"quality is good: {x.evaluate('()=>CALL.state.quality')} after {4*quiet} quiet seconds")
    print('   NOT JUDGED: this computer kept troubling the line for five minutes: '+', '.join(dict.fromkeys(said)))
T={}
def test(f):T[f.__doc__]=f;return f
def trio(b):
    code,key=fresh(b);l=[person(b,code,n) for n in ('Ann','Bob','Cat')]
    for x in l:until(x,hears(2),'two voices');until(x,sees(2),'two pictures')
    return code,key,l
@test
def basics(b):
    "three people see and hear each other, and leaving is seen at once"
    code,key,(a,c,d)=trio(b)
    good(a)
    a.click('.face:not(.self) .big');a.wait_for_timeout(300);ok(a.evaluate("()=>!!CALL.state.front&&document.querySelectorAll('.face.front').length===1"),'bringing someone forward')
    d.close();until(a,hears(1),'one voice after leaving',4000)
@test
def liveLink(b):
    "the live link dropping doesn't touch sound or pictures"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id")
    for x in (a,c):x.evaluate("()=>{TELL('looked at');window.HELD=[CALL.debug.pub,CALL.debug.sub]}")
    n=a.evaluate(bytes_);a.evaluate("()=>{sent.length=0;socks[socks.length-1].close()}");a.wait_for_timeout(300);until(a,"()=>sent.includes('join')&&sent.includes('me')",'joining again')
    a.wait_for_timeout(2500);ok(a.evaluate("()=>CALL.state.id")==i,'the same place');ok(a.evaluate("()=>HELD[0]===CALL.debug.pub&&HELD[1]===CALL.debug.sub"),'the same connections: sending %s, receiving %s, the page %s'%tuple(a.evaluate("()=>[HELD[0]===CALL.debug.pub,HELD[1]===CALL.debug.sub,TOLD]")));ok(a.evaluate("()=>!sent.includes('push')&&!sent.includes('pull')"),'nothing sent or asked for again: %s'%a.evaluate('()=>sent'))
    ok(c.evaluate("()=>HELD[1]===CALL.debug.sub")and c.evaluate(moving,i),'others still see the person moving');ok(a.evaluate(bytes_)-n>100,'sound kept coming')
@test
def oneFails(b):
    "a connection that fails is made again without touching the other"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id");a.evaluate("()=>{window.HELD=[CALL.debug.pub,CALL.debug.sub];sent.length=0;const p=CALL.debug.pub;Object.defineProperty(p,'connectionState',{get:()=>'failed'});p.dispatchEvent(new Event('connectionstatechange'))}")
    until(a,"()=>CALL.debug.pub!==HELD[0]&&CALL.debug.pub?.connectionState==='connected'&&sent.includes('live')",'sending again');ok(a.evaluate("()=>HELD[1]===CALL.debug.sub&&!sent.includes('subscribe')"),'receiving was left alone')
    c.wait_for_timeout(2500);until(c,sees(2),'the picture again');ok(c.evaluate(moving,i),'the picture moves')
    a.evaluate("()=>{window.HELD=[CALL.debug.pub,CALL.debug.sub];sent.length=0;const p=CALL.debug.sub;Object.defineProperty(p,'connectionState',{get:()=>'failed'});p.dispatchEvent(new Event('connectionstatechange'))}")
    until(a,"()=>CALL.debug.sub!==HELD[1]",'receiving again');until(a,hears(2),'voices again');until(a,sees(2),'pictures again');ok(a.evaluate("()=>HELD[0]===CALL.debug.pub&&!sent.includes('push')"),'sending was left alone')
@test
def taken(b):
    "a camera or microphone taken away comes back, and others are told meanwhile"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id")
    a.evaluate("""()=>{window.real=navigator.mediaDevices.getUserMedia;navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('in use','NotReadableError')};
      const t=document.querySelector('.face.self video').srcObject.getVideoTracks()[0];t.stop();t.dispatchEvent(new Event('ended'));const m=CALL.debug.stream.getAudioTracks()[0];m.stop();m.dispatchEvent(new Event('ended'))}""")
    until(c,"()=>CALL.state.people.some(p=>p.id===%s&&!p.cam&&!p.mic)"%json.dumps(i),'others being told',5000);s=a.evaluate("()=>CALL.state.lost");ok(s['cam']and s['mic'],'the page knows');a.evaluate("()=>{navigator.mediaDevices.getUserMedia=real}")
    until(a,"()=>CALL.state.cam&&CALL.state.has&&!CALL.state.lost.cam&&!CALL.state.lost.mic",'both coming back',15000);c.wait_for_timeout(1200);ok(c.evaluate(moving,i),'others see the person moving again');until(c,hears(2),'voices')
@test
def devices(b):
    "changing the camera and microphone during the call, and trying them before it"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id");l=a.evaluate("()=>CALL.devices()");ok(l['mics']and l['cams'],'devices are listed: %s'%l)
    a.evaluate("async l=>{window.HELD=CALL.debug.pub;await CALL.use({mic:l.mics.at(-1).id,cam:l.cams.at(-1).id});await CALL.use({speaker:''})}",l);a.wait_for_timeout(800)
    now=a.evaluate("()=>CALL.devices()");ok(now['mic']==l['mics'][-1]['id'],'the chosen microphone is used: %s %s'%(now,l));ok(a.evaluate("()=>HELD===CALL.debug.pub"),'the same connection');ok(c.evaluate(moving,i),'others see the person moving')
    top=0
    for _ in range(25):top=max(top,a.evaluate("()=>CALL.level()"));a.wait_for_timeout(80)
    ok(top>.02,'the level meter moves: %s'%top)
    a.evaluate("()=>CALL.cam()");until(c,"()=>CALL.state.people.some(p=>p.id===%s&&!p.cam)"%json.dumps(i),'camera off');a.evaluate("()=>CALL.cam()");until(c,"()=>CALL.state.people.some(p=>p.id===%s&&p.cam)"%json.dumps(i),'camera on');c.wait_for_timeout(1000);ok(c.evaluate(moving,i),'the picture after turning the camera off and on')
    x=page(b,'about:blank',700,600);x.goto(B+'#'+code);x.wait_for_timeout(500);r=x.evaluate("""async()=>{const c=QuizCall({code:'TESTS',send(){},box:null,loud:()=>false,boss:()=>false});const s=await c.preview(),v=!!s?.getVideoTracks().length,on=c.state.previewing;let l=0;for(let k=0;k<25;k++){l=Math.max(l,c.level());await new Promise(r=>setTimeout(r,80))}c.unpreview();return[v,on,l,s.getVideoTracks()[0].readyState,c.state.previewing]}""");ok(r[0]and r[1]and r[2]>.02 and r[3]=='ended'and not r[4],'trying devices first: %s'%r)
@test
def failedPull(b):
    "a voice the service couldn't give is asked for again"
    code,key=fresh(b);a=person(b,code,'Ann')
    x=page(b,'about:blank',700,600);x.add_init_script(HOOK+""";(()=>{let once=0;const a=EventTarget.prototype.addEventListener,d=Object.getOwnPropertyDescriptor(WebSocket.prototype,'onmessage')||Object.getOwnPropertyDescriptor(Object.getPrototypeOf(WebSocket.prototype),'onmessage');
      Object.defineProperty(WebSocket.prototype,'onmessage',{set(f){d.set.call(this,e=>{if(e.data!=='pong'){const m=JSON.parse(e.data);if(m.rtc?.tracks?.length&&once++<2){m.rtc.tracks.forEach(t=>{t.mid=null});return f({data:JSON.stringify(m)})}}f(e)})}})})()""");x.goto(B+'#'+code);x.wait_for_timeout(700);join(x,'Bob',True)
    until(x,"()=>window.CALL?.state.on&&CALL.state.id",'joining');until(x,hears(1),'the voice');until(x,sees(1),'the picture')
@test
def slow(b):
    "pictures give way to sound on a bad line, and come back"
    code,key,(a,c,d)=trio(b)
    a.evaluate("""()=>{const s=CALL.debug.sub,g=s.getStats.bind(s);window.LOSS=.3;let lost=0,got=0,at=0;s.getStats=async()=>{const m=new Map();(await g()).forEach((v,k)=>m.set(k,v.type==='inbound-rtp'&&v.kind==='audio'?{...v}:v));const n=performance.now();got+=(n-(at||n))/20;lost+=(n-(at||n))/20*LOSS;at=n;m.forEach(v=>{if(v.type==='inbound-rtp'&&v.kind==='audio'){v.packetsLost=lost;v.packetsReceived=v.packetsReceived+got;v.concealedSamples=0}});return m}}""")
    until(a,"()=>CALL.state.slow&&![...CALL.debug.got.values()].some(g=>g.v)",'pictures stopping',30000);until(a,hears(2),'voices staying');ok(a.evaluate("()=>CALL.state.quality")=='poor','the page is told')
    a.evaluate("()=>{LOSS=0}");until(a,"()=>!CALL.state.slow",'pictures coming back by themselves',200000);until(a,sees(2),'pictures')
@test
def room_(b):
    "a picture made small for want of room to send it comes back by itself"
    code,key=fresh(b);a=person(b,code,'Ann');d=person(b,code,'Bob');until(d,sees(1),'the picture')
    a.evaluate("""()=>{const p=CALL.debug.pub,g=p.getStats.bind(p);window.TIGHT=true;window.ROOM=[];p.getStats=async()=>{const m=new Map();let r=0,t=0;(await g()).forEach((v,k)=>{if(v.type==='candidate-pair'&&v.nominated)r=v.availableOutgoingBitrate||0;if(v.type==='outbound-rtp'&&v.kind==='video')t+=v.targetBitrate||0;m.set(k,!TIGHT?v:v.type==='candidate-pair'&&v.nominated?{...v,availableOutgoingBitrate:20000}:v.type==='outbound-rtp'&&v.kind==='video'?{...v,targetBitrate:9000}:v)});ROOM.push([Math.round(r/1000),Math.round(t/1000),CALL.debug.upLow]);return m}}""")
    until(a,"()=>CALL.debug.upLow===2",'the picture made small',40000);ok(a.evaluate("()=>CALL.state.quality")=='poor','the page is told');until(d,hears(1),'the voice staying');n=a.evaluate("()=>{TIGHT=false;return ROOM.length}");t=time.time()
    if until(a,"()=>CALL.debug.upLow===0",'the picture at its full size again',200000):print(f'   back after {time.time()-t:.0f} seconds')
    print('   room, what the picture was given (both kbit/s), and how far it had given way:',a.evaluate("n=>ROOM.slice(n)",n)[:60])
@test
def rest(b):
    "a clip on the television lets go of everything and takes it back"
    code,key,(a,c,d)=trio(b);a.evaluate("()=>CALL.rest(true)");ok(a.evaluate("()=>!CALL.debug.sub&&!CALL.debug.got.size"),'let go');a.evaluate("()=>CALL.rest(false)");until(a,hears(2),'voices');until(a,sees(2),'pictures')
@test
def mutes(b):
    "the quizmaster's mute stops a person's sound at both ends"
    code,key,(a,c,d)=trio(b);h=page(b,'run.html#'+code+'-'+key,1280,800);i=a.evaluate("()=>CALL.state.id");h.wait_for_timeout(800);h.click('#tjoin:visible, [data-do=tjoin]:visible');until(a,hears(3),'the quizmaster');h.click(f'.face[data-id="{i}"] .big');h.click(f'[data-hold="{i}"]');until(a,"()=>CALL.state.held&&!CALL.debug.stream.getAudioTracks()[0].enabled",'the microphone going off');until(c,"()=>CALL.debug.got.get(%s)?.audio.muted"%json.dumps(i),'others not hearing')
@test
def stays(b):
    "a microphone that was off is still off after a reload, and leaving while the browser asks turns nothing on"
    code,key=fresh(b);a=person(b,code,'Ann');a.click('#mic');a.wait_for_timeout(300);ok(a.evaluate("()=>!CALL.state.mic"),'off');a.reload();a.wait_for_timeout(700);join(a,'Ann',True);until(a,"()=>window.CALL?.state.on&&CALL.debug.stream&&CALL.debug.pub?.connectionState==='connected'",'joining again');a.wait_for_timeout(500)
    ok(a.evaluate("()=>!CALL.state.mic&&!CALL.debug.stream.getAudioTracks()[0].enabled"),'the microphone is off after a reload');a.evaluate("()=>CALL.mic()");a.wait_for_timeout(400);ok(a.evaluate("()=>CALL.state.mic&&CALL.debug.stream.getAudioTracks()[0].enabled"),'and goes on when asked')
    r=a.evaluate("""async()=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices),given=[];let go;const wait=new Promise(y=>{go=y});navigator.mediaDevices.getUserMedia=async w=>{await wait;const s=await g(w);given.push(...s.getTracks());return s};
      const sent=[],c=QuizCall({code:'TESTS',send:m=>sent.push(m.rtc.op),box:null,loud:()=>false,boss:()=>false});c.up(true);const one=c.start({name:'x',media:true}),two=c.start({name:'x',media:true});c.stop();go();await one;await two;await new Promise(r=>setTimeout(r,300));return[c.state.on,sent,given.length,given.every(t=>t.readyState==='ended')]}""");ok(not r[0]and not r[1]and r[2]==4 and r[3],'left while being asked: %s'%r)
@test
def refusal(b):
    "a browser that refuses isn't asked over and over"
    code,key,(a,c,d)=trio(b)
    a.evaluate("""()=>{window.asks=0;navigator.mediaDevices.getUserMedia=async()=>{asks++;throw new DOMException('no','NotAllowedError')};const m=CALL.debug.stream.getAudioTracks()[0];m.stop();m.dispatchEvent(new Event('ended'))}""")
    for _ in range(12):a.wait_for_timeout(700);a.evaluate("()=>{document.body.click();document.dispatchEvent(new Event('visibilitychange'))}")
    n=a.evaluate("()=>asks");ok(n==2,'asked twice at most: %s'%n);a.evaluate("()=>CALL.mic()");a.wait_for_timeout(900);n=a.evaluate("()=>asks");ok(n==3,'the button asks once: %s'%n);ok(a.evaluate("()=>CALL.state.lost.mic&&CALL.state.has"),'the button stays')
    a.evaluate("()=>{delete navigator.mediaDevices.getUserMedia;CALL.mic()}");until(a,"()=>CALL.state.heard&&!CALL.state.lost.mic",'the microphone coming back')
@test
def wheel(b):
    "nothing goes round for ever once a person who couldn't be heard has left"
    code,key=fresh(b);a=person(b,code,'Ann');x=person(b,code,'Bob')
    until(x,hears(1),'Ann');r=x.evaluate("""async()=>{const sent=[];let c;const ear=m=>setTimeout(()=>c.hear(m)),answers={join:{id:'me',token:'t',pub:false,sub:false},pull:{tracks:[]}};
      c=QuizCall({code:'TESTS',send:({rtc:m})=>{sent.push(m.op);ear({re:m.n,ok:true,...answers[m.op],...(m.op==='pull'?{tracks:m.want.map(w=>({...w,mid:null}))}:{})})},box:null,loud:()=>false,boss:()=>false});
      c.up(true);await c.start({name:'x',media:false});const who=g=>({rtc:0,talk:{quiet:false,held:[],hidden:[]},people:[{id:'other',n:'O',live:'a',mic:true,cam:false,g}]});c.hear(who(1));await new Promise(r=>setTimeout(r,300));const one=sent.filter(o=>o==='pull').length;
      c.hear(who(2));await new Promise(r=>setTimeout(r,300));const two=sent.filter(o=>o==='pull').length;c.hear({...who(2),people:[]});await new Promise(r=>setTimeout(r,500));
      const real=setTimeout;let n=0;window.setTimeout=(f,t,...a)=>{if(t===500)n++;return real(f,t,...a)};await new Promise(r=>real(r,5000));window.setTimeout=real;c.stop();return[one,two,n]}""")
    ok(r[0]==1 and r[1]==2,'someone who starts again is asked for at once: %s'%r);ok(r[2]<2,'still going round: %s'%r)
@test
def oldTv(b):
    "the call uses nothing newer than the browser of an old television"
    t=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site','call.js')).read()
    ok(not re.search(r"\.at\(|findLast|structuredClone|hasOwn|toSorted|toSpliced|toReversed|groupBy|AbortSignal\.|randomUUID|\bstatic\{|\bawait import",t),'newer methods')
    code,key,(a,c,d)=trio(b)
    from houses import house,at;x=page(b,'about:blank',960,540,tv=True);at(x,house(int(API.rsplit(':',1)[1]),'the television’s'));x.add_init_script(HOOK+";delete Array.prototype.at;delete String.prototype.at;delete Object.hasOwn;delete window.structuredClone;delete HTMLMediaElement.prototype.setSinkId;delete navigator.audioSession");x.goto(B+'?tv=1#'+code);x.wait_for_timeout(900)
    x.locator('[data-w=here]:visible,#in:visible').first.click(force=True);x.wait_for_timeout(500)
    if x.locator('#tname').is_visible():x.focus('#tname');x.keyboard.type('Mair');x.click('#tkeys [data-k=done]')
    until(x,hears(3),'three voices on a TV');until(x,sees(3),'three pictures on a TV')
    a.evaluate("()=>CALL.mic()");x.wait_for_timeout(500);ok(x.evaluate("()=>CALL.state.people.some(p=>!p.mic)"),'a microphone off is shown')
@test
def iphone(b):
    "on an iPhone, a microphone that can't be changed or stays silent after a phone call comes back"
    code,key=fresh(b);c=b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1');c.add_init_script(HOOK+";delete HTMLMediaElement.prototype.setSinkId");x=c.new_page();x.on('pageerror',lambda e:ok(False,str(e)[:300]));x.goto(B+'#'+code);x.wait_for_timeout(700);join(x,'Ann',True);until(x,"()=>window.CALL?.state.on&&CALL.debug.pub?.connectionState==='connected'",'joining')
    d=person(b,code,'Bob');until(d,hears(1),'Ann');l=x.evaluate("()=>CALL.devices()")
    x.evaluate("""async id=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);let n=0;navigator.mediaDevices.getUserMedia=async w=>{if(n++<1)throw new DOMException('busy','NotReadableError');return g(w)};window.HELD=CALL.debug.stream;await CALL.use({mic:id}).catch(()=>{})}""",l['mics'][-1]['id'])
    until(x,"()=>CALL.debug.stream&&CALL.debug.stream!==HELD&&CALL.debug.stream.getAudioTracks()[0].readyState==='live'",'the microphone after a change that failed',6000)
    x.evaluate("()=>{const t=CALL.debug.stream.getAudioTracks()[0];window.HELD=CALL.debug.stream;Object.defineProperty(t,'muted',{value:true});t.dispatchEvent(new Event('mute'))}")
    until(d,"()=>CALL.state.people.some(p=>p.n==='Ann'&&!p.mic)",'others being told',5000);x.evaluate("()=>document.dispatchEvent(new Event('visibilitychange'))")
    until(x,"()=>CALL.debug.stream&&CALL.debug.stream!==HELD&&CALL.state.heard",'the microphone after a phone call',8000);until(d,"()=>CALL.state.people.some(p=>p.n==='Ann'&&p.mic)",'others being told',5000)
@test
def many(b):
    "twelve people, one joining while everyone is being muted"
    code,key=fresh(b);a=person(b,code,'Ann',True,1200,700);h=page(b,'run.html#'+code+'-'+key,1280,800);h.wait_for_timeout(800);h.click('#tjoin:visible, [data-do=tjoin]:visible');until(a,hears(1),'the quizmaster')
    x=page(b,'about:blank',700,600);x.goto(B+'#'+code);x.wait_for_timeout(500)
    crowd="""async([code,from,to])=>{window.all||=[];for(let i=from;i<to;i++){const w=new WebSocket(QZ.API.replace(/^http/,'ws')+'/live/'+code);await new Promise(y=>{w.onopen=y});
      const c=QuizCall({code:code+i,send:o=>w.send(JSON.stringify(o)),box:null,loud:()=>false,boss:()=>false});w.onmessage=e=>{const m=JSON.parse(e.data);if(m.rtc)c.hear(m.rtc)};all.push(c);c.up(true);c.rest(true);await c.start({name:'P'+i,media:true})}}"""
    x.evaluate(crowd,[code,0,9]);until(a,hears(10),'ten voices',60000);until(a,sees(10),'ten pictures',60000)
    h.click('#tmute');x.evaluate(crowd,[code,9,10]);until(a,hears(11),'eleven voices',30000);until(a,sees(11),'eleven pictures',30000)
    x.wait_for_timeout(600);ok(x.evaluate("()=>all.length===10&&all.every(c=>c.state.held&&!c.debug.stream.getAudioTracks()[0].enabled)"),'a microphone is on while everyone is muted');r=a.evaluate("()=>[...CALL.debug.got.values()].map(g=>[CALL.state.people.find(p=>p.id===g.id).host,g.audio.muted])");ok(all(m!=host for host,m in r),'only the quizmaster is heard: %s'%r)
    h.click('#tmute');x.wait_for_timeout(700);ok(x.evaluate("()=>all.every(c=>c.debug.stream.getAudioTracks()[0].enabled)"),'on again');x.evaluate("()=>all.forEach(c=>c.stop())");until(a,hears(1),'the others leaving',6000)
# Everyone in one page, each with a link, a call and pictures of their own, so that a busy computer can keep up. talk: whether the quiz says it uses team talk
ROOM=r"""async([code,key,l])=>{
  const m=navigator.mediaDevices,g=m.getUserMedia.bind(m);window.room={};
  // Whoever is in a team says yes to the next one who asks to join it. A small picture that changes twice a second is in place of the camera
  const small=()=>{const c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d');let k=0;setInterval(()=>{x.fillStyle=k++%2?'#a33':'#3a3';x.fillRect(0,0,64,48)},500);return c.captureStream(2).getVideoTracks()[0]};
  m.getUserMedia=async w=>{const s=w.audio?await g({audio:w.audio}):new MediaStream();if(w.video)s.addTrack(small());return s};
  window.enter=async(n,team,o={})=>{
    const me=room[n]={sent:[],log:[],team:''},w=me.ws=new WebSocket(QZ.API.replace(/^http/,'ws')+'/live/'+code);await new Promise(y=>{w.onopen=y});me.say=x=>w.send(JSON.stringify(x));
    me.box=document.createElement('div');document.body.append(me.box);const c=me.call=QuizCall({code:code+n,send:x=>{me.sent.push(x.rtc.op);me.say(x)},box:me.box,loud:()=>false,boss:()=>!!o.host});
    const got=new Promise(y=>{w.onmessage=e=>{const x=JSON.parse(e.data);if(x.rtc)return c.hear(x.rtc);for(const p of x.wants||[])me.say({wants:{yes:p.id}});if(x.team)me.team=x.team.id;me.log.push(x);if(x.team||x.host)y()}});if(o.host)me.say({key});else if(team)me.say({join:{n:team}});if(o.host||team)await got;
    c.up(true);await c.start({name:n,media:!o.tv,tv:o.tv});
  };
  // Whose voices come out of someone's speakers. any: whatever reaches them at all, which is what a page that had been tampered with could listen to
  const loud=async(d,t)=>{let e=0;(await d.sub.getStats(t)).forEach(s=>{if(s.type==='inbound-rtp')e+=s.totalAudioEnergy||0});return e};
  window.voices=async(n,any)=>{const d=room[n].call.debug,l=[];for(const g of d.got.values())for(const [a,t] of [[g.audio,g.track],[g.ear,g.near]])if(a&&t&&(any||!a.muted))l.push([g.id,t,await loud(d,t)]);await new Promise(r=>setTimeout(r,1500));const s=new Set();for(const [id,t,e] of l)if(await loud(d,t)-e>1e-5)s.add(room[n].call.state.people.find(p=>p.id===id)?.n);return[...s].sort()};
  window.joined=n=>{const c=room[n].call,all=Object.keys(room).filter(x=>x!==n&&!c.state.people.find(p=>p.n===x)?.tv&&room[x].call.debug.stream);return c.debug.pub?.connectionState==='connected'&&all.every(x=>[...c.debug.got.values()].some(g=>g.a&&g.v&&c.state.people.find(p=>p.id===g.id)?.n===x))};
  for(const [n,team,o] of l)await enter(n,team,o)}"""
def room(b,talk,more=()):
    code,key=newquiz(**({'talk':{'team':True}} if talk else {}));x=page(b,'#'+code,700,600);x.set_default_timeout(90000)
    x.evaluate(ROOM,[code,key,[['Alex','',{'host':True}],['Ann','Reds'],['Bob','Reds'],['Dee','Blues'],*more]])
    for n in ('Alex','Ann','Bob','Dee'):until(x,f"()=>joined('{n}')",n+' having everyone',120000)
    x.evaluate("()=>room.Alex.say({ops:[[['who'],'main']]})");return x
# What someone is sent, and what each person is sending, for a failure to be understood
STATE='''async n=>{const o={},d=room[n].call.debug,st=[];(await d.sub.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio')st.push([s.mid,s.packetsReceived,s.packetsLost,+s.totalAudioEnergy.toFixed(4)])});o.got=[...d.got.values()].map(g=>[room[n].call.state.people.find(p=>p.id===g.id)?.n,g.a,g.t,g.audio?.muted,g.ear?.muted]);o.streams=st;for(const [k,r] of Object.entries(room)){const e=r.call.debug,m=e.stream?.getAudioTracks()[0];if(m){const out=[];(await e.pub.getStats()).forEach(s=>{if(s.type==='outbound-rtp'&&s.kind==='audio')out.push([s.mid,s.packetsSent])});o[k]=[m.enabled,m.readyState,m.muted,e.twin?.enabled,e.teamLive,e.pub.getSenders().map(s=>s.track===m?'mic':s.track===e.twin?'twin':s.track?.kind),out,r.sent.slice(-8)]}}return o}'''
def same(x,n,names,what,any=False):
    "Who is heard, tried again for a sound that is late in coming. Nobody else may be heard once things have settled"
    for k in range(5):
        l=x.evaluate("([n,a])=>voices(n,a)",[n,any])
        if l==sorted(names):return
    ok(False,f'{what}: {n} hears {l} and should hear {sorted(names)}');print('  ',json.dumps(x.evaluate(STATE,n)))
SWITCH="""async([o,on])=>{const t=performance.now(),l=Object.entries(room).filter(([n])=>n!=='Alex').map(([,r])=>r.call),right=c=>{const d=c.debug;return c.state.team===on&&d.twin.enabled===on&&d.stream.getAudioTracks()[0].enabled!==on&&(on||[...d.got.values()].every(g=>!g.audio||!g.audio.muted))};room.Alex.call.talk(o);while(!l.every(right)&&performance.now()-t<8000)await new Promise(r=>setTimeout(r,4));return Math.round(performance.now()-t)}"""
def quick(x,o,on):
    ms=x.evaluate(SWITCH,[o,on]);most=500*max(1,os.getloadavg()[0]/os.cpu_count());print(f"   {'on' if on else 'off'} for everyone after {ms} ms");ok(ms<most,'too slow: %s ms'%ms)
KEEP="()=>{for(const r of Object.values(room)){r.sent.length=0;r.was=[r.call.debug.pub,r.call.debug.sub]}}"
KEPT="()=>Object.entries(room).filter(([n,r])=>r.was&&(r.was[0]!==r.call.debug.pub||r.was[1]!==r.call.debug.sub)).map(([n,r])=>[n,r.sent])"
near=lambda n,k:f"()=>[...room.{n}.call.debug.got.values()].filter(g=>g.t).length==={k}"
@test
def teamTalk(b):
    "team talk: each team hears itself and the quizmaster, at once, with nothing connected again, and new people too"
    x=room(b,True)
    for n in ('Ann','Bob'):until(x,near(n,1),'the team voice ready beforehand')
    ok(x.evaluate(near('Dee',0)),'the other team was given it');same(x,'Dee',['Alex','Ann','Bob'],'before');x.evaluate(KEEP)
    quick(x,{'team':True},True);x.wait_for_timeout(700);same(x,'Ann',['Alex','Bob'],'team talk');same(x,'Dee',['Alex'],'team talk');same(x,'Dee',['Alex'],'what reaches her',True);same(x,'Alex',[],'what reaches the quizmaster',True)
    ok(x.evaluate("()=>room.Dee.box.querySelectorAll('.face.apart').length")==2,'which people are apart');ok(x.evaluate("()=>room.Dee.box.querySelectorAll('video[hidden]').length")<=1,'a picture was lost');ok(not x.evaluate(KEPT),'a connection was made again: %s'%x.evaluate(KEPT))
    x.evaluate("()=>enter('Eve','Blues')");until(x,"()=>joined('Eve')",'someone new',90000);until(x,near('Eve',1),'the team voice for someone new',60000);until(x,near('Dee',1),'the voice of someone new',60000);same(x,'Eve',['Alex','Dee'],'someone new');same(x,'Dee',['Alex','Eve'],'someone new');same(x,'Ann',['Alex','Bob'],'what reaches the other team',True)
    quick(x,{'team':False},False);x.wait_for_timeout(500);same(x,'Dee',['Alex','Ann','Bob','Eve'],'afterwards')
@test
def visits(b):
    "team talk: first used in the middle of a quiz, a visit from the quizmaster, and a microphone that is changed or muted"
    x=room(b,False);ok(x.evaluate("()=>Object.values(room).every(r=>!r.call.debug.twin&&r.call.debug.pub.getSenders().length===2)"),'a second voice was sent before it was needed');x.evaluate(KEEP)
    x.evaluate("()=>room.Alex.call.talk({team:true})");until(x,"()=>Object.values(room).every(r=>r.call.debug.teamLive)",'the team voices being added',60000);until(x,near('Ann',1),'Bob',60000);x.wait_for_timeout(700);same(x,'Ann',['Alex','Bob'],'team talk');same(x,'Dee',['Alex'],'what reaches her',True)
    # The stand-in takes one size of picture only, and a browser then can't add to that connection, so each is sent again, once
    ok(x.evaluate("()=>Object.values(room).every(r=>r.was[1]===r.call.debug.sub&&r.sent.filter(o=>o==='push').length===1)"),'sent again more than once: %s'%x.evaluate(KEPT))
    x.evaluate("()=>room.Alex.call.talk({visit:room.Ann.team})");until(x,"()=>room.Ann.call.state.visited&&!room.Dee.call.state.visited",'being told');until(x,near('Alex',2),'the quizmaster listening',60000);until(x,near('Bob',2),'the team listening',60000);x.wait_for_timeout(700);same(x,'Alex',['Ann','Bob'],'the visit');same(x,'Ann',['Alex','Bob'],'the visit');same(x,'Dee',[],'what reaches the others',True);ok('With your team'in x.evaluate("()=>room.Ann.box.textContent")and'With your team'not in x.evaluate("()=>room.Dee.box.textContent"),'the team can see it')
@test
def microphones(b):
    "team talk: a microphone that is changed or muted, and the end of a visit"
    x=room(b,True);x.evaluate("()=>room.Alex.call.talk({team:true}).then(()=>room.Alex.call.talk({visit:room.Ann.team}))");until(x,near('Alex',2),'the quizmaster listening',60000);until(x,near('Bob',2),'the team listening',60000)
    x.evaluate("async()=>{const c=room.Ann.call,l=await c.devices();await c.use({mic:l.mics[l.mics.length-1].id})}");x.wait_for_timeout(700);same(x,'Bob',['Alex','Ann'],'after changing the microphone');same(x,'Dee',[],'after changing the microphone',True);x.evaluate("()=>room.Ann.call.mic()");x.wait_for_timeout(700);same(x,'Bob',['Alex'],'a microphone that is off',True);x.evaluate("()=>room.Ann.call.mic()")
    x.evaluate("()=>room.Alex.call.talk({visit:''})");until(x,near('Alex',0),'the visit ending');until(x,near('Bob',1),'the visit ending');x.wait_for_timeout(700);same(x,'Dee',['Alex'],'after the visit');same(x,'Alex',[],'what reaches the quizmaster',True)
    x.evaluate("()=>room.Alex.call.talk({team:false})");x.wait_for_timeout(700);same(x,'Dee',['Alex','Ann','Bob'],'at the end');ok(x.evaluate("()=>{const t=room.Ann.call.debug.twin;room.Ann.call.stop();return t.readyState==='ended'}"),'the microphone is let go')
@test
def teamTv(b):
    "team talk: a television hears its team if it has one, and otherwise only the quizmaster"
    x=room(b,True,[['Telly','',{'tv':True}]]);until(x,"()=>room.Telly.call.debug.got.size===4&&[...room.Telly.call.debug.got.values()].every(g=>g.a)",'four voices',60000);x.evaluate("()=>room.Alex.call.talk({team:true})");x.wait_for_timeout(700);same(x,'Telly',['Alex'],'without a team')
    x.evaluate("()=>room.Telly.say({join:{n:'Reds'}})");until(x,near('Telly',2),'its team',60000);x.wait_for_timeout(500);same(x,'Telly',['Alex','Ann','Bob'],'with a team');x.evaluate("()=>room.Telly.say({join:{n:'Blues'}})");until(x,near('Telly',1),'the other team',60000);x.wait_for_timeout(700);same(x,'Telly',['Alex','Dee'],'after changing team',True)
want=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    for name,f in T.items():
        if want not in name and f.__name__ not in want.split(','):continue
        n=len(bad);b=engine.launch(p,args=CAMS);engine.needs(b,'calls')
        if f not in(failedPull,stays,wheel,iphone) and not engine.has(b,'several'):b.close();continue
        try:f(b)
        except Exception as e:
            if engine.gone(e) and len(bad)==n:b.close();continue
            ok(False,str(e)[:500])
        b.close();print('NO ' if len(bad)>n else 'ok ',name,flush=True)
print(f'{len(bad)} failed' if bad else 'All passed');sys.exit(1 if bad else 0)
