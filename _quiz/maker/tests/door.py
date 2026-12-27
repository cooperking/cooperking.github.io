# Locking a quiz, asking to come in and removing people, in real browsers against a local copy. One command: python3 maker/tests/door.py [quiz, call or friends]
# QUIZ_KIT: the folder of kit.py, which says where the local copy is (the one above maker/ if not given). SHOTS: a folder for pictures of each step
import os,sys,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t,flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/door-{n}.png')
def see(x,sel,what,ms=20000):
    try:x.wait_for_selector(sel,state='visible',timeout=ms);ok(True,what);return True
    except Exception:ok(False,f'{what}: {sel} never came');shot(x,'failed');return False
def text(x,sel,t,what,ms=20000):
    try:x.wait_for_function("([s,t])=>document.querySelector(s)?.innerText.includes(t)",arg=[sel,t],timeout=ms);ok(True,what)
    except Exception:ok(False,f"{what}: {x.locator(sel).first.inner_text()[:200] if x.locator(sel).count() else 'nothing there'}")
# Every control on a page large enough to press, and nothing wider than the screen
FITS="s=>{const e=document.querySelector(s);return e.scrollWidth<=e.clientWidth+1&&[...e.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetHeight>=43)}"
# While the lock is offered there is no tip, and the whole of the first question is above the offer on the lowest phones. The tip is back once the offer is answered
def sight(q):
    q.click('#next');q.wait_for_timeout(700);l=[]
    for w,h in((360,640),(667,375)):
        q.set_viewport_size({'width':w,'height':h});q.wait_for_timeout(500);q.evaluate("()=>{document.getElementById('desk').scrollTop=0;scrollTo(0,0)}")
        l.append(q.evaluate("()=>{const a=document.querySelector('#priv .say .ask');a.textContent='Which board game grew out of an older one that was meant to show how landlords get rich at everybody else’s expense?';a.classList.remove('l1','l2');const r=a.getBoundingClientRect(),k=document.getElementById('knock').getBoundingClientRect(),d=document.getElementById('desk').getBoundingClientRect();return[!document.querySelector('#desk .tip')&&k.height>0&&r.top>=d.top&&r.bottom<=d.bottom,Math.round(r.top),Math.round(r.bottom),Math.round(k.top)]}"));shot(q,f'offer-{w}')
    ok(all(x[0] for x in l),f'no tip beside the offer, and the first question whole above it on the lowest phones {l}');q.set_viewport_size({'width':1280,'height':720});q.wait_for_timeout(300)
