# Whose a file is, which tests go with it, and which parts of the long proof a change to it can touch: python3 team/who.py site/play.js …, or with no names, whatever this copy has changed since the hub's main. --why FILE…: what brings each of their tests. --all: files without an owner or without a line in proof.json, and lines there that don't fit what the service has inside it
import fnmatch,hashlib,json,os,re,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__));top=os.path.join(here,'..');load=lambda f:json.load(open(os.path.join(here,f),encoding='utf-8'));ALL=load('owners.json');O=ALL['owners'];PROOF=load('proof.json')
def owner(f):return next((n for n,o in O.items() if any(fnmatch.fnmatch(f,p) for p in o['files'])),None)
def files():
    l=[]
    for d,s,fs in os.walk(top):
        s[:]=[x for x in s if x not in('.git','__pycache__','pages','node_modules','.wrangler')];l+=[os.path.relpath(os.path.join(d,f),top) for f in fs]
    return sorted(l)
def inside(d=top):
    "What the service has inside it: worker.js and whatever it imports, all the way down"
    out=set();todo=['worker/worker.js']
    while todo:
        f=todo.pop()
        if f in out or not os.path.exists(os.path.join(d,f)):continue
        out.add(f)
        if f.endswith('.js'):todo+=[os.path.normpath(os.path.join(os.path.dirname(f),m)) for m in re.findall(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]""",open(os.path.join(d,f),encoding='utf-8').read())]
    return out
def line(f):
    "The line of proof.json that a file has"
    return next((x for x in PROOF['files'] if any(fnmatch.fnmatch(f,p) for p in x['files'])),{'parts':'all','needs':True,'why':'It has no line in team/proof.json'})
fits=lambda part,word:part==word or part.startswith(word+'-')
def parts(l):
    "What a change to these files means for the proof. parts: those it can touch. needs: the files that make it necessary. why: {reason: files}"
    out=set();needs=[];why={}
    for f in l:
        x=line(f);out|=set(PROOF['parts']) if x['parts']=='all' else {p for p in PROOF['parts'] for w in x['parts'] if fits(p,w)};why.setdefault(x['why'],[]).append(f)
        if x['needs']:needs.append(f)
    return{'parts':[p for p in PROOF['parts'] if p in out],'needs':needs,'why':why}
def light(d=top):
    "The tests that need neither a browser nor a server"
    t=os.path.join(d,'tests');return[f for f in sorted(os.listdir(t)) if f.endswith('.mjs') and f not in ALL['helpers'] and "import './place.mjs'" not in open(os.path.join(t,f),encoding='utf-8').read()]
def looks(d=top):
    "The tests in a browser that look at a question or an answer, by their own text or that of a test they take from: {test: the word that says so}"
    t=os.path.join(d,'tests');src={f:open(os.path.join(t,f),encoding='utf-8').read() for f in sorted(os.listdir(t)) if f.endswith('.py')};words=re.compile(ALL['looks']['words'])
    def word(f,seen):
        m=words.search(src[f])
        if m:return m[0]
        for g in [w for x,y in re.findall(r'(?m)(?:^|;)\s*(?:from (\w+) import|import ([\w, ]+))',src[f]) for w in re.findall(r'\w+',x or y)]:
            if g+'.py' in src and g+'.py' not in seen:
                m=word(g+'.py',seen|{g+'.py'})
                if m:return f'{m}, in {g}.py'
    apart=[*ALL['helpers'],*ALL['apart'],*light(d)];l={f:word(f,{f}) for f in src if f not in apart};return{f:w for f,w in l.items() if w}
def tests(l,d=top):
    "The tests that go with files: those of its line in owners.json's instead, or else its owner's, those of its lines in also, every one that looks at a question or an answer for the files that draw them, and every light one; and a test that has changed itself"
    out=[]
    for f in l:
        x=next((x for x in ALL['instead'] if any(fnmatch.fnmatch(f,p) for p in x['files'])),None);o=owner(f)
        if x:out+=x['tests'];continue
        for y in ALL['also']:out+=y['tests'] if any(fnmatch.fnmatch(f,p) for p in y['files']) else []
        out+=[*(O[o]['tests'] if o else []),*light(d)]
        if any(fnmatch.fnmatch(f,p) for p in ALL['looks']['files']):out+=[x for t in looks(d) if not any(y.split()[0]==t for y in out) for x in ALL['sizes'].get(t,[t])]
    # A test that has changed itself, if it is in somebody's list, with the words it has there
    every=[t for o in O.values() for t in o['tests']+o.get('daily',[])]+[t for x in ALL['instead']+ALL['also'] for t in x['tests']]
    for f in l:
        if f.startswith('tests/') and os.path.exists(os.path.join(d,f)) and not any(t.split()[0]==f[6:] for t in out):out+=[t for t in every if t.split()[0]==f[6:]][:1]
    return list(dict.fromkeys(out))
def mends(t):
    "Who sees to a test that isn't right: the owner who has it in a list of their own, or else the owner of the files that it goes with"
    f=t.split()[0];return next((n for k in('daily','tests') for n,o in O.items() if any(x.split()[0]==f for x in o.get(k,[]))),None) or next((owner(x['files'][0]) for x in ALL['also']+ALL['instead'] if any(y.split()[0]==f for y in x['tests'])),'proof')
def nobodys(l):
    "Tests among these files that are in nobody's list"
    every={t.split()[0] for o in O.values() for t in o['tests']+o.get('daily',[])}|set(light())|{t.split()[0] for x in ALL['instead']+ALL['also'] for t in x['tests']};return[f[6:] for f in l if re.fullmatch(r'tests/[\w-]+\.(py|mjs)',f) and f[6:] not in every and f[6:] not in ALL['helpers']]
MADE=lambda l:{f:h for f,h in l.items() if not f.startswith(('tests/','team/','.','move/pages/')) and f!='README.md'}
key=lambda old,new:hashlib.sha256(json.dumps([sorted(MADE(old).items()),sorted(MADE(new).items())]).encode()).hexdigest()[:20]
if __name__=='__main__':
    a=sys.argv[1:]
    if a==['--all']:
        l=[f for f in files() if not f.startswith('.')];no=[f for f in l if not owner(f)];new=[f for f in l if line(f)['why'].startswith('It has no')];odd=[f for f in sorted(inside()) if not line(f)['needs'] and 'library-' not in f]
        print('without an owner:',no or 'none');print('without a line in proof.json:',new or 'none');print('in the service, and proof.json says it needs no proof:',odd or 'none');sys.exit(bool(no or new or odd))
    if a[:1]==['--why']:
        w=looks() if any(fnmatch.fnmatch(f,p) for f in a[1:] for p in ALL['looks']['files']) else {}
        for t in tests(a[1:]):print(f"{t}: "+(f'it looks at {w[t.split()[0]]}' if t.split()[0] in w else 'it needs neither a browser nor a server' if t in light() else 'it is in the list of '+mends(t)))
        sys.exit()
    a=a or subprocess.run(['git','diff','--name-only','origin/main'],capture_output=True,text=True,cwd=top).stdout.split();t={}
    for f in a:o=owner(f);print(f'{f}: {o}');t.setdefault(o,0)
    x=parts(a);print('tests:',' | '.join(tests(a)));print('the long proof:','needed' if x['needs'] else 'not needed')
    if x['needs']:print('its parts:',' '.join(x['parts']) if len(x['parts'])<len(PROOF['parts']) else 'all of them')
