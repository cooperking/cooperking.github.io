# The privacy page, and the link to it at the foot of every page that people land on: at 390x664 and 375x553, with a keyboard, and to a screen reader. None in the middle of a quiz, over the controls or on a television. python3 maker/tests/privacy.py [parts of pages' names, with commas]
# SHOTS is a folder for pictures of the screens. What the page says is looked at by docs.mjs
import json,os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *;from room import signin
import engine
bad=[];only=sys.argv[1].split(',') if len(sys.argv)>1 else [];SHOTS=os.environ.get('SHOTS');SIZES=[(390,664),(375,553)]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
call('POST','/api/owner/friends',{'on':True},json.load(open(os.environ.get('SECRETS','/home/claude/maker-secrets.json')))['owner'])
Q=dict(title='The Lighthouse Quiz',me='Robin',cams=False,intro={'on':False},interval={'on':False})
code,key=newquiz(**Q);any_,k2=newquiz(**{**Q,'title':'Whenever you like','any':{'on':True,'show':'each'}});call('POST','/api/any?code='+any_,{'op':'open'},k2)
_,e=call('POST','/api/evening?code='+code,{'rows':[{'n':'Reds','s':4,'p':'1'},{'n':'Blues','s':1,'p':'2'}],'rounds':[],'best':[]},key)
soon,_=newquiz(**Q,wait=True,when=int(time.time()*1000)+6*864e5);over,k3=newquiz(**Q)
PAGES={'home':'','signing in':'#signin','making':'#make','playing alone':'solo.html','friends':'friends.html','any time':'any.html#'+any_,'any time, the quizmaster’s':f'any.html#{any_}-{k2}','results':f"evenings.html#{e['group']}/{e['id']}",
 'editor':f'edit.html#{code}-{key}','editor, a round':f'edit.html?at=rnd00002#{code}-{key}','guide':'guide.html','manual':'technical.html','joining':'#'+code,'an invitation':'#'+soon,'a quiz that is over':'#'+over,'connection':'check.html','television':'television.html','players’ sheet':'quick-players.html','quizmasters’ sheet':'quick-quizmasters.html'}
SEEN={'home':'#foot','joining':'#tname','an invitation':'#invite h1','a quiz that is over':'#ended h1','a challenge':'[data-first]','any time':'#n-n','any time, the quizmaster’s':'.n-host h1','results':'.e-hero','editor':'#stand','connection':'#l li','making':'#byinv','signing in':'#signin h1'}
LINK='a[href="privacy.html"]:visible'
# Whether what is pressed at the middle of something is that thing itself
HIT="e=>{e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[Math.round(r.height),e===h||e.contains(h),r.left>=0&&r.right<=innerWidth]}"
WIDE="()=>document.documentElement.scrollWidth-innerWidth"
def linked(x,n,w,h):
    l=x.locator(LINK)
    try:l.first.wait_for(timeout=15000)
    except Exception:pass
    if l.count()!=1:return ok(False,f'{n}, {w}x{h}: one link to the privacy page',l.count())
    x.wait_for_timeout(300);t=l.inner_text().strip();a=l.evaluate(HIT);ok(t=='Privacy' and a[0]>=44 and a[1] and a[2] and x.evaluate(WIDE)<=0,f'{n}, {w}x{h}: the link is there, can be pressed, and nothing goes off the side',t,a,x.evaluate(WIDE))
    if SHOTS:x.wait_for_timeout(300);x.screenshot(path=f"{SHOTS}/privacy-{re.sub('[^a-z]+','-',n)}-{w}.png")
def league(b):
    x=page(b,'solo.html',390,664,signed=False);x.set_default_timeout(20000);x.click('[data-l=start]');x.fill('.a-dlg input','Dawn');x.click('.a-dlg [type=submit]');x.click('.a-dlg [data-all]');u=x.input_value('.a-dlg textarea').split()[-1];x.click('.a-dlg [data-close]');x.wait_for_selector('.l-fam');return x,u
