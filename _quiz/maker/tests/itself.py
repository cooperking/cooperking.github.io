# A quiz that runs itself is run by the service, whatever happens to the page of whoever made it. python3 maker/tests/itself.py [part of a case's name]. SHOTS: a folder for pictures
import sys,os,time,json;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine
from mates import join
bad=[];SHOTS=os.environ.get('SHOTS')
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/itself-{n}.png')
TEXT="()=>document.querySelector('#root')?.innerText||''";BOX=':is(#root,#sheet) input[data-r]:visible'
def says(x):return x.evaluate(TEXT)
def until(x,f,t,ms=30000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:ok(False,t,says(x)[:200],'|',x.inner_text('#auto') if x.locator('#auto').count() else '');shot(x,'failed');return False
def sync(code,key):return call('GET',f'/api/quiz?code={code}',None,key)[1]['sync']
def quiz(title,rounds,auto,**more):return newquiz(**{**dict(title=title,me='Ivy',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},rounds=rounds,auto={'on':True,**auto}),**more})
def through(w,cut):
    # A page that has lost its link dials again. While it is cut off that must not reach the service, for which a new line is somebody who has just come
    if cut['on']:return w.on_message(lambda m:None)
    s=w.connect_to_server();w.on_message(lambda m:cut['on'] or s.send(m));s.on_message(lambda m:cut['on'] or w.send(m))
# Whoever made it, on one phone, from the controls into the players' page
def maker(b,code,key,cams=False,cut=None):
    "cut: {'on':False}. While it is on, nothing gets through either way and nobody hangs up, as on a phone without signal. The WebSocket and the ordinary requests are cut, as a page whose WebSocket has gone silent takes its second way in by requests (link.js), and is there again"
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,permissions=['camera','microphone'] if cams else []);c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort())
    cut is None or (c.route_web_socket(re.compile('.*'),lambda w:through(w,cut)),c.route(re.compile('/(link|api)/'),lambda r:r.abort() if cut['on'] else r.continue_()));x=c.new_page();x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play][aria-pressed=true]:visible');return x
def begin(x,name='Ivy',how='#in'):
    x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname',name);x.click(how+':visible');until(x,"()=>/(Pause|skips the opening)[^]*Go to…/.test(document.querySelector('#auto').innerText)",'it has begun, with what steers it at the foot')
def answer(x,t):f=x.locator(BOX).first;f.fill(t);f.press('Enter')
def guests(b,code,names,cams=False):
    l=[]
    for n in names:g=page(b,'#'+code,390,844,signed=False);join(g,n);l.append(g)
    return l
FOOD=[('Where is Paphos harbour?','Cyprus'),('What is hummus made from?','Chickpeas'),('What is tofu made from?','Soya')]

def gone(pw):
    "the only phone of whoever made it goes away after the first question, for good"
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=3']);code,key=quiz('Gone',[R('rnd00001','Food',1,FOOD,show='each'),R('rnd00002','Capitals',2,[('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')],show='each')],{'read':2,'think':9,'tell':3})
    x=maker(b,code,key);bet,owen=guests(b,code,['Bet','Owen']);begin(x);until(owen,"()=>/Paphos/.test(document.querySelector('#root').innerText)",'the first question')
    for p in (x,bet,owen):answer(p,'Cyprus')
    x.wait_for_function("()=>[...document.querySelectorAll('.af i')].some(e=>e.textContent==='In')");x.context.close();ok(True,'the phone has gone');said=0
    for t,a in [('hummus','Chickpeas'),('tofu','Soya'),('Peru','Lima'),('Wales','Cardiff')]:
        if not until(owen,"t=>document.querySelector('#root').innerText.includes(t)&&!!document.querySelector('.af input:not([disabled])')",'question about '+t,120000,t):return b.close()
        answer(owen,a)
        if t in('hummus','Wales'):answer(bet,a)
        said+=1
    ok(said==4,'every question is asked and can be answered');until(owen,"()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",'it gets to the last leaderboard',120000);t=says(owen).split('\n');y=sync(code,key);pts={y['tn'][i]:sum(l.get(i,0) for l in y['pts'].values()) for i in y['tn']}
    ok(pts=={'Ivy':1,'Bet':3,'Owen':5},'every answer has counted, hers too',pts);ok(y.get('done',{}).get('w')==['Owen'],'and the winner is kept',y.get('done'));shot(owen,'gone-end')
    m=page(b,'x',1200,800);m.goto(B+f'run.html#{code}-{key}');m.wait_for_function("()=>/leaderboard/i.test(document.querySelector('#now')?.textContent)",timeout=20000);until(m,"()=>/Winner: Owen/.test(document.querySelector('#priv')?.innerText)",'and her controls, opened again, have the end of it',5000);b.close()

