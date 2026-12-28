# On an upright phone, with one, two and four people on camera, every word of a question is in sight while its box is there, for whoever made the quiz and for a guest, and in every frame that is painted while its clock comes
# python3 maker/tests/words.py
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
SIZES=[(390,664),(360,640),(375,553)]
SEE="""()=>{const h=document.querySelector('#root .q h2'),q=h?.closest('.q'),r=e=>{const b=e.getBoundingClientRect();return[Math.round(b.top),Math.round(b.bottom)]},i=[...document.querySelectorAll(':is(#sheet,#root) input[data-r]')].find(x=>x.offsetParent);if(!h||!i)return{ok:false,why:'no question or no box'};const a=r(h),b=r(q),c=r(i),d=r(document.querySelector('#root')),m=document.elementFromPoint(innerWidth/2,(a[0]+a[1])/2),z=parseFloat(getComputedStyle(h).fontSize),n=q.querySelector('.n')?.getBoundingClientRect(),t=h.getBoundingClientRect();
return{ok:a[0]>=Math.max(b[0],d[0])-1&&a[1]<=Math.min(b[1],d[1])+1&&z>=17&&!!m&&q.contains(m)&&c[1]<=innerHeight&&!(n&&n.width&&n.left<t.right&&n.right>t.left&&n.top<t.bottom-2&&n.bottom>t.top+2),words:a,question:b,box:c,size:z,faces:document.querySelector('#faces').offsetHeight,n:document.querySelectorAll('#faces .face').length,foot:document.querySelector('#strip').offsetHeight}}"""
# An observer that starts afresh is told in the next frame, after the page's own have been and just before that frame is painted: what it sees is what a person sees
PAINTED="()=>new Promise(r=>{const o=new ResizeObserver(()=>{o.disconnect();r((SEE)())});o.observe(document.body)})".replace('SEE',SEE)
# Every frame from here on: how many there were with the clock on the screen, and those with words cut off, with how long after the clock came each was
FRAMES="""()=>{const see=SEE,c=document.getElementById('clock'),w=window.frames_={n:0,cut:[]};let at=0;const o=new ResizeObserver(()=>{if(c.offsetHeight){at=at||performance.now();w.n++}const s=see();if(!s.ok)w.cut.push([at?Math.round(performance.now()-at):'before',s.why||[s.words,s.question,s.size]])});(function f(){o.unobserve(document.body);o.observe(document.body);requestAnimationFrame(f)})()}""".replace('SEE',SEE)
SHORT='What is the longest river in Wales?';LONG='In an old Welsh tale a red dragon fought a white one under a hill every night: what is the name of the boy who told the king why his walls fell?'
def phone(b,mine=None):
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font);mine and c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
def look(x,who,n,which):
    for w,h in SIZES:
        x.set_viewport_size({'width':w,'height':h});x.wait_for_timeout(1500);s=x.evaluate(PAINTED);ok(s['ok'],f'{who}, {n} on camera, {w} by {h}, {which}: every word is in sight',s)
        if SHOTS:x.screenshot(path=f"{SHOTS}/words-{who.replace(' ','_')}-{n}-{w}-{which.replace(' ','_')}.png")
def begin(b,people,qs,size=None):
    "Whoever made the quiz and the guests, all with a camera on, at its first question"
    code,key=newquiz(title='Words',me='Alex',cams=True,plays=True,wrote='count',how=False,after=9,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[R('rnd00001','Rivers and tales',1,qs,show='each')])
    x=phone(b,1);size and x.set_viewport_size(size);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);G=[]
    # Whoever comes after the first question has no camera until a yes, so the guests are there before it
    for n in['Ann','Bob','Cat'][:people-1]:g=phone(b);size and g.set_viewport_size(size);g.goto(B+'#'+code);join(g,n,True);G.append(g)
    x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible',force=True);return x,G
