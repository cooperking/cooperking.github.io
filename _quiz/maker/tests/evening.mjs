// What an evening costs when the service runs the quiz: four rounds of eight questions and six teams, with a pretend clock and a count of everything Cloudflare charges for. node maker/tests/evening.mjs. It needs no server.
// The quiz's object is put to sleep whenever Cloudflare would do it, ten seconds after the last thing that happened, and opened again from what it stored
import './cloudflare.mjs';
import fs from 'node:fs';
const real = { setTimeout, setImmediate }, copy = x => x === undefined ? undefined : structuredClone(x); let T = Date.UTC(2026, 11, 31, 20), bad = 0;
const ok = (v, t, more = '') => { console.log(v ? 'ok ' : 'NO ', t, v ? '' : more); if (!v) bad++; };
// The clock, and what waits for it
let timers = [], n_ = 0; Date.now = () => T; globalThis.setTimeout = (f, ms = 0) => { const t = { id: ++n_, at: T + Math.max(0, ms), f }; timers.push(t); return t.id; }; globalThis.clearTimeout = id => { timers = timers.filter(t => t.id !== id); }; globalThis.setInterval = () => { throw new Error('something ticks'); };
globalThis.WebSocketRequestResponsePair ||= class {};
const { Quiz } = await import('../worker/worker.js'); await import('../worker/controls.js');
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => real.setImmediate(r)); };
// The answer to a tie-break that the quiz chose by itself
const TIES = JSON.parse(fs.readFileSync(new URL('../site/library-hownum.json', import.meta.url))).q, truth = f => +TIES.find(q => q.t === f.t).x.n;
const Q = (t, a) => ({ t, a, n: '', p: 1 }), WORDS = ['Lima', 'Cardiff', 'Oslo', 'Rome', 'Paris', 'Quito', 'Delhi', 'Cairo'];
// maker: the number of the team that whoever made the quiz plays in, with ready-made questions. tie(team, frame): what each says to a tie-break
async function evening({ teams, rounds, each, by, says = (i, q) => i % 3 ? WORDS[q] : 'Lyon', tie = (i, f) => String(truth(f) + 5 + i * 7), flag = () => false, dead = {}, maker = -1, show = 'each', am = null, pack = 'warm' }) {
  const quiz = { title: 'Evening', me: 'Ivy', theme: 'party', answers: 'phones', how: false, wait: true, between: true, cams: false, after: 2, intro: { on: false }, interval: { on: true, mins: 5, after: 2 }, win: { on: false }, auto: { on: true, read: 5, think: 30, tell: 8 }, rounds: Array.from({ length: rounds }, (_, r) => ({ id: 'rnd0000' + r, name: 'Round ' + (r + 1), c: r, art: r, show, ask: '', eg: [], bonus: null, q: Array.from({ length: each }, (_, q) => ({ ...Q(`Question ${r + 1}.${q + 1}?`, WORDS[q]), ...(maker < 0 ? {} : { pack }) })) })), ...(maker < 0 ? {} : { plays: true, wrote: 'skip' }) };
  if (am) for (const r of quiz.rounds) for (const q of r.q) q.am = am;
  const map = new Map([['quiz', quiz], ['rev', 1], ['lock', 'x']]), paid = { alarms: 0, messages: 0, wrote: 0, read: 0, awake: 0, woken: 0, set: 0 }, socks = [], waits = []; let alarm = null, it = null, last = T, from = T;
  const row = (k, n) => { paid[k] += n; }, storage = {
    get: async k => { if (Array.isArray(k)) { row('read', k.length); return new Map(k.filter(x => map.has(x)).map(x => [x, copy(map.get(x))])); } row('read', 1); return copy(map.get(k)); }, put: async (k, v) => { const l = typeof k === 'string' ? [[k, v]] : Object.entries(k); for (const [x, y] of l) map.set(x, copy(y)); row('wrote', l.length); },
    delete: async k => { for (const x of [k].flat()) map.delete(x); row('wrote', [k].flat().length); }, list: async ({ prefix }) => { const l = [...map].filter(([k]) => k.startsWith(prefix)); row('read', Math.max(1, l.length)); return new Map(copy(l)); }, getAlarm: async () => alarm, setAlarm: async t => { alarm = +t; paid.set++; row('wrote', 1); }, deleteAlarm: async () => { alarm = null; }
  };
  const ctx = { storage, waitUntil: p => waits.push(p), getWebSockets: () => socks.filter(s => s.readyState === 1), setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: s => new Date(s.quiet || T) };
  const sock = a => { let att = a; const s = { readyState: 1, got: [], send(t) { s.got.push(JSON.parse(t)); }, close() { s.readyState = 3; }, serializeAttachment(x) { att = copy(x); }, deserializeAttachment: () => copy(att) }; socks.push(s); return s; };
  const awake = () => { if (!it) { it = new Quiz(ctx, {}); paid.woken++; from = T; } last = T; }, sleep = () => { if (it && !timers.length && T - last >= 10000) { paid.awake += last + 10000 - from; it = null; } };
  const does = async f => { awake(); await f(it); await settle(); while (waits.length) await waits.shift(); await settle(); }, say = (s, m) => { paid.messages++; return does(o => o.webSocketMessage(s, JSON.stringify(m))); };
  // The next thing that is due: an alarm, a wait inside the object, or somebody's answer
  const plan = []; const at = (ms, f) => plan.push({ at: T + ms, f });
  const next = async () => {
    const c = [...(alarm ? [{ at: alarm, k: 'alarm' }] : []), ...timers.map(t => ({ at: t.at, k: 't', t })), ...plan.map(p => ({ at: p.at, k: 'p', p }))].sort((a, b) => a.at - b.at)[0]; if (!c) return false;
    if (it && !timers.length && c.at - last >= 10000) { T = last + 10000; sleep(); } T = Math.max(T, c.at);
    if (c.k === 'alarm') { alarm = null; paid.alarms++; await does(o => o.alarm()); } else if (c.k === 't') { timers = timers.filter(t => t !== c.t); await does(() => c.t.f()); } else { plan.splice(plan.indexOf(c.p), 1); await c.p.f(); } return true;
  };
  const host = sock({ at: T, pid: 'h', key: 'k', dev: 'h', host: true, role: 'main' }), l = []; for (let i = 0; i < teams; i++) l.push(sock({ at: T, pid: 'p' + i, key: 'k', dev: 'p' + i, v: 1 }));
  await say(host, { ops: [[['order'], []], [['pos'], 'hold'], [['who'], 'main']], n: 1 }); for (let i = 0; i < teams; i++) await say(l[i], { join: { n: 'Team ' + (i + 1) } }); if (maker >= 0) await does(o => o.maker(l[maker].got.find(m => m.team).team.id));
  await say(host, { ops: [[['pos'], 'rrnd00000'], [['on'], T], [['auto'], { on: true, self: 1 }]], n: 2 }); host.readyState = 3; await does(o => o.webSocketClose(host));
  // log: every screen, and when it came. dead: the phones that say nothing more once a question is up, by its number
  const log = [], start = T, used = process.cpuUsage(); let screens = 0, was = '', asked = ''; const seen = new Set();
  while (T - start < 3 * 36e5) {
    if (!await next()) break; const f = map.get('frame'), k = f && JSON.stringify([f.k, f.rid, f.i, f.h, f.p, !!f.ans, f.t, f.clip?.play || 0]); if (k !== was) { was = k; screens++; log.push([T, f]); for (const i in dead) if (f?.k === 'q' && f.i === dead[i] && !l[i].quiet) l[i].quiet = T; }
    // Everybody answers, with one stop on the way, and a few leave one out
    if (f?.k === 'q' && !f.ans && f.open?.some(o => o.id === f.rid) && asked !== f.rid + f.i) { asked = f.rid + f.i; seen.add(asked); l.forEach((s, i) => { const t = by(i, f.i); if (t === null || l[i].quiet) return; if (flag(i, f.i)) return at(t, () => say(s, { ans: { r: 'f-' + f.rid, q: f.i, t: '1' } })); at(t - 1500, () => say(s, { ans: { r: f.rid, q: f.i, t: 'Li', w: 1 } })); at(t, () => say(s, { ans: { r: f.rid, q: f.i, t: /^rnd/.test(f.rid) ? says(i, f.i) : tie(i, f) } })); }); }
    if (f?.k === 'board' && f.last && !plan.length && !timers.length) break;
  }
  if (it) { paid.awake += last + 10000 - from; it = null; } const y = map.get('sync'), u = process.cpuUsage(used); timers = [];
  return { log, waits: l.map(s => s.got.filter(m => 'waits' in m).map(m => m.waits)), paid, cpu: (u.user + u.system) / 1e6, screens, asked: [...seen].filter(k => /^rnd/.test(k)).length, ties: [...seen].filter(k => !/^rnd/.test(k)).length, minutes: Math.round((T - start) / 6000) / 10, y, pts: Object.keys(y.tn).map(t => Object.values(y.pts).reduce((n, p) => n + (p[t] || 0), 0)), end: map.get('frame')?.last === true, went: y.auto };
}
const show = r => { const p = r.paid; console.log(`   ${r.minutes} minutes, ${r.screens} screens. Alarms: ${p.alarms} went off, ${p.set} set. Woken ${p.woken} times, awake ${(p.awake / 6e4).toFixed(1)} minutes (${(p.awake / 1000 * .128).toFixed(0)} GB-seconds). Requests: ${(p.alarms + p.messages / 20).toFixed(0)}, of which ${p.messages} messages at twenty to one. Rows: ${p.wrote} written, ${p.read} read. Processor: about ${r.cpu.toFixed(1)} seconds here.`); };
{
  const r = await evening({ teams: 6, rounds: 4, each: 8, by: (i, q) => 9000 + (i * 7 + q * 5) % 19 * 1000 }); show(r); const p = r.paid;
  ok(r.end && r.asked === 32, 'the whole evening goes by with nobody’s page open but the players’', [r.end, r.asked]); ok(r.pts[0] + r.pts[3] === 0 && r.pts.reduce((a, b) => a + b) - r.ties === 128, 'and every answer counts', r.pts); ok(r.ties === 1, 'four level at the top are settled with one more question', r.ties); ok(p.alarms <= r.screens, 'one alarm a screen at the most goes off', [p.alarms, r.screens]); ok(p.set <= r.screens * 1.2, 'and hardly more are set', [p.set, r.screens]);
  ok(p.wrote < 2500, 'rows written', p.wrote); ok(p.awake / 1000 * .128 < 450, 'GB-seconds', p.awake / 1000 * .128); ok(p.awake / 6e4 < r.minutes - 1, 'it sleeps between steps when it can'); ok(r.cpu < 30, 'processor time', r.cpu);
}
{ // After rounds for children every tie-break is an easy one, and not a year
  const r = await evening({ teams: 2, rounds: 1, each: 2, maker: 0, pack: 'little', by: () => 8000, says: (i, q) => WORDS[q], tie: () => '7' }), l = [...new Set(r.log.map(x => x[1]?.t))].map(t => TIES.find(q => q.t === t)).filter(Boolean);
  ok(l.length === 3 && l.every(q => q.lv === 1 && q.x.as !== 'year'), 'after rounds for children the tie-breaks are easy ones', l.map(q => [q.lv, q.t])); }
{ const r = await evening({ teams: 2, rounds: 1, each: 2, by: () => 8000, says: (i, q) => WORDS[q], tie: () => '7' }); show(r); ok(r.end && r.ties === 3, 'when three questions haven’t settled a tie it stays one, and it still gets to the end', [r.end, r.ties]); }
{
  // Whoever made the quiz plays, is level at the top with somebody, and is right in the tie-break
  const r = await evening({ teams: 3, rounds: 1, each: 4, maker: 0, by: i => 6000 + i * 1000, says: (i, q) => i < 2 || q ? WORDS[q] : 'Lyon', tie: (i, f) => String(truth(f) + (i ? 40 : 0)) }), f = r.log.at(-1)[1];
  ok(r.ties === 1 && f.rows?.[0]?.n === 'Team 1' && f.rows[0].p === '1' && f.rows[0].x === 'Won the tie-break', 'whoever made the quiz can win a tie-break that the computer chose', [r.ties, f.rows]); ok(!JSON.stringify(r.log).includes('they wrote'), 'and isn’t said to have written it', f.rows); ok(f.all?.n === 4 && f.all.of === 4, 'a tie-break isn’t among the questions that everybody had', f.all);
}
{ const r = await evening({ teams: 2, rounds: 1, each: 2, by: () => 8000, show: 'theme' }), l = r.log.map(x => x[1]).filter(f => f?.k === 'title' && f.boxes); ok(l.length > 0 && !l.some(f => f.read) && r.log.some(([, f]) => JSON.stringify(f || '').includes('Question 1.2?')), 'a round whose questions a quizmaster would read out: nobody is told to listen, and they come up on the screen', l); }
{ const r = await evening({ teams: 2, rounds: 1, each: 2, by: () => 8000, am: { k: 'sound', id: 'sound001', len: 4 } }), l = r.log.filter(([, f]) => f?.k === 'q' && f.ans && /^rnd/.test(f.rid)), on = l.filter(([, f]) => f.clip?.play > 0); ok(r.end && new Set(on.map(([, f]) => f.i)).size === 2, 'a sound that goes with an answer plays by itself, and the quiz goes on when no screen says that it has ended', l.map(([t, f]) => [t, f.i, f.clip])); }
{ const r = await evening({ teams: 1, rounds: 1, each: 4, by: () => null }); show(r); ok(r.end && r.paid.alarms <= r.screens, 'with nobody answering every question runs its time and it still gets to the end', [r.end, r.paid.alarms, r.screens]); }
// How long each question stayed up, in seconds
const stayed = r => r.log.flatMap(([t, f], i) => f?.k === 'q' && !f.ans && r.log[i + 1] ? [Math.round((r.log[i + 1][0] - t) / 1000)] : []);
{
  const r = await evening({ teams: 3, rounds: 1, each: 5, by: () => 8000, says: (i, q) => WORDS[q], flag: (i, q) => i === 1 && q === 2 }), s = stayed(r); ok(Math.max(...s) < 14, 'a team that wants to come back to a question holds nobody up', s);
}
{
  const r = await evening({ teams: 3, rounds: 1, each: 6, by: () => 8000, says: (i, q) => WORDS[q], dead: { 2: 1 } }), s = stayed(r), said = r.waits[0].filter(m => m?.l.length === 1 && m.s); ok(s[1] > 14 && Math.max(...s.slice(2)) < 14, 'a phone that has gone is waited for in that question, and in none after it', s);
  ok(said.length === 2 && !said[0].go && said[1].go === 1, 'the others hear whom they are waiting for, and after ten seconds that they can go on', said);
}
{
  // The last question has an answer that is only close, from a team that could win with it
  const r = await evening({ teams: 4, rounds: 1, each: 4, by: () => 8000, says: (i, q) => i === 0 && q === 3 ? 'Rome or Milan' : WORDS[q] }), at = r.log.findIndex(([, f]) => f?.p === 'A last look at the marks'), next = r.log[at + 1];
  ok(at > 0 && next[0] - r.log[at][0] >= 7000 && !r.log.slice(0, at + 1).some(([, f]) => f?.last && f.k === 'board'), 'nobody has won while an answer that could change it is still to be marked', r.log.map(([t, f]) => f?.k + ' ' + (f?.p || f?.h || f?.t)).slice(-6)); ok(/One answer has the fairest guess/.test(next?.[1]?.p) && r.log.at(-1)[1].guess === 1, 'then the fairest guess is taken, and said to be so', next?.[1]);
}
{
  const r = await evening({ teams: 5, rounds: 1, each: 4, by: () => 8000, says: (i, q) => i < 4 ? WORDS[q] : q === 3 ? 'Rome and Milan' : 'Lyon' }); ok(!r.log.some(([, f]) => f?.p === 'A last look at the marks') && r.end, 'an answer that can’t change the first three holds nothing up');
}
console.log(bad ? `${bad} failed` : 'All passed'); process.exit(bad ? 1 : 0);
