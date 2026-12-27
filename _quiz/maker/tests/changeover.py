# Everything that has to be true before a new version takes the place of the one that is live. One command:
#   python3 maker/tests/changeover.py OLD NEW [part of a proof's name [part of a saved quiz's name]]
# OLD and NEW: the maker folders (site/, worker/ and build.py) of the version that is live and of the one to put in place.
# It builds both, starts one service with storage of its own, and changes that service from the old version to the new one as putting it in place does. A line is printed for each thing it proves, and it ends with SAFE or NOT SAFE.
# QUIZ_KIT: the folder with kit.py and wm/ (the one above maker/ if not given). SHOTS: where to put pictures, if anywhere
import difflib,functools,http.server,json,os,re,shutil,signal,subprocess,sys,tempfile,threading,time,traceback,urllib.parse,urllib.request as U
here=os.path.dirname(os.path.abspath(__file__));KIT=os.path.abspath(os.environ.get('QUIZ_KIT') or os.path.join(here,'../..'));sys.path.insert(0,KIT)
if len(sys.argv)<3:sys.exit('python3 maker/tests/changeover.py OLD NEW [part of a proof’s name]')
OLD,NEW=[os.path.abspath(a) for a in sys.argv[1:3]];only=sys.argv[3] if len(sys.argv)>3 else '';which=sys.argv[4] if len(sys.argv)>4 else '';sys.argv=sys.argv[:1]
sys.path.insert(0,os.path.join(here,'..'))
import kit
from back import back
from local import free,child
from playwright.sync_api import sync_playwright
API_,WEB_,LOOK_,DEPLOY_=free(4);API=kit.API=f'http://localhost:{API_}';WEB=f'http://localhost:{WEB_}';PAGES={v:f'{WEB}/{v}/quizzes/' for v in('old','new','live')};SHOTS=os.environ.get('SHOTS');TOP=tempfile.mkdtemp(prefix='quiz-change-');runs=[];bad=[];count=0
def ok(v,t,more=''):
    global count;count+=1;print('ok ' if v else 'NO ',t,'' if v else more,flush=True)
    if not v:bad.append(t)
    return v
call=lambda m,p,b=None,k=None:kit.call(m,p,b,k)

# ---- Quizzes as the live version saves them, which between them use every older setting and every kind of question it has
Q=lambda t,a,o=None,**k:{'t':t,'a':a,'n':'','p':1,**({'o':o} if o else {}),**k}
def Rn(i,name,q,**k):return{'id':f'rnd{i:05}','name':name,'c':i%10,'art':i%16,'show':'each','ask':'','late':False,'eg':[],'q':q,'bonus':None,**k}
def pack(p,n=1):return[{'n':'','p':1,**{a:b for a,b in q.items() if a!='lv'}} for q in json.load(open(f'{OLD}/site/library-{p}.json',encoding='utf-8'))['q'][:n]]
off=dict(intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},chat=True);three=lambda:[Q(t,a,['A','B','C']) for t,a in(('One?','A'),('Two?','B'),('Three?','C'))]
def quiz(title,rounds,**k):return{'v':1,'title':title,'theme':'party','me':'Alex','answers':'phones','cams':False,'after':2,**off,'rounds':rounds,**k}
def quizzes():
    packs=sorted({json.load(open(f'{OLD}/site/{f}',encoding='utf-8'))['q'][0].get('y'):f[8:-5] for f in sorted(os.listdir(OLD+'/site')) if f.startswith('library-') and f.endswith('.json')}.items(),key=lambda x:x[0] or '');packs=[p for y,p in packs if y]
    show=dict(intro={'on':True,'quiet':['Turn the lights down'],'names':['The Hills,','and friends'],'late':'Uncle Bob','top':'New Year','word':'QUIZ','year':'2027','n':'4','what':'pies','end':'Good luck!'},interval={'on':True,'after':0,'title':'Mince pies','mins':5,'pic':'tea','lines':['Come on!','{Time} means {time}!']},prank={'on':True,'name':'Alex','want':'I need a biscuit too.'},win={'on':True})
    first=lambda **k:{**quiz('Every idea of the first quiz',[Rn(1,'Cryptic towns',[Q('Another way more','Rome',n='A roam'),Q('Multiplying by two','Dublin')],late=True,show='theme',eg=[Q('Not a wet fish','Dry cod')]),Rn(2,'Food',[Q('Where is halloumi from?','Cyprus'),Q('Curried rice, haddock and eggs?','Kedgeree',p=2)],show='theme',ask='Name it',bonus=Q('Name the film','Unforgiven',n='1992')),
      Rn(3,'One by one',[Q('Capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']),Q('Largest planet?','Jupiter')],eg=[Q('Smallest?','Mercury'),Q('Hottest?','Venus')]),Rn(4,'Rivers',[Q('Longest river in Wales?','Towy'),Q('Through Cardiff?','Taff')],show='theme')],**{**show,'theme':'christmas'}),**k}
    half=len(packs)//2
    return{
      'on paper, with the opening show, the interval, the pretend restart and the winners’ show':first(answers='paper'),
      'the same on phones':first(),
      'two quizmasters':first(title='Two quizmasters',theme='winter'),
      'every kind of question, the first half':quiz('Kinds one',[Rn(i+1,p,pack(p)) for i,p in enumerate(packs[:half])],after=0),
      'every kind of question, the rest, each answer straight after':quiz('Kinds two',[Rn(i+1,p,pack(p),rules={'now':True}) for i,p in enumerate(packs[half:])],after=0),
      'speed, bets, knocked out, points lost, jokers, everyone for themselves, a look of its own':quiz('Rules',[Rn(1,'Fast',three(),rules={'secs':30,'speed':True,'pts':2}),Rn(2,'Bets',three(),rules={'stake':True}),Rn(3,'Out',three(),rules={'out':True}),Rn(4,'Now',three(),rules={'now':True,'minus':1}),Rn(5,'Late mixed',[*pack('hownum'),*pack('order'),Q('Text?','Yes')],late=True)],after=1,joker=True,sides='people',chat=False,win={'on':True},look={'name':'Ours','base':'#223355','accent':'#ffcc00','scenery':'party','lettering':'round'}),
      'a running order of its own, with messages':quiz('Own order',[Rn(1,'One',three(),show='theme'),Rn(2,'Two',[*pack('share'),*pack('tf',2)],bonus=pack('hownum')[0]),Rn(3,'Three',three(),show='theme',late=True)],theme='space',win={'on':True},order=[{'k':'note','id':'nn1','p':'Welcome','h':'Hello','secs':0},{'k':'round','id':'rnd00003'},{'k':'round','id':'rnd00001'},{'k':'interval','id':'iv1','title':'Tea','mins':2,'lines':['Back?'],'pic':'tea'},{'k':'round','id':'rnd00002'},{'k':'answers','ids':['rnd00002','rnd00001']},{'k':'scores'},{'k':'note','id':'nn2','p':'Nearly','h':'There','secs':5},{'k':'answers','ids':['rnd00003']},{'k':'scores'},{'k':'win'}])}

