# Whoever runs a quiz, on the controls and on one phone: starting it again, not going back out of it, and each screen from its top. python3 maker/tests/again.py [part of a name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import sys,os,re,json,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine,mates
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
        goto(r,'2. One by one');press(r,'jump');r.click('#g-again');r.click('#yes');r.wait_for_function("()=>/Before you start/.test(document.getElementById('now').innerText)");r.wait_for_timeout(400);shot(r,way+'-hold')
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
    goto(r,'Before you start');ok('Start the quiz' in r.inner_text('#next'),'Go to… still leads to the page before the start');r.context.close();p.context.close()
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
    code,key=newquiz(**{**Z,'plays':True,'wrote':'count','auto':{'on':True,'read':5,'think':60,'tell':5}});x=page(b,'guide.html',390,664);x.set_default_timeout(15000);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-wayfold]');x.wait_for_timeout(400);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ann');x.locator('#in2:visible, #in:visible').last.click(force=True)
    x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=40000);x.click('#auto [data-do=pause]');x.wait_for_function("()=>/Carry on/.test(document.getElementById('auto').innerText)");up=lambda:x.click('#auto [data-do=places]');up();f=next(f for f in x.frames if 'run.html' in f.url);f.wait_for_selector('#glist button');x.wait_for_timeout(400)
    f.locator('#glist button',has_text='Answers: Read out').first.click();f.wait_for_selector('#dlg[open]');shot(x,'closed-asks');ok('closes answers' in f.inner_text('#dlg'),'it asks, as answers would be closed',f.inner_text('#dlg'));x.click('#qm');x.wait_for_function("()=>document.getElementById('ctl').hidden");x.wait_for_timeout(500);shot(x,'closed-back');ok('Largest planet' in x.inner_text('#root'),'Back to the quiz leaves it where it was',x.inner_text('#root')[:200])
    up();f.wait_for_selector('#goto:visible');x.wait_for_timeout(400);shot(x,'closed-list');ok(not f.locator('#dlg').is_visible(),'Go to… begins at its list, with no question over it',f.inner_text('#dlg'));x.context.close()
def asked(b):
    "run.html?again asks whether to start the quiz again, once, and deletes nothing by itself"
    code,key=newquiz(**Z);r=page(b,f'run.html#{code}-{key}',390,664);r.set_default_timeout(12000);r.wait_for_selector('#next:not([disabled])');p=page(b,'#'+code,390,664);join(p,'Ann');press(r);p.locator(':is(#sheet,#root) input[data-r]:visible').first.fill('Jupiter');p.locator(':is(#sheet,#root) input[data-r]:visible').first.press('Enter');p.wait_for_timeout(500)
    r.goto('about:blank');r.goto(B+f'run.html?again#{code}-{key}');r.wait_for_selector('#dlg[open]');shot(r,'asked');ok('Start the quiz again?' in r.inner_text('#dlg') and 'Read out' in r.inner_text('#now'),'it asks, over the screen that is up',r.inner_text('#dlg'),r.inner_text('#now'));ok('again' not in r.url.split('#')[0],'the address no longer says so',r.url)
    r.click('#dlg #no');r.wait_for_timeout(400);ok('Read out' in r.inner_text('#now') and p.locator(':is(#sheet,#root) input[data-r]:visible').first.input_value()=='Jupiter','Cancel leaves everything as it is');r.reload();r.wait_for_selector('#next:not([disabled])');r.wait_for_timeout(900);ok(not r.locator('#dlg').is_visible(),'a reload doesn’t ask again')
    r.goto('about:blank');r.goto(B+f'run.html?again#{code}-{key}');r.wait_for_selector('#dlg[open]');r.click('#dlg #yes');r.wait_for_function("()=>/Before you start/.test(document.getElementById('now').innerText)");ok(True,'and yes starts it again');r.context.close();p.context.close()
def ways(b):
    "Before the start of a quiz made to be run by hand: the address and the code, then who runs it, then the rest"
    r,_=controls(b,390,664);l=r.evaluate("()=>[...document.querySelectorAll('#priv section:not(.tip)>h2')].map(e=>e.innerText)");ok(l[:3]==['Players go to','Who runs the quiz?','Is everything ready?'] and r.inner_text('#now')=='Before you start','who runs it comes straight after the code',l,r.inner_text('#now'));shot(r,'ways');r.context.close()
