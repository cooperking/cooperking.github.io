# My team: a bar under the answers with who is in the team and what they have just said, and one panel behind it to write to them, or to everyone. On phones of three sizes, with a call and without, on a laptop and on a television with its remote
# What matters most: with a question open, one press on the bar, then type and Send, and nothing of it reaches anybody outside the team
# python3 maker/tests/myteam.py [360x640 … four refused safari reported stays screens rules change answer joins kinds picture laptop often telly]. SHOTS: where to put pictures
import io,json,os,re,sys,urllib.request as U;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(1,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import engine,mates
from houses import house,at as door
from keyboard import KEYS
from mates import finger
from PIL import Image,ImageDraw
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def until(x,f,t,ms=8000,arg=None):
    try:x.wait_for_function(f,arg=arg,timeout=ms);return ok(True,t)
    except Exception:shot(x,'failed');return ok(False,t,x.evaluate("()=>[document.getElementById('line').innerText,document.getElementById('chat').innerText.slice(0,200),document.body.innerText.slice(0,160)]"))
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/myteam-{n}.png')
BOX=':is(#root,#sheet) input[data-r]:visible'
BAR="t=>{const e=document.getElementById('line');return!e.hidden&&e.offsetHeight>0&&e.innerText.replace(/\\s+/g,' ').includes(t)}"
PANEL="()=>{const e=document.getElementById('chat');return!e.hidden&&e.offsetHeight>0}"
SAID="t=>[...document.querySelectorAll('#chat ol li')].some(e=>e.innerText.includes(t))"
def wire(x):
    "Keeps what goes over this page's link to the service, both ways. x.tell(o) says something to the page as the service would, and x.ask(o) something to the service as the page would"
    x.sent=[];x.got=[]
    def link(w):
        s=w.connect_to_server();x.tell=lambda o:w.send(json.dumps(o));x.ask=lambda o:s.send(json.dumps(o))
        def out(m):x.sent.append(str(m));s.send(m)
        def back(m):x.got.append(str(m));w.send(m)
        w.on_message(out);s.on_message(back)
    x.route_web_socket(re.compile(r'/live|/join|/ws|code='),link)
def quiz(b,cams=False,**k):
    code,key=newquiz(**{'title':'Quiz night','me':'Gwen','cams':cams,'chat':True,'after':1,'wait':True,'between':True,'how':False,'intro':{'on':False},'interval':{'on':False},'prank':{'on':False},'win':{'on':False},'rounds':[R('rnd00001','Out and about',1,[('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff'),('Which planet is nearest the sun?','Mercury')],show='each')],**k})
    c=page(b,'about:blank',1280,800);wire(c);c.goto(B+f'run.html#{code}-{key}');c.wait_for_timeout(1000);return code,key,c
def come(b,code,w,h,name,team,cams=False,asked=None,h_=0):
    "Somebody on a phone, whose keyboard comes up as a phone's does. asked: who says yes to them"
    c=b.new_context(viewport={'width':w,'height':h},**({'has_touch':True,'is_mobile':True,'device_scale_factor':2} if w<700 else {}));c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font)
    if w<700:c.add_init_script(KEYS%((h*45//100,0) if KEYS.count('%d')==2 else h*45//100))
    if name:c.add_init_script(f"try{{localStorage.setItem('quiz-name',JSON.stringify({name!r}))}}catch{{}}")
    x=c.new_page();x.on('pageerror',lambda e:'quiz-live' in str(e) or ok(False,f'an error on the page of {name or "somebody"}',str(e)[:300]));wire(x);x.goto(B+'#'+code);into(x,team,asked,w<700);return x
def into(x,team,asked=None,phone=True):
    x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(500);l=x.locator(f'#tlist [data-t]:has-text("{team}")')
    if l.count():
        finger(x,l);x.wait_for_selector('#sure .solid',state='visible');x.wait_for_timeout(700);finger(x,'#sure .solid')
        if asked:asked.wait_for_selector('#wants .yes',state='visible');asked.wait_for_timeout(1000);finger(asked,'#wants .yes')
    else:
        x.fill('#tname',team);phone and x.evaluate('__away()');x.wait_for_timeout(300);finger(x,'#in:visible' if x.locator('#in').is_visible() else '#in2:visible')
    x.wait_for_function("()=>document.getElementById('join').hidden",timeout=15000);x.wait_for_timeout(1200)
def on(c,x,t,most=12):
    "The quizmaster goes on until these words are on x's page"
    for _ in range(most):
        if t in x.evaluate("()=>document.getElementById('root').innerText"):x.wait_for_timeout(700);return
        c.click('#next');c.wait_for_timeout(900)
        if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click();c.wait_for_timeout(500)
    raise Exception('never came: '+t)
def opens(x):finger(x,'#line' if x.locator('#line').is_visible() else '#say');x.wait_for_function(PANEL);x.wait_for_timeout(300)
def send(x,t):x.keyboard.type(t);x.wait_for_timeout(100);finger(x,'#csend');x.wait_for_timeout(500)
def none(l,t,*words):
    "Nothing of these words has come over the link of any of them"
    x=[(n,w) for n,p in l.items() for w in words if any(w in m for m in p.got)];ok(not x,t,x)
def walk(b,w,h,cams):
    s=f"{w} by {h}, {'in a call' if cams else 'without a call'}: ";n=f"{w}-{'call' if cams else 'none'}-";code,key,c=quiz(b,cams);a=come(b,code,w,h,'Ann','The Smiths',cams);until(a,BAR,s+'alone before the start, the bar says so',arg='Just this phone so far');under=a.evaluate("""()=>{const s=document.getElementById('scb'),l=document.getElementById('line').getBoundingClientRect();if(!s?.offsetHeight)return'';const r=s.getBoundingClientRect();return r.bottom>l.top&&r.top<l.bottom?[r.top,r.bottom,l.top].join():''}""");ok(not under,s+'and Test your sound isn’t over it',under)
    d=come(b,code,w,h,'Bet','The Smiths',cams,a);e=come(b,code,w,h,'','The Smiths',cams,a);r=come(b,code,w,h,'Rob','The Reds',cams);until(a,BAR,s+'the bar has the others in the team',arg='Bet and 1 more');until(r,BAR,s+'and not in the other team',arg='Just this phone so far');shot(a,n+'1-start');on(c,a,'Peru');shot(a,n+'2-question')
    ok(not a.locator('#say').is_visible(),s+'no second button for messages while the bar is there');ok(not r.locator('#line').is_visible(),s+'a team on one phone has no bar while there is something to answer')
    a.locator(BOX).first.tap();a.wait_for_timeout(700);a.keyboard.type('Lim');a.wait_for_timeout(500);y=a.locator(BOX).first.bounding_box()['y']
    opens(d);ok(d.evaluate("()=>document.activeElement.id==='ct'&&document.querySelector('#cto [aria-pressed=true]').dataset.to==='team'"),s+'one press on the bar, and the cursor is in the box for the team');send(d,'Is it Lima perhaps?');shot(d,n+'3-panel')
    until(a,"()=>/Is it Lima perhaps/.test(document.getElementById('tmsg')?.innerText||'')&&document.getElementById('tmsg').offsetHeight>0",s+'whoever is typing sees it above the box');shot(a,n+'4-typing');ok(abs(a.locator(BOX).first.bounding_box()['y']-y)<1,s+'and the box they type in doesn’t move',y,a.locator(BOX).first.bounding_box()['y'])
    finger(a,'#tmsg');a.wait_for_function(PANEL);a.wait_for_timeout(500);ok(a.evaluate("()=>document.activeElement.id==='ct'") and a.evaluate(SAID,'Is it Lima perhaps?'),s+'a press on it opens the panel with the cursor in the box');u=a.evaluate("()=>[...document.querySelectorAll('#ct,#csend,#cq,#cto')].map(e=>{const r=e.getBoundingClientRect();return[e.id,Math.round(r.top),Math.round(r.bottom)]}).filter(l=>l[1]<0||l[2]>visualViewport.height+1)");ok(not u,s+'and the question, the box and Send are above the keyboard',u)
    send(a,'I should think so');until(d,SAID,s+'Send, and the others have it',arg='I should think so');shot(a,n+'5-answered');finger(a,'#cx');a.wait_for_timeout(500);ok(a.evaluate("()=>document.activeElement.matches('input[data-r]')&&document.activeElement.value==='Lim'"),s+'Close goes back to the answer, with what was typed')
    a.keyboard.type('a');a.keyboard.press('Enter');a.evaluate('__away()');a.wait_for_timeout(600);send(d,'Quite sure?');until(a,BAR,s+'the bar shows the next one',arg='Quite sure?');ok(a.evaluate("()=>document.getElementById('line').matches('.new')"),s+'in yellow');shot(a,n+'6-new')
    finger(d,'#cto [data-to=all]');d.wait_for_timeout(200);t=d.evaluate("()=>document.getElementById('csend').innerText");ok(t=='Send to everyone',s+'on the other side the button says so',t);d.focus('#ct');send(d,'Good luck to you all');until(r,"t=>document.body.innerText.includes(t)",s+'and that does reach the other team',arg='Good luck to you all');opens(r);ok(r.evaluate("()=>document.querySelector('#cto [aria-pressed=true]').dataset.to==='all'") and r.evaluate(SAID,'Good luck to you all'),s+'alone in a team, messages open on Everyone')
    e.wait_for_timeout(200);opens(e);e.evaluate('__away()');e.wait_for_timeout(500);shot(e,n+'7-nameless');ok(e.locator('#cnames button').is_visible(),s+'whoever has no name can add one')
    none({'Rob':r,'Gwen':c},s+'nothing that was said in the team has reached the other team or the quizmaster','Is it Lima perhaps','I should think so','Quite sure?')
    for x in(c,a,d,e,r):x.context.close()
def four(b):
    "What is typed for a team stays in it, whatever happens to the team meanwhile"
    s='a change of team: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);r=come(b,code,390,844,'Rob','The Reds');on(c,a,'Peru');opens(d);send(d,'Only for the Smiths');until(a,BAR,s+'Ann has Bet’s message',arg='Only for the Smiths')
    z=come(b,code,390,844,'Cat','The Smiths',asked=a);z.wait_for_selector('#u-say button',state='visible');z.evaluate("()=>{const l=document.getElementById('line'),e=document.getElementById('ct');(l.hidden?document.getElementById('say'):l).click();e.value='S';e.dispatchEvent(new Event('input'));e.value='Said by Cat';document.querySelector('#u-say button').click()}");z.wait_for_timeout(400);was=len(z.sent);z.evaluate("()=>document.getElementById('cf_').requestSubmit()");z.wait_for_timeout(300)
    ok(not [m for m in z.sent[was:] if '"chat"' in m],s+'without a team nothing is sent',z.sent[was:]);ok(z.evaluate("()=>document.getElementById('ct').value")=='Said by Cat',s+'and the words are kept')
    # In no team the panel opens on Everyone, with the words still in it
    if z.evaluate(PANEL):z.evaluate("()=>document.getElementById('cx').click()")
    z.evaluate("()=>{const l=document.getElementById('line');(l.hidden?document.getElementById('say'):l).click();document.getElementById('cf_').requestSubmit()}");z.wait_for_timeout(300);ok(not [m for m in z.sent[was:] if '"chat"' in m] and z.evaluate("()=>document.getElementById('ct').value")=='Said by Cat',s+'nor to everyone, when the panel is opened again without a team',z.sent[was:]);z.context.close()
    opens(a);a.keyboard.type('Bet, it is Lima');a.wait_for_timeout(200);a.ask({'leave':1});a.wait_for_timeout(400);finger(a,'#csend');until(a,"()=>document.getElementById('ct').value==='Bet, it is Lima'&&/not in that team/.test(document.getElementById('cn').innerText)",s+'when the team is another one by now and the page hasn’t heard it, the service sends it to nobody and the words come back')
    if a.evaluate(PANEL):finger(a,'#cx')
    a.evaluate('__away()');a.wait_for_timeout(500);a.evaluate("()=>document.getElementById('tchange').click()");into(a,'The Reds',r);until(a,BAR,s+'in The Reds the bar has The Reds',arg='Rob');ok(not a.evaluate("()=>document.getElementById('line').matches('.new')"),s+'and nothing new from the last team');opens(a);ok(not a.evaluate(SAID,'Only for the Smiths'),s+'nor in the panel');shot(a,'four-reds')
    was=len(a.sent);a.focus('#ct');a.keyboard.down('Enter');a.wait_for_timeout(900);[a.keyboard.down('Enter') or a.wait_for_timeout(60) for _ in range(6)];a.keyboard.up('Enter');t=a.evaluate("()=>[document.getElementById('cn').innerText,document.getElementById('ct').value]");ok(not [m for m in a.sent[was:] if '"chat"' in m] and 'The Reds' in t[0] and t[1]=='Bet, it is Lima',s+'what was typed for the last team isn’t sent to the new one by the first press, however long Enter is held',t,a.sent[was:])
    a.wait_for_timeout(800);finger(a,'#csend');a.wait_for_timeout(500);m=[json.loads(m)['chat'] for m in a.sent[was:] if '"chat"' in m];me=a.evaluate("()=>JSON.parse(localStorage.getItem('quiz-team-'+location.hash.slice(1,6))).id");ok(len(m)==1 and m[0].get('team')==me and m[0]['to']=='team',s+'the next one is, with the team it is for',m,me)
    was=len(a.got);a.ask({'chat':{'t':'For somebody else','to':'team','team':'nosuchteam'}});a.wait_for_timeout(700);ok(any('"nochat"' in m for m in a.got[was:]),s+'the service refuses one for a team that isn’t theirs',a.got[was:]);none({'Ann':a,'Bet':d,'Rob':r,'Gwen':c},s+'and nobody gets it','For somebody else');none({'Rob':r,'Gwen':c},s+'nor has anybody else had the first one','Only for the Smiths');none({'Bet':d,'Gwen':c},s+'and Bet hasn’t had what went to The Reds','it is Lima')
    x=page(b,'#'+code,390,844,signed=False);x.wait_for_selector('#tlist [data-t]:has-text("The Smiths")');x.wait_for_timeout(400);finger(x,'#tlist [data-t]:has-text("The Smiths")');x.wait_for_selector('#sure .solid',state='visible');x.wait_for_timeout(700);finger(x,'#sure .solid');finger(d,'#cx') if d.evaluate(PANEL) else None;d.wait_for_selector('#wants .yes',state='visible');th=next(json.loads(m)['team'] for m in reversed(d.got) if m.startswith('{"team":{'))
    d.tell({'team':th});d.wait_for_timeout(300);ok(not d.locator('#wants').is_visible(),s+'a question about joining that isn’t asked again when the link is back goes')
    for y in(c,a,d,r,x):y.context.close()
def puts(x,t):
    "Types this in the place of what is in the answer box, and puts it in"
    f=x.locator(BOX).first;f.tap();x.wait_for_timeout(400);f.fill(t);x.keyboard.press('Enter');x.evaluate('__away()');x.wait_for_timeout(900)
def refused(b):
    "One that the service sends back keeps whom it was for"
    s='sent back: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);on(c,a,'Peru');opens(a);HAS=lambda:[m for m in a.sent if '"chat"' in m]
    # As it comes back before the message itself does: the page's own copy has no number yet
    a.keyboard.type('Or Cusco');a.evaluate("()=>{document.getElementById('cf_').requestSubmit();document.querySelector('#cto [data-to=all]').click()}");a.tell({'nochat':'fast'});a.wait_for_timeout(50);v=a.evaluate("()=>document.getElementById('ct').value")
    if v=='Or Cusco':
        n=len(HAS());finger(a,'#csend');finger(a,'#csend');a.wait_for_timeout(300);ok(len(HAS())==n and 'for your team' in a.inner_text('#cn'),s+'words for the team that come back on the other side aren’t sent to everyone by one press, nor by two at once',HAS()[n:],a.inner_text('#cn'))
    else:ok(True,s+'the message itself was quicker')
    finger(a,'#cx');finger(d,'#line' if d.locator('#line').is_visible() else '#say') if not d.evaluate(PANEL) else None
    for x in(c,a,d):x.context.close()
def safari(b):
    "Safari gives a button that is pressed no cursor, and takes it from the box it was in"
    s='as Safari presses: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);on(c,a,'Peru');a.evaluate("()=>addEventListener('mousedown',e=>{if(e.target.closest('button')&&!e.defaultPrevented){e.preventDefault();document.activeElement?.blur()}})")
    a.locator(BOX).first.tap();a.wait_for_timeout(700);a.keyboard.type('Lim');opens(d);send(d,'Is it Lima?');a.wait_for_timeout(500);finger(a,'#tmsg');a.wait_for_timeout(500);send(a,'Yes');ok(a.evaluate("()=>document.activeElement.id==='ct'"),s+'after Send the cursor is in the box for the next one');finger(a,'#cx');a.wait_for_timeout(600);v=a.evaluate("()=>[document.activeElement.tagName,document.activeElement.value]");ok(v==['INPUT','Lim'],s+'Close goes back to the answer, with what was typed',v)
    for x in(c,a,d):x.context.close()
def reported(b):
    "What somebody has reported from More, without opening the messages, is gone from the bar at once, and from over the keyboard, and a name with it"
    s='reported: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);on(c,a,'Peru');opens(d);send(d,'You are a banana');until(a,BAR,s+'the message is in the bar',arg='You are a banana');LINE="()=>document.getElementById('line').innerText.replace(/\\s+/g,' ')"
    def report(t):
        finger(a,'#tools');a.wait_for_timeout(300);finger(a,'#mrep');a.wait_for_timeout(400);finger(a,a.locator('#report [data-n]').filter(has_text=t).first);a.wait_for_timeout(300);finger(a,a.locator('#report .solid').first);a.wait_for_timeout(900)
    report('You are a banana');v=a.evaluate(LINE);ok('banana' not in v and v.startswith('My team Bet') and not a.evaluate("()=>document.getElementById('line').matches('.new')"),s+'its words are gone from the bar at once',v);finger(a,'#report [data-close]');a.wait_for_timeout(300)
    a.locator(BOX).first.tap();a.wait_for_timeout(700);v=a.evaluate("()=>document.getElementById('tmsg')?.offsetHeight?document.getElementById('tmsg').innerText:''");ok('banana' not in v,s+'and don’t come back over the keyboard',v);a.evaluate('__away()');a.wait_for_timeout(600)
    report('The name “Bet”');v=a.evaluate(LINE);ok('Bet' not in v and 'A player' in v,s+'a name that was reported isn’t in the bar',v);finger(a,'#report [data-close]');a.wait_for_timeout(300);opens(a);a.evaluate('__away()');a.wait_for_timeout(600);v=a.inner_text('#chat');ok('Bet' not in v and 'banana' not in v and 'A player' in v,s+'nor in the panel',v)
    for x in(c,a,d):x.context.close()
def screens(b):
    "Where there is nothing to scroll for the bar is on every screen of a quiz, and doesn't go away and come back at a title or at the scores. A children's quiz has it too, with no button in its place"
    for w,cams,k in((390,False,{}),(360,engine.has(b,'several'),{'young':True})):
        s=f"every screen, {w} wide{', in a call' if cams else ''}{', a children’s quiz' if k else ''}: ";code,key,c=quiz(b,cams,rounds=[R('rnd00001','Out and about',1,[('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')],show='each'),R('rnd00002','Things to know',2,[(f'What is number {n} in the list?',f'Thing {n}') for n in range(1,11)],show='all')],**k);a=come(b,code,w,640 if w==360 else 844,'Ann','The Smiths',cams);d=come(b,code,390,844,'Bet','The Smiths',cams,a);seen=[];bad_=[]
        for _ in range(14):
            for ms in(150,1100):
                a.wait_for_timeout(ms);v=a.evaluate("()=>[document.getElementById('root').innerText.replace(/\\s+/g,' ').slice(0,34),!!document.getElementById('line').offsetHeight,!!document.getElementById('say').offsetHeight]");seen.append(v[0]);v[1:]==[True,False] or bad_.append([ms,*v])
            c.click('#next');c.wait_for_timeout(250)
            if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click()
        ok(not bad_,s+'the bar is there',bad_);ok(any('Round 2' in t for t in seen) and any('Scores' in t for t in seen),s+'a title and the scores among them',sorted(set(seen)))
        for x in(c,a,d):x.context.close()
def stays(b):
    "While a question is open the bar neither comes nor goes by itself"
    s='the bar stays: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);on(c,a,'Peru');Y="()=>{const r=e=>{const b=document.querySelector(e)?.getBoundingClientRect();return b?Math.round(b.top):0};return[r('#root h2'),r('#sheet input[data-r]'),document.getElementById('line').hidden]}";was=a.evaluate(Y);ok(not was[2],s+'it is there',was)
    a.tell({'mates':{'l':[],'none':0}});a.wait_for_timeout(500);now=a.evaluate(Y);ok(now==was,s+'a phone that goes to sleep moves nothing',was,now);a.tell({'mates':{'l':['Bet'],'none':0}});on(c,a,'Wales');a.tell({'mates':{'l':[],'none':0}});on(c,a,'nearest the sun');was=a.evaluate(Y);ok(was[2],s+'on the next screen it has gone',was);a.tell({'mates':{'l':['Bet'],'none':0}});a.wait_for_timeout(500);now=a.evaluate(Y);ok(now==was,s+'one that wakes moves nothing either',was,now)
    opens(d);send(d,'I am back');until(a,BAR,s+'and it comes with their first message',arg='I am back')
    for x in(c,a,d):x.context.close()
def rules(b):
    "A round's rules are all in sight on its title, in a call too, where the pictures leave them the room. Nothing else about a title changes"
    ALL={'secs':30,'speed':True,'stake':True,'out':True,'now':True,'again':True,'pts':2};SEE="""()=>{const R=document.getElementById('root').getBoundingClientRect(),T=document.querySelector('#root .title'),t=T.getBoundingClientRect(),top=Math.max(R.top,t.top)-1,end=Math.min(R.bottom,t.bottom)+1,l=[...T.querySelectorAll('.r,h2,.rules li')].map(e=>[e.innerText.slice(0,22),e.getBoundingClientRect(),parseFloat(getComputedStyle(e).fontSize)]),f=document.getElementById('faces').getBoundingClientRect(),d=T.querySelector('.disc').getBoundingClientRect(),h=l[0][1];
    return{cut:l.filter(([,r])=>r.top<top||r.bottom>end).map(x=>x[0]),least:Math.min(...l.slice(2).map(x=>x[2])),n:l.length,faces:Math.round(f.height),root:Math.round(R.height),scroll:T.scrollHeight-T.clientHeight,over:d.height>0&&d.width>0&&d.bottom>h.top+1&&d.left<h.left+40}}"""
    for tv,w,h,cams in((False,360,640,True),(False,375,553,True),(False,390,844,True),(True,960,540,True),(False,360,640,False),(False,390,844,False),(True,960,540,False)):
        if cams and not engine.has(b,'calls'):continue
        s=f"a title with every rule, {w} by {h}{', a television' if tv else ''}{', in a call' if cams else ''}: ";code,key,c=quiz(b,cams,rounds=[{**R('rnd00001','Out and about',1,[('Capital of Peru?','Lima'),('Capital of Wales?','Cardiff')],show='each'),'rules':ALL}])
        if tv:a=page(b,'#'+code,w,h,tv=True,signed=False);a.wait_for_selector('#tvway',state='visible');a.wait_for_timeout(500);a.locator('[data-w=here]').click();a.wait_for_selector('#tkeys');join(a,'The Smiths',cams);a.wait_for_timeout(1500)
        else:a=come(b,code,w,h,'Ann','The Smiths',cams)
        d=page(b,'#'+code,390,844,signed=False);d.wait_for_selector('#tname');mates.join(d,'The Smiths',cams);a.wait_for_timeout(1200);c.click('#next');a.wait_for_function("()=>document.querySelectorAll('#root .rules li').length>4");a.wait_for_timeout(1500);v=a.evaluate(SEE);shot(a,f"rules-{'tv' if tv else w}-{'call' if cams else 'none'}");(tv or w,cams) in((360,True),(390,True),(390,False)) and ok(a.locator('#line').is_visible(),s+'and the bar with them');ok(not v['cut'] and v['scroll']<3 and v['n']>6,s+'all of them are in sight',v);ok(v['least']>=(22 if tv else 17),s+'in letters as large as elsewhere',v['least']);ok(not v['over'],s+'and the title’s own picture lies over none',v);cams and ok(v['faces']>=60,s+'with the pictures still there',v['faces'])
        # Letters are a little larger on some televisions and computers. The page looks at its sizes again when the screen's own changes
        a.add_style_tag(content='#root .title>div:first-child{zoom:1.06}');a.set_viewport_size({'width':w,'height':h-2});a.wait_for_timeout(1200);v=a.evaluate(SEE);print('     larger letters:',v,flush=True);shot(a,f"rules-{'tv' if tv else w}-{'call' if cams else 'none'}-larger");ok(not v['cut'] and v['scroll']<3,s+'and with letters 6% larger',v)
        for x in(c,a,d):x.context.close()
def change(b):
    "Who has changed an answer that was in"
    s='an answer changed: ';code,key,c=quiz(b);a=come(b,code,390,844,'Ann','The Smiths');d=come(b,code,390,844,'Bet','The Smiths',asked=a);e=come(b,code,390,844,'','The Smiths',asked=a);r=come(b,code,390,844,'Rob','The Reds');on(c,a,'Peru');puts(a,'Lima');t=d.evaluate("()=>document.getElementById('line').innerText");ok('changed' not in t,s+'the first one says nothing',t)
    puts(d,'Quito');until(a,BAR,s+'the bar says who changed it, and to what',arg='Bet changed it to Quito');ok(not a.evaluate("()=>document.getElementById('line').matches('.new')||!!document.querySelector('#line em')"),s+'not in yellow, and not counted');shot(a,'changed');ok('changed' not in d.evaluate("()=>document.getElementById('line').innerText"),s+'whoever did it isn’t told')
    puts(e,'La Paz');until(a,BAR,s+'whoever has no name is Somebody',arg='Somebody changed it to La Paz');opens(d);send(d,'Not La Paz, I am sure');until(a,BAR,s+'a message comes in its place',arg='Not La Paz, I am sure');finger(d,'#cx');d.evaluate('__away()');d.wait_for_timeout(500);puts(d,'Lima');ok(a.evaluate(BAR,'Not La Paz, I am sure'),s+'and stays when another answer is changed');none({'Rob':r,'Gwen':c},s+'nobody outside the team hears who changed it','"was":1','"by":"Bet"')
    for x in(c,a,d,e,r):x.context.close()
def answer(b):
    "A message to the team is no answer: over the messages stand the question, the seconds that are left, and a button that goes to where it is answered"
    s='over the messages: ';LONG='What is the capital city of Wales, where the river Taff runs down from the hills and through the middle of the town to the sea?';code,key,c=quiz(b,True,rounds=[{**R('rnd00001','Out and about',1,[(LONG,'Cardiff'),('Which of these is in Wales?','Cardiff',['Cardiff','Cork','Crewe','Calais'])],show='each',rules={'secs':25})},R('rnd00002','All together',2,[('Largest ocean?','The Pacific'),('Longest river?','The Nile'),('Highest hill in Wales?','Snowdon')],show='all')])
    a=come(b,code,360,640,'Ann','The Smiths',True);d=come(b,code,360,640,'Bet','The Smiths',True,a);TOP="()=>{const e=document.getElementById('cq'),r=e.getBoundingClientRect(),q=e.querySelector('span')?.getBoundingClientRect(),g=e.querySelector('.go')?.getBoundingClientRect(),n=e.querySelector('em');return{t:e.innerText.replace(/\\s+/g,' '),h:Math.round(r.height),left:n&&!n.hidden?+n.innerText:null,size:n&&g?[getComputedStyle(n).fontSize,getComputedStyle(e.querySelector('.go')).fontSize]:0,apart:!!q&&!!g&&q.right<=g.left,clock:+(document.querySelector('#clock b')?.innerText||-1)}}"
    on(c,a,'capital city');opens(a);t=a.evaluate(TOP);shot(a,'answer-long');ok(t['t'].startswith('1 What is the capital') and 'to the sea?' in t['t'] and 'Answer it' in t['t'] and t['apart'] and t['h']<62,s+'a long question has two lines and its last words',t);ok(t['left'] and abs(t['left']-t['clock'])<=1 and t['size'][0]==t['size'][1],s+'with the seconds that are left, as large as the button’s words',t)
    finger(a,'#cq');a.wait_for_timeout(500);ok(not a.evaluate(PANEL) and a.evaluate("()=>document.activeElement.matches('input[data-r]')"),s+'Answer it closes them, and the cursor is in the answer box');a.keyboard.type('Cardiff');a.keyboard.press('Enter');a.evaluate('__away()');a.wait_for_timeout(700);opens(a);t=a.evaluate(TOP);ok('Cardiff In' in t['t'] and 'Answer it' not in t['t'],s+'an answer that is in stands in its place',t);finger(a,'#cx');a.evaluate('__away()')
    on(c,a,'Which of these');opens(a);finger(a,'#cq');a.wait_for_timeout(500);ok(not a.evaluate(PANEL) and a.locator('#root .opts button, #sheet .choose button').first.is_visible(),s+'with choices it shows them');I=':is(#sheet,#root) input[data-q="2"]'
    for _ in range(12):
        if a.locator(I).count() and a.locator(I).first.is_visible():break
        c.click('#next');c.wait_for_timeout(1100)
        if c.locator('#dlg[open]').count():c.locator('#dlg button').last.click();c.wait_for_timeout(400)
    def third(x,t):f=x.locator(I).first;f.tap();x.wait_for_timeout(400);f.fill(t);x.keyboard.press('Enter');x.evaluate('__away()');x.wait_for_timeout(900)
    third(a,'Cader Idris');third(d,'Snowdon');until(a,"()=>(document.getElementById('line').innerText+(document.getElementById('u-say')?.innerText||'')).includes('Bet changed question 3 to Snowdon')",'in a list it says which question was changed');opens(a);t=a.evaluate(TOP);ok(t['t'].startswith('Question 1') and 'Answer it' in t['t'],s+'where the questions are read out, their number',t);shot(a,'answer-list')
    for x in(c,a,d):x.context.close()
def joins(b):
    "The teams that are there come first"
    AT="()=>{const y=i=>document.getElementById(i).getBoundingClientRect(),l=document.getElementById('tlist');return{list:l.offsetHeight?Math.round(y('tlist').bottom):0,box:Math.round(y('tname').top),top:l.offsetHeight?Math.round(y('tlist').top):0,in:Math.round(y('in').bottom),ask:document.getElementById('tnew').innerText,says:l.innerText.split('\\n')[0]}}"
    code,key,c=quiz(b)
    def new(w,h):
        k=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2);k.set_default_timeout(20000);k.route(re.compile('fonts.g(oogleapis|static)'),font);k.add_init_script(KEYS%((h*45//100,0) if KEYS.count('%d')==2 else h*45//100));x=k.new_page();x.goto(B+'#'+code);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(900);return x
    # Nothing moves for a team that turns up while the page is open: a finger may be on its way
    x=new(360,640);was=x.evaluate(AT);ok(not was['list'] and was['ask']=='What’s your team called?','joining: with no team there it asks for a name only',was)
    a=come(b,code,390,844,'Ann','The Smiths');x.wait_for_function("()=>/The Smiths/.test(document.getElementById('tlist').innerText)");now=x.evaluate(AT);ok((now['box'],now['in'],now['ask'])==(was['box'],was['in'],was['ask']) and now['top']>now['in'],'joining: a team that turns up moves nothing, and stands under everything there is to press',was,now)
    y_=new(360,640);was=y_.evaluate(AT);ok(was['says']=='Is your team here?' and was['ask']=='Or what’s your team called?' and was['list']<was['box'],'joining: a page that opens after that has it first',was)
    r=come(b,code,390,844,'Rob','The Reds');y_.wait_for_function("()=>/The Reds/.test(document.getElementById('tmore').innerText)");now=y_.evaluate(AT);ok(was==now,'joining: and the next one to turn up moves nothing there either',was,now);finger(y_,'#tmore [data-t]');y_.wait_for_selector('#sure .solid',state='visible');ok('The Reds' in y_.inner_text('#sure'),'joining: it can be pressed there too');x.context.close();y_.context.close()
    for n in('Quizzy Rascals','The Wrens','Us','Table nine','Marmalade','Room for one more'):p=page(b,'#'+code,390,844,signed=False);p.wait_for_selector('#tname');join(p,n);p.context.close()
    for w,h in((360,640),(375,553),(390,844)):x=new(w,h);now=x.evaluate(AT);shot(x,f'join-{w}');ok(0<now['list']<now['box'] and now['in']<=h,f'joining, {w} by {h}: eight teams come first, and the box and the button are in sight under them',now);x.context.close()
    d=come(b,code,390,844,'Bet','The Smiths',asked=a);until(a,BAR,'joining: a team is still joined by its name in the list',arg='Bet')
    for y in(c,a,r,d):y.context.close()
def kinds(b):
    for s,k,box in(('children: ',{'young':True},False),('messages off: ',{'chat':False},False)):
        code,key,c=quiz(b,**k);a=come(b,code,375,553,'Ann','The Smiths');d=come(b,code,375,553,'','The Smiths',asked=a);on(c,d,'Peru');until(d,BAR,s+'the bar and the names',arg='Ann');opens(d);d.wait_for_timeout(200);shot(d,s[:4]+'-panel')
        ok(d.evaluate("()=>['ct','csend'].every(i=>!document.getElementById(i).offsetHeight)") and not d.locator('#cto [data-to=all]').is_visible(),s+'no box, and nobody else to write to');ok(not d.locator('#cnames button').is_visible() if 'young' in k else True,s+'and no Add your name' if 'young' in k else s+'names may be added')
        for x in(c,a,d):x.context.close()
    code,key,c=quiz(b,sides='people');l=[]
    for n in('Ann','Bet'):
        x=page(b,'#'+code,390,844,signed=False);join(x,n);l.append(x)
    x=l[0];x.wait_for_timeout(800);ok(not x.locator('#line').is_visible(),'everybody for themselves: no bar before the start');on(c,x,'Peru');ok(not x.locator('#line').is_visible(),'everybody for themselves: nor with a question')
    for x in(c,*l):x.context.close()
# The choices share the height that is left on the screen, so with a bar under them each may be a little lower
def alike(p,o):return len(p)==len(o) and all(a==b or a.startswith('BUTTON') and a.split()[1]==b.split()[1] and int(a.split()[2])>=.85*int(b.split()[2]) for a,b in zip(p,o))
def picture(b):
    "Nothing gets smaller for the bar: a question with a picture has the room it has for a team on one phone"
    f=io.BytesIO();i=Image.new('RGB',(900,600),'#2a6fb0');ImageDraw.Draw(i).ellipse((270,90,630,450),fill='#f2c9a0');i.save(f,'JPEG')
    for w,h in((360,640),(390,844)):
        code,key,c=quiz(b);c.context.close();id_=json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=f.getvalue(),method='POST',headers={'authorization':'Bearer '+key,'content-type':'image/jpeg'})).read())['id'];o_=call('GET',f'/api/quiz?code={code}',None,key)[1];z=o_['quiz'];q=lambda t,a,**k:{'t':t,'a':a,'n':'','p':1,**k}
        z['rounds']=[{**R('rnd00001','Pictures',2,[],show='each'),'q':[q('What is this animal, and where does it live?','A walrus',m={'k':'pic','id':id_}),q('Which of these is it?','Cardiff',o=['Cardiff','Swansea','Newport','Wrexham']),q('Capital of Wales?','Cardiff')]}];call('PUT',f'/api/quiz?code={code}',{'quiz':z,'rev':o_['rev']},key)
        c=page(b,f'run.html#{code}-{key}',1280,800);c.wait_for_timeout(900);s=f'{w} by {h}, ';a=come(b,code,w,h,'Ann','The Smiths');d=come(b,code,w,h,'Bet','The Smiths',asked=a);r=come(b,code,w,h,'Rob','The Reds');SEE="()=>[...document.querySelectorAll('#root figure img,#root .q h2,#root .opts :is(li,button),#sheet input[data-r]')].filter(e=>e.offsetHeight).map(e=>{const r=e.getBoundingClientRect();return[e.tagName,Math.round(r.width),Math.round(r.height)].join(' ')})"
        for t,words in(('a picture: ','this animal'),('choices: ','Which of these')):
            on(c,a,words);a.wait_for_timeout(900);p,o=a.evaluate(SEE),r.evaluate(SEE);shot(a,f'pic-{w}-{t[:3]}');ok(alike(p,o),s+t+'as large with two phones in the team as with one',p,o);ok(a.locator('#line').is_visible() or 'My team' in (a.inner_text('#say') if a.locator('#say').is_visible() else ''),s+t+'and the bar is there, or a button in the foot that says My team')
            if a.locator('#say').is_visible():
                FOOT="()=>[...document.querySelectorAll('#strip>button')].filter(e=>e.offsetWidth).map(e=>e.id+Math.round(e.getBoundingClientRect().left)).join(' ')";was=a.evaluate(FOOT)
                if d.evaluate(PANEL):finger(d,'#cx');d.wait_for_timeout(300)
                opens(d);send(d,'It has tusks');until(a,"()=>/It has tusks/.test(document.getElementById('u-say')?.innerText||'')&&!document.getElementById('u-say').hidden",s+t+'a message passes by');ok(a.evaluate("()=>document.getElementById('say').matches('.new')"),s+t+'and the button is yellow');ok(a.evaluate(FOOT)==was,s+t+'and nothing in the foot has moved for it',was,a.evaluate(FOOT));opens(a);ok(a.evaluate(SAID,'It has tusks') and not a.evaluate("()=>{const e=document.getElementById('u-say');return!!e&&!e.hidden}"),s+t+'and opens on it');finger(a,'#cx');finger(d,'#cx');a.evaluate('__away()');d.evaluate('__away()');a.wait_for_timeout(500)
        for x in(c,a,d,r):x.context.close()
def laptop(b):
    for cams in(False,True):
        s=f"a laptop, {'in a call' if cams else 'without a call'}: ";code,key,c=quiz(b,cams);a=come(b,code,1280,800,'Ann','The Smiths',cams);d=come(b,code,390,844,'Bet','The Smiths',cams,a);on(c,a,'Peru');opens(d);send(d,'Is it Lima perhaps?');until(a,BAR,s+'the bar shows a message',arg='Is it Lima perhaps?');a.locator('#line').click();a.wait_for_function(PANEL);a.wait_for_timeout(400)
        u=a.evaluate("()=>{const p=document.getElementById('chat').getBoundingClientRect();return[...document.querySelectorAll('#root .q h2,#sheet input[data-r]')].filter(e=>e.offsetHeight&&e.getBoundingClientRect().right>p.left+1).map(e=>e.outerHTML.slice(0,80))}");ok(not u,s+'the panel lies over neither the question nor the answer',u);shot(a,f"laptop-{'call' if cams else 'none'}")
        a.keyboard.type('Oh yes');a.keyboard.press('Enter');until(d,SAID,s+'Enter sends',arg='Oh yes');a.locator(BOX).first.click();a.keyboard.type('Lima');a.keyboard.press('Enter');until(a,"()=>/Lima/.test(document.getElementById('cq').innerText)",s+'the panel stays open, and its line has the answer that was given');a.locator('#ct').click();a.keyboard.press('Escape');a.wait_for_timeout(300);ok(not a.evaluate(PANEL),s+'Escape closes it')
        for x in(c,a,d):x.context.close()
def often(b):
    "How often the page measures whether the bar has room, in a call: seldom by itself, and not again and again when the pictures' sizes go to and fro"
    if not engine.has(b,'several'):return
    s='measuring in a call: ';LONG='What is the capital city of Wales, where the river Taff comes down from the hills, '+'goes past a castle and a park and a market and a bridge and a stadium, '*9+'and runs to the sea?';code,key,c=quiz(b,True,rounds=[R('rnd00001','Out and about',1,[('Capital of Peru?','Lima'),(LONG,'Cardiff')],show='each')]);a=come(b,code,360,640,'Ann','The Smiths',True);d=come(b,code,390,844,'Bet','The Smiths',True,a);e=come(b,code,390,844,'','The Smiths',True,a);r=come(b,code,390,844,'Rob','The Reds',True)
    # How often the bar goes or comes: each time the pictures of the call are laid out again, and Safari's engine can fall over two sizes in one go
    COUNT="()=>{const l=document.getElementById('line'),d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'hidden');window.SETS=0;Object.defineProperty(l,'hidden',{configurable:true,get(){return d.get.call(this)},set(v){if(!!v!==d.get.call(this))SETS++;d.set.call(this,v)}})}"
    a.evaluate(COUNT);on(c,a,'Peru');a.wait_for_timeout(10000);n=a.evaluate('SETS');ok(n<3,s+'the bar comes or goes twice at the most in the first ten seconds of a question',n);print('     the bar was put away or back',n,'times',flush=True);h=a.evaluate("()=>document.getElementById('root').clientHeight")
    a.evaluate("()=>new Promise(y=>{SETS=0;let n=0;const f=document.getElementById('faces'),t=setInterval(()=>{f.style.marginBottom=n%2?'':'24px';if(++n>39){clearInterval(t);f.style.marginBottom='';setTimeout(y,900)}},200)})");n=a.evaluate('SETS');ok(n<3,s+'nor again and again when a size goes to and fro forty times',n);print('     then',n,'times',flush=True)
    a.wait_for_timeout(1200);a.evaluate('SETS=0');a.wait_for_timeout(5000);n=a.evaluate('SETS');ok(n==0,s+'and it comes to rest',n);ok(abs(a.evaluate("()=>document.getElementById('root').clientHeight")-h)<3 and a.locator('#line').is_visible(),s+'with the bar and the question as they were')
    # Where there is no room it gives way, and again after others have come and gone, at a size that it has seen
    on(c,a,'runs to the sea');a.wait_for_timeout(1500);GONE="()=>document.getElementById('line').hidden";ok(a.evaluate(GONE),s+'a long question on the smallest phone: the bar gives way')
    a.evaluate("()=>new Promise(y=>{const f=document.getElementById('faces'),e=document.createElement('i'),k=()=>{f.style.marginBottom=f.style.marginBottom?'':'1px'};e.style.display='none';f.append(e);k();setTimeout(()=>{e.remove();k();setTimeout(y,900)},700)})");ok(a.evaluate(GONE),s+'and again after somebody has come and gone')
    for x in(c,a,d,e,r):x.context.close()
def telly(b):
    for cams in(False,True):
        s=f"a television, {'in a call' if cams else 'without a call'}: ";code,key,c=quiz(b,cams)
        def tv(way):
            t=page(b,'about:blank',960,540,tv=True,signed=False);door(t,house(int(API.rsplit(':',1)[1]),way));wire(t);t.goto(B+'#'+code);t.wait_for_selector('#tvway',state='visible');t.wait_for_timeout(500);t.locator(f'[data-w={way}]').click();return t
        t=tv('here');t.wait_for_selector('#tkeys');join(t,'The Smiths');t.wait_for_timeout(1500);d=come(b,code,390,844,'Bet','The Smiths',cams);t.wait_for_selector('#wants .yes',state='visible');t.wait_for_timeout(1000);t.locator('#wants .yes').focus();t.keyboard.press('Enter');d.wait_for_timeout(1500);w=tv('phones');w.wait_for_timeout(1500)
        e=t.evaluate("()=>[Math.round(document.getElementById('strip').getBoundingClientRect().bottom),innerHeight]");ok(e[0]<=e[1]+1,s+'before the start the foot is whole',e);shot(t,f"tv-{'call' if cams else 'none'}-start");on(c,d,'Peru');opens(d);send(d,'Is it Lima perhaps?');t.wait_for_timeout(500)
        if t.locator('#pad').count():t.keyboard.press('Escape');t.wait_for_timeout(500)
        until(t,BAR,s+'the bar shows a message',arg='Is it Lima perhaps?');shot(t,f"tv-{'call' if cams else 'none'}-new")
        for _ in range(8):
            if t.evaluate("()=>document.activeElement.id==='line'"):break
            t.keyboard.press('ArrowDown');t.wait_for_timeout(200)
        t.keyboard.press('Enter');t.wait_for_timeout(500);ok(t.evaluate(PANEL) and t.evaluate(SAID,'Is it Lima perhaps?') and not t.locator('#ct').is_visible(),s+'the arrows reach it, OK opens it, and there is no box');shot(t,f"tv-{'call' if cams else 'none'}-panel");t.keyboard.press('Escape');t.wait_for_timeout(400);ok(not t.evaluate(PANEL),s+'Back closes it')
        # One beside the quiz's own controls is sent none of the team's messages, and says where they are. In a call it has come late, and is told that it has no messages until somebody lets it have them
        h=page(b,'#'+code,960,540,tv=True,signed=False);wire(h);h.wait_for_selector('#tvway',state='visible');h.wait_for_timeout(500);h.locator('[data-w=here]').click();h.wait_for_selector('#tkeys');finger(d,'#cx') if d.evaluate(PANEL) else None;d.evaluate('__away()');join(h,'The Smiths');d.wait_for_selector('#wants .yes',state='visible');d.wait_for_timeout(1000);finger(d,'#wants .yes');h.wait_for_timeout(1800)
        if h.locator('#pad').count():h.keyboard.press('Escape');h.wait_for_timeout(500)
        if h.locator('[data-h=go]').is_visible():h.keyboard.press('Enter');h.wait_for_timeout(500)
        opens(d);send(d,'Only on the phones');[h.keyboard.press('ArrowDown') or h.wait_for_timeout(200) for _ in range(8) if not h.evaluate("()=>document.activeElement.id==='line'")];h.keyboard.press('Enter');h.wait_for_timeout(500);u=h.inner_text('#chat');ok((cams or 'Your team’s messages are on your phones.' in u) and 'No messages yet' not in u and 'Bet' in u,s+'one beside the controls has the names'+('' if cams else ', and says that the messages are on the phones'),u);none({'the television':h},s+'and hasn’t been sent any','Only on the phones');shot(h,f"tv-{'call' if cams else 'none'}-beside")
        none({'the television':w},s+'one that only shows the quiz never has a team’s messages','Is it Lima perhaps');ok(not w.locator('#line').is_visible(),s+'and has no bar')
        for x in(c,t,d,w,h):x.context.close()
if __name__=='__main__':
    want=sys.argv[1:] or ['360x640','375x553','390x844','four','refused','safari','reported','stays','screens','rules','change','answer','joins','kinds','picture','laptop','often','telly']
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for n in want:
            for f,l in([(walk,[*map(int,n.split('x')),k]) for k in(True,False)] if 'x' in n else [({'four':four,'refused':refused,'safari':safari,'reported':reported,'stays':stays,'screens':screens,'rules':rules,'change':change,'answer':answer,'joins':joins,'kinds':kinds,'picture':picture,'laptop':laptop,'often':often,'telly':telly}[n],[])]):
                try:f(b,*l)
                except Exception as e:ok(False,f'{f.__name__} {l} stopped',str(e)[:400],'line',e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno)
                for x in engine.contexts(b):x.close()
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
