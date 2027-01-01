# Who had a question right, with six or fewer playing: one, three and six names, as long as people make them, on a phone, a phone on its side and a television. python3 maker/tests/gotit.py [part of a name]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
# late: what a team had comes 300 ms after the answer, in a message of its own, and takes room from the question: every word of it is still in its place
# Nothing is cut, covered or out of sight, the quickest is named once, names are words and never markup, nobody is named before the answer, and without the names a screen is as it was
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from still import *
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
NAMES=['The Early Birds of Aberystwyth','Grandma and Grandpa Wilkinson','Table for Two','Christopher & Alexandra','<b>Bobby</b> Tables','The Unforgettable Dress Rehearsals']
SIZES={'phone':(390,844),'side':(844,390),'tv':(960,540)}
QS={'choice':({'t':'Which of these is the capital of Peru?','a':'Lima','o':['Quito','Lima','Bogotá','La Paz'],'n':'A third of the country lives there, and it hardly ever rains.','p':1},'Lima','Quito'),
 'word':({'t':'What do you call a castle’s ditch full of water?','a':'Moat','p':1},'moat','pond'),
 'long':({'t':'Which words are on the oldest gravestone in the churchyard?','a':'Here lies the man who told his wife that the ladder was safe','n':'She had it carved herself, and lived for another forty years.','p':1},'Here lies the man who told his wife that the ladder was safe','Gone fishing'),
 'truth':({'t':'A group of flamingos is called a flamboyance.','y':'truth','x':{'r':0,'w':['True','False']},'n':'They stand on one leg to keep the other warm.','p':1},'1','2'),
 'number':({'t':'How many miles is it round the Earth?','y':'number','x':{'n':'24901','win':'close','by':0,'unit':'miles','lo':'','hi':''},'n':'A little less from pole to pole.','p':1},'24901','300')}
TEXT="()=>(document.querySelector('#root .ans')?.innerText||'').replace(/\\s+/g,' ').trim()"
SEEN="""()=>{const a=document.querySelector('#root .ans'),box=e=>e.getBoundingClientRect(),A=box(a),out=[],h=document.querySelector('#root .q h2'),each=e=>[...e.getClientRects()].filter(r=>r.width>2);
for(const e of a.querySelectorAll('.gots li,.got u,:scope>b,:scope>span:not(.got)'))for(const r of each(e)){const m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),t=e.innerText.slice(0,40);
 if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)out.push('off the screen: '+t);if(r.bottom>A.bottom+1||r.top<A.top-1)out.push('out of the band: '+t);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'||e.scrollHeight>e.clientHeight+4&&getComputedStyle(e).overflow==='hidden')out.push('cut: '+t);if(!m||!(e===m||e.contains(m)||m.contains(e)))out.push('covered: '+t+' by '+(m?.id||m?.className||m?.tagName));if(parseFloat(getComputedStyle(e).fontSize)<16)out.push('small: '+t)}
const l=[...a.querySelectorAll('.gots li,.got u,:scope>b')].flatMap(each);l.forEach((r,i)=>l.slice(0,i).forEach(s=>{if(r.left<s.right-1&&s.left<r.right-1&&r.top<s.bottom-8&&s.top<r.bottom-8)out.push('one on top of another')}));
for(const e of document.querySelectorAll('#root .opts li,#root .opts button')){const r=box(e);if(r.height>2&&r.bottom>A.top+1)out.push('an answer to choose from is behind the band: '+e.innerText.replace(/\\s+/g,' ')+', '+Math.round(r.bottom-A.top))}

if(h){const r=box(h);if(r.height<10||r.top<box(document.querySelector('#root')).top-1||r.bottom>A.top+2)out.push('the question isn’t all there: '+Math.round(r.top)+' to '+Math.round(r.bottom)+', above '+Math.round(A.top))}return[...new Set(out)]}"""
LONG=({'t':'In an old Welsh tale a red dragon fought a white one under a hill every night: what is the name of the boy who told the king why his walls fell?','a':'Merlin','n':'He was no older than seven.','p':1},'Merlin','Arthur')
OVER="()=>{const q=document.querySelector('#root .q'),a=q.getBoundingClientRect(),b=q.querySelector('.qt').getBoundingClientRect();return[document.querySelector('#stage').classList.contains('said'),q.classList.contains('spill')?0:Math.round(Math.max(a.top-b.top,b.bottom-a.bottom)),Math.round(a.height),Math.round(b.height)]}"
def late(b):
    for w,h in((390,664),(375,553),(844,390),(667,375)):
        s=Still(b,NAMES[0],w,h,others=NAMES[1:]);x=s.x;send=s.tell
        def tell(m):
            f=m.get('frame') or {}
            if f.get('ans') and (f.get('got') or {}).get('n'):f['got']['who']=NAMES[:3];f['got']['ms']=2345
            if any(v and any(v.values()) for v in (m.get('res') or {}).values()):x.wait_for_timeout(300)
            send(m)
        s.tell=tell
        for name,(q,yes,no) in {**{k:QS[k] for k in('choice','word','long')},'dragon':LONG}.items():
            s.ask(q);s.answer(q,{m:yes if i<3 else no for i,m in enumerate(NAMES)},wait=1000);r=x.evaluate(OVER);ok(r[0] and r[1]<=2,f'late, {name}, {w}x{h}: the question keeps to its place when what a team had comes under it',r)
        s.close()
