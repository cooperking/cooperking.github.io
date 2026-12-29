# For the tests: joining a team that is there already takes a yes from somebody in it. join() here is the one in kit.py with that yes pressed, on whichever page of the test has been asked
import kit,engine
def finger(x,l):
    "Presses as a finger does: the place on the screen where this button is, whatever lies there. l: a selector or a locator. A button that moves is waited for until it stands, or for a second"
    l=(x.locator(l) if isinstance(l,str) else l).first;l.wait_for(state='visible');l.evaluate("e=>e.scrollIntoView({block:'nearest'})");was=None
    for _ in range(10):
        r=l.bounding_box();at=(round(r['x']+r['width']/2),round(r['y']+r['height']/2))
        if at==was:break
        was=at;x.wait_for_timeout(100)
    (x.touchscreen.tap if x.evaluate("()=>navigator.maxTouchPoints>0") else x.mouse.click)(*at)
def let_in(x,t=20):
    "Presses Yes for this page on any other page of the same browser, or on the controls"
    for _ in range(t*4):
        if x.evaluate("()=>{const e=document.getElementById('wants');return !e||e.hidden||!/has been asked/.test(e.textContent)}"):return True
        for c in engine.contexts(x.context.browser):
            for y in c.pages:
                if y==x or y.is_closed():continue
                for f in y.frames:
                    try:
                        b=f.locator('#wants .yes, #knock [data-let^="w:"]')
                        if b.count() and b.first.is_visible():b.first.click(force=True,timeout=2000)
                    except Exception:pass
        x.wait_for_timeout(250)
    return False
def join(x,team,cam=False):kit.join(x,team,cam);let_in(x)
