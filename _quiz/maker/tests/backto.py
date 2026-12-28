# Back, in a quiz that runs itself, to a question that everybody has answered: it stays, so that it can be looked at and changed, until a new answer has come, its time is up, or Next. One person, and two
# python3 maker/tests/backto.py
import os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
Q=[('What is the longest river in Wales?','Towy'),('What is the capital of Wales?','Cardiff'),('Who wrote Emma?','Jane Austen'),('Which planet is the largest?','Jupiter')];ON="t=>(document.querySelector('#root .q h2')?.innerText||'')===t";BOX='#sheet input[data-r]:visible'
def phone(b,mine=False):
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def play(b,two):
    s='two people' if two else 'alone';code,key=newquiz(title='Back',me='Alex',plays=True,wrote='count',cams=False,how=False,after=9,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':25,'tell':3},rounds=[R('rnd00001','Mixed',1,Q,show='each')]);g=None
    x=phone(b,True);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500)
    if two:g=phone(b);g.goto(B+'#'+code);g.wait_for_selector('#tname',state='visible');g.fill('#tname','Mia');g.wait_for_timeout(300);g.tap('#in:visible',force=True);g.wait_for_timeout(900)
    x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(300);x.tap('#in:visible',force=True)
    def on(i,ms=20000):x.wait_for_function(ON,arg=Q[i][0],timeout=ms)
    def answers(p,i,t):p.wait_for_function(ON,arg=Q[i][0],timeout=40000);p.wait_for_timeout(600);f=p.locator(BOX).first;f.tap();f.fill(t);f.press('Enter')
    for i in(0,1):
        if g:answers(g,i,'Mine')
        answers(x,i,Q[i][1])
    on(2);x.wait_for_timeout(900)
    # Somebody else has half a word in the next question. It is handed in as the screen changes, and is no answer to the one that comes
    if g:g.wait_for_function(ON,arg=Q[2][0],timeout=20000);g.locator(BOX).first.tap();g.keyboard.type('Jan',delay=60);g.wait_for_timeout(300)
    at=lambda:x.evaluate("()=>document.querySelector('#root .q h2')?.innerText||''")
    x.tap('#auto [data-do=prev]');on(1);x.wait_for_timeout(6000);ok(at()==Q[1][0],f'{s}: six seconds after Back the question is still there',at());answers(x,1,'Swansea');t=time.time();on(2,12000);ok(time.time()-t<9,f'{s}: once it has been answered again it goes on soon',round(time.time()-t,1))
    x.wait_for_timeout(900);x.tap('#auto [data-do=prev]');on(1);x.wait_for_timeout(1500);x.tap('#auto [data-do=prev]');on(0);x.wait_for_timeout(5000);ok(at()==Q[0][0],f'{s}: Back twice, and the one before stays as well',at());x.tap('#auto [data-do=skip]');t=time.time();on(1,4000);ok(time.time()-t<2,f'{s}: Next goes on at once',round(time.time()-t,1));on(2,12000);ok(True,f'{s}: and what has been answered goes by as before')
    if g:answers(g,2,'Mine')
    answers(x,2,'Jane Austen');t=time.time();on(3,12000);ok(time.time()-t<9,f'{s}: a new question goes on once everybody has answered',round(time.time()-t,1));x.context.close();g and g.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for two in(False,True):
            try:play(b,two)
            except Exception as e:ok(False,f'{"two people" if two else "alone"} stopped',str(e)[:400])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
