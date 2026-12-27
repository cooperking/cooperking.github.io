# An evening in one room: a television that shows the quiz, phones that play it, and nothing heard twice. python3 maker/tests/room.py [part of a proof's name]
# QUIZ_KIT: the folder with kit.py. The stand-in for the video service has to be running. MAILS: the file that keeps the mail. SHOTS: where to put pictures
import json,os,re,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *;from houses import house,at,square
only=sys.argv[1] if len(sys.argv)>1 else '';SHOTS=os.environ.get('SHOTS');MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');SEC=json.load(open('/home/claude/maker-secrets.json'));PORT=int(API.rsplit(':',1)[1]);bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
HOOK="(()=>{let q;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>q,set(f){q=Object.assign(o=>window.CALL=f(o),f)}})})()"
# What a screen plays and sends: whether the quiz's sound is off, whether it is on the call, whose voices it receives, whether its microphone is open, its camera, and how many moving pictures of the others it shows
IS="()=>{const s=window.CALL?.state,g=window.CALL?[...CALL.debug.got.values()]:[];return{muted:quizIntro.player.muted&&document.getElementById('keep').muted,on:!!s?.on,mic:!!s?.mic&&!!s?.has,track:!!window.CALL?.debug.stream,cam:!!s?.cam,voices:g.filter(x=>x.a).map(x=>s.people.find(p=>p.id===x.id)?.n).sort(),pics:[...document.querySelectorAll('.face:not(.self) video')].filter(v=>!v.hidden&&v.videoWidth>0).length}}"
def is_(x):return x.evaluate(IS)
def becomes(x,f,t,ms=15000):
    "Waits until what a screen plays and sends is so"
    end=time.time()+ms/1000;s={}
    while time.time()<end:
        s=is_(x)
        if f(s):return ok(True,t)
        x.wait_for_timeout(250)
    shot(x,'failed');return ok(False,t,s,x.evaluate("()=>[...document.querySelectorAll('#strip button,#u-say')].filter(b=>b.offsetParent).map(b=>b.innerText)"))
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/room-{n}.png')
def until(x,f,t,ms=20000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.inner_text('body')[:300])
SAID="()=>{const e=document.getElementById('u-say');return e&&!e.hidden?e.innerText:''}"
def clear(x,t):
    "The line that says a phone is quiet names the television, and covers neither the heading nor the answers"
    until(x,"()=>/^The television plays the sound/.test(document.getElementById('u-say')?.innerText||'')&&!document.getElementById('u-say').hidden",t);x.wait_for_timeout(450)
    l=x.evaluate("()=>{const r=e=>e.getBoundingClientRect(),n=r(document.getElementById('u-say'));return['#hold h1','#sheet:not([hidden])','#strip'].filter(s=>{const e=document.querySelector(s);if(!e)return false;const q=r(e);return q.height&&Math.min(n.bottom,q.bottom)-Math.max(n.top,q.top)>1})}");ok(not l,'and that line covers nothing that is needed',l)
def screen(b,h='home',w=390,hh=844,tv=False,mine=None):
    "A screen in a house. mine: the quiz it has the key of, and plays in"
    x=page(b,'about:blank',w,hh,tv=tv,signed=bool(mine));c=x.context;c.add_init_script('window.QUIZ_HOME=%r'%B);c.add_init_script(HOOK);at(c,house(PORT,h));x.set_default_timeout(20000)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r,title:'Boxing Day'}]));for(const k of ['','-chosen'])localStorage.setItem('quiz-along-%s'+k,'1')}catch{}"%(mine[0],mine[1],mine[0]))
    return x
def into(x,url,name,cam=True,tick=None):
    x.goto(url);x.wait_for_selector('#tname',state='visible');x.wait_for_function("()=>document.getElementById('in').innerText!=='Join the quiz'||!document.getElementById('join').classList.contains('early')");x.wait_for_timeout(500)
    if tick is not None:x.locator('#inroom input').set_checked(tick)
    x.fill('#tname',name);x.click('#in:visible' if cam or not x.locator('#in2').is_visible() else '#in2',force=True)
def television(b,h='home'):
    t=screen(b,h,960,540,True);t.goto(B);t.wait_for_function("()=>/^[^AEIOU]{5}$/.test(document.querySelector('.t-five')?.textContent||'')");t.wait_for_timeout(300);return t
