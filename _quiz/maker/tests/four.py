# Sixteen words sorted four at a time on two phones of one team in a live quiz, and in a quiz played any time, in a real browser. python3 maker/tests/four.py
# QUIZ_KIT as in the other tests. SHOTS is a folder for pictures of the screens
import os,sys
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *;from mates import join
import engine
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t,flush=True)
    if not v:bad.append(t)
def shot(x,n):
    if SHOTS:x.screenshot(path=os.path.join(SHOTS,n+'.png'))
G=[('Birds',['Robin','Swift','Kite','Crane']),('Fish',['Cod','Perch','Bass','Ray']),('Tools',['Saw','File','Plane','Level']),('Hats',['Bowler','Fez','Beret','Boater'])]
wall=lambda tries:{'t':'Find four groups of four.','a':'Birds and the rest','n':'','p':4,'y':'wall','x':{'g':[{'n':n,'l':l} for n,l in G],**({'tries':tries} if tries else {})}}
quiz=lambda any_=None:dict(rounds=[{**R('rnd00001','Walls',0,[]),'q':[wall(4),wall(0)],'show':'each'}],intro={'on':False},interval={'on':False},win={'on':False},cams=False,**({'any':any_} if any_ else {}))
def four(x,l,box):
    for t in l:x.locator(f'{box} .y-brick',has_text=re.compile('^'+t+'$')).click(timeout=20000)
code,key=newquiz(**quiz())
with sync_playwright() as pw:
    b=engine.launch(pw);a=page(b,'#'+code,390,844);join(a,'Reds');c=page(b,'#'+code,390,844);c.wait_for_timeout(300);c.locator('#team button',has_text='Reds').first.click() if c.locator('#team button',has_text='Reds').count() else c.fill('#tname','Reds')
    if c.locator('#in2').is_visible():c.click('#in2')
    elif c.locator('#in').is_visible():c.click('#in')
    c.wait_for_timeout(600)
    if c.locator('#sure button').first.is_visible():c.locator('#sure button').first.click();c.wait_for_timeout(600)
    # Somebody who is in the team says yes to whoever would like to join it
    a.wait_for_timeout(900);y=a.locator('button.yes:visible');y.first.click() if y.count() else None;a.wait_for_timeout(500)
    h=page(b,'solo.html');h.wait_for_function('window.QZ?.ask')
    show=lambda i,o='{}':h.evaluate("async([api,code,key,q,i,o])=>{if(!window._w){_w=new WebSocket(api.replace('http','ws')+'/live/'+code);await new Promise(y=>_w.onopen=y);_w.send(JSON.stringify({key}));await new Promise(y=>setTimeout(y,300))}const {d}=QZ.ask(q);_w.send(JSON.stringify({frame:{v:1,k:'q',phones:true,title:'Walls',theme:'party',t:q.t,i,n:i+1,rid:'rnd00001',y:'wall',d,...JSON.parse(o),open:JSON.parse(o).ans?[]:[{id:'rnd00001',n:'Walls',k:i+1,only:i,d:Array(i).fill(null).concat({y:'wall',d})}]}}))}",[API,code,key,wall(4 if i==0 else 0),i,o])
    show(0);box='#root';
    a.wait_for_timeout(1500);shot(a,'four-0a');shot(c,'four-0c')
    for x in(a,c):x.wait_for_selector('.y-brick',timeout=9000)
    where=a.evaluate("document.querySelector('.y-brick').closest('#root,#sheet,#ms').id");box='#'+where;shot(a,'four-1');four(a,['Robin','Swift','Kite','Cod'],box);a.locator(f'{box} [data-f=go]').click();a.wait_for_function("t=>document.querySelector(t+' .y-ktip').textContent.includes('One away')",arg=box);ok(a.locator(f'{box} .y-lives .y-gone').count()==1,'one away');shot(a,'four-2');c.wait_for_function("t=>document.querySelectorAll(t+' .y-lives .y-gone').length===1",arg=box);ok(True,'and the other phone of the team has one go fewer')
    four(c,G[3][1],box);c.locator(f'{box} [data-f=go]').click();c.wait_for_selector(f'{box} .y-found');ok('Hats' in c.inner_text(f'{box} .y-found'),'a group, and what links it');a.wait_for_selector(f'{box} .y-found');ok('Hats' in a.inner_text(f'{box} .y-found') and a.locator(f'{box} .y-brick').count()==12,'on both phones');shot(a,'four-3')
    a.reload()
    for _ in range(40):
        a.wait_for_timeout(300)
        if a.locator(f'{box} .y-found').count() and not a.locator('#join').is_visible():break
        a.evaluate("for(const i of ['in2','in']){const b=document.getElementById(i);if(b&&b.offsetWidth){b.click();break}}")
    a.wait_for_selector(f'{box} .y-found');a.wait_for_timeout(400);ok('Hats' in a.inner_text(f'{box} .y-found') and a.locator(f'{box} .y-lives .y-gone').count()==1,'after a reload, as it was')
    for l in (G[0][1],G[1][1]):
        for t in a.locator(f'{box} .y-brick[aria-pressed=true]').all_inner_texts():a.locator(f'{box} .y-brick',has_text=re.compile('^'+t+'$')).click()
        four(a,l,box);a.locator(f'{box} [data-f=go]').click();a.wait_for_timeout(400)
    ok('All four found' in a.inner_text(f'{box} .y-ktip') and a.locator(f'{box} .y-found li').count()==4 and not a.locator(f'{box} [data-f=go]').count(),'all four');shot(a,'four-4')
    show(1);a.wait_for_function("t=>document.querySelectorAll(t+' .y-brick').length===16&&!document.querySelector(t+' .y-lives')",arg=box);four(a,G[2][1],box);ok('Group 1' in a.locator(f'{box} .y-found button').first.get_attribute('aria-label') and not a.locator(f'{box} .y-lives').count(),'one from an older quiz is sorted as it was')
    for x in(a,c,h):x.context.close()
    code,key=newquiz(**quiz());s,o=call('GET','/api/quiz?code='+code,None,key);call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],'any':{'on':True,'show':'each'}},'rev':o['rev']},key)
    x=page(b,'any.html#'+code,390,844);x.wait_for_selector('input');x.fill('input','Ann');x.keyboard.press('Enter');x.wait_for_timeout(800)
    for _ in range(3):
        if x.locator('.y-brick').count():break
        y=x.locator('#n-go,[data-a=start]')
        if y.count():y.first.click()
        x.wait_for_timeout(700)
    four(x,['Robin','Swift','Kite','Cod'],'.s-a');x.click('[data-a=four]');x.wait_for_selector('.s-lives .gone');ok('One away' in x.inner_text('.s-four'),'played any time: one away');shot(x,'four-5')
    for t in x.locator('.y-brick[aria-pressed=true]').all_inner_texts():x.locator('.y-brick',has_text=re.compile('^'+t+'$')).click()
    for l in (G[0][1],G[1][1],G[2][1]):four(x,l,'.s-a');x.click('[data-a=four]');x.wait_for_timeout(300)
    x.wait_for_selector('.s-band');ok('All four' in x.inner_text('.s-v'),'and all four: '+x.inner_text('.s-v'));b.close()
print('FAILED' if bad else 'all fine',bad);sys.exit(bool(bad))
