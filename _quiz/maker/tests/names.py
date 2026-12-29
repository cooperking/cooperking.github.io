# Names on a device that has old ones from everywhere: whoever opens a quiz sees the name it has for them before anything is sent, and can change it, there and later under More. A team's name stays with its quiz: in a new one the box is empty, and only the same group is offered its last one, as a button. In quizzes of each kind, in a game with friends and in a quiz played any time. What is shown in a trial changes no name
# python3 maker/tests/names.py [part of a name]. SHOTS: where to put pictures
import os,sys;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(1,os.path.dirname(os.path.abspath(__file__)))
import time
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[];G='abcdef012345'
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
    return v
def shot(x,n):
    if SHOTS:x.screenshot(path=f'{SHOTS}/names-{n}.png')
# Everything this page sends is kept, and each quiz can be said to belong to a group that has played before
WIRE="(()=>{window.SENT=[];const W=WebSocket;window.WebSocket=class extends W{send(t){SENT.push(String(t));super.send(t)}set onmessage(f){super.onmessage=e=>{let d=e.data;if(sessionStorage.group&&typeof d==='string'&&d.includes('\"about\"'))try{const m=JSON.parse(d);if(m.about)m.about.g=sessionStorage.group;d=JSON.stringify(m)}catch{}f.call(this,new MessageEvent('message',{data:d}))}}get onmessage(){return super.onmessage}}})()"
def device(b,w=390,h=664,**old):
    "A phone with these things kept on it already"
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script(WIRE);c.add_init_script("try{if(!localStorage.old){localStorage.old=1;for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)}}catch{}"%json.dumps(old));return c
def tab(c,url,group=''):
    x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page',str(e)[:300]));group and x.add_init_script(f"sessionStorage.group={group!r}");x.goto(B+url);return x
sent=lambda x,t:[s for s in x.evaluate('SENT') if t in s]
kept=lambda x:x.evaluate("()=>Object.fromEntries(Object.entries(localStorage).filter(([k,v])=>/name|team|friends-me|coming/.test(k)))")
def until(x,s,t,what,most=12000):
    try:x.wait_for_function("([s,t])=>[...document.querySelectorAll(s)].some(e=>e.offsetWidth&&e.innerText.includes(t))",arg=[s,t],timeout=most);return ok(True,what)
    except Exception:return ok(False,what,x.evaluate("()=>document.body.innerText.slice(0,300)"))
def rename(x,n):
    "Puts another name in the box that asks for one"
    x.wait_for_selector('#nform input',state='visible');i=x.locator('#nform input');v=i.input_value();i.fill(n);x.wait_for_timeout(200);shot(x,f'box-{n}');x.locator('#sure [data-k=yes]').tap();x.wait_for_timeout(500);return v
