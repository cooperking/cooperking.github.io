#!/usr/bin/env python3
"""Makes every film and episode stream smoothly from the Mac mini, on the Mac mini itself, a few at a time.

Written for the 2010 Mac mini (Grifflix's till 28 Nov 2026), which couldn't convert a film's picture while someone watched
(it would buffer); the new one (Apple M6) can, but converting ahead of time is kept: very big files are hard to send
smoothly over Wi-Fi and to phones. So, ahead of time, this converts the ones that need it:
  * a format browsers can't play (XviD/DivX, MPEG-2, VC-1, AV1, VP9, 10-bit H.264...)
  * too big: bigger than 1080p (John, 7 Nov 2026: "1080p is big enough for me"), or over 20 Mbps
into H.264 at up to 1080p (quality 20, at most 8 Mbps and never more than the original), with sound that plays everywhere (AAC stereo, and the
original surround kept alongside). Files that already play as they are, and 8-bit HEVC within those limits, are left alone (10-bit HEVC too, since 16 Nov 2026).

Safe:
  * it pauses whenever someone is watching (streaming comes first), and runs at low priority
  * each new file is checked (its length) before anything is moved; the original goes to "Grifflix Originals" on the
    same drive (outside the libraries), kept until you delete it
  * a film that gets a new file name (an .avi becoming .mp4) keeps its place in collections, calendars, lists and
    watching progress
  * stop it any time (Ctrl-C, or closing the window): the film it was on is simply done again next time

  python3 convert.py            what it would convert, and roughly how long (nothing changes)
  python3 convert.py go         converts, best-rated films first, then episodes, between 2am and 8am each night (it
                                waits for 2am, pauses a film at 8am and carries on at 2am); stops when all are done
  python3 convert.py go now     the same, at any hour
  python3 convert.py status     how far it has got
Overnight, through SSH, so it keeps going after you disconnect:
  nohup caffeinate -i python3 ~/Grifflix/convert.py go > ~/Grifflix/convert.out 2>&1 &
"""
import calendar, csv, errno, hashlib, json, os, re, shutil, signal, subprocess, sys, threading, time, unicodedata, urllib.parse, urllib.request

APP = os.environ.get('GRIFFLIX_DIR') or os.path.expanduser('~/Library/Application Support/Grifflix')
HOME = os.path.expanduser('~/Grifflix')
s = json.load(open(os.path.join(APP, 'settings.json')))
JF = s.get('jellyfin', 'http://127.0.0.1:8096')
GW = 'http://127.0.0.1:%s' % s.get('port', 8097)
STATE = os.path.join(HOME, 'convert-state.json')
LOG = os.path.join(HOME, 'convert.log')
PRIO = os.path.join(HOME, 'convert-priority.json')   # John's say in the order, from the admin page: films pinned to go next, and repackaging all first
NOW = os.path.join(HOME, 'convert-now.json')   # what it's doing this minute, for the admin page (through the gateway)
RUN = {'n': 0, 'total': 0, 'started': int(time.time()), 'args': sys.argv[1:]}   # (args: so the admin page's Update the Mac starts it again the same way)
MAX_W, MAX_H, MAX_MBPS = 1920, 1080, 20
CMD = sys.argv[1] if len(sys.argv) > 1 else ''
SKIP = os.path.join(HOME, 'convert-skip')   # (John's Skip on the admin page: the film it's on given up now)
MINE = os.path.getmtime(os.path.abspath(__file__))   # (this version: a newer one taken up between films, not by stopping one part way)


class MacBusy(Exception):
    """John's Mac took up converting: the Mac mini's own film stopped and cleared, back at the front of its list."""


def mac_converting():
    """John's own Mac converting a film this minute (its job heard from in the last 2 minutes), or copying one it made back to the
    G-Drive: the Mac mini's own converting stops, since both use the one G-Drive over its USB 2 and each slows the other (John, 18 Nov
    2026: "is there no way to sort this out"; "the conversion should have been stopped and cleared when I started converting on my mac")."""
    try:
        J = json.load(open(os.path.join(HOME, 'convert-jobs.json')))
        return any(j.get('mac') and not j.get('ended') and ((j.get('state') in ('started', 'converting') and time.time() - (j.get('seen') or 0) < 120)
                   or (j.get('state') == 'copying' and time.time() - (j.get('seen') or 0) < 1800)) for j in J.values())
    except (OSError, ValueError, AttributeError):
        return False


def _stopped(*a):   # (stopped (an update, a restart): its ffmpeg stopped too, never left running, or frozen, beside the next converter on
    raise SystemExit('stopped')   # the same film: Moonrise at 0%, twice: John, 14 and 15 Nov 2026)


signal.signal(signal.SIGTERM, _stopped)
# it works only at night, 2am to 8am (John, 8 Nov 2026: "2am until 8am each night unless it's in use"); "go now" ignores
# the hours (to try one straight away)
NIGHT = (int(os.environ.get('GRIFFLIX_FROM') or 2), int(os.environ.get('GRIFFLIX_TO') or 8))
ANYTIME = len(sys.argv) > 2 and sys.argv[2] == 'now'


def night():   # (any hour: no overnight-only rule now; it waits only while something plays or John's Mac converts: John, 20 Nov 2026)
    return True


def _stopped(signum, frame):   # (stopped, as Update everything does: tidied up like Ctrl-C, its ffmpeg ended and the half-made file removed,
    raise KeyboardInterrupt     # not left behind frozen; John, 12 Nov 2026)


signal.signal(signal.SIGTERM, _stopped)   # (not SIGHUP: started with nohup, it must outlive the SSH session)
os.makedirs(HOME, exist_ok=True)


def call(method, path, body=None, **q):
    url = JF + path + ('?' + urllib.parse.urlencode(q) if q else '')
    r = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), method=method,
                               headers={'Authorization': 'MediaBrowser Token="%s"' % s['jf_token'], 'Content-Type': 'application/json'})
    raw = urllib.request.urlopen(r, timeout=300).read()
    return json.loads(raw) if raw[:1] in (b'{', b'[') else None


def g(d, k, default=None):   # (Jellyfin 10 writes Name, 12 writes name)
    v = d.get(k, d.get(k[:1].lower() + k[1:]))
    return default if v is None else v


def log(*a):
    line = time.strftime('%Y-%m-%d %H:%M ') + ' '.join(str(x) for x in a)
    print(line, flush=True)
    with open(LOG, 'a') as f:
        f.write(line + '\n')


def now(state, **x):
    """The admin page's Conversions card: converting (how far), paused (why), waiting for the night, or finished."""
    try:
        tmp = NOW + '.tmp'
        json.dump(dict(RUN, state=state, at=int(time.time()), pid=os.getpid(), selfupdate=True, remuxonly=True, **x), open(tmp, 'w'))
        os.replace(tmp, NOW)
    except OSError:
        pass


def load_state():
    try:
        return json.load(open(STATE))
    except Exception:
        return {'done': {}, 'failed': {}, 'remap': {}}


def save_state(st):
    tmp = STATE + '.tmp'
    json.dump(st, open(tmp, 'w'), indent=1)
    os.replace(tmp, STATE)


# ---------------------------------------------------------------- which need it

def real_path(p):
    """A file's path as the drive spells it. The G-Drive keeps an accented name as it came ("Le\u0301on", the e and its accent apart), the
    media server gives it composed ("L\u00e9on"): the drive finds the file by either, but wouldn't delete it by the composed one, and the
    converter stopped there after every repackaging of Léon: The Professional, from 22:52 on 9 Dec 2026, nothing else done."""
    try:
        d, b = os.path.split(p)
        if d and os.path.dirname(d) != d:
            d = real_path(d)
        names = os.listdir(d)
        if b in names:
            return os.path.join(d, b)
        nb = unicodedata.normalize('NFC', b)
        hit = [n for n in names if unicodedata.normalize('NFC', n) == nb]
        return os.path.join(d, hit[0]) if len(hit) == 1 else os.path.join(d, b)
    except OSError:
        return p


