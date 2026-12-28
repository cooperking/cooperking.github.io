# Which engine the browser of a test has: Chromium, or with ENGINE=webkit the one that every browser on an iPhone has. Every script starts its browser here: engine.launch(pw,args=CAMS)
# With ENGINE=webkit:
#   A page of a phone's size, or one that says it is a phone, is an iPhone: its touch, its scale and its name, at the size that the script asks for. Any other is Safari on a Mac.
#   A television stays in Chromium, as televisions are, in a browser of its own beside the other.
#   A script that starts with a pretend camera has one that is drawn in the page (devices/camera.js).
#   What only Chromium has is said, as "not in WebKit: …". A script that can do nothing without it ends with LEFT, which counts as left out and not as passed: needs(b,'calls'), only_chromium(why). One that can leave a part out asks has(b,'calls').
import os,sys
ENGINE=os.environ.get('ENGINE') or 'chromium';WEBKIT=ENGINE=='webkit';LEFT=77
if ENGINE not in('chromium','webkit'):sys.exit('ENGINE is chromium or webkit')
here=os.path.dirname(os.path.abspath(__file__))
# What WebKit can be asked to allow. The drawn camera needs no asking
ALLOWS={'geolocation','notifications','clipboard-read'}
# Goes before devices/camera.js: the browser has no camera of its own, and says that it has the drawn ones
BARE="""(()=>{const n=navigator;if(!n.mediaDevices){class MediaDevices extends EventTarget{}try{Object.defineProperty(n,'mediaDevices',{configurable:true,value:new MediaDevices()})}catch{return}}
const P=Object.getPrototypeOf(n.mediaDevices),put=(k,v)=>Object.defineProperty(P,k,{configurable:true,writable:true,value:v});put('getUserMedia',undefined);
put('enumerateDevices',async()=>[['videoinput','drawn-camera','Drawn camera'],['audioinput','drawn-microphone','Drawn microphone']].map(([kind,deviceId,label])=>({kind,deviceId,groupId:'drawn',label:window.__drawn?label:'',toJSON(){return{kind,deviceId}}})));
if(!P.getSupportedConstraints)put('getSupportedConstraints',()=>({}))})()"""
WHY={'calls':'calls with other people. This WebKit has no RTCPeerConnection; the one on a Mac has','camera':'a drawn camera. This WebKit can’t make a picture of a canvas'}
told=set()
def say(why):
    if why not in told:told.add(why);print('not in WebKit: '+why,flush=True)
def iphone(pw):
    d=pw.devices.get('iPhone 17') or pw.devices.get('iPhone 15') or pw.devices['iPhone 13'];return{k:d[k] for k in('user_agent','device_scale_factor','is_mobile','has_touch')}
def is_phone(o):
    v=o.get('viewport') or {};w,h=v.get('width',1280),v.get('height',720);return min(w,h)<500 and(max(w,h)<1000) and(w<500 or bool(o.get('has_touch') or o.get('is_mobile')))
def share(l):
    "The part of a list that this run does. QUIZ_SHARE=1/2 does every other one from the first, 2/2 the rest. Without it, all of them"
    n,m=map(int,(os.environ.get('QUIZ_SHARE') or '1/1').split('/'));l=list(l)[n-1::m]
    if not l:print(f'Nothing is left for share {n} of {m}',flush=True);sys.exit(LEFT)
    return l
def calm(b):
    "Every page of this browser asks for little movement, as somebody can who is made ill by it"
    new,page=b.new_context,b.new_page;b.new_context=lambda **o:new(**{'reduced_motion':'reduce',**o});b.new_page=lambda **o:page(**{'reduced_motion':'reduce',**o});return b
def launch(pw,args=(),still=False,**k):
    "A browser as playwright's launch() gives it. args are Chromium's. still, or QUIZ_STILL=1 for any test: with little movement, which is for tests that don't look at movement and takes a third off the browser's work"
    b=start(pw,args,**k);return calm(b) if still or os.environ.get('QUIZ_STILL') else b
def start(pw,args=(),**k):
    args=list(args)
    if not WEBKIT:return pw.chromium.launch(args=args,**k)
    b=pw.webkit.launch(**k);new,shut=b.new_context,b.close;cams=any('fake-device-for-media-stream' in a for a in args);tv=[]
    def allows(l):return[x for x in l or [] if x in ALLOWS]
    def context(**o):
        if 'QUIZTV' in (o.get('user_agent') or ''):
            if not tv:tv.append(pw.chromium.launch(args=args,**k));tv[0].others=[b];b.others=tv
            return tv[0].new_context(**o)
        if is_phone(o):o={**iphone(pw),**o,'is_mobile':True,'has_touch':True}
        if 'permissions' in o:o['permissions']=allows(o['permissions'])
        c=new(**o);give=c.grant_permissions;c.grant_permissions=lambda l,**m:give(allows(l),**m)
        if cams:c.add_init_script(BARE);c.add_init_script(path=os.path.join(here,'devices/camera.js'))
        return c
    def close(**o):
        for t in tv:t.close()
        tv.clear();shut(**o)
    b.new_context,b.close,b.new_page=context,close,lambda **o:context(**o).new_page()
    if 'engine' not in told:
        told.add('engine');c=new();p=c.new_page()
        try:
            at=getattr(sys.modules.get('kit') or sys.modules['__main__'],'B','')
            if at:p.goto(at+'type.css')
        except Exception:pass
        b.has=p.evaluate("()=>({calls:typeof RTCPeerConnection==='function',camera:typeof HTMLCanvasElement.prototype.captureStream==='function'})");c.close();launch.has=b.has;print(f"WebKit {b.version} on {sys.platform}: "+', '.join(f"{n} {'yes' if v else 'no'}" for n,v in b.has.items()),flush=True)
    b.has=launch.has;return b
def has(b,what):
    "Whether the browser has something that Chromium always has: calls (with other people, and so the camera while they last), camera (a drawn one)"
    if not WEBKIT:return True
    if b.has['camera'] and(what=='camera' or b.has[what]):return True
    say(WHY['camera' if not b.has['camera'] else what]);return False
def contexts(b):
    "Every context there is beside one of b's, those of televisions too"
    return[*b.contexts,*(c for o in getattr(b,'others',()) for c in o.contexts)]
def needs(b,what):
    "Ends the script as left out where the browser hasn't got what all of it needs"
    if not has(b,what):b.close();sys.exit(LEFT)
def only_chromium(why):
    "Ends the script as left out in WebKit"
    if WEBKIT:say(why);sys.exit(LEFT)
