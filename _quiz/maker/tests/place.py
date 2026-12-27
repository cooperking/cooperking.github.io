# The places there are on this machine for whatever takes much of it: a browser script, a test that starts a service or a big node, and each part of tests/changeover.py. There are two, and a third while the machine is quiet. None is given while too little memory is free.
#   python3 tests/place.py             who has the places, who waits, in the order they will come, and the memory that is free
#   python3 tests/place.py COMMAND…    runs a command that has a place
#   python3 tests/place.py --named "THE JOB" COMMAND…     the same, for a fault that the owner named
#   python3 tests/place.py --safety "THE JOB" COMMAND…    the same, for safety
# QUIZ_FOR="named: THE JOB" or QUIZ_FOR="safety: THE JOB" says it for a script that takes its own place. The job's words are in the list, and in front.log. --front is another word for --named.
# The order: what the owner named, then safety, then the rest. Within each, whoever has waited PATIENCE seconds, and then the short before the long, by the longest of the last three times that each took (took.json; for one that isn't known with these words, what it took without any, or 120 seconds).
# A browser script takes a place by loading kit.py. A node test takes one with: import './place.mjs'. Both, and any other copy of this file, go by the one in the hub's main: what changes here counts for everybody once it is pushed. A script that takes its places itself sets LATER before it loads kit.py, and calls take().
# Whatever a program with a place has started needs none of its own. HAVE_SLOT=1 is ignored without such a program.
# While a script that has loaded kit.py runs, there is a stand-in for the video service on port VIDEO (tests/video.py). The first that needs it starts it, and it ends by itself when nobody does.
# A script that has loaded kit.py, and run.mjs, joining.mjs and any.mjs, find the pages and the service of their folder there: if they don't answer, the folder's start.sh is run, and stop.sh AFTER seconds after the last script that used them. Those that somebody has started by hand are left alone, and so are the others with KEEP=1 or while the folder has a file named keep.
# RULE: one more whenever the order changes. Whoever waits writes down which rule it goes by, and waits for nobody with an older one: those wait for it, so that two rules never wait for each other
import atexit,ctypes,fcntl,json,os,re,signal,socket,subprocess,sys,threading,time
TOP=os.environ.get('QUIZ_PLACES') or '/home/claude/w4';QUEUE=TOP+'/queue';FILES=[f'{TOP}/slot{i}.lock' for i in(1,2,3)];VIDEO=int(os.environ.get('QUIZ_VIDEO') or 8792);LATER=False;RULE=2
# NEED: the MB that have to be free for a place to be given. GROWS: how many seconds a program takes to come to its size, during which as much is kept free for it. LATE: after how many seconds, and each time as many again, whoever waits says who has the places
NEED,GROWS,LATE,PATIENCE=[int(os.environ.get(k) or n) for k,n in(('QUIZ_NEED',1500),('QUIZ_GROWS',90),('QUIZ_LATE',600),('QUIZ_PATIENCE',1200))]
# The third place is given while the processors have had nothing to do for more than the first of these, in percent, over the last so many seconds, the third, and more MB than the second are free
QUIET=[float(x) for x in(os.environ.get('QUIZ_THIRD') or '35,2500,60').split(',')];KINDS=['named','safety','rest']
def free():return next(int(l.split()[1]) for l in open('/proc/meminfo') if l.startswith('MemAvailable'))//1024
def stat(p):
    "What the system says of a program: [state, the one that started it, …], or nothing when it has ended"
    try:l=open(f'/proc/{p}/stat').read().rsplit(')',1)[1].split()
    except OSError:return[]
    return[] if l[0]=='Z' else l
BOOT=next((int(l.split()[1]) for l in open('/proc/stat') if l.startswith('btime')),0) if os.path.exists('/proc/stat') else 0
def start(p):
    "When a program began"
    l=stat(p);return BOOT+int(l[19])/os.sysconf('SC_CLK_TCK') if l else 0
def above(p):
    "The programs that started this one, from itself up"
    l=[]
    while p>1 and stat(p):l.append(p);p=int((stat(p) or [0,0])[1])
    return l
def words(p):
    try:return open(f'/proc/{p}/cmdline').read().split('\0')[:-1]
    except OSError:return[]
def whose(p):
    "The program that a place is for: for the helper of place.mjs, the test that started it"
    w=words(p);return int(w[w.index('--for')+1]) if '--for' in w and any(x.endswith('place.py') for x in w) else p
