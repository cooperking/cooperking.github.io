# Whether a change can go out: python3 team/check.py, from any maker folder. It sets this copy, with whatever isn't committed yet, beside what is live (the hub's tag live, fetched there and then), says whose files differ, runs the tests that go with them, and says whether the long proof is needed. It ends with one line: it can go out, or it can't and why.
#   --proof        runs the long proof as well, begun before the tests
#   --only TEST…   those tests and no others, by name. It never says that the change can go out
#   --list         says what it would do, and does nothing
#   --there        gives the command that runs all of it on GitHub's computers, side by side, for the head agent to start; or says why it has to run here
#   --daily        gives the command that runs every test there is on what is live, for the head agent to start; with --from FOLDER it says what came of it
#   --from FOLDER  takes what came of that run instead of running those tests here. The small ones still run here
# Each test is by itself: a copy of the pages, a service with storage, a mailbox and ports of its own, made when it has its place and gone when it ends. So any two can run side by side, and several people can run this at once. Two run at a time at most, each in a place of its own (tests/place.py); those that take little of the machine run beside them without one.
# A test that fails, runs out of time, can't start, or says neither ok nor how many things it looked at hasn't passed. It is run on what is live too, to tell whether this change did it.
import hashlib,http.server,json,os,re,shlex,shutil,signal,subprocess,sys,tempfile,threading,time,urllib.request as U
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
    cmd=shlex.split(test);name=cmd[0];asked=time.time();heavy=name.endswith('.py') or "import './place.mjs'" in open(f'{version}/tests/{name}',encoding='utf-8').read();has=place.take() if heavy else None;began=time.time();top=tempfile.mkdtemp(prefix='quiz-check-');runs=[];said='';code=None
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
            runs.append(subprocess.Popen([top+'/wm/node_modules/.bin/wrangler','dev','--config',w+('/clocked.toml' if name in CLOCK else '/wrangler.toml'),'--port',str(api),'--inspector-port',str(look),'--local','--persist-to',top+'/state'],cwd=w,stdout=open(top+'/service.log','w'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env={**os.environ,'CI':'1','WRANGLER_SEND_METRICS':'false'}))
            for _ in range(900):
                time.sleep(.1)
                try:
                    U.urlopen(f'http://localhost:{api}',timeout=3);break
                except U.HTTPError:break
                except Exception:
                    if runs[0].poll() is not None:break
            else:pass
            if runs[0].poll() is not None:raise SystemExit('The service didn’t start: '+open(top+'/service.log').read()[-600:])
        env={**os.environ,'QUIZ_KIT':top,'QUIZ_API':f'http://localhost:{api}','DOOR_API':f'http://localhost:{api}','QUIZ_PORT':str(deploy),'LEAGUE_PORT':str(league),'QUIZ_OLD':os.path.join(os.path.dirname(version),'live/worker/worker.js'),'MAILS':box,'HAVE_SLOT':'1','PYTHONUNBUFFERED':'1'};at=time.time()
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
a=sys.argv[1:];every_='--daily' in a;a=[x for x in a if x!='--daily'];there='--there' in a;a=[x for x in a if x!='--there'];given=a[a.index('--from')+1] if '--from' in a[:-1] else '';a=[x for x in a if x not in('--from',given)] if given else a;only=a[a.index('--only')+1:] if '--only' in a else [];a=a[:a.index('--only')] if '--only' in a else a;proof,just='--proof' in a,'--list' in a
if [x for x in a if x not in('--proof','--list')]:print(''.join(l[2:] for l in open(__file__,encoding='utf-8') if l.startswith('#   ')),end='');sys.exit(2)
TOP=tempfile.mkdtemp(prefix='quiz-check-');began=time.time();NOW,LIVE=TOP+'/now',TOP+'/live';runs=[]
def files(d):return{os.path.relpath(os.path.join(at,f),d):hashlib.sha256(open(os.path.join(at,f),'rb').read()).hexdigest() for at,_,fs in os.walk(d) for f in fs}
def end():
    for p in runs:
        try:os.killpg(p.pid,signal.SIGTERM);p.wait(20)
        except Exception:pass
    shutil.rmtree(TOP,ignore_errors=True)
def there_(given):
    "What came of a run on GitHub's computers: its commit, and {name: (whether it is right, how much it looked at, what isn't right, why, seconds)}"
    note=json.load(open(given+'/in.json'))['inputs'];came={}
    if note.get('engine','chromium')!='chromium':raise ValueError('it was in WebKit')
    for _,end_,secs,name in[z.rstrip('\n').split('\t') for z in open(given+'/jobs')]:
        try:t=open(f"{given}/{re.sub('[^A-Za-z0-9.]','-',name)}.txt",encoding='utf-8',errors='replace').read()
        except OSError:t=''
        # The test's own words end at the line that one.sh puts after them, and are judged as they are here. A log from before that line is searched for a number of things
        own=re.match(r'(?s)(.*)\nTHE TEST ENDED WITH \d+',t);good,had,no,why,_=judged({'code':0 if end_=='success' else 1,'said':own[1] if own else t})
        if not own:had=len(re.findall(r'(?m)^\s*ok\b',t)) or next((int(m) for m in re.findall(r'(?m)^.*?\b([1-9]\d*) (?:checks|of|things|pairs|lists|rounds|passed|screens|asked|sentences)\b',t)),0);good=end_=='success' and had>0 and not no
        same='Left out, as both versions make the same pages: a page kept' in t;good=good and 'LEFT OUT' not in t or end_=='success' and same
        came[name]=(good,had,no,'it ran out of time' if end_=='cancelled' else 'it isn’t over' if end_=='unfinished' else 'it was left out' if 'LEFT OUT' in t else 'it says nothing that it looked at' if end_=='success' and not had else why if not good else '',int(secs))
    return note['note'].split()[0],came
def shared(tests,d):
    "The tests as they are given to GitHub's computers: one that takes more than five minutes, and can be shared out, in as many as bring each under that"
    out=[];times=who.load('times.json')
    for t in tests:
        f=f'{d}/tests/{t.split()[0]}';n=min(6,-(-times.get(t,times.get(t.split()[0],0))//300)) if os.path.exists(f) and 'engine.share(' in open(f,encoding='utf-8').read() else 1;out+=[f'{t} {i+1}/{n}' for i in range(n)] if n>1 else [t]
    return out
def daily():
    "Every test there is, on what is live"
    git('fetch','-q','-f','origin','refs/tags/live:refs/tags/live');live=git('rev-parse','--short','live^{commit}').stdout.strip();c,came=there_(given) if given else (live,{});every=[t.split('/')[1] for t in git('ls-tree','--name-only',c,'tests/').stdout.split() if t.endswith(('.py','.mjs'))];h=set(json.loads(git('show',c+':team/owners.json').stdout).get('helpers',[]))|set(who.ALL['helpers'])
    # places.py is about this machine, and cameras.py runs others that are in the list themselves
    light=[t for t in every if t.endswith('.mjs') and "import './place.mjs'" not in git('show',f'{c}:tests/{t}').stdout and t not in h];l=[{'tv.py':'tv.py 960x540','foot.py':'foot.py 375 553'}.get(t,t) for t in every if t not in h and t not in light and t not in('places.py','cameras.py')]
    top=TOP+'/live';os.makedirs(top);subprocess.run(['tar','x','-C',top],input=git('archive',c,text=False).stdout,check=True);l=shared(l,top)
    if not given:return print(f'Every test, on what is live, {live}: {len(l)} there, and {len(light)} small ones here when it is read back. For the head agent to start:\n'+shlex.join([f'{place.TOP}/cloud.sh',live,*l])+'\nAnd then: python3 team/check.py --daily --from FOLDER')
    bad=[]
    if c!=live:print(f'That run was of {c}. What is live now is {live}')
    for t in light:
        r=subprocess.run(['timeout','-k','5','120','node','tests/'+t],cwd=top,capture_output=True,text=True,env={**os.environ,'QUIZ_KIT':KIT,'QUIZ_OLD':top+'/worker/worker.js'});good,had,no,why,said=judged({'code':r.returncode,'said':r.stdout+r.stderr+('\nIt ran out of time, after 120 seconds' if r.returncode==124 else '')});came[t]=(good,had,no or said[-1:],why,0)
    for t in[*l,*light]:
        v=came.get(t)
        if not v or not v[0]:bad.append(t);print(f"NO  {t}: "+(v[3] if v else 'it wasn’t run'),*(f'\n    {z.strip()[:300]}' for z in (v[2][:6] if v else [])))
    print('Seconds, with about 45 for setting up each: '+', '.join(f'{t} {came[t][4]}' for t in sorted((t for t in l if t in came),key=lambda t:-came[t][4])))
    return print(f'{len(l)+len(light)-len(bad)} of {len(l)+len(light)} tests are right on what is live, {c}'+('. Not right: '+', '.join(bad) if bad else '')) or bool(bad)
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
    times=who.load('times.json');cost=lambda t:times.get(t,120);tests=sorted(tests,key=cost,reverse=True);small=[t for t in tests if cost(t)<=20];print(f"{len(tests)} tests go with them: "+', '.join([f'{t} ({cost(t)} s)' for t in tests if t not in small]+([f"{len(small)} that take {sum(map(cost,small))} s between them"] if small else [])) if tests else 'No tests go with them')
    if who.nobodys(l):print('Changed, in nobody’s list of tests, and not run: '+', '.join(who.nobodys(l)))
    if inside:print(f"The service has {', '.join(inside[:5])}{' and more' if len(inside)>5 else ''} inside it: the Worker has to be put in place too")
    print('The long proof is needed, for '+', '.join(x['needs'][:4])+(f" and {len(x['needs'])-4} more" if len(x['needs'])>4 else '')+'. Its parts: '+' '.join(x['parts']) if x['needs'] else 'The long proof isn’t needed',flush=True)
    if just:return 0
    heavy=[t for t in tests if t.split()[0] not in who.light(NOW)];halves=len(json.loads(re.search(r'(?m)^RUN=(\[\[.*?\]\])',open(f'{NOW}/tests/changeover.py',encoding='utf-8').read())[1]));parts=['proof '+q for p in x['parts'] for q in([f'run-{i+1}' for i in range(halves)] if p=='run' else [p])] if x['needs'] else []
    if there:
        c=git('rev-parse','--short','HEAD').stdout.strip();git('fetch','-q','origin','+refs/heads/*:refs/remotes/origin/*');may=subprocess.run([sys.executable,f'{place.TOP}/cloud-may.py',c],capture_output=True,text=True)
        why='there are changes that aren’t committed' if dirty else f'{c} isn’t on the hub yet' if not git('branch','-r','--contains',c).stdout.strip() else (may.stdout+may.stderr).strip()[:600] if may.returncode else ''
        if why:return print('IT HAS TO RUN HERE, as it is now: '+why) or 1
        return print('For the head agent to start:\n'+shlex.join([f'{place.TOP}/cloud.sh',c,*shared(heavy,NOW),*parts])+'\nAnd then, with the folder that it names at its end: python3 team/check.py --from FOLDER')
    came={}
    if given:
        try:c,came=there_(given)
        except Exception as e:return print(f'IT CAN’T GO OUT: {given} can’t be used ({type(e).__name__}: {e})') or 1
        if dirty or git('rev-parse',c+'^{tree}').stdout!=git('rev-parse','HEAD^{tree}').stdout:return print(f'IT CAN’T GO OUT: that run was of {c}, and this copy isn’t the same') or 1
        print(f'From GitHub’s computers, {c}, {len(came)} at once, the longest {max(v[4] for v in came.values())} s:')
        for t in [*shared(heavy,NOW),*parts]:
            v=came.get(t);print(f"{'ok ' if v and v[0] else 'NO '} {t}: "+('it wasn’t run there' if not v else f'{v[1]} right, {v[4]} s' if v[0] and v[1] else 'left out, as both versions make the same pages' if v[0] else v[3]),*(f'\n    {z.strip()[:300]}' for z in (v[2][:6] if v and not v[0] else [])))
            if not(v and v[0]):bad.append(f"{t}: {v[3] if v else 'it wasn’t run there'}")
        tests=[t for t in tests if t not in heavy]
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
        *_,s,p=begin(LIVE,t);p.wait();q=judged(result(s));mark=lambda l:{re.sub(r'\d+','',z)[:90] for z in l}
        if q[0]:bad.append(f'{t}: {why}');print('    It passes on what is live')
        elif mark(no or said[-1:])<=mark(q[2] or q[4][-1:]):notes.append(f'{t} fails on what is live too, in the same way');print('    It fails on what is live too, in the same way')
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
    print('IT CAN GO OUT'+(', with the Worker' if inside else '')+('. But '+'; '.join(notes) if notes else ''));return 0
try:c=daily() if every_ else go()
finally:end()
sys.exit(c)
