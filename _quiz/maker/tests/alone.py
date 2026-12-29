# Playing on your own, in a real browser against a local copy: python3 maker/tests/alone.py [parts of tests' names, with commas]
# Needs kit.py beside the maker folder, or the folder that has it in QUIZ_KIT
import os,sys,re
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[];only=sys.argv[1] if len(sys.argv)>1 else ''
def ok(v,t):
    print('ok ' if v else 'NO ',t)
    if not v:bad.append(t)
T='QZ.aloneTest'
START="([ids,secs])=>{localStorage.setItem('quiz-solo-now-free',JSON.stringify({g:{key:'free',what:'free',ids,look:'pub',c:1,secs},s:null}));history.pushState(null,'','#play=game');dispatchEvent(new PopStateEvent('popstate'))}"
def questions(b):
    "Ids, days, choosing, links and marking"
    x=page(b,'solo.html');x.wait_for_selector('.a-day')
    r=x.evaluate("""()=>{const T=QZ.aloneTest,o={n:T.ALL.length,packs:new Set(T.ALL.map(e=>e.pack)).size,twice:0,told:0,near:99,kinds:99,easy:0,soft:0,start:0,small:0};
      // Two different questions never have the same id
      const seen=new Map();for(const e of T.ALL)seen.set(e.id,e);o.ids=seen.size;
      const last={},start=Date.UTC(2026,11,25);for(let d=0;d<500;d++){const day=new Date(start+d*864e5).toISOString().slice(0,10),l=T.today(day);if(new Set(l).size!==10)o.twice++;for(let i=0;i<10;i++)for(let j=0;j<i;j++)if(T.tells(T.BY.get(l[i]),T.BY.get(l[j])))o.told++;const lv=l.map(i=>T.BY.get(i).lv);o.easy=Math.max(o.easy,lv.filter(v=>v===1).length);if(!lv.includes(3))o.soft++;const f=T.BY.get(l[0]);if(f.lv>2||!(f.q.o||['truth','bluff'].includes(f.q.y))||l.some(i=>T.YOUNG.includes(T.BY.get(i).pack))||l.slice(0,4).some(i=>T.BY.get(i).lv>2))o.start++;const s=T.small(day);if(new Set(s).size!==5||s.some(i=>T.BY.get(i).lv>1))o.small++;for(const i of l){if(last[i]!==undefined)o.near=Math.min(o.near,d-last[i]);last[i]=d}o.kinds=Math.min(o.kinds,new Set(l.map(i=>T.BY.get(i).q.y||(T.BY.get(i).q.o?'choice':'text'))).size)}
      o.used=Object.keys(last).length;return o}""")
    print(r);ok(r['ids']==r['n'],'every id is its own');ok(r['twice']==0,'ten different questions every day');ok(r['told']==0,'no question gives away another on the same day');ok(r['start']==0,'every day opens with something to press that isn’t hard or for children, and nothing hard among the first four');ok(r['small']==0,'five easy ones for children every day');ok(r['near']>=42,f"no question comes back within {r['near']} days");ok(r['kinds']>=5,'five kinds or more every day');ok(r['easy']<=5 and r['soft']==0,'no day has more than five easy ones, and every day has a hard one')
    r=x.evaluate("""()=>{const T=QZ.aloneTest,s={},o=[];localStorage.removeItem('quiz-solo-seen');// What today's quiz has about now isn't given, and of the ones that ask the same fact one is enough
      const near=T.soon().near,facts=new Set(),free=T.ALL.filter(e=>T.inIt(e)&&!near.has(e)),pool=free.filter(e=>{if(e.kin.some(k=>facts.has(k)))return false;facts.add(e);return true}).length;let games=0,rep=0;const had=new Set();
      while(had.size<pool-20&&games<80){const l=T.choose(null,10,'mix');games++;let t=0;for(const i of l){if(had.has(i))t++;had.add(i);s[i]=Date.now()+games}rep+=t;localStorage.setItem('quiz-solo-seen',JSON.stringify(s))}
      const kids=[...had].some(i=>T.YOUNG.includes(T.BY.get(i).pack));localStorage.removeItem('quiz-solo-seen');const lv=k=>{const l=T.choose(null,20,k).map(i=>T.BY.get(i).lv);return l.reduce((a,b)=>a+b,0)/l.length};
      return{kids,games,rep,pool,easy:lv('easy'),mix:lv('mix'),hard:lv('hard'),levels:Object.fromEntries(T.SUBJECTS.map(s=>[s.id,[1,2,3].map(v=>T.ALL.filter(e=>s.packs.includes(e.pack)&&e.lv===v).length)])),sizes:T.SUBJECTS.filter(s=>!s.season).map(s=>[s.id,T.ALL.filter(e=>s.packs.includes(e.pack)).length,new Set(T.choose(s.packs,20,'mix')).size])}}""")
    print(r);ok(not r['kids'],'nothing for children in a surprise');ok(r['rep']==0,f"nothing twice in {r['games']} games");ok(r['easy']<1.3 and r['hard']>2.5,'easier and harder are what they say');ok(all(n>=30 for _,n,_ in r['sizes']),'every subject has thirty or more, but for one of a time of year');ok(all(min(v)>0 for k,v in r['levels'].items() if k!='kids'),'every subject has easy, middling and hard ones')
    # A subject on its own, played again and again: nothing comes back at any level while there are twenty that haven't been asked, and then the one from longest ago comes first. Among the last few some give away others, and wait for the next game
    r=x.evaluate("""()=>{const T=QZ.aloneTest,out=[];for(const s of T.SUBJECTS)for(const level of ['easy','mix','hard']){const from=s.only||s.packs,pool=T.ALL.filter(e=>T.inIt(e,from)),facts=new Set(),apart=pool.filter(e=>{if(e.kin.some(k=>facts.has(k)))return false;facts.add(e);return true}).length,seen={},had=new Set();localStorage.removeItem('quiz-solo-seen');let early=0,soonest=1e9;
      for(let g=0;had.size<pool.length&&g<90;g++){const l=T.choose(from,10,level),left=pool.filter(e=>!had.has(e.id)&&!e.kin.some(k=>had.has(k.id))).length;if(l.length!==Math.min(10,pool.length))out.push([s.id,level,'length',l.length]);const old=l.filter(i=>had.has(i)||T.BY.get(i).kin.some(k=>had.has(k.id)));if(left>=20)early+=old.length;for(const i of old)if(seen[i])soonest=Math.min(soonest,g+1-seen[i]);for(const i of l){had.add(i);seen[i]=g+1}localStorage.setItem('quiz-solo-seen',JSON.stringify(seen));if(left<10)break}
      if(early||soonest<Math.min(3,Math.floor(apart/10)-1))out.push([s.id,level,pool.length,early,soonest])}localStorage.removeItem('quiz-solo-seen');return out}""")
    for i in r:print('  ',i)
    ok(not r,'in every subject, at every level, nothing comes back until the rest has been asked')
    r=x.evaluate("""()=>{const T=QZ.aloneTest,out={bad:0,forged:0,plain:0,long:0,qr:0};let n=0;
      for(const [k,names] of [[10,['Sam']],[10,['Zoë','Æthelred the Unready']],[20,['Ann','Bob','Cat','Dan','Eve']],[5,['李小龙']],[10,['Christopher']]])for(const what of ['day','free','music']){
        const g={what,day:'2027-02-03',secs:[0,15,30][n++%3],look:T.LOOKS[n%T.LOOKS.length],ids:T.choose(null,k,'mix'),players:names.map(n=>({n,m:Array.from({length:k},()=>Math.random()*4|0)}))},s=T.pack(g),u=T.unpack(s);
        const same=u&&u.what===g.what&&u.secs===g.secs&&u.look===g.look&&u.ids.join()===g.ids.join()&&JSON.stringify(u.players)===JSON.stringify(g.players.map(p=>({m:p.m,n:p.n})))&&(what!=='day'||u.day===g.day);if(!same)out.bad++;
        for(let i=0;i<s.length;i++){const c=s[i]==='A'?'B':'A',f=T.unpack(s.slice(0,i)+c+s.slice(i+1));if(f&&JSON.stringify(f)!==JSON.stringify(u))out.forged++}
        if(names.some(n=>atob(s.replace(/-/g,'+').replace(/_/g,'/')).includes(n)))out.plain++;out.long=Math.max(out.long,s.length);if(k===10&&names.length===1&&!QZ.qr('https://cooperking.github.io/quizzes/solo.html#b='+s))out.qr++}
      return out}""")
    print(r);ok(r['bad']==0,'a challenge comes out as it went in');ok(r['forged']==0,'a changed character is noticed');ok(r['plain']==0,'names can’t be read in it');ok(r['qr']==0,'a challenge of ten fits in a code to scan')
    r=x.evaluate("""()=>{const T=QZ.aloneTest,l=[];for(const e of T.ALL){const q=e.q,y=q.y,k=y&&QZ.kindOf(q),g=QZ.solo.given(q,1,'s'),st=JSON.stringify(g);
        const right=q.o?q.a:y==='bluff'?q.x.a:y==='buzzer'?q.x.a.split(' / ')[0]:!y?q.a.split(' / ')[0]:y==='clues'?'1|'+q.x.a.split(' / ')[0]:y==='higher'?q.x.l.slice(1).map((o,i)=>(+String(o.v).replace(/,/g,'')>+String(q.x.l[i].v).replace(/,/g,'')?'h':'l')+(i+1)).join(' '):k.pretend(q,true);
        const t=QZ.solo.told(q,right);if(t.mark!==1)l.push(['right',t.mark,q.t,right]);if(!t.a)l.push(['no answer',q.t]);
        const w=q.o?q.o.find(o=>o!==q.a):y==='bluff'?q.x.more[0]:!y||y==='buzzer'?'zebra crossing':y==='number'?String(QZ.typed.number(q.x.n)*9+900):k.pretend(q,false),z=QZ.solo.told(q,w);if(z.mark===1)l.push(['wrong',z.mark,q.t,w]);if(QZ.solo.told(q,'').mark!==0)l.push(['empty',q.t]);
        if(!q.o&&(!y||['buzzer','number','clues','jumble','vowels','first'].includes(y))){const a=String(q.a||q.x.a||q.x.n).split(' / ')[0];if(a.length>3&&!/letters of new door|gets shorter when/.test(q.t)&&new RegExp('(^|[^a-z])'+a.toLowerCase().replace(/[^a-z0-9]/g,'\\\\$&')+'($|[^a-z])').test(st.toLowerCase()))l.push(['leak',q.t,a])}
        if(JSON.stringify(g.d||{}).match(/"(r|why|a)":/)&&y!=='pairs')l.push(['has',q.t,st.slice(0,200)])}
      return l}""")
    for i in r:print('  ',i)
    ok(not r,'every question: right is right, wrong is wrong, nothing is nothing, and the answer isn’t sent with it');x.context.close()
