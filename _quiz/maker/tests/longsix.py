# The longest question with six choices, on small phones and on a computer: every choice is in sight, or can be scrolled to with a finger. python3 maker/tests/longsix.py
from still import *;import engine
q={'t':'Which of these six long rivers of Europe flows through the greatest number of capital cities on its way from the Black Forest to the Black Sea?','a':'The Danube, which goes through four','n':'','o':['The Danube, which goes through four','The Rhine, which goes by a good many','The Volga, which is much the longest','The Elbe, which is shorter than most','The Seine, which is in one country','The Dnieper, which is far to the east']}
REACH="""()=>{const s=document.querySelector('#root .q'),l=[...document.querySelectorAll('#root .opts>*')].filter(e=>e.offsetHeight);const can=s.scrollHeight-s.clientHeight;const over=getComputedStyle(s).overflowY;const f=e=>e.getBoundingClientRect(),b=f(s);s.scrollTop=9999;const last=f(l[l.length-1]);const r={n:l.length,cls:s.className,over,can,last:Math.round(last.bottom),end:Math.round(b.bottom),h:s.clientHeight,k:s.style.getPropertyValue('--k'),size:getComputedStyle(l[0]).fontSize};s.scrollTop=0;return r}"""
bad=0
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for w,h in((375,553),(360,640),(320,568),(667,375),(390,664),(960,540)):
        s=Still(b,'Ann',w,h);s.ask(q);s.x.wait_for_timeout(700);r=s.x.evaluate(REACH);good=r['n']==6 and r['last']<=r['end']+2 and (r['can']<3 or r['over'] in('auto','scroll'));bad+=not good;print('ok ' if good else 'NO ',w,h,r,flush=True);s.shot(f'/tmp/six-{w}.png');s.close()
    b.close()
print('NOT RIGHT' if bad else 'All right')

import sys;sys.exit(bool(bad))
