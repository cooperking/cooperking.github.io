# Everything that has to be true before a new version takes the place of the one that is live. One command:
#   python3 maker/tests/changeover.py [OLD NEW] [all, or part of a proof's name [part of a saved quiz's name]]
# OLD and NEW: the version that is live and the one to put in place, each as a maker folder (site/, worker/ and build.py) or as a commit, a branch or a tag of the hub. Without them, the hub's tag live, fetched there and then, and the maker folder this is in, as it is now.
# It proves the parts that a file which differs between the two can touch: team/proof.json says which, and why. all: every part. With part of a name it does only that one, and never says SAFE.
# Each part is a program of its own, with its own service, pages, ports and storage. It builds both versions, starts the service, and changes it from the old version to the new one as putting it in place does. Two run at a time at most, each in a place of its own (place.py). A line is printed for each thing that is proved, and it ends with SAFE or NOT SAFE.
# What OLD did with the saved quizzes is kept in QUIZ_HALVES (/tmp/quiz-halves), under a name made from all that it depends on.
# QUIZ_PARTS=1: one part at a time, and not two. QUIZ_STOP=1: nothing more is begun once something isn't right. QUIZ_KIT: the folder with kit.py and wm/ (the one above maker/ if not given). SHOTS: where to put pictures, if anywhere
import atexit,difflib,functools,glob,hashlib,http.server,inspect,json,os,re,shutil,signal,subprocess,sys,tempfile,threading,time,traceback,urllib.parse,urllib.request as U
here=os.path.dirname(os.path.abspath(__file__));KIT=os.path.abspath(os.environ.get('QUIZ_KIT') or os.path.join(here,'../..'));sys.path[:0]=[KIT,os.path.join(here,'..'),os.path.join(here,'../team')]
import place,who;place.LATER=True
MADE=who.MADE
PART=os.environ.get('QUIZ_PART','');given=sys.argv[1:];sys.argv=sys.argv[:1];TOP=tempfile.mkdtemp(prefix='quiz-change-');atexit.register(shutil.rmtree,TOP,True);runs=[];bad=[];count=0
def ok(v,t,more=''):
    global count;count+=1;print('ok ' if v else 'NO ',t,'' if v else more,flush=True)
    if not v:bad.append(t)
    return v
SIGNALS=(signal.SIGTERM,signal.SIGINT)
def ends(*a):
    "The first one ends it, and the next ones don't disturb the tidying"
    for s in SIGNALS:signal.signal(s,signal.SIG_IGN)
    sys.exit(1)
for s in SIGNALS:signal.signal(s,ends)

# ---- The two versions
REPO=next((r for r in(os.path.realpath(os.path.join(here,'..')),place.TOP+'/hub.git') if os.path.isdir(r) and r in[os.path.realpath(x) for x in subprocess.run(['git','-C',r,'rev-parse','--absolute-git-dir','--show-toplevel'],capture_output=True,text=True).stdout.split('\n') if x]),None)
git=lambda *a,**k:subprocess.run(['git','-C',REPO or '/',*a],capture_output=True,**{'text':True,**k})
commit=lambda a:git('rev-parse','-q','--verify','--short',a+'^{commit}').stdout.strip() if REPO else ''
def files(d):
    "What a version is made of: {name: a sum of what is in it}"
    out={}
    for at,s,fs in os.walk(d):
        s[:]=[x for x in s if x not in('.git','.wrangler','node_modules','__pycache__')]
        for f in fs:p=os.path.join(at,f);out[os.path.relpath(p,d)]=hashlib.sha256(open(p,'rb').read()).hexdigest()
    return out
def version(a,to):
    "Puts one version into a folder, and says which it is"
    d=f'{TOP}/{to}'
    if os.path.isdir(a):shutil.copytree(a,d,ignore=shutil.ignore_patterns('.git','.wrangler','node_modules','__pycache__'));return a+(f" ({commit('HEAD')}{' with changes that aren’t committed' if git('status','--porcelain').stdout.strip() else ''})" if REPO==os.path.realpath(a) else '')
    os.makedirs(d);subprocess.run(['tar','x','-C',d],input=git('archive',a,text=False).stdout,check=True);return f'{a} ({commit(a)})'
if not PART and REPO:git('fetch','-q','-f','origin','refs/tags/live:refs/tags/live','+refs/heads/*:refs/remotes/origin/*')
if len(given)>1 and all(os.path.isdir(x) or commit(x) for x in given[:2]):OLD,NEW=given[:2];given=given[2:]
elif REPO:OLD,NEW='live',os.path.join(here,'..')
else:sys.exit('python3 maker/tests/changeover.py OLD NEW [all, or part of a proof’s name]')
only,which=[*given,'',''][:2]
if PART:OLD,NEW=os.path.abspath(OLD),os.path.abspath(NEW)
else:
    SAID=[version(os.path.abspath(OLD) if os.path.isdir(OLD) else OLD,'given/old'),version(os.path.abspath(NEW) if os.path.isdir(NEW) else NEW,'given/new')];OLD,NEW=TOP+'/given/old',TOP+'/given/new'
import kit
from back import back
from local import free,child
from playwright.sync_api import sync_playwright
import engine;engine.only_chromium('the long proof, which puts a phone to sleep by what only Chromium has')
API_,WEB_,LOOK_,DEPLOY_=free(4);API=kit.API=f'http://localhost:{API_}';WEB=f'http://localhost:{WEB_}';PAGES={v:f'{WEB}/{v}/quizzes/' for v in('old','new','live')};SHOTS=os.environ.get('SHOTS')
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
    first=lambda **k:{**quiz('Every idea of the first quiz',[Rn(1,'Cryptic towns',[Q('Capital of Italy','Rome',n='Seven hills'),Q('Capital of Ireland','Dublin')],late=True,show='theme',eg=[Q('Not a wet fish','Dry cod')]),Rn(2,'Food',[Q('Where is Paphos harbour?','Cyprus'),Q('Pasta sheets, mince and cheese?','Lasagne',p=2)],show='theme',ask='Name it',bonus=Q('Name the film','Casablanca',n='1942')),
      Rn(3,'One by one',[Q('Capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']),Q('Largest planet?','Jupiter')],eg=[Q('Smallest?','Mercury'),Q('Hottest?','Venus')]),Rn(4,'Rivers',[Q('Longest river in Wales?','Towy'),Q('Through Cardiff?','Taff')],show='theme')],**{**show,'theme':'christmas'}),**k}
    half=len(packs)//2
    return{
      'on paper, with the opening show, the interval, the pretend restart and the winners’ show':first(answers='paper'),
      'the same on phones':first(),
      'two quizmasters':first(title='Two quizmasters',theme='winter'),
      'every kind of question, the first half':quiz('Kinds one',[Rn(i+1,p,pack(p)) for i,p in enumerate(packs[:half])],after=0),
      'every kind of question, the rest, each answer straight after':quiz('Kinds two',[Rn(i+1,p,pack(p),rules={'now':True}) for i,p in enumerate(packs[half:])],after=0),
      'speed, bets, knocked out, points lost, jokers, everyone for themselves, a look of its own':quiz('Rules',[Rn(1,'Fast',three(),rules={'secs':30,'speed':True,'pts':2}),Rn(2,'Bets',three(),rules={'stake':True}),Rn(3,'Out',three(),rules={'out':True}),Rn(4,'Now',three(),rules={'now':True,'minus':1}),Rn(5,'Late mixed',[*pack('hownum'),*pack('order'),Q('Text?','Yes')],late=True)],after=1,joker=True,sides='people',chat=False,win={'on':True},look={'name':'Ours','base':'#223355','accent':'#ffcc00','scenery':'party','lettering':'round'}),
      'a running order of its own, with messages':quiz('Own order',[Rn(1,'One',three(),show='theme'),Rn(2,'Two',[*pack('share'),*pack('tf',2)],bonus=pack('hownum')[0]),Rn(3,'Three',three(),show='theme',late=True)],theme='space',win={'on':True},order=[{'k':'note','id':'nn1','p':'Welcome','h':'Hello','secs':0},{'k':'round','id':'rnd00003'},{'k':'round','id':'rnd00001'},{'k':'interval','id':'iv1','title':'Tea','mins':2,'lines':['Back?'],'pic':'tea'},{'k':'round','id':'rnd00002'},{'k':'answers','ids':['rnd00002','rnd00001']},{'k':'scores'},{'k':'note','id':'nn2','p':'Nearly','h':'There','secs':5},{'k':'answers','ids':['rnd00003']},{'k':'scores'},{'k':'win'}]),
      'two teams and nobody else: votes, the closest number, last one standing, a buzzer and the winners, the scores a secret until the end':quiz('Two teams',[Rn(1,'Votes',[q for p in('bluff','likely','wyr','fib') for q in pack(p)]),Rn(2,'Closest',[*pack('hownum',2),*pack('odd')]),Rn(3,'Out',three(),rules={'out':True}),Rn(4,'Buzz',[*pack('fingers'),*pack('share')])],after=0,win={'on':True},scores='end')}

