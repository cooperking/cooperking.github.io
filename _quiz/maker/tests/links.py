# Plays an evening in real browsers where some, the quizmaster too, can't open a WebSocket, then breaks connections in every way and reads what people are told.
# QUIZ_TV=1 adds a television to the evening.
# One command: python3 maker/tests/links.py [part of a test's name]. QUIZ_KIT: the folder with kit.py. It starts tests/slow.py itself; kit.py starts the video stand-in (video.py)
import json,os,re,signal,subprocess,sys,time
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(here)))
from kit import *;from mates import join
import engine
sys.path.insert(0,here)
from local import free,child
UP=API.rsplit(':',1)[1];O=os.path.join(os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(here)),'shots','');os.makedirs(O,exist_ok=True);bad=[];runs=[]
def ok(v,t,more=''):
    print('ok ' if v else 'NO ',t,more)
    if not v:bad.append(t)
def proxy(*a):
    "A network of the kind given, and its address"
    at,=free(1);p=subprocess.Popen([sys.executable,os.path.join(here,'slow.py'),str(at),UP,*map(str,a)],**child);runs.append(p);time.sleep(.5);return f'http://localhost:{at}',p
# The address of the service is fixed before the page sets it. Every link the page makes is kept, with when the notice at the top showed and what it said
HOOK="""(()=>{Object.defineProperty(window,'QUIZ_API',{get:()=>'%s',set(){}});let q;window.LINKS=[];window.SAID=[];Object.defineProperty(window,'QuizLink',{configurable:true,get:()=>q,set(f){const g=(...a)=>{const l=f(...a);LINKS.push(l);return l};q=Object.assign(g,f);Object.defineProperty(q,'after',{get:()=>f.after,set(v){f.after=v}});Object.defineProperty(q,'again',{get:()=>f.again,set(v){f.again=v}});if(window.AFTER)f.after=window.AFTER}});
let c;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>c,set(f){c=o=>window.CALL=f(o)}});
addEventListener('DOMContentLoaded',()=>setInterval(()=>{const e=document.querySelector('#lost')||document.querySelector('#st'),t=!e||e.hidden||e.className==='on'?'':e.textContent;if(t!==(SAID.at(-1)||[''])[0])SAID.push([t,Math.round(performance.now())])},50))})()"""
def go(b,url,net=API,w=1280,h=800,tv=False,more=''):
    x=page(b,'about:blank',w,h,tv=tv);x.add_init_script(more+HOOK%net);x.goto(B+url);x.wait_for_timeout(700)
    if '#' in url:until(x,'()=>LINKS.at(-1)?.readyState===1',20000 if net==API else 2000)
    return x
WAY="()=>LINKS.at(-1)?.way+LINKS.at(-1)?.readyState";SAID="()=>SAID.map(x=>x[0]).filter(Boolean)";FACES="()=>[...document.querySelectorAll('.face:not(.self) video')].filter(v=>!v.hidden&&v.videoWidth>0).length"
JS="()=>[document.querySelector('#now').textContent,document.querySelector('#next').textContent.trim(),document.querySelector('#next').hidden||document.querySelector('#next').disabled||document.querySelector('#next').textContent==='See the results']"
BLOCK="window.WebSocket=class{constructor(){throw new Error('blocked')}};"
def until(x,js,ms=15000,arg=None):
    try:x.wait_for_function(js,arg=arg,timeout=ms);return True
    except Exception:return False
RND=[R('rnd00001','Rivers',7,[('Longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')]),R('rnd00002','One by one',5,[('Capital of Peru?','Lima',['Quito','Lima','Bogotá','La Paz']),('Largest planet?','Jupiter',['Mars','Jupiter','Venus'])],show='each'),
 {**R('rnd00003','Buzzers',2,[]),'show':'each','rules':{'now':True},'q':[{'t':'First Welsh king of England?','a':'Henry VII','n':'','p':1,'y':'buzzer','x':{}}]}]
PLAIN=dict(intro={'on':False},interval={'on':False},prank={'on':False})
def ask(run,x,box='.af input:visible',ms=900):
    "Goes on until the player's page has something to fill in"
    for _ in range(8):
        if x.locator(box).count():return True
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').first.click();run.wait_for_timeout(300);continue
        if not run.locator('#next').is_disabled():run.locator('#next').click(timeout=3000)
        run.wait_for_timeout(ms)
    x.screenshot(path=O+'links-stuck.jpg',type='jpeg');run.screenshot(path=O+'links-stuck-run.jpg',type='jpeg');return False
