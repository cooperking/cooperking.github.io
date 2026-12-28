# No word is cut in two on a phone: the ready-made questions with the longest words in what there is to choose, sort, match or put in order, asked and answered on small phones. python3 maker/tests/tiles.py [packs, or every]. Then a word that is a hair too wide for its box, which is as much as a browser needs to cut it. Four rounds with many of them, when none is named. ALL=1 asks the short ones too, SIZE is one size such as 375x600, SHOTS a folder for pictures of what is wrong
from still import *;from family import SITE
import engine
import glob
bad=[];SHOTS=os.environ.get('SHOTS');packs=sys.argv[1:] or ['first','little','school','hello']
if packs==['every']:packs=sorted(re.sub('.*library-(.*).json',r'\1',f) for f in glob.glob(f'{SITE}/library-*.json'))
KINDS=('odd','sort','pairs','either','order','several','wall','')
# The words that are on two lines, or run out of the box they are in
CUT="""()=>{const l=[],w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();){const p=n.parentElement;if(!p.closest('#root,#sheet')||!p.offsetParent)continue;for(const m of n.data.matchAll(/[\\p{L}\\d’]{4,}/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const t=new Set([...r.getClientRects()].filter(b=>b.width>1).map(b=>Math.round(b.top/6)));if(t.size>1)l.push(m[0])}}return[...new Set(l)]}"""
# The room that a word has and the room it takes, how large the letters are and by what the page was fitted
ROOM="""w=>{const o=[],t=document.createTreeWalker(document.querySelector('#root'),4);for(let n;n=t.nextNode();){const i=n.data.indexOf(w);if(i<0||!n.parentElement.offsetParent||n.parentElement.closest('.mine'))continue;const s=n.parentElement,z=getComputedStyle(s),r=document.createRange(),q=document.querySelector('#root .q'),had=s.style.overflowWrap;
s.style.overflowWrap='normal';r.setStart(n,i);r.setEnd(n,i+w.length);o.push({takes:+r.getBoundingClientRect().width.toFixed(2),room:+s.getBoundingClientRect().width.toFixed(2),size:z.fontSize,k:q?.style.getPropertyValue('--k'),choices:document.querySelector('#root .opts')?.className,words:document.querySelector('#root .qt')?.offsetHeight,screen:q?.clientHeight,head:document.querySelector('#root .q h2')?.getClientRects().length+' '+document.querySelector('#root .q h2')?.offsetHeight,fonts:document.fonts.status});s.style.overflowWrap=had}return JSON.stringify(o)}"""
def words(q):
    x=q.get('x') or {};y=q.get('y') or '';t=[*(q.get('o') or []),*[str(o.get(k,'')) for o in x.get('l',[]) if isinstance(o,dict) for k in 'tab'],*[o for g in x.get('g',[]) for o in [g['n'],*(g['l'] if isinstance(g['l'],list) else g['l'].split('\n'))]]]
    return max([len(w) for s in t for w in re.findall(r"[^\W_]+",s)] or [0]) if y in KINDS and (y or q.get('o')) else 0
Q=[(p,q) for p in packs for q in (json.load(open(f'{SITE}/library-{p}.json')).get('q') or []) if words(q)>=(1 if os.environ.get('ALL') else 9)]
# Gives every choice so many pixels less than its longest word needs at one of the sizes that the page tries, and has it fitted again. How wide a letter is differs from one browser to the next, so it is measured here
EDGE="""less=>{const o=document.querySelector('.opts'),q=o.closest('.q'),e=[...o.querySelectorAll('span')].sort((a,b)=>b.textContent.length-a.textContent.length)[0],css=document.head.appendChild(document.createElement('style'));css.textContent='.opts span{flex:none!important;width:400px!important}';q.style.setProperty('--k',(.93*.93).toFixed(3));
const r=document.createRange();r.selectNodeContents(e);const t=getComputedStyle(e.parentElement).transform,z=t==='none'?1:new DOMMatrix(t).a,w=Math.round(r.getBoundingClientRect().width/z*64)/64;css.textContent=`.opts span{flex:none!important;width:${w-less}px!important}`;document.fonts.dispatchEvent(new Event('loadingdone'));r.selectNodeContents(e);
return{word:e.textContent,lines:r.getClientRects().length,k:q.style.getPropertyValue('--k')}}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);n=0
        for size in ([os.environ['SIZE']] if os.environ.get('SIZE') else ['375x600','360x640']):
            w,h=map(int,size.split('x'));s=Still(b,'Ann',w,h);seen=set()
            for p,q in Q:
                q={**q,'n':q.get('n','')};k=q['a'] if q.get('o') else '';s.ask(q);s.x.wait_for_timeout(100);l=s.x.evaluate(CUT);n+=1
                if q.get('o'):
                    s.said(k);s.answer(q,{'Ann':k,'Bob':q['o'][0]},wait=350);now=s.x.evaluate(CUT)
                    if now:
                        # A page is fitted in the moment after it has changed: what counts is how it stays
                        first=s.x.evaluate(ROOM,now[0]);s.x.wait_for_timeout(1500);then=s.x.evaluate(CUT);print('   ',size,now,'at first',first,'and then',then,s.x.evaluate(ROOM,now[0]),flush=True);l=sorted({*l,*[f'{c} (answered)' for c in then]})
                if l:
                    bad.append((size,p,q['t'][:40],l));print('NO ',size,p,q.get('y') or 'choice',q['t'][:50],l,flush=True)
                    if SHOTS:s.shot(f'{SHOTS}/tiles-{size}-{len(bad)}.png')
            s.close()
        s=Still(b,'Ann',360,640)
        for less in (0,2/64,6/64,.5):
            s.ask({'t':'What do we call the long, thin ships that Vikings sailed in?','a':'Longships','n':'','p':1,'o':['Galleons','Longships','Barges','Canoes']});s.x.wait_for_timeout(700);l=s.x.evaluate(EDGE,less);n+=1
            if l['lines']!=1:bad.append(('edge',less,l));print('NO ',f'a word that is {less} pixels wider than its box is cut in two',l,flush=True)
        s.close();b.close()
    print(f'{n} asked, {len(bad)} with a word cut in two');sys.exit(bool(bad))