# ---- A stand-in for the mailer, which keeps what it is sent
MAIL=[]
class Mailer(http.server.BaseHTTPRequestHandler):
    def do_POST(s):MAIL.append(json.loads(s.rfile.read(int(s.headers['content-length']))));s.send_response(200);s.end_headers();s.wfile.write(b'{"ok":true}')
    def log_message(s,*a):pass
class Server(http.server.ThreadingHTTPServer):
    "Says nothing when a page was closed before it had everything"
    def handle_error(s,*a):
        if not isinstance(sys.exc_info()[1],(BrokenPipeError,ConnectionResetError)):super().handle_error(*a)
post=Server(('localhost',0),Mailer);threading.Thread(target=post.serve_forever,daemon=True).start()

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
    threading.Thread(target=Server(('localhost',WEB_),functools.partial(Pages,directory=TOP+'/web')).serve_forever,daemon=True).start()
up=None
def stop():
    global up
    if up:
        try:os.killpg(up.pid,signal.SIGTERM);up.wait(20)
        except Exception:pass
        up=None;time.sleep(.3)
def serve(v,fresh=False):
    "Puts one version of the service in place, with what the one before stored unless fresh"
    global up;stop();w=TOP+'/run/worker';keep=TOP+'/state'
    if fresh:shutil.rmtree(keep,ignore_errors=True)
    shutil.rmtree(TOP+'/run',ignore_errors=True);shutil.copytree(f'{TOP}/src/{v}/worker',w);shutil.copytree(f'{TOP}/src/{v}/site',TOP+'/run/site');post_=os.path.exists(f'{TOP}/src/{v}/tests/posted.js')
    if post_:shutil.copytree(f'{TOP}/src/{v}/tests',TOP+'/run/tests')
    os.symlink(os.path.realpath(KIT+'/wm/node_modules'),w+'/node_modules')
    open(w+'/.dev.vars','w').write(f'MAILER_URL=http://localhost:{post.server_port}\nMAILER_KEY=testkey\n')
    up=subprocess.Popen([w+'/node_modules/.bin/wrangler','dev',*(['../tests/posted.js','--config','wrangler.toml'] if post_ else []),'--port',str(API_),'--inspector-port',str(LOOK_),'--local','--persist-to',keep],cwd=w,stdout=open(TOP+'/service.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env={**os.environ,'CI':'1','WRANGLER_SEND_METRICS':'false'})
    for _ in range(1200):
        time.sleep(.1)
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
# ---- Pages
# who: the token of someone signed in. mine: the quizzes this browser has the keys of. beside: a page whose browser this is another tab of
# The saved quizzes are played and edited on pages that ask for little movement, as what they compare is what is sent and stored. Every other part has the movement that people have
def opened(b,url,w=1280,h=800,who=None,tv=False,mine=None,beside=None,seen=False):
    c=beside.context if beside else b.new_context(viewport={'width':w,'height':h},**({'reduced_motion':'reduce'} if PART.startswith(('run-','edit')) else {}),**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1'} if tv else {}));c.route(re.compile(r'fonts\.g(oogleapis|static)|quiz-live\.cooper'),lambda r:r.abort())
    if who:c.add_init_script("try{if(!localStorage.once){localStorage.once=1;localStorage.setItem('quiz-who',%s);localStorage.setItem('quiz-maker-mine',%s)}}catch{}"%(json.dumps(who),json.dumps(json.dumps(mine or []))))
    if seen:c.add_init_script(SEEN)
    x=c.new_page()
    if beside:x.set_viewport_size({'width':w,'height':h})
    x.set_default_timeout(60000);x.on('pageerror',lambda e:'A page from before' in str(e) or ok(False,'no page has an error',f'{url[-60:]}: {str(e)[:200]}'));x.on('dialog',lambda d:d.accept());x.goto(url,wait_until='load',timeout=90000);ready(x);return x
def ready(x):
    "Waits until a page shows what it is for: something to press or to read, and for the controls and the editor the quiz itself"
    x.wait_for_function("()=>{const b=document.body,now=document.querySelector('#now'),r=/edit\\.html/.test(location.pathname)&&document.querySelector('#rounds');return b&&b.innerText.trim().length>20&&(!now||!!now.textContent)&&(!r||!!r.querySelector('[data-at]')||b.innerText.length>200)}",timeout=30000);x.wait_for_timeout(250)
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
def calm(run):
    "Waits until controls opened with seen have acted on whatever was pressed, sent or heard last"
    try:run.wait_for_function('()=>window.SEEN?.calm',timeout=8000)
    except Exception as e:
        if 'Timeout' not in str(e):raise
def onward(run):
    "Presses what a quizmaster would press next. False at the end"
    for _ in range(12):
        c=run.locator('.chk [data-mk]:visible')
        if not c.count():break
        c.nth(1).click();run.wait_for_timeout(60)
    if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click();calm(run);return True
    if run.locator('#next').is_disabled() or run.locator('#next').is_hidden() or run.locator('#next').inner_text().strip()==LAST:return False
    run.click('#next');calm(run);return True
# Every page of the controls keeps count of what its link sends and hears. SEEN.last: the screen it has sent last, at: when. ans: the answers it has heard. buzz: how many buzzers. calm: nothing has been pressed, sent or heard for as long as the controls take to act on it
SEEN="""(()=>{if(window.SEEN)return;const S=window.SEEN={last:'',at:0,ans:{},buzz:0,calm:false};let t,till=0;const stir=ms=>{S.calm=false;clearTimeout(t);t=setTimeout(()=>{S.calm=true},Math.max(ms,till-performance.now()))};stir(270);
addEventListener('click',()=>{till=performance.now()+470;stir(470)},true);const W=window.WebSocket;window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{if(e.data==='pong')return;let m={};try{m=JSON.parse(e.data)}catch{}const has=(t,r,q,w)=>{S.ans[t+'/'+r+'/'+q]=w};if(m.ans)has(m.ans.team,m.ans.r,m.ans.q,m.ans.t);if(m.host)for(const t in m.answers||{})for(const r in m.answers[t])for(const q in m.answers[t][r])has(t,r,q,m.answers[t][r][q]);if(m.buzz)S.buzz++;stir(270)})}
send(x){if(x!=='ping'){if(typeof x==='string'&&x.startsWith('{"frame"')){S.last=x;S.at=Date.now()}stir(270)}super.send(x)}}})()"""
# What tells one screen from another, for knowing that the last one sent has come: also what can be answered on it, by whom, and whose turn it is, as one can follow another with nothing else changed
CORE="f=>f?JSON.stringify([f.k,f.rid,f.i,f.t,f.h,f.p,f.phase,f.stage,!!f.ans,(f.items||[]).length,(f.items||[]).filter(x=>x.a).length,(f.open||[]).map(o=>[o.id,o.k,o.only,o.to]),f.act?.team,f.act?.s,f.buzz?.on]):''"
# Three teams that join one after another, or as many as MANY says. When all of them have a screen they answer whatever can be answered on it, and vote for the same things whatever order they come in, the same way every time: Reds first, Blues once the service has all of theirs and GAP ms have gone by, then Greens
# FRAMES: every screen that arrives. DUE: whether they are still doing something, or have sent something and not been told of it. SAID: what the service has taken
GAP=120
BOTS="""([url,z,GAP,MANY])=>{const core="""+CORE+""",say={};{const r=Math.random;for(const R of z.rounds)for(const q of [...R.q,R.bonus].filter(x=>x?.y))for(const n of [0,1,2]){let s=n*31+7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const k=QZ.kindOf(q);let v='';try{v=k.pretend?k.pretend(q,n===0):k.pretendUp?k.pretendUp(q):''}catch{}say[q.y+'|'+(q.t||'')+'|'+n]=say[q.y+'|'+n]=v||''}Math.random=r}
window.FRAMES=[];window.TEAMS={};window.SHUT=0;window.SAID={};window.BUZZED=0;const N=['Reds','Blues','Greens'].slice(0,MANY),L=[];window.LAST=N.map(()=>'');const nap=ms=>new Promise(r=>setTimeout(r,ms));let busy=false,next=null,wait=0,buzzing=0;Object.defineProperty(window,'DUE',{get:()=>+(busy||!!next||!!wait||buzzing>0)});
const words=(ti,f)=>{const l=[];for(const o of f.open||[])for(let q=o.only??0;q<(o.only===undefined?o.k:o.only+1);q++){const id=o.id+'/'+q;if(q<0||L[ti].done[id])continue;let t='';const x=o.d?.[q],m=o.o?.[q];
if(o.id==='joker')t=ti?'':f.rid||'';else if(/^s-/.test(o.id))t=String(1+ti);else if(/^v-/.test(o.id)){const w=x=>JSON.stringify({...x,k:0})+x.k,g=[...(f.v?.l||[])].sort((a,b)=>w(a)<w(b)?-1:1);t=String(g.length?g[(ti+1)%g.length].k:'0')}else if(m)t=m[(ti+q)%m.length];else if(x?.y)t=say[x.y+'|'+(f.t||'')+'|'+ti]??say[x.y+'|'+ti]??'word '+ti;else t=['Rome','Jupiter','idea '+ti][ti];if(t)l.push([id,{r:o.id,q,t}])}return l};
const answer=async()=>{if(busy)return;busy=true;while(next){const f=next;next=null;for(let ti=0;ti<MANY;ti++){let had=false;for(const [id,ans] of words(ti,f)){L[ti].done[id]=1;had=true;await new Promise(go=>{L[ti].told[id]=go;L[ti].w.send(JSON.stringify({ans}))})}if(had&&ti<MANY-1)await nap(GAP)}}busy=false};
const join=ti=>{const n=N[ti];if(!n)return;const w=new WebSocket(url),b=L[ti]={w,done:{},told:{}};let mine='';w.onopen=()=>w.send(JSON.stringify({join:{n}}));w.onclose=()=>{window.SHUT++};setInterval(()=>{if(w.readyState===1)w.send('ping')},20000);
const told=(m,took)=>{const id=m.r+'/'+m.q;if(!b.told[id])return;if(took)SAID[mine+'/'+id]=m.t;b.told[id]();delete b.told[id]};
w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.team){const first=!mine;mine=m.team.id;TEAMS[mine]=n;if(first)join(ti+1)}if(m.kept)told(m.kept,true);if(m.shut)told(m.shut);if(m.ans)told(m.ans);if(!ti&&m.buzz)BUZZED++;if(ti===1&&(m.buzz||m.nobuzz))buzzing=0;if(!ti&&m.frame)FRAMES.push(m.frame);if(m.buzzer?.on&&ti===1){buzzing++;setTimeout(()=>w.send(JSON.stringify({buzz:m.buzzer.id})),150)}
if(m.frame){LAST[ti]=core(m.frame);if(L.length===MANY&&LAST.every(x=>x===LAST[ti])){clearTimeout(wait);const f=m.frame;wait=setTimeout(()=>{wait=0;next=f;answer()},80)}}}};join(0)}"""
# Who has each question right, by what each team said and what the quizmaster marked by hand: {round/question: [names]}. The quiz's own code marks what was said, as nothing else knows every kind; what is counted and named from those marks is what the proof looks at
RIGHT="""([z,marks])=>{const o={};for(const r of z.rounds)for(const [rid,l] of [[r.id,r.q],...(r.bonus?[['b-'+r.id,[r.bonus]]]:[])])l.forEach((q,i)=>{const e=Object.keys(TEAMS).map((id,k)=>({id,n:TEAMS[id],v:SAID[id+'/'+rid+'/'+i],at:1000*(k+1)})).filter(e=>e.v!==undefined);if(!e.length)return;let m={};try{m=q.y?QZ.marks(q,e,[]):Object.fromEntries(e.map(x=>[x.id,q.o?+(x.v===q.a):QZ.typed.matches(x.v,q.a,q.t)]))}catch{return}
o[rid+'/'+i]=e.filter(x=>(marks[x.id]?.[rid]?.[i]??m[x.id])>=1).map(x=>x.n)});return o}"""
# What the page of robots and the controls say of themselves
THEY="()=>({due:DUE,last:LAST,said:SAID,buzz:BUZZED})"
CONTROLS="""()=>{const core="""+CORE+""",n=document.querySelector('#next');let f='';try{f=core(JSON.parse(SEEN.last).frame)}catch{}return{last:f,at:SEEN.at,ans:SEEN.ans,buzz:SEEN.buzz,calm:SEEN.calm,now:document.querySelector('#now').textContent,next:n.textContent.trim(),off:n.hidden||n.disabled||document.body.classList.contains('waiting'),dlg:!!document.querySelector('#dlg[open]'),marks:[...document.querySelectorAll('.chk [data-mk]')].filter(e=>e.offsetParent).length}}"""
def play(b,v,name,z,who):
    "A whole quiz on one version's pages: what the quizmaster saw at each step, every screen sent, and the points. It gives way whenever it waits, so that several can be played at once"
    kit.SAMPLE.clear();code,key=kit.newquiz(**z);runs_=[]
    if name=='two quizmasters':
        m=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key)[1]['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00003','to':m['id']},key);runs_=[m['key']]
    c=[]
    for k in(key,*runs_):c.append(opened(b,PAGES[v]+f'run.html#{code}-{k}',who=who,seen=True));yield
    p=opened(b,PAGES[v]+'#'+code,390,844);many=2 if name.startswith('two teams') else 3;p.evaluate(BOTS,[API.replace('http','ws')+'/live/'+code,z,GAP,many]);p.wait_for_function('n=>Object.keys(TEAMS).length===n',arg=many);many==2 or enter(p,'Visitors');tv=opened(b,PAGES[v]+'#'+code,960,540,tv=True) if SHOTS else None;steps=[];late=[]
    if tv:watch(tv)
    yield
    def settled():
        "Waits until every screen, answer and buzzer is where it was going and the controls have acted on it. Gives what each of the controls says"
        began=time.time()
        while True:
            l=[x.evaluate(CONTROLS) for x in c];q=p.evaluate(THEY);new=max(l,key=lambda x:x['at']);heard={k:t for x in l for k,t in x['ans'].items()};why=[w for w,t in(('the controls are busy',not all(x['calm'] for x in l)),('the teams are answering',q['due']),('a screen hasn’t come',len(set(q['last']))>1 or new['last'] and q['last'][0]!=new['last']),('an answer hasn’t come',any(heard.get(k)!=t for k,t in q['said'].items())),('a buzzer hasn’t come',max(x['buzz'] for x in l)<q['buzz'])) if t]
            if not why:return l
            if time.time()-began>20:late.append(f"{new['now']}: {why}");return l
            yield
    for n in range(160):
        for _ in range(8):
            l=yield from settled();i=next((i for i,s in enumerate(l) if not s['off']),None)
            if i is not None:break
            t=time.time()+.4
            while time.time()<t:yield
        if i is None:break
        s,x=l[i],c[i]
        if not s['dlg']:steps.append([s['now'],s['next']])
        if SHOTS:
            for w,y in(('controls',x),('phone',p),('television',tv)):y.screenshot(path=f"{SHOTS}/{re.sub('[^a-z]+','-',name.lower())[:30]}-{n:03}-{w}-{v}.jpg",type='jpeg',quality=60)
        for _ in range(12):
            if not s['marks']:break
            x.locator('.chk [data-mk]:visible').nth(1).click();yield;s=x.evaluate(CONTROLS)
        if s['dlg']:x.locator('#dlg .acts button').last.click()
        elif s['off'] or s['next']==LAST:break
        else:x.click('#next')
        yield
    o=call('GET','/api/quiz?code='+code,None,key)[1];teams={**((o.get('sync') or {}).get('tn') or {}),**p.evaluate('()=>TEAMS')};pts={r:{teams.get(t,t):n for t,n in l.items()} for r,l in ((o.get('sync') or {}).get('pts') or {}).items()};out={'right':p.evaluate(RIGHT,[z,(o.get('sync') or {}).get('marks') or {}]),'steps':steps,'frames':p.evaluate('()=>FRAMES'),'pts':pts,'said':{teams.get(k.split('/',1)[0],k)+'/'+k.split('/',1)[1]:t for k,t in p.evaluate('()=>SAID').items()},'shut':p.evaluate('()=>SHUT'),'teams':teams,'end':steps[-1][0] if steps else '','late':late}
    for x in(*c,p,*([tv] if tv else [])):x.context.close()
    return out
def all_(l,most):
    "Plays several quizzes, so many of them at once. l: {name: what play() gives}. Gives {name: what came of it}"
    l=dict(l);on={};got={}
    while l or on:
        while l and len(on)<most:n=next(iter(l));on[n]=l.pop(n)
        for n in list(on):
            try:next(on[n])
            except StopIteration as e:got[n]=e.value;del on[n]
        time.sleep(.01)
    return got

# ---- What may differ between the screens the two versions send. Anything else is a difference to look at
WHY={'c':'the colours of the new look','cfg.rounds.c':'the colours of the new look','whole':'that everybody’s answer is in, for the chord','sofar':'how far the quiz has got, for somebody who joins late'}
# For the one release that gives the first step of the controls a new name: {(its name before, its button): (its name now, its button)}. Only the first step, and only from the version before to this one
FIRST={('Holding page','Start the quiz'):('Before you start','Start the quiz')}
SAME=re.compile(r'^(at|end|play|timer\..*|buzz\.id|got\.ms|v_|win_)$')
def plain(f,teams):
    "A screen without what is made anew for every quiz: a team's name where its id was, and the things there are votes for in the order of what they say and not of the draw, without the ids that come from the teams' and the quiz's. votes: how many each had, in the order they were shown in"
    t=json.dumps(f,ensure_ascii=False)
    for i,n in teams.items():t=t.replace(json.dumps(i),json.dumps('team '+n))
    f=json.loads(t);bare=lambda x:json.dumps({a:b for a,b in x.items() if a!='k'},sort_keys=True,ensure_ascii=False)
    for k in('v','r'):
        for m in('l','b'):
            l=(f.get(k) or {}).get(m) if isinstance(f.get(k),dict) else None
            if isinstance(l,list) and l and all(isinstance(x,dict) for x in l):f[k][m]=[{a:b for a,b in x.items() if a!='k'} for x in sorted(l,key=bare)];f[k][m+' votes']=[x.get('votes') for x in l];f[k][m+' ids']=len({str(x.get('k')) for x in l})
    return f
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
def untrue(o,z):
    "Screens that say who got it, or how many, and are wrong: before the answer, a name in a quiz that keeps its scores a secret or has none, a name that isn't one of those who have it right, one that is missing, or a number that isn't how many they are, a quickest who isn't the first of the names, or how many got an ordinary question where the scores are a secret"
    out=[]
    for f in o['frames']:
        g=f.get('got')
        if not g:continue
        k=f"{f.get('rid')}/{f.get('i')}";right=o['right'].get(k);who=g.get('who')
        why='before the answer' if not f.get('ans') else 'a name, though the scores are a secret' if who and z.get('scores') in('end','never') else 'nothing is known of it' if right is None else 'the wrong names' if who is not None and sorted(who)!=sorted(right) else 'the wrong number' if g.get('n')!=len(right) else 'more than there are' if not len(right)<=g.get('of',0)<=len(o['teams']) else 'the wrong first' if g.get('first') and (g['first'] not in right or who and g['first']!=who[0]) else 'how many got an ordinary question, though the scores are a secret' if not f.get('y') and z.get('scores') in('end','never') else ''
        if why:out.append((why,k,f.get('t'),{a:g.get(a) for a in('n','of','who','first')},right))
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

# (its short name, its name, what it does), the longest first
PROOFS=[]
def proof(id,name):return lambda f:PROOFS.append((id,name,f)) or f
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
    def sign(x):x.fill('#em',who);x.press('#em','Enter');x.wait_for_selector('#kc',state='visible');x.fill('#kc',mailed(who));x.press('#kc','Enter')
    def see(url,test,what,w=None,after=None):
        x=opened(b,P+url,who=w)
        if after:after(x)
        def seen():
            # A page that is going on to another has nothing to read for a moment
            try:return test(x)
            except Exception as e:
                if 'context was destroyed' in str(e):return False
                raise
        for _ in range(120):
            # Twice, half a second apart: it is there to stay
            if seen():
                x.wait_for_timeout(500)
                if seen():break
            x.wait_for_timeout(100)
        ok(seen(),f'{label}: {what}',f'{x.url} {says(x)[:120]!r}');x.context.close()
    see('#'+code,lambda x:x.locator('#in:visible').count()==1,'a players’ link opens the quiz');see(f'quizmasters.html#{code}-{key}',lambda x:z['title'] in says(x),'a quizmaster’s link shows the quiz to someone signed in',t);see(f'quizmasters.html#{code}-{key}',lambda x:z['title'] in says(x),'and to someone who signs in first',None,sign)
    see(f"quizmasters.html#{code}-{m['key']}",lambda x:x.evaluate("()=>!!localStorage.getItem('quiz-who')"),'another quizmaster’s link signs them in');i=call('POST','/api/invite',{'page':P+'quizmasters.html'},t)[1].get('link','#');see('quizmasters.html#'+i.split('#')[1],lambda x:x.evaluate("()=>!!localStorage.getItem('quiz-who')"),'an invitation signs someone in')
    for to in('run','edit'):see(f'quizmasters.html?to={to}#{code}-{key}',lambda x:f'{to}.html' in x.url,f'?to={to} goes on to where it says',t)
    see(f'run.html#{code}-{key}',lambda x:'run.html' in x.url and x.locator('#next').is_visible(),'the controls come back after signing in',None,sign);see('quizmasters.html?copy='+code,lambda x:'opy' in says(x),'?copy= opens',t)
    see(f'edit.html#{code}-{key}',lambda x:x.locator('#rounds [data-at]').count()==len(z['rounds']),'the editor opens',t);see('check.html',lambda x:'You can play' in says(x) or 'You’re ready to play' in says(x),'the page that checks a connection says so');see('owner.html',lambda x:'owner’s link' in says(x),'the owner’s page asks for its link');see('',lambda x:len(says(x))>40,'the front page without a code')
# The first words of the screen a page shows, without spaces and without the labels that only wide screens have
def like(a,b):
    "The same words. A tab from before the new look also has the numbers of questions and the letters of choices"
    if a==b:return True
    m,n=[re.sub(r'(.)\1+',r'\1',re.sub(r'\d','',t)) for t in(a,b)];k=min(len(m),len(n));return k>8 and m[:k]==n[:k]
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
        s.b,s.label,s.z=b,label,z;s.t,_=token();kit.SAMPLE.clear();s.code,s.key=kit.newquiz(**z);L=PAGES['live'];s.run=opened(b,L+f'run.html#{s.code}-{s.key}',seen=True,who=s.t,mine=[{'code':s.code,'key':s.key,'title':z['title']}]);s.edit=opened(b,L+f'edit.html#{s.code}-{s.key}',beside=s.run);u,_=token();kit.SAMPLE.clear();c,k=kit.newquiz(**quiz('Another',[Rn(1,'One',three())]));s.P={'Reds':opened(b,L+'#'+s.code,390,844,beside=s.run),'Blues':opened(b,L+'#'+s.code,390,844,who=u,mine=[{'code':c,'key':k,'title':'Another'}]),'Greens':opened(b,L+'#'+s.code,390,844)};s.away={};s.said={};s.had={}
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
            s.run.wait_for_timeout(100);calm(s.run)
            if not onward(s.run):return False
        return True
    def together(s,t):
        "Every phone and the television show what the quizmaster's page says they do"
        for n,p in [*s.P.items(),('the television',s.tv)]:
            if n in s.away:continue
            a=b=''
            for _ in range(60):
                a,b=p.evaluate(f"()=>({TOPLINE})(document)"),s.run.evaluate(f"()=>({TOPLINE})(document.querySelector('#pv iframe').contentWindow.document)")
                if like(a,b) and a:break
                p.wait_for_timeout(300 if _ else 100)
            ok(like(a,b) and a,f'{s.label}, {t}: {n} sees what the quizmaster shows',f'{a!r} {b!r}')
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
        x=s.run if n=='run' else s.P[n];x.reload(wait_until='load');ready(x)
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

@proof('deploy','the service changes: stored quizzes, open links, sign-ins and every address')
def service(b):
    r=subprocess.run(['node',f'{NEW}/tests/deploy.mjs'],env={**os.environ,'QUIZ_OLD':OLD+'/worker/worker.js','QUIZ_KIT':KIT,'QUIZ_PORT':str(DEPLOY_)},capture_output=True,text=True,timeout=1200);l=re.split(r'(?m)^(?=ok  |NO  )',r.stdout)[1:]
    for x in l:t,_,why=x[4:].partition('\n');ok(x[:3]=='ok ',t,'\n'+why.rstrip()[:900])
    if r.returncode or not l:ok(any(x[:3]=='NO ' for x in l),'deploy.mjs comes to its end','\n'+(r.stdout+r.stderr)[-600:])
@proof('links-pages','new pages with the service that is live')
def a_(b):serve('old',fresh=True);links(b,'new','new pages, live service')
@proof('links-service','the live pages with the new service')
def b_(b):serve('old',fresh=True);serve('new');links(b,'old','live pages, new service')
@proof('links-both','new pages with the new service')
def c_(b):serve('new',fresh=True);links(b,'new','new pages, new service')
RULES='speed, bets, knocked out, points lost, jokers, everyone for themselves, a look of its own'
@proof('kept','a page kept by the browser from before, with the new files')
def k_(b):
    global KEPT
    serve('old',fresh=True);put('new');scripts=lambda n:re.findall(r'<script src="([\w-]+\.js)',open(f'{TOP}/web/old/quizzes/{n}.html',encoding='utf-8').read());every={x for n in('index','run','edit','quizmasters') for x in scripts(n)};last={s for n in('index','run','edit','quizmasters') for s in scripts(n)[-1:]}|{'play.js','screens.js'}
    try:
        for label,some in(('a kept page, all else new',()),('a kept page and its first scripts',{'screens.js','sounds.js','effects.js'}),('a kept page and most of its scripts',every-last)):KEPT={'some':some,'always':False};links(b,'live',label)
        # Somebody in the middle of a quiz, whose phone is reloaded in those ten minutes
        KEPT=None;put('old');t,_=token();kit.SAMPLE.clear();code,key=kit.newquiz(**quiz('Kept',[Rn(1,'Rivers',[Q('One?','A'),Q('Two?','B')])],after=0));run=opened(b,PAGES['live']+f'run.html#{code}-{key}',seen=True,who=t);x=opened(b,PAGES['live']+'#'+code,390,844);enter(x,'Reds')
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
@proof('service-first','the service changes first, in the middle of a quiz')
def d_(b):
    serve('old',fresh=True);put('old');s=Night(b,'service first',quizzes()['the same on phones']);s.begin();s.together('before');had=s.points();s.sleep('Greens');s.on(1)
    serve('new');ok(call('GET','/api/exists?code='+s.code)[1].get('exists'),'service first: the code is still known');s.together('live tabs, new service');s.kept('after the service changed');s.on(4);s.together('and they go on')
    put('new');s.on(1);s.together('new pages at the address, live tabs still open');s.change('Written in a tab from before');s.reload('Reds');s.on(2);s.together('one new phone');s.wake('Greens');s.together('a phone that slept through both');s.kept('after both have changed');s.reload('run');s.on(3);s.together('new controls');s.reload('Blues');s.together('new phones')
    ok(all(s.points().get(r)==l for r,l in had.items()),'service first: no points are lost or changed by it',f'{had} {s.points()}');s.end()
@proof('pages-first','the pages change first, in the middle of a quiz')
def e_(b):
    serve('old',fresh=True);put('old');s=Night(b,'pages first',quizzes()[RULES]);s.begin();s.together('before');s.sleep('Greens');put('new');s.on(1);s.together('new pages at the address, live tabs still open');s.reload('Reds');s.together('one new phone, live service');s.on(4);s.reload('run');s.together('new controls, live service');s.on(4);s.change('Written in a tab from before');s.reload('Blues');s.on(2);s.kept('before the service changes');had=s.points()
    serve('new');s.together('the service catches up');s.wake('Greens');s.together('a phone that slept through both');s.kept('after both have changed');ok(all(s.points().get(r)==l for r,l in had.items()),'pages first: no points are lost or changed by it',f'{had} {s.points()}');s.end()
@proof('back','going back: the new version is withdrawn in the middle of a quiz, and comes again')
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
def friends_on():
    "Games with friends and leagues are there once the owner has turned them on"
    call('POST','/api/owner/friends',{'on':True},json.load(open('/home/claude/maker-secrets.json')).get('owner'))
def there_and_back(l):
    "Everything that can happen to what is under way, one after another, on pages that stay open and on pages that are loaded again. l gives those pages. Each time it stops, so that something can be done there"
    def again():
        for x,n in l():
            x.reload(wait_until='domcontentloaded');x.wait_for_timeout(1500)
            if n:enter(x,n)
    yield'before'
    serve('new');yield'the new service, with pages from before'
    put('new');yield'new pages at the address, with tabs from before';again();yield'the new pages'
    serve('back');put('old');yield'the version before is in place again, with tabs of the new one';again();yield'and its pages'
    serve('new');put('new');yield'the new version again, with tabs from before';again();yield'and its pages at last'
@proof('friends','a game with friends under way while both change, when the new version is withdrawn, and when it comes again')
def l_(b):
    serve('old',fresh=True);put('old');friends_on();L=PAGES['live'];a=opened(b,L+'friends.html',390,844);a.wait_for_selector('.fp-q label',state='visible');a.fill('#name','Ann');a.locator('.fp-q label:has(input[value=mix])').click(force=True);a.locator('.fp-n label').last.click(force=True);a.click('#get',force=True);a.wait_for_selector('#hold [data-f=start]');code=a.url.split('#')[1];d=opened(b,L+'#'+code,390,844);enter(d,'Bob');d.wait_for_timeout(600);a.bring_to_front();a.click('[data-f=start]',force=True);tabs=[(a,'Ann'),(d,'Bob')]
    BAR="()=>document.querySelector('#f-bar')?.className.split(' ')[0]||''";TAB="()=>[...document.querySelectorAll('.f-tab>*')].map(e=>e.innerText.replace(/\\s+/g,' ').trim()).filter(Boolean).map(t=>[t[0],(/ ([\\d.½]+)(?: \\+[\\d.½]+)?$/.exec(t)||[])[1]||'']).sort()";AT="()=>(document.querySelector('#rn')?.textContent||'')+'|'+(document.querySelector('#root h2')?.innerText||'')"
    def question():
        "One question, from its being asked to its scores, on both phones"
        until=time.time()+120;done=set();began=False
        while time.time()<until:
            s=a.evaluate(BAR)
            if a.evaluate("document.body.classList.contains('f-end')"):return'the game is over'
            if s=='told' and began:return''
            if s=='ask':
                began=True
                for x,n in tabs:
                    k=n+x.evaluate(AT)+str(x.locator('.y-lines').count())
                    if k in done:continue
                    x.bring_to_front();x.wait_for_timeout(200);f=x.locator('#sheet input:not([type=range]):visible');l=x.locator(':is(.y-lines button,.choose button,.yin button):visible:not(:disabled)')
                    if f.count():f.first.fill('a wizard '+n);x.keyboard.press('Enter')
                    elif l.count():l.nth(len(done)%l.count()).click(force=True)
                    else:continue
                    done.add(k);x.wait_for_timeout(300);m=x.locator('[data-f=done]:visible')
                    if m.count():m.first.click(force=True)
            else:
                for x,_ in tabs:
                    m=x.locator('[data-f=next]:visible:not(:disabled)')
                    if m.count():x.bring_to_front();m.first.click(force=True);x.wait_for_timeout(200)
            a.wait_for_timeout(250)
        return'it stood still, at '+a.evaluate(BAR)
    had={};num=lambda t:float(t.replace('½','.5')) if re.fullmatch(r'[\d.]*½?',t) and t else -1
    for t in there_and_back(lambda:tabs):
        why=question();a.wait_for_timeout(1200);p,q=a.evaluate(TAB),d.evaluate(TAB);now={n:num(v) for n,v in p};ok(not why and p==q and len(now)==2 and min(now.values())>=0,f'a game with friends, {t}: a question is asked, answered and scored on both phones, with the same scores',f'{why} {p} {q} {a.evaluate(AT)!r}');ok(all(now.get(n,-1)>=v for n,v in had.items()),f'a game with friends, {t}: nobody has lost a point',f'{had}, and then {now}');had=now
    ok(sum(had.values())>0,'a game with friends: there were points to lose',str(had))
    for x,_ in tabs:x.context.close()
@proof('league','a league under way while both change, when the new version is withdrawn, and when it comes again')
def m_(b):
    serve('old',fresh=True);put('old');friends_on();os.environ.setdefault('LEAGUE_PORT','1');import people;L=PAGES['live'];c=[]
    def person(url):x=opened(b,L+url,390,844);x.context.grant_permissions(['clipboard-read','clipboard-write']);x.evaluate('navigator.share=undefined');c.append(x);return x
    def fresh(x):
        "The first page, which asks the service again as it opens"
        x.evaluate("localStorage.removeItem('quiz-solo-league-at')");x.goto(L+'solo.html');x.wait_for_selector('.a-more')
    def names(x):
        "Who is in the league, and what each has scored today, as this phone has it once it has asked again. Scores are there on the phone of whoever has played"
        fresh(x);x.wait_for_selector('.a-leagues');x.wait_for_timeout(1500);v=json.loads(x.evaluate("localStorage.getItem('quiz-solo-leagues')")or'[]');v=next((z['v'] for z in v if (z.get('v') or {}).get('p')),{'p':[]});return sorted(p[1] for p in v['p']),{p[1]:v['got'][p[0]]['s'] for p in v['p'] if p[0] in(v.get('got') or {})}
    a=person('solo.html');a.wait_for_selector('.a-more');a.click('[data-l=start]');a.fill('.a-dlg input','Ann');a.click('.a-dlg [type=submit]');a.wait_for_selector('.a-dlg [data-all]');a.click('.a-dlg [data-all]');link=a.input_value('.a-dlg textarea').split()[-1];a.click('.a-dlg [data-close]');a.wait_for_selector('.l-fam');who_=['Ann'];num=lambda t:2*float(t.replace('½','.5'))
    def plays(x,n):
        "Plays today's quiz. What is on the screen at its end is what everybody has to see from then on"
        x.goto('about:blank');x.goto(L+'solo.html#play=today');scored[n]=num(people.play(x,WRONG[n]));x.wait_for_timeout(800)
    scored={};WRONG={'Ann':(1,2),'Bea':(3,),'Eve':(0,4,5),'Gus':()};plays(a,'Ann')
    for i,t in enumerate(there_and_back(lambda:[])):
        # Somebody else comes in each time: asked for, let in, and seen by everybody
        n=['Bea','Cat','Dan','Eve','Fay','Gus','Hal','Ida'][i];x=person('solo.html');x.goto('about:blank');x.goto(link if link.startswith('http') else L+link);x.wait_for_selector('.l-join');x.fill('.l-join input',n);x.click('.l-join .solid');x.wait_for_timeout(1500)
        if n in WRONG:plays(x,n)
        fresh(a);y=a.locator('.l-ask .solid')
        try:y.first.wait_for(timeout=15000);y.first.click();y.first.wait_for(state='detached',timeout=15000);a.wait_for_timeout(500)
        except Exception as e:print('  ',f'{n} didn’t come to be asked about: {str(e)[:120]}',flush=True)
        # Whoever is let in brings what they played meanwhile when their own page asks again, so that one looks first
        who_.append(n);newest=names(x);l=names(a),names(c[1]),newest;ok(all(z[0]==sorted(who_) for z in l),f'a league, {t}: {n} asks, is let in, and all have the same people',f'{[z[0] for z in l]} should be {sorted(who_)}');ok(all(z[1]==scored for z,m in zip(l,('Ann','Bea',n)) if m in WRONG),f'a league, {t}: everybody who has played has the score that was on their own screen',f'{[z[1] for z in l]} should be {scored}')
    ok(len({*scored.values()})>2,'a league: the scores can be told from one another',str(scored))
    for x in c:x.context.close()
@proof('any','a quiz that somebody plays any time, while both change, when the new version is withdrawn, and when it comes again')
def n_(b):
    serve('old',fresh=True);put('old');kit.SAMPLE.clear();N=8;code,key=kit.newquiz(**quiz('Any time',[Rn(1,'Rivers',[Q(f'Question {n}?',f'Answer {n}',[f'Answer {n}','Another']) for n in range(1,N+1)])],after=0));o=call('GET','/api/quiz?code='+code,None,key)[1];call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],'any':{'on':True,'show':'each'}},'rev':o['rev']},key)
    x=opened(b,PAGES['live']+'any.html#'+code,390,844);x.fill('input:visible','Ann');x.keyboard.press('Enter');UP="()=>+(/Question (\\d+)\\?/.exec(document.body.innerText)||[])[1]||0";n=0
    def one(least):
        "Goes on to the next question and answers it. Gives its number, or 0 when none came"
        for _ in range(60):
            n=x.evaluate(UP);i=x.locator('.s-a button:visible:not([disabled])',has_text=f'Answer {n}');told=x.locator('.s-band:visible').count()
            if n>=least and i.count() and not told:
                i.first.click();x.wait_for_timeout(300);m=x.locator('[data-a=check]:visible:not([disabled])')
                if m.count():m.first.click()
                x.wait_for_selector('.s-band',timeout=20000);return n
            m=x.locator(':is(#n-go,[data-a=start],[data-a=next],[data-a=end],#n-f .solid):visible:not([disabled])')
            if m.count():m.first.click(timeout=5000)
            x.wait_for_timeout(400)
        return 0
    for t in there_and_back(lambda:[(x,'')]):
        was=n
        try:n=one(n+1) or n
        except Exception as e:print('  ',str(e)[:200])
        ok(n==was+1,f'any time, {t}: the next question comes, and its answer is taken',f"{was}, then {n}. {' '.join(x.inner_text('body').split())[:200]!r}")
    for _ in range(30):
        if x.locator('.n-res').count():break
        m=x.locator(':is([data-a=next],[data-a=end]):visible:not([disabled])')
        if m.count():m.first.click()
        x.wait_for_timeout(400)
    r=' '.join(x.inner_text('body').split());ok(x.locator('.n-res').count()==1 and re.search(rf'\b{N}\b',r) is not None,'any time: every one of the answers counts at the end',r[:300]);x.context.close()
