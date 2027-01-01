#!/usr/bin/env python3
"""Films from Google Drive (and TorBox) into Grifflix, by themselves (John, 15 Nov 2026: "perhaps we could integrate google drive instead";
"delete once it's on the g-drive").

Put a film (or a download's folder) in the "Grifflix" folder of your Google Drive. The Mac mini looks every 15 minutes (the
gateway runs this), downloads each one straight onto the G-Drive in the folder the media server wants,

    Grifflix/Films.Name.2015.1080p.mkv  →  /Volumes/G-Drive/Grifflix/Movies/Films Name (2015)/Films Name (2015).mkv

checks the copy is whole (its size), and only then deletes it from Google Drive for good (not to Google's bin, which still counts
against the 15 GB). Subtitles beside a film (.srt) come with it. A film with no year in its name comes too, flagged. The
media server and the site then pick it up by themselves.

    python3 ~/Grifflix/gdrive.py setup     once: rclone put on this Mac and signed in to your Google account
    python3 ~/Grifflix/gdrive.py run       look now (the gateway does this every 15 minutes)
    python3 ~/Grifflix/gdrive.py check     what it would do, nothing changed
    python3 ~/Grifflix/gdrive.py tidy      folders fetched with a website's or squashed name put right
    python3 ~/Grifflix/gdrive.py again ghosts   ones fetched before, whose names have this in them, fetched again next time

It uses rclone, kept in ~/Grifflix with its own settings: on Apple silicon (the Mac mini since 28 Nov 2026) the current one,
else 1.63.1, the last for macOS 10.13 (the 2010 Mac mini's).
"""
import json, os, re, shutil, signal, subprocess, sys, time, unicodedata, urllib.parse, urllib.request, zipfile

HOME = os.path.expanduser('~/Grifflix')
APP = os.environ.get('GRIFFLIX_DIR') or os.path.expanduser('~/Library/Application Support/Grifflix')
RCLONE = os.path.join(HOME, 'rclone')
CONF = os.path.join(HOME, 'rclone.conf')
LOG = os.path.join(HOME, 'gdrive.log')
LOCK = os.path.join(HOME, 'gdrive.lock')
REMOTE, FOLDER = 'gdrive', 'Grifflix'
VERSION = '1.63.1'
VIDEO = ('.mp4', '.mkv', '.m4v', '.mov', '.avi', '.m2ts', '.vob')   # (.m2ts: a Blu-ray's titles, taken from a whole disc (discs, below): 9 Dec 2026;
# .vob: a DVD's titles, each joined from its pieces (dvds, below): 11 Dec 2026)
# (a release's printed matter: Criterion's booklets and inserts, as PDFs or scanned pages: John, 1 Dec 2026, "I have Criterion inserts and booklets
# which should go in the extras of the correct film. They were in torbox, but not sure if they downloaded". Only films and subtitles were ever
# fetched, so none of these came; and a download was deleted from TorBox once its films had, these with it)
DOCS = ('.pdf', '.epub', '.cbz', '.cbr')
PICS = ('.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff')
BOOKLET = r'(?i)booklet|insert|leaflet|liner.?notes|essay|scans?\b|artwork|criterion'


def is_booklet(path):
    """A document, or a picture that's a page of a booklet or insert (by its own name or its folder's), not a download's cover or a site's logo."""
    p_ = str(path or '').lower()
    if p_.endswith(DOCS):
        return True
    return p_.endswith(PICS) and bool(re.search(BOOKLET, path)) and not re.search(r'(?i)\b(yts|yify|rarbg|www\.)', os.path.basename(path))
JUNK = r'(480p|576p|720p|1080p|2160p|4k|uhd|hdr|bluray|blu-ray|brrip|bdrip|webrip|web-dl|webdl|web|hdtv|dvdrip|dvd|x264|x265|h264|h265|hevc|xvid|10bit|aac|ac3|dts|ddp\S*|bdremux|remux|proper|repack|extended|yify|yts)'


def log(*a):
    line = time.strftime('%Y-%m-%d %H:%M ') + ' '.join(str(x) for x in a)
    print(line, flush=True)
    try:
        with open(LOG, 'a', encoding='utf-8') as f:
            f.write(line + '\n')
    except OSError:
        pass


def rc(*args, check=True, capture=True):
    r = subprocess.run([RCLONE, '--config', CONF] + list(args), capture_output=capture, text=True, encoding='utf-8', errors='replace')
    if check and r.returncode:
        raise RuntimeError('rclone %s: %s' % (args[0], (r.stderr or '').strip()[-300:]))
    return r.stdout if capture else ''


def title_of(name):
    """("Title (Year)", has a year) from a file or folder name, as grifflix-add does: the last year in it that isn't the start (titles
    with a number: "Blade Runner 2049 (2017)", "2001 A Space Odyssey 1968"), and everything after it dropped."""
    # (a folder and its file squashed into one name with a lookalike slash, "Folder／File.mkv", as a copy through Google Drive leaves
    # them: the file's own part only; and a website's name in front, "www.UIndex.org - Hamlet …", dropped: John, 15 Nov 2026)
    name = re.split(r'[／/\\]', name)[-1]
    # (only a real website's name: in brackets, starting www, or followed by a dash. "The.Christophers" and "The Secret Agent" had
    # lost "The Ch" and "The Se" as if they were websites: John, 15 Nov 2026)
    tld = r'(?:org|com|net|to|me|cc|tv|io|ws|in|co|uk|nl|se|si|sx|ch|bz)'
    name = re.sub(r'^\s*(?:\[\s*(?:www[ .])?[a-z0-9-]+[ .]' + tld + r'\s*\]|www[ .][a-z0-9-]+[ .]' + tld + r'\b|[a-z0-9-]+[ .]' + tld + r'(?=\s+[-–—]))\s*[-–—]*\s*', '', name, flags=re.I)
    n = re.sub(r'[._]', ' ', os.path.splitext(name)[0] if name.lower().endswith(VIDEO + ('.srt',)) else name)
    m = re.match(r'^\s*[\[(]?((?:19|20)\d\d)[\])]?\s*[-–—]\s*(\S.*)$', n)   # (the year first: "(1974) - Starduct")
    if m:
        return '%s (%s)' % (m.group(2).strip(), m.group(1)), True
    best = None
    for x in re.finditer(r'[\[(]?((?:19|20)\d\d)[\])]?(?= |$)', n):
        if x.start() > 0 and int(x.group(1)) <= time.localtime().tm_year + 1 and n[:x.start()].strip(' -(['):
            best = x
    if best:
        before = n[:best.start()].strip(' -([')
        # (a television strand's name first, the film's own after the year: "BBC Arena 2026 Kim Novak's Vertigo" is Kim Novak's
        # Vertigo. "BBC Arena will never be the title of a film": John, 15 Nov 2026)
        if re.match(r'^(bbc|itv|ch4|channel 4|channel4|c4|more4|sky( arts| documentaries)?|pbs|arte|nat ?geo|national geographic|cnn|hbo|abc|cbs|nbc|rte|s4c|stv)\b', before, re.I):
            after = re.split(r'(?:^|[ \-\[(])' + JUNK + r'\b', n[best.end():], maxsplit=1, flags=re.I)[0].strip(' -)]')
            after = re.sub(r'\s+(MVGroup|org|com)\b.*$', '', after, flags=re.I).strip(' -')
            if re.search(r'[A-Za-z]{2}', after):
                return '%s (%s)' % (after, best.group(1)), True
        return '%s (%s)' % (before, best.group(1)), True
    t = re.split(r'[ \-\[(]' + JUNK + r'\b', n, maxsplit=1, flags=re.I)[0].strip(' -')
    return (t or n).strip(), False


def roots():
    """The media server's films and TV folders."""
    s = json.load(open(os.path.join(APP, 'settings.json')))
    req = urllib.request.Request(s.get('jellyfin', 'http://127.0.0.1:8096') + '/Library/VirtualFolders', headers={'Authorization': 'MediaBrowser Token="%s"' % s['jf_token']})
    out = {}
    for v in json.loads(urllib.request.urlopen(req, timeout=30).read()):
        k = v.get('CollectionType') or ''
        if k in ('movies', 'tvshows') and v.get('Locations') and k not in out:
            out[k] = v['Locations'][0]
    return out


# (a download's extras, in a folder of their own beside the film: each into the film's "Other" folder, not taken for a film: John,
# 16 Nov 2026, Birth's "Making Birth", "Trailer" and the rest, "these need to be automatically added as Extras in the Birth folder")
XDIRS = ('extras', 'extra', 'featurettes', 'featurette', 'behind the scenes', 'deleted scenes', 'interviews', 'trailers', 'shorts', 'other', 'others',
         'bonus', 'bonus features', 'special features', 'supplements')


def extra_of(path):
    """The film's folder in the download, if this file is one of its extras (in an extras folder below it); else None."""
    parts = path.split('/')
    for i in range(1, len(parts) - 1):
        if parts[i].strip().lower() in XDIRS:
            return '/'.join(parts[:i])
    return None


# (an extra in the film's own folder, not in one of the above: its name says so, or it's one of a disc's other titles, smaller than a film;
# never the folder's biggest video. Bob le Flambeur's "Extra - Journal d'un Malfrat.mkv" and Le Million's "title01.mkv" were each offered
# as a copy of their film already here: John, 6 Dec 2026, "There's an already here notice on a few films that are actually extras")
# (and one named only what it is, "Trailer.mkv" or "Teaser 2": Stardust Memories' Trailer.mkv, its download's last file, went in place of the
# film itself, 9 Dec 2026, found 15 Dec)
XNAME = re.compile(r'^\s*(?:(?:extras?|bonus(?: features?)?|featurettes?|supplements?|special features?)\b|(?:interviews?|trailers?|teasers?|deleted scenes?|behind the scenes|'
                   r'(?:the )?making of|commentary|introduction|intro|outtakes?)\s*(?:[-–—:._]|\d{0,2}\s*$)|.*[-_](?:behindthescenes|deleted|featurette|interview|scene|short|trailer|other|extra)$)', re.I)
DISCT = re.compile(r'^(?:title|t)[ _]?\d{1,3}$|_t\d{1,3}$', re.I)   # (MakeMKV's names for a disc's titles: title01, B1_t01)


def side_extras(films):
    """{path: the folder}: each video of a download that's an extra beside its film in the film's own folder (XNAME, DISCT)."""
    by = {}
    for f in films:
        by.setdefault(os.path.dirname(f['Path']), []).append(f)
    out = {}
    for d, fs in by.items():
        if len(fs) < 2 or not d:
            continue
        big = max(fs, key=lambda f: int(f.get('Size') or 0))
        for f in fs:
            stem = os.path.splitext(f['Name'])[0]
            if f is not big and not EP.search(stem) and (XNAME.match(re.sub(r'[._]+', ' ', stem)) or XNAME.match(stem) or (DISCT.search(stem) and int(f.get('Size') or 0) < 1e9)
                                                         or titled_extra(stem, big, d, int(f.get('Size') or 0))):
                out[f['Path']] = d
    return out


# (an extra named after its film: "The Wind - Images.avi", "The Wind - Introduction by Lillian Gish.avi" beside "The Wind (1928).avi", each
# offered as a copy of the film, and so never fetched: John, 7 Dec 2026, "it's refusing to download some extras for the wind". Not a part
# of the film or another version of it, which come named the same way: "Part 2", "CD2", "Director's Cut", "1080p", or a film's size)
XVER = re.compile(r'\b(?:part|pt|cd|dis[ck]|reel|side)\s*\.?\s*(?:\d+|[a-d]|one|two|three|four|i{1,3}|iv)\b|\b\d{3,4}p\b|\b(?:cut|version|edition|extended|theatrical|'
                  r'unrated|uncut|remaster(?:ed)?|restored|colori[sz]ed|dubbed|original|alternate|alt)\b', re.I)


def titled_extra(stem, big, folder, size):
    """Whether a video beside its film is one of its extras by its name: the film's title (as the film or its folder has it), with no
    year, " - ", then what it is; under a quarter of the film's size and a gigabyte, and not a part or version of the film (XVER)."""
    m = re.match(r'^(.+?)\s+[-–—]\s+(\S.*)$', re.sub(r'[._]+', ' ', stem))
    if not m or XVER.search(m.group(2)) or size >= min(1e9, int(big.get('Size') or 0) / 4):
        return False
    if re.search(r'\b(?:19|20)\d\d\b', m.group(1)):   # ("Film (Year) - Label" is how the media server names another version of a film)
        return False
    plain = lambda t: re.sub(r'[^a-z0-9]', '', re.sub(r'\(?\b(?:19|20)\d\d\b\)?', '', unicodedata.normalize('NFKD', t or '').encode('ascii', 'ignore').decode().lower()))
    head = plain(m.group(1))
    return bool(head) and head in (plain(title_of(big['Name'])[0]), plain(title_of(os.path.basename(folder))[0]))


def side_name(name, film=None):
    """Its name in the film's Extras: "Extra - Journal d'un Malfrat.mkv" is "Journal d'un Malfrat.mkv"; a disc's "title01.mkv" is "Disc extra 1.mkv";
    "The Wind - Images.avi", beside the film "The Wind (1928).avi", is "Images.avi"."""
    stem, ext = os.path.splitext(name)
    m = DISCT.search(stem)
    if m:
        return 'Disc extra %d%s' % (int(re.sub(r'\D', '', m.group(0)) or 0), ext)
    if film and not XNAME.match(stem) and not XNAME.match(re.sub(r'[._]+', ' ', stem)):
        t = re.match(r'^(.+?)\s+[-–—]\s+(\S.*)$', re.sub(r'[._]+', ' ', stem))
        if t:
            return t.group(2).strip() + ext
    t = re.sub(r'^\s*(?:extras?|bonus(?: features?)?|special features?)\s*[-–—:._]+\s*', '', stem, flags=re.I).strip()
    return (t or stem) + ext


# (a download that's a whole Blu-ray, as it came off the disc (BDMV/STREAM/00000.m2ts and the rest), never fetched and nothing said why: its
# main title as the film, its other titles as its extras; a series' disc, its episodes in order: John, 9 Dec 2026, The Burmese Harp and The
# Long Farewell, "It should take the whole thing and put other files into extras ... it's a tv series so may be packaged up too. It should
# treat it correctly")
BDS = re.compile(r'^(.*?)/BDMV/STREAM/(\d{5})\.m2ts$', re.I)
SEASON = re.compile(r'(?:^|[ ._\-\[(])(?:S(\d{1,2})(?=[ ._\-\])]|E\d|$)|(?:season|series)[ ._\-]*(\d{1,2})\b|(?:the )?complete(?: series)?\b|(?:mini[ ._-]?)?series\b)', re.I)
DISC_X = 100e6   # (a title smaller than this is a menu's moving picture or a logo, not an extra)


def disc_label(parts):
    """The name a disc goes by, from its download's folders, the first with a year: "[1956, Япония, ..." read as the year it is; a Russian
    tracker's "Бирманская арфа  Biruma no tategoto  The Burmese Harp" by its last part in Latin letters, the English title."""
    best = None
    for s_ in parts:
        s2 = re.sub(r'([\[(](?:19|20)\d\d)\s*[,;]', r'\1 ', s_)
        t, y = title_of(s2)
        m = re.match(r'^(.*?)\s*\((\d{4})\)$', t) if y else None
        body = m.group(1) if m else t
        segs = [x.strip() for x in re.split(r'\s{2,}|\s+/\s+|\s+\|\s+', body) if x.strip()]
        latin = [x for x in segs if re.search(r'[A-Za-z]', x) and not re.search(r'[^\x00-\x7F]', x)]
        if latin and len(latin) < len(segs):
            body = latin[-1]
        t = '%s (%s)' % (body, m.group(2)) if m else body
        if y:
            return t
        best = best or t
    return best or 'Disc'


def disc_order(s_):
    return [int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)', s_)]


