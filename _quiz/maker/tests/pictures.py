# Takes the pictures in guide.html again, from the pages themselves, with an invented quiz: python3 maker/tests/pictures.py [names of pictures, or 'home' for those of the home page and playing alone]
# home, home-phone and home-in show the site's name, so there are two of each: from pages built as they are for maker/site, and from pages built with QUIZ_STEP=moved and QUIZ_SINCE=2027-01-01 for maker/move, with OUT=maker/move
# QUIZ_KIT: the folder with kit.py (the one above maker/ if not given). It needs Pillow, and in MAILS the file that keeps the mail. The pictures go in maker/site as guide-*.webp, or in the folder OUT
import io,os,sys,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *;from mates import let_in
import engine
from PIL import Image
OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site');did=[];HOME=['home','home-phone','home-in','tvfront','solo','subjects'];only=[n for a in sys.argv[1:] for n in (HOME if a=='home' else [a])];MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl')
Q=lambda t,a,**k:{'t':t,'a':a,'n':'','p':1,**k}
RD=lambda id,name,c,art,show,q:{'id':id,'name':name,'c':c,'art':art,'show':show,'ask':'','eg':[],'q':q,'bonus':None}
QUIZ=dict(title='The Lighthouse Quiz',theme='pub',me='Robin',answers='phones',cams=True,after=1,how=False,wait=True,between=True,
 intro={'on':False,'quiet':[],'names':[],'late':'','top':'The Lighthouse','word':'QUIZ','year':'','n':'','what':'','end':'Good luck!'},
 interval={'on':True,'after':0,'title':'Interval','mins':10,'pic':'tea','lines':['Time’s up.']},prank={'on':False},win={'on':True},
 rounds=[RD('house001','Around the house',0,14,'theme',[Q('Which gas makes bread rise?','Carbon dioxide'),Q('How many strings does a violin have?','Four'),Q('Which metal is liquid at room temperature?','Mercury / quicksilver'),Q('What does a barometer measure?','Air pressure')]),
  RD('which002','Which is it?',2,8,'each',[Q('Which is the largest?','A blue whale',o=['An elephant','A blue whale','A giraffe','A whale shark']),Q('Which planet has the most moons?','Saturn',o=['Mars','Saturn','Earth','Venus']),Q('Which is the odd one out?','Tin',o=['Oak','Ash','Tin','Elm'])]),
  RD('order003','In the right order',3,5,'each',[{'t':'Shortest first','a':'Ant, Cat, Horse, Whale','n':'','p':4,'y':'order','x':{'l':[{'t':t} for t in ('Ant','Cat','Horse','Whale')],'top':'Shortest','end':'Longest','part':''}}])])
def shot(x,name,w=0,q=72):
    "Keeps what a page shows as guide-NAME.webp, w wide"
    if only and name not in only:return
    x.wait_for_timeout(900);i=Image.open(io.BytesIO(x.screenshot())).convert('RGB')
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    f=os.path.join(OUT,f'guide-{name}.webp');i.save(f,'WEBP',quality=q,method=6);did.append((name,i.size,os.path.getsize(f)))
def until(x,js,most=60):
    for _ in range(most*4):
        if x.evaluate(js):return
        x.wait_for_timeout(250)
    raise SystemExit('Never came: '+js)
