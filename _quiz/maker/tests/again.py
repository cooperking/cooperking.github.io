# Whoever runs a quiz, on the controls and on one phone: starting it again, not going back out of it, and each screen from its top. python3 maker/tests/again.py [part of a name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS');only=sys.argv[1] if len(sys.argv)>1 else ''
def ok(v,t,*m):print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True);v or bad.append(t)
Z=dict(title='Again',cams=False,sides='teams',after=2,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[R('rnd00001','Read out',0,[('Largest planet?','Jupiter'),('Nearest the sun?','Mercury')]),R('rnd00002','One by one',5,[('Capital of France?','Paris'),('Capital of Italy?','Rome')],show='each')])
def controls(b,w=1280,h=720,**k):
    code,key=newquiz(**{**Z,**k});r=page(b,f'run.html#{code}-{key}',w,h);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.set_default_timeout(12000);r.wait_for_selector('#next:not([disabled])');return r,code
def press(r,i='next'):
    r.wait_for_timeout(480);r.click('#'+i);r.wait_for_timeout(250)
    if i=='next' and r.locator('#dlg').is_visible():r.click('#dlg #no');r.wait_for_timeout(250)
def goto(r,t):
    press(r,'jump');r.locator('#glist button',has_text=t).first.click();r.wait_for_timeout(300)
    if r.locator('#yes').is_visible():r.click('#yes')
    r.wait_for_function("t=>document.getElementById('now').innerText.includes(t.replace(/^\\d+\\. /,''))",arg=t);r.wait_for_timeout(300)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/again-{n}.png')
who=lambda r:r.locator('.ways [aria-pressed=true]').inner_text()
def again(b):
    "Whoever ran it before runs it after it has been started again, whatever the quiz was made with"
    for way,name,auto in (('me','I do',{'on':True,'read':3,'think':8,'tell':3}),('self','It runs itself',{'on':False})):
        r,_=controls(b,auto=auto);r.click(f'[data-way={way}]');r.wait_for_timeout(300);press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");itself=lambda:r.locator('#self').is_visible();ok(itself()==(way=='self'),f'{name}: so it is, at the start')
        if way=='self':r.click('#pause');r.wait_for_function("()=>/Carry on/.test(document.getElementById('pause').innerText)")
        goto(r,'2. One by one');press(r,'jump');r.click('#g-again');r.click('#yes');r.wait_for_function("()=>/Holding page/.test(document.getElementById('now').innerText)");r.wait_for_timeout(400);shot(r,way+'-hold')
        ok(who(r)==name,f'{name}: still chosen once the quiz is started again',who(r));press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");r.wait_for_timeout(600);shot(r,way+'-started')
        ok(itself()==(way=='self'),f'{name}: and so it goes',r.inner_text('#bar').replace('\n',' '))
        if way=='self':ok('Pause' in r.inner_text('#pause') and 'Goes on' in r.inner_text('#when'),'not paused, though it was before',r.inner_text('#self'))
        else:r.wait_for_timeout(9000);ok('Read out' in r.inner_text('#now') and r.locator('#extra').inner_text()=='Show questions','nothing goes on by itself',r.inner_text('#now'))
        r.context.close()
root=lambda p:p.inner_text('#root').replace('\n',' ')
def stays(b):
    "Back, when somebody runs the quiz by hand: from the questions of the first round to its title, and never out of the quiz"
    r,code=controls(b);p=page(b,'#'+code,390,664);join(p,'Ann');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)")
    ok(r.is_disabled('#prev'),'on the first screen Back is switched off');b0=r.locator('#prev').bounding_box();r.keyboard.press('ArrowLeft');r.wait_for_timeout(500);ok('Read out' in r.inner_text('#now'),'and its key does nothing',r.inner_text('#now'))
    press(r,'extra');p.wait_for_function("()=>/Largest planet/.test(document.getElementById('root').innerText)");i=p.locator(':is(#sheet,#root) input[data-r]:visible').first;i.fill('Jupiter');p.wait_for_timeout(900);ok(not r.is_disabled('#prev') and r.locator('#prev').bounding_box()==b0,'with the questions shown there is somewhere to go back to, and the button hasn’t moved')
    press(r,'prev');r.wait_for_timeout(500);shot(r,'stays');shot(p,'stays-player');ok('Read out' in r.inner_text('#now') and 'Largest planet' not in root(p) and 'Read out' in root(p),'Back takes them off, and leaves the name of the round',r.inner_text('#now'),root(p));i=p.locator(':is(#sheet,#root) input[data-r]:visible').first
    ok(i.input_value()=='Jupiter' and i.is_enabled() and 'can answer now' in r.inner_text('#phase'),'what Ann typed is there, and she can still answer',r.inner_text('#phase'));ok(r.is_disabled('#prev'),'and Back is switched off again')
    goto(r,'Holding page');ok('Start the quiz' in r.inner_text('#next'),'Go to… still leads to the holding page');r.context.close();p.context.close()
