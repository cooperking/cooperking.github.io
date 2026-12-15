#!/usr/bin/env python3
"""A check of the Library's "picture worth" rating against what films really look like in the dark (John, 10 Dec 2026: "Considering
how many mistakes have been made in assessing and converting can you carefully assess whether your rating for the picture quality is
truly right"). Run once, by the gateway, only while nobody is watching. It only reads films: nothing in the library is changed; its own
working files are in ~/Grifflix/qc-tmp and deleted as it goes.

  A. Formats: two dark stretches of three films whose copies are near the disc's own (The Long Farewell and The Burmese Harp, Blu-ray
     copies at about 30 Mbps; Cat People, 10-bit), made again at several qualities with x264 (as most downloads are made), x265 8-bit
     and 10-bit, and this Mac's video chip (HEVC and H.264, as Grifflix made films smaller): each compared with its source, the shadows
     brought up four times (SSIM, and blockdetect for blocks): how many Mbps each format needs for the same picture in the dark.
  B. Films: a sample of 72 of the library's own films, across the rating and the formats: how blocky their six darkest scenes are,
     the shadows brought up four times, in the middle of the picture (so black bars don't count); and a still from the middle of each of
     its three darkest scenes (768 x 432 of its own pixels, shadows brought up three times, PNG), kept in ~/Grifflix/qc-frames/<id>.json,
     to be looked at: blockdetect can't be compared between formats (tried, 10 Dec 2026: x265 10-bit read 1.09 at every quality, while
     its SSIM went from 0.88 to 0.95), so the films' darkest pictures are looked at themselves.
  C. Night scenes chosen better, and measures that need no original (10 Dec 2026, John: "we know obsession is very poor at night, and
     it's surprising how far down the list it is ... it's impossible to get the time to check by eye. So we need to find a way"). B's
     "darkest scenes" turned out mostly to be fades to black, titles on black and flares (Killers of the Flower Moon's title, The Burmese
     Harp's black, Stars at Noon's headlights), so its stills and blocks said little. Now a night scene is one whose middle averages 24-60
     (of 16-235), with something in it (its brightest tenth at least 10 above its darkest) and nothing bright (its brightest tenth no
     more than 110): eight of them, 90 seconds apart, and in each only the frames that are themselves like that count. In them: how
     blocky the shadows are, brought up four times (blockdetect); how much fine detail is left in them, how much is wiped flat, how much
     lies in 8 x 8 squares of one value, and how many one-step contours (banding); and a still of three of them, at a typical frame.
     The same for the copies of A, two night scenes of each source made again in each format and quality, with a still of each
     (~/Grifflix/qc-frames/ladder-<id>.json): what each quality of each format looks like, to judge the films' stills against.
     Whichever measure agrees with the stills, and with A's comparisons with the originals, can then be run on every film.

Results kept in ~/Grifflix/quality-check.json as it goes; it carries on where it stopped if it's started again."""
import base64, json, os, re, shutil, subprocess, sys, time
from array import array

