# On an upright phone the whole of a question can be seen over what is pressed for it, whatever the kind and however long: nothing lies over it, it isn't cut off, and it can be read. The longest of each kind in the packs, with the clock
# python3 maker/tests/shares.py [WIDTHxHEIGHT] [kinds, with commas]. SHOTS=folder keeps pictures of what isn't right, SHOTS=folder ALL=1 of everything
import os,sys,json,subprocess;sys.path[:0]=[os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),os.path.dirname(os.path.abspath(__file__))]
import still,engine;from still import *
SIZES=[tuple(map(int,sys.argv[1].split('x')))] if len(sys.argv)>1 and 'x' in sys.argv[1] else [(440,795),(402,714),(390,664),(375,553),(360,640)]
only=sys.argv[2].split(',') if len(sys.argv)>2 else [];SHOTS=os.environ.get('SHOTS');bad=[]
LOOK="""()=>{const q=document.querySelector('#root .q'),h=q?.querySelector('h2');if(!h)return['no question'];const R=document.createRange();R.selectNodeContents(h);const r=R.getBoundingClientRect(),box=e=>e&&e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility!=='hidden'?e.getBoundingClientRect():null,o=[],size=parseFloat(getComputedStyle(h).fontSize),sheet=document.getElementById('sheet'),on=document.body.classList.contains('cutq_');
if(on)return[];const top=box(document.getElementById('top')),clock=box(document.getElementById('clock')),s=box(sheet),root=document.getElementById('root').getBoundingClientRect();
const said=document.querySelector('#top :is(span,b,p)')&&(()=>{const t=document.createRange();t.selectNodeContents(document.getElementById('top'));return t.getBoundingClientRect()})();
if(top&&said?.height&&said.bottom>r.top+4)o.push('the line above lies over it by '+Math.round(said.bottom-r.top));if(r.top<-7)o.push('cut at the top by '+Math.round(-r.top));
for(const [n,e] of[['the clock',clock],['what is pressed',s]])if(e&&e.top<r.bottom-3&&e.bottom>r.top)o.push(n+' lies over it by '+Math.round(r.bottom-e.top));if(r.bottom>root.bottom+2)o.push('cut at the bottom by '+Math.round(r.bottom-root.bottom));
const low=clock?clock.top:s?s.top:innerHeight,hid=[...q.querySelectorAll('.opts button')].filter(e=>e.getBoundingClientRect().bottom>low+2).length;if(hid)o.push(hid+' of the choices out of sight');if(size<17)o.push('its letters are '+size.toFixed(0));if(h.scrollWidth>h.clientWidth+2)o.push('a word is cut');
if(s&&s.bottom>innerHeight+1)o.push('what is pressed goes '+Math.round(s.bottom-innerHeight)+' out of the page');const more=sheet.scrollHeight-sheet.clientHeight;return[...o,...(more>2?['~'+more+' to scroll']:[])]}"""
WANT=('number','several','truth','odd','order','pairs','sort','wall','list','blanks','jumble','vowels','first','letters','clues','either','higher','choice','text')
of=lambda q:q.get('y') or('choice' if q.get('o') else 'text');l={}
for qs in json.loads(U.urlopen(B+'library-all.json').read()).values():
    for q in qs:l.setdefault(of(q),[]).append(q)
for q in json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'kinds.mjs'),'--samples'],capture_output=True,text=True).stdout):
    if of(q) not in l and not q.get('m'):l[of(q)]=[q]
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS,sheet=True)
    for w,h in SIZES:
        s=Still(b,'Ann',w,h);n=0
        for k in sorted(l):
            if only and k not in only:continue
            a=[q for q in l[k] if not q.get('m')];pick=[*sorted(a,key=lambda q:-len(q['t']))[:2],*sorted(a,key=lambda q:-len(json.dumps(q)))[:1]]
            for j,q in enumerate(pick):
                s.ask(q,secs=30);s.x.wait_for_timeout(900);r=s.x.evaluate(LOOK);n+=1;wrong=[t for t in r if not t.startswith('~')]
                if wrong:bad.append(f'{w}x{h} {k}: {"; ".join(wrong)}')
                if wrong or r and not j:print('NO ' if wrong else '   ',f'{w}x{h} {k}',r,q['t'][:60],flush=True)
                if SHOTS and(wrong or os.environ.get('ALL')):os.makedirs(SHOTS,exist_ok=True);s.shot(f'{SHOTS}/{w}-{k}-{j}.png')
        print(f'{w}x{h}: {n} looked at',flush=True);s.close()
    b.close()
print('NOT RIGHT',len(bad)) if bad else print('all right');sys.exit(1 if bad else 0)
