# An answer counts as in only when whoever is writing it has finished: on a phone, a laptop and a television, in a quiz that runs itself and in one that is run by hand
# python3 maker/tests/writing.py [part of a name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/writing-{n}.png')
def until(x,f,t,s=30,quiet=False):
    try:x.wait_for_function(f,timeout=s*1000);return True
    except Exception:
        if not quiet:ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,400)"));shot(x,'failed')
        return False
BOX=':is(#root,#sheet) input[data-r]:visible'
UP="()=>document.querySelector('#root h2')?.innerText||''"
MARK="()=>[...document.querySelectorAll(':is(#sheet,#root) .af i')].find(e=>e.parentNode.offsetParent)?.textContent||''"
QS=[('What was Grandpa’s first car?','Morris Minor'),('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')]
def quiz(open_=None,**auto):
    r=R('rnd00001','The family',1,QS,show='each',**({'open':open_} if open_ else {'rules':{'now':True}}))
    return newquiz(title='Writing',me='Ivy',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},auto={'on':bool(auto),'read':2,'think':12,'tell':3,**auto},rounds=[r])
def start(b,code,key,way):
    "The controls on a laptop. way: self or me"
    c=page(b,f'run.html#{code}-{key}',1280,800);c.wait_for_selector(f'[data-way={way}]:visible');c.locator(f'[data-way={way}]:visible').first.click();c.wait_for_timeout(400);return c
def itself(b):
    code,key=quiz(on=True);c=start(b,code,key,'self');owen=page(b,'#'+code,360,640,signed=False);join(owen,'Owen');bet=page(b,'#'+code,390,844,signed=False);join(bet,'Bet');c.click('#next')
    until(bet,"()=>/first car/.test(document.querySelector('#root').innerText)&&document.querySelector('#sheet input[data-r]')",'the first question');t0=time.time()
    owen.locator(BOX).fill('Mini');ok(owen.locator('#fin').is_visible(),'I’ve finished appears as soon as something is typed');ok(owen.evaluate(MARK)=='','and the answer isn’t called In yet',owen.evaluate(MARK));shot(owen,'typed-360');b_=owen.locator('#fin').bounding_box();ok(b_['height']>=44,'the button is large enough',b_)
    owen.click('#fin');until(owen,"()=>[...document.querySelectorAll('#sheet .af i')].some(e=>e.textContent==='In')",'In once it is finished');ok(owen.locator('#fin').is_hidden(),'and the button goes');shot(owen,'in-360')
    # A letter every three seconds, longer than anything counts as a pause
    f=bet.locator(BOX);f.click()
    for ch in 'Morr':f.press(ch);bet.wait_for_timeout(3000)
    ok('first car' in bet.evaluate(UP),'a letter every three seconds holds it',bet.evaluate(UP),'after %.0f s'%(time.time()-t0));shot(bet,'slow')
    f.press('Enter');t=time.time();until(bet,"()=>!!document.querySelector('.ans.on')||!/first car/.test(document.querySelector('#root').innerText)",'Enter finishes it, and the quiz goes on',8);ok(time.time()-t<6,'soon after everybody has finished','%.1f'%(time.time()-t))
    # The time runs out on somebody
    until(bet,"()=>/Peru/.test(document.querySelector('#root').innerText)&&document.querySelector('#sheet input[data-r]')",'the second question');owen.locator(BOX).fill('Lima');owen.locator(BOX).press('Enter');f=bet.locator(BOX);f.click();f.press('L');n=0;t=time.time()
    while 'Peru' in bet.evaluate(UP) and not bet.locator('.ans.on').count() and time.time()-t<40:
        if n<3:f.press('ima'[n]);n+=1
        bet.wait_for_timeout(1500)
    g=time.time()-t;ok(8<g<24,'somebody still writing is waited for until the time is up, and no longer','%.0f s'%g);ok(until(bet,"()=>/Right/.test(document.querySelector('.mine')?.innerText||'')",'',8,True),'and what was there when it ran out counts as it stands',bet.evaluate("()=>document.querySelector('.mine')?.innerText"));shot(bet,'ranout')
    # Left alone with the keyboard down
    until(bet,"()=>/Wales/.test(document.querySelector('#root').innerText)&&document.querySelector('#sheet input[data-r]')",'the third question');owen.locator(BOX).fill('Cardiff');bet.locator(BOX).fill('Cardif');bet.locator(BOX).press('Enter');owen.click('#react');ok(until(owen,"()=>[...document.querySelectorAll('#sheet .af i')].some(e=>e.textContent==='In')",'',4,True),'pressing anything else finishes it as well')
    for x in (c,owen,bet):x.context.close()
