# A line for the others, under the results of a quiz played any time: the box is there while the quiz has typed messages, isn't in one for children or without messages, and says so when they are turned off as somebody writes. The service is the real one, and says all of it itself. python3 maker/tests/anyline.py
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/anyline-{n}.png',full_page=True)
def put(code,key,**more):
    "Saves a quiz as its maker's page does, with these settings changed"
    o=call('GET','/api/quiz?code='+code,None,key)[1];s,a=call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],**more},'rev':o['rev']},key);assert s==200,(s,a)
def results(x):
    "Goes on to the results, past whatever is left to press"
    for _ in range(30):
        if x.locator('.n-res').count():break
        n=x.locator(':is([data-a=next],[data-a=check],[data-a=end]):visible')
        if n.count() and n.first.is_enabled():n.first.tap()
        x.wait_for_timeout(400)
    x.wait_for_selector('.n-res');return x.inner_text('.n-res')
def played(b,**more):
    "Plays a quiz of one question, made with these settings, to its results. Returns the page, the code, the key and what the service said with the results"
    code,key=newquiz(title='Any time',cams=False,rounds=[R('rnd00001','One',1,[('Capital of Peru?','Lima',['Quito','Lima'])],show='each')]);put(code,key,any={'on':True,'show':'each'},**more);told=[]
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route(re.compile(r'cooperking\.workers\.dev'),lambda r:r.abort());x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]))
    def heard(r):
        if '/api/any' in r.url and r.request.method=='POST' and (r.request.post_data_json or {}).get('op')=='done':told.append(r.json().get('results',{}).get('typed'))
    x.on('response',heard);x.goto(B+'any.html#'+code);x.wait_for_selector('#n-n');x.fill('#n-n','Ann');x.tap('#n-f .solid');x.wait_for_selector('.s-a button');x.locator('.s-a button',has_text='Lima').first.tap();results(x);return x,code,key,told
def without(x,how):
    t=results(x);shot(x,how.split()[-1]);ok(not x.locator('.n-res form').count() and 'line' not in t and 'messages' not in t and 'Ann' in t,how+': the results are there, with no box and nothing said about it',t)
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    x,code,key,told=played(b);ok(x.locator('#n-say').is_visible(),'a quiz with messages: there is a box for a line');x.fill('#n-say','Well played');x.tap('.n-res form .solid');x.wait_for_function("()=>/It’s there for everyone/.test(document.querySelector('.n-res').innerText)");ok('Well played' in x.inner_text('.n-res ol'),'and it is there for the others')
    # Its maker turns messages off while she writes another
    x.fill('#n-say','And again');put(code,key,chat=False);x.tap('.n-res form .solid');x.wait_for_timeout(1500);t=x.inner_text('.n-res');shot(x,'refused');ok('wasn’t sent, as messages are off' in t and 'didn’t get through' not in t and not x.locator('.n-res form').count(),'turned off as she writes: it says so once, and the box goes',t)
    x.reload();x.wait_for_timeout(1500);without(x,'opened again, now without messages');ok('Well played' not in x.inner_text('.n-res'),'and the line she left before isn’t shown');x.context.close()
    for how,more in [('a quiz for children',{'young':True,'chat':False}),('a quiz for children, with messages ticked',{'young':True,'chat':True})]:
        x,code,key,told=played(b,**more);ok(told==[False],how+': the service says so with the results',told);without(x,how);x.context.close()
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
