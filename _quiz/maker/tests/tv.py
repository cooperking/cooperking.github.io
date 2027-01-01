# A television worked by its remote, in a real browser against a local copy: every screen is walked with the arrows, and fails if the highlight is ever out of sight, covered or stuck, if a button can't be reached, or if words are too small to read from a sofa.
# typed() goes through every kind of question that is typed. george() plays a whole quiz with nothing but the arrows, OK and Back: it fails if letters go to the wrong question, or if anything is entered that wasn't chosen
# board() looks at the leaderboards with four to twelve teams
# things() writes two truths and a fib with the remote
# who() sees that it always says whom a question is about
# paper() draws with the remote: every tool stays in sight, and the arrows reach them all
# python3 maker/tests/tv.py [WIDTHxHEIGHT] [evening, george, typed, alone, paper, board, who or things: only those]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import os,sys
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join;from houses import house,at as lives;from turns import Z,person,phone,quiz
import engine
def far(b,url,w,h,name='another house'):
    "A screen in another house: one in the same house as a television is in the room with it"
    x=page(b,'about:blank',w,h);lives(x.context,house(int(API.rsplit(':',1)[1]),name));x.goto(B+url);x.wait_for_timeout(700);return x
ARGS=sys.argv[1:] if __name__=='__main__' else [];SIZES=[tuple(map(int,a.split('x'))) for a in ARGS if a[0].isdigit()] or [(960,540),(1280,720)];SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t):
    if not v:bad.append(t);print('   FAILED:',t,flush=True)
JS="""()=>{
const name=e=>e===document.body?'nothing':(e.id?'#'+e.id+' ':'')+(e.getAttribute('aria-label')||e.textContent||e.dataset.q||e.tagName).trim().replace(/\\s+/g,' ').slice(0,36);
window.tvSee=()=>{const e=document.activeElement;if(e===document.body)return{n:'nothing',why:'nothing has the highlight'};const r=e.getBoundingClientRect(),W=innerWidth,H=innerHeight,o={n:name(e),why:''};
  if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)o.why=`off the screen (${[r.left,r.top,r.right,r.bottom].map(Math.round)} of ${W}x${H})`;
  else{const x=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(r.height/2,60));if(x&&!e.contains(x)&&!x.contains(e)&&!(e.id==='code'&&x.closest('.t-code')))o.why=`covered by ${name(x)}`;
    const s=getComputedStyle(e);const filled=e.closest('#strip,#scb')&&['rgb(255, 203, 31)','rgb(255, 255, 255)'].includes(s.backgroundColor)&&[...document.querySelectorAll('#strip button,#scb')].filter(o=>o.offsetWidth&&getComputedStyle(o).backgroundColor===s.backgroundColor).length===1;if(e.id!=='code'&&!filled&&(s.outlineStyle==='none'||parseFloat(s.outlineWidth)<3))o.why='no ring'}
  return o};
window.tvAll=()=>window.quizPlay?quizPlay.choices():[...(document.querySelector('dialog[open]')||document.getElementById('solo')||document.body).querySelectorAll('button,input,a[href],summary,textarea')].filter(e=>{const r=e.getBoundingClientRect();return !e.disabled&&r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'});window.tvName=name;
window.tvSmall=()=>{const least=24*Math.min(innerWidth/1280,innerHeight/720)-.3,out={},w=document.createTreeWalker(document.body,4);
  while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.data.trim()||e.closest('script,style,svg,.sr,.s-sr,[aria-hidden=true]')||!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0||parseFloat(s.fontSize)>=least)continue;const g=document.createRange();g.selectNode(t);const r=g.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)continue;out[(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className?'.'+String(e.className).trim().replace(/\\s+/g,'.'):''))+' '+parseFloat(s.fontSize).toFixed(1)]=t.data.trim().slice(0,30)}return out};
}"""
def ready(x):
    "Gives the page what the test asks it, once all of it has come"
    x.wait_for_function("()=>document.readyState==='complete'",timeout=20000);x.evaluate(JS)
def walk(x,t,W,H,all_=True):
    "Presses every arrow from every button there is to choose on this screen"
    ready(x);t=f'{t} at {W}x{H}';x.wait_for_timeout(150)
    if SHOTS:x.screenshot(path=f"{SHOTS}/tv-{W}-{re.sub('[^a-z0-9]+','-',t.split(' at ')[0].lower())}.png")
    first=x.evaluate('tvSee()');ok(not first['why'],f"{t}: at the start, {first['n']}: {first['why']}")
    n=x.evaluate("()=>{window.tvL=tvAll();window.tvF=tvL.indexOf(document.activeElement);return tvL.length}");start=x.evaluate('tvF');to={}
    for i in range(n):
        for k in ('ArrowUp','ArrowDown','ArrowLeft','ArrowRight'):
            if not x.evaluate("i=>{const e=tvL[i];if(!e.isConnected)return false;e.focus({preventScroll:true});e.setSelectionRange?.call&&/^(text|)$/.test(e.type||'x')&&e.setSelectionRange(k_(e),k_(e));return true}".replace('k_(e)','0' if k=='ArrowLeft' else 'e.value.length'),i):continue
            x.keyboard.press(k);s=x.evaluate('tvSee()');j=x.evaluate('tvL.indexOf(document.activeElement)');to.setdefault(i,set()).add(j)
            if s['why']:ok(False,f"{t}: {k[5:]} from {x.evaluate('i=>tvName(tvL[i])',i)} to {s['n']}: {s['why']}")
    been={start};more=[start]
    while more:
        for j in to.get(more.pop(),()):
            if j>=0 and j not in been:been.add(j);more.append(j)
    lost=[x.evaluate('i=>tvName(tvL[i])',i) for i in range(n) if i not in been]
    if all_:ok(not lost,f'{t}: the arrows never reach {lost}')
    small=x.evaluate('tvSmall()');ok(not small,f'{t}: too small to read: {small}')
    if start>=0:x.evaluate('i=>tvL[i].focus()',start)
    print(f'ok   {t}: {n} to choose from',flush=True)
def spell(x,word):
    for c in word:x.locator(f"#pad [data-k='{c}'],#tkeys [data-k='{c}']").first.click()