@proof('one-phone','one phone only: its owner made the quiz, runs it and plays, while both change')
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
@proof('itself','a quiz that runs itself: it goes on while both change, with nobody at the controls, and when the new version is withdrawn')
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
# ---- The saved quizzes. How many are played at once, and which part has which
ATONCE=3
HALVES=os.environ.get('QUIZ_HALVES') or '/tmp/quiz-halves'
@functools.cache
def depends():return json.dumps([sorted(MADE(files(OLD)).items()),*[open(os.path.join(here,f),encoding='utf-8').read() for f in('changeover.py','local.py')],re.sub(r'(?m)^B=.*$','',open(kit.newquiz.__code__.co_filename,encoding='utf-8').read()),open(KIT+'/wm/node_modules/wrangler/package.json').read(),subprocess.run([sys.executable,'-m','playwright','--version'],capture_output=True,text=True).stdout])
def half(name,z):os.makedirs(HALVES,exist_ok=True);return f"{HALVES}/{hashlib.sha256(json.dumps([name,z,depends()],sort_keys=True).encode()).hexdigest()}.json"
def keep(name,z,o):
    "Keeps what the version before did, and the newest two hundred of what is kept"
    f=half(name,z);open(f'{f}.{os.getpid()}','w',encoding='utf-8').write(json.dumps(o));os.replace(f'{f}.{os.getpid()}',f)
    for f in sorted(glob.glob(HALVES+'/*.json'),key=os.path.getmtime)[:-200]:os.unlink(f)