def seasons(b):
    "A round of a time of year is the first of the subjects and of the ready-made rounds in its days, and in neither on the others"
    x=page(b,'solo.html',390,844);x.wait_for_selector('.a-more');c=x.context
    for day,there in(('2026-12-26',0),('2026-12-27',1),('2027-01-02',1),('2027-01-03',0)):
        c.clock.set_system_time(day+'T12:00:00Z');x.goto('about:blank');x.goto(B+'solo.html');x.wait_for_selector('.a-more li');x.wait_for_timeout(400);l=x.locator('.a-more li [data-s]').evaluate_all('l=>l.map(e=>e.dataset.s)')
        r=x.evaluate("()=>{const d=document.createElement('div');document.body.append(d);const p=QZ.library.pick(d,()=>{}),l=[...d.querySelectorAll('[data-pack]')].map(e=>e.dataset.pack);p.stop();d.remove();return l}")
        ok(((l[0],r[0])==('newyear','newyear')) if there else 'newyear' not in l+r and len(l)>9 and len(r)>40,f"New Year on {day}: {'first in both lists' if there else 'in neither list'} ({l[0]}, {r[0]})")
        if there:x.click('.a-more li [data-s=newyear]');x.wait_for_timeout(600);x.click('.a-step [type=submit]');x.wait_for_selector('.s-play h2');ok(x.evaluate("()=>QZ.aloneTest.game.ids.every(i=>QZ.aloneTest.BY.get(i).pack==='newyear')"),'and it can be played alone')
    c.close()
