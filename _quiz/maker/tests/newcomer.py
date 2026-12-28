# Somebody new, on one phone, by invitation: makes a quiz, and loses nothing on the way. python3 maker/tests/newcomer.py [lost|named|empty|done|foot|form|first|begin|again|back|middle|link|tidy|kept|young]
# QUIZ_KIT: the folder with kit.py. MAILS: the file that keeps the mail. SHOTS: where to put pictures
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');only=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def shot(x,n,**k):
    if SHOTS:x.screenshot(path=f'{SHOTS}/newcomer-{n}.png',**k)
def sixes(to):
    for _ in range(40):
        for l in reversed(open(MAILS).read().splitlines()):
            m=json.loads(l)
            if m['to']==to:return re.search(r'\b\d{6}\b',m['text']).group(0)
        time.sleep(.2)
INVITER=[]
def invitation():
    "The link that somebody who makes quizzes already sends. One person sends them all, as the service lets so many sign in and begin in an hour"
    if not INVITER:
        host=f'host{time.time_ns()}@example.com';call('POST','/api/signin',{'email':host});tok=call('POST','/api/signin',{'email':host,'code':sixes(host)})[1]['token'];call('POST','/api/new',{'password':json.load(open('/home/claude/maker-secrets.json'))['password']},tok);INVITER.append(tok)
    s,o=call('POST','/api/invite',{'page':B},INVITER[0])
    if 'link' not in o:raise SystemExit(f'The service gives no invitation: {s} {o}. Its limits are by the hour')
    return o['link']
def phone(b,h=844):
    c=b.new_context(viewport={'width':390,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route(re.compile(r'cooperking\.workers\.dev'),lambda r:r.abort())
    x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]));return x
def new(b,plan='night'):
    "A new phone, the invitation, and the plan of a new quiz pressed"
    x=phone(b);x.goto(invitation());x.wait_for_function("()=>!!localStorage.getItem('quiz-who')&&!document.getElementById('front').hidden");x.goto(B+'#make');x.wait_for_selector('[data-plan=night]');x.tap(f'[data-plan={plan}]');return x
def made(x):x.tap('#mf .solid');x.wait_for_url('**/edit.html*');x.wait_for_selector('#stand h2')
def quiz(x):
    x.wait_for_function("()=>document.getElementById('saved').textContent==='Saved'");code,key=x.url.split('#')[1].split('-',1);return call('GET',f'/api/quiz?code={code}',None,key)[1]['quiz']
def write(x,l):
    "Types questions and answers into the round that is open, from its first empty box"
    for q,a in l:x.keyboard.type(q);x.keyboard.press('Enter');x.keyboard.type(a);x.keyboard.press('Enter');x.wait_for_timeout(150)
def ready_made(x,pack='warm'):x.tap('#lib');x.tap(f'[data-pack={pack}]');x.wait_for_selector('.lib-q');x.tap('[data-add]');x.wait_for_function("()=>!document.getElementById('dlg').open");x.wait_for_timeout(500)
OWN=[('What did we call the car?','Doris'),('Where did Mum and Dad meet?','Cardiff')]
def lost(b):
    "The button for a ready-made round is above the questions as they are written. What is written stays"
    x=new(b);made(x);x.tap('#stand .solid');x.tap('[data-pk=screen]');x.wait_for_timeout(300);write(x,OWN);ready_made(x);t=x.inner_text('#toast span');shot(x,'lost');z=quiz(x);r=z['rounds']
    ok([(q['t'],q['a']) for q in r[0]['q'] if q['t']]==OWN,'a ready-made round leaves the questions that are written',[q['t'] for q in r[0]['q']]);ok(len(r)==3 and len(r[1]['q'])==10 and r[1]['name']=='Nice and easy','and goes into the next empty round',[(y['name'],len(y['q'])) for y in r]);ok('round 2' in t and 'Round 1 is as you left it' in t,'which it says',t);ok(x.inner_text('#main h1').startswith('Round 2'),'and shows')
    x.tap('#undo');x.wait_for_timeout(400);z=quiz(x);ok([(q['t'],q['a']) for q in z['rounds'][0]['q'] if q['t']]==OWN and not z['rounds'][1]['q'],'Undo takes out the ready-made one alone',[len(y['q']) for y in z['rounds']]);x.context.close()
    # Somebody who was given one round has only that one to put them in
    code,key=newquiz();m=call('POST',f'/api/masters?code={code}',{'op':'add','n':'Nia'},key)[1]['masters'][0];call('POST',f'/api/masters?code={code}',{'op':'more','r':{**R('rnd00009','',2,[]),'by':m['id']}},m['key'])
    y=phone(b);y.goto(B+f'home.html#{code}-{m["key"]}');y.wait_for_function("()=>!!localStorage.getItem('quiz-who')");y.goto(B+f'edit.html#{code}-{m["key"]}');y.wait_for_selector('[data-pk=screen]');y.tap('[data-pk=screen]');y.wait_for_timeout(300);write(y,OWN);ready_made(y);t=y.inner_text('#toast span');q=[q['t'] for r in quiz(y)['rounds'] if not r.get('hid') for q in r['q'] if q['t']]
    ok(q[:2]==[o[0] for o in OWN] and len(q)==12,'a quizmaster with one round has them after what they wrote',q[:4],len(q));ok('10 questions are added after yours' in t,'which it says',t);y.context.close()
def named(b):
    "Enter in the name of the quiz makes nothing yet: whether they play too is asked first, where it can be seen"
    x=new(b);x.wait_for_selector('#mplay',state='visible');x.tap('#mt');x.wait_for_timeout(200);x.keyboard.type('Boxing Day quiz');x.keyboard.press('Enter');x.wait_for_timeout(1500);ok('edit.html' not in x.url,'Enter in the name doesn’t make the quiz',x.url)
    if 'edit.html' in x.url:return x.context.close()
    r=x.evaluate("()=>{const r=document.getElementById('mplay').getBoundingClientRect();return[r.top,r.bottom,innerHeight,document.activeElement.type]}");ok(r[0]>=0 and r[1]<=r[2] and r[3]=='radio','it puts the keyboard away, with Are you playing too? in sight',r);shot(x,'named')
    x.tap('#mplay label:has([value=yes])');made(x);z=quiz(x);ok(z['title']=='Boxing Day quiz' and z['plays'] and z['auto']['on'],'and the button makes it, as it was answered',z['title'],z.get('plays'));x.context.close()
