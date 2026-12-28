# Whoever made a quiz and plays too: ready-made questions are theirs to answer, however the quiz was made, and the ones they wrote count as well once they say so, before the start or from a question. A mute can be ended from their own screen
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
SEE="t=>document.querySelector('#root').innerText.includes(t)";BOX=':is(#root,#sheet) input[data-r]:visible'
def go(b,where):
    q=[{'t':'Capital of Peru?','a':'Lima','n':'','p':1,'pack':'places'},{'t':'What was our first car?','a':'Mini','n':'','p':1},{'t':'What was our first dog called?','a':'Rex','n':'','p':1}]
    code,key=newquiz(title='Playing too',me='John',cams=False,sides='people',after=1,how=False,wrote='skip',auto={'on':False,'read':2,'think':40,'tell':4},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','Us',1,[],show='each',rules={'now':True}),'q':q}])
    c=b.new_context(viewport={'width':390,'height':750},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,'error '+str(e)[:200]));x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.locator('[data-way=play]').first.click();x.wait_for_timeout(600)
    ann=page(b,'#'+code,390,700,signed=False);join(ann,'Ann');t=x.inner_text('.ways + p')+x.inner_text('#desk');ok('You wrote 2 of the 3 questions' in t and x.locator('[data-count=count]:visible').count()==1,'before the start it says which don’t count, with a button',t[:400])
    if where=='before':x.locator('[data-count=count]:visible').first.click();x.wait_for_selector('[data-count=skip]:visible');ok(True,'pressed: they count')
    x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.click('#in',force=True)
    for n,(q,a) in enumerate((('Peru','Lima'),('first car','Mini'),('first dog','Rex'))):
        own=n==1 and where=='question';x.wait_for_function(SEE,arg=q);x.wait_for_selector('#counts:visible' if own else BOX);x.wait_for_timeout(400);said='You wrote this one' in x.inner_text('body')
        ok(said==own,f'{where}: question {n+1} '+('is said to be his own' if own else 'is his to answer'),x.inner_text('#sheet')[:200])
        # What doesn't count has nothing to type in, and the button has room for its words
        if own:
            ok(x.locator('#counts').is_visible() and not x.locator(BOX).count(),'with a button to count it, and no box to type in');r=x.evaluate("()=>{const e=document.querySelector('#counts'),r=document.createRange();r.selectNodeContents(e);return[new Set([...r.getClientRects()].map(r=>Math.round(r.top))).size,e.offsetHeight]}");ok(r[0]==1 and r[1]>=44,'its words are on one line',r)
            x.click('#counts');x.wait_for_function("()=>!document.body.innerText.includes('You wrote this one')");x.wait_for_selector(BOX);ok(True,'which counts it at once, and there is the box')
        for y in (x,ann):f=y.locator(BOX).first;f.fill(a);f.press('Enter')
        x.wait_for_function("()=>/Right/.test(document.querySelector('.mine')?.innerText||'')",timeout=25000);ok(True,'and his answer is right')
    x.wait_for_function("()=>(t=>/John/.test(t)&&/Ann/.test(t)&&/3/.test(t))(document.querySelector('#root #scores')?.innerText||'')",timeout=120000);x.wait_for_timeout(2500);t=x.inner_text('#root #scores');ok(len(re.findall(r'(?<!\d)3(?!\d)',t))>=2,'both have three points at the end',t[:200]);c.close();ann.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for w in sys.argv[1:] or ['before','question']:
        try:go(b,w)
        except Exception as e:ok(False,w+' stopped: '+str(e)[:300])
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