def alone(pw):
    "nobody but whoever made it, and the phone sleeps for part of it"
    b=engine.launch(pw,args=['--disable-gpu']);code,key=quiz('Alone',[R('rnd00001','Food',1,FOOD,show='each')],{'read':2,'think':8,'tell':3});cut={'on':False};x=maker(b,code,key,cut=cut);begin(x)
    until(x,"()=>/Paphos/.test(document.querySelector('#root').innerText)",'the first question');t=time.time();answer(x,'Cyprus');until(x,"()=>/hummus/.test(document.querySelector('#root').innerText)",'and the next as soon as she has finished');ok(time.time()-t<6,'without waiting for the time to run out',time.time()-t)
    cut['on']=True;x.context.set_offline(True);p=page(b,'x',500,400);p.wait_for_timeout(26000)
    # Looked at before the line is back: a phone that is quick to come back has the quiz going again within a second
    y=sync(code,key);ok(y['pos']=='rrnd00001' and y['i']==2 and y['auto'].get('alone')==1,'while her phone, the only one there is, is off the network the quiz stands still at the question she had',y['pos'],y['i'],y['auto'])
    ok('offline' in says(x) or 'offline' in x.inner_text('body'),'and her phone says that it is offline, and that her answers are kept',x.inner_text('body')[:300]);cut['on']=False;x.context.set_offline(False)
    until(x,"()=>/hummus/.test(document.querySelector('#root').innerText)&&!!document.querySelector('.af input:not([disabled])')",'she is back: the same question, and she can still answer it',15000);until(x,"()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",'and it goes on by itself to the end, with nothing pressed',90000);ok(re.search(r'Ivy\s+1\b',says(x)),'with her one point',says(x));b.close()

def holding(pw):
    "a pause has a name, and one who is still writing holds up nobody who would rather go on"
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=3']);code,key=quiz('Holding',[R('rnd00001','Food',1,FOOD,show='each')],{'read':2,'think':40,'tell':3});x=maker(b,code,key);bet,owen,kit=guests(b,code,['Bet','Owen','Kit']);begin(x)
    until(bet,"()=>!document.querySelector('#clock').hidden&&+document.querySelector('#clock b').textContent>30",'the countdown comes up after the time to read');ok(int(bet.inner_text('#clock b'))<=40,'and never says more than its length')
    x.click('#auto [data-do=pause]');until(owen,"()=>/Ivy has paused the quiz/.test(document.querySelector('#clock').innerText)",'everybody hears who has paused it');ok('You’ve paused the quiz' in x.inner_text('#clock'),'and so does she');shot(owen,'paused');q=says(owen);owen.wait_for_timeout(4000);ok('paused' in owen.inner_text('#clock') and says(owen)==q,'it stays paused')
    x.click('#auto [data-do=pause]');until(owen,"()=>/The quiz goes on/.test(document.querySelector('#u-say')?.innerText)&&+document.querySelector('#clock b').textContent>20",'and that it goes on, with the time that was left')
    for p in (x,bet,owen):answer(p,'Cyprus')
    kit.locator(BOX).first.press_sequentially('Gree');until(bet,"()=>/Kit is still writing/.test(document.querySelector('#clock').innerText)",'those who have finished hear who is still writing');ok(kit.locator('#goon:visible').count()==0 and bet.locator('#goon:visible').count()==1,'and only they can go on');ok(bet.locator('#goon').bounding_box()['height']>=44,'the button is large enough');shot(bet,'writing')
    bet.click('#goon');bet.wait_for_timeout(1200);ok('Paphos' in says(bet),'one of three isn’t enough');owen.click('#goon');until(bet,"()=>/hummus/.test(document.querySelector('#root').innerText)",'most of them are',6000)
    y=sync(code,key);a=call('GET',f'/api/quiz?code={code}',None,key)[1];ok(y['i']==2,'and the quiz is one question on',y['i']);x.click('#auto [data-do=skip]');until(bet,"()=>/tofu/.test(document.querySelector('#root').innerText)",'Skip is hers alone and at once',5000);b.close()

