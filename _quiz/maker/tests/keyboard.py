# A phone's own keyboard over the page, with and without cameras: whatever is typed in stays in sight above it, with its question. A phone with a camera on showed an empty screen while its keyboard was up until 27 December 2026, as no test had both
# python3 maker/tests/keyboard.py [part of a name]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
only=sys.argv[1] if len(sys.argv)>1 else '';SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# Stands in for the keyboard of an iPhone, which says so through visualViewport. It covers the foot of the page, which doesn't get any smaller, or, as on iOS 26, the page gets as short as what is left. As a simulated iPhone 17 Pro had it: innerHeight 404, visualViewport 404, offsetTop and scrollY 310 of a page of 714. Safari moves the page up by all it can when it hasn't made room for the box, and innerHeight no longer tells of a keyboard
KEYS="""(()=>{const KB=%d,SHORTER=%d;let up=false,t=0,put=false,off=0;const tall=Object.getOwnPropertyDescriptor(window,"innerHeight").get.bind(window),to=window.scrollTo.bind(window);window.__back=0;let insists=0,by=0;const push=()=>{off=by;E.dispatchEvent(new Event('scroll'));dispatchEvent(new Event('scroll'))};window.__push=(n,times)=>{by=n;insists=times;push()};window.scrollTo=(...a)=>{if(off)window.__back++;off=0;to(...a);if(insists>0){insists--;setTimeout(push,30)}};if(SHORTER)Object.defineProperty(window,"innerHeight",{configurable:true,get:()=>tall()-(up?KB:0)});const y=Object.getOwnPropertyDescriptor(window,"scrollY").get.bind(window);if(SHORTER)Object.defineProperty(window,"scrollY",{configurable:true,get:()=>off||y()});addEventListener('pointerdown',()=>{put=false},true);window.__away=()=>{put=true;document.activeElement.blur()};const E=new EventTarget(),v={get height(){return tall()-(up?KB:0)},get width(){return innerWidth},get scale(){return 1},get offsetTop(){return off},get offsetLeft(){return 0},get pageTop(){return scrollY},addEventListener:(...a)=>E.addEventListener(...a),removeEventListener:(...a)=>E.removeEventListener(...a)};
Object.defineProperty(window,'visualViewport',{configurable:true,get:()=>v});const look=()=>{const a=document.activeElement,on=!put&&!!a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/checkbox|radio|range|file|button/.test(a.type))&&!a.readOnly;if(on===up){clearTimeout(t);t=0;return}if(t)return;t=setTimeout(()=>{t=0;up=on;window.__kb=on;off=0;E.dispatchEvent(new Event('resize'));if(SHORTER){dispatchEvent(new Event('resize'));setTimeout(()=>{const b=document.activeElement.getBoundingClientRect().bottom;if(up&&b>v.height){off=KB;E.dispatchEvent(new Event('scroll'));dispatchEvent(new Event('scroll'))}},150)}},on?250:120)};setInterval(look,50)})()"""
# Where the box that is being typed in is, and which words of the page can be read above the keyboard
SEE="""()=>{const up=visualViewport.offsetTop,bot=up+visualViewport.height,a=document.activeElement,b=a.getBoundingClientRect(),at=(x,y)=>document.elementFromPoint(x,y),w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=[];let n;while(n=w.nextNode()){const t=n.data.trim(),e=n.parentElement;if(!t||/SCRIPT|STYLE/.test(e.tagName)||getComputedStyle(e).visibility==='hidden')continue;const r=document.createRange();r.selectNodeContents(n);const c=r.getClientRects()[0];if(!c||c.top<up-6||c.bottom<2||c.top>bot-4||c.right<=0||c.left>=innerWidth)continue;const h=at(Math.max(1,Math.min(innerWidth-2,c.left+c.width/2)),Math.max(1,Math.min(bot-2,c.top+c.height/2)));if(h&&(e.contains(h)||h.contains(e)&&h!==document.body&&h!==document.documentElement))o.push(t)}
const h=at(b.left+b.width/2,b.top+b.height/2);return{kb:!!window.__kb,box:a.matches('input,textarea'),top:Math.round(b.top),bottom:Math.round(b.bottom),up,bot,open:!!h&&(h===a||a.contains(h)||h.contains(a)&&h!==document.body),words:o.join(' ')}}"""
Q=[('Which town is called the lungs of London by its council?','Croydon'),('What is the longest river in Wales?','Towy'),('Which planet is the largest?','Jupiter'),('Who wrote Emma?','Jane Austen')]
long='In an old Welsh tale a red dragon fought a white one under a hill every night: what is the name of the boy who told the king why his walls fell?'
q=lambda y,t,a,x={}:{'t':t,'a':a,'n':'','p':1,'y':y,'x':x}
PIC={'k':'yt','id':'dQw4w9WgXcQ'}
ROUNDS={
 'one question at a time':(R('rnd00001','Rivers',1,[(long,'Merlin'),*Q],show='each'),'merlin|dragon|walls'),
 'all on one screen':(R('rnd00001','Cryptic',2,Q,eg=[],late=True),'river|planet|Emma|Croydon|lungs'),
 'one after another, then all of them':(R('rnd00001','Food',3,Q),'river|planet|Emma|lungs|Round 1'),
 'numbers':({**R('rnd00001','How many',4,[],show='each'),'q':[q('number','How many steps are there to the top of the Eiffel Tower, if you walk?','1665',{'n':'1665','win':'close','by':0,'unit':'steps'})]},'steps|Eiffel'),
 'a list':({**R('rnd00001','Lists',5,[],show='each'),'q':[q('list','Name the planets of the solar system that are nearer to the Sun than Jupiter','',{'l':['Mercury','Venus','Earth','Mars'],'n':4})]},'planets|Jupiter|Sun'),
 'the bonus question':({**R('rnd00001','Bonus',6,Q[:1]),'bonus':{'t':'Name the film','a':'Casablanca','n':'1942'}},'film|lungs|Round 1'),
}
def stopped(b):
    "Says what each page that is still open shows, and what there is to press in its foot, and closes them"
    for c in engine.contexts(b):
        for x in c.pages:
            try:print('   stopped:',x.evaluate("()=>{const v=e=>e&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible',w=e=>(e.innerText||e.getAttribute('aria-label')||e.id).replace(/\\s+/g,' ').trim();return'the controls are '+(v(document.getElementById('ctl'))?'open over it':'shut')+' | in the foot: '+[...document.querySelectorAll('#strip button,#auto button,#tray button')].filter(v).map(b=>w(b)+(b.disabled?' (off)':'')).filter((t,i,l)=>l.indexOf(t)===i).join(', ')+' | '+document.body.innerText.replace(/\\s+/g,' ').slice(0,600)}"),flush=True)
            except Exception as e:print('   stopped, and the page can’t be read:',str(e)[:200],flush=True)
        c.close()
