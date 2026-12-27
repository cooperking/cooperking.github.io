# Somebody who is still typing when the quiz goes on: none of it lands in the next question's box, on a laptop, where that box has the cursor by itself, or on a phone. A moment after the last letter the laptop has the cursor in the new box
# python3 maker/tests/spill.py
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
Q=[('What is the longest river in Wales?','Towy'),('Which planet is the largest?','Jupiter'),('Who wrote Emma?','Jane Austen')]
BOX="()=>{const i=[...document.querySelectorAll(':is(#sheet,#root) input[data-r]')].find(e=>e.offsetParent);return i?{q:+i.dataset.q,v:i.value,on:document.activeElement===i}:null}"
def play(b,name,ctx):
    code,key=newquiz(title='Still typing',me='Alex',cams=False,plays=True,wrote='count',how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':8,'tell':2},rounds=[R('rnd00001','Three',1,Q,show='each')])
    c=b.new_context(**ctx);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.click('#in:visible',force=True)
    x.wait_for_function("()=>/river/.test(document.querySelector('#root').innerText)",timeout=60000);x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible');x.wait_for_timeout(300);x.locator(':is(#sheet,#root) input[data-r]:visible').first.click()
    # Letters go on, one every 150 ms, until two seconds into the next question
    t=None;n=0;seen=''
    while n<400:
        x.keyboard.type('abcdefghij'[n%10]);n+=1;x.wait_for_timeout(130);s=x.evaluate(BOX)
        if s and s['q']==1:
            t=t or n;seen=seen or s['v']
            if n-t>=14:break
    ok(t,f'{name}: the quiz went on to the next question');ok(not seen,f'{name}: nothing of it is in the next box',seen);x.wait_for_timeout(1300);s=x.evaluate(BOX);ok(s and s['q']==1 and not s['v'],f'{name}: nor a moment later',s)
    if name=='laptop':ok(s and s['on'],'laptop: and now the cursor is in it',s);x.keyboard.type('Jupiter')
    else:x.locator(':is(#sheet,#root) input[data-r]:visible').first.click();x.keyboard.type('Jupiter')
    x.wait_for_timeout(300);s=x.evaluate(BOX);ok(s and s['q']==1 and s['v']=='Jupiter',f'{name}: the next answer is whole',s);c.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for name,ctx in(('laptop',dict(viewport={'width':1280,'height':720})),('phone',dict(viewport={'width':390,'height':664},is_mobile=True,has_touch=True))):
        try:play(b,name,ctx)
        except Exception as e:ok(False,f'{name} stopped',str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
