# Each short sound comes, can be heard and isn't cut off, one plays once somebody has pressed something, and none when sound is off
import os,sys;sys.path[:0]=[os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),os.path.dirname(os.path.abspath(__file__))]
from kit import *;import engine
J="()=>QZ.fx.names.map(n=>{const b=QZ.fx.of(n);if(!b)return[n,0];let p=0;for(const v of b.getChannelData(0))p=Math.max(p,Math.abs(v));return[n,+p.toFixed(3)]})"
bad=[]
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS,sheet=True);c=b.new_context(viewport={'width':390,'height':664});x=c.new_page();x.goto(B+'solo.html');x.wait_for_timeout(800);x.mouse.click(200,400);x.wait_for_timeout(1500)
    if not x.evaluate("QZ.fx('right')"):bad.append('nothing plays')
    l=x.evaluate(J);print(l)
    bad+=[f'{n}: {p}' for n,p in l if not .15<p<=1]
    x.evaluate('QZ.fx.mute(true)');x.reload();x.wait_for_timeout(800);x.mouse.click(200,400);x.wait_for_timeout(900)
    if x.evaluate("QZ.fx('wrong')"):bad.append('plays when sound is off')
    x.evaluate('QZ.fx.mute(false)');x.wait_for_timeout(1200);x.mouse.click(200,420);x.wait_for_timeout(600)
    if not x.evaluate("QZ.fx('wrong')"):bad.append('doesn’t play when sound is on again')
    b.close()
print('NOT RIGHT',bad) if bad else print('all right');sys.exit(1 if bad else 0)