def near(pw):
    "an answer that is close goes to whoever made it, and earns the fairest guess until then"
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=3']);r=R('rnd00001','Food',1,[('What is guacamole made from?','Avocado'),('What was the first car?','A Morris Minor'),('What do they eat at midnight?','Twelve grapes')],show='each');r['rules']={'now':True}
    code,key=quiz('Near',[r],{'read':2,'think':20,'tell':5});x=maker(b,code,key);owen,=guests(b,code,['Owen']);begin(x)
    def ask_(t,hers,his):until(owen,"t=>document.querySelector('#root').innerText.includes(t)",'question about '+t,60000,t);until(x,"t=>document.querySelector('#root').innerText.includes(t)&&!!document.querySelector('.af input:not([disabled])')",'and on her phone',9000,t);ok(x.locator('.near:visible').count()==0,'nothing to mark comes over her own question');answer(owen,his);answer(x,hers)
    ask_('guacamole','avocado','avacado pear');until(x,"()=>/avacado pear/.test(document.querySelector('.near')?.innerText)",'it is put to her while everyone looks at the answer');ok('Avocado' in x.inner_text('.near') and all(e.bounding_box()['height']>=44 and e.bounding_box()['width']>=44 for e in x.locator('.near button').all()),'with the answer, and buttons that are large enough');shot(x,'near');ok('looking at it' in owen.inner_text('.mine'),'he hears that it is being looked at')
    until(owen,"()=>/has been taken as right/.test(document.querySelector('#u-say')?.innerText)",'she doesn’t look: it is taken as right, and he hears so',30000);ask_('first car','morris minor','a morris');until(x,"()=>/a morris/.test(document.querySelector('.near')?.innerText)",'one more')
    x.click('.near [data-near="0"]');until(owen,"()=>/Right/.test(document.querySelector('.mine')?.innerText)",'she says right, and he sees it at once',6000);ask_('midnight','12 grapes','raisins');until(owen,"()=>/Not this time/.test(document.querySelector('.mine')?.innerText)",'one that is nothing like the answer is wrong at once');ok('raisins' not in (x.inner_text('.near') if x.locator('.near:visible').count() else ''),'and she isn’t asked')
    until(owen,"()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",'the end',150000);ok('One answer has the fairest guess' in says(owen),'the scores say that one is a guess',says(owen));shot(owen,'guess');until(x,"()=>/1 (answer )?to mark/.test(document.querySelector('#strip').innerText)",'and she can still mark it');x.wait_for_selector('.near [data-near="1"]',timeout=8000);x.click('.near [data-near="1"]');owen.wait_for_timeout(1500);y=sync(code,key);pts={y['tn'][i]:y['pts']['rnd00001'][i] for i in y['tn']};ok(pts=={'Ivy':3,'Owen':1.5},'which changes the score',pts);ok('fairest' not in says(owen),'and the line goes');b.close()