def offline(b):
    "Without a connection, once it has loaded and after closing it"
    x=page(b,'solo.html#play=today',390,844);x.wait_for_selector('.s-play h2');x.wait_for_timeout(2500);c=x.context;c.set_offline(True)
    for i in range(3):x.click('[data-a=skip]');x.wait_for_timeout(400)
    ok('4 of 10' in x.inner_text('.s-top'),'it goes on without a connection')
    if engine.WEBKIT:engine.say(engine.NOLINE);return c.close()
    y=c.new_page();y.on('pageerror',lambda e:print('PAGE ERROR',e))
    try:y.goto(B+'solo.html#play=today');y.wait_for_timeout(1500);ok('4 of 10' in y.inner_text('.s-top'),'it opens without a connection and carries on')
    except Exception as e:ok(False,'it opens without a connection '+str(e)[:200])
    c.close()
def countdown(b):
    x=page(b,'solo.html',1280,720);x.wait_for_selector('.a-day');ids=x.evaluate("QZ.aloneTest.ALL.filter(e=>e.pack==='mixed').slice(0,2).map(e=>e.id)")
    x.evaluate(START,[ids,2]);x.wait_for_timeout(700);ok(x.locator('.s-time b').is_visible(),'the countdown is on the screen');x.fill('.s-a input','bat');x.wait_for_timeout(2600);ok(x.locator('.s-v.right').count()==1,'what was typed counts when it runs out')
    x.click('[data-a=next]');x.wait_for_timeout(3000);ok(x.locator('.s-band').count()==1,'nothing typed still gets its answer: '+x.inner_text('.s-v'));x.context.close()
    # On a television the letters go with their question, when its time runs out and at Back
    x=page(b,'solo.html',960,540,tv=True);x.wait_for_selector('.a-day');x.evaluate("([ids,secs])=>localStorage.setItem('quiz-solo-now-free',JSON.stringify({g:{key:'free',what:'free',ids,look:'pub',c:1,secs},s:null}))",[ids,6]);x.goto('about:blank');x.goto(B+'solo.html#play=game');x.wait_for_selector('#pad');x.wait_for_timeout(300);up=x.evaluate('QZ.pad.isOpen()');x.evaluate('grifflixTV.back()');ok(up and not x.evaluate('QZ.pad.isOpen()') and x.locator('.s-play').count()==1,'Back takes the letters away and stays on the question')
    x.keyboard.press('Enter');x.wait_for_selector('.s-band',timeout=15000);x.wait_for_timeout(300);ok(not x.evaluate('QZ.pad.isOpen()') and x.evaluate('document.activeElement.dataset.a')=='next','when the time has gone so have the letters, and Next has the highlight');x.context.close()