def played(b,v,Z):serve(v,fresh=True);t,_=token();return all_({n:play(b,v,n,z,t) for n,z in Z.items()},ATONCE)
# For the one release in which an anagram's letters, typed just as they are shown, are wrong. In the version before they waited for a mark, and the quizmaster here gives half for whatever waits
def letters(z,o,r):
    "What came of a quiz on the version before, as it would be with that: whoever typed those letters has nothing for that question, and its half point less in every sum from then on. Unless the last sums that are shown have it too, nothing is taken as meant. Nothing else is touched, so that anything else is still a difference. Gives that, and what it did"
    o=json.loads(json.dumps(o));done=[]
    for R in z['rounds']:
        for i,q in enumerate(R['q']):
            shown=re.sub(r'\W','',str((q.get('x') or {}).get('s') or '')).lower() if q.get('y')=='jumble' else '';at=f"{R['id']}/{i}"
            if not shown:continue
            lost=(q.get('p') or 1)/2;who=[n for n in o['pts'].get(R['id'],{}) if all(re.sub(r'\W','',x.get('said',{}).get(f'{n}/{at}','')).lower()==shown for x in(o,r)) and n not in r['right'].get(at,[]) and o['pts'][R['id']][n]-r['pts'].get(R['id'],{}).get(n,-1)==lost]
            if not who:continue
            before=json.dumps(o);last={}
            for n in who:o['pts'][R['id']][n]-=lost
            told=False;less=set()
            for (_,f),(_,g) in zip(by_step(o['frames']),by_step(r['frames'])):
                here=f.get('rid')==R['id'] and f.get('i')==i and bool(f.get('ans'));told=told or here
                if not told:continue
                if here:
                    for x,y in zip((f.get('r') or {}).get('s') or [],(g.get('r') or {}).get('s') or []):
                        if x[0]==y[0] and x[0] in who and x[1]==.5 and y[1]==0:x[1]=0
                    if f.get('got') is None and g.get('got') and sorted(g['got'].get('who') or [])==sorted(r['right'].get(at,[])):f['got']=g['got']
                sums=[(('sofar',x[0]),x,y,1) for x,y in zip((f.get('sofar') or {}).get('l') or [],(g.get('sofar') or {}).get('l') or []) if x[0]==y[0]]+[((k,x.get('n')),x,y,k) for x,y in zip(f.get('rows') or [],g.get('rows') or []) if x.get('n')==y.get('n') for k in('s','was')]
                for w,x,y,k in sums:
                    a,b=(v.get(k) if isinstance(v,dict) else v[k] for v in(x,y))
                    if w[1] not in who or not all(isinstance(v,(int,float)) for v in(a,b)):continue
                    if k!='was':last[w[1]]=a-b==lost
                    if a-b==lost:x[k]=b;less.add(w)
                    # A sum that has lost it goes on without it
                    elif w in less and a==b:x[k]=f'{a}, less what the letters earned'
            if not all(last.get(n) for n in who):o=json.loads(before);continue
            done.append(f"{' and '.join(who)} typed the letters of the anagram “{q['t']}” as they are shown: {lost:g} before, nothing now")
    return o,done
