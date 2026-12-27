# Whether everything a question needs is in sight on a small phone, for every question in the packs: played alone, which the family's daily quiz is too. python3 maker/tests/fits.py [WIDTHxHEIGHT] [parts of kinds, with commas]
# python3 maker/tests/fits.py live: the longest question of each kind in a live quiz, on a player's phone
# The children's questions have the button that reads them out as well.
# LETTERS=1.5 before it: with this device's letters that much larger; then a question may need scrolling, with the sign, and the buttons may take two rows
# What is hidden behind the buttons at the bottom is counted for each kind. Nothing may be, but where a question is too long for any screen of this size there must be the sign that says there is more below
import sys,os,re,json,subprocess
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
LIVE=sys.argv[1:2]==['live']
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 and not LIVE else '360x640').split('x'));only=[k for k in (sys.argv[2] if len(sys.argv)>2 else '').split(',') if k]
LOOK="""async ([ids,small])=>{const T=QZ.aloneTest,out=[],wait=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,12)));
for(const id of ids){const e=T.BY.get(id);if(!e)continue;T.play({key:'free',what:'free',secs:0,look:small?'fair':'party',c:id%10,at:id,...(small?{small,day:'2026-12-28'}:{}),ids:[id,ids[0]===id?ids[1]:ids[0]]});for(let i=0;i<60&&!document.querySelector('.s-play .s-a>*');i++)await wait();await wait();
 const mid=document.querySelector('.s-mid'),foot=document.querySelector('.s-foot'),low=foot.getBoundingClientRect().top,top=mid.getBoundingClientRect().top,c=[...document.querySelectorAll('.s-a :is(button,input,textarea,h3,.y-ktip,.y-chips li,.y-kcard)')].filter(x=>x.offsetWidth&&!x.closest('[hidden]')),bad=c.filter(x=>{const r=x.getBoundingClientRect();return r.bottom>low+1||r.top<top-1||r.right>innerWidth+1||r.left<-1}),q=document.querySelector('.s-h h2').getBoundingClientRect(),more=document.querySelector('.s-down');
 out.push([id,e.pack,T.sort(e),bad.length,c.length,Math.round(mid.scrollHeight-mid.clientHeight),!!more&&!more.hidden,q.top>=top-1,new Set([...foot.querySelectorAll('button:not(.s-down)')].map(b=>Math.round(b.getBoundingClientRect().top))).size,e.q.t])}
return out}"""
bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t,flush=True)
    if not v:bad.append(t)
PHONE="""()=>{const h=document.querySelector('#root .q h2'),o=document.querySelector('#root .q .opts'),s=document.getElementById('sheet');if(!h)return null;if(o&&o.offsetWidth){const l=[...o.querySelectorAll('button')],t=document.getElementById('strip').getBoundingClientRect().top;return[h.innerText,l.filter(e=>e.getBoundingClientRect().bottom>(t||innerHeight)+1).length,l.length]}
const R=s.getBoundingClientRect(),c=[...s.querySelectorAll('button,input,textarea')].filter(e=>e.offsetWidth&&!e.closest('[hidden]'));return[h.innerText,c.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>R.bottom+1||r.bottom>innerHeight||r.top<R.top-1}).length,c.length]}"""
ORDER="""()=>{document.body.innerHTML='<div id="sheet" class="kinded" style="display:block"><div class="yin"><div class="yb"></div></div></div>';const q={y:'order',x:{l:[{t:'Cat'},{t:'Ant'},{t:'Whale'},{t:'Horse'}],top:'Smallest',end:'Largest'}},k=QZ.kindOf(q),box=document.querySelector('.yb');k.input(box,k.ask(q),'',()=>{},{small:true});return[...box.querySelectorAll('.y-lift button')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect(),z=e.getBoundingClientRect();return t.height>z.height-4||t.width>z.width-4}).map(e=>e.innerText)}"""
def order(b):
    "The words on the buttons under a list to put in order, at the sizes that phones have"
    for w,h in((390,750),(375,667),(360,740),(360,640),(320,568)):x=page(b,'index.html',w,h,signed=False);x.wait_for_function('()=>!!window.QZ?.kindOf');l=x.evaluate(ORDER);ok(not l,f'an ordering’s buttons hold their words, {w}x{h} {l}');x.context.close()