# ---- A stand-in for the mailer, which keeps what it is sent
MAIL=[]
class Mailer(http.server.BaseHTTPRequestHandler):
    def do_POST(s):MAIL.append(json.loads(s.rfile.read(int(s.headers['content-length']))));s.send_response(200);s.end_headers();s.wfile.write(b'{"ok":true}')
    def log_message(s,*a):pass
post=http.server.ThreadingHTTPServer(('localhost',0),Mailer);threading.Thread(target=post.serve_forever,daemon=True).start()

# ---- Both versions' pages, and the service
def put(v):
    "Puts one version's pages at the address people have, under whatever tabs are open"
    os.symlink(v,TOP+'/web/next');os.replace(TOP+'/web/next',TOP+'/web/live')
# A browser and GitHub's own servers may keep a page for ten minutes. While KEPT is set, every page is the version before's, as somebody is given it then, and what it asks for is new, or gone.
# some: scripts of the version before that this browser has kept as well. always: the old page comes whatever the address. A page asked for with 'new' in its address hasn't been kept
KEPT=None
class Pages(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,path):
        u=urllib.parse.urlparse(path);n=u.path.split('/')[-1] or 'index.html'
        if KEPT and u.path.startswith('/live/quizzes/'):
            old=re.search(r'screens\.js\?v=(\w+)',open(f'{TOP}/web/old/quizzes/index.html',encoding='utf-8').read())[1]
            if n.endswith('.html') and (KEPT['always'] or 'new=' not in u.query) or n in KEPT['some'] and old in u.query:
                if os.path.exists(f'{TOP}/web/old/quizzes/{n}'):return f'{TOP}/web/old/quizzes/{n}'
        return super().translate_path(path)
    def end_headers(s):s.send_header('cache-control','no-store');super().end_headers()
    def log_message(s,*a):pass
def build():
    for v,d in(('old',OLD),('new',NEW)):
        shutil.copytree(d,f'{TOP}/src/{v}',ignore=shutil.ignore_patterns('.git','.wrangler','node_modules'),symlinks=False)
        subprocess.run([sys.executable,f'{TOP}/src/{v}/build.py','--dev',f'{TOP}/web/{v}'],check=True,capture_output=True,env={**os.environ,'DEV_API':str(API_)})
    shutil.copytree(f'{TOP}/src/old',f'{TOP}/src/back');back(f'{TOP}/src/back',f'{TOP}/src/new')
    threading.Thread(target=http.server.ThreadingHTTPServer(('localhost',WEB_),functools.partial(Pages,directory=TOP+'/web')).serve_forever,daemon=True).start()
up=None
def stop():
    global up
    if up:
        try:os.killpg(up.pid,signal.SIGTERM);up.wait(20)
        except Exception:pass
        up=None;time.sleep(.5)
