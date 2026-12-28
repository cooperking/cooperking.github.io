# Questions with several things to do, played from start to answer on two small phones in a quiz that runs itself: every step of Higher or lower is asked, four wrong goes at a wall end it for whoever had them and for nobody else, a full list is finished at once,
# nobody can be hurried on while they are still at it, and the answer says which parts each player had right, with every part in sight. A missed question that is asked again comes in a round of its own. python3 maker/tests/steps.py [kinds, or again]. SHOTS: where to put pictures
from family import *
bad=[];SHOTS=os.environ.get('SHOTS');only=sys.argv[1:]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
z=lambda y,t,x,**k:{'t':t,'a':'','n':'','p':4,'y':y,'x':x,**k}
WALL={'g':[{'n':'Birds','l':['Robin','Swift','Kite','Heron']},{'n':'Fish','l':['Cod','Hake','Ling','Perch']},{'n':'Trees','l':['Ash','Elm','Beech','Alder']},{'n':'Hats','l':['Bowler','Fedora','Beret','Trilby']}],'tries':4}
Q=[z('higher','How many legs?',{'l':[{'t':'Spider','v':'8'},{'t':'Ant','v':'6'},{'t':'Lobster','v':'10'},{'t':'Cow','v':'4'}],'unit':'legs'}),z('sort','Cheese or dance?',{'g':[{'n':'Cheese','l':'Gouda\nManchego\nHalloumi'},{'n':'Dance','l':'Foxtrot\nRumba\nTango'}],'part':''}),
 z('wall','Four groups of four',WALL),z('list','Name three planets',{'l':[{'t':'Mars'},{'t':'Venus'},{'t':'Saturn'},{'t':'Earth'}],'max':3}),z('clues','What am I?',{'l':[{'t':'I am a bird'},{'t':'I cannot fly'},{'t':'I look smart'}],'a':'Penguin'}),
 z('free','Why is the sky up?',{'a':'','show':''})]
