# A family at a quiz that runs itself: people with habits of their own (quick, slow, wrong first, does nothing), on phones, a laptop and a television with its remote, who answer every kind of question from start to answer as they would.
# For other tests: Family(pw, questions, who) plays, and `asked` has what each person saw and when. FAST=1 shortens the reading and the answers, never the time to think
import os,sys,time,json,re,random
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine
SITE=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site')
def pack(id):
    "The questions of a ready-made pack"
    d=json.load(open(f'{SITE}/library-{id}.json'));return d['q'] if 'q' in d else [q for r in d['rounds'] for q in r['q']]
def clean(b,l):
    "Questions as they are once somebody has chosen them from the ready-made list. b: a browser"
    x=page(b,'solo.html',500,500);x.wait_for_function('()=>!!window.QZ?.kindOf');o=x.evaluate("l=>l.map(q=>{const o=QZ.typed.oneAnswer({t:'',a:'',n:'',p:1,...JSON.parse(JSON.stringify(q))});for(const k of ['lv','in','age','f','u','x3','sum','was','pk'])delete o[k];if(o.y==='wall')o.x.tries??=4;if(o.y)o.a=QZ.kindOf(o).words(o);return o})",l);x.context.close();return o
way=lambda a:[w.strip() for w in str(a).split(' / ')][-1]
# What a page keeps while a quiz is played: every change of what is on it, with the time
LOG="""()=>{window.__log=[];let was='';const see=()=>{const g=i=>{const e=document.getElementById(i);return e&&!e.hidden&&e.offsetParent?e.innerText.replace(/\\s+/g,' ').trim():''},t=[g('root').slice(0,900),g('sheet').slice(0,900),g('todo'),g('clock')],k=t.slice(0,3).join('|');if(k===was)return;was=k;__log.push([Date.now(),...t])};
new MutationObserver(()=>{clearTimeout(window.__lt);window.__lt=setTimeout(see,60)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});see()}"""
class Remote:
    "Somebody with a remote: arrows, OK and Back, each press towards what they can see"
    def __init__(s,x):s.x=x;s.lost=[]
    def press(s,k,ms=70):s.x.keyboard.press(k);s.x.wait_for_timeout(ms)
    def ok(s):s.press('Enter',130)
    def go(s,sel,most=40,has=None):
        find="""([sel,has])=>{const t=[...document.querySelectorAll(sel)].find(e=>e.getBoundingClientRect().width>0&&!e.disabled&&(has===null||e.innerText.replace(/\\s+/g,' ').trim()===has||e.innerText.replace(/^[A-F]\\s+/,'').replace(/\\s+/g,' ').trim()===has||(e.getAttribute('aria-label')||'')===has||e.dataset.k===has)),a=document.activeElement;if(!t)return'none';if(a===t||t.contains(a))return'';const r=a.getBoundingClientRect(),q=t.getBoundingClientRect(),dx=(q.left+q.right-r.left-r.right)/2,dy=(q.top+q.bottom-r.top-r.bottom)/2,row=Math.abs(dy)<Math.max(r.height,q.height)*.6,col=q.left<r.right-4&&q.right>r.left+4;return row?dx>0?'ArrowRight':'ArrowLeft':col||Math.abs(dy)>=Math.abs(dx)?dy>0?'ArrowDown':'ArrowUp':dx>0?'ArrowRight':'ArrowLeft'}"""
        for _ in range(most):
            d=s.x.evaluate(find,[sel,has])
            if not d:return True
            if d=='none':s.lost.append(f'nothing to go to: {sel} {has}');return False
            was=s.x.evaluate('()=>{window.__a=document.activeElement}');s.press(d)
            if s.x.evaluate('()=>window.__a===document.activeElement'):s.press('ArrowDown' if d in('ArrowLeft','ArrowRight') else 'ArrowRight')
        s.lost.append(f'never got to {sel} {has}');return False
    def type(s,w):
        for c in str(w).lower():
            if not s.x.locator('#pad').is_visible():s.x.keyboard.type(c,delay=20);continue
            s.go('#pad [data-k]',has=' ' if c==' ' else c.upper()) and s.ok()
    def done(s):s.go('#pad [data-k=done]') and s.ok()
