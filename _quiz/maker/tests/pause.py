# A quiz that runs itself, paused: whoever made it can always end the pause, however their controls or their own screen were opened
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
import json
BAR="(()=>{const v=s=>{const e=document.querySelector(s);return e&&e.getClientRects().length&&!e.hidden?e.innerText.replace(/\\n/g,' / '):''};return {page:location.pathname.split('/').pop()||'players',bar:v('#auto')||v('#self'),band:v('#clock'),join:v('#join'),q:(document.querySelector('#root h2')||{}).innerText,desk:v('#desk .say')}})()"
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def run(b,label,seed):
    print('--',label)
    code,key=newquiz(title='Paused',me='John',cams=False,after=1,how=False,intro={'on':False},interval={'on':False},win={'on':True},auto={'on':False,'read':2,'think':25,'tell':4},rounds=[R('rnd00001','Food',1,[('Where is halloumi from?','Cyprus'),('Main ingredient of hummus?','Chickpeas'),('What is tofu made from?','Soya')],show='each')])
    a=b.new_context(viewport={'width':390,'height':750},is_mobile=True,has_touch=True);a.set_default_timeout(15000)
    a.add_init_script("try{if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('quiz-who','x');%s}}catch{}"%("localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))"%(code,key) if seed else ''))
    x=a.new_page();x.on('pageerror',lambda e:ok(False,'error '+str(e)));C=B+f'run.html#{code}-{key}';x.goto(C);x.wait_for_selector('[data-way=play]');x.locator('[data-way=play]').first.click();x.wait_for_timeout(500)
    t=page(b,'#'+code,960,540,tv=True,signed=False);t.set_default_timeout(8000);t.wait_for_timeout(500);t.click('#tvway [data-w=here]');t.wait_for_timeout(300);t.focus('#tname');t.keyboard.type('Telly');t.wait_for_timeout(200);t.click('#tkeys [data-k=done]');t.wait_for_timeout(600);ok(t.evaluate("!!document.querySelector('#join').hidden"),'the television is in',t.inner_text('#join')[:80])
    x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.click('#in',force=True);x.wait_for_function("/halloumi/.test(document.querySelector('#root').innerText)");s=lambda:x.evaluate(BAR)
    x.wait_for_function("/Pause/.test(document.querySelector('#auto').innerText)");x.click('#auto [data-do=pause]');x.wait_for_timeout(1200);r=s();ok('Carry on' in r['bar'] and 'paused' in r['band'] and 'Carry on' not in r['band'],'paused: the band says so, and Carry on is at the foot, once',r)
    # The controls opened while it is paused
    x.goto(C);x.wait_for_timeout(3500);r=s();ok(r['page'].startswith('run') and 'Carry on' in r['bar'],'the controls stay open while it is paused',r)
    x.click('#pause');x.wait_for_timeout(3000);r=s();ok(r['page'] in('players','quizzes',''),'Carry on there goes back to his own screen',r)
    if x.locator('#in:visible').count():x.click('#in',force=True);x.wait_for_timeout(1500)
    r=s();ok('Pause' in r['bar'] and not r['band'].startswith('Carry'),'and the quiz goes on',r)
    # Paused, then the players' page opened again: it can go on before joining, and after
    x.click('#auto [data-do=pause]');x.wait_for_timeout(900);x.reload();x.wait_for_timeout(2500);r=s();ok('carry on' in r['join'],'asked to join again, there is a way to carry on',r)
    x.click('#jon');x.wait_for_timeout(1200);r=s();ok('carry on' not in r['join'],'which works',r);x.click('#in',force=True);x.wait_for_timeout(1500);r=s();ok('Pause' in r['bar'],'and Pause is there again',r)
    x.click('#auto [data-do=pause]');x.wait_for_timeout(900);x.click('#auto [data-do=pause]');x.wait_for_timeout(1200);r=s();ok('Pause' in r['bar'] and 'paused' not in r['band'],'the button at the foot works after that too',r)
    # Somebody who plays on the television only
    x.click('#auto [data-do=pause]');x.wait_for_timeout(500);x.evaluate("Object.keys(localStorage).filter(k=>/^quiz-(team|call|person)/.test(k)).forEach(k=>localStorage.removeItem(k))");x.goto(C);x.wait_for_timeout(3000);r=s();ok(r['page'].startswith('run') and 'Carry on' in r['bar'],'a maker who plays on the television has the controls',r)
    x.click('#pause');x.wait_for_timeout(2500);r=s();ok(r['page'].startswith('run') and 'Pause' in r['bar'],'and stays there',r);x.reload();x.wait_for_timeout(2500);r=s();ok(r['page'].startswith('run'),'also when it is running',r)
    a.close();t.context.close()
with sync_playwright() as p:
    b=engine.launch(p)
    for l,s_ in (('listed',True),('unlisted',False)):
        try:run(b,l,s_)
        except Exception as e:ok(False,l+' stopped: '+str(e)[:300])
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
