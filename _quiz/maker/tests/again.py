# Whoever runs a quiz, on the controls and on one phone: starting it again, not going back out of it, and each screen from its top. python3 maker/tests/again.py [part of a name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS');only=sys.argv[1] if len(sys.argv)>1 else ''
def ok(v,t,*m):print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True);v or bad.append(t)
Z=dict(title='Again',cams=False,sides='teams',after=2,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[R('rnd00001','Read out',0,[('Largest planet?','Jupiter'),('Nearest the sun?','Mercury')]),R('rnd00002','One by one',5,[('Capital of France?','Paris'),('Capital of Italy?','Rome')],show='each')])
def controls(b,w=1280,h=720,**k):
    code,key=newquiz(**{**Z,**k});r=page(b,f'run.html#{code}-{key}',w,h);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.set_default_timeout(12000);r.wait_for_selector('#next:not([disabled])');return r,code
def press(r,i='next'):
    r.wait_for_timeout(480);r.click('#'+i);r.wait_for_timeout(250)
    if i=='next' and r.locator('#dlg').is_visible():r.click('#dlg #no');r.wait_for_timeout(250)
def goto(r,t):
    press(r,'jump');r.locator('#glist button',has_text=t).first.click();r.wait_for_timeout(300)
    if r.locator('#yes').is_visible():r.click('#yes')
    r.wait_for_function("t=>document.getElementById('now').innerText.includes(t.replace(/^\\d+\\. /,''))",arg=t);r.wait_for_timeout(300)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/again-{n}.png')
who=lambda r:r.locator('.ways [aria-pressed=true]').inner_text()
def again(b):
    "Whoever ran it before runs it after it has been started again, whatever the quiz was made with"
    for way,name,auto in (('me','I do',{'on':True,'read':3,'think':8,'tell':3}),('self','It runs itself',{'on':False})):
        r,_=controls(b,auto=auto);r.click(f'[data-way={way}]');r.wait_for_timeout(300);press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");itself=lambda:r.locator('#self').is_visible();ok(itself()==(way=='self'),f'{name}: so it is, at the start')
        if way=='self':r.click('#pause');r.wait_for_function("()=>/Carry on/.test(document.getElementById('pause').innerText)")
        goto(r,'2. One by one');press(r,'jump');r.click('#g-again');r.click('#yes');r.wait_for_function("()=>/Holding page/.test(document.getElementById('now').innerText)");r.wait_for_timeout(400);shot(r,way+'-hold')
        ok(who(r)==name,f'{name}: still chosen once the quiz is started again',who(r));press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)");r.wait_for_timeout(600);shot(r,way+'-started')
        ok(itself()==(way=='self'),f'{name}: and so it goes',r.inner_text('#bar').replace('\n',' '))
        if way=='self':ok('Pause' in r.inner_text('#pause') and 'Goes on' in r.inner_text('#when'),'not paused, though it was before',r.inner_text('#self'))
        else:r.wait_for_timeout(9000);ok('Read out' in r.inner_text('#now') and r.locator('#extra').inner_text()=='Show questions','nothing goes on by itself',r.inner_text('#now'))
        r.context.close()
root=lambda p:p.inner_text('#root').replace('\n',' ')
def stays(b):
    "Back, when somebody runs the quiz by hand: from the questions of the first round to its title, and never out of the quiz"
    r,code=controls(b);p=page(b,'#'+code,390,664);join(p,'Ann');press(r);r.wait_for_function("()=>/Read out/.test(document.getElementById('now').innerText)")
    ok(r.is_disabled('#prev'),'on the first screen Back is switched off');b0=r.locator('#prev').bounding_box();r.keyboard.press('ArrowLeft');r.wait_for_timeout(500);ok('Read out' in r.inner_text('#now'),'and its key does nothing',r.inner_text('#now'))
    press(r,'extra');p.wait_for_function("()=>/Largest planet/.test(document.getElementById('root').innerText)");i=p.locator(':is(#sheet,#root) input[data-r]:visible').first;i.fill('Jupiter');p.wait_for_timeout(900);ok(not r.is_disabled('#prev') and r.locator('#prev').bounding_box()==b0,'with the questions shown there is somewhere to go back to, and the button hasn’t moved')
    press(r,'prev');r.wait_for_timeout(500);shot(r,'stays');shot(p,'stays-player');ok('Read out' in r.inner_text('#now') and 'Largest planet' not in root(p) and 'Read out' in root(p),'Back takes them off, and leaves the name of the round',r.inner_text('#now'),root(p));i=p.locator(':is(#sheet,#root) input[data-r]:visible').first
    ok(i.input_value()=='Jupiter' and i.is_enabled() and 'can answer now' in r.inner_text('#phase'),'what Ann typed is there, and she can still answer',r.inner_text('#phase'));ok(r.is_disabled('#prev'),'and Back is switched off again')
    goto(r,'Holding page');ok('Start the quiz' in r.inner_text('#next'),'Go to… still leads to the holding page');r.context.close();p.context.close()
def top(b):
    "What comes after the table of scores begins at its top, wherever the page before the table had been moved to"
    r,_=controls(b,390,664);press(r);goto(r,'Answers: Read out');r.evaluate("()=>{const d=document.getElementById('desk');d.scrollTop=1e5}");y=r.evaluate("()=>document.getElementById('desk').scrollTop");ok(y>60,'the answers are longer than the screen, and have been moved',y)
    goto(r,'Final scores');ok(r.locator('#grid').is_visible(),'the table of scores');press(r);r.wait_for_function("()=>!document.getElementById('desk').hidden");r.wait_for_timeout(300);shot(r,'top');y=r.evaluate("()=>document.getElementById('desk').scrollTop");ok(y==0,'what comes after it is at its top',y);r.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in [(k,v) for k,v in list(globals().items()) if k in('again','stays','top') and only in k]:
            try:f(b)
            except Exception as e:ok(False,n+' stopped',str(e)[:600])
        b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
