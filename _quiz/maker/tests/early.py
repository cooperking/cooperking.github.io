# Somebody with the link: before joining, the page says whose quiz it is and how far it has got, and nothing of who is in it; and while the service hasn't answered there is nothing to join. In before whoever runs it has opened it, they are told by name that they are in, what they wait for and who else is there
# python3 maker/tests/early.py [slow, wait, begun]. SHOTS: where to put pictures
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
    for k in sys.argv[1:]or['slow','wait','begun']:
        try:
            if k=='slow':slow(b)
            if k=='wait':wait(b,'people',390,664,['Nia','Cat']);wait(b,'teams',390,664,['The Red Dragons']);wait(b,'people',375,553,['Nia','Cat','Bob','Ann','Dan','Eve','Fay','Guy','Hal'])
            if k=='begun':begun(b)
        except Exception as e:ok(False,k+' stopped: '+str(e)[:300])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
