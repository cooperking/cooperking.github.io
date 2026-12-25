# Tests the call in real browsers against a local copy with its stand-in for the video service. One command: python3 maker/tests/call.py [part of a test's name]
# QUIZ_KIT: the folder of kit.py, which says where the local copy is (the one above maker/ if not given)
import os,sys,time,json
KIT=os.environ.get('QUIZ_KIT') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));sys.path.insert(0,KIT)
from kit import *
# Keeps hold of the call each page makes
HOOK="""(()=>{let q;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>q,set(f){q=o=>{const send=o.send;window.sent=[];return window.CALL=f({...o,send:m=>{sent.push(m.rtc?.op);send(m)}})}}})
const W=WebSocket;window.socks=[];window.WebSocket=class extends W{constructor(...a){super(...a);socks.push(this)}};
const P=RTCPeerConnection;window.pcs=[];window.RTCPeerConnection=class extends P{constructor(...a){super(...a);pcs.push(this)}}})()"""
bad=[]
def ok(v,t):
    if not v:bad.append(t);print('   FAILED:',t)
def until(x,js,what,ms=20000):
    try:x.wait_for_function(js,timeout=ms);return True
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
    until(a,"()=>CALL.state.quality==='good'",'quality is good',30000)
    a.click('.face:not(.self) .big');a.wait_for_timeout(300);ok(a.evaluate("()=>!!CALL.state.front&&document.querySelectorAll('.face.front').length===1"),'bringing someone forward')
    d.close();until(a,hears(1),'one voice after leaving',4000)
@test
def liveLink(b):
    "the live link dropping doesn't touch sound or pictures"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id")
    for x in (a,c):x.evaluate("()=>{window.was=[CALL.debug.pub,CALL.debug.sub]}")
    n=a.evaluate(bytes_);a.evaluate("()=>{sent.length=0;socks[socks.length-1].close()}");a.wait_for_timeout(300);until(a,"()=>sent.includes('join')&&sent.includes('me')",'joining again')
    a.wait_for_timeout(2500);ok(a.evaluate("()=>CALL.state.id")==i,'the same place');ok(a.evaluate("()=>was[0]===CALL.debug.pub&&was[1]===CALL.debug.sub"),'the same connections');ok(a.evaluate("()=>!sent.includes('push')&&!sent.includes('pull')"),'nothing sent or asked for again: %s'%a.evaluate('()=>sent'))
    ok(c.evaluate("()=>was[1]===CALL.debug.sub")and c.evaluate(moving,i),'others still see the person moving');ok(a.evaluate(bytes_)-n>100,'sound kept coming')
@test
def oneFails(b):
    "a connection that fails is made again without touching the other"
    code,key,(a,c,d)=trio(b);i=a.evaluate("()=>CALL.state.id");a.evaluate("()=>{window.was=[CALL.debug.pub,CALL.debug.sub];sent.length=0;const p=CALL.debug.pub;Object.defineProperty(p,'connectionState',{get:()=>'failed'});p.dispatchEvent(new Event('connectionstatechange'))}")
    until(a,"()=>CALL.debug.pub!==was[0]&&CALL.debug.pub?.connectionState==='connected'&&sent.includes('live')",'sending again');ok(a.evaluate("()=>was[1]===CALL.debug.sub&&!sent.includes('subscribe')"),'receiving was left alone')
    c.wait_for_timeout(2500);until(c,sees(2),'the picture again');ok(c.evaluate(moving,i),'the picture moves')
    a.evaluate("()=>{window.was=[CALL.debug.pub,CALL.debug.sub];sent.length=0;const p=CALL.debug.sub;Object.defineProperty(p,'connectionState',{get:()=>'failed'});p.dispatchEvent(new Event('connectionstatechange'))}")
    until(a,"()=>CALL.debug.sub!==was[1]",'receiving again');until(a,hears(2),'voices again');until(a,sees(2),'pictures again');ok(a.evaluate("()=>was[0]===CALL.debug.pub&&!sent.includes('push')"),'sending was left alone')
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
    a.evaluate("async l=>{window.was=CALL.debug.pub;await CALL.use({mic:l.mics.at(-1).id,cam:l.cams.at(-1).id});await CALL.use({speaker:''})}",l);a.wait_for_timeout(800)
    now=a.evaluate("()=>CALL.devices()");ok(now['mic']==l['mics'][-1]['id'],'the chosen microphone is used: %s %s'%(now,l));ok(a.evaluate("()=>was===CALL.debug.pub"),'the same connection');ok(c.evaluate(moving,i),'others see the person moving')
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
    a.evaluate("()=>{LOSS=0}");until(a,"()=>!CALL.state.slow",'pictures coming back by themselves',90000);until(a,sees(2),'pictures')
@test
def rest(b):
    "a clip on the television lets go of everything and takes it back"
    code,key,(a,c,d)=trio(b);a.evaluate("()=>CALL.rest(true)");ok(a.evaluate("()=>!CALL.debug.sub&&!CALL.debug.got.size"),'let go');a.evaluate("()=>CALL.rest(false)");until(a,hears(2),'voices');until(a,sees(2),'pictures')
