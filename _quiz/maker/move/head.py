# What the new address has besides the pages: their heads, headers, icons, the picture shown with a link, and robots.txt. build.py uses it with --new
import json,os,re,shutil
here=os.path.dirname(os.path.abspath(__file__))
WORDS='Quizzes for people who aren’t in the same room. Play together live, a few minutes a day with people you know, or on your own. Nothing to install.'
# The words under a link that is pasted into a message. A page that isn't here has the first
SAYS={'solo.html':('Play on your own','Ten questions a day, the same for everyone. Play when it suits you and see how the others did.'),'friends.html':('Play with friends','Ready-made games for two people or twenty, each on their own phone.'),
  'any.html':('A quiz to play when you like','Somebody has made a quiz for you. Play it on your own, whenever it suits you.'),'evenings.html':('The results of a quiz','Who won, every question, and what people said.'),'guide.html':('Guide','How to play, make and run a quiz.'),'television.html':('On your television','How to play on a Fire TV, a smart TV or any other.'),
  'quick-players.html':('Playing the quiz: one page','What a player needs to know.'),'quick-quizmasters.html':('Running a quiz: one page','What a quizmaster needs to know.'),'technical.html':('Technical manual','How it all works.'),'privacy.html':('Privacy',WORDS)}
# The pages a search engine may show. Everything else is somebody's quiz, or a way into one
FOUND={'index.html':'','home.html':'','guide.html':'guide.html','television.html':'television.html','quick-players.html':'quick-players.html','quick-quizmasters.html':'quick-quizmasters.html','technical.html':'technical.html'}
esc=lambda t:t.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')
def script(name,me,other,step,since,go):
    "One of the scripts that work between the two addresses, filled in for this one"
    r=lambda n:'\n'.join(l for l in open(os.path.join(here,n),encoding='utf-8').read().split('\n') if not l.strip().startswith('//')).strip()
    until=9e15 if step=='both' else 0 if step=='back' or go else since+90*864e5
    t=r(name).replace('@MINE@',r('mine.js')).replace('@CARRY@',r('carry.js').replace('@MINE@',r('mine.js')) if name=='carry.html' else '')
    for k,v in {'HERE':me['at'],'OTHER':other['at'],'NAME':me['name'],'OTHERNAME':other['name'],'GO':str(go).lower(),'GIVES':str(go or step=='both' and me['at'].startswith('https://coop')).lower(),'MOVED':str(step!='both').lower(),'UNTIL':'%d'%until,'WAIT':os.environ.get('QUIZ_WAIT') or '3000'}.items():t=t.replace(f'@{k}@',v)
    return t
def between(out,me):
    open(os.path.join(out,'moved.json'),'w').write(json.dumps({'at':me['at']}))
def head(n,t,me,step,first,own=True):
    "The start of a page. me: the address its links' words and picture are at. own: that is this address"
    if '<meta charset="utf-8">' not in t:return t
    a,(title,words)=me['at'],SAYS.get(n,('',WORDS));title=f"{me['name']}: {title}" if title else me['name']
    if own and step=='moved' and n in FOUND:t=re.sub(r'<meta name="robots"[^>]*>','',t)
    more=f'<script>{first}</script>\n<meta name="description" content="{esc(words)}"><meta property="og:type" content="website"><meta property="og:site_name" content="{me["name"]}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(words)}"><meta property="og:image" content="{a}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{me["name"]}"><meta name="twitter:card" content="summary_large_image">'
    if own:more+=f'<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="{me["name"]}">'
    if n in FOUND:more+=f'<link rel="canonical" href="{a}{FOUND[n]}">'
    return t.replace('<meta charset="utf-8">','<meta charset="utf-8">'+more,1)