def alike(name,z,o,r):
    "What came of a quiz on the two versions, set beside one another: [(whether it is right, what, more)], and what is sent as well"
    o,once=letters(z,o,r);l=[];say=lambda v,t,more='':l.append((bool(v),f'{name}: {t}',more));m,n=[[x for x in l['steps'] if x[1]!=LAST] for l in(o,r)];named=bool(m and n) and FIRST.get(tuple(m[0]))==tuple(n[0])
    if named:m=[n[0],*m[1:]]
    say(m==n,f'the quizmaster has the same steps and buttons ({len(n)})',str(list(difflib.unified_diff([' / '.join(x) for x in m],[' / '.join(x) for x in n],'live','new',lineterm='',n=0))[:12]));say('inal' in r['end'],'it goes to the end',r['end'])
    x,y=by_step(o['frames']),by_step(r['frames']);odd=[];meant={f'the first step of the controls has its new name, “{n[0][0]}”'} if named else set();meant|={*once}
    if len(x)!=len(y):odd=[('how many screens',len(x),len(y),list(difflib.unified_diff([str(k) for k,_ in x],[str(k) for k,_ in y],'live','new',lineterm='',n=0))[:12])]
    else:
        for (_,f),(_,g) in zip(x,y):
            for p,m,n in differences(plain(f,o['teams']),plain(g,r['teams'])):
                if p in WHY:meant.add(f"{WHY[p]} ({str(m)[:200]} and {str(n)[:200]}, at {f.get('t') or f.get('h')})")
                elif not SAME.match(p):odd.append((p,str(m)[:80],str(n)[:80],f.get('t') or f.get('h')))
    say(not odd,f'players are sent the same screens ({len(y)})',str(list({d[0]:d for d in reversed(odd)}.values())[:8]));N={x['id']:x['name'] for x in z['rounds']};say(o['pts']==r['pts'],'the same answers earn the same points',str([(N.get(k,k),o['pts'].get(k),r['pts'].get(k)) for k in {**o['pts'],**r['pts']} if o['pts'].get(k)!=r['pts'].get(k)]));e=leaks(z,r['frames']);say(not e,'no answer or note is sent early',str(e));e=untrue(r,z);say(not e,f"who got it, and how many, is as they answered ({sum(bool(f.get('got')) for f in r['frames'])} screens)",str(e[:4]));say(not r['shut'],'no link was closed');say(not r['late'],'everything that is sent comes',str(r['late'][:4]))
    return l,'; '.join(sorted(meant))
