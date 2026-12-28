# Coming back to questions, in real browsers against a local copy: python3 maker/tests/back.py [part of a test's name]
# QUIZ_KIT: the folder with kit.py (the one above maker/ if not given). SHOTS: where to put pictures of the screens, if anywhere
import os,sys,json,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *;from mates import join
import engine
bad=[];LOOKED=[];PAGES=[];SHOTS=os.environ.get('SHOTS')
def ok(v,t,most=25):
    "v: something to be true, looked at again for a while where the machine is slow"
    end=time.time()+most;LOOKED.append(1)
    while callable(v) and not v():
        if time.time()>end:v=False;break
        time.sleep(0);PAGES[0].wait_for_timeout(150)
    if not v:bad.append(t() if callable(t) else t);print('   FAILED:',bad[-1])
def shot(n,**l):
    if SHOTS:
        for k,x in l.items():x.screenshot(path=f'{SHOTS}/{n}-{k}.jpg',type='jpeg',quality=70)
ORD={'t':'Put these in order, first to last','n':'','p':1,'y':'order','x':{'l':[{'t':'Alpha'},{'t':'Beta'},{'t':'Gamma'}],'top':'First','end':'Last','part':''}}
def cryptic(**k):return R('rnd00001','Cryptic capitals',0,[('Another way more','ZROME'),('Multiplying by two','ZDUBLIN'),('Cook a bird, we hear','ZCAIRO'),('Which is a capital?','ZLIMA',['Quito Road','ZLIMA','Nice','Milan'])],**{'open':'end','late':True,**k})
def plain_(n=2,id='rnd00002',name='Food',**k):return R(id,name,1,[(f'{name} question {i+1}',f'Z{name.upper()}{i+1}') for i in range(n)],**k)
BASE=dict(cams=False,intro={'on':False},interval={'on':False},win={'on':False},after=1)
_page=page
def page(b,*a,**k):
    c=b.new_context;b.new_context=lambda **o:slow(c(**o))
    try:x=_page(b,*a,**k)
    finally:b.new_context=c
    PAGES.insert(0,x);return x
def slow(c):c.set_default_timeout(60000);c.set_default_navigation_timeout(90000);return c
def player(b,code,w=390,h=844,tv=False):
    "A player's page with everything the service sent it kept in .got"
    x=page(b,'check.html',w,h,tv=tv);x.got=[];x.on('websocket',lambda s:s.on('framereceived',lambda m:x.got.append(m if isinstance(m,str) else str(m))));x.goto(B+'#'+code);x.wait_for_timeout(700);return x
now=lambda run:run.inner_text('#now');big=lambda run:run.inner_text('#next').strip()
state=lambda run:run.evaluate("[...['now','next','part','priv','pips'].map(i=>document.getElementById(i).textContent),document.querySelector('#pips [aria-current]')?.textContent,document.getElementById('dlg').open].join('|')")
def nxt(run,ms=500):
    was=state(run);run.click('#next');end=time.time()+20
    while state(run)==was and time.time()<end:run.wait_for_timeout(100)
    run.wait_for_timeout(ms)
def until(run,t,most=30):
    for _ in range(most):
        if t in now(run) or t in big(run):return
        nxt(run)
    ok(False,f'never reached {t}: {now(run)} / {big(run)}')
btn=lambda x:x.inner_text('#mya') if x.locator('#mya').is_visible() else ''
def fill(x,t):f=x.locator('.af input:visible').first;f.fill(t);f.press('Enter');x.wait_for_timeout(350)
def leaks(x,given,t):
    "No answer from a round has reached this page"
    s=' '.join(x.got);ok(not any(a in s for a in given),f'{t}: an answer reached a player: {[a for a in given if a in s]}')