def delete_original(p):
    """A film's original deleted, by other ways if the drive won't by its name though it's there (Léon: The Professional, 9-10 Dec 2026:
    found by its name, never deleted by it, whichever way its accent was written, while La Jetée's and Léon Morin, Priest's were): by its name
    as the drive lists it, renamed first, with rm. What worked is said; if none did, what had it open and what each said, so it can be put
    right. '' when deleted at once."""
    try:
        os.remove(p)
        return ''
    except FileNotFoundError:
        if not os.path.exists(p):
            raise
    d, b = os.path.split(p)
    tried = []
    try:
        names = [n for n in os.listdir(d) if unicodedata.normalize('NFC', n) == unicodedata.normalize('NFC', b)]
    except OSError as e:
        names = []
        tried.append('listing: %s' % e.strerror)
    for n in list(dict.fromkeys(names + [unicodedata.normalize('NFC', b), unicodedata.normalize('NFD', b)])):
        try:
            fd = os.open(d, os.O_RDONLY)
            try:
                os.unlink(n, dir_fd=fd)
            finally:
                os.close(fd)
            if not os.path.exists(p):
                return 'deleted by its name as the drive lists it'
        except OSError as e:
            tried.append('%s: %s' % ('as listed' if n in names else unicodedata.is_normalized('NFC', n) and 'composed' or 'decomposed', e.strerror))
    plain = os.path.join(d, '.grifflix-deleting')
    for n in names or [b]:
        try:
            os.rename(os.path.join(d, n), plain)
            os.remove(plain)
            return 'renamed, then deleted'
        except OSError as e:
            tried.append('renamed: %s' % e.strerror)
    try:
        r = subprocess.run(['/bin/rm', '-f', '--', p], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
        if not os.path.exists(p):
            return 'deleted with rm'
        tried.append('rm: %s' % (r.stderr.strip()[:80] or r.returncode))
    except Exception as e:
        tried.append('rm: %s' % e)
    try:
        who = subprocess.run(['/usr/sbin/lsof', '-F', 'c', '--', p], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60).stdout
        who = ', '.join(sorted(set(l[1:] for l in who.splitlines() if l.startswith('c')))) or 'nothing'
    except Exception as e:
        who = '? (%s)' % e
    try:
        st_ = os.stat(p)
        fl = 'flags %s, %d link%s' % (oct(getattr(st_, 'st_flags', 0)), st_.st_nlink, '' if st_.st_nlink == 1 else 's')
    except OSError as e:
        fl = 'stat: %s' % e.strerror
    raise OSError(errno.ENOENT, 'the drive finds its original but won’t delete it (open in: %s; %s; tried %s)' % (who, fl, '; '.join(tried)[:400]), p)


def load_json(path):
    try:
        return json.load(open(path))
    except (OSError, ValueError):
        return {}


MOVED = 'its file was moved or renamed while it was being made: done again under its new name'
SHRINK = 'to make smaller'   # (a file that plays, much bigger than it need be: converted once, compactly, at the end of the queue)
REPACK = 'to repackage'   # (a film whose picture plays as it is, put in an MP4 with sound every device plays: the picture copied, not converted)
# (no film's picture made again to save space, ever: John, 9 Dec 2026, "We should never have been saving space by taking away quality. That
# has severely damaged my library. The implications were in no way clear". Marty Supreme, a 7.6 GB copy made 1.8 GB on John's Mac, and
# Obsession (2025), made HEVC at 1.2 Mbps, broke into blocks in their night scenes. So nothing is made smaller, nor a film bigger than 1080p
# brought down to it: a film's picture is made again only when it can't play as it is (its format; HDR on John's Mac, for its colours),
# and then at no less than its own picture's worth; everything else is repackaged at most, its picture copied as it is. One made smaller on
# John's Mac before this, still to be put in place, is thrown away and its original kept)
NO_SHRINK = True
NO_SHRINK_SAY = 'not made smaller: Grifflix doesn’t make films smaller now, as a smaller copy loses picture, worst in night scenes (John, 9 Dec 2026); it stays as it is'
# (converting carefully, from 9 Dec 2026 (John: "I still want films to be a reasonable size. Some conversion needs to be done. Your selection of
# it and way of doing it was not clear though" ... "Go back to converting carefully"). Till 17 Dec 2026 only a file far bigger than a good
# streaming service's best 1080p was made smaller (10 Mbps of picture in H.264, 7 in HEVC or VP9, at 1080p); since then every H.264 picture
# and HEVC heavier than a streaming service sends, the largest first (careful_worth); and a picture bigger than 1080p brought down to it (not HDR). Every
# picture made again (those, and those that can't play as they are) is made by the software encoder, x265, on the Mac mini or on John's Mac
# alike, 10-bit, more bits for dark areas; never Apple's video chip, whose quality setting starved night scenes (Marty Supreme, Obsession).
# At x265's standard setting (medium) and quality 22 to make one smaller (18 till 16 Dec; 20 for a format that can't play), not its slow setting at 18 and 16 as from 9 Dec:
# about twice as fast, the picture the same to the eye (John, 11 Dec 2026, "we should speed up conversions as suggested, but not to the point
# of ruining them" ... "I think we can speed up beyond the careful conversion settings, which is a bit extreme"; One Battle After Another,
# a 4.1 GB AV1 copy, came out 42.2 GB at 16). A film made smaller is held to a good streaming service's rate (stream_top); one converted for
# its format no more than its own rate (twice that from AV1 or VP9, which need less than HEVC). Then its darkest scenes are checked against
# the original's (dark_check) before the original goes; one that comes out no smaller, or shows more blocks in the dark, isn't kept. Not
# "saves less than a quarter", as till 16 Dec 2026: John, "I'm not sure why it needs to save a quarter as a rule. Smaller is better than
# nothing so long as the film isn't damaged")
CAREFUL = True
# (and which films that play are made smaller: since 17 Dec 2026 the whole library, the largest first, not only one far bigger than it need be
# (10 Mbps of picture in H.264, 7 in HEVC, at 1080p, from 9 Dec): every 8-bit H.264 picture that isn't a poor copy (made HEVC under the ceiling
# below, it comes out smaller), and HEVC heavier than a good streaming service sends (stream_top). Never one Grifflix has made already
# (gather: converting a film twice loses picture twice), HDR, or a poor copy. John, 17 Dec 2026, asked whether the converter should work
# through the rest of the H.264 library (about 2,000 films, 3.2 TB, about 1 TB to save, months of converting): "It should work through,
# largest first". Films just come in, anything that can't play and the MKVs still go first)
CAREFUL_PRESET = 'medium'
# (making smaller at quality 21, not 18: at 18, with the grain all kept, a grainy film transfer came out about the size it was, and 22 of the
# films tried from 9 to 15 Dec were left as they were for saving too little (The Wizard of Oz 9.3 GB to 7.5, Masculin Féminin 9.8 to 7.9,
# D.O.A. 6.2 to 6.4): John, 16 Dec 2026, "there's no way that many can't be made a lot smaller". Then 22, and every film made again held
# to a good streaming service's rate (stream_top, below), not well above it: John, the same day, "It doesn't need to be well above what
# streaming services gives you at 1080p. It needs to be comparable to a good streaming service while also taking into account the fact that
# it streams from a Mac mini". The night-scene check against the original and the quarter saved, below, still decide whether the new copy
# is kept. A film converted for its format, which has to be made again anyway, at 20, under the same ceiling)
CAREFUL_CRF, CAREFUL_CRF_FORMAT = 22, 20
CAREFUL_SAY = 'made in software (x265), never a video chip: on the Mac mini or your Mac, whichever is free'
# (and every film made again no heavier than a good streaming service sends, whatever its quality setting asks: HEVC at most 6 Mbps at
# 1080p, 3.5 at 720p, 2 smaller, its peaks held there (the buffer twice that), which a home connection's upload carries to more than one
# viewer at once; 10, 6 and 4 till 16 Dec 2026 (John: "comparable to a good streaming service while also taking into account the fact that
# it streams from a Mac mini"). John, 11 Dec
# 2026, "the whole aim is always to make the files playable easily over Grifflix. That is the full aim of the entire project": One Battle
# After Another came out 34.8 Mbps, 42.2 GB. A film made smaller once before this and kept as it was (The Long Farewell, 36 Mbps, its grain
# taking all a quality setting gave it) is tried again under it)
CEIL_SINCE = 1797017400   # (11 Dec 2026, 19:30 UTC)


def stream_top(w, h):
    """The most a film made again may take (kbps), by the size it comes out at: a good streaming service's HEVC rate for that size."""
    return 6000 if (w >= 1700 or h >= 900) else 3500 if (w >= 1100 or h >= 600) else 2000


def over_1080(w, h):
    """Bigger than 1080p: wider than 1920, or taller than 1080 with more picture than 1080p by a quarter. Not a 1920 x 1280 open-matte
    picture (Suddenly, Obsession): made again only to lose 200 lines, a second compression for nothing (11 Dec 2026)."""
    return w > MAX_W + 8 or (h > MAX_H + 8 and w * h > MAX_W * MAX_H * 1.25)


def is_hdr(v):
    tr = (g(v, 'ColorTransfer') or '').lower()
    return (g(v, 'VideoRange') or '').upper() == 'HDR' or tr in ('smpte2084', 'arib-std-b67') or 'dovi' in (g(v, 'VideoRangeType') or '').lower()


POOR = .035   # (the Library's line for a poor copy: bits of picture per pixel per frame, allowing for how efficient its format is)


# (every film made again is made HEVC (H.265), 8-bit, in an MP4 labelled hvc1 as Apple's devices need; it plays almost everywhere, and where
# it doesn't the player says why. Not "about 40% smaller at the same picture", as was said here and on the admin page before 9 Dec 2026: that
# holds only for a film made from its master at a generous rate. A film already compressed loses picture every time it's compressed again,
# and the more so the smaller it's made, worst in night scenes. So nothing is made again to save space now (NO_SHRINK, above).
# John, 25 Nov 2026, "My aim is to have good 1080p mp4 films in a format playable everywhere (or almost everywhere) ... as small as they can be
# without losing noticeable quality" ... "HEVC is fine, so go ahead")
HEVC_OUT = True
# (every MKV first, on the Mac mini, its extras too, quickly; then the rest shared between the Mac mini and John's Mac, each taking the next
# on the one queue: John, 28 Nov 2026, the new Mac mini with its own video chip in, "I want all mkv files converted quickly by the mac mini
# first, including extras. Then the work needs splitting between the two.")
SPLIT = True
VT_Q = int(os.environ.get('GRIFFLIX_VT_Q') or 60)   # (the hardware encoder's quality for making a film smaller, as on John's Mac)
XD = ('other', 'others', 'extras', 'extra', 'featurettes', 'behind the scenes', 'deleted scenes', 'interviews', 'trailers', 'shorts', 'scenes', 'bonus', 'clips')
HE = 1.6   # (H.264 needs about this many times HEVC's rate for a like picture, made from the same master: not from an H.264 copy)


def size_top(w, h):
    """What a film of this size is made at, at most (Mbps): 1080p 6, 720p 3.5, smaller 2; by its width as well as its height, so a widescreen
    1080p film (1920 x 800) counts as 1080p, not 720p (Heaven's Gate was to be made at 3.5: 25 Nov 2026)."""
    return 6 if (w >= 1700 or h >= 900) else 3.5 if (w >= 1100 or h >= 600) else 2


def careful_worth(mbps, w, h, vc=''):
    """Converting carefully (CAREFUL): whether a film that plays is made smaller, by its picture (Mbps): any H.264 (made HEVC, it comes out
    smaller); HEVC (or VP9, AV1) only when heavier than a good streaming service sends for its size (6 Mbps at 1080p, 3.5 at 720p, 2 smaller).
    Since 17 Dec 2026: John, "It should work through, largest first"."""
    vc = (vc or '').lower()
    if not mbps:
        return False
    if vc in ('hevc', 'h265', 'vp9', 'av1'):
        return mbps > stream_top(w, h) / 1000.0
    return True


def worth_smaller(mbps, w, h, vc=''):
    """The one rule for whether a film is made smaller (here, the Library and John's queue alike): its rate at least one and a half times
    what it would be made at (6 Mbps at 1080p, 3.5 at 720p, 2 below), whatever its format, as it comes out H.264 at no more than that: a third
    smaller at least, and still well above a good copy; or bigger than 1080p. John, 25 Nov 2026, "I have films that are very large marked as
    good which is confusing"."""
    if over_1080(w, h):
        return True
    if CAREFUL:
        return careful_worth(mbps, w, h, vc)
    if HEVC_OUT and (vc or '').lower() == 'h264':   # (H.264 made HEVC: at most its own picture's worth, about 40% smaller, whatever its rate)
        return bool(mbps)
    return bool(mbps) and mbps >= 1.5 * size_top(w, h) / (HE if HEVC_OUT else 1)   # (HEVC already: only one well over what it would be made at)


def pic_bpp(mbps, w, h, vc):
    """How much picture a file carries for its size, as the Library judges it (admin's lbGrade): HEVC and VP9 count 1.6 times H.264,
    AV1 twice, older formats 0.6."""
    vc = (vc or '').lower()
    eff = 2.0 if vc == 'av1' else 1.6 if vc in ('hevc', 'h265', 'vp9') else 1.0 if vc == 'h264' else .6
    return mbps * 1e6 * eff / (w * h * 24) if mbps and w and h else None


def est_save(ms, gb, mins, mode):
    """About how much space (GB) making a film would save: what it would come out as (HEVC, at no more than its picture needs or the set rate,
    its sound about 0.25 Mbps) against what it is. A repackaging: none."""
    if mode == 'remux' or not gb or not mins:
        return 0
    v = next((x for x in g(ms, 'MediaStreams', []) if g(x, 'Type') == 'Video'), {})
    w, h = min(g(v, 'Width', 0) or 1920, MAX_W), min(g(v, 'Height', 0) or 1080, MAX_H)
    mbps = (g(ms, 'Bitrate') or g(v, 'BitRate') or 0) / 1e6 or gb * 8000 / (mins * 60)
    vc = (g(v, 'Codec') or '').lower()
    eff = (2.0 if vc == 'av1' else 1.6 if vc in ('hevc', 'h265', 'vp9') else 1.0 if vc == 'h264' else .6) / (HE if HEVC_OUT else 1)
    top = size_top(w, h) / (HE if HEVC_OUT else 1)
    floor = POOR * w * h * 24 * 1.3 / 1e6 / (HE if HEVC_OUT else 1)
    out = (min(top, max(floor, max(.2, mbps - .25) * eff)) + .25) * mins * 60 / 8 / 1000
    return round(max(0, gb - out), 1)


def reencode_reason(v, mbps, hdr, pic=None):
    """Why a film's picture is to be made again (HEVC), or None if it stays as it is: a format not every device plays. (With NO_SHRINK, as
    since 9 Dec 2026, never to make it smaller: not bigger than 1080p, H.264 or HEVC well over what it would be made at.) Never an HDR one (its colours: kept as it is), a
    poor copy (it would come out no better: left for replacing), or 10-bit HEVC at a fair rate (it plays: John, 16 Nov 2026)."""
    vc = (g(v, 'Codec') or '').lower()
    w, h = g(v, 'Width', 0), g(v, 'Height', 0)
    bits = g(v, 'BitDepth', 8) or 8
    prof = (g(v, 'Profile') or '').lower()
    if hdr:
        return None
    if (over_1080(w, h)) and (CAREFUL or not NO_SHRINK):
        return 'bigger than 1080p (%dx%d)' % (w, h) + (': brought down to it, carefully' if CAREFUL else '')
    b_ = pic_bpp(mbps, w, h, vc)
    if b_ is not None and b_ < POOR:
        return None
    if CAREFUL and (vc in ('hevc', 'h265') or (vc == 'h264' and bits <= 8 and '10' not in prof)):   # (carefully: any H.264, HEVC over the ceiling)
        pm_ = pic or mbps
        return SHRINK + ', carefully (%.1f Mbps of picture, %s)' % (pm_, 'H.264: made HEVC' if vc == 'h264' else 'HEVC: heavier than a good streaming service sends') if careful_worth(pm_, w, h, vc) else None
    if vc in ('hevc', 'h265'):
        return SHRINK + ' (%.1f Mbps)' % mbps if worth_smaller(mbps, w, h, vc) and not NO_SHRINK else None
    if vc == 'h264' and bits <= 8 and '10' not in prof:
        if NO_SHRINK:
            return None
        if not HEVC_OUT:
            return SHRINK + ' (%.1f Mbps)' % mbps if worth_smaller(mbps, w, h, vc) else None
        return SHRINK + ' (%.1f Mbps H.264, made HEVC)' % mbps if mbps else None
    return 'format (%s%s)' % (vc or '?', ', 10-bit' if bits > 8 or '10' in prof else '')


def why(ms):
    streams = g(ms, 'MediaStreams', [])
    v = next((x for x in streams if g(x, 'Type') == 'Video'), None)
    if not v:
        return None
    vc = (g(v, 'Codec') or '').lower()
    w, h = g(v, 'Width', 0), g(v, 'Height', 0)
    bits = g(v, 'BitDepth', 8) or 8
    prof = (g(v, 'Profile') or '').lower()
    mbps = (g(ms, 'Bitrate') or g(v, 'BitRate') or 0) / 1e6
    if not mbps and g(ms, 'Size') and g(ms, 'RunTimeTicks'):   # (no rate recorded: from the file's size and length)
        mbps = g(ms, 'Size') * 8 / (g(ms, 'RunTimeTicks') / 1e7) / 1e6
    # (every MKV, and any other file that isn't an MP4, is repackaged first, the picture copied as it is, even if it's to be converted
    # later: the whole library put right quickly, then the slow conversions (John, 12 Nov 2026: "I want all MKV's repackaged before they
    # are converted, even if they also need converting later"). Once it's an MP4, the next look finds what's still to convert)
    cont0 = [c.strip() for c in (g(ms, 'Container') or '').lower().split(',') if c.strip()]
    # (an MKV whose picture an MP4 holds as it is (H.264, HEVC) repackaged first, quickly, on the Mac mini, even if it's to be made HEVC
    # later: John, 28 Nov 2026, "I want all mkv files converted quickly by the mac mini first", the rule of 12 Nov again)
    if SPLIT and cont0 and not any(c in ('mp4', 'm4v', 'mov') for c in cont0) and vc in ('h264', 'hevc', 'h265'):
        return REPACK + ' (%s file)' % cont0[0].upper()
    if HEVC_OUT:   # (one whose picture is made again goes straight to it, as an MP4: repackaged first, it would be done twice; an MKV plays meanwhile,
        # repackaged as it plays, the picture untouched: 25 Nov 2026, the rule of 12 Nov (MKVs repackaged first) made when converting took hours)
        vb_ = (g(v, 'BitRate') or 0) / 1e6   # (its picture's own rate: the sound (a lossless 5.1 is 3 or 4 Mbps) not counted)
        ab_ = sum((g(x, 'BitRate') or 0) for x in streams if g(x, 'Type') == 'Audio') / 1e6
        pic_ = vb_ if 0 < vb_ <= mbps * 1.02 else max(0.0, mbps - ab_) if ab_ else mbps
        r_ = reencode_reason(v, mbps, is_hdr(v), pic_)
        if r_:
            return r_
    if cont0 and not any(c in ('mp4', 'm4v', 'mov') for c in cont0):
        return REPACK + ' (%s file)' % cont0[0].upper()
    # (an HDR picture (HDR10, Dolby Vision, HLG) is never made smaller or turned into 1080p here: its colours need converting too, which
    # this ffmpeg can't, and it came out washed out. It's kept as it is, only repackaged if need be: 18 Nov 2026, Wild at Heart)
    hdr = is_hdr(v)
    if (over_1080(w, h)) and not hdr:
        return 'bigger than 1080p (%dx%d)' % (w, h)
    # (10-bit HEVC left as it is too, like 8-bit: every player John has plays it, and a device that can't is sent a conversion made as
    # it plays (John, 16 Nov 2026: "new films already turned to mp4, but now being converted again just because HEVC. I haven't found a
    # player that can't play HEVC"). Still repackaged if it isn't an MP4 or its sound isn't one every device plays)
    if (vc in ('hevc', 'h265')) or (vc == 'h264' and bits <= 8 and '10' not in prof):
        # (the picture plays as it is (8-bit H.264; 8-bit HEVC on the devices that play HEVC; 10-bit HEVC, which many browsers and TV
        # sticks can't, is converted: John, 11 Nov 2026, Rushmore). It must also be in an MP4 with sound every device plays, or a device
        # can only have it through the media server's repackaging as it plays, which devices often fail on (John, 12 Nov 2026: "Playing
        # as it is" but not playing): then it's repackaged here, the picture copied untouched, which takes minutes, not hours)
        cont = [c.strip() for c in (g(ms, 'Container') or '').lower().split(',') if c.strip()]
        auds = [x for x in streams if g(x, 'Type') == 'Audio']
        a = next((x for x in auds if g(x, 'IsDefault')), auds[0] if auds else None)
        if not any(c in ('mp4', 'm4v', 'mov') for c in cont):
            return REPACK + ' (%s file)' % ((cont[0] if cont else '?').upper())
        if a and (g(a, 'Codec') or '').lower() not in ('aac', 'mp3'):
            return REPACK + ' (%s sound)' % ((g(a, 'Codec') or '?').upper())
        # (more than a gigabyte of soundtracks beyond the one kept (dubs, second copies; commentaries stay): repackaged to one, the
        # picture copied, a few minutes: John, 19 Nov 2026, "I only need one English soundtrack")
        la = (g(a, 'Language') or '').lower() if a else ''
        extra = [x for x in auds if x is not a and not ((g(x, 'Language') or '').lower() in (la, '', 'und') and keep_beside(None, None, g(x, 'Title') or '', g(x, 'Channels') or 2))]
        secs = (g(ms, 'RunTimeTicks') or 0) / 1e7
        # (a dub, in another language, always: John's rule since 15 Nov 2026, "I always want the original language - never the dub", which
        # the converter had read as which soundtrack plays first only, keeping the dubs: John, 19 Nov 2026, "My no dubs rule was a while ago")
        dubs = [x for x in extra if (g(x, 'Language') or '').lower() not in (la, '', 'und')]
        if dubs or (extra and sum((g(x, 'BitRate') or 640000) for x in extra) * secs / 8 / 1e9 >= 1.0):
            return REPACK + (' (%d dub%s dropped)' % (len(dubs), '' if len(dubs) == 1 else 's') if dubs else ' (%d soundtracks: one kept)' % (len(extra) + 1))
        # (a file much bigger than its picture needs: made smaller, once, at the careful setting, last of all (John, 12 Nov 2026:
        # "converted to a smaller size without losing noticeable quality", "I don't want to convert films twice"). Grifflix's own
        # conversions are all under 8 Mbps, so never made again; HEVC is already efficient, so only far bigger ones)
        if not HEVC_OUT and not hdr and not NO_SHRINK and worth_smaller(mbps, w, h, vc):   # (the one rule: worth_smaller)
            return SHRINK + ' (%.1f Mbps)' % mbps
        return None
    # (a copy already poor isn't converted: it would come out no better, and then be one to replace; left as it is, the Library saying replace
    # it: John, 25 Nov 2026, "we shouldn't ever be converting things and then saying we should replace them. I don't want to be making poor
    # quality versions of things")
    if HEVC_OUT:   # (its picture stays as it is: reencode_reason said so above)
        return None
    b_ = pic_bpp(mbps, w, h, vc)
    if b_ is not None and b_ < POOR:
        return None
    return 'format (%s%s)' % (vc or '?', ', 10-bit' if bits > 8 or '10' in prof else '')


def shrinks(ms):
    """(Always 0 with NO_SHRINK, as since 9 Dec 2026: nothing made smaller.) A film to be repackaged whose picture is much bigger than it need be: its rate (Mbps) if so, else 0. On John's Mac it's then made
    smaller straight away, not only repackaged: at least one and a half times the converted rate (6 Mbps at 1080p, 3.5 at 720p, 2 below);
    never HEVC (H.264 needs more for the same picture), HDR (its colours), or one bigger than 1080p (converted anyway). John, 25 Nov 2026,
    "if that's happening on my mac it should say it's a full conversion job" ... "Convert only if smaller"."""
    streams = g(ms, 'MediaStreams', [])
    v = next((x for x in streams if g(x, 'Type') == 'Video'), None)
    if NO_SHRINK or not v or is_hdr(v):
        return 0
    w, h = g(v, 'Width', 0), g(v, 'Height', 0)
    if over_1080(w, h):
        return 0
    mbps = (g(ms, 'Bitrate') or g(v, 'BitRate') or 0) / 1e6
    if not mbps and g(ms, 'Size') and g(ms, 'RunTimeTicks'):
        mbps = g(ms, 'Size') * 8 / (g(ms, 'RunTimeTicks') / 1e7) / 1e6
    return round(mbps, 1) if worth_smaller(mbps, w, h, g(v, 'Codec')) else 0   # (the one rule)


NOSHRINK_F = os.path.join(os.path.expanduser('~/Grifflix'), 'convert-noshrink.json')


def noshrink():
    """Films made smaller once that saved too little (the original kept): never made smaller again, only repackaged if they need it."""
    try:
        return json.load(open(NOSHRINK_F)) or {}
    except (OSError, ValueError):
        return {}


REREAD = set()   # (films the media server was asked to read again, this run: once each)
VIDEO = ('.mkv', '.mp4', '.m4v', '.avi', '.mov', '.ts', '.m2ts', '.webm', '.wmv', '.mpg', '.mpeg', '.flv', '.vob')


def ours():
    """The films whose picture Grifflix has made already (converted, not only repackaged), by their file: its size when made (GB). Not made
    smaller again: converting a film twice loses picture twice (17 Dec 2026, the whole library made smaller, largest first). A file put
    in its place since (another copy) isn't Grifflix's: its size differs."""
    out = {}
    hist = []
    try:
        for l_ in open(os.path.join(HOME, 'convert-history.jsonl'), encoding='utf-8'):
            try:
                hist.append(json.loads(l_))
            except ValueError:
                pass
    except OSError:
        pass
    for x in hist + list((st.get('done') or {}).values()):
        w_ = str(x.get('why') or '')
        a_ = x.get('after') or {}
        if x.get('to') and a_.get('gb') and (w_.startswith(SHRINK) or w_.startswith('format') or w_.startswith('bigger than')):
            out[unicodedata.normalize('NFC', os.path.normcase(x['to']))] = a_['gb']
    return out


def made_by_us(path, OURS):
    """Whether this file is one Grifflix made (ours()): the same file, its size as it was when made."""
    gb_ = OURS.get(unicodedata.normalize('NFC', os.path.normcase(path or '')))
    if not gb_:
        return False
    try:
        return abs(os.path.getsize(path) / 1e9 - gb_) <= max(.15, gb_ * .03)
    except OSError:
        return False


def gather():
    libs = s.get('libraries', {})
    out = []
    NS_ = noshrink()
    OURS = ours()
    for lib, types in (('movies', 'Movie'), ('tv', 'Episode')):
        if not libs.get(lib):
            continue
        start = 0
        while True:
            r = call('GET', '/Users/%s/Items' % s['jf_user_id'], ParentId=libs[lib], Recursive='true', IncludeItemTypes=types,
                     Fields='MediaSources,Path,ProductionYear,CommunityRating,DateCreated', StartIndex=start, Limit=300, SortBy='SortName')
            for it in g(r, 'Items', []):
                ms = (g(it, 'MediaSources') or [{}])[0]
                w = why(ms)
                p_ = g(it, 'Path') or ''
                if not any(g(x, 'Type') == 'Video' for x in g(ms, 'MediaStreams', [])) and p_.lower().endswith(VIDEO) and os.path.exists(p_) and g(it, 'Id') not in REREAD:
                    # (no picture known: the media server read the file while it was still being copied in, and the converter couldn't
                    # tell what it needs, so it was skipped (John, 13 Nov 2026: Obsession, copied in overnight). Read again: the next look has it)
                    REREAD.add(g(it, 'Id'))
                    try:
                        call('POST', '/Items/%s/Refresh' % g(it, 'Id'), metadataRefreshMode='FullRefresh', imageRefreshMode='Default',
                             replaceAllMetadata='false', replaceAllImages='false')
                        log('  %s: the media server had no details of its file (read while being copied in?): asked to read it again' % g(it, 'Name'))
                    except Exception:
                        pass
                if w and not w.startswith(REPACK) and g(it, 'Id') in NS_ and not (CAREFUL and w.startswith(SHRINK) and (NS_[g(it, 'Id')] or {}).get('at', 0) < CEIL_SINCE):
                    w = None   # (made once, and it saved too little, or came out poorer: left as it is; one from before the streaming ceiling tried again)
                if w and w.startswith(SHRINK) and made_by_us(g(it, 'Path'), OURS):
                    w = None   # (its picture Grifflix's own already: not made again)
                if w and g(it, 'Path') and os.path.exists(g(it, 'Path')):
                    name = g(it, 'Name') if types == 'Movie' else '%s S%02dE%02d' % (g(it, 'SeriesName'), g(it, 'ParentIndexNumber', 0), g(it, 'IndexNumber', 0))
                    out.append({'id': g(it, 'Id'), 'name': name, 'year': g(it, 'ProductionYear', ''), 'lib': lib, 'why': w, 'mode': 'remux' if w.startswith(REPACK) else 'shrink' if w.startswith(SHRINK) else 'convert',
                                'path': g(it, 'Path'), 'mins': round((g(it, 'RunTimeTicks') or 0) / 6e8), 'rating': g(it, 'CommunityRating') or 0,
                                'gb': round(os.path.getsize(g(it, 'Path')) / 1e9, 1), 'added': g(it, 'DateCreated') or '', 'big': shrinks(ms) if w.startswith(REPACK) and g(it, 'Id') not in NS_ else 0})
                    out[-1]['save'] = est_save(ms, out[-1]['gb'], out[-1]['mins'], out[-1]['mode'])
                    out[-1]['mkv'] = not (g(it, 'Path') or '').lower().endswith(('.mp4', '.m4v', '.mov'))
            start += 300
            if start >= g(r, 'TotalRecordCount', 0):
                break
    # (films added in the last fortnight first, newest first: they're the ones about to be watched, and until they're converted the
    # Mac mini has to convert them as they play, which it can't keep up with (John, 11 Nov 2026: "my latest film got stuck on 40
    # seconds"); then the best-rated films, then episodes)
    # (first of all, Movie of the Day's films from today for three weeks, in their order: everyone watches those (John, 11 Nov 2026:
    # Rushmore, the day's film, stuck at 40 seconds))
    # (every Movie of the Day film before the rest of the library: today's and those to come in date order, then the past ones, latest
    # first; with repackaging first, theirs are the first MKVs done (John, 12 Nov 2026: "prioritise mkv repackaging on the films of the day first"))
    soon, past = {}, {}
    try:
        cal = (load_json(os.path.join(APP, 'data.json')).get('calendars') or {}).get('motd') or {}
        today = time.strftime('%Y-%m-%d')
        for d, i in sorted((cal.get('days') or {}).items()):
            if d >= today and i not in soon:
                soon[i] = d
        for d, i in sorted((cal.get('days') or {}).items(), reverse=True):
            if d < today and i not in soon and i not in past:
                past[i] = d
    except Exception:
        pass
    cut = time.strftime('%Y-%m-%dT%H:%M:%S', time.gmtime(time.time() - 14 * 86400))
    # (in order of how near its day is to today, either way, the coming one first at the same distance: today's, tomorrow's, yesterday's,
    # and so on, so the past ones aren't all left until every one to come is done (John, 12 Nov 2026: "it should prioritise any on the list"))
    t0 = time.mktime(time.strptime(today, '%Y-%m-%d'))
    def near(x):
        d = soon.get(x['id']) or past.get(x['id'])
        k = round((time.mktime(time.strptime(d, '%Y-%m-%d')) - t0) / 86400)
        return (abs(k), k < 0)
    first = sorted([x for x in out if (x['id'] in soon or x['id'] in past) and x['added'] < cut], key=near)
    soon = dict(soon, **{k: v for k, v in past.items() if k not in soon})   # (out of the groups below)
    new = sorted([x for x in out if x['added'] >= cut], key=lambda x: x['added'], reverse=True)
    rest = sorted([x for x in out if x['id'] not in soon and x['added'] < cut], key=lambda x: (x['lib'] != 'movies', -x['rating'], x['name']))
    # (the quick ones, repackaging, before the slow ones in each group: a few minutes each, and then they play everywhere)
    new.sort(key=lambda x: x.get('mode') != 'remux'); rest.sort(key=lambda x: x.get('mode') != 'remux')
    tomorrow, today = time.strftime('%Y-%m-%d', time.localtime(time.time() + 86400)), time.strftime('%Y-%m-%d')
    for x in first:
        x['why'] += ' · Movie of the Day ' + soon[x['id']]
        x['urgent'] = today <= soon[x['id']] <= tomorrow   # (today's and tomorrow's: converted at once, any hour, not waiting for the night)
    for x in new:
        x['new'] = True
    # (films John has just brought in come first of all, newest first: John, 12 Nov 2026, "any new movie I bring in - these should go
    # to the top of the queue"; then Movie of the Day's, then the rest)
    out[:] = new + [x for x in first if x not in new] + rest
    try:   # (and every extra still an MKV, after the films: John, 28 Nov 2026, "including extras")
        out += gather_extras()
    except Exception as e:
        log('  couldn’t look for extras:', e)
    return out


PLAYS_V = ('h264', 'hevc', 'av1', 'vp9')   # (pictures browsers play as they are, in an MP4)
XPROBE = os.path.join(HOME, 'extras-probe.json')


def gather_extras():
    """Each extra (in a film's or series' Other, Extras, Featurettes… folder) that's an MKV, to be repackaged on the Mac mini like the films:
    found on the drive, as the media server's extras aren't in its lists of films. Known by its path (no media server id), never put on John's
    Mac's queue; one still coming in (changed in the last quarter of an hour) left for the next look. And any other extra whose picture no
    browser plays (MPEG-2 from a DVD, an AVI's MPEG-4, VC-1), converted on the Mac mini itself (John, 8 Dec 2026: The Seventh Seal's audio
    interview with Max von Sydow wouldn't play): each one's picture looked at once, remembered by its size and date (extras-probe.json)."""
    out = []
    XP = load_json(XPROBE) or {}
    XP0, t0_ = len(XP), time.time()
    for root in [l for vf_ in call('GET', '/Library/VirtualFolders') or [] for l in g(vf_, 'Locations', [])]:
        for dp, dns, fns in os.walk(root):
            dns[:] = [d for d in dns if not d.startswith('.')]
            parts = os.path.relpath(dp, root).split(os.sep)
            if not any(x.lower() in XD for x in parts[1:]):
                continue
            for fn in sorted(fns):
                p = os.path.join(dp, fn)
                ext_ = os.path.splitext(fn)[1].lower()
                if fn.startswith('.') or ext_ not in VIDEO or '.grifflix-converting' in fn:
                    continue
                try:
                    st_ = os.stat(p)
                except OSError:
                    continue
                if time.time() - st_.st_mtime < 900:
                    continue
                it_ = {'id': hashlib.md5(p.encode('utf-8')).hexdigest(), 'name': '%s · %s' % (parts[0], os.path.splitext(fn)[0]), 'year': '',
                       'lib': 'extras', 'why': REPACK + ' (MKV file), an extra', 'mode': 'remux', 'path': p, 'mins': 0, 'rating': 0,
                       'gb': round(st_.st_size / 1e9, 1), 'added': '', 'big': 0, 'save': 0, 'extra': True, 'mkv': True}
                if ext_ == '.mkv':
                    out.append(it_)
                    continue
                k_ = [st_.st_size, int(st_.st_mtime)]
                x_ = XP.get(p)
                if not x_ or x_[:2] != k_:
                    if time.time() - t0_ > 120:   # (the first time, 3,000 of them: two minutes' worth a look, the rest at the next, half an hour on)
                        continue
                    try:
                        v_ = next((x for x in probe(globals().get('ffprobe') or tools()[1], p).get('streams') or []
                                   if x.get('codec_type') == 'video' and not (x.get('disposition') or {}).get('attached_pic')), {})
                    except Exception:
                        continue
                    x_ = XP[p] = k_ + [v_.get('codec_name') or '']
                vc_ = x_[2]
                if not vc_ or (vc_ in PLAYS_V and ext_ in ('.mp4', '.m4v', '.mov', '.webm')):
                    continue
                nm_ = {'mpeg2video': 'MPEG-2', 'mpeg4': 'MPEG-4 (XviD/DivX)', 'vc1': 'VC-1', 'mpeg1video': 'MPEG-1', 'wmv3': 'WMV'}.get(vc_, vc_)
                if vc_ in PLAYS_V:   # (a picture that plays, in a file that doesn't (an AVI): only repackaged)
                    it_.update(why=REPACK + ' (%s file), an extra' % ext_[1:].upper(), mkv=False)
                else:
                    it_.update(why='format (%s), an extra' % nm_, mode='convert', mkv=False)
                out.append(it_)
    if len(XP) != XP0:
        try:
            json.dump(XP, open(XPROBE + '.tmp', 'w'))
            os.replace(XPROBE + '.tmp', XPROBE)
        except OSError:
            pass
    return out


def same_file(p, r):
    """The file a note was made of, unchanged since (its size and time): one put in its place is looked at afresh."""
    try:
        s_ = os.stat(p)
        return s_.st_size == r.get('size') and int(s_.st_mtime) == r.get('mtime')
    except OSError:
        return False


def fresh(out, st):
    """Films John has just brought in, to the top, by when the converter first saw them, not by the media server's "date added":
    that's the file's creation date, which a film made or downloaded long ago keeps when it's copied in, so it went in the
    library's usual order (John, 13 Nov 2026: "I added a new mkv and it hasn't been added to the top"). A film is known by its
    file's name without the extension, so the converter's own MP4 of a film isn't new. The first time, a film counts as just
    brought in if its file arrived on the drive in the last three days (its change time: a copy can't keep that)."""
    fs = st.get('first_seen')
    seeding = fs is None
    fs = fs or {}
    made = set(os.path.splitext(d.get('to') or '')[0] for d in st.get('done', {}).values())
    t = int(time.time())
    for x in out:
        k = os.path.splitext(x['path'])[0]
        if k in fs:
            continue
        if k in made:
            fs[k] = 0
        elif seeding:
            try:
                fs[k] = int(os.stat(x['path']).st_ctime) if os.stat(x['path']).st_ctime > t - 3 * 86400 else 0   # (3 days: films moved in last week's tidy-up changed then)
            except OSError:
                fs[k] = 0
        else:
            fs[k] = t
    st['first_seen'] = fs
    try:
        save_state(st)
    except Exception:
        pass
    nr = st.get('noremux') or {}
    for x in out:   # (one that couldn't be repackaged before, the same file: converted instead, not tried again after every restart)
        r = nr.get(x['path'])
        if r and x.get('mode') == 'remux' and same_file(x['path'], r):
            x['mode'] = 'convert'
            x['why'] = 'format (couldn’t be repackaged as it is)' + (', an extra' if x.get('extra') else '')
    key = lambda x: fs.get(os.path.splitext(x['path'])[0], 0)
    newer = sorted([x for x in out if key(x) > t - 14 * 86400 and not x.get('extra')], key=key, reverse=True)   # (an extra is never a new film)
    for x in newer:
        x['new'] = True
    ids = set(x['id'] for x in newer)
    return newer + [x for x in out if x['id'] not in ids]


# ---------------------------------------------------------------- the tools

def tools():
    cands = []
    try:
        enc = call('GET', '/System/Configuration/encoding') or {}
        cands += [g(enc, 'EncoderAppPath'), g(enc, 'EncoderAppPathDisplay')]
    except Exception:
        pass
    cands += ['/Applications/Jellyfin.app/Contents/MacOS/ffmpeg', '/usr/local/bin/ffmpeg', '/opt/homebrew/bin/ffmpeg', shutil.which('ffmpeg')]
    for c in cands:
        if c and os.path.exists(c):
            probe = os.path.join(os.path.dirname(c), 'ffprobe')
            if os.path.exists(probe):
                return c, probe
    sys.exit('No ffmpeg found (Jellyfin’s own, normally in Jellyfin.app). Tell Claude.')


DVDLIKE = ('.vob', '.mpg', '.mpeg')


def in_opts(path):
    """How far into a file to look for what's in it before reading it: a DVD's title (MPEG-2 in a .vob, its pieces joined: John, 11 Dec 2026,
    Mr. Arkadin's Criterion DVDs) says nothing at its start about its subtitles and some of its sound, which first come minutes in, so it's
    looked at further, the same way every time it's read, so each read finds the same tracks."""
    return ['-analyzeduration', '100M', '-probesize', '200M'] if path.lower().endswith(DVDLIKE) else []


def probe(ffprobe, path):
    r = subprocess.run([ffprobe, '-v', 'error'] + in_opts(path) + ['-print_format', 'json', '-show_format', '-show_streams', path], capture_output=True, text=True, encoding='utf-8', errors='replace')
    return json.loads(r.stdout or '{}')


def dvd_filters(ffmpeg, src, v, dur):
    """For a DVD's picture (MPEG-2, from a .vob or a DVD copied whole into an .mkv), what to do first, as a DVD player does: (filters, what
    was found). A film made for a DVD at 30 frames a second from its 24 (telecine: every other frame two films' frames woven together) is
    unwoven to its own 24 again (field matching, then the copies dropped); a picture made interlaced (television's, a frame in two halves
    taken a moment apart) is put back together (bwdif) so it doesn't show combs in movement; and its pixels, which on a DVD are taller or
    wider than square (720 across for 4:3 and 16:9 alike), made square, at the picture's own shape. Which it is, is read from three stretches
    of it (ffmpeg's idet)."""
    pre, said = [], []
    c_ = (v.get('codec_name') or '').lower()
    if c_ not in ('mpeg2video', 'mpeg1video'):
        return '', ''
    tff = bff = prog = rn = rt = 0
    for at in (.25, .5, .75):
        try:
            p_ = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-nostats', '-v', 'info', '-ss', '%.1f' % (dur * at), '-t', '20'] + in_opts(src) +
                                ['-i', src, '-map', '0:v:0', '-vf', 'idet', '-an', '-sn', '-dn', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=600)
            e_ = p_.stderr or ''
            m1 = re.findall(r'Multi frame detection: TFF:\s*(\d+) BFF:\s*(\d+) Progressive:\s*(\d+)', e_)
            m2 = re.findall(r'Repeated Fields: Neither:\s*(\d+) Top:\s*(\d+) Bottom:\s*(\d+)', e_)
            if m1:
                a, b, c = map(int, m1[-1]); tff += a; bff += b; prog += c
            if m2:
                a, b, c = map(int, m2[-1]); rn += a; rt += b + c
        except Exception:
            pass
    fr_ = v.get('r_frame_rate') or '0/1'
    try:
        fps_ = float(fr_.split('/')[0]) / float(fr_.split('/')[1] or 1)
    except (ValueError, ZeroDivisionError):
        fps_ = 0
    tot, rtot = tff + bff + prog, rn + rt
    if rtot and rt / rtot >= .15 and 29 < fps_ < 31:
        pre.append('fieldmatch=order=%s:combmatch=full,yadif=deint=interlaced,decimate' % ('bff' if bff > tff else 'tff'))
        said.append('made for a DVD from film at 24 frames a second (%d%% of its fields repeated): put back to its own 24' % round(100 * rt / rtot))
    elif tot and (tff + bff) / tot >= .6:   # (only the frames the disc says are interlaced: a film's own frames left as they are)
        pre.append('bwdif=mode=send_frame:parity=%s:deint=interlaced' % ('bff' if bff > tff else 'tff'))
        said.append('interlaced (%d%% of its frames): put together' % round(100 * (tff + bff) / tot))
    sar_ = v.get('sample_aspect_ratio') or ''
    if sar_ and sar_ not in ('1:1', '0:1', 'N/A'):
        pre.append("scale=w='trunc(iw*sar/2)*2':h=ih,setsar=1")
        said.append('its pixels (%s) made square' % sar_)
    return ','.join(pre), '; '.join(said)


# the film's own language, for the sound everyone hears (the player can't change soundtrack): its production country's language
# (John, 15 Nov 2026: "if an mkv has multiple languages, how can I be sure that a repackage will do the right one?")
SAME = {'fra': 'fre', 'deu': 'ger', 'zho': 'chi', 'nld': 'dut', 'ces': 'cze', 'fas': 'per', 'ron': 'rum', 'ell': 'gre', 'isl': 'ice',
        'slk': 'slo', 'msa': 'may', 'mya': 'bur', 'sqi': 'alb', 'hye': 'arm', 'kat': 'geo', 'eus': 'baq', 'mkd': 'mac', 'cym': 'wel',
        'en': 'eng', 'fr': 'fre', 'de': 'ger', 'es': 'spa', 'it': 'ita', 'ja': 'jpn', 'ko': 'kor', 'zh': 'chi', 'pt': 'por', 'ru': 'rus'}
COUNTRY = {'United States of America': 'eng', 'United States': 'eng', 'United Kingdom': 'eng', 'Ireland': 'eng gle', 'Australia': 'eng',
           'New Zealand': 'eng', 'Canada': 'eng fre', 'France': 'fre', 'Belgium': 'fre dut', 'Switzerland': 'ger fre ita', 'Spain': 'spa cat',
           'Mexico': 'spa', 'Argentina': 'spa', 'Chile': 'spa', 'Colombia': 'spa', 'Cuba': 'spa', 'Peru': 'spa', 'Italy': 'ita', 'Germany': 'ger',
           'West Germany': 'ger', 'East Germany': 'ger', 'Austria': 'ger', 'Japan': 'jpn', 'South Korea': 'kor', 'Korea': 'kor', 'China': 'chi',
           'Hong Kong': 'chi', 'Taiwan': 'chi', 'Brazil': 'por', 'Portugal': 'por', 'Russia': 'rus', 'Soviet Union': 'rus', 'Poland': 'pol',
           'Sweden': 'swe', 'Denmark': 'dan', 'Norway': 'nor', 'Finland': 'fin', 'Iceland': 'ice', 'Netherlands': 'dut', 'Czech Republic': 'cze',
           'Czechoslovakia': 'cze slo', 'Hungary': 'hun', 'Romania': 'rum', 'Greece': 'gre', 'Turkey': 'tur', 'Iran': 'per', 'Israel': 'heb',
           'India': 'hin tam tel mal ben', 'Thailand': 'tha', 'Indonesia': 'ind', 'Philippines': 'fil tgl eng', 'Vietnam': 'vie',
           'Egypt': 'ara', 'Lebanon': 'ara fre', 'Saudi Arabia': 'ara', 'Senegal': 'fre wol', 'Ukraine': 'ukr rus', 'Georgia': 'geo'}
NAMES = {'eng': 'English', 'fre': 'French', 'ger': 'German', 'spa': 'Spanish', 'ita': 'Italian', 'jpn': 'Japanese', 'kor': 'Korean',
         'chi': 'Chinese', 'por': 'Portuguese', 'rus': 'Russian', 'pol': 'Polish', 'swe': 'Swedish', 'dan': 'Danish', 'nor': 'Norwegian',
         'fin': 'Finnish', 'dut': 'Dutch', 'cze': 'Czech', 'hun': 'Hungarian', 'gre': 'Greek', 'tur': 'Turkish', 'per': 'Persian',
         'heb': 'Hebrew', 'hin': 'Hindi', 'ara': 'Arabic', 'cat': 'Catalan', 'tha': 'Thai', 'ukr': 'Ukrainian', 'rum': 'Romanian'}


def lang(x):
    l = ((x.get('tags') or {}).get('language') or '').lower()
    return SAME.get(l, l) if l not in ('und', 'unk', 'mis', 'zxx', '') else ''


def lang_name(x):
    l = lang(x)
    return NAMES.get(l, l.upper() if l else 'unnamed')


TWO = {'sv': 'swe', 'da': 'dan', 'no': 'nor', 'nb': 'nor', 'fi': 'fin', 'nl': 'dut', 'pl': 'pol', 'cs': 'cze', 'hu': 'hun', 'el': 'gre',
       'tr': 'tur', 'fa': 'per', 'he': 'heb', 'hi': 'hin', 'ar': 'ara', 'ca': 'cat', 'th': 'tha', 'uk': 'ukr', 'ro': 'rum', 'is': 'ice'}


def own_lang(item):
    """The language TMDB gives as a film's own, or for an episode its series' ('eng', as the soundtracks name it); '' when not known. Read
    from the gateway's answers (tmdb-langs.json), else asked of TMDB once and kept in the converter's state. A series has no country in the
    media server's details, so an episode with two soundtracks was a guess: Ghosts' Christmas part 2, an American series, came in heard in
    Portuguese (John, 15 Dec 2026)."""
    try:
        it_ = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], item['id']), Fields='ProviderIds') or {}
        if g(it_, 'SeriesId'):
            it_ = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], g(it_, 'SeriesId')), Fields='ProviderIds') or {}
            tid = str((g(it_, 'ProviderIds', {}) or {}).get('Tmdb') or '')
            tid = 'tv:' + tid if tid else ''
        else:
            tid = str((g(it_, 'ProviderIds', {}) or {}).get('Tmdb') or '')
        if not tid:
            return ''
        TL, mine = load_json(os.path.join(HOME, 'tmdb-langs.json')) or {}, st.setdefault('tmdb_langs', {})
        l2 = TL.get(tid) or mine.get(tid)
        if l2 is None and s.get('tmdb_key'):
            k_, h_, q_ = s['tmdb_key'], {'Accept': 'application/json', 'User-Agent': 'Grifflix'}, {}
            if k_.startswith('eyJ'):
                h_['Authorization'] = 'Bearer ' + k_
            else:
                q_['api_key'] = k_
            u_ = 'https://api.themoviedb.org/3/%s/%s' % (('tv', tid[3:]) if tid.startswith('tv:') else ('movie', tid))
            try:
                import ssl
                try:
                    import certifi
                    cx_ = ssl.create_default_context(cafile=certifi.where())
                except ImportError:
                    cx_ = ssl.create_default_context()
                with urllib.request.urlopen(urllib.request.Request(u_ + ('?' + urllib.parse.urlencode(q_) if q_ else ''), headers=h_), timeout=30, context=cx_) as r_:
                    l2 = (json.loads(r_.read()).get('original_language') or '').lower()
            except urllib.error.HTTPError as e:
                l2 = '' if e.code == 404 else None
            if l2 is not None:
                mine[tid] = l2
        return SAME.get(l2 or '') or TWO.get(l2 or '') or ''
    except Exception:
        return ''


