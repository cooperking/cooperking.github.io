# The owner's page: what can be turned off everywhere, what quizzes use of the month and the button that lifts its limit, and the pages that broke, with answers made up in the shapes that README gives. No service and no owner's key. python3 maker/tests/owner.py
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n,**k):
    if SHOTS:x.screenshot(path=f'{SHOTS}/owner-{n}.png',**k)
now=lambda:int(time.time()*1000);FR={'on':True,'part':.2,'games':3,'today':1,'open':0,'why':'','video':{'gb':12,'days':31,'stop':800,'end':900}}
def used(n,until=None,open=None):
    "What the service says of the month (Month.owner() in worker/month.js), with so much used"
    return {'used':n,'of':350000,'warns':244999.99999999997,'stops':315000,'days':{'2026-12-27':n},'until':until,'open':open}
class Fake:
    "What the service would say: off, waiting, month, broke and none (it doesn't know these requests yet). deaf: it answers, and doesn't lift the limit"
    def __init__(s,**k):s.off={'cams':None,'chat':None,'pics':None};s.waiting=0;s.broke={'days':{},'lost':0,'list':[]};s.none=s.down=s.deaf=False;s.month=used(37800);s.sent=[];s.__dict__.update(k)
    def __call__(s,r):
        p=r.request.url.split('/api/owner/')[1];H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};say=lambda o,c=200:r.fulfill(status=c,headers=H,content_type='application/json',body=json.dumps(o))
        if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=H)
        if p=='quizzes':return say({'quizzes':[{'code':'KAZAB','title':'Boxing Day quiz','at':now()}]})
        if p=='friends':return say(FR)
        if p in('off','broke','month') and s.none:return say({'error':'no'},404)
        if p=='broke':return say(s.broke)
        if p=='month':
            if r.request.method=='POST':
                b=r.request.post_data_json;s.sent.append(b)
                if s.down:return say({'error':'x'},500)
                if not s.deaf:s.month['open']=(s.month['open'] or now()) if b['open'] else None
            return say(s.month)
        if r.request.method=='POST':
            b=r.request.post_data_json;s.sent.append(b)
            if s.down:return say({'error':'x'},500)
            for k,v in b.items():s.off[k]=now() if v else None
            s.waiting=2
        else:s.waiting=max(0,s.waiting-1)
        return say({**s.off,'waiting':s.waiting})
