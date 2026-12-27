# Test helpers for this copy. from kit import *
import json,re,urllib.request as U
from playwright.sync_api import sync_playwright
B='http://localhost:8540/quizzes/';API='http://localhost:8541'
def call(m,p,b=None,k=None):
    r=U.Request(API+p,data=json.dumps(b).encode() if b is not None else None,method=m,headers={'authorization':'Bearer '+k} if k else {})
    try:x=U.urlopen(r);return x.status,json.loads(x.read())
    except U.HTTPError as e:return e.code,json.loads(e.read())
R=lambda id,name,c,q,**k:{'id':id,'name':name,'c':c,'art':c,'show':'theme','ask':'','late':False,'eg':[],'q':[{'t':a[0],'a':a[1],'n':'','p':1,**({'o':a[2]} if len(a)>2 else {})} for a in q],'bonus':None,**k}
SAMPLE={'v':1,'title':'New Year Quiz 2027','theme':'christmas','me':'Alex','answers':'phones','cams':True,'after':2,
 'intro':{'on':True,'quiet':[],'names':['Griffiths,','and friends'],'late':'','top':'New Year','word':'QUIZ','year':'2027','n':'3','what':'pies','end':'Good luck!'},
 'interval':{'on':True,'after':0,'title':'Mince pies','mins':5,'pic':'tea','lines':['Come on!','{Time} means {time}!']},'prank':{'on':False},'win':{'on':True},
 'rounds':[R('rnd00001','Late puzzles',0,[('Another way more','Rome'),('Multiplying by two','Dublin')],late=True),
  R('rnd00002','Food and drink',1,[('Where is halloumi from?','Cyprus'),('What is the dish of curried rice, haddock and eggs?','Kedgeree'),('Main ingredient of hummus?','Chickpeas')],bonus={'t':'Name the film','a':'Unforgiven','n':'1992'}),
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
def join(x,team,cam=False):
    "Names the team and joins, with the camera or without. On a device that is known it only joins"
    x.wait_for_timeout(300)
    if x.locator('#tvway').is_visible():x.click('#tvway [data-w=here]');x.wait_for_timeout(200)
    if x.locator('#team').is_visible():(x.focus('#tname'),x.keyboard.type(team)) if x.evaluate("document.body.classList.contains('tv')") else x.fill('#tname',team);x.wait_for_timeout(100)
    # A television is asked how it will be used first, and joining a team that is there already is asked about
    x.click('#in2:visible' if not cam and x.locator('#in2').is_visible() else '#tkeys [data-k=done]' if x.locator('#tkeys').is_visible() else '#in',force=True);x.wait_for_timeout(300)
    if x.locator('#sure').is_visible():x.wait_for_timeout(500);x.locator('#sure .solid').click()
    x.wait_for_timeout(500)
    if x.locator('#call').is_visible():x.click('[data-c=on]:visible' if cam else '[data-c=second]:visible');x.wait_for_timeout(300)
import os,base64
FD='/home/claude/w/d/fonts/'
def font(r):
    m=re.search(r'family=([^&]*)',r.request.url);o=''
    for f in re.findall(r'family=([^&]*)',r.request.url):
        n=f.split(':')[0].replace('+',' ');d=n.lower().replace(' ','-')
        for w in (400,500,700,800,900):
            p=f'{FD}{d}/files/{d}-latin-{w}-normal.woff2'
            if n=='Gabarito':p=f'/tmp/f/package/files/gabarito-latin-{w}-normal.woff2'
            if os.path.exists(p):o+="@font-face{font-family:'%s';font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,base64.b64encode(open(p,'rb').read()).decode())
    r.fulfill(status=200,content_type='text/css',body=o)
