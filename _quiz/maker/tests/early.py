# Somebody with the link: before joining, the page says whose quiz it is and how far it has got, and nothing of who is in it; and while the service hasn't answered there is nothing to join. In before whoever runs it has opened it, they are told by name that they are in, what they wait for and who else is there
# python3 maker/tests/early.py [there, never, away, busy, slow, wait, begun]. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/early-{n}.png')
def phone(b,w,h):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    c.add_init_script("window.notes=[];addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{const t=document.querySelector('#u-say:not([hidden])')?.innerText;if(t&&notes.at(-1)!==t)notes.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true}))")
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def quiz(sides='people',n=1):return newquiz(title='Early',me='Gwen',cams=False,sides=sides,how=False,intro={'on':False},interval={'on':False},prank={'on':False},auto={'on':False},rounds=[R(f'rnd0000{i+1}',f'Round {i+1}',1,[('What is the longest river in Wales?','Towy')],show='each',rules={'now':True}) for i in range(n)])
TEXT="()=>document.querySelector('#root').innerText";LINE="()=>{const e=document.querySelector('#jw');return e.offsetHeight?e.textContent.replace(/\\s+/g,' ').trim():''}"
# What there is to press, or to type in, on the page for joining
WAYS="()=>[...document.querySelectorAll('#join :is(button,input,summary)')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden').map(e=>e.id||e.innerText)"
# Names that can be read: whole, on the screen and not under the buttons at the foot
NAMES="()=>[...document.querySelectorAll('.meet li')].filter(e=>{const r=e.getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=document.querySelector('#strip').getBoundingClientRect().top+1&&e.contains(m)}).map(e=>e.lastChild.data)"
def until(x,f,ms=8000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:return False
LATE="""ms=>{const W=WebSocket,F=fetch;window.WebSocket=class extends W{set onopen(f){super.onopen=e=>setTimeout(()=>f?.call(this,e),ms)}get onopen(){return super.onopen}set onmessage(f){super.onmessage=e=>setTimeout(()=>f?.call(this,e),ms)}get onmessage(){return super.onmessage}
addEventListener(k,f,o){return super.addEventListener(k,k==='open'||k==='message'?e=>setTimeout(()=>f.call(this,e),ms):f,o)}};window.fetch=async(...a)=>{const r=await F(...a);if(/\\/link\\//.test(String(a[0]?.url||a[0])))await new Promise(r=>setTimeout(r,ms));return r}}"""
def slow(b):
    "The service answers five seconds late"
    code,_=quiz();x=phone(b,375,553);x.context.add_init_script(f'({LATE})(5000)');x.goto(B+'#'+code);x.wait_for_timeout(3600);l=x.evaluate(WAYS);t=x.evaluate(LINE);shot(x,'slow');ok(not l and 'Opening the quiz' in t,'while the service says nothing, the page says that it is opening the quiz, and there is nothing to press',l,t)
    t=x.evaluate("()=>{const e=document.querySelector('#wait');return!!e&&getComputedStyle(e).visibility!=='hidden'&&!!e.offsetWidth}");ok(not t,'it doesn’t say that it waits for the quizmaster at the same time')
    ok(until(x,"()=>{const e=document.querySelector('#tname');return!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'}",15000),'once it answers there is the box for a name',x.evaluate(WAYS));t=x.evaluate(LINE);ok(t=='A quiz with Gwen. It hasn’t begun yet.','with whose quiz it is, and that it hasn’t begun',t)
    y=x.evaluate("()=>document.querySelector('#in').getBoundingClientRect().top");x.wait_for_timeout(6000);z=x.evaluate("()=>document.querySelector('#in').getBoundingClientRect().top");ok(abs(y-z)<30,'and the button stays where it came',y,z);x.tap('#in');x.wait_for_timeout(400);y=x.evaluate("()=>document.querySelector('#in').getBoundingClientRect().top");ok(abs(y-z)<30 and 'Type your name first' in x.inner_text('#tm'),'pressed without a name, it asks for one and stays under the finger',z,y);join(x,'Ivor');ok(until(x,"()=>/You’re in, Ivor!/.test(document.body.innerText)",20000),'a name is enough to be in');x.context.close()
# Where the line that says that the quiz is opening stands: its middle, how large it is, and the colours of the page behind it and of its words
OPENING="""()=>{const e=[...document.querySelectorAll('#opening,#jw')].find(e=>e.getClientRects().length&&/Opening the quiz/.test(e.textContent));if(!e)return null;const n=document.createRange();n.selectNodeContents(e);const r=n.getBoundingClientRect(),g=getComputedStyle(e.closest('#join')||e),s=getComputedStyle(e);return{x:(r.left+r.right)/2/innerWidth,y:(r.top+r.bottom)/2/innerHeight,size:parseFloat(s.fontSize),ground:g.backgroundColor,ink:s.color}}"""
def there(b):
    "The page asks whether there is such a quiz, and then for the quiz, and each answer is four seconds late: the same words stand in the middle all the time, in the quiz's own colours when this device knows them"
    code,_=quiz()
    for w,h,tv,known in[(390,664,0,0),(375,553,0,1),(960,540,1,0)]:
        x=page(b,'guide.html',w,h,tv=True) if tv else phone(b,w,h);c=x.context;c.add_init_script(f"({LATE})(4000);(()=>{{const F=fetch;window.fetch=async(...a)=>{{const r=await F(...a);if(/exists/.test(String(a[0]?.url||a[0])))await new Promise(r=>setTimeout(r,4000));return r}}}})()")
        if known:c.add_init_script("try{localStorage.setItem('quiz-lately',JSON.stringify([{code:'%s',at:Date.now(),t:'Early',look:'christmas'}]))}catch{}"%code)
        x.goto('about:blank');x.goto(B+'#'+code);at=f"{'a television' if tv else 'a phone'}, {w} by {h}";l=[]
        for n,ms in(('there',2000),('answer',3500)):x.wait_for_timeout(ms);l.append(x.evaluate(OPENING));shot(x,f'{n}-{w}')
        ok(all(o and abs(o['x']-.5)<.02 and abs(o['y']-.5)<.03 and o['size']>=28 for o in l),f'{at}: “Opening the quiz…” stands in the middle, large, through both waits',l);ok(all(o and o['ground']==('rgb(207, 50, 25)' if known else 'rgb(28, 20, 32)') and o['ink']=='rgb(255, 255, 255)' for o in l),f'{at}: '+('in the look of the quiz, which it has met before' if known else 'white on dark'),l);c.close()
def never(b):
    "No answer comes for a long time, first to whether there is such a quiz, and then from the quiz: after fifteen seconds the page says so, and has one button, which opens it again"
    code,_=quiz();SAYS="()=>document.body.innerText.replace(/\\s+/g,' ')";BUTTONS="()=>[...document.querySelectorAll('button,a,input')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('#lost')).map(e=>e.innerText)"
    for what,late in(('whether there is such a quiz','/exists/'),('the quiz','/none/')):
        x=phone(b,375,553);x.context.add_init_script(f"({LATE})({0 if 'exists' in late else 60000});(()=>{{const F=fetch;window.fetch=(...a)=>{late}.test(String(a[0]?.url||a[0]))?new Promise(()=>{{}}):F(...a)}})()");x.goto(B+'#'+code);empty=0
        for _ in range(26):
            x.wait_for_timeout(500);t=x.evaluate(SAYS);empty+='Opening the quiz' not in t
            if _==9:ok('This page goes on by itself' in t and not x.evaluate(BUTTONS),f'{what} doesn’t answer: after a few seconds it says that it goes on by itself',t)
        ok(not empty,f'{what} doesn’t answer: the page is never empty',empty);v=until(x,"()=>/It’s taking longer than usual\\. This page is still trying\\./.test(document.body.innerText)",6000);shot(x,'never-'+('exists' if 'exists' in late else 'link'));ok(v and x.evaluate(BUTTONS)==['Try again'],f'{what} doesn’t answer: after fifteen seconds it says so, with one button',x.evaluate(SAYS),x.evaluate(BUTTONS));o=x.evaluate(OPENING);ok(o and abs(o['x']-.5)<.02 and abs(o['y']-.5)<.05,'in the middle',o)
        x.evaluate('()=>{window.old=1}');x.tap('button:text-is("Try again")');ok(until(x,"()=>!window.old&&/Opening the quiz/.test(document.body.innerText)"),f'{what} doesn’t answer: Try again opens the page again',x.evaluate(SAYS));x.context.close()
def away(b):
    "The phone has no connection, from the first wait or from the second: the page says so in the middle, with nothing to press, stays where it is, and goes on without a press when the connection is back"
    code,_=quiz();SAYS="()=>document.body.innerText.replace(/\\s+/g,' ').trim()"
    OFF="""first=>{window.OFF=first;Object.defineProperty(Navigator.prototype,'onLine',{get:()=>!window.OFF});const W=WebSocket,F=fetch;window.WebSocket=class extends W{constructor(u,p){super(window.OFF?'ws://localhost:59999':u,p)}};window.fetch=async(...a)=>{const u=String(a[0]?.url||a[0]);if(window.OFF)throw new TypeError('Failed to fetch');const r=await F(...a);if(!first&&/exists/.test(u)){window.OFF=true;dispatchEvent(new Event('offline'))}return r}}"""
    for what,first in(('from the start','true'),('once it is known that there is such a quiz','false')):
        x=phone(b,390,664);x.context.add_init_script(f'({OFF})({first})');x.goto(B+'#'+code);x.evaluate('()=>{window.old=1}');x.wait_for_timeout(3000);l=[]
        for _ in range(3):l.append((x.evaluate(SAYS),x.evaluate(WAYS),x.locator('#lost').is_visible(),x.locator('#opening button,#jw button').count()));x.wait_for_timeout(5500)
        shot(x,'away-'+first);ok(all(a=='Opening the quiz… You’re offline. This page goes on by itself when you’re back.' and not w and not o and not n for a,w,o,n in l) and x.evaluate('()=>!!window.old') and x.url.endswith('#'+code),f'no connection {what}: for a quarter of a minute the page says so, once, and has nothing to press',l,x.url)
        x.evaluate("()=>{window.OFF=false;dispatchEvent(new Event('online'))}");ok(until(x,"()=>{const e=document.querySelector('#tname');return!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'}",8000) and x.evaluate('()=>!!window.old') and not x.locator('#lost').is_visible(),f'no connection {what}: once it is back the page goes on without a press',x.evaluate(SAYS));x.context.close()
def busy(b):
    "The service fails, or says that too many have asked from this home: the page asks again after a longer and longer while, stays where it is, and goes on when there is an answer"
    code,_=quiz();SAYS="()=>document.body.innerText.replace(/\\s+/g,' ').trim()"
    FAIL="kind=>{window.BAD=true;window.AT=[];const F=fetch;window.fetch=async(...a)=>{if(!/exists/.test(String(a[0]?.url||a[0])))return F(...a);AT.push(performance.now());return window.BAD?new Response(JSON.stringify({error:kind}),{status:kind==='wait'?429:500,headers:{'content-type':'application/json'}}):F(...a)}}"
    for kind,most in(('failed',4),('wait',1)):
        x=phone(b,390,664);x.context.add_init_script(f"({FAIL})('{kind}')");x.goto(B+'#'+code);x.evaluate('()=>{window.old=1}');x.wait_for_timeout(20000);l=x.evaluate('AT');gaps=[round((b_-a)/1000,1) for a,b_ in zip(l,l[1:])];t=x.evaluate(SAYS);ok(1<=len(l)<=most and gaps==sorted(gaps),f'“{kind}” for twenty seconds: asked at most {most} times, further and further apart',gaps);ok(x.evaluate('()=>!!window.old') and 'It’s taking longer than usual' in t,f'“{kind}”: the page stays and says how it is',t)
        x.evaluate("()=>{BAD=false}");ok(until(x,"()=>{const e=document.querySelector('#tname');return!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'}",31000) and x.evaluate('()=>!!window.old'),f'“{kind}”: and goes on by itself',x.evaluate(SAYS));x.context.close()
def wait(b,sides,w,h,others):
    at=f'{sides}, {w} by {h}, {len(others)+1} in';code,key=quiz(sides);x=phone(b,w,h);x.goto(B+'#'+code);x.wait_for_selector('#wait',state='attached');join(x,'Ivor')
    ok(until(x,"()=>document.querySelector('#wait')?.innerText==='You’re in, Ivor!'",5000),f'{at}: Ivor is told by name that he is in',x.evaluate(TEXT))
    t=x.evaluate(TEXT);ok('Gwen hasn’t started it yet' in t and 'opens by itself' in t,f'{at}: and what he waits for',t);x.wait_for_timeout(1500);l=x.evaluate('notes');ok(not any('Ivor' in s for s in l),f'{at}: no note tells him that Ivor has joined',l);G=[]
    for n in others:g=phone(b,390,664);g.goto(B+'#'+code);join(g,n);G.append(g)
    want=['Ivor',*others];until(x,"n=>document.querySelectorAll('.meet li').length>=n",arg=min(8,len(want)));x.wait_for_timeout(500);x.evaluate("()=>document.querySelector('.meet')?.scrollIntoView({block:'end'})");l=x.evaluate(NAMES);ok(l==want if len(want)<=8 else len(l)==9 and l[-1]=='and 2 more',f'{at}: he sees who else is in',l,x.evaluate(TEXT));shot(x,f'{sides}-{w}')
    for y in[x,*G]:y.context.close()
def begun(b):
    code,key=quiz(n=3);m=phone(b,390,664);m.goto(B+'#'+code);join(m,'Mia');r=page(b,'guide.html',1100,760);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next')
    for n in(1,2):
        for _ in range(16):
            if m.evaluate("n=>document.querySelector('#top')?.innerText.startsWith(n+'.')&&!!document.querySelector('#root .q')",n):break
            r.click('#next',force=True);r.wait_for_timeout(500)
            if r.locator('#dlg[open]').count():r.locator('#dlg button').last.click()
            r.wait_for_timeout(300)
        ok(m.evaluate("()=>document.querySelector('#top')?.innerText").startswith(f'{n}.'),f'the quiz is in round {n}',m.inner_text('body')[:200],r.inner_text('body')[:300]);x=phone(b,375,553);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(500);t=x.evaluate(LINE);shot(x,f'begun-{n}');ok(t==f'A quiz with Gwen. It has begun: round {n} of 3.',f'a link opened in round {n}: whose quiz it is, and how far it has got',t);t=x.inner_text('#join');ok('Mia' not in t,'and not who is in it',t);r_=x.evaluate("()=>{const b=document.querySelector('#in').getBoundingClientRect();return b.bottom<=innerHeight}");ok(r_,'Join is in sight on a small phone without scrolling');x.context.close()
    m.context.close();r.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for k in sys.argv[1:]or['there','never','away','busy','slow','wait','begun']:
        try:
            if k=='there':there(b)
            if k=='never':never(b)
            if k=='away':away(b)
            if k=='busy':busy(b)
            if k=='slow':slow(b)
            if k=='wait':wait(b,'people',390,664,['Nia','Cat']);wait(b,'teams',390,664,['The Red Dragons']);wait(b,'people',375,553,['Nia','Cat','Bob','Ann','Dan','Eve','Fay','Guy','Hal'])
            if k=='begun':begun(b)
        except Exception as e:ok(False,k+' stopped: '+str(e)[:300])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