def the_first_quiz(b):
    "A cryptic round at the start, answered half then and half at the end, by two devices of one team, one of them reloaded"
    code,key=newquiz(**BASE,rounds=[cryptic(show='each'),plain_(),plain_(1,'rnd00004','Cheese')]);run=page(b,f'run.html#{code}-{key}',1280,800);P=player(b,code);Q=player(b,code,1280,720);J=player(b,code,844,390)
    join(P,'Smiths');join(Q,'Smiths');join(J,'Jones')
    until(run,'Question 1');nxt(run);fill(P,'ZROME'.lower());ok(lambda:P.locator('#later').is_visible(),'a question that stays open can be marked')
    P.click('#later');P.wait_for_timeout(400);nxt(run);ok(lambda:btn(P)=='1 to revisit',lambda:f'the marked one waits: {btn(P)}');ok(lambda:btn(Q)=='1 to revisit',lambda:f'the team shares its marks: {btn(Q)}');ok(lambda:btn(J)=='1 to finish',lambda:f'the blank one waits: {btn(J)}')
    until(run,'2. Food');nxt(run);run.wait_for_timeout(300)
    ok(lambda:btn(P)=='3 to finish',lambda:f'one marked and three blank: {btn(P)}');ok(lambda:'Cryptic' in run.inner_text('#still'),'the controls say what is still open')
    P.reload();P.wait_for_timeout(900);join(P,'Smiths');ok(lambda:btn(P)=='3 to finish',lambda:f'after a reload: {btn(P)}')
    P.click('#mya');P.wait_for_timeout(400);t=lambda:P.inner_text('#ms');ok(lambda:'Multiplying by two' in t() and 'Which is a capital?' in t() and P.locator('.bk-a input').input_value()=='zrome','every question and answer is there after a reload')
    shot('list',phone=P);ok(lambda:'Food question' not in t(),'the questions being read out are not shown early')
    P.locator('.bk-row',has_text='Multiplying').click();P.locator('.bk-a input').fill('dublin?');P.wait_for_timeout(500)
    Q.click('#mya');Q.wait_for_timeout(300);ok(lambda:'dublin?' in Q.inner_text('#ms'),'the other device sees it');Q.locator('.bk-row',has_text='Multiplying').click();Q.locator('.bk-a input').fill('zdublin');P.wait_for_timeout(700)
    ok(lambda:P.locator('.bk-a input').input_value()=='zdublin' or P.evaluate("document.activeElement.tagName")=='INPUT','a change on one device reaches the other')
    P.press('.bk-a input','Enter');P.wait_for_timeout(300);ok(lambda:'Cook a bird' in P.inner_text('.card_'),'Enter goes to the next one to finish');P.locator('.bk-a input').fill('typing');nxt(run);P.wait_for_timeout(300)
    ok(lambda:'has moved on' in P.inner_text('.bk-now') and P.locator('.bk-a input').input_value()=='typing','the quiz moving on is announced and the typing stays');shot('moved',phone=P,laptop=Q)
    P.locator('.bk-row',has_text='Which is a capital').click();P.locator('.bk-a [data-v=ZLIMA]').click();P.wait_for_timeout(400);ok(lambda:'In' in P.inner_text('.bk-a') or P.locator('.bk-a .in').count()>0,'a choice is taken in the list')
    P.click('.bk-x');P.wait_for_timeout(200);ok(lambda:P.locator('#ms').is_hidden() ,'Back to the quiz goes back')
    until(run,'Last chance');n=lambda:big(run);ok(lambda:n()=='Last chance',lambda:f'the last chance is offered: {n()}')
    leaks(J,['ZROME','ZDUBLIN','ZCAIRO'],'before the end');nxt(run);shot('last',phone=P,laptop=Q,run=run,side=J)
    ok(lambda:'Last chance' in J.inner_text('#root') and 'Cryptic' in J.inner_text('#root'),'every screen says what is still open');ok(lambda:'4 to finish' in J.inner_text('#sheet'),lambda:f'and how much each has left: {J.inner_text("#sheet")}')
    J.click('[data-finish]');J.wait_for_timeout(300);J.locator('.bk-a input').fill('zrome');J.wait_for_timeout(500);ok(lambda:'Jones' in run.inner_text('#priv') and '3 to finish' in run.inner_text('#priv'),'the controls count what is left')
    run.click('#clock [data-sec="30"]');run.wait_for_timeout(300);ok(lambda:':' in J.inner_text('.bk-now em'),'the countdown shows in the list')
    nxt(run);J.wait_for_timeout(400);ok(lambda:'closed' in J.inner_text('#ms'),'going on closes it');J.click('.bk-x')
    ok(lambda:'Cryptic' in now(run),lambda:f'then its answers: {now(run)}');until(run,'Final scores');
    if 'Final' not in now(run):nxt(run)
    for _ in range(3):
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click()
    rows=run.locator('#grid tbody tr').all_inner_texts();print('   ',[r.replace('\n',' ') for r in rows],run.locator('#tot0').inner_text(),run.locator('#tot1').inner_text())
    ok(lambda:run.locator('#tot0').inner_text()=='3' and run.locator('#tot1').inner_text()=='1','the points are right')