class Remote:
    "Somebody with a remote: arrows, OK and Back, each press going towards what they can see. The highlight is looked at after every press"
    def __init__(s,x):s.x=x;s.n=0;s.log=[];ready(x)
    def press(s,k,ms=90):
        s.n+=1;s.log.append(k.replace('Arrow',''));s.x.keyboard.press(k);s.x.wait_for_timeout(ms);w=s.x.evaluate('tvSee()')
        if w['why']:s.x.wait_for_timeout(250);w=s.x.evaluate('tvSee()')
        ok(not w['why'],f"after {' '.join(s.log[-6:])}, {w['n']}: {w['why']}")
    def ok(s,ms=150):s.press('Enter',ms)
    def at(s,sel):return s.x.evaluate("s=>!!document.activeElement.closest(s)",sel)
    def go(s,sel,most=45):
        for _ in range(most):
            d=s.x.evaluate("""sel=>{const t=[...document.querySelectorAll(sel)].find(e=>e.getBoundingClientRect().width>0),a=document.activeElement;if(!t)return'none';if(a===t||t.contains(a))return'';const r=a.getBoundingClientRect(),q=t.getBoundingClientRect(),dx=(q.left+q.right-r.left-r.right)/2,dy=(q.top+q.bottom-r.top-r.bottom)/2,row=Math.abs(dy)<Math.max(r.height,q.height)*.6,col=q.left<r.right-4&&q.right>r.left+4;return row?dx>0?'ArrowRight':'ArrowLeft':col||Math.abs(dy)>=Math.abs(dx)?dy>0?'ArrowDown':'ArrowUp':dx>0?'ArrowRight':'ArrowLeft'}""",sel)
            if not d:return True
            if d=='none':ok(False,f'nothing to go to: {sel}');return False
            was=s.x.evaluate("()=>{const l=tvAll();return l.indexOf(document.activeElement)}");s.press(d)
            if s.x.evaluate("()=>{const l=tvAll();return l.indexOf(document.activeElement)}")==was:s.press('ArrowDown' if d in('ArrowLeft','ArrowRight') else 'ArrowRight')
        ok(False,f"the arrows never got to {sel}: {' '.join(s.log[-10:])}");return False
    def type(s,w):
        "Types a word, taking it whole as soon as it is offered"
        if len(w)==4 and w.isdigit() and s.x.locator(f"#pad [data-k='{w[:2]}_']").count():s.go(f"#pad [data-k='{w[:2]}_']");s.ok();w=w[2:]
        for c in w:
            o=s.x.evaluate("w=>[...document.querySelectorAll('#pad .word')].find(b=>!b.hidden&&b.textContent.toLowerCase()===w)?.title||''",w.lower())
            if o:s.go(f'#pad .word[title="{o}"]');s.ok();return
            s.go(f"#pad [data-k='{' ' if c==' ' else c.upper()}']");s.ok()
    def done(s):s.go('#pad [data-k=done]');s.ok(250)
def keys(x,*l):
    for k in l:x.keyboard.press(k);x.wait_for_timeout(120)
def app_back(x):
    "Back on the remote, as the app has it: it presses no key, and asks the page"
    r=x.evaluate('grifflixTV.back()');x.wait_for_timeout(120);return r
def nxt(run,ms=700):
    run.click('#next');run.wait_for_timeout(200)
    # The question asked when hardly anybody has answered
    if run.locator('#dlg[open]').count():run.locator('#dlg button').last.click()
    run.wait_for_timeout(ms)