def quiz(**k):
    food=[(f'What is {i} and {i}?',str(i*2),[str(i*2),str(i*2+1),str(i*3+7)]) for i in range(2,9)]
    return newquiz(**{**dict(title='Boxing Day',theme='party',me='John',cams=True,wait=True,between=True,how=True,after=1,intro={'on':False},interval={'on':False},win={'on':False},plays=True,sides='people',rounds=[R('rnd00001','Sums',1,food,show='each')],auto={'on':True,'read':2,'think':25,'tell':3}),**k})
QUIET=lambda s:s['muted'] and not s['track'] and not s['voices']
PROOFS=[]
def proof(name):return lambda f:PROOFS.append((name,f)) or f

@proof('a game begun with the remote')
def begun(b):
    tv=television(b);shot(tv,'1-first');u=square(tv);ok(re.fullmatch(re.escape(B)+r'#tv=[^AEIOU]{5}',u),'the television’s first page has a square that is read from across the room',u);ok(tv.evaluate("document.activeElement.id")=='tgame','and the highlight is on Start a game here')
    tv.keyboard.press('Enter');tv.wait_for_selector('#tpick',state='visible');shot(tv,'2-games');tv.keyboard.press('Escape');tv.wait_for_timeout(300);ok(tv.locator('#front').is_visible(),'Back leaves the games');tv.keyboard.press('Enter');tv.wait_for_selector('#tpick',state='visible');tv.wait_for_timeout(300);tv.keyboard.press('Enter')
    until(tv,"()=>!!document.querySelector('#hold.joining .j-qr svg')",'three presses of OK, and the television says how to join');tv.wait_for_timeout(700);shot(tv,'3-join');u=square(tv);ok(re.fullmatch(re.escape(B)+r'\?r=[a-z0-9]{6}#[A-Z]{5}',u),'with a square for the game',u);code=u[-5:];P=[]
    for i,n in enumerate(('Ann','Bob','Cat')):
        x=screen(b);x.goto(u);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(500)
        if not i:shot(x,'4-phone');ok(x.url==f'{B}#{code}','the room has gone from the address, so that a link that is passed on says nothing of it',x.url);ok(x.locator('#inroom input').is_checked() and 'the television' in x.inner_text('#inroom'),'the phone says that it is in the room with the television');ok('sound on' not in x.inner_text('#join'),'and doesn’t ask for its sound')
        x.fill('#tname',n);x.click('#in:visible');becomes(x,lambda s:s['muted'],f'{n}: a name and one press, and the phone is quiet');P.append(x)
        if not i:clear(x,'and says why')
    until(tv,"()=>[...document.querySelectorAll('.j-here li')].map(e=>e.innerText).join()==='Ann,Bob,Cat'",'the television shows who is in');shot(tv,'5-in');ok(not is_(tv)['muted'],'and has the sound');shot(P[0],'5-ann');shot(P[1],'5-bob');ok('Ann starts it' in tv.inner_text('.j-note') and P[0].locator('[data-f=start]').is_visible() and not P[1].locator('[data-f=start]').count(),'whoever came first starts it');ok('television has gone' not in P[0].inner_text('#root') and 'isn’t here' not in P[0].inner_text('#root'),'and nobody is said to be missing',P[0].inner_text('#root')[:300])
    P[0].click('[data-f=start]');until(tv,"()=>!!document.querySelector('#root .title,#root .q')",'and it begins on the television');until(P[2],"()=>!!document.querySelector('#root .title,#root .q')",'and on the phones')
    # Somebody comes in the middle: the television shows the square again
    tv.wait_for_timeout(1500);tv.evaluate("document.getElementById('mhow').click()");tv.wait_for_selector('#tvjoin',state='visible');shot(tv,'6-later');ok(square(tv)==u,'the square comes back under More, in the middle of the game');tv.keyboard.press('Escape');tv.wait_for_timeout(300);ok(tv.locator('#tvjoin').is_hidden(),'and Back closes it')
    P[1].click('#quiet');becomes(P[1],lambda s:not s['muted'],'Quiet turns the sound on for that phone alone');ok(is_(P[0])['muted'] and is_(P[2])['muted'],'the others stay quiet')

def signin(x):
    who=f'room{time.time_ns()}@example.com';x.goto(B+'#signin');x.wait_for_selector('#em',state='visible');x.fill('#em',who);x.click('#ef .solid');x.wait_for_selector('#kc',state='visible')
    mail=next(m for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==who);x.fill('#kc',re.search(r'\b\d{6}\b',mail['text']).group(0));x.click('#kf .solid');x.wait_for_timeout(1200);x.goto(B+'#make');x.wait_for_timeout(700)
    if x.locator('#pw').is_visible():x.fill('#pw',SEC['password']);x.click('#pf .solid');x.wait_for_timeout(1000)

