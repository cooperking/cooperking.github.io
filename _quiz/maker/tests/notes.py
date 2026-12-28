# The line that comes and goes by itself on the players' page never lies over anything that can be pressed: boxes, choices, marks out of five, the foot. Each time it comes in the middle of a screen and just before the next one, from the top and from above the foot, and it has to be seen as well
# python3 maker/tests/notes.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from keyboard import KEYS
SIZES=[tuple(map(int,sys.argv[1:3]))] if len(sys.argv)>2 else [(390,750),(375,553)];SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
# Looks ten times a second. over: what it has lain over for longer than a third of a second. seen: for how many of these looks it was there
WATCH="""()=>{let f;Object.defineProperty(window,'quizUnion',{configurable:true,get:()=>f&&(o=>window.__u=f(o)),set:v=>{f=v}});window.__over={};window.__seen=0;window.__pressed=0;let was={};
setInterval(()=>{const e=document.getElementById('u-say');if(!e||e.hidden||getComputedStyle(e).visibility==='hidden'){was={};return}__seen++;const n=e.getBoundingClientRect(),now={};
for(const b of document.querySelectorAll(':is(#root,#sheet,#strip,#clock,#hello) :is(button,input,textarea,.y-paper)')){if(b.disabled||!b.offsetWidth||getComputedStyle(b).visibility==='hidden')continue;const r=b.getBoundingClientRect(),w=Math.min(r.right,n.right)-Math.max(r.left,n.left),h=Math.min(r.bottom,n.bottom)-Math.max(r.top,n.top);if(w<=1||h<=1||r.top>=innerHeight||b.closest('#sheet')&&r.top>=document.getElementById('strip').getBoundingClientRect().top)continue;
const k=(b.innerText||b.getAttribute('aria-label')||b.className||b.tagName).trim().slice(0,30);now[k]=(was[k]||0)+1;if(now[k]>=4)__over[k]=Math.round(h)}was=now},100)}"""
SAY="low=>{window.__over={};window.__seen=0;__u.say('The television plays the sound, so this phone is quiet','Turn it on here',()=>{__pressed++},low)}"
def person(b,w,h,mine=False):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script(f'({WATCH})()');c.add_init_script(KEYS%((h//2,0) if KEYS.count('%d')==2 else h//2))
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def line(x,n):
    x.locator('.y-paper canvas:visible').first.scroll_into_view_if_needed();x.wait_for_timeout(300);r=x.locator('.y-paper canvas:visible').first.bounding_box();x.mouse.move(r['x']+30,r['y']+30);x.mouse.down();x.mouse.move(r['x']+120,r['y']+90,steps=8);x.mouse.move(r['x']+60+60*n,r['y']+130,steps=8);x.mouse.up()
def look(x,t,name,wait=6000):
    x.wait_for_timeout(1500)
    if SHOTS:x.screenshot(path=f'{SHOTS}/notes-{name}-{x.viewport_size["width"]}.png')
    x.wait_for_timeout(wait-1500);o,n=x.evaluate('[__over,__seen]');ok(not o,f'{t}: it lies over nothing that can be pressed',o);return n
def play(b,w,h):
    s=f'{w}x{h}';qs=[{'t':'What is the longest river in Wales?','a':'Towy','n':'','p':1},{'t':'What is the capital of Wales?','a':'Cardiff','n':'','p':1,'o':['Cardiff','Swansea','Newport','Wrexham']},{'t':'Draw a horse','a':'','n':'','p':1,'y':'draw','x':{'by':'vote'}},{'t':'Who wrote Emma?','a':'Jane Austen','n':'','p':1}]
    code,key=newquiz(title='Notes',me='Alex',plays=True,wrote='count',cams=False,how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[{**R('rnd00001','Mixed',1,[],show='each'),'q':qs}])
    a=person(b,w,h,True);a.goto(B+f'run.html#{code}-{key}');a.wait_for_selector('[data-way=play]');a.tap('[data-way=play]');a.wait_for_timeout(500);m=person(b,w,h);m.goto(B+'#'+code);m.wait_for_selector('#tname',state='visible');m.fill('#tname','Mia');m.wait_for_timeout(300);m.tap('#in:visible',force=True);m.wait_for_timeout(900);a.tap('#next');a.wait_for_selector('#tname',state='visible');a.fill('#tname','Alex');a.wait_for_timeout(300);a.tap('#in:visible',force=True)
    P=[('whoever runs it',a),('a guest',m)];on=lambda t:[x.wait_for_function("t=>(document.querySelector('#root h2')?.innerText||'').includes(t)",arg=t) for _,x in P]
    def both(t,name,go=None):
        "It comes, from the top and then from above the foot, and the screen changes under it when go is given"
        for low in((True,) if go else (False,True)):
            for _,x in P:x.evaluate(SAY,low)
            if go:a.wait_for_timeout(500);go()
            for n,(who,x) in enumerate(P):k=look(x,f'{s}, {t}, {"from below" if low else "from the top"}, {who}',f'{name}-{int(low)}-{n}',6000 if n==0 else 1500);ok(k>=20,f'{s}, {t}: and it is seen',k)
    skip=lambda:a.tap('#auto [data-do=skip]')
    def to(t):
        "On, past the answer that comes between, to the question with these words"
        for _ in range(4):
            if t in a.evaluate("()=>document.querySelector('#root h2')?.innerText||''"):return
            skip();a.wait_for_timeout(1100)
    def typing():
        "With the keyboard up it waits until the box is left, as the question has no room to spare"
        m.locator('#sheet input[data-r]:visible').first.tap();m.wait_for_timeout(800);m.keyboard.type('Tow');m.evaluate(SAY,False);m.wait_for_timeout(3000)
        if SHOTS:m.screenshot(path=f'{SHOTS}/notes-typing-{w}.png')
        l=m.evaluate("()=>{const e=document.getElementById('u-say'),h=document.querySelector('#root h2').getBoundingClientRect(),n=e.getBoundingClientRect(),up=getComputedStyle(e).visibility!=='hidden';return[h.top>=0&&h.bottom<=visualViewport.height,up&&Math.min(n.bottom,h.bottom)-Math.max(n.top,h.top)>1]}");ok(l==[True,False],f'{s}: while somebody types the question is in sight, and it doesn’t lie over it',l)
        m.evaluate("()=>{__away();window.__seen=0}");m.wait_for_timeout(3500);ok(m.evaluate('__seen')>=10,f'{s}: and it is there once they have finished',m.evaluate('__seen'))
    on('longest river');both('a box','box');typing();a.wait_for_timeout(1200);both('the choices come up under it','to-choices',lambda:to('capital'));on('capital');both('choices','choices')
    a.wait_for_timeout(500);to('horse')
    on('horse');both('a drawing','drawing')
    for n,(_,x) in enumerate(P):x.bring_to_front();line(x,n);x.wait_for_timeout(1500)
    a.bring_to_front()
    def vote():
        skip()
        for _,x in P:x.wait_for_selector('.y-marks button',timeout=40000)
    both('the five marks come up under it','to-marks',vote);both('the five marks','marks')
    m.evaluate(SAY,True);m.wait_for_timeout(600);m.locator('#u-say button').tap();m.wait_for_timeout(300);ok(m.evaluate("()=>[__pressed,document.getElementById('u-say').hidden]")==[1,True],f'{s}: its own button works, and it goes')
    m.locator('.y-marks button').nth(3).tap();m.wait_for_timeout(400);ok(m.locator('.y-marks [aria-pressed=true]').count()==1,f'{s}: a mark can be given')
    # A page with no room at all: it waits, and comes as soon as there is
    m.evaluate("()=>{const d=document.createElement('button');d.id='t-all';d.textContent='x';d.style.cssText='position:fixed;inset:0;z-index:20';document.body.append(d)}");m.evaluate(SAY,True);m.wait_for_timeout(2500);n=m.evaluate('__seen');m.evaluate("()=>document.getElementById('t-all').remove()");m.wait_for_timeout(3000);ok(n==0 and m.evaluate('__seen')>=20,f'{s}: with no room it waits unseen, and comes once there is',n,m.evaluate('__seen'))
    # One that nobody has seen when the next question comes was about the last one
    a.bring_to_front();to('Emma');m.bring_to_front();on('Emma');m.wait_for_timeout(700);m.locator('#sheet input[data-r]:visible').first.tap();m.wait_for_timeout(800);m.keyboard.type('Ja')
    m.evaluate("()=>{const d=document.createElement('button');d.id='t-all';d.textContent='x';d.style.cssText='position:fixed;inset:0;z-index:20';document.body.append(d)}");m.evaluate(SAY,False);m.wait_for_timeout(700);n=m.evaluate('__seen')
    for _ in range(5):
        if 'Emma' not in m.evaluate("()=>document.querySelector('#root h2')?.innerText||''"):break
        skip() if a.locator('#auto [data-do=skip]').is_visible() else None;m.wait_for_timeout(3500)
    m.evaluate("()=>{document.getElementById('t-all').remove();document.activeElement.blur();__away()}");m.wait_for_timeout(3000);e=m.evaluate("()=>{const e=document.getElementById('u-say');return[document.querySelector('#root h2')?.innerText||'',e.hidden,e.innerText]}");ok(n==0 and 'Emma' not in e[0] and (e[1] or 'television plays' not in e[2]),f'{s}: one that hasn’t been seen when the question has gone doesn’t come any more',n,e)
    a.context.close();m.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for w,h in SIZES:
            try:play(b,w,h)
            except Exception as e:ok(False,f'{w}x{h} stopped',str(e)[:600])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
