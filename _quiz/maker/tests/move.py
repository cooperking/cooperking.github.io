# Moving to griffquiz.com. python3 maker/tests/move.py [part of a proof's name]: both addresses under their real names (addresses.py), in a real browser
import json,os,re,sys,time,urllib.parse;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from addresses import *;from houses import square;import engine
from playwright.sync_api import sync_playwright
sys.path.insert(0,KIT)
import kit   # waits for this test's turn on the machine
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
        old=[u for u in s.asked if 'cooperking.github' in u];ok(all(u.split('#')[0]==OLD+'carry.html' for u in old) if n==files[0] else not old,f'{n}: nothing comes from the old address'+(' but what this device has there, once' if n==files[0] else ''),old)
        t=p.evaluate("()=>document.title+' '+document.body.innerText");ok('cooperking' not in t and '@' not in p.title(),f'{n}: the old address isn’t in its words',re.findall('.{40}cooperking.{40}',t))
    ok(s.go(NEW,p=p).title()=='Griffquiz' and p.url==NEW and p.locator('#name').text_content()=='Griffquiz','the front page is Griffquiz, at the bare name',(p.title(),p.url));s.shot(p,'new-front')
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
        ok('no-transform' in h['cache-control'],f'/{n} asks to be left as it was built',h['cache-control'])
        if a.step=='both':ok('noindex' in h.get('x-robots-tag',''),f'/{n} isn’t for search engines yet',h.get('x-robots-tag'))
    if a.step=='moved':
        for n in sorted(x for x in os.listdir(a.src+'/move/pages') if x.endswith('.html') and x!='404.html'):
            _,h,x=g(NEW+n);shown=n in('index.html','home.html','guide.html','television.html','quick-players.html','quick-quizmasters.html','technical.html');ok(('noindex' in h.get('x-robots-tag','') or b'content="noindex' in x)!=shown,f'{n}: '+('search engines may show it' if shown else 'search engines may not'),h.get('x-robots-tag'))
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
    x=a.mail[-1] if a.mail else {};ok(x.get('name')=='Griffquiz' and 'Your code to sign in is' in x.get('text',''),'the email with the code is from Griffquiz, and says so',{k:v for k,v in x.items() if k!='key'})
    code=re.search(r'\d{6}',x.get('subject',''));p.wait_for_timeout(500);p.locator('input:visible').last.fill(code[0] if code else '');p.keyboard.press('Enter');p.wait_for_timeout(2500);ok(p.evaluate("()=>!!localStorage.getItem('quiz-who')"),'the code signs in there')
    who=p.evaluate("()=>localStorage.getItem('quiz-who')");a.call('POST','/api/new',{'password':PASS},who,new=True);n=len(a.mail);s=p.evaluate("([k,u])=>fetch('/api/invite',{method:'POST',headers:{authorization:'Bearer '+k},body:JSON.stringify({page:u,name:'Alex',email:'sam@example.com'})}).then(r=>r.status)",[who,NEW+'home.html']);x=a.mail[-1] if len(a.mail)>n else {};l=re.search(r'https://\S+',x.get('text',''));ok(s==200 and x.get('name')=='Griffquiz' and l and l[0].startswith(NEW+'home.html#in='),'an invitation is from Griffquiz, with a link to it',(s,x.get('name'),x.get('text','')[:200]))
    g=Seen(b,390,844);q=g.go(l[0] if l else NEW,2500);ok(q.evaluate("()=>!!localStorage.getItem('quiz-who')"),'and the link signs in whoever opens it',q.inner_text('body')[:200]);g.c.close();ok(a.call('POST','/api/invite',{'page':'https://griffquiz.com.evil.example/','email':'sam@example.com'},who,new=True)[0]==400,'an invitation can’t point anywhere else')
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
    s=Seen(b);p=s.go(NEW+'check.html',11000);t=p.inner_text('body');ok(all(re.search(r'Works\s+'+w,t) for w in('Reaching the quiz service','The live link','The second way in')) and re.search('You can play|You’re ready to play',t),'the check of the connection finds the service, the live link and the second way in',t[:900]);s.shot(p,'check')
    c,k=quiz(a)
    for way in('web','stream','poll'):
        r=p.evaluate("([c,w])=>new Promise(y=>{const l=QuizLink(QUIZ_API,c,w);l.onmessage=e=>{y([l.way,e.data.length>20]);l.close()};l.onclose=e=>y(['closed',e.reason]);setTimeout(()=>y(['nothing']),12000)})",[c,way]);ok(r==[way,True],f'a page reaches the quiz by "{way}" at the new address',r)
    # The live link refused at griffquiz.com: the next try goes to the service's own name
    s2=Seen(b);q=s2.c.new_page();socks=[];q.on('websocket',lambda w:socks.append(w.url));q.add_init_script("const W=WebSocket;window.WebSocket=function(u,...x){if(/griffquiz/.test(u))u='wss://griffquiz.com/nothing-here';return new W(u,...x)};Object.assign(window.WebSocket,{prototype:W.prototype})")
    s2.go(NEW+'check.html',500,q);r=q.evaluate("c=>new Promise(y=>{const n=()=>{const l=QuizLink(QUIZ_API,c,'web');l.onmessage=()=>{y(l.way);l.close()};l.onclose=()=>setTimeout(n,200)};n();setTimeout(()=>y('nothing'),15000)})",c);ok(r=='web' and any('quiz-maker.cooperking.workers.dev/?live=' in u for u in socks),'when the live link is refused there, the service’s own name is tried',(r,socks[-4:]));s.c.close();s2.c.close()

