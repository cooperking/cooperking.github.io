# Play with friends as it is really tried, in real browsers against a local copy: the starter's own browser, signed in and with the keys of other quizzes, in two tabs; one phone and nobody else; and a guest with a clean phone.
# lies: three people at Strange but true, with the truth typed for a lie, the answer coming up a piece at a time, a reload in the middle of it, one who wants less movement, and somebody who goes quiet.
# around: the same name on another device, plenty of time, locking, a late friend, who won last time, and a game that is used up.
# typing: a television among two, four and eight people, at two sizes: while an answer is typed with the letters the question is whole and as large as there is room for.
# help: a head start, a child, a misspelt lie, one that is given, asking to be counted, larger letters and a pause, on three phones.
# telly: one of them at a television with a remote, from joining to the next game, with a right answer at a later clue.
# One command: python3 maker/tests/friends.py [tabs, alone, guest, lies, around, help, telly or typing]. QUIZ_KIT: the folder with kit.py (the one above maker/ if not given). SHOTS: where to put pictures of the screens, if anywhere
import os,sys,json,time,random
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *
import engine
bad=[];SHOTS=os.environ.get('SHOTS')
def ok(v,t):print('ok ' if v else 'NO ',t,flush=True);v or bad.append(t)
def shot(x,n):SHOTS and x.screenshot(path=f'{SHOTS}/{n}.png')
OWN=json.load(open('/home/claude/maker-secrets.json'))['owner'];BAR="()=>document.querySelector('#f-bar')?.className.split(' ')[0]||''"
# mine: a browser that is signed in, has a name, a team and two other quizzes. late: how many ms everything from the service takes to get there, as over a real connection. On one machine it comes at once, and hides what a page forgets to draw
LATE="(()=>{const W=WebSocket;window.WebSocket=class extends W{set onmessage(f){super.onmessage=e=>setTimeout(()=>f.call(this,e),%d)}get onmessage(){return super.onmessage}}})()"
def browser(b,w,h,mine=True,late=0):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900);c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort());l=[dict(zip(('code','key'),newquiz(title=t)),title=t) for t in ('Another quiz','One more')] if mine else []
    if late:c.add_init_script(LATE%late)
    if mine:c.add_init_script("try{if(!localStorage.seeded){localStorage.seeded=1;const s=(k,v)=>localStorage.setItem(k,JSON.stringify(v));localStorage.setItem('quiz-who','x');s('quiz-name','John');s('quiz-team-last','The Evans');s('quiz-maker-mine',%s)}}catch{}"%json.dumps(l))
    return c
def tab(c,url):x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error on the page: '+str(e)[:300]));x.goto(B+url);x.wait_for_timeout(900);return x
def press(x,s):x.bring_to_front();x.locator(s).first.click(force=True);x.wait_for_timeout(250)
def text(x,s,t,what,most=12000):
    try:x.wait_for_function("([s,t])=>(document.querySelector(s)?.innerText||'').includes(t)",arg=[s,t],timeout=most);ok(True,what)
    except Exception:ok(False,f"{what}: {(x.locator(s).first.inner_text() if x.locator(s).count() else 'nothing there')[:200]!r}")
def begin(c,name='John',quiz=0):
    a=tab(c,'friends.html');a.wait_for_selector('.fp-q label',state='visible');ok(a.input_value('#name')==name,f'the name it knows is there: {a.input_value("#name")!r}');a.fill('#name',a.input_value('#name') or 'John');press(a,f'.fp-q label >> nth={quiz}');press(a,'.fp-n label');press(a,'#get');a.wait_for_selector('#hold [data-f=start]');a.wait_for_timeout(300);return a,a.url.split('#')[1]
