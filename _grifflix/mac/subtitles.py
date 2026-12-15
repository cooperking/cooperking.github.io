"""Subtitles for Grifflix: found on OpenSubtitles, and put in time with the film itself (John, 13 Nov 2026: "one of the main
problems with plex was that they didn't synch, so I'd like something that really sorts this").

Two things make them line up:
  * the search asks first by the film file's own fingerprint (OpenSubtitles' "movie hash"): a subtitle made for that very
    release, which fits as it is; those come first, marked
  * whatever is chosen is then lined up with the film's sound: the Mac listens for where people speak (about 10 times a second
    through the whole film) and moves the subtitles until their lines fall on the speech, allowing for a different frame rate
    (25 against 23.976 and the like, which drifts further out as the film goes on) and for a part that's out by a different
    amount (a version with a different opening, say). If it can't be sure, the timing is left as it came.
A line still a touch out can be moved half a second at a time in the player, for everyone.

Only the standard library (written for the 2010 Mac mini's Python, Grifflix's till 28 Nov 2026), and the media server's own
ffmpeg to hear the film.
"""
import json, math, os, re, struct, subprocess, time, urllib.error, urllib.parse, urllib.request

API = 'https://api.opensubtitles.com/api/v1'
UA = 'Grifflix v1.0'
FPS_RATIOS = [1.0, 25 / 23.976, 23.976 / 25, 25 / 24, 24 / 25, 24 / 23.976, 23.976 / 24, 30 / 25, 25 / 30]
HZ = 10   # (the film heard 10 times a second)
LANGS = [('en', 'English'), ('fr', 'French'), ('de', 'German'), ('es', 'Spanish'), ('it', 'Italian'), ('nl', 'Dutch'),
         ('sv', 'Swedish'), ('da', 'Danish'), ('no', 'Norwegian'), ('fi', 'Finnish'), ('pl', 'Polish'), ('pt-PT', 'Portuguese'),
         ('pt-BR', 'Portuguese (Brazil)'), ('ru', 'Russian'), ('ja', 'Japanese'), ('ko', 'Korean'), ('zh-CN', 'Chinese'),
         ('ar', 'Arabic'), ('he', 'Hebrew'), ('tr', 'Turkish'), ('el', 'Greek'), ('hu', 'Hungarian'), ('cs', 'Czech'),
         ('ro', 'Romanian'), ('hi', 'Hindi'), ('th', 'Thai'), ('id', 'Indonesian'), ('uk', 'Ukrainian'), ('ga', 'Irish'), ('cy', 'Welsh')]


# ---------------------------------------------------------------- the film's fingerprint

def movie_hash(path):
    """OpenSubtitles' hash: the file's size plus its first and last 64 KB, read as 64-bit numbers, added up."""
    size = os.path.getsize(path)
    if size < 131072:
        return None
    h = size
    with open(path, 'rb') as f:
        for where in (0, size - 65536):
            f.seek(where)
            buf = f.read(65536)
            for (n,) in struct.iter_unpack('<Q', buf):
                h = (h + n) & 0xFFFFFFFFFFFFFFFF
    return '%016x' % h


# ---------------------------------------------------------------- OpenSubtitles

SUBDL = {}   # (John's Subdl API key, set by the gateway from its settings)
SDLANG = {'english': 'en', 'french': 'fr', 'spanish': 'es', 'german': 'de', 'italian': 'it', 'portuguese': 'pt', 'brazillian portuguese': 'pb', 'brazilian portuguese': 'pb',
          'dutch': 'nl', 'swedish': 'sv', 'danish': 'da', 'norwegian': 'no', 'finnish': 'fi', 'russian': 'ru', 'polish': 'pl', 'czech': 'cs', 'hungarian': 'hu',
          'romanian': 'ro', 'greek': 'el', 'turkish': 'tr', 'arabic': 'ar', 'hebrew': 'he', 'farsi_persian': 'fa', 'persian': 'fa', 'japanese': 'ja', 'korean': 'ko',
          'chinese bg code': 'zh', 'chinese': 'zh', 'big 5 code': 'zh', 'vietnamese': 'vi', 'thai': 'th', 'indonesian': 'id', 'malay': 'ms', 'bengali': 'bn', 'hindi': 'hi',
          'serbian': 'sr', 'croatian': 'hr', 'bulgarian': 'bg', 'ukrainian': 'uk', 'slovenian': 'sl', 'slovak': 'sk', 'estonian': 'et', 'icelandic': 'is'}


class SubDL:
    """Subdl (subdl.com), where Subscene's library went: a second place to look for subtitles when OpenSubtitles has none, or none that
    fits (John, 23 Nov 2026, "Can the subtitles search be expanded beyond open subtitles when nothing is found?"). Its API key is John's
    own, from his Subdl account. Results look like OpenSubtitles' ones, their file ids "sd:" and Subdl's link."""
    API = 'https://api.subdl.com/api/v1/subtitles'
    DL = 'https://dl.subdl.com'

    def __init__(self, key, ctx=None):
        self.key, self.ctx = key, ctx

    def _get(self, params):
        url = self.API + '?' + urllib.parse.urlencode(dict({'api_key': self.key, 'subs_per_page': 30}, **{k: v for k, v in params.items() if v not in (None, '')}))
        r = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json'})
        try:
            with urllib.request.urlopen(r, timeout=40, context=self.ctx) as res:
                j = json.loads(res.read() or b'{}')
        except urllib.error.HTTPError as e:
            try:
                j = json.loads(e.read() or b'{}')
            except Exception:
                j = {}
            raise RuntimeError('Subdl: %s' % (j.get('message') or j.get('error') or 'HTTP %d' % e.code))
        if not j.get('status'):
            msg = str(j.get('error') or j.get('message') or '')
            SUBDL['last'] = 'nothing: %s' % (msg or 'no message')[:120]
            if re.search(r'not ?found|no (subtitles|results)|can.t find', msg, re.I) or not msg:
                return {}
            raise RuntimeError('Subdl: %s' % msg)
        SUBDL['last'] = '%d subtitle%s' % (len(j.get('subtitles') or []), '' if len(j.get('subtitles') or []) == 1 else 's')
        return j

    def search(self, lang='', tmdb=None, imdb=None, query=None, year=None, parent_tmdb=None, season=None, episode=None, parent_imdb=None, alt=None):
        """Subtitles for a film or an episode, in one language (two letters) or every language (''): [{file_id, name, lang, ...}]."""
        p = {'languages': (lang or '').upper()[:2] or None}
        if episode:
            p.update(type='tv', season_number=season, episode_number=episode)
            if parent_tmdb:
                p['tmdb_id'] = parent_tmdb
            else:
                p['film_name'] = query
        else:
            p['type'] = 'movie'
        # (by its IMDb number, then its TMDB number, then its title and year: Subdl "can't find" some by their number, Varda by Agnès by its
        # IMDb one, 23 Nov 2026)
        tries = [{}] if episode else [x for x in ({'imdb_id': 'tt%07d' % int(re.sub(r'\D', '', str(imdb)) or 0)} if imdb else None,
                                                  {'tmdb_id': tmdb} if tmdb else None, {'film_name': query, 'year': year} if query else None) if x]
        j = {}
        for t_ in tries:
            j = self._get(dict(p, **t_))
            if j and (j.get('subtitles') or j.get('results')):
                break
        if episode and not (j and j.get('subtitles')):   # (an episode: by the series' IMDb number, then its names, if its TMDB number finds none)
            base_ = {k: v for k, v in p.items() if k not in ('tmdb_id', 'film_name')}
            for t_ in ([{'imdb_id': 'tt%07d' % int(re.sub(r'\D', '', str(parent_imdb)) or 0)}] if parent_imdb else []) + \
                      [{'film_name': q_} for q_ in ([query] if parent_tmdb else []) + list(alt or []) if q_]:
                j = self._get(dict(base_, **t_))
                if j and j.get('subtitles'):
                    break
        r0 = (j.get('results') or [{}])[0] if j else {}
        out = []
        for x in (j.get('subtitles') or []) if j else []:
            if not x.get('url'):
                continue
            if episode and x.get('episode') not in (None, episode, str(episode)) and not x.get('full_season'):
                continue
            lg = str(x.get('language') or '').lower()
            lg = lg if re.match(r'^[a-z]{2}$', lg) else SDLANG.get(str(x.get('lang') or '').lower(), str(x.get('lang') or '')[:2].lower())
            out.append({'file_id': 'sd:%s' % x['url'] + ('#S%02dE%02d' % (int(season or 0), int(episode)) if episode and x.get('full_season') else ''), 'name': x.get('release_name') or x.get('name') or '', 'fname': x.get('name') or '', 'lang': lg,
                        'kind': 'episode' if episode else 'movie', 'tmdb': r0.get('tmdb_id') or '', 'imdb': str(r0.get('imdb_id') or ''), 'title': r0.get('name') or '',
                        'year': r0.get('year') or '', 'exact': False, 'downloads': 0, 'hi': bool(x.get('hi')), 'fps': 0, 'trusted': False, 'machine': False,
                        'by': x.get('author') or '', 'source': 'Subdl', 'season': season, 'episode': episode})
        return out

    def download(self, file_id):
        """The subtitle file's bytes: Subdl gives each as a zip, its .srt taken out (an episode's own from a season's). Kept once fetched."""
        import hashlib, io, zipfile
        url = str(file_id)[3:] if str(file_id).startswith('sd:') else str(file_id)
        cache = os.path.expanduser('~/Grifflix/subdl-cache')
        cf = os.path.join(cache, hashlib.sha1(url.encode()).hexdigest() + '.srt')
        url, _, ep = url.partition('#')   # (a whole season's: this episode's file in it)
        if os.path.exists(cf) and os.path.getsize(cf) > 0:
            with open(cf, 'rb') as f:
                return f.read()
        r = urllib.request.Request(self.DL + (url if url.startswith('/') else '/' + url), headers={'User-Agent': UA})
        with urllib.request.urlopen(r, timeout=60, context=self.ctx) as res:
            raw = res.read()
        if raw[:2] == b'PK':
            z = zipfile.ZipFile(io.BytesIO(raw))
            names = [n for n in z.namelist() if n.lower().endswith('.srt')]
            if not names:
                raise RuntimeError('Subdl: no .srt in it')
            if ep:
                m_ = re.match(r'S(\d+)E(\d+)', ep)
                se_, en_ = int(m_.group(1)), int(m_.group(2))
                mine = [n for n in names if re.search(r'(?i)s0*%d\s*e0*%d(?!\d)|\b0*%dx0*%d(?!\d)|\be(?:p|pisode)?\s*0*%d(?!\d)' % (se_, en_, se_, en_, en_), os.path.basename(n))]
                if not mine:
                    raise RuntimeError('Subdl: episode %d not in the season’s file' % en_)
                names = mine
            raw = max((z.read(n) for n in names), key=len)
        os.makedirs(cache, exist_ok=True)
        with open(cf, 'wb') as f:
            f.write(raw)
        return raw


