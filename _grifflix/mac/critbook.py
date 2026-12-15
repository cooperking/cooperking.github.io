#!/usr/bin/env python3
"""Criterion booklets made readable (John, 6 Dec 2026: "The pdfs that have been attached to criterion aren't readable as they are because
they are just scans. What can we do to fix that" ... "It's the format that also needs adjusting as the writing is often sideways").

Each booklet PDF put in a film's Extras (criterion-extras.json), and each in the unpacked scans whose film isn't here yet (ready for it), is
read here, on the Mac mini, with macOS's own text recognition (Vision, as
Live Text): each page drawn large, turned the right way up (the way its words read best of the four, then, as Vision reads a page upside
down nearly as well, upside down or not by Vision's own corners (each line's run) or how its lines run: upside_down), a two-page spread
split at its gutter,
and its words read in order (column by column, top to bottom) and joined into paragraphs. Kept in ~/Grifflix/criterion-books/<its key>/:
book.json (each page's paragraphs) and p001.jpg… (each page upright), for the film's page on the site (members only, by a signed link, as
the PDF: Criterion's words, never put on GitHub or the public site). A booklet done once isn't done again (its key: the file itself).

    python3 critbook.py run [limit]      every booklet not done yet (at most limit of them)
    python3 critbook.py one <file.pdf>   one booklet, done afresh
    python3 critbook.py pictures         the Criterion pictures only: each on its side or upside down given a copy turned the right way
                                         ("run" does them too, after the booklets)

Needs Apple's Vision and Quartz for Python (pyobjc): installed for this user the first time, by Python's own installer."""
import hashlib
import json
import os
import re
import subprocess
import sys
import time

HOME = os.path.expanduser('~/Grifflix')
OUT = os.path.join(HOME, 'criterion-books')
EXTRAS = os.path.join(HOME, 'criterion-extras.json')
SCANS = os.path.join(HOME, 'criterion-booklets.json')   # (where the Criterion scans were unpacked: gdrive.py's)
PRINTS = os.path.join(OUT, 'prints.json')   # (each booklet's file, as it last was, and what's in it: fingerprint)
PICS = os.path.join(HOME, 'criterion-pictures.json')   # (each Criterion picture looked at: which way up; those turned, and their copies)
TURNED = os.path.join(HOME, 'criterion-turned')   # (the copies turned the right way, by what's in the picture)
PIC_EXT = ('.jpg', '.jpeg', '.png')
PV = 1   # (the way the pictures are looked at: looked at again when it changes)
V = 6   # (the way it's done: a booklet done an older way is done again. 3: columns found past a heading across them; English first, 7 Dec 2026.
# 4: a page upside down found by how its lines run, not by how well its words read; 5: and first by Vision's own corners; 6: a cover's
# few lines enough, 7 Dec 2026)