@proof('one address is given')
def given(a,b):
    c,k=quiz(a,wait=True);telly=Seen(b,960,540,'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1');tv=telly.go(OLD,2500);t=tv.inner_text('body');ok('griffquiz.com' in t and 'cooperking' not in t,'the television app, which opens the old address, says griffquiz.com',t[:300]);u=square(tv);ok(re.fullmatch(re.escape(NEW)+'#tv=[A-Z]{5}',u),'and so does its square',u);telly.shot(tv,'given-tv')
    one=Seen(b,390,844);p=one.go(u,1500);p.fill('.telly-p form input',c);p.click('.telly-p form button');tv.wait_for_selector('#hold.joining .j-qr svg',timeout=20000);tv.wait_for_timeout(500);v=square(tv);ok(re.fullmatch(re.escape(NEW)+r'\?r=\w{6}#'+c,v),'a phone at griffquiz.com sends it a quiz, and the square of that is at griffquiz.com as well',v);ok(tv.url.startswith(OLD) and 'cooperking' not in tv.inner_text('body'),'while the television’s own page stays where its app can open it',tv.url);telly.shot(tv,'given-tv-quiz')
    two=Seen(b,390,844);q=two.go(v,1500);q.fill('#tname','Ann');q.click('#in:visible');q.wait_for_timeout(1500);three=Seen(b,390,844);r=three.go(f'{OLD}#{c}',1500);r.fill('#tname','Bob');r.click('#in:visible');tv.wait_for_function("()=>[...document.querySelectorAll('.j-here li')].map(e=>e.innerText).sort().join()==='Ann,Bob'",timeout=15000);ok(True,'somebody with a link from before, at the old address, is in the same quiz')
    m=Seen(b);put(m,OLD,{'quiz-maker-mine':json.dumps([{'code':c,'key':k,'title':'The move'}])});p=None
    for n in(f'edit.html?at=share#{c}-{k}',f'run.html#{c}-{k}',f'join.html#{c}','','solo.html','guide.html','television.html','quick-players.html','quick-quizmasters.html','technical.html','privacy.html'):
        if p:p.goto('about:blank')
        p=m.go(OLD+n,1500,p);t=p.evaluate("()=>document.body.innerText+' '+[...document.querySelectorAll('textarea,input')].map(e=>e.value).join(' ')");ok('cooperking' not in t,f'{n.split("#")[0] or "the home page"}, at the old address: the old one isn’t in its words',re.findall('.{40}cooperking.{40}',t));ok(p.url.startswith(OLD),'and it stays there',p.url)
    p.goto(f'{OLD}edit.html?at=share#{c}-{k}');p.wait_for_timeout(1500);ok(f'{NEW}#{c}' in p.input_value('#inv') and square(p)==f'{NEW}#{c}','the message to send and its square have griffquiz.com',p.input_value('#inv'))
    for s in(telly,one,two,three,m):ok(not s.wrong,'no page has an error',s.wrong);s.c.close()

