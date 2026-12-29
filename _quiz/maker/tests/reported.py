# What players have reported, on the controls of a phone: a number on More and a list, with what can be done beside each. Never who reported it, nothing on players' screens or a television, and a drawing only after a press
# python3 maker/tests/reported.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/reported-{n}.png')
import random
# An address of its own for every run, as the service takes twenty reports a day from one
HOME='.'.join(str(random.randint(1,250)) for _ in range(4))
class Team:
    "A team that joins, writes, answers and reports by ordinary requests"
    def __init__(o,code,n):o.code=code;o.first=o.post({'open':1});o.s=re.search(r'"s":"([^"]+)"',o.first)[1];o.n=1;o.send({'join':{'n':n}})
    def post(o,b):return U.urlopen(U.Request(API+'/link/'+o.code,data=json.dumps(b).encode(),method='POST',headers={'cf-connecting-ip':HOME}),timeout=60).read().decode()
    def send(o,*l):o.post({'s':o.s,'n':o.n,'m':[json.dumps(x) for x in l]});o.n+=len(l)
    def report(o,k,id,why='other',say=''):
        "Sends one, and gives what the service answers to it: {k, id, ok} or {k, id, no}"
        o.send({'report':{'k':k,'id':id,'why':why,'say':say}})
        for _ in range(40):
            t=o.post({'s':o.s,'got':0,'w':'poll'}).replace('\\"','"')
            for m in reversed(re.findall(r'"reported":(\{[^}]*\})',t)):
                m=json.loads(m)
                if m.get('id')==id:return m
            time.sleep(.2)
        return'no answer'