def evening(b,W,H):
    code,key=newquiz(cams=False,intro={'on':False},prank={'on':False});x=page(b,'',W,H,tv=True);walk(x,'the first page',W,H)
    ok(x.evaluate("document.activeElement.id")=='tgame','the first page starts on Start a game here');x.keyboard.press('ArrowRight');ok(x.evaluate("!!document.activeElement.closest('#ckeys,#cf')"),'Right from it goes to the letters')
    ready(x);x.evaluate("document.getElementById('code').focus()");x.keyboard.press('ArrowLeft');ok(x.evaluate("document.activeElement.id")=='tgame','Left from the box goes back to it');x.keyboard.press('ArrowDown');ok(x.evaluate("!!document.activeElement.closest('.own')"),'and Down to playing alone');x.locator('#tgame').click();x.wait_for_selector('#tpick',state='visible');x.wait_for_timeout(300);walk(x,'the games',W,H);keys(x,'Escape');ok(x.locator('#front').is_visible(),'Back leaves the games')
    x.evaluate("window.QUIZTV.keyboard=()=>{window.asks_=(window.asks_||0)+1};document.getElementById('code').focus()");x.keyboard.press('Enter');ok(x.evaluate("window.asks_")==1,'OK on the box asks for the TV’s own keyboard');x.keyboard.press('ArrowDown');ok(x.evaluate("!!document.activeElement.closest('#ckeys')"),'and without one, Down goes to the letters')
    for c in 'ZZZZZ':x.locator(f'#ckeys [data-k={c}]').click()
    x.wait_for_function("document.getElementById('cm').textContent.includes('television’s letters')")
    for c in 'ZAZZZ':x.locator(f'#ckeys [data-k={c}]').click()
    x.wait_for_function("document.getElementById('cm').textContent.includes('ZAZZZ')");walk(x,'a wrong code',W,H)
    run=page(b,f'run.html#{code}-{key}',1100,760);run.wait_for_selector('#next');run.wait_for_timeout(600);other=far(b,'#'+code,390,844);join(other,'Leo and Dad')
    for c in code:x.locator(f'#ckeys [data-k={c}]').click()
    x.wait_for_selector('#tvway:not([hidden])');x.wait_for_timeout(400);walk(x,'how will you answer',W,H)
    # Watching along
    keys(x,'Enter');x.wait_for_timeout(600);ok('Point a phone’s camera' in x.inner_text('#root') and code in ''.join(x.inner_text('#root').split()),'watching along: the screen says how to join');walk(x,'watching the holding page',W,H)
    nxt(run);nxt(run);ok('press OK to answer here' in x.inner_text('#todo'),f"watching along: how to answer and how to change it: {x.inner_text('#todo')}")
    x.locator('#here').focus();x.evaluate("quizPlay.rest()");x.wait_for_timeout(200);ok(x.locator('#here').is_hidden(),'the buttons go while there is nothing to do');keys(x,'Enter');ok(x.evaluate('document.activeElement.id')=='here','the first press lands on Play here, with the remote');walk(x,'watching a round',W,H)
    # Changing to answering here
    x.locator('#here').focus();keys(x,'Enter');x.wait_for_selector('#tkeys');walk(x,'a name, with a team there already',W,H);x.evaluate("document.querySelector('#tkeys button').focus()");spell(x,'MAIR');ok(x.input_value('#tname')=='Mair','a name typed with the arrows');x.locator('#tkeys [data-k=done]').click();x.wait_for_timeout(900)
    if x.locator('#hello').count():ok('Hello, Mair' in x.inner_text('#hello'),'hello by name');walk(x,'the welcome',W,H);keys(x,'Enter')
    walk(x,'a round with its boxes',W,H);first=x.locator('.af input').first;first.focus();keys(x,'Enter');ok(x.locator('#pad').is_visible(),'OK in a box brings up the letters');walk(x,'the letters for a box',W,H)
    spell(x,'ROME');x.wait_for_timeout(300);ok(first.input_value()=='Rome','an answer typed with the arrows');x.locator('#pad [data-k=done]').click();x.wait_for_timeout(200);ok(x.locator('#pad').is_visible() and x.inner_text('#pad .pad-box b')=='','Next goes on to the next box');keys(x,'Escape');ok(x.locator('#pad').count()==0,'Back closes the letters')
    for i in ('tools','hb','react'):
        x.locator(f'#{i}').focus();keys(x,'Enter');walk(x,{'tools':'More','hb':'How do I…?','react':'React'}[i],W,H,i!='react');keys(x,'Escape')
    x.locator('#tools').focus();keys(x,'Enter');x.wait_for_timeout(9000);ok(x.locator('#menu').is_visible(),'More is still there while somebody may be reading it');x.wait_for_timeout(13000);ok(x.locator('#menu').is_hidden() and x.evaluate("!!document.activeElement.closest('.af')"),f"More that is left open goes by itself, and the highlight is on what there is to do: {x.evaluate('tvSee().n')}")
    x.locator('.af input:visible').last.focus();keys(x,'ArrowDown');ok(x.evaluate("['mya'].includes(document.activeElement.id)"),f"Down from the last box goes to {x.evaluate('tvSee().n')}")
    seen=set()
    for _ in range(40):
        if run.inner_text('#next').strip()=='See the results':
            # The results are put up, and the television has a code for them once its team has said what may go on them
            run.click('#next');x.wait_for_selector('.u-ask [data-u=yes]');walk(x,'asked about the results',W,H);x.locator('.u-ask [data-u=yes]').focus();keys(x,'Enter');x.wait_for_selector('.u-res');walk(x,'the results are up',W,H);break
        nxt(run,900)
        k=x.evaluate("[document.querySelector('#root main')?.className||document.querySelector('#root main')?.id||'',!!document.querySelector('#root .choose:not(.h-eg *)'),!!document.querySelector('#sheet .af'),!!document.querySelector('#show')].join(' ')");
        if k in seen or 'true' in k.split(' ')[-1]:continue
        seen.add(k);walk(x,'screen '+k,W,H)
        c=x.locator('#root .choose:not(.h-eg *) button')
        if c.count():
            c.first.focus();keys(x,'Enter');x.wait_for_timeout(500);c.first.focus();keys(x,'ArrowRight');a=x.evaluate("(()=>{const l=[...document.querySelectorAll('#root .choose:not(.h-eg *) button')],o=e=>getComputedStyle(e).outlineStyle!=='none';return[l[0].getAttribute('aria-pressed'),o(l[0]),o(document.activeElement),document.activeElement!==l[0]]})()");ok(a==['true',False,True,True],f'chosen and highlighted look different: {a}')
        if x.locator('#mya.owe').is_visible() and f'answers{W}' not in seen:
            seen.add(f'answers{W}');x.locator('#mya').focus();keys(x,'Enter');walk(x,'My answers',W,H);keys(x,'Escape','Escape');ok(x.locator('#ms').is_hidden(),'Back puts the letters away, and then the list')
    x.context.close();other.context.close();run.context.close()
