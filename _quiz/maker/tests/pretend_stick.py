# A stand-in for the app Griffquiz test on a Fire Stick, for tests/devices/stick.mjs: a browser here, with the television's page, that asks the same questions of devices/front.mjs and does the same things as the app (_quiz/tvapp/test).
# python3 maker/tests/pretend_stick.py FOLDER [part…]: starts stick.mjs as well, against the copy that serve.sh FOLDER has started, and ends with its result
import base64,json,os,subprocess,sys,time,urllib.error,urllib.request as U;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import engine
from kit import *
AT='http://127.0.0.1:8530';H=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/stick'
def post(p,o):
    r=U.Request(AT+'/stick/'+p,data=json.dumps(o).encode(),headers={'content-type':'application/json'})
    try:return json.loads(U.urlopen(r,timeout=40).read())
    except U.HTTPError as e:
        if e.code==410:return {'do':'end'}
        raise
KEYS={'up':'ArrowUp','down':'ArrowDown','left':'ArrowLeft','right':'ArrowRight','ok':'Enter','enter':'Enter','delete':'Backspace'}
class Pretend:
    def __init__(s,x):s.x=x;s.said=[];s.closed=0;x.on('console',lambda m:s.said.append(f'{m.type}: {m.text}'));x.on('pageerror',lambda e:s.said.append('error: '+str(e)))
    def open(s,o):t=time.time();s.x.goto('about:blank');s.x.goto(o['url'],timeout=o['t']*1000);return{'url':s.x.url,'ms':int((time.time()-t)*1000)}
    def js(s,o):
        r=json.loads(s.x.evaluate("([f,a])=>{try{const v=(0,eval)('('+f+')').apply(null,a);return JSON.stringify({v:v===undefined?null:v})}catch(e){return JSON.stringify({e:String(e&&e.message||e)})}}",[o['f'],o.get('a',[])]))
        if 'e' in r:raise Exception('in the page: '+r['e'])
        return r['v']
    def key(s,o):
        k=o['k']
        if k=='back':
            # As dispatchKeyEvent() in MainActivity.java
            if s.x.evaluate("window.grifflixTV?grifflixTV.back():'page'")!='done':
                if re.search('#[A-Za-z]{5}$',s.x.url):s.x.evaluate("history.replaceState(null,'',location.pathname);location.reload()");s.x.wait_for_load_state()
                else:s.closed+=1
        elif k in('play','forward','rewind'):s.x.evaluate("k=>window.grifflixTV&&grifflixTV.key(k)",{'play':'play','forward':'ff','rewind':'rew'}[k])
        elif o.get('hold'):
            s.x.keyboard.down(KEYS.get(k,k));e=time.time()+o['hold']/1000;time.sleep(.4)
            while time.time()<e:s.x.keyboard.down(KEYS.get(k,k));time.sleep(.05)
            s.x.keyboard.up(KEYS.get(k,k))
        else:s.x.keyboard.press(KEYS.get(k,k))
        return 'as the remote'
    def shot(s,o):return{'how':'copied','width':960,'height':540,'jpeg':base64.b64encode(s.x.screenshot(type='jpeg',quality=o.get('q',80))).decode()}
    def frames(s,o):return s.x.evaluate("async n=>{let k=0,g=0,l=performance.now(),b=l,slow=0;while(performance.now()-b<n*1000){const t=await new Promise(requestAnimationFrame);k++;g=Math.max(g,t-l);if(t-l>17.5)slow++;l=t}return{how:'free to be drawn',secs:n,frames:k,gap:Math.round(g),slow,free:0}}",o['s'])
    def log(s,o):l=s.said[-400:];s.said=[];return{'said':l,'closed':s.closed}
p=subprocess.Popen(['node',H+'/devices/stick.mjs','here',OUT,*sys.argv[2:]])
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);c=b.new_context(viewport={'width':960,'height':540},user_agent='Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/2');c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort())
    c.add_init_script("window.QUIZTV={nvOpen(u,a,p,n){setTimeout(()=>window.__nv&&__nv({e:'picture',n}),300);setTimeout(()=>window.__nv&&__nv({e:'ended',n}),3500)},nvPlay(){},nvPause(){},nvSeek(){},nvStop(){},nvVolume(){},nvRate(){},playing(){},keyboard(){},build(){return 4}}")
    s=Pretend(c.new_page());h=None
    for _ in range(60):
        try:h=post('hello',{'app':'test','build':0,'maker':'A','model':'stand-in','os':'9','api':28,'display':'','webview':'here','width':960,'height':540,'density':1,'memory':1000,'free':500});break
        except Exception:time.sleep(.5)
    went=None
    while h and p.poll() is None:
        try:o=post('next',{'id':h['id'],**({'went':went} if went else {})})
        except (U.URLError,ConnectionError,TimeoutError):break
        went=None
        if o.get('do')=='end':break
        if not o.get('do'):continue
        try:went={'n':o['n'],'v':getattr(s,o['do'])(o)}
        except Exception as e:went={'n':o['n'],'error':str(e)[:300]}
    b.close()
sys.exit(p.wait(timeout=60))
