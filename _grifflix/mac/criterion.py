#!/usr/bin/env python3
"""Marks John's Criterion spreadsheet with what's in Grifflix: column E "Yes" for each film in Movies (by its spine number, or
its folder, "Title (Year)"), "No" for one that isn't (so a film taken out is marked again); column F whether its folder's
"Other" holds extras. Grifflix runs it by itself when a film comes in and every six hours (John, 16 Nov 2026: "the criterion
collection google sheet should be updating the section when it's on Grifflix, and the Extras if it's got Extras in Others").

  python3 ~/Grifflix/criterion.py         what it would mark (nothing changes)
  python3 ~/Grifflix/criterion.py go      marks the sheet

The first time: it asks for the spreadsheet's id (the long code in its address, between /d/ and /edit) and keeps it in
~/Grifflix/criterion.json, and it signs in to Google once (open the link it prints, allow, then paste the address the
browser ends on, even though that page doesn't load). Its sign-in and the Google app file (client_secret_….json) stay in
the old scripts folder on the G-Drive. Needs: python3 -m pip install --user google-api-python-client google-auth-oauthlib

(Updated from scripts/criterion.py: John, 12 Nov 2026.)
"""
import json, os, pickle, re, sys, time, unicodedata, urllib.parse

GO = 'go' in sys.argv[1:]
BASE = os.environ.get('GRIFFLIX_MEDIA') or '/Volumes/G-Drive/Grifflix'
MOVIES = os.path.join(BASE, 'Movies')
TV = os.path.join(BASE, 'TV')   # (a series, too: Criterion lists them as titles, Fanny and Alexander's television version, Dekalog: John, 18 Nov 2026,
# "the google spreadsheet Criterion script ... also isn't picking up TV properly")
KEYS = os.path.join(BASE, 'scripts')   # the Google sign-in (token.pickle) and app file, where the old script kept them
CONF = os.path.expanduser('~/Grifflix/criterion.json')
RANGE = 'Criterion Films!A2:F'
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
EXTRA = {'ø': 'o', 'Ø': 'O', 'æ': 'ae', 'Æ': 'AE', 'œ': 'oe', 'Œ': 'OE', 'ß': 'ss', 'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'þ': 'th', 'ð': 'd'}

try:
    from google.oauth2.credentials import Credentials  # noqa: F401
    from google_auth_oauthlib.flow import InstalledAppFlow
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
except ImportError:
    sys.exit('First: python3 -m pip install --user google-api-python-client google-auth-oauthlib')


def key(t):   # letters and numbers only, accents plain, lower case (as the old script matched)
    t = ''.join(EXTRA.get(c, c) for c in t)
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower())


def sheet_id():
    try:
        c = json.load(open(CONF))
    except Exception:
        c = {}
    if not c.get('sheet'):
        v = input('The Criterion spreadsheet’s address (or just its id): ').strip()
        m = re.search(r'/d/([\w-]{20,})', v) or re.match(r'^([\w-]{20,})$', v)
        if not m:
            sys.exit('That isn’t a Google Sheets address.')
        c['sheet'] = m.group(1)
        os.makedirs(os.path.dirname(CONF), exist_ok=True)
        json.dump(c, open(CONF, 'w'))
    return c['sheet']


TOK = os.path.join(KEYS, 'token.pickle')
# (a Google service account, "the robot account", in place of the sign-in when its key is here: it never runs out, so the sheets needn't be
# signed in to again every 7 days while Google won't let the app be published (John, 19 Dec 2026, "yes" to switching to one). Its key is
# pasted on the admin page and kept by the gateway in its own folder, which nothing outside can look in; the sheets shared with its address.)
SVC = os.path.join(os.environ.get('GRIFFLIX_DIR') or os.path.expanduser('~/Library/Application Support/Grifflix'), 'google-service-account.json')


def svc_email():
    try:
        return json.load(open(SVC)).get('client_email') or ''
    except Exception:
        return ''
# (a sign-in begun on the admin page and not yet finished: Google's check of it (its state, and the PKCE code it was asked with), kept
# readable by this account only till the address the browser ended on comes back: John, 5 Dec 2026, Terminal on the new Mac mini not let read
# the G-Drive, "can that be done from ssh", "it's not letting me screenshare")
SIGNIN = os.path.expanduser('~/Grifflix/.criterion-signin.json')


def creds_now():
    """The sign-in kept, brought up to date if it can be; None if there's none, or it needs doing again."""
    creds = None
    if os.path.exists(TOK):
        with open(TOK, 'rb') as f:
            creds = pickle.load(f)
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception as e:   # (Google ends sign-ins it hasn't seen used for a while, or for apps still "in testing" after 7 days)
            print('Google’s sign-in had run out (%s): signing in again.' % str(e)[:80])
            creds = None
    return creds if creds and creds.valid else None


def creds_keep(creds):
    with open(TOK, 'wb') as f:
        pickle.dump(creds, f)


def flow_new():
    """Google's sign-in for the sheet, with the Google app file the old script used."""
    secret = sorted(f for f in os.listdir(KEYS) if f.startswith('client_secret') and f.endswith('.json')) if os.path.isdir(KEYS) else []
    if not secret:
        sys.exit('No client_secret_….json in %s (the Google app file the old script used).' % KEYS)
    flow = InstalledAppFlow.from_client_secrets_file(os.path.join(KEYS, secret[0]), SCOPES)
    flow.redirect_uri = 'http://localhost'
    return flow


def code_of(got):
    return urllib.parse.parse_qs(urllib.parse.urlparse(got).query).get('code', [got])[0]   # (the whole address, or just its code)


def google():
    if os.path.exists(SVC):   # (the robot account: no sign-in)
        from google.oauth2 import service_account
        creds = service_account.Credentials.from_service_account_file(SVC, scopes=SCOPES)
        return build('sheets', 'v4', credentials=creds, cache_discovery=False).spreadsheets()
    creds = creds_now()
    if not creds:
        if not sys.stdin or not sys.stdin.isatty():   # (run by Grifflix itself, with no one to sign in: said, not waited on)
            sys.exit('Google’s sign-in for the sheet needs doing again: on the admin page, Criterion tab, Sign in to Google (or run python3 ~/Grifflix/criterion.py on the Mac mini once).')
        flow = flow_new()
        url, _ = flow.authorization_url(prompt='consent', access_type='offline')
        print('\nOpen this, choose your Google account and allow:\n\n%s\n' % url)
        got = input('Then paste the address the browser ends on (it starts http://localhost, the page won’t load): ').strip()
        flow.fetch_token(code=code_of(got))
        creds = flow.credentials
    creds_keep(creds)
    return build('sheets', 'v4', credentials=creds, cache_discovery=False).spreadsheets()