@proof('a quick game with cameras')
def quick(b):
    x=screen(b);signin(x);tv=television(b);u=square(tv);x.goto('about:blank');x.goto(u);x.wait_for_selector('[data-new=quick]');shot(x,'10-what');steps=['point the phone at the television'];press=lambda s,w:(x.click(s),steps.append(w))
    press('[data-new=quick]','a quick game with cameras');x.wait_for_selector('[data-pack=warm]');press('[data-pack=warm]','which round');x.wait_for_selector('.lib-q');press('[data-add]','play these');until(tv,"()=>!!document.querySelector('#hold.joining .j-qr svg')",'the television shows it by itself, before anybody has joined');x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(800);shot(x,'11-join');ok(x.inner_text('#in')=='Join with your camera','whoever made it is offered the camera, though nobody has opened the quiz yet',x.inner_text('#in'))
    x.fill('#tname','John');press('#in:visible','a name, and join with the camera');becomes(x,lambda s:s['on'] and s['cam'] and QUIET(s),'the maker’s phone has its camera on, plays nothing, and has no microphone open');x.wait_for_selector('#auto [data-do=start]');x.wait_for_timeout(500);v=square(tv);P=[x]
    for n in('Ann','Bob','Cat'):
        y=screen(b);into(y,v,n);becomes(y,lambda s:s['on'] and s['cam'] and QUIET(s),f'{n}: the same');P.append(y)
    becomes(tv,lambda s:s['pics']==4 and not s['muted'] and not s['voices'],'the television shows four faces and has the sound, and no voices, as everybody is there');shot(tv,'12-tv');ok(square(tv)==v,'the square can still be read beside the faces');shot(P[1],'12-ann')
    for y in P:becomes(y,lambda s:s['pics']==3,'a phone shows the other three')
    press('#auto [data-do=start]','Start the quiz');print('   steps for whoever makes it:',len(steps),'|',' | '.join(steps));ok(len(steps)<=6,'no more than six steps from the television’s first page to the first question',steps)
    until(tv,"()=>!!document.querySelector('#root .q h2')",'the first question is on the television',30000);q=tv.inner_text('#root .q h2')
    for y in P:until(y,"t=>document.querySelector('#root .q h2')?.innerText===t",'and on a phone',10000,q)
    for i,y in enumerate(P):y.wait_for_selector('.choose [data-v]:not([disabled])');y.locator('.choose [data-v]').nth(i%2).click()
    until(tv,"()=>!!document.querySelector('#root .ans.on,#root .opts .yes,#root .right')||!!document.querySelector('.ans')",'and once four have answered, the answer');shot(tv,'13-answer');until(tv,"t=>{const h=document.querySelector('#root .q h2');return h&&h.innerText!==t}",'then the next question',30000,q);shot(tv,'14-next')
    for y in P:ok(QUIET(is_(y)),'nothing is heard from a phone in the middle of it')