def commentary(a):
    return bool((a.get('disposition') or {}).get('comment')) or 'comment' in ((a.get('tags') or {}).get('title') or '').lower()


FORMAT_ONLY = re.compile(r'^\s*(\W*(stereo|mono|surround|downmix(ed)?|original|main|english|eng|dolby|digital|dd|ac-?3|e-?ac-?3|aac|dts|pcm|lpcm|flac|'
                         r'2\.0|1\.0|5\.1|7\.1|ch|channels?|audio|track|\d+\s*kbps|kbps)\W*)*\s*$', re.I)


def keep_beside(a, main, title=None, chans=None):
    """Kept beside the one soundtrack: a commentary, however it's named ("Neil Jordan", "Director and cast") or unnamed: any other
    stereo or mono track in the film's own language that isn't just a stereo copy (its name only "Stereo", "2.0"…) or an audio
    description. A dub, or a second surround copy, isn't (John, 19 Nov 2026: "If it's commentary I need that too")."""
    t = (title if title is not None else ((a.get('tags') or {}).get('title') or '')).strip().lower()
    if 'comment' in t or (title is None and commentary(a)):
        return True
    if re.search(r'descri|audio desc|\bad\b|narrat|visually', t):
        return False
    if int(chans if chans is not None else (a.get('channels') or 2)) > 2:
        return False
    if t and FORMAT_ONLY.match(t):
        return False
    return True


def chosen_lang(iid):
    try:
        return (json.load(open(PRIO)).get('langs') or {}).get(iid)
    except (OSError, ValueError):
        return None


PICKED = 'your choice of soundtrack'


def track_choice(item):
    """John's answer for a film made again whose soundtracks have no language named, so "It's English" can't help: soundtrack n of the
    file (counting only those not marked as commentaries; 1 the one heard now) is the film's own, and the one heard now ('was') is a dub,
    dropped, or a commentary, kept as one (John, 8 Dec 2026: "apartment zero has the wrong soundtrack by default"). None otherwise."""
    m = re.match(r'^track:(\d+):(dub|com)$', chosen_lang(item['id']) or '') if item.get('redo') else None
    return (int(m.group(1)), m.group(2)) if m else None


def sounds_in(info):
    """How many soundtracks a file has that aren't marked as commentaries: more than one, and John can choose another for its first."""
    return len([a for a in info.get('streams') or [] if a.get('codec_type') == 'audio' and not commentary(a)])


def pick_sound(audio, item, s):
    """The soundtrack everyone hears: always the film's original language, never a dub (John, 15 Nov 2026: "I always want the
    original language - never the dub"). Returns (track, why, unsure): John's own choice for this film (a language's name); else
    the one the file marks as the original; else, where its soundtracks are in more than one language, the one in the language of
    the country the film is from (the media server's details, from TMDB), when exactly one language fits. Otherwise the best
    guess (one of the country's languages, else the file's default), unsure: the original is kept and John told, to change it
    if it's wrong ("don't wait - but flag to me, and don't delete original if in doubt"). Never a commentary."""
    cand = [a for a in audio if not commentary(a)] or audio
    if not cand:
        return None, '', False
    tc = track_choice(item)
    nc = [a for a in audio if not commentary(a)]
    if tc and 1 < tc[0] <= len(nc):
        return nc[tc[0] - 1], PICKED, False
    if item.get('redo'):   # (made again with John's language: not the stereo copy made last time, as the first choice)
        cand = sorted(cand, key=lambda a: ((a.get('tags') or {}).get('title') == 'Stereo', -(a.get('channels') or 2)))
    if item.get('english'):   # (an English film whose first soundtrack was a dub: English first, John, 21 Nov 2026)
        a = next((a for a in cand if lang(a) in ('eng', 'en')), None)
        if a:
            return a, 'English, its own language', False
    mine = chosen_lang(item['id'])
    if mine and mine != 'ok':
        a = next((a for a in cand if lang_name(a) == mine), None)
        if a:
            return a, 'your choice', False
    if len(cand) == 1:
        return cand[0], '', False
    o = [a for a in cand if (a.get('disposition') or {}).get('original')]
    if o:
        return o[0], 'marked as the original', False
    d = [a for a in cand if (a.get('disposition') or {}).get('default')]
    if len(set(lang(a) or '?%d' % a['index'] for a in cand)) == 1:   # (all in one language: its surround or its stereo, not a dub)
        return (d or cand)[0], '', False
    try:
        where = g(call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], item['id']), Fields='ProductionLocations') or {}, 'ProductionLocations', []) or []
    except Exception:
        where = []
    for c in where:
        fit = [a for a in cand if lang(a) and lang(a) in (COUNTRY.get(c) or '').split()]
        if fit and len(set(lang(a) for a in fit)) == 1:
            return fit[0], 'the language of %s' % c, False
        if fit:   # (more than one of its languages, as Canada's English and French: the file's default among them, unsure)
            return ([a for a in fit if a in d] or fit)[0], 'one of the languages of %s' % c, True
    ol_ = own_lang(item)   # (no country, or none of its soundtracks in its country's language: the language TMDB gives as its own)
    fit = [a for a in cand if ol_ and lang(a) == ol_]
    if fit:
        return ([a for a in fit if a in d] or fit)[0], '%s, its own language (TMDB)' % NAMES.get(ol_, ol_), False
    return (d or cand)[0], 'a guess: ' + ('none of its soundtracks is in the language of %s' % ', '.join(where[:2]) if where else 'its country isn’t known'), True


def brief(info, path):
    """A file in a few words, for the admin page: its picture's format and size, its rate and how big it is (John, 11 Nov 2026:
    "what was the original and what was it converted to?")"""
    v = next((x for x in info.get('streams') or [] if x.get('codec_type') == 'video' and not (x.get('disposition') or {}).get('attached_pic')), {})
    fmt = info.get('format') or {}
    vc = (v.get('codec_name') or '?').replace('h264', 'H.264').replace('hevc', 'HEVC').replace('mpeg4', 'MPEG-4 (XviD/DivX)').replace('mpeg2video', 'MPEG-2').replace('vc1', 'VC-1')
    if '10' in (v.get('pix_fmt') or '') or '10' in (v.get('profile') or ''):
        vc += ' 10-bit'
    try:
        gb = os.path.getsize(path) / 1e9
    except OSError:
        gb = 0
    st = info.get('streams') or []
    au = [lang_name(a) + (' commentary' if commentary(a) else '') for a in st if a.get('codec_type') == 'audio']
    sb = [lang_name(x) + ('' if x.get('codec_name') in ('subrip', 'srt', 'ass', 'ssa', 'mov_text', 'webvtt', 'text') else ' (picture)') for x in st if x.get('codec_type') == 'subtitle']
    return {'v': vc, 'w': v.get('width') or 0, 'h': v.get('height') or 0, 'mbps': round(float(fmt.get('bit_rate') or 0) / 1e6, 1), 'gb': round(gb, 1),
            'sound': list(dict.fromkeys(au)), 'subs': list(dict.fromkeys(sb))}


def watching():
    try:   # (someone watching through Grifflix: the gateway's note, kept fresh every 10 seconds of a film; the media server never lists them)
        # (and for 5 minutes after: a film stopped and started again, or the app restarted, left a minute or two with no note, and the
        # converter carried on into them, Maestro's 8 GB repackaging among them: John, 10 Dec 2026, Backrooms)
        if time.time() - os.path.getmtime(os.path.join(HOME, 'watching')) < 300:
            return True
    except OSError:
        pass
    try:
        return any(g(x, 'NowPlayingItem') for x in call('GET', '/Sessions') or [])
    except Exception:
        return False


# ---------------------------------------------------------------- picture subtitles

PICS = ('hdmv_pgs_subtitle', 'pgssub', 'dvd_subtitle', 'dvdsub', 'dvb_subtitle')


def sub_packets(ffprobe, src, idx):
    """How many pieces a subtitle track holds (the whole file read for it): 0 for a track with nothing in it; None if not known."""
    try:
        r = subprocess.run([ffprobe, '-v', 'error', '-select_streams', str(idx), '-count_packets', '-show_entries', 'stream=nb_read_packets',
                            '-of', 'csv=p=0', src], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=3600)
        v = (r.stdout or '').strip().split(',')[0].strip()
        return 0 if v == 'N/A' and r.returncode == 0 else int(v) if v.isdigit() else None   # (N/A: none read; nothing at all: no such track)
    except Exception:
        return None


def save_pics(ffmpeg, ffprobe, src, bdst, pics, have=()):
    """Each picture subtitle (Blu-ray PGS, DVD VobSub, DVB) saved beside the film on its own, named for the film and its language: all at
    once as they are (.sup for PGS, .mks for the others), then each on its own that didn't come out, then a PGS one in a Matroska file (.mks)
    instead; a track with nothing in it (a forced track with no lines) is nothing lost. have: the sizes of those already beside it, so one
    saved before isn't saved twice (John, 25 Nov 2026: the originals were being kept for picture subtitles that wouldn't come out, "go with
    your recommendation": rescued, then the originals deleted). Returns (saved, failed [(track, why)], empty [track], already)."""
    saved, failed, empty, same, used = [], [], [], 0, set()

    def name_for(x, ext_):
        l_ = lang(x) or 'und'
        dp = x.get('disposition') or {}
        tag = '.forced' if dp.get('forced') else '.sdh' if dp.get('hearing_impaired') else ''
        out, k = '%s.%s%s%s' % (bdst, l_, tag, ext_), 1
        while os.path.exists(out) or out in used:
            k += 1
            out = '%s.%s%s.%d%s' % (bdst, l_, tag, k, ext_)
        used.add(out)
        return out

    def run(args):
        try:
            r_ = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-y', '-v', 'error'] + in_opts(src) + ['-i', src] + args, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=3600)
            return r_.returncode, ((r_.stderr or '').strip().splitlines() or [''])[-1][:160]
        except Exception as e:
            return 1, str(e)[:160]

    def good(out):
        return os.path.exists(out) and os.path.getsize(out) > 100

    def drop(out):
        try:
            os.remove(out)
        except OSError:
            pass

    def took(x, out):
        nonlocal same
        if out.endswith('.mks') and os.path.getsize(out) < 4096 and not sub_packets(ffprobe, out, 0):   # (a Matroska file with only its
            # heading, or one that can't be read: what was in the track, from the film itself)
            drop(out)
            if sub_packets(ffprobe, src, x['index']) == 0:
                empty.append(x)
            else:
                failed.append((x, 'it came out empty'))
            return
        if os.path.getsize(out) in have:   # (the very one saved before: not twice)
            drop(out)
            same += 1
            return
        dp = x.get('disposition') or {}
        saved.append({'file': out, 'lang': lang(x) or 'und', 'name': lang_name(x), 'kind': 'PGS' if 'pgs' in x.get('codec_name', '') else 'VobSub' if 'dvd' in x.get('codec_name', '') else 'DVB',
                      'forced': bool(dp.get('forced')), 'sdh': bool(dp.get('hearing_impaired')), 'title': ((x.get('tags') or {}).get('title') or '')[:80]})

    ext = lambda x: '.sup' if 'pgs' in x.get('codec_name', '') else '.mks'
    # (each file's kind said, not left to its ending: ffmpeg doesn't know ".mks", and every DVD subtitle (VobSub) failed for it, its original
    # kept: 25 Nov 2026)
    fmt = lambda out: ['-f', 'sup' if out.endswith('.sup') else 'matroska']
    outs = [(x, name_for(x, ext(x))) for x in pics]
    rc, err = run([a for x, out in outs for a in ['-map', '0:%d' % x['index'], '-c:s', 'copy'] + fmt(out) + [out]]) if outs else (0, '')
    for x, out in outs:
        if rc == 0 and good(out):
            took(x, out)
            continue
        drop(out)
        why_ = err
        if rc == 0:   # (made, but nothing in it: a track with nothing in it, most likely)
            n_ = sub_packets(ffprobe, src, x['index'])
            if n_ == 0:
                empty.append(x)
                continue
        done_ = False
        for e_ in dict.fromkeys([ext(x), '.mks']):   # (on its own, then in a Matroska file)
            o_ = name_for(x, e_)
            rc_, why_ = run(['-map', '0:%d' % x['index'], '-c:s', 'copy'] + fmt(o_) + [o_])
            if rc_ == 0 and good(o_):
                took(x, o_)
                done_ = True
                break
            drop(o_)
        if done_:
            continue
        if sub_packets(ffprobe, src, x['index']) == 0:
            empty.append(x)
        else:
            failed.append((x, why_ or 'nothing came out'))
    return saved, failed, empty, same


def note_pics(iid, name, year, film, saved, extra=False):
    """Picture subtitles saved beside a film (or an extra), listed (picture-subs.json), to be turned into text as a job of their own later."""
    try:
        pf = os.path.join(HOME, 'picture-subs.json')
        P = json.load(open(pf)) if os.path.exists(pf) else {}
        key = iid or film
        e = P.get(key)
        if e and e.get('film') == film:
            e['subs'] = (e.get('subs') or []) + saved
            e.update(at=int(time.time()), text=False)
        else:
            P[key] = dict({'name': name, 'year': year, 'film': film, 'subs': saved, 'at': int(time.time()), 'text': False}, **({'extra': True} if extra else {}))
        json.dump(P, open(pf + '.tmp', 'w'), indent=1)
        os.replace(pf + '.tmp', pf)
    except Exception as e:
        log('  (picture subtitles list: %s)' % e)


# ---------------------------------------------------------------- one file

def fingerprint(path):
    """OpenSubtitles' fingerprint of a file (its size, and its first and last 64 KB added up as 64-bit numbers): what subtitles made for it
    are known by."""
    import struct
    size = os.path.getsize(path)
    if size < 131072:
        return None
    h = size
    with open(path, 'rb') as f:
        for where in (0, size - 65536):
            f.seek(where)
            for (n,) in struct.iter_unpack('<Q', f.read(65536)):
                h = (h + n) & 0xFFFFFFFFFFFFFFFF
    return '%016x' % h



CUT = 'its file is cut off'


def tmdb_rt(item):
    """A film's running time on TMDB, in minutes, as the gateway keeps it (~/Grifflix/tmdb-runtimes.json); 0 if not known or not a film."""
    try:
        if item.get('extra'):
            return 0
        it_ = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], item['id'])) or {}
        tid_ = (g(it_, 'ProviderIds', {}) or {}).get('Tmdb')
        return int((json.load(open(os.path.join(HOME, 'tmdb-runtimes.json'))).get(str(tid_ or '')) or {}).get('rt') or 0) if tid_ else 0
    except Exception:
        return 0


