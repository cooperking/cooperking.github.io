# A whole evening for three homes with their cameras on, in real browsers: the opening show, every sort of round, the interval, a home whose connection drops, a phone that is reloaded, a camera turned off and on, a television, and the results.
# One command: python3 maker/tests/homes.py. QUIZ_KIT: the folder with kit.py, which says where the local copy is. The stand-in for the video service is started by kit.py. SHOTS: where to put pictures of every step, if anywhere
import json,os,subprocess,sys,time
KIT=os.environ.get('QUIZ_KIT') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'));sys.path.insert(0,KIT)
from kit import *;from mates import join;from houses import house,at
import engine
PORT=int(API.rsplit(':',1)[1])
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,more=''):
    print('ok ' if v else 'NO ',t,'' if v else more,flush=True)
    if not v:bad.append(t)
HOOK="(()=>{let q;Object.defineProperty(window,'QuizCall',{configurable:true,get:()=>q,set(f){q=Object.assign(o=>window.CALL=f(o),f)}});const W=WebSocket;window.socks=[];window.WebSocket=class extends W{constructor(...a){super(...a);socks.push(this)}}})()"
# How many of the others are heard, and seen moving, by a page
CALL_="()=>{const g=[...CALL.debug.got.values()];return[g.filter(x=>x.a&&x.track?.readyState==='live').length,[...document.querySelectorAll('.face:not(.self) video')].filter(v=>!v.hidden&&v.videoWidth>0&&v.readyState>1).length]}"
PLAYED="()=>[...document.querySelectorAll('.face:not(.self) video')].map(v=>v.getVideoPlaybackQuality().totalVideoFrames)"
NOW="()=>[document.querySelector('#now').textContent,document.querySelector('#next').textContent.trim(),document.querySelector('#next').hidden||document.querySelector('#next').disabled||document.querySelector('#next').textContent.trim()==='See the results']"
TOPLINE="(document.querySelector('#root main')?.innerText||'').replace(/\\s+/g,'').replace(/Bonusquestion(?=[A-Z])|Example\\d+/g,'').slice(0,20)"
def until(x,js,arg=None,ms=30000):
    try:x.wait_for_function(js,arg=arg,timeout=ms);return True
    except Exception:return False
def everyone(x,n,what,ms=45000,last=False):
    "The page hears and sees n others, and their pictures move"
    r=until(x,f"n=>{{const r=({CALL_})();return r[0]===n&&r[1]===n}}",n,ms)
    # One computer is every home here. When it can't keep up, a page lets the pictures go for the sake of the sound, and that is right. At the end they have to be back
    if engine.WEBKIT and not r and not last and x.evaluate(f"n=>({CALL_})()[0]===n&&(CALL.state.slow||CALL.state.quality!=='good'||!!CALL.debug.low||!!CALL.debug.upLow)",n):print(f'   NOT JUDGED: {what}: every voice, and the pictures let go, as this computer can’t keep up',flush=True);return
    a=x.evaluate(PLAYED);moved=lambda:len(b_)>=n and all(j>i for i,j in zip(a,b_));end=time.time()+(20 if engine.WEBKIT else 1)
    # In WebKit on a Mac all four homes can stand still for some seconds as another picture begins
    while True:
        x.wait_for_timeout(1500);b_=x.evaluate(PLAYED)
        if moved() or time.time()>end:break
    ok(r and moved(),what,f'heard and seen {x.evaluate(CALL_)}, frames {a} {b_}')
def press(x,sel):
    "Presses a button that may be drawn again at that moment"
    for n in range(6):
        try:x.locator(sel).first.click(force=True,timeout=8000);return
        except Exception:
            if n==5:raise
            x.wait_for_timeout(500)