def empty(b):
    "One round is written and two are empty: the quiz can be run, and every place says the same about the empty ones"
    x=new(b);made(x);ok('Not ready yet' in x.inner_text('#stand'),'with nothing written it isn’t ready');x.tap('#stand .solid');x.tap('[data-pk=screen]');x.wait_for_timeout(300);write(x,OWN);ok(x.locator('#news').is_hidden(),'nobody is told that that’s everything after the first answer');quiz(x);x.tap('#all');x.wait_for_selector('#stand h2');t=x.inner_text('#stand');shot(x,'empty')
    ok('Ready to run' in t and x.locator('#stand .solid').all_inner_texts()==['Run the quiz'] and 'Rounds 2 and 3 have no questions, so they’re left out' in t,'one written round is enough to run it, and the empty ones are said to be left out',t)
    b=x.locator('#stand .row button').all_inner_texts();ok(b[:2]==['Run the quiz','Invite people'] and 'Nothing starts until you press Start the quiz' in t,'beside it is how people are invited, and that nothing starts yet',b,t)
    x.goto(B);x.wait_for_selector('#ylist .why');t=x.inner_text('#ylist article');shot(x,'empty-card');ok('Ready to run' in t and t.count('No questions, left out')==2 and x.inner_text('#ylist .go')=='Run the quiz','and so the home page says',t)
    x.set_viewport_size({'width':390,'height':664});a=x.locator('#ylist .acts>a',has_text='Invite people');r=a.bounding_box();ok(r and r['height']>=44 and r['y']+r['height']<=664 and 'Nothing starts until you press Start the quiz' in t,'there too, in sight on a short phone',r,t);shot(x,'invite-card');a.click();x.wait_for_selector('#main h1');ok(x.inner_text('#main h1').startswith('Invite people') and x.locator('#sendit').count()==1,'and it opens the page with the link and the message',[x.locator('#sendit').count(),x.locator('#main button').all_inner_texts()]);x.context.close()
def done(b):
    "The end of a round: Done is at the foot with Next question, and leads to the box that says what can be done next"
    x=new(b);made(x);x.locator('.k-round .on').first.tap();x.tap('[data-pk=screen]');x.wait_for_timeout(300);write(x,OWN);x.evaluate('()=>document.activeElement.blur()');quiz(x);r=x.evaluate("()=>[...document.querySelectorAll('#thumb button')].map(b=>{const r=b.getBoundingClientRect();return[b.innerText,r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,Math.round(r.top)]})");shot(x,'done')
    ok([a for a,_,_ in r]==['Next question','Preview','Done'] and all(i for _,i,_ in r) and len({t for _,_,t in r})==1,'at the foot of a round: Next question, Preview and Done, in one row and in sight',r)
    x.tap('#rdone') if x.locator('#rdone').count() else x.tap('#all');x.wait_for_selector('#stand h2');x.wait_for_timeout(300);t=x.locator('#stand .row button').all_inner_texts();shot(x,'done-whole');ok(x.evaluate("()=>{const r=document.getElementById('stand').getBoundingClientRect();return scrollY<9&&r.top>=0&&r.bottom<=innerHeight}"),'Done leads to the box, with all of it in sight',x.evaluate('scrollY'));ok(t[:3]==['Run the quiz','Invite people','Write round 2'],'which says what is next: run it, invite people, or write the next round',t)
    x.tap('#stand button:has-text("Write round 2")');x.wait_for_selector('#main h1');ok(x.inner_text('#main h1').startswith('Round 2'),'and that opens the next one');x.go_back();x.wait_for_selector('#stand h2');ok(True,'the phone’s own Back returns');x.context.close()
def foot(b):
    "At the foot of a round the yellow button is Next question until there are five questions with nothing unfinished in them, and then Done. The running order says what an empty round takes with it"
    F="()=>['nextq','rdone'].filter(i=>document.getElementById(i).classList.contains('solid'))";x=new(b);made(x);x.tap('#stand .solid');x.wait_for_selector('#nextq');ok(x.evaluate(F)==['nextq'],'an empty round: Next question is the yellow one',x.evaluate(F));ready_made(x);x.wait_for_timeout(1200);n=len(quiz(x)['rounds'][0]['q']);shot(x,'foot-full');ok(n==10 and x.evaluate(F)==['rdone'],'with a ready-made round of ten in it, Done is',n,x.evaluate(F))
    x.tap('#nextq');x.wait_for_timeout(400);x.keyboard.type('Who is this?');x.wait_for_timeout(1500);ok(x.evaluate(F)==['nextq'],'with a question that has no answer yet, Next question again',x.evaluate(F));x.keyboard.press('Enter');x.keyboard.type('Bob');x.wait_for_timeout(1500);ok(x.evaluate(F)==['rdone'],'and Done once it has one',x.evaluate(F));x.evaluate('()=>document.activeElement.blur()');quiz(x);x.tap('#rdone');x.wait_for_selector('#ordl .k-round')
    t=x.evaluate("()=>[...document.querySelectorAll('#ordl .card')].filter(e=>/k-(round|answers|scores)/.test(e.className)).map(e=>[e.querySelector('b').textContent+' '+e.querySelector('small').textContent,e.classList.contains('away')])");shot(x,'foot-order',full_page=True);last=[a for a,_ in t if a.startswith('Final')]
    ok([a for a,o in t if not o][1:]==['Answers to round 1','Final scores '] and len(last)==1 and all('left out' in a for a,o in t if o) and len([1 for _,o in t if o])==6,'the empty rounds, their answers and the scores between them are said to be left out',t);x.context.close()