def whole_file(ffprobe, f, dur=None, rt=0):
    """Whether a film's file holds all of it: (True, None) when it does, (False, minutes where it stops) when its index lists the whole film
    and its data stops partway, (None, None) if it can't be told. Such a file says it's 111 minutes long and plays to 47, whatever is done
    (John, 10 Dec 2026, Backrooms: "it stops at 47 no matter what I do"); the length a file says it has comes from its index, so that alone
    let two through in November (Backrooms, Something Wild), re-made with the data missing and their originals deleted. Its picture and
    sound by the index need more bytes than the file has (an MP4's index lists every piece; an MKV's tags give each stream's bytes), or
    nothing can be read from its last minute.

    An MKV's tags can be stale, though: ffmpeg keeps a stream's NUMBER_OF_BYTES from the disc it was made from when the picture is made again,
    so a smaller copy looked cut off by them though it plays to the end (Beau Is Afraid, Cuckoo, Immaculate, The Actor, Vanishing Point:
    all read through whole by the Mac mini, never repackaged; John, 15 Dec 2026, "It feels very unliely that there would be nothing left
    to convert"). So: a file read through from start to end (cut-checks.json, the Replace tab's own check) is taken at its word; an MKV
    whose last minute reads isn't called cut off by its tags alone (its repackaging is checked anyway: the new file's length against its
    own, below in convert())."""
    try:
        rt_ = (json.load(open(os.path.expanduser('~/Grifflix/cut-checks.json'))) or {}).get(f) or {}
        if rt_.get('size') == os.path.getsize(f) and rt_.get('end'):
            e_ = float(rt_['end'])   # (cut only over 3 minutes short of its length, and not if it runs its length on TMDB: as the Replace tab)
            short_ = rt_.get('secs') and e_ < float(rt_['secs']) - 180 and not (rt_.get('rt') and e_ >= float(rt_['rt']) - 180)
            return (False, round(e_ / 60, 1)) if short_ else (True, None)
    except Exception:
        pass
    try:
        p = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,bit_rate,duration:stream_tags:stream_disposition=attached_pic:format=duration,format_name',
                            '-of', 'json', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        j = json.loads(p.stdout or '{}')
        d = float((j.get('format') or {}).get('duration') or 0) or float(dur or 0)
        if d < 60 or (j.get('format') or {}).get('format_name') == 'mpeg':   # (a DVD's title (MPEG-2 in a .vob): no index to tell by)
            return None, None
        need = 0.0
        for x in j.get('streams') or []:
            if x.get('codec_type') not in ('video', 'audio') or (x.get('disposition') or {}).get('attached_pic'):
                continue
            t = {k.upper(): v for k, v in (x.get('tags') or {}).items()}
            nb = next((t[k] for k in t if k.startswith('NUMBER_OF_BYTES')), None)
            try:   # (each stream over its own length: a picture shorter than the sound isn't missing its last minutes)
                sd_ = float(x.get('duration') or 0) or d
            except ValueError:
                sd_ = d
            need += float(nb) if nb else float(x.get('bit_rate') or 0) * sd_ / 8
        frac = os.path.getsize(f) / need if need else None
        def last_minute(sel):   # (how many packets of the stream chosen are in its last minute and a half)
            q = subprocess.run([ffprobe, '-v', 'error', '-select_streams', sel, '-read_intervals', '%.1f%%+40' % max(0, d - 60), '-show_entries',
                                'packet=pts_time', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
            n_ = 0
            for l_ in q.stdout.split():
                try:
                    n_ += float(l_.strip().rstrip(',')) >= d - 90
                except ValueError:
                    pass
            return n_
        late = last_minute('v:0') or last_minute('a:0')
        if late == 0:
            # (nothing there, picture or sound: its picture read through to where it really ends, as a player meets it (the gateway's cut_real),
            # and whole if that's within 3 minutes of its length or of the film's own running time on TMDB (rt, minutes). The Boxer's Blu-ray
            # copy says 120 minutes and its picture ends at 117, TMDB's 114; and Stardust Memories was refused too, 15 Dec 2026)
            ffmpeg_ = os.path.join(os.path.dirname(ffprobe), os.path.basename(ffprobe).replace('ffprobe', 'ffmpeg')) if os.path.dirname(ffprobe) else 'ffmpeg'
            r_ = subprocess.run([ffmpeg_, '-v', 'error', '-nostdin', '-i', f, '-map', '0:v:0', '-c', 'copy', '-f', 'null', '-', '-progress', 'pipe:1', '-nostats'],
                                capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=1800)
            end_ = 0.0
            for l_ in r_.stdout.splitlines():
                if l_.startswith('out_time_us='):
                    try:
                        end_ = max(end_, int(l_.split('=', 1)[1]) / 1e6)
                    except ValueError:
                        pass
            if end_ <= 0:
                return None, None
            if end_ >= d - 180 or (rt and end_ >= rt * 60 - 180):
                return True, None
            return False, round(end_ / 60, 1)
        mp4_ = 'mp4' in ((j.get('format') or {}).get('format_name') or '')
        if frac is not None and frac < (0.95 if mp4_ else 0.93):
            return (False, round(frac * d / 60, 1) if frac < 1 else None) if mp4_ else (None, None)
        return True, None
    except Exception:
        return None, None

def convert(item, ffmpeg, ffprobe, st):
    src = item['path']
    if not item.get('plan_only') and not item.get('extra') and not item.get('added0'):
        try:   # (when it was first added, asked for before anything is done to it: kept with the new file, below)
            item['added0'] = g(call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], item['id'])) or {}, 'DateCreated') or item.get('added')
        except Exception:
            pass
    try:   # (its fingerprint taken now, while it's as it came: kept with the new file once made, below)
        item['_fp'], item['_size'] = fingerprint(src), os.path.getsize(src)
    except OSError:
        pass
    info = probe(ffprobe, src)
    dur = float((info.get('format') or {}).get('duration') or 0)
    if not item.get('plan_only') and dur:   # (a file that stops partway: nothing to make from it, and not tried again; on the Replace tab)
        wh_, at_ = whole_file(ffprobe, src, dur, tmdb_rt(item))
        if wh_ is False:
            raise RuntimeError('%s: it stops %s of its %d minutes; a whole copy is needed (on the Replace tab)' % (CUT, 'at about %s' % at_ if at_ else 'before the end', round(dur / 60)))
    streams = info.get('streams') or []
    audio = [x for x in streams if x.get('codec_type') == 'audio']
    subs = [x for x in streams if x.get('codec_type') == 'subtitle']
    v = next((x for x in streams if x.get('codec_type') == 'video' and not (x.get('disposition') or {}).get('attached_pic')), None)
    if not v and audio and dur:   # (a radio play or an interview: sound and at most a still picture; nothing to make of it, nothing wrong: 1 Jan 2027)
        raise RuntimeError(SOUND_ONLY)
    if not v or not dur:
        raise RuntimeError('couldn’t read it')
    base, ext = os.path.splitext(src)
    # (always an MP4: the one kind of file every browser, phone and TV plays whole; an .mkv no browser does. A new name, so Jellyfin makes it
    # a new item, and calendars, lists, progress and collections follow it (the remap below): John, 12 Nov 2026)
    mkv = False
    dst = item.get('dest') or base + '.mp4'   # (a film made again from its original kept elsewhere: in place of the one there now)
    was_ = item.get('dest') or src   # (where the film was: its new file in the same place, the same item)
    pf = (v.get('pix_fmt') or '')
    remux = item.get('mode') == 'remux'   # (the picture as it is, whatever it is: converted later if it needs to be)
    # the new file is made outside the libraries ("Grifflix Converting", beside them on the same drive), so Jellyfin
    # doesn't list it as a new film while it's being made (John, 8 Nov 2026: Back to the Future showed as newest at 11%)
    roots = [l for vf_ in call('GET', '/Library/VirtualFolders') or [] for l in g(vf_, 'Locations', [])]
    root = next((r for r in roots if was_.startswith(r.rstrip('/') + '/')), os.path.dirname(was_))
    work = os.path.join(os.path.dirname(root.rstrip('/')), 'Grifflix Converting')
    os.makedirs(work, exist_ok=True)
    stem_ = os.path.basename(base)
    while len((stem_ + '.grifflix-converting.mp4').encode('utf-8')) > 250:   # (a name near the drive's 255: Company's "Reunion of the cast and crew
        stem_ = stem_[:-8]                                                   # ...", 10 Dec 2026, "File name too long")
    tmp = os.path.join(work, stem_ + '.grifflix-converting' + ('.mkv' if mkv else '.mp4'))
    # room: the new file (at most about the original's size) and the original kept
    sysfree = shutil.disk_usage('/').free   # (the Mac's own disk too: full, nothing on the Mac can write, and films stop playing: John, 12 Nov 2026)
    if sysfree < 5e9:
        raise SystemExit('The Mac’s own disk is nearly full (%.1f GB free): stopped, so it doesn’t fill. Free some space on it, then it carries on by itself.' % (sysfree / 1e9))
    free = shutil.disk_usage(os.path.dirname(src)).free
    if free < os.path.getsize(src) * 1.2 + 5e9:
        raise SystemExit('The drive is nearly full (%.0f GB free). Delete some of “Grifflix Originals” once you’ve checked them, then run again.' % (free / 1e9))

    vf = "scale=w='min(%d,iw)':h='min(%d,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2" % (MAX_W, MAX_H)   # (only ever smaller, never enlarged)
    # (HDR, made into an ordinary picture, on John's Mac only: its brightness brought into the ordinary range and its wider colours into
    # ordinary ones (zscale and tonemap, Hable's curve), then 8-bit like every other film; John, 20 Nov 2026. The Mac mini's own ffmpeg can't,
    # so here it's never converted, only planned for his Mac)
    hdr_ = (v.get('color_transfer') or '') in ('smpte2084', 'arib-std-b67')
    if NO_SHRINK and item.get('mode') == 'shrink' and not hdr_ and ((item.get('premade') and not item.get('careful')) or not CAREFUL):   # (one his video chip made: not kept)
        if item.get('premade'):
            try:
                os.remove(tmp)
            except OSError:
                pass
        raise RuntimeError(NO_SHRINK_SAY)
    if hdr_ and not remux:
        if not item.get('plan_only') and not item.get('premade'):   # (made on John's Mac already: only put in place here: WALL·E, 20 Nov 2026)
            raise RuntimeError('it’s HDR: converted on John’s Mac only')
        tin = 'arib-std-b67' if v.get('color_transfer') == 'arib-std-b67' else 'smpte2084'
        vf += (',zscale=tin=%s:pin=bt2020:min=bt2020nc:t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,'
               'zscale=t=bt709:m=bt709:r=tv,format=yuv420p' % tin)
    if not remux:   # (a DVD's picture: unwoven or put together, and its pixels made square, first)
        dvf_, dsay_ = dvd_filters(ffmpeg, src, v, dur)
        if dvf_:
            vf = dvf_ + ',' + vf
            log('  a DVD’s picture: ' + dsay_)
    cmd = [ffmpeg, '-hide_banner', '-nostdin', '-y'] + in_opts(src) + (['-fflags', '+genpts'] if src.lower().endswith(DVDLIKE) else []) + \
          ['-i', src, '-map', '0:%d' % v['index']]
    main_a, chose, unsure = pick_sound(audio, item, s)
    if item.get('extra'):   # (an extra: its film's language isn't known by it; its first soundtrack, no question asked, the original deleted)
        unsure = False
    was = None
    if chose == PICKED:   # (John's choice of soundtrack: the one heard before dropped as a dub, or kept as a commentary, named so)
        tc = track_choice(item)
        was = next((a for a in audio if not commentary(a)), None)
        if tc and tc[1] == 'com' and was is not None:
            was.setdefault('disposition', {})['comment'] = 1
            was.setdefault('tags', {})['title'] = ''
            was = None
    if main_a and chose != PICKED:   # (of that language's soundtracks, the fullest: its 5.1, not a stereo copy made from it before)
        same_ = [a for a in audio if not commentary(a) and lang(a) == lang(main_a)]
        main_a = max(same_ or [main_a], key=lambda a: (int(a.get('channels') or 2), a is main_a))
    if main_a:   # sound: ONE soundtrack, the film's own language, as AAC (plays everywhere), its surround kept as 5.1; and its commentaries.
        # The dubs and the second copies dropped: a new film's eight dubs were more than half of it (John, 19 Nov 2026: Disclosure Day
        # "only went down to 11gb after conversion", "I only need one English soundtrack")
        cmd += ['-map', '0:%d' % main_a['index']]
        keep = [a for a in audio if a is not main_a and a is not was and (commentary(a) or (lang(a) in (lang(main_a), None, '', 'und') and keep_beside(a, main_a)))]
        for a in keep:
            cmd += ['-map', '0:%d' % a['index']]
        if len(audio) > 1:
            log('  sound: %s%s, one soundtrack%s (%d dropped)' % (lang_name(main_a), ' (%s)' % chose if chose else '', ' and %d commentar%s' % (len(keep), 'y' if len(keep) == 1 else 'ies') if keep else '', len(audio) - 1 - len(keep)))
    text_subs = [x for x in subs if x.get('codec_name') in ('subrip', 'srt', 'ass', 'ssa', 'mov_text', 'webvtt', 'text')]
    if mkv:
        cmd += ['-map', '0:s?', '-map', '0:t?']   # every subtitle (pictures too) and attached fonts, as they are
    else:
        for x in text_subs:
            cmd += ['-map', '0:%d' % x['index']]
    # (the picture's rate: never more than the original had (a small or old file isn't made big, which adds nothing), and at most 8 Mbps,
    # plenty for 1080p (John, 11 Nov 2026: "Some of the conversions are still coming out a very large file size Braveheart 8gb"))
    src_kbps = int(v.get('bit_rate') or 0) / 1000 or (float((info.get('format') or {}).get('bit_rate') or 0) / 1000 - 192 * max(1, len(audio)))
    # (compact and careful, once: x264's slow preset at quality 21, at most 6 Mbps at 1080p, 3.5 at 720p, 2 below, never more than the
    # original had: much smaller with no difference to see (John, 12 Nov 2026); slower to make, so done once and never again)
    oh = min(int(v.get('height') or 1080), MAX_H)
    ow0_ = min(int(v.get('width') or 1920), MAX_W)
    top = int(size_top(ow0_, oh) * 1000 / (HE if HEVC_OUT else 1))   # (in the made film's own terms: HEVC needs less)
    # (H.264 needs about 1.6 times the rate of HEVC or VP9 for the same picture, twice AV1's: an efficient picture held to its own rate came
    # out worse, and compact films converted on John's Mac (Days of Being Wild, Marty Supreme, the 1930s VP9 films) were graded Replace
    # after: John, 25 Nov 2026, "The Replace section of the Library shows films that the mac has converted itself")
    vc_ = (v.get('codec_name') or '').lower()
    eff_ = (2.0 if vc_ == 'av1' else 1.6 if vc_ in ('hevc', 'h265', 'vp9') else 1.0 if vc_ == 'h264' else .6) / (HE if HEVC_OUT else 1)
    # (and never below the Library's line for a good copy of its size, with a third to spare: a converted film is never one to replace)
    ih_, iw_ = int(v.get('height') or 1080), int(v.get('width') or 1920)
    ow_ = iw_ * oh / ih_ if ih_ else 1920
    floor_ = POOR * ow_ * oh * 24 * 1.3 / 1000 / (HE if HEVC_OUT else 1)
    cap = int(min(top, max(750 if HEVC_OUT else 1200, floor_, src_kbps * eff_ if src_kbps > 0 else top)))
    # (a film converted because it can't play as it is (its format), not held to the rate for its size (6 Mbps at 1080p, H.264's terms) as
    # before: that too took picture away to save space, from a VC-1 or MPEG-2 film well above it. Its own picture's worth now, whatever that
    # comes to, and never below the good line: John, 9 Dec 2026, "We should never have been saving space by taking away quality")
    if NO_SHRINK and src_kbps > 0:
        cap = int(max(750 if HEVC_OUT else 1200, floor_, src_kbps * eff_))
    cmd += ['-map_metadata', '0', '-map_chapters', '0']
    if remux:   # (the picture copied as it is; HEVC labelled hvc1, as Apple's devices need, not hev1)
        cmd += ['-c:v', 'copy', '-disposition:v:0', 'default'] + (['-tag:v', 'hvc1'] if v.get('codec_name') == 'hevc' else [])
    elif CAREFUL and HEVC_OUT:   # (in software: x265, medium, at a quality, 10-bit where this ffmpeg can, more bits for dark areas; HDR too, on John's Mac)
        fmt_ = not (item.get('mode') == 'shrink' or str(item.get('why') or '').startswith('bigger than'))
        crf_ = CAREFUL_CRF_FORMAT if fmt_ else CAREFUL_CRF
        ten_ = x265_10(ffmpeg)
        # (no more than streams easily (stream_top); one converted for its format no more than its own rate either, twice it from AV1 or VP9;
        # never below the line for a good copy)
        top_ = stream_top(int(ow_), oh)
        if fmt_ and src_kbps > 0:
            top_ = min(top_, src_kbps * (2 if (v.get('codec_name') or '') in ('av1', 'vp9') else 1))
        top_ = int(max(floor_, 1500, top_))
        vbv_ = ['-maxrate', '%dk' % top_, '-bufsize', '%dk' % (top_ * 2)]
        cmd += ['-c:v', 'libx265', '-preset', CAREFUL_PRESET, '-crf', str(crf_)] + vbv_ + ['-x265-params', 'aq-mode=3:no-sao=1:log-level=error',
                '-profile:v', 'main10' if ten_ else 'main', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p10le' if ten_ else 'yuv420p', '-vf', vf, '-disposition:v:0', 'default']
    elif HEVC_OUT:   # (HEVC, 8-bit, labelled hvc1; on John's Mac, Apple's hardware encoder at a quality: the gateway's vt_args)
        cmd += ['-c:v', 'libx265', '-preset', 'medium', '-crf', '22', '-maxrate', '%dk' % cap, '-bufsize', '%dk' % (cap * 2),
                '-profile:v', 'main', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p', '-vf', vf, '-disposition:v:0', 'default']
    else:
        cmd += ['-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '%dk' % cap, '-bufsize', '%dk' % (cap * 2),
                '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-vf', vf, '-disposition:v:0', 'default']
    if main_a:
        ch_ = 6 if int(main_a.get('channels') or 2) >= 6 else 2
        cmd += ['-c:a:0', 'aac', '-b:a:0', '384k' if ch_ == 6 else '192k', '-ac:a:0', str(ch_), '-metadata:s:a:0', 'title=' + ('%s 5.1' % lang_name(main_a) if ch_ == 6 else 'Stereo'), '-disposition:a:0', 'default']
        for n, a in enumerate(keep, 1):
            fits = mkv or a.get('codec_name') in ('ac3', 'eac3', 'aac')
            cmd += ['-c:a:%d' % n, 'copy'] if fits else ['-c:a:%d' % n, 'aac', '-b:a:%d' % n, '128k', '-ac:a:%d' % n, '2']
            if commentary(a):   # (still marked as a commentary, and named one if it had no name, so the players list it as one: John, 18 Nov 2026)
                cmd += ['-disposition:a:%d' % n, 'comment']
                if not ((a.get('tags') or {}).get('title') or '').strip():
                    cmd += ['-metadata:s:a:%d' % n, 'title=Commentary']
            else:
                cmd += ['-disposition:a:%d' % n, '0']
    if mkv:
        cmd += ['-c:s', 'copy', '-c:t', 'copy']
    else:
        # (the index put at the front, so it plays from the start at once, is a second pass that rewrites the whole file, showing
        # nothing: for a big film repackaged here, over this Mac's USB 2, that's an hour or more, and it was given up on twice for
        # Disclosure Day (40.6 GB). Known before it starts, so not done: the index stays at the end, and players (the media server, browsers,
        # TVs) ask for that part first, as they do for any large file. A file made smaller is small, so it keeps it: John, 18 Nov 2026)
        big = remux and os.path.getsize(src) > 10e9
        cmd += ['-c:s', 'mov_text'] + ([] if big else ['-movflags', '+faststart'])
    if item.get('english'):   # (no other language's subtitles shown by themselves over the English: Jesus of Nazareth's Bulgarian)
        cmd += ['-disposition:s', '0']
    cmd += ['-max_muxing_queue_size', '9999', tmp]

    if not remux and item.get('mode') == 'shrink' and not item.get('premade') and CAREFUL and HEVC_OUT:
        # (short clips first: one that would come out no smaller isn't made, here or on John's Mac (planned here), and remembered so
        # (noshrink); one that would is made, its check part way in kept: John, 22 Dec 2026, "test short clips first and skip the ones that
        # won't shrink")
        if not item.get('plan_only'):
            now('converting', id=item['id'], name=item['name'], why='short clips first, to see that it comes out smaller', gb=item['gb'], mins=item['mins'],
                pct=0, since=int(time.time()), mode=item.get('mode'))
        t_ = time.time()
        try:
            ct_ = clip_test(ffmpeg, ffprobe, cmd, src, dur, budget=400 if item.get('plan_only') else 1800, wait=not item.get('plan_only'))
        except Exception as e:
            log('  short clips: couldn’t be tried (%s): made as before' % str(e)[:160])
            ct_ = None
        if ct_:
            src_b = os.path.getsize(src)
            proj_ = src_b * ct_[0]
            if ct_[0] >= 1:
                try:
                    ns_ = noshrink()
                    ns_[item['id']] = {'name': item.get('name'), 'at': int(time.time()), 'was_gb': round(src_b / 1e9, 1), 'made_gb': round(proj_ / 1e9, 1), 'clips': ct_[1]}
                    json.dump(ns_, open(NOSHRINK_F, 'w'))
                except Exception:
                    pass
                log('  %s: %d short clips made as it would be: on course for %.1f GB from %.1f GB, no smaller; not made, the original kept as it is (%d s)' % (
                    item['name'], ct_[1], proj_ / 1e9, src_b / 1e9, time.time() - t_))
                raise RuntimeError('made smaller, it would come out no smaller (on course for %.1f GB from %.1f GB, by %d short clips): the original kept as it is' % (
                    proj_ / 1e9, src_b / 1e9, ct_[1]))
            item['clips'] = round(ct_[0], 3)
            log('  %d short clips: on course for about %.1f GB from %.1f GB (%d%%): made (%d s)' % (ct_[1], proj_ / 1e9, src_b / 1e9, round(ct_[0] * 100), time.time() - t_))
        else:
            log('  short clips: not told in time: made as before')
    if item.get('plan_only'):   # (for the Mac John's on, which converts it with its own hardware: what to do, not done here)
        return {'cmd': cmd[1:], 'src': src, 'tmp': tmp, 'dur': dur, 'remux': remux}
    if not remux and HWENC and not item.get('premade') and not CAREFUL:   # (the Mac mini's own video chip, as John's Mac uses its: 28 Nov 2026)
        cmd = hw_args(cmd, VT_Q if item.get('mode') == 'shrink' and HWENC == 'q' else None)
    t0 = time.time()
    if not item.get('premade'):   # (premade: made already, by that Mac, into tmp; checked and put in place here)
        log('repackaging' if remux else 'converting', item['name'], '(%s, %s min, %s GB)' % (item['why'], item['mins'], item['gb']))
        t0, paused = time.time(), False
        # (no longer at macOS's background priority for the drive: whenever anything else used it (Spotlight, a copy over the network)
        # that starved it to nothing, stuck at 0% for hours; it pauses the moment someone watches instead, checked every 5 seconds:
        # John, 14 Nov 2026, "It doesn't need to run on lowest priority if is just pauses when a movie is playing anyway")
        # (its messages read as UTF-8 whatever comes, a byte that isn't shown as �: a title in another encoding (Clubbed to Death's and Noch
        # korolej's, Russian, in Windows-1251; Moonrise's in Nov) stopped the reader, and ffmpeg, its messages unread, waited for good, given
        # up as "no progress in 30 minutes" (John, 15 Dec 2026, "why isn't anything converting"))
        p = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace', preexec_fn=lambda: os.nice(15))
        err_tail, at, second = [], [0.0], [0.0]
        def read_err():
            for line in p.stderr:   # (ffmpeg's progress lines: "... time=00:41:07.12 ...")
                m = re.search(r'time=(\d+):(\d\d):(\d\d(?:\.\d+)?)', line)
                if m:
                    at[0] = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
                else:
                    if 'Starting second pass' in line:   # (the file rewritten so it plays at once: no progress shown, and slow on a big film)
                        second[0] = time.time()
                    err_tail.append(line)
                    del err_tail[:-30]
        threading.Thread(target=read_err, daemon=True).start()
        show = lambda why_='': now('paused' if why_ else 'converting', id=item['id'], name=item['name'], why=why_ or item['why'], gb=item['gb'], mins=item['mins'],
                                    pct=round(min(99.9, at[0] / dur * 100), 1) if dur else 0, since=int(t0), mode=item.get('mode'))
        show()
        try:
            k, work, mark, stuck_since = 0, 0.0, (0.0, 0), 0.0   # (work: seconds converting, not paused; mark: the last sign of progress)
            STALL = int(os.environ.get('GRIFFLIX_STALL') or 1800)
            while p.poll() is None:
                time.sleep(5)
                k += 1
                # (a film that makes no progress for 30 minutes of work is given up, what ffmpeg last said kept, and the next one done:
                # Moonrise hung at 0% all day, the whole queue behind it: John, 14 Nov 2026, "It's never got above 0%")
                if not paused:
                    work += 5
                    try:
                        sz = os.path.getsize(tmp)
                    except OSError:
                        sz = 0
                    if at[0] > mark[0] or sz > mark[1] + 1000000:
                        mark, stuck_since = (at[0], sz), work
                    # (ffmpeg's last step, rewriting the whole file so it plays from the start, says nothing and grows nothing: allowed
                    # time for the film's size at 4 MB/s, the G-Drive at its slowest. Wild at Heart, 30.7 GB, was given up 30 minutes into it
                    # and would have been tried again and again: 18 Nov 2026)
                    elif work - stuck_since > (max(STALL, (item.get('gb') or 0) * 1e9 / 4e6 + 600) if second[0] else STALL):
                        p.terminate()
                        try:
                            p.wait(30)
                        except subprocess.TimeoutExpired:
                            p.kill(); p.wait()
                        if os.path.exists(tmp):
                            os.remove(tmp)
                        said = ' '.join(x.strip() for x in err_tail[-4:] if x.strip())[-300:]
                        log('  no progress in %d minutes: given up' % round((work - stuck_since) / 60) + (' (ffmpeg: %s)' % said if said else ''))
                        raise RuntimeError('no progress in %d minutes, given up' % round((work - stuck_since) / 60) + (': ' + said if said else ''))
                try:   # (John's Skip: this film given up now, the next one started)
                    skip = open(SKIP).read().strip() == item['id']
                except OSError:
                    skip = False
                if skip:
                    os.remove(SKIP)
                    if paused:
                        p.send_signal(signal.SIGCONT)
                        paused = False
                    p.terminate()
                    p.wait()
                    if os.path.exists(tmp):
                        os.remove(tmp)
                    log('  skipped by John')
                    raise RuntimeError('skipped by John')
                if item.get('mode') == 'shrink' and k % 12 == 3 and not paused and dur and at[0] >= max(600, dur * .1):
                    # (making smaller that's on course to save little or nothing, stopped there, not hours later: The Long Farewell, 25.8 GB of
                    # 1971 film grain, was 5.4 GB a fifth of the way in, on course for 28.6 GB, when the check at the end would only have thrown
                    # it away 4 hours on: John, 10 Dec 2026, "How much are we saving from this conversion?")
                    try:
                        proj_, src_b = os.path.getsize(tmp) * dur / at[0], os.path.getsize(src)
                    except OSError:
                        proj_ = src_b = 0
                    if src_b and proj_ > src_b:   # (on course to come out no smaller: any smaller copy is kept, 16 Dec 2026)
                        try:
                            ns_ = noshrink()
                            ns_[item['id']] = {'name': item.get('name'), 'at': int(time.time()), 'was_gb': round(src_b / 1e9, 1), 'made_gb': round(proj_ / 1e9, 1), 'early': True}
                            json.dump(ns_, open(NOSHRINK_F, 'w'))
                        except Exception:
                            pass
                        log('  stopped %d%% of the way in: on course for %.1f GB from %.1f GB, no smaller; the original kept as it is' % (
                            at[0] / dur * 100, proj_ / 1e9, src_b / 1e9))
                        raise RuntimeError('made smaller, it would come out no smaller (on course for %.1f GB from %.1f GB): the original kept as it is' % (proj_ / 1e9, src_b / 1e9))
                if k % 12 == 6:   # (every minute: films just brought in, shown as next now; one to repackage done at once, this film paused)
                    new = [f for f in (peek_new() or []) if f.get('mode') == 'remux']
                    if new and not item.get('fetched') and not item.get('redo'):
                        held = not paused
                        if held:
                            p.send_signal(signal.SIGSTOP)
                        log('  paused while %s, just brought in, is repackaged' % ', '.join(f['name'] for f in new))
                        for f in new:
                            try:
                                convert(dict(f, fetched=True, urgent=True), ffmpeg, ffprobe, st)
                                save_state(st)
                                done_new(f['path'])
                                unpin(f['id'])   # (done: off the list of what's next, where it sat looking left undone: John, 16 Nov 2026)
                            except RuntimeError as e:
                                log('  couldn’t repackage %s now (%s): it goes next' % (f['name'], str(e)[:160]))
                        if held:
                            p.send_signal(signal.SIGCONT)
                        log('  back to ' + item['name'])
                        show()
                if k % 4 == 0:   # (how far it's got: every 20 seconds)
                    show(why_ if paused else '')
                if k % 12 == 0 and not os.path.exists(src):   # (its folder renamed meanwhile (Rozmarné léto to Capricious Summer, 23 Nov 2026): stopped, done again under its new name)
                    raise RuntimeError(MOVED)
                if mac_converting() and not remux and not SPLIT:   # (stopped and cleared, not paused: John, 18 Nov 2026; a repackaging carries on: 25 Nov 2026;
                    # both at once since 28 Nov 2026, the work shared: the new Mac mini's drive is on USB-C, not the old one's USB 2)
                    raise MacBusy()
                # (no longer paused while a film downloads: that was for the old Mac mini's USB 2 drive, which couldn't take a download and a
                # repackaging at once; the new one's is on USB-C: John, 12 Dec 2026, "Is there any reason why a film can't convert and download at
                # the same time or is that a hangover from the old Mac mini?")
                why_ = 'someone is watching' if watching() else ('it’s past %d am: on again at %d am' % (NIGHT[1], NIGHT[0]) if not night() and not item.get('urgent') else '')
                if why_ and not paused:
                    p.send_signal(signal.SIGSTOP); paused = True; log('  paused: ' + why_)
                elif not why_ and paused:
                    p.send_signal(signal.SIGCONT); paused = False; log('  carrying on')
        except BaseException:
            if paused:
                p.send_signal(signal.SIGCONT)
            p.terminate(); p.wait()
            if os.path.exists(tmp):
                os.remove(tmp)
            raise
        if p.returncode != 0:
            if os.path.exists(tmp):
                os.remove(tmp)
            raise RuntimeError('ffmpeg: ' + ''.join(err_tail[-3:]).strip()[-300:])
    if item.get('clips'):   # (how near the short clips came: kept in the log, to see they're right)
        try:
            log('  came out %d%% of the original; the short clips said %d%%' % (round(os.path.getsize(tmp) / os.path.getsize(src) * 100), round(item['clips'] * 100)))
        except OSError:
            pass
    if item.get('mode') == 'shrink' and os.path.getsize(tmp) >= os.path.getsize(src):   # (kept if it's smaller at all, its night scenes checked below: else the original stays)
        a_, b_ = os.path.getsize(src) / 1e9, os.path.getsize(tmp) / 1e9
        os.remove(tmp)
        try:   # (and remembered: never made smaller again, so it doesn't come back to the queue each week to be made for nothing)
            ns_ = noshrink()
            ns_[item['id']] = {'name': item.get('name'), 'at': int(time.time()), 'was_gb': round(a_, 1), 'made_gb': round(b_, 1)}
            json.dump(ns_, open(NOSHRINK_F, 'w'))
        except Exception:
            pass
        raise RuntimeError('made smaller, it came out no smaller (%.1f GB → %.1f GB): the original kept as it is' % (a_, b_))
    ninfo_ = probe(ffprobe, tmp)
    new_dur = float((ninfo_.get('format') or {}).get('duration') or 0)
    if abs(new_dur - dur) > max(3, dur * .01):
        os.remove(tmp)
        raise RuntimeError('the new file is %.0f s long, the original %.0f s: kept the original' % (new_dur, dur))
    nwh_, nat_ = whole_file(ffprobe, tmp, new_dur, tmdb_rt(item))   # (and all of it in the new file, not only its index saying so: Backrooms, 10 Dec 2026)
    if nwh_ is False:
        os.remove(tmp)
        raise RuntimeError('the new file came out cut off (it stops %s of its %d minutes): kept the original' % ('at about %s' % nat_ if nat_ else 'before the end', round(dur / 60)))
    if not remux:   # (its picture made again: never a poorer copy than it was, by the Library's measure; else the original kept, and left as it is)
        try:
            nv_ = next((x for x in ninfo_.get('streams') or [] if x.get('codec_type') == 'video'), {})
            n_mbps = os.path.getsize(tmp) * 8 / max(1.0, new_dur) / 1e6
            s_mbps = os.path.getsize(src) * 8 / max(1.0, dur) / 1e6
            nb_ = pic_bpp(n_mbps, nv_.get('width') or 0, nv_.get('height') or 0, nv_.get('codec_name'))
            sb_ = pic_bpp(s_mbps, v.get('width') or 0, v.get('height') or 0, v.get('codec_name'))
            if nb_ is not None and sb_ is not None and sb_ >= POOR and nb_ < POOR * .7:
                os.remove(tmp)
                try:
                    ns_ = noshrink()
                    ns_[item['id']] = {'name': item.get('name'), 'at': int(time.time()), 'was_mbps': round(s_mbps, 1), 'made_mbps': round(n_mbps, 1), 'poorer': True}
                    json.dump(ns_, open(NOSHRINK_F, 'w'))
                except Exception:
                    pass
                raise RuntimeError('it came out a poorer copy than it was (%.1f Mbps from %.1f): the original kept, and left as it is' % (n_mbps, s_mbps))
        except RuntimeError:
            raise
        except Exception:
            pass
    dark_ = None
    if CAREFUL and not remux and not hdr_:
        try:
            dark_ = dark_check(ffmpeg, src, tmp, dur, nv_.get('width') or 0, nv_.get('height') or 0)
        except Exception as e:
            dark_ = {'error': str(e)[:160]}
        if dark_.get('scenes'):
            log('  dark scenes checked (%d, at %s): blocks %.2f in the original, %.2f now%s' % (len(dark_['scenes']), ', '.join(time.strftime('%H:%M:%S', time.gmtime(t)) for t in dark_['at']),
                                                                                         dark_['src'], dark_['new'], '' if dark_['ok'] else ': WORSE'))
        else:
            log('  dark scenes not checked: %s' % (dark_.get('error') or 'none found'))
        if dark_.get('ok') is False:
            os.remove(tmp)
            try:
                ns_ = noshrink()
                ns_[item['id']] = {'name': item.get('name'), 'at': int(time.time()), 'dark': dark_, 'poorer': True}
                json.dump(ns_, open(NOSHRINK_F, 'w'))
            except Exception:
                pass
            raise RuntimeError('its night scenes came out with more blocks than the original’s (%.2f against %.2f): the original kept, and left as it is' % (dark_['new'], dark_['src']))

    # the new one in the original's place (moved in only now, whole and checked), and the original deleted: John keeps his own backups
    # (John, 12 Nov 2026: "delete all originals automatically - I have backups so it's fine"); kept in Grifflix Originals only if
    # the setting keep_originals is on
    before = brief(info, src)
    # (picture subtitles (Blu-ray PGS, DVD VobSub), which an MP4 can't hold: each saved beside the new film as it is, a .sup or .mks named for
    # the film and its language, so the media server offers them and none is lost when the original goes; listed in picture-subs.json to be
    # turned into text as a job of its own later. One that can't be saved: the original kept, whatever the setting. John, 20 Nov 2026, "they
    # should be saved and then converted as a separate job later")
    pics = [x for x in subs if x.get('codec_name') in PICS]
    saved, keep_pics = [], False
    if pics and not item.get('plan_only'):   # (in either way, and one with nothing in it passed over: an original kept only if one with
        # something in it still won't come out: John, 25 Nov 2026)
        # (those already beside it not saved again: Masculin Féminin was made 16 times, 6-10 Dec 2026, while the G-Drive wouldn't delete its
        # original, and each time its English subtitle was saved again, 16 copies the same, each then read into text: found 20 Dec 2026)
        have_ = set()
        try:
            for y in os.listdir(os.path.dirname(dst)):
                if y.lower().endswith(('.sup', '.mks')):
                    have_.add(os.path.getsize(os.path.join(os.path.dirname(dst), y)))
        except OSError:
            pass
        saved, failed_, empty_, _ = save_pics(ffmpeg, ffprobe, src, os.path.splitext(dst)[0], pics, have_)
        keep_pics = bool(failed_)
        if empty_:
            log('  %d picture subtitle%s with nothing in it passed over' % (len(empty_), '' if len(empty_) == 1 else 's'))
        if saved:
            log('  picture subtitles saved beside it: %s' % ', '.join('%s (%s)' % (y['name'], y['kind']) for y in saved))
            # (an extra's too, as itself ("The Seventh Seal (1957) · Introduction by director Ingmar Bergman"), not against its film: Bergman's
            # introduction is in Swedish, its English only pictures, and only the films' were ever read into text: John, 8 Dec 2026)
            note_pics(item['id'], item['name'], item.get('year'), dst, saved, extra=bool(item.get('extra')))
        if keep_pics:
            log('  a picture subtitle couldn’t be saved on its own (%s): the original kept, so it isn’t lost' % '; '.join('%s: %s' % (lang_name(x), w) for x, w in failed_)[:240])
    src = real_path(src)   # (as the drive spells it: deleted by that name)
    if not os.path.exists(src):   # (moved or renamed while it was being made: the new file not put where the old one was)
        if os.path.exists(tmp):
            os.remove(tmp)
        raise RuntimeError(MOVED)
    # (no original kept to compare the first made carefully with: John, 10 Dec 2026, "Don't start keeping originals. We still need to save space")
    if (s.get('keep_originals') or unsure or keep_pics) and not item.get('redo'):   # (unsure of the language, or a picture subtitle not saved: the original kept, whatever the setting)
        keep_at = os.path.join(os.path.dirname(root.rstrip('/')), 'Grifflix Originals', os.path.basename(root.rstrip('/')), os.path.relpath(src, root))
        os.makedirs(os.path.dirname(keep_at), exist_ok=True)
        shutil.move(src, keep_at)
    else:
        keep_at = None
        try:
            how_ = delete_original(src)
        except OSError:
            if os.path.exists(tmp):   # (the new file not left beside an original that stays: made again once it can be deleted)
                os.remove(tmp)
            raise
        if how_:
            log('  its original %s' % how_)
    shutil.move(tmp, dst)   # (the same drive: a rename)
    mins = (time.time() - t0) / 60
    log('  done in %d min: %.1f GB → %.1f GB; original %s' % (mins, item['gb'], os.path.getsize(dst) / 1e9, ('kept in ' + os.path.dirname(keep_at)) if keep_at else 'deleted'))
    if dark_ and dark_.get('ok'):
        st['careful_n'] = int(st.get('careful_n') or 0) + 1
    try:   # (kept for good: John, 22 Nov 2026, "keep a log of everything")
        with open(os.path.join(HOME, 'record.jsonl'), 'a', encoding='utf-8') as f_:
            f_.write(json.dumps({'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'what': 'repackaged' if remux else 'converted', 'film': item['name'], 'id': item['id'],
                                 'from': src, 'to': dst, 'original_kept_at': keep_at, 'why': item.get('why'), 'dark': dark_,
                                 'soundtrack_first': lang_name(main_a) if main_a else ''}, ensure_ascii=False) + '\n')
    except Exception:
        pass
    # (the file as it came, remembered by what subtitles made for it are known by, its fingerprint and its name: the new file has neither, and
    # subtitles made for this very copy would be lost to it: John, 22 Nov 2026, "In future we need to make sure conversion either doesn't lose
    # fingerprint or we have enough information to make sure we know it's the right subtitle")
    try:
        fpf = os.path.join(HOME, 'fingerprints.json')
        try:
            FP = json.load(open(fpf))
        except (OSError, ValueError):
            FP = {}
        prior = FP.get(src) or {}
        FP[dst] = {'hash': prior.get('hash') or item.get('_fp'), 'hashes': list(dict.fromkeys((prior.get('hashes') or []) + [h for h in (prior.get('hash'), item.get('_fp')) if h])),
                   'name': prior.get('name') or os.path.basename(src), 'size': prior.get('size') or item.get('_size'), 'film': item['name'], 'at': int(time.time())}
        json.dump(FP, open(fpf + '.tmp', 'w'), indent=1)
        os.replace(fpf + '.tmp', fpf)
    except Exception as e:
        log('  (its fingerprint not kept: %s)' % e)
    made_ = probe(ffprobe, dst)
    st['done'][item['id']] = {'name': item['name'], 'from': src, 'to': dst, 'kept': keep_at, 'at': int(time.time()), 'mins': round(mins),
                              'why': item['why'], 'before': before, 'after': brief(made_, dst), 'dark': dark_, 'where': 'mac' if item.get('premade') else 'mini',
                              'chose': (lang_name(main_a) + (': ' + chose if chose else '')) if main_a and len(audio) > 1 else ''}
    try:   # (and in the history of every film made, never cut short: the Library says which Grifflix made, and from what: 25 Nov 2026)
        with open(os.path.join(HOME, 'convert-history.jsonl'), 'a', encoding='utf-8') as f_:
            f_.write(json.dumps(dict(st['done'][item['id']], id=item['id'], where='mac' if item.get('premade') else 'mini', mode=item.get('mode') or ''), ensure_ascii=False) + '\n')
    except Exception:
        pass
    if unsure:   # (told on the admin page, with each language to change it to)
        st.setdefault('ask', {})[item['id']] = {'name': item['name'], 'year': item.get('year'), 'to': dst, 'kept': keep_at, 'chose': lang_name(main_a), 'why': chose,
            'options': list(dict.fromkeys(lang_name(a) for a in audio if not commentary(a))), 'sounds': sounds_in(made_), 'at': int(time.time())}
        log('  NOT SURE of its language: %s chosen (%s); the original kept. Change it on the admin page if it’s wrong' % (lang_name(main_a), chose))
    elif not item.get('redo'):
        st.get('ask', {}).pop(item['id'], None)
    added = item.get('added0') or item.get('added') or None   # (taken before the film was touched: asked for now, Jellyfin may already have
    # dropped it, and the new file been taken for a new film)
    if not added:
        try:
            added = g(call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], item['id'])) or {}, 'DateCreated')
        except Exception:
            added = None
    if added and not item.get('extra'):   # (kept, the same name or a new one: put back if Jellyfin takes the new file for a new film.
        # Topper Takes a Trip, made again on John's Mac with the same name, came back as added on 9 Dec 2026, among the new films: John,
        # 10 Dec 2026, "Why is Topper take a trip in my recently added section? I don't recall downloading it")
        st.setdefault('dates', {})[dst] = {'added': added, 'name': item['name'], 'at': int(time.time())}
    if dst != was_ and not item.get('extra'):   # a new name: Jellyfin will make it a new item; noted, so everything follows it once it's seen
        st['remap'][item['id']] = {'to': dst, 'sets': sets_holding(item['id']), 'added': added}
    if not item.get('premade'):   # (one made on John's Mac: its record goes to convert-external.json, merged by the converter running here.
        # Saved over the converter's own state, it was all that state held, every film's record, and every language for John to check gone
        # with it, until that converter next saved; for good, if it started again first: Apartment Zero's question, 8 Dec 2026)
        save_state(st)
    try:
        call('POST', '/Library/Media/Updated', {'Updates': [{'Path': src, 'UpdateType': 'Deleted'}, {'Path': dst, 'UpdateType': 'Created' if dst != was_ else 'Modified'}]})
    except Exception:
        pass