def live():
    "The two longest of each kind in the packs, and of the kinds that aren't in them the example"
    WANT=('number','several','truth','odd','order','pairs','sort','wall','list','blanks','jumble','vowels','first','letters','clues','either','higher','buzzer','bluff','choice','text');of=lambda q:q.get('y') or('choice' if q.get('o') else 'text');l={}
    for qs in json.loads(U.urlopen(B+'library-all.json').read()).values():
        for q in qs:l.setdefault(of(q),[]).append(q)
    for q in json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'kinds.mjs'),'--samples'],capture_output=True,text=True).stdout):
        if of(q) not in l:l[of(q)]=[q]
    qs=[{'n':'','p':1,**q} for k in WANT for q in sorted(l.get(k,[]),key=lambda q:-len(json.dumps(q)))[:2]];qs=[q for q in qs if not q.get('m')]
    with sync_playwright() as p:
        b=engine.launch(p,args=CAMS);order(b);code,key=newquiz(cams=False,intro={'on':False},prank={'on':False},interval={'on':False},how=False,rounds=[{**R(f'rnd0000{n+1}',f'Part {n+1}',1,[]),'show':'each','q':qs[n*20:n*20+20]} for n in range(3) if qs[n*20:]]);run=page(b,f'run.html#{code}-{key}',1100,760);run.wait_for_selector('#next');x=page(b,'#'+code,W,H);join(x,'George');seen={};tiny=[]
        for _ in range(len(qs)*3+12):
            run.click('#next',force=True);run.wait_for_timeout(250)
            if run.locator('#dlg[open]').count():run.locator('#dlg button').last.click()
            x.wait_for_timeout(450);r=x.evaluate(PHONE);tiny+=x.evaluate("()=>{const b=document.querySelector('#root .q .n:not(.eg) b');return b&&b.offsetWidth&&parseFloat(getComputedStyle(b).fontSize)<16?[b.innerText+' at '+getComputedStyle(b).fontSize]:[]}")
            if r and r[2] and r[0] not in seen:seen[r[0]]=r;k=next((of(q) for q in qs if q['t'] and q['t'][:24] in r[0].replace('\n',' ')),'');ok(not r[1],f'{k}: {r[2]-r[1]} of {r[2]} in sight: {r[0][:60]}')
        ok(not tiny,f'a question’s number can be read, from ten on as well {tiny[:4]}');ok(len(seen)>len(qs)*.8,f'{len(seen)} of {len(qs)} were asked');b.close()
    print('FAILED' if bad else 'all fine',bad);sys.exit(bool(bad))
bad=[]
def ok(v,t):
    print('ok ' if v else 'NO ',t,flush=True)
    if not v:bad.append(t)
if LIVE:live()
with sync_playwright() as p:
    b=engine.launch(p);c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=W<700,reduced_motion='reduce');c.route(re.compile('fonts.g(oogleapis|static)'),lambda r:r.abort());c.route(re.compile('^'+re.escape(API)),lambda r:r.abort());c.add_init_script(f"localStorage.setItem('quiz-size','{os.environ.get('LETTERS','')}')");c.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Near',lang:'en-GB',localService:true}],speak(){},cancel(){},addEventListener(){}}})");x=c.new_page();x.on('pageerror',lambda e:ok(False,'an error in the page: '+str(e)[:300]));x.goto(B+'solo.html');x.wait_for_selector('.a-more')
    l=x.evaluate("QZ.aloneTest.ALL.map(e=>[e.id,QZ.aloneTest.sort(e),QZ.aloneTest.YOUNG.includes(e.pack)?e.lv===1?1:2:0])");kinds=sorted({k for _,k,_ in l})
    for k in kinds:
        if only and not any(o in k for o in only):continue
        r=[]
        for small in(0,1,2):
            ids=[i for i,y,s in l if y==k and s==small]
            for n in range(0,len(ids),60):
                part=ids[n:n+60];part=part if len(part)>1 else [*part,next(i for i,_,_ in l if i not in part)];r+=x.evaluate(LOOK,[part,small])[:len(ids[n:n+60])]
        off=[a for a in r if a[3] or not a[7]];un=[a for a in off if not a[6]];two=[a for a in r if a[8]>1];worst=max(r,key=lambda a:a[5]);print(f'   {k}: {len(r)} questions, {len(off)} with something out of sight, {len(two)} with the buttons in two rows; the most to scroll is {worst[5]} for “{worst[9][:60]}”')
        for a in off[:4]:print('      ',a[1],a[3],'of',a[4],'hidden,',a[5],'to scroll,','signed' if a[6] else 'NO SIGN',a[9][:70])
        ok(not un,f'{k}: nothing is hidden without a sign')
        if os.environ.get('LETTERS'):continue
        ok(len(off)<=len(r)*.02,f'{k}: all in sight for {len(r)-len(off)} of {len(r)}');ok(not two or k=='clues','the buttons are in one row, but for clues, which have three: '+k)
    b.close()
print('FAILED' if bad else 'all fine',bad);sys.exit(bool(bad))
