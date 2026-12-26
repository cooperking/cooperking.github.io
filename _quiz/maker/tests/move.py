# Moving to griffquiz.com. python3 maker/tests/move.py [part of a proof's name]: both addresses under their real names (addresses.py), in a real browser
import os,re,sys,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from addresses import *
from playwright.sync_api import sync_playwright
MAKER=os.path.join(here,'..');only=sys.argv[1] if len(sys.argv)>1 else '';bad=[];count=0;SHOTS=os.environ.get('SHOTS')
def ok(v,t,more=''):
    global count;count+=1;print('ok ' if v else 'NO ',t,'' if v else str(more)[:900],flush=True)
    if not v:bad.append(t)
    return v
CAM=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream=fps=4','--autoplay-policy=no-user-gesture-required']
PASS=json.load(open('/home/claude/maker-secrets.json'))['password'] if os.path.exists('/home/claude/maker-secrets.json') else os.environ.get('QUIZ_PASSWORD','')
class Seen:
    "A browser of somebody's own, and all that its pages ask for and complain of"
    def __init__(s,b,w=1280,h=800,ua=None,**k):
        s.c=b.new_context(viewport={'width':w,'height':h},ignore_https_errors=True,**({'user_agent':ua} if ua else {}),**k);s.asked=[];s.wrong=[];s.lost=[]
        s.c.on('request',lambda r:s.asked.append(r.url));s.c.on('response',lambda r:r.status>=400 and s.lost.append(f'{r.status} {r.url}'))
        s.c.on('console',lambda m:m.type=='error' and re.search('Content Security|Permissions|violates',m.text) and s.wrong.append(m.text[:300]));s.c.on('weberror',lambda e:s.wrong.append(str(e.error)[:300]))
    def go(s,u,wait=900,p=None):
        p=p or s.c.new_page();p.set_default_timeout(30000);p.goto(u,wait_until='load');p.wait_for_timeout(wait);return p
    def shot(s,p,n):
        if SHOTS:p.screenshot(path=f'{SHOTS}/{n}.png')
OWN=re.compile(r'https://(www\.)?griffquiz\.com')
def quiz(a,**k):
    r=lambda i,n,q,**x:{'id':f'rnd0000{i}','name':n,'c':i,'art':i,'show':'each','ask':'','late':False,'eg':[],'q':[{'t':t,'a':w,'n':'','p':1,**({'o':o} if o else {})} for t,w,o in q],'bonus':None,**x}
    z={'v':1,'title':'The move','theme':'party','me':'Alex','answers':'phones','cams':False,'after':1,'intro':{'on':False},'interval':{'on':False},'prank':{'on':False},'win':{'on':True},'chat':True,'rounds':[r(1,'One',[('Capital of Peru?','Lima',['Quito','Lima','Bogotá']),('Largest planet?','Jupiter',None),('Two and two?','Four',['Three','Four'])])],**k}
    s,o=a.call('POST','/api/new',{'password':PASS,'quiz':z},new=True);assert s==200,o;return o['code'],o['key']
PROOFS=[]
def proof(name):return lambda f:PROOFS.append((name,f)) or f

@proof('every page')
def pages(a,b):
    s=Seen(b);files=sorted(n for n in os.listdir(a.src+'/move/pages') if n.endswith('.html') and n!='404.html');p=None
    for n in files:
        s.asked.clear();s.lost.clear();s.wrong.clear();p=s.go(NEW+n,1500,p);own=[u for u in s.asked if OWN.match(u)]
        ok(not s.wrong,f'{n}: nothing is refused by the headers, and no page has an error',s.wrong);ok(not [x for x in s.lost if OWN.search(x) and '/api/' not in x and '/link/' not in x],f'{n}: every file it asks for is there',s.lost)
        ok(all('/v/' in u for u in own if '?v=' in u),f'{n}: files with a version come from its folder',[u for u in own if '?v=' in u and '/v/' not in u])
        ok(not [u for u in s.asked if 'cooperking.github' in u],f'{n}: nothing comes from the old address',[u for u in s.asked if 'cooperking.github' in u])
        t=p.evaluate("()=>document.title+' '+document.body.innerText");ok('cooperking' not in t and '@' not in p.title(),f'{n}: the old address isn’t in its words',re.findall('.{40}cooperking.{40}',t))
    ok(s.go(NEW,p=p).title()=='Griffquiz' and p.url==NEW and p.locator('#name').inner_text()=='Griffquiz','the front page is Griffquiz, at the bare name',(p.title(),p.url));s.shot(p,'new-front')
    s2=Seen(b,390,844);q=s2.go(NEW);s2.shot(q,'new-front-phone');q=s2.go(NEW+'guide.html',p=q);s2.shot(q,'new-guide-phone')
    # What runs the Worker is what the front page asks the service, and no more
    runs=[u for u in s2.asked if re.match(r'https://griffquiz\.com/(api|live|link|m|kept|up)/|.*\.mp[34]$',u)];ok(len(runs)<=1,'a visit to the front page and the guide runs the Worker once at most, to ask whether games are on',runs)
    q=s2.go('https://www.griffquiz.com/solo.html?a=1#day=2026-12-25',p=q);ok(q.url.startswith(NEW+'solo.html?a=1#'),'www goes to the bare name, with what comes after it',q.url)
    s2.c.close();s.c.close()