LINES="""()=>{const w=document.querySelector('.h-words'),R=document.querySelector('#root>main').getBoundingClientRect();return w?[...w.querySelectorAll('li')].filter(l=>{const r=l.getBoundingClientRect(),f=[...document.querySelectorAll('#faces:not([hidden]),#strip,#todo')].some(e=>{const q=e.getBoundingClientRect();return q.height&&q.top<r.bottom-2&&q.bottom>r.top+2&&q.left<r.right-2&&q.right>r.left+2});return r.bottom>R.bottom+1||r.top<R.top-1||f}).map(l=>l.textContent):[]}"""
def said(x,r,q):return x.evaluate("([r,q])=>{const k=Object.keys(localStorage).find(k=>k.startsWith('quiz-answers-'));return(JSON.parse(localStorage.getItem(k)||'{}')[r]||{})[q]||''}",[r,q])
def george(b,W,H):
    "One person with only a television and its remote plays a whole quiz, and looks at the results the next morning. Nothing but arrows, OK and Back is pressed"
    year=lambda t,a:{'t':t,'a':a,'n':'','p':1,'y':'number','x':{'n':a,'win':'close','as':'year','by':0,'unit':'','lo':'','hi':''}};at=f' at {W}x{H}'
    L=[R('rnd00001','Cryptic clues',3,[('Gegs (9,4)','Scrambled eggs'),('Flower of London? (6)','Thames'),('Listen, rearranged, is very quiet (6)','Silent')],open='end'),
       {**R('rnd00002','The Marlows',1,[('What was the name of our dog in the Whitby days?','Biscuit'),('How many times did Dad fail his driving test?','3'),('What did Tom break at Aunt Joan’s wedding?','Vase')]),'show':'each'},
       {**R('rnd00003','When was it?',5,[]),'show':'each','q':[year('In which year did the Titanic sink?','1912'),year('When was Julius Caesar killed?','44 BC')]},
       {**R('rnd00004','Put them in order',7,[]),'show':'each','q':[{'t':'Put these in order of size','a':'Ant, Cat, Horse','n':'','p':3,'y':'order','x':{'l':[{'t':'Ant'},{'t':'Cat'},{'t':'Horse'}],'top':'Smallest','end':'Largest'}}]}]
    code,key=newquiz(cams=False,intro={'on':False},prank={'on':False},how=True,title='The Marlow Quiz',win={'on':False},interval={'on':True,'after':2,'title':'Interval','mins':10,'pic':'tea','lines':[]},rounds=L)
    run=page(b,f'run.html#{code}-{key}',1100,760);run.wait_for_selector('#next');x=page(b,'',W,H,tv=True);m=Remote(x)
    def to(t,most=14):
        "The quizmaster goes on until a screen has these words"
        for _ in range(most):
            if t in x.inner_text('#root'):x.wait_for_timeout(750);ready(x);return
            was=x.inner_text('#root')
            nxt(run,350)
            for _ in range(40):
                if 'screens change in a few seconds' not in run.inner_text('body'):break
                run.wait_for_timeout(200)
            # The television can be behind the controls. One Next too many would pass the screen that is looked for
            for _ in range(15):
                if x.inner_text('#root')!=was:break
                x.wait_for_timeout(200)
        ok(False,f'the screen with {t!r} never came{at}')
    for i,c in enumerate(code):m.go(f'#ckeys [data-k={c}]');m.ok()
    x.wait_for_selector('#tvway:not([hidden])');x.wait_for_timeout(500);ready(x)
    ok(m.at('[data-w=phones]'),'the highlight starts on watching'+at);m.go('[data-w=here]');m.ok(400);ready(x)
    for c in 'GEORGE':
        if x.locator('#tkeys .word[title=George]').count() and x.locator('#tkeys .word[title=George]').is_visible():m.go('#tkeys .word[title=George]');m.ok();break
        m.go(f'#tkeys [data-k={c}]');m.ok()
    m.go('#tkeys [data-k=done]');m.ok(900);others=[far(b,'#'+code,390,700,n) for n in ('Asha','Joan')]
    for p,t in zip(others,('Asha','Aunt Joan')):join(p,t)
    # Read out: only the box that is asked for has the letters
    to('How it works');ok(not x.evaluate(LINES),f"rules cut in half{at}: {x.evaluate(LINES)}");to('All questions');m.go('#root .af input');m.ok(300);ok(x.locator('#pad').is_visible(),'letters for the first clue'+at)
    ok(x.evaluate("[...document.querySelectorAll('input')].filter(i=>i.offsetParent&&!i.closest('#pad')).length")==0 and x.locator('#root .recap li:visible').count()==1,'one question and one box on the screen while the letters are up'+at)
    m.go('#pad [data-k=done]');m.ok(300);ok('Flower of London' in x.inner_text('#root'),'Skip goes on to the next clue'+at);m.type('Thames');ok(m.at('#pad [data-k=done]'),'a whole word takes the highlight to Done'+at);m.ok(300);ok(said(x,'rnd00001',1)=='Thames','the second clue has Thames'+at);m.press('Escape')
    # The letters go with the question
    to('Whitby');ok(x.locator('#pad').is_visible(),'letters come up with a question that has to be typed'+at);m.type('Bis');mid=said(x,'rnd00002',0);nxt(run,0)
    # A press before the television has the next question belongs to the one that is still up. These come right after it
    x.wait_for_function("()=>document.querySelector('#root .q h2')?.innerText.includes('driving test')");[x.keyboard.press('Enter',delay=20) for _ in range(3)];x.wait_for_timeout(700)
    ok('driving test' in x.inner_text('#root') and mid=='Bis' and said(x,'rnd00002',0)=='Bis' and said(x,'rnd00002',1)=='' and x.inner_text('#pad .pad-box b')=='',f"what was typed stays with its own question when the quiz moves on, and a press at that moment types nothing{at}: {said(x,'rnd00002',0)!r} {said(x,'rnd00002',1)!r}")
    x.wait_for_timeout(1300);ready(x);ok(m.at('.pad-figures'),'“How many” starts with figures'+at);n=m.n;m.type('3');m.done();ok(said(x,'rnd00002',1)=='3' and m.n-n<8,f'3 took {m.n-n} presses{at}')
    for _ in range(3):m.ok(200)
    ok(said(x,'rnd00002',1)=='3',f"pressing OK after Done changes nothing{at}: {said(x,'rnd00002',1)!r}");to('Aunt Joan’s wedding');x.keyboard.type('vase',delay=60);x.keyboard.press('Enter');x.wait_for_timeout(300);ok(said(x,'rnd00002',2)=='Vase' and not x.locator('#pad').count(),f"typed on a keyboard with letters{at}: {said(x,'rnd00002',2)!r}")
    # The interval says what is left, and Help does
    to('Interval');t=x.inner_text('#todo');ok('2 questions to finish' in t,f'the interval says what is left{at}: {t}');m.go('#hb');m.ok(300);ok('2 questions to finish' in x.inner_text('#howdo .now') and m.at('.now [data-go]'),'Help says so too, with the button first'+at);m.ok(400)
    # Finishing them from the list
    ok(x.locator('#ms').is_visible() and 'Gegs' in x.inner_text('#ms .card_') and x.locator('#pad').is_visible(),'the first clue left, with its letters'+at);box=x.evaluate("()=>{const p=document.getElementById('pad').getBoundingClientRect(),h=document.querySelector('.card_ h4').getBoundingClientRect(),e=document.querySelector('#ms>header').getBoundingClientRect();return h.top>=e.bottom-1&&h.bottom<=p.top+1}");ok(box,'its words are in sight above the letters'+at)
    m.type('Scrambled');m.type('Eggs');ok(m.at('[data-k=done]'),'and Done after both words'+at);m.ok(400);ok(said(x,'rnd00001',0)=='Scrambled Eggs',f"the first clue{at}: {said(x,'rnd00001',0)!r}");ok('Listen' in x.inner_text('#ms .card_'),'then the next one left'+at);m.press('Escape');m.press('Escape');ok(x.locator('#ms').is_hidden(),'Back twice goes back to the quiz'+at)
    # Years, with BC apart
    to('How it works',3);ok(not x.evaluate(LINES),f"rules cut in half{at}: {x.evaluate(LINES)}");to('Titanic');n=m.n;m.type('1912');ok(said(x,'rnd00003',0)=='1912' and m.at('[data-k=done]') and m.n-n<8,f"1912 took {m.n-n} presses{at}: {said(x,'rnd00003',0)!r}");m.ok(300)
    for _ in range(3):m.ok(200)
    ok(said(x,'rnd00003',0)=='1912',f"pressing OK after Done leaves the year as it was{at}: {said(x,'rnd00003',0)!r}");to('Julius Caesar');walk(x,'a year',W,H);m.type('44');m.go('#pad [data-k=BC]');m.ok();ok(said(x,'rnd00003',1)=='44 BC' and m.at('[data-k=done]'),f"44 BC{at}: {said(x,'rnd00003',1)!r}");m.ok()
    to('Put them in order');to('How it works',3);t=x.inner_text('#root');ok('rag' not in re.sub('ragged','',t),f'nobody with a remote is told to drag{at}');ok(not x.evaluate(LINES),f"rules cut in half{at}: {x.evaluate(LINES)}")
    to('Last chance',20);ok(m.at('[data-finish]'),'at Last chance the highlight is on finishing'+at);walk(x,'Last chance',W,H);m.ok(400);ok('Biscuit' not in x.inner_text('#ms') and x.locator('#pad').is_visible(),'and it opens what is left'+at);m.go('#pad [data-k=own]');m.ok();x.keyboard.insert_text('Silent');x.wait_for_timeout(200);x.keyboard.press('Enter');x.wait_for_timeout(300);ok(said(x,'rnd00001',2)=='Silent' and m.at('[data-back],.bk-x'),'the last clue is in, and the highlight is on going back'+at);m.ok(300)
    for _ in range(40):
        if run.inner_text('#next').strip()=='See the results':break
        nxt(run,300)
    run.click('#next');x.wait_for_selector('.u-ask [data-u=yes]');x.wait_for_timeout(400);ready(x);m.go('.u-ask [data-u=yes]');m.ok();x.wait_for_selector('.u-res');x.wait_for_timeout(700)
    # The next morning
    x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_timeout(1500);ready(x);ok(m.at('#in'),'one press goes back in'+at);m.ok(1500);ready(x);rows=x.evaluate("()=>{const b=document.getElementById('after').getBoundingClientRect().top;return[...document.querySelectorAll('#lead>div')].map(r=>r.getBoundingClientRect().bottom<=b+1)}")
    ok(len(rows)==3 and all(rows),f'everyone is on the leaderboard{at}: {rows}');ok(m.at('.u-res'),'the highlight is on the results'+at);walk(x,'the next morning',W,H);m.go('#mya');m.ok(400);t=x.inner_text('#ms');ok('Flower of London' in t and 'Thames' in t and '44 BC' in t,'his answers have their questions'+at);m.press('Escape');m.go('.u-res');x.keyboard.press('Enter');x.wait_for_selector('.y-ours');x.wait_for_timeout(600);ready(x)
    seen=set()
    for _ in range(30):
        seen|=set(x.evaluate("()=>[...document.querySelectorAll('#ev .e-rows b,#ev .o-beat,#ev .q-t,#ev .o-said,#ev h2')].filter(e=>{const r=e.getBoundingClientRect(),t=document.querySelector('.sofa').getBoundingClientRect().bottom;return r.width&&r.top>=t-2&&r.bottom<=innerHeight}).map(e=>e.innerText.trim())"));y=x.evaluate('scrollY');m.press('ArrowDown',200)
        small=x.evaluate('tvSmall()');ok(not small,f'the results page, too small to read{at}: {small}')
        if x.evaluate('scrollY')==y and x.evaluate("document.querySelector('.more-down').hidden"):break
    every=x.evaluate("()=>[...document.querySelectorAll('#ev .e-rows b,#ev .o-beat,#ev .q-t,#ev .o-said,#ev h2:not(.sr)')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.trim())");lost=[t for t in every if t not in seen];ok(not lost,f'the results page has parts the arrows never show{at}: {lost}')
    for t in ('George','Asha','Aunt Joan'):ok(any(t in s for s in seen),f'the results page has {t}{at}')
    ok(any('You beat' in t for t in seen),'and says who he beat'+at);x.keyboard.press('Escape');x.wait_for_timeout(1500);ok(x.url.endswith('#'+code),'Back goes back to the quiz'+at);print(f'ok   a whole evening with the remote{at}: {m.n} presses',flush=True)
    for p in (x,run,*others):p.context.close()
