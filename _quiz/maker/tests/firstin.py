# Somebody who is in before the quiz has been opened hears there whether there are typed messages: in a children's quiz there is no button for them, then or later, and in any other there is
# python3 maker/tests/firstin.py
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for young in(True,False):
        code,key=newquiz(title='First in',me='Gwen',cams=False,chat=True,young=young,sides='people',how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':False},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy')],show='each')])
        c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));x.goto(B+'#'+code);join(x,'Sam');x.wait_for_timeout(800)
        r=page(b,'guide.html',1100,760);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');x.wait_for_selector('#root main',timeout=20000);x.wait_for_timeout(1200);what='a children’s quiz' if young else 'any other quiz'
        for when in('before the start','in a question'):
            n=x.locator('#say:visible').count();x.locator('#tools').tap();x.wait_for_timeout(300);n+=x.locator('#say2:visible').count();x.locator('#tools').tap()
            # The bar with one's team is there without messages too, and then has no box
            if x.locator('#line.bar').is_visible():x.locator('#line').tap();x.wait_for_timeout(300);n+=x.locator('#ct:visible').count();x.locator('#cx').tap();x.wait_for_timeout(300)
            ok((n==0)==young,f'{what}, {when}: '+('no button for messages' if young else 'a button for messages'),n)
            if when[0]=='b':
                for _ in range(6):
                    if 'longest river' in x.inner_text('#root'):break
                    r.click('#next',force=True);r.wait_for_timeout(900)
        c.close();r.context.close()
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
