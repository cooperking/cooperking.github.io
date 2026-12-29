# A press counts for the button that it went down on, also where the words on that button are written again, or the button itself is drawn again, before it is let go. Safari sends no click then, and no browser does for a button that has gone
# python3 maker/tests/held.py [rules|start|controls|marks|choice|buzzer]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine
from mates import join
from still import Still
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def until(x,f,t,ms=20000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:ok(False,t,x.inner_text('body')[:300]);return False
AT="b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}"
def held(x,b,f,away=0):
    "Presses the middle of a button, lets something happen, and lets go there or so many pixels beside it. Whether the button was drawn again meanwhile"
    b=b.element_handle();p=b.evaluate(AT);x.mouse.move(*p);x.mouse.down();f();x.wait_for_timeout(60);x.mouse.move(p[0]+away,p[1]);x.mouse.up();x.wait_for_timeout(250);return not b.evaluate('b=>b.isConnected')
PLAIN=dict(cams=False,after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False});FOOD=[('Where is Paphos harbour?','Cyprus'),('What is hummus made from?','Chickpeas')]
def controls_(b,**k):
    code,key=newquiz(**{**PLAIN,**dict(title='Held',me='Ivy',rounds=[R('rnd00001','Food',1,FOOD,show='each')])},**k);x=page(b,f'run.html#{code}-{key}',1200,800);x.wait_for_function("()=>/on/.test(document.querySelector('#st')?.className)");return code,key,x

def rules(b):
    "every way that a button can change while it is held"
    s=Still(b,'Ann',800,700);x=s.x;s.ask({'t':'Capital of Wales?','a':'Cardiff','p':1})
    HTML='<button id="t1" data-a="1" style="font:20px sans-serif;padding:20px 60px;color:#000;background:#fff"><span>Go on</span></button>'
    def one(name,js,most,html=HTML,away=0,first=''):
        x.evaluate("h=>{document.querySelector('#try')?.remove();const d=document.createElement('div');d.id='try';d.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;background:#fff;z-index:99';d.innerHTML=h;document.body.append(d);window.HITS=[];d.addEventListener('click',e=>{const b=e.target.closest('button,a');if(b)HITS.push([b.id||b.dataset.a,e.detail])})}",html)
        if first:x.evaluate(first)
        held(x,x.locator('#try button,#try a').first,lambda:x.evaluate(js),away);x.wait_for_timeout(200);h=x.evaluate('HITS');ok(len(h)==most and all(d==1 for _,d in h),f'{name}: '+('one press' if most else 'nothing is pressed'),h)
    T="document.querySelector('#t1')";W="document.querySelector('#try')"
    one('nothing changes','()=>{}',1);one('the same words are written again',f"()=>{{const s={T}.firstChild;s.textContent=s.textContent}}",1);one('other words are written',f"()=>{{{T}.textContent='Carry on'}}",1);one('everything in the button is drawn again',f"()=>{{const b={T};b.innerHTML=b.innerHTML}}",1);one('the button is drawn again as it was',f"()=>{{const b={T};b.outerHTML=b.outerHTML}}",1)
    one('drawn again further down',f"()=>{{{W}.innerHTML='<p style=\"height:300px\">New</p><div></div>'.replace('<div></div>',{W}.innerHTML)}}",0);one('another button comes in its place',f"()=>{{const b={T};b.outerHTML=b.outerHTML.replace('data-a=\"1\"','data-a=\"2\"')}}",0);one('it says something else when it is drawn again',f"()=>{{const b={T};b.outerHTML=b.outerHTML.replace('Go on','Stop')}}",0)
    one('two of the same come in its place',f"()=>{{const b={T};b.outerHTML=b.outerHTML+b.outerHTML}}",0);one('it goes',f"()=>{T}.remove()",0);one('it can’t be pressed any more',f"()=>{{const b={T};b.textContent='Go on';b.disabled=true}}",0);one('something else covers it',f"()=>{{{T}.textContent='Go on';{W}.insertAdjacentHTML('beforeend','<div style=\"position:fixed;inset:0;background:#eee\"></div>')}}",0)
    one('it is let go beside the button',f"()=>{{{T}.textContent='Go on'}}",0,away=400);one('one that acts as it goes down isn’t pressed again',f"()=>{{{T}.textContent='Go on'}}",0,first=f"()=>{{const b={T};b.onpointerdown=e=>e.preventDefault();b.onclick=e=>e.isTrusted&&e.stopPropagation()}}")
    one('a link whose words are written again',"()=>{document.querySelector('#try a').textContent='There'}",1,html='<a href="#" id="t2" onclick="event.preventDefault()" style="display:inline-block;padding:40px;color:#000">Here</a>')
    x.evaluate("()=>{window.WAS=QZ.where}");one('the page shows another question by then, and other words on the button',f"()=>{{{T}.textContent='Carry on';QZ.where=()=>'another'}}",0);x.evaluate("()=>{QZ.where=WAS}");one('the page shows another question by then, with the same button',f"()=>{{const b={T};b.outerHTML=b.outerHTML;QZ.where=()=>'another'}}",0);x.evaluate("()=>{QZ.where=WAS}")
    if b.browser_type.name=='chromium':
        c=x.context.new_cdp_session(x);x.evaluate("()=>{HITS.length=0;document.querySelector('#try').innerHTML="+json.dumps(HTML)+"}");p=x.locator('#t1').evaluate(AT);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':p[0],'y':p[1]}]});x.wait_for_timeout(100);x.evaluate(f"()=>{{const b={T};b.outerHTML=b.outerHTML}}");x.wait_for_timeout(100);c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});x.wait_for_timeout(900);h=x.evaluate('HITS');ok(len(h)==1,'under a finger, drawn again as it was: one press',h)
        # The browser's own click comes after the press has been made up for, and each press draws the button again
        x.evaluate("()=>{const w=setTimeout;window.setTimeout=(f,ms,...a)=>ms===350?(f(),0):w(f,ms,...a);HITS.length=0;const d=document.querySelector('#try');d.innerHTML="+json.dumps(HTML)+";d.addEventListener('click',()=>{d.innerHTML=d.innerHTML})}");c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':p[0],'y':p[1]}]});x.wait_for_timeout(100);x.evaluate(f"()=>{{const b={T};b.outerHTML=b.outerHTML}}");x.wait_for_timeout(100);c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});x.wait_for_timeout(900);h=x.evaluate('HITS');ok(len(h)==1,'the browser’s own click comes late, on a button that is newer still: one press',h)
    s.close()