def quiz_(b):
    code,key=newquiz(rounds=SAMPLE['rounds'][1:3],intro={'on':False},interval={'on':False});q=page(b,f'run.html#{code}-{key}',1280,720);a=page(b,'#'+code,390,844);join(a,'The Owls');c=page(b,'#'+code,844,390);join(c,'The Larks')
    see(q,'.k-door [data-door=lock]','the switch is beside the teams before the start');shot(q,'hold');q.click('#next');see(q,'#knock [data-door=lock]','starting offers it once');shot(q,'offer');sight(q);q.click('#knock [data-door=lock]');text(q,'.k-door','The quiz is locked','locked');see(q,'#desk .tip','and the tip is back')
    n=page(b,'#'+code,390,844);see(n,'#door form','someone new sees the page for asking');text(n,'#door','New Year Quiz 2027','with its title');ok(n.evaluate("()=>!/halloumi|Owls|Food/.test(document.documentElement.innerText)&&getComputedStyle(document.querySelector('#join')).display==='none'"),'and nothing else of the quiz');shot(n,'new')
    n.click('#door .solid');text(n,'.d-w','Type your name first','a name is needed');n.fill('#d-n','Sam');n.click('#door .solid');text(n,'#door','You’ve asked the quizmaster','they know they are waiting');text(q,'#knock','Sam would like to come in','and the quizmaster has a line about it');shot(q,'ask')
    q.click('#knock [aria-label="Say no to Sam"]');text(n,'#door','they said no','told no');shot(n,'no');ok(n.locator('#door form').count()==0,'and not invited to ask again');see(q,'#knock [aria-label="Let Sam in"]','the line stays, for a change of mind');q.click('#knock [aria-label="Let Sam in"]');see(n,'#in','let in: the page for joining');ok(n.locator('#door').count()==0,'and the other one has gone');ok('Sam' in n.inner_text('#jb') and not n.locator('#tname').is_visible(),'which has the name they gave already');n.click('#in',force=True);text(q,'#who','Sam','and they join')
    a.reload();see(a,'#in','someone who was in, after a reload');a.click('#in',force=True);a.wait_for_timeout(500);ok(a.locator('#door').count()==0,'and not outside')
    tv=page(b,'#'+code,960,540,tv=True);see(tv,'#door .solid','a television asks as well');shot(tv,'tv');tv.wait_for_timeout(400);tv.keyboard.press('Enter');text(q,'#knock','A television would like to come in','with one press of the remote');text(q,'#knock','On the same internet connection as','and the line says whose connection it is on');q.click('#knock [data-let]');see(tv,'#join button','let in');tv.context.close()
    q.click('#more summary');q.click('#whoin');see(q,'.k-in','everyone who is in, by team');q.wait_for_timeout(600);shot(q,'who');q.click('.k-in section:has-text("The Larks") [data-out]');see(q,'#k-keep','one question about their points');ok(q.locator('#k-lock').count()==0,'and none about locking it, as it is');shot(q,'remove');q.click('#yes');text(c,'#door','The quizmaster has ended your visit to this quiz','at once on their screen');shot(c,'ended');text(q,'.k-gone','The Larks','on the list of those removed')
    c.reload();text(c,'#door','ended your visit','after a reload too');ok(c.evaluate("()=>!/halloumi|Owls|Food/.test(document.documentElement.innerText)"),'and nothing of the quiz');text(q,'#oops','Removed The Larks','with a way to undo it');q.click('.k-gone [data-back]');see(c,'#in','let back: the page starts again');c.click('#in',force=True);text(q,'.k-in','The Larks','and they are in');q.click('#i-back')
    q.set_viewport_size({'width':390,'height':844});q.wait_for_timeout(400);q.click('#more summary');q.click('#whoin');q.wait_for_timeout(700);shot(q,'who-phone');ok(q.evaluate(FITS,'#inside'),'on a phone everything fits');q.click('.k-top [data-door=unlock]');text(q,'.k-top','The quiz is open','unlocked')
def call_(b):
    code,key=newquiz(rounds=SAMPLE['rounds'][1:3],intro={'on':False},interval={'on':False});q=page(b,f'run.html#{code}-{key}',1280,900);l=[]
    for t in ('Ann','Bob'):x=page(b,'#'+code,900,600);join(x,t,True);l.append(x)
    a,c=l;GONE="n=>![...document.querySelectorAll('.face:not(.self)')].some(f=>f.textContent.includes(n))";SEEN="()=>[...document.querySelectorAll('.face:not(.self) video')].map(v=>!v.hidden&&v.videoWidth>0)";PIC="n=>[...document.querySelectorAll('.face:not(.self) video')].filter(v=>!v.hidden&&v.videoWidth>0).length===n"
    for x in l:x.wait_for_function(PIC,arg=1,timeout=40000)
    q.click('#next');q.wait_for_timeout(500);q.click('#tjoin');q.wait_for_function(PIC,arg=2,timeout=40000);ok(True,'everyone is on the call')
    c.evaluate("()=>{const g=navigator.mediaDevices;window.tracks=[...document.querySelectorAll('.self video')].flatMap(v=>v.srcObject?.getTracks()||[])}")
    q.click('.face:has-text("Bob") .big');see(q,'.face.front [data-out]','a way to remove someone on their picture');shot(q,'face');q.click('.face.front [data-out]');see(q,'#yes','asked first');shot(q,'face-ask');q.click('#yes')
    text(c,'#door','ended your visit','their screen says so');ok(c.evaluate("()=>tracks.length>0&&tracks.every(t=>t.readyState==='ended')"),'their camera has stopped')
    for n,x in (('another player',a),('the quizmaster',q)):
        try:x.wait_for_function(GONE,arg='Bob',timeout=8000*max(1,min(4,os.getloadavg()[0]/os.cpu_count()/2)));ok(True,f'{n} doesn’t see them')
        except Exception:ok(False,f'{n} still sees them: '+str(x.evaluate(SEEN)))
    ok(a.evaluate(SEEN)==[True] and q.evaluate(SEEN)==[True],f'and they still see each other: {a.evaluate(SEEN)} {q.evaluate(SEEN)}');ok(c.evaluate("()=>document.querySelectorAll('.face').length===0"),'and they see nobody')
