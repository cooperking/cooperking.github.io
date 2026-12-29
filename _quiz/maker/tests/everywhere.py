# Every kind of question on the pages that show many at once: All questions, My answers while a round is open and once it has closed, and the results. Measured on five screens: nothing over its edge, nothing cut off, every question with its words
# python3 maker/tests/everywhere.py [part of a screen's name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os,io,json,subprocess;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
from mates import join
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));SHOTS=os.environ.get('SHOTS');ONLY=sys.argv[1] if len(sys.argv)>1 else '';bad=[]
SCREENS=[('small',360,640,False),('phone',393,852,False),('tablet',820,1180,False),('laptop',1280,720,False),('tv',1280,720,True)]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/every-{n}.png')
def picture(words,w,h,c):
    i=Image.new('RGB',(w,h),c);ImageDraw.Draw(i).text((20,20),words,fill='white');f=io.BytesIO();i.save(f,'JPEG');return f.getvalue()
def upload(code,key,b):return json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=b,method='POST',headers={'authorization':'Bearer '+key,'content-type':'image/jpeg'})).read())['id']
LONG='Which British seaside town, famous for its tower, its trams and its illuminations, was where Sam proposed?'
def questions(ids):
    l=json.loads(subprocess.run(['node',HERE+'/kinds.mjs','--samples'],capture_output=True,text=True).stdout);swap={c*20:ids[n%len(ids)] for n,c in enumerate('abcd')};s=json.dumps(l)
    for a,i in swap.items():s=s.replace(a,i)
    l=[{'n':'',**q} for q in json.loads(s)];pic=lambda n:{'k':'pic','id':ids[n]}
    plain=[{'t':'What does Yusuf call the television remote?','a':'The clicker, or the blipper','n':'','p':1},{'t':LONG,'a':'Blackpool','n':'','p':1,'m':pic(0)},{'t':'','a':'The Eiffel Tower','n':'','p':1,'m':pic(1)},{'t':'Largest planet?','a':'Jupiter','n':'','p':1,'o':['Mars','Jupiter','Venus','Saturn']},{'t':'Which of these did Queen Victoria do in 1840, the year that the first stamps were sold?','a':'She married Prince Albert','n':'','p':1,'o':['She married Prince Albert','She moved to Buckingham Palace','She learned to ride a bicycle','She opened Parliament for the first time']},{'t':'The ashes of the man who invented the Pringles tube are buried in one.','a':'True','n':'','p':1,'y':'truth','x':{'a':True}}]
    return plain,l,[{'t':f'Name this place, number {n+1}' if n%2 else '','a':'Blackpool','n':'','p':1,'m':pic(n%4)} for n in range(6)]