def serve(v,fresh=False):
    "Puts one version of the service in place, with what the one before stored unless fresh"
    global up;stop();w=TOP+'/run/worker';keep=TOP+'/state'
    if fresh:shutil.rmtree(keep,ignore_errors=True)
    shutil.rmtree(TOP+'/run',ignore_errors=True);shutil.copytree(f'{TOP}/src/{v}/worker',w);shutil.copytree(f'{TOP}/src/{v}/site',TOP+'/run/site');os.symlink(os.path.realpath(KIT+'/wm/node_modules'),w+'/node_modules')
    open(w+'/.dev.vars','w').write(f'MAILER_URL=http://localhost:{post.server_port}\nMAILER_KEY=testkey\n')
    up=subprocess.Popen([w+'/node_modules/.bin/wrangler','dev','--port',str(API_),'--inspector-port',str(LOOK_),'--local','--persist-to',keep],cwd=w,stdout=open(TOP+'/service.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env={**os.environ,'CI':'1','WRANGLER_SEND_METRICS':'false'})
    for _ in range(240):
        time.sleep(.5)
        try:
            if U.urlopen(API,timeout=3).status==200:return
        except Exception:pass
    raise SystemExit(f'The service didn’t start: {TOP}/service.log')
def tidy():
    stop()
    for r in runs:
        try:os.killpg(r.pid,signal.SIGTERM)
        except Exception:pass
    shutil.rmtree(TOP,ignore_errors=True)
for s in(signal.SIGTERM,signal.SIGINT):signal.signal(s,lambda *a:sys.exit(1))

# ---- Pages
# who: the token of someone signed in. mine: the quizzes this browser has the keys of. beside: a page whose browser this is another tab of
def opened(b,url,w=1280,h=800,who=None,tv=False,mine=None,beside=None):
    c=beside.context if beside else b.new_context(viewport={'width':w,'height':h},**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1'} if tv else {}));c.route(re.compile(r'fonts\.g(oogleapis|static)|quiz-live\.cooper'),lambda r:r.abort())
    if who:c.add_init_script("try{if(!localStorage.once){localStorage.once=1;localStorage.setItem('quiz-who',%s);localStorage.setItem('quiz-maker-mine',%s)}}catch{}"%(json.dumps(who),json.dumps(json.dumps(mine or []))))
    x=c.new_page()
    if beside:x.set_viewport_size({'width':w,'height':h})
    x.set_default_timeout(60000);x.on('pageerror',lambda e:'A page from before' in str(e) or ok(False,'no page has an error',f'{url[-60:]}: {str(e)[:200]}'));x.on('dialog',lambda d:d.accept());x.goto(url,wait_until='domcontentloaded',timeout=90000);x.wait_for_timeout(1200);return x
NOW="()=>[document.querySelector('#now').textContent,document.querySelector('#next').textContent.trim(),document.querySelector('#next').hidden||document.querySelector('#next').disabled||document.body.classList.contains('waiting')]"
def enter(p,n):
    for _ in range(100):
        if p.locator('#in:visible,#tname:visible').count():break
        p.wait_for_timeout(150)
    if p.locator('#in:visible').count():
        p.click('#in',force=True)
        for _ in range(20):
            p.wait_for_timeout(150)
            if p.locator('#join').is_hidden() or p.locator('#tname:visible,[data-c]:visible').count():break
    if p.locator('#tname:visible').count():p.fill('#tname',n);p.press('#tname','Enter');p.wait_for_timeout(500)
    for s in('[data-c=second]:visible','[data-c=no]:visible'):
        if p.locator(s).count():p.locator(s).first.click();break
# The button that is left when a quiz is over
LAST='See the results'
def watch(tv):
    "Presses OK on whatever a television asks before it shows the quiz"
    for _ in range(100):
        if tv.locator('#join :is(button,a):visible').count():break
        tv.wait_for_timeout(150)
    for _ in range(4):
        if tv.locator('#join').is_hidden():break
        tv.keyboard.press('Enter');tv.wait_for_timeout(700)
def onward(run):
    "Presses what a quizmaster would press next. False at the end"
    for _ in range(12):
        c=run.locator('.chk [data-mk]:visible')
        if not c.count():break
        c.nth(1).click();run.wait_for_timeout(60)
    if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click();run.wait_for_timeout(250);return True
    if run.locator('#next').is_disabled() or run.locator('#next').is_hidden() or run.locator('#next').inner_text().strip()==LAST:return False
    run.click('#next');run.wait_for_timeout(350);return True
# Three teams that join one after another, answer whatever can be answered, and vote for the same things whatever order they come in, the same way every time, and keep every screen that arrives. DUE: what they are still doing, or have sent and not been told is kept
BOTS="""([url,z])=>{const say={};{const r=Math.random;for(const R of z.rounds)for(const q of [...R.q,R.bonus].filter(x=>x?.y))for(const n of [0,1,2]){let s=n*31+7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const k=QZ.kindOf(q);let v='';try{v=k.pretend?k.pretend(q,n===0):k.pretendUp?k.pretendUp(q):''}catch{}say[q.y+'|'+(q.t||'')+'|'+n]=say[q.y+'|'+n]=v||''}Math.random=r}
window.FRAMES=[];window.TEAMS={};window.SHUT=0;window.DUE=0;const N=['Reds','Blues','Greens'],join=ti=>{const n=N[ti];if(!n)return;const w=new WebSocket(url),done={};let mine='';w.onopen=()=>w.send(JSON.stringify({join:{n}}));w.onclose=()=>{window.SHUT++};setInterval(()=>{if(w.readyState===1)w.send('ping')},20000);
w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.team){const first=!mine;mine=m.team.id;TEAMS[mine]=n;if(first)join(ti+1)}if(!ti&&m.frame)FRAMES.push(m.frame);if(m.kept)DUE--;if(m.buzzer?.on&&ti===1){DUE++;setTimeout(()=>{DUE--;w.send(JSON.stringify({buzz:m.buzzer.id}))},150)}
if(m.frame&&mine)DUE++,setTimeout(()=>{DUE--;const f=m.frame;for(const o of f.open||[])for(let q=o.only??0;q<(o.only===undefined?o.k:o.only+1);q++){const id=o.id+'/'+q;if(q<0||done[id])continue;let t='';const x=o.d?.[q],l=o.o?.[q];
if(o.id==='joker')t=ti?'':f.rid||'';else if(/^s-/.test(o.id))t=String(1+ti);else if(/^v-/.test(o.id)){const w=x=>JSON.stringify({...x,k:0})+x.k,l=[...(f.v?.l||[])].sort((a,b)=>w(a)<w(b)?-1:1);t=String(l.length?l[(ti+1)%l.length].k:'0')}else if(l)t=l[(ti+q)%l.length];else if(x?.y)t=say[x.y+'|'+(f.t||'')+'|'+ti]??say[x.y+'|'+ti]??'word '+ti;else t=['Rome','Jupiter','idea '+ti][ti];if(t){done[id]=1;DUE++;w.send(JSON.stringify({ans:{r:o.id,q,t}}))}}},80)}};join(0)}"""
def play(b,v,name,z,who):
    "A whole quiz on one version's pages: what the quizmaster saw at each step, every screen sent, and the points"
    kit.SAMPLE.clear();code,key=kit.newquiz(**z);runs_=[]
    if name=='two quizmasters':
        m=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key)[1]['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00003','to':m['id']},key);runs_=[m['key']]
    c=[opened(b,PAGES[v]+f'run.html#{code}-{k}',who=who) for k in(key,*runs_)];p=opened(b,PAGES[v]+'#'+code,390,844);p.evaluate(BOTS,[API.replace('http','ws')+'/live/'+code,z]);p.wait_for_function('()=>Object.keys(TEAMS).length===3');p.wait_for_timeout(300);enter(p,'Visitors');tv=opened(b,PAGES[v]+'#'+code,960,540,tv=True) if SHOTS else None;steps=[]
    if tv:watch(tv)
    for n in range(160):
        x=None
        for _ in range(8):
            x=next((x for x in c if not x.evaluate(NOW)[2]),None)
            if x:break
            p.wait_for_timeout(400)
        if not x:break
        x.wait_for_timeout(450)
        try:p.wait_for_function('()=>DUE<1',timeout=4000)
        except Exception:p.evaluate('()=>{DUE=0}')
        s=x.evaluate(NOW)
        if not x.locator('#dlg[open]').count():steps.append(s[:2])
        if SHOTS:
            for w,y in(('controls',x),('phone',p),('television',tv)):y.screenshot(path=f"{SHOTS}/{re.sub('[^a-z]+','-',name.lower())[:30]}-{n:03}-{w}-{v}.jpg",type='jpeg',quality=60)
        if not onward(x):break
    o=call('GET','/api/quiz?code='+code,None,key)[1];teams=p.evaluate('()=>TEAMS');pts={r:{teams[t]:n for t,n in l.items() if t in teams} for r,l in ((o.get('sync') or {}).get('pts') or {}).items()};out={'steps':steps,'frames':p.evaluate('()=>FRAMES'),'pts':pts,'shut':p.evaluate('()=>SHUT'),'end':steps[-1][0] if steps else ''}
    for x in(*c,p,*([tv] if tv else [])):x.context.close()
    return out

# ---- What may differ between the screens the two versions send. Anything else is a difference to look at
WHY={'r.quiet':'how many who play it sent nothing, so that it isn’t said that everyone got it all','ans.had':'which question it was, so that nobody gets it again','items.had':'','got.of':'how many are playing, where it was how many answered','open.t':'the words of open questions, to come back to','open.m':'their pictures','open.o':'','open.till':'until when a round stays open','open.late':'questions opened again','open.told':'','bar':'who only watches a round','clues':'','read':'which question is being read out','sofar':'how far the quiz has got, for somebody who joins late','names':'the rounds whose questions can be come back to'}
SAME=re.compile(r'^(at|end|play|timer\..*|act\.team|bar\.ids|buzz\.id|buzz\.out|got\.ms|v|v\..*|r\.l.*|r\.b.*|v_|win_)$')
def differences(a,b,p=''):
    if isinstance(a,dict) and isinstance(b,dict):return[x for k in sorted({*a,*b}) for x in differences(a.get(k),b.get(k),f'{p}.{k}'.strip('.'))]
    if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):return[x for i in range(len(a)) for x in differences(a[i],b[i],p)]
    return[] if a==b or (not a and not b) else [(p,a,b)]
