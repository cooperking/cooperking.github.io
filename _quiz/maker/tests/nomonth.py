# The month has no room for another quiz: whoever made one that hasn't begun, and waits on the players' page, reads until when in the foot, where Start the quiz would be. It can be started once there is room again, and one that has begun goes on
# python3 maker/tests/nomonth.py [width height]
import os,sys,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SEE="""()=>{const e=document.querySelector('#auto'),v=e=>!!e&&!!e.offsetWidth,s=e.querySelector('span'),r=v(e)&&s?s.getBoundingClientRect():null,l=r?[r.top+4,r.bottom-4].map(y=>document.elementFromPoint(r.left+r.width/2,y)):[],k=[...document.querySelectorAll('#hold :is(h1,h2,button),#hold .bring')].filter(v).map(e=>e.getBoundingClientRect());
return{foot:v(e)?e.innerText.replace(/\\s+/g,' ').trim():'',press:[...e.querySelectorAll('button')].filter(v).map(b=>b.innerText.trim()),whole:!!r&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&l.every(m=>m&&s.contains(m)),high:Math.round(document.querySelector('#strip').getBoundingClientRect().height),q:document.querySelector('#root h2')?.innerText||''}}"""
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/nomonth-{n}-{W}.png')
def until(x,f,t,ms=20000):
    try:x.wait_for_function(f"()=>{{const s=({SEE})();return {f}}}",timeout=ms,polling=150);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate(SEE))
at=time.gmtime(time.time()+9*86400);DAY=time.strftime('%Y-%m-%d',at);SAYS=f"New quizzes can’t begin until {time.strftime('%A',at)} {at.tm_mday} {time.strftime('%B',at)}: this month’s allowance is used up. Quizzes that have begun go on."
full={'on':True};links=[]
# What the service tells the controls, with the month used up
def link(w):
    s=w.connect_to_server()
    def down(m):
        try:
            d=json.loads(m)
            if d.get('host'):
                links.append(w)
                if full['on']:m=json.dumps({**d,'full':{'no':'month','until':DAY}})
        except Exception:pass
        w.send(m)
    s.on_message(down);w.on_message(lambda m:s.send(m))
def now(on):full['on']=on;links[-1].send(json.dumps({'full':{'no':'month','until':DAY} if on else None}))
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        code,key=newquiz(title='No room',me='Alex',plays=True,cams=False,after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':600,'tell':3},rounds=[R('rnd00001','Rivers',1,[('What is the longest river in Wales?','Towy')],show='each')])
        c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script("try{localStorage.setItem('quiz-who','x');localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key))
        x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));x.route_web_socket(re.compile('.*'),link)
        x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.tap('[data-way=play]');x.wait_for_timeout(900)
        # Start was pressed a moment before the month was used up
        x.evaluate("c=>sessionStorage.setItem('quiz-start-'+c,Date.now())",code)
        x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(300);x.tap('#in:visible')
        until(x,f's.foot==={SAYS!r}','the foot says so, and until when');x.wait_for_timeout(1200);s=x.evaluate(SEE);shot(x,'says');ok(not s['press'],'with no button to start it',s['press']);ok(s['whole'],'whole and in sight',s);ok(s['high']<=H*.4,'and the foot leaves the page room',s['high'])
        now(False);until(x,"s.press.includes('Start the quiz')",'there is room again: the button is back');x.wait_for_timeout(2500);s=x.evaluate(SEE);ok(not re.search('Rivers|Wales',s['q']) and 'Start the quiz' in s['press'],'and it doesn’t begin by itself',s);x.tap('#auto [data-do=start]');until(x,"/longest river/.test(s.q)",'a press begins it')
        now(True);x.wait_for_timeout(1500);s=x.evaluate(SEE);ok('Pause' in s['foot'] and 'New quizzes' not in s['foot'],'one that has begun goes on, and says nothing of it',s)
    except Exception as e:ok(False,'stopped',str(e)[:600])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
