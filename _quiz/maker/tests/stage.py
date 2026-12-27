# The opening, the pretend restart and the winners' show, in a quiz that runs itself: whoever made it and plays has Back, Next and Go to… under each, and each does what it says. A guest has nothing there
# python3 maker/tests/stage.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SEE="""()=>{const s=document.querySelector('#show'),f=document.querySelector('#strip'),e=x=>!!x&&!!x.offsetParent,b=s&&s.getBoundingClientRect(),g=f.getBoundingClientRect(),over=[...(s?s.querySelectorAll('p,h1,h2,h3,b,small,.say span'):[])].filter(x=>x.textContent.trim()&&x.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.bottom>g.top+1&&r.top<innerHeight&&r.right>0&&r.left<innerWidth).length;
return{show:!!s,cls:s?.className||'',bottom:b?Math.round(b.bottom):0,foot:Math.round(g.height),top:Math.round(g.top),on:[...f.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width>0).map(x=>x.innerText.replace(/\\s+/g,' ').trim()),small:[...f.querySelectorAll('button')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&(r.height<44||r.width<44)).length,over:g.height?over:0,h:innerHeight,champ:!!document.querySelector('#show .champ'),party:document.body.classList.contains('party'),up:document.querySelector('#root h1,#root h2')?.innerText||''}}"""
Q=lambda t,a:[(t,a)]
def begin(b,**o):
    code,key=newquiz(title='On stage',me='Alex',cams=True,plays=True,wrote='count',how=False,after=1,**{'intro':{**SAMPLE['intro'],'on':True,'quiet':[]},'interval':{'on':True,'after':0,'title':'Mince pies','mins':.05,'pic':'tea','lines':[]},'prank':{'on':True,'name':'Alex','want':'I need a pie too.'},'win':{'on':True},'auto':{'on':True,'read':1,'think':5,'tell':1},'rounds':[R('rnd00001','Rivers',1,Q('Longest river in Wales?','Towy'),show='each'),R('rnd00002','Towns',2,Q('Capital of Peru?','Lima'),show='each')],**o})
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);g=page(b,'#'+code,W,H,signed=False);join(g,'Ann');x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible')
    return x,g
def until(x,f,t,ms=40000):
    try:x.wait_for_function(f,timeout=ms,polling=100);return True
    except Exception:return ok(False,t,x.evaluate(SEE))
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/stage-{n}-{W}.png')
SHOW="()=>!!document.querySelector('#show')";GONE="()=>!document.querySelector('#show')"
def looked(x,g,name,words):
    x.wait_for_timeout(1200);s=x.evaluate(SEE);shot(x,name);n=len(s['on']);ok(s['show'] and s['on']==['Back','Next '+words,'Go to…'],f'{name}: Back, Next and Go to…, and nothing else',s['on'])
    ok(s['foot'] and s['foot']<80 and s['bottom']<=s['top']+1 and not s['small'],f'{name}: one row, under the show',s);ok(not s['over'],f'{name}: no words behind it',s)
    s=g.evaluate(SEE);shot(g,name+'-guest');ok(s['show'] and not s['on'] and s['bottom']==s['h'],f'{name}: a guest has the show and nothing else',s)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=CAMS);x,g=begin(b)
    if until(x,SHOW,'the opening'):
        looked(x,g,'opening','skips the opening');x.tap('#auto [data-do=skip]');ok(until(x,GONE,'opening: Next leaves it',6000),'opening: Next leaves it');until(x,"()=>/Rivers/.test(document.querySelector('#root').innerText)",'opening: and the first round is next')
        s=x.evaluate(SEE);ok({'Back','Pause','Go to…'}<=set(s['on']) and len(s['on'])>5 and s['foot']<130,'after it the foot is whole again, in two rows',s);x.wait_for_timeout(400);shot(x,'after-opening')
        x.tap('#auto [data-do=prev]');ok(until(x,SHOW,'Back brings the opening again',6000),'Back brings the opening again')
        # Go to…, and back to the quiz
        x.wait_for_timeout(800);x.tap('#auto [data-do=places]');ok(until(x,"()=>!document.querySelector('#ctl').hidden",'Go to… opens the list',8000),'opening: Go to… opens the list');x.wait_for_timeout(1500);shot(x,'opening-go-to');s=x.evaluate(SEE);ok(any('Back to the quiz' in t for t in s['on']),'and there is a way back from it',s['on']);x.tap('#qm');x.wait_for_timeout(500);s=x.evaluate(SEE);ok(s['show'] and s['on']==['Back','Next skips the opening','Go to…'],'which leads to the show',s)
        x.tap('#auto [data-do=prev]');ok(until(x,"()=>!document.querySelector('#show')&&/Start the quiz/.test(document.querySelector('#auto').innerText)",'opening: Back leads to the holding page',8000),'opening: Back leads to the holding page, where it can be started again');shot(x,'before-opening');x.tap('#auto [data-do=start]');until(x,SHOW,'and it starts again');x.wait_for_timeout(500);x.tap('#auto [data-do=skip]');until(x,GONE,'and goes on')
        # A right answer, so that there is a winner
        x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=40000);f=x.locator(':is(#sheet,#root) input[data-r]:visible').first;f.fill('Towy');f.press('Enter');x.wait_for_timeout(300);x.evaluate('document.activeElement.blur()')
    if until(x,"()=>!!document.querySelector('#show.hal')",'the pretend restart',90000):
        looked(x,g,'restart','skips this');x.wait_for_timeout(7000);shot(x,'restart-later');ok(not x.evaluate(SEE)['over'],'restart: no words behind it later either');x.tap('#auto [data-do=skip]');ok(until(x,GONE,'restart: Next leaves it',6000),'restart: Next leaves it');until(x,"()=>/Towns/.test(document.querySelector('#root').innerText)",'restart: and the next round begins')
    if until(x,SHOW,'the winners’ show',120000):
        looked(x,g,'winners','skips the show');until(x,"()=>!!document.querySelector('#show .champ')",'the winners’ names');shot(x,'winners-named');s=x.evaluate(SEE);ok(s['bottom']<=s['top']+1 or s['party'],'winners: their names are above the foot',s);until(x,"()=>document.body.classList.contains('party')",'the pictures');x.wait_for_timeout(700);shot(x,'winners-party');s=x.evaluate(SEE);ok({'Back','Go to…'}<=set(s['on']) and len(s['on'])>4,'winners: then the whole foot is back',s['on'])
        x.tap('#auto [data-do=skip]');ok(until(x,"()=>!document.querySelector('#show')&&/leaderboard/i.test(document.querySelector('#root').innerText)",'winners: Next leads to the leaderboard',8000),'winners: Next leads to the leaderboard')
    x.context.close();g.context.close()
    # Run by hand on the phone it is played on: Controls under the show, and Back to the quiz under the controls
    code,key=newquiz(title='By hand',me='Alex',cams=False,plays=True,how=False,after=1,intro={**SAMPLE['intro'],'on':True,'quiet':[]},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':False},rounds=[R('rnd00001','Rivers',1,Q('Longest river in Wales?','Towy'),show='each')])
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.tap('#in:visible');x.wait_for_selector('#qm',state='visible');x.wait_for_timeout(500)
    if x.locator('#ctl').is_hidden():x.tap('#qm')
    f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for();x.wait_for_timeout(1000);f.locator('#next').tap()
    if until(x,SHOW,'by hand: the opening'):
        x.wait_for_timeout(800);s=x.evaluate(SEE);shot(x,'hand-controls');ok(any('Back to the quiz' in t for t in s['on']),'by hand, with the controls open: Back to the quiz',s['on']);x.locator('#qm').tap(timeout=4000) if s['foot'] else None;x.wait_for_timeout(700);s=x.evaluate(SEE);shot(x,'hand-show')
        ok(s['on']==['Controls'] and s['bottom']<=s['top']+1 and not s['over'],'by hand, with them shut: Controls, under the show',s)
        if s['foot']:x.tap('#qm');f.locator('#next').tap();x.wait_for_timeout(1500);ok(not x.evaluate(SEE)['show'],'and the opening is left from there')
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