class Person:
    "habit: quick, slow, wrong (first wrong, then puts it right), part (does half and stops), nothing"
    def __init__(s,x,name,habit,tv=False):s.x=x;s.n=name;s.habit=habit;s.tv=tv;s.r=Remote(x) if tv else None;s.todo=None;s.at=0;s.q=None
    # ---- One press, by finger, mouse or remote
    def tap(s,sel,has=None):
        if s.tv:return s.r.go(sel,has=has) and (s.r.ok() or True)
        l=s.x.locator(sel)
        if has is not None:
            i=s.x.evaluate("([s,h])=>[...document.querySelectorAll(s)].findIndex(e=>e.offsetParent&&!e.disabled&&(e.innerText.replace(/\\s+/g,' ').trim()===h||e.innerText.replace(/^[A-F]\\s+/,'').replace(/\\s+/g,' ').trim()===h||(e.getAttribute('aria-label')||'')===h))",[sel,has])
            if i<0:raise LookupError(f'{sel} {has!r}')
            l=l.nth(i)
        else:l=l.locator('visible=true').first
        l.click(timeout=4000);return True
    def type(s,t,sel='#sheet input:visible, #root input:visible, #sheet textarea:visible'):
        if s.tv:s.r.type(t);return
        f=s.x.locator(sel).first;f.fill('');f.press_sequentially(str(t),delay=25)
    def enter(s,sel='#sheet input:visible, #root input:visible'):
        if s.tv:s.r.done()
        else:s.x.locator(sel).first.press('Enter')
    # ---- What to do for each kind: a list of presses, each a function. right: whether it is the right answer
    def plan(s,q,right=True):
        y=q.get('y') or ('choice' if q.get('o') else 'text');x=q.get('x',{});return getattr(s,'do_'+y)(q,x,right)
    def typed(s,a,right):return[lambda:s.type(way(a) if right else 'Banana'),s.enter]
    def do_text(s,q,x,r):return s.typed(q['a'],r)
    def do_choice(s,q,x,r):a=way(q['a']) if way(q['a']) in q['o'] else q['a'];t=a if r else next(o for o in q['o'] if o!=a);return[lambda:s.tap('#root [data-o], #root .tile, #sheet button, #root button',t)]
    def do_truth(s,q,x,r):w=x.get('w') or ['True','False'];i=1 if +int(x.get('r',0)) else 0;return[lambda:s.tap('.yin button',w[i if r else 1-i])]
    def do_odd(s,q,x,r):t=next(o['t'] for o in x['l'] if bool(o.get('r'))==r);return[lambda:s.tap_in('.yin button[data-f]',t)]
    def do_pics(s,q,x,r):t=next(o['id'] for o in x['l'] if bool(o.get('r'))==r);return[lambda:s.tap(f'.yin button[data-f="{t}"]')]
    def tap_in(s,sel,f):
        "The button whose data-f is this"
        i=json.dumps(f,ensure_ascii=False);s.tap(f'{sel}[data-f={i}]')
    def do_several(s,q,x,r):
        l=[o['t'] for o in x['l'] if o.get('r')];w=[o['t'] for o in x['l'] if not o.get('r')];l=l if r else [*l[1:],w[0]]
        return[*[lambda t=t:s.tap_in('.yin button',t) for t in l],*([] if x.get('say') else [s.fin])]
    def do_sort(s,q,x,r):
        g={t.strip():h['n'] for h in x['g'] for t in h['l'].split('\n') if t.strip()};names=[h['n'] for h in x['g']]
        def one():
            t=s.x.inner_text('.yin .y-kcard b');n=g[t]
            if not r:n=next(m for m in names if m!=n)
            s.tap_in('.yin .y-bin','g'+n)
        return[one]*len(g)
    def do_either(s,q,x,r):return[lambda i=i,o=o:s.x.evaluate("i=>{window.__i=i}",i) or s.tap('.yin .y-forks li:nth-child(%d) button'%(i+1),o['a' if r else 'b']) for i,o in enumerate(x['l'])]
    def do_pairs(s,q,x,r):
        l=x['l'];b=[o['b'] for o in l];b=b if r else b[1:]+b[:1]
        def one(i):
            def f():
                if s.x.locator('.yin .y-slot').nth(i).get_attribute('aria-pressed')!='true':s.tap_in('.yin .y-slot','p'+l[i]['a'])
                s.tap_in('.yin .y-tray button','t'+b[i])
            return f
        return[one(i) for i in range(len(l))]
    def do_order(s,q,x,r):
        t=[o['t'] for o in x['l']];t=t if r else [t[1],t[0],*t[2:]]
        now=lambda:s.x.evaluate("()=>[...document.querySelectorAll('.yin .y-sort li button')].map(b=>b.dataset.f.slice(1))")
        def one(i):
            def f():
                l=now()
                if l[i]==t[i]:return
                s.tap_in('.yin .y-sort button','s'+t[i])
                for _ in range(l.index(t[i])-i):s.r.press('ArrowUp',120) if s.tv else s.tap('.yin [data-f=u]')
                s.tap_in('.yin .y-sort button','s'+t[i])
            return f
        return[*[one(i) for i in range(len(t)-1)],lambda:s.tap('.yin [data-f=ok]') if s.x.locator('.yin [data-f=ok]').count() else None,s.fin]
    def do_wall(s,q,x,r):
        g=[list(h['l']) for h in x['g']]
        # After a wrong go the four stay chosen, and are let go one by one
        def let():
            for w in s.x.evaluate("()=>[...document.querySelectorAll('.yin .y-brick[aria-pressed=true]')].map(e=>e.dataset.f)"):s.tap_in('.yin .y-brick',w)
        def four(l):return[let,*[lambda w=w:s.tap_in('.yin .y-brick','w'+w) for w in l],lambda:s.tap('.yin [data-f=go]') if s.x.locator('.yin [data-f=go]').count() else None]
        return sum([four(l) for l in g[:3]],[]) if r else sum([four([g[i][0],g[(i+1)%4][1],g[(i+2)%4][2],g[(i+3)%4][3]]) for i in range(4)],[])
    def do_list(s,q,x,r):
        l=[way(o['t']) for o in x['l']][:int(x.get('max') or 5)];l=l if r else ['Banana split','Wellington boot'][:len(l)]
        return[f for t in l for f in (lambda t=t:s.type(t),lambda:s.tap('.yin [data-f=add]') if not s.tv else s.r.done())]+([] if len(l)==int(x.get('max') or 5) else [s.fin])
    def do_blanks(s,q,x,r):
        a=[way(t) for t in re.findall(r'\[([^\]]*)\]',x['t'])]
        if x.get('pick'):return[lambda t=t:s.tap_in('.yin .y-tray button','t'+t) for t in (a if r else a[::-1])]
        def one(i):return lambda:s.x.locator('.yin input').nth(i).fill(a[i] if r else 'eel') if not s.tv else (s.letters(f'.yin input[aria-label="Blank {i+1}"]'),s.r.type(a[i] if r else 'eel'),s.r.done())
        return[*[one(i) for i in range(len(a))],lambda:None if s.tv else s.x.locator('.yin input').last.press('Enter')]
    def do_jumble(s,q,x,r):return[lambda c=c:s.tap('.yin .y-key:not(.y-del)',c.upper()) for c in way(x['a']) if c!=' ']+[s.fin] if s.tv and r and q['y']=='jumble' else s.typed(x['a'],r)
    do_vowels=do_first=do_glimpse=do_jumble
    def do_clues(s,q,x,r):return s.typed(x['a'],r)
    do_letters=do_clues
    def do_free(s,q,x,r):
        if s.tv:return s.typed('Because it is',True)
        return[lambda:s.type('Because it always has been that way','.yin textarea'),s.fin]
    def do_number(s,q,x,r):
        as_=x.get('as','');n=str(x['n'])
        if as_=='slide':
            def f():
                if s.tv:s.r.go('.yin input[type=range]');[s.r.press('ArrowRight',30) for _ in range(5)];s.r.ok();return
                i=s.x.locator('.yin input[type=range]');b=i.bounding_box();lo,hi=float(x['lo']),float(x['hi']);k=(float(n)-lo)/(hi-lo) if r else .9;s.x.mouse.click(b['x']+12+(b['width']-24)*k,b['y']+b['height']/2)
            return[f]
        if as_=='long' and not s.tv:
            m=re.findall(r'\d+',n);return[lambda:[s.x.locator('.yin input').nth(i).fill(v) for i,v in enumerate(m[:2] if r else ['1','1'])],lambda:s.x.locator('.yin input').last.press('Enter')]
        if as_=='clock' and not s.tv:
            m=re.match(r'(\d+):?(\d*)\s*([ap])',n.lower());h=int(m[1])%12+(12 if m[3]=='p' else 0);v=f"{h:02}:{int(m[2] or 0):02}" if r else '03:00';return[lambda:s.x.locator('.yin input').first.fill(v),lambda:s.x.locator('.yin input').first.press('Enter')]
        if not r:n=str(int(float(re.sub(r'[^\d.]','',n) or 1)*1.3)+3)
        n=re.sub(r'[^\d.]','',n) if as_!='year' else re.sub(r'\D','',n);return[lambda:s.type(n,'.yin input:visible'),lambda:s.enter('.yin input:visible')]
    def do_pin(s,q,x,r):
        def f():
            if s.tv:s.tap('.yin [data-f=put]');[s.r.press('ArrowRight',30) for _ in range(4)];s.r.ok();return
            b=s.x.locator('.yin .y-map').bounding_box();k=(float(x['x']),float(x['y'])) if r else (.1,.1);s.x.mouse.click(b['x']+b['width']*k[0],b['y']+b['height']*k[1])
        return[f]
    def letters(s,sel):
        "With a remote, OK on a box brings its letters up"
        if s.tv and not s.x.locator('#pad').is_visible():s.r.go(sel) and s.r.ok();s.x.wait_for_timeout(900)
    def do_trail(s,q,x,r):return[f for o in x['l'] for f in ((lambda a=way(o['a']):(s.letters('.yin input'),s.type(a if r else 'Banana','.yin input'))),(lambda:s.r.done() if s.tv else s.tap('.yin [data-f=try]')))]
    def do_higher(s,q,x,r):
        l=[float(re.sub(r'[^\d.\-]','',str(o['v'])) or 0) for o in x['l']]
        def one():
            t=s.x.inner_text('.yin .y-ktip');i=int(t.split(' of ')[0]);up=l[i]>l[i-1];s.tap('.yin [data-f=%s]'%('h' if up==r else 'l'))
        return[one]
    def fin(s):
        if s.tv:
            if s.x.locator('#fin').is_visible():s.tap('#fin')
        elif s.x.locator('#fin').is_visible():s.x.click('#fin')
