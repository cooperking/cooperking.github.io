# Games where one player is up and the others guess, in a quiz that runs itself: drawing, acting, humming, noises, describing, answering about yourself, two truths and a fib. Whoever made the quiz plays too, on a phone, and a television shows it or is played on with the remote.
# Whoever is up begins when they are ready, or passes it on. Guesses are judged as they come, as many as people like, and a wrong one ends nothing. No other screen is ever sent the secret
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import let_in
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(n,P):
    if SHOTS:[x.screenshot(path=f'{SHOTS}/turns-{n}-{w}.png') for w,x in P.items()]
Z=lambda t,y,x,**k:{'t':t,'a':'','n':'','p':1,'y':y,'x':x,**k}
root=lambda x:re.sub(r'\s+',' ',x.inner_text('#root'));sheet=lambda x:re.sub(r'\s+',' ',x.inner_text('#sheet')) if x.locator('#sheet').is_visible() else ''
heard={}
def listen(x,n):heard[n]=l=[];x.on('websocket',lambda w:w.on('framereceived',lambda d:l.append(d if isinstance(d,str) else '')))
def person(b,code,key):
    "Whoever made the quiz, on a phone: It runs itself and I play. Gives the page and what starts the quiz"
    c=b.new_context(viewport={'width':390,'height':750},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort())
    x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page: '+str(e)[:300]));x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);x.wait_for_timeout(400)
    def start():x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.click('#in',force=True)
    return x,start
def phone(b,code,n,tv=False,**k):
    x=page(b,'#'+code,*((960,540) if tv else (390,750)),tv=tv,signed=False);x.set_default_timeout(30000);listen(x,n);x.reload()
    if n=='tv':x.wait_for_selector('#tvway [data-w=phones]',state='visible');x.wait_for_timeout(300);x.click('#tvway [data-w=phones]')
    else:join(x,n)
    return x
