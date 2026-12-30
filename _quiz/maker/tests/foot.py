# The foot of a phone while the one who made the quiz plays in it, with a camera on: never more than two rows, with the keyboard gone up and down, questions to come back to, answers to mark and Look back, and everything still to be found in it or under More. When the quiz runs itself, and run by hand
# python3 maker/tests/foot.py [width height]     WIDE=1: with letters that are a little wider, as another browser's are
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(1,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine
from keyboard import KEYS
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');WIDE=os.environ.get('WIDE');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
# Watches the foot in every picture that the page draws, and keeps the ones with more than two rows of buttons
WIDER="document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#strip button{letter-spacing:.5px!important}';document.head.append(s)})"
WATCH="""()=>{window.__rows=[];const look=()=>{const s=document.querySelector('#strip');if(s&&s.offsetHeight){const l=[...s.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.closest('.near')),t=[...new Set(l.map(b=>Math.round(b.getBoundingClientRect().top/12)))].length,w=l.filter(b=>{const r=b.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.height<43||r.width<43}).length;if(t>2||w){const x=t+' rows, '+w+' cut: '+l.map(b=>b.innerText.replace(/\\s+/g,' ').trim()||b.getAttribute('aria-label')||b.id).join(' | ');if(window.__rows.at(-1)!==x)window.__rows.push(x)}}requestAnimationFrame(look)};look()}"""
SEE="""()=>[...document.querySelectorAll('#strip button,#line.bar')].filter(b=>b.offsetWidth).map(b=>(b.getAttribute('aria-label')||b.innerText).replace(/\\s+/g,' ').trim())"""
MORE="""()=>[...document.querySelectorAll('#menu button')].filter(b=>!b.hidden).map(b=>b.innerText.trim())"""
def start(b,way,rounds=None,after=9):
    code,key=newquiz(title='Two rows',me='Alex',cams=True,plays=True,wrote='count',how=False,after=after,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':way!='me','read':2,'think':60,'tell':60},
      rounds=rounds or [R('rnd00001','Cryptic villages of the world',1,[(f'Riddle {i}','Rome') for i in range(8)],late=True),R('rnd00002','Food and drink',2,[('Which country is Paphos in now?','Cyprus'),('What is the main ingredient of hummus?','Chickpeas')],show='each',bonus={'t':'Name the film','a':'Casablanca','n':''}),R('rnd00003','Rivers',3,[('What is the longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each')])
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.add_init_script(KEYS%(H//2,0));WIDE and c.add_init_script(WIDER);c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    if way=='me':x.goto(B+'#'+code)
    else:x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);x.wait_for_timeout(500);x.tap('#next')
    x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_function("()=>document.body.classList.contains('cams')");x.evaluate(WATCH);return x
def until(x,f,t,ms=40000):
    try:x.wait_for_function(f,timeout=ms,polling=100);return True
    except Exception:return ok(False,t,x.evaluate("()=>document.querySelector('#root').innerText.slice(0,200)"),x.evaluate(SEE))
UP=lambda t:f"()=>document.querySelector('#root').innerText.includes({t!r})"
def looked(x,name,want):
    x.wait_for_timeout(1300);w=x.evaluate("()=>window.__rows.splice(0)");s=x.evaluate(SEE);m=x.evaluate(MORE)
    if SHOTS:x.screenshot(path=f'{SHOTS}/foot-{name.replace(" ","-")}-{W}.png')
    ok(not w,f'{name}: two rows at the most, and none cut off',w);no=[t for t in want if not any(re.search(t,l) for l in s+m)];ok(not no,f'{name}: and everything is there','not there: ',no,s,m)
    return s
EVERY=['React','Messages|^My team','microphone is','camera','How do I','More','Leave the quiz']
def typed(x,v,n=0):
    f=x.locator(':is(#sheet,#root) input[data-r]:visible').nth(n);f.tap();x.wait_for_timeout(500);x.keyboard.type(v,delay=30);x.keyboard.press('Enter');x.wait_for_timeout(400);x.evaluate('__away()');x.wait_for_timeout(400)
def play(b,way):
    x=start(b,way);hand=way=='me';say='by hand, ' if hand else '';f=x.frame_locator('#ctl iframe')
    def on(t,most=14):
        "Goes on until something is up"
        for _ in range(most):
            if x.evaluate(UP(t)):return True
            if hand:
                if x.locator('#ctl').is_hidden():x.tap('#qm')
                f.locator('#next').tap();x.wait_for_timeout(700)
                if f.locator('#dlg[open]').count():f.locator('#dlg button').first.tap();x.wait_for_timeout(300)
                x.locator('#qm').tap();x.wait_for_timeout(400)
            else:x.locator('#auto [data-do=skip]').tap();x.wait_for_timeout(900)
        return ok(False,say+'never came to '+t,x.evaluate(SEE))
    if hand:x.wait_for_selector('#qm',state='visible')
    way_=['Controls'] if hand else ['Back','Pause','Next','Go to']
    on('Riddle 3');typed(x,'Rome');looked(x,say+'a list',[*EVERY,*way_])
    on('Paphos');typed(x,'Bananas');s=looked(x,say+'questions to finish',[*EVERY,*way_,'to finish']);ok(any('to finish' in t for t in s),say+'7 to finish is in the foot itself',s)
    on('Name the film');looked(x,say+'the bonus question',[*EVERY,*way_,'to finish'])
    if not hand:
        ON="()=>[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&b.innerText.trim()==='Carry on').map(b=>b.id||b.parentNode.id)"
        x.tap('#auto [data-do=pause]');x.wait_for_timeout(900);s=x.evaluate(ON);looked(x,'paused',[*EVERY,'Back','Carry on','Next','Go to']);ok(s==['auto'],'one Carry on while it is paused, in the foot',s);f_=x.locator(':is(#sheet,#root) input[data-r]:visible').first;f_.tap();x.wait_for_timeout(700);s=x.evaluate(ON);ok(s==['goon'],'and one over the keyboard',s);x.evaluate('__away()');x.wait_for_timeout(500);x.tap('#auto [data-do=pause]');x.wait_for_timeout(600);ok(not x.evaluate(ON),'and none once it goes on')
    typed(x,'Unforgivn it is')
    on('longest river',20);typed(x,'Towy or Taff');looked(x,say+'an answer that is in',[*EVERY,*way_,'to finish',*(['Come back|Coming back|My answers'] if hand else [])])
    x.context.close()
def told(b):
    "The answers to a round, when the one before it, which stays open to the end, has been passed over: an answer to mark, My answers and Look back at once, without the bar for marking and with it"
    for blank in(0,1):
        x=start(b,'play',[R('rnd00001','Cryptic villages',1,[(f'Riddle {i}','Rome') for i in range(3)],late=True),R('rnd00002','Food and drink',2,[('Which country is Paphos in now?','Cyprus'),('What is the main ingredient of hummus?','Chickpeas')],bonus={'t':'Name the film','a':'Casablanca','n':''})],2);f=x.frame_locator('#ctl iframe');say='the answers, 1 to finish, ' if blank else 'the answers, '
        def on(t,most=16):
            for _ in range(most):
                try:x.wait_for_function(t,timeout=2500);x.wait_for_timeout(500);return True
                except Exception:x.locator('#auto [data-do=skip]').tap()
            return ok(False,say+'never came to '+t,x.evaluate("()=>document.querySelector('#root').innerText.slice(0,200)"),x.evaluate(SEE))
        x.wait_for_timeout(1000);x.tap('#auto [data-do=places]');f.locator('#glist .row').first.wait_for(state='visible');x.wait_for_timeout(500);f.locator('#glist .row>:first-child',has_text='2. Food and drink').first.tap();x.wait_for_timeout(700)
        if f.locator('#dlg[open]').count():f.locator('#dlg button').first.tap()
        x.wait_for_selector('#ctl',state='hidden');x.wait_for_function(UP('Paphos'),timeout=20000);x.wait_for_timeout(700);typed(x,'Cypress Hill');typed(x,'Chickpeas',1);on(UP('Name the film'));blank or typed(x,'Casablanca');want=[*EVERY,'Back','Pause','Next','Go to','to mark','Look back','to finish' if blank else 'My answers']
        on("()=>/Round 2 answers/.test(document.querySelector('#root').innerText)");looked(x,say+'nothing told yet',want);on("()=>!!document.querySelector('#auto .near')");s=looked(x,say+'with the bar for marking',want)
        x.tap('#tools');x.wait_for_timeout(300);ok(x.locator('#strip #cb').is_visible()!=x.locator('#menu #cb2').is_visible(),say+'Look back is in one place',s)
        if x.locator('#menu #cb2').is_visible():x.tap('#menu #cb2');x.wait_for_timeout(500);s=x.evaluate("()=>[...document.querySelectorAll('#cs,#ms')].filter(e=>e.offsetWidth).map(e=>e.innerText).join()");ok('Riddle 1' in s,say+'and opens the round that stays open',s[:200]);SHOTS and x.screenshot(path=f'{SHOTS}/foot-look-{blank}-{W}.png')
        x.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for w in ('play','me'):
            try:play(b,w)
            except Exception as e:ok(False,f'{w} stopped',str(e)[:500])
        try:told(b)
        except Exception as e:ok(False,'the answers stopped',str(e)[:500])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
