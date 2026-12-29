# A look at Griffquiz itself, as it is live: python3 look.py [WHERE.JSON]. It only reads. It makes no quiz, signs nobody in and sends nothing
# Both addresses give their pages, with every script and style that they ask for, the same version at both. The service answers, and says that emails get through. The certificates have some time left. Whatever isn't right is asked again twice, some minutes later (WAIT, in seconds), before it counts
import datetime,json,os,re,socket,ssl,sys,time,urllib.error,urllib.parse,urllib.request as U
at=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../where.json');W=json.load(open(at,encoding='utf-8'));WAIT=int(os.environ.get('WAIT','240'));PAGES=['','index.html','home.html','run.html','edit.html','solo.html','any.html','friends.html','privacy.html','television.html','tv/'];LEFT=14
def get(u):
    r=U.urlopen(U.Request(u,headers={'user-agent':'Griffquiz: its own look at itself','cache-control':'no-cache'}),timeout=30);return r.status,r.read().decode('utf-8','replace')
def page(base,p):
    "What is wrong with a page, and the version that it asks its files with"
    try:s,t=get(base+p)
    except urllib.error.HTTPError as e:return f'{base}{p} answers {e.code}',''
    except Exception as e:return f'{base}{p} doesn’t answer: {type(e).__name__}',''
    if s!=200 or len(t)<400:return f'{base}{p} answers {s}, with {len(t)} letters',''
    files=[urllib.parse.urljoin(base+p,f) for f in re.findall(r'<(?:script|link)[^>]*?(?:src|href)="([^"#]+\.(?:js|css)(?:\?[^"]*)?)"',t)]
    for f in files:
        if f in had:continue
        try:
            if len(get(f)[1])>20:had.add(f);continue
            why='is empty'
        except urllib.error.HTTPError as e:why=f'answers {e.code}'
        except Exception as e:why=f'doesn’t answer: {type(e).__name__}'
        return f'{base}{p} needs {f.split("/")[-1].split("?")[0]}, which {why}',''
    v=re.search(r'\?v=(\w+)',t);return '',v[1] if v else ''
def service():
    try:s,t=get(W['service']+'/api/exists?code=ZZZZZ');o=json.loads(t);return '' if 'exists' in o or 'error' in o else f'the service answers something else: {t[:80]}'
    except urllib.error.HTTPError as e:return '' if e.code==429 else f'the service answers {e.code}'
    except ValueError:return'the service answers with something that isn’t its own'
    except Exception as e:return f'the service doesn’t answer: {type(e).__name__}'
def mail():
    "What the service says of its emails. A version without that address says nothing, and nothing is said of it"
    try:
        o=json.loads(get(W['service']+'/api/well')[1])
        o=o if isinstance(o,dict) else {}
        if o.get('mail') is False:return 'Emails don’t get through: nobody can sign in, and John hears nothing. This mail comes from GitHub, and not from Griffquiz'
        return '' if o.get('mail') is True else 'the service doesn’t say whether emails get through'
    except urllib.error.HTTPError as e:return '' if e.code==404 else f'the service was asked whether emails get through, and answers {e.code}'
    except ValueError:return 'the service doesn’t say whether emails get through'
    except Exception:return ''
def certificate(u):
    h=urllib.parse.urlparse(u)
    if h.scheme!='https':return ''
    try:
        with socket.create_connection((h.hostname,443),30) as s,ssl.create_default_context().wrap_socket(s,server_hostname=h.hostname) as t:days=(ssl.cert_time_to_seconds(t.getpeercert()['notAfter'])-time.time())/86400
        return '' if days>LEFT else f'the certificate of {h.hostname} ends in {days:.0f} days, and hasn’t been renewed'
    except Exception as e:return f'no safe connection to {h.hostname}: {type(e).__name__}'
def look():
    out=[];v={}
    for k in('new','old'):
        base=W[k]['at']
        for p in PAGES:
            why,ver=page(base,p);out+=[why] if why else []
            if ver:v.setdefault(ver,[]).append(base+p)
        c=certificate(base);out+=[c] if c else []
    s=service();out+=[s] if s else []
    m='' if s else mail();out+=[m] if m else []
    if len(v)>1:out.append('not the same version everywhere: '+'; '.join(f'{a} at {len(b)} pages, {b[0]} among them' for a,b in v.items()))
    if not v:out.append('no page says which version it is')
    return out,len(had),v
for n in range(3):
    had=set();bad,files,v=look()
    if not bad:break
    print(f'{datetime.datetime.now(datetime.timezone.utc):%H:%M}: '+'; '.join(bad),flush=True)
    if n<2:time.sleep(WAIT)
print('\n'.join('NO  '+x for x in bad) if bad else f'ok  {len(PAGES)*2} pages at both addresses, {files} files, the service and the certificates. Version {next(iter(v))}');sys.exit(bool(bad))