def remote(b):
    "A whole game on a television with the arrow keys, Enter and Back only"
    x=page(b,'solo.html',960,540,tv=True);x.wait_for_selector('.a-day');x.keyboard.press('Enter');x.wait_for_selector('.s-play h2');said=0;lost=0
    for i in range(80):
        x.wait_for_timeout(380)
        if x.locator('.s-page').count():break
        f=x.evaluate("()=>{const e=document.activeElement,r=e.getBoundingClientRect();return[e.tagName,e.dataset.a||'',!!e.closest('.s-a'),r.top>=0&&r.bottom<=innerHeight+1]}")
        if f[0] in('BODY','H2'):lost+=1
        if not f[3]:print('   off the screen',f,x.inner_text('.s-play h2'));lost+=1
        if x.locator('.s-band').count():x.keyboard.press('Enter');continue
        # Typed: the letters are up, and past the last of them is the button for somebody who'd rather say it
        if x.evaluate('QZ.pad.isOpen()'):
            x.wait_for_timeout(700)
            for _ in range(9):
                if x.evaluate("document.activeElement.dataset.k")=='done':break
                x.keyboard.press('ArrowRight')
            w=x.evaluate("document.activeElement.innerText");ok(x.evaluate("document.activeElement.dataset.k")=='done','the remote reaches the last button of the letters');x.keyboard.press('Enter');x.wait_for_timeout(300)
            if 'Say it' in w:ok('Did you' in x.inner_text('.s-band'),'it asks');x.keyboard.press('Enter');x.wait_for_timeout(200);said+=1
            continue
        if x.locator('[data-a=aloud]:visible').count():
            ok(x.locator('.s-foot button:visible').count()<4,'three buttons at most')
            for _ in range(6):
                if x.evaluate("document.activeElement.dataset.a")=='aloud':break
                x.keyboard.press('ArrowDown' if x.evaluate("!!document.activeElement.closest('.s-a')") else 'ArrowRight')
            ok(x.evaluate("document.activeElement.dataset.a")=='aloud','the remote reaches Say it');x.keyboard.press('Enter');x.wait_for_timeout(300);ok('Did you' in x.inner_text('.s-band'),'it asks');x.keyboard.press('Enter');x.wait_for_timeout(200);said+=1;continue
        if x.locator('.s-foot [data-main]').count():
            # Something else than typing: down to the buttons, then skip or see the answer
            for _ in range(12):
                if x.evaluate("['skip','show'].includes(document.activeElement.dataset.a)"):break
                x.keyboard.press('ArrowDown' if x.evaluate("!!document.activeElement.closest('.s-a')") else 'ArrowLeft')
            ok(x.evaluate("['skip','show'].includes(document.activeElement.dataset.a)"),'the remote reaches the buttons from '+x.inner_text('.s-play h2'))
        x.keyboard.press('Enter')
    x.wait_for_timeout(1500);ok(x.locator('.s-page').count()==1,f'the end is reached, {said} said out loud');ok(lost==0,'the remote is never lost');x.screenshot(path='/tmp/alone-tv.png')
    ok(x.evaluate("document.activeElement.innerText")=='Challenge someone' and x.locator('.s-acts button').count()==2,'the first of two buttons is Challenge someone');x.keyboard.press('Enter');x.wait_for_timeout(300);x.focus('.a-dlg input');x.keyboard.type('Mair');x.keyboard.press('Enter');x.wait_for_timeout(300);ok(x.locator('.a-qr svg').count()==1,'a code to scan');x.screenshot(path='/tmp/alone-tvqr.png')
    d=x.evaluate("grifflixTV.back()");x.wait_for_timeout(200);ok(d=='done' and x.locator('dialog').count()==0,'Back closes it');x.evaluate("grifflixTV.back()");x.wait_for_timeout(400);ok(x.locator('.a-day').count()==1,'Back again is the first page');x.evaluate("grifflixTV.back()");x.wait_for_timeout(800);ok(x.locator('#code').count()==1,'and again the box for a code');x.context.close()