def signin(step):
    """The sign-in done from the admin page, through the gateway (which reads the G-Drive where it's kept), one JSON line out each time:
    check   whether it's signed in now ({"ok": …});
    url     Google's page to open ({"url": …}), the sign-in begun kept in SIGNIN;
    finish  the address the browser ended on, given on stdin: the sign-in kept ({"ok": true}) or why not ({"error": …})."""
    if step == 'check':
        if os.path.exists(SVC):
            return print(json.dumps({'ok': True, 'svc': svc_email()}))
        creds = creds_now()
        if creds:
            creds_keep(creds)
        return print(json.dumps({'ok': bool(creds)}))
    if step == 'url':
        flow = flow_new()
        url, state = flow.authorization_url(prompt='consent', access_type='offline')
        fd = os.open(SIGNIN + '.new', os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w') as f:
            json.dump({'state': state, 'cv': getattr(flow, 'code_verifier', None), 'at': int(time.time())}, f)
        os.replace(SIGNIN + '.new', SIGNIN)
        return print(json.dumps({'url': url}))
    if step == 'finish':
        got = sys.stdin.read().strip()
        try:
            P = json.load(open(SIGNIN))
        except (OSError, ValueError):
            return print(json.dumps({'error': 'No sign-in begun: press Sign in to Google first.'}))
        if time.time() - (P.get('at') or 0) > 3600:
            return print(json.dumps({'error': 'That sign-in was begun over an hour ago: press Sign in to Google again.'}))
        st = urllib.parse.parse_qs(urllib.parse.urlparse(got).query).get('state', [None])[0]
        if st and st != P.get('state'):
            return print(json.dumps({'error': 'That address is from an earlier go: press Sign in to Google again and use the address that one ends on.'}))
        if 'error=' in got and 'code=' not in got:
            return print(json.dumps({'error': 'Google said no (%s).' % (urllib.parse.parse_qs(urllib.parse.urlparse(got).query).get('error', ['?'])[0])}))
        flow = flow_new()
        if P.get('cv'):
            flow.code_verifier = P['cv']
        try:
            flow.fetch_token(code=code_of(got))
        except Exception as e:
            return print(json.dumps({'error': 'Google wouldn’t take it (%s): press Sign in to Google again.' % str(e)[:120]}))
        creds_keep(flow.credentials)
        try:
            os.remove(SIGNIN)
        except OSError:
            pass
        return print(json.dumps({'ok': True}))


APP = os.environ.get('GRIFFLIX_DIR') or os.path.expanduser('~/Library/Application Support/Grifflix')
TMDB_AT = os.path.expanduser('~/Grifflix/criterion-tmdb.json')   # (each film's TMDB number, found once: title|year -> [id, kind], or [0, when tried])


def tmdb_get(path, **q):
    """TMDB's answer, with the key John gave Grifflix (kept with the Mac's settings)."""
    import ssl, urllib.request
    try:
        k = json.load(open(os.path.join(APP, 'settings.json'))).get('tmdb_key') or ''
    except Exception:
        k = ''
    if not k:
        return None
    h = {'Accept': 'application/json', 'User-Agent': 'Grifflix'}
    if k.startswith('eyJ'):
        h['Authorization'] = 'Bearer ' + k
    else:
        q['api_key'] = k
    u = 'https://api.themoviedb.org/3' + path + '?' + urllib.parse.urlencode(q)
    try:
        import certifi
        ctx = ssl.create_default_context(cafile=certifi.where())
    except Exception:
        ctx = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=30, context=ctx) as r:
                return json.loads(r.read())
        except Exception as e:
            if getattr(e, 'code', 0) == 429:
                import time as t_
                t_.sleep(2 + attempt * 3)
                continue
            if getattr(e, 'code', 0) == 404:
                return None
            raise
    return None


def tmdb_find(title, year):
    """A Criterion film's TMDB page: the film of that title from that year (a year either side), else the series; then wider: the title
    without its "(… version)" or "set" words, any year within five, a near spelling; a box set as TMDB's collection. None if none fits
    (John, 17 Nov 2026: 191 left without a link, box sets, Small Axe's films, a re-release's year)."""
    import difflib
    y = int(year) if re.match(r'^\d{4}$', str(year or '')) else None
    want = key(title)
    KINDS = (('movie', '/search/movie', 'primary_release_year', 'title', 'release_date'), ('tv', '/search/tv', 'first_air_date_year', 'name', 'first_air_date'))
    def look(t, wide):
        w_ = key(t)
        for kind, path, yk, tk, dk in KINDS:
            for yy in ([y, y - 1, y + 1] if y and not wide else [None]):
                q = {'query': t, 'include_adult': 'false'}
                if yy:
                    q[yk] = yy
                res = (tmdb_get(path, **q) or {}).get('results') or []
                for r in res[:10]:
                    ry = int((r.get(dk) or '0')[:4] or 0)
                    names = (key(r.get(tk) or ''), key(r.get('original_' + tk) or ''))
                    near = max(difflib.SequenceMatcher(None, w_, n).ratio() for n in names) if w_ else 0
                    ok_year = not y or not ry or abs(ry - y) <= (5 if wide else 1)
                    if ok_year and (w_ in names or (wide and near >= .9 and y and ry and abs(ry - y) <= 1)):
                        return r['id'], kind
                if not wide and yy == y and y and len(res) == 1 and int((res[0].get(dk) or '0')[:4] or 0) == y:   # (one answer for that title and year)
                    return res[0]['id'], kind
        return None
    hit = look(title, False)
    if hit:
        return hit
    # (a set of one film's versions, "The Complete Mr. Arkadin": the film itself, of its year: John, 11 Dec 2026)
    bare = re.sub(r'(?i)^(the\s+)?complete\s+', '', title).strip()
    if bare != title and len(bare) >= 3:
        hit = look(bare, False)
        if hit:
            return hit
    short = re.sub(r'\s*[\(\[][^)\]]*(version|cut|edition|restored|remastered)[^)\]]*[\)\]]', '', title, flags=re.I).strip()
    hit = look(title, True) or (look(short, True) if short != title else None)
    if hit:
        return hit
    if y:   # (the very title, years apart: a film made one year and shown years later, Criterion giving the year it was made and TMDB the year
        # it came out (The Men Who Tread on the Tiger's Tail, 1945 and 1952; Ivan the Terrible, Part II, 1946 and 1958): only if it's the one
        # film of that title within fifteen years: John, 23 Nov 2026)
        for kind, path, yk, tk, dk in KINDS:
            res = (tmdb_get(path, query=title, include_adult='false') or {}).get('results') or []
            same = [r for r in res[:20] if want in (key(r.get(tk) or ''), key(r.get('original_' + tk) or ''))
                    and int((r.get(dk) or '0')[:4] or 0) and abs(int((r.get(dk) or '0')[:4]) - y) <= 15]
            if len(same) == 1:
                return same[0]['id'], kind
    if not y or re.search(r'\b(trilogy|films|collection|complete|essential|masterpieces|set|cinema project|stories|by)\b', title, re.I):   # (a box set: TMDB's collection of it, close enough)
        res = (tmdb_get('/search/collection', query=re.sub(r'\b(the complete|the essential|films? by|two films|three films|trilogy)\b', '', title, flags=re.I).strip() or title) or {}).get('results') or []
        best = max(res[:8], key=lambda r: difflib.SequenceMatcher(None, want, key(r.get('name') or '')).ratio(), default=None)
        if best and difflib.SequenceMatcher(None, want, key(best.get('name') or '')).ratio() >= .6:
            return best['id'], 'collection'
    return None


