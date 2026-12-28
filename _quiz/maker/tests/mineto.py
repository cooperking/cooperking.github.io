# An answer that waits to be marked, on the phone of the one who marks it and plays: it is said to be theirs, and one press leads to it. A guest is told that the quizmaster is looking at it. When the quiz runs itself, and run by hand
# python3 maker/tests/mineto.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def until(x,f,t,ms=40000):
    try:x.wait_for_function(f,timeout=ms,polling=150);return ok(True,t)
    except Exception:return ok(False,t,x.inner_text('#root')[:200])
def phone(b,mine=None):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%mine)
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/mineto-{n}-{W}.png')
MINE="()=>document.querySelector('.mine')?.innerText.replace(/\\s+/g,' ').trim()||''";BOX=':is(#sheet,#root) input[data-r]:visible'
def marks(x,g,f,t):
    f.locator('#marks').wait_for(state='visible',timeout=15000);x.wait_for_timeout(500);shot(x,t.replace(' ','-')+'-marks');l=f.locator('#klist').inner_text();ok('avacado pear' in l and 'a pear, avacado' in l,f'{t}: one press leads to both answers',l[:200])
    for _ in range(2):f.locator('#klist .chk [data-mk="1"]').first.tap();x.wait_for_timeout(500)
    f.locator('#k-back').tap();x.wait_for_timeout(600)
    if x.locator('#ctl').is_visible():x.tap('#qm')
    until(x,"()=>/Right/.test(document.querySelector('.mine')?.innerText||'')&&!document.querySelector('.markit')",f'{t}: marked, it says so',9000);until(g,"()=>/Right/.test(document.querySelector('.mine')?.innerText||'')",f'{t}: and to the guest',9000)
def play(b,own):
    t='runs itself' if own else 'by hand';code,key=newquiz(title='Whose is it',me='Alex',cams=False,plays=True,wrote='count',how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':own,'read':1,'think':8 if own else 600,'tell':60},rounds=[R('rnd00001','Food',1,[('What is the main ingredient of guacamole?','Avocado')],show='each',rules={'now':True})])
    x=phone(b,(code,key));g=phone(b)
    if own:x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(900)
    x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.tap('#in:visible');x.wait_for_timeout(1500)
    if x.locator('#ctl').is_visible():x.tap('#qm');x.wait_for_timeout(500)
    g.goto(B+'#'+code);g.wait_for_selector('#tname',state='visible');g.wait_for_timeout(300);join(g,'Ann');ok(g.locator('#join').is_hidden(),f'{t}: Ann is in');f=x.frame_locator('#ctl iframe')
    def on():
        x.tap('#qm');f.locator('#next').wait_for();x.wait_for_timeout(700);f.locator('#next').tap();x.wait_for_timeout(700)
        if f.locator('#dlg[open]').count():f.locator('#dlg button').first.tap();x.wait_for_timeout(400)
        x.tap('#qm');x.wait_for_timeout(500)
    if own:x.tap('#auto [data-do=start]')
    else:
        for _ in range(4):
            if x.locator(BOX).count():break
            on()
    for y,v in((x,'avacado pear'),(g,'a pear, avacado')):y.wait_for_selector(BOX,timeout=60000);y.locator(BOX).first.fill(v);y.locator(BOX).first.press('Enter');y.wait_for_timeout(300);y.evaluate('document.activeElement.blur()')
    x.wait_for_timeout(900)
    if not own:on()
    if not until(x,"()=>/Avocado/.test(document.querySelector('.ans.on')?.innerText||'')&&!!document.querySelector('.mine')?.innerText.trim()",f'{t}: the answer is up'):return x.context.close(),g.context.close()
    x.wait_for_timeout(1500);m=x.evaluate(MINE);shot(x,t.replace(' ','-'))
    # Where the quiz runs itself the foot says as well how many are still to be marked, and one of them is put to whoever made it above the buttons
    if own:
        q=x.inner_text('#qm') if x.locator('#qm').is_visible() else '';ok(q.strip()=='2 to mark',f'{t}: the foot says how many are to be marked',q,m);n=g.evaluate(MINE);shot(g,t.replace(' ','-')+'-guest');ok('Yours to mark' in m and 'quizmaster' not in m,f'{t}: the one who marks is told that it is theirs',m);ok('The quizmaster is looking at it' in n and 'Mark it' not in n,f'{t}: a guest is told who looks at it',n)
        if q:x.tap('#qm');marks(x,g,f,t)
        return x.context.close(),g.context.close()
    ok('Yours to mark' in m and 'quizmaster' not in m and m.endswith('Mark it'),f'{t}: the one who marks is told that it is theirs, with a button',m);n=g.evaluate(MINE);shot(g,t.replace(' ','-')+'-guest');ok('The quizmaster is looking at it' in n and 'Mark it' not in n,f'{t}: a guest is told who looks at it',n)
    b_=x.locator('.markit')
    if b_.count():
        r=b_.bounding_box();ok(r['height']>=44 and r['x']+r['width']<=W and r['y']+r['height']<=H,f'{t}: large enough, and on the screen',r);b_.tap();marks(x,g,f,t)
    x.context.close();g.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for own in(True,False):
        try:play(b,own)
        except Exception as e:ok(False,f'{own} stopped',str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
