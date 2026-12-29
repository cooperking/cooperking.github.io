# Games that everybody plays at once, in a quiz that runs itself: drawing, a funny line, a photo, about us, a hunt, dares, bluff and what the crowd says. Whoever made and wrote the quiz plays too, on a phone, and a television shows it.
# Where there are only two, each gives the other's a mark out of five, and the higher one wins
# A first line or a first press ends nothing for the others, there is the time that the thing takes, and it says what happens when nobody votes, one person sends something, or nobody does
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from turns import Z,root,sheet,person,phone,quiz,until,stroke,heard
import turns
SHOTS=os.environ.get('SHOTS');bad=turns.bad;ok=turns.ok
def shot(n,P):
    if SHOTS:[x.screenshot(path=f'{SHOTS}/together-{n}-{w}.png') for w,x in P.items()]
def table(b,qs,**k):
    "Three phones, the maker's among them, and a television"
    code,key=quiz(qs,**{'wrote':'skip',**k});j,start=person(b,code,key);a=phone(b,code,'Ann');c=phone(b,code,'Bob');tv=phone(b,code,'tv',True);start();G=dict(john=j,Ann=a,Bob=c);return G,{**G,'tv':tv},tv
def write(x,t):i=x.locator('#sheet .yin input[type=text]').first;i.fill(t);i.press('Enter')
def asked(G,t):
    for x in G.values():x.wait_for_function("t=>document.querySelector('#root').innerText.replace(/\\s+/g,' ').includes(t)&&!!document.querySelector('#sheet .yin')",arg=t,timeout=45000)
    x.wait_for_timeout(400)
left=lambda x:sum(int(n)*k for n,k in zip(reversed(x.inner_text('#clock b').split(':')),(1,60)))
def running(x,least,t):x.wait_for_function("()=>!document.querySelector('#clock').hidden",timeout=12000);x.wait_for_timeout(300);n=left(x);ok(n>=least-4,f'{t}: {least} seconds at the least',n)

def made(b):
    "Drawing, writing, photos: made first and voted on after"
    G,P,tv=table(b,[Z('Draw a horse','draw',{'by':'vote'}),Z('Draw a duck','draw',{'by':'vote'},secs=10),Z('Draw a cat','draw',{'by':'vote'},secs=10),Z('The worst thing to say at a wedding is…','line',{'by':'vote','how':'finish'}),Z('Show us a mug','show',{'by':'vote'})]);j,a,c=G.values()
    asked(G,'Draw a horse');ok('You wrote this one' not in sheet(j),'whoever wrote it draws as well: there is nothing in it to know',sheet(j))
    for n,x in enumerate(G.values()):stroke(x,[(.2+.1*n,.3),(.6,.4),(.3,.7)])
    running(tv,90,'drawing');tv.wait_for_timeout(4000);ok(all(x.locator('.y-paper').is_visible() for x in G.values()),'one line from everybody ends nothing');ok(j.locator('#fin').is_visible(),'each says when they have finished')
    for x in G.values():x.click('#fin')
    s=time.time();c.wait_for_selector('#sheet .y-pick button',timeout=8000);ok(time.time()-s<6,'when all have, it goes on',time.time()-s);until(tv,'Draw a horse');w=tv.evaluate("document.querySelector('.y-wall li').getBoundingClientRect().width");ok(w>230,'large enough to see on a television',w);ok('on your phones' in tv.inner_text('body'),'which says what to do');shot('draw',P)
    ok(a.locator('#sheet .y-pick button').count()==2,'your own is left out')
    for x,n in ((j,0),(a,0)):x.locator('#sheet .y-pick button').nth(n).click()
    tv.wait_for_timeout(2500);ok(c.locator('#sheet .y-pick').is_visible(),'two votes don’t end it for the third');c.locator('#sheet .y-pick button').first.click();until(tv,'vote',9000);tv.wait_for_timeout(3500);shot('drawn',P);ok(re.search(r'1 vote|2 votes',root(tv)) is not None,'the votes, with names',root(tv))
    # Nobody votes, and only one draws
    asked(G,'Draw a duck');stroke(a,[(.2,.2),(.5,.7)]);stroke(c,[(.7,.2),(.3,.5)]);c.wait_for_selector('#sheet .y-pick button',timeout=30000);ok(True,'the time is up: whatever there is goes up');until(tv,'Nobody voted, so everyone who sent one scores',40000);ok('looking at it' not in root(a) and 'quizmaster' not in root(tv),'nobody votes: said, and nobody is asked to judge',root(a));shot('novotes',P)
    asked(G,'Draw a cat');stroke(c,[(.2,.2),(.5,.7)]);until(tv,'Only one came in, so it wins',30000);ok(True,'only one: no vote for nothing');until(c,'Right',4000)
    # Writing
    asked(G,'at a wedding');write(a,'I never liked her');running(tv,60,'writing something funny');ok('at a wedding' in root(tv) and a.locator('#sheet .yin').count()==1,'one has written and the others go on');write(c,'Is there a bar');write(j,'Ex')
    for x in G.values():x.wait_for_selector('#sheet .y-pick button',timeout=9000)
    for x in G.values():x.locator('#sheet .y-pick button').first.click()
    until(tv,'vote',9000)
    # A photo
    asked(G,'Show us a mug');running(tv,75,'a photo');p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pictures');f=next(os.path.join(r,n) for r,_,l in os.walk(os.path.join(p,'..','site')) for n in l if n.endswith('.webp'))
    a.locator('.y-snap input[type=file]').first.set_input_files(f);until(a,'Your photo is in',9000,'#sheet');c.get_by_text('No camera? Say it in words').click();write(c,'It has no handle');j.locator('.y-snap input[type=file]').first.set_input_files(f);j.wait_for_selector('#sheet .y-pick button',timeout=12000);shot('photo',P);ok(tv.locator('.y-wall .y-photo').count()>=1 and 'It has no handle' in root(tv),'photos, and words from whoever has no camera')