def tmdb_links(sid, sheet, rows, go, most=600, retry=False):
    """Column J: each film's TMDB page, a link (John, 17 Nov 2026: "Can my Criterion Releases spreadsheet be updated with the tmdb
    link?"). Only rows without one; each film looked up once (and one TMDB didn't have, again after a month)."""
    import time as t_
    try:
        C = json.load(open(TMDB_AT))
    except Exception:
        C = {}
    head = sheet.values().get(spreadsheetId=sid, range='Criterion Films!J1').execute().get('values', [])
    ups, found, missing, asked = [], 0, 0, 0
    if not head or not head[0] or not str(head[0][0]).strip():
        ups.append({'range': 'Criterion Films!J1', 'values': [['TMDB']]})
    for i, row in enumerate(rows, 2):
        row = row + [''] * (10 - len(row))
        title, year = row[2].strip(), row[3].strip()
        if not title or row[9].strip():
            continue
        k_ = '%s|%s' % (key(title), year)
        c = C.get(k_)
        if c is None or (not c[0] and (retry or t_.time() - (c[1] or 0) > 30 * 86400)):
            if asked >= most:   # (at most so many looked up at once: the rest next time)
                continue
            asked += 1
            try:
                f = tmdb_find(title, year)
            except Exception as e:
                print('  TMDB: %s (%s): %s' % (title, year, str(e)[:80]))
                continue
            C[k_] = [f[0], f[1]] if f else [0, int(t_.time())]
            c = C[k_]
        if c[0]:
            ups.append({'range': 'Criterion Films!J%d' % i, 'values': [['=HYPERLINK("https://www.themoviedb.org/%s/%d", "TMDB")' % (c[1], c[0])]]})
            found += 1
        else:
            missing += 1
    try:
        json.dump(C, open(TMDB_AT, 'w'))
    except OSError:
        pass
    print('TMDB links: %d to add%s.' % (found, ', %d not found on TMDB' % missing if missing else ''))
    if ups and go:
        for n in range(0, len(ups), 500):
            sheet.values().batchUpdate(spreadsheetId=sid, body={'valueInputOption': 'USER_ENTERED', 'data': ups[n:n + 500]}).execute()
        print('Added %d TMDB link(s).' % found)
    return found


XD = ('other', 'others', 'extras', 'featurettes', 'behind the scenes', 'deleted scenes', 'interviews', 'trailers', 'shorts', 'scenes', 'clips')


def has_extras(folder):   # (its "Extras" folder (once "Other", Plex's name), or another the media server knows, holding anything but notes)
    for n in os.listdir(folder):
        if n.lower() in XD and os.path.isdir(os.path.join(folder, n)):
            for d, dirs, files in os.walk(os.path.join(folder, n)):
                if any(not x.startswith('.') and not x.endswith('.txt') for x in files):
                    return True
    return False


def mark(sid, sheet, go):
    """Columns E and F of every row brought up to date: E "Yes" when the film is in Grifflix (by its spine number, as
    criterion-covers.py found it, or by its folder's name), F "Yes" when it has extras in "Other". Only what's changed is written.
    Returns the number of rows changed."""
    folders = {}
    for root in (MOVIES, TV):
        if os.path.isdir(root):
            for f in os.scandir(root):
                if f.is_dir() and not f.name.startswith('.'):
                    folders.setdefault(key(f.name), f.path)
                    # (and without the TMDB or IMDb number a folder may carry: "The Beast (2023) [tmdbid-914206]")
                    folders.setdefault(key(re.sub(r'\s*\[(?:tmdbid|imdbid|tvdbid)-[^\]]*\]', '', f.name)), f.path)
    # (and the films as the site has them: a film whose folder isn't named as Criterion names it ("Totally Fucked Up", "Madadayo - Il
    # compleanno"), found by its spine or by the media server's title and year; and each box set's films, by the set's spine: John, 6 Dec
    # 2026, "The criterion sheet hasn't been updated for box sets or for recent films")
    I = site_items()
    lib_sp, lib_t, sets, smiss = {}, {}, {}, {}
    plain = lambda t: re.sub(r'^(the|a|an)(?=[a-z0-9])', '', key(t))
    for v in I.values():
        if not isinstance(v, dict) or v.get('type') not in ('movie', 'series') or v.get('extra'):
            continue
        if str(v.get('spine') or '').isdigit():
            lib_sp.setdefault(str(v['spine']), []).append(v)
        for t_ in {key(v.get('name') or ''), plain(v.get('name') or '')}:
            if t_:
                lib_t.setdefault(t_, []).append(v)
        names_ = v.get('cset') or []
        for n_, sp_ in enumerate(v.get('csetsp') or []):
            if str(sp_).isdigit():
                st_ = sets.setdefault(str(sp_), {'films': [], 'names': set()})
                st_['films'].append(v)
                if n_ < len(names_):
                    st_['names'].add(names_[n_])
        for nm_, ms_ in (v.get('csetmiss') or {}).items():
            if isinstance(ms_, list):
                smiss[nm_] = ms_
    by_spine = {}
    sp_ = {}
    for fn in ('criterion-spines.json', 'criterion-spines-own.json'):   # (the hand-set ones over the matched)
        try:
            sp_.update(json.load(open(os.path.expanduser('~/Grifflix/' + fn))))
        except Exception:
            pass
    for fo, sp in sp_.items():
        for root in (MOVIES, TV):
            if os.path.isdir(os.path.join(root, fo)):
                by_spine.setdefault(str(sp), []).append(os.path.join(root, fo))
    rows = sheet.values().get(spreadsheetId=sid, range=RANGE).execute().get('values', [])
    try:   # (column J: TMDB's page for each film)
        rj = sheet.values().get(spreadsheetId=sid, range='Criterion Films!A2:J').execute().get('values', [])
        tmdb_links(sid, sheet, rj, go)
    except Exception as e:
        print('TMDB links: not added (%s)' % str(e)[:120])
    updates, have, extras, changed = [], 0, 0, []
    for i, row in enumerate(rows, 2):
        row = row + [''] * (6 - len(row))
        spine, title, year = row[0].strip(), row[2].strip(), row[3].strip()
        if not title:
            continue
        found = list(by_spine.get(spine, [])) if re.match(r'^\d+$', spine) else []
        if not found:
            folder = folders.get(key('%s (%s)' % (title, year)))
            if not folder and re.match(r'^\d{4}$', year):   # (a folder a year out: release dates differ between sources)
                folder = next((folders.get(key('%s (%d)' % (title, int(year) + d))) for d in (1, -1) if folders.get(key('%s (%d)' % (title, int(year) + d)))), None)
            found = [folder] if folder else []
        e = 'Yes' if found else 'No'
        f = 'Yes' if any(has_extras(fo) or any(has_extras(os.path.join(fo, x)) for x in os.listdir(fo) if re.match(r'^(season|series)\b', x, re.I) and os.path.isdir(os.path.join(fo, x))) for fo in found) else 'No'
        if not found and spine in sets and not lib_sp.get(spine):   # (a box set's own row: its films here, by the set's spine)
            fs_ = sets[spine]['films']
            miss_ = next((smiss[n_] for n_ in sets[spine]['names'] if n_ in smiss), None)
            e = 'Yes' if not miss_ else '%d of %d' % (len(fs_), len(fs_) + len(miss_))
            f = 'Yes' if any(v.get('extras') for v in fs_) else 'No'
            found = [None]
        elif not found:   # (a film here whose folder is named otherwise: by its spine, or by the media server's title and a year either way)
            y_ = int(year) if re.match(r'^\d{4}$', year) else 0
            hit = (lib_sp.get(spine) if re.match(r'^\d+$', spine) else None) or \
                [v for v in lib_t.get(key(title), []) + lib_t.get(plain(title), []) if not y_ or abs(int(v.get('year') or 0) - y_) <= 1]
            if hit:
                e, f, found = 'Yes', ('Yes' if any(v.get('extras') for v in hit) or row[5].strip() == 'Yes' else 'No'), [None]
        have += bool(found); extras += f == 'Yes'
        if (row[4].strip(), row[5].strip()) != (e, f):   # (only what's changed)
            updates.append({'range': 'Criterion Films!E%d:F%d' % (i, i), 'values': [[e, f]]})
            changed.append('%s (%s): %s%s' % (title, year, ('in Grifflix' if e == 'Yes' else e + ' of its films in Grifflix') if found else 'not in Grifflix', ', with extras' if f == 'Yes' else ''))
    print('%d Criterion films on the sheet; %d in Grifflix, %d of them with extras.' % (len(rows), have, extras))
    for c in changed[:60]:
        print('  ' + c)
    if len(changed) > 60:
        print('  … and %d more' % (len(changed) - 60))
    if not updates:
        print('The sheet is up to date.')
        return 0
    if not go:
        print('\n%d row(s) would change: run with go to mark them.' % len(updates))
        return 0
    r = sheet.values().batchUpdate(spreadsheetId=sid, body={'valueInputOption': 'RAW', 'data': updates}).execute()
    print('\nMarked %d row(s) (%d cells).' % (len(updates), r.get('totalUpdatedCells', 0)))
    return len(updates)


