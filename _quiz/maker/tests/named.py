# In a live quiz with cameras on: once the answer is out, the question, the answer, its note and its picture are all in sight, on a small phone and on a television, with nobody, some and all six named as those who got it. Where there isn't room for them all it is the names that give way
# python3 maker/tests/named.py. QUIZ_KIT: the folder with kit.py. SHOTS: where to put pictures
import os,sys,io;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=[];SIZES=[(375,553),(390,664),(360,640)]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
NAMES=['The Early Birds of Aberystwyth','Grandma and Grandpa Wilkinson','Table for Two','Christopher & Alexandra','Zoe','The Unforgettable Dress Rehearsals']
LONG='In an old Welsh tale a red dragon fought a white one under a hill every night: what is the name of the boy who told the king why his walls fell?'
TOMB='Here lies the man who told his wife that the ladder was safe'
QS=[('short','What is the longest river in Wales?','Towy',{'n':''}),
 ('long',LONG,'Merlin',{'n':'He was right about the hill: the red dragon is on the flag of Wales to this day.'}),
 ('long-answer','Which words are on the oldest gravestone in the churchyard?',TOMB,{'n':'She had it carved herself, and lived for another forty years.'}),
 ('choices','Which of these is the capital of Peru?','Lima',{'o':['Quito','Lima','Bogotá','La Paz'],'n':'A third of the country lives there, and it hardly ever rains.'}),
 ('long-choices','What did the first person to go over Niagara Falls in a barrel take along?','Her cat, which came out of it better than she did',{'o':['A bottle of the best champagne','Her cat, which came out of it better than she did','A photograph of the Queen'],'n':''}),
 ('picture','Which mountain is this?','Tryfan',{'pic':'m','n':'The two stones at the top are Adam and Eve.'}),
 ('picture-choices','Which mountain is this one?','Snowdon',{'pic':'m','o':['Snowdon','Tryfan','Cadair Idris','Pen y Fan'],'n':''}),
 ('picture-answer','What did the winner of the village show grow this year?','A marrow',{'pic':'am','n':''})]
# What of the answer's screen is cut, covered, too small or off the screen
SEE="""()=>{const R=document.querySelector('#root').getBoundingClientRect(),q=document.querySelector('#root .q'),out=[],l={question:q?.querySelector('h2'),answer:document.querySelector('#root .ans>b')||[...document.querySelectorAll('#root .opts li,#root .opts button')].find(e=>/yes|right|hit|good/.test(e.className)),note:document.querySelector('#root .ans>span:not(.got)'),picture:q?.querySelector('figure img'),count:document.querySelector('#root .got u'),names:document.querySelector('#root .gots')},
s={ans:document.querySelector('#root .ans')?.className,html:document.querySelector('#root .opts')?.className};
for(const[k,e]of Object.entries(l)){if(!e)continue;const b=e.getBoundingClientRect(),z=Math.round(parseFloat(getComputedStyle(e).fontSize));s[k]=[Math.round(b.top),Math.round(b.bottom),z];if(b.width<2||b.height<2){s[k]='hidden';continue}if(k!=='picture'&&getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+1)out.push(k+' is cut at the side');
let t=Math.max(0,R.top),d=Math.min(innerHeight,R.bottom),w=innerWidth,x=0;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(getComputedStyle(p).overflowY!=='visible'||getComputedStyle(p).overflowX!=='visible'){const c=p.getBoundingClientRect();t=Math.max(t,c.top);d=Math.min(d,c.bottom);x=Math.max(x,c.left);w=Math.min(w,c.right)}}
if(b.top<t-2||b.bottom>d+2||b.left<x-2||b.right>w+2)out.push(k+' is cut');for(const r of k==='picture'?[b]:[...e.getClientRects()]){const m=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(m&&!(m===e||e.contains(m)||m.contains(e)))out.push(k+' is covered by '+(m.id||m.className||m.tagName))}if(k==='picture'?b.height<100:z<16)out.push(k+' is too small: '+(k==='picture'?Math.round(b.height):z))}
return{out:[...new Set(out)],s,faces:document.querySelectorAll('#faces .face').length}}"""
class Team:
    "A team that joins and answers by ordinary requests"
    def __init__(o,code,n):o.code=code;o.s=re.search(r'"s":"([^"]+)"',o.post({'open':1}))[1];o.n=1;o.send({'join':{'n':n}})
    def post(o,b):return U.urlopen(U.Request(API+'/link/'+o.code,data=json.dumps(b).encode(),method='POST'),timeout=60).read().decode()
    def send(o,*l):o.post({'s':o.s,'n':o.n,'m':[json.dumps(x) for x in l]});o.n+=len(l)
def picture(code,key,w,h):
    from PIL import Image,ImageDraw
    i=Image.new('RGB',(w,h),'#5b87a6');d=ImageDraw.Draw(i);d.polygon([(0,h),(w*.3,h*.25),(w*.45,h*.5),(w*.65,h*.15),(w,h)],fill='#33472f');f=io.BytesIO();i.save(f,'PNG')
    return json.loads(U.urlopen(U.Request(API+f'/api/media?code={code}',data=f.getvalue(),method='POST',headers={'authorization':'Bearer '+key,'content-type':'image/png'})).read())['id']