def player(b):
    "solo.js with a source of its own: every other kind, pictures, rounds, answers held to the end, and a connection that fails"
    KIT="""held=>{const pic='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="teal"/></svg>'),id=i=>'aaaaaaaaaaaaaaaaaaa'+i;
      const Q=[{t:'Which are fruit? <b>',y:'several',x:{l:[{t:'Fig',r:true},{t:'Kale'},{t:'Lime',r:true}]}},{t:'Which came first?',y:'either',p:4,x:{l:[{a:'Fax',b:'Telephone'},{a:'Zip',b:'Velcro'}],part:''}},{t:'Fill it in',y:'blanks',x:{t:'A [cat] sat on a [mat]'}},{t:'What is it?',y:'letters',p:4,x:{a:'Hedgehog'}},
        {t:'Say why',y:'free',p:2,x:{a:'Because of the wind'}},{t:'How full?',y:'number',x:{as:'slide',n:'40',lo:'0',hi:'100',win:'close',unit:'%'}},{t:'Which picture?',y:'pics',x:{l:[{id:id(1),r:true,t:'One'},{id:id(2),t:'Two'}]}},{t:'Where is it?',y:'pin',x:{m:{id:id(3)},x:.5,y:.5,r:1.33,by:.1}},{t:'What was it?',y:'glimpse',x:{m:{id:id(4)},secs:3,a:'Teal'}},{t:'And this?',a:'Teal',m:{k:'pic',id:id(5)}}].map(q=>({n:'A note',...q}));
      QZ.src=()=>pic;window.Q=Q;window.fail=0;window.got=[];const R=[{id:'one',name:'The first half',n:5},{id:'two',name:'The second half',n:5}],at=(r,q)=>Q[(r==='two'?5:0)+q],no=()=>{if(window.fail){window.fail--;throw new Error('no connection')}};
      history.replaceState(null,'','solo.html');document.querySelector('#solo').remove();document.body.insertAdjacentHTML('afterbegin','<div id=solo></div>');window.P=QZ.solo(document.querySelector('#solo'),{title:'Fake',look:'summer',me:'Zed',show:held?'end':'each',rounds:R,next:async(r,q)=>{no();return QZ.solo.given(at(r,q))},more:async(r,q,s)=>{no();return{d:QZ.solo.given(at(r,q),s).d}},answer:async(r,q,v)=>{no();got.push(v);const t=QZ.solo.told(at(r,q),v);return held?{}:{...t,points:t.mark||0}},...(held?{}:{judge:async(r,q,m)=>({mark:m,points:m})}),done:async()=>held?{points:3,of:10,line:'Marked now.',review:Q.map((q,i)=>({r:i<5?'one':'two',q:i%5,t:q.t,v:got[i],...QZ.solo.told(q,got[i]),points:0}))}:{},end:(box)=>{box.innerHTML='<p id=mine>My table</p>'},acts:()=>[{t:'Again',main:true,go(){}}]})}"""
    for held in (False,True):
        x=page(b,'solo.html',390,844);x.wait_for_selector('.a-day');x.evaluate(KIT,held)
        x.wait_for_timeout(500);ok('The first half' in x.inner_text('.s-card'),'a card before the first round');x.click('[data-a=start]');x.wait_for_timeout(400);ok('<b>' in x.inner_text('h2'),'words are shown as they are written')
        seen=[]
        for i in range(10):
            y=x.evaluate("i=>Q[i].y||'text'",i)
            if not held:x.screenshot(path=f'/tmp/alone-p{i}a.png')
            if i==1:x.evaluate("window.fail=1")
            if y=='several':x.locator('.s-a [data-f]').nth(0).click()
            elif y=='either':
                for k in range(2):x.locator('.s-a [data-f]').nth(k*2).click()
            elif y=='blanks':
                for e in x.locator('.s-a input').all():e.fill('cat')
            elif y=='letters':x.click('[data-a=more]');x.wait_for_timeout(200);x.fill('.s-a input','Hedgehog')
            elif y=='free':x.fill('.s-a textarea','The wind')
            elif y=='number':x.locator('.s-a .y-step').last.click()
            elif y=='pics':x.locator('.s-a [data-f]').first.click()
            elif y=='pin':x.locator('.s-a .y-map img').click(position={'x':60,'y':60})
            else:x.wait_for_timeout(600);x.fill('.s-a input','teal')
            if y!='pics':x.click('[data-a=check]')
            x.wait_for_timeout(500)
            if i==1:ok('get through' in x.inner_text('.s-card'),'it says when it doesn’t get through');x.click('[data-a=retry]');x.wait_for_timeout(500)
            if not held:
                if y=='free':ok('Did you have it' in x.inner_text('.s-band'),'the player says');x.click('[data-a=yes]');x.wait_for_timeout(200)
                x.screenshot(path=f'/tmp/alone-p{i}b.png');seen.append((y,x.inner_text('.s-v') if x.locator('.s-v').count() else '?'));x.click('[data-a=next]');x.wait_for_timeout(450)
            if i==4:ok('The second half' in x.inner_text('.s-card'),'and before the second');x.click('[data-a=start]');x.wait_for_timeout(400)
        if not held:ok([y for y,v in seen if 'in a row' in v]==['glimpse'] and 'Three' in seen[8][1],'three in a row is counted right')
        print('  ',seen);ok(all(v!='?' for _,v in seen),'each one says how it went');x.wait_for_timeout(1500);ok(x.locator('#mine').count()==1,'the source has its place at the end');ok(x.locator('.s-list li').count()==(10 if held else x.locator('.s-list li').count()),'answers held to the end are all there');x.context.close()