def lit(x,ms=6000):
    "Waits until the letters take presses, as somebody does who sees them dimmed: for a moment after they come up by themselves they take none"
    try:x.wait_for_function("()=>{const p=document.getElementById('pad');return!!p&&!p.classList.contains('wait')}",timeout=ms)
    except Exception:pass
# How often the page changes by itself in a second. Each change makes it look again at every button for the highlight, so letters that never rest make a slow television slower with every question
RESTLESS="async()=>{let n=0;const o=new MutationObserver(l=>n+=l.length);o.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});await new Promise(r=>setTimeout(r,1000));o.disconnect();return n}"
def typed(b,W,H):
    "Every kind of question that is typed: its letters come up with everything there is to read still in sight, and one box"
    q=lambda y,t,a,x:{'t':t,'a':a,'n':'','p':1,'y':y,'x':x};at=f' at {W}x{H}'
    K=[(q('vowels','It’s a meal','Fish and chips',{'a':'Fish and chips'}),'FSH'),(q('letters','It’s an animal','Tiger',{'a':'Tiger'}),'T'),(q('clues','What am I?','A clock',{'l':[{'t':'I have hands'},{'t':'I have a face'}],'a':'A clock'}),'I have hands'),(q('first','What does it stand for?','7 days in a week',{'a':'7 days in a week'}),'7'),
       (q('list','Name three kinds of fish','Cod',{'l':[{'t':'Cod'},{'t':'Hake'}],'max':2}),''),(q('free','Why is the sky up?','',{'a':''}),''),(q('number','What does a loaf cost?','£1.40',{'n':'1.40','win':'close','as':'money','by':0,'unit':'£','lo':'','hi':''}),''),(q('number','What time is lunch?','1pm',{'n':'1pm','win':'close','as':'clock','by':0,'unit':'','lo':'','hi':''}),''),(q('number','How long is the song?','3:45',{'n':'3:45','win':'close','as':'long','by':0,'unit':'m','lo':'','hi':''}),'')]
    code,key=newquiz(cams=False,intro={'on':False},prank={'on':False},interval={'on':False},how=True,rounds=[{**R('rnd00001','Odds',1,[]),'show':'each','q':[k for k,_ in K]}]);run=page(b,f'run.html#{code}-{key}',1100,760);run.wait_for_selector('#next');x=page(b,'#'+code,W,H,tv=True);join(x,'George');m=Remote(x);n=0
    for _ in range(40):
        if n==len(K):break
        nxt(run,300)
        if not x.locator('#root .q h2').count() or K[n][0]['t'] not in x.inner_text('#root .q h2'):continue
        k,see=K[n];lit(x);x.wait_for_timeout(300);ready(x);t=f"{k['y']} {k['t']}";ok(x.locator('#pad').is_visible(),f'{t}: no letters{at}');r=x.evaluate(RESTLESS);ok(r<10,f'{t}: the page rests while nothing is pressed{at}: {r} changes in a second')
        out=x.evaluate("""w=>{const p=document.getElementById('pad').getBoundingClientRect(),h=document.querySelector('#root .q h2').getBoundingClientRect(),s=document.getElementById('sheet').getBoundingClientRect();return[h.bottom<=p.top+2&&h.top>=0,parseFloat(getComputedStyle(document.querySelector('#root .q h2')).fontSize),!w||s.height>0&&s.bottom<=p.top+2&&document.getElementById('sheet').innerText.replace(/\\s+/g,' ').includes(w),[...document.querySelectorAll('input')].filter(i=>i.offsetParent&&!i.closest('#pad')).length]}""",see)
        ok(out[0] and out[1]>=24*min(W/1280,H/720) and out[2] and out[3]==0,f'{t}: the question, what there is to read and one box{at}: {out}')
        if k['y']=='list':
            for w in ('Cod','Hake'):m.type(w);m.done()
            v=said(x,'rnd00001',n);ok('Cod' in v and 'Hake' in v,f'two things put in a list{at}: {v!r}')
        elif k['x'].get('as')=='money':
            for c in '1.4':m.go(f"#pad [data-k='{c}']");m.ok()
            m.done();ok(said(x,'rnd00001',n)=='1.4',f"money{at}: {said(x,'rnd00001',n)!r}")
        elif k['x'].get('as')=='clock':m.type('745');m.go('#pad [data-k=pm]');m.ok();ok(said(x,'rnd00001',n)=='7:45pm' and m.at('[data-k=done]'),f"a time{at}: {said(x,'rnd00001',n)!r}")
        elif k['x'].get('as')=='long':m.type('345');m.done();ok(said(x,'rnd00001',n)=='3:45',f"a length of time{at}: {said(x,'rnd00001',n)!r}")
        else:
            # With a space, which a page that writes in the box while somebody types would take away
            for c in 'a b':m.go(f"#pad [data-k='{c.upper()}']");m.ok()
            ok(said(x,'rnd00001',n).split('|')[-1].lower()=='a b',f"{t}: typed{at}: {said(x,'rnd00001',n)!r}")
        n+=1
    ok(n==len(K),f'every kind was asked{at}: {n} of {len(K)}');print(f'ok   every kind that is typed{at}',flush=True);x.context.close();run.context.close()