def play(b,name,cams,w,h,kb,shorter=False):
    r,want=ROUNDS[name];code,key=newquiz(title='Keys',me='John',cams=True,sides='people',plays=True,wrote='count',auto={'on':True,'read':1,'think':60,'tell':3},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[r])
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script(KEYS%(kb,shorter));c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'{name}: an error',str(e)[:200]))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.wait_for_timeout(200);x.tap('#in:visible' if cams else '#in2:visible');at=f'{name}, {w} by {h}, '+('with the camera on' if cams else 'without a camera')+(', where the page gets shorter' if shorter else '')
    x.wait_for_function(f"()=>document.body.classList.contains('cams')==={'true' if cams else 'false'}")
    # Start was pressed on the controls, so the quiz begins by itself. Its button is in the foot of the page for a moment until then
    BOX=':is(#sheet,#root) :is(input[data-r],.yin input):visible';n=2 if name=='the bonus question' else 1
    for k in range(n):
        x.wait_for_selector(BOX,timeout=60000);x.wait_for_timeout(900);x.locator(BOX).first.tap();x.wait_for_timeout(900);s=x.evaluate(SEE)
        if SHOTS:x.screenshot(path=f"{SHOTS}/keys-{name.replace(' ','_')[:18]}-{w}-{'cam' if cams else 'no'}-{k}{'-shorter' if shorter else ''}.png")
        ok(s['kb'] and s['box'] and s['top']>=s['up'] and s['bottom']<=s['bot']+1 and s['open'],f'{at}: the box is in sight above the keyboard',s);ok(re.search(want,s['words'],re.I),f'{at}: and so is what it is for',s['words'][:200] or 'nothing at all')
        x.keyboard.type('Answer',delay=40);x.wait_for_timeout(300);s=x.evaluate(SEE);ok(s['box'] and s['bottom']<=s['bot']+1 and s['top']>=s['up'] and re.search(want+'|writing one',s['words'],re.I),f'{at}: still so while typing',s)
        x.evaluate("__away()");x.wait_for_timeout(700);s=x.evaluate("()=>[document.body.classList.contains('kb'),scrollY,document.getElementById('root').getBoundingClientRect().height]");ok(not s[0] and s[1]==0 and s[2]>60,f'{at}: and the whole page is back when the keyboard has gone',s)
        if k+1<n:x.click('#auto [data-do=skip]');x.wait_for_function("()=>/Name the film/.test(document.getElementById('root').innerText)",timeout=60000)
    c.close()
