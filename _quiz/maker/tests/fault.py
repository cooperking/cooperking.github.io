# When something in a page breaks it says so, and the owner's page shows it. And the other way round, which matters as much: an ordinary quiz from its first page to its last, a connection that goes, a camera that is refused and pages that are only opened say nothing. python3 maker/tests/fault.py [part of a name]
import os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
only=sys.argv[1] if len(sys.argv)>1 else '';SHOTS=os.environ.get('SHOTS');bad=[];OWN=json.load(open('/home/claude/maker-secrets.json'))['owner']
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def said():
    "What the service has counted: [(what, page, kind, place, how many)]"
    s,o=call('GET','/api/owner/broke',None,OWN);assert s==200,(s,o);return sorted((x['what'],x['page'],x.get('kind',''),x.get('at',''),x['n']) for x in o['list'])
def until(f,ms=9000):
    for _ in range(ms//200):
        if f():return True
        time.sleep(.2)
    return bool(f())
def new(b,w=390,h=844,cams=True,**k):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900,permissions=['camera','microphone'] if cams else [],**k);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.set_default_timeout(30000);return c
# Something is added to the end of a file of ours, as if it had been written there
def adds(c,file,more):c.route(re.compile(r'/'+re.escape(file)+r'\?'),lambda r:(lambda a:r.fulfill(response=a,body=a.text()+'\n'+more))(r.fetch()))
def quiet(b):
    "Pages that are only opened, for long enough to be looked at twice"
    was=said();code,key=newquiz(title='Quiet',cams=False);c=new(b,1280,800);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");l=[]
    for u in ('home.html','','join.html','solo.html','friends.html','guide.html','technical.html','privacy.html','television.html','check.html','any.html','evenings.html','quizmasters.html','quick-players.html','quick-quizmasters.html',f'edit.html#{code}-{key}',f'run.html#{code}-{key}',f'#{code}','#BABAB'):x=c.new_page();x.goto(B+u);l.append(x)
    for x in l:x.bring_to_front();x.wait_for_timeout(11500 if x is l[1] else 400)
    c.close();ok(said()==was,'every page there is, only opened, says nothing',said())
    # A small phone lying on its side, where hardly anything fits
    c=new(b,640,300);x=c.new_page();x.goto(B+'home.html');x.wait_for_timeout(11500);x.goto(B+f'#{code}');x.wait_for_timeout(11500);c.close();ok(said()==was,'nor do they on a small phone on its side',said())
def throws(b):
    "One mistake in a file of ours, and nothing of it but where it is reaches the owner"
    code,key=newquiz(title='Gran');c=new(b);adds(c,'play.js',"addEventListener('goes-wrong',()=>{const Gran=null;Gran.of('secret')})");x=c.new_page();sent=[];x.on('request',lambda r:'/api/broke' in r.url and sent.append(r.post_data or ''));x.goto(B+f'#{code}');join(x,'y-gran');x.wait_for_function("()=>document.querySelector('#root').innerText.includes('y-gran')||document.body.innerText.includes('y-gran')");x.evaluate("()=>{document.querySelector('#root').insertAdjacentText('afterbegin','y-gran ');dispatchEvent(new Event('goes-wrong'))}");ok(until(lambda:[y for y in said() if y[:3]==('crash','index','TypeError')]),'a page that breaks says so',said());y=[y for y in said() if y[:3]==('crash','index','TypeError')];x.wait_for_timeout(1200)
    ok(len(y)<=2 and all(re.fullmatch(r'play\.js:\d+:\d+',z[3]) for z in y),'and where, by our file and line',y);ok(not re.search(f'(?i)gran|secret|{code}|localhost',' '.join(sent)),'and nothing of the words of the error, of the address or of what the team is called',sent);c.close()
    c=new(b,1280,900);c.add_init_script("try{localStorage.setItem('quiz-owner',%s)}catch{}"%json.dumps(OWN));x=c.new_page();x.goto(B+'owner.html');x.wait_for_function("()=>/broken \\d+ times?|\\d+ times? in this version/.test(document.querySelector('#br').textContent)",timeout=20000);t=x.evaluate("()=>document.querySelector('#br').textContent.replace(/\\s+/g,' ')");ok('play.js' in t,'the owner’s page has it',t[:300])
    if SHOTS:x.locator('#br').evaluate('e=>{e.open=true}');x.locator('#br').screenshot(path=f'{SHOTS}/fault-owner.png')
    c.close()