def last(pw):
    "nobody has won while an answer that could change it isn't marked, a nationality is put to whoever made it, and everybody hears whom they wait for"
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=3']);r=R('rnd00001','History',1,[('Who made the Statue of Liberty a present?','France'),('What was the first car?','A Morris Minor')],show='each');code,key=quiz('Last',[r],{'read':2,'think':40,'tell':3},win={'on':True})
    x=maker(b,code,key);bet,owen=guests(b,code,['Bet','Owen']);begin(x);up=lambda p,t,n=60000:until(p,"t=>document.querySelector('#root').innerText.includes(t)&&!!document.querySelector('.af input:not([disabled])')",'question about '+t,n,t)
    for p in (x,bet,owen):up(p,'Liberty')
    answer(x,'Greece');answer(bet,'France');until(bet,"()=>/Waiting for Owen/.test(document.querySelector('#clock').innerText)",'who has answered hears whom everybody waits for',9000);ok(not bet.locator('#goon').is_visible(),'and can’t hurry him at once');ok('Waiting for' not in owen.inner_text('#clock'),'he isn’t told that they wait');until(bet,"()=>!document.querySelector('#goon').hidden",'after ten seconds they can go on',14000);shot(bet,'waiting');answer(owen,'The French')
    for p in (x,bet,owen):up(p,'first car')
    answer(x,'zebra');answer(bet,'morris minor');owen.click('#later');t=time.time()
    until(owen,"()=>/A last look at the marks/.test(document.querySelector('#root').innerText)",'the marks have a last look before the end',150000);until(x,"()=>/The French/.test(document.querySelector('.near')?.innerText)",'The French is put to her',9000);ok('Everybody is waiting' in x.inner_text('.near') and re.search(r'in \d+',x.inner_text('#auto')),'and she is told that everybody waits for her, with the seconds beside Next',x.inner_text('#auto'));shot(x,'last');owen.wait_for_timeout(4000);ok(not owen.locator('#show .champ').count(),'and nobody has won yet')
    x.click('.near [data-near="0"]');until(owen,"()=>!!document.querySelector('#show .champ')",'once it is marked the winner comes',20000);ok('Bet' in owen.inner_text('#show .champ'),'and is right',owen.inner_text('#show .champ'));y=sync(code,key);ok({y['tn'][t]:n for t,n in y['pts']['rnd00001'].items()}=={'Ivy':0,'Bet':2,'Owen':1},'with every point',y['pts']);b.close()

# A voice that takes `long` ms over everything, and can be paused
VOICE="""(()=>{window.said=[];window.long=5000;let u=null,t=0,left=0,from=0;const end=()=>{const x=u;u=null;S.speaking=false;x?.onend?.()},go=()=>{from=Date.now();t=setTimeout(end,left)},S={speaking:false,pending:false,getVoices:()=>[{name:'Near',lang:'en-GB',localService:true}],speak(x){u=x;said.push([x.text,Date.now()]);S.speaking=true;left=window.long;go()},cancel(){clearTimeout(t);const x=u;u=null;S.speaking=false;x?.onerror?.()},pause(){if(!u)return;clearTimeout(t);left-=Date.now()-from},resume(){if(u)go()},addEventListener(){}};Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(t){this.text=t}}});Object.defineProperty(window,'speechSynthesis',{value:S})})()"""
def voice(pw):
    "a page that reads aloud is waited for, and no longer than it takes"
    b=engine.launch(pw,args=['--disable-gpu']);r=R('rnd00001','Food',1,FOOD,show='each');r['rules']={'now':True};r['q'][0]['n']='They say it squeaks.';code,key=quiz('Aloud',[r],{'read':1,'think':4,'tell':1})
    c=b.new_context(viewport={'width':1200,'height':800});c.add_init_script(VOICE+";try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-aloud','1')}catch{}");m=c.new_page();m.goto(B+f'run.html#{code}-{key}');m.click('[data-way=self]:visible');owen,=guests(b,code,['Owen']);m.click('#next')
    at=lambda t,n=30000:until(owen,"t=>document.querySelector('#root').innerText.includes(t)",t,n,t) and time.time();at('Paphos');answer(owen,'Cyprus');s=at('Cyprus');e=at('hummus')
    ok(5<e-s<9,'the answer stays while it is read out, which takes five seconds',round(e-s,1));said=m.evaluate('said.map(x=>x[0])');ok(any('squeaks' in t for t in said),'with its note',said)
    m.click('#pause');owen.wait_for_timeout(6500);n=len(m.evaluate('said'));ok('hummus' in says(owen),'paused, the voice waits as well');m.click('#pause');ok(n==len(m.evaluate('said')),'and says nothing twice');s=time.time();m.wait_for_timeout(1500);m.context.close();at('tofu',60000);ok(time.time()-s<30,'a page that goes while it reads holds nothing up for long',round(time.time()-s,1));b.close()

