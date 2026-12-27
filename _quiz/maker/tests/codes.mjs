// Wrong codes: a home can try twenty in ten minutes, by whichever way, and then waits. A right one never counts, and one that has opened from there goes on opening. node maker/tests/codes.mjs [part of a name]. It needs no server: the clock is moved by hand
import './cloudflare.mjs';
import fs from 'node:fs';
let T = Date.UTC(2026, 11, 31, 20), bad = 0; Date.now = () => T; const MIN = 6e4;
const same = (a, b, t) => { const v = JSON.stringify(a) === JSON.stringify(b); console.log(v ? 'ok ' : 'NO ', t, v ? '' : `${JSON.stringify(a)} and not ${JSON.stringify(b)}`); if (!v) bad++; };
// A way in answers with a status that an answer can't have here
const Plain = Response; globalThis.Response = class extends Plain { constructor(b, o = {}) { super(b, o.status === 101 ? { ...o, status: 200 } : o); if (o.status === 101) Object.defineProperties(this, { status: { value: 101 }, why: { value: o.webSocket?.why } }); } };
const Asked = Request; globalThis.Request = class extends Asked { constructor(u, o) { super(u, o?.body ? { duplex: 'half', ...o } : o); } };
globalThis.WebSocketPair = function () { const a = {}; return { 0: a, 1: { accept() {}, close(c, why) { a.why = `${c} ${why}`; } } }; };
let n_ = 0; const fresh = async () => (await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(new URL('../worker/worker.js', import.meta.url), 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${new URL(`../worker/${n}.js`, import.meta.url)}'`) + `\n// ${++n_}`).toString('base64'))).default;
// Three quizzes there are, and none besides
const REAL = ['BABAB', 'DADAD', 'GAGAG'], L = 'BDGHKLMNPRTVZ', V = 'AEIOU', wrong = i => [L[i % 13], V[i % 5], L[(i / 13 | 0) % 13], 'E', L[(i / 169 | 0) % 13]].join('');
const env = { DESK: { idFromName: n => n, get: () => ({}) }, QUIZ: { idFromName: n => n, get: n => ({ exists: async () => REAL.includes(n), opens: async () => null, anyNow: async () => false, after: async () => ({ t: 'Quiz' }), anyTime: async () => REAL.includes(n) ? { title: 'Quiz' } : { error: 'none' }, near() {}, lag() {},
  fetch: async r => !REAL.includes(n) ? new Response('{"error":"No quiz"}', { status: 404 }) : r.headers.get('x-ws') ? new Response(null, { status: 101 }) : new Response('{"s":"token"}') }) } };
async function world() {
  const worker = await fresh(), ask = async (ip, method, p, body, live) => { const q = new Request('https://x.example' + p, { method, headers: { 'cf-connecting-ip': ip, ...(live ? { 'x-ws': '1' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }), get = q.headers.get.bind(q.headers); if (live) Object.defineProperty(q.headers, 'get', { value: k => k === 'Upgrade' ? 'websocket' : get(k) }); return worker.fetch(q, env, { waitUntil() {} }); };
  const link = r => !r.why ? 'yes' : /^4000 429 wait \d+$/.test(r.why) ? 'wait' : /^4000 404/.test(r.why) ? 'no' : r.why;
  // Every way of asking whether a code is a quiz: 'yes', 'no' or 'wait'
  return { ask, ways: {
    exists: async (ip, c) => { const r = await ask(ip, 'GET', '/api/exists?code=' + c); return r.status === 429 ? 'wait' : (await r.json()).exists ? 'yes' : 'no'; },
    live: async (ip, c) => link(await ask(ip, 'GET', '/live/' + c, null, true)), also: async (ip, c) => link(await ask(ip, 'GET', '/?live=' + c, null, true)),
    link: async (ip, c) => ({ 200: 'yes', 404: 'no', 429: 'wait' })[(await ask(ip, 'POST', '/link/' + c, { open: 1, v: 1 })).status],
    after: async (ip, c) => { const r = await ask(ip, 'POST', '/api/after', { l: [{ code: c }] }); return r.status === 429 ? 'wait' : (await r.json()).l[0].gone ? 'no' : 'yes'; },
    any: async (ip, c) => ({ 200: 'yes', 404: 'no', 429: 'wait' })[(await ask(ip, 'POST', '/api/any?code=' + c, { op: 'look', me: 'x' })).status]
  } };
}
const TESTS = {
  async 'by every way together, and what a home that waits can still open'() {
    const { ways, ask } = await world(), W = Object.values(ways), all = async (ip, c) => { const o = []; for (const w of W) o.push(await w(ip, c)); return [...new Set(o)].join(); };
    same(await all('1.1.1.1', 'BABAB'), 'yes', 'a quiz opens by every way'); const said = []; for (let i = 0; i < 20; i++) said.push(await W[i % W.length]('1.1.1.1', wrong(i))); same([...new Set(said)], ['no'], 'twenty wrong codes are answered');
    same(await W[0]('1.1.1.1', wrong(20)), 'wait', 'the next isn’t'); same(await all('1.1.1.1', wrong(24)), 'wait', 'nor a 25th, by any way'); same(await all('1.1.1.1', wrong(3)), 'wait', 'nor one that was tried before'); same(await all('1.1.1.1', 'DADAD'), 'wait', 'nor a right one that has never opened from there: that would say that it is right');
    same(await all('1.1.1.1', 'BABAB'), 'yes', 'the quiz they are in goes on opening'); same(await all('2.2.2.2', 'DADAD'), 'yes', 'and another home hears nothing of it');
    same(await (await ask('1.1.1.1', 'GET', '/api/exists?code=DADAD')).json(), { error: 'wait', mins: 10 }, 'a page can say for how long'); T += 9 * MIN; same(await all('1.1.1.1', 'DADAD'), 'wait', 'nine minutes later they still wait'); same([(await (await ask('1.1.1.1', 'GET', '/live/DADAD', null, true)).why), (await (await ask('1.1.1.1', 'POST', '/link/DADAD', { open: 1 })).json()).error], ['4000 429 wait 1', 'wait 1'], 'with a minute to go'); T += MIN + 1; same([await all('1.1.1.1', 'DADAD'), await all('1.1.1.1', wrong(30))], ['yes', 'no'], 'after ten a right code opens and a wrong one is answered');
  },
  async 'what never counts'() {
    const { ways } = await world(), o = {}; for (let i = 0; i < 50; i++) for (const w of ['live', 'link']) if (await ways[w]('3.3.3.3', REAL[i % 3]) !== 'yes') o[w] = 1; for (let i = 0; i < 50; i++) if (await ways.live('3.3.3.3', wrong(1)) !== 'no') o.again = 1; for (let i = 0; i < 40; i++) if (await ways.live('3.3.3.3', ['AAAAA', 'QUIZZ', 'HELLO'][i % 3]) !== 'no') o.never = 1;
    same(o, {}, 'a right code a hundred times, one wrong one fifty times, and words that no code can be'); for (let i = 2; i < 21; i++) if (await ways.live('3.3.3.3', wrong(i)) !== 'no') o.few = 1; same(o, {}, 'nineteen others are answered after all that'); same(await ways.live('3.3.3.3', wrong(21)), 'wait', 'and the one after them isn’t');
  },
  async 'a class behind one address, slowly and all at once'() {
    const { ways } = await world(), o = []; for (let k = 0; k < 6; k++) { for (let i = 0; i < 15; i++) o.push(await ways.live('4.4.4.4', wrong(k * 15 + i))); T += 11 * MIN; } same([...new Set(o)], ['no'], 'fifteen slips in every eleven minutes are never refused');
    same([...new Set(await Promise.all(Array.from({ length: 200 }, () => ways.live('5.5.5.5', 'GAGAG'))))], ['yes'], 'two hundred of them open their quiz at once'); const many = await Promise.all(Array.from({ length: 300 }, (_, i) => ways.live('6.6.6.6', wrong(i)))); same(many.filter(x => x === 'no').length, 20, 'three hundred guesses sent together get twenty answers');
  },
  async 'somebody with many addresses doesn’t free one that waits'() {
    const { ways } = await world(); for (let i = 0; i < 21; i++) await ways.live('7.7.7.7', wrong(i)); let s = ''; for (let i = 0; i < 12000; i++) { await ways.live(`8.${i >> 16}.${i >> 8 & 255}.${i & 255}`, wrong(1)); if (i % 1000 === 0) s += (await ways.live('7.7.7.7', wrong(40)))[0]; } same(s, 'w'.repeat(12), 'it still waits after twelve thousand others');
  },
  async 'a screen that is in already, by requests'() {
    const { ask, ways } = await world(); await ways.link('9.9.9.9', 'BABAB'); for (let i = 0; i < 21; i++) await ways.link('9.9.9.9', wrong(i)); same([(await ask('9.9.9.9', 'POST', '/link/BABAB', { s: 'token', n: 1, m: ['{"open":1}'] })).status, (await ask('9.9.9.9', 'POST', '/link/DADAD', { s: 'token', got: 3 })).status], [200, 200], 'its messages go through while its home waits');
    same((await ask('9.9.9.9', 'POST', '/link/DADAD', { pad: 'x'.repeat(5000), open: 1 })).status, 429, 'and asking to open is seen however it is written');
  }
};
for (const [n, f] of Object.entries(TESTS)) if (n.includes(process.argv[2] || '')) { console.log('--', n); try { await f(); } catch (e) { same(String(e.stack || e).slice(0, 400), '', 'it stopped'); } }
console.log(bad ? `FAILED: ${bad}` : 'All passed'); process.exit(bad ? 1 : 0);
