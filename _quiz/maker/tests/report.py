# Report, on the players' page: a message, a camera, a drawing and a name that somebody else made. One press sends it, it is gone from that page at once and after a reload, the page says that it was sent, and nobody else's page changes. What is sent says which it is, and never what it says. It can be shown again. A camera is in the list for as long as somebody may want to report it: also when it has just gone off, when the pictures are put away and after leaving the call. The service answers, but where the test is of what a page does without an answer, or with a no
# python3 maker/tests/report.py [width height]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/report-{n}-{W}.png')
# What is in sight. faces: each with what its button is called, as a small face shows only a letter unless somebody speaks. small: buttons under 44 high or over the edge. send: whether the button that sends can be pressed without scrolling
SEE="""()=>{const v=e=>!!e&&!!e.offsetWidth&&getComputedStyle(e).visibility!=='hidden',d=document.querySelector('#report'),t=e=>e?e.innerText.replace(/\\s+/g,' ').trim():'',s=d?.querySelector('.solid'),r=s?.getBoundingClientRect(),m=r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
return{sheet:t(d),head:t(d?.querySelector('h2')),list:[...d?.querySelectorAll('[data-n]')||[]].map(t),thumbs:d?.querySelectorAll('.rep-l :is(svg,img),.rep-t :is(svg,img)').length||0,small:d?[...d.querySelectorAll('button')].filter(b=>v(b)&&(b.offsetHeight<44||b.getBoundingClientRect().right>innerWidth)).length:0,wide:d?d.scrollWidth>d.clientWidth+1:false,send:!!m&&s.contains(m),who:(e=>{if(!e||!/Nobody is told that it came from you/.test(e.innerText))return false;const r=e.getBoundingClientRect(),m=document.elementFromPoint(r.left+20,r.bottom-4);return m===e})(d?.querySelector('.rep-s')),
chat:[...document.querySelectorAll('#chat li')].map(t),faces:[...document.querySelectorAll('#faces .face')].filter(v).map(e=>[t(e),e.querySelector('.big')?.getAttribute('aria-label')||''].join(' ')),here:t(document.querySelector('#herenow')),body:t(document.body),q:t(document.querySelector('#root h2')),picks:[...document.querySelectorAll('.y-pick button')].filter(v).map(b=>({t:t(b),art:!!b.querySelector('svg,img')}))}}"""
def until(x,f,t,ms=30000):
    try:x.wait_for_function(f"()=>{{const s=({SEE})();return {f}}}",timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');s=x.evaluate(SEE);s['body']=s['body'][:300];return ok(False,t,s)
sent=[];heard=[];answer={'as':'service'};pages=[]
# Notes what is reported and answered, and answers in place of the service when it is told to
def link(w):
    s=w.connect_to_server();pages.append(w)
    def up(m):
        try:d=json.loads(m)
        except Exception:d={}
        if isinstance(d,dict) and 'report' in d:
            sent.append(d)
            if answer['as']=='service':s.send(m);return
            if answer['as'] is not None:w.send(json.dumps({'reported':{'k':d['report'].get('k'),'id':d['report'].get('id'),**answer['as']}}))
            return
        s.send(m)
    w.on_message(up);s.on_message(lambda m:(heard.append(json.loads(m)['reported']) if m.startswith('{"reported"') else None,w.send(m)))
def phone(b,mine=None,stands=False):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if mine:c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}")
    x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'))
    if stands:x.route_web_socket(re.compile('.*'),link)
    return x
def comes(x,code,n):x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(500);x.fill('#tname',n);x.wait_for_timeout(200);x.tap('#in:visible');x.wait_for_timeout(900);return x
def more(x):
    x.wait_for_timeout(400);x.tap('#tools');x.wait_for_timeout(200);x.tap('#mrep');x.wait_for_timeout(300)
def reports(x,label,words=''):
    "Chooses it from the list and sends it with one press more"
    x.locator('#report [data-n]').filter(has_text=label).first.tap();x.wait_for_timeout(250)
    if words:x.fill('#report [name=say]',words)
    x.locator('#report .solid').tap()
