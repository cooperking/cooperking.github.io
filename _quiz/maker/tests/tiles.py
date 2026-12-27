# No word is cut in two on a phone: the ready-made questions with the longest words in what there is to choose, sort, match or put in order, asked and answered on small phones. python3 maker/tests/tiles.py [packs, or every]. Four rounds with many of them, when none is named. ALL=1 asks the short ones too, SIZE is one size such as 375x600, SHOTS a folder for pictures of what is wrong
from still import *;from family import SITE
import engine
import glob
bad=[];SHOTS=os.environ.get('SHOTS');packs=sys.argv[1:] or ['first','little','school','hello']
if packs==['every']:packs=sorted(re.sub('.*library-(.*).json',r'\1',f) for f in glob.glob(f'{SITE}/library-*.json'))
KINDS=('odd','sort','pairs','either','order','several','wall','')
# The words that are on two lines, or run out of the box they are in
CUT="""()=>{const l=[],w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();){const p=n.parentElement;if(!p.closest('#root,#sheet')||!p.offsetParent)continue;for(const m of n.data.matchAll(/[\\p{L}\\d’]{4,}/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const t=new Set([...r.getClientRects()].filter(b=>b.width>1).map(b=>Math.round(b.top/6)));if(t.size>1)l.push(m[0])}}return[...new Set(l)]}"""
def words(q):
    x=q.get('x') or {};y=q.get('y') or '';t=[*(q.get('o') or []),*[str(o.get(k,'')) for o in x.get('l',[]) if isinstance(o,dict) for k in 'tab'],*[o for g in x.get('g',[]) for o in [g['n'],*(g['l'] if isinstance(g['l'],list) else g['l'].split('\n'))]]]
    return max([len(w) for s in t for w in re.findall(r"[^\W_]+",s)] or [0]) if y in KINDS and (y or q.get('o')) else 0
Q=[(p,q) for p in packs for q in (json.load(open(f'{SITE}/library-{p}.json')).get('q') or []) if words(q)>=(1 if os.environ.get('ALL') else 9)]
if __name__=='__main__':
    with sync_playwright() as pw:
        b=engine.launch(pw,args=CAMS);n=0
        for size in ([os.environ['SIZE']] if os.environ.get('SIZE') else ['375x600','360x640']):
            w,h=map(int,size.split('x'));s=Still(b,'Ann',w,h);seen=set()
            for p,q in Q:
                q={**q,'n':q.get('n','')};k=q['a'] if q.get('o') else '';s.ask(q);s.x.wait_for_timeout(100);l=s.x.evaluate(CUT);n+=1
                if q.get('o'):
                    s.said(k);s.answer(q,{'Ann':k,'Bob':q['o'][0]},wait=350);l=sorted({*l,*[f'{c} (answered)' for c in s.x.evaluate(CUT)]})
                if l:
                    bad.append((size,p,q['t'][:40],l));print('NO ',size,p,q.get('y') or 'choice',q['t'][:50],l,flush=True)
                    if SHOTS:s.shot(f'{SHOTS}/tiles-{size}-{len(bad)}.png')
            s.close()
        b.close()
    print(f'{n} asked, {len(bad)} with a word cut in two');sys.exit(bool(bad))