# A second device in the team that answers every question that is open, and says yes to whoever asks to join
BOT="""([code,qs,api])=>new Promise(done=>{const w=new WebSocket(api.replace('http','ws')+'/live/'+code+'?v=1'),s={said:{}};window.bot=s;s.w=w;
const value=q=>q.y?String(QZ.kindOf(q).pretend?.(q,true)??''):q.o?q.a:q.a;s.answer=()=>{for(const [r,l] of Object.entries(qs))l.forEach((q,i)=>{const v=value(q);if(v)w.send(JSON.stringify({ans:{r,q:i,t:v}}))})};
w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.place&&!s.in){s.in=1;w.send(JSON.stringify({in:{place:m.place,on:1}}));w.send(JSON.stringify({join:{n:'Noor'}}))}for(const x of m.wants||[])w.send(JSON.stringify({wants:{yes:x.id}}));if(m.team)done(true)}})"""
# What is wrong on a page. Words over the edge of what they stand in, words or boxes cut off, words that lie over other words, and small letters
LOOK="""([sel,low])=>{const root=document.querySelector(sel),o=[],W=innerWidth,seen=e=>{if(e.checkVisibility&&!e.checkVisibility())return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&+c.opacity>.05};if(!root)return['nothing at '+sel];
const name=t=>'“'+t.trim().replace(/\\s+/g,' ').slice(0,26)+'”',w=document.createTreeWalker(root,4),l=[];
while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('script,style,.sr,[aria-hidden=true],svg')||!seen(e))continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(!r.width)continue;l.push([n,e,[...g.getClientRects()].filter(q=>q.width>2)]);
 const z=parseFloat(getComputedStyle(e).fontSize);if(z<low-.6)o.push(name(n.data)+' is '+z.toFixed(0)+'px');if(r.right>W+1||r.left<-1)o.push(name(n.data)+' is off the page');
 for(let p=e;p&&p!==root.parentElement;p=p.parentElement){const c=getComputedStyle(p),b=p.getBoundingClientRect(),box=parseFloat(c.borderLeftWidth)>0||c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.overflowX!=='visible';if(box&&c.display!=='inline'){if(r.left<b.left-1.5||r.right>b.right+1.5)o.push(name(n.data)+' is over the side of '+(p.className||p.tagName)+' by '+Math.max(b.left-r.left,r.right-b.right).toFixed(0));if(c.overflowY==='visible'&&(r.top<b.top-3||r.bottom>b.bottom+3))o.push(name(n.data)+' is over the edge of '+(p.className||p.tagName));break}}}
for(const i of root.querySelectorAll('input:not([type=range]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea'))if(seen(i)&&i.value){const c=getComputedStyle(i),v=document.createElement('canvas').getContext('2d');v.font=c.font;const room=i.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),need=v.measureText(i.value).width;if(need>room+2&&room<Math.min(need,W*.42)-2)o.push('the answer '+name(i.value)+' has '+room.toFixed(0)+' of '+need.toFixed(0))}
for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a[1]===b[1]||a[1].contains(b[1])||b[1].contains(a[1]))continue;if(a[2].some(p=>b[2].some(q=>Math.min(p.right,q.right)-Math.max(p.left,q.left)>4&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>Math.max(8,.5*Math.min(p.height,q.height)))))o.push(name(a[0].data)+' lies over '+name(b[0].data))}
for(const b of root.querySelectorAll('button'))if(seen(b)){const r=b.getBoundingClientRect();if(r.height<43.5||r.width<34)o.push('button '+name(b.innerText||b.ariaLabel||'')+' '+r.width.toFixed(0)+'x'+r.height.toFixed(0))}
return[...new Set(o)]}"""
def measure(x,name,sel,low=16):
    o=x.evaluate(LOOK,[sel,low]);ok(not o,name,f'{len(o)}:',*o[:9]);return not o
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);code,key=newquiz(title='New Year’s Eve at Noor’s',me='Noor',cams=False,after=99,how=False,theme='party',intro={'on':False},interval={'on':False},win={'on':False},prank={'on':False})
    ids=[upload(code,key,picture(w,*s)) for w,s in (('A',(900,600,'#2a6fb0')),('B',(500,900,'#7a3b8f')),('C',(800,800,'#2f7a43')),('D',(1200,500,'#a0522d')))]
    plain,kinds,pics=questions(ids);kinds=[q for q in kinds if q['y']!='truth']+[{'t':'How long is the Great Wall of China, all its branches counted, and in which century was most of what stands today put up?','a':'13,171 miles, in the fourteenth','n':'','p':2}];parts=[('Odds and ends',plain)]+[(f'Every kind, part {n//6+1}',kinds[n:n+6]) for n in range(0,len(kinds),6)]+[('Pictures',pics)]
    o=call('GET',f'/api/quiz?code={code}',None,key)[1];z=o['quiz'];z['rounds']=[{**R(f'rnd{n+1:05}',t,n%8,[]),'q':q,'ask':'Where is this?' if t=='Pictures' else ''} for n,(t,q) in enumerate(parts)];s=call('PUT',f'/api/quiz?code={code}',{'quiz':z,'rev':o['rev']},key);z=call('GET',f'/api/quiz?code={code}',None,key)[1]['quiz'];ok(len(z['rounds'])==len(parts),'the quiz is made',s)
    c=page(b,f'run.html#{code}-{key}',1280,900);c.wait_for_selector('#next');bot=page(b,'#'+code,390,600,signed=False);bot.evaluate(BOT,[code,{r['id']:r['q'] for r in z['rounds']},API]);P=[]
    for n,w,h,tv in engine.share(SCREENS):
        if ONLY in n:x=page(b,'#'+code,w,h,tv=tv,signed=False);join(x,'Noor');P.append((n,x,tv))
    done=set();boxed=set();later=set()
    for _ in range(260):
        k=P[0][1].evaluate("()=>[document.querySelector('#root .recap h2')?.innerText||'',document.querySelector('#rn')?.innerText||'']")
        # later: the rounds whose answers come after all their questions. The others are told question by question, and the second device answers none of those
        if k[1].endswith(': answers'):later.add(re.sub(r'^\d+\. |: answers$','',k[1]))
        if k[0].startswith('All') and k[1] not in done:
            done.add(k[1]);c.wait_for_timeout(300);bot.evaluate("()=>bot.answer()");c.wait_for_timeout(1400);t=re.sub(r'^\d+\. ','',k[1]);r=[n for n,_ in parts].index(t);want=[re.sub(r'\s+',' ',q['t'])[:30] for q in parts[r][1] if q['t']]
            for n,x,tv in P:
                e=x.locator('#pad')
                if tv and e.count():x.keyboard.press('Escape');x.wait_for_timeout(500)
                shot(x,f'{n}-{r+1}-all');measure(x,f'{n}, {t}: all questions','#root .recap',21 if tv else 16);have=re.sub(r'\s+',' ',x.inner_text('#root .recap'));miss=[w for w in want if w not in have];ok(not miss,f'{n}, {t}: every question has its words',miss)
                x.evaluate("()=>document.querySelector('#mya').click()");x.wait_for_timeout(700);shot(x,f'{n}-{r+1}-mine');ok(x.evaluate("()=>{const b=document.querySelector('#ms .bk-x'),r=b.getBoundingClientRect();return[[.1,.5],[.5,.5],[.9,.5],[.5,.1]].every(([i,j])=>b.contains(document.elementFromPoint(r.left+r.width*i,r.top+r.height*j)))}"),f'{n}, {t}: nothing lies over Back to the quiz');measure(x,f'{n}, {t}: my answers','#ms',21 if tv else 16)
                x.evaluate("()=>document.querySelector('#ms .bk-done, #ms header button')?.click()");x.wait_for_timeout(300)
        if P[0][1].evaluate("()=>!document.querySelector('#sheet').hidden&&!!document.querySelector('#sheet .many')") and k[1] not in boxed:
            boxed.add(k[1])
            for n,x,tv in P:shot(x,f'{n}-boxes-{len(boxed)}');measure(x,f'{n}, {k[1]}: the boxes of a round','#sheet',21 if tv else 16)
        if len(done)==len(parts):break
        c.click('#next',force=True);c.wait_for_timeout(350)
        if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click()
    ok(len(done)>=2,f'{len(done)} of {len(parts)} rounds have a page of all the questions')
    for _ in range(int(os.environ.get('STEPS','400'))):
        if 'Final' in c.inner_text('#now') or c.locator('#next:has-text("Finish")').count():break
        c.click('#next',force=True);c.wait_for_timeout(120)
        if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click()
    c.wait_for_timeout(1500);print('at',c.inner_text('#now')[:80],'|',c.inner_text('#next')[:60])
    said={}
    def closed(n,x,tv,when):
        x.evaluate("()=>document.querySelector('#mya').click()");x.wait_for_timeout(700);shot(x,f'{n}-closed{when and "-again"}');measure(x,f'{n}: my answers once closed{when}','#ms',21 if tv else 16);return x.eval_on_selector_all('#ms .done',"l=>l.map(e=>e.innerText.replace(/\\s+/g,' ').trim())")
    for n,x,tv in P:
        shot(x,f'{n}-end');said[n]=closed(n,x,tv,'');want=sum(len(q) for t,q in parts if t in later);ok(len(said[n])>=want>=36,f'{n}: every answer is there',len(said[n]),'of',want)
        x.goto('about:blank');x.goto(B+'#'+code);x.wait_for_timeout(2500);shot(x,f'{n}-next-day')
        if x.locator('#tvway').is_visible():x.click('#tvway [data-w=here]')
        if x.locator('#in').is_visible():x.locator('#in').click(force=True);x.wait_for_timeout(1500)
        l=closed(n,x,tv,', the next morning');off=[(a,b) for a,b in zip(said[n],l) if a!=b and 'Machu Picchu' not in a];ok(len(l)==len(said[n]) and not off,f'{n}: and they read the same the next morning',len(l),*off[:3])
    # The results, for whoever made it and for somebody who was there
    c.click('#next',force=True);c.wait_for_timeout(2500);f=[f for f in c.frames if 'evenings' in f.url or 'results' in f.url];print('results at',[f.url for f in c.frames][:5])
    for n,x,tv in P:
        for u in [f.url for f in c.frames if '/evenings' in f.url][:1]:
            y=x.context.new_page();y.set_viewport_size(x.viewport_size);y.goto(u);y.wait_for_timeout(2500);y.evaluate("()=>document.querySelectorAll('details').forEach(d=>{d.open=true})");y.wait_for_timeout(300);shot(y,f'{n}-results');measure(y,f'{n}: the results','body',21 if tv else 16);y.close()
    b.close()
print('FAILED '+str(len(bad)) if bad else 'All passed');sys.exit(bool(bad))