def by_step(l):
    "The last screen of each kind in a row, so that a screen sent twice counts once"
    out=[]
    for f in l:
        k=[f.get(x) for x in('k','rid','i','t','h','p','phase','stage')]+[bool(f.get('ans')),len(f.get('items') or []),sum(1 for x in f.get('items') or [] if x.get('a'))]
        if out and out[-1][0]==k:out[-1]=(k,f)
        else:out.append((k,f))
    return out
def leaks(z,frames):
    given,out=set(),[];qs=[(r['id'],i,q) for r in z['rounds'] for i,q in enumerate([*r['q'],*([r['bonus']] if r['bonus'] else []),*r['eg']])]
    for f in frames:
        t=json.dumps(f,ensure_ascii=False)
        for r,i,q in qs:
            if (r,i) in given:continue
            if any(w and len(w)>3 and w in t for w in(q.get('n'),None if q.get('o') or q.get('y') else q['a'])):
                given.add((r,i))
                if not(f.get('ans') or f.get('k')=='list' or f.get('eg')):out.append(q['t'])
    return out

PROOFS=[]
def proof(name):return lambda f:PROOFS.append((name,f)) or f
state={}
def token(b=None):
    "Someone signed in, through the stand-in for the mailer"
    who=f'c{time.time_ns()}@example.com';call('POST','/api/signin',{'email':who});return call('POST','/api/signin',{'email':who,'code':mailed(who)})[1]['token'],who
def mailed(who):
    for _ in range(40):
        for m in reversed(MAIL):
            if m['to']==who:return re.search(r'\b\d{6}\b',m['text']).group(0)
        time.sleep(.25)
def links(b,v,label):
    "Every address that has ever been given out"
    t,who=token();kit.SAMPLE.clear();z=quizzes()['the same on phones'];code,key=kit.newquiz(**z);m=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key)[1]['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00003','to':m['id']},key);call('POST','/api/me',{'add':[{'code':code,'key':key}]},t);P=PAGES[v];says=lambda x:x.evaluate("()=>document.body.innerText")
    def sign(x):x.fill('#em',who);x.press('#em','Enter');x.wait_for_selector('#kc',state='visible');x.fill('#kc',mailed(who));x.press('#kc','Enter');x.wait_for_timeout(2000)
    def see(url,test,what,w=None,after=None):
        x=opened(b,P+url,who=w);x.wait_for_timeout(1200)
        if after:after(x)
        for _ in range(60):
            if test(x):break
            x.wait_for_timeout(250)
        ok(test(x),f'{label}: {what}',f'{x.url} {says(x)[:120]!r}');x.context.close()
    see('#'+code,lambda x:x.locator('#in:visible').count()==1,'a players’ link opens the quiz');see(f'quizmasters.html#{code}-{key}',lambda x:z['title'] in says(x),'a quizmaster’s link shows the quiz to someone signed in',t);see(f'quizmasters.html#{code}-{key}',lambda x:z['title'] in says(x),'and to someone who signs in first',None,sign)
    see(f"quizmasters.html#{code}-{m['key']}",lambda x:x.evaluate("()=>!!localStorage.getItem('quiz-who')"),'another quizmaster’s link signs them in');i=call('POST','/api/invite',{'page':P+'quizmasters.html'},t)[1].get('link','#');see('quizmasters.html#'+i.split('#')[1],lambda x:x.evaluate("()=>!!localStorage.getItem('quiz-who')"),'an invitation signs someone in')
    for to in('run','edit'):see(f'quizmasters.html?to={to}#{code}-{key}',lambda x:f'{to}.html' in x.url,f'?to={to} goes on to where it says',t)
    see(f'run.html#{code}-{key}',lambda x:'run.html' in x.url and x.locator('#next').is_visible(),'the controls come back after signing in',None,sign);see('quizmasters.html?copy='+code,lambda x:'opy' in says(x),'?copy= opens',t)
    see(f'edit.html#{code}-{key}',lambda x:x.locator('#rounds [data-at]').count()==len(z['rounds']),'the editor opens',t);see('check.html',lambda x:'You can play' in says(x) or 'You’re ready to play' in says(x),'the page that checks a connection says so');see('owner.html',lambda x:'owner’s link' in says(x),'the owner’s page asks for its link');see('',lambda x:len(says(x))>40,'the front page without a code')
