"""NEON's own list of its films (neonrated.com/films/all), kept with the site as grifflix/neon-list.json, read afresh each week, as A24's
is (John, 11 Dec 2026: "can we have a new look for all Neon films based on https://www.neonrated.com/films/all same rules applying to our
other specialist collections"). A new NEON film is then recognised: the Mac puts it in the NEON collection as it comes in.

  python3 _grifflix/neon_list.py

Each film: its title (t), year (y), directors (d), its address on NEON's site (u), the still NEON shows for it (img), its release date
(r), NEON's one line about it (h) and the colours NEON draws its page in (c).
A list that comes back much shorter than the one kept (NEON's page changed, or didn't load) is not saved: the old one stays.

Read from the page itself, as it comes from NEON's server: its films' details are in the data the page carries (its "RSC" payload),
and each film's card on it has the still it shows.
"""
import html
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'grifflix', 'neon-list.json')
PAGE = 'https://www.neonrated.com/films/all'


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
                                               'Accept': 'text/html,application/xhtml+xml'})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read().decode('utf-8', 'replace')


def enclosing(raw, i):
    """The JSON object around position i."""
    j, depth = i, 0
    while j > 0:
        j -= 1
        c = raw[j]
        if c == '}':
            depth += 1
        elif c == '{':
            if depth == 0:
                break
            depth -= 1
    k, depth = i, 0
    while k < len(raw):
        c = raw[k]
        if c == '{':
            depth += 1
        elif c == '}':
            if depth == 0:
                break
            depth -= 1
        k += 1
    return raw[j:k + 1]


def val(v):
    """A plain value from the page's data (its blanks come as '$undefined')."""
    v = str(v or '').strip()
    return '' if v.startswith('$') else v


def read(page):
    chunks = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', page, re.S)
    raw = ''.join(json.loads('"%s"' % c) for c in chunks)
    # (each card on the page: its film's address and the still it shows)
    stills = {}
    for card in page.split('<div class="group flex snap-start')[1:]:
        m = re.search(r'href="/film/([^"/?#]+)"', card)
        im = re.search(r'<img[^>]+src="/_next/image\?url=([^&"]+)', card)
        if m and im and m.group(1) not in stills:
            stills[m.group(1)] = urllib.parse.unquote(html.unescape(im.group(1)))
    # (the colours NEON gives its films, each film's own (Anora's pink, Parasite's blue): its page drawn in them, as NEON's is)
    pal = dict(re.findall(r'\{"id":"gid://shopify/Metaobject/(\d+)","fields":\[\{"key":"color","value":"(#[0-9a-fA-F]{6})"', raw))
    films, seen = [], set()
    for m in re.finditer(r'"path":"/film/([^"]+)"', raw):
        slug = m.group(1)
        if slug in seen:
            continue
        try:
            o = json.loads(enclosing(raw, m.start()))
        except ValueError:
            continue
        if o.get('type') not in (None, 'film') or not o.get('title'):
            continue
        seen.add(slug)
        y = val(o.get('year'))
        if not re.match(r'^(19|20)\d\d$', y):
            y = (o.get('releaseDate') or '')[:4]
        d = [str(x.get('name') or '').strip() for x in o.get('directedBy') or [] if isinstance(x, dict) and str(x.get('name') or '').strip()]
        cp = o.get('colorPalette')
        try:
            cids = json.loads(cp.get('value') or '[]') if isinstance(cp, dict) else []
        except ValueError:
            cids = []
        cols = [pal[x.rsplit('/', 1)[-1]] for x in cids if isinstance(x, str) and x.rsplit('/', 1)[-1] in pal]
        # (first the colour NEON's own page for the film draws its title in, where it has one (Exit 8's yellow, Paper Tiger's red),
        # then its palette's: John, 11 Dec 2026, "Each film page title font also has a colour")
        pc = val(o.get('cmsPrimaryColor'))
        if re.match(r'^#[0-9a-fA-F]{6}$', pc):
            cols = [pc.lower()] + [c for c in cols if c.lower() != pc.lower()]
        fi = o.get('featuredImage')
        img = stills.get(slug) or (fi.get('url') if isinstance(fi, dict) else '')
        films.append({'t': html.unescape(str(o['title'])).strip(), 'y': int(y) if y.isdigit() else None, 'd': d, 'u': slug,
                      'img': img or '', 'r': val(o.get('releaseDate')), 'h': val(o.get('headline'))[:400], 'c': cols[:2]})
    films.sort(key=lambda f: (-(f['y'] or 9999), f['t'].lower()))
    return films


def main():
    old = []
    if os.path.exists(OUT):
        try:
            old = json.load(open(OUT, encoding='utf-8')).get('films') or []
        except (OSError, ValueError):
            old = []
    try:
        films = read(fetch(PAGE))
    except Exception as e:
        print('NEON’s list couldn’t be read: %s' % e)
        return 0
    if not films or (old and len(films) < len(old) * .8):
        print('NEON’s list came back with %d films (%d kept): not saved.' % (len(films), len(old)))
        return 0
    json.dump({'from': PAGE, 'at': int(time.time()), 'films': films}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    new = sorted({f['t'] for f in films} - {f.get('t') for f in old})
    print('NEON’s list: %d films%s' % (len(films), ('; new: ' + ', '.join(new[:30])) if old and new else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