OLD={'quiz-team-last':'"Test"','quiz-friends-me':'"Old Friend"','quiz-any-name':'Old Any','quiz-group-'+G:'"The Red Dragons"'}
ONE=[R('rnd00001','One',1,[('Capital of Peru?','Lima')],show='each')]
def quizzes(b):
    kinds={k:newquiz(title=f'Names {k}',me='Ivy',cams=False,rounds=ONE,**({} if k=='teams' else {'sides':k})) for k in ('teams','people','mix')};c=device(b,**{**OLD,'quiz-name':'"Test"'})
    # Teams, in a quiz of nobody it knows
    x=tab(c,'#'+kinds['teams'][0]);x.wait_for_selector('#tname',state='visible');x.wait_for_timeout(1500);t=x.inner_text('#join');shot(x,'teams')
    ok(x.input_value('#tname')=='' and 'Your team:' not in t and 'again' not in t,'teams: the box for the team is empty, and no old one is offered',x.input_value('#tname'),t);ok('You’re Test' in t and x.locator('#jmc').is_visible(),'whose name it has stands there, with Change',t);ok(not sent(x,'Test'),'and nothing with it has been sent',sent(x,'Test'))
    k=kept(x);ok(not {'quiz-team-last','quiz-friends-me','quiz-any-name'}&set(k),'the other old names have gone from the device',k)
    x.tap('#jmc');ok(rename(x,'Ann')=='Test','Change has the name in its box');until(x,'#jme','You’re Ann','and then the new one stands there');ok(x.input_value('#tname')=='' and x.locator('#tname').is_visible(),'the team is still to be named')
    x.fill('#tname','The Kites');x.tap('#in:visible',force=True);x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(1500);ok(sent(x,'"name":"Ann"') and not sent(x,'Test'),'once in, the name she chose is sent, and never the old one',x.evaluate('SENT'));ok('quiz-team-last' not in kept(x),'and her team isn’t kept for other quizzes',kept(x))
    x.tap('#tools');x.wait_for_timeout(300);ok(x.locator('#mname').is_visible(),'More has Change your name',x.inner_text('#menu'));shot(x,'more');x.tap('#mname');rename(x,'Annie');ok(sent(x,'"name":"Annie"'),'which is sent at once',x.evaluate('SENT'));shot(x,'renamed');ok('You’re in, Annie!' in x.inner_text('body'),'and stands on her own page',x.inner_text('body')[:200]);ok(json.loads(kept(x)['quiz-team-'+kinds['teams'][0]])['n']=='The Kites','and the team stays as it is',kept(x));x.close()
    # The same group again
    code,_=newquiz(title='Names again',me='Ivy',cams=False,rounds=ONE);x=tab(c,'#'+code,G);x.wait_for_selector('#jagain',state='visible');ok(x.inner_text('#jagain')=='The Red Dragons again' and x.input_value('#tname')=='','the same group: its last team is offered as a button, and the box is empty',x.inner_text('#join'));shot(x,'again');ok(not sent(x,'Dragons'),'and nothing is sent by itself');x.tap('#jagain',force=True);x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(900);ok(sent(x,'The Red Dragons'),'a press takes it',x.evaluate('SENT'));x.close()
    # Everybody for themselves
    x=tab(c,'#'+kinds['people'][0]);until(x,'#jme','You’re Annie','people: her own name stands there');x.wait_for_timeout(900);ok(not sent(x,'Annie') and x.locator('#in').is_visible(),'nothing sent yet, and one press to go in',x.evaluate('SENT'));shot(x,'people');x.tap('#jmc');x.wait_for_selector('#tname',state='visible');ok(x.input_value('#tname')=='','Change asks for another');x.fill('#tname','Anna');x.tap('#in:visible',force=True);x.wait_for_function("()=>document.getElementById('join').hidden");x.wait_for_timeout(900);k=kept(x);ok(sent(x,'Anna') and json.loads(k['quiz-name'])=='Anna','and that is the name from now on',k);x.close()
    # Mixed into teams
    x=tab(c,'#'+kinds['mix'][0]);until(x,'#jme','You’re Anna','mixed: the same name');x.wait_for_timeout(900);ok(not sent(x,'Anna'),'and nothing sent yet',x.evaluate('SENT'));x.tap('#in:visible',force=True);x.wait_for_timeout(1500);ok(sent(x,'"name":"Anna"'),'then it is',x.evaluate('SENT'));shot(x,'mix');c.close()
def others(b):
    call('POST','/api/owner/friends',{'on':True},json.load(open('/home/claude/maker-secrets.json'))['owner']);c=device(b,375,553,**OLD);x=tab(c,'friends.html');x.wait_for_selector('.fp-q label',state='visible');k=kept(x);ok(x.input_value('#name')=='Old Friend' and json.loads(k['quiz-name'])=='Old Friend' and 'quiz-friends-me' not in k,'a device with a name for games and none of its own keeps that one, once',x.input_value('#name'),k)
    x.fill('#name','Bea');x.locator('.fp-q label').first.tap();x.locator('.fp-n label').first.tap();x.tap('#get');x.wait_for_selector('#hold [data-f=start]');ok(json.loads(kept(x)['quiz-name'])=='Bea','a game started as Bea: that is her name now',kept(x));game=x.url.split('#')[1]
    d=device(b,390,664,**{**OLD,'quiz-name':'"Cat"'});y=tab(d,'#'+game);until(y,'#jme','You’re Cat','a game she is invited to has her own name and no other');shot(y,'game');y.tap('#in:visible',force=True);until(x,'#root,#hold','Cat','and it is the one the others see');y.close();x.close()
    code,key=newquiz(title='Any time',cams=False,rounds=ONE);o=call('GET','/api/quiz?code='+code,None,key)[1];s,a=call('PUT','/api/quiz?code='+code,{'quiz':{**o['quiz'],'any':{'on':True,'show':'each'}},'rev':o['rev']},key);assert s==200,(s,a)
    x=tab(c,'any.html#'+code);x.wait_for_selector('#n-n');ok(x.input_value('#n-n')=='Bea','a quiz played any time has the same name',x.input_value('#n-n'));shot(x,'any');x.fill('#n-n','Beatrix');x.tap('#n-f .solid');x.wait_for_timeout(2000);ok(json.loads(kept(x)['quiz-name'])=='Beatrix','and keeps a new one for everything',kept(x));c.close();d.close()
