# Both addresses of the site under their real names, on this machine: https://cooperking.github.io/quizzes/ as GitHub gives it, https://griffquiz.com and https://www.griffquiz.com from the Worker in move/, and the service at its own name.
# with Addresses(maker folder, step) as a: a.launch(playwright) gives a browser that goes nowhere else. Certificates are its own, storage is empty each time
import asyncio,functools,http.client,http.server,json,os,re,shutil,signal,ssl,subprocess,sys,tempfile,threading,time,urllib.parse,urllib.request as U
from local import free,child
import engine
here=os.path.dirname(os.path.abspath(__file__));KIT=os.path.abspath(os.environ.get('QUIZ_KIT') or os.path.join(here,'../..'))
OLD='https://cooperking.github.io/quizzes/';NEW='https://griffquiz.com/';SERVICE='https://quiz-maker.cooperking.workers.dev'
class Addresses:
    def __init__(s,maker,step='both',**env):s.maker,s.step,s.env=os.path.abspath(maker),step,env
    def __enter__(s):
        s.top=tempfile.mkdtemp(prefix='quiz-names-');s.ports=free(7);s.quiz,s.look,s.site,s.look2,s.web,s.tls,s.way=s.ports;s.runs=[];s.mail=[];s.down=set();s.asked=[];s.src=s.top+'/_quiz/maker'
        shutil.copytree(s.maker,s.src,ignore=shutil.ignore_patterns('.git','.wrangler','node_modules','pages'));os.makedirs(s.top+'/quizzes');open(s.top+'/quizzes/tv.apk','wb').write(b'the app');s.build();s.post();s.pages();s.gate()
        for d in('worker','move'):os.symlink(os.path.realpath(KIT+'/wm/node_modules'),f'{s.src}/{d}/node_modules')
        v=''.join(l for l in open(KIT+'/wm/.dev.vars') if l.strip() and not l.startswith('MAILER')) if os.path.exists(KIT+'/wm/.dev.vars') else '';open(s.src+'/worker/.dev.vars','w').write(v.rstrip()+f'\nMAILER_URL=http://localhost:{s.box.server_port}\nMAILER_KEY=testkey\n')
        s.start('worker',s.quiz,s.look);s.start('move',s.site,s.look2);return s
    def build(s,step=None):
        s.step=step or s.step;e={**os.environ,'QUIZ_STEP':s.step,'QUIZ_SINCE':time.strftime('%Y-%m-%d'),'QUIZ_WAIT':'20000',**s.env}
        for a in([],['--new',s.top+'/pages']):subprocess.run([sys.executable,s.src+'/build.py',*a],check=True,env=e,stdout=subprocess.DEVNULL)
        n=s.put(s.top+'/pages',s.src+'/move/pages')
        # Whatever runs takes in what has been built a moment later. When it doesn't, it begins again, and when that doesn't help either the proof stops here: what it would look at next is an old page or an empty one
        if s.runs and not s.taken(n,60):
            print('   the test’s own server hadn’t taken in the new pages after a minute, and was started again',flush=True);r=s.runs.pop();os.killpg(r.pid,signal.SIGTERM);r.wait(15);s.start('move',s.site,s.look2)
            if not s.taken(n,60):raise RuntimeError('the test’s own server hasn’t taken in the new pages: '+', '.join(s.stale(n))[:300])
    def put(s,new,at):
        "Puts what was built where it is served, each file whole and in one step, so that none is read half written. The pages that it changed"
        files=lambda d:{os.path.relpath(os.path.join(b,f),d) for b,_,l in os.walk(d) for f in l};read=lambda p:open(p,'rb').read();had=files(at);now=files(new);n=[f for f in sorted(now) if f not in had or read(f'{at}/{f}')!=read(f'{new}/{f}')]
        for f in n:os.makedirs(os.path.dirname(f'{at}/{f}'),exist_ok=True);os.replace(f'{new}/{f}',f'{at}/{f}')
        for f in had-now:os.remove(f'{at}/{f}')
        shutil.rmtree(new);return[f for f in n if f.endswith('.html') and f!='404.html']
    def stale(s,n):
        "Those of these pages that aren't given as they are"
        def same(f):
            try:return s.get(NEW+re.sub('^tv/index.html$','tv/',f))[2]==open(f'{s.src}/move/pages/{f}','rb').read()
            except Exception:return False
        return[f for f in n if not same(f)]
    def taken(s,n,secs):
        end=time.time()+secs
        while time.time()<end:
            n=s.stale(n)
            if not n:return True
            time.sleep(.5)
        return False
    def start(s,d,port,look):
        e={**os.environ,'CI':'1','WRANGLER_SEND_METRICS':'false','WRANGLER_REGISTRY_PATH':s.top+'/registry'};w=f'{s.src}/{d}'
        s.runs.append(subprocess.Popen([w+'/node_modules/.bin/wrangler','dev',*(['../tests/posted.js','--config','wrangler.toml'] if d=='worker' else []),'--port',str(port),'--inspector-port',str(look),'--local','--persist-to',s.top+'/state'],cwd=w,stdout=open(f'{s.top}/{d}.log','a'),stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,**child,env=e))
        for _ in range(240):
            time.sleep(.5)
            try:
                if U.urlopen(f'http://localhost:{port}/robots.txt' if d=='move' else f'http://localhost:{port}/',timeout=3).status==200:return
            except Exception:pass
        raise SystemExit(f'{d} didn’t start:\n'+open(f'{s.top}/{d}.log').read()[-3000:])
    def post(s):
        mail=s.mail
        class H(http.server.BaseHTTPRequestHandler):
            def do_POST(h):mail.append(json.loads(h.rfile.read(int(h.headers['content-length']))));h.send_response(200);h.end_headers();h.wfile.write(b'{"ok":true}')
            def log_message(h,*a):pass
        s.box=http.server.ThreadingHTTPServer(('localhost',0),H);threading.Thread(target=s.box.serve_forever,daemon=True).start()
    def pages(s):
        class H(http.server.SimpleHTTPRequestHandler):
            protocol_version='HTTP/1.1'
            def end_headers(h):h.send_header('access-control-allow-origin','*');h.send_header('cache-control','max-age=600');super().end_headers()
            def log_message(h,*a):s.asked.append(h.path)
        x=http.server.ThreadingHTTPServer(('localhost',s.web),functools.partial(H,directory=s.top));x.handle_error=lambda *a:None;threading.Thread(target=x.serve_forever,daemon=True).start()
    def gate(s):
        "One door with TLS for every name. down: names that nothing answers for"
        subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','2','-subj','/CN=quiz test','-keyout',s.top+'/k.pem','-out',s.top+'/c.pem'],check=True,capture_output=True)
        c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain(s.top+'/c.pem',s.top+'/k.pem');c.set_alpn_protocols(['http/1.1'])
        async def pipe(r,w):
            try:
                while True:
                    b=await r.read(65536)
                    if not b:break
                    w.write(b);await w.drain()
            except Exception:pass
            finally:
                try:w.close()
                except Exception:pass
        async def door(r,w):
            try:first=await r.readuntil(b'\r\n\r\n')
            except Exception:w.close();return
            n=next((l[5:].strip().decode().split(':')[0] for l in first.split(b'\r\n') if l.lower().startswith(b'host:')),'');p={'cooperking.github.io':s.web,'griffquiz.com':s.site,'www.griffquiz.com':s.site,'quiz-maker.cooperking.workers.dev':s.quiz}.get(n)
            if not p or n in s.down:w.close();return
            try:a,b=await asyncio.open_connection('localhost',p)
            except OSError:w.close();return
            b.write(first);await asyncio.gather(pipe(r,b),pipe(a,w))
        # What the browsers here have for a proxy: it knows these names, and no other
        async def way(r,w):
            try:first=await r.readuntil(b'\r\n\r\n')
            except Exception:w.close();return
            n=first.split(b' ')[1].decode().split(':')[0]
            if not first.startswith(b'CONNECT ') or n in s.down or not re.match(r'(cooperking\.github\.io|(www\.)?griffquiz\.com|quiz-maker\.cooperking\.workers\.dev)$',n):w.write(b'HTTP/1.1 502 Nothing here\r\ncontent-length: 0\r\nconnection: close\r\n\r\n');await w.drain();w.close();return
            a,b=await asyncio.open_connection('127.0.0.1',s.tls);w.write(b'HTTP/1.1 200 OK\r\n\r\n');await w.drain();await asyncio.gather(pipe(r,b),pipe(a,w))
        async def main():
            x=await asyncio.start_server(door,'127.0.0.1',s.tls,ssl=c);await asyncio.start_server(way,'127.0.0.1',s.way)
            async with x:await x.serve_forever()
        threading.Thread(target=lambda:asyncio.run(main()),daemon=True).start()
    def launch(s,pw,more=()):return engine.launch(pw,proxy={'server':f'http://127.0.0.1:{s.way}'},args=['--ignore-certificate-errors',*more])
    def call(s,m,p,b=None,k=None,new=False):
        "A request to the service, straight to it or through griffquiz.com"
        r=U.Request(f'http://localhost:{s.site if new else s.quiz}{p}',data=json.dumps(b).encode() if b is not None else None,method=m,headers={'authorization':'Bearer '+k} if k else {})
        try:x=U.urlopen(r,timeout=30);return x.status,json.loads(x.read())
        except U.HTTPError as e:return e.code,json.loads(e.read() or b'{}')
    def get(s,u,method='GET',**h):
        "One request to any of the names, with redirects left alone: status, headers, body"
        x=http.client.HTTPSConnection('127.0.0.1',s.tls,context=ssl._create_unverified_context(),timeout=30);w=urllib.parse.urlsplit(u);x.request(method,(w.path or '/')+('?'+w.query if w.query else ''),headers={'Host':w.hostname,**h});r=x.getresponse();return r.status,{k.lower():v for k,v in r.getheaders()},r.read()
    def __exit__(s,*a):
        for r in s.runs:
            try:os.killpg(r.pid,signal.SIGTERM);r.wait(15)
            except Exception:pass
        shutil.rmtree(s.top,ignore_errors=True)