def shows(pw):
    "the opening and the winners' show, on the screens, with nobody at the controls"
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=3']);code,key=quiz('Shows',[R('rnd00001','Food',1,FOOD[:1],show='each')],{'read':1,'think':8,'tell':1},intro={'on':True,'short':True},win={'on':True});x=maker(b,code,key);bet,owen=guests(b,code,['Bet','Owen']);begin(x);x.context.close();s=time.time()
    k=lambda:(call('GET',f'/api/quiz?code={code}',None,key)[1]['sync']);ok(k()['pos']!='rrnd00001','the opening show comes first',k()['pos']);owen.wait_for_timeout(4000);shot(owen,'opening')
    until(owen,"()=>/Paphos/.test(document.querySelector('#root').innerText)",'the first question comes when it is over',100000);ok(12<time.time()-s<28,'which is sixteen seconds long',round(time.time()-s,1));answer(owen,'Cyprus');answer(bet,'Greece');until(owen,"()=>/Owen/.test(document.querySelector('#show .champ')?.innerText)",'the winners’ show',60000);owen.wait_for_timeout(3000);shot(owen,'winners')
    until(owen,"()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",'and the last leaderboard',60000);b.close()

def clip(pw):
    "a sound in a question plays on the screens, and the quiz goes on once it is over there"
    import io,wave,urllib.request as U
    f=io.BytesIO();w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(1);w.setframerate(8000);w.writeframes(bytes(128+40*(i//20%2) for i in range(8000*6)));w.close()
    b=engine.launch(pw,args=['--disable-gpu','--autoplay-policy=no-user-gesture-required']);code,key=quiz('Sounds',[R('rnd00001','Food',1,FOOD[:2],show='each')],{'read':2,'think':10,'tell':2})
    m=json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=f.getvalue(),method='POST',headers={'authorization':'Bearer '+key,'content-type':'audio/wav'})).read());o=call('GET',f'/api/quiz?code={code}',None,key)[1];o['quiz']['rounds'][0]['q'][0]['m']={'k':'sound','id':m['id'],'len':6};s,_=call('PUT',f'/api/quiz?code={code}',{'quiz':o['quiz'],'rev':o['rev']},key);ok(s==200,'the sound is in the quiz',s)
    x=maker(b,code,key);bet,owen=guests(b,code,['Bet','Owen']);begin(x);x.context.close();on=off=0;t=time.time()
    while time.time()-t<60 and not off:
        c=sync(code,key).get('clipAt') or 0
        if c>0 and not on:on=time.time();ok(owen.evaluate("()=>/Paphos/.test(document.querySelector('#root').innerText)"),'the question is up while it plays')
        if c<0:off=time.time()
        time.sleep(.2)
    ok(on and off and 5<off-on<9.5,'six seconds of sound, and no wait after it',round(off-on,1));until(owen,"()=>!!document.querySelector('.af input:not([disabled])')",'and it can be answered');answer(owen,'Cyprus');answer(bet,'Cyprus');until(owen,"()=>/hummus/.test(document.querySelector('#root').innerText)",'and on it goes',20000);b.close()

