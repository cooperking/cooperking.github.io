#!/usr/bin/env python3
"""How much of each film is dark, and how much of that breaks into blocks (John, 10 Dec 2026, after the Replace tab: "Of the ones most likely
to measure up it's also worth knowing how often it's likely to be an issue anyway. Obsession had many key scenes in the dark, so we need to
go deeper into testing"). Run by the gateway, only while nobody is watching; it only reads films: nothing in the library is changed.

For each film:
  1. Every keyframe of the whole film, the middle of its picture (90% wide, 60% high, so black bars don't count), its brightness: how many
     minutes are dark. A dark stretch is one whose middle averages no more than 60 (of 16-235: about a fifth of full brightness), with
     something in it (its brightest tenth at least 10 above its darkest: not a fade to black). The first 2% and the last 7% (titles and
     credits) don't count. Each keyframe stands for the time to the next (12 seconds at most).
  2. Twelve of its dark stretches, spread evenly through its dark minutes (not only the darkest), at least 30 seconds apart: three seconds
     of each, the shadows brought up four times, and how blocky its dark frames are (blockdetect, the median). In the 72 films checked by
     eye on 10 Dec 2026, a clean copy's dark scenes measured 1 to 2.5, and a copy that broke up 4 or more, scene by scene; so a stretch at
     4 or more counts as breaking up. A 10-bit picture smears rather than forming blocks, which blockdetect doesn't see: its minutes are
     measured, its blocks are not judged.
  3. A still of two of them (the blockiest and a typical one): the middle 768 x 432 of its own pixels, the shadows brought up three times,
     kept in ~/Grifflix/qc-frames/d-<id>.json, so the measure can be checked by eye.

The order: the 72 films checked by eye first (to check the measure against), then the Replace tab's films as its groups go (picture worth
under 2.1, lowest first; those made in H.264 by John's Mac's video chip; those Grifflix made smaller), then every other film, lowest picture
worth first. Results in ~/Grifflix/night-check.json as it goes; carries on where it stopped when started again, and measures a film again
only if its file has changed."""
import base64, json, os, re, subprocess, sys, time

HOME = os.environ.get('NC_HOME') or os.path.expanduser('~/Grifflix')   # (NC_*: for trying it out elsewhere)
OUT = os.path.join(HOME, 'night-check.json')
FRAMES = os.path.join(HOME, 'qc-frames')
FF = os.environ.get('NC_FF') or '/Applications/Jellyfin.app/Contents/MacOS/ffmpeg'
FP = os.environ.get('NC_FP') or '/Applications/Jellyfin.app/Contents/MacOS/ffprobe'
LIFT = "lutyuv=y='clip((val-16)*4+16,16,235)'"
DARK = (60, 10)        # (a dark frame's middle: its average no more than this (of 16-235), its brightest tenth at least this above its darkest)
BLOCKY = 4.0           # (a dark stretch measuring this or more breaks up: from the 72 films checked by eye, 10 Dec 2026)
SCENES = 12
SAMPLE = 'quality-check.json'   # (the 72 films checked by eye: those quality-check.py measured)
V = 2   # (2: each stretch's brightness kept, and the dark minutes by how dark, so the line can be chosen from the 72 checked by eye)
BANDS = (24, 35, 45, 60)   # (the dark minutes counted by how dark: its middle's average under 24, 24-35, 35-45, 45-60)


def log(*a):
    print(time.strftime('%Y-%m-%d %H:%M:%S'), *a, flush=True)


def load(p, d):
    try:
        return json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError):
        return d


R = {}


def save():
    R['at'] = int(time.time())
    tmp = OUT + '.tmp'
    json.dump(R, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, OUT)


class Watching(Exception):
    """Someone started watching partway through a film: it's measured again later, from the start."""


def watching():
    try:
        return time.time() - os.path.getmtime(os.path.join(HOME, 'watching')) < 300   # (and 5 minutes after, as the converter: 10 Dec 2026)
    except OSError:
        return False


# (its ffmpeg as a background task: macOS gives its reading of the G-Drive way to anything else's, such as a film being watched)
BG = ['/usr/sbin/taskpolicy', '-b'] if os.path.exists('/usr/sbin/taskpolicy') else []