def say(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


def fingerprint(path, cache):
    """What's in a booklet, quickly: its size and its first and last megabyte (a copy of it the same; another booklet not). Kept in cache by
    its file as it is (its path, size and time), so each is looked at once."""
    st = os.stat(path)
    ck = '%s|%d|%d' % (path, st.st_size, int(st.st_mtime))
    if ck not in cache:
        h = hashlib.sha1()
        with open(path, 'rb') as f:
            h.update(f.read(1 << 20))
            if st.st_size > 2 << 20:
                f.seek(-(1 << 20), 2)
                h.update(f.read(1 << 20))
        cache[ck] = '%d:%s' % (st.st_size, h.hexdigest()[:24])
    return cache[ck]


def book_key(path):
    """The file itself, wherever it's linked (one booklet in several films' Extras is read once)."""
    st = os.stat(path)
    return hashlib.sha1(('%d|%d|%d' % (st.st_dev, st.st_ino, st.st_size)).encode()).hexdigest()[:20]


# --- the words in order: pure, so it can be tried anywhere ---------------------------------------------------------------------------
# a line: (text, confidence, x, y, w, h), its box from 0 to 1 across its page, y up from the bottom (Vision's own)

def columns(lines):
    """The page's lines in columns, left to right: a column where no line crosses an upright gap between 25% and 75% across."""
    if len(lines) < 6:
        return [lines]
    cover = [0] * 100
    for t, c, x, y, w, h in lines:
        for i in range(max(0, int(x * 100)), min(100, int((x + w) * 100) + 1)):
            cover[i] += 1
    gaps, run = [], None
    for i in range(25, 76):
        if cover[i] == 0:
            run = run if run is not None else i
        elif run is not None:
            gaps.append((run, i))
            run = None
    if run is not None:
        gaps.append((run, 76))
    gaps = [g for g in gaps if g[1] - g[0] >= 2]
    if not gaps:
        return [lines]
    a, b = max(gaps, key=lambda g: g[1] - g[0])
    mid = (a + b) / 200.0
    left = [l for l in lines if l[2] + l[4] / 2 < mid]
    right = [l for l in lines if l[2] + l[4] / 2 >= mid]
    if len(left) < 3 or len(right) < 3:
        return [lines]
    return columns(left) + columns(right)


def paragraphs(lines):
    """A column's lines, top to bottom, joined into paragraphs: a new one after a wider gap than the lines' own, or after a line ending
    well short of the column's width with a full stop; a word broken at a line's end by a hyphen joined again."""
    ls = sorted((l for l in lines if l[0].strip()), key=lambda l: (-(l[3] + l[5]), l[2]))
    if not ls:
        return []
    hs = sorted(l[5] for l in ls)
    lh = hs[len(hs) // 2] or 0.01
    right = max(l[2] + l[4] for l in ls)
    left = min(l[2] for l in ls)
    width = max(right - left, 0.01)
    out, cur, prev = [], '', None
    for l in ls:
        t = re.sub(r'\s+', ' ', l[0]).strip()
        if prev is not None:
            gap = prev[3] - (l[3] + l[5])
            short = (prev[2] + prev[4]) < right - 0.12 * width and re.search(r'[.!?:"”’)]$', cur)
            indent = l[2] - left > 0.03 and abs(prev[2] - left) < 0.02 and re.search(r'[.!?"”’]$', cur)
            if gap > 0.9 * lh or short or indent:
                out.append(cur)
                cur = ''
        if not cur:
            cur = t
        elif re.search(r'[a-z]-$', cur) and re.match(r'[a-z]', t):
            cur = cur[:-1] + t
        else:
            cur += ' ' + t
        prev = l
    if cur:
        out.append(cur)
    return [p for p in out if not re.fullmatch(r'[\W\d_]{0,3}', p)]   # (not a page number or a stray mark on its own)


def layout(lines, depth=0):
    """The page's lines in reading order, as blocks: its columns found at the widest gap down the page that few lines cross (a heading or a
    caption across both columns crossed it, and the first run read the columns' lines interleaved: John's Bad Timing booklet, 7 Dec 2026);
    the page cut into bands at the lines that cross it, each band read left column then right, and a line across read where it stands."""
    n = len(lines)
    if n < 6 or depth > 3:
        return [lines]
    cover = [0] * 100
    for t, c, x, y, w, h in lines:
        for i in range(max(0, int(x * 100)), min(100, int((x + w) * 100) + 1)):
            cover[i] += 1
    lim = max(1, int(n * 0.1))
    # (looked for in the middle half of these lines' own width, not the page's: a block of three columns, the page's first taken off,
    # had its empty left side taken for a gap and was read as one: 7 Dec 2026)
    x0, x1 = min(l[2] for l in lines), max(l[2] + l[4] for l in lines)
    i0, i1 = max(0, int(100 * (x0 + 0.25 * (x1 - x0)))), min(99, int(100 * (x0 + 0.75 * (x1 - x0))) + 1)
    runs, run = [], None
    for i in range(i0, i1):
        if cover[i] <= lim:
            run = run if run is not None else i
        elif run is not None:
            runs.append((run, i))
            run = None
    if run is not None:
        runs.append((run, i1))
    runs = [r for r in runs if r[1] - r[0] >= 2]
    if not runs:
        return [lines]
    a, b = max(runs, key=lambda r: (r[1] - r[0], -sum(cover[a_] for a_ in range(r[0], r[1]))))
    mid = (a + b) / 200.0
    span = [l for l in lines if l[2] < mid - 0.01 and l[2] + l[4] > mid + 0.01]
    rest = [l for l in lines if l not in span]
    left = [l for l in rest if l[2] + l[4] / 2 < mid]
    right = [l for l in rest if l[2] + l[4] / 2 >= mid]
    if len(left) < 3 or len(right) < 3:
        return [lines]
    cy = lambda l: l[3] + l[5] / 2
    out, top = [], 2.0
    for sp in sorted(span, key=lambda l: -cy(l)) + [None]:   # (top down: each band above a line across, then that line)
        bot = cy(sp) if sp else -1.0
        bl = [l for l in left if bot < cy(l) <= top]
        br = [l for l in right if bot < cy(l) <= top]
        if bl:
            out += layout(bl, depth + 1)
        if br:
            out += layout(br, depth + 1)
        if sp:
            out.append([sp])
        top = bot
    return out


def page_text(lines):
    paras = []
    for block in layout([l for l in lines if l[1] >= 0.3]):
        paras += paragraphs(block)
    return paras


def score(lines):
    """How well a page reads this way up: its words read with confidence."""
    return sum(c * len(t) for t, c, x, y, w, h in lines if c >= 0.5 and re.search(r'[A-Za-z]{3}', t))


def is_spread(lines, aspect):
    """Two pages side by side: wider than tall, words either side of the middle, hardly any crossing it."""
    if aspect < 1.15 or len(lines) < 8:
        return False
    cross = [l for l in lines if l[2] < 0.47 and l[2] + l[4] > 0.53]
    lft = [l for l in lines if l[2] + l[4] <= 0.53]
    rgt = [l for l in lines if l[2] >= 0.47]
    return len(cross) <= 0.1 * len(lines) and len(lft) >= 3 and len(rgt) >= 3


WORDS = set()


def is_word(w, own=()):
    """A word: in macOS's own word list (or the page's own words), as it is or with an ending taken off."""
    if not WORDS:
        try:
            WORDS.update(x.strip().lower() for x in open('/usr/share/dict/words', encoding='utf-8', errors='ignore') if x.strip())
        except OSError:
            WORDS.add('')
    w = w.lower()
    if w in WORDS or w in own:
        return True
    for end, back in (('s', ''), ('es', ''), ('ed', ''), ('ed', 'e'), ('d', ''), ('ing', ''), ('ing', 'e'), ('ly', ''), ('ness', ''),
                      ('ment', ''), ('ies', 'y'), ('ied', 'y'), ('er', ''), ('ers', ''), ('al', ''), ('ion', ''), ('ions', '')):
        if w.endswith(end) and len(w) - len(end) >= 3 and (w[:-len(end)] + back) in WORDS:
            return True
    return False


def which_way(lines):
    """How the page's lines say it's read: (the right way up, upside down), each a count of what says so. Upside down, a page's lines
    come in reverse (macOS's Vision reads a page upside down nearly as well as the right way up, so how well its words read can't tell the
    two apart: John, 7 Dec 2026, "What's happened to the pdfs?"). The right way up, a paragraph's short last line starts at the column's
    left edge and a word broken by a hyphen at a line's end goes on at the start of the line below; upside down, the short line sits at
    the right edge and the word's end is in the line above."""
    own = {t.lower() for l in lines for t in re.findall(r'[A-Za-z]{4,}', l[0])}
    hy = re.compile('([A-Za-z]{2,})[-\u2010\u2011\u00ad]$')
    lo = re.compile('([a-z]{2,})')
    up = down = 0
    for block in layout([l for l in lines if l[1] >= 0.3]):
        ls = sorted((l for l in block if l[0].strip()), key=lambda l: -(l[3] + l[5]))
        if len(ls) < 4:
            continue
        L, R = min(l[2] for l in ls), max(l[2] + l[4] for l in ls)
        W = max(R - L, 0.01)
        ws = sorted(l[4] for l in ls)
        if ws[len(ws) // 2] >= 0.8 * W:   # (a column of its own, its lines most of them its full width: not two read as one)
            tol = 0.02 * W + 0.004
            for l in ls:
                if l[4] > 0.85 * W or len(l[0].strip()) < 8:
                    continue
                gl, gr = l[2] - L, R - (l[2] + l[4])
                if gl <= tol and gr > 0.12 * W:
                    up += 1
                elif gr <= tol and gl > 0.12 * W:
                    down += 1
        for a, b in zip(ls, ls[1:]):   # (a above b, as it is)
            ta, tb = a[0].strip(), b[0].strip()
            m1, m2 = hy.search(ta), lo.match(tb)
            if m1 and m2 and is_word(m1.group(1) + m2.group(1), own):
                up += 2
            m1, m2 = hy.search(tb), lo.match(ta)
            if m1 and m2 and is_word(m1.group(1) + m2.group(1), own):
                down += 2
    return up, down


def upside_down(dirs, way):
    """Upside down: by Vision's own corners where there are enough of them (on a page upside down it says each line runs right to left:
    every line of a credits page or a chapter list, which have no paragraphs for which_way to go by), else by how its lines run."""
    u, o = dirs.get('up', 0), dirs.get('over', 0)
    if u + o and (o > 2 * u or u > 2 * o):   # (a cover's one or two lines enough: turned over only if it then reads the right way up (do_book);
        # The Burmese Harp's and An Autumn Afternoon's covers, two lines each, both right to left, were left upside down, 7 Dec 2026)
        return o > 2 * u
    return way[1] >= way[0] + 3 and way[1] > 2 * way[0]


def on_side(dirs):
    """On its side, by Vision's corners: a quarter turn clockwise (1) if its lines run up the page, back (3) if down it, else 0."""
    r, f = dirs.get('rise', 0), dirs.get('fall', 0)
    if r + f and r + f > 2 * (dirs.get('up', 0) + dirs.get('over', 0)):   # (turned only if it then reads across: do_book)
        return 1 if r >= f else 3
    return 0


def sideways(lines, W, H):
    """Its lines standing up, taller than wide: words read on their side."""
    ls = [l for l in lines if len(l[0].strip()) >= 6 and l[1] >= 0.3]
    return len(ls) >= 5 and sum(1 for l in ls if l[5] * H > 1.5 * l[4] * W) > 0.6 * len(ls)


# --- macOS's own: drawing, turning, reading ------------------------------------------------------------------------------------------

def need_vision():
    try:
        import Vision  # noqa: F401
        import Quartz  # noqa: F401
        return True
    except ImportError:
        pass
    say('Apple’s text recognition for Python: installing it for this user (once)…')
    r = subprocess.run([sys.executable, '-m', 'pip', 'install', '--user', '--quiet', '--disable-pip-version-check',
                        'pyobjc-framework-Vision', 'pyobjc-framework-Quartz'], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=3600)
    if r.returncode:
        say('couldn’t install it:', (r.stderr or r.stdout or '').strip()[-600:])
        return False
    import importlib
    import site
    importlib.invalidate_caches()
    us = site.getusersitepackages()
    if us not in sys.path:
        sys.path.append(us)
    try:
        import Vision  # noqa: F401
        import Quartz  # noqa: F401
        say('installed')
        return True
    except ImportError as e:
        say('installed, but it won’t load:', e)
        return False


def _ctx(W, H):
    import Quartz
    cs = Quartz.CGColorSpaceCreateDeviceRGB()
    ctx = Quartz.CGBitmapContextCreate(None, int(W), int(H), 8, 0, cs, Quartz.kCGImageAlphaNoneSkipLast)
    Quartz.CGContextSetRGBFillColor(ctx, 1, 1, 1, 1)
    Quartz.CGContextFillRect(ctx, Quartz.CGRectMake(0, 0, W, H))
    Quartz.CGContextSetInterpolationQuality(ctx, Quartz.kCGInterpolationHigh)
    return ctx


def render(page, long_side):
    """A PDF page drawn as a picture, its longer side long_side, as its own rotation says (a scan's own way up is found after)."""
    import Quartz
    box = Quartz.CGPDFPageGetBoxRect(page, Quartz.kCGPDFCropBox)
    ox, oy, w, h = box.origin.x, box.origin.y, box.size.width, box.size.height
    rot = Quartz.CGPDFPageGetRotationAngle(page) % 360
    s = float(long_side) / max(w, h, 1)
    W, H = (h * s, w * s) if rot in (90, 270) else (w * s, h * s)
    ctx = _ctx(round(W), round(H))
    if rot == 90:
        t = Quartz.CGAffineTransformMake(0, -s, s, 0, -s * oy, s * (w + ox))
    elif rot == 180:
        t = Quartz.CGAffineTransformMake(-s, 0, 0, -s, s * (w + ox), s * (h + oy))
    elif rot == 270:
        t = Quartz.CGAffineTransformMake(0, s, -s, 0, s * (h + oy), -s * ox)
    else:
        t = Quartz.CGAffineTransformMake(s, 0, 0, s, -s * ox, -s * oy)
    Quartz.CGContextConcatCTM(ctx, t)
    Quartz.CGContextDrawPDFPage(ctx, page)
    return Quartz.CGBitmapContextCreateImage(ctx)


def turn(img, quarter):
    """A picture turned clockwise by quarter turns."""
    import Quartz
    q = quarter % 4
    if not q:
        return img
    Wi, Hi = Quartz.CGImageGetWidth(img), Quartz.CGImageGetHeight(img)
    W, H = (Hi, Wi) if q % 2 else (Wi, Hi)
    ctx = _ctx(W, H)
    if q == 1:
        t = Quartz.CGAffineTransformMake(0, -1, 1, 0, 0, Wi)
    elif q == 2:
        t = Quartz.CGAffineTransformMake(-1, 0, 0, -1, Wi, Hi)
    else:
        t = Quartz.CGAffineTransformMake(0, 1, -1, 0, Hi, 0)
    Quartz.CGContextConcatCTM(ctx, t)
    Quartz.CGContextDrawImage(ctx, Quartz.CGRectMake(0, 0, Wi, Hi), img)
    return Quartz.CGBitmapContextCreateImage(ctx)


def scaled(img, long_side):
    import Quartz
    Wi, Hi = Quartz.CGImageGetWidth(img), Quartz.CGImageGetHeight(img)
    s = float(long_side) / max(Wi, Hi)
    if s >= 1:
        return img
    W, H = max(1, round(Wi * s)), max(1, round(Hi * s))
    ctx = _ctx(W, H)
    Quartz.CGContextDrawImage(ctx, Quartz.CGRectMake(0, 0, W, H), img)
    return Quartz.CGBitmapContextCreateImage(ctx)


def half(img, right):
    import Quartz
    Wi, Hi = Quartz.CGImageGetWidth(img), Quartz.CGImageGetHeight(img)
    m = Wi // 2
    return Quartz.CGImageCreateWithImageInRect(img, Quartz.CGRectMake(m if right else 0, 0, Wi - m if right else m, Hi))


def read(img, fast=False, dirs=None, weigh=False):
    """Its lines, as Vision reads them: [(text, confidence, x, y, w, h)]. dirs, if given: how many lines Vision's own corners say run left to
    right ('up'), right to left ('over'), up the page ('rise') or down it ('fall'); weigh: how many letters, not lines."""
    import Vision
    req = Vision.VNRecognizeTextRequest.alloc().init()
    req.setRecognitionLevel_(Vision.VNRequestTextRecognitionLevelFast if fast else Vision.VNRequestTextRecognitionLevelAccurate)
    req.setUsesLanguageCorrection_(not fast)
    try:   # (English first, and names and titles in the languages Criterion's films most are: left to guess, it read "Netusil" as "Netusiliằ")
        req.setAutomaticallyDetectsLanguage_(False)
        req.setRecognitionLanguages_(['en-US', 'fr-FR', 'it-IT', 'de-DE', 'es-ES'])
    except Exception:
        pass
    from Foundation import NSDictionary
    # (its options a real NSDictionary, not a Python one: macOS looked keys up in that and stopped every booklet, 6 Dec 2026, "NSInvalidArgumentException
    # - key does not exist")
    hd = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(img, NSDictionary.dictionary())
    ok = hd.performRequests_error_([req], None)
    if isinstance(ok, tuple) and not ok[0]:
        return []
    out = []
    if dirs is not None:
        import Quartz
        Wi, Hi = Quartz.CGImageGetWidth(img), Quartz.CGImageGetHeight(img)
    for o in req.results() or []:
        cs = o.topCandidates_(1)
        if not cs:
            continue
        if dirs is not None:
            try:
                bl, br = o.bottomLeft(), o.bottomRight()
                dx, dy = (br.x - bl.x) * Wi, (br.y - bl.y) * Hi
                k = 'up' if dx > abs(dy) else 'over' if -dx > abs(dy) else 'rise' if dy > 0 else 'fall'
                dirs[k] = dirs.get(k, 0) + (len(str(cs[0].string()).strip()) if weigh else 1)
            except Exception:
                pass
        b = o.boundingBox()
        out.append((str(cs[0].string()), float(cs[0].confidence()), float(b.origin.x), float(b.origin.y), float(b.size.width), float(b.size.height)))
    return out


def save_jpeg(img, path, q=0.8):
    """The picture written as a JPEG, by AppKit's own (ImageIO's, with its quality as a key, stopped every booklet on the Mac mini, 6 Dec 2026:
    "NSInvalidArgumentException - key does not exist"); ImageIO's plainly, with no settings, if AppKit can't."""
    part = path + '.part.jpg'
    try:
        from AppKit import NSBitmapImageRep, NSBitmapImageFileTypeJPEG, NSImageCompressionFactor
        from Foundation import NSDictionary, NSNumber
        rep = NSBitmapImageRep.alloc().initWithCGImage_(img)
        data = rep.representationUsingType_properties_(NSBitmapImageFileTypeJPEG, NSDictionary.dictionaryWithObject_forKey_(NSNumber.numberWithDouble_(q), NSImageCompressionFactor))
        if not data or not data.writeToFile_atomically_(part, True):
            raise RuntimeError('AppKit wrote nothing')
    except Exception as e:
        import Quartz
        from Foundation import NSURL
        d = Quartz.CGImageDestinationCreateWithURL(NSURL.fileURLWithPath_(part), 'public.jpeg', 1, None)
        Quartz.CGImageDestinationAddImage(d, img, None)
        if not Quartz.CGImageDestinationFinalize(d):
            raise RuntimeError('couldn’t write %s (%s)' % (os.path.basename(path), str(e)[:120]))
    os.replace(part, path)


def do_book(pdf):
    """One booklet: its pages upright, spreads split, its words read; kept in OUT/<key>/. Returns (pages, paragraphs)."""
    import Quartz
    from Foundation import NSURL
    key = book_key(pdf)
    dst = os.path.join(OUT, key)
    tmp = dst + '.part'
    import shutil
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    doc = Quartz.CGPDFDocumentCreateWithURL(NSURL.fileURLWithPath_(pdf))
    if not doc:
        raise RuntimeError('not a PDF that opens')
    n = Quartz.CGPDFDocumentGetNumberOfPages(doc)
    pages, turned, split, over = [], 0, 0, 0
    for i in range(1, n + 1):
        pg = Quartz.CGPDFDocumentGetPage(doc, i)
        big = render(pg, 2400)
        small = scaled(big, 1100)
        best, bq = -1, 0
        for q in range(4):   # (the way up its words read best)
            sc = score(read(turn(small, q), fast=True))
            if sc > best * 1.15 + 5:
                best, bq = sc, q
        up = turn(big, bq)
        dirs = {}
        lines = read(up, dirs=dirs)
        W, H = Quartz.CGImageGetWidth(up), Quartz.CGImageGetHeight(up)
        side = on_side(dirs) or (1 if sideways(lines, W, H) else 0)
        if side:   # (its words read on their side: a quarter turn more, the way its lines run, if they then run across)
            up2 = turn(big, (bq + side) % 4)
            d2 = {}
            l2 = read(up2, dirs=d2)
            W2, H2 = Quartz.CGImageGetWidth(up2), Quartz.CGImageGetHeight(up2)
            across = d2.get('up', 0) + d2.get('over', 0) > d2.get('rise', 0) + d2.get('fall', 0) if (d2 or dirs) else True   # (no corners at all: an older macOS)
            if not on_side(d2) and not sideways(l2, W2, H2) and across:
                bq, up, lines, dirs, W, H = (bq + side) % 4, up2, l2, d2, W2, H2
        way = which_way(lines)
        if upside_down(dirs, way):   # (upside down, by Vision's corners or how its lines run: turned over, if it reads the right way up then)
            up2 = turn(big, (bq + 2) % 4)
            d2 = {}
            l2 = read(up2, dirs=d2)
            w2 = which_way(l2)
            if not upside_down(d2, w2) and (d2.get('up', 0) > d2.get('over', 0) or w2[0] > w2[1]):
                bq, up, lines, dirs, way = (bq + 2) % 4, up2, l2, d2, w2
                W, H = Quartz.CGImageGetWidth(up), Quartz.CGImageGetHeight(up)
                over += 1
        turned += bool(bq)
        parts = [up]
        if is_spread(lines, float(W) / H):
            parts = [half(up, False), half(up, True)]
            split += 1
        for k, im in enumerate(parts):
            ls = lines if len(parts) == 1 else read(im)
            name = 'p%03d.jpg' % (len(pages) + 1)
            out = scaled(im, 1600)
            save_jpeg(out, os.path.join(tmp, name))
            pages.append({'img': name, 'w': int(Quartz.CGImageGetWidth(out)), 'h': int(Quartz.CGImageGetHeight(out)), 'from': i,
                          'paras': page_text(ls), 'turn': bq, 'way': list(way), 'dirs': dirs})
    book = {'v': V, 'pdf': pdf, 'key': key, 'at': int(time.time()), 'pages': pages, 'turned': turned, 'spreads': split, 'over': over,
            'print': fingerprint(pdf, {})}
    with open(os.path.join(tmp, 'book.json'), 'w', encoding='utf-8') as f:
        json.dump(book, f, ensure_ascii=False)
    shutil.rmtree(dst, ignore_errors=True)
    os.replace(tmp, dst)
    return len(pages), sum(len(p['paras']) for p in pages), turned, split, over


def booklets(cache=None):
    """Each booklet PDF in a film's Extras, once each (the same file in several films' Extras: once); then each in the unpacked Criterion
    scans not with a film yet, read ahead, ready for its film (John, 7 Dec 2026, "Yes I'd like PDFs ready"): put in the film's Extras, it's
    the same file, linked, so its key, and what was read, go with it."""
    try:
        done = (json.load(open(EXTRAS)) or {}).get('done') or {}
    except (OSError, ValueError):
        done = {}
    ahead = []
    try:
        top = str((json.load(open(SCANS)) or {}).get('folder') or '')
        for d, dirs, files in (os.walk(top) if top and os.path.isdir(top) else ()):
            dirs[:] = sorted(x for x in dirs if not x.startswith('.'))
            ahead += [os.path.join(d, f) for f in sorted(files) if f.lower().endswith('.pdf') and not f.startswith('.')]
    except (OSError, ValueError):
        pass
    seen, out, prints = set(), [], set()
    placed = [d for d in sorted(set(done.values())) if d.lower().endswith('.pdf') and os.path.isfile(d)]
    for dst in placed + [a for a in ahead if os.path.isfile(a)]:
        k = book_key(dst)
        if k in seen:
            continue
        seen.add(k)
        if dst not in placed and cache is not None:   # (a scan's own copy of a booklet already with its film: that one's enough)
            try:
                if fingerprint(dst, cache) in prints:
                    continue
            except OSError:
                continue
        elif cache is not None:
            try:
                prints.add(fingerprint(dst, cache))
            except OSError:
                pass
        out.append(dst)
    return out


def label(pdf):
    """A booklet by its film (its folder, above Extras), or by its own name, its film not here yet."""
    if os.path.basename(os.path.dirname(pdf)) == 'Extras':
        return os.path.basename(os.path.dirname(os.path.dirname(pdf)))
    return os.path.splitext(os.path.basename(pdf))[0] + ' (its film not here yet)'


def read_before(cache):
    """Each booklet read already (this way), by what's in it: {fingerprint: its folder}."""
    out = {}
    for k in (os.listdir(OUT) if os.path.isdir(OUT) else []):
        if k.endswith('.part'):
            continue
        d = os.path.join(OUT, k)
        try:
            b = json.load(open(os.path.join(d, 'book.json'))) or {}
        except (OSError, ValueError):
            continue
        if b.get('v') != V:
            continue
        fp = b.get('print')
        if not fp and b.get('pdf') and os.path.isfile(b['pdf']):
            try:
                fp = fingerprint(b['pdf'], cache)
            except OSError:
                fp = None
        if fp:
            out.setdefault(fp, d)
    return out


def take_over(pdf, src):
    """A copy of a booklet read already (read ahead, its film not here then; put in its film's Extras since, a new file): what was read,
    taken over for it, not read again."""
    import shutil
    dst = os.path.join(OUT, book_key(pdf))
    tmp = dst + '.part'
    shutil.rmtree(tmp, ignore_errors=True)
    shutil.copytree(src, tmp)
    b = json.load(open(os.path.join(tmp, 'book.json')))
    b.update(pdf=pdf, key=book_key(pdf), at=int(time.time()))
    with open(os.path.join(tmp, 'book.json'), 'w', encoding='utf-8') as f:
        json.dump(b, f, ensure_ascii=False)
    shutil.rmtree(dst, ignore_errors=True)
    os.replace(tmp, dst)
    return len(b.get('pages') or [])


def is_done(pdf):
    try:
        return (json.load(open(os.path.join(OUT, book_key(pdf), 'book.json'))) or {}).get('v') == V
    except (OSError, ValueError):
        return False


def picture_turn(d):
    """Which way a picture wants turning (quarter turns clockwise), by how many of its letters Vision's corners say run which way: most up
    or down it, on its side (a case's back laid on its side, Walker's: its spine's few words across); most right to left, upside down."""
    u, o, r, f = (d.get(k, 0) for k in ('up', 'over', 'rise', 'fall'))
    if r + f >= 20 and r + f > 2 * (u + o):
        return 1 if r >= f else 3
    if o >= 20 and o > 2 * (u + r + f):
        return 2
    return 0


def reads_across(d):
    """Its letters, most of them, running left to right."""
    u = d.get('up', 0)
    return u >= 20 and u > 2 * (d.get('over', 0) + d.get('rise', 0) + d.get('fall', 0))


def load_picture(path, long_side):
    """A picture as it's shown (its own turn, if its file has one, done), its longer side at most long_side."""
    import Quartz
    from Foundation import NSURL, NSDictionary, NSNumber
    src = Quartz.CGImageSourceCreateWithURL(NSURL.fileURLWithPath_(path), None)
    if not src:
        raise RuntimeError('not a picture that opens')
    opts = NSDictionary.dictionaryWithObjects_forKeys_(
        [NSNumber.numberWithBool_(True), NSNumber.numberWithBool_(True), NSNumber.numberWithInt_(int(long_side))],
        [Quartz.kCGImageSourceCreateThumbnailFromImageAlways, Quartz.kCGImageSourceCreateThumbnailWithTransform, Quartz.kCGImageSourceThumbnailMaxPixelSize])
    img = Quartz.CGImageSourceCreateThumbnailAtIndex(src, 0, opts)
    if not img:
        raise RuntimeError('not a picture that opens')
    return img


def picture_files():
    """Every Criterion picture: those in the unpacked scans, then their copies in films' Extras."""
    out = []
    try:
        top = str((json.load(open(SCANS)) or {}).get('folder') or '')
        for d, dirs, files in (os.walk(top) if top and os.path.isdir(top) else ()):
            dirs[:] = sorted(x for x in dirs if not x.startswith('.'))
            out += [os.path.join(d, f) for f in sorted(files) if f.lower().endswith(PIC_EXT) and not f.startswith('.')]
    except (OSError, ValueError):
        pass
    try:
        done = (json.load(open(EXTRAS)) or {}).get('done') or {}
    except (OSError, ValueError):
        done = {}
    out += sorted(set(d for d in done.values() if str(d).lower().endswith(PIC_EXT)))
    return [f for f in dict.fromkeys(out) if os.path.isfile(f)]


def pictures(cache):
    """Each Criterion picture not looked at yet, looked at (once, by what's in it: a copy in a film's Extras is the scan's), and one on its
    side or upside down given a copy turned the right way (TURNED), checked to read across then; criterion-pictures.json: which, by each
    file's own path, for the gateway to show in its place."""
    files = picture_files()
    try:
        st = json.load(open(PICS)) or {}
    except (OSError, ValueError):
        st = {}
    if st.get('v') != PV:
        st = {'v': PV, 'seen': {}, 'turned': {}}
    seen, fps = st['seen'], {}
    for f in files:
        try:
            fps[f] = fingerprint(f, cache)
        except OSError:
            pass
    todo = [f for f in dict.fromkeys(f for f in files if f in fps) if fps[f] not in seen]
    todo = list({fps[f]: f for f in reversed(todo)}.values())[::-1]   # (each picture once, by the first file of it: the scan's own)

    def keep():
        st['turned'] = {f: {'file': os.path.join(TURNED, fp.replace(':', '-') + '.jpg'), 'q': seen[fp]['q']} for f, fp in fps.items()
                        if (seen.get(fp) or {}).get('q') and os.path.isfile(os.path.join(TURNED, fp.replace(':', '-') + '.jpg'))}
        st['at'] = int(time.time())
        with open(PICS + '.part', 'w', encoding='utf-8') as fh:
            json.dump(st, fh, ensure_ascii=False)
        os.replace(PICS + '.part', PICS)

    if todo:
        if not need_vision():
            return 1
        os.makedirs(TURNED, exist_ok=True)
        say('Criterion pictures: %d to look at' % len(todo))
    turned, t0 = [], time.time()
    for n, f in enumerate(todo):
        fp = fps[f]
        try:
            img = load_picture(f, 1600)
            d = {}
            read(img, dirs=d, weigh=True)
            q, got = picture_turn(d), 0
            for qt in ([q, 4 - q] if q in (1, 3) else [q] if q else []):   # (checked: it reads across, turned that way)
                d2 = {}
                read(turn(img, qt), dirs=d2, weigh=True)
                if reads_across(d2):
                    got = qt
                    break
            if got:
                out = os.path.join(TURNED, fp.replace(':', '-') + '.jpg')
                save_jpeg(turn(load_picture(f, 30000), got), out, q=0.9)
                turned.append(os.path.basename(f))
            seen[fp] = {'q': got, 'd': d, 'name': os.path.basename(f)}
        except Exception as e:
            say('Criterion picture not looked at: %s: %s' % (os.path.basename(f), str(e)[:200]))
            seen[fp] = {'q': 0, 'error': str(e)[:200], 'name': os.path.basename(f)}
        if n % 25 == 24:
            keep()
            say('Criterion pictures: %d of %d looked at' % (n + 1, len(todo)))
    keep()
    try:
        with open(PRINTS + '.part', 'w') as fh:
            json.dump(cache, fh)
        os.replace(PRINTS + '.part', PRINTS)
    except OSError:
        pass
    n_on = sum(1 for v in seen.values() if v.get('q'))
    if todo:
        say('Criterion pictures: %d looked at, in %ds; %d of them on their side or upside down, turned the right way%s (%d of all %d)' % (
            len(todo), time.time() - t0, len(turned), (': ' + ', '.join(turned)) if turned else '', n_on, len(seen)))
    return 0


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd not in ('run', 'one', 'pictures'):
        print(__doc__)
        return 2
    try:
        cache = json.load(open(PRINTS)) or {}
    except (OSError, ValueError):
        cache = {}
    rc = 0 if cmd == 'pictures' else books(cmd, cache)
    if cmd in ('run', 'pictures') and rc == 0:
        rc = pictures(cache)
    return rc


def books(cmd, cache):
    """The booklets: each not read yet, read (or what was read for the same booklet, taken over)."""
    todo = [sys.argv[2]] if cmd == 'one' else [b for b in booklets(cache) if not is_done(b)]
    good = 0
    if cmd == 'run' and todo:   # (one read already, by what's in it: taken over, not read again)
        before, left = read_before(cache), []
        for b in todo:
            try:
                src = before.get(fingerprint(b, cache))
                if src:
                    n = take_over(b, src)
                    good += 1
                    say('Criterion booklet ready: %s: %d pages, read already (ahead of its film, or the same booklet elsewhere)' % (label(b), n))
                    continue
            except Exception as e:
                say('Criterion booklet not taken over: %s: %s' % (label(b), str(e)[:200]))
            left.append(b)
        todo = left
    try:
        os.makedirs(OUT, exist_ok=True)
        with open(PRINTS + '.part', 'w') as f:
            json.dump(cache, f)
        os.replace(PRINTS + '.part', PRINTS)
    except OSError:
        pass
    if cmd == 'run' and len(sys.argv) > 2 and sys.argv[2].isdigit():
        todo = todo[:int(sys.argv[2])]
    if not todo:
        say('Criterion booklets: every one read already' if not good else 'Criterion booklets: %d ready' % good)
        return 0
    if not need_vision():
        return 1
    os.makedirs(OUT, exist_ok=True)
    good, total = 0, len(todo) + good
    for b in todo:
        t0 = time.time()
        try:
            n, p, tu, sp, ov = do_book(b)
            good += 1
            say('Criterion booklet read: %s: %d pages (%d turned the right way up, %d of them found upside down, %d spreads '
                'split), %d paragraphs, in %ds' % (label(b), n, tu, ov, sp, p, time.time() - t0))
        except Exception as e:
            import traceback
            at = [f for f in traceback.extract_tb(e.__traceback__) if f.filename.endswith('critbook.py')][-1:]   # (where in here it stopped)
            say('Criterion booklet not read: %s: %s%s' % (label(b), str(e)[:300],
                                                         ' (at line %d, %s: %s)' % (at[0].lineno, at[0].name, (at[0].line or '')[:120]) if at else ''))
    say('Criterion booklets: %d of %d read' % (good + total - len(todo), total))
    return 0


if __name__ == '__main__':
    sys.exit(main())
