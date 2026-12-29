# The opening, the pretend restart and the winners' show, in a quiz that runs itself: whoever made it and plays has Back, Next and Go to… under each, and each does what it says. A guest has nothing there
# python3 maker/tests/stage.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SEE="""()=>{const s=document.querySelector('#show'),f=document.querySelector('#strip'),e=x=>!!x&&!!x.offsetParent,b=s&&s.getBoundingClientRect(),g=f.getBoundingClientRect(),over=[...(s?s.querySelectorAll('p,h1,h2,h3,b,small,.say span'):[])].filter(x=>x.textContent.trim()&&x.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.bottom>g.top+1&&r.top<innerHeight&&r.right>0&&r.left<innerWidth).length;
return{show:!!s,cls:s?.className||'',bottom:b?Math.round(b.bottom):0,foot:Math.round(g.height),top:Math.round(g.top),on:[...f.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width>0).map(x=>x.innerText.replace(/\\s+/g,' ').trim()),small:[...f.querySelectorAll('button')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&(r.height<44||r.width<44)).length,over:g.height?over:0,h:innerHeight,champ:!!document.querySelector('#show .champ'),party:document.body.classList.contains('party'),up:document.querySelector('#root h1,#root h2')?.innerText||''}}"""
# With the controls open: the buttons of what is on top there, and at the foot, whose middle belongs to something else, each brought into sight first, how many there are, and where the pictures and the controls are
UNDER="""()=>{const f=document.querySelector('#ctl iframe'),d=f.contentDocument,o=f.getBoundingClientRect(),bad=[],on=b=>b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&b.getBoundingClientRect().width>1,name=b=>b.innerText.replace(/\\s+/g,' ').trim()||b.id,own=(b,e)=>!!e&&b.contains(e);let n=0;
for(const b of (d.querySelector('dialog[open]')||d.querySelector('#goto:not([hidden])')||d.body).querySelectorAll('button')){if(!on(b))continue;n++;b.scrollIntoView({block:'center',inline:'center'});const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(!own(b,d.elementFromPoint(x,y))||document.elementFromPoint(o.left+x,o.top+y)!==f)bad.push(name(b))}
for(const b of document.querySelectorAll('#strip button')){if(!on(b))continue;n++;const r=b.getBoundingClientRect();if(!own(b,document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))bad.push(name(b))}
const p=document.querySelector('#faces').getBoundingClientRect();return{bad,n,faces:[p.top,p.bottom].map(Math.round),ctl:[o.top,o.bottom].map(Math.round),foot:Math.round(document.querySelector('#strip').getBoundingClientRect().top),h:innerHeight}}"""
def under(x,name):
    "Nothing lies over the controls, and the pictures are small and above them"
    x.wait_for_timeout(1500);s=x.evaluate(UNDER);shot(x,name);ok(s['n']>4 and not s['bad'],f'{name}: every button can be pressed',s);ok(0<s['faces'][1]<=s['ctl'][0]+1 and s['faces'][1]-s['faces'][0]<s['h']*.25 and s['ctl'][1]<=s['foot']+1,f'{name}: the pictures are above the controls, and the foot under them',s)
def party(x,name):
    "The pictures are where the dancers were, over the foot"
    x.wait_for_timeout(700);s=x.evaluate("()=>{const p=document.querySelector('#faces').getBoundingClientRect(),g=document.querySelector('#strip').getBoundingClientRect();return{party:document.body.classList.contains('party'),faces:[p.top,p.bottom].map(Math.round),foot:Math.round(g.top),h:innerHeight}}");shot(x,name);ok(s['party'] and abs(s['faces'][1]-s['foot'])<3 and s['faces'][0]>s['h']*.4,f'{name}: the pictures are over the foot, as they were',s);return s['faces']
Q=lambda t,a:[(t,a)]
def comes(g):
    "The guest is in, and not on the page that asks for a name"
    try:g.wait_for_function("()=>document.getElementById('join').hidden",timeout=8000);ok(True,'a guest is in')
    except Exception:ok(False,'a guest is in',g.inner_text('body')[:200])
def tap(x,s):
    "Presses it if it can be pressed"
    try:x.tap(s,timeout=4000);return True
    except Exception:return False
def begin(b,**o):
    code,key=newquiz(title='On stage',me='Alex',cams=True,plays=True,wrote='count',how=False,after=1,**{'intro':{**SAMPLE['intro'],'on':True,'quiet':[]},'interval':{'on':True,'after':0,'title':'Mince pies','mins':.05,'pic':'tea','lines':[]},'prank':{'on':True,'name':'Alex','want':'I need a pie too.'},'win':{'on':True},'auto':{'on':True,'read':1,'think':5,'tell':1},'rounds':[R('rnd00001','Rivers',1,Q('Longest river in Wales?','Towy'),show='each'),R('rnd00002','Towns',2,Q('Capital of Peru?','Lima'),show='each')],**o})
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);x.wait_for_timeout(500);g=page(b,'#'+code,W,H,signed=False);join(g,'Ann');comes(g);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible')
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
    b=engine.launch(pw,args=CAMS);x,g=begin(b)
    if until(x,SHOW,'the opening'):
        looked(x,g,'opening','skips the opening');x.tap('#auto [data-do=skip]');ok(until(x,GONE,'opening: Next leaves it',6000),'opening: Next leaves it');until(x,"()=>/Rivers/.test(document.querySelector('#root').innerText)",'opening: and the first round is next')
        s=x.evaluate(SEE);ok({'Back','Pause','Go to…'}<=set(s['on']) and len(s['on'])>5 and s['foot']<130,'after it the foot is whole again, in two rows',s);x.wait_for_timeout(400);shot(x,'after-opening')
        x.tap('#auto [data-do=prev]');ok(until(x,SHOW,'Back brings the opening again',6000),'Back brings the opening again')
        # Go to…, and back to the quiz
        x.wait_for_timeout(800);x.tap('#auto [data-do=places]');ok(until(x,"()=>!document.querySelector('#ctl').hidden",'Go to… opens the list',8000),'opening: Go to… opens the list');x.wait_for_timeout(1500);shot(x,'opening-go-to');s=x.evaluate(SEE);ok(any('Back to the quiz' in t for t in s['on']),'and there is a way back from it',s['on']);x.tap('#qm');x.wait_for_timeout(500);s=x.evaluate(SEE);ok(s['show'] and s['on']==['Back','Next skips the opening','Go to…'],'which leads to the show',s)
        ok(until(x,"()=>document.querySelector('#auto [data-do=prev]').disabled",'opening: Back is grey, as nothing comes before it',6000),'opening: Back is grey, as nothing comes before it');shot(x,'opening-back-grey');x.tap('#auto [data-do=skip]');until(x,GONE,'and goes on');ok(until(x,"()=>!document.querySelector('#auto [data-do=prev]').disabled",'after the opening Back can be pressed',6000),'after the opening Back can be pressed')
        # A right answer, so that there is a winner
        x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=40000);f=x.locator(':is(#sheet,#root) input[data-r]:visible').first;f.fill('Towy');f.press('Enter');x.wait_for_timeout(300);x.evaluate('document.activeElement.blur()')
    if until(x,"()=>!!document.querySelector('#show.hal')",'the pretend restart',90000):
        looked(x,g,'restart','skips this');x.wait_for_timeout(7000);shot(x,'restart-later');ok(not x.evaluate(SEE)['over'],'restart: no words behind it later either');x.tap('#auto [data-do=skip]');ok(until(x,GONE,'restart: Next leaves it',6000),'restart: Next leaves it');until(x,"()=>/Towns/.test(document.querySelector('#root').innerText)",'restart: and the next round begins')
    if until(x,SHOW,'the winners’ show',120000):
        looked(x,g,'winners','skips the show');until(x,"()=>!!document.querySelector('#show .champ')",'the winners’ names');shot(x,'winners-named');s=x.evaluate(SEE);ok(s['bottom']<=s['top']+1 or s['party'],'winners: their names are above the foot',s);until(x,"()=>document.body.classList.contains('party')",'the pictures');x.wait_for_timeout(700);shot(x,'winners-party');s=x.evaluate(SEE);ok({'Back','Go to…'}<=set(s['on']) and len(s['on'])>4,'winners: then the whole foot is back',s['on'])
        was=party(x,'winners-before');x.tap('#auto [data-do=places]');until(x,"()=>!document.querySelector('#ctl').hidden",'winners: Go to… opens the list');under(x,'winners-go-to');x.tap('#qm');now=party(x,'winners-after');ok(all(abs(i-j)<3 for i,j in zip(now,was)),'winners: and back at the show they are in the same place',was,now)
        x.tap('#auto [data-do=skip]');ok(until(x,"()=>!document.querySelector('#show')&&/leaderboard/i.test(document.querySelector('#root').innerText)",'winners: Next leads to the leaderboard',8000),'winners: Next leads to the leaderboard')
        # From the last page the quiz can be started again
        x.wait_for_timeout(1500);s=x.evaluate(SEE);shot(x,'last-page');ok('Go to…' in s['on'] and s['foot']<135,'the last page has Go to…, in two rows',s)
        if 'Go to…' in s['on']:
            x.tap('#auto [data-do=places]');f=x.frame_locator('#ctl iframe');f.locator('#g-again').wait_for(state='visible');x.wait_for_timeout(500);shot(x,'last-page-go-to');f.locator('#g-again').tap();x.wait_for_timeout(500);f.locator('#dlg #yes').tap()
            ok(until(x,"()=>document.querySelector('#ctl').hidden&&/Start the quiz/.test(document.querySelector('#auto').innerText)",'starting again from the last page',12000),'Start the quiz again leads to the page it starts from');shot(x,'again');x.tap('#auto [data-do=start]');ok(until(x,SHOW,'the opening again',9000),'and it starts from the beginning')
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
    x.context.close()
    # The winners' show, run by hand on the phone it is played on, with a camera
    code,key=newquiz(title='By hand',me='Alex',cams=True,plays=True,how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':True},auto={'on':False},rounds=[R('rnd00001','Rivers',1,[('Longest river in Wales?','Towy',['Taff','Towy'])],show='each')])
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.tap('#in:visible');x.wait_for_selector('#qm',state='visible');x.wait_for_timeout(800);g=page(b,'#'+code,W,H,signed=False);join(g,'Ann');comes(g);said=False
    if x.locator('#ctl').is_hidden():x.tap('#qm')
    f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for()
    for _ in range(25):
        if x.locator('#show').count():break
        a=g.locator('.choose button:visible',has_text='Towy')
        if not said and a.count():a.first.tap();said=True;g.wait_for_timeout(600)
        f.locator('#next').tap();x.wait_for_timeout(900)
        if f.locator('#dlg[open]').count():f.locator('#dlg button').last.tap();x.wait_for_timeout(500)
    if until(x,"()=>!!document.querySelector('#show .champ')",'by hand: the winners’ names',60000):
        x.wait_for_timeout(1800);under(x,'hand-winners-names');x.tap('#qm');was=party(x,'hand-winners-show');x.tap('#qm');under(x,'hand-winners-controls');x.tap('#qm');now=party(x,'hand-winners-again');ok(all(abs(i-j)<3 for i,j in zip(now,was)),'by hand: and back at the show they are in the same place',was,now)
        x.tap('#qm');x.wait_for_timeout(500);f.locator('#next').tap(timeout=5000);ok(until(x,GONE,'by hand: the yellow button leads on',8000),'by hand: the yellow button leads on');x.tap('#qm');x.wait_for_timeout(600);ok('leaderboard' in x.inner_text('#root').lower(),'to the leaderboard',x.inner_text('#root')[:120]);shot(x,'hand-board')
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
