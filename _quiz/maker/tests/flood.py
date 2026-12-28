# Many who come late at once, in a quiz with cameras: whoever made it is rid of them with one press, lets nobody in unseen, and has the microphone within reach the whole time. So has somebody who was in from the start and is asked instead
# python3 maker/tests/flood.py [width height]
import os,sys,subprocess,threading;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
# People who come in without a page, each from a home of their own, and say when the service tells them that they may use the camera
PEOPLE="const [,url,at,...l]=process.argv;l.forEach((n,i)=>{const w=new WebSocket(url,{headers:{'cf-connecting-ip':`10.${at}.0.${i+1}`}});w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.place&&!w.p){w.p=m.place;w.send(JSON.stringify({in:{place:m.place,on:1}}));w.send(JSON.stringify({name:n}));w.send(JSON.stringify({join:{n,me:n}}))}if('newcomer'in m)console.log(n+(m.newcomer?' waits':' may'))}});setInterval(()=>{},1e6)"
runs=[];heard=[]
def come(code,*l):
    p=subprocess.Popen(['node','-e',PEOPLE,f"{API.replace('http','ws')}/live/{code}?v=1",str(len(runs)+1),*l],stdout=subprocess.PIPE,text=True);runs.append(p);threading.Thread(target=lambda:[heard.append(t.strip()) for t in p.stdout],daemon=True).start()
SEE="""()=>{const v=e=>!!e&&!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden',s=document.querySelector('#strip'),e=document.querySelector('#letin'),B=[...s.querySelectorAll('button')].filter(v),free=b=>{const r=b.getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!m&&b.contains(m)},m=document.querySelector('#mic');
return{line:v(e)?e.querySelector('p').innerText.replace(/\\s+/g,' ').trim():'',press:v(e)?[...e.querySelectorAll('button')].map(b=>b.innerText.trim()):[],mic:v(m)&&free(m)?m.getAttribute('aria-label'):'',on:B.map(b=>b.innerText.replace(/\\s+/g,' ').trim()||b.id),rows:[...new Set(B.map(b=>Math.round(b.getBoundingClientRect().bottom/14)))].length,level:(()=>{const r=m?.getBoundingClientRect(),o=B.filter(b=>b!==m&&Math.abs(b.getBoundingClientRect().bottom-(r?.bottom||0))<12);return!v(m)||o.every(b=>Math.abs(b.getBoundingClientRect().bottom-r.bottom)<=1)})(),cut:B.filter(b=>{const r=b.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.height<43||r.width<43||b.scrollWidth>b.clientWidth+1||!free(b)}).map(b=>b.innerText||b.id),foot:s.offsetHeight,q:(h=>{if(!h)return false;const r=h.getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),z=document.querySelector('#root').getBoundingClientRect();return r.top>=z.top&&r.bottom<=z.bottom+1&&!!m&&!!h.closest('.q')?.contains(m)})(document.querySelector('#root .q h2')),sent:window.__sent||[]}}"""
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/flood-{n}-{W}.png')
def until(x,f,t,ms=30000):
    try:x.wait_for_function(f,timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate(SEE))
LINE=lambda t:f"()=>{{const e=document.querySelector('#letin');return!!e&&!!e.offsetWidth&&e.innerText.includes({t!r})}}";NOLINE="()=>!document.querySelector('#letin')?.offsetWidth"
BOX=':is(#sheet,#root) input[data-r]:visible'
def phone(b,mine=None):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script("(()=>{window.__sent=[];const s=WebSocket.prototype.send;WebSocket.prototype.send=function(m){try{const o=JSON.parse(m);if(o.newcomers)__sent.push(o.newcomers)}catch{}return s.call(this,m)}})()")
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%mine)
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def press(x,k):x.wait_for_timeout(900);x.tap(f'#letin [data-in={k}]')
def reach(x,t):
    "The microphone is there and answers, and the foot is as it should be"
    x.wait_for_timeout(700);s=x.evaluate(SEE);ok(s['mic'] and s['level'] and not s['cut'] and s['rows']<=2 and s['q'],f'{t}: the microphone is in reach, in two rows with nothing cut off, and the question can be read',s);was=s['mic'];x.tap('#mic');x.wait_for_timeout(500);n=x.evaluate(SEE);ok(n['mic'] and n['mic']!=was and n['line'],f'{t}: one press turns it over, and the line stays',was,n['mic']);x.tap('#mic');x.wait_for_timeout(300);return s
def start(b,own):
    code,key=newquiz(title='Many at once',me='Alex',cams=True,plays=True,wrote='count',how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':own,'read':2,'think':900,'tell':900},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each')])
    x=phone(b,(code,key))
    if own:x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(700)
    a=phone(b);a.goto(B+'#'+code);a.wait_for_selector('#tname',state='visible');a.wait_for_function("()=>/camera/.test(document.querySelector('#in').innerText)");join(a,'Ann',True);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_function("()=>document.body.classList.contains('cams')")
    if own:x.tap('#auto [data-do=start]')
    else:
        for _ in range(6):
            if x.locator(BOX).count():break
            if x.locator('#ctl').is_hidden():x.tap('#qm')
            f=x.frame_locator('#ctl iframe');f.locator('#next').wait_for();x.wait_for_timeout(800);f.locator('#next').tap();x.wait_for_timeout(800);x.tap('#qm');x.wait_for_timeout(500)
    x.wait_for_selector(BOX,timeout=60000);x.wait_for_timeout(2500);return code,x,a