def form(b):
    "The form opens with everything in sight and no keyboard. Back leads to the plans, the page's own and the phone's, and from the quiz that was made to the home page"
    x=new(b);x.wait_for_selector('#mplay',state='visible');x.wait_for_timeout(300);s=x.evaluate("()=>({on:document.activeElement.tagName,out:['#mt','#mplay','#mf .solid'].filter(q=>{const r=document.querySelector(q).getBoundingClientRect();return r.top<0||r.bottom>innerHeight}),backs:[...document.querySelectorAll('#making :is(a,button)')].filter(e=>e.offsetParent&&e.innerText.trim()==='Back').length})");shot(x,'form')
    ok(s['on'] not in ('INPUT','TEXTAREA') and not s['out'],'the name, Are you playing too? and Make it are in sight, with no keyboard',s);ok(s['backs']==1,'there is one Back',s['backs']);x.set_viewport_size({'width':390,'height':664});x.evaluate("()=>document.getElementById('mlooks').scrollIntoView({block:'nearest'})");x.wait_for_timeout(300);r=x.evaluate("()=>{const l=[...document.querySelectorAll('#mlooks .look')].filter(e=>e.offsetParent).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().left-b.getBoundingClientRect().left);return[l.length,l.findIndex(e=>e.getAttribute('aria-pressed')==='true')]}");shot(x,'form-looks');ok(r==[4,0],'the look that is chosen is the first of the four',r);x.set_viewport_size({'width':390,'height':844});plans="()=>!document.getElementById('plan').hidden&&!document.getElementById('making').hidden&&document.getElementById('mf').hidden"
    x.tap('#mup');x.wait_for_timeout(500);ok(x.evaluate(plans),'which leads to the plans',x.url);x.tap('[data-plan=party]');x.wait_for_selector('#mplay',state='visible');x.go_back();x.wait_for_timeout(500);ok(x.evaluate(plans),'and so does the phone’s own',x.url)
    x.tap('[data-plan=night]');x.wait_for_selector('#mplay',state='visible');x.tap('#mt');x.wait_for_timeout(200);x.keyboard.type('Mine');made(x);ok(quiz(x)['title']=='Mine','pressing the name chooses all of it, to write over',quiz(x)['title']);x.go_back();x.wait_for_selector('#ylist article');ok('Mine' in x.inner_text('#ylist') and x.locator('#front').is_visible(),'Back from the new quiz leads to the home page, where it is');x.context.close()
def first(b):
    "The home page of somebody with quizzes: the one to go on with is above the ways of playing, and its button in sight"
    x=new(b);x.wait_for_selector('#mplay',state='visible');made(x);x.tap('#stand .solid');x.tap('[data-pk=screen]');x.wait_for_timeout(300);write(x,OWN);quiz(x);x.goto(B);x.wait_for_selector('#ylist .go');x.wait_for_timeout(400);PLACE="()=>{const t=q=>Math.round(document.querySelector(q).getBoundingClientRect().top);return[document.querySelector('#ylist .go').innerText,Math.round(document.querySelector('#ylist .go').getBoundingClientRect().bottom),t('#ylist'),t('#tiles'),innerHeight]}";r=x.evaluate(PLACE);shot(x,'home-one');shot(x,'home-one-all',full_page=True)
    ok(r[0]=='Run the quiz' and r[1]<=r[4] and r[2]<r[3],'one quiz: it comes first, with its button in sight',r)
    for t in ('The second','The third'):x.goto('about:blank');x.goto(B+'#make');x.wait_for_selector('[data-plan=night]');x.tap('[data-plan=night]');x.wait_for_selector('#mplay',state='visible');x.fill('#mt',t);made(x)
    x.goto(B);x.wait_for_selector('#yother .go');x.wait_for_timeout(400);n=x.evaluate("()=>[document.querySelectorAll('#ylist article').length,document.querySelectorAll('#yother article').length,document.querySelector('#tiles').getBoundingClientRect().top<document.querySelector('#yother').getBoundingClientRect().top]");shot(x,'home-three-all',full_page=True);ok(n==[1,2,True],'with three, one is above the ways of playing and two are under them',n);o=[]
    for _ in range(3):x.reload();x.wait_for_selector('#yother .go');x.wait_for_timeout(300);o.append(x.locator('#front article h2').all_inner_texts())
    ok(o==[['The third','The second','Quiz night']]*3,'the one opened last comes first, and they keep their places at every visit',o);x.locator('#yother [data-xs]').first.tap();ok(x.locator('#yother .xs').first.is_visible(),'More works there as well');x.set_viewport_size({'width':1280,'height':800});x.reload();x.wait_for_selector('#yother .go');x.wait_for_timeout(400);shot(x,'home-laptop');ok(x.locator('#ylist article').count()==2 and x.locator('#yother article').count()==1,'a laptop has room for two of them at the top');x.context.close()
def begin(b):
    "An empty round opens with a question to write. The kinds of round are under it, and nobody has to choose one"
    x=new(b);x.wait_for_selector('#mplay',state='visible');made(x);x.tap('#stand .solid');x.wait_for_selector('#main h1');x.wait_for_timeout(300);r=x.evaluate("()=>['#qs [data-k=t]','#qs [data-k=a]','#lib','#pick'].map(q=>document.querySelector(q)?.getBoundingClientRect()).map(r=>r?[Math.round(r.top),Math.round(r.bottom)]:null)");shot(x,'begin');shot(x,'begin-all',full_page=True)
    if not ok(all(r[:3]) and all(a[0]>=0 and a[1]<=844 for a in r[:3]) and r[3] and r[3][0]>r[1][1],'a question, its answer and a ready-made round are in sight, and the kinds are under them',r):return x.context.close()
    x.tap('#qs [data-k=t]');write(x,OWN);ok(x.locator('#kinds_').is_hidden(),'the kinds go once there is a question');z=quiz(x);r=z['rounds'][0];ok([q['t'] for q in r['q'] if q['t']]==[q for q,_ in OWN] and r['show']=='each' and not r.get('kind'),'typed without choosing a kind, each question has a screen of its own',r['show'],r.get('kind'))
    x.evaluate('()=>document.activeElement.blur()');x.tap('#rdone');x.wait_for_selector('#srun');x.tap('.k-round .on >> nth=1');x.tap('[data-pk=pic]');x.wait_for_timeout(400);ok(quiz(x)['rounds'][1]['kind']=='pic','and a kind can still be chosen',quiz(x)['rounds'][1].get('kind'));x.context.close()