INSIGHT="""()=>{const foot=document.getElementById('bar').getBoundingClientRect().top,top_=document.getElementById('desk').getBoundingClientRect().top,has=(q,t)=>[...document.querySelectorAll(q)].find(e=>e.getClientRects().length&&t.test(e.innerText)),l={head:has('#now',/^Before you start$/),code:has('#desk .code',/./),invite:has('#desk button',/^Invite people$/),who:has('#desk .ready li, #desk .ready *',/(yet|in)$/),line:has('#desk .way b',/./)||has('#desk section h2',/^Who runs the quiz/),start:has('#next',/^Start the quiz$/)};
return Object.entries(l).filter(([k,e])=>{if(!e)return true;const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||(k==='start'?r.bottom>innerHeight:r.bottom>foot||r.top<(k==='head'?0:top_))}).map(x=>x[0])}"""
# The code: larger than anything else in its card and no smaller than it was (46), on one line, with the address on the line above
CODE_="""()=>{const c=document.querySelector('#desk .doors'),lines=e=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].map(x=>Math.round(x.bottom/12))).size},px=e=>parseFloat(getComputedStyle(e).fontSize),e=c.querySelector('.code'),p=c.querySelector('.site').parentNode,h=parseFloat(getComputedStyle(p).lineHeight)||px(p)*1.6,most=Math.max(...[...c.querySelectorAll('*')].filter(x=>x!==e&&x.textContent.trim()).map(px));
return{size:px(e),most,code:lines(e),above:p.getBoundingClientRect().height<h*1.9,whole:e.scrollWidth<=e.clientWidth,ok:px(e)>=46&&px(e)>most*1.5&&lines(e)===1&&p.getBoundingClientRect().height<h*1.9&&e.scrollWidth<=e.clientWidth}}"""
def first(b):
    "The page before the start, on a small phone and without moving it: where one is, the code with Invite people, who is in, who runs it as one line, and Start the quiz"
    auto={'on':True,'read':5,'think':30,'tell':5};heads=lambda r:r.evaluate("()=>[...document.querySelectorAll('#priv section:not(.tip)>h2')].map(e=>e.innerText)")
    for n,k in (('plays',dict(plays=True,auto=auto)),('hand',dict(plays=False)),('self',dict(plays=False,auto=auto)),('asked',dict(auto=auto))):
        r,code=controls(b,390,664,cams=True,**k);G=[];line=lambda:r.inner_text('#desk .way b')
        for w,h in ((390,664),(375,553)):r.set_viewport_size({'width':w,'height':h});r.wait_for_timeout(300);v=r.evaluate(INSIGHT);ok(not v,f'{n}, {w}x{h}, nobody in: all of it in sight',v);c=r.evaluate(CODE_);ok(c['ok'],f'{n}, {w}x{h}: the code is the largest thing in its card, on a line of its own under the address',c);shot(r,f'first-{n}-{w}-0')
        yellow=lambda i:r.evaluate("i=>getComputedStyle(document.querySelector(i)).backgroundColor",i)=='rgb(255, 203, 31)';ok(yellow('#desk [data-do=invite]') and not yellow('#next') and 'Nobody is in yet' in r.inner_text('#desk .doors'),'with nobody in, Invite people is the yellow one',r.inner_text('#desk .doors'))
        if n=='asked':ok(not r.locator('.way').count() and r.locator('[data-way]').count()==3 and not r.locator('[data-wayfold]').count(),'not answered yet: the three ways, and nothing to fold them with');r.click('[data-way=self]');r.wait_for_timeout(300);r.click('[data-wayfold]')
        r.wait_for_selector('.way');ok(line()=={'plays':'It runs itself and I play','hand':'I run the quiz'}.get(n,'It runs itself') and not r.locator('[data-way]').count(),f'{n}: who runs it is one line',line())
        for t in ('The Early Birds','Table for Two')[:2 if n in('plays','hand') else 0]:q=page(b,'#'+code,390,664);join(q,t);G.append(q)
        if G:
            r.wait_for_function("()=>/2 teams are in/.test(document.querySelector('#desk .doors').innerText)")
            for w,h in ((390,664),(375,553)):r.set_viewport_size({'width':w,'height':h});r.wait_for_timeout(300);v=r.evaluate(INSIGHT);ok(not v,f'{n}, {w}x{h}, two in: all of it in sight',v);c=r.evaluate(CODE_);ok(c['ok'],f'{n}, {w}x{h}: the code is the largest thing in its card, on a line of its own under the address',c);shot(r,f'first-{n}-{w}-2')
            ok('The Early Birds, Table for Two' in r.inner_text('#desk .doors') and yellow('#next') and not yellow('#desk [data-do=invite]'),'with their names, and Start is the yellow one now',r.inner_text('#desk .doors'))
            r.set_viewport_size({'width':1280,'height':800});r.wait_for_timeout(300);ok(not r.locator('.in-names').is_visible() and 'The Early Birds' in r.inner_text('#who'),'on a wide screen they are beside it, once');r.set_viewport_size({'width':390,'height':664})
        ok(heads(r)[:2]==['Players go to','Is everything ready?'],'then what is ready',heads(r));r.click('.way [data-wayfold]');r.wait_for_selector('[data-way]');ok(r.locator('[data-way]').count()==3 and r.evaluate("()=>document.activeElement.getAttribute('aria-pressed')")=='true','Change opens the three ways, at the one that is chosen');to='me' if n!='hand' else 'self';r.click(f'[data-way={to}]');r.wait_for_timeout(300);ok(r.locator('[data-way]').count()==3,'choosing leaves them open, with what it means');r.click('[data-wayfold]');r.wait_for_selector('.way');ok(line()==('I run the quiz' if to=='me' else 'It runs itself'),'and Done folds them into the new answer',line())
        r.reload();r.wait_for_selector('.way');ok(line()==('I run the quiz' if to=='me' else 'It runs itself'),'which it still is after a reload',line());[q.context.close() for q in (r,*G)]
