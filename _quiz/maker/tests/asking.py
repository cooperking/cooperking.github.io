# Asking for cameras and typed messages: what the editor shows somebody whose quizzes don't have them yet, the request, its answer, a quiz made without signing in, and what is said when there is no room for files. python3 maker/tests/asking.py [controls]
# And the quizmaster's controls: that they say what is so and what can be done, with a way to it, and speak of the video service only where there is none
# The quiz and its service are real. Whether its maker may, the answer to a request, and that there is no room are put in here
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine,io
from PIL import Image
from newcomer import sixes
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n,**k):
    if SHOTS:x.screenshot(path=f'{SHOTS}/asking-{n}.png',**k)
class Says:
    "What the service says beside what it really says: may and nobody with the quiz, and ask, its answer to a request, and theirs, whether the quiz was made by whoever asks. late: how many times the quiz still says what it said before a request. sent: the requests"
    def __init__(s,**k):s.may=None;s.nobody=False;s.ask={'may':'asked'};s.sent=[];s.keys=[];s.full='';s.theirs=True;s.late=0;s.__dict__.update(k)
    def quiz(s,r):
        if r.request.method!='GET':return r.continue_()
        may=s.may
        if s.sent and s.late>0:s.late-=1;may='no'
        try:a=r.fetch();o=a.json();o.update({'may':may} if may else {});o.update({'nobody':1} if s.nobody else {});r.fulfill(response=a,body=json.dumps(o))
        except Exception as e:
            # The page has been closed meanwhile
            if 'closed' not in str(e) and 'disposed' not in str(e):raise
    def asked(s,r):
        if r.request.method=='OPTIONS':return r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
        s.sent.append(r.request.post_data_json);s.keys.append(r.request.headers.get('authorization'))
        if s.ask is None:return r.abort()
        if s.theirs:s.may=s.ask.get('may',s.may)
        r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps(s.ask))
    def media(s,r):
        if not s.full or r.request.method!='POST':return r.continue_()
        r.fulfill(status=413,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps({'error':'full',**({'why':s.full} if s.full!='quiz' else {})}))
def editor(b,s,at='how',signed='made-up',**over):
    code,key=newquiz(title='Street quiz',cams=True,rounds=[R('rnd00001','One',1,[('Capital of Peru?','Lima')])],**over);c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);c.set_default_timeout(15000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route(re.compile(r'cooperking\.workers\.dev'),lambda r:r.abort());c.route('**/api/quiz?*',s.quiz);c.route('**/api/ask',s.asked);c.route('**/api/media?*',s.media)
    c.add_init_script("try{%slocalStorage.getItem('quiz-maker-mine')||localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:'%s',key:'%s',title:'Street quiz'}]))}catch{}"%(f"localStorage.getItem('quiz-who')||localStorage.setItem('quiz-who','{signed}');" if signed else '',code,key));x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]));x.goto(B+f'edit.html?at={at}#{code}-{key}');x.wait_for_selector('#main h1');x.wait_for_timeout(500);return x,code,key
