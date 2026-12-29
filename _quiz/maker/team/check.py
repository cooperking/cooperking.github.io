# Whether a change can go out: python3 team/check.py, from any maker folder. It sets this copy, with whatever isn't committed yet, beside what is live (the hub's tag live, fetched there and then), says whose files differ, runs the tests that go with them, and says whether the long proof is needed. That is a developer's own look. A release has every test there is behind it, with --there and --from, and only that ends with IT CAN GO OUT, or with IT CAN'T and why.
#   --proof        runs the long proof as well, begun before the tests
#   --only TEST…   those tests and no others, by name. It never says that the change can go out
#   --list         says what it would do, and does nothing
#   --there        gives the command that runs every test there is on GitHub's computers, side by side, and the parts of the long proof that are needed, for the head agent to start; or says why it can't be sent. With --only TEST… it gives those tests alone
#   --daily        gives the command that runs every test there is on what is live, for the head agent to start. With --from FOLDER it says what came of it: which aren't right and who sees to each, which looked at much less than the time before, and what isn't in it
#   --start        after --daily: starts that command, waits for it, and says what came of it, all in one. For the head agent
#   --at DATE      gives the command that runs every test there is with the computers' clocks at that date, for the head agent to start. With --from FOLDER it says what came of it
#   --names        only the names of every test there is, as a list for GitHub's computers. The small ones are in it too. It needs no hub
#   --safari       gives the two commands that run every test with a browser in Safari's engine, for the head agent to start: all of them on Linux, and those with calls on a Mac as well, as only there that engine has calls. With --from FOLDER… it says what came of both together, and which parts nobody has seen there
#   --from FOLDER… takes what came of that run instead of running those tests here. The small ones still run here. A test that wasn't right counts as right when a later folder has it again, more than once and right each time; it is still said
# Each test is by itself: a copy of the pages, a service with storage, a mailbox and ports of its own, made when it has its place and gone when it ends. So any two can run side by side, and several people can run this at once. Two run at a time at most, each in a place of its own (tests/place.py); those that take little of the machine run beside them without one.
# A test that fails, runs out of time, can't start, or says neither ok nor how many things it looked at hasn't passed. It is run on what is live too, to tell whether this change did it.
import glob,hashlib,http.server,itertools,json,os,re,shlex,shutil,signal,subprocess,sys,tempfile,threading,time,urllib.request as U
here=os.path.dirname(os.path.abspath(__file__));maker=os.path.realpath(os.path.join(here,'..'));KIT=os.path.abspath(os.environ.get('QUIZ_KIT') or os.path.join(maker,'..'));sys.path[:0]=[here,os.path.join(maker,'tests')]
import place,who
from local import free,child
git=lambda *a,**k:subprocess.run(['git','-C',maker,*a],capture_output=True,**{'text':True,**k})
SIGNALS=(signal.SIGTERM,signal.SIGINT)
def ends(*a):
    "The first one ends it, and the next ones don't disturb the tidying"
    for s in SIGNALS:signal.signal(s,signal.SIG_IGN)
    sys.exit(1)
for s in SIGNALS:signal.signal(s,ends)
# Tests that start whatever they need themselves, and the one whose service has a clock that can be moved
OWN={'move.py','cameras.py','deploy.mjs'};CLOCK={'signin.py'}

# ---- One test, by itself: check.py --one FOLDER TEST. FOLDER has the version in it. What came of it goes to QUIZ_SAID
class Mail(http.server.BaseHTTPRequestHandler):
    def do_POST(s):
        b=s.rfile.read(int(s.headers['content-length']));open(s.server.box,'ab').write(b+b'\n');s.send_response(200);s.end_headers();s.wfile.write(b'{"ok":true}')
    def log_message(s,*a):pass
