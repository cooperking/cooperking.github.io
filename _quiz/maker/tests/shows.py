# The openings and pretend restarts: choosing one in the editor plays it there and keeps it; every one plays from its start to its end, and from the middle for somebody who comes late, on a computer, a phone and a television; a quiz that runs itself has both and goes on afterwards
# python3 maker/tests/shows.py [choose|play|self]. SHOTS: a folder for pictures
import sys,os,time,json;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS');part=sys.argv[1] if len(sys.argv)>1 else ''
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
off={'on':False}
def choose(b):
    code,key=newquiz(title='Shows',intro={'on':True,'top':'Our','word':'QUIZ','year':'','names':[],'quiet':[],'end':'Good luck!'},interval={'on':True,'after':0,'title':'Tea','mins':5,'pic':'tea','lines':['Back?']},prank={'on':True,'name':'Alex','want':'I want a biscuit.'})
    x=page(b,f'edit.html#{code}-{key}',1280,860);x.set_default_timeout(15000);x.wait_for_selector('.k-intro .on');saved=lambda:call('GET',f'/api/quiz?code={code}',None,key)[1]['quiz']
    look=lambda:next(f for f in x.frames if 'preview=' in f.url)
    x.locator('.k-intro .on').first.click();n=x.locator('[data-f="intro.show"]').count();ok(n==4,'four openings to choose from',n);ok(x.locator('[data-f="intro.show"][value=curtain]').is_checked(),'the curtain show is chosen in a quiz from before')
    for k in ('launch','film','news'):
        x.locator(f'[data-f="intro.show"][value={k}]').check();x.wait_for_timeout(1700);ok(look().locator(f'#show.s-{k}').count()==1,f'{k} plays in the preview as soon as it is chosen')
        if SHOTS and k=='news':x.screenshot(path=f'{SHOTS}/shows-editor.png')
    ok('The news' in x.inner_text('.k-intro .on'),'its line says which',x.inner_text('.k-intro .on'))
    x.locator('.k-prank .on').first.click();ok(x.locator('[data-f="prank.show"]').count()==4,'four pretend restarts')
    for k in ('update','cat','rewind'):x.locator(f'[data-f="prank.show"][value={k}]').check();x.wait_for_timeout(1500);ok(look().locator(f'#show.s-{k}').count()==1,f'{k} plays too')
    x.locator('[data-f="prank.show"][value=cat]').check();x.wait_for_timeout(1500);z=saved();ok(z['intro']['show']=='news' and z['prank']['show']=='cat','both are kept',z['intro'],z['prank'])
def play(b):
    R_=[{'n':n,'c':['#cf3219','#fff'],'a':i} for i,n in enumerate(['A long name for a round about nothing in particular at all','Food','Film','Rivers','Sport','Music','Books','Science','Maps'])]
    cfg={'theme':'christmas','title':'The quiz','names':['The upstairs flat','Bristol'],'top':'New Year','word':'QUIZ','year':'2027','end':'Good luck!','questions':70}
    for w,h,tv in ((1280,720,False),(390,750,False),(960,540,True)):
        x=page(b,'?preview=ZZZZZ',w,h,tv=tv);errs=[];x.on('pageerror',lambda e:errs.append(str(e)[:200]))
        for kind,names in (('open',('launch','film','news')),('again',('update','cat','rewind'))):
            for k in names:
                end=x.evaluate("([a,k])=>(a==='open'?QZ.opening.SHOWS:QZ.opening.AGAIN)[k].end",[kind,k]);over=[]
                for s in (0,.13,.3,.45,.6,.75,.9,1.2):
                    x.evaluate("([a,k,cfg,rounds,s])=>{quizIntro.stop();a==='open'?quizIntro.open({...cfg,show:k,rounds},s):quizIntro.again({show:k,theme:'christmas',name:'Alexandra-Louise',want:'I want a very large biscuit, and a sit down.',rounds},s)}",[kind,k,cfg,R_,s*end]);x.wait_for_timeout(350)
                    look=lambda:x.evaluate("()=>[...document.querySelectorAll('#show h1 span,#show h2,#show .s-strap p,#show .s-check b,#show .s-era p,#show .s-win.main p,#show .s-cap,#show .s-end')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.wind,.fall')&&(r.left<-3||r.right>innerWidth+3||r.top<-3||r.bottom>innerHeight+3)}).map(e=>e.className+' '+e.innerText.slice(0,40))")
                    # A line that slides in is off the edge for a third of a second. What is still off it a little later is wrong
                    l=look()
                    if l:x.wait_for_timeout(400);l=[t for t in look() if t in l]
                    over+=l
                ok(not over and x.locator(f'#show.s-{k}').count()==1,f'{k} at {w}x{h}: starts anywhere, and its words are on the screen',over[:4])
        x.evaluate('quizIntro.stop()');ok(not errs,f'no errors at {w}x{h}',errs[:3]);x.context.close()
def itself(b):
    code,key=newquiz(title='By itself',cams=False,sides='people',after=1,how=False,intro={'on':True,'show':'film','top':'','word':'QUIZ','year':'','names':[],'quiet':[],'end':''},interval={'on':True,'after':1,'title':'Tea','mins':1,'pic':'tea','lines':['Back?']},prank={'on':True,'show':'cat','name':'Alex','want':'I want a biscuit.'},win=off,auto={'on':True,'read':2,'think':8,'tell':3},rounds=[{**R('rnd00001','One',1,[('Capital of Peru?','Lima')],show='each')},{**R('rnd00002','Two',2,[('Capital of Italy?','Rome')],show='each')}])
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');a=page(b,'#'+code,390,750,signed=False);join(a,'Ann');a.wait_for_timeout(2500)
    ok(a.evaluate("()=>!!quizIntro.files.film&&!!quizIntro.files.cat"),'the music is there before the quiz begins');r.click('#next');s=time.time();a.wait_for_selector('#show.s-film',timeout=20000);a.wait_for_function("()=>!document.querySelector('#show')",timeout=60000);ok(38<time.time()-s<50,'the film runs to its end, and the quiz goes on',time.time()-s)
    a.wait_for_function("()=>/Peru/.test(document.querySelector('#root').innerText)",timeout=40000);a.wait_for_selector('#interval',timeout=90000);s=time.time();a.wait_for_selector('#show.s-cat',timeout=90000);ok(True,'the cat comes by itself when the interval is over');late=page(b,'#'+code,1280,720,signed=False);join(late,'Bob');late.wait_for_selector('#show.s-cat',timeout=9000);ok(True,'somebody who comes late sees it too');a.wait_for_function("()=>!document.querySelector('#show')",timeout=60000);a.wait_for_function("()=>/Two|Italy/.test(document.querySelector('#root').innerText)",timeout=30000);ok(True,'and the quiz goes on after it')
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for n,f in engine.share((('choose',choose),('play',play),('self',itself))):
        if part in('',n):f(b)
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
