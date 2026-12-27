# The places on the machine (place.py, place.mjs) and the stand-in for the video service, with small programs in a folder of their own: python3 maker/tests/places.py
import fcntl,json,os,re,shutil,signal,socket,subprocess,sys,tempfile,time
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here)
from local import free
TOP=tempfile.mkdtemp(prefix='quiz-places-');LOG=TOP+'/log';PORT=free(1)[0];bad=[];n=0
E={**{k:v for k,v in os.environ.items() if k not in('HAVE_SLOT','KIT_LIGHT','QUIZ_FOR','QUIZ_FRONT')},'QUIZ_PLACES':TOP,'QUIZ_VIDEO':str(PORT),'QUIZ_NEED':'50','QUIZ_GROWS':'0','QUIZ_THIRD':'101,0,0','PYTHONUNBUFFERED':'1'}
def ok(v,t,more=''):
    global n;n+=1;print('ok ' if v else 'NO ',t,'' if v else more,flush=True)
    if not v:bad.append(t)
open(TOP+'/kit.py','w').write(f"import sys;sys.path.insert(0,{here!r});import place;HELD=place.for_kit()\n")
# Says when it begins and ends. With words after its time it starts those as well, and waits for them
open(TOP+'/one.py','w').write(f"import sys,time,subprocess;sys.path.insert(0,{TOP!r})\nimport kit\ndef say(w):open({LOG!r},'a').write(f'{{w}} {{sys.argv[1]}} {{time.time()}}\\n')\nsay('begin')\nif sys.argv[3:]:subprocess.run(sys.argv[3:])\ntime.sleep(float(sys.argv[2]));say('end')\n")
open(TOP+'/one.mjs','w').write(f"import '{here}/place.mjs';import fs from 'node:fs';const say=w=>fs.appendFileSync({LOG!r},`${{w}} ${{process.argv[2]}} ${{Date.now()/1000}}\\n`);say('begin');await new Promise(r=>setTimeout(r,process.argv[3]*1000));say('end');process.exit(0)")
def go(name,secs,*more,node=False,**env):return subprocess.Popen([*(['node',TOP+'/one.mjs'] if node else [sys.executable,TOP+'/one.py']),name,str(secs),*more],env={**E,**env},stdout=open(f'{TOP}/{name}.txt','w'),stderr=subprocess.STDOUT)
said=lambda name:open(f'{TOP}/{name}.txt').read()
def log():return [(w,x,float(t)) for w,x,t in (l.split() for l in open(LOG))] if os.path.exists(LOG) else []
def until(f,most=20):
    at=time.time()
    while time.time()-at<most:
        if f():return time.time()-at
        time.sleep(.1)
def begun(x):return any(w=='begin' and y==x for w,y,_ in log())
def most(l):
    k=m=0
    for w,_,_ in sorted(l,key=lambda x:x[2]):k+=1 if w=='begin' else -1;m=max(m,k)
    return m
def asked(p):
    "Whether a program is in the queue"
    for f in os.listdir(TOP+'/queue') if os.path.isdir(TOP+'/queue') else []:
        try:
            if json.load(open(f'{TOP}/queue/{f}'))['of']==p.pid:return True
        except (OSError,ValueError):pass
there=lambda:socket.socket().connect_ex(('127.0.0.1',PORT))==0
def fresh():
    if os.path.exists(LOG):os.unlink(LOG)
