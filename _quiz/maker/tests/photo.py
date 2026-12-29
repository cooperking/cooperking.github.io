# Where a photo was taken never leaves with it: a player sends a PNG, a WebP, a PNG that is called a JPEG, a GIF and a JPEG, each with a place and a camera in it, small enough to go as they are. What leaves the page is a JPEG, and what the service keeps has neither. The same through the photo question, which draws its photos again itself, and without that
# Photos with so much in them that they would come out just under, over and well over what the service takes (PHOTO_MAX in worker.js) get there all the same
# python3 maker/tests/photo.py
import io,os,sys,base64;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from kit import *
import engine
bad=[]
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
# 64 by 48, red on the left and blue on the right. The place is one that anybody can look up: the line at Greenwich
MARKS=(b'PLACE 51.4769N',b'NOTED CAMERA')
PICS={'png':'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAH3RFWHRMb2NhdGlvbgBQTEFDRSA1MS40NzY5TiAwLjAwMDVXDOynNQAAAL5lWElmTU0AKgAAAAgAAwEOAAIAAAAXAAAAMgEPAAIAAAANAAAASoglAAQAAAABAAAAWAAAAABQTEFDRSA1MS40NzY5TiAwLjAwMDVXAABOT1RFRCBDQU1FUkEAAAAEAAEAAgAAAAJOAAAAAAIABQAAAAMAAACOAAMAAgAAAAJXAAAAAAQABQAAAAMAAACmAAAAAAAAADMAAAABAAAAHAAAAAEAAAC4AAAABQAAAAAAAAABAAAAAAAAAAEAAAAJAAAABZePLncAAABeSURBVHhe7dFRDYAwFATBgpDKQiRKkFUVj/nZEXDJZa9v7zXp2e/k/LpH13/QAa0CWgW0CmgV0CqgVUCrgFYBrQJaBbQKaBXQKqBVQKuAVgGtAloFtApoFdAqoFVAO7E/AoKxrf7PAAAAAElFTkSuQmCC',
 'webp':'UklGRjoBAABXRUJQVlA4WAoAAAAIAAAAPwAALwAAVlA4IFYAAADQBACdASpAADAAPrVSpU2nJCOiKrQIAOAWiWMAzukANWx4B+MAAWJTKdXVcMw0AAD+694m5gPLv+WdlKZ1iRuGTYkNR4nXnL4Rbj4cs0/cyGUgegAAAEVYSUa+AAAATU0AKgAAAAgAAwEOAAIAAAAXAAAAMgEPAAIAAAANAAAASoglAAQAAAABAAAAWAAAAABQTEFDRSA1MS40NzY5TiAwLjAwMDVXAABOT1RFRCBDQU1FUkEAAAAEAAEAAgAAAAJOAAAAAAIABQAAAAMAAACOAAMAAgAAAAJXAAAAAAQABQAAAAMAAACmAAAAAAAAADMAAAABAAAAHAAAAAEAAAC4AAAABQAAAAAAAAABAAAAAAAAAAEAAAAJAAAABQ==',
 'jpeg':'/9j/4AAQSkZJRgABAQAAAQABAAD/4QDGRXhpZgAATU0AKgAAAAgAAwEOAAIAAAAXAAAAMgEPAAIAAAANAAAASoglAAQAAAABAAAAWAAAAABQTEFDRSA1MS40NzY5TiAwLjAwMDVXAABOT1RFRCBDQU1FUkEAAAAEAAEAAgAAAAJOAAAAAAIABQAAAAMAAACOAAMAAgAAAAJXAAAAAAQABQAAAAMAAACmAAAAAAAAADMAAAABAAAAHAAAAAEAAAC4AAAABQAAAAAAAAABAAAAAAAAAAEAAAAJAAAABf/bAEMADQkKCwoIDQsKCw4ODQ8TIBUTEhITJxweFyAuKTEwLiktLDM6Sj4zNkY3LC1AV0FGTE5SU1IyPlphWlBgSlFST//bAEMBDg4OExETJhUVJk81LTVPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT//AABEIADAAQAMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/AMKiiivOPsQooooArUUUV94fn4UUUUAWaKKK+DP0AKKKKAK1FFFfeH5+FFFFAFmiiivgz9ACiiigCtRRRX3h+fhRRRQB/9k=',
 'gif':'R0lGODlhQAAwAIEAAMgeHh48yAAAAAAAACH+FlBMQUNFIDUxLjQ3NjlOIDAuMDAwNVcALAAAAABAADAAQAi0AAEIHEiwoMGDBAMoXMiwocOHDBFKnFgQosWLDSlqlIixo8WNICt6HBkxpEmSKAOYPJly5MqQLV2+3BjT40yaNTHe1JhT586JPS/+BBoU4lCORR8eRZhU6VKDTR0+hRq15NSBVa1eBZB14VasXVV+5Rp2LNmuZsOK/ao2bdmxbeG+ZTt3a1y6aOXmxZvV7V67da/eBfxXcOCpgw0XRnz4aWLGix03XvpYcmTKk49WxnxZc9iAADs='}