QS=dict(cams=False,sides='teams',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False})
def owner(b,code,key,title,h=844):
    "The phone of whoever made a quiz and isn't signed in: the quiz's key is on it"
    x=phone(b,h);x.add_init_script("try{localStorage.getItem('quiz-maker-mine')||localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:'%s',key:'%s',title:'%s'}]))}catch{}"%(code,key,title));return x
def replayed(x,c):
    "Presses Play it again on the card of a quiz that is over, and gives what its window says"
    x.goto('about:blank');x.goto(B);x.wait_for_selector('article.played');x.wait_for_timeout(400);b=x.locator('article.played .acts>[data-again]')
    if not ok(b.count()==1 and b.is_visible(),'Play it again is on the card of a quiz that has been played, and not under More',x.inner_text('article.played')):return ''
    b.tap();x.wait_for_function("()=>/scores/.test(document.getElementById('cpw')?.textContent)");x.wait_for_timeout(300);return x.inner_text('#cpw')
def over(x,f,code,key):
    "From the controls, f, to the final scores, and on until the quiz is over"
    f.wait_for_selector('#g-end',state='visible');f.locator('#g-end').tap();x.wait_for_timeout(500)
    if f.locator('#yes').is_visible():f.locator('#yes').tap()
    for _ in range(40):
        x.wait_for_timeout(1000)
        if (call('GET',f'/api/quiz?code={code}',None,key)[1].get('sync') or {}).get('done',{}).get('at'):return ok(True,'the quiz is over')
        for s in ('#auto [data-do=skip]','#next'):
            if x.locator(s).is_visible() and x.locator(s).is_enabled() and 'results' not in x.inner_text(s):x.tap(s);break
    ok(False,'the quiz is over',x.inner_text('body')[:200])
def again(b):
    "Once more with the same questions: the scores of last time stay, and it ends where the quiz is played, or at its controls"
    # Whoever made it played along
    r1=R('rnd00001','Food',1,[('Where is Paphos harbour?','Cyprus'),('What is hummus made of?','Chickpeas')],show='each');code,key=newquiz(**{**QS,'title':'Ours','plays':True,'wrote':'count','auto':{'on':True,'read':3,'think':12,'tell':4},'rounds':[r1]});x=owner(b,code,key,'Ours')
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(400);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ann');x.tap('#in:visible');x.wait_for_function("()=>/Food/.test(document.getElementById('root').innerText)");x.tap('#auto [data-do=places]');f=next(f for f in x.frames if 'run.html' in f.url);over(x,f,code,key)
    t=replayed(x,code)
    if t:
        shot(x,'again');n=x.evaluate("()=>{const b=document.getElementById('cpo'),c=getComputedStyle(b);return[c.textDecorationLine,Math.abs(b.getBoundingClientRect().left-document.getElementById('cpw').getBoundingClientRect().left)<2,b.getBoundingClientRect().height>=44]}");ok(n==['underline',True,True],'Give it another name looks like a link',n);s=x.evaluate("()=>[document.activeElement.tagName,document.getElementById('cpl').hidden,document.querySelectorAll('#dlg .solid').length]");ok('same questions' in t and 'scores are kept' in t and s[0] not in('INPUT','TEXTAREA') and s[1] and s[2]==1,'its window says so, asks for nothing, and has one yellow button',t,s);x.tap('#cpg');x.wait_for_selector('#qgo');c2=x.inner_text('.qcode');shot(x,'again-ready');ok(c2!=code and x.locator('.qin svg').is_visible(),'then the square and a code of its own',c2);was=call('GET',f'/api/quiz?code={code}',None,key)[1];ok(was['sync'].get('done',{}).get('at'),'the scores of last time are where they were',was['sync'].get('done'))
        x.tap('#qgo');x.wait_for_selector(':is(#in,#in2):visible');ok('run.html' not in x.url and x.url.endswith(c2),'Go and play leads to where it is played, on a phone that knows her name already',x.url)
    x.context.close()
    # A picture that doesn't get through the first time: the quiz that was made is gone on with, and the cards behind stay each its own quiz's
    code,key=newquiz(**{**QS,'title':'With a picture','plays':False,'rounds':[r1]});import io;from PIL import Image;f=io.BytesIO();Image.new('RGB',(40,40),'red').save(f,'PNG');pic=json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=f.getvalue(),method='POST',headers={'authorization':'Bearer '+key,'content-type':'image/png'})).read())['id'];o=call('GET',f'/api/quiz?code={code}',None,key)[1];o['quiz']['rounds'][0]['q'][0]['m']={'k':'pic','id':pic};call('PUT',f'/api/quiz?code={code}',{'quiz':o['quiz'],'rev':o['rev']},key)
    x=owner(b,code,key,'With a picture');x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('#next');x.wait_for_timeout(800);x.tap('#next');x.wait_for_timeout(900);x.tap('#jump');over(x,x,code,key);t=replayed(x,code)
    if t:
        MINE="()=>JSON.parse(localStorage.getItem('quiz-maker-mine')).map(q=>q.code)";lost=lambda r:r.abort();x.route('**/api/media?*',lost);x.tap('#cpg');x.wait_for_function("()=>/pictures didn’t all get through/.test(document.getElementById('cps').textContent)");had=x.evaluate(MINE);ok(len(had)==2,'the pictures don’t get through: it says so, and the quiz is made',had);shot(x,'again-lost');x.tap('#dlg [data-close]');x.wait_for_timeout(300)
        x.locator('article.played [data-again]').tap();x.wait_for_function("()=>/scores/.test(document.getElementById('cpw')?.textContent)");n=x.input_value('#cpn') if x.locator('#cpn').count() else '';ok(n=='With a picture','a button on a card behind it still means the quiz on that card',n);x.tap('#cpg');x.wait_for_function("()=>/pictures didn’t all/.test(document.getElementById('cps').textContent)");two=x.evaluate(MINE);x.unroute('**/api/media?*',lost);x.tap('#cpg');x.wait_for_url('**/run.html*');n,k=x.url.split('#')[1].split('-',1);now=x.evaluate(MINE);z=call('GET',f'/api/quiz?code={n}',None,k)[1]['quiz'];m=z['rounds'][0]['q'][0].get('m')
        ok(len(now)==len(two) and n in two,'trying again goes on with that quiz, and makes no other',two,now);ok(m and m['id']!=pic,'and its picture is in it',m)
    x.context.close()
    # Two quizmasters, by hand, and the other one's round wasn't asked
    code,key=newquiz(**{**QS,'title':'Two of us','me':'Ann','plays':False,'rounds':[r1,R('rnd00002','Rivers',2,[('Longest river in Wales?','Towy')],show='each')]});m=call('POST',f'/api/masters?code={code}',{'op':'add','n':'Nia'},key)[1]['masters'][0];call('POST',f'/api/masters?code={code}',{'op':'give','round':'rnd00002','to':m['id']},key);x=owner(b,code,key,'Two of us')
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('#next');x.wait_for_timeout(800);x.tap('#next');x.wait_for_timeout(900);x.tap('#jump');over(x,x,code,key);t=replayed(x,code)
    if t:
        shot(x,'again-two');ok('One round that wasn’t asked to the end stays out' in t and 'Nia' not in t,'a round that wasn’t asked to its end stays out, and the window says so',t);x.tap('#cpg');x.wait_for_url('**/run.html*');n,k=x.url.split('#')[1].split('-',1);z=call('GET',f'/api/quiz?code={n}',None,k)[1]['quiz'];ok(n!=code and [r['name'] for r in z['rounds']]==['Food'],'the controls of the new one open, with the rounds that can be in it',[r['name'] for r in z['rounds']])
    x.context.close()