def keeps(f,p):
    "The program that has a lock which p took: p, or when that has ended, the first of those it was left to"
    if stat(p):return whose(p)
    l=[]
    for q in filter(str.isdigit,os.listdir('/proc')):
        try:
            for d in os.listdir(f'/proc/{q}/fd'):
                if os.readlink(f'/proc/{q}/fd/{d}')==os.path.realpath(f) and 'FLOCK' in open(f'/proc/{q}/fdinfo/{d}').read():l.append(int(q))
        except OSError:pass
    return min(l,key=start,default=p)
def have():
    "Who has the places: {number: (program, since)}"
    files={os.stat(f).st_ino:(i,os.stat(f).st_mtime) for i,f in enumerate(FILES,1) if os.path.exists(f)};got={}
    for l in open('/proc/locks'):
        w=l.split()
        if w[1]=='FLOCK' and int(w[5].split(':')[2]) in files:i,at=files[int(w[5].split(':')[2])];p=keeps(FILES[i-1],int(w[4]));got[i]=(p,max(at,start(p)))
    return got
def named(p):
    try:where=os.readlink(f'/proc/{p}/cwd')
    except OSError:where='?'
    return f"{' '.join(os.path.basename(x) for x in words(p) if not x.startswith('-'))[:70]} ({p}, in {where.replace(TOP+'/','')})"
def test(p):
    "What a program is called where the times are kept: the script and the words it was given, without what runs it"
    w=[os.path.basename(x) for x in words(p)]
    while w and (w[0] in('python3','python','node','bash','sh','env','nohup','timeout','place.py','withplace.py') or w[0][:1]=='-' or '=' in w[0] or ' ' in w[0] or w[0].isdigit()):w.pop(0)
    return' '.join([*w[:4],*filter(None,[os.environ.get('QUIZ_PART')])])[:80]
def out(n):
    try:os.unlink(f'{QUEUE}/{n}')
    except OSError:pass
def said(f):
    "What a file of the queue or of a place says of the program that is in it"
    try:o=json.load(open(f,encoding='utf-8'));return o if isinstance(o,dict) else {}
    except (OSError,ValueError):return{}
def waiting(all=True):
    "Who waits, in the order they will have places. Whoever has ended is taken out. all: those with an older rule as well"
    l=[]
    for n in os.listdir(QUEUE) if os.path.isdir(QUEUE) else []:
        at,p=n.split('-');s=start(int(p));at=int(at)/1e9;o=said(f'{QUEUE}/{n}');long=time.time()-at>PATIENCE
        if s and s<=at+2 and not all and o.get('rule',0)<RULE:continue
        if s and s<=at+2:l.append(((KINDS.index(o.get('kind','named' if n[0]=='0' else 'rest')),not long,at if long else o.get('secs',120),at),n))
        else:out(n)
    return[n for _,n in sorted(l)]
def job(o):return f"  {o['kind'].upper()}: {o['job']}" if o.get('job') else ''
def told():
    l=[]
    for i,(p,at) in sorted(have().items()):o=said(FILES[i-1]);l.append(f'place {i} has been with {named(p)} for {max(0,time.time()-at)/60:.0f} minutes{job(o) if o.get("of")==p else ""}')
    return'; '.join(l) or 'nobody has a place'
def times(name=None,secs=None):
    "The longest of the last three times that each test took, in seconds. With a name and a time, that is written down first"
    with open(TOP+'/took.json','a+',encoding='utf-8') as f:
        fcntl.flock(f,fcntl.LOCK_EX);f.seek(0)
        try:o=json.load(f)
        except ValueError:o={}
        if name:o[name]=[*o.get(name,[]),round(secs)][-3:];f.truncate(0);f.write(json.dumps(o,indent=0,sort_keys=True));f.flush()
    return{k:max(l) for k,l in o.items()}
SEEN=[]
def idle():
    "How much of the last QUIET[2] seconds the processors had nothing to do, in percent, from what this program has seen of them. None until it has seen so many"
    l=[int(x) for x in open('/proc/stat').readline().split()[1:9]];SEEN.append((time.time(),l[3]+l[4],sum(l)))
    while len(SEEN)>2 and SEEN[1][0]<=SEEN[-1][0]-QUIET[2]:SEEN.pop(0)
    (a,b,c),(d,e,f)=SEEN[0],SEEN[-1];return 100*(e-b)/(f-c) if d-a>=QUIET[2] and f>c else None