@proof('a second house')
def second(b):
    c=code,key=quiz();tv=screen(b,'home',960,540,True);tv.goto(f'{B}#{code}');until(tv,"()=>document.activeElement?.dataset?.w==='phones'",'a code put in with the remote: the highlight is on Watch on this TV, before the quiz has been opened');shot(tv,'20-way');tv.keyboard.press('Enter');until(tv,"()=>!!document.querySelector('#hold.joining .j-qr svg')",'and it shows how to join, with nobody there to run it');u=square(tv)
    jo=screen(b,mine=c);into(jo,f'{B}#{code}','John');becomes(jo,lambda s:s['on'] and s['cam'] and QUIET(s),'a phone in the same house as the television is quiet without the square');an=screen(b,'mobile data');into(an,u,'Ann');becomes(an,lambda s:s['on'] and s['cam'] and QUIET(s),'one on its own network is too, by the square')
    td=screen(b,'taid',820,1180);td.goto(f'{B}#{code}');td.wait_for_selector('#inroom');ok(not td.locator('#inroom input').is_checked() and 'sees and hears you' in td.inner_text('#jn'),'somebody far away isn’t in the room, and is heard as ever',td.inner_text('#join'));into(td,f'{B}#{code}','Taid');becomes(td,lambda s:s['mic'] and not s['muted'],'Taid has his microphone, and his sound')
    becomes(tv,lambda s:s['voices']==['Taid'] and s['pics']==3,'the television plays his voice, and no other');until(an,"()=>/Taid isn’t in this room, and can’t hear it/.test(document.getElementById('u-say')?.innerText)&&!document.getElementById('mic').hidden",'the phones say that he can’t hear the room');shot(an,'21-far')
    an.click('#mic');becomes(an,lambda s:s['mic'] and s['voices']==['Taid'] and s['muted'],'Talk: this phone is the microphone, and his voice comes from it');becomes(tv,lambda s:not s['voices'] and not s['muted'],'and no longer from the television, which keeps the quiz’s sound');becomes(td,lambda s:'Ann' in s['voices'],'he hears the room');becomes(jo,QUIET,'John’s phone is as it was');shot(an,'22-mic')
    jo.click('#mic');becomes(jo,lambda s:s['mic'],'John takes it over');becomes(an,QUIET,'and Ann’s is off: one at most');jo.click('#mic');becomes(jo,QUIET,'and gives it up');becomes(tv,lambda s:s['voices']==['Taid'],'and the voice goes back to the television')
    jo.click('#auto [data-do=start]');until(td,"()=>!!document.querySelector('#root .q h2')",'the quiz begins in both houses',30000);jo.click('#mroom') if jo.locator('#mroom').is_visible() else None;jo.click('#quiet');becomes(jo,lambda s:not s['muted'] and not s['mic'],'a phone that turns its sound on in the middle has it, with the microphone still off');until(jo,"()=>/Make it quiet again/.test(document.getElementById('u-say').innerText)",'and can go back');jo.click('#u-say button');becomes(jo,QUIET,'with one press');jo.reload();jo.wait_for_selector('#in',state='visible');jo.click('#in:visible',force=True);becomes(jo,lambda s:s['on'] and s['muted'] and not s['track'],'and is quiet after a reload')

@proof('without a television, and one that comes and goes')
def none(b):
    c=code,key=quiz(plays=False,auto={'on':False});run=screen(b,'office',1280,800,mine=c);run.goto(f'{B}run.html#{code}-{key}');run.wait_for_selector('#next');an=screen(b);into(an,f'{B}#{code}','Ann');becomes(an,lambda s:s['mic'] and not s['muted'],'one phone in a house is as ever')
    bo=screen(b);bo.goto(f'{B}#{code}');bo.wait_for_selector('#inroom');ok('the same room as Ann' in bo.inner_text('#inroom') and not bo.locator('#inroom input').is_checked(),'a second one is asked whether it is in the same room, and nothing is taken for granted',bo.inner_text('#inroom'));shot(bo,'30-same');into(bo,f'{B}#{code}','Bob',tick=True);becomes(bo,QUIET,'Yes: it is quiet');becomes(an,lambda s:s['mic'] and not s['muted'],'and the first plays the sound and has the microphone');until(an,"()=>/Bob is in the room with you/.test(document.getElementById('u-say')?.innerText)",'and is told')
    ca=screen(b);into(ca,f'{B}#{code}','Cat');becomes(ca,QUIET,'a third is taken to be there too');tv=screen(b,'home',960,540,True);tv.goto(f'{B}#{code}');tv.wait_for_selector('#tvway',state='visible');tv.keyboard.press('Enter');becomes(an,lambda s:s['muted'],'a television comes on in that house, and takes over the sound');becomes(tv,lambda s:not s['muted'],'and has it')
    tv.context.close();until(bo,"()=>/No sound/.test(document.getElementById('quiet').innerText)",'it goes off, and the phones say that there is no sound',25000);shot(bo,'31-none');bo.click('#quiet');becomes(bo,lambda s:not s['muted'],'one press, and that phone plays it');until(ca,"()=>/Quiet/.test(document.getElementById('quiet').innerText)",'and the others are quiet again')
    td=screen(b,'taid');into(td,f'{B}#{code}','Taid');becomes(td,lambda s:s['mic'] and not s['muted'],'somebody from another house comes with his sound');run.evaluate("document.getElementById('oneroom').click()");becomes(td,QUIET,'“We’re all in one room”, from the controls, quietens every phone');td.click('#quiet');becomes(td,lambda s:not s['muted'],'and anybody can turn their own back on');run.evaluate("document.getElementById('oneroom').click()");run.wait_for_timeout(600);ok(run.evaluate("document.getElementById('oneroom').textContent")=='We’re all in one room','the controls take it back')

