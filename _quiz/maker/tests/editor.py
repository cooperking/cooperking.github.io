# The editor, opened again: two of every kind of question in one round, each showing its right answer, and an answer changed in one leaving the others alone
# python3 maker/tests/editor.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures of the screens
import sys,os,subprocess;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
SHOTS=os.environ.get('SHOTS');bad=[]
def ok(v,t,*more):
    print('ok ' if v else 'NO ',t,*(more if not v else ()),flush=True)
    if not v:bad.append(t)
L=json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'kinds.mjs'),'--samples'],capture_output=True,text=True).stdout)
Q=[{'t':q['t'],'a':q.get('a') or 'x','n':'','p':1,**({'y':q['k'],'x':q['x']} if 'k' in q else {k:q[k] for k in ('y','x') if k in q})} for q in L]+[{'t':'Largest planet?','a':'Jupiter','n':'','p':1,'o':['Mars','Jupiter','Venus']}]
# What stands in every control of a question, and which are chosen
STATE="""()=>[...document.querySelectorAll('#main [data-q]')].filter(e=>/q/.test(e.dataset.q)).map(e=>({y:e.querySelector('.y-ked')?1:0,on:[...e.querySelectorAll('input[type=radio],input[type=checkbox]')].map(i=>+i.checked).join(''),text:[...e.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]),textarea,select')].map(i=>i.value)}))"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=CAMS);twice=[json.loads(json.dumps(q)) for q in Q for _ in (0,1)]
    code,key=newquiz(title='Every kind',cams=False,rounds=[{**R('rnd00001','Every kind',1,[]),'q':twice[i:i+24]} if not i else {**R(f'rnd{i:05d}',f'Every kind {i}',1,[]),'q':twice[i:i+24]} for i in range(0,len(twice),24)])
    for i in range(0,len(twice),24):
        x=page(b,f'edit.html?at={"rnd00001" if not i else f"rnd{i:05d}"}#{code}-{key}',1280,900);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(900);s=x.evaluate(STATE);l=twice[i:i+24]
        for n in range(0,len(l),2):
            a,c=s[n],s[n+1];w=l[n].get('y') or 'choice';ok(a==c,f'{w}: both show the same',a['on'],c['on'])
            if w in('truth','odd','pics','several'):ok('1' in a['on'] and '1' in c['on'],f'{w}: the right one is marked in both',a['on'],c['on'])
        if not i:
            if SHOTS:x.screenshot(path=f'{SHOTS}/editor-1.png',full_page=True)
        t=x.locator('.y-pair')
        if t.count()>1:
            t.nth(1).locator('input').nth(1).check(force=True);x.wait_for_timeout(200);ok(t.nth(0).locator('input').nth(0).is_checked(),'choosing in one true or false leaves the other as it was')
        x.context.close()
    # On a phone, whether the marked one can be told from the others without colour
    x=page(b,f'edit.html?at=rnd00001#{code}-{key}',390,844);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(700)
    if SHOTS:x.screenshot(path=f'{SHOTS}/editor-phone.png',full_page=True)
    # An answer that could be given shorter: offered with one press, only while it is being written
    c2,k2=newquiz(title='Grapes',cams=False,how=True,rounds=[R('rnd00001','Food',1,[('Which nut is in marzipan?','Almond')],show='each')]);x=page(b,f'edit.html?at=rnd00001#{c2}-{k2}',390,844);x.wait_for_selector('#main [data-q]');x.wait_for_timeout(500);q=x.locator('#main [data-q="q/1"]');q.locator('textarea').fill('What do Spaniards eat at midnight, one for each chime?');q.locator('[data-k=a]').click();q.locator('[data-k=a]').press_sequentially('Twelve grapes',delay=30);x.wait_for_selector('.also button',timeout=5000);ok(x.locator('.also button').all_inner_texts()==['grapes'],'Twelve grapes: also grapes',x.locator('.also').inner_text());ok(x.locator('.also button').bounding_box()['height']>=44,'on a button large enough')
    if SHOTS:x.screenshot(path=f'{SHOTS}/editor-also.png')
    x.locator('.also button').click();x.wait_for_timeout(1500);z=call('GET','/api/quiz?code='+c2,None,k2)[1]['quiz']['rounds'][0]['q'][1];ok(z['a']=='Twelve grapes' and z['or']=='grapes','one press adds it, and players see the first alone',z);ok(not x.locator('.also').count(),'and there is nothing more to offer');m=x.evaluate("q=>[QZ.marks(q,[{id:'a',v:'Grapes'},{id:'b',v:'12 grapes'},{id:'c',v:'raisins'}])]",z);print('   ',m);x.reload();x.wait_for_selector('#main [data-q]');x.wait_for_timeout(500);ok(not x.locator('.also').count(),'nothing is offered on a quiz that is only being looked at')
    b.close()
print('All passed' if not bad else 'FAILED: '+'; '.join(bad));sys.exit(1 if bad else 0)
