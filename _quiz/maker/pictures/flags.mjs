// Flags that can be drawn exactly from plain shapes, in their own proportions
import { draw, one, four, circle, line, n, INK, BIG, SMALL } from './lib.mjs';
const R = (x, y, w, h, f) => `<path fill="${f}" d="M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z"/>`;
const down = (w, h, l) => { const all = l.reduce((s, x) => s + (x[1] || 1), 0); let y = 0; return l.map(([f, k = 1]) => { const o = R(0, y, w, h * k / all, f); y += h * k / all; return o; }).join(''); };
const across = (w, h, l) => { let x = 0; const all = l.reduce((s, x) => s + (x[1] || 1), 0); return l.map(([f, k = 1]) => { const o = R(x, 0, w * k / all, h, f); x += w * k / all; return o; }).join(''); };
export const star = (x, y, r, f, turn = 0) => `<path fill="${f}" d="${line(Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90 + turn) * Math.PI / 180, k = i % 2 ? r * .381966 : r; return [x + k * Math.cos(a), y + k * Math.sin(a)]; }), true)}"/>`;
// A Nordic cross. l: the widths of the pieces from the pole, t: from the top; the middle one of three is the cross, and of five the cross within its edging
const nordic = (l, t, field, c1, c2) => { const w = l.reduce((a, b) => a + b), h = t.reduce((a, b) => a + b), k = l.length === 5, u = s => [s[0], k ? s[1] + s[2] + s[3] : s[1]]; let o = R(0, 0, w, h, field); const [x, a] = u(l), [y, b] = u(t); o += R(x, 0, a, h, c1) + R(0, y, w, b, c1); if (k) o += R(x + l[1], 0, l[2], h, c2) + R(0, y + t[1], w, t[2], c2); return [w, h, o]; };
const W = '#ffffff', K = '#000000';
// [width, height, drawing, its colours in a few words for under a small one]
const F = {
  Japan: [300, 200, R(0, 0, 300, 200, W) + circle(150, 100, 60, { f: '#bc002d' }), 'red on white'],
  Bangladesh: [300, 180, R(0, 0, 300, 180, '#006a4e') + circle(135, 90, 60, { f: '#f42a41' }), 'red on green'],
  Italy: [300, 200, across(300, 200, [['#008c45'], ['#f4f5f0'], ['#cd212a']]), 'green, white, red'],
  Ireland: [400, 200, across(400, 200, [['#169b62'], [W], ['#ff883e']]), 'green, white, orange'],
  'Ivory Coast': [300, 200, across(300, 200, [['#ff8200'], [W], ['#009a44']]), 'orange, white, green'],
  Nigeria: [400, 200, across(400, 200, [['#008751'], [W], ['#008751']]), 'green, white, green'],
  France: [300, 200, across(300, 200, [['#000091'], [W], ['#e1000f']]), 'blue, white, red'],
  Peru: [300, 200, across(300, 200, [['#d91023'], [W], ['#d91023']]), 'upright red, white, red'],
  Belgium: [300, 260, across(300, 260, [[K], ['#fdda24'], ['#ef3340']]), 'black, yellow, red'],
  Netherlands: [300, 200, down(300, 200, [['#ae1c28'], [W], ['#21468b']]), 'red, white, dark blue'],
  Luxembourg: [300, 180, down(300, 180, [['#ed2939'], [W], ['#00a1de']]), 'red, white, light blue'],
  Germany: [300, 180, down(300, 180, [[K], ['#dd0000'], ['#ffce00']]), 'black, red, gold'],
  Austria: [300, 200, down(300, 200, [['#ed2939'], [W], ['#ed2939']]), 'red, white, red'],
  Latvia: [400, 200, down(400, 200, [['#9d2235', 2], [W], ['#9d2235', 2]]), 'dark red, thin white'],
  Poland: [320, 200, down(320, 200, [[W], ['#dc143c']]), 'white, red'],
  Hungary: [400, 200, down(400, 200, [['#ce2939'], [W], ['#477050']]), 'red, white, green'],
  Bulgaria: [300, 180, down(300, 180, [[W], ['#00966e'], ['#d62612']]), 'white, green, red'],
  Estonia: [330, 210, down(330, 210, [['#0072ce'], [K], [W]]), 'blue, black, white'],
  Colombia: [300, 200, down(300, 200, [['#fcd116', 2], ['#003893'], ['#ce1126']]), 'yellow, blue, red'],
  Thailand: [300, 200, down(300, 200, [['#a51931'], ['#f4f5f8'], ['#2d2a4a', 2], ['#f4f5f8'], ['#a51931']]), 'red, white, wide blue'],
  Mauritius: [300, 200, down(300, 200, [['#ea2839'], ['#1a206d'], ['#ffd500'], ['#00a551']]), 'red, blue, yellow, green'],
  Botswana: [300, 200, down(300, 200, [['#75aadb', 9], [W], [K, 4], [W], ['#75aadb', 9]]), 'light blue, black'],
  Ghana: [300, 200, down(300, 200, [['#ce1126'], ['#fcd116'], ['#006b3f']]) + star(150, 103.5, 36.9, K), 'red, gold, green, star'],
  Jamaica: [400, 200, R(0, 0, 400, 200, K) + '<path fill="#009b3a" d="M0 0L400 200H0L400 0z"/><path stroke="#fed100" stroke-width="40" stroke-linecap="butt" d="M0 0L400 200M400 0L0 200"/>', 'gold cross, green, black'],
  Kuwait: [400, 200, down(400, 200, [['#007a3d'], [W], ['#ce1126']]) + '<path fill="#000" d="M0 0L100 66.7V133.3L0 200z"/>', 'green, white, red, black'],
  Czechia: [300, 200, down(300, 200, [[W], ['#d7141a']]) + '<path fill="#11457e" d="M0 0L150 100L0 200z"/>', 'white, red, blue'],
  Vietnam: [300, 200, R(0, 0, 300, 200, '#da251d') + star(150, 100, 60, '#ffff00'), 'yellow star on red'],
  Laos: [300, 200, down(300, 200, [['#ce1126'], ['#002868', 2], ['#ce1126']]) + circle(150, 100, 40, { f: W }), 'red, blue, white disc'],
  Chile: [300, 200, down(300, 200, [[W], ['#da291c']]) + R(0, 0, 100, 100, '#0032a0') + star(50, 50, 25, W), 'white, red, blue corner'],
  Greece: [270, 180, down(270, 180, '101010101'.split('').map(x => [x === '1' ? '#0d5eaf' : W])) + R(0, 0, 100, 100, '#0d5eaf') + R(40, 0, 20, 100, W) + R(0, 40, 100, 20, W), 'blue and white'],
  Switzerland: [200, 200, R(0, 0, 200, 200, '#da291c') + R(81.25, 37.5, 37.5, 125, W) + R(37.5, 81.25, 125, 37.5, W), 'white cross on red'],
  England: [300, 180, R(0, 0, 300, 180, W) + R(132, 0, 36, 180, '#ce1124') + R(0, 72, 300, 36, '#ce1124'), 'red cross on white'],
  Scotland: [300, 180, R(0, 0, 300, 180, '#005eb8') + `<path stroke="#fff" stroke-width="36" stroke-linecap="butt" d="M-15 -9L315 189M315 -9L-15 189"/>`, 'white cross on blue'],
  Denmark: [...nordic([12, 4, 21], [12, 4, 12], '#c8102e', W), 'white cross on red'],
  Sweden: [...nordic([5, 2, 9], [4, 2, 4], '#006aa7', '#fecc02'), 'yellow cross on blue'],
  Finland: [...nordic([5, 3, 10], [4, 3, 4], W, '#002f6c'), 'blue cross on white'],
  Norway: [...nordic([6, 1, 2, 1, 12], [6, 1, 2, 1, 6], '#ba0c2f', W, '#00205b'), 'red, with a blue cross'],
  Iceland: [...nordic([7, 1, 2, 1, 14], [7, 1, 2, 1, 7], '#02529c', W, '#dc1e35'), 'blue, with a red cross']
};
// The Union Jack, with or without the red of St Patrick
const jack = (red = true) => `<clipPath id="j"><path d="M200 100h200v100zv100h-200zh-200v-100zv-100h200z"/></clipPath>${R(0, 0, 400, 200, '#012169')}<path stroke="#fff" stroke-width="40" stroke-linecap="butt" d="M0 0L400 200M400 0L0 200"/>${red ? '<path stroke="#c8102e" stroke-width="26.7" stroke-linecap="butt" clip-path="url(#j)" d="M0 0L400 200M400 0L0 200"/>' : ''}${R(166.7, 0, 66.6, 200, W)}${R(0, 66.7, 400, 66.6, W)}${R(180, 0, 40, 200, '#c8102e')}${R(0, 80, 400, 40, '#c8102e')}`;
// Colours as greys of the same brightness
const grey = t => t.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/g, (m, c) => { if (c.length === 3) c = c.replace(/./g, '$&$&'); const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)), v = Math.round(.3 * r + .59 * g + .11 * b).toString(16).padStart(2, '0'); return '#' + v + v + v; });

