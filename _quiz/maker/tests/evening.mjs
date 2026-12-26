// What an evening costs when the service runs the quiz: four rounds of eight questions and six teams, with a pretend clock and a count of everything Cloudflare charges for. node maker/tests/evening.mjs. It needs no server.
// The quiz's object is put to sleep whenever Cloudflare would do it, ten seconds after the last thing that happened, and opened again from what it stored
import './cloudflare.mjs';
const real = { setTimeout, setImmediate }, copy = x => x === undefined ? undefined : structuredClone(x); let T = Date.UTC(2026, 11, 31, 20), bad = 0;
const ok = (v, t, more = '') => { console.log(v ? 'ok ' : 'NO ', t, v ? '' : more); if (!v) bad++; };
// The clock, and what waits for it
let timers = [], n_ = 0; Date.now = () => T; globalThis.setTimeout = (f, ms = 0) => { const t = { id: ++n_, at: T + Math.max(0, ms), f }; timers.push(t); return t.id; }; globalThis.clearTimeout = id => { timers = timers.filter(t => t.id !== id); }; globalThis.setInterval = () => { throw new Error('something ticks'); };
globalThis.WebSocketRequestResponsePair ||= class {};
const { Quiz } = await import('../worker/worker.js'); await import('../worker/controls.js');
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => real.setImmediate(r)); };
const Q = (t, a) => ({ t, a, n: '', p: 1 }), WORDS = ['Lima', 'Cardiff', 'Oslo', 'Rome', 'Paris', 'Quito', 'Delhi', 'Cairo'];
async function evening({ teams, rounds, each, by, says = (i, q) => i % 3 ? WORDS[q] : 'Lyon', tie = i => String(20 + i * 7) }) {
  const quiz = { title: 'Evening', me: 'Ivy', theme: 'party', answers: 'phones', how: false, wait: true, between: true, cams: false, after: 2, intro: { on: false }, interval: { on: true, mins: 5, after: 2 }, win: { on: false }, auto: { on: true, read: 5, think: 30, tell: 8 }, rounds: Array.from({ length: rounds }, (_, r) => ({ id: 'rnd0000' + r, name: 'Round ' + (r + 1), c: r, art: r, show: 'each', ask: '', eg: [], bonus: null, q: Array.from({ length: each }, (_, q) => Q(`Question ${r + 1}.${q + 1}?`, WORDS[q])) })) };
  const map = new Map([['quiz', quiz], ['rev', 1], ['lock', 'x']]), paid = { alarms: 0, messages: 0, wrote: 0, read: 0, awake: 0, woken: 0, set: 0 }, socks = [], waits = []; let alarm = null, it = null, last = T, from = T;
  const row = (k, n) => { paid[k] += n; }, storage = {
    get: async k => { if (Array.isArray(k)) { row('read', k.length); return new Map(k.filter(x => map.has(x)).map(x => [x, copy(map.get(x))])); } row('read', 1); return copy(map.get(k)); }, put: async (k, v) => { const l = typeof k === 'string' ? [[k, v]] : Object.entries(k); for (const [x, y] of l) map.set(x, copy(y)); row('wrote', l.length); },
    delete: async k => { for (const x of [k].flat()) map.delete(x); row('wrote', [k].flat().length); }, list: async ({ prefix }) => { const l = [...map].filter(([k]) => k.startsWith(prefix)); row('read', Math.max(1, l.length)); return new Map(copy(l)); }, getAlarm: async () => alarm, setAlarm: async t => { alarm = +t; paid.set++; row('wrote', 1); }, deleteAlarm: async () => { alarm = null; }
  };
  const ctx = { storage, waitUntil: p => waits.push(p), getWebSockets: () => socks.filter(s => s.readyState === 1), setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: () => new Date(T) };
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
  await say(host, { ops: [[['order'], []], [['pos'], 'hold'], [['who'], 'main']], n: 1 }); for (let i = 0; i < teams; i++) await say(l[i], { join: { n: 'Team ' + (i + 1) } });
  await say(host, { ops: [[['pos'], 'rrnd00000'], [['on'], T], [['auto'], { on: true, self: 1 }]], n: 2 }); host.readyState = 3; await does(o => o.webSocketClose(host));
  const start = T, used = process.cpuUsage(); let screens = 0, was = '', asked = ''; const seen = new Set();
  while (T - start < 3 * 36e5) {
    if (!await next()) break; const f = map.get('frame'), k = f && JSON.stringify([f.k, f.rid, f.i, f.h, !!f.ans, f.t]); if (k !== was) { was = k; screens++; }
    // Everybody answers, with one stop on the way, and a few leave one out
    if (f?.k === 'q' && !f.ans && f.open?.some(o => o.id === f.rid) && asked !== f.rid + f.i) { asked = f.rid + f.i; seen.add(asked); l.forEach((s, i) => { const t = by(i, f.i); if (t === null) return; at(t - 1500, () => say(s, { ans: { r: f.rid, q: f.i, t: 'Li', w: 1 } })); at(t, () => say(s, { ans: { r: f.rid, q: f.i, t: /^rnd/.test(f.rid) ? says(i, f.i) : tie(i) } })); }); }
    if (f?.k === 'board' && f.last && !plan.length && !timers.length) break;
  }
  if (it) { paid.awake += last + 10000 - from; it = null; } const y = map.get('sync'), u = process.cpuUsage(used); timers = [];
  return { paid, cpu: (u.user + u.system) / 1e6, screens, asked: [...seen].filter(k => /^rnd/.test(k)).length, ties: [...seen].filter(k => !/^rnd/.test(k)).length, minutes: Math.round((T - start) / 6000) / 10, y, pts: Object.keys(y.tn).map(t => Object.values(y.pts).reduce((n, p) => n + (p[t] || 0), 0)), end: map.get('frame')?.last === true, went: y.auto };
}
const show = r => { const p = r.paid; console.log(`   ${r.minutes} minutes, ${r.screens} screens. Alarms: ${p.alarms} went off, ${p.set} set. Woken ${p.woken} times, awake ${(p.awake / 6e4).toFixed(1)} minutes (${(p.awake / 1000 * .128).toFixed(0)} GB-seconds). Requests: ${(p.alarms + p.messages / 20).toFixed(0)}, of which ${p.messages} messages at twenty to one. Rows: ${p.wrote} written, ${p.read} read. Processor: about ${r.cpu.toFixed(1)} seconds here.`); };
{
  const r = await evening({ teams: 6, rounds: 4, each: 8, by: (i, q) => 9000 + (i * 7 + q * 5) % 19 * 1000 }); show(r); const p = r.paid;
  ok(r.end && r.asked === 32, 'the whole evening goes by with nobody’s page open but the players’', [r.end, r.asked]); ok(r.pts[0] + r.pts[3] === 0 && r.pts.reduce((a, b) => a + b) - r.ties === 128, 'and every answer counts', r.pts); ok(r.ties === 1, 'four level at the top are settled with one more question', r.ties); ok(p.alarms <= r.screens, 'one alarm a screen at the most goes off', [p.alarms, r.screens]); ok(p.set <= r.screens * 1.2, 'and hardly more are set', [p.set, r.screens]);
  ok(p.wrote < 2500, 'rows written', p.wrote); ok(p.awake / 1000 * .128 < 450, 'GB-seconds', p.awake / 1000 * .128); ok(p.awake / 6e4 < r.minutes - 1, 'it sleeps between steps when it can'); ok(r.cpu < 30, 'processor time', r.cpu);
}
{ const r = await evening({ teams: 2, rounds: 1, each: 2, by: () => 8000, says: (i, q) => WORDS[q], tie: () => '7' }); show(r); ok(r.end && r.ties === 12, 'when no question settles a tie it stays one, and it still gets to the end', [r.end, r.ties]); }
{ const r = await evening({ teams: 1, rounds: 1, each: 4, by: () => null }); show(r); ok(r.end && r.paid.alarms <= r.screens, 'with nobody answering every question runs its time and it still gets to the end', [r.end, r.paid.alarms, r.screens]); }
console.log(bad ? `${bad} failed` : 'All passed'); process.exit(bad ? 1 : 0);