def trials(b):
    code,key=newquiz(title='A trial',me='Ivy',cams=False,rounds=ONE);c=device(b,**{'quiz-name':'"Ann"','quiz-who':'x'})
    for u in (f'run.html?rehearse=1#{code}-{key}','run.html?practice=1',f'?preview={code}/edit','check.html'):
        x=tab(c,u);x.wait_for_timeout(2500)
        for _ in range(3):
            if x.locator('#next:visible').count():x.locator('#next').first.tap();x.wait_for_timeout(700)
        k=kept(x);ok(json.loads(k.get('quiz-name','""'))=='Ann' and not [n for n in k if n.startswith('quiz-team-')],f'{u.split("#")[0].split("?")[-1].split("=")[0]}: no name is kept or changed',k);x.close()
    c.close()
# A line that has just taken another's place can't be pressed at once in the controls: a press counts from 0.7 seconds on
TAKEN=1000
def doors(b):
    "A locked quiz of each kind: somebody whose name is kept sees it before asking, and once let in there is always a way to join, on a phone and on a television"
    for k in ('teams','people','mix'):
        code,key=newquiz(title=f'Locked {k}',me='Ivy',cams=False,rounds=ONE,**({} if k=='teams' else {'sides':k}));q=page(b,f'run.html#{code}-{key}',1280,720);first=page(b,'#'+code,390,664);first.wait_for_selector('#tname',state='visible');first.fill('#tname','Bob');first.click('#in',force=True);first.wait_for_function("()=>document.getElementById('join').hidden")
        q.wait_for_selector('.k-door [data-door=lock]',state='visible');q.click('.k-door [data-door=lock]');q.wait_for_timeout(800)
        for name in ('Ann',''):
            c=device(b,**{**OLD,**({'quiz-name':json.dumps(name)} if name else {'quiz-friends-me':'""','quiz-any-name':''})});x=tab(c,'#'+code);x.wait_for_selector('#d-n',state='visible');say=f'{k}, {"a name is kept" if name else "none is kept"}: ';ok(x.input_value('#d-n')==name and not sent(x,'"Ann"'),say+'it is in the box for asking, and not sent',x.input_value('#d-n'),x.evaluate('SENT'));name or x.fill('#d-n','Zoe');x.tap('#door .solid');who=name or 'Zoe'
            l=q.locator(f'#knock [aria-label="Let {who} in"]');l.wait_for(state='visible');q.wait_for_timeout(TAKEN);l.click();t0=time.time();came=True
            try:x.wait_for_selector('#in',state='visible',timeout=20000)
            except Exception:came=False
            if not ok(came,say+'let in, Join is there',x.inner_text('body')[:300]):shot(x,'no-join');c.close();continue
            ok(who in x.inner_text('#join'),say+f'with the name, after {time.time()-t0:.1f} s',x.inner_text('#join'));shot(x,f'let-{k}-{who}');x.tap('#in',force=True)
            try:x.wait_for_function("()=>document.getElementById('join').hidden",timeout=10000);ok(True,say+'and a press takes them in')
            except Exception:ok(False,say+'and a press takes them in',x.inner_text('body')[:300])
            x.wait_for_timeout(600);c.close()
        tv=page(b,'#'+code,960,540,tv=True);tv.wait_for_selector('#door .solid',state='visible');tv.wait_for_timeout(400);tv.keyboard.press('Enter');l=q.locator('#knock [data-let]').first;l.wait_for(state='visible');q.wait_for_timeout(TAKEN);l.click();t0=time.time()
        try:tv.wait_for_selector('#join button:visible',timeout=20000);ok(True,f'{k}, a television: let in, there is something to press after {time.time()-t0:.1f} s: {tv.locator("#join button:visible").first.inner_text()[:40]!r}')
        except Exception:ok(False,f'{k}, a television: let in',tv.inner_text('body')[:300])
        shot(tv,f'let-{k}-tv')
        for x in(q,first,tv):x.context.close()
if __name__=='__main__':
    want=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS)
        for f in (quizzes,others,trials,doors):
            if want in f.__name__:
                print('--',f.__name__,flush=True)
                try:f(b)
                except Exception as e:ok(False,f'{f.__name__} stopped',str(e)[:600],'line',e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno)
        b.close()
    print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