// A flag as big as fits, with an edge round it. o: turn, tone
function hung(name, key, size, [w, h, body], o = {}) {
  const big = size[0] > 300, bw = big ? 440 : 196, bh = big ? 284 : 152, k = Math.min(bw / w, bh / h), fw = w * k, fh = h * k, x = (size[0] - fw) / 2, y = (size[1] - fh) / 2;
  const inner = `<g clip-path="url(#f)"><g transform="scale(${(k).toFixed(4)})">${o.tone ? o.tone(body) : body}</g></g>`, turned = o.turn === 'over' ? ` translate(${n(fw)} ${n(fh)}) rotate(180)` : o.turn === 'back' ? ` translate(${n(fw)} 0) scale(-1 1)` : '';
  return draw(name, `<clipPath id="f"><rect width="${n(fw)}" height="${n(fh)}" rx="2"/></clipPath><g transform="translate(${n(x)} ${n(y)})${turned}">${inner}<rect width="${n(fw)}" height="${n(fh)}" rx="2" stroke="${INK}" stroke-width="${big ? 2.5 : 2}"/></g>`, size);
}
const big = (c, o = {}) => hung(`flag ${c}${o.key ? ' ' + o.key : ''}`, c, BIG, o.of || F[c], o), small = c => hung(`flag ${c} small`, c, SMALL, F[c]);
const row = (lv, t, right, others, n, more) => four(lv, t, [right, ...others].map((c, i) => [small(c), c, ALT[c], !i, F[c][3]]), n, more);
const ALT = {
  Ireland: 'Three upright stripes: green, white and orange', 'Ivory Coast': 'Three upright stripes: orange, white and green', Italy: 'Three upright stripes: green, white and red', Nigeria: 'Three upright stripes: green, white and green', France: 'Three upright stripes: blue, white and red', Peru: 'Three upright stripes: red, white and red', Belgium: 'Three upright stripes: black, yellow and red',
  Netherlands: 'Three stripes, from the top: red, white and dark blue', Luxembourg: 'Three stripes, from the top: red, white and light blue', Austria: 'Three stripes, from the top: red, white and red', Germany: 'Three stripes, from the top: black, red and gold', Hungary: 'Three stripes, from the top: red, white and green', Bulgaria: 'Three stripes, from the top: white, green and red', Latvia: 'A thin white stripe between two wide ones of dark red', Poland: 'Two stripes: white above red', Estonia: 'Three stripes, from the top: blue, black and white',
  Switzerland: 'A square red flag with a white cross in the middle', England: 'A red cross on white, from edge to edge', Scotland: 'A white cross on blue, from corner to corner', Denmark: 'A white cross on red, from edge to edge, nearer the left', Finland: 'A blue cross on white, from edge to edge, nearer the left', Sweden: 'A yellow cross on blue, from edge to edge, nearer the left', Norway: 'A blue cross with white edges on red, nearer the left', Iceland: 'A red cross with white edges on blue, nearer the left', Greece: 'Blue and white stripes, with a white cross on blue in the corner',
  Ghana: 'Three stripes, from the top: red, gold and green, with a black star in the middle', Botswana: 'Light blue, with a black stripe edged in white across the middle', Jamaica: 'A gold cross from corner to corner, with green above and below it and black at the sides', Mauritius: 'Four stripes, from the top: red, blue, yellow and green'
};
const say = (lv, c, t, alt, a, o, n, more) => one(lv, big(c), alt, t, a, o, n, more);

