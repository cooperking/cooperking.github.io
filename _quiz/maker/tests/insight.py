# On the phone of whoever made the quiz and plays, where Pause and Skip take some of the room: a picture is large enough to see while its question is asked, and the right choice is in sight with the answer, for somebody who was wrong. python3 maker/tests/insight.py [how many of the longest questions without a picture]. SHOTS is a folder for pictures of what is wrong
from still import *;from family import SITE
import engine
import glob
bad=[];SHOTS=os.environ.get('SHOTS');N=int(sys.argv[1]) if sys.argv[1:] else 24
Q=[q for f in sorted(glob.glob(f'{SITE}/library-*.json')) for q in json.load(open(f)).get('q') or [] if q.get('o') and not q.get('y')]
Q=[*[q for q in Q if q.get('m')][::1 if N>24 else 3],*sorted([q for q in Q if not q.get('m')],key=lambda q:-len(q['t']+''.join(q['o'])+(q.get('n') or '')))[:N]]
SEEN="""()=>{const q=document.querySelector('#root .q'),f=q.querySelector('figure'),r=q.querySelector('.opts .right'),e=r?.getBoundingClientRect(),a=document.querySelector('#root .ans.on')?.getBoundingClientRect(),s=q.getBoundingClientRect();return{pic:f?.clientHeight??null,right:!!e&&e.height>20&&e.top>=s.top-2&&e.bottom<=Math.min(s.bottom,a?.height?a.top:1e4)+12}}"""
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);s=Still(b,'Ann',375,547)
    for q in Q:
        q={**q,'n':q.get('n','')};s.ask(q);s.x.wait_for_timeout(450);p=s.x.evaluate(SEEN)['pic'];w=next(o for o in q['o'] if o!=q['a']);l=[] if p is None or p>=100 else [f'the picture is {p} high'];s.said(w);s.answer(q,{'Ann':w,'Bob':q['a']},wait=700)
        if not s.x.evaluate(SEEN)['right']:l.append('the right choice is out of sight')
        if l:
            bad.append(q['t']);print('NO ',q['t'][:60],l,flush=True)
            if SHOTS:s.shot(f'{SHOTS}/insight-{len(bad)}.png')
    b.close()
print(f'{len(Q)} asked, {len(bad)} not right');sys.exit(bool(bad))
