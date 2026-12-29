# Whoever runs a quiz and plays in it hears of a report on the page they play on: a number on the button that leads to the controls, a word for a screen reader when it gets there, nothing over the question and nothing said out loud. Pressed, the list is open. Nobody else has the number. And on the page of whoever reports: any message can be, a name that is hidden is hidden everywhere, and an answer from the service is taken for the report it is about
# python3 maker/tests/ringed.py [width height]. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
from reported import Team
import engine
W,H=map(int,sys.argv[1:3]) if len(sys.argv)>2 else (375,553);SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/ringed-{n}-{W}.png')
def phone(b,mine=0):
    c=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);mine and c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.add_init_script("window.loud_=[];addEventListener('DOMContentLoaded',()=>{const s=document.querySelector('#said');s&&new MutationObserver(()=>s.textContent&&loud_.push(s.textContent)).observe(s,{childList:true,characterData:true,subtree:true})})")
    x=c.new_page();x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,f'an error in the page: {e}'));return x
SEE="()=>{const v=e=>!!e&&!!e.offsetWidth,l=[...document.querySelectorAll('.news')].filter(v),r=document.querySelector('#root .q h2')?.getBoundingClientRect();return{news:l.map(e=>[e.parentNode.id,e.textContent,e.parentNode.getAttribute('aria-label')]),q:r&&[r.top,r.bottom].map(Math.round),note:v(document.querySelector('#u-say')),said:document.querySelector('#said').textContent}}"
LIST="()=>{const d=document.querySelector('#ctl iframe')?.contentDocument,r=d?.querySelector('#reported');return!document.querySelector('#ctl').hidden&&!!r&&!r.hidden&&r.innerText}"
def until(x,f,ms=15000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return True
    except Exception:return False
NEW="()=>[...document.querySelectorAll('.news')].some(e=>e.offsetWidth)"
def go(b,runs):
    self_=runs=='itself';code,key=newquiz(title='Reported',me='Alex',cams=False,sides='people',after=1,how=False,plays=self_,wrote='count',intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':self_,'read':1,'think':600,'tell':600},rounds=[R('rnd00001','One',1,[('What is the longest river in Wales?','Towy'),('What is the capital of Wales?','Cardiff')],show='each',rules={'now':True})])
    m=phone(b);m.goto(B+'#'+code);join(m,'Mia');bob,zed=Team(code,'Bob'),Team(code,'Zed');desk=None
    if self_:
        x=phone(b,1);x.goto(B+f'run.html#{code}-{key}');engine.i_play(x);x.wait_for_timeout(500);x.tap('#next');x.wait_for_selector('#tname',state='visible');x.fill('#tname','Alex');x.wait_for_timeout(200);x.tap('#in:visible',force=True)
    else:
        # By hand: the controls are on a laptop, and the same person plays on a phone that has the quiz's key as well
        desk=page(b,'guide.html',1100,760);desk.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);desk.goto(B+f'run.html#{code}-{key}');desk.wait_for_selector('#next');x=phone(b,1);x.context.add_init_script("try{localStorage.setItem('quiz-maker-mine',JSON.stringify([{code:%r,key:%r}]))}catch{}"%(code,key));x.goto(B+'#'+code);join(x,'Alex')
        for _ in range(12):
            if 'longest river' in m.inner_text('#root'):break
            desk.click('#next',force=True);desk.wait_for_timeout(700)
        x.wait_for_selector('#qm:visible')
    until(x,"()=>/longest river|Controls/.test(document.body.innerText)");x.wait_for_timeout(2500);s=x.evaluate(SEE);ok(not s['news'],f'{runs}: no number while nothing is reported',s['news'])
    bob.send({'chat':{'t':'you are all bananas','to':'all'}});x.wait_for_timeout(1200);ok(any('Bob says you are all bananas' in t for t in x.evaluate('loud_')),f'{runs}: a message is read out',x.evaluate('loud_'));cid=x.evaluate("()=>document.querySelector('#chat [data-rep]')?.dataset.rep||''");x.evaluate('loud_.length=0');was=x.evaluate(SEE)
    ok(bool(cid),f'{runs}: the message has come');r=zed.report('chat',cid,'rude');ok(isinstance(r,dict) and r.get('ok')==1,f'{runs}: Zed reports it',r)
    ok(until(x,NEW),f'{runs}: there is a number on the page of whoever runs it');x.wait_for_timeout(1500);s=x.evaluate(SEE);n=s['news'];shot(x,f'{runs}-number');at='tools' if runs=='itself' else 'qm';name={'tools':'More, 1 reported','qm':'Controls, 1 reported'}[at]
    ok(n==[[at,'1',name]],f'{runs}: 1, on the button that leads to the controls, and a screen reader has it in words',n);ok(s['q']==was['q'] and not s['note'],f'{runs}: nothing is over the question, and it hasn’t moved',was['q'],s);ok(not any('report' in t.lower() for t in x.evaluate('loud_')),f'{runs}: nothing is said out loud',x.evaluate('loud_'));ok(not m.evaluate(SEE)['news'],f'{runs}: Mia has no number')
    if at=='tools':
        x.tap('#tools');x.wait_for_timeout(300);shot(x,f'{runs}-menu');s=x.evaluate(SEE)['news'];ok(['qm2','1','Open the controls, 1 reported'] in s,f'{runs}: under More the same number is on Open the controls',s);x.tap('#qm2')
    else:x.tap('#qm')
    ok(until(x,LIST,25000),f'{runs}: pressed, the list of reports is open');x.wait_for_timeout(800);t=x.evaluate(LIST) or '';shot(x,f'{runs}-list');ok('Bob’s message' in t and 'bananas' in t and 'Zed' not in t,f'{runs}: with the message, and not who reported it',t[:300])
    f=x.frame_locator('#ctl iframe');f.locator('#reported [data-rp=hide]').first.click();x.wait_for_timeout(1200);ok('bananas' not in m.evaluate("()=>document.querySelector('#chat ol').innerText") and 'bananas' not in m.evaluate("()=>document.querySelector('#said').textContent") and 'bananas' not in x.evaluate("()=>document.querySelector('#said').textContent"),f'{runs}: taken down, it is out of the messages and of the line that is read out',m.evaluate("()=>document.querySelector('#said').textContent"))
    f.locator('#rp-back').click();ok(until(x,"()=>document.querySelector('#ctl').hidden",5000),f'{runs}: Back leads to the question again');x.wait_for_timeout(500);s=x.evaluate(SEE);ok(not s['news'],f'{runs}: what has been looked at isn’t counted any more',s['news'])
    r=zed.report('name','Bob','rude');until(x,NEW);s=x.evaluate(SEE)['news'];ok(isinstance(r,dict) and r.get('ok')==1 and len(s)==1 and s[0][1]=='1',f'{runs}: another one is counted by itself',r,s)
    for y in[y for y in(x,m,desk)if y]:y.context.close()
# The part of the page that reports, with a page around it that says what it is told to
PART="""()=>{const sent=[],chats=Array.from({length:12},(_,i)=>({id:'m'+i,n:'Bob',t:'number '+i}));let kept={};document.body.insertAdjacentHTML('beforeend','<p id="none"></p>');
const r=quizReport({$:i=>document.getElementById(i),esc:t=>String(t),code:()=>'x',store:{get:k=>kept[k],set:(k,v)=>{kept[k]=v}},me:()=>({id:'a',n:'Ann'}),person:()=>'',teams:()=>[],call:()=>null,pictures:()=>false,chats:()=>chats,frame:()=>null,send:o=>(sent.push(o),true),replay(){},changed(){},src:()=>'',art:()=>'',mine:()=>false}),d=()=>document.querySelector('#report')?.innerText||'',send=()=>document.querySelector('#report form').requestSubmit(),out={};
r.ask('chat','m0');out.old=d();r.ask('chat','m0');send();r.ask('chat','m1');send();r.heard({k:'chat',id:'m0',no:'gone'});out.first=document.querySelector('#rep-h').innerText;r.heard({k:'chat',id:'m1',ok:1});out.second=document.querySelector('#rep-h').innerText;document.querySelector('#report').close();
r.list();out.few=document.querySelectorAll('#report [data-n]').length;document.querySelector('#report').close();kept['quiz-hid-x']=[];const q=quizReport({$:i=>document.getElementById(i),esc:t=>String(t),code:()=>'x',store:{get:()=>[{k:'name',id:'Bob',n:'Bob',at:'A name'}],set(){}},me:()=>({id:'a',n:'Ann'}),person:()=>'',teams:()=>[],call:()=>null,pictures:()=>false,chats:()=>[],frame:()=>null,send:()=>true,replay(){},changed(){}});
out.names=q.clean({frame:{k:'q',t:'Who is Bob?',o:['Bob','Al'],got:{n:2,of:3,who:['Bob','Ann'],first:'Bob'},buzz:{who:'Bob'},sofar:{n:1,l:[['Bob',3],['Ann',2]]},r:{s:[['Bob',1],['Ann',0]],l:[{t:'Bob',f:['Bob','Al']}],w:[['Bob','Ann'],[]],a:'Bob'},rows:[{n:'Bob'}]},ice:[[['Bob'],['Ann']]],guests:['Bob','Al']});return out}"""
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    try:
        x=phone(b);x.goto(B+'#'+newquiz(title='Parts')[0]);x.wait_for_timeout(700);o=x.evaluate(PART);ok('number 0' in o['old'],'the oldest of twelve messages can be reported from where it stands',o['old']);ok(o['few']==8,'the list to choose from has the last eight',o['few']);ok(o['first']=='Sending…' and o['second']=='Sent. Thank you','an answer about the message before isn’t taken for this one',o['first'],o['second'])
        A='A player';f=o['names']['frame'];ok(f['got']['who']==[A,'Ann'] and f['got']['first']==A and f['buzz']['who']==A and f['sofar']['l']==[[A,3],['Ann',2]] and f['r']['s']==[[A,1],['Ann',0]] and f['r']['l'][0]['f']==[A,'Al'] and f['r']['w']==[[A,'Ann'],[]] and f['rows']==[{'n':A}] and o['names']['ice']==[[[A],['Ann']]] and o['names']['guests']==[A,'Al'],'a hidden name is hidden wherever it comes as a name',o['names']);ok(f['t']=='Who is Bob?' and f['o']==['Bob','Al'] and f['r']['a']=='Bob' and f['r']['l'][0]['t']=='Bob','and left alone in a question, among its answers and as an answer',f);x.context.close()
        for runs in(sys.argv[3:]or('itself','by hand')):go(b,runs)
    except Exception as e:ok(False,'stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
