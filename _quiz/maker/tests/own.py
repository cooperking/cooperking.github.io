# A quizmaster's own answers: alone with the quiz, and with other quizmasters, run by hand and running itself
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join
import engine
def go(pw,label,way,other,want):
    code,key=newquiz(title='Own answers',cams=False,after=1,intro={'on':False},interval={'on':False},win={'on':False},auto={'on':way!='me','read':3,'think':12,'tell':3},
      rounds=[R('rnd00001','Food and drink',1,[('Where is halloumi from?','Cyprus'),('Main ingredient of hummus?','Chickpeas')],show='each')])
    if other:s,o=call('POST',f'/api/masters?code={code}',{'op':'add','n':'Holly','email':''},key);print('   Holly',s) if s!=200 else None
    b=engine.launch(pw,args=CAMS);a=b.new_context(viewport={'width':1280,'height':800});a.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));a.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort())
    run=a.new_page();run.goto(B+f'run.html#{code}-{key}');run.wait_for_timeout(1500);run.click(f'[data-way={way}]:visible') if run.locator(f'[data-way={way}]:visible').count() else None
    x=a.new_page();x.set_viewport_size({'width':390,'height':844});x.goto(B+'#'+code);x.wait_for_timeout(1200);join(x,'John');run.bring_to_front();run.click('#next');st=''
    for i in range(60):
        run.wait_for_timeout(500)
        if way=='me' and not x.locator(':is(#root,#sheet) input[data-r]:visible').count() and i%3==2 and run.locator('#next').is_enabled():run.click('#next')
        f=x.locator(':is(#root,#sheet) input[data-r]:visible')
        if f.count():
            f.first.fill('Cyprus');f.first.press('Enter')
            for _ in range(110):
                st=x.evaluate("[...document.querySelectorAll('input[data-r]')].find(e=>e.offsetParent)?.parentNode.querySelector('i')?.textContent||''") or st
                if st not in('','Sending'):break
                x.wait_for_timeout(100)
            break
    print('ok ' if st==want else 'NO ',label,'->',repr(st),flush=True);b.close();return st==want
r=[True]
if len(sys.argv)<2:
  with sync_playwright() as pw:
    r=[go(pw,'one quizmaster, runs itself','self',0,'In'),go(pw,'one quizmaster, runs itself and plays','play',0,'In'),go(pw,'one quizmaster, run by hand','me',0,'In'),go(pw,'two quizmasters, runs itself and plays','play',1,'In'),go(pw,'two quizmasters, run by hand','me',1,'You wrote this one')]
