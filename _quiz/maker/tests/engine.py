# Which engine the browser of a test has: Chromium, or with ENGINE=webkit the one that every browser on an iPhone has. Every script starts its browser here: engine.launch(pw,args=CAMS)
# With ENGINE=webkit:
#   A page of a phone's size, or one that says it is a phone, is an iPhone: its touch, its scale and its name, at the size that the script asks for. Any other is Safari on a Mac.
#   A television stays in Chromium, as televisions are, in a browser of its own beside the other.
#   A script that starts with a pretend camera has one that is drawn in the page (devices/camera.js).
#   What only Chromium has is said, as "not in WebKit: …". A script that can do nothing without it ends with LEFT, which counts as left out and not as passed: needs(b,'calls'), only_chromium(why). One that can leave a part out asks has(b,'calls').
#   Two things that only WebKit reports as errors of a page, and that stop nothing, aren't handed to a script that listens for errors (harmless).
import atexit,os,re,subprocess,sys,threading,time,traceback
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
WHY={'calls':'calls with other people. This WebKit has no RTCPeerConnection; the one on a Mac has','camera':'a drawn camera. This WebKit can’t make a picture of a canvas',
 'several':'a call of three or more. The WebKit on Linux gives it next to no room and ends its pages in the middle; the one on a Mac has it'}
NOLINE='opening a page without a connection. A steered WebKit ends that with an error of its own, whatever the page has kept'
told=set()
def say(why):
    if why not in told:told.add(why);print('not in WebKit: '+why,flush=True)
def ends():
    "In the WebKit on Linux, whose pages can end in the middle of a call: a script that stops because its browser has gone, with nothing wrong until then, is left out and not a fault"
    was=sys.excepthook
    def hook(k,e,t):
        if re.search('Target crashed|has been closed',str(e)) and not getattr(sys.modules['__main__'],'bad',None):say('the whole of it, this time: the browser itself ended in the middle of a call, as the WebKit on Linux does. The one on a Mac has the rest');atexit._run_exitfuncs();sys.stdout.flush();os._exit(LEFT)
        was(k,e,t)
    sys.excepthook=hook
def gone(e):
    "Whether the WebKit on Linux has ended in the middle of a call, by the error that a test stopped with. What was left of that test is left out"
    if not(WEBKIT and sys.platform=='linux' and re.search('Target crashed|has been closed',str(e))):return False
    say('the rest of a test in which the browser itself ended in the middle of a call, as the WebKit on Linux does. The one on a Mac has it');return True
heard=set()
def harmless(t,refused):
    "Whether an error that WebKit reports stops nothing. Sizes that changed while they were being told are told with the next picture. A request that was on its way as its page was left is said to have been stopped by access control; when a service has really refused one, WebKit has said why just before, and that is in refused"
    k='ResizeObserver' if 'ResizeObserver loop' in t else 'left' if 'due to access control checks' in t and not refused else ''
    if k and k not in heard:heard.add(k);print('   only WebKit calls this an error, and it stops nothing: '+t[:160],flush=True)
    return bool(k)
def listens(c):
    "The pages of a context, and the context itself, keep to themselves what is harmless"
    new,on,why=c.new_page,c.on,{}
    def page(**o):
        p=new(**o);on_=p.on;l=why[p]=[];on_('console',lambda m:m.type=='error' and re.search('Access-Control|[Pp]reflight|not allowed by|[Cc]ross-origin',m.text) and l.append(m.text))
        p.on=lambda e,f:on_(e,(lambda x:None if harmless(str(x),l) else f(x)) if e=='pageerror' else f);return p
    c.new_page=page;c.on=lambda e,f:on(e,(lambda x:None if harmless(str(x.error),why.get(x.page)) else f(x)) if e=='weberror' else f);return c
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
# The pages without the sheet that is cut into pieces: their own buttons, lists and words, which are under it. The first page has no others, so there what it is made from is shown
PLAIN="""(()=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='quiz-sheet'?'0':g.call(this,k)};
const put=()=>{if(document.getElementById('plain_')||!document.head)return;const e=document.createElement('style');e.id='plain_';e.textContent=`body:has(#front:not([hidden])){overflow:auto!important}.qm:has(#front) #cut{position:static!important;visibility:visible!important}#front #cut canvas,.qm:has(#front) #cut canvas,.qm:has(#front) #cut>:not(#cf,#cm,canvas,[hidden]){display:none!important}.qm #cut>#cf{display:block!important;position:static!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;width:auto!important;height:auto!important;clip-path:none!important}.qm #cut>#cf *{visibility:visible!important;pointer-events:auto!important;opacity:1!important}.qm #cut>#cm{position:static!important;visibility:visible!important;opacity:1!important}.qm #front:not([hidden]),.qm #front.page_{display:block!important}.qm #front>:not([hidden]){display:block!important;visibility:visible!important}.qm #front .door.own{display:block!important}.qm #front :is(#waits,#none,#yours,#daily,#last,#onnow,#doors,#everyday,#telly,#deskbox,#foot,#ylist,#family):not([hidden]),.qm #front.page_ :is(#waits,#none,#yours,#daily,#last,#onnow,#doors,#everyday,#telly,#deskbox,#foot,#ylist,#family):not([hidden]){display:block!important;visibility:visible!important}body:has(#front:not([hidden])) #top{transform:none!important}body:has(#front:not([hidden])) #top>:not([hidden],#cutm){display:inline-block!important}.qm #cutx,.qm #cutm{display:none!important}`;document.head.append(e)};
addEventListener('DOMContentLoaded',put);document.addEventListener('readystatechange',put)})()"""
def plain(b):
    "Every page of this browser is without the sheet"
    new=b.new_context
    def context(**o):c=new(**o);c.add_init_script(PLAIN);return c
    b.new_context=context;b.new_page=lambda **o:context(**o).new_page();return b
