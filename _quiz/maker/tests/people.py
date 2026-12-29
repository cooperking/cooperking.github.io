# People in different homes for the tests of leagues: each with a browser, a place in the world and a clock that is moved. The service is its own code on a pretend Cloudflare: node maker/tests/league.mjs serve
import os,sys,re,json,subprocess,datetime,random,time,urllib.parse,urllib.request as U
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(HERE)))
from kit import *
PORT=int(os.environ.get('LEAGUE_PORT','8420'));SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t,flush=True)
    if not v:bad.append(t)
def shot(x,n,full=False):
    if SHOTS:x.screenshot(path=os.path.join(SHOTS,n+'.png'),full_page=full)
def serve(at):sv=subprocess.Popen(['node',os.path.join(HERE,'league.mjs'),'serve',str(PORT),at],stdout=subprocess.PIPE);sv.stdout.readline();return sv
def raw(p,o,ip='z'):return json.loads(U.urlopen(U.Request(f'http://localhost:{PORT}{p}',data=json.dumps(o).encode(),method='POST',headers={'x-ip':ip})).read())
def person(b,name,w=390,h=844,tv=False,zone='Europe/London'):
    c=b.new_context(viewport={'width':w,'height':h},timezone_id=zone,permissions=['clipboard-read','clipboard-write'],accept_downloads=True,**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1'} if tv else {'has_touch':w<900}))
    c.add_init_script('navigator.share=undefined');c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort())
    # A page is told where the leagues' service is, and whose home it is in, by its address. Requests that a script turns aside don't do: solo.html has a service worker, and in Safari's engine nothing that such a page asks can be turned aside any more
    c.add_init_script("Object.defineProperty(window,'QUIZ_API',{get:()=>%s,set(){}})"%json.dumps(f'http://localhost:{PORT}/as/{urllib.parse.quote(name)}'));connect(name)
    x=c.new_page();x.on('request',lambda q:q.url.startswith(API+'/') and ok(False,f'{name}’s page asks another service than the leagues’ own: {q.url[:120]}'));x.on('pageerror',lambda e:ok(False,f'an error in {name}’s page: {str(e)[:300]}'));x.set_default_timeout(15000);return x
def connect(name,on=True):
    "Whether the service can be reached from somebody's home"
    raw('/cut',{'who':name,'on':not on})
def when(xs,iso):
    "Moves everybody's clock, and the service's, to a time in UTC"
    t=datetime.datetime.fromisoformat(iso).replace(tzinfo=datetime.timezone.utc);raw('/clock',{'at':int(t.timestamp()*1000)})
    for x in xs:x.context.clock.set_system_time(t)
def typed(x,box,t):
    "Fills a box in. A television has its letters up instead, and takes what is typed until OK"
    if x.evaluate("()=>!!window.QZ?.pad?.isOpen?.()"):x.keyboard.type(t,delay=40);x.keyboard.press('Enter');x.wait_for_timeout(500);return
    b=x.locator(box).first
    if b.evaluate("e=>e.readOnly"):b.focus();x.keyboard.type(t)
    else:b.fill(t)
def check(x):
    if x.locator('[data-a=check]').is_visible() and x.locator('[data-a=check]').is_enabled():x.click('[data-a=check]')
def play(x,wrong=(),say={},stop=99):
    "Plays the quiz that is open by its own controls where an answer is pressed or typed, and leaves the rest to I don't know. wrong: the ones to get wrong, from 0. say: words to type or press for some of them. stop: leaves before that one. Gives the score it ends with"
    x.wait_for_selector('.s-play h2');lost=0;until=time.time()+240
    while time.time()<until:
        x.wait_for_timeout(120)
        if x.locator('.s-page').count():break
        if x.locator('.s-band').count():
            b=x.locator('.s-band [data-a=no],.s-band [data-a=next]')
            if b.count():b.first.click();x.wait_for_timeout(200)
            continue
        if not x.locator('.s-all b').count():continue
        i=int(x.inner_text('.s-all b'))-1
        if i>=stop:x.click('[data-a=leave]');return None
        q=x.evaluate("i=>{const T=QZ.aloneTest,q=T.BY.get(T.game.ids[i]).q;return{y:q.y||(q.o?'choice':'text'),a:q.y==='bluff'||q.y==='buzzer'?q.x.a.split(' / ')[0]:q.y==='number'?String(q.x.n):q.y&&QZ.kindOf(q).pretend?QZ.kindOf(q).pretend(q,true):q.o?q.a:(q.a||'').split(' / ')[0]}}",i);y=q['y']
        if y in('choice','bluff'):
            l=x.locator('.s-a [data-v]');t=[e.get_attribute('data-v') for e in l.all()];l.nth(t.index(say[i]) if say.get(i) in t else next(k for k,v in enumerate(t) if (v==q['a'])!=(i in wrong))).click()
        elif i in say and y in('text','buzzer','vowels','first','jumble','number','clues'):
            typed(x,'.s-a input',say[i]);check(x);x.wait_for_timeout(250)
            if y=='clues' and x.locator('.s-slip').count():say={k:v for k,v in say.items() if k!=i};wrong=(*wrong,i)
        elif i not in wrong and y in('text','buzzer','vowels','first','jumble','number','clues'):typed(x,'.s-a input',q['a'].split('|')[-1]);check(x)
        elif y in('truth','odd') and i not in wrong:
            r=x.evaluate("i=>{const T=QZ.aloneTest,q=T.BY.get(T.game.ids[i]).q;return q.y==='truth'?(q.x.w||['True','False'])[q.x.r]:q.x.l.find(o=>o.r).t}",i);x.locator('.s-a button',has_text=re.compile('^\\W*[A-F]?\\s*'+re.escape(r)+'$')).first.click()
        elif y=='pics':
            r=x.evaluate("i=>{const T=QZ.aloneTest;return T.BY.get(T.game.ids[i]).q.x.l.find(o=>o.r).id}",i);l=x.locator('.s-a [data-f]');t=[e.get_attribute('data-f') for e in l.all()];l.nth(next(k for k,v in enumerate(t) if (v!=r)==(i in wrong))).click()
        elif y=='higher':
            # One press for each thing in the chain, and there is nothing else to press but Skip. The next one is up a moment after a press, and a second press in between begins that moment again
            t=x.inner_text('.s-a .y-ktip');f=q['a'].split()[int(t.split()[0])-1][0];x.locator(f".s-a [data-f={f if i not in wrong else 'l' if f=='h' else 'h'}]").first.click();x.wait_for_function("t=>!!document.querySelector('.s-band,.s-page')||document.querySelector('.s-a .y-ktip')?.innerText!==t",arg=t)
        elif x.evaluate("()=>!!window.QZ?.pad?.isOpen?.()"):x.evaluate("()=>QZ.pad.shut()");x.wait_for_timeout(200);x.locator('[data-a=skip]:visible,[data-a=aloud]:visible').first.click()
        elif x.locator('[data-a=show]:visible').count():x.click('[data-a=show]')
        elif x.locator('[data-a=aloud]').count():x.click('[data-a=aloud]')
        else:x.click('[data-a=skip]')
    try:x.wait_for_selector('.s-page')
    except Exception:raise AssertionError(f"The quiz doesn’t come to its end. The page shows: {' '.join(x.inner_text('body').split())[:400]}") from None
    x.wait_for_timeout(1600);h=x.locator('.s-page h1').get_attribute('aria-label');return h and h.split(' out')[0]
