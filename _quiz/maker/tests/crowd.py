# Whether everything has its place on every screen of a game with friends, with two to twelve people, from a small phone to a television: nothing lies over anything else or runs off the side, one's own score,
# one's own line and Next are always in sight, and what is to be read is large enough for the screen. A local copy has to be running.
# `long`: the questions with choices that have the longest answer, the longest note and the longest question of all the ready-made ones, put into a real game once its first answer is up, with the widest scores there can be. The right answer is whole on every screen, whatever has to give way.
# One command: python3 maker/tests/crowd.py [how many people, such as 2 6 12] [bluff] [hard] [long]. QUIZ_KIT: the folder with kit.py (the one above maker/ if not given). SHOTS: where to put a picture of every screen that fails, or of all of them with SHOTS_ALL=1
import os,sys,json,glob
sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
from kit import *
import engine
SHOTS=os.environ.get('SHOTS');bad=0;seen=0;SIZES=[(360,640),(375,553),(820,1180),(1280,720)];TELLY=[(960,540),(1280,720)]
OWN=json.load(open('/home/claude/maker-secrets.json'))['owner'];call('POST','/api/owner/friends',{'on':True},OWN)
NAMES=['Agnieszka','Paul the Great','alfie da best','Edna','Inês','Sue','Christopher','Mum','Uncle Gwilym','Zoë','Tomasz']
BOTS="""([api,code,names])=>{window.bots=names.map((n,i)=>{const w=new WebSocket(api.replace('http','ws')+'/live/'+code),o={n,w,i,f:null,p:0};w.onopen=()=>{w.send(JSON.stringify({in:{place:'',on:1}}));w.send(JSON.stringify({join:{n,other:true}}))};w.onmessage=e=>{if(e.data==='pong')return;const m=JSON.parse(e.data);if(m.team)o.me=m.team.id;if(m.frame)o.f=m.frame;if(m.pace)o.p=m.pace.p,o.pace=m.pace};setInterval(()=>w.readyState===1&&w.send('ping'),8000);return o})}"""
SAY="""()=>bots.forEach((b,i)=>{const f=b.f;if(!f||f.k!=='q'||f.ans||!f.open?.length)return;const o=f.open[0],up=f.act?.team===b.me;if(f.act&&(f.phase==='vote')!==up&&!f.phase&&up)return;const wit=['A duck called Barry','My uncle Kevin from Cardiff','A very large and rather cross wooden spoon','Soup','Nothing at all','Three wasps','His grandmother’s second-best teapot','Gravel','The Mayor of Swindon','Cheese','An umbrella'];
 let t=wit[i%11];if(f.phase==='vote'){const l=f.v.l;t=l[(i*3)%l.length]?.k}else if(f.y==='likely')t=f.d.l[i%2];else if(f.d?.o)t=f.d.o[i%f.d.o.length];else if(f.o)t=f.o[i%f.o.length];else if(f.y==='truth')t=String(i%2);else if(f.y==='number')t=String(10+i*7);else if(f.y==='clues')t='1|'+t;if(t)b.w.send(JSON.stringify({ans:{r:o.id,q:o.only,t}}));b.w.send(JSON.stringify({friends:{done:b.p}}))})"""