def missing_sheet(rows_file):
    """python3 criterion.py missing <rows.json>: the box set films not in Grifflix put in a Google Sheet of their own, made the first time
    and brought up to date after (John, 18 Nov 2026: "can it actually create or update a google sheet that I open"). Prints its address."""
    rows = json.load(open(rows_file))
    try:
        c = json.load(open(CONF))
    except Exception:
        c = {}
    sheet = google()
    sid = c.get('missing_sheet')
    if sid:
        try:
            sheet.get(spreadsheetId=sid, fields='spreadsheetId').execute()
        except Exception:
            sid = None   # (deleted in Drive: a new one)
    if not sid:
        r = sheet.create(body={'properties': {'title': 'Grifflix: Criterion box set films not in Grifflix'},
                               'sheets': [{'properties': {'title': 'Missing', 'gridProperties': {'frozenRowCount': 1}}}]}).execute()
        sid = r['spreadsheetId']
        c['missing_sheet'] = sid
        json.dump(c, open(CONF, 'w'))
    sheet.values().clear(spreadsheetId=sid, range='Missing!A:Z').execute()
    sheet.values().update(spreadsheetId=sid, range='Missing!A1', valueInputOption='USER_ENTERED',
                          body={'values': [['Box set', 'Set spine', 'Film', 'Year', 'Spine', 'Criterion page']] + rows}).execute()
    print(json.dumps({'url': 'https://docs.google.com/spreadsheets/d/%s/edit' % sid, 'rows': len(rows)}))


BFI_SHEET = '1XliBmRB9aivYkfQ48H0faAVJZb1-PxFhNVoxH21YVtQ'   # (John's BFI Player spreadsheet, as the admin page's BFI tab opens it)
BFI_TABS = ('Subscription', 'Rentals')
BFI_VALS = ('', 'Film', 'Intro only', 'Film and intro')


def site_items():
    """The library as the site has it ({id: item}): every film with its extras, its spine number and its box sets; the Mac's own last reading
    if the site can't be reached."""
    import ssl, urllib.request
    try:
        import certifi
        ctx = ssl.create_default_context(cafile=certifi.where())
    except Exception:
        ctx = None
    try:
        return json.loads(urllib.request.urlopen(urllib.request.Request('https://cooperking.github.io/grifflix/data/library.json', headers={'User-Agent': 'Grifflix'}),
                                                 timeout=120, context=ctx).read()).get('items') or {}
    except Exception as e:
        print('(the site’s library not read: %s; the Mac’s own reading used)' % str(e)[:80])
    try:
        X = json.load(open(os.path.join(APP, 'export-cache.json')))
    except (OSError, ValueError):
        return {}
    return {k: (v['o'] if isinstance(v, dict) and isinstance(v.get('o'), dict) else v) for k, v in (X.get('items') or {}).items()}