# The question on the screen, answered right or not. Gives what was said of it
def answer(x,good):
    i=int(x.inner_text('.s-all b'))-1;q=x.evaluate("i=>QZ.aloneTest.BY.get(IDS[i]).q",i)
    if q.get('o'):
        n=[k for k,o in enumerate(x.locator('.s-a [data-v]').all()) if (o.get_attribute('data-v')==q['a'])==good][0];x.locator('.s-a [data-v]').nth(n).click()
    elif good is None:x.click('[data-a=show]')
    else:x.fill('.s-a input',q['a'].split(' / ')[0] if good else 'xylophone');x.click('[data-a=check]')
    x.wait_for_selector('.s-band');v=x.inner_text('.s-v');x.click('[data-a=next]');x.wait_for_timeout(450);return v
def game(x,ids,**o):
    x.evaluate("([ids,o])=>{window.IDS=ids;if(location.hash){history.pushState(null,'','solo.html');dispatchEvent(new PopStateEvent('popstate'))}}",[ids,o]);x.wait_for_selector('.a-day')
    x.evaluate("([ids,o])=>{localStorage.setItem('quiz-solo-now-free',JSON.stringify({g:{key:'free',what:'food',ids,look:'pub',c:1,secs:0,...o},s:null}));history.pushState(null,'','#play=game');dispatchEvent(new PopStateEvent('popstate'))}",[ids,o]);x.wait_for_selector('.s-play h2')
def person(b,url='solo.html'):
    x=page(b,url,390,844,signed=False);x.context.grant_permissions(['clipboard-read','clipboard-write']);x.evaluate('navigator.share=undefined');return x
def sent(x,name):
    x.locator('.s-acts button',has_text=re.compile('^(Challenge|Tell)')).click()
    if x.locator('.a-dlg input').count():x.fill('.a-dlg input',name);x.press('.a-dlg input','Enter')
    x.wait_for_timeout(300);return x.evaluate('navigator.clipboard.readText()')
def beaten(b):
    "A challenge there and back between two people, and on a third device, with one score everywhere"
    a=person(b);a.wait_for_selector('.a-day');ids=a.evaluate("QZ.aloneTest.ALL.filter(e=>e.pack==='food').slice(0,5).map(e=>e.id)");game(a,ids)
    for i in range(5):answer(a,i!=1)
    a.wait_for_timeout(1500);t=sent(a,'Alice');print('  ',t);ok('I got 4 out of 5 on Food and drink' in t and 'Alice' not in t,'a challenge says what to beat');link=t.split()[-1]
    x=person(b,link);x.wait_for_selector('[data-first]');ok('Alice has challenged you' in x.inner_text('.a-msg'),'it says who sent it');x.click('.a-two [data-go]');x.wait_for_selector('.a-hot');ok('Alice’s challenge' in x.inner_text('.a-hot'),'one put off waits on the first page')
    x.goto(B);x.wait_for_selector('#ownplay');ok('Alice' in x.inner_text('.door.own'),'and on the home page');x.go_back();x.click('.a-hot button');x.click('[data-first]');x.wait_for_selector('.s-play h2');x.evaluate('i=>{window.IDS=i}',ids)
    q=x.evaluate("i=>QZ.aloneTest.BY.get(IDS[i]).q",0)
    for i in range(5):
        if i==3:
            near=x.evaluate("()=>{const q=QZ.aloneTest.BY.get(IDS[3]).q;return q.a.split(' / ')[0]+' thing'}");x.fill('.s-a input',near);x.click('[data-a=check]');x.wait_for_selector('.s-band');ok('Is it what you meant' in x.inner_text('.s-band'),f'something very like the answer is asked about in a challenge too: {near}');x.click('[data-a=yes]');x.click('[data-a=next]');x.wait_for_timeout(450)
        else:answer(x,i==1)
    x.wait_for_selector('.s-news');n=x.inner_text('.s-news');print('  ',n,'|',x.inner_text('.s-line'));ok('Alice wins' in n,'who won comes first');ok(x.locator('.s-acts button').all_inner_texts()==['Tell Alice','Done'],'one main button and one other');ok(x.locator('.a-bars .me strong').inner_text()=='2','a point the player was given by saying so is in the score')
    t=sent(x,'Ben');print('  ',t);ok(t.startswith('You beat me 4 to 2'),'the answer says who won, with the same score');reply=t.split()[-1]
    a.goto('about:blank');a.goto(reply);a.wait_for_selector('.s-news');ok('You beat Ben by 2' in a.inner_text('.s-news'),'the first one is told who won, without playing again');ok(a.locator('.s-list li').count()==5 and a.locator('.s-lw').count()==5,'and who knew what');s=a.inner_text('.s-line');a.reload();a.wait_for_selector('.s-news');ok(a.inner_text('.s-line')==s,'the same after a reload')
    a.goto('about:blank');a.goto(link);a.wait_for_selector('.a-msg');ok('This one’s yours' in a.inner_text('.a-msg'),'your own challenge isn’t played against yourself')
    a.click('.a-msg .solid');a.wait_for_selector('.a-day')
    a.context.close();x.context.close();c=person(b,reply);c.wait_for_selector('[data-was]');c.click('[data-was]');c.wait_for_selector('.s-news');ok('You beat Ben' in c.inner_text('.s-news'),'on another device you say who you are');c.context.close()
