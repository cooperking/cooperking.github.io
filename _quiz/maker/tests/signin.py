# Signing in, on one device over most of a year: what is said first, codes, coming back, a browser that forgets, and making the next quiz
# python3 maker/tests/signin.py, against the service with a clock that can be moved (clocked.toml) at the address in kit.py. QUIZ_KIT: the folder with kit.py. MAILS: the file that keeps the mail. SHOTS: where to put pictures
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');PW=json.load(open('/home/claude/maker-secrets.json'))['password'];bad=[];T0=int(time.time()*1000);DAY=864e5
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/signin-{n}.png')
def see(x,s,t,has='',ms=9000):
    try:x.wait_for_function("([s,h])=>{const e=[...document.querySelectorAll(s)].find(e=>e.offsetParent);return e&&(!h||e.innerText.includes(h))}",arg=[s,has],timeout=ms);ok(True,t);return True
    except Exception:ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,300)"));shot(x,'failed');return False
def device(b,w=390,h=844):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True);c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort());x=c.new_page();x.set_default_timeout(20000);x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def day(x,n):
    "Goes to a day, for the service and this device"
    call('POST','/clock',{'at':T0+n*DAY});x.context.clock.set_system_time(T0+n*DAY)
code_=lambda to:next(re.search(r'\b(\d{6})\b',m['subject']+m['text']).group(1) for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==to)
WHO="()=>!!localStorage.getItem('quiz-who')";ivy=f'ivy{T0}@example.com'
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);ok(call('POST','/clock',{'at':T0})[0]==200,'the service has a clock that can be moved')
    # The driver that the pictures were taken with writes over the sign-in each time a page opens
    c=b.new_context();c.add_init_script("localStorage.setItem('quiz-who','x')");y=c.new_page();y.goto(B);y.evaluate("()=>localStorage.setItem('quiz-who','a real one')");y.goto(B+'home.html');y.wait_for_timeout(800);ok(y.evaluate("()=>localStorage.getItem('quiz-who')")!='a real one','a test that puts a sign-in of its own in every page signs a real person out');c.close()
    x=device(b);x.goto(B+'#make');x.wait_for_selector('#signin');see(x,'#signin .lead','what is needed is said before anything is asked','by invitation for now');see(x,'#byinv','and how to ask for one','Ask somebody who makes quizzes here');ok(x.evaluate("()=>{const r=document.querySelector('#ef .solid').getBoundingClientRect();return r.top>document.getElementById('byinv').getBoundingClientRect().bottom}"),'above the box for the address');ok(x.locator('#haspw').is_visible() and x.locator('#neither a').get_attribute('href')=='friends.html','with the password beside it, and something to do for somebody with neither');shot(x,'needs');x.evaluate('()=>{document.body.dataset.friends=1}');see(x,'#neither','which is a game with friends, where there are any','Play with friends now');shot(x,'neither')
    x.click('#haspw button');x.fill('#wp','not it');x.click('#wf .solid');see(x,'#sm','a wrong password is said at once','isn’t right');x.fill('#wp',PW);x.click('#wf .solid');see(x,'#em','then the email address');shot(x,'password');x.fill('#em',ivy);x.click('#ef .solid');see(x,'#kc','and the code');x.fill('#kc','000000');x.click('#kf .solid');see(x,'#sm','a mistyped code can be typed again','isn’t the code');x.fill('#kc',code_(ivy));x.click('#kf .solid');see(x,'#plans button','and she is straight at what to make');shot(x,'plans')
    x.locator('#plans button').first.click();x.fill('#mt','New Year');x.click('#mf .solid');x.wait_for_url('**/edit.html*');code=re.search(r'#([A-Z]{5})',x.url).group(1);ok(True,'the quiz is made')
    for n,t in [(0,'straight back to the home page'),(1,'the next morning'),(8,'after a week and a day'),(40,'after forty days'),(170,'after a hundred and seventy'),(330,'and after most of a year of now and then')]:
        day(x,n);x.goto(B);x.wait_for_timeout(500);see(x,'#ylist article',f'{t}: her quiz is there','New Year');ok(x.evaluate(WHO) and x.locator('#out').is_visible(),f'{t}: still signed in')
    # Away for longer than a sign-in lasts
    day(x,560);x.goto(B);see(x,'#ylist article','230 days without a visit: the sign-in has run out, and her quiz is still on her device','New Year');ok(not x.evaluate(WHO) and x.locator('#in_').is_visible(),'with Sign in at the top');shot(x,'device');x.goto(B+f"edit.html#{code}-{x.evaluate('()=>JSON.parse(localStorage.getItem(`quiz-maker-mine`))[0].key')}");see(x,'#rounds,#main,#main h1','and it opens');ok('edit.html' in x.url,'without being sent to sign in',x.url)
    x.goto(B+'#make');see(x,'#plans button','the next one can be made without a code');x.locator('#plans button').first.click();x.fill('#mt','The next one');x.click('#mf .solid');x.wait_for_url('**/edit.html*');ok(True,'and is')
    # A browser that clears what pages keep, as Safari does after seven days of use without a visit
    x.goto(B);x.evaluate("()=>{localStorage.clear();sessionStorage.clear()}");x.goto(B+'#signin');x.fill('#em',ivy);x.click('#ef .solid');see(x,'#kc','with everything cleared away, a code');x.fill('#kc',code_(ivy));x.click('#kf .solid');see(x,'#ylist','brings back what was on her account','New Year');shot(x,'back')
    # Somebody who came by a link to pass on, and adds an address on the same device
    who=x.evaluate("()=>localStorage.getItem('quiz-who')");link=call('POST','/api/invite',{'page':B},who)[1]['link'];g=device(b);g.context.clock.set_system_time(T0+560*DAY);g.goto(link);see(g,'#out','a link signs somebody in');g.goto('about:blank');g.goto(B+'#make');see(g,'#plans button','and they can make a quiz');g.locator('#plans button').first.click();g.fill('#mt','Made by link');g.click('#mf .solid');g.wait_for_url('**/edit.html*');g.goto(B);see(g,'#ylist article','with a quiz of their own','Made by link')
    kim=f'kim{T0}@example.com';g.click('#addem');g.fill('#em',kim);g.click('#ef .solid');see(g,'#kc','and then with an address');g.fill('#kc',code_(kim));g.click('#kf .solid');see(g,'#ylist article','the quiz is there','Made by link');me=call('GET','/api/me',None,g.evaluate("()=>localStorage.getItem('quiz-who')"))[1];ok(me['email']==kim and [q['title'] for q in me['quizzes']]==['Made by link'],'under the address',me);ok(call('POST','/api/signin',{'invite':link.split('#in=')[1]})[0]==403,'they are the same person for the service: the link opens nowhere any more');g.context.close()
    # More codes than there are
    z=device(b);z.context.clock.set_system_time(T0+560*DAY);z.goto(B+'#signin');owen=f'owen{T0}@example.com'
    # He is known already, as somebody has asked him to write a round, so what he meets is the limit by the hour
    c,k=newquiz(title='His round');ok(call('POST',f'/api/masters?code={c}',{'op':'add','n':'Owen','email':owen},k)[0]==200,'somebody has asked him to write a round')
    for i in range(6):
        z.fill('#em',owen);z.click('#ef .solid')
        if i<5:see(z,'#kc',f'code {i+1}');z.click('#again');z.wait_for_timeout(100)
    see(z,'#sm','no more this hour','That’s all the codes');t=z.inner_text('#sm');ok('last one still works' in t and re.search(r'another at \d+(\.\d\d)?(am|pm)',t) and z.locator('#kc').is_visible(),'at the limit it says when there can be another, and the last one is still taken',t);shot(z,'limit');z.fill('#kc',code_(owen));z.click('#kf .solid');z.wait_for_function(WHO);ok(True,'and works')
    b.close()
call('POST','/clock',{'at':int(time.time()*1000)});print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