def f_(b,names):
    Z={k:z for k,z in quizzes().items() if k in names and which in k};had={}
    for n,z in Z.items():
        if os.path.exists(half(n,z)):had[n]=json.load(open(half(n,z),encoding='utf-8'));os.utime(half(n,z))
    def before(l):
        "Plays them on the version before, and keeps what came of those that went well"
        got=played(b,'old',{n:Z[n] for n in l})
        for n,o in got.items():
            if 'inal' in o['end'] and not o['shut'] and not o['late']:keep(n,Z[n],o)
        return got
    kept=set(had)
    if kept:print(f'   {len(kept)} of {len(Z)} were played on the version before in an earlier run, and what came of them was kept',flush=True)
    if len(had)<len(Z):had.update(before([n for n in Z if n not in had]))
    got=played(b,'new',Z);again=[n for n in kept if not all(x[0] for x in alike(n,Z[n],had[n],got[n])[0])]
    # Where something differs from what was kept, the version before plays it again now
    if again:
        now=before(again)
        for n in again:l,_=alike(n,Z[n],had[n],now[n]);wrong=[x for x in l if not x[0]];ok(not wrong,f'{n}: the version before does the same twice',str([(x[1],x[2][:300]) for x in wrong]));had[n]=now[n]
    for n in Z:
        l,meant=alike(n,Z[n],had[n],got[n])
        for x in l:ok(*x)
        if meant:print('      differs, and may: '+meant,flush=True)