# Plays to the end, every tab answering everything. A sent answer has to be taken: never Too late, Not sent yet or You wrote this one
def play(l,most=200):
    a=l[0];end=time.time()+most;seen='';late=[]
    while time.time()<end and not a.evaluate("document.body.classList.contains('f-end')"):
        s=a.evaluate(BAR);k=s+a.evaluate("(document.querySelector('#rn')?.textContent||'')+!!document.querySelector('.y-lines')")
        if not s or k==seen:a.wait_for_timeout(120);continue
        seen=k
        if s=='ask':
            for i,x in enumerate(l):
                x.bring_to_front();x.wait_for_timeout(150);f=x.locator('#sheet input:not([type=range])')
                if f.count():f.first.fill(random.choice(['soup','two geese','a wizard','gravy'])+' '+str(i));x.keyboard.press('Enter')
                elif x.locator('.yin [data-f=ok]').count():x.click('.yin [data-f=ok]')
                else:
                    n=x.locator(':is(.y-lines button,.choose button,.yin button):not(:disabled)');many=n.count()
                    # The time can be up before the press
                    try:many and n.nth(random.randrange(many)).click(timeout=3000)
                    except Exception:many=0
                    if not many:
                        late.append(k[:60]);x.wait_for_timeout(1500)
                        if a.evaluate(BAR)+a.evaluate("(document.querySelector('#rn')?.textContent||'')+!!document.querySelector('.y-lines')")==k:ok(False,f'{k}: nothing to press, and it is still asked')
                x.wait_for_timeout(250);d=x.locator('[data-f=done]');d.count() and d.first.click(force=True);no=x.evaluate("[...document.querySelectorAll('#root i.no,#sheet i.no')].map(e=>e.textContent).join()");no and ok(False,f'{k}: an answer was refused: {no}')
        elif s in('go','told'):
            a.wait_for_timeout(700 if s=='go' else 1700)
            for x in l:
                if x.locator('[data-f=next]:not(:disabled)').count():press(x,'[data-f=next]')
    ok(a.evaluate("document.body.classList.contains('f-end')"),'played to the end');ok(len(late)<3,f'there was something to press nearly every time {late}');a.wait_for_timeout(1500)
def tabs(b):
    c=browser(b,1280,800);a,code=begin(c);d=tab(c,'#'+code);text(d,'#tsay','John is playing in another tab','a second tab of the same browser can be somebody else');d.fill('#tname','Bob');press(d,'#in');d.wait_for_timeout(500);names=a.locator('#hold .meet li span').all_inner_texts()
    ok([n.strip() for n in names]==['John (you)','Bob'],f'two people: {names}');ok(d.locator('[data-f=start]').count()==0,'only the first tab has the say');shot(a,'tabs-wait')
    d.bring_to_front();d.reload();text(d,'#join','Welcome back, Bob','after a reload the second is still Bob');press(d,'#in');a.bring_to_front();a.reload();text(a,'#join','Welcome back, John','and the first still John');press(a,'#in');a.wait_for_selector('[data-f=start]');ok(True,'with the say');press(a,'[data-f=start]');play([a,d]);shot(a,'tabs-end');shot(d,'tabs-end2')
    text(d,'#f-after','John is choosing the next game','one of them chooses');press(d,'[data-f=like]');d.wait_for_selector('#f-pick .fp-q');press(d,'#f-pick .fp-q label >> nth=1');text(a,'#f-after','Bob would like to play A bit of everything','and sees what the other fancies');press(a,'.f-like [data-f=again]');d.wait_for_selector('#f-bar');ok(True,'the next game begins for both')
    press(a,'#tools');press(a,'#f-men');press(a,'#f-who [aria-label="Remove Bob"]');text(d,'#f-over','taken you out','the first can take the second out');ok(a.locator('#f-bar').count()==1,'and plays on');d.wait_for_timeout(14000);ok(d.locator('#f-over').is_visible(),'and they stay out');c.close()
def alone(b):
    c=browser(b,390,844);a,code=begin(c);shot(a,'alone-wait');text(a,'#hold','Start on your own','nobody else is needed');press(a,'[data-f=start]');play([a]);shot(a,'alone-end');text(a,'#f-after','Choose the next game','and there is a next one');press(a,'#f-after [data-f=pick]');a.wait_for_selector('#f-pick .fp-q');shot(a,'alone-next');press(a,'#f-pick .fp-q label >> nth=2');press(a,'#f-pick [data-go]');a.wait_for_selector('#f-bar');play([a]);press(a,'[data-f=bye]');a.wait_for_url(re.compile('/quizzes/(home.html)?$'));ok(True,'and a way out');c.close()