def crowd(b):
    "A hunt, dares, bluff, and what the crowd says"
    G,P,tv=table(b,[Z('Find something red','hunt',{'win':'first'}),Z('Stand on one leg','dare',{'by':'all'}),Z('Wombats make droppings in what shape?','bluff',{'a':'Cubes','more':['Stars','Rings']},pack='bluff'),Z('Name something people forget to pack.','poll',{'win':'same'}),Z('Who is most likely to get lost?','likely',{'from':'teams','names':[],'win':'same'}),Z('Would you rather…','rather',{'o':['whisper','shout'],'win':'same'}),Z('What did you want to be?','share',{'as':'words'}),Z('Find something green','hunt',{'win':'first'},secs=8)]);j,a,c=G.values()
    asked(G,'Find something red');running(tv,75,'a hunt');a.click('#sheet .y-go');until(tv,'Back so far');ok('Ann' in root(tv).split('Back so far')[-1],'everybody sees who is back',root(tv));tv.wait_for_timeout(2500);ok(c.locator('#sheet .y-go').is_visible(),'and the others go on looking');shot('hunt',P);c.click('#sheet .y-go');tv.wait_for_timeout(400);j.click('#sheet .y-go');until(tv,'Back in this order',8000);ok(re.search('Ann.*Bob.*John',root(tv)) is not None,'in the order they came back',root(tv));until(a,'You were first back',4000);until(c,'You were second back',4000)
    asked(G,'Stand on one leg');ok('I did it' in sheet(a) and 'We did it' not in sheet(a),'everyone for themselves: I did it',sheet(a));running(tv,45,'a dare');a.click('#sheet .y-go');c.click('#sheet .y-go');j.locator('#sheet [data-s]').click();until(tv,'Bravely done',8000);t=root(tv);ok('John' not in t.split('Bravely done')[-1] and 'Quickest' not in t and 'got it' not in t,'who did it, and nothing of who skipped it',t);shot('dare',P)
    asked(G,'Wombats');running(tv,60,'a lie');write(a,'Pyramids');write(c,'Little eggs');tv.wait_for_timeout(2500);ok(j.locator('#sheet input').is_visible(),'two lies in, and the third is still being thought of');write(j,'Sausages')
    for x in G.values():x.wait_for_selector('#sheet .y-pick button',timeout=9000)
    for x in G.values():x.locator('#sheet .y-pick button').first.click()
    tv.wait_for_function("()=>document.querySelector('#play').dataset.step==='end'",timeout=40000);tv.wait_for_timeout(2500);o=tv.evaluate("()=>{const k=document.querySelector('.kpart').getBoundingClientRect(),l=[...document.querySelectorAll('.y-lies>li:not(.y-hush)')].map(e=>e.getBoundingClientRect());return[l.length,Math.max(...l.map(r=>r.bottom))-k.bottom,parseFloat(getComputedStyle(document.querySelector('.y-lies b')).fontSize)]}");ok(o[0]==4 and o[1]<3 and o[2]>=22,'every lie and the truth fit on the television, in letters large enough',o);shot('bluff',P)
    asked(G,'forget to pack');running(tv,30,'naming something');write(a,'Socks');write(c,'socks');s=time.time();a.wait_for_selector('#goon:visible',timeout=20000);ok(9<time.time()-s<16,'one does nothing: after a while the others can go on',time.time()-s);a.click('#goon');c.click('#goon');until(tv,'Socks',6000);ok(True,'and do')
    asked(G,'most likely');[x.locator('#sheet .y-pick button').first.click() for x in G.values()];until(tv,'Ann, Bob, John',8000);asked(G,'Would you rather');[x.locator('#sheet .y-pick button').first.click() for x in G.values()];until(tv,'3',8000)
    asked(G,'What did you want to be?');write(a,'A vet');write(c,'A fireman');write(j,'Taller');until(tv,'Whose is whose?',8000);t=root(tv).split('Whose is whose?')[1];ok(not any(n in t for n in ('Ann','Bob','John')),'about us: first without names',t);tv.wait_for_timeout(3000);ok('Whose is whose?' in root(tv),'with time to guess');until(tv,'Taller John',14000);ok(True,'then with them');shot('share',P)
    asked(G,'Find something green');until(tv,'It stays lost',25000);ok(True,'nobody finds one: said')
