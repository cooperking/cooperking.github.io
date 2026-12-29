# What browser tests use: newquiz(), page(), join(), call(), font(), SAMPLE and CAMS. It is loaded by the kit.py of a copy's folder, which has the addresses of that copy's pages (B) and service (API) and nothing else:
#   B='http://localhost:8490/quizzes/';API='http://localhost:8491'
#   import os;at=os.path.join(os.path.dirname(os.path.abspath(__file__)),'maker/tests/kit-all.py');exec(compile(open(at,encoding='utf-8').read(),at,'exec'))
# Loading it waits for a place on the machine (place.py). from kit import *
import base64,json,os,re,sys,urllib.request as U
from playwright.sync_api import sync_playwright
if 'API' not in globals():sys.exit('No kit.py with the addresses of a copy of the pages and the service was found. QUIZ_KIT says which folder has it')
def call(m,p,b=None,k=None):
    r=U.Request(API+p,data=json.dumps(b).encode() if b is not None else None,method=m,headers={'authorization':'Bearer '+k} if k else {})
    try:x=U.urlopen(r);return x.status,json.loads(x.read())
    except U.HTTPError as e:return e.code,json.loads(e.read())
R=lambda id,name,c,q,**k:{'id':id,'name':name,'c':c,'art':c,'show':'theme','ask':'','late':False,'eg':[],'q':[{'t':a[0],'a':a[1],'n':'','p':1,**({'o':a[2]} if len(a)>2 else {})} for a in q],'bonus':None,**k}
SAMPLE={'v':1,'title':'New Year Quiz 2027','theme':'christmas','me':'Alex','answers':'phones','cams':True,'after':2,
 'intro':{'on':True,'quiet':[],'names':['The Hills,','and friends'],'late':'','top':'New Year','word':'QUIZ','year':'2027','n':'3','what':'pies','end':'Good luck!'},
 'interval':{'on':True,'after':0,'title':'Mince pies','mins':5,'pic':'tea','lines':['Come on!','{Time} means {time}!']},'prank':{'on':False},'win':{'on':True},
 'rounds':[R('rnd00001','Late puzzles',0,[('Capital of Italy','Rome'),('Capital of Ireland','Dublin')],late=True),
  R('rnd00002','Food and drink',1,[('Where is Paphos harbour?','Cyprus'),('What is the dish of pasta sheets, mince and cheese?','Lasagne'),('Main ingredient of hummus?','Chickpeas')],bonus={'t':'Name the film','a':'Casablanca','n':'1942'}),
  R('rnd00003','One by one',5,[('Capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']),('Largest planet?','Jupiter')],show='each'),
  R('rnd00004','Rivers of Wales',7,[('Longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')])]}
def newquiz(**over):
    "Makes a quiz from SAMPLE with any top-level settings changed. Returns the players' code and the main quizmaster's key"
    pw=json.load(open('/home/claude/maker-secrets.json'))['password'];s,o=call('POST','/api/new',{'password':pw,'quiz':{**SAMPLE,**over}});return o['code'],o['key']
CAMS=['--renderer-process-limit=2','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream=fps=4','--autoplay-policy=no-user-gesture-required','--renderer-process-limit=2','--disable-gpu','--disable-site-isolation-trials','--disable-features=WebRtcHideLocalIpsWithMdns']
def page(b,url,w=1280,h=800,tv=False,signed=True):
    "Opens a page of the quiz app in a context of its own. tv: as the Fire TV app. signed: as someone signed in"
    c=b.new_context(viewport={'width':w,'height':h},**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1'} if tv else {'has_touch':w<900}))
    c.add_init_script("try{%s}catch{}"%("localStorage.setItem('quiz-who','x')" if signed else ''))
    if tv:c.add_init_script("window.QUIZTV={n:[],nvOpen(u,a,p,n){this.n.push(u);setTimeout(()=>window.__nv({e:'picture',n}),300);setTimeout(()=>window.__nv({e:'ended',n}),3500)},nvStop(){},nvVolume(){},playing(){},keyboard(){}}")
    c.route('**/quiz-live.cooper*/**',lambda r:r.abort());c.route(re.compile('fonts.g(oogleapis|static)'),font);c.set_default_timeout(120000)
    x=c.new_page();x.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:400]));x.goto(url if url.startswith('http') else B+url);x.wait_for_timeout(700);return x