LOOK="""([me,tv,end])=>{const out=[],vw=innerWidth,vh=innerHeight,box=e=>e.getBoundingClientRect(),vis=e=>{if(!e||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return false;const r=box(e),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.visibility!=='hidden'&&+c.opacity>.05&&c.clipPath==='none'};
 const name=e=>(e.className||e.id||e.tagName)+' “'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,30)+'”',text=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()},ink=e=>{const t=text(e),b=box(e),h=t.height*.15;return{left:Math.max(t.left,b.left),right:Math.min(t.right,b.right),top:t.top+h,bottom:t.bottom-h,width:t.width}},over=(a,b,k=1.5)=>a.left<b.right-k&&b.left<a.right-k&&a.top<b.bottom-k&&b.top<a.bottom-k,inside=(a,b,k=2)=>a.left>=b.left-k&&a.right<=b.right+k&&a.top>=b.top-k&&a.bottom<=b.bottom+k;
 const sight=(e,what)=>{if(!vis(e))return out.push(what+' isn’t there');const r=box(e),x=(Math.max(0,r.left)+Math.min(vw,r.right))/2;for(const y of [r.top+3,(r.top+r.bottom)/2,r.bottom-3]){const h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||e.closest('li')&&h.closest('li')===e.closest('li')||h.contains(e)&&!h.matches('#sheet,#strip,#f-toast,.f-row')||h===e)){return out.push(what+' is covered or off the screen: '+(h?name(h):'')+' over '+name(e)+' '+[r.top,r.bottom,vh].map(Math.round))}}};
 const cells=[...document.querySelectorAll('#f-bar .f-tab li')].filter(vis);cells.forEach((a,i)=>cells.slice(i+1).forEach(b=>{if(over(box(a),box(b)))out.push('two scores overlap: '+name(a)+' '+name(b))}));
 for(const li of cells){const l=[...li.children].filter(vis),r=box(li);l.forEach((a,i)=>{const t=a.tagName==='B'?box(a):ink(a);if(t.width&&!inside(t,r))out.push('runs out of its score: '+name(a)+' in '+name(li));l.slice(i+1).forEach(b=>{const u=b.tagName==='B'?box(b):ink(b);if(over(t,u))out.push('overlap in a score: '+name(a)+' and '+name(b)+' in '+name(li))})})}
 for(const e of document.querySelectorAll('#root :is(h1,h2,b,span,em,p,q,li),#sheet :is(button,p,q,span,em,b),#f-after :is(q,b,p,li,button)')){if(!vis(e)||e.children.length&&!e.matches('button')||e.closest('.f-best ul,.vh,.fly,.scene,#f-toast'))continue;const r=box(e);if(r.bottom<0||r.top>vh)continue;if(r.left<-2||r.right>vw+2)out.push('runs off the side: '+name(e));if(e.innerText&&parseFloat(getComputedStyle(e).fontSize)<15.4)out.push('too small to read, '+getComputedStyle(e).fontSize+': '+name(e))}
 const lines=[...document.querySelectorAll('#root .y-lies>li,.f-said li')].filter(vis);for(const li of lines){if(getComputedStyle(li).display==='block'){const h=li.querySelector('.f-hold');if(h)for(const e of li.querySelectorAll(':scope>b,:scope>q,:scope>span,:scope>em'))for(const r of e.getClientRects())if(over({left:r.left,right:r.right,top:r.top+r.height*.15,bottom:r.bottom-r.height*.15},box(h),2)){out.push('overlap in a line: '+name(e)+' and '+name(h));break}continue}const l=[...li.querySelectorAll(':scope>b,:scope>q,:scope>span,:scope>em,:scope>.f-hold,:scope>button')].filter(vis);l.forEach((a,i)=>l.slice(i+1).forEach(b=>{const s=x=>x.matches('.f-hold,button,em')?box(x):ink(x);if(over(s(a),s(b),2))out.push('overlap in a line: '+name(a)+' and '+name(b)+' '+[s(a),s(b),box(li)].map(r=>[r.left,r.top,r.right,r.bottom].map(Math.round).join()).join(' / '))}))}
 if(!end){if(cells.length){const m=cells.find(c=>c.classList.contains('me'));m?sight(m,'one’s own score'):out.push('one’s own score isn’t there')}const own=document.querySelector('#root .y-lies>li.f-me,.f-said li.f-me');if(document.querySelector('#root .y-lies .f-me,#root .y-lies')||document.querySelector('.f-said'))own?sight(getComputedStyle(own).display==='block'?own:own.querySelector('b,q')||own,'one’s own line'):0;const n=document.querySelector('#f-bar [data-f=next]');sight(n,'Next');const right=document.querySelector('#root .opts.done li:not(.wrong)');if(right){sight(right,'the right answer');const w=right.closest('.q').querySelector('h2'),r=text(w),t=document.querySelector('#top'),b=t&&vis(t)?box(t).bottom:0;if(r.top<b-2||r.bottom>box(right).top+2)out.push('the question isn’t whole: '+name(w)+' '+[b,r.top,r.bottom,box(right).top].map(Math.round))}const c=[...document.querySelectorAll('#root .told .y-clues li>span')];if(tv)for(const e of c)if(parseFloat(getComputedStyle(e).fontSize)<19)out.push('a clue is '+getComputedStyle(e).fontSize)}
 else{const l=[...document.querySelectorAll('#lead>div')],p=box(document.querySelector('#lead'));l.forEach((a,i)=>{if(!inside(box(a),p,3))out.push('a row of the scores isn’t whole: '+name(a));l.slice(i+1).forEach(b=>{if(over(box(a),box(b)))out.push('two rows overlap')});const c=[...a.children].filter(vis);c.forEach((x,i)=>c.slice(i+1).forEach(y=>{const t=e=>{const a=text(e),b=box(e);return{left:Math.max(a.left,b.left),right:Math.min(a.right,b.right),top:a.top,bottom:a.bottom}};if(!x.matches('i')&&!y.matches('i')&&over(t(x),t(y),2))out.push('overlap in a row: '+name(x)+' and '+name(y))}))});const m=l.find(e=>e.innerText.includes(me));m?sight(m,'one’s own row'):l.length||!/Nobody scored/.test(document.querySelector('#scores h1')?.innerText)?out.push('one’s own row isn’t there'):0}
 const least=(s,n,w)=>{for(const e of document.querySelectorAll(s))if(vis(e)&&(e.innerText||'').trim()&&parseFloat(getComputedStyle(e).fontSize)<n-.5)out.push(`${w} is ${getComputedStyle(e).fontSize} and not ${n}: `+name(e))};if(tv){{least('.f-said q,.f-star,#root .ans.on>span:not(.got)',28,'what is read aloud');least('#root .y-lies>li>b',28,'a line to read aloud')}}else if(vw>700&&vh>560)least('#root .ans.on>span:not(.got),#root .y-lies>li>b,.f-said q',20,'what explains');
 return[...new Set(out)]}"""
