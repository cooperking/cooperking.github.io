# Somebody new, on one phone, by invitation: makes a quiz, and loses nothing on the way. python3 maker/tests/newcomer.py [lost|named]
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
def invitation():
    "The link that somebody who makes quizzes already sends"
    code,key=newquiz(title='A friend’s quiz');host=f'host{time.time_ns()}@example.com';call('POST','/api/signin',{'email':host});tok=call('POST','/api/signin',{'email':host,'code':sixes(host)})[1]['token']
    call('POST','/api/new',{'quiz':{**SAMPLE,'title':'One of theirs'},'from':[{'code':code,'key':key}]},tok);return call('POST','/api/invite',{'page':B},tok)[1]['link']
def phone(b):
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route(re.compile(r'cooperking\.workers\.dev'),lambda r:r.abort())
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
    x=new(b);x.wait_for_selector('#mplay',state='visible');x.keyboard.press('Control+A');x.keyboard.type('Boxing Day quiz');x.keyboard.press('Enter');x.wait_for_timeout(1500);ok('edit.html' not in x.url,'Enter in the name doesn’t make the quiz',x.url)
    if 'edit.html' in x.url:return x.context.close()
    r=x.evaluate("()=>{const r=document.getElementById('mplay').getBoundingClientRect();return[r.top,r.bottom,innerHeight,document.activeElement.type]}");ok(r[0]>=0 and r[1]<=r[2] and r[3]=='radio','it puts the keyboard away, with Are you playing too? in sight',r);shot(x,'named')
    x.tap('#mplay label:has([value=yes])');made(x);z=quiz(x);ok(z['title']=='Boxing Day quiz' and z['plays'] and z['auto']['on'],'and the button makes it, as it was answered',z['title'],z.get('plays'));x.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in (('lost',lost),('named',named)):
            if only not in n:continue
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:700])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
