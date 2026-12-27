# The quizmaster who plays, on one phone, in a quiz that runs itself: Back, Pause, Next and Go to… are at the foot, any part of the quiz is two presses away, starting again and the final scores too, and nobody's typing is cut off
# python3 maker/tests/maker.py [steer|time]
import os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
only=sys.argv[1] if len(sys.argv)>1 else '';SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
Q=[('Another way more','Rome'),('Multiplying by two','Dublin'),('Reserve a peaceful break','Bucharest')]
RS=[{**R('rnd00001','Cryptic',0,Q),'late':True},R('rnd00002','Food',1,[('Where is halloumi from?','Cyprus'),('What is hummus made of?','Chickpeas')]),R('rnd00003','One by one',5,[('Capital of Peru?','Lima'),('Largest planet?','Jupiter')],show='each')]
def start(b,**k):
    code,key=newquiz(**{**dict(title='Mine',me='John',cams=False,sides='teams',plays=True,wrote='count',after=2,auto={'on':True,'read':3,'think':12,'tell':4},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=RS),**k})
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(25000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_function("()=>/Round 1/.test(document.getElementById('root').innerText)");return x
root=lambda x:x.inner_text('#root').replace('\n',' ');bar=lambda x:[t for t in x.evaluate("()=>[...document.querySelectorAll('#auto button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim())")]
def sees(x,t,what,ms=12000):
    try:x.wait_for_function("t=>document.getElementById('root').innerText.replace(/\\s+/g,' ').includes(t)&&document.getElementById('ctl').hidden",arg=t,timeout=ms);return ok(True,what)
    except Exception:return ok(False,what,root(x)[:200],x.evaluate("document.getElementById('ctl').hidden"))
def controls(x):return next(f for f in x.frames if 'run.html' in f.url)
def places(x):x.tap('#auto [data-do=places]');f=controls(x);f.wait_for_selector('#glist button');x.wait_for_timeout(300);return f
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/maker-{n}.png')
def steer(b):
    x=start(b);x.wait_for_timeout(600);ok(bar(x)==['Back','Pause','Next','Go to…'],'at the foot: Back, Pause, Next and Go to…',bar(x));w=x.evaluate("()=>[...document.querySelectorAll('#auto button')].map(b=>b.getBoundingClientRect()).map(r=>[r.width,r.height,r.top])");ok(all(r[0]>=80 and r[1]>=44 for r in w) and len({round(r[2]) for r in w})==1,'in one row, each large enough to press',w)
    x.tap('#auto [data-do=pause]');x.wait_for_function("()=>/Carry on/.test(document.getElementById('auto').innerText)");x.tap('#auto [data-do=skip]');sees(x,'Another way more','Next: all the questions of the round');
    x.tap('#auto [data-do=prev]');sees(x,'Round 1','Back: the title before it');x.tap('#auto [data-do=skip]');sees(x,'Another way more','and Next again')
    f=places(x);t=f.inner_text('#goto');shot(x,'goto');ok(all(s in t for s in ('1. Cryptic','You’re here','2. Food','Answers: Food','3. One by one','Final leaderboard','The final scores','Start the quiz again')),'Go to… lists every part, and says where the quiz is',t[:500]);h=f.evaluate("()=>['g-end','g-again'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[r.top>=0,r.bottom<innerHeight,r.height>=44]}).flat()");ok(all(h),'with the final scores and starting again in sight at once',h)
    f.locator('#glist button',has_text='3. One by one').first.tap();sees(x,'Round 3','two presses lead to any round, and back to this page') if not f.locator('#yes').is_visible() else None
    if f.locator('#yes').is_visible():ok('closes answers' in f.inner_text('#dlg'),'it asks only when that closes answers',f.inner_text('#dlg'));f.locator('#yes').tap();sees(x,'Round 3','and then goes there')
    f=places(x);f.locator('#glist button[aria-label*="question 2"]').first.tap();x.wait_for_timeout(400);f.locator('#yes').tap() if f.locator('#yes').is_visible() else None;sees(x,'Largest planet','to one question as well')
    f=places(x);f.locator('#glist button',has_text='1. Cryptic').first.tap();x.wait_for_timeout(400);f.locator('#yes').tap() if f.locator('#yes').is_visible() else None;sees(x,'Round 1','and back to a round that has gone by')
    f=places(x);f.locator('#g-back').tap();sees(x,'','Close leads back to this page')
    f=places(x);f.locator('#g-end').tap();x.wait_for_timeout(500);f.locator('#yes').tap() if f.locator('#yes').is_visible() else None;x.wait_for_function("()=>document.getElementById('ctl').hidden");x.wait_for_function("()=>/score|leader/i.test(document.getElementById('root').innerText)");ok(True,'the final scores');shot(x,'final')
    f=places(x);f.locator('#g-again').tap();f.wait_for_selector('#yes',state='visible');ok('deletes every score' in f.inner_text('#dlg'),'starting again says what it deletes');f.locator('#yes').tap();x.wait_for_function("()=>document.getElementById('ctl').hidden&&/Start the quiz/.test(document.getElementById('auto').innerText)");ok(True,'and leads to the holding page, with Start the quiz');shot(x,'again')
    x.tap('#auto [data-do=start]');sees(x,'Round 1','which starts it from the beginning');x.wait_for_selector('#root input[data-r]',timeout=30000);ok(all(not v for v in x.evaluate("()=>[...document.querySelectorAll('#root input[data-r]')].map(e=>e.value)")),'with every box empty');x.context.close()
def timed(b):
    x=start(b,rounds=RS[:2]);x.wait_for_selector('#root input[data-r]',timeout=30000);x.wait_for_function("()=>/\\d/.test(document.getElementById('clock').innerText)&&!document.getElementById('clock').hidden");t=time.time();n=x.inner_text('#clock');ok(re.search(r'\d',n),'a screen with all the questions has a countdown that can be seen',n);s=x.evaluate("()=>document.getElementById('clock').innerText");m=re.search(r'(?:(\d+):)?(\d+)',s);left=int(m[1] or 0)*60+int(m[2]);ok(30<=left<=37,'as long as for that many questions one by one: three times twelve',s)
    i=x.locator('#root input[data-r]');i.nth(0).tap();x.keyboard.type('Rome');x.keyboard.press('Enter');x.wait_for_timeout(max(0,int(1000*(left-(time.time()-t)-4))));i.nth(1).tap();gone=0
    for ch in 'Dublin or some such place':
        x.keyboard.type(ch);x.wait_for_timeout(650)
        if x.evaluate("()=>document.activeElement?.tagName!=='INPUT'"):gone=time.time()-t;break
    ok(not gone,f'the screen isn’t taken away from somebody who is typing when the time is up ({time.time()-t:.0f} s)',gone);x.keyboard.press('Enter')
    x.wait_for_function("()=>/Round 2/.test(document.getElementById('root').innerText)",timeout=40000);ok(True,'and goes on once they have finished');x.wait_for_timeout(700);ok(x.locator(':is(#sheet,#root) input[data-r]:visible').count()==0 and 'all in' not in x.inner_text('#sheet') and 'beside its number' not in x.inner_text('#sheet'),'no boxes come up before the questions do',x.inner_text('#sheet'));shot(x,'title')
    x.wait_for_selector('#root input[data-r]',timeout=20000);ok('halloumi' in root(x),'they come up under the questions',root(x)[:200]);x.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in (('steer',steer),('time',timed)):
            if only not in n:continue
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:700])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
