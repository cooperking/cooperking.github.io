# Whoever made the quiz and waits on their phone for it to begin has the players' code there and a button that invites people; once it has begun the button is under More. A guest has neither. And nobody is called Quizmaster on their picture while the quiz runs itself
# python3 maker/tests/invite.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
SEE="""()=>{if(!document.getElementById("t-solid")){const s=document.createElement("style");s.id="t-solid";s.textContent=".hello,.hello *{pointer-events:auto!important}";document.head.append(s)}const v=e=>{if(!e||!e.offsetWidth)return null;const b=e.getBoundingClientRect(),m=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return{t:e.innerText.replace(/\\s+/g,' ').trim(),top:Math.round(b.top),bottom:Math.round(b.bottom),free:!!m&&(e.contains(m)||m.contains(e)),h:Math.round(b.height)}};return{p:v(document.querySelector('.bring p')),b:v(document.querySelector('.bring button')),h1:v(document.querySelector('#hold h1')),more:[...document.querySelectorAll('#menu button')].filter(b=>!b.hidden).map(b=>b.innerText.trim()),names:[...document.querySelectorAll('#faces .face span')].map(e=>e.textContent.trim()),h:innerHeight,strip:Math.round(document.querySelector('#strip').getBoundingClientRect().top)}}"""
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/invite-{n}-{W}.png')
def phone(b,mine=None):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%mine)
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def play(b,own,cams):
    code,key=newquiz(title='Who comes',me='Alex',cams=cams,plays=True,wrote='count',how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':own,'read':2,'think':600,'tell':600},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy')],show='each')]);t=('runs itself' if own else 'by hand')+(', cameras' if cams else '')
    x=phone(b,(code,key))
    # It is chosen on the controls that the quiz runs itself. The players' page opens after that
    if own:x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(900)
    x.goto(B+'#'+code);x.wait_for_timeout(300);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_timeout(2500)
    if x.locator('#ctl').is_visible():x.tap('#qm');x.wait_for_timeout(700)
    g=phone(b);g.goto(B+'#'+code);g.wait_for_selector('#tname',state='visible')
    # The door says that there are cameras a moment after it is there
    if cams:g.wait_for_function("()=>/camera/.test(document.querySelector('#in').innerText)")
    join(g,'Ann',cams);g.wait_for_timeout(1800);ok(g.locator('#join').is_hidden() and g.evaluate("()=>Object.keys(localStorage).some(k=>/^quiz-team-/.test(k)&&JSON.parse(localStorage.getItem(k))?.n==='Ann')"),f'{t}: Ann is in');name=lambda n:t.replace(' ','-').replace(',','')+'-'+n
    def there(w,n):
        x.wait_for_function("()=>document.querySelector('#u-say')?.hidden!==false",timeout=20000);x.wait_for_timeout(500);s=x.evaluate(SEE);shot(x,name(n));ok(s['p'] and s['p']['t']==f'Players’ code {code}' and s['p']['free'],f'{t}, {w}: the players’ code is in sight',s);ok(s['b'] and s['b']['t']=='Invite people' and s['b']['free'] and s['b']['h']>=44 and s['b']['bottom']<=s['strip'],f'{t}, {w}: and Invite people',s);ok('Invite people' not in s['more'],f'{t}, {w}: and not a second time under More',s['more']);return s
    if not own:there('before anything has been opened','first')
    # Once the controls have been open, the holding page is up
    if not own:x.tap('#qm');f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for();x.wait_for_timeout(1000);x.tap('#qm')
    x.wait_for_selector('#hold');s=there('on the holding page','hold');ok(s['h1'] and s['h1']['free'],f'{t}: under who is in',s)
    e=g.evaluate(SEE);shot(g,name('guest'));ok(not e['p'] and not e['b'] and 'Invite people' not in e['more'],f'{t}: a guest has neither',e)
    if s['b']:
        x.tap('.bring button');x.wait_for_timeout(500);d=x.locator('#bring');ok(d.is_visible() and code in x.input_value('#j-text') and x.locator('#j-copy').is_visible(),f'{t}: it opens the message to send, with the code in it');shot(x,name('open'));x.locator('#j-no').scroll_into_view_if_needed();x.tap('#j-no');x.wait_for_timeout(300);ok(x.locator('#bring').count()==0,f'{t}: and Close closes it')
    if own:x.tap('#auto [data-do=start]')
    else:x.tap('#qm');f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for();x.wait_for_timeout(900);f.locator('#next').tap();x.wait_for_timeout(900);x.tap('#qm')
    x.wait_for_function("()=>/Rivers|Wales/.test(document.querySelector('#root').innerText)");x.wait_for_timeout(1500);s=x.evaluate(SEE);ok('Invite people' in s['more'] and not s['b'],f'{t}: once it has begun it is under More',s['more']);ok('Invite people' not in g.evaluate(SEE)['more'],f'{t}: and not on a guest’s page');x.tap('#tools');x.tap('#minv');x.wait_for_timeout(400);ok(x.locator('#bring').is_visible(),f'{t}: and opens the same');x.locator('#j-no').scroll_into_view_if_needed();x.tap('#j-no')
    if cams:
        for y in(x,g):y.wait_for_function("()=>document.querySelectorAll('#faces .face span').length===2")
        x.wait_for_timeout(800);l=[*x.evaluate(SEE)['names'],*g.evaluate(SEE)['names']];ok(len(l)==4 and any('Quizmaster' in n for n in l)==(not own),f'{t}: '+('nobody is called Quizmaster' if own else 'whoever runs it is called Quizmaster'),l);shot(x,name('begun'))
    x.context.close();g.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for own in(True,False):
        for cams in(True,False):
            try:play(b,own,cams)
            except Exception as e:ok(False,f'{own} {cams} stopped',str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
