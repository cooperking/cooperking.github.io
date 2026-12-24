# Builds the quiz maker's pages from _quiz/maker/site into quizzes/, and a copy of the front page the Grifflix TV app opens inside itself.
# With --dev DIR it builds into DIR instead, talking to a local service.
import hashlib,os,re,shutil,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(os.path.dirname(here));src=os.path.join(here,'site')
dev=sys.argv[2] if len(sys.argv)>2 and sys.argv[1]=='--dev' else None
out=os.path.join(dev or root,'quizzes');tv=os.path.join(dev or root,'grifflix','quizzes')
h=hashlib.sha256()
for n in sorted(os.listdir(src)):h.update(open(os.path.join(src,n),'rb').read())
v=h.hexdigest()[:10]
for d in (out,tv):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
for n in sorted(os.listdir(src)):
    b=open(os.path.join(src,n),'rb').read()
    if n.endswith(('.html','.js','.css')) and n!='cut.js':
        t=b.decode().replace('@VERSION@',v)
        t=t.replace('<script>/*DEV*/</script>\n',"<script>window.QUIZ_API='http://localhost:8788'</script>\n" if dev else '')
        b=t.encode()
    open(os.path.join(out,n),'wb').write(b)
# The same styles measured against the space beside the players' cameras
for n in ('quiz','show'):
    t=open(os.path.join(out,n+'.css'),encoding='utf-8').read()
    open(os.path.join(out,n+'.beside.css'),'w',encoding='utf-8').write(re.sub(r'(?<=\d)v(w|h|min|max)\b',r'cq\1',t))
t=open(os.path.join(out,'index.html'),encoding='utf-8').read()
assert t.count('<meta charset="utf-8">')==1
open(os.path.join(tv,'index.html'),'w',encoding='utf-8').write(t.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="/quizzes/">'))
print(v,'->',out)