def remote(b):
    "One of them in front of a television with the remote, the other on a phone: the highlight is on what there is to do each time, and a drawing can be made with the arrows"
    code,key=quiz([Z('Draw a horse','draw',{'by':'vote'}),Z('The worst thing to say at a wedding is…','line',{'by':'vote','how':'finish'}),Z('Find something red','hunt',{'win':'first'}),Z('Stand on one leg','dare',{'by':'all'}),Z('Who is most likely to get lost?','likely',{'from':'teams','names':[],'win':'same'})]);j,start=person(b,code,key);tv=phone(b,code,'Cat',True);start();G={'john':j,'Cat':tv};F="()=>{const e=document.activeElement;return e.className||e.id||e.tagName}";on=lambda s:tv.evaluate("s=>!!document.activeElement.matches(s)",s)
    # The line that says who has joined has a button, which is in the way of the arrows for the seconds that it is there
    asked(G,'Draw a horse');tv.wait_for_function("()=>{const e=document.getElementById('u-say');return!e||e.hidden}");tv.wait_for_timeout(600);ok(on('.y-paper'),'the highlight is on the paper',tv.evaluate(F));ok('Press OK to draw' in sheet(tv),'which says how',sheet(tv))
    for k in ('Enter','Enter',*['ArrowRight']*8,*['ArrowDown']*5,'Enter','Escape'):tv.keyboard.press(k)
    tv.wait_for_timeout(500);shot('remote-draw',G);ok(tv.locator('#fin').is_visible(),'a line has been drawn with the arrows');ok(tv.evaluate("()=>{const s=document.querySelector('#sheet').getBoundingClientRect();return[...document.querySelectorAll('#sheet .y-tools button')].every(b=>b.getBoundingClientRect().bottom<=s.bottom+1)}"),'with every tool in sight');tv.keyboard.press('ArrowUp');tv.wait_for_timeout(200);ok(on('#fin'),'and I’ve finished is above it',tv.evaluate(F));tv.keyboard.press('Enter');stroke(j,[(.2,.2),(.7,.6)]);j.click('#fin')
    tv.wait_for_selector('#sheet .y-pick button',timeout=9000);tv.wait_for_timeout(800);ok(on('.y-marks button'),'then on the marks out of five',tv.evaluate(F));[tv.keyboard.press(k) for k in ('ArrowRight','ArrowRight','ArrowRight','Enter')];tv.wait_for_timeout(300);ok(tv.locator('.y-marks [aria-pressed=true]').inner_text()=='4','given with the arrows',sheet(tv));l=tv.evaluate("()=>[...document.querySelectorAll('.y-marks button')].map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[Math.round(r.width),e===h||e.contains(h)]})");ok(all(w>=60 and o for w,o in l),'and large enough to see from a sofa',l);shot('remote-marks',G);j.locator('.y-marks button').nth(1).click();until(j,'The higher mark goes to John',9000);shot('remote-marked',G)
    asked(G,'at a wedding');tv.wait_for_selector('#pad',timeout=9000);tv.wait_for_timeout(1700);tv.keyboard.type('I do not');tv.keyboard.press('Enter');write(j,'Ex');tv.wait_for_selector('#sheet .y-pick button',timeout=9000);tv.wait_for_timeout(1300);ok(on('.y-marks button'),'letters for a line, then the marks',tv.evaluate(F));tv.keyboard.press('Enter');j.locator('.y-marks button').first.click();until(j,'The same mark, so both score',9000)
    for t,w in (('Find something red','Hold it up'),('Stand on one leg','Bravely done'),('most likely','change it')):asked(G,t);tv.wait_for_timeout(14000 if t=='Find something red' else 700);ok(on('.y-go,.y-pick button'),f'{t}: OK does it',tv.evaluate(F));tv.keyboard.press('Enter');until(tv,w,5000,'#sheet');shot('remote-'+t[:4],G);j.locator('#sheet .y-go,#sheet .y-pick button').first.click()
