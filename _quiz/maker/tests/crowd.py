# Whether everything has its place on every screen of a game with friends, with two to twelve people, from a small phone to a television: nothing lies over anything else or runs off the side, one's own score,
# one's own line and Next are always in sight, and what is to be read is large enough for the screen. A local copy has to be running.
# `long`: the questions with choices that have the longest answer, the longest note and the longest question of all the ready-made ones, put into a real game once its first answer is up, with the widest scores there can be, everybody laughing at what one said oneself, and, with up to six playing, all but one named as having got it. The right answer is whole on every screen, and the question over it, clear of the edge that stands up over the note, whatever has to give way.
# It ends with the best line named over the others on a television, by those who laughed: with ten people and more there was no room left for the question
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
 for(const li of cells){const l=[...li.children].filter(vis),r=box(li);l.forEach((a,i)=>{if(a.tagName!=='B'&&getComputedStyle(a).overflowX==='visible'&&text(a).width>box(a).width+2&&(text(a).right>r.right-6||l.some(b=>b!==a&&over(text(a),box(b)))))out.push('wider than its place in a score: '+name(a)+' in '+name(li));const t=a.tagName==='B'?box(a):ink(a);if(t.width&&!inside(t,r))out.push('runs out of its score: '+name(a)+' in '+name(li));l.slice(i+1).forEach(b=>{const u=b.tagName==='B'?box(b):ink(b);if(over(t,u))out.push('overlap in a score: '+name(a)+' and '+name(b)+' in '+name(li))})})}
 for(const e of document.querySelectorAll('#root :is(h1,h2,b,span,em,p,q,li),#sheet :is(button,p,q,span,em,b),#f-after :is(q,b,p,li,button)')){if(!vis(e)||e.children.length&&!e.matches('button')||e.closest('.f-best ul,.vh,.fly,.scene,#f-toast'))continue;const r=box(e);if(r.bottom<0||r.top>vh)continue;if(r.left<-2||r.right>vw+2)out.push('runs off the side: '+name(e));if(e.innerText&&parseFloat(getComputedStyle(e).fontSize)<15.4)out.push('too small to read, '+getComputedStyle(e).fontSize+': '+name(e))}
 const lines=[...document.querySelectorAll('#root .y-lies>li,.f-said li')].filter(vis);for(const li of lines){if(getComputedStyle(li).display==='block'){const h=li.querySelector('.f-hold');if(h)for(const e of li.querySelectorAll(':scope>b,:scope>q,:scope>span,:scope>em'))for(const r of e.getClientRects())if(over({left:r.left,right:r.right,top:r.top+r.height*.15,bottom:r.bottom-r.height*.15},box(h),2)){out.push('overlap in a line: '+name(e)+' and '+name(h));break}continue}const l=[...li.querySelectorAll(':scope>b,:scope>q,:scope>span,:scope>em,:scope>.f-hold,:scope>button')].filter(vis);l.forEach((a,i)=>l.slice(i+1).forEach(b=>{const s=x=>x.matches('.f-hold,button,em')?box(x):ink(x);if(over(s(a),s(b),2))out.push('overlap in a line: '+name(a)+' and '+name(b)+' '+[s(a),s(b),box(li)].map(r=>[r.left,r.top,r.right,r.bottom].map(Math.round).join()).join(' / '))}))}
 if(!end){if(cells.length){const m=cells.find(c=>c.classList.contains('me'));m?sight(m,'one’s own score'):out.push('one’s own score isn’t there')}const own=document.querySelector('#root .y-lies>li.f-me,.f-said li.f-me');if(document.querySelector('#root .y-lies .f-me,#root .y-lies')||document.querySelector('.f-said'))own?sight(getComputedStyle(own).display==='block'?own:own.querySelector('b,q')||own,'one’s own line'):0;const n=document.querySelector('#f-bar [data-f=next]');sight(n,'Next');const right=document.querySelector('#root .opts.done li:not(.wrong)');const typed=!right&&document.querySelector('#stage>.ans.on>b');if(typed)sight(typed,'the right answer');if(right)sight(right,'the right answer');if(right||typed){const w=document.querySelector('#stage .q h2'),r=text(w),t=document.querySelector('#top'),b=t&&vis(t)?box(t).bottom:0,under=right?box(right).top:box(typed.parentNode).top-Math.min(16,vh*.025);if(r.top<b-5||r.bottom>under+3)out.push('the question isn’t whole: '+name(w)+' '+[b,r.top,r.bottom,under].map(Math.round))}const c=[...document.querySelectorAll('#root .told .y-clues li>span')];if(tv)for(const e of c)if(parseFloat(getComputedStyle(e).fontSize)<19)out.push('a clue is '+getComputedStyle(e).fontSize)}
 else{const l=[...document.querySelectorAll('#lead>div')],p=box(document.querySelector('#lead'));l.forEach((a,i)=>{if(!inside(box(a),p,3))out.push('a row of the scores isn’t whole: '+name(a));l.slice(i+1).forEach(b=>{if(over(box(a),box(b)))out.push('two rows overlap')});const c=[...a.children].filter(vis);c.forEach((x,i)=>c.slice(i+1).forEach(y=>{const t=e=>{const a=text(e),b=box(e);return{left:Math.max(a.left,b.left),right:Math.min(a.right,b.right),top:a.top,bottom:a.bottom}};if(!x.matches('i')&&!y.matches('i')&&over(t(x),t(y),2))out.push('overlap in a row: '+name(x)+' and '+name(y))}))});const m=l.find(e=>e.innerText.includes(me));m?sight(m,'one’s own row'):l.length||!/Nobody scored/.test(document.querySelector('#scores h1')?.innerText)?out.push('one’s own row isn’t there'):0}
 {const a=document.querySelector('#stage>.ans.on'),n=a?.querySelector(':scope>span:not(.got)'),g=a?.querySelector('.got');if(n&&vis(n)){const r=text(n),b=box(a);if(r.top<b.top-2||r.bottom>b.bottom+2||g&&vis(g)&&over(r,box(g),2))out.push('the note isn’t whole: '+name(n)+' '+[b.top,r.top,r.bottom,b.bottom].map(Math.round))}}
 if(tv){const l=document.querySelector('#f-bar .f-said ul');if(l&&vis(l))for(const c of l.children){const r=box(c),b=box(l);if(vis(c)&&r.top<b.bottom-1&&r.bottom>b.bottom+2)out.push('a line on a television is cut off: '+name(c))}}
 const least=(s,n,w)=>{for(const e of document.querySelectorAll(s))if(vis(e)&&(e.innerText||'').trim()&&parseFloat(getComputedStyle(e).fontSize)<n-.5)out.push(`${w} is ${getComputedStyle(e).fontSize} and not ${n}: `+name(e))};if(tv){{least('.f-said q,.f-star,#root .ans.on>span:not(.got)',28,'what is read aloud');least('#root .y-lies>li>b',28,'a line to read aloud')}}else if(vw>700&&vh>560)least('#root .ans.on>span:not(.got),#root .y-lies>li>b,.f-said q',20,'what explains');
 return[...new Set(out)]}"""
def longest():
    "Of all ready-made questions with choices, those with the longest answer, the longest note, the longest question, and the most of all three. And of those that are typed, the longest question and the most of all three"
    L=[];T=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('o') and 'a' in x and not x.get('y') and not x.get('m'):L.append(x)
            elif x.get('t') and isinstance(x.get('a'),str) and x.get('a') and not x.get('y') and not x.get('m') and not x.get('o'):T.append({**x,'a':x['a'].split(' / ')[0]})
            for v in x.values():walk(v)
        elif isinstance(x,list):
            for v in x:walk(v)
    for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/library-*.json')):walk(json.load(open(f)))
    a,n,t=(lambda q:len(q['a'])),(lambda q:len(q.get('n') or '')),(lambda q:len(q['t']));return[('answer',max(L,key=a)),('note',max(L,key=n)),('question',max(L,key=t)),('two',max((q for q in L if len(q['a'])>40),key=lambda q:a(q)+n(q))),('typed',max(T,key=t)),('typednote',max(T,key=lambda q:a(q)+n(q)+t(q)))]
def asked_(start):
    "The ready-made question that begins like this, or one as long where it has gone"
    for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/library-*.json')):
        d=json.load(open(f));l=(d.get('q') or [q for r in d.get('rounds',[]) for q in r['q']]) if isinstance(d,dict) else []
        for q in l:
            if str(q.get('t','')).startswith(start):return {**q,'a':q['a'].split(' / ')[0]}
    return {'t':start+' is the one that nobody who was asked about it at home could name, not even one?','a':'Dozens'}
# The page's own live links, so that the test can put something in that the service would send. Once it is frozen the real game doesn't reach the page any more, and everything else does, so that the link stays as it is
HEAR="""(()=>{const W=WebSocket;window.lives=[];window.WebSocket=class extends W{constructor(...a){super(...a);window.lives.push(this);super.addEventListener('message',e=>{let d=e.data;if(!window.frozen&&typeof d==='string'&&/"(pace|fun)":/.test(d)){const m=JSON.parse(d);if(m.pace)window.pace_=m.pace.p;if(m.fun)window.fun_=m.fun}if(window.frozen&&typeof d==='string'&&d[0]==='{'){const m=JSON.parse(d);for(const k of ['frame','pace','fun','game'])delete m[k];if(!Object.keys(m).length)return;d=JSON.stringify(m)}this.f_?.({data:d})})}set onmessage(f){this.f_=f}get onmessage(){return this.f_||null}}})()"""
PUT="""([q,right,best,read])=>{const f=JSON.parse(JSON.stringify(window.frame_)),top=best===undefined?null:f.score.find(s=>s[1]===f.names_[best])?.[0];for(const k of ['y','d','r','said','stage','phase','v','act','m','buzz','read'])delete f[k];const n=f.score.length;f.score=f.score.map((s,i)=>[s[0],s[1],right?i%2?12.5:3.5:10,right?i%3?1.5:.5:0]);if(q.o)f.o=q.o;else{delete f.o;f.said=f.names_.map((m,i)=>[i,[m],['A brass band made of rather elderly badgers','Gravel','A very large and rather cross wooden spoon','His grandmother’s second-best teapot'][i%4]])}const who=f.names_.slice(1);delete f.names_;Object.assign(f,{t:q.t,ans:{a:q.a,n:q.n,had:1},got:right?{n:Math.max(1,n-1),of:n,first:n<=6?who[0]:'Christopher',ms:12400,...(n<=6?{who}:{})}:{n:0,of:n}});if(best!==undefined)f.read=read||null;window.frozen=true;window.lives.filter(w=>w.readyState===1).forEach(w=>{w.f_?.({data:JSON.stringify({frame:f})});w.f_?.({data:JSON.stringify({fun:{...window.fun_,p:window.pace_,n:{...window.fun_?.n,0:n-1},...(top?{n:{[best]:5},best:[top]}:{})}})})})}"""
# Letters and heights made so that each way of making room brings back the other, for ever. Gives how often the marks and the height of the list change in a second, two seconds later
ROUND="""()=>new Promise(y=>{const c=document.createElement('style');c.textContent='body.friends.tv.tv.tv #play #stage.f-least .q h2,body.friends.tv.tv.tv #play #stage:not(.f-only) .q h2{font-size:90px!important}body.friends.tv.tv.tv #play #stage.f-only:not(.f-least) .q h2{font-size:18px!important}body.friends.tv.tv.tv:has(.f-said ul:not([style*=max-height])) #play #stage.f-only .q .qt>.n:not(.eg){height:700px!important;display:block!important}';document.head.append(c);const s=document.querySelector('#stage'),l=()=>document.querySelector('.f-said ul');dispatchEvent(new Event('resize'));setTimeout(()=>{let n=0;const at=()=>s.className+'|'+l()?.style.maxHeight;let was=at();const e=Date.now()+1000,f=()=>{const a=at();if(a!==was)n++;was=a;Date.now()<e?requestAnimationFrame(f):(c.remove(),dispatchEvent(new Event('resize')),y(n))};f()},2000)})"""
# In Bluff the question grows, once the lines have been fitted, so far that one's own line no longer ends in its place. Gives how far it ends below it after the page has had a moment, or nothing when there is no such line or nothing left that could give way
GROWS="""()=>new Promise(y=>{const l=document.querySelector('#root .y-lies'),kb=l?.closest('.kpart'),own=l?.querySelector('.f-me:not(.y-yes)'),n=l?.querySelector('.y-yes>.f-n'),b=e=>e.getBoundingClientRect().bottom,out=()=>{const k=document.querySelector('#root .kpart'),o=k?.querySelector('.y-lies .f-me:not(.y-yes)');return o?Math.round(b(o)-b(k)):null};if(!own||!n||out()>-6)return y(null);const c=document.createElement('style');c.textContent=`#root .q h2{padding-bottom:${10-out()}px!important}`;document.head.append(c);setTimeout(()=>{dispatchEvent(new Event('resize'));setTimeout(()=>{const o=out();c.remove();dispatchEvent(new Event('resize'));setTimeout(()=>y(o),600)},900)},100)})"""
def look(x,me,tv,end,tag,sizes):
    global bad,seen
    for w,h in sizes:
        x.set_viewport_size({'width':w,'height':h});x.wait_for_timeout(450);seen+=1
        # Until everything that flies in has landed
        try:x.wait_for_function("()=>!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity)",timeout=5000)
        except Exception:pass
        # In the longest questions one was right oneself, whatever the first question of the game was, and whether one answered it or not: then there is a line that says so as well, and the place knows of it as it does in a game
        if tag.startswith('long') and not end and x.evaluate("()=>{const m=document.querySelector('#stage>.mine');if(!m)return false;m.className='mine yes';m.innerHTML='<span>You said A brass band made of rather elderly badgers</span><b>Right</b>';m.parentNode.classList.add('said');return true}"):x.wait_for_timeout(350)
        l=x.evaluate(LOOK,[me,tv,end])
        if SHOTS and (l or os.environ.get('SHOTS_ALL')):os.makedirs(SHOTS,exist_ok=True);x.screenshot(path=f'{SHOTS}/{tag}-{w}{"tv" if tv else ""}.png')
        if l:bad+=1;print('NO ',tag,f'{w}x{h}','television' if tv else '',flush=True);[print('     ',t[:170]) for t in l[:7]]
def game(b,n,quiz):
    global bad,seen,where;where=lambda:['before its first question']
    long=quiz=='long';quiz='hard' if long else quiz
    x=page(b,'friends.html',390,844,signed=False);x.context.add_init_script(HEAR);x.goto(x.url);x.wait_for_selector('#name');x.on('pageerror',lambda e:print('NO  an error on the page:',str(e)[:200]));x.fill('#name','Bronwen');x.evaluate("q=>{const i=document.querySelector(`.fp-q input[value='${q}']`);i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}));const m=document.querySelector('.fp-n input');m.checked=true;m.dispatchEvent(new Event('change',{bubbles:true}))}",quiz);x.click('#get');x.wait_for_selector('#hold [data-f=send]');code=x.url.split('#')[1]
    t=page(b,'friends.html',960,540,tv=True,signed=False);t.context.add_init_script(HEAR);t.goto(B+'#'+code);t.wait_for_selector('[data-w=here]',state='visible');t.wait_for_timeout(300);t.click('[data-w=here]',force=True);t.wait_for_timeout(400);t.evaluate("()=>{const i=document.querySelector('#tname');i.value='Grandad Bill';i.dispatchEvent(new Event('input',{bubbles:true}))}");t.evaluate("document.querySelector('#tkeys [data-k=done]').click()");t.wait_for_timeout(900)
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
    where=lambda:[f(),x.evaluate(STATE),t.evaluate(STATE)]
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
                # With the best line named above the others, which is the fullest screen there is
                for z in (x,t):
                    if n>2:z.wait_for_function("()=>/Funniest so far|reads out|Read out/.test(document.getElementById('f-bar').innerText)||!document.querySelector('.f-said')",timeout=6000)
                F=x.evaluate('()=>eye[0].f');F['names_']=['Bronwen','Grandad Bill',*NAMES[:n-2]]
                for what,q in longest():
                    for right in (True,False):
                        for z in (x,t):z.evaluate('f=>{window.frame_=f}',F);z.evaluate(PUT,[q,right])
                        x.wait_for_timeout(1200);tag=f'long-{n}-{what}-{"right" if right else "nobody"}'
                        for z in (x,t):
                            if q['a'].lower() not in z.inner_text('#root').lower():raise Exception(f'{what} isn’t on the page')
                        if what=='typed' and right and n>4:
                            seen+=1;t.set_viewport_size({'width':960,'height':540});t.wait_for_timeout(900);k=t.evaluate(ROUND)
                            if k:bad+=1;print('NO ',f'long-{n}: sizes that bring one another back never come to rest, {k} changes in a second',flush=True)
                        look(x,'Bronwen',False,False,tag,[*SIZES,(390,844)]);look(t,'Grandad Bill',True,False,tag,TELLY)
                # Somebody's line has the most laughs, and is named over the others: a short one and a long one, and somebody to read it out. The rows of the scores are full, and still the question is whole on a television
                for start in ('Which word has six letters','Which of Henry VIII’s ships'):
                    q=asked_(start)
                    for best,read in ((1,None),(0,None),(3,'Christopher'),(0,'Christopher'),(3,'Grandad Bill')):
                        t.evaluate('f=>{window.frame_=f}',F);t.evaluate(PUT,[q,False,best,read]);t.wait_for_timeout(1200);look(t,'Grandad Bill',True,False,f'laughs-{n}-{start.split()[2]}-{best}-{read or "nobody"}',TELLY)
                for z in (x,t):z.context.close()
                return
            if quiz=='bluff' and n>7 and told==2:
                x.set_viewport_size({'width':390,'height':844});x.wait_for_timeout(900);k=x.evaluate(GROWS);print('    one’s own line, once the question has grown:',k,flush=True);seen+=k is not None
                if k is not None and k>0:bad+=1;print('NO ',f'bluff-{n}: the question has grown, and one’s own line ends {k} below its place',flush=True)
            if told in (1,2,3,5) or quiz=='bluff' and told<4:look(x,'Bronwen',False,False,f'{quiz}-{n}-{told}',SIZES[:2] if told in (3,5) else SIZES);look(t,'Grandad Bill',True,False,f'{quiz}-{n}-{told}',TELLY[:1] if told in (3,5) else TELLY)
            nx()
    x.wait_for_function("document.body.classList.contains('f-end')",timeout=60000);t.wait_for_function("document.body.classList.contains('f-end')",timeout=60000);x.wait_for_timeout(1800);look(x,'Bronwen',False,True,f'{quiz}-{n}-end',SIZES);look(t,'Grandad Bill',True,True,f'{quiz}-{n}-end',TELLY)
    for z in (x,t):z.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for n,quiz in engine.share([(n,q) for n in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2,3,4,5,6,8,10,12] for q in [a for a in sys.argv[1:] if not a.isdigit()] or ['bluff','hard','long']]):
        # A game whose browser ends by itself in Safari's engine is played once more in a new one
        for again in(False,True):
            was=bad
            try:game(b,n,quiz);print('   ',quiz,'with',n,flush=True);break
            except Exception as e:
                gone=re.search('Target crashed|has been closed',str(e))
                if gone:b=engine.launch(pw,args=CAMS)
                if gone and engine.WEBKIT and not again:print('    the browser ended by itself in',quiz,'with',n,'and it is played again',flush=True);bad=was;continue
                bad+=1;print('NO  '+quiz+' '+str(n)+' '+str(e)[:60].replace('\n',' '),flush=True)
                try:[print('      '+str(w)) for w in where()]
                except Exception:print('      its browser has gone')
                break
    b.close()
print(f'{bad} of {seen} screens FAILED' if bad else f'All {seen} screens are right');sys.exit(1 if bad else 0)
