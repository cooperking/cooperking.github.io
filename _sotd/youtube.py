#!/usr/bin/env python3
"""Finds a YouTube video for each song not in _sotd/data/youtube.json yet, and writes songs/videos.json for the calendar.

YouTube's own search (Data API, John's sign-in; see ytapi.py) gives up to 10 uploads for "artist title". Each is
scored: the song's title in the upload's title, the artist in its title or channel, an official channel (the
artist's own, VEVO, or YouTube's auto-generated "Artist - Topic" upload of the recording), "Official Video"; and
marked down for covers, lyrics, karaoke, live, remixes and the like that the song itself isn't. The best one wins,
and one more lookup says whether its owner lets other sites play it. The runner-up uploads are kept for John.

John's own links come first (data/links.json, from his playlist export): one lookup of 1 unit checks 50 of them
(title, channel, whether other sites may play it). His link is used unless it doesn't look like the song (scores
under LINK_OK: another song's title, or a slowed / lyrics / live version the song isn't), or the search already found
an official video where his link is an audio-only upload, or his link can't be played on other sites and the
search's can. Songs with no usable link are searched, never picking a link already judged wrong.
Each chosen video's length is fetched too (50 to a 1-unit lookup) and kept as secs, to compare with Spotify's.

Nothing is downloaded: the calendar plays the video in YouTube's own player.
YouTube allows 100 searches a day, so a long backlog takes a few days; songs not done yet wait for the next run.
Songs with no good match are tried again after 30 days.

Members' songs are tried the free ways first (free_videos.py: Wikidata, the artist's own channel, MusicBrainz, Discogs), stopping at the first
match, so the searches on John's account go on the songs those miss; members' songs then take turns for the searches
left after John's (a playlist's newest, then the next playlist's newest, and so on). John's own picks (data/john-videos.json "videos":
{track id: video id, or "" for none}) win over everything."""
import datetime, json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ytapi   # noqa: E402
import time as _time, urllib.request as _ureq   # noqa: E402

# how the search is getting on, for John on the calendar (John, 3 Nov 2026: "what youtube.py is doing and searching for and
# progress"): the step, how far through, the song now and the last few results, sent to the Worker every few seconds
# (/upl/ytprog, this job's GITHUB_TOKEN). Never stops the search.
_PROG = {'t': 0.0, 'last': []}
WORKER = os.environ.get('SOTD_WORKER', 'https://sotd-playlists.cooperking.workers.dev')


def progress(phase, i=None, n=None, song=None, result=None, force=False):
    try:
        if result and song:
            _PROG['last'] = ([{'s': song[:120], 'r': str(result)[:160]}] + _PROG['last'])[:6]
        now = _time.time()
        if not force and now - _PROG['t'] < 6:
            return
        _PROG['t'] = now
        tok = os.environ.get('GITHUB_TOKEN', '').strip()
        if not tok:
            return
        body = json.dumps({'phase': phase, 'i': i, 'n': n, 'song': (song or '')[:120], 'last': _PROG['last'], 'units': ytapi.ledger().get('used'), 'srch': ytapi.ledger().get('searches'), 'srchMax': ytapi.SEARCH_LIMIT}).encode()
        _ureq.urlopen(_ureq.Request(WORKER + '/upl/ytprog', data=body, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok, 'User-Agent': ytapi.UA}), timeout=8).read()
    except Exception:
        pass
import twins   # noqa: E402

ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'data', 'youtube.json')
JOHN = os.path.join(HERE, 'data', 'john-videos.json')
LINKS = os.path.join(HERE, 'data', 'links.json')
LIST = "John's list"
LINK_OK = 30      # a link scoring under this doesn't look like the song
LINK_CHECK = 3    # bump to look at every link again
LENGTH_PENALTY = 60
SITE = os.path.join(ROOT, 'songs', 'videos.json')
SONGS_URL = os.environ.get('SOTD_SONGS_URL', 'https://sotd-playlists.cooperking.workers.dev/songs.json')
RETRY_DAYS = 30
GOOD = 55    # lowest score taken as the song


def fold(x):   # accents off, any alphabet kept (Кино, 강남스타일: they used to fold to nothing and never match)
    x = re.sub(r"['\u2019`]", '', x or '')   # straight and curly apostrophes alike
    x = ''.join(ch for ch in unicodedata.normalize('NFKD', x) if not unicodedata.combining(ch)).lower()
    x = x.replace('&', ' and ')
    return re.sub(r'[\W_]+', ' ', x).strip()


SCORE_V = 4   # (4: a short artist named as an artist; 3: part numbers, an artist named partly)
# how songs are matched (2: brackets, "- From …", any alphabet; John, 3 Nov 2026: "some of the songs ... are
              # trivially easy to find on youtube"). A song an older version found none for is matched again.


VERSION = r'remaster|version|mix|edit|mono|stereo|single|live|demo|take|recording|anniversary|bonus|deluxe|expanded|from|soundtrack|acoustic|original'


def clean_title(t):
    t = re.sub(r'\s+-\s+.*(' + VERSION + r').*$', '', t, flags=re.I)
    t = re.sub(r'\s*[(\[][^)\]]*\b(' + VERSION + r')\b[^)\]]*[)\]]', '', t, flags=re.I)   # (2017 Remaster), (From "Film"), [Radio Edit]
    t = re.sub(r'\s*[(\[](feat|with|ft)\.?[^)\]]*[)\]]', '', t, flags=re.I)
    t = re.sub(r'\s*\[[^\]]*\]', '', t)
    return t.strip() or t


