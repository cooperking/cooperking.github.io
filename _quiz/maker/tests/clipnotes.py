# What a picture, a sound or a clip has written in it beside, such as where it was made and with what, doesn't leave the editor: pictures of every kind, a sound that is cut, and clips that this browser can't cut and that go in whole. What counts is the file that the service has stored, read back from it: Safari's engine doesn't show a test what a request has in it. python3 maker/tests/clipnotes.py
import io,json,os,struct,sys,wave;sys.path.insert(0,os.environ.get('QUIZ_KIT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *;from PIL import Image
import engine
bad=[];NOTE=re.compile(rb'NOTE\w+|\+51\.3762|Exif\x00\x00')
def ok(v,t,*m):
    print('ok ' if v else 'NO ',t,*(m if not v else ()),flush=True)
    if not v:bad.append(t)
def picture(kind):
    i=Image.new('RGB',(40,30),(200,30,40));x=Image.Exif();x[0x110]='NOTEPHONE';f=io.BytesIO();i.save(f,kind,exif=x);return f.getvalue()
box=lambda k,*l:struct.pack('>I',8+sum(map(len,l)))+k+b''.join(l)
# An MP4 as phones write it, with nothing in it to play: the place under the film, under a track and in a part of its own, and a part with a length of 64 bits
KEPT=b'the film itself'*9;WIDE=struct.pack('>I4sQ',1,b'mdat',16+len(KEPT))+KEPT
MP4=box(b'ftyp',b'isom\0\0\2\0isom')+box(b'moov',box(b'mvhd',b'\1'*100),box(b'udta',box(b'\xa9xyz',b'\0\x12\x15\xc7+51.3762-000.0982/')),box(b'meta',b'NOTEPHONE'),box(b'trak',box(b'tkhd',b'\2'*84),box(b'udta',b'NOTENAME')))+WIDE+box(b'uuid',b'\3'*16,b'NOTEXMP')
ID3=b'ID3\3\0\0'+bytes([0,0,0,30])+b'COMM NOTEPLACE +51.3762'.ljust(30,b'\0');SOUND=b'\xff\xfb\x90\0'+b'sound'*200;MP3=ID3+SOUND+b'TAG'+b'NOTETITLE'.ljust(125,b'\0')
def wav():
    f=io.BytesIO();w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(48000);w.writeframes(b'\0\x10\0\xf0'*48000);w.close();l=b'LIST'+struct.pack('<I',4+8+10)+b'INFOINAM'+struct.pack('<I',10)+b'NOTETITLE\0';d=f.getvalue()+l;return d[:4]+struct.pack('<I',len(d)-8)+d[8:]
code,key=newquiz(title='Clips',cams=False)
def stored(id):
    "The kind and the bytes of a file, as the service gives it to everybody"
    with U.urlopen(f'{API}/m/{code}/{id}') as r:return(r.headers.get('content-type') or '').split(';')[0],r.read()
# The service stores what it gets as it is, so a note that a page leaves in would be found there
with U.urlopen(U.Request(f'{API}/api/media?code={code}',data=MP4,method='POST',headers={'authorization':'Bearer '+key,'content-type':'video/quicktime'})) as r:t,g=stored(json.loads(r.read())['id'])
ok(t=='video/quicktime' and g==MP4 and len(NOTE.findall(g))==4,'what is written in a file that no page has seen to is still in what the service has',t,len(g),NOTE.findall(g))
with sync_playwright() as pw:
    b=engine.launch(pw,args=['--autoplay-policy=no-user-gesture-required']);x=page(b,f'edit.html?at=rnd00004#{code}-{key}',1100,800);x.set_default_timeout(40000);x.wait_for_selector('#main h1');sent=[]
    x.on('response',lambda r:sent.append(r) if '/api/media' in r.url and r.request.method=='POST' else None)
    def add(name,kind,data,tab):
        sent.clear();x.locator('[data-m]').first.click();x.wait_for_selector('#mb');t=x.locator(f'[data-tab={tab}],[data-mt={tab}]')
        if t.count():t.first.click()
        x.set_input_files('#mf',{'name':name,'mimeType':kind,'buffer':data})
        if tab!='pic':x.wait_for_selector('#mk');x.wait_for_timeout(500);x.click('#mk')
        for _ in range(120):
            if sent:break
            x.wait_for_timeout(250)
        x.wait_for_timeout(700);x.keyboard.press('Escape');x.wait_for_timeout(300)
        if not sent:return 'nothing was sent',b''
        o=sent[0].json();return stored(o['id']) if o.get('id') else (f'the service said {o}',b'')
    for k in('PNG','WEBP','JPEG'):
        d=picture(k);t,g=add('a.'+k.lower(),'image/'+k.lower(),d,'pic');ok(NOTE.search(d) and t=='image/jpeg' and len(g)>300 and not NOTE.search(g),f'a {k} loses its notes',t,NOTE.findall(g))
    d=wav();t,g=add('a.wav','audio/wav',d,'sound')
    if t=='audio/mp4':ok(len(g)>5000 and not NOTE.search(g),'and so does a sound that is cut',NOTE.findall(g))
    else:print('This browser can’t cut a sound: it went in as',t)
    t,g=add('a.mov','video/quicktime',MP4,'video');ok(t=='video/quicktime' and len(g)==len(MP4) and not NOTE.search(g),'a clip that goes in whole loses its place, the phone and the names',t,len(g),NOTE.findall(g));ok(g.count(b'free')==4 and KEPT in g and b'\1'*100 in g and b'\2'*84 in g and g.index(KEPT)==MP4.index(KEPT),'and the film in it is where it was')
    t,g=add('a.mp3','audio/mpeg',MP3,'sound')
    if t=='audio/mpeg':ok(g==SOUND,'a sound that goes in whole is only the sound',len(g),NOTE.findall(g))
    else:ok(not NOTE.search(g) and len(g)>0,'a sound loses its notes',t,NOTE.findall(g))
    b.close()
print('NOT RIGHT: '+'; '.join(bad) if bad else 'All right');sys.exit(bool(bad))