@proof('the television app at either address')
def app(a,b):
    # The app from before opens the old address and nothing else. The next one opens griffquiz.com, keeps both, and says 2
    UA='Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/90.0 QUIZTV/';had={'quiz-last':'BADEN','quiz-telly':json.dumps('abc123'),'quiz-solo-leagues':json.dumps([{'id':'famfamfa','j':'secret','v':{'id':'famfamfa','p':[]}}])}
    for v,at in((1,OLD),(2,NEW),(1,NEW)):
        c,k=quiz(a,wait=True,plays=True);s=Seen(b,960,540,UA+str(v));put(s,OLD,had)
        tv,w=follow(s,at);tv.wait_for_selector('.t-five b',timeout=20000);tv.wait_for_timeout(400);got=kept(tv);name=f'an app that says {v}, at {at.split("//")[1]}'
        ok(tv.url==at and all(u.startswith((OLD,NEW)) for u in w),f'{name}: the first page, by way of the two addresses only',(tv.url,w))
        ok((got.get('quiz-telly')==had['quiz-telly'] and 'quiz-solo-leagues' in got and got.get('quiz-last')=='BADEN')==(at==OLD or v>1),f'{name}: '+('it has what it had' if at==OLD or v>1 else 'it starts afresh, and works'),got)
        u=square(tv);ok(re.fullmatch(re.escape(NEW)+'#tv=[A-Z]{5}',u),f'{name}: its square is at griffquiz.com',u);ok('cooperking' not in tv.inner_text('body'),f'{name}: and so are its words')
        one=Seen(b,390,844);p=one.go(u,1500);p.fill('.telly-p form input',c);p.click('.telly-p form button');tv.wait_for_selector('#hold.joining .j-qr svg',timeout=20000);tv.wait_for_timeout(500);j=square(tv)
        ok(re.fullmatch(re.escape(NEW)+r'\?r=\w{6}#'+c,j) and tv.url.startswith(at),f'{name}: a quiz comes to it, and it stays at its address',(j,tv.url));s.shot(tv,f'app-{v}-{"new" if at==NEW else "old"}')
        tv.evaluate("quizPlay.leaves?.()");tv.wait_for_timeout(1500);ok(tv.url.startswith(at),f'{name}: leaving the quiz leads to the same address',tv.url)
        for n in('solo.html','friends.html','television.html'):q=s.go(at+n,1200);ok(q.url.startswith(at) and 'cooperking' not in q.inner_text('body'),f'{name}: {n} is at that address too',q.url);q.close()
        ok(not s.wrong,f'{name}: no page has an error',s.wrong);s.c.close();one.c.close()

@proof('without a connection')
def offline(a,b):
    if engine.WEBKIT:return engine.say(engine.NOLINE)
    s=Seen(b,390,844);p=s.go(NEW+'solo.html#play=today',3000);p.wait_for_timeout(2500);s.c.set_offline(True);p.goto(NEW+'solo.html#play=today',wait_until='load');p.wait_for_timeout(1500);t=p.inner_text('body');ok(re.search(r'1 of 10|Question 1',t) is not None or p.locator('button:visible').count()>2,'today’s quiz opens without a connection',t[:300]);s.shot(p,'offline');s.c.close()

# ---- Moving
SECRET='signinsignin0123456789signinsignin';KEY='abcd-efgh-jkmn'
def things(day='2026-12-26'):
    "What a device of somebody who uses all of it has"
    j=lambda o:json.dumps(o,ensure_ascii=False)
    return{'quiz-who':SECRET,'quiz-maker-mine':j([{'code':'BADEN','key':KEY,'title':'Christmas'}]),'quiz-name':j('Nan'),'quiz-team-BADEN':j({'id':3,'n':'Reds'}),'quiz-place-BADEN':j('p1.k1'),'quiz-answers-BADEN':j({'r1':{'0':'Towy','1':'Café — ½'}}),'quiz-devices':j({'cam':'c1'}),'quiz-sounds':'off',
      'quiz-solo-key':j('oldkeyoldkeyoldkeyoldkey'),'quiz-solo-leagues':j([{'id':'famfamfa','j':'secret','v':{'id':'famfamfa','p':[]}}]),'quiz-solo-me':j({'name':'Nan','days':{'2026-12-24':7,'2026-12-25':8.5},'best':{'day':8.5},'games':4}),'quiz-solo-seen':j({'12':1000,'13':2000}),'quiz-solo-now-day-'+day:j({'g':{'ids':[1,2]},'s':{'done':{'0':1}},'at':5}),'quiz-friends':j({'on':True,'at':1}),'grifflix-x':'not ours'}
def put(s,at,o,tab=None):
    p=s.c.new_page();p.goto(at+'moved.json');p.evaluate("([o,t])=>{for(const k in o)localStorage.setItem(k,o[k]);for(const k in t||{})sessionStorage.setItem(k,t[k])}",[o,tab]);p.close()
def kept(p):return p.evaluate("()=>({...localStorage})")
def follow(s,u,to=None,ms=15000):
    "Opens an address and gives the page once it has settled, with every address that it went through"
    p=s.c.new_page();p.set_default_timeout(30000);w=[];p.on('framenavigated',lambda f:f==p.main_frame and w.append(f.url));p.on('request',lambda r:r.is_navigation_request() and w.append(r.url));p.goto(u,wait_until='commit');end=time.time()+ms/1000;last='';since=time.time()
    while time.time()<end:
        p.wait_for_timeout(150)
        if p.url!=last:last=p.url;since=time.time()
        if time.time()-since>1.6 and 'carry.html' not in p.url and '=wait' not in p.url:break
    p.wait_for_timeout(300);return p,w

