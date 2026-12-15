"""Grifflix: English subtitles made ready ahead of time for the foreign-language films, timed by what is actually said (John, 20 Nov
2026: "I want to do it accurately and just have subtitles ready, so pre-prepare" ... "I prefer to use the whisper option rather than the
current method").

Run on John's Mac by its helper (convert-here.sh agent), one film at a time, when it has no film to convert. The Mac mini hands it a
job: the film's place on the G-Drive, its length, and a few English subtitles from OpenSubtitles (the likeliest first). Here:
  * four samples of the film's sound (its opening, a third and two thirds in, and near the end, six minutes each) are put into English words by
    whisper.cpp (its translation, the film's own language heard), with their times;
  * each subtitle's lines are matched to those words (the words they share, names and nouns above all), and from the matches the
    subtitle's timing is worked out: how far out it is, and whether it runs at another speed (25 against 23.976 frames a second);
  * one timing for the whole film, its speed and its offset, which every part listened to must agree with; a subtitle that doesn't fit
    the whole film is passed over for the next, and none fitting is a fail (not cut into parts: a different cut has different subtitles);
  * the subtitle matching best is sent back, said whether its timing is sure; the Mac mini saves it beside the film.
Only Python's standard library; whisper.cpp (whisper-cli) and ffmpeg as installed by `convert-here.sh subs-setup`.
"""
import json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request

HOME = os.path.expanduser('~/Grifflix')
MODEL = os.path.join(HOME, 'whisper', 'ggml-medium.bin')
# (or, with no Homebrew on John's Mac, faster-whisper: Whisper in Python, put in ~/Grifflix/fw by `convert-here.sh subs-setup` with no
# administrator rights needed: John, 21 Nov 2026, "we need a way without homebrew")
# (its own name on what it sends: Cloudflare, in front of the Mac mini, turns away Python's own ("Python-urllib") with 403, and every film's
# subtitles were lost: Io Capitano, Samurai I: John, 21 Nov 2026)
UA = 'Grifflix-subprep/1.0'
FW_PY = os.path.join(HOME, 'fw', 'bin', 'python3')
FW_MODEL = os.environ.get('GRIFFLIX_FW_MODEL') or 'small'
FW_RUN = r'''
import sys
from faster_whisper import WhisperModel
wav, out, model, translate = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] == '1'
lang = (sys.argv[5] if len(sys.argv) > 5 else '') or None
import wave, numpy as np
w = wave.open(wav, 'rb'); audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0; w.close()   # (16 kHz mono, as made: not read by its own reader, whose versions differ)
m = WhisperModel(model, device='cpu', compute_type='int8')
# (told the film's language, and each line not led by the last: left to itself it slipped from translating into writing the Swedish down,
# Wild Strawberries' last part after its Latin ceremony, and nothing there could match: John, 21 Nov 2026)
try:
    segs, info = m.transcribe(audio, task='translate' if translate else 'transcribe', vad_filter=True, language=lang, condition_on_previous_text=False)
except ValueError:   # (a language Whisper doesn't know, Wolof, Irish: heard for itself)
    segs, info = m.transcribe(audio, task='translate' if translate else 'transcribe', vad_filter=True, condition_on_previous_text=False)
def ts(t):
    t = max(0.0, t); h = int(t // 3600); mi = int(t % 3600 // 60); se = t % 60
    return '%02d:%02d:%06.3f' % (h, mi, se)
with open(out, 'w', encoding='utf-8') as f:
    for n, s in enumerate(segs, 1):
        f.write('%d\n%s --> %s\n%s\n\n' % (n, ts(s.start).replace('.', ','), ts(s.end).replace('.', ','), s.text.strip()))
'''
RATIOS = [1.0, 25 / 23.976, 23.976 / 25, 25 / 24, 24 / 25, 24 / 23.976, 23.976 / 24]
SAMPLE = 360   # (seconds of sound in each sample)
LANG2 = {'cn': 'zh', 'swe': 'sv', 'dan': 'da', 'nor': 'no', 'nob': 'no', 'fin': 'fi', 'isl': 'is', 'fra': 'fr', 'fre': 'fr', 'ita': 'it', 'spa': 'es', 'por': 'pt',
         'deu': 'de', 'ger': 'de', 'nld': 'nl', 'dut': 'nl', 'pol': 'pl', 'ces': 'cs', 'cze': 'cs', 'hun': 'hu', 'rus': 'ru', 'ukr': 'uk', 'srp': 'sr',
         'hrv': 'hr', 'ron': 'ro', 'rum': 'ro', 'ell': 'el', 'gre': 'el', 'tur': 'tr', 'heb': 'he', 'ara': 'ar', 'fas': 'fa', 'per': 'fa', 'hin': 'hi',
         'ben': 'bn', 'tam': 'ta', 'jpn': 'ja', 'kor': 'ko', 'zho': 'zh', 'chi': 'zh', 'cmn': 'zh', 'yue': 'yue', 'tha': 'th', 'vie': 'vi', 'ind': 'id',
         'cat': 'ca', 'lat': 'la', 'est': 'et', 'lav': 'lv', 'lit': 'lt', 'bul': 'bg', 'slk': 'sk', 'slo': 'sk', 'slv': 'sl', 'geo': 'ka', 'kat': 'ka', 'tgl': 'tl', 'wol': 'wo'}