def play(b):
    code,x,a=start(b,True);s0=x.evaluate(SEE);come(code,'Una');until(x,LINE('Una joined late'),'the first is asked about by name');s=reach(x,'one');shot(x,'one');ok(s['foot']<=s0['foot']+22 and {'Back','Pause','Go to…'}<=set(s['on']),'one: Back, Pause and Go to… are there as well',s,s0['foot'])
    come(code,'Bea','Cid','Dot');until(x,LINE('4 people joined late, without camera or messages'),'three more, and they are one question, though Una was being asked about');x.wait_for_timeout(900);x.tap('#letin [data-in=one]');until(x,LINE('3 more are waiting'),'One by one');ok(x.evaluate(SEE)['line'].startswith('Una joined late'),'begins with Una, who has waited longest',x.evaluate(SEE)['line']);come(code,'Eli','Fay');until(x,LINE('5 more are waiting'),'while they are gone through one by one, others who come change nothing but the number');ok(x.evaluate(SEE)['line'].startswith('Una joined late'),'and Una is still the one',x.evaluate(SEE)['line']);press(x,'no')
    until(x,LINE('5 people joined late, without camera or messages'),'then they are one question');s=reach(x,'many');shot(x,'many');ok(s['press']==['One by one','No to all'],'with no yes for all of them',s['press'])
    x.wait_for_timeout(900);come(code,'Gus');until(x,LINE('6 people joined late'),'one more makes six');n=len(x.evaluate(SEE)['sent']);x.tap('#letin [data-in=one]');x.wait_for_timeout(600);s=x.evaluate(SEE);ok(re.match(r'(Bea|Cid|Dot|Eli|Fay) joined late\.',s['line']) and '5 more are waiting' in s['line'] and len(s['sent'])==n,'One by one asks about the first of them by name, and answers for nobody',s);first=s['line'].split()[0];press(x,'yes')
    until(x,LINE('4 more are waiting'),'after a yes the next one is asked about');s=x.evaluate(SEE);ok(first not in s['line'],'by name',s['line']);press(x,'no');until(x,LINE('4 people joined late'),'after a no the rest are one question again');press(x,'no');until(x,NOLINE,'and No to all ends it',5000)
    l=x.evaluate('__sent');ok([[*m][0] for m in l]==['no','yes','no','no'] and [len([*m.values()][0]) for m in l]==[1,1,1,4],'it was for the four who were counted',l);x.wait_for_timeout(1500);ok([h for h in heard if h.endswith(' may')]==[f'{first} may'],'and only the one who was let in may use the camera',heard)
    # A crowd at once
    n=len(l);come(code,*[f'Zed {i}' for i in range(1,25)]);until(x,LINE('24 people joined late'),'twenty-four at once are one question');x.wait_for_timeout(5000);shot(x,'crowd');k=0
    while k<6 and x.evaluate(SEE)['line']:press(x,'no');x.wait_for_timeout(700);k+=1
    ok(k==1,f'are gone after {k} {"press" if k==1 else "presses"}',x.evaluate(SEE)['line']);x.wait_for_timeout(1500);s=x.evaluate(SEE);ok(not s['line'] and s['foot']==s0['foot'] and s['rows']==2 and 'More' in s['on'],'and the foot is as it was before',s,s0);ok(not [h for h in heard if h.startswith('Zed') and h.endswith(' may')],'with nobody let in')
    # More than the service takes in one message
    n=len(x.evaluate('__sent'));come(code,*[f'Zip {i}' for i in range(1,56)]);until(x,LINE('55 people joined late'),'fifty-five at once');press(x,'no');x.wait_for_timeout(2500);l=x.evaluate('__sent')[n:];ok(not x.evaluate(SEE)['line'] and [len(m['no']) for m in l]==[40,15],'one press, and they are gone too',x.evaluate(SEE)['line'],[len(m.get('no',[])) for m in l])
    # Somebody who was in from the start is asked when whoever made it has gone
    x.context.close();come(code,'Hal');until(a,LINE('Hal joined late'),'later Ann is asked instead',80000);s=reach(a,'Ann');shot(a,'ann');ok('More' in s['on'],'Ann: and her own row is there under the line',s);press(a,'no');until(a,NOLINE,'Ann: answered',5000);a.wait_for_timeout(800);ok(a.evaluate(SEE)['rows']==1,'Ann: one row again',a.evaluate(SEE));a.context.close()
def hand(b):
    code,x,a=start(b,False);come(code,'Ida');until(x,LINE('Ida joined late'),'by hand: the one who runs it is asked');s=reach(x,'by hand');shot(x,'hand');ok('Controls' in s['on'],'by hand: Controls stand beside it',s['on']);press(x,'no');until(x,NOLINE,'by hand: answered',5000);x.context.close();a.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for f in(play,hand):
        try:f(b)
        except Exception as e:ok(False,f'{f.__name__} stopped',str(e)[:500])
    b.close()
for p in runs:p.kill()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