def bfi_mark(sheet, go):
    """John's BFI spreadsheet's In Grifflix column (E) on its Subscription and Rentals tabs kept up to date as films come in: Film where the
    film is in Grifflix, Intro only where its Mark Kermode introduction is (waiting in BFI Kermode) but not the film, Film and intro for both
    (John, 5 Dec 2026, "It should update automatically when films are added"). A row is the film whose BFI picture is kept for its BFI Player
    page, else the film of its title, a year either way (The Devils is BFI Player's 1972, Grifflix's 1971), from the library as the site has
    it. It only ever adds to what a row
    says: those matched by hand when the column was made (BFI Player's titles not Grifflix's: Hidden, Ginger Rosa, Napoleon Pt 1) are kept."""
    import ssl, urllib.request
    try:
        import certifi
        ctx = ssl.create_default_context(cafile=certifi.where())
    except Exception:
        ctx = None
    site = lambda p: json.loads(urllib.request.urlopen(urllib.request.Request('https://cooperking.github.io/grifflix/' + p, headers={'User-Agent': 'Grifflix'}),
                                                       timeout=120, context=ctx).read())
    # (the library as the site has it: every film with its extras, those in its Extras folder too, which the Mac's own last reading doesn't
    # keep (Evil Does Not Exist's introduction, put there 30 Nov 2026, wasn't seen); that reading only if the site can't be reached)
    I = site_items()
    if not I:
        sys.exit('No reading of the library here either.')
    films = {}
    for k, v in I.items():
        if isinstance(v, dict) and v.get('type') == 'movie' and not v.get('extra'):   # (a series only by its BFI page: Scenes from a Marriage on
            # BFI Player is the film of 1974, Grifflix's the series of 1973)
            films.setdefault(key(v.get('name') or ''), []).append((int(v.get('year') or 0), k))
    kerm = {v['of'] for v in I.values() if isinstance(v, dict) and v.get('extra') and v.get('of') and re.search(r'(?i)kermode', str(v.get('name') or ''))}
    pages = {}
    try:   # (the BFI Player page of each BFI film, by the film's number, as the site keeps its picture)
        pages = {str(pg).rstrip('/'): k for k, pg in (site('img/bfi/index.json').get('have') or {}).items() if k in I}
    except Exception as e:
        print('(the BFI pictures’ pages not read: %s; by title only)' % str(e)[:80])
    wait = {}
    try:   # (the introductions waiting in BFI Kermode, by their films' titles and years)
        S = json.load(open(os.path.expanduser('~/Grifflix/bfi.json')))
    except (OSError, ValueError):
        S = {}
    for v in (S.get('files') or {}).values():
        if isinstance(v, dict) and not v.get('broken'):
            for t, y in ((v.get('title'), v.get('year')), ((v.get('tmdb') or {}).get('title'), (v.get('tmdb') or {}).get('year'))):
                if t:
                    wait.setdefault(key(str(t)), []).append(int(y or 0) if str(y or '').isdigit() else 0)
    near = lambda a, b: not a or not b or abs(a - b) <= 1
    total = []
    for tab in BFI_TABS:
        head = (sheet.values().get(spreadsheetId=BFI_SHEET, range="'%s'!A1:H1" % tab).execute().get('values') or [[]])[0]
        if len(head) < 8 or head[4] != 'In Grifflix' or 'page' not in head[7].lower():   # (its columns moved: left alone, not marked wrong)
            print('%s: its columns aren’t as they were (In Grifflix in E, the BFI Player page in H): left alone.' % tab)
            continue
        rows = sheet.values().get(spreadsheetId=BFI_SHEET, range="'%s'!A2:H" % tab).execute().get('values') or []
        out = []
        for i, r in enumerate(rows, 2):
            r = list(r) + [''] * (8 - len(r))
            t, y, cur = r[0], int(r[1]) if str(r[1]).isdigit() else 0, r[4]
            if not t or cur not in BFI_VALS:
                continue
            fid = pages.get(r[7].strip().rstrip('/'))
            if not fid:
                c = [k for yy, k in films.get(key(t)) or [] if near(yy, y)]
                fid = c[0] if c else None
            intro = (fid in kerm) if fid else False
            intro = intro or any(near(yy, y) for yy in wait.get(key(t)) or [])
            f_ = bool(fid) or cur in ('Film', 'Film and intro')
            i_ = intro or cur in ('Intro only', 'Film and intro')
            new = 'Film and intro' if f_ and i_ else 'Film' if f_ else 'Intro only' if i_ else ''
            if new != cur:
                out.append(("'%s'!E%d" % (tab, i), new, '%s (%s): %s' % (t, r[1], new)))
        if out and go:
            sheet.values().batchUpdate(spreadsheetId=BFI_SHEET, body={'valueInputOption': 'RAW', 'data': [{'range': a, 'values': [[b]]} for a, b, _ in out]}).execute()
        total += [(tab, x[2]) for x in out]
    for tab, what in total[:60]:
        print('  %s: %s' % (tab, what))
    if len(total) > 60:
        print('  … and %d more' % (len(total) - 60))
    print('BFI sheet: %s %d row(s).' % ('Marked' if go else 'Would mark', len(total)) if total else 'BFI sheet: nothing to mark.')


BFI_MAP_TABS = {'subscription': 'Subscription', 'rentals': 'Rentals', 'free': 'Free', 'festival': 'Festival'}   # (each section's films; every
# section's collections on Collections)
BFI_MAP_ORDER = ('Subscription', 'Rentals', 'Festival', 'Collections', 'Free')   # (new pages' titles looked up in this order, as many as one go takes)
BFI_GONE = 'Gone from BFI Player'
BFI_MAP_MOST = 400   # (new pages read for their titles in one go, a second apart: the rest the next week)


def bfi_ctx():
    import ssl
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return None


def bfi_get(u, ctx, timeout=120):
    import urllib.request
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Grifflix)'}), timeout=timeout, context=ctx).read().decode('utf-8', 'replace')


def bfi_sitemap(ctx):
    """BFI Player's site map, as it gives it to search engines: {page: (tab, section, last changed 'YYYY-MM-DD' or '')} for every film and
    collection. Every part of it or nothing (an error stops it), so nothing is marked gone from half a map."""
    import html as H
    idx = bfi_get('https://player.bfi.org.uk/sitemap.xml', ctx)
    parts = [H.unescape(p) for p in re.findall(r'<loc>\s*(https://player\.bfi\.org\.uk/sitemap\.xml\?page=\d+)\s*</loc>', idx)]
    out = {}
    for n, p in enumerate(parts or [None]):
        t = idx if p is None else bfi_get(p, ctx)
        for u in re.findall(r'<url>(.*?)</url>', t, re.S):
            m = re.search(r'<loc>\s*(https://player\.bfi\.org\.uk/([a-z-]+)/(film|collection)/[^<\s]+?)/?\s*</loc>', u)
            if not m:
                continue
            tab = 'Collections' if m.group(3) == 'collection' else BFI_MAP_TABS.get(m.group(2))
            if tab:
                lm = re.search(r'<lastmod>\s*(\d{4}-\d\d-\d\d)', u)
                out[H.unescape(m.group(1))] = (tab, m.group(2), lm.group(1) if lm else '')
        if p is not None and n + 1 < len(parts):
            time.sleep(1)
    return out


def bfi_title(u, ctx):
    """A BFI Player page's own title (its heading), or '' if it couldn't be read."""
    import html as H
    try:
        t = bfi_get(u, ctx, 60)
    except Exception:
        return ''
    m = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S)
    name = re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', m.group(1)))).strip() if m else ''
    if not name:
        m = re.search(r'property="og:title"\s+content="([^"]*)"', t)
        name = re.sub(r'^Watch\s+|\s+-\s+BFI Player$', '', H.unescape(m.group(1)).strip()) if m else ''
    return name[:300]


BFI_KERMODE = 'https://player.bfi.org.uk/subscription/kermode-introduces'


def bfi_kermode_list(ctx):
    """The films BFI Player lists under Kermode introduces: their pages."""
    t = bfi_get(BFI_KERMODE, ctx)
    return set('https://player.bfi.org.uk' + h.rstrip('/') for h in re.findall(r'href="(/subscription/film/[^"?#]+)"', t))


def bfi_kermode_video(u, ctx):
    """The link to Mark Kermode's introduction on a film's BFI Player page (its Kermode button's video, in BFI Player's own video
    player, as the sheet's other introductions are linked); '' if the page hasn't one, None if it couldn't be read."""
    try:
        t = bfi_get(u, ctx, 60)
    except Exception:
        return None
    m = re.search(r'<button[^>]*data-bundle="kermode"[^>]*>', t)
    vid = re.search(r'data-video-id="(\d+)"', m.group(0)) if m else None
    ac = re.search(r'data[_-]ac="(\d+)"', m.group(0)) if m else None
    if not vid or not ac:
        return ''
    pl = re.search(r'players\.brightcove\.net/%s/(\w+?_default)' % ac.group(1), t)
    return 'https://players.brightcove.net/%s/%s/index.html?videoId=%s' % (ac.group(1), pl.group(1) if pl else 'hndK61Wvr_default', vid.group(1))


BFI_KSEEN = os.path.expanduser('~/Grifflix/bfi-kermode-seen.json')   # (each Subscription page read for a Kermode button: page -> its site map date then)
BFI_KMOST = 1300   # (pages read in one go, 1 s apart: the first go reads every unmarked film's page once, about 40 minutes)


