# Letting somebody into the team before the start, pressed as a finger or a remote does: at the place on the screen where the button is, on whatever lies there. The question, its two buttons and the way out for whoever asked lie under nothing, on phones of three sizes and on a television, with a call and without. Test your sound gives way meanwhile and comes back, and a finger that was on its way to it lets nobody in
# python3 maker/tests/yes.py [360x640 …]. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(1,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine
from mates import finger
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
TIME=20000
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/yes-{n}.png')
def until(x,f,t,ms=9000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,260)"))
# What of the question isn't whole and on top: its words and its buttons, at forty-five points of each
UNDER="""()=>{const o=[],e=document.getElementById('wants');if(!e||!e.offsetHeight)return['there is no question'];const t=(r,mine,what)=>{let n=0;const by=new Set();for(let i=1;i<10;i++)for(let j=1;j<6;j++){const m=document.elementFromPoint(r.left+r.width*i/10,r.top+r.height*j/6);if(!m||!mine.contains(m)){n++;by.add(m?.id||m?.closest('[id]')?.id||'nothing')}}if(n)o.push(what+': '+n+' of 45 points under '+[...by].join(', '))};
for(const b of e.querySelectorAll('button'))t(b.getBoundingClientRect(),b,b.innerText);for(const p of e.querySelectorAll('p')){const g=document.createRange();g.selectNodeContents(p);t(g.getBoundingClientRect(),e,'the words')}return o}"""
SOUND="()=>{const e=document.getElementById('scb');return!!e&&!e.hidden&&e.offsetHeight>0}"
ASKED="t=>(document.getElementById('wants')?.innerText||'').includes(t)"
def page(*l,_p=page,**k):x=_p(*l,**k);x.context.set_default_timeout(TIME);return x
def quiz(b,cams):
    code,key=newquiz(title='Quiz night',me='Gwen',cams=cams,chat=True,after=1,wait=True,between=True,intro={'on':False},interval={'on':False},prank={'on':False},rounds=[R('rnd00001','Out and about',1,[('Capital of Peru?','Lima')],show='each')]);c=page(b,f'run.html#{code}-{key}',1280,800);c.wait_for_timeout(1200);return code,c
def come(b,code,w,h,team,cams):
    x=page(b,'#'+code,w,h,signed=False);x.wait_for_selector('#tname',state='visible');x.fill('#tname',team);x.wait_for_timeout(500);finger(x,'#in');x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(2200 if cams else 700);return x
def ask(b,code,w,h,name=''):
    "Somebody else presses the team's name, and Ask them"
    x=page(b,'#'+code,w,h,signed=False);x.wait_for_selector('#tlist [data-t]',state='visible');x.wait_for_timeout(300);finger(x,'#tlist [data-t]');x.wait_for_selector('#sure .solid',state='visible');x.wait_for_timeout(700)
    if name:x.fill('#sname input',name)
    finger(x,'#sure .solid');x.wait_for_function(ASKED,arg='has been asked');return x
