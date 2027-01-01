# Marking, going on too soon, and choices with their questions, on the real pages. The teams answer through the service, without pages of their own.
# One command: python3 maker/tests/marking.py. QUIZ_KIT: the folder with kit.py
import json,os,re,sys,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *;from mates import join
import engine
bad=[]
def ok(v,t,more=''):
    print('ok ' if v else 'NO ',t,'' if v else more)
    if not v:bad.append(t)
class Team:
    "A team that joins and answers by ordinary requests"
    def __init__(o,code,n):
        o.code=code;o.first=o.post({'open':1});o.s=re.search(r'"s":"([^"]+)"',o.first)[1];o.n=1;o.send({'join':{'n':n}})
    def post(o,b):return U.urlopen(U.Request(API+'/link/'+o.code,data=json.dumps(b).encode(),method='POST'),timeout=60).read().decode()
    def send(o,*l):o.post({'s':o.s,'n':o.n,'m':[json.dumps(x) for x in l]});o.n+=len(l)
    def says(o,r,l):o.send(*[{'ans':{'r':r,'q':i,'t':t}} for i,t in enumerate(l) if t])
def screen(code):
    "The screen players have now"
    for line in Team.post(type('x',(),{'code':code}),{'open':1}).split('\n'):
        try:m=json.loads(line)
        except ValueError:continue
        if isinstance(m,list) and 'frame' in m[1]:return m[1]['frame'] if isinstance(m[1],dict) else json.loads(m[1])['frame']
        if isinstance(m,list) and isinstance(m[1],str) and '"frame"' in m[1]:return json.loads(m[1])['frame']
def soon(f,ms=15000):
    t=time.time()
    while time.time()-t<ms/1000:
        try:
            if f():return True
        except Exception:pass
        run.wait_for_timeout(150)
    return False
PLAIN=dict(intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},cams=False,how=True)
now=lambda:run.inner_text('#now');nxt=lambda:run.inner_text('#next')
def go(until,most=25):
    for _ in range(most):
        if until():return
        run.click('#next');run.wait_for_timeout(550)
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click();run.wait_for_timeout(300)
    ok(False,'getting there',now()+' / '+nxt())
