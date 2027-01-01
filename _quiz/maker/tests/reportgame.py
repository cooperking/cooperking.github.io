# Report in a game with friends: a name, and what somebody wrote. It is in More while there is something to report, it says that it goes to Griffquiz alone, and what is reported is gone from that phone at once: from the choices, the answer, what was said and the end. Nobody else's phone changes, and it can be shown again
# python3 maker/tests/reportgame.py [width height]
import os,sys,json,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/reportgame-{n}-{W}.png')
def until(x,f,t,ms=30000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.inner_text('body')[:400])
sent=[];heard=[]
def link(w):
    s=w.connect_to_server()
    def up(m):
        if isinstance(m,str) and '"report"' in m:sent.append(json.loads(m)['report'])
        s.send(m)
    def down(m):
        if isinstance(m,str) and '"reported"' in m:heard.append(json.loads(m)['reported'])
        w.send(m)
    w.on_message(up);s.on_message(down)
def phone(b,w=390,h=664,notes=False):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if notes:c.route_web_socket(re.compile('.*'),link)
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def press(x,s):x.bring_to_front();x.locator(s).first.click(force=True);x.wait_for_timeout(250)
def lie(x,t):x.bring_to_front();x.locator('#sheet .yin input').fill(t);x.wait_for_timeout(200);x.evaluate("document.querySelector('[data-f=done]').click()");x.wait_for_timeout(400)
def report(x):x.bring_to_front();x.locator('#tools').click();x.wait_for_timeout(300);x.locator('#mrep').click();x.wait_for_selector('#report[open]');x.wait_for_timeout(200)
BODY="()=>document.body.innerText"
def go(b):
    a=phone(b);a.goto(B+'friends.html');a.wait_for_timeout(700);a.fill('#name','Paul');[a.locator(q).first.evaluate('e=>e.click()') or a.wait_for_timeout(250) for q in('.fp-q label:has(input[value=bluff])','.fp-n label','#get')];a.wait_for_selector('#hold [data-f=send]');code=a.url.split('#')[1];P=[a]
    for n,x in(('Nia',phone(b,W,H,True)),('Bill',phone(b))):x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname',n);x.wait_for_timeout(200);x.keyboard.press('Enter');x.wait_for_selector('.f-wait');P.append(x)
    a,n,c=P;press(a,'[data-f=start]')
    for x in P:x.wait_for_selector('.go, #sheet .yin input');x.evaluate("document.querySelector('[data-f=next]')?.click()")
    n.wait_for_selector('#sheet .yin input');lie(a,'a rude goose');lie(c,'two tin whistles');lie(n,'a stern letter')
    for x in P:x.wait_for_selector('.y-lines button')
    report(n);l=n.locator('#report [data-n]').all_inner_texts();shot(n,'list');ok(any('rude goose' in t.lower() for t in l) and any('tin whistles' in t for t in l) and not any('stern letter' in t for t in l),'while choosing: what the others wrote can be reported, and not what one wrote oneself',l);ok(any('Paul' in t for t in l) and any('Bill' in t for t in l) and not any('Nia' in t for t in l),'and the others’ names',l);ok(not any('Paul' in t and 'goose' in t.lower() for t in l),'without saying who wrote it, as nobody knows that yet',l)
    n.locator('#report [data-n]',has_text=re.compile('rude goose',re.I)).click();n.wait_for_timeout(300);t=n.inner_text('#report');shot(n,'ask');ok('Report this answer' in t and 'It goes to Griffquiz alone. Nobody is told that it came from you.' in t and 'whoever runs' not in t,'it says where the report goes',t)
    n.locator('#report input[value=rude]').check();n.locator('#report .solid').click();until(n,"()=>/Sent\\. Thank you/.test(document.querySelector('#report').innerText)",'it is sent, and the service has it');shot(n,'sent');t=n.inner_text('#report');ok('Back to the game' in t,'and the way back is to the game',t);ok(sent and sent[-1]['k']=='words' and sent[-1]['id'].lower()=='a rude goose' and sent[-1]['why']=='rude' and heard and heard[-1].get('ok')==1,'what is sent is what was written',sent,heard)
    n.locator('#report [data-close]').click();n.wait_for_timeout(400);shot(n,'choices');t=n.inner_text('.y-lines');ok('goose' not in t.lower() and 'Hidden here' in t and 'tin whistles' in t.lower(),'it is gone from the choices at once',t);ok('goose' in c.inner_text('.y-lines').lower(),'and on the others’ phones it is as it was')
    for x,w in((n,'whistles'),(a,'whistles'),(c,'goose')):x.bring_to_front();x.locator('.y-lines button',has_text=re.compile(w)).first.click();x.wait_for_timeout(150)
    until(n,"()=>!!document.querySelector('#f-bar.told')",'the answer comes');n.wait_for_timeout(700);n.bring_to_front();shot(n,'told');t=n.evaluate(BODY);ok('goose' not in t.lower() and 'Hidden here' in t,'with the answer it is hidden too',t[:500]);ok('goose' in c.evaluate(BODY).lower(),'and to be seen elsewhere')
    n.reload();n.wait_for_selector('#in',state='visible');press(n,'#in');n.wait_for_selector('#f-bar');n.wait_for_timeout(900);t=n.evaluate(BODY);ok('goose' not in t.lower(),'and after a reload',t[:500])
    report(n);l=n.locator('#report [data-n]').all_inner_texts();ok(any('Bill: “' in t and 'whistles' in t for t in l) and not any('goose' in t.lower() for t in l),'with the answer it says who wrote what is there to report',l);ok('An answer' in n.inner_text('#report .rep-h'),'and what is hidden is in a list of its own, without its words',n.inner_text('#report'))
    n.locator('#report [data-n]',has_text='The name “Bill”').click();n.locator('#report .solid').click();until(n,"()=>/Sent\\. Thank you/.test(document.querySelector('#report').innerText)",'a name is reported as well');n.locator('#report [data-close]').click();n.wait_for_timeout(500);shot(n,'name');t=n.evaluate(BODY);ok('Bill' not in t and 'A player' in t,'and is gone from this phone',t[:500]);ok('Bill' in a.evaluate(BODY),'and nowhere else')
    a.bring_to_front();press(a,'#tools');press(a,'#f-stop');press(a,'#f-sure [data-y]');until(n,"()=>document.body.classList.contains('f-end')",'the end comes');n.bring_to_front();n.wait_for_timeout(2500);shot(n,'end');t=n.evaluate(BODY);ok('goose' not in t.lower() and 'Bill' not in t,'at the end neither the words nor the name is there',t[:700]);ok('Bill' in c.evaluate(BODY),'and the others see the end as it is')
    report(n)
    while n.locator('#report [data-show]').count():n.locator('#report [data-show]').first.click();n.wait_for_timeout(200)
    n.locator('#report [data-close]').click();n.wait_for_timeout(500);ok('Bill' in n.evaluate(BODY),'shown again, it is there again',n.evaluate(BODY)[:300])
    for x in P:x.context.close()
call('POST','/api/owner/friends',{'on':True},json.load(open('/home/claude/maker-secrets.json'))['owner']);time.sleep(1)
with sync_playwright() as pw:
    b=engine.launch(pw)
    try:go(b)
    except Exception as e:ok(False,'it stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