RUN=[[3,0,1,7],[4,5,2,6]];NAMES=list(quizzes());assert sorted(sum(RUN,[]))==list(range(len(NAMES))),'a saved quiz that no part of the proof plays'
for i,l in enumerate(RUN,1):PROOFS.append((f'run-{i}',f'saved quizzes run as they did, part {i} of {len(RUN)}',functools.partial(f_,names=[NAMES[x] for x in l])))
@proof('edit','saved quizzes open and are edited as they were')
def g_(b):
    Z={n:z for n,z in quizzes().items() if which in n};got={n:json.load(open(half('edit '+n,z),encoding='utf-8')) for n,z in Z.items() if os.path.exists(half('edit '+n,z))}
    def edited(v,l):
        "Opens each in one version's editor, looks at every round, and changes some words"
        serve(v,fresh=True);t,_=token();out={}
        for name in l:
            z=Z[name];kit.SAMPLE.clear();code,key=kit.newquiz(**z);x=opened(b,PAGES[v]+f'edit.html#{code}-{key}',who=t);read=lambda:call('GET','/api/quiz?code='+code,None,key)[1];was=read()
            for i in range(len(z['rounds'])):x.locator('#rounds [data-at]').nth(i).click();x.wait_for_timeout(120)
            x.wait_for_timeout(1200);same=read()['quiz']==was['quiz'];x.locator('#rounds [data-at]').first.click();x.wait_for_timeout(250);x.locator('#main textarea:visible,#main input[type=text]:visible,#main input:not([type]):visible').first.fill('Changed words')
            for _ in range(100):
                x.wait_for_timeout(100);now=read()
                if now['rev']>was['rev']:break
            x.context.close();out[name]={'same':same,'saved':now['rev']>was['rev'],'quiz':now['quiz']}
        return out
    def before(l):
        now=edited('old',l)
        for n,o in now.items():
            if o['saved']:keep('edit '+n,Z[n],o)
        return now
    kept=set(got)
    if kept:print(f'   {len(kept)} of {len(Z)} were changed on the version before in an earlier run, and what came of them was kept',flush=True)
    if len(got)<len(Z):got.update(before([n for n in Z if n not in got]))
    new=edited('new',Z);again=[n for n in kept if new[n]['quiz']!=got[n]['quiz']]
    if again:
        for n,o in before(again).items():ok(o['quiz']==got[n]['quiz'],f'{n}: the version before does the same twice',str(differences(got[n]['quiz'],o['quiz'])[:3]));got[n]=o
    for n in Z:ok(new[n]['same'],f'{n}: looking at every round changes nothing');ok(new[n]['saved'] and new[n]['quiz']==got[n]['quiz'],f'{n}: a change saves exactly what it did',str(differences(got[n]['quiz'],new[n]['quiz'])[:3]))