# Ends a quiz, as its controls do, from a page that has the live link; and what a challenge from somebody else is called
END="""([api,code,key])=>new Promise((y,n)=>{const w=new WebSocket(api.replace(/^http/,'ws')+'/live/'+code);w.onopen=()=>w.send(JSON.stringify({key}));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.host)w.send(JSON.stringify({ops:[[['pos'],'board'],[['done'],{at:Date.now(),w:['Reds'],l:[['Reds',4,'1']],n:1}]],n:1}));if(m.got===1){w.close();y()}};setTimeout(()=>n(new Error('the quiz didn’t end')),15000)})"""
DARE="()=>{const T=QZ.aloneTest;return T.pack({what:'free',day:'2027-02-03',secs:0,look:T.LOOKS[0],ids:T.choose(null,5,'mix'),players:[{n:'Ann',m:[2,2,0,1,2]}]})}"
with sync_playwright() as pw:
    b=engine.launch(pw,args=['--renderer-process-limit=2','--disable-gpu'])
    x=page(b,'guide.html',390,664,signed=False);x.evaluate(END,[API,over,k3]);x.goto(B+'solo.html');x.wait_for_selector('.a-more');PAGES['a challenge']='solo.html#b='+x.evaluate(DARE);x.context.close()
    for n,u in PAGES.items():
        if only and not any(o in n for o in only):continue
        for w,h in SIZES:
            x=page(b,u,w,h,signed='edit' in u)
            # The page is the one that is meant
            try:x.wait_for_selector(SEEN.get(n,'h1:visible'),timeout=20000);linked(x,n,w,h)
            except Exception as no_:ok(False,f'{n}, {w}x{h}: the page comes up',str(no_)[:200])
            x.context.close()
    if not only or 'signed in' in only:
        x=page(b,'about:blank',390,664,signed=False);signin(x);x.goto(B+'#make');x.wait_for_selector('#making h1')
        for w,h in SIZES:x.set_viewport_size({'width':w,'height':h});linked(x,'making, signed in',w,h)
        x.context.close()
    if not only or 'league' in only:
        d,u=league(b)
        for w,h in SIZES:
            d.set_viewport_size({'width':w,'height':h});linked(d,'a league',w,h);x=page(b,u,w,h,signed=False);x.wait_for_selector('.l-join');linked(x,'being asked into a league',w,h);x.context.close()
        d.context.close()
    if not only or 'page' in only:
        # With a keyboard from the home page, and back
        x=page(b,'',390,664,signed=False);x.locator('#foot a',has_text='Check your connection').focus();x.keyboard.press('Tab');ok(x.evaluate("()=>document.activeElement.textContent")=='Privacy','the Tab key goes to it');x.keyboard.press('Enter');x.wait_for_selector('h1');ok(x.url.endswith('privacy.html') and x.inner_text('h1')=='Privacy' and x.title()=='Privacy','and Enter opens the page',x.url);x.locator('.home').click();x.wait_for_selector('#doors');ok('privacy' not in x.url,'its name at the top goes to the home page');x.context.close()
        for w,h in SIZES:
            x=page(b,'privacy.html',w,h,signed=False);c=x.locator('.keep tbody tr');n=c.count();boxes=[c.nth(i).bounding_box() for i in range(n)]
            ok(x.evaluate(WIDE)<=0 and n>10 and all(q['x']>=12 and q['x']+q['width']<=w-12 for q in boxes) and all(p['y']+p['height']<q['y'] for p,q in zip(boxes,boxes[1:])),f'{w}x{h}: a card for each row, and nothing to scroll sideways',n)
            ok(all(c.nth(i).evaluate("r=>[...r.children].every((e,i,l)=>e.scrollWidth<=e.clientWidth+1&&(!i||e.getBoundingClientRect().top>=l[i-1].getBoundingClientRect().bottom))") for i in range(n)),f'{w}x{h}: what, why and until are under each other')
            t=x.get_by_role('table');ok(t.count()==1 and t.get_by_role('row').count()==n+1 and t.get_by_role('rowheader').count()==n and t.get_by_role('columnheader').all_inner_texts()==['What','Why','Until'] and t.get_by_role('cell').count()==2*n,f'{w}x{h}: a screen reader still has a table, with its heads')
            if SHOTS:x.screenshot(path=f'{SHOTS}/privacy-page-{w}.png');x.screenshot(path=f'{SHOTS}/privacy-page-{w}-whole.png',full_page=True)
            x.context.close()
        x=page(b,'privacy.html',1280,800,signed=False);l=x.locator('.keep tbody tr').first;ok(l.evaluate("r=>new Set([...r.children].map(e=>e.getBoundingClientRect().top)).size")==1 and x.locator('.keep thead').bounding_box()['height']>30,'on a computer it is a table');x.context.close()
    if not only or 'none' in only:
        # Nowhere that it would be in the way
        none=lambda x,t:ok(x.locator(LINK).count()==0,t)
        x=page(b,'solo.html#play=today',390,664,signed=False);x.wait_for_selector('.s-play h2');none(x,'none while somebody plays alone');x.context.close()
        x=page(b,'any.html#'+any_,390,664,signed=False);x.fill('#n-n','Ann');x.press('#n-n','Enter');x.wait_for_selector('.s-play');none(x,'none while a quiz is played any time');x.context.close()
        x=page(b,'#'+code,390,664,signed=False);join(x,'Reds');none(x,'none in a live quiz');x.context.close()
        x=page(b,f'edit.html?in=1#{code}-{key}',390,664);x.wait_for_selector('#main h1');none(x,'none in the editor over the controls');x.context.close()
        for u in('','solo.html',f"evenings.html#{e['group']}/{e['id']}"):x=page(b,u,1280,720,tv=True,signed=False);x.wait_for_selector('h1:visible');none(x,f'none on a television: {u.split("#")[0] or "its first page"}');x.context.close()
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