EN = set("the a an and of to is it in you i he she we they that this what not be was are have do don't me my your his her our no yes".split())
STOP = set('''the and that this with have from they what your you are was were for not but his her him she our out who why how all
any can its it's i'm you're don't didn't that's there their them then than when will would could should been being just like know
get got here come came going want okay yes yeah well now one two very much more some about into over only also too really right
there's what's let's i'll we're they're isn't aren't wasn't can't won't has had did does said say see look make made take let
tell told think thought good back way still even never ever always these those because where which while again off down mr mrs'''.split())


def tool(*names):
    for n in names:
        p = shutil.which(n)
        if p:
            return p
        for d in ('/opt/homebrew/bin', '/usr/local/bin', os.path.expanduser('~/bin'), os.path.join(HOME, 'bin')):
            if os.access(os.path.join(d, n), os.X_OK):
                return os.path.join(d, n)
    return None


def stamp_in(s):
    h, m, rest = s.strip().replace('.', ',').split(':')
    sec, ms = (rest.split(',') + ['0'])[:2]
    return int(h) * 3600 + int(m) * 60 + int(sec) + int((ms + '000')[:3]) / 1000


def stamp_out(t):
    t = max(0.0, t)
    ms = int(round(t * 1000))
    return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def parse_srt(text):
    cues = []
    for block in re.split(r'\r?\n\s*\r?\n', text.replace('﻿', '')):
        lines = [l for l in block.strip().splitlines() if l.strip()]
        i = next((n for n, l in enumerate(lines) if '-->' in l), None)
        if i is None:
            continue
        try:
            a, b = lines[i].split('-->')
            cues.append([stamp_in(a), stamp_in(b.split()[0]), '\n'.join(lines[i + 1:])])
        except (ValueError, IndexError):
            continue
    return cues


def write_srt(cues):
    return '\n'.join('%d\n%s --> %s\n%s\n' % (n + 1, stamp_out(a), stamp_out(b), t) for n, (a, b, t) in enumerate(cues))


def words(t):
    t = re.sub(r'<[^>]+>|\{[^}]+\}|\[[^\]]*\]|\([^)]*\)', ' ', t.lower()).replace('’', "'")
    # (each word by its stem, its first six letters: Whisper's translation and a subtitle seldom use quite the same form, "soldier" and
    # "soldiers", "marched" and "marching": 146 lines heard of Samurai I and two matched, 21 Nov 2026)
    return set(w[:6] for w in re.findall(r"[a-z0-9][a-z0-9']+", t) if (len(w) >= 3 or w.isdigit()) and w not in STOP)