def deaf(pw):
    "a control page that has missed answers has them all when they are marked, by hand"
    b=engine.launch(pw,args=['--disable-gpu']);code,key=newquiz(title='Deaf',me='Ivy',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},rounds=[R('rnd00001','Food',1,FOOD[:2],show='each')]);c=b.new_context(viewport={'width':1200,'height':800})
    # Every answer that comes to this page on its own is dropped
    c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{};(()=>{const W=WebSocket;window.WebSocket=class extends W{set onmessage(f){super.onmessage=f&&(e=>{if(typeof e.data==='string'&&e.data.startsWith('{\"ans\"')){window.dropped=(window.dropped||0)+1;return}f(e)})}}})()");c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort());m=c.new_page();m.goto(B+f'run.html#{code}-{key}');m.wait_for_function("()=>/on/.test(document.querySelector('#st')?.className)")
    bet,owen=guests(b,code,['Bet','Owen']);m.wait_for_timeout(500);m.click('#next');m.wait_for_timeout(600);m.click('#next')
    for t,a in [('Paphos','Cyprus'),('hummus','Chickpeas')]:
        for p in (bet,owen):until(p,"t=>document.querySelector('#root').innerText.includes(t)&&!!document.querySelector('.af input:not([disabled])')",t,20000,t);answer(p,a)
        m.wait_for_timeout(1200);m.click('#next');m.wait_for_timeout(700)
        if m.locator('#dlg[open] #no').count():m.click('#dlg #no');m.wait_for_timeout(500)
    ok(m.evaluate('()=>window.dropped>=4'),'answers were dropped',m.evaluate('()=>window.dropped'))
    for _ in range(12):
        if 'eaderboard' in m.inner_text('#now') or 'Final' in m.inner_text('#now'):break
        m.click('#next');m.wait_for_timeout(900)
        if m.locator('#dlg[open] #no').count():m.click('#dlg #no');m.wait_for_timeout(500)
    y=sync(code,key);pts={y['tn'][i]:y['pts']['rnd00001'].get(i) for i in y['tn']};ok(pts=={'Bet':2,'Owen':2},'and every one of them counts',pts);b.close()

def cameras(pw):
    "with cameras on and team talk, and the maker's phone gone"
    b=engine.launch(pw,args=CAMS);engine.needs(b,'calls');code,key=quiz('On camera',[R('rnd00001','Food',1,FOOD[:2],show='each')],{'read':2,'think':10,'tell':3},cams=True,talk={'team':True});x=maker(b,code,key,True)
    g=[]
    for n in ('Bet','Owen'):p=page(b,'#'+code,700,900,signed=False);p.context.grant_permissions(['camera','microphone']);join(p,n,cam=True) if 'cam' in join.__code__.co_varnames else (p.wait_for_selector('#tname'),p.fill('#tname',n),p.click('#in'));g.append(p)
    bet,owen=g;begin(x);until(bet,"()=>document.querySelectorAll('.face').length>=2",'everyone is on the call',40000);until(owen,"()=>/Paphos/.test(document.querySelector('#root').innerText)",'the first question')
    talk=lambda:owen.locator('.face.apart').count()>0;x.context.close()
    ok(talk() or owen.wait_for_timeout(2500) is None and talk(),'team talk is on while the question can be answered');shot(owen,'cameras')
    for p in g:answer(p,'Cyprus')
    until(owen,"()=>/hummus/.test(document.querySelector('#root').innerText)",'it goes on without her phone');ok(bet.locator('.face').count()>=1,'and the call with it');until(owen,"()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",'to the end',120000);owen.wait_for_timeout(800);ok(not talk(),'where everyone hears everyone again');b.close()

CASES=[gone,alone,holding,near,last,voice,shows,clip,deaf]+([cameras] if os.environ.get('CAMERAS') else [])
if __name__=='__main__':
    with sync_playwright() as pw:
        for f in engine.share(CASES):
            if len(sys.argv)<2 or sys.argv[1] in f.__name__:
                print('--',f.__doc__,flush=True)
                try:f(pw)
                except Exception as e:ok(False,f.__name__,str(e)[:600])
    print('All right' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(bool(bad))