def camera(x,label,t):
    "Opens the list, and wants this camera in it. If it isn't, what the page has of the call"
    more(x);s=x.evaluate(SEE);return ok(label in s['list'],t,s['list'],x.evaluate("()=>({pictures:document.body.classList.contains('cams'),says:document.querySelector('#slow')?.hidden===false?document.querySelector('#slow').innerText:'',faces:[...document.querySelectorAll('#faces .face')].map(f=>[f.querySelector('.big')?.getAttribute('aria-label')||f.innerText,f.querySelector('video')?.hidden===false])})"))
LIT="n=>[...document.querySelectorAll('#faces .face')].some(f=>(f.innerText+(f.querySelector('.big')?.getAttribute('aria-label')||'')).includes(n)&&f.querySelector('video')?.hidden===false)"
def lit(x,n,on,t):
    try:x.wait_for_function(f"([n,on])=>({LIT})(n)===on",arg=[n,on],timeout=20000);return ok(True,t)
    except Exception:return ok(False,t,x.evaluate(SEE)['faces'])
def presses(x,i):x.evaluate("i=>document.getElementById(i).click()",i)
DRAW={'t':'Draw a penguin','a':'','n':'','p':1,'y':'draw','x':{'by':'vote'}}
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);engine.needs(b,'calls')
    try:
        code,key=newquiz(title='Report',me='Alex',plays=True,wrote='count',cams=True,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':600},rounds=[{**R('rnd00001','Rivers',1,[],show='each'),'q':[{'t':'What is the longest river in Wales?','a':'Towy','n':'','p':1},DRAW]}])
        a=phone(b,1);a.goto(B+f'run.html#{code}-{key}');engine.i_play(a);a.wait_for_timeout(500);m=comes(phone(b,stands=True),code,'Mia');z=comes(phone(b),code,'Zed');a.tap('#next');a.wait_for_selector('#tname',state='visible');a.fill('#tname','Alex');a.wait_for_timeout(200);a.tap('#in:visible')
        for x in(a,m,z):x.wait_for_function("/longest river/.test(document.querySelector('#root').innerText)")
        until(m,"s.faces.length===3",'three people see one another')
        z.evaluate("()=>document.querySelector('#say').onclick()");z.fill('#ct','You are a banana, Mia');z.keyboard.press('Enter');z.wait_for_timeout(700);z.locator('#chat header button').tap()
        # A message, from where it stands
        m.evaluate("()=>document.querySelector('#say').onclick()");until(m,"s.chat.some(t=>/banana/.test(t))",'the message has come');shot(m,'chat');m.locator('#chat [data-rep]').tap();m.wait_for_timeout(300);s=m.evaluate(SEE);shot(m,'message')
        ok(s['head']=='Report this message' and 'You are a banana, Mia' in s['sheet'],'Report beside it opens a sheet about that message',s['sheet']);ok(s['send'] and not s['small'] and not s['wide'],'the button that sends is in sight, and nothing is small or over the edge',s['send'],s['small'],s['wide']);ok(s['who'],'it says who hears of it, in sight',s['sheet'])
        m.fill('#report [name=say]','He keeps on');m.locator('#report .solid').tap();until(m,"s.head==='Sent. Thank you'&&!s.chat.some(t=>/banana/.test(t))",'one press, and it says that it was sent, and the message is gone');shot(m,'sent')
        r=sent[-1]['report'];ok(set(r)=={'k','id','why','say'} and r['k']=='chat' and r['why']=='other' and r['say']=='He keeps on' and r['id'] and 'banana' not in json.dumps(sent),'what is sent says which message, and not its words',sent[-1]);ok(any('banana' in t for t in z.evaluate("()=>{document.querySelector('#say').onclick();return[...document.querySelectorAll('#chat li')].map(e=>e.innerText)}")),'whoever wrote it still sees it');z.locator('#chat header button').tap()
        m.locator('#report [data-close]').tap();m.locator('#chat header button').tap()
        m.reload();m.wait_for_timeout(1500);m.locator('#in:visible').tap(force=True);m.wait_for_function("/longest river/.test(document.querySelector('#root').innerText)");m.wait_for_timeout(2500);s=m.evaluate(SEE);ok('banana' not in s['body'] and not any('banana' in t for t in s['chat']),'after a reload it is still gone',s['chat'])
        # A message for her team alone never goes to whoever runs the quiz, and the sheet says so
        pages[-1].send(json.dumps({'chat':{'id':'teamonly','n':'Zed','t':'Only for us','to':'team'}}));m.wait_for_timeout(400);m.evaluate("()=>document.querySelector('#say').onclick()");m.wait_for_timeout(500);m.locator('#chat [data-rep=teamonly]').tap();m.wait_for_timeout(300);s=m.evaluate(SEE);ok('Griffquiz alone' in s['sheet'] and 'runs the quiz' not in s['sheet'],'a message for her team alone: only Griffquiz hears of it',s['sheet']);m.locator('#report [data-close]').tap();m.locator('#chat header button').tap()
        # A camera
        until(m,"s.faces.some(t=>/Zed/.test(t))",'Zed can be seen');more(m);s=m.evaluate(SEE);shot(m,'list');ok('Zed’s camera' in s['list'] and 'Alex’s camera' in s['list'] and not any('Mia' in t for t in s['list']),'under More: everybody’s but her own',s['list']);ok('A message from Zed Show again' in s['sheet'],'and what is hidden here',s['sheet']);ok(not s['small'] and not s['wide'],'nothing is small or over the edge')
        m.locator('#report [data-close]').tap();lit(m,'Zed',True,'Zed’s picture is there');presses(z,'cam');lit(m,'Zed',False,'Zed turns the camera off');camera(m,'Zed’s camera','and it can still be reported')
        reports(m,'Zed’s camera');until(m,"s.head==='Sent. Thank you'&&/see or hear them/.test(s.sheet)&&!s.faces.some(t=>/Zed/.test(t))&&s.faces.some(t=>/Alex/.test(t))&&/Zed/.test(s.here)",'Zed’s picture is gone from her page, and Zed is still named there');shot(m,'camera');m.wait_for_timeout(1500)
        ok(sent[-1]['report']['k']=='cam' and sent[-1]['report']['id'] and m.evaluate("()=>document.querySelectorAll('#faces .face').length")==2,'which camera is sent',sent[-1]);m.locator('#report [data-close]').tap()
        presses(z,'cam');lit(a,'Zed',True,'Zed turns it on again, and the others see Zed');m.wait_for_timeout(1500);ok(not m.evaluate(LIT,'Zed') and not any('Zed' in t for t in m.evaluate(SEE)['faces']),'and it stays hidden for whoever reported it',m.evaluate(SEE)['faces'])
        # A drawing, while people vote
        a.wait_for_timeout(400);a.tap('#auto [data-do=skip]');a.wait_for_timeout(1500);a.tap('#auto [data-do=skip]') if 'penguin' not in a.evaluate(SEE)['q'] else None
        until(m,"/penguin/.test(s.q)",'the drawing question')
        draw=lambda x:(x.locator('.y-paper canvas:visible').first.scroll_into_view_if_needed(),x.wait_for_timeout(300),(lambda r:(x.mouse.move(r['x']+40,r['y']+40),x.mouse.down(),x.mouse.move(r['x']+r['width']/2+{a:0,z:40,m:-50}[x],r['y']+90,steps=6),x.mouse.move(r['x']+90,r['y']+110,steps=5),x.mouse.up()))(x.locator('.y-paper canvas:visible').first.bounding_box()))
        for x in(a,z,m):x.bring_to_front();draw(x);x.wait_for_timeout(1500)
        for x in(a,z,m):
            if x.locator('[data-finish]:visible, .y-done:visible').count():x.locator('[data-finish]:visible, .y-done:visible').first.tap()
        a.wait_for_timeout(2500);a.tap('#auto [data-do=skip]')
        until(m,"s.picks.filter(p=>p.art).length>=2",'the others’ drawings are there to vote for',40000);shot(m,'vote');more(m);s=m.evaluate(SEE);shot(m,'list-vote');d=[t for t in s['list'] if t.startswith('Drawing number')];ok(len(d)==2 and s['thumbs']==2 and not any('Zed’s drawing' in t for t in s['list']),'they are in the list by number, with a small picture, and nobody is told whose they are',s['list'],s['thumbs'])
        reports(m,d[0]);until(m,"s.head==='Sent. Thank you'&&s.picks.filter(p=>p.art).length===1&&s.picks.some(p=>/Hidden here/.test(p.t))",'that one is hidden, and the other isn’t');shot(m,'drawing');ok(re.fullmatch(r'rnd00001/1/~\w+',sent[-1]['report']['id']) and len(json.dumps(sent[-1]))<200,'which drawing is sent, and not the drawing',sent[-1]);m.locator('#report [data-close]').tap()
        # A name
        more(m);reports(m,'The name “Zed”','');until(m,"s.head==='Sent. Thank you'&&!/Zed/.test(s.body)&&/A player/.test(s.here)",'the name is gone everywhere on her page');shot(m,'name');ok({**sent[-1]['report'],'why':''}=={'k':'name','id':'Zed','why':'','say':''},'which name is sent',sent[-1]);m.locator('#report [data-close]').tap();more(m);s=m.evaluate(SEE);ok('A player: “Only for us”' in s['list'] and not any('Zed' in t for t in s['list']),'nor is it given back in the list, beside a message',s['list']);m.locator('#report [data-close]').tap();s=a.evaluate(SEE);ok('Zed' in s['body'] or any('Zed' in t for t in s['faces']),'the others still see it',s['faces'],s['body'][:300]);m.wait_for_timeout(1500);ok('has joined' not in m.evaluate(SEE)['body'],'and nobody is said to have come in',m.evaluate(SEE)['body'][:300])
        # Nothing comes back from the service
        presses(m,'pics');m.wait_for_function("()=>!document.body.classList.contains('cams')");camera(m,'Alex’s camera','with the pictures put away a camera can be reported');m.locator('#report [data-close]').tap();presses(m,'pics');until(m,"s.faces.some(t=>/Alex/.test(t))",'the pictures are back')
        answer['as']=None;camera(m,'Alex’s camera','Alex’s camera is in the list');n=len(sent);reports(m,'Alex’s camera');until(m,"/Sending/.test(s.head)&&!s.faces.some(t=>/Alex/.test(t))",'before there is an answer it is hidden already');until(m,"s.head==='It didn’t get through'",'with no answer it says that it didn’t get through',12000);shot(m,'not');answer['as']='service';m.locator('#report [data-again]').tap();until(m,"s.head==='Sent. Thank you'",'and it can be sent again');ok(len(sent)==n+2,'twice in all',len(sent)-n)
        m.locator('#report [data-undo]').tap();until(m,"s.faces.some(t=>/Alex/.test(t))&&!s.sheet",'Show it again brings the camera back')
        more(m);m.locator('#report .rep-h li').filter(has_text='A name').locator('button').tap();until(m,"/Zed/.test(s.here)",'and from the list, a name');k=m.locator('#report .rep-h li').count();ok(k==3,'the rest stays hidden',k)
        for q,w in(({'no':'gone'},'It has gone already'),({'no':'fast'},'That’s as many as it takes')):
            answer['as']=q;m.locator('#report [data-n]').filter(has_text='The name “Alex”').tap();m.wait_for_timeout(200);m.locator('#report .solid').tap();until(m,f"s.head==={w!r}",w);m.locator('#report [data-undo]').tap();m.wait_for_timeout(300);more(m)
        # Whose name is hidden is a player beside a camera too
        answer['as']={'ok':1};reports(m,'The name “Alex”');until(m,"s.head==='Sent. Thank you'",'a name whose camera is on');m.locator('#report [data-close]').tap();camera(m,'A player’s camera','a hidden name isn’t given back beside the camera');s=m.evaluate(SEE);ok(not any('Alex' in t for t in s['list']),'nor anywhere in the list',s['list'])
        m.locator('#report .rep-h li').filter(has_text='A name').locator('button').tap();until(m,"s.list.includes('Alex’s camera')",'shown again, it is there with its name')
        m.locator('#report [data-close]').tap();presses(m,'talk');m.wait_for_function("()=>/Join the call/.test(document.getElementById('talk').textContent)");camera(m,'Alex’s camera','after leaving the call too')
        m.keyboard.press('Escape');until(m,"!s.sheet&&!/Press Back again/.test(s.body)",'Escape closes it')
        ok(m.evaluate("()=>{document.querySelector('#hb')?.click();const t=document.querySelector('#howdo').innerText;document.querySelector('#hb')?.click();return/report something/.test(t)}"),'How do I…? knows of it')
        ok(len(heard)>=5 and all(h.get('ok')==1 for h in heard),'the service has taken each of them',heard)
        ok('Report' not in ' '.join(z.evaluate("()=>[...document.querySelectorAll('#root,#strip,#sheet')].map(e=>e.innerText)")),'nobody whose things were reported is told')
    except Exception as e:ok(False,'stopped',str(e)[:700])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