def back(b):
    "Coming back: the page that is still open when the quiz is over, the cards of one that was played twice, and one left in the middle the day before"
    r1=R('rnd00001','Food',1,[('Where is Paphos harbour?','Cyprus'),('What is hummus made of?','Chickpeas')],show='each');alone={**QS,'title':'Ours','plays':True,'wrote':'count','auto':{'on':True,'read':3,'think':12,'tell':4},'rounds':[r1]};code,key=newquiz(**alone);x=owner(b,code,key,'Ours');ENDED="()=>[...document.querySelectorAll('#ended :is(a,button)')].map(e=>e.innerText.trim())"
    def play(c,k):
        x.goto('about:blank');x.goto(B+f'run.html#{c}-{k}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(400);x.tap('#next');x.wait_for_selector(':is(#in,#in2):visible')
        if x.locator('#tname').is_visible():x.fill('#tname','Ann')
        x.locator(':is(#in,#in2):visible').first.tap(force=True);x.wait_for_function("()=>/Food/.test(document.getElementById('root').innerText)");x.tap('#auto [data-do=places]');over(x,next(f for f in x.frames if 'run.html' in f.url),c,k)
    play(code,key);x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_selector('#ended',state='visible');x.wait_for_timeout(600);l=x.evaluate(ENDED);t=x.inner_text('#ended');shot(x,'back');h=x.evaluate("()=>[...document.querySelectorAll('#ended :is(a,button)')].map(e=>e.getBoundingClientRect()).every(r=>r.height>=44&&r.top>=0&&r.bottom<=innerHeight)")
    ok(l==['See the results','Play it again','Go in, to talk or look round','Home'] and 'Whoever ran it' not in t and 'aren’t on a page' not in t and h,'the page that is still open, for whoever made the quiz: the results, playing it again and the way home, all in sight',l,t)
    g=phone(b);g.goto(B+'#'+code);g.wait_for_selector('#ended',state='visible');g.wait_for_timeout(600);l=g.evaluate(ENDED);shot(g,'back-guest');ok(l==['Go in, to talk or look round','Home'] and 'can put them up' in g.inner_text('#ended'),'for anybody else: who can put the results up, and the way home',l,g.inner_text('#ended'));g.tap('#ended a[href="./"]');g.wait_for_url(B);g.wait_for_selector('#front',state='visible');ok(True,'which leads there');g.context.close()
    x.tap('#ended .solid');x.wait_for_url('**/run.html?results=1*');x.wait_for_selector('iframe[src*="evenings.html"]',state='visible');f=x.frame_locator('iframe[src*="evenings.html"]');f.get_by_text('Ann',exact=True).first.wait_for();x.wait_for_timeout(600);shot(x,'back-results');ok('Ours' in f.locator('body').inner_text(),'See the results opens their page',f.locator('body').inner_text()[:300])
    x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_selector('#ended');x.tap('#ended a[href*="again="]');x.wait_for_selector('#cpg:enabled');x.wait_for_function("()=>/scores/.test(document.getElementById('cpw')?.textContent)");ok('again=' not in x.url,'Play it again asks at the home page, also on a phone that isn’t signed in',x.url);x.tap('#cpg');x.wait_for_selector('#qgo');c2=x.inner_text('.qcode');k2=x.evaluate("c=>JSON.parse(localStorage.getItem('quiz-maker-mine')).find(q=>q.code===c).key",c2)
    # Played twice in a day: the cards
    play(c2,k2);x.goto('about:blank');x.goto(B);x.wait_for_function("()=>document.querySelectorAll('article.played').length===2");x.wait_for_timeout(500);x.locator('#others summary,#older summary').first.tap();x.wait_for_timeout(300);shot(x,'back-twice',full_page=True);T=[' '.join(t.split()) for t in x.locator('article.played header').evaluate_all('l=>l.map(e=>e.textContent)')];ok(all(re.search(r'Today: \w+ \d+ \w+, \d+(\.\d\d)?[ap]m$',t) for t in T),'played twice in a day, each card says at what time',T)
    c=x.locator('#ylist article.played');a=c.locator('.acts>*:visible').all_inner_texts();ok(a[:3]==['Play it again','See the results','More'] and c.locator('.go').count()==1,'she played alone: Play it again is the yellow one',a);c.locator('[data-xs]').tap();ok('Make the next one for the same people' in c.locator('.xs').inner_text(),'and the next one for the same people is under More',c.locator('.xs').inner_text())
    c.locator('[data-next]').tap();x.wait_for_url('**#make');x.wait_for_function("()=>/same people as last time/.test(document.getElementById('mwhy').textContent)");t=x.inner_text('#mwhy');ok('those who played see the invitation on their home page' in t,'which says who is invited, and where',t)
    # Two rounds by hand, left in the second. The next day
    c3,k3=newquiz(**{**QS,'title':'Left','plays':False,'rounds':[r1,R('rnd00002','Rivers',2,[('Longest river in Wales?','Towy')],show='each')]});x.evaluate("([c,k])=>{const l=JSON.parse(localStorage.getItem('quiz-maker-mine'));localStorage.setItem('quiz-maker-mine',JSON.stringify([...l,{code:c,key:k,title:'Left'}]))}",[c3,k3]);x.goto('about:blank');x.goto(B+f'run.html#{c3}-{k3}');x.wait_for_selector('#next');x.wait_for_timeout(800);x.tap('#next');x.wait_for_timeout(900);x.tap('#jump');x.locator('#glist button',has_text='2. Rivers').first.tap();x.wait_for_timeout(600)
    if x.locator('#dlg #yes').is_visible():x.locator('#dlg #yes').tap()
    x.wait_for_timeout(1500);x.context.clock.set_system_time(time.time()+86400);x.goto('about:blank');x.goto(B);x.wait_for_function("()=>document.querySelectorAll('article').length===3&&/Carry on/.test(document.getElementById('front').innerText)");x.wait_for_timeout(500);shot(x,'back-next-day');t=x.inner_text('#ylist');r=x.evaluate("()=>{const g=document.querySelector('#ylist .go').getBoundingClientRect();return scrollY===0&&g.top>=0&&g.bottom<=innerHeight}")
    ok(t.startswith('Left') and 'Carry on' in t and 'got as far as Rivers' in t and r,'left in the middle yesterday, it is the first today, with Carry on in sight',t[:200],r);ok('No date yet' not in t,'and it isn’t said to have no date',t[:200]);x.context.close()
    # Played any time, when the month is used up. The service's answer is made up
    code,key=newquiz(title='Any time',cams=False,rounds=[R('rnd00001','One',1,[('Capital of Peru?','Lima',['Quito','Lima'])],show='each')]);o=call('GET','/api/quiz?code='+code,None,key)[1];call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],'any':{'on':True,'show':'each'}},'rev':o['rev']},key);x=phone(b)
    x.route('**/api/any?*',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body='{"error":"month","no":"month","until":"2027-01-27"}') if r.request.method=='POST' and (r.request.post_data_json or {}).get('op')=='start' else r.continue_())
    x.goto(B+'any.html#'+code);x.wait_for_selector('#n-n');x.fill('#n-n','Bob');x.tap('#n-f .solid');x.wait_for_function("()=>/used up/.test(document.getElementById('n-s').textContent)");t=x.inner_text('#n-s');shot(x,'back-month');ok(t=='New quizzes can’t begin until Wednesday 27 January: this month’s allowance is used up. Quizzes that have begun go on.' and x.locator('#n-f .solid').is_enabled(),'the month is used up: a quiz played any time says so, and when there is room again',t);x.context.close()
