# What comes after a quiz: the end of the controls, the results page, the players' last screen, the home page, and the link opened the next day. In a real browser against a local copy, with the mail kept in the file MAILS
import os,sys,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def signin(x):
    who=f'after{time.time_ns()}@example.com';x.fill('#em',who);x.click('#ef .solid');x.wait_for_selector('#kc',state='visible')
    mail=next(m for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==who);x.fill('#kc',re.search(r'\b\d{6}\b',mail['text']).group(0));x.click('#kf .solid');return who
def until(x,f,t,ms=20000):
    try:x.wait_for_function(f,timeout=ms);return True
    except Exception:ok(False,t);return False
RR=[R('rnd00001','Cryptic clues',0,[('A hot drink that sounds like a letter','Tea'),('Going round in Italy','Rome')],open='end'),
    R('rnd00002','Food and drink',2,[('Where is Paphos harbour?','Cyprus'),('Pasta sheets, mince and cheese?','Lasagne')],show='each',rules={'now':True}),
    R('rnd00003','Holly knows best',5,[('Largest planet?','Jupiter')],show='each',rules={'now':True})]
SAID={'Gran’s Gang':['Tea','Rome','Cyprus','Fish pie with ambition','Jupiter'],'The Robsons':['Tea','Paris','Greece','Lasagne','The one with the hat']}
ANSWERS=('Rome','Cyprus','Lasagne','Jupiter','Paphos','Fish pie','the hat')
NEXT="()=>document.querySelector('#next').textContent.trim()";NOW="()=>document.querySelector('#now').textContent"
OUT="()=>[...document.querySelectorAll('#after button,#after a')].filter(e=>e.offsetParent).map(e=>e.textContent.trim())"
with sync_playwright() as pw:
    b=engine.launch(pw,args=['--renderer-process-limit=1','--disable-gpu'])
    # Signed in, with nothing there
    x=page(b,'#signin',signed=False);who=signin(x);x.wait_for_selector('#none',state='visible');t=x.inner_text('#front');ok('You’re signed in' in t and f'no quizzes for {who}' in t and 'Open the link you were given' in t,'signing in with no quizzes says so, and what to do');x.click('#other');x.wait_for_selector('#em',state='visible');ok(x.url.endswith('#signin'),'another address can be tried');x.context.close()
    code,key=newquiz(title='New Year 2027',me='Ben',rounds=RR,after=1,cams=False,intro={'on':False},interval={'on':False},win={'on':True},wait=True,between=True,how={'on':False},when=int(time.time()*1000)+6*864e5)
    _,r=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key);h=r['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00003','to':h['id'],'id':h['id']},key)
    run=page(b,'#signin',signed=False);signin(run);run.wait_for_selector('#front',state='visible');run.goto(B+f'quizmasters.html#{code}-{key}');run.wait_for_selector('#ylist article .acts')
    # A rehearsal counts as a practice
    run.goto(B+f'run.html?rehearse=1#{code}-{key}');until(run,"()=>document.querySelector('#next')?.offsetParent",'the rehearsal')
    for _ in range(3):run.click('#next');run.wait_for_timeout(500)
    run.goto(B+f'run.html#{code}-{key}');until(run,"()=>/on/.test(document.querySelector('#st')?.className)",'the controls');ok('haven’t had a practice' not in run.inner_text('#priv'),'after a rehearsal nobody is told to practise')
    ok(run.locator('#home').is_visible(),'a way home while waiting for people')
    g=page(b,'#'+code,390,844,signed=False);g.wait_for_selector('#iname');g.fill('#iname','Gran');g.press('#iname','Enter');g.wait_for_timeout(500);g.click('[data-i=in]:visible')
    q=page(b,'#'+code,390,844,signed=False);q.wait_for_selector('#invite [data-i=in]:visible');q.click('[data-i=in]:visible');P={'Gran’s Gang':g,'The Robsons':q}
    run.click('#home');myquiz(run);run.wait_for_selector('article .who');ok('coming:' in run.inner_text('article .who') and 'Gran' in run.inner_text('article .who'),'who said they’ll be there is on the quiz’s card');run.go_back();until(run,"()=>/on/.test(document.querySelector('#st')?.className)",'the controls again')
    for n,x in P.items():
        x.wait_for_selector('#in',state='visible')
        if not x.locator('#tname').is_visible():x.click('#jmc' if x.locator('#jmc').is_visible() else '#jc')
        x.fill('#tname',n);x.press('#tname','Enter');x.wait_for_timeout(900)
    hol=page(b,f'run.html#{code}-{h["key"]}',820,1180);seen=[];half=False
    for _ in range(60):
        a=next((x for x in (run,hol) if not x.evaluate("()=>document.querySelector('#next').disabled||document.body.classList.contains('waiting')")),None)
        if not a:run.wait_for_timeout(700);continue
        now,nxt=a.evaluate(NOW),a.evaluate(NEXT);seen.append(now)
        if now=='Final leaderboard':break
        for n,x in P.items():
            # Each question is answered once it is on the player's screen
            if nxt=='Reveal answer':
                try:x.wait_for_function("t=>document.querySelector('.af input')?.offsetParent&&document.querySelector('#root').textContent.includes(t)",arg=a.evaluate("()=>document.querySelector('#priv .ask')?.textContent.trim()||''"),timeout=15000)
                except Exception:pass
            for i in range(x.locator('.af input:visible').count()):
                f=x.locator('.af input:visible').nth(i);w=SAID[n][{'rnd00001':0,'rnd00002':2,'rnd00003':4}[f.get_attribute('data-r')]+int(f.get_attribute('data-q'))]
                if not f.input_value():f.fill(w)
        a.wait_for_timeout(500)
        while a.locator('.chk [data-mk]:visible').count():a.locator('.chk [data-mk]:visible').nth(2).click();a.wait_for_timeout(150)
        if a.locator('#marks:visible').count():a.click('#k-back')
        if a.locator('#dlg[open] #yes').count():a.click('#dlg #yes');a.wait_for_timeout(400);continue
        if not half and 'Food' in now:
            half=True;run.click('#home');run.wait_for_selector('#dlg[open]');ok('waits for you' in run.inner_text('#dlg'),'leaving in the middle says that the quiz waits');run.click('#dlg #yes');run.wait_for_selector('article .go');ok('Carry on' in run.inner_text('article .go') and 'got as far as Food and drink' in run.inner_text('article'),'a quiz left half way can be carried on',run.inner_text('article'));run.click('article .go');until(run,"()=>/on/.test(document.querySelector('#st')?.className)",'back in');ok('Food' in run.evaluate(NOW),'at the same place');continue
        a.click('#next');a.wait_for_timeout(600)
    ok('Scores' not in seen[:seen.index(next(s for s in seen if 'Food' in s))],'no leaderboard before anything has been scored',seen)
    # The end of the controls
    ok(run.evaluate(NEXT)=='See the results','the big button leads to the results');t=run.inner_text('#priv');ok('Winner: Gran’s Gang' in t and 'Make it, for the same people' in t and 'Hand it to someone else' in t and 'Start quiz again' not in t,'the end offers the next quiz, and nothing that deletes this one')
    run.keyboard.press('ArrowRight');run.wait_for_timeout(300);ok(run.locator('#resbox').is_hidden(),'one press of a key too many does nothing')
    run.click('#next');f=run.frame_locator('#resbox iframe');f.locator('.e-won').wait_for();ok('Gran’s Gang won' in f.locator('.e-won').inner_text(),'one press puts it up and shows it');f.locator('[data-e=open]').click();t=f.locator('#ev').inner_text();ok(all(w in t for w in ('Run by Holly','Jupiter','Lasagne','Everyone got it','Quizmasters: Ben and Holly','Awards')),'every round is on it with who ran it, and every answer');ok('ambition' not in t and 'the hat' not in t,'nothing a team said is on it before it has been asked');run.click('#r-close')
    # The teams are asked
    for x in P.values():until(x,"()=>document.querySelector('.u-ask')",'asked');ok(x.evaluate(OUT).__len__()==2,'while it is asked there is nothing else to press',x.evaluate(OUT))
    g.click('[data-u=yes]');q.click('[data-u=no]');page_=call('GET','/api/quiz?code='+code,None,key)[1]['page'];link=f"evenings.html#{page_['group']}/{page_['id']}";kept=lambda:json.dumps(call('GET',f"/api/group?id={page_['group']}&ev={page_['id']}")[1],ensure_ascii=False)
    for _ in range(40):
        if 'ambition' in kept():break
        run.wait_for_timeout(250)
    if os.environ.get('SHOTS'):run.screenshot(path=os.environ['SHOTS']+'/after-run.png');g.screenshot(path=os.environ['SHOTS']+'/after-g.png');print(run.inner_text('#priv'))
    t=kept();ok('ambition' in t and 'the hat' not in t,'a yes puts the best of it on by itself, and a no nothing');run.locator('[data-uk]').first.uncheck()
    for _ in range(40):
        if 'ambition' not in kept():break
        run.wait_for_timeout(250)
    ok('ambition' not in kept(),'what the quizmaster unticks comes off');g.wait_for_timeout(300)
    for x in P.values():l=x.evaluate(OUT);ok(l[0]=='See the results' and len(l)<=3,'a player has the results first, and three things at most',l)
    g.click('#tools');ok(g.locator('#mnext').is_visible() and g.locator('#moff').is_visible() and not q.locator('#moff').is_visible(),'offering to make the next one, and taking answers off, are under More');g.click('#mnext');until(run,"()=>/Hand it over to Gran/.test(document.querySelector('#priv').innerText)",'the offer reaches the controls')
    # The home page, and the next day
    run.click('.u-side a.btn');myquiz(run);run.wait_for_selector('article.played .acts');t=run.inner_text('article.played');run.click('article.played [data-xs]');t+=run.inner_text('article.played .xs');ok(all(w in t for w in ('Gran’s Gang won','Today','Make the next one for the same people','See the results','Send everyone the results','Play it again','For people who missed it')) and 'Played today' in t,'a quiz that has been played says so, whatever its date',t);run.click('article.played .acts a.also_');run.wait_for_selector('.e-won');ok(run.url.endswith(link),'and opens its results')
    y=page(b,'#'+code,390,844,signed=False);y.wait_for_selector('#ended');ok('Gran’s Gang won' in y.inner_text('#ended') and y.locator('#ended .solid').get_attribute('href')==link,'the players’ link leads to the results afterwards');y.click('[data-i=in]:visible');y.wait_for_selector('#tname',state='visible');ok(True,'and still lets people in')
    # For people who missed it
    run.goto(B);myquiz(run);run.wait_for_selector('article.played [data-xs]');run.click('article.played [data-xs]');run.click('[data-missed]');run.click('#mgo');run.wait_for_url('**/edit.html*');until(run,"()=>/Open now/.test(document.body.innerText)",'open to people who missed it');t=kept();ok(not any(w in t for w in ANSWERS),'its answers are off the results page while it can still be played',[w for w in ANSWERS if w in t])
    y.goto(B+link);y.reload();y.wait_for_selector('.e-any');ok('How it went' in y.inner_text('#ev') and y.locator('.e-any a').get_attribute('href').endswith('any.html#'+code),'the page keeps the story, and says how to play it')
    # Again, with other people
    run.goto(B);myquiz(run);run.wait_for_selector('article.played [data-xs]');run.click('article.played [data-again]');until(run,"()=>/scores are kept. Holly’s round is yours to run this time/.test(document.querySelector('#cpw')?.textContent)",'ready to play again, with Holly’s round for Ben to run');run.click('#cpg');run.wait_for_url('**/run.html*');ok(True,'and as he runs it by hand, his controls open');n=re.search('#([A-Z]{5})-([a-z0-9-]{14})',run.url).groups();o=call('GET','/api/quiz?code='+n[0],None,n[1])[1];ok([len(r['q']) for r in o['quiz']['rounds']]==[2,2,1] and not o['quiz'].get('any') and not o['quiz'].get('group'),'playing it again has every round, for new people');b.close()
print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