@test
def mutes(b):
    "the quizmaster's mute stops a person's sound at both ends"
    code,key,(a,c,d)=trio(b);h=page(b,'run.html#'+code+'-'+key,1280,800);i=a.evaluate("()=>CALL.state.id");h.wait_for_timeout(800);h.click('#tjoin');until(a,hears(3),'the quizmaster');h.click(f'[data-hold="{i}"]');until(a,"()=>CALL.state.held&&!CALL.debug.stream.getAudioTracks()[0].enabled",'the microphone going off');until(c,"()=>CALL.debug.got.get(%s)?.audio.muted"%json.dumps(i),'others not hearing')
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
    x=page(b,'about:blank',960,540,tv=True);x.add_init_script(HOOK+";delete Array.prototype.at;delete String.prototype.at;delete Object.hasOwn;delete window.structuredClone;delete HTMLMediaElement.prototype.setSinkId;delete navigator.audioSession");x.goto(B+'?tv=1#'+code);x.wait_for_timeout(900)
    x.click('#in',force=True);x.wait_for_timeout(500);x.locator('[data-c=voices]:visible').first.click();until(x,hears(3),'three voices on a TV');until(x,sees(3),'three pictures on a TV')
    a.evaluate("()=>CALL.mic()");x.wait_for_timeout(500);ok(x.evaluate("()=>CALL.state.people.some(p=>!p.mic)"),'a microphone off is shown')
@test
def iphone(b):
    "on an iPhone, a microphone that can't be changed or stays silent after a phone call comes back"
    code,key=fresh(b);c=b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1');c.add_init_script(HOOK+";delete HTMLMediaElement.prototype.setSinkId");x=c.new_page();x.on('pageerror',lambda e:ok(False,str(e)[:300]));x.goto(B+'#'+code);x.wait_for_timeout(700);join(x,'Ann',True);until(x,"()=>window.CALL?.state.on&&CALL.debug.pub?.connectionState==='connected'",'joining')
    d=person(b,code,'Bob');until(d,hears(1),'Ann');l=x.evaluate("()=>CALL.devices()")
    x.evaluate("""async id=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);let n=0;navigator.mediaDevices.getUserMedia=async w=>{if(n++<1)throw new DOMException('busy','NotReadableError');return g(w)};window.was=CALL.debug.stream;await CALL.use({mic:id}).catch(()=>{})}""",l['mics'][-1]['id'])
    until(x,"()=>CALL.debug.stream&&CALL.debug.stream!==was&&CALL.debug.stream.getAudioTracks()[0].readyState==='live'",'the microphone after a change that failed',6000)
    x.evaluate("()=>{const t=CALL.debug.stream.getAudioTracks()[0];window.was=CALL.debug.stream;Object.defineProperty(t,'muted',{value:true});t.dispatchEvent(new Event('mute'))}")
    until(d,"()=>CALL.state.people.some(p=>p.n==='Ann'&&!p.mic)",'others being told',5000);x.evaluate("()=>document.dispatchEvent(new Event('visibilitychange'))")
    until(x,"()=>CALL.debug.stream&&CALL.debug.stream!==was&&CALL.state.heard",'the microphone after a phone call',8000);until(d,"()=>CALL.state.people.some(p=>p.n==='Ann'&&p.mic)",'others being told',5000)
@test
def many(b):
    "twelve people, one joining while everyone is being muted"
    code,key=fresh(b);a=person(b,code,'Ann',True,1200,700);h=page(b,'run.html#'+code+'-'+key,1280,800);h.wait_for_timeout(800);h.click('#tjoin');until(a,hears(1),'the quizmaster')
    x=page(b,'about:blank',700,600);x.goto(B+'#'+code);x.wait_for_timeout(500)
    crowd="""async([code,from,to])=>{window.all||=[];for(let i=from;i<to;i++){const w=new WebSocket(QZ.API.replace(/^http/,'ws')+'/live/'+code);await new Promise(y=>{w.onopen=y});
      const c=QuizCall({code:code+i,send:o=>w.send(JSON.stringify(o)),box:null,loud:()=>false,boss:()=>false});w.onmessage=e=>{const m=JSON.parse(e.data);if(m.rtc)c.hear(m.rtc)};all.push(c);c.up(true);c.rest(true);await c.start({name:'P'+i,media:true})}}"""
    x.evaluate(crowd,[code,0,9]);until(a,hears(10),'ten voices',60000);until(a,sees(10),'ten pictures',60000)
    h.click('#tmute');x.evaluate(crowd,[code,9,10]);until(a,hears(11),'eleven voices',30000);until(a,sees(11),'eleven pictures',30000)
    x.wait_for_timeout(600);ok(x.evaluate("()=>all.length===10&&all.every(c=>c.state.held&&!c.debug.stream.getAudioTracks()[0].enabled)"),'a microphone is on while everyone is muted');r=a.evaluate("()=>[...CALL.debug.got.values()].map(g=>[CALL.state.people.find(p=>p.id===g.id).host,g.audio.muted])");ok(all(m!=host for host,m in r),'only the quizmaster is heard: %s'%r)
    h.click('#tmute');x.wait_for_timeout(700);ok(x.evaluate("()=>all.every(c=>c.debug.stream.getAudioTracks()[0].enabled)"),'on again');x.evaluate("()=>all.forEach(c=>c.stop())");until(a,hears(1),'the others leaving',6000)
want=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    for name,f in T.items():
        if want not in name and want!=f.__name__:continue
        n=len(bad);b=p.chromium.launch(args=CAMS)
        try:f(b)
        except Exception as e:ok(False,str(e)[:500])
        b.close();print('NO ' if len(bad)>n else 'ok ',name,flush=True)
print(f'{len(bad)} failed' if bad else 'All passed');sys.exit(1 if bad else 0)
