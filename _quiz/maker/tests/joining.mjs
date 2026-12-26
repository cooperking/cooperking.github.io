// Joining a team takes a yes from it, and a team's answers can't be had without one: every way somebody might try, asked of the service itself
// node maker/tests/joining.mjs [part of a name]. QUIZ_API: its address. QUIZ_KIT: the folder with kit.py
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const API = process.env.QUIZ_API || 'http://localhost:8251', KIT = process.env.QUIZ_KIT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), nap = ms => new Promise(r => setTimeout(r, ms));
if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(API + '/')) { console.error('These tests are only for a local copy.'); process.exit(2); }
let bad = 0; const ok = (v, t, ...x) => { console.log(v ? 'ok ' : 'NO ', t, ...(v ? [] : x.map(x => JSON.stringify(x)))); if (!v) bad++; };
const call = async (method, p, body, key) => { const r = await fetch(API + p, { method, headers: key ? { authorization: 'Bearer ' + key } : {}, body: body && JSON.stringify(body) }); return r.json().catch(() => null); };
const Q = (t, a) => ({ t, a, n: '', p: 1 }), R = (id, name, q, more = {}) => ({ id, name, c: 0, art: 0, show: 'each', ask: '', late: false, eg: [], q, bonus: null, ...more });
function make(change = {}) {
  const z = { rounds: [R('rnd00001', 'One', [Q('Q1', 'A1'), Q('Q2', 'A2'), Q('Q3', 'A3')])], cams: false, ...change }, py = 'import sys,json\nsys.path.insert(0,sys.argv[1])\nimport kit\nkit.API=sys.argv[3]\nprint(json.dumps(kit.newquiz(**json.loads(sys.argv[2]))))';
  return JSON.parse(execFileSync('python3', ['-c', py, KIT, JSON.stringify(z), API], { encoding: 'utf8', env: { ...process.env, HAVE_SLOT: '1' } }).trim().split('\n').at(-1));
}
// One device. place: what its browser keeps, so that a second tab or a reload is the same device
async function device(code, place) {
  const w = new WebSocket(`${API.replace(/^http/, 'ws')}/live/${code}?v=1`), s = { log: [], place, send: m => w.send(JSON.stringify(m)), close: () => w.close() }; w.onmessage = e => { if (e.data !== 'pong') s.log.push(JSON.parse(e.data)); };
  await new Promise((y, n) => { w.onopen = y; w.onerror = n; }); s.until = async (f, ms = 4000, from = 0) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.log.slice(from).find(f); if (m) return m; } return null; };
  s.join = async (j, want = m => m.team || m.wait) => { const n = s.log.length; s.send({ join: typeof j === 'string' ? { n: j } : j }); const m = await s.until(want, 3000, n); if (m?.team) s.team = m.team; return m; };
  s.said = t => JSON.stringify(s.log).includes(t); s.first = await s.until(m => m.place); s.place ||= s.first.place; s.send({ in: { place: s.place, on: 1 } }); await nap(60); return s;
}
async function control(code, key) { const w = new WebSocket(`${API.replace(/^http/, 'ws')}/live/${code}`), s = { log: [], send: m => w.send(JSON.stringify(m)) }; w.onmessage = e => { if (e.data !== 'pong') s.log.push(JSON.parse(e.data)); }; await new Promise(y => { w.onopen = y; }); s.until = async (f, ms = 4000, from = 0) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.log.slice(from).find(f); if (m) return m; } return null; }; s.send({ key }); await s.until(m => m.host); return s; }
const ask = async (h, k, only) => { h.send({ ops: [[['pos'], 'rrnd00001'], [['i'], k - 1], [['who'], 'main'], [['on'], Date.now()]], frame: { v: 1, k: 'q', title: 'T', theme: 'party', phones: true, rid: 'rnd00001', i: k - 1, t: 'Q' + k, open: [{ id: 'rnd00001', k, ...(only === undefined ? {} : { only }) }] } }); await nap(120); };
const answer = async (s, q, t, w) => { const n = s.log.length; s.send({ ans: { r: 'rnd00001', q, t, ...(w ? { w } : {}) } }); return s.until(m => m.kept || m.shut || m.ans, 3000, n); };
// A quiz with Ivy and Owen in it, each on a phone, and the first question asked. open: whether the round stays open
async function evening(change) { const [code, key] = make(change), h = await control(code, key), ivy = await device(code), owen = await device(code); await ivy.join('Ivy'); await owen.join('Owen'); await ask(h, 1); await answer(ivy, 0, 'NINETEEN'); return { code, key, h, ivy, owen }; }
const yes = async (x, h) => { const m = await x.until(m => m.wants?.length); if (m) x.send({ wants: { yes: m.wants[0].id } }); return m; };
const TESTS = {
  async 'moving to a team that somebody is in'() {
    const { code, h, ivy, owen } = await evening(); let m = await owen.join({ id: ivy.team.id }); ok(m?.wait?.id === ivy.team.id && !m.team, 'pressing the name asks, and changes nothing', m); await nap(200); ok(!owen.said('NINETEEN'), 'nothing of theirs is sent before a yes');
    ok((await answer(owen, 0, 'HIS'))?.kept, 'he still plays with his own team meanwhile'); await nap(150); ok(!ivy.said('"t":"HIS"'), 'and nothing of his goes to theirs');
    m = await yes(ivy); ok(m?.wants[0].n === '' && m.wants[0].from === owen.team.id, 'the team is asked, and told which team he is from', m); m = await owen.until(m => m.team?.id === ivy.team.id); ok(m, 'one yes from any of its devices lets him in');
    ok(!owen.said('NINETEEN') && m.sealed?.includes('rnd00001/0'), 'the answer to a question that is still open isn’t shown to somebody who came from another team', m);
    ok((await answer(owen, 0, 'CHANGED'))?.shut?.sealed, 'nor changed by him'); await answer(ivy, 0, 'NINETEENSIX'); await nap(150); ok(!owen.said('NINETEEN'), 'nor sent to him when it changes');
    await ask(h, 2); ok((await answer(owen, 1, 'TOGETHER'))?.kept && await ivy.until(m => m.ans?.t === 'TOGETHER'), 'from the next question on they answer together');
    // Back again: what was open while he was there is closed to him
    await answer(ivy, 1, 'THEIRS'); await owen.until(m => m.ans?.t === 'THEIRS'); m = await owen.join({ n: 'Owen' }); ok(m?.team, 'his old team takes him back without asking', m); ok(m.sealed?.includes('rnd00001/1') && (await answer(owen, 1, 'THEIRS'))?.shut?.sealed, 'but what he has seen can’t be put in there', m); ok((await answer(owen, 0, 'NINETEEN'))?.shut?.sealed, 'nor what was open before');
    await ask(h, 3); ok((await answer(owen, 2, 'FAIR'))?.kept, 'and the next question is his'); for (const x of [ivy, owen]) x.close();
  },
  async 'round and round'() {
    const { ivy, owen } = await evening(); owen.send({ leave: 1 }); await nap(80); let m = await owen.join({ id: ivy.team.id }); ok(m?.wait, 'leaving first doesn’t help'); await yes(ivy); m = await owen.until(m => m.team?.id === ivy.team.id); ok(m?.sealed?.length && !owen.said('NINETEEN'), 'nor does coming from nowhere, when he was in a team a moment ago', m);
    const n = owen.log.length; owen.send({ leave: 1 }); await nap(60); m = await owen.join({ n: 'Owen2' }); ok(m?.team && (await answer(owen, 0, 'NINETEEN'))?.shut?.sealed, 'nor a new team of his own afterwards', m, owen.log.slice(n)); for (const x of [ivy, owen]) x.close();
  },
  async 'a second device, and a second tab'() {
    const { code, ivy, owen } = await evening(), b = await device(code); let m = await b.join({ n: 'Ivy', me: 'Ivy' }); ok(m?.wait && !b.said('NINETEEN'), 'a new device that types the team’s name has to be let in', m); const w = await ivy.until(m => m.wants?.length); ok(w?.wants[0].n === 'Ivy' && !w.wants[0].from, 'and gives a name', w); ivy.send({ wants: { no: w.wants[0].id } }); ok((await b.until(m => m.wait?.no)), 'a no is told');
    b.send({ wants: { yes: w.wants[0].id } }); owen.send({ wants: { yes: w.wants[0].id } }); await nap(200); ok(!b.log.some(m => m.team), 'nobody outside the team can say yes'); for (let i = 0; i < 3; i++) { const n = ivy.log.length; await b.join({ id: ivy.team.id }); const w = await ivy.until(m => m.wants?.length, 1500, n); if (w) { ivy.send({ wants: { no: w.wants[0].id } }); await nap(120); } } ok(b.log.filter(m => m.wait).at(-1).wait.over, 'and it can’t be asked for ever');
    const tab = await device(code, owen.place); m = await tab.join({ id: ivy.team.id }); ok(m?.wait, 'a second tab of a device in another team has to ask'); m = await tab.join({ id: owen.team.id }); ok(m?.team, 'and goes into its own at once'); const forged = await device(code, ivy.place.split('.')[0] + '.aaaaaaaaaaaaaaaa'); m = await forged.join({ id: ivy.team.id }); ok(m?.wait, 'a place that is made up is nobody’s'); const again = await device(code, ivy.place); m = await again.join({ id: ivy.team.id }); ok(m?.team && m.mine.rnd00001[0] === 'NINETEEN' && !m.sealed, 'Ivy’s own phone after a reload has everything', m); for (const x of [ivy, owen, b, tab, forged, again]) x.close();
  },
  async 'somebody else’s name'() {
    const { code, ivy } = await evening(); ivy.send({ name: 'Ivy Nye', place: ivy.place }); await nap(150); ivy.close(); await nap(200); const b = await device(code); b.send({ name: 'Ivy Nye' }); await nap(150); const m = await b.join({ id: ivy.team.id }); ok(m?.wait && !b.said('NINETEEN'), 'taking the name of somebody whose phone is away doesn’t make it their device', m); b.close();
  },
  async 'nobody there to say yes'() {
    const { code, h, ivy } = await evening(); ivy.close(); await nap(200); const b = await device(code), n = h.log.length; let m = await b.join({ n: 'Ivy', me: 'Bet' }); ok(m?.wait, 'a team whose phones are away still has to be asked for'); m = await h.until(m => m.door?.asks?.some(a => a.to === 'Ivy'), 4000, n); ok(m?.door.asks[0].n === 'Bet', 'the quizmaster hears of it at once', m); h.send({ door: { let: m.door.asks[0].id } }); m = await b.until(m => m.team); ok(m?.mine.rnd00001[0] === 'NINETEEN', 'and can let them in: a new phone in the same team has its answers', m); b.close();
  },
  async 'before it starts, and names nobody has used'() {
    const [code, key] = make(), h = await control(code, key); h.send({ ops: [[['order'], ['aaaaaaaa']], [['tn', 'aaaaaaaa'], 'The Nyes']] }); await nap(150); const a = await device(code), b = await device(code); ok((await a.join({ id: 'aaaaaaaa' }))?.team, 'a name on the list that nobody has used is anybody’s'); ok((await b.join({ id: 'aaaaaaaa', me: 'Sam' }))?.wait, 'the next one is let in by the first, before the start as well'); await yes(a); ok((await b.until(m => m.team))?.mine, 'and is in'); for (const x of [a, b]) x.close();
  },
  async 'where nobody answers on a phone'() { const [code] = make({ answers: 'paper' }), a = await device(code), b = await device(code); await a.join('Ann'); ok((await b.join('Ann'))?.team, 'there is nothing to see, so nothing is asked'); for (const x of [a, b]) x.close(); },
  async 'the teams a quizmaster mixes'() {
    const [code, key] = make({ sides: 'mix' }), h = await control(code, key), l = await Promise.all([0, 1].map(() => device(code))); l.forEach((x, i) => x.send({ name: ['Ann', 'Bob'][i] })); await nap(200); h.send({ here: true }); const p = (await h.until(m => m.people?.[0]?.id)).people; h.send({ sides: [{ n: 'Reds', who: [p[0].id] }, { n: 'Blues', who: [p[1].id] }] }); ok((await l[0].until(m => m.team)) && (await l[1].until(m => m.team)), 'go in without asking'); await ask(h, 1); await answer(l[0], 0, 'NINETEEN');
    const z = await device(code); z.send({ name: 'Zed', seat: 1 }); const m = await z.until(m => m.wait || m.team); ok(m?.wait, 'somebody new who gives a name once it has started is let in by a team', m); for (const x of [...l, z]) x.close();
  },
  async 'chat, secrets and what is said about the truth'() {
    const { h, ivy, owen } = await evening(); ivy.send({ chat: { t: 'I think it is NINETEEN', to: 'team' } }); await nap(100); await owen.join({ id: ivy.team.id }); await yes(ivy); await owen.until(m => m.team?.id === ivy.team.id); await nap(200); ok(!owen.said('NINETEEN'), 'what the team had said before stays with it'); owen.send({ wave: 'Ivy' }); for (const x of [ivy, owen]) x.close();
  },
  async 'the other addresses'() {
    const { code, ivy, owen, key } = await evening({ any: { on: true, show: 'each' } }); for (const [p, b] of [['/api/quiz?code=' + code], ['/api/quiz?code=' + code + '&played=1'], ['/api/any?code=' + code, { op: 'start', n: 'Owen' }], ['/api/any?code=' + code, { op: 'look' }], ['/api/after', { l: [{ code, place: owen.place, team: ivy.team.id }] }], ['/api/evening?code=' + code, { rows: [] }], ['/api/exists?code=' + code]]) { const o = await call(b ? 'POST' : 'GET', p, b), t = JSON.stringify(o); ok(!/NINETEEN|"A[123]"/.test(t), `${p.split('?')[0]} gives nothing away`, o); }
    ok((await call('POST', '/api/any?code=' + code, { op: 'start', n: 'Owen' }))?.error === 'live', 'it can’t be played any time while it is being asked live'); owen.send({ host: true, still: true }); owen.send({ door: { let: 'w:x' } }); owen.send({ ops: [[['shown'], 1]] }); owen.send({ here: true }); owen.send({ key: 'aaaa-aaaa-aaaa' }); await nap(300); ok(!owen.said('NINETEEN') && !owen.said('"answers"'), 'nor does pretending to be the quizmaster'); ok(!(await call('GET', '/api/quiz?code=' + code, null, 'x'))?.quiz && (await call('GET', '/api/quiz?code=' + code, null, key)).quiz, 'only the key opens the quiz'); ivy.close();
  }
};
for (const [n, f] of Object.entries(TESTS)) if (n.includes(process.argv[2] || '')) { console.log('--', n); try { await f(); } catch (e) { ok(false, String(e.stack || e)); } }
console.log(bad ? `FAILED: ${bad}` : 'All passed'); process.exit(bad ? 1 : 0);
