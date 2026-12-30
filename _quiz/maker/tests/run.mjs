// Tests the quiz service against a local copy. One command: node maker/tests/run.mjs [part of a test's name]
// QUIZ_WAY: how screens join, 'stream' or 'poll' for the second way in, 'mix' for every other one, WebSockets if not given
// QUIZ_API: the service's address (http://localhost:8251 if not given)
// A quiz is made with QUIZ_PASSWORD if it is set, or else by the newquiz of the kit.py in the folder QUIZ_KIT (the one above maker/ if not given)
import './place.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import './cloudflare.mjs';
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
// The pages' own link, with as much of a browser as it needs
const kept = new Map(), here = { addEventListener() {}, removeEventListener() {} };
globalThis.window = globalThis; globalThis.addEventListener ||= here.addEventListener; globalThis.removeEventListener ||= here.removeEventListener; globalThis.document ||= here;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) } });
(0, eval)(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../site/link.js'), 'utf8'));
const WAY = process.env.QUIZ_WAY || ''; let turn_ = 0;
const joinBy = way => { if (way === 'any') return code => QuizLink(API, code); const w = way === 'mix' ? ['', 'stream', 'poll'][turn_++ % 3] : way; return code => w ? QuizLink(API, code, w) : new WebSocket(`${API.replace(/^http/, 'ws')}/live/${code}`); };
const all = new Set();
function screen(code, o = {}) {
  const w = joinBy(o.way ?? WAY)(code), s = { w, code, log: [], at: [], shut: null, send: m => w.send(JSON.stringify(m)) };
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
// Somebody who asks to join a team that others are in is let in by one of them, on a screen of theirs that is open here, or else by the quizmaster
async function letIn(s, n) {
  const w = (await s.until(m => m.wait || m.team, 'team', 5000, n)).wait; if (!w) return;
  for (const end = Date.now() + 25000; Date.now() < end; await nap(20)) {
    if (s.log.slice(n).some(m => m.team)) return;
    for (const x of all) if (x !== s && x.code === s.code && !x.shut) { const a = x.team?.id === w.id && x.log.filter(m => m.wants).at(-1)?.wants[0], b = x.log.filter(m => m.door?.asks).at(-1)?.door.asks.find(a => a.to); if (a) { x.send({ wants: { yes: a.id } }); break; } if (b && x.hello?.host) { x.send({ door: { let: b.id } }); break; } }
  }
}
const player = async (code, team, o) => { const s = screen(code, o); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); if (o?.place) s.send({ in: { place: o.place, on: 1 } }); if (team) { const n = s.log.length; s.send({ join: typeof team === 'string' ? { n: team } : team }); await letIn(s, n); s.team = (await s.until(m => m.team, 'team', 5000, n)).team; } return s; };
const frame = (t, o = {}) => ({ v: 1, k: 'q', title: 'Test', theme: 'party', t, i: 0, open: [], ...o });
const middle = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))];

