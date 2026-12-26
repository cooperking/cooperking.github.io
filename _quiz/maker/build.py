# Builds the quiz maker's pages from _quiz/maker/site into quizzes/, and a copy of the front page the Grifflix TV app opens inside itself.
# With --dev DIR it builds into DIR instead, talking to a local service.
import hashlib,json,os,re,shutil,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(os.path.dirname(here));src=os.path.join(here,'site')
dev=sys.argv[2] if len(sys.argv)>2 and sys.argv[1]=='--dev' else None
out=os.path.join(dev or root,'quizzes');tv=os.path.join(dev or root,'grifflix','quizzes')
h=hashlib.sha256()
for n in sorted(os.listdir(src)):h.update(open(os.path.join(src,n),'rb').read())
fresh=open(os.path.join(here,'fresh.js'),encoding='utf-8').read().split('\n',1)[1];h.update(fresh.encode())
v=h.hexdigest()[:10]
# The TV app's own files are written by its workflow and stay
kept={n:open(os.path.join(out,n),'rb').read() for n in ('tv.apk','tv.json') if os.path.exists(os.path.join(out,n))}
for d in (out,tv):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
for n,b in kept.items():open(os.path.join(out,n),'wb').write(b)
for n in sorted(os.listdir(src)):
    b=open(os.path.join(src,n),'rb').read()
    if n.endswith(('.html','.js','.css')) and n!='cut.js':
        # Every script looks first whether its page is of the same version
        t=((fresh if n.endswith('.js') else '')+b.decode()).replace('@VERSION@',v)
        t=t.replace('<script>/*DEV*/</script>\n',"<script>window.QUIZ_API='http://localhost:%s'</script>\n"%os.environ.get('DEV_API','8788') if dev else '')
        b=t.encode()
    open(os.path.join(out,n),'wb').write(b)
# Every ready-made question in one file, for playing on your own
packs={n[8:-5]:json.load(open(os.path.join(src,n),encoding='utf-8'))['q'] for n in sorted(os.listdir(src)) if n.startswith('library-') and n.endswith('.json')}
open(os.path.join(out,'library-all.json'),'w',encoding='utf-8').write(json.dumps(packs,ensure_ascii=False,separators=(',',':')))
# The same styles measured against the space beside the players' cameras
for n in ('quiz','show'):
    t=open(os.path.join(out,n+'.css'),encoding='utf-8').read()
    open(os.path.join(out,n+'.beside.css'),'w',encoding='utf-8').write(re.sub(r'(?<=\d)v(w|h|min|max)\b',r'cq\1',t))
os.makedirs(os.path.join(out,'tv'))
open(os.path.join(out,'tv','index.html'),'w',encoding='utf-8').write('<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quizzes for Fire TV</title><meta http-equiv="refresh" content="0;url=../tv.apk"><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#cf3219;color:#fff;font:700 22px/1.4 sans-serif;text-align:center"><p>Getting Quizzes for Fire TV…<br><a style="color:#fff" href="../tv.apk">Download it here</a> if it doesn’t start.</p></html>')
for n in ('index.html','solo.html'):
    t=open(os.path.join(out,n),encoding='utf-8').read()
    assert t.count('<meta charset="utf-8">')==1
    open(os.path.join(tv,n),'w',encoding='utf-8').write(t.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="/quizzes/">'))
print(v,'->',out)