# A drawn face instead of a camera
FACE="""()=>{const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d'),dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const draw=()=>{g.fillStyle='#93cfea';g.fillRect(0,0,640,480);dot(320,560,220,'#cf3219');dot(320,235,120,'#f0b98c');g.fillStyle='#5b3422';g.beginPath();g.arc(320,210,126,Math.PI,0);g.fill();dot(278,245,11,'#1c1420');dot(362,245,11,'#1c1420');g.lineWidth=9;g.lineCap='round';g.strokeStyle='#1c1420';g.beginPath();g.arc(320,265,48,.35,2.8);g.stroke()};draw();setInterval(draw,200);
const real=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async w=>{const s=new MediaStream(w.audio?(await real({audio:true})).getAudioTracks():[]);if(w.video)s.addTrack(c.captureStream(10).getVideoTracks()[0]);return s};navigator.mediaDevices.enumerateDevices=async()=>[]}"""
OWNER=json.load(open(os.environ.get('SECRETS','/home/claude/maker-secrets.json')))['owner']
code,key=newquiz(**QUIZ)
# The home page, signed out and signed in, and playing alone
def home(b):
    # Games with friends and playing together every day are on
    call('POST','/api/owner/friends',{'on':True},OWNER);time.sleep(1)
    x=page(b,'',1280,720,tv=True,signed=False);until(x,"()=>!document.querySelector('#tvfam').hidden&&!!document.querySelector('.t-qr svg')")
    # The square in the picture leads to the site, as somebody may scan it there, and not to these letters on this machine
    x.evaluate("a=>{document.querySelector('.t-qr').innerHTML=QZ.qr(a)}",json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../where.json'),encoding='utf-8'))['new']['at']);shot(x,'tvfront',1280,78);x.context.close()
    x=page(b,'',1280,720,signed=False);until(x,"()=>!document.querySelector('#front').hidden");x.wait_for_timeout(1500);shot(x,'home',1280,78);x.context.close()
    x=page(b,'',390,844,signed=False);until(x,"()=>!document.querySelector('#front').hidden");x.wait_for_timeout(1500);shot(x,'home-phone');x.goto(B+'solo.html#subjects');x.wait_for_timeout(2500);shot(x,'subjects');x.goto(B+'solo.html#play=today');until(x,"()=>document.querySelectorAll('.s-a button').length>2||document.querySelector('.s-a')");x.wait_for_timeout(5500);shot(x,'solo');x.context.close()
    # Somebody signed in, with this quiz and another that isn't written yet. The address shown is an invented one
    who=f'robin{time.time_ns()}@example.com';call('POST','/api/signin',{'email':who});m=[]
    for _ in range(40):
        m=[l for l in map(json.loads,open(MAILS)) if l['to']==who]
        if m:break
        time.sleep(.25)
    token=call('POST','/api/signin',{'email':who,'code':re.search(r'\b\d{6}\b',m[-1]['text']).group()})[1]['token'];other=newquiz(**{**QUIZ,'title':'The Harbour Supper','theme':'summer','when':int(time.time()*1000)+12*864e5,'rounds':[QUIZ['rounds'][0],{**QUIZ['rounds'][1],'q':[]}]})
    call('POST','/api/me',{'add':[{'code':c,'key':k} for c,k in ((code,key),other)]},token)
    x=page(b,'',1280,800,signed=False);x.evaluate("t=>localStorage.setItem('quiz-who',t)",token);x.goto(B);until(x,"()=>document.querySelectorAll('#ylist article').length>1");x.reload();x.wait_for_timeout(3500);shot(x,'home-in',1280,78);x.context.close()
# No more than two pages are open at once: the controls, and one other. For the picture with My team there is a third
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS,sheet=True)
    if not only or set(only)&set(HOME):home(b)
    if only and not set(only)-set(HOME):b.close()
    else:
        def open_(url,w,h,**k):
            for n in range(4):
                try:x=page(b,url,w,h,**k);x.set_default_timeout(150000);return x
                except Exception as e:
                    if n==3:raise
        def admit(most):
            "Whoever came after the start may use the call and messages, once the controls ask about them. The line goes some seconds later"
            for _ in range(most*2):
                if h.locator('#knock [data-let]:not(.gone)').count():h.wait_for_timeout(1000);h.locator('#knock [data-let]:not(.gone)').first.click();until(h,"()=>document.querySelector('#knock').hidden||!document.querySelector('#knock li')");return
                h.wait_for_timeout(500)
        def back_in(team,w,h_):
            x=open_('#'+code,w,h_);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(700);x.fill('#tname',team)
            # Whoever is new once it has begun has no call before somebody lets them in, and so one button
            x.evaluate("()=>document.querySelector(document.querySelector('#w2').hidden?'#in':'#w2').click()");x.wait_for_timeout(700)
            # A team that is there already is asked about first
            if x.locator('#sure').is_visible():x.wait_for_timeout(500);x.locator('#sure .solid').click()
            let_in(x);until(x,"()=>document.querySelector('#join').hidden");x.wait_for_timeout(1500);admit(8)
            # The welcome for whoever comes in after the start
            x.evaluate("()=>document.querySelector('#hello [data-h=go]')?.click()")
            # These phones stay off the call, so that its pictures aren't in the way: the line that offers it comes after the welcome
            for _ in range(24):
                n=x.locator('#letin [data-in=ok]:visible')
                if n.count():x.wait_for_timeout(900);n.first.click();x.wait_for_timeout(800);break
                x.wait_for_timeout(500)
            return x
        def forward(done):
            for _ in range(20):
                if done():return
                h.click('#next');h.wait_for_timeout(300)
                # Asked first when hardly anybody has answered
                if h.locator('#dlg[open]').count():h.locator('#dlg button').last.click()
                h.wait_for_timeout(900)
            raise SystemExit('The quiz didn’t get there')
        mine="()=>{const l=[...document.querySelectorAll('#mya,#mya2')];(l.find(e=>e.offsetParent)||l[1]).click()}"
        h=open_(f'run.html#{code}-{key}',1280,800);h.evaluate(FACE);h.click('#tjoin:visible, [data-do=tjoin]:visible');until(h,"()=>!document.querySelector('#tmic').hidden")
        # A team is there already when the next one joins, as the page asks about those first
        x=open_('#'+code,390,844);until(x,"()=>!document.querySelector('#in2').hidden");x.fill('#tname','Table Nine');x.click('#in2');until(x,"()=>document.querySelector('#root').textContent.includes('You’re in')");x.wait_for_timeout(1500);x.context.close();p=open_('#'+code,390,844)
        p.evaluate(FACE);until(p,"()=>!document.querySelector('#in2').hidden&&!!document.querySelector('#tlist [data-t]')");p.fill('#tname','The Herons');shot(p,'join')
        p.click('#in',force=True);until(p,"()=>document.querySelector('#root').textContent.includes('You’re in')");p.wait_for_timeout(4000);shot(p,'hold');p.context.close()
        t=back_in('Table Nine',960,540);h.evaluate("()=>{document.querySelector('[data-tips]')?.click()}");h.click('#next');until(t,"()=>document.querySelectorAll('.af input').length===4");h.locator('#knock [data-door=leave]').click()
        for i,a in enumerate(('Hydrogen','4','Quicksilver','Air pressure')):t.locator('.af input').nth(i).fill(a);t.locator('.af input').nth(i).press('Enter')
        until(t,"()=>document.querySelectorAll('.af.ok').length===4");t.context.close()
        p=back_in('The Herons',390,844);until(p,"()=>document.querySelectorAll('.af input').length===4")
        for i,a in enumerate(('Carbon dioxide','Four','Mercury')):p.locator('.af input').nth(i).fill(a);p.locator('.af input').nth(i).press('Enter')
        p.evaluate("()=>document.activeElement.blur()");until(p,"()=>document.querySelectorAll('.af.ok').length>=3&&document.querySelector('#u-say')?.hidden!==false");shot(p,'boxes');until(h,"()=>/Table Nine/.test(document.querySelector('#who').textContent)");shot(h,'run',1280,78)
        # Somebody else in the same team, on a phone of her own. The line My team comes with the next question
        m=open_('#'+code,390,844);m.wait_for_selector('#tname',state='visible');m.wait_for_timeout(700);m.fill('#tname','The Herons');m.evaluate("()=>document.querySelector(document.querySelector('#w2').hidden?'#in':'#w2').click()");m.fill('#sname input','Bet');m.wait_for_timeout(500);m.locator('#sure .solid').click();let_in(m);until(m,"()=>document.querySelector('#join').hidden")
        forward(lambda:p.locator('#root .opts [data-v],#sheet .choose [data-v]').count()>3)
        p.locator('#root .opts [data-v]:visible,#sheet .choose [data-v]:visible').nth(1).evaluate('e=>e.click()');until(p,"()=>/My team\\s*Bet/.test(document.querySelector('#line.bar:not([hidden])')?.innerText||'')&&document.querySelector('#u-say')?.hidden!==false");p.wait_for_timeout(2500);shot(p,'choice');p.context.close();m.context.close()
        tv=open_('#'+code,960,540,tv=True);tv.click('#tvway [data-w=phones]' if tv.locator('#tvway').is_visible() else '#in',force=True);tv.wait_for_timeout(800)
        admit(30);until(tv,"()=>[...document.querySelectorAll('video')].some(v=>v.offsetParent&&v.videoWidth)");until(tv,"()=>document.querySelector('#ears').hidden");tv.keyboard.press('ArrowDown');shot(tv,'tv');tv.context.close()
        p=back_in('The Herons',390,844);forward(lambda:'odd one out' in p.inner_text('#root'));p.wait_for_timeout(9000);p.evaluate(mine);p.wait_for_timeout(600);shot(p,'back');p.click('.bk-x')
        forward(lambda:'Shortest first' in p.inner_text('body') and p.locator('#sheet .y-in, #sheet .yin').count()>0)
        shot(p,'order');p.context.close();h.context.close()
        e=open_(f'edit.html?at=which002#{code}-{key}',1280,800);until(e,"()=>document.querySelectorAll('#main .q').length>2");e.locator('#main .q textarea').first.focus();shot(e,'edit',1280,78);e.context.close()
        # The first page on a phone: ready, with every extra on, and with two things left
        R=[RD(f'whole{n:03}',t,n,a,'each',[Q(f'{t}, question {i}?','Yes') for i in range(1,9)]) for n,(t,a) in enumerate((('Around the house',14),('Which is it?',8),('In the right order',5),('Music from films',3)))];on={'on':True};L=json.loads(json.dumps(R));L[1]['q'][2]['a']='';L[3]['q'][4]['a']=''
        for name,rs,extra in (('whole',R,dict(intro={**QUIZ['intro'],**on},prank={**on,'name':'Robin','want':'More quiz'},when=int(time.mktime((2026,12,31,19,30,0,0,0,-1))*1000))),('left',L,{})):
            c,k=newquiz(**{**QUIZ,'rounds':rs,**extra});e=open_(f'edit.html#{c}-{k}',390,844);e.wait_for_selector('#stand h2');e.wait_for_timeout(700);shot(e,name);e.context.close()
            if name=='whole':e=open_(f'edit.html#{c}-{k}',1280,800);e.wait_for_selector('#stand h2');e.wait_for_timeout(900);shot(e,'order-page',1280,78);e.context.close()
        b.close()
for d in did:print(*d)
print(sum(d[2] for d in did),'bytes')