if __name__=='__main__':
    only=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=CAMS)
        if only in('','late'):late(b)
        for size,(w,h) in SIZES.items():
            if only=='late':continue
            s=Still(b,NAMES[0],w,h,tv=size=='tv',show=size=='tv',others=NAMES[1:]);x=s.x;send=s.tell;names=[True];sent={}
            def tell(m):
                "What the service sends once it names them: whoever is right, in the order they answered"
                f=m.get('frame') or {};sent.update(f)
                if f.get('ans') and f.get('got') and names[0] and f['got']['n']:f['got']['who']=right[0]
                if f.get('ans') and f.get('got'):f['got']['ms']=2345 if 'first' in f['got'] else 0
                send(m)
            s.tell=tell
            for name,(q,yes,no) in QS.items():
                if only not in name:continue
                for k in (1,3,6):
                    right=[NAMES[:k]];at=f'{name}, {size}, {k}';s.ask(q,got={'n':k,'of':6,'first':NAMES[0],'ms':2345,'who':NAMES[:k]});t=x.evaluate("()=>[...document.querySelectorAll('#root .q,#root .ans,#root .call')].map(e=>e.innerText).join(' ')")
                    if k==3:ok(not any(m in t for m in NAMES) and 'got it' not in t and not x.locator('.gots').count(),f'{at}: nobody is named before the answer, even if the names were sent',t)
                    given={m:yes if i<k else no for i,m in enumerate(NAMES)};names[0]=False;s.answer(q,given,wait=1200);old=x.evaluate(TEXT);count='Everyone got it' if k==6 else f'{k} of 6 got it';before=x.evaluate(SEEN)
                    ok(not x.locator('.gots,.named').count() and (old.endswith(count+(f' Quickest: {NAMES[0]} in 2.3 seconds' if k>1 and size!='side' else '')) or not x.locator('#root .got').first.is_visible()),f'{at}: without the names it is as it was',old)
                    names[0]=True;s.ask(q);s.answer(q,given,wait=1500);t=x.evaluate(TEXT)
                    if SHOTS:s.shot(f'{SHOTS}/gotit-{name}-{size}-{k}.png')
                    if name in ('truth','number'):ok(not x.locator('.gots').count() and t==old and all(m in x.inner_text('#root .kpart') for m in NAMES[:k]),f'{at}: a kind that names them itself is as it was',t);continue
                    # A long answer on a phone held on its side takes the room that the names have
                    if name=='long' and size=='side':ok(x.locator('#root .got').first.is_visible() and not [l for l in x.evaluate(SEEN) if l not in before],f'{at}: how many got it, and nothing is cut',t);continue
                    ok(x.evaluate("()=>[...document.querySelectorAll('.gots li')].map(e=>e.firstChild.data)")==NAMES[:k],f'{at}: each of them is named, in words',t);ok(all(t.count(m)==1 for m in NAMES[:k]) and t.count('quickest')==(k>1) and 'Quickest' not in t and ('quickest in 2.3 seconds' in t)==(k>1),f'{at}: once each, with the quickest marked',t);l=[s for s in x.evaluate(SEEN) if s not in before];ok(not l,f'{at}: nothing is cut, covered or out of sight that wasn’t before',l)
            s.close()
        b.close()
    print('all fine' if not bad else f'FAILED {len(bad)}',bad);sys.exit(bool(bad))
