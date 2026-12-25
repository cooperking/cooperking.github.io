// Tests the quiz service against a local copy. One command: node maker/tests/run.mjs [part of a test's name]
// QUIZ_API: the service's address (http://localhost:8251 if not given)
// A quiz is made with QUIZ_PASSWORD if it is set, or else by the newquiz of the kit.py in the folder QUIZ_KIT (the one above maker/ if not given)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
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
    await nap(600);
    same(late.length, 500, 'screens that arrived'); const slow = middle(late, .95); ok(slow < 400, `95% of screens within 400 ms (${slow.toFixed(0)} ms)`);
    say.push(`   a screen reaches everyone: half in ${middle(late, .5).toFixed(0)} ms, 95% in ${slow.toFixed(0)} ms, the last in ${Math.max(...late).toFixed(0)} ms`);
    same(people.reduce((n, p) => n + p.log.filter(m => m.kept).length, 0), 500, 'answers stored');
    same(hosts[0].log.filter(m => m.ans).length, 500, 'answers at the first control page'); same(hosts[1].log.filter(m => m.ans).length, 500, 'answers at the second');
    same(hosts[2].log.filter(m => m.ans).length, 0, 'answers at another quizmaster’s page');
    const again = await control(code, key); same(Object.keys(again.hello.answers).length, 12, 'teams with answers'); for (const a of Object.values(again.hello.answers)) same(Object.keys(a.rnd00004).length, 10, 'answers of a team');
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