SETS = None


def sets_holding(iid):
    global SETS
    if SETS is None:
        SETS = {}
        for b in g(call('GET', '/Users/%s/Items' % s['jf_user_id'], Recursive='true', IncludeItemTypes='BoxSet'), 'Items', []):
            for i in g(call('GET', '/Users/%s/Items' % s['jf_user_id'], ParentId=g(b, 'Id')), 'Items', []):
                SETS.setdefault(g(i, 'Id'), []).append(g(b, 'Id'))
    return SETS.get(iid, [])


def secs(d):
    try:
        return calendar.timegm(time.strptime(str(d)[:19], '%Y-%m-%dT%H:%M:%S'))
    except (TypeError, ValueError):
        return None


FIXED = {'6bfdbb84c803c581d27e6819c920e1ea': ('Topper Takes a Trip', '1980-01-01T00:00:00.0000000Z'),   # (made again on John's Mac, 9 Dec)
         'aa8ad0db6ddb91ee0268096172661ba2': ("Bob Dylan: Don't Look Back", '2024-08-05T17:31:06.0000000Z')}   # (and 8 Dec 2026)


def keep_dates(st):
    """Each film made again keeps the date it was first added, so it isn't shown among the new films: put back whenever Jellyfin takes the
    new file for a new film (the same name or a new one). Looked at for three days after it's made."""
    D = st.setdefault('dates', {})
    if not st.get('dates_fixed_1'):   # (the two that had already come back as new, 10 Dec 2026)
        for iid, (n, a) in FIXED.items():
            D['id:' + iid] = {'added': a, 'name': n, 'at': int(time.time())}
        st['dates_fixed_1'] = True
    if not D:
        return
    by_path, by_id = {}, {}
    for lib in ('movies', 'tv'):
        lid = s.get('libraries', {}).get(lib)
        if not lid:
            continue
        start = 0
        while True:
            r = call('GET', '/Users/%s/Items' % s['jf_user_id'], ParentId=lid, Recursive='true', IncludeItemTypes='Movie,Episode', Fields='Path,DateCreated',
                     StartIndex=start, Limit=500)
            for it in g(r, 'Items', []):
                by_path[g(it, 'Path')] = by_id[g(it, 'Id')] = (g(it, 'Id'), g(it, 'DateCreated'))
            start += 500
            if start >= g(r, 'TotalRecordCount', 0):
                break
    if not by_path:
        return
    now_ = time.time()
    for k, x in list(D.items()):
        hit = by_id.get(k[3:]) if k.startswith('id:') else by_path.get(k)
        was, age = secs(x.get('added')), now_ - float(x.get('at') or 0)
        if hit and was is not None:
            iid, cur = hit
            c = secs(cur)
            if c is not None and c > was + 3600:
                try:
                    full = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], iid))
                    full['DateCreated'] = x['added']
                    call('POST', '/Items/%s' % iid, full)
                    log('%s: its date added put back (%s, not %s), so it isn\u2019t among the new films' % (x.get('name'), str(x['added'])[:10], str(cur)[:10]))
                    x['put'] = int(now_)
                except Exception as e:
                    log('%s: couldn\u2019t put its date added back: %s' % (x.get('name'), e))
                continue
            if age > 86400:   # (right, a day on: no longer watched)
                del D[k]
                continue
        if age > 3 * 86400:
            del D[k]
    save_state(st)


KD = [0.0]


def follow_up(st):
    """follow_names(st), and every five minutes or so, each film made again checked for the date it was first added (keep_dates)."""
    try:
        follow_names(st)
    finally:
        if time.time() - KD[0] > 290:
            KD[0] = time.time()
            try:
                keep_dates(st)
            except Exception as e:
                log('couldn\u2019t look at the dates films were added:', e)


def follow_names(st):
    """Films with a new file name: once Jellyfin has them as new items, put them back in their collections, and move
    calendars, lists and progress over to them."""
    ra = os.path.join(HOME, 'remap-add.json')   # (films a better download replaced (gdrive.py), with a new file name: followed the same way)
    if os.path.exists(ra):
        try:
            st.setdefault('remap', {}).update(json.load(open(ra)) or {})
            save_state(st)
            os.remove(ra)
        except (OSError, ValueError):
            pass
    if not st['remap']:
        return
    by_path = {}
    for lib in ('movies', 'tv'):
        lid = s.get('libraries', {}).get(lib)
        if not lid:
            continue
        start = 0
        while True:
            r = call('GET', '/Users/%s/Items' % s['jf_user_id'], ParentId=lid, Recursive='true', IncludeItemTypes='Movie,Episode', Fields='Path', StartIndex=start, Limit=500)
            for it in g(r, 'Items', []):
                by_path[g(it, 'Path')] = g(it, 'Id')
            start += 500
            if start >= g(r, 'TotalRecordCount', 0):
                break
    m, same = {}, []
    for old, x in list(st['remap'].items()):
        new = by_path.get(x['to'])
        if not new and not os.path.exists(x['to']):
            # (a better copy, come in as an MKV and repackaged since into an MP4 of the same name: followed on to that. Its film waited here
            # for the MKV for good, out of its collections, as the MP4 often has the film's old path and so its old id, which the media server
            # had taken out of them when the old file went: Indiana Jones and the Last Crusade, Union Pacific, Something Wild, The Three
            # Musketeers, 15 at once: John, 12 Dec 2026, "The criterion ones in the no group sheet should be part of the collection and I'm
            # not sure why they're not")
            stem = os.path.splitext(x['to'])[0]
            new = next((by_path[stem + e] for e in ('.mp4', '.m4v') if by_path.get(stem + e)), None)
        if not new:
            continue
        for b in x.get('sets', []):
            try:
                call('POST', '/Collections/%s/Items' % b, Ids=new)
            except Exception:
                pass
        if x.get('added'):   # its first "added" date back, so it doesn't show among the new films (John, 8 Nov 2026)
            try:
                full = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], new))
                full['DateCreated'] = x['added']
                call('POST', '/Items/%s' % new, full)
            except Exception as e:
                log('  couldn’t keep its date added:', e)
        if new == old:   # (the same id again: nothing to move over, only its collections and date, done above)
            same.append(old)
        else:
            m[old] = new
    if same:
        for old in same:
            del st['remap'][old]
        log('%d made again under their old name: back in their collections' % len(same))
        save_state(st)
    if m:
        try:
            r = urllib.request.Request(GW + '/local/remap', data=json.dumps({'map': m}).encode(), method='POST',
                                       headers={'X-Grifflix-Secret': s['secret'], 'Content-Type': 'application/json'})
            urllib.request.urlopen(r, timeout=60).read()
            for old in m:
                del st['remap'][old]
            log('%d with new names: back in their collections, calendars and lists' % len(m))
        except Exception as e:
            log('couldn’t reach the gateway to move calendars and lists over (tried again next time):', e)
        save_state(st)


# ---------------------------------------------------------------- run

st = load_state()
if CMD == 'status':
    d = st['done']
    print('%d converted, %d failed, %d waiting for Jellyfin to see their new name.' % (len(d), len(st['failed']), len(st['remap'])))
    for k, x in sorted(d.items(), key=lambda kv: -kv[1]['at'])[:15]:
        print('  %s  %s (%d min)' % (time.strftime('%d %b %H:%M', time.localtime(x['at'])), x['name'], x['mins']))
    for k, x in st['failed'].items():
        print('  FAILED  %s: %s' % (x['name'], x['why']))
    sys.exit()

st.setdefault('ask', {})
# (once: those given up only for no progress in 30 minutes, tried again: Noch korolej, the one film whose picture plays nowhere as it is,
# given up on 13 Dec 2026 while the G-Drive was busy (John, 14 Dec 2026, "why isn't anything being converted?"))
if CMD == 'go' and not st.get('retry_1214'):
    for k_ in [k_ for k_, v_ in (st.get('failed') or {}).items() if str((v_ or {}).get('why') or '').startswith('no progress in')]:
        st['failed'].pop(k_, None)
    st['retry_1214'] = int(time.time())
    save_state(st)
# (once more, the reader of ffmpeg's messages now taking any encoding: Clubbed to Death and Noch korolej, the films given up for no progress
# because of it, tried again: 15 Dec 2026)
if CMD == 'go' and not st.get('retry_1215'):
    for k_ in [k_ for k_, v_ in (st.get('failed') or {}).items() if str((v_ or {}).get('why') or '').startswith('no progress in')]:
        st['failed'].pop(k_, None)
    st['retry_1215'] = int(time.time())
    save_state(st)
# (once more, the films given up as cut off by stale MKV tags (whole_file, above), tried again; a file really cut off is found so again:
# 15 Dec 2026)
if CMD == 'go' and not (st.get('retry_1215b') and st.get('retry_1215c') and st.get('retry_1215d')):
    for k_ in [k_ for k_, v_ in (st.get('failed') or {}).items() if str((v_ or {}).get('why') or '').startswith(CUT)]:
        st['failed'].pop(k_, None)
    st['retry_1215b'] = st['retry_1215c'] = st['retry_1215d'] = int(time.time())
    save_state(st)
# (once, every film left as it was for saving too little at quality 18, tried again at 21 (CAREFUL_CRF, above); not one whose night scenes
# came out with more blocks (Cold Tropics): it would only come out worse: John, 16 Dec 2026, "I've had a look at the rejected conversions and
# there's no way that many can't be made a lot smaller")
if CMD == 'go' and st.get('retry_1216') and not (st.get('retry_1216b') and st.get('retry_1216c')):   # (any left at 21 in the hour before 22 and the ceiling, or under the quarter rule since: tried again)
    for k_ in [k_ for k_, v_ in (st.get('failed') or {}).items() if 'too little' in str((v_ or {}).get('why') or '') and (v_ or {}).get('at', 0) >= st['retry_1216']]:
        st['failed'].pop(k_, None)
    try:
        ns_ = noshrink()
        for k_ in [k_ for k_, v_ in ns_.items() if not (v_ or {}).get('dark') and (v_ or {}).get('at', 0) >= st['retry_1216']]:
            ns_.pop(k_, None)
        json.dump(ns_, open(NOSHRINK_F, 'w'))
    except Exception:
        pass
    st['retry_1216b'] = st['retry_1216c'] = int(time.time())
    save_state(st)
    log('Making smaller at quality 22, held to a good streaming service’s rate (6 Mbps at 1080p), and kept if it’s smaller at all, on John’s word')
if CMD == 'go' and not st.get('retry_1216'):
    st['retry_1216b'] = st['retry_1216c'] = int(time.time())   # (with this version from the start: the one above not needed)
    n_ = 0
    for k_ in [k_ for k_, v_ in (st.get('failed') or {}).items() if 'too little' in str((v_ or {}).get('why') or '')]:
        st['failed'].pop(k_, None)
        n_ += 1
    try:
        ns_ = noshrink()
        gone_ = [k_ for k_, v_ in ns_.items() if not (v_ or {}).get('dark')]
        for k_ in gone_:
            ns_.pop(k_, None)
        json.dump(ns_, open(NOSHRINK_F, 'w'))
        n_ = max(n_, len(gone_))
    except Exception as e:
        log('  couldn’t clear the films left as they were:', e)
    for k_ in list((st.get('tomac') or {}).keys()):   # (put on John's queue again at once, not after the hour)
        st['tomac'].pop(k_, None)
    st['retry_1216'] = int(time.time())
    save_state(st)
    log('Making smaller at quality 22 now, not 18, held to a good streaming service’s rate: %d films left as they were for saving too little to be tried again, on John’s word' % n_)
# (the two originals kept before 10:17 on 10 Dec, deleted once: the first made carefully (a Fishing with John extra, kept to compare, a
# rule John had taken away), and The Burmese Harp's (kept as its language was a guess, but nothing was dropped from it: every soundtrack
# and its subtitles are beside the new file, and "Wrong soundtrack?" makes it again from that): John, 10 Dec 2026, "Delete both")
for iid_ in ('db3e6a99f495ac23b54c0698fae92dbf', '8a0f117541df9b6e5aa82cf62d726327'):
    if (st.get('gone_10dec') or {}).get(iid_):
        continue
    rec_ = (st.get('done') or {}).get(iid_) or {}
    k_ = rec_.get('kept') or ''
    if '/Grifflix Originals/' not in k_ or not os.path.exists(os.path.dirname(os.path.dirname(rec_.get('to') or '/'))):   # (the G-Drive not there: next time)
        continue
    try:
        sz_ = os.path.getsize(k_) if os.path.isfile(k_) else 0
        if sz_:
            delete_original(k_)
            d_ = os.path.dirname(k_)   # (its now-empty folders, up to Grifflix Originals)
            while '/Grifflix Originals/' in d_ + '/' and os.path.basename(d_) != 'Grifflix Originals' and not [y for y in os.listdir(d_) if not y.startswith('.')]:
                shutil.rmtree(d_, ignore_errors=True)
                d_ = os.path.dirname(d_)
        rec_['kept'] = None
        if iid_ in st['ask']:
            st['ask'][iid_]['kept'] = None
        st.setdefault('gone_10dec', {})[iid_] = int(time.time())
        save_state(st)
        log('%s: its kept original deleted (%.1f GB), as you asked' % (rec_.get('name') or iid_, sz_ / 1e9))
    except OSError as e:
        log('%s: its kept original couldn’t be deleted: %s' % (rec_.get('name') or iid_, e))
EXTF = os.path.join(HOME, 'convert-external.json')   # (films converted on John's own Mac, put in place here: merged into this state)
CLAIMS = os.path.join(HOME, 'convert-claims.json')   # (films being converted on John's Mac this minute: left alone here)


def merge_ext():
    try:
        ext = json.load(open(EXTF))
        os.remove(EXTF)
    except (OSError, ValueError):
        return
    for k in ('done', 'failed', 'remap', 'ask', 'dates'):
        st.setdefault(k, {}).update(ext.get(k) or {})
    save_state(st)


def claimed(iid):
    try:   # (queued for John's Mac: left to it: John, 18 Nov 2026)
        if any(x.get('id') == iid for x in json.load(open(os.path.join(HOME, 'mac-queue.json'))) or []):
            return True
    except (OSError, ValueError, AttributeError):
        pass
    try:
        return time.time() - float(json.load(open(CLAIMS)).get(iid, 0)) < 1800   # (renewed by the gateway with every word from John's Mac: lapses half an hour after the last)
    except (OSError, ValueError):
        return False


QF = os.path.join(HOME, 'mac-queue.json')


def queue_read():
    try:
        Q = json.load(open(QF))
    except (OSError, ValueError):
        Q = []
    return Q if isinstance(Q, list) else []


def queue_write(Q):
    tmp = QF + '.tmp'
    json.dump(Q, open(tmp, 'w'))
    os.replace(tmp, QF)


def job_claimed(iid):
    """Being made on John's Mac now (its claim renewed by the gateway with every word from it; lapsing half an hour after the last)."""
    try:
        return time.time() - float(json.load(open(CLAIMS)).get(iid, 0)) < 1800
    except (OSError, ValueError, AttributeError):
        return False


def plays_first(x):
    """Whether a film doesn't play everywhere yet, as it is: not an MP4 (an MKV, an AVI), or in a format not every device plays. Those go first
    on the queue, then the rest by the space each saves (John, 25 Nov 2026, "the aim should be at least to get everything to play first, so all
    mkvs, then we need to make sure that it is ordered by what will save the most space next")."""
    return os.path.splitext(x.get('path') or '')[1].lower() not in ('.mp4', '.m4v', '.mov') or str(x.get('why') or '').startswith('format')


def cant_play(x):
    """Whether a film's or an extra's picture plays nowhere as it is (a format, not a container: an MKV of H.264 plays, repackaged as it's
    sent): converted before everything else, on both Macs."""
    return str(x.get('why') or '').startswith('format')


def fresh_in(x, pins):
    """One for the top of the queue: just brought in (a download that's come), today's or tomorrow's Movie of the Day, or one John pinned. Not
    every film added or changed in the last fortnight, as the converter's own order has it: with films repackaged and converted all day, that
    was nearly every film, and the order John asked for (everything playing first, then by the space saved) was lost: 25 Nov 2026."""
    return x['id'] in pins or bool(x.get('fetched')) or bool(x.get('urgent'))


MAC_BLIP = re.compile(r'no G-Drive|Interrupted system call|Error opening input: End of file|timed? ?out|Connection (reset|refused|lost)|Broken pipe|Network is|Resource temporarily|Input/output error|No such file or directory', re.I)


SOUND_ONLY = 'it has sound but no picture (a radio play or an interview): nothing to convert, left as it is'


HELD = {}   # (films the converter has but holds off John's queue, and why: for the admin page, so a held one doesn't read as work waiting)