def rest(b):
    code,key=quiz();c=start(b,code,key,'me');a=page(b,'#'+code,390,844,signed=False);join(a,'Ann');c.click('#next');c.wait_for_timeout(700)
    while not a.locator(BOX).count():c.click('#next');a.wait_for_timeout(600)
    a.locator(BOX).fill('Morris');ok('0 of 1' in c.inner_text('body') or 'writing' in c.inner_text('body'),'the controls say that she is still writing',c.inner_text('#desk')[:300]);shot(c,'controls')
    a.evaluate("()=>document.activeElement.blur()");a.wait_for_timeout(8000);ok(a.evaluate(MARK)=='','eight seconds with the keyboard down isn’t long enough');ok(until(a,"()=>[...document.querySelectorAll('#sheet .af i')].some(e=>e.textContent==='In')",'',12,True),'fifteen are')
    # A reload in the middle of a word
    a.locator(BOX).fill('Morris Mi');a.wait_for_timeout(500);a.reload();a.wait_for_selector('#in',state='visible');a.click('#in',force=True);a.wait_for_timeout(900);ok(a.locator('#fin').is_visible() and a.locator(BOX).input_value()=='Morris Mi','after a reload it is still being written',a.inner_text('#sheet'))
    # Another device of the same team
    ok(call('GET','/api/exists?code='+code)[1]['exists'],'the quiz is there')
    for x in (c,a):x.context.close()
def blank(b):
    "A round whose answers come after it, with something left blank: whoever left it is waited for while the question is open, and not once its answer is about to be told, on a phone or on a television"
    code,key=quiz('end');c=start(b,code,key,'me');tv=page(b,'#'+code,1280,720,tv=True,signed=False);tv.wait_for_selector('#tvway',state='visible');tv.locator('[data-w=phones]').click();ann=page(b,'#'+code,390,844,signed=False);join(ann,'Ann');dan=page(b,'#'+code,375,553,signed=False);join(dan,'Dan');see={'the phone':ann,'the television':tv}
    # Every word about somebody that comes up, with the question it stands under and whether the answer is there
    for x in see.values():x.evaluate("()=>{window.SAID=[];let was='';setInterval(()=>{const l=['word','goon','u-say'].map(i=>document.getElementById(i)).filter(e=>e&&e.offsetWidth&&/Dan|^Go on$/.test(e.textContent)).map(e=>e.textContent),r=document.querySelector('#root').innerText,k=l.length?[/: answers/.test(r)?'answers':'asked',(r.match(/first car|Peru|Wales/)||['?'])[0],...l].join('|'):'';if(k&&k!==was)SAID.push(k);was=k},60)}")
    def on(t,answers=False):
        for _ in range(12):
            r=ann.inner_text('#root')
            if t in r and answers==(': answers' in r):return True
            c.click('#next');ann.wait_for_timeout(900)
            if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click();ann.wait_for_timeout(500)
        return ok(False,f'never came to {t}',ann.inner_text('#root')[:200],c.inner_text('body')[:300])
    for t,a in QS:
        on(t);f=ann.locator(BOX).first;f.fill(a);f.press('Enter')
        if 'Peru' not in t:
            f=dan.locator(BOX).first;f.fill(a);f.press('Enter');ann.wait_for_timeout(900);continue
        for n,x in see.items():ok(until(x,"()=>SAID.some(t=>/^asked.Peru.*Waiting for Dan/.test(t))",'',15,True),f'while the question is open {n} says who is waited for',x.evaluate('SAID'));shot(x,'blank-open-'+n.split()[1])
    for x in see.values():x.evaluate("()=>{SAID.length=0}")
    for t,a in QS:
        on(t,True);ann.wait_for_timeout(2500)
        for n,x in see.items():shot(x,f'blank-{t.split()[-1][:-1]}-{n.split()[1]}')
    for n,x in see.items():s=[t for t in x.evaluate('SAID') if t.startswith('answers')];ok(not s,f'once the answers are told {n} waits for nobody',s)
    for x in (c,tv,ann,dan):x.context.close()
