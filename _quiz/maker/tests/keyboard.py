# On something like an iPhone, a press on what is typed in leaves the field with the keyboard: Join on the first page, twice, and the name in a game with friends
import os,sys,re;sys.path[:0]=[os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),os.path.dirname(os.path.abspath(__file__))]
from kit import *;import engine
bad=[]
def want(what,got,is_):print('ok ' if got==is_ else 'NO ',what,got);got==is_ or bad.append(what)
APPLE="try{Object.defineProperty(HTMLInputElement.prototype,'switch',{configurable:true,value:false});Object.defineProperty(Navigator.prototype,'vibrate',{configurable:true,value:undefined})}catch{}"
A="()=>document.activeElement?.id||document.activeElement?.tagName"
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS,sheet=True);c=b.new_context(viewport={'width':390,'height':664},has_touch=True,**({} if engine.WEBKIT else {'is_mobile':True}));c.add_init_script(APPLE);x=c.new_page();x.on('pageerror',lambda e:print('ERR',str(e)[:200]));x.goto(B);x.wait_for_timeout(1500)
    print('labels',x.evaluate("document.querySelectorAll('.tk').length"),x.evaluate("matchMedia('(pointer:coarse)').matches"))
    def tap(t):r=x.evaluate("t=>{const e=[...document.querySelectorAll('#cut .more_')].find(e=>e.textContent===t),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}",t);x.touchscreen.tap(*r)
    for k in(1,2):
        tap('Join');x.wait_for_timeout(120);want(f'Join, time {k}, at once',x.evaluate(A),'code');x.wait_for_timeout(1500);want(f'Join, time {k}, afterwards',x.evaluate(A),'code');x.evaluate('document.activeElement.blur()');x.wait_for_timeout(700)
        for y in(300,560):x.touchscreen.tap(195,y);x.wait_for_timeout(300);want(f'a press at {y}',x.evaluate(A),'code');x.evaluate('document.activeElement.blur()');x.wait_for_timeout(500)
        x.touchscreen.tap(36,36);x.wait_for_timeout(1600)
    # Whether games can be begun is the service's to say, and isn't asked here
    c.route(re.compile(r'/api/friends$'),lambda r:r.abort())
    x.goto(B+'friends.html');x.wait_for_timeout(1500);r=x.evaluate("(()=>{const e=[...document.querySelectorAll('#cut .more_')].find(e=>/everything/.test(e.textContent)).getBoundingClientRect();return[e.left+e.width/2,e.top+e.height/2]})()");x.touchscreen.tap(*r);x.wait_for_timeout(1900)
    HERE="()=>[document.querySelector('#cut canvas')?.seen?.map(l=>l.t??l).join(' | ')||'',document.getElementById('name')?.getBoundingClientRect().width||0,[[230,130],[330,40]].map(p=>document.elementsFromPoint(...p).slice(0,3).map(e=>e.tagName+'#'+e.id+'.'+e.className).join(' ')).join(' / ')].join('  ')"
    print('on the page:',str(x.evaluate(HERE))[:400])
    for p in((230,130),(330,40)):x.touchscreen.tap(*p);x.wait_for_timeout(300);want(f'the name, a press at {p}',x.evaluate(A),'name');print('   then:',str(x.evaluate(HERE))[:300]);x.evaluate('document.activeElement.blur()');x.wait_for_timeout(700)
    b.close()
print('NOT RIGHT',bad) if bad else print('all right');sys.exit(1 if bad else 0)