def pair(b):
    "Two people on phones and a television: one of them can win. Neither hears the other's mark before both are in, and one mark alone is nobody's loss"
    code,key=quiz([Z('Draw a horse','draw',{'by':'vote'}),Z('Why is the sea salty?','free',{'a':'Rivers bring the salt','show':''},p=2),Z('Stand on one leg','dare',{'by':'vote'}),Z('Nobody at the zoo will talk about…','line',{'by':'vote','how':'finish'},secs=10)]);j,start=person(b,code,key);a=phone(b,code,'Ann');tv=phone(b,code,'tv',True);start();G={'John':j,'Ann':a};P={**G,'tv':tv}
    for x in G.values():x.set_viewport_size({'width':390,'height':844})
    def marks(m,n,out):
        for x in G.values():x.wait_for_selector('.y-marks button',timeout=12000)
        tv.wait_for_timeout(900);t=re.sub(r'\s+',' ',tv.inner_text('body'));ok('Give theirs a mark out of five on your phones. The higher mark wins.' in t and 'favourite' not in t,f'{n}: the television says what to do before anybody marks',t)
        for w,x in G.items():
            ok('Give theirs a mark out of five' in sheet(x) and 'The higher mark wins' in sheet(x) and 'vote' not in sheet(x).lower(),f'{n}: so does the phone of {w}',sheet(x));l=x.evaluate("()=>[...document.querySelectorAll('.y-marks button')].map(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[r.width,r.height,r.bottom,e===h||e.contains(h),e===h||e.contains(h)?'':(h?.closest('[id]')?.id||h?.tagName)+': '+(h?.innerText||'').slice(0,80)]})");ok(len(l)==5 and all(w>=44 and h>=44 and o for w,h,_,o,_ in l),f'{n}: five buttons, large enough and in sight',l)
        shot(f'pair-{n}',P)
        if n=='horse':
            j.set_viewport_size({'width':844,'height':390});j.wait_for_timeout(700);shot('pair-side',{'John':j});l=j.evaluate("()=>[...document.querySelectorAll('.y-marks button')].map(e=>{const r=e.getBoundingClientRect();return[Math.round(r.width),Math.round(r.bottom)]})");ok(len(l)==5 and all(w>=44 and b<=390 for w,b in l),'and with the phone on its side',l);j.set_viewport_size({'width':390,'height':844});j.wait_for_timeout(500)
        j.locator('.y-marks button').nth(m[0]-1).click();j.wait_for_timeout(500);ok('You can still change your mark' in sheet(j) and j.locator('.y-marks [aria-pressed=true]').count()==1,f'{n}: it shows what was given, and that it can change',sheet(j))
        if m[1]:tv.wait_for_timeout(1200);ok(not any(re.search(r'=%d"'%m[0],d) for w in ('Ann','tv') for d in heard[w]) and not a.locator('.y-marks [aria-pressed=true]').count(),f'{n}: the other isn’t told');a.locator('.y-marks button').nth(m[1]-1).click()
        until(tv,out,30000);tv.wait_for_timeout(3500);shot(f'pair-{n}-told',P);return root(tv)
    asked(G,'Draw a horse');stroke(j,[(.2,.3),(.6,.4),(.3,.7)]);stroke(a,[(.7,.3),(.4,.5),(.6,.8)]);[x.click('#fin') for x in G.values()];t=marks((2,4),'horse','The higher mark goes to John');ok('4 out of 5' in t and '2 out of 5' in t and 'vote' not in t,'both marks are on the screen, with names',t);ok('4 out of 5, the higher mark' in root(j)+sheet(j) and '2 out of 5' in root(a)+sheet(a),'and each hears how it went',root(j),root(a))
    asked(G,'sea salty');[x.locator('#sheet textarea').fill(s) for x,s in ((j,'The fish have been crying since the Middle Ages'),(a,'It is where old crisps go'))];[x.click('#fin') for x in G.values() if x.locator('#fin').is_visible()];t=marks((3,3),'own','The same mark, so both score');ok(t.count('3 out of 5')==2,'a draw, and both marks',t)
    asked(G,'Stand on one leg');[x.click('#sheet .y-go') for x in G.values()];t=marks((5,1),'dare','The higher mark goes to Ann');ok('5 out of 5' in t and '1 out of 5' in t,'a dare as well',t)
    asked(G,'Nobody at the zoo');write(j,'the penguin’s other family');write(a,'Kevin');t=marks((5,0),'alone','Only one mark came in, so both score');ok('5 out of 5' in t,'and the one mark there was',t);tv.wait_for_timeout(9000);shot('pair-end',P);print('at the end:',root(tv))
