# A fortnight as one family: Huw in Perth, who plays first, his sisters Gwen and Mari, and Mari's daughter Nia, who is six. Nineteen days from Monday 21 December 2026, over Christmas and New Year, with days missed, left half done and caught up. In a real browser. python3 maker/tests/fortnight.py
# SHOTS is a folder for pictures of every screen. Each day is checked against a table kept here, on every person's own pages
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from people import *
import engine
D0=datetime.date(2026,12,21);iso=lambda n:(D0+datetime.timedelta(n)).isoformat();NUM=lambda t:float(t.replace('½','.5')) if t!='½' else .5
def invite(x,n):
    "A link for one person, from the box that asks who it is for"
    x.fill('.a-dlg input',n);x.click('.a-dlg [type=submit]');x.wait_for_selector('.a-dlg textarea');t=x.input_value('.a-dlg textarea').split()[-1];x.click('.a-dlg [data-close]');x.wait_for_timeout(300);return t
def home(x):x.goto(B);x.wait_for_selector('#ownplay');x.wait_for_timeout(500);return x.inner_text('#family').replace('\n',' ') if x.locator('#family').is_visible() else ''
# The button for this person's own quiz: by name where more than one plays on the device
def own(x,n=''):
    l=x.locator('#family .l-here a',has_text=n);return l.first if n and l.count() else x.locator('#family .l-go a').first
def go(x,h):x.goto('about:blank');x.goto(B+'solo.html'+h)
# Everything on a page that a person has to read or press is whole, and nothing is under anything else
WHOLE="""()=>{const out=[],seen=e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden';if(document.documentElement.scrollWidth>innerWidth+1)out.push('wider than the screen');
for(const b of document.querySelectorAll('.l-fam button,.l-fam a,#front .big,#front .less,.s-acts button,.a-dlg button')){if(!seen(b))continue;const r=b.getBoundingClientRect();if(r.height<44)out.push(`${b.textContent.trim()} is ${Math.round(r.height)} high`);if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)out.push(`${b.textContent.trim()} is cut off`)}
for(const li of document.querySelectorAll('.l-day li')){const l=[...li.querySelectorAll('b,strong,.l-dots,button,small')].map(e=>[e,e.getBoundingClientRect()]);for(let i=0;i<l.length;i++)for(let j=0;j<i;j++){const a=l[i][1],b=l[j][1];if(l[i][0].contains(l[j][0])||l[j][0].contains(l[i][0]))continue;if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)out.push(`${l[i][0].textContent||'dots'} over ${l[j][0].textContent||'dots'}`)}}return out}"""
def look(x,n):
    w=x.evaluate(WHOLE);shot(x,n,True)
    if w:ok(False,f'{n}: {w}')