def quiet():n=SEEN and idle();return bool(n is not None and n!=[] and n>QUIET[0] and free()>QUIET[1])
def take(who=None):
    "Waits for a place and gives it. It is let go when what is given is closed, or when this program ends, however it ends. None when a program above has one already"
    me_=who or os.getpid()
    if not os.path.isdir(TOP) or not os.path.exists('/proc/locks') or {p for p,_ in have().values()}&set(above(me_)):return None
    kind,_,words_=(os.environ.get('QUIZ_FOR') or 'named: '+os.environ.get('QUIZ_FRONT','')).partition(':');kind,words_=kind.strip().lower(),' '.join(words_.split())[:200]
    if kind not in KINDS or not words_:
        if os.environ.get('QUIZ_FOR'):print('QUIZ_FOR says "named: THE JOB" or "safety: THE JOB". This waits with the rest',flush=True)
        kind,words_='rest',''
    name=test(me_);T=times();o={'of':me_,'rule':RULE,'kind':kind,'job':words_,'test':name,'secs':T.get(name) or T.get(name.split(' ')[0],120)};os.makedirs(QUEUE,exist_ok=True);began=time.time();me=f'{time.time_ns()}-{os.getpid()}';open(f'{QUEUE}/{me}','w',encoding='utf-8').write(json.dumps(o));told_='';late=LATE
    if words_:open(TOP+'/front.log','a',encoding='utf-8').write(f"{time.strftime('%d %b %H:%M')} {named(me_)}: {kind}: {words_}\n")
    try:
        while True:
            idle();l=waiting(False);n=l.index(me) if me in l else 0;why=f'a place ({n} before it)' if n else 'a place'
            if not n:
                for i,f in enumerate(FILES,1):
                    if i>2 and not quiet():break
                    h=open(f,'a',encoding='utf-8')
                    try:fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB)
                    except OSError:h.close();continue
                    grown=sum(NEED for j,(p,at) in have().items() if j!=i and time.time()-at<GROWS)
                    if free()>=NEED+grown:
                        h.truncate(0);h.write(json.dumps(o));h.flush();os.utime(f)
                        if told_:print(f'has a place, after {time.time()-began:.0f} seconds',flush=True)
                        h.name_,h.at_=name,time.time();return h
                    h.close();why=f'memory ({NEED+grown} MB have to be free, for this and for one that has just begun)' if grown else f'memory ({NEED} MB have to be free)';break
            if why.split(' (')[0]!=told_:told_=why.split(' (')[0];print(f'waiting for {why}'+(f'. {free()} MB are free' if told_=='memory' else ''),flush=True)
            if time.time()-began>late:late+=LATE;print(f'still waiting for {why}, after {(time.time()-began)/60:.0f} minutes. {free()} MB are free. {told()}',flush=True)
            time.sleep(1)
    finally:out(me)
def took(h):
    "Writes down how long whoever had this place took"
    if h and h.name_:times(h.name_,time.time()-h.at_)
def there(port):
    with socket.socket() as s:s.settimeout(1);return s.connect_ex(('127.0.0.1',port))==0
def hub(f):
    "A test file as the hub's main has it, or nothing without a hub"
    r=subprocess.run(['git','--git-dir='+TOP+'/hub.git','show','main:tests/'+f],capture_output=True,text=True);return r.stdout if not r.returncode else ''
def video():
    "Sees that the stand-in for the video service is there for as long as what this gives stays open"
    if not os.path.isdir(TOP):return None
    h=open(TOP+'/video.lock','a');fcntl.flock(h,fcntl.LOCK_SH)
    if not there(VIDEO):
        s=hub('video.py') or open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'video.py'),encoding='utf-8').read();f=f'{TOP}/video-{os.getpid()}.py';open(f,'w',encoding='utf-8').write(s)
        subprocess.Popen([sys.executable,f,str(VIDEO),TOP+'/video.lock'],stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True,env={**os.environ,'MALLOC_ARENA_MAX':'2','MALLOC_TRIM_THRESHOLD_':'65536','MALLOC_MMAP_THRESHOLD_':'131072'})
        for _ in range(150):
            if there(VIDEO):break
            time.sleep(.1)
        else:print(f'The stand-in for the video service didn’t start on port {VIDEO}',flush=True)
        os.unlink(f)
    return h
