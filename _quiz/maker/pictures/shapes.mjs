// The outlines of countries, from Natural Earth (public domain) in the npm package world-atlas
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { draw, trace, text, path, INK, BLUE, BIG, WHITE } from './lib.mjs';
const need = createRequire(process.env.ATLAS || import.meta.url), { geoAzimuthalEqualArea, geoCentroid, geoArea } = await import(need.resolve('d3-geo')), topo = await import(need.resolve('topojson-client'));
const world = {}; for (const m of ['50m', '10m']) world[m] = topo.feature(...(t => [t, t.objects.countries])(JSON.parse(fs.readFileSync(need.resolve(`world-atlas/countries-${m}.json`), 'utf8')))).features;
const polys = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
export const land = (name, m = '50m') => { const f = world[m].find(f => f.properties.name === name); if (!f) throw new Error('no country called ' + name); return f; };
const solid = c => ({ type: 'Polygon', coordinates: c });
// The parts of a country worth drawing: the biggest, and what is near it and not tiny. keep: how small a part may be, against the biggest. within: how far off, in degrees
function parts(name, { keep = .012, within = 14, m = '50m', drop } = {}) {
  const l = polys(land(name, m)).map(c => ({ c, a: geoArea(solid(c)), p: geoCentroid(solid(c)) })).sort((a, b) => b.a - a.a), [x, y] = l[0].p, k = Math.cos(y * Math.PI / 180);
  return l.filter(o => o.a >= l[0].a * keep && Math.hypot(((o.p[0] - x + 540) % 360 - 180) * k, o.p[1] - y) < within && !(drop && drop(o.p))).map(o => o.c);
}
// Visvalingam's way of simplifying: the point that makes the smallest triangle with its neighbours goes first
const tri = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
function simple(l, least) {
  l = l.map(p => [...p]); for (;;) { let low = Infinity, at = -1; for (let i = 0; i < l.length; i++) { const a = tri(l[(i + l.length - 1) % l.length], l[i], l[(i + 1) % l.length]); if (a < low) { low = a; at = i; } } if (low >= least || l.length < 5) return l; l.splice(at, 1); }
}
// A line that two countries share is simplified once, so that they still fit together
function shared(rings, least) {
  const key = p => p.map(v => v.toFixed(2)).join(), near = new Map(); for (const r of rings) r.forEach((p, i) => { const k = key(p), s = near.get(k) || new Set(); s.add(key(r[(i + 1) % r.length])).add(key(r[(i + r.length - 1) % r.length])); near.set(k, s); });
  const knot = new Set([...near].filter(([, s]) => s.size > 2).map(([k]) => k)), done = new Map();
  return rings.map(r => {
    const s = r.findIndex(p => knot.has(key(p))); if (s < 0) return simple(r, least); const l = [...r.slice(s), ...r.slice(0, s), r[s]], out = []; let run = [l[0]];
    for (const p of l.slice(1)) { run.push(p); if (knot.has(key(p))) { const a = run.map(key), b = [...a].reverse(), back = a.join() > b.join(), id = (back ? b : a).join('|'); let v = done.get(id); if (!v) { v = open(back ? [...run].reverse() : run, least); done.set(id, v); } out.push(...(back ? [...v].reverse() : v).slice(0, -1)); run = [p]; } }
    return out;
  });
}
function open(l, least) { l = [...l]; for (;;) { let low = Infinity, at = -1; for (let i = 1; i < l.length - 1; i++) { const a = tri(l[i - 1], l[i], l[i + 1]); if (a < low) { low = a; at = i; } } if (at < 0 || low >= least) return l; l.splice(at, 1); } }
// Every point is turned into the page's own, looking straight down at the middle, with north up
const eye = ([x, y]) => geoAzimuthalEqualArea().rotate([-x, -y]).scale(1000).translate([0, 0]).precision(0);
const ringOf = (p, r) => r.slice(0, -1).map(c => p(c)).filter(Boolean);
// A small one is moved a little to the right, as the letter of the choice stands in its bottom left corner
function fitted(rings, [w, h], pad, turn = 0) {
  const left = w > 300 ? 0 : 26;
  if (turn) rings = rings.map(r => r.map(([x, y]) => { const a = turn * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }));
  const all = rings.flat(), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), k = Math.min((w - left - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
  return rings.map(r => r.map(([x, y]) => [(w + left) / 2 + (x - (x0 + x1) / 2) * k, h / 2 + (y - (y0 + y1) / 2) * k]));
}
const rough = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
// One country by itself, in either size
export function shape(name, size = BIG, o = {}) {
  const l = parts(name, o), p = eye(geoCentroid({ type: 'MultiPolygon', coordinates: l })), big = size[0] > 300, rings = fitted(l.flatMap(c => c.map(r => ringOf(p, r))), size, big ? 18 : 12, o.turn).map(r => simple(r, big ? 3 : 2)).filter(r => rough(r) > (big ? 12 : 6));
  return draw(`shape ${name}${o.turn ? ' turned' : ''}${big ? '' : ' small'}`, path(rings.map(trace).join(''), { f: BLUE, s: INK, w: big ? 2.5 : 2, x: ' fill-rule="evenodd"' }), size);
}
// A country and its neighbours. names: [[country, what to write on it, where: longitude and latitude]]. The missing one is hatched, with a question mark at q
export function map(name, q, names, box) {
  const [w, h] = BIG, [[lon0, lat0], [lon1, lat1]] = box, p = eye([(lon0 + lon1) / 2, (lat0 + lat1) / 2]), corners = [[lon0, lat0], [lon1, lat0], [lon0, lat1], [lon1, lat1], [(lon0 + lon1) / 2, lat0], [(lon0 + lon1) / 2, lat1]].map(c => p(c)), k = Math.max(w / (Math.max(...corners.map(c => c[0])) - Math.min(...corners.map(c => c[0]))), h / (Math.max(...corners.map(c => c[1])) - Math.min(...corners.map(c => c[1])))), mx = corners.reduce((s, c) => s + c[0], 0) / 6, my = corners.reduce((s, c) => s + c[1], 0) / 6, put = c => { const q = p(c); return [w / 2 + (q[0] - mx) * k, h / 2 + (q[1] - my) * k]; };
  const on = [], pad = 40;
  for (const f of world['50m']) for (const c of polys(f)) { const [x, y] = geoCentroid(solid(c)); if (Math.abs((x - (lon0 + lon1) / 2 + 540) % 360 - 180) > 60 || Math.abs(y - (lat0 + lat1) / 2) > 50) continue; for (const r of c) { const q = r.slice(0, -1).map(put); if (q.some(([x, y]) => x > -pad && x < w + pad && y > -pad && y < h + pad)) on.push({ f: f.properties.name, r: q }); } }
  const rings = shared(on.map(o => o.r), 5).map(r => cropped(r, -30, -30, w + 30, h + 30)), of = who => rings.map((r, i) => on[i].f === who && r.length > 2 && rough(r) > 20 ? trace(r) : '').join(''), said = names.map(x => x[0]);
  const rest = [...new Set(on.map(o => o.f))].filter(f => f !== name && !said.includes(f)), clip = '<clipPath id="c"><rect width="480" height="320" rx="16"/></clipPath><pattern id="h" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#f2b632"/><rect width="6" height="14" fill="#fff9ec"/></pattern>';
  const label = (t, where, size = 22) => { const [x, y] = put(where); return text(x, y + size * .36, t, size, { halo: size > 30 ? undefined : WHITE }); };
  return draw(`map ${name}`, `${clip}<g clip-path="url(#c)">${path(rest.map(of).join(''), { f: '#e6dfcc', s: '#b5ab92', w: 1.5, x: ' fill-rule="evenodd"' })}${said.map(s => path(of(s), { f: '#a9cbe9', s: INK, w: 2, x: ' fill-rule="evenodd"' })).join('')}${path(of(name), { f: 'url(#h)', s: INK, w: 3, x: ' fill-rule="evenodd"' })}${names.map(([, t, where]) => label(t, where)).join('')}${label('?', q, 46)}</g>`, BIG, { paper: '#eaf3f9' });
}
// The part of a ring inside a box
function cropped(r, x0, y0, x1, y1) {
  for (const [i, v, up] of [[0, x0, 1], [0, x1, 0], [1, y0, 1], [1, y1, 0]]) { const inside = p => up ? p[i] >= v : p[i] <= v, out = []; r.forEach((p, k) => { const q = r[(k + 1) % r.length], cut = () => { const t = (v - p[i]) / (q[i] - p[i]); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }; if (inside(p)) out.push(p); if (inside(p) !== inside(q)) out.push(cut()); }); r = out; if (!r.length) break; }
  return r;
}
