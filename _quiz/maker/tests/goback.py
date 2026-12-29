# Whoever runs a quiz by hand goes back: Back takes back the last press, and players see what they saw before it. python3 maker/tests/goback.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS')
def ok(v,t,*m):print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True);v or bad.append(t)
Z=dict(title='By hand',cams=False,sides='teams',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[
 R('rnd00001','Read out',0,[('Largest planet?','Jupiter'),('Nearest the sun?','Mercury'),('The red one?','Mars')],eg=[{'t':'The one we live on?','a':'Earth','n':''}]),
 R('rnd00002','One by one',5,[('Capital of France?','Paris'),('Capital of Italy?','Rome')],show='each'),
 R('rnd00003','At once',2,[('Two and two?','Four'),('Three and three?','Six')],show='each',rules={'now':True})])
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);code,key=newquiz(**Z);r=page(b,f'run.html#{code}-{key}',1280,720);p=page(b,'#'+code,390,664);join(p,'Ann');r.set_default_timeout(12000);p.set_default_timeout(12000)
        big=lambda:r.inner_text('#next');root=lambda:p.inner_text('#root').replace('\n',' ')
        def press(i='next',n=1):
            for _ in range(n):
                r.wait_for_timeout(480);r.click('#'+i);r.wait_for_timeout(250)
                if i=='next' and r.locator('#dlg').is_visible():r.click('#dlg #no');r.wait_for_timeout(250)
        def to(t,n=14):
            "Presses the big button until it says this"
            for _ in range(n):
                if t in big():return
                press()
            raise Exception(f'the big button never says {t}: {big()}')
        def sees(t,no=()):
            "Waits until the player's screen has all of one list of words and none of the other"
            try:p.wait_for_function("([t,no])=>{const s=document.getElementById('root').innerText;return t.every(x=>s.includes(x))&&!no.some(x=>s.includes(x))}",arg=[list(t),list(no)],timeout=5000);return True
            except Exception:return False
        def boxes():return p.locator('#sheet input[data-r]:visible,#root input[data-r]:visible').count()
        def shot(n):
            if SHOTS:r.screenshot(path=f'{SHOTS}/goback-{n}.png');p.screenshot(path=f'{SHOTS}/goback-{n}-player.png')
        def types(v,n=0,at=''):
            "at: the question that has to be on the player's screen first, as what is typed goes into the one that is there"
            if at and not sees([at]):raise Exception(f'the player never sees {at}: {root()}')
            i=p.locator(':is(#sheet,#root) input[data-r]:visible').nth(n);i.fill(v);i.press('Enter');p.wait_for_timeout(300)
        # A round that is read out, with an example, and its answers in a list
        press();p.wait_for_selector(':is(#sheet,#root) input[data-r]');[types(v,n) for n,v in enumerate(('jupiter','mercury','venus'))]
        to('Reveal answer');r.wait_for_timeout(300);ok('Still answering' not in r.inner_text('#hint'),'at an example nobody is waited for',r.inner_text('#hint'));press();ok(sees(['Earth']),'an example shows its answer',root());press('prev')
        ok(sees(['The one we live on?'],['Earth']) and 'Reveal' in big(),'Back takes the answer to an example off the screen, and leaves the example',root(),big())
        to('Reveal answer 1');press(n=2);ok(sees(['Jupiter','Mercury'],['Mars']),'two answers of three in a list',root());shot('list');press('prev');ok(sees(['Jupiter'],['Mercury']) and '2' in big(),'Back takes the newest one off, and the other stays',root(),big());shot('list-back')
        press(n=2);ok(sees(['Jupiter','Mercury','Mars']) and 'Hide' in r.inner_text('#peek'),'all of them, and Hide answers takes them all off at once',root(),r.inner_text('#peek'))
        to('Show leaderboard');press();ok(sees(['Ann']) and 'leaderboard' not in big(),'the leaderboard',root());press('prev');ok('Show leaderboard' in big() and r.locator('#grid').is_visible(),'Back from the leaderboard is where the points are',big());press('prev')
        ok(sees(['Jupiter','Mercury','Mars']),'and Back again is the list with every answer, as players last saw it',root())
        # A question at a time, answers after the round
        to('Question 1');press();types('paris',at='France');press();types('rome',at='Italy');press('prev');ok(sees(['Capital of France?']) and boxes()==1,'back to a question whose answer hasn’t been given: it is still open',root(),boxes())
        to('Reveal answer');press();ok(sees(['Paris']),'an answer',root());ok(not r.locator('#peek').is_visible(),'nothing to hide it with beside Back');shot('answer');press('prev');shot('answer-back')
        ok(sees(['Capital of France?'],['Paris']) and big()=='Reveal answer','Back takes it off, and the question stays',root(),big());ok(boxes()==0 and 'closed' in r.inner_text('#phase'),'nobody can answer it again',boxes(),r.inner_text('#phase'))
        press(n=2);ok(sees(['Capital of Italy?'],['Rome']),'the next question');press('prev');ok(sees(['Capital of France?','Paris']) and big().startswith('Next'),'Back from there is the question before with its answer, as players last saw it',root(),big())
        # Answers straight after each question
        to('Question 1');press();types('four',at='Two and two');to('Reveal answer');press();ok(sees(['Four']),'an answer straight after its question',root());press('prev');ok(sees(['Two and two?'],['Four']) and boxes()==0 and 'closed' in r.inner_text('#phase'),'Back takes it off, and nobody can answer it again',root(),boxes(),r.inner_text('#phase'))
        press(n=2);ok(sees(['Three and three?']) and boxes()==1,'the next question is open');press('prev');ok(sees(['Two and two?','Four']) and boxes()==0,'and Back from it is the one before, with its answer, and closed',root(),boxes());press();types('six',at='Three and three');press();press()
        r.wait_for_selector('#tot0');ok(r.inner_text('#tot0').strip()=='6','no point has been won or lost by going back',r.inner_text('#tot0'));b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