def empty(b):
    "What is asked can't be seen, though the cameras and the buttons at the foot are there"
    was=said();code,key=newquiz(title='Empty',cams=False);c=new(b);x=c.new_page();x.goto(B+f'#{code}');join(x,'Ann');x.add_style_tag(content='#root,#sheet,#after,#line,#mya{visibility:hidden!important}#root *,#sheet *{visibility:hidden!important}#strip{display:flex!important;visibility:visible!important}');ok(until(lambda:any(y[:2]==('empty','index') for y in said()),16000),'an empty screen is said',said());ok(len(said())==len(was)+1,'once, and nothing else',said());c.close()
def lost(b):
    "What a connection, a camera or an extension does isn't ours"
    was=said();code,key=newquiz(title='Lost',cams=True);c=new(b,cams=False);x=c.new_page();x.goto(B+f'#{code}');join(x,'Ann');c.set_offline(True);x.wait_for_timeout(12000);c.set_offline(False);x.wait_for_timeout(3000);x.evaluate("()=>{navigator.mediaDevices.getUserMedia({video:true});document.createElement('video').play();fetch('http://localhost:9/x');Promise.reject(0)}");x.wait_for_timeout(1500);x.goto(B+'home.html');x.wait_for_timeout(500);x.goto(B+f'#{code}');x.wait_for_timeout(1500);c.close();ok(said()==was,'a connection that goes and comes back, a camera that is refused and pages that are left at once',said())
    c=new(b);c.route(re.compile(r'/types-think\.js\?'),lambda r:r.abort());x=c.new_page();x.goto(B+f'#{code}');x.wait_for_timeout(12000);c.close();ok(said()==was,'a file of ours that didn’t come, and all that follows from it',said())
def evening(b):
    "A quiz that runs itself, with whoever made it, a guest and a television, from the controls to the end"
    was=said();T=[('Capital of Italy?','Rome'),('Largest planet?','Jupiter',['Mars','Jupiter','Venus','Saturn'])]
    code,key=newquiz(title='Ordinary',me='Ivy',cams=True,sides='people',plays=True,wrote='count',how=False,intro={**SAMPLE['intro'],'on':True,'short':True},prank={'on':True,'name':'Ann'},win={'on':True},interval={'on':False},auto={'on':True,'read':1,'think':9,'tell':3},rounds=[R('rnd00001','One',1,T,show='each',bonus={'t':'Name the film','a':'Casablanca','n':'1942'}),R('rnd00002','Two',5,[('Longest river in Wales?','Towy')],show='each')])
    c=new(b);c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");x=c.new_page();x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);g=new(b).new_page();g.goto(B+f'#{code}');join(g,'Ann',True);tv=page(b,'#'+code,1280,720,tv=True,signed=False);tv.wait_for_timeout(800)
    # What a page says is shown with how it looked just then
    told=[]
    for n,y in (('Ivy',x),('Ann',g),('television',tv)):y.on('request',lambda r,n=n,y=y:'/api/broke' in r.url and told.append((n,y,r.post_data)))
    x.click('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Ivy');x.click('#in:visible');end=time.time()+300;done=False;BOX=':is(#sheet,#root) :is(input[data-r],.yin input):visible'
    while time.time()<end and not done:
        for y in (x,g):
            try:
                if y.locator(BOX).count() and not y.input_value(BOX+' >> nth=0',timeout=500):y.locator(BOX).first.fill('Rome',timeout=1500);y.keyboard.press('Enter')
            except Exception:pass
        while told:
            n,y,d=told.pop();print('    ',n,d,y.evaluate("()=>[document.body.className,document.querySelector('#root')?.innerHTML.slice(0,200),[...document.body.children].filter(e=>e.getClientRects().length).map(e=>e.tagName+'#'+e.id+'.'+e.className).join(' ')]"),flush=True)
            if SHOTS:y.screenshot(path=f'{SHOTS}/fault-{n}.png')
        done=(call('GET',f'/api/quiz?code={code}',None,key)[1].get('sync') or {}).get('pos')=='board';x.wait_for_timeout(1200)
    ok(done,'the quiz has come to its end',x.inner_text('body')[:300]);x.wait_for_timeout(12000);ok(said()==was,'and not one of its pages said that anything had broken',said())
    if SHOTS:x.screenshot(path=f'{SHOTS}/fault-end.png')
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n,f in (('evening',evening),('quiet',quiet),('lost',lost),('throws',throws),('empty',empty)):
            if only in n:
                print('--',n,flush=True)
                try:f(b)
                except Exception as e:ok(False,n+' stopped',str(e)[:500])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