@proof('headers')
def headers(a,b):
    g=a.get
    for n in('','home.html','run.html','guide.html','owner.html'):
        _,h,_=g(NEW+n);ok('no-store' in h['cache-control'] or 'max-age=0' in h['cache-control'],f'/{n} is never used without asking',h['cache-control']);ok('max-age' in h.get('strict-transport-security','') and h.get('x-content-type-options')=='nosniff' and "frame-ancestors 'self'" in h.get('content-security-policy','') and 'camera=(self)' in h.get('permissions-policy',''),f'/{n} has the headers that keep it safe',h)
        if a.step=='both':ok('noindex' in h.get('x-robots-tag',''),f'/{n} isn’t for search engines yet',h.get('x-robots-tag'))
    v=os.listdir(a.src+'/move/pages/v')[0];_,h,_=g(f'{NEW}v/{v}/play.js?v={v}');ok(h['cache-control']=='public, max-age=31536000, immutable','a file with its version is kept for a year',h['cache-control'])
    s,h,_=g(NEW+'v/0123456789/play.js?v=0123456789');ok(s==200 and h['cache-control']=='no-store','one of a version that has gone is today’s, and isn’t kept',(s,h['cache-control']));s,h,_=g(NEW+'v/0123456789/gone.js');ok(s==404 and h['cache-control']=='no-store','one that is nowhere isn’t kept either',h)
    C=NEW+'soundcheck.mp4';s,h,x=g(C,Range='bytes=0-1');ok(s==206 and len(x)==2 and h['content-range'].startswith('bytes 0-1/'),'a clip comes in parts, as an iPhone asks',(s,h));s,h,x=g(C);n=len(x);s2,h2,x2=g(C,Range=f'bytes={n-10}-');ok(s==200 and s2==206 and x2==x[-10:],'and its end is its end');ok(g(C,Range=f'bytes={n+5}-')[0]==416,'and past the end there is nothing')
    for u,to in(('quizzes/run.html?rehearse=1','/run.html?rehearse=1'),('quizzes/','/'),('tv','/tv/')):s,h,_=g(NEW+u);ok(s==301 and h['location'].replace('https://griffquiz.com','')==to,f'/{u} goes to {to}',(s,h.get('location')))
    s,h,x=g(NEW+'nothing-here');ok(s==404 and b'Go to Griffquiz' in x,'an address that is nowhere says so');_,_,t=g(NEW);_,h,x=g(NEW+'share.jpg');ok(f'content="{NEW}share.jpg"'.encode() in t and h['content-type']=='image/jpeg' and len(x)<300000,'a link that is pasted has a picture of under 300 KB, with its whole address')
    m=json.loads(g(NEW+'manifest.webmanifest')[2]);ok(m['name']=='Griffquiz' and all(g(NEW+i['src'][1:])[0]==200 for i in m['icons']),'a home screen has its icon and name',m);ok(b'Disallow: /api/' in g(NEW+'robots.txt')[2],'robots.txt is there')
    ok(g(SERVICE+'/')[2]==b'Quiz maker' and g(SERVICE+'/home.html')[0]==404,'the service’s own name has no pages')