@proof('from the controls, and in the middle')
def middle(b):
    c=code,key=quiz(cams=False);tv=television(b);letters=tv.inner_text('.t-five').replace('\n','');run=screen(b,mine=c);run.goto(f'{B}run.html#{code}-{key}');run.wait_for_selector('[data-do=telly]');run.click('[data-do=telly]');i=run.locator('#dlg input');i.fill('ABCDE');run.wait_for_timeout(200);run.click('#dlg .solid');until(run,"()=>/no A, E, I, O or U/.test(document.getElementById('dlg').innerText)",'letters that can’t be a television’s are said to be so');i.fill('ZZZZZ' if letters!='ZZZZZ' else 'XXXXX');until(run,"()=>/No television is showing/.test(document.getElementById('dlg').innerText)",'and so are ones that no television has');shot(run,'40-ask');i.fill(letters.lower());until(run,"()=>/It’s on the television/.test(document.getElementById('dlg').innerText)",'its own letters send the quiz there');until(tv,"()=>!!document.querySelector('#hold.joining .j-qr svg')",'and it shows it');run.click('#dlg button')
    run.click('#next');run.wait_for_selector('#tname',state='visible');ok(run.locator('#inroom input').is_checked(),'the phone it was sent from is in the room too');run.fill('#tname','John');run.click('#in:visible');until(tv,"()=>!!document.querySelector('#root .q h2')",'the quiz runs itself on the television',30000);ok(is_(run)['muted'],'and the maker’s phone is quiet')
    # A phone that has never been here, another television, and a quiz that is on already
    t2=television(b,'next door');y=screen(b,'next door');y.goto(square(t2));y.wait_for_selector('.telly-p form');ok(y.locator('.telly-q').count()==0,'a phone that has never been here is shown nobody’s quizzes');shot(y,'41-new');y.fill('.telly-p form input','QQQQQ');y.click('.telly-p form button');until(y,"()=>/no quiz with the code/.test(document.querySelector('.telly-p').innerText)",'a code that isn’t one is said to be so');y.fill('.telly-p form input',code);y.click('.telly-p form button');until(t2,"()=>!!document.querySelector('#root .q')",'a quiz that is on already comes up where it is');y.wait_for_selector('#tname',state='visible');y.fill('#tname','Mo');y.click('#in:visible');becomes(y,lambda s:s['muted'],'and that phone plays in it, quietly');clear(y,'and says why')
    # The letters typed where a code goes
    z=screen(b,'cafe');z.goto(B);z.wait_for_selector('#code');l=television(b,'cafe').inner_text('.t-five').replace('\n','');z.fill('#code',l);z.wait_for_selector('.telly-p h1');ok(z.url.endswith('#tv='+l),'a television’s letters typed where a code goes lead to the same page',z.url)
    s,o=call('POST','/api/screen',{'code':l,'quiz':'12345'});ok(s==200 and o=={'no':'code'},'nothing but a code can be sent',(s,o))

@proof('an address that lets no live link open')
def refused(b):
    # The page's own address refuses, as griffquiz.com has done, and the service's own works; then the other way round
    for no,yes in ((API,API.replace('localhost','127.0.0.1')),(API.replace('localhost','127.0.0.1'),API)):
        shut=no.replace('http','ws');c=b.new_context(viewport={'width':960,'height':540});c.add_init_script("window.QUIZ_ALSO=%r;const W_=WebSocket;window.TRIED=[];window.WebSocket=class extends W_{constructor(u){const x=u.startsWith(%r);TRIED.push(x?'refused':'open');super(x?'ws://localhost:9/':u)}}"%(API.replace('localhost','127.0.0.1'),shut))
        t=c.new_page();t.goto(B+'?tv=1');until(t,"()=>/^[^AEIOU]{5}$/.test(document.querySelector('.t-five')?.textContent||'')",f'the television has its square, by {yes}',6000);n=t.evaluate('TRIED');ok(n in (['open'],['refused','open']),'at once',n)
        code,key=quiz(cams=False);p=c.new_page();p.goto(f'{B}#{code}');p.wait_for_selector('#tname',state='visible',timeout=20000);n=p.evaluate('TRIED');ok(n==['open'] if no==API else n[:1]==['refused'],'and a phone comes into a quiz'+(' by a live link, the first it tries' if no==API else ' by requests'),n);c.close()

if __name__=='__main__':
    call('POST','/api/owner/friends',{'on':True},SEC['owner']);at_=time.time()
    with sync_playwright() as pw:
        for name,f in PROOFS:
            if only not in name:continue
            print('==',name,flush=True);b=pw.chromium.launch(args=CAMS)
            try:f(b)
            except Exception as e:ok(False,name,'it stopped: '+str(e)[:1500]+' at line '+str(e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno))
            b.close()
    print(f'{time.time()-at_:.0f} seconds.','NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