def sheetq(x):return x.evaluate("()=>{const r=document.getElementById('root');return r?r.innerText.replace(/\\s+/g,' '):''}")
class Family:
    """who: [(name, habit, 'phone'|'laptop'|'tv')]. show: a television that only shows it. The first one made the quiz and plays on that device where maker is set"""
    def __init__(s,pw,qs,who,show=False,rounds=None,shots=None,auto=None,launch=None,**over):
        s.b=engine.launch(pw,args=launch or CAMS);s.qs=qs=clean(s.b,qs);s.shots=shots;s.asked=[];s.trouble=[]
        rounds=[{**r,'q':clean(s.b,r['q'])} for r in rounds] if rounds else [{**R('rnd00001','A round',1,[],show='each'),'q':qs}]
        s.code,s.key=newquiz(**{**dict(title='Family',cams=False,sides='people',plays=True,after=1,how=True,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rules={'now':True},auto=auto or {'on':True,'read':5,'think':20,'tell':7},rounds=rounds),**over})
        s.run=page(s.b,'guide.html',800,600);s.run.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",s.code);s.run.goto(B+f'run.html#{s.code}-{s.key}');s.run.wait_for_selector('#next')
        s.p=[]
        for n,h,d in who:
            x=page(s.b,'#'+s.code,*{'phone':(375,600),'laptop':(1280,720),'tv':(960,540),'wide':(844,390)}[d],tv=d=='tv',signed=False);join(x,n);x.set_default_timeout(20000);x.evaluate(LOG);x.on('pageerror',lambda e,n=n:s.trouble.append(f'{n}: an error in the page: '+str(getattr(e,'stack',e))[:500]))
            if not s.p:s.follow(x,n)
            s.p.append(Person(x,n,h,d=='tv'))
        s.show=None
        if show:s.show=page(s.b,'#'+s.code,960,540,tv=True,signed=False);s.show.click('#tvway [data-w=phones]');s.show.wait_for_timeout(300);s.show.evaluate(LOG)
    def follow(s,x,n):
        "Keeps what the service sends to this page, which says what is on every screen"
        s.f={}
        def heard(d):
            try:m=json.loads(d)
            except Exception:return
            if isinstance(m,dict) and m.get('frame'):s.f=m['frame']
        x.on('websocket',lambda w:w.on('framereceived',heard));x.reload();x.wait_for_timeout(900);join(x,n);x.evaluate(LOG)
    def snap(s,n):
        if not s.shots:return
        for x,w in [*[(p.x,p.n) for p in s.p[:s.few]],*([(s.show,'show')] if s.show else [])]:
            try:x.screenshot(path=f'{s.shots}/{n}-{w}.png')
            except Exception as e:s.trouble.append(f'no picture {n} {w}')
    few=9
    def start(s):s.run.click('#next');s.t0=time.time()
    def screens(s):
        s.p[0].x.wait_for_timeout(20);f=s.f;return flat(f.get('t','') if f.get('k')=='q' else ''),bool(f.get('ans')),'Final leaderboard' if f.get('k')=='board' and f.get('last') else ''
    def play(s,most=600,watch=None):
        "Plays until every question has had its answer. Each person's presses follow their habit"
        i=-1;end=time.time()+most;q=None;answered=False
        while time.time()<end:
            h,ans,txt=s.screens();now=time.time()
            nxt=next((k for k in range(i+1,len(s.qs)) if flat(s.qs[k]['t'])==h and h and not ans),None)
            if nxt is not None and (i<0 or answered or s.qs[nxt]['t']!=s.qs[i]['t']):
                i=nxt;q=s.qs[i];answered=False;rec={'q':q['t'],'y':q.get('y') or ('choice' if q.get('o') else 'text'),'from':now,'who':{}};s.asked.append(rec)
                for p in s.p:
                    p.q=q;p.did=0;h_=p.habit(i,q) if callable(p.habit) else p.habit;p.h=h_
                    try:p.todo={'quick':lambda:p.plan(q),'slow':lambda:p.plan(q),'wrong':lambda:p.plan(q,False),'part':lambda:p.plan(q)[:max(1,len(p.plan(q))//2)],'nothing':lambda:[]}.get(h_,lambda:p.plan(q))()
                    except Exception as e:p.todo=[];s.trouble.append(f'{p.n} {rec["y"]}: no plan, {e!r}'[:200])
                    p.gap={'quick':.35,'slow':2.2,'wrong':.6,'part':.8,'away':6}.get(h_,1);p.at=now+{'quick':1.5,'slow':7,'wrong':2.5,'part':3,'near':4,'reload':3,'away':3}.get(h_,0)
                s.snap(f'{i:02}-{rec["y"]}-1');mid=now+4.5
            elif q and not answered and ans and flat(q['t'])==h or q and not answered and i>=0 and 'Final leaderboard' in txt:
                answered=True;rec['answer']=now
                for p in s.p:rec['who'].setdefault(p.n,{})['left']=len(p.todo);p.todo=[]
                s.p[0].x.wait_for_timeout(1700);s.snap(f'{i:02}-{rec["y"]}-3')
                for p in s.p:
                    try:rec['who'][p.n]['said']=p.x.evaluate("()=>[document.querySelector('#sheet')?.offsetParent?document.querySelector('#sheet').innerText:'',document.querySelector('#root').innerText].map(t=>t.replace(/\\s+/g,' ').trim().slice(-420))")
                    except Exception:pass
                if watch:watch(s,i,rec)
                if i==len(s.qs)-1:break
            elif q and not answered and 'mid' in dir() and mid and now>mid:mid=0;s.snap(f'{i:02}-{rec["y"]}-2')
            for p in s.p:
                if p.todo and now>=p.at:
                    f=p.todo.pop(0)
                    try:f();p.did+=1
                    except Exception as e:s.trouble.append(f'{p.n} {q["y"] if "y" in q else "text"} "{q["t"][:30]}" step {p.did}: {str(e)[:160]}');p.todo=[]
                    p.at=time.time()+p.gap
                    if not p.todo:rec['who'].setdefault(p.n,{})['done']=time.time()-rec['from']
                    if not p.todo and p.h=='wrong' and not getattr(p,'fixed',None)==i:
                        p.fixed=i
                        if rec['y'] in('text','choice','truth','odd','jumble','vowels','first','clues','letters','number'):p.todo=p.plan(q);p.at=time.time()+2;p.gap=.6
                    # The next step of a kind that comes in stages
            if rec_y(q) in('higher',) and not answered:
                for p in s.p:
                    if not p.todo and p.h!='nothing' and p.x.evaluate("()=>{const t=document.querySelector('.yin .y-ktip')?.innerText;if(!t||t===window.__s)return false;window.__s=t;return true}") and p.did:p.todo=p.plan(q,p.h!='wrong');p.at=time.time()+{'quick':1,'slow':4}.get(p.h,2)
            s.p[0].x.wait_for_timeout(120)
        return s.asked
    def report(s):
        for r in s.asked:
            a=r.get('answer');print(f"{r['y']:8} {r['q'][:44]:44} answer after {a-r['from']:.1f}s" if a else f"{r['y']:8} {r['q'][:44]} NO ANSWER SEEN",'; '.join(f"{n} done {w.get('done',0):.0f}{' LEFT '+str(w['left']) if w.get('left') else ''}" for n,w in r['who'].items()),flush=True)
        for t in s.trouble:print('  trouble:',t)
        for p in s.p:
            if p.tv and p.r.lost:print('  remote lost:',p.r.lost[:6])
    def close(s):s.b.close()
flat=lambda t:re.sub(r'\s+',' ',str(t)).strip()
rec_y=lambda q:(q or {}).get('y') or ''
