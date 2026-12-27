# Skipping a question, with a remote and on a phone: nobody waits for whoever skipped, and a television's own keyboard stays away
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
Q=lambda x:x.evaluate("(document.querySelector('#root h2')||{}).innerText")
with sync_playwright() as p:
    b=engine.launch(p)
    for show in ('each','theme'):
        code,key=newquiz(title='Skipping',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},auto={'on':True,'read':1,'think':60,'tell':3},rounds=[R('rnd00001','Food',1,[('Where is halloumi from?','Cyprus'),('Which is a fruit?','Pear',['Pear','Leek','Kale']),('What is tofu made from?','Soya')],show=show)])
        r=page(b,'about:blank',1100,720);r.goto(B+'guide.html');r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');t=page(b,'#'+code,960,540,tv=True,signed=False);t.set_default_timeout(15000);t.click('#tvway [data-w=here]');t.wait_for_timeout(400);t.focus('#tname');t.keyboard.type('Telly');t.click('#tkeys [data-k=done]');t.wait_for_timeout(500)
        ph=page(b,'#'+code,390,750,signed=False);ph.fill('#tname','Ann');ph.click('#in');ph.wait_for_timeout(500);r.click('#next')
        t.wait_for_function("/halloumi/.test(document.querySelector('#root').innerText)",timeout=20000);t.wait_for_selector('#pad');t.wait_for_timeout(900);ok(t.inner_text('#pad [data-k=done]')=='Skip',show+': the letters have Skip')
        ph.wait_for_timeout(500);ok(ph.locator('#later').is_visible(),'a phone has a button for it',ph.inner_text('#strip'));print('  ',repr(ph.inner_text('#later')))
        s=time.time();t.click('#pad [data-k=done]');t.wait_for_timeout(1200);ok('halloumi' in Q(t),'one skips and the other is waited for');ok(t.evaluate("document.activeElement.readOnly!==false"),'nothing that brings up the TV’s keyboard has the highlight',t.evaluate("document.activeElement.outerHTML.slice(0,150)"))
        ph.click('#later');t.wait_for_function("!/halloumi/.test((document.querySelector('#root h2')||{}).innerText)||!!document.querySelector('.ans.on')",timeout=15000);ok(time.time()-s<12,'both have skipped: the quiz goes on at once',time.time()-s)
        t.wait_for_function("/fruit/.test((document.querySelector('#root h2')||{}).innerText)",timeout=20000);t.wait_for_timeout(1500);ok(t.locator('#later').is_visible(),'one with choices has it on the television',t.inner_text('#strip'));s=time.time();t.click('#later');ph.locator('[data-v]:visible').first.click()
        t.wait_for_function("/tofu/.test((document.querySelector('#root h2')||{}).innerText)",timeout=20000);ok(time.time()-s<16,'and that goes on too',time.time()-s);
        for x in(r,t,ph):x.context.close()
    # Alone on a television: the letters come up by themselves, Check checks, Skip goes on and comes back at the end, and no box that can be typed in ever has the highlight
    x=page(b,'solo.html',960,540,tv=True);x.set_default_timeout(15000);x.wait_for_selector('.a-day');ids=x.evaluate("(()=>{const A=QZ.aloneTest.ALL.filter(e=>!e.q.o),f=(y,p)=>A.find(e=>(e.q.y||'')===y&&(!p||e.pack===p));return[f('','film'),f('','music'),f('clues'),f('number')].map(e=>e.id)})()")
    x.evaluate("ids=>localStorage.setItem('quiz-solo-now-free',JSON.stringify({g:{key:'free',what:'free',ids,look:'pub',c:1,secs:0},s:null}))",ids);x.goto('about:blank');x.goto(B+'solo.html#play=game')
    at=lambda:x.inner_text('.s-top b');safe=lambda w:ok(x.evaluate("!(['INPUT','TEXTAREA'].includes(document.activeElement.tagName)&&!document.activeElement.readOnly)"),'the TV’s keyboard stays away: '+w,x.evaluate("document.activeElement.outerHTML.slice(0,150)"))
    x.wait_for_selector('#pad');x.wait_for_timeout(900);safe('the first question');ok(x.inner_text('#pad [data-k=done]')=='Say it, then see the answer' and x.locator('#pad [data-k=skip]').is_visible(),'alone: the letters are up, with Skip');x.keyboard.press('Enter');x.wait_for_timeout(200);ok(x.inner_text('#pad [data-k=done]')=='Check','with something typed the button checks it');x.click('#pad [data-k=done]');x.wait_for_selector('[data-a=next]');safe('the answer')
    x.keyboard.press('Enter');x.wait_for_selector('#pad');x.wait_for_timeout(900);ok(at()=='2','the next question');safe('the second');x.click('#pad [data-k=skip]');x.wait_for_timeout(1500);ok(at()=='3','Skip goes on',at());ok(x.inner_text('#pad [data-k=done]')=='Show next clue','a mystery: the next clue',x.inner_text('#pad [data-k=done]'));x.click('#pad [data-k=done]');x.wait_for_timeout(900);ok(x.locator('.s-a li:visible').count()==2 and x.evaluate('QZ.pad.isOpen()'),'it comes, and the letters stay')
    x.click('#pad [data-k=skip]');x.wait_for_timeout(1500);ok(at()=='4','on to the last',at());x.click('#pad [data-k=done]');x.wait_for_selector('[data-a=next]');x.click('[data-a=next]');x.wait_for_timeout(1500);ok(at()=='2' and 'skipped' in x.inner_text('.s-play'),'and what was skipped comes back at the end',at());safe('back again')
    x.evaluate("grifflixTV.back()");x.wait_for_timeout(200);safe('after Back');ok(x.locator('.s-foot').is_visible() and not x.evaluate('QZ.pad.isOpen()'),'Back takes the letters away');x.keyboard.press('Enter');x.wait_for_timeout(300);ok(x.evaluate('QZ.pad.isOpen()'),'and OK in the box brings them back')
    x.click('#pad [data-k=own]');x.wait_for_timeout(200);ok(x.evaluate("document.activeElement.tagName==='INPUT'&&!document.activeElement.readOnly"),'TV keyboard, when it is asked for, can type');x.keyboard.type('abba');x.keyboard.press('Enter');x.wait_for_selector('[data-a=next]');ok(True,'and its last key checks the answer');x.context.close()
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