WRONG = ['cover', 'karaoke', 'lyrics', 'lyric', 'reaction', 'slowed', 'sped up', 'reverb', 'remix', 'instrumental',
         'nightcore', '8d', 'tutorial', 'lesson', 'how to play', 'chords', 'tab', 'bass boosted', 'mashup', 'tribute',
         'full album', 'playlist', 'mix 20', 'hour', 'loop']


def kind(title, channel):
    t = (title or '').lower()
    if (channel or '').endswith(' - Topic'):
        return 'audio'   # YouTube's own upload of the recording, over the album cover
    if re.search(r'official\s+(?:[\w-]+\s+){0,2}video|music\s+video|\(video\)|\[video\]|official\s+film|\bm\s*/\s*v\b|clip\s+officiel|videoclip', t):
        return 'video'
    if re.search(r'official\s+audio|\(audio\)|\[audio\]', t):
        return 'audio'   # the recording over a still picture
    if re.search(r'visuali[sz]er|lyric', t):
        return 'lyric'   # words or shapes that move: not a still picture (John, 28 Oct 2026)
    if re.search(r'\blive\b|session|performance|kexp|tiny desk', t):
        return 'live'
    return 'other'


def score(song, cand):
    title, artists = clean_title(song['title']), song.get('artists') or [song['artist']]
    ft, fa = fold(title), [fold(a) for a in artists]
    ct, cc = fold(cand['title']), fold(cand['channel'])
    cc_plain = re.sub(r' topic$', '', cc).replace(' ', '')
    s, why = 0, []
    words = [w for w in ft.split() if len(w) > 1] or ft.split()
    main = fold(re.sub(r'[\s,]*\b(pt|part)\.?\s*(\d+|one|two|i+)$', '', re.sub(r'\s*[(\[].*?[)\]]', '', title), flags=re.I))   # the title without its brackets or part number: Running Up That Hill (A Deal With God), Peppermint Twist, Pt. 1
    if ft and re.search(r'\b' + re.escape(ft) + r'\b', ct):
        s += 40; why.append('title')
    elif main and main != ft and re.search(r'\b' + re.escape(main) + r'\b', ct):
        s += 36; why.append('title')
    elif words and sum(w in ct.split() for w in words) / len(words) >= .75:
        s += 25; why.append('most of the title')
    else:
        s -= 40; why.append('not the title')
    lead = fa[0]
    # the artist in the upload's title as an artist is named there (Tree - God Like; God Like by Tree), not just the word
    # somewhere in it (Entire God-Like Family Tree Of Darkseid: John, 4 Nov 2026); or in its channel
    raw = (cand.get('title') or '').lower(); lead_raw = re.escape(re.sub(r"['\u2019`]", '', ((song.get('artists') or [song.get('artist', '')])[0] or '').lower()).strip())
    named = bool(lead_raw) and bool(re.search(r'(^|[-–—|:•]\s*)' + lead_raw + r'\s*([-–—|:•]|$)|\bby\s+' + lead_raw + r'\b|^' + lead_raw + r'\s*[\'’]s\b|' + lead_raw + r'\s*(&|and|x|feat)\b', re.sub(r"['\u2019`](?!s\b)", '', raw)))
    in_title = bool(lead) and bool(re.search(r'\b' + re.escape(lead) + r'\b', ct)) and (named or len(lead.split()) > 1 or len(lead) > 6)
    if lead and (in_title or lead.replace(' ', '') in cc.replace(' ', '')):
        s += 25; why.append('artist')
    elif not lead and lead_raw and re.search(r'(^|\s)' + lead_raw + r'(\s|$)', (cand.get('channel') or '').lower()):   # (an artist of only symbols, !!!: in its channel's name as it's written)
        s += 25; why.append('artist')
    if lead and (cc_plain in (lead.replace(' ', ''), lead.replace(' ', '') + 'vevo', lead.replace(' ', '') + 'official')
                 or cc_plain.startswith(lead.replace(' ', ''))):
        s += 30; why.append('official channel')
    elif cc.endswith(' topic'):
        s += 5
    k = kind(cand['title'], cand['channel'])
    if k == 'video':
        s += 20; why.append('official video')
    elif k in ('audio', 'lyric'):
        s += 8
    if 'artist' not in why and 'official channel' not in why and lead:   # (Adele's Hello isn't Lionel Richie's: the artist somewhere, or it's another song; an artist of only symbols, !!!, can't be looked for)
        aw = [w for w in lead.split() if len(w) > 2 and w not in ('the', 'and', 'band', 'feat', 'with')]
        if len(aw) >= 2 and sum(1 for w in aw if re.search(r'\b' + re.escape(w) + r'\b', ct + ' ' + cc)) / len(aw) >= .5:   # (two words or more: one word alone, Tree, is too easily an ordinary word)
            s += 15; why.append('some of the artist')   # (The Bonzo Dog Band is YouTube's Bonzo Dog Doo-Dah Band)
        else:
            s -= 30; why.append('not the artist')
    song_words = set(fold(song['title']).split()) | set(fold(song.get('album', '')).split())
    if k == 'live' and 'live' not in song_words:   # (Live Forever is the song, not a live recording)
        s -= 15; why.append('live')
    official = 'official channel' in why or re.search(r'\bofficial\b', ct)
    for w in WRONG:
        if w.startswith('lyric') and official:
            continue   # the artist's or label's own lyric video is the song
        if re.search(r'\b' + re.escape(w) + r'\b', ct) and not set(w.split()) <= song_words:
            s -= 45; why.append(w); break
    return s, why, k