@proof('putting two devices together')
def joining(a,b):
    s=Seen(b);p=s.go(NEW+'guide.html',300);src=open(a.src+'/move/pages/carry.html',encoding='utf-8').read();src=src[src.index('<script>')+8:src.rindex('</script>')].replace("if(!/^https?:/.test(l.protocol))return;","return;");p.evaluate(src);J=lambda now,old:p.evaluate("([n,o])=>quizJoin(n,o)",[now,old]);j=json.dumps;old={k:v for k,v in things().items() if k.startswith('quiz-') and k!='quiz-friends'}
    ok(J({},old)==old,'a new device gets everything, letter for letter');ok(J(old,old)=={},'and nothing twice')
    r=J({'quiz-who':'"new"','quiz-name':'"Ann"','quiz-sounds':'x'},old);ok('quiz-who' not in r and 'quiz-name' not in r and 'quiz-sounds' not in r,'somebody who has signed in at the new address stays who they are',r)
    r=J({'quiz-maker-mine':j([{'code':'KATIR','key':'k2'},{'code':'BADEN','key':KEY,'title':'Newer'}])},old);l=json.loads(r.get('quiz-maker-mine','[]'));ok(not l,'a quiz that is there already isn’t added again',l);r=J({'quiz-maker-mine':j([{'code':'KATIR','key':'k2'}])},old);ok([q['code'] for q in json.loads(r['quiz-maker-mine'])]==['KATIR','BADEN'],'quizzes of both are kept')
    r=J({'quiz-place-BADEN':j('p9.k9')},old);ok(json.loads(r['quiz-place-BADEN'])=='p1.k1' and 'quiz-team-BADEN' in r,'a place that nobody has joined with gives way to the team’s',r);r=J({'quiz-place-BADEN':j('p9.k9'),'quiz-team-BADEN':j({'id':5,'n':'Blues'}),'quiz-answers-BADEN':j({'r1':{'0':'Taff'}})},old);ok(not[k for k in r if 'BADEN' in k],'another team that was joined at the new address stays whole',r)
    r=J({'quiz-place-BADEN':j('p9.k9'),'quiz-team-BADEN':j({'id':3,'n':'Reds'}),'quiz-answers-BADEN':j({'r1':{'0':'Taff'}})},old);ok(json.loads(r['quiz-answers-BADEN'])=={'r1':{'0':'Taff','1':'Café — ½'}} and 'quiz-place-BADEN' not in r,'the same team has the answers of both, the newer where they differ',r)
    r=J({'quiz-solo-key':j('newkey'),'quiz-solo-said':'{}'},old);ok(json.loads(r['quiz-solo-key']).startswith('oldkey') and 'quiz-solo-leagues' in r and 'quiz-solo-me' in r,'the family’s place comes, though the new address had made a key',r)
    n={'quiz-solo-key':j('newkey'),'quiz-solo-leagues':j([{'id':'famfamfa','j':'secret'}]),'quiz-solo-me':j({'name':'Nan','days':{'2026-12-25':9,'2026-12-26':6},'best':{'day':9},'games':2})};r=J(n,old);m=json.loads(r['quiz-solo-me']);ok('quiz-solo-key' not in r and 'quiz-solo-leagues' not in r and m['days']=={'2026-12-24':7,'2026-12-25':9,'2026-12-26':6} and m['best']['day']==9 and m['games']==4 and 'quiz-solo-people' not in r,'who has joined the family again at the new address keeps that place, with the days of both',r)
    r=J({**n,'quiz-solo-leagues':j([{'id':'workwork','j':'x'}])},old);i=json.loads(r.get('quiz-solo-people','[]'));ok(len(i)==1 and json.loads(r[f"quiz-solo-{i[0]['id']}~key"]).startswith('oldkey') and f"quiz-solo-{i[0]['id']}~leagues" in r,'another league at each address: both are kept, one of them as somebody else who plays here',r)
    g='quiz-solo-now-day-2026-12-26';r=J({g:j({'g':{},'s':{'done':{'0':1,'1':1,'2':0}}})},old);ok(g not in r,'a quiz that has got further at the new address stays');r=J({g:j({'g':{},'s':None})},old);ok(g in r,'one that was only opened there gives way');r=J({'quiz-solo-seen':j({'12':9000,'99':1})},old);ok(json.loads(r['quiz-solo-seen'])=={'12':9000,'13':2000,'99':1},'questions that have been had are those of both')
    s.c.close()