def top(b):
    "What comes after the table of scores begins at its top, wherever the page before the table had been moved to"
    r,_=controls(b,390,664);press(r);goto(r,'Answers: Read out');r.evaluate("()=>{const d=document.getElementById('desk');d.scrollTop=1e5}");y=r.evaluate("()=>document.getElementById('desk').scrollTop");ok(y>60,'the answers are longer than the screen, and have been moved',y)
    goto(r,'Final scores');ok(r.locator('#grid').is_visible(),'the table of scores');press(r);r.wait_for_function("()=>!document.getElementById('desk').hidden");r.wait_for_timeout(300);shot(r,'top');y=r.evaluate("()=>document.getElementById('desk').scrollTop");ok(y==0,'what comes after it is at its top',y);r.context.close()
def phone(b,**k):
    "Somebody who runs the quiz and plays, on one phone: the players' page, joined, with the controls open in it"
    code,key=newquiz(**{**Z,**k});x=page(b,'guide.html',390,664);x.evaluate("([c,k])=>localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:c,key:k,title:'Again'}]))",[code,key]);x.goto(B+'#'+code);x.wait_for_selector('#tname');join(x,'Ann');x.set_default_timeout(12000);x.locator('#qm').tap();f=x.wait_for_selector('#ctl iframe').content_frame();f.wait_for_selector('#next:not([disabled])');return x,f,code,key
def left(b):
    "A question about where to go is answered with staying here when the controls close over it, and Go to… begins at its list the next time"
    x,f,_,_=phone(b);do=lambda k:(x.evaluate("k=>document.querySelector('#ctl iframe').contentWindow.postMessage({do:k},location.origin)",k),x.wait_for_timeout(400));now=lambda:f.inner_text('#now')
    f.locator('#next').tap();f.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)")
    for t,w in (('Answers: Read out','Show players'),('Start the quiz again','Start the quiz again?')):
        x.wait_for_timeout(500);f.locator('#jump').tap();(f.locator('#g-again') if t[0]=='S' else f.locator('#glist button',has_text=t).first).tap();f.wait_for_selector('#dlg[open]');ok(w in f.inner_text('#dlg'),f'it asks: {w}',f.inner_text('#dlg'));do('left')
        ok(not f.locator('#dlg').is_visible() and not f.locator('#goto').is_visible() and 'Read out' in now() and 'Answers' not in now(),'the controls close: nothing is asked, the list is shut, and the quiz is where it was',now())
        do('places');ok(f.locator('#goto').is_visible() and not f.locator('#dlg').is_visible(),'Go to… begins at its list');do('left')
    f.locator('#more summary').tap();f.locator('#help').tap();f.wait_for_selector('#dlg[open]');do('left');ok(f.locator('#dlg').is_visible() and 'Help' in f.inner_text('#dlg'),'something else that is open stays open');x.context.close()