code,key=newquiz(prank={'on':True,'name':'Alex','want':'I need a biscuit too.'})
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS);engine.needs(b,'several')
    # mine: the quizzes this browser has the keys of. beside: a page whose browser this is another tab of
    def go(url,w,h,tv=False,mine=None,beside=None,signed=True,lives='the television’s'):
        if beside:x=beside.context.new_page();x.set_viewport_size({'width':w,'height':h});x.set_default_timeout(90000);x.on('pageerror',lambda e:ok(False,'no page has an error',str(e)[:300]))
        else:x=page(b,'about:blank',w,h,tv=tv,signed=signed)
        if mine:x.add_init_script("try{localStorage.getItem('quiz-maker-mine')||localStorage.setItem('quiz-maker-mine',%s)}catch{}"%json.dumps(json.dumps([{'code':mine[0],'key':mine[1],'title':'Mine'}])))
        if not beside:at(x.context,house(PORT,lives))
        x.add_init_script(HOOK);x.goto(B+url);x.wait_for_timeout(800);x.on('dialog',lambda d:d.accept());return x
    # The Smiths are guests. The Joneses made the quiz, and play in another tab of the browser that has its controls. Taid is signed in and has made a quiz of his own
    run=go(f'run.html#{code}-{key}',1280,800,mine=(code,key),lives='Joneses');homes={'Smiths':((390,844),{'signed':False}),'Joneses':((1280,800),{'beside':run}),'Taid':((820,1180),{'mine':newquiz(title='Another')})};P={}
    for n,(s,o) in homes.items():P[n]=go('#'+code,*s,lives=n,**o);join(P[n],n,True)
    tv=go('#'+code,960,540,True);press(tv,'[data-w=here]:visible,#in:visible');said={};stood=0;last=None;seen=[];did=set()
    for n,x in P.items():everyone(x,2,f'{n}: hears and sees the other two homes before it starts')
    for step in range(120):
        s=run.evaluate(NOW)
        if not run.evaluate('()=>CALL.state.on') and run.locator('#tjoin:visible').count():
            run.click('#tjoin');ok(until(run,'()=>CALL.state.on'),'the quizmaster turns on their camera')
            for n,x in [*P.items(),('the quizmaster',run)]:everyone(x,3,f'{n}: hears and sees everyone')
        for i,(n,x) in enumerate(P.items()):
            l=x.locator('#sheet input[data-r]:visible')
            for j in range(l.count()):
                f=l.nth(j)
                if not f.input_value():w=['Towy','Lima','Rome'][i];f.fill(w);said[n,f.get_attribute('data-r'),f.get_attribute('data-q')]=w
            c=x.locator('.choose [data-v]:visible')
            if c.count() and not x.locator('.choose [aria-checked=true]:visible,.choose [aria-pressed=true]:visible').count():c.nth(i%c.count()).click()
        if SHOTS:
            for n,x in [('run',run),*P.items(),('tv',tv)]:x.screenshot(path=f'{SHOTS}/homes-{step:03}-{n}.jpg',type='jpeg',quality=60)
        for _ in range(12):
            c=run.locator('.chk [data-mk]:visible')
            if not c.count():break
            c.nth(1).click();run.wait_for_timeout(60)
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click();run.wait_for_timeout(300);continue
        s=run.evaluate(NOW);seen.append(s[0])
        if len(said)>=6 and 'drop' not in did:
            did.add('drop');x=P['Joneses'];i=x.evaluate('()=>CALL.state.id');x.evaluate('()=>socks.forEach(w=>w.close())');ok(until(x,"i=>socks[socks.length-1].readyState===1&&CALL.state.id===i",i),'a home whose link drops keeps its place on the call');everyone(x,3,'and still hears and sees everyone')
            x=P['Smiths'];a=x.evaluate(f"()=>localStorage['quiz-answers-{code}']");x.reload();x.wait_for_timeout(1200);join(x,'Smiths',True);everyone(x,3,'a phone that is reloaded hears and sees everyone again');ok(x.evaluate(f"()=>localStorage['quiz-answers-{code}']")==a,'and has its answers');everyone(P['Taid'],3,'and is seen by the others')
            x=P['Taid'];x.evaluate('()=>CALL.cam()');ok(until(P['Joneses'],"()=>CALL.state.people.some(p=>p.n==='Taid'&&!p.cam)"),'a camera turned off is seen to be off');x.evaluate('()=>CALL.cam()');everyone(P['Joneses'],3,'and on again')
        if s[2]:
            stood+=1
            if stood>8:break
            run.wait_for_timeout(1000);continue
        stood=0;run.click('#next');run.wait_for_timeout(900)
    a=json.loads(subprocess.run(['node','-e',"const w=new WebSocket(process.argv[1]);w.onopen=()=>w.send(JSON.stringify({key:process.argv[2]}));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.host){console.log(JSON.stringify(m.answers));process.exit()}}",API.replace('http','ws')+'/live/'+code,key],capture_output=True,text=True,timeout=30).stdout or '{}');got=[v for t in a.values() for r in t.values() for v in r.values()];ok(all(got.count(w)>=sum(v==w for v in said.values()) for w in set(said.values())),f'every answer typed in every home counts ({len(said)})',f'{said} {a}')
    print('   steps:',' | '.join(seen));ok('inal' in run.evaluate(NOW)[0],'the evening goes on to its end',str(run.evaluate(NOW)))
    for n,x in P.items():ok(until(x,'t=>'+TOPLINE+'===t',run.evaluate("()=>{const document=window.document.querySelector('#pv iframe').contentWindow.document;return "+TOPLINE+'}')),f'{n}: has the last screen',x.evaluate('()=>'+TOPLINE));everyone(x,3,f'{n}: still hears and sees everyone at the end',last=True)
    pts=call('GET','/api/quiz?code='+code,k=key)[1]['sync'].get('pts') or {};ok(len(pts)>=3,'the points are kept',str(pts));b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(1 if bad else 0)