def opened(b,f,w=390,h=844):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900,is_mobile=w<900);c.set_default_timeout(15000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route(re.compile(r'cooperking\.workers\.dev'),lambda r:r.abort());c.route('**/api/owner/*',f);x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]));x.goto(B+'owner.html#made-up');x.wait_for_selector('#t tr');x.wait_for_timeout(500);return x
EVIL='"><img src=x onerror=window.hit=1><a href=//evil.example>press</a>'
def breaks(v):return {'days':{'2026-12-26':4,'2026-12-27':9},'lost':3,'list':[{'what':'dead','page':'run','v':'0123456789','id':'next','n':7,'days':{'2026-12-26':7},'dev':{'android chrome 143':7},'size':{},'cam':0,'keys':0},{'what':'crash','page':'index','v':v,'kind':'TypeError','at':'play.js:120:33','screen':'q/draw','n':5,'days':{'2026-12-26':1,'2026-12-27':4},'dev':{'iphone safari 18':4,'mac chrome 143':1},'size':{'390x840':4},'cam':3,'keys':1},{'what':'empty','page':EVIL,'v':EVIL,'screen':EVIL,'n':1,'days':{'2026-12-27':1},'dev':{EVIL:1},'size':{},'cam':0,'keys':0},{'what':'empty','page':'constructor','v':'0123456789','n':1,'days':{},'dev':{}},{'what':'crash','page':'edit','v':'0123456789','kind':EVIL,'at':EVIL,'n':1,'days':{},'dev':{}}]}
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);f=Fake();x=opened(b,f);v=x.evaluate("()=>new URL([...document.scripts].find(s=>/screens\\.js/.test(s.src)).src).searchParams.get('v')");r=x.evaluate("()=>[...document.querySelectorAll('#sl button')].map(b=>b.getBoundingClientRect()).map(r=>r.height>=44&&r.top>=0&&r.bottom<=innerHeight)");shot(x,'on',full_page=True)
    ok(len(r)==3 and all(r) and x.evaluate("()=>document.querySelector('#own section')?.id")=='sw','three switches come first, all in sight on a phone',r);ok('Nothing has broken in the last thirty days' in x.inner_text('#br'),'one line when nothing has broken',x.inner_text('#br'))
    # Asked once, then done
    x.tap('[data-ask=cams]');x.wait_for_timeout(200);t=x.inner_text('#sl');shot(x,'ask');ok('Turn cameras off everywhere?' in t and not f.sent,'the first press asks, and sends nothing',t);x.tap('[data-no=cams]');ok('everywhere?' not in x.inner_text('#sl') and not f.sent,'Cancel sends nothing')
    x.tap('[data-ask=cams]');x.tap('[data-yes=cams]');x.wait_for_selector('#sl .out');x.wait_for_timeout(200);t=x.inner_text('#sw');shot(x,'off');ok(f.sent==[{'cams':True}] and 'Turned off just now' in t and '2 quizzes haven’t heard yet' in t,'the second turns them off, and says how many quizzes haven’t heard',f.sent,t);x.wait_for_function("()=>/Every quiz has heard/.test(document.getElementById('wq').innerText)",timeout=20000);ok(True,'and once they have')
    f.off['cams']=now()-(3*60+5)*60000;f.down=True;x.reload();x.wait_for_selector('#sl .out');ok('for 3 hours and 5 minutes' in x.inner_text('#sl'),'opened again, it says for how long',x.inner_text('#sl'));x.tap('[data-ask=chat]');x.tap('[data-yes=chat]');x.wait_for_function("()=>/didn’t get through/.test(document.getElementById('sm').innerText)");ok('Turn typed messages off everywhere?' in x.inner_text('#sl') and x.locator('#sl .out').count()==1,'one that didn’t get through is said, and can be pressed again',x.inner_text('#sl'));f.down=False;x.tap('[data-yes=chat]');x.wait_for_function("()=>document.querySelectorAll('#sl .out').length===2");x.tap('[data-ask=cams]');ok('Turn cameras on again everywhere?' in x.inner_text('#sl'),'turning them on is asked as well');x.tap('[data-yes=cams]');x.wait_for_function("()=>document.querySelectorAll('#sl .out').length===1");ok(f.sent[-1]=={'cams':False},'and sent',f.sent[-1]);x.context.close()
    # The month: how much is used, and its limit
    def month(x):return ' '.join(x.inner_text('#mo').split())
    first="()=>document.querySelector('#own section').id"
    f=Fake();x=opened(b,f);t=month(x);ok('12% of the month’s allowance is used' in t and 'At 100% no new quiz can begin' in t and not x.locator('#mo button').count(),'the month: one line says how much is used, and there is nothing to press while there is plenty left',t);shot(x,'month',full_page=True);x.context.close()
    f=Fake(month=used(120));x=opened(b,f);ok('Less than 1% of' in month(x),'a little is less than 1%, not nothing',month(x));x.context.close()
    f=Fake(month=used(314900));x=opened(b,f);t=month(x);ok('99% of the month’s allowance is used' in t and x.locator('#mo button').all_inner_texts()==['Lift the limit'] and x.evaluate(first)=='sw','near the end the button is there, and it doesn’t say 100% before that is so',t);x.context.close()
    f=Fake(month=used(321200,'2027-01-27'));x=opened(b,f);t=month(x);shot(x,'month-full');ok('No new quiz can begin' in t and 'room again on Wednesday 27 January at the earliest' in t and 'You can lift the limit until there is room again' in t and x.evaluate(first)=='mo','used up: it comes first, and says when there is room again',t);r=x.locator('#mo button').bounding_box();ok(r['height']>=44 and r['y']+r['height']<=844,'with the button in sight on a phone',r)
    x.tap('#mo button');t=month(x);shot(x,'month-ask');ok('until there is room again' in t and 'is charged to you' in t and not f.sent,'the first press says what it may cost, and sends nothing',t);x.tap('#mo [data-m=no]');ok('No new quiz can begin' in month(x) and not f.sent,'Cancel sends nothing')
    x.tap('#mo button');x.tap('#mo [data-m=lift]');x.wait_for_function("()=>/^The limit is lifted/.test(document.getElementById('mm').innerText)");t=month(x);shot(x,'month-lifted');ok(f.sent==[{'open':True}] and 'New quizzes can begin until there is room again' in t and 'holds again by itself' in t and 'on Wednesday 27 January at the earliest' in t and '101% of' in t and 'Put the limit back' in t,'the second lifts it, and says until when, for as long as it is lifted',f.sent,t)
    x.reload();x.wait_for_selector('#mo .out');ok('The limit is lifted Since' in month(x),'also when the page is opened again',month(x));x.tap('#mo button');ok('Put the limit back? No new quiz can begin then' in month(x),'putting it back says what comes of it',month(x))
    f.down=True;x.tap('#mo [data-m=back]');x.wait_for_function("()=>/didn’t get through/.test(document.getElementById('mm').innerText)");t=month(x);ok('The limit is lifted. Try again.' in t,'one that didn’t get through says how it is',t);f.down=False;x.tap('#mo [data-m=back]');x.wait_for_function("()=>/^The limit is in place/.test(document.getElementById('mm').innerText)");ok(f.sent[-1]=={'open':False} and 'No new quiz can begin' in month(x),'and can be pressed again',f.sent[-1],month(x))
    f.deaf=True;x.tap('#mo button');x.tap('#mo [data-m=lift]');x.wait_for_function("()=>/didn’t do it/.test(document.getElementById('mm').innerText)");ok('The limit is in place. Try again.' in month(x),'a service that answers and doesn’t do it isn’t believed',month(x));x.context.close()
    f=Fake(month=used(90000,None,now()-20*864e5));x=opened(b,f);t=month(x);ok('There’s room now, so you can put it back' in t and x.locator('#mo button').inner_text()=='Put the limit back','lifted and not needed any more: it says that it can go back',t);x.context.close()
    f=Fake(month=used(321200,'2027-01-27'));x=opened(b,f,1280,800);shot(x,'month-laptop');ok(x.evaluate('document.scrollingElement.scrollWidth<=innerWidth'),'nothing is wider than a laptop');x.context.close()
    # What broke
    f=Fake(broke=breaks(v));x=opened(b,f);x.locator('#br').scroll_into_view_if_needed();t=x.inner_text('#br');shot(x,'broke',full_page=True);l=x.locator('#bl li').all_inner_texts()
    ok('The version that is out now has broken 5 times' in t and '18 times in all' in t,'it says first whether the version that is out now has broken',t[:300]);ok(l[0].startswith('5 times: Where a quiz is played') and 'play.js:120:33' in l[0] and 'now' in l[0] and l[1].startswith('7 times: The controls') and '0123456789' in l[1],'what is in it comes first, then the others, the most first, with the page and the version',l)
    ok('1 time: constructor' in t and 'native code' not in t,'a page’s name that isn’t one of ours is shown as it came',t[-600:]);ok(not x.evaluate('()=>window.hit') and not x.locator('#br :is(img,a,script)').count() and 'onerror' in t,'whatever a page says is shown as plain words, and nothing in it is a link');ok(x.evaluate('document.scrollingElement.scrollWidth<=innerWidth'),'and nothing is wider than the phone');x.context.close()
    b_=breaks(v);b_['list']=b_['list'][:2];f=Fake(broke=b_,off={'cams':now()-26*60000,'chat':None,'pics':None},waiting=3);x=opened(b,f);t=x.inner_text('#sw');ok('Off for 26 minutes' in t and '2 quizzes haven’t heard yet' in t and x.evaluate("()=>{const a=document.querySelector('#bl b').getBoundingClientRect(),b=document.querySelector('#bl span').getBoundingClientRect();return b.top>=a.bottom-1}"),'one off, two that haven’t heard, and the list under it, each line by itself',t);shot(x,'both',full_page=True);x.context.close()
    f=Fake(broke={**breaks('0000000000'),'lost':0});x=opened(b,f,1280,800);ok('Nothing has broken in the version that is out now' in x.inner_text('#br'),'or that it hasn’t',x.inner_text('#br')[:200]);shot(x,'laptop',full_page=True);x.context.close()
    # A service that doesn't know these requests yet
    f=Fake(none=True);x=opened(b,f);ok(x.locator('#sw').is_hidden() and x.locator('#br').is_hidden() and x.locator('#mo').is_hidden() and x.locator('#fr').is_visible() and x.locator('#t tr').count()==1,'before the service has them, the page is as it was');b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
