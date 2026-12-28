# Three small things for whoever made the quiz, plays, and marks the answers, on a phone: Start the quiz is the one button that calls on the page that waits; with the controls open Back to the quiz has room for its words; and the last page says that it is they who mark what has only a guess
# python3 maker/tests/onlyone.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
LOOK="s=>{const e=document.querySelector(s);if(!e||!e.offsetWidth)return null;const c=getComputedStyle(e),r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect(),b=e.getBoundingClientRect();return{bg:c.backgroundColor,c:c.color,h:Math.round(b.height),size:parseFloat(c.fontSize),side:Math.round(Math.min(t.left-b.left,b.right-t.right)),t:e.innerText}}"
def phone(b,mine=False):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/onlyone-{n}-{W}.png')
def play(b):
    code,key=newquiz(title='Only one',me='Alex',plays=True,wrote='count',cams=False,how=False,after=2,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':30,'tell':2},rounds=[R('rnd00001','Riddles of the world and its towns',1,[('Which large animal with two tusks lies about on the ice of the north?','A grey walrus in the Arctic'),('What is the capital of Wales?','Cardiff')],late=True),R('rnd00002','Rivers',2,[('What is the longest river in Wales?','Towy')],show='each')])
    x=phone(b,True);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(900);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(300);x.tap('#in:visible',force=True);x.wait_for_selector('#auto [data-do=start]');x.wait_for_timeout(1500)
    s,t=x.evaluate(LOOK,'#auto [data-do=start]'),x.evaluate(LOOK,'#scb');shot(x,'waits');ok(s and t and t['bg']=='rgb(28, 20, 32)' and t['c']=='rgb(255, 255, 255)' and s['bg']!=t['bg'] and t['size']<=s['size'] and t['h']>=44,'Start the quiz calls, and Test your sound is there beside it',s,t)
    g=phone(b);g.goto(B+'#'+code);g.wait_for_selector('#tname',state='visible');g.fill('#tname','Mia');g.wait_for_timeout(300);g.tap('#in:visible',force=True);g.wait_for_timeout(1500);t=g.evaluate(LOOK,'#scb');ok(t and t['bg']!='rgb(28, 20, 32)','a guest, who has nothing to start, has it as before',t)
    x.tap('#auto [data-do=start]')
    def on(js,n=14):
        for _ in range(n):
            if x.evaluate(js):x.wait_for_timeout(500);return
            if x.locator('#auto [data-do=skip]').is_visible():x.tap('#auto [data-do=skip]')
            x.wait_for_timeout(1300)
        raise Exception('not there: '+js+' at '+x.evaluate("()=>document.querySelector('#root').innerText.slice(0,120)"))
    on("()=>!!document.querySelector(':is(#sheet,#root) input[data-r]')?.offsetParent");f=x.locator(':is(#sheet,#root) input[data-r]:visible').first;f.tap();f.fill('A walrus');f.press('Enter');x.wait_for_timeout(600);x.evaluate('document.activeElement.blur()')
    on("()=>/longest river/.test(document.querySelector('#root').innerText)");x.tap('#auto [data-do=places]');x.wait_for_timeout(1200);x.evaluate("()=>{const e=document.querySelector('#cb');e.innerHTML='Look back<span>: Riddles of the world</span>';e.hidden=false;dispatchEvent(new Event('resize'))}");x.wait_for_timeout(500);q=x.evaluate(LOOK,'#qm');shot(x,'controls');ok(q and q['t']=='Back to the quiz' and q['side']>=8,'with the controls open Back to the quiz has room for its words',q);x.tap('#qm');x.wait_for_timeout(500)
    on("()=>/Final leaderboard/.test(document.querySelector('#root').innerText)",24);x.wait_for_timeout(1500);w=lambda p:p.evaluate("()=>document.querySelector('.between')?.innerText.replace(/\\s+/g,' ')||''");shot(x,'end')
    ok('until you mark it' in w(x),'whoever marks them is told so on the last page',w(x) or x.evaluate("()=>document.querySelector('#root').innerText.slice(0,200)"));ok('until the quizmaster looks' in w(g),'and a guest as before',w(g));x.context.close();g.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        try:play(b)
        except Exception as e:ok(False,'stopped',str(e)[:500])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
