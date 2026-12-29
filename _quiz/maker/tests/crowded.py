# Small phones on a call, with one who plays without a camera and one who runs it and plays: with the keyboard up the question and the box are in sight and nothing empty is over them; a film doesn't lie over its question or the name of the round, asked and answered, and the scores have every row in sight, in the middle and at the end, whatever else is on the screen
# python3 maker/tests/crowded.py. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from keyboard import KEYS
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# The film against the words beside it: which of them it lies over, and how high it is
FILM="""()=>{const s=document.getElementById('spot');if(!s||!s.offsetHeight)return null;const f=s.getBoundingClientRect(),over=[];for(const [n,e] of [['the question',document.querySelector('#root .q h2')],['its number',document.querySelector('#root .q .n')],['the round',document.getElementById('top')],['the answer',document.querySelector('#root .ans b')]]){if(!e||!e.offsetWidth)continue;const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();if(r.width&&Math.min(r.bottom,f.bottom)-Math.max(r.top,f.top)>2&&Math.min(r.right,f.right)-Math.max(r.left,f.left)>2)over.push(n)}return{high:Math.round(f.height),over}}"""
# The rows of the scores that are whole and on top, by the names in them
ROWS="""()=>{const l=[...document.querySelectorAll('#lead [data-s]')];return{all:l.length,seen:l.filter(e=>{const r=e.getBoundingClientRect(),b=document.getElementById('lead').getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=b.top-2&&r.bottom<=b.bottom+2&&!!m&&(e===m||e.contains(m))}).map(e=>e.children[1].innerText.trim()),how:document.getElementById('scores').className,between:!!document.querySelector('.between')?.offsetHeight}}"""
# While somebody types: what is over the keyboard. empty: how far down the question begins, or its film
TYPES="""()=>{const end=visualViewport.height,b=document.activeElement.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(document.querySelector('#root h2'));const h=g.getBoundingClientRect();return{end,kb:document.body.classList.contains('kb'),question:h.height>0&&h.top>=-1&&h.bottom<=end+1,box:b.top>=0&&b.bottom<=end+1,empty:Math.round(Math.min(h.top,document.getElementById('spot')?.offsetHeight?document.getElementById('spot').getBoundingClientRect().top:9e9)),how:document.body.className}}"""
def person(b,w,h,mine=False):
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.add_init_script(KEYS%((h//2,0) if KEYS.count('%d')==2 else h//2));c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def come(x,n,cam):x.wait_for_selector('#tname',state='visible');x.fill('#tname',n);x.wait_for_timeout(400);x.locator('#in:visible' if cam else '#in2:visible').tap(force=True);x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(1500)
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        q=lambda t,a:{'t':t,'a':a,'n':'','p':1};RS=[{**R('rnd00001','Rivers',1,[],show='each'),'q':[q('What is the longest river in Wales?','Towy')]},{**R('rnd00002','Look and listen',7,[],show='each'),'q':[q('What happens at the end of this film?','The clock runs out')]}]
        code,key=newquiz(title='Crowded',me='Gwen',cams=True,sides='people',plays=True,wrote='count',how=False,after=1,between=True,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=RS)
        m=json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/blank.mp4'),'rb').read(),method='POST',headers={'authorization':'Bearer '+key,'content-type':'video/mp4'})).read())['id'];o=call('GET',f'/api/quiz?code={code}',None,key)[1];o['quiz']['rounds'][1]['q'][0]['m']={'k':'video','id':m,'len':9};ok(call('PUT',f'/api/quiz?code={code}',{'quiz':o['quiz'],'rev':o['rev']},key)[0]==200,'the film is in the quiz')
        P={}
        for n,w,h,cam in(('Mia',390,664,True),('Dan',375,553,True),('Eve',375,553,False)):P[n]=x=person(b,w,h);x.goto(B+'#'+code);come(x,n,cam)
        g=person(b,390,664,True);g.goto(B+f'run.html#{code}-{key}');g.wait_for_timeout(1500);engine.i_play(g) if hasattr(engine,'i_play') else g.tap('[data-way=play]');g.wait_for_timeout(500);g.tap('#next');come(g,'Gwen',True);P['Gwen']=g
        def look(name,f,f_ok,t):
            for n,x in P.items():
                x.bring_to_front();v=x.viewport_size;s=x.evaluate(f)
                if SHOTS:x.screenshot(path=f'{SHOTS}/crowded-{name}-{n}.png')
                ok(s and f_ok(s,n),f"{n}, {v['width']} by {v['height']}{', who runs it' if n=='Gwen' else ''}: {t}",s)
        def answer(l):
            for n,a in l.items():
                x=P[n];x.bring_to_front();i=x.locator('#sheet input[data-r]:visible,.yin input:visible').first;i.wait_for(timeout=60000);i.tap();x.wait_for_timeout(700);x.keyboard.type(a[:3]);x.wait_for_timeout(700);s=x.evaluate(TYPES)
                if SHOTS:x.screenshot(path=f"{SHOTS}/crowded-types-{'film' if len(a)>9 else 'words'}-{n}.png")
                if len(a)<9 or n!='Dan':ok(s['kb'] and s['question'] and s['box'] and s['empty']<90,f"{n} types{'' if len(a)<9 else ', with the film'}: the question and the box are over the keyboard, and nothing empty over them",s)
                i.fill(a);i.press('Enter');x.wait_for_timeout(300);x.evaluate('()=>{document.activeElement?.blur();window.__away?.()}');x.wait_for_timeout(500)
        def on(js,most=25):
            "Next, until this is on Gwen's screen"
            for _ in range(most):
                if g.evaluate(js):return
                g.bring_to_front();l=g.locator('#auto [data-do=skip]:visible');l.count() and l.tap();g.wait_for_timeout(1300)
            raise Exception('never came: '+js)
        on("()=>/longest river/.test(document.querySelector('#root h2')?.innerText||'')");answer({'Mia':'Tow','Dan':'Severn','Eve':'Severn','Gwen':'Towy'});g.wait_for_timeout(2500)
        on("()=>/this film/.test(document.querySelector('#root h2')?.innerText||'')");g.wait_for_timeout(2500);look('film',FILM,lambda s,n:not s['over'] and s['high']>70,'the film lies over nothing that is written');answer({'Mia':'The clock runs out','Dan':'Nothing','Eve':'The clock runs out','Gwen':'The clock runs out'});g.wait_for_timeout(2500)
        on("()=>!!document.querySelector('#root .ans')&&/clock runs out/i.test(document.querySelector('#root .ans').innerText)");g.wait_for_timeout(3000);look('answer',FILM,lambda s,n:not s['over'],'nor with the answer')
        on("()=>!!document.querySelector('#lead [data-s]')");g.wait_for_timeout(5000);look('scores',ROWS,lambda s,n:s['all']==4 and len(s['seen'])==4,'the scores, every row in sight')
        if not g.evaluate("()=>!!document.querySelector('#scores.last')"):on("()=>!!document.querySelector('#scores.last')");g.wait_for_timeout(5000);look('last',ROWS,lambda s,n:s['all']==4 and len(s['seen'])==4,'the final scores, every row in sight')
    except Exception as e:ok(False,'stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