def kept(b):
    "The name that a challenge goes from is seen before anything goes, and Change beside it asks for another"
    a=person(b);a.set_viewport_size({'width':375,'height':553});a.wait_for_selector('.a-day');ids=a.evaluate("QZ.aloneTest.ALL.filter(e=>e.pack==='food').slice(0,5).map(e=>e.id)");game(a,ids)
    for i in range(5):answer(a,True)
    a.wait_for_timeout(1500);t=sent(a,'Test');ok('#b=' in t,'the first time it asks for a name, and goes');a.evaluate("navigator.clipboard.writeText('nothing')");a.reload();a.wait_for_selector('.s-acts button',timeout=20000);a.wait_for_timeout(1500);a.locator('.s-acts button',has_text='Challenge').click();a.wait_for_selector('.a-from');t=' '.join(a.inner_text('.a-from').split());a.screenshot(path='/tmp/alone-from.png');r=a.evaluate("()=>{const d=document.querySelector('.a-dlg'),q=d.getBoundingClientRect();return[q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth,[...d.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44),document.activeElement.type]}")
    ok(t=='From Test Change' and r==[True,True,'submit'] and a.evaluate('navigator.clipboard.readText()')=='nothing',f'the next time it says who it goes from, all of it in sight, and nothing has gone: {t} {r}');a.click('.a-from [data-other]');ok(a.input_value('.a-dlg input')=='Test','Change asks for another name, with this one there');a.fill('.a-dlg input','John');a.press('.a-dlg input','Enter');a.wait_for_timeout(400);link=a.evaluate('navigator.clipboard.readText()').split()[-1];x=person(b,link);x.wait_for_selector('[data-first]');ok('John has challenged you' in x.inner_text('.a-msg') and 'Test' not in x.inner_text('.a-msg'),'it goes with the new one');x.context.close()
    a.reload();a.wait_for_selector('.s-acts button',timeout=20000);a.wait_for_timeout(1500);a.locator('.s-acts button',has_text='Challenge').click();a.wait_for_selector('.a-from');ok(a.inner_text('.a-from b')=='John','which is the one that is kept');a.evaluate("navigator.clipboard.writeText('nothing')");a.click('.a-dlg [type=submit]');a.wait_for_timeout(400);ok('#b=' in a.evaluate('navigator.clipboard.readText()'),'and one press sends it');a.context.close()