def laptop(b):
    "A computer puts the cursor in the box by itself. Its window made shorter meanwhile is no keyboard: the foot stays"
    code,key=newquiz(title='Keys',me='John',cams=False,plays=True,wrote='count',auto={'on':True,'read':1,'think':60,'tell':3},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[R('rnd00001','Rivers',1,Q,show='each')])
    c=b.new_context(viewport={'width':1920,'height':1080});c.set_default_timeout(30000);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,'a laptop: an error',str(e)[:200]))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.wait_for_timeout(200);x.click('#in:visible')
    see="()=>({kb:document.body.classList.contains('kb'),box:document.activeElement.matches('input[data-r]'),foot:document.getElementById('strip').offsetHeight})"
    x.wait_for_function("()=>document.activeElement.matches('input[data-r]')",timeout=60000);x.wait_for_timeout(500);s=x.evaluate(see);ok(not s['kb'] and s['foot']>30,'a laptop: the cursor is in the box, and the foot is there',s)
    x.set_viewport_size({'width':1920,'height':945});x.wait_for_timeout(1500);s=x.evaluate(see);ok(s['box'] and not s['kb'] and s['foot']>30,'a laptop: also when its window is made shorter',s);c.close()
def pushes(b):
    "Safari moves the page while the keyboard is up, and again each time it is put back: a small move is left alone, and a large one isn't fought over"
    code,key=newquiz(title='Keys',me='John',cams=False,plays=True,wrote='count',auto={'on':True,'read':1,'think':60,'tell':3},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[R('rnd00001','Rivers',1,Q,show='each')])
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script(KEYS%(260,1));c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,'pushes: an error',str(e)[:200]))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.evaluate('__away()');x.wait_for_timeout(500);x.tap('#in:visible',force=True);f=x.locator('#sheet input[data-r]:visible').first;f.wait_for();x.wait_for_timeout(1500);f.tap();x.wait_for_timeout(1000)
    for n,times,least,most,t in((19,20,0,0,'a move of 19, which hides nothing, is left alone'),(120,0,1,1,'one of 120 is put back'),(120,20,1,3,'and when Safari insists, three times at the most')):
        x.evaluate("()=>{__away()}");x.wait_for_timeout(500);f.tap();x.wait_for_timeout(1000);x.evaluate("()=>{window.__back=0}");x.evaluate("([n,t])=>__push(n,t)",[n,times]);x.wait_for_timeout(1500);k=x.evaluate('__back');ok(least<=k<=most,f'the page is moved while somebody types: {t}',k)
    c.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for name in engine.share([*ROUNDS,'laptop','pushes']):
            if only not in name:continue
            if name in('laptop','pushes'):
                try:(laptop if name=='laptop' else pushes)(b)
                except Exception as e:ok(False,name+' stopped',str(e)[:400]);stopped(b)
                continue
            for cams,w,h,kb,shorter in ((True,390,664,336,False),(False,390,664,336,False),(True,375,553,260,False),(True,390,664,260,True),(False,390,664,260,True)):
                if cams and not engine.has(b,'calls'):continue
                try:play(b,name,cams,w,h,kb,shorter)
                except Exception as e:ok(False,f'{name} {cams} {w} {shorter} stopped',str(e)[:400]);stopped(b)
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