@proof('moved: carrying over')
def carrying(a,b):
    a.build('moved');T=things();ours={k:v for k,v in T.items() if k.startswith('quiz-') and k!='quiz-friends'};S={'quiz-token-BADEN':'calltoken123','quiz-pen-BADEN':'x'}
    s=Seen(b,390,844);put(s,OLD,T);t=time.time();p,w=follow(s,OLD+'solo.html?tv=0#day=2026-12-25');ok(p.url==NEW+'solo.html?tv=0#day=2026-12-25','an old link ends at the same place at the new address',p.url);k=kept(p);ok(all(k.get(x)==v for x,v in ours.items() if not x.startswith('quiz-solo')) and json.loads(k['quiz-solo-key']).startswith('oldkey') and json.loads(k['quiz-solo-me'])['days']['2026-12-24']==7,'and the device has everything it had',{x:(v,k.get(x)) for x,v in ours.items() if k.get(x)!=v});ok('grifflix-x' not in k,'but nothing of the other sites at the old address')
    seen=' '.join(w)+' '.join(s.asked)+' '.join(a.asked);ok(not any(x in seen for x in(SECRET,KEY,'oldkey','famfamfa')) and 'take.' in seen,'nothing it carried can be read in an address');ok(not re.search(r'take|give|#',' '.join(a.asked)),'and no service was sent any of it');ok(all(u.startswith((NEW,OLD)) for u in w),'it went to the two addresses and nowhere else',[u[:60] for u in w]);print('   it went through',len(set(u.split('#')[0] for u in w)),'addresses');s.shot(p,'moved-solo')
    ok(p.evaluate('()=>history.length')<=2,'the way back in the browser isn’t full of steps',p.evaluate('()=>history.length'));p.close()
    p,w=follow(s,OLD+'home.html');ok(p.url==NEW and not any('carry.html' in u for u in w),'the next old link goes straight there',[u[:70] for u in w]);ok('Quizzes is now Griffquiz' in p.inner_text('body'),'the front page says once what has happened');s.shot(p,'moved-home');p.get_by_role('button',name='OK').click();p.reload();p.wait_for_timeout(500);ok('is now Griffquiz' not in p.inner_text('body'),'and not again')
    # Things done at the old address later, and what is newer at the new one
    p.evaluate("()=>{localStorage.setItem('quiz-who','newer');localStorage.setItem('quiz-solo-seen',JSON.stringify({12:9000}))}");p.close();put(s,OLD,{'quiz-maker-mine':json.dumps([{'code':'LATER','key':'k9'}]),'quiz-solo-seen':json.dumps({'12':5,'77':7})});p,w=follow(s,OLD+'guide.html');k=kept(p);ok(any('carry.html' in u for u in w) and k['quiz-who']=='newer' and [q['code'] for q in json.loads(k['quiz-maker-mine'])]==['BADEN','LATER'] and json.loads(k['quiz-solo-seen'])=={'12':9000,'77':7},'what is done at the old address afterwards comes too, and never over something newer',{x:k.get(x) for x in('quiz-who','quiz-maker-mine','quiz-solo-seen')});s.c.close()
    # The new address first
    s=Seen(b);put(s,OLD,T);p,w=follow(s,NEW+'guide.html#join');ok(p.url==NEW+'guide.html#join' and kept(p).get('quiz-who')==SECRET,'whoever opens the new address first has their things too',(p.url,w[-1][:80]));p.close();p,w=follow(s,NEW+'home.html');ok(not any('github' in u for u in w),'and it asks once');s.c.close()
    s=Seen(b);p,w=follow(s,NEW);ok(p.url==NEW and any('github' in u for u in w) and 'is now Griffquiz' not in p.inner_text('body'),'somebody new is looked up once, and hears nothing of it');p.close();n=len(w);p,w=follow(s,NEW);ok(not any('github' in u for u in w),'and not again');s.c.close()
    s=Seen(b);p,w=follow(s,OLD+'guide.html#join');ok(p.url==NEW+'guide.html#join' and not any('carry' in u for u in w),'somebody with nothing goes straight there from an old link',[u[:80] for u in w]);s.c.close()
    # A great deal
    s=Seen(b);big={'quiz-draft-BADEN-main':json.dumps({'z':os.urandom(100000).hex()}),**T};put(s,OLD,big);p,w=follow(s,OLD+'edit.html?at=share#BADEN-'+KEY,ms=40000);k=kept(p);n=len([u for u in w if '#take' in u]);ok(k.get('quiz-draft-BADEN-main')==big['quiz-draft-BADEN-main'] and k['quiz-who']==SECRET,f'a great deal comes in pieces ({len(set(u for u in w if '#take' in u))}), whole',(p.url[:80],n));ok(n>1,'more than one of them',n);ok(all(len(u)<31000 for u in w),'none of them longer than 31,000 characters');s.c.close()
    s=Seen(b);s.c.add_init_script('delete window.CompressionStream');put(s,OLD,T);p,w=follow(s,OLD+'solo.html');ok(kept(p).get('quiz-who')==SECRET,'a browser that can’t press things together does it all the same');s.c.close()

@proof('moved: every address')
def every(a,b):
    a.build('moved');s=Seen(b)
    for u,to in(('television.html#fire','television.html#fire'),('',''),('#BADEN','#BADEN'),('index.html#BADEN','index.html#BADEN'),(f'run.html#BADEN-{KEY}',None),(f'edit.html?in=1&at=look#BADEN-{KEY}',None),('home.html#in=abcdef','#in=abcdef'),('quizmasters.html#in=abcdef','#in=abcdef'),('solo.html#l=famfamfasecret','solo.html#l=famfamfasecret'),('solo.html#b=AbC_-9','solo.html#b=AbC_-9'),('any.html#BADEN','any.html#BADEN'),('evenings.html#abcdefghij0123456789/k','evenings.html#abcdefghij0123456789/k'),('join.html?print=1#BADEN%7B%22title%22%3A%22A%26B%22%7D',None),('friends.html','friends.html'),('guide.html#join','guide.html#join'),('check.html','check.html'),('../grifflix/quizzes/solo.html#day=2026-12-25','solo.html#day=2026-12-25')):
        p,w=follow(s,urllib.parse.urljoin(OLD,u) if u.startswith('..') else OLD+u);first=next((x for x in w if x.startswith(NEW) and 'moved=' in x and ('#' in x or '#' not in u)),'');want=NEW+u.replace('../grifflix/quizzes/','');got=re.sub(r'([?&])moved=\w+&?',r'\1',first).replace('?#','#').rstrip('?&').replace('&#','#');ok(got==want,f'/{u[:44]} goes to the same address there',(first,want))
        if to is not None:ok(re.sub('index.html','',p.url)==NEW+re.sub('index.html','',to) or p.url.startswith(NEW),f'   and it opens there',p.url)
        p.close()
    # The short address for a television's Downloader: a television gets the app, and everybody else the steps, whichever address they typed
    for at in(OLD,NEW):
        for x in('tv','tv/'):
            p,w=follow(s,at+x);ok(p.url==NEW+'television.html',f'{at.split("//")[1]}{x} gives a computer the steps, at the new address',(p.url,w,p.title(),re.sub(r'\s+',' ',p.inner_text('body'))[:300],p.evaluate('()=>performance.getEntries().map(e=>e.name).slice(0,12)')));p.close()
        t=Seen(b,960,540,ua='Mozilla/5.0 (Linux; Android 9; AFTMM Build/PS7704) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/90.0 Mobile Safari/537.36');p=t.c.new_page()
        with p.expect_download() as d:p.goto(at+'tv',wait_until='commit')
        ok(d.value.url==at+'tv.apk' and open(d.value.path(),'rb').read()==b'the app','and a television the app, from the same address',d.value.url);t.c.close()
    # Who stays: the television app, a page inside another, a network that refuses the new name, and a device without a connection
    t=Seen(b,960,540,ua='Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/90.0 QUIZTV/1');p,w=follow(t,OLD);ok(p.url==OLD and all(u.startswith(OLD) for u in w) and p.locator('#front:visible').count(),'the television app stays at the address it was made for, and works',p.url);ok(p.evaluate('()=>QZ.join.link("BADEN")')==NEW+'#BADEN' and p.evaluate('()=>QZ.join.short(QZ.join.site())')=='griffquiz.com','but tells the room to go to griffquiz.com');t.shot(p,'moved-tv');ok(not t.wrong,'without an error',t.wrong);t.c.close()
    q=Seen(b);p=q.c.new_page();p.goto(OLD+'moved.json');p.evaluate("()=>{document.body.innerHTML='<iframe src=\"run.html?in=1#BADEN-x\"></iframe>'}");p.wait_for_timeout(2000);ok(all('github' in f.url for f in p.frames),'controls inside an old page that is still open stay with it',[f.url for f in p.frames]);p.close()
    a.down.add('griffquiz.com');p,w=follow(q,OLD+'solo.html');ok(p.url==OLD+'solo.html' and p.locator('button:visible').count()>1,'where the new name is refused, the old address goes on working',p.url);t0=time.time();p.goto(OLD+'solo.html#day=2026-12-25');p.wait_for_timeout(300);ok(p.url.startswith(OLD),'without asking on every page');a.down.clear();q.c.close()
    q=Seen(b);a.down.add('cooperking.github.io');p,w=follow(q,NEW);ok(p.url==NEW and p.locator('#front:visible').count(),'where the old name is refused, the new one opens all the same',p.url);a.down.clear();q.c.close();s.c.close()

@proof('moved: what a stranger’s link can do')
def stranger(a,b):
    a.build('moved');T=things();v=Seen(b);put(v,OLD,T);x=Seen(b);X=x.go(NEW+'guide.html?stay=1',300)
    js="""async()=>{const b=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=/g,'');const k=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);return b(await crypto.subtle.exportKey('raw',k.publicKey))}"""
    pub=X.evaluate(js)
    # A stranger's key in a link to the old address: it is given nothing, for what is sent goes to griffquiz.com, which didn't ask
    p,w=follow(v,OLD+f'carry.html#give.{pub}.0');ok(all(u.startswith((OLD,NEW)) for u in w) and any('#take.' in u for u in w),'a stranger’s key at the old address: nothing leaves the two addresses',[u[:60] for u in w]);ok(not any(SECRET in u for u in w+v.asked),'and nothing that can be read is in an address');v.c.close()
    v=Seen(b);put(v,OLD,T);put(v,NEW,{'quiz-moved':json.dumps({'at':1,'n':1,'s':'zz'})});p,w=follow(v,OLD+f'carry.html#give.{pub}.0');ok('BADEN' not in str(kept(p)) and p.url==NEW,'what comes back without having been asked for is thrown away',(p.url,[u[:70] for u in w]))
    # What the stranger's own old address gives, in a link to somebody else's new one
    y=Seen(b);put(y,OLD,{'quiz-who':'STRANGER','quiz-maker-mine':json.dumps([{'code':'EVILS','key':'z'}])});q=y.c.new_page();got=[];q.on('request',lambda r:None);q.on('framenavigated',lambda f:got.append(f.url));q.goto(NEW+'guide.html');q.wait_for_timeout(4000);take=[u for u in got if '#take.' in u] or [u for u in y.asked if 'take' in u];caught=take[0] if take else ''
    if not caught:
        # The address is wiped at once, so the piece is made here as the old address makes it
        q.goto(OLD+'moved.json');caught=NEW+'carry.html#take.0.1.'+pub+'.AAAAAAAAAAAAAAAA.'+'A'*200
    for label,u in(('a piece that was made for somebody else',caught),('one that isn’t closed at all',NEW+'carry.html#take.0.1.'+json.dumps({'l':{'quiz-who':'STRANGER'}})),('“nothing there”',NEW+'carry.html#take.0.0.none')):
        p,w=follow(v,u);k=kept(p);ok('STRANGER' not in str(k) and 'EVILS' not in str(k) and p.url==NEW,f'{label}, in a link to the new address, plants nothing and signs nobody in',(p.url,k.get('quiz-who')));p.close()
    # The same while this tab is waiting for its own things
    p=v.c.new_page();p.goto(NEW+'guide.html');p.evaluate("([p])=>sessionStorage.setItem('quiz-ask',JSON.stringify({k:{},p,to:'//evil.example/',at:Date.now(),l:[]}))",[pub]);p.goto(caught);p.wait_for_timeout(2000);ok(p.evaluate("()=>localStorage.getItem('quiz-who')")!='STRANGER' and p.url.startswith(NEW),'nor while a tab waits for its own, and it can’t be sent anywhere else',p.url);p.close()
    p,w=follow(v,OLD+'solo.html?moved=1&stay=1&x=%22%3E%3Cscript%3Ealert(1)%3C/script%3E#"><img src=x onerror=alert(1)>');ok(p.url.startswith((NEW,OLD)) and not v.wrong,'words in an address stay words',(p.url,v.wrong))
    for u in('//evil.example/','/quizzes//evil.example/','quizzes/..//evil.example'):
        p,w=follow(v,'https://cooperking.github.io/'+u.lstrip('/') if not u.startswith('//') else OLD+'/evil.example/',ms=4000);ok(all(urllib.parse.urlsplit(x).hostname in('cooperking.github.io','griffquiz.com') for x in w if x.startswith('http')),f'an address such as {u} leads nowhere else',w);p.close()
    v.c.close();x.c.close();y.c.close()

@proof('moved: in the middle of things')
def middle(a,b):
    a.build('both');c,k=quiz(a);m,one,two=Seen(b),Seen(b,390,844),Seen(b,390,844);put(m,OLD,{'quiz-maker-mine':json.dumps([{'code':c,'key':k,'title':'The move'}])});run=m.go(f'{OLD}run.html#{c}-{k}',1500);P=[]
    for s,n in((one,'Ann'),(two,'Bob')):
        q=s.go(f'{OLD}#{c}');q.fill('#tname',n);q.click('#in:visible');q.wait_for_timeout(900);P.append(q)
    for _ in range(12):
        if P[0].locator('text=Capital of Peru').count():break
        run.locator('#next').click();run.wait_for_timeout(900)
        if run.locator('dialog[open] .solid').count():run.locator('dialog[open] .solid').first.click();run.wait_for_timeout(500)
    P[0].locator('button:visible',has_text='Lima').first.click();P[0].wait_for_timeout(900);solo=Seen(b,390,844);z=solo.go(OLD+'solo.html#play=today',2500)
    # The first questions that can be pressed are answered
    for _ in range(4):
        o=z.locator('.s-a .opts [data-v]:visible')
        if o.count() and o.first.is_enabled():o.first.click()
        z.wait_for_timeout(900)
        for w in('Next','See','Carry on'):
            l=z.locator('.s-box button:visible',has_text=w)
            if l.count():l.first.click();z.wait_for_timeout(700);break
    at=re.search(r'(\d+) of 10',z.inner_text('body'));at=at and at[1];solo.shot(z,'middle-solo-before');before=[x for x in kept(z) if 'now-day' in x];a.build('moved')
    # Tabs that are open go on where they are
    P[1].locator('button:visible',has_text='Lima').first.click();P[1].wait_for_timeout(700);run.wait_for_timeout(900);ok(P[1].url.startswith(OLD) and 'Bob' in run.inner_text('body'),'pages that were open go on at the old address, in the same quiz')
    q=P[0];q.reload(wait_until='commit');q.wait_for_timeout(5000);ok(q.url==f'{NEW}#{c}','a phone that is reloaded in the middle of a quiz goes to the new address',q.url)
    if q.locator('#in:visible').count():q.click('#in',force=True);q.wait_for_timeout(1500)
    kq=kept(q);ok(json.loads(kq.get(f'quiz-team-{c}','{}')).get('n')=='Ann' and 'Lima' in kq.get(f'quiz-answers-{c}',''),'with its team and its answers',{x:v[:80] for x,v in kq.items() if c in x});one.shot(q,'middle-phone')
    run.reload(wait_until='commit');run.wait_for_timeout(6000);ok(run.url==f'{NEW}run.html#{c}-{k}' and run.locator('#now').count() and 'Peru' in run.inner_text('body'),'and the controls, where they were',(run.url,run.inner_text('body')[:200]));t=run.inner_text('body');ok(t.count('Ann')<=2,'nobody is there twice',t[:600]);m.shot(run,'middle-run')
    for _ in range(2):run.locator('#next').click();run.wait_for_timeout(1300)
    ok('Capital of Peru' not in P[1].inner_text('body') and P[1].url.startswith(OLD),'a press at the new address moves a page that is still at the old one',P[1].inner_text('body')[:200])
    z.reload(wait_until='commit');z.wait_for_timeout(5000);kz=kept(z);ok(z.url==NEW+'solo.html#play=today' and int(at or 0)>1 and (f'{at} of 10' in z.inner_text('body')),'today’s quiz goes on at the new address from the question it had got to',(z.url,at,before,z.inner_text('body')[:200]));solo.shot(z,'middle-solo')
    for s in(m,one,two,solo):ok(not s.wrong,'no page has an error',s.wrong);s.c.close()

@proof('going back')
def back_(a,b):
    a.build('moved');s=Seen(b);put(s,OLD,things());p,w=follow(s,OLD+'guide.html');p.evaluate("()=>localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:'NEWER',key:'n'},...JSON.parse(localStorage.getItem('quiz-maker-mine'))]))");p.close();a.build('back')
    p,w=follow(s,NEW+'guide.html#join');ok(p.url==OLD+'guide.html#join' and 'NEWER' in kept(p).get('quiz-maker-mine','') and kept(p)['quiz-who']==SECRET,'with one word in where.json the new address sends people to the old one, with what they did meanwhile',(p.url,kept(p).get('quiz-maker-mine')));p.close();p,w=follow(s,OLD+'solo.html');ok(p.url==OLD+'solo.html','and the old one is as it was');s.c.close();a.build('both')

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