say(1, 'Japan', 'A red disc in the middle of a white flag. Whose is it?', 'A white flag with a red disc in the middle.', 'Japan', ['China', 'Poland', 'Canada'], 'The disc is the Sun.', { f: 'japanflag' });
say(2, 'Bangladesh', 'A red disc on green. Whose flag is this?', 'A green flag with a red disc, a little left of the middle.', 'Bangladesh', ['Pakistan', 'Brazil', 'Portugal'], 'The disc is a little nearer the pole, so that it looks as if it’s in the middle when the flag flies.');
say(1, 'Jamaica', 'A gold cross on green and black. Whose flag is this?', 'A gold cross from corner to corner, with green above and below it and black at the sides.', 'Jamaica', ['Kenya', 'South Africa', 'Barbados'], 'There’s no red, white or blue in it. No other country’s flag can say that.');
say(3, 'Estonia', 'From the top, it’s blue, black and white. Whose flag is this?', 'Three stripes, from the top: blue, black and white.', 'Estonia', ['Finland', 'Lithuania', 'Argentina']);
say(3, 'Botswana', 'Light blue, with a black stripe edged in white. Whose flag is this?', 'A light blue flag with a black stripe across the middle, which has a thin white line on each side.', 'Botswana', ['The Bahamas', 'Fiji', 'Tanzania'], 'The blue stands for rain, which it doesn’t get much of.');
say(2, 'Colombia', 'Yellow, blue and red, with nothing else on it. Whose flag is this?', 'Three stripes: a wide yellow one at the top, then blue, then red.', 'Colombia', ['Romania', 'Spain', 'Armenia'], 'Ecuador’s has the same stripes, with its coat of arms in the middle.', { age: 13 });
say(2, 'Thailand', 'Red, white, a wide blue stripe, white and red. Whose flag is this?', 'Five stripes, from the top: red, white, blue, white and red. The blue one is twice as wide.', 'Thailand', ['Cuba', 'The Netherlands', 'Iceland'], 'It looks the same upside down, so nobody can hang it the wrong way up.', { age: 13 });
say(2, 'Ghana', 'From the top, it’s red, gold and green, with a black star. Whose flag is this?', 'Three stripes, from the top: red, gold and green, with a black star in the middle.', 'Ghana', ['Ethiopia', 'Bolivia', 'Senegal'], 'The football team is called the Black Stars.', { age: 13 });
say(3, 'Mauritius', 'Red, blue, yellow and green. Which island’s flag is this?', 'Four stripes, from the top: red, blue, yellow and green.', 'Mauritius', ['Madagascar', 'Malta', 'Sri Lanka']);
say(3, 'Kuwait', 'Green, white and red, with a black shape at the pole. Whose flag is this?', 'Three stripes, from the top: green, white and red. At the left is a black shape that gets narrower to the right.', 'Kuwait', ['Kenya', 'Iran', 'Bulgaria']);
say(2, 'Czechia', 'White above red, with a blue triangle at the pole. Whose flag is this?', 'White above red, with a blue triangle that comes in from the left to the middle.', 'Czechia', ['Slovenia', 'Chile', 'Poland'], undefined, { age: 13 });
say(1, 'Sweden', 'A gold cross on blue. Whose flag is this?', 'A gold cross on blue, from edge to edge, nearer the left.', 'Sweden', ['Finland', 'Scotland', 'Ukraine'], 'The Nordic countries all have the same cross, each in its own colours.');
say(2, 'Belgium', 'Black, gold and red, side by side. Whose flag is this?', 'Three upright stripes: black, gold and red.', 'Belgium', ['Germany', 'Spain', 'Uganda'], 'Germany has the same three colours, but lying down and in another order.');
say(2, 'Nigeria', 'Green, white and green, side by side. Whose flag is this?', 'Three upright stripes: green, white and green.', 'Nigeria', ['Pakistan', 'Ireland', 'Saudi Arabia'], 'A student drew it, for a competition.');