# All that can be pressed is large enough, and nothing runs off the side
FITS="()=>[...document.querySelectorAll('#reported button,#reported h2,#reported p,#reported blockquote,#warn>*')].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||e.tagName==='BUTTON'&&r.height<43||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'}).map(e=>e.innerText||e.id)"
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);calls=engine.has(b,'calls');DRAW='D1.'+'ab3kZ9_x'*3
        code,quizkey=newquiz(title='Reported',me='Alex',cams=True,sides='people',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','One',1,[],show='each',rules={'now':True}),'q':[{'t':'Draw a bicycle from memory','a':'','n':'','p':1,'y':'draw','x':{'by':'vote'}},{'t':'Show us a mug','a':'','n':'','p':1,'y':'show','x':{'by':'vote'}}]}])
        r=page(b,'guide.html',390,664);r.set_default_timeout(15000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);heard=[];broken=[]
        def link(w):
            "The controls' link: what comes is kept, and while something is in `broken` the service refuses to hide or mute anybody"
            s=w.connect_to_server();s.on_message(lambda m:(heard.append(str(m)),w.send(m)))
            w.on_message(lambda m:w.send(json.dumps({'rtc':{'re':json.loads(m)['rtc']['n'],'error':'gone'}})) if broken and '"op":"talk"' in str(m) else s.send(m))
        r.route_web_socket(re.compile('.*'),link);said_=lambda t:next((c['id'] for m in reversed(heard) if t in m for c in [json.loads(m).get('chat')] if isinstance(c,dict) and c.get('t')==t),'')
        r.goto(B+f'run.html#{code}-{quizkey}');r.wait_for_selector('#next')
        a=page(b,'#'+code,390,664);a.set_default_timeout(20000);join(a,'Ann',calls);tv=page(b,'about:blank',960,540,tv=True,signed=False);seen=[];tv.on('websocket',lambda w:w.on('framereceived',lambda d:seen.append(d if isinstance(d,str) else '')));tv.goto(B+'#'+code);tv.wait_for_selector('#tvway [data-w=phones]',state='visible');tv.click('#tvway [data-w=phones]')
        bob,cat,zed=Team(code,'Bob'),Team(code,'Cat'),Team(code,'Zed');r.wait_for_timeout(1500);num=lambda:r.inner_text('#rnew') if r.is_visible('#rnew') else '';items=lambda:[re.sub(r'\s+',' ',t) for t in r.locator('#rp-list li').all_inner_texts()];item=lambda t:r.locator('#rp-list li',has_text=t).first
        def until(f,ms=9000):
            for _ in range(ms//150):
                if f():return True
                r.wait_for_timeout(150)
            return False
        def press(sel='#next'):
            r.wait_for_timeout(480);r.click(sel);r.wait_for_timeout(300)
            if r.locator('#dlg[open]').count():r.click('#dlg #no');r.wait_for_timeout(250)
        def reports():
            "The way there: More, then the first of its list"
            r.click('#more summary');t=r.inner_text('#reps');r.click('#reps');r.wait_for_timeout(800);return t
        def clean(why):
            for n,x in (('a phone',a),('the television',tv)):t=x.inner_text('body');ok('eported' not in t and 'rude' not in t,f'{why}: nothing of it on {n}',t[:300])
        r.click('#more summary');ok(not r.is_visible('#reps') and not num(),'nothing reported: no number, and nothing about it under More');r.click('#more summary')
        # A question is up, and everybody has drawn
        for _ in range(4):
            if 'Draw a bicycle' in tv.inner_text('#root'):break
            press()
        a.wait_for_selector('.y-paper');q=a.locator('.y-paper').bounding_box()
        for l in ([(.2,.3),(.5,.7),(.8,.3)],[(.3,.8),(.7,.8)]):
            p=[(q['x']+u*q['width'],q['y']+v*q['height']) for u,v in l];a.mouse.move(*p[0]);a.mouse.down();[a.mouse.move(*z,steps=6) for z in p[1:]];a.mouse.up();a.wait_for_timeout(200)
        a.locator('#sheet button',has_text='Done').first.click() if a.locator('#sheet button',has_text='Done').count() else None
        for t in (bob,cat,zed):t.send({'ans':{'r':'rnd00001','q':0,'t':DRAW if t is bob else DRAW+'.zz99zz'+('a' if t is cat else 'b')*2}})
        # Where the words can be seen on Ann's page
        on_=lambda:a.evaluate("()=>[...document.querySelectorAll('body *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&/stupid/.test(n.data))&&e.getClientRects().length&&!e.closest('.sr')&&e.offsetWidth>2).map(e=>e.outerHTML.slice(0,120))")
        bob.send({'chat':{'t':'You are all so stupid it hurts','to':'all'}});ok(until(on_),'a message, on Ann’s page for all to see');r.wait_for_selector('#msgs [data-unsay]',state='attached');chat=r.locator('#msgs [data-unsay]').first.get_attribute('data-unsay');was=r.inner_text('#now')
        took=zed.report('chat',chat,'unkind','He does this every week');ok(until(lambda:num()=='1'),'a message is reported: More has a 1',num(),took);ok(r.inner_text('#now')==was and not r.is_visible('#reported') and not r.locator('#dlg[open]').count(),'and nothing comes up over the question');shot(r,'mark');bar=r.evaluate(FITS);ok(not bar,'the top line still fits',bar);clean('reported')
        t=reports();ok(t=='Reported: 1 new','it is first under More',t);t=items();shot(r,'list');ok(len(t)==1 and all(s in t[0] for s in ('Bob’s message','You are all so stupid it hurts','unkind','He does this every week')),'what it was, whose, and what was said about it',t);ok('Zed' not in r.inner_text('#reported'),'and not who reported it',r.inner_text('#reported'));ok(all(s in t[0] for s in ('Take down','Remove Bob','Done')),'with what can be done',t);ok(not num(),'looked at: the number goes',num())
        item('Bob').get_by_text('Take down',exact=True).click();ok(until(lambda:'Taken down' in ' '.join(items())),'taken down, and it says so',items());ok(until(lambda:not on_()),'and it has gone from the players’ pages',on_());a.evaluate("()=>document.querySelector('#say')?.click()");ok(not on_(),'nor among the messages');item('Bob').get_by_text('Done',exact=True).click();ok(until(lambda:not items()) and 'Nothing to look at' in r.inner_text('#rp-list'),'Done puts it away',items());r.click('#rp-back');r.click('#more summary');ok(not r.is_visible('#reps'),'and Reported has gone from More');r.click('#more summary')
        # A name, and a drawing that people are choosing from
        took=zed.report('name','Bob','rude');until(lambda:num()=='1')
        for _ in range(5):
            if 'Reveal' in r.inner_text('#next'):break
            press()
        # What there is to choose from, as the television has it now. Ann's drawing is the only one made with a finger
        def choose():
            for m in reversed(seen):
                if '"frame"' in m and '"v"' in m:
                    f=json.loads(m).get('frame') or {}
                    if f.get('k')=='q':return (f.get('v') or {}).get('l') or []
            return []
        until(lambda:len(choose())==4);shot(tv,'vote');mine=next((o for o in choose() if o.get('g') and not o['g'].startswith(DRAW)),{});ok(len(choose())==4 and bool(mine),'four drawings to choose from, Ann’s among them',choose());took=zed.report('pic','rnd00001/0/~'+str(mine.get('k')),'rude');ok(until(lambda:num()=='2'),'a name and a drawing: 2',num(),took);reports();t=items();ok('Remove Bob' in t[1] and 'whole team' not in t[1],'one person is one person, not a team',t[1]);ok(len(t)==2 and 'picture' in t[0].lower() and 'The name “Bob”' in t[1],'the newest first',t);ok('Ann' not in t[0],'while people choose, nobody is told whose drawing it is',t[0]);li=r.locator('#rp-list li').first
        art=lambda:r.locator('#rp-list .rp-pic').locator('svg,img,canvas').count();ok(art()==0 and 'Show the picture' in t[0],'it is covered',t[0]);li.get_by_text('Show the picture').click();r.wait_for_timeout(300);shot(r,'picture');ok(art()>0,'and shown after a press',r.inner_html('#rp-list')[:400]);li.get_by_text('Take off the screen').click();ok(until(lambda:'Off the screen' in items()[0]) and until(lambda:len(choose())==3 and all(o['k']!=mine.get('k') for o in choose())),'taken off: it has gone from the television, and the others stay',items(),[o.get('k') for o in choose()])
        r.click('#rp-back');reports();ok(art()==0,'opened again, the picture is covered again');ok(not num(),'and nothing is new')
        for w,h in ((390,664),(375,553),(360,640)):r.set_viewport_size({'width':w,'height':h});r.wait_for_timeout(300);l=r.evaluate(FITS);ok(not l,f'{w} by {h}: everything fits and can be pressed',l);shot(r,f'list-{w}')
        r.set_viewport_size({'width':390,'height':664});clean('with the list open')
        on=lambda:(r.inner_text('#next'),r.inner_text('#now'),tv.inner_text('#root'));was=on();r.evaluate("()=>document.activeElement.blur()")
        for k in ('Space','PageDown','ArrowRight','a','ArrowLeft'):r.keyboard.press(k);r.wait_for_timeout(500)
        ok(on()==was and r.is_visible('#reported') and not r.locator('#dlg[open]').count(),'with the list open no key runs the quiz behind it',was,on())
        r.set_viewport_size({'width':375,'height':553});r.wait_for_timeout(200);t=items();y=item('The name').bounding_box()['y'];cat.send({'chat':{'t':'Nobody likes your drawing','to':'all'}});until(lambda:said_('Nobody likes your drawing'));took=zed.report('chat',said_('Nobody likes your drawing'),'unkind');ok(until(lambda:len(items())==len(t)+1) and 'Nobody likes' in items()[-1] and item('The name').bounding_box()['y']==y,'what comes while the list is open goes last, and nothing moves',items(),took)
        ok(not r.evaluate("()=>document.querySelector('#rp-list li:last-child').getBoundingClientRect().top<innerHeight-140"),'(it stands below what can be seen)');r.click('#rp-back');ok(num()=='1','closed without having come to it, it is still new',num());reports();r.locator('#rp-list li').first.scroll_into_view_if_needed();ok('Nobody likes' in items()[0],'and first the next time',items());r.wait_for_timeout(200)
        li=r.locator('#rp-list li').first;li.get_by_text('Done',exact=True).click();r.wait_for_timeout(100);n=len(items());r.locator('#rp-list li').first.get_by_text('Done',exact=True).click();r.wait_for_timeout(400);ok(n==len(t) and len(items())==n,'a second press right after Done doesn’t put away the next one',items())
        item('The name').get_by_text('Remove Bob').focus();ok(r.evaluate("()=>document.activeElement.dataset.rp")=='out','(on Remove by the keys)');cat.send({'chat':{'t':'Nor your hat','to':'all'}});until(lambda:said_('Nor your hat'));took=zed.report('chat',said_('Nor your hat'),'other');until(lambda:'Nor your hat' in ' '.join(items()));r.wait_for_timeout(500);ok(r.evaluate("()=>document.activeElement.dataset.rp")=='out','whoever goes by keys stays where they were when something comes',r.evaluate("()=>document.activeElement.outerHTML.slice(0,120)"))
        item('The name').get_by_text('Change the name').click();r.wait_for_timeout(300);ok(r.is_visible('#names') and not r.is_visible('#reported') and r.evaluate("()=>document.activeElement.value")=='Bob','a name: straight to where it is changed',r.evaluate("()=>document.activeElement.outerHTML")[:200]);r.click('#n-back')
        # Somebody is taken out
        reports();item('The name').get_by_text('Remove Bob').click();r.wait_for_selector('#dlg[open]');ok('Remove Bob?' in r.inner_text('#dlg'),'Remove asks once',r.inner_text('#dlg'));r.click('#dlg #yes');ok(until(lambda:'Removed' in item('The name').inner_text()),'and then says so',items());r.wait_for_timeout(500);ok('Bob' not in ' '.join(a.locator('#herenow').all_inner_texts()),'and Bob is no longer here for the others',a.locator('#herenow').all_inner_texts());ok(r.locator('#oops button').is_visible(),'with a way back');r.click('#oops button');ok(until(lambda:'Remove Bob' in item('The name').inner_text()),'which the list goes by as well',items())
        # A camera
        if calls:
            ids=[p['id'] for m in heard if '"rtc"' in m for p in (json.loads(m).get('rtc') or {}).get('people') or [] if p.get('n')=='Ann'];ok(bool(ids),'Ann is on the call');r.wait_for_timeout(1200);ids=[p['id'] for m in heard if '"rtc"' in m for p in (json.loads(m).get('rtc') or {}).get('people') or [] if p.get('n')=='Ann'];took=zed.report('cam',ids[-1] if ids else '','private');ok(until(lambda:any('Ann’s camera' in t for t in items())),'a camera comes into the open list',items(),took);shot(r,'camera');broken.append(1);item('Ann’s camera').get_by_text('Hide and mute').click();ok(until(lambda:'didn’t get through' in item('Ann’s camera').inner_text() and 'Hide and mute' in item('Ann’s camera').inner_text()) and 'Hidden and muted' not in item('Ann’s camera').inner_text(),'when it doesn’t get through it says so, and not that the camera is off',items());broken.clear();item('Ann’s camera').get_by_text('Hide and mute').click();held=lambda:[(json.loads(m)['rtc'].get('talk') or {}) for m in heard if '"rtc"' in m and '"talk"' in m][-1:];ok(until(lambda:held() and ids[-1] in (held()[0].get('hidden') or []) and ids[-1] in (held()[0].get('held') or [])),'hidden and muted for everybody',held());ok(until(lambda:'Hidden and muted' in ' '.join(items())),'and it says so',items());r.wait_for_timeout(1800);ok('Hidden and muted' in ' '.join(items()),'and goes on saying so',items())
        # A photo that somebody took
        r.click('#rp-back')
        for _ in range(8):
            if 'Show us a mug' in tv.inner_text('#root'):break
            press();tv.wait_for_timeout(900)
        shop=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site');f=next(os.path.join(d,n) for d,_,l in os.walk(shop) for n in l if n.endswith('.webp'));ok(until(lambda:a.locator('.y-snap input[type=file]').count()>0),'the photo question is on Ann’s phone',tv.inner_text('#root')[:200],'|',r.inner_text('#next'),'|',a.inner_text('#sheet')[:300],a.locator('#sheet').inner_html()[:300]);a.locator('.y-snap input[type=file]').first.set_input_files(f);a.wait_for_function("()=>/Your photo is in/.test(document.getElementById('sheet').innerText)")
        cat.send({'ans':{'r':'rnd00001','q':1,'t':'It has no handle'}});r.wait_for_timeout(900)
        for _ in range(4):
            if 'Reveal' in r.inner_text('#next'):break
            press()
        ids=re.findall(r'p:[a-z0-9]{20}',' '.join(heard));took=zed.report('pic',ids[-1] if ids else '','rude');ok(until(lambda:num()=='1'),'a photo is reported',num(),took);reports();li=r.locator('#rp-list li').first;ok('picture' in li.inner_text() and not li.locator('.rp-pic').count(),'it is covered',li.inner_text());li.get_by_text('Show the picture').click();ok(until(lambda:li.locator('.rp-pic img').count()>0 and li.locator('.rp-pic img').first.evaluate("e=>e.naturalWidth")>0),'and shown after a press',li.inner_html()[:300]);shot(r,'photo');n=tv.locator('#root .y-photo').count();li.get_by_text('Take off the screen').click();ok(n>0 and until(lambda:tv.locator('#root .y-photo').count()<n) and 'Off the screen' in li.inner_text(),'taken off, it has gone from the television',n,li.inner_text());r.click('#rp-back');r.wait_for_timeout(300)
        # Opened on the same device later: what has been seen isn't new
        if r.is_visible('#reported'):r.click('#rp-back')
        r.reload();r.wait_for_selector('#next');r.wait_for_timeout(1500);ok(not num(),'after a reload what has been looked at isn’t new',num());t=reports();ok(t=='Reported' and len(items())>=2,'and the list is still there',t,items())
        while items():
            n=len(items());r.wait_for_timeout(750);r.locator('#rp-list li').first.get_by_text('Done',exact=True).click()
            if not until(lambda:len(items())<n):break
        r.click('#rp-back');ok(not items() and not r.is_visible('#reported'),'all of them done');clean('at the end');[c.close() for c in list(b.contexts)]
        # Two phones in one team: whoever is taken out by a team's drawing or name takes the other along, so the button says so, and it is asked once
        from mates import let_in
        code,quizkey=newquiz(title='Teams',me='Alex',cams=False,sides='teams',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','One',1,[],show='each',rules={'now':True}),'q':[{'t':'Draw a bicycle from memory','a':'','n':'','p':1,'y':'draw','x':{'by':'vote'}}]}])
        r=page(b,'guide.html',390,664);r.set_default_timeout(15000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{quizkey}');r.wait_for_selector('#next');G=[]
        for i in (0,1):
            x=page(b,'#'+code,390,664);x.set_default_timeout(20000);join(x,'The Blues')
            if i:
                l=x.get_by_text('Ask them',exact=True);l.click() if l.count() and l.first.is_visible() else None;let_in(x)
            G.append(x)
        reds,zed=Team(code,'The Reds'),Team(code,'Zed');r.wait_for_timeout(1200)
        for _ in range(4):
            if 'Draw a bicycle' in G[0].inner_text('#root'):break
            press()
        for n,t in enumerate((reds,zed)):t.send({'ans':{'r':'rnd00001','q':0,'t':DRAW+('.zz99zz' if n else '')}})
        q=G[0].locator('.y-paper').bounding_box();G[0].mouse.move(q['x']+40,q['y']+40);G[0].mouse.down();G[0].mouse.move(q['x']+150,q['y']+120,steps=8);G[0].mouse.up();G[0].wait_for_timeout(900)
        for _ in range(8):
            if 'Reveal' in r.inner_text('#next'):break
            press()
        press();r.wait_for_timeout(900);team=r.evaluate("n=>[...document.querySelectorAll('[data-off]')].find(e=>e.getAttribute('aria-label').includes(n))?.dataset.off||''",'The Blues');took=zed.report('pic',f'rnd00001/0/{team}','rude');ok(until(lambda:num()=='1'),'a team’s drawing, once it is known whose it is',took,team);reports();t=items();shot(r,'team');ok('The Blues’ picture' in t[0] and 'Remove the whole team The Blues' in t[0],'the button says that the whole team goes',t);item('The Blues').get_by_text('Remove the whole team').click();r.wait_for_selector('#dlg[open]');shot(r,'team-ask');ok('Remove The Blues?' in r.inner_text('#dlg') and 'Their screens say' in r.inner_text('#dlg'),'and it is asked once, with the team’s name',r.inner_text('#dlg'));r.click('#dlg #yes');ok(until(lambda:'Removed' in item('The Blues').inner_text()),'then it says so',items());ok(until(lambda:all('visit' in x.inner_text('body') for x in G)),'and both phones say that their visit has ended',[x.inner_text('body')[:150] for x in G]);b.close()
    print('all fine' if not bad else f'FAILED {len(bad)}',bad);sys.exit(bool(bad))
