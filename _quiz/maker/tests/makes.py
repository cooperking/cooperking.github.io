# Making a quiz to play in: asked once whether the maker plays, ready-made questions with their answers covered, swapped and opened, names kept, no interval that nobody asked for, and the same again with new questions
# python3 maker/tests/makes.py. QUIZ_KIT: the folder with kit.py. MAILS: the file that keeps the mail. SHOTS: where to put pictures
import sys,os,time;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
SHOTS=os.environ.get('SHOTS');MAILS=os.environ.get('MAILS','/home/claude/mails.jsonl');PW=json.load(open('/home/claude/maker-secrets.json'))['password'];bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
def shot(x,n,**k):
    if SHOTS:x.screenshot(path=f'{SHOTS}/makes-{n}.png',**k)
def signin(x):
    who=f'makes{time.time_ns()}@example.com';x.fill('#em',who);x.click('#ef .solid');x.wait_for_selector('#kc',state='visible')
    mail=next(m for m in reversed([json.loads(l) for l in open(MAILS)]) if m['to']==who);x.fill('#kc',re.search(r'\b\d{6}\b',mail['text']).group(0));x.click('#kf .solid');x.wait_for_timeout(1200)
def saved(x):x.wait_for_function("()=>/Saved/.test(document.body.innerText)",timeout=15000);code,key=x.url.split('#')[1].split('-',1);return code,key,call('GET',f'/api/quiz?code={code}',None,key)[1]['quiz']
def answers(x):return x.evaluate("()=>document.querySelector('#main').innerText")
with sync_playwright() as pw:
    b=pw.chromium.launch(args=CAMS);x=page(b,'#signin',390,844,signed=False);signin(x);x.goto(B+'#make');x.wait_for_timeout(700)
    if x.locator('#pw').count() and x.locator('#pw').is_visible():x.fill('#pw',PW);x.locator('#pf .solid').click();x.wait_for_timeout(1000);x.goto(B+'#make');x.wait_for_timeout(700)
    # ---- Asked once, early
    ok('play too' in x.inner_text('[data-plan=night]'),'a quiz night says that she can play too');x.click('[data-plan=night]');x.wait_for_selector('#mplay',state='visible');shot(x,'asked',full_page=True);x.fill('#mt','New Year’s Eve');x.click('#mplay [value=yes]');x.click('#mf .solid');x.wait_for_url('**/edit.html*');x.wait_for_selector('#lib');x.wait_for_timeout(500)
    # ---- Ready-made, with the answers covered
    x.fill('#main [data-f=name]','A bit of everything');x.click('#lib');x.click('[data-pack=warm]');x.wait_for_selector('.lib-q');shown=x.locator('.lib-q').first.locator('b').first.inner_text();x.locator('.lib-q [data-show]').first.click();shot(x,'pick');x.click('[data-add]');x.wait_for_selector('.q.cov');x.wait_for_timeout(400);shot(x,'covered')
    ok(x.input_value('#main [data-f=name]')=='A bit of everything','the round keeps the name she gave it');n=x.locator('.q.cov').count();code,key,z=saved(x);q=z['rounds'][0]['q'];ok(n==len(q)-1 and sum('shut' in y for y in q)==n,'every answer is covered but the one she looked at',n,len(q));t=answers(x)
    ok(not any(y['a'] in t and y['a'] not in ' '.join(y.get('o',[])) and y['a'] not in y['t'] for y in q if 'shut' in y),'and none of them is on the page');ok(z['plays'] and z['auto']['on'] and z['wrote']=='skip' and not z['interval']['on'],'it runs itself, her own don’t count, and there’s no interval',z.get('plays'),z.get('wrote'),z['interval'])
    ok(x.evaluate('document.scrollingElement.scrollWidth')<=390,'nothing is wider than the phone');e=x.locator('.q.cov').nth(1);was=e.locator('.cov-t').inner_text();e.locator('[data-other]').click();x.wait_for_function("t=>document.querySelectorAll('.q.cov .cov-t')[1].innerText!==t",arg=was,timeout=9000);ok(x.locator('.q.cov').count()==n,'one press swaps a question, and the new one is covered too')
    x.locator('.q.cov').nth(1).locator('[data-open_]').click();x.wait_for_timeout(400);ok(x.locator('.q.cov').count()==n-1,'one press shows an answer');x.reload();x.wait_for_selector('.q.cov');ok(x.locator('.q.cov').count()==n-1,'and it is so after a reload')
    # ---- A round of her own, and how it's played
    code,key,z=saved(x);z['rounds'][1]={**z['rounds'][1],'name':'The people in this room','q':[{'t':'What was Yusuf’s first car?','a':'Hillman Imp','n':'','p':1},{'t':'Who can do the splits?','a':'Jo','n':'','p':2,'o':['Sam','Jo','Idris']},{'t':'Yusuf snores.','a':'True','n':'','p':1,'y':'truth','x':{'r':0,'w':['True','False']}}]};z['rounds']=z['rounds'][:2];rev=call('GET',f'/api/quiz?code={code}',None,key)[1]['rev'];s=call('PUT',f'/api/quiz?code={code}',{'quiz':z,'rev':rev},key)
    x.goto(B+f'edit.html?at=how#{code}-{key}');x.wait_for_selector('#plays');shot(x,'how');t=x.inner_text('#plays');ok('5 of' in t and 'average' in t,'the setting is at the top, and says how many are hers and how it’s fair',t);ok(x.evaluate("()=>document.querySelector('#plays').getBoundingClientRect().top<innerHeight"),'without looking for it')
    x.click('#plays [value=no]');x.wait_for_timeout(1200);_,_,z=saved(x);ok(z['plays'] is False and not z['auto']['on'],'No, and she runs it');x.click('#plays [value=yes]');x.wait_for_timeout(1500);_,_,z=saved(x);ok(z['plays'] and z['auto']['on'],'and Yes again')
    # ---- The same again with new questions
    g=call('POST',f'/api/evening?code={code}',{'only':'group'},key)[1]['group'];x.goto('about:blank');x.goto(B+f'home.html?group={g}#make');x.wait_for_selector('#msame',state='visible');shot(x,'same');ok('new questions' in x.inner_text('#msame'),'the next one is offered as the same again');x.click('#msame');x.wait_for_timeout(300);shot(x,'same-form',full_page=True);ok(x.locator('#mplay [value=yes]').is_checked(),'she plays in this one as well');x.click('#mf .solid');x.wait_for_url('**/edit.html*',timeout=30000);x.wait_for_selector('#main .q');x.wait_for_timeout(900);shot(x,'gaps',full_page=True)
    c2,k2=x.url.split('#')[1].split('-',1);z2=call('GET',f'/api/quiz?code={c2}',None,k2)[1]['quiz'];old={y['t'] for r in z['rounds'] for y in r['q']};ok(c2!=code and [r['name'] for r in z2['rounds']]==[r['name'] for r in z['rounds']] and z2['theme']==z['theme'] and z2['plays'],'the rounds, the look and the settings are the same',[r['name'] for r in z2['rounds']])
    ok(len(z2['rounds'][0]['q'])==len(z['rounds'][0]['q']) and not old&{y['t'] for y in z2['rounds'][0]['q']} and all('shut' in y for y in z2['rounds'][0]['q']),'every ready-made question is a new one, and covered',[y['t'] for y in z2['rounds'][0]['q']][:3]);own=z2['rounds'][1]['q'];ok(len(own)==3 and not any(y['t'] for y in own) and own[0]['gap'].startswith('What was Yusuf'),'her own have left their places empty',own)
    ok('Last time: What was Yusuf' in (x.locator('#main .q textarea').first.get_attribute('placeholder') or ''),'and say what they were');x.locator('#main .q textarea').first.fill('What does Jo collect?');x.wait_for_timeout(1500);z2=call('GET',f'/api/quiz?code={c2}',None,k2)[1]['quiz'];ok('gap' not in z2['rounds'][1]['q'][0] and z2['rounds'][1]['q'][0]['t']=='What does Jo collect?','writing fills one')
    # ---- An interval is offered when it's an hour long
    z2['rounds'][0]['q']=[{'t':f'Question {n}?','a':f'Answer {n}','n':'','p':1} for n in range(75)];z2['plays']=False;z2['auto']['on']=False;o=call('GET',f'/api/quiz?code={c2}',None,k2)[1];call('PUT',f'/api/quiz?code={c2}',{'quiz':z2,'rev':o['rev']},k2);x.goto('about:blank');x.goto(B+f'edit.html?at=order#{c2}-{k2}');x.wait_for_selector('.offer');shot(x,'interval');x.click('.offer [data-add=interval]');x.wait_for_timeout(500);ok(x.locator('.offer').count()==0 and x.locator('.l-interval').count()==1,'a quiz of over an hour is offered an interval, and one press adds it')
    b.close()
print('FAILED '+str(len(bad)) if bad else 'All passed');sys.exit(bool(bad))
