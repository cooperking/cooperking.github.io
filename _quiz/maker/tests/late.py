# Whoever comes after the first question of a quiz with cameras plays at once, and has no camera or messages until somebody says yes. They hear it once, in the foot, never over the question. Whoever made the quiz is asked on the phone they play on, and when they have gone, those who were in from the start. Without cameras nothing of it is said
# python3 maker/tests/late.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (390,664);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SEE="""()=>{const e=document.querySelector('#letin'),r=x=>{const b=x?.getBoundingClientRect();return b&&b.width?[Math.round(b.top),Math.round(b.bottom)]:null},v=x=>!!x&&!!x.offsetWidth&&getComputedStyle(x).visibility!=='hidden',i=[...document.querySelectorAll(':is(#sheet,#root) input[data-r]')].find(v),h=document.querySelector('#root .q h2'),q=r(h),at=h&&document.elementFromPoint(innerWidth/2,(q?.[0]+q?.[1])/2),b=i&&document.elementFromPoint(innerWidth/2,(r(i)[0]+r(i)[1])/2);
return{line:v(e)?e.innerText.replace(/\\s+/g,' ').trim():'',small:e?[...e.querySelectorAll('button')].filter(b=>v(b)&&(b.offsetHeight<44||b.getBoundingClientRect().right>innerWidth)).length:0,q:h?.innerText||'',read:!!at&&!!h.closest('.q')?.contains(at),box:!!b&&(b===i||i.contains(b)||b.contains(i)&&b!==document.body),said:v(document.querySelector('#u-say'))?document.querySelector('#u-say').innerText:'',cam:v(document.querySelector('#cam')),chat:v(document.querySelector('#say'))||!document.querySelector('#say2').hidden,call:v(document.querySelector('#call')),foot:document.querySelector('#strip').offsetHeight,faces:[...document.querySelectorAll('#faces .face')].filter(v).length,same:!!window.__same,all:document.body.innerText}}"""
WORDS="You’re in. Your camera and messages come when somebody lets you have them.";NOW='You can use your camera and messages now'
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/late-{n}-{W}.png')
def until(x,f,t,ms=40000):
    try:x.wait_for_function(f,timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');s=x.evaluate(SEE);s.pop('all');return ok(False,t,s)
LINE=lambda t:f"()=>{{const e=document.querySelector('#letin');return!!e&&!!e.offsetWidth&&e.innerText.includes({t!r})}}";NOLINE="()=>!document.querySelector('#letin')?.offsetWidth"
def phone(b,mine=None):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def comes(b,code,n,cam=False):
    x=phone(b);x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(600);x.fill('#tname',n);x.wait_for_timeout(200);b_=x.locator('#in:visible' if cam or not x.locator('#in2').is_visible() else '#in2:visible');t=b_.inner_text();b_.tap();x.wait_for_timeout(900);x.evaluate('window.__same=1');return x,t
def greeted(x):
    if x.locator('#hello .solid').count():x.locator('#hello .solid').tap();x.wait_for_timeout(300)
BOX=':is(#sheet,#root) input[data-r]:visible'
def start(b,**o):
    code,key=newquiz(title='Who comes late',me='Alex',plays=True,wrote='count',how=False,**{'cams':True,'intro':{'on':False},'interval':{'on':False},'prank':{'on':False},'win':{'on':False},'auto':{'on':True,'read':2,'think':600,'tell':600},'rounds':[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each')],**o})
    x=phone(b,1);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(500);a,_=comes(b,code,'Ann',True);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_selector(BOX,timeout=60000);x.wait_for_timeout(2500);return code,x,a
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);code,x,a=start(b)
    ok(not x.evaluate(SEE)['line'] and not a.evaluate(SEE)['line'],'those who were there at the start hear nothing of it')
    # Somebody whose finger was on its way to what stood there presses as soon as the line has come
    x.evaluate("()=>{window.__sent=[];const s=WebSocket.prototype.send;WebSocket.prototype.send=function(m){try{const o=JSON.parse(m);if(o.newcomers)__sent.push(o.newcomers)}catch{}return s.call(this,m)};const early=()=>{const b=document.querySelector('#letin:not([hidden]) [data-in=no]'),t=b?.closest('#letin').innerText;if(b&&t!==window.__early){window.__early=t;b.click()}};new MutationObserver(early).observe(document.querySelector('#letin'),{childList:true,attributes:true})}")
    bob,t=comes(b,code,'Bob');ok('camera' not in t.lower(),'somebody late is offered no camera at the door',t);ok(WORDS not in bob.evaluate(SEE)['all'],'the greeting has its moment first');greeted(bob);until(bob,LINE(WORDS),'then the words are in the foot',12000);s=bob.evaluate(SEE);shot(bob,'words');ok(s['read'] and s['box'] and not s['said'] and not s['small'],'they cover neither the question nor its box',s);ok(not s['cam'] and not s['chat'] and not s['call'],'and there is no camera and nothing to write in',s)
    bob.wait_for_timeout(800);bob.tap('#letin [data-in=ok]');bob.wait_for_timeout(500);ok(not bob.evaluate(SEE)['line'],'one press, and they are gone');f=bob.locator(BOX).first;f.tap();bob.keyboard.type('Towy');bob.keyboard.press('Enter');until(bob,"()=>[...document.querySelectorAll('.af i')].some(e=>e.textContent==='In')",'and they play like everybody',9000);bob.evaluate('document.activeElement.blur()')
    until(x,LINE('Bob joined late. Let them use the camera and messages?'),'whoever made the quiz is asked');s=x.evaluate(SEE);shot(x,'asked');ok(s['line'].endswith('Let them No') and s['read'] and s['box'] and not s['small'],'in the foot, with two buttons',s);ok(not a.evaluate(SEE)['line'],'and nobody else is')
    bob.reload();bob.wait_for_timeout(1500);bob.locator('#in:visible').tap(force=True) if bob.locator('#in').is_visible() else None;bob.wait_for_timeout(1500);greeted(bob);bob.wait_for_timeout(3000);s=bob.evaluate(SEE);ok(not s['line'] and not s['cam'] and not s['chat'],'after a reload it isn’t said again, and nothing has changed',s);bob.evaluate('window.__same=1')
    ok(x.evaluate('__sent.length')==0 and 'Bob joined late' in x.evaluate(SEE)['line'],'a press as soon as the line has come does nothing',x.evaluate('__sent'))
    cat,_=comes(b,code,'Cat');greeted(cat);until(x,LINE('1 more is waiting'),'the next one waits');s=x.evaluate(SEE);shot(x,'two');ok('Bob joined late. Let them use the camera and messages?' in s['line'] and 'Cat' not in s['line'] and s['read'] and s['box'] and not s['small'],'while Bob is still the one who is asked about',s['line']);cat.locator(BOX).first.tap();cat.keyboard.type('Ta');x.tap('#letin [data-in=yes]')
    until(x,LINE('Cat joined late. Let them use the camera and messages?'),'the yes was for Bob alone, and Cat is asked about by name',9000);x.wait_for_timeout(900);l=x.evaluate('__sent');ok(len(l)==1 and len(l[0].get('yes',[]))==1,'a second press in the same moment doesn’t answer for Cat',l);until(bob,LINE(NOW),'Bob hears that both have come',12000);s=cat.evaluate(SEE);ok(not s['cam'] and not s['chat'],'and Cat has neither yet',s);x.tap('#letin [data-in=yes]');until(x,NOLINE,'both are answered',5000)
    cat.wait_for_timeout(2500);ok(NOW not in cat.evaluate(SEE)['line'],'nothing comes up over somebody who is typing');cat.evaluate('document.activeElement.blur()')
    until(cat,LINE(NOW),'Cat hears that both have come',12000)
    s=cat.evaluate(SEE);shot(cat,'now');ok(s['same'] and s['read'] and s['box'] and not s['call'] and not s['small'],'without a reload, and without anything over the question',s);cat.wait_for_timeout(800);cat.tap('#letin [data-in=ok]');cat.wait_for_timeout(600);s=cat.evaluate(SEE);ok(s['cam'] and s['chat'] and not s['call'],'the camera and the messages have their buttons',s)
    bob.tap('#letin [data-in=call]');bob.wait_for_timeout(700);ok(bob.evaluate(SEE)['call'],'Join the call asks about the camera as ever');bob.locator('#call [data-c=on]:visible').tap();until(a,"()=>[...document.querySelectorAll('#faces .face')].filter(f=>f.offsetWidth).length>=3",'and everybody sees Bob',30000)
    dan,_=comes(b,code,'Dan');greeted(dan);until(x,LINE('Dan joined late'),'the next one is asked about');x.wait_for_timeout(900);x.tap('#letin [data-in=no]');until(x,NOLINE,'No takes it away',5000);dan.wait_for_timeout(15000);s=dan.evaluate(SEE);ok(not s['line'] and not s['cam'] and not s['chat'],'and Dan goes on without',s)
    # Whoever made the quiz has gone
    x.context.close();eve,_=comes(b,code,'Eve');greeted(eve);a.wait_for_timeout(6000);ok(not a.evaluate(SEE)['line'],'the others aren’t asked at once when whoever made it has gone');until(a,LINE('Eve joined late. Let them use the camera and messages?'),'half a minute later somebody who was in from the start is asked',70000);s=a.evaluate(SEE);shot(a,'first');ok(s['read'] and s['box'] and not s['small'],'in their foot',s);ok(not cat.evaluate(SEE)['line'] and not dan.evaluate(SEE)['line'],'and nobody who came late');a.wait_for_timeout(900);a.tap('#letin [data-in=yes]');until(eve,LINE(NOW),'their yes counts',15000)
    for y in(a,bob,cat,dan,eve):y.context.close()
    code,x,a=start(b,cams=False);bob,_=comes(b,code,'Bob');greeted(bob);bob.wait_for_timeout(9000);s=bob.evaluate(SEE);ok(not s['line'] and s['chat'] and 'lets you' not in s['all'],'without cameras: nothing is said, and messages are there',s);ok(not x.evaluate(SEE)['line'],'and nobody is asked');b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