AFTER=int(os.environ.get('QUIZ_AFTER') or 20)
def servers(folder,ports):
    "Sees that the pages and the service of a folder are there for as long as what this gives stays open"
    if not all(os.path.exists(f'{folder}/{f}') for f in('start.sh','stop.sh')):return None
    h=open(folder+'/used.lock','a+');fcntl.flock(h,fcntl.LOCK_SH);began=time.time();mine=folder+'/started-by-place'
    with open(folder+'/starting.lock','a') as one:
        fcntl.flock(one,fcntl.LOCK_EX);up=all(there(p) for p in ports)
        # Those that this has started are given the pages as they are now. Those started by hand have the pages they were given
        if not up or os.path.exists(mine):
            r=subprocess.run(['bash',folder+'/start.sh'],stdin=subprocess.DEVNULL,capture_output=True,text=True)
            if not all(there(p) for p in ports):print(f'{folder}/start.sh didn’t start the servers: {(r.stdout+r.stderr)[-400:]}',flush=True)
            elif not up:
                print(f'the pages and the service were started, in {time.time()-began:.0f} seconds',flush=True)
                if not os.environ.get('KEEP'):open(mine,'w').close();subprocess.Popen([sys.executable,'-c',OVER,folder,str(AFTER)],stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
        if os.environ.get('KEEP') and os.path.exists(mine):os.unlink(mine)
    return h
# Ends the servers of a folder when nobody has used them for a while, unless they are to stay
OVER="""import fcntl,os,subprocess,sys,time
folder,after=sys.argv[1],int(sys.argv[2]);mine=folder+'/started-by-place';n=0
while os.path.exists(mine) and not os.path.exists(folder+'/keep'):
    time.sleep(1);h=open(folder+'/used.lock','a')
    try:fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB);n+=1
    except OSError:n=0
    if n>=after:subprocess.run(['bash',folder+'/stop.sh'],stdin=subprocess.DEVNULL);os.unlink(mine);break
    h.close()
else:
    if os.path.exists(mine):os.unlink(mine)
"""
def kits():
    "The folder of the kit.py that is loading, and the ports of its pages and its service"
    k=sys.modules.get('kit') or sys.modules.get('__main__');l=[re.search(r':(\d+)',getattr(k,x,'') or '') for x in('B','API')];return(os.path.dirname(os.path.abspath(k.__file__)),[int(m[1]) for m in l]) if all(l) and getattr(k,'__file__',None) else None
def for_kit():
    "What kit.py calls when a script loads it, and keeps"
    if sys.argv[0]=='-c' or LATER:return None
    h=take()
    if h:os.environ['HAVE_SLOT']='1';atexit.register(took,h)
    k=kits();return h,video(),k and servers(*k)
# QUIZ_OWN_RULE=1 goes by this copy, for trying one that isn't pushed
if 'HUBS' not in globals() and not os.environ.get('QUIZ_OWN_RULE'):
    HUBS=hub('place.py')
    # kit.py loads this from the hub's text, for a copy that may not have the file
    if HUBS and os.path.exists(__file__) and HUBS!=open(__file__,encoding='utf-8').read():
        exec(compile(HUBS,__file__,'exec'),globals())
        if __name__=='__main__':sys.exit()
if __name__=='__main__':
    a=sys.argv[1:];die=ctypes.CDLL(None).prctl
    if a[:1]==['--for']:
        # Ends as soon as the test that started it does, whose end closes what this reads from
        def end():
            while os.read(0,99):pass
            if h:took(h)
            for n in waiting():
                if n.endswith(f'-{os.getpid()}'):out(n)
            os._exit(0)
        h=None;threading.Thread(target=end,daemon=True).start();h=take(int(a[1]));m=re.search(r'//localhost:(\d+)',os.environ.get('QUIZ_API') or '');k=os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
        s=servers(os.path.abspath(k),[int(m[1])]) if m and test(int(a[1])).split(' ')[0] in('run.mjs','joining.mjs','any.mjs') else None;print('go',flush=True);threading.Event().wait()
    if a[:1] and a[0] in('--front','--named','--safety') and len(a)>2 and ' ' in a[1].strip():os.environ['QUIZ_FOR']=('safety: ' if a[0]=='--safety' else 'named: ')+a[1];a=a[2:]
    if a and a[0].startswith('-'):print(''.join(l[2:] for l in open(__file__,encoding='utf-8') if l.startswith('#   ')),end='');sys.exit(2)
    if a:h=take();os.environ['HAVE_SLOT']='1';c=subprocess.run(a,preexec_fn=lambda:die(1,signal.SIGTERM)).returncode;c<0 or took(h);sys.exit(c)
    else:
        signal.signal(signal.SIGPIPE,signal.SIG_DFL);l=waiting();print(told().replace('; ','\n'));print(f"{len(l)} waiting{', in this order' if len(l)>1 else ''}")
        for n in l:p=whose(int(n.split('-')[1]));o=said(f'{QUEUE}/{n}');print(f"  {named(p)}, {(time.time()-int(n.split('-')[0])/1e9)/60:.0f} min so far{', takes about %d s'%o['secs'] if o else ''}{', by an older rule' if o.get('rule',0)<RULE else ''}{job(o)}")
        QUIET[2]=2;idle();time.sleep(2.1);print(f'{free()} MB free, the processors idle for {idle() or 0:.0f}% of the last two seconds, load {os.getloadavg()[0]:.1f}')
