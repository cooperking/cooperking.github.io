// Stars, each where it is in the sky: [hours, degrees, how big it's drawn]. North is at the top, so east is on the left
import { draw, one, circle, path, n } from './lib.mjs';
const STARS = {
  orion: [[5.920, 7.41, 7], [5.418, 6.35, 5.5], [5.533, -.30, 5], [5.603, -1.20, 5.5], [5.679, -1.94, 5.5], [5.242, -8.20, 7], [5.796, -9.67, 5], [5.585, 9.93, 3.5]],
  plough: [[13.792, 49.31, 6], [13.399, 54.93, 5.5], [12.900, 55.96, 6], [12.257, 57.03, 4], [11.897, 53.69, 5.5], [11.031, 56.38, 5.5], [11.062, 61.75, 6]],
  queen: [[1.907, 63.67, 4.5], [1.430, 60.24, 5.5], [.945, 60.72, 6], [.675, 56.54, 6], [.153, 59.15, 6]]
};
// lines: which stars are joined, by their places in the row
function sky(name, lines, high) {
  const l = STARS[name], mid = l.reduce((s, p) => s + p[0], 0) / l.length, low = l.reduce((s, p) => s + p[1], 0) / l.length, flat = l.map(([h, d, r]) => { const a = (h - mid) * Math.PI / 12, e = d * Math.PI / 180, c = low * Math.PI / 180, k = 1 + Math.sin(c) * Math.sin(e) + Math.cos(c) * Math.cos(e) * Math.cos(a); return [-Math.cos(e) * Math.sin(a) / k, -(Math.cos(c) * Math.sin(e) - Math.sin(c) * Math.cos(e) * Math.cos(a)) / k, r]; });
  const X = flat.map(p => p[0]), Y = flat.map(p => p[1]), w = Math.max(...X) - Math.min(...X), h = Math.max(...Y) - Math.min(...Y), s = Math.min(390 / w, high / h), at = flat.map(([x, y, r]) => [240 + (x - (Math.max(...X) + Math.min(...X)) / 2) * s, 160 + (y - (Math.max(...Y) + Math.min(...Y)) / 2) * s, r]);
  const dust = Array.from({ length: 26 }, (_, i) => { const f = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; return [14 + f(1) * 452, 14 + f(2) * 292]; }).filter(([x, y]) => at.every(([a, b]) => Math.hypot(a - x, b - y) > 26));
  return draw('stars ' + name, dust.map(([x, y]) => circle(x, y, 1.4, { f: '#7f8db5' })).join('') + path(lines.map(r => r.map((i, k) => `${k ? 'L' : 'M'}${n(at[i][0])} ${n(at[i][1])}`).join('')).join(''), { s: '#5b6da0', w: 2.5 }) + at.map(([x, y, r]) => circle(x, y, r, { f: '#fdf6dd' })).join(''), undefined, { paper: '#121a33' });
}
one(1, sky('orion', [[7, 0, 4, 6, 5, 2, 1, 7], [4, 3, 2], [0, 1]], 268), 'Eight bright stars joined by lines, taller than they are wide. Three of them stand close together in a slanting row at the middle.', 'You can see these stars on a winter evening. What are they called?', 'Orion', ['The Plough', 'The Twins', 'The Swan'], 'He’s a hunter, and the three stars in a row are his belt.');
one(1, sky('plough', [[0, 1, 2, 3, 4, 5, 6, 3]], 200), 'Seven bright stars joined by lines. Four of them make a box, and the other three a bent handle to the left of it.', 'What do people call these seven stars?', 'The Plough / Plough / The Big Dipper / Big Dipper / The Saucepan / Saucepan / The Great Bear / Great Bear / Ursa Major / The Great Wagon', null, 'The two on the right point up to the North Star. In America, it’s the Big Dipper.');
one(2, sky('queen', [[0, 1, 2, 3, 4]], 170), 'Five bright stars joined by a line that goes down, up, down and up, like the letter W.', 'These five stars are named after a queen in a Greek story. Which queen?', 'Cassiopeia', ['Cleopatra', 'Helen of Troy', 'Penelope'], 'She said that she was more beautiful than the nymphs of the sea, and they minded.');
