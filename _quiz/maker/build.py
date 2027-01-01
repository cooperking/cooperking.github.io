# Builds the quiz maker's pages from _quiz/maker/site into quizzes/, and a copy of the front page the Grifflix TV app opens inside itself.
# With --dev DIR it builds into DIR instead, talking to a local service.
# With --new DIR it builds the same pages into DIR for the new address, griffquiz.com, as the static assets of the Worker in move/. where.json has both addresses, the site's name at each, and which step of the move this is:
# "both": the new address works, and nobody is sent there; "moved": the old one sends people to it, since the day in "since"; "back": the new one sends people to the old one
import datetime,hashlib,json,os,re,shutil,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(os.path.dirname(here));src=os.path.join(here,'site')
dev,new=[sys.argv[2] if len(sys.argv)>2 and sys.argv[1]==k else None for k in ('--dev','--new')]
out=new or os.path.join(dev or root,'quizzes');tv=None if new else os.path.join(dev or root,'grifflix','quizzes')
WHERE=json.load(open(os.path.join(here,'where.json'),encoding='utf-8'))
# QUIZ_TRIAL: the pages of the new look, for griffquiz.com/new/. Whoever is there gives other people that address, and nothing is carried over from the old one. They are never without https, and without www, as the others are
TRIAL=new and os.environ.get('QUIZ_TRIAL')
if TRIAL:WHERE['new']['at']+='new/'
STEP=os.environ.get('QUIZ_STEP') or WHERE['step'];OLD,NEW=WHERE['old'],WHERE['new'];ME=NEW if new else OLD;bare=lambda a:a.split('//')[1].rstrip('/')
if STEP not in('both','moved','back'):sys.exit('where.json: the step is both, moved or back')
SINCE=os.environ.get('QUIZ_SINCE') or WHERE.get('since') or ''
if STEP=='moved' and not re.fullmatch(r'\d{4}-\d\d-\d\d',SINCE):sys.exit('where.json: "since" is the day the site moved, as 2027-01-31')
# Whether this address sends people to the other one, and whether it is known by the new one's name
GO=STEP==('back' if new else 'moved');AS_NEW=new or STEP=='moved'
# The address that people are given at both: on every screen, in every link and on paper
GIVEN=OLD if STEP=='back' else NEW
# What is published has to carry the days that have begun, up to the Sunday of the week it is anywhere in the world a few hours from now: carry.mjs puts them in days.json. QUIZ_PUBLISHED: these are the files of a version that has been through this already
# A copy for tests is a clone of the hub, with its .git beside this file, in a folder that isn't _quiz, building the new address's pages inside itself. Anything else counts as published
COPY=new and os.path.exists(os.path.join(here,'.git')) and '_quiz' not in here.split(os.sep) and os.path.abspath(new).startswith(here+os.sep)
if not dev and not COPY and not os.environ.get('QUIZ_PUBLISHED'):
    d=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=20)).date();d+=datetime.timedelta(6-d.weekday());to=json.load(open(os.path.join(src,'days.json'),encoding='utf-8'))['to']
    if to<d.isoformat():sys.exit(f'THE DAYS WERE NOT CARRIED OVER. days.json ends on {to}, and {d} may have begun before this is published. Run: node carry.mjs LIVE, with the maker folder of the version that is published')
h=hashlib.sha256()
for n in sorted(os.listdir(src)):h.update(open(os.path.join(src,n),'rb').read())
fresh=open(os.path.join(here,'fresh.js'),encoding='utf-8').read().split('\n',1)[1];h.update(fresh.encode())
# What the new address adds to the pages, and how
for d,n in [(here,'build.py'),(here,'where.json'),*((os.path.join(here,'move'),n) for n in sorted(os.listdir(os.path.join(here,'move'))) if os.path.isfile(os.path.join(here,'move',n)) and n!='names.toml')]:h.update(open(os.path.join(d,n),'rb').read())
v=h.hexdigest()[:10]
# The files of the TV app and of the test app are written by their workflows and stay
kept={n:open(os.path.join(out,n),'rb').read() for n in ('tv.apk','tv.json','test.apk','test.json') if os.path.exists(os.path.join(out,n))}
# On the new address a version's own scripts and styles are at v/VERSION/, where a browser can keep them for a year
far=os.path.join(out,'v',v)
for d in (out,tv,new and far):
    if d:shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
def named(t):
    "The site's name, and at the new address its own, with every file of this version in its folder"
    t=t.replace('@SITE@',(NEW if AS_NEW else OLD)['name'])
    if GIVEN is NEW:t=t.replace(OLD['at'],NEW['at']).replace(bare(OLD['at']),bare(NEW['at']))
    if not new:return t
    t=t.replace("=u+'?v=@VERSION@'","='v/@VERSION@/'+u+'?v=@VERSION@'")
    t=re.sub(r'url\((type-[\w-]+\.woff2)\?v=@VERSION@\)',r'url(/\1)',t)
    # What a device keeps for playing on your own without a connection is kept apart, as each of the two throws away what the other one's name begins with
    if TRIAL:t=t.replace('url(/type-jost-800','url(/new/type-jost-800').replace("'solo-@VERSION@'","'newsolo-@VERSION@'").replace("startsWith('solo-')","startsWith('newsolo-')")
    return re.sub(r'''(["'`])((?:[\w.-]|\$\{\w+\})+\?v=@VERSION@)''',r'\1v/@VERSION@/\2',t)