def iso_secs(x):
    m = re.match(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$', x or '')
    if not m:
        return None
    d, h, mi, se = (int(v or 0) for v in m.groups())
    return ((d * 24 + h) * 60 + mi) * 60 + se


def length_off(cand, ms):
    """Mark down an upload whose length is well off the song's on Spotify (a snippet, a live set, an extended mix,
    both sides of a single), unless it's an official video, which often runs long."""
    if not ms or cand.get('secs') is None or cand.get('kind') == 'video':
        return False
    diff = abs(cand['secs'] - ms / 1000)
    if diff > 40 and diff > .2 * ms / 1000:
        cand['score'] -= LENGTH_PENALTY; cand['why'] = cand.get('why', []) + ['length %d:%02d' % divmod(cand['secs'], 60)]
        return True
    return False


def due(e):
    if e.get('id'):
        return e.get('embed') is None
    if e.get('from') == LIST:
        return True   # his link can't be used: search instead
    if e.get('error') or e.get('from') == 'song.link':
        return True   # the old song.link tries all failed: do them properly
    if e.get('from') == 'YouTube search' and e.get('sv', 0) < SCORE_V:
        return True   # none found when songs were matched less well: searched again (after the new songs)
    try:
        return (datetime.date.today() - datetime.date.fromisoformat(e.get('checked', '2000-01-01'))).days >= RETRY_DAYS
    except ValueError:
        return True


def lookup(s, tok):
    e = {'n': s['n'], 'checked': datetime.date.today().isoformat(), 'from': 'YouTube search', 'sv': SCORE_V}
    if s.get('listId'):
        e['listId'] = s['listId']   # his link was looked at already; don't look again
    q = clean_title(s['title']) + ' ' + (s.get('artists') or [s['artist']])[0]
    cands, seen = [], set()
    # then, when none of the first search's passes, again with the album's name: an "Artist - Topic" upload of the
    # recording is labelled with its album, and a better-known live or fan upload can push it out of the first ten
    # (John, 10 Nov 2026: 'Must of Got Lost' on The J. Geils Band - Topic, "very easy to find", missed)
    for qq in [q] + ([q + ' ' + s['album']] if s.get('album') and fold(s['album']) not in fold(q) else []):
        if cands and cands[0]['score'] >= GOOD:
            break
        # (safeSearch none: YouTube's default, moderate, gave nothing at all for Clairo's 'Sexy to Someone': John, 9 Dec 2026, "Why
        # didn't it find the video when it was found so easily with a search?")
        j = ytapi.get('search', {'part': 'snippet', 'type': 'video', 'maxResults': 10, 'q': qq, 'regionCode': 'GB', 'safeSearch': 'none'},
                      tok, units=1, search=True, priority=bool(s.get('newest')))
        if '_status' in j:
            if cands:
                break
            e['error'] = j['_status']; e['detail'] = j.get('_text', '')[:200]
            return e
        for it in j.get('items', []):
            vid = (it.get('id') or {}).get('videoId')
            sn = it.get('snippet') or {}
            if not vid or vid == s.get('listId') or vid in seen:
                continue
            seen.add(vid)
            c = {'id': vid, 'title': unescape(sn.get('title', '')), 'channel': sn.get('channelTitle', '')}
            c['score'], c['why'], c['kind'] = score(s, c)
            cands.append(c)
        cands.sort(key=lambda c: -c['score'])
    return choose(s, e, cands, tok)


# ---- a web search for the song's YouTube upload, before YouTube's own (John, 4 Nov 2026: "you don't even need a youtube
# search for these, any search engine search should find them almost immediately"; "there must be other free web search
# apis"): each service's free allowance in turn, then YouTube's search as before. Each needs its key as a GitHub secret
# (none: skipped), and keeps under its free allowance (data/websearch.json counts them):
#   Brave Search API (BRAVE_API_KEY): $5 of free credit a month, about 1,000 searches; kept to 950 a month
#   Tavily (TAVILY_API_KEY): about 1,000 free a month; kept to 950
#   Serper, Google's results (SERPER_API_KEY): 2,500 free once; kept to 2,400 in all
# The videos in their results are looked up on YouTube (titles, channels: 1 unit for 50) and chosen as the search's are.
#   Google Programmable Search (GOOGLE_CSE_KEY and GOOGLE_CSE_ID): 100 free a day for those who have it; kept to 90 a day
# Every search is counted in the Worker before it's made (/upl/websearch, this job's GITHUB_TOKEN), and refused there once
# a service is at its most, so a failed save or two jobs at once can't take one over its free allowance. Without the
# Worker's answer, no web search at all.
GOOGLE_CX = '83076d0101e1c488c'   # (John's Programmable Search Engine: its public ID, from its embed code)
WEB = [   # (name, key, the most, per: 'day', 'month' or 'ever'): Google's results first, as they find the most (John, 4 Nov 2026: "most come up first in a google search")
    ('Google', os.environ.get('GOOGLE_CSE_KEY', '').strip() and os.environ['GOOGLE_CSE_KEY'].strip() + '|' + (os.environ.get('GOOGLE_CSE_ID', '').strip() or GOOGLE_CX), 90, 'day'),
    ('Serper', os.environ.get('SERPER_API_KEY', '').strip(), 2400, 'ever'),
    ('Brave', os.environ.get('BRAVE_API_KEY', '').strip(), 950, 'month'),
    ('Tavily', os.environ.get('TAVILY_API_KEY', '').strip(), 950, 'month'),
]
WEB_URL = WORKER + '/upl/websearch'
_web_t = [0.0]
_web_off = set()   # (a service that refused its key this run: not asked again)


def _web_worker(body=None):
    tok = os.environ.get('GITHUB_TOKEN', '').strip()
    if not tok:
        return None
    try:
        req = _ureq.Request(WEB_URL, data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET',
                            headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json', 'User-Agent': ytapi.UA})
        with _ureq.urlopen(req, timeout=20) as r:
            return json.loads(r.read())
    except Exception:
        return None


def _web_take(name, most, per):   # one search counted in the Worker first; False when it's at its most, or the Worker didn't answer
    j = _web_worker({'take': name, 'most': most, 'per': per})
    if not j or not j.get('ok'):
        _web_off.add(name)
        return False
    return True


_web_counts = [None]


def _web_used(name, per):
    if _web_counts[0] is None:
        j = _web_worker()
        _web_counts[0] = j if j and 'counts' in j else False
    j = _web_counts[0]
    if not j:
        return 10 ** 9   # (the Worker didn't answer: none used, to be safe)
    e = j['counts'].get(name) or {}
    if per == 'ever':
        return e.get('ever', 0)
    if per == 'day':
        return e.get('dn', 0) if e.get('day') == j['day'] else 0
    return e.get('used', 0) if e.get('month') == j['month'] else 0


def web_ready():   # the services with a key and allowance left, in order
    return [(n, k) for n, k, most, per in WEB if k and n not in _web_off and _web_used(n, per) < most]


def brave_left():   # (any web search left: the name kept from when Brave was the only one)
    return len(web_ready())


def _web_ask(name, key, q):
    """The result links for q from one service, or None (refused or down)."""
    import urllib.parse
    wait = 1.1 - (_time.time() - _web_t[0])
    if wait > 0:
        _time.sleep(wait)
    _web_t[0] = _time.time()
    try:
        if name == 'Brave':
            req = _ureq.Request('https://api.search.brave.com/res/v1/web/search?' + urllib.parse.urlencode({'q': q + ' site:youtube.com', 'count': 10, 'country': 'gb', 'safesearch': 'off'}),
                                headers={'Accept': 'application/json', 'X-Subscription-Token': key})
            with _ureq.urlopen(req, timeout=20) as r:
                j = json.loads(r.read())
            items = ((j.get('web') or {}).get('results') or []) + ((j.get('videos') or {}).get('results') or [])
            return [it.get('url', '') for it in items]
        if name == 'Tavily':
            req = _ureq.Request('https://api.tavily.com/search', data=json.dumps({'query': q, 'max_results': 10, 'include_domains': ['youtube.com']}).encode(),
                                headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key})
            with _ureq.urlopen(req, timeout=30) as r:
                j = json.loads(r.read())
            return [it.get('url', '') for it in j.get('results') or []]
        if name == 'Google':
            k, cx = key.split('|', 1)
            req = _ureq.Request('https://www.googleapis.com/customsearch/v1?' + urllib.parse.urlencode({'key': k, 'cx': cx, 'q': q + ' site:youtube.com', 'num': 10, 'gl': 'uk', 'safe': 'off'}), headers={'Accept': 'application/json'})
            with _ureq.urlopen(req, timeout=20) as r:
                j = json.loads(r.read())
            return [it.get('link', '') for it in j.get('items') or []]
        if name == 'Serper':
            req = _ureq.Request('https://google.serper.dev/videos', data=json.dumps({'q': q, 'gl': 'gb', 'num': 10}).encode(),
                                headers={'Content-Type': 'application/json', 'X-API-KEY': key})
            with _ureq.urlopen(req, timeout=20) as r:
                j = json.loads(r.read())
            return [it.get('link', '') for it in j.get('videos') or []]
    except _ureq.HTTPError as x:
        if x.code in (401, 402, 403):
            _web_off.add(name); print('  ' + name + ' refused the key (' + str(x.code) + '): not asked again this run')
        else:
            print('  ' + name + ' didn’t answer:', x.code)
        return None
    except Exception as x:
        print('  ' + name + ' didn’t answer:', str(x)[:120])
        return None
    return None


WEB_AGAIN = os.environ.get('WEB_AGAIN', '').strip() == '1'   # (Run workflow: web_again: this week's misses searched again, worded differently)


def web_lookup(s, tok, skip=()):
    """The song's video from the first web search service with allowance left, as lookup's entry; None when there's none
    to ask (YouTube's search then, as before). An entry with no id: it found nothing that passes."""
    lead = (s.get('artists') or [s['artist']])[0]
    q = clean_title(s['title']) + ' ' + lead
    if s.get('again'):   # (worded differently: the artist first, the title without brackets; not quoted, which found less)
        q = lead + ' ' + re.sub(r'\s*[(\[].*?[)\]]', '', clean_title(s['title'])).strip()
    tried, miss = 0, None
    names = []
    for name, key in web_ready():
        if name in skip:
            continue   # (it missed this song this week)
        if tried >= 2:
            break
        most, per = next((m, p) for n, k, m, p in WEB if n == name)
        if not _web_take(name, most, per):   # (counted first; at its most: the next service)
            continue
        links = _web_ask(name, key, q)
        if links is None:
            continue
        tried += 1; names.append(name)
        ids = []
        for u in links:
            m = re.search(r'(?:[?&]v=|youtu\.be/|/shorts/|/embed/)([\w-]{11})', u or '')
            if m and m.group(1) not in ids and m.group(1) != s.get('listId'):
                ids.append(m.group(1))
        e = {'n': s['n'], 'checked': datetime.date.today().isoformat(), 'from': 'web search (' + name + ')', 'sv': SCORE_V}
        if not ids:
            print(s['n'], s['title'], '—', s['artist'], '| web search (' + name + '): no YouTube links in its results')
            e['id'] = None
            miss = e; continue   # (the next service)
        st = ytapi.get('videos', {'part': 'snippet', 'id': ','.join(ids[:20])}, tok, units=1)
        cands = []
        for it in st.get('items', []):
            sn = it.get('snippet') or {}
            c = {'id': it['id'], 'title': unescape(sn.get('title', '')), 'channel': sn.get('channelTitle', '')}
            c['score'], c['why'], c['kind'] = score(s, c)
            cands.append(c)
        e = choose(s, e, cands, tok)
        if not e.get('id'):   # (why it missed, for the log: its best upload and what counted against it)
            b = sorted(cands, key=lambda c: -c['score'])[:1]
            print(s['n'], s['title'], '—', s['artist'], '| web search (' + name + '): none passed' + (' — best: ' + b[0]['title'] + ' | ' + b[0]['channel'] + ' | ' + str(b[0]['score']) + ' ' + ','.join(b[0]['why']) if b else ''))
            miss = e; continue   # (the next service)
        return e
    if miss is not None:
        miss['webby'] = names   # (which missed it)
    return miss


def choose(s, e, cands, tok):   # (the search's or the web search's uploads: the best that passes, checked as playable elsewhere, its length)
    cands.sort(key=lambda c: -c['score'])
    top = cands[:5]
    if top:
        st = ytapi.get('videos', {'part': 'status,contentDetails', 'id': ','.join(c['id'] for c in top)}, tok, units=1)
        info = {it['id']: it for it in st.get('items', [])}
        for c in top:
            it = info.get(c['id'])
            if it:
                c['secs'] = iso_secs(it['contentDetails'].get('duration'))
                c['embed'] = bool(it['status'].get('embeddable') and it['status'].get('privacyStatus') == 'public')
                length_off(c, s.get('ms'))
        cands = top + cands[5:]
        cands.sort(key=lambda c: -c['score'])
    e['alts'] = [{k: c[k] for k in ('id', 'title', 'channel', 'score')} for c in cands[:4]]
    best = cands[0] if cands and cands[0]['score'] >= GOOD else None
    if not best:
        e['id'] = None
        return e
    # an official video close behind an audio-only upload: show the video
    if best['kind'] != 'video':
        v = next((c for c in cands[1:4] if c['kind'] == 'video' and c['score'] >= best['score'] - 25 and c['score'] >= GOOD), None)
        if v:
            best = v
    e.update({'id': best['id'], 'title': best['title'], 'channel': best['channel'], 'kind': best['kind'],
              'score': best['score'], 'why': best['why'], 'embed': best.get('embed')})
    if best.get('secs') is not None:
        e['secs'] = best['secs']
    return e


def from_links(songs, data, links, tok, ms=None):
    """Check John's links, 50 to a 1-unit lookup, and take them as each song's video unless the search did better."""
    need = [s for s in songs if links.get(s['id']) and data['songs'].get(s['id'], {}).get('from') != 'John' and (data['songs'].get(s['id'], {}).get('listId') != links[s['id']]
                                                       or data['songs'].get(s['id'], {}).get('listCheck') != LINK_CHECK)]
    ms = ms or {}
    print(len(need), "songs to take from John's links")
    today = datetime.date.today().isoformat()
    took = 0
    for i in range(0, len(need), 50):
        batch = need[i:i + 50]
        j = ytapi.get('videos', {'part': 'snippet,status,contentDetails', 'id': ','.join(links[s['id']] for s in batch), 'maxResults': 50}, tok, units=1)
        if '_status' in j:
            print('could not check the links:', j['_status'], j.get('_text', '')[:160]); return took
        found = {it['id']: it for it in j.get('items', [])}
        for s in batch:
            vid, old = links[s['id']], data['songs'].get(s['id'], {})
            it = found.get(vid)
            if not it or (it.get('status') or {}).get('privacyStatus') not in ('public', 'unlisted'):
                e = dict(old) if old.get('id') and old.get('from') == 'YouTube search' else {'n': s['n'], 'id': None, 'from': LIST}
                e.update({'listId': vid, 'listCheck': LINK_CHECK, 'checked': today, 'listNote': 'link gone or private'})
                data['songs'][s['id']] = e
                print(s['n'], s['title'], '— his link is gone or private', vid)
                continue
            sn, st = it['snippet'], it['status']
            mine = {'n': s['n'], 'checked': today, 'from': LIST, 'listId': vid, 'id': vid, 'title': unescape(sn.get('title', '')),
                    'channel': sn.get('channelTitle', ''), 'embed': bool(st.get('embeddable') and st.get('privacyStatus') == 'public')}
            mine['kind'] = kind(mine['title'], mine['channel'])
            mine['score'], mine['why'], _ = score(s, mine)
            mine['secs'] = iso_secs((it.get('contentDetails') or {}).get('duration'))
            if mine['secs'] is None:
                mine.pop('secs')
            length_off(mine, ms.get(s['id']))
            searched = old.get('searched') if old.get('from') == LIST else old
            if not (searched and searched.get('id') and searched['id'] != vid and searched.get('from', 'YouTube search') == 'YouTube search'):
                searched = old if old.get('id') and old.get('from') == 'YouTube search' and old['id'] != vid else None
            if mine['score'] < LINK_OK:   # not this song, or the wrong version of it
                e = dict(searched, n=s['n'], **{'from': 'YouTube search'}) if searched and searched.get('id') else {'n': s['n'], 'id': None, 'from': LIST}
                e.update({'listId': vid, 'listCheck': LINK_CHECK, 'checked': today, 'listNote': 'link looks wrong: ' + mine['title'] + ' | ' + mine['channel']})
                data['songs'][s['id']] = e
                print(s['n'], s['title'], '— his link looks wrong:', mine['title'], '|', mine['channel'], mine['why'])
                continue
            better = searched and ((searched.get('kind') == 'video' and mine['kind'] != 'video' and searched.get('embed'))
                                   or (searched.get('embed') and not mine['embed']))
            if better:
                e = dict(searched); e['listId'] = vid; e['from'] = 'YouTube search' 
                e['list'] = {k: mine[k] for k in ('id', 'title', 'channel', 'kind', 'embed')}
            else:
                e = mine
                if searched:
                    e['searched'] = {k: searched.get(k) for k in ('id', 'title', 'channel', 'kind', 'embed')}
            e['listCheck'] = LINK_CHECK
            data['songs'][s['id']] = e
            took += 1
            print(s['n'], s['title'], '—', s['artist'], '→', e['from'], e.get('kind'), e['id'], '|', e.get('channel'), '|', e.get('title'),
                  '' if e.get('embed') else '(owner blocks other sites)')
    return took


def rematch(songs, data, tok, ms):
    """Songs an earlier search found none for, matched again against the uploads it saw (alts: no new search), with
    today's matching; one that now passes is checked (playable on other sites, its length) 50 to a 1-unit lookup."""
    want = {}
    for s in songs:
        e = data['songs'].get(s['id'])
        if not e or e.get('id') or e.get('sv', 0) >= SCORE_V or not e.get('alts'):
            continue
        cs = []
        for a in e['alts']:
            c = {'id': a['id'], 'title': a.get('title', ''), 'channel': a.get('channel', '')}
            c['score'], c['why'], c['kind'] = score(s, c)
            if c['score'] >= GOOD:
                cs.append(c)
        if cs:
            want[s['id']] = (s, cs)
    if not want:
        return 0
    ids = sorted({c['id'] for _, cs in want.values() for c in cs})
    info = {}
    for k in range(0, len(ids), 50):
        st = ytapi.get('videos', {'part': 'status,contentDetails', 'id': ','.join(ids[k:k + 50])}, tok, units=1)
        for it in st.get('items', []):
            info[it['id']] = it
    n = 0
    for t, (s, cs) in want.items():
        for c in cs:
            it = info.get(c['id'])
            if not it:
                c['score'] = -999; continue
            c['secs'] = iso_secs((it.get('contentDetails') or {}).get('duration'))
            c['embed'] = bool((it.get('status') or {}).get('embeddable') and (it.get('status') or {}).get('privacyStatus') == 'public')
            length_off(c, ms.get(t) or s.get('ms'))
        cs.sort(key=lambda c: -c['score'])
        best = cs[0] if cs[0]['score'] >= GOOD else None
        if not best:
            continue
        if best['kind'] != 'video':
            v = next((c for c in cs[1:] if c['kind'] == 'video' and c['score'] >= max(GOOD, best['score'] - 25)), None)
            best = v or best
        e = data['songs'][t]
        e.update({'id': best['id'], 'title': best['title'], 'channel': best['channel'], 'kind': best['kind'], 'score': best['score'],
                  'why': best['why'], 'embed': best.get('embed'), 'sv': SCORE_V, 'checked': datetime.date.today().isoformat()})
        if best.get('secs') is not None:
            e['secs'] = best['secs']
        n += 1
        print(s['n'], s['title'], '—', s['artist'], '→ matched again from the earlier search:', best['id'], '|', best['channel'], '|', best['title'], best['score'])
        progress('Matching earlier searches again', None, None, s['title'] + ' — ' + s['artist'], 'found: ' + best['title'])
    print(n, 'songs an earlier search missed found among the uploads it saw, with no new search')
    return n


def johns_picks(songs, data, john, tok):
    """John's own video for a song: looked up once (title, channel, whether other sites may play it) and always used."""
    by = {s['id']: s for s in songs}
    need = [(t, v) for t, v in john.items() if v and t in by and (data['songs'].get(t, {}).get('from') != 'John' or data['songs'][t].get('id') != v)]
    for t, v in need:
        j = ytapi.get('videos', {'part': 'snippet,status', 'id': v}, tok, units=1)
        it = (j.get('items') or [None])[0]
        old = data['songs'].get(t, {})
        e = {'n': by[t]['n'], 'from': 'John', 'id': v, 'checked': datetime.date.today().isoformat()}
        for k in ('listId', 'listCheck', 'listNote'):
            if k in old:
                e[k] = old[k]
        if old.get('id') and old['id'] != v:
            e['before'] = {k: old.get(k) for k in ('id', 'title', 'channel', 'from')}
        if it:
            e.update({'title': unescape(it['snippet'].get('title', '')), 'channel': it['snippet'].get('channelTitle', ''),
                      'embed': bool(it['status'].get('embeddable') and it['status'].get('privacyStatus') == 'public')})
            e['kind'] = kind(e['title'], e['channel'])
        else:
            e['embed'] = False
        data['songs'][t] = e
        print(e['n'], by[t]['title'], "— John's pick:", v, '|', e.get('channel'), '|', e.get('title'), '' if e.get('embed') else '(not playable on other sites)')
    return len(need)


def lengths(data, tok):
    """Each chosen video's length in seconds, 50 to a 1-unit lookup."""
    need = [e for e in data['songs'].values() if e.get('id') and 'secs' not in e]
    for i in range(0, len(need), 50):
        batch = need[i:i + 50]
        j = ytapi.get('videos', {'part': 'contentDetails', 'id': ','.join(e['id'] for e in batch), 'maxResults': 50}, tok, units=1)
        got = {it['id']: it['contentDetails'].get('duration', '') for it in j.get('items', [])}
        for e in batch:
            m = re.match(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$', got.get(e['id'], ''))
            if m:
                d, h, mi, se = (int(x or 0) for x in m.groups())
                e['secs'] = ((d * 24 + h) * 60 + mi) * 60 + se
    return len(need)


def unescape(x):
    import html
    return html.unescape(x)


def write_site(data):
    john = {}
    if os.path.exists(JOHN):
        with open(JOHN) as f:
            john = (json.load(f) or {}).get('videos') or {}
    out = {}
    for tid, e in data['songs'].items():
        if e.get('id') and e.get('embed'):
            out[tid] = {'v': e['id'], 'k': kind(e['title'], e.get('channel')) if e.get('title') else e.get('kind', 'other')}   # (worked out again: kinds change)
            if e.get('secs'):
                out[tid]['s'] = e['secs']   # its length: the calendar tells an advert from the video by it
    for tid, v in john.items():
        e = data['songs'].get(tid, {})
        if not v:
            out.pop(tid, None)
        elif not (e.get('from') == 'John' and e.get('id') == v):
            out[tid] = {'v': v, 'k': 'video'}   # not looked up yet
        elif e.get('embed'):
            out[tid] = {'v': v, 'k': kind(e['title'], e.get('channel')) if e.get('title') else e.get('kind', 'video')}
            if e.get('secs'):
                out[tid]['s'] = e['secs']
        else:
            out.pop(tid, None)
    import video_still   # p: whether each is only a still picture, from YouTube's own frames (video_still.py, run next)
    video_still.mark(out)
    counts = {}
    for x in out.values():
        counts[x['k']] = counts.get(x['k'], 0) + 1
    print('playable on the calendar:', len(out), counts)
    site = {'about': 'YouTube video for each song (Spotify track id: v video id, k video / live / lyric / audio / other, by the title; p 1 only a still picture, 0 not, from YouTube’s own frames of it; s its length in seconds); '
                     'playlist: the YouTube playlist of them all',
            'videos': out}
    pl = os.path.join(HERE, 'data', 'youtube-playlist.json')
    if os.path.exists(pl):
        with open(pl) as f:
            url = json.load(f).get('url')
        if url:
            site['playlist'] = url
    new = json.dumps(site, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    old = open(SITE).read() if os.path.exists(SITE) else ''
    if new != old:
        with open(SITE, 'w') as f:
            f.write(new)


def main():
    data = {'about': 'YouTube match for each song (key: Spotify track id), from YouTube search; alts are the runners-up.',
            'songs': {}}
    if os.path.exists(OUT):
        with open(OUT) as f:
            data = json.load(f)
    data['about'] = ("YouTube video for each song (key: Spotify track id): from John's list (data/links.json) or YouTube search; "
                     "list / searched: the one not chosen; alts: the search's runners-up.")
    tok = ytapi.token()
    if not tok:
        print('YouTube: not set up yet (no YT_* secrets)')
        write_site(data)
        return
    import urllib.request
    with urllib.request.urlopen(urllib.request.Request(SONGS_URL, headers={'User-Agent': ytapi.UA}), timeout=30) as r:
        songs = json.loads(r.read())['songs']
    # a member's song with an MP4 already (its own, or another copy's: the Worker marks it mp4) is still given a YouTube
    # video, as a backup (John, 5 Nov 2026: "I want YouTube there as a backup"), but searched for after the songs with
    # nothing (todo, below)
    undone = 0
    for s in songs:   # videos a web search found that today's matching wouldn't take (God Like by Tree, as a Darkseid video): searched for again
        e = data['songs'].get(s['id'])
        if e and e.get('id') and str(e.get('from', '')).startswith('web search') and e.get('sv', 0) < SCORE_V and e.get('title'):
            if score(s, {'title': e['title'], 'channel': e.get('channel', '')})[0] < GOOD:
                data['songs'].pop(s['id'], None); undone += 1
            else:
                e['sv'] = SCORE_V
    if undone:
        print(undone, 'videos a web search found that no longer pass: looked for again')
    for s in songs:   # John's Look again, from a playlist's Missing (the Worker marks them retry): searched again, not kept as none found
        if s.get('retry') and not (data['songs'].get(s['id']) or {}).get('id'):
            data['songs'].pop(s['id'], None)
    links, ms = {}, {}
    if os.path.exists(LINKS):
        with open(LINKS) as f:
            lj = json.load(f)
            links, ms = lj.get('links') or {}, lj.get('ms') or {}
    john = {}
    if os.path.exists(JOHN):
        with open(JOHN) as f:
            john = (json.load(f) or {}).get('videos') or {}
    done = 0
    try:
        done += johns_picks(songs, data, john, tok)
        done += from_links(songs, data, links, tok, ms)
    except ytapi.Quota:
        print("today's YouTube allowance is used up")
    # a member's song that's the same song as one with a video already (John's, or another release of it: twins.py)
    # takes that video, with no search at all (John, 1 Nov 2026: "it was already in the song catalogue, so it should
    # have immediately recognised it ... but it kept searching anyway")
    twin = twins.finder(songs, lambda t: bool((data['songs'].get(t) or {}).get('id')) or bool(john.get(t)))
    lent = 0
    for s in songs:
        if not s.get('upl') or 'ov' in s or (data['songs'].get(s['id']) or {}).get('id'):
            continue
        tw = twin(s['id'])
        if tw:
            e = dict(data['songs'].get(tw) or {})
            if john.get(tw) and not e.get('id'):
                e = {'id': john[tw], 'embed': True, 'title': '', 'kind': 'video'}
            e.update({'n': s['n'], 'checked': datetime.date.today().isoformat(), 'from': 'same song', 'sameAs': tw}); e.setdefault('embed', True)
            e.pop('alts', None)
            data['songs'][s['id']] = e
            lent += 1
    if lent:
        print(lent, 'members’ songs took the video of the same song on another release, with no search')
        done += lent
    try:
        done += rematch(songs, data, tok, ms)
    except ytapi.Quota:
        print("no allowance left today to check the earlier searches' other uploads")
    pending = set()
    try:
        import free_videos
        got, pending = free_videos.find(songs, data, tok, sys.modules[__name__], ms)
        done += got
    except Exception as x:   # (the free ways can wait for the next run; the search goes on)
        print('the free ways failed this run:', x)
        pending = {s['id'] for s in songs if s.get('upl')}
    todo = [s for s in songs if 'ov' not in s and s['id'] not in pending and (s['id'] not in data['songs'] or due(data['songs'][s['id']]))]
    newest = max((s['n'] for s in songs if not s.get('upl')), default=None)
    turn, seen = {}, {}
    for s in sorted((s for s in todo if s.get('upl')), key=lambda s: -s['n']):   # members' songs take turns: each playlist's newest, then each one's next
        seen[s['upl']] = seen.get(s['upl'], 0) + 1; turn[s['id']] = seen[s['upl']]
    again = lambda s: (data['songs'].get(s['id']) or {}).get('from') == 'YouTube search'   # (looked for before: after the new ones)
    todo.sort(key=lambda s: (bool(s.get('upl')), bool(s.get('mp4')), again(s), turn.get(s['id'], 0), -s['n']))   # (an MP4 already: a backup, after those with nothing)   # today's song first, and it may use the searches kept back for it; members' songs after John's
    print(f'{len(todo)} songs to search YouTube for; {ytapi.ledger()["used"]} units used today')
    yt_out = False
    try:
        for k, s in enumerate(todo):
            progress('Searching YouTube', k + 1, len(todo), s['title'] + ' — ' + s['artist'])
            prev = data['songs'].get(s['id'], {})
            s2 = dict(s, listId=prev.get('listId'), ms=ms.get(s['id']) or s.get('ms'), newest=s['n'] == newest)
            web_lately, missed_by = False, []
            if WEB_AGAIN:
                s2['again'] = 1   # (asked to: every one still waiting, the web searches again, worded differently)
            else:
                try:
                    if (datetime.date.today() - datetime.date.fromisoformat(prev.get('web', '2000-01-01'))).days < 7:
                        missed_by = prev.get('webby') or [n for n, k in web_ready()]   # (before webby was kept: all of them)
                        if prev.get('webby') is None and prev.get('web'):
                            missed_by = ['Brave', 'Tavily']   # (the first week's misses: only Brave and Tavily were there)
                        web_lately = all(n in missed_by for n, k in web_ready())
                except ValueError:
                    pass
            e = None if web_lately else web_lookup(s2, tok, missed_by)   # (a web search first: no YouTube search spent when it finds it; one it missed this week: YouTube's search)
            if not (e and e.get('id')):
                if e is not None and not web_lately:   # (the web searches missed it: not asked again for a week, so their allowance isn't spent on it every run)
                    by = sorted(set((prev.get('webby') or []) + (e.get('webby') or []))) if prev.get('web') else (e.get('webby') or [])
                    data['songs'][s['id']] = dict(prev, web=datetime.date.today().isoformat(), webby=by) if prev else {'n': s['n'], 'checked': '2000-01-01', 'web': datetime.date.today().isoformat(), 'webby': by}
                    done += 1
                if yt_out:
                    if e is None and not web_lately and brave_left() <= 0:
                        break   # (both searches used up: the rest wait)
                    continue    # (YouTube's searches gone: the web search alone; its misses wait for YouTube's tomorrow)
                try:
                    e = lookup(s2, tok)
                except ytapi.Quota:
                    yt_out = True
                    print("today's YouTube search allowance is used up; on with the web search alone" if brave_left() else "today's search allowance is used up; the rest wait for tomorrow")
                    if not brave_left():
                        raise
                    continue
            for kk in ('listNote', 'listCheck', 'free', 'fv'):   # (the free ways tried it too: kept)
                if kk in prev:
                    e[kk] = prev[kk]
            data['songs'][s['id']] = e
            done += 1
            progress('Searching YouTube', k + 1, len(todo), s['title'] + ' — ' + s['artist'], ('error: ' + str(e['error'])) if e.get('error') else ('found: ' + (e.get('title') or e.get('id'))) if e.get('id') else 'no good match')
            print(s['n'], s['title'], '—', s['artist'], '→', e.get('kind', ''), e.get('id'), '|', e.get('channel', ''), '|',
                  e.get('title', ''), e.get('score', ''), '' if e.get('embed', True) else '(owner blocks other sites)',
                  ('error ' + str(e['error'])) if e.get('error') else '')
    except ytapi.Quota:
        print("today's search allowance is used up; the rest wait for tomorrow")
        progress('Stopped: YouTube’s search allowance for today is used up; the rest wait for tomorrow', force=True)
    try:
        done += lengths(data, tok)
    except ytapi.Quota:
        print("no allowance left today for the videos' lengths")
    if done:
        with open(OUT, 'w') as f:
            json.dump(data, f, ensure_ascii=False, indent=0, separators=(',', ':'))
    left = sum(1 for s in songs if s['id'] not in data['songs'] or due(data['songs'][s['id']]))
    print(done, 'looked up this run;', left, 'still to do')
    progress('Finished: ' + str(done) + ' looked up this run, ' + str(left) + ' still to do', force=True)
    write_site(data)


if __name__ == '__main__':
    main()
