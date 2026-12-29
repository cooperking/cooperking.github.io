# A link opened in a window with no way to a camera, as some apps have, or where the camera is refused: joining and answering come first, and one line says how to see each other. Not in a quiz without cameras, not where cameras are turned off, and never on a television or for somebody who has a camera
# python3 maker/tests/nocam.py. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
LINE='There’s no camera in this window. Open the link in Safari or Chrome to see each other.'
AWAY={'no mediaDevices':"Object.defineProperty(Navigator.prototype,'mediaDevices',{get:()=>undefined})",'no RTCPeerConnection':"delete window.RTCPeerConnection;window.RTCPeerConnection=undefined",
 'refused':"(()=>{const no=()=>{const m=navigator.mediaDevices;if(m)for(const o of[m,Object.getPrototypeOf(m)])try{Object.defineProperty(o,'getUserMedia',{configurable:true,writable:true,value:()=>Promise.reject(new DOMException('no','NotAllowedError'))})}catch{}};no();addEventListener('load',no)})()",'a camera':''}
# The line under Join: what it says, whether it is whole on the screen with nothing over it, and whether it is smaller than the button. And whether Join is in sight
SEE="""()=>{const v=e=>e&&e.offsetWidth&&getComputedStyle(e).visibility!=='hidden',whole=e=>{const r=e.getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&(m===e||e.contains(m))},n=document.getElementById('jn'),i=document.getElementById('in'),s=e=>parseFloat(getComputedStyle(e).fontSize);
return{say:v(n)?n.innerText.trim():'',whole:!!v(n)&&whole(n),under:!!v(n)&&n.getBoundingClientRect().top>=i.getBoundingClientRect().bottom,small:s(n)<s(i),join:!!v(i)&&whole(i),in2:!!v(document.getElementById('in2'))}}"""
def quiz(cams=True):return newquiz(title='Who sees whom',me='Gwen',cams=cams,sides='people',plays=True,wrote='count',how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy')],show='each')])
def phone(b,w,h,away,off=False):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script(AWAY[away])
    # Cameras turned off by the owner: what the service says then
    if off:c.route_web_socket(re.compile('.*'),lambda w_:calls(w_))
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def calls(w_):
    s=w_.connect_to_server()
    def down(m):
        try:
            d=json.loads(m)
            if 'call' in d:m=json.dumps({**d,'call':False})
        except Exception:pass
        w_.send(m)
    s.on_message(down)
def ready(x):x.wait_for_function("()=>{const e=document.querySelector('#tname');return!!e&&!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'}");x.wait_for_timeout(900)
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        code,key=quiz();n=0
        for away in('no mediaDevices','no RTCPeerConnection'):
            for w,h in((390,560),(375,553),(390,664)):
                x=phone(b,w,h,away);x.goto(B+'#'+code);ready(x);s=x.evaluate(SEE);at=f'{away}, {w} by {h}'
                if SHOTS:x.screenshot(path=f"{SHOTS}/nocam-{away.split()[1]}-{w}-{h}.png")
                ok(s['say']==LINE and s['whole'] and s['under'] and s['small'] and s['join'],f'{at}: under Join, whole and in small, it says how to see each other',s)
                if h!=664:n+=1;x.fill('#tname',f'Sam{n}');x.tap('#in');x.wait_for_function("n=>document.body.innerText.includes(`You’re in, ${n}`)",arg=f'Sam{n}');ok(not x.locator('#call').is_visible(),f'{at}: a name and one press are enough to be in, and nothing asks for a camera')
                x.context.close()
        m=phone(b,390,664,'a camera');m.context.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");m.goto(B+f'run.html#{code}-{key}');x=phone(b,390,560,'no mediaDevices');x.goto(B+'#'+code);ready(x);x.fill('#tname','Mia');x.tap('#in');engine.i_play(m);m.wait_for_timeout(500);m.tap('#next');m.wait_for_selector('#tname',state='visible');m.fill('#tname','Gwen');m.wait_for_timeout(200);m.locator('#in2:visible,#in:visible').last.tap()
        x.wait_for_selector('#sheet textarea:visible,#sheet input:visible,.yin input:visible',timeout=40000);i=x.locator('#sheet textarea:visible,#sheet input:visible').first;i.fill('Towy');i.press('Enter');x.wait_for_timeout(1500);ok('Towy' in x.evaluate("c=>localStorage.getItem('quiz-answers-'+c)||''",code),'without a camera a question is answered',x.inner_text('body')[:300]);x.context.close();m.context.close()
        x=phone(b,390,560,'refused');x.goto(B+'#'+quiz()[0]);ready(x);x.fill('#tname','Sam');x.tap('#in')
        try:x.wait_for_function("()=>/blocking the camera/.test(document.querySelector('#cwhy').innerText)")
        except Exception:ok(False,'a camera that is refused: it says so',x.inner_text('body')[:500],x.evaluate("()=>[String(navigator.mediaDevices?.getUserMedia).slice(0,80),!!window.RTCPeerConnection]"));raise
        if SHOTS:x.screenshot(path=f'{SHOTS}/nocam-refused.png')
        t=x.inner_text('#cwhy');ok('If you can’t see a web address, open the link in Safari or Chrome.' in t,'a camera that is refused: it says what to do where there is no web address to press beside',t);s=x.evaluate("()=>['[data-c=listen]','[data-c=on]'].map(q=>{const r=document.querySelector('#call '+q).getBoundingClientRect();return r.height>40&&r.top>=0&&r.bottom<=innerHeight})");ok(all(s) and not x.locator('#mirror').is_visible() and not x.locator('#cname').is_visible(),'the ways on are in sight, without an empty picture, and the name isn’t asked for again',s,x.inner_text('#call'));x.tap('[data-c=listen]');x.wait_for_function("()=>/You’re in, Sam/.test(document.body.innerText)");ok(True,'and Just watch and listen goes on');x.context.close()
        for what,a in(('a quiz without cameras',dict(away='no mediaDevices',c=False)),('cameras turned off by the owner',dict(away='no mediaDevices',off=True)),('somebody with a camera',dict(away='a camera'))):
            x=phone(b,390,664,a['away'],a.get('off',False));x.goto(B+'#'+quiz(a.get('c',True))[0]);ready(x);s=x.evaluate(SEE);ok(s['say'] and s['say']!=LINE,f'{what}: nothing about a window without a camera',s);x.context.close()
        x=page(b,'guide.html',960,540,tv=True);x.context.add_init_script(AWAY['no mediaDevices']);x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_timeout(3500);ok('no camera' not in x.inner_text('body'),'a television: nothing about it',x.inner_text('body')[:200]);x.click('#tvway [data-w=here]');x.wait_for_timeout(500);ok('no camera' not in x.inner_text('body'),'a television that answers: nothing about it',x.inner_text('body')[:200]);x.context.close()
    except Exception as e:ok(False,'stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