def average(b):
    "Run by hand, with cameras: whether somebody who joins late may have camera and messages is asked with nothing over it, and the average so far is offered once that is answered"
    r,code=controls(b,390,664,cams=True,how=False,rounds=[R('rnd00001','Rivers',1,[('Longest river in Wales?','Towy')],show='each',rules={'now':True}),R('rnd00002','Hills',2,[('Highest hill in Wales?','Snowdon'),('Highest in Scotland?','Ben Nevis')],show='each')]);a=page(b,'#'+code,390,664);join(a,'Ann')
    # By what the controls show, as the player's page comes a moment after them
    for _ in range(16):
        if 'Question 1 of 2' in r.inner_text('#desk'):break
        if a.locator(':is(#sheet,#root) input[data-r]:visible').count():f=a.locator(':is(#sheet,#root) input[data-r]:visible').first;f.input_value() or (f.fill('Towy'),f.press('Enter'))
        press(r)
    try:a.wait_for_function("()=>/Highest hill/.test(document.getElementById('root').innerText)",timeout=12000)
    except Exception:pass
    ok('Highest hill' in a.inner_text('#root'),'the second round has begun',a.inner_text('#root')[:200]);r.evaluate("()=>{window.__over=0;const f=()=>{const o=document.getElementById('oops'),k=document.getElementById('knock');if(!o.hidden&&/average/.test(o.innerText)&&!k.hidden&&k.querySelector('[data-let]:not(.gone)'))window.__over++;requestAnimationFrame(f)};f()}")
    z=page(b,'#'+code,390,664);join(z,'Zoe');z.wait_for_selector('#hello .solid');z.click('#hello .solid');r.wait_for_function("()=>/Zoe joined late/.test(document.getElementById('knock').innerText)",timeout=12000);r.wait_for_timeout(2500);shot(r,'average-0')
    top_=lambda:r.evaluate("()=>[...document.querySelectorAll('#knock [data-let],#knock [data-no]')].filter(e=>{const q=e.getBoundingClientRect(),h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return h!==e&&!e.contains(h)}).map(e=>e.innerText)")
    ok(not r.locator('#oops').is_visible() and not top_(),'nothing stands over the question',r.inner_text('#oops') if r.locator('#oops').is_visible() else '',top_());v=r.evaluate("()=>{const k=document.getElementById('knock').getBoundingClientRect(),e=[...document.querySelectorAll('#desk .key b, #desk .key')].find(e=>/^Snowdon/.test(e.innerText)),q=e?.getBoundingClientRect();return[Math.round(k.top),Math.round(k.height),q&&Math.round(q.bottom)]}");ok(v[2] is not None and v[2]<=v[0]+1,'and the answer to read out is in sight above it',v,r.inner_text('#desk')[:200]);r.click('#knock [data-no]')
    try:r.wait_for_function("()=>!document.getElementById('oops').hidden&&/Give them the average so far/.test(document.getElementById('oops').innerText)",timeout=12000);v=True
    except Exception:v=False
    shot(r,'average-1');ok(v and r.evaluate('window.__over')==0,'answered, and the line has gone: now the average is offered, and never before',v,r.evaluate('window.__over'))
    y=page(b,'#'+code,390,664);join(y,'Yan');y.wait_for_selector('#hello .solid');y.click('#hello .solid');r.wait_for_function("()=>/Yan joined late/.test(document.getElementById('knock').innerText)",timeout=12000);r.wait_for_timeout(500);shot(r,'average-2');ok(r.locator('#oops').is_visible() and not top_(),'somebody else who comes while it is up isn’t under it',r.locator('#oops').is_visible(),top_());y.context.close();[q.context.close() for q in (r,a,z)]
# The call of the controls, for a test to look at
HOOK="(()=>{let q;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>q,set(f){q=Object.assign(o=>window.CALL=f(o),f)}})})()"
def writes(x,t):
    "Puts this in where nothing is yet. A question can close between looking and writing, and then there is nothing to write in"
    f=x.locator(':is(#sheet,#root) input[data-r]:visible').first
    try:f.input_value(timeout=3000) or (f.fill(t,timeout=3000),f.press('Enter',timeout=3000))
    except Exception:pass
def young(b):
    "In a quiz for children there is no team talk, and whoever runs it can't talk to one team alone, by voice or by a message, and nothing says that they have"
    if not engine.has(b,'several'):return
    for kids in (False,True):
        r,code=controls(b,390,664,cams=True,how=False,**({'young':True,'talk':{'team':True}} if kids else {}),rounds=[R('rnd00001','Rivers',1,[(f'River number {n}?',f'River {n}') for n in range(5)],show='each',rules={'now':True})]);a=page(b,'#'+code,390,664);join(a,'Ann',True);a2=page(b,'#'+code,390,664);mates.join(a2,'Ann',True);c=page(b,'#'+code,390,664);join(c,'Bob',True);three=(a,a2,c)
        # What a player is told of who hears them, and whether they can write to anybody
        ears=lambda x:x.evaluate("()=>{const s=i=>{const e=document.getElementById(i);return!!e&&e.getClientRects().length>0};return[s('ears')?document.getElementById('ears').innerText.trim():'',['say','line'].some(i=>{const l=document.getElementById(i);if(!s(i)||i==='line'&&!l.matches('.bar'))return false;l.click();const w=s('ct');document.getElementById('cx').click();return w}),/Team talk|Only your team|Only the quizmaster can hear/.test(document.body.innerText)]}")
        r.add_init_script(HOOK);r.reload();r.wait_for_selector('#next:not([disabled])');r.wait_for_timeout(600)
        r.click('#tjoin:visible, [data-do=tjoin]:visible');r.wait_for_function('()=>CALL.state.on',timeout=30000);press(r);r.wait_for_timeout(500);seen_=lambda i:(r.locator('#'+i).is_visible() or (r.locator('#more summary').click(),r.wait_for_timeout(200),r.locator('#'+i).is_visible())[2])
        there_=lambda:r.evaluate("()=>[CALL.state.team,CALL.state.talk.visit||'',document.getElementById('tteam').hidden,document.getElementById('tvisit').hidden,/Each team can hear only/.test(document.body.innerText)]");none=[False,'',True,True,False]
        ann=a.evaluate("()=>JSON.parse(localStorage.getItem('quiz-team-'+%r)||'{}').id||''"%code)
        if kids:
            v=(seen_('tteam'),seen_('tvisit'));ok(not any(v) and there_()==none,'a quiz for children that had team talk chosen before: there is none, nor a button for it, nor one to visit a team',v,there_());shot(r,'young-True')
            r.evaluate("id=>CALL.talk({team:true}).then(()=>CALL.talk({visit:id}))",ann);r.wait_for_timeout(1500);ok(there_()==none,'nor for a page that asks for them all the same',there_());l=[ears(x) for x in three];ok(l==[['',False,False]]*3,'the two in one team and the guest hear everybody, are told of no team talk, and have nothing to write a message with',l);shot(a2,'young-team')
        else:
            ok(seen_('tteam'),'any other quiz: team talk can be turned on');r.click('#tteam');r.wait_for_function("()=>/Team talk on/.test(document.getElementById('tteam').textContent)",timeout=15000);r.wait_for_timeout(700);shot(r,'young-False');ok(r.locator('#tvisit').is_visible(),'and Visit a team is there')
            r.evaluate("id=>CALL.talk({visit:id})",ann);r.wait_for_timeout(1200);v=there_();ok(v[:2]==[True,ann] and 'Leave Ann' in r.inner_text('#tvisit'),'with one team, the button says how to leave',v,r.inner_text('#tvisit'));l=[ears(x) for x in three];ok(all(x[0] and x[1] and x[2] for x in l) and 'Only your team' in l[1][0],'and the players are told who hears them',l)
        for _ in range(24):
            if 'for three questions' in r.inner_text('#desk'):break
            if c.locator(':is(#sheet,#root) input[data-r]:visible').count():writes(c,'River')
            press(r)
        t=r.inner_text('#desk');ok('Nothing from Ann for three questions' in t and 'They’re fine' in t,'somebody who has stopped answering is named',t[:300]);ok(('Ask if they’re all right' in t)!=kids,'without a message to them alone' if kids else 'with a message to ask them',t[:300])
        if not kids:c.evaluate("()=>document.querySelector('#say').click()");c.wait_for_selector('#ct',state='visible');c.click('#cto [data-to=all]');c.fill('#ct','Good luck everybody');c.press('#ct','Enter');r.wait_for_selector('[data-hush="1"]',state='attached',timeout=15000);r.evaluate("()=>document.querySelector('[data-hush=\"1\"]').click()");r.wait_for_timeout(1200);ok('Ask if they’re all right' not in r.inner_text('#desk'),'nor once messages are off for everybody',r.inner_text('#desk')[:300])
        if not kids:
            k=r.url.split('-',1)[1];o=call('GET','/api/quiz?code='+code,None,k)[1];call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],'young':True},'rev':o['rev']},k)
            try:r.wait_for_function("()=>!CALL.state.team&&!CALL.state.talk.visit&&['tteam','tvisit'].every(i=>document.getElementById(i).hidden)",timeout=12000)
            except Exception:pass
            ok(there_()==none,'marked as a quiz for children while the quizmaster is with one team: both end, and both buttons go',there_())
            a.wait_for_timeout(7000);l=[ears(x) for x in three];ok(l==[['',False,False]]*3,'and on the phones too, with the messages',l,[x.evaluate("()=>[document.getElementById('line').className,document.getElementById('line').innerText,document.getElementById('say').hidden,document.body.className]") for x in three])
        for q in (r,*three):q.context.close()