HOME = os.environ.get('QC_HOME') or os.path.expanduser('~/Grifflix')   # (QC_*: for trying it out elsewhere)
OUT = os.path.join(HOME, 'quality-check.json')
TMP = os.path.join(HOME, 'qc-tmp')
FF = os.environ.get('QC_FF') or '/Applications/Jellyfin.app/Contents/MacOS/ffmpeg'
FP = os.environ.get('QC_FP') or '/Applications/Jellyfin.app/Contents/MacOS/ffprobe'
LIFT = "lutyuv=y='clip((val-16)*4+16,16,235)'"   # (as convert.py's dark check)
CROP = 'crop=trunc(iw*0.9/2)*2:trunc(ih*0.6/2)*2'
SOURCES = ['a3286484db7f8b218cb7f25e1c2975a7', 'e211d1343c507720d4121f66c8428299', '2287532902047b02fec2bc22c1b4142f']
SAMPLE = [
    'bc4c85e57951e310f540e159063128a1', '20ce7a0bc613f7f6ca64a8a54d7bc71e', '585f3d5cf94f9f2c3359fe27781c5257', 'd38e5a212fa494443c8d01a48e5db293',
    '3601a66792c09244702a6614ec5c9ddd', '57639f31dbedfa64fb3c8600d6266308', '921ad1ab05747d4b5d0ff041b16693d5', '80a21f8c232f750c3ea4ce25e8fe21b7',
    '2351af86727436640bf5a179ee73baa2', 'c0d29ae30c5d5afd225c71a7ff63be71', '2765a677a7ee51eb66d0458c4971ca22', '9c84c44855be644249133854b71daea0',
    '8ae22a1c400be2ec9200460772f71800', 'ab11ef8f3d0c05ace0bcaf38c929d64d', 'e211d1343c507720d4121f66c8428299', '84132b3ca5323e2e00145d3767e7a403',
    '3f289b14eb163592b723b81bba35648f', 'e1cb1a9f6eb12a15c8d9f519802a0e11', '7544723f7042c91b83e3ea5b797cc34c', '99909cfc3934c33ceed2b0ca75afba83',
    '50c3e6929172f67137fb3f5ce061cb79', '3b92f1122075cd383df1a86420558457', 'be30fee0298ad04bfab64987382ec63d', 'eac85cce4b6157968f55ebf88287154c',
    '2f1eb9937f75f5d5c6fe7a13bdfec250', '66f9b8718faead9cff4c371e81ceb97a', 'cb5ec374eefa3323b2d106cc401c13ea', 'e5cc91288410cdc851ff3ce83696e318',
    '0353765cbff56c1569d54825479884a8', 'acc7daecec0a9aa5cd3342ed60f94d6a', '56ed19d2e82f4d14ad4c389dcfcc577f', '32ee2a08f18824acd3172fcd68d6c145',
    '04d7eae7d3e57c1cc572b6c3543c23c0', '6aae4313f84bc05c17e6cd8d35220958', 'dc07926671f05ba18a1017a36a033f31', '278cf9edd61a34d3aa31de594e29bd75',
    'fb6c23f99040d9dfbf72838ae33427b6', 'b54bff7526ed57ef7411e2569466cea9', 'f5d1b7cfd3376782d30e61534ec1f9da', '41ba70e741cc58f8c83096518021d4a1',
    'c6e20f0a0b9b9a36304b04c2d766a779', 'c70bf3aaddffced4875be8167bc72aab', '36159a27701c27bb7dd893d92006c035', '8859f3d278031aa2a8792bfc8f09caf6',
    '944c1c2a2d2b78f56fa064565b952b9e', 'f34e2b60efde7e4526edf82df4177d49', '447b2a98f13baff150a92ce5d3a72c60', 'f0e94313a6085744580c8d0020569d4d',
    '1f9d6d41b4abb459796a028e91207483', 'b0c8d8f00c6998add3ba6b703d7fb0b3', 'f0e570cb8a232c23946eac3dd8c9be18', '2272908cd0964f6d6bf1cd6f53ccdf7d',
    'e8e63777d10a32358162d2b98e295b6b', '7246cd0cbad5009ce5f915da90b2a91f', '0180fe4c9ca5c35892c614501fb103d3', '0c765fb2d94b53c1ec121ea95bdc0561',
    'fae07ea9e6cbec1b08ddd0c05073ce30', '3118813ebbf46614c65452ec59d14993', '45bc8db2de1392233b0930c685d7782c', '2fd71fa8e8e9d2edfc90d23834f9feda',
    'ab1c0add4875b301ce3385643005720c', 'c10586ec892a24b3a073f50352a4c46d', '770b44b7a01a3c8ab6d06535e3971cec', '58913cd9a8c45555874860c767debc23',
    'f7ea1778afb62223e80f8ebcbc1f3f3d', 'e667a32c657058367a8568d253ece8e4', '10a11e351b9d825584774c3e1a963d78', '91297eac5600f7edaa5219d05b7fbe39',
    '83b13f8b4523b6728ede203d51534d6a', '9a3d5e63c84da8b32ee5e49f1bd32ddc', '612c76951424cfbee45f00f3af642a6c', 'a7c05db2905a3385e295e0e93a1df56c']