def longest():
    "Of all ready-made questions with choices, those with the longest answer, the longest note, the longest question, and the most of all three"
    L=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('o') and 'a' in x and not x.get('y') and not x.get('m'):L.append(x)
            for v in x.values():walk(v)
        elif isinstance(x,list):
            for v in x:walk(v)
    for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/library-*.json')):walk(json.load(open(f)))
    a,n,t=(lambda q:len(q['a'])),(lambda q:len(q.get('n') or '')),(lambda q:len(q['t']));return[('answer',max(L,key=a)),('note',max(L,key=n)),('question',max(L,key=t)),('two',max((q for q in L if len(q['a'])>40),key=lambda q:a(q)+n(q)))]
# The page's own live links, so that the test can put something in that the service would send
HEAR="(()=>{const W=WebSocket;window.lives=[];window.WebSocket=class extends W{constructor(...a){super(...a);window.lives.push(this)}}})()"
PUT="""([q,right])=>{const f=JSON.parse(JSON.stringify(window.frame_));for(const k of ['y','d','r','said','stage','phase','v','act','m','buzz','read'])delete f[k];const n=f.score.length;f.score=f.score.map((s,i)=>[s[0],s[1],right?i%2?12.5:3.5:10,right?i%3?1.5:.5:0]);Object.assign(f,{t:q.t,o:q.o,ans:{a:q.a,n:q.n,had:1},got:right?{n:Math.max(1,n-1),of:n,first:'Christopher',ms:12400}:{n:0,of:n}});window.lives.filter(w=>w.readyState===1).forEach(w=>{w.real||=w.onmessage;w.onmessage=null;w.real?.({data:JSON.stringify({frame:f})})})}"""
def look(x,me,tv,end,tag,sizes):
    global bad,seen
    for w,h in sizes:
        x.set_viewport_size({'width':w,'height':h});x.wait_for_timeout(450);seen+=1;l=x.evaluate(LOOK,[me,tv,end])
        if SHOTS and (l or os.environ.get('SHOTS_ALL')):os.makedirs(SHOTS,exist_ok=True);x.screenshot(path=f'{SHOTS}/{tag}-{w}{"tv" if tv else ""}.png')
        if l:bad+=1;print('NO ',tag,f'{w}x{h}','television' if tv else '',flush=True);[print('     ',t[:170]) for t in l[:7]]
