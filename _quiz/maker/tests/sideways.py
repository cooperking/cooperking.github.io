# A phone held on its side: everything there is to press is in sight at once and nothing lies over anything else, and the whole answer is in sight without a scroll, for the kinds with several things to do. A question that is typed is in sight above its box. python3 maker/tests/sideways.py [kinds, clues, text]. SHOTS is a folder for pictures
from still import *;from family import pack;from tiles import CUT
import engine
bad=[];SHOTS=os.environ.get('SHOTS');only=sys.argv[1:];J=lambda v:json.dumps(v,ensure_ascii=False)
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def long_(id):return max(pack(id),key=lambda q:len(J(q)))
def two(l):return[l[1],l[0],*l[2:]]
P=max((q for q in pack('match') if len(q['x']['l'])<6),key=lambda q:len(J(q)));S=long_('sort');O=long_('order');W=pack('wall')[0]
Q=[('pairs',P,J([[a['a'],b] for a,b in zip(P['x']['l'],two([o['b'] for o in P['x']['l']]))])),('sort',S,J([[t,S['x']['g'][0]['n']] for g in S['x']['g'] for t in g['l'].split('\n')])),('order',O,J(two([o['t'] for o in O['x']['l']]))),
 ('wall',{**W,'x':{**W['x'],'tries':4}},J([h['l'] for h in W['x']['g'][:2]])),('higher',long_('higher'),'h1 l2 h3 l4'),
 ('several',{'t':'Which of these countries are in Africa?','a':'','n':'','p':4,'y':'several','x':{'l':[{'t':'Kenya','r':1},{'t':'Ghana','r':1},{'t':'Peru'},{'t':'Laos'},{'t':'Egypt','r':1},{'t':'Nepal'}],'say':True}},J(['Kenya','Ghana','Peru']))]
# What can't be pressed because it is out of sight or under something else
UNDER="""()=>{const s=document.querySelector('#sheet').getBoundingClientRect();return[...document.querySelectorAll('.yin button:not([disabled])')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>s.bottom+1||r.top<s.top-1||[...b.querySelectorAll('span,b')].some(e=>{const q=e.getBoundingClientRect();if(!q.width||getComputedStyle(e).clipPath!=='none')return false;const t=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return!b.contains(t)})}).map(b=>b.innerText.replace(/\\s+/g,' '))}"""
HID="""()=>{const k=document.querySelector('#root .kpart').getBoundingClientRect(),a=document.querySelector('#root .ans.on')?.getBoundingClientRect(),end=Math.min(k.bottom,a?a.top+8:1e4);return[...document.querySelectorAll('#root .kpart li')].filter(e=>e.getBoundingClientRect().bottom>end+2||e.getBoundingClientRect().top<k.top-2).map(e=>e.innerText.replace(/\\s+/g,' '))}"""
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);s=Still(b,'Ann',844,390,others=('Bob','Cat'))
    for k,q,v in Q:
        if only and k not in only:continue
        q={**q,'n':q.get('n','')};s.ask(q,secs=30);s.x.wait_for_timeout(500);l=s.x.evaluate(UNDER);SHOTS and s.shot(f'{SHOTS}/side-{k}-1.png');ok(not l,f'{k}: all there is to press is in sight',l)
        s.said(v);s.answer(q,{'Ann':v,'Bob':v},wait=1200);l=s.x.evaluate(HID);c=s.x.evaluate(CUT);SHOTS and s.shot(f'{SHOTS}/side-{k}-2.png');ok(not l,f'{k}: the whole answer is in sight',l);ok(not c,f'{k}: no word is cut in two',c)
    # The badge that says an answer is in lies over no word
    LIES="()=>{const i=[...document.querySelectorAll('.yin>i')].find(e=>e.innerText.trim());if(!i)return'no badge';const a=i.getBoundingClientRect(),w=document.createTreeWalker(document.querySelector('.yin .y-in'),4);for(let n;n=w.nextNode();){if(!n.data.trim()||n.parentElement.closest('.y-sr'))continue;const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects())if(b.width>1&&b.right>a.left+1&&b.left<a.right-1&&b.bottom>a.top+2&&b.top<a.bottom-2)return n.data}return''}"
    if not only or 'clues' in only:
        CL=long_('clues')
        for w,h in ((844,390),(375,600),(360,640)):
            c=Still(b,'Ann',w,h,others=('Bob','Cat'));c.ask(CL,secs=30);c.said('1|Somebody else');c.x.wait_for_timeout(500);l=c.x.evaluate(LIES);ok(not l,f'{w}x{h}: the badge lies over no word of a clue',l);c.close()
    s.close()
    # A question that is typed, with a countdown, on phones of several sizes: 844x337 has whoever made the quiz and plays, with Pause and Skip
    T=[{'t':'What is the capital of Peru?','a':'Lima','n':'','p':1},{'t':'Which board game grew out of an older one that was meant to show how landlords get rich at everybody else’s expense?','a':'Monopoly','n':'','p':1},{**next(q for q in pack('pictures') if q.get('m') and not q.get('o') and not q.get('y')),'n':''}]
    SHOWN="()=>{const q=document.querySelector('#root .q').getBoundingClientRect(),h=document.querySelector('#root .q h2'),r=h.getBoundingClientRect(),f=document.querySelector('#root .q figure');return r.height>15&&r.top>=q.top-1&&r.bottom<=q.bottom+1&&parseFloat(getComputedStyle(h).fontSize)>=16&&(!f||f.clientHeight>50)}"
    for w,h in ((844,390),(844,337),(740,360),(667,375)):
        if only and 'text' not in only:break
        s=Still(b,'Ann',w,h,others=('Bob','Cat'))
        for i,q in enumerate(T):s.ask(q,secs=30);s.x.wait_for_timeout(500);SHOTS and s.shot(f'{SHOTS}/side-text-{w}x{h}-{i}.png');ok(s.x.evaluate(SHOWN),f'{w}x{h}: the whole question is in sight above the box: {q["t"][:30]}')
        s.close()
    b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
