# Somebody corrects an answer that is in, in a quiz that runs itself and goes on a moment after the last answer: from the tap on the box on it waits for them, however fast they type, and what is sent in the end is all of it. A tap without a letter holds it up only until they press something else
# python3 maker/tests/retype.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from keyboard import KEYS
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
Q=[('What is the longest river in Wales?','Towy'),('What is the capital of Wales?','Cardiff'),('Who wrote Emma?','Jane Austen'),('Which planet is the largest?','Jupiter'),('Which city has the Minster?','York')]
ON="n=>(document.querySelector('#root .q h2')?.innerText||'')===n";BOX='#sheet input[data-r]:visible'
def phone(b,mine=False):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.add_init_script(KEYS%((300,0) if KEYS.count('%d')==2 else 300));c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def play(b,two):
    s='two people' if two else 'alone';code,key=newquiz(title='Second thoughts',me='Alex',plays=True,wrote='count',cams=False,how=False,after=9,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':60,'tell':3},rounds=[R('rnd00001','Mixed',1,Q,show='each')]);said=lambda i:next((v['rnd00001'].get(str(i)) or v['rnd00001'].get(i) for v in [t.get('a',{}) for t in x.evaluate("async([c])=>[{a:JSON.parse(localStorage.getItem('quiz-answers-'+c)||'{}')}]",[code])] if 'rnd00001' in v),None)
    x=phone(b,True);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);g=None
    if two:g=phone(b);g.goto(B+'#'+code);g.wait_for_selector('#tname',state='visible');g.fill('#tname','Mia');g.evaluate('__away()');g.wait_for_timeout(400);g.tap('#in:visible',force=True);g.wait_for_timeout(900)
    x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.evaluate('__away()');x.wait_for_timeout(400);x.tap('#in:visible',force=True)
    def first(i,t):
        x.wait_for_function(ON,arg=Q[i][0],timeout=60000);x.wait_for_timeout(700)
        if g:g.wait_for_function(ON,arg=Q[i][0]);f=g.locator(BOX).first;f.tap();f.fill('Mine');f.press('Enter')
        f=x.locator(BOX).first;f.tap();x.keyboard.type(t,delay=40);x.keyboard.press('Enter');return f
    still=lambda i:x.evaluate(ON,Q[i][0])
    # Again, a letter every 60 ms, from 0.7 seconds after Enter
    f=first(0,'Bananas');x.wait_for_timeout(700);f.tap();f.press('ControlOrMeta+a');x.keyboard.type('The river Towy in the west of Wales',delay=60);ok(still(0),f'{s}: the question is still there after two seconds of typing');x.keyboard.press('Enter');x.wait_for_function(ON,arg=Q[1][0],timeout=20000);ok(said(0)=='The river Towy in the west of Wales',f'{s}: and all of it is in',said(0))
    # A tap, and then some thought
    f=first(1,'Swansea');x.wait_for_timeout(700);f.tap();x.wait_for_timeout(5000);ok(still(1),f'{s}: a tap on the box holds it as well, while they think');s_=x.evaluate("()=>document.querySelector('#sheet').innerText.replace(/\\s+/g,' ')");ok('finished' in s_,f'{s}: and I’ve finished is there',s_[:120])
    if SHOTS:x.screenshot(path=f'{SHOTS}/retype-{two}-{W}.png')
    x.locator('#fin').tap();x.wait_for_function(ON,arg=Q[2][0],timeout=20000);ok(said(1)=='Swansea',f'{s}: pressed, and it goes on with the answer as it was',said(1))
    # Nothing touched: it goes on as before
    first(2,'Jane Austen');at=time.time();x.wait_for_function(ON,arg=Q[3][0],timeout=20000);ok(time.time()-at<8,f'{s}: an answer that nobody touches again holds nothing up',round(time.time()-at,1))
    f=first(3,'Mars');x.wait_for_timeout(600);f.tap();x.wait_for_timeout(300);f.fill('Jupiter');x.evaluate('__away()');x.wait_for_function(ON,arg=Q[4][0],timeout=40000);ok(said(3)=='Jupiter',f'{s}: the keyboard put away without Enter: it goes on by itself with what is there',said(3));x.context.close();g and g.context.close()
if __name__=='__main__':
    import time
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for two in(False,True):
            try:play(b,two)
            except Exception as e:ok(False,f'{"two people" if two else "alone"} stopped',str(e)[:500])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
