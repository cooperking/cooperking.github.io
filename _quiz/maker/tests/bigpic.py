# A question with a picture on an upright phone: the picture is large enough to see who it is, before, while and after somebody types, and the question stays in sight beside it. Wide and tall pictures, with choices, a film, and the answer. On 28 December 2026 a picture was 168 by 112 on a phone 390 wide, half of it was out of sight while somebody typed, and on one 375 by 553 it was 16 by 11
# python3 maker/tests/bigpic.py
import os,sys,io;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from keyboard import KEYS
from PIL import Image,ImageDraw
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def picture(w,h,c):
    i=Image.new('RGB',(w,h),c);ImageDraw.Draw(i).ellipse((w*.3,h*.15,w*.7,h*.75),fill='#f2c9a0');f=io.BytesIO();i.save(f,'JPEG');return f.getvalue()
# The part of the picture that can be seen, and whether the question is whole and in sight
SEE="""()=>{const f=document.querySelector('#root figure,#root #spot'),i=f?.querySelector('img')||f,r=i?.getBoundingClientRect(),h=document.querySelector('#root .q h2'),b=h?.getBoundingClientRect(),end=Math.min(visualViewport.height,document.getElementById('stage').getBoundingClientRect().bottom),q=document.querySelector('#root .q')?.getBoundingClientRect(),top=Math.max(0,q?.top||0),c=[...document.querySelectorAll('#root .opts :is(li,button)')].map(e=>e.getBoundingClientRect());
const at=b&&document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return{pic:r?[Math.round(r.width),Math.round(Math.min(r.bottom,end)-Math.max(r.top,top)),Math.round(r.height)]:[0,0,0],q:h?.innerText||'',read:!!b&&b.top>=top-1&&b.bottom<=end+1&&(at===h||h.contains(at)),opts:c.length?c.every(r=>r.top>=top-1&&r.bottom<=end+1&&r.height>=40):null,kb:document.body.classList.contains('kb')}}"""
def play(b,W,H,KB,cam,least):
    A='What is this animal, and where does it live?';code,key=newquiz(title='Pictures',me='Alex',plays=True,wrote='count',cams=cam,how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':300,'tell':300})
    ids=[json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=picture(*a),method='POST',headers={'authorization':'Bearer '+key,'content-type':'image/jpeg'})).read())['id'] for a in ((900,600,'#2a6fb0'),(500,750,'#7a3b8f'))]
    o=call('GET',f'/api/quiz?code={code}',None,key)[1];z=o['quiz'];pic=lambda n:{'k':'pic','id':ids[n]};z['rounds']=[{**R('rnd00001','Animals and their homes',4,[],show='each'),'q':[{'t':A,'a':'A walrus in the Arctic','n':'It has tusks','p':1,'m':pic(0)},{'t':A,'a':'A giraffe in Kenya','n':'','p':1,'m':pic(1)},{'t':'Which of these four is it?','a':'Cardiff','n':'','p':1,'m':pic(0),'o':['Cardiff','Swansea','Newport','Wrexham']}],'bonus':{'t':'What is this film called?','a':'Sample','n':'','p':1,'m':{'k':'film','id':'99','name':'A clip'}}}];call('PUT',f'/api/quiz?code={code}',{'quiz':z,'rev':o['rev']},key)
    s=f'{W} by {H}{", with the camera on" if cam else ""}';c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.add_init_script(KEYS%((KB,0) if KEYS.count('%d')==2 else KB));c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route('**/quiz-live.cooper*/**',lambda r:r.abort());c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:'quiz-live' in str(e) or ok(False,f'{s}: an error',str(e)[:200]))
    def look(t,name,high,opts=False):
        e=x.evaluate(SEE)
        if SHOTS:x.screenshot(path=f'{SHOTS}/big-{W}-{name}.png',clip={'x':0,'y':0,'width':W,'height':H-(KB if e['kb'] else 0)})
        ok(e['pic'][1]>=high and e['pic'][1]>=e['pic'][2]-1,f'{s}, {t}: the picture is whole and at least {high} high',e['pic']);ok(e['read'],f'{s}, {t}: the question can be read',e)
        if opts:ok(e['opts'],f'{s}, {t}: with every choice',e)
    def on():x.tap('#auto [data-do=skip]');x.wait_for_timeout(1700)
    def types(t,name,high):
        f=x.locator('#sheet input[data-r]:visible').first;f.tap();x.wait_for_timeout(900);x.keyboard.type('Wal',delay=60);x.wait_for_timeout(300);look(t+', while typing',name+'-typing',high);x.evaluate('__away()');x.wait_for_timeout(600)
    x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.evaluate('__away()');x.wait_for_timeout(500);x.tap('#in:visible',force=True);x.wait_for_selector('#sheet input[data-r]:visible');x.wait_for_timeout(2200)
    def to(js,n=8):
        for _ in range(n):
            if x.evaluate(js):x.wait_for_timeout(900);return
            on()
        raise Exception('not there: '+js)
    look('a wide picture','wide',least[0]);types('a wide picture','wide',least[1]);on();look('a tall picture','tall',least[0]);types('a tall picture','tall',least[1]);on();look('a picture with choices','choices',least[3],True)
    to("()=>/this film called/.test(document.querySelector('#root .q h2')?.innerText||'')");x.wait_for_selector('#sheet input[data-r]:visible');look('a film','film',least[3]);types('a film','film',least[1])
    to("()=>/A walrus/.test(document.querySelector('#stage .ans.on')?.innerText||'')",12);look('a wide picture, the answer','answer',least[2]);c.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for a in ((390,664,336,True,(170,85,90,80)),(390,664,260,False,(170,120,90,80)),(375,553,260,False,(100,55,50,40))):
            if a[3] and not engine.has(b,'calls'):continue
            try:play(b,*a)
            except Exception as e:ok(False,f'{a[0]} by {a[1]} stopped',str(e)[:400])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
