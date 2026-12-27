# Buzzers in a quiz that runs itself: whoever is first types the answer, on a phone or with a remote. It is right or wrong by itself, and after a wrong one, or none, the others can buzz, until somebody is right or nobody is left
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(n,**k):
    if SHOTS:[x.screenshot(path=f'{SHOTS}/buzz-{n}-{w}.png') for w,x in k.items()]
# How large the words that say to type the answer are, wherever they are in sight, and the same for every picture the screen shows in the half second after the next press of OK
LINE="()=>[...document.querySelectorAll('.pad-of,#sheet .b-first')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&r.height&&r.top>=0&&r.bottom<=innerHeight&&s.visibility!=='hidden'&&/type your answer/i.test(e.textContent)}).map(e=>parseFloat(getComputedStyle(e).fontSize))"
GONE="()=>{window.sent=[];addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=performance.now(),f=()=>{sent.push(("+LINE+")().length);if(performance.now()-t<500)requestAnimationFrame(f)};requestAnimationFrame(f)},true)}"
READY=".buzz.ready #buzz";body=lambda x:x.inner_text('body')
def buzz(x,tv=False):x.wait_for_selector(READY,timeout=30000);x.wait_for_timeout(250);x.keyboard.press('Enter') if tv else x.click('#buzz')
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);z=lambda t,a,**k:{'t':t,'a':'','n':'','p':2,'y':'buzzer','x':{'a':a},**k}
    code,key=newquiz(title='Buzzers',cams=False,sides='people',after=1,how=True,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':2,'think':14,'tell':5},rounds=[{**R('rnd00001','On the buzzer',1,[],show='each',rules={'now':True}),'q':[z('Capital of Italy?','Rome'),z('Capital of Peru?','Lima'),z('Capital of Norway?','Oslo'),z('Capital of Greece?','Athens')],'bonus':z('Capital of Spain?','Madrid')}])
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next')
    ann=page(b,'#'+code,390,750,signed=False);join(ann,'Ann');bob=page(b,'#'+code,1280,720,signed=False);join(bob,'Bob');tv=page(b,'#'+code,960,540,tv=True,signed=False);join(tv,'Cat');big=page(b,'#'+code,1280,720,tv=True,signed=False);big.click('#tvway [data-w=phones]');P={'ann':ann,'bob':bob,'tv':tv,'big':big}
    for x in P.values():x.set_default_timeout(30000)
    r.click('#next');ann.wait_for_function("()=>/type your answer/i.test(document.body.innerText)",timeout=30000);ok('out loud' not in body(ann),'how it works says that the answer is typed');shot('0how',**P)
    # Wrong, then somebody else is right
    buzz(ann);ann.wait_for_selector('#sheet .af input');ok('Type your answer' in ann.inner_text('#sheet') and not ann.locator('#buzz').count(),'first to buzz: a box to type in',ann.inner_text('#sheet'));bob.wait_for_selector('.buzz.beaten');ok('typing the answer' in bob.inner_text('#sheet'),'the others see who is typing',bob.inner_text('#sheet'));ok('typing the answer' in body(big),'and so does the big screen',body(big)[:200]);ok(not bob.locator('#sheet .af input').count(),'and have no box');ok(ann.locator('#clock').is_visible() and bob.locator('#clock').is_visible(),'with a countdown');shot('1typing',**P)
    f=ann.locator('#sheet .af input');f.fill('Paris');f.press('Enter');s=time.time();bob.wait_for_selector(READY);ok(time.time()-s<5,'wrong: the buzzer opens again at once',time.time()-s);ok('Ann said “Paris”. Not that.' in bob.inner_text('#sheet'),'the others are told what was said',bob.inner_text('#sheet'));ok('Not that' in ann.inner_text('#sheet') and ann.locator('.buzz.out').count()==1,'and she is out of this one',ann.inner_text('#sheet'));ok('Paris' in body(big),'the big screen says it too',body(big)[:300]);shot('2again',**P)
    buzz(tv,True);tv.wait_for_selector('#pad');tv.wait_for_timeout(900);ok(tv.evaluate("document.activeElement.closest('#pad')!==null"),'with a remote the letters come up');l=tv.evaluate(LINE);ok(len(l)==1 and l[0]>=22,'and a line that can be read from a sofa says to type the answer',l);shot('3remote',**P);tv.evaluate(GONE);tv.keyboard.type('rome');tv.keyboard.press('Enter');l=tv.evaluate('()=>new Promise(f=>setTimeout(()=>f(sent),700))');ok(l and not any(l),'which goes as soon as the answer has been sent',l);bob.wait_for_function("()=>/Rome/.test(document.querySelector('.ans.on')?.innerText||'')");ok('Cat' in body(bob),'right: the answer, and who got it',body(bob)[:300]);shot('4right',**P)
    # Nobody types, and nobody is left
    ann.wait_for_function("()=>/Peru/.test(document.querySelector('#root').innerText)");buzz(bob);bob.wait_for_selector('#sheet .af input');s=time.time();ann.wait_for_selector(READY,timeout=45000);ok(15<time.time()-s<33,'nothing typed: the time runs out and the others can buzz',time.time()-s);ok('ran out of time' in ann.inner_text('#sheet'),'which is said',ann.inner_text('#sheet'))
    buzz(ann);f=ann.locator('#sheet .af input');f.wait_for();f.fill('Quito');f.press('Enter');buzz(tv,True);tv.wait_for_selector('#pad');tv.wait_for_timeout(900);tv.keyboard.type('bogota');s=time.time();tv.keyboard.press('Enter');bob.wait_for_function("()=>/Lima/.test(document.querySelector('.ans.on')?.innerText||'')");ok(time.time()-s<9,'all three wrong: the answer comes without waiting',time.time()-s);shot('5nobody',**P)
    # Skip passes it on at once, on a phone and with a remote, and somebody who goes on typing isn't cut off
    ann.wait_for_function("()=>/Norway/.test(document.querySelector('#root').innerText)");buzz(ann);ann.locator('#sheet .af input').wait_for();ok(ann.locator('#later').is_visible(),'a phone has Skip as well');ann.click('#later');s=time.time();bob.wait_for_selector(READY);ok(time.time()-s<4 and 'Ann didn’t know' in bob.inner_text('#sheet'),'Skip: the others can buzz at once',time.time()-s,bob.inner_text('#sheet'))
    buzz(tv,True);tv.wait_for_selector('#pad');tv.wait_for_timeout(900);ok(tv.inner_text('#pad [data-k=done]')=='Skip','the big key says Skip while nothing is typed');tv.click('#pad [data-k=done]');s=time.time();bob.wait_for_selector(READY);ok(time.time()-s<4 and 'Cat didn’t know' in bob.inner_text('#sheet'),'and with a remote',time.time()-s,bob.inner_text('#sheet'))
    buzz(bob);f=bob.locator('#sheet .af input');f.wait_for();s=time.time();n=0
    while time.time()-s<34:f.press_sequentially('Oslo'[n%4] if n<4 else ' ');n+=1;bob.wait_for_timeout(1500)
    ok(bob.locator('#sheet .af input').count()==1,'still typing after 34 seconds: not cut off');f.press('Enter');ann.wait_for_function("()=>/Oslo/.test(document.querySelector('.ans.on')?.innerText||'')");ok('Bob' in body(ann),'and right in the end')
    # A slip of the finger is right, and nobody buzzing ends as before
    ann.wait_for_function("()=>/Greece/.test(document.querySelector('#root').innerText)");buzz(ann);f=ann.locator('#sheet .af input');f.wait_for();f.fill('Athnes');f.press('Enter');bob.wait_for_function("()=>/Athens/.test(document.querySelector('.ans.on')?.innerText||'')");ok('Ann' in body(bob),'a slip of the finger is right')
    # A bonus question on the buzzer. The quizmaster reveals while somebody is typing: nobody is given points for nothing
    ann.wait_for_function("()=>/Spain/.test(document.querySelector('#root').innerText)",timeout=60000);buzz(ann);f=ann.locator('#sheet .af input');f.wait_for();ok(not bob.locator('#sheet .af input').count(),'a bonus question: one box');f.fill('Lisbon');f.press('Enter');buzz(bob);f=bob.locator('#sheet .af input');f.wait_for();f.fill('Madrid');f.press('Enter');ann.wait_for_function("()=>/Madrid/.test(document.querySelector('.ans.on')?.innerText||'')");ok('Bob' in body(ann),'and right the second time');b.close()
    # Run by hand, it is said out loud as before
    b=engine.launch(pw,args=CAMS);code,key=newquiz(title='By hand',cams=False,sides='people',after=0,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','On the buzzer',1,[],show='each',rules={'now':True}),'q':[z('Capital of Italy?','Rome'),z('Capital of Peru?','Lima')]}])
    r=page(b,f'run.html#{code}-{key}',1100,720);r.wait_for_selector('#next');ann=page(b,'#'+code,390,750,signed=False);join(ann,'Ann');bob=page(b,'#'+code,1280,720,signed=False);join(bob,'Bob')
    for x in (r,ann,bob):x.set_default_timeout(20000)
    for _ in range(8):
        if ann.locator(READY).count():break
        r.click('#next');r.wait_for_timeout(1300)
    buzz(ann);ann.wait_for_selector('.buzz.first');ok('out loud' in ann.inner_text('#sheet') and not ann.locator('#sheet .af').count(),'run by hand: out loud, and no box',ann.inner_text('#sheet'));r.wait_for_timeout(900);ok(r.inner_text('#next')=='Right' and r.inner_text('#peek')=='Wrong','with Right and Wrong for the quizmaster',r.inner_text('#next'),r.inner_text('#peek'));r.click('#peek');bob.wait_for_selector(READY);ok('One team is out' in bob.inner_text('#sheet') or 'First to buzz' in bob.inner_text('#sheet'),'and the others can buzz',bob.inner_text('#sheet'));b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