def alone(b,W,H):
    "Playing alone: the first page, a round of today's quiz and its end"
    x=page(b,'solo.html',W,H,tv=True,signed=False);x.wait_for_selector('#solo button');x.wait_for_timeout(500);keys(x,'ArrowDown');walk(x,'playing alone, the first page',W,H)
    x.goto(B+'solo.html#play=today');x.reload();x.wait_for_selector('.s-play .s-a');done=0
    for n in range(18):
        x.wait_for_timeout(500);walk(x,f'playing alone, question {n+1}',W,H,False)
        if not x.locator('[data-a=back],[data-a=later]').count():pass
        # The letters are up already for a question with one box and nothing to look at
        if not x.evaluate("QZ.pad.isOpen()"):x.evaluate("()=>{const l=[...document.querySelectorAll('.s-a button,.s-a input,.s-foot button')].filter(e=>!e.disabled&&e.offsetParent);l[0]?.focus()}");keys(x,'Enter');x.wait_for_timeout(200)
        if x.evaluate("QZ.pad.isOpen()"):ok(x.evaluate("grifflixTV.back()")=='done' and not x.evaluate("QZ.pad.isOpen()") and x.evaluate("!!document.activeElement.closest('.s-a')"),f'Back takes the letters away and nothing else, at question {n+1} at {W}x{H}')
        for _ in range(12):
            b_=x.locator('.s-foot .solid:visible,.s-foot [data-a=check]:visible,.s-foot [data-a=tell]:visible,.s-foot [data-a=skip]:visible,[data-a=yes]:visible,[data-a=next]:visible').first
            if x.locator('[data-a=next]:visible').count():x.locator('[data-a=next]:visible').first.click();break
            if not b_.count():b_=x.locator('.s-foot [data-a=show]:visible').first
            if b_.count():b_.evaluate('e=>e.click()')
            x.wait_for_timeout(300)
        done+=1
        if x.locator('.s-page:visible').count():break
    ok(x.locator('.s-page:visible').count()==1,f'playing alone, all ten were gone through at {W}x{H}')
    if x.locator('.s-page:visible').count():x.wait_for_timeout(1500);walk(x,'playing alone, the end',W,H)
    x.context.close()