# ---- One part, in a place of its own
def do(id,name,f):
    asked=time.time();has=place.take();print('==',name,flush=True);at=time.time();build()
    with sync_playwright() as pw:
        b=engine.plain(pw.chromium.launch())
        try:f(b)
        except Exception as e:
            ok(False,name,'it stopped: '+str(e)[:900]+' | '+' < '.join(f'{f.name}:{f.lineno}' for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename==__file__))
            if SHOTS:
                for i,x in enumerate(x for c in b.contexts for x in c.pages):
                    try:x.screenshot(path=f'{SHOTS}/stopped-{i}.jpg',type='jpeg',quality=60,timeout=5000);print('  ',i,x.url[-60:],flush=True)
                    except Exception:pass
        b.close()
    print(f'   {time.time()-at:.0f} seconds'+(f', after {at-asked:.0f} waiting for a place' if at-asked>2 else ''),flush=True)
    return{'count':count,'bad':bad,'secs':time.time()-at,'waited':at-asked}
if PART:
    try:said=do(*next(x for x in PROOFS if x[0]==PART));json.dump(said,open(os.environ['QUIZ_SAID'],'w'))
    finally:tidy()
    sys.exit(bool(bad))

# ---- All of them, two at a time
import fcntl
# What is begun first: what finds the most, then the longest
FIRST={'run-2':300,'run-1':290,'itself':170,'back':100,'pages-first':90,'kept':85,'service-first':65,'friends':150,'league':150,'any':60,'edit':60,'deploy':60}
MOST=1500;old,new=files(OLD),files(NEW);differ=sorted(f for f in {**old,**new} if old.get(f)!=new.get(f));made=[f for f in differ if MADE({f:1})];began=time.time()
def same_pages():
    "Whether both versions make the same pages"
    for v,d in(('old',OLD),('new',NEW)):subprocess.run([sys.executable,d+'/build.py','--dev',f'{TOP}/given/pages-{v}'],check=True,capture_output=True,env={**os.environ,'DEV_API':'1'})
    return files(TOP+'/given/pages-old')==files(TOP+'/given/pages-new')
def chosen():
    "The parts to do, and whether they are all that the change can touch"
    do,whole=touched()
    # A part that is asked for by name is done all the same, but for the page from before: it is told from the new one by what is in it
    if any(x[0] in('kept','links-pages','links-both') for x in do) and same_pages():
        no=[x for x in do if x[0]=='kept' or only in('','all') and x[0] in('links-pages','links-both')];do=[x for x in do if x not in no]
        if no:print('Left out, as both versions make the same pages: '+'; '.join(x[1] for x in no)+". A page from before is then the new one"+(', and new pages with the new service are the live pages with it' if len(no)>1 else ''))
        if 'links-both' in [x[0] for x in no] and not any(x[0]=='links-service' for x in do):do.append(next(x for x in PROOFS if x[0]=='links-service'))
    return do,whole
def touched():
    if only and only!='all':
        l=[x for x in PROOFS if only in x[1] or who.fits(x[0],only)]
        if not l:raise SystemExit(f'“{only}” is neither a version that this hub knows, nor a part of the proof. The parts:\n'+'\n'.join(f'  {x[0]}: {x[1]}' for x in PROOFS))
        if which:l=[x for x in l if not x[0].startswith('run-') or any(which in NAMES[i] for i in RUN[int(x[0][4:])-1])]
        return l,False
    if only=='all':print('Every part, as was asked');return PROOFS,not which
    l=who.parts(differ);do=[x for x in PROOFS if any(who.fits(x[0],p) for p in l['parts'])];no=[x for x in PROOFS if x not in do]
    for w,f in l['why'].items():print(f'  {w}: '+', '.join(f[:6])+(f' and {len(f)-6} more' if len(f)>6 else ''))
    print('Left out, as nothing that differs can touch them: '+'; '.join(x[1] for x in no) if no else 'Every part can be touched')
    return do,True
def at_work():
    "Says so when somebody is proving the same two versions already, and holds a file that says so to others"
    os.makedirs(place.TOP+'/proofs',exist_ok=True);f=open(f"{place.TOP}/proofs/{who.key(old,new)}",'a+')
    try:fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);f.truncate(0);f.write(f"{os.getpid()} in {os.getcwd()}, since {time.strftime('%H:%M')}: {only or 'the parts that the change can touch'}");f.flush()
    except OSError:f.seek(0);print('NOTE: these two versions are being proved already, by',f.read())
    return f
def tell(x,p,l):
    "What one part said, and what came of it"
    global count
    said=open(l,encoding='utf-8').read();print(f"\n{said if '== ' in said else '== '+x[1]+chr(10)+said}".rstrip(),flush=True)
    try:o=json.load(open(l+'.json'))
    except Exception:o={'count':1,'bad':[f'{x[1]}: it ended before it was done ({p.returncode})'],'secs':0,'waited':0}
    if p.returncode and not o['bad'] or not o['count']:o['bad'].append(f'{x[1]}: it proved nothing, or didn’t end as it should ({p.returncode})')
    count+=o['count'];bad.extend(o['bad']);return x[0],o
try:
    print(f'{SAID[1]} against {SAID[0]}. {len(made)} files that make them differ: '+', '.join(made[:12])+(' …' if len(made)>12 else ''))
    if REPO and commit('live'):
        version('live','given/live');live=MADE(files(TOP+'/given/live'));n=sum(live.get(f)!=old.get(f) for f in {**live,**MADE(old)});print(f"What is live is {commit('live')}, "+('and the first of them is the same' if not n else f'and the first of them is NOT the same: {n} files differ'))
    held=at_work();todo,whole=chosen();todo=sorted(todo,key=lambda x:-FIRST.get(x[0],20));me=TOP+'/own/tests/changeover.py';shutil.copytree(here,TOP+'/own/tests',ignore=shutil.ignore_patterns('__pycache__'));shutil.copytree(os.path.join(here,'../team'),TOP+'/own/team',ignore=shutil.ignore_patterns('__pycache__'));shutil.copy(os.path.join(here,'../back.py'),TOP+'/own/back.py');on=[];done=[];sys.stdout.flush();own={p for p,_ in place.have().values()}&set(place.above(os.getpid()))
    if not todo and not whole:print('LEFT OUT');sys.exit(engine.LEFT)
    while todo or on:
        while todo and len(on)<(1 if own else int(os.environ.get('QUIZ_PARTS') or 2)):
            x=todo.pop(0);l=f'{TOP}/{x[0]}.txt';on.append((x,subprocess.Popen([sys.executable,'-u',me,OLD,NEW,'',which],stdout=open(l,'w'),stderr=subprocess.STDOUT,env={**os.environ,'QUIZ_PART':x[0],'QUIZ_SAID':l+'.json','QUIZ_KIT':KIT},**child),l,time.time()));runs.append(on[-1][1])
        for w in list(on):
            x,p,l,at=w;gone='== ' in open(l).read(20000) and time.time()-os.stat(l).st_mtime>MOST
            if gone:os.killpg(p.pid,signal.SIGTERM);p.wait(30);open(l,'a').write(f'\nNO  it said nothing for {MOST} seconds\n')
            if p.poll() is not None:
                on.remove(w);done.append(tell(x,p,l))
                if bad and os.environ.get('QUIZ_STOP'):todo=[];whole=False
        time.sleep(.3)
finally:tidy()
if bad:print('\nTo look at:\n  '+'\n  '.join(dict.fromkeys(bad)))
print('\nSeconds for each part, without waiting for a place: '+', '.join(f"{i} {o['secs']:.0f}" for i,o in done)+f". Waiting for places: {sum(o['waited'] for _,o in done):.0f}")
took=f'{(time.time()-began)/60:.1f} minutes'
if whole and not bad and count:open(f'{place.TOP}/proofs/safe-{who.key(old,new)}','w').write(f"SAFE, {time.strftime('%d %b %H:%M')}, {count} things proved in {took}, {SAID[1]} against {SAID[0]}")
print(f'{max(0,count-len(bad))} of {count} proved in {took}. NOT SAFE: {len(bad)} to look at' if bad else f'Nothing that differs can touch a quiz under way: there is nothing to prove. SAFE to put in place' if whole and not done else f'{count} things proved in {took}. '+('SAFE to put in place' if whole and count else 'This was only a part'),flush=True);sys.exit(1 if bad or not whole and not count else 0)
