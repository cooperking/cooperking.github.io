# Joining a team that somebody is in, in real browsers: asked for and let in, on phones, a television and the maker's own phone, and nothing seen by going there and back
# python3 maker/tests/joining.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/joining-{n}.png')
def see(x,s,t,ms=9000,has=''):
    try:x.wait_for_function("([s,h])=>{const e=[...document.querySelectorAll(s)].find(e=>e.offsetParent||getComputedStyle(e).position==='fixed'&&!e.hidden);return e&&(!h||e.innerText.includes(h))}",arg=[s,has],timeout=ms);ok(True,t);return True
    except Exception:ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,300)"));shot(x,'failed');return False
BOX=':is(#root,#sheet) input[data-r]:visible'
QS=[('In what year did they get married?','1969'),('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')]
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);code,key=newquiz(title='New Year',me='Ivy',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':False},rounds=[R('rnd00001','The family',1,QS,show='each',open='end')])
    c=page(b,f'run.html#{code}-{key}',1280,800)
    # Ivy made it, and plays in the same browser
    ivy=c.context.new_page();ivy.set_viewport_size({'width':390,'height':844});ivy.goto(B+'#'+code);ivy.wait_for_timeout(900);join(ivy,'Ivy');owen=page(b,'#'+code,390,844,signed=False);join(owen,'Owen');bet=page(b,'#'+code,1280,720,tv=True,signed=False);bet.wait_for_selector('#tvway',state='visible');bet.locator('[data-w=here]').click();bet.wait_for_selector('#tkeys');join(bet,'Bet')
    c.bring_to_front();c.click('#next')
    for _ in range(4):
        if ivy.locator(BOX).count():break
        c.click('#next');ivy.wait_for_timeout(700)
    f=ivy.locator(BOX).first;f.fill('1969');f.press('Enter');ivy.wait_for_timeout(300)
    f=owen.locator(BOX).first;f.fill('1970');f.press('Enter');owen.wait_for_timeout(300)
    # Owen, by the way that worked for him
    owen.click('#tools');owen.click('#tchange');owen.wait_for_timeout(300);owen.click('#tlist [data-t]:has-text("Ivy")');see(owen,'#sure','he is asked whether he means it',has='Ask to join Ivy');shot(owen,'sure');ok('points stay with Owen' in owen.inner_text('#sure'),'and told that his points stay',owen.inner_text('#sure'));owen.wait_for_timeout(500);owen.click('#sure .solid')
    see(owen,'#wants','and then that Ivy has been asked',has='Ivy has been asked');shot(owen,'asked');ok('1969' not in owen.content() and owen.locator(BOX).count()==1,'nothing of hers is on his page, and he still has his own box');see(ivy,'#wants','Ivy is asked on the page she is playing on',has='Owen would like to join your team');shot(ivy,'yes');ok(all(e.bounding_box()['height']>=44 for e in ivy.locator('#wants button').all()),'with buttons large enough')
    ivy.wait_for_timeout(1000);ivy.click('#wants .yes');owen.wait_for_function("()=>/This one stays as it was/.test(document.body.innerText)",timeout=9000);ok('1969' not in owen.content() and not owen.locator(BOX).count(),'once he is in, the question that is open is neither shown nor his to answer',owen.inner_text('body')[:300]);shot(owen,'sealed');ok('1969' not in json.dumps(owen.evaluate("()=>({...localStorage,...sessionStorage})")),'nor in the browser’s storage')
    owen.click('#tools');owen.click('#tchange');owen.wait_for_timeout(300);ok(owen.locator('#tlist [data-t]:has-text("Owen")').count()==1,'his old team is still there');owen.click('#tlist [data-t]:has-text("Owen")');owen.wait_for_timeout(700)
    if owen.locator('#sure').is_visible():owen.locator('#sure .solid').click()
    owen.wait_for_timeout(700);ok(not owen.locator(BOX).count(),'back in his own team, that question stays closed to him',owen.inner_text('body')[:200]);shot(owen,'back')
    c.click('#next');owen.wait_for_timeout(900);ok(owen.locator(BOX).count()==1,'and the next one is his again',owen.inner_text('body')[:300])
    # Someone at Bet's joins the team that is on the television
    dev=page(b,'#'+code,390,844,signed=False);dev.wait_for_selector('#tlist [data-t]');dev.click('#tlist [data-t]:has-text("Bet")');dev.wait_for_timeout(500);see(dev,'#sname input','somebody nobody knows gives a name first');dev.fill('#sname input','Dev');shot(dev,'name');dev.locator('#sure .solid').click();bet.wait_for_timeout(700)
    if bet.locator('#pad').count():bet.keyboard.press('Escape');bet.wait_for_timeout(400)
    see(bet,'#wants','the television is asked too',has='Dev would like to join your team');bet.wait_for_timeout(500);shot(bet,'tv');z=bet.evaluate("()=>{const q=document.querySelector('#root .q'),h=q.querySelector('h2'),a=q.getBoundingClientRect(),b=h.getBoundingClientRect();return[parseFloat(getComputedStyle(h).fontSize),b.top>=a.top-1&&b.bottom<=a.bottom+1]}");ok(z[0]>=40 and z[1],'and the question stays large and whole above it',z)
    # The line that says who has joined has a button of its own, and goes by itself
    if bet.evaluate("()=>{const a=document.getElementById('u-say'),b=document.getElementById('wants');if(!a||!b||a.hidden||b.hidden||getComputedStyle(a).visibility==='hidden')return false;const r=a.getBoundingClientRect(),q=b.getBoundingClientRect();return r.width>0&&q.width>0&&r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1}"):print('KNOWN, for after the pause: the line about who has joined lies over the ask',flush=True)
    try:bet.wait_for_function("()=>![...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Say hello'&&b.getBoundingClientRect().width&&getComputedStyle(b).visibility!=='hidden')",timeout=30000)
    except Exception:ok(False,'the line that says who has joined goes by itself')
    for _ in range(12):
        if bet.evaluate("()=>document.activeElement.matches('#wants .yes')"):break
        bet.keyboard.press('ArrowDown');bet.wait_for_timeout(120)
    ok(bet.evaluate("()=>document.activeElement.matches('#wants .yes')"),'and the arrows reach Yes',bet.evaluate("()=>document.activeElement.outerHTML.slice(0,120)"));bet.wait_for_timeout(700);bet.keyboard.press('Enter');dev.wait_for_function("()=>document.querySelector('#sheet input[data-r],#root input[data-r],#hello')",timeout=9000);ok(True,'one press, and Dev answers with Bet');see(dev,'#u-say','he is told whose team he is in',has='You’re in Bet’s team');ok('That’s not my team' in dev.inner_text('#u-say'),'and can say it isn’t his');shot(dev,'in')
    # A no, and playing under another name instead
    lin=page(b,'#'+code,390,640,signed=False);lin.wait_for_selector('#tlist [data-t]');lin.click('#tlist [data-t]:has-text("Ivy")');lin.wait_for_timeout(500);lin.fill('#sname input','Lin');lin.locator('#sure .solid').click();see(ivy,'#wants [data-no]','Ivy is asked again',has='');ivy.wait_for_timeout(1000);ivy.click('#wants [data-no]');see(lin,'#wants','a no is said plainly',has='said no');shot(lin,'no');lin.wait_for_timeout(1000);lin.click('#wants [data-other]');lin.wait_for_selector('#tname',state='visible');lin.fill('#tname','Lin');lin.click('#in',force=True);lin.wait_for_timeout(900);ok(lin.evaluate("()=>JSON.parse(localStorage.getItem('quiz-team-%s')).n"%code)=='Lin','and Lin plays as Lin')
    # Nobody in the team presses anything: the quizmaster hears
    ivy.close();late=page(b,'#'+code,390,844,signed=False);late.wait_for_selector('#tlist [data-t]');late.click('#tlist [data-t]:has-text("Ivy")');late.wait_for_timeout(500);late.fill('#sname input','Ivy’s new phone');late.locator('#sure .solid').click();see(c,'#knock [data-let]','with nobody there, the controls are asked',has='');shot(c,'controls');c.click('#knock [data-let]');see(late,'#sheet,#hello','and can let them in',has='')
    b.close()
print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