S={};caught=set()
sv=serve('2026-12-20T23:30:00Z')
try:
    with sync_playwright() as pw:
        b=engine.launch(pw);H=person(b,'Huw',zone='Australia/Perth');G=person(b,'Gwen');M=person(b,'Mari',360,740);P=[H,G,M];who={'Huw':H,'Gwen':G,'Mari':M}
        def done(n,day,s):S[(n,day)]=NUM(s)
        def total(n,week):l=sorted((v for (p,d),v in S.items() if p==n and week*7<=d<week*7+7),reverse=True)[:5];return sum(l)
        def table(x,me,week,upto=99):
            got={r.locator('th').inner_text():r.locator('td b').inner_text() for r in x.locator('.l-week tbody tr').all()};want={}
            for n in('Huw','Gwen','Mari'):
                l=sorted((v for (p,d),v in S.items() if p==n and week*7<=d<week*7+7 and (d<=upto)),reverse=True)[:5];want['You' if n==me else n]=sum(l) if l else None
            return {k:(NUM(v) if v else None) for k,v in got.items() if k!='Nia'}==want,got,want
        # Monday 21 December. Gwen begins before she has played; the others join by her link
        when(P,iso(0)+'T07:00:00');home(G);look(G,'d00-gwen-stranger');G.click('#everyday a');G.fill('.a-dlg input','Gwen');look(G,'d00-gwen-begin');G.click('.a-dlg [type=submit]');G.wait_for_selector('.a-dlg [data-all]');links={'Huw':invite(G,'Huw')};look(G,'d00-gwen-first');G.click('[data-l=people]');G.click('.a-dlg [data-send]');links['Mari']=invite(G,'Mari')
        for x,n in((H,'Huw'),(M,'Mari')):x.goto(links[n]);x.wait_for_selector('.l-join');look(x,'d00-join-'+n.lower());x.fill('.l-join input',n);x.click('.l-join .solid');x.wait_for_selector('.s-play h2')
        done('Huw',0,play(H,(2,8)));look(H,'d00-huw-end');play(M,stop=3);home(G);G.click('#family .solid');done('Gwen',0,play(G,(2,)));look(G,'d00-gwen-end')
        # Mari's day 0 is finished on Wednesday. She plays 3, 4 and 5 days late or not at all, and once on her laptop
        wrong=lambda n,d:tuple(sorted(random.Random(f'{n}{d}').sample(range(10),(d*3+len(n))%5+1)))
        MARI={1:None,2:'late0',3:'play',4:None,5:'half',6:'catch',7:None,8:'play',9:None,10:'play',11:'laptop',12:None,13:'sunday',14:'play',15:None,16:None,17:None,18:'play'};GWEN={4:None,9:None,15:None,16:None,17:None};HUW={6:None,15:None,16:None,17:None};L=None;spoken=0
        for d in range(1,19):
            day=iso(d)
            # Huw has breakfast in Perth, when it is still the evening before in London
            when(P,iso(d-1)+'T23:20:00');t=home(H);look(H,f'd{d:02}-huw-morning')
            if d in(16,17):print(f'   {day} Huw: {t}');ok('Quiet since' in t,'quiet days are met with something better than nobody') if d==17 else None
            y=[n for n in('Gwen','Mari') if (n,d-1) in S]
            if HUW.get(d-1,1) and d>1 and y and d%7:ok('Yesterday' in t and all(n in t for n in y) and (' won' in t or 'beat' in t or 'drew' in t),f'{day}: Huw hears how {iso(d-1)} ended: {t[:200]}')
            if d%7==0:ok('Last week isn’t over for everybody yet' in t,f'{day}: Monday in Perth: {t[:330]}')
            if HUW.get(d,1):own(H).click();s=play(H,wrong('huw',d),{4:'Canada'});done('Huw',d,s);H.wait_for_timeout(300);look(H,f'd{d:02}-huw-end')
            # Gwen after breakfast in London
            when(P,day+'T08:00:00');t=home(G);look(G,f'd{d:02}-gwen-home');ok(bool(re.search(r'Huw[^.]*played today|Three have played today',t))==bool(HUW.get(d,1)),f'{day}: Gwen: {t[:260]}');score=S.get(('Huw',d))
            if d%7==0:ok('Last week is over' in t,'and on Monday in London the week is over: '+t[:200]);G.click('#family .l-over a');G.wait_for_selector('.a-won');G.wait_for_timeout(4500);look(G,f'd{d:02}-gwen-week');print('  ',G.inner_text('.a-week').replace('\n',' ')[:400]);t=home(G);ok('won last week' in t,'then a line says who won: '+t[-160:])
            if GWEN.get(d,1):
                if own(G).inner_text()!='Play today’s quiz':ok(False,'what is on Gwen’s button: '+own(G).inner_text())
                own(G).click();done('Gwen',d,play(G,wrong('gwen',d),{4:'Norway'}));G.wait_for_timeout(400);look(G,f'd{d:02}-gwen-end');k,got,want=table(G,'Gwen',d//7);ok(k,f'{day}: the week on Gwen’s page: {got} and {want}')
                if G.locator('[data-l=say]').count() and d%2:G.locator('[data-l=say]').first.click();look(G,f'd{d:02}-gwen-says');n=G.locator('.l-says [data-k]').count();G.locator('.l-says [data-k]').nth(d%n).click();G.wait_for_selector('.l-day .l-said');spoken+=1
            # Mari in the evening, when there is time
            when(P,day+'T20:30:00');m=MARI.get(d);t=home(M);look(M,f'd{d:02}-mari-home')
            if m=='late0':
                ok('of Monday’s ten' in t and M.inner_text('#family .solid')=='Finish Monday’s','two days on, the one she left half done comes first: '+t[:200]);M.click('#family .solid');done('Mari',0,play(M,wrong('mari',0)));M.wait_for_timeout(400);look(M,'d02-mari-monday');ok('Huw' in M.inner_text('.l-day') and 'Gwen' in M.inner_text('.l-day'),'and now she sees how they did')
                go(M,'');M.wait_for_selector('[data-l=people]');M.wait_for_timeout(300);M.click('[data-l=people]');M.click('[data-child]');M.fill('.a-dlg input','Nia');M.click('.l-ages [data-c="1"]');look(M,'d02-mari-adds');M.click('.a-dlg [type=submit]');M.wait_for_selector('.l-calls');M.locator('.l-calls label',has_text='Mari').locator('input').fill('Mam');look(M,'d02-mari-calls');M.click('.l-calls .solid');M.wait_for_selector('.l-here a');look(M,'d02-mari-first')
            elif m in('play','sunday'):
                own(M,'Mari').click();a=play(M,wrong('mari',d));done('Mari',d,a);M.wait_for_timeout(400);look(M,f'd{d:02}-mari-end')
                if m=='sunday':ok('ends tonight' in M.inner_text('.s-mineown') and M.locator('.l-open a').count()>0,'Sunday evening: what is still open, and until when: '+M.inner_text('.l-open').replace('\n',' '))
            elif m=='half':own(M,'Mari').click();play(M,stop=6)
            elif m=='catch':
                f=M.locator('#family .l-go a').first;ok('Saturday' in f.inner_text() or 'yesterday' in f.inner_text(),'the half done one has a button: '+f.inner_text());f.click();done('Mari',5,play(M,wrong('mari',5)));M.wait_for_timeout(300);look(M,'d06-mari-saturday');go(M,'');M.wait_for_selector('.l-open');look(M,'d06-mari-open');n=M.locator('.l-open a').count();ok(n==3,f'three days still open on Sunday evening: {M.inner_text(".l-open")}');M.locator('.l-open a',has_text='Tuesday').click();done('Mari',1,play(M,wrong('mari',1)));M.wait_for_timeout(300);look(M,'d06-mari-tuesday');k,got,want=table(M,'Mari',0,5);ok(k or want['Huw'] is not None,f'her week: {got}')
            elif m=='laptop':
                L=person(b,'Lap',1366,768);P.append(L);when([L],day+'T20:40:00');M.goto(B+'solo.html');M.wait_for_selector('[data-l=people]');M.click('[data-l=people]');M.click('.a-dlg [data-send]');L.goto(invite(M,'Mari'));L.wait_for_selector('.l-join');L.fill('.l-join input','Mari');L.click('.l-join .solid');L.wait_for_selector('[data-me]');look(L,'d11-laptop-join');L.click('[data-me]');done('Mari',d,play(L,wrong('mari',d)));L.wait_for_timeout(400);look(L,'d11-laptop-end');M.evaluate("localStorage.removeItem('quiz-solo-league-at')");t=home(M);look(M,'d11-mari-knows');ok('out of 10' in own(M,'Mari').inner_text(),'her phone knows that today is done: '+t[:160]);own(M,'Mari').click();M.wait_for_selector('.s-page');M.wait_for_timeout(1500);ok(NUM(M.locator('.s-page h1').get_attribute('aria-label').split(' out')[0])==S[('Mari',d)],'and shows the score that counts');look(M,'d11-mari-score');home(L);look(L,'d11-laptop-home')
            # Nia plays most days, on her mother's phone
            if d>1 and d%3!=1 and d not in(15,16,17):
                home(M);k=M.locator('.l-here a',has_text='Nia')
                if k.count():k.first.click();M.wait_for_selector('.s-play h2');play(M,(d%5,));M.wait_for_timeout(300);look(M,f'd{d:02}-nia-end');S[('Nia',d)]=1
            if d==3:
                when(P,day+'T21:30:00');G.evaluate("localStorage.removeItem('quiz-solo-league-at')");go(G,'#play=today');G.wait_for_selector('.l-day');G.wait_for_timeout(1500);ok('Nia' in G.inner_text('.l-day'),'Gwen sees Nia’s');look(G,'d03-gwen-later')
            if d==12:t=home(L);look(L,'d12-laptop');ok('Last week is over' not in t,'by Saturday last week isn’t news: '+t[:160])
        # The table on everybody's pages at the end, for the last week
        when(P,iso(18)+'T21:30:00')
        for n,x in who.items():
            x.evaluate("localStorage.removeItem('quiz-solo-league-at')");go(x,'');x.wait_for_selector('.a-leagues .l-fam');x.wait_for_timeout(600);look(x,'d18-first-'+n.lower())
            if x.locator('.l-week').count():k,got,want=table(x,n,2,99 if (n,18) in S else 17);ok(k,f'{n}: {got} and {want}')
        print('   weeks:',{n:[total(n,w) for w in(0,1,2)] for n in who},'things said:',spoken);v=json.loads(G.evaluate("localStorage.getItem('quiz-solo-leagues')"))[0]['v'];name=lambda i:next(p[1] for p in v['p'] if p[0]==i);won={}
        for w in(0,1):
            m=max(total(n,w) for n in who)
            for n in who:
                if total(n,w)==m:won[n]=won.get(n,0)+1
        ok({name(i):k for i,k in v['wins'].items()}==won,f"weeks won: { {name(i):k for i,k in v['wins'].items()} } and {won}");ok(S.get(('Huw',6)) is None,'done');b.close()
finally:sv.kill()
print('FAILED' if bad else 'all fine',bad);sys.exit(bool(bad))