def bfi_kname(t):
    """A title to match a film's old row by: lower case, its '(year)' and punctuation gone."""
    return re.sub(r'[^a-z0-9]+', '', re.sub(r'\s*\(\d{4}\)\s*$', '', str(t or '')).lower())


def bfi_kermode(sheet, go, SM, ctx, today):
    """Subscription's Kermode and Video columns for films with Mark Kermode's introduction on BFI Player that the sheet hasn't marked (John,
    20 Dec 2026, "why hasn't the bfi player link been added for Kermode in the site map", Super Nature's). Every unmarked film's page is read
    once for its Kermode button, and again whenever BFI Player's site map says its page changed: Kermode introduces lists only some of them
    (The Night Porter, Crimes of the Future and Benediction have theirs only on their own pages). Video is "BFI Player" linked to the
    introduction, as the rows marked before. Kermode is a date where one is known: an old row's for the same film (BFI Player moved The Night
    Porter to a new page), or, for one Kermode introduces lists whose page changed in the last month, that day; otherwise "Yes" (the date its
    video went up is on BFI's video service, which answers only BFI Player's own pages). Only rows with both empty, and not gone.
    (marked, pages read, pages left for next time)."""
    tab = 'Subscription'
    try:
        K = bfi_kermode_list(ctx)
    except Exception as e:
        print('Kermode introduces: not read (%s): films’ own pages read only.' % str(e)[:120])
        K = set()
    if K and len(K) < 30:
        print('Kermode introduces: only %d films read of it: films’ own pages read only.' % len(K))
        K = set()
    meta = sheet.get(spreadsheetId=BFI_SHEET, fields='sheets(properties(sheetId,title))').execute()
    sid = next((x['properties']['sheetId'] for x in meta.get('sheets') or [] if x['properties']['title'] == tab), None)
    rows = sheet.values().get(spreadsheetId=BFI_SHEET, range="'%s'!A1:Z" % tab, valueRenderOption='UNFORMATTED_VALUE').execute().get('values') or []
    head = [str(h).strip() for h in (rows[0] if rows else [])]
    if sid is None or any(h not in head for h in ('Film', 'Kermode', 'Video', 'BFI Player page')):
        print('Kermode introduces: %s’s columns aren’t as they were: left alone.' % tab)
        return 0, 0, 0
    ci = {h: head.index(h) for h in ('Film', 'Year', 'Kermode', 'Video', 'BFI Player page', BFI_GONE) if h in head}
    cell = lambda r, h: r[ci[h]] if h in ci and len(r) > ci[h] else ''
    empty = lambda v: v in ('', None)
    try:
        seen = json.load(open(BFI_KSEEN))
    except Exception:
        seen = {}
    old = {}   # (a gone row's Kermode, by its title: [(year, Kermode)])
    for r in rows[1:]:
        if not empty(cell(r, BFI_GONE)) and not empty(cell(r, 'Kermode')):
            old.setdefault(bfi_kname(cell(r, 'Film')), []).append((cell(r, 'Year'), cell(r, 'Kermode')))
    todo = []
    for n, r in enumerate(rows[1:], 2):
        u = str(cell(r, 'BFI Player page') or '').strip().rstrip('/')
        if not u.startswith('https://player.bfi.org.uk/') or not empty(cell(r, BFI_GONE)) or not empty(cell(r, 'Kermode')) or not empty(cell(r, 'Video')):
            continue
        lm = SM[u][2] if u in SM else ''
        if u in K or seen.get(u) != lm:
            todo.append((u not in K, n, u, cell(r, 'Film'), cell(r, 'Year'), lm))
    todo.sort()   # (those Kermode introduces lists first, then down the sheet)

    def kday(name, year, onlist, lm):
        for y, k in old.get(bfi_kname(name), []):
            try:
                if abs(int(y) - int(year)) <= 1:
                    return k
            except (TypeError, ValueError):
                if str(y) == str(year):
                    return k
        d = bfi_serial(lm) if lm else None
        if onlist and d and today - d <= 31:
            return d
        return 'Yes'

    reqs, done, read = [], 0, 0

    def flush():
        if go and reqs:
            sheet.batchUpdate(spreadsheetId=BFI_SHEET, body={'requests': list(reqs)}).execute()
        del reqs[:]
        if go:
            tmp = BFI_KSEEN + '.tmp'
            with open(tmp, 'w') as f:
                json.dump(seen, f)
            os.replace(tmp, BFI_KSEEN)

    for nk, n, u, name, year, lm in todo[:BFI_KMOST]:
        if not go:
            print('  Kermode: %s: its page would be read' % name)
            continue
        link = bfi_kermode_video(u, ctx)
        time.sleep(1)
        if link is None:
            continue   # (not read just now: next time)
        read += 1
        seen[u] = lm
        if link:
            day = kday(name, year, not nk, lm)
            v = {'userEnteredValue': {'numberValue': day}, 'userEnteredFormat': {'numberFormat': {'type': 'DATE', 'pattern': 'd mmm yyyy'}}} \
                if isinstance(day, (int, float)) else {'userEnteredValue': {'stringValue': str(day)}}
            reqs.append({'updateCells': {'start': {'sheetId': sid, 'rowIndex': n - 1, 'columnIndex': ci['Kermode']},
                                         'rows': [{'values': [v]}], 'fields': 'userEnteredValue' + (',userEnteredFormat.numberFormat' if 'userEnteredFormat' in v else '')}})
            reqs.append({'updateCells': {'start': {'sheetId': sid, 'rowIndex': n - 1, 'columnIndex': ci['Video']},
                                         'rows': [{'values': [{'userEnteredValue': {'formulaValue': '=HYPERLINK("%s","BFI Player")' % link}}]}], 'fields': 'userEnteredValue'}})
            done += 1
            print('  Kermode: %s (%s): its introduction linked, %s' % (name, year, 'dated' if isinstance(day, (int, float)) else str(day)))
        if read % 100 == 0 or len(reqs) >= 80:
            flush()
    flush()
    left = max(0, len(todo) - BFI_KMOST)
    print('  Kermode: %d pages read%s' % (read, ', %d more next time' % left if left else ''))
    return done, read, left


def bfi_serial(day):
    """'YYYY-MM-DD' as the sheet keeps a date: days since 30 Dec 1899."""
    import datetime
    try:
        return (datetime.date(*map(int, day.split('-'))) - datetime.date(1899, 12, 30)).days
    except Exception:
        return None