def evening(pw):
    "a whole evening: the quizmaster and some players without WebSockets, others with, and everyone's cameras"
    hold,_=proxy('hold','noweb');noweb,_=proxy('noweb');b=engine.launch(pw,args=CAMS)
    if not engine.has(b,'several'):return b.close()
    code,key=newquiz(rounds=RND,cams=True,**PLAIN)
    run=go(b,f'run.html#{code}-{key}',hold);P={'Smiths':go(b,f'#{code}',hold,390,844),'Jones':go(b,f'#{code}',noweb),'Taid':go(b,f'#{code}',API,820,1180)};tv=go(b,f'#{code}',noweb,960,540,True) if os.environ.get('QUIZ_TV') else None;T=[tv] if tv else []
    for n,x in P.items():
        x.set_default_timeout(90000);until(x,"()=>document.querySelector('#tname')?.offsetParent&&!document.querySelector('#in2').hidden",20000);x.fill('#tname',n);x.click('#in',force=True);x.wait_for_timeout(500)
    if tv:tv.locator('#in').click(force=True);until(tv,"()=>LINKS.at(-1).way==='stream'")
    run.evaluate("()=>document.querySelector('#tjoin').click()");run.wait_for_timeout(5000);print('  ways',[x.evaluate(WAY) for x in [run,*P.values(),*T]])
    ok([x.evaluate(WAY) for x in [run,*P.values(),*T]]==['poll1','poll1','stream1','web1','stream1'][:4+len(T)],'each has found its way in');ok(all(until(x,"("+FACES+")()>=3",60000) for x in [*P.values(),*T]),'everyone sees everyone',[x.evaluate(FACES) for x in P.values()]);last=None;same_=0;buzz=False
    for step in range(60):
        for ti,(n,x) in enumerate(P.items()):
            c=x.locator('.choose [data-v]:visible')
            if c.count():c.nth(1).click()
            for f in x.locator('.af input:visible').all():
                try:
                    if not f.input_value(timeout=800):f.fill({'rnd00001':['Towy','Taff'],'rnd00002':['Lima','Jupiter']}.get(f.get_attribute('data-r'),['x','x'])[int(f.get_attribute('data-q',timeout=800))],timeout=800)
                except Exception:pass
            z=x.locator('.buzz.ready #buzz:visible')
            if z.count() and n=='Smiths' and not buzz:z.click();buzz=until(P['Taid'],"()=>/Smiths/.test(document.querySelector('#sheet')?.textContent+document.querySelector('#root').textContent)",4000);ok(buzz,'a press from the second way is announced to the others')
        run.wait_for_timeout(700)
        for _ in range(12):
            c=run.locator('.chk [data-mk]:visible')
            if not c.count():break
            c.first.click();run.wait_for_timeout(120)
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').first.click();run.wait_for_timeout(400);continue
        s=run.evaluate(JS);same_=same_+1 if s==last else 0;last=s
        if step==8:
            for n,x in [('run',run),*[('tv',x) for x in T],*P.items()]:x.screenshot(path=f'{O}links-{n}.jpg',type='jpeg',quality=60)
        if s[2] or same_>4:break
        run.evaluate("()=>document.querySelector('#next').click()");run.wait_for_timeout(700)
    print('  answers',{n:x.evaluate(f"()=>localStorage['quiz-answers-{code}']") for n,x in P.items()},[x.evaluate(FACES) for x in P.values()],[x.evaluate('()=>[CALL.state.on,CALL.state.people.length]') for x in P.values()]);print('  ended at',last);t=[re.sub(r'\s+',' ',x.inner_text('#root')) for x in [*P.values(),*T]];ok(all(n in t[0] for n in P) and buzz,'the scores',t[0][:120]);a=call('GET',f'/api/quiz?code={code}',k=key)[1]['sync'].get('pts',{});print('  points',a)
    ok(len(a)>=2 and all(len(set(map(str,v.values())))==1 for k,v in a.items() if k!='rnd00003'),'the same answers earned the same points, whichever way they came');ok(not any(x.evaluate(SAID) for x in P.values()),'nobody was told of a gap',[x.evaluate(SAID) for x in P.values()]);n=[x.evaluate('()=>LINKS.map(l=>l.way+" "+(l.why||""))') for x in [run,*P.values(),*T]];ok(all(len(x)==1 for x in n),'one link each, all evening',n);b.close()