@proof('an evening')
def evening(a,b):
    m=Seen(b);p=m.go(NEW+'#signin');p.fill('input[type=email]:visible','alex@example.com');p.press('input[type=email]:visible','Enter')
    for _ in range(60):
        if a.mail:break
        p.wait_for_timeout(200)
    x=a.mail[-1] if a.mail else {};ok(x.get('name')=='Griffquiz' and 'the Griffquiz page' in x.get('text',''),'the email with the code is from Griffquiz, and says so',{k:v for k,v in x.items() if k!='key'})
    code=re.search(r'\d{6}',x.get('subject',''));p.wait_for_timeout(500);p.locator('input:visible').last.fill(code[0] if code else '');p.keyboard.press('Enter');p.wait_for_timeout(2500);ok(p.evaluate("()=>!!localStorage.getItem('quiz-who')"),'the code signs in there')
    s,o=a.call('POST','/api/invite',{'page':NEW+'home.html','name':'Alex'},p.evaluate("()=>localStorage.getItem('quiz-who')"),new=True);print('   invitation:',s,{k:str(v)[:40] for k,v in o.items()})
    c,k=quiz(a);run=m.go(f'{NEW}run.html#{c}-{k}',1500,p);one,two,old=Seen(b,390,844),Seen(b,390,844),Seen(b,390,844);P=[]
    for s,at,n in((one,NEW,'Ann'),(two,NEW,'Bob'),(old,OLD,'Cat')):
        q=s.go(f'{at}#{c}');q.fill('#tname',n);q.click('#in:visible');q.wait_for_timeout(900);P.append(q)
        for w in('[data-c=second]:visible','[data-c=no]:visible'):
            if q.locator(w).count():q.locator(w).first.click();q.wait_for_timeout(300)
    run.wait_for_timeout(800);t=run.inner_text('body');ok(all(n in t for n in('Ann','Bob','Cat')),'players at both addresses are in the same quiz',t[:400]);m.shot(run,'run')
    for _ in range(12):
        if P[0].locator('text=Capital of Peru').count():break
        run.locator('#next').click();run.wait_for_timeout(900)
        if run.locator('dialog[open] .solid').count():run.locator('dialog[open] .solid').first.click();run.wait_for_timeout(500)
    ok(all(q.locator('text=Capital of Peru').count() for q in P),'the question is on all three',[q.inner_text('body')[:100] for q in P]);one.shot(P[0],'player')
    for q in P:
        x=q.locator('button:visible',has_text='Lima');x.first.click();q.wait_for_timeout(300)
    run.wait_for_timeout(1500);seen=run.inner_text('body');ok(re.search('3 of 3|all three|everyone|Everyone',seen,re.I) is not None,'all three answers arrive',seen[:500])
    img=P[0].evaluate("async()=>{const s=await navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(s=>s.getTracks().length,e=>String(e));return s}");ok(img in(2,'NotFoundError: Requested device not found'),'the headers let the camera and the microphone be asked for',img)
    for s in(m,one,two,old):ok(not s.wrong,'nothing was refused by the headers',s.wrong);s.c.close()

@proof('ways in')
def ways(a,b):
    s=Seen(b);p=s.go(NEW+'check.html',11000);t=p.inner_text('body');ok(t.count('Works')==3 and 'You can play' in t,'the check of the connection finds the service, the live link and the second way in',t[:900]);s.shot(p,'check')
    c,k=quiz(a)
    for way in('web','stream','poll'):
        r=p.evaluate("([c,w])=>new Promise(y=>{const l=QuizLink(QUIZ_API,c,w);l.onmessage=e=>{y([l.way,e.data.length>20]);l.close()};l.onclose=e=>y(['closed',e.reason]);setTimeout(()=>y(['nothing']),12000)})",[c,way]);ok(r==[way,True],f'a page reaches the quiz by "{way}" at the new address',r)
    # The live link refused at griffquiz.com: the next try goes to the service's own name
    s2=Seen(b);q=s2.c.new_page();socks=[];q.on('websocket',lambda w:socks.append(w.url));q.add_init_script("const W=WebSocket;window.WebSocket=function(u,...x){if(/griffquiz/.test(u))u='wss://griffquiz.com/nothing-here';return new W(u,...x)};Object.assign(window.WebSocket,{prototype:W.prototype})")
    s2.go(NEW+'check.html',500,q);r=q.evaluate("c=>new Promise(y=>{const n=()=>{const l=QuizLink(QUIZ_API,c,'web');l.onmessage=()=>{y(l.way);l.close()};l.onclose=()=>setTimeout(n,200)};n();setTimeout(()=>y('nothing'),15000)})",c);ok(r=='web' and any('quiz-maker.cooperking.workers.dev/?live=' in u for u in socks),'when the live link is refused there, the service’s own name is tried',(r,socks[-4:]));s.c.close();s2.c.close()

@proof('without a connection')
def offline(a,b):
    s=Seen(b,390,844);p=s.go(NEW+'solo.html#play=today',3000);p.wait_for_timeout(2500);s.c.set_offline(True);p.goto(NEW+'solo.html#play=today',wait_until='load');p.wait_for_timeout(1500);t=p.inner_text('body');ok(re.search(r'1 of 10|Question 1',t) is not None or p.locator('button:visible').count()>2,'today’s quiz opens without a connection',t[:300]);s.shot(p,'offline');s.c.close()

if __name__=='__main__':
    at=time.time()
    with Addresses(MAKER,os.environ.get('QUIZ_STEP','both'),QUIZ_PUBLISHED='1') as a,sync_playwright() as pw:
        for name,f in PROOFS:
            if only not in name:continue
            print('==',name,flush=True);b=a.launch(pw,CAM)
            try:f(a,b)
            except Exception as e:ok(False,name,'it stopped: '+str(e)[:700]+' at line '+str(e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno))
            b.close()
    print(f'{count-len(bad)} of {count} proved in {time.time()-at:.0f} seconds',flush=True);sys.exit(1 if bad else 0)