TOOLS="""()=>{const s=document.getElementById('sheet').getBoundingClientRect(),p=document.querySelector('#sheet .y-paper'),q=p.getBoundingClientRect(),t=document.querySelector('#sheet .y-tools').getBoundingClientRect(),u=Math.min(innerWidth/1280,innerHeight/720),tip=document.querySelector('#sheet .y-tip'),out=[...document.querySelectorAll('#sheet .y-tools button,#sheet .y-paper,#sheet .y-tip')].filter(e=>{const r=e.getBoundingClientRect(),at=(x,y)=>{const o=document.elementFromPoint(x,y);return!!o&&(e.contains(o)||o.contains(e))};return!r.width||r.left<s.left||r.right>s.right+1||r.top<s.top-1||r.bottom>s.bottom+1||e!==tip&&![[r.left+5,r.top+5],[r.right-5,r.top+5],[r.left+5,r.bottom-5],[r.right-5,r.bottom-5]].every(a=>at(...a))}).map(e=>tvName(e));return{out,ring:document.activeElement===p&&q.bottom+14*u>t.top+1,tip:tip.textContent,at:[q.left,q.top,q.width].map(Math.round)}}"""
def paper(b,W,H):
    "Drawing with the remote in a quiz that runs itself, with somebody on a phone: every tool is in sight with the pen away, up and down, the paper stays where it is, and the arrows reach every tool"
    for y,x,cams in (('draw',{'by':'vote'},False),('draw',{'by':'vote'},True),('sketch',{'secret':'A penguin on holiday'},True)):
        code,key=quiz([Z('Draw a horse',y,x)],cams=cams);p,start=person(b,code,key);tv=phone(b,code,'Cat',True);tv.set_viewport_size({'width':W,'height':H});start();t=f"{y}{' with cameras' if cams else ''} at {W}x{H}"
        if y=='sketch':
            p.wait_for_selector('#notme');p.click('#notme');tv.wait_for_selector('#ready');tv.wait_for_timeout(500);keys(tv,'Enter')
        tv.wait_for_selector('#sheet .y-paper');tv.wait_for_function("()=>{const e=document.getElementById('u-say');return!e||e.hidden}");tv.wait_for_timeout(800);ready(tv);ok(tv.evaluate("document.activeElement.matches('.y-paper')"),f'{t}: the highlight starts on the paper');spots=[]
        def look(n):
            tv.wait_for_timeout(300);s=tv.evaluate(TOOLS);ok(not s['out'],f"{t}, {n}: not all in sight: {s['out']}");ok(not s['ring'],f'{t}, {n}: the highlight on the paper covers the colours');spots.append(s['at']);return s
        look('to begin with');keys(tv,'Enter');s=look('the pen taken up');ok('OK puts the pen down' in s['tip'],f"{t}: how to draw: {s['tip']}")
        if SHOTS:tv.screenshot(path=f"{SHOTS}/tv-{W}-paper-{y}{'-cams' if cams else ''}.png")
        keys(tv,'Enter',*['ArrowRight']*8,*['ArrowDown']*4);look('the pen down');keys(tv,'Enter');look('the pen lifted');ok(app_back(tv)=='done' and tv.evaluate("document.querySelector('#sheet .y-pen').hidden&&document.getElementById('leave').hidden"),f'{t}: Back puts the pen away, and doesn’t leave the quiz');look('the pen put away')
        ok(all(max(abs(a-b) for a,b in zip(s,spots[0]))<3 for s in spots),f'{t}: the paper moves: {spots}');keys(tv,'ArrowDown');look('on the colours');keys(tv,'ArrowDown');look('on the last row');tv.evaluate("document.querySelector('#sheet .y-paper').focus()");walk(tv,t.split(' at ')[0],W,H)
        for q in (tv,p):q.context.close()
# Teams that need no page of their own. Each answers what is open, some of them wrongly
TEAMS="""([api,code,names])=>{window.bots=names.map((n,i)=>{const w=new WebSocket(api.replace('http','ws')+'/live/'+code);w.onopen=()=>{w.send(JSON.stringify({in:{place:'',on:1}}));w.send(JSON.stringify({join:{n,other:true}}))};w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data),f=m.frame;if(m.team)w.me=m.team.id;if(f?.k==='q'&&f.rid&&!f.ans&&w.did!==f.rid+f.i){w.did=f.rid+f.i;setTimeout(()=>w.send(JSON.stringify({ans:{r:f.rid,q:f.i,t:f.o[(i+f.i)%3?0:1]}})),100)}};setInterval(()=>w.readyState===1&&w.send('ping'),8000);return w})}"""
WHOLE="""()=>{const l=document.getElementById('lead').getBoundingClientRect(),u=Math.min(innerWidth/1280,innerHeight/720),out=[],rows=[...document.querySelectorAll('#lead>div')];for(const r of rows){const q=r.getBoundingClientRect(),n=r.children[1],g=document.createRange();g.selectNodeContents(n);const t=g.getBoundingClientRect(),h=t.height*.12,a=document.elementFromPoint(t.left+4,t.top+t.height/2);
  if(t.top+h<l.top-1||t.bottom-h>l.bottom+1)out.push(n.innerText+' is cut off, '+[t.top,t.bottom,l.top,l.bottom].map(Math.round));else if(!r.contains(a))out.push(n.innerText+' is covered by '+(a?.className||a?.id));if(t.top+h<q.top-2||t.bottom-h>q.bottom+2)out.push(n.innerText+' runs into the next row');for(const e of [n,...r.querySelectorAll('u,b')])if(parseFloat(getComputedStyle(e).fontSize)<24*u-.3)out.push(e.innerText+' is '+getComputedStyle(e).fontSize)}return[rows.length,out]}"""
def board(b,W,H):
    "The leaderboard in the middle of a quiz and the last one, with four, six, eight and twelve teams: every row is whole, and nothing lies over it, with the line on what everybody got between them, and with the buttons and without"
    names=['Ann','Bob','The Upstairs Flat and the Dog','Cat','Dan','Eve','Flo','Gwilym','Huw','Ines','Joan','Kit and Wren'];three=['Yes','No','Maybe']
    for n in(4,6,8,12):
        code,key=newquiz(cams=False,how=True,after=1,sides='people',plays=False,between=True,win={'on':False},intro={'on':False},prank={'on':False},interval={'on':False},rounds=[R('rnd00001','One',1,[(f'Is it {i}?','Yes',three) for i in range(4)],show='each'),R('rnd00002','Two',2,[('Is it now?','Yes',three)],show='each')]);run=page(b,f'run.html#{code}-{key}',1100,760);run.wait_for_selector('#next');x=page(b,'#'+code,W,H,tv=True);x.wait_for_selector('#tvway [data-w=phones]',state='visible');x.wait_for_timeout(300);x.click('#tvway [data-w=phones]');run.evaluate(TEAMS,[API,code,names[:n]]);run.wait_for_function("()=>bots.every(w=>w.me)")
        def scores(last=''):
            for _ in range(40):
                if x.locator(f'#scores{last} #lead>div').count():break
                nxt(run,350)
            x.wait_for_function("s=>document.querySelector('#scores'+s+' #lead.crowned')",arg=last,timeout=15000);x.wait_for_timeout(700)
        scores();ok('Between you' in x.inner_text('#root'),f'the line under {n} teams at {W}x{H}')
        l=x.evaluate("()=>[...document.querySelectorAll('#lead>div')].filter(e=>+e.dataset.s>0&&/^(transparent|rgba\\(0, 0, 0, 0\\))$/.test(getComputedStyle(e.querySelector('i')).backgroundColor)).map(e=>e.innerText)");ok(not l,f'every team with points has a bar that can be seen, with {n} teams at {W}x{H}: {l}')
        for on in(True,False):
            # A press brings the buttons, which go by themselves after a while
            x.keyboard.press('ArrowRight') if on else x.evaluate('quizPlay.rest()');x.wait_for_timeout(400)
            w='with the buttons' if on else 'without them';c,l=x.evaluate(WHOLE);ok(c==n and x.locator('#strip').is_visible()==on and not l,f'the leaderboard with {n} teams at {W}x{H}, {w}: {c} rows, {l}')
            if SHOTS:x.screenshot(path=f"{SHOTS}/tv-{W}-board-{n}{'' if on else '-rest'}.png")
        scores('.last');c,l=x.evaluate(WHOLE);ok(c==n and not l,f'the final leaderboard with {n} teams at {W}x{H}: {c} rows, {l}')
        if SHOTS:x.screenshot(path=f'{SHOTS}/tv-{W}-board-{n}-last.png')
        print(f'ok   the leaderboards with {n} teams at {W}x{H}',flush=True);x.context.close();run.context.close()