def opened_again(b):
    "A round with a countdown is kept open and closed; an ended one is opened again; a question is asked again and the quiz comes back to where it was"
    code,key=newquiz(**{**BASE,'after':2},rounds=[plain_(3,rules={'secs':30},show='each'),plain_(3,'rnd00003','Rivers',show='each')]);run=page(b,f'run.html#{code}-{key}',1280,800);P=player(b,code);join(P,'Smiths')
    until(run,'Question 1');nxt(run);fill(P,'zfood1');nxt(run);nxt(run);ok(lambda:btn(P)=='','with a countdown nothing can be gone back to');ok(lambda:run.locator('[data-keep-open]').is_visible(),'the controls offer to keep it open')
    run.click('#still [data-keep-open]');run.wait_for_timeout(600);ok(lambda:btn(P)=='1 to finish',lambda:f'kept open: {btn(P)}');until(run,'2. Rivers');nxt(run)
    ok(lambda:btn(P)=='2 to finish',lambda:f'still open in the next round: {btn(P)}');run.click('[data-openp]');run.wait_for_timeout(300);shot('open',run=run);run.click('#openp [data-close=rnd00002]');run.wait_for_timeout(500);ok(lambda:btn(P)=='',lambda:f'closed with one press: {btn(P)}')
    run.click('#openp [data-keep-open=rnd00002]');run.wait_for_timeout(500);ok(lambda:btn(P)=='2 to finish','and opened again');run.click('[data-shut-page]')
    nxt(run);nxt(run);was=run.evaluate("[document.querySelector('#now').textContent,document.querySelector('#next').textContent]");fill(P,'zrivers2')
    run.click('[data-openp]');run.locator('[data-so=rnd00002] summary').click();run.locator('[data-again="rnd00002/1"]').click();run.wait_for_timeout(700);shot('again',run=run,phone=P)
    ok(lambda:'Food question 2' in P.inner_text('#root') and 'again' in P.inner_text('#root'),'an earlier question is on every screen');fill(P,'zfood2');ok(lambda:big(run)=='Back to where we were',big(run));nxt(run)
    ok(lambda:run.evaluate("[document.querySelector('#now').textContent,document.querySelector('#next').textContent]")==was,'the quiz is where it was');ok(lambda:'Rivers question 2' in P.inner_text('#root') and P.locator('.af input:visible').first.input_value()=='zrivers2','and so is the player')
    leaks(P,['ZFOOD','ZRIVERS'],'before the answers');until(run,'Last chance');nxt(run);ok(lambda:'Food' in P.inner_text('#root'),'a round kept open has its last chance');nxt(run);ok(lambda:'Answers: Food' in now(run) and btn(P)=='2 to finish',lambda:f'only what is open waits: {btn(P)}')
    until(run,'cores');run.wait_for_timeout(300)

def two_quizmasters(b):
    "Each quizmaster has a round that stays open. The main one can't see the other's questions, but counts what is left and closes both"
    H=plain_(2,'rnd00003','Hollys',open='end',late=True,show='each');H['q'][0]['o']=['ZHOLLYS1','No']
    code,key=newquiz(**BASE,rounds=[H,cryptic(show='each'),plain_()]);s,r=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key);h=r['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00003','to':h['id'],'id':h['id']},key)
    run=page(b,f'run.html#{code}-{key}',1280,800);hol=page(b,f'run.html#{code}-{h["key"]}',390,844);P=player(b,code);join(P,'Smiths')
    who=lambda:hol if run.evaluate("document.body.classList.contains('waiting')") else run
    def go(t,most=30):
        for _ in range(most):
            x=who();
            if t in now(x)+'|'+big(x):return x
            if x.locator('#dlg[open]').count():x.locator('#dlg .acts button').first.click();x.wait_for_timeout(300);continue
            nxt(x,1000)
        ok(False,'never reached '+t)
    go('3. Food');nxt(who());P.wait_for_timeout(400);ok(lambda:btn(P)=='6 to finish',lambda:f'both rounds wait: {btn(P)}');P.click('#mya');P.wait_for_timeout(300);t=lambda:P.inner_text('#ms');ok(lambda:'Hollys question 2' in t() and 'Cook a bird' in t(),'with the words of both')
    ok(lambda:P.locator('.bk-a [data-v=No]').count()==1,'and the choices');P.locator('.bk-a [data-v=No]').click();P.wait_for_timeout(500);run.click('[data-openp]');run.wait_for_timeout(700);t=lambda:run.inner_text('#openp');ok(lambda:'Hollys' in t() and '1 blank' in t(),lambda:f'the main quizmaster counts what is left: {t()[:200]}');ok(lambda:'Hollys question' not in run.content(),'without seeing the questions');shot('masters',run=run,holly=hol)
    run.click('[data-shut-page]');hol.locator('[data-openp]').click();hol.wait_for_timeout(300);hol.click('#openp [data-close=rnd00003]');P.wait_for_timeout(800);ok(lambda:'Hollys' not in P.inner_text('.bk-l'),'a quizmaster closes their own round while another has the controls')
    hol.click('#openp [data-keep-open=rnd00003]');P.wait_for_timeout(800);ok(lambda:'Hollys' in P.inner_text('.bk-l'),'and opens it again');hol.click('[data-shut-page]')
    leaks(P,['ZROME','ZDUBLIN','ZCAIRO','ZHOLLYS2'],'two quizmasters');x=go('Last chance');ok(lambda:x.locator('#next').inner_text()=='Last chance','one last chance');nxt(x);t=lambda:P.inner_text('.bk-now');ok(lambda:'Last chance' in t(),t);P.click('.bk-x');P.wait_for_timeout(200);shot('last2',phone=P,run=run);ok(lambda:'Hollys' in P.inner_text('#root') and 'Cryptic' in P.inner_text('#root'),'for both rounds')
    x=who();nxt(x,1200);ok(lambda:btn(P)=='',lambda:f'both closed: {btn(P)}');go('Final scores')

