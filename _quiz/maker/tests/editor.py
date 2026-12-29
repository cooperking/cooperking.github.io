# The editor, opened again: two of every kind of question in one round, each showing its right answer, and an answer changed in one leaving the others alone
# python3 maker/tests/editor.py [first: only the first page, invited: only whom the owner adds as a quizmaster]. MAILS: the file with the mail. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import sys,os,subprocess,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
L=json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'kinds.mjs'),'--samples'],capture_output=True,text=True).stdout)
Q=[{'t':q['t'],'a':q.get('a') or 'x','n':'','p':1,**({'y':q['k'],'x':q['x']} if 'k' in q else {k:q[k] for k in ('y','x') if k in q})} for q in L]+[{'t':'Largest planet?','a':'Jupiter','n':'','p':1,'o':['Mars','Jupiter','Venus']}]
# What stands in every control of a question, and which are chosen
STATE="""()=>[...document.querySelectorAll('#main [data-q]')].filter(e=>/q/.test(e.dataset.q)).map(e=>({y:e.querySelector('.y-ked')?1:0,on:[...e.querySelectorAll('input[type=radio],input[type=checkbox]')].map(i=>+i.checked).join(''),text:[...e.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]),textarea,select')].map(i=>i.value)}))"""
# ---- Whoever the owner of the service adds as a quizmaster, through the page, may have cameras in their own quizzes from the moment they come
def invited(b):
    OWN=json.load(open('/home/claude/maker-secrets.json'))['owner'];PW=json.load(open('/home/claude/maker-secrets.json'))['password'];MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');N=time.time_ns();john,sam,nia=[f'{n}{N}@example.com' for n in('owner','sam','nia')]
    def six(to):
        for _ in range(60):
            for l in reversed(open(MAILS,encoding='utf-8').read().splitlines()):
                m=json.loads(l);c=re.search(r'\b\d{6}\b',m['text'])
                if m['to']==to and c:return c.group()
            time.sleep(.2)
    def signed(who):call('POST','/api/signin',{'email':who});return call('POST','/api/signin',{'email':who,'code':six(who)})[1]['token']
    may=lambda who:next((p['may'] for p in call('GET','/api/owner/makers',None,OWN)[1] if p['email']==who),'')
    was=call('GET','/api/owner/mail',None,OWN)[1]['to'];began=call('GET','/api/owner/makers?day',None,OWN)[1]['asks'];tok=signed(john);call('POST','/api/new',{'password':PW},tok);call('POST','/api/owner/mail',{'to':john},OWN);call('POST','/api/owner/makers',{'on':True},OWN)
    try:
        code,key=newquiz(title='The owner’s quiz',me='Alex');call('POST','/api/me',{'add':[{'code':code,'key':key}]},tok)
        x=page(b,'check.html',390,664,signed=False);x.evaluate("t=>localStorage.setItem('quiz-who',t)",tok);x.goto(B+f'edit.html?at=people#{code}-{key}');x.wait_for_selector('#padd');x.fill('#pn','Sam');x.fill('#pe',sam);x.locator('#padd button').click();x.wait_for_function("()=>/on its way/.test(document.getElementById('pm')?.textContent)");t=x.inner_text('#pm');ok('Sam has round' in t and 'said no' not in t,'the owner adds a quizmaster on the page, and hears only that the invitation is on its way',t);ok(may(sam)!='yes','nothing is given before he comes',may(sam))
        s=signed(sam);call('POST','/api/me',{},s);ok(may(sam)=='yes','he comes, and has the owner’s yes at once',may(sam))
        # Somebody with a no keeps it, and the owner hears of it
        n=signed(nia);call('POST','/api/new',{'password':PW},n);call('POST','/api/new',{'quiz':{**SAMPLE,'title':'Nia’s'}},n);i=next(p['id'] for p in call('GET','/api/owner/makers',None,OWN)[1] if p['email']==nia);call('POST','/api/owner/makers',{'id':i,'may':False},OWN);x.fill('#pn','Nia');x.fill('#pe',nia);x.locator('#padd button').click();x.wait_for_function("()=>/Nia/.test(document.getElementById('pm')?.textContent)");t=x.inner_text('#pm')
        if SHOTS:x.locator('#pm').scroll_into_view_if_needed();x.screenshot(path=f'{SHOTS}/editor-said-no.png')
        ok('on its way to '+nia in t and t.endswith('You’ve said no to cameras for this person. You can change that on your page.') and x.evaluate('document.documentElement.scrollWidth<=innerWidth'),'one the owner has said no to: the invitation goes, and the page says that the no stays',t);ok(may(nia)=='no','and it does',may(nia))
        x.goto(B);x.wait_for_selector('#invite summary');x.locator('#invite summary').click();x.fill('#in','Alex');x.fill('#ie',nia);x.locator('#if .solid').click();x.wait_for_function("()=>/on its way/.test(document.getElementById('im').textContent)");t=x.inner_text('#im');ok('You’ve said no to cameras for this person' in t,'the home page says the same when it invites her',t);x.context.close()
        # From a device where nobody is signed in, the quiz's key alone gives nothing
        x=page(b,'check.html',390,664,signed=False);x.evaluate("([c,k])=>localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:c,key:k,title:'x'}]))",[code,key]);x.goto(B+f'edit.html?at=people#{code}-{key}');x.wait_for_selector('#padd');x.fill('#pn','Tom');x.fill('#pe',f'tom{N}@example.com');x.locator('#padd button').click();x.wait_for_function("()=>/Tom/.test(document.getElementById('pm')?.textContent)");t=signed(f'tom{N}@example.com');call('POST','/api/new',{'quiz':{**SAMPLE,'title':'Tom’s'}},t);ok(may(f'tom{N}@example.com')!='yes','added by whoever has the quiz’s key and isn’t signed in, nobody is given anything',may(f'tom{N}@example.com'));x.context.close()
    finally:call('POST','/api/owner/mail',{'to':was},OWN);call('POST','/api/owner/makers',{'on':bool(began)},OWN)