def to_mac(items):
    """Everything there is to do, on the one queue, which John's Mac works through (John, 25 Nov 2026, "as the conversions don't run on my
    mac mini when my mac is on, and my mac is on most of the time, there's really no point in the queue being in two places. Queue everything
    for my mac"): films just come in, and any he pinned, at the top (after any he put first); the rest at the end, in the converter's order;
    each saying what it needs (a simple repackaging, or its picture made again). One taken off the queue by John, or passed over there, isn't
    put on again for a week. Films made since they were put on it taken off."""
    try:
        passed = set(y.get('id') for y in json.load(open(QF + '.passed')) or [] if time.time() - y.get('at', 0) < 3 * 86400)
    except (OSError, ValueError, AttributeError, TypeError):
        passed = set()
    sent = st.setdefault('tomac', {})
    try:
        pins = set(x.get('id') for x in prio()['pins'])
    except Exception:
        pins = set()
    try:   # (one John's Mac couldn't convert: not put on again by itself, till its file changes: 25 Nov 2026)
        failed_ = json.load(open(os.path.join(HOME, 'mac-failed.json'))) or {}
    except (OSError, ValueError):
        failed_ = {}
    # (one John took off the queue, or whose conversion he cancelled, not put on again for a week; one he's getting again, till its file
    # changes (mac-queue.json.off, kept by the gateway). Not every film once put on it: that held all of them off for a week, those that
    # left it when the rules changed too, and on 14 Dec 2026 neither Mac had anything to convert, 17 films waiting: John, "why isn't
    # anything being converted?")
    try:
        off_ = json.load(open(QF + '.off')) or {}
    except (OSError, ValueError):
        off_ = {}

    def held_(x):
        o_ = off_.get(x['id'])
        if not isinstance(o_, dict):
            return False
        try:
            return os.path.getsize(x['path']) == o_['size'] if o_.get('size') else time.time() - (o_.get('at') or 0) < 7 * 86400
        except OSError:
            return True
    Q = queue_read()
    have = set(y.get('id') for y in Q)
    top, end = [], []
    # (those held off it, and why, for the admin page: on 16 Dec 2026 the only film left was One Battle After Another, held till John gets it
    # again, and the page said "1 to convert" and "what's on the queue needs your Mac" with his Mac's queue empty, all day: John, "why do
    # conversions always stop? This keeps happening")
    HELD.clear()
    for x in items:
        if x.get('redo') or x.get('extra') or x['id'] in have:
            continue
        if x['id'] in passed:
            HELD[x['id']] = {'name': x['name'], 'why': 'passed over on your Mac: tried again in a few days'}
        elif held_(x):
            o_ = off_.get(x['id']) or {}
            HELD[x['id']] = {'name': x['name'], 'why': 'till you get it again' if o_.get('size') else 'taken off the queue by you: put back after a week'}
        elif x['id'] in failed_ and not (MAC_BLIP.search(str((failed_[x['id']] or {}).get('why') or '')) and int((failed_[x['id']] or {}).get('n') or 1) < 3):
            try:
                if os.path.getsize(x['path']) == (failed_[x['id']] or {}).get('size'):
                    HELD[x['id']] = {'name': x['name'], 'why': 'your Mac couldn’t convert it: tried again when its file changes'}
            except OSError:
                pass
    for x in items:
        if x.get('redo') or x.get('extra') or x['id'] in have or x['id'] in passed or time.time() - sent.get(x['id'], 0) < 3600 or not os.path.exists(x['path']) or held_(x):
            continue   # (a language John put right is the Mac mini's own: minutes, and only it can; one put on in the last hour, being handed out now)
        if x['id'] in failed_:
            f_ = failed_[x['id']] or {}
            # (one that failed through no fault of its own (the G-Drive not there on his Mac, a read cut short): tried again by itself six
            # hours on, up to three times. Held till its file changed, Yojimbo and Enlightened's The Key waited from 3 and 6 Dec with both Macs
            # idle, their notice gone from the admin page after three days: John, 15 Dec 2026, "conversions still don't seem to be working")
            if MAC_BLIP.search(str(f_.get('why') or '')) and int(f_.get('n') or 1) < 3 and time.time() - float(f_.get('at') or 0) > 6 * 3600:
                pass
            else:
                try:
                    if os.path.getsize(x['path']) == f_.get('size'):
                        continue
                except OSError:
                    continue
        e = dict({'id': x['id'], 'name': x['name'], 'at': int(time.time()), 'from': 'mini', 'why': (x.get('why') or '')[:160], 'kind': x.get('mode') or 'convert', 'save': x.get('save') or 0,
                  'gb': x.get('gb') or 0, 'play': plays_first(x)},
                 **({'force': True} if x.get('mode') == 'shrink' else {}), **({'big': x['big']} if x.get('mode') == 'remux' and x.get('big') else {}))
        if fresh_in(x, pins):
            e['new'] = True
            top.append(e)
        else:
            end.append(e)
    Q = queue_read()   # (read again just before writing: John may have queued or taken one off meanwhile)
    n0 = len(Q)
    Q = [y for y in Q if not (y.get('from') == 'mini' and (st['done'].get(y.get('id')) or {}).get('at', 0) > (y.get('at') or 0))]   # (made since)
    # (and those the converter no longer has to do (a poor copy, left as it is for replacing: 25 Nov 2026), unless John's Mac is at it now)
    if items:
        live_ids = set(x['id'] for x in items)
        Q = [y for y in Q if y.get('from') != 'mini' or y.get('id') in live_ids or job_claimed(y.get('id') or '')]
    gone = n0 - len(Q)
    have = set(y.get('id') for y in Q)
    top = [y for y in top if y['id'] not in have]
    end = [y for y in end if y['id'] not in have]
    big_ = {x['id']: x.get('big') or 0 for x in items if x.get('mode') == 'remux' and not x.get('redo')}
    now_ = {x['id']: x for x in items if not x.get('redo')}
    fixed = 0
    for y in Q:   # (each the Mac mini put there: what it needs now (the plan changes: HEVC, 25 Nov 2026), whether it's made smaller, what it saves)
        if y.get('from') != 'mini' or y.get('id') not in now_:
            continue
        x = now_[y['id']]
        k_, w_, sv_, pl_, gb_ = x.get('mode') or 'convert', (x.get('why') or '')[:160], x.get('save') or 0, plays_first(x), x.get('gb') or 0
        nw_ = fresh_in(x, pins)
        if y.get('kind') != k_ or y.get('why') != w_ or y.get('save') != sv_ or (y.get('big') or 0) != big_.get(y['id'], 0) or y.get('play') != pl_ or bool(y.get('new')) != nw_ or y.get('gb') != gb_:
            y.update(kind=k_, why=w_, save=sv_, play=pl_, gb=gb_)
            if nw_:
                y['new'] = True
            else:
                y.pop('new', None)
            if big_.get(y['id']):
                y['big'] = big_[y['id']]
            else:
                y.pop('big', None)
            if k_ == 'shrink':
                y['force'] = True
            fixed += 1
    moved = [dict(y, new=True) for y in Q if y.get('id') in pins and y.get('from') == 'mini' and not y.get('new')]   # (pinned since: to the top)
    if not (top or end or moved or gone or fixed):
        return []
    mids = set(y['id'] for y in moved)
    Q = [y for y in Q if y.get('id') not in mids]
    # (the backlog: first those that don't play everywhere yet (an MKV, a format not every device plays), then the rest, each the largest file
    # first (by the space it saves till 17 Dec 2026: John, "It should work through, largest first"); John's own, those just come in and those
    # put first stay at the top)
    keep_ = lambda y: y.get('from') != 'mini' or y.get('new') or y.get('first')
    head_ = [y for y in Q if keep_(y)]
    mk_ = set(x['id'] for x in items if x.get('mkv'))   # (and of those, the MKVs first: John's Mac takes them first, 28 Nov 2026)
    # (and of all those, first the ones whose picture plays nowhere as it is: John, 11 Dec 2026, "anything that can't play should be converted
    # as a priority")
    tail_ = sorted([y for y in Q if not keep_(y)] + end, key=lambda y: (0 if cant_play(y) else 1 if y.get('play') else 2, 0 if y.get('id') in mk_ else 1, -(y.get('gb') or 0), -(y.get('save') or 0)))   # (those that don't play everywhere yet first)
    k = next((i for i, y in enumerate(head_) if not y.get('first')), len(head_))   # (after any John put first)
    Q = head_[:k] + top + moved + head_[k:] + tail_
    queue_write(Q)
    for y in top + end:
        sent[y['id']] = int(time.time())
    save_state(st)
    added = top + end
    if added:
        nr = sum(1 for y in added if y['kind'] == 'remux')
        log('  on the queue: %s%s' % (', '.join(y['name'] for y in added) if len(added) <= 5 else '%d films' % len(added),
                                      ' (%d to repackage, %d to convert)' % (nr, len(added) - nr) if len(added) > 5 else ''))
    return added


def mac_off():
    """John's Mac off, asleep or away from home: not heard from for ten minutes, by the gateway's note of when it last was."""
    try:
        a = json.load(open(os.path.join(HOME, 'mac-agent.json')))
    except (OSError, ValueError):
        return True
    return time.time() - float(a.get('seen') or 0) > 600 or a.get('home') is False


def mini_wait(redo=False):
    """Why the Mac mini mustn't take anything now ('' if it may): only while nothing is playing, and only while John's Mac is off (John,
    25 Nov 2026, "the only time the mac mini should then pick up jobs is if my mac is off, and then it should only be simple repackaging jobs
    while nothing is playing"); a language he put right, whenever his Mac isn't converting."""
    if watching():
        return 'someone is watching'
    # (and whether John's Mac is on or not: a simple repackaging takes minutes here, where the film never leaves the drive, and 25 to 30 on
    # his Mac, which copies it over the network both ways; his Mac takes the conversions meanwhile: John, 25 Nov 2026, "option 1 is fine")
    return ''


def mkv_left(rest):
    """The MKVs still to repackage (films, episodes, extras), none John's Mac is at: only the quick ones, the picture kept as it is (one whose
    picture must be made again is on the one queue, where John's Mac takes it first)."""
    return [x for x in rest if x.get('mkv') and x.get('mode') == 'remux' and not x.get('redo') and not job_claimed(x['id'])]


def mini_pick(rest):
    """What the Mac mini takes next (John, 28 Nov 2026, "I want all mkv files converted quickly by the mac mini first, including extras. Then
    the work needs splitting between the two"): every MKV that's a quick repackaging first, in the queue's order, the extras last; then the
    next on the one queue (one the Mac mini put there) that John's Mac isn't at, whatever it needs. John's Mac works from the start meanwhile,
    on the MKVs whose picture must be made again first (John, 28 Nov 2026, "Both Macs from now": 3,685 MKVs, a week on the Mac mini alone, his
    Mac idle all that time). Without SPLIT, as before: only a simple repackaging."""
    byid = {x['id']: x for x in rest if not x.get('redo')}
    Q = queue_read()
    # (first of all, anything whose picture can't play as it is (a DVD's MPEG-2, XviD or DivX, VC-1, AV1, 10-bit H.264), films and extras
    # alike, one just brought in before the rest, then in the queue's order: it isn't converted as it plays, so until it's made it doesn't
    # play at all. John, 11 Dec 2026, "It shouldn't play in the Mac mini until converted but anything that can't play should be converted as
    # a priority": Ingmar Bergman Makes a Movie's DVD parts waited behind 323 MKVs that play already)
    order = {y.get('id'): i for i, y in enumerate(Q)}
    # (but every repackaging before that: minutes each, the picture untouched, the film on the drive; the films that can't play go to John's
    # Mac meanwhile, in software: John, 11 Dec 2026, "repackages need to be sorted first")
    if SPLIT:
        m = [x for x in rest if x.get('mode') == 'remux' and not x.get('redo') and not job_claimed(x['id'])]
        if m:
            m.sort(key=lambda x: (0 if (x.get('new') or x.get('fetched') or x.get('urgent')) else 1, bool(x.get('extra')), order.get(x['id'], len(order))))
            return m[0]
    cant = [x for x in rest if cant_play(x) and not x.get('redo') and not job_claimed(x['id'])]
    if cant:
        cant.sort(key=lambda x: (0 if (x.get('new') or x.get('fetched') or x.get('urgent')) else 1, order.get(x['id'], len(order))))
        return cant[0]
    if SPLIT:
        m = mkv_left(rest)
        if m:
            order = {y.get('id'): i for i, y in enumerate(Q)}
            m.sort(key=lambda x: (bool(x.get('extra')), order.get(x['id'], len(order))))
            return m[0]
        # (then an extra whose picture must be made again (MPEG-2, an AVI's MPEG-4): here, as John's Mac takes only what the media server
        # lists as films, and an extra is short: John, 8 Dec 2026, The Seventh Seal's audio interview with Max von Sydow)
        xe = [x for x in rest if x.get('extra') and not x.get('redo') and not job_claimed(x['id'])]
        if xe:
            return xe[0]
    for y in Q:
        if y.get('from') == 'mini' and y.get('id') in byid and not job_claimed(y['id']):
            x = byid[y['id']]
            if x.get('mode') == 'remux' or (SPLIT and y.get('kind') == x.get('mode')):
                return x
    return None


def queue_take(iid):
    Q = queue_read()
    if any(y.get('id') == iid for y in Q):
        queue_write([y for y in Q if y.get('id') != iid])
    st.setdefault('tomac', {}).pop(iid, None)   # (if it can't be repackaged, it goes on again, to convert)


def queue_back(it):
    """One the Mac mini stopped part way (John's Mac came on): back at the top of the queue."""
    Q = [y for y in queue_read() if y.get('id') != it['id']]
    k = next((i for i, y in enumerate(Q) if not y.get('first')), len(Q))
    Q.insert(k, {'id': it['id'], 'name': it['name'], 'at': int(time.time()), 'from': 'mini', 'why': (it.get('why') or '')[:160], 'kind': 'remux', 'new': True})
    queue_write(Q)
    st.setdefault('tomac', {})[it['id']] = int(time.time())


SKIPWHY = {}   # (why one was passed over, said as it is, not "this or that": John, 20 Nov 2026, Wild at Heart "failed, but I don't see any message")


def shrink_item(iid, name=None, mac=False):
    """Any film, to be made smaller at the careful setting, whatever the converter would have said of it (the largest, chosen by John);
    not an HDR one (its colours would be spoilt)."""
    it = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], iid), Fields='MediaSources,Path,ProductionYear,CommunityRating,DateCreated') or {}
    path = g(it, 'Path') or ''
    if not path or not os.path.exists(path):
        SKIPWHY[iid] = 'its file isn’t where the media server says it is' + (' (%s)' % os.path.basename(os.path.dirname(path)) if path else '') + ': nothing to convert.'
        return None
    v = next((x for x in g((g(it, 'MediaSources') or [{}])[0], 'MediaStreams') or [] if g(x, 'Type') == 'Video'), {})
    # (HDR: only on John's Mac, whose ffmpeg can turn its colours into ordinary ones (tone-mapping); this Mac mini's can't, and they came out
    # washed out: John, 20 Nov 2026, "there's no reason my mac shouldn't be able to do it ... allow me to queue on my mac and change the rule")
    rt = g(v, 'VideoRangeType') or g(v, 'VideoRange') or 'HDR'
    if NO_SHRINK and not CAREFUL and not is_hdr(v):
        SKIPWHY[iid] = NO_SHRINK_SAY + '.'
        return None
    if is_hdr(v) and not mac:
        SKIPWHY[iid] = 'it’s HDR (%s): converted on your Mac only (queue it for your Mac).' % rt
        return None
    if is_hdr(v) and rt.upper() == 'DOVI':   # (Dolby Vision alone, with no ordinary HDR picture beneath it: its colours can't be worked out)
        SKIPWHY[iid] = 'it’s Dolby Vision only (no HDR10 picture beneath), which can’t be turned into ordinary colours: replace it with another copy.'
        return None
    # (made smaller only if it really is big for its size, allowing for how efficient its picture is: one already compact would only lose
    # picture. Marty Supreme, an efficient HEVC picture at 2.3 Mbps, was "made smaller" to H.264 at 1.6 and graded Replace: John, 25 Nov 2026,
    # "what was the cause of the Marty Supreme being made to replace? It was a very good copy before")
    ms_ = (g(it, 'MediaSources') or [{}])[0]
    w_, h_ = g(v, 'Width', 0), g(v, 'Height', 0)
    mbps_ = (g(ms_, 'Bitrate') or g(v, 'BitRate') or 0) / 1e6
    if not mbps_ and g(ms_, 'Size') and g(ms_, 'RunTimeTicks'):
        mbps_ = g(ms_, 'Size') * 8 / (g(ms_, 'RunTimeTicks') / 1e7) / 1e6
    vc_ = (g(v, 'Codec') or '').lower()
    if mbps_ and not worth_smaller(mbps_, w_, h_, vc_):   # (the one rule)
        SKIPWHY[iid] = 'it’s already compact for its size (%s, %.1f Mbps): made smaller it would only lose picture, so it’s left as it is.' % (
            {'hevc': 'HEVC', 'h265': 'HEVC', 'h264': 'H.264', 'vp9': 'VP9', 'av1': 'AV1'}.get(vc_, vc_.upper() or '?'), mbps_)
        return None
    return {'id': iid, 'name': g(it, 'Name') or name or '?', 'year': g(it, 'ProductionYear', ''), 'lib': 'movies' if g(it, 'Type') == 'Movie' else 'tv',
            'why': SHRINK + ' (chosen by you)', 'mode': 'shrink', 'path': path, 'mins': round((g(it, 'RunTimeTicks') or 0) / 6e8),
            'rating': g(it, 'CommunityRating') or 0, 'gb': round(os.path.getsize(path) / 1e9, 1), 'added': g(it, 'DateCreated') or ''}


# (what a careful conversion and its check use, defined before plan and finish below: John's Mac's plans failed with "x265_10 is not
# defined", 11 Dec 2026)
X265_10 = {}


def x265_10(ffmpeg):
    """Whether this ffmpeg's x265 makes 10-bit (a moment of test picture, once)."""
    if ffmpeg not in X265_10:
        try:
            r = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=24', '-t', '0.5',
                                '-c:v', 'libx265', '-preset', 'ultrafast', '-x265-params', 'log-level=error', '-profile:v', 'main10', '-pix_fmt', 'yuv420p10le', '-f', 'null', '-'],
                               capture_output=True, timeout=120)
            X265_10[ffmpeg] = r.returncode == 0
        except Exception:
            X265_10[ffmpeg] = False
        log('  x265 here makes %s' % ('10-bit' if X265_10[ffmpeg] else '8-bit only'))
    return X265_10[ffmpeg]


LIFT = "lutyuv=y='clip((val-16)*4+16,16,235)'"   # (the shadows brought up four times, so blocks and bands in them show)


def dark_scenes(ffmpeg, src, dur, n=6):
    """A film's darkest moments that aren't black (a fade, titles): its keyframes' brightness, read quickly (keyframes only, small), the n
    darkest at least a minute apart, between the first and last 3%."""
    p = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-nostats', '-v', 'info', '-skip_frame', 'nokey', '-i', src, '-map', '0:v:0', '-an', '-sn', '-dn',
                        '-vf', 'scale=320:-2,format=yuv420p,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=5400)
    seen, t_ = [], None
    for line in p.stderr.splitlines():
        m = re.search(r'pts_time:\s*([\d.]+)', line)
        if m:
            t_ = float(m.group(1))
            continue
        m = re.search(r'YAVG=([\d.]+)', line)
        if m and t_ is not None:
            seen.append((float(m.group(1)), t_))
            t_ = None
    pick = []
    for y, t in sorted(x for x in seen if dur * .03 < x[1] < dur * .97 - 4 and x[0] >= 20):
        if all(abs(t - t2) > 60 for _, t2 in pick):
            pick.append((y, t))
        if len(pick) >= n:
            break
    return pick


def blockiness(ffmpeg, f, t, secs=3, size=None):
    """How blocky a few seconds of a film are at t, its shadows brought up (ffmpeg's blockdetect: higher, more blocks)."""
    vf = ('scale=%d:%d,' % size if size else '') + 'format=yuv420p,' + LIFT + ',blockdetect'
    p = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-nostats', '-ss', '%.3f' % t, '-t', str(secs), '-i', f, '-map', '0:v:0', '-an', '-sn', '-dn',
                        '-vf', vf, '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=1800)
    m = re.findall(r'block mean: ([\d.]+)', p.stderr)
    return float(m[-1]) if m else None


CLIPS, CLIP_S = 8, 15   # (short clips tried before a film is made smaller: how many, and how long each. Tried here, 22 Dec 2026: on an even
# picture they said 31.2% where the whole film came out 31.0%; on one of three very different parts, 140% for 125%, 39% for 35%)


def clip_test(ffmpeg, ffprobe, cmd, src, dur, budget=900, wait=True):
    """Before a film is made smaller: CLIPS short clips from all through it (a tenth of the way in to nine tenths), each made exactly as the
    whole film would be (cmd, the very same settings and tracks) and each copied as it is, the two compared: what it would come out at, as a
    share of what it is now, and how many clips told it. None if it couldn't be told in time (the film then made as before, its check part
    way in kept). The 40 that came out no smaller, 19-20 Dec 2026, each took 8 to 10 minutes to find out, and a whole film on John's Mac
    before it was thrown away: John, 22 Dec 2026, "test short clips first and skip the ones that won't shrink"."""
    if not dur or dur < 300 or '-i' not in cmd:
        return None
    i = cmd.index('-i')
    pre, post = cmd[1:i], cmd[i + 2:-1]
    out_ext = os.path.splitext(cmd[-1])[1] or '.mp4'
    drop = {('-map', '0:t?'), ('-c:t', 'copy'), ('-disposition:s', '0'), ('-movflags', '+faststart')}   # (no fonts, no subtitles: the picture and sound)
    post_, k = [], 0
    while k < len(post):
        if k + 1 < len(post) and (post[k], post[k + 1]) in drop:
            k += 2
            continue
        post_.append(post[k])
        k += 1
    import tempfile
    work = tempfile.mkdtemp(prefix='grifflix-clips-')   # (its own: one planned for John's Mac can be tried while the Mac mini tries its own)
    t_end = time.time() + budget
    new_r, src_r = [], []

    def run(c, left):
        p = subprocess.Popen(c, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, preexec_fn=lambda: os.nice(15))
        try:
            p.wait(max(5, left))
        except subprocess.TimeoutExpired:
            p.kill(); p.wait()
            return False
        return p.returncode == 0

    def secs(f):
        try:
            r = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, timeout=60)
            return float((r.stdout or '0').strip() or 0)
        except Exception:
            return 0.0
    try:
        for n in range(CLIPS):
            at = dur * (0.1 + 0.8 * n / max(1, CLIPS - 1))
            if wait:
                while watching() and time.time() < t_end:   # (not while someone's watching, as the converting itself)
                    time.sleep(30)
            if time.time() > t_end:
                return None
            a_, b_ = os.path.join(work, 'new%d%s' % (n, out_ext)), os.path.join(work, 'src%d.mkv' % n)
            span = ['-ss', '%.2f' % at, '-t', str(CLIP_S)]
            if not run([ffmpeg] + pre + span + ['-i', src] + post_ + ['-sn', '-dn', a_], t_end - time.time()):
                return None
            if not run([ffmpeg, '-hide_banner', '-nostdin', '-y', '-v', 'error'] + in_opts(src) + span + ['-i', src, '-map', '0:V', '-map', '0:a?', '-c', 'copy',
                        '-sn', '-dn', '-f', 'matroska', b_], 120):
                return None
            da, db = secs(a_), secs(b_)
            if da < CLIP_S / 2 or db < CLIP_S / 2:
                return None
            new_r.append(os.path.getsize(a_) / da)
            src_r.append(os.path.getsize(b_) / db)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if not src_r or not sum(src_r):
        return None
    return sum(new_r) / sum(src_r), len(src_r)


def dark_check(ffmpeg, src, new, dur, w, h):
    """A film made again, against the original, in its darkest scenes, its shadows brought up: no more blocks than the original had, give
    or take a quarter (or half a point). Tried here (9 Dec 2026): a careful copy of a dark, grainy test scene had no more blocks than the
    original (1.9 against 2.3); one at quality 22, 8-bit, 1.4 times (3.2); one starved as Obsession was, 3.4 times (7.9)."""
    sc = dark_scenes(ffmpeg, src, dur)
    if not sc:
        return {'error': 'no scenes found to compare'}
    a_, b_ = [], []
    for _, t in sc:
        x_ = blockiness(ffmpeg, src, t, size=(w, h) if w and h else None)
        y_ = blockiness(ffmpeg, new, t)
        if x_ is not None and y_ is not None:
            a_.append(x_)
            b_.append(y_)
    if not a_:
        return {'error': 'its scenes couldn’t be read'}
    sa, sb = sum(a_) / len(a_), sum(b_) / len(b_)
    worst = max(y_ - max(x_ * 1.5, x_ + 1.0) for x_, y_ in zip(a_, b_))
    ok = sb <= max(sa * 1.25, sa + 0.5) and worst <= 0
    return {'ok': ok, 'src': round(sa, 2), 'new': round(sb, 2), 'scenes': [[round(x_, 2), round(y_, 2)] for x_, y_ in zip(a_, b_)],
            'at': [round(t, 1) for _, t in sc][:len(a_)], 'luma': [round(y, 1) for y, _ in sc][:len(a_)]}


HWENC = ''   # (the Mac mini's own video chip: tested below, for its own converting only. Planning and putting in place a film made on John's Mac
# never encode here: before this, every one made there failed to be put in place (HWENC not yet set), 83 left waiting: 29 Nov 2026)
if CMD in ('plan', 'finish'):   # (John's "Convert on this Mac", 16 Nov 2026: the plan made here, the film made there, put in place here)
    ffmpeg_, ffprobe_ = tools()
    if CMD == 'plan':
        found = [i for i in fresh(gather(), st) if i['id'] == sys.argv[2]]
        # (one queued for John's Mac: made smaller, never only repackaged, which there frees nothing and copies the whole film over the
        # network twice: Disclosure Day, 40.6 GB, at 0.6x: John, 18 Nov 2026, "I'm going to save space by converting the bigger files on my mac")
        if 'force' in sys.argv[3:] and (not found or found[0].get('mode') == 'remux') and sys.argv[2] not in noshrink():
            f = shrink_item(sys.argv[2], mac=True)
            # (HDR: made on John's Mac, its colours tone-mapped (convert); Dolby Vision alone passed over; one already compact not made smaller,
            # but still repackaged if that's what it needs)
            found = [f] if f else found
        if not found:
            print(json.dumps({'error': (SKIPWHY.get(sys.argv[2]) or 'it plays everywhere as it is: nothing to convert.')}))
            sys.exit()
        try:
            print(json.dumps(dict(convert(dict(found[0], plan_only=True, urgent=True), ffmpeg_, ffprobe_, st), item=found[0])))
        except (RuntimeError, SystemExit) as e:
            print(json.dumps({'error': str(e)}))
        except Exception as e:   # (any other fault said, not nothing: 29 Nov 2026)
            print(json.dumps({'error': '%s: %s' % (type(e).__name__, e)}))
        sys.exit()
    it = json.loads(sys.stdin.read())
    ext = {'done': {}, 'failed': {}, 'remap': {}, 'ask': {}, 'dates': {}}
    try:
        convert(dict(it, premade=True), ffmpeg_, ffprobe_, ext)
        try:
            old = json.load(open(EXTF))
        except (OSError, ValueError):
            old = {}
        for k in ('done', 'failed', 'remap', 'ask', 'dates'):   # (its records only: a count kept with them, careful_n, an int, made every film
            # from John's Mac since 10 Dec fail here once in place, "'int' object is not iterable", its records lost: 12 Dec 2026)
            old.setdefault(k, {}).update(ext.get(k) or {})
        json.dump(old, open(EXTF, 'w'))
        print(json.dumps({'ok': True}))
    except (RuntimeError, SystemExit) as e:
        print(json.dumps({'error': str(e)}))
    except Exception as e:   # (any other fault said, not nothing, so it isn't taken for done: 29 Nov 2026)
        print(json.dumps({'error': '%s: %s' % (type(e).__name__, e)}))
    sys.exit()

merge_ext()


def tag_lang(path, code):
    """The film's first soundtrack named as being in this language (code: ISO 639-2), in place: copied, nothing re-encoded, the copy
    checked, then put where the film was; the media server told."""
    tmp = path + '.grifflix-tagging.mp4'
    try:
        r = subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', path, '-map', '0', '-c', 'copy', '-map_metadata', '0',
                            '-metadata:s:a:0', 'language=' + code, '-movflags', '+faststart', tmp], capture_output=True, timeout=3600)
        if r.returncode or not os.path.exists(tmp) or os.path.getsize(tmp) < os.path.getsize(path) * .98:
            raise RuntimeError((r.stderr or b'').decode('utf-8', 'replace')[-200:] or 'the copy came out short')
        os.replace(tmp, path)
        try:
            call('POST', '/Library/Media/Updated', {'Updates': [{'Path': path, 'UpdateType': 'Modified'}]})
        except Exception:
            pass
        log('Language: %s marked as %s, on John’s word' % (os.path.basename(path), NAMES.get(SAME.get(code, code), code)))
        return True
    except Exception as e:
        log('Language: couldn’t mark %s as %s: %s' % (os.path.basename(path), code, e))
        try:
            os.remove(tmp)
        except OSError:
            pass
        return False


