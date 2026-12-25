// Tests the quiz service against a local copy. One command: node maker/tests/run.mjs [part of a test's name]
// QUIZ_API: the service's address (http://localhost:8251 if not given)
// A quiz is made with QUIZ_PASSWORD if it is set, or else by the newquiz of the kit.py in the folder QUIZ_KIT (the one above maker/ if not given)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
const API = process.env.QUIZ_API || 'http://localhost:8251', KIT = process.env.QUIZ_KIT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(API + '/')) { console.error('These tests are only for a local copy.'); process.exit(2); }
const nap = ms => new Promise(r => setTimeout(r, ms));
const say = [];let failed = 0;
const ok = (v, t) => { if (!v) { failed++; say.push('   FAILED: ' + t); } };
const same = (a, b, t) => ok(JSON.stringify(a) === JSON.stringify(b), `${t}: ${JSON.stringify(a)} should be ${JSON.stringify(b)}`);
async function call(method, p, body, key, headers = {}) {
  const r = await fetch(API + p, { method, headers: { ...(key ? { authorization: 'Bearer ' + key } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  return [r.status, await r.json().catch(() => null)];
}
// ---- A quiz of four rounds. Every answer has SECRET in it, so one that gets out is easy to see
const Q = (t, a, o) => ({ t, a: 'SECRET ' + a, n: 'SECRET note', p: 1, ...(o ? { o: [...o, 'SECRET ' + a] } : {}) });
const R = (id, name, q, more = {}) => ({ id, name, c: 0, art: 0, show: 'theme', ask: '', late: false, eg: [], q, bonus: null, ...more });
const quiz = () => ({ v: 1, title: 'Test', theme: 'party', me: 'Alex', answers: 'phones', cams: true, after: 2, when: 1800000000000, intro: { on: false }, interval: { on: false }, prank: { on: false }, win: { on: false },
  rounds: [R('rnd00001', 'One', [Q('Q1', 'A1', ['x', 'y']), Q('Q2', 'A2')]), R('rnd00002', 'Two', [Q('Q3', 'A3', ['HIDDENOPTION', 'z']), Q('Q4', 'A4')], { bonus: Q('QB', 'AB', ['b1', 'b2']) }), R('rnd00003', 'Three', [Q('Q5', 'A5')], { show: 'each' }), R('rnd00004', 'Four', Array.from({ length: 10 }, (_, i) => Q('N' + i, 'B' + i)))] });
async function make(change = {}) {
  const z = { ...quiz(), ...change };
  if (process.env.QUIZ_PASSWORD) { const [, o] = await call('POST', '/api/new', { password: process.env.QUIZ_PASSWORD, quiz: z }); if (!o?.code) throw new Error('no quiz: ' + JSON.stringify(o)); return [o.code, o.key]; }
  const py = 'import sys,json\nsys.path.insert(0,sys.argv[1])\nimport kit\nkit.API=sys.argv[3]\nprint(json.dumps(kit.newquiz(**json.loads(sys.argv[2]))))';
  return JSON.parse(execFileSync('python3', ['-c', py, KIT, JSON.stringify(z), API], { encoding: 'utf8' }).trim().split('\n').at(-1));
}
// Adds a quizmaster and gives them round two
async function second(code, key, round = 'rnd00002') {
  const [, a] = await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Sam' }, key), m = a.masters.at(-1);
  await call('POST', '/api/masters?code=' + code, { op: 'give', round, to: m.id }, key);
  return m;
}
const all = new Set();
function screen(code, o = {}) {
  const w = new WebSocket(`${API.replace(/^http/, 'ws')}/live/${code}`), s = { w, log: [], at: [], shut: null, send: m => w.send(JSON.stringify(m)) };
  all.add(s);
  w.onmessage = e => { if (e.data === 'pong') return s.pong = true; const m = JSON.parse(e.data); s.log.push(m); s.at.push(performance.now()); o.on?.(m, s); };
  w.onclose = e => { s.shut = e; };
  s.open = new Promise((y, n) => { w.onopen = y; w.onerror = () => n(new Error('link refused')); });
  s.until = async (f, what = 'a message', ms = 5000, from = 0) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.log.slice(from).find(f); if (m) return m; } throw new Error('never came: ' + what); };
  let n = 0; s.ask = async (op, x = {}) => { const k = 1000 + ++n; s.send({ rtc: { n: k, op, ...x } }); return (await s.until(m => m.rtc?.re === k, op, 9000)).rtc; };
  s.close = () => w.close();
  return s;
}
const control = async (code, key) => { const s = screen(code); await s.open; s.send({ key }); s.hello = await s.until(m => m.host, 'control page let in'); return s; };
const player = async (code, team, o) => { const s = screen(code, o); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); if (team) { const n = s.log.length; s.send({ join: typeof team === 'string' ? { n: team } : team }); s.team = (await s.until(m => m.team, 'team', 5000, n)).team; } return s; };
const frame = (t, o = {}) => ({ v: 1, k: 'q', title: 'Test', theme: 'party', t, i: 0, open: [], ...o });
const middle = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))];

const draw = i => ({ t: 'Draw ' + i, a: 'SECRET drawing', n: '', p: 1, y: 'draw', x: { say: 'HOWTODRAW' } });
// A small photograph's bones: its size, and the notes a camera leaves, with a place in them
function jpeg(w, h, turn = 1) {
  const note = Buffer.concat([Buffer.from('Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0', 'latin1'), Buffer.from([turn, 0, 0, 0, 0, 0, 0]), Buffer.from('GPSPLACE')]), seg = (k, b) => Buffer.concat([Buffer.from([255, k, (b.length + 2) >> 8, (b.length + 2) & 255]), b]);
  return Buffer.concat([Buffer.from([255, 216]), seg(0xe0, Buffer.from('JFIF\0')), seg(0xe1, note), seg(0xc0, Buffer.from([8, h >> 8, h & 255, w >> 8, w & 255, 3, 0, 0])), seg(0xda, Buffer.from([1, 2, 3])), Buffer.alloc(500, 7), Buffer.from([255, 217])]);
}
// The service's own parts, to test on their own, and one quiz's object with storage and screens that are only here
const inside = async () => { const t = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../worker/worker.js'), 'utf8').replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }') + '\nexport { photo, quickest };'; return import('data:text/javascript;base64,' + Buffer.from(t).toString('base64')); };
globalThis.WebSocketRequestResponsePair ||= class {};
function object(Quiz, start, sockets = []) {
  const store = new Map(Object.entries(start)); store.alarm = 0;
  const storage = { async get(k) { return Array.isArray(k) ? new Map(k.filter(x => store.has(x)).map(x => [x, structuredClone(store.get(x))])) : structuredClone(store.get(k)); }, async put(k, v) { for (const [x, y] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) store.set(x, structuredClone(y)); }, async delete(k) { for (const x of [k].flat()) store.delete(x); }, async list({ prefix }) { return new Map([...store].filter(([k]) => k.startsWith(prefix))); }, async getAlarm() { return store.alarm || null; }, async setAlarm(t) { store.alarm = t; }, async deleteAlarm() { store.alarm = 0; }, async deleteAll() { store.clear(); } };
  const q = new Quiz({ storage, getWebSockets: () => sockets, setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: () => null }, {});
  return { q, store, socket(a) { let att = { at: Date.now(), pid: 'p' + sockets.length, ...a }; const w = { readyState: 1, got: [], send(t) { this.got.push(JSON.parse(t)); }, close() {}, serializeAttachment(x) { att = structuredClone(x); }, deserializeAttachment: () => structuredClone(att) }; sockets.push(w); return w; } };
}

