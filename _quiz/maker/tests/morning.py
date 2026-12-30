# A whole evening for four homes, and the next morning on every device: joining while others do, asking to come in, marking without anything moving, a mark that is argued about, what each team is told, the results, the home pages and the next quiz for the same people.
# In real browsers against a local copy: python3 maker/tests/morning.py. MAILS: the file that keeps the mail. SHOTS: a folder for pictures. CAMERAS=1: one home has its camera on
import os,sys,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');SHOTS=os.environ.get('SHOTS');CAM=bool(os.environ.get('CAMERAS'));bad=[];n_=[0]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:n_[0]+=1;x.screenshot(path=f'{SHOTS}/{n_[0]:02}-{n}.png')
def until(x,f,t,ms=15000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:ok(False,t);shot(x,'failed');return False
def text(x,sel,t,what,ms=15000):
    if until(x,"([s,t])=>(document.querySelector(s)?.innerText||'').includes(t)",f'{what}',ms,[sel,t]):ok(True,what)
    else:print('   ',(x.locator(sel).first.inner_text() if x.locator(sel).count() else 'nothing there')[:300])
def signin(x):
    who=f'fay{time.time_ns()}@example.com';x.fill('#em',who);x.click('#ef .solid');x.wait_for_selector('#kc',state='visible')
    mail=next(m for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==who);x.fill('#kc',re.search(r'\b\d{6}\b',mail['text']).group(0));x.click('#kf .solid')
# Where everything that can be pressed is, by what it says
PLACES="s=>[...document.querySelectorAll(s+' button,'+s+' input,'+s+' a')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return[(e.dataset.mk!==undefined?e.dataset.t+'/'+e.dataset.r+'/'+e.dataset.q+'/'+e.dataset.mk:e.id||e.innerText||e.getAttribute('aria-label')),Math.round(r.x),Math.round(r.y)]})"
def still(x,sel,press,what):
    "Does something, and checks that everything that could be pressed is where it was"
    a={k:(p,q) for k,p,q in x.evaluate(PLACES,sel)};press();x.wait_for_timeout(700);b={k:(p,q) for k,p,q in x.evaluate(PLACES,sel)};m={k:(a[k],b[k]) for k in a if k in b and max(abs(a[k][0]-b[k][0]),abs(a[k][1]-b[k][1]))>1}
    ok(len(a)>1 and not m,what,m or a);return a,b
RR=[R('rnd00001','Cryptic clues',0,[('Gegs (9,4)','Scrambled eggs'),('Flower of London? (6)','Thames'),('Listen, rearranged (6)','Silent')],open='end'),
    R('rnd00002','The Marlows',1,[('What was our dog called?','Biscuit'),('How many times did Dad fail his test?','Three'),('What did Tom break at the wedding?','The cake stand')],show='each'),
    R('rnd00003','Capitals',3,[('Capital of Peru?','Lima',['Quito','Lima','Bogotá']),('Capital of Wales?','Cardiff')],show='each')]
RR[1]['q'][2]['p']=2
SAID={'George':{'rnd00001':['M','Thames',''],'rnd00002':['Biscuit','3','Vase'],'rnd00003':['Lima','Cardiff']},'Toms Mob':{'rnd00001':['scrambled eggs','Tems','silent'],'rnd00002':['Biscuit','4','what the cake was on'],'rnd00003':['Quito','Cardiff']},
 'Asha':{'rnd00001':['broken egg','Thames','silent'],'rnd00002':['Biscit','3','cake stand'],'rnd00003':['Lima','Swansea']},'Aunt Joan':{'rnd00001':['','',''],'rnd00002':['Rex','3','a plate'],'rnd00003':['Bogotá','Cardiff']}}
NOW="()=>document.querySelector('#now').textContent";NEXT="()=>document.querySelector('#next').textContent.trim()"
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS if CAM else ['--renderer-process-limit=2','--disable-gpu'])
    code,key=newquiz(title='The Marlow Quiz',me='Fay',rounds=RR,after=2,cams=CAM,intro={'on':False},interval={'on':False},win={'on':False},wait=True,between=True,how=True,theme='christmas')
    fay=page(b,'#signin',1366,768,signed=False);signin(fay);fay.wait_for_selector('#front',state='visible');fay.goto(B+f'quizmasters.html#{code}-{key}');fay.wait_for_selector('#ylist article .acts');fay.goto(B+f'run.html#{code}-{key}');until(fay,"()=>/on/.test(document.querySelector('#st')?.className)",'the controls')
    # ---- Joining while somebody else does
    tom=page(b,'#'+code,1280,800,signed=False);geo=page(b,'#signin',960,600,signed=False);signin(geo);geo.wait_for_selector('#front',state='visible');c2,k2=newquiz(title='George’s own quiz');geo.goto(B+f'quizmasters.html#{c2}-{k2}');geo.wait_for_selector('#ylist article .acts');geo.goto('about:blank');geo.goto(B+'#'+code);geo.wait_for_selector('#tname',state='visible');ash=page(b,'#'+code,390,844,signed=False);P={'George':geo,'Toms Mob':tom,'Asha':ash}
    tom.wait_for_selector('#tname',state='visible');tom.fill('#tname','Tom');tom.wait_for_timeout(300);shot(tom,'tom-types')
    def join_(x,n):
        x.fill('#tname',n);x.click('#in2:visible' if x.locator('#in2').is_visible() else '#in',force=True);x.wait_for_timeout(500)
    still(tom,'#join',lambda:join_(geo,'George'),'George joins while Tom types, and nothing on Tom’s page moves');text(tom,'#tlist','George','George’s team is under everything there is to press');shot(tom,'george-is-in')
    tom.click('#tlist [data-t]');text(tom,'#sure','Ask to join George’s team?','pressing it asks first');ok(tom.evaluate("()=>[...document.querySelectorAll('#sure button')].every(b=>b.disabled)"),'and a second press in the same place does nothing');tom.wait_for_timeout(600);shot(tom,'asked');tom.click('#sure [data-k=no]');ok(tom.locator('#tname').is_visible(),'no goes back')
    if CAM:tom.fill('#tname','Toms Mob');tom.click('#in');tom.wait_for_timeout(2500)
    else:join_(tom,'Toms Mob')
    text(tom,'#root','Toms Mob','Tom is in his own team')
    # The same name as somebody else's
    ash.wait_for_selector('#tname',state='visible');join_(ash,'george');text(ash,'#sure','There’s a team called George here already','a name that is taken is asked about');ash.wait_for_timeout(500);ash.click('#sure .solid');geo.wait_for_selector('#wants .yes',state='visible',timeout=9000);geo.wait_for_timeout(1000);geo.click('#wants .yes');text(ash,'#u-say','You’re in George','George says yes, and she is in it');shot(ash,'in-georges')
    ash.click('#u-say button');text(ash,'#join','your team called?','one press undoes it');join_(ash,'Asha');text(ash,'#root','Asha','and she has a team of her own');until(fay,"()=>/George/.test(who.innerText)&&/Toms Mob/.test(who.innerText)&&/Asha/.test(who.innerText)",'all three are on the controls')
    # ---- Locked, and two people who ask
    fay.click('#next');fay.wait_for_timeout(600);y=fay.evaluate("()=>document.querySelector('#next').getBoundingClientRect().y")
    if fay.locator('#knock [data-door=lock]').is_visible():fay.wait_for_timeout(600);fay.click('#knock [data-door=lock]')
    joan=page(b,'#'+code,800,1100,signed=False);dave=page(b,'#'+code,390,844,signed=False)
    dave.wait_for_selector('#d-n');dave.fill('#d-n','Dave');dave.click('#door .solid');joan.wait_for_selector('#d-n');joan.fill('#d-n','Aunt Joan');joan.click('#door .solid');text(fay,'#knock','Aunt Joan would like to come in','both have asked');fay.wait_for_timeout(700)
    ok(abs(fay.evaluate("()=>document.querySelector('#next').getBoundingClientRect().y")-y)<2,'the big button stayed where it was');shot(fay,'two-ask');still(fay,'#knock',lambda:fay.click('#knock [aria-label="Say no to Dave"]'),'after a No, nothing slides under the finger');shot(fay,'one-no')
    text(dave,'#door','they said no','Dave is told');ok(dave.locator('#door form').count()==0,'and isn’t invited to ask again');shot(dave,'no');fay.click('#knock [aria-label="Let Aunt Joan in"]')
    joan.wait_for_selector('#in',state='visible');text(joan,'#jb','Aunt Joan','she gives her name once');ok(not joan.locator('#tname').is_visible(),'and isn’t asked for it again');shot(joan,'joan-in');joan.click('#in2:visible' if joan.locator('#in2').is_visible() else '#in',force=True);P['Aunt Joan']=joan;until(fay,"()=>/^4/.test(st.innerText)",'she is in')
    joan.wait_for_timeout(500)
    if joan.locator('#hello').count():joan.click('#hello .solid')
    dave.context.close()
    # ---- The rounds
    seen=[];boxes=0;argued=False;TOM="()=>document.querySelector('.mine')?.innerText||''"
    def answer():
        # Nobody is passed over whose page hasn't got the question yet
        t=fay.evaluate("()=>/^\\d+$/.test(document.querySelector('#pips [aria-current]')?.innerText.trim()||'')&&document.querySelector('#priv .say .ask')?.innerText.trim()||''")
        for x in P.values():
            if t:until(x,"t=>document.querySelector('#root').innerText.replace(/\\s+/g,' ').includes(t.replace(/\\s+/g,' '))",'the question is on every page: '+t,6000,t)
        for n,x in P.items():
            for i in range(x.locator('#root .af input[data-r]:visible,#sheet .af input[data-r]:visible').count()):
                f=x.locator('#root .af input[data-r]:visible,#sheet .af input[data-r]:visible').nth(i);w=SAID[n][f.get_attribute('data-r')][int(f.get_attribute('data-q'))]
                if w and not f.input_value():f.fill(w);f.press('Enter')
            for c in x.locator('.choose[data-r^=rnd]:visible').all():
                w=SAID[n][c.get_attribute('data-r')][int(c.get_attribute('data-q'))]
                if w and not c.locator('[aria-pressed=true]').count():c.locator(f'[data-v="{w}"]').click()
        # Whoever goes on before the last answer has arrived gets the page of all the questions first, and rightly
        for n,x in P.items():
            try:x.wait_for_function("()=>[...document.querySelectorAll(':is(#root,#sheet) :is(.af input[data-r^=rnd],.choose[data-r^=rnd])')].filter(e=>e.offsetHeight).every(e=>!['go','no','wait'].includes((e.matches('.choose')?e:e.parentNode).querySelector('i')?.dataset.c))",timeout=8000)
            except Exception:print('   an answer of',n,'isn’t in after eight seconds',flush=True)
        fay.wait_for_timeout(450)
    def on():fay.click('#next');fay.wait_for_timeout(650);seen.append((fay.evaluate(NOW),fay.locator('#pips [aria-current]').inner_text() if fay.locator('#pips [aria-current]').count() else ''))
    for _ in range(50):
        now,nxt=fay.evaluate(NOW),fay.evaluate(NEXT)
        if nxt=='See the results':break
        if fay.locator('#dlg[open]').count():fay.locator('#dlg .acts button').last.click();fay.wait_for_timeout(400);continue
        if not now.startswith('Answers'):answer()
        if now=='Answers: The Marlows' and not argued and fay.locator('.chk').count():
            # What is waiting to be marked, one press after another in the same place
            shot(fay,'to-mark');rows=lambda:fay.locator('.marking .mk>div').evaluate_all('l=>l.map(e=>e.innerText.split("\\n")[0])');was=rows();b0=fay.locator('.marking .chk [data-mk="0"]').first;p=b0.bounding_box();at=(p['x']+p['width']/2,p['y']+p['height']/2)
            still(fay,'#priv',lambda:fay.mouse.click(*at),'a mark moves nothing');fay.mouse.click(*at);fay.mouse.click(*at);fay.wait_for_timeout(500);ok(rows()==was and fay.locator('.chk').count()==len(was)-1,'three presses in one place mark one team',rows(),was);shot(fay,'one-marked')
            fay.locator('.marking #unmark').scroll_into_view_if_needed();still(fay,'#priv',lambda:fay.click('.marking #unmark'),'nor does Undo');fay.wait_for_timeout(300);ok(fay.locator('.chk').count()==len(was),'which gives it back')
            argued=True
        if now=='Answers: The Marlows' and nxt=='Next: Scores' or now=='Answers: The Marlows' and '3' in (seen[-1][1] if seen else '') and nxt!='Reveal answer':
            text(tom,'.mine','The quizmaster is looking at it','Tom sees that his answer is being looked at');shot(tom,'waiting');text(ash,'.mine','Right: 2 points','Asha sees at once that hers is right, and what it earned');text(geo,'.mine','You said Vase','George sees his');shot(ash,'right')
            still(fay,'#priv',lambda:fay.click('[data-mk="0"][aria-label*="what the cake was on"]'),'marking on the question moves nothing');text(tom,'.mine','Not this time','a cross is on Tom’s screen at once');shot(tom,'wrong');fay.click('[data-mk="0"][aria-label*="Vase"]')
            for c in fay.locator('.chk [data-mk="0"]').all():
                if c.is_visible():c.click()
        if now.startswith('Answers') and argued:
            for _ in range(6):
                c=fay.locator('.marking .chk [data-mk="0"]:visible')
                if now=='Answers: The Marlows' and nxt=='Next: Question 1':c=fay.locator('.marking .chk [data-mk="0"][aria-label*="Rex"]')
                elif now=='Answers: The Marlows':break
                if not c.count():break
                c.first.click();fay.wait_for_timeout(200)
        if now=='Scores':
            text(fay,'#priv','lead','the scores go up in one press');shot(fay,'scores');was=fay.evaluate(NOW);frame=tom.evaluate("()=>document.querySelector('#root').innerText")
            # Tom argues. The mark is changed from here, and nobody's screen goes back
            if argued is True:
                argued='done';fay.click('#more summary');fay.wait_for_timeout(200);fay.click('#remark');text(fay,'#marks h1','Change a mark','marks can be changed from the scores');shot(fay,'change-a-mark');fay.locator('#klist [data-mk="1"][aria-label*="what the cake was on"]').scroll_into_view_if_needed();still(fay,'#marks',lambda:fay.click('#klist [data-mk="1"][aria-label*="what the cake was on"]'),'nothing moves there either')
                text(tom,'#u-say','The quizmaster has given you “what the cake was on”: 2 points','Tom is told at once, and warmly');shot(tom,'given');fay.click('#k-back');ok(fay.evaluate(NOW)==was,'the quiz hasn’t moved');ok('What did Tom break' not in tom.evaluate("()=>document.querySelector('#root').innerText"),'nor has anybody’s screen')
                tom.wait_for_timeout(500);t=tom.evaluate("()=>document.querySelector('#root').innerText");ok(re.search(r'Toms Mob\s+3',t),'the leaderboard has it',t);tom.click('#mya');tom.wait_for_timeout(400);tom.evaluate("()=>document.querySelectorAll('#ms details').forEach(d=>d.open=true)");tom.wait_for_timeout(200);t=tom.inner_text('#ms');ok(re.search(r'what the cake was on\s*Right: 2 points',t) and re.search(r'\b4\s*Not this time',t),'and My answers agrees with it',t);shot(tom,'my-answers');tom.click('.bk-x')
        on()
    ks=[k for k,_ in seen];i=ks.index('Answers: The Marlows');ok(seen[i-1]==('2. The Marlows','3'),'no page of all the questions once everyone has answered',seen);print('steps',len(seen))
    shot(fay,'end');shot(tom,'end-tom')
    # ---- The results, sent in one press
    fay.click('#next');f=fay.frame_locator('#resbox iframe');f.locator('.e-won').wait_for();ok(f.locator('.me').count()==0,'inside the controls nobody is picked out');fay.click('#r-close');fay.wait_for_timeout(400);g=call('GET','/api/quiz?code='+code,None,key)[1]['page']
    for x in (tom,geo,ash,joan):
        if x.locator('.u-ask').count():x.click('[data-u=yes]')
    fay.wait_for_timeout(500)
    if fay.locator('[data-uk]').count():fay.locator('[data-uk]').first.scroll_into_view_if_needed();l=fay.locator('[data-uk]').evaluate_all('l=>l.map(e=>e.dataset.uk)');fay.locator('[data-uk]').first.click();fay.wait_for_timeout(500);ok(fay.locator('[data-uk]').evaluate_all('l=>l.map(e=>e.dataset.uk)')==l,'choosing what goes on the results page moves nothing');shot(fay,'picks')
    else:ok(False,'something to choose for the results page')
    winner=call('GET',f"/api/group?id={g['group']}&ev={g['id']}")[1]['evenings'][0]['rows'];print([(r['n'],r['s'],r['p']) for r in winner])
    # ---- The next morning. Every device's clock says nine o'clock tomorrow
    t=time.localtime(time.time()+864e2);nine=time.mktime((t.tm_year,t.tm_mon,t.tm_mday,9,0,0,0,0,-1))
    place={r['n']:r['p'] for r in winner};WORD={'1':'you won','2':'you came second','3':'you came third','4':'you came fourth','2=':'you came joint second','3=':'you came joint third','1=':'you shared first place'}
    for n,x in P.items():
        x.context.clock.set_fixed_time(nine);x.goto(B);x.wait_for_selector('#last :is(.l-card,.l-line)',timeout=15000);t=x.inner_text('#last');ok(WORD[place[n]] in t and 'The Marlow Quiz' in t and ('last night' in t or 'yesterday' in t),f'{n}’s home page remembers it',t);shot(x,'home-'+n.split()[-1])
        if n=='George':ok('George’s own quiz' in x.inner_text('#yours'),'above the quizzes of his own')
        x.click('#last :is(.go,.l-line a)');x.wait_for_selector('.e-hero');ok(x.locator('.e-rows .you').count()==1 and n in x.inner_text('.e-rows .you') and (place[n].startswith('1') or WORD[place[n]] in x.inner_text('.e-hero')),f'and the results page picks {n} out');shot(x,'results-'+n.split()[-1])
    # Fay's card, and the next one for the same people
    fay.context.clock.set_fixed_time(nine);fay.goto(B);myquiz(fay);fay.wait_for_selector('article.played .acts');fay.wait_for_timeout(600);a=[t.strip() for t in fay.locator('article.played .acts>*:visible').all_inner_texts()];ok(a[:4]==['Make the next one for the same people','See the results','Play it again','Send everyone the results'],'on Fay’s card the next quiz comes first',a);shot(fay,'home-fay')
    fay.context.grant_permissions(['clipboard-read','clipboard-write']);fay.click('[data-share]');fay.wait_for_timeout(400);ok(g['id'] in fay.evaluate('()=>navigator.clipboard.readText()'),'one press has the results ready to send')
    fay.click('[data-next]');fay.wait_for_selector('#making',state='visible');fay.wait_for_selector('#plans [data-plan]');fay.wait_for_timeout(700);fay.locator('#plans [data-plan]').first.click();ok(fay.input_value('#mt')=='The Marlow Quiz 2' and fay.locator('#mw').is_visible(),'it has a name already, and asks for a date',fay.input_value('#mt'));shot(fay,'next')
    fay.fill('#mw',time.strftime('%Y-%m-%dT20:00',time.localtime(nine+7*86400)));fay.click('#mf .solid');fay.wait_for_url('**/edit.html*');new=re.search(r'#([A-Z]{5})',fay.url).group(1)
    for n,x in list(P.items())[1:3]:
        x.goto(B);x.wait_for_selector('#last .l-next',timeout=15000);t=x.inner_text('#last .l-next');ok('Next: The Marlow Quiz 2' in t and '8pm' in t,f'{n}’s home page has the invitation',t);shot(x,'invited-'+n.split()[-1])
    ash.goto(B+f"evenings.html#{g['group']}/{g['id']}");ash.wait_for_selector('.l-next');shot(ash,'results-next');ok(new in ash.locator('.l-next a').get_attribute('href'),'so has the results page')
    ash.goto(B+'#'+code);ash.wait_for_selector('#ended .l-next');ok(True,'and the old link');shot(ash,'old-link');ash.click('#ended .l-next a');ash.wait_for_selector('#iname');ash.fill('#iname','Asha');ash.press('#iname','Enter');ash.wait_for_timeout(500);ash.goto(B);ash.wait_for_selector('#last .l-next');text(ash,'#last .l-next','You’ve said you’ll be there','she says yes, and her home page knows')
    # The second quiz is played, and the table of both is where people see it
    k2=fay.evaluate("c=>JSON.parse(localStorage.getItem('quiz-maker-mine')).find(q=>q.code===c).key",new);rows=[{'n':'Tom’s Mob','s':9,'p':'1'},{'n':'George','s':7,'p':'2'},{'n':'Asha','s':3,'p':'3'}];s,o=call('POST','/api/evening?code='+new,{'rows':rows,'rounds':[],'best':[]},k2);ok(s==200,'a second evening is kept')
    tom.goto(B);tom.wait_for_selector('#last .l-table',timeout=15000);t=tom.inner_text('#last .l-table');ok('2 quizzes' in t and re.search(r'Tom’?s Mob\s*You\s+2',t),'the table of all their quizzes is on Tom’s home page, with him in it',t);shot(tom,'table');tom.goto(B+f"evenings.html#{g['group']}/{g['id']}");tom.wait_for_selector('.l-table');ok(tom.evaluate("()=>document.querySelector('.l-table').getBoundingClientRect().top<document.querySelector('.e-awards,.e-race').getBoundingClientRect().top"),'and near the top of the results');shot(tom,'results-table')
    # A quiz that is deleted is forgotten
    call('DELETE','/api/quiz?code='+code,None,key);geo.goto(B);geo.wait_for_timeout(1800);ok(geo.locator('#last .l-card').count()==0,'once the quiz is deleted nothing is left on the home page')
    b.close()
print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