# The first words of the screen a page shows, without spaces and without the labels that only wide screens have
TOPLINE="d=>(d.querySelector('#root main')?.innerText||'').replace(/\\s+/g,'').replace(/Bonusquestion(?=[A-Z])|Example\\d+/g,'').slice(0,20)"
def answers(code,key):
    "What the service has of what was answered: {(team, round, question): words}"
    o=json.loads(subprocess.run(['node','-e',"const w=new WebSocket(process.argv[1]);w.onopen=()=>w.send(JSON.stringify({key:process.argv[2]}));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.host){console.log(JSON.stringify([m.answers,m.sync.tn]));process.exit()}}",API.replace('http','ws')+'/live/'+code,key],capture_output=True,text=True,timeout=30).stdout or '[{},{}]');return {(o[1].get(t),r,q):v for t,l in o[0].items() for r,m in l.items() for q,v in m.items()}
def typed(x,code,key,words,what):
    "Types a new question into an editor, and sees that it alone is stored"
    read=lambda:call('GET','/api/quiz?code='+code,None,key)[1];was=read();x.locator('#rounds [data-at]').last.click();x.wait_for_timeout(300);x.locator('#main textarea:visible,#main input[type=text]:visible,#main input:not([type]):visible').first.fill(words)
    for _ in range(60):
        now=read()
        if now['rev']>was['rev']:break
        x.wait_for_timeout(250)
    d=[x for x in differences(was['quiz'],now['quiz']) if x[1] is not None];ok(len(d)==1 and d[0][2]==words,f'{what} saves what is typed, and only that',str(d[:3]))
class Night:
    "A quiz that is being played, with everything open that people have open: the controls, the editor, a television and three players. Reds is the person who made the quiz, in another tab of the same browser; Blues is signed in and has made a quiz of their own; Greens is a guest"
    def __init__(s,b,label,z):
        s.b,s.label,s.z=b,label,z;s.t,_=token();kit.SAMPLE.clear();s.code,s.key=kit.newquiz(**z);L=PAGES['live'];s.run=opened(b,L+f'run.html#{s.code}-{s.key}',who=s.t,mine=[{'code':s.code,'key':s.key,'title':z['title']}]);s.edit=opened(b,L+f'edit.html#{s.code}-{s.key}',beside=s.run);u,_=token();kit.SAMPLE.clear();c,k=kit.newquiz(**quiz('Another',[Rn(1,'One',three())]));s.P={'Reds':opened(b,L+'#'+s.code,390,844,beside=s.run),'Blues':opened(b,L+'#'+s.code,390,844,who=u,mine=[{'code':c,'key':k,'title':'Another'}]),'Greens':opened(b,L+'#'+s.code,390,844)};s.away={};s.said={};s.had={}
        for n,p in s.P.items():enter(p,n)
        s.tv=opened(b,L+'#'+s.code,960,540,tv=True);watch(s.tv)
    def on(s,k,least=1):
        "Goes on k times, and answers whatever can be answered"
        for n in range(k):
            for i,(name,p) in enumerate(s.P.items()):
                if name in s.away:continue
                l=p.locator('#sheet input[data-r]:visible')
                for j in range(l.count()):
                    f=l.nth(j)
                    if not f.input_value():w=f'{name} said {n}{j}';f.fill(w);s.said[name,f.get_attribute('data-r'),f.get_attribute('data-q')]=w
                c=p.locator('.choose [data-v]:visible')
                if c.count() and not p.locator('.choose [aria-checked=true]:visible,.choose [aria-pressed=true]:visible').count():c.nth(i%c.count()).click()
            s.run.wait_for_timeout(300)
            if not onward(s.run):return False
        return True
    def together(s,t):
        "Every phone and the television show what the quizmaster's page says they do"
        for n,p in [*s.P.items(),('the television',s.tv)]:
            if n in s.away:continue
            a=b=''
            for _ in range(60):
                a,b=p.evaluate(f"()=>({TOPLINE})(document)"),s.run.evaluate(f"()=>({TOPLINE})(document.querySelector('#pv iframe').contentWindow.document)")
                if a==b and a:break
                p.wait_for_timeout(300)
            ok(a==b and a,f'{s.label}, {t}: {n} sees what the quizmaster shows',f'{a!r} {b!r}')
    def begin(s):
        "Goes on until there are answers"
        s.on(4)
        for _ in range(12):
            if s.answers():break
            s.on(1)
        s.had=s.answers()
    def points(s):return call('GET','/api/quiz?code='+s.code,None,s.key)[1]['sync'].get('pts') or {}
    def answers(s):return answers(s.code,s.key)
    def kept(s,t):
        "Every answer that was typed, or that the service had before, is there"
        s.run.wait_for_timeout(700);a=s.answers();w={**s.had,**s.said};l={k:(v,a.get(k)) for k,v in w.items() if a.get(k)!=v};s.had=a;ok(w and not l,f'{s.label}, {t}: every answer is with the service ({len(w)})',str(list(l.items())[:4]))
    def reload(s,n):
        x=s.run if n=='run' else s.P[n];x.reload(wait_until='domcontentloaded');x.wait_for_timeout(1800)
        if n!='run':enter(x,n)
    def sleep(s,n):
        "A phone in a pocket: nothing on its page runs, and its link is dead"
        x=s.P[n];c=x.context.new_cdp_session(x);x.context.set_offline(True);c.send('Page.setWebLifecycleState',{'state':'frozen'});s.away[n]=c
    def wake(s,n):
        x=s.P[n];c=s.away.pop(n);x.context.set_offline(False);c.send('Page.setWebLifecycleState',{'state':'active'});x.evaluate("()=>document.dispatchEvent(new Event('visibilitychange'))")
    def change(s,words):typed(s.edit,s.code,s.key,words,f'{s.label}: an editor left open')
    def end(s):
        for n in list(s.away):s.wake(n)
        n=0
        while n<200 and s.on(1):n+=1
        now=s.run.evaluate(NOW);ok('inal' in now[0] and (now[2] or now[1]==LAST),f'{s.label}: the quiz goes on to its end',str(now));s.together('at the end')
        for x in(s.run,s.tv,s.P['Blues'],s.P['Greens']):x.context.close()