LONGUP="()=>/dragon/.test(document.querySelector('#root').innerText)"
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    # Safari's engine on Linux has no call, so whoever made the quiz is alone there
    for people in(1,)if os.environ.get('ENGINE')=='webkit'and sys.platform=='linux'else(1,2,4):
        x,G=begin(b,people,[(SHORT,'Towy'),(LONG,'Merlin')])
        x.wait_for_selector(':is(#sheet,#root) input[data-r]:visible',timeout=60000)
        try:x.wait_for_function(f"()=>document.querySelectorAll('#faces .face').length>={people}",timeout=30000)
        except Exception:ok(False,f'{people} on camera',x.evaluate(SEE))
        # Whoever comes in after the start is greeted first
        for g in G:
            if g.locator('#hello button').count():g.locator('#hello button').first.tap();g.wait_for_timeout(400)
        look(x,'the maker',people,'a short question')
        if G:look(G[0],'a guest',people,'a short question')
        x.tap('#auto [data-do=skip]');x.wait_for_timeout(1200)
        if 'dragon' not in x.inner_text('#root'):x.tap('#auto [data-do=skip]')
        x.wait_for_function(LONGUP);look(x,'the maker',people,'a long one')
        if G:G[0].wait_for_function(LONGUP);look(G[0],'a guest',people,'a long one')
        for y in[x,*G]:y.context.close()
        # The clock takes a strip of the screen from the question that it comes to, here one that no question before it has made room for
        x,G=begin(b,people,[(LONG,'Merlin')],{'width':375,'height':553});two=[(x,'the maker'),*[(g,'a guest')for g in G[:1]]]
        for y,who in two:y.wait_for_function(LONGUP,timeout=60000);y.wait_for_timeout(1000);ok(not y.evaluate("document.getElementById('clock').offsetHeight"),f'{who}, {people} on camera: the clock comes later');y.evaluate(FRAMES)
        for y,who in two:y.wait_for_function('()=>frames_.n>20',timeout=40000);f=y.evaluate('frames_');ok(not f['cut'],f"{who}, {people} on camera: every word is in sight in every frame while the clock comes",f"{len(f['cut'])} frames, the first",f['cut'][:3])
        for y in[x,*G]:y.context.close()
    # Without cameras, whoever made the quiz has two rows of buttons at the foot, and a message takes a strip more
    code,key=newquiz(title='Words',me='Alex',cams=False,sides='people',plays=True,wrote='count',how=False,after=9,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[R('rnd00001','Rivers and tales',1,[(SHORT,'Towy'),(LONG,'Merlin')],show='each')])
    x=phone(b,1);x.set_viewport_size({'width':375,'height':553});x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);g=phone(b);g.goto(B+'#'+code);join(g,'Ann');x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible',force=True)
    for which,words in(('a short question','longest river'),('a long one','dragon')):
        x.wait_for_function("t=>document.querySelector('#root').innerText.includes(t)",arg=words);x.wait_for_function("()=>document.getElementById('clock').offsetHeight",timeout=40000);x.wait_for_timeout(600);s=x.evaluate(PAINTED);ok(s['ok'],f'the maker, without cameras, 375 by 553, {which}: every word is in sight',s)
        g.evaluate("()=>document.querySelector('#say').onclick()");g.fill('#ct','hello everybody');g.keyboard.press('Enter');g.wait_for_timeout(300);g.locator('#chat header button').tap();x.wait_for_selector('#line',state='visible');x.wait_for_timeout(700);s=x.evaluate(PAINTED);ok(s['ok'],f'the maker, without cameras, 375 by 553, {which}: every word is in sight with a message under it',s)
        if SHOTS:x.screenshot(path=f"{SHOTS}/words-line-{words.replace(' ','_')}.png")
        x.tap('#auto [data-do=skip]');x.wait_for_timeout(1200)
        if which=='a short question' and 'dragon' not in x.inner_text('#root'):x.tap('#auto [data-do=skip]')
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
