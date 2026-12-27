# The controls inside the players' page, for somebody who plays and runs the quiz on one phone with a camera: everything in the row at the foot is in reach at every step, in one column while the phone is upright and in two on its side. python3 maker/tests/upright.py [390x664]. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import sys,os;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
bad=[];SHOTS=os.environ.get('SHOTS');SIZES=[tuple(map(int,s.split('x'))) for s in sys.argv[1:]] or [(390,664),(375,553),(360,640),(844,390)]
def ok(v,t,more=''):print('  ok ' if v else '  NO ',t,'' if v else more,flush=True);v or bad.append(t)
LOOK="""()=>{const W=innerWidth,H=innerHeight,n=e=>(e.innerText||e.id).trim().replace(/\\s+/g,' '),seen=e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&getComputedStyle(e).visibility!=='hidden'};
const out=[...document.querySelectorAll('#bar button,#warn>button,#more>summary')].filter(seen).filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.right>W+1||b.top<-1||b.bottom>H+1}).map(n);
const p=document.getElementById('priv').getBoundingClientRect(),s=document.getElementById('side').getBoundingClientRect();return{W,H,out,cols:p.width&&s.width&&s.left>=p.right-1?2:1,narrow:p.width?p.width/W:1,next:document.getElementById('next').innerText}}"""
CLIP={'k':'film','id':'99','name':'A clip'}
Z=dict(cams=True,sides='teams',after=2,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[R('rnd00001','Capitals',0,[('The capital of France?','Paris'),('The capital of Italy?','Rome'),('The capital of Spain?','Madrid')],bonus={'t':'Name the film','a':'Unforgiven','n':'1992','m':CLIP}),R('rnd00002','Planets',1,[('Largest planet?','Jupiter'),('Nearest the sun?','Mercury')],show='each')])
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=CAMS)
        for w,h in SIZES:
            up=h>w;code,key=newquiz(**Z);print(f'{w}x{h}',flush=True);c=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
            c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:'%s',key:'%s',title:'A quiz'}]))}catch{}"%(code,key));c.route('**/quiz-live.cooper*/**',lambda r:r.abort());c.route(re.compile('fonts.g(oogleapis|static)'),font);c.set_default_timeout(15000)
            x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:200]));x.goto(B+'#'+code);x.wait_for_selector('#tname');join(x,'Us',cam=True);k=[0];f=None
            def ctl():
                "Opens the controls"
                global f;x.locator('#qm').tap();f=x.wait_for_selector('#ctl iframe').content_frame();f.wait_for_selector('#next:not([disabled])')
            ctl()
            def look(t):
                "Whether all of the row at the foot is on the screen, and how many columns there are"
                x.wait_for_timeout(500);v=f.evaluate(LOOK);k[0]+=1
                if SHOTS:x.screenshot(path=f'{SHOTS}/{w}x{h}-{k[0]:02}-{t.split(",")[0].replace(" ","-")}.png')
                ok(not v['out'],f'{t}: every button is in reach',v);ok((v['cols']==1 and v['narrow']>.8) if up else v['cols']==2 or v['next']=='Show leaderboard',f'{t}: '+('one column' if up else 'two columns'),v)
            def go(t=''):
                "Presses the big button"
                f.wait_for_function("t=>document.getElementById('next').innerText.includes(t)",arg=t);x.wait_for_timeout(480);f.locator('#next').tap();x.wait_for_timeout(300)
                if f.locator('#dlg').is_visible():f.locator('#dlg #no').tap();x.wait_for_timeout(300)
            look('holding page');go('Start');look('the first round');go('Bonus');look('a bonus question before its clip');go('Play');look('a bonus question while its clip plays');x.locator('#qm').tap();x.wait_for_timeout(300)
            x.locator('#sheet input:visible').first.fill('Unforgiving men');x.locator('#sheet input:visible').first.press('Enter');x.wait_for_timeout(300);ctl();go('Planets');look('the next round');go('Question 1');look('a question');go('Question 2');look('a second question')
            for n in range(12):
                t=f.locator('#next').inner_text();look(f'{k[0]+1}, {t}')
                if 'Final' in t or 'leaderboard' in t.lower():break
                go()
            go();look('the scores');c.close()
        b.close()
    print('all fine' if not bad else f'FAILED {len(bad)}');sys.exit(bool(bad))