@proof('the service changes: stored quizzes, open links, sign-ins and every address')
def service(b):
    r=subprocess.run(['node',f'{NEW}/tests/deploy.mjs'],env={**os.environ,'QUIZ_OLD':OLD+'/worker/worker.js','QUIZ_KIT':KIT,'QUIZ_PORT':str(DEPLOY_)},capture_output=True,text=True,timeout=1200);l=[x for x in r.stdout.split('\n') if x[:3] in('ok ','NO ')]
    for x in l:ok(x[:3]=='ok ',x[4:],r.stdout[-600:])
    ok(r.returncode==0 and l,'deploy.mjs passes',(r.stdout+r.stderr)[-600:])
@proof('new pages with the service that is live')
def a_(b):serve('old',fresh=True);links(b,'new','new pages, live service')
@proof('the live pages with the new service')
def b_(b):serve('old',fresh=True);serve('new');links(b,'old','live pages, new service')
@proof('new pages with the new service')
def c_(b):serve('new',fresh=True);links(b,'new','new pages, new service')
RULES='speed, bets, knocked out, points lost, jokers, everyone for themselves, a look of its own'
@proof('a page kept by the browser from before, with the new files')
def k_(b):
    global KEPT
    serve('old',fresh=True);put('new');scripts=lambda n:re.findall(r'<script src="([\w-]+\.js)',open(f'{TOP}/web/old/quizzes/{n}.html',encoding='utf-8').read());every={x for n in('index','run','edit','quizmasters') for x in scripts(n)};last={s for n in('index','run','edit','quizmasters') for s in scripts(n)[-1:]}|{'play.js','screens.js'}
    try:
        for label,some in(('a kept page, all else new',()),('a kept page and its first scripts',{'screens.js','sounds.js','effects.js'}),('a kept page and most of its scripts',every-last)):KEPT={'some':some,'always':False};links(b,'live',label)
        # Somebody in the middle of a quiz, whose phone is reloaded in those ten minutes
        KEPT=None;put('old');t,_=token();kit.SAMPLE.clear();code,key=kit.newquiz(**quiz('Kept',[Rn(1,'Rivers',[Q('One?','A'),Q('Two?','B')])],after=0));run=opened(b,PAGES['live']+f'run.html#{code}-{key}',who=t);x=opened(b,PAGES['live']+'#'+code,390,844);enter(x,'Reds')
        for _ in range(8):
            if x.locator('input[data-r]:visible').count():break
            onward(run);x.wait_for_timeout(500)
        x.locator('input[data-r]:visible').first.fill('Severn');x.wait_for_timeout(1200);put('new');KEPT={'some':(),'always':False};n=[];x.on('framenavigated',lambda f:n.append(f.url) if f==x.main_frame else None);x.reload(wait_until='domcontentloaded');x.wait_for_timeout(2500);enter(x,'Reds');x.wait_for_timeout(1200)
        ok('Severn' in [i.input_value() for i in x.locator('input[data-r]:visible').all()] and 'Severn' in answers(code,key).values(),'a phone reloaded in the middle of a quiz has its team and its answers',f'{answers(code,key)} {n}');ok(sum('new=' in u for u in n)==1,'and it is opened again once',str(n));x.context.close();run.context.close()
        # Should the fresh address give the old page too, there is a button, and no loop
        KEPT={'some':(),'always':True};x=opened(b,PAGES['live']+'#'+code,390,844);n=[];x.on('framenavigated',lambda f:n.append(f.url));x.wait_for_timeout(5000);l=x.get_by_role('button',name='Open it again');ok(l.is_visible() and not n,'an old page that can’t be got past says so, with a button, and stays still',f'{n} {x.evaluate("()=>document.body.innerText")[:100]!r}')
        if SHOTS:x.screenshot(path=SHOTS+'/kept.jpg',type='jpeg')
        KEPT={'some':(),'always':False};l.click();x.wait_for_timeout(2500);ok(x.locator('#in:visible,#tname:visible').count()>0 and 'new=' not in x.url,'and the button opens the new one, with its address as it was',x.url);x.context.close()
    finally:KEPT=None
@proof('the service changes first, in the middle of a quiz')
def d_(b):
    serve('old',fresh=True);put('old');s=Night(b,'service first',quizzes()['the same on phones']);s.begin();s.together('before');had=s.points();s.sleep('Greens');s.on(1)
    serve('new');ok(call('GET','/api/exists?code='+s.code)[1].get('exists'),'service first: the code is still known');s.together('live tabs, new service');s.kept('after the service changed');s.on(4);s.together('and they go on')
    put('new');s.on(1);s.together('new pages at the address, live tabs still open');s.change('Written in a tab from before');s.reload('Reds');s.on(2);s.together('one new phone');s.wake('Greens');s.together('a phone that slept through both');s.kept('after both have changed');s.reload('run');s.on(3);s.together('new controls');s.reload('Blues');s.together('new phones')
    ok(all(s.points().get(r)==l for r,l in had.items()),'service first: no points are lost or changed by it',f'{had} {s.points()}');s.end()
@proof('the pages change first, in the middle of a quiz')
def e_(b):
    serve('old',fresh=True);put('old');s=Night(b,'pages first',quizzes()[RULES]);s.begin();s.together('before');s.sleep('Greens');put('new');s.on(1);s.together('new pages at the address, live tabs still open');s.reload('Reds');s.together('one new phone, live service');s.on(4);s.reload('run');s.together('new controls, live service');s.on(4);s.change('Written in a tab from before');s.reload('Blues');s.on(2);s.kept('before the service changes');had=s.points()
    serve('new');s.together('the service catches up');s.wake('Greens');s.together('a phone that slept through both');s.kept('after both have changed');ok(all(s.points().get(r)==l for r,l in had.items()),'pages first: no points are lost or changed by it',f'{had} {s.points()}');s.end()