def start(b):
    "Start the quiz, on the players' page of whoever made it, while somebody joins"
    code,key=newquiz(**PLAIN,title='Held',me='Ivy',auto={'on':True,'read':2,'think':60,'tell':60},rounds=[R('rnd00001','Food',1,FOOD,show='each')]);c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);bet=page(b,'#'+code,390,844,signed=False);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ivy');x.wait_for_timeout(1500)
    def comes():join(bet,'Bet');until(x,"()=>/Bet/.test(document.querySelector('#tlist').textContent)",'Bet comes while Start the quiz is held')
    cat=page(b,'#'+code,390,844,signed=False);cat.wait_for_selector('#tname',state='visible');cat.wait_for_timeout(500);its=cat.evaluate('QZ.where()');held(x,x.locator('#in'),comes);was=bet.evaluate('QZ.where()');ok(until(x,"()=>/Paphos/.test(document.querySelector('#root').innerText)",'Start the quiz is held while Bet comes, and the quiz begins'),'the quiz begins');ok(bet.evaluate('QZ.where()')!=was,'a player’s page says which question it shows');ok(cat.evaluate('QZ.where()')==its,'the page of somebody who hasn’t joined says the same all along, so that joining counts as the quiz goes on');ok('Ivy' in str(call('GET',f'/api/quiz?code={code}',None,key)[1]['sync'].get('tn')),'with Ivy in it')
def controls(b):
    "Next on the controls, while somebody joins"
    code,key,x=controls_(b);bet=page(b,'#'+code,390,844,signed=False);x.wait_for_timeout(1000);was=x.inner_text('#now')
    def comes():join(bet,'Bet');until(x,"()=>/Bet/.test(document.body.innerText)",'Bet comes while Next is held')
    held(x,x.locator('#next'),comes);x.wait_for_timeout(1200);now=x.inner_text('#now');ok(now!=was,'Next is held while Bet comes, and the quiz goes on',now);x.wait_for_timeout(1200);ok(x.inner_text('#now')==now,'by one step',now,x.inner_text('#now'))