try:
    l=[]
    for i,(x,node) in enumerate((('a',False),('b',True),('c',False),('d',True),('e',False))):p=go(x,1.5,node=node);l.append(p);until(lambda:begun(x) or asked(p),10)
    for p in l:p.wait(60)
    ok(most(log())==2 and len(log())==10,'five at once, two of them node: never more than two run',str(log()));ok([x for w,x,_ in log() if w=='begin']==list('abcde'),'and they come in the order they asked in',str(log()));ok('waiting for a place' in said('c') and 'has a place, after' in said('c'),'whoever waits says for what, and how long it was',said('c'))
    ok(there(),'the stand-in for the video service is there');at=until(lambda:not there(),30);ok(at is not None,'and it ends by itself when nobody needs it')
    for node in(False,True):
        fresh();a,b=go('a',60,node=node),go('b',60);until(lambda:begun('a') and begun('b'));c=go('c',0);time.sleep(2);early=begun('c');a.kill();a.wait();at=until(lambda:begun('c'),10);ok(not early and at is not None,f"{'a node test' if node else 'a script'} killed halfway: its place is free again",f'{early} {at}');b.kill();b.wait();c.wait()
    fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));c,d=go('c',0),go('d',0);time.sleep(2);c.kill();c.wait();a.kill();a.wait();ok(until(lambda:begun('d'),10) is not None and not begun('c'),'whoever is killed while waiting holds nobody up');b.kill();b.wait();d.wait()
    fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));c=go('c',0,HAVE_SLOT='1',KIT_LIGHT='1',QUIZ_LATE='2');time.sleep(4);ok(not begun('c'),'HAVE_SLOT and KIT_LIGHT don’t go past the queue');w=said('c');ok('still waiting for a place' in w and f'one.py a 60 ({a.pid}' in w and f'one.py b 60 ({b.pid}' in w,'after a time it says who has the places',w);[p.kill() for p in(a,b)];[p.wait() for p in(a,b,c)]
    # Two that hold both places, then the rest one after another: who comes in which order
    def queue(*l,**env):
        "l: (name, seconds, what for). Gives the order they began in, and what the list said"
        fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));P=[]
        for x,s,w in l:P.append(go(x,s,**env,**({'QUIZ_FOR':w} if w else {})));until(lambda:len(os.listdir(TOP+'/queue'))==len(P))
        w=here_();a.kill();a.wait();until(lambda:sum(k=='begin' for k,*_ in log())==len(l)+2,60);b.kill();[p.wait() for p in(b,*P)];return[x for k,x,_ in log() if k=='begin'][2:],w
    here_=lambda:subprocess.run([sys.executable,here+'/place.py'],env=E,capture_output=True,text=True).stdout
    r,w=queue(('c',.1,''),('d',.1,'safety: The call begins with Join'),('e',.1,'named: Play again starts the same quiz'),('f',.1,'later: x'),('g',.1,'named'));ok(r==list('edcfg'),'what the owner named comes first, then safety, then the rest, and who says it without the job is with the rest',str(r));ok(w.index('NAMED: Play again')<w.index('SAFETY: The call')<w.index('one.py c .1' if 'one.py c .1' in w else 'one.py c 0.1') and 'NAMED: Play again' in w.split('e 0.1')[1].split('\n')[0] and w.count('NAMED')==1,'and the list is in that order, with the job’s words',w);ok('named: Play again' in open(TOP+'/front.log').read(),'and the words are kept')
    json.dump({'one.py c 0.1':[300,20,30],'one.py d 0.1':[5,4],'one.py e 0.1':[50,60,55]},open(TOP+'/took.json','w'));r,w=queue(('c',.1,''),('d',.1,''),('e',.1,''));ok(r==list('dec') and 'takes about 300 s' in w,'the short come before the long, by the longest of the last three times',f'{r} {w}');k=json.load(open(TOP+'/took.json'));ok(k['one.py d 0.1'][:2]==[5,4] and len(k['one.py d 0.1'])==3 and len(k['one.py c 0.1'])==3 and k['one.py c 0.1'][-1]<5 and 'one.py a 60' not in k,'what each took is written down as it ends, and not when it was killed',str(k))
    fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));c=go('c',.1,QUIZ_PATIENCE='2');time.sleep(3);d=go('d',.1,QUIZ_PATIENCE='2');time.sleep(1);a.kill();a.wait();until(lambda:begun('c') and begun('d'),10);b.kill();[p.wait() for p in(b,c,d)];ok([x for k,x,_ in log() if k=='begin'][2:]==['c','d'],'one that has waited long comes before a shorter one',str(log()))
    fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));c=go('c',.5,'node',TOP+'/one.mjs','in3','0',QUIZ_THIRD='-1,0,1');ok(until(lambda:('end','in3') in [(k,x) for k,x,_ in log()],8) is not None,'a node test that is started by a program with the third place needs none of its own',str(log())+here_());a.kill();b.kill();[p.wait() for p in(a,b,c)]
    # The rule that kit.py had before there was one order: the oldest in the queue first
    open(TOP+'/old.py','w').write(f"import fcntl,os,sys,time\nQ={TOP!r}+'/queue';me=f'{{time.time_ns()}}-{{os.getpid()}}';open(Q+'/'+me,'w').close();h=None\nwhile not h:\n    if sorted(os.listdir(Q))[:1]==[me]:\n        for i in(1,2):\n            f=open({TOP!r}+f'/slot{{i}}.lock','a')\n            try:fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);h=f;break\n            except OSError:f.close()\n    time.sleep(.2)\nos.unlink(Q+'/'+me);open({LOG!r},'a').write(f'begin {{sys.argv[1]}} {{time.time()}}\\n');time.sleep(.5);open({LOG!r},'a').write(f'end {{sys.argv[1]}} {{time.time()}}\\n')\n")
    json.dump({'one.py c 0.5':[900]},open(TOP+'/took.json','w'));fresh();a,b=go('a',60),go('b',60);until(lambda:begun('a') and begun('b'));c=go('c',.5);until(lambda:asked(c));o=[subprocess.Popen([sys.executable,TOP+'/old.py',x]) for x in('old1','old2')];until(lambda:len(os.listdir(TOP+'/queue'))==3);w=here_();a.kill();b.kill();at=until(lambda:sum(k=='end' for k,*_ in log())==3,20);ok(at is not None and w.count('by an older rule')==2,'two versions of the rule at once: nobody stands still',f'{log()} {w}');[(p.kill(),p.wait()) for p in(a,b,c,*o)]
    # An older copy of the rule beside a hub that has a newer one
    g=TOP+'/older';os.makedirs(g+'/tests');git=lambda *x:subprocess.run(['git','-c','user.name=x','-c','user.email=x@example.com','-C',g,*x],check=True,capture_output=True);git('init','-q','-b','main');rule=open(here+'/place.py',encoding='utf-8').read();open(g+'/tests/place.py','w',encoding='utf-8').write(rule.replace("print('go',flush=True)","print('by the rule of the hub',flush=True);print('go',flush=True)").replace("signal.signal(signal.SIGPIPE,signal.SIG_DFL);","print('by the rule of the hub');"));shutil.copy(here+'/video.py',g+'/tests');git('add','.');git('commit','-qm','x');git('clone','-q','--bare',g,TOP+'/hub.git');c=go('c',0,node=True);c.wait(20);ok('by the rule of the hub' in said('c') and here_().startswith('by the rule of the hub') and here_().count('MB free')==1,'an older copy of the rule goes by the one in the hub, for a node test and from the command line',said('c')+here_());open(TOP+'/bare.py','w').write(f"import types,subprocess,sys;s=subprocess.run(['git','--git-dir={TOP}/hub.git','show','main:tests/place.py'],capture_output=True,text=True).stdout;m=sys.modules['place']=types.ModuleType('place');m.__file__='{TOP}/none/tests/place.py';exec(compile(s,m.__file__,'exec'),m.__dict__);h=m.for_kit();print('had a place',h[0] is not None)");r=subprocess.run([sys.executable,TOP+'/bare.py'],env=E,capture_output=True,text=True,timeout=60);ok('had a place True' in r.stdout,'kit.py has the rule from the hub in a copy that has no tests/place.py',r.stdout+r.stderr[-400:])
    shutil.rmtree(TOP+'/hub.git')
    fresh();l=[go(x,3,QUIZ_THIRD='-1,0,1') for x in 'abcd'];w=until(lambda:'place 3' in here_(),12);[p.wait() for p in l];ok(most(log())==3 and w is not None,'while the machine is quiet three run, and never four',str(log()));fresh();l=[go(x,2,QUIZ_THIRD='-1,999999,1') for x in 'abc'];[p.wait() for p in l];ok(most(log())==2,'with too little memory for a third there are two',str(log()));fresh();l=[go(x,3,QUIZ_THIRD='-1,0,9') for x in 'abc'];[p.wait() for p in l];ok(most(log())==2,'nor before the processors have been watched for long enough',str(log()))
    h=open(TOP+'/slot1.lock','w');h.write(json.dumps({'of':1,'kind':'named','job':'The one before'}));h.flush();fcntl.flock(h,fcntl.LOCK_EX);w=here_();ok('place 1' in w and 'The one before' not in w,'the words of whoever had a place before aren’t with whoever has it now',w);h.close()
    # A folder whose pages and service are started by the first script that needs them, and end after the last
    W,A=free(2);F=TOP+'/dev';os.makedirs(F);kit=open(TOP+'/kit.py').read();open(F+'/kit.py','w').write(f"B='http://localhost:{W}/quizzes/';API='http://localhost:{A}'\n"+kit);open(F+'/one.py','w').write(open(TOP+'/one.py').read().replace(repr(TOP)+')',repr(F)+')',1))
    open(F+'/start.sh','w').write(f"cd {F};echo start >> did;for p in {W} {A};do python3 -c \"import socket;socket.create_connection(('127.0.0.1',$p),1)\" 2>/dev/null || (setsid python3 -m http.server $p >/dev/null 2>&1 </dev/null &);done;for i in $(seq 50);do python3 -c \"import socket;socket.create_connection(('127.0.0.1',{A}),1)\" 2>/dev/null && break;sleep .1;done\n");open(F+'/stop.sh','w').write(f'echo stop >> {F}/did;pkill -f "http.server ({W}|{A})";true\n');did=lambda:open(F+'/did').read().split() if os.path.exists(F+'/did') else [];up=lambda:all(socket.socket().connect_ex(('127.0.0.1',p))==0 for p in(W,A))
    def dev(x,s,node=False,**env):e={**E,'QUIZ_AFTER':'2',**env};return subprocess.Popen(['node',TOP+'/run.mjs',x,str(s)] if node else [sys.executable,F+'/one.py',x,str(s)],env={**e,'QUIZ_API':f'http://localhost:{A}','QUIZ_KIT':F},stdout=open(f'{TOP}/{x}.txt','w'),stderr=subprocess.STDOUT)
    shutil.copy(TOP+'/one.mjs',TOP+'/run.mjs');fresh();a=dev('a',3);until(lambda:begun('a'));u=up();b=dev('b',3);a.wait();b.wait();u=u and up();ok(u and did()==['start','start'] and 'were started, in' in said('a'),'a script finds its pages and its service there, and the next one the pages as they are now',f'{did()} {said("a")}');ok(until(lambda:not up(),10) is not None and did()[-1]=='stop','and they end after the last',str(did()))
    fresh();a=dev('a',60);until(lambda:begun('a'));a.kill();a.wait();ok(until(lambda:not up(),10) is not None,'also when it was killed');fresh();a=dev('a',1,node=True);a.wait(30);ok('were started, in' in said('a') and until(lambda:not up(),10) is not None,'and for run.mjs',said('a'))
    subprocess.run(['bash',F+'/start.sh']);had=len(did());fresh();a=dev('a',.5);a.wait();time.sleep(4);ok(up() and len(did())==had,'those that were started by hand are left alone',str(did()));subprocess.run(['bash',F+'/stop.sh']);a=dev('a',.5,KEEP='1');a.wait();time.sleep(4);ok(up(),'and those with KEEP=1 stay');subprocess.run(['bash',F+'/stop.sh'])
    r=[subprocess.run([sys.executable,here+'/place.py',*x],env=E,capture_output=True,text=True,timeout=20) for x in(['--who'],['--front'],['--named','echo','hello'],['--safety'],['-h'])];ok(all(x.returncode==2 and 'COMMAND' in x.stdout and 'hello' not in x.stdout for x in r),'a word that begins with a dash gives the help and ends',str(r))
    fresh();a,b=go('a',0,sys.executable,TOP+'/one.py','in','0'),go('b',0,'node',TOP+'/one.mjs','in2','0');ok(until(lambda:{'in','in2'}<={x for w,x,_ in log() if w=='end'},20) is not None,'what a program with a place starts needs none of its own',str(log()));a.wait(20);b.wait(20)
    fresh();a=subprocess.Popen(['bash','-c',f'exec 9>>{TOP}/slot1.lock;flock 9;{sys.executable} {TOP}/one.py sh 0;sleep 3'],env=E,stdout=subprocess.DEVNULL);b=go('b',9);w=until(lambda:begun('sh'),8);r=subprocess.run([sys.executable,here+'/place.py'],env=E,capture_output=True,text=True).stdout;ok(w is not None and f'({a.pid},' in r,'a shell that has locked a place counts as having it, and what it starts goes on',f'{w} {r}');a.wait();b.kill();b.wait()
    m=int(next(l for l in open('/proc/meminfo') if l.startswith('MemAvailable')).split()[1])//1024
    fresh();a=go('a',0,QUIZ_NEED=str(m*2));time.sleep(3);ok(not begun('a') and 'waiting for memory' in said('a'),'without enough memory nothing starts, and it says so',said('a'));a.kill();a.wait()
    fresh();e=dict(QUIZ_NEED=str(int(m*.6)),QUIZ_GROWS='5');a=go('a',9,**e);until(lambda:begun('a'));b=go('b',0,**e);time.sleep(2.5);early=begun('b');at=until(lambda:begun('b'),10);ok(not early and at is not None and 'has just begun' in said('b'),'the memory that a test which has just begun will take is kept for it',f'{early} {at} {said("b")}');a.wait();b.wait()
    r=subprocess.run([sys.executable,here+'/place.py',sys.executable,'-c','import sys;sys.exit(3)'],env=E);ok(r.returncode==3,'place.py runs a command, and ends as it does',str(r.returncode))
    fresh();a=subprocess.Popen([sys.executable,here+'/place.py',sys.executable,TOP+'/one.py','x','60'],env=E,stdout=subprocess.DEVNULL);until(lambda:begun('x'));a.kill();a.wait();time.sleep(.5);r=subprocess.run(['pgrep','-f',TOP+'/one.py x 60'],capture_output=True,text=True).stdout;ok(not r,'and when it is killed the command ends too',r)
finally:
    subprocess.run(['pkill','-f',TOP+'/']);until(lambda:not there(),15);shutil.rmtree(TOP,ignore_errors=True)
import importlib;os.environ['QUIZ_THIRD']='35,0,2';import place;importlib.reload(place);place.idle();time.sleep(2.2);a=place.idle();B=[subprocess.Popen([sys.executable,'-c','while 1:pass']) for _ in range(os.cpu_count()*2)];time.sleep(3);place.SEEN.clear();place.idle();time.sleep(2.2);b=place.idle();[p.kill() for p in B];ok(0<=b<=a<=100 and b<15 and not place.quiet(),'how idle the processors were is read rightly: busy is not quiet',f'{a} {b}')
print(f'{len(bad)} of {n} FAILED' if bad else f'All {n} passed');sys.exit(bool(bad))
