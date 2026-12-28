# A television that nobody in its home vouches for would like to join the call: whoever made the quiz is asked on the phone they play on, in the foot, never over the question or its box and never while they type. No, Let them, and two at once
# python3 maker/tests/letin.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(1,os.path.dirname(os.path.abspath(__file__)))
from kit import *;from houses import house,at;from keyboard import KEYS
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SENT="(()=>{window.__sent=[];const s=WebSocket.prototype.send;WebSocket.prototype.send=function(m){try{const o=JSON.parse(m);if(o.newcomers)__sent.push(o.newcomers)}catch{}return s.call(this,m)}})()"
SEE="""()=>{const e=document.querySelector('#letin'),r=x=>{const b=x?.getBoundingClientRect();return b&&b.width?[Math.round(b.top),Math.round(b.bottom)]:null},i=[...document.querySelectorAll(':is(#sheet,#root) input[data-r]')].find(x=>x.offsetParent);return{line:e&&e.offsetHeight?e.innerText.replace(/\\s+/g,' ').trim():'',at:r(e),small:e?[...e.querySelectorAll('button')].filter(b=>b.offsetWidth&&(b.offsetHeight<44||b.getBoundingClientRect().right>innerWidth)).length:0,box:r(i),over:(()=>{if(!e||!e.offsetHeight||!i)return false;const b=i.getBoundingClientRect(),c=e.getBoundingClientRect();return b.bottom>c.top&&b.top<c.bottom})(),qm:document.querySelector('#qm').offsetWidth?document.querySelector('#qm').innerText:'',kb:!!window.__kb,foot:document.querySelector('#strip').offsetHeight,read:(()=>{const h=document.querySelector('#root .q h2');if(!h)return false;const b=h.getBoundingClientRect(),m=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2),r=document.querySelector('#root').getBoundingClientRect();return b.height>10&&b.top>=r.top&&b.bottom<=r.bottom+1&&!!m&&(h.contains(m)||m.contains(h))&&getComputedStyle(h).visibility!=='hidden'})(),sent:window.__sent||[],q:document.querySelector('#root h2')?.innerText||''}}"""
FACES="()=>[...document.querySelectorAll('#faces .face')].filter(f=>f.offsetWidth).length"
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/letin-{n}-{W}.png')
def until(x,f,t,ms=40000):
    try:x.wait_for_function(f,timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate(SEE) if x.locator('#strip').count() else '')
def telly(b,code,home):
    x=page(b,'about:blank',960,540,tv=True);at(x,house(int(API.rsplit(':',1)[1]),home));x.goto(B+'?tv=1#'+code);x.locator('#tvway [data-w=phones]').wait_for(state='visible');x.locator('#tvway [data-w=phones]').click(force=True);x.wait_for_timeout(900)
    c=x.locator('#call [data-c]:visible')
    if c.count():c.first.click(force=True)
    return x
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    code,key=newquiz(title='Who comes in',me='Alex',cams=True,plays=True,wrote='count',how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':2,'think':600,'tell':600},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each')])
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script(KEYS%(H//2,0));c.add_init_script(SENT);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500)
    # The guest is there before the first question
    g=page(b,'about:blank',W,H,signed=False);at(g,house(int(API.rsplit(':',1)[1]),'a guest’s'));g.goto(B+'#'+code);join(g,'Ann',True);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible')
    BOX=':is(#sheet,#root) input[data-r]:visible';x.wait_for_selector(BOX,timeout=60000);
    # While something is being typed nothing comes up
    x.wait_for_timeout(1500);was=x.evaluate(SEE);x.locator(BOX).first.tap();x.keyboard.type('Tow');t=telly(b,code,'the first');seen=''
    for _ in range(27):x.wait_for_timeout(1000);seen=seen or x.evaluate(SEE)['line']
    s=x.evaluate(SEE);ok(s['kb'] and not seen,'nothing comes up while something is being typed',s,seen);x.evaluate('__away()')
    until(x,"()=>/television/.test(document.querySelector('#letin')?.innerText||'')&&document.querySelector('#letin').offsetHeight>0",'when that is done, the question is there',15000);x.wait_for_timeout(400);s=x.evaluate(SEE);shot(x,'one')
    ok(s['read'],'and the question can be read',s);ok(not was['line'] and s['foot']<=was['foot']+4,'the foot is no higher than it was',was['foot'],s['foot'])
    ok(s['line']=='A television would like to join the call Let them No','in these words',s['line']);ok(s['at'] and s['box'] and not s['over'] and not s['small'] and s['q'],'under the question and its box, with buttons that are large enough',s);ok('come in' not in s['qm'],'and nobody is asked about twice',s['qm']);ok(not g.evaluate(SEE)['line'] and not t.evaluate(SEE)['line'],'a guest and the television have nothing there')
    ok(t.evaluate(FACES)==0,'the television has no pictures yet');x.wait_for_timeout(900);x.tap('#letin [data-in=no]');x.wait_for_timeout(500);s=x.evaluate(SEE);ok(not s['line'] and len(s['sent'])==1 and len(s['sent'][0].get('no',[]))==1,'No takes it away, for that one',s)
    # Two at once
    t2,t3=telly(b,code,'the second'),telly(b,code,'the third');until(x,"()=>/^2 televisions/.test(document.querySelector('#letin').innerText.trim())",'two at once are one question',60000);s=x.evaluate(SEE);shot(x,'two');ok(s['line'].startswith('2 televisions would like to join the call'),'and the first isn’t in it',s['line']);ok(t.evaluate(FACES)==0,'which still has no pictures')
    x.wait_for_timeout(900);x.tap('#letin [data-in=yes]');x.wait_for_timeout(300);s=x.evaluate(SEE);ok(not s['line'] and len(s['sent'])==2 and len(s['sent'][1].get('yes',[]))==2 and not set(s['sent'][1]['yes'])&set(s['sent'][0]['no']),'Let them is for those two',s['sent'])
    for y,n in((t2,'the second'),(t3,'the third')):until(y,"()=>[...document.querySelectorAll('#faces .face')].filter(f=>f.offsetWidth).length>1",f'{n} has everybody’s pictures',45000)
    shot(t2,'television');x.wait_for_timeout(3000);s=x.evaluate(SEE);shot(x,'after');ok(not s['line'] and 'come in' not in s['qm'] and x.locator('#tools').is_visible() and x.locator('#mic').is_visible(),'and nothing more is asked, and the second row is back',s);ok(t.evaluate(FACES)==0,'the first stays out');b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