def redos():
    """Films John said are in another language: made again from the new file (every soundtrack is in it), that language first; quick,
    a repackaging. "ok": it was right, the flag taken down."""
    out, L = [], prio()['langs']
    for k, x in list(st['ask'].items()):
        c = L.get(k)
        if c == 'ok':
            st['ask'].pop(k, None)
        elif c and c.startswith('is:'):   # (John: the soundtrack it has is in this language, its name only missing: the name written on it,
            # the flag down; nothing made again: John, 19 Nov 2026, Donnie Darko "The language is English ... I should be able to say it's English")
            code = next((cd for cd, nm in NAMES.items() if nm == c[3:]), '')
            if code and os.path.exists(x.get('to') or '') and not watching() and tag_lang(x['to'], code):
                st['ask'].pop(k, None)
        elif c and c != x.get('chose') and os.path.exists(x.get('to') or ''):
            # (made from the original kept beside it, where there is one: the new file has only the soundtrack guessed, the others dropped,
            # so John's choice of another wasn't there to choose and the guess was kept, the flag taken down: Ghosts S06E04, 15 Dec 2026)
            ko_ = x.get('kept') if x.get('kept') and os.path.exists(x['kept']) and not c.startswith('track:') else None
            out.append(dict({'id': k, 'name': x['name'], 'year': x.get('year'), 'path': ko_ or x['to'], 'mode': 'remux', 'redo': True, 'urgent': True,
                             'why': ('your choice: its soundtrack %s first' % c.split(':')[1]) if c.startswith('track:') else 'your language: ' + c,
                             'mins': 0, 'gb': round(os.path.getsize(ko_ or x['to']) / 1e9, 1)}, **({'dest': x['to']} if ko_ else {})))
    for k, x in st['ask'].items():   # (how many soundtracks each has, for the admin page's choice of another: one asked before this was counted)
        if 'sounds' not in x:
            try:
                i_ = probe(ffprobe, x['to']) if os.path.exists(x.get('to') or '') else {'streams': []}
                if i_.get('streams') is not None:   # (not read this time, the drive asleep: tried again next time)
                    x['sounds'] = sounds_in(i_)
            except Exception:
                pass
    save_state(st)
    # (English films heard first in a dub, the media server's list (english-first.json): each made again once, English first, its other
    # soundtracks kept: John, 21 Nov 2026, "any english language films that don't have english as first language need fixing")
    try:
        E = json.load(open(os.path.join(HOME, 'english-first.json')))
    except (OSError, ValueError):
        E = {}
    for k, x in E.items():
        p_ = x.get('path') or ''
        if k in st.setdefault('english_done', {}) or k in st['failed'] or not os.path.exists(p_):
            continue
        out.append({'id': k, 'name': x.get('name') or '', 'year': x.get('year'), 'path': p_, 'mode': 'remux', 'english': True,
                    'why': 'English first (it was %s)' % x.get('was', 'a dub'), 'mins': 0, 'gb': round(os.path.getsize(p_) / 1e9, 1)})
    return out


def extras_pics_back():
    """Once: picture subtitles saved beside extras before they were listed to be read into text (till 8 Dec 2026 only films' were): found in
    the libraries' extras folders (Extras, Featurettes…), each beside the extra it was saved from ("X.eng.sup" beside "X.mp4"), and listed."""
    if st.get('extras_pics'):
        return
    pf = os.path.join(HOME, 'picture-subs.json')
    P = load_json(pf) or {}
    have = set(unicodedata.normalize('NFC', os.path.realpath(e.get('film') or '')) for e in P.values())
    pat = re.compile(r'^(.+?)\.([a-z]{2,3})(\.forced|\.sdh)?(?:\.\d+)?\.(sup|mks)$')
    added = []
    for root in [l for vf_ in call('GET', '/Library/VirtualFolders') or [] for l in g(vf_, 'Locations', [])]:
        for dp, dns, fns in os.walk(root):
            dns[:] = [d for d in dns if not d.startswith('.')]
            parts = os.path.relpath(dp, root).split(os.sep)
            if not any(x.lower() in XD for x in parts[1:]):
                continue
            vids = {os.path.splitext(f)[0]: f for f in fns if not f.startswith('.') and os.path.splitext(f)[1].lower() in VIDX and '.grifflix-' not in f}
            subs = {}
            for f in sorted(fns):
                m = pat.match(f)
                if not m or f.startswith('.') or m.group(1) not in vids:
                    continue
                kind = 'PGS'
                if m.group(4) == 'mks':   # (a DVD's, or a Blu-ray's that wouldn't go in a .sup: which, from the file itself)
                    c_ = next((x.get('codec_name') for x in probe(ffprobe, os.path.join(dp, f)).get('streams') or []), '')
                    kind = 'PGS' if c_ in ('hdmv_pgs_subtitle', 'pgssub') else 'DVB' if c_ == 'dvb_subtitle' else 'VobSub'
                subs.setdefault(m.group(1), []).append({'file': os.path.join(dp, f), 'lang': SAME.get(m.group(2), m.group(2)), 'name': NAMES.get(SAME.get(m.group(2), m.group(2)), m.group(2)),
                                                        'kind': kind, 'forced': m.group(3) == '.forced', 'sdh': m.group(3) == '.sdh', 'title': ''})
            for b_, ss in subs.items():
                film = os.path.join(dp, vids[b_])
                if unicodedata.normalize('NFC', os.path.realpath(film)) in have:
                    continue
                y_ = re.search(r'\((\d{4})\)', parts[0])
                P[film] = {'name': '%s · %s' % (parts[0], b_), 'year': int(y_.group(1)) if y_ else None, 'film': film, 'subs': ss,
                           'at': int(os.path.getmtime(ss[0]['file'])), 'text': False, 'extra': True}
                added.append(P[film]['name'])
    if added:
        P0 = load_json(pf) or {}   # (anything listed meanwhile kept)
        P0.update({k: v for k, v in P.items() if k not in P0})
        json.dump(P0, open(pf + '.tmp', 'w'), indent=1)
        os.replace(pf + '.tmp', pf)
        log('picture subtitles beside extras, listed to be read into text (%d): %s' % (len(added), ', '.join(added[:12]) + (' …' if len(added) > 12 else '')))
    st['extras_pics'] = int(time.time())
    save_state(st)


def asks_back():
    """Once: the languages for John to check that went from the converter's record (a film made on John's Mac, put in place here, had its
    record saved over the whole of it; until 8 Dec 2026), found again: each original kept for that (originals-rescue.json says so) and still
    there, with the record of what was made from it, unless made again since or John's answered it as right."""
    if st.get('asks_back'):
        return
    R, hist = load_json(RESCUE) or {}, []
    try:
        for l_ in open(os.path.join(HOME, 'convert-history.jsonl'), encoding='utf-8'):
            try:
                hist.append(json.loads(l_))
            except ValueError:
                pass
    except OSError:
        pass
    L, back = prio()['langs'], []
    for fp, r in R.items():
        if 'for you to check' not in str((r or {}).get('kept') or '') or not os.path.exists(fp):
            continue
        nfc_ = unicodedata.normalize('NFC', os.path.realpath(fp))   # (the G-Drive lists names in one form of their accents, a path may hold the other)
        made = [x for x in hist if x.get('kept') and x.get('id') and unicodedata.normalize('NFC', os.path.realpath(x['kept'])) == nfc_]
        if not made:
            continue
        x = max(made, key=lambda y: y.get('at', 0))
        k = x['id']
        if k in st['ask'] or L.get(k) == 'ok' or not os.path.exists(x.get('to') or ''):
            continue
        if any(y.get('at', 0) > x.get('at', 0) and (y.get('id') == k or y.get('to') == x.get('to')) for y in hist):
            continue   # (made again since: its language settled then)
        lg, _, why = str(x.get('chose') or 'unnamed').partition(': ')
        y_ = re.search(r'\((\d{4})\)', fp)
        st['ask'][k] = {'name': x.get('name') or os.path.splitext(os.path.basename(fp))[0], 'year': int(y_.group(1)) if y_ else None, 'to': x['to'],
                        'kept': x['kept'], 'chose': lg, 'why': why or 'a guess',
                        'options': list(dict.fromkeys(n for n in ((x.get('before') or {}).get('sound') or [lg]) if not n.endswith(' commentary'))),
                        'at': x.get('at', 0)}
        back.append(st['ask'][k]['name'])
    st['asks_back'] = int(time.time())
    save_state(st)
    if back:
        log('languages for you to check, lost from the record and found again (%d): %s' % (len(back), ', '.join(back)))


# (a film whose original the drive wouldn't delete, tried once more with the other ways of deleting it (delete_original): Léon: The
# Professional, 10 Dec 2026; one that fails again says why, and isn't tried again)
for k_, x_ in list((st.get('failed') or {}).items()):
    if 'No such file or directory' in (x_.get('why') or '') and 'won’t delete' not in (x_.get('why') or '') and os.path.exists(x_.get('path') or ''):
        st['failed'].pop(k_, None)
        log('trying %s again: other ways of deleting its original' % x_.get('name'))
items = [i for i in fresh(gather(), st) if i['id'] not in st['done'] and i['id'] not in st['failed']]
if CMD != 'go':
    with open(os.path.join(HOME, 'convert-plan.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['library', 'title', 'year', 'why', 'minutes', 'GB', 'path'])
        for i in items:
            w.writerow([i['lib'], i['name'], i['year'], i['why'], i['mins'], i['gb'], i['path']])
    from collections import Counter
    c = Counter((i['lib'], i['why'].split(' (')[0]) for i in items)
    for (lib, why_), n in sorted(c.items()):
        print('  %-11s %-24s %4d' % ('films' if lib == 'movies' else 'extras' if lib == 'extras' else 'episodes', why_, n))
    mins = sum(i['mins'] for i in items)
    print('%d to convert: %d hours of film. On this Mac roughly %d–%d days if it runs all the time (less while people watch).'
          % (len(items), mins / 60, mins * 1.2 / 60 / 24, mins * 2.5 / 60 / 24))
    print('Each one, with why: ~/Grifflix/convert-plan.csv\nTo start:  nohup caffeinate -i python3 ~/Grifflix/convert.py go > ~/Grifflix/convert.out 2>&1 &')
    sys.exit()

def prio():
    try:
        p = json.load(open(PRIO))
    except (OSError, ValueError):
        p = {}
    return {'pins': [x for x in (p.get('pins') or []) if isinstance(x, dict) and x.get('id')], 'remux_first': p.get('remux_first', True), 'langs': p.get('langs') or {}}


def ordered(rest):
    """What's left, in John's order: the films he pinned, in his order; then (unless he's turned it off) every repackaging before
    any conversion, as they're quick and put the library right first (John, 12 Nov 2026: "repackage all mkv files first and then go
    to conversions - let me prioritise too"); otherwise as gathered (Movie of the Day's films, new ones, then the best-rated)."""
    P = prio()
    pin = [x['id'] for x in P['pins']]
    first = sorted([x for x in rest if x['id'] in pin], key=lambda x: pin.index(x['id']))
    # (every repackaging before any conversion, new films' too: within each, as gathered, so films just brought in first, then Movie of
    # the Day's, then the rest: John, 12 Nov 2026, "repackaged only first, no conversions until all repackaging is complete")
    others = [x for x in rest if x['id'] not in pin]
    if P['remux_first']:
        others = [x for x in others if x.get('mode') == 'remux'] + [x for x in others if x.get('mode') not in ('remux', 'shrink')]  + \
            sorted([x for x in others if x.get('mode') == 'shrink'], key=lambda x: -x.get('gb', 0))   # (making smaller last of all, the biggest first)
    else:
        others = [x for x in others if x.get('mode') != 'shrink'] + sorted([x for x in others if x.get('mode') == 'shrink'], key=lambda x: -x.get('gb', 0))
    return first + others


def chosen(st, have):
    """Films John chose from the largest to make smaller, whatever the converter would have said of them (John, 16 Nov 2026: "I need a
    tab for the largest files, so that I can convert them - the make smaller isn't useful in the same way"): each made smaller next,
    at the careful setting, kept only if it really is smaller."""
    out = []
    for x in prio()['pins']:
        iid = x.get('id')
        if not x.get('force') or iid in have:
            continue
        if max((st['done'].get(iid) or {}).get('at', 0), (st['failed'].get(iid) or {}).get('at', 0)) >= x.get('at', 0):
            continue
        f = shrink_item(iid, x.get('name'))
        if f:
            out.append(f)
    return out


def unpin(iid):
    try:
        p = json.load(open(PRIO))
        p['pins'] = [x for x in (p.get('pins') or []) if x.get('id') != iid]
        tmp = PRIO + '.tmp'
        json.dump(p, open(tmp, 'w'))
        os.replace(tmp, PRIO)
    except (OSError, ValueError):
        pass


ffmpeg, ffprobe = tools()
if 'libx264' not in subprocess.run([ffmpeg, '-hide_banner', '-encoders'], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout:
    sys.exit('This ffmpeg has no H.264 encoder. Tell Claude.')
# (once: those given up as "couldn't read it" looked at again. Sound only (Force of Evil's and The Palm Beach Story's radio plays, Losey on The
# Servant) said so, nothing wrong; one now readable tried again; the admin page's Went wrong said to look at them or get them again: 1 Jan 2027)
if CMD == 'go' and not st.get('unread_0101'):
    n_ = [0, 0]
    for k_, v_ in list((st.get('failed') or {}).items()):
        if 'Error opening output files: File name' in str((v_ or {}).get('why') or ''):   # (its name too long for the file being made: shortened now, tried again)
            st['failed'].pop(k_, None)
            n_[1] += 1
            continue
        if str((v_ or {}).get('why') or '') != 'couldn’t read it' or not (v_ or {}).get('path'):
            continue
        try:
            i_ = probe(ffprobe, v_['path'])
        except Exception:
            continue
        ss_ = i_.get('streams') or []
        d_ = float((i_.get('format') or {}).get('duration') or 0)
        vv_ = any(x.get('codec_type') == 'video' and not (x.get('disposition') or {}).get('attached_pic') for x in ss_)
        if not vv_ and d_ and any(x.get('codec_type') == 'audio' for x in ss_):
            v_['why'] = SOUND_ONLY
            n_[0] += 1
        elif vv_ and d_:
            st['failed'].pop(k_, None)
            n_[1] += 1
    st['unread_0101'] = int(time.time())
    save_state(st)
    if n_[0] or n_[1]:
        log('Looked at again, those that couldn’t be read: %d sound only (nothing to convert), %d readable now and tried again' % tuple(n_))


def stardust_back(st):
    """Stardust Memories put back, once: on 9 Dec 2026 its download's 3-minute Trailer.mkv went in place of the film (gdrive.py, fixed 15 Dec),
    and the film, already repackaged, was kept in Grifflix Originals. The trailer to the film's Extras, the film back in its folder, and its
    collections, calendar days, lists and date added moved over to it by the follow-up (remap-add.json), as for a better copy (John, 15 Dec
    2026, "yes"). Only if both files are still as found: the trailer under 200 MB, the film over an hour long."""
    d_ = '/Volumes/G-Drive/Grifflix/Movies/Stardust Memories (1980)'
    tr_, film_ = d_ + '/Stardust Memories (1980).mkv', '/Volumes/G-Drive/Grifflix/Grifflix Originals/Movies/Stardust Memories (1980)/Stardust Memories (1980).mp4'
    to_ = d_ + '/Stardust Memories (1980).mp4'
    if not os.path.isdir('/Volumes/G-Drive/Grifflix/Movies'):   # (not the Mac mini, or its drive not there yet: left for when it is)
        return False
    try:
        if not (os.path.exists(tr_) and os.path.exists(film_)) or os.path.exists(to_) or os.path.getsize(tr_) > 2e8:
            log('Stardust Memories: not put back (its files aren’t as they were found)')
            return True
        pr_ = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film_], capture_output=True, text=True,
                             encoding='utf-8', errors='replace', timeout=120)
        if float((pr_.stdout or '0').strip() or 0) < 3600:
            log('Stardust Memories: not put back (the copy in Grifflix Originals isn’t the whole film)')
            return True
        old_id = added = None
        sets_ = []
        r = call('GET', '/Users/%s/Items' % s['jf_user_id'], Recursive='true', IncludeItemTypes='Movie', Fields='Path,DateCreated', SearchTerm='Stardust Memories')
        it = next((x for x in g(r, 'Items', []) if g(x, 'Path') == tr_), None)
        if it:
            old_id, added = g(it, 'Id'), g(it, 'DateCreated')
            bs = call('GET', '/Users/%s/Items' % s['jf_user_id'], Recursive='true', IncludeItemTypes='BoxSet')
            for b_ in g(bs, 'Items', []):
                kids = call('GET', '/Users/%s/Items' % s['jf_user_id'], ParentId=g(b_, 'Id'))
                if any(g(k, 'Id') == old_id for k in g(kids, 'Items', [])):
                    sets_.append(g(b_, 'Id'))
        os.makedirs(d_ + '/Extras', exist_ok=True)
        xt_ = d_ + '/Extras/Trailer.mkv'
        if os.path.exists(xt_):
            xt_ = d_ + '/Extras/Trailer (2).mkv'
        shutil.move(tr_, xt_)
        shutil.move(film_, to_)
        try:
            os.rmdir(os.path.dirname(film_))
        except OSError:
            pass
        if old_id:
            ra = os.path.join(HOME, 'remap-add.json')
            cur = json.load(open(ra)) if os.path.exists(ra) else {}
            cur[old_id] = {'to': to_, 'sets': sets_, 'added': added}
            json.dump(cur, open(ra + '.tmp', 'w'))
            os.replace(ra + '.tmp', ra)
            st.setdefault('dates', {})[to_] = {'added': added, 'name': 'Stardust Memories', 'at': int(time.time())}
        call('POST', '/Library/Media/Updated', {'Updates': [{'Path': tr_, 'UpdateType': 'Deleted'}, {'Path': to_, 'UpdateType': 'Created'},
                                                            {'Path': xt_, 'UpdateType': 'Created'}]})
        log('Stardust Memories: the film put back from Grifflix Originals, and its trailer (which had come in its place on 9 Dec) moved to its Extras; '
            'its %d collection(s), calendar days and lists follow it' % len(sets_))
        return True
    except Exception as e:
        log('Stardust Memories: couldn’t put it back (tried again next time): %s' % e)
        return False


if CMD == 'go' and not st.get('stardust_1215') and stardust_back(st):
    st['stardust_1215'] = int(time.time())
    save_state(st)


def drop_sub_lang(path, code, name, st=None):
    """A film's built-in subtitles in one language taken out of its file, in place: everything else copied as it is, nothing re-encoded, the
    copy checked (as long, all but the subtitles there), then put where the film was, so it stays the same film; the media server told,
    and its date added kept (the media server takes the changed file as newly added: put back by keep_dates). True when done or nothing to
    do; False to try again next time."""
    if not os.path.exists(path):
        log('Subtitles: %s isn’t there, so nothing taken out' % name)
        return True
    tmp = path + '.grifflix-subs.mp4'
    try:
        pr_ = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'stream=index,codec_type:stream_tags=language:format=duration', '-of', 'json', path],
                             capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
        j_ = json.loads(pr_.stdout or '{}')
        drop = [x['index'] for x in j_.get('streams') or [] if x.get('codec_type') == 'subtitle' and (x.get('tags') or {}).get('language') in (code, SAME.get(code))]
        if not drop:
            log('Subtitles: %s has none in %s, so nothing taken out' % (name, NAMES.get(SAME.get(code, code), code)))
            return True
        cmd = [ffmpeg, '-v', 'error', '-y', '-i', path, '-map', '0']
        for i_ in drop:
            cmd += ['-map', '-0:%d' % i_]
        cmd += ['-c', 'copy', '-map_metadata', '0', '-map_chapters', '0', '-movflags', '+faststart', tmp]
        r = subprocess.run(cmd, capture_output=True, timeout=3600)
        if r.returncode or not os.path.exists(tmp):
            raise RuntimeError((r.stderr or b'').decode('utf-8', 'replace')[-200:] or 'no copy made')
        p2 = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'stream=index,codec_type:stream_tags=language:format=duration', '-of', 'json', tmp],
                            capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
        j2 = json.loads(p2.stdout or '{}')
        d1, d2 = float((j_.get('format') or {}).get('duration') or 0), float((j2.get('format') or {}).get('duration') or 0)
        n1, n2 = len(j_.get('streams') or []), len(j2.get('streams') or [])
        if abs(d1 - d2) > 2 or n2 != n1 - len(drop) or os.path.getsize(tmp) < os.path.getsize(path) * .98:
            raise RuntimeError('the copy wasn’t right (%.0f s against %.0f s, %d streams against %d)' % (d2, d1, n2, n1 - len(drop)))
        if st is not None:
            try:
                r_ = call('GET', '/Users/%s/Items' % s['jf_user_id'], Recursive='true', IncludeItemTypes='Movie,Episode', Fields='Path,DateCreated', SearchTerm=name)
                it_ = next((x for x in g(r_, 'Items', []) if g(x, 'Path') == path), None)
                if it_ and g(it_, 'DateCreated'):
                    st.setdefault('dates', {})['id:' + g(it_, 'Id')] = {'added': g(it_, 'DateCreated'), 'name': name, 'at': int(time.time())}
            except Exception:
                pass
        os.replace(tmp, path)
        try:
            call('POST', '/Library/Media/Updated', {'Updates': [{'Path': path, 'UpdateType': 'Modified'}]})
        except Exception:
            pass
        log('Subtitles: %s’s %s subtitles taken out of its file (%d track%s), on John’s word' % (name, NAMES.get(SAME.get(code, code), code), len(drop), '' if len(drop) == 1 else 's'))
        return True
    except Exception as e:
        log('Subtitles: couldn’t take %s’s %s subtitles out (tried again next time): %s' % (name, NAMES.get(SAME.get(code, code), code), e))
        try:
            os.remove(tmp)
        except OSError:
            pass
        return False


# (The Honeymoon Killers' Greek subtitles, garbled in the file and shown by Chrome over the English: John, 15 Dec 2026, "I don't need Greek
# subtitles - get rid of them")
if CMD == 'go' and not st.get('hk_greek_1215') and os.path.isdir('/Volumes/G-Drive/Grifflix/Movies') and drop_sub_lang(
        '/Volumes/G-Drive/Grifflix/Movies/The Honeymoon Killers (1969)/The Honeymoon Killers (1969).mp4', 'ell', 'The Honeymoon Killers', st):
    st['hk_greek_1215'] = int(time.time())
    save_state(st)
# (and its date added put back: taken out at 19:21 on 15 Dec, before drop_sub_lang kept it, the media server took it as added then)
if CMD == 'go' and not st.get('hk_date_1215'):
    st.setdefault('dates', {})['id:411acd2397660dc04f8d4835ca1ca531'] = {'added': '2026-11-30T13:30:01.53Z', 'name': 'The Honeymoon Killers', 'at': int(time.time())}
    st['hk_date_1215'] = int(time.time())
    save_state(st)


def ghosts_s6e1(st):
    """Once: Ghosts S06E03 as it came ("Ghosts US S06E03 Died Hard A Ghosts Christmas Special Part One ... FLUX") is episode 1, the first
    part of Halloween 6: The Mirror, frame for frame (John, 15 Dec 2026, "ghosts episode s6 episode 3 is actually episode 1"). That copy,
    Amazon's own at 9 Mbps, is the better of the two: it becomes episode 1, and the one there till now (a 0.4 GB re-encode) goes to Grifflix
    Originals, ready to delete; episode 1 keeps its date added. True when done, or when there's nothing to do."""
    d_ = '/Volumes/G-Drive/Grifflix/TV/Ghosts (2021)/Season 06'
    p3, p1 = os.path.join(d_, 'Ghosts US S06E03.mp4'), os.path.join(d_, 'Ghosts (2021) S06E01.mp4')
    if not os.path.isdir(d_):
        return False   # (the drive not there: tried again next time)
    if not os.path.exists(p3):
        return True
    if watching():
        return False
    keep = '/Volumes/G-Drive/Grifflix/Grifflix Originals/TV/Ghosts (2021)/Season 06/Ghosts (2021) S06E01 (the smaller copy, replaced).mp4'
    try:
        if os.path.getsize(p3) != 1562120614 or not os.path.exists(p1) or os.path.getsize(p1) != 387520325:
            log('Ghosts S06E03 (really episode 1): not the files looked at, changed since: left as they are')
            return True
        e1 = call('GET', '/Users/%s/Items/%s' % (s['jf_user_id'], '2c3d48193d7f9f98872c13dfdfb1599e')) or {}
        if g(e1, 'DateCreated'):
            st.setdefault('dates', {})['id:2c3d48193d7f9f98872c13dfdfb1599e'] = {'added': g(e1, 'DateCreated'), 'name': 'Ghosts S06E01', 'at': int(time.time())}
        os.makedirs(os.path.dirname(keep), exist_ok=True)
        shutil.move(p1, keep)
        try:
            os.replace(p3, p1)
        except OSError:
            shutil.move(keep, p1)   # (episode 1 put back as it was)
            raise
    except Exception as e:
        log('Ghosts S06E03 (really episode 1): couldn’t put it right: %s' % str(e)[:200])
        return False
    try:
        call('POST', '/Library/Media/Updated', {'Updates': [{'Path': p3, 'UpdateType': 'Deleted'}, {'Path': p1, 'UpdateType': 'Modified'}]})
    except Exception:
        pass
    log('Ghosts S06E03 as it came is episode 1 (Halloween 6: The Mirror, part 1), on John’s word: Amazon’s copy of it (1.6 GB) is episode 1 '
        'now, the smaller copy there before put in Grifflix Originals, ready to delete; episode 3 (Died Hard: A Ghosts Christmas, part 1) '
        'still to come')
    try:
        with open(os.path.join(HOME, 'record.jsonl'), 'a', encoding='utf-8') as f_:
            f_.write(json.dumps({'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'what': 'episode renumbered', 'film': 'Ghosts S06E03 → S06E01',
                                 'from': p3, 'to': p1, 'replaced_kept_at': keep}, ensure_ascii=False) + '\n')
    except Exception:
        pass
    return True


if CMD == 'go' and not st.get('ghosts_e1_1215') and ghosts_s6e1(st):
    st['ghosts_e1_1215'] = int(time.time())
    save_state(st)
# (and Ghosts S06E04 made again in English from its original, kept: an American series, heard in Portuguese, the guess when its series'
# country wasn't known. John's answer for it, as he'd give it on the admin page)
if CMD == 'go' and not st.get('ghosts_e4_1215'):
    try:
        P_ = load_json(PRIO) or {}
        if (st.get('ask') or {}).get('78e5ecd360b4feba3a0779dac3ea2618') and not (P_.get('langs') or {}).get('78e5ecd360b4feba3a0779dac3ea2618'):
            P_.setdefault('langs', {})['78e5ecd360b4feba3a0779dac3ea2618'] = 'English'
            with open(PRIO + '.tmp', 'w') as f_:
                json.dump(P_, f_)
            os.replace(PRIO + '.tmp', PRIO)
            log('Ghosts S06E04: to be made again in English, its own language, from its original kept')
        st['ghosts_e4_1215'] = int(time.time())
        save_state(st)
    except Exception as e:
        log('Ghosts S06E04: %s' % str(e)[:200])