# ---- The first page: where the quiz stands, and a line for everything that happens
def first(b):
    Q10=[{'t':f'Question about {w}?','a':w.title(),'n':'','p':1} for w in ('rivers','whales','tins','planets','crows')]
    rs=lambda n:[{**R(f'rnd{i:05d}',f'Round about {i+1}',i,[],show='each'),'q':json.loads(json.dumps(Q10))} for i in range(n)];on={'on':True};no={'on':False}
    def quiz(n=4,**o):return newquiz(**{**dict(title='The whole evening',me='Alex',cams=False,how=False,after=2,intro=on,interval={'on':True,'mins':15,'title':'Interval','pic':'tea','lines':['Up']},prank={'on':True,'name':'Dave','want':'More'},win=on,rounds=rs(n)),**o})
    read=lambda c,k:call('GET','/api/quiz?code='+c,None,k)[1]['quiz']
    def saved(x):x.wait_for_function("()=>document.querySelector('#saved').textContent==='Saved'",timeout=15000)
    def op(c,k,w=390,h=844,q=''):
        x=page(b,f'edit.html{q}#{c}-{k}',w,h);x.set_default_timeout(15000);x.wait_for_selector('#stand h2,#main h1');x.wait_for_timeout(500);return x
    NAMES="()=>[...document.querySelectorAll('#ordl .card')].map(e=>(e.classList.contains('off')?'-':'')+e.querySelector('.on b').textContent)"
    box=lambda x:re.sub(r'\s+',' ',x.inner_text('#stand'))
    def pic(x,n):
        if SHOTS:x.screenshot(path=f'{SHOTS}/editor-{n}.png',full_page=True)
    # Ready: all of it in the box, and every line in its order
    c,k=quiz(when=int(time.time()*1000)+5*864*10**5);x=op(c,k);t=box(x);ok('Ready to run' in t and '4 rounds, 20 questions' in t and c in t and 'at ' in t and all(w in t for w in('Run the quiz','Invite people','Rehearse')),'the box says that it is ready, how much there is, when, and the code',t)
    l=x.evaluate(NAMES);ok(l==['Opening show','Round about 1','Round about 2','Answers','Scores','Interval','Pretend restart','Round about 3','Round about 4','Answers','Final scores','Winners’ show'],'every line, in the order it happens',l);pic(x,'first')
    ok(x.evaluate("()=>{const b=[...document.querySelectorAll('.sets_ button')];return b.length===5&&b.every(e=>e.getBoundingClientRect().bottom<844&&e.offsetHeight>43)}"),'the settings are in sight on a phone without scrolling');ok(x.evaluate("()=>[...document.querySelectorAll('#main button,#main .sw_')].filter(e=>e.offsetParent).every(e=>e.offsetHeight>43&&e.offsetWidth>39)"),'everything can be pressed')
    # See it: each line plays what players see, and closing it comes back to the same place
    for key,want in (('intro','intro'),('interval','interval'),('prank','hal'),('win','win'),('1','title')):
        x.evaluate("()=>{window.seen_=[];if(!window.bc_){window.bc_=new BroadcastChannel(`quiz-maker-${location.hash.slice(1,6)}/edit`);bc_.onmessage=e=>e.data.frame&&seen_.push(e.data.frame.k)}}");e=x.locator(f'[data-osee="{key}"]').first;e.scroll_into_view_if_needed();y=x.evaluate('scrollY');e.click();x.wait_for_timeout(700)
        k_=x.evaluate("()=>[seen_.at(-1),document.body.classList.contains('peek')]");ok(k_==[want,True],f'See it plays {want}',k_)
        if key=='intro':pic(x,'see')
        x.click('#unsee');x.wait_for_timeout(300);ok(not x.evaluate("()=>document.body.classList.contains('peek')") and abs(x.evaluate('scrollY')-y)<60,'and closing it leaves the page where it was',y,x.evaluate('scrollY'))
    # Each switch, off and on again
    for key,f in (('intro',lambda z:z['intro']['on']),('interval',lambda z:z['interval']['on']),('prank',lambda z:z['prank']['on']),('win',lambda z:z['win']['on'])):
        n=x.evaluate(NAMES);x.locator(f'[data-sw="{key}"]').uncheck(force=True);x.wait_for_timeout(900);saved(x);off=f(read(c,k));line=x.locator(f'[data-ex="{key}"] small').inner_text();x.locator(f'[data-sw="{key}"]').check(force=True);x.wait_for_timeout(900);saved(x);ok(not off and f(read(c,k)) and len(line)>30 and x.evaluate(NAMES)==n,f'{key}: off, with what it does said, and on again in its place',off,line,x.evaluate(NAMES))
    # A line opens where it is
    x.locator('.k-interval .on').click();x.fill('#oz-mins','20');x.wait_for_timeout(900);saved(x);ok(read(c,k)['interval']['mins']==20 and '20 minutes' in x.inner_text('.k-interval .on'),'the interval is changed in its line');pic(x,'interval');x.locator('.k-interval .on').click()
    x.locator('.k-intro .on').click();x.fill('[id="f-intro.word"]','NIGHT');x.wait_for_timeout(900);saved(x);ok(read(c,k)['intro']['word']=='NIGHT','and the opening show in its own')
    # Adding: a message, and a second interval. Moving with the arrows
    x.click('#addsome');pic(x,'add');ok(x.locator('[data-can]').count()==5,'what can be added is listed');x.click('[data-can=note]');x.fill('#oz-h','Happy birthday, Sam');x.wait_for_timeout(900);saved(x);l=x.evaluate(NAMES);ok(l.index('Happy birthday, Sam')<l.index('Final scores'),'a message goes in before the final scores',l)
    i=l.index('Happy birthday, Sam');x.locator('.k-note [data-ou]').click();x.wait_for_timeout(900);saved(x);ok(x.evaluate(NAMES).index('Happy birthday, Sam')==i-1 and any(e['k']=='note' for e in read(c,k)['order']),'and moves with an arrow',x.evaluate(NAMES))
    # A round and back again, with the phone's own Back
    x.locator('.k-round .on').nth(2).scroll_into_view_if_needed();y=x.evaluate('scrollY');x.locator('.k-round .on').nth(2).click();x.wait_for_selector('#qs');ok(x.locator('#all').is_visible(),'a round opens, with the way back at the top');x.reload();x.wait_for_selector('#main h1');x.wait_for_timeout(500);ok(x.locator('#qs').is_visible(),'opened again, it is still that round');x.click('#all');x.wait_for_timeout(500);ok(x.locator('#stand').is_visible(),'with the way back');x.locator('.k-round .on').nth(2).scroll_into_view_if_needed();y=x.evaluate('scrollY');x.locator('.k-round .on').nth(2).click();x.wait_for_selector('#qs');x.go_back();x.wait_for_timeout(400);ok(x.locator('#stand').is_visible() and abs(x.evaluate('scrollY')-y)<60,'and Back returns to the same place',y,x.evaluate('scrollY'));x.context.close()
    # Not ready: what is left, each going to its place
    c,k=quiz(rounds=[{**r,'q':([{**q,'a':'' if n==2 and i==3 else q['a']} for i,q in enumerate(r['q'])] if n!=3 else [])} for n,r in enumerate(rs(4))],interval=no,prank=no);x=op(c,k,360,640);t=box(x);ok('Not ready yet' in t and 'Round 3, question 4 has no answer' in t and 'has no questions, so it’s left out' in t and 'One thing left' in t,'what is left is listed, and a round with nothing in it isn’t among it',t);pic(x,'left')
    ok('-Interval' in x.evaluate(NAMES) and '-Pretend restart' in x.evaluate(NAMES),'what is off is there, marked as off');x.click('.todo_ button:has-text("question 4")');x.wait_for_timeout(500);ok(x.evaluate("()=>document.activeElement.closest('[data-q]')?.dataset.q")=='q/3','a press goes to the question itself',x.evaluate("()=>document.activeElement.outerHTML.slice(0,90)"))
    x.keyboard.type('Planets');x.wait_for_timeout(900);saved(x);x.click('#all');x.wait_for_timeout(500);ok('question 4' not in box(x) and 'Ready to run' in box(x) and 'left out' in box(x),'and once it is written it is off the list, and the quiz is ready without the empty round',box(x))
    # The words and the link beside them are two boxes with a gap. An engine that reads both out as one text may leave the space out, so each is read by itself, and the gap is measured
    card=lambda x:(x.goto(B),myquiz(x),[x.inner_text('#ylist [data-q] span'),x.inner_text('#ylist .facts a')])[2]
    t=card(x);ok(t==['Ready','Say when it starts'],'its line on the home page says the same, and offers the date',t);pic(x,'card')
    # The last thing left is done: it is noticed at the top of the round, and once in the box
    x.goto('about:blank');x.goto(B+f'edit.html?at=rnd00003#{c}-{k}');x.locator('#main [data-pk=screen]').first.click();x.wait_for_selector('#main [data-q]');x.wait_for_timeout(400);e=x.locator('#main [data-q="q/0"]');e.locator('textarea').first.fill('Last one?');ok(not x.locator('#news').is_visible(),'nothing is said too soon');e.locator('[data-k=a]').fill('Yes');x.wait_for_timeout(400);ok(x.locator('#news').is_visible() and x.evaluate('document.scrollingElement.scrollWidth<=innerWidth'),'the last answer is written: the top of the page says that the quiz is ready');pic(x,'became');x.wait_for_timeout(900)
    x.click('#all');x.wait_for_timeout(400);t=box(x);ok('That’s everything. The quiz is ready.' in t and 'Ready to run' in t and 'Say when it starts' in t,'and so does the box, with the date still to be said',t);pic(x,'box');x.locator('.sets_ button').first.click();x.wait_for_timeout(300);x.click('#all');x.wait_for_timeout(300);ok('That’s everything' not in box(x),'once');t=card(x);ok(t==['Ready','Say when it starts'],'and its line says so too',t);x.context.close()
    # Nothing written at all: the one way on is the yellow button
    c,k=quiz(rounds=[{**R('rnd00001','',1,[]),'q':[]}],interval=no,prank=no);x=op(c,k,360,640);t=box(x);ok('Nothing written yet' in t and 'left' not in t and x.locator('#stand .solid').all_inner_texts()==['Write round 1'] and 'Choose a ready-made round' in t,'a new quiz: write round 1, or take a ready-made one',t);pic(x,'new');x.click('#stand [data-lib]');x.wait_for_selector('#libbox [data-pack]');ok(True,'ready-made rounds open from there');x.context.close()
    # Somebody else's round
    c,k=quiz(rounds=rs(2)+[{**R('rnd00009','',1,[]),'q':[]}]);sam=call('POST','/api/masters?code='+c,{'op':'add','n':'Sam','email':'','page':B},k)[1]['masters'][0]['id'];call('POST','/api/masters?code='+c,{'op':'give','round':'rnd00009','to':sam},k);x=op(c,k);t=box(x);ok('Sam hasn’t written round 3 yet' in t,'somebody else’s round that is still to be written: whose it is',t);x.context.close()
    # A quiz that has been played, by going through it to its end
    c,k=quiz(rounds=[{**R('rnd00001','One',1,[]),'q':Q10[:1]}],intro=no,interval=no,prank=no,win=no,after=1);x=page(b,f'run.html#{c}-{k}',1280,800);x.wait_for_selector('#next')
    for _ in range(12):
        if 'Final leaderboard' in x.inner_text('#now'):break
        x.click('#next');x.wait_for_timeout(700)
    x.wait_for_timeout(1200);x.context.close();x=op(c,k);t=box(x);ok('It’s been played' in t and 'See the results' in t and 'Play it again' in t and 'Ready' not in t,'one that has been played says so, and offers what comes after',t);pic(x,'played');x.context.close()
    # The pretend restart alone brings the interval with it. Nothing is saved by looking
    c,k=quiz(interval=no,prank=no);was=read(c,k);x=op(c,k,1280,800);x.wait_for_timeout(1200);ok(read(c,k)==was,'opening it changes nothing');pic(x,'laptop');x.locator('[data-sw=prank]').check(force=True);x.wait_for_timeout(900);saved(x);z=read(c,k);ok(z['prank']['on'] and z['interval']['on'],'the pretend restart brings the interval it needs',z['interval']);x.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    if 'first' not in sys.argv[1:]:invited(b)
    if 'invited' in sys.argv[1:]:b.close();print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
    first(b)
    if 'first' in sys.argv[1:]:b.close();print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
    twice=[json.loads(json.dumps(q)) for q in Q for _ in (0,1)]
    code,key=newquiz(title='Every kind',cams=False,rounds=[{**R('rnd00001','Every kind',1,[]),'q':twice[i:i+24]} if not i else {**R(f'rnd{i:05d}',f'Every kind {i}',1,[]),'q':twice[i:i+24]} for i in range(0,len(twice),24)])
    for i in range(0,len(twice),24):
        x=page(b,f'edit.html?at={"rnd00001" if not i else f"rnd{i:05d}"}#{code}-{key}',1280,900);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(900);s=x.evaluate(STATE);l=twice[i:i+24]
        for n in range(0,len(l),2):
            a,c=s[n],s[n+1];w=l[n].get('y') or 'choice';ok(a==c,f'{w}: both show the same',a['on'],c['on'])
            if w in('truth','odd','pics','several'):ok('1' in a['on'] and '1' in c['on'],f'{w}: the right one is marked in both',a['on'],c['on'])
        if not i:
            if SHOTS:x.screenshot(path=f'{SHOTS}/editor-1.png',full_page=True)
        t=x.locator('.y-pair')
        if t.count()>1:
            t.nth(1).locator('input').nth(1).check(force=True);x.wait_for_timeout(200);ok(t.nth(0).locator('input').nth(0).is_checked(),'choosing in one true or false leaves the other as it was')
        x.context.close()
    # On a phone, whether the marked one can be told from the others without colour
    x=page(b,f'edit.html?at=rnd00001#{code}-{key}',390,844);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(700)
    if SHOTS:x.screenshot(path=f'{SHOTS}/editor-phone.png',full_page=True)
    # In a quiz for children no team can talk by itself: the tick isn't there, and one that was on goes
    c3,k3=newquiz(title='Children',cams=True,answers='phones',talk={'team':True});x2=page(b,f'edit.html?at=how#{c3}-{k3}',390,664);x2.wait_for_selector('[data-f=young]',state='attached');x2.wait_for_timeout(500);had=x2.locator('[data-f="talk.team"]').count();x2.locator('[data-f=young]').check(force=True);x2.wait_for_timeout(1500);z=call('GET','/api/quiz?code='+c3,None,k3)[1]['quiz'];ok(had==1 and x2.locator('[data-f="talk.team"]').count()==0 and x2.locator('[data-f=cams]').is_checked() and z.get('young') and not z.get('talk') and 'no team can talk without the others hearing' in x2.inner_text('#main'),'marked as for children, Team talk goes and the cameras stay',had,z.get('talk'))
    if SHOTS:x2.locator('[data-f=young]').scroll_into_view_if_needed();x2.screenshot(path=f'{SHOTS}/editor-children.png')
    x2.context.close()
    # An answer that could be given shorter: offered with one press, only while it is being written
    c2,k2=newquiz(title='Grapes',cams=False,how=True,rounds=[R('rnd00001','Food',1,[('Which nut is in marzipan?','Almond')],show='each')]);x=page(b,f'edit.html?at=rnd00001#{c2}-{k2}',390,844);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(500);q=x.locator('#main [data-q="q/1"]');q.locator('textarea').fill('What do Spaniards eat at midnight, one for each chime?');q.locator('[data-k=a]').click();q.locator('[data-k=a]').press_sequentially('Twelve grapes',delay=30);x.wait_for_selector('.also button',timeout=5000);ok(x.locator('.also button').all_inner_texts()==['grapes'],'Twelve grapes: also grapes',x.locator('.also').inner_text());ok(x.locator('.also button').bounding_box()['height']>=44,'on a button large enough')
    if SHOTS:x.screenshot(path=f'{SHOTS}/editor-also.png')
    x.locator('.also button').click();x.wait_for_timeout(1500);z=call('GET','/api/quiz?code='+c2,None,k2)[1]['quiz']['rounds'][0]['q'][1];ok(z['a']=='Twelve grapes' and z['or']=='grapes','one press adds it, and players see the first alone',z);ok(not x.locator('.also').count(),'and there is nothing more to offer');m=x.evaluate("q=>[QZ.marks(q,[{id:'a',v:'Grapes'},{id:'b',v:'12 grapes'},{id:'c',v:'raisins'}])]",z);print('   ',m);x.reload();x.wait_for_selector('#main [data-q]');x.wait_for_timeout(500);ok(not x.locator('.also').count(),'nothing is offered on a quiz that is only being looked at')
    b.close()
print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