if __name__=='__main__':
    only=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);code,key=newquiz(title='Named',me='Alex',cams=True,sides='teams',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},rounds=[{**R('rnd00001','Rivers, tales and mountains',1,[],show='each',rules={'now':True}),'q':[{'t':t,'a':a,'p':1,**{k:v for k,v in m.items() if k!='pic'}} for _,t,a,m in QS]}])
        o=call('GET',f'/api/quiz?code={code}',None,key)[1];pic=picture(code,key,1200,800)
        for q,(*_,m) in zip(o['quiz']['rounds'][0]['q'],QS):
            if 'pic' in m:q[m['pic']]={'k':'pic','id':pic}
        call('PUT',f'/api/quiz?code={code}',{'quiz':o['quiz'],'rev':o['rev']},key)
        r=page(b,'guide.html',1100,720);r.set_default_timeout(15000);r.on('pageerror',lambda e:ok(False,'an error on the controls',str(e)[:300]));r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next');G=[]
        for n in NAMES[:4]:
            c=b.new_context(viewport={'width':375,'height':553},is_mobile=True,has_touch=True,device_scale_factor=2);c.set_default_timeout(30000);c.route(re.compile('fonts.g(oogleapis|static)'),font);x=c.new_page();x.goto(B+'#'+code);x.on('pageerror',lambda e:'ResizeObserver loop' in str(e) or ok(False,'an error on a phone',str(e)[:300]));join(x,n,engine.has(b,'calls'));G.append(x)
        T=[Team(code,n) for n in NAMES[4:]];tv=page(b,'#'+code,960,540,tv=True,signed=False);tv.wait_for_selector('#tvway [data-w=phones]',state='visible');tv.click('#tvway [data-w=phones]');tv.wait_for_timeout(500);x=G[0]
        for g in G:
            if g.locator('#hello button').count() and g.locator('#hello button').first.is_visible():g.locator('#hello button').first.tap();g.wait_for_timeout(300)
        try:x.wait_for_function("()=>document.querySelectorAll('#faces .face').length>=4",timeout=30000)
        except Exception:ok(False,'four on camera')
        big=lambda:r.inner_text('#next').replace('\n',' ')
        def press():
            r.wait_for_timeout(480);r.click('#next');r.wait_for_timeout(250)
            if r.locator('#dlg[open]').count():r.click('#dlg #no');r.wait_for_timeout(250)
        for i,(name,t,a,m) in enumerate(QS):
            for _ in range(8):
                # By what players have: the controls say what comes next as well
                if t in ' '.join(tv.inner_text('#root').split()) and 'Reveal' in big():break
                press();r.wait_for_timeout(300)
            if only and only not in name:continue
            wrong=[o for o in m.get('o',['','Bananas']) if o!=a][-1]
            # All six right is the most there is to say, on every question. The last of them comes without having been quick
            for n,g in enumerate(G):
                try:g.wait_for_function("t=>document.querySelector('#root').innerText.replace(/\\s+/g,' ').includes(t)",arg=t,timeout=20000)
                except Exception:ok(False,f'{name}: phone {n+1} has the question',g.inner_text('body')[:400],r.inner_text('#desk')[:300]);raise
                if m.get('o'):g.locator('#sheet button:visible, #root .opts button:visible').filter(has_text=a).first.tap()
                else:e=g.locator(':is(#sheet,#root) input[data-r]:visible').first;e.fill(a);e.press('Enter')
            for z in T:z.send({'ans':{'r':'rnd00001','q':i,'t':a}})
            r.wait_for_timeout(900)
            press()
            try:tv.wait_for_function("()=>/got it/.test(document.querySelector('#root .got')?.innerText||'')",timeout=9000)
            except Exception:ok(False,f'{name}: the television says who got it',tv.inner_text('#root')[:300]);continue
            x.wait_for_function("()=>!document.querySelector('#u-say')?.getClientRects().length||getComputedStyle(document.querySelector('#u-say')).visibility==='hidden'||!document.querySelector('#u-say').innerText.trim()",timeout=15000)
            gone=[]
            for w,h in SIZES:
                x.set_viewport_size({'width':w,'height':h});x.wait_for_timeout(1300);s=x.evaluate(SEE);small=[o for o in s['out'] if 'picture is too small' in o];ok(s['out']==small and s['faces']>=4,f'{name}, a phone of {w} by {h}: nothing is cut or covered',s);print('     ',s['s'])
                if small:gone.append((name,w,h,s['s']['picture'],s['s']))
                if SHOTS:x.screenshot(path=f'{SHOTS}/named-{name}-{w}.png')
            # Four cameras leave a picture little room on the smallest phone. It is no smaller for the names than on a screen that never had any
            for n,w,h,p,s in gone:
                x.set_viewport_size({'width':w,'height':h});x.wait_for_timeout(600);x.evaluate("()=>{const a=document.querySelector('#root .ans');a.querySelector('.got')?.remove();a.classList.remove('tally','named','no-tally','only-best','only-count')}");x.set_viewport_size({'width':w,'height':h+1});x.wait_for_timeout(1200);t=x.evaluate(SEE)['s']['picture'];ok(s.get('names','hidden')=='hidden' and p[1]-p[0]>=t[1]-t[0]-3,f'{n}, {w} by {h}: the picture is small, but as large as without any names',p,t)
            s=tv.evaluate(SEE);ok(not s['out'],f'{name}, the television: nothing is cut or covered',s);ok(s['s'].get('names','hidden')!='hidden' and all(n in tv.inner_text('#root .gots') for n in NAMES),f'{name}, the television: all six are named',s);print('     ',s['s'])
            if SHOTS:tv.screenshot(path=f'{SHOTS}/named-{name}-tv.png')
        b.close()
    print('all fine' if not bad else f'FAILED {len(bad)}',bad);sys.exit(bool(bad))