LANGWORDS = {   # (the commonest short words of each language: a subtitle's own language read from its words, not from a site's label)
    'en': 'the and you that was for are with his they this have not but what all were when your can said there one would out who'.split(),
    'fr': 'le la les des est une pas que qui dans pour vous sur avec mais tout nous elle sont cette comme bien ici'.split(),
    'es': 'el los las una que por con para pero esta como todo muy hay aqui eso esto bien ella usted'.split(),
    'it': 'il che non per una sono della come questo anche nel gli tutto bene cosa ancora sei lei mio'.split(),
    'pt': 'que não uma para com por mas isso como você tem mais muito ela está bem aqui então seu'.split(),
    'de': 'der die und das ist nicht ich ein eine sie mit sich auf den dem auch wie was aber noch'.split(),
    'nl': 'het een van dat niet ik je en de zijn wat maar voor met hij zij ook nog hier'.split(),
    'sv': 'och det att jag inte en som har på med för vad han hon är var kan ska'.split(),
    'da': 'og det at jeg ikke en som har på med for hvad han hun er var kan skal'.split(),
    'pl': 'nie się jest jak tak że co to na do ale mnie jestem już'.split(),
    'ro': 'nu este că și pe la cu pentru ce dar mai sunt asta'.split(),
    'tr': 've bir bu da ne için ama çok ben sen var değil'.split(),
}


HOMO = str.maketrans({'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X',
                      'ο': 'o', 'ν': 'v', 'α': 'a', 'ι': 'i', 'κ': 'k', 'ρ': 'p', 'τ': 't', 'υ': 'u', 'χ': 'x', 'ε': 'e',
                      'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S',
                      'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's'})


def unhomoglyph(text):
    """Greek and Cyrillic letters that look Latin, put inside Latin words (as some uploads do, "NOΤ", "Mοther"), made Latin again; a word
    of Greek or Cyrillic left as it is. Fanny and Alexander's English for its TV version read as Greek: 23 Nov 2026."""
    def fix(m):
        w = m.group(0)
        lat = sum(1 for ch in w if 'a' <= ch.lower() <= 'z')
        return w.translate(HOMO) if lat and lat * 2 >= len(w) else w
    return re.sub(r'[^\W\d_]+', fix, text or '')


def ass_to_srt(text):
    """An Advanced SubStation (.ass/.ssa) file's lines as SRT: their times, their words, the styling taken out."""
    fields, cues = None, []
    for line in (text or '').replace('\r', '').split('\n'):
        if line.startswith('Format:') and fields is None and 'Start' in line and 'Text' in line:
            fields = [f.strip().lower() for f in line[7:].split(',')]
        elif line.startswith('Dialogue:'):
            fl = fields or ['layer', 'start', 'end', 'style', 'name', 'marginl', 'marginr', 'marginv', 'effect', 'text']
            parts = line[9:].split(',', len(fl) - 1)
            if len(parts) < len(fl):
                continue
            d = dict(zip(fl, parts))
            def t_(v):
                m = re.match(r'\s*(\d+):(\d\d):(\d\d)[.:](\d+)', v or '')
                return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3)) + int(m.group(4).ljust(3, '0')[:3]) / 1000 if m else None
            a, e = t_(d.get('start')), t_(d.get('end'))
            tx = re.sub(r'\{[^}]*\}', '', d.get('text') or '').replace('\\N', '\n').replace('\\n', '\n').replace('\\h', ' ').strip()
            if a is not None and e is not None and tx:
                cues.append((a, e, tx))
    cues.sort()
    return write_srt(cues)


def part_mark(name, episode, season=None):
    """Whether a release's name says it's this episode, however it's written: S01E01, 1x01, E01, Episode 1, Part 1, Del 1, PART1."""
    n = re.sub(r'[^a-z0-9]+', ' ', str(name or '').lower())
    e_ = int(episode)
    pats = [r'\bs0*%d\s*e0*%d(?!\d)' % (int(season or 1), e_), r'\b0*%dx0*%d\b' % (int(season or 1), e_),
            r'\b(?:e|ep|episode|part|pt|del|deel|teil|parte|partie|chapter|ch|vol|volume|disc|cd)\s*0*%d(?!\d)' % e_]
    return any(re.search(p_, n) for p_ in pats)


def guess_lang(text):
    """A subtitle's language from its own words (two letters), or '' if it can't be told."""
    t = re.sub(r'<[^>]+>|\{[^}]+\}|\d{2}:\d{2}:\d{2}[,.]\d+|-->', ' ', text or '')[:60000]
    for lg, rx in (('ko', r'[\uac00-\ud7a3]'), ('ja', r'[\u3040-\u30ff]'), ('zh', r'[\u4e00-\u9fff]'), ('th', r'[\u0e00-\u0e7f]'), ('ar', r'[\u0600-\u06ff]'),
                   ('he', r'[\u0590-\u05ff]'), ('el', r'[\u0370-\u03ff]'), ('ru', r'[\u0400-\u04ff]'), ('hi', r'[\u0900-\u097f]')):
        if len(re.findall(rx, t)) > 200:
            return lg
    ws = re.findall(r"[a-zàâäãåáçéèêëíìîïñóòôöõúùûüæøœßšžčřłąęőű']+", t.lower())
    if len(ws) < 50:
        return ''
    sc = {lg: sum(1 for w in ws if w in set(L)) for lg, L in LANGWORDS.items()}
    best = max(sc, key=sc.get)
    return best if sc[best] >= .08 * len(ws) else ''


class SubtitleCat:
    """SubtitleCat (subtitlecat.com): subtitles people uploaded, each with the site's own machine translations into other languages. Only
    the original upload is taken (its "-orig" file), its language read from its words, then checked against the film and translated here if
    need be: John, 23 Nov 2026, "I'd rather we took the original upload from subtitlecat and checked and translated it ourself if
    necessary". A last place to look, read as a browser would (it has no search service of its own): the Varda episodes were on it alone."""
    BASE = 'https://www.subtitlecat.com'

    def __init__(self, ctx=None):
        self.ctx = ctx

    def _get(self, path):
        r = urllib.request.Request(self.BASE + path, headers={'User-Agent': 'Mozilla/5.0 (compatible; Grifflix/1.0)'})
        with urllib.request.urlopen(r, timeout=40, context=self.ctx) as res:
            return res.read()

    @staticmethod
    def fold(t):
        import unicodedata
        return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower()).strip()

    def search(self, queries, year=None, season=None, episode=None):
        """Uploads for a film (by its titles, its year near) or an episode (its season and number in the name): [{page, name}]."""
        out, seen = [], set()
        for q in queries:
            fq = self.fold(re.sub(r'\(\d{4}\)', '', q or ''))
            words = [w for w in fq.split() if len(w) >= 3 or w.isdigit()]
            if not words:
                continue
            try:
                h = self._get('/index.php?search=' + urllib.parse.quote_plus(fq)).decode('utf-8', 'replace')
            except Exception:
                continue
            for href in re.findall(r'href="/?(subs/\d+/[^"]+?\.html)"', h):
                name = urllib.parse.unquote(href.rsplit('/', 1)[-1][:-5])
                fn = self.fold(name)
                if href in seen or sum(1 for w in words if w in fn.split()) < max(1, round(.6 * len(words))):
                    continue
                if episode:
                    m_ = re.search(r's0*%d\s*e0*%d(?!\d)|\b0*%dx0*%d\b|\b(?:e|ep|episode|part|pt|del|deel|teil|parte|partie|chapter|ch|vol|volume|disc|cd)\s*0*%d(?!\d)'
                                   % (int(season or 1), int(episode), int(season or 1), int(episode), int(episode)), fn)
                    if not m_:
                        continue
                    # (the series' own name before the episode's number: "The Trial Pyaar Kaanoon Dhokha S01E02 Scenes From a Marriage" is another show's
                    # episode of that title, taken for Bergman's: 23 Nov 2026)
                    head_ = fn[:m_.start()].split()
                    if sum(1 for w in words if w in head_) < max(1, round(.6 * len(words))):
                        continue
                    ys = [int(y) for y in re.findall(r'\b(19\d\d|20\d\d)\b', fn)]   # (and of this series' years: not HBO's Scenes from a Marriage of 2021)
                    if year and ys and not any(int(year) - 1 <= y <= int(year) + 15 for y in ys):
                        continue
                else:   # (a film: not a series' episode of that title, and the title at the name's start (after a year, if it starts with one): an
                    # episode of Astrid et Raphaëlle called La Chambre was taken for Akerman's La chambre: 23 Nov 2026)
                    if re.search(r'\bs\d{1,2}\s*e\d{1,3}\b|\b\d{1,2}x\d{2}\b|\bepisode\b', fn):
                        continue
                    toks = fn.split()
                    toks = toks[1:] if toks and re.match(r'^(19|20)\d\d$', toks[0]) else toks
                    # (the very title, then a year, a release's words or nothing: not La chambre secrète, nor La Chambre Bleue, for La chambre)
                    nj, tj = ''.join(toks), fq.replace(' ', '')
                    rest = nj[len(tj):] if nj.startswith(tj) else None
                    if rest is None or (rest and not re.match(r'(19|20)\d\d|1080|720|2160|480|576|4k|uhd|blu|bd|br|remux|web|hdtv|dvd|xvid|x26|h26|hevc|avc|criterion|eng|english|en$|srt|subs?|extended|director|uncut|restored|remaster|complete|french|spanish|german|italian|ita|fre|fra|spa|esp|ger|deu|dut|swe|vostfr|track|cd\d|part', rest)):
                        continue
                    ys = [int(y) for y in re.findall(r'\b(19\d\d|20\d\d)\b', fn)]
                    if year and ys and not any(abs(y - int(year)) <= 1 for y in ys):
                        continue
                seen.add(href)
                out.append({'page': '/' + href, 'name': name})
        return out[:8]

    def original(self, page):
        """The original upload on a page: (its text, its language as read from its words), kept once fetched; None if there's none."""
        import hashlib
        cache = os.path.expanduser('~/Grifflix/subtitlecat-cache')
        cf = os.path.join(cache, hashlib.sha1(page.encode()).hexdigest() + '.srt')
        if os.path.exists(cf) and os.path.getsize(cf) > 0:
            raw = open(cf, 'rb').read()
        else:
            h = self._get(page).decode('utf-8', 'replace')
            m = re.search(r"translate_from_server_folder\('[\w-]+', '([^']+-orig\.srt)', '(/subs/\d+/)'\)", h)
            if not m:
                return None
            raw = self._get(m.group(2) + urllib.parse.quote(m.group(1)))
            os.makedirs(cache, exist_ok=True)
            with open(cf, 'wb') as f:
                f.write(raw)
        text = decode(raw)
        if re.search(r'^\[Script Info\]|^Dialogue:', text[:5000], re.M):   # (Advanced SubStation: as SRT)
            text = ass_to_srt(text)
        text = unhomoglyph(text)
        return text, guess_lang(text)