def transcribe(ff, wcli, film, t0, length, translate, work, lang=None):
    """Six minutes of the film's sound from t0, put into words by whisper.cpp: [(start, end, words)] in the film's own time."""
    wav = os.path.join(work, 'w.wav')
    subprocess.run([ff, '-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', '%.2f' % t0, '-t', str(length), '-i', film, '-vn', '-ac', '1',
                    '-ar', '16000', '-c:a', 'pcm_s16le', wav], check=True, timeout=900)
    out = os.path.join(work, 'w')
    if wcli == 'fw':   # (faster-whisper, in its own Python)
        subprocess.run([FW_PY, '-c', FW_RUN, wav, out + '.srt', FW_MODEL, '1' if translate else '0', LANG2.get(lang or '', lang if len(lang or '') == 2 else '')], check=True, timeout=3600,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        cmd = [wcli, '-m', MODEL, '-f', wav, '-osrt', '-of', out, '-l', LANG2.get(lang or '', lang if len(lang or '') == 2 else '') or 'auto', '-np']
        if translate:
            cmd.append('-tr')
        subprocess.run(cmd, check=True, timeout=3600, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    segs = [(a + t0, b + t0, words(t), t) for a, b, t in parse_srt(open(out + '.srt', encoding='utf-8', errors='replace').read())]   # (its words, and as heard)
    if translate:   # (lines Whisper wrote in the film's own language, not English, left out: they can't match an English subtitle)
        segs = [s for s in segs if english(s[3])]
    return [s for s in segs if s[2]]


def english(t):
    """Whether a heard line reads as English: no letters English doesn't use, and, if four words or more, some of its commonest words."""
    if re.search(r'[åäöæøéèêëàâîïôûùüçñßłńśźżčřšžőű]', t.lower()):
        return False
    ws = re.findall(r"[a-z']+", t.lower())
    return len(ws) < 4 or any(w in EN for w in ws)


def matches(segs, cues):
    """Each heard line and the subtitle line most like it: (film time, subtitle time, likeness)."""
    cw = [(c[0], words(c[2])) for c in cues]
    out = []
    for sg in segs:
        s0, s1, sw = sg[0], sg[1], sg[2]
        best = None
        for ct, w in cw:
            if not w:
                continue
            shared = sw & w
            if len(shared) >= 2 or (len(shared) == 1 and len(next(iter(shared))) >= 6 and min(len(sw), len(w)) <= 2):
                sim = len(shared) / min(len(sw), len(w))
                if sim >= .5 and (not best or sim > best[2]):
                    best = (s0, ct, sim)
        if best:
            out.append(best)
    return out


def here(sg, cues, r, b, show=False):
    """The subtitle line at a heard line's own point of the film by this timing (speed r, offset b): (film time, subtitle time, its text,
    likeness, moved time, agrees) for the likest within a second and a half, or, if show, the nearest within four seconds, not agreeing."""
    best, near = None, None
    for c in cues:
        mv = r * c[0] + b
        d = abs(sg[0] - mv)
        if d > 4:
            continue
        if show and (not near or d < near[0]):
            near = (d, c, mv)
        if d <= 1.5:
            w = words(c[2])
            sh = sg[2] & w
            if w and (len(sh) >= 2 or (len(sh) == 1 and (len(next(iter(sh))) >= 5 or min(len(sg[2]), len(w)) <= 2))):
                sim = len(sh) / min(len(sg[2]), len(w))
                if sim >= .34 and (not best or sim > best[3]):
                    best = (sg[0], c[0], c[2], sim, mv, True)
    if best:
        return best
    if near:
        return (sg[0], near[1][0], near[1][2], 0, near[2], False)
    return None


def fit(pairs, ratios=RATIOS, width=1.2):
    """The speed and offset most matches agree on: (matches agreeing, speed, offset, typical miss in seconds)."""
    best = (0, 1.0, 0.0, 99.0)
    for r in ratios:
        offs = sorted(f - r * c for f, c, _ in pairs)
        j = 0
        for i in range(len(offs)):
            while offs[i] - offs[j] > width:
                j += 1
            n = i - j + 1
            if n > best[0]:
                mid = offs[j:i + 1]
                b = mid[len(mid) // 2]
                miss = sorted(abs(x - b) for x in mid)[len(mid) // 2]
                best = (n, r, b, miss)
    return best


# (by when the lines are said, not their words: a heard line beginning within a second of a subtitle line, at this timing, against the same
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


def onset_search(heard, cues, ratios=RATIOS, span=900):
    """The timing a subtitle in any language fits the film at by when its lines are said, whatever their words or language (people speak
    when they speak): each speed tried, the offsets the most heard lines agree on found, fine-tuned and judged as above. The best as
    (fits, z, sure, lines agreeing, parts' z, speed, offset), or None."""
    import bisect
    allh = [h for p in heard for h in p]
    if len(allh) < 12 or len(cues) < 20:
        return None
    starts0 = sorted(c[0] for c in cues)
    best = None
    for r in ratios:
        st = [r * x for x in starts0]
        diffs = []
        for h in allh:
            diffs.extend(h - x for x in st[bisect.bisect_left(st, h - span):bisect.bisect_right(st, h + span)])
        diffs.sort()
        peaks, j = [], 0
        for i in range(len(diffs)):
            while diffs[i] - diffs[j] > 2.0:
                j += 1
            peaks.append((i - j + 1, (diffs[i] + diffs[j]) / 2))
        peaks.sort(reverse=True)
        tried = []
        for _, b0 in peaks:
            if len(tried) >= 4:
                break
            if any(abs(b0 - t) < 3 for t in tried):
                continue
            tried.append(b0)
            bb = max((onset_hits(allh, st, b0 + d / 10), -abs(d), b0 + d / 10) for d in range(-15, 16))[2]
            for _ in range(2):   # (then to the middle of the lines that agree: each heard line's own distance from its subtitle line's start)
                ds = []
                for h in allh:
                    k = bisect.bisect_left(st, h - bb)
                    near = min((abs(h - bb - st[k_]), h - bb - st[k_]) for k_ in (k - 1, k) if 0 <= k_ < len(st))
                    if near[0] <= 1.0:
                        ds.append(near[1])
                if ds:
                    bb += sorted(ds)[len(ds) // 2]
            rr = r
            pr = []   # (and the speed fine-tuned on the lines that agree: 25/24 and 25/23.976 differ by seven seconds over two hours)
            for h in allh:
                k = bisect.bisect_left(st, h - bb)
                near = min((abs(h - bb - st[k_]), starts0[k_]) for k_ in (k - 1, k) if 0 <= k_ < len(st))
                if near[0] <= 1.0:
                    pr.append((h, near[1]))
            if len(pr) >= 12:
                mc = sum(c for _, c in pr) / len(pr); mf = sum(f for f, _ in pr) / len(pr)
                vc = sum((c - mc) ** 2 for _, c in pr)
                if vc > 0:
                    r2 = sum((c - mc) * (f - mf) for f, c in pr) / vc
                    if abs(r2 / r - 1) < .003:
                        rr, bb = r2, mf - r2 * mc
            ok, sure, h, z, pz = onset_fit(heard, [rr * x + bb for x in starts0])
            known = [x for x in pz if x is not None]
            # (found with no words to go by, among many timings: so clear, or else three parts or more agreeing well on average.
            # Tried on John's films: 21 of 25 found at their right timing, and none of 120 wrong films' subtitles taken)
            ok = bool(ok and (sure or (z >= 4.5 and len(known) >= 3 and sum(known) / len(known) >= 3)))
            if not best or (ok, z) > (best[0], best[1]):
                best = (ok, z, sure, h, pz, rr, bb)
    return best


def machine_result(name, lang, srt, how, sure, n):
    """A subtitle in another language that fits this copy, put into English here: sent back as the film's English subtitles."""
    return {'fits': True, 'exact': True, 'sure': bool(sure), 'name': name, 'n': n, 'miss': 0.0, 'how': how, 'srt': srt, 'samples': [], 'machine': lang, 'evidence': []}


PROG = {}   # (where to say how it's going: set by main)


TR_RUN = r'''
import sys, json, subprocess
src, inp, out = sys.argv[1], sys.argv[2], sys.argv[3]
try:
    import argostranslate.package, argostranslate.translate
except ImportError:
    # (with the spaCy that still has Python 3.9's ready-made packages: the newest wants 3.10, and the Mac's Whisper runs on 3.9: John, 22 Nov 2026)
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'argostranslate', "spacy<3.8; python_version<'3.10'"], check=True)
    import argostranslate.package, argostranslate.translate
if not any(p.from_code == src and p.to_code == 'en' for p in argostranslate.package.get_installed_packages()):
    argostranslate.package.update_package_index()
    pk = next((p for p in argostranslate.package.get_available_packages() if p.from_code == src and p.to_code == 'en'), None)
    if not pk:
        sys.exit(3)
    argostranslate.package.install_from_path(pk.download())
lines = json.load(open(inp))
tr = argostranslate.translate.get_translation_from_codes(src, 'en')
json.dump([tr.translate(l) if l.strip() else '' for l in lines], open(out, 'w'))
'''


TRANSLATED = {}


def translated_ref(job, work, dur):
    """The subtitle in another language made for this very copy (job['ref']), its lines put into English here (Argos Translate, offline,
    in Whisper's own Python, put in the first time), as if heard: four parts of it, each a quarter of the film. None if there's none, or it
    can't be translated."""
    ref = job.get('ref') or {}
    cues = parse_srt(ref.get('srt') or '')
    lang = re.split(r'[-_]', str(ref.get('lang') or '').lower())[0]
    lang = {'ze': 'zh', 'pb': 'pt', 'cn': 'zh', 'ea': 'es', 'sp': 'es', 'pm': 'pt', 'zt': 'zh', 'me': 'sr', 'sy': 'ar'}.get(lang, lang)   # (OpenSubtitles' own codes: "ea" is Spanish: Europa, 22 Nov 2026)
    lang = LANG2.get(lang, lang)   # (a film's own subtitle is named in three letters, "ita": Argos wants two)
    if len(cues) < 50 or not lang or lang == 'en' or not os.access(FW_PY, os.X_OK):
        return None
    prog('Translating the %s subtitle made for this copy (%d lines), to compare with the English before listening' % (lang, len(cues)))
    texts = [re.sub(r'<[^>]+>|\{[^}]+\}', '', t).replace('\n', ' ').strip() for _, _, t in cues]
    inp, out = os.path.join(work, 'tr-in.json'), os.path.join(work, 'tr-out.json')
    json.dump(texts, open(inp, 'w'))
    try:
        subprocess.run([FW_PY, '-c', TR_RUN, lang, inp, out], check=True, timeout=5400, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        en = json.load(open(out))
    except Exception:
        prog('Couldn’t translate the %s subtitle here: listening with Whisper instead' % lang)
        return None
    # (the whole of it, translated, kept to send back: John may take it as the film's English subtitles himself, timed for this copy: John,
    # 22 Nov 2026, "I should also have the option to use the translated version if I think it's good enough")
    TRANSLATED.update(lang=lang, srt=write_srt([(a, e, t) for (a, e, _), t in zip(cues, en) if t]))
    segs = [(a, e, words(t), t) for (a, e, _), t in zip(cues, en) if t and words(t)]
    if len(segs) < 40:
        return None
    end = max(dur or 0, segs[-1][1])
    parts = []
    for q in range(4):
        lo, hi = end * q / 4, end * (q + 1) / 4
        ps = [x for x in segs if lo <= x[0] < hi]
        parts.append((lo, ps[:250]))
    return parts


def prog(step):
    """What it's doing now, told to the Mac mini for the admin page (John, 21 Nov 2026, "I want more details than that"); never stops it."""
    print(step, flush=True)
    try:
        urllib.request.urlopen(urllib.request.Request(PROG['base'] + '/macagent/subprog', data=json.dumps({'id': PROG['id'], 'step': step}).encode(),
                                                      headers={'Content-Type': 'application/json', 'User-Agent': UA, 'Authorization': 'Bearer ' + PROG['key']}), timeout=30).read()
    except Exception:
        pass


def prepare(job, ff, wcli, work):
    film, dur = job['path'], float(job.get('dur') or 0)
    if not dur:
        p = subprocess.run([ff, '-hide_banner', '-i', film], capture_output=True, text=True, encoding='utf-8', errors='replace')
        m = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', p.stderr)
        dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0
    if dur < 600:
        starts = [0.0]
    else:
        starts = [0.0] + [max(0, min(dur - SAMPLE, dur * f - SAMPLE / 2)) for f in (.33, .62, .9)]   # (the opening too: versions often differ there)
    def listen():
        heard = []
        for k_, t0 in enumerate(starts):
            prog('Listening with Whisper: part %d of %d (from %d:%02d)' % (k_ + 1, len(starts), int(t0 // 3600), int(t0 % 3600 // 60)))
            segs = transcribe(ff, wcli, film, t0, SAMPLE, job.get('translate', True), work, job.get('lang'))
            # (a part with next to nothing said in it (titles, music, a silent stretch): another part listened to in its place, the six minutes after
            # it, then before it: John, 22 Nov 2026, "if a part checked has no text at all, choose another part")
            for t1 in ([min(dur - SAMPLE, t0 + SAMPLE), max(0, t0 - SAMPLE)] if dur >= 600 else []):
                if len(segs) >= 8:
                    break
                if any(abs(t1 - h_[0]) < SAMPLE for h_ in heard) or abs(t1 - t0) < 1:
                    continue
                prog('Part %d had %d line%s said: listening from %d:%02d instead' % (k_ + 1, len(segs), '' if len(segs) == 1 else 's', int(t1 // 3600), int(t1 % 3600 // 60)))
                s2 = transcribe(ff, wcli, film, t1, SAMPLE, job.get('translate', True), work, job.get('lang'))
                if len(s2) > len(segs):
                    t0, segs = t1, s2
            heard.append((t0, segs))
        return heard

    def evaluate():
        prog('Matching %d subtitle file%s to what was heard (%d lines heard)' % (len(job.get('cands') or []), '' if len(job.get('cands') or []) == 1 else 's', sum(len(s_) for _, s_ in heard)))
        results, cues_all = [], []
        def judge(cues, cand_i, cand, ratios):   # (one subtitle at the given speeds: its one timing for the whole film, and whether every part agrees)
            per = [(t0, matches(segs, cues)) for t0, segs in heard]
            allp = [p for _, ps in per for p in ps]
            n, r, b, miss = fit(allp, ratios)
            inl = [(f, c) for f, c, _ in allp if abs(f - (r * c + b)) <= 2.0]   # (lines up to 2 s out too: a slight drift, The Seventh Seal's 1.3 s, fine-tuned away)
            if len(inl) >= 8:   # (the speed and offset fine-tuned on the lines that agree: a film a fraction faster drifts a second over its length)
                mc = sum(c for _, c in inl) / len(inl); mf = sum(f for f, _ in inl) / len(inl)
                vc = sum((c - mc) ** 2 for _, c in inl)
                if vc > 0:
                    r2 = sum((c - mc) * (f - mf) for f, c in inl) / vc
                    if abs(r2 / r - 1) < .003:
                        r, b = r2, mf - r2 * mc
                        res_ = sorted(abs(f - (r * c + b)) for f, c, _ in allp)
                        n = sum(1 for x in res_ if x <= 1.0)
                        miss = sorted(abs(f - (r * c + b)) for f, c in inl)[len(inl) // 2]
            # (then each heard line against only the subtitle lines at that point of the film by this timing, not its likeliest anywhere: a
            # phrase said twice in a film matched where it's said the other time, and the agreeing ones went uncounted: Wild Strawberries,
            # John, 21 Nov 2026, "it's matching to the wrong parts of the text". The way WhisperTimeSync works: the two texts side by side, in order)
            wins, n = [], 0   # (each part: its lines that agree with the whole film's timing, how far out, how many heard, and another timing it prefers)
            for t0, segs in heard:
                ok = [abs(m_[0] - m_[4]) for m_ in (here(sg, cues, r, b) for sg in segs) if m_ and m_[5]]
                # (whether this part's lines agree better at some other timing: a different cut there. Its lines' likeliest subtitle lines anywhere,
                # and the most of them at any one timing)
                offs = sorted(f - r * c for f, c, _ in matches(segs, cues))
                alt, j_ = (0, 0.0), 0
                for i_ in range(len(offs)):
                    while offs[i_] - offs[j_] > 1.2:
                        j_ += 1
                    if i_ - j_ + 1 > alt[0]:
                        alt = (i_ - j_ + 1, offs[(i_ + j_) // 2])
                other = alt[0] >= 4 and abs(alt[1] - b) > 2 and alt[0] > len(ok)
                wins.append((t0, len(ok), round(sorted(ok)[len(ok) // 2], 2) if ok else 99, len(segs), round(alt[1] - b, 1) if other else None))
                n += len(ok)
            # (one timing for the whole film, enough of its lines agreeing in at least two parts, twelve or more in all, and no part agreeing better
            # at another timing (a different cut), nor a part with plenty said and none of it agreeing. Not every part needing three: a film's
            # opening minutes are often titles and music, ten lines or so heard (The 400 Blows, 80 lines agreeing, and A Room in Town, 89, were turned
            # down for one or two in the opening): John, 22 Nov 2026, "rejecting where there are clear matches")
            fits = n >= 12 and sum(1 for w in wins if w[1] >= 3) >= min(2, len(wins)) and not any(w[4] is not None for w in wins) and \
                not any(w[3] >= 25 and w[1] < max(3, .1 * w[3]) for w in wins)   # (a part with plenty heard: a tenth of it agreeing at least, as
                # the right subtitle's do even when Whisper's translation is loose (Menashe, Yiddish, an eighth); at a wrong speed, a twentieth)
            sure = fits and n >= 12 and miss <= .6
            # (or else by when its lines are said, whatever their words, every part agreeing, and no part's words preferring another timing)
            tfits, tsure, th, tz, tpz = onset_fit([[sg[0] for sg in segs] for _, segs in heard], sorted(r * c[0] + b for c in cues))
            timed = bool(tfits and not fits and not any(w[4] is not None for w in wins))
            moved = [[r * a + b, r * e + b, t] for a, e, t in cues]
            how = 'moved %+.1f s%s' % (b, '' if abs(r - 1) < .00005 else ', at %.4fx speed' % r)
            if timed:
                fits, sure = True, tsure
                how += ', by when its lines are said (%d of %d heard lines begin with one of its lines)' % (th, sum(len(s_) for _, s_ in heard))
            return {'_ci': cand_i, '_r': r, '_b': b, 'fits': bool(fits), 'exact': abs(r - 1) < .003, 'name': cand.get('name') or '', 'n': max(n, th) if timed else n, 'miss': round(miss, 2), 'sure': bool(sure), 'how': how, 'srt': write_srt(moved),
                    'samples': [[round(w[0]), w[1], w[2], w[3], w[4]] for w in wins], 'timed': [th, tz, tpz]}

        # (each subtitle first as it is, at its own speed: the right one fits with only an offset. Only if none of them, nor the next ones fetched
        # one at a time, fits so, the best fitted by a change of speed (made for another copy): John, 21 Nov 2026, "before retiming for frame rate,
        # you need to go try and find the right sub. Better to get the right one exactly before fixing")
        pool = list(job.get('cands') or [])
        more = list(job.get('more') or [])
        k = 0
        while k < len(pool):
            cand = pool[k]
            cues = parse_srt(cand.get('srt') or '')
            cues_all.append(cues)
            k += 1
            if len(cues) < 20:
                continue
            ex_ = judge(cues, len(cues_all) - 1, cand, [1.0])
            if ex_['fits']:
                results.append(ex_)
                if ex_['sure']:
                    break   # (found: this one, as it is)
            else:
                results.append(judge(cues, len(cues_all) - 1, cand, RATIOS))
            if k >= len(pool) and more and not any(x['fits'] and x['exact'] for x in results):
                nx = more.pop(0)
                prog('None fits exactly yet: trying another subtitle (%s)' % (nx.get('name') or nx.get('file_id')))
                try:
                    req = urllib.request.Request(PROG['base'] + '/macagent/subfile?file=%s' % nx['file_id'], headers={'User-Agent': UA, 'Authorization': 'Bearer ' + PROG['key']})
                    srt = json.loads(urllib.request.urlopen(req, timeout=120).read() or b'{}').get('srt') or ''
                    if srt:
                        pool.append({'name': nx.get('name') or '', 'srt': srt})
                except Exception as e_:
                    prog('Couldn’t get another subtitle: %s' % str(e_)[:100])
                    more = []
        results.sort(key=lambda x: (x['fits'], x['exact'], x['sure'], x['n'], -x['miss']), reverse=True)
        # (what was heard and matched, for the admin page: John, 21 Nov 2026, "I should be able to see what whisper took as the timing, the
        # translation, the matching lines"; and for each of the likeliest three, to compare them line by line: John, 22 Nov 2026, "I need a good
        # way to compare dialogue in a table for these reject or accepts")
        for best in results[:3]:
            cues = cues_all[best['_ci']]
            ev = []
            for t0, segs in heard:
                o_ = best['_b']
                rows = []
                for sg in segs[:60]:   # (each heard line beside the subtitle line at that same point by the timing chosen: the one it matches, or
                    # else the one on screen then, marked not matching)
                    row = [round(sg[0], 1), sg[3].strip()[:160]]
                    m_ = here(sg, cues, best['_r'], o_, show=True)
                    if m_:
                        row += [round(m_[1], 1), re.sub(r'<[^>]+>', '', m_[2]).replace('\n', ' ').strip()[:160], round(m_[4], 1), bool(m_[5])]
                    rows.append(row)
                ev.append({'from': round(t0), 'rows': rows})
            best['evidence'] = ev
        for x in results:
            for k in ('_ci', '_r', '_b'):
                x.pop(k, None)
        return results

    # (first, a subtitle in another language made for this very copy, translated into English on this Mac and compared line by line with
    # the English ones: its lines are where the film's are said, so no listening needed; Whisper only if none lines up: John, 22 Nov 2026,
    # "Efforts should be made to find matching foreign subs and timing before whisper is used at all. It would be better to translate those
    # and compare before relying on whisper")
    heard = translated_ref(job, work, dur)
    if heard:
        res = evaluate()
        if res and res[0].get('fits'):
            lg = (job.get('ref') or {}).get('lang') or ''
            for x in res:
                x['how'] = 'by the %s subtitle made for this copy, translated: %s' % (lg, x['how'])
            return res
        if job.get('ref_only'):   # (one timed by Whisper already, looked at again: kept as it is)
            prog('None lined up with the translated %s subtitle: the one timed by Whisper kept' % ((job.get('ref') or {}).get('lang') or ''))
            return [dict(x, fits=False) for x in res] if res else []
        # (one made for this very copy (in the file itself, or found by its fingerprint or its release's name): its timing is this copy's,
        # so it's used, translated, rather than listening: John, 23 Nov 2026, "if we can get a subtitle at all, we'd be better off
        # translating it than using whisper")
        if job.get('ref_sure') and TRANSLATED.get('srt'):
            lg = (job.get('ref') or {}).get('lang') or ''
            prog('None of the English lined up with the %s subtitle made for this copy: that one used, translated into English here' % lg)
            return [machine_result(job['ref'].get('name') or 'the %s subtitle made for this copy' % lg, lg, TRANSLATED['srt'],
                                   'the %s subtitle made for this copy, machine-translated on your Mac' % lg, True, len(parse_srt(TRANSLATED['srt'])))] + (res or [])
        prog('None lined up with the translated %s subtitle: listening with Whisper' % ((job.get('ref') or {}).get('lang') or ''))
    if job.get('ref_only'):
        return []
    heard = listen()
    res = evaluate()
    if res and res[0].get('fits'):
        return res
    # (none of the English fits what's said: any subtitle in another language that fits the film by when its lines are said, since that's
    # the same in any language. The English lined up by it, or else it translated into English here: John, 23 Nov 2026, "The main task of
    # whisper should really be to find any subtitle at all where the sound of the dialogue exactly matches the timing ... if we can get a
    # subtitle at all, we'd be better off translating it than using whisper")
    pool = []
    if job.get('ref') and (job['ref'].get('srt') or '').strip():
        pool.append(dict(job['ref'], name=job['ref'].get('name') or 'the %s subtitle made for this copy' % job['ref'].get('lang')))
    pool += [dict(x) for x in job.get('fmore') or []]
    parts = [[sg[0] for sg in segs] for _, segs in heard]
    best = None
    own_lang = LANG2.get(str(job.get('lang') or '').lower(), str(job.get('lang') or '').lower())[:2]
    for fc in pool[:5]:
        if not fc.get('srt') and fc.get('file_id'):
            try:
                req = urllib.request.Request(PROG['base'] + '/macagent/subfile?file=%s' % fc['file_id'], headers={'User-Agent': UA, 'Authorization': 'Bearer ' + PROG['key']})
                fc['srt'] = json.loads(urllib.request.urlopen(req, timeout=120).read() or b'{}').get('srt') or ''
            except Exception as e_:
                prog('Couldn’t get the %s subtitle: %s' % (fc.get('lang'), str(e_)[:100]))
                continue
        cues = parse_srt(fc.get('srt') or '')
        if len(cues) < 50:
            continue
        prog('No English fits: trying the %s subtitle “%s” by when its lines are said' % (fc.get('lang'), (fc.get('name') or '')[:60]))
        f_ = onset_search(parts, cues)
        # (of those that fit, one in the film's own language before any other: translated from what's said, not from another
        # translation (The Eternal Memory, Spanish, was put into English from a Korean subtitle: 23 Nov 2026))
        own_ = str(fc.get('lang') or '')[:2].lower() == own_lang
        if f_ and f_[0] and (not best or (own_, f_[1]) > (best[3], best[0][1])):
            best = (f_, fc, cues, own_)
    if not best:
        return res
    (ok, z, sure, h, pz, r, b), fc, cues, _ = best
    lg = fc.get('lang') or ''
    how_ = 'moved %+.1f s%s, by when its lines are said (%d of %d heard lines begin with one of its lines)' % (b, '' if abs(r - 1) < .00005 else ', at %.4fx speed' % r, h, sum(len(p_) for p_ in parts))
    TRANSLATED.clear()
    heard_w = heard
    heard = translated_ref({'ref': {'lang': lg, 'srt': write_srt([(r * a + b, r * e + b, t) for a, e, t in cues])}}, work, dur)
    if heard and job.get('cands'):   # (the English lined up by it: a person's translation before a machine's)
        res2 = evaluate()
        if res2 and res2[0].get('fits'):
            for x in res2:
                x['how'] = 'by the %s subtitle “%s”, which fits this copy (%s), translated: %s' % (lg, (fc.get('name') or '')[:60], how_, x['how'])
            return res2
    heard = heard_w
    if not TRANSLATED.get('srt'):
        prog('The %s subtitle “%s” fits this copy, but couldn’t be translated here' % (lg, (fc.get('name') or '')[:60]))
        return res
    return [machine_result(fc.get('name') or '', lg, TRANSLATED['srt'], 'the %s subtitle “%s”, which fits this copy: %s; machine-translated on your Mac' % (lg, (fc.get('name') or '')[:60], how_),
                           sure, len(parse_srt(TRANSLATED['srt'])))] + (res or [])


def tr_out():
    """The translated subtitle made for this copy, if one was translated, to send back (packed, as the subtitles are)."""
    import base64
    if not TRANSLATED.get('srt'):
        return {}
    return {'translated': {'lang': TRANSLATED.get('lang'), 'srt64': base64.b64encode(TRANSLATED['srt'].encode('utf-8')).decode()}}


def main():
    job_file, base, key = sys.argv[1], sys.argv[2], sys.argv[3]
    if key == '-':   # (the helper's key from its own settings file, not the command line)
        try:
            key = next((l.split('=', 1)[1].strip() for l in open(os.path.expanduser('~/Grifflix/agent.conf')) if l.startswith('key=')), '')
        except OSError:
            key = ''
    job = json.load(open(job_file))
    PROG.update(base=base, key=key, id=job['id'])
    say = lambda body: urllib.request.urlopen(urllib.request.Request(base + '/macagent/subdone', data=json.dumps(dict(body, id=job['id'])).encode(),
                                              headers={'Content-Type': 'application/json', 'User-Agent': UA, 'Authorization': 'Bearer ' + key}), timeout=120).read()
    if job.get('translate_only'):   # (only the subtitle in another language that timed the English, translated, for John to judge the match by:
        # nothing changed, no listening: John, 22 Nov 2026, "that should always be done for a film where the subtitle used as a basis is not english")
        work = tempfile.mkdtemp(prefix='grifflix-tr-')
        try:
            translated_ref(job, work, job.get('dur') or 0)
        except Exception as e:
            prog('Couldn’t translate: %s' % str(e)[:120])
        finally:
            shutil.rmtree(work, ignore_errors=True)
        say({'ok': False, 'translate_only': True, **tr_out()})
        return
    ff, wcli = tool('ffmpeg'), tool('whisper-cli', 'whisper-cpp', 'main')
    if not (wcli and os.path.exists(MODEL)) and os.access(FW_PY, os.X_OK):
        wcli = 'fw'
    if not ff or not wcli or (wcli != 'fw' and not os.path.exists(MODEL)):
        say({'ok': False, 'setup': True, 'error': 'Whisper isn’t set up on this Mac yet (admin page, Subtitles made ready: the setup command)'})
        return
    if not os.path.exists(job['path']):
        say({'ok': False, 'error': 'the film isn’t where the Mac mini said (is the G-Drive connected?)'})
        return
    work = tempfile.mkdtemp(prefix='grifflix-subs-')
    prog('Started on your Mac (%s)' % ('faster-whisper' if wcli == 'fw' else 'whisper.cpp'))
    t0 = time.time()
    try:
        res = prepare(job, ff, wcli, work)
    except Exception as e:
        say({'ok': False, 'error': str(e)[:300]})
        return
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if not res or not res[0].get('fits') or res[0]['n'] < 4:   # (none fitting the whole film: a fail, nothing saved; what was heard against the nearest sent all the same)
        import base64
        # (and the likeliest three as they'd be timed, each with how each part of the film agreed, so John can see why and choose one himself:
        # John, 22 Nov 2026, "I need more details for rejections ... I should be able to say to choose that one if I view it")
        cands = [{'name': x['name'], 'n': x['n'], 'how': x['how'], 'miss': x['miss'], 'samples': x['samples'],
                  'srt64': base64.b64encode(x['srt'].encode('utf-8')).decode(), 'evidence': x.get('evidence') or []} for x in res[:3]]
        say({'ok': False, 'error': 'none of the subtitles matched what’s said through the whole film', 'tried': [[x['name'], x['n']] for x in res],
             'evidence': (res[0].get('evidence') or []) if res else [], 'cands': cands, **tr_out()})
        return
    best = res[0]
    prog('Sending the subtitles back (%s, %d lines matched)' % (best['how'], best['n']))
    print('%s: %s (%d lines matched, typically %.1f s out before)%s' % (job.get('name'), best['how'], best['n'], best['miss'], '' if best['sure'] else ': NOT SURE'))
    # (sent packed, base64, not as text: Cloudflare in front of the Mac mini refused a whole film's dialogue as plain text, 403: Io Capitano,
    # John, 21 Nov 2026)
    import base64
    say({'ok': True, 'evidence': best.get('evidence') or [], 'srt64': base64.b64encode(best['srt'].encode('utf-8')).decode(), 'sure': best['sure'], 'how': best['how'], 'n': best['n'], 'miss': best['miss'], 'chose': best['name'], 'machine': best.get('machine') or '',
         'samples': best['samples'], 'mins': round((time.time() - t0) / 60, 1), 'tried': [[x['name'], x['n'], x['sure']] for x in res], **tr_out()})


if __name__ == '__main__':
    try:
        main()
    except Exception as e_:   # (said on the admin page too, not only in this Mac's log)
        prog('Stopped: %s' % str(e_)[:160])
        raise
