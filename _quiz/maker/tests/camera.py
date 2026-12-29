# The camera's button is always there for whoever plays without one, and coming back in or changing a name offers it again. The calls use video.py, which kit.py starts
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
V="s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'}"
FIT="()=>{const s=document.querySelector('#strip'),l=[...s.children].filter(b=>!b.hidden&&b.getClientRects().length);return {w:s.scrollWidth-s.clientWidth,rows:new Set(l.map(b=>b.offsetTop)).size,l:l.map(b=>b.id+':'+Math.round(b.offsetWidth)+'x'+Math.round(b.offsetHeight)).join(' ')}}"
with sync_playwright() as p:
    b=engine.launch(p,args=CAMS);engine.needs(b,'calls')
    code,key=newquiz(title='Cameras',me='Alex',cams=True,intro={'on':False});print(code);rr=page(b,f'run.html#{code}-{key}',1100,720);rr.wait_for_timeout(1500)
    for w,h in ((390,750),(360,640),(1100,720)):
        c=b.new_context(viewport={'width':w,'height':h},permissions=['camera','microphone'],**(dict(is_mobile=True,has_touch=True) if w<900 else {}));c.set_default_timeout(12000);x=c.new_page();x.on('pageerror',lambda e:ok(False,'error '+str(e)[:200]));v=lambda s:x.evaluate(V,s)
        x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','John%d'%w);ok(v('#in2'),'with and without a camera are offered');x.click('#in2');x.wait_for_timeout(1500);n=f'{w}'
        ok(v('#cam'),'no camera on: its button is there',x.evaluate(FIT));f=x.evaluate(FIT);ok(f['w']<2 and f['rows']==1,'the buttons fit in one line',f);print('  ',f)
        x.click('#cam');x.wait_for_selector('#call',state='visible');x.wait_for_timeout(800);x.click('#call [data-c=on]:visible');x.wait_for_timeout(2500);ok(x.evaluate("document.querySelector('#cam').getAttribute('aria-label')").startswith('Your camera is on'),'and turns it on',x.evaluate("document.querySelector('#cam').getAttribute('aria-label')"));f=x.evaluate(FIT);ok(f['w']<2 and f['rows']==1,'in one line with the microphone',f);print('  ',f)
        x.click('#cam');x.wait_for_timeout(700);ok('off' in x.evaluate("document.querySelector('#cam').getAttribute('aria-label')"),'off again');x.click('#cam');x.wait_for_timeout(700)
        # Out without it, and in again
        x.evaluate("c=>localStorage.setItem('quiz-call-'+c,JSON.stringify({how:'listen'}))",code);x.reload();x.wait_for_timeout(1800);ok(v('#in') and 'camera' in x.inner_text('#in2') and v('#in2'),'coming back in offers the camera',x.inner_text('#join'))
        x.click('#jmc' if v('#jmc') else '#jc');x.wait_for_timeout(300);ok(v('#tname') and v('#in') and v('#in2'),'changing the name offers both',x.inner_text('#join'));x.fill('#tname','Jack%d'%w);x.click('#in');x.wait_for_timeout(2500);ok(x.evaluate("document.querySelector('#cam').getAttribute('aria-label')").startswith('Your camera is on'),'with a new name and the camera on');c.close()
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