class OpenSubs:
    """The OpenSubtitles service, with John's own key and account (kept on the Mac in the gateway's settings)."""

    def __init__(self, cfg, save, ctx=None):
        self.cfg, self.save, self.ctx = cfg, save, ctx   # (cfg: the dict kept in settings; save(): writes it)

    def _req(self, method, path, body=None, auth=False, base=None):
        url = (base or API) + path
        h = {'Api-Key': self.cfg.get('key', ''), 'User-Agent': UA, 'Accept': 'application/json'}
        if body is not None:
            h['Content-Type'] = 'application/json'
        if auth:
            h['Authorization'] = 'Bearer ' + self.token()
        r = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, method=method, headers=h)
        try:
            with urllib.request.urlopen(r, timeout=40, context=self.ctx) as res:
                return json.loads(res.read() or b'{}')
        except urllib.error.HTTPError as e:
            try:
                j = json.loads(e.read() or b'{}')
            except Exception:
                j = {}
            msg = j.get('message') or (j.get('errors') or [''])[0] or ('HTTP %d' % e.code)
            if e.code == 401 and auth and not getattr(self, '_retried', False):   # (its sign-in ran out: once more, signed in afresh)
                self._retried = True
                self.cfg.pop('token', None)
                try:
                    return self._req(method, path, body, auth, base)
                finally:
                    self._retried = False
            raise RuntimeError('OpenSubtitles: %s' % msg)

    def token(self):
        if self.cfg.get('token') and time.time() - self.cfg.get('token_at', 0) < 20 * 3600:
            return self.cfg['token']
        if not self.cfg.get('user') or not self.cfg.get('pass'):
            raise RuntimeError('OpenSubtitles isn’t set up yet: John adds its details on the admin page.')
        j = self._req('POST', '/login', {'username': self.cfg['user'], 'password': self.cfg['pass']})
        self.cfg.update(token=j.get('token'), token_at=time.time(), base=j.get('base_url') or 'api.opensubtitles.com',
                        allowed=(j.get('user') or {}).get('allowed_downloads'), remaining=(j.get('user') or {}).get('remaining_downloads'))
        self.save()
        return self.cfg['token']

    def search(self, lang, mhash=None, tmdb=None, imdb=None, query=None, year=None, parent_tmdb=None, season=None, episode=None, hint='', also=False,
               parent_imdb=None, alt=None):
        """Subtitles for a film or an episode in one language: those made for this very file first. And Subdl's too, with John's key
        there, when OpenSubtitles has fewer than three, or always if also."""
        if not self.cfg.get('key'):
            raise RuntimeError('Subtitles aren’t set up yet: John adds his OpenSubtitles details on the admin page.')
        found, order = {}, []
        def ask(params):
            params = {k: str(v).lower() for k, v in params.items() if v not in (None, '')}
            qs = urllib.parse.urlencode(sorted(params.items()))   # (sorted and lower case, as the service asks, or it redirects)
            j = self._req('GET', '/subtitles?' + qs)
            for d in j.get('data') or []:
                a = d.get('attributes') or {}
                for f in a.get('files') or []:
                    fid = f.get('file_id')
                    if not fid:
                        continue
                    exact = bool(a.get('moviehash_match'))
                    if fid in found:
                        found[fid]['exact'] = found[fid]['exact'] or exact
                        continue
                    fd = a.get('feature_details') or {}
                    found[fid] = {'file_id': fid, 'name': a.get('release') or f.get('file_name') or '', 'fname': f.get('file_name') or '', 'lang': a.get('language') or lang,
                                  'kind': (fd.get('feature_type') or '').lower(), 'tmdb': fd.get('tmdb_id') or fd.get('parent_tmdb_id') or '', 'imdb': str(fd.get('imdb_id') or fd.get('parent_imdb_id') or ''),
                                  'exact': exact, 'downloads': a.get('download_count') or 0, 'hi': bool(a.get('hearing_impaired')),
                                  'fps': a.get('fps') or 0, 'trusted': bool(a.get('from_trusted')),
                                  'machine': bool(a.get('machine_translated') or a.get('ai_translated')),
                                  'by': ((a.get('uploader') or {}).get('name') or ''), 'title': fd.get('title') or '', 'year': fd.get('year') or '',
                                  'ptmdb': str(fd.get('parent_tmdb_id') or ''), 'pimdb': str(fd.get('parent_imdb_id') or ''),
                                  'se': fd.get('season_number'), 'ep': fd.get('episode_number')}
                    order.append(fid)
        ep = {'parent_tmdb_id': parent_tmdb, 'season_number': season, 'episode_number': episode} if episode else {}
        if mhash:
            try:
                ask(dict({'moviehash': mhash, 'languages': lang}, **ep))
            except RuntimeError:
                pass
        if episode:   # (an episode: by its series' TMDB number, else its IMDb number, else by the series' titles, its English one and its
            # own (Scener ur ett äktenskap): Bergman's Scenes from a Marriage had none by its TMDB number: John, 23 Nov 2026, "It's impossible
            # that Scenes from a Marriage S1 E2 (1973) has no subtitles")
            se_ep = {'season_number': season, 'episode_number': episode}
            by_id = ([dict(se_ep, parent_tmdb_id=parent_tmdb)] if parent_tmdb else []) + \
                    ([dict(se_ep, parent_imdb_id=re.sub(r'\D', '', str(parent_imdb)).lstrip('0'))] if parent_imdb else [])
            for p_ in by_id:
                if any(not x_.get('exact') for x_ in found.values()):
                    break
                try:
                    ask(dict({'languages': lang}, **p_))
                except RuntimeError:
                    pass
            if not any(not x_.get('exact') for x_ in found.values()):   # (by its names only if by its numbers none: each name tried, the
                # wrong series' ones left out below)
                for q_ in [query] + list(alt or []):
                    if q_:
                        try:
                            ask(dict({'languages': lang, 'query': q_}, **se_ep))
                        except RuntimeError:
                            pass
            if not any(not x_.get('exact') and (not lang or str(x_.get('lang') or '').lower()[:2] == lang[:2].lower()) and part_mark(x_.get('name'), episode, season)
                       for x_ in found.values()):
                # (and as a film of the series' name, its parts named for the episode: a TV version's English filed under the film,
                # "Fanny.And.Alexander.1982.TV.Version.PART1": John, 23 Nov 2026, "we need to widen the search further")
                for q_ in [query] + list(alt or []):
                    if q_:
                        try:
                            ask({'languages': lang, 'query': q_})
                        except RuntimeError:
                            pass
        else:   # (a film: by its TMDB number and by its IMDb number, each, not one or the other (OpenSubtitles files some under one only);
            # then by its English title and its own, with its year: John, 23 Nov 2026, "we need to check what else it missed this way")
            if tmdb:
                ask({'languages': lang, 'tmdb_id': tmdb})
            if imdb and re.sub(r'\D', '', imdb or '').lstrip('0'):
                try:
                    ask({'languages': lang, 'imdb_id': re.sub(r'\D', '', imdb or '').lstrip('0')})
                except RuntimeError:
                    pass
            for q_ in [query] + [a_ for a_ in (alt or []) if a_ and a_ != query]:
                if q_ and len(found) < 5:
                    try:
                        ask({'languages': lang, 'query': q_, 'year': year})
                    except RuntimeError:
                        pass
        # (and by the name the film was downloaded as: a subtitle is very often uploaded under the very name of the copy it was made for:
        # John, 21 Nov 2026, "the subtitle filename is highly likely to be the same name as the" film's)
        if hint and re.search(r'(19|20)\d\d', hint) and not episode:
            try:
                ask({'languages': lang, 'query': os.path.splitext(hint)[0] if re.search(r'\.(mkv|mp4|avi|m4v|mov)$', hint, re.I) else hint})
            except RuntimeError:
                pass
        out = [found[f] for f in order]
        if SUBDL.get('key') and (also or len(out) < 3):   # (a second place to look: John, 23 Nov 2026, "Can the subtitles search be expanded
            # beyond open subtitles when nothing is found?")
            try:
                sd_ = SubDL(SUBDL['key'], self.ctx).search(lang, tmdb=tmdb, imdb=imdb, query=query, year=year, parent_tmdb=parent_tmdb, season=season, episode=episode,
                                                           parent_imdb=parent_imdb, alt=alt)
                out += sd_
                said_ = '%d kept of %s' % (len(sd_), SUBDL.get('last') or '?')
            except Exception as e_:
                said_ = 'failed: %s' % str(e_)[:160]
            if SUBDL.get('log'):   # (what Subdl gave, in the Mac mini's log: whether it's finding anything)
                try:
                    SUBDL['log']('Subdl, %s %s%s: %s' % ('English' if (lang or '').lower().startswith('en') else 'any language' if not lang else lang,
                                                       query or imdb or tmdb or parent_tmdb or '', ' S%sE%s' % (season, episode) if episode else '', said_))
                except Exception:
                    pass
        # (only this film's: a title search also finds others with the word in them, a TV episode among them (John, 13 Nov
        # 2026: "Medium S01E15" for Fantasia). Kept: made for this file; the same film by its TMDB number; or, with no number,
        # the same kind (film or episode) and a title that matches)
        flat = lambda t: re.sub(r'[^a-z0-9]', '', (t or '').lower())
        want_kind = 'episode' if episode else 'movie'
        def ours(x):   # (made for this file too: a wrongly tagged upload can carry this file's fingerprint and another film's lines)
            if episode and not x.get('exact') and x.get('kind') == 'movie':   # (filed as a film: only one named for this episode, of the series' name)
                return part_mark(x.get('name'), episode, season) and any(flat(a_) and flat(a_) in flat(x.get('title'))   # (the series' whole name: not Alexander (2004))
                                                                        for a_ in [query] + list(alt or []) if a_)
            if episode and not x.get('exact'):   # (an episode of another series of the same name (HBO's of 2021), or another episode: not this one's)
                if parent_tmdb and x.get('ptmdb') and str(x['ptmdb']) != str(parent_tmdb):
                    return False
                if parent_imdb and x.get('pimdb') and re.sub(r'\D', '', x['pimdb']).lstrip('0') != re.sub(r'\D', '', str(parent_imdb)).lstrip('0'):
                    return False
                if (x.get('ep') not in (None, '') and str(x['ep']) != str(episode)) or (x.get('se') not in (None, '') and season and str(x['se']) != str(season)):
                    return False
                if (parent_tmdb and x.get('ptmdb') and str(x['ptmdb']) == str(parent_tmdb)) or \
                   (parent_imdb and x.get('pimdb') and re.sub(r'\D', '', x['pimdb']).lstrip('0') == re.sub(r'\D', '', str(parent_imdb)).lstrip('0')):
                    return True   # (this series' own, by its number: whatever the episode is called)
            if not episode and imdb and x.get('imdb') and re.sub(r'\D', '', str(x['imdb'])).lstrip('0') == re.sub(r'\D', '', str(imdb)).lstrip('0'):
                return True   # (this film by its IMDb number, whatever TMDB number OpenSubtitles has it under)
            if tmdb and x.get('tmdb') and str(x['tmdb']) != str(tmdb) and not episode:
                return False
            if x.get('kind') and x['kind'] != want_kind and x['kind'] != 'tvshow':
                return False
            # (this film's own by its number, whatever it's called there: OpenSubtitles has films under their own titles, Grifflix in
            # English, and the title check threw them all away (The Beloved Child is L'enfant aimé…): John, 21 Nov 2026, "It's not
            # finding subtitles when the film name is an English title but the original film title isn't")
            if not episode and ((tmdb and x.get('tmdb') and str(x['tmdb']) == str(tmdb)) or
                                (imdb and x.get('imdb') and re.sub(r'\D', '', str(x['imdb'])).lstrip('0') == re.sub(r'\D', '', str(imdb)).lstrip('0'))):
                return True
            if not episode and year and str(x.get('year') or '').isdigit() and abs(int(x['year']) - int(year)) > 1:
                return False   # (found by its title: another film of the name, of another year (L'Herbier's L'Argent of 1928, not Bresson's))
            q_ = flat(query)
            qs_ = [flat(a_) for a_ in [query] + list(alt or []) if a_]
            return not q_ or not x.get('title') or any(a_ in flat(x['title']) or flat(x['title']) in a_ for a_ in qs_)
        out = [x for x in out if ours(x)]
        rel = lambda t: re.sub(r'\.(srt|sub|ass|ssa|vtt|mkv|mp4|avi|m4v|mov)$', '', (t or '').strip(), flags=re.I)
        same = lambda a, b: bool(a and b) and re.sub(r'[^a-z0-9]', '', rel(a).lower()) == re.sub(r'[^a-z0-9]', '', rel(b).lower())
        for x in out:   # (how like this copy each one's release is: the same disc, picture size, encoding or group, or the same cut)
            x['like'] = likeness(hint, x['name'])
            x['samename'] = same(hint, x['name']) or same(hint, x.get('fname'))   # (named as this copy was downloaded: made for it)
        # (the likeliest to fit first: made for this file, then those like this copy, then trusted uploaders and the most
        # downloaded; machine translations last)
        # (the obvious ones first: John, 13 Nov 2026, "subtitles don't work if they don't select the obvious best ones". Made for this
        # file; then the same release (source and group); then by how many have used them, a little for likeness and trust)
        out.sort(key=lambda x: (not x['exact'], not x.get('samename'), x['like'] < 7, x['machine'],
                                -(math.log10(1 + x['downloads']) + 0.15 * x['like'] + (0.5 if x['trusted'] else 0))))
        return out[:40]

    def exact_any(self, mhash):
        """Subtitles in any language made for this very file (by its fingerprint): their timing fits it whatever the words, so
        they can time others. The most downloaded first."""
        if not mhash:
            return []
        j = self._req('GET', '/subtitles?' + urllib.parse.urlencode({'moviehash': mhash}))
        out = []
        for d in j.get('data') or []:
            a = d.get('attributes') or {}
            if not a.get('moviehash_match') or a.get('machine_translated') or a.get('ai_translated'):
                continue
            for f in a.get('files') or []:
                if f.get('file_id'):
                    out.append((a.get('download_count') or 0, f['file_id'], a.get('language') or ''))
        return [(fid, lang) for _, fid, lang in sorted(out, reverse=True)]

    def out_of_downloads(self):
        """True while the day's downloads are used up (until OpenSubtitles' reset time)."""
        if self.cfg.get('remaining') is None or int(self.cfg.get('remaining') or 0) > 0:
            return False
        try:
            import datetime
            r = str(self.cfg.get('reset') or '')
            t = datetime.datetime.strptime(r[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=datetime.timezone.utc).timestamp() if re.match(r'^\d{4}-\d\d-\d\dT', r) else self.cfg.get('out_at', 0) + 86400
        except ValueError:
            t = self.cfg.get('out_at', 0) + 86400
        if time.time() >= t:
            self.cfg.pop('remaining', None)
            return False
        # (and his account asked every 10 minutes meanwhile: downloads he's reset himself, or bought, taken up at once: John, 22 Nov 2026,
        # "It looks like I have reset my downloads for today")
        if time.time() - self.cfg.get('out_checked', 0) > 600:
            self.cfg['out_checked'] = int(time.time())
            try:
                u = (self._req('GET', '/infos/user', auth=True).get('data') or {})
                if u.get('remaining_downloads') is not None:
                    self.cfg['remaining'] = int(u['remaining_downloads'])
                    if u.get('allowed_downloads') is not None:
                        self.cfg['allowed'] = u['allowed_downloads']
                self.save()
                if int(self.cfg.get('remaining') or 0) > 0:
                    return False
            except Exception:
                pass
        return True

    def download(self, file_id):
        """The subtitle file's bytes (one of John's daily OpenSubtitles downloads). Each file kept once downloaded, and given again from
        there, not downloaded again: his 1,000 a day were used up by the same files fetched over and over (John, 22 Nov 2026, "it said
        I've used up my 1000 downloads for today"). None asked for while the day's are used up."""
        if str(file_id).startswith('sd:'):   # (one of Subdl's)
            return SubDL(SUBDL.get('key') or '', self.ctx).download(file_id)
        cache = os.path.expanduser('~/Grifflix/opensubs-cache')
        cf = os.path.join(cache, '%d.srt' % int(file_id))
        if os.path.exists(cf) and os.path.getsize(cf) > 0:
            with open(cf, 'rb') as f:
                return f.read()
        if self.out_of_downloads():
            raise RuntimeError('OpenSubtitles downloads used up for today (allowed again from %s UTC)' % str(self.cfg.get('reset') or '?')[:16].replace('T', ' '))
        base = 'https://%s/api/v1' % (self.cfg.get('base') or 'api.opensubtitles.com')
        try:
            j = self._req('POST', '/download', {'file_id': int(file_id), 'sub_format': 'srt'}, auth=True, base=base)
        except RuntimeError as e:
            if re.search(r'allowed|quota|limit', str(e), re.I):   # (used up: none asked for until the reset)
                self.cfg['remaining'], self.cfg['out_at'] = 0, int(time.time())
                self.save()
                raise RuntimeError('OpenSubtitles downloads used up for today: %s' % e)
            raise
        if j.get('remaining') is not None:
            self.cfg['remaining'] = j.get('remaining')
            self.cfg['reset'] = j.get('reset_time_utc') or j.get('reset_time')
            if int(j.get('remaining') or 0) <= 0:
                self.cfg['out_at'] = int(time.time())
            self.save()
        link = j.get('link')
        if not link:
            raise RuntimeError('OpenSubtitles downloads used up for today (%s)' % (j.get('message') or 'it gave no file'))
        with urllib.request.urlopen(urllib.request.Request(link, headers={'User-Agent': UA}), timeout=60, context=self.ctx) as r:
            data = r.read()
        try:
            os.makedirs(cache, exist_ok=True)
            with open(cf + '.tmp', 'wb') as f:
                f.write(data)
            os.replace(cf + '.tmp', cf)
        except OSError:
            pass
        return data


SOURCES = {'bluray': 'bluray', 'blu-ray': 'bluray', 'bdrip': 'bluray', 'brrip': 'bluray', 'bdremux': 'bluray', 'remux': 'bluray',
           'web': 'web', 'webrip': 'web', 'webdl': 'web', 'web-dl': 'web', 'amzn': 'web', 'nf': 'web', 'dsnp': 'web',
           'hdtv': 'tv', 'dvdrip': 'dvd', 'dvd': 'dvd', 'dvdscr': 'dvd', 'hddvd': 'hddvd'}
CUTS = ('extended', 'theatrical', 'directors', 'director', 'uncut', 'remastered', 'roadshow', 'restored', 'criterion', 'final', 'special', 'imax', 'unrated')


def _marks(name):
    name = re.sub(r'\.(mkv|mp4|m4v|avi|srt|sub|ass)$', '', (name or '').strip(), flags=re.I)
    w = re.findall(r'[a-z0-9]+(?:-[a-z0-9]+)?', name.lower().replace('.', ' ').replace('_', ' '))
    res = next((x for x in w if re.fullmatch(r'(2160|1080|720|576|480)p', x)), '')
    src = next((SOURCES[x] for x in w if x in SOURCES), '')
    enc = next(('265' if x in ('x265', 'h265', 'hevc') else '264' if x in ('x264', 'h264', 'avc') else 'xvid' for x in w if x in ('x265', 'h265', 'hevc', 'x264', 'h264', 'avc', 'xvid', 'divx')), '')
    grp = re.findall(r'-([a-z0-9]{2,15})\s*$', re.sub(r'\.(mkv|mp4|avi|srt)$', '', (name or '').lower().strip()))
    grp = grp[0] if grp else (w[-1] if w and w[-1] not in SOURCES and not re.fullmatch(r'\d+p?|x26[45]|h26[45]|hevc|avc', w[-1]) else '')
    cut = set(x for x in w if x in CUTS)
    return res, src, enc, grp, cut


def likeness(mine, theirs):
    """How like this copy a subtitle's release is (0 to 10): the same source matters most (a Blu-ray and a DVD of a film are
    often different cuts, or different speeds), then the same release group, picture size and encoding, and the same cut."""
    if not mine or not theirs:
        return 0
    a, b = _marks(mine), _marks(theirs)
    n = 0
    if a[1] and a[1] == b[1]:
        n += 4
    elif a[1] and b[1]:
        n -= 2
    if a[3] and a[3] == b[3]:
        n += 3
    if a[0] and a[0] == b[0]:
        n += 1
    if a[2] and a[2] == b[2]:
        n += 1
    if a[4] or b[4]:
        n += 1 if a[4] & b[4] else -1
    return max(0, min(10, n))


# ---------------------------------------------------------------- SRT

TS = re.compile(r'(\d+):(\d\d):(\d\d)[,.](\d{1,3})\s*-->\s*(\d+):(\d\d):(\d\d)[,.](\d{1,3})')


def decode(raw):
    for enc in ('utf-8-sig', 'utf-16'):
        try:
            t = raw.decode(enc)
            if enc == 'utf-16' and not raw[:2] in (b'\xff\xfe', b'\xfe\xff'):
                raise UnicodeError
            return t
        except UnicodeError:
            continue
    return raw.decode('cp1252', 'replace')


# (the same as subprep.py's, for the Mac mini: by when the lines are said, not their words: a heard line beginning within a second of a subtitle line, at this timing, against the same
# at timings 5½ seconds to two minutes off. Whisper's English and a subtitle's are two translations, seldom in the same words, but the right
# subtitle's lines begin when people speak: John, 23 Nov 2026, "the chances of the wording being exactly right on the timing is very very
# small". Jour de fête, Downpour and Sambizanga, turned down by their words, all fit so through the whole film)
ONSET_SHIFTS = [d / 2 for d in list(range(-240, -10)) + list(range(11, 241))]


def onset_hits(heard, starts, delta=0.0, w=1.0):
    """How many of the heard lines (their start times) begin within w seconds of a subtitle line's start, the subtitles moved by delta."""
    import bisect
    n = 0
    for h in heard:
        x = h - delta
        i = bisect.bisect_left(starts, x)
        if (i < len(starts) and starts[i] - x <= w) or (i > 0 and x - starts[i - 1] <= w):
            n += 1
    return n


def onset_z(heard, starts):
    """(heard lines beginning with a subtitle line at this timing, how far above chance: the same counted at timings well off it)."""
    nl = [onset_hits(heard, starts, d) for d in ONSET_SHIFTS]
    mu = sum(nl) / len(nl)
    sd = (sum((x - mu) ** 2 for x in nl) / len(nl)) ** .5
    h = onset_hits(heard, starts)
    return h, (h - mu) / max(sd, 1.0)


def onset_fit(heard, starts):
    """Whether a subtitle fits the whole film by when its lines are said: well above chance over all, and every part listened to with
    eight or more lines heard above chance too (another cut fails where it differs). (fits, sure, lines agreeing, z over all, each part's z)."""
    allh = [h for p in heard for h in p]
    if len(allh) < 12:
        return False, False, 0, 0.0, []
    h, z = onset_z(allh, starts)
    pz = [round(onset_z(p, starts)[1], 1) if len(p) >= 8 else None for p in heard]
    known = [x for x in pz if x is not None]
    fits = z >= 4 and len(known) >= 2 and min(known) >= 1.5
    # (and no part fitting clearly better a few seconds or more either way: a cut with a scene longer or shorter there)
    for p in (p for p in heard if len(p) >= 8) if fits else []:
        h0 = onset_hits(p, starts)
        if max(onset_hits(p, starts, d / 4) for d in range(-480, 481) if abs(d) > 8) > h0 * 1.25 + 2:
            fits = False
    return fits, fits and z >= 5 and min(known) >= 2, h, round(z, 1), pz


def parse_srt(text):
    """[(start, end, text)] in seconds."""
    cues = []
    for block in re.split(r'\n\s*\n', text.replace('\r\n', '\n').replace('\r', '\n')):
        lines = block.strip('\n').split('\n')
        for i, l in enumerate(lines[:3]):
            m = TS.search(l)
            if m:
                g_ = m.groups()   # (milliseconds as written: "055" is 55 ms, and "5" or "50" is 500 ms)
                ms = lambda x: int(x.ljust(3, '0')[:3]) / 1000
                s = int(g_[0]) * 3600 + int(g_[1]) * 60 + int(g_[2]) + ms(g_[3])
                e = int(g_[4]) * 3600 + int(g_[5]) * 60 + int(g_[6]) + ms(g_[7])
                body = '\n'.join(lines[i + 1:]).strip()
                if body and e > s:
                    cues.append([s, e, body])
                break
    cues.sort(key=lambda c: c[0])
    return cues


def stamp(t):
    t = max(0.0, t)
    ms = int(round(t * 1000))
    return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def write_srt(cues):
    return '\n'.join('%d\n%s --> %s\n%s\n' % (i + 1, stamp(s), stamp(e), t) for i, (s, e, t) in enumerate(cues))


def shift_file(path, secs):
    """Every line earlier (secs < 0) or later, in the file itself: for everyone."""
    with open(path, 'rb') as f:
        cues = parse_srt(decode(f.read()))
    cues = [[max(0, s + secs), max(0.05, e + secs), t] for s, e, t in cues]
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(write_srt(cues))
    os.replace(tmp, path)
    return len(cues)


# ---------------------------------------------------------------- hearing where people speak

def _channels(ffmpeg, video, stream):
    """The sound's channel count and layout (5.1, stereo...), from ffprobe beside ffmpeg."""
    probe = os.path.join(os.path.dirname(ffmpeg), 'ffprobe') if os.path.dirname(ffmpeg) else 'ffprobe'
    try:
        out = subprocess.run([probe, '-v', 'error', '-select_streams', 'a:%d' % stream, '-show_entries', 'stream=channels,channel_layout',
                              '-of', 'json', video], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60).stdout
        st = (json.loads(out or '{}').get('streams') or [{}])[0]
        return int(st.get('channels') or 0), st.get('channel_layout') or ''
    except Exception:
        return 0, ''


SUB = 5   # (each tenth of a second heard as 5 slices, for how speech rises and falls with each syllable)


def _levels(ffmpeg, video, stream, mix, nice, perchannel):
    """Loudness in the voice range, 50 times a second, of each channel of a mix (pan filter): [[dB, ...] per channel]."""
    n = mix.count('|c')
    base = mix + ',highpass=f=250,lowpass=f=3200,aresample=8000,asetnsamples=n=%d:p=0,' % (8000 // (HZ * SUB))
    if perchannel:
        af = base + 'astats=metadata=1:reset=1:measure_perchannel=RMS_level:measure_overall=none,ametadata=mode=print:file=-'
    else:
        af = base + 'astats=metadata=1:reset=1,ametadata=mode=print:key=lavfi.astats.Overall.RMS_level:file=-'
    cmd = [ffmpeg, '-hide_banner', '-nostats', '-v', 'error', '-i', video, '-map', '0:a:%d' % stream, '-vn', '-sn', '-dn', '-af', af, '-f', 'null', '-']
    if nice and os.path.exists('/usr/sbin/taskpolicy'):
        cmd = ['/usr/sbin/taskpolicy', '-b'] + cmd
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace', preexec_fn=(lambda: os.nice(10)) if nice else None)
    chans, t = [[] for _ in range(n if perchannel else 1)], None
    rate = HZ * SUB
    for line in p.stdout:
        if line.startswith('frame:'):
            m = re.search(r'pts_time:([\d.]+)', line)
            t = float(m.group(1)) if m else None
            continue
        m = re.match(r'lavfi\.astats\.(\d+|Overall)\.RMS_level=(.*)', line.strip())
        if not m or t is None:
            continue
        c = 0 if m.group(1) == 'Overall' else int(m.group(1)) - 1
        if c >= len(chans):
            continue
        v = m.group(2).strip()
        try:
            v = max(-90.0, float(v)) if v not in ('-inf', 'inf', 'nan') else -90.0
        except ValueError:
            v = -90.0
        L, i = chans[c], int(round(t * rate))
        while len(L) < i:
            L.append(L[-1] if L else -90.0)
        L.append(v)
    p.wait()
    err = p.stderr.read().strip()[-200:]
    return chans, err


def speech(ffmpeg, video, stream=0, nice=True):
    """Where people speak in the film, 10 readings a second (0 to 1). Speech, not just sound (John, 13 Nov 2026: "It's important it
    works on difficult cases", Fantasia's few spoken words under a full orchestra):
      * the dialogue: in 5.1 or 7.1 the centre channel, in stereo what's in the middle of both
      * how much it stands out from the rest: the centre against the front pair, the middle against what's to either side;
        narration sits alone in the middle while music spreads across every channel
      * how it rises and falls: speech changes with each syllable, several times a second; music holds its notes
      * each half-minute against its own background, so a loud score or a quiet film doesn't fool it."""
    ch, layout = _channels(ffmpeg, video, stream)
    if ch >= 3 and ('5.1' in layout or '7.1' in layout or '6.1' in layout or 'FC' in layout or ch >= 6):
        mix = 'pan=stereo|c0=FC|c1=0.5*FL+0.5*FR'      # (the dialogue, and the front pair beside it)
    elif ch == 2:
        mix = 'pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0-0.5*c1'   # (the middle, and what's to either side)
    else:
        mix = 'pan=mono|c0=c0'
    lv = None
    two = mix.startswith('pan=stereo')
    try:
        chans, err = _levels(ffmpeg, video, stream, mix, nice, perchannel=two)
        if len(chans[0]) >= HZ * SUB * 60 and (not two or len(chans) > 1 and len(chans[1]) >= HZ * SUB * 60):
            lv = chans
    except Exception as e:
        err = str(e)
    if lv is None and two:   # (an ffmpeg without per-channel measures: each heard on its own)
        a, err = _levels(ffmpeg, video, stream, 'pan=mono|c0=' + mix.split('|c0=')[1].split('|c1=')[0], nice, False)
        b2, _ = _levels(ffmpeg, video, stream, 'pan=mono|c0=' + mix.split('|c1=')[1], nice, False)
        if len(a[0]) >= HZ * SUB * 60:
            lv = [a[0], b2[0] if len(b2[0]) >= HZ * SUB * 60 else []]
    if lv is None:   # (only the whole sound)
        a, err = _levels(ffmpeg, video, stream, 'pan=mono|c0=c0', nice, False)
        lv = [a[0], []] if len(a[0]) >= HZ * SUB * 60 else None
    if lv is None:
        raise RuntimeError('couldn’t hear the film (%s)' % (err or 'no sound'))
    main, other = lv[0], (lv[1] if len(lv) > 1 else [])
    n = len(main) // SUB
    # per tenth of a second: level; how much the loudness varies over half a second around it (a voice comes and goes with every
    # syllable, a held chord doesn't); how fast it changes; and how much it stands out from the rest of the mix
    lev, spr, mod, pro = [], [], [], []
    for k in range(n):
        seg = main[k * SUB:(k + 1) * SUB]
        lev.append(sum(seg) / SUB)
        win = main[max(0, k * SUB - 2 * SUB):k * SUB + 3 * SUB]
        mu = sum(win) / len(win)
        spr.append(math.sqrt(sum((x - mu) ** 2 for x in win) / len(win)))
        prev = main[k * SUB - 1] if k else seg[0]
        mod.append(sum(abs(x - y) for x, y in zip(seg, [prev] + seg[:-1])) / SUB)
        if other and len(other) >= (k + 1) * SUB:
            o = other[k * SUB:(k + 1) * SUB]
            pro.append(sum(seg) / SUB - sum(o) / SUB)
    def smooth(x, w):   # (a running mean over w readings, centred)
        out, acc = [], 0.0
        for i, v in enumerate(x):
            acc += v
            if i >= w:
                acc -= x[i - w]
            out.append(acc / min(i + 1, w))
        h = w // 2
        return out[h:] + [out[-1]] * h
    mod = smooth(mod, 5)
    if pro:
        pro = smooth(pro, 3)
    def norm(x):   # (against the film as a whole: its middle 0, its top tenth 1)
        s2 = sorted(x)
        md, sp = s2[len(s2) // 2], max(1e-6, s2[len(s2) * 9 // 10] - s2[len(s2) // 2])
        return [0.0 if v < md else 1.0 if v > md + sp else (v - md) / sp for v in x]
    spr, mod = norm(spr), norm(mod)
    pro = norm(pro) if pro else []
    blk = 30 * HZ
    floors = []
    for k in range(0, n, blk):   # (near-silence left out: each half-minute's own quiet)
        part = sorted(lev[max(0, k - blk):k + 2 * blk])
        floors.append(part[len(part) // 10])
    out = []
    for i in range(n):
        gate = (lev[i] - floors[i // blk] - 1.0) / 4.0
        gate = 0.0 if gate < 0 else 1.0 if gate > 1 else gate
        f = 0.5 * spr[i] + 0.5 * mod[i]
        out.append(gate * (0.75 * f + 0.25 * pro[i] if pro else f))
    return out


def cue_signal(cues, n):
    """Subtitles as the same 10-a-second readings: 1 while a line shows (for timing against the film's own subtitles)."""
    sig = [0.0] * n
    for s, e, _ in cues:
        for i in range(max(0, int(s * HZ)), min(n, int(e * HZ) + 1)):
            sig[i] = 1.0
    return sig


def fit_pairs(pairs):
    """A ratio and shift from lines placed by hand: [(time in the file, when it's said in the film)], the latest last. One line: a
    shift; two or more far enough apart: the drift too (snapped to a usual frame-rate difference when it's near one). Lines that
    don't agree with each other (a wrong tap, or a version with a cut): the latest one, as a shift."""
    latest = pairs[-1]
    pairs = sorted(pairs)
    if len(pairs) == 1 or pairs[-1][0] - pairs[0][0] < 300:
        return 1.0, latest[1] - latest[0]
    n = len(pairs)
    mt, mf = sum(t for t, _ in pairs) / n, sum(f for _, f in pairs) / n
    r = sum((t - mt) * (f - mf) for t, f in pairs) / (sum((t - mt) ** 2 for t, _ in pairs) or 1)
    near = min(FPS_RATIOS, key=lambda x: abs(x - r))
    if abs(near - r) < 0.002:
        r = near
    if not 0.94 < r < 1.06:   # (no film runs that much faster or slower: the taps disagree)
        return 1.0, latest[1] - latest[0]
    return r, mf - r * mt


def sync_file(path, pairs):
    """The file's lines put where they were heard: pairs of (line number, when it's said in the film). One tap moves them all;
    taps that agree with one steady drift set that; taps that don't (a film in parts, each out by its own amount, like
    Fantasia's versions: John, 13 Nov 2026) each set the lines from there to the next tap."""
    with open(path, 'rb') as f:
        cues = parse_srt(decode(f.read()))
    pts = sorted((cues[i][0], float(t)) for i, t in pairs if 0 <= i < len(cues))
    if not pts:
        raise RuntimeError('which line?')
    r, off = fit_pairs([(cues[i][0], float(t)) for i, t in pairs if 0 <= i < len(cues)])
    worst = max(abs(t * r + off - f) for t, f in pts)
    if len(pts) == 1 or worst < 1.0:
        out = [[max(0.0, s * r + off), max(0.05, e * r + off), t] for s, e, t in cues]
        how = {'ratio': round(r, 5), 'shift': round(off, 2), 'parts': 1}
    else:   # (in parts: each tapped line's shift from it until the next tapped line; before the first, the first's)
        out = []
        for s_, e_, t_ in cues:
            d = pts[0][1] - pts[0][0]
            for t0, f0 in pts:
                if t0 <= s_ + 1e-6:
                    d = f0 - t0
            out.append([max(0.0, s_ + d), max(0.05, e_ + d), t_])
        for k in range(len(out) - 1):   # (no line running into the next where two parts meet)
            if out[k][1] > out[k + 1][0]:
                out[k][1] = max(out[k][0] + 0.3, out[k + 1][0] - 0.02)
        how = {'ratio': 1.0, 'shift': round(pts[0][1] - pts[0][0], 2), 'parts': len(pts)}
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(write_srt(out))
    os.replace(tmp, path)
    return dict(how, lines=len(cues))


# ---------------------------------------------------------------- lining them up

def _prefix(sig):
    m = sum(sig) / len(sig)
    p = [0.0]
    for v in sig:
        p.append(p[-1] + v - m)
    return p


def _score(P, cues, scale, off):
    n, tot = len(P) - 1, 0.0
    for s, e, _ in cues:
        a = int((s * scale + off) * HZ)
        b = int((e * scale + off) * HZ)
        a = 0 if a < 0 else n if a > n else a
        b = 0 if b < 0 else n if b > n else b
        tot += P[b] - P[a]
    return tot


def align(cues, sig, max_off=240.0):
    """The best fit of the subtitles to the speech: a frame-rate ratio, a shift, and a shift of its own for any part that fits
    better so. Returns (new cues, report)."""
    if len(cues) < 20:
        return cues, {'ok': False, 'why': 'too few lines to time'}
    P = _prefix(sig)
    span = (len(sig) / HZ)
    # coarse: a shift each second, on at most 400 of the lines (spread through the film), the plain speed first and the other
    # frame rates only if that isn't clearly it (quick on the old Mac mini: John, 13 Nov 2026, "it takes much too long")
    few = cues if len(cues) <= 400 else [cues[int(i * len(cues) / 400)] for i in range(400)]
    rows = []
    for r in [1.0] + [x for x in FPS_RATIOS if x != 1.0]:
        if cues[-1][1] * r > span + max_off:
            continue
        for k in range(int(-max_off), int(max_off) + 1):
            rows.append((_score(P, few, r, float(k)), r, float(k)))
        if r == 1.0 and len(rows) > 50:
            sc_ = [x[0] for x in rows]
            m_ = sum(sc_) / len(sc_)
            sd_ = math.sqrt(sum((x - m_) ** 2 for x in sc_) / len(sc_)) or 1.0
            if (max(sc_) - m_) / sd_ >= 10:   # (plainly a shift: the other speeds needn't be tried)
                break
    if not rows:
        return cues, {'ok': False, 'why': 'the subtitles are longer than the film'}
    scores = [x[0] for x in rows]
    mean = sum(scores) / len(scores)
    sd = math.sqrt(sum((x - mean) ** 2 for x in scores) / len(scores)) or 1.0
    rows.sort(reverse=True)
    # fine: the best few, to a tenth of a second (on all the lines; the score's measure from the sample's spread)
    best = (-1e18, rows[0][1], rows[0][2])
    for sc, r, k in rows[:4]:
        for d in range(-12, 13):
            o = k + d / 10.0
            v = _score(P, cues, r, o)
            if v > best[0]:
                best = (v, r, o)
    sc, r, off = best
    z = (_score(P, few, r, off) - mean) / sd
    orig = _score(P, cues, 1.0, 0.0)
    report = {'ratio': round(r, 5), 'shift': round(off, 2), 'sure': round(z, 1)}
    common = min(abs(r - x) for x in (1.0, 25 / 23.976, 23.976 / 25)) < 1e-4
    if z < (6.0 if common else 7.5):   # (not clearly better than chance: left as it came; a rarer frame-rate change must be surer still)
        report.update(ok=False, why='couldn’t be sure of the timing, so left as it came')
        return cues, report
    out = [[s * r + off, e * r + off, t] for s, e, t in cues]
    # one big jump part-way (a version with a longer or shorter opening, or a scene more or less): the lines before and after a
    # point each given their own shift, where that fits clearly better than one shift for all
    whole = _score(P, out, 1.0, 0.0)
    def fit(ch, lim=max_off):
        """The shift that fits these lines best, and how far it stands out from the rest of the shifts tried (in spreads):
        a part of the film fits some shift a little better by chance, so a move must stand out the way the whole film's did."""
        vals = [(_score(P, ch, 1.0, float(k)), float(k)) for k in range(int(-lim), int(lim) + 1)]
        bv, bo = max(vals)
        for d in range(-12, 13):
            v = _score(P, ch, 1.0, bo + d / 10.0)
            if v > bv:
                bo, bv = bo + d / 10.0, v
        xs = [v for v, _ in vals]
        m = sum(xs) / len(xs)
        sdv = math.sqrt(sum((x - m) ** 2 for x in xs) / len(xs)) or 1.0
        return bo, bv, (bv - m) / sdv, sdv
    jump = None
    step = max(10, len(out) // 24)
    # (searched for only where some five minutes of the film fit a shift of their own clearly better: quick to check)
    odd = z < 12
    if not odd:
        i0 = 0
        while i0 < len(out) and not odd:
            i1 = i0
            while i1 < len(out) and out[i1][0] - out[i0][0] < 300:
                i1 += 1
            ch = out[i0:i1]
            if len(ch) >= 8:
                base = _score(P, ch, 1.0, 0.0)
                bv = max(_score(P, ch, 1.0, float(k)) for k in range(int(-max_off), int(max_off) + 1) if abs(k) > 2)
                if bv > base + max(8.0, abs(base) * 0.3):
                    odd = True
            i0 = i1
    for i in (range(step, len(out) - step + 1, step) if odd else ()):
        lo, lv, lz, lsd = fit(out[:i])
        ro, rv, rz, rsd = fit(out[i:])
        if abs(lo - ro) < 1.0:
            continue
        # (each side must stand out on its own, and the side that moves must fit clearly better moved than where the whole
        # film put it: Rushmore's last minutes, a song with lines sung, were moved 3 minutes by chance: John, 14 Nov 2026)
        gain_l = (lv - _score(P, out[:i], 1.0, 0.0)) / lsd
        gain_r = (rv - _score(P, out[i:], 1.0, 0.0)) / rsd
        if min(lz, rz) < 5.0 or (abs(lo) >= 1.0 and gain_l < 4.0) or (abs(ro) >= 1.0 and gain_r < 4.0):
            continue
        if lv + rv > whole + max(15.0, abs(whole) * 0.03) and (jump is None or lv + rv > jump[0]):
            jump = (lv + rv, i, lo, ro)
    if jump:
        _, i, lo, ro = jump
        # (the exact line where it changes: around the coarse point, the split that fits best)
        bi, bv = i, -1e18
        for j in range(max(1, i - step), min(len(out) - 1, i + step) + 1):
            v = _score(P, out[:j], 1.0, lo) + _score(P, out[j:], 1.0, ro)
            if v > bv:
                bi, bv = j, v
        for c in out[:bi]:
            c[0] += lo; c[1] += lo
        for c in out[bi:]:
            c[0] += ro; c[1] += ro
        report['jump'] = {'at': round(out[bi][0], 1), 'first': round(off + lo, 1), 'then': round(off + ro, 1)}
    # a part out by its own amount (a different opening, a scene cut or added): each stretch of about a minute and a half tried
    # within 6 seconds either side, moved only where that's clearly better
    parts, i, moved = [], 0, 0
    while i < len(out):
        j = i
        while j < len(out) and out[j][0] - out[i][0] < 90:
            j += 1
        parts.append((i, j))
        i = j
    deltas = []
    for a, b in parts:
        chunk = out[a:b]
        bd = 0.0
        if len(chunk) >= 8:
            # (moved only when that stands out from every other shift within a minute, and clearly beats where it is)
            base = _score(P, chunk, 1.0, 0.0)
            vals = [_score(P, chunk, 1.0, d / 10.0) for d in range(-600, 601, 5)]
            m = sum(vals) / len(vals)
            sdv = math.sqrt(sum((x - m) ** 2 for x in vals) / len(vals)) or 1.0
            bv = base
            for d in range(-60, 61):
                v = _score(P, chunk, 1.0, d / 10.0)
                if v > bv:
                    bd, bv = d / 10.0, v
            if abs(bd) < 0.3 or (bv - base) / sdv < 2.5 or (bv - m) / sdv < 4.0:
                bd = 0.0
        deltas.append(bd)
    for k, (a, b) in enumerate(parts):
        # (a lone stretch unlike both its neighbours, which agree with each other, is more likely chance than a cut)
        if 0 < k < len(parts) - 1 and deltas[k] and deltas[k - 1] == deltas[k + 1] == 0.0 and (b - a) < 15:
            continue
        if deltas[k]:
            for c in out[a:b]:
                c[0] += deltas[k]; c[1] += deltas[k]
            moved += 1
    report.update(ok=True, parts=moved, before=round(orig, 1), after=round(_score(P, out, 1.0, 0.0), 1))
    # (no line overlapping the next after the moves)
    for k in range(len(out) - 1):
        if out[k][1] > out[k + 1][0]:
            out[k][1] = max(out[k][0] + 0.3, out[k + 1][0] - 0.02)
    return [[max(0.0, s), max(0.05, e), t] for s, e, t in out], report


def describe(rep):
    """What was done to the timing, in a few words for the page."""
    if not rep.get('ok'):
        return rep.get('why') or 'timing left as it came'
    bits = []
    r = rep.get('ratio', 1.0)
    if abs(r - 1) > 1e-4:
        bits.append('a different frame rate allowed for')
    mv = lambda x: '%.1f s %s' % (abs(x), 'later' if x > 0 else 'earlier') if abs(x) >= 0.15 else 'left in place'
    if rep.get('jump'):
        j = rep['jump']
        m = int(j['at'] // 60)
        bits.append('the start %s, and from %s on %s' % (mv(j['first']), '%d:%02d' % (m // 60, m % 60) if m >= 60 else '%d min' % m, mv(j['then'])))
    elif abs(rep.get('shift', 0)) >= 0.15:
        bits.append('moved ' + mv(rep['shift']))
    if rep.get('parts'):
        bits.append('%d part%s set right on its own' % (rep['parts'], '' if rep['parts'] == 1 else 's'))
    return ('Timed to the film: ' + ', '.join(bits)) if bits else 'Timed to the film: already in time'


RATIOS = [1.0, 25 / 23.976, 23.976 / 25, 25 / 24, 24 / 25, 24 / 23.976, 23.976 / 24]


def align_to_ref(ref, cues, ratios=RATIOS):
    """English subtitle lines timed by another subtitle made for this very file, in any language (its lines start when the film's lines
    are said, whatever the words): the one speed and offset at which most English lines start where its lines do, then each English line
    that lands on one of its lines given that line's exact times (John, 22 Nov 2026, "If there are subtitles in any language from that file
    but no English they will be useful for timing the English subtitles"). Returns (share of English lines landing on one, how many,
    the lines retimed, what was done)."""
    import bisect
    from collections import Counter
    rs = sorted((float(a), float(b)) for a, b, _ in ref)
    st = [a for a, _ in rs]
    if len(st) < 20 or len(cues) < 20:
        return 0.0, 0, cues, ''
    sample = cues[::max(1, len(cues) // 400)]
    best = (0, 1.0, 0.0)
    for r in ratios:
        h = Counter()
        for c in sample:
            for s in st:
                h[round((s - r * c[0]) * 5)] += 1
        for k in list(h):
            n = h[k] + h.get(k - 1, 0) + h.get(k + 1, 0)
            if n > best[0]:
                best = (n, r, k / 5.0)
    _, r, b = best

    def near(t):
        i = bisect.bisect_left(st, t)
        c = [j for j in (i - 1, i) if 0 <= j < len(st)]
        return min(c, key=lambda j: abs(st[j] - t)) if c else None
    for _ in range(2):   # (fine-tuned on the lines that land within a little over half a second)
        pr = []
        for c in cues:
            j = near(r * c[0] + b)
            if j is not None and abs(st[j] - (r * c[0] + b)) <= .6:
                pr.append((c[0], st[j]))
        if len(pr) < 20:
            break
        mx = sum(x for x, _ in pr) / len(pr)
        my = sum(y for _, y in pr) / len(pr)
        vx = sum((x - mx) ** 2 for x, _ in pr)
        if vx <= 0:
            break
        r2 = sum((x - mx) * (y - my) for x, y in pr) / vx
        if abs(r2 / r - 1) > .003:
            break
        r, b = r2, my - r2 * mx
    # (each English line that lands on one of its lines given that line's times; each that doesn't (split or joined differently, the
    # English made for another copy) moved by as much as the landed lines either side of it were, in proportion, not by the whole film's
    # one timing: Lady Snowblood 2, 66% landed, John, 22 Nov 2026, "isn't good. Why?")
    # (a line counts as landed only among others landing at the same timing, four of any six in a row: by chance alone one in eight lands
    # near some line of the other; and where the English copy is cut differently, a part at another timing found the same way, the other
    # subtitle being this very file's own timing)
    anchor = {}

    def land(r_, b_, free):
        hits = {}
        for n in free:
            s1 = r_ * cues[n][0] + b_
            j = near(s1)
            if j is not None and abs(st[j] - s1) <= .3:
                hits[n] = (st[j] - cues[n][0], rs[j][1], abs(st[j] - s1))
        keep = {}
        for n in hits:   # (by the lines' own order in the subtitle, so a line's neighbours are its neighbours)
            for k in range(n - 5, n + 1):
                if sum(1 for m in range(k, k + 6) if m in hits) >= 4:
                    keep[n] = hits[n]
                    break
        return keep
    anchor.update(land(r, b, range(len(cues))))
    for _ in range(6):   # (further parts at their own timings, each a run of lines, while any are found)
        free = [n for n in range(len(cues)) if n not in anchor]
        if len(free) < 8:
            break
        h = Counter()
        for n in free[::max(1, len(free) // 300)]:
            for s_ in st:
                h[round((s_ - r * cues[n][0]) * 5)] += 1
        got = {}
        for k_, _ in h.most_common(5):
            got = land(r, k_ / 5.0, free)
            if len(got) >= 8:
                break
        if len(got) < 8:
            break
        anchor.update(got)
    keys = sorted(anchor)
    out = []
    for n, (s0, e0, t) in enumerate(cues):
        if n in anchor:
            d, rend, _ = anchor[n]
            s1, e1 = s0 + d, e0 + d
            if abs(rend - e1) <= .6:
                e1 = rend
        else:
            i = bisect.bisect_left(keys, n)
            lo = keys[i - 1] if i > 0 else None
            hi = keys[i] if i < len(keys) else None
            if lo is not None and hi is not None:
                a0, a1 = cues[lo][0], cues[hi][0]
                w = (s0 - a0) / (a1 - a0) if a1 > a0 else 0
                d = anchor[lo][0] + w * (anchor[hi][0] - anchor[lo][0])
            elif lo is not None or hi is not None:
                d = anchor[lo if lo is not None else hi][0]
            else:
                d = (r - 1) * s0 + b
            s1, e1 = s0 + d, e0 + d
        out.append((max(0, s1), max(s1 + .3, e1), t))
    hit = len(anchor)
    miss = sorted(v[2] for v in anchor.values())
    gap = max([cues[keys[i + 1]][0] - cues[keys[i]][0] for i in range(len(keys) - 1)] or [0])
    how = ('timed by a subtitle made for this very file: moved %+.1f s%s; %d of %d lines on its lines (typically %.2f s out before), the rest '
           'between them; the longest stretch with none %d s' % (b, '' if abs(r - 1) < .0005 else ', at %.4fx speed' % r, hit, len(cues),
                                                                  miss[len(miss) // 2] if miss else 0, gap))
    return hit / len(cues), hit, out, how


# ---------------------------------------------------------------- when people speak
# (a subtitle's timing tested against when people speak in the film itself, whatever its language and whatever the words: a subtitle in
# any language whose lines start when people speak in this copy is made for this copy, and the English can be timed by it; and English
# ones can be lined up by it directly. Whisper only after that, the last resort: John, 22 Nov 2026, "whisper should be the rarest case -
# better to find other subtitles in other languages first - whisper only as a last resort")
STEP = 0.1   # (seconds a frame)


def speech_levels(path, ff='ffmpeg', timeout=1800):
    """The loudness of the film's voices, a tenth of a second at a time (its first soundtrack, the speech band only), by ffmpeg."""
    cmd = [ff, '-nostdin', '-v', 'error', '-i', path, '-map', '0:a:0', '-ac', '1', '-ar', '8000',
           '-af', 'highpass=f=300,lowpass=f=3000,asetnsamples=n=800:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-',
           '-f', 'null', '-']
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    out = []
    for l in r.stdout.splitlines():
        if l.startswith('lavfi.astats.Overall.RMS_level='):
            v = l.split('=', 1)[1].strip()
            try:
                out.append(float(v) if v not in ('-inf', 'inf', 'nan') else -120.0)
            except ValueError:
                out.append(-120.0)
    return out


def speech_levels_parts(path, ff='ffmpeg', dur=0, parts=4, seg=360, timeout=900):
    """The same, for four stretches of the film only (six minutes each, spread through it), read straight from those places: the whole
    film's sound took half an hour and more from the G-Drive while it was converting others (Mandabi, 22 Nov 2026). The rest left unknown
    (None)."""
    if not dur or dur < parts * seg * 1.5:
        return speech_levels(path, ff, timeout=timeout * 2)
    out = [None] * int(dur / STEP + 1)
    for q in range(parts):
        t0 = max(0.0, dur * (q + .5) / parts - seg / 2)
        cmd = [ff, '-nostdin', '-v', 'error', '-ss', '%.2f' % t0, '-t', str(seg), '-i', path, '-map', '0:a:0', '-vn', '-sn', '-dn', '-ac', '1', '-ar', '8000',
               '-af', 'highpass=f=300,lowpass=f=3000,asetnsamples=n=800:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-',
               '-f', 'null', '-']
        r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
        k = int(round(t0 / STEP))
        for l in r.stdout.splitlines():
            if l.startswith('lavfi.astats.Overall.RMS_level='):
                v = l.split('=', 1)[1].strip()
                try:
                    v = float(v) if v not in ('-inf', 'inf', 'nan') else -120.0
                except ValueError:
                    v = -120.0
                if 0 <= k < len(out):
                    out[k] = v
                k += 1
    return out


def speech_mask(levels):
    """(frames when someone's likely speaking, as the bits of one number; how many frames): those louder in the speech band than the
    film's middle (its quiet stretches, music and effects mostly fall below or are brief)."""
    if not levels:
        return 0, 0
    s = sorted(v for v in levels if v is not None)   # (only the stretches listened to)
    if not s:
        return 0, 0
    thr = s[int(len(s) * .55)]
    m = 0
    for i, v in enumerate(levels):
        if v is not None and v > thr and v > -60:
            m |= 1 << i
    return m, len(levels)


def cue_mask(cues, n, ratio=1.0, offset=0.0):
    m = 0
    for c in cues:
        a = int(round((c[0] * ratio + offset) / STEP))
        b = int(round((c[1] * ratio + offset) / STEP))
        a, b = max(0, a), min(n, b)
        if b > a:
            m |= ((1 << (b - a)) - 1) << a
    return m


def known_mask(levels):
    """The frames listened to (all of them, for a whole film)."""
    k = 0
    for i, v in enumerate(levels):
        if v is not None:
            k |= 1 << i
    return k


def speech_fit(cues, mask, n, ratios=None, span=600, known=None):
    """How well a subtitle's lines sit on when people speak: for each speed tried and each shift up to span frames either way, how many
    of its frames fall on speech. Returns the best: {ratio, offset (s), z (how far above the usual), second (the next best elsewhere,
    in the same units), frac (share of its frames on speech)}."""
    best = None
    for r in ratios or RATIOS:
        sm = cue_mask(cues, n, r)
        tot = sm.bit_count()
        if not tot:
            continue
        sc = []
        for k in range(-span, span + 1):
            sh = (sm << k) if k >= 0 else (sm >> -k)
            sc.append((sh & mask).bit_count())
        mean = sum(sc) / len(sc)
        sd = (sum((x - mean) ** 2 for x in sc) / len(sc)) ** .5 or 1.0
        k0 = max(range(len(sc)), key=lambda i: sc[i])
        if known:   # (its share on speech counted in the stretches listened to only)
            sh0 = (sm << (k0 - span)) if k0 >= span else (sm >> (span - k0))
            tot = (sh0 & known).bit_count() or tot
        far = [sc[i] for i in range(len(sc)) if abs(i - k0) > 15]   # (the best elsewhere, more than 1.5 s away)
        res = {'ratio': r, 'offset': round((k0 - span) * STEP, 2), 'z': round((sc[k0] - mean) / sd, 2),
               'second': round(((max(far) if far else mean) - mean) / sd, 2), 'frac': round(sc[k0] / tot, 3)}
        if not best or res['z'] > best['z']:
            best = res
    return best


def shift_cues(cues, ratio, offset):
    return [[c[0] * ratio + offset, c[1] * ratio + offset, c[2]] for c in cues if c[1] * ratio + offset > 0]