def climb(pw):
    "a WebSocket that opens later is used without the page noticing"
    b=engine.launch(pw);code,key=newquiz(rounds=RND,cams=False,**PLAIN);late="{const W=WebSocket,t=Date.now();window.AFTER=[4000,1000];window.WebSocket=class extends W{constructor(u){if(Date.now()-t<6000)throw new Error('blocked');super(u)}}};"
    run=go(b,f'run.html#{code}-{key}',more=late);first=[run.evaluate(WAY)];x=go(b,f'#{code}',w=390,h=844,more=late);first.append(x.evaluate(WAY));join(x,'Reds');
    ok(first==['stream1','stream1'],'by requests at first',first);ok(until(x,"()=>LINKS[0].way==='web'") and until(run,"()=>LINKS[0].way==='web'"),'then by WebSocket')
    ask(run,x);x.locator('.af input:visible').first.fill('Towy');x.wait_for_timeout(1500)
    ok('Towy' in json.dumps(x.evaluate(f"()=>JSON.parse(localStorage['quiz-answers-{code}'])")) and len(x.evaluate('()=>LINKS'))==1 and not x.evaluate(SAID),'answers go on, on the same link',x.inner_text('#sheet')[:80].replace('\n','|'));b.close()
def broken(pw):
    "what people see when the connection goes: aeroplane mode, a dead network, a service that restarts, a computer that sleeps"
    b=engine.launch(pw)
    for way,more in [('web',''),('second',BLOCK)]:
        code,key=newquiz(rounds=RND,cams=False,**PLAIN);net,p=proxy();run=go(b,f'run.html#{code}-{key}');x=go(b,f'#{code}',net,390,844,more=more);join(x,'Reds')
        ask(run,x)
        f=x.locator('.af input:visible').first;f.fill('Severn');x.wait_for_timeout(1500);x.evaluate('()=>{SAID.length=0}')
        x.context.set_offline(True);x.wait_for_timeout(600);said=x.evaluate(SAID);ok(said[:1]==['You’re offline. Your answers are kept here and go in when you’re back.'],f'{way}: aeroplane mode',said);f.fill('Towy');x.screenshot(path=f'{O}links-offline-{way}.jpg',type='jpeg',quality=70);x.wait_for_timeout(1500);t=time.time();x.context.set_offline(False)
        ok(until(x,"()=>document.querySelector('#lost').hidden") and until(run,"()=>/Towy/.test(document.body.innerText)") or 'Towy' in json.dumps(answers(code,key)),f'{way}: back again, and what was typed meanwhile is in',f'{time.time()-t:.1f} s');x.evaluate('()=>{SAID.length=0}')
        # The network dies without a word, as when a phone leaves Wi-Fi: nothing arrives and nothing is refused
        p.send_signal(signal.SIGSTOP);t=time.time();seen=until(x,"()=>!document.querySelector('#lost').hidden",60000);ok(seen,f'{way}: a dead network is noticed',f'{time.time()-t:.0f} s: {x.evaluate(SAID)}');p.send_signal(signal.SIGCONT);t=time.time();ok(until(x,"()=>document.querySelector('#lost').hidden&&LINKS.at(-1).readyState===1",40000),f'{way}: and mended',f'{time.time()-t:.1f} s')
        # The service goes away for a moment
        x.evaluate('()=>{SAID.length=0}');n=len(x.evaluate('()=>LINKS'));p.kill();p.wait();time.sleep(.6);base=int(net.rsplit(':',1)[1]);q=subprocess.Popen([sys.executable,os.path.join(here,'slow.py'),str(base),UP]);runs.append(q);x.wait_for_timeout(5000);ok(x.evaluate("()=>document.querySelector('#lost').hidden&&LINKS.at(-1).readyState===1"),f'{way}: a restart of a second',f'said {x.evaluate(SAID)}')
        # A computer that has slept: its clock jumps, and the link is dead though nothing says so
        q.send_signal(signal.SIGSTOP);x.evaluate("()=>{const d=Date.now;Date.now=()=>d()+36e5}");t=time.time();x.wait_for_timeout(200);ok(until(x,"()=>LINKS.at(-1).readyState!==1||!document.querySelector('#lost').hidden",30000),f'{way}: after an hour asleep, a dead link is noticed',f'{time.time()-t:.1f} s');q.send_signal(signal.SIGCONT);ok(until(x,"()=>LINKS.at(-1).readyState===1&&document.querySelector('#lost').hidden",30000),f'{way}: and mended');x.context.close();run.context.close()
    b.close()
def answers(code,key):
    o=json.loads(subprocess.run(['node','-e',"const w=new WebSocket(process.argv[1]);w.onopen=()=>w.send(JSON.stringify({key:process.argv[2]}));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.host){console.log(JSON.stringify(m.answers));process.exit()}}",API.replace('http','ws')+'/live/'+code,key],capture_output=True,text=True,timeout=10).stdout or '{}');return o