def rest(out,me,old,service,step):
    # Pages to try, where move/new has them, are at /new/. Whatever they don't have of their own is the one that everybody gets (worker.js). Without them an address there goes to the same page of everybody's
    new=os.path.isdir(os.path.join(here,'new'))
    if new:shutil.copytree(os.path.join(here,'new'),os.path.join(out,'new'))
    a=me['at'].rstrip('/');host=a.split('//')[1];o='/'.join(old['at'].split('/')[:3]);s=service.split('//')[1]
    for n in ('icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','share.jpg','404.html'):
        t=open(os.path.join(here,n),'rb').read();open(os.path.join(out,n),'wb').write(t.replace(b'@SITE@',me['name'].encode()) if n.endswith('.html') else t)
    # An address on a home screen opens in the browser, which is where a device keeps what is its own
    json.dump({'name':me['name'],'short_name':me['name'],'id':'/','start_url':'/','scope':'/','display':'browser','background_color':'#1c1420','theme_color':'#1c1420','icons':[{'src':f'/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]},open(os.path.join(out,'manifest.webmanifest'),'w'),ensure_ascii=False)
    open(os.path.join(out,'robots.txt'),'w').write('User-agent: *\n'+''.join(f'Disallow: /{p}\n' for p in ('api/','live/','link/','m/','kept/','up/')))
    # The files of the Fire TV app and of the test app, put beside the old pages by their own workflows
    for n in ('tv.apk','test.apk'):
        apk=os.path.join(here,'../../../quizzes',n)
        if os.path.exists(apk):shutil.copy(apk,out)
    # no-transform: whatever is between here and a browser leaves the pages as they were built
    # 'self' leaves out live links in older Safari, so those are written out
    csp="; ".join(["default-src 'self'","script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:","worker-src 'self' blob:","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' data: https://fonts.gstatic.com https://sotd-playlists.cooperking.workers.dev",f"img-src 'self' data: blob: {service}",f"media-src 'self' data: blob: {service} https://quiz-live.cooperking.workers.dev",
      f"connect-src 'self' blob: data: wss://{host} {service} wss://{s} {o} https://quiz-live.cooperking.workers.dev https://fonts.googleapis.com https://fonts.gstatic.com","frame-src 'self' blob:","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'self'"])
    # The front page is index.html, shown at the bare address. An address from the old folder, or the short one that a television's Downloader is given, goes to its page
    open(os.path.join(out,'_redirects'),'w').write('/ /index.html 200\n'+('/new /new/ 301\n/new/ /new/index.html 200\n' if new else '/new / 302\n/new/ / 302\n/new/* /:splat 302\n')+'/test /test.apk 302\n/tv /tv/ 301\n/tv/ /tv/index.html 200\n/quizzes / 301\n/quizzes/* /:splat 301\n')
    open(os.path.join(here,'names.toml'),'w').write(open(os.path.join(here,'wrangler.toml'),encoding='utf-8').read().replace('[assets]',f'[[routes]]\npattern = "{host}"\ncustom_domain = true\n\n[[routes]]\npattern = "www.{host}"\ncustom_domain = true\n\n[assets]',1))
    hide=lambda p:f'{p}\n  X-Robots-Tag: noindex, nofollow\n'
    open(os.path.join(out,'_headers'),'w').write(f'''/*
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=(), usb=()
  Content-Security-Policy: {csp}
{'' if step=='moved' else '  X-Robots-Tag: noindex, nofollow'+chr(10)}/v/*
  Cache-Control: public, max-age=31536000, immutable
/new/*
  X-Robots-Tag: noindex, nofollow
/new/v/*
  Cache-Control: public, max-age=31536000, immutable
/type-*
  Cache-Control: public, max-age=2592000
'''+''.join(f'{p}\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n' for p in ('/','/tv/','/new/','/*.html'))+'''/carry.html
  Access-Control-Allow-Origin: *
/moved.json
  Access-Control-Allow-Origin: *
'''+(''.join(hide('/'+n) for n in sorted(os.listdir(out)) if n.endswith('.html') and n not in FOUND and n!='404.html')+hide(f'https://*.workers.dev/*') if step=='moved' else ''))