def hw_test():
    """Whether this Mac's own video chip makes HEVC through this ffmpeg: 'q' (at a quality), 'b' (at a set rate only), or '' (not at all:
    the slow careful encoder, as before). Tried once on a second of test picture, not taken on trust (28 Nov 2026)."""
    if sys.platform != 'darwin':
        return ''
    for kind, a in (('q', ['-q:v', str(VT_Q)]), ('b', ['-b:v', '2000k'])):
        try:
            r = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=25', '-t', '1',
                                '-c:v', 'hevc_videotoolbox'] + a + ['-allow_sw', '1', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
            if r.returncode == 0:
                return kind
        except Exception:
            pass
    return ''



def hw_args(cmd, q=None):
    """A plan's slow careful encoder swapped for this Mac's video chip (as the gateway's vt_args does for John's Mac): at a quality when
    making a film smaller, else at the plan's own rate; everything else (soundtracks, subtitles, size) as planned."""
    out, i, rate = [], 0, None
    if '-maxrate' in cmd:
        rate = cmd[cmd.index('-maxrate') + 1]
    while i < len(cmd):
        a = cmd[i]
        if a in ('-preset', '-crf', '-level'):
            i += 2
            continue
        if a == '-c:v' and i + 1 < len(cmd) and cmd[i + 1] in ('libx264', 'libx265'):
            out += ['-c:v', 'hevc_videotoolbox' if cmd[i + 1] == 'libx265' else 'h264_videotoolbox'] + (['-q:v', str(q)] if q else ['-b:v', rate or '6000k']) + ['-allow_sw', '1']
            i += 2
            continue
        out.append(a)
        i += 1
    return out


HWENC = hw_test() if SPLIT else ''
def leftovers():
    """Half-made files an earlier version left inside the libraries (it made them beside the film): removed, so they
    don't show as films. Only files named *.grifflix-converting.*, which nothing else makes."""
    n = 0
    for root in [l for vf_ in call('GET', '/Library/VirtualFolders') or [] for l in g(vf_, 'Locations', [])]:
        for d, _, files in os.walk(root):
            for f in files:
                if '.grifflix-converting.' in f:
                    try:
                        os.remove(os.path.join(d, f))
                        n += 1
                    except OSError:
                        pass
    # (and those left in Grifflix Converting by a converting stopped part way (Romeo and Juliet's, 6 GB, from 12 Nov; Rozmarné léto's, 23 Nov),
    # a day old and no film from John's Mac on its way into them: John, 24 Nov 2026, La Bola Negra couldn't be copied over one of them)
    try:
        live = set()
        for j in (json.load(open(os.path.join(HOME, 'convert-jobs.json'))) or {}).values():
            if not j.get('ended') and (j.get('plan') or {}).get('tmp'):
                live.update((j['plan']['tmp'], j['plan']['tmp'] + '.uploading'))
    except (OSError, ValueError, AttributeError):
        live = None   # (not known: nothing cleared)
    gone = []
    for root in set(os.path.join(os.path.dirname(r.rstrip('/')), 'Grifflix Converting') for vf_ in call('GET', '/Library/VirtualFolders') or [] for r in g(vf_, 'Locations', [])):
        if live is None or not os.path.isdir(root):
            continue
        for f in os.listdir(root):
            fp = os.path.join(root, f)
            try:
                if '.grifflix-converting.' in f and fp not in live and time.time() - os.path.getmtime(fp) > 86400 and os.path.isfile(fp):
                    sz = os.path.getsize(fp)
                    os.remove(fp)
                    gone.append('%s (%.1f GB)' % (f, sz / 1e9))
            except OSError:
                pass
    if gone:
        log('half-made files from before cleared from Grifflix Converting: ' + ', '.join(gone))
    if n:
        log('%d half-made file%s from before taken out of the libraries' % (n, '' if n == 1 else 's'))
        try:
            if not any(g(t, 'Key') == 'RefreshLibrary' and g(t, 'State') == 'Running' for t in call('GET', '/ScheduledTasks') or []):   # (not one under way cancelled and begun again: 18 Nov 2026)
                call('POST', '/Library/Refresh')   # (Jellyfin looks again, so they go from Grifflix too)
        except Exception:
            pass
RESCUE = os.path.join(HOME, 'originals-rescue.json')   # (each original in Grifflix Originals looked at, and what came of it)
RESCUE_V = 3   # (2: an episode matched by its name or SxxEyy, in a folder of several: Scenes from a Marriage's, Dekalog's sixth; 3: a
# folder found whatever its accents (Fårö Document's); and the soundtracks compared)
RESCUE_MORE = [False, 0]   # (cut short by someone watching: carried on between films; when last tried)
VIDX = ('.mkv', '.mp4', '.m4v', '.avi', '.mov', '.ts', '.m2ts', '.wmv', '.mpg', '.mpeg', '.webm', '.vob')


def rescue_originals():
    """The originals kept in Grifflix Originals: each one's picture subtitles saved beside its film now (save_pics: either way, and a track
    with nothing in it passed over), and the original deleted once nothing in it would be lost (John, 25 Nov 2026: "go with your
    recommendation": the subtitles rescued first, then the originals deleted). Kept: one whose soundtrack's language John's still to check
    (the admin page asks), one whose film can't be found, and one with a subtitle that still won't come out, said why. Each looked at once
    (again only if it changes, or this is made better); not while someone's watching (the whole file's read, from the G-Drive)."""
    RESCUE_MORE[:] = [False, time.time()]
    if s.get('keep_originals'):   # (John's setting to keep them all)
        return
    R = load_json(RESCUE) or {}
    asked = set(os.path.realpath(x.get('kept')) for x in (st.get('ask') or {}).values() if x.get('kept'))
    hist = []
    try:
        for l_ in open(os.path.join(HOME, 'convert-history.jsonl'), encoding='utf-8'):
            try:
                hist.append(json.loads(l_))
            except ValueError:
                pass
    except OSError:
        pass
    kept_by = {}   # (an original's path: the film made from it, as the converter recorded it)
    for x in hist:
        if x.get('kept'):
            kept_by[os.path.realpath(x['kept'])] = (x.get('id'), x)
    for iid, x in (st.get('done') or {}).items():
        if x.get('kept'):
            kept_by[os.path.realpath(x['kept'])] = (iid, x)
    then = {os.path.normcase(x['from']): x['to'] for x in hist if x.get('from') and x.get('to') and x['from'] != x['to']}
    roots = []
    for vf_ in call('GET', '/Library/VirtualFolders') or []:
        for r in g(vf_, 'Locations', []):
            roots.append((r.rstrip('/'), os.path.join(os.path.dirname(r.rstrip('/')), 'Grifflix Originals', os.path.basename(r.rstrip('/')))))
    freed, gone, said = 0, 0, []
    refresh = False
    for lib, oroot in roots:
        if not os.path.isdir(oroot):
            continue
        for d, _, fs in sorted(os.walk(oroot)):
            for f in sorted(fs):
                if f.startswith('.') or os.path.splitext(f)[1].lower() not in VIDX:
                    continue
                fp = os.path.realpath(os.path.join(d, f))
                try:
                    sz = os.path.getsize(fp)
                except OSError:
                    continue
                r0 = R.get(fp) or {}
                if r0.get('v') == RESCUE_V and r0.get('s') == sz:
                    continue
                if watching():
                    RESCUE_MORE[0] = True
                    log('saving subtitles from the kept originals: someone is watching, carried on later')
                    save_rescue(R, freed, gone, said)
                    return
                iid, rec = kept_by.get(fp, (None, None))
                name = (rec or {}).get('name') or os.path.splitext(f)[0]
                rec_ = {'s': sz, 'v': RESCUE_V, 'at': int(time.time()), 'name': name}
                if fp in asked:
                    R[fp] = dict(rec_, kept='its soundtrack’s language is for you to check (the admin page asks)')
                    said.append('%s: kept, its soundtrack’s language for you to check' % name)
                    continue
                film = (rec or {}).get('to')
                for _ in range(6):   # (made again since: followed to where it is now)
                    if not film or os.path.exists(film):
                        break
                    film = then.get(os.path.normcase(film))
                if not film or not os.path.exists(film):   # (not the converter's (gdrive.py keeps a replaced copy): the film in its folder)
                    fd_ = os.path.join(lib, os.path.relpath(d, oroot))
                    if not os.path.isdir(fd_):   # (the film's folder renamed since, with its accents: Faro Document (1970), Fårö Document (1970))
                        import unicodedata
                        fold_ = lambda n: ''.join(c for c in unicodedata.normalize('NFKD', n) if not unicodedata.combining(c)).casefold()
                        try:
                            fd_ = next((os.path.join(os.path.dirname(fd_), y) for y in os.listdir(os.path.dirname(fd_)) if fold_(y) == fold_(os.path.basename(fd_))), fd_)
                        except OSError:
                            pass
                    try:
                        vs_ = [os.path.join(fd_, y) for y in os.listdir(fd_) if not y.startswith('.') and os.path.splitext(y)[1].lower() in VIDX
                               and os.path.getsize(os.path.join(fd_, y)) > 3e8]
                    except OSError:
                        vs_ = []
                    # (in a folder of several (a series' season): the one of the same name, else the same episode, S01E06)
                    same_ = [v for v in vs_ if os.path.splitext(os.path.basename(v))[0].lower() == os.path.splitext(f)[0].lower()]
                    ep_ = re.search(r'(?i)s\d{1,2}e\d{1,3}', f)
                    if not same_ and ep_:
                        same_ = [v for v in vs_ if ep_.group(0).lower() in os.path.basename(v).lower()]
                    film = same_[0] if len(same_) == 1 else vs_[0] if len(vs_) == 1 else None
                if not film:
                    R[fp] = dict(rec_, kept='its film couldn’t be found')
                    said.append('%s: kept, its film couldn’t be found' % name)
                    continue
                now('tidying', name=name, why='saving the subtitles in %s’s kept original, before it’s deleted' % name)
                info = probe(ffprobe, fp)
                pics = [x for x in info.get('streams') or [] if x.get('codec_type') == 'subtitle' and x.get('codec_name') in PICS]
                have = set()
                for y in os.listdir(os.path.dirname(film)):
                    if y.lower().endswith(('.sup', '.mks')):
                        try:
                            have.add(os.path.getsize(os.path.join(os.path.dirname(film), y)))
                        except OSError:
                            pass
                saved, failed, empty, same = save_pics(ffmpeg, ffprobe, fp, os.path.splitext(film)[0], pics, have) if pics else ([], [], [], 0)
                if saved:
                    note_pics(iid, name, (rec or {}).get('year'), film, saved)
                    refresh = True
                # (and a soundtrack in a language the film no longer has, only in the original, kept with it, unless John chose the language:
                # One Wonderful Sunday's original went, its second soundtrack with it: 26 Nov 2026)
                aud_ = lambda inf: set((lang(x) or 'und') for x in inf.get('streams') or [] if x.get('codec_type') == 'audio' and not commentary(x))
                only_ = sorted(aud_(info) - aud_(probe(ffprobe, film)) - {'und'})
                if only_ and not (iid and chosen_lang(iid)):
                    why_ = 'its %s soundtrack is only in the original' % ' and '.join(NAMES.get(x, x) for x in only_)
                    R[fp] = dict(rec_, kept=why_, saved=len(saved))
                    said.append('%s: kept, %s' % (name, why_))
                    log('  %s: its original kept: %s' % (name, why_))
                    continue
                if failed:
                    why_ = '; '.join('%s: %s' % (lang_name(x), w) for x, w in failed)[:300]
                    R[fp] = dict(rec_, kept='a subtitle still won’t come out (%s)' % why_, saved=len(saved))
                    said.append('%s: kept, a subtitle still won’t come out (%s)' % (name, why_))
                    log('  %s: its original kept: a subtitle still won’t come out (%s)' % (name, why_))
                    continue
                try:
                    os.remove(fp)
                except OSError as e:
                    R[fp] = dict(rec_, kept='couldn’t be deleted (%s)' % str(e)[:80])
                    continue
                freed += sz
                gone += 1
                dd = d
                while os.path.realpath(dd) != os.path.realpath(oroot) and os.path.isdir(dd) and not [y for y in os.listdir(dd) if not y.startswith('.')]:
                    shutil.rmtree(dd, ignore_errors=True)
                    dd = os.path.dirname(dd)
                if iid and os.path.realpath(((st.get('done') or {}).get(iid) or {}).get('kept') or '') == fp:
                    st['done'][iid]['kept'] = None
                    save_state(st)
                R[fp] = dict(rec_, gone=True, saved=len(saved), same=same, empty=len(empty))
                log('  %s: its original deleted, nothing lost (%d picture subtitle%s saved beside it now, %d saved before, %d with nothing in it)' % (
                    name, len(saved), '' if len(saved) == 1 else 's', same, len(empty)))
    save_rescue(R, freed, gone, said)
    if refresh:   # (the media server looks again, so the subtitles saved beside the films are offered)
        try:
            if not any(g(t, 'Key') == 'RefreshLibrary' and g(t, 'State') == 'Running' for t in call('GET', '/ScheduledTasks') or []):
                call('POST', '/Library/Refresh')
        except Exception:
            pass


def save_rescue(R, freed, gone, said):
    try:
        json.dump(R, open(RESCUE + '.tmp', 'w'), indent=1, ensure_ascii=False)
        os.replace(RESCUE + '.tmp', RESCUE)
    except OSError:
        pass
    if gone or said:
        log('kept originals: %d deleted (%.1f GB freed), their subtitles saved first%s' % (gone, freed / 1e9, ('; ' + '; '.join(said)) if said else ''))


NEWF = os.path.join(HOME, 'convert-new.json')   # (films gdrive.py has just brought in, by their path)
PEEKED = set()


def peek_new():
    """While a film is being made: films just brought in, once the media server has them, pinned to go next and shown at the top of
    what's next on the admin page (John, 15 Nov 2026: "ghosts downloaded but still not showing up for repackaging")."""
    try:
        new = json.load(open(NEWF))
    except (OSError, ValueError):
        return
    want = set(x['path'] for x in new or []) - PEEKED
    if not want:
        return
    try:
        found = [i for i in fresh(gather(), st) if i['path'] in want and i['id'] not in st['done'] and i['id'] not in st['failed']]
    except Exception:
        return
    if not found:
        return
    PEEKED.update(i['path'] for i in found)
    try:
        p = json.load(open(PRIO))
    except (OSError, ValueError):
        p = {}
    ids = set(i['id'] for i in found)
    p['pins'] = [{'id': i['id'], 'name': i['name']} for i in found] + [x for x in (p.get('pins') or []) if x.get('id') not in ids]
    tmp = PRIO + '.tmp'
    json.dump(p, open(tmp, 'w'))
    os.replace(tmp, PRIO)
    nx = RUN.get('next') or []
    RUN['next'] = nx[:1] + [{'id': i['id'], 'name': i['name'], 'why': 'just brought in: next', 'gb': i['gb'], 'mins': i['mins'], 'mode': i.get('mode')} for i in found] + [x for x in nx[1:] if x['id'] not in ids]
    log('  just brought in: %s, next after this one' % ', '.join(i['name'] for i in found))
    return found


def done_new(path):
    try:
        json.dump([x for x in json.load(open(NEWF)) if x.get('path') != path], open(NEWF, 'w'))
    except (OSError, ValueError):
        pass


def brought_in(rest):
    """Films just fetched from TorBox or Google Drive: to the top, next, as soon as the media server has them (John, 15 Nov 2026, "the mkv
    films should immediately be put to the top of the list for repackaging"). Pinned, so the admin page shows them as next too."""
    try:
        new = json.load(open(NEWF))
    except (OSError, ValueError):
        return rest
    if not new:
        return rest
    want = set(x['path'] for x in new)
    try:
        found = [i for i in fresh(gather(), st) if i['path'] in want and i['id'] not in st['done'] and i['id'] not in st['failed']]
    except Exception as e:
        log('  couldn’t look for the films just brought in:', e)
        return rest
    if found:
        try:
            p = json.load(open(PRIO))
        except (OSError, ValueError):
            p = {}
        pins = [x for x in (p.get('pins') or []) if x.get('id') not in set(i['id'] for i in found)]
        p['pins'] = [{'id': i['id'], 'name': i['name']} for i in found] + pins
        tmp = PRIO + '.tmp'
        json.dump(p, open(tmp, 'w'))
        os.replace(tmp, PRIO)
        have = set(x['id'] for x in rest)
        rest = [dict(i, urgent=True, fetched=True) for i in found if i['id'] not in have] + rest
        log('%d just brought in: next (%s)' % (len(found), ', '.join(i['name'] for i in found)))
    got = set(i['path'] for i in found)
    keep = [x for x in new if x['path'] not in got and time.time() - x.get('at', 0) < 86400 and os.path.exists(x['path'])]   # (not yet in the media server: looked for again)
    try:
        json.dump(keep, open(NEWF, 'w'))
    except OSError:
        pass
    return rest


def orphans():
    """ffmpegs left by a converter that was stopped part way (frozen ones too): stopped, so the film isn't made twice at once."""
    try:
        ps = subprocess.run(['ps', '-axo', 'pid=,command='], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=10).stdout
        for line in ps.splitlines():
            if 'ffmpeg' in line and '.grifflix-converting.' in line:
                pid = int(line.split()[0])
                for sg in (signal.SIGCONT, signal.SIGKILL):
                    os.kill(pid, sg)
                log('an ffmpeg left from before stopped (%d)' % pid)
    except Exception as e:
        log('couldn’t look for ffmpegs left from before:', e)


orphans()
leftovers()
try:
    asks_back()
except Exception as e:
    log('couldn’t find the lost languages to check again:', e)
try:
    extras_pics_back()
except Exception as e:
    log('couldn’t look for the extras’ picture subtitles:', e)
try:
    rescue_originals()
except Exception as e:
    log('couldn’t save the subtitles from the kept originals:', e)
log('starting: %d to convert' % len(items))
RUN['total'] = len(items)
follow_up(st)
rest, n = redos(), -1
REGATHER = [time.time()]
rest += [i for i in items if i['id'] not in set(x['id'] for x in rest)]   # (a film both made again and planned: once)
looked = time.time()
while rest:
    if time.time() - looked > 1800:   # (every half hour, a look for films brought in since: they go to the top, not to the end of the queue)
        looked = time.time()
        try:
            have = set(x['id'] for x in rest)
            add = [i for i in fresh(gather(), st) if i.get('new') and i['id'] not in have and i['id'] not in st['done'] and i['id'] not in st['failed']]
            if add:
                log('%d just brought in: to the top of the queue' % len(add))
                rest = add + rest
                RUN['total'] = RUN.get('total', 0) + len(add)
        except Exception as e:
            log('  couldn’t look for new films:', e)   # (the order looked at again before each film: a film John pins goes next, without starting anything again)
    if RESCUE_MORE[0] and time.time() - RESCUE_MORE[1] > 1800:   # (the kept originals' subtitles, carried on once nobody's watching)
        try:
            rescue_originals()
        except Exception as e:
            log('couldn’t save the subtitles from the kept originals:', e)
    have = set(x['id'] for x in rest)
    rest = [x for x in redos() if x['id'] not in have] + rest   # (John's language changes first: minutes each)
    merge_ext()
    rest = [x for x in rest if not ((st['done'].get(x['id']) or {}).get('at', 0) > RUN['started'])]   # (one John's Mac has just made: not made again here)
    rest = brought_in(rest)   # (one being converted on John's Mac stays in the list, passed over while his Mac is at it: below)
    try:   # (pins for films already done, or given up, taken off: they read as next, and the converter seemed to ignore them)
        for x in prio()['pins']:
            if x.get('force') and x.get('at', 0) > max((st['done'].get(x['id']) or {}).get('at', 0), (st['failed'].get(x['id']) or {}).get('at', 0)):
                continue   # (one John chose from the largest, to make smaller: wanted, even if done once before)
            if x['id'] in st['done'] or x['id'] in st['failed']:
                unpin(x['id'])
    except Exception:
        pass
    try:
        have = set(x['id'] for x in rest)
        rest = rest + chosen(st, have)
    except Exception as e:
        log('  couldn’t add the films chosen to make smaller:', e)
    rest = ordered(rest)
    rest = [x for x in rest if x.get('redo')] + [x for x in rest if not x.get('redo')]
    try:   # (a newer version put here by Update everything: taken up now, between films)
        if os.path.getmtime(os.path.abspath(__file__)) != MINE:
            log('a newer version of the converter: starting it')
            sys.stdout.flush()
            os.execv(sys.executable, [sys.executable, os.path.abspath(__file__)] + sys.argv[1:])
    except OSError as e:
        log('couldn’t start the newer version:', e)
    # (everything on the one queue, which John's Mac works through; the Mac mini itself takes a simple repackaging from it only while his Mac
    # is off and nothing is playing, and a language he put right whenever his Mac isn't converting: John, 25 Nov 2026, "Queue everything for
    # my mac and let me choose when and where to run things" ... "the only time the mac mini should then pick up jobs is if my mac is off, and
    # then it should only be simple repackaging jobs while nothing is playing")
    try:
        to_mac([x for x in rest if not job_claimed(x['id'])])
    except Exception as e:
        log('  couldn’t put films on the queue:', e)
    live_ = [x for x in rest if x['id'] not in HELD or x.get('redo') or job_claimed(x['id'])]   # (those held off the queue not counted as left)
    RUN['left'] = {'remux': sum(1 for x in live_ if x.get('mode') == 'remux'), 'convert': sum(1 for x in live_ if x.get('mode') != 'remux')}
    RUN['held'] = [dict(v, id=k) for k, v in HELD.items() if k in set(x['id'] for x in rest)][:10]
    RUN['mkv'] = len(mkv_left(rest)) if SPLIT else 0   # (the MKVs the Mac mini repackages first, for the admin page)
    redo_ = [x for x in rest if x.get('redo') and not job_claimed(x['id'])]
    wait_ = mini_wait(bool(redo_))
    it = None if wait_ else (redo_[0] if redo_ else mini_pick(rest))
    if not it:
        RUN['next'] = [{'id': x['id'], 'name': x['name'], 'why': x['why'], 'gb': x['gb'], 'mins': x['mins'], 'mode': x.get('mode')}
                       for x in [mini_pick(rest)] if x]   # (what the Mac mini would take next, for the admin page)
        now('waiting', why=wait_ or ('nothing left to convert' if not live_ else 'nothing on the queue it can do now: your Mac is at the rest' if SPLIT else 'nothing on the queue is a simple repackaging it can do: the rest are for your Mac'))
        if time.time() - REGATHER[0] > 1800:   # (a whole look again every half hour: films come in, and those repackaged may need converting)
            REGATHER[0] = time.time()
            try:
                have = set(x['id'] for x in rest)
                more = [i for i in fresh(gather(), st) if i['id'] not in have and i['id'] not in st['done'] and i['id'] not in st['failed']]
                if more:
                    log('%d more to do' % len(more))
                    rest = rest + more
                    RUN['total'] = RUN.get('total', 0) + len(more)
            except Exception as e:
                log('  couldn’t look for more to do:', e)
        time.sleep(90)
        continue
    rest.remove(it)
    n += 1
    RUN['n'] = n
    RUN['next'] = [{'id': it['id'], 'name': it['name'], 'why': it['why'], 'gb': it['gb'], 'mins': it['mins'], 'mode': it.get('mode')}]
    if not os.path.exists(it['path']):   # (renamed or deleted since it was listed: looked at again under its new name later)
        log('  %s isn’t where it was (renamed or deleted): skipped for now' % it['name'])
        continue
    if not it.get('redo'):
        queue_take(it['id'])   # (off the queue while the Mac mini makes it: John's Mac doesn't take it too)
    try:
        try:
            convert(it, ffmpeg, ffprobe, st)
        except MacBusy:
            log('  stopped and cleared: your Mac is converting. %s is back at the top of the queue' % it['name'])
            rest.insert(0, it)
            if not it.get('redo'):
                queue_back(it)
            continue
        if it.get('redo'):   # (made again in John's language: the flag down)
            st['ask'].pop(it['id'], None)
            save_state(st)
        if it.get('english'):
            st.setdefault('english_done', {})[it['id']] = int(time.time())
            save_state(st)
            try:   # (in the record of every change: John, 22 Nov 2026, "keep a log of everything")
                with open(os.path.join(HOME, 'record.jsonl'), 'a', encoding='utf-8') as f_:
                    f_.write(json.dumps({'at': time.strftime('%Y-%m-%d %H:%M:%S'), 'what': 'made English first', 'film': it['name'], 'id': it['id'],
                                         'path': it['path'], 'why': it.get('why')}, ensure_ascii=False) + '\n')
            except Exception:
                pass
    except OSError as e:   # (one film's file trouble isn't the converter's end: it stopped, and every film after it waited: 9 Dec 2026)
        log('  FAILED', it['name'], e)
        st['failed'][it['id']] = {'name': it['name'], 'why': str(e)[:300], 'path': it['path'], 'at': int(time.time())}
        save_state(st)
    except RuntimeError as e:
        if MOVED in str(e):
            log('  %s: %s' % (it['name'], MOVED))
        elif CUT in str(e):   # (cut off: neither repackaged nor converted, here or on John's Mac; not tried again)
            log('  %s: %s' % (it['name'], e))
            st['failed'][it['id']] = {'name': it['name'], 'why': str(e)[:300], 'path': it['path'], 'at': int(time.time()), 'cut': True}
            save_state(st)
        elif it.get('mode') == 'remux' and 'skipped by John' not in str(e):   # (a picture an MP4 can't hold as it is: converted instead, in its turn, not given up on)
            log('  couldn’t repackage', it['name'], '(%s): it will be converted instead' % str(e)[:160])
            try:   # (kept: Tongues Untied, Gladiator II and The Mosquito Coast were repackaged and failed again after every restart, and a
                # paused one held the converter on its old version all night: 7-9 Dec 2026)
                s_ = os.stat(it['path'])
                st.setdefault('noremux', {})[it['path']] = {'name': it['name'], 'why': str(e)[:200], 'size': s_.st_size, 'mtime': int(s_.st_mtime),
                                                            'at': int(time.time())}
                save_state(st)
            except OSError:
                pass
            it['mode'] = 'convert'
            it['why'] = 'format (couldn’t be repackaged as it is)'
            rest.append(it)
        else:
            log('  FAILED', it['name'], e)
            st['failed'][it['id']] = {'name': it['name'], 'why': str(e)[:300], 'path': it['path'], 'at': int(time.time())}
            save_state(st)
    unpin(it['id'])   # (done, or failed: off John's list)
    for _ in range(9):   # (each film's follow-up straight away, once Jellyfin has the new file: its date added, collections, lists)
        if not st['remap']:
            break
        time.sleep(10)
        follow_up(st)
    if not rest:   # (the queue done: a look again, as the films just repackaged may still need converting, now as MP4s, under their new ids)
        for _ in range(9):
            if not st['remap']:
                break
            time.sleep(20)
            follow_up(st)
        time.sleep(60)
        more = [i for i in fresh(gather(), st) if i['id'] not in st['done'] and i['id'] not in st['failed'] and i['id'] != it['id']]
        if more:
            log('%d more to do (films repackaged that also need converting, or new ones)' % len(more))
            rest = more
            RUN['total'] = n + 1 + len(more)
RUN['n'] = n + 1
now('finished')
time.sleep(30)
follow_up(st)
log('all done')