const draw = i => ({ t: 'Draw ' + i, a: 'SECRET drawing', n: '', p: 1, y: 'draw', x: { say: 'HOWTODRAW' } });
// A small photograph's bones: its size, and the notes a camera leaves, with a place in them
function jpeg(w, h, turn = 1) {
  const note = Buffer.concat([Buffer.from('Exif\0\0MM\0*\0\0\0\x08\0\x01\x01\x12\0\x03\0\0\0\x01\0', 'latin1'), Buffer.from([turn, 0, 0, 0, 0, 0, 0]), Buffer.from('GPSPLACE')]), seg = (k, b) => Buffer.concat([Buffer.from([255, k, (b.length + 2) >> 8, (b.length + 2) & 255]), b]);
  return Buffer.concat([Buffer.from([255, 216]), seg(0xe0, Buffer.from('JFIF\0')), seg(0xe1, note), seg(0xc0, Buffer.from([8, h >> 8, h & 255, w >> 8, w & 255, 3, 0, 0])), seg(0xda, Buffer.from([1, 2, 3])), Buffer.alloc(500, 7), Buffer.from([255, 217])]);
}
// The service's own parts, to test on their own, and one quiz's object with storage and screens that are only here
const inside = async () => { const t = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../worker/worker.js'), 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${new URL(`../worker/${n}.js`, import.meta.url)}'`).replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }') + '\nexport { photo, quickest };'; return import('data:text/javascript;base64,' + Buffer.from(t).toString('base64')); };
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
    // A whole quiz from its first screen: twenty screens in a row, with everybody answering and some reacting to each. Gives how long 95% of the screens took, and whether that is quick
    const go = async () => {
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
      const came = () => late.length === 500 && people.reduce((n, p) => n + p.log.filter(m => m.kept).length, 0) === 500 && hosts.slice(0, 2).every(h => h.log.filter(m => m.ans).length === 500); for (const end = Date.now() + 15000; Date.now() < end && !came();) await nap(50);
      // A busy computer is given longer, in proportion to how busy it is
      const most = 400 * Math.max(1, os.loadavg()[0] / os.cpus().length), slow = middle(late, .95); same(late.length, 500, 'screens that arrived');
      say.push(`   a screen reaches everyone: half in ${middle(late, .5).toFixed(0)} ms, 95% in ${slow.toFixed(0)} ms, the last in ${Math.max(...late).toFixed(0)} ms. ${most.toFixed(0)} ms are allowed`);
      same(people.reduce((n, p) => n + p.log.filter(m => m.kept).length, 0), 500, 'answers stored');
      same(hosts[0].log.filter(m => m.ans).length, 500, 'answers at the first control page'); same(hosts[1].log.filter(m => m.ans).length, 500, 'answers at the second');
      same(hosts[2].log.filter(m => m.ans).length, 0, 'answers at another quizmaster’s page');
      const again = await control(code, key); same(Object.keys(again.hello.answers).length, 12, 'teams with answers'); for (const a of Object.values(again.hello.answers)) same(Object.keys(a.rnd00004).length, 10, 'answers of a team');
      for (const s of [...people, ...hosts, again]) s.close(); return slow < most;
    };
    // A pause of the computer can make one go slow. After a slow one there are two more, each with a new quiz, and both have to be quick
    if (!await go()) { const next = [await go(), await go()]; ok(next.every(Boolean), 'after a slow go, two more with new quizzes are quick. Pauses of the computer alone do this about three times in a hundred: run it once more before looking for a cause'); }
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
    const n = b.log.length; b.send({ ans: { r: 'rnd00001', q: 0, t: two } }); await b.until(m => m.kept?.t === two, 'kept', 5000, n); h.send({ clear: true }); await h.until(m => m.cleared, 'cleared'); same((await control(code, key)).hello.answers, {}, 'after clearing');
  },
  async 'answers: sixteen words four at a time, the same for the whole team, with four wrong goes'() {
    const G4 = [['Birds', ['Robin', 'Swift', 'Kite', 'Crane']], ['Fish', ['Cod', 'Perch', 'Bass', 'Ray']], ['Tools', ['Saw', 'File', 'Plane', 'Level']], ['Hats', ['Bowler', 'Fez', 'Beret', 'Boater']]], sixteen = (tries, more = {}) => ({ t: 'Four fours', a: 'x', n: '', p: 4, y: 'wall', x: { g: G4.map(([n, l]) => ({ n, l })), ...(tries ? { tries } : {}) }, ...more }), w4 = i => G4[i][1], mixed = (a, b) => [...w4(a).slice(0, 3), w4(b)[0]];
    const [code, key] = await make({ rounds: [R('rnd00001', 'Walls', [sixteen(4), sixteen(0)], { show: 'each' })] }), h = await control(code, key), a = await player(code, 'Reds'), b = await player(code, { id: a.team.id, n: 'Reds' }), c = await player(code, 'Blues'), at = { r: 'rnd00001', q: 0 }, go = async (s, g) => { const n = s.log.length; s.send({ try: { ...at, g } }); return (await s.until(m => m.tried || m.shut, 'what is said of it', 5000, n)); };
    ok((await go(a, w4(0))).shut, 'before it is open'); h.send({ frame: frame('wall', { open: [{ id: 'rnd00001', k: 1, only: 0 }] }) }); await a.until(m => m.frame?.t === 'wall', 'open'); let x = (await go(a, mixed(0, 1))).tried; same([x.ok, x.near, x.s.n, x.s.g.length], [undefined, 1, 1, 0], 'one away'); same((await b.until(m => m.tried, 'the other phone')).tried.s.n, 1, 'the team’s other phone is told'); same((await go(b, mixed(0, 1))).tried.s.n, 1, 'the same four cost nothing');
    x = (await go(b, w4(3))).tried; same([x.ok, x.s.m], [1, ['Hats']], 'a group, and what links it'); const t = JSON.stringify([w4(3)]); same((await a.until(m => m.ans, 'the answer')).ans.t, t, 'it is the team’s answer'); same((await h.until(m => m.ans, 'the quizmaster')).ans.t, t, 'and the quizmaster has it'); ok(!c.log.some(m => m.tried) && !/Hats|Birds/.test(JSON.stringify(c.log)), 'nobody else hears anything');
    a.send({ ans: { ...at, t: JSON.stringify(G4.map(g => g[1])) } }); await nap(150); same((await control(code, key)).hello.answers[a.team.id].rnd00001[0], t, 'what hasn’t been found can’t be sent'); for (const [i, j] of [[0, 2], [1, 2], [1, 0]]) x = (await go(a, mixed(i, j))).tried; same(x.s.n, 4, 'four wrong goes'); x = (await go(a, w4(1))).tried; same([x.ok, x.s.g.length], [undefined, 1], 'and it is over');
    a.close(); const d = await player(code, { id: a.team.id, n: 'Reds' }); x = (await go(d)).tried; same([x.s.n, x.s.g.length], [4, 1], 'somebody who comes back is told how far they got'); c.send({ ans: { ...at, t: JSON.stringify([w4(0), w4(1)]) } }); await c.until(m => m.kept, 'a page from before may still answer all at once');
    h.send({ frame: frame('two', { open: [{ id: 'rnd00001', k: 2, only: 1 }] }) }); await c.until(m => m.frame?.t === 'two', 'the older one'); let n = c.log.length; c.send({ try: { r: 'rnd00001', q: 1, g: w4(0) } }); await nap(150); ok(!c.log.slice(n).some(m => m.tried), 'one from before says nothing'); c.send({ ans: { r: 'rnd00001', q: 1, t: JSON.stringify([w4(2)]) } }); await c.until(m => m.kept?.q === 1, 'and is answered as it was'); h.send({ clear: true }); await h.until(m => m.cleared, 'cleared'); h.send({ frame: frame('again', { open: [{ id: 'rnd00001', k: 1, only: 0 }] }) }); await c.until(m => m.frame?.t === 'again', 'again'); n = d.log.length; d.send({ try: at }); same((await d.until(m => m.tried, 'afterwards', 5000, n)).tried.s.n, 0, 'played again, it starts from nothing');
  },
  async 'a team consults: who else is in it, what is said in it, and whose answer it is'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), other = await player(code, 'Blues'); a.send({ name: 'Bet' }); const b = await player(code, { id: a.team.id, n: 'Reds' });
    await a.until(m => m.mates?.none === 1, 'who else is in the team'); same((await b.until(m => m.mates?.l.length, 'and for the other')).mates, { l: ['Bet'], none: 0 }, 'names, for those in it'); h.send({ frame: frame('open', { open: [{ id: 'rnd00001', k: 2 }] }) }); for (const p of [a, b]) await p.until(m => m.frame?.t === 'open', 'the question');
    b.send({ chat: { t: 'Cardiff?', to: 'team' } }); const c = (await a.until(m => m.chat, 'the message')).chat; same([c.t, c.n, c.nameless, c.to], ['Cardiff?', 'Reds', 1, 'team'], 'from somebody without a name'); b.send({ ans: { r: 'rnd00001', q: 0, t: 'Cardiff' } }); const x = (await a.until(m => m.ans, 'the answer')).ans; same([x.t, x.by, x.was], ['Cardiff', '', undefined], 'the first'); a.send({ ans: { r: 'rnd00001', q: 0, t: 'Swansea' } }); const y = (await b.until(m => m.ans?.t === 'Swansea', 'the change')).ans; same([y.by, y.was], ['Bet', 1], 'and who changed it');
    const z = (await h.until(m => m.ans?.t === 'Swansea', 'the controls')).ans; await nap(150); same([Object.keys(z).filter(k => ['by', 'was'].includes(k)), h.log.some(m => m.chat || m.mates), other.log.some(m => m.chat || m.ans || m.mates?.l.length || m.mates?.none)], [[], false, false], 'the controls and another team have none of it'); for (const p of [h, a, b, other]) p.close();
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
    s.send({ secret: { to: b.team.id, h: 'x', t: 'WRONG' } }); h.send({ secret: { to: id, h: 'Draw this', t: 'WHISPER' } }); await a.until(m => m.secret, 'the words'); await a2.until(m => m.secret, 'the words on the other screen'); await nap(60); same(said(a), { h: 'Draw this', t: 'WHISPER', pen: 0 }, 'the words');
    const c = await player(code, { id, n: 'Reds' }); await c.until(m => m.secret, 'the words again'); const act = { team: id, n: 'Ann' }; h.send({ secret: null }); h.send({ frame: frame('acting', { act }) }); h.send({ secret: { to: id, h: 'Draw this', t: 'WHISPER' } }); await b.until(m => m.frame?.t === 'acting', 'screen'); h.send({ frame: frame('acting 2', { act }) }); await b.until(m => m.frame?.t === 'acting 2', 'screen'); same(said(a)?.t, 'WHISPER', 'still there');
    ok(!/WHISPER|WRONG/.test(JSON.stringify([b.log, none.log, h.log, s.log, (await control(code, key)).log])), 'the words got out'); const n = a.log.length; h.send({ frame: frame('next') }); await a.until(m => m.secret === null, 'gone', 3000, n); const d = await player(code, { id, n: 'Reds' }); await nap(50); same(said(d), null, 'after the question');
    h.send({ secret: { to: id, h: '', t: 'SECOND' } }); await nap(60); h.send({ secret: { to: b.team.id, h: '', t: 'THIRD' } }); await b.until(m => m.secret, 'the other team’s'); await nap(30); same(said(a), null, 'one team at a time'); h.send({ secret: null }); await nap(60); same(said(b), null, 'cleared');
    h.send({ buzzer: { on: true, id: 'z' } }); h.send({ ops: [[['who'], sam.id]] }); await a.until(m => m.buzzer?.on === false, 'the buzzer closing when the turn passes');
  },
  async 'secret words: a team that draws on two screens has one pen'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), a2 = await player(code, 'Reds'), b = await player(code, 'Blues'), id = a.team.id, r = 'rnd00001', pen = p => p.log.filter(m => 'secret' in m).at(-1)?.secret?.pen, draws = (p, t) => p.send({ ans: { r, q: 0, t } });
    const up = async (y, w) => { h.send({ secret: null }); h.send({ frame: frame('What is it?', { rid: r, y, act: { team: id, n: 'Reds' }, open: [{ id: r, k: 1 }] }) }); h.send({ secret: { to: id, h: '', t: w } }); await a2.until(m => m.secret?.t === w, 'the words'); await nap(40); };
    await up('sketch', 'WHISPER'); same([pen(a), pen(a2)], [0, 0], 'nobody has the pen'); draws(a, '▸'); draws(a2, '▸'); await nap(60); same([pen(a), pen(a2)], [0, 0], 'an empty paper takes nothing');
    draws(a, '▸D1.first'); await a2.until(m => m.ans?.t === '▸D1.first', 'the drawing on the other screen'); await nap(40); ok(pen(a2) && !pen(a2).me, 'whoever draws first has the pen: ' + JSON.stringify(pen(a2))); ok(pen(a) === 0, 'and is told nothing while it draws');
    draws(a2, '▸'); draws(a2, '▸D1.second'); await a2.until(m => m.ans?.t === '▸D1.first' && a2.log.filter(x => x.ans?.t === '▸D1.first').length > 2, 'what there is, twice'); ok(!JSON.stringify(a.log).includes('second'), 'the other screen changes nothing');
    a2.send({ pen: 1 }); await a2.until(m => m.secret?.pen?.me, 'the pen'); await nap(40); ok(!pen(a).me, 'one at a time'); draws(a2, '▸D1.first.more'); await a.until(m => m.ans?.t === '▸D1.first.more', 'the drawing goes on'); draws(a, '▸'); await a.until(m => m.ans?.t === '▸D1.first.more' && a.log.at(-1).ans, 'refused'); b.send({ pen: 1 }); await nap(60); ok(pen(a2)?.me === 1, 'nobody from another team can take it');
    h.send({ secret: { to: id, h: '', t: 'WHISPER' } }); await nap(60); ok(pen(a2)?.me === 1, 'the same words again leave the pen where it is'); await up('sketch', 'ANOTHER'); same([pen(a), pen(a2)], [0, 0], 'a new turn begins without'); ok(!/WHISPER|ANOTHER/.test(JSON.stringify(b.log)), 'the words got out');
    await up('act', 'THIRD'); a.send({ pen: 1 }); await nap(40); draws(a2, '▸'); await nap(60); ok(a2.log.some(m => m.kept?.r === r && m.kept.t === '▸'), 'kinds where nothing is made on a screen are as they were');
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
    const { photo, Quiz } = await inside(), from = t => new Uint8Array(Buffer.from(t, 'base64')), has = b => Buffer.from(b).includes('PLACE'), png = from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAAFklEQVR4XmM8IafBgA0wYRVlYKCLBACg0gEa7u0NVwAAAABJRU5ErkJggg=='), pngs = from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAADXRFWHRDb21tZW50AFBMQUNFU6aZ3wAAACBlWElmTU0AKgAAAAgAAQEPAAIAAAAGAAAAGgAAAABQTEFDRQCQckoAAAAAFklEQVR4XmM8IafBgA0wYRVlYKCLBACg0gEa7u0NVwAAAABJRU5ErkJggg=='), webp = from('UklGRiIAAABXRUJQVlA4TBYAAAAvB0ABAAdQjyIXpf8BgCD8b5uI6H8I'), webps = from('UklGRnAAAABXRUJQVlA4WAoAAAAMAAAABwAABQAAVlA4TBYAAAAvB0ABAAdQjyIXpf8BgCD8b5uI6H8IRVhJRiAAAABNTQAqAAAACAABAQ8AAgAAAAYAAAAaAAAAAFBMQUNFAFhNUCAMAAAAPHg+UExBQ0U8L3g+');
    same([webp, png, new Uint8Array(Buffer.from('GIF89a............'))].map(b => photo(b)?.type), ['image/webp', 'image/png', undefined], 'types'); const o = photo(new Uint8Array(jpeg(640, 480, 6))); ok(photo(o.bytes) && Buffer.from(o.bytes).includes('Exif'), 'the way up is kept'); same([...o.bytes.slice(2, 6)], [255, 225, 0, 34], 'and nothing else');
    // A PNG and a WebP lose what isn't the picture, and what follows its end. One without notes stays as it is
    const after = b => new Uint8Array(Buffer.concat([b, Buffer.from('PLACE')])), hex = b => Buffer.from(b).toString('hex'), w = photo(webps).bytes; same([has(pngs), has(webps)], [true, true], 'the notes are there'); same([hex(photo(pngs).bytes), hex(photo(after(pngs)).bytes), hex(photo(png).bytes)], Array(3).fill(hex(png)), 'a PNG with notes comes out as the one without'); same([has(w), has(photo(after(webps)).bytes), w[20] & 12, new DataView(w.buffer).getUint32(4, true) === w.length - 8, hex(w).endsWith(hex(webp).slice(24)), hex(photo(webp).bytes) === hex(webp)], [false, false, 0, true, true, true], 'and a WebP');
    same([png.slice(0, 40), png.slice(0, -5), webps.slice(0, 40), webp.slice(0, -5)].map(b => photo(b)), [null, null, null, null], 'one that isn’t whole isn’t taken'); new DataView(png.buffer).setUint32(16, 50000); same(photo(png), null, 'a size that would stop a phone');
    const one = Buffer.from(jpeg(640, 480)), two = photo(new Uint8Array(Buffer.concat([one, one]))); same([Buffer.from(two.bytes).includes('GPSPLACE'), two.bytes.length < one.length], [false, true], 'a second picture after the end, with the place in it'); const parts = Buffer.concat([one.subarray(0, -2), Buffer.from([255, 0, 9, 255, 0xd3, 9, 255, 0xda, 0, 5, 1, 2, 3, 8, 8, 8, 255, 217])]); ok(Buffer.from(photo(new Uint8Array(parts)).bytes).subarray(-12).equals(parts.subarray(-12)), 'one sent in several passes is whole'); same(photo(new Uint8Array(one.subarray(0, one.length - 511))), null, 'one with nothing in it');
    const old = Date.now() - 45 * 36e5, now = Date.now(), { q, store } = object(Quiz, { quiz: { rounds: [] }, 'u:old': { at: old, size: 5 }, 'ub:old': 1, 'u:new': { at: now, size: 5 }, 'ub:new': 1, 'chat:all': [{ id: 'a', at: old }, { id: 'b', at: now }], 'chat:t': [{ id: 'c', at: old }], folk: [{ id: 'x', at: old }], 'a:t': { r: { 0: 'x' } } }); await q.alarm(); ok(store.get('clean') === store.alarm, 'when is kept'); store.delete('clean');
    same([...store.keys()].sort(), ['a:t', 'chat:all', 'folk', 'quiz', 'u:new', 'ub:new'], 'what is left'); same([store.get('chat:all').length, store.get('folk').length], [1, 0], 'messages and names'); ok(store.alarm > now + 40 * 36e5 && store.alarm < now + 48 * 36e5, 'when it looks again');
  },
  async 'people: each address is a number, and the address goes nowhere'() {
    const { Quiz } = await inside(), { q, store } = object(Quiz, { quiz: { rounds: [] } }), l = []; for (const x of ['81.2.3.4', '81.2.3.5', '81.2.3.4', '2a00:1:2:3']) l.push(await q.house(x)); same(l, ['1', '2', '1', '3'], 'numbers'); ok(!/81\.2|2a00/.test(JSON.stringify([...store])), 'an address was kept'); await q.tidy(); ok(!store.has('homes'), 'kept once everyone has gone');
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
    const back = await player(code, { id: a.team.id, n: 'Reds' }); await back.until(m => m.chats?.some(c => c.t === 'JUSTUS'), 'the team’s messages'); await back.until(m => m.chats?.some(x => x.id === c.id), 'everyone’s messages'); ok(!back.hello.chats, 'a page that has only opened was given messages'); b.send({ unsay: c.id }); await nap(50); ok(!a.log.some(m => m.unsay), 'a player took one down'); h.send({ unsay: c.id }); await a.until(m => m.unsay === c.id, 'taken down'); const later = await player(code, { id: a.team.id, n: 'Reds' }); await later.until(m => m.chats?.some(c => c.t === 'JUSTUS'), 'the team’s messages, later'); await later.until(m => m.people?.length, 'who is here'); await nap(50); ok(!later.log.some(m => m.chats?.some(x => x.id === c.id)), 'still kept');
    for (let k = 0; k < 11; k++) { const l = await Promise.all(Array.from({ length: 5 }, () => player(code, 'Greens'))); l.forEach(p => p.send({ chat: { t: 'n' + k, to: 'all' } })); await Promise.all(l.map(p => p.until(m => m.chat?.t === 'n' + k, 'n' + k))); l.forEach(p => p.close()); } same((await control(code, key)).hello.chats.length, 50, 'the last fifty');
    const [, z] = await call('GET', '/api/quiz?code=' + code, undefined, key); await call('PUT', '/api/quiz?code=' + code, { quiz: { ...z.quiz, chat: false }, rev: z.rev }, key); await a.until(m => m.typed === false, 'told that they are off'); a.send({ chat: { t: 'x', to: 'team' } }); await a.until(m => m.nochat === 'off', 'refused'); const q = await player(code); same([q.hello.typed, q.hello.chats], [false, undefined], 'someone new');
  },
  // ---- People and teams
  async 'people: someone who comes late to a mixed quiz goes into the smallest team'() {
    const [code, key] = await make({ sides: 'mix' }), h = await control(code, key), l = await Promise.all([0, 1, 2].map(() => player(code))); for (const [i, n] of ['Ann', 'Bob', 'Cat'].entries()) l[i].send({ name: n, seat: 1 }); await l[0].until(m => m.people?.length === 3, 'three people'); ok(!l.some(p => p.log.some(m => m.side)), 'in a team before the start');
    h.send({ here: true }); const w = Object.fromEntries((await h.until(m => m.here, 'who is here')).people.map(x => [x.n, x.id])); h.send({ ops: [[['order'], []], [['who'], 'main'], [['on'], Date.now()]] }); h.send({ sides: [{ n: 'Holly', who: [w.Ann, w.Bob] }, { n: 'Ivy', who: [w.Cat] }] }); await l[2].until(m => m.side, 'mixed');
    const quiet = await player(code); quiet.send({ name: 'Dan' }); const late = await player(code); late.send({ name: 'Eve', seat: 1 }); same((await late.until(m => m.wait, 'a team for Eve')).wait.n, 'Ivy', 'the smallest'); await letIn(late, 0); await late.until(m => m.team, 'and its answers'); await nap(80); ok(!quiet.log.some(m => m.side), 'someone watching was moved');
  },
  async 'people: names beside teams, who is here, and mixing into teams that lasts'() {
    const [code, key] = await make({ sides: 'mix' }), h = await control(code, key), names = ['Ann', 'Bob', 'Cat', 'Dan'], l = await Promise.all(names.map(() => player(code))); l.forEach((p, i) => p.send({ name: names[i] })); const list = async () => { const n = h.log.length; h.send({ here: true }); return (await h.until(m => m.here, 'who is here', 5000, n)).people; };
    await l[0].until(m => m.people?.length === 4, 'the people list'); same(l[0].log.filter(m => m.people).at(-1).people.sort((a, b) => a.n < b.n ? -1 : 1), names.map(n => ({ n, team: '' })), 'names and teams only'); const p = await list(); same(p.map(x => x.n).sort(), names, 'names at the controls'); ok(p.every(x => /^[a-z0-9]{8}$/.test(x.id) && x.home === p[0].home && /^\d{1,3}$/.test(x.home)), 'places, all in one home'); same([l[0].hello.sides, (await player((await make())[0])).hello.sides], ['mix', undefined], 'how people play');
    h.send({ ops: [[['order'], []], [['who'], 'main']] }); const w = Object.fromEntries(p.map(x => [x.n, x.id])); h.send({ sides: [{ n: 'Holly', who: [w.Ann, w.Bob] }, { n: 'Ivy', who: [w.Cat, w.Dan] }] }); const side = (await l[0].until(m => m.side, 'being moved')).side; same(side.n, 'Holly', 'the team'); await l[0].until(m => m.team?.id === side.id, 'and its answers'); const ivy = (await l[3].until(m => m.side, 'being moved')).side;
    await nap(80); const sync = (await control(code, key)).hello.sync; same(sync.order.map(id => sync.tn[id]), ['Holly', 'Ivy'], 'teams in the scores'); h.send({ ops: [[['tp', side.id, 'x'], 5]], frame: frame('q', { open: [{ id: 'rnd00001', k: 1 }] }) }); await nap(50); l[0].send({ ans: { r: 'rnd00001', q: 0, t: 'ours' } }); await l[1].until(m => m.ans?.t === 'ours', 'the team’s answer');
    // Cat's screen drops, everyone is mixed again, and Cat comes back saying the old team. Dan's comes back with its place and no team
    const cat = l[2], place = l[3].hello.place; cat.close(); l[3].close(); await nap(80); h.send({ sides: [{ n: 'Holly', who: [w.Ann, w.Cat] }, { n: 'Oak', who: [w.Bob, w.Dan] }] }); await l[1].until(m => m.side?.n === 'Oak', 'moved again'); const back = await player(code, null, { place: cat.hello.place }); back.send({ name: 'Cat', place: cat.hello.place }); back.send({ join: { id: ivy.id, n: 'Ivy' } }); await back.until(m => m.side?.id === side.id, 'Cat in her new team'); same((await back.until(m => m.team?.id === side.id, 'the team')).mine.rnd00001, { 0: 'ours' }, 'its answers');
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
  // ---- Coming back to questions
  async 'back: words and pictures of open rounds go as far as they have been asked, and another’s only once it has begun'() {
    const pic = 'a'.repeat(20), [code, key] = await make({ rounds: [R('rnd00001', 'One', [Q('Q1', 'A1')]), R('rnd00002', 'Two', [{ ...Q('ASKEDTWO', 'A3'), m: { k: 'pic', id: pic, name: 'FILENAME' } }, Q('UNASKED', 'A4')], { show: 'each', open: 'end' })] }), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), p = await player(code, 'Reds'), two = o => ({ id: 'rnd00002', k: 2, told: 1, till: 'end', ...o });
    h.send({ frame: frame('early', { open: [two()] }) }); await p.until(m => m.frame?.t === 'early', 'screen'); ok(!/ASKEDTWO|UNASKED/.test(JSON.stringify([p.log, h.log])), 'a round that has not begun');
    h.send({ ops: [[['who'], sam.id]] }); await nap(50); s.send({ frame: frame('two', { rid: 'rnd00002', open: [{ id: 'rnd00002', k: 1, t: ['ASKEDTWO'] }] }) }); await p.until(m => m.frame?.t === 'two', 'screen'); s.send({ ops: [[['who'], 'main']] }); await nap(50); h.send({ frame: frame('back', { open: [two()] }) });
    const o = (await p.until(m => m.frame?.t === 'back', 'screen')).frame.open[0]; same([o.t, o.m, o.till], [['ASKEDTWO'], [{ k: 'pic', id: pic }], 'end'], 'what players get'); ok(!/UNASKED|SECRET|FILENAME/.test(JSON.stringify([p.log, h.log])), 'more than that'); ok((await call('GET', '/api/quiz?code=' + code, undefined, key))[1].quiz.rounds[1].open === 'end', 'when another’s round closes is known');
  },
  async 'back: a mark to come back is shared by the team and the round’s quizmaster alone, and what is left is counted without being shown'() {
    const [code, key] = await make(), sam = await second(code, key), h = await control(code, key), s = await control(code, sam.key), a = await player(code, 'Reds'), b = await player(code, 'Reds'), c = await player(code, 'Blues'), open = [{ id: 'rnd00002', k: 2 }];
    h.send({ ops: [[['who'], sam.id]] }); await nap(50); s.send({ frame: frame('two', { k: 'title', rid: 'rnd00002', open }) }); await a.until(m => m.frame?.t === 'two', 'screen'); a.send({ ans: { r: 'rnd00002', q: 1, t: 'PRIVATE' } }); a.send({ ans: { r: 'f-rnd00002', q: 1, t: '1' } }); await b.until(m => m.ans?.r === 'f-rnd00002', 'the mark on the other device');
    a.send({ ans: { r: 'f-rnd00002', q: 0, t: 'rubbish' } }); await a.until(m => m.shut?.r === 'f-rnd00002', 'a mark that isn’t one'); a.send({ ans: { r: 'f-rnd00001', q: 0, t: '1' } }); await a.until(m => m.shut?.r === 'f-rnd00001', 'a mark on a closed round'); ok(!/f-rnd/.test(JSON.stringify([c.log, h.log])), 'a mark went to another team, or to a quizmaster whose round it isn’t'); ok(/f-rnd00002/.test(JSON.stringify(s.log)), 'the round’s own quizmaster hears of it');
    h.send({ still: true }); const n = (await h.until(m => m.still, 'the count')).still; same(n.rnd00002, { [a.team.id]: 1 }, 'the count'); ok(!JSON.stringify(h.log).includes('PRIVATE'), 'the main quizmaster saw an answer');
    // The other quizmaster can open or close their round while the main one has the controls, and nothing else
    h.send({ ops: [[['who'], 'main']] }); await nap(50); s.send({ ops: [[['keep', 'rnd00002'], 0], [['pos'], 'x']] }); await h.until(m => m.ops?.some(([p, v]) => p[0] === 'keep' && v === 0), 'closing it'); ok(!h.log.some(m => m.ops?.some(([p, v]) => p[0] === 'pos' && v === 'x')), 'the place moved');
  },
  async 'back: an answer to a question opened again after its time earns nothing for quickness'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'); h.send({ frame: frame('on', { rid: 'rnd00004', open: [{ id: 'rnd00004', k: 3, late: 2 }] }) }); await a.until(m => m.frame?.t === 'on', 'screen');
    a.send({ ans: { r: 'rnd00004', q: 0, t: 'late' } }); a.send({ ans: { r: 'rnd00004', q: 2, t: 'prompt' } }); const x = (await h.until(m => m.ans?.t === 'late', 'answer')).ans.at, y = (await h.until(m => m.ans?.t === 'prompt', 'answer')).ans.at; ok(x > 1e9, 'the late one: ' + x); ok(y < 20000, 'the one on the screen: ' + y);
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
  // ---- The second way in
  async 'second way: from requests to a WebSocket and back in the middle of everything, in order, and nobody notices'() {
    const [code, key] = await make({ chat: true }), h = await control(code, key), Real = WebSocket, after = QuizLink.after, open = [{ id: 'rnd00004', k: 10 }]; let tries = 0, blocked = true;
    globalThis.WebSocket = class extends Real { constructor(u) { tries++; if (blocked) throw new Error('blocked'); super(u); } }; QuizLink.after = [700, 100];
    try {
      const links = [], p = screen(code, { way: 'any' }); links.push(p.w); await p.open; p.hello = await p.until(m => 'frame' in m, 'first screen'); p.send({ name: 'Ann' }); p.send({ join: { n: 'Reds' } }); await letIn(p, 0); const team = (await p.until(m => m.team, 'team')).team; same(p.w.way, 'stream', 'the way in');
      await h.until(m => m.players === 1, 'counted'); await nap(500); const from = h.log.length; let n = 0, k = 0; const id = setInterval(() => { h.send({ frame: frame('N' + n++, { open }) }); p.send({ ans: { r: 'rnd00004', q: k % 10, t: 'A' + k++ } }); if (n === 60) blocked = false; }, 15);
      for (const end = Date.now() + 9000; Date.now() < end && p.w.way !== 'web'; await nap(20)); await nap(500); clearInterval(id); same(p.w.way, 'web', 'the way after'); await p.until(m => m.frame?.t === 'N' + (n - 1), 'the last screen'); await p.until(m => m.kept?.t === 'A' + (k - 1), 'the last answer'); await h.until(m => m.ans?.t === 'A' + (k - 1), 'the last answer at the control page'); ok(tries > 1 && n > 80, `moved in the middle (${tries} tries, ${n} screens)`);
      same(p.log.filter(m => m.frame?.t).map(m => m.frame.t), Array.from({ length: n }, (_, i) => 'N' + i), 'every screen once, in order'); same(p.log.filter(m => m.kept).map(m => m.kept.t), Array.from({ length: k }, (_, i) => 'A' + i), 'every answer once, in order'); same(h.log.filter(m => m.ans).map(m => m.ans.t), Array.from({ length: k }, (_, i) => 'A' + i), 'answers at the control page');
      ok(!h.log.slice(from).some(m => 'players' in m && m.players !== 1), 'the number of screens flickered'); ok(!p.shut, 'the page was told of a gap'); h.send({ here: true }); same((await h.until(m => m.here, 'who is here')).people.map(p => [p.n, p.team]), [['Ann', team.id]], 'the same person'); p.close();
    } finally { globalThis.WebSocket = Real; QuizLink.after = after; kept.clear(); }
  },
  async 'second way: a quizmaster and players on every way in play together, and a buzzer is fair'() {
    const [code, key] = await make(), h = screen(code, { way: 'poll' }); await h.open; h.send({ key }); await h.until(m => m.host, 'let in'); const l = []; for (const way of ['stream', 'poll', '']) l.push(await player(code, 'Team ' + (way || 'web'), { way }));
    h.send({ ops: [[['who'], 'main']] }); await nap(300); const wins = {}; let slow = 0;
    for (let i = 0; i < 12; i++) { h.send({ buzzer: { on: true, id: 'z' + i } }); await Promise.all(l.map(p => p.until(m => m.buzzer?.id === 'z' + i, 'open'))); await nap(30); const first = l[i % 3], t = performance.now(); first.send({ buzz: 'z' + i }); await nap(45); l.filter(p => p !== first).forEach(p => p.send({ buzz: 'z' + i })); const b = (await h.until(m => m.buzz?.race === 'z' + i, 'a winner')).buzz; slow = Math.max(slow, performance.now() - t); if (b.id === first.team.id) wins[i % 3] = (wins[i % 3] || 0) + 1; }
    ok(Object.values(wins).reduce((a, b) => a + b, 0) >= 11, 'first to press, by 45 ms, wins on each way: ' + JSON.stringify(wins)); ok(slow < 900, 'the winner is known soon: ' + slow.toFixed(0));
  },
  async 'second way: a message sent twice counts once, a stranger’s token opens nothing, and one that stops asking has gone (takes a while)'() {
    const [code, key] = await make(), h = await control(code, key), ask = async b => { const r = await fetch(`${API}/link/${code}`, { method: 'POST', body: JSON.stringify(b) }); return [r.status, (await r.text()).split('\n').filter(Boolean).map(x => JSON.parse(x))]; }, [, first] = await ask({ open: 1 }), s = first[0].s; ok(/^[a-z0-9]{32}$/.test(s), 'a token'); same(first[1][0], 1, 'the first message'); await h.until(m => m.players === 1, 'counted');
    const m = [JSON.stringify({ name: 'Ann' }), JSON.stringify({ join: { n: 'Reds' } }), JSON.stringify({ chat: { t: 'hello', to: 'all' } })]; same(await Promise.all([ask({ s, n: 1, m }), ask({ s, n: 1, m })]).then(l => l.map(x => x[1][0].up)), [3, 3], 'the same twice at once'); await ask({ s, n: 1, m }); await nap(100); same(h.log.filter(m => m.chat).length, 1, 'one message');
    same((await ask({ s: 'x'.repeat(32), got: 0 }))[0], 410, 'a token that isn’t one'); same((await ask({ s, now: JSON.stringify({ chat: { t: 'jump', to: 'all' } }) }))[0], 200, 'only a press may jump the queue'); same((await fetch(`${API}/link/${code}`, { method: 'POST', body: 'rubbish' })).status, 400, 'rubbish'); same((await ask({ s, got: 0 }))[1].slice(0, 1), first.slice(1, 2), 'nothing is dropped until it is known to have arrived'); same((await fetch(`${API}/link/ZZZZZ`, { method: 'POST', body: '{"open":1}' })).status, 404, 'no quiz');
    await nap(700); const all = (await ask({ s, got: 0 }))[1], last = all.at(-1)[0], t = performance.now(), wait = ask({ s, got: last }); await nap(300); h.send({ frame: frame('now') }); const got = (await wait)[1]; ok(got.length === 1 && got[0][0] === last + 1 && JSON.parse(got[0][1]).frame.t === 'now' && performance.now() - t < 900, 'a request that waits is answered at once'); ok(!h.log.some(m => m.chat?.t === 'jump'), 'something jumped the queue');
    const n = h.log.length; await h.until(m => m.players === 0, 'gone', 45000, n); same((await ask({ s, got: 0 }))[0], 410, 'what it is told if it comes back');
  },
  // The quiz has a date in some hours, so that people may be waiting for it. Without one, and without a quizmaster, they are let go after fifteen minutes (switch.mjs)
  async 'second way: a quiz nobody has touched for hours lets these screens go, and one in use never does (takes a while)'() {
    const { Quiz } = await inside(), clock = Date.now, z = { ...quiz(), when: clock() + 4.5 * 36e5 }; try {
      const { q } = object(Quiz, { lock: 'x', quiz: z, rev: 1 }), ask = async b => (await (await q.fetch(new Request('https://quiz/link/ABABA', { method: 'POST', body: JSON.stringify(b) }))).text()).split('\n').filter(Boolean).map(x => JSON.parse(x)), s = (await ask({ open: 1 }))[0].s, last = (await ask({ s, got: 0 })).at(-1)[0];
      let wait = ask({ s, got: last }); Date.now = () => clock() + 2.5 * 36e5; await ask({ s, n: 1, m: ['{"chat":{"t":"still here","to":"all"}}'] }); Date.now = () => clock() + 5 * 36e5; await nap(6000); same(q.all().length, 1, 'two and a half hours after a message'); await wait;
      wait = ask({ s, got: 99 }); Date.now = () => clock() + 6 * 36e5; same((await wait).at(-1).shut, [4009, 'quiet'], 'after more than three'); same(q.all().length, 0, 'screens left');
      const again = (await ask({ open: 'again' }))[0].s; await nap(600); const a = ask({ s: again, got: 99 }); Date.now = () => clock() + 6 * 36e5 + 25000; same((await a).at(-1)?.shut?.[0], 4009, 'one that looks in is let go again soon'); same(q.stands.size > 0, true, 'kept for a moment, to hear why');
    } finally { Date.now = clock; }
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
    const q = await player(code, { id: p.team.id, n: 'Reds' }, { place: p.hello.place }), o = await q.until(m => m.offer, 'the question'); q.send({ take: o.offer.id }); const as = await q.until(m => m.key, 'a code'); const g = await h.until(m => m.given, 'the round moving'); same(g.given.to, as.as, 'who has it');
  },
  async 'handing over: the question still says who is asking after the service has slept (takes a while)'() {
    const [code, key] = await make(), h = await control(code, key), p = await player(code, 'Reds'); p.close(); await nap(80); h.send({ offer: { round: 'rnd00001', to: 't:' + p.team.id } }); await nap(200); h.close(); await nap(13000);
    const q = await player(code, { id: p.team.id, n: 'Reds' }, { place: p.hello.place }), o = await q.until(m => m.offer, 'the question'); same([o.offer.n, o.offer.round], ['Alex', 'One'], 'who and what');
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
  ,
  // ---- What brings people together
  async 'second way: a link waiting to take over does nothing else, has a limit, and is closed (takes a while)'() {
    const [code, key] = await make(), h = await control(code, key), l = [], late = () => new Promise(y => { const w = new WebSocket(`${API.replace(/^http/, 'ws')}/live/${code}?later=1`), s = { w, got: [], shut: 0 }; w.onmessage = e => s.got.push(e.data); w.onclose = e => { s.shut = e.code; y(s); }; w.onopen = () => y(s); });
    const a = await late(); a.w.send(JSON.stringify({ join: { n: 'Hidden' } })); a.w.send(JSON.stringify({ key })); a.w.send(JSON.stringify({ chat: { t: 'x', to: 'all' } })); await nap(300); same([a.got, h.log.some(m => /Hidden/.test(JSON.stringify(m)))], [[], false], 'something said before taking over');
    for (let i = 0; i < 300; i += 25) l.push(...await Promise.all(Array.from({ length: 25 }, late))); await nap(500); const open = l.filter(s => s.w.readyState === 1).length; ok(open > 200 && open <= 260, 'open at once: ' + open);
    await nap(21000); same(l.filter(s => s.w.readyState === 1).length, 0, 'left after twenty seconds'); ok((await player(code, 'Reds')).team, 'a player afterwards');
  },
  async 'together: an invitation says when, takes names, and never says who a name belongs to'() {
    const [code, key] = await make({ wait: true, group: 'x'.repeat(20) }), a = await player(code), b = await player(code), ID = 'a'.repeat(16);
    same([a.hello.about.t, a.hello.about.me, a.hello.about.when, a.hello.about.wait, a.hello.about.on], ['Test', 'Alex', 1800000000000, true, false], 'about'); ok(!JSON.stringify(a.hello).includes('x'.repeat(20)), 'the group’s address got out');
    a.send({ party: { id: ID, coming: ' Sam\u202e ' } }); await b.until(m => m.guests?.[0] === 'Sam', 'the name'); ok(!JSON.stringify(b.log).includes(ID), 'a device’s number got out');
    b.send({ party: { id: 'b'.repeat(16), ice: [0, 1] } }); await nap(150); ok(!b.log.some(m => m.ice?.[0][1].length), 'an answer without a name counted');
    a.send({ party: { id: ID, ice: [0, 1] } }); await b.until(m => m.ice?.[0][1][0] === 'Sam', 'who chose what'); a.send({ party: { id: ID, ice: [0, 0] } }); same((await b.until(m => m.ice?.[0][0][0] === 'Sam', 'changed')).ice[0], [['Sam'], []], 'one choice each');
    const h = await control(code, key); same(h.hello.guests.map(g => g.n), ['Sam'], 'for the quizmaster'); h.send({ party: { off: h.hello.guests[0].id } }); same((await b.until(m => m.guests?.length === 0, 'taken off')).ice[0], [[], []], 'its choices went too');
  },
  async 'together: an old quiz takes no names'() {
    const [code] = await make(), a = await player(code); ok(a.hello.about.wait === false, 'wait'); a.send({ party: { id: 'a'.repeat(16), coming: 'Sam' } }); await nap(200); ok(!a.log.some(m => m.guests?.length), 'a name was taken');
  },
  async 'together: someone alone is offered to the main quizmaster and moved'() {
    const [code, key] = await make(), m = await second(code, key), h = await control(code, key), o = await control(code, m.key), a = await player(code, 'Kitchen'), b = await player(code, 'Sam');
    b.send({ name: 'Sam' }); b.send({ party: { lone: true } }); const l = (await h.until(m => m.lone?.length, 'asked')).lone; same([l.length, l[0].n], [1, 'Sam'], 'who'); await nap(100); ok(!o.log.some(m => m.lone), 'another quizmaster was told'); ok(!a.log.some(m => m.lone), 'a player was told');
    h.send({ sides: [{ id: a.team.team?.id || a.team.id, n: 'Kitchen', who: [l[0].id] }] }); ok((await b.until(m => m.side, 'moved')).side.n === 'Kitchen', 'team'); await h.until(m => m.lone?.length === 0, 'off the list');
  },
  async 'together: a page keeps only what a team agreed to, and gives it up again'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Yes'), b = await player(code, 'No'), id = x => x.team.team?.id || x.team.id, m = await second(code, key);
    a.send({ party: { may: true } }); await nap(100); ok(!h.log.some(m => m.may && Object.keys(m.may).length), 'a yes before anyone asked');
    h.send({ party: { ask: 1 } }); await a.until(m => m.asking, 'asked'); a.send({ party: { may: true } }); b.send({ party: { may: false } }); await h.until(m => m.may && Object.keys(m.may).length === 2, 'both');
    const body = { rows: [{ n: 'Yes', s: 3, p: '1' }], all: { n: 1, of: 2, only: [{ n: 'Yes', q: 'Q' }] }, best: [{ team: id(a), q: 'Q1', v: 'A herring' }, { team: id(b), q: 'Q1', v: 'NOTAGREED' }] };
    same((await call('POST', '/api/evening?code=' + code, body, m.key))[0], 403, 'another quizmaster'); same((await call('POST', '/api/evening?code=' + code, body, 'aaaa-bbbb-cccc'))[0], 403, 'no key');
    const [, p] = await call('POST', '/api/evening?code=' + code, body, key); await b.until(m => m.page?.group === p.group, 'told'); const page = async () => (await call('GET', '/api/group?id=' + p.group))[1];
    let e = await page(); same(e.evenings[0].best.map(x => x.v), ['A herring'], 'kept'); ok(!JSON.stringify(e).includes(id(a)) && !JSON.stringify(e).includes('SECRET'), 'something private is on the page');
    await call('POST', '/api/evening?code=' + code, body, key); same((await page()).evenings.length, 1, 'kept twice');
    a.send({ party: { may: false } }); await nap(200); same((await page()).evenings[0].best, [], 'given up'); same((await call('DELETE', '/api/evening?code=' + code, undefined, key))[1], { ok: true }, 'taken down'); same((await page()).evenings, [], 'gone');
    await call('POST', '/api/evening?code=' + code, body, key); h.send({ clear: true }); await a.until(m => m.cleared, 'cleared'); const [x] = (await page()).evenings, [c2, k2] = await make({ group: p.group }); same((await call('DELETE', `/api/evening?code=${c2}&id=${x.id}`, undefined, k2))[1], { ok: false }, 'someone else’s'); same((await call('DELETE', `/api/evening?code=${code}&id=${x.id}`, undefined, key))[1], { ok: true }, 'an older one'); same((await call('GET', '/api/group?id=' + 'q'.repeat(20)))[0], 404, 'a guess');
    await call('POST', '/api/evening?code=' + code, body, key); same((await page()).evenings.length, 1, 'kept again'); await call('DELETE', '/api/quiz?code=' + code, undefined, key); same((await page()).evenings, [], 'gone with its quiz');
    const [c3, k3] = await make({ group: p.group }); await call('POST', '/api/evening?code=' + c3, body, k3); same((await call('GET', '/api/evening?code=' + c3, undefined, k3))[1], { group: p.group, pages: 1 }, 'counted'); await call('DELETE', '/api/quiz?code=' + c3 + '&pages=keep', undefined, k3); same((await page()).evenings.length, 1, 'left up when asked');
  },
  async 'together: the results page has every round as it was played, and nothing of it while the quiz can be played any time'() {
    const Q = (t, a, x) => ({ t, a, n: '', ...x }), [code, key] = await make({ rounds: [R('rnd00001', 'Mine', [Q('Q1', 'ANSWERONE'), { t: '', a: '', n: '' }, Q('Q2', 'ANSWERTWO')], { bonus: Q('Bonus', 'ANSWERBONUS') }), R('rnd00002', 'Hers', [Q('Q3', 'ANSWERTHREE'), Q('Q4', 'NEVERASKED')]), R('rnd00003', 'Later', [Q('Q5', 'NOTYET')])] }), m = await second(code, key, 'rnd00002'), h = await control(code, key), a = await player(code, 'Reds'), b = await player(code, 'Blues'), id = x => x.team.team?.id || x.team.id;
    const body = { rows: [{ n: 'Reds', s: 4, p: '1' }, { n: 'Blues', s: 1, p: '2' }], rounds: [{ id: 'rnd00001', of: 2, p: [2, 1], q: [[0, 2, 2], [1, 1, 2, 'Reds']] }, { id: 'rnd00001', bonus: true, of: 1, p: [1, 0], q: [[0]] }, { id: 'rnd00002', of: 2, p: [1, 0], q: [[0, 1, 2], [1, 0, 2]] }, { id: 'nosuchrd', p: [1, 1], q: [[0]] }], best: [{ team: id(a), r: 'rnd00002', i: 0, v: 'A teapot' }], quick: { n: 'Reds', q: 'Q1', ms: 1500 } };
    h.send({ ops: [[['reach', 'rnd00001'], 2], [['reach', 'rnd00002'], 1], [['pos'], 'board'], [['done'], { at: Date.now(), w: ['Reds'], l: [['Reds', 4, '1']], n: 2 }], [['order'], [id(a), id(b)]]], n: 1 }); await h.until(m => m.got === 1, 'the end');
    h.send({ party: { ask: 1 } }); await a.until(m => m.asking, 'asked'); a.send({ party: { may: true } }); await h.until(m => m.may && Object.keys(m.may).length, 'a yes');
    const [, p] = await call('POST', '/api/evening?code=' + code, body, key), at = async (more = '') => (await call('GET', `/api/group?id=${p.group}&ev=${p.id}${more}`))[1], e = (await at()).evenings[0];
    same(e.rounds.map(r => [r.n, r.by, !!r.bonus, r.p, r.q.map(q => [q.t, q.a, q.got, q.only])]), [['Mine', 'Alex', false, [2, 1], [['Q1', 'ANSWERONE', 2, undefined], ['Q2', 'ANSWERTWO', 1, 'Reds']]], ['Mine', 'Alex', true, [1, 0], [['Bonus', 'ANSWERBONUS', undefined, undefined]]], ['Hers', m.n, false, [1, 0], [['Q3', 'ANSWERTHREE', 1, undefined]]]], 'the rounds, with who ran them'); same(e.best.map(x => [x.q, x.v]), [['Q3', 'A teapot']], 'the question somebody else asked'); ok(!/NEVERASKED|NOTYET/.test(JSON.stringify(e)), 'a question nobody was asked');
    const c = await player(code); same([c.hello.about.done.w, c.hello.page], [['Reds'], p], 'someone who opens the link afterwards'); const mine = (await call('GET', '/api/quiz?code=' + code, undefined, key))[1]; same([mine.page, mine.sync.done.w], [p, ['Reds']], 'the list of quizzes'); ok(!/ANSWERTHREE/.test(JSON.stringify(mine)), 'another quizmaster’s answers');
    const again = (await call('GET', '/api/quiz?played=1&code=' + code, undefined, key))[1].quiz.rounds; same([!!again[1].hid, !!again[2].hid], [true, false], 'a round that wasn’t finished stays hidden'); h.send({ ops: [[['reach', 'rnd00002'], 2]], n: 2 }); await h.until(m => m.got === 2, 'all of it'); ok(/NEVERASKED/.test(JSON.stringify((await call('GET', '/api/quiz?played=1&code=' + code, undefined, key))[1])), 'all of a round that was'); ok(!/ANSWERONE/.test(JSON.stringify((await call('GET', '/api/quiz?played=1&code=' + code, undefined, m.key))[1])), 'only for the main quizmaster');
    // Open to people who missed it. The other quizmaster's round has been heard, so nobody has to be asked
    const { quiz: z, rev } = mine; await call('PUT', '/api/quiz?code=' + code, { quiz: { ...z, any: { on: true, show: 'each' } }, rev }, key); await call('POST', '/api/any?code=' + code, { op: 'open' }, key);
    const shut = await at(), one = await at('&one'); ok(shut.evenings[0].any && shut.evenings[0].rounds.length === 3, 'the story stays'); ok(![shut, one].some(x => /ANSWER|teapot|"Q\d/.test(JSON.stringify(x))), 'an answer was given away: ' + JSON.stringify(shut).match(/ANSWER\w+|teapot|"Q\d/)); ok((await player(code)).hello.about.done.any, 'and they are shown the way');
    const o = (await call('GET', '/api/quiz?code=' + code, undefined, key))[1]; await call('PUT', '/api/quiz?code=' + code, { quiz: { ...o.quiz, any: { on: false } }, rev: o.rev }, key); ok(/ANSWERONE/.test(JSON.stringify(await at())), 'back when it closes');
    // An earlier evening of the same people is only its scores until it is asked for
    const [c2, k2] = await make({ group: p.group, title: 'Second' }); await nap(20); await call('POST', '/api/evening?code=' + c2, { rows: [{ n: 'Reds', s: 1, p: '1' }] }, k2); const l = (await call('GET', '/api/group?id=' + p.group))[1].evenings; same(l.map(e => [e.title, !!e.full, e.best.length]), [['Second', true, 0], ['Test', false, 0]], 'the others'); same((await at('&one')).evening.best.length, 1, 'opened');
    same((await call('POST', '/api/evening?code=' + c2, { only: 'group' }, k2))[1], { group: p.group }, 'the people, without a page');
  },
  async 'together: names go 44 hours after the start, and an older object still saves'() {
    const mod = await inside(), H = 36e5, g = { at: Date.now() - 60 * H, l: { a: { n: 'Sam' } }, ice: {} }, soon = object(mod.Quiz, { quiz: { rounds: [], when: Date.now() + 24 * H }, guests: g }), gone = object(mod.Quiz, { quiz: { rounds: [], when: Date.now() - 45 * H }, guests: g });
    await soon.q.alarm(); await gone.q.alarm(); ok(soon.store.has('guests'), 'gone before the quiz'); ok(soon.store.alarm > Date.now(), 'nothing will take them away'); ok(!gone.store.has('guests'), 'still there');
    const old = { opens: async () => 'main', write: async () => ({ rev: 2 }), wipe: async () => {}, grouped: async () => { throw new TypeError('The RPC receiver does not implement the method'); } }, env = { QUIZ: { idFromName: c => c, get: () => old }, DESK: { idFromName: c => c, get: () => ({ drop: async () => {}, note: async () => {} }) } }, ask = (method, body) => mod.default.fetch(new Request('https://x.example/api/quiz?code=ABABA', { method, body, headers: { authorization: 'Bearer k' } }), env, {});
    same((await ask('PUT', JSON.stringify({ rev: 1, quiz: { rounds: [] } }))).status, 200, 'a save'); same((await ask('DELETE')).status, 200, 'a deletion');
  },
  async 'together: the next quiz is handed to someone who offered, and joins the group'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Kitchen'), b = await player(code, 'Others');
    h.send({ party: { hand: 'nobody' } }); a.send({ party: { next: true } }); const v = (await h.until(m => m.vol?.length, 'offered')).vol[0]; same(v.n, 'Kitchen', 'who'); b.send({ party: { hand: v.id } }); await nap(150); ok(![...a.log, ...b.log].some(m => m.make), 'a player handed it over');
    h.send({ party: { hand: v.id } }); const { token, group } = (await a.until(m => m.make, 'the link')).make; await b.until(m => m.nextby === 'Kitchen', 'everyone told'); ok(!b.log.some(m => m.make) && !h.log.some(m => m.make), 'the link went to someone else');
    const [, me] = await call('POST', '/api/signin', { invite: token }); ok(me.token, 'signed in'); same((await call('GET', '/api/group?id=' + group))[1].making, 'Kitchen', 'being made');
    const z = { ...quiz(), title: 'Next one', group }, [, n] = await call('POST', '/api/new', { quiz: z }, me.token); ok(n.code, 'made'); const when = Date.now() + 864e5;
    await call('PUT', '/api/quiz?code=' + n.code, { quiz: { ...z, when }, rev: 1 }, n.key); let g = (await call('GET', '/api/group?id=' + group))[1]; same([g.next[0].code, g.next[0].when, g.making], [n.code, when, undefined], 'on the page');
    await call('DELETE', '/api/quiz?code=' + n.code, undefined, n.key); g = (await call('GET', '/api/group?id=' + group))[1]; same(g.next, [], 'deleted');
  },
  async 'how a team did goes to its own screens, once players have been shown the answer, from the quizmaster of the round alone'() {
    const [code, key] = await make(), m = await second(code, key), h = await control(code, key), sam = await control(code, m.key), a = await player(code, 'Kitchen'), b = await player(code, 'Others'), A = a.team.id, B = b.team.id;
    h.send({ res: { [A]: { rnd00001: { 0: [1, 2], 1: [null] }, rnd00002: { 0: [1, 1] } }, [B]: { rnd00001: { 0: [0, 0] } }, nobody: { rnd00001: { 0: [1, 1] } } } });
    same((await a.until(m => m.res && !('team' in m), 'the marks')).res, { rnd00001: { 0: [1, 2], 1: [null] } }, 'its own, of rounds that quizmaster has'); same((await b.until(m => m.res && !('team' in m), 'the other team')).res, { rnd00001: { 0: [0, 0] } }, 'and theirs');
    a.send({ res: { [B]: { rnd00001: { 0: [1, 9] } } } }); sam.send({ res: { [A]: { rnd00001: { 0: [0, 0] }, rnd00002: { 0: [.5, .5] } } } }); same((await a.until(m => m.res?.rnd00002, 'another quizmaster')).res, { rnd00002: { 0: [.5, .5] } }, 'each quizmaster for their own rounds');
    h.send({ res: { [A]: { rnd00001: { 0: [1, 2], 1: [7, 'x'] } } } }); same((await a.until(m => m.res?.rnd00001?.[1]?.[0] === 1, 'marked')).res, { rnd00001: { 1: [1, 0] } }, 'only what has changed, within bounds');
    const c = await player(code, { id: A }); same(c.log.find(m => m.team).res, { rnd00001: { 0: [1, 2], 1: [1, 0] }, rnd00002: { 0: [.5, .5] } }, 'all of it for a screen that joins'); same((await control(code, m.key)).hello.res, { [A]: { rnd00002: { 0: [.5, .5] } } }, 'a control page has its own back'); ok(!b.log.some(m => m.res?.rnd00001?.[1]), 'nobody sees another team’s');
    h.send({ clear: true }); await a.until(m => m.cleared, 'cleared'); same((await player(code, { id: A })).log.find(m => m.team).res, {}, 'gone with the answers');
  },
  async 'leaving a team that was joined by mistake'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'George'), b = await player(code, { id: a.team.id }); b.send({ leave: 1 }); await nap(250); b.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await nap(150); ok(!h.log.some(m => m.ans), 'it still answered for them');
    h.send({ here: true }); same((await h.until(m => m.here, 'who is here')).here.length, 1, 'one device in the team'); b.send({ join: { n: 'Tom' } }); const t = (await b.until(m => m.team?.n === 'Tom', 'a team of its own')).team; b.send({ leave: 1 }); await a.until(m => m.teams && !m.teams.some(x => x.id === t.id), 'an empty team goes');
  },
  async 'the next morning: what a device that played is told, and what one that didn’t isn’t'() {
    const [code, key] = await make({ when: 0 }), h = await control(code, key), a = await player(code, 'Kitchen'), A = a.team.id, place = a.hello.place, ask = async l => (await call('POST', '/api/after', { l }))[1].l;
    let [x] = await ask([{ code, place, team: A }]); ok(x.t === 'Test' && !x.at && !x.you, 'nothing yet'); h.send({ ops: [[['order'], [A]], [['tn'], { [A]: 'Kitchen' }], [['pos'], 'board'], [['on'], Date.now()], [['done'], { at: Date.now(), w: ['Kitchen'], n: 1, l: [['Kitchen', 4, '1']], all: { [A]: [4, '1'] } }]], n: 1 }); await h.until(m => m.got === 1, 'the end');
    const row = (n, s, p) => ({ n, s, p }), [, page] = await call('POST', '/api/evening?code=' + code, { rows: [row('Kitchen', 4, '1'), row('Garden', 2, '2')], rounds: [], best: [] }, key); [x] = await ask([{ code, place, team: A }]);
    same([x.w, x.you, x.page, x.next, x.table], [['Kitchen'], { n: 'Kitchen', s: 4, p: '1' }, page, undefined, undefined], 'who won, how this team did, and the page');
    const when = Date.now() + 864e5, [c2, k2] = await make({ title: 'Test 2', group: page.group, when }); [x] = await ask([{ code, place, team: A }]); same(x.next, { t: 'Test 2', when, code: c2 }, 'the next one, as soon as it is made with a date');
    await call('POST', '/api/evening?code=' + c2, { rows: [row('Garden', 9, '1'), row('The Kitchen!', 1, '2')], rounds: [], best: [] }, k2); [x] = await ask([{ code, place, team: A }]); same([x.of, x.table], [2, [['Garden', 2, 1, 11], ['Kitchen', 2, 1, 5]]].map((v, i) => i ? v.map(r => r[0] === 'Kitchen' ? [x.table.find(t => /Kitchen/.test(t[0]))[0], ...r.slice(1)] : r) : v), 'the table of both, whatever the signs in a name');
    h.send({ door: { lock: true } }); await h.until(m => m.door?.on, 'locked'); const [y, z, n] = await ask([{ code, place, team: A }, { code, place: 'abcdefgh.0123456789abcdef', team: 'zzzzzzzz' }, { code: 'BABAB' }]); ok(y.you && !z.t && n.gone, 'a locked quiz tells those who were in, and nobody else');
  },
  async 'locking: letting somebody in after a no'() {
    const [code, key] = await make(), h = await control(code, key), s = await control(code, key); h.send({ door: { lock: true } }); await h.until(m => m.door?.on, 'locked'); s.close(); const d = screen(code); await d.open; d.send({ in: {} }); await d.until(m => m.door?.ask, 'outside'); d.send({ ask: 'Dave' });
    const id = (await h.until(m => m.door?.asks?.length, 'asked')).door.asks[0].id; h.send({ door: { no: id } }); await d.until(m => m.door?.no, 'no'); h.send({ door: { let: id } }); await d.until(m => m.door === null, 'in after all');
  },
  async 'itself: the service runs it with no page of a quizmaster open, and gives nothing away'() {
    const [code, key] = await make({ how: false, auto: { on: true, read: 1, think: 5, tell: 1 }, rounds: [R('rnd00001', 'One', [Q('Q1', 'A1'), Q('Q2', 'A2')], { rules: { now: true } })] }), h = await control(code, key); same(h.hello.runs, 1, 'it says that it can');
    h.send({ ops: [[['order'], []], [['pos'], 'hold'], [['who'], 'main']], n: 1 }); await h.until(m => m.got === 1, 'the place'); const a = await player(code, 'Reds'), b = await player(code, 'Blues');
    const turn = a.until(m => m.self === 2, 'who runs it', 9000); h.send({ ops: [[['pos'], 'rrnd00001'], [['auto'], { on: true, self: 1 }]], n: 2 }); await h.until(m => m.got === 2, 'the start'); h.close(); await turn;
    const q1 = await a.until(m => m.frame?.k === 'q' && m.frame.i === 0, 'the first question', 15000); ok(q1.frame.timer.end - Date.now() > 4000, 'with its countdown'); a.send({ steer: { do: 'skip' } }); a.send({ steer: { do: 'pause', v: true } }); await nap(700); ok(!a.log.some(m => m.frame?.paused || m.frame?.i === 1), 'a player can’t steer it'); ok(!/SECRET/.test(JSON.stringify([a.log, b.log])), 'an answer came out early');
    b.send({ as: key }); await b.until(m => m.as, 'a quizmaster who plays'); b.send({ steer: { do: 'pause', v: true } }); same((await a.until(m => m.frame?.paused, 'the pause')).frame.paused.n, 'Alex', 'who paused it'); await nap(1500); let n = a.log.length; b.send({ steer: { do: 'pause', v: false } }); await a.until(m => m.frame && !m.frame.paused, 'going on', 5000, n);
    n = a.log.length; const t = Date.now(); a.send({ ans: { r: 'rnd00001', q: 0, t: 'secret a1' } }); b.send({ ans: { r: 'rnd00001', q: 0, t: 'no' } }); const said = await a.until(m => m.frame?.ans, 'the answer', 6000, n); ok(Date.now() - t < 3500, 'soon after everybody has answered'); same(said.frame.ans.a, 'SECRET A1', 'it'); same((await a.until(m => m.res?.rnd00001?.[0], 'how they did', 5000, n)).res.rnd00001[0], [1, 1], 'right');
    await a.until(m => m.frame?.k === 'q' && m.frame.i === 1 && !m.frame.ans, 'the next', 15000); a.send({ ans: { r: 'rnd00001', q: 1, t: 'nothing like it' } }); await a.until(m => m.kept?.q === 1, 'in'); const end = await a.until(m => m.frame?.k === 'board' && m.frame.last, 'the end', 60000); same(end.frame.rows.map(r => [r.n, r.s]), [['Reds', 1], ['Blues', 0]], 'the scores'); same((await a.until(m => m.self === 1, 'and it lets go', 5000, n)).self, 1, 'at the end');
  },
  async 'itself: one alarm for the next step, the call and tidying up'() {
    const { Quiz } = await inside(), now = Date.now(), { q, store } = object(Quiz, { quiz: { rounds: [] } }); await q.later(); const clean = store.get('clean'); ok(clean === store.alarm && clean > now + 40 * 36e5, 'tidying up');
    await q.wake('step', now + 20000); same(store.alarm, now + 20000, 'a step comes first'); await q.wake('step', now + 21000); same(store.alarm, now + 20000, 'a second later is near enough'); await q.wake('step', now + 60000); same(store.alarm, now + 60000, 'and later still'); await q.wake('flow', now + 30000); same(store.alarm, now + 30000, 'the call'); await q.wake('step', Infinity); await q.wake('flow', Infinity); await q.alarm(); same(store.alarm, clean, 'and tidying up is still to come');
    same(execFileSync('node', ['--input-type=module', '-e', `let n=0;globalThis.setInterval=()=>{n++};await import(${JSON.stringify(new URL('../worker/kinds.js', import.meta.url).href)});for(const f of ['how','order','union-run','run'])await import(${JSON.stringify(new URL('../site/', import.meta.url).href)}+f+'.js');console.log(n,typeof quizControls)`], { encoding: 'utf8' }).trim(), '0 function', 'timers that the files of the controls start by themselves');
    const was = object(Quiz, { quiz: { rounds: [] } }); was.store.alarm = now + 36e5; await was.q.wake('step', now + 20000); same([was.store.alarm, was.store.get('clean')], [now + 20000, now + 36e5], 'an alarm from before is remembered');
  },
  async 'answers: a control page that has missed some is given them all when it asks'() {
    const [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'); h.send({ ops: [[['order'], [a.team.id]], [['pos'], 'rrnd00001'], [['who'], 'main']], n: 1 }); h.send({ frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 2 }] }) }); await a.until(m => m.frame?.open?.length, 'open'); a.send({ ans: { r: 'rnd00001', q: 0, t: 'one' } }); a.send({ ans: { r: 'rnd00001', q: 1, t: 'two' } }); await a.until(m => m.kept?.q === 1, 'both in');
    h.send({ sure: { r: 'rnd00001', s: 'not it' } }); const x = (await h.until(m => m.sure, 'all of them')).sure; same(x.answers, { [a.team.id]: { rnd00001: { 0: 'one', 1: 'two' } } }, 'the answers'); const n = h.log.length, { default: QZ } = await import('../worker/kinds.js'); h.send({ sure: { r: 'rnd00001', s: QZ.sumOf(x.answers, 'rnd00001') } }); await nap(400); ok(!h.log.slice(n).some(m => m.sure), 'nothing when it has them'); a.send({ sure: { r: 'rnd00001', s: '' } }); await nap(200); ok(!a.log.some(m => m.sure), 'and never to a player');
  },
  // As link.js does it when requests get through first and a WebSocket that was being opened all the while opens after them
  async 'locking: a page that moves from requests to a WebSocket is heard, and hears everything'() {
    const [code, key] = await make(), first = await control(code, key), a = await player(code, 'Reds', { way: 'poll' }), post = async o => (await fetch(`${API}/link/${code}`, { method: 'POST', body: JSON.stringify(o) })).text();
    first.send({ ops: [[['order'], [a.team.id]], [['pos'], 'rrnd00001'], [['who'], 'main']], n: 1 }); first.send({ frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 2 }] }) }); await a.until(m => m.frame?.open?.length, 'open'); first.send({ door: { lock: true } }); await first.until(m => m.door?.on, 'locked');
    const token = JSON.parse((await post({ open: 1, v: 1 })).split('\n')[0]).s; await post({ s: token, n: 1, m: [JSON.stringify({ key })] }); const got = (await post({ s: token, got: 0, w: 'poll' })).split('\n').filter(Boolean).map(l => JSON.parse(l)).at(-1)[0];
    const h = screen(code); await h.open; await h.until(m => m.door?.wait, 'told to wait outside'); h.send({ move: token, got }); await h.until(m => m.moved, 'moved');
    a.send({ ans: { r: 'rnd00001', q: 0, t: 'one' } }); same((await h.until(m => m.ans, 'an answer, on the page that has moved')).ans.t, 'one', 'it hears'); h.send({ ops: [[['marks', a.team.id, 'rnd00001', '0'], 1]], n: 5 }); await h.until(m => m.got === 5, 'stored'); same((await call('GET', '/api/quiz?code=' + code, undefined, key))[1].sync.marks, { [a.team.id]: { rnd00001: { 0: 1 } } }, 'and is heard');
  },
  async 'answers: points and ticks are only taken from a page that has every answer and mark there is'() {
    const { default: QZ } = await import('../worker/kinds.js'), [code, key] = await make(), h = await control(code, key), a = await player(code, 'Reds'), A = a.team.id, sync = async () => (await call('GET', '/api/quiz?code=' + code, undefined, key))[1].sync, has = { [A]: { rnd00001: { 0: 'one', 1: 'two' } } }, marks = { [A]: { rnd00001: { 1: .5 } } };
    h.send({ ops: [[['order'], [A]], [['pos'], 'rrnd00001'], [['who'], 'main']], n: 1 }); h.send({ frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 2 }] }) }); await a.until(m => m.frame?.open?.length, 'open'); a.send({ ans: { r: 'rnd00001', q: 0, t: 'one' } }); a.send({ ans: { r: 'rnd00001', q: 1, t: 'two' } }); await a.until(m => m.kept?.q === 1, 'both in');
    const short = QZ.sumOf({ [A]: { rnd00001: { 0: 'one' } } }, 'rnd00001', marks); h.send({ ops: [[['marks', A, 'rnd00001', '1'], .5], [['pts', 'rnd00001', A], 1], [['done'], { at: 1, w: ['Reds'] }]], from: { rnd00001: short }, n: 2 }); await h.until(m => m.got === 2, 'heard'); let y = await sync();
    same([y.marks, y.pts, y.done], [marks, undefined, undefined], 'the mark is kept, and what was worked out without an answer isn’t'); const x = (await h.until(m => m.sure, 'the answers')).sure; same(x.answers, has, 'all of them'); ok(h.log.some(m => m.ops?.some(([p, v]) => p[0] === 'pts' && v === null)), 'and what there is now');
    h.send({ ops: [[['pts', 'rnd00001', A], 9]], from: { rnd00001: QZ.sumOf(has, 'rnd00001') }, n: 3 }); await h.until(m => m.got === 3, 'heard'); same((await sync()).pts, undefined, 'nor without a mark'); h.send({ res: { [A]: { rnd00001: { 1: [0, 0] } } }, from: { rnd00001: short } }); await nap(300); ok(!a.log.some(m => m.res?.rnd00001), 'no tick or cross either');
    const right = QZ.sumOf(has, 'rnd00001', marks); h.send({ ops: [[['pts', 'rnd00001', A], 1.5], [['done'], { at: 1, w: ['Reds'] }]], from: { rnd00001: right }, n: 4 }); h.send({ res: { [A]: { rnd00001: { 1: [.5, .5] } } }, from: { rnd00001: right } }); await a.until(m => m.res?.rnd00001, 'how they did'); y = await sync(); same([y.pts, y.done.w], [{ rnd00001: { [A]: 1.5 } }, ['Reds']], 'from one that has them all');
    h.send({ ops: [[['pts', 'rnd00001', A], 2]], n: 5 }); await h.until(m => m.got === 5, 'heard'); same((await sync()).pts.rnd00001[A], 2, 'a page from before this is taken at its word');
  },
  'changing it live: questions already asked keep their places': async () => {
    const T = (t, a) => ({ t, a, n: '' }), q = [T('Q1', 'A1'), T('Q2', 'A2'), T('Q3', 'A3'), T('Q4', 'A4')], [code, key] = await make({ rounds: [R('rnd00001', 'One', q)] }), h = await control(code, key);
    h.send({ ops: [[['pos'], 'rrnd00001'], [['reach', 'rnd00001'], 2], [['on'], Date.now()], [['order'], []]], n: 1 }); await h.until(m => m.got === 1, 'the place');
    const save = async f => { const [, o] = await call('GET', '/api/quiz?code=' + code, undefined, key), r = o.quiz.rounds[0]; r.q = f(r.q); const [, a] = await call('PUT', '/api/quiz?code=' + code, { quiz: o.quiz, rev: o.rev }, key); return [a.quiz.rounds[0].q.map(x => x.t + x.a).join(' '), a.kept || 0]; };
    same(await save(l => [T('New', 'N'), ...l]), ['Q1A1 Q2A2 NewN Q3A3 Q4A4', 0], 'one put in at the top comes after them');
    same(await save(l => l.map(x => x.t === 'Q2' ? { ...x, a: 'Right' } : x)), ['Q1A1 Q2Right NewN Q3A3 Q4A4', 0], 'an answer put right');
    same(await save(l => l.slice(1)), ['Q1A1 Q2Right NewN Q3A3 Q4A4', 1], 'one taken out comes back');
    same(await save(l => [...l].reverse()), ['Q1A1 Q2Right Q4A4 Q3A3 NewN', 0], 'only the rest are put in another order');
    same(await save(l => l.filter(x => x.t !== 'New')), ['Q1A1 Q2Right Q4A4 Q3A3', 0], 'one not asked yet can go');
    h.send({ ops: [[['pos'], 'board']], n: 2 }); await h.until(m => m.got === 2, 'the end'); same((await save(l => l.slice(1)))[1], 0, 'after the end anything can go');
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