def wait_idle():
    """Nobody watching through Grifflix (the gateway's note, fresh every 10 seconds of a film): else waits."""
    said = False
    while True:
        if os.path.exists(os.path.join(HOME, 'night-check.stop')):
            save()
            sys.exit(0)
        busy = watching()
        if not busy:
            return
        if not said:
            log('someone is watching: waiting')
            said = True
        time.sleep(30)


def ff(args, timeout=3600):
    """ffmpeg, stopped at once if someone starts watching (John, 10 Dec 2026: Backrooms on the Fire TV went to the Mac mini's converted
    stream at 18:51, its file not arriving fast enough, while this had been reading Patton from the same G-Drive since 18:15, when he
    started it, for 37 minutes: "why was it converting the stream at all?")."""
    import tempfile
    with tempfile.TemporaryFile() as err:
        p = subprocess.Popen(BG + [FF, '-hide_banner', '-nostdin', '-nostats'] + args, stdout=subprocess.DEVNULL, stderr=err)
        t0 = time.time()
        while p.poll() is None:
            time.sleep(2)
            if watching() or time.time() - t0 > timeout:
                p.kill()
                p.wait()
                if time.time() - t0 > timeout:
                    raise subprocess.TimeoutExpired(FF, timeout)
                raise Watching()
        err.seek(0)
        return p.returncode, err.read().decode('utf-8', 'replace')