def marks(b):
    "a mark on the controls, while another mark comes from the same quizmaster's other screen"
    code,key,x=controls_(b);l=[]
    for n in ('Bet','Owen'):p=page(b,'#'+code,390,844,signed=False);join(p,n);l.append(p)
    BOX=':is(#root,#sheet) input[data-r]:visible'
    for _ in range(6):
        if l[1].locator(BOX).count():break
        x.click('#next');x.wait_for_timeout(900)
    for p,t in zip(l,('Crete','Malta')):f=p.locator(BOX).first;f.fill(t);f.press('Enter')
    x.wait_for_timeout(1000);M=lambda t,v:f"#priv [data-mk='{v}'][aria-label*='{t}']"
    for _ in range(8):
        if x.locator(M('Malta',1)).count():break
        x.click('#next');x.wait_for_timeout(900)
    if not until(x,"s=>!!document.querySelector(s)",'the answers are there to mark',arg=M('Malta',1)):return
    y=page(b,f'run.html#{code}-{key}',1200,800);y.wait_for_selector(M('Malta',.5),timeout=30000)
    def comes():y.click(M('Malta',.5));until(x,"s=>document.querySelector(s)?.getAttribute('aria-pressed')==='true'",'the other mark comes while this one is held',arg=M('Malta',.5))
    again=held(x,x.locator(M('Crete',1)),comes);x.wait_for_timeout(800);print('     the button was drawn again:',again,flush=True);on=lambda t,v:x.locator(M(t,v)).first.get_attribute('aria-pressed')=='true'
    ok(again,'the button that is held is drawn again');ok(on('Crete',1),'and Bet’s answer is marked right all the same',x.inner_text('#priv')[:200]);ok(on('Malta',.5) and not on('Malta',1),'and Owen’s has the mark it was given')
def choice(b):
    "a choice, while the same question is drawn again, and while the next one comes"
    s=Still(b,'Ann',800,700);x=s.x;O=['Yes','No'];one={'t':'Is the Towy longer than the Teifi?','a':'Yes','o':O,'p':1};two={**one,'t':'Is Wales larger than Scotland?','a':'No'};Y=':is(#root .opts,#sheet .choose) button:visible'
    s.ask(one);s.sent.clear();held(x,x.locator(Y,has_text='Yes').first,lambda:s.ask(one,fresh=False));x.wait_for_timeout(900);l=[m['ans'] for m in s.sent if 'ans' in m];ok(len(l)>=1 and l[-1]['q']==s.i and 'Yes' in l[-1]['t'],'Yes is held while the question is drawn again: it is the answer',l)
    s.ask(one);s.sent.clear();held(x,x.locator(Y,has_text='Yes').first,lambda:s.ask(two));x.wait_for_timeout(900);l=[m['ans'] for m in s.sent if 'ans' in m and m['ans']['q']==s.i];ok(not l,'Yes is held while the next question comes: nothing is answered to that',l);s.close()
def buzzer(b):
    "the buzzer, which goes off as it is pressed, whatever comes before it is let go"
    s=Still(b,'Ann',800,700);x=s.x;q={'t':'Capital of Wales?','a':'Cardiff','p':1};s.ask(q,buzz={'id':'b1','on':True,'out':[]});x.wait_for_selector('#buzz',timeout=9000);x.wait_for_timeout(600);s.sent.clear()
    held(x,x.locator('#buzz'),lambda:s.ask(q,fresh=False,buzz={'id':'b1','on':True,'out':[]}));x.wait_for_timeout(500);l=[m for m in s.sent if 'buzz' in m];ok(len(l)==1,'the buzzer is held while the question is drawn again: it buzzes once',l);s.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for f in (rules,start,controls,marks,choice,buzzer):
            if len(sys.argv)>1 and sys.argv[1]!=f.__name__:continue
            print('--',f.__doc__,flush=True);b=engine.launch(pw,args=['--disable-gpu'])
            try:f(b)
            except Exception as e:ok(False,f'{f.__name__} stopped',str(e)[:500])
            b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
