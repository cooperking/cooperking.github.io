# The home page at its one address: for a stranger, for someone signed in, by older links and before its scripts arrive; and the picture of the players' screen on the controls. In a real browser against a local copy, with the mail kept in the file MAILS
import os,sys,time,urllib.request
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t)
    if not v:bad.append(t)
def signin(x):
    who=f'home{time.time_ns()}@example.com';x.fill('#em',who);x.click('#ef .solid');x.wait_for_selector('#kc',state='visible')
    mail=next(m for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==who);x.fill('#kc',re.search(r'\b\d{6}\b',mail['text']).group(0));x.click('#kf .solid')
SEEN="s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return r.height>20&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1}"
code,key=newquiz()
with sync_playwright() as pw:
    b=engine.launch(pw)
    for w,h in ((390,844),(844,390),(820,1180),(1280,720),(1440,900)):
        x=page(b,'',w,h,signed=False);x.wait_for_selector('#front',state='visible');ok(x.url==B and all(x.evaluate(SEEN,s) for s in ('#ownplay','#code','[data-friends="1"] .iffriends .big,[data-friends="0"] .ifnot .big')) and x.evaluate('document.scrollingElement.scrollWidth<=innerWidth'),f'{w}x{h}: playing alone, joining and making are all in sight at the one address');x.context.close()
    x=page(b,'',signed=False);x.click('#ownplay');x.wait_for_selector('#solo button');ok('solo.html' in x.url,'one press and a question is up');x.go_back();x.wait_for_selector('#front',state='visible');ok('Carry on' in x.inner_text('#ownplay') or 'today' in x.inner_text('#ownplay'),'back home')
    x.click(':is(.iffriends .less,.ifnot .big):visible');ok('make a quiz' in x.inner_text('#signin h1').lower() and x.url==B+'#make','making asks for signing in');signin(x);x.wait_for_selector('#making',state='visible');ok(x.url==B+'#make','and carries on where it was')
    x.click('#name');x.wait_for_selector('#front',state='visible');ok(x.url==B and x.locator('#out').is_visible(),'signed in at the same address')
    x.goto(B+f'quizmasters.html#{code}-{key}');x.wait_for_selector('#ylist article');x.wait_for_url(B);ok(x.locator('#tiles').is_visible(),'an older link still opens, at the one address, with the three ways in above the quizzes');x.reload();x.wait_for_selector('#ylist article');ok(x.url==B,'and after a reload')
    # Until the service has said whose quizzes there are, the page is the one that a stranger sees, and somebody can have begun to type there
    wait_=[];on=[1];x.route('**/api/me*',lambda r:wait_.append(r) if on else r.continue_());x.reload();x.wait_for_selector('#code',state='visible');x.click('#code');x.keyboard.type('BA');x.wait_for_timeout(300);on.clear();[r.continue_() for r in wait_];x.wait_for_selector('#tiles',state='visible');x.keyboard.type('DE');v=x.evaluate("()=>[document.activeElement.id,document.activeElement.value]");ok(len(wait_)>0 and v==['code2','BADE'],f'a code that somebody has begun goes on when their quizzes come: {v}')
    x.click('#out');x.wait_for_selector('#in_',state='visible');ok(x.locator('#doors').is_visible(),'signing out leaves the same page');x.context.close()
    x=page(b,f'run.html#{code}-{key}',signed=False);x.wait_for_selector('#signin',state='visible');signin(x);x.wait_for_url('**/run.html#*');ok(True,'a link to the controls comes back to them after signing in');x.context.close()
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));held=[]
    c.route('**/home.js*',lambda r:held.append(r));x.goto(B,wait_until='commit');x.wait_for_selector('#code',state='visible');x.fill('#code',code.lower());x.press('#code','Enter');x.wait_for_timeout(300);ok(x.url==B,'the page stays while its scripts are on their way')
    while not held:x.wait_for_timeout(100)
    held[0].continue_();x.wait_for_selector('#in',state='visible');ok(x.url.endswith('#'+code),'a code typed early opens the quiz');c.unroute('**/home.js*')
    y=c.new_page();y.goto(B+'#'+code,wait_until='commit');y.wait_for_selector('#in',state='visible');ok(y.locator('#front').is_hidden(),'nothing else to choose with a code in the address')
    t=page(b,'',1280,720,tv=True);t.wait_for_selector('#code',state='visible');ok(all(t.evaluate(SEEN,s) for s in ('.own .big','#code')),'a television has playing alone and the box for a code');t.context.close()
    r=page(b,f'run.html#{code}-{key}');f=r.frame_locator('#pv iframe');f.locator('#root main').wait_for();ok(f.locator('#front').is_hidden(),'the controls show what players see')
    e=page(b,f'edit.html#{code}-{key}');f=e.frame_locator('#pv iframe');f.locator('#root main').wait_for();ok(f.locator('#front').is_hidden(),'the editor shows what players see');b.close()
# The third door follows the owner's switch: Make a quiz while games with friends are off, Play with friends while they are on. OWNER is the owner's key of the local service
OWNER=os.environ.get('OWNER')
if OWNER:
    turn=lambda on:urllib.request.urlopen(urllib.request.Request(API+'/api/owner/friends',data=json.dumps({'on':on}).encode(),headers={'authorization':'Bearer '+OWNER,'content-type':'application/json'})).read()
    with sync_playwright() as pw:
        b=engine.launch(pw)
        for on in (False,True):
            turn(on);x=page(b,'',signed=False);x.wait_for_selector('#front',state='visible');x.wait_for_timeout(1500)
            ok(x.locator('.iffriends .big').first.is_visible()==on and x.locator('.ifnot .big').first.is_visible()!=on,f"games with friends {'on' if on else 'off'}: the third door says so");x.context.close()
        x=page(b,'owner.html#'+OWNER,1100,900,signed=False);x.wait_for_selector('#ft',state='visible');ok('On.' in x.inner_text('#fs'),"the owner's page shows the switch");x.click('#ft');x.wait_for_function("document.querySelector('#fs').textContent.startsWith('Off')");ok(True,'and turns it off');turn(True);b.close()
print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