def game(b,n,quiz):
    long=quiz=='long';quiz='hard' if long else quiz
    x=page(b,'friends.html',390,844,signed=False);x.context.add_init_script(HEAR);x.goto(x.url);x.wait_for_selector('#name');x.on('pageerror',lambda e:print('NO  an error on the page:',str(e)[:200]));x.fill('#name','Bronwen');x.evaluate("q=>{const i=document.querySelector(`.fp-q input[value='${q}']`);i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}));const m=document.querySelector('.fp-n input');m.checked=true;m.dispatchEvent(new Event('change',{bubbles:true}))}",quiz);x.click('#get');x.wait_for_selector('#hold [data-f=send]');code=x.url.split('#')[1]
    t=page(b,'friends.html',960,540,tv=True,signed=False);t.context.add_init_script(HEAR);t.goto(B+'#'+code);t.wait_for_timeout(500);t.click('[data-w=here]',force=True);t.wait_for_timeout(400);t.evaluate("()=>{const i=document.querySelector('#tname');i.value='Grandad Bill';i.dispatchEvent(new Event('input',{bubbles:true}))}");t.evaluate("document.querySelector('#tkeys [data-k=done]').click()");t.wait_for_timeout(900)
    x.evaluate(BOTS,[API,code,NAMES[:n-2] or ['Edna'][:0]]);x.wait_for_timeout(900)
    if n==2:x.evaluate("window.bots=[]")
    if n>2:x.evaluate('window.eye=bots')
    else:x.evaluate(BOTS.replace('window.bots=','window.eye=').replace("w.send(JSON.stringify({join:{n,other:true}}))",'0'),[API,code,['eye']])
    x.wait_for_timeout(500);x.click('[data-f=start]');x.wait_for_selector('#f-bar.go')
    f=lambda:x.evaluate("(()=>{const f=eye[0].f;return f&&{k:f.k,i:f.i,ans:!!f.ans,ph:f.phase||'',y:f.y||'',last:!!f.last,o:!!f.o,fin:!!f.fin}})()")
    def nx():
        for z in (x,t):z.evaluate("document.querySelector('#f-bar [data-f=next]')?.click()")
        x.evaluate("bots.forEach(b=>b.w.send(JSON.stringify({friends:{next:b.p}})))")
    nx();had='';told=0;STATE="()=>[document.body.className,document.querySelector('#play')?.className,document.querySelector('#f-bar')?.className,document.querySelector('#f-bar')?.innerHTML.length,document.querySelector('#root')?.innerText.slice(0,60)].join(' | ')"
    global where;where=lambda:[f(),x.evaluate(STATE),t.evaluate(STATE)]
    for _ in range(900):
        s=f()
        if not s or s['last']:break
        key=json.dumps(s)
        if key==had or s['k']!='q':x.wait_for_timeout(120);continue
        had=key;x.wait_for_timeout(300)
        if not s['ans']:
            for z,w in ((x,'A brass band made of rather elderly badgers'),(t,'Gravel')):
                z.evaluate("""w=>{const i=document.querySelector('#sheet :is(.af,.yin) input:not([type=range])');if(i){i.value=/number/.test(document.querySelector('#sheet [data-y]')?.dataset.y||'')||i.inputMode==='decimal'?'12':w;i.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(()=>{window.QZ.pad?.shut?.();document.querySelector('#f-bar [data-f=done]')?.click();setTimeout(()=>document.querySelector('#f-bar [data-f=spell][data-k="0"]')?.click(),500)},300)}else{const b=[...document.querySelectorAll('#root .choose button,#sheet .choose button,#sheet .y-pick button,#sheet .y-b')].filter(b=>b.offsetParent);b[b.length>1?1:0]?.click();setTimeout(()=>document.querySelector('#f-bar [data-f=done]')?.click(),300)}}""",w)
            x.evaluate(SAY)
        else:
            told+=1;x.wait_for_function("!document.querySelector('.unfolds')&&!!document.querySelector('#f-bar.told')?.innerHTML",timeout=25000);t.wait_for_function("!document.querySelector('.unfolds')&&!!document.querySelector('#f-bar.told')?.innerHTML",timeout=25000)
            x.evaluate("()=>{const f=eye[0].f,l=f.said||f.r?.l||[];bots.slice(0,4).forEach((b,i)=>{const k=f.said?l[i%l.length]?.[0]:(i+1)%Math.max(1,l.length);b.w.send(JSON.stringify({friends:{ha:k,p:b.p}}))})}")
            if long:
                F=x.evaluate('()=>eye[0].f')
                for what,q in longest():
                    for right in (True,False):
                        for z in (x,t):z.evaluate('f=>{window.frame_=f}',F);z.evaluate(PUT,[q,right])
                        x.wait_for_timeout(1200);tag=f'long-{n}-{what}-{"right" if right else "nobody"}'
                        for z in (x,t):
                            if q['a'] not in z.inner_text('#root'):raise Exception(f'{what} isn’t on the page')
                        look(x,'Bronwen',False,False,tag,SIZES);look(t,'Grandad Bill',True,False,tag,TELLY)
                for z in (x,t):z.context.close()
                return
            if told in (1,2,3,5) or quiz=='bluff' and told<4:look(x,'Bronwen',False,False,f'{quiz}-{n}-{told}',SIZES[:2] if told in (3,5) else SIZES);look(t,'Grandad Bill',True,False,f'{quiz}-{n}-{told}',TELLY[:1] if told in (3,5) else TELLY)
            nx()
    x.wait_for_function("document.body.classList.contains('f-end')",timeout=60000);t.wait_for_function("document.body.classList.contains('f-end')",timeout=60000);x.wait_for_timeout(1800);look(x,'Bronwen',False,True,f'{quiz}-{n}-end',SIZES);look(t,'Grandad Bill',True,True,f'{quiz}-{n}-end',TELLY)
    for z in (x,t):z.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for n,quiz in engine.share([(n,q) for n in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2,3,4,5,6,8,10,12] for q in [a for a in sys.argv[1:] if not a.isdigit()] or ['bluff','hard','long']]):
        try:game(b,n,quiz);print('   ',quiz,'with',n,flush=True)
        except Exception as e:bad+=1;[print(t) for t in ['NO  '+quiz+' '+str(n)+' '+str(e)[:60].replace('\n',' ')]+['      '+str(w) for w in where()]]
    b.close()
print(f'{bad} of {seen} screens FAILED' if bad else f'All {seen} screens are right');sys.exit(1 if bad else 0)
