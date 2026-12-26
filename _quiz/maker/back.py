# Makes the version before ready to be put in place again after a newer one, by hand or by tests/changeover.py. One command:
#   python3 maker/back.py BEFORE NOW
# BEFORE and NOW: the maker folders of the version to go back to and of the one that is in place. BEFORE/worker is changed so that Cloudflare takes it.
# Every object the newer version added stays, with what it has stored, behind a class that does nothing; its settings come from NOW, whose list of changes to objects can't be shortened
import os,re,sys
def back(before,now):
    "Changes the worker folder of 'before'. Returns the names of the classes that were added to it"
    w=os.path.join(before,'worker','worker.js');t=open(w,encoding='utf-8').read();s=open(os.path.join(now,'worker','wrangler.toml'),encoding='utf-8').read()
    names=[n for l in re.findall(r'new_sqlite_classes\s*=\s*\[([^\]]*)\]',s) for n in re.findall(r'"(\w+)"',l)];more=[n for n in names if not re.search(r'export class %s\b|export \{[^}]*\b%s\b'%(n,n),t)]
    for n in more:t+=f"\n// Keeps the objects of a newer version, and asks again a day later for whatever they had to do\nexport class {n} extends DurableObject {{ fetch() {{ return new Response(null, {{ status: 503 }}); }} async alarm() {{ await this.ctx.storage.setAlarm(Date.now() + 864e5); }} }}\n"
    open(w,'w',encoding='utf-8').write(t);open(os.path.join(before,'worker','wrangler.toml'),'w',encoding='utf-8').write(s);return more
if __name__=='__main__':
    if len(sys.argv)!=3:sys.exit('python3 maker/back.py BEFORE NOW')
    print('Ready to put in place. Added: '+(', '.join(back(*sys.argv[1:])) or 'nothing'))
