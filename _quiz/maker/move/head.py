# What the new address has besides the pages: their heads, headers, icons, the picture shown with a link, and robots.txt. build.py uses it with --new
import json,os,re,shutil
here=os.path.dirname(os.path.abspath(__file__))
WORDS='Quizzes for people who aren’t in the same room. Play together live, a few minutes a day as a family, or on your own. Nothing to install.'
# The words under a link that is pasted into a message. A page that isn't here has the first
SAYS={'solo.html':('Play on your own','Ten questions a day, the same for everyone. Play when it suits you and see how the others did.'),'friends.html':('Play with friends','Ready-made games for two people or twenty, each on their own phone.'),
  'any.html':('A quiz to play when you like','Somebody has made a quiz for you. Play it on your own, whenever it suits you.'),'evenings.html':('The results of a quiz','Who won, every question, and what people said.'),'guide.html':('Guide','How to play, make and run a quiz.'),
  'quick-players.html':('Playing the quiz: one page','What a player needs to know.'),'quick-quizmasters.html':('Running a quiz: one page','What a quizmaster needs to know.'),'technical.html':('Technical manual','How it all works.')}
# The pages a search engine may show. Everything else is somebody's quiz, or a way into one
FOUND={'index.html':'','home.html':'','guide.html':'guide.html','quick-players.html':'quick-players.html','quick-quizmasters.html':'quick-quizmasters.html','technical.html':'technical.html'}
esc=lambda t:t.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')
def head(n,t,me,step):
    if '<meta charset="utf-8">' not in t:return t
    a,(title,words)=me['at'],SAYS.get(n,('',WORDS));title=f"{me['name']}: {title}" if title else me['name'];first=open(os.path.join(here,'first.js'),encoding='utf-8').read().split('\n',1)[1].replace('@HERE@',a).strip()
    if step=='moved' and n in FOUND:t=re.sub(r'<meta name="robots"[^>]*>','',t)
    more=f'<script>{first}</script>\n<meta name="description" content="{esc(words)}"><meta property="og:type" content="website"><meta property="og:site_name" content="{me["name"]}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(words)}"><meta property="og:image" content="{a}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{me["name"]}"><meta name="twitter:card" content="summary_large_image">'
    more+=f'<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="{me["name"]}">'
    if n in FOUND:more+=f'<link rel="canonical" href="{a}{FOUND[n]}">'
    return t.replace('<meta charset="utf-8">','<meta charset="utf-8">'+more,1)
def rest(out,me,old,service,step):
    a=me['at'].rstrip('/');host=a.split('//')[1];o='/'.join(old['at'].split('/')[:3]);s=service.split('//')[1]
    for n in ('icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','share.jpg','404.html'):
        t=open(os.path.join(here,n),'rb').read();open(os.path.join(out,n),'wb').write(t.replace(b'@SITE@',me['name'].encode()) if n.endswith('.html') else t)
    # An address on a home screen opens in the browser, which is where a device keeps what is its own
    json.dump({'name':me['name'],'short_name':me['name'],'id':'/','start_url':'/','scope':'/','display':'browser','background_color':'#1c1420','theme_color':'#1c1420','icons':[{'src':f'/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]},open(os.path.join(out,'manifest.webmanifest'),'w'),ensure_ascii=False)
    open(os.path.join(out,'robots.txt'),'w').write('User-agent: *\n'+''.join(f'Disallow: /{p}\n' for p in ('api/','live/','link/','m/','kept/','up/')))
    # The Fire TV app's file, put beside the old pages by its own workflow
    apk=os.path.join(here,'../../../quizzes/tv.apk')
    if os.path.exists(apk):shutil.copy(apk,out)
    # 'self' leaves out live links in older Safari, so those are written out
    csp="; ".join(["default-src 'self'","script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:","worker-src 'self' blob:","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' data: https://fonts.gstatic.com",f"img-src 'self' data: blob: {service}",f"media-src 'self' data: blob: {service} https://quiz-live.cooperking.workers.dev",
      f"connect-src 'self' blob: data: wss://{host} {service} wss://{s} {o} https://quiz-live.cooperking.workers.dev https://fonts.googleapis.com https://fonts.gstatic.com","frame-src 'self' blob:","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'self'"])
    # The front page is index.html, shown at the bare address. An address from the old folder, or the short one that a television's Downloader is given, goes to its page
    open(os.path.join(out,'_redirects'),'w').write('/ /index.html 200\n/tv /tv/ 301\n/tv/ /tv/index.html 200\n/quizzes / 301\n/quizzes/* /:splat 301\n')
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
'''+(''.join(hide('/'+n) for n in sorted(os.listdir(out)) if n.endswith('.html') and n not in FOUND and n!='404.html')+hide(f'https://*.workers.dev/*') if step=='moved' else ''))