# ---- Running itself while its maker plays, all on one device: Start opens the players' page, and the controls go on out of sight inside it
bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
SHOTS=os.environ.get('SHOTS')
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/own-{n}.png')
QS=[R('rnd00001','Food and drink',1,[('Where is halloumi from?','Cyprus'),('Main ingredient of hummus?','Chickpeas'),('What is tofu made from?','Soya')],show='each',rules={'now':True}),R('rnd00002','Hers',2,[('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')],show='each',rules={'now':True})]
def person(b,code,key,phone,h=844):
    "Somebody with the quizmaster's key in their browser, on a phone or a laptop"
    a=b.new_context(**(dict(viewport={'width':390,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2) if phone else dict(viewport={'width':1280,'height':720})));a.set_default_timeout(20000)
    a.add_init_script("try{if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}}catch{}"%(code,key));a.route(re.compile('fonts.g(oogleapis|static)'),font);x=a.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
UP="()=>document.querySelector('#root h2')?.innerText||''";BAR="()=>document.querySelector('#auto')?.innerText||''"
def until(x,f,t,ms=25000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:ok(False,t,x.evaluate(UP),'|',x.evaluate(BAR));shot(x,'failed');return False
def play_here(b,label,phone=True,others=0,holly=False):
    print('--',label,flush=True)
    code,key=newquiz(title='On one screen',me='John',cams=False,after=2,how=False,intro={'on':False},interval={'on':False},win={'on':False},auto={'on':False,'read':2,'think':14,'tell':4},rounds=json.loads(json.dumps(QS)));hk=None
    if holly:_,o=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key);h=o['masters'][-1];hk=h['key'];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00002','to':h['id'],'id':h['id']},key)
    x=person(b,code,key,phone);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.locator('[data-way=play]').first.click();x.wait_for_timeout(500);t=x.inner_text('#desk');ok('You play on this' in t and 'goes on by itself' in t,'it says that the quiz goes on by itself, whatever happens to this page',t[:300]);shot(x,label+'-choose')
    G=[]
    for n in ['Ann','Bob'][:others]:g=page(b,'#'+code,390,844,signed=False);join(g,n);G.append(g)
    H=None
    if holly:H=person(b,code,hk,True);H.goto(B+'#'+code);H.wait_for_selector('#tname',state='visible');H.fill('#tname','Holly');H.click('#in',force=True);H.wait_for_timeout(600)
    x.click('#next');x.wait_for_url('**/quizzes/#'+code);x.wait_for_selector('#tname',state='visible');ok('starts as soon as you’re in' in x.inner_text('#join'),'Start goes to the players’ page and asks who is playing');shot(x,label+'-join');x.fill('#tname','John');x.click('#in',force=True)
    if not until(x,"()=>/halloumi/.test(document.querySelector('#root').innerText)",'the first question'):return
    ok(True,'and the quiz begins');until(x,"()=>/Pause/.test(document.querySelector('#auto').innerText)",'Pause and Skip');ok(x.locator('#ctl').is_hidden() and x.locator('#ctl iframe').count()==1,'with the controls out of sight');shot(x,label+'-question')
    f=x.locator(':is(#root,#sheet) input[data-r]:visible').first;f.fill('Cyprus');f.press('Enter');until(x,"()=>[...document.querySelectorAll('.af i')].some(e=>e.textContent==='In')",'the answer is in');ok(all(e.bounding_box()['height']>=44 for e in x.locator('#auto button').all()),'the buttons are large enough to press')
    # Paused, then on
    x.click('#auto [data-do=pause]');until(x,"()=>/Carry on/.test(document.querySelector('#auto').innerText)",'paused');q=x.evaluate(UP);x.wait_for_timeout(5000);ok(x.evaluate(UP)==q and not x.locator('.ans.on:visible').count(),'Pause holds it');x.click('#auto [data-do=pause]')
    if G:
        for g in G:f=g.locator(':is(#root,#sheet) input[data-r]:visible').first;f.fill('Greece');f.press('Enter')
    if H:f=H.locator(':is(#root,#sheet) input[data-r]:visible').first;f.fill('Cyprus');f.press('Enter')
    until(x,"()=>/Right/.test(document.querySelector('.mine')?.innerText||'')",'the answer comes by itself, with how he did');shot(x,label+'-answer')
    x.click('#auto [data-do=skip]');until(x,"()=>/hummus/.test(document.querySelector('#root').innerText)",'Skip goes on')
    # A reload: the quiz goes on before anything is pressed
    x.reload();x.wait_for_selector('#in',state='visible');until(x,"()=>document.querySelector('#ctl iframe')",'the controls are back after a reload');x.click('#in',force=True);until(x,"()=>/Go to…/.test(document.querySelector('#auto').innerText)",'and Back, Pause, Next and Go to…');ok('hummus' in x.evaluate(UP) or 'tofu' in x.evaluate(UP),'at the same place',x.evaluate(UP))
    # Asleep for a while, as when the screen goes off
    until(x,"()=>/tofu/.test(document.querySelector('#root').innerText)&&document.querySelector(':is(#root,#sheet) input[data-r]')?.offsetParent",'the third question');x.wait_for_timeout(3000)
    def hide(on):
        for f in x.frames:f.evaluate("on=>{for(const [k,v] of [['hidden',on],['visibilityState',on?'hidden':'visible']])Object.defineProperty(document,k,{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))}",on)
    # Nothing on the page or in its frames runs meanwhile. With others there the quiz doesn't wait for it: the question's time runs out, and the page has caught up when it wakes. Alone, it stands still
    hide(True);x.evaluate('()=>{const t=Date.now();while(Date.now()-t<22000);}');hide(False)
    if G or H:until(x,"()=>!/tofu/.test(document.querySelector('#root').innerText)||/Soya/.test(document.querySelector('#root').innerText)",'after 22 seconds asleep the quiz has gone on for the others, and the page with it',6000)
    else:x.wait_for_timeout(1200);t=x.inner_text('#root');ok('tofu' in t and 'Soya' not in t,'after 22 seconds asleep, with nobody else there, the quiz stands where the page left it',t[:120]);until(x,"()=>!/tofu/.test(document.querySelector('#root').innerText)||/Soya/.test(document.querySelector('#root').innerText)",'and goes on by itself, the page with it',60000)
    if G:
        # The page is closed: the quiz goes on for the others, who are told nothing, and is where it has got to when the page is opened again
        q=G[0].evaluate(UP);x.goto('about:blank');until(G[0],"q=>(document.querySelector('#root h2')?.innerText||'')!==q",'with the page closed the quiz goes on for the others',40000,q);ok(G[0].locator('#auto').is_hidden(),'and nobody is told that it has stopped');shot(G[0],label+'-away');x.goto(B+'#'+code);x.wait_for_selector('#in',state='visible');x.click('#in',force=True);until(x,"()=>/Pause/.test(document.querySelector('#auto').innerText)",'and Pause is there when the page is back')
    if H:until(H,"()=>/Pause/.test(document.querySelector('#auto').innerText)",'in Holly’s round Pause is on her page',60000);ok('Pause' in x.inner_text('#auto') and H.locator('#ctl').is_hidden(),'and still on John’s, with no controls in sight',x.inner_text('#auto'));shot(H,label+'-holly')
    for _ in range(110):
        if 'That’s the quiz' in x.evaluate(BAR):break
        for y in [x,*G,*([H] if H else [])]:
            f=y.locator(':is(#root,#sheet) input[data-r]:visible')
            # A question may close between looking and typing. The next time round looks again
            try:
                if f.count() and not f.first.input_value(timeout=3000):f.first.fill('Lima' if 'Peru' in y.evaluate(UP) else 'Cardiff',timeout=3000);f.first.press('Enter',timeout=3000)
            except Exception:print('   it closed first:',y.evaluate(UP)[:80].replace('\n',' '),flush=True)
        x.wait_for_timeout(900)
    until(x,"()=>/That’s the quiz/.test(document.querySelector('#auto').innerText)",'it gets to the end by itself',30000);t=x.inner_text('#root');ok('John' in t,'with him on the leaderboard',t);shot(x,label+'-end');x.click('#auto [data-do=results]');x.frame_locator('#ctl iframe').frame_locator('#resbox iframe').locator('.e-won').wait_for(timeout=25000);ok(True,'and the results are one press away');shot(x,label+'-results')
    for y in [x,*G,*([H] if H else [])]:y.context.close()
HERE=[('phone-alone',True,0,False),('phone-with-others',True,2,False),('laptop-alone',False,0,False),('phone-with-holly',True,1,True)]
with sync_playwright() as pw:
    b=engine.launch(pw,args=['--disable-gpu','--renderer-process-limit=2'])
    for a in engine.share(HERE):
        if len(sys.argv)<2 or sys.argv[1] in a[0]:
            try:play_here(b,*a)
            except Exception as e:ok(False,a[0],str(e)[:700])
    b.close()
print('All right' if all(r) and not bad else 'FAILED');sys.exit(not all(r) or bool(bad))