def controls(b,s,allowed,calls=False,off=None,w=390,h=664,role='',**over):
    "The controls, whose link says this of the yes for cameras. say: sends them something more"
    code,key=newquiz(**{**dict(title='Street quiz',me='Gwen',cams=True,plays=False,rounds=[R('rnd00001','One',1,[('Capital of Peru?','Lima')])]),**over});says=[]
    if role:m=call('POST','/api/masters?code='+code,{'op':'add','n':role,'email':''},key)[1]['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00002','to':m['id'],'id':m['id']},key);key=m['key']
    def link(ws):
        t=ws.connect_to_server();ws.on_message(lambda m:t.send(m));says.append(lambda o:ws.send(json.dumps(o)))
        def down(m):
            try:
                o=json.loads(m)
                if o.get('host'):o={**{k:v for k,v in o.items() if k not in('allowed','off')},'call':calls,**({'allowed':allowed} if allowed else {}),**({'off':off} if off else {})};m=json.dumps(o)
            except Exception:pass
            ws.send(m)
        t.on_message(down)
    c=b.new_context(viewport={'width':w,'height':h},**({'is_mobile':True,'has_touch':True} if w<700 else {}));c.set_default_timeout(15000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.route('**/api/quiz?*',s.quiz);c.add_init_script("try{localStorage.setItem('quiz-who','made-up')}catch{}");c.route_web_socket(re.compile('/live/'),link)
    x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('#next',state='attached');x.wait_for_function("()=>document.getElementById('st').className==='on'");x.wait_for_timeout(700);return x,lambda o:(says[-1](o),x.wait_for_timeout(400))
OLD='video service'
# What the controls say of cameras: in the list before the start, in the bar at the top, and the button beside it
SAYS="""()=>{const li=[...document.querySelectorAll('#priv .ready li')].find(e=>/camera/i.test(e.innerText)),b=li?.querySelector('button'),t=document.getElementById('talk'),r=b?.getBoundingClientRect();return{list:li?li.querySelector('span').firstChild.textContent.trim():'',done:!!li?.classList.contains('ok'),press:b?b.innerText:'',large:!b||r.height>=43&&r.right<=innerWidth,bar:t.hidden?'':document.getElementById('tsay').textContent,all:document.body.innerText}}"""
def shut(x):x.context.unroute_all(behavior='ignoreErrors');x.context.close()
NOW="()=>document.dispatchEvent(new Event('visibilitychange'))"
def controls_(b):
    "What the controls say, for each of those who can open them"
    # The controls of whoever made the quiz
    for how,k,over,want,press,done in (('nobody has asked yet',dict(may='no'),{},'You can ask for cameras and messages under How it’s played','Ask',False),('asked',dict(may='asked'),{},'You’ve asked for cameras and messages. The answer comes under How it’s played','Look',True),
      ('a quiz for children',dict(may='no'),dict(young=True,chat=False),'You can ask for cameras under How it’s played','Ask',False),('made without signing in',dict(may='no',nobody=True),{},'This quiz has no cameras or messages, as it was made without signing in','Look',False)):
        s=Says(**k);x,say_=controls(b,s,k['may'],**over);v=x.evaluate(SAYS);x.locator('#priv .ready li button',has_text=press).scroll_into_view_if_needed();shot(x,'controls-'+how.split()[0]+'-'+how.split()[-1]);ok((v['list'],v['press'],v['done'])==(want,press,done) and v['large'] and not v['bar'] and OLD not in v['all'],f'the controls, {how}: it says so once, with a way to it',{**v,'all':''})
        x.locator('#priv .ready li button',has_text=re.compile(f'^{press}$')).tap();f=x.locator('#edbox iframe').element_handle().content_frame();f.wait_for_selector('#mayb');x.wait_for_timeout(700);r=f.evaluate("()=>{const r=document.getElementById('mayb').getBoundingClientRect();return[Math.round(r.top),Math.round(r.bottom),innerHeight,document.querySelector('#main h1').innerText]}");shot(x,'controls-there-'+how.split()[-1]);ok(r[3].startswith('How it’s played') and r[0]>=0 and r[0]<r[2]-120,'and the press leads to that place on the page',r)
        if how=='nobody has asked yet':
            x.tap('#e-done');x.wait_for_function("()=>document.getElementById('edbox').hidden");x.wait_for_timeout(500);say_({'allowed':'asked'});v=x.evaluate(SAYS);ok(v['list'].startswith('You’ve asked') and v['done'],'asked while the controls are open: they say it at once',v['list'])
            say_({'allowed':'yes'});say_({'off':{}});say_({'call':True});v=x.evaluate(SAYS);ok(v['list']=='Your camera isn’t on' and v['press']=='Turn it on' and not v['bar'],'and with the yes the camera can be turned on, without a reload',v['list'],v['press'],v['bar'])
            say_({'allowed':'no'});say_({'off':{'cams':1,'chat':1}});say_({'call':False});v=x.evaluate(SAYS);ok(v['list'].startswith('You can ask') and not v['bar'],'taken back: as before',v['list'],v['bar'])
            x.wait_for_timeout(500);x.tap('#next');x.wait_for_function("()=>!/Before you start/.test(document.getElementById('now').innerText)");x.wait_for_timeout(600);v=x.evaluate(SAYS);x.tap('#more summary');x.wait_for_timeout(300);t=x.inner_text('#more');shot(x,'controls-more');ok(not v['bar'] and OLD not in v['all'] and 'camera' not in t.lower() and 'eam talk' not in t,'once it has begun nothing more is said of it, and More has nothing for a call that there isn’t',v['bar'],t,x.inner_text('body')[:900])
        shut(x)
    # Somebody who only runs a round of it
    for a,nobody,want in (('no',False,'Whoever made this quiz can ask for cameras and messages.'),('asked',False,'Whoever made this quiz has asked for cameras and messages.'),('no',True,'This quiz has no cameras or messages.')):
        x,_=controls(b,Says(may=a,nobody=nobody),a,role='Holly',rounds=[R('rnd00001','One',1,[('Capital of Peru?','Lima')]),R('rnd00002','Two',2,[('Capital of Chile?','Santiago')])]);v=x.evaluate(SAYS);shot(x,'controls-other-'+a+('-nobody' if nobody else ''));ok(v['bar']==want and not v['press'] and OLD not in v['all'],f'another quizmaster, {a}{", made by nobody" if nobody else ""}: what is so, and nothing to press',v['bar'],v['press']);shut(x)
    # Where it isn't about a yes
    for how,a,off,want in (('there is no video service','yes',None,'Cameras and talking need the video service switching on first.'),('nothing is known of a yes, and there is no video service','',None,'Cameras and talking need the video service switching on first.'),('the owner has turned cameras off for everybody','yes',{'cams':1},'Cameras and talking are turned off for now.')):
        x,_=controls(b,Says(),a,off=off,w=1280,h=800);v=x.evaluate(SAYS);ok(v['bar']==want and 'ask' not in v['list'].lower(),how+': it says that',v['bar'],v['list']);shut(x)
    x,_=controls(b,Says(may='yes'),'yes',calls=True);v=x.evaluate(SAYS);ok(v['list']=='Your camera isn’t on' and v['press']=='Turn it on' and not v['bar'],'with the yes it is as it was',v['list'],v['press'],v['bar']);shut(x)
    x,_=controls(b,Says(may='no'),'no',cams=False);v=x.evaluate(SAYS);ok(not v['list'] and not v['bar'],'a quiz that wants no cameras says nothing of them',v['list'],v['bar']);shut(x)
ONLY=sys.argv[1] if len(sys.argv)>1 else ''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        if ONLY=='controls':controls_(b);b.close();print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
        # Nobody has to ask yet, or this person may
        for how,s in (('where nothing is asked for',Says()),('for somebody who may',Says(may='yes'))):
            x,_,_=editor(b,s);x.tap('#more summary');ok(x.locator('[data-f=cams]').count()==1 and x.locator('[data-f=chat]').count()==1 and x.locator('#mayb').count()==0,how+' the page is as it was');shut(x)
        # Somebody new
        s=Says(may='no');x,code,key=editor(b,s);x.locator('#mayb').scroll_into_view_if_needed();t=x.inner_text('#mayb');shot(x,'no');x.tap('#more summary');ok(x.locator('[data-f=cams],[data-f=chat],[data-f="talk.team"]').count()==0,'somebody new sees no switches for what their quizzes don’t have');ok(t.lower().startswith('cameras and typed messages') and 'The quiz works without them' in t and x.locator('#mayb button').all_inner_texts()==['Ask for cameras and typed messages'],'but that they can ask, and that the quiz works without them',t);r=x.locator('#mayask').bounding_box();ok(r['height']>=44 and x.evaluate('document.scrollingElement.scrollWidth<=innerWidth'),'with a button that can be pressed',r)
        s.ask=None;x.fill('#mayt','Our street');x.tap('#mayask');x.wait_for_function("()=>/didn’t get through/.test(document.getElementById('mays').textContent)");ok(x.input_value('#mayt')=='Our street' and x.locator('#mayask').is_enabled(),'a request that doesn’t get through is said, and what was written stays')
        s.ask={'error':'wait'};x.tap('#mayask');x.wait_for_function("()=>/in an hour/.test(document.getElementById('mays').textContent)");s.ask={'error':'in'};x.tap('#mayask');x.wait_for_function("()=>/Add your email address/.test(document.getElementById('mays').textContent)");ok(x.locator('#mays a').get_attribute('href')=='./','somebody who never gave an address is told where to add it')
        s.ask={'may':'asked'};x.tap('#mayask');x.wait_for_function("()=>/You’ve asked/.test(document.getElementById('mayb').textContent)");t=x.inner_text('#mayb');x.locator('#mayb').scroll_into_view_if_needed();shot(x,'asked');ok(s.sent[-1]=={'t':'Our street'} and s.keys[-1]=='Bearer made-up' and x.locator('#mayask').count()==0 and 'nobody sends an email' in t,'asked: it goes with their words and their sign-in, and the page says where the answer comes',s.sent[-1],s.keys[-1],t)
        x.evaluate(NOW);x.wait_for_timeout(600);ok('You’ve asked' in x.inner_text('#mayb'),'without an answer it stays so');s.may='yes';x.evaluate(NOW);x.wait_for_selector('[data-f=cams]');shot(x,'yes');ok(x.locator('[data-f=cams]').is_checked() and x.locator('#mayb').count()==0 and 'You can have cameras and typed messages now' in x.inner_text('#toast'),'the yes comes while the page is open: the switches are there, as the quiz had them',x.inner_text('#toast'));s.may=None;x.evaluate(NOW);x.wait_for_timeout(600);ok(x.locator('[data-f=cams]').count()==1,'and stay when the service doesn’t know for a moment');shut(x)
        s=Says(may='no',ask={'error':'in'});x,_,_=editor(b,s,signed='');x.tap('#mayask');x.wait_for_function("()=>/Sign in/.test(document.getElementById('mays').textContent)");ok(x.locator('#mays a').get_attribute('href')=='home.html#signin','somebody who isn’t signed in is led to where they can');shut(x)
        s=Says(may='no');x,_,_=editor(b,s,young=True,chat=False);t=x.inner_text('#mayb');ok(t.lower().startswith('cameras') and 'message' not in t.lower(),'in a quiz for children it is only about cameras',t);shut(x)
        # Their own quiz hears of the request a moment later
        for late in (1,3):
            s=Says(may='no',late=late);x,_,_=editor(b,s);x.evaluate("()=>{window.said=[];new MutationObserver(()=>window.said.push(document.getElementById('mays')?.textContent||'')).observe(document.getElementById('main'),{childList:true,subtree:true,characterData:true})}");x.tap('#mayask');x.wait_for_function("()=>/You’ve asked for them/.test(document.getElementById('mayb').textContent)",timeout=9000);ok(not any('somebody else' in t for t in x.evaluate('window.said')) and s.late==0,f'one’s own quiz that still says no {late} times after the request isn’t taken for somebody else’s',x.evaluate('window.said'));shut(x)
        # Asking in a quiz that somebody else made: what is said goes by the quiz
        for ans,want in (('yes','You have them already'),('asked','You’ve asked')):
            s=Says(may='no',theirs=False,ask={'may':ans});x,_,_=editor(b,s);x.tap('#mayask');x.wait_for_function("()=>/made by somebody else/.test(document.getElementById('mays')?.textContent)");t=x.inner_text('#mays');ok(want in t and x.locator('[data-f=cams]').count()==0 and 'You can have' not in x.inner_text('#toast'),f'somebody else’s quiz, and the answer to whoever asks is {ans}: the page says whose it is, and the switches don’t come',t);x.evaluate(NOW);x.wait_for_timeout(600);ok(x.locator('[data-f=cams]').count()==0 and x.locator('#mayb').count()==1,'and it stays so');shut(x)
        # A quiz that is nobody's: the copy, after signing in
        s=Says(may='no',nobody=True);x,_,_=editor(b,s);ok(x.locator('#mayb a').inner_text()=='Make a copy' and x.locator('#mayask').count()==0,'a quiz made without signing in can’t have them, and a copy is offered',x.inner_text('#mayb'));shut(x)
        x,code,key=editor(b,s,signed='');x.locator('#mayb').scroll_into_view_if_needed();shot(x,'nobody');ok(x.locator('#mayb a').inner_text()=='Sign in and make a copy','signed out, signing in comes first');x.tap('#mayb a');x.wait_for_selector('#em',state='visible');x.wait_for_timeout(700);ok(not x.locator('dialog[open]').count(),'no copy is begun before that');who=f'asking{time.time_ns()}@example.com';x.fill('#em',who);x.tap('#ef .solid');x.wait_for_selector('#kc',state='visible');x.fill('#kc',sixes(who));x.tap('#kf .solid');x.wait_for_selector('#cpn',state='visible');shot(x,'copy');ok('Street quiz' in x.input_value('#cpn'),'and then the copy is offered by itself',x.input_value('#cpn'));x.wait_for_function("()=>/players’ code/.test(document.getElementById('cpw').textContent)");x.tap('#cpf .solid');x.wait_for_url('**/edit.html*');ok(code not in x.url,'and made',x.url);shut(x)
        # No room
        f=io.BytesIO();Image.new('RGB',(40,40),'red').save(f,'PNG');pic={'name':'a.png','mimeType':'image/png','buffer':f.getvalue()}
        for why,want in (('yours','All your quizzes together have used their room'),('all','There’s no room for more pictures'),('quiz','This quiz is full')):
            s=Says(full=why);x,_,_=editor(b,s,at='rnd00001');x.locator('#manyf').set_input_files([pic]);x.wait_for_function("()=>/couldn’t be added/.test(document.getElementById('manym')?.textContent)");t=x.inner_text('#manym');ok(want in t,f'no room, {why}: it says whose',t)
            if why=='yours':x.locator('#manym').scroll_into_view_if_needed();shot(x,'full');ok('Take some out of this one, or delete a quiz' in t,'and what helps',t)
            shut(x)
        controls_(b)
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
