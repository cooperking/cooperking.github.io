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

Results kept in ~/Grifflix/quality-check.json as it goes; it carries on where it stopped if it's started again."""
import base64, json, os, re, shutil, subprocess, sys, time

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
    p = subprocess.run([FF, '-hide_banner', '-nostdin', '-nostats'] + args, capture_output=True, text=True, timeout=timeout)
    return p.returncode, p.stderr


def duration(f):
    try:
        p = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, timeout=120)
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


def rows():
    c = load(os.path.join(HOME, 'library-cache.json'), {}).get('rows') or {}
    return {k: v for k, v in c.items()}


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
        ref = os.path.join(TMP, sid + '.ref.mkv')
        if not os.path.exists(ref):
            dur = duration(src)
            sc = A.get('scenes') or dark_scenes(src, dur, 2)
            A['scenes'] = sc
            save()
            if not sc:
                A['err'] = 'no dark scenes found'
                A['done'] = True
                save()
                continue
            parts = []
            for i, (_, t) in enumerate(sc[:2]):   # (two 8-second stretches, joined: the reference, without loss (FFV1))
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
        if old.get('err') or 'stills' in old:
            continue
        e = C.get(fid) or {}
        src, row = e.get('p'), e.get('r') or {}
        if not src or not os.path.exists(src):
            R['b'][fid] = dict(old, name=row.get('n'), err='not found')
            save()
            continue
        if old.get('scenes') is not None:   # (measured by the version before, without its stills: only those now)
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
        stills = []
        for y, t in sorted(sc)[:3]:   # (its three darkest: one still from each, at its own size, the middle 768 x 432)
            wait_idle()
            try:
                p = subprocess.run([FF, '-hide_banner', '-nostdin', '-v', 'error', '-ss', '%.3f' % (t + 1.5), '-i', src, '-map', '0:v:0', '-frames:v', '1',
                                    '-vf', "format=yuv420p,lutyuv=y='clip((val-16)*3+16,16,235)',crop=min(768\\,iw):min(432\\,ih)",
                                    '-f', 'image2', '-c:v', 'png', 'pipe:1'], capture_output=True, timeout=600)
                if p.returncode == 0 and p.stdout:
                    stills.append({'t': round(t + 1.5, 1), 'luma': round(y, 1), 'png': base64.b64encode(p.stdout).decode('ascii')})
            except subprocess.SubprocessError:
                pass
        if stills:
            os.makedirs(os.path.join(HOME, 'qc-frames'), exist_ok=True)
            json.dump({'id': fid, 'stills': stills}, open(os.path.join(HOME, 'qc-frames', fid + '.json'), 'w'))
        B['stills'] = len(stills)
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
    if R.get('done_v', 0) >= 2:   # (2: with the films' stills; a check finished by the version before them carries on for those)
        sys.exit(0)
    C = rows()
    log('quality check: %d films to compare formats on, %d films to measure' % (len(SOURCES), len(SAMPLE)))
    part_a(C)
    part_b(C)
    R['done'] = int(time.time())
    R['done_v'] = 2
    save()
    shutil.rmtree(TMP, ignore_errors=True)
    log('quality check: done')