def twice(b):
    "Run by hand, with answers still to mark at the final scores: it is said once, over the table, and going on asks"
    r,code=controls(b,390,664,sides='people',after=1,how=False,win={'on':True},rounds=[R('rnd00001','Rivers',1,[('Longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each',rules={'now':True})]);G=[]
    for n in ('Ann','Bob','Cat','Dan','Eve','Fay'):q=page(b,'#'+code,390,664);join(q,n);G.append(q)
    for _ in range(14):
        if r.locator('#s-check').is_visible():break
        for k,q in enumerate(G[:2]):
            f=q.locator(':is(#sheet,#root) input[data-r]:visible')
            if f.count() and not f.first.input_value():f.first.fill('Towy' if k else 'Banana');f.first.press('Enter')
        r.wait_for_timeout(300);press(r)
    t=r.inner_text('#main');shot(r,'twice');ok(len(re.findall('to mark',t))==1 and 'count as 0' in t and not r.locator('#hint').is_visible(),'it is said once',t[:400])
    v=r.evaluate("()=>{const f=document.getElementById('bar').getBoundingClientRect().top;return[...document.querySelectorAll('#grid tbody tr')].filter(e=>e.getBoundingClientRect().bottom<=f).length}");ok(v>=5,'and at least five of the six are in sight',v)
    r.wait_for_timeout(480);r.click('#next');r.wait_for_timeout(300);ok('still to mark' in r.inner_text('#dlg') and 'could change who comes in the first three' in r.inner_text('#dlg'),'going on asks',r.inner_text('#dlg'));[q.context.close() for q in (r,*G)]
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
def alone(b):
    "A quiz that runs itself, and every page is closed in the middle of a question: it stands still, goes on by itself for whoever is back soon, and after two minutes waits for Carry on, and says why. Takes three minutes"
    code,key=newquiz(**{**Z,'auto':{'on':True,'read':3,'think':60,'tell':3}});sync=lambda:call('GET',f'/api/quiz?code={code}',None,key)[1]['sync'];path=f'run.html#{code}-{key}'
    def opens():r=page(b,path,390,664);r.set_default_timeout(12000);r.wait_for_selector('#next:not([disabled])');return r
    r=opens();r.click('[data-way=self]');r.wait_for_timeout(300);p=page(b,'#'+code,390,664);join(p,'Ann');press(r);r.wait_for_selector('#self:visible');goto(r,'2. One by one')
    for _ in range(90):
        y=sync()
        if y['pos']=='rrnd00002' and y.get('tend'):break
        r.wait_for_timeout(500)
    r.wait_for_timeout(4000);left=sync()['tend']-time.time()*1000;p.context.close();r.context.close();time.sleep(11);y=sync();a=y['auto'];ok(a.get('alone')==1 and a.get('paused') and abs(a['tleft']-left)<2500 and y['pos']=='rrnd00002','with every page closed it stands still, with the time that the question had left',a,left)
    r=opens();r.wait_for_function("()=>/Goes on in/.test(document.getElementById('when').innerText)");y=sync();ok(not y['auto'].get('paused') and abs(y['tend']-time.time()*1000-left)<4000 and y['pos']=='rrnd00002','back within two minutes: it goes on by itself, with that time',y['auto'],y.get('tend',0)-time.time()*1000,left);at=y['i']
    r.context.close();time.sleep(128);r=opens();r.wait_for_function("()=>/Paused/.test(document.getElementById('when').innerText)");r.wait_for_timeout(1500);shot(r,'alone');t=r.evaluate("()=>{const e=document.getElementById('when'),q=e.getBoundingClientRect();return[e.innerText,Math.round(q.left),Math.round(q.right),innerWidth,e.scrollWidth<=e.clientWidth+1,document.getElementById('pause').innerText]}")
    ok(t[0]=='Paused while nobody was here' and t[1]>=0 and t[2]<=t[3] and t[4] and t[5]=='Carry on','after more than two minutes it waits, and says why, whole and in sight, beside Carry on',t);ok(sync()['i']==at,'at the same question');r.click('#pause');r.wait_for_function("()=>/Goes on in/.test(document.getElementById('when').innerText)");a=sync()['auto'];ok(not a.get('paused') and not a.get('alone'),'Carry on goes on',a);r.click('#pause');r.wait_for_function("()=>document.getElementById('when').innerText==='Paused'");ok(True,'and a pause that somebody presses is Paused, as before');r.context.close()
def results(b):
    "Go to… and the marking, asked for from the foot while the results are open in the controls, come in place of the results and not behind them"
    code,key=newquiz(**{**Z,'plays':True,'wrote':'count','auto':{'on':True,'read':5,'think':60,'tell':5}});x=page(b,'guide.html',390,664);x.set_default_timeout(15000);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-wayfold]');x.wait_for_timeout(400);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ann');x.locator('#in2:visible, #in:visible').last.click(force=True)
    x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=40000);x.click('#auto [data-do=places]');f=next(f for f in x.frames if 'run.html' in f.url);f.wait_for_selector('#glist button');x.wait_for_timeout(400);f.locator('#glist button',has_text='Final leaderboard').first.click();f.wait_for_timeout(400)
    if f.locator('#yes').is_visible():f.click('#yes')
    x.wait_for_selector('#auto [data-do=results]:visible',timeout=30000);foot=[e.inner_text() for e in x.locator('#auto button:visible').all()];see=lambda:(x.click('#auto [data-do=results]') if x.locator('#auto [data-do=results]').is_visible() else x.evaluate("()=>document.querySelector('#ctl iframe').contentWindow.postMessage({do:'results'},location.origin)"),f.wait_for_selector('#resbox:visible'),x.wait_for_timeout(500));see();shot(x,'results')
    on_top="s=>{const e=[...document.querySelectorAll(s+' button')].find(e=>e.offsetParent),q=e?.getBoundingClientRect();return!!e&&e.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))}"
    for k,sel,t in (('places','#goto','Go to…'),('mark','#marks','the marking')):
        e=x.locator(f'#auto [data-do={k}]')
        if e.is_visible():e.click()
        else:x.evaluate("k=>document.querySelector('#ctl iframe').contentWindow.postMessage({do:k},location.origin)",k)
        x.wait_for_timeout(700);shot(x,'results-'+k);ok(f.locator(sel).is_visible() and f.evaluate(on_top,sel) and f.locator('#resbox').is_hidden(),f'{t} over the open results: it is on top, and the results have closed',foot,f.locator('#resbox').is_hidden())
        f.evaluate("()=>{document.getElementById('marks').hidden=true;document.getElementById('goto').hidden=true}");see()
    x.context.close()
