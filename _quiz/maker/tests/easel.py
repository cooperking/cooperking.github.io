# Drawing on small phones during a call, with one who plays without a camera: the pictures give way to the paper and leave no empty place, and the paper, its colours and Rub are in sight without scrolling, before the first line and after it, as is I've finished
# python3 maker/tests/easel.py. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# top: where the first thing that is written begins. out: what there is to draw with that isn't whole on the screen and above the foot, with how much of it is missing
SEE="""()=>{const foot=document.getElementById('strip').getBoundingClientRect().top,clock=document.getElementById('clock'),from=clock.offsetHeight?clock.getBoundingClientRect().bottom:0,h=document.querySelector('#root h2').getBoundingClientRect(),out=[];
for(const [n,q] of [['the paper','#sheet .y-paper canvas'],['a tool','#sheet .y-tools button'],['I’ve finished','#fin']])for(const e of document.querySelectorAll(q)){if(!e.offsetWidth)continue;const r=e.getBoundingClientRect(),miss=Math.max(0,from-r.top,r.bottom-foot);const t=(e.innerText||e.getAttribute('aria-label')||'').trim();if(miss>1&&!/^(Thin|Medium|Thick|Undo|Clear|Bigger)$/.test(t))out.push([n,t,Math.round(miss)])}
return{top:Math.round(h.top),out,tools:document.querySelectorAll('#sheet .y-tools button').length,faces:document.getElementById('faces').offsetHeight,whos:document.body.className}}"""
def person(b,n,w,h,cam,mine=False):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def come(x,n,cam):
    x.wait_for_selector('#tname',state='visible');x.fill('#tname',n);x.wait_for_timeout(400);x.locator('#in:visible' if cam else '#in2:visible').tap(force=True);x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(1500)
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        draw=lambda t:{'t':t,'a':'','n':'','p':1,'y':'draw','x':{'by':'vote'}};code,key=newquiz(title='Drawing',me='Gwen',cams=True,sides='people',plays=True,wrote='count',how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[{**R('rnd00001','Easels',1,[],show='each'),'q':[draw('Draw a snowman')]}])
        P={}
        for n,w,h,cam in(('Mia',375,553,True),('Nia',390,664,True),('Eve',375,553,False)):P[n]=x=person(b,n,w,h,cam);x.goto(B+'#'+code);come(x,n,cam)
        g=person(b,'Gwen',390,664,True,True);g.goto(B+f'run.html#{code}-{key}');g.wait_for_timeout(1500);engine.i_play(g) if hasattr(engine,'i_play') else g.tap('[data-way=play]');g.wait_for_timeout(500);g.tap('#next');come(g,'Gwen',True);P['Gwen']=g
        for x in P.values():x.wait_for_selector('#sheet .y-paper canvas',timeout=60000)
        g.wait_for_timeout(8000)
        for when in('before the first line','with a line on it'):
            for n,x in P.items():
                x.bring_to_front();v=x.viewport_size;s=x.evaluate(SEE);at=f"{n}, {v['width']} by {v['height']}{', who runs it' if n=='Gwen' else ''}, {when}"
                if SHOTS:x.screenshot(path=f"{SHOTS}/easel-{n}-{when.split()[0]}.png")
                ok(s['tools']>3 and not s['out'],f'{at}: the paper, the colours and Rub are in sight',s);ok(s['top']<90,f'{at}: nothing empty over the question',s['top'],s['whos'])
                if when[0]=='b':r=x.locator('#sheet .y-paper canvas').first.bounding_box();x.mouse.move(r['x']+40,r['y']+40);x.mouse.down();[x.mouse.move(r['x']+40+15*i,r['y']+40+(i%3)*20) for i in range(8)];x.mouse.up();x.wait_for_timeout(700)
    except Exception as e:ok(False,'stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