def slow(pw):
    "a slow phone: 400 thousand bits a second, 200 ms each way"
    b=engine.launch(pw);img='/tmp/links-photo.jpg'
    from PIL import Image;im=Image.effect_noise((1600,1200),90).convert('RGB');im.save(img,quality=60)
    for way,args in [('web',()),('stream',('noweb',)),('poll',('noweb','hold'))]:
        rounds=[{**R('rnd00001','Photos',2,[]),'show':'each','q':[{'t':'Show us your tree','a':'','n':'','p':1,'y':'show','x':{}}]}];code,key=newquiz(rounds=rounds,cams=False,**PLAIN);net,p=proxy('rate',400,'lag',200,*args);run=go(b,f'run.html#{code}-{key}');t=time.time();x=go(b,f'#{code}',net,390,844);until(x,"()=>LINKS.at(-1)?.readyState===1",30000);print(f'  {way}: in after {time.time()-t:.1f} s',x.evaluate(WAY));join(x,'Reds')
        ask(run,x,'.y-snap',2500)
        if x.locator('.y-snap input[type=file]').count():
            t=time.time();x.locator('.y-snap input[type=file]').last.set_input_files(img);r=until(x,"()=>/is in/.test(document.querySelector('.y-snap')?.textContent)",90000);ok(r,f'{way}: a photo from a slow phone',f"{time.time()-t:.0f} s: {x.locator('.y-snap').inner_text()[:60]!r}")
        else:ok(False,f'{way}: no photo box',run.evaluate(JS))
        ok(len(x.evaluate('()=>LINKS'))==1,f'{way}: the link held meanwhile',x.evaluate(SAID));x.context.close();run.context.close();p.kill()
    b.close()
def big(pw):
    "a quizmaster on a slow connection sends a large screen without the link being taken for dead"
    b=engine.launch(pw);code,key=newquiz(rounds=RND,cams=False,**PLAIN)
    for args in [(),('noweb',)]:
        net,p=proxy('rate',400,'lag',100,*args);run=go(b,f'run.html#{code}-{key}',net);until(run,"()=>document.querySelector('#st').className==='on'",40000);run.evaluate("()=>LINKS.at(-1).send(JSON.stringify({n:9001,ops:[[['words','x'],'y'.repeat(600000)]]}))");run.click('#next');run.wait_for_timeout(16000);ok(len(run.evaluate('()=>LINKS'))==1 and not run.evaluate(SAID)[1:],f'{args or "web"}: one link throughout',run.evaluate(SAID));p.kill();run.context.close()
    b.close()
def check(pw):
    "the page that checks a connection says what works, in words that can be copied"
    b=engine.launch(pw)
    for name,args in [('open',()),('blocked',('noweb',)),('held',('noweb','hold'))]:
        net,p=proxy(*args);x=go(b,'check.html',net,390,844);until(x,"()=>!document.querySelector('#copy').hidden",40000);t=x.inner_text('main');ok({'open':'You can play','blocked':'second way in by itself','held':'second way in by itself'}[name] in t or 'ready to play' in t and name=='open',f'{name}: '+x.inner_text('#say')+' '+x.inner_text('#do'));x.context.grant_permissions(['clipboard-read','clipboard-write']);x.click('#copy');x.wait_for_timeout(200);c=x.evaluate('()=>navigator.clipboard.readText()');l=x.inner_text('#l');ok(not re.search(r'\b(code|4000|404|1006|200)\b',l),'plain words on the page',l.replace('\n',' / '));ok('Second way in: yes' in c and f"Answers left open: {'no' if name=='held' else 'yes'}" in c,'copied',c.replace('\n',' / ')[:420]);x.screenshot(path=f'{O}check-{name}.jpg',type='jpeg',quality=70,full_page=True);p.kill()
    x=go(b,'check.html','http://localhost:9',390,844);until(x,"()=>!document.querySelector('#copy').hidden",60000);ok('can’t be reached' in x.inner_text('#say'),'nothing at all: '+x.inner_text('#say')+' '+x.inner_text('#do'));b.close()
try:
    with sync_playwright() as pw:
        for f in [evening,climb,broken,slow,big,check]:
            if len(sys.argv)<2 or sys.argv[1] in f.__name__:print('==',f.__doc__);f(pw)
finally:
    for p in runs:p.kill()
print('FAILED: '+str(bad) if bad else 'All passed');sys.exit(bool(bad))