def month(b):
    "The month has no room for more quizzes: one that hasn't begun says so and until when, and can't be started; one that has begun goes on, and hears before it is started again that it couldn't begin"
    code,key=newquiz(**Z);path=f'run.html#{code}-{key}';day=time.strftime('%Y-%m-%d',time.gmtime(time.time()+9*86400));says=time.strftime('%A ',time.gmtime(time.time()+9*86400))+str(int(day[8:]))+time.strftime(' %B',time.gmtime(time.time()+9*86400));words=f'New quizzes can’t begin until {says}: this month’s allowance is used up. Quizzes that have begun go on.';state={'full':True};links=[]
    def link(w):
        s=w.connect_to_server();links.append(w)
        def down(m):
            try:
                d=json.loads(m)
                if d.get('host') and state['full']:d['full']={'no':'month','until':day};m=json.dumps(d)
            except Exception:pass
            w.send(m)
        s.on_message(down);w.on_message(lambda m:s.send(m))
    def opens():r=page(b,'guide.html',390,664);r.set_default_timeout(12000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.route_web_socket(re.compile('.*'),link);r.goto(B+path);r.wait_for_selector('#next');r.wait_for_timeout(1500);return r
    r=opens();shot(r,'month');t=r.inner_text('#priv');ok(words in t,'before it has begun it says so, and until when',t[:400]);ok(r.is_disabled('#next') and 'Press Start' not in t.split('Players go to')[0],'and Start the quiz can’t be pressed, nor does a tip say to',r.inner_text('#next'),t[:300])
    y=r.evaluate("()=>{const e=[...document.querySelectorAll('#priv .ask')].find(e=>/New quizzes/.test(e.innerText)).getBoundingClientRect(),d=document.getElementById('desk').getBoundingClientRect();return[Math.round(e.top-d.top),Math.round(d.bottom-e.bottom)]}");ok(min(y)>=0,'the words are whole and in sight on a phone',y);r.keyboard.press('ArrowRight');r.wait_for_timeout(500);ok('Before you start' in r.inner_text('#now'),'its key does nothing either',r.inner_text('#now'))
    state['full']=False;links[-1].close()
    try:r.wait_for_function("()=>!document.getElementById('next').disabled",timeout=20000);back=True
    except Exception:back=False
    ok(back and words not in r.inner_text('#priv'),'there was room again while the link was down: it can be started once the link is back',r.inner_text('#priv')[:200]);links[-1].send(json.dumps({'full':{'no':'month','until':day}}));r.wait_for_function("()=>document.getElementById('next').disabled")
    links[-1].send(json.dumps({'full':None}));r.wait_for_function("()=>!document.getElementById('next').disabled");ok(words not in r.inner_text('#priv'),'there is room again: the words go, and it can be started');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");press(r,'extra');r.wait_for_timeout(700)
    links[-1].send(json.dumps({'full':{'no':'month','until':day}}));r.wait_for_timeout(500);ok('New quizzes' not in r.inner_text('#priv') and not r.is_disabled('#next'),'one that has begun goes on, and says nothing of it',r.inner_text('#priv')[:200]);goto(r,'Before you start');ok(not r.is_disabled('#next') and words not in r.inner_text('#priv'),'also from the holding page in the middle')
    press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");press(r,'jump');r.click('#g-again');r.wait_for_selector('#dlg[open]');shot(r,'month-again');ok(f'couldn’t begin again until {says}' in r.inner_text('#dlg'),'Start the quiz again? says that it couldn’t begin',r.inner_text('#dlg'));r.click('#dlg #no');r.context.close()
def late(b):
    "Somebody who joins after the first question of a quiz with cameras: the controls ask about their camera and messages, not whether they may come in, and a no can be taken back, at once and later from Who's in"
    r,code=controls(b,390,664,cams=True);a=page(b,'#'+code,390,664);join(a,'Ann');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)")
    if r.locator('#knock [data-door=leave]').is_visible():r.click('#knock [data-door=leave]')
    press(r,'extra');a.wait_for_function("()=>/Largest planet/.test(document.getElementById('root').innerText)");a.wait_for_timeout(600);line=lambda:r.inner_text('#knock').replace('\n',' ').strip()
    def says(t,why,ms=9000):
        try:r.wait_for_function("t=>document.getElementById('knock').innerText.replace(/\\s+/g,' ').includes(t)",arg=t,timeout=ms);ok(True,why)
        except Exception:ok(False,why,line())
    def hears(x,t,why):
        try:x.wait_for_function("t=>document.body.innerText.includes(t)",arg=t,timeout=15000);ok(True,why)
        except Exception:ok(False,why,x.inner_text('body')[-300:])
    def whole(why):v=r.evaluate("()=>[...document.querySelectorAll('#knock button:not(.gone),#bar button,#i-body [data-let]')].filter(e=>e.offsetParent).filter(e=>{const q=e.getBoundingClientRect();return q.height<43||q.right>innerWidth||q.left<0||q.bottom>innerHeight+1&&!e.closest('#inside')}).map(e=>e.innerText)");ok(not v,why,v)
    greeted=lambda q:(q.wait_for_selector('#hello .solid'),q.click('#hello .solid'))
    z=page(b,'#'+code,390,664);join(z,'Zoe');greeted(z);says('Zoe joined late. Let them use the camera and messages?','somebody who already plays: the question is about the camera and messages');ok('come in' not in line() and 'Let them' in line(),'and not about coming in',line());shot(r,'late');whole('both answers and the row at the foot are whole and in reach')
    r.click('#knock [data-no]');says('Zoe plays on without a camera or messages.','after a no it says what that means');ok(r.locator('#knock [data-let]').is_visible(),'with the yes still there');r.click('#knock [data-let]');says('Zoe can use the camera and messages now.','which takes the no back');hears(z,'You can use your camera and messages now','and Zoe hears it on her phone')
    y=page(b,'#'+code,390,664);r.evaluate("()=>{const f=()=>{const e=document.querySelector('#knock [data-let]:not(.gone)');if(e?.getAttribute('aria-label').startsWith('Let Yan')){e.click();window.__early=1}else requestAnimationFrame(f)};f()}");join(y,'Yan');greeted(y);r.wait_for_function('()=>window.__early');r.wait_for_timeout(900);ok('Yan joined late.' in line() and 'Zoe' not in line(),'the next one takes the place of the one who was answered, and a press that was on its way there counts for nothing',line());x=page(b,'#'+code,390,664);join(x,'Xia');says('2 people joined late. Let them use the camera and messages?','two of them, and the question once');r.wait_for_timeout(5500);shot(r,'late-two');v=r.evaluate("()=>{const k=document.getElementById('knock').getBoundingClientRect();return[...document.querySelectorAll('#knock [data-let]:not(.gone)')].map(e=>{const q=e.getBoundingClientRect();return q.top>=k.top&&q.bottom<=k.bottom+1})}");ok(len(v)==2 and all(v),'both names are in sight with their buttons',v,line())
    for n in ('Yan','Xia'):r.click(f'#knock [aria-label="Say no to {n}"]');r.wait_for_timeout(250)
    r.wait_for_function("()=>document.getElementById('knock').hidden",timeout=15000);ok(True,'five seconds after the last answer the line has gone');r.click('#more summary');r.click('#rest') if r.locator('#rest').is_visible() and not r.locator('#whoin').is_visible() else None;r.click('#whoin');r.wait_for_selector('#i-body [data-let]');r.wait_for_timeout(700);shot(r,'late-in');row=lambda n:r.evaluate("n=>[...document.querySelectorAll('#i-body li,#i-body section')].filter(e=>e.innerText.includes(n)).at(-1)?.innerText.replace(/\\s+/g,' ')",n)
    ok(r.locator('#i-body [data-let]').count()==2 and 'No camera or messages' in r.inner_text('#i-body') and 'No camera' not in (row('Ann') or ''),'Who’s in says who has neither, and only of them',r.inner_text('#i-body'));whole('each with a button to press');r.click('#i-body [aria-label^="Let Yan"]');hears(y,'You can use your camera and messages now','a no is taken back from there too, much later')
    r.wait_for_function("()=>document.querySelectorAll('#i-body [data-let]').length===1",timeout=9000);ok('Let Xia' in r.locator('#i-body [data-let]').get_attribute('aria-label'),'and the other keeps theirs')
    for q in (r,a,x,y,z):q.context.close()