const TESTS = {
  // ---- Load
  async 'load: 25 screens, all answering, reactions, two control pages and three quizmasters'() {
    const [code, key] = await make(), sam = await second(code, key), extra = await second(code, key, 'rnd00003');
    const hosts = [await control(code, key), await control(code, key), await control(code, sam.key), await control(code, extra.key)];
    const late = [], sent = {}, people = await Promise.all(Array.from({ length: 25 }, (_, i) => player(code, 'Team ' + (i % 12), { on: m => { if (m.frame?.t in sent) late.push(performance.now() - sent[m.frame.t]); } })));
    hosts[0].send({ ops: [[['pos'], 'rrnd00004'], [['i'], 0], [['who'], 'main'], [['order'], people.slice(0, 12).map(p => p.team.id)]] });
    const open = [{ id: 'rnd00004', k: 10 }]; hosts[0].send({ frame: frame('open', { open }) }); await Promise.all(people.map(p => p.until(m => m.frame?.t === 'open', 'the round opening')));
    for (let k = 0; k < 20; k++) {
      sent['S' + k] = performance.now(); hosts[0].send({ ops: [[['i'], k]], frame: frame('S' + k, { open }) }); hosts[1].send({ frame: frame('S' + k, { open }) });
      people.forEach((p, i) => { p.send({ ans: { r: 'rnd00004', q: k % 10, t: `t${k} ${i}` } }); if (i % 3 === k % 3) p.send({ react: k % 8 }); });
      await nap(60);
    }
    const all = () => late.length === 500 && people.reduce((n, p) => n + p.log.filter(m => m.kept).length, 0) === 500 && hosts.slice(0, 2).every(h => h.log.filter(m => m.ans).length === 500); for (const end = Date.now() + 15000; Date.now() < end && !all();) await nap(50);
    // A busy computer is given longer, in proportion to how busy it is
    const most = 400 * Math.max(1, os.loadavg()[0] / os.cpus().length); same(late.length, 500, 'screens that arrived'); const slow = middle(late, .95); ok(slow < most, `95% of screens within ${most.toFixed(0)} ms (${slow.toFixed(0)} ms)`);
    say.push(`   a screen reaches everyone: half in ${middle(late, .5).toFixed(0)} ms, 95% in ${slow.toFixed(0)} ms, the last in ${Math.max(...late).toFixed(0)} ms`);
    same(people.reduce((n, p) => n + p.log.filter(m => m.kept).length, 0), 500, 'answers stored');
    same(hosts[0].log.filter(m => m.ans).length, 500, 'answers at the first control page'); same(hosts[1].log.filter(m => m.ans).length, 500, 'answers at the second');
    same(hosts[2].log.filter(m => m.ans).length, 0, 'answers at another quizmaster’s page');
    const again = await control(code, key); same(Object.keys(again.hello.answers).length, 12, 'teams with answers'); for (const a of Object.values(again.hello.answers)) same(Object.keys(a.rnd00004).length, 10, 'answers of a team');
  },
  async 'load: thirty teams drawing at once, and what a control page is given afterwards'() {
    const [code, key] = await make({ rounds: [R('rnd00001', 'Draw', Array.from({ length: 12 }, (_, i) => draw(i)), { show: 'each' })] }), h = await control(code, key), people = await Promise.all(Array.from({ length: 30 }, (_, i) => player(code, 'Team ' + i))), big = (i, q, v) => `${i}/${q}/${v}/`.padEnd(11990, 'M1,2L3,4é');
    for (let q = 0; q < 12; q++) { h.send({ frame: frame('D' + q, { rid: 'rnd00001', open: [{ id: 'rnd00001', k: q + 1, only: q }] }) }); await Promise.all(people.map(p => p.until(m => m.frame?.t === 'D' + q, 'question ' + q, 15000))); people.forEach((p, i) => { for (const v of [1, 2]) p.send({ ans: { r: 'rnd00001', q, t: big(i, q, v) } }); }); await Promise.all(people.map((p, i) => p.until(m => m.kept?.t === big(i, q, 2), `drawing ${q} of team ${i}`, 15000))); }
    const t = performance.now(), h2 = screen(code); await h2.open; h2.send({ key }); const got = {}, count = () => Object.values(got).reduce((n, l) => n + Object.keys(l).length, 0);
    for (const end = Date.now() + 15000; Date.now() < end && count() < 360; await nap(20)) for (const m of h2.log.splice(0)) { if (m.host) for (const id in m.answers) for (const q in m.answers[id].rnd00001 || {}) (got[id] ||= {})[q] = m.answers[id].rnd00001[q]; if (m.ans) (got[m.ans.team] ||= {})[m.ans.q] = m.ans.t; }
    same(count(), 360, 'drawings a new control page has'); ok(people.every((p, i) => Array.from({ length: 12 }, (_, q) => got[p.team.id]?.[q] === big(i, q, 2)).every(Boolean)), 'the last version of each'); say.push(`   all 360 drawings, 4.3 MB, in ${(performance.now() - t).toFixed(0)} ms`);
    const p = await player(code, { id: people[3].team.id, n: 'x' }); same(p.log.find(m => m.team).mine.rnd00001?.[5], big(3, 5, 2), 'a team’s own drawing when it comes back'); ok(!p.shut && !h.shut, 'a link was lost');
  },
  async 'load: a gallery of twelve drawings goes to 25 screens while answers come in'() {
    const [code, key] = await make(), h = await control(code, key), people = await Promise.all(Array.from({ length: 25 }, (_, i) => player(code, 'Team ' + (i % 12)))), item = i => ({ v: `${i}`.padEnd(10500, 'M12,34é') }), open = [{ id: 'rnd00004', k: 10 }]; h.send({ frame: frame('ask', { open }) }); await people[24].until(m => m.frame?.t === 'ask', 'screen');
    for (const [name, n] of [['small', 12], ['large', 60]]) {
      const f = frame(name, { phase: 'show', v: { l: Array.from({ length: n }, (_, i) => item(i)) }, open }), t = performance.now(); h.send({ n, ops: [[['phase'], 'show'], [['marks', name], 'x'.repeat(50000)]], frame: f }); people.forEach((p, i) => p.send({ ans: { r: 'rnd00004', q: i % 10, t: name + i } })); const l = await Promise.all(people.map(p => p.until(m => m.frame?.t === name, name, 15000)));
      ok(l.every(m => JSON.stringify(m.frame.v) === JSON.stringify(f.v)), 'the gallery arrived whole'); await h.until(m => m.got === n, 'got'); await Promise.all(people.map((p, i) => p.until(m => m.kept?.t === name + i, 'an answer meanwhile', 15000))); say.push(`   ${n} drawings, ${Math.round(JSON.stringify(f).length / 1000)} thousand characters, reached all 25 in ${(performance.now() - t).toFixed(0)} ms`);
    }
    same((await player(code)).hello.frame.v.l.length, 60, 'the gallery for someone who comes back'); h.send({ n: 99, frame: frame('huge', { v: 'x'.repeat(950000) }) }); await h.until(m => m.big, 'told that a screen is too big'); h.send({ frame: frame('after') }); await people[0].until(m => m.frame?.t === 'after', 'the next screen'); ok(!people[0].log.some(m => m.frame?.t === 'huge'), 'a screen that is too big');
  },
  // ---- Answers to newer kinds of question
  async 'answers: long ones only where there is a newer kind, and none lost or brought back'() {
    const [code, key] = await make({ rounds: [R('rnd00001', 'Draw', [draw(0), draw(1)]), R('rnd00002', 'Type', [Q('Q1', 'A1')])] }), h = await control(code, key); h.send({ frame: frame('x', { open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 1 }] }) }); await nap(80);
    const a = await player(code, 'Reds'), one = 'one'.padEnd(9000, 'x'), two = 'two'.padEnd(9000, 'x'), id = { id: a.team.id, n: 'Reds' }; a.send({ ans: { r: 'rnd00002', q: 0, t: 'y'.repeat(900) } }); same((await a.until(m => m.kept, 'kept')).kept.t.length, 200, 'a typed answer');
    a.send({ ans: { r: 'rnd00001', q: 0, t: 'z'.repeat(30000) } }); same((await a.until(m => m.kept?.r === 'rnd00001', 'kept')).kept.t.length, 12000, 'the longest'); a.send({ ans: { r: 'rnd00001', q: 0, t: one } }); await a.until(m => m.kept?.t === one, 'kept'); a.close(); await nap(50);
    const b = await player(code, id); b.send({ ans: { r: 'rnd00001', q: 0, t: two } }); await b.until(m => m.kept?.t === two, 'the change'); const c = await player(code, id); c.send({ ans: { r: 'rnd00001', q: 0, t: one } }); same((await c.until(m => m.ans, 'the newer answer')).ans.t, two, 'an old drawing sent again');
    b.send({ ans: { r: 'rnd00001', q: 0, t: 'short' } }); await b.until(m => m.kept?.t === 'short', 'a short one'); same((await control(code, key)).hello.answers[a.team.id].rnd00001, { 0: 'short' }, 'what is stored'); b.send({ ans: { r: 'rnd00001', q: 0, t: '' } }); await b.until(m => m.kept?.t === '', 'emptied');
    const acting = '▸' + JSON.stringify({ a: ' 1  2 ', b: ['é', '\\n'] }); b.send({ ans: { r: 'rnd00001', q: 1, t: acting } }); same((await h.until(m => m.ans?.q === 1, 'an acting team’s answer')).ans.t, acting, 'an acting team’s answer is kept as it is');
    b.send({ ans: { r: 'rnd00001', q: 0, t: two } }); await b.until(m => m.kept?.t === two && b.log.filter(m => m.kept).length > 3, 'kept'); h.send({ clear: true }); await h.until(m => m.cleared, 'cleared'); same((await control(code, key)).hello.answers, {}, 'after clearing');
  },
  async 'answers: only the question that is open, timed from when it opened'() {
    const [code, key] = await make({ rounds: [R('rnd00001', 'One', [Q('Q1', 'A1'), Q('Q2', 'A2'), Q('Q3', 'A3')], { show: 'each' })] }), h = await control(code, key), p = await player(code, 'Reds'), open = (k, only) => [{ id: 'rnd00001', k, only }];
    h.send({ frame: frame('one', { open: open(1, 0) }) }); await p.until(m => m.frame?.t === 'one', 'question one'); await nap(400); p.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); const a = (await h.until(m => m.ans, 'the answer')).ans; ok(a.at >= 350 && a.at < 3000, 'its time: ' + a.at); await nap(200);
    p.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await nap(100); same(h.log.filter(m => m.ans).at(-1).ans.at, a.at, 'the same answer sent again');
    h.send({ frame: frame('two', { open: open(2, 1) }) }); const f = (await p.until(m => m.frame?.t === 'two', 'question two')).frame; same(f.open[0].only, 1, 'only'); p.send({ ans: { r: 'rnd00001', q: 0, t: 'late' } }); await p.until(m => m.shut?.q === 0, 'question one shut'); p.send({ ans: { r: 'rnd00001', q: 2, t: 'early' } }); await p.until(m => m.shut?.q === 2, 'question three shut');
    p.send({ ans: { r: 'rnd00001', q: 1, t: 'y' } }); await p.until(m => m.kept?.q === 1, 'question two'); const t = (await control(code, key)).hello.times[p.team.id].rnd00001; same(t[0], a.at, 'times in the first message'); ok(t[1] < 1500, 'question two is timed from its own opening: ' + t[1]);
    h.send({ frame: frame('none', { open: open(2, -1) }) }); await p.until(m => m.frame?.t === 'none', 'nothing open'); p.send({ ans: { r: 'rnd00001', q: 1, t: 'z' } }); await p.until(m => m.shut?.q === 1, 'shut');
  },
  async 'answers: votes, stakes and jokers each reach only the right quizmaster, while they can be given'() {
    const [code, key] = await make({ joker: true }), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds'), send = async (r, q, t) => { const n = p.log.length; p.send({ ans: { r, q, t } }); const m = await p.until(m => m.kept?.r === r || m.shut?.r === r, r, 5000, n); return m.kept ? 'in' : 'shut'; };
    same(await send('joker', 0, 'rnd00002'), 'in', 'a joker before anything starts'); same(await send('joker', 0, 'nosuch00'), 'shut', 'a joker on nothing'); await nap(50); same([h, s].map(x => x.log.filter(m => m.ans).length), [1, 1], 'who hears of a joker on Sam’s round');
    same(await send('joker', 0, 'rnd00003'), 'in', 'moved'); await nap(50); same(s.log.filter(m => m.ans).at(-1).ans.t, '', 'Sam is told it has gone'); same(await send('joker', 0, 'rnd00002'), 'in', 'back again');
    h.send({ ops: [[['who'], 'main']], frame: frame('one', { rid: 'rnd00001', open: [{ id: 's-rnd00001', k: 1, only: 0 }, { id: 'v-rnd00001', k: 1 }, { id: 'rnd00001', k: 1 }] }) }); await p.until(m => m.frame?.t === 'one', 'round one'); same(await send('joker', 0, 'rnd00001'), 'shut', 'a joker on a round that has started');
    same([await send('s-rnd00001', 0, '3'), await send('s-rnd00001', 0, '9'), await send('s-rnd00001', 1, '1'), await send('v-rnd00001', 0, '2')], ['in', 'shut', 'shut', 'in'], 'stakes and votes'); const n = s.log.filter(m => m.ans).length;
    h.send({ ops: [[['who'], sam.id]], frame: frame('over', { k: 'card' }) }); await nap(80); s.send({ frame: frame('two', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 1 }, { id: 'v-rnd00002', k: 1 }, { id: 'v-b-rnd00002', k: 1 }] }) }); await p.until(m => m.frame?.t === 'two', 'round two');
    same([await send('joker', 0, 'rnd00003'), await send('v-rnd00002', 0, 'b'), await send('v-b-rnd00002', 0, 'c'), await send('v-rnd00001', 0, '1')], ['shut', 'in', 'in', 'shut'], 'once the joker’s round has started'); await nap(80);
    same(s.log.filter(m => m.ans).slice(n).map(m => m.ans.r), ['v-rnd00002', 'v-b-rnd00002'], 'Sam’s votes'); ok(!h.log.some(m => m.ans?.r.endsWith('rnd00002') && m.ans.r !== 'joker'), 'the main quizmaster saw Sam’s votes');
    same((await control(code, sam.key)).hello.answers[p.team.id], { joker: { 0: 'rnd00002' }, 'v-rnd00002': { 0: 'b' }, 'v-b-rnd00002': { 0: 'c' } }, 'Sam’s page when it comes back'); same(Object.keys((await control(code, key)).hello.answers[p.team.id]), ['joker', 's-rnd00001', 'v-rnd00001'], 'the main page');
    const [c2] = await make(), q = await player(c2, 'Reds'); q.send({ ans: { r: 'joker', q: 0, t: 'rnd00001' } }); await q.until(m => m.shut, 'no jokers in a quiz without them');
  },
  async 'secrets: what players are given of a question is remembered, and never more than has been asked'() {
    const [code, key] = await make({ rounds: [R('rnd00001', 'One', [Q('Q1', 'A1')]), R('rnd00002', 'Two', [draw(0), draw(1), draw(2)], { show: 'each', rules: { now: true, secs: 30 } })] }), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds'), d = i => ({ y: 'draw', d: { say: 'GIVEN' + i } });
    h.send({ ops: [[['who'], 'main']], frame: frame('trick', { open: [{ id: 'rnd00002', k: 3, d: [d(7), d(8), d(9)] }] }) }); same((await p.until(m => m.frame?.t === 'trick', 'screen')).frame.open, [{ id: 'rnd00002', k: 3 }], 'someone else’s page before the round has begun');
    h.send({ ops: [[['who'], sam.id]], frame: frame('over', { k: 'card' }) }); await nap(80); s.send({ frame: frame('two', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 2, only: 1, d: [null, d(1), d(2)] }] }) }); same((await p.until(m => m.frame?.t === 'two', 'screen')).frame.open[0].d, [null, d(1)], 'its own page');
    s.send({ frame: frame('two b', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 2, only: 1 }] }) }); same((await p.until(m => m.frame?.t === 'two b', 'screen')).frame.open[0].d, [null, d(1)], 'left out by its own page'); s.send({ ops: [[['who'], 'main']] }); await nap(80);
    h.send({ frame: frame('break', { open: [{ id: 'rnd00002', k: 3 }, { id: 'v-rnd00002', k: 1, d: [d(5)] }] }) }); same((await p.until(m => m.frame?.t === 'break', 'screen')).frame.open, [{ id: 'rnd00002', k: 3, d: [null, d(1)] }, { id: 'v-rnd00002', k: 1 }], 'left out by the next quizmaster'); ok(!/GIVEN[25789]/.test(JSON.stringify(p.log)), 'something not asked got out');
    const [, z] = await call('GET', '/api/quiz?code=' + code, undefined, key); ok(!JSON.stringify(z).includes('HOWTODRAW'), 'the inside of a hidden question'); same(z.quiz.rounds[1].show, 'each', 'how the hidden round is shown');
    const l = z.quiz.rounds[1]; same(l.q[0], { t: '', a: '', n: '', p: 1, hid: true, y: 'draw' }, 'what is left of a hidden question'); same(l.rules, { now: true, secs: 30 }, 'its rules');
  },
  // ---- The buzzer
  async 'buzzer: one winner, nobody who is out, and late presses hear who was first'() {
    const [code, key] = await make(), h = await control(code, key), t = await Promise.all(['Reds', 'Blues', 'Greens'].map(n => player(code, n))), tv = await player(code), [a, b, c] = t; a.send({ name: 'Ann' }); a.send({ buzz: 1 }); await a.until(m => m.nobuzz === 'shut', 'shut before it opens');
    for (let k = 0; k < 6; k++) {
      const n = [h, tv, ...t].map(s => s.log.length); h.send({ buzzer: { on: true, id: 'q' + k } }); await c.until(m => m.buzzer?.id === 'q' + k, 'the buzzer opening'); for (const s of [t[k % 3], t[(k + 1) % 3], t[(k + 2) % 3]]) s.send({ buzz: 'q' + k }); await nap(120);
      const l = [h, tv, ...t].map((s, i) => [...new Set(s.log.slice(n[i]).filter(m => m.buzz).map(m => m.buzz.id))]); ok(l.every(x => x.length === 1 && x[0] === l[0][0]), 'exactly one winner everywhere: ' + JSON.stringify(l));
    }
    h.send({ buzzer: { on: true, id: 'z' } }); await a.until(m => m.buzzer?.id === 'z', 'open'); await nap(60); a.send({ buzz: 1 }); const w = (await b.until(m => m.buzz?.race === 'z', 'the winner')).buzz; same([w.id, w.n, w.who], [a.team.id, 'Reds', 'Ann'], 'who was first'); ok(w.ms >= 30 && w.ms < 3000, 'how quick: ' + w.ms);
    let n = c.log.length; c.send({ buzz: 1 }); same((await c.until(m => m.buzz, 'told who was first', 3000, n)).buzz.id, a.team.id, 'a late press'); const back = [await control(code, key), await player(code)]; for (const s of back) { ok(!('buzz' in s.hello), 'the first message is only that'); same((await s.until(m => m.buzz, 'the winner')).buzz.id, a.team.id, 'a page that comes back'); }
    h.send({ buzzer: { on: true, id: 'z', out: [] } }); await nap(60); c.send({ buzz: 1 }); await nap(60); same(c.log.filter(m => m.buzz).at(-1).buzz.id, a.team.id, 'the same message twice doesn’t start again');
    // A wrong answer: the same question for the others. Presses held up from before the reset don’t count
    n = b.log.length; h.send({ buzzer: { on: true, id: 'z', out: [a.team.id] } }); await a.until(m => m.buzzer?.out.length, 'being out'); a.send({ buzz: 1 }); await a.until(m => m.nobuzz === 'out', 'refused'); b.send({ buzz: 'q5' }); await nap(80); ok(!b.log.slice(n).some(m => m.buzz), 'a press for an earlier question counted'); b.send({ buzz: 'z' }); same((await h.until(m => m.buzz?.id === b.team.id && m.buzz.race === 'z', 'the second')).buzz.n, 'Blues', 'the next');
    h.send({ buzzer: { on: false, id: 'z' } }); await nap(50); c.send({ buzz: 1 }); await c.until(m => m.nobuzz === 'shut', 'closed'); a.send({ buzzer: { on: true, id: 'mine' } }); await nap(60); ok(!c.log.some(m => m.buzzer?.id === 'mine'), 'a player opened it');
  },
  async 'buzzer: a slow link is allowed for, within a limit'() {
    const { quickest, Quiz } = await inside(); same(quickest([{ team: 'near', at: 1000, lag: 10 }, { team: 'far', at: 1150, lag: 200 }]).team, 'far', 'the quicker press on the slower link'); same(quickest([{ team: 'near', at: 1000, lag: 10 }, { team: 'far', at: 1250, lag: 200 }]).team, 'near', 'the later press');
    // An object of its own, with four screens. at: when each presses
    const race = async (lags, presses) => { const { q, socket } = object(Quiz, { quiz: { rounds: [] }, teams: lags.map((_, i) => ({ id: 't' + i, n: 'T' + i })) }); const l = lags.map((lag, i) => { const w = socket({ team: 't' + i, link: 'l' + i }); q.lag('l' + i, lag); return w; }); await q.buzzer({ on: true, id: 'x' }, 'main'); const t = Date.now(); let told = 0; const look = setInterval(() => { if (!told && l[0].got.some(m => m.buzz)) told = Date.now() - t; }, 2); await Promise.all(presses.map(async ([i, at]) => { await nap(at); await q.message(l[i], { buzz: 1 }); })); for (let k = 0; k < 300 && !told; k++) await nap(2); clearInterval(look); return [l.map(w => w.got.filter(m => m.buzz).map(m => m.buzz.id)[0]), told, l]; };
    const [one] = await race([10, 150], [[0, 100], [1, 180]]); same(one, ['t1', 't1'], 'a press 80 ms later over a link 140 ms slower'); const [two, when] = await race([10, 9999], [[0, 50], [1, 500]]); same(two, ['t0', 't0'], 'far too late, on a link that says it is very slow'); ok(when < 450, 'nobody waits long: ' + when); const [, soon] = await race([20, 20], [[0, 50]]); ok(soon < 130, 'nothing to wait for: ' + soon);
  },
  async 'buzzer: a press for the question before never counts, and the buzzer is always the one on the screen'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), h2 = await control(code, key), s = await control(code, sam.key), a = await player(code, 'Reds'), b = await player(code, 'Blues'), id = Date.now(), refused = async (x, m) => { const n = x.log.length; x.send(m); return (await x.until(m => m.nobuzz || m.buzz, 'an answer to a press', 3000, n)).nobuzz; };
    h.send({ ops: [[['who'], 'main'], [['buzz'], { id }]] }); h.send({ buzzer: { on: true, id, out: [] } }); await a.until(m => m.buzzer?.on, 'the buzzer'); h.send({ buzzer: { on: true, id: id + 1, out: [] } }); await a.until(m => m.buzzer?.id === String(id + 1), 'the next one');
    same(await refused(a, { buzz: id }), 'shut', 'a press for the one before'); same(await refused(a, { buzz: id + 1 }), undefined, 'a press for this one');
    // The second page opens the next buzzer a moment after the first page has moved the quiz on
    const f = (id, more) => frame('B' + id, { rid: 'rnd00001', buzz: { on: true, who: '', id, out: [], ...more } }), n = b.log.length; h.send({ ops: [[['i'], 1]] }); await h2.until(m => m.ops?.some(o => o[0][0] === 'i'), 'the first page’s change'); h2.send({ buzzer: { on: true, id: id + 2, out: [] } }); h2.send({ ops: [[['buzz'], { id: id + 2 }]], frame: f(id + 2) }); await b.until(m => m.frame?.buzz?.id === id + 2, 'its screen', 5000, n); await nap(50);
    same(await refused(b, { buzz: id + 2 }), undefined, 'a press for what the screen shows'); h2.send({ frame: f(id + 2, { who: 'Blues' }) }); await nap(60); same((await player(code)).log.length > 0 && (await (async () => { const p = await player(code); return p.until(m => m.buzz, 'who was first'); })()).buzz.id, b.team.id, 'who was first is still known');
    // A round that is on is given to someone else: the buzzer closes and the quizmaster's visit to a team ends
    h2.send({ buzzer: { on: true, id: id + 3, out: [] } }); await a.until(m => m.buzzer?.id === String(id + 3), 'another'); h.send({ ops: [[['pos'], 'rrnd00001']] }); await nap(50); const k = a.log.length; h.send({ pass: { round: 'rnd00001', to: sam.id } }); await a.until(m => m.buzzer?.on === false, 'the buzzer closing', 3000, k); same(await refused(a, { buzz: id + 3 }), 'shut', 'afterwards');
    s.send({ frame: f(id + 3) }); await nap(60); same(await refused(a, { buzz: id + 3 }), undefined, 'the new quizmaster carries on with it');
  },
  async 'answers: a joker can be played on the round’s title screen, until the round begins'() {
    const [code, key] = await make({ joker: true }), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), a = await player(code, 'Reds'), b = await player(code, 'Blues'), c = await player(code, 'Greens'), joker = { id: 'joker', k: 1 }, play = async (x, t) => { const n = x.log.length; x.send({ ans: { r: 'joker', q: 0, t } }); return (await x.until(m => m.kept || m.shut, 'an answer', 3000, n)).kept?.t ?? 'shut'; };
    const show = async (x, t, o) => { x.send({ frame: frame(t, o) }); await a.until(m => m.frame?.t === t, t); }; h.send({ ops: [[['who'], 'main'], [['order'], []]] });
    await show(h, 'title 3', { k: 'title', rid: 'rnd00003', open: [joker] }); same(await play(a, 'rnd00003'), 'rnd00003', 'on the title screen'); same([await play(a, ''), await play(a, 'rnd00003')], ['', 'rnd00003'], 'taken back and played again');
    await show(h, 'Q5', { rid: 'rnd00003', open: [{ id: 'rnd00003', k: 1, only: 0 }] }); same([await play(b, 'rnd00003'), await play(a, ''), await play(a, 'rnd00004')], ['shut', 'shut', 'shut'], 'once it has begun');
    await show(h, 'title again', { k: 'title', rid: 'rnd00003', open: [joker] }); same([await play(b, 'rnd00003'), await play(a, '')], ['shut', 'shut'], 'back at the title screen'); same((await player(code)).hello.frame.t, 'title again', 'the screen');
    // A screen with nothing to answer on, such as a buzzer question, begins a round as well
    await show(h, 'title 4', { k: 'title', rid: 'rnd00004', open: [joker] }); await show(h, 'buzzer', { rid: 'rnd00004', open: [] }); same(await play(b, 'rnd00004'), 'shut', 'after a question nobody writes on');
    // Another quizmaster's page neither begins a round nor gets its options by offering a joker in it, and nobody's joker gets out
    await show(h, 'not hers', { k: 'title', rid: 'rnd00002', open: [joker, { id: 'rnd00002', k: 2 }] }); ok(!/HIDDENOPTION/.test(JSON.stringify([a.log, h.log])), 'options of another’s round'); same(await play(c, 'rnd00002'), 'rnd00002', 'still not begun'); h.send({ ops: [[['who'], sam.id]] }); await nap(50); await show(s, 'title 2', { k: 'title', rid: 'rnd00002', open: [joker, { id: 'rnd00002', k: 0 }] }); same(await play(b, 'rnd00002'), 'rnd00002', 'on her title screen'); await show(s, 'Q3', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 1 }, joker] }); same(await play(a, ''), 'shut', 'the first joker'); same(await play(b, ''), 'shut', 'a question asked closes it, whatever the page says');
  },
  async 'answers: a hundred and thirty rounds and votes open at once'() {
    const [code, key] = await make({ rounds: Array.from({ length: 65 }, (_, i) => R('rnd1' + String(i).padStart(4, '0'), 'R' + i, [Q('Q', 'A')], { bonus: Q('B', 'A') })) }), h = await control(code, key), a = await player(code, 'Reds'); h.send({ frame: frame('all', { open: Array.from({ length: 65 }, (_, i) => 'rnd1' + String(i).padStart(4, '0')).flatMap(id => [{ id, k: 1 }, { id: 'b-' + id, k: 1 }]) }) });
    same((await a.until(m => m.frame?.t === 'all', 'the screen')).frame.open.length, 130, 'what is open'); a.send({ ans: { r: 'b-rnd10064', q: 0, t: 'x' } }); await h.until(m => m.ans?.t === 'x', 'an answer to the last');
  },
  async 'load: a screen too large for everyone who is here isn’t sent'() {
    const { Quiz } = await inside(), start = { lock: 1, quiz: { rounds: [] } }, big = { k: 'q', t: 'x'.repeat(400000) }, go = async n => { const { q, socket } = object(Quiz, start), h = socket({ host: true, role: 'main' }), l = Array.from({ length: n }, () => socket({})); await q.message(h, { frame: big }); return [l.filter(w => w.got.some(m => m.frame)).length, h.got.some(m => m.big)]; }; same([await go(20), await go(190)], [[20, false], [0, true]], 'twenty screens, and nearly two hundred');
  },
  // ---- What one team is shown
  async 'secret words: only that team’s screens, again when they come back, and gone afterwards'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), a = await player(code, 'Reds'), a2 = await player(code, 'Reds'), b = await player(code, 'Blues'), none = await player(code), id = a.team.id, said = x => x.log.filter(m => 'secret' in m).at(-1)?.secret;
    s.send({ secret: { to: b.team.id, h: 'x', t: 'WRONG' } }); h.send({ secret: { to: id, h: 'Draw this', t: 'WHISPER' } }); await a.until(m => m.secret, 'the words'); await a2.until(m => m.secret, 'the words on the other screen'); await nap(60); same(said(a), { h: 'Draw this', t: 'WHISPER' }, 'the words');
    const c = await player(code, { id, n: 'Reds' }); await c.until(m => m.secret, 'the words again'); const act = { team: id, n: 'Ann' }; h.send({ secret: null }); h.send({ frame: frame('acting', { act }) }); h.send({ secret: { to: id, h: 'Draw this', t: 'WHISPER' } }); await b.until(m => m.frame?.t === 'acting', 'screen'); h.send({ frame: frame('acting 2', { act }) }); await b.until(m => m.frame?.t === 'acting 2', 'screen'); same(said(a)?.t, 'WHISPER', 'still there');
    ok(!/WHISPER|WRONG/.test(JSON.stringify([b.log, none.log, h.log, s.log, (await control(code, key)).log])), 'the words got out'); const n = a.log.length; h.send({ frame: frame('next') }); await a.until(m => m.secret === null, 'gone', 3000, n); const d = await player(code, { id, n: 'Reds' }); await nap(50); same(said(d), null, 'after the question');
    h.send({ secret: { to: id, h: '', t: 'SECOND' } }); await nap(60); h.send({ secret: { to: b.team.id, h: '', t: 'THIRD' } }); await b.until(m => m.secret, 'the other team’s'); await nap(30); same(said(a), null, 'one team at a time'); h.send({ secret: null }); await nap(60); same(said(b), null, 'cleared');
    h.send({ buzzer: { on: true, id: 'z' } }); h.send({ ops: [[['who'], sam.id]] }); await a.until(m => m.buzzer?.on === false, 'the buzzer closing when the turn passes');
  },
  // ---- Pictures from players
  async 'pictures: small ones only, once for each address, and gone when the quiz is cleared'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'), q = await player(code), jpg = jpeg(640, 480), ask = async (type = 'image/jpeg', size = jpg.length) => { const n = p.log.length; p.send({ up: { type, size } }); return (await p.until(m => m.up, 'an address', 5000, n)).up; }, put = async (url, body, method = 'PUT') => { const r = await fetch(url, { method, body, headers: { 'content-type': 'image/jpeg' } }); return [r.status, await r.json()]; };
    const u = await ask(); ok(/^[a-z0-9]{20}$/.test(u.id) && u.url.startsWith(API + '/up/' + code), 'the address: ' + u.url); same((await put(u.url.replace(/t=.*/, 't=wrong'), jpg))[0], 403, 'a wrong token'); same((await fetch(`${API}/m/${code}/${u.id}`)).status, 404, 'before it is sent'); same(await put(u.url, jpg), [200, { id: u.id }], 'sending it'); same((await put(u.url, jpg))[0], 403, 'the same address again');
    const r = await fetch(`${API}/m/${code}/${u.id}`), got = Buffer.from(await r.arrayBuffer()); same([r.status, r.headers.get('content-type'), got.includes('GPSPLACE'), got.length < jpg.length], [200, 'image/jpeg', false, true], 'what others get: no word of where it was taken'); same((await call('GET', '/api/quiz?code=' + code, undefined, key))[1].bytes, 0, 'counted with the quiz’s own files');
    same([(await ask('image/svg+xml')).error, (await ask('image/jpeg', 9e6)).error], ['type', 'size'], 'refused by type and size'); for (const [body, what] of [['<svg onload=alert(1)>', 'a page'], [jpeg(9000, 9000), 'one that is far too wide'], [jpg.subarray(0, 30), 'half a picture']]) same((await put((await ask()).url, body, 'POST'))[0], 415, what); same((await put((await ask()).url, Buffer.concat([jpg, Buffer.alloc(900000)])))[0], 413, 'more than was said');
    q.send({ up: { type: 'image/jpeg', size: 9 } }); same((await q.until(m => m.up, 'an answer')).up.error, 'team', 'someone without a team'); const two = [await ask(), await ask()]; same((await put(two[0].url, jpg))[0], 200, 'two at once'); const both = await Promise.all([put(two[1].url, jpg), put(two[1].url, jpg)]); same(both.map(x => x[0]).sort(), [200, 403], 'one address used twice at once');
    // A picture that is replaced goes, and so does one the quizmaster takes down
    h.send({ frame: frame('x', { open: [{ id: 'rnd00001', k: 2 }] }) }); await nap(60); for (const id of [u.id, two[0].id]) { p.send({ ans: { r: 'rnd00001', q: 0, t: 'p:' + id } }); await p.until(m => m.kept?.t === 'p:' + id, 'the answer'); } same((await fetch(`${API}/m/${code}/${u.id}`)).status, 404, 'one that was replaced'); h.send({ unsay: two[0].id }); await p.until(m => m.unsay === two[0].id, 'being told'); same((await fetch(`${API}/m/${code}/${two[0].id}`)).status, 404, 'one taken down');
    p.send({ unsay: two[1].id }); await nap(50); same((await fetch(`${API}/m/${code}/${two[1].id}`)).status, 200, 'a player can’t'); h.send({ clear: true }); await p.until(m => m.cleared, 'cleared'); same((await fetch(`${API}/m/${code}/${two[1].id}`)).status, 404, 'after clearing');
  },
  async 'pictures: looked inside, turned the right way, and gone within two days'() {
    const { photo, Quiz } = await inside(), webp = Buffer.alloc(40); webp.write('RIFF'); webp.write('WEBPVP8X', 8); webp.writeUIntLE(799, 24, 3); webp.writeUIntLE(599, 27, 3); const png = Buffer.alloc(40); Buffer.from([0x89, 80, 78, 71, 13, 10, 26, 10]).copy(png); png.write('IHDR', 12); png.writeUInt32BE(800, 16); png.writeUInt32BE(600, 20);
    same([webp, png, Buffer.from('GIF89a............')].map(b => photo(new Uint8Array(b))?.type), ['image/webp', 'image/png', undefined], 'types'); const o = photo(new Uint8Array(jpeg(640, 480, 6))); ok(photo(o.bytes) && Buffer.from(o.bytes).includes('Exif'), 'the way up is kept'); same([...o.bytes.slice(2, 6)], [255, 225, 0, 34], 'and nothing else'); png.writeUInt32BE(50000, 16); same(photo(new Uint8Array(png)), null, 'a size that would stop a phone');
    const one = Buffer.from(jpeg(640, 480)), two = photo(new Uint8Array(Buffer.concat([one, one]))); same([Buffer.from(two.bytes).includes('GPSPLACE'), two.bytes.length < one.length], [false, true], 'a second picture after the end, with the place in it'); const parts = Buffer.concat([one.subarray(0, -2), Buffer.from([255, 0, 9, 255, 0xd3, 9, 255, 0xda, 0, 5, 1, 2, 3, 8, 8, 8, 255, 217])]); ok(Buffer.from(photo(new Uint8Array(parts)).bytes).subarray(-12).equals(parts.subarray(-12)), 'one sent in several passes is whole'); same(photo(new Uint8Array(one.subarray(0, one.length - 511))), null, 'one with nothing in it');
    const old = Date.now() - 45 * 36e5, now = Date.now(), { q, store } = object(Quiz, { quiz: { rounds: [] }, 'u:old': { at: old, size: 5 }, 'ub:old': 1, 'u:new': { at: now, size: 5 }, 'ub:new': 1, 'chat:all': [{ id: 'a', at: old }, { id: 'b', at: now }], 'chat:t': [{ id: 'c', at: old }], folk: [{ id: 'x', at: old }], 'a:t': { r: { 0: 'x' } } }); await q.alarm();
    same([...store.keys()].sort(), ['a:t', 'chat:all', 'folk', 'quiz', 'u:new', 'ub:new'], 'what is left'); same([store.get('chat:all').length, store.get('folk').length], [1, 0], 'messages and names'); ok(store.alarm > now + 40 * 36e5 && store.alarm < now + 48 * 36e5, 'when it looks again');
  },
  async 'people: each address is a number, and the address goes nowhere'() {
    const { Quiz } = await inside(), { q, store } = object(Quiz, { quiz: { rounds: [] } }), l = []; for (const x of ['81.2.3.4', '81.2.3.5', '81.2.3.4', '2a00:1:2:3']) l.push(await q.house(x)); same(l, ['1', '2', '1', '3'], 'numbers'); ok(!/81\.2|2a00/.test(JSON.stringify([...store])), 'an address was kept'); await q.alarm(); ok(!store.has('homes'), 'kept once everyone has gone');
  },
  async 'people: links opened by the version before, a name kept while someone is about, and nobody without letters'() {
    const { Quiz } = await inside(), folk = [{ id: 'ann', key: 'k', n: 'Ann', team: 't1', at: Date.now() - 40 * 36e5 }], link = (a, got = []) => { let att = structuredClone(a); return { readyState: 1, got, send(t) { got.push(JSON.parse(t)); }, close(c) { this.shut = c; }, serializeAttachment(x) { att = structuredClone(x); }, deserializeAttachment: () => structuredClone(att) }; };
    // Three links with only what the version before stored for each
    const l = [link({ at: 1, team: 't1' }), link({ at: 2, team: 't1' }), link({ at: 3, host: true, role: 'main' })], { q, store } = object(Quiz, { lock: 1, quiz: { rounds: [] }, teams: [{ id: 't1', n: 'Reds' }], folk }, l), here = async () => { await q.message(l[2], { here: true }); return l[2].got.at(-1).people; };
    const two = await here(); same(two.length, 2, 'devices'); ok(two.every(p => /^[a-z0-9]{8}$/.test(p.id)) && two[0].id !== two[1].id, 'places'); await q.message(l[2], { sides: [{ n: 'Blues', who: [two[1].id] }] }); same([l[0], l[1]].map(w => !!w.got.find(m => m.side)), [false, true], 'only one was moved');
    await q.message(l[0], { up: { type: 'image/jpeg', size: 9 } }); same([l[0].got.at(-1).up.error, l[0].shut], ['again', 4000], 'a picture sent over one of them opens a new link');
    await q.message(l[1], { name: 'Ann', place: 'ann.k' }); await q.enter(l[1], { id: 't1', n: 'Reds' }); await q.remember(l[1]); ok(store.get('folk').find(p => p.id === 'ann').at > Date.now() - 6e4, 'someone who is still here is kept');
    for (const n of ['\u200b\u200b', '\u3164', '\u2800 \ufeff', '\u200d']) { await q.message(l[1], { name: n }); same(l[1].deserializeAttachment().n, '', 'a name that can’t be seen'); } await q.message(l[1], { name: 'José 👨\u200d👩\u200d👧' }); same(l[1].deserializeAttachment().n, 'José 👨\u200d👩\u200d👧', 'a name with an emoji');
  },
  async 'saving: nothing is stored for a quiz that has been deleted'() {
    const { Quiz } = await inside(), { q, store, socket } = object(Quiz, { lock: 1, quiz: { rounds: [] } }), a = socket({ team: 't1', rtc: { id: 'x', token: 'y'.repeat(24) } }); await q.exists(); await q.wipe(); await q.bye(a); await q.webSocketMessage(socket({}), '{"name":"Ann"}'); await nap(500); same([...store.keys()], [], 'what is left'); same(await q.exists(), false, 'whether it’s there');
  },
  // ---- Typed messages
  async 'messages: to a team or everyone, kept for those who come back, taken down, and turned off'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), a2 = await player(code, 'Reds'), b = await player(code, 'Blues'), none = await player(code); a.send({ name: 'Ann' }); a.send({ chat: { t: '  hello\u202e\n all <b> ', to: 'all' } }); const c = (await b.until(m => m.chat, 'a message')).chat; same([c.n, c.t, c.to, c.team], ['Ann', 'hello all <b>', 'all', a.team.id], 'what arrives');
    a.send({ chat: { t: 'JUSTUS', to: 'team' } }); await a2.until(m => m.chat?.t === 'JUSTUS', 'a message to the team'); h.send({ chat: { t: 'from the quizmaster', to: b.team.id } }); same((await b.until(m => m.chat?.qm, 'a message to one team')).chat.n, 'Alex', 'who it is from'); await nap(50); ok(!/JUSTUS/.test(JSON.stringify([b.log, none.log, h.log])) && !a.log.some(m => m.chat?.qm), 'a team’s message got out'); none.send({ chat: { t: 'x', to: 'all' } }); await none.until(m => m.nochat === 'name', 'nobody without a name');
    for (let k = 0; k < 12; k++) b.send({ chat: { t: 'flood ' + k, to: 'all' } }); await b.until(m => m.nochat === 'fast', 'slowed down'); ok(a.log.filter(m => m.chat?.t.startsWith('flood')).length <= 6, 'a flood'); b.send({ chat: { t: 'y'.repeat(5000), to: 'all' } });
    const back = await player(code, { id: a.team.id, n: 'Reds' }); await back.until(m => m.chats?.some(c => c.t === 'JUSTUS'), 'the team’s messages'); ok(back.hello.chats.some(x => x.id === c.id), 'everyone’s messages'); b.send({ unsay: c.id }); await nap(50); ok(!a.log.some(m => m.unsay), 'a player took one down'); h.send({ unsay: c.id }); await a.until(m => m.unsay === c.id, 'taken down'); ok(!(await player(code)).hello.chats.some(x => x.id === c.id), 'still kept');
    for (let k = 0; k < 11; k++) { const l = await Promise.all(Array.from({ length: 5 }, () => player(code, 'Greens'))); l.forEach(p => p.send({ chat: { t: 'n' + k, to: 'all' } })); await Promise.all(l.map(p => p.until(m => m.chat?.t === 'n' + k, 'n' + k))); l.forEach(p => p.close()); } same((await control(code, key)).hello.chats.length, 50, 'the last fifty');
    const [, z] = await call('GET', '/api/quiz?code=' + code, undefined, key); await call('PUT', '/api/quiz?code=' + code, { quiz: { ...z.quiz, chat: false }, rev: z.rev }, key); await a.until(m => m.typed === false, 'told that they are off'); a.send({ chat: { t: 'x', to: 'team' } }); await a.until(m => m.nochat === 'off', 'refused'); const q = await player(code); same([q.hello.typed, q.hello.chats], [false, undefined], 'someone new');
  },
  // ---- People and teams
  async 'people: names beside teams, who is here, and mixing into teams that lasts'() {
    const [code, key] = await make({ sides: 'mix' }), h = await control(code, key), names = ['Ann', 'Bob', 'Cat', 'Dan'], l = await Promise.all(names.map(() => player(code))); l.forEach((p, i) => p.send({ name: names[i] })); const list = async () => { const n = h.log.length; h.send({ here: true }); return (await h.until(m => m.here, 'who is here', 5000, n)).people; };
    await l[0].until(m => m.people?.length === 4, 'the people list'); same(l[0].log.filter(m => m.people).at(-1).people.sort((a, b) => a.n < b.n ? -1 : 1), names.map(n => ({ n, team: '' })), 'names and teams only'); const p = await list(); same(p.map(x => x.n).sort(), names, 'names at the controls'); ok(p.every(x => /^[a-z0-9]{8}$/.test(x.id) && x.home === p[0].home && /^\d{1,3}$/.test(x.home)), 'places, all in one home'); same([l[0].hello.sides, (await player((await make())[0])).hello.sides], ['mix', undefined], 'how people play');
    h.send({ ops: [[['order'], []], [['who'], 'main']] }); const w = Object.fromEntries(p.map(x => [x.n, x.id])); h.send({ sides: [{ n: 'Holly', who: [w.Ann, w.Bob] }, { n: 'Ivy', who: [w.Cat, w.Dan] }] }); const side = (await l[0].until(m => m.side, 'being moved')).side; same(side.n, 'Holly', 'the team'); await l[0].until(m => m.team?.id === side.id, 'and its answers'); const ivy = (await l[3].until(m => m.side, 'being moved')).side;
    await nap(80); const sync = (await control(code, key)).hello.sync; same(sync.order.map(id => sync.tn[id]), ['Holly', 'Ivy'], 'teams in the scores'); h.send({ ops: [[['tp', side.id, 'x'], 5]], frame: frame('q', { open: [{ id: 'rnd00001', k: 1 }] }) }); await nap(50); l[0].send({ ans: { r: 'rnd00001', q: 0, t: 'ours' } }); await l[1].until(m => m.ans?.t === 'ours', 'the team’s answer');
    // Cat's screen drops, everyone is mixed again, and Cat comes back saying the old team. Dan's comes back with its place and no team
    const cat = l[2], place = l[3].hello.place; cat.close(); l[3].close(); await nap(80); h.send({ sides: [{ n: 'Holly', who: [w.Ann, w.Cat] }, { n: 'Oak', who: [w.Bob, w.Dan] }] }); await l[1].until(m => m.side?.n === 'Oak', 'moved again'); const back = await player(code); back.send({ name: 'Cat' }); back.send({ join: { id: ivy.id, n: 'Ivy' } }); await back.until(m => m.side?.id === side.id, 'Cat in her new team'); same((await back.until(m => m.team?.id === side.id, 'the team')).mine.rnd00001, { 0: 'ours' }, 'its answers');
    const dan = await player(code); dan.send({ name: 'Dan', place }); dan.send({ join: { id: ivy.id, n: 'Ivy' } }); await dan.until(m => m.side?.n === 'Oak', 'Dan in his'); await nap(80); const now = await list(), end = (await control(code, key)).hello.sync; same(now.map(x => [x.n, x.id === w[x.n], end.tn[x.team]]).sort(), [['Ann', true, 'Holly'], ['Bob', true, 'Oak'], ['Cat', true, 'Holly'], ['Dan', true, 'Oak']], 'everyone in their place'); same([end.order[0], end.tp[side.id].x], [side.id, 5], 'the team that carried on kept its points');
    dan.close(); back.close(); l[1].close(); await nap(700); same(l[0].log.filter(m => m.people).at(-1).people, [{ n: 'Ann', team: side.id }], 'the list once they have left');
  },
  async 'people: mixing leaves typed teams alone, and only a quizmaster can do it'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), b = await player(code, 'Blues'); h.send({ ops: [[['order'], ['paper001', a.team.id, b.team.id]], [['tn', 'paper001'], 'On paper'], [['tn', a.team.id], 'Reds'], [['tn', b.team.id], 'Blues'], [['who'], 'main']] }); await nap(80); a.send({ sides: [{ n: 'Mine', who: ['t:' + b.team.id] }] }); await nap(60); ok(!b.log.some(m => m.side), 'a player moved someone');
    h.send({ sides: [{ n: 'Reds', who: ['t:' + a.team.id, 't:' + b.team.id] }] }); await b.until(m => m.side?.id === a.team.id, 'moved by team'); await nap(80); const s = (await control(code, key)).hello.sync; same(s.order.map(i => s.tn[i]), ['On paper', 'Reds'], 'teams'); ok(!a.log.some(m => m.side), 'someone already in the team was moved');
  },
  // ---- Team talk, without media
  async 'team talk: the quizmaster turns it on and off, visits a team, and nobody else can'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), a = await player(code, 'Reds'), b = await player(code, 'Blues'); if ((await a.ask('join', { name: 'Reds' })).error) return say.push('   skipped: this copy has no video service'); await b.ask('join', { name: 'Blues' }); await h.ask('join', { name: 'Alex' }); const now = x => x.log.filter(m => m.rtc?.people).at(-1).rtc;
    same(await s.ask('talk', { team: true }).then(m => m.error), 'turn', 'someone out of turn'); await h.ask('talk', { quiet: true }); await h.ask('talk', { team: true }); await a.until(m => m.rtc?.talk?.team, 'team talk'); same([now(a).talk.quiet, now(a).talk.visit, now(a).talk.ready], [false, '', true], 'muting waits'); same(now(a).people.map(p => [p.n, p.t, !!p.q]).sort(), [['Alex', '', true], ['Blues', b.team.id, false], ['Reds', a.team.id, false]], 'who is in which team');
    await h.ask('talk', { visit: a.team.id }); await a.until(m => m.rtc?.talk?.visit === a.team.id, 'a visit'); await h.ask('talk', { visit: 'nosuch' }); await nap(100); same(now(a).talk.visit, '', 'a team that isn’t there'); await h.ask('talk', { visit: a.team.id }); h.send({ ops: [[['who'], sam.id]] }); await nap(200); same([now(a).talk.visit, now(a).talk.team], ['', true], 'the next quizmaster’s turn'); await s.ask('talk', { team: false }); await nap(100); same([now(a).talk.quiet, now(a).talk.team], [true, false], 'muting comes back');
    await s.ask('talk', { team: true }); await h.ask('talk', { quiet: true }); await nap(100); same([now(a).talk.quiet, now(a).talk.team], [true, false], 'muting everyone ends it');
  },
  // ---- Bad connections
  async 'link: a phone that was away doesn’t undo its team’s newer answers'() {
    const [code, key] = await make(), h = await control(code, key), open = [{ id: 'rnd00001', k: 2 }]; h.send({ frame: frame('Q1', { open }) }); await nap(100);
    const a = await player(code, 'Reds'), b = await player(code, { id: a.team.id, n: 'Reds' });
    a.send({ ans: { r: 'rnd00001', q: 0, t: 'Rome' } }); await b.until(m => m.ans?.t === 'Rome', 'the first answer'); a.close(); await nap(100);
    b.send({ ans: { r: 'rnd00001', q: 0, t: 'Paris' } }); await b.until(m => m.kept?.t === 'Paris', 'the change');
    const c = await player(code, { id: a.team.id, n: 'Reds' }); c.send({ ans: { r: 'rnd00001', q: 0, t: 'Rome' } }); c.send({ ans: { r: 'rnd00001', q: 1, t: 'Typed while away' } });
    await c.until(m => m.kept?.q === 1, 'the answer typed while away'); same((await c.until(m => m.ans, 'the newer answer')).ans.t, 'Paris', 'what the phone is told');
    c.send({ ans: { r: 'rnd00001', q: 0, t: 'Rome' } }); await c.until(m => m.kept?.q === 0 && m.kept.t === 'Rome', 'a change of mind afterwards');
    const h2 = await control(code, key); same(h2.hello.answers[a.team.id].rnd00001, { 0: 'Rome', 1: 'Typed while away' }, 'what is stored');
  },
  async 'link: starting again clears every answer, and an old phone can’t bring them back'() {
    const [code, key] = await make(), h = await control(code, key), open = [{ id: 'rnd00001', k: 2 }]; h.send({ frame: frame('Q1', { open }) }); await nap(100);
    const a = await player(code, 'Reds'); a.send({ ans: { r: 'rnd00001', q: 0, t: 'Rehearsal' } }); await a.until(m => m.kept, 'kept'); a.close(); await nap(50);
    h.send({ clear: true }); await h.until(m => m.cleared, 'cleared');
    const b = await player(code, { id: a.team.id, n: 'Reds' }); same(b.log.find(m => m.team).mine, {}, 'answers after clearing'); b.send({ ans: { r: 'rnd00001', q: 0, t: 'Rehearsal' } }); await nap(200);
    same((await control(code, key)).hello.answers, {}, 'answers a control page sees');
  },
  async 'link: two devices typing at once end the same'() {
    const [code, key] = await make(), h = await control(code, key); h.send({ frame: frame('x', { open: [{ id: 'rnd00004', k: 10 }] }) }); await nap(100);
    const a = await player(code, 'Reds'), b = await player(code, 'reds'); same(a.team.id, b.team.id, 'team');
    for (let k = 0; k < 40; k++) { a.send({ ans: { r: 'rnd00004', q: k % 10, t: 'a' + k } }); b.send({ ans: { r: 'rnd00004', q: (k + 3) % 10, t: 'b' + k } }); if (k % 7 === 0) await nap(3); }
    await nap(400); const end = (await control(code, key)).hello.answers[a.team.id].rnd00004;
    for (const s of [a, b]) { const l = {}; for (const m of s.log) { const x = m.ans || m.kept; if (x) l[x.q] = x.t; } same(l, end, 'the last answers a device has'); }
  },
  async 'link: a second control page repeating an old screen can’t take players back'() {
    const [code, key] = await make(), a = await control(code, key), b = await control(code, key), p = await player(code, 'Reds');
    a.send({ ops: [[['i'], 1]], frame: frame('one') }); a.send({ ops: [[['i'], 2]], frame: frame('two') }); await b.until(m => m.frame?.t === 'two', 'second screen'); b.send({ frame: frame('one') }); await nap(200);
    same(p.log.filter(m => m.frame).map(m => m.frame.t).filter(Boolean), ['one', 'two'], 'screens shown');
    b.send({ ops: [[['i'], 3]], frame: frame('three') }); await p.until(m => m.frame?.t === 'three', 'a press on the second page');
    b.close(); await nap(100); a.send({ frame: frame('four') }); await p.until(m => m.frame?.t === 'four', 'the first page once the second has gone');
  },
  async 'link: a quizmaster out of turn can’t change the screen, and is put back in step'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds');
    h.send({ ops: [[['i'], 1], [['who'], 'main'], [['pos'], 'rrnd00001']], frame: frame('now') }); await p.until(m => m.frame?.t === 'now', 'screen'); await nap(50); const n = s.log.length;
    s.send({ ops: [[['i'], 0], [['pos'], 'hold']], frame: frame('old') }); const back = await s.until(m => m.ops, 'being put back', 3000, n); same(back.ops, [[['i'], 1], [['pos'], 'rrnd00001']], 'the state sent back');
    await nap(100); ok(!p.log.some(m => m.frame?.t === 'old'), 'an old screen reached players');
  },
  async 'link: an object that has slept forgets nothing (takes a while)'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'), q = await player(code, 'Reds'); const open = [{ id: 'rnd00001', k: 2 }];
    h.send({ ops: [[['i'], 5], [['who'], 'main'], [['order'], [p.team.id]], [['tn', p.team.id], 'Reds']], frame: frame('before', { open }) }); p.send({ ans: { r: 'rnd00001', q: 0, t: 'Kept' } }); await p.until(m => m.kept, 'kept');
    for (let k = 0; k < 3; k++) { await nap(8000); for (const s of [h, p, q]) s.w.send('ping'); }
    ok(p.pong && !p.shut, 'the link stayed up');
    p.send({ ans: { r: 'rnd00001', q: 1, t: 'After' } }); await q.until(m => m.ans?.t === 'After', 'the other device after a sleep');
    h.send({ frame: frame('after', { open }) }); await p.until(m => m.frame?.t === 'after', 'a screen after a sleep');
    const h2 = await control(code, key); same(h2.hello.answers[p.team.id].rnd00001, { 0: 'Kept', 1: 'After' }, 'answers'); same(h2.hello.sync.i, 5, 'place in the quiz');
  },
  async 'link: rubbish and floods harm nobody'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'), x = await player(code, 'Blues');
    for (const m of [null, 1, 'x', [], { join: null }, { join: 1 }, { join: { id: {}, n: {} } }, { ans: {} }, { ans: { r: '__proto__', q: 0, t: 'x' } }, { rtc: 1 }, { rtc: { op: 'pull' } }, { take: 'x' }, { react: 99 }, { key: '' + 1, as: 1 }, { offer: 1 }, { ops: 1, frame: 'x' }].filter(m => !m?.key)) x.send(m);
    x.w.send('{'); for (let k = 0; k < 1500; k++) x.send({ react: 1 });
    h.send({ ops: [1, null, [null, 1], [['__proto__', 'bad'], 1], [['i'], 7]] }); h.send({ frame: frame('fine') }); await p.until(m => m.frame?.t === 'fine', 'a screen during a flood'); await nap(300);
    ok(p.log.filter(m => m.react).length <= 12, `reactions let through: ${p.log.filter(m => m.react).length}`); same((await control(code, key)).hello.sync.i, 7, 'state'); same({}.bad, undefined, 'prototype');
  },
  async 'link: a control page can number its messages and hear that each is stored'() { const [code, key] = await make(), h = await control(code, key); h.send({ n: 7, ops: [[['i'], 1]] }); await h.until(m => m.got === 7, 'got'); ok(Math.abs(h.hello.now - Date.now()) < 2000, 'the service’s clock'); },
  async 'link: a countdown started on a second page just after a press on the first reaches players'() {
    const [code, key] = await make(), a = await control(code, key), b = await control(code, key), p = await player(code, 'Reds'), timer = { end: 1, len: 30 };
    a.send({ ops: [[['i'], 1]], frame: frame('one') }); await p.until(m => m.frame?.t === 'one', 'screen'); b.send({ ops: [[['tend'], 1], [['tlen'], 30]], frame: frame('one', { timer }) }); await p.until(m => m.frame?.timer, 'the countdown');
  },
  async 'link: a change too big to store isn’t said to be stored'() {
    const [code, key] = await make(), h = await control(code, key); for (let n = 1; n <= 7; n++) h.send({ n, ops: [[['marks', 'k' + n], 'x'.repeat(190000)]] }); h.send({ n: 8, ops: [[['marks', 'k7'], 'y']] });
    await h.until(m => m.got === 8, 'the last'); ok(h.log.some(m => m.got === 5) && !h.log.some(m => m.got === 6 || m.got === 7), 'said to be stored: ' + h.log.map(m => m.got).filter(Boolean)); const l = (await control(code, key)).hello.sync.marks; same([l.k5?.length, l.k6, l.k7], [190000, undefined, 'y'], 'what is stored');
  },
  async 'media: forty screens can fetch a clip at once, during a quiz'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'), size = 8e6, body = new Uint8Array(size).map((_, i) => i * 7);
    const { id } = await (await fetch(`${API}/api/media?code=${code}`, { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'video/mp4' }, body })).json(), url = `${API}/m/${code}/${id}`;
    const all = Promise.all(Array.from({ length: 40 }, async () => { const r = await fetch(url); return [r.status, Buffer.compare(Buffer.from(await r.arrayBuffer()), Buffer.from(body))].join(); }));
    const t = performance.now(); h.send({ frame: frame('meanwhile') }); await p.until(m => m.frame?.t === 'meanwhile', 'a screen'); say.push(`   a screen took ${(performance.now() - t).toFixed(0)} ms meanwhile`);
    same([...new Set(await all)], ['200,0'], 'what they got'); ok(!p.shut && !h.shut, 'a link was lost');
    const part = await fetch(url, { headers: { range: 'bytes=1499990-1500009' } }); same([part.status, [...new Uint8Array(await part.arrayBuffer())].join()], [206, [...body.slice(1499990, 1500010)].join()], 'a piece across two chunks');
  },
  // ---- Secrets
  async 'secrets: a quizmaster can’t begin another’s round, or see its options or questions that way'() {
    const [code, key] = await make({ rounds: quiz().rounds.map(r => r.id === 'rnd00002' ? { ...r, late: true } : r) }); await second(code, key); const h = await control(code, key), p = await player(code, 'Reds'), h2 = await control(code, key);
    h.send({ ops: [[['who'], 'main'], [['pos'], 'rrnd00001']], frame: frame('trick', { rid: 'rnd00002', clues: { ask: true, id: 'rnd00002', n: 'Two' }, open: [{ id: 'rnd00002', k: 2 }, { id: 'b-rnd00002', k: 1 }] }) }); await p.until(m => m.frame?.t === 'trick', 'screen');
    h.send({ frame: frame('again', { clues: { ask: true, id: 'rnd00002', n: 'Two' }, open: [{ id: 'rnd00002', k: 2 }] }) }); await p.until(m => m.frame?.t === 'again', 'screen'); await h2.until(m => m.frame?.t === 'again', 'screen'); ok(!/HIDDENOPTION|Q3|Q4|"b1"/.test(JSON.stringify([p.log, h2.log, h.log])), 'something of round two got out');
  },
  async 'secrets: options of another’s round stop at the last question asked'() {
    const [code, key] = await make({ rounds: [R('rnd00001', 'One', [Q('Q1', 'A1')]), R('rnd00002', 'Two', [Q('Q3', 'A3', ['first', 'z']), Q('Q4', 'A4', ['UNASKED', 'z'])], { show: 'each' })] }), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds');
    h.send({ ops: [[['who'], sam.id]] }); await nap(50); s.send({ frame: frame('Q3', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 1, o: [['first', 'z', 'x']] }] }) }); await p.until(m => m.frame?.t === 'Q3', 'screen');
    s.send({ ops: [[['who'], 'main']] }); await nap(50); h.send({ frame: frame('break', { open: [{ id: 'rnd00002', k: 2 }] }) }); const f = (await p.until(m => m.frame?.t === 'break', 'screen')).frame; same(f.open[0].o?.[0]?.[0], 'first', 'the question asked'); ok(!/UNASKED/.test(JSON.stringify(f)), 'an option of a question not asked');
  },
  async 'secrets: nothing sent to players has an answer, a hidden round or its options'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds');
    h.send({ ops: [[['who'], 'main'], [['pos'], 'rrnd00001']], frame: frame('Q1', { rid: 'rnd00001', o: ['x', 'y', 'A1'], next: 'rnd00002', open: [{ id: 'rnd00001', k: 1, o: [['x', 'y', 'A1'], ['EARLY', 'z']] }, { id: 'rnd00002', k: 2 }] }) });
    const f = (await p.until(m => m.frame?.t === 'Q1', 'screen')).frame; same(f.open, [{ id: 'rnd00001', k: 1, o: [['x', 'y', 'A1']] }, { id: 'rnd00002', k: 2 }], 'what can be answered'); same(f.next, undefined, 'the next round’s id');
    ok(!/SECRET|EARLY|HIDDENOPTION/.test(JSON.stringify(p.log)), 'a secret reached a player');
    // Once the round has begun, its options come even while another quizmaster has the controls
    h.send({ ops: [[['who'], sam.id], [['pos'], 'rrnd00002']], frame: frame('over', { k: 'card' }) }); await nap(80); s.send({ frame: frame('Two', { k: 'title', rid: 'rnd00002', open: [{ id: 'rnd00002', k: 2 }] }) }); await nap(80);
    s.send({ ops: [[['who'], 'main']] }); await nap(80); h.send({ frame: frame('later', { open: [{ id: 'rnd00002', k: 2 }] }) });
    same((await p.until(m => m.frame?.t === 'later', 'screen')).frame.open[0].o?.[0]?.length, 3, 'options of a round that has begun'); ok(!/SECRET A4|SECRET note/.test(JSON.stringify(p.log)), 'an answer reached a player');
  },
  async 'secrets: each quizmaster sees only their own rounds'() {
    const [code, key] = await make(), sam = await second(code, key);
    const [, a] = await call('GET', '/api/quiz?code=' + code, undefined, key), [, b] = await call('GET', '/api/quiz?code=' + code, undefined, sam.key);
    ok(!/HIDDENOPTION|SECRET A3|Q4|"b1"/.test(JSON.stringify(a)), 'the main quizmaster sees round two'); ok(/SECRET A3/.test(JSON.stringify(b)), 'Sam can’t see round two'); ok(!/SECRET A1|SECRET A5/.test(JSON.stringify(b)), 'Sam sees another round'); ok(!JSON.stringify(b).includes(key) && !b.masters.some(m => m.key), 'Sam sees keys');
    same(b.quiz.when, 1800000000000, 'the start time');
    const h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds'); h.send({ ops: [[['who'], 'main']], frame: frame('x', { open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 2 }] }) }); await nap(80);
    p.send({ ans: { r: 'rnd00001', q: 0, t: 'forMain' } }); p.send({ ans: { r: 'rnd00002', q: 0, t: 'forSam' } }); await s.until(m => m.ans?.t === 'forSam', 'answer'); await h.until(m => m.ans?.t === 'forMain', 'answer');
    ok(!JSON.stringify(h.log).includes('forSam') && !JSON.stringify(s.log).includes('forMain'), 'an answer went to the wrong quizmaster');
  },
  async 'secrets: players can’t do what quizmasters can'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'), x = await player(code, 'Blues'); h.send({ ops: [[['i'], 3]], frame: frame('real') }); await nap(80);
    for (const m of [{ ops: [[['i'], 9]] }, { frame: frame('fake') }, { clear: true }, { here: true }, { pass: { round: 'rnd00001', to: 'x' } }, { offer: { round: 'rnd00001', to: 't:' + x.team.id } }, { rtc: { n: 1, op: 'talk', quiet: true } }]) x.send(m);
    await nap(200); ok(!p.log.some(m => m.frame?.t === 'fake' || m.cleared) && !x.log.some(m => m.here || m.offer || m.given), 'a player had an effect'); same((await control(code, key)).hello.sync.i, 3, 'state');
    x.send({ key: 'aaaa-aaaa-aaaa' }); await nap(200); same(x.shut?.code, 4001, 'a wrong key');
    const y = await player(code, 'Greens'); y.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await y.until(m => m.shut, 'closed round refused');
  },
  async 'secrets: a new code or removal shuts the old one out at once'() {
    const [code, key] = await make(), sam = await second(code, key), s = await control(code, sam.key); const [, o] = await call('POST', '/api/masters?code=' + code, { op: 'key', id: sam.id }, key); await nap(200);
    same(s.shut?.code, 4001, 'the open page'); same((await call('GET', '/api/quiz?code=' + code, undefined, sam.key))[0], 403, 'the old code'); same((await call('GET', '/api/quiz?code=' + code, undefined, o.masters[0].key))[0], 200, 'the new code');
    same((await call('GET', '/api/quiz?code=' + code, undefined, 'x'))[0], 403, 'no code'); same((await call('DELETE', '/api/quiz?code=' + code, undefined, o.masters[0].key))[0], 403, 'someone else deleting the quiz');
  },
  async 'secrets: a sign-in code can’t be guessed by trying many at once'() {
    const email = `t${Date.now()}@example.com`; const [s] = await call('POST', '/api/signin', { email }); if (![200, 502].includes(s)) return say.push(`   skipped: this copy gave ${s} for a code`);
    const l = await Promise.all(Array.from({ length: 30 }, (_, i) => call('POST', '/api/signin', { email, code: String(i).padStart(6, '0') }))); same(l.filter(([, o]) => o.error === 'code').length, 5, 'wrong codes looked at'); same(l.filter(([, o]) => o.token).length, 0, 'let in');
  },
  // ---- Saving
  async 'saving: two pages of one quizmaster can’t overwrite each other, and a bad quiz is refused'() {
    const [code, key] = await make(), [, a] = await call('GET', '/api/quiz?code=' + code, undefined, key); const put = b => call('PUT', '/api/quiz?code=' + code, b, key);
    same((await put({ quiz: { ...a.quiz, title: 'New' }, rev: a.rev }))[0], 200, 'first save'); same((await put({ quiz: a.quiz, rev: a.rev }))[0], 409, 'second save'); same((await put({ quiz: { title: 'x' }, rev: a.rev + 1 }))[0], 400, 'a quiz without rounds'); same((await call('GET', '/api/quiz?code=' + code, undefined, key))[1].quiz.title, 'New', 'title');
  },
  async 'handing over: someone asked while their phone was asleep is asked when it wakes'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'); p.close(); await nap(80); h.send({ offer: { round: 'rnd00001', to: 't:' + p.team.id } }); await nap(80);
    const q = await player(code, { id: p.team.id, n: 'Reds' }), o = await q.until(m => m.offer, 'the question'); q.send({ take: o.offer.id }); const as = await q.until(m => m.key, 'a code'); const g = await h.until(m => m.given, 'the round moving'); same(g.given.to, as.as, 'who has it');
  },
  async 'handing over: the question still says who is asking after the service has slept (takes a while)'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'); p.close(); await nap(80); h.send({ offer: { round: 'rnd00001', to: 't:' + p.team.id } }); await nap(200); h.close(); await nap(13000);
    const q = await player(code, { id: p.team.id, n: 'Reds' }), o = await q.until(m => m.offer, 'the question'); same([o.offer.n, o.offer.round], ['Alex', 'One'], 'who and what');
  },
  // ---- The call, without media
  async 'call: a place is held while a link drops, and a second page gets a place of its own'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), j = await a.ask('join', { name: 'Ann' }); if (j.error === 'off') return say.push('   skipped: this copy has no video service');
    const b = await player(code, 'Blues'), k = await b.ask('join', { name: 'Bob' }); ok(j.ok && k.ok && j.id !== k.id, 'joining'); await a.until(m => m.rtc?.people?.length === 2, 'two people');
    const n = b.log.length; a.close(); await nap(400); ok(b.log.slice(n).filter(m => m.rtc?.people).every(m => m.rtc.people.some(p => p.id === j.id)), 'gone at once');
    const c = await player(code, 'Reds'), again = await c.ask('join', { name: 'Ann', token: j.token }); same(again.id, j.id, 'the same place');
    const d = await player(code, 'Reds'), taken = await d.ask('join', { name: 'Ann', token: j.token }); same(taken.id, j.id, 'the place on the newer page'); await c.until(m => m.rtc?.moved, 'the older page being told');
    await d.ask('leave'); await nap(200); ok(!b.log.filter(m => m.rtc?.people).at(-1).rtc.people.some(p => p.id === j.id), 'still there after leaving');
    await h.ask('talk', { held: k.id, on: true }); ok((await b.until(m => m.rtc?.talk?.held?.includes(k.id), 'mute')), 'mute');
  }
};
const only = process.argv[2] || ''; let count = 0;
for (const [name, f] of Object.entries(TESTS)) {
  if (!name.includes(only)) continue; count++; const was = failed; say.length = 0;
  try { await f(); } catch (e) { failed++; say.push('   FAILED: ' + e.message); }
  for (const s of all) try { s.close(); } catch {} all.clear();
  console.log((failed > was ? 'NO  ' : 'ok  ') + name); for (const l of say) console.log(l);
}
console.log(failed ? `${failed} failed` : `All ${count} passed`); process.exit(failed ? 1 : 0);