def launch(pw,args=(),still=False,sheet=False,**k):
    "A browser as playwright's launch() gives it. args are Chromium's. still, or QUIZ_STILL=1 for any test: with little movement, which is for tests that don't look at movement and takes a third off the browser's work. sheet: with the sheet that is cut into pieces, as people have it, which the test then presses; any other test has the pages without it"
    b=start(pw,args,**k);b=b if sheet or os.environ.get('QUIZ_SHEET') else plain(b);return calm(b) if still or os.environ.get('QUIZ_STILL') else b
def stands(secs):
    "In Safari's engine, whose pages can stand still for good: says after so many seconds where the script is, and ends it, so that its log is kept. A run that is stopped from outside leaves none"
    def over():
        print(f'NO  the script stood still, or took longer than {secs:.0f} seconds. It was here:',flush=True)
        try:
            import gc,greenlet
            for g in gc.get_objects():
                f=isinstance(g,greenlet.greenlet) and g.gr_frame
                l=[x for x in traceback.extract_stack(f) if '/tests/' in x.filename.replace(os.sep,'/')] if f else []
                if l:print('\n'.join(f'   {os.path.basename(x.filename)}:{x.lineno} {(x.line or "")[:300]}' for x in l[-4:]),flush=True)
        except Exception as e:print('   and where can’t be told:',e,flush=True)
        subprocess.run(['pkill','-TERM','-P',str(os.getpid())]);time.sleep(2);os._exit(1)
    t=threading.Timer(secs,over);t.daemon=True;t.start()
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
        # A Mac of GitHub's can take half a minute over a page that it hasn't had yet
        c=new(**o);c.set_default_navigation_timeout(120000);sys.platform=='darwin' and c.set_default_timeout(120000);give=c.grant_permissions;c.grant_permissions=lambda l,**m:give(allows(l),**m)
        if cams:c.add_init_script(BARE);c.add_init_script(path=os.path.join(here,'devices/camera.js'))
        return listens(c)
    def close(**o):
        for t in tv:t.close()
        tv.clear();shut(**o)
    b.new_context,b.close,b.new_page=context,close,lambda **o:context(**o).new_page()
    if 'engine' not in told:
        told.add('engine');cams and sys.platform=='linux' and ends();stands(float(os.environ.get('QUIZ_STANDS') or 1500));c=new();p=c.new_page();began=time.time()
        # The first page of a browser on a Mac of GitHub's takes longer than half a minute, and the next ones a second
        try:
            at=getattr(sys.modules.get('kit') or sys.modules['__main__'],'B','')
            if at:p.goto(at+'index.html',timeout=240000);p.goto(at+'type.css')
        except Exception as e:print('the first page didn’t open:',str(e)[:120],flush=True)
        b.has=p.evaluate("()=>({calls:typeof RTCPeerConnection==='function',camera:typeof HTMLCanvasElement.prototype.captureStream==='function'})");b.has['several']=b.has['calls'] and sys.platform!='linux';c.close();launch.has=b.has;print(f"WebKit {b.version} on {sys.platform}: "+', '.join(f"{n} {'yes' if v else 'no'}" for n,v in b.has.items())+f'. The first page took {time.time()-began:.0f} s',flush=True)
    b.has=launch.has;return b
def has(b,what):
    "Whether the browser has something that Chromium always has: calls (with other people, and so the camera while they last), several (a call of three or more), camera (a drawn one)"
    if not WEBKIT:return True
    if b.has['camera'] and(what=='camera' or b.has[what]):return True
    say(WHY['camera' if not b.has['camera'] else what]);return False
def contexts(b):
    "Every context there is beside one of b's, those of televisions too"
    return[*b.contexts,*(c for o in getattr(b,'others',()) for c in o.contexts)]
def needs(b,what):
    "Ends the script as left out where the browser hasn't got what all of it needs"
    if not has(b,what):b.close();sys.exit(LEFT)
def i_play(x):
    "On the controls before the start: It runs itself and I play. Once that has been answered, in the form that made the quiz or here, it is one line with Change beside it"
    way=x.locator('[data-way=play]:visible');fold=x.locator('[data-wayfold]:visible')
    # The page can draw the one line again between a look and a press
    for go in range(5):
        x.wait_for_selector('[data-way=play]:visible, [data-wayfold]:visible')
        try:
            if not way.count():fold.first.click(timeout=3000)
            return way.first.click(timeout=3000)
        except Exception:
            if go==4:raise
def only_chromium(why):
    "Ends the script as left out in WebKit"
    if WEBKIT:say(why);sys.exit(LEFT)
