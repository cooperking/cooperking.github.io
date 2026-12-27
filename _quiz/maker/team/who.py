# Whose a file is, and which tests go with it: python3 team/who.py site/play.js …, or with no names, whatever this copy has changed since the hub's main
import fnmatch,json,os,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__));O=json.load(open(os.path.join(here,'owners.json'),encoding='utf-8'))['owners']
def owner(f):return next((n for n,o in O.items() if any(fnmatch.fnmatch(f,p) for p in o['files'])),None)
def files():
    l=[]
    for d,s,fs in os.walk(os.path.join(here,'..')):
        s[:]=[x for x in s if x not in('.git','__pycache__','pages','node_modules','.wrangler')];l+=[os.path.relpath(os.path.join(d,f),os.path.join(here,'..')) for f in fs]
    return sorted(l)
if __name__=='__main__':
    a=sys.argv[1:]
    if a==['--all']:
        no=[f for f in files() if not owner(f) and not f.startswith('.')];print('without an owner:',no or 'none');sys.exit(bool(no))
    a=a or subprocess.run(['git','diff','--name-only','origin/main'],capture_output=True,text=True,cwd=os.path.join(here,'..')).stdout.split();t={}
    for f in a:o=owner(f);print(f'{f}: {o}');t.setdefault(o,0)
    print('tests:',' | '.join(dict.fromkeys(x for o in t if o for x in O[o]['tests'])));L=('site/run.js','site/types','site/how.js','site/screens.js','site/order.js','site/union-run.js','worker/');print('the long proof:','needed' if any(f.startswith(L) for f in a) else 'not needed')