def guest(b):
    c=browser(b,1280,800);a,code=begin(c,quiz=1);g=browser(b,390,844,mine=False);d=tab(g,'#'+code);ok(d.input_value('#tname')=='','a clean phone is asked for a name');d.fill('#tname','Nia');press(d,'#in');d.wait_for_timeout(400);press(a,'[data-f=start]');play([a,d]);text(d,'#f-after','Leave','the guest can leave');press(d,'[data-f=bye]');text(a,'#f-toast','Nia has left','and the other is told');c.close();g.close()
TRUE={q['t']:q['x']['a'] for q in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/library-bluff.json')))['q']}
def lies(b):
    c=browser(b,1280,800);a,code=begin(c);l=[a]
    for n,(w,h) in {'Nia':(390,844),'Bill':(844,390)}.items():
        g=browser(b,w,h,mine=False);d=tab(g,'#'+code);d.fill('#tname',n);press(d,'#in');d.wait_for_timeout(300);l.append(d)
    a,d,e=l;e.emulate_media(reduced_motion='reduce');press(a,'[data-f=start]');a.wait_for_selector('.go');ok(re.search(r'about \d+ minutes',a.inner_text('#root')) is not None,'how long it takes is said before it starts')
    for x in l:x.evaluate("document.querySelector('[data-f=next]')?.click()")
    def lie(x,t):x.bring_to_front();x.locator('#sheet .yin input').fill(t);x.wait_for_timeout(200);x.evaluate("document.querySelector('[data-f=done]').click()");x.wait_for_timeout(400)
    def vote(x,t):x.bring_to_front();x.locator('.y-lines button',has_text=t).first.click();x.wait_for_timeout(100)
    a.wait_for_selector('#sheet .yin input');truth=TRUE[a.inner_text('#root h2').replace('\n',' ')];lie(d,truth);ok(d.locator('.y-knew').is_visible() and d.input_value('#sheet .yin input')=='','the truth: told at once, with an empty box for a lie');ok(not a.locator('.y-knew').is_visible(),'and nobody else hears of it');shot(d,'lies-truth')
    d.reload();text(d,'#join','Welcome back, Nia','a reload in the middle');press(d,'#in');d.wait_for_selector('.y-knew',state='visible');ok(True,'and they still know that they knew');lie(d,'two geese');lie(a,'a stern letter');lie(e,'a tin whistle');d.wait_for_selector('#sheet .yin[data-r^=v-]');text(d,'#sheet','You know the truth','whoever knew has nothing to choose');vote(a,'Two geese');vote(e,'Two geese')
    a.wait_for_selector('.unfolds');seen=[]
    for i in range(400):
        s=a.evaluate("()=>{const p=document.querySelector('#play'),vis=s=>[...document.querySelectorAll(s)].some(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden'),on=p.querySelector('.y-lies .now');return[p.classList.contains('unfolds'),p.dataset.step||'',on?on.querySelector('b').textContent:'',vis('#f-bar'),vis('#stage>.mine,#stage>.ans.on'),vis('.unfolds .y-yes b')]}")
        if not s[0]:break
        if s[1:3] not in [x[1:3] for x in seen]:seen.append(s)
        if i==20:e.reload();e.wait_for_timeout(700);e.click('#in',force=True)
        a.wait_for_timeout(60)
    print('   ',[x[1:3] for x in seen]);ok(not any(x[3] or x[4] or x[5] for x in seen),'no score, tick or truth before its time');w=[x[1:3] for x in seen];ok(['fell','Two geese'] in w and w.index(['lie','Two geese'])<w.index(['fell','Two geese'])<w.index(['by','Two geese'])<[x[0] for x in w].index('wait'),'a lie, who fell for it, who wrote it, and the truth last');ok([x[1] for x in w if x[0]=='lie'][-1]=='Two geese','the most believed last')
    a.wait_for_selector('#f-bar.told');ok(re.search(r'Next question in \d+',a.inner_text('#f-bar')) is not None,'then the scores, and the time that is left');text(d,'.mine','You knew the truth, and fooled','what the one who knew hears');text(e,'.mine','Nia fooled you','and one who came back in the middle');e.wait_for_timeout(300);shot(e,'lies-land')
    for x in l:ok(x.evaluate("(()=>{const k=document.querySelector('.kpart').getBoundingClientRect(),y=document.querySelector('.y-yes').getBoundingClientRect();return y.top>=k.top-2&&y.bottom<=k.bottom+2})()"),'the truth is in sight')
    press(d,'#react');d.wait_for_timeout(300);press(d,'#react');d.wait_for_timeout(500);ok(d.evaluate("(()=>{const k=document.querySelector('.kpart').getBoundingClientRect(),y=document.querySelector('.y-yes').getBoundingClientRect();return y.top>=k.top-2&&y.bottom<=k.bottom+2})()"),'and still is when React is closed');shot(d,'lies-told')
    a.bring_to_front();a.locator('.f-ha').first.click();a.wait_for_timeout(400);ok(d.locator('.f-top').count()==1,'a laugh, and the line with the most')
    # Bill goes quiet: waited for once, and then not at all until he touches the screen
    for x in (a,d):x.evaluate("document.querySelector('[data-f=next]').click()")
    a.wait_for_selector('#f-bar.ask');lie(a,'soup');lie(d,'a tin whistle');t=time.time();a.wait_for_selector('#sheet .yin[data-r^=v-]',timeout=70000);w=time.time()-t;ok(30<w<60,f'one who has gone quiet has all the time there is, once: {w:.0f} s');t=time.time();vote(a,'');vote(d,'');a.wait_for_selector('.unfolds');w=time.time()-t;ok(w<6,f'and not again in the same question: {w:.1f} s')
    e.bring_to_front();e.mouse.click(400,60);a.wait_for_timeout(500);ok(a.evaluate("!document.querySelector('.f-tab .away')"),'until he touches the screen')
    press(a,'#tools');press(a,'#f-stop');press(a,'#f-sure [data-y]');a.wait_for_function("document.body.classList.contains('f-end')",timeout=30000);press(d,'[data-f=like]');d.wait_for_selector('#f-pick .fp-q');press(a,'[data-f=pick]');a.wait_for_selector('#f-pick .fp-q');press(d,'#f-pick .fp-q label >> nth=3');text(a,'#f-pick','Nia would like this','what somebody would like comes up in the open list');press(a,'#f-pick [data-close]');text(a,'.f-like','5 questions','five');text(a,'.f-like','10 questions','or ten')
    for x in l:ok(x.evaluate("(()=>{const b=document.querySelector('#lead').getBoundingClientRect();return[...document.querySelectorAll('#lead>div')].every(e=>{const r=e.getBoundingClientRect();return r.top>=b.top-1&&r.bottom<=b.bottom+1})})()"),'every row of the scores is whole')
    for x in l:x.context.close()
# What happens around a game: the same name twice, time to answer, locking, a late friend, who won last time, and a game that is used up
def around(b):
    def new(n,w=390,h=844):
        g=browser(b,w,h,mine=False);x=tab(g,'friends.html');x.fill('#name',n);return x
    def begin_(x,q):press(x,f'.fp-q label:has(input[value={q}])');press(x,'.fp-n label');press(x,'#get');x.wait_for_selector('#hold [data-f=send]',timeout=20000);return x.url.split('#')[1]
    def come(code,n,w=390,h=844,x=None):
        if x:x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_timeout(900)
        else:x=tab(browser(b,w,h,mine=False),'#'+code)
        if x.locator('#tname').is_visible():x.fill('#tname',n)
        if x.locator('#in').is_visible():press(x,'#in')
        x.wait_for_timeout(700);return x
    here=lambda x:x.locator('.f-wait .meet li').count()
    a=new('Raj');code=begin_(a,'mix');s=come(code,'Siobhan');t=come(code,'siobhan',375,667);text(t,'#f-twin','Is that you, Siobhan, on another device?','the same name: asked whether it is the same person');shot(t,'around-twin');t.keyboard.press('Escape');t.wait_for_timeout(300);ok(t.locator('#f-twin').is_visible(),'Escape doesn’t answer it');press(t,'#f-twin [data-y]');a.wait_for_timeout(500);ok(here(a)==2 and not t.locator('#f-twin').is_visible(),'one player on two devices')
    u=come(code,'Siobhan',360,640);press(u,'#f-twin [data-n]');text(u,'#f-twin','here already','somebody else of the same name');u.fill('#f-other','Siobhan B');press(u,'#f-twin .solid');a.wait_for_timeout(600);l=a.eval_on_selector_all('.f-wait .meet li>b','l=>l.map(e=>[e.textContent,getComputedStyle(e).backgroundColor])');ok(len({x[0] for x in l})==3==len({x[1] for x in l}),f'three people, and every letter and colour different: {[x[0] for x in l]}');shot(a,'around-in')
    press(s,'[data-f=more]');text(a,'#f-toast','Siobhan wants more time','one press asks for more time');press(a,'#f-toast button');text(s,'.f-wait','plenty of time','and one gives it')
    press(a,'.f-door [data-f=lock]');p=come(code,'Pest');text(p,'#door','The game is locked','a locked game says that it is');shot(p,'around-locked');press(a,'.f-door [data-f=lock]');p.wait_for_timeout(1200);ok(p.locator('#door').count()==0,'and opens when it is unlocked')
    press(a,'#hb');text(a,'#howdo .now','press Start','How do I…? says what to do now');text(a,'#howdo',code,'and how somebody else comes in');press(a,'#howdo [data-x]');press(a,'[data-f=start]');a.wait_for_selector('#f-bar.go');press(a,'#tools');text(a,'#f-men',code,'the code is under More');press(a,'#f-men');text(a,'#f-who',code,'and in Who’s in');press(a,'#f-who [data-close]');late=come(code,'Tom');ok(late.locator('#f-bar').count()==1 and not late.locator('#hello').count(),'a late friend is straight in, with nothing over the question');a.wait_for_selector('#f-bar.ask',timeout=20000);a.wait_for_timeout(400);ok(not a.locator('#clock').is_visible(),'no clock in the way when there is plenty of time');shot(a,'around-slow')
    press(a,'#tools');press(a,'#f-stop');press(a,'#f-sure [data-y]');a.wait_for_function("document.body.classList.contains('f-end')",timeout=40000)
    for x in (a,s):x.evaluate("(async()=>{const q=(await(await fetch('library-bluff.json')).json()).q;QZ.seen.add(q.map(QZ.qid));localStorage.setItem('quiz-friends-past',JSON.stringify([{id:'x',at:Date.now()-7*864e5,names:['Raj','Siobhan'],win:['Raj']}]))})()");x.wait_for_timeout(400)
    a.goto(B+'friends.html');a.wait_for_timeout(700);code=begin_(a,'bluff');s=come(code,'Siobhan',x=s);text(s,'.f-wait','Raj won last week','the same people again: who won last time');text(a,'.f-wait','had all of these','a game that is used up says so before it starts');shot(a,'around-used');text(a,'.f-wait','instead','with another to play');press(a,'[data-f=instead]');a.wait_for_timeout(700);ok('had all' not in a.inner_text('.f-wait') and 'Strange' not in a.inner_text('#hold .sub'),'which is new to both of them')
    for x in (a,s,t,u,p,late):x.context.close()
MORE="""([api,code,l])=>{window.more=l.map(n=>{const w=new WebSocket(api.replace('http','ws')+'/live/'+code);w.onopen=()=>{w.send(JSON.stringify({in:{place:'',on:1}}));w.send(JSON.stringify({join:{n,other:true}}))};setInterval(()=>w.readyState===1&&w.send('ping'),8000);return w})}"""
PLACE="""()=>{const h=document.querySelector('#root .q h2'),t=document.createRange();t.selectNodeContents(h);const r=t.getBoundingClientRect(),p=document.getElementById('pad')?.getBoundingClientRect(),q=h.closest('.q').getBoundingClientRect();const size=parseFloat(getComputedStyle(h).fontSize);return{up:!!p,size,top:r.top+size*.1,bottom:r.bottom-size*.1,left:r.left,right:r.right,pad:p?.top,box:[q.top,q.bottom],wide:q.width/innerWidth,t:h.innerText,w:innerWidth}}"""
def typing(b):
    for n in (2,4,8):
        sizes=((1280,720),(960,540)) if n==4 else ((960,540),(1280,720))
        c=browser(b,390,844,False);a=tab(c,'friends.html');a.fill('#name','Paul');press(a,'.fp-q label:has(input[value=bluff])');press(a,'.fp-n label');press(a,'#get');a.wait_for_selector('#hold [data-f=send]',timeout=20000);code=a.url.split('#')[1]
        t=page(b,'#'+code,*sizes[0],tv=True,signed=False);t.wait_for_timeout(700);t.click('[data-w=here]',force=True);t.wait_for_timeout(400);t.evaluate("()=>{const i=document.querySelector('#tname');i.value='Edna';i.dispatchEvent(new Event('input',{bubbles:true}))}");t.evaluate("document.querySelector('#tkeys [data-k=done]').click()");t.wait_for_timeout(900)
        a.evaluate(MORE,[API,code,['Sue','Alfie','Christopher','Bronwen','Uncle Gwilym','Zoe'][:n-2]]);a.wait_for_timeout(900);press(a,'[data-f=start]');t.wait_for_selector('#pad',timeout=40000);t.wait_for_timeout(1200)
        for w,h in sizes:
            t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(900);o=t.evaluate(PLACE);shot(t,f'typing-{n}-{w}');ok(o['up'] and o['top']>=-.1*o['size'] and o['bottom']<=o['pad']+1 and o['bottom']<=o['box'][1]+1+.1*o['size'] and o['left']>=0 and o['right']<=o['w'] and o['size']>=36*w/960 and o['wide']>.9,f"{n} people at {w}x{h}: the question is whole, {o['size']:.0f} px: {o['t'][:50]!r} {[round(o[k]) for k in ('top','bottom','pad')]} in {[round(k) for k in o['box']]}, {o['wide']:.0%} of the width")
        t.bring_to_front();t.keyboard.press('Enter');t.wait_for_timeout(300);t.keyboard.press('Escape');t.wait_for_timeout(700);o=t.evaluate(PLACE);shot(t,f'typing-{n}-away');ok(not o['up'] and o['bottom']<=o['box'][1]+1+.1*o['size'] and o['top']>=-.1*o['size'],f"{n} people: and whole when the letters are put away, {o['size']:.0f} px")
        t.context.close();c.close()
def start_(c,n,quiz,w=390,h=844):
    x=tab(c,'friends.html');x.fill('#name',n);press(x,f'.fp-q label:has(input[value={quiz}])');press(x,'.fp-n label');press(x,'#get');x.wait_for_selector('#hold [data-f=send]',timeout=20000);return x,x.url.split('#')[1]
def joins(c,code,n):x=tab(c,'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname',n);x.keyboard.press('Enter');x.wait_for_selector('.f-wait');return x
def help_(b):
    a,code=start_(browser(b,390,844,False),'Paul','bluff');c=joins(browser(b,360,640,False,150),code,'Alfie');e=joins(browser(b,820,1180,False),code,'Edna')
    # The third one coming in moves everything under the names
    c.bring_to_front();c.wait_for_function("()=>/Edna/.test(document.querySelector('.f-wait')?.innerText||'')");c.wait_for_timeout(700);press(c,'[data-f=self]');c.wait_for_timeout(300);bad_=c.evaluate("()=>{const l=[...document.querySelectorAll('#f-self button')].map(e=>[e.textContent,e.getBoundingClientRect()]);return l.flatMap(([a,r],i)=>l.slice(i+1).filter(([,s])=>r.left<s.right-1&&s.left<r.right-1&&r.top<s.bottom-1&&s.top<r.bottom-1).map(([b])=>a+' over '+b))}");ok(not bad_,f'every button has its place {bad_}');ok(c.locator('#f-self li').count()==1,'he can say it for himself');shot(c,'help-self');press(c,'#f-self [data-u="2"]');press(c,'#f-self [data-kid]');press(c,'#f-self [data-close]');text(e,'.f-wait','+','everybody sees the head start');ok('nder 13' not in e.inner_text('body'),'and not that he is a child')
    press(a,'[data-f=self]');ok(a.locator('#f-self li').count()==3 and a.locator('#f-self [data-kid][aria-pressed=true]').count()==1,'whoever began it sees it, and can say it for all');shot(a,'help-self-all');press(a,'#f-self [data-close]')
    press(e,'#tools');press(e,'#f-big');ok(e.evaluate("document.body.classList.contains('f-big')"),'larger letters');e.reload();e.wait_for_timeout(1200);e.locator('#in').is_visible() and press(e,'#in');e.wait_for_timeout(500);ok(e.evaluate("document.body.classList.contains('f-big')"),'and still after a reload')
    press(a,'[data-f=start]');a.wait_for_selector('#f-bar.ask',timeout=30000)
    c.bring_to_front();c.locator('#sheet .yin input').fill('chese');press(c,'[data-f=done]');text(c,'#f-bar','cheese','a likely misspelling is offered to its writer, without anything else having to happen',4000);shot(c,'help-spell');ok('cheese' not in a.inner_text('body') and 'cheese' not in e.inner_text('body'),'and to nobody else');press(c,'[data-f=spell][data-k="1"]');c.wait_for_timeout(400);ok(c.input_value('#sheet .yin input')=='cheese','one press puts it right')
    text(e,'#f-bar','Give me one','one of the game’s own is offered');shot(e,'help-lend');press(e,'[data-f=lend]');e.wait_for_timeout(500);ok(len(e.input_value('#sheet .yin input'))>1,'and is there to change')
    e.locator('[data-f=done]').count() and press(e,'[data-f=done]');press(c,'#tools');press(c,'#f-pause');text(a,'#f-halt','Alfie','a pause, and who');shot(a,'help-pause');a.wait_for_timeout(3000);press(e,'#f-halt button');a.wait_for_function("!document.querySelector('#f-halt')");ok(True,'anybody ends it')
    press(a,'#tools');press(a,'#f-stop');press(a,'#f-sure [data-y]')
    for x in (a,c,e):x.wait_for_function("document.body.classList.contains('f-end')",timeout=40000)
    for x in (a,c,e):x.context.close()
    # A typed question, and an answer that somebody asks to have counted
    a,code=start_(browser(b,390,844,False),'Paul','hard');c=joins(browser(b,375,553,False),code,'Alfie');press(a,'[data-f=start]');end=time.time()+150;had=''
    while time.time()<end:
        f=c.evaluate("()=>[document.querySelector('#f-bar')?.className||'',!!document.querySelector('#sheet .af input'),!!document.querySelector('[data-f=mine]')]")
        if f[2]:break
        if 'ask' in f[0] and f[1]:
            for x,t in ((a,'no idea'),(c,'something near it')):x.bring_to_front();x.locator('#sheet .af input').first.fill(t);x.evaluate("document.querySelector('[data-f=done]')?.click()")
        elif 'ask' in f[0]:press(a,'#tools');a.evaluate("document.querySelector('#f-skip').click()");a.evaluate("document.querySelector('#tray').hidden||document.querySelector('#tools').click()")
        elif 'told' in f[0]:
            for x in (a,c):x.evaluate("document.querySelector('[data-f=next]')?.click()")
        c.wait_for_timeout(400)
    ok(f[2],'a wrong answer can be asked about');shot(c,'help-mine');press(c,'[data-f=mine]');text(a,'body','Alfie','whoever has the say hears of it');shot(a,'help-count');ok(c.locator('[data-f=mine]').count()==0,'once')
    for x in (a,c):x.context.close()
def telly(b):
    a,code=start_(browser(b,390,844,False),'Paul','hard');t=page(b,'#'+code,960,540,tv=True,signed=False);t.wait_for_timeout(600);t.click('[data-w=here]',force=True);t.wait_for_timeout(400);t.evaluate("()=>{const i=document.querySelector('#tname');i.value='Edna';i.dispatchEvent(new Event('input',{bubbles:true}))}");t.evaluate("document.querySelector('#tkeys [data-k=done]').click()");t.wait_for_timeout(900);text(a,'.meet','Edna','she is in, from a television')
    L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/library-clues.json')))['q'];know={re.sub(r'\W+',' ',q['x']['l'][0]['t'] if isinstance(q['x']['l'][0],dict) else q['x']['l'][0]).strip():q['x']['a'] for q in L};press(a,'[data-f=start]');end=time.time()+220;done=False
    while time.time()<end and not done:
        s=a.evaluate("()=>{const l=[...document.querySelectorAll('#root .y-clues li:not(.y-yet) span,#sheet .y-clues li span')].map(e=>e.textContent);return[document.querySelector('#f-bar')?.className||'',l,!!document.querySelector('#sheet .af input,#sheet .yin input')]}")
        if 'ask' in s[0] and s[1]:
            w=know.get(re.sub(r'\W+',' ',s[1][0]).strip())
            if w and len(s[1])>2:
                a.bring_to_front();a.locator('#sheet .yin input').first.fill(w.split('/')[0].strip());a.evaluate("document.querySelector('[data-f=done]')?.click()");a.wait_for_selector('#stage>.mine.yes',timeout=60000);m=a.inner_text('#stage>.mine');ok('Right' in m and 'point' in m and 'clue' in m,'a right answer at a later clue is right: '+m.replace('\n',' ')+('' if 'clue' in m else ' '+a.evaluate("document.querySelector('#stage>.mine').outerHTML.slice(0,160)+Object.keys(localStorage).filter(k=>k.startsWith('quiz-answers')).map(k=>localStorage[k]).join()")));shot(a,'telly-clue');done=True
        elif 'ask' in s[0]:press(a,'#tools');a.evaluate("document.querySelector('#f-skip').click()");a.evaluate("document.querySelector('#tray').hidden||document.querySelector('#tools').click()")
        elif 'told' in s[0]:a.evaluate("document.querySelector('[data-f=next]')?.click()")
        elif a.evaluate("document.body.classList.contains('f-end')"):press(a,'[data-f=again]');a.wait_for_timeout(1500)
        a.wait_for_timeout(400)
    ok(done,'clues were seen');press(a,'#tools');press(a,'#f-stop');press(a,'#f-sure [data-y]');t.wait_for_function("document.body.classList.contains('f-end')",timeout=60000);t.wait_for_timeout(1500);shot(t,'telly-end')
    if t.evaluate("document.body.classList.contains('calm')"):t.keyboard.press('ArrowDown');t.wait_for_timeout(400)
    ok(t.evaluate("document.activeElement?.dataset.f")=='stay','the ring starts on staying');ok(not t.locator('#own').is_visible(),'and nothing there leads out by one press');t.keyboard.press('Enter');text(t,'#f-after','You’re staying','it says that she stays');press(a,'[data-f=again]');t.wait_for_selector('#f-bar.go',timeout=30000);ok(True,'and the next game begins there')
    for x in (a,t):x.context.close()
call('POST','/api/owner/friends',{'on':True},OWN);time.sleep(1)
with sync_playwright() as pw:
    for w in sys.argv[1:] or engine.share(['tabs','alone','guest','lies','around','help','telly','typing']):
        b=engine.launch(pw,args=CAMS);print(w,flush=True)
        try:{'tabs':tabs,'alone':alone,'guest':guest,'lies':lies,'around':around,'help':help_,'telly':telly,'typing':typing}[w](b)
        except Exception as e:ok(False,f'{w}: {str(e)[:900]}')
        finally:b.close()
print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