# (each format at several qualities: x264 as downloads are mostly made; x265 8-bit and 10-bit; this Mac's video chip, as Grifflix used it,
# quality 60 among them)
ENCODERS = [('x264', c, ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', str(c), '-pix_fmt', 'yuv420p']) for c in (18, 21, 24, 27, 30)] + \
    [('x265', c, ['-c:v', 'libx265', '-preset', 'medium', '-crf', str(c), '-pix_fmt', 'yuv420p', '-x265-params', 'log-level=error']) for c in (20, 23, 26, 29, 32)] + \
    [('x265-10', c, ['-c:v', 'libx265', '-preset', 'medium', '-crf', str(c), '-pix_fmt', 'yuv420p10le', '-x265-params', 'log-level=error']) for c in (20, 23, 26, 29, 32)] + \
    [('vt-hevc', q, ['-c:v', 'hevc_videotoolbox', '-q:v', str(q), '-pix_fmt', 'yuv420p']) for q in (40, 50, 60, 70, 80)] + \
    [('vt-h264', q, ['-c:v', 'h264_videotoolbox', '-q:v', str(q), '-pix_fmt', 'yuv420p']) for q in (40, 50, 60, 70, 80)]


def log(*a):
    print(time.strftime('%Y-%m-%d %H:%M:%S'), *a, flush=True)


def load(p, d):
    try:
        return json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return d


R = load(OUT, {})
R.setdefault('started', int(time.time()))
R.setdefault('a', {})
R.setdefault('b', {})
R.setdefault('a2', {})
R.setdefault('b3', {})


def save():
    R['at'] = int(time.time())
    tmp = OUT + '.tmp'
    json.dump(R, open(tmp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    os.replace(tmp, OUT)


def wait_idle():
    """Nobody watching through Grifflix (the gateway's note, fresh every 10 seconds of a film): else waits."""
    said = False
    while True:
        if os.path.exists(os.path.join(HOME, 'quality-check.stop')):
            R['stopped'] = int(time.time())
            save()
            sys.exit(0)
        try:
            busy = time.time() - os.path.getmtime(os.path.join(HOME, 'watching')) < 75
        except OSError:
            busy = False
        if not busy:
            return
        if not said:
            log('someone is watching: waiting')
            said = True
        time.sleep(30)


def ff(args, timeout=3600):
    p = subprocess.run([FF, '-hide_banner', '-nostdin', '-nostats'] + args, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    return p.returncode, p.stderr


def duration(f):
    try:
        p = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        return float(p.stdout.strip())
    except (ValueError, subprocess.SubprocessError, OSError):
        return 0.0


def dark_scenes(src, dur, n=6):
    """As convert.py's: the n darkest keyframes that aren't black, a minute apart, between the first and last 3%."""
    rc, err = ff(['-v', 'info', '-skip_frame', 'nokey', '-i', src, '-map', '0:v:0', '-an', '-sn', '-dn',
                  '-vf', 'scale=320:-2,format=yuv420p,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], timeout=5400)
    seen, t_ = [], None
    for line in err.splitlines():
        m = re.search(r'pts_time:\s*([\d.]+)', line)
        if m:
            t_ = float(m.group(1))
            continue
        m = re.search(r'YAVG=([\d.]+)', line)
        if m and t_ is not None:
            seen.append((float(m.group(1)), t_))
            t_ = None
    pick = []
    for y, t in sorted(x for x in seen if dur * .03 < x[1] < dur * .97 - 10 and x[0] >= 20):
        if all(abs(t - t2) > 60 for _, t2 in pick):
            pick.append((y, t))
        if len(pick) >= n:
            break
    return pick


def blocks(f, t=None, secs=3):
    """How blocky (blockdetect's mean) a few seconds are, shadows brought up four times, the middle of the picture: at its own size,
    so the blocks line up with the grid they were made on."""
    a = (['-ss', '%.3f' % t, '-t', str(secs)] if t is not None else []) + ['-i', f, '-map', '0:v:0', '-an', '-sn', '-dn',
                                                                           '-vf', 'format=yuv420p,%s,%s,blockdetect' % (LIFT, CROP), '-f', 'null', '-']
    rc, err = ff(['-v', 'info'] + a, timeout=1800)
    m = re.findall(r'block mean: ([\d.]+)', err)
    return float(m[-1]) if m else None


def ssim(enc, ref):
    rc, err = ff(['-v', 'info', '-i', enc, '-i', ref, '-lavfi',
                  '[0:v]format=yuv420p,%s,%s[a];[1:v]format=yuv420p,%s,%s[b];[a][b]ssim' % (LIFT, CROP, LIFT, CROP), '-f', 'null', '-'])
    m = re.search(r'All:([\d.]+)', err)
    return float(m.group(1)) if m else None


def probe(f):
    try:
        p = subprocess.run([FP, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,pix_fmt', '-of', 'csv=p=0', f],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        w, h, pf = p.stdout.strip().split('\n')[0].split(',')[:3]
        return int(w), int(h), pf
    except (ValueError, subprocess.SubprocessError, OSError):
        return None


def frames8(f, t=None, secs=2.0, n=4):
    """n frames from t on: the middle of the picture (up to 1280 x 528, on the 16-pixel grid it was coded on), its brightness only, as
    8-bit (a 10-bit picture rounded to 8 here, not dithered, so its flat patches stay flat)."""
    pr = probe(f)
    if not pr:
        return None
    iw, ih, pf = pr
    ten = '10' in pf or '12' in pf
    cw = min(iw, 1280) // 16 * 16
    ch = min(int(ih * 0.6), 528) // 16 * 16
    ox, oy = (iw - cw) // 2 // 16 * 16, (ih - ch) // 2 // 16 * 16
    vf = 'crop=%d:%d:%d:%d,fps=%g,format=%s' % (cw, ch, ox, oy, n / float(secs), 'gray10le' if ten else 'gray')
    try:
        p = subprocess.run([FF, '-hide_banner', '-nostdin', '-v', 'error'] + (['-ss', '%.3f' % t] if t is not None else []) +
                           ['-i', f, '-t', str(secs), '-map', '0:v:0', '-an', '-sn', '-dn', '-vf', vf, '-f', 'rawvideo', 'pipe:1'],
                           capture_output=True, timeout=1800)
    except subprocess.SubprocessError:
        return None
    raw, fs = p.stdout, cw * ch * (2 if ten else 1)
    out = []
    for i in range(min(n, len(raw) // fs)):
        b = raw[i * fs:(i + 1) * fs]
        if ten:
            b = bytes(min(255, (v + 2) >> 2) for v in array('H', b))
        out.append(b)
    return (cw, ch, out) if out else None


def nr_stats(w, h, frames, lo=17, hi=60):
    """In the dark parts (8-bit 17-60): how much fine detail is left (grain, texture: each pixel against its four neighbours), the share
    wiped flat (equal to all four), the share of 8 x 8 squares all one value ('tiles_flat') or within one step ('tiles_near'), how sharp
    the steps on the coding grid are against those off it ('grid': 1, no block edges), and one-step contours between flat runs per
    thousand dark pixels ('band')."""
    nd = flat = det = 0
    tiles = flat_t = near_t = 0
    g_on = g_off = n_on = n_off = 0
    steps = 0
    for b in frames:
        for y in range(1, h - 1, 2):
            r0, r1, r2 = b[(y - 1) * w:y * w], b[y * w:(y + 1) * w], b[(y + 1) * w:(y + 2) * w]
            run, last, prev_run = 1, r1[0], 0
            for x in range(1, w - 1):
                v, u = r1[x], r1[x - 1]
                if lo <= v <= hi and lo <= u <= hi:
                    d = v - u if v > u else u - v
                    if x % 8 == 0:
                        g_on += d
                        n_on += 1
                    else:
                        g_off += d
                        n_off += 1
                if v == last:
                    run += 1
                else:
                    prev_run = run if (v - last == 1 or last - v == 1) and lo <= v <= hi else 0
                    run = 1
                    last = v
                if run == 4 and prev_run >= 4:
                    steps += 1
                if v < lo or v > hi:
                    continue
                b_, c_, d_ = r1[x + 1], r0[x], r2[x]
                dev = 4 * v - u - b_ - c_ - d_
                det += dev if dev > 0 else -dev
                nd += 1
                if u == v and b_ == v and c_ == v and d_ == v:
                    flat += 1
        for ty in range(0, h - 7, 8):
            rows_ = [b[(ty + k) * w:(ty + k + 1) * w] for k in range(8)]
            for tx in range(0, w - 7, 8):
                mn, mx, sm = 255, 0, 0
                for r in rows_:
                    seg = r[tx:tx + 8]
                    a1, a2 = min(seg), max(seg)
                    mn, mx = min(mn, a1), max(mx, a2)
                    sm += sum(seg)
                if lo <= sm / 64.0 <= hi:
                    tiles += 1
                    if mx == mn:
                        flat_t += 1
                    elif mx - mn <= 1:
                        near_t += 1
    if not nd:
        return {'dark': 0}
    return {'dark': round(nd / float(len(frames) * (w - 2) * (h // 2)), 3), 'flat': round(flat / float(nd), 4), 'detail': round(det / 4.0 / nd, 3),
            'tiles_flat': round(flat_t / float(tiles), 4) if tiles else None, 'tiles_near': round((flat_t + near_t) / float(tiles), 4) if tiles else None,
            'grid': round((g_on / float(n_on)) / (g_off / float(n_off)), 3) if n_on and n_off and g_off else None,
            'band': round(steps * 1000.0 / nd, 3)}


def nr(f, t=None, secs=2.0, n=4):
    r = frames8(f, t, secs, n)
    return nr_stats(*r) if r else None


def still(f, t, lift=3):
    """One frame at t: the middle 768 x 432 of its own pixels, the shadows brought up (PNG, base64)."""
    try:
        p = subprocess.run([FF, '-hide_banner', '-nostdin', '-v', 'error', '-ss', '%.3f' % t, '-i', f, '-map', '0:v:0', '-frames:v', '1',
                            '-vf', "format=yuv420p,lutyuv=y='clip((val-16)*%d+16,16,235)',crop=min(768\\,iw):min(432\\,ih)" % lift,
                            '-f', 'image2', '-c:v', 'png', 'pipe:1'], capture_output=True, timeout=600)
        if p.returncode == 0 and p.stdout:
            return base64.b64encode(p.stdout).decode('ascii')
    except subprocess.SubprocessError:
        pass
    return None


NIGHT = (24, 60, 10, 110)   # (a frame's middle: average from-to, its brightest tenth at least this above its darkest, and no more than)


def night(st):
    return st.get('YAVG') is not None and NIGHT[0] <= st['YAVG'] <= NIGHT[1] and st.get('YHIGH', 999) <= NIGHT[3] and \
        st.get('YHIGH', 0) - st.get('YLOW', 0) >= NIGHT[2]


def mid_crop(f):
    """The middle of the picture, 90% wide and 60% high (so black bars don't count), on the 16-pixel grid it was coded on."""
    pr = probe(f)
    if not pr:
        return 'crop=trunc(iw*0.9/16)*16:trunc(ih*0.6/16)*16:trunc(iw*0.05/16)*16:trunc(ih*0.2/16)*16'
    iw, ih, _ = pr
    cw, ch = int(iw * 0.9) // 16 * 16, int(ih * 0.6) // 16 * 16
    return 'crop=%d:%d:%d:%d' % (cw, ch, (iw - cw) // 2 // 16 * 16, (ih - ch) // 2 // 16 * 16)


def frame_meta(err):
    """Each frame's numbers from metadata=print: [(seconds, {key: value})]."""
    out, cur = [], None
    for line in err.splitlines():
        m = re.search(r'pts_time:\s*(-?[\d.]+)', line)
        if m:
            cur = (float(m.group(1)), {})
            out.append(cur)
            continue
        m = re.search(r'lavfi\.(?:signalstats\.)?(\w+)=(-?[\d.]+)', line)
        if m and cur is not None:
            cur[1][m.group(1)] = float(m.group(2))
    return out


def night_scenes(src, dur, n=8):
    """Its night scenes (as NIGHT, from its keyframes), the darkest first, 90 seconds apart, not in the first or last 5%."""
    rc, err = ff(['-v', 'info', '-skip_frame', 'nokey', '-i', src, '-map', '0:v:0', '-an', '-sn', '-dn',
                  '-vf', 'format=yuv420p,%s,scale=320:-2,signalstats,metadata=print' % mid_crop(src), '-f', 'null', '-'], timeout=5400)
    pick = []
    for t, st in sorted(frame_meta(err), key=lambda x: x[1].get('YAVG', 999)):
        if dur * .05 < t < dur * .95 - 10 and night(st) and all(abs(t - t2) > 90 for _, t2 in pick):
            pick.append((round(st['YAVG'], 1), round(t, 2)))
        if len(pick) >= n:
            break
    return pick


def night_blocks(f, t=None, secs=4.0):
    """How blocky a stretch is, in its night frames only (as NIGHT), the shadows brought up four times: [(seconds in, blocks)]."""
    rc, err = ff(['-v', 'info'] + (['-ss', '%.3f' % t] if t is not None else []) + ['-i', f, '-t', str(secs), '-map', '0:v:0', '-an', '-sn', '-dn',
                  '-vf', 'format=yuv420p,%s,signalstats,%s,blockdetect,metadata=print' % (mid_crop(f), LIFT), '-f', 'null', '-'], timeout=1800)
    fm = frame_meta(err)
    t0 = fm[0][0] if fm else 0
    return [(round(tt - t0, 3), st['block']) for tt, st in fm if 'block' in st and night(st)]


def summ(xs):
    xs = sorted(xs)
    if not xs:
        return None, None
    return round(xs[len(xs) // 2], 3), round(xs[int(len(xs) * .9)], 3)


def rows():
    c = load(os.path.join(HOME, 'library-cache.json'), {}).get('rows') or {}
    return {k: v for k, v in c.items()}


def cut_ref(sid, src, A):
    """Two 8-second stretches of its darkest scenes, joined: the reference, without loss (FFV1)."""
    ref = os.path.join(TMP, sid + '.ref.mkv')
    if os.path.exists(ref):
        return ref
    os.makedirs(TMP, exist_ok=True)
    sc = A.get('scenes') or dark_scenes(src, duration(src), 2)
    A['scenes'] = sc
    save()
    if not sc:
        A['err'] = 'no dark scenes found'
        A['done'] = True
        save()
        return None
    parts = []
    for i, (_, t) in enumerate(sc[:2]):
        p_ = os.path.join(TMP, '%s.p%d.mkv' % (sid, i))
        rc, err = ff(['-v', 'error', '-y', '-ss', '%.3f' % max(0, t - 2), '-t', '8', '-i', src, '-map', '0:v:0', '-an', '-sn', '-dn',
                      '-vf', 'format=yuv420p', '-c:v', 'ffv1', '-level', '3', p_])
        if rc == 0:
            parts.append(p_)
    lst = os.path.join(TMP, sid + '.txt')
    open(lst, 'w').write(''.join("file '%s'\n" % p_ for p_ in parts))
    rc, err = ff(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', ref])
    for p_ in parts + [lst]:
        try:
            os.remove(p_)
        except OSError:
            pass
    if rc or not os.path.exists(ref):
        A['err'] = 'its stretch couldn’t be cut: ' + err[-200:]
        A['done'] = True
        save()
        return None
    return ref


def part_a2(C):
    """Two night scenes of each source of A (as NIGHT), made again in each format and quality: its blocks in the night frames, the
    measures that need no original, SSIM against the source, and a still of each at the same frame, for judging the films' stills against."""
    for sid in SOURCES:
        e = C.get(sid) or {}
        src, row = e.get('p'), e.get('r') or {}
        A2 = R['a2'].setdefault(sid, {'name': row.get('n'), 'enc': {}})
        if A2.get('done') or not src or not os.path.exists(src):
            continue
        wait_idle()
        A2.setdefault('scenes', night_scenes(src, duration(src), 2))
        save()
        ref = cut_ref(sid + '.n', src, {'scenes': [(y, t + 2) for y, t in A2['scenes']]}) if A2['scenes'] else None   # (cut_ref starts 2 s before)
        if not ref:
            A2['done'] = True
            A2['err'] = 'no night scenes'
            save()
            continue
        secs = duration(ref) or 16.0
        if 'ts' not in A2:
            nb = night_blocks(ref, None, secs)
            A2['ref_block'] = summ([b for _, b in nb])
            first = [x for x in nb if 0.5 <= x[0] < 7.5]
            med = summ([b for _, b in first])[0]
            A2['ts'] = min(first, key=lambda x: abs(x[1] - med))[0] if first else 3.5
        fr_path = os.path.join(HOME, 'qc-frames', 'ladder-%s.json' % sid)
        os.makedirs(os.path.dirname(fr_path), exist_ok=True)
        L = load(fr_path, {'id': sid, 'name': row.get('n'), 'stills': {}})
        if 'ref' not in A2:
            A2['ref'] = nr(ref, None, secs, 8)
            L['stills']['source'] = still(ref, A2['ts'])
            json.dump(L, open(fr_path, 'w'))
            save()
        for name, q, args in ENCODERS:
            k = '%s %s' % (name, q)
            if k in A2['enc']:
                continue
            wait_idle()
            out = os.path.join(TMP, sid + '.enc.mp4')
            rc, err = ff(['-v', 'error', '-y', '-i', ref] + args + ['-an', out])
            if rc or not os.path.exists(out):
                A2['enc'][k] = {'err': err[-200:]}
                save()
                continue
            A2['enc'][k] = {'kbps': round(os.path.getsize(out) * 8 / secs / 1000), 'ssim': ssim(out, ref), 'nr': nr(out, None, secs, 8),
                            'block': summ([b for _, b in night_blocks(out, None, secs)])}
            L['stills'][k] = still(out, A2['ts'])
            json.dump(L, open(fr_path, 'w'))
            log(row.get('n'), 'again', k, A2['enc'][k])
            save()
            try:
                os.remove(out)
            except OSError:
                pass
        A2['done'] = True
        save()
        try:
            os.remove(ref)
        except OSError:
            pass


def part_b3(C):
    """The sample again, with its night scenes chosen as NIGHT: eight of them, in each the blocks of its night frames (the median, and the
    worst tenth), the measures that need no original, and a still of the three darkest at a typical frame."""
    first = ['f34e2b60efde7e4526edf82df4177d49', '3f289b14eb163592b723b81bba35648f', 'e211d1343c507720d4121f66c8428299', '3601a66792c09244702a6614ec5c9ddd']
    for fid in sorted(SAMPLE, key=lambda f: f not in first):   # (Obsession (2026), known to break up at night, and Marty Supreme first;
        old = R['b3'].get(fid) or {}                           # then two near the disc's own)
        if old.get('done') or old.get('err'):
            continue
        e = C.get(fid) or {}
        src, row = e.get('p'), e.get('r') or {}
        if not src or not os.path.exists(src):
            R['b3'][fid] = {'name': row.get('n'), 'err': 'not found'}
            save()
            continue
        wait_idle()
        B = R['b3'][fid] = {'name': row.get('n'), 'y': row.get('y'), 'row': {k: row.get(k) for k in ('v', 'b', 'w', 'h', 'vk', 'fps', 'mbps', 'c', 'gn')}}
        sc = night_scenes(src, duration(src), 8)
        out, stills = [], []
        for i, (y, t) in enumerate(sc):
            wait_idle()
            nb = night_blocks(src, t, 4.0)
            md, p9 = summ([b for _, b in nb])
            out.append({'t': t, 'luma': y, 'frames': len(nb), 'block': md, 'block90': p9, 'nr': nr(src, t + 1, 2.0, 4)})
            if i < 3:   # (the three darkest: a still at a typical frame, not the keyframe itself)
                later = [x for x in nb if x[0] >= 0.5]
                if later:
                    ts = min(later, key=lambda x: abs(x[1] - md))[0]
                    png = still(src, t + ts)
                    if png:
                        stills.append({'t': round(t + ts, 2), 'luma': y, 'block': round(min(later, key=lambda x: abs(x[1] - md))[1], 3), 'png': png})
        if stills:
            os.makedirs(os.path.join(HOME, 'qc-frames'), exist_ok=True)
            json.dump({'id': fid, 'stills': stills}, open(os.path.join(HOME, 'qc-frames', 'n-' + fid + '.json'), 'w'))
        B['scenes'] = out
        B['stills'] = len(stills)
        bl = [x['block'] for x in out if x['block'] is not None and x['frames'] >= 10]
        B['block'] = summ(bl)[0]
        B['block_hi'] = round(sorted(bl)[-2], 3) if len(bl) >= 2 else (bl[0] if bl else None)   # (its second worst scene)
        B['done'] = True
        log(row.get('n'), 'night scenes', len(out), 'blocks', B['block'], 'second worst', B['block_hi'])
        save()


def part_a(C):
    os.makedirs(TMP, exist_ok=True)
    for sid in SOURCES:
        e = C.get(sid) or {}
        src, row = e.get('p'), e.get('r') or {}
        A = R['a'].setdefault(sid, {'name': row.get('n'), 'row': {k: row.get(k) for k in ('v', 'b', 'w', 'h', 'vk', 'fps', 'mbps')}, 'enc': {}})
        if A.get('done') or not src or not os.path.exists(src):
            if not A.get('done'):
                A['err'] = 'not found'
            continue
        wait_idle()
        ref = cut_ref(sid, src, A)
        if not ref:
            continue
        secs = duration(ref) or 16.0
        A['secs'] = round(secs, 2)
        A['ref_block'] = A.get('ref_block') or blocks(ref)
        for name, q, args in ENCODERS:
            k = '%s %s' % (name, q)
            if k in A['enc']:
                continue
            wait_idle()
            out = os.path.join(TMP, sid + '.enc.mp4')
            t0 = time.time()
            rc, err = ff(['-v', 'error', '-y', '-i', ref] + args + ['-an', out])
            if rc or not os.path.exists(out):
                A['enc'][k] = {'err': err[-200:]}
                save()
                continue
            A['enc'][k] = {'kbps': round(os.path.getsize(out) * 8 / secs / 1000), 'ssim': ssim(out, ref), 'block': blocks(out),
                           'secs': round(time.time() - t0)}
            log(row.get('n'), k, A['enc'][k])
            save()
            try:
                os.remove(out)
            except OSError:
                pass
        A['done'] = True
        save()
        try:
            os.remove(ref)
        except OSError:
            pass


def part_b(C):
    for fid in SAMPLE:
        old = R['b'].get(fid) or {}
        if old.get('err') or ('stills' in old and 'nr' in old):
            continue
        e = C.get(fid) or {}
        src, row = e.get('p'), e.get('r') or {}
        if not src or not os.path.exists(src):
            R['b'][fid] = dict(old, name=row.get('n'), err='not found')
            save()
            continue
        if old.get('scenes') is not None:   # (measured by a version before: only what it didn't do now)
            B = old
            sc = [(y, t) for y, t, _ in old['scenes']]
        else:
            B = R['b'][fid] = {'name': row.get('n'), 'y': row.get('y'), 'row': {k: row.get(k) for k in ('v', 'b', 'w', 'h', 'vk', 'fps', 'mbps', 'c', 'gn')}}
            wait_idle()
            dur = duration(src)
            sc = dark_scenes(src, dur, 6)
            out = []
            for y, t in sc:
                wait_idle()
                out.append([round(y, 1), round(t, 1), blocks(src, t)])
            B['scenes'] = out
        if 'stills' not in B:
            stills = []
            for y, t in sorted(sc)[:3]:   # (its three darkest: one still from each, at its own size, the middle 768 x 432)
                wait_idle()
                png = still(src, t + 1.5)
                if png:
                    stills.append({'t': round(t + 1.5, 1), 'luma': round(y, 1), 'png': png})
            if stills:
                os.makedirs(os.path.join(HOME, 'qc-frames'), exist_ok=True)
                json.dump({'id': fid, 'stills': stills}, open(os.path.join(HOME, 'qc-frames', fid + '.json'), 'w'))
            B['stills'] = len(stills)
        nrs = []
        for y, t in sc:   # (each of its six darkest scenes: 2 seconds from 1 second in, 4 frames)
            wait_idle()
            nrs.append(nr(src, t + 1, 2.0, 4))
        B['nr'] = nrs
        ok = [x[2] for x in B['scenes'] if x[2] is not None]
        B['block'] = round(sum(ok) / len(ok), 3) if ok else None
        B['worst'] = round(max(ok), 3) if ok else None
        log(row.get('n'), 'blocks', B['block'], 'worst', B['worst'])
        save()


if __name__ == '__main__':
    try:
        os.nice(10)
    except OSError:
        pass
    if R.get('done_v', 0) >= 3:   # (2: with the films' stills; 3: with the measures that need no original; a check finished by a version
        sys.exit(0)               # before carries on for what it didn't do)
    said = False
    while True:   # (one at a time: a check started by the gateway before it was restarted may still be running)
        try:
            ps = subprocess.run(['ps', '-axo', 'pid=,command='], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30).stdout
        except (subprocess.SubprocessError, OSError):
            ps = ''
        others = [w for w in (l.split() for l in ps.splitlines()) if len(w) > 2 and w[0] != str(os.getpid()) and
                  'ython' in os.path.basename(w[1]) and w[2].endswith('quality-check.py')]   # (Python running this script, not itself)
        if not others:
            break
        if not said:
            log('another quality check is still running: waiting for it')
            said = True
        time.sleep(60)
    R.clear()
    R.update(load(OUT, {}))
    for k in ('a', 'b', 'a2', 'b3'):
        R.setdefault(k, {})
    if R.get('done_v', 0) >= 3:
        sys.exit(0)
    C = rows()
    log('quality check: %d films to compare formats on, %d films to measure' % (len(SOURCES), len(SAMPLE)))
    part_a(C)
    part_a2(C)
    part_b3(C)
    R['done'] = int(time.time())
    R['done_v'] = 3
    save()
    shutil.rmtree(TMP, ignore_errors=True)
    log('quality check: done')