def middle(b):
    "Ten rounds, left in the second on a small phone: at home, Carry on is in sight without moving the page, before a quiz that was played today, and leads back to where it was"
    names=['Food','Rivers','Films','Songs','Sport','Animals','Words','History','Space','The end'];code,key=newquiz(**{**QS,'title':'Our big quiz','me':'Ann','plays':False,'rounds':[R(f'rnd{i:05d}',n,i%8,[(f'{n}, question {k}?','Yes') for k in (1,2)],show='each') for i,n in enumerate(names)]});other,k2=newquiz(title='Another of mine',when=int(time.time()*1000)+3*864*10**5)
    x=owner(b,code,key,'Our big quiz',664);x.goto(B+f'run.html#{code}-{key}');x.evaluate("([c,k])=>{const l=JSON.parse(localStorage.getItem('quiz-maker-mine'));localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:c,key:k,title:'Another of mine'},...l]))}",[other,k2]);x.wait_for_selector('#next');x.wait_for_timeout(800);x.tap('#next');x.wait_for_timeout(900);x.tap('#jump');x.locator('#glist button',has_text='2. Rivers').first.tap();x.wait_for_timeout(600)
    if x.locator('#dlg #yes').is_visible():x.locator('#dlg #yes').tap();x.wait_for_timeout(500)
    x.tap('#home');x.wait_for_timeout(400)
    if x.locator('#dlg #yes').is_visible():x.locator('#dlg #yes').tap()
    x.wait_for_selector('#ylist .go');x.wait_for_function("()=>/Carry on/.test(document.getElementById('front').innerText)");x.wait_for_timeout(500);r=x.evaluate("()=>{const g=document.querySelector('#ylist .go').getBoundingClientRect();return[document.querySelector('#ylist .go').innerText,scrollY,Math.round(g.top),Math.round(g.bottom),innerHeight]}");shot(x,'middle');shot(x,'middle-all',full_page=True)
    ok(r[0]=='Carry on' and r[1]==0 and 0<=r[2] and r[3]<=r[4],'a quiz of ten rounds, left in the middle: Carry on is in sight on 390 by 664',r);t=x.inner_text('#ylist');ok('Our big quiz' in t and 'got as far as Rivers' in t,'it says how far it got, and comes before one with a date',t[:300]);x.tap('#ylist .rs summary');ok('The end' in x.inner_text('#ylist .rs'),'its ten rounds are one press away')
    x.tap('#ylist .go');x.wait_for_url('**/run.html*');x.wait_for_selector('#next');x.wait_for_function("()=>/Rivers/.test(document.body.innerText)");ok(True,'Carry on leads back to the round it was in')
    # Three weeks later, and another starts in an hour
    o=call('GET',f'/api/quiz?code={other}',None,k2)[1];late=int(time.time()*1000)+21*864*10**5;call('PUT',f'/api/quiz?code={other}',{'quiz':{**o['quiz'],'when':late+3600*1000},'rev':o['rev']},k2);x.context.clock.set_system_time(late/1000);x.goto('about:blank');x.goto(B);x.wait_for_selector('#yother .go');x.wait_for_timeout(500);r=x.evaluate("()=>{const g=document.querySelector('#ylist .go').getBoundingClientRect();return[document.querySelector('#ylist h2').innerText,document.querySelector('#ylist .go').innerText,scrollY===0&&g.top>=0&&g.bottom<=innerHeight]}");shot(x,'middle-late');ok(r==['Another of mine','Run the quiz',True],'three weeks later, one that starts in an hour comes before it, with its button in sight',r);x.context.close()