def closed(b):
    "The same with the buttons themselves, where the quiz runs itself and its maker plays: Go to… at the foot, a part that closes answers, Back to the quiz instead of an answer, and Go to… again"
    code,key=newquiz(**{**Z,'plays':True,'wrote':'count','auto':{'on':True,'read':5,'think':60,'tell':5}});x=page(b,'guide.html',390,664);x.set_default_timeout(15000);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(400);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ann');x.locator('#in2:visible, #in:visible').last.click(force=True)
    x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=40000);x.click('#auto [data-do=pause]');x.wait_for_function("()=>/Carry on/.test(document.getElementById('auto').innerText)");up=lambda:x.click('#auto [data-do=places]');up();f=next(f for f in x.frames if 'run.html' in f.url);f.wait_for_selector('#glist button');x.wait_for_timeout(400)
    f.locator('#glist button',has_text='Answers: Read out').first.click();f.wait_for_selector('#dlg[open]');shot(x,'closed-asks');ok('closes answers' in f.inner_text('#dlg'),'it asks, as answers would be closed',f.inner_text('#dlg'));x.click('#qm');x.wait_for_function("()=>document.getElementById('ctl').hidden");x.wait_for_timeout(500);shot(x,'closed-back');ok('Largest planet' in x.inner_text('#root'),'Back to the quiz leaves it where it was',x.inner_text('#root')[:200])
    up();f.wait_for_selector('#goto:visible');x.wait_for_timeout(400);shot(x,'closed-list');ok(not f.locator('#dlg').is_visible(),'Go to… begins at its list, with no question over it',f.inner_text('#dlg'));x.context.close()
def asked(b):
    "run.html?again asks whether to start the quiz again, once, and deletes nothing by itself"
    code,key=newquiz(**Z);r=page(b,f'run.html#{code}-{key}',390,664);r.set_default_timeout(12000);r.wait_for_selector('#next:not([disabled])');p=page(b,'#'+code,390,664);join(p,'Ann');press(r);p.locator(':is(#sheet,#root) input[data-r]:visible').first.fill('Jupiter');p.locator(':is(#sheet,#root) input[data-r]:visible').first.press('Enter');p.wait_for_timeout(500)
    r.goto('about:blank');r.goto(B+f'run.html?again#{code}-{key}');r.wait_for_selector('#dlg[open]');shot(r,'asked');ok('Start the quiz again?' in r.inner_text('#dlg') and 'Read out' in r.inner_text('#now'),'it asks, over the screen that is up',r.inner_text('#dlg'),r.inner_text('#now'));ok('again' not in r.url.split('#')[0],'the address no longer says so',r.url)
    r.click('#dlg #no');r.wait_for_timeout(400);ok('Read out' in r.inner_text('#now') and p.locator(':is(#sheet,#root) input[data-r]:visible').first.input_value()=='Jupiter','Cancel leaves everything as it is');r.reload();r.wait_for_selector('#next:not([disabled])');r.wait_for_timeout(900);ok(not r.locator('#dlg').is_visible(),'a reload doesn’t ask again')
    r.goto('about:blank');r.goto(B+f'run.html?again#{code}-{key}');r.wait_for_selector('#dlg[open]');r.click('#dlg #yes');r.wait_for_function("()=>/Holding page/.test(document.getElementById('now').innerText)");ok(True,'and yes starts it again');r.context.close();p.context.close()
def ways(b):
    "Before the start of a quiz made to be run by hand: the address and the code, then who runs it, then the rest"
    r,_=controls(b,390,664);l=r.evaluate("()=>[...document.querySelectorAll('#priv section:not(.tip)>h2')].map(e=>e.innerText)");ok(l[:3]==['Players go to','Who runs the quiz?','Before you start'],'who runs it comes straight after the code',l);shot(r,'ways');r.context.close()
def pause(b):
    "One Pause at a time: at the top when somebody runs the quiz, where it hides everything, and at the foot when it runs itself"
    seen=lambda r:[e.get_attribute('id') for e in r.locator('button').all() if e.is_visible() and e.inner_text().strip()=='Pause']
    r,code=controls(b,390,664);p=page(b,'#'+code,390,664);join(p,'Ann');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");ok(seen(r)==['brk'],'by hand: one Pause, at the top',seen(r));press(r,'brk');p.wait_for_function("()=>/Back soon/.test(document.getElementById('root').innerText)");shot(r,'paused')
    ok(r.inner_text('#now')=='Paused' and 'Back soon' in r.inner_text('#priv') and r.inner_text('#next')=='Carry on' and not seen(r),'it says Paused and what players see, and the big button is Carry on',r.inner_text('#main')[:200]);press(r);p.wait_for_function("()=>/Read out/.test(document.getElementById('root').innerText)");ok('Read out' in r.inner_text('#now'),'and that goes on where it was')
    r.click('#more summary');r.click('#rest');ok('holding page' not in r.inner_text('#more div'),'nothing under More says it another way');r.click('#help');ok('press Pause' in r.inner_text('#dlg') or 'Pause hides everything' in r.inner_text('#dlg'),'Help calls it that too',r.inner_text('#dlg')[:300]);r.context.close();p.context.close()
    r,_=controls(b,390,664,auto={'on':True,'read':5,'think':30,'tell':5});r.click('[data-way=self]');press(r);r.wait_for_selector('#self:visible');ok(seen(r)==['pause'],'by itself: one Pause, at the foot',seen(r));r.click('#more summary');r.click('#rest');shot(r,'self-more');r.click('#hide');r.wait_for_function("()=>document.getElementById('next').innerText==='Carry on'");ok(r.inner_text('#now')=='Holding page','the holding page is under More, by its name',r.inner_text('#now'));press(r);r.wait_for_selector('#self:visible');ok(True,'and Carry on goes on from it');r.context.close()