Q0=Q[0];Q=[q for q in Q if not only or q['y'] in only]
SEEN="""()=>{const kb=document.querySelector('#root .kpart');if(!kb)return'no answer';const k=kb.getBoundingClientRect(),l=[...kb.querySelectorAll('li')].filter(e=>{const r=e.getBoundingClientRect();return r.top<k.top-2||r.bottom>k.bottom+2});return l.map(e=>e.innerText).join('/')}"""
with sync_playwright() as pw:
    f=Family(pw,Q or [Q0],[('Ann','nothing','phone'),('Bob','nothing','phone')],auto={'on':True,'read':3,'think':20,'tell':5});a,b=f.p;f.start()
    def up(q,w=60):
        for x in (a.x,b.x):x.wait_for_function("t=>document.querySelector('#root .q h2')?.innerText.replace(/\\s+/g,' ').includes(t)&&!!document.querySelector('#sheet .yin')",arg=q['t'],timeout=w*1000)
        a.x.wait_for_timeout(500)
    def told(q,t,x=None,w=30):
        s=time.time()
        try:(x or a).x.wait_for_function("t=>document.querySelector('#root .mine')?.innerText.includes(t)",arg=t,timeout=w*1000);return time.time()-s
        except Exception:return ok(False,f"{q['y']}: “{t}” with the answer",(x or a).x.inner_text('#root')[-200:]) or 99
    def shot(n):
        if SHOTS:[p.x.screenshot(path=f'{SHOTS}/steps-{n}-{p.n}.png') for p in (a,b)]
    for q in Q:
        up(q);y=q['y'];plan=lambda p,r=True:p.plan(q,r)
        if y=='higher':
            for i in (1,2,3):
                for p in (a,b):p.x.wait_for_function("t=>document.querySelector('#sheet .y-ktip')?.innerText===t",arg=f'{i} of 3',timeout=9000)
                ok(not a.x.locator('#sheet .yin>i.in:visible').count(),f'higher, step {i}: nothing says that it is in before it is chosen')
                if a.x.locator('#clock b:visible').count():ok(int(a.x.inner_text('#clock b') or 9)>5,f'higher, step {i}: a countdown of its own',a.x.inner_text('#clock b'))
                for p in (a,b):plan(p,not(p is b and i==2))[0]()
            told(q,'All 3 right');told(q,'2 of 3 right',b)
        if y=='sort':
            for g in plan(a):g()
            plan(b)[0]();a.x.wait_for_timeout(3000);ok(not a.x.locator('#goon:visible').count(),'sort: somebody who is still at it can’t be hurried on after three seconds');ok('still answering' in a.x.inner_text('#clock'),'but everybody hears who it is',a.x.inner_text('#clock'))
            a.x.wait_for_selector('#goon:visible',timeout=11000);ok(True,'sort: after a while they can');[g() for g in plan(b)[1:4]];b.x.click('#fin');told(q,'All 6 right');told(q,'4 of 6 right',b);ok(b.x.locator('.y-heap .y-had.y-not').count()==2 and b.x.locator('.y-heap .y-had').count()==6,'sort: each of the six says whether Bob had it')
        if y=='wall':
            for w in (a,b):ok(w.x.evaluate("()=>{const e=document.querySelector('#sheet [data-f=go]').getBoundingClientRect(),s=document.querySelector('#strip').getBoundingClientRect();return e.bottom<=s.top+1&&e.height>=44}"),f'wall: the button that checks four words is in sight on {w.n}’s phone')
            for g in plan(a,False):g();a.x.wait_for_timeout(120)
            a.x.wait_for_timeout(700);ok('last go' in a.x.inner_text('#sheet'),'wall: four wrong goes, and it says so',a.x.inner_text('#sheet')[-90:]);shot('wall-1')
            for g in plan(b):g();b.x.wait_for_timeout(120)
            if os.environ.get('DBG'):b.x.wait_for_timeout(2500);print([(p.x.inner_text('body')[:600],p.x.evaluate("()=>[localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('quiz-answers'))),localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('quiz-half')))]")) for p in (a,b)]);shot('dbg')
            s=told(q,'None of the 4 groups',w=20);ok(s<6,'wall: when the other has found all four it goes on at once',s);told(q,'All 4 groups',b)
        if y=='list':
            for p in (a,b):
                for g in plan(p):
                    try:g()
                    except Exception:ok(False,f'list: {p.n} can type them all',p.x.inner_text('body')[:400]);break
            s=told(q,'All 3 right');ok(s<6,'list: when both are full it goes on at once',s)
        if y=='clues':
            a.type('Ostrich');a.enter();a.x.wait_for_function("()=>document.querySelectorAll('#sheet .y-clues li').length===2",timeout=40000);b.type('Penguin');b.enter();told(q,'Right at clue 2',b);told(q,'Not this time')
        if y=='free':
            for p,w in ((a,'Because the ground was taken'),(b,'Nobody has complained')):p.type(w,'.yin textarea');p.x.click('#fin')
            for p,o in ((a,'Nobody has complained'),(b,'Because the ground was taken')):p.x.wait_for_selector('#sheet .y-marks button',timeout=15000);s=p.x.inner_text('#sheet .y-theirs');ok(p.x.locator('#sheet .y-marks button').count()==5 and s.strip()==o,'free: nobody runs it, so each of the two gives a mark, and to the other’s',s)
            shot('free-vote');a.x.evaluate("()=>{const e=document.getElementById('said');window.HEARD=[];new MutationObserver(()=>HEARD.push(e.textContent)).observe(e,{childList:true,characterData:true,subtree:true})}");a.x.locator('#sheet .y-marks button').nth(1).click();b.x.locator('#sheet .y-marks button').nth(3).click();told(q,'4 out of 5, the higher mark: 4 points');told(q,'2 out of 5: 2 points',b);a.x.wait_for_timeout(1500);x=a.x.evaluate('()=>HEARD.filter(Boolean)');ok('quizmaster' not in ' '.join([*x,a.x.inner_text('body')]) and any('The higher mark goes to Ann' in t for t in x),'free: and nobody waits for a quizmaster, nor hears of one from a screen reader',x)
        a.x.wait_for_timeout(1200);shot(y)
        for p in (a,b):l=p.x.evaluate(SEEN);ok(not l,f'{y}: the whole answer is in sight on {p.n}’s phone',l)
    f.close()
    if not only or 'again' in only:
        q=[{'t':'Capital of Austria?','a':'Vienna','n':'','p':1}]
        f=Family(pw,q,[('Ann','nothing','phone'),('Bob','nothing','phone')],rules={'now':True,'again':True},auto={'on':True,'read':3,'think':8,'tell':4},rounds=[{**R('rnd00001','Capitals',0,[],show='each'),'q':q}]);f.start();a=f.p[0];was=[];end=time.time()+130
        while time.time()<end:
            t=a.x.evaluate("()=>document.querySelector('#root').innerText.replace(/\\s+/g,' ').trim()");m=re.match(r'Round (\d) ([A-Z][a-z]+(?:: [a-z ]+)?)$',t)
            if m and m[0] not in was:was.append(m[0])
            if 'That’s the quiz' in t:break
            a.x.wait_for_timeout(300)
        ok(was==['Round 1 Capitals','Round 2 Capitals: again','Round 3 Capitals: once more','Round 4 Capitals: once more'] and time.time()<end,'again: a missed question is asked again in rounds of its own, three times at most, and then the quiz ends',was);f.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
