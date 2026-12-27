# Who is here, coming late and leaving: a quiz that runs itself, played on phones, a laptop and a television, with no cameras and then with one
# python3 maker/tests/here.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/here-{n}.png')
def until(x,f,t,s=60):
    try:x.wait_for_function(f,timeout=s*1000);return True
    except Exception:ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,300)"));shot(x,'failed');return False
BOX=':is(#root,#sheet) input[data-r]:visible'
who=lambda x:re.sub(r'\s+',' ',x.inner_text('#herenow'))
def answer(x,t):f=x.locator(BOX).first;f.fill(t);f.press('Enter')
def tv(b,code):
    x=page(b,'#'+code,1280,720,tv=True,signed=False);x.wait_for_selector('#tvway',state='visible');x.locator('[data-w=here]').click();x.wait_for_selector('#tkeys');join(x,'Bet');return x
QS=[R('rnd00001','Food and drink',1,[('What fruit is guacamole made from?','Avocado'),('Main ingredient of hummus?','Chickpeas')],show='each',rules={'now':True}),R('rnd00002','The family',2,[('What was Grandpa’s first car?','Morris Minor'),('What is this dog called?','Rex'),('Where did they go on honeymoon?','Tenby'),('Bet’s maiden name?','Pugh')],show='each')]
def evening(b,late):
    code,key=newquiz(title='New Year',me='Ivy',cams=True,after=5,how=False,intro={'on':False},interval={'on':False},win={'on':False},auto={'on':True,'read':2,'think':14,'tell':3},latecomers=late,rounds=QS);state=lambda:call('GET','/api/quiz?code='+code,None,key)[1]['sync']
    c=page(b,f'run.html#{code}-{key}',1280,800);c.wait_for_timeout(500);c.locator('[data-way=self]:visible').first.click();ivy=page(b,'#'+code,390,844,signed=False);join(ivy,'Ivy');kit=page(b,'#'+code,360,640,signed=False);join(kit,'Kit');bet=tv(b,code);lap=page(b,'#'+code,1280,800,signed=False);join(lap,'Owen');c.click('#next')
    until(ivy,"()=>/guacamole/.test(document.querySelector('#root').innerText)&&document.querySelector('#sheet input[data-r]')",'the first question');ivy.wait_for_timeout(600)
    for x,n in((ivy,'Ivy'),(kit,'Kit'),(bet,'Bet'),(lap,'Owen')):t=who(x);ok(all(m in t for m in('Ivy','Kit','Bet','Owen')) and f'{n} (you)' in t,f'{n} sees everybody in one row, and herself or himself first',t);ok(x.locator('#herenow').bounding_box()['height']<=56 and not x.locator('.face').count(),'which is slim, with no grey boxes');shot(x,n.lower())
    for x in(ivy,kit,lap):answer(x,'avocado')
    if late=='avg':
        kit.click('#tools');kit.click('#mleave');kit.wait_for_timeout(300);ok('stay' in kit.inner_text('#sure') and 'results' in kit.inner_text('#sure'),'Leave says that the points stay, and where the results will be',kit.inner_text('#sure'));shot(kit,'leave');kit.click('#sure [data-k=no]');ok(kit.locator(BOX).count()==1,'Stay stays');kit.click('#tools');kit.click('#mleave');kit.click('#sure [data-k=go]');kit.wait_for_selector('#byebye');ok('Goodbye, Kit' in kit.inner_text('#byebye'),'and Leave says goodbye');shot(kit,'bye');until(ivy,"()=>/Kit has gone. Goodbye!/.test(document.body.innerText)",'the others hear it',5);ivy.wait_for_timeout(900);ok('Kit' not in who(ivy),'and he isn’t in the row any more',who(ivy))
        t=time.time();bet.keyboard.type('avocado',delay=300);bet.wait_for_timeout(500);bet.keyboard.press('Enter');until(ivy,"()=>!/guacamole/.test(document.querySelector('#root').innerText)||document.querySelector('.ans.on')",'with Kit gone, the quiz goes on once the others have answered',9);ok(time.time()-t<11,'without waiting for him','%.1f'%(time.time()-t));kit.click('#byebye [data-b=back]');kit.wait_for_selector('#in',state='visible');kit.click('#in',force=True);kit.wait_for_timeout(900);ok('Kit (you)' in who(kit) and kit.evaluate("()=>JSON.parse(localStorage.getItem('quiz-team-%s')).n"%code)=='Kit','he can come back as he was',who(kit))
    until(lap,"()=>/first car/.test(document.querySelector('#root').innerText)",'the second round',120)
    dev=page(b,'#'+code,1280,800,signed=False);join(dev,'Dev and Lin',cam=engine.has(b,'calls'));p={}
    for _ in range(12):
        dev.wait_for_timeout(700);y=state();i=next((k for k,n in y['tn'].items() if n=='Dev and Lin'),'');p=(y.get('tp') or {}).get(i) or {}
        if p:break
    if late=='avg':ok(float(p.get('rnd00001') or 0)>0,'somebody who comes late starts with the average, as the maker chose beforehand',p)
    else:ok(not p.get('rnd00001'),'or from nought, as the maker chose',p)
    ok('Give them the average' not in c.inner_text('body'),'and nobody is asked while it runs itself');shot(ivy,'mixed')
    if late=='avg':
        # The page of all the questions, on a laptop: what was typed is in sight beside its mark
        for q,a in(('first car','Morris Minor'),('dog called','Rex'),('honeymoon','Tenby'),('maiden','Pugh')):until(lap,f"()=>/{q}/.test(document.querySelector('#root').innerText)&&document.querySelector('#sheet input[data-r],#root input[data-r]')",q);answer(lap,a) if q!='maiden' else None
        until(lap,"()=>/All questions/.test(document.querySelector('#root').innerText)",'the page of all the questions',60);lap.wait_for_timeout(700);shot(lap,'all');w=lap.evaluate("()=>[...document.querySelectorAll('#root .recap .af')].map(a=>{const i=a.querySelector('input'),m=a.querySelector('i').getBoundingClientRect(),r=i.getBoundingClientRect(),s=getComputedStyle(i),c=document.createElement('canvas').getContext('2d');c.font=s.font;return{v:i.value,room:r.width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),need:c.measureText(i.value).width,mark:a.querySelector('i').textContent,over:m.width&&m.top>r.top+4&&m.left<r.left+12+c.measureText(i.value).width}})");ok(sum(x['mark']=='In' for x in w)>=2 and all(x['room']>=min(x['need'],90) and not x['over'] for x in w),'In never stands beside a box that looks empty',w)
    for x in(c,ivy,kit,bet,lap,dev):x.context.close()
def asked(b):
    "Run by a quizmaster: asked once"
    code,key=newquiz(title='By hand',me='Alex',cams=False,after=5,how=False,intro={'on':False},interval={'on':False},win={'on':False},rounds=QS);c=page(b,f'run.html#{code}-{key}',1280,800);ann=page(b,'#'+code,390,844,signed=False);join(ann,'Ann')
    for i in range(14):
        if 'first car' in ann.inner_text('#root'):break
        if ann.locator(BOX).count() and not ann.locator(BOX).first.input_value():answer(ann,'Avocado' if 'guacamole' in ann.inner_text('#root') else 'Chickpeas')
        c.click('#next');ann.wait_for_timeout(700)
    dev=page(b,'#'+code,390,844,signed=False);join(dev,'Dev');c.wait_for_timeout(1200);ok('Give them the average so far' in c.inner_text('body'),'whoever runs it is asked about a latecomer');shot(c,'asked');c.locator('[data-un=avg]').click();c.wait_for_timeout(500);ok('has the average so far' in c.inner_text('body') and not c.locator('[data-un=avg]').count(),'one press, and it isn’t asked again')
    for x in(c,ann,dev):x.context.close()
import time
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);evening(b,'avg');evening(b,'zero');asked(b);b.close()
    print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
