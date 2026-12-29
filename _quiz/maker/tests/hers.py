# The maker plays: her own questions aren't waited for and aren't a loss, the table is fair, messages with an answer in them wait, and somebody in another team knows a phone that comes back alone
# python3 maker/tests/hers.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os,subprocess;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from mates import join
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/hers-{n}.png')
def until(x,f,t,s=25,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=s*1000);ok(True,t);return True
    except Exception:ok(False,t,x.evaluate("()=>document.body.innerText.slice(0,400)"));shot(x,'failed');return False
# A phone in another home that types a name that somebody has, and says when it is in
PHONE="const w=new WebSocket(process.argv[1],{headers:{'cf-connecting-ip':'10.0.0.9'}});w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.place&&!w.p){w.p=m.place;w.send(JSON.stringify({in:{place:m.place,on:1}}));w.send(JSON.stringify({name:process.argv[2]}));w.send(JSON.stringify({join:{n:process.argv[2],me:process.argv[2]}}))}if(m.team){console.log('in '+m.team.n);setTimeout(()=>process.exit(),4000)}};setTimeout(()=>process.exit(),90000)"
BOX=':is(#root,#sheet) input[data-r]:visible';ON="t=>document.querySelector('#root').innerText.includes(t)"
def evening(b,wrote):
    q=[{'t':'What was Yusuf’s first car?','a':'Hillman Imp','n':'','p':1},{'t':'Capital of Peru?','a':'Lima','n':'','p':1,'shut':1,'pack':'places'}]
    code,key=newquiz(title='New Year’s Eve',me='Noor',cams=False,sides='people',after=1,how=False,plays=True,wrote=wrote,auto={'on':True,'read':2,'think':40,'tell':4},intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','Us',1,[],show='each',rules={'now':True}),'q':q}])
    a=b.new_context(viewport={'width':390,'height':844},has_touch=True);a.add_init_script("try{if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}}catch{}"%(code,key));a.route(re.compile('fonts.g(oogleapis|static)'),font);noor=a.new_page();noor.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    noor.goto(B+f'run.html#{code}-{key}');noor.wait_for_selector('.way');ok(noor.inner_text('.way b')=='It runs itself and I play','that she plays too is chosen already',noor.inner_text('.way'));P={'Noor':noor}
    for n,w,h,tv in (('Sam',360,640,False),('Yusuf',1280,720,True)):P[n]=page(b,'#'+code,w,h,tv=tv,signed=False);join(P[n],n)
    noor.click('#next');noor.wait_for_url('**/quizzes/#'+code);noor.wait_for_selector('#tname',state='visible');noor.fill('#tname','Noor');noor.click('#in',force=True);return code,key,P
def say(x,t):
    x.evaluate("()=>document.querySelector('#say').click()");x.wait_for_selector('#ct',state='visible')
    if x.locator('#cto [data-to=all]').is_visible():x.click('#cto [data-to=all]')
    x.fill('#ct',t);x.press('#ct','Enter');x.wait_for_timeout(500);n=x.inner_text('#cn');x.evaluate("()=>document.querySelector('#chat header button').click()");return n
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);code,key,P=evening(b,'skip');noor,sam,yus=P['Noor'],P['Sam'],P['Yusuf']
    until(sam,ON,'the first question comes',arg='first car');noor.wait_for_timeout(900);t=noor.inner_text('body');ok('You wrote this one' in t,'her page says that she wrote it',t[:300]);shot(noor,'wrote');ok('to finish' not in noor.evaluate("()=>document.querySelector('#mya').textContent"),'and has nothing for her to finish')
    n=say(sam,'its the hillman imp everyone');ok('when the question has closed' in n,'Sam is told what happens to a message with an answer in it',n);yus.wait_for_timeout(700);ok('hillman' not in yus.inner_text('body').lower() and 'hillman' not in noor.evaluate("()=>document.querySelector('#chat ol').innerText").lower(),'and nobody else has it yet')
    sam.locator(BOX).first.fill('Hillman Imp');sam.locator(BOX).first.press('Enter')
    if yus.locator('#pad').count():yus.keyboard.press('Escape');yus.wait_for_timeout(300)
    yus.evaluate("()=>{const i=document.querySelector('#sheet input[data-r]');i.value='A Mini';i.dispatchEvent(new Event('input',{bubbles:true}))}");yus.wait_for_timeout(300)
    f=yus.locator('#fin');f.click() if f.is_visible() else None
    until(sam,ON,'nobody waits for Noor: the answer comes well before the time is up',18,'Hillman Imp');noor.wait_for_timeout(1500);t=noor.inner_text('#root');ok('You wrote this one' in t and 'blank' not in t,'it isn’t a loss on her page',t[:300]);shot(noor,'answer');ok('hillman' in noor.evaluate("()=>document.querySelector('#chat ol').innerText").lower(),'and Sam’s message has come')
    until(noor,ON,'the ready-made question is hers to answer',arg='Peru');noor.wait_for_timeout(500);ok(noor.locator(BOX).count()==1 and 'You wrote' not in noor.inner_text('body'),'like everybody else');noor.locator(BOX).first.fill('Lima');noor.locator(BOX).first.press('Enter');sam.locator(BOX).first.fill('Quito');sam.locator(BOX).first.press('Enter')
    until(sam,"()=>!!document.querySelector('#scores')",'the leaderboard comes',90);sam.wait_for_timeout(1800);t=re.sub(r'\s+',' ',sam.inner_text('#root'));shot(sam,'table');shot(yus,'table-tv');s=call('GET','/api/quiz?code='+code,None,key)[1]['sync'];p={s['tn'][k]:v for k,v in s['pts']['rnd00001'].items()};ok(p=={'Noor':1.5,'Sam':1,'Yusuf':0},'she has a point for Lima, and half for what the others got on her own',p);ok('Average for the one they wrote' in t,'and the table says how',t)
    for x in P.values():x.context.close()
    # ---- For fun, outside the table; and a phone that comes back alone
    code,key,P=evening(b,'fun');noor,sam,yus=P['Noor'],P['Sam'],P['Yusuf'];until(sam,ON,'the second quiz begins',arg='first car');noor.locator(BOX).first.fill('Hillman Imp');noor.locator(BOX).first.press('Enter');sam.locator(BOX).first.fill('Mini');sam.locator(BOX).first.press('Enter');sam.wait_for_timeout(600);sam.context.close();new=subprocess.Popen(['node','-e',PHONE,API.replace('http','ws')+'/live/'+code+'?v=1','Sam'],stdout=subprocess.PIPE,text=True)
    until(noor,"()=>/coming back on another phone/.test(document.querySelector('#wants')?.innerText||'')",'when Sam comes back on another phone, somebody else is asked whether it’s them',45);shot(noor,'known');noor.wait_for_timeout(1000);noor.click('#wants .yes');ok(new.communicate(timeout=20)[0].strip()=='in Sam','one yes, and Sam is in');until(yus,"()=>/said that it’s them/.test(document.body.innerText)",'everybody is told who said so');shot(yus,'said-tv')
    until(noor,"()=>!!document.querySelector('#scores')",'the leaderboard comes',150);noor.wait_for_timeout(1800);t=re.sub(r'\s+',' ',noor.inner_text('#root'));shot(noor,'fun');ok('Playing for fun' in t,'and Noor is under the table',t);b.close()
print('FAILED '+str(len(bad)) if bad else 'All passed');sys.exit(bool(bad))
