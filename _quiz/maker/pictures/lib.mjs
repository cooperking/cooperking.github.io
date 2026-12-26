// What the drawings share. A picture has a working name, which nobody sees; its id is made from that name and says nothing
export const pictures = {}, questions = [];
export const PAPER = '#fff9ec', INK = '#1b2540', BLUE = '#2f6db5', SKY = '#8fc3ea', RED = '#d5442f', GOLD = '#f2b632', GREEN = '#1f8a5f', PALE = '#d9d3c3', WHITE = '#ffffff';
const hash = (t, h = 2166136261) => { for (const c of 'a drawer of odd socks/' + t) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 16, 2246822507); return (h ^ h >>> 13) >>> 0; };
export const idOf = name => 'pic-' + hash(name).toString(36).padStart(7, '0').slice(-6);
export const n = x => String(Math.round(x * 10) / 10);
// A path from a list of points
export const line = (l, shut) => l.map(([x, y], i) => (i ? 'L' : 'M') + n(x) + ' ' + n(y)).join('') + (shut ? 'z' : '');
// The same in whole numbers, each point from the one before, which takes half the room
export const trace = l => { let [x, y] = l[0].map(Math.round), d = `M${x} ${y}`; for (const [a, b] of l.slice(1)) { const p = Math.round(a) - x, q = Math.round(b) - y; if (!p && !q) continue; d += `l${p}${q < 0 ? '' : ' '}${q}`; x += p; y += q; } return d + 'z'; };
export const at = (x, y, h, o = {}) => `<g transform="translate(${n(x)} ${n(y)})${o.r ? ` rotate(${n(o.r)})` : ''}${o.s ? ` scale(${o.s})` : ''}">${h}</g>`;
export const text = (x, y, t, size = 28, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" text-anchor="${o.a || 'middle'}" fill="${o.f || INK}"${o.halo ? ` stroke="${o.halo}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"` : ''}>${t}</text>`;
export const circle = (x, y, r, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"${look(o)}/>`;
export const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${o.rx ? ` rx="${n(o.rx)}"` : ''}${look(o)}/>`;
export const path = (d, o = {}) => `<path d="${d}"${look(o)}/>`;
export const look = o => (o.f !== undefined ? ` fill="${o.f}"` : '') + (o.s ? ` stroke="${o.s}"` : '') + (o.w ? ` stroke-width="${n(o.w)}"` : '') + (o.dash ? ` stroke-dasharray="${o.dash}"` : '') + (o.t ? ` transform="${o.t}"` : '') + (o.o !== undefined ? ` opacity="${o.o}"` : '') + (o.x || '');
// The sizes: a picture for a question, one of the four to choose from, and a low one for a question that has four below it
export const BIG = [480, 320], SMALL = [240, 180], WIDE = [480, 190];
// Keeps a drawing under its name and gives its id. Every one stands on a card of its own, so it looks the same whatever the page is wearing
export function draw(name, body, [w, h] = BIG, o = {}) {
  const id = idOf(name), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Verdana,'DejaVu Sans',Arial,sans-serif" stroke-linecap="round" stroke-linejoin="round" fill="none">${o.bare ? '' : `<rect width="${w}" height="${h}" rx="${w > 300 ? 16 : 10}" fill="${o.paper || PAPER}"/>`}${body}</svg>`;
  if (pictures[id] && pictures[id].name !== name) throw new Error(`two drawings have the id ${id}`); if (pictures[id] && pictures[id].svg !== svg) throw new Error(`two drawings are called ${name}`);
  pictures[id] = { name, svg }; return id;
}
// A picture that goes with a question. alt: what is in it, in words that don't give the answer away
export const pic = (id, alt) => ({ k: 'pic', id, alt });
export const ask = q => { questions.push(q); return q; };
// Four pictures to choose from: [[id, name, alt, right, words that everybody sees under it]]
export const four = (lv, t, l, n, more = {}) => ask({ lv, t, y: 'pics', x: { l: l.map(([id, name, alt, r, say]) => ({ k: 'pic', id, t: name, alt, ...(say ? { say } : {}), ...(r ? { r: 1 } : {}) })) }, ...(n ? { n } : {}), ...more });
// The same order every time, that nobody can see a pattern in
export const mixed = (l, seed) => l.map((v, i) => [hash(seed + i), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const one = (lv, id, alt, t, a, o, n, more = {}) => ask({ lv, t, m: pic(id, alt), a, ...(o ? { o: mixed([a.split(' / ')[0], ...o], t + a) } : {}), ...(n ? { n } : {}), ...more });
export const truth = (lv, id, alt, t, yes, n, w = ['True', 'False'], more = {}) => ask({ lv, t, m: pic(id, alt), y: 'truth', x: { r: yes ? 0 : 1, w }, ...(n ? { n } : {}), ...more });