def myquiz(x,title=''):
    "On the home page: opens My quizzes and puts the buttons of a quiz out, by its name, or those of the first one. The one that is on, soon or left in the middle stands above them with its buttons out already. Gives its place on the page"
    x.wait_for_function("()=>{const l=[...document.querySelectorAll('#onnow .st,#ylist .fold span')];return l.length&&l.every(e=>e.textContent!=='…')}")
    a=x.locator('#onnow article',has_text=title)
    if a.count():return a.first
    if x.locator('#yb').count() and x.get_attribute('#yb','aria-expanded')!='true':x.click('#yb')
    a=x.locator('#ylist article',has_text=title)
    if not a.count() and x.locator('#yall').count():x.click('#yall')
    q=a.first.locator('[data-q]')
    if q.get_attribute('aria-expanded')!='true':q.click()
    return a.first
# Whether whoever has pressed Join is in: the form has gone and the service has given this page a team, or will. Or somebody has to say yes first
IN="""()=>{const v=i=>{const e=document.getElementById(i);return!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'},c=(location.hash.match(/[a-z0-9]{5}(?![a-z0-9])/i)||[''])[0].toUpperCase(),t=[localStorage,sessionStorage].map(s=>{try{return JSON.parse(s.getItem('quiz-team-'+c))}catch{}}).find(t=>t);
return v('door')||/has been asked/.test(document.getElementById('wants')?.textContent)||!v('join')&&!v('sure')&&!!t&&!!(t.id||t.wait||t.watch)}"""
def join(x,team,cam=False):
    "Names the team and joins, with the camera or without. On a device that is known it only joins. A test stops here, with what the page shows, when nobody gets in"
    # The page asks the service whether there is such a quiz, and says that it is opening, before there is anything to press. When the service is late the page offers to join before it asks for a name
    see="l=>l.some(i=>{const e=document.getElementById(i);return e?.getClientRects().length&&getComputedStyle(e).visibility==='visible'})"
    x.wait_for_function(see,arg=['tvway','in','in2','tkeys'])
    try:x.wait_for_function(see,arg=['tvway','team','jb','tkeys'],timeout=20000)
    except Exception:pass
    x.wait_for_timeout(300)
    if x.locator('#tvway').is_visible():x.click('#tvway [data-w=here]');x.wait_for_timeout(200)
    if x.locator('#team').is_visible():(x.focus('#tname'),x.keyboard.type(team)) if x.evaluate("document.body.classList.contains('tv')") else x.fill('#tname',team);x.wait_for_timeout(100)
    # A television is asked how it will be used first, and joining a team that is there already is asked about
    x.click('#in2:visible' if not cam and x.locator('#in2').is_visible() else '#tkeys [data-k=done]' if x.locator('#tkeys').is_visible() else '#in',force=True);x.wait_for_timeout(300)
    if x.locator('#sure').is_visible():x.wait_for_timeout(500);x.locator('#sure .solid').click()
    x.wait_for_timeout(500)
    try:x.wait_for_function(IN,timeout=20000)
    except Exception:raise AssertionError(f"{team} isn’t in. The page shows: {' '.join(x.inner_text('body').split())[-400:]}") from None
    if x.locator('#call').is_visible():x.click('[data-c=on]:visible' if cam else '[data-c=second]:visible');x.wait_for_timeout(300)
FD='/home/claude/w/d/fonts/'
def font(r):
    m=re.search(r'family=([^&]*)',r.request.url);o=''
    for f in re.findall(r'family=([^&]*)',r.request.url):
        n=f.split(':')[0].replace('+',' ');d=n.lower().replace(' ','-')
        for w in (400,500,700,800,900):
            p=f'{FD}{d}/files/{d}-latin-{w}-normal.woff2'
            if os.path.exists(p):o+="@font-face{font-family:'%s';font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,base64.b64encode(open(p,'rb').read()).decode())
    r.fulfill(status=200,content_type='text/css',body=o)
# A script that loads this has a place on this machine before it goes on, by the rule that the hub has: place.py. Where there is no hub, on GitHub's computers, there is nobody to share with
def _place():
    import subprocess,types
    if not os.path.isdir('/home/claude/w4/hub.git'):return None
    m=sys.modules.get('place')
    if not m:
        r=subprocess.run(['git','--git-dir=/home/claude/w4/hub.git','show','main:tests/place.py'],capture_output=True,text=True)
        if r.returncode:sys.exit('kit.py: the hub has no tests/place.py. '+r.stderr[-200:])
        m=sys.modules['place']=types.ModuleType('place');m.__file__=os.path.join(os.path.dirname(os.path.abspath(__file__)),'maker/tests/place.py');exec(compile(r.stdout,m.__file__,'exec'),m.__dict__)
    return m.for_kit()
_PLACE=_place()