def probe(f):
    try:
        p = subprocess.run([FP, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,pix_fmt:format=duration',
                            '-of', 'json', f], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
        j = json.loads(p.stdout)
        s = j['streams'][0]
        return int(s['width']), int(s['height']), s.get('pix_fmt') or '', float(j['format'].get('duration') or 0)
    except (ValueError, KeyError, IndexError, subprocess.SubprocessError, OSError):
        return None


def mid_crop(iw, ih):
    """The middle of the picture, 90% wide and 60% high (so black bars don't count), on the 16-pixel grid it was coded on."""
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


def dark(st):
    return st.get('YAVG') is not None and st['YAVG'] <= DARK[0] and st.get('YHIGH', 0) - st.get('YLOW', 0) >= DARK[1]


def keyframes(f, crop):
    rc, err = ff(['-v', 'info', '-skip_frame', 'nokey', '-i', f, '-map', '0:v:0', '-an', '-sn', '-dn',
                  '-vf', 'format=yuv420p,%s,scale=320:-2,signalstats,metadata=print' % crop, '-f', 'null', '-'], timeout=5400)
    return [(t, st) for t, st in frame_meta(err) if 'YAVG' in st]


def blocks(f, crop, t, secs=3.0):
    """A stretch's dark frames, the shadows brought up four times: [(seconds in, blocks)]."""
    rc, err = ff(['-v', 'info', '-ss', '%.3f' % t, '-i', f, '-t', str(secs), '-map', '0:v:0', '-an', '-sn', '-dn',
                  '-vf', 'format=yuv420p,%s,signalstats,%s,blockdetect,metadata=print' % (crop, LIFT), '-f', 'null', '-'], timeout=1800)
    fm = frame_meta(err)
    t0 = fm[0][0] if fm else 0
    return [(round(tt - t0, 3), st['block']) for tt, st in fm if 'block' in st and dark(st)]


def still(f, t, lift=3):
    """One frame at t: the middle 768 x 432 of its own pixels, the shadows brought up (PNG, base64)."""
    try:
        p = subprocess.run(BG + [FF, '-hide_banner', '-nostdin', '-v', 'error', '-ss', '%.3f' % t, '-i', f, '-map', '0:v:0', '-frames:v', '1',
                            '-vf', "format=yuv420p,lutyuv=y='clip((val-16)*%d+16,16,235)',crop=min(768\\,iw):min(432\\,ih)" % lift,
                            '-f', 'image2', '-c:v', 'png', 'pipe:1'], capture_output=True, timeout=600)
        if p.returncode == 0 and p.stdout:
            return base64.b64encode(p.stdout).decode('ascii')
    except subprocess.SubprocessError:
        pass
    return None


def worth(x):
    """Picture worth, as the admin page's: its picture's Mbps as if it were H.264 at full 1080p at 24 frames a second."""
    if not x.get('w') or not x.get('h'):
        return None
    k = x.get('vk') or (max(0, x['mbps'] * 1000 - 192) if x.get('mbps') else 0)
    if not k:
        return None
    v = x.get('v') or ''
    eff = 1.6 if v in ('hevc', 'h265', 'vp9') else 2 if v == 'av1' else 1 if v == 'h264' else .6
    return k * 1000 * eff / (x['w'] * x['h'] * (x.get('fps') or 24)) * (1.3 if (x.get('b') or 8) > 8 else 1) * 1920 * 1080 * 24 / 1e6


def order():
    """[(id, path, row)]: the 72 checked by eye, then the Replace tab's films as its groups go, then the rest, lowest picture worth first."""
    rows = (load(os.path.join(HOME, 'library-cache.json'), {}) or {}).get('rows') or {}
    view = {x.get('id'): x for x in ((load(os.path.join(HOME, 'library-view.json'), {}) or {}).get('films') or [])}
    eye = set(((load(os.path.join(HOME, SAMPLE), {}) or {}).get('b3') or {}).keys())
    out = []
    for fid, e in rows.items():
        r = dict(e.get('r') or {})
        r.update({k: v for k, v in (view.get(fid) or {}).items() if k in ('conv', 'rp', 'conv_where', 'was')})
        if r.get('tv') or r.get('hdrt') or not e.get('p'):
            continue
        w = worth(r)
        if w is None:
            continue
        was = r.get('was') or {}
        made = r.get('conv') and not r.get('rp')
        smaller = made and (not was or (re.match(r'^(H\.264|HEVC)', was.get('v') or '', re.I) and not re.match(r'^H\.264 10-bit', was.get('v') or '', re.I)))
        chip = made and r.get('conv_where') == 'mac' and r.get('v') == 'h264'
        g = 0 if fid in eye else 1 if w < 2.1 else 2 if chip else 3 if smaller and w < 5 else 4
        out.append((g, w, fid, e['p'], r))
    out.sort(key=lambda x: (x[0], x[1]))
    return [(fid, p, r, w) for g, w, fid, p, r in out]


def measure(fid, src, r, w):
    pr = probe(src)
    if not pr:
        return {'err': 'couldn’t read it'}
    iw, ih, pf, dur = pr
    crop = mid_crop(iw, ih)
    kf = keyframes(src, crop)
    if len(kf) < 20 or not dur:
        return {'err': 'too few keyframes'}
    a, z = dur * .02, dur * .93
    dark_s, total, spans, bands = 0.0, 0.0, [], [0.0] * len(BANDS)
    for i, (t, st) in enumerate(kf):
        nxt = kf[i + 1][0] if i + 1 < len(kf) else dur
        d = max(0.0, min(12.0, nxt - t))
        if t < a or t > z:
            continue
        total += d
        if dark(st):
            dark_s += d
            spans.append((t, d, st['YAVG']))
            bands[next(i_ for i_, b_ in enumerate(BANDS) if st['YAVG'] <= b_)] += d
    res = {'n': r.get('n'), 'y': r.get('y'), 'v': V, 'size': os.path.getsize(src), 'mins': round(dur / 60, 1), 'dark': round(dark_s / 60, 1),
           'share': round(dark_s / total, 3) if total else 0, 'bands': [round(b_ / 60, 1) for b_ in bands], 'bit': 10 if ('10' in pf or '12' in pf) else 8, 'fmt': r.get('v'), 'worth': round(w, 2)}
    # (twelve of its dark stretches, spread evenly through its dark minutes, at least 30 seconds apart)
    pick, acc, k = [], 0.0, 0
    goals = [dark_s * (i + .5) / SCENES for i in range(SCENES)]
    for t, d, y in spans:
        acc += d
        while k < len(goals) and acc >= goals[k]:
            if all(abs(t - t2) >= 30 for t2, _ in pick) and t + 4 < dur:
                pick.append((t, y))
            k += 1
    scenes = []
    for t, y in pick:
        wait_idle()
        nb = blocks(src, crop, t, 3.0)
        if len(nb) < 8:
            continue
        bl = sorted(b for _, b in nb)
        md = bl[len(bl) // 2]
        ts = min((x for x in nb if x[0] >= .5), key=lambda x: abs(x[1] - md), default=nb[len(nb) // 2])[0]
        scenes.append({'t': round(t, 1), 'y': round(y, 1), 'b': round(md, 2), 'f': len(nb), 'ts': round(t + ts, 2)})
    res['scenes'] = [{k_: s[k_] for k_ in ('t', 'y', 'b', 'f')} for s in scenes]
    res['measured'] = len(scenes)
    res['blocky'] = sum(1 for s in scenes if s['b'] >= BLOCKY)
    if scenes and res['bit'] == 8:
        res['breaks'] = round(res['dark'] * res['blocky'] / len(scenes), 1)   # (minutes of dark scenes likely to break up)
    # (two stills: its blockiest stretch, and a typical one)
    if scenes:
        st_ = []
        for s in [max(scenes, key=lambda s: s['b']), sorted(scenes, key=lambda s: s['b'])[len(scenes) // 2]]:
            if any(x['t'] == s['t'] for x in st_):
                continue
            png = still(src, s['ts'])
            if png:
                st_.append({'t': s['ts'], 'y': s['y'], 'b': s['b'], 'png': png})
        if st_:
            os.makedirs(FRAMES, exist_ok=True)
            json.dump({'id': fid, 'n': r.get('n'), 'stills': st_}, open(os.path.join(FRAMES, 'd-' + fid + '.json'), 'w'))
    return res


if __name__ == '__main__':
    try:
        os.nice(10)
    except OSError:
        pass
    # (one at a time: the newest. One started by the gateway before it was restarted may still be running, and the newer ones waited for it,
    # each also waiting for the others: when it finished none went on, and 30 were waiting by 14 Dec 2026. The older ones stopped now (each
    # its own process group, its ffmpeg with it); every film measured is kept, so nothing is lost but the film one was partway through)
    import signal
    for n_ in range(6):
        try:
            ps = subprocess.run(['ps', '-axo', 'pid=,command='], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30).stdout
        except (subprocess.SubprocessError, OSError):
            ps = ''
        others = [w for w in (l.split() for l in ps.splitlines()) if len(w) > 2 and w[0] != str(os.getpid()) and
                  'ython' in os.path.basename(w[1]) and w[2].endswith('night-check.py')]
        if not others:
            break
        if n_ == 0:
            log('%d older night check%s still running: stopped, this one carries on' % (len(others), '' if len(others) == 1 else 's'))
        for w in others:
            try:
                os.killpg(int(w[0]), signal.SIGTERM if n_ < 3 else signal.SIGKILL)
            except (OSError, ValueError):
                try:
                    os.kill(int(w[0]), signal.SIGTERM if n_ < 3 else signal.SIGKILL)
                except (OSError, ValueError):
                    pass
        time.sleep(10)
    R.update(load(OUT, {}) or {})
    R.setdefault('films', {})
    R.setdefault('started', int(time.time()))
    todo = order()
    def needs(fid, src):   # (not measured yet, by an earlier version, or its file changed since)
        f = R['films'].get(fid)
        if not f or f.get('v') != V:
            return True
        try:
            return f.get('size') != os.path.getsize(src)
        except OSError:
            return False
    left = [x for x in todo if needs(x[0], x[1])]
    R['total'] = len(todo)
    save()
    log('night check: %d films, %d to measure' % (len(todo), len(left)))
    for fid, src, r, w in left:
        if not os.path.exists(src):
            continue
        while True:
            wait_idle()
            t0 = time.time()
            try:
                res = measure(fid, src, r, w)
            except subprocess.TimeoutExpired:
                res = {'err': 'took too long'}
            except Watching:
                log('%s: someone started watching, so stopped; measured again once nobody is' % r.get('n'))
                continue
            break
        res['at'] = int(time.time())
        res.setdefault('v', V)
        res.setdefault('size', os.path.getsize(src) if os.path.exists(src) else 0)
        R['films'][fid] = res
        save()
        log('%s: dark %s of %s min, blocky %s of %s, breaks up about %s min (%d s)' % (
            r.get('n'), res.get('dark'), res.get('mins'), res.get('blocky'), res.get('measured'), res.get('breaks'), time.time() - t0))
    R['done'] = int(time.time())
    save()
    log('night check: done')
