# A phone's own keyboard over the page, with and without cameras: whatever is typed in stays in sight above it, with its question. A phone with a camera on showed an empty screen while its keyboard was up until 27 December 2026, as no test had both
# python3 maker/tests/keyboard.py [part of a name]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
only=sys.argv[1] if len(sys.argv)>1 else '';SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# Stands in for the keyboard of an iPhone: it covers the foot of the page, which doesn't get any smaller, and says so through visualViewport
KEYS="""(()=>{const KB=%d;let up=false,t=0,put=false;addEventListener('pointerdown',()=>{put=false},true);window.__away=()=>{put=true;document.activeElement.blur()};const E=new EventTarget(),v={get height(){return innerHeight-(up?KB:0)},get width(){return innerWidth},get scale(){return 1},get offsetTop(){return 0},get offsetLeft(){return 0},get pageTop(){return scrollY},addEventListener:(...a)=>E.addEventListener(...a),removeEventListener:(...a)=>E.removeEventListener(...a)};
Object.defineProperty(window,'visualViewport',{configurable:true,get:()=>v});const look=()=>{const a=document.activeElement,on=!put&&!!a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/checkbox|radio|range|file|button/.test(a.type))&&!a.readOnly;if(on===up){clearTimeout(t);t=0;return}if(t)return;t=setTimeout(()=>{t=0;up=on;window.__kb=on;E.dispatchEvent(new Event('resize'))},on?250:120)};setInterval(look,50)})()"""
# Where the box that is being typed in is, and which words of the page can be read above the keyboard
SEE="""()=>{const bot=visualViewport.height,a=document.activeElement,b=a.getBoundingClientRect(),at=(x,y)=>document.elementFromPoint(x,y),w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=[];let n;while(n=w.nextNode()){const t=n.data.trim(),e=n.parentElement;if(!t||/SCRIPT|STYLE/.test(e.tagName)||getComputedStyle(e).visibility==='hidden')continue;const r=document.createRange();r.selectNodeContents(n);const c=r.getClientRects()[0];if(!c||c.bottom<2||c.top>bot-4||c.right<=0||c.left>=innerWidth)continue;const h=at(Math.max(1,Math.min(innerWidth-2,c.left+c.width/2)),Math.max(1,Math.min(bot-2,c.top+c.height/2)));if(h&&(e.contains(h)||h.contains(e)&&h!==document.body&&h!==document.documentElement))o.push(t)}
const h=at(b.left+b.width/2,b.top+b.height/2);return{kb:!!window.__kb,box:a.matches('input,textarea'),top:Math.round(b.top),bottom:Math.round(b.bottom),bot,open:!!h&&(h===a||a.contains(h)||h.contains(a)&&h!==document.body),words:o.join(' ')}}"""
Q=[('Which town is called the lungs of London by its council?','Croydon'),('What is the longest river in Wales?','Towy'),('Which planet is the largest?','Jupiter'),('Who wrote Emma?','Jane Austen')]
long='In Greek mythology, if nectar is the drink of the gods of Mount Olympus, what is the name of the food that they eat with it at their feasts?'
q=lambda y,t,a,x={}:{'t':t,'a':a,'n':'','p':1,'y':y,'x':x}
PIC={'k':'yt','id':'dQw4w9WgXcQ'}
ROUNDS={
 'one question at a time':(R('rnd00001','Rivers',1,[(long,'Ambrosia'),*Q],show='each'),'ambrosia|nectar|food'),
 'all on one screen':(R('rnd00001','Cryptic',2,Q,eg=[],late=True),'river|planet|Emma|Croydon|lungs'),
 'one after another, then all of them':(R('rnd00001','Food',3,Q),'river|planet|Emma|lungs|Round 1'),
 'numbers':({**R('rnd00001','How many',4,[],show='each'),'q':[q('number','How many steps are there to the top of the Eiffel Tower, if you walk?','1665',{'n':'1665','win':'close','by':0,'unit':'steps'})]},'steps|Eiffel'),
 'a list':({**R('rnd00001','Lists',5,[],show='each'),'q':[q('list','Name the planets of the solar system that are nearer to the Sun than Jupiter','',{'l':['Mercury','Venus','Earth','Mars'],'n':4})]},'planets|Jupiter|Sun'),
 'the bonus question':({**R('rnd00001','Bonus',6,Q[:1]),'bonus':{'t':'Name the film','a':'Unforgiven','n':'1992'}},'film|lungs|Round 1'),
}
def play(b,name,cams,w,h,kb):
    r,want=ROUNDS[name];code,key=newquiz(title='Keys',me='John',cams=True,sides='people',plays=True,wrote='count',auto={'on':True,'read':1,'think':60,'tell':3},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[r])
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);c.set_default_timeout(30000);c.add_init_script(KEYS%kb);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'{name}: an error',str(e)[:200]))
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','John');x.wait_for_timeout(200);x.tap('#in:visible' if cams else '#in2:visible');at=f'{name}, {w} by {h}, '+('with the camera on' if cams else 'without a camera')
    x.wait_for_function(f"()=>document.body.classList.contains('cams')==={'true' if cams else 'false'}")
    # Whoever pressed Start on the controls sees this button for a moment, until the quiz begins by itself
    x.wait_for_timeout(1000)
    if x.locator('#auto [data-do=start]').is_visible():x.tap('#auto [data-do=start]')
    BOX=':is(#sheet,#root) :is(input[data-r],.yin input):visible';n=2 if name=='the bonus question' else 1
    for k in range(n):
        x.wait_for_selector(BOX,timeout=60000);x.wait_for_timeout(900);x.locator(BOX).first.tap();x.wait_for_timeout(900);s=x.evaluate(SEE)
        if SHOTS:x.screenshot(path=f"{SHOTS}/keys-{name.replace(' ','_')[:18]}-{w}-{'cam' if cams else 'no'}-{k}.png")
        ok(s['kb'] and s['box'] and s['top']>=0 and s['bottom']<=s['bot']+1 and s['open'],f'{at}: the box is in sight above the keyboard',s);ok(re.search(want,s['words'],re.I),f'{at}: and so is what it is for',s['words'][:200] or 'nothing at all')
        x.keyboard.type('Answer',delay=40);x.wait_for_timeout(300);s=x.evaluate(SEE);ok(s['box'] and s['bottom']<=s['bot']+1 and s['top']>=0 and re.search(want+'|writing one',s['words'],re.I),f'{at}: still so while typing',s)
        x.evaluate("__away()");x.wait_for_timeout(700);s=x.evaluate("()=>[document.body.classList.contains('kb'),scrollY,document.getElementById('root').getBoundingClientRect().height]");ok(not s[0] and s[1]==0 and s[2]>60,f'{at}: and the whole page is back when the keyboard has gone',s)
        if k+1<n:x.click('#auto [data-do=skip]');x.wait_for_function("()=>/Name the film/.test(document.getElementById('root').innerText)",timeout=60000)
    c.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for name in engine.share(ROUNDS):
            if only not in name:continue
            for cams,w,h,kb in ((True,390,664,336),(False,390,664,336),(True,375,553,260)):
                if cams and not engine.has(b,'calls'):continue
                try:play(b,name,cams,w,h,kb)
                except Exception as e:ok(False,f'{name} {cams} {w} stopped',str(e)[:400])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