def evening(b,more={},**over):
    "A quiz of two rounds, run from its controls. Gives how to get it to a place, what somebody who comes in there reads, its code and the controls"
    code,key=newquiz(**{**QS,'title':'Nan’s 80th','me':'Gwen','cams':False,'plays':False,'sides':'people','after':1,'rounds':[R('rnd00001','Family',1,[('What is our dog called?','Biscuit'),('Where did Mum and Dad meet?','Cardiff')],show='each',**more),R('rnd00002','Food',2,[('What is hummus made from?','Chickpeas'),('What is guacamole made from?','Avocado')],show='each',**more)],**over})
    x=owner(b,code,key,'Nan’s 80th',664);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('#next');x.evaluate("""([api,code])=>new Promise(y=>{const w=new WebSocket(api.replace('http','ws')+'/live/'+code);w.onopen=()=>{w.send(JSON.stringify({in:{place:'',on:1}}));w.send(JSON.stringify({join:{n:'Ivor',other:true}}));setTimeout(y,900)};w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.frame)window.f_=m.frame}})""",[API,code])
    def to(t):
        for _ in range(30):
            if x.evaluate("()=>{const f=window.f_||{};return[f.k,f.sofar?.n||0,f.open?.length?1:0].join()}")==t:return True
            x.locator('#next').tap();x.wait_for_timeout(500)
            # The controls ask while somebody hasn't answered
            if x.locator('#dlg[open]').count():x.locator('#dlg[open] button',has_text='Go on').first.tap();x.wait_for_timeout(500)
        return ok(False,'the quiz got to '+t,x.evaluate('()=>[window.f_?.k,window.f_?.sofar]'))
    def hello(n):
        y=phone(b);y.goto(B+'#'+code);y.wait_for_selector('#tname',state='visible');y.wait_for_timeout(500);y.fill('#tname',n);y.locator(':is(#in2,#in):visible').first.tap();y.wait_for_selector('#hello .u-hw');y.wait_for_timeout(700);t=y.inner_text('#hello .u-hw');shot(y,'link-'+n);y.context.close();return t
    return to,hello,code,x
def link(b):
    "Somebody who has never been here opens the link from a message when the quiz has begun. The greeting promises an answer only where there is one to come, and afterwards the page says that it is over"
    to,hello,code,x=evening(b)
    for at,n,want in (('q,1,1','Ann','round 1 of 2: Family. You can answer from here on.'),('q,1,0','Bea','round 1 of 2: Family. You can answer as soon as there’s a new question.'),('title,2,0','Cal','round 2 of 2: Food. You can answer from here on.'),('q,2,0','Dot','round 2 of 2: Food.'),('card,2,0','Eve','The questions are over, and you’re in time for the scores.')):
        if to(at):t=hello(n);ok(t.strip().endswith(want),f'come in at {at}: {want}',t)
    to('board,2,0')
    for _ in range(6):
        if 'results' in x.inner_text('#next'):break
        x.locator('#next').tap();x.wait_for_timeout(900)
    y=phone(b);y.goto(B+'#'+code);y.wait_for_selector('#ended');t=y.inner_text('#ended');shot(y,'link-over');ok('Played today' in t and 'This quiz is over' in t and 'Nan’s 80th' in t,'after the end the link says that it is over',t);y.context.close();x.context.close()
    # Against the clock, with the answers after both rounds
    to,hello,code,x=evening(b,{'rules':{'secs':20}},after=2)
    if to('q,2,1') and to('q,1,0'):t=hello('Fay');ok('new question' not in t and 'from here on' not in t,'when all rounds have been asked, no more questions are promised with the answers to the first',t)
    x.context.close()
def tidy(b):
    "Small things on the way: what is asked for goes once it has been given, and nothing sticks out beside Make it"
    import io;from PIL import Image
    x=phone(b);x.goto(B+'#make');x.wait_for_selector('#em',state='visible');ok('by invitation' in x.inner_text('#signin .lead'),'signed out, what is needed is said first');x.fill('#em',f'tidy{time.time_ns()}@example.com');x.tap('#ef .solid');x.wait_for_selector('#kc',state='visible');shot(x,'code');ok(not x.locator('#signin .lead').is_visible(),'while the six numbers are asked for it isn’t said any more');x.tap('#again');ok(x.locator('#signin .lead').is_visible(),'with another address it is');x.context.close()
    x=new(b);x.wait_for_selector('#mplay',state='visible');x.wait_for_timeout(400);r=x.evaluate("()=>{const r=document.querySelector('#mf .solid').getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}");m=Image.open(io.BytesIO(x.screenshot())).convert('RGB');seen={m.getpixel((int(a),y)) for a in (r[0]-4,r[2]+3) for y in range(int(r[1])+4,int(r[3])-4,4)};shot(x,'foot');ok(seen=={(243,245,250)},'beside Make it there is only the page',seen);x.context.close()