# Whether this page is in The Smiths' team, as it keeps it for a reload
IN="()=>{const w=document.getElementById('wants'),k='quiz-team-'+location.hash.slice(1,6);let n='';try{n=JSON.parse(localStorage.getItem(k))?.n}catch{}return n==='The Smiths'&&(!w||w.hidden)}"
def phones(b,w,h,cams):
    at=f"{w} by {h}, {'in a call' if cams else 'without a call'}: ";n=f"{w}-{'call' if cams else 'none'}-";code,c=quiz(b,cams);a=come(b,code,w,h,'The Smiths',cams);ok(a.evaluate(SOUND),at+'Test your sound is there before anybody asks')
    d=ask(b,code,w,h,'Dan');until(a,ASKED,at+'the question comes, with the name of whoever asks',arg='Dan would like to join your team');a.wait_for_timeout(1000)
    shot(a,n+'asked');shot(d,n+'asker');u=a.evaluate(UNDER);ok(not u,at+'the question and both its buttons lie under nothing',u);u=d.evaluate(UNDER);ok(not u,at+'nor does the way out for whoever asked',u)
    finger(a,'#wants .yes');until(d,IN,at+'a finger on Yes lets them in');a.wait_for_timeout(600);ok(a.evaluate(SOUND) and not a.evaluate("()=>!document.getElementById('sc').hidden"),at+'and Test your sound is back, not opened')
    # Another one, while the line about the team is still on the screen of the one who has just come
    # A press on Test your sound that lands in the moment in which the question takes its place
    a.evaluate("()=>{const r=document.getElementById('scb').getBoundingClientRect(),p=[r.left+r.width/2,r.top+r.height/2];window.LATE='';new MutationObserver((l,o)=>{const e=document.getElementById('wants');if(e&&!e.hidden&&!LATE){const m=document.querySelector('#wants .yes')||document.elementFromPoint(...p);LATE=m.innerText;m.click();o.disconnect()}}).observe(document.body,{subtree:true,childList:true,attributes:true})}")
    e=ask(b,code,w,h);until(d,ASKED,at+'both are asked about the next one',arg='would like to join your team');d.wait_for_timeout(1000);ok(a.evaluate("()=>LATE==='Yes'") and e.evaluate(ASKED,'has been asked') and not e.evaluate(IN),at+'a press at the very moment it comes lets nobody in',a.evaluate('LATE'),e.inner_text('body')[:200]);shot(d,n+'mate');u=[*a.evaluate(UNDER),*d.evaluate(UNDER)];ok(not u,at+'under nothing on either phone',u);finger(d,'#wants [data-no]');until(e,ASKED,at+'a finger on No says no',arg='said no');e.wait_for_timeout(1000)
    u=e.evaluate(UNDER);ok(not u,at+'what there is to do then lies under nothing',u);finger(e,'#wants [data-other]');until(e,"()=>{const j=document.getElementById('join');return!j.hidden&&j.offsetHeight>0}",at+'and Use another team or name goes there');finger(a,'#scb') if a.locator('#scb').is_visible() else None;until(a,"()=>!document.getElementById('sc').hidden",at+'Test your sound can be pressed afterwards')
    for x in(c,a,d,e):x.context.close()
def telly(b,cams):
    at=f"a television, {'in a call' if cams else 'without a call'}: ";code,c=quiz(b,cams);t=page(b,'#'+code,960,540,tv=True,signed=False);t.wait_for_selector('#tvway',state='visible');t.wait_for_timeout(500);t.locator('[data-w=here]').click();t.wait_for_selector('#tkeys');join(t,'The Smiths');t.wait_for_timeout(2500);d=ask(b,code,390,664,'Dan');until(t,ASKED,at+'the question comes',arg='Dan would like to join your team');t.wait_for_timeout(1000);shot(t,f"tv-{'call' if cams else 'none'}");u=t.evaluate(UNDER);ok(not u,at+'it lies under nothing',u)
    s=t.evaluate("()=>{const r=document.getElementById('strip').getBoundingClientRect();return[Math.round(r.bottom),innerHeight]}");ok(s[0]<=s[1]+1,at+'and the buttons at the foot are whole',s);on="()=>document.activeElement.matches('#wants .yes')"
    for k in('ArrowUp','ArrowUp','ArrowLeft','ArrowLeft','ArrowDown','ArrowUp','ArrowLeft'):
        if t.evaluate(on):break
        t.keyboard.press(k);t.wait_for_timeout(250)
    ok(t.evaluate(on),at+'the arrows reach Yes',t.evaluate("()=>document.activeElement.outerHTML.slice(0,120)"));t.keyboard.press('Enter');until(d,IN,at+'and OK lets them in')
    for x in(c,t,d):x.context.close()
if __name__=='__main__':
    want=[tuple(map(int,s.split('x'))) for s in sys.argv[1:]] or [(360,640),(375,553),(390,844)]
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for f,*l in [*((phones,w,h,k) for w,h in want for k in(False,True)),(telly,False),(telly,True)]:
            try:f(b,*l)
            except Exception as e:ok(False,f'{f.__name__} {l} stopped',str(e)[:500],'line',e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno)
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