def yours(b):
    "Somebody who runs the quiz by hand and plays, on one phone: from the controls alone to their own answers, before it starts and after Carry on"
    code,key=newquiz(**{**Z,'plays':True,'wrote':'count'});r=page(b,'guide.html',390,664);r.set_default_timeout(12000);r.evaluate("([c,k])=>localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:c,key:k,title:'Again'}]))",[code,key]);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next:not([disabled])')
    e=r.locator('[data-playhere]');ok(e.count()==1 and e.inner_text()=='Play on this phone','before it starts: Play on this phone, beside Invite people',r.inner_text('#priv')[:300]);ok(not r.locator('#yours').is_visible(),'and no second one at the top');shot(r,'yours-hold');e.click();r.wait_for_selector('#tname',state='visible');join(r,'Ann');r.wait_for_selector('#qm:visible');ok(True,'which leads to the players’ page, with Controls at its foot')
    r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next:not([disabled])');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");r.goto('about:blank');r.goto(B);r.get_by_text('Carry on',exact=True).first.click();r.wait_for_function("()=>/Read out/.test(document.getElementById('now')?.innerText||'')");r.wait_for_timeout(400);shot(r,'yours-carry-on')
    l=r.evaluate("()=>{const e=document.getElementById('yours'),q=e.getBoundingClientRect(),h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return[e.innerText,Math.round(q.left),Math.round(q.right),Math.round(q.top),Math.round(q.height),new Set([...(d=>{d.selectNodeContents(e);return d.getClientRects()})(document.createRange())].map(x=>Math.round(x.top))).size,h===e,scrollY,document.documentElement.scrollWidth<=innerWidth]}");ok(l[0]=='Your answers' and l[1]>=0 and l[2]<=390 and l[3]>=0 and l[4]>=44 and l[5]==1 and l[6] and l[8],'after Carry on: Your answers is in sight, on one line, without moving the page',l)
    for w,h in ((390,664),(375,553),(360,640)):
        r.set_viewport_size({'width':w,'height':h});r.wait_for_timeout(300);l=r.evaluate("()=>[...document.querySelectorAll('#warn>a,#warn>button,#more>summary')].filter(e=>e.offsetParent).map(e=>{const q=e.getBoundingClientRect();return[e.innerText,Math.round(q.left),Math.round(q.right),e.scrollWidth<=e.clientWidth+1]})");shot(r,f'yours-{w}');ok(len(l)==4 and all(a>=0 and b<=w-4 and c for _,a,b,c in l) and all(l[i][2]<l[i+1][1] for i in range(3)),f'{w} across: all four of the top line are on the screen, apart from each other',l)
    r.set_viewport_size({'width':390,'height':664});r.click('#yours');r.wait_for_selector('#in:visible');r.locator('#in').click(force=True);r.wait_for_selector(':is(#sheet,#root) input[data-r]');ok(r.locator('#qm').is_visible(),'and leads to the boxes, with Controls at the foot');shot(r,'yours-boxes');r.locator('#qm').click();f=r.wait_for_selector('#ctl iframe').content_frame();f.wait_for_selector('#next:not([disabled])');ok(not f.locator('#yours').is_visible(),'the controls inside the players’ page have none, as Back to the quiz is under them');r.context.close()
    r,_=controls(b,390,664);press(r);ok(not r.locator('#yours').is_visible() and not r.locator('[data-playhere]').count(),'a quiz made without its maker playing has none');r.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in [(k,v) for k,v in list(globals().items()) if k in('again','stays','top','left','closed','asked','ways','pause','yours') and only in k]:
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:600])
        b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