def stays(b):
    "A round that stays open: what was being written when its question went counts, and can still be changed"
    code,key=quiz('end',on=True);c=start(b,code,key,'self');tv=page(b,'#'+code,1280,720,tv=True,signed=False);tv.wait_for_selector('#tvway',state='visible');tv.locator('[data-w=here]').click();tv.wait_for_selector('#tkeys');join(tv,'Bet');ann=page(b,'#'+code,390,844,signed=False);join(ann,'Ann');c.click('#next')
    until(tv,"()=>/first car/.test(document.querySelector('#root').innerText)&&document.querySelector('#pad')",'the letters come up');until(ann,"()=>document.querySelector('#sheet input[data-r]')",'and a box on the phone');tv.wait_for_timeout(1700);ann.locator(BOX).fill('Mini');ann.locator(BOX).press('Enter')
    for ch in 'Morris Mi':
        if not tv.locator('#pad').count():break
        tv.keyboard.press('Space' if ch==' ' else ch);tv.wait_for_timeout(700)
    ok('In' not in (tv.locator('.pad-box em').inner_text() if tv.locator('#pad').count() else ''),'nothing says In while the letters are up');shot(tv,'tv')
    until(tv,"()=>/Peru/.test(document.querySelector('#root').innerText)",'the time runs out and the next question comes',45);tv.wait_for_timeout(600);t=tv.inner_text('body');ok('Morris Mi' in t and 'change it' in t,'the television says what it has kept',t[:400]);shot(tv,'tv-kept')
    ok('My answers' in tv.evaluate("()=>document.querySelector('#mya').textContent"),'and it isn’t counted as something to finish',tv.evaluate("()=>document.querySelector('#mya').textContent"))
    n=call('GET','/api/quiz?code='+code,None,key)[1];ok(n['quiz']['title']=='Writing','the quiz goes on')
    for x in (c,tv,ann):x.context.close()
def lists(b):
    "Questions read out, all in one list"
    code,key=newquiz(title='Read out',me='Ivy',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},rounds=[R('rnd00001','Read out',1,QS,show='theme')]);c=page(b,f'run.html#{code}-{key}',1280,800);a=page(b,'#'+code,390,844,signed=False);join(a,'Ann');c.click('#next');c.wait_for_timeout(500)
    for _ in range(4):
        if a.locator(BOX).count()>1:break
        c.click('#next');a.wait_for_timeout(700)
    l=a.locator(BOX);l.nth(0).fill('Morris');ok(a.locator('#fin').is_visible(),'the button is there in a list');l.nth(1).click();a.wait_for_timeout(500);ok(a.evaluate("()=>[...document.querySelectorAll('.af i')].filter(e=>e.textContent==='In').length")==1,'going on to the next box finishes the one before');l.nth(1).fill('Lima');l.nth(1).press('Enter');l.nth(2).fill('Cardiff');l.nth(2).press('Enter');a.wait_for_timeout(500);ok(a.evaluate("()=>[...document.querySelectorAll('.af i')].filter(e=>e.textContent==='In').length")==3,'and Enter each of the others');shot(a,'list')
    for x in (c,a):x.context.close()
if __name__=='__main__':
    want=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for f in (itself,rest,stays,blank,lists):
            if want in f.__name__:print('--',f.__name__,flush=True);f(b)
        b.close()
    print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
