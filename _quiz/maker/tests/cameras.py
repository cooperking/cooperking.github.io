# Everything about cameras and connections before a new version goes in place, in one command: python3 maker/tests/cameras.py [part of a name]
# It starts a copy of its own of the pages, the service and the stand-in for the video service, runs each test to its end one after another, and closes them. It ends with CAMERAS WORK or NOT YET.
# A test that fails is run once more by itself, with the stand-in started afresh, and both results are printed: twice is a fault.
# QUIZ_KIT: the folder with kit.py and wm/ (the one above maker/ if not given). SHOTS: where to put pictures of the evening, if anywhere
import http.server,json,os,re,shutil,signal,subprocess,sys,tempfile,threading,time,urllib.request as U
here=os.path.dirname(os.path.abspath(__file__));KIT=os.path.abspath(os.environ.get('QUIZ_KIT') or os.path.join(here,'../..'));only=sys.argv[1] if len(sys.argv)>1 else ''
sys.path.insert(0,here)
from local import free,child
import place;HELD=place.take()
API,WEB,VIDEO,LOOK=free(4);TOP=tempfile.mkdtemp(prefix='quiz-cameras-');runs={}
class Mailer(http.server.BaseHTTPRequestHandler):
    def do_POST(s):s.rfile.read(int(s.headers['content-length']));s.send_response(200);s.end_headers();s.wfile.write(b'{"ok":true}')
    def log_message(s,*a):pass
post=http.server.ThreadingHTTPServer(('localhost',0),Mailer);threading.Thread(target=post.serve_forever,daemon=True).start()
def start(name,cmd,cwd,port,env={}):
    stop(name);runs[name]=subprocess.Popen(cmd,cwd=cwd,stdout=open(f'{TOP}/{name}.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env={**os.environ,**env})
    for _ in range(240):
        time.sleep(.25)
        try:U.urlopen(f'http://localhost:{port}',timeout=3);return
        except U.HTTPError:return
        except Exception:
            if runs[name].poll() is not None:break
    raise SystemExit(f'{name} didn’t start: '+open(f'{TOP}/{name}.log').read()[-600:])
def stop(name):
    p=runs.pop(name,None)
    if p:
        try:os.killpg(p.pid,signal.SIGTERM);p.wait(20)
        except Exception:
            try:os.killpg(p.pid,signal.SIGKILL)
            except Exception:pass
video=lambda:start('video',[sys.executable,os.path.join(here,'video.py'),str(VIDEO)],TOP,VIDEO,{'MALLOC_ARENA_MAX':'2','MALLOC_TRIM_THRESHOLD_':'65536'})
def begin():
    src=TOP+'/src';shutil.copytree(os.path.join(here,'..'),src,ignore=shutil.ignore_patterns('.git','.wrangler','node_modules'));subprocess.run([sys.executable,src+'/build.py','--dev',TOP+'/web'],check=True,capture_output=True,env={**os.environ,'DEV_API':str(API)})
    w=src+'/worker';os.symlink(os.path.realpath(KIT+'/wm/node_modules'),w+'/node_modules');open(w+'/.dev.vars','w').write(f'REALTIME_APP_ID=test\nREALTIME_APP_SECRET=test\nREALTIME_BASE=http://localhost:{VIDEO}\nMAILER_URL=http://localhost:{post.server_port}\nMAILER_KEY=testkey\n')
    # kit.py as it is, with the addresses of this copy
    os.mkdir(TOP+'/kit');t=open(KIT+'/kit.py',encoding='utf-8').read();t,n=re.subn(r"(?m)^B='[^']*';API='[^']*'",f"B='http://localhost:{WEB}/quizzes/';API='http://localhost:{API}'",t);assert n==1;open(TOP+'/kit/kit.py','w',encoding='utf-8').write(t)
    start('pages',[sys.executable,'-m','http.server',str(WEB)],TOP+'/web',WEB);video();start('service',[w+'/node_modules/.bin/wrangler','dev','../tests/posted.js','--config','wrangler.toml','--port',str(API),'--inspector-port',str(LOOK),'--local'],w,API,{'CI':'1','WRANGLER_SEND_METRICS':'false'})
def test(cmd,most):
    "Runs one test to its end and prints what it says. True if all of it passed"
    p=subprocess.Popen([sys.executable,*cmd],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,**child,env={**os.environ,'QUIZ_KIT':TOP+'/kit','QUIZ_VIDEO':str(VIDEO),'PYTHONUNBUFFERED':'1'});t=threading.Timer(most,lambda:os.killpg(p.pid,signal.SIGKILL));t.start()
    for l in p.stdout:print('  ',l.rstrip()[:700],flush=True)
    p.wait();t.cancel()
    if p.returncode==-9:print(f'   stopped after {most} seconds')
    return p.returncode==0
names=lambda f:re.findall(r'@test\s+def \w+\(b\):\s+"([^"]+)"',open(os.path.join(here,f),encoding='utf-8').read())
def tests():
    for n in names('call.py'):yield 'the call: '+n,[here+'/call.py',n],420
    yield 'removing somebody during a call',[here+'/door.py','call'],420
    for n in ('evening','climb','broken','slow','big','check'):yield 'connections: '+n,[here+'/links.py',n],900
    yield 'a whole evening for three homes with cameras',[here+'/homes.py'],1500
for s in(signal.SIGTERM,signal.SIGINT):signal.signal(s,lambda *a:sys.exit(1))
began=time.time();bad=[];again=[];count=0
try:
    begin()
    for name,cmd,most in tests():
        if only not in name:continue
        count+=1;at=time.time();print('==',name,flush=True);video()
        if not test(cmd,most):
            print('   once more, by itself',flush=True);again.append(name);video()
            if not test(cmd,most):bad.append(name)
        print(f"{'NO ' if name in bad else 'ok '} {name}: {time.time()-at:.0f} seconds, load {os.getloadavg()[0]:.1f}",flush=True)
finally:
    for n in list(runs):stop(n)
    shutil.rmtree(TOP,ignore_errors=True)
print(f'{count-len(bad)} of {count} passed in {(time.time()-began)/60:.0f} minutes'+(f', {len(again)-len(bad)} of them the second time' if len(again)>len(bad) else '')+'. '+(f"NOT YET: {'; '.join(bad)}" if bad or not count else 'CAMERAS WORK' if not only else 'This was only a part'));sys.exit(1 if bad or not count else 0)