def mixed_teams(b):
    "People mixed into one team from two homes share what they have left"
    code,key=newquiz(**{**BASE,'sides':'mix'},rounds=[cryptic(show='each'),plain_()]);run=page(b,f'run.html#{code}-{key}',1280,800);P=player(b,code);Q=player(b,code)
    join(P,'Sam');join(Q,'Ines');T=player(b,code);join(T,'Huw');U=player(b,code);join(U,'Mo');run.wait_for_timeout(600)
    if big(run)!='Mix the teams':run.click('#more summary');run.click('#mixbtn')
    else:nxt(run)
    run.wait_for_timeout(900);run.click('#m-mix');run.wait_for_timeout(400);run.click('#m-use');run.wait_for_timeout(1200)
    for x in (P,Q,T,U):
        if x.locator('#side button').is_visible():x.locator('#side button').click()
    until(run,'Question 1');nxt(run);ids=[x.evaluate(f"JSON.parse(localStorage.getItem('quiz-team-{code}')).id") for x in (P,Q,T,U)];mate=next(x for x,i in zip((Q,T,U),ids[1:]) if i==ids[0]);until(run,'2. Food');nxt(run);ok(lambda:btn(P)==btn(mate)=='4 to finish',lambda:f'{btn(P)} {btn(mate)}')
    P.click('#mya');P.locator('.bk-a input').fill('zrome');mate.wait_for_timeout(700);ok(lambda:btn(mate)=='3 to finish',lambda:f'a team across homes shares it: {btn(mate)}')

def television(b):
    "A television worked by the arrow keys, Enter and Escape alone, with a question that is put in order"
    c=cryptic(show='each');c['q'].append(ORD);code,key=newquiz(**BASE,rounds=[c,plain_()]);run=page(b,f'run.html#{code}-{key}',1280,800);t=player(b,code,960,540,tv=True);w=player(b,code,960,540,tv=True)
    w.keyboard.press('ArrowLeft');w.keyboard.press('Enter');w.wait_for_timeout(400);t.keyboard.press('ArrowRight');t.keyboard.press('Enter');t.wait_for_timeout(300);t.focus('#tname');t.keyboard.type('Taid');t.keyboard.press('Enter');t.wait_for_timeout(700)
    until(run,'2. Food');nxt(run);t.wait_for_timeout(7000);ok(lambda:t.locator('#mya').is_visible() and btn(t)=='5 to finish',lambda:f'the button stays on a television: {btn(t)}')
    def to(sel,most=25):
        for k in ['ArrowDown','ArrowLeft','ArrowDown','ArrowUp','ArrowRight']*5:
            if t.evaluate("s=>!!document.activeElement.closest(s)",sel):return True
            t.keyboard.press(k);t.wait_for_timeout(120)
        return False
    ok(lambda:to('#mya'),'the remote reaches it');t.keyboard.press('Enter');t.wait_for_timeout(400);shot('tv',tv=t,watch=w);ok(lambda:t.locator('#pad.over').is_visible() and t.evaluate("!!document.activeElement.closest('#pad')"),'the first one is ready to type in');t.keyboard.type('zrome');t.keyboard.press('Enter');t.wait_for_timeout(400);ok(lambda:'Multiplying' in t.inner_text('.card_') and t.locator('#pad').is_visible(),'and the next');t.keyboard.press('Escape');t.wait_for_timeout(300)
    for _ in range(12):
        if t.evaluate("!!document.activeElement.closest('.bk-row')&&document.activeElement.textContent.includes('Put these')"):break
        t.keyboard.press('ArrowDown');t.wait_for_timeout(120)
    t.keyboard.press('Enter');t.wait_for_timeout(400);shot('tv-order',tv=t);ok(lambda:'Alpha' in t.inner_text('.card_'),'an ordering question opens');t.keyboard.press('Enter');t.wait_for_timeout(200);t.keyboard.press('ArrowDown');t.keyboard.press('Enter');t.wait_for_timeout(600)
    t.keyboard.press('Escape');t.wait_for_timeout(300);ok(lambda:t.locator('#ms').is_hidden(),'Escape goes back');print('   ',btn(t));w.keyboard.press('ArrowDown');w.wait_for_timeout(300);ok(lambda:w.inner_text('#cb')=='Look back','a television that only shows the quiz can look back');w.locator('#cb').focus();w.keyboard.press('Enter');w.wait_for_timeout(300);ok(lambda:'Cook a bird' in w.inner_text('#ms') and w.locator('#ms input').count()==0,'without boxes');leaks(w,['ZROME','ZCAIRO'],'television')