def ends(b):
    "A whole quiz with two people, to the last leaderboard, four times: marks out of five, the same where each vote is a point and so both score, one mark alone, and the plain votes of pages from the version before, which are never told of marks. John is right in the second question, and Ann isn't"
    first=b.new_context
    def unaware(**k):
        c=first(**k)
        def way(ws):s=ws.connect_to_server();s.on_message(lambda d:ws.send(d.replace(',"two":1','') if isinstance(d,str) else d));ws.on_message(lambda d:s.send(d))
        c.route_web_socket(re.compile('.*'),way);return c
    for n,given,said,want in (('marks',(2,4),'The higher mark goes to John',{'John':2,'Ann':0}),('a point for each',(2,4),'The higher mark goes to John, and both score',{'John':2,'Ann':1}),('one mark alone',(0,3),'Only one mark came in, so both score',{'John':2,'Ann':1}),('plain votes',(1,1),'1 vote',{'John':2,'Ann':1})):
        b.new_context=unaware if n=='plain votes' else first
        code,key=quiz([Z('Nobody at the zoo will talk about…','line',{'by':'each' if n=='a point for each' else 'vote','how':'finish'},secs=10),{'t':'Which is the largest planet?','a':'Jupiter','o':['Mars','Jupiter','Venus'],'n':'','p':1,'pack':1}]);j,start=person(b,code,key);a=phone(b,code,'Ann');start();G={'John':j,'Ann':a}
        asked(G,'Nobody at the zoo');write(j,'the penguin’s other family');write(a,'Kevin')
        for (w,x),m in zip(G.items(),given):
            x.wait_for_selector('#sheet .y-pick button',timeout=15000);k=x.locator('.y-marks button').count();ok(k==(0 if n=='plain votes' else 5),f'{n}: what {w} is asked for',k)
            if k:x.wait_for_timeout(700);t=re.sub(r'\s+',' ',x.inner_text('body'));ok(('You both score' in t,'The higher mark wins' in t)==((True,False) if n=='a point for each' else (False,True)),f'{n}: what {w} is told of the points beforehand',t[-400:]);shot('ask-'+n.replace(' ','-'),{w:x})
            if m:x.locator('#sheet .y-pick button').nth(m-1).click()
        until(a,said,40000);x=root(a);ok(x.count('1 vote')==2 if n=='plain votes' else 'out of 5' in x,f'{n}: how it came out',x)
        j.locator('.opts button',has_text='Jupiter').first.click(timeout=45000);a.locator('.opts button',has_text='Mars').first.click(timeout=9000);until(a,'Final leaderboard',90000);a.wait_for_timeout(3500);x=root(a);l={w:re.search(w+r'\D{0,12}(\d+)',x) for w in want};l={w:int(m[1]) if m else x for w,m in l.items()};ok(l==want,f'{n}: the last leaderboard has the points for it',l,x);shot('end-'+n.replace(' ','-'),G)
        for c in list(b.contexts):c.close()
    b.new_context=first
TESTS=dict(made=made,crowd=crowd,remote=remote,pair=pair,ends=ends)
if __name__=='__main__':
    with sync_playwright() as pw:
        for n in sys.argv[1:] or engine.share(TESTS):
            b=engine.launch(pw,args=CAMS);print('--',n,flush=True)
            try:TESTS[n](b)
            except Exception as e:ok(False,n+' stopped: '+str(e)[:300]);[print('   ',re.sub(r'\s+',' ',x.inner_text('body'))[:260]) for c in b.contexts for x in c.pages]
            b.close()
    print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
