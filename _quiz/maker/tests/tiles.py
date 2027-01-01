# No word is cut in two on a phone: the ready-made questions with the longest words in what there is to choose, sort, match or put in order, asked and answered on small phones. python3 maker/tests/tiles.py [packs, or every]. Then a word that is a hair too wide for its box, which is as much as a browser needs to cut it, and what marks one's own answer: a ring that is whole, and ticks beside their words. Four rounds with many of them, when none is named. ALL=1 asks the short ones too, SIZE is one size such as 375x600, SHOTS a folder for pictures of what is wrong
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
const r=document.createRange();r.selectNodeContents(e);const t=getComputedStyle(e.parentElement).transform,z=t==='none'?1:new DOMMatrix(t).a,w=Math.round(r.getBoundingClientRect().width/z*64)/64;css.textContent=`.opts span{flex:none!important;width:${w-less}px!important}`;let fits=0;const count=()=>fits++;addEventListener('fitted',count);const l=document.head.appendChild(document.createElement('link'));l.rel='stylesheet';l.dispatchEvent(new Event('load'));l.remove();removeEventListener('fitted',count);r.selectNodeContents(e);
const m=o.closest('main'),lines=r.getClientRects().length,k=q.style.getPropertyValue('--k');m.classList.add('fitting');const takes=r.getBoundingClientRect().width/z,room=e.getBoundingClientRect().width/z;m.classList.remove('fitting');return{word:e.textContent,lines,k,fits,takes,room}}"""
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
            if l['lines']!=1 or not l['fits']:bad.append(('edge',less,l));print('NO ',f'a word that is {less} pixels wider than its box is cut in two, or the page wasn’t fitted again',l,flush=True)
            else:print('   ',less,l,flush=True)
        s.close()
        # What marks one's own answer is whole and beside its words: the ring round a choice, the tick after the last word of a trail, and the one before the marks
        RING="""()=>{const p=document.querySelector('.kpart').getBoundingClientRect(),l=[...document.querySelectorAll('.kpart *')].map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(),o=c.outlineStyle==='solid'?parseFloat(c.outlineWidth):0,b=/^rgb[^)]*\\) 0px 0px 0px ([\\d.]+)px$/.exec(c.boxShadow);return[r,o?o+parseFloat(c.outlineOffset):b?+b[1]:/inset/.test(c.boxShadow)?0:null]}).filter(x=>x[1]!==null&&x[0].width>20);return l.length>0&&l.every(([r,w])=>w<=0||r.left-w>=p.left-.5&&r.right+w<=p.right+.5)}"""
        for t,q,mine,look in (
            ('the ring round a choice is cut off at the edge',{'y':'either','t':'Which came first?','x':{'l':[{'a':'The fax machine','b':'The telephone'},{'a':'Oxford University','b':'The Aztec Empire'}]}},None,RING),
            ('the ring round what most people chose is cut off at the edge',{'y':'rather','t':'Would you rather …','x':{'o':['fly, but only at walking pace','be invisible, but only when nobody’s looking'],'win':'same'}},None,RING),
            ('a tick stands on a line of its own in a trail',{'y':'trail','t':'Follow the trail','x':{'l':[{'t':'What grows in the pot by the door?','a':'Mint'},{'t':'What colour is the bin?','a':'Green'},{'t':'How many steps?','a':'12'}]}},None,"()=>{const l=[...document.querySelectorAll('.y-tr li')];return l.length===3&&l.every(e=>{const h=e.querySelector('.y-had').getBoundingClientRect(),r=[...e.querySelector('b').getClientRects()].pop();return h.top<r.bottom-4&&h.bottom>r.top+4})}"),
            ('the tick before the marks stands over them',{'y':'several','t':'Which of these are capital cities?','x':{'l':[{'t':'Lima','r':1},{'t':'Ankara','r':1},{'t':'Sydney'},{'t':'Rio de Janeiro'},{'t':'Ottawa','r':1},{'t':'Geneva'}],'say':True},'p':2},'["Ankara","Ottawa","Sydney"]',"()=>{const m=document.querySelector('#stage>.mine'),i=m.querySelector('svg').getBoundingClientRect(),w=m.querySelector('b').getBoundingClientRect();return i.right<=w.left+1}")):
            s=Still(b,'Ann',375,553);q={'a':'','n':'','p':1,**q};s.ask(q);v=mine or s.x.evaluate("q=>QZ.kindOf(q).pretend(q,true)",q);s.said(v);s.answer(q,{'Ann':v,'Bob':v},wait=1500);n+=1
            if not s.x.evaluate(look):
                bad.append(t);print('NO ',t,flush=True)
                if SHOTS:s.shot(f'{SHOTS}/tiles-own-{len(bad)}.png')
            else:print('ok ','not so: '+t,flush=True)
            s.close()
        # The label that says an answer is in lies over none of the words that are still to be read
        OVER="()=>{const i=document.querySelector('.yin>i'),r=i.getBoundingClientRect(),l=[],w=document.createTreeWalker(document.querySelector('.yin'),4);if(!/In/.test(i.textContent))return['no label'];for(let n;n=w.nextNode();){if(i.contains(n)||!n.data.trim()||n.parentElement.closest('.y-sr'))continue;const g=document.createRange();g.selectNodeContents(n);for(const b of g.getClientRects())if(b.width>1&&b.left<r.right-1&&b.right>r.left+1&&b.top<r.bottom-3&&b.bottom>r.top+3)l.push(n.data.trim())}return l}"
        for q,v in (({'y':'letters','t':'An animal','x':{'a':'Hedgehog'}},'1|Hedgehog'),({'y':'trail','t':'Follow the trail','x':{'l':[{'t':'What grows in the pot by the front door?','a':'Mint'},{'t':'What colour is the bin?','a':'Green'}]}},None),({'y':'clues','t':'Who is it?','x':{'a':'Isaac Newton','l':[{'t':'I was born on Christmas Day, by the old calendar'},{'t':'I ran the Royal Mint'},{'t':'An apple is part of my story'}]}},'1|Isaac Newton'),({'y':'hunt','t':'Find something red','x':{}},'Found it')):
            s=Still(b,'Ann',375,553);q={'a':'','n':'','p':4,**q};s.ask(q);k=s.x.evaluate('q=>QZ.stages(q)',q);k>1 and s.ask(q,stage=k,fresh=False);s.said(v or s.x.evaluate("q=>QZ.kindOf(q).pretend(q,true)",q));s.x.wait_for_timeout(500);l=s.x.evaluate(OVER);n+=1
            if l:
                bad.append(l);print('NO ',q['y'],'the word In lies over',l,flush=True)
                if SHOTS:s.shot(f'{SHOTS}/tiles-in-{q["y"]}.png')
            else:print('ok ',q['y'],'nothing lies under the word In',flush=True)
            s.close()
        s=Still(b,'Ann',360,640);q={'y':'truth','t':'A group of flamingos is called a flamboyance.','a':'True','n':'','p':1,'x':{'r':0}};s.ask(q);s.said(s.x.evaluate("q=>QZ.kindOf(q).pretend(q,true)",q));s.x.wait_for_timeout(500);n+=1
        # The longest line there is beside the label
        gap=s.x.evaluate("()=>{const t=document.querySelector('#todo'),g=document.createRange();t.textContent='You can still change your vote.';g.selectNodeContents(t);const i=document.querySelector('.yin>i').getBoundingClientRect(),r=g.getBoundingClientRect();return i.top>=r.bottom-3||i.bottom<=r.top+3?99:i.left-r.right}")
        if gap<2:bad.append(('gap',gap));print('NO ','the word In lies over the line beside it',gap,flush=True)
        else:print('ok ','the line beside the word In is clear of it',gap,flush=True)
        s.close()
        b.close()
    print(f'{n} asked, {len(bad)} with a word cut in two, or with what marks their own answer out of its place');sys.exit(bool(bad))
