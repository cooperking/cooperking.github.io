# The rest of an answer, still being typed when the quiz goes on, with its spaces: nothing of it lands in the next question's box, picks one of its choices, presses its buzzer or a button. It doesn't hold back somebody who picks one letter after another, or who hammers the space bar for the buzzer
# And Escape closes a dialog that is up, once, and nothing behind it is picked meanwhile
# python3 maker/tests/strays.py [laptop, phone or dialogs]
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
SENT="(()=>{window.__sent=[];const s=WebSocket.prototype.send;WebSocket.prototype.send=function(m){try{__sent.push(JSON.parse(m))}catch{}return s.call(this,m)}})()"
SEE="""()=>{const v=e=>!!e&&!!e.offsetWidth,i=[...document.querySelectorAll(':is(#sheet,#root) input[data-r]')].find(v);return{q:document.querySelector('#root h2')?.innerText||'',box:i?i.value:null,on:!!i&&document.activeElement===i,at:document.activeElement?.id||document.activeElement?.tagName,picked:[...document.querySelectorAll(':is(#root,#sheet) [data-v][aria-pressed=true]')].map(b=>b.dataset.v),buzz:__sent.filter(m=>m.buzz).length,open:document.querySelector('#buzz')?.getAttribute('aria-disabled')==='false',ans:__sent.filter(m=>m.ans&&m.ans.t).map(m=>[m.ans.q,m.ans.t]),leave:!document.querySelector('#leave').hidden,dialog:!!document.querySelector('dialog[open]')}}"""
T=lambda t,a:{'t':t,'a':a,'n':'','p':1}
QS=[T('What is the longest river in Wales?','Towy'),T('Which city has the Minster?','York'),{**T('What is the capital of Wales?','Cardiff'),'o':['Cardiff','Swansea','Newport','Wrexham']},T('Who wrote Emma?','Jane Austen'),{'t':'Which planet is the largest?','a':'','n':'','p':1,'y':'buzzer','x':{'a':'Jupiter'}}]
def person(b,ctx,mine=True):
    c=b.new_context(**ctx);c.set_default_timeout(30000);c.add_init_script(SENT);mine and c.add_init_script("try{localStorage.setItem('quiz-who','x')}catch{}");c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));return x
def begin(b,ctx,**auto):
    code,key=newquiz(title='Still typing',me='Alex',cams=False,plays=True,wrote='count',how=False,after=1,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':True,'read':1,'think':8,'tell':2,**auto},rounds=[{**R('rnd00001','Five',1,[],show='each'),'q':QS}])
    x=person(b,ctx);x.goto(B+f'run.html#{code}-{key}');x.wait_for_selector('[data-way=play]');x.click('[data-way=play]');x.wait_for_timeout(500);x.click('#next');x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(500);x.fill('#tname','Alex');x.wait_for_timeout(300);x.click('#in:visible',force=True);return x
UP=lambda n:f"()=>(document.querySelector('#root h2')?.innerText||'')==={QS[n]['t']!r}"
def writes(x,n,words):
    "Types these words over and over in the box of question n, a letter every 150 ms, until two seconds into the next question"
    x.wait_for_function(UP(n),timeout=60000);x.locator(':is(#sheet,#root) input[data-r]:visible').first.click();k=0;after=0
    while k<500 and after<14:
        ch=words[k%len(words)]
        if ch=='\n':x.keyboard.press('Enter')if after else None
        elif ch==' ':x.keyboard.press('Space')
        else:x.keyboard.type(ch)
        k+=1;x.wait_for_timeout(120);after+=x.evaluate(SEE)['q']==QS[n+1]['t']
    return x.evaluate(SEE)
def play(b,name,ctx):
    x=begin(b,ctx);laptop=name=='laptop'
    s=writes(x,0,'York City FC ');ok(s['q']==QS[1]['t'],f'{name}: the quiz went on in the middle of York City',s);ok(s['box']=='','and nothing of it is in the next box',s);x.wait_for_timeout(1300);s=x.evaluate(SEE);ok(s['box']=='' and (s['on'] or not laptop),f'{name}: nor a moment later'+(', when the cursor is in it' if laptop else ''),s)
    s=writes(x,1,'Cardiff and a bed \n');ok(s['q']==QS[2]['t'] and not s['picked'],f'{name}: nothing is picked by Cardiff and a bed, nor by Enter',s);x.wait_for_timeout(1000);s=x.evaluate(SEE);ok(not s['picked'] and not [a for a in s['ans'] if a[0]==2],f'{name}: and no such answer was sent',s)
    x.keyboard.press('b');x.wait_for_timeout(100);a=x.evaluate(SEE)['picked'];x.keyboard.press('c');x.wait_for_timeout(200);s=x.evaluate(SEE);ok(a==['Swansea'] and s['picked']==['Newport'],f'{name}: B and then C at once pick as ever',a,s)
    s=writes(x,3,'a b c d ');ok(s['q']==QS[4]['t'] and not s['buzz'],f'{name}: the spaces don’t press the next question’s buzzer',s)
    x.wait_for_timeout(900);k=0
    while k<150 and not x.evaluate(SEE)['buzz']:x.keyboard.press('Space');x.wait_for_timeout(90);k+=1
    s=x.evaluate(SEE);ok(s['buzz'],f'{name}: somebody who hammers the space bar buzzes as soon as it is open',s);x.context.close()
def dialogs(b):
    x=begin(b,dict(viewport={'width':1280,'height':720}),think=600);x.wait_for_function(UP(0),timeout=60000);x.wait_for_timeout(500);x.click('#auto [data-do=skip]');x.wait_for_function(UP(1));x.wait_for_timeout(900);x.click('#auto [data-do=skip]');x.wait_for_function(UP(2));x.wait_for_timeout(900)
    x.click('#tools');x.click('#minv');x.wait_for_timeout(500);ok(x.evaluate(SEE)['dialog'],'Invite people is up');x.keyboard.press('a');x.wait_for_timeout(200);s=x.evaluate(SEE);ok(s['dialog'] and not s['picked'],'a letter picks nothing behind it',s)
    x.keyboard.press('Escape');x.wait_for_timeout(300);s=x.evaluate(SEE);ok(not s['dialog'] and not s['leave'],'one Escape closes it, and nothing is said of leaving',s);x.keyboard.press('a');x.wait_for_timeout(200);ok(x.evaluate(SEE)['picked']==['Cardiff'],'then the letter picks');x.keyboard.press('Escape');x.wait_for_timeout(200);ok(x.evaluate(SEE)['leave'],'and with nothing up Escape says how to leave');x.context.close()
if __name__=='__main__':
    only=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for name,f in(('laptop',lambda:play(b,'laptop',dict(viewport={'width':1280,'height':720}))),('phone',lambda:play(b,'phone',dict(viewport={'width':390,'height':664},is_mobile=True,has_touch=True))),('dialogs',lambda:dialogs(b))):
            if only not in name:continue
            try:f()
            except Exception as e:ok(False,f'{name} stopped',str(e)[:400])
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