def friends_(b):
    own=json.load(open('/home/claude/maker-secrets.json'))['owner'];call('POST','/api/owner/friends',{'on':True},own);_,o=call('POST','/api/friends',{'quiz':'mix','n':5,'name':'Alex','device':str(time.time())})
    if not o.get('code'):_,o=call('POST','/api/friends',{'quiz':FIRST_QUIZ(),'n':5,'name':'Alex','device':str(time.time())})
    code,k=o['code'],o['key'];c=b.new_context(viewport={'width':390,'height':844},has_touch=True);c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort());h=c.new_page();h.on('pageerror',lambda e:ok(False,f'an error: {e}'));c.add_init_script(f"localStorage.setItem('quiz-friends-{code}',JSON.stringify('{k}'));")
    h.goto(B+'#'+code);see(h,'#in','the one who began it');join(h,'Alex');a=page(b,'#'+code,390,844);join(a,'Ann');see(h,'.f-door [data-f=lock]','the switch, once somebody has come');shot(h,'f-wait');h.click('.f-door [data-f=lock]');text(h,'.f-door','The game is locked','locked')
    n=page(b,'#'+code,390,844);text(n,'#door','whoever started it','someone new sees the page for asking');shot(n,'f-new');n.fill('#d-n','Zed');n.click('#door .solid');text(h,'.f-door','Zed would like to come in','asked');shot(h,'f-ask');h.click('[aria-label="Let Zed in"]');text(n,'#hold','Zed (you)','let in, and in the game without another press')
    h.click('.f-do [data-f=start]');h.wait_for_timeout(1200);m=page(b,'#'+code,390,844);m.fill('#d-n','Moe');m.click('#door .solid');see(h,'#f-knock','while it is on, a line at the top');shot(h,'f-knock');h.click('#f-knock [data-f=no]');text(m,'#door','they said no','told no')
    h.click('#tools');h.click('#f-men');see(h,'#f-who','everyone who is in');shot(h,'f-who');h.click('#f-who [aria-label="Remove Ann"]');text(a,'#f-over','taken you out','at once on their screen');ok(a.evaluate("()=>getComputedStyle(document.querySelector('#f-over')).display!=='none'"),'and it can be seen');text(h,'#f-who','Ann was taken out','with a way back');text(h,'#f-toast','Ann is out','and a way to undo it at once');a.reload();text(a,'body','taken you out','after a reload too');ok(a.evaluate("()=>!document.body.classList.contains('shut')&&document.querySelector('#f-over')?.offsetHeight>0"),'where it can be seen');h.click('#f-who [data-f=back]');h.wait_for_timeout(500);a.reload();see(a,'#in','and they can come again')
def FIRST_QUIZ():
    s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/games.js')).read();return re.search(r"id:'(\w+)'",s).group(1)
which=sys.argv[1:] or ['quiz','call','friends']
with sync_playwright() as pw:
    for w in which:
        b=engine.launch(pw,args=CAMS)
        if w=='call' and not engine.has(b,'calls'):b.close();continue
        try:{'quiz':quiz_,'call':call_,'friends':friends_}[w](b)
        except Exception as e:ok(False,f'{w}: {str(e)[:1600]}')
        finally:b.close()
print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