row(1, 'Which of these is Scotland’s flag?', 'Scotland', ['England', 'Finland', 'Greece']);
row(1, 'Which of these is Ireland’s flag?', 'Ireland', ['Ivory Coast', 'Italy', 'Nigeria'], 'The one with the same colours the other way round is Ivory Coast’s.');
row(3, 'Which of these is the flag of the Netherlands?', 'Netherlands', ['Luxembourg', 'France', 'Hungary'], 'Luxembourg’s is much the same, with a lighter blue.');
row(2, 'Which of these is Norway’s flag?', 'Norway', ['Iceland', 'Denmark', 'Sweden'], 'Iceland’s is the same with the red and the blue changed over.');
row(2, 'Which of these is Austria’s flag?', 'Austria', ['Latvia', 'Peru', 'Poland']);
{ const tri = (l, s) => hung('flag german ' + s, '', SMALL, [300, 180, down(300, 180, [...l].map(c => [{ b: K, r: '#dd0000', g: '#ffce00' }[c]]))]), say_ = s => 'Three stripes, from the top: ' + s.replace(/, (\w+)$/, ' and $1'); four(2, 'Which of these is Germany’s flag? They all have the right colours.', [['brg', 'black, red, gold', 1], ['bgr', 'black, gold, red'], ['grb', 'gold, red, black'], ['rbg', 'red, black, gold']].map(([l, s, r]) => [tri(l, s), r ? 'Germany' : '', say_(s), r, s])); }