PICS={k:base64.b64decode(v) for k,v in PICS.items()}
FILES=[('a PNG','noted.png','image/png','png'),('a WebP','noted.webp','image/webp','webp'),('a PNG that is called a JPEG','holiday.jpg','image/jpeg','png'),('a GIF','noted.gif','image/gif','gif'),('a JPEG','camera.jpg','image/jpeg','jpeg')]
# Everything that is sent as a file, as it leaves
OUT="(()=>{window.OUT=[];const F=window.fetch;window.fetch=async(u,o)=>{if(o?.body instanceof Blob){const b=new Uint8Array(await o.body.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));OUT.push([o.body.type,s])}return F(u,o)}})()"
# What there is to see of the one that the service has: its size, and whether it is red on the left and blue on the right
LOOK="async u=>{const r=await fetch(u),b=await r.blob(),i=await createImageBitmap(b),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const p=x=>[...g.getImageData(x,i.height/2|0,1,1).data],a=p(6),z=p(i.width-6);return{type:b.type,size:[i.width,i.height],right:a[0]>140&&a[2]<90&&z[2]>140&&z[0]<90,bytes:String.fromCharCode(...new Uint8Array(await b.arrayBuffer()))}}"
# A picture of nothing but detail, as a JPEG. WOULD: how large it comes out as the page first makes it, when the question draws it before (two) and when it doesn't
def detail(w,h):
    from PIL import Image
    f=io.BytesIO();Image.effect_noise((w,h),90).convert('RGB').save(f,'JPEG',quality=95);return f.getvalue()
WOULD="async([s,two])=>{const make=async(b,most,q)=>{const i=await createImageBitmap(b),k=Math.min(1,most/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return new Promise(y=>c.toBlob(y,'image/jpeg',q))};let b=await(await fetch('data:image/jpeg;base64,'+s)).blob();if(two)b=await make(b,1280,.82);return(await make(b,1600,.84)).size}"
def leaves(x,size,two):
    "One that would come out at about this many bytes, whatever the browser makes its JPEGs with"
    h=960
    for _ in range(6):
        d=detail(1280,h);n=x.evaluate(WOULD,[base64.b64encode(d).decode(),two])
        if abs(n-size)<4000:break
        h=max(200,min(1280,round(h*size/n)))
    return d,n