@proof('going back: the new version is withdrawn in the middle of a quiz, and comes again')
def h_(b):
    serve('old',fresh=True);put('old');s=Night(b,'going back',quizzes()['the same on phones']);s.begin();serve('new');put('new')
    for n in('run','Reds','Blues'):s.reload(n)
    s.on(4);s.together('on the new version');s.kept('on the new version');had=s.points()
    # Made and used on the new version: a quiz with its own kinds of question and settings, a person signed in, a game with friends
    t,who=token();kit.SAMPLE.clear();z=quiz('Made since',[Rn(1,'One',three(),open='end'),Rn(2,'Two',pack('share'))],any={'on':True,'show':'each'});code,key=kit.newquiz(**z);call('POST','/api/me',{'add':[{'code':code,'key':key}]},t);call('POST','/api/any?code='+code,{'op':'start','n':'Ann'});own=json.load(open('/home/claude/maker-secrets.json')).get('owner');call('POST','/api/owner/friends',{'on':True},own);game=call('POST','/api/friends',{'quiz':'mix','n':5,'name':'Ann','device':'changeover'})[1]
    serve('back');put('old');s.together('the version before is in place again, with tabs of the new one');s.on(2);s.together('and they go on')
    for n in('run','Reds','Blues'):s.reload(n)
    s.together('live pages again');s.kept('on the version before');ok(all(s.points().get(r)==l for r,l in had.items()),'going back: no points are lost',f'{had} {s.points()}')
    ok(len(call('GET','/api/me',None,t)[1].get('quizzes') or [])==1,'going back: someone who signed in since is still signed in, with their quiz');o=call('GET','/api/quiz?code='+code,None,key)[1];ok(o.get('quiz',{}).get('title')=='Made since','going back: a quiz made since still opens',str(o)[:200]);x=opened(b,PAGES['live']+f'edit.html#{code}-{key}',who=t);ok(x.locator('#rounds [data-at]').count()>=2,'going back: and in the editor');typed(x,code,key,'Changed on the version before','going back: the live editor');x.context.close();links(b,'old','going back');s.end()
    serve('new');put('new');ok(call('GET','/api/quiz?code='+code,None,key)[1]['quiz'].get('any')==z['any'],'the new version again: a setting only it knows is still there, though the quiz was changed meanwhile');ok(call('GET','/api/quiz?code='+s.code,None,s.key)[0]==200,'the new version again: the quiz played meanwhile opens')
    if game.get('code'):ok(call('GET','/api/exists?code='+game['code'])[1].get('exists') is not None,'the new version again: a game with friends is asked after without an error')
@proof('one phone only: its owner made the quiz, runs it and plays, while both change')
def i_(b):
    serve('old',fresh=True);put('old');t,_=token();kit.SAMPLE.clear();code,key=kit.newquiz(**quiz('One phone',[Rn(1,'Rivers',[Q(f'Question {n}?',f'Answer {n}') for n in range(1,12)])],after=0));x=opened(b,PAGES['live']+'#'+code,390,844,who=t,mine=[{'code':code,'key':key,'title':'One phone'}]);enter(x,'John')
    def play(t):
        "Opens the controls on the player's page, goes on, comes back and answers what is asked"
        w='Said '+t
        for _ in range(8):
            if x.locator('#ctl').is_hidden():x.click('#qm')
            f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for(state='visible');x.wait_for_timeout(700)
            if f.locator('#dlg[open]').count():f.locator('#dlg .acts button').last.click()
            else:f.locator('#next').click()
            x.wait_for_timeout(700);x.click('#qm');x.wait_for_timeout(500)
            if x.locator('#tname:visible').count():enter(x,'John')
            i=x.locator(':is(#root,#sheet) input[data-r]:visible')
            if i.count() and not i.last.input_value():i.last.fill(w);break
        for _ in range(30):
            if w in answers(code,key).values():break
            x.wait_for_timeout(300)
        ok(w in answers(code,key).values(),f'one phone, {t}: the answer counts',str(answers(code,key))+' '+x.evaluate("()=>document.querySelector('#sheet').innerText")[:200])
    play('before');serve('new');play('with the new service');put('new');play('with new pages at the address');x.reload(wait_until='domcontentloaded');x.wait_for_timeout(1800);enter(x,'John');play('on the new page');play('and the next question');ok(len(answers(code,key))==5,'one phone: every answer is there',str(answers(code,key)));x.context.close()
@proof('a quiz that runs itself: it goes on while both change, with nobody at the controls, and when the new version is withdrawn')
def j_(b):
    serve('old',fresh=True);put('old');t,_=token();kit.SAMPLE.clear();N=16;code,key=kit.newquiz(**quiz('By itself',[Rn(1,'Rivers',[Q(f'Question {n}?',f'Answer {n}') for n in range(1,N+1)])],after=0,auto={'on':True,'read':2,'think':30,'tell':1}))
    run=lambda:opened(b,PAGES['live']+f'run.html#{code}-{key}',who=t);sync=lambda:call('GET','/api/quiz?code='+code,None,key)[1]['sync'];m=run();x=opened(b,PAGES['live']+'#'+code,390,844);enter(x,'Ann');UP="()=>+(/Question (\\d+)\\?/.exec(document.querySelector('#root').innerText)||[])[1]||0"
    if m.locator('[data-way=self]:visible').count():m.click('[data-way=self]:visible')
    m.click('#next')
    def goes(when,times=2):
        "Answers what is asked, as many times, and sees the next question come without anybody pressing anything"
        for _ in range(times):
            try:
                x.wait_for_function("()=>[...document.querySelectorAll('#root input[data-r],#sheet input[data-r]')].some(e=>e.offsetParent&&!e.disabled&&!e.value)",timeout=70000);n=x.evaluate(UP);i=x.locator(':is(#root,#sheet) input[data-r]:visible').last;i.fill(f'Answer {n}');i.press('Enter');x.wait_for_function("n=>(+(/Question (\\d+)\\?/.exec(document.querySelector('#root').innerText)||[])[1]||99)>n",arg=n,timeout=45000)
            except Exception as e:return ok(False,f'by itself, {when}: it goes on',f'{str(e)[:120]} {x.evaluate("()=>document.querySelector(`#root`).innerText")[:160]!r} {sync().get("auto")}')
        ok(True,f'by itself, {when}: it goes on')
    goes('before');serve('new');goes('the page from before, with the new service');ok(bool(sync()['auto'].get('self'))==os.path.exists(OLD+'/worker/self.js'),'by itself: whoever ran it still does, that page or the service');put('new');goes('new pages at the address',1)
    m.reload(wait_until='domcontentloaded');m.wait_for_function("()=>!!document.querySelector('#now')?.textContent",timeout=30000)
    for _ in range(40):
        if sync()['auto'].get('self'):break
        m.wait_for_timeout(250)
    ok(sync()['auto'].get('self')==1,'by itself: once its page is the new one the service runs it',str(sync()['auto']));m.context.close();goes('with nobody at the controls');x.reload(wait_until='domcontentloaded');x.wait_for_timeout(1500);enter(x,'Ann');goes('and the player’s page is the new one',1)
    serve('old');put('old');m=run();goes('back on the version before, with its page open');serve('new');put('new');goes('and the new one again',1);m.reload(wait_until='domcontentloaded');m.wait_for_timeout(4000);m.context.close();goes('with nobody at the controls again',1)
    for _ in range(N):
        if x.evaluate(UP)>=N or not x.locator(':is(#root,#sheet) input[data-r]:visible').count():break
        goes('to its last question',1)
    if x.evaluate(UP)==N:i=x.locator(':is(#root,#sheet) input[data-r]:visible').last;i.fill(f'Answer {N}');i.press('Enter')
    try:x.wait_for_function("()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",timeout=150000);ok(True,'by itself: it gets to the last leaderboard')
    except Exception:ok(False,'by itself: it gets to the last leaderboard',x.evaluate("()=>document.querySelector('#root').innerText")[:200])
    a=[w for (who,_,q),w in answers(code,key).items() if who=='Ann' and w==f'Answer {int(q)+1}'];p=sum(sum(l.values()) for l in sync()['pts'].values());ok(len(a)==p and p>=N-2,'by itself: every answer that is stored has its point',f'{len(a)} answers, {p} points');x.context.close()