// Something left out
const lost = (lv, c, body, alt, t, a, o, n) => one(lv, hung(`flag ${c} without`, c, BIG, [F[c][0], F[c][1], body]), alt, t, a, o, n);
lost(2, 'Vietnam', R(0, 0, 300, 200, '#da251d'), 'A plain red flag.', 'This is Vietnam’s flag with one thing missing. What should be in the middle?', 'A yellow star', ['A white crescent', 'A black star', 'A white disc']);
lost(1, 'Switzerland', R(0, 0, 200, 200, '#da291c'), 'A plain red square.', 'This is Switzerland’s flag with one thing missing. What is it?', 'A white cross', ['A yellow star', 'A cuckoo clock', 'A black eagle'], 'It’s one of only two countries with a square flag. The other is Vatican City.');
lost(3, 'Laos', down(300, 200, [['#ce1126'], ['#002868', 2], ['#ce1126']]), 'A wide blue stripe between two red ones.', 'This is the flag of Laos with one thing missing. What should be in the middle?', 'A white disc', ['A yellow star', 'A white elephant', 'A red dragon']);
lost(2, 'Chile', down(300, 200, [[W], ['#da291c']]) + R(0, 0, 100, 100, '#0032a0'), 'White above red, with a plain blue square in the top left corner.', 'This is Chile’s flag with one thing missing. What should be in the blue corner?', 'A white star', ['A yellow sun', 'A white cross', 'A crescent moon']);
one(2, hung('union without', '', BIG, [400, 200, jack(false)]), 'A red cross edged in white over a white cross from corner to corner, on blue.', 'Something is missing from this Union Jack. What?', 'Red lines from corner to corner', ['A white cross', 'Two more stars', 'A green stripe'], 'It looked like this until 1801, when the red cross of St Patrick was put in for Ireland.');
one(1, hung('union grey', '', BIG, [400, 200, jack()], { tone: grey }), 'A flag in shades of grey. It has a cross with edges, over another cross from corner to corner.', 'The colours have been taken out of this flag. Whose is it?', 'United Kingdom', ['Norway', 'United States', 'Greece']);
one(2, big('Greece', { key: 'grey', tone: grey }), 'A flag in shades of grey: nine stripes, dark and light, and a light cross in the top left corner.', 'The colours have been taken out of this flag. Whose is it?', 'Greece', ['Denmark', 'Uruguay', 'Finland'], 'It’s blue and white, with nine stripes.');
one(2, big('Poland'), 'Two stripes: white above red.', 'This is Poland’s flag. Which of these has it upside down?', 'Indonesia', ['Austria', 'Japan', 'Singapore'], 'Monaco’s would be right as well. It’s the same as Indonesia’s, only not so wide.');
one(2, big('Ireland', { key: 'behind', turn: 'back' }), 'Three upright stripes: orange, white and green.', 'This is Ireland’s flag, seen from behind. Whose does it look like from there?', 'Ivory Coast', ['Italy', 'India', 'Mexico'], 'Ivory Coast’s own is orange, white and green, but not so wide.');

// One that isn't like the others
row(1, 'Three of these flags belong to countries in the far north of Europe. Which one doesn’t?', 'England', ['Denmark', 'Finland', 'Iceland'], 'All the Nordic countries have a cross with its upright nearer the pole.');
row(2, 'In three of these countries most people speak German. In which one don’t they?', 'Belgium', ['Germany', 'Austria', 'Switzerland'], 'Belgium has some German speakers, in the east. Most people there speak Dutch or French.');
row(2, 'Three of these flags are from Africa. Which one isn’t?', 'Jamaica', ['Ghana', 'Botswana', 'Mauritius']);
{ const made = hung('flag made up', '', SMALL, [300, 200, across(300, 200, [['#6b2fa0'], [W], ['#ff8200']])]); four(1, 'Three of these are the flags of countries. Which one has been made up?', [[made, 'Nobody’s', 'Three upright stripes: purple, white and orange', 1, 'purple, white, orange'], ...['France', 'Belgium', 'Ireland'].map(c => [small(c), c, ALT[c], 0, F[c][3]])], 'Hardly any country has purple in its flag. For a long time the dye cost a fortune.'); }