# Everything has square corners, whatever its style says. What is a circle stays one, and so is what says calc(99px)
def square(t):return re.sub(r'border-radius:(?!50%|40%|80%|calc\(99px\))[^;}"\'`!$]*','border-radius:0',t)
from move.head import between,head,rest,script
OTHER=OLD if new else NEW;YOU={**ME,'name':(NEW if AS_NEW else OLD)['name']}
FIRST='' if dev or not new and STEP=='both' else "if(/^(www\\.)?griffquiz\\.com$/.test(location.host)&&location.origin!=='https://griffquiz.com')location.replace('https://griffquiz.com'+location.pathname+location.search+location.hash)" if TRIAL else script('first.js',YOU,OTHER,STEP,datetime.datetime.fromisoformat(SINCE or '2027-01-01').timestamp()*1000,GO)
for n,b in kept.items():open(os.path.join(out,n),'wb').write(b)
# What hears when something in a page breaks is at the very start of each. The service that it tells is the copy on this machine where there is one
FAULT='\n'.join(l.strip() for l in open(os.path.join(src,'fault.js'),encoding='utf-8').read().split('\n') if not l.strip().startswith('//')).strip().replace('@SERVICE@','http://localhost:%s'%os.environ.get('DEV_API','8788') if dev else WHERE['service']).replace('@VERSION@',v)
# The pictures of the guide that have the site's name in them
NAMED={n for n in os.listdir(os.path.join(here,'move')) if n.startswith('guide-')} if AS_NEW else set()
for n in sorted(os.listdir(src)):
    if n=='pictures.json':continue
    b=open(os.path.join(here,'move' if n in NAMED else 'site',n),'rb').read()
    if n.endswith(('.html','.js','.css')) and n!='cut.js':
        # Every script looks first whether its page is of the same version
        t=named((fresh if n.endswith('.js') else '')+b.decode()).replace('@VERSION@',v)
        t=t.replace('<script>/*DEV*/</script>\n',"<script>window.QUIZ_API='http://localhost:%s'</script>\n"%os.environ.get('DEV_API','8788') if dev else "<script>window.QUIZ_HOME='%s'%s</script>\n"%(GIVEN['at'],";window.QUIZ_API=location.origin;window.QUIZ_ALSO='%s'"%WHERE['service'] if new else ''))
        if new and n.endswith('.html'):t=head(n,t,NEW,STEP,FIRST)
        elif FIRST and n.endswith('.html'):t=head(n,t,NEW,STEP,FIRST,False) if AS_NEW else t.replace('<meta charset="utf-8">',f'<meta charset="utf-8"><script>{FIRST}</script>',1)
        if not n.startswith('show'):t=square(t)
        if n.endswith('.html'):t=t.replace('<meta charset="utf-8">',f'<meta charset="utf-8"><script>{FAULT}</script>',1)
        b=t.encode()
    open(os.path.join(out,n),'wb').write(b)
# The drawings of the ready-made questions, a file for each
os.makedirs(os.path.join(out,'pictures'))
for n,t in json.load(open(os.path.join(src,'pictures.json'),encoding='utf-8')).items():open(os.path.join(out,'pictures',n+'.svg'),'w',encoding='utf-8').write(re.sub(r'(<svg[^>]*>\s*<rect width="[\d.]+" height="[\d.]+") rx="[\d.]+"',r'\1',t,count=1))
# Every ready-made question in one file, for playing on your own
packs={n[8:-5]:json.load(open(os.path.join(src,n),encoding='utf-8'))['q'] for n in sorted(os.listdir(src)) if n.startswith('library-') and n.endswith('.json')}
open(os.path.join(out,'library-all.json'),'w',encoding='utf-8').write(json.dumps(packs,ensure_ascii=False,separators=(',',':')))
# The same styles measured against the space beside the players' cameras
for n in ('quiz','show','bold'):
    t=open(os.path.join(out,n+'.css'),encoding='utf-8').read()
    open(os.path.join(out,n+'.beside.css'),'w',encoding='utf-8').write(re.sub(r'(?<=\d)v(w|h|min|max)\b',r'cq\1',t))
if not dev:
    between(out,ME);open(os.path.join(out,'carry.html'),'w',encoding='utf-8').write(script('carry.html',YOU,OTHER,STEP,0,GO))
if new:
    for n in os.listdir(out):
        if n.endswith(('.js','.css','.json','.mpga')):shutil.copy(os.path.join(out,n),far)
    rest(out,NEW,OLD,WHERE['service'],STEP)
# The short address a television's Downloader is given. A television gets the app; a phone or a computer gets the steps
os.makedirs(os.path.join(out,'tv'))
open(os.path.join(out,'tv','index.html'),'w',encoding='utf-8').write(named('<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>@SITE@ on a television</title><noscript><meta http-equiv="refresh" content="0;url=../tv.apk"></noscript><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#cf3219;color:#fff;font:700 22px/1.4 sans-serif;text-align:center"><p id="p">Getting the quiz for Fire TV…<br><a style="color:#fff" href="../tv.apk">Download it here</a> if it doesn’t start.<br><br><a style="color:#fff" href="../television.html">How to put it on a television</a></p><script>location.replace(/\\bAFT[A-Z0-9]|Android TV|Google ?TV|BRAVIA|Downloader/i.test(navigator.userAgent)||/Android/.test(navigator.userAgent)&&!navigator.maxTouchPoints?"../tv.apk":"../television.html")</script></html>'))
for n in ('index.html','solo.html') if tv else ():
    t=open(os.path.join(out,n),encoding='utf-8').read()
    assert t.count('<meta charset="utf-8">')==1
    open(os.path.join(tv,n),'w',encoding='utf-8').write(t.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="/quizzes/">'))
print(v,'->',out)