def runs_itself(b):
    "A quiz that runs itself keeps the round open, gives a last chance and goes on when everyone has finished"
    code,key=newquiz(**{**BASE,'auto':{'on':True,'read':1,'think':5,'tell':2}},rounds=[cryptic(show='each'),plain_(1,show='each')]);run=page(b,f'run.html#{code}-{key}',1280,800);P=player(b,code);join(P,'Smiths');run.locator('[data-way=self]:visible').first.click();nxt(run)
    for _ in range(330):
        P.wait_for_timeout(700)
        if 'Last chance' in P.inner_text('#root'):break
    ok(lambda:'Last chance' in P.inner_text('#root'),lambda:f'it comes to the last chance: {now(run)}, {run.inner_text("#self")}');shot('self',phone=P,run=run);P.click('[data-finish]')
    for a in ['zrome','zdublin','zcairo']:
        if P.locator('.bk-a input').count():P.locator('.bk-a input').fill(a);P.press('.bk-a input','Enter');P.wait_for_timeout(300)
    for _ in range(3):
        if P.locator('.bk-a [data-v=ZLIMA]').count():P.locator('.bk-a [data-v=ZLIMA]').click()
        elif P.locator('.bk-a input').count():P.locator('.bk-a input').fill('x');P.press('.bk-a input','Enter')
        P.wait_for_timeout(500)
    for _ in range(14):
        P.wait_for_timeout(700)
        if 'Last chance' not in now(run):break
    ok(lambda:'Last chance' not in now(run),lambda:f'it goes on by itself: {now(run)}');P.wait_for_timeout(500);ok(lambda:btn(P)=='','and answering has closed')

def on_paper(b):
    "A quiz on paper: the words of a round that stays open can be looked up until its answers"
    code,key=newquiz(**{**BASE,'answers':'paper'},rounds=[cryptic(show='each'),plain_()]);run=page(b,f'run.html#{code}-{key}',1280,800);P=player(b,code);P.click('#in',force=True);P.wait_for_timeout(300);until(run,'2. Food');nxt(run)
    ok(lambda:P.locator('#cb').is_visible(),'Look back is there');P.click('#cb');P.wait_for_timeout(300);t=lambda:P.inner_text('#ms');ok(lambda:'Cook a bird' in t() and 'Food question' not in t(),t);shot('paper',phone=P);P.click('.bk-x');until(run,'Last chance');nxt(run);ok(lambda:'Last chance' in P.inner_text('#root'),'the last chance shows');nxt(run);ok(lambda:P.locator('#cb').is_hidden(),'and it closes');leaks(P,['ZROME'],'on paper')

want=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as pw:
    for f in engine.share((the_first_quiz,opened_again,two_quizmasters,mixed_teams,television,runs_itself,on_paper)):
        if want not in f.__name__:continue
        print(f.__name__);b=engine.launch(pw)
        try:f(b)
        except Exception as e:ok(False,lambda:f'{f.__name__}: {str(e)[:600]}')
        b.close()
print(f'{len(bad)} FAILED' if bad else f'All right: {len(LOOKED)} things');sys.exit(bool(bad))