@proof('saved quizzes run as they did')
def f_(b):
    Z={k:z for k,z in quizzes().items() if which in k};had={}
    for v in('old','new'):
        serve(v,fresh=True);t,_=token()
        for name,z in Z.items():
            r=play(b,v,name,z,t)
            if v=='old':had[name]=r;continue
            o=had[name];m,n=[[x for x in l['steps'] if x[1]!=LAST] for l in(o,r)];ok(m==n,f'{name}: the quizmaster has the same steps and buttons ({len(n)})',str(list(difflib.unified_diff([' / '.join(x) for x in m],[' / '.join(x) for x in n],'live','new',lineterm='',n=0))[:12]));ok('inal' in r['end'],f'{name}: it goes to the end',r['end'])
            x,y=by_step(o['frames']),by_step(r['frames']);odd=[];meant=set()
            if len(x)!=len(y):odd=[('how many screens',len(x),len(y),list(difflib.unified_diff([str(k) for k,_ in x],[str(k) for k,_ in y],'live','new',lineterm='',n=0))[:12])]
            else:
                for (_,f),(_,g) in zip(x,y):
                    for p,m,n in differences(f,g):
                        if p in WHY or p=='open' and not m and z['answers']=='paper' or p=='open.only' and n is None and any(r['late'] for r in z['rounds']):meant.add(p)
                        elif not SAME.match(p) and not(p=='open' and not n):odd.append((p,str(m)[:80],str(n)[:80],f.get('t') or f.get('h')))
            ok(not odd,f'{name}: players are sent the same screens ({len(y)})',str(list({d[0]:d for d in reversed(odd)}.values())[:8]));N={x['id']:x['name'] for x in z['rounds']};ok(o['pts']==r['pts'],f'{name}: the same answers earn the same points',str([(N.get(k,k),o['pts'].get(k),r['pts'].get(k)) for k in {**o['pts'],**r['pts']} if o['pts'].get(k)!=r['pts'].get(k)]));l=leaks(z,r['frames']);ok(not l,f'{name}: no answer or note is sent early',str(l));ok(not r['shut'],f'{name}: no link was closed');print('      sent as well: '+'; '.join(sorted(filter(None,({**WHY,'open':'on paper, the questions of a round that is still open, to come back to','open.only':'any question of a late round can be answered, and not only the last one asked'}[k] for k in meant)))),flush=True)
@proof('saved quizzes open and are edited as they were')
def g_(b):
    got={}
    for v in('old','new'):
        serve(v,fresh=True);t,_=token()
        for name,z in quizzes().items():
            if which not in name:continue
            kit.SAMPLE.clear();code,key=kit.newquiz(**z);x=opened(b,PAGES[v]+f'edit.html#{code}-{key}',who=t);read=lambda:call('GET','/api/quiz?code='+code,None,key)[1];was=read()
            for i in range(len(z['rounds'])):x.locator('#rounds [data-at]').nth(i).click();x.wait_for_timeout(120)
            x.wait_for_timeout(1200);same=read()['quiz']==was['quiz'];x.locator('#rounds [data-at]').first.click();x.wait_for_timeout(250);x.locator('#main textarea:visible,#main input[type=text]:visible,#main input:not([type]):visible').first.fill('Changed words')
            for _ in range(40):
                x.wait_for_timeout(250);now=read()
                if now['rev']>was['rev']:break
            x.context.close()
            if v=='old':got[name]=now['quiz'];continue
            ok(same,f'{name}: looking at every round changes nothing');ok(now['rev']>was['rev'] and now['quiz']==got[name],f'{name}: a change saves exactly what it did',str(differences(got[name],now['quiz'])[:3]))

began=time.time()
try:
    build()
    with sync_playwright() as pw:
        for name,f in PROOFS:
            if only not in name:continue
            print('==',name,flush=True);b=pw.chromium.launch();at=time.time()
            try:f(b)
            except Exception as e:
                ok(False,name,'it stopped: '+str(e)[:900]+' | '+' < '.join(f'{f.name}:{f.lineno}' for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename==__file__))
                if SHOTS:
                    for i,x in enumerate(x for c in b.contexts for x in c.pages):
                        try:x.screenshot(path=f'{SHOTS}/stopped-{i}.jpg',type='jpeg',quality=60,timeout=5000);print('  ',i,x.url[-60:],flush=True)
                        except Exception:pass
            b.close();print(f'   {time.time()-at:.0f} seconds',flush=True)
finally:tidy()
took=f'{(time.time()-began)/60:.0f} minutes';print(f'{count} things proved in {took}. SAFE to put in place' if not bad and count and not only else f'{count-len(bad)} of {count} proved in {took}'+('. This was only a part' if only and not bad else f'. NOT SAFE: {len(bad)} to look at'),flush=True);sys.exit(1 if bad or not count else 0)
