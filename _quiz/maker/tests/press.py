# The page moves between a finger's going down and the end of its press, as it does when a phone's keyboard comes or goes: the press counts for the button that the finger went down on, and never for one that has slid under it. Joining with the camera was once joining without it that way
# python3 maker/tests/press.py
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# As soon as a finger is down, what is in place moves by so much
MOVE="([place,by])=>{addEventListener('pointerdown',()=>{document.querySelector(place).style.transform=`translateY(${by}px)`},{capture:true,once:true})}"
SEE="()=>({join:!document.querySelector('#join').hidden,cams:document.body.classList.contains('cams'),how:(k=>k&&JSON.parse(localStorage.getItem(k)).how||'')(Object.keys(localStorage).find(k=>/^quiz-call-/.test(k))),bar:document.querySelector('#auto').innerText.replace(/\\s+/g,' '),paused:!!document.querySelector('#clock.halt')})"
AT="s=>{const b=[...document.querySelectorAll(s)].find(e=>e.offsetParent).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]}"
def phone(b,mine=None):
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);code,key=newquiz(title='Moving',me='Alex',cams=True,plays=True,wrote='count',how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy')],show='each')])
    for name,to in(('the other button comes under it','#in2'),('nothing is under it any more',None)):
        x=phone(b);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(700);x.fill('#tname','Ann'if to else'Bob');x.wait_for_timeout(500);p=x.evaluate(AT,'#in');x.evaluate(MOVE,['#join',p[1]-x.evaluate(AT,to)[1] if to else 2000]);x.touchscreen.tap(*p);x.wait_for_timeout(2500);s=x.evaluate(SEE);ok(not s['join'] and s['how']=='on',f'Join with your camera is pressed, and {name}: it is with the camera',s);x.context.close()
    x=phone(b);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(700);x.fill('#tname','Cat');x.wait_for_timeout(500);p=x.evaluate(AT,'#jt');x.evaluate(MOVE,['#join',p[1]-x.evaluate(AT,'#in2')[1]]);x.touchscreen.tap(*p);x.wait_for_timeout(1500);s=x.evaluate(SEE);ok(s['join'] and not s['how'],'a button that slides under a finger on the heading isn’t pressed',s);x.evaluate("()=>{document.querySelector('#join').style.transform=''}");x.wait_for_timeout(300);x.tap('#in2:visible');x.wait_for_timeout(1500);ok(not x.evaluate(SEE)['join'],'and pressed by itself it is, once');x.context.close()
    # A press that just misses a button is given to it by a phone. Here the button comes the few pixels to the finger, which is the same to the page
    def beside(name):x=phone(b);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(700);x.fill('#tname',name);x.wait_for_timeout(500);return x
    x=beside('Dan');p=x.evaluate("()=>{const b=document.querySelector('#in').getBoundingClientRect();return[b.left+b.width/2,b.top-8]}");ok(x.evaluate("p=>!document.elementFromPoint(...p).closest('button,a[href],input,label')",p),'eight pixels above Join with your camera there is nothing to press');x.evaluate(MOVE,['#join',-14]);x.touchscreen.tap(*p);x.wait_for_timeout(2500);s=x.evaluate(SEE);ok(not s['join'] and s['how']=='on','a finger that comes down eight pixels beside it still presses it',s);x.context.close()
    # Between the two, and the page moves: neither may be meant
    x=beside('Eve');p=x.evaluate("()=>{const a=document.querySelector('#in').getBoundingClientRect(),b=document.querySelector('#in2').getBoundingClientRect();return[a.left+a.width/2,a.bottom+3,b.top-a.bottom]}");ok(x.evaluate("([x,y])=>!document.elementFromPoint(x,y).closest('button,a[href],input,label')",p[:2]),'between the two buttons there is nothing to press',p);x.evaluate("()=>{window.HIT=[];addEventListener('pointerdown',e=>HIT.push('down on '+(e.target.closest('button')?.id||'none')),true);for(const i of['in','in2'])document.getElementById(i).addEventListener('click',()=>HIT.push(i))}");x.evaluate(MOVE,['#join',-(p[2]+10)]);x.touchscreen.tap(p[0],p[1]);x.wait_for_timeout(2000);h=x.evaluate('()=>HIT');print('    ',h,flush=True);ok('in2' not in h and (h[1:]==[] or h[0]=='down on in' and h[1:]==['in']),'a finger between the two never presses the lower one as it comes up: nothing, or the one that the browser took it to be on when it came down',h);x.context.close()
    # In the quiz, for whoever runs it
    x=phone(b,1);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(700);x.fill('#tname','Alex');x.wait_for_timeout(500);x.tap('#in2:visible');x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=60000);x.wait_for_timeout(1500);q=x.inner_text('#root h2');p=x.evaluate(AT,'#auto [data-do=pause]');n=x.evaluate(AT,'#auto [data-do=skip]')
    x.evaluate("by=>{addEventListener('pointerdown',()=>{document.querySelector('#auto').style.transform=`translateX(${by}px)`},{capture:true,once:true})}",p[0]-n[0]);x.touchscreen.tap(*p);x.wait_for_timeout(1200);s=x.evaluate(SEE);ok(s['paused'] and x.inner_text('#root h2')==q,'Pause is pressed and Next comes under it: it is paused, on the same question',s)
    x.evaluate("()=>{document.querySelector('#auto').style.transform=''}");x.wait_for_timeout(300);x.tap('#auto [data-do=pause]');x.wait_for_timeout(1000);ok(not x.evaluate(SEE)['paused'],'and a press where nothing moves is as ever');b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