Q={'t':'Show us something red','a':'','n':'','p':1,'y':'show','x':{'by':'vote'}}
def go(b,how):
    code,key=newquiz(title='Photos',me='Alex',cams=False,sides='people',after=1,how=False,intro={'on':False},interval={'on':False},prank={'on':False},win={'on':False},auto={'on':False},rounds=[{**R('rnd00001','Photos',1,[],show='each',rules={'now':True}),'q':[Q]}])
    c=b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True);c.set_default_timeout(20000);c.route(re.compile('fonts.g(oogleapis|static)'),font);c.add_init_script(OUT);x=c.new_page();x.on('pageerror',lambda e:ok(False,f'an error in the page: {e}'));x.goto(B+'#'+code);join(x,'Mia')
    if how!='as it is':x.evaluate("()=>{const k=QZ.kindOf({y:'show'});k.input=undefined}")
    r=page(b,'guide.html',1100,760);r.evaluate("c=>localStorage.setItem('quiz-along-'+c+'-chosen','1')",code);r.goto(B+f'run.html#{code}-{key}');r.wait_for_selector('#next')
    for _ in range(8):
        if x.locator('#sheet input[type=file]').count():break
        r.click('#next',force=True);r.wait_for_timeout(700)
    x.wait_for_selector('#sheet input[type=file]',state='attached');seen=set()
    for what,name,kind,k in FILES:
        x.evaluate('()=>{OUT.length=0}');x.locator('#sheet input[type=file]').last.set_input_files({'name':name,'mimeType':kind,'buffer':PICS[k]})
        try:x.wait_for_function("()=>/Your photo is in/.test(document.querySelector('#sheet').innerText)&&OUT.length>0",timeout=20000)
        except Exception:ok(False,f'{how}: {what} is sent',x.inner_text('#sheet')[:200],len(x.evaluate('OUT')));continue
        o=[(t,s.encode('latin1')) for t,s in x.evaluate('OUT')];left=[m for _,s in o for m in MARKS if m in s];ok(len(o)==1 and o[0][0]=='image/jpeg' and o[0][1][:3]==b'\xff\xd8\xff',f'{how}: {what} leaves the page as a JPEG',[(t,s[:4],len(s)) for t,s in o])
        if k!='jpeg':ok(not left,f'{how}: {what}: no place and no camera leave with it',left)
        u=x.evaluate("()=>[...document.querySelectorAll('#sheet img')].map(i=>i.src)");ids=[m for s in x.evaluate("()=>Object.values(localStorage)") for m in re.findall(r'p:([a-z0-9]{20})',s)] or re.findall(r'/m/[^/]+/([a-z0-9]{20})',' '.join(u));new=[i for i in ids if i not in seen];ok(bool(new),f'{how}: {what} has a place of its own with the service',ids,u)
        if not new:continue
        seen.update(new);s=x.evaluate(LOOK,f'{API}/m/{code}/{new[-1]}');b_=s.pop('bytes').encode('latin1');ok(s['type']=='image/jpeg' and not [m for m in MARKS if m in b_],f'{how}: {what}: the service has it without them',s['type'],[m for m in MARKS if m in b_]);ok(s['right'] and s['size']==[64,48],f'{how}: {what} looks as it did',s)
        x.wait_for_timeout(400);x.evaluate("()=>{for(const p of document.querySelectorAll('#sheet [role=status]'))p.textContent=''}")
    top=int(re.search(r'PHOTO_MAX = (\d+)',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../worker/worker.js'),encoding='utf-8').read())[1])
    for size in(780000,802000,850000,898000,0):
        d,n=leaves(x,size,how=='as it is') if size else (detail(1600,1600),0);what=f'one that would come out at {n} bytes' if size else 'one of 1600 by 1600 with nothing but detail'
        x.evaluate('()=>{OUT.length=0}');x.locator('#sheet input[type=file]').last.set_input_files({'name':'leaves.jpg','mimeType':'image/jpeg','buffer':d})
        try:x.wait_for_function("()=>/Your photo is in/.test(document.querySelector('#sheet').innerText)&&OUT.length>0",timeout=20000);g=x.evaluate('()=>OUT.at(-1)[1].length');ok(g<=top,f'{how}: {what} is in, with {g}',top)
        except Exception:ok(False,f'{how}: {what} is in',x.inner_text('#sheet')[:200])
        x.wait_for_timeout(400);x.evaluate("()=>{for(const p of document.querySelectorAll('#sheet [role=status]'))p.textContent=''}")
    # What isn't a picture stays here
    x.evaluate('()=>{OUT.length=0}');x.locator('#sheet input[type=file]').last.set_input_files({'name':'notes.png','mimeType':'image/png','buffer':b'PLACE 51.4769N and no picture at all'});x.wait_for_timeout(2500);ok(not x.evaluate('OUT'),f'{how}: a file that can’t be opened as a picture isn’t sent',x.inner_text('#sheet')[:200]);c.close();r.context.close()
with sync_playwright() as pw:
    b=engine.launch(pw,args=CAMS)
    for how in('as it is','without the question’s own drawing'):
        try:go(b,how)
        except Exception as e:ok(False,how+' stopped: '+str(e)[:400])
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