def bfi_map(sheet, go):
    """John's BFI Player site map sheet brought up to date from BFI Player's own site map, every week (John, 19 Dec 2026, "yes" to "make the
    Mac mini re-read BFI Player's site map every week, adding new films to the sheet and marking ones that have gone"): a page new to the map
    added at the top of its tab (its title from the page itself, linked, its year from its address, when it last changed); one no longer in
    the map given the day it went in Gone from BFI Player (a column of its own at the end), cleared if it comes back; each page's Page last
    changed kept to the map's. Nothing else in a row is touched (In Grifflix is bfi_mark's; the rest as it was made). A tab whose columns have
    moved is left alone, and none is marked gone if the map has far fewer of its pages than the tab (half a map read)."""
    import datetime
    ctx = bfi_ctx()
    SM = bfi_sitemap(ctx)
    if len(SM) < 1000:
        sys.exit('BFI site map: only %d pages read of it: nothing changed.' % len(SM))
    meta = sheet.get(spreadsheetId=BFI_SHEET, fields='sheets(properties(sheetId,title,gridProperties),basicFilter)').execute()
    tabs = {s['properties']['title']: s for s in meta.get('sheets') or []}
    today = bfi_serial(datetime.date.today().isoformat())
    budget = [BFI_MAP_MOST]
    plan, report = [], {'new': 0, 'gone': 0, 'back': 0, 'dates': 0, 'tabs': {}, 'later': 0, 'pages': len(SM)}
    for tab in BFI_MAP_ORDER:
        S = tabs.get(tab)
        if not S:
            print('%s: not in the sheet: left alone.' % tab)
            continue
        rows = sheet.values().get(spreadsheetId=BFI_SHEET, range="'%s'!A1:Z" % tab, valueRenderOption='UNFORMATTED_VALUE').execute().get('values') or []
        head = [str(h).strip() for h in (rows[0] if rows else [])]
        need = ['BFI Player page', 'Page last changed'] + (['Section', 'Collection'] if tab == 'Collections' else ['Film', 'Year'])
        if any(h not in head for h in need):
            print('%s: its columns aren’t as they were (%s): left alone.' % (tab, ', '.join(h for h in need if h not in head)))
            continue
        ci = {h: head.index(h) for h in need}
        cell = lambda r, h: r[ci[h]] if len(r) > ci[h] else ''
        gi = head.index(BFI_GONE) if BFI_GONE in head else None
        want = {u: v for u, v in SM.items() if v[0] == tab}
        have = {}
        for n, r in enumerate(rows[1:], 2):
            u = str(cell(r, 'BFI Player page') or '').strip().rstrip('/')
            if u.startswith('https://player.bfi.org.uk/'):
                have[u] = (n, r)
        whole = len(want) >= .8 * len(have)
        if not whole:
            print('%s: the map has only %d of its %d pages: none marked gone this time.' % (tab, len(want), len(have)))
        p = {'tab': tab, 'sid': S['properties']['sheetId'], 'cols': S['properties']['gridProperties']['columnCount'], 'head': head, 'ci': ci, 'gi': gi,
             'filter': S.get('basicFilter'), 'vals': [], 'new': [], 'rows': len(rows)}
        col = lambda i: (chr(65 + i) if i < 26 else 'A' + chr(65 + i - 26))
        dates = gone = back = 0
        for u, (n, r) in have.items():
            if u in want:
                d = bfi_serial(want[u][2]) if want[u][2] else None
                if d and cell(r, 'Page last changed') != d:
                    p['vals'].append(("'%s'!%s%d" % (tab, col(ci['Page last changed']), n), d)); dates += 1
                if gi is not None and len(r) > gi and r[gi] not in ('', None):
                    p['vals'].append(('GONE', n, '')); back += 1
            elif whole and not (gi is not None and len(r) > gi and r[gi] not in ('', None)):
                p['vals'].append(('GONE', n, today)); gone += 1
        new = sorted((u for u in want if u not in have), key=lambda u: want[u][2], reverse=True)
        for u in new:
            if budget[0] <= 0:
                report['later'] += 1
                continue
            budget[0] -= 1
            name = bfi_title(u, ctx) if go else '(its title, read from its page)'
            time.sleep(1 if go else 0)
            if not name:
                report['later'] += 1   # (its page not read just now: added next time)
                continue
            y = re.search(r'-((?:18|19|20)\d\d)(?:-online)?$', u)
            p['new'].append({'u': u, 'name': name, 'year': int(y.group(1)) if y else None, 'day': bfi_serial(want[u][2]) if want[u][2] else None,
                             'section': want[u][1].capitalize()})
        report['tabs'][tab] = {'new': len(p['new']), 'gone': gone, 'back': back, 'dates': dates}
        report['new'] += len(p['new']); report['gone'] += gone; report['back'] += back; report['dates'] += dates
        for x in p['new'][:20]:
            print('  %s: new: %s%s' % (tab, x['name'], ' (%s)' % x['year'] if x['year'] else ''))
        if len(p['new']) > 20:
            print('  %s: … and %d more new' % (tab, len(p['new']) - 20))
        for v in p['vals']:
            if v[0] == 'GONE':
                r = rows[v[1] - 1]
                print('  %s: %s: %s' % (tab, 'gone' if v[2] else 'back', cell(r, 'Collection' if tab == 'Collections' else 'Film')))
        plan.append(p)
    if go:
        for p in plan:
            bfi_map_write(sheet, p, today)
    report['kermode'], report['kread'], report['kleft'] = bfi_kermode(sheet, go, SM, ctx, today)   # (after the new rows are in, so theirs are marked too)
    report['kv'] = 2   # (films' own pages read too, 20 Dec 2026)
    print('BFI site map: %s %d new, %d gone, %d back, %d pages’ dates changed, %d Kermode introductions linked%s.' % ('' if go else 'would be', report['new'], report['gone'],
          report['back'], report['dates'], report['kermode'], ' (%d more new next time)' % report['later'] if report['later'] else ''))
    print(json.dumps({'bfimap': report}))