with sync_playwright() as pw:
    b=engine.launch(pw)
    FAM=[('What was our first dog called?','Biscuit'),('How many times has Rob moved house?','7'),('What colour was the car?','Red')]
    code,key=newquiz(**PLAIN,after=1,rounds=[R('rnd00001','Our family',1,FAM,show='each'),R('rnd00002','Hers',2,[('Her dish?','Toast')],show='each'),R('rnd00003','Last',3,[('One?','One')],show='each')])
    h=call('POST','/api/masters?code='+code,{'op':'add','n':'Holly','email':''},key)[1]['masters'][-1];call('POST','/api/masters?code='+code,{'op':'give','round':'rnd00002','to':h['id'],'id':h['id']},key)
    run=page(b,f'run.html#{code}-{key}',1280,800);hol=page(b,f'run.html#{code}-{h["key"]}',390,844);run.wait_for_timeout(800)
    T=[Team(code,n) for n in ['Reds','Blues','Greens','Golds']]
    go(lambda:nxt()=='Next: All the questions' or nxt().startswith('Next: Answers'));go(lambda:nxt().startswith('Next: Answers'))
    # Going on before anyone has answered
    run.click('#next');run.wait_for_timeout(500);ok('Nobody has answered yet' in run.inner_text('#dlg'),'asked before a round nobody has answered is closed',run.inner_text('#dlg'))
    run.locator('#dlg .acts button').first.click();run.wait_for_timeout(300);ok(nxt().startswith('Next: Answers'),'waiting leaves the round open')
    T[0].says('rnd00001',['Biscuit','7','Red']);T[1].says('rnd00001',['Rover','8','Blue']);T[2].says('rnd00001',['Fido','7 or 8','Red']);T[3].says('rnd00001',['Biscit','nine times','Green'])
    ok(soon(lambda:'Everyone has finished' in run.inner_text('#who')),'every answer in')
    run.wait_for_timeout(500);run.click('#next');run.wait_for_timeout(600);ok(now().startswith('Answers') and not run.locator('#dlg[open]').count(),'nothing is asked once everyone has answered',now())
    ok(soon(lambda:'5 answers to mark' in run.inner_text('.marking')),'other numbers are wrong already, and “7 or 8” waits',run.inner_text('.marking'))
    # The rest are wrong, and back again
    left=lambda:run.locator('#priv .chk').count();n=left();run.click('[data-rest]');run.wait_for_timeout(400);ok(left()==0 and 'All marked' in run.inner_text('.marking'),'the rest are wrong in one press')
    run.click('#oops button');run.wait_for_timeout(400);ok(left()==n,'and back with Undo',f'{left()} of {n}')
    # On to the scores with them unmarked, then marking from there
    go(lambda:run.locator('#grid').is_visible());ok(soon(lambda:run.locator('#s-check').count()==1),'the scores say what is left')
    before=json.dumps(screen(code),sort_keys=True);place=now();run.click('#s-check');run.wait_for_timeout(500);ok(run.locator('#marks').is_visible() and now()==place,'marking opens over the scores')
    run.locator('#klist .chk [data-mk="1"]').first.click();run.wait_for_timeout(300);run.locator('#klist [data-rest]').click();run.wait_for_timeout(900)
    ok(run.locator('#klist .chk').count()==0,'all marked there');ok(json.dumps(screen(code),sort_keys=True)==before,'players’ screens stayed where they were');run.click('#k-back');run.wait_for_timeout(300)
    ok(not run.locator('#s-check').count() and run.locator('#grid').is_visible(),'back at the scores, with nothing left')
    # Holly's round, whose answers she leaves
    H=lambda:not hol.evaluate("document.body.classList.contains('waiting')")
    for _ in range(14):
        if H():break
        run.click('#next');run.wait_for_timeout(700)
        if run.locator('#dlg[open]').count():run.locator('#dlg .acts button').last.click();run.wait_for_timeout(300)
    ok(H(),'the controls go to Holly');said=False
    for _ in range(14):
        if not H():break
        if 'Hers' in hol.inner_text('#now') and not said:
            for t,w in zip(T,['Toast','Beans','Soup','Toast']):t.says('rnd00002',[w])
            hol.wait_for_timeout(500);said=screen(code).get('k')=='q'
        hol.click('#next');hol.wait_for_timeout(700)
        if hol.locator('#dlg[open]').count():hol.locator('#dlg .acts button').last.click();hol.wait_for_timeout(300)
    ok(soon(lambda:'of yours to mark' in hol.inner_text('#priv')),'Holly’s page says what she has left',hol.inner_text('#priv')[:200])
    if run.evaluate("document.body.classList.contains('hand')"):run.click('#next');run.wait_for_timeout(500)
    ok(soon(lambda:list((screen(code).get('marks') or {}).values())==[2]),'and so does the button on her own phone',str(screen(code).get('marks')))
    ok(not re.search('Beans|Soup|Toast',json.dumps(screen(code))),'with nothing of the answers in it')
    hol.click('[data-marks]');hol.wait_for_timeout(400);hol.locator('#klist [data-rest]').click();ok(soon(lambda:not (screen(code).get('marks'))),'she marks them while someone else has the controls')
    for x in (run,hol):x.context.close()
    # Choices in a round that is read out: a quiz from before `how` keeps its way, and a phone has the question beside them
    F=[('Pasta that means little worms?','Vermicelli',['Penne','Vermicelli']),('How many sides does a hexagon have?','6')]
    for new in (False,True):
        code,key=newquiz(**{k:v for k,v in PLAIN.items() if k!='how'},**({'how':True} if new else {}),after=1,rounds=[R('rnd00001','Food',1,F)]);run=page(b,f'run.html#{code}-{key}',1280,800);run.wait_for_timeout(700);run.click('#next');run.wait_for_timeout(900);f=screen(code);o=next((o for o in f['open'] if o['id']=='rnd00001'),None)
        if new:ok(f['k']=='title' and o is None or f['k']=='q','a new quiz puts each question on the screen',f['k'])
        else:ok(f['k']=='title' and o['t'][0]==F[0][0] and not o['t'][1],'an older one sends the words of a question with choices, and no others',str(o))
        run.context.close()
    b.close()
print('All right' if not bad else f'{len(bad)} failed');sys.exit(bool(bad))
