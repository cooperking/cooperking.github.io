# A quiz that runs itself and stood still because nobody was there, on the players' pages: they say why, and whoever was in may carry on while nobody who runs it is back, a television too. Waits for the service's two minutes
# python3 maker/tests/stood.py [width height]
import os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');WHY='Paused while nobody was here';bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SEE="""()=>{const v=e=>!!e&&!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden',t=s=>{const e=document.querySelector(s);return v(e)?e.innerText.replace(/\\s+/g,' ').trim():''},whole=s=>{const e=document.querySelector(s);if(!v(e))return false;const r=e.getBoundingClientRect(),m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1&&!!m&&(e.contains(m)||m.contains(e))};
return{why:t('#word'),on:t('#goon'),whole:whole('#word')&&(!v(document.querySelector('#goon'))||whole('#goon')),door:t('#jon'),foot:t('#auto'),q:t('#root h2')}}"""
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/stood-{n}-{W}.png')
def until(x,f,t,ms=20000):
    try:x.wait_for_function(f"()=>{{const s=({SEE})();return {f}}}",timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate(SEE))
def ctx(b,tv=False,w=W,h=H):
    c=b.new_context(viewport={'width':w,'height':h},**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'} if tv else {'is_mobile':True,'has_touch':True}));c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);return c
def opens(c,path):x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));x.goto(B+path);x.wait_for_timeout(900);return x
def goes_in(x,n=''):
    if n:x.wait_for_selector('#tname',state='visible');x.fill('#tname',n)
    x.wait_for_selector('#in:visible');x.wait_for_timeout(400);x.click('#in',force=True);x.wait_for_function("document.querySelector('#join').hidden")
def begins(b):
    "A quiz whose maker plays and has started it. Gives the code, the maker's browser and their page"
    code,key=newquiz(title='Stood still',me='Alex',plays=True,cams=False,after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':90,'tell':3},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy'),('Which river runs through Cardiff?','Taff')],show='each')])
    c=ctx(b);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");x=opens(c,f'run.html#{code}-{key}');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');goes_in(x,'Alex');x.wait_for_function("/longest river/.test(document.querySelector('#root').innerText)");return code,c,x
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        code,ac,a=begins(b);sc=ctx(b);s=opens(sc,'#'+code);goes_in(s,'Siobhan');s.wait_for_function("/longest river/.test(document.querySelector('#root').innerText)")
        tcode,mc,m=begins(b);tc=ctx(b,True,960,540);t=opens(tc,'?tv=1#'+tcode)
        if t.locator('#tvway [data-w=here]').is_visible():t.click('#tvway [data-w=here]');t.wait_for_timeout(300)
        t.focus('#tname');t.keyboard.type('Telly');t.wait_for_timeout(200)
        if t.locator('#tkeys [data-k=done]').is_visible():t.click('#tkeys [data-k=done]')
        else:t.click('#in',force=True)
        t.wait_for_function("document.querySelector('#join').hidden");ok(True,'somebody who made it, a guest and a television are in')
        # The service has told each of them its team
        for x,n in((a,code),(s,code),(m,tcode),(t,tcode)):x.wait_for_function("c=>!!JSON.parse(localStorage.getItem('quiz-team-'+c)||'null')?.id",arg=n);x.close()
        time.sleep(131)
        s=opens(sc,'#'+code);until(s,"/carry on/i.test(s.door)",'the guest is back first: the way to carry on is at the door already');shot(s,'door');goes_in(s);until(s,f"s.why==={WHY!r}&&s.on==='Carry on'",'and inside it says why it stands still, with Carry on');s.wait_for_timeout(500);shot(s,'guest');ok(s.evaluate(SEE)['whole'],'whole and in sight',s.evaluate(SEE))
        zc=ctx(b);z=opens(zc,'#'+code);goes_in(z,'Zoe');until(z,f"s.why==={WHY!r}&&!s.on",'somebody who wasn’t in before is told why too, and can’t carry on');z.locator('#hello button').first.click();z.wait_for_timeout(700);shot(z,'new');ok(z.evaluate(SEE)['whole'],'whole and in sight',z.evaluate(SEE))
        a=opens(ac,'#'+code);until(s,f"s.why==={WHY!r}&&!s.on",'whoever made it is back: the guest has no Carry on any more')
        if a.locator('#in:visible').count():goes_in(a)
        until(a,f"s.why==={WHY!r}&&/Carry on/.test(s.foot)",'they have it at the foot, and are told why');a.wait_for_timeout(500);shot(a,'maker');n=a.evaluate(SEE);ok(not n['on'],'once',n);a.close()
        until(s,"s.on==='Carry on'",'gone again: the guest has it again');s.tap('#goon');until(s,"!s.why&&!s.on",'one press, and the quiz goes on');until(z,"!s.why",'for everybody');ok('longest river' in s.evaluate(SEE)['q'],'at the same question',s.evaluate(SEE))
        t=opens(tc,'?tv=1#'+tcode);t.wait_for_timeout(1500);shot(t,'telly-door');print('   ',t.evaluate(SEE))
        if t.locator('#in:visible').count():t.keyboard.press('Enter');t.wait_for_function("document.querySelector('#join').hidden")
        until(t,f"s.why==={WHY!r}&&s.on==='Carry on'",'a television that was in has it too');t.wait_for_timeout(600);shot(t,'telly');ok(t.evaluate(SEE)['whole'],'whole and in sight',t.evaluate(SEE))
        for k in ['']+['ArrowDown']*3+['ArrowUp']*6:
            if k:t.keyboard.press(k);t.wait_for_timeout(200)
            if t.evaluate("document.activeElement.id")=='goon':break
        ok(t.evaluate("document.activeElement.id")=='goon','the remote gets to it',t.evaluate("document.activeElement.outerHTML.slice(0,120)"));t.keyboard.press('Enter');until(t,"!s.why&&!s.on",'and OK goes on')
    except Exception as e:ok(False,'stopped',str(e)[:600])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