def quiz(qs,**k):
    return newquiz(**{**dict(title='Turns',me='John',cams=False,sides='people',after=1,how=False,wrote='count',intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':False,'tell':3},rounds=[{**R('rnd00001','Together',1,[],show='each'),'q':qs}]),**k})
def upnow(P,ms=30000,but=None):
    "Who has the button to begin, once somebody has"
    e=time.time()+ms/1000
    while time.time()<e:
        for w,x in P.items():
            if w!=but and x.locator('#ready').is_visible():return w
        next(iter(P.values())).wait_for_timeout(120)
    raise Exception('nobody is up')
def guess(x,t):i=x.locator('#sheet .y-guess input');i.fill(t);x.locator('#sheet .y-guess .y-go').click()
def until(x,t,ms=15000,where='#root'):x.wait_for_function("([w,t])=>document.querySelector(w).innerText.replace(/\\s+/g,' ').includes(t)",arg=[where,t],timeout=ms)
def stroke(x,pts):
    b=x.locator('.y-paper').bounding_box();p=[(b['x']+u*b['width'],b['y']+v*b['height']) for u,v in pts];x.mouse.move(*p[0]);x.mouse.down()
    for q in p[1:]:x.mouse.move(*q,steps=5)
    x.mouse.up()
leaks=lambda names,*w:[(n,t) for n in names for t in w if any(t.lower() in m.lower() for m in heard.get(n,[]))]

def drawing(b):
    "Three phones and a television that shows it"
    code,key=quiz([Z('What are they drawing?','sketch',{'secret':'Snowman'}),Z('What is this one?','sketch',{'secret':'Lighthouse'},secs=14),Z('What are they doing?','act',{'secret':'Flying a kite'}),Z('What’s making this noise?','noise',{'secret':'A sheep with a complaint'})])
    j,start=person(b,code,key);a=phone(b,code,'Ann');c=phone(b,code,'Bob');tv=phone(b,code,'tv',True);start();G=dict(john=j,Ann=a,Bob=c);P={**G,'tv':tv}
    u=upnow(G);o=[w for w in G if w!=u];until(tv,'Getting ready');ok(('John' if u=='john' else u) in root(tv),'the television says who is up',root(tv));ok('Snowman' not in sheet(G[u]) and 'Draw what it says' in sheet(G[u]),'whoever is up is told what to do before the word is shown',sheet(G[u]));ok(not any(G[w].locator('#sheet input').count() for w in o),'nobody can guess yet');ok(tv.locator('#clock').is_hidden(),'and no time is running');shot('draw1',P)
    G[u].click('#ready');until(G[u],'Snowman',5000,'#sheet');G[o[0]].wait_for_selector('.y-guess input');tv.wait_for_function("()=>/^1:[23]/.test(document.querySelector('#clock b').textContent)",timeout=6000);ok(True,'a minute and a half to draw')
    stroke(G[u],[(.4,.4),(.6,.4),(.6,.7),(.4,.7),(.4,.4)]);[P[w].wait_for_selector('#root .y-art path',timeout=6000) for w in o+['tv']];ok(True,'the drawing is on the other screens as it is drawn')
    guess(G[o[0]],'A horse');until(tv,'“A horse”');until(G[o[0]],'Not that',5000,'#sheet');ok(G[o[0]].locator('.y-guess input').input_value()=='','a wrong guess: said at once, and the box is empty again');guess(G[o[1]],'a potato');until(tv,'“a potato”');tv.wait_for_timeout(5000);ok(tv.locator('.y-tries').count()==1 and 'has got it' not in root(tv),'everybody has guessed wrong and nothing has ended');shot('draw2',P)
    guess(G[o[1]],'snowball');until(tv,'is very close');ok('snowball' not in root(tv) and not any('snowball' in m for m in heard['tv']),'a close one is told to nobody but whoever said it');until(G[o[1]],'So close',5000,'#sheet')
    ok(all(any('What are they drawing' in m for m in heard[w]) for w in ('Ann','Bob','tv')) and not leaks([w for w in o if w!='john']+['tv'],'snowman'),'nobody else has been sent the secret',leaks(o+['tv'],'snowman'))
    guess(G[o[0]],'Snow man');until(tv,'has got it');until(G[o[0]],'You’ve got it',5000,'#sheet');tv.wait_for_timeout(2500);ok(G[o[1]].locator('.y-guess input').is_visible(),'one has it and the other goes on guessing');shot('draw3',P)
    s=time.time();guess(G[o[1]],'a snowman');until(tv,'Snowman');ok(time.time()-s<5,'when both have it, it goes on',time.time()-s);ok('got it first, then' in root(tv),'and it says who was first',root(tv));until(G[u],'They got it',5000);ok('Right' in root(G[o[0]]),'right for who guessed and points for who drew',root(G[o[0]]),root(G[u]));shot('draw4',P)
    # Passed on, and nobody gets it
    u2=upnow(G);ok(u2!=u,'somebody else is up next');G[u2].click('#notme');u3=upnow(G,5000,u2);until(tv,'Instead of');ok(u3 not in(u2,),'the turn is passed on at once');shot('pass',P);G[u3].click('#ready');o=[w for w in G if w!=u3];G[o[0]].wait_for_selector('.y-guess input');guess(G[o[0]],'a tower');s=time.time();until(tv,'Lighthouse',25000);t=time.time()-s;ok(8<t<20,'nobody gets it: it ends when the time is up',t);ok('Nobody got it' in root(tv) and 'no drawing' in root(tv),'and says so',root(tv));ok('They didn’t get it' in root(G[u3]),'to who was up as well',root(G[u3]));shot('nobody',P)
    # Acting. Whoever is up does nothing, so it goes to the next
    s=time.time();u4=upnow(G);u5=upnow(G,45000,u4);ok(20<time.time()-s<40,'nothing pressed: somebody else’s turn after a while',time.time()-s);G[u5].click('#ready');until(G[u5],'Flying a kite',5000,'#sheet');o=[w for w in G if w!=u5];G[o[0]].wait_for_selector('.y-guess input');guess(G[o[0]],'kite');guess(G[o[1]],'flying a plane');until(tv,'is very close');G[o[1]].wait_for_timeout(300);guess(G[o[1]],'flying a kite');until(tv,'Flying a kite',8000);ok('got it first' in root(tv),'acting: a part that says what it is counts',root(tv));shot('act',P)
    # Whoever is up leaves in the middle of it
    u6=upnow(G)
    if u6=='john':G[u6].click('#notme');u6=upnow(G,5000,'john')
    G[u6].click('#ready');o=[w for w in G if w!=u6];G[o[0]].wait_for_selector('.y-guess input');shot('noise',P);
    G[u6].evaluate("document.getElementById('mleave').click()");G[u6].wait_for_selector('#sure');G[u6].wait_for_timeout(700);G[u6].locator('#sure button').filter(has_text=re.compile('^Leave')).first.click();s=time.time();until(tv,'A sheep with a complaint',20000);ok(time.time()-s<15,'whoever is up leaves: the others aren’t left waiting',time.time()-s)

def two(b):
    "The maker and one other, with questions the maker wrote, which don't count for them: they are up, as nobody else could guess. The other is in front of a television with the remote"
    code,key=quiz([Z('What are they doing?','act',{'secret':'Threading a needle'}),Z('Hum this','hum',{'secret':'Jingle Bells','how':'hum'},pack='hum'),Z('What are they drawing?','sketch',{'secret':'Volcano'},pack='draw')],wrote='skip')
    j,start=person(b,code,key);tv=phone(b,code,'Cat',True);start();G={'john':j,'Cat':tv}
    ok(upnow(G)=='john','whoever wrote the question is up, as nobody else could guess');shot('two1',G);j.click('#ready');tv.wait_for_selector('#pad',timeout=8000);tv.wait_for_timeout(900);ok(True,'with a remote the letters come up by themselves');shot('two2',G)
    tv.keyboard.type('sewing');tv.keyboard.press('Enter');until(j,'“Sewing”',8000);tv.wait_for_selector('#pad',timeout=5000);ok(True,'and again after a wrong guess');shot('two3',G);tv.wait_for_timeout(700);tv.keyboard.type('threading a needle');tv.keyboard.press('Enter');until(j,'Threading a needle',9000);until(tv,'Right',6000);ok(True,'right with the remote');shot('two4',G)
    for t,v in (('Jingle Bells','jingle bells'),('Volcano','volcano')):
        u=upnow(G);ok(u=='john','a secret isn’t shown on a television while somebody has a phone: '+t,u);j.click('#ready');tv.wait_for_selector('#pad',timeout=9000);tv.wait_for_timeout(1000);stroke(j,[(.2,.8),(.5,.3),(.8,.8)]) if t=='Volcano' else None;tv.wait_for_timeout(1500);shot('two-'+t[:3],G);tv.keyboard.type(v);tv.keyboard.press('Enter');until(j,t,9000)
    ok(not leaks(['Cat'],'jingle bells?') ,'nothing sent too soon')

def about(b):
    "Describing words, answering about yourself, and two truths and a fib: whoever is up has all the time it takes, and the others only guess once there is something to guess"
    code,key=quiz([Z('Describe these everyday things without saying them','describe',{'secret':'Umbrella: rain, wet\nToaster: bread\nLadder: climb'}),Z('Mountains or the sea?','knows',{'secret':'This one’s about you. Give the honest answer','o':['Mountains','The sea']}),Z('What’s their favourite biscuit?','knows',{'secret':'This one’s about you. Give the honest answer','o':[]}),Z('Two truths and a fib about holidays','fib',{'secret':'Write two true things about holidays, and one that isn’t'}),Z('What do they always say?','knows',{'secret':'This one’s about you. Give the honest answer','o':[]})])
    j,start=person(b,code,key);a=phone(b,code,'Ann');c=phone(b,code,'Bob');tv=phone(b,code,'tv',True);start();G=dict(john=j,Ann=a,Bob=c);P={**G,'tv':tv};name=lambda w:'John' if w=='john' else w
    u=upnow(G);ok('Describe the words' in sheet(G[u]),'describing: what to do comes first',sheet(G[u]));shot('describe1',P);G[u].click('#ready');until(G[u],'Umbrella',5000,'#sheet');o=[w for w in G if w!=u];until(tv,'Shout out what you think');ok('Shout it out' in sheet(G[o[0]]),'the others shout, with nothing to type',sheet(G[o[0]]));ok(not leaks([w for w in o if w!='john']+['tv'],'umbrella','rain, wet'),'and aren’t sent the words')
    G[u].wait_for_timeout(3500);ok('Waiting for' not in j.inner_text('body')+tv.inner_text('body'),'nobody is said to be waited for');G[u].click('[data-a=y]');until(tv,'1 of 3 guessed');ok('Umbrella' in root(tv),'words that have been guessed go up as they are',root(tv));shot('describe2',P);G[u].set_viewport_size({'width':375,'height':600});G[u].wait_for_timeout(500);y=G[u].evaluate("()=>['#root>main','#root h2','#root .kpart'].map(s=>document.querySelector(s).getBoundingClientRect()).map(r=>[Math.round(r.top),Math.round(r.bottom)])");ok(y[1][0]>=y[0][0] and y[2][0]>=y[1][1] and y[2][1]<=y[0][1] and '1 of 3 guessed' in root(G[u]),'on a small phone whoever is up still sees the whole question, and under it how many have been guessed',y,root(G[u]));G[u].set_viewport_size({'width':390,'height':750});G[u].wait_for_timeout(300);G[u].click('[data-a=n]');G[u].wait_for_timeout(300);G[u].click('[data-a=y]');G[u].wait_for_timeout(300);s=time.time();G[u].click('[data-a=y]');until(tv,'3 of 3',9000);ok(time.time()-s<6,'all of them guessed: it goes on at once',time.time()-s);until(tv,'of 3 for '+name(u),9000);ok(True,'and says whose points they are');shot('describe3',P)
    # About somebody: with choices, then typed
    def who(n=None,ms=20000):
        e=time.time()+ms/1000
        while time.time()<e:
            for w,x in G.items():
                if w!=n and 'about you' in sheet(x):return w
            j.wait_for_timeout(150)
        raise Exception('it is about nobody')
    u=who();o=[w for w in G if w!=u];until(tv,'Answering first');ok(not any(G[w].locator('#sheet .y-pick').count() for w in o),'the others wait until whoever it is about has answered');shot('knows1',P);G[u].locator('.y-pick button').nth(1).click();G[o[0]].wait_for_selector('.y-pick button');until(tv,'What did they say?');z=G[u].evaluate("()=>{const i=document.querySelector('.yin>i').getBoundingClientRect(),p=document.querySelector('.yin .y-note'),g=document.createRange();g.selectNodeContents(p);return{in:document.querySelector('.yin>i').textContent,over:[...g.getClientRects()].filter(b=>b.left<i.right&&b.right>i.left&&b.top<i.bottom-3&&b.bottom>i.top+3).length}}");ok(z['in']=='In' and not z['over'],'the word In lies over none of what whoever answers has been asked',z);ok(not any('▸The sea' in m for w in o+['tv'] if w!='john' for m in heard[w]),'and hear nothing of the answer');G[o[0]].locator('.y-pick button').nth(0).click();G[o[0]].wait_for_timeout(2500);ok('said' not in root(tv).split('Mountains')[0],'one guess doesn’t end it');s=time.time();G[o[1]].locator('.y-pick button').nth(1).click();until(tv,name(u)+' said The sea');ok(time.time()-s<5 and 'Guessed by '+name(o[1]) in root(tv),'everybody has guessed: the answer, and who knew them',root(tv));shot('knows2',P)
    u=who();o=[w for w in G if w!=u];i=G[u].locator('.y-t input');i.press_sequentially('Custard',delay=60);G[u].wait_for_timeout(5000);ok('Answering first' in root(tv),'half typed: nobody goes on yet',root(tv));i.press_sequentially(' creams',delay=60);i.press('Enter');G[o[0]].wait_for_selector('.y-t input');shot('knows3',P)
    for w,t in ((o[0],'custard cream'),(o[1],'Digestives')):f=G[w].locator('.y-t input');f.fill(t);f.press('Enter')
    until(tv,'said Custard creams');ok('Guessed by '+name(o[0]) in root(tv) and name(o[1]) not in root(tv).split('Guessed by')[-1],'near enough is right',root(tv))
    # Two truths and a fib
    e=time.time()+20;u=None
    while not u and time.time()<e:
        u=next((w for w,x in G.items() if x.locator('.y-three input').first.is_visible()),None);j.wait_for_timeout(150)
    o=[w for w in G if w!=u];until(tv,'Writing two truths and a fib');f=G[u].locator('.y-three input')
    for n,t in enumerate(('I once missed the same ferry twice','I have been to Peru','I can’t swim')):f.nth(n).fill(t);G[u].wait_for_timeout(900)
    G[u].wait_for_timeout(4000);ok('Writing two' in root(tv),'three lines and no fib yet: the others go on waiting',root(tv));shot('fib1',P);G[u].locator('.y-three button').nth(1).click();s=time.time();G[o[0]].wait_for_selector('.y-pick button',timeout=9000);ok(time.time()-s<7,'the fib is named, and the others choose at once',time.time()-s);shot('fib2',P)
    G[o[0]].locator('.y-pick button',has_text='Peru').click();G[o[0]].wait_for_timeout(2500);ok('fib.' not in root(tv).lower(),'one vote doesn’t end it');G[o[1]].locator('.y-pick button',has_text='ferry').click();until(tv,'Spotted by '+name(o[0]));ok('Fooled '+name(o[1]) in root(tv),'who spotted it and who was fooled',root(tv));shot('fib3',P)
    # Nobody begins: it goes to somebody else, and what the first had typed is gone
    u=who();s=time.time();v=who(u,50000);ok(25<time.time()-s<45,'nothing typed: it is about somebody else after a while',time.time()-s);until(tv,'Instead of '+name(u));shot('knows4',P)

def teams(b):
    "Two teams, one of them on two phones: either phone can begin, one of them draws, and either can guess"
    code,key=quiz([Z('What are they drawing?','sketch',{'secret':'Umbrella'}),Z('What are they doing?','act',{'secret':'Making pancakes'}),Z('What are they doing?','act',{'secret':'Swimming'})],sides='teams',auto={'on':True,'read':3,'tell':3})
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');a=phone(b,code,'Reds');c=phone(b,code,'Blues');d=page(b,'#'+code,390,750,signed=False);d.set_default_timeout(20000);join(d,'Reds')
    l=d.get_by_text('Ask them',exact=True);l.click() if l.count() and l.is_visible() else None
    let_in(d);d.wait_for_timeout(900);r.click('#next');G=dict(Reds=a,Blues=c);P=dict(Reds=a,Reds2=d,Blues=c)
    u=upnow(G);first=u;x=d if u=='Reds' else c
    if u=='Blues':c.click('#notme');upnow(G,6000,'Blues')
    d.wait_for_selector('#ready');shot('teams1',P);d.click('#ready');until(d,'Umbrella',5000,'#sheet');until(a,'is drawing for your team',5000,'#sheet');ok('Umbrella' not in sheet(a),'one phone of the team begins, and the other says so and shows no word',sheet(a));stroke(d,[(.3,.3),(.5,.2),(.7,.3)]);c.wait_for_selector('#root .y-art path',timeout=6000);guess(c,'an umbrella');until(c,'Umbrella',9000);ok('Right' in root(c),'one team left to guess: right, and on it goes',root(c))
    u=upnow(G);ok(u=='Blues','the other team’s turn',u);c.click('#ready');a.wait_for_selector('.y-guess input');d.wait_for_selector('.y-guess input');guess(a,'cooking');until(d,'“cooking”');guess(d,'pancakes');until(a,'Making pancakes',9000);until(a,'Right',5000);ok(True,'either phone can guess');shot('teams2',P)
    # Everybody passes it on
    u=upnow(G);G[u].click('#notme');v=upnow(G,6000,u);G[v].click('#notme');until(a,'Swimming',9000);ok(True,'both teams pass it on: the answer, and on it goes');shot('teams3',P)

def pens(b):
    "Mixed teams of two, each on a phone of their own: one of them draws, or has the words, and the other can take over with what there is so far"
    code,key=quiz([Z('What are they drawing?','sketch',{'secret':'Umbrella'}),Z('Describe these','describe',{'secret':'Lighthouse\nToaster\nPillow'})],sides='mix',auto={'on':True,'read':3,'tell':3})
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G={n:phone(b,code,n) for n in('Ann','Bob','Cat','Dan')};tv=phone(b,code,'tv',True);P=dict(**G,tv=tv);lines=lambda x:x.locator('#root .y-art path').count();r.click('#next');r.locator('#m-mix').click();r.locator('#m-use').click();r.wait_for_timeout(700)
    if 'Start' in r.inner_text('#next'):r.click('#next')
    def pair():
        "The two who are up, and the two who aren’t"
        upnow(G);tv.wait_for_timeout(700);l=[n for n in G if G[n].locator('#ready').is_visible()];ok(len(l)==2,'both phones of the team that is up can begin',l);return l+[n for n in G if n not in l]
    n,m,x,y=pair();a,j,o,o2=G[n],G[m],G[x],G[y];a.click('#ready');a.wait_for_selector('.y-paper');stroke(a,[(.3,.3),(.5,.2),(.7,.3)]);until(j,f'{n} is drawing for your team',6000,'#sheet');ok(not j.locator('.y-paper').count() and not j.locator('#sheet input').count(),'one of them has the pen: the other has no paper, and nothing to guess',sheet(j));j.wait_for_selector('#root .y-art path',timeout=6000);ok(True,'and sees the drawing');tv.wait_for_selector('#root .y-art path');stroke(a,[(.5,.2),(.5,.8)]);tv.wait_for_function("()=>document.querySelectorAll('#root .y-art path').length===2",timeout=6000);o.wait_for_timeout(400);ok(lines(o)==2,'and so do the television and the others',lines(o));shot('pen2',P)
    a.reload();a.wait_for_timeout(900);a.click('#in',force=True) if a.locator('#in').is_visible() else None;a.wait_for_selector('.y-paper');a.wait_for_timeout(900);ok(lines(tv)==2,'the page is opened again: the pen and the drawing are still there',lines(tv));stroke(a,[(.4,.8),(.5,.8)]);tv.wait_for_function("()=>document.querySelectorAll('#root .y-art path').length===3",timeout=6000)
    a.context.set_offline(True);j.click('#sheet .y-taking button');j.wait_for_selector('.y-paper');j.wait_for_timeout(500);ok('Umbrella' in sheet(j),'that phone goes: the other takes over, and sees what to draw',sheet(j));stroke(j,[(.2,.4),(.8,.4)]);tv.wait_for_function("()=>document.querySelectorAll('#root .y-art path').length===4",timeout=6000);ok(True,'with the drawing so far still there');shot('pen3',P);a.context.set_offline(False)
    until(a,f'{m} is drawing for your team',25000,'#sheet');ok(lines(tv)==4,'the first phone is back, and changes nothing',lines(tv));guess(o,'umbrella');until(tv,'Umbrella',9000);shot('pen4',P)
    n,m,x,y=pair();a,j=G[n],G[m];a.click('#ready');until(a,'Lighthouse',6000,'#sheet');until(j,f'{n} has the words',6000,'#sheet');ok('Lighthouse' not in sheet(j)+root(j) and 'Shout out' in root(j)+sheet(j),'the words are on one phone, and the other of the team can shout out what they are',sheet(j),root(j));shot('pen5',P);a.click('[data-a=y]');until(a,'Toaster',5000,'#sheet');until(tv,'Lighthouse');j.click('#sheet .y-taking button');until(j,'Toaster',6000,'#sheet');until(a,f'{m} has the words',6000,'#sheet');ok(True,'the other takes them over at the word they had got to');j.click('[data-a=y]');until(j,'Pillow',5000,'#sheet');j.click('[data-a=y]');until(tv,'3 of 3',9000);ok(True,'and every word that was guessed counts once');shot('pen6',P)

def remotes(b):
    "Two televisions with remotes and nobody on a phone: whoever is up draws with the arrows, and the other guesses with the letters"
    code,key=quiz([Z('What are they drawing?','sketch',{'secret':'Snowman'}),Z('What are they doing?','act',{'secret':'Flying a kite'})],auto={'on':True,'read':3,'tell':3});r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G=dict(Cat=phone(b,code,'Cat',True),Dan=phone(b,code,'Dan',True));r.click('#next')
    u=upnow(G);o=next(w for w in G if w!=u);x=G[u];x.wait_for_timeout(500);ok(x.evaluate("document.activeElement.id")=='ready','the highlight is on I’m ready');shot('remotes1',G);x.keyboard.press('Enter');x.wait_for_selector('.y-paper');x.wait_for_timeout(600);ok(x.evaluate("document.activeElement.classList.contains('y-paper')"),'then on the paper');ok(x.evaluate("(()=>{const s=document.getElementById('sheet').getBoundingClientRect(),t=document.querySelector('.y-tools').getBoundingClientRect();return t.bottom<=s.bottom+2})()"),'with the colours in sight')
    for k in ('Enter','Enter',*['ArrowRight']*9,*['ArrowDown']*6,'Enter'):x.keyboard.press(k)
    G[o].wait_for_selector('#root .y-art path',timeout=6000);ok(True,'the other sees it');shot('remotes2',G);G[o].keyboard.type('snowman');G[o].keyboard.press('Enter');until(x,'Snowman',9000);u2=upnow(G);ok(u2==o,'then the other is up')

TESTS=dict(drawing=drawing,two=two,about=about,teams=teams,pens=pens,remotes=remotes)
if __name__=='__main__':
    with sync_playwright() as pw:
        for n in sys.argv[1:] or engine.share(TESTS):
            b=engine.launch(pw,args=CAMS);print('--',n,flush=True)
            try:TESTS[n](b)
            except Exception as e:
                ok(False,n+' stopped: '+str(e)[:300]);[print('   ',re.sub(r'\s+',' ',x.inner_text('body'))[:300]) for c in b.contexts for x in c.pages];shot('stopped',{str(i):c.pages[0] for i,c in enumerate(b.contexts)})
            b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
