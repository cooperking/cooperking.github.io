# "A quick game now", from the list to the first answer: every ready-made round is offered, typed ones and games with one player up too, and the computer marks what is typed. python3 maker/tests/quick.py
import json,os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *;from room import signin
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
SHOTS=os.environ.get('SHOTS');shot=lambda x,n:SHOTS and x.screenshot(path=f'{SHOTS}/quick-{n}.png')
with sync_playwright() as pw:
    b=pw.chromium.launch(args=CAMS);x=page(b,'about:blank',390,844,signed=False);x.set_default_timeout(20000);signin(x);x.goto(B+'#make');x.wait_for_selector('[data-plan=quick]');x.click('[data-plan=quick]');x.wait_for_selector('.lib-card');x.wait_for_timeout(400);shot(x,'1-list')
    got=set(x.evaluate("()=>[...document.querySelectorAll('.lib-card')].map(e=>e.dataset.pack)"));here=os.path.dirname(os.path.abspath(__file__));want=set(re.findall(r"\{id:'(\w+)',name:",open(here+'/../site/library.js',encoding='utf-8').read().split('const packs=')[0]))
    ok(want<=got,'every ready-made round can be chosen for a quick game',want-got)
    x.click('[data-pack=riddles]');x.wait_for_selector('.lib-q');x.click('[data-add]');x.wait_for_url('**/edit.html*');x.wait_for_timeout(1500);code,key=re.search(r'#([A-Z]{5})-([\w-]+)',x.url).groups();shot(x,'2-made');o=call('GET',f'/api/quiz?code={code}',None,key)[1];z=o['quiz'];ok(z['auto']['on'] and all(not q.get('y') for q in z['rounds'][0]['q']),'riddles, which are typed, are made into a quiz that runs itself',z['auto'])
    z['rounds'][0]['q'][1:1]=[{'t':'Which town is the seaside of London?','a':'Brighton','y':'buzzer','x':{},'n':''}];ok(call('PUT',f'/api/quiz?code={code}',{'quiz':z,'rev':o['rev']},key)[0]==200,'with a buzzer question put in');x.goto('about:blank');x.goto(B+f'edit.html?at=how#{code}-{key}');x.wait_for_timeout(1500);x.wait_for_selector('[data-f="auto.think"]');shot(x,'3-played');ok('has to mark' not in x.inner_text('body') and 'have to mark' not in x.inner_text('body'),'nobody is told that somebody has to mark anything')
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