def bfi_map_write(sheet, p, today):
    """One tab's changes: its Gone from BFI Player column made if it hasn't one (dated, dark red, inside its filter), the dates and gone marks
    written, then the new pages put in at its top (the rows inserted inside its filter and colours, so they're its own)."""
    tab, sid, head, ci = p['tab'], p['sid'], list(p['head']), p['ci']
    gi = p['gi']
    want_gone = any(v[0] == 'GONE' for v in p['vals'])
    reqs = []
    if gi is None and want_gone:
        gi = len(head)
        if gi >= p['cols']:
            reqs.append({'appendDimension': {'sheetId': sid, 'dimension': 'COLUMNS', 'length': 1}})
        reqs.append({'copyPaste': {'source': {'sheetId': sid, 'startRowIndex': 0, 'endRowIndex': 1, 'startColumnIndex': gi - 1, 'endColumnIndex': gi},
                                   'destination': {'sheetId': sid, 'startRowIndex': 0, 'endRowIndex': 1, 'startColumnIndex': gi, 'endColumnIndex': gi + 1}, 'pasteType': 'PASTE_FORMAT'}})
        reqs.append({'updateCells': {'start': {'sheetId': sid, 'rowIndex': 0, 'columnIndex': gi}, 'rows': [{'values': [{'userEnteredValue': {'stringValue': BFI_GONE}}]}],
                                     'fields': 'userEnteredValue'}})
        reqs.append({'repeatCell': {'range': {'sheetId': sid, 'startRowIndex': 1, 'startColumnIndex': gi, 'endColumnIndex': gi + 1},
                                    'cell': {'userEnteredFormat': {'numberFormat': {'type': 'DATE', 'pattern': 'd mmm yyyy'},
                                                                   'textFormat': {'foregroundColor': {'red': .6, 'green': .1, 'blue': .1}, 'bold': True}}},
                                    'fields': 'userEnteredFormat.numberFormat,userEnteredFormat.textFormat.foregroundColor,userEnteredFormat.textFormat.bold'}})
        head.append(BFI_GONE)
    if reqs:
        sheet.batchUpdate(spreadsheetId=BFI_SHEET, body={'requests': reqs}).execute()
    data = []
    for v in p['vals']:
        if v[0] == 'GONE':
            c = chr(65 + gi) if gi < 26 else 'A' + chr(65 + gi - 26)
            data.append({'range': "'%s'!%s%d" % (tab, c, v[1]), 'values': [[v[2]]]})
        else:
            data.append({'range': v[0], 'values': [[v[1]]]})
    for i in range(0, len(data), 2000):
        sheet.values().batchUpdate(spreadsheetId=BFI_SHEET, body={'valueInputOption': 'RAW', 'data': data[i:i + 2000]}).execute()
    n = len(p['new'])
    last = []
    F = p.get('filter')
    if reqs and F and (F.get('range') or {}).get('endColumnIndex', 0) == gi:
        # (the tab's filter taken on to the new column, last of all and without its sort, which would sort the rows again: its row
        # numbers are the ones read, and the new rows stay at the top)
        rg = dict(F['range'], endColumnIndex=gi + 1)
        if 'endRowIndex' in rg:
            rg['endRowIndex'] += n
        nf = {'range': rg}
        if F.get('filterSpecs'):
            nf['filterSpecs'] = F['filterSpecs']
        last.append({'setBasicFilter': {'filter': nf}})
    if p['new']:
        rows = []
        for x in p['new']:
            cells = [{} for _ in head]
            link = {'textFormat': {'link': {'uri': x['u']}}}
            cells[ci['BFI Player page']] = {'userEnteredValue': {'stringValue': x['u']}, 'userEnteredFormat': link}
            if x['day']:
                cells[ci['Page last changed']] = {'userEnteredValue': {'numberValue': x['day']}}
            if tab == 'Collections':
                cells[ci['Section']] = {'userEnteredValue': {'stringValue': x['section']}}
                cells[ci['Collection']] = {'userEnteredValue': {'stringValue': x['name']}, 'userEnteredFormat': link}
            else:
                cells[ci['Film']] = {'userEnteredValue': {'stringValue': x['name']}, 'userEnteredFormat': link}
                if x['year']:
                    cells[ci['Year']] = {'userEnteredValue': {'numberValue': x['year']}}
            rows.append({'values': cells})
        sheet.batchUpdate(spreadsheetId=BFI_SHEET, body={'requests': [
            {'insertDimension': {'range': {'sheetId': sid, 'dimension': 'ROWS', 'startIndex': 1, 'endIndex': 1 + n}, 'inheritFromBefore': False}},
            {'updateCells': {'start': {'sheetId': sid, 'rowIndex': 1, 'columnIndex': 0}, 'rows': rows, 'fields': 'userEnteredValue,userEnteredFormat.textFormat.link'}}] + last}).execute()
    elif last:
        sheet.batchUpdate(spreadsheetId=BFI_SHEET, body={'requests': last}).execute()


def sheet_names():
    """Each sheet this keeps up to date, by name: {id: name}."""
    out = {}
    try:
        c = json.load(open(CONF)).get('sheet')
        if c:
            out[c] = 'Criterion'
    except Exception:
        pass
    out[BFI_SHEET] = 'BFI Player site map'
    return out


def svc_why(e):
    """Why the robot account couldn't, in words."""
    st, t = getattr(getattr(e, 'resp', None), 'status', 0), str(e)
    if 'SERVICE_DISABLED' in t or 'has not been used in project' in t:
        return 'the Google Sheets API isn’t turned on in the robot account’s project: in Google Cloud Console, APIs & Services › Library › Google Sheets API › Enable'
    if st in (403, 404):
        return 'not shared with it'
    if 'invalid_grant' in t or 'invalid_client' in t:
        return 'Google didn’t take the key (deleted in Google Cloud Console, or the robot account removed?): make a new key and paste it here'
    return t[:160]


def svc_check():
    """Whether the robot account can open and change each sheet, one JSON line: {"email": …, "sheets": [{"name", "ok", "why"}]}. Changing is
    tried by setting the sheet's title to what it is already, which changes nothing but needs an editor."""
    if not os.path.exists(SVC):
        return print(json.dumps({'error': 'There’s no robot account key on the Mac mini.'}))
    try:
        sheet = google()
    except Exception as e:
        return print(json.dumps({'error': 'The key didn’t work: %s' % str(e)[:200]}))
    res = []
    for sid, name in sheet_names().items():
        try:
            t = sheet.get(spreadsheetId=sid, fields='properties.title').execute()['properties']['title']
        except Exception as e:
            res.append({'name': name, 'ok': False, 'why': svc_why(e)})
            continue
        try:
            sheet.batchUpdate(spreadsheetId=sid, body={'requests': [{'updateSpreadsheetProperties': {'properties': {'title': t}, 'fields': 'title'}}]}).execute()
            res.append({'name': name, 'ok': True, 'title': t})
        except Exception as e:
            w = svc_why(e)
            res.append({'name': name, 'ok': False, 'title': t, 'why': 'shared so it can only look, not change it: share it as an editor' if w == 'not shared with it' else w})
    print(json.dumps({'email': svc_email(), 'sheets': res}))


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'svc-check':   # (the admin page's robot account, through the gateway)
        return svc_check()
    if len(sys.argv) > 1 and sys.argv[1] in ('signin-check', 'signin-url', 'signin-finish'):   # (the admin page's sign-in, through the gateway)
        return signin(sys.argv[1][7:])
    if len(sys.argv) > 1 and sys.argv[1] == 'bfi':   # (John's BFI spreadsheet's In Grifflix column: python3 criterion.py bfi go)
        return bfi_mark(google(), GO)
    if len(sys.argv) > 1 and sys.argv[1] == 'bfimap':   # (John's BFI Player site map sheet from BFI Player's site map: python3 criterion.py bfimap go)
        return bfi_map(google(), GO)
    if len(sys.argv) > 2 and sys.argv[1] == 'missing':
        return missing_sheet(sys.argv[2])
    if not os.path.isdir(MOVIES):
        sys.exit('No %s: is the G-Drive plugged in?' % MOVIES)
    if 'tmdb' in sys.argv[1:]:   # (every row's TMDB link at once: python3 criterion.py tmdb go)
        sid, sheet = sheet_id(), google()
        rj = sheet.values().get(spreadsheetId=sid, range='Criterion Films!A2:J').execute().get('values', [])
        tmdb_links(sid, sheet, rj, 'go' in sys.argv[1:], most=100000, retry='retry' in sys.argv[1:])
        return
    mark(sheet_id(), google(), GO)


if __name__ == '__main__':
    try:
        main()
    except Exception as e:   # (a sheet not shared with the robot account said plainly, so the admin page can say what to do)
        st = getattr(getattr(e, 'resp', None), 'status', 0)
        if type(e).__name__ == 'HttpError' and st in (403, 404) and os.path.exists(SVC) and svc_why(e) == 'not shared with it':
            name = next((n for i, n in sheet_names().items() if i in str(getattr(e, 'uri', '') or '')), 'Google')
            sys.exit('Google robot account: it can’t open the %s sheet: share it with %s as an editor.' % (name, svc_email()))
        raise