class Pages(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class Server(http.server.ThreadingHTTPServer):
    def handle_error(s,*a):
        if not isinstance(sys.exc_info()[1],(BrokenPipeError,ConnectionResetError)):super().handle_error(*a)
def one(version,test,most):
    # "own.py 1/2" is a share of a test, and "still own.py" has little movement, as on GitHub's computers
    cmd=shlex.split(test);how={}
    if cmd[0]=='still':cmd=cmd[1:];how['QUIZ_STILL']='1'
    if re.fullmatch(r'\d+/\d+',cmd[-1]):how['QUIZ_SHARE']=cmd.pop()
    name=cmd[0];asked=time.time();heavy=name.endswith('.py') or "import './place.mjs'" in open(f'{version}/tests/{name}',encoding='utf-8').read();has=place.take() if heavy else None;began=time.time();top=tempfile.mkdtemp(prefix='quiz-check-');runs=[];said='';code=None
    try:
        # As a developer's folder is: maker/, out/ with the pages, wm/ with the service, and kit.py with their addresses
        web,api,look,league,deploy=free(5);shutil.copytree(version,top+'/maker',symlinks=True);os.makedirs(top+'/wm');os.symlink(os.path.realpath(KIT+'/wm/node_modules'),top+'/wm/node_modules');box=top+'/mails.jsonl';open(box,'w').close()
        t=open(KIT+'/kit.py',encoding='utf-8').read();t,n=re.subn(r"(?m)^B='[^']*';API='[^']*'",f"B='http://localhost:{web}/quizzes/';API='http://localhost:{api}'",t);assert n==1,'kit.py has no line with the addresses';open(top+'/kit.py','w',encoding='utf-8').write(t)
        if heavy and name not in OWN:
            subprocess.run([sys.executable,top+'/maker/build.py','--dev',top+'/out'],check=True,capture_output=True,env={**os.environ,'DEV_API':str(api)})
            if os.path.exists('/home/claude/w/demo.html'):shutil.copy('/home/claude/w/demo.html',top+'/out/demo.html')
            post=Server(('localhost',0),Mail);post.box=box;pages=Server(('localhost',web),lambda *a:Pages(*a,directory=top+'/out'))
            for s in(post,pages):threading.Thread(target=s.serve_forever,daemon=True).start()
            w=top+'/maker/'+('tests' if name in CLOCK else 'worker');os.symlink(os.path.realpath(KIT+'/wm/node_modules'),top+'/maker/node_modules')
            open(w+'/.dev.vars','w').write(f'REALTIME_APP_ID=test\nREALTIME_APP_SECRET=test\nREALTIME_BASE=http://localhost:{place.VIDEO}\nMAILER_URL=http://localhost:{post.server_port}\nMAILER_KEY=testkey\n')
            runs.append(subprocess.Popen([top+'/wm/node_modules/.bin/wrangler','dev',*([] if name in CLOCK or not os.path.exists(top+'/maker/tests/posted.js') else ['../tests/posted.js']),'--config',w+('/clocked.toml' if name in CLOCK else '/wrangler.toml'),'--port',str(api),'--inspector-port',str(look),'--local','--persist-to',top+'/state'],cwd=w,stdout=open(top+'/service.log','w'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env={**os.environ,'CI':'1','WRANGLER_SEND_METRICS':'false'}))
            for _ in range(900):
                time.sleep(.1)
                try:
                    U.urlopen(f'http://localhost:{api}',timeout=3);break
                except U.HTTPError:break
                except Exception:
                    if runs[0].poll() is not None:break
            else:pass
            if runs[0].poll() is not None:raise SystemExit('The service didn’t start: '+open(top+'/service.log').read()[-600:])
        env={**os.environ,'QUIZ_KIT':top,'QUIZ_API':f'http://localhost:{api}','DOOR_API':f'http://localhost:{api}','QUIZ_PORT':str(deploy),'LEAGUE_PORT':str(league),'QUIZ_OLD':os.path.join(os.path.dirname(version),'live/worker/worker.js'),'MAILS':box,'HAVE_SLOT':'1','PYTHONUNBUFFERED':'1',**how};at=time.time()
        p=subprocess.Popen([*(['node'] if name.endswith('.mjs') else [sys.executable]),'tests/'+name,*cmd[1:]],cwd=top+'/maker',env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,**child);runs.append(p);l=[];r=threading.Thread(target=lambda:[l.append(x) for x in p.stdout],daemon=True);r.start()
        try:code=p.wait(most)
        except subprocess.TimeoutExpired:l.append(f'It ran out of time, after {most} seconds\n');os.killpg(p.pid,signal.SIGKILL);p.wait();code=-9
        r.join(5);said=''.join(l);secs=time.time()-at
    except (Exception,SystemExit) as e:said+=f'\nIt couldn’t start: {e}';secs=0;code=code if code is not None else 1
    finally:
        for r in runs:
            try:os.killpg(r.pid,signal.SIGTERM);r.wait(15)
            except Exception:pass
        shutil.rmtree(top,ignore_errors=True)
    json.dump({'code':code,'said':said,'secs':secs,'waited':began-asked},open(os.environ['QUIZ_SAID'],'w'))
def judged(o):
    "Whether a test passed, and why not"
    l=[x for x in o['said'].split('\n') if x.strip() and not x.startswith(('[agent-proxy]','- '))];no=[x for x in l if re.match(r'\s*(NO|FAILED|NOT RIGHT)\b',x)] or [x.strip() for x in l if o['code'] and re.match(r'\s*[\w.]*(Error|Exception)\b',x)][-1:];had=sum(bool(re.match(r'\s*ok\b',x)) for x in l) or next((int(m[0]) for x in reversed(l[-3:]) for m in [re.search(r'[1-9]\d*',x)] if m),0)
    return(not o['code'] and not no and had>0,had,no,'it ran out of time' if o['code']==-9 and 'ran out of time' in o['said'] else 'it was stopped' if o['code'] and o['code']<0 else 'it ended with an error' if no and re.match(r'[\w.]*(Error|Exception)\b',no[0]) else f'{len(no)} things aren’t right' if no else 'it says nothing that it looked at' if not o['code'] else 'it failed',l)
if sys.argv[1:2]==['--one']:one(sys.argv[2],sys.argv[3],int(sys.argv[4]));sys.exit()

# ---- The change
a=sys.argv[1:];every_='--daily' in a;start_=every_ and '--start' in a;safari_='--safari' in a;names_='--names' in a;at_=a[a.index('--at')+1] if '--at' in a[:-1] else '';a=[x for x in a if x not in('--at',at_)] if at_ else a;a=[x for x in a if x not in('--daily','--safari','--names') and not(start_ and x=='--start')];there='--there' in a;a=[x for x in a if x!='--there'];given=[]
if '--from' in a:
    i=a.index('--from');given=list(itertools.takewhile(lambda x:not x.startswith('--'),a[i+1:]));a=a[:i]+a[i+1+len(given):]
only=a[a.index('--only')+1:] if '--only' in a else [];a=a[:a.index('--only')] if '--only' in a else a;proof,just='--proof' in a,'--list' in a
if [x for x in a if x not in('--proof','--list')]:print(''.join(l[2:] for l in open(__file__,encoding='utf-8') if l.startswith('#   ')),end='');sys.exit(2)
TOP=tempfile.mkdtemp(prefix='quiz-check-');began=time.time();NOW,LIVE=TOP+'/now',TOP+'/live';runs=[]
def files(d):return{os.path.relpath(os.path.join(at,f),d):hashlib.sha256(open(os.path.join(at,f),'rb').read()).hexdigest() for at,_,fs in os.walk(d) for f in fs}
def end():
    for p in runs:
        try:os.killpg(p.pid,signal.SIGTERM);p.wait(20)
        except Exception:pass
    shutil.rmtree(TOP,ignore_errors=True)
def there_(given,engine='chromium'):
    "What came of a run on GitHub's computers: its commit, {name: (whether it is right, how much it looked at, what isn't right, why, seconds)}, and how often each ran. One that ran more than once is right when it was right each time"
    note=json.load(open(given+'/in.json'))['inputs'];came={};often={}
    if note.get('engine','chromium')!=engine:raise ValueError('it was in '+{'webkit':'Safari’s engine','chromium':'Chromium'}[note.get('engine','chromium')])
    for _,end_,secs,name in[z.rstrip('\n').split('\t') for z in open(given+'/jobs')]:
        try:t=open(f"{given}/{re.sub('[^A-Za-z0-9.]','-',name)}.txt",encoding='utf-8',errors='replace').read()
        except OSError:t=''
        # The test's own words end at the line that one.sh puts after them, and are judged as they are here. A log from before that line is searched for a number of things
        own=re.match(r'(?s)(.*)\nTHE TEST ENDED WITH \d+',t);good,had,no,why,_=judged({'code':0 if end_=='success' else 1,'said':own[1] if own else t})
        if not own:had=len(re.findall(r'(?m)^\s*ok\b',t)) or next((int(m) for m in re.findall(r'(?m)^.*?\b([1-9]\d*) (?:checks|of|things|pairs|lists|rounds|passed|screens|asked|sentences)\b',t)),0);good=end_=='success' and had>0 and not no
        same='Left out, as both versions make the same pages: a page kept' in t;good=good and 'LEFT OUT' not in t or end_=='success' and same
        if not good and not no:no=[z for z in(own[1] if own else t).split('\n') if z.strip() and not z.startswith('[agent-proxy]')][-3:]
        v=(good,had,no,'it ran out of time' if end_=='cancelled' else 'it isn’t over' if end_=='unfinished' else 'it was left out' if 'LEFT OUT' in t else 'it says nothing that it looked at' if end_=='success' and not had else why if not good else '',int(secs))
        often[name]=often.get(name,0)+1
        if name not in came or came[name][0]:came[name]=v
    return note['note'].split()[0],came,often
def shared(tests,d):
    "The tests as they are given to GitHub's computers: one that takes more than five minutes, and can be shared out, in as many as bring each under that"
    out=[];times=who.load('times.json')
    for t in tests:
        f=f'{d}/tests/{t.split()[0]}';n=min(6,-(-times.get(t,times.get(t.split()[0],0))//300)) if os.path.exists(f) and 'engine.share(' in open(f,encoding='utf-8').read() else 1;out+=[f'{t} {i+1}/{n}' for i in range(n)] if n>1 else [t]
    return out
def everything(d):
    "Every test there is in a version: those for GitHub's computers, and the small ones"
    h=set(who.ALL['helpers'])|set(json.load(open(d+'/team/owners.json',encoding='utf-8')).get('helpers',[]));small=[t for t in who.light(d) if t not in h];return shared([x for t in sorted(os.listdir(d+'/tests')) if t.endswith(('.py','.mjs')) and t not in h and t not in small and t not in who.ALL['apart'] for x in who.ALL['sizes'].get(t,[t])],d),small
tree=lambda c:git('rev-parse',c+'^{tree}').stdout.strip()
# Lines of a test without their numbers, to tell whether two versions fail in the same way
mark=lambda l:{re.sub(r'\d+','',z)[:90] for z in l}
def beside(a,b,at='    '):
    "The lines in which a test fails here, each under it as it is on what is live, where the two differ: a number may have got worse"
    for z in a[:8]:
        w=next((y for y in b if mark([y])==mark([z])),None)
        if w and w.strip()!=z.strip():print(f'{at}  here: {z.strip()[:400]}\n{at}  live: {w.strip()[:400]}')
def taken(folders):
    "What came of a run, and of later ones of the same version: a test that wasn't right counts when it is right there more than once, and each time. Gives the commit, what came of each test, and those that were right only the second time"
    c,came,_=there_(folders[0]);twice=[]
    for d in folders[1:]:
        c2,more,often=there_(d)
        if tree(c2)!=tree(c):raise ValueError(f'{d} is of {c2}, and not of {c}')
        for t,v in more.items():
            if t not in came:came[t]=v
            elif not came[t][0] and v[0] and often[t]>1:twice.append(f'{t} wasn’t right at first ({came[t][3]}), and then {often[t]} times of {often[t]}');came[t]=v
    return c,came,twice
def looked(came):
    "The number of things that each test looked at, its shares together"
    out={}
    for t,v in came.items():n=re.sub(r' \d+/\d+$','',t);out[n]=out.get(n,0)+v[1]
    return out
def wholes(l,but=()):
    "The runs of everything that are kept here, the newest first: when, the folder, the commit, and what came of each test"
    out=[]
    for f in glob.glob(f'{place.TOP}/cloud-*/jobs'):
        d=os.path.dirname(f)
        try:
            if os.path.realpath(d) not in map(os.path.realpath,but) and sum(t in{z.rstrip('\n').split('\t')[3] for z in open(f)} for t in l)>.7*len(l):c,came,_=there_(d);out.append((os.path.getmtime(f),d,c,came))
        except Exception:pass
    return sorted(out,key=lambda x:-x[0])
def less(came,l,folders):
    "Says which tests are right and have looked at much less than in the run of everything before this one. They may have passed something by"
    old=next((x for x in wholes(l,folders) if x[0]<os.path.getmtime(folders[0]+'/jobs')),None)
    if not old:return print('There is no run of everything before this one to set it beside')
    had=looked(old[3]);x=[(t,n,had[t]) for t,n in looked(came).items() if n<.75*had.get(t,0) and all(came[y][0] for y in came if re.sub(r' \d+/\d+$','',y)==t)];print('\n'.join(f'LESS  {t}, for {who.mends(t)}: it looked at {n}, and at {was} the time before' for t,n,was in x) or 'None looked at much less than the time before',f'({os.path.basename(old[1])})')
def theirs(bad):
    for o in who.O:
        x=[t for t in bad if who.mends(t)==o]
        if x:print(f'For {o}: '+', '.join(x))
def daily(given):
    "Every test there is, on what is live"
    git('fetch','-q','-f','origin','refs/tags/live:refs/tags/live');live=git('rev-parse','--short','live^{commit}').stdout.strip();c,came,twice=taken(given) if given else (live,{},[])
    top=TOP+'/live';shutil.rmtree(top,ignore_errors=True);os.makedirs(top);subprocess.run(['tar','x','-C',top],input=git('archive',c,text=False).stdout,check=True);l,light=everything(top)
    if not given:
        # A release has had everything behind it. Within a day that is the daily run
        had=next((x for x in wholes(l) if tree(x[2])==tree(live) and time.time()-x[0]<72000),None)
        if had:
            print(f'What is live, {live}, had all of it {(time.time()-had[0])/3600:.0f} hours ago, in {had[1]}'+('' if start_ else f'\nTo read it: python3 team/check.py --daily --from {had[1]}'),flush=True);return daily([had[1]]) if start_ else 0
        run=[f'{place.TOP}/cloud.sh',live,*l];print(f'Every test, on what is live, {live}: {len(l)} there, and {len(light)} small ones here when it is read back.'+('' if start_ else ' For the head agent to start:\n'+shlex.join(run)+'\nAnd then: python3 team/check.py --daily --from FOLDER'),flush=True)
        if not start_:return 0
        p=subprocess.Popen(run,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,**child);runs.append(p);folder=''
        for z in p.stdout:
            print('  '+z.rstrip(),flush=True);m=re.search(r'What each said: (\S+)',z);folder=m[1] if m else folder
        p.wait();return daily([folder]) if folder else print('IT DIDN’T RUN: see the lines above') or 1
    bad=[]
    if c!=live:print(f'That run was of {c}. What is live now is {live}')
    for t in light:
        r=subprocess.run(['timeout','-k','5','120','node','tests/'+t],cwd=top,capture_output=True,text=True,env={**os.environ,'QUIZ_KIT':KIT,'QUIZ_OLD':top+'/worker/worker.js'});good,had,no,why,said=judged({'code':r.returncode,'said':r.stdout+r.stderr+('\nIt ran out of time, after 120 seconds' if r.returncode==124 else '')});came[t]=(good,had,no or said[-3:],why,0)
    for t in[*l,*light]:
        v=came.get(t)
        if not v or not v[0]:bad.append(t);print(f"NO  {t}, for {who.mends(t)}: "+(v[3] if v else 'it wasn’t run'),*(f'\n    {z.strip()[:300]}' for z in (v[2][:6] if v else [])))
    for z in twice:print('NOW AND THEN  '+z)
    print('Seconds, with about 45 for setting up each: '+', '.join(f'{t} {came[t][4]}' for t in sorted((t for t in l if t in came),key=lambda t:-came[t][4])));less({t:v for t,v in came.items() if t in l},l,given)
    print('Not in it:',*(f'\n    {t}: {why}' for t,why in who.ALL['apart'].items()))
    new=[t for t in who.nobodys(['tests/'+t.split()[0] for t in l]) if t not in who.ALL['apart']]
    if new:print('In nobody’s list, so for proof until team/owners.json says whose: '+', '.join(new))
    theirs(bad);return print(f'{len(l)+len(light)-len(bad)} of {len(l)+len(light)} tests are right on what is live, {c}'+('. Not right: '+', '.join(bad) if bad else '')) or bool(bad)
def may_go(c):
    "Why this copy can't be sent to GitHub's computers, or nothing"
    git('fetch','-q','origin','+refs/heads/*:refs/remotes/origin/*');may=subprocess.run([sys.executable,f'{place.TOP}/cloud-may.py',c],capture_output=True,text=True)
    return'there are changes that aren’t committed' if git('status','--porcelain').stdout.strip() else f'{c} isn’t on the hub yet' if not git('branch','-r','--contains',c).stdout.strip() else (may.stdout+may.stderr).strip()[:600] if may.returncode else ''
def names():
    l,light=everything(maker);print(json.dumps([*l,*light]));return 0
def at_date(given):
    "Every test there is, on another day"
    c=git('rev-parse','--short','HEAD').stdout.strip();heavy,light=everything(maker);l=[f'at {at_} {t}' for t in[*heavy,*light]];bad=[]
    if not re.fullmatch(r'20\d\d-\d\d-\d\d',at_):return print('A date is like 2027-03-29') or 1
    if not given:
        why=may_go(c)
        return print('IT CAN’T BE SENT, as it is now: '+why) or 1 if why else print(f'Every test there is, {len(l)}, on {at_}. For the head agent to start:\n'+shlex.join([f'{place.TOP}/cloud.sh',c,*l])+f'\nAnd then: python3 team/check.py --at {at_} --from FOLDER')
    c2,came,twice=taken(given)
    if tree(c2)!=tree(c):return print(f'That run is of {c2}, and this copy is {c}') or 1
    for t in l:
        v=came.get(t)
        if not v or not v[0]:n=t.split(' ',2)[2];bad.append(n);print(f"NO  {n}, for {who.mends(n)}: "+(v[3] if v else 'it wasn’t run'),*(f'\n    {z.strip()[:300]}' for z in (v[2][:6] if v else [])))
    for z in twice:print('NOW AND THEN  '+z)
    theirs(bad);return print(f'{len(l)-len(bad)} of {len(l)} tests are right on {at_}, {c}'+('. Not right: '+', '.join(bad) if bad else '')) or bool(bad)
def safari(given):
    "Every test with a browser, in Safari's engine"
    c=git('rev-parse','--short','HEAD').stdout.strip();l=[t for t in everything(maker)[0] if t.split()[0].endswith('.py')];calls=[t for t in l if re.search(r"\b(?:has|needs)\(b,'(?:calls|several)'",open(f'{maker}/tests/{t.split()[0]}',encoding='utf-8').read())]
    if not given:
        why=may_go(c)
        if why:return print('IT CAN’T BE SENT, as it is now: '+why) or 1
        return print(f'Every test with a browser, {len(l)}, and the {len(calls)} with calls on a Mac as well. For the head agent to start:\nENGINE=webkit {shlex.join([f"{place.TOP}/cloud.sh",c,*l])}\nENGINE=webkit MACHINE=macos-15 {shlex.join([f"{place.TOP}/cloud.sh",c,*calls])}\nAnd then: python3 team/check.py --safari --from FOLDER FOLDER')
    bad=[];came={};parts={}
    for d in given:
        c2,more,_=there_(d,'webkit');on='on a Mac' if json.load(open(d+'/in.json'))['inputs'].get('machine','').startswith(('macos','xcode')) else 'on Linux'
        if tree(c2)!=tree(c):return print(f'{d} is of {c2}, and this copy is {c}') or 1
        for t,v in more.items():
            came.setdefault(t,{})[on]=v;f=f"{d}/{re.sub('[^A-Za-z0-9.]','-',t)}.txt"
            parts.setdefault(t,{})[on]=re.findall(r'(?m)^not in WebKit: (.*)$',open(f,encoding='utf-8',errors='replace').read()) if os.path.exists(f) else []
    unseen=[]
    for t in l:
        v=came.get(t,{});red={on:x for on,x in v.items() if not x[0] and x[3]!='it was left out'};right=[on for on,x in v.items() if x[0]]
        if not v or red:
            bad.append(t);print(f"NO  {t}, for {who.mends(t)}: "+('it wasn’t run' if not v else '; '.join(f'{x[3]} {on}' for on,x in red.items())),*(f'\n    {z.strip()[:300]}' for x in red.values() for z in x[2][:6]))
        if v and not any(x[0] and not parts[t].get(on) for on,x in v.items()):unseen.append(t+(': '+'; '.join(dict.fromkeys(z.split('.')[0] for on in(right or v) for z in parts[t].get(on,[]))) if not red else ''))
    print('Not seen in Safari’s engine:','\n    the long proof: it puts a phone to sleep by what only Chromium has\n    televisions: they stay in Chromium, as a Fire TV has it',*(f'\n    {t}' for t in unseen if t.split(':')[0] not in bad));theirs(bad)
    return print(f'{len(l)-len(bad)} of {len(l)} tests are right in Safari’s engine, {c}'+('. Not right: '+', '.join(bad) if bad else '')) or bool(bad)
def go():
    git('fetch','-q','-f','origin','refs/tags/live:refs/tags/live','+refs/heads/main:refs/remotes/origin/main');live=git('rev-parse','--short','live^{commit}').stdout.strip()
    if not live:return print('IT CAN’T GO OUT: this copy’s hub has no tag live to set it beside') or 1
    for f in git('ls-files','-z','-co','--exclude-standard').stdout.split('\0'):
        if f and os.path.isfile(f'{maker}/{f}'):os.makedirs(os.path.dirname(f'{NOW}/{f}'),exist_ok=True);shutil.copy2(f'{maker}/{f}',f'{NOW}/{f}')
    os.makedirs(LIVE);subprocess.run(['tar','x','-C',LIVE],input=git('archive','live',text=False).stdout,check=True);old,new=files(LIVE),files(NOW);l=sorted(f for f in {**old,**new} if old.get(f)!=new.get(f));bad=[];notes=[]
    dirty=git('status','--porcelain').stdout.strip();print(f"This copy as it is now, {git('rev-parse','--short','HEAD').stdout.strip()}{' with changes that aren’t committed' if dirty else ''}, against what is live, {live}: {len(l)} files differ")
    if git('merge-base','--is-ancestor','live','HEAD').returncode:bad.append('it doesn’t have everything that is live. Pull first')
    by={}
    for f in l:by.setdefault(who.owner(f),[]).append(f)
    for o,x in by.items():print(f'  {o}: '+', '.join(x[:8])+(f' and {len(x)-8} more' if len(x)>8 else ''))
    tests=who.tests(l,NOW);x=who.parts(l);inside=[f for f in l if f in who.inside(NOW)|who.inside(LIVE) or f=='worker/wrangler.toml'];names={shlex.split(t)[0]:t for t in tests}
    if only:tests=[names.get(t,t) for t in only];print('Only: '+', '.join(tests))
    # What people get has changed, or what tests share: every test there is goes with it, and not those of its files alone
    made=[f for f in l if not f.startswith(('tests/','team/','.')) and f!='README.md'];whole=not only and(bool(made) or any(f'tests/{h}' in l for h in who.ALL['helpers'] if h not in('changeover.py','place.py','place.mjs')));all_=everything(NOW)
    times=who.load('times.json');cost=lambda t:times.get(t,120);tests=sorted(tests,key=cost,reverse=True);small=[t for t in tests if cost(t)<=20];print(f"{len(tests)} {'tests of their own' if whole else 'tests'} go with them: "+', '.join([f'{t} ({cost(t)} s)' for t in tests if t not in small]+([f"{len(small)} that take {sum(map(cost,small))} s between them"] if small else [])) if tests else 'No tests go with them')
    if who.nobodys(l):print('Changed, in nobody’s list of tests, and not run: '+', '.join(who.nobodys(l)))
    if inside:print(f"The service has {', '.join(inside[:5])}{' and more' if len(inside)>5 else ''} inside it: the Worker has to be put in place too")
    print('The long proof is needed, for '+', '.join(x['needs'][:4])+(f" and {len(x['needs'])-4} more" if len(x['needs'])>4 else '')+'. Its parts: '+' '.join(x['parts']) if x['needs'] else 'The long proof isn’t needed',flush=True)
    if whole:print(f'All there are, for a release: {len(all_[0])} on GitHub’s computers and {len(all_[1])} small ones')
    if just:return 0
    heavy=all_[0] if whole and (there or given) else shared([t for t in tests if t.split()[0] not in who.light(NOW)],NOW);halves=len(json.loads(re.search(r'(?m)^RUN=(\[\[.*?\]\])',open(f'{NOW}/tests/changeover.py',encoding='utf-8').read())[1]));parts=['proof '+q for p in x['parts'] for q in([f'run-{i+1}' for i in range(halves)] if p=='run' else [p])] if x['needs'] else []
    if there:
        c=git('rev-parse','--short','HEAD').stdout.strip();why=may_go(c)
        if why:return print('IT HAS TO RUN HERE, as it is now: '+why) or 1
        return print('For the head agent to start:\n'+shlex.join([f'{place.TOP}/cloud.sh',c,*heavy,*(parts if not only else [])])+'\nAnd then, with the folder that it names at its end: python3 team/check.py --from FOLDER')
    came={}
    if given:
        try:c,came,twice=taken(given)
        except Exception as e:return print(f"IT CAN’T GO OUT: {' '.join(given)} can’t be used ({type(e).__name__}: {e})") or 1
        if dirty or git('rev-parse',c+'^{tree}').stdout!=git('rev-parse','HEAD^{tree}').stdout:return print(f'IT CAN’T GO OUT: that run was of {c}, and this copy isn’t the same') or 1
        print(f'From GitHub’s computers, {c}, {len(came)} at once, the longest {max(v[4] for v in came.values())} s:')
        lived=next((x for x in wholes(all_[0],given) if tree(x[2])==tree(live)),None);notes+=twice
        for t in [*heavy,*(parts if not only else [])]:
            v=came.get(t);print(f"{'ok ' if v and v[0] else 'NO '} {t}: "+('it wasn’t run there' if not v else f'{v[1]} right, {v[4]} s' if v[0] and v[1] else 'left out, as both versions make the same pages' if v[0] else v[3]),*(f'\n    {z.strip()[:300]}' for z in (v[2][:6] if v and not v[0] else [])))
            if v and v[0]:continue
            w=lived and lived[3].get(t)
            if v and w and not w[0] and any(re.match(r'\s*(NO|FAILED|NOT RIGHT)\b|[\w.]*(Error|Exception)\b',z) for z in v[2]) and mark(v[2])<=mark(w[2]):notes.append(f'{t} isn’t right on what is live either, in the same way'+(', with other numbers' if any(z.strip() not in{y.strip() for y in w[2]} for z in v[2]) else '')+f' ({os.path.basename(lived[1])})');print('    It isn’t right on what is live either, in the same way'+(', but with other numbers. Look at both:' if any(z.strip() not in{y.strip() for y in w[2]} for z in v[2]) else ', to the letter'));beside(v[2],w[2])
            else:bad.append(f"{t}, for {who.mends(t)}: {v[3] if v else 'it wasn’t run there'}")
        less({t:v for t,v in came.items() if t in heavy},all_[0],given) if whole else None;red=[t for t in [*heavy,*parts] if t in came and not came[t][0]]
        if red:print('To run those again, twice each, on this and on what is live:\n'+'\n'.join(shlex.join([f'{place.TOP}/cloud.sh',x,*k]) for x,k in((c,[t for t in red for _ in(1,2)]),(live,[t for t in red if not t.startswith('proof ') for _ in(1,2)])) if k)+f"\nAnd then: python3 team/check.py --from {' '.join(given)} FOLDER")
        tests=all_[1] if whole else [t for t in tests if t.split()[0] in who.light(NOW)]
    # The proof goes first, so that it asks for its places before the tests do
    began_=time.time();pr=None
    def start(cmd,said,**env):p=subprocess.Popen(cmd,stdout=open(said,'w'),stderr=subprocess.STDOUT,env={**os.environ,'QUIZ_KIT':KIT,**env},**child);runs.append(p);return p
    if proof and x['needs']:pr=start([sys.executable,'-u',f'{NOW}/tests/changeover.py',LIVE,NOW],TOP+'/proof.txt');time.sleep(2)
    light=[t for t in tests if t.split()[0] in who.light(NOW)];todo={'heavy':[t for t in tests if t not in light],'light':light};on=[];n=0;done={}
    def begin(v,t):
        nonlocal n
        n+=1;s=f'{TOP}/{n}.json';return(t,v,s,start([sys.executable,'-u',os.path.join(here,'check.py'),'--one',v,t,str(max(600,3*cost(t)))],f'{TOP}/{n}.txt',QUIZ_SAID=s))
    def result(s):
        try:return json.load(open(s))
        except Exception:return{'code':1,'said':'It couldn’t be run: '+open(s[:-5]+'.txt').read()[-500:],'secs':0,'waited':0}
    while any(todo.values()) or on:
        for lane,most in(('heavy',2),('light',1)):
            while todo[lane] and sum(1 for *_,k in on if k==lane)<most:t=todo[lane].pop(0);on.append((*begin(NOW,t),lane))
        for w in list(on):
            t,v,s,p,lane=w
            if p.poll() is None:continue
            on.remove(w);o=done[t]=result(s);good,had,no,why,said=judged(o);print(f"{'ok ' if good else 'NO '} {t}: {f'{had} right' if good else why}, {o['secs']:.0f} s"+(f", after {o['waited']:.0f} s waiting for a place" if o['waited']>2 else ''),flush=True)
        time.sleep(.3)
    # What fails here is run on what is live
    for t in [t for t in tests if not judged(done[t])[0]]:
        good,had,no,why,said=judged(done[t]);print('\n'.join([f'\n{t}, {why}:',*('    '+z[:300] for z in (no[:8] or said[-8:]))]),flush=True)
        if not os.path.exists(f'{LIVE}/tests/{t.split()[0]}'):bad.append(f'{t}: {why}');print('    What is live has no such test');continue
        *_,s,p=begin(LIVE,t);p.wait();q=judged(result(s))
        if q[0]:bad.append(f'{t}: {why}');print('    It passes on what is live')
        elif no and mark(no)<=mark(q[2]):m=q[2];other=any(z.strip() not in{y.strip() for y in m} for z in no);notes.append(f'{t} fails on what is live too, in the same way'+(', with other numbers' if other else ''));print('    It fails on what is live too, in the same way'+(', but with other numbers. Look at both:' if other else ', to the letter'));beside(no,m)
        else:bad.append(f'{t}: {why}');print(f'    It fails on what is live too, but not in the same way: {q[3]}',*(f'\n      {z[:200]}' for z in (q[2][:4] or q[4][-3:])))
    if x['needs'] and not given:
        key=who.key(old,new);f=f'{place.TOP}/proofs/safe-{key}'
        if pr:
            while pr.poll() is None:time.sleep(1)
            print('\n'+open(TOP+'/proof.txt').read())
        if os.path.exists(f):print(f'\nThe long proof of exactly these files: {open(f).read().strip()}')
        else:bad.append('the long proof said NOT SAFE' if pr else 'the long proof of exactly these files hasn’t been run. python3 tests/changeover.py does it')
    print(f"\n{len(done)} tests: {sum(o['secs'] for o in done.values()):.0f} s of testing, {sum(o['waited'] for o in done.values()):.0f} s of waiting for places, {time.time()-began:.0f} s in all. Load {os.getloadavg()[0]:.1f}")
    if only:return print('That was only a part, so it says nothing of whether the change can go out'+('. Not right: '+'; '.join(bad) if bad else '')) or bool(bad)
    if bad:return print('IT CAN’T GO OUT: '+'; '.join(bad)) or 1
    also='. But '+'; '.join(notes) if notes else ''
    if whole and not given:print('ITS OWN TESTS ARE RIGHT'+also+'. A release has all of them behind it: python3 team/check.py --there. A now job, or a safety fix that may not be sent, goes out on these and the proof, and all of them run as soon as it is live');return 0
    print('IT CAN GO OUT'+(', with the Worker' if inside else '')+also);return 0
try:c=names() if names_ else at_date(given) if at_ else daily(given) if every_ else safari(given) if safari_ else go()
finally:end()
sys.exit(c)
