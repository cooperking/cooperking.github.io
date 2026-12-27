# A television that only shows the quiz, in a home where nobody has come in, waits to be let onto the call: the whole quiz goes on being shown, it says once why there are no pictures, and they come after a yes without anybody touching it. After a no nobody is asked again. One that is let in within twenty seconds says nothing
# python3 maker/tests/waits.py. The stand-in for the video service has to be running. SHOTS: where to put pictures
import sys;args,sys.argv=sys.argv[1:],sys.argv[:1]
from room import *;import room
# On the page of whoever made the quiz: its link, and the lists of who would like to join the call, as they come
LINK="(()=>{window.LISTS=[];const W=WebSocket;window.WebSocket=class extends W{constructor(...a){super(...a);window.LINK=this;this.addEventListener('message',e=>{try{const m=JSON.parse(e.data);if(m.newcomers)LISTS.push(m.newcomers.l)}catch{}})}}})()"
# On the television: every time the band over the buttons comes up, with its words, their size, how many buttons it has and when it goes
BAND="(()=>{window.BANDS=[];let on=null;setInterval(()=>{const e=document.getElementById('ears');if(!e)return;const v=!e.hidden&&e.offsetHeight>0;if(v&&!on){on={t:e.innerText.trim(),px:parseFloat(getComputedStyle(e).fontSize),b:e.querySelectorAll('button').length,at:Date.now()};BANDS.push(on)}else if(!v&&on){on.gone=Date.now();on=null}},100)})()"
def telly(b,h,code):
    t=screen(b,h,960,540,True);t.context.add_init_script(BAND);t.goto(f'{B}#{code}');t.wait_for_selector('#tvway',state='visible');t.wait_for_timeout(500);t.keyboard.press('Enter');t.wait_for_timeout(1000);return t
bands=lambda t:t.evaluate('BANDS');words='Pictures come once this television is let in.'
def none(t):s=is_(t);return not s['pics'] and t.evaluate("()=>document.getElementById('root').getBoundingClientRect().width===innerWidth")
def answers(x,k):
    "Whoever made the quiz says yes or no to the one that is waiting"
    x.wait_for_function("()=>LISTS.at(-1)?.length===1",timeout=45000);l=x.evaluate('LISTS.at(-1)');x.evaluate("([k,i])=>LINK.send(JSON.stringify({newcomers:{[k]:[i]}}))",[k,l[0]['id']]);return l[0]
def waits(b):
    c=code,key=quiz(auto={'on':True,'read':2,'think':12,'tell':3},rounds=[R('rnd00001','Sums',1,[(f'What is {i} and {i}?',str(i*2),[str(i*2),str(i*2+1),str(i*3+7)]) for i in range(2,14)],show='each',rules={'now':True})]);soon=telly(b,'home',code);soon.wait_for_timeout(5000);an=screen(b,'home',mine=c);an.context.add_init_script(LINK);into(an,f'{B}#{code}','Ann');becomes(an,lambda s:s['on'] and s['cam'],'a phone comes in with its camera');becomes(soon,lambda s:s['pics']==1,'and the television in its home has the picture')
    first=telly(b,'elsewhere',code);first.wait_for_timeout(14000);ok(not bands(first),'one in another home waits, and says nothing yet',bands(first));until(first,"()=>BANDS.length===1",'after twenty seconds or so it says why it has no pictures',15000);ok(not bands(soon),'the one that was let in at once never does',bands(soon));soon.context.close();first.wait_for_timeout(300);s=bands(first)[0];ok(s['t']==words and not s['b'] and s['px']>=19,'in these words, large enough, without a button',s);shot(first,'waits-1')
    an.click('#auto [data-do=start]');until(first,"()=>!!document.querySelector('#root .q h2')",'the quiz begins on it as everywhere',30000);one=first.inner_text('#root .q h2');ok(none(first),'as wide as the screen, with no room kept for pictures',is_(first));shot(first,'waits-2');until(first,"()=>!!document.querySelector('#root .q .right,#root .ans.on')",'with the answer',40000)
    until(first,"t=>{const e=document.querySelector('#root .q h2');return!!e&&e.innerText!==t}",'and the next question',40000,one);s=bands(first);ok(len(s)==1 and 13000<s[0].get('gone',0)-s[0]['at']<17500,'the words went by themselves after a quarter of a minute, and haven’t come again',s)
    l=answers(an,'yes');ok(l.get('tv')==1,'whoever made the quiz hears that it is a television',l);becomes(first,lambda s:s['pics']==1,'after a yes the pictures come, and nobody has touched it',25000);ok(len(bands(first))==1,'without another word',bands(first));shot(first,'waits-3')
    two=telly(b,'a third home',code);until(two,"()=>BANDS.length===1",'another television says it too',30000);answers(an,'no');an.wait_for_timeout(700);n=an.evaluate('LISTS.length');an.wait_for_timeout(45000);l=an.evaluate('LISTS').__getitem__(slice(n,None));ok(not any(l),'after a no nobody is asked again',l);ok(none(two) and len(bands(two))==1,'it goes on showing the quiz, and says nothing more',is_(two),bands(two));shot(two,'waits-4')
def without(b):
    code,key=quiz(cams=False);t=telly(b,'elsewhere',code);an=screen(b,'home');into(an,f'{B}#{code}','Ann',cam=False);t.wait_for_timeout(27000);ok(not bands(t),'in a quiz without cameras it says nothing',bands(t))
with sync_playwright() as pw:
    for f in(waits,without):
        b=pw.chromium.launch(args=CAMS)
        try:f(b)
        except Exception as e:ok(False,f.__name__+' stopped: '+str(e)[:600]+' at line '+str(e.__traceback__.tb_next and e.__traceback__.tb_next.tb_lineno))
        b.close()
print('all fine' if not bad else 'FAILED',bad);sys.exit(bool(bad))