def discs(items):
    """Each whole Blu-ray in a download: ([its titles to fetch, each named for what it is], {an extra's path: its disc's folder}, [trouble]).
    The main title (the biggest) is the film, named for the download; its other titles of 100 MB or more are its extras, in order (Disc extra
    1, 2 ...). A series' disc ("S01", "Season 2", "Complete Series" in its name): the titles of about an episode's size are its episodes in
    order, numbered on across the download's discs, a "Play all" (all of them one after another) left out, the rest its extras. A film in
    pieces (seamless branching: no title near the whole) isn't taken, and says so."""
    by = {}
    for x in items:
        m = BDS.match(x['Path'])
        if m:
            by.setdefault(m.group(1), []).append(dict(x, _n=int(m.group(2)), _sz=max(0, int(x.get('Size') or 0))))
    vids, side, bad, epn, xn = [], {}, [], {}, {}
    for root in sorted(by, key=disc_order):
        parts = root.split('/')
        top = parts[0]
        stream = root + '/BDMV/STREAM'
        titles = sorted([x for x in by[root] if x['_sz'] >= DISC_X], key=lambda x: x['_n'])
        if not titles:
            continue
        sm = next((SEASON.search(p_) for p_ in parts if SEASON.search(p_)), None)
        if sm:   # (a series' disc)
            raw = next(p_ for p_ in parts if SEASON.search(p_))
            show = disc_label([re.sub(r'[._]+', ' ', raw[:SEASON.search(raw).start()]).strip(' -([') or raw] + parts)
            show = re.sub(r'\s*\((?:19|20)\d\d\)$', '', show) if not re.search(r'(?:19|20)\d\d', raw[:SEASON.search(raw).start()]) else show
            sn = int(sm.group(1) or sm.group(2) or 1)
            big = [x for x in titles if x['_sz'] >= 300e6]
            szs = sorted(x['_sz'] for x in big)
            med = szs[len(szs) // 2] if szs else 0
            eps = [x for x in big if .5 * med <= x['_sz'] <= 1.8 * med]
            playall = [x for x in big if x not in eps and len(eps) >= 2 and abs(sum(e['_sz'] for e in eps) - x['_sz']) <= .08 * x['_sz']]
            if len(eps) >= 2:
                k_ = (show, sn)
                for e in eps:
                    epn[k_] = epn.get(k_, 0) + 1
                    vids.append(dict(e, Name='%s S%02dE%02d.m2ts' % (show, sn, epn[k_])))
                for x in titles:
                    if x not in eps and x not in playall:
                        xn[top] = xn.get(top, 0) + 1
                        vids.append(dict(x, Name='title%02d.m2ts' % xn[top]))
                        side[x['Path']] = stream
                continue
        main = max(titles, key=lambda x: x['_sz'])
        whole = sum(x['_sz'] for x in titles if x['_sz'] >= 300e6)
        if main['_sz'] < .5 * whole:
            bad.append('Not taken from TorBox: %s is a whole Blu-ray whose film is in pieces (its biggest title is %.1f GB of %.1f GB): it needs '
                       'another copy, or ripping with MakeMKV' % (top, main['_sz'] / 1e9, whole / 1e9))
            continue
        vids.append(dict(main, Name=disc_label([top] + parts[1:]) + '.m2ts'))
        for x in titles:
            if x is not main:
                xn[top] = xn.get(top, 0) + 1
                vids.append(dict(x, Name='title%02d.m2ts' % xn[top]))
                side[x['Path']] = stream
    for v in vids:
        v.pop('_n', None)
        v.pop('_sz', None)
    return vids, side, bad


# (a download that's a whole DVD, as it came off the disc (VIDEO_TS/VTS_01_1.VOB and the rest): John, 11 Dec 2026, "I have the criterion disc of
# the complete mr Arkadin coming in but in Vob form. Can we get that into a suitable format?". Each title set's pieces (VTS_01_1.VOB,
# VTS_01_2.VOB ... a GB each) are one title, fetched in turn and joined; its menus (VIDEO_TS.VOB, VTS_01_0.VOB) left)
DVDS = re.compile(r'^(.*?)/VIDEO_TS/VTS_(\d\d)_([1-9])\.VOB$', re.I)


def dvds(items):
    """Each whole DVD in a download: ([its titles to fetch, each with its pieces in order], {an extra's path: its film's folder}, [trouble]).
    The biggest title of the download's first disc is the film, named for the download; the disc's other titles of 100 MB or more are its
    extras (Disc 1 extra 1, 2 ...). A set of several discs is one film: each later disc's biggest title is an extra too, named for its disc
    (Disc 2 ...), and its other titles after it (Disc 2 extra 1 ...). A series' disc: its titles of about an episode's size its episodes,
    as a Blu-ray's are."""
    by = {}
    for x in items:
        m = DVDS.match(x['Path'])
        if m:
            by.setdefault(m.group(1), {}).setdefault(m.group(2), []).append(dict(x, _p=int(m.group(3))))
    vids, side, bad, epn = [], {}, [], {}
    film_of = {}   # (each download's film: its folder, for the later discs' titles)
    disc_no, n_discs = {}, {}
    for root in by:
        n_discs[root.split('/')[0]] = n_discs.get(root.split('/')[0], 0) + 1
    for root in sorted(by, key=disc_order):
        parts = root.split('/')
        top = parts[0]
        vts_dir = root + '/VIDEO_TS'
        titles = []
        for n_, ps_ in sorted(by[root].items()):
            ps_ = sorted(ps_, key=lambda x: x['_p'])
            sz_ = sum(max(0, int(x.get('Size') or 0)) for x in ps_)
            if sz_ >= DISC_X:
                titles.append(dict(ps_[0], Size=sz_, parts=[x['Path'] for x in ps_], _sz=sz_, _n=int(n_)))
        if not titles:
            continue
        disc_no[top] = disc_no.get(top, 0) + 1
        dn = disc_no[top]
        # (its name among the extras: "Disc 2", and what its folder says it is beyond the film's own name, "Disc 2 - Corinth Version"; never a
        # year, or it would be taken for a film in its own right)
        dname = 'Disc %d' % dn if n_discs.get(top, 1) > 1 else 'DVD'
        if len(parts) > 1:
            own_ = re.sub(r'\s*\((?:19|20)\d\d\)$', '', disc_label([top])).lower()
            left_ = re.sub(r'[._]+', ' ', parts[-1])
            left_ = re.sub(r'[\[(]?\b(?:19|20)\d\d\b[\])]?', ' ', left_)
            left_ = re.sub(re.escape(own_), ' ', left_, flags=re.I) if own_ else left_
            left_ = re.sub(r'\b(?:dis[ck]|dvd|d)\s*\d+\b|\bcriterion(?: collection)?\b|\bdvd\d*\b|\b(?:ntsc|pal|r[0-9])\b', ' ', left_, flags=re.I)
            left_ = re.sub(r'[/:\\]', '-', re.sub(r'\s+', ' ', left_)).strip(' -_.,[]()')
            if left_:
                dname += ' - ' + left_
        # (a series' disc, its titles its episodes: not "The Complete Mr. Arkadin", whose "complete" is the film's three versions)
        raw = next((p_ for p_ in parts if SEASON.search(p_) and SEASON.search(p_).group(0).strip(' ._-[(').lower() not in ('complete', 'the complete')), None)
        sm = SEASON.search(raw) if raw else None
        if sm:   # (a series' disc: as a Blu-ray's, its titles of about an episode's size its episodes, the rest its extras)
            show = disc_label([re.sub(r'[._]+', ' ', raw[:SEASON.search(raw).start()]).strip(' -([') or raw] + parts)
            show = re.sub(r'\s*\((?:19|20)\d\d\)$', '', show) if not re.search(r'(?:19|20)\d\d', raw[:SEASON.search(raw).start()]) else show
            sn = int(sm.group(1) or sm.group(2) or 1)
            szs = sorted(x['_sz'] for x in titles)
            med = szs[len(szs) // 2]
            eps = [x for x in titles if x['_sz'] >= 300e6 and .5 * med <= x['_sz'] <= 1.8 * med]
            if len(eps) >= 2:
                k_ = (show, sn)
                xk = 0
                for x in titles:
                    if x in eps:
                        epn[k_] = epn.get(k_, 0) + 1
                        vids.append(dict(x, Name='%s S%02dE%02d.vob' % (show, sn, epn[k_])))
                    else:
                        xk += 1
                        vids.append(dict(x, Name='%s extra %d.vob' % (dname, xk)))
                        side[x['Path']] = vts_dir
                continue
        main = max(titles, key=lambda x: x['_sz'])
        if top not in film_of:   # (the first disc: its biggest title the film)
            film_of[top] = vts_dir
            # (named for the download, "The Complete Mr. Arkadin (1955)" a set of the film's versions: the film, "Mr Arkadin (1955)")
            fn_ = re.sub(r'\s+', ' ', disc_label([top] + parts[1:])).strip()
            fn_ = re.sub(r'^the complete\s+(?=\S)', '', fn_, flags=re.I) if n_discs.get(top, 1) > 1 else fn_
            vids.append(dict(main, Name=fn_ + '.vob', dvd_disc=dname))
            xk = 0
            for x in titles:
                if x is not main:
                    xk += 1
                    vids.append(dict(x, Name='%s extra %d.vob' % (dname, xk)))
                    side[x['Path']] = vts_dir
        else:   # (a later disc of the same set: all of it the film's extras, its biggest title first, named for its disc)
            vids.append(dict(main, Name='%s.vob' % dname))
            side[main['Path']] = film_of[top]
            xk = 0
            for x in titles:
                if x is not main:
                    xk += 1
                    vids.append(dict(x, Name='%s extra %d.vob' % (dname, xk)))
                    side[x['Path']] = film_of[top]
    for v in vids:
        for k in ('_n', '_sz', '_p'):
            v.pop(k, None)
    return vids, side, bad


EP = re.compile(r'(?:^|[ ._\-\[(])[Ss](\d{1,2})[ ._\-]?[Ee](\d{1,3})(?:[ ._\-]?[Ee]\d{1,3})?(?=$|[ ._\-\])])')
NAMES = os.path.join(HOME, 'fetch-names.json')   # (John's: the right name for a download, found on TMDB from the admin page: John, 15 Nov 2026,
                                                 # "I should be able to use TMDB in the upcoming so it gets added correctly")


def names():
    try:
        return json.load(open(NAMES))
    except (OSError, ValueError):
        return {}


TMDBC = os.path.join(HOME, 'fetch-tmdb.json')   # (what TMDB said for each download's name, so it's asked once)


CRIT_IDS = {}


def crit_ids(series):
    """Criterion's own films (or series), by their TMDB numbers, from the Criterion sheet's list (criterion-tmdb.json)."""
    k = 'tv' if series else 'movie'
    if k not in CRIT_IDS:
        try:
            d = json.load(open(os.path.join(HOME, 'criterion-tmdb.json')))
            CRIT_IDS[k] = {str(v[0]) for v in d.values() if isinstance(v, list) and v and v[0] and (len(v) < 2 or v[1] == k)}
        except (OSError, ValueError):
            CRIT_IDS[k] = set()
    return CRIT_IDS[k]


def crit_by_name(title, series):
    """A Criterion film of this name, whatever the year the download gives, when Criterion has only one of that name: for a download that
    says it's Criterion's but gives another year. The Long Farewell, 1971, came as "The.Long.Farewell.1987.Criterion.Collection", the year it
    was first shown, and matched nothing (John, 9 Dec 2026, "It should treat it correctly"). None when Criterion has none, or more than one."""
    import unicodedata
    name = re.sub(r'\s*\(\d{4}\)$', '', title).strip()
    k_ = re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower())
    if not k_:
        return None
    try:
        d = json.load(open(os.path.join(HOME, 'criterion-tmdb.json')))
    except (OSError, ValueError):
        return None
    kind = 'tv' if series else 'movie'
    hits = [(kk.split('|', 1)[1], v[0]) for kk, v in d.items() if kk.split('|', 1)[0] == k_ and isinstance(v, list) and v and v[0]
            and (len(v) < 2 or v[1] == kind) and re.match(r'^\d{4}$', kk.split('|', 1)[1] if '|' in kk else '')]
    if len({h[1] for h in hits}) != 1:
        return None
    return {'name': name, 'year': int(hits[0][0]), 'tmdb': str(hits[0][1])}


def tmdb_name(title, year, series):
    """A download's name checked on TMDB (through the media server): its exact title when TMDB has one close to it, from the same
    year (a year either side for a film released late in a year). "(1974) - Starduct" came in as Starduct, the download's own
    misspelling (John, 15 Nov 2026: "why was Stardust 1974 renamed Starduct? Very odd"). None when nothing fits well enough."""
    import difflib
    name = re.sub(r'\s*\(\d{4}\)$', '', title).strip()
    y = int(year) if year else None
    s_ = json.load(open(os.path.join(APP, 'settings.json')))
    body = json.dumps({'SearchInfo': dict({'Name': name}, **({'Year': y} if y else {})), 'IncludeDisabledProviders': False}).encode()
    req = urllib.request.Request(s_.get('jellyfin', 'http://127.0.0.1:8096') + '/Items/RemoteSearch/' + ('Series' if series else 'Movie'), data=body, method='POST',
                                 headers={'Authorization': 'MediaBrowser Token="%s"' % s_['jf_token'], 'Content-Type': 'application/json'})
    res = json.loads(urllib.request.urlopen(req, timeout=30).read() or b'[]') or []
    plain = lambda t: re.sub(r'[^a-z0-9]+', ' ', (t or '').lower().replace('&', 'and')).strip()
    best = None
    for r in res[:8]:
        ry = r.get('ProductionYear')
        if y and ry and abs(int(ry) - y) > 1:
            continue
        a_, b_ = plain(name).replace(' ', ''), plain(r.get('Name')).replace(' ', '')
        # (the same name but for punctuation, spaces and capitals: "Dead Mans Wire" is Dead Man's Wire. A letter different is another
        # film, or a misspelling ("Hamlet" isn't Hamnet), so not taken: flagged on the admin page, to be named there)
        sc = 1.0 if a_ == b_ else difflib.SequenceMatcher(None, a_, b_).ratio()
        tid = str((r.get('ProviderIds') or {}).get('Tmdb') or '')
        # (Criterion's own, of films of the same name, taken first: "The Scarlet Letter", no year, came in as the 1995 film, TMDB's first
        # answer, not Sjöström's of 1926 from Criterion's list, and so not as a Criterion film: John, 7 Dec 2026, "the Scarlet Letter
        # ... have not been added correctly to criterion")
        crit = tid in crit_ids(series)
        if not y and r is not res[0] and not crit:   # (no year to go by: only TMDB's first answer, or Criterion's, and only the same name)
            continue
        if sc >= .97 and (not best or (sc, crit) > (best[0], best[4])):
            best = (sc, r.get('Name'), ry or y, tid, crit)
    # (and TMDB's number for it: the admin page knows "Il vangelo secondo Matteo" for Criterion's The Gospel According to Matthew by it:
    # John, 21 Nov 2026)
    return {'name': best[1], 'year': best[2], 'tmdb': best[3]} if best else None


def rlog_bytes(part):
    """How much rclone has brought so far, from the last count in its log (part + '.rlog'), or None."""
    try:
        with open(part + '.rlog', 'rb') as f:
            f.seek(0, 2)
            f.seek(max(0, f.tell() - 16384))
            tail = f.read().decode('utf-8', 'replace').splitlines()
        for line in reversed(tail):
            if '"stats"' in line:
                return int(json.loads(line)['stats'].get('bytes') or 0)
    except (OSError, ValueError, KeyError, TypeError):
        pass
    return None


STAGE = os.path.join(HOME, 'incoming')   # (downloads made on the Mac's own disk, then moved to the G-Drive whole)


def stage_for(part, size):
    """Where a download is made: on the Mac's own disk when it has room (several streams at once write all over the file, which its
    disk does at once but the G-Drive can't: it has to fill the file with zeros up to each place first, and the drive jammed, the
    converter and the media server stuck waiting on it: John, 17 Nov 2026, B.F.'s Daughter at 0%), else on the G-Drive in one stream."""
    try:
        os.makedirs(STAGE, exist_ok=True)
        if shutil.disk_usage(STAGE).free > size + 30e9:
            return os.path.join(STAGE, os.path.basename(part))
    except OSError:
        pass
    return None


PAUSED = os.path.join(HOME, 'fetch-paused.json')   # (John's Pause on the admin page's Downloads: there while paused)


def paused():
    """Downloads paused by John from the admin page (John, 10 Dec 2026, "I should have a way to pause current downloads but I don't"):
    the one coming in held where it is, nothing new started and nothing put onto the G-Drive until he resumes."""
    return os.path.exists(PAUSED)


def hold(pr, what):
    """The download in progress (rclone, `pr`) held still while downloads are paused, then carried on from where it was: nothing that has
    come is lost. Its watchdog's clock starts again after, so a long pause isn't taken for a stuck download."""
    try:
        pr.send_signal(signal.SIGSTOP)
    except OSError:
        return
    log('  paused by John on the admin page (%s): held where it is till he resumes' % what)
    status(paused=int(time.time()))
    while paused() and pr.poll() is None:
        time.sleep(5)
    try:
        pr.send_signal(signal.SIGCONT)
    except OSError:
        pass
    status(paused=None)
    log('  resumed: carrying on from where it was')


def wait_unpaused(what):
    """Downloads paused: waited for here, between downloads, until John resumes."""
    if not paused():
        return
    log('Downloads paused by John on the admin page: %s waits till he resumes' % what)
    status(now=None, paused=int(time.time()))
    while paused():
        time.sleep(5)
    status(paused=None)
    log('Downloads resumed')


def watching_lately(secs=300):
    """Someone watching through Grifflix now, or in the last 5 minutes (the gateway's note, fresh every 10 seconds of a film): the G-Drive
    is the film's then. A download finished on the Mac's own disk waits there to go onto it, and one that would be made on it waits to start:
    an 8 GB copy onto the drive stopped a film mid-way (John, 10 Dec 2026, Backrooms, "stopped at 47 minutes ... before suddenly
    restarting"); the converter and the night check already wait."""
    try:
        return time.time() - os.path.getmtime(os.path.join(HOME, 'watching')) < secs
    except OSError:
        return False


def fetch(loc, path, part, show=False, streams=16):
    """One file from TorBox or Google Drive to `part`, as a copy of its folder limited to that one file (by a list, so names with
    [brackets] are taken as they are). Not "copyto" of the file itself: TorBox's WebDAV doesn't answer for a single file, so rclone took
    it for an empty folder, copied nothing and said it had worked; every TorBox download "went missing" (John, 15 Nov 2026). Returns
    what rclone said, for the log, when the file didn't come."""
    folder, name = os.path.split(path)
    tmpd, lst = part + '.d', part + '.list'
    os.makedirs(tmpd, exist_ok=True)
    with open(lst, 'w', encoding='utf-8') as f:
        f.write(name + '\n')
    # (a connection that goes quiet is given up on after 2 minutes, rclone's own way; and a download that takes in nothing for 10 minutes is
    # stopped and started again by the watchdog below, three times, then left for next time so the rest come: John, 17 Nov 2026, House
    # Party "stuck on 75% for a while": rclone hung at 17:35 with 13 more behind it)
    args = [RCLONE, '--config', CONF, 'copy', loc(folder) if folder else loc('').rstrip('/'), tmpd, '--files-from', lst, '--retries', '3',
            '--timeout', '2m', '--contimeout', '30s', '--low-level-retries', '10',
            # (several streams at once: TorBox gives each only about 7 Mbps, so one stream alone was slow (John, 17 Nov 2026, "Why is downloading
            # so slow?"). How far it has got is then rclone's own count, in its log beside the file, not the file's size, which several streams
            # make nearly whole at once (House Party "75%" with nothing coming))
            '--multi-thread-streams', str(streams), '--multi-thread-cutoff', '32M', '--buffer-size', '64M', '--use-json-log', '--log-level', 'NOTICE', '--stats', '10s', '--stats-log-level', 'NOTICE', '--log-file', part + '.rlog']   # (its folder listed, as works, not the one file looked up)

    if path in TB_API and loc('').startswith('torbox:'):   # (not in TorBox's file view: its own link for the file, got through its API)
        kind_, id_, fid_ = TB_API[path]
        conf_ = json.load(open(TORBOX))
        q_ = urllib.parse.urlencode({'token': conf_['key'], {'torrents': 'torrent_id', 'usenet': 'usenet_id', 'webdl': 'web_id'}[kind_]: id_,
                                     'file_id': fid_, 'redirect': 'false'})
        req_ = urllib.request.Request('https://api.torbox.app/v1/api/%s/requestdl?%s' % (kind_, q_), headers={'User-Agent': 'Grifflix'})
        url_ = json.loads(urllib.request.urlopen(req_, timeout=60, context=_ctx()).read() or b'{}').get('data')
        if not (isinstance(url_, str) and url_.startswith('http')):
            raise RuntimeError('TorBox gave no link for it')
        args = [RCLONE, '--config', CONF, 'copyurl', url_, os.path.join(tmpd, name), '--retries', '3', '--timeout', '2m', '--contimeout', '30s',
                '--low-level-retries', '10', '--multi-thread-streams', str(streams), '--multi-thread-cutoff', '32M', '--use-json-log', '--log-level',
                'NOTICE', '--stats', '10s', '--stats-log-level', 'NOTICE', '--log-file', part + '.rlog']

    def written():   # (what has come so far: rclone's own count, from its log; else what's on the disk)
        b_ = rlog_bytes(part)
        if b_ is not None:
            return b_
        n = 0
        for root_, _, files in os.walk(tmpd):
            for f_ in files:
                try:
                    st = os.stat(os.path.join(root_, f_))
                    n += st.st_size
                except OSError:
                    pass
        return n

    def watched(extra, quiet):
        for attempt in range(3):
            pr = subprocess.Popen(args + extra, stdout=None if not quiet else subprocess.DEVNULL, stderr=subprocess.PIPE if quiet else None, text=True, encoding='utf-8', errors='replace')
            errs = []
            if quiet:
                import threading
                threading.Thread(target=lambda: errs.append(pr.stderr.read()), daemon=True).start()
            last, still = -1, time.time()
            while pr.poll() is None:
                for _ in range(6):   # (30 seconds, looked at every 5 for John's Pause)
                    time.sleep(5)
                    if pr.poll() is not None or paused():
                        break
                if pr.poll() is not None:
                    continue   # (done: to its answer below)
                if paused():
                    hold(pr, '%.1f GB so far' % (max(0, written()) / 1e9))
                    last, still = written(), time.time()
                    continue
                w = written()
                if w != last:
                    last, still = w, time.time()
                elif time.time() - still > 600:
                    # (none of it at all in 10 minutes: TorBox isn't giving this one now, so the rest go first and it's tried next round,
                    # not three times over, half an hour with 18 behind it: John, 22 Nov 2026, Madadayo "nothing has come for 16 min")
                    if w <= 0:
                        log('  none of it came in 10 minutes: TorBox isn’t giving it now; the rest first, and this tried again next round')
                        pr.terminate()
                        try:
                            pr.wait(30)
                        except subprocess.TimeoutExpired:
                            pr.kill()
                            pr.wait()
                        shutil.rmtree(tmpd, ignore_errors=True)
                        return 1, 'none of it came from TorBox in 10 minutes (tried again next round)'
                    log('  nothing came for 10 minutes (%.1f GB so far): starting it again%s' % (w / 1e9, '' if attempt < 2 else ' (the last try)'))
                    pr.terminate()
                    try:
                        pr.wait(30)
                    except subprocess.TimeoutExpired:
                        pr.kill()
                        pr.wait()
                    shutil.rmtree(tmpd, ignore_errors=True)
                    os.makedirs(tmpd, exist_ok=True)
                    break
            else:
                time.sleep(.5)
                said_ = ('\n'.join(e for e in errs if e) or '').strip()
                if pr.returncode and not said_:
                    try:
                        def msg_(l_):
                            try:
                                return json.loads(l_).get('msg', '')
                            except ValueError:
                                return l_
                        said_ = '\n'.join(msg_(l_) for l_ in open(part + '.rlog', encoding='utf-8', errors='replace').read().splitlines()[-8:] if re.search(r'error|critical|fatal', l_, re.I))
                    except (OSError, ValueError):
                        pass
                return pr.returncode, said_[-400:]
        return 1, 'nothing came for 10 minutes, three times over'
    try:
        if show:
            rcode, said = watched(['--progress', '--stats-one-line'], False)
            said = said or ''
        else:
            rcode, said = watched([], True)   # (no -v: rclone refuses it beside --log-level, and every download failed at once: 17 Nov 2026)
        r = type('R', (), {'returncode': rcode})()
        got = os.path.join(tmpd, name)
        if os.path.exists(got):
            os.replace(got, part)
        elif r.returncode:
            raise RuntimeError('rclone: %s' % re.sub(r'https?://\S+', '(TorBox’s link)', said or 'it stopped (%d)' % r.returncode))
        return re.sub(r'https?://\S+', '(TorBox’s link)', said or '')
    finally:
        for x_ in (lst, part + '.rlog'):
            try:
                os.remove(x_)
            except OSError:
                pass
        shutil.rmtree(tmpd, ignore_errors=True)


def fetch_parts(loc, paths, part, show=False, streams=16, said_piece=None):
    """A DVD's title, in its pieces as the disc has them (VTS_01_1.VOB, VTS_01_2.VOB ..., a GB each), fetched one after another and joined
    into one file at `part`, in order, as the disc plays them: the pieces are one stream cut at a GB, so joined they are the title whole (John,
    11 Dec 2026, Mr. Arkadin's Criterion DVDs). Each piece comes to `part` itself, as any download does (so its progress, Pause and the
    watchdog work as they do), then is added to the joined file and deleted, so the drive needs only the title and one piece's room.
    `said_piece(i, n, before)` is told as each piece starts, with what has come before it."""
    if len(paths) <= 1:
        return fetch(loc, paths[0], part, show, streams)
    joined, said, before = part + '.join', [], 0
    try:
        with open(joined, 'wb') as out:
            for i, pp in enumerate(paths):
                if said_piece:
                    said_piece(i + 1, len(paths), before)
                said.append(fetch(loc, pp, part, show, streams) or '')
                if not os.path.exists(part):
                    raise RuntimeError('piece %d of %d (%s) didn’t come%s' % (i + 1, len(paths), os.path.basename(pp), (': ' + said[-1][-200:]) if said[-1] else ''))
                with open(part, 'rb') as f_:
                    shutil.copyfileobj(f_, out, 16 << 20)
                before += os.path.getsize(part)
                os.remove(part)
        os.replace(joined, part)
    finally:
        try:
            os.remove(joined)
        except OSError:
            pass
    return '\n'.join(x for x in said if x)


CB = os.path.join(HOME, 'criterion-booklets.json')   # (John's Criterion covers, inserts and booklets: got, unpacked, and what's in them)
CB_TB = 'Criterion Collection - Covers inserts and booklets/Criterion Collection - Covers inserts and booklets.zip'


def criterion_booklets(root):
    """John's Criterion covers, inserts and booklets, one zip of 2 GB in TorBox, got onto the G-Drive beside the films (Grifflix › Criterion
    booklets) and unpacked there, with a list of what's in it kept in criterion-booklets.json, to be put with each film next (John, 1 Dec 2026,
    "I have Criterion inserts and booklets which should go in the extras of the correct film. They were in torbox" and "it is in torbox, I can
    see it": the fetching took only films, and a zip wasn't one). Done once."""
    import zipfile
    try:
        st = json.load(open(CB))
    except (OSError, ValueError):
        st = {}
    if st.get('unpacked'):
        return
    base = os.path.join(os.path.dirname(root.rstrip('/')), 'Criterion booklets')
    os.makedirs(base, exist_ok=True)
    zp = os.path.join(base, os.path.basename(CB_TB))
    if not os.path.exists(zp):
        log('Criterion booklets: getting them from TorBox (2 GB)')
        fetch(lambda p_: 'torbox:' + p_, CB_TB, zp + '.part')
        os.replace(zp + '.part', zp)
        log('Criterion booklets: got (%.1f GB)' % (os.path.getsize(zp) / 1e9))
    out = os.path.join(base, 'Unpacked')
    top = os.path.realpath(out)
    bad = re.compile(r'[:*?"<>|\\]')   # (what the G-Drive's file system can't have in a name)
    listing, n = [], 0
    with zipfile.ZipFile(zp) as z:
        for i in z.infolist():
            nm = i.filename.replace('\\', '/')
            parts = [bad.sub('-', x).strip() for x in nm.split('/') if x and x not in ('.', '..')]
            if i.is_dir() or not parts or parts[0] == '__MACOSX' or parts[-1].startswith('._') or parts[-1] == '.DS_Store':
                continue
            dst = os.path.join(out, *parts)
            if not os.path.realpath(dst).startswith(top + os.sep):
                continue
            listing.append({'name': '/'.join(parts), 'size': i.file_size})
            if os.path.exists(dst) and os.path.getsize(dst) == i.file_size:
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with z.open(i) as f_, open(dst + '.part', 'wb') as g_:
                shutil.copyfileobj(f_, g_, 1 << 20)
            os.replace(dst + '.part', dst)
            n += 1
    st.update(unpacked=int(time.time()), folder=out, files=len(listing), listing=listing)
    json.dump(st, open(CB + '.tmp', 'w'))
    os.replace(CB + '.tmp', CB)
    log('Criterion booklets: %d files unpacked (%d new) into %s' % (len(listing), n, out))


# (a Criterion set's own printed matter, when it comes in its download: The Complete Mr. Arkadin's DVDs came with the set's booklet scanned page by
# page and pictures of its box, case and discs (John, 11 Dec 2026, "It's important the complete mr Arkadin is stored in the right format for the
# criterion collection"). Got beside the zip's (Grifflix › Criterion booklets › From downloads), the booklet's pages made one PDF, and listed in
# criterion-extras-more.json, where the gateway's Criterion covers, inserts and booklets take them up as they do the zip's: put in the film's
# Extras as "Criterion booklet.pdf", "Criterion box cover.jpg" and so on, and the booklet read.)
PRINTED = os.path.join(HOME, 'criterion-extras-more.json')
TB_ITEMS = [None, None]   # (TorBox's file view this run, and where it is: for criterion_printed)


def crit_of_download(name):
    """Criterion's own entry for a download named as its release ("The Complete Mr. Arkadin"), if its name is the title of exactly one of
    Criterion's (its year, if it gives one, a year either side): (spine, title, year), else None."""
    try:
        lst = json.load(open(os.path.join(HOME, 'criterion-list.json')))
    except (OSError, ValueError):
        return None
    plain_ = lambda t: unicodedata.normalize('NFKD', str(t or '')).encode('ascii', 'ignore').decode().lower()
    k_ = lambda t: (lambda x: x[3:] if x.startswith('the') and len(x) > 6 else x)(re.sub(r'[^a-z0-9]', '', plain_(t)))
    nm = re.sub(r'[\(\[][^\)\]]*[\)\]]', ' ', name)
    ym = re.findall(r'\b(19\d\d|20\d\d)\b', nm)
    nm = re.sub(r'\b(19\d\d|20\d\d)\b', ' ', nm)
    nm = re.sub(r'(?i)\b(the\s+)?criterion(\s+collection)?\b|\b(ntsc|pal|dvd\d*|dvd9|dvd5|r1|r2|bd\d*|' + JUNK[1:-1] + r')\b', ' ', re.sub(r'[._]+', ' ', nm))
    want = k_(nm)
    if len(want) < 4:
        return None
    hits = [f for f in lst if k_(f.get('title')) == want and str(f.get('spine') or '').isdigit()
            and (not ym or not re.match(r'^\d{4}$', str(f.get('year') or '')) or abs(int(f['year']) - int(ym[-1])) <= 1)]
    if len({str(f['spine']) for f in hits}) != 1:
        return None
    f = hits[0]
    return int(f['spine']), str(f.get('title') or ''), str(f.get('year') or '')


def printed_kind(path):
    """What a picture or document in a release's download is, by its own name, then its folder's: 'booklet', 'disc', 'box cover', 'inlay',
    'cover'; None if it says nothing (a download's own poster, a site's logo: left)."""
    n_, d_ = os.path.splitext(os.path.basename(path))[0].lower(), os.path.basename(os.path.dirname(path)).lower()
    if re.search(r'\b(yts|yify|rarbg|www)\b', n_):
        return None
    if path.lower().endswith(DOCS) or re.search(r'booklet|insert|leaflet|liner.?notes|essay|^bk\s*\d', n_) or \
            (re.search(r'booklet|insert|leaflet|liner.?notes|essay', d_) and not re.search(r'box|case|dis[ck]|dvd|cover', n_)):
        return 'booklet'
    for t_ in (n_, d_):
        if re.search(r'^(dvd|bd|dis[ck]|blu.?ray)\s*-?\s*\d|\bdis[ck]s?\b|^dvd|^bd\d', t_):
            return 'disc'
        if re.search(r'\bbox|^box', t_):
            return 'box cover'
        if re.search(r'case|inlay|sleeve|wrap|back|spine|tray', t_):
            return 'inlay'
        if re.search(r'cover|front|poster', t_):
            return 'cover'
    return None


def nat_key(name):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', name)]


def jpeg_size(data):
    """A JPEG's width, height and colour channels, from its frame header."""
    i = 2
    while i + 9 < len(data):
        if data[i] != 0xFF:
            i += 1
            continue
        m = data[i + 1]
        if m in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
            return (data[i + 7] << 8) | data[i + 8], (data[i + 5] << 8) | data[i + 6], data[i + 9]
        if m in (0xD8, 0x01) or 0xD0 <= m <= 0xD7:
            i += 2
            continue
        i += 2 + ((data[i + 2] << 8) | data[i + 3])
    raise ValueError('not a JPEG')


def pdf_of_jpegs(jpgs, out, dpi=200):
    """One PDF of these JPEGs, a page each at its own size (dpi), each picture as it is (no re-making): a booklet scanned page by page made
    one booklet, as the zip's are, for the film's page and its reading."""
    pages = []
    for j in jpgs:
        data = open(j, 'rb').read()
        w, h, c = jpeg_size(data)
        pages.append((data, w, h, c))
    buf, offs = bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'), {}
    def obj(i, body):
        offs[i] = len(buf)
        buf.extend(b'%d 0 obj\n' % i + body + b'\nendobj\n')
    n = len(pages)
    obj(1, b'<< /Type /Catalog /Pages 2 0 R >>')
    obj(2, ('<< /Type /Pages /Kids [%s] /Count %d >>' % (' '.join('%d 0 R' % (3 + 3 * k) for k in range(n)), n)).encode())
    for k, (data, w, h, c) in enumerate(pages):
        p_, c_, im = 3 + 3 * k, 4 + 3 * k, 5 + 3 * k
        W, H = w * 72.0 / dpi, h * 72.0 / dpi
        obj(p_, ('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2f %.2f] /Resources << /XObject << /Im0 %d 0 R >> >> /Contents %d 0 R >>' % (W, H, im, c_)).encode())
        cs = ('q %.2f 0 0 %.2f 0 0 cm /Im0 Do Q' % (W, H)).encode()
        obj(c_, b'<< /Length %d >>\nstream\n' % len(cs) + cs + b'\nendstream')
        space = {1: '/DeviceGray', 3: '/DeviceRGB', 4: '/DeviceCMYK /Decode [1 0 1 0 1 0 1 0]'}.get(c, '/DeviceRGB')
        obj(im, ('<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace %s /BitsPerComponent 8 /Filter /DCTDecode /Length %d >>\nstream\n'
                 % (w, h, space, len(data))).encode() + data + b'\nendstream')
    x = len(buf)
    buf.extend(b'xref\n0 %d\n0000000000 65535 f \n' % (2 + 3 * n + 1))
    for i in range(1, 3 + 3 * n):
        buf.extend(b'%010d 00000 n \n' % offs[i])
    buf.extend(b'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (3 + 3 * n, x))
    with open(out + '.part', 'wb') as f:
        f.write(buf)
    os.replace(out + '.part', out)


def as_jpeg(src, dst, most=2400, q=82):
    """A picture as a JPEG, its longer side at most `most`, by macOS's own sips (a JPEG already small enough copied as it is)."""
    if src.lower().endswith(('.jpg', '.jpeg')) and os.path.getsize(src) < 1.5e6:
        shutil.copyfile(src, dst)
        return
    r = subprocess.run(['sips', '-Z', str(most), '-s', 'format', 'jpeg', '-s', 'formatOptions', str(q), src, '--out', dst], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
    if r.returncode != 0 or not os.path.exists(dst) or os.path.getsize(dst) < 1000:
        raise RuntimeError('sips: %s' % (r.stderr or r.stdout or '?').strip()[:160])


def printed_wanted(top, paths):
    """Whether criterion_printed takes a release's booklet and pictures: its films in it, it says it's Criterion's (or is a whole disc with its
    booklet), more than covers among its pictures, and its name is one of Criterion's titles. Another's poster or cover beside a Criterion film
    isn't Criterion's. Only one it takes is kept in TorBox till they've come (torbox_tidy): L'Enfance Nue's Gaumont release, an essay among its
    pictures, was kept there for ever, as nothing ever took it (John, 31 Dec 2026, "a number of other downloads are in torbox that should have
    been deleted")."""
    paths = [str(p_ or '') for p_ in paths]
    if not any(p_.lower().endswith(VIDEO) for p_ in paths):
        return False   # (a release with its film or discs only)
    got = [k for k in (printed_kind(p_) for p_ in paths if p_.lower().endswith(PICS + DOCS) and not DISC_INNER.search(p_)) if k]
    whole_ = any(DISC_INNER.search(p_) for p_ in paths) and 'booklet' in got
    if not got or not (re.search(r'(?i)criterion', top + ' ' + ' '.join(paths)) or whole_) or all(k == 'cover' for k in got):
        return False
    return bool(crit_of_download(top))


def criterion_printed(root):
    """A Criterion release's own booklet and box, case and disc pictures, from its download in TorBox (its films come in as ever): got once
    each, the booklet's pages made one PDF, and listed for the gateway to put in the film's Extras (PRINTED). Not while someone's watching,
    nor while downloads are paused."""
    items, loc = TB_ITEMS
    if not items or not loc or watching_lately() or paused():
        return
    try:
        st = json.load(open(PRINTED))
    except (OSError, ValueError):
        st = {}
    rows, done = st.setdefault('rows', []), st.setdefault('done', {})
    tops = {}
    for x in items:
        tops.setdefault(x['Path'].split('/')[0], {})[x['Path']] = x
    for o in TB_OTHER:   # (and TorBox's own list's, which its file view may not show: got by its own link)
        n_ = str(o.get('name') or '')
        if o.get('done') and '/' in n_ and '..' not in n_.split('/') and o.get('file') is not None:
            tops.setdefault(n_.split('/')[0], {}).setdefault(n_, {'Path': n_, 'Name': n_.split('/')[-1], 'Size': int(o.get('size') or 0),
                                                                 'api': [o.get('kind'), o.get('id'), o.get('file')]})
    inner = re.compile(r'(?i)(^|/)(VIDEO_TS|AUDIO_TS|BDMV|CERTIFICATE)/')
    for top, fs in sorted(tops.items()):
        if top in done and (not done[top].get('err') or time.time() - (done[top].get('at') or 0) < 86400):
            continue
        xs = list(fs.values())
        if not printed_wanted(top, [x['Path'] for x in xs]):
            continue
        got = [(x, printed_kind(x['Path'])) for x in xs if x['Path'].lower().endswith(PICS + DOCS) and not inner.search(x['Path'])]
        got = [(x, k) for x, k in got if k]
        c = crit_of_download(top)
        if not c:
            continue
        spine, title, year = c
        safe = lambda t: re.sub(r'[:*?"<>|\\/]', '-', t).strip()
        base = os.path.join(os.path.dirname(root.rstrip('/')), 'Criterion booklets', 'From downloads', safe('%d-%s' % (spine, title)))
        tmp = os.path.join(HOME, 'printed-tmp')
        shutil.rmtree(tmp, ignore_errors=True)
        os.makedirs(tmp, exist_ok=True)
        os.makedirs(base, exist_ok=True)
        log('%s: Criterion’s %d, its own booklet and pictures (%d files) to go with it' % (top, spine, len(got)))
        new, pages = [], {}
        try:
            for x, k in sorted(got, key=lambda y: nat_key(y[0]['Path'])):
                if watching_lately() or paused():
                    raise InterruptedError
                if x.get('api'):
                    TB_API[x['Path']] = tuple(x['api'])
                local = os.path.join(tmp, '%03d%s' % (len(new) + sum(len(v) for v in pages.values()), os.path.splitext(x['Path'])[1].lower()))
                fetch(loc, x['Path'], local + '.part')
                if not os.path.exists(local + '.part'):
                    raise RuntimeError('%s didn’t come' % x['Path'])
                os.replace(local + '.part', local)
                if k == 'booklet' and not local.endswith(DOCS):
                    pages.setdefault(os.path.dirname(x['Path']), []).append(local)
                    continue
                stem = safe(os.path.splitext(x['Path'][len(top) + 1:].replace('/', ' - '))[0])
                if local.endswith(DOCS):
                    dst = os.path.join(base, stem + os.path.splitext(local)[1])
                    shutil.copyfile(local, dst + '.part')
                    os.replace(dst + '.part', dst)
                else:
                    dst = os.path.join(base, stem + '.jpg')
                    as_jpeg(local, dst + '.part.jpg', most=3000, q=88)
                    os.replace(dst + '.part.jpg', dst)
                new.append([dst, k, [spine], []])
            for d_, ps in sorted(pages.items()):
                jp = []
                for p_ in ps:
                    j_ = os.path.splitext(p_)[0] + '.page.jpg'
                    as_jpeg(p_, j_)
                    jp.append(j_)
                dst = os.path.join(base, safe(('%s booklet' % title) if len(pages) == 1 else '%s - %s' % (title, os.path.basename(d_) or 'booklet')) + '.pdf')
                pdf_of_jpegs(jp, dst)
                new.insert(0, [dst, 'booklet', [spine], []])
                log('  its booklet: %d pages, one PDF (%.0f MB)' % (len(jp), os.path.getsize(dst) / 1e6))
        except InterruptedError:
            log('  held: someone’s watching, or downloads are paused (the rest next time)')
            return
        except Exception as e:   # (tried again in a day, not every few minutes)
            log('  its booklet and pictures: %s' % str(e)[:200])
            done[top] = {'at': int(time.time()), 'err': str(e)[:200] or 'failed'}
            json.dump(st, open(PRINTED + '.tmp', 'w'), ensure_ascii=False)
            os.replace(PRINTED + '.tmp', PRINTED)
            continue
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
        rows[:] = [r_ for r_ in rows if r_[0] not in {n_[0] for n_ in new}] + new
        done[top] = {'at': int(time.time()), 'spine': spine, 'title': title, 'files': [n_[0] for n_ in new]}
        json.dump(st, open(PRINTED + '.tmp', 'w'), ensure_ascii=False)
        os.replace(PRINTED + '.tmp', PRINTED)
        log('  ready for the film: %s' % ', '.join('%s (%s)' % (os.path.basename(n_[0]), n_[1]) for n_ in new)[:400])


def films_root():
    """The films folder, from the media server (as the Mac's own scripts find it)."""
    s = json.load(open(os.path.join(APP, 'settings.json')))
    req = urllib.request.Request(s.get('jellyfin', 'http://127.0.0.1:8096') + '/Library/VirtualFolders', headers={'Authorization': 'MediaBrowser Token="%s"' % s['jf_token']})
    for v in json.loads(urllib.request.urlopen(req, timeout=30).read()):
        if (v.get('CollectionType') or '') == 'movies' and v.get('Locations'):
            return v['Locations'][0]
    raise RuntimeError('the media server has no films folder')


def get_rclone():
    """rclone put in ~/Grifflix, for this Mac: on Apple silicon the current one (the new Mac mini, 28 Nov 2026), else 1.63.1, the last for
    macOS 10.13."""
    import platform
    if platform.machine() == 'arm64':
        url, ver = 'https://downloads.rclone.org/rclone-current-osx-arm64.zip', 'current'
    else:
        url, ver = 'https://downloads.rclone.org/v%s/rclone-v%s-osx-amd64.zip' % (VERSION, VERSION), VERSION
    print('Getting rclone %s…' % ver)
    zp = os.path.join(HOME, 'rclone.zip')
    # (with the certificates Grifflix's other scripts use: python.org's Python has none of its own, and refused the download)
    try:
        import certifi, ssl
        ctx = ssl.create_default_context(cafile=certifi.where())
        with urllib.request.urlopen(url, context=ctx, timeout=300) as r, open(zp, 'wb') as f:
            shutil.copyfileobj(r, f)
    except Exception:
        subprocess.run(['curl', '-fsSL', url, '-o', zp], check=True)   # (or the Mac's own curl)
    with zipfile.ZipFile(zp) as z:
        name = next(n for n in z.namelist() if n.endswith('/rclone'))
        with z.open(name) as src, open(RCLONE, 'wb') as dst:
            shutil.copyfileobj(src, dst)
    os.chmod(RCLONE, 0o755)
    os.remove(zp)


def setup():
    os.makedirs(HOME, exist_ok=True)
    if not os.path.exists(RCLONE):
        get_rclone()
    print('''
Now the sign-in, on your work Mac (it has a browser this Mac's old Safari can't match). In Terminal there, run:

  curl -fsSL https://downloads.rclone.org/rclone-current-osx-arm64.zip -o /tmp/rc.zip && unzip -oq /tmp/rc.zip -d /tmp/rc && /tmp/rc/rclone-*/rclone authorize "drive" "eyJzY29wZSI6ImRyaXZlIn0"

A Google page opens: sign in, allow it. Terminal then shows a long code between "Paste the following into your remote
machine --->" and "<---End paste" (it starts eyJ… or {"access_token"…). Copy all of that one line, paste it here, press Return:
''')
    tok = input('> ').strip()
    if tok.startswith('eyJ'):   # (newer rclone gives it encoded, a long line starting eyJ: the same sign-in inside)
        import base64
        try:
            d = json.loads(base64.urlsafe_b64decode(tok + '=' * (-len(tok) % 4)).decode('utf-8'))
            tok = d.get('token') if isinstance(d, dict) and d.get('token') else json.dumps(d)
            if not isinstance(tok, str):
                tok = json.dumps(tok)
        except Exception:
            pass
    if not (tok.startswith('{') and 'refresh_token' in tok):
        sys.exit('That isn\'t the code: the one long line between "--->" and "<---End paste". Run setup again.')
    rc('config', 'create', REMOTE, 'drive', 'scope=drive', 'token=' + tok, '--non-interactive')
    rc('mkdir', '%s:%s' % (REMOTE, FOLDER))
    print('\nDone: signed in. Put films in the "%s" folder of your Google Drive; the Mac mini fetches them every 15 minutes.' % FOLDER)
    print('To try it now:  python3 ~/Grifflix/gdrive.py run')


def lock_alive():
    """Whether the fetch that holds the lock is still running (an old lock with no number in it: by its age)."""
    try:
        pid = int((open(LOCK).read().split() or ['0'])[0])
    except (OSError, ValueError):
        pid = 0
    if not pid:   # (a lock from an older version: alive while any other fetch is running, however long it takes)
        try:
            ps = subprocess.run(['ps', '-axo', 'pid=,command='], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=10).stdout
            return any('gdrive.py' in l and ' run' in l and int(l.split()[0]) != os.getpid() for l in ps.splitlines() if l.strip())
        except Exception:
            return os.path.exists(LOCK) and time.time() - os.path.getmtime(LOCK) < 6 * 3600
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def run(check=False):
    if os.path.exists(CONF) and not os.path.exists(RCLONE):   # (signed in already, rclone itself not here: moved to a new Mac, where the old
        # Mac's rclone wasn't brought, 28 Nov 2026)
        try:
            get_rclone()
        except Exception as e:
            sys.exit('rclone couldn’t be fetched: %s' % e)
    if not (os.path.exists(RCLONE) and os.path.exists(CONF)):
        sys.exit('Not set up yet: python3 ~/Grifflix/gdrive.py setup')
    if check:   # (a look changes nothing: always done, even while a fetch runs)
        return _run(True)
    try:   # (one at a time: the lock holds the fetch's own number, so one stopped part way, as Hamlet's was, never blocks the rest)
        fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError:
        if lock_alive():
            if sys.stdout.isatty():
                print('A fetch is already running (it was started %d minutes ago). What it\'s doing: tail ~/Grifflix/gdrive.log' % ((time.time() - os.path.getmtime(LOCK)) // 60))
            return
        os.remove(LOCK)
        fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    os.write(fd, ('%d %d pause' % (os.getpid(), int(os.path.getmtime(os.path.abspath(__file__))))).encode())   # (its number, which version it is, and that it holds its own downloads for John's Pause)
    os.close(fd)
    try:
        if not check:
            try:
                darjeeling_tidy()
            except Exception as e:
                log('The Darjeeling Limited’s Extras: %s' % str(e)[:200])
        _run(check)
    finally:
        try:
            os.remove(LOCK)
        except OSError:
            pass


# where films come from: Google Drive's Grifflix folder (each deleted once it's on the G-Drive), and TorBox if it's set up in rclone
# (as "torbox": fetched once and remembered, not deleted: its connection is read-only) (John, 15 Nov 2026: TorBox copied to Google Drive
# through the Mac mini, then fetched again: "ok do it that way", straight onto the G-Drive)
SOURCES = [{'remote': REMOTE, 'path': FOLDER, 'name': 'Google Drive', 'delete': True},
           {'remote': 'torbox', 'path': '', 'name': 'TorBox', 'delete': False}]
SEEN = os.path.join(HOME, 'fetched.json')
UNSEEN_ONCE = ('The Boxer 1997 1080p BluRay HEVC x265 5.1 BONE/', 'The Hunchback Of Notre Dame (1939) [1080p] [BluRay] [YTS.MX]/')
# (downloads never fetched or offered, though left where they are: an AVI copy of Ingmar Bergman Makes a Movie, its five parts in five files,
# the Criterion DVD's own five parts now A Film Trilogy by Ingmar Bergman's extras; when the film made from its first file went, the second
# came in as the film again (11 Dec 2026). John, "It shouldn't be joined if it's not joined on the dvd. It should be added as extras on the
# box set")
NEVER_FETCH = ('torbox:Ingmar.Bergman.Makes.a.Movie.1963.dvdrip_[teko]/',)
MINE = os.path.getmtime(os.path.abspath(__file__))   # (this version: a newer one, put here by Update everything, taken up between films)
STATUS = os.path.join(HOME, 'fetch-status.json')
FIRST = os.path.join(HOME, 'fetch-first.json')   # (John's: the downloads he wants next, from the admin page: John, 15 Nov 2026, "Can I prioritise what's coming in next from torbox?")


TORBOX = os.path.join(HOME, 'torbox.json')   # (John's TorBox key, from the admin page, and whether to delete what's come: never shown again)
GOT = os.path.join(HOME, 'fetched-ok.json')   # (what came whole from TorBox, by its key: a TorBox download is deleted once all of it has come)
CANCEL = os.path.join(HOME, 'fetch-cancelled.json')
CANCEL_NAMES = os.path.join(HOME, 'fetch-cancelled-names.json')   # (when each was cancelled: the gateway's)
CX_GONE = os.path.join(HOME, 'fetch-cancelled-gone.json')
# (releases known to hold another episode or film than their names say: never fetched, but cancelled as John would cancel them, so they're
# deleted from TorBox with what he cancels: [(a pattern of its name, what it really is)]. None now: the copy of Ghosts S06E03 from EZTV
# held episode 1, but the one from UIndex, the same release by its name, is episode 3: John, 15 Dec 2026, "That ghosts is the correct version")
MISNAMED = []
# (and that one, if it was cancelled by the rule there was, cancelled no longer)
try:
    _c = [x for x in json.load(open(CANCEL)) or [] if isinstance(x, str)]
    _g = [x for x in _c if re.search(r'Ghosts[ ._]US[ ._]S06E03[ ._]Died[ ._]Hard', x, re.I)]
    if _g:
        with open(CANCEL + '.tmp', 'w') as _f:
            json.dump([x for x in _c if x not in _g], _f)
        os.replace(CANCEL + '.tmp', CANCEL)
except (OSError, ValueError, TypeError):
    pass   # (each cancelled one deleted from TorBox, and when: for the admin page)
# (John's cancelled downloads deleted from TorBox an hour after he cancels them, so he can bring one back till then: John, 11 Dec 2026,
# "I just cancelled the download of Bladerunner 2049 as I accidentally added a huge file - can relevant downloads be removed"; and those
# he cancelled before, when that left them there, too: "yes do all that")
CX_TB_FROM, CX_TB_WAIT = 0, 3600
# (a copy bigger than this never comes in in a film's place by itself, even one on the Replace list or cut off: it waits for John under
# "Already here". Blade Runner 2049's 83.7 GB 4K remux came in by itself, added to TorBox by mistake: John, 11 Dec 2026, "yes do all that")
AUTO_MAX = 30e9
UPGRADE = os.path.join(HOME, 'fetch-upgrades.json')   # (John's choice for a download of a film already here: replace it with this, or ignore it)   # (John's: downloads he doesn't want, from the admin page, never fetched: John, 17 Nov 2026, "I need to be able to cancel downloads")


def got_ok(key=None):
    """What came whole from TorBox; with a key, that one added."""
    try:
        g_ = json.load(open(GOT))
    except (OSError, ValueError):
        g_ = {}
    if key:
        g_[key] = int(time.time())
        try:
            json.dump(g_, open(GOT + '.tmp', 'w'))
            os.replace(GOT + '.tmp', GOT)
        except OSError:
            pass
    return g_


TB_OTHER = []   # (what torbox_pending saw in TorBox's own list that isn't a film or subtitles: John's booklets and inserts among them)
# (every name in TorBox's file view (its WebDAV), which the fetching reads, by its letters and numbers alone; and the downloads TorBox's own list
# says are ready that its file view doesn't show, so they never came and nothing said why: John, 9 Dec 2026, Belgravia, "It's in TorBox as
# ready to download along with a few others")
TB_SEEN = set()
TB_UNSEEN = []
# (each film and subtitle file of a download ready in TorBox that its file view doesn't show, fetched through TorBox's own API instead:
# "...And God Created Woman (1956)", its name starting with dots, had been ready since 5 Dec and never came: John, 9 Dec 2026, "It's in
# Torbox as ready to download along with a few others". Path -> (kind, its id, the file's id))
TB_API = {}
TB_API_ITEMS = []
# (and kept for the next run: each run asks TorBox's own list only after reading its file view, so what it found then was lost when the run
# ended, and no download its file view hides ever came: John, 11 Dec 2026, "Why can't I download and god created women?")
TB_API_FILE = os.path.join(HOME, 'torbox-api-files.json')


def torbox_pending():
    """What TorBox is still getting, not ready to bring in yet: its file view, which this reads, shows only what it has finished, so the
    admin page's Next showed three while more were on their way (John, 20 Nov 2026, "why does download only show the next 3?"). From its own
    API, with John's key; nothing without one."""
    try:
        conf = json.load(open(TORBOX))
    except (OSError, ValueError):
        return []
    if not conf.get('key'):
        return []
    hd = {'Authorization': 'Bearer ' + conf['key'], 'User-Agent': 'Grifflix'}
    out = []
    del TB_OTHER[:]
    del TB_UNSEEN[:]
    api_ = []
    for kind in ('torrents', 'usenet', 'webdl'):
        try:
            req = urllib.request.Request('https://api.torbox.app/v1/api/%s/mylist?bypass_cache=true' % kind, headers=hd)
            mine = json.loads(urllib.request.urlopen(req, timeout=60, context=_ctx()).read() or b'{}').get('data') or []
        except Exception:
            continue
        for x in mine if isinstance(mine, list) else []:
            # (every file in it that isn't a film or subtitles, finished or not, as TorBox's own list has them: its file view, which the
            # fetching reads, showed none of John's Criterion booklets, though TorBox has them: John, 1 Dec 2026, "it is in torbox, I can see it")
            for f_ in x.get('files') or []:
                n_ = str(f_.get('name') or f_.get('short_name') or '')
                if n_ and not n_.lower().endswith(VIDEO + ('.srt',)):
                    TB_OTHER.append({'download': str(x.get('name') or '?')[:200], 'kind': kind, 'id': x.get('id'), 'file': f_.get('id'), 'name': n_[:300],
                                     'size': int(f_.get('size') or 0), 'done': bool(x.get('download_finished') or x.get('download_present')), 'booklet': is_booklet(n_)})
            if x.get('download_finished') or x.get('download_present'):
                # (ready at TorBox: is it in the file view the fetching reads? By the download's name, or the top folder of any of its files)
                try:
                    if not TB_SEEN:   # (its file view not read this time: nothing to compare with)
                        raise LookupError
                    fs_ = x.get('files') or []
                    names_ = {str(x.get('name') or '')} | {str(f_.get('name') or '').split('/')[0] for f_ in fs_} | {os.path.splitext(str(f_.get('short_name') or ''))[0] for f_ in fs_}
                    if not ({tb_norm(n_) for n_ in names_ if n_} & TB_SEEN):
                        vids_ = [f_ for f_ in fs_ if str(f_.get('name') or f_.get('short_name') or '').lower().endswith(VIDEO)]
                        TB_UNSEEN.append({'name': str(x.get('name') or '?')[:200], 'kind': kind, 'id': x.get('id'), 'state': str(x.get('download_state') or '')[:40],
                                          'files': len(fs_), 'films': len(vids_), 'gb': round((x.get('size') or 0) / 1e9, 1), 'added': str(x.get('created_at') or '')[:19],
                                          'first': [str(f_.get('name') or f_.get('short_name') or '')[:160] for f_ in fs_[:3]]})
                        for f_ in fs_:
                            n_ = str(f_.get('name') or '')
                            if n_.lower().endswith(VIDEO + ('.srt',)) and f_.get('id') is not None and '/' in n_ and '..' not in n_.split('/')[1:]:
                                api_.append({'Path': n_, 'Name': n_.split('/')[-1], 'Size': int(f_.get('size') or 0), 'api': [kind, x.get('id'), f_.get('id')]})
                except Exception:
                    pass
                continue
            out.append({'name': str(x.get('name') or '?')[:160], 'pct': round(float(x.get('progress') or 0) * 100), 'state': str(x.get('download_state') or '')[:40],
                        'eta': int(x.get('eta') or 0), 'gb': round((x.get('size') or 0) / 1e9, 1)})
    if TB_SEEN:   # (only when its file view was read this time: else those already shown there would be fetched twice over)
        TB_API_ITEMS[:] = api_
        try:
            json.dump(api_, open(TB_API_FILE, 'w'))
        except OSError:
            pass
    return out[:60]


def tb_norm(n):
    """A TorBox download's name by its letters and numbers alone, as its own list and its WebDAV both have it."""
    import unicodedata
    return re.sub(r'[^0-9a-z]+', '', unicodedata.normalize('NFKD', str(n or '')).encode('ascii', 'ignore').decode().lower())


DISC_INNER = re.compile(r'(?i)(^|/)(VIDEO_TS|AUDIO_TS|BDMV|CERTIFICATE)/')   # (a disc's own folders: its menus' pictures in them aren't a booklet)


def torbox_tidy(listing, keep=(), only=None):
    """Each TorBox download whose films and extras have all come whole into Grifflix, deleted from TorBox through its own API (its WebDAV
    is read-only), when John has switched it on (John, 17 Nov 2026: "can films be deleted from torbox automatically when downloaded?").
    One whose film was already in Grifflix, or didn't come, is left; one John cancelled goes an hour after he cancelled it
    (cancelled_drops). With only (download names): just those, straight after one of their films has gone onto the G-Drive, not at the
    end of the whole run, hours later for a big one, TorBox's space held all that time (John, 11 Dec 2026, "torbox downloads need to delete
    from torbox as soon as finished rather than waiting as it holds up the space")."""
    try:
        conf = json.load(open(TORBOX))
    except (OSError, ValueError):
        return
    if not (conf.get('auto') and conf.get('key')):
        return
    tops = {}
    for f in listing:
        tops.setdefault(f['Path'].split('/')[0], []).append('torbox:%s|%d' % (f['Path'], max(0, int(f.get('Size') or 0))))
    # (a download with a booklet or insert in it isn't "all of it in Grifflix" until that has come too: 1 Dec 2026. Come means its booklet and
    # pictures made for the film (criterion_printed); a disc's own menu pictures aren't a booklet. The Complete Mr. Arkadin, its booklet made,
    # and The Long Farewell's Blu-ray, with only its menus' pictures, were kept for ever: John, 11 Dec 2026, "It also hasn't deleted files that
    # have been downloaded")
    try:
        made_ = {k: v for k, v in ((json.load(open(PRINTED)) or {}).get('done') or {}).items() if v.get('files') and not v.get('err')}
    except (OSError, ValueError, AttributeError):
        made_ = {}
    # (only one criterion_printed takes (printed_wanted): a booklet or picture it never takes never comes, and its download was kept for good,
    # War and Peace's Criterion set (84 GB, a BoxArt.png in it) and L'Enfance Nue's Gaumont release (an essay's picture): John, 1 Jan 2027,
    # "delete the other torbox downloads that should have gone")
    all_ = {}
    for f in list(listing) + list(keep):
        all_.setdefault(f['Path'].split('/')[0], []).append(f['Path'])
    for f in keep:
        t_ = f['Path'].split('/')[0]
        if DISC_INNER.search(f['Path']) or t_ in made_ or not printed_wanted(t_, all_.get(t_) or []):
            continue
        tops.setdefault(t_, []).append('torbox:%s|%d' % (f['Path'], max(0, int(f.get('Size') or 0))))
    have = got_ok()
    # (and what was left there because it's in Grifflix already (an extra or an episode here before), or came before what came whole was
    # kept (fetched-ok.json, from 17 Nov 2026): dealt with, as if it had come. The Darjeeling Limited's new copy, in on 1 Jan 2027, stayed
    # with its 20 extras already here, and 42 downloads fetched 15-17 Nov stayed for good: John, 1 Jan 2027, "delete the other torbox
    # downloads that should have gone")
    try:
        have = dict(have, **{k: v for k, v in (json.load(open(SEEN)) or {}).items() if k.startswith('torbox:')})
    except (OSError, ValueError, AttributeError, TypeError):
        pass
    # (and a copy of a film here that John chose to ignore: dealt with, as if it had come. Ignored, it was only left off the admin page, and
    # stayed in TorBox for good: John, 31 Dec 2026, "a number of other downloads are in torbox that should have been deleted")
    ign = {k for k, v in upgrades().items() if v == 'ignore'}
    ready = [t for t, ks in tops.items() if ks and all(k in have or k in ign for k in ks) and (only is None or t in only)]
    drop = cancelled_drops(listing, have) if only is None else {}   # (and those John cancelled, an hour after: CX_TB_FROM, above)
    targets = ready + [t for t in drop if t not in ready]
    if not targets:
        return
    api = 'https://api.torbox.app/v1/api'
    hd = {'Authorization': 'Bearer ' + conf['key'], 'User-Agent': 'Grifflix', 'Content-Type': 'application/json'}
    def call(path, body=None):
        req = urllib.request.Request(api + path, data=json.dumps(body).encode() if body is not None else None, headers=hd, method='POST' if body is not None else 'GET')
        return json.loads(urllib.request.urlopen(req, timeout=60, context=_ctx()).read() or b'{}')
    gone = []
    for kind, idk, ctl in (('torrents', 'torrent_id', 'controltorrent'), ('usenet', 'usenet_id', 'controlusenetdownload'), ('webdl', 'webdl_id', 'controlwebdownload')):
        try:
            mine = call('/%s/mylist?bypass_cache=true' % kind).get('data') or []
        except Exception as e:
            log('TorBox: couldn’t list its %s (%s)' % (kind, str(e)[:120]))
            continue
        for it in mine if isinstance(mine, list) else []:
            names = {str(it.get('name') or '')} | {str(x.get('name') or '').split('/')[0] for x in it.get('files') or []}
            t = next((t for t in targets if t in names), None)
            if not t:
                # (or by its letters and numbers alone: TorBox's own name has what its WebDAV leaves out, "Stan & Ollie (2018) …" there
                # "Stan  Ollie (2018) …", so it was never deleted: John, 30 Nov 2026, "Stan & Ollie wasn't deleted from torbox")
                nn = {tb_norm(n_) for n_ in names}
                c_ = [t_ for t_ in targets if tb_norm(t_) in nn]
                t = c_[0] if len(c_) == 1 else None
            if not t or t in gone:
                continue
            if t not in drop and any(is_booklet(str(x.get('name') or '')) and not DISC_INNER.search(str(x.get('name') or '')) for x in it.get('files') or []) and \
                    not (names | {t}) & set(made_) and printed_wanted(t, [str(x.get('name') or '') for x in it.get('files') or []]):
                continue   # (a booklet or insert in it, as TorBox's own list has its files: kept till that has come too, 1 Dec 2026; only one
                # criterion_printed takes, never one it doesn't, as that never comes: 31 Dec 2026)
            try:
                r = call('/%s/%s' % (kind, ctl), {idk: it.get('id'), 'operation': 'delete'})
                if r.get('success') is False:
                    raise RuntimeError(r.get('detail') or r.get('error') or 'refused')
                gone.append(t)
                if t in drop:
                    log('TorBox: deleted %s (cancelled by John)' % t)
                    try:
                        G_ = json.load(open(CX_GONE)) or {}
                    except (OSError, ValueError):
                        G_ = {}
                    G_.update({c: int(time.time()) for c in drop[t]})
                    cx_ = cancelled()
                    tmp_ = CX_GONE + '.tmp'
                    json.dump({k: v for k, v in G_.items() if k in cx_}, open(tmp_, 'w'))
                    os.replace(tmp_, CX_GONE)
                else:
                    log('TorBox: deleted %s (%s)' % (t, 'all of it is in Grifflix' if all(k in have for k in tops.get(t) or []) else 'what isn’t in Grifflix is a copy you ignored'))
            except Exception as e:
                log('TorBox: couldn’t delete %s (%s)' % (t, str(e)[:160]))


def _ctx():
    try:
        import certifi, ssl
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return None


def upgrades():
    try:
        return json.load(open(UPGRADE)) or {}
    except (OSError, ValueError):
        return {}


def jf(method, path, **q):
    """The media server, as the Mac's other scripts ask it."""
    st_ = json.load(open(os.path.join(APP, 'settings.json')))
    url = st_.get('jellyfin', 'http://127.0.0.1:8096') + path + ('?' + urllib.parse.urlencode(q) if q else '')
    req = urllib.request.Request(url, method=method, data=b'' if method == 'POST' else None,
                                 headers={'Authorization': 'MediaBrowser Token="%s"' % st_['jf_token'], 'Content-Type': 'application/json'})
    raw = urllib.request.urlopen(req, timeout=120).read()
    return (json.loads(raw) if raw[:1] in (b'{', b'[') else None), st_


RL = {}   # (the Replace tab's films, by their folder: worked out once a fetch)


def rl_key(d):
    # (and in their letters' case: the G-Drive doesn't tell "Pat And Mike (1952)" from "Pat and Mike (1952)", so its whole copy was offered
    # beside it, not fetched in its place: 10 Dec 2026)
    return unicodedata.normalize('NFC', os.path.normcase(d.rstrip('/'))).casefold()   # (the media server's paths and the Mac's own can differ in their accents' form)


def lib_tmdb():
    """{TMDB number: the folder its film is in}, for the library's films: a download TMDB dates a year apart from the folder here (Tongues
    Untied, "(1989)" here, 1990 on TMDB: its whole copy would have come in beside it as a second film, not in its place: 10 Dec 2026)."""
    if RL.get('tm_at', 0) > time.time() - 600:
        return RL.get('tm') or {}
    by = {}
    try:
        r, _ = jf('GET', '/Items', Recursive='true', IncludeItemTypes='Movie', Fields='Path,ProviderIds')
        for x in (r or {}).get('Items', []):
            t = str((x.get('ProviderIds') or {}).get('Tmdb') or '')
            if t and x.get('Path'):
                by.setdefault(t, os.path.dirname(x['Path']))
    except Exception as e:
        log('  The library’s TMDB numbers couldn’t be read (%s)' % str(e)[:120])
        return RL.get('tm') or {}
    RL['tm'], RL['tm_at'] = by, time.time()
    return by


def replace_list():
    """The films on the admin page's Replace tab, worked out as it does (grifflix/admin.html, rpGroup): marked Breaks up, Dolby Vision only,
    picture worth under 2.1, made in H.264 by John's Mac's video chip, or made smaller by Grifflix with picture worth under 5; not those he's
    marked Looks fine. {film's folder: {id, n, worth, g, mins, fps}}, from the library view the admin page reads and the media server's paths."""
    if RL.get('at', 0) > time.time() - 600:
        return RL['by']
    by = {}
    try:
        view = (json.load(open(os.path.join(HOME, 'library-view.json'))) or {}).get('films') or []
        try:
            marks = json.load(open(os.path.join(HOME, 'dark-checks.json'))) or {}
        except (OSError, ValueError):
            marks = {}
        r, _ = jf('GET', '/Items', Recursive='true', IncludeItemTypes='Movie', Fields='Path')
        path = {x['Id']: x.get('Path') or '' for x in (r or {}).get('Items', [])}
        for x in view:
            if x.get('tv') or not path.get(x.get('id')):
                continue
            mk = (marks.get(x['id']) or {}).get('v')
            if mk == 'fine':
                continue
            pic = None
            if x.get('w') and x.get('h'):
                k = x.get('vk') or (max(0, x['mbps'] * 1000 - 192) if x.get('mbps') else 0)
                if k:
                    v = x.get('v') or ''
                    eff = 1.6 if re.search(r'hevc|h265|vp9', v) else 2 if v == 'av1' else 1 if v == 'h264' else .6
                    pic = k * 1000 * eff / (x['w'] * x['h'] * (x.get('fps') or 24)) * (1.3 if (x.get('b') or 8) > 8 else 1)
            w = pic * 1920 * 1080 * 24 / 1e6 if pic is not None else None
            was = x.get('was') or {}
            made = x.get('conv') and not x.get('rp')
            g = ''
            if x.get('cut'):   # (its file stops partway: any whole copy is better)
                g = 'cut'
            elif mk == 'bad':
                g = 'bad'
            elif x.get('hdrt'):
                g = 'dv' if 'only' in x['hdrt'] else ''
            elif w is None:
                g = ''
            elif w < 1.5:
                g = 'vlikely'
            elif w < 2.1:
                g = 'likely'
            elif made and x.get('conv_where') == 'mac' and x.get('v') == 'h264':
                g = 'chip'
            elif made and (not was or (re.match(r'^(H\.264|HEVC)', was.get('v') or '', re.I) and not re.match(r'^H\.264 10-bit', was.get('v') or '', re.I))) and pic < .1:
                g = 'shrunk'
            if g:
                by[rl_key(os.path.dirname(path[x['id']]))] = {'id': x['id'], 'n': x.get('n'), 'y': x.get('y'), 'worth': w, 'g': g,
                                                                      'mins': x.get('mins'), 'fps': x.get('fps') or 24, 'w': x.get('w') or 0, 'h': x.get('h') or 0, 'cut': x.get('cut')}
    except Exception as e:
        log('  (couldn’t work out the Replace list: %s)' % str(e)[:160])
        return RL.get('by') or {}
    RL.update(at=time.time(), by=by)
    return by


def est_worth(name, size, here):
    """A download's picture worth, guessed from its size, its film's length here, and its name (its format, 10-bit, its picture size and its
    sound): as the admin page's picture worth (H.264 at full 1080p, 24 frames a second). None if it can't be told."""
    mins = (here or {}).get('mins')
    if not size or not mins:
        return None
    n = name or ''
    snd = 1500 if re.search(r'dts|truehd|atmos|flac|pcm', n, re.I) else 640 if re.search(r'\b(ac3|eac3|dd(p|\+)?[ ._]?[257]\.?1|5\.1|7\.1)\b', n, re.I) else 192
    k = size * 8 / (mins * 60) / 1000 - snd
    if k <= 0:
        return None
    eff = 1.6 if re.search(r'x265|h[ .]?265|hevc', n, re.I) else 2 if re.search(r'\bav1\b', n, re.I) else .6 if re.search(r'\.vob$|\bmpeg-?2\b', n, re.I) else 1
    if re.search(r'\.vob$', n, re.I):   # (a DVD's title: MPEG-2 at the DVD's own picture size)
        return k * 1000 * eff / (720 * 480 * (here.get('fps') or 24)) * 1920 * 1080 * 24 / 1e6
    # (a 1080p copy made from a UHD Blu-ray says "1080p UHD": 1080p, not 4K (Midsommar, 10 Dec 2026, guessed at a quarter of its worth))
    px = 3840 * 2160 if re.search(r'2160p|\b4k\b', n, re.I) or (re.search(r'uhd', n, re.I) and not re.search(r'1080[pi]|720p', n, re.I)) else \
        1280 * 720 if re.search(r'720p', n, re.I) else 1920 * 1080
    return k * 1000 * eff / (px * (here.get('fps') or 24)) * (1.3 if re.search(r'10.?bit|hdr|dv\b|dovi', n, re.I) else 1) * 1920 * 1080 * 24 / 1e6


def res_of(name):
    """A download's picture width, from its name (2160p, 1080p, 720p, DVD): 0 if it doesn't say."""
    n = name or ''
    return 3840 if re.search(r'2160p|\b4k\b', n, re.I) else 1920 if re.search(r'1080[pi]', n, re.I) else 1280 if re.search(r'720p', n, re.I) else \
        3840 if re.search(r'uhd', n, re.I) else 720 if re.search(r'576p|480p|\bdvd|\.vob$', n, re.I) else 0


def res_here(h):
    """How sharp the picture of a film here is (the Replace list's), as the width of a 16:9 picture as tall: as real_worth's."""
    return max(int(h.get('w') or 0), int(h.get('h') or 0) * 16 // 9) or 1920


TB_GOES = ', and goes from TorBox with the rest of its download'


def real_worth(f, mins=None):
    """A file's picture worth, from what's in it (ffprobe): as the admin page's, and how sharp its picture is, as the width of a 16:9 picture
    as tall (1472 by 1080 is 1920, as sharp as 1920 by 1080). (None, 0) if it can't be read."""
    fp = '/Applications/Jellyfin.app/Contents/MacOS/ffprobe'
    try:
        p = subprocess.run([fp if os.path.exists(fp) else 'ffprobe', '-v', 'error', '-show_entries',
                            'stream=codec_type,codec_name,width,height,pix_fmt,bit_rate,avg_frame_rate:format=duration,bit_rate', '-of', 'json', f],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        j = json.loads(p.stdout)
        v = next(x for x in j['streams'] if x.get('codec_type') == 'video')
        dur = float(j['format'].get('duration') or 0) or (mins or 0) * 60
        k = float(v.get('bit_rate') or 0) / 1000
        if 'mpeg' == (j['format'].get('format_name') or '') or f.lower().endswith('.vob'):   # (a DVD's title: its picture's rate is the disc's
            # most, not what it has; its length the film's here, as a title's joined pieces can say anything)
            dur, k = (mins or 0) * 60 or dur, 0
        if not k and dur:   # (an MKV's picture has no rate of its own: the file's, less its sound)
            k = os.path.getsize(f) * 8 / dur / 1000 - sum(float(a.get('bit_rate') or 192000) / 1000 for a in j['streams'] if a.get('codec_type') == 'audio')
        a_, b_ = (v.get('avg_frame_rate') or '24/1').split('/')
        fps = float(a_) / float(b_ or 1) if float(b_ or 1) else 24
        c = v.get('codec_name') or ''
        eff = 1.6 if c in ('hevc', 'vp9') else 2 if c == 'av1' else 1 if c == 'h264' else .6
        if k <= 0 or not v.get('width') or not v.get('height'):
            return None, 0
        return k * 1000 * eff / (v['width'] * v['height'] * (fps or 24)) * (1.3 if '10' in (v.get('pix_fmt') or '') else 1) * 1920 * 1080 * 24 / 1e6, \
            max(v['width'], v['height'] * 16 // 9)
    except Exception:
        return None, 0


def runtime_of(tid):
    """A film's running time on TMDB, in minutes, as the gateway keeps it (~/Grifflix/tmdb-runtimes.json); 0 if not known."""
    try:
        return int((json.load(open(os.path.join(HOME, 'tmdb-runtimes.json'))).get(str(tid or '')) or {}).get('rt') or 0)
    except (OSError, ValueError, TypeError, AttributeError):
        return 0


def picture_end(f):
    """How far a file's picture really runs, in seconds: read through, the picture copied to nowhere (as the gateway's cut_real), as a
    background job. None if it couldn't be read."""
    ff = '/Applications/Jellyfin.app/Contents/MacOS/ffmpeg'
    ff = ff if os.path.exists(ff) else 'ffmpeg'
    cmd = [ff, '-v', 'error', '-nostdin', '-i', f, '-map', '0:v:0', '-c', 'copy', '-f', 'null', '-', '-progress', 'pipe:1', '-nostats']
    if os.path.exists('/usr/sbin/taskpolicy'):
        cmd = ['/usr/sbin/taskpolicy', '-b'] + cmd
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=1800).stdout
    except Exception:
        return None
    t = [int(l.split('=', 1)[1]) for l in out.splitlines() if l.startswith('out_time_us=') and l.split('=', 1)[1].strip().isdigit()]
    return max(t) / 1e6 if t else None


def same_here(dest):
    """Whether an extra or an episode is here already as another kind of file: converted, an .mp4 where the download has an .mkv. Without
    this, the 20 extras of The Darjeeling Limited, here since 3 Dec 2026 as .mp4s, were set to come in again with its new copy (1 Jan 2027)."""
    d_, n_ = os.path.split(dest)
    s_ = os.path.splitext(n_)[0].casefold()
    try:
        return any(os.path.splitext(x)[0].casefold() == s_ and x.lower().endswith(VIDEO) and not x.startswith('._') for x in os.listdir(d_))
    except OSError:
        return False


def darjeeling_tidy():
    """The Darjeeling Limited's Extras, tidied (John, 1 Jan 2027): its old download's film, 1.6 GB of 3.9 and unreadable, deleted, as John
    said ("Yes"); and each extra that came in a second time with the new copy (set to come in before same_here, above), one copy kept: the
    one here before, unless it stops partway and the new one doesn't. Till 3 Jan, at the start of each fetch, then done."""
    d_ = '/Volumes/G-Drive/Grifflix/Movies/The Darjeeling Limited (2007)/Extras'
    mk_ = os.path.join(HOME, 'darjeeling-tidy.done')
    if os.path.exists(mk_) or not os.path.isdir(d_):
        return
    bad_ = os.path.join(d_, 'The Darjeeling Limited (2007) (1080p BluRay x265 Silence).mkv')
    try:
        if os.path.getsize(bad_) == 1615124608:
            os.remove(bad_)
            log('The Darjeeling Limited: its old download’s unreadable film (1.6 GB) deleted from its Extras, as John said')
    except OSError:
        pass
    try:   # (the converter at one of its extras now: looked at next time)
        cn_ = json.load(open(os.path.join(HOME, 'convert-now.json')))
        if 'Darjeeling' in str(cn_.get('name') or '') and str(cn_.get('state') or '') not in ('', 'idle', 'done'):
            return
    except (OSError, ValueError, AttributeError):
        pass
    by_ = {}
    for x in os.listdir(d_):
        if x.lower().endswith(VIDEO) and not x.startswith('._'):
            by_.setdefault(os.path.splitext(x)[0].casefold(), []).append(os.path.join(d_, x))
    gone_ = []
    for k_, fs_ in by_.items():
        if len(fs_) < 2:
            continue
        fs_.sort(key=os.path.getmtime)   # (the one here before first)
        old_, new_ = fs_[0], fs_[-1]
        if time.time() - os.path.getmtime(new_) < 600:   # (just come: looked at next time)
            continue
        drop_ = new_
        if whole(old_)[0] is False and whole(new_)[0] is not False:
            drop_ = old_
        try:
            os.remove(drop_)
            gone_.append('%s (%s)' % (os.path.basename(drop_), 'the one here before, cut off' if drop_ == old_ else 'the second copy'))
        except OSError as e:
            log('The Darjeeling Limited: %s couldn’t be deleted (%s)' % (os.path.basename(drop_), e))
    if gone_:
        log('The Darjeeling Limited: extras that came in twice, one copy kept: deleted %s' % ', '.join(gone_))
        try:
            jf('POST', '/Library/Refresh')
        except Exception:
            pass
    if time.time() > 1798934400:   # (3 Jan 2027: the new copy long in; done)
        try:
            open(mk_, 'w').write(str(int(time.time())))
        except OSError:
            pass


def whole(f, rt=0):
    """Whether a film's file holds all of it: (True, None, mins) when it does, (False, at, mins) when it stops partway, at about `at` of its
    `mins` minutes; (None, None, None) if it can't be told. A file can say it's 111 minutes long and stop at 47, its index whole and the rest
    of its data missing (John, 10 Dec 2026, Backrooms: "it stops at 47 no matter what I do"): its picture and sound by the index need more
    bytes than the file has (an MP4's index lists every piece; an MKV's tags give each stream's bytes), and nothing can be read from its
    last minute. One that looks cut off that way is read through, and is whole if its picture runs to within 3 minutes of its file's length
    or of the film's own running time (rt, minutes, TMDB's): The Boxer's Blu-ray copy, its sound 7 minutes past its picture, 113.6 of 120.5
    and TMDB's 114, was turned away as cut off (John, 11 Dec 2026, "I thought I'd replaced the boxer but the message to replace is still
    there")."""
    r = whole_(f)
    if r[0] is True:
        ENDS[f] = (r[2] * 60, r[2] * 60)
    if r[0] is not False:
        return r
    end = picture_end(f)
    if end is None:
        return r
    dur = (r[2] or 0) * 60
    ENDS[f] = (end, dur)
    if end >= dur - 180 or (rt and end >= rt * 60 - 180):
        log('  %s: its picture runs to %.1f minutes, %s: whole' % (os.path.basename(f), end / 60, 'its running time on TMDB (%d)' % rt if rt and end < dur - 180 else 'its end'))
        return True, None, r[2]
    return False, round(end / 60, 1), r[2]


ENDS = {}   # (what whole found of a file: how far its picture runs and its length, in seconds)


def keep_end(f, dest, title, rt=0):
    """What whole found of a download, kept where the gateway keeps where films stop (cut-checks.json, as its own read-through), for the
    file as it now is in Grifflix: the gateway's guess from an MKV's tags, which can be far out, isn't then taken for it. Cuckoo, its file
    whole to 102.4 minutes, was said on the Replace tab to stop at 19 (an MKV saying its picture was 17 Mbps, the rate of the disc it was
    made from) till the gateway read it through itself, not while anyone was watching (John, 13 Dec 2026, "admin says cuckoo cuts off after
    19 minutes but doesn't seem to for me")."""
    e_ = ENDS.pop(f, None)
    if not e_ or not dest:
        return
    at_ = os.path.join(HOME, 'cut-checks.json')
    try:
        try:
            c_ = json.load(open(at_))
        except (OSError, ValueError):
            c_ = {}
        c_[dest] = {'size': os.path.getsize(dest), 'end': round(e_[0], 1), 'secs': round(e_[1], 1), 'rt': (rt or 0) * 60, 'errs': 0,
                    'name': title, 'at': int(time.time()), 'by': 'download'}
        json.dump(c_, open(at_ + '.tmp', 'w'))
        os.replace(at_ + '.tmp', at_)
    except (OSError, ValueError, TypeError):
        pass


def whole_(f):
    """whole's quick look: the file's index and size, and its last minute."""
    fp = '/Applications/Jellyfin.app/Contents/MacOS/ffprobe'
    fp = fp if os.path.exists(fp) else 'ffprobe'
    try:
        p = subprocess.run([fp, '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,bit_rate:stream_tags:stream_disposition=attached_pic:format=duration,format_name',
                            '-of', 'json', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        j = json.loads(p.stdout or '{}')
        dur = float((j.get('format') or {}).get('duration') or 0)
        if dur < 60 or (j.get('format') or {}).get('format_name') == 'mpeg':   # (a DVD's title: its index-less stream can't be told this way;
            # its pieces were each checked whole, by their size, as they came)
            return None, None, None
        size, need = os.path.getsize(f), 0.0
        for x in j.get('streams') or []:
            if x.get('codec_type') not in ('video', 'audio') or (x.get('disposition') or {}).get('attached_pic'):
                continue
            t = {k.upper(): v for k, v in (x.get('tags') or {}).items()}
            nb = next((t[k] for k in t if k.startswith('NUMBER_OF_BYTES')), None)
            need += float(nb) if nb else float(x.get('bit_rate') or 0) * dur / 8
        frac = size / need if need else None
        # (its last minute: any picture there, read through the file's own index)
        q = subprocess.run([fp, '-v', 'error', '-select_streams', 'v:0', '-read_intervals', '%.1f%%+40' % max(0, dur - 60), '-show_entries', 'packet=pts_time',
                            '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        late = sum(1 for l in q.stdout.split() if l.strip() and l.strip() != 'N/A' and float(l.strip().rstrip(',')) >= dur - 90)
        if late == 0 or (frac is not None and frac < (0.95 if 'mp4' in ((j.get('format') or {}).get('format_name') or '') else 0.93)):
            return False, round(frac * dur / 60, 1) if frac and frac < 1 else '?', round(dur / 60, 1)
        return True, None, round(dur / 60, 1)
    except Exception:
        return None, None, None


def replace_film(old, new_part, ext, root, title):
    """A better copy put in place of the film already here (John, 17 Nov 2026: "what happens if I download a better version of a film that's
    already there?" ... "yes, that's important"): the old file to Grifflix Originals, as the converter does; the new one beside it, by the old
    one's name. If its name is the same, the media server keeps the same film; if not (another kind of file), the converter's follow-up moves
    its collections, calendar days, lists and progress over to it once the media server has it. Returns where it was put, and where the old
    one was kept."""
    new = os.path.splitext(old)[0] + ext
    old_id = sets_ = added = None
    if new != old:
        try:
            r, st_ = jf('GET', '/Items', Recursive='true', IncludeItemTypes='Movie', Fields='Path,DateCreated', SearchTerm=re.sub(r'\s*\(\d{4}\)$', '', title)[:60])
            it = next((x for x in (r or {}).get('Items', []) if (x.get('Path') or '') == old), None)
            if it:
                old_id, added = it['Id'], it.get('DateCreated')
                bs, _ = jf('GET', '/Items', Recursive='true', IncludeItemTypes='BoxSet')
                sets_ = []
                for b_ in (bs or {}).get('Items', []):
                    kids, _ = jf('GET', '/Items', ParentId=b_['Id'])
                    if any(k.get('Id') == old_id for k in (kids or {}).get('Items', [])):
                        sets_.append(b_['Id'])
        except Exception as e:
            log('  (couldn’t ask the media server about the film it replaces: %s)' % str(e)[:120])
    keep_at = os.path.join(os.path.dirname(root.rstrip('/')), 'Grifflix Originals', os.path.basename(root.rstrip('/')), os.path.relpath(old, root))
    os.makedirs(os.path.dirname(keep_at), exist_ok=True)
    if os.path.exists(keep_at):
        keep_at = os.path.splitext(keep_at)[0] + time.strftime(' (replaced %Y-%m-%d %H%M)') + os.path.splitext(keep_at)[1]
    shutil.move(old, keep_at)
    os.replace(new_part, new)
    if old_id:   # (for the converter's follow-up: everything that was the old film's, moved to the new one once the media server has it)
        try:
            ra = os.path.join(HOME, 'remap-add.json')
            cur = json.load(open(ra)) if os.path.exists(ra) else {}
            cur[old_id] = {'to': new, 'sets': sets_ or [], 'added': added}
            json.dump(cur, open(ra + '.tmp', 'w'))
            os.replace(ra + '.tmp', ra)
        except (OSError, ValueError) as e:
            log('  (couldn’t note it for the follow-up: %s)' % e)
    try:
        st_ = json.load(open(os.path.join(APP, 'settings.json')))
        req = urllib.request.Request(st_.get('jellyfin', 'http://127.0.0.1:8096') + '/Library/Media/Updated', method='POST',
                                     data=json.dumps({'Updates': [{'Path': old, 'UpdateType': 'Deleted'}, {'Path': new, 'UpdateType': 'Created' if new != old else 'Modified'}]}).encode(),
                                     headers={'Authorization': 'MediaBrowser Token="%s"' % st_['jf_token'], 'Content-Type': 'application/json'})
        urllib.request.urlopen(req, timeout=60).read()
    except Exception:
        pass
    return new, keep_at


def cancelled():
    try:
        return set(str(x) for x in json.load(open(CANCEL)))
    except (OSError, ValueError, TypeError):
        return set()


def cancelled_drops(listing, have):
    """Each TorBox download John has cancelled, to be deleted from TorBox (CX_TB_FROM, above): every film in it cancelled, or in Grifflix
    already, so a pack with one film cancelled stays, and an hour gone since. {its top folder: the cancelled entries in it}"""
    cx = cancelled()
    if not cx:
        return {}
    try:
        names = json.load(open(CANCEL_NAMES)) or {}
    except (OSError, ValueError):
        names = {}
    by, out, now = {}, {}, time.time()
    for f in listing:
        by.setdefault(f['Path'].split('/')[0], []).append(f)
    for t, fs in by.items():
        hit, rest = [], True
        for f in fs:
            p = f['Path']
            c = next((c for c in cx if p == c or p.startswith(c.rstrip('/') + '/')), None)   # (a film by its file, a series by its folder)
            if c:
                hit.append(c)
            elif 'torbox:%s|%d' % (p, max(0, int(f.get('Size') or 0))) not in have:
                rest = False
        if not (hit and rest):
            continue
        ats = [int((names.get(c) or {}).get('at') or 0) if isinstance(names.get(c), dict) else 0 for c in hit]
        if min(ats) < CX_TB_FROM or now - max(ats) < CX_TB_WAIT:
            continue
        out[t] = sorted(set(hit))
    return out


def firsts():
    try:
        return [str(x) for x in json.load(open(FIRST))]
    except (OSError, ValueError, TypeError):
        return []


def named_now(p, N, R, root):
    """A download John named on the admin page after this run's list was made: its name, folder and file put right by his name now. The run
    went on all afternoon (29 Nov 2026), its list made at 10:53, and Gharibeh Va Meh and Mortu Nega came in by the downloads' own names,
    left unmatched, though he'd named them The Stranger and the Fog and Those Whom Death Refused: John, "I matched them before but that
    didn't pick up so I just had to do it again from my library". A film's or a series' episode only; an extra goes by its film."""
    mine = N.get(p.get('nkey') or '') or N.get(p.get('path') or '')
    if not mine or not mine.get('name') or p.get('extra') or p.get('xser'):
        return p
    title = re.sub(r'[/:\\]', '-', '%s (%s)' % (mine['name'], mine['year']) if mine.get('year') else mine['name']).strip(' .')
    series = mine.get('kind') == 'series' and bool(R.get('tvshows'))
    if title == p.get('title') and series == bool(p.get('series')):
        return p
    if series:
        m = re.match(r'S(\d+)E(\d+)', p.get('ep') or '')
        dest_dir = os.path.join(R['tvshows'], title, 'Season %02d' % (int(m.group(1)) if m else 1))
        dest = os.path.join(dest_dir, ('%s %s' % (title, p['ep']) if p.get('ep') else title) + p['ext'])
    else:
        dest_dir = os.path.join(root, title)
        dest = os.path.join(dest_dir, title + p['ext'])
    log('  %s: named by you since this run began, so it comes in as %s' % (p.get('title'), title))
    return dict(p, title=title, year=bool(mine.get('year')), dest_dir=dest_dir, dest=dest, series=series, named=True, tmdb=True,
                tid=str(mine.get('tmdb') or ''))


def in_order(plan):
    f = firsts()
    at = lambda p: f.index(p['path']) if p['path'] in f else f.index(p['nkey']) if p.get('nkey') in f else -1
    return sorted(plan, key=lambda p: at(p) if at(p) >= 0 else len(f) + plan.index(p) + (len(plan) if p.get('extra') else 0))   # (extras after the films)   # (for the admin page: what's coming in, how far, and what came: John, 15 Nov 2026)


def status_get():
    try:
        return json.load(open(STATUS))
    except (OSError, ValueError):
        return {}


def done_so_far():
    """How many downloads have come in, by the log, which notes each one ("  done: ..."): where the running count starts."""
    try:
        with open(LOG, encoding='utf-8', errors='replace') as f:
            return sum(1 for line in f if line[17:25] == '  done: ')
    except OSError:
        return 0


def status(**kw):
    try:
        st = json.load(open(STATUS))
    except (OSError, ValueError):
        st = {}
    if 'came_n' not in st:   # (the running count of what's come in, started once from the log: the list keeps the last 500 only, and the
        # admin page's Done count, its length, stopped at 500: John, 7 Dec 2026, "The torbox done count has stopped at 500")
        st['came_n'] = max(done_so_far(), len(st.get('recent') or []))
    if 'came' in kw:   # (one more arrived: kept, newest first; failures only in the log: John, 15 Nov 2026, "get rid of the Didn't come messages")
        # (the last 500, not 30: the admin page's count stopped at 31 and looked stuck: John, 20 Nov 2026, "Why is came in the download tab stuck
        # at the 31")
        c_ = kw.pop('came')
        st['recent'] = ([c_] if c_.get('ok') else []) + [x for x in st.get('recent', []) if x.get('ok')][:499]
        if c_.get('ok'):
            st['came_n'] = int(st.get('came_n') or 0) + 1
    st.update(kw)
    try:
        tmp = STATUS + '.tmp'
        json.dump(st, open(tmp, 'w'))
        os.replace(tmp, STATUS)
    except OSError:
        pass


def wait_entry(p):
    return {'from': p['src']['name'], 'file': p['path'], 'key': p['nkey'], 'to': p['title'], 'gb': round(p['size'] / 1e9, 1), 'noyear': not p['year'],
            'series': p['series'], 'ep': p['ep'], 'named': p['named'], 'tmdb': p.get('tmdb'), 'extra': p.get('extra'), 'replace': bool(p.get('replace')), 'tid': p.get('tid') or '',
            'rl': {'worth': round(p['rl']['worth'], 2), 'est': round(p['rl']['est'], 2) if p['rl'].get('est') is not None else None} if p.get('rl') and p['rl'].get('worth') is not None else None}


def conv_running():
    try:
        pid = int(json.load(open(os.path.join(HOME, 'convert-now.json'))).get('pid') or 0)
        os.kill(pid, 0)
        return pid > 0
    except (OSError, ValueError, TypeError):
        return False


def conv_at():
    """When the converter last said how it's getting on (0 if never)."""
    try:
        return float(json.load(open(os.path.join(HOME, 'convert-now.json'))).get('at') or 0)
    except (OSError, ValueError, TypeError):
        return 0


def conv_state():
    try:
        return json.load(open(os.path.join(HOME, 'convert-now.json'))).get('state') or ''
    except (OSError, ValueError):
        return ''


PENDING = {}   # (the film just brought in, still being repackaged: the next download's copy onto the G-Drive waits for it)


def repack_over(dest, t0):
    """Whether the film brought in at t0 is repackaged, or needn't be waited for any more: at most 45 minutes, or 6 if the converter isn't
    running by then."""
    if not os.path.exists(dest) or time.time() - t0 >= 2700:
        return True
    if time.time() - t0 > 360 and not conv_running():
        return True
    # (the converter paused (John's Mac converting, or someone watching): nothing is being repackaged, so no waiting for it; the
    # next copy goes onto the G-Drive now: John, 20 Nov 2026, A Journey to the Beginning of Time "99%... nothing has come for 41 min")
    if time.time() - t0 > 60 and conv_state() == 'waiting':
        return True
    # (the converter busy on another film's long conversion, not a quick repackaging: this one isn't repackaged till that's done (hours, for
    # one made carefully), so the drive isn't shared with it and there's nothing to wait for; downloads held 45 minutes each behind The Long
    # Farewell's 4 hours: John, 10 Dec 2026, "I'm getting already here and not downloading on things to replace")
    try:
        cn = json.load(open(os.path.join(HOME, 'convert-now.json'))) or {}
        if time.time() - t0 > 60 and cn.get('state') == 'converting' and cn.get('mode') in ('shrink', 'convert') and \
                os.path.splitext(os.path.basename(dest))[0] not in (cn.get('name') or '', os.path.splitext(os.path.basename(cn.get('path') or ''))[0]) and \
                not os.path.basename(os.path.dirname(dest)).startswith((cn.get('name') or '\0') + ' ('):
            return True
    except (OSError, ValueError, TypeError):
        pass
    # (the converter paused on another film because a download is running: it's waiting for the downloads, so they mustn't wait for it.
    # Each film then waited the full 45 minutes before the next went onto the G-Drive, and a Hitchcock episode sat paused for three hours
    # meanwhile: Indiana Jones, Spider-Man, WALL-E downloaded by 15:06 and in Grifflix only at 17:11: John, 12 Dec 2026, "What is stopping
    # downloads?". The Mac mini's drive is on USB-C, and takes a copy and a repackaging at once.)
    try:
        cn = json.load(open(os.path.join(HOME, 'convert-now.json'))) or {}
        if time.time() - t0 > 60 and cn.get('state') == 'paused' and cn.get('why') == 'a film is downloading' and \
                os.path.splitext(os.path.basename(dest))[0] not in (cn.get('name') or '', os.path.splitext(os.path.basename(cn.get('path') or ''))[0]):
            return True
    except (OSError, ValueError, TypeError):
        pass
    # (the converter not heard from for ten minutes (it says how far it's got every 20 seconds): stuck, so nothing is being repackaged;
    # Altered States' extras waited the full 45 minutes on one stuck since the morning: John, 24 Nov 2026, "Altered states has been on
    # 99% for a long time")
    return time.time() - conv_at() > 600


def wait_repack(dest, title, t0=None):
    """The film just brought in repackaged before the next copy onto the G-Drive (the drive does one big thing at a time well): waited
    for, as repack_over says (from when it was brought in, t0)."""
    flag = os.path.join(HOME, 'fetch-waiting')
    open(flag, 'w').write(title)
    status(hold=title)
    t0 = t0 or time.time()
    try:
        while not repack_over(dest, t0):
            time.sleep(15)
        log('  %s: %s; on to the next' % (title, 'repackaged' if not os.path.exists(dest) else 'not repackaged yet (it will be)'))
    finally:
        status(hold=None)
        try:
            os.remove(flag)
        except OSError:
            pass


OWN_FILMS = [('Dekalog (1989)', 'A Short Film About Killing 1988', 'A Short Film About Killing (1988)'),
             ('Dekalog (1989)', 'A Short Film About Love 1988', 'A Short Film About Love (1988)')]

# (Criterion's The Golden Age of Television (spine 495): eight live teleplays of 1953-58, each a TV film of its own on TMDB, not the later cinema
# film of the same name (Marty of 1953, not Marty of 1955). Its discs come as "Golden.Age.of.Television.Disc1" with "1-marty.avi" and so on,
# and "xtras1.avi" and so on, each the 1981 PBS introduction to the teleplay of its number on that disc (xtras1, 5 min 43, Marty's). Each
# teleplay in a folder with its TMDB number, so the media server can't take it for the cinema film, its introduction with it: John, 29 Nov 2026,
# "Has started coming in - disc one. But needs organising correctly")
GOLDEN_AGE = re.compile(r'(?i)golden[ ._-]*age[ ._-]*of[ ._-]*television')
GA_PLAYS = [(r'marty', 'Marty', 1953, 409952), (r'pattern', 'Patterns', 1955, 979959), (r'serg|sarg', 'No Time for Sergeants', 1955, 406484),
            (r'wind', 'A Wind from the South', 1955, 406480), (r'requiem|heavyweight', 'Requiem for a Heavyweight', 1956, 760499),
            (r'bang|drum', 'Bang the Drum Slowly', 1956, 365498), (r'comedian', 'The Comedian', 1957, 1091037),
            (r'wine|roses', 'Days of Wine and Roses', 1958, 365499)]
GA_INTRO = 'Introduction (The Golden Age of Television, PBS 1981)'
GA_XTRA = re.compile(r'(?i)^(?:x|ex)tras?[ ._-]*(\d*)$')   # ("extras" with no number too: disc three's, taken for a film of 2024)
# (disc one, come in on 29 Nov 2026 before the rule above, as six films of the download's own names, Patterns taken for a short of 2006)
GA_DISC1 = [('1-marty', 0, False), ('2-patterns', 1, False), ('3-no time for sargents', 2, False),
            ('xtras1', 0, True), ('xtras2', 1, True), ('xtras3', 2, True)]


# (disc three's extras, if put by the rule before (29 Nov 2026, 10:06): "extras" as a film, Extras (2024); extras2 as The Comedian's
# introduction; extras3 and 4 with Days of Wine and Roses: each moved where the rule now puts it, with The Comedian by its disc and number)
GA_DISC3 = [('Extras (2024)', 'Extras (2024)', 1), ('The Comedian (1957) [tmdbid-1091037]/Extras', 'Introduction (The Golden Age of Television, PBS 1981)', 2),
            ('Days of Wine and Roses (1958) [tmdbid-365499]/Extras', 'extras3', 3), ('Days of Wine and Roses (1958) [tmdbid-365499]/Extras', 'extras4', 4)]


# (The Gilded Age's last copy, its one episode, the original download: John deleted the series at 10:08 on 29 Nov 2026, which took one of two
# copies of S01E07 (two folders), and it still showed; John, "Delete it". Deleted for good once, as Grifflix's own Delete does a series, only
# if its folder is still just that one file)
GILDED_GONE = os.path.join(HOME, 'gilded-age-deleted.done')


def gilded_gone(R):
    if os.path.exists(GILDED_GONE) or not R.get('tvshows'):
        return
    d = os.path.join(R['tvshows'], 'The Gilded Age')
    try:
        if os.path.isdir(d):
            vids = sorted((os.path.relpath(dp, d), f, os.path.getsize(os.path.join(dp, f))) for dp, _, fs in os.walk(d) for f in fs
                          if f.lower().endswith(VIDEO) and not f.startswith('.'))
            if vids != [('Season 01', 'The Gilded Age S01E07.mp4', 2128650110)]:
                log('The Gilded Age: not deleted, as its folder isn’t as it was when John said to (%s)' % ', '.join(v[1] for v in vids)[:200])
            else:
                shutil.rmtree(d)
                try:
                    jf('POST', '/Library/Refresh')
                except Exception:
                    pass
                log('Deleted by John, for good: The Gilded Age, its last copy (S01E07), 2.1 GB freed')
        open(GILDED_GONE, 'w').write(time.strftime('%Y-%m-%d %H:%M'))
    except Exception as e:
        log('The Gilded Age: not deleted: %s' % e)


# (the Audio folder's recordings of films in Grifflix: each moved whole, its recording, pictures and details, into its film's Extras, in a
# folder of its own, Extras/Audio, for John to decide what's done with them; a note of what went where left in the Audio folder and kept
# here, and what's left there is audio of films not in Grifflix: John, 29 Nov 2026, "Can any matching audio to a film in my collection be
# moved to the extras of that folder in the film section. I'll then work out what to do with them. Keep a note of what was moved". The 74
# below matched a film by the very same folder name, or by its title and year (6), checked on 29 Nov; the other 328 are of films not here)
AUDIO_TO_FILMS = [
    ('127 Hours (2010)', '127 Hours (2010)'),
    ('8MM (1999)', '8MM (1999)'),
    ('Airplane! (1980)', 'Airplane! (1980)'),
    ('Alien (1979)', 'Alien (1979)'),
    ('American Beauty (1999)', 'American Beauty (1999)'),
    ('Apocalypse Now (1979)', 'Apocalypse Now (1979)'),
    ('Argo (2012)', 'Argo (2012)'),
    ('Armageddon (1998)', 'Armageddon (1998)'),
    ('Back to the Future II (1989)', 'Back to The Future II (1989)'),
    ('Beverly Hills Cop (1984)', 'Beverly Hills Cop (1984)'),
    ('Big (1988)', 'Big (1988)'),
    ('Blade Runner (1982)', 'Blade Runner (1982)'),
    ('Blazing Saddles (1974)', 'Blazing Saddles (1974)'),
    ('Boogie Nights (1997)', 'Boogie Nights (1997)'),
    ('Boyz n the Hood (1991)', 'Boyz n the Hood (1991)'),
    ('Carnival Of Souls (1962)', 'Carnival of Souls (1962)'),
    ('Carrie (1976)', 'Carrie (1976)'),
    ('Chinatown (1974)', 'Chinatown (1974)'),
    ('City Slickers (1991)', 'City Slickers (1991)'),
    ('Crash (2005)', 'Crash (2004)'),
    ('Dazed and Confused (1993)', 'Dazed and Confused (1993)'),
    ('Dead Ringers (1988)', 'Dead Ringers (1988)'),
    ('Die Hard (1988)', 'Die Hard (1988)'),
    ('Donnie Darko (2001)', 'Donnie Darko (2001)'),
    ('Dracula (1931)', 'Dracula (1931)'),
    ('Elf (2003)', 'Elf (2003)'),
    ('Fear and Loathing in Las Vegas (1998)', 'Fear And Loathing In Las Vegas (1998)'),
    ('Forrest Gump (1994)', 'Forrest Gump (1994)'),
    ('From Dusk Till Dawn (1996)', 'From Dusk Till Dawn (1996)'),
    ('Gallipoli (1981)', 'Gallipoli (1981)'),
    ('Ghostbusters (1984)', 'Ghostbusters (1984)'),
    ('Gladiator (2000)', 'Gladiator (2000)'),
    ('Goldfinger (1964)', 'Goldfinger (1964)'),
    ('Groundhog Day (1993)', 'Groundhog Day (1993)'),
    ('Halloween (1978)', 'Halloween (1978)'),
    ('Mona Lisa (1986)', 'Mona Lisa (1986)'),
    ('My Fair Lady (1964)', 'My Fair Lady (1964)'),
    ('Network (1976)', 'Network (1976)'),
    ('Night of the Living Dead (1968)', 'Night of the Living Dead (1968)'),
    ('One Flew Over the Cuckoos Nest (1975)', 'One Flew Over The Cuckoos Nest (1975)'),
    ('Patton (1970)', 'Patton (1970)'),
    ('Psycho (1960)', 'Psycho (1960)'),
    ('RoboCop (1987)', 'RoboCop (1987)'),
    ('Rocky (1976)', 'Rocky (1976)'),
    ('Signs (2002)', 'Signs (2002)'),
    ('Star Wars - Episode IV - A New Hope (1977)', 'Star Wars Episode IV A New Hope (1977)'),
    ('Starman (1984)', 'Starman (1984)'),
    ('Targets (1968)', 'Targets (1968)'),
    ('Taxi Driver (1976)', 'Taxi Driver (1976)'),
    ('Terminator 2 - Judgment Day (1991)', 'Terminator 2 Judgment Day (1991)'),
    ('The Deer Hunter (1978)', 'The Deer Hunter (1978)'),
    ('The Departed (2006)', 'The Departed (2006)'),
    ('The Exorcist (1973)', 'The Exorcist (1973)'),
    ('The Fugitive (1993)', 'The Fugitive (1993)'),
    ('The Game (1997)', 'The Game (1997)'),
    ('The Godfather (1972)', 'The Godfather (1972)'),
    ('The Godfather Part II (1974)', 'The Godfather Part II (1974)'),
    ('The Graduate (1967)', 'The Graduate (1967)'),
    ('The King of Comedy (1982)', 'The King of Comedy (1982)'),
    ('The Lord of the Rings - The Fellowship of the Ring (2001)', 'The Lord of the Rings The Fellowship of the Ring (2001)'),
    ('The Matrix (1999)', 'The Matrix (1999)'),
    ('The Neverending Story (1984)', 'The NeverEnding Story (1984)'),
    ('The Omen (1976)', 'The Omen (1976)'),
    ('The Princess Bride (1987)', 'The Princess Bride (1987)'),
    ('The Sound of Music (1965)', 'The Sound of Music (1965)'),
    ('The Unbearable Lightness of Being (1988)', 'The Unbearable Lightness Of Being (1988)'),
    ('This is Spinal Tap (1984)', 'This is Spinal Tap (1984)'),
    ('Trainspotting (1996)', 'Trainspotting (1996)'),
    ('Tron (1982)', 'Tron (1982)'),
    ('True Stories (1986)', 'True Stories (1986)'),
    ('WALL·E (2008)', 'WALL-E (2008)'),
    ('Who Framed Roger Rabbit (1988)', 'Who Framed Roger Rabbit (1988)'),
    ('Willow (1988)', 'Willow (1988)'),
    ('Willy Wonka and the Chocolate Factory (1971)', 'Willy Wonka & The Chocolate Factory (1971)'),
]
AUDIO_MOVED = os.path.join(HOME, 'audio-moved.json')


def audio_to_films(root):
    """Once: each of AUDIO_TO_FILMS moved from Audio to its film's Extras/Audio, never over a file already there; its folder (and the drive's
    hidden "._" companion of it) gone once empty. What was moved, and what wasn't and why, kept in audio-moved.json and in a note in Audio."""
    if os.path.exists(AUDIO_MOVED):
        return
    src_root = os.path.join(os.path.dirname(root.rstrip('/')), 'Audio')
    if not os.path.isdir(src_root):
        return
    hidden = lambda n: n.startswith('._') or n == '.DS_Store'
    moved, kept = [], []
    for a, film in AUDIO_TO_FILMS:
        s_ = os.path.join(src_root, a)
        fd = os.path.join(root, film)
        if not os.path.isdir(s_):
            kept.append({'audio': a, 'film': film, 'why': 'not in Audio now'})
            continue
        if not os.path.isdir(fd) or not any(n.lower().endswith(VIDEO) and not hidden(n) for n in os.listdir(fd)):
            kept.append({'audio': a, 'film': film, 'why': 'the film’s folder isn’t there now'})
            continue
        dd = os.path.join(fd, 'Extras', 'Audio')
        os.makedirs(dd, exist_ok=True)
        got, there = [], []
        for n in sorted(os.listdir(s_)):
            if hidden(n):
                continue
            if os.path.exists(os.path.join(dd, n)):
                there.append(n)
                continue
            shutil.move(os.path.join(s_, n), os.path.join(dd, n))
            got.append(n)
        if not [n for n in os.listdir(s_) if not hidden(n)]:
            shutil.rmtree(s_, ignore_errors=True)
            try:
                os.remove(os.path.join(src_root, '._' + a))
            except OSError:
                pass
        moved.append({'audio': a, 'film': film, 'to': dd, 'files': got, 'already_there': there})
        log('Audio: %s moved to %s/Extras/Audio (%d files%s)' % (a, film, len(got), ', %d already there left in Audio' % len(there) if there else ''))
    left = sorted(n for n in os.listdir(src_root) if os.path.isdir(os.path.join(src_root, n)) and not hidden(n))
    note = ['The audio of films in Grifflix, moved on %s, each folder whole into its film’s Extras, in a folder called Audio:' % time.strftime('%d %b %Y %H:%M'), '']
    note += ['%s  →  Movies/%s/Extras/Audio%s' % (m['audio'], m['film'], ' (%d of its files were there already, so left here)' % len(m['already_there']) if m['already_there'] else '') for m in moved]
    if kept:
        note += ['', 'Not moved:'] + ['%s (%s)' % (k['audio'], k['why']) for k in kept]
    note += ['', 'Left here: %d folders, audio of films not in Grifflix.' % len(left)]
    try:
        with open(os.path.join(src_root, 'Moved to their films (%s).txt' % time.strftime('%d %b %Y')), 'w', encoding='utf-8') as f_:
            f_.write('\n'.join(note) + '\n')
    except OSError as e:
        log('Audio: the note couldn’t be written: %s' % e)
    with open(AUDIO_MOVED, 'w', encoding='utf-8') as f_:
        json.dump({'at': time.strftime('%Y-%m-%d %H:%M'), 'moved': moved, 'not_moved': kept, 'left': left}, f_, ensure_ascii=False, indent=1)
    log('Audio: %d moved to their films’ Extras, %d not moved, %d left in Audio (films not in Grifflix)' % (len(moved), len(kept), len(left)))


def ga_dir(t, y, tid):
    return '%s (%d) [tmdbid-%d]' % (t, y, tid)


def golden_age(path, paths):
    """One of the set's files (path, among all those of the download, paths): {'dir', 'mine'} for a teleplay, and 'extra' (its name) for an
    introduction, with its teleplay's; else None. An introduction whose number has no teleplay on its disc goes with the disc's first, as itself."""
    if not GOLDEN_AGE.search(path):
        return None
    play = lambda p_: next((x for x in GA_PLAYS if re.search(x[0], os.path.splitext(os.path.basename(p_))[0], re.I)), None)
    stem = os.path.splitext(os.path.basename(path))[0]
    x = GA_XTRA.match(stem.strip())
    if x:
        disc = sorted((p_ for p_ in paths if os.path.dirname(p_) == os.path.dirname(path) and not GA_XTRA.match(os.path.splitext(os.path.basename(p_))[0].strip()) and play(p_)),
                      key=lambda p_: int(re.match(r'\d*', os.path.basename(p_)).group(0) or 0))
        if not disc:
            return None
        n = int(x.group(1) or 1)
        # (an introduction by its number only where the disc's teleplays are numbered, as disc one's are (1-marty, xtras1, 5 min 43: Marty's);
        # else, as on disc three (The.Comedian.avi, extras.avi to extras4.avi: four, for two teleplays), which is which isn't known: each with
        # the disc's first teleplay in the set's order, by its disc and number, for John to say what it is)
        if all(re.match(r'\d', os.path.basename(p_)) for p_ in disc) and 1 <= n <= len(disc):
            pl, extra = play(disc[n - 1]), GA_INTRO
        else:
            pl = min((play(p_) for p_ in disc), key=GA_PLAYS.index)
            dn = re.search(r'(?i)disc[ ._-]*(\d+)', path)
            extra = 'The Golden Age of Television, %sextra %d' % ('disc %s, ' % dn.group(1) if dn else '', n)
    else:
        pl, extra = play(path), None
        if not pl:
            return None
    _, t, y, tid = pl
    return {'dir': ga_dir(t, y, tid), 'mine': {'name': t, 'year': y, 'kind': 'movie', 'tmdb': tid}, 'extra': extra}


def ga_tidy3(root):
    """Disc three's extras, put by the rule before as above, moved to The Comedian's Extras by their disc and number, once whole (none
    changed in the last ten minutes; a film called Extras only if it's that one: one small file, come today)."""
    dd = os.path.join(root, ga_dir('The Comedian', 1957, 1091037), 'Extras')
    for rel, stem, n in GA_DISC3:
        sd = os.path.join(root, rel)
        if not os.path.isdir(sd):
            continue
        for fn in os.listdir(sd):
            st_, ext = os.path.splitext(fn)
            p_ = os.path.join(sd, fn)
            if st_ != stem or not fn.lower().endswith(VIDEO) or fn.startswith('.') or time.time() - os.path.getmtime(p_) < 600:
                continue
            if rel == 'Extras (2024)' and (os.path.getsize(p_) > 1e9 or os.path.getmtime(p_) < 1795939200 or
                                           any(n_.lower().endswith(VIDEO) and n_ != fn for n_ in os.listdir(sd))):
                continue
            new = os.path.join(dd, 'The Golden Age of Television, disc 3, extra %d%s' % (n, ext.lower()))
            if os.path.exists(new):
                continue
            os.makedirs(dd, exist_ok=True)
            shutil.move(p_, new)
            log('The Golden Age of Television: disc three’s %s put with The Comedian as its extra %d' % ('extras' if n == 1 else 'extras%d' % n, n))
            if rel == 'Extras (2024)':
                for n_ in os.listdir(sd):
                    if n_.startswith('.') or n_.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.nfo')):
                        os.remove(os.path.join(sd, n_))
                try:
                    os.rmdir(sd)
                except OSError:
                    pass


def ga_tidy(root):
    """Disc one of The Golden Age of Television, come in as six films of the download's own names, put as the set's own (above), once each is
    made (no file being made in its folder, none changed in the last ten minutes): the teleplay in its folder, its introduction with it, its
    subtitles with it; what's left in the old folder (the media server's pictures for the wrong match) cleared, and the folder."""
    SUBS = ('.srt', '.sup', '.ass', '.vtt', '.sub', '.idx')
    for src_dir, i, extra in GA_DISC1:
        _, t, y, tid = GA_PLAYS[i]
        sd = os.path.join(root, src_dir)
        if not os.path.isdir(sd):
            continue
        names_ = os.listdir(sd)
        vids = [n for n in names_ if n.lower().endswith(VIDEO) and not n.startswith('.')]
        if len(vids) != 1 or any('.grifflix-' in n or n.endswith('.adding') for n in names_):
            continue
        v = os.path.join(sd, vids[0])
        if time.time() - max(os.path.getmtime(os.path.join(sd, n)) for n in names_) < 600:
            continue
        stem, ext = os.path.splitext(vids[0])
        dd = os.path.join(root, ga_dir(t, y, tid))
        new = os.path.join('Extras', GA_INTRO) if extra else '%s (%d)' % (t, y)
        if os.path.exists(os.path.join(dd, new + ext.lower())):
            continue
        os.makedirs(os.path.dirname(os.path.join(dd, new)), exist_ok=True)
        shutil.move(v, os.path.join(dd, new + ext.lower()))
        for n in names_:   # (its subtitles beside it, named as it is now)
            if n.startswith(stem) and n.lower().endswith(SUBS) and os.path.isfile(os.path.join(sd, n)):
                shutil.move(os.path.join(sd, n), os.path.join(dd, new + n[len(stem):]))
        for n in os.listdir(sd):
            p_ = os.path.join(sd, n)
            if os.path.isfile(p_) and (n.startswith('.') or n.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.nfo'))):
                os.remove(p_)
        try:
            os.rmdir(sd)
        except OSError:
            pass
        log('The Golden Age of Television: %s put as %s' % (src_dir, 'the introduction to %s' % t if extra else '%s (%d)' % (t, y)))


def _run(check):
    R = roots()
    root = R.get('movies')
    if not root:
        raise RuntimeError('the media server has no films folder')
    N = names()
    try:
        TC = json.load(open(TMDBC))
    except (OSError, ValueError):
        TC = {}
    have = set(x.strip().rstrip(':') for x in rc('listremotes').split())
    try:
        seen = json.load(open(SEEN))
    except (OSError, ValueError):
        seen = {}
    try:   # (a download turned away wrongly, offered again, once each: The Boxer's Blu-ray copy, said to be cut off, 11 Dec 2026)
        once_f = os.path.join(HOME, 'fetched-again.json')
        once = json.load(open(once_f)) if os.path.exists(once_f) else []
        again = [k for k in seen for a in UNSEEN_ONCE if a not in once and a in k]
        if again or any(a not in once for a in UNSEEN_ONCE):
            for k in again:
                seen.pop(k, None)
                log('Offered again: %s (turned away as cut off when it wasn’t)' % k.split(':', 1)[-1].split('|')[0])
            json.dump(seen, open(SEEN + '.tmp', 'w'))
            os.replace(SEEN + '.tmp', SEEN)
            json.dump(sorted(set(once) | set(UNSEEN_ONCE)), open(once_f, 'w'))
    except (OSError, ValueError) as e:
        log('Offered again: %s' % e)
    if not check and os.path.isdir(STAGE):   # (the Mac's own disk too)
        for n_ in os.listdir(STAGE):
            x_ = os.path.join(STAGE, n_)
            shutil.rmtree(x_, ignore_errors=True) if os.path.isdir(x_) else os.remove(x_)
    if not check and R.get('tvshows'):   # (Dekalog's own films, come in as its extras before the rule above: films in their own right)
        for show_, stem_, film_ in OWN_FILMS:
            for ext_ in ('.mkv', '.mp4'):
                src_ = os.path.join(R['tvshows'], show_, 'Extras', stem_ + ext_)
                dst_ = os.path.join(root, film_, film_ + ext_)
                if os.path.isfile(src_) and not os.path.exists(dst_) and time.time() - os.path.getmtime(src_) > 120:
                    os.makedirs(os.path.dirname(dst_), exist_ok=True)
                    shutil.move(src_, dst_)
                    log('%s: a film in its own right, not an extra of %s: put with the films' % (film_, show_))
    if not check:
        try:
            ga_tidy(root)
            ga_tidy3(root)
        except Exception as e:
            log('The Golden Age of Television, disc one: %s' % e)
        try:
            gilded_gone(R)
        except Exception as e:
            log('The Gilded Age: %s' % e)
        try:
            audio_to_films(root)
        except Exception as e:
            log('Audio: %s' % e)
        try:
            criterion_booklets(root)
        except Exception as e:
            log('Criterion booklets: %s' % str(e)[:300])
    if not check:   # (what fetches stopped part way left behind, thrown away: this one holds the lock, so none is coming in now. The Blade's
        # five tries left 30 GB on the G-Drive: John, 17 Nov 2026)
        for top in [root] + ([R['tvshows']] if R.get('tvshows') else []):
            for dp, dns, fns in os.walk(top):
                for d_ in [d_ for d_ in dns if d_.endswith('.adding.d')]:
                    shutil.rmtree(os.path.join(dp, d_), ignore_errors=True)
                    dns.remove(d_)
                    log('  thrown away: a part-download left behind (%s)' % d_[:-len('.adding.d')])
                for f_ in fns:
                    if f_.endswith(('.adding', '.adding.list', '.adding.rlog')):
                        try:
                            os.remove(os.path.join(dp, f_))
                        except OSError:
                            pass
                if dp != top and not os.listdir(dp) and os.path.dirname(dp) == top:
                    try:
                        os.rmdir(dp)
                    except OSError:
                        pass
    mk = os.path.join(HOME, 'upgrades-offered.done')   # (once: downloads left before, because their film was already here, offered too)
    if not check and not os.path.exists(mk):
        try:
            left = set(re.findall(r'Left in TorBox: (.*?) \("', open(LOG, encoding='utf-8', errors='replace').read()))
            n0 = len(seen)
            seen = {k: v for k, v in seen.items() if not (k.startswith('torbox:') and k[7:].rsplit('|', 1)[0] in left)}
            json.dump(seen, open(SEEN + '.tmp', 'w'))
            os.replace(SEEN + '.tmp', SEEN)
            open(mk, 'w').write('%d looked at again' % (n0 - len(seen)))
        except OSError:
            pass
    done, plan, trouble = 0, [], []
    TBL, TBD, UPG, UPG_CHOICE = [], [], [], upgrades()
    CX = cancelled()
    for src in SOURCES:
        if src['remote'] not in have:
            continue
        loc = lambda p, src=src: '%s:%s' % (src['remote'], (src['path'] + '/' + p) if src['path'] else p)
        try:
            items = json.loads(rc('lsjson', '-R', '--files-only', loc('').rstrip('/')) or '[]')
        except Exception as e:
            log('%s: couldn’t look (%s)' % (src['name'], e))
            trouble.append('Couldn’t look in %s: %s' % (src['name'], str(e)[-200:]))   # (shown on the admin page, not "nothing waiting")
            continue
        films = [x for x in items if x['Path'].lower().endswith(VIDEO) and 'sample' not in x['Name'].lower() and not BDS.match(x['Path'])
                 and not re.search(r'(?:^|/)VIDEO_TS/', x['Path'], re.I)]
        dv_, dx_, dt_ = discs(items)   # (a whole Blu-ray: its titles, named for what each is)
        dv2_, dx2_, dt2_ = dvds(items)   # (a whole DVD: its titles, each joined from its pieces)
        films += dv_ + dv2_
        dx_.update(dx2_)
        for t_ in dt_ + dt2_:
            if t_ not in trouble:
                trouble.append(t_)
        if src['remote'] == 'torbox':
            TB_ITEMS[:] = [items, loc]   # (for its Criterion releases' own booklets and pictures: criterion_printed)
            TB_SEEN.clear()
            for x in items:
                TB_SEEN.add(tb_norm(x['Path'].split('/')[0]))
                TB_SEEN.add(tb_norm(os.path.splitext(x['Path'].split('/')[0])[0]))
                TB_SEEN.add(tb_norm(os.path.splitext(x['Name'])[0]))
            # (those ready in TorBox that its file view didn't show last time, as TorBox's own list has them, unless it shows them now)
            if not TB_API_ITEMS:
                try:
                    TB_API_ITEMS[:] = [x for x in json.load(open(TB_API_FILE)) or [] if isinstance(x, dict) and x.get('Path') and len(x.get('api') or ()) == 3]
                except (OSError, ValueError):
                    pass
            more_ = [dict(x) for x in TB_API_ITEMS if tb_norm(x['Path'].split('/')[0]) not in TB_SEEN]
            TB_API.clear()
            TB_API.update({x['Path']: tuple(x['api']) for x in more_})
            items = items + more_
            films += [x for x in more_ if x['Path'].lower().endswith(VIDEO) and 'sample' not in x['Name'].lower() and not BDS.match(x['Path'])
                      and not re.search(r'(?:^|/)VIDEO_TS/', x['Path'], re.I)]
            dv3_, dx3_, dt3_ = dvds(more_)   # (a whole DVD there too: its titles, joined)
            films += dv3_
            dx_.update(dx3_)
            if more_:
                log('TorBox: %d file(s) of %s from TorBox’s own list, as its file view doesn’t show them' % (len(more_), ', '.join(sorted({x['Path'].split('/')[0] for x in more_}))[:200]))
            TBL[:] = films
            # (each booklet or insert waiting there, for the admin page and the Mac's status, and kept from being deleted with its download)
            TBD[:] = [x for x in items if is_booklet(x['Path'])]
            status(booklets=[{'path': x['Path'], 'size': int(x.get('Size') or 0)} for x in TBD][:3000],
                   pics=len([x for x in items if x['Path'].lower().endswith(PICS)]))
            # (and every download already all in Grifflix deleted from TorBox now, at the start, not left till this run's end: one taken
            # up again after an update, or a run of many films, held TorBox's space for hours: John, 11 Dec 2026, "torbox downloads need to
            # delete from torbox as soon as finished rather than waiting as it holds up the space")
            if not check and films:
                try:
                    torbox_tidy(TBL, TBD)
                except Exception as e:
                    log('TorBox: tidying up didn’t work (%s)' % str(e)[:160])
        wrong_ = [f for f in films if any(r_.search(f['Path']) for r_, _ in MISNAMED)]
        if wrong_:
            films = [f for f in films if f not in wrong_]
            cx_ = cancelled()
            new_ = [f for f in wrong_ if f['Path'] not in cx_]
            if new_:
                try:
                    C_ = [x for x in json.load(open(CANCEL)) or [] if isinstance(x, str)]
                except (OSError, ValueError, TypeError):
                    C_ = []
                try:
                    N_ = json.load(open(CANCEL_NAMES)) or {}
                except (OSError, ValueError):
                    N_ = {}
                for f in new_:
                    what_ = next(w for r_, w in MISNAMED if r_.search(f['Path']))
                    C_.insert(0, f['Path'])
                    N_[f['Path']] = {'to': 'Not fetched: it’s really %s' % what_, 'at': int(time.time())}
                    log('%s: %s is really %s: not fetched, cancelled, so it’s deleted from TorBox' % (src['name'], f['Name'], what_))
                for fp_, d_ in ((CANCEL, C_[:500]), (CANCEL_NAMES, N_)):
                    with open(fp_ + '.tmp', 'w') as f_:
                        json.dump(d_, f_)
                    os.replace(fp_ + '.tmp', fp_)
        subs = [x for x in items if x['Path'].lower().endswith('.srt')]
        xs = [f for f in films if extra_of(f['Path'])]
        SIDE = side_extras([f for f in films if not extra_of(f['Path'])])   # (and an extra beside its film in its own folder)
        SIDE.update(dx_)   # (a disc's other titles: its film's, or its series')
        xs += [f for f in films if f['Path'] in SIDE]
        # (a whole film among a download's extras, its name with its year and a film's size (a gigabyte or more): a film in its own right, not an
        # extra. Dekalog's own two films, A Short Film About Killing and A Short Film About Love: John, 29 Nov 2026, "The theatrical versions of
        # the deploy should be put as films in their own right")
        # (only where the download has no film of its own for it to go with (a series' pack, as Dekalog's): on a film's own release it's one
        # of that film's extras, as the disc has it. Haunters of the Deep (1984), in the Featurettes of the BFI's Enys Men, came in as a film:
        # John, 13 Dec 2026, "Haunters of the deep is an extra on enys men")
        main_ = [x for x in films if not extra_of(x['Path']) and x['Path'] not in SIDE]

        def with_film_(f):
            d_ = extra_of(f['Path']) or SIDE.get(f['Path'])
            fm_ = next((x for x in main_ if os.path.dirname(x['Path']) == d_), None)
            return bool(fm_) and not EP.search(os.path.splitext(fm_['Name'])[0])
        own = [f for f in xs if int(f.get('Size') or 0) >= 1e9 and title_of(f['Name'])[1] and not with_film_(f)]
        xs = [f for f in xs if f not in own]
        ownp = set(f['Path'] for f in own)
        films = [f for f in films if not extra_of(f['Path']) and f['Path'] not in SIDE] + own
        for f in films + xs:
            path, size = f['Path'], max(0, int(f.get('Size') or 0))
            key = '%s:%s|%d' % (src['remote'], path, size)
            if not src['delete'] and key in seen:
                continue   # (fetched before: TorBox keeps its copy)
            if key.startswith(NEVER_FETCH):
                continue
            xf = None if path in ownp else (extra_of(path) or SIDE.get(path))   # (a film in its own right among the extras: a film, as above)
            xep = None
            if xf is not None:   # (an extra: named after its film, the film in that folder of the download, as that is named)
                film = next((x for x in films if os.path.dirname(x['Path']) == xf), None)
                if film:
                    f = dict(f, xname=side_name(f['Name'], film['Name']) if path in SIDE else f['Name'], Name=film['Name'], Path=film['Path'])
                    # (its "film" an episode: an extra of a series, the season's pack's Featurettes, which goes with the series in TV, named as
                    # its episodes are; Dekalog's 14 waited for a film called Dekalog (1989) that never came, always next in the list: John,
                    # 28 Nov 2026, "it doesn't seem to be getting them from torbox but always put them next in the list")
                    xep = EP.search(os.path.splitext(film['Name'])[0])
                else:
                    f = dict(f, xname=f['Name'], Name=os.path.basename(xf) + '.mkv', Path=xf + '/' + os.path.basename(xf) + '.mkv')
            ga = golden_age(path, [x['Path'] for x in films + xs])   # (Criterion's The Golden Age of Television: each teleplay as itself, above)
            if ga and ga['extra']:
                xf = os.path.dirname(path)
                f = dict(f, xname=ga['extra'] + os.path.splitext(path)[1])
            folder = os.path.dirname(f['Path'])
            ext = os.path.splitext(f.get('xname') or f['Name'])[1].lower()
            m = None if xf is not None else EP.search(os.path.splitext(f['Name'])[0])
            nkey = folder if ((m or xep) and folder) else f['Path']   # (an extra: its film's, so the film's own name, if given, is its too)   # (a series' episodes named together: the folder they came in)
            if CX & {path, f['Path'], nkey}:
                continue   # (cancelled by John: left where it is)
            mine = N.get(nkey) or N.get(f['Path']) or (ga or {}).get('mine')
            if mine:
                title, year = '%s (%s)' % (mine['name'], mine['year']) if mine.get('year') else mine['name'], bool(mine.get('year'))
            elif m or xep:   # (an episode, or an extra of a series: the show's name before "S01E02", from the file or else its folder)
                title, year = title_of(f['Name'][:(m or xep).start()] or os.path.basename(folder))
                if not year and folder:
                    fm = EP.search(os.path.basename(folder)) or re.search(r'(?:^|[ ._-])(S\d{1,2}|Season)', os.path.basename(folder), re.I)
                    t2, y2 = title_of(os.path.basename(folder)[:fm.start()] if fm else os.path.basename(folder))
                    if y2:
                        title, year = t2, y2
            else:
                title, year = title_of(f['Name'])
                if not year and folder:
                    t2, y2 = title_of(os.path.basename(folder))
                    if y2:
                        title, year = t2, y2
            series = False if xf is not None else (mine.get('kind') == 'series') if mine else bool(m)
            if series and not R.get('tvshows'):
                series = False
            xser = bool(xep) and bool(R.get('tvshows')) and (mine.get('kind') == 'series' if mine else True)   # (an extra of a series)
            tm = None
            if not mine:   # (checked on TMDB: its exact title, when TMDB has one close, from the same year)
                ck = '%s|%s|%s' % (title, year, series or xser)
                if ck not in TC:
                    try:
                        TC[ck] = tmdb_name(title, re.search(r'\((\d{4})\)$', title).group(1) if year else None, series or xser)
                    except Exception as e:
                        log('  TMDB didn’t answer for %s: %s' % (title, e))
                tm = TC.get(ck)
                if not tm and re.search(r'criterion', path, re.I):   # (Criterion's, by its name, when the year it gives fits nothing)
                    tm = crit_by_name(title, series or xser)
                if tm:
                    t2 = re.sub(r'[/:\\]', '-', '%s (%s)' % (tm['name'], tm['year']) if tm.get('year') else tm['name']).strip(' .')
                    if t2 != title:
                        if check:
                            log('  TMDB: %s is %s' % (title, t2))
                        title, year = t2, bool(tm.get('year'))
            if series:   # (the TV library, as the media server wants it: Show (Year)/Season 01/Show (Year) S01E02.mkv)
                sn, en = (int(m.group(1)), int(m.group(2))) if m else (1, 0)
                dest_dir = os.path.join(R['tvshows'], title, 'Season %02d' % sn)
                epname = '%s S%02dE%02d' % (title, sn, en) if m else title
                dest = os.path.join(dest_dir, epname + ext)
            elif xser:   # (an extra of a series: in the series' own folder, beside its seasons, as itself)
                dest_dir = os.path.join(R['tvshows'], title)
                dest = os.path.join(dest_dir, 'Extras', re.sub(r'[/:\\]', '-', f['xname']))
            elif xf is not None:   # (beside its film, in Other, as itself)
                dest_dir = os.path.join(root, title)
                dest = os.path.join(dest_dir, 'Extras', re.sub(r'[/:\\]', '-', f['xname']))   # (Extras: the name the media server knows; it didn't know Other: 18 Nov 2026)
            else:
                dest_dir = os.path.join(root, title)
                dest = os.path.join(dest_dir, title + ext)
            if ga and mine is ga['mine']:   # (in the folder with its TMDB number; John's own name for it, given on the admin page, stays his)
                dest_dir = os.path.join(root, ga['dir'])
                dest = os.path.join(dest_dir, os.path.relpath(dest, os.path.join(root, title)))
            tid_ = str((tm or {}).get('tmdb') or (mine or {}).get('tmdb') or '')
            other_title = False   # (here under another title: perhaps another version of it, so never in its place by itself)
            if not series and not xser and not ga and tid_ and not os.path.isdir(dest_dir):   # (the same film here in a folder named otherwise)
                d0_ = lib_tmdb().get(tid_)
                if d0_ and os.path.isdir(d0_) and rl_key(os.path.dirname(d0_)) == rl_key(root):
                    if xf is None:
                        dest = os.path.join(d0_, os.path.basename(d0_) + ext)
                    else:
                        dest = os.path.join(d0_, os.path.relpath(dest, dest_dir))
                    if key not in RL.setdefault('said', set()) and xf is None:
                        RL['said'].add(key)
                        log('  %s is here already as %s (the same film on TMDB)' % (title, os.path.basename(d0_)))
                    other_title = re.sub(r'\s*\(\d{4}\)$', '', title).casefold() != re.sub(r'\s*\(\d{4}\)$', '', os.path.basename(d0_)).casefold()
                    dest_dir, title = d0_, os.path.basename(d0_)
            replace = rl_here = None
            if ((os.path.exists(dest) or same_here(dest)) if series or xf is not None else os.path.isdir(dest_dir) and any(n.lower().endswith(VIDEO) for n in os.listdir(dest_dir))):
                # (a film already here: shown on the admin page beside the one here, to replace it with this or ignore it; a series' episode or an
                # extra already here is left, as before)
                # (a film on the Replace tab: a copy that looks clearly better fetched in its place by itself, the one here to Grifflix Originals,
                # ready to delete there (John, 10 Dec 2026: "if a film in torbox or google drive is in the list of films to be replaced it should
                # download and move the other film ready to delete"); one that doesn't look better is offered beside it, as any other)
                d_ = UPG_CHOICE.get(key)
                here = None if series or xf is not None or d_ else replace_list().get(rl_key(dest_dir))
                est = est_worth(f['Name'] + ' ' + path, size, here) if here else None
                # (and no smaller a picture: a 720p copy has more bits for each of its pixels than a starved 1080p one, but fewer of them)
                # (one whose file stops partway: any copy that isn't starved and is as sharp, checked once it's here that it's whole)
                # (one here under another title (The Swimming Pool, the English version, for La Piscine here): offered, never fetched in its
                # place by itself: John chooses)
                if other_title and xf is None and not series:
                    pass
                elif here and xf is None and not series and size > AUTO_MAX:
                    if key not in RL.setdefault('said', set()):
                        RL['said'].add(key)
                        log('On the Replace list: %s. This copy in %s is %.1f GB, over %d GB, so it waits for John (Already here) rather than '
                            'coming in by itself' % (title, src['name'], size / 1e9, AUTO_MAX / 1e9))
                elif here and here.get('g') == 'cut' and est is not None and est >= 1.5 and res_of(f['Name'] + ' ' + path) >= res_here(here) * .9:
                    d_ = 'replace'
                    if key not in RL.setdefault('said', set()):
                        RL['said'].add(key)
                        log('On the Replace list: %s, its file cut off at about %s of its %s minutes. This copy in %s comes in in its place once it’s '
                            'checked as whole; the one here goes to Grifflix Originals' % (title, here.get('cut'), here.get('mins'), src['name']))
                elif here and est is not None and here.get('worth') is not None and here.get('g') != 'cut' and est >= here['worth'] * 1.15 and \
                        res_of(f['Name'] + ' ' + path) >= res_here(here) * .9 and \
                        not (here['g'] == 'dv' and re.search(r'\bdv\b|dovi|dolby.?vision', path, re.I)):
                    d_ = 'replace'
                    if key not in RL.setdefault('said', set()):
                        RL['said'].add(key)
                        log('On the Replace list: %s (picture worth %.2f here). This copy in %s looks better (about %.2f), so it comes in in its place; '
                            'the one here goes to Grifflix Originals' % (title, here['worth'], src['name'], est))
                elif f.get('dvd_disc') and xf is None and not series and d_ not in ('replace', 'ignore'):
                    # (a DVD set's film, the film here already: the disc's version of it comes in beside the one here, among its extras, named
                    # for its disc, as the set's other discs do (John, 11 Dec 2026, Mr. Arkadin: the film here in HD, 1444 by 1080, and the
                    # Criterion DVDs' three versions of it, at 720 by 480); not offered in its place)
                    dvd_x = re.sub(r'[/:\\]', '-', side_name(f['dvd_disc'] + ext, f['Name']))   # ("Disc 1 - Corinth version": "Corinth version", as its other discs')
                    dest = os.path.join(dest_dir, 'Extras', dvd_x)
                    if os.path.exists(dest):
                        continue
                    f = dict(f, xname=dvd_x)
                elif series or xf is not None or (src['delete'] and not here):
                    if key not in seen:
                        log('Left in %s: %s ("%s" is already in Grifflix)' % (src['name'], path, title))
                        if not check:
                            seen[key] = int(time.time())
                    continue
                if d_ == 'ignore':
                    seen[key] = int(time.time())
                    continue
                vids = sorted((os.path.join(dest_dir, n) for n in os.listdir(dest_dir) if n.lower().endswith(VIDEO) and not n.startswith('._')), key=lambda x: -os.path.getsize(x))
                if not vids:
                    continue
                if f.get('xname') and xf is None:   # (a DVD set's film, as an extra beside the one here: above)
                    pass
                elif d_ != 'replace':
                    UPG.append({'key': key, 'from': src['name'], 'file': path, 'to': title, 'gb': round(size / 1e9, 1),
                                'have': os.path.basename(vids[0]), 'have_gb': round(os.path.getsize(vids[0]) / 1e9, 1),
                                'rl': {'worth': round(here['worth'], 2) if here.get('worth') is not None else None, 'est': round(est, 2) if est is not None else None,
                                       'big': size > AUTO_MAX, 'cut': here.get('g') == 'cut'} if here else None})
                    continue
                else:
                    replace = vids[0]
                    rl_here = dict(here, est=est) if here else None
            if check and (os.path.exists(dest + '.adding') or os.path.exists(dest + '.adding.d')):
                continue   # (coming in now)
            plan.append(dict(src=src, loc=loc, path=path, size=size, key=key, folder=folder, title=title, year=year, ext=ext,
                             dest_dir=dest_dir, dest=dest, name=f['Name'], subs=subs, series=series, nkey=nkey, named=bool(mine), extra=f.get('xname'), xser=xser,
                             ep='S%02dE%02d' % (int(m.group(1)), int(m.group(2))) if m else '', tmdb=bool(tm) or bool(mine), replace=replace, tid=str((tm or {}).get('tmdb') or (mine or {}).get('tmdb') or ''), rl=rl_here,
                             parts=f.get('parts')))
    try:
        json.dump(TC, open(TMDBC, 'w'))
    except OSError:
        pass
    plan = in_order(plan)
    free0 = shutil.disk_usage(root).free
    at_tb = torbox_pending()
    try:
        was_ = set(y.get('name') for y in (status_get().get('tbunseen') or []))
        new_ = [y for y in TB_UNSEEN if y['name'] not in was_]
        for y in new_:
            log('TorBox: %s is ready there (%s, %d file%s, %d film%s, %s GB) but TorBox’s file view, which Grifflix fetches from, doesn’t show it'
                % (y['name'], y['kind'], y['files'], '' if y['files'] == 1 else 's', y['films'], '' if y['films'] == 1 else 's', y['gb']))
        if TB_UNSEEN or was_:
            status(tbunseen=TB_UNSEEN[:200], tbseen_n=len(TB_SEEN))
    except Exception as e:
        log('TorBox: couldn’t compare its list with its file view (%s)' % str(e)[:160])
    if check:   # (a look only, maybe while a download runs: kept apart, so the run's own list isn't written over; the admin page adds what's new
        # from it: John, 21 Nov 2026, "Can I have a check for upcoming downloads option on Torbox")
        status(peek={'at': int(time.time()), 'trouble': trouble, 'upgrades': UPG, 'attorbox': at_tb,
                     'waiting': [dict(wait_entry(p), noroom=free0 < p['size'] + 20e9) for p in plan]})
    else:
        status(checked=int(time.time()), trouble=trouble, upgrades=UPG, attorbox=at_tb, tbother=TB_OTHER[:1500], waiting=[dict(wait_entry(p), noroom=free0 < p['size'] + 20e9) for p in plan], now=None, peek=None)
        try:   # (a Criterion release's own booklet and pictures, from its download: 11 Dec 2026)
            criterion_printed(root)
        except Exception as e:
            log('Criterion booklets from downloads: %s' % str(e)[:200])
    HELD = []   # (downloaded whole on the Mac's own disk, waiting to go onto the G-Drive till the film before is repackaged)

    def land(p, work, part, said):
        """A download, whole, put in its place on the G-Drive (moved there from the Mac's own disk first, if made there), then everything
        after: its subtitles, deleted where it came from, the Mac and the converter told."""
        nonlocal done
        src, loc, path, size, key, folder, title, year, ext, dest_dir, dest, subs = (p[k] for k in
            ('src', 'loc', 'path', 'size', 'key', 'folder', 'title', 'year', 'ext', 'dest_dir', 'dest', 'subs'))
        came = lambda ok, why='', title=title + (' · extra: ' + os.path.splitext(p['extra'])[0] if p.get('extra') else ''), src=src, size=size: status(now=None, came={'tid': p.get('tid') or '', 'to': title, 'dir': os.path.dirname(dest_dir) if p.get('series') else dest_dir, 'kind': 'series' if p.get('series') else 'movie', 'named': bool(p.get('named')), 'from': src['name'], 'gb': round(size / 1e9, 1), 'at': int(time.time()), 'ok': ok, 'why': why})
        if work and os.path.exists(work):   # (onto the G-Drive whole, in one go)
            status(now={'from': src['name'], 'file': path, 'to': title, 'extra': p.get('extra'), 'size': size, 'part': part, 'since': int(time.time()), 'moving': True})
            try:
                os.makedirs(os.path.dirname(part), exist_ok=True)
                shutil.move(work, part)
            except Exception as e:
                log('  %s: couldn’t go onto the G-Drive (%s): left in %s' % (title, e, src['name']))
                came(False, 'couldn’t go onto the G-Drive: left in %s' % src['name'])
                for x_ in (work, part):
                    try:
                        os.remove(x_)
                    except OSError:
                        pass
                try:
                    os.rmdir(dest_dir)
                except OSError:
                    pass
                return
        try:
            got = os.path.getsize(part)
        except OSError:   # (gone: another fetch took it; Ghosts, 15 Nov 2026, two at once just after an update)
            log('  %s: it didn’t come (rclone said: %s): left in %s, tried again next time' % (title, said.replace('\n', ' / ')[-300:] or 'nothing', src['name']))
            came(False, 'it didn’t come: ' + (said.splitlines()[-1][-160:] if said else 'tried again next time'))
            return
        if size and got != size or not got:
            log('  the copy isn’t whole (%d of %d bytes): left in %s' % (got, size, src['name']))
            came(False, 'the copy wasn’t whole: left in %s' % src['name'])
            os.remove(part)
            return
        # (all of the film in it, not an index for 111 minutes and the data for 47 (Backrooms, 10 Dec 2026)): one to go in place of a film here
        # only if it's whole; a new one comes in all the same, said, and is on the Replace tab
        wh_, wat_, wof_ = whole(part, runtime_of(p.get('tid')))
        if wh_ is False:
            if p.get('replace'):
                log('  %s: this copy is cut off too (it stops at about %s of its %s minutes): the one here kept, this not%s' % (title, wat_, wof_, TB_GOES if src['remote'] == 'torbox' else ' (left in %s)' % src['name']))
                try:
                    os.remove(part)
                except OSError:
                    pass
                seen[key] = int(time.time())
                if src['remote'] == 'torbox':
                    got_ok(key)
                came(False, 'this copy is cut off (it stops at about %s of %s minutes)' % (wat_, wof_))
                try:
                    json.dump(seen, open(SEEN + '.tmp', 'w'))
                    os.replace(SEEN + '.tmp', SEEN)
                except OSError:
                    pass
                return
            log('  %s: its file is cut off (it stops at about %s of its %s minutes): in Grifflix all the same, and on the Replace tab' % (title, wat_, wof_))
        rl_ = p.get('rl')
        if rl_ and p.get('replace') and rl_.get('g') == 'cut':
            rw, rwd = real_worth(part, rl_.get('mins'))
            log('  %s: this copy is whole%s, in place of the one cut off at about %s minutes' % (title, ' (picture worth %.2f)' % rw if rw is not None else '', rl_.get('cut')))
        elif rl_ and p.get('replace') and rl_.get('worth') is not None:   # (on the Replace list, fetched by itself: in place of the one here only if
            # what's in it is really better, not just its size and name)
            rw, rwd = real_worth(part, rl_.get('mins'))
            if rw is not None and (rw < rl_['worth'] * 1.15 or rwd < res_here(rl_) * .9):
                log('  %s: this copy isn’t better than the one here after all (picture worth %.2f, %dp; the one here %.2f, %dp): the one here '
                    'kept, this not%s' % (title, rw, rwd * 9 // 16, rl_['worth'], res_here(rl_) * 9 // 16, TB_GOES if src['remote'] == 'torbox' else ' (left in %s)' % src['name']))
                try:
                    os.remove(part)
                except OSError:
                    pass
                seen[key] = int(time.time())
                if src['remote'] == 'torbox':
                    got_ok(key)
                came(False, 'no better than the one here (picture worth %.2f against %.2f)' % (rw, rl_['worth']))
                try:
                    json.dump(seen, open(SEEN + '.tmp', 'w'))
                    os.replace(SEEN + '.tmp', SEEN)
                except OSError:
                    pass
                return
            if rw is not None:
                log('  %s: picture worth %.2f, the one here %.2f' % (title, rw, rl_['worth']))
        rt_ = runtime_of(p.get('tid'))
        if p.get('replace') and os.path.exists(p['replace']) and rt_ and wof_ and wof_ < rt_ * .6:
            # (far shorter than the film: a trailer or an extra, never in its place; Stardust Memories' 3-minute Trailer.mkv replaced the film,
            # 9 Dec 2026, found 15 Dec)
            log('  %s: this is %s minutes long and the film %d: not the film, so the one here kept, this not%s' % (title, wof_, rt_, TB_GOES if src['remote'] == 'torbox' else ' (left in %s)' % src['name']))
            try:
                os.remove(part)
            except OSError:
                pass
            seen[key] = int(time.time())
            if src['remote'] == 'torbox':
                got_ok(key)
            came(False, 'far shorter than the film (%s minutes of %d)' % (wof_, rt_))
            try:
                json.dump(seen, open(SEEN + '.tmp', 'w'))
                os.replace(SEEN + '.tmp', SEEN)
            except OSError:
                pass
            return
        if p.get('replace') and os.path.exists(p['replace']):   # (a better copy: in place of the one here)
            try:
                chose_ = upgrades().get(key) == 'replace'   # (John's own Replace with this one, not the Replace list's by itself)
                dest, kept = replace_film(p['replace'], part, ext, root, title)
                keep_end(part, dest, title, runtime_of(p.get('tid')))
                if chose_ and kept and os.path.isfile(kept) and '/Grifflix Originals/' in kept:
                    # (one John chose to replace: deleted now this one is here and whole, not kept in Grifflix Originals (John, 31 Dec 2026,
                    # "Can the other Digger be deleted immediately" ... "Delete at once"); the Replace list's, done by itself, are still kept)
                    gb_ = os.path.getsize(kept) / 1e9
                    try:
                        os.remove(kept)
                        d_ = os.path.dirname(kept)
                        while os.path.basename(d_) != 'Grifflix Originals' and '/Grifflix Originals/' in d_ + '/' and not [n_ for n_ in os.listdir(d_) if not n_.startswith('.')]:
                            for n_ in os.listdir(d_):
                                os.remove(os.path.join(d_, n_))
                            os.rmdir(d_)
                            d_ = os.path.dirname(d_)
                        log('  replaced %s with this copy (the old one deleted, %.1f GB, as you chose it replaced)' % (title, gb_))
                    except OSError as e:
                        log('  replaced %s with this copy (the old one is in %s: it couldn’t be deleted, %s)' % (title, os.path.dirname(kept), e))
                else:
                    log('  replaced %s with this copy (the old one is in %s)' % (title, os.path.dirname(kept)))
                u_ = upgrades(); u_.pop(key, None)
                json.dump(u_, open(UPGRADE, 'w'))
            except Exception as e:
                log('  couldn’t put it in place of the one here (%s): left as it was' % e)
                came(False, 'couldn’t replace the one here')
                try:
                    os.remove(part)
                except OSError:
                    pass
                return
        else:
            os.replace(part, dest)
            keep_end(part, dest, title, runtime_of(p.get('tid')))
        if src['remote'] == 'torbox':
            got_ok(key)
        if p.get('extra'):   # (an extra: nothing more to do, the media server finds it in Other)
            seen[key] = int(time.time())
            log('  done: %s in %s/Other' % (p['extra'], title))
            came(True)
            try:
                tmp = SEEN + '.tmp'
                json.dump(seen, open(tmp, 'w'))
                os.replace(tmp, SEEN)
            except OSError:
                pass
            return
        # (its subtitles: beside it, with the film's new name)
        stem = os.path.splitext(p['name'])[0]
        for s_ in subs:
            if os.path.dirname(s_['Path']) != folder or ((not folder or p['series']) and not s_['Name'].startswith(stem)):
                continue
            sb = os.path.splitext(s_['Name'])[0]
            lang = '.' + sb.rsplit('.', 1)[1] if re.search(r'\.[a-z]{2,3}$', sb) else ''
            try:
                sp = os.path.splitext(dest)[0] + lang + '.srt'
                fetch(loc, s_['Path'], sp + '.adding')
                if os.path.exists(sp + '.adding'):
                    os.replace(sp + '.adding', sp)
                if src['delete']:
                    rc('deletefile', '--drive-use-trash=false', loc(s_['Path']))
            except Exception as e:
                log('  its subtitles %s: %s' % (s_['Name'], e))
        if src['delete']:
            for pp_ in (p.get('parts') or [path]):   # (a DVD's title: each of its pieces)
                rc('deletefile', '--drive-use-trash=false', loc(pp_))
        seen[key] = int(time.time())
        log('  done: on the G-Drive' + (', and deleted from ' + src['name'] if src['delete'] else '') +
            ('' if year else '. NOTE: "%s" has no year in its name, so the media server may match the wrong film: if it does, Fix match on it in Grifflix' % title))
        done += 1
        came(True, '' if year else 'no year in its name: check it’s the right film')
        try:   # (the Mac told at once: the media server looks now, the converter takes it next: John, 15 Nov 2026)
            s_ = json.load(open(os.path.join(APP, 'settings.json')))
            urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%s/local/fetched' % s_.get('port', 8097), data=json.dumps({'path': dest}).encode(),
                                   method='POST', headers={'X-Grifflix-Secret': s_.get('secret', ''), 'Content-Type': 'application/json'}), timeout=30).read()
        except Exception:
            pass   # (the gateway's own look, every 10 minutes, finds it anyway)
        if ext not in ('.mp4', '.m4v'):   # (an MKV and the like: the converter told now, to repackage it next: John, 15 Nov 2026,
            try:                          # "the mkv films should immediately be put to the top of the list for repackaging")
                nf = os.path.join(HOME, 'convert-new.json')
                try:
                    have = json.load(open(nf))
                except (OSError, ValueError):
                    have = []
                json.dump(have + [{'path': dest, 'name': title, 'at': int(time.time())}], open(nf, 'w'))
            except OSError:
                pass
        if ext == '.mkv' and not check:   # (repackaged first: John, 15 Nov 2026, "when downloaded it should be repackaged first")
            # (an MKV only: an AVI or the like is converted, on John's Mac or later, not repackaged in minutes, so there's nothing to wait for;
            # Coup de Grâce's AVI held the next film 45 minutes: John, 12 Dec 2026, "What is stopping downloads?")
            # (repackaged straight away, as the next download comes in and goes onto the G-Drive: it no longer waits for this one's
            # repackaging, a wait for the old Mac mini's USB 2 drive, which did one big thing at a time; the new one's is on USB-C: John,
            # 12 Dec 2026, "Is there any reason why a film can't convert and download at the same time or is that a hangover from the old
            # Mac mini?")
            log('  %s: being repackaged; the next download comes in and goes onto the G-Drive meanwhile' % title)
        if src['delete']:
            rc('rmdirs', '--leave-root', loc('').rstrip('/'), check=False)   # (download folders left empty)
        try:
            tmp = SEEN + '.tmp'
            json.dump(seen, open(tmp, 'w'))
            os.replace(tmp, SEEN)
        except OSError:
            pass

    def tb_now(p):
        """Its TorBox download deleted now if all of it has come (its subtitles too, fetched by land), not at the end of the run."""
        if check or not TBL or (p.get('src') or {}).get('remote') != 'torbox':
            return
        try:
            torbox_tidy(TBL, TBD, only={str(p.get('path') or '').split('/')[0]})
        except Exception as e:
            log('TorBox: deleting %s didn’t work (%s)' % (str(p.get('path') or '').split('/')[0], str(e)[:160]))

    def flush_held(block):
        """Those downloaded and waiting put on the G-Drive, each once the film before it is repackaged; with block, waited for; else only
        those whose turn it is, the rest left waiting while the next download comes in (John, 26 Nov 2026, The Eight Mountains: "waiting for
        something to convert before moving - that's fine, but shouldn't stop the Downloads")."""
        while HELD:
            if paused():   # (downloads paused by John: nothing put onto the G-Drive either till he resumes)
                if not block:
                    status(held=[h['p']['title'] for h in HELD], heldfor=None, heldwhy=None)
                    return
                wait_unpaused('putting %s onto the G-Drive' % ', '.join(h['p']['title'] for h in HELD))
                continue
            if watching_lately():   # (someone watching: left on the Mac's own disk till 5 minutes after they stop)
                if not block:
                    status(held=[h['p']['title'] for h in HELD], heldfor=None, heldwhy='someone is watching')
                    return
                log('  %s: downloaded; goes onto the G-Drive 5 minutes after nobody is watching' % ', '.join(h['p']['title'] for h in HELD))
                status(now=None, held=[h['p']['title'] for h in HELD], heldfor=None, heldwhy='someone is watching')
                while watching_lately():
                    time.sleep(30)
                status(heldwhy=None)
                continue
            if PENDING.get('dest') and os.path.exists(PENDING['dest']):
                if block:
                    status(now=None, held=[h['p']['title'] for h in HELD], heldfor=PENDING['title'])
                    wait_repack(PENDING['dest'], PENDING['title'], PENDING.get('at'))
                elif not repack_over(PENDING['dest'], PENDING.get('at') or time.time()):
                    status(held=[h['p']['title'] for h in HELD], heldfor=PENDING['title'])   # (shown on the admin page)
                    return
                else:
                    log('  %s: %s; on to the next' % (PENDING['title'], 'repackaged' if not os.path.exists(PENDING['dest']) else 'not repackaged yet (it will be)'))
            PENDING.clear()
            h = HELD.pop(0)
            status(held=[x['p']['title'] for x in HELD] or None, heldfor=None)
            land(h['p'], h['work'], h['part'], h['said'])
            tb_now(h['p'])
        status(held=None, heldfor=None)

    while plan:
        try:   # (a newer version since this fetch began: finish here, between films, and start again as it; never a download thrown
               # away part way: Donnie Darko, 9.4 GB, began again after Update everything: John, 15 Nov 2026, "Downloads seem to have slowed")
            if os.path.getmtime(os.path.abspath(__file__)) != MINE and not check:
                flush_held(True)   # (those downloaded and waiting on the Mac's own disk put on first: the new one starts by clearing it)
                log('A newer version of this: carrying on with it')
                os.remove(LOCK)
                sys.stdout.flush()
                os.execv(sys.executable, [sys.executable, os.path.abspath(__file__)] + sys.argv[1:])
        except OSError:
            pass
        if not check:
            wait_unpaused('the next download')   # (John's Pause: the rest wait, from the top, his choices and cancels looked at again after)
        cx = cancelled()   # (one cancelled while another came in: not fetched)
        plan = [q for q in plan if not cx & {q['path'], q['nkey']}]
        if not plan:
            break
        plan = in_order(plan)   # (John's next, looked at again before each: one he chooses mid-download goes after this one)
        N_ = names()   # (and his names, looked at again before each: one he gives after the run's list was made used for it, not the download's own)
        plan = [named_now(q, N_, R, root) for q in plan]
        p = plan.pop(0)
        if not check:
            status(waiting=[dict(wait_entry(q), noroom=shutil.disk_usage(root).free < q['size'] + 20e9) for q in plan])
        src, loc, path, size, key, folder, title, year, ext, dest_dir, dest, subs = (p[k] for k in
            ('src', 'loc', 'path', 'size', 'key', 'folder', 'title', 'year', 'ext', 'dest_dir', 'dest', 'subs'))
        if check:
            log('Would add from %s: %s → %s/%s%s' % (src['name'], path, title, 'Other/' + os.path.basename(dest) if p.get('extra') else title + ext, '' if year else ' (no year in its name)'))
            continue
        if p.get('extra'):
            if os.path.exists(dest):
                continue
            # (its film there first; a series' extra, any of its episodes, in its season folders)
            if not (os.path.isdir(dest_dir) and any(n.lower().endswith(VIDEO) for n in os.listdir(dest_dir)) or
                    p.get('xser') and os.path.isdir(dest_dir) and any(n_.lower().endswith(VIDEO) for d_ in os.listdir(dest_dir) if os.path.isdir(os.path.join(dest_dir, d_))
                                                                       for n_ in os.listdir(os.path.join(dest_dir, d_)))):
                log('  %s: waiting for %s itself to come first' % (p['extra'], title))
                continue
        elif not p.get('replace') and (os.path.exists(dest) if p['series'] else os.path.isdir(dest_dir) and any(n.lower().endswith(VIDEO) for n in os.listdir(dest_dir))):
            continue   # (the same film twice: from both places)
        try:   # (another fetch writing it this minute: left to that one)
            if time.time() - max(os.path.getmtime(x) for x in (dest + '.adding', dest + '.adding.d') if os.path.exists(x)) < 300:
                log('  %s is being fetched already: left to that' % title)
                continue
        except (OSError, ValueError):
            pass
        free = shutil.disk_usage(root).free
        if free < size + 20e9:
            log('Not enough room on the drive for %s (%.0f GB free): left in %s' % (path, free / 1e9, src['name']))
            continue
        log('Fetching from %s: %s → %s/%s (%.1f GB)' % (src['name'], path, title, 'Other/' if p.get('extra') else '', size / 1e9))
        try:   # (kept for good, with the name it came as: John, 22 Nov 2026, "keep a log of everything")
            with open(os.path.join(HOME, 'record.jsonl'), 'a', encoding='utf-8') as f_:
                f_.write(json.dumps({'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'what': 'downloaded', 'from': src['name'], 'original_name': path,
                                     'to': title + ('/Other' if p.get('extra') else ''), 'gb': round(size / 1e9, 2)}, ensure_ascii=False) + '\n')
        except Exception:
            pass
        if any(h['p']['dest'] == dest for h in HELD):
            continue   # (the same, downloaded already and waiting to go onto the G-Drive)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        part = dest + '.adding'
        work = stage_for(part, size)   # (made on the Mac's own disk if it has room, in many streams; else here, in one)
        if not work:   # (made on the G-Drive itself: those waiting go on first, and it after the repackaging, as before)
            flush_held(True)
            if watching_lately():   # (and not while anyone watches: the drive is the film's)
                log('  %s: no room for it on the Mac’s own disk, so it’s made on the G-Drive: starts 5 minutes after nobody is watching' % title)
                status(now=None, heldwhy='someone is watching')
                while watching_lately():
                    time.sleep(30)
                status(heldwhy=None)
            if PENDING.get('dest') and os.path.exists(PENDING['dest']):
                wait_repack(PENDING['dest'], PENDING['title'], PENDING.get('at')); PENDING.clear()
        nowd = {'from': src['name'], 'file': path, 'to': title, 'extra': p.get('extra'), 'size': size, 'part': work or part, 'since': int(time.time()), 'tid': p.get('tid') or ''}
        status(now=nowd)
        said = ''
        try:   # (in Terminal: how far, how fast, how long to go, as it downloads)
            if p.get('parts') and len(p['parts']) > 1:   # (a DVD's title: its pieces one after another, joined)
                log('  a DVD title in %d pieces: fetched one after another and joined' % len(p['parts']))
                said = fetch_parts(loc, p['parts'], work or part, show=sys.stdout.isatty(), streams=16 if work else 0,
                                   said_piece=lambda i_, n_, b_: status(now=dict(nowd, before=b_, piece='%d of %d' % (i_, n_))))
            else:
                said = fetch(loc, path, work or part, show=sys.stdout.isatty(), streams=16 if work else 0)
        except Exception as e:
            log('  the download failed (%s): left in %s' % (e, src['name']))
            status(now=None, came={'tid': p.get('tid') or '', 'to': title, 'dir': os.path.dirname(dest_dir) if p.get('series') else dest_dir, 'kind': 'series' if p.get('series') else 'movie', 'named': bool(p.get('named')), 'from': src['name'], 'gb': round(size / 1e9, 1), 'at': int(time.time()), 'ok': False, 'why': 'the download failed: left in %s' % src['name']})
            for x_ in ([work] if work else []) + [part]:
                try:
                    os.remove(x_)
                except OSError:
                    pass
            try:
                os.rmdir(dest_dir)
            except OSError:
                pass
            continue
        if work and os.path.exists(work):
            # (the film before still being repackaged: this one waits on the Mac's own disk to go onto the G-Drive, so the drive does one big
            # thing at a time, but the next download comes in meanwhile: John, 26 Nov 2026, "shouldn't stop the Downloads")
            HELD.append({'p': p, 'work': work, 'part': part, 'said': said})
            flush_held(False)
            if HELD:
                log('  %s: downloaded; goes onto the G-Drive %s. The next download meanwhile' % (title, '5 minutes after nobody is watching' if watching_lately()
                                                                                                    else 'once %s is repackaged' % (PENDING.get('title') or 'the film before')))
            continue
        land(p, None, part, said)
        tb_now(p)
    if not check:
        flush_held(True)
    if not check:
        status(now=None)
    try:
        tmp = SEEN + '.tmp'
        json.dump(seen, open(tmp, 'w'))
        os.replace(tmp, SEEN)
    except OSError:
        pass
    if not check and TBL:
        try:
            torbox_tidy(TBL, TBD)
        except Exception as e:
            log('TorBox: tidying up didn’t work (%s)' % str(e)[:160])
    if done:
        log('%d film(s) fetched: Grifflix shows them within about 20 minutes' % done)
    elif check and sys.stdout.isatty():
        print('Nothing new to fetch.')


def tidy():
    """Folders already fetched with a squashed or website name ("www UIndex org - Hamlet …／Hamlet (2026)") renamed as they should be,
    with the film's files inside them."""
    root = films_root()
    n = 0
    for d in sorted(os.listdir(root)):
        if not ('／' in d or re.match(r'^\s*(\[\s*)?(www[ .])?[a-z0-9-]+[ .](org|com|net|to|me|cc|tv|io|ws|in|co|uk|nl|se|si|sx|ch|bz)\b', d, re.I)):
            continue
        t, _ = title_of(d)
        src, dst = os.path.join(root, d), os.path.join(root, t)
        if not os.path.isdir(src) or not t or t == d:
            continue
        if os.path.exists(dst):
            print('Left: %s ("%s" is there already)' % (d, t))
            continue
        for f in os.listdir(src):
            if f.startswith(d):
                os.rename(os.path.join(src, f), os.path.join(src, t + f[len(d):]))
        os.rename(src, dst)
        print('Renamed: %s → %s' % (d, t))
        n += 1
    print('%d folder(s) put right.' % n if n else 'Nothing to put right.')


def beside_cut():
    """A whole copy put in a cut-off film's folder by hand (John, 10 Dec 2026, Backrooms: "I've bought backrooms in separately - how quickly
    can it be converted and added to the library? Asap as we were watching"): once it's settled (copied in, nothing written to it for 2
    minutes) and checked whole, it takes the cut-off one's place as a download on the Replace list does (replace_film: the cut-off file to
    Grifflix Originals, the film's collections, days and progress kept), and an MKV goes to the top of the converter's list to be
    repackaged. Run by the gateway every few minutes; quick when there's nothing to do."""
    try:
        view = (json.load(open(os.path.join(HOME, 'library-view.json'))) or {}).get('films') or []
    except (OSError, ValueError):
        return 0
    cut = [x for x in view if x.get('cut') and not x.get('tv') and x.get('id')]
    if not cut:
        return 0
    r, _ = jf('GET', '/Items', Ids=','.join(x['id'] for x in cut), Fields='Path,MediaSources')
    n = 0
    for it in (r or {}).get('Items', []):
        paths = [m.get('Path') for m in it.get('MediaSources') or [] if m.get('Path')] or [it.get('Path') or '']
        for old in paths:
            if not old or not os.path.isfile(old):
                continue
            folder = os.path.dirname(old)
            others = []
            for nm in os.listdir(folder):
                f_ = os.path.join(folder, nm)
                if nm.startswith('.') or nm == os.path.basename(old) or not nm.lower().endswith(VIDEO) or '.adding' in nm or not os.path.isfile(f_):
                    continue
                st_ = os.stat(f_)
                if st_.st_size > 300e6 and time.time() - st_.st_mtime > 120:
                    others.append(f_)
            for new in sorted(others, key=os.path.getsize, reverse=True):
                ok_, at_, mins_ = whole(new, runtime_of((it.get('ProviderIds') or {}).get('Tmdb')))
                if ok_ is not True:
                    log('%s: %s is beside the cut-off copy, but %s' % (it.get('Name'), os.path.basename(new), 'it’s cut off too' if ok_ is False else 'it couldn’t be read'))
                    continue
                title = os.path.basename(folder)
                ext = os.path.splitext(new)[1].lower()
                put, kept = replace_film(old, new, ext, os.path.dirname(folder), title)
                log('%s: the whole copy put beside it (%s, %.1f GB) is in its place; the cut-off one is in %s' % (title, os.path.basename(new), os.path.getsize(put) / 1e9, kept))
                if ext not in ('.mp4', '.m4v'):   # (repackaged next, as a download is)
                    try:
                        nf = os.path.join(HOME, 'convert-new.json')
                        try:
                            have = json.load(open(nf))
                        except (OSError, ValueError):
                            have = []
                        json.dump(have + [{'path': put, 'name': title, 'at': int(time.time())}], open(nf, 'w'))
                    except OSError:
                        pass
                try:   # (the gateway told at once: the media server asked to look, the converter woken)
                    s_ = json.load(open(os.path.join(APP, 'settings.json')))
                    urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%s/local/fetched' % s_.get('port', 8097), data=json.dumps({'path': put}).encode(),
                                           method='POST', headers={'X-Grifflix-Secret': s_.get('secret', ''), 'Content-Type': 'application/json'}), timeout=30).read()
                except Exception:
                    pass
                n += 1
                break
    return n


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'setup':
        setup()
    elif cmd == 'beside':
        beside_cut()
    elif cmd in ('run', 'check'):
        run(check=cmd == 'check')
    elif cmd == 'tidy':
        tidy()
    elif cmd == 'again' and len(sys.argv) > 2:   # (fetched before, wrongly: fetched again next time, e.g. an episode that went in as a film)
        w = ' '.join(sys.argv[2:]).lower().replace(' ', '.')
        try:
            seen = json.load(open(SEEN))
        except (OSError, ValueError):
            seen = {}
        gone = [k for k in seen if w in k.lower().replace(' ', '.')]
        for k in gone:
            seen.pop(k)
        json.dump(seen, open(SEEN, 'w'))
        print('%d to fetch again next time%s' % (len(gone), ''.join('\n  ' + k.split('|')[0] for k in gone)))
    else:
        print(__doc__)