def asks(b):
    "The box that asks before going on with hardly an answer in: what comes in the same moment as the press counts, and after that its words follow the answers, and it never goes on by itself"
    N=('Ann','Bob','Cat','Dan');code,key=newquiz(**{**Z,'title':'Asks','sides':'people','after':1,'how':False,'rounds':[{**R('rnd00001','One',1,[(f'Question {n}?',f'Answer{n}') for n in(1,2,3,4)],show='each'),'rules':{'now':True}}]});held=[];links=[];state={'hold':False}
    def link(w):
        s=w.connect_to_server();links.append(w);s.on_message(lambda m:held.append(m) if state['hold'] and re.search('"(ans|sure)"',str(m)) else w.send(m));w.on_message(lambda m:s.send(m))
    def free(*names):
        l=[m for m in held if not names or any(n+' says' in m and '"sure"' not in m for n in names)];[held.remove(m) for m in l];[links[-1].send(m) for m in l]
    r=page(b,'guide.html',390,664);r.set_default_timeout(12000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.route_web_socket(re.compile('.*'),link)
    r.add_init_script("window.boxes=[];{const f=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){boxes.push(this.innerText);return f.call(this)}}");r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G={}
    for n in N:G[n]=q=page(b,'#'+code,390,664);q.set_default_timeout(15000);join(q,n)
    big=lambda:r.inner_text('#next').replace('\n',' ');box=lambda:re.sub(r'\s+',' ',r.inner_text('#dlg')) if r.locator('#dlg[open]').count() else '';out=lambda n:f'Answer{n}' in G['Dan'].inner_text('#root');at=lambda:r.evaluate("()=>Math.round(document.querySelector('#dlg #no').getBoundingClientRect().left)")
    def ask(n,who,enter=True):
        "Question n is on, and these have answered it, but the controls haven't heard so yet"
        for _ in range(6):
            if f'Question {n}?' in r.inner_text('#desk') and 'Reveal' in big():break
            press(r);r.wait_for_timeout(300)
        r.wait_for_timeout(600);state['hold']=True
        for w in who:
            i=G[w].locator('#sheet input').first;i.wait_for();i.press_sequentially(f'{w} says {n}',delay=15)
            if enter:i.press('Enter')
        r.wait_for_timeout(900);r.evaluate('boxes.length=0')
    ask(1,N[:2]);r.click('#next');free();state['hold']=False
    try:G['Dan'].wait_for_function("()=>document.getElementById('root').innerText.includes('Answer1')",timeout=4000);v=True
    except Exception:v=False
    n=r.evaluate('boxes');ok(len(n)==1 and 'Nobody has answered yet' in n[0],'Reveal pressed a moment before two of four answers arrive: it asks',n);ok(v and not box(),'and once they are there it reveals, with nothing more to press',box(),big())
    if box():r.click('#dlg #no');r.wait_for_timeout(300)
    ask(2,N);r.click('#next');free('Ann');r.wait_for_timeout(500);shot(r,'asks-one');ok('Only Ann has answered' in box(),'one of four isn’t enough: it goes on asking, and says who has answered',box());x=[at()];r.wait_for_timeout(1000);free('Bob');r.wait_for_timeout(400);shot(r,'asks-two');ok('Ann and Bob have answered' in box() and 'Wait for them' in box(),'later: its words follow the answers',box());x+=[at()]
    l=[m for m in held if '"sure"' in m];ok(bool(l),'the service has seen that some are missing here, and has sent all of them');held.clear();held.extend(l[-1:]);free();state['hold']=False;r.wait_for_timeout(1600);shot(r,'asks-all');ok('Everybody has answered' in box() and box().endswith('Stay here Go on'),'with all of them in there is nobody to wait for',box());x+=[at()];ok(not out(2),'and it never goes on by itself then');ok(len({*x})==1,'the second button stays where it is all the while',x)
    if box():r.click('#dlg #yes')
    r.wait_for_timeout(300);ok(not box() and not out(2) and 'Reveal' in big(),'Stay here: the question is still open',box(),big());r.wait_for_timeout(500);r.click('#next');r.wait_for_timeout(900);ok(out(2) and not box(),'and the next press reveals without asking',box(),big())
    ask(3,N[:2],False);r.click('#next');free();state['hold']=False;r.wait_for_timeout(700);ok('Nobody has answered yet' in box() and not out(3),'two who are only typing haven’t answered, and nothing goes on over their heads',box())
    if box():r.click('#dlg #no')
    try:G['Dan'].wait_for_function("()=>document.getElementById('root').innerText.includes('Answer3')",timeout=12000);v=True
    except Exception:v=False
    ok(v,'Go on anyway reveals')
    for q in (r,*G.values()):q.context.close()
def names(b):
    "Who got it, by name, in a quiz that somebody runs: on the television and on every phone, the quickest first, and nobody before the answer"
    code,key=newquiz(**{**Z,'title':'Names','sides':'people','after':1,'how':False,'rounds':[{**R('rnd00001','One',1,[],show='each'),'rules':{'now':True},'q':[{'t':'Which film is this?','a':'Mary Poppins','n':'','p':1,'y':'vowels','x':{'a':'Mary Poppins'}},{'t':'And this one?','a':'The Sound of Music','n':'','p':1,'y':'vowels','x':{'a':'The Sound of Music'}}]}]})
    r=page(b,'guide.html',390,664);r.set_default_timeout(12000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G={}
    for n in ('Ann','Bob','Cat'):G[n]=q=page(b,'#'+code,390,664);q.set_default_timeout(15000);join(q,n)
    tv=page(b,'#'+code,960,540,tv=True,signed=False);tv.wait_for_selector('#tvway [data-w=phones]',state='visible');tv.click('#tvway [data-w=phones]');P={'the television':tv,'a phone':G['Cat']};named=lambda x:x.evaluate("()=>[...document.querySelectorAll('#root .gots li')].map(e=>e.firstChild.data.trim())")
    big=lambda:r.inner_text('#next').replace('\n',' ')
    for n,(a,l) in enumerate((('Mary Poppins',('Cat','Ann')),('The Sound of Music',('Bob',)))):
        for _ in range(6):
            if 'Reveal' in big() and (n==0)==('Which film' in r.inner_text('#desk')):break
            press(r);r.wait_for_timeout(300)
        for w in (*l,*[w for w in G if w not in l]):i=G[w].locator('#sheet input').first;i.wait_for();i.fill(a if w in l else 'Jaws');i.press('Enter');r.wait_for_timeout(700)
        ok(not any(named(x) or 'got it' in x.inner_text('#root') for x in P.values()),f'question {n+1}: nobody is named before the answer');r.wait_for_timeout(300);press(r);tv.wait_for_function("()=>/got it/.test(document.querySelector('#root .ans')?.innerText||'')",timeout=9000);r.wait_for_timeout(1500)
        for w,x in P.items():shot(x,f'names-{n+1}-'+w.split()[-1]);ok(named(x)==[*l],f'question {n+1}: {w} names who got it, the quickest first',named(x),x.inner_text('#root .ans')[:200])
        ok(f'{len(l)} of 3 got it' in tv.inner_text('#root .ans'),'with how many they are',tv.inner_text('#root .ans'))
    for q in (r,tv,*G.values()):q.context.close()
def waited(b):
    for without in (False,True):waited_(b,without)
def waited_(b,without):
    "Before the final scores of a quiz that runs itself everybody waits for an answer that is still to be marked: whoever can mark it sees that, and for how long, and gets there with one press. without: goes on without marking it"
    r,code=controls(b,390,664,sides='people',after=1,how=False,auto={'on':True,'read':1,'think':20,'tell':1},rounds=[R('rnd00001','History',1,[('Who made the Statue of Liberty a present?','France')],show='each')]);G={}
    for n in ('Ann','Bob'):G[n]=q=page(b,'#'+code,390,664);q.set_default_timeout(15000);join(q,n)
    r.click('[data-way=self]');r.wait_for_timeout(300);card=lambda:(re.sub(r'\s+',' ',r.inner_text('#s-check.wait')) if r.locator('#s-check.wait').count() and r.locator('#s-check.wait').is_visible() else '');left=lambda:int((re.search(r'in (\d+) second',card()) or [0,0])[1]);press(r)
    for n,t in (('Ann','France'),('Bob','The French')):i=G[n].locator('#sheet input').first;i.wait_for(timeout=40000);i.fill(t);i.press('Enter')
    ok(not card(),'while there is a question nobody waits for the marks',card())
    try:r.wait_for_function("()=>/in \\d+ second/.test(document.getElementById('owait')?.textContent)",timeout=60000)
    except Exception:pass
    t=card();n=left();shot(r,'waited');ok('Everybody is waiting' in t and 'Mark 1 answer.' in t,'whoever can mark it is told that everybody waits',t or r.inner_text('#priv')[:300]);ok('A last look at the marks' in G['Ann'].inner_text('#root'),'while the players have the last look',G['Ann'].inner_text('#root')[:200]);ok(20<n<=40,'and for how long',t);r.wait_for_timeout(3000);ok(n-5<=left()<=n-2,'which counts down',n,left())
    y=r.evaluate("()=>{const e=document.querySelector('#s-check')?.getBoundingClientRect(),d=document.getElementById('grid').getBoundingClientRect();return e?[Math.round(e.top-d.top),Math.round(d.bottom-e.bottom),Math.round(e.height)]:[-1,-1,0]}");ok(min(y)>=0 and y[2]>=44,'the button is in sight without moving the page',y)
    big=r.inner_text('#next').replace('\n',' ');ok(big=='Go on without it' and not r.is_visible('#peek') and not r.is_visible('#hint'),'and one button goes on without it',big,r.inner_text('#bar'))
    if without:r.click('#next')
    elif y[2]:r.click('#s-check')
    if not without:
        r.wait_for_timeout(500);ok(r.locator('#marks').is_visible() and 'The French' in r.inner_text('#klist'),'one press leads to the answer');shot(r,'waited-marks');r.locator('#klist .chk button').nth(1).click() if r.locator('#klist .chk button').count()>1 else None;r.wait_for_timeout(300);r.click('#k-back') if r.locator('#k-back').is_visible() else None
    try:G['Ann'].wait_for_function("()=>/Final (leaderboard|scores)/.test(document.getElementById('root').innerText)&&!/coming up/.test(document.getElementById('root').innerText)",timeout=9000 if without else 15000);v=True
    except Exception:v=False
    ok(v and not card(),'pressed, the scores come a moment later' if without else 'once it is marked nobody waits any longer: the scores come',card(),G['Ann'].inner_text('#root')[:200])
    for q in (r,*G.values()):q.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in [(k,v) for k,v in list(globals().items()) if k in('again','stays','top','left','closed','asked','ways','first','average','young','twice','pause','yours','alone','results','month','late','asks','names','waited') and only in k]:
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:600])
        b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
