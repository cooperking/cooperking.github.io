# Screens of a live quiz without a service: a page that is told what to show by the test itself, so that every kind of question can be looked at in every state, at any size, in a moment
# For other tests: with Still(browser, name, w, h) as s: s.ask(q) asks a question, s.said(value) is what this team answered, s.answer(q, {name: value}) gives the answer with everybody's marks
import os,sys,json,time
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
BASE={'v':1,'title':'Family','theme':'christmas','phones':True,'cams':False,'open':[],'names':[{'id':'rnd00001','n':'A round'}],'sides':'people','ahead':[],'pics':[],'sofar':{'n':1,'of':1},'c':['#cf3219','#fff'],'top':'1. A round','rid':'rnd00001','k':'q'}
CODE=[]
class Still:
    def __init__(s,b,name='Ann',w=375,h=600,tv=False,show=False,others=('Bob','Cat','Dan'),theme='christmas',i=0):
        s.n=name;s.i=i;s.tv=tv;s.show=show;s.names=[name,*others];s.ids={n:f'team000{k}' for k,n in enumerate(s.names)};s.base={**BASE,'theme':theme};s.sent=[]
        c=b.new_context(viewport={'width':w,'height':h},**({'user_agent':'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Chrome/120 QUIZTV/1'} if tv else {'has_touch':w<900}));s.c=c
        if tv:c.add_init_script("window.QUIZTV={nvOpen(u,a,p,n){setTimeout(()=>window.__nv({e:'ended',n}),500)},nvStop(){},nvVolume(){},playing(){},keyboard(){}}")
        c.route('**/quiz-live.cooper*/**',lambda r:r.abort());c.route(re.compile('fonts.g(oogleapis|static)'),font);c.set_default_timeout(20000);x=s.x=c.new_page();x.on('pageerror',lambda e:print('PAGE ERROR',str(e)[:400]));s.ws=None
        x.route_web_socket(re.compile('.*'),s.link);CODE or CODE.append(newquiz(title='Still',cams=False,sides='people')[0]);x.goto(B+'#'+CODE[0]);x.wait_for_timeout(500)
        if show:x.click('#tvway [data-w=phones]')
        else:join(x,name)
        x.wait_for_timeout(200)
    def link(s,w):
        s.ws=w
        def heard(d):
            if d=='ping':return w.send('pong')
            m=json.loads(d);s.sent.append(m)
            if 'join' in m:w.send(json.dumps({'team':{'id':s.ids[s.n],'n':s.n},'mine':{},'half':{},'res':{}}));w.send(json.dumps({'teams':[{'id':i,'n':n} for n,i in s.ids.items()]}))
            if 'ans' in m:w.send(json.dumps({'kept':{k:m['ans'][k] for k in 'rqt'}}))
        w.on_message(heard);w.send(json.dumps({'frame':{**s.base,'k':'hold','join':True},'teams':[{'id':i,'n':n} for n,i in s.ids.items() if n!=s.n],'call':False,'now':int(time.time()*1000),'typed':True,'sides':'people','people':[{'n':n,'team':i} for n,i in s.ids.items()],'about':{'t':'Family','sides':'people'},'guests':[]}))
    def tell(s,m):s.ws.send(json.dumps(m))
    def parts(s,q,stage=1):return s.x.evaluate("([q,s])=>QZ.ask(q,s,'seed')",[q,stage]) if q.get('y') else {}
    def frame(s,q,stage=1,**k):
        n=s.x.evaluate('q=>QZ.stages(q)',q) if q.get('y') else 1;p=s.parts(q,stage);o={'o':q['o']} if q.get('o') else {}
        return {**s.base,'i':s.i,'t':q['t'],**o,**p,**({'m':q['m']} if q.get('m') else {}),**({'stage':stage} if n>1 else {}),**k}
    def ask(s,q,stage=1,secs=0,fresh=True,**k):
        if fresh:s.i+=1
        f=s.frame(q,stage,**k);e={'id':'rnd00001','k':s.i+1,'only':s.i,**({'d':[*[None]*s.i,{'y':f['y'],'d':f['d']}]} if q.get('y') else {}),**({'o':[*[None]*s.i,q['o']]} if q.get('o') else {})}
        f['open']=[e]
        if secs:f['timer']={'end':int(time.time()*1000)+secs*1000,'len':secs}
        s.tell({'frame':f});s.x.wait_for_timeout(450)
    def said(s,v,r='rnd00001'):s.tell({'ans':{'r':r,'q':s.i,'t':v}});s.x.wait_for_timeout(80)
    def answer(s,q,given,wait=1500,**k):
        "given: {name: what they answered}. Marks and points are worked out as the controls do"
        l=[{'id':s.ids[n],'n':n,'v':v,'at':4000+900*j} for j,(n,v) in enumerate(given.items()) if v]
        if q.get('y'):m=s.x.evaluate("([q,l])=>QZ.marks(q,l,[])",[q,l]);r=s.x.evaluate("([q,l])=>QZ.tell(q,l,[])",[q,l])
        else:m={e['id']:int(s.x.evaluate("([v,a,t])=>QZ.typed.matches(v,a,t)",[e['v'],q['a'],q['t']])) for e in l};r={}
        a=s.x.evaluate("q=>{try{return QZ.kindOf(q).words?QZ.kindOf(q).words(q):q.a}catch{return q.a}}",q) if q.get('y') else q['a'];n=s.x.evaluate('q=>QZ.stages(q)',q) if q.get('y') else 1
        yes=[e for e in l if (m.get(e['id']) or 0)>=1];some=any(v is None or 0<v<1 for v in m.values());got={} if some or not l or not yes and False else {'got':{'n':len(yes),'of':len(s.names),**({'first':yes[0]['n'],'ms':yes[0]['at']} if len(yes)>1 else {})}}
        s.tell({'res':{'rnd00001':{str(s.i):None}}});s.tell({'frame':{**s.frame(q,n,**k),**r,**got,'ans':{'a':a,**({'n':q['n']} if q.get('n') else {}),'had':1}}})
        me=s.ids[s.n]
        if me in m:s.tell({'res':{'rnd00001':{str(s.i):[None] if m[me] is None else [m[me],s.x.evaluate("([q,m])=>QZ.points({rules:{}},q,m,{})",[q,m[me]])]}}})
        s.x.wait_for_timeout(wait)
    def shot(s,f,**k):s.x.screenshot(path=f,**k)
    def close(s):s.c.close()