def back(b):
    "Coming back: the row of days, what got away, remarks, spelling, nearness, going to a question and on, and the end of the time"
    x=person(b);x.wait_for_selector('.a-day');ok(x.locator('.a-been').count()==0 and x.locator('.a-rows').count()==0,'nothing about earlier days for somebody new')
    ids=x.evaluate("QZ.aloneTest.ALL.filter(e=>!e.q.y&&!e.q.o&&!/\\d/.test(e.q.a)&&e.q.a.split(' / ')[0].length>4).slice(0,20).map(e=>e.id)");game(x,ids)
    said=[answer(x,[True,True,False,True,None,False,False,False,True,True][i%10]) for i in range(20)];print('  ',said);ok(len(set(said))==20,'twenty remarks, none twice');bad_=[i for i,s in enumerate(said) if s in('It happens to everyone.','They can’t all be easy.','That was a hard one.')];ok(all(i%10 in(6,7) for i in bad_),'only somebody who has missed three is consoled')
    x.wait_for_timeout(1500);x.locator('.s-acts button',has_text='Done').click();x.wait_for_selector('[data-hunt]');n=x.evaluate("Object.keys(JSON.parse(localStorage.getItem('quiz-solo-missed'))).length");ok(n==10,f'{n} got away');x.click('[data-hunt]');x.wait_for_selector('.s-play h2');x.evaluate("window.IDS=JSON.parse(localStorage.getItem('quiz-solo-now-free')).g.ids");v=answer(x,True);ok(v.startswith('Got it this time'),v)
    game(x,ids[:5]);x.click('[data-a=skip]');x.wait_for_timeout(300);x.click('[data-a=all]');x.locator('.s-dlg li button').nth(3).click();x.wait_for_timeout(400);answer(x,True);ok(x.locator('.s-pips i.skip').count()==1 and x.inner_text('.s-all b')=='5','going to a question from the list doesn’t mark another as skipped')
    r=x.evaluate("""()=>{const t=(a,v)=>{const r=QZ.solo.told({t:'?',a},v);return r.mark===1?'right':r.close?'ask':r.mark===0?'wrong':'?'};return[t('Saturn','Sattern'),t('Ampersand','and sign'),t('Alexander','Alexandra'),t('United Kingdom','UK'),t('Barometer','barometre'),t('Antonio Vivaldi','zebra'),t('The Nutcracker','nutcracker suite'),t('North Korea','South Korea'),t('Feta','fetta')]}""");print('  ',r);ok(r==['right','wrong','wrong','ask','right','wrong','ask','wrong','right'],'spelt as it sounds counts, something like it asks, and anything else is wrong')
    n=x.evaluate("QZ.aloneTest.ALL.find(e=>e.pack==='hownum'&&!e.q.x.as&&+e.q.x.n>40)?.id");a=x.evaluate("i=>+QZ.aloneTest.BY.get(i).q.x.n",n);AT="()=>{const g=c=>parseFloat(document.querySelector(c).style.left);return[g('.s-ga-y'),g('.s-ga-n'),document.querySelector('.s-kf').innerText]}";far=[]
    for v in (a*.95,a*.8,a*3):
        game(x,[n]);x.fill('.s-a input',str(round(v)));x.click('[data-a=check]');x.wait_for_selector('.s-ga');y,z,w=x.evaluate(AT);far.append(abs(y-z));print('  ',round(v),y,z,x.inner_text('.s-v'));ok('1. You' not in w,'no list of one')
    ok(far[0]<far[1]<far[2] and far[0]<12,'a near guess is drawn near and a far one far')
    game(x,ids[:2],secs=2);x.wait_for_selector('.s-band');ok(x.inner_text('.s-v')=='Out of time.' and x.locator('.s-time').is_hidden(),'it says when the time has gone, and the countdown goes too')
    x.evaluate("()=>{const d=n=>{const t=new Date();t.setDate(t.getDate()-n);return QZ.been.dayId(t)};localStorage.setItem('quiz-solo-me',JSON.stringify({days:{[d(1)]:8,[d(3)]:6.5},best:{},games:2}))}");x.goto(B);x.wait_for_selector('#ownplay');t=x.inner_text('.door.own');ok('You got 8 yesterday' in t and x.locator('.door.own .been li').count()==2,'the home page remembers yesterday');ok(x.evaluate("()=>[...document.querySelectorAll('#ownplay,#code,.make .big')].every(e=>e.getBoundingClientRect().bottom<=innerHeight)"),'with all three ways in still in sight')
    x.goto(B+'solo.html');x.wait_for_selector('.a-been');ok(x.locator('.a-been .been li').count()==2 and 'Play' not in x.inner_text('.a-been'),'only the days that were played are in the row');x.click('.a-more li [data-s=kids]');x.wait_for_selector('.a-step');ok('Children' in x.inner_text('.a-step') and x.evaluate("document.activeElement.innerText")=='Start','a subject asks how long and how hard, with Start ready');x.click('.a-step [data-x="5"]');x.keyboard.press('Enter') if False else x.click('.a-step .solid');x.wait_for_selector('.s-play h2');ok('of 5' in x.inner_text('.s-all'),'five of them');x.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw);new=b.new_context
    # As it is while leagues and games with friends are off, whatever the local service says. tests/league.py has the other half
    def alone_(**k):c=new(**k);c.route('**/api/friends/door',lambda r:r.fulfill(json={'on':False}));return c
    b.new_context=alone_
    for f in (questions,seasons,offline,countdown,player,remote,beaten,kept,back):
        if any(o in f.__name__ for o in only.split(',')):print('--',f.__name__);f(b)
    b.close()
print('FAILED' if bad else 'all fine',bad);sys.exit(bool(bad))