def things(b,W,H):
    "Two truths and a fib, written with the remote by whoever is up, where everybody has a television: the words keep their spaces, the fib is named, and the other one can choose"
    code,key=quiz([Z('Two truths and a fib about childhood','fib',{'secret':'Write two true things about you, and one that isn’t'})],auto={'on':True,'read':3,'think':60,'tell':3});r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G=[]
    for n in('George','Ann'):x=page(b,'#'+code,W,H,tv=True,signed=False);join(x,n);G.append(x)
    r.click('#next');r.wait_for_function("()=>true")
    for _ in range(150):
        up=[x for x in G if x.locator('.y-three input').first.is_visible()]
        if up:break
        G[0].wait_for_timeout(200)
    x=up[0];other=G[1-G.index(x)];m=Remote(x);m.go('.y-three input');m.ok(700);want=('Met a queen','Been to Peru','Never had a dog')
    for i,t in enumerate(want):
        lit(x);x.wait_for_timeout(200);ready(x)
        for c in t:m.go(f"#pad [data-k='{c.upper()}']");m.ok(60)
        m.done();x.wait_for_timeout(500)
    l=x.evaluate("()=>[...document.querySelectorAll('.y-three input')].map(i=>i.value.toLowerCase())");ok(l==[t.lower() for t in want],f'three things with their spaces at {W}x{H}: {l}')
    if SHOTS:x.screenshot(path=f'{SHOTS}/tv-{W}-things.png')
    ready(x);m.go('.y-three button');m.ok(500);other.wait_for_selector('#sheet .y-pick button',timeout=20000);t=other.inner_text('#sheet').lower();ok(all(w.lower() in t for w in want),f'and the other one reads them so at {W}x{H}: {t!r}');print(f'ok   two truths and a fib with the remote at {W}x{H}',flush=True)
    for p in(*G,r):p.context.close()
def who(b,W,H):
    "Whom a question is about can be read all the time by somebody who plays on the television, also beside the clock and what there is to choose or to type"
    Q=lambda t,o:Z(t,'knows',{'secret':'This one’s about you. Give the honest answer','o':o});code,key=quiz([Q('Where would they rather be?',['Mountains','The sea','The sofa']),Q('What’s their favourite biscuit?',[]),Q('Which of these would they never, ever eat, not even for a hundred pounds?',['A whole raw onion on its own','Cold porridge from yesterday','Cheese that has gone blue'])],auto={'on':True,'read':3,'think':40,'tell':3})
    r=page(b,'guide.html',1100,720);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');x=page(b,'#'+code,W,H,tv=True);join(x,'George');a=phone(b,code,'Ann');r.click('#next')
    for i in range(3):
        a.wait_for_function("()=>/about you/.test(document.getElementById('sheet').innerText)",timeout=60000)
        if i==1:f=a.locator('.y-t input');f.fill('Custard creams');f.press('Enter')
        else:a.locator('.y-pick button').nth(1).click()
        x.wait_for_function("()=>/What did they say/.test(document.getElementById('root').innerText)&&document.querySelector('#sheet .yin :is(button,input)')?.getClientRects().length>0",timeout=20000);x.wait_for_timeout(900)
        s=x.evaluate("()=>{const u=Math.min(innerWidth/1280,innerHeight/720),q=document.querySelector('#root .q').getBoundingClientRect(),n=document.querySelector('#root .y-up b'),r=n.getBoundingClientRect(),h=document.querySelector('#root .q h2').getBoundingClientRect(),z=r.height/n.offsetHeight||0,f=parseFloat(getComputedStyle(document.querySelector('#root .q h2')).fontSize)*.25;return{name:n.innerText,size:parseFloat(getComputedStyle(n).fontSize)*z/u,seen:r.height>0&&r.top>=q.top-1&&r.bottom<=q.bottom+1,apart:r.left>=h.right-2||r.top>=h.bottom-2,h2:h.top+f>=q.top-1&&h.bottom-f<=q.bottom+2}}")
        if SHOTS:x.screenshot(path=f'{SHOTS}/tv-{W}-who-{i}.png')
        ok(s['name']=='Ann' and s['size']>=23.5 and s['seen'] and s['apart'] and s['h2'],f'question {i+1} says whom it is about at {W}x{H}: {s}')
        if i==1:x.locator('#sheet input').focus();keys(x,'Enter');x.wait_for_selector('#pad');x.wait_for_timeout(500);spell(x,'SOCKS');x.locator('#pad [data-k=done]').click()
        else:x.locator('#sheet .y-pick button').first.focus();keys(x,'Enter')
    print(f'ok   whom a question is about at {W}x{H}',flush=True)
    for p in(x,a,r):p.context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        PARTS=dict(evening=evening,george=george,typed=typed,alone=alone,paper=paper,board=board,who=who,things=things)
        for W,H in SIZES:
            for f in [PARTS[a] for a in ARGS if not a[0].isdigit()] or engine.share(PARTS.values()):b=engine.launch(pw,args=CAMS if f is paper else ());f(b,W,H);b.close()
    print(f'{len(bad)} FAILED' if bad else 'All right');sys.exit(1 if bad else 0)
