# Two phones that answer for one team: when somebody else has just put a thing where it goes and the next one is asked, a press that was meant for the one before does nothing; and each does half of an answer, and both see the whole. python3 maker/tests/partner.py
from still import *;from family import Family,Person,clean,flat;import mates,sys
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
z=lambda y,t,x,**k:{'t':t,'a':'','n':'','p':4,'y':y,'x':x,**k};J=lambda v:json.dumps(v,ensure_ascii=False)
SORT=z('sort','Fruit or clothes?',{'g':[{'n':'Fruit','l':'Apple\nPear\nPlum'},{'n':'Clothes','l':'Hat\nSock\nScarf'}],'part':''});PAIRS=z('pairs','Match each country to its capital.',{'l':[{'a':'France','b':'Paris'},{'a':'Italy','b':'Rome'},{'a':'Japan','b':'Tokyo'},{'a':'Peru','b':'Lima'}],'part':''})
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);s=Still(b,'Ann');last=lambda:next((m['ans']['t'] for m in reversed(s.sent) if 'ans' in m),'')
    s.ask(SORT);s.x.wait_for_selector('.yin .y-kcard b');now=s.x.inner_text('.yin .y-kcard b');s.sent.clear();s.said(J([[now,'Fruit']]));s.x.locator('.yin .y-bin').last.click();s.x.wait_for_timeout(300)
    ok(not last(),'sort: a press just after a partner’s goes nowhere',last());s.x.wait_for_timeout(700);n=s.x.inner_text('.yin .y-kcard b');s.x.locator('.yin .y-bin').last.click();s.x.wait_for_timeout(900);ok(n!=now and n in last() and now in last(),'and the next one puts the next thing in, beside the partner’s',last())
    s.ask(PAIRS);s.x.wait_for_selector('.yin .y-slot');s.sent.clear();s.said(J([['France','Paris']]));s.x.locator('.yin .y-tray button:not([disabled])').first.click();s.x.wait_for_timeout(300);ok(not last(),'pairs: a press just after a partner’s goes nowhere',last())
    s.x.wait_for_timeout(700);s.x.locator('.yin .y-tray button:not([disabled])').first.click();s.x.wait_for_timeout(900);ok('Paris' in last() and 'Italy' in last(),'and the next one goes with the next thing',last());s.close();b.close()
    K=[SORT,PAIRS];f=Family(pw,K,[('Reds','nothing','phone')],sides='teams',auto={'on':True,'read':3,'think':20,'tell':4});a=f.p[0];x=page(f.b,'#'+f.code,375,600,signed=False);mates.join(x,'Reds');x.set_default_timeout(9000);c=Person(x,'Reds2','nothing');f.start()
    for q in clean(f.b,K):
        for p in (a,c):
            p.x.wait_for_function("t=>document.querySelector('#root .q h2')?.innerText.replace(/\\s+/g,' ').includes(t)&&!!document.querySelector('#sheet .yin')",arg=flat(q['t']),timeout=60000)
        a.x.wait_for_timeout(600);l,m=a.plan(q),c.plan(q);h=len(l)//2
        for g in l[:h]:g();a.x.wait_for_timeout(150)
        a.x.wait_for_timeout(1000)
        for g in m[h:]:g();a.x.wait_for_timeout(150)
        for p in (a,c):
            p.x.wait_for_function("()=>document.querySelector('#root .mine')",timeout=60000);p.x.wait_for_timeout(400);t=p.x.inner_text('#root .mine');ok('All' in t and 'right' in t,f'{q["y"]}: half from each phone is a whole answer on {p.n}',t)
    ok(not f.trouble,'no errors',f.trouble);f.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