def kept(b):
    "What is in a round besides whole questions stays: an example, a note to an answer, a bonus question, a question for pictures. The quiz set up for something else, and rounds taken from another quiz"
    BL={'t':'','a':'','n':'','p':1};EX={'t':'An example?','a':'Like this','n':'','p':1};BO={'t':'Name the tune','a':'Daisy','n':'','p':1};KEEPS=[('an example',{'eg':[EX]},lambda r:r['eg'] and r['eg'][0]['t']==EX['t']),('a note to an answer',{'q':[{**BL,'n':'Ask Gran first'}]},lambda r:any(q.get('n')=='Ask Gran first' for q in r['q'])),('a bonus question',{'bonus':BO},lambda r:(r['bonus'] or {}).get('t')==BO['t']),('a question for pictures',{'ask':'Whose nose is this?'},lambda r:r['ask']=='Whose nose is this?')]
    c2,k2=newquiz(title='The other one',rounds=[R('rnd00001','Theirs',1,OWN,show='each')]);mine=[];x=phone(b)
    for w,has,there in KEEPS:
        code,key=newquiz(**{**QS,'title':'Half begun','plays':False,'rounds':[{**R('rnd00001','',0,[]),**has}]});mine=[{'code':code,'key':key,'title':'Half begun'},{'code':c2,'key':k2,'title':'The other one'}];x.goto(B+'check.html');x.evaluate("l=>localStorage.setItem('quiz-maker-mine',JSON.stringify(l))",mine);x.goto(B+f'edit.html?at=how#{code}-{key}');x.wait_for_selector('#idea');x.tap('#idea');x.tap('#dlg [data-plan=work]');x.wait_for_timeout(300);r=quiz(x)['rounds'];ok(len(r)==1 and there(r[0]),f'set up for an office, a round with only {w} in it stays',r)
        code,key=newquiz(**{**QS,'title':'Half begun','plays':False,'rounds':[{**R('rnd00001','',0,[]),**has}]});mine[0]={'code':code,'key':key,'title':'Half begun'};x.goto(B+'check.html');x.evaluate("l=>localStorage.setItem('quiz-maker-mine',JSON.stringify(l))",mine);x.goto(B+f'edit.html?at=rnd00001#{code}-{key}');x.wait_for_selector('#mine_');x.tap('#mine_');x.tap('#dlg [data-mq="0"]');x.locator('#dlg [data-tr="0"]').check();x.tap('#yes');x.wait_for_function("()=>!document.getElementById('dlg').open");x.wait_for_timeout(300);r=quiz(x)['rounds'][0];ok(there(r) and [q['t'] for q in r['q'] if q['t']]==[q for q,_ in OWN],f'questions from another quiz come beside {w}',r)
    # A quiz with nothing in it takes the plan's rounds, and an empty round the whole of another
    code,key=newquiz(**{**QS,'title':'Empty','plays':False,'rounds':[R('rnd00001','',0,[])]});mine[0]={'code':code,'key':key,'title':'Empty'};x.goto(B+'check.html');x.evaluate("l=>localStorage.setItem('quiz-maker-mine',JSON.stringify(l))",mine);x.goto(B+f'edit.html?at=how#{code}-{key}');x.wait_for_selector('#idea');x.tap('#idea');x.tap('#dlg [data-plan=media]') if x.locator('#dlg [data-plan=media]').count() else None;x.wait_for_timeout(300);r=quiz(x)['rounds'];ok([y['name'] for y in r]==['Music round','Picture round'],'one with nothing in it takes the rounds of the plan',[y['name'] for y in r]);x.tap('#idea');x.tap('#dlg [data-plan=work]');x.wait_for_timeout(300);r=quiz(x)['rounds'];ok(len(r)==2,'as they have names, they stay with the next',[y['name'] for y in r]);x.context.close()
def young(b):
    "A quiz for children: the plan marks it, How it's played says so, and typed messages can't be had while it is marked"
    x=new(b,'kids');x.wait_for_selector('#mplay',state='visible');made(x);z=quiz(x);ok(z.get('young') is True and z['chat'] is False,'Something for children is marked, and has no typed messages',z.get('young'),z.get('chat'));ok(z['cams'] is False,'and starts with cameras off',z['cams'])
    x.tap('.sets_ [data-to=how]');x.wait_for_selector('[data-f=young]');t=x.locator('label:has([data-f=young])').inner_text();x.locator('[data-f=young]').scroll_into_view_if_needed();shot(x,'young');ok(x.locator('[data-f=young]').is_checked() and 'Nobody can send typed messages' in t and 'Names, team names and answers are still shown' in t,'How it’s played says so, and what is still shown',t);x.tap('#more summary');ok(not x.locator('[data-f=chat]').count(),'and doesn’t offer them');c=x.locator('label:has([data-f=cams])');off=not x.locator('[data-f=cams]').is_checked();c.tap();x.wait_for_timeout(300);on=quiz(x)['cams'];x.locator('label:has([data-f=cams])').tap();x.wait_for_timeout(300);ok(off and on is True and quiz(x)['cams'] is False,'the call is there to be turned on, and off again',off,on)
    x.locator('label:has([data-f=young])').tap();x.wait_for_selector('[data-f=chat]',state='attached');z=quiz(x);ok('young' not in z and z['chat'] is False and not x.locator('[data-f=chat]').is_checked(),'unmarked, they are offered and still off',z.get('young'),z.get('chat'));x.locator('label:has([data-f=young])').tap();x.wait_for_timeout(300);x.tap('#idea');x.tap('#dlg [data-plan=work]');x.wait_for_timeout(400);z=quiz(x);ok(z.get('young') is True and z['chat'] is False and z['sides']=='people','marked, and set up for an office, it is still for children',z.get('young'),z.get('chat'))
    x.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in (('lost',lost),('named',named),('empty',empty),('done',done),('foot',foot),('form',form),('first',first),('begin',begin),('again',again),('back',back),('middle',middle),('link',link),('tidy',tidy),('kept',kept),('young',young)):
            if only not in n:continue
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:700])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
