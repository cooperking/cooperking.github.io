"""NEON's own still for every film in Grifflix's NEON collection, kept with the site (grifflix/img/neon/<id>.jpg), the still NEON's own list
of its films shows for it (neonrated.com/films/all), as A24's films have A24's (John, 11 Dec 2026: "can we have a new look for all Neon
films based on https://www.neonrated.com/films/all same rules applying to our other specialist collections"). Run by the Grifflix data
workflow after each Update and by the weekly NEON list: a film newly in the NEON collection gets its still the same day.

  python3 _grifflix/neon_stills.py

grifflix/neon-list.json is NEON's list: each film's title (t), year (y) and its still (img), matched to Grifflix's films by title (its "The"
and punctuation aside) and year (a year either way). One already here is left. The colours NEON gives each film (its page drawn in them,
Anora's pink, Parasite's blue) kept beside them, colours.json.
"""
import io
import json
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a24_stills import fold   # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'grifflix', 'img', 'neon')


def main():
    lib = json.load(open(os.path.join(ROOT, 'grifflix', 'data', 'library.json'), encoding='utf-8'))
    neon = json.load(open(os.path.join(ROOT, 'grifflix', 'neon-list.json'), encoding='utf-8'))
    items = lib.get('items') or {}
    coll = next((k for k, v in items.items() if v.get('type') == 'collection' and (v.get('name') or '').strip().lower() == 'neon'), None)
    if not coll:
        print('No NEON collection.')
        return 0
    idx_path = os.path.join(OUT, 'index.json')
    have = set(json.load(open(idx_path)) if os.path.exists(idx_path) else [])
    byname = {}
    for f in neon.get('films') or []:
        if f.get('img'):
            byname.setdefault(fold(f['t']), []).append(f)
    try:
        from PIL import Image
    except ImportError:
        Image = None
    os.makedirs(OUT, exist_ok=True)
    got, cols = 0, {}
    for iid in (lib.get('sets') or {}).get(coll, []):
        it = items.get(iid) or {}
        f = next((f for f in byname.get(fold(it.get('name')), []) if not it.get('year') or not f.get('y') or abs(int(f['y']) - int(it['year'])) <= 1), None)
        if not f:
            continue
        if f.get('c'):   # (the colours NEON draws the film's own page in: its page at Grifflix in them too)
            cols[iid] = f['c']
        if iid in have and os.path.exists(os.path.join(OUT, iid + '.jpg')):
            continue
        url = f['img'] + ('&' if '?' in f['img'] else '?') + 'w=1920&fm=jpg&q=80'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'image/jpeg'}), timeout=60) as r:
                body = r.read()
            if Image:
                Image.open(io.BytesIO(body)).convert('RGB').save(os.path.join(OUT, iid + '.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
            else:
                open(os.path.join(OUT, iid + '.jpg'), 'wb').write(body)
            have.add(iid)
            got += 1
            print('NEON still: %s' % it.get('name'))
        except Exception as e:
            print('Couldn’t fetch NEON’s still for %s: %s' % (it.get('name'), e))
    if got or not os.path.exists(idx_path):
        json.dump(sorted(have), open(idx_path, 'w'))
    json.dump(cols, open(os.path.join(OUT, 'colours.json'), 'w'), sort_keys=True)
    if Image:   # (those not wide, listed, as A24's are)
        tall = []
        for iid in sorted(have):
            try:
                w, h = Image.open(os.path.join(OUT, iid + '.jpg')).size
                if w / h < 1.3:
                    tall.append(iid)
            except Exception:
                pass
        json.dump(tall, open(os.path.join(OUT, 'tall.json'), 'w'))
    print('%d new NEON still(s); %d in all.' % (got, len(have)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
