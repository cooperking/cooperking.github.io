# Answers with several parts, on two phones in a quiz that runs itself: a question isn't over until each part has something, I've finished is pressed, or the time is up. Every kind that has parts, or that only its writer knows is finished
import sys,os,time,json;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS')
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
z=lambda t,y,x,**k:{'t':t,'a':'','n':'','p':4,'y':y,'x':x,**k}
Q=[('sort','Cheese or dance?',{'g':[{'n':'Cheese','l':'Gouda\nManchego\nHalloumi'},{'n':'Dance','l':'Foxtrot\nRumba\nTango'}],'part':''}),
 ('either','Which came first?',{'l':[{'a':'Fax','b':'Phone'},{'a':'Fork','b':'Zip'},{'a':'Tea bag','b':'Toaster'}],'part':''}),
 ('pairs','Match them',{'l':[{'a':'France','b':'Paris'},{'a':'Peru','b':'Lima'},{'a':'Kenya','b':'Nairobi'}],'part':''}),
 ('several','Which are in Africa?',{'l':[{'t':'Kenya','r':1},{'t':'Ghana','r':1},{'t':'Peru'},{'t':'Laos'}],'say':True}),
 ('order','Smallest first',{'l':[{'t':'Mouse'},{'t':'Cat'},{'t':'Horse'},{'t':'Whale'}],'top':'','end':'','part':''})]
PART={'sort':'.y-bin','either':'.y-forks button','pairs':'.y-tray button:not([disabled])','several':'.yin button','order':'.yin button'}
root=lambda x:x.inner_text('#root')
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);only=sys.argv[1:]
    qs=[q for q in Q if not only or q[0] in only]
    code,key=newquiz(title='Parts',cams=False,sides='people',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':2,'think':16,'tell':3},rounds=[{**R('rnd00001','Several parts',1,[],show='each'),'q':[z(t,y,x) for y,t,x in qs]}])
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next')
    P=[page(b,'#'+code,390,750,signed=False) for _ in range(2)]
    for x,n in zip(P,('Ann','Bob')):join(x,n);x.set_default_timeout(45000)
    r.click('#next')
    for y,t,_ in qs:
        for x in P:x.wait_for_function("t=>document.querySelector('#root').innerText.includes(t)&&!!document.querySelector('#sheet .yin button')",arg=t)
        P[0].wait_for_timeout(500)
        for x in P:x.locator('#sheet '+PART[y]).first.click()
        if y=='order':
            for x in P:x.locator('#sheet [data-f=d]').click()
        s=time.time();P[0].wait_for_timeout(6500);ok(t in root(P[0]) and P[0].locator('#sheet .yin button').count()>0,f'{y}: one press in, and the question is still there after six seconds',root(P[0])[:120])
        ok(P[0].locator('#fin').is_visible(),f'{y}: I’ve finished can be pressed');say=P[0].inner_text('#todo')
        if y in('sort','either','pairs','several'):ok('still to do' in say,f'{y}: it says how many are left',say)
        if SHOTS:P[0].screenshot(path=f'{SHOTS}/parts-{y}.png')
        if y=='sort':
            for x in P:
                for _ in range(5):x.locator('.y-bin').first.click();x.wait_for_timeout(120)
        elif y=='either':
            for x in P:[x.locator('.y-forks li').nth(i).locator('button').first.click() for i in (1,2)]
        elif y=='pairs':
            for x in P:
                for _ in range(2):x.locator('.y-tray button:not([disabled])').first.click();x.wait_for_timeout(120)
        elif y=='several':
            for x in P:x.locator('#fin').click()
        s=time.time()
        P[0].wait_for_function("t=>!document.querySelector('#root').innerText.includes(t)||!!document.querySelector('.ans.on,.y-kyes,.y-heap,.y-yes')||!document.querySelector('#sheet .yin button')",arg=t,timeout=16000);ok(time.time()-s<(14 if y=='order' else 6),f'{y}: when both have finished it goes on at once' if y!='order' else 'order: left alone, it counts as finished',time.time()-s)
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
