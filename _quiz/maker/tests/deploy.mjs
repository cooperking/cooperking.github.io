// Tests putting this version of the service in place of the one before, and its requests to the video service, on a copy started and stopped here.
// One command: QUIZ_OLD=worker-before.js node maker/tests/deploy.mjs [part of a test's name]
// QUIZ_PORT: where the copy listens, 8391 if not given. QUIZ_KIT: the folder with kit.py and wm/ (the one above maker/ if not given). QUIZ_OLD: the version before; without it only the video requests are tested
import './place.mjs';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
import './cloudflare.mjs';
import { createHash } from 'node:crypto';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = process.env.QUIZ_KIT || path.resolve(HERE, '../..'), NEW = path.join(HERE, '../worker/worker.js'), OLD = process.env.QUIZ_OLD, PORT = +process.env.QUIZ_PORT || 8391, API = `http://localhost:${PORT}`;
const nap = ms => new Promise(r => setTimeout(r, ms));
const say = [];let failed = 0;
const ok = (v, t) => { if (!v) { failed++; say.push('   FAILED: ' + t); } };
const same = (a, b, t) => ok(JSON.stringify(a) === JSON.stringify(b), `${t}: ${JSON.stringify(a)} should be ${JSON.stringify(b)}`);

// ---- Stand-ins for the video service and the mailer. lost: the mailer sends nothing. As a word it is what Cloudflare would have said to it. asked: every request. slow: how long the next answers take. odd: answers in place of the usual ones
const asked = [], mails = [];let count = 0, slow = [], odd = [], lost = false;
const side = http.createServer(async (q, a) => {
  let t = ''; for await (const c of q) t += c; const b = t ? JSON.parse(t) : null, answer = (o, s = 200) => { a.writeHead(s, { 'content-type': 'application/json' }); a.end(JSON.stringify(o)); };
  if (q.url === '/mail') { if (lost) return answer({ ok: false, ...(lost === true ? {} : { error: lost }) }); mails.push(b); return answer({ ok: true }); }
  asked.push({ m: q.method, p: q.url, b, auth: q.headers.authorization, type: q.headers['content-type'] }); const wait = slow.shift(); if (wait) await nap(wait); const o = odd.shift(); if (o) return answer(o);
  if (/sessions\/new$/.test(q.url)) return answer({ sessionId: 's' + ++count });
  if (/tracks\/new$/.test(q.url)) return b.tracks[0].location === 'local' ? answer({ requiresImmediateRenegotiation: false, sessionDescription: { type: 'answer', sdp: 'answer' }, tracks: b.tracks }) : answer({ requiresImmediateRenegotiation: true, sessionDescription: { type: 'offer', sdp: 'offer' }, tracks: b.tracks.map((x, i) => ({ sessionId: x.sessionId, trackName: x.trackName, mid: String(i) })) });
  answer({ tracks: b.tracks });
}).listen(0);
await new Promise(r => side.once('listening', r));

// ---- The service itself, with storage of its own
// The files that go with a version of worker.js are the ones beside it. A worker.js that is all by itself has this version's
const beside = file => { const d = path.dirname(path.resolve(file)); return fs.existsSync(d + '/any.js') ? d : path.join(HERE, '../worker'); };
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-deploy-')), dir = top + '/worker'; fs.mkdirSync(dir);let run = null;
fs.symlinkSync(fs.realpathSync(KIT + '/wm/node_modules'), dir + '/node_modules');
fs.writeFileSync(dir + '/.dev.vars', `REALTIME_APP_ID=app\nREALTIME_APP_SECRET=secret\nREALTIME_BASE=http://localhost:${side.address().port}\nMAILER_URL=http://localhost:${side.address().port}/mail\nMAILER_KEY=x\n`);
// From here on with nothing stored: no quizzes, no addresses, and no emails counted
const afresh = async () => { await stop(); fs.rmSync(dir + '/.wrangler', { recursive: true, force: true }); };
const stop = async () => { if (!run) return; const p = run; run = null; await new Promise(r => { p.once('exit', r); process.kill(-p.pid, 'SIGTERM'); }); await nap(500); };
// clock: with a clock that can be moved (clocked.js). bare: with what wrangler itself has for emails, and not the stand-in (posted.js). A version from before Email Sending has the stand-in's address
async function start(file, clock, bare) {
  // The files beside the service go with it, and the pages' own files one folder up
  await stop(); const from = beside(file); for (const f of fs.readdirSync(dir)) if (/\.js$/.test(f)) fs.rmSync(dir + '/' + f); fs.rmSync(top + '/site', { recursive: true, force: true }); fs.cpSync(path.join(from, '../site'), top + '/site', { recursive: true });
  for (const f of fs.readdirSync(from)) if (/\.js$/.test(f)) fs.copyFileSync(path.join(from, f), dir + '/' + f); fs.copyFileSync(file, dir + '/worker.js'); const has = / Purse\b/.test(fs.readFileSync(file, 'utf8'));
  // A version from before Play with friends has the settings of its time
  const entry = clock ? 'clocked.js' : !bare && fs.existsSync(dir + '/mail.js') && /EMAIL/.test(fs.readFileSync(dir + '/mail.js', 'utf8')) ? 'posted.js' : '';
  fs.writeFileSync(dir + '/wrangler.toml', fs.readFileSync(path.join(beside(file), 'wrangler.toml'), 'utf8').split(/\n(?=\[\[)/).filter(p => has || !/PURSE|ROOM|"v2"/.test(p)).join('\n').replace('main = "worker.js"', m => entry ? `main = "../tests/${entry}"` : m)); if (entry) { fs.mkdirSync(top + '/tests', { recursive: true }); for (const f of [entry, 'mailbox.js']) fs.copyFileSync(path.join(HERE, f), top + '/tests/' + f); }
  run = spawn(dir + '/node_modules/.bin/wrangler', ['dev', '--port', String(PORT), '--inspector-port', String(PORT + 1100), '--local'], { cwd: dir, detached: true, stdio: ['ignore', ...Array(2).fill(fs.openSync(top + '/service.log', 'a'))], env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  for (let n = 0; n < 200; n++) { await nap(200); if (await fetch(API).then(r => r.ok, () => false)) return; } throw new Error('the service didn’t start');
}
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => process.exit(1));
if (await fetch(API).then(() => true, () => false)) { console.log(`Something is already running on port ${PORT}`); process.exit(1); }
process.on('exit', () => { try { if (run) process.kill(-run.pid, 'SIGKILL'); } catch {} fs.rmSync(top, { recursive: true, force: true }); });

async function call(method, p, body, key) {
  const r = await fetch(API + p, { method, headers: key ? { authorization: 'Bearer ' + key } : {}, body: body === undefined ? undefined : JSON.stringify(body) }); return [r.status, await r.json().catch(() => null)];
}
const Q = (t, a, o) => ({ t, a, n: '', p: 1, ...(o ? { o: [...o, a] } : {}) }), R = (id, name, q, more = {}) => ({ id, name, c: 0, art: 0, show: 'each', ask: '', late: false, eg: [], q, bonus: null, ...more });
const quiz = { v: 1, title: 'Test', theme: 'party', me: 'Alex', answers: 'phones', cams: true, after: 2, intro: { on: false }, interval: { on: false }, prank: { on: false }, win: { on: false }, rounds: [R('rnd00001', 'One', [Q('Q1', 'A1', ['x', 'y']), Q('Q2', 'A2')]), R('rnd00002', 'Two', [Q('Q3', 'A3', ['o1', 'z']), Q('Q4', 'A4')]), R('rnd00003', 'Three', [Q('Q5', 'A5')])] };
const make = (change = {}) => JSON.parse(execFileSync('python3', ['-c', 'import sys,json\nsys.path.insert(0,sys.argv[1])\nimport kit\nkit.API=sys.argv[3]\nprint(json.dumps(kit.newquiz(**json.loads(sys.argv[2]))))', KIT, JSON.stringify({ ...quiz, ...change }), API], { encoding: 'utf8', timeout: 60000 }).trim().split('\n').at(-1));
// Somebody who asks to join a team that others are in is let in: by whichever of its screens hears of it, or by the controls when nobody is there
const welcome = (m, s) => { for (const x of m.wants || []) s.send({ wants: { yes: x.id } }); for (const x of m.door?.asks || []) if (x.to) s.send({ door: { let: x.id } }); };
// ip: the address of its home, as Cloudflare would give it. v: its page says by itself that it has joined
function screen(code, ip, v) {
  const w = new WebSocket(`ws://localhost:${PORT}/live/${code}${v ? '?v=1' : ''}`, ip ? { headers: { 'cf-connecting-ip': ip } } : undefined), s = { w, log: [], shut: false, send: m => w.send(JSON.stringify(m)), close: () => w.close() };
  w.onmessage = e => { if (e.data !== 'pong') { const m = JSON.parse(e.data); s.log.push(m); welcome(m, s); } }; w.onclose = () => { s.shut = true; };
  s.open = new Promise((y, n) => { w.onopen = y; w.onerror = () => n(new Error('link refused')); });
  s.until = async (f, what, ms = 5000, from = 0) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.log.slice(from).find(f); if (m) return m; } throw new Error('never came: ' + what); };
  let n = 0; s.ask = async (op, x = {}) => { const k = 1000 + ++n; s.send({ rtc: { n: k, op, ...x } }); return (await s.until(m => m.rtc?.re === k, op, 9000)).rtc; };
  return s;
}
const control = async (code, key) => { const s = screen(code); await s.open; s.send({ key }); s.hello = await s.until(m => m.host, 'control page let in'); return s; };
// place: the one this device was given before, as its page says when it comes back
const player = async (code, team, place) => { const s = screen(code); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); const n = s.log.length; if (place) s.send({ in: { place, on: 1 } }); s.send({ join: team }); const m = await s.until(m => m.team, 'team', 26000, n); s.team = m.team; s.mine = m.mine; return s; };
// A television that only shows the quiz, alone in its home. It asks for a place on the call
const telly = async (code, place, token) => { const s = screen(code, '203.0.113.7', 1); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); s.send({ in: { place: place || s.hello.place, on: 1, tv: 1 } }); s.call = await s.ask('join', { name: 'TV', tv: true, ...(token ? { token } : {}) }); return s; };
const player2 = async code => { const s = screen(code); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); return s; };
const frame = (t, o = {}) => ({ v: 1, k: 'q', title: 'Test', theme: 'party', t, i: 0, open: [], ...o });
const code6 = () => /\d{6}/.exec(mails.at(-1).subject)[0], invited = t => /#in=([a-z0-9]{40})/.exec(t)[1];

// One quiz's object from a version of the service, with storage and links that can be handed to the next
globalThis.WebSocketRequestResponsePair ||= class {};
const parts = file => import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(file, 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${pathToFileURL(path.join(beside(file), n + '.js'))}'`).replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }')).toString('base64'));
const link = () => { let att = null; return { readyState: 1, got: [], send(t) { this.got.push(JSON.parse(t)); }, close(c) { this.readyState = 3; this.shut = c; }, serializeAttachment(x) { att = structuredClone(x); }, deserializeAttachment: () => structuredClone(att) }; };
function object(Quiz, store, links) {
  const storage = { async get(k) { return Array.isArray(k) ? new Map(k.filter(x => store.has(x)).map(x => [x, structuredClone(store.get(x))])) : structuredClone(store.get(k)); }, async put(k, v) { for (const [x, y] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) store.set(x, structuredClone(y)); }, async delete(k) { for (const x of [k].flat()) store.delete(x); }, async list({ prefix }) { return new Map([...store].filter(([k]) => k.startsWith(prefix))); }, async getAlarm() { return null; }, async setAlarm() {}, async deleteAlarm() {}, async deleteAll() { store.clear(); } };
  return new Quiz({ storage, getWebSockets: () => links, setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: () => null }, {});
}

// An object as the Worker reaches it: a method it hasn't got is refused
const remote = o => new Proxy(o, { get: (o, k) => typeof o[k] === 'function' ? o[k].bind(o) : async () => { throw new TypeError(`The RPC receiver does not implement the method "${String(k)}".`); } });
const TESTS = {
  async 'in the middle of a quiz: everything stored by the version before still works'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    await start(OLD);
    const [code, key] = make(), page = 'https://cooperking.github.io/quizzes/quizmasters.html', accounts = (await call('POST', '/api/signin', { email: 'x' }))[1]?.error === 'email';
    await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Sam', ...(accounts ? { email: 'sam@example.com', page } : {}) }, key); const sam = (await call('GET', '/api/quiz?code=' + code, undefined, key))[1].masters[0]; await call('POST', '/api/masters?code=' + code, { op: 'give', round: 'rnd00002', to: sam.id }, key);
    const media = (await (await fetch(`${API}/api/media?code=${code}`, { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'image/png' }, body: 'picture' })).json()).id;
    let token, invite, given, own, pending, lent;
    if (accounts) {
      invite = invited(mails.at(-1).text); await call('POST', '/api/signin', { email: 'alex@example.com' }); token = (await call('POST', '/api/signin', { email: 'alex@example.com', code: code6() }))[1].token;
      await call('POST', '/api/me', { add: [{ code, key }] }, token); given = (await call('POST', '/api/invite', { page }, token))[1].link; own = (await call('POST', '/api/signin', { quiz: code, key: sam.key }))[1].token; await call('POST', '/api/invite', { page, email: 'joe@example.com' }, token); lent = invited(mails.at(-1).text);
      await call('POST', '/api/signin', { email: 'late@example.com' }); pending = code6();
    }
    let h = await control(code, key), s = await control(code, sam.key), p = await player(code, { n: 'Reds' });
    h.send({ ops: [[['order'], [p.team.id]], [['tn', p.team.id], 'Reds'], [['who'], 'main'], [['pos'], 'rrnd00001'], [['i'], 1]], frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 1, o: [['x', 'y', 'A1']] }] }) }); await p.until(m => m.frame?.t === 'Q1', 'screen');
    p.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await nap(100); h.send({ ops: [[['who'], sam.id], [['pos'], 'rrnd00002']], frame: frame('over', { k: 'card' }) }); await nap(80); s.send({ frame: frame('Q3', { rid: 'rnd00002', open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 1 }] }) }); await p.until(m => m.frame?.t === 'Q3', 'Sam’s screen');
    const j = await p.ask('join', { name: 'Reds' }); await p.ask('me', { mic: true, cam: true, name: 'Reds' }).catch(() => {}); await h.ask('talk', { held: j.id, on: true }); let tv = await telly(code); const had = tv.call;

    await start(NEW); for (const x of [h, s, p, tv]) ok(x.shut || x.w.readyState > 1, 'a link outlived the service');
    if (had.token) { tv = await telly(code, tv.hello.place, had.token); same([tv.call.ok, tv.call.id], [true, had.id], 'a television that shows the pictures, alone in its home, keeps its place'); tv.close(); } { const x = await telly(code); same(x.call.error, 'name', 'one that comes now waits'); x.close(); }
    // Pages come back in any order, the way the version before joined the call
    p = await player(code, { id: p.team.id, n: 'Reds' }, p.hello.place); same(p.hello.frame.t, 'Q3', 'the screen'); same(p.mine, { rnd00001: { 0: 'x' } }, 'the team’s answers'); const j2 = await p.ask('join', { name: 'Reds', token: j.token, tv: false }); same([j2.id, j2.token], [j.id, j.token], 'the same place on the call');
    ok((await p.until(m => m.rtc?.people, 'who is on the call')).rtc.talk.held.includes(j2.id), 'still muted'); p.send({ ans: { r: 'rnd00002', q: 0, t: 'o1' } }); await p.until(m => m.kept?.t === 'o1', 'an answer stored');
    s = await control(code, sam.key); same(s.hello.answers[p.team.id], { rnd00002: { 0: 'o1' } }, 'Sam’s answers'); same(s.hello.sync.who, sam.id, 'whose turn'); s.send({ ops: [[['i'], 1]], frame: frame('Q4', { rid: 'rnd00002', open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 2 }] }) }); const f = (await p.until(m => m.frame?.t === 'Q4', 'the next question')).frame; if (accounts) same(f.open[0].o?.[0], ['x', 'y', 'A1'], 'options of the round before');
    h = await control(code, key); same(h.hello.answers[p.team.id], { rnd00001: { 0: 'x' } }, 'the main quizmaster’s answers');
    const [a, q] = await call('GET', '/api/quiz?code=' + code, undefined, key); same([a, q.quiz.rounds.length, q.masters[0].key], [200, 3, sam.key], 'the quiz'); same((await call('PUT', '/api/quiz?code=' + code, { quiz: q.quiz, rev: q.rev }, key))[0], 200, 'saving'); same((await call('GET', '/api/quiz?code=' + code, undefined, sam.key))[1].quiz.rounds[1].q[0].a, 'A3', 'Sam’s round');
    same(await (await fetch(`${API}/m/${code}/${media}`)).text(), 'picture', 'a picture'); await call('POST', '/api/sweep?code=' + code, { used: [] }, key); if (accounts) same((await fetch(`${API}/m/${code}/${media}`)).status, 200, 'a new picture after a sweep');
    if (accounts) {
      const [, me] = await call('GET', '/api/me', undefined, token); same([me.email, me.maker, me.quizzes.map(q => [q.code, q.role])], ['alex@example.com', true, [[code, 'main']]], 'someone already signed in');
      const [, o] = await call('GET', '/api/me', undefined, own); ok(Array.isArray(o.quizzes), 'someone signed in by their own link');
      const [c, l] = await call('POST', '/api/signin', { email: 'late@example.com', code: pending }); ok(c === 200 && l.token, 'a sign-in code sent just before: ' + JSON.stringify(l));
      // One for an address that isn't marked isn't taken, and its owner signs in with a code instead
      const [, i] = await call('POST', '/api/signin', { invite }), marked = /invite\(to, 10, 2\)/.test(fs.readFileSync(OLD, 'utf8')); same([!!i.token, i.error], marked ? [true, undefined] : [false, 'old'], 'an invitation sent before'); if (!i.token) { await call('POST', '/api/signin', { email: 'sam@example.com' }); i.token = (await call('POST', '/api/signin', { email: 'sam@example.com', code: code6() }))[1].token; } same(!!(await call('POST', '/api/signin', { invite: lent }))[1].token, marked, 'another one');
      const mine = (await call('GET', '/api/me', undefined, i.token))[1]; same(mine.quizzes?.map(q => [q.code, q.role]), [[code, sam.id]], 'and the round that is theirs'); ok((await call('POST', '/api/signin', { invite: invited(given) }))[1].token, 'a link given before');
    }
    // Everything newer works in a quiz that was already going, and clearing it leaves nothing behind
    p.send({ name: 'Ann' }); p.send({ chat: { t: 'hello', to: 'all' } }); await h.until(m => m.chat?.t === 'hello', 'a typed message'); s.send({ buzzer: { on: true, id: 'z' } }); await p.until(m => m.buzzer?.on, 'the buzzer'); p.send({ buzz: 'z' }); same((await s.until(m => m.buzz, 'a press')).buzz.id, p.team.id, 'who was first');
    p.send({ ans: { r: 'rnd00002', q: 1, t: 'later' } }); const a2 = (await s.until(m => m.ans?.t === 'later', 'an answer')).ans; ok(a2.at >= 0, 'its time'); same((await control(code, sam.key)).hello.answers[p.team.id].rnd00002, { 0: 'o1', 1: 'later' }, 'answers from both versions');
    h.send({ clear: true }); await p.until(m => m.cleared, 'cleared'); same((await control(code, sam.key)).hello.answers, {}, 'answers after clearing');
    for (const x of [h, s, p]) x.close();
  },
  async 'a year: quizzes and addresses from the version before, the day after, nearly a year later and when it is over'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    await start(OLD); const DAY = 864e5, enter = async email => { await call('POST', '/api/signin', { email }); return (await call('POST', '/api/signin', { email, code: code6() }))[1].token; }, list = async t => (await call('GET', '/api/me', undefined, t))[1].quizzes?.map(q => q.code) || [];
    // Four quizzes that have been played on the version before, and two addresses with them in their lists. used: opened again and again. left: never opened from then on
    const played = async () => { const [code, key] = make(), h = await control(code, key), p = await player(code, { n: 'Reds' }); p.send({ name: 'Annabel' }); h.send({ ops: [[['order'], [p.team.id]], [['tn', p.team.id], 'Reds'], [['who'], 'main'], [['pos'], 'rrnd00001']], frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 1 }] }) }); await p.until(m => m.frame?.t === 'Q1', 'screen'); p.send({ ans: { r: 'rnd00001', q: 0, t: 'Lima' } }); await p.until(m => m.kept?.t === 'Lima', 'kept'); p.close(); h.close(); return { code, key }; };
    const used = await played(), seen = await played(), left = await played(), fresh = await played(), amy = await enter('amy@example.com'), kim = await enter('kim@example.com'), lee = await enter('lee@example.com'); await call('POST', '/api/me', { add: [used] }, amy); await call('POST', '/api/me', { add: [left] }, kim); await call('POST', '/api/me', { add: [seen] }, lee);
    // What there is of it, on the controls. Looking counts as opening
    const has = async ({ code, key }) => { const h = await control(code, key), o = [h.hello.teams.map(t => t.n), JSON.stringify(h.hello.answers).includes('Lima'), h.hello.sync?.pos || '']; h.close(); return o; }, ALL = [['Reds'], true, 'rrnd00001'], NONE = [[], false, ''], touch = async () => { for (const q of [used, seen, left, fresh]) await call('GET', '/api/exists?code=' + q.code); await call('GET', '/api/me', undefined, 'x'); }, day0 = Date.now(), at = async d => { await touch(); same((await call('POST', '/clock', { at: day0 + d * DAY }))[0], 200, 'the clock'); await nap(1500); };
    await start(NEW, true); await touch(); same(await list(amy), [used.code], 'somebody signed in before'); await at(1.2); await nap(1500); same(await has(used), ALL, 'a quiz from before, opened the day after'); same(await list(amy), [used.code], 'an address that is used the day after'); same((await call('GET', '/api/me', undefined, lee))[0], 200, 'another');
    await at(170); same(await list(amy), [used.code], 'half a year later'); await at(300); same(await has(used), ALL, 'opened after ten months'); await at(364); same(await has(seen), ALL, 'nearly a year later: one that nobody has opened meanwhile has everything'); same(await list(await enter('lee@example.com')), [seen.code], 'and an address that was last used the day after has its list');
    for (const d of [367, 368.2, 369.4, 370.6]) await at(d); same((await call('GET', '/api/quiz?code=' + left.code, undefined, left.key))[1].quiz.rounds.length, 3, 'when the year is over the quiz is still there'); same(await has(left), NONE, 'and nothing of what people did in it'); same([await has(used), await has(seen)], [ALL, ALL], 'those that were opened have everything'); same(await list(await enter('kim@example.com')), [], 'an address that nobody used has gone with its list'); same(await list(await enter('lee@example.com')), [seen.code], 'one that was used hasn’t');
  },
  async 'tries at signing in and at the password: what the version before counted goes on'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    // They are counted by the hour of the clock, so this doesn't begin just before the next
    { const left = 36e5 - Date.now() % 36e5; if (left < 9e4) await nap(left + 1000); }
    // From two homes of their own, so that what comes after this isn't kept waiting
    const from = (ip, p, b) => fetch(API + p, { method: 'POST', headers: { 'cf-connecting-ip': ip }, body: JSON.stringify(b) }).then(async r => [r.status, (await r.json()).error || '']), A = '203.0.113.7', B = '2001:db8:12:34:5:6:7:8', code = async (email, ip = A) => (await from(ip, '/api/signin', { email }))[0], word = async (ip = A) => (await from(ip, '/api/new', { password: 'not-the-one', quiz: { title: 'x', rounds: [] } }))[1], times = async (n, f) => { const l = []; for (let i = 0; i < n; i++) l.push(await f()); return l; };
    await start(OLD); same([await times(6, () => code('dan@example.com')), await times(6, () => code('ivy@example.com', B)), await times(11, word), await times(11, () => word(B))], [[200, 200, 200, 200, 200, 429], [200, 200, 200, 200, 200, 429], [...Array(10).fill('password'), 'wait'], [...Array(10).fill('password'), 'wait']], 'five codes and ten passwords from each home, with the version before');
    const no = async when => same([await code('dan@example.com'), await code('ivy@example.com', B), await word(), await word(B)], [429, 429, 'wait', 'wait'], when); await start(NEW); await no('the version after gives no more'); same([await code('dan@example.com', '198.51.100.9'), await word('198.51.100.9')], [200, 'password'], 'and another home has its own'); await start(NEW); await no('nor after a restart');
    const all = await Promise.all(Array.from({ length: 12 }, () => code('fay@example.com', '198.51.100.10'))); same([all.filter(x => x === 200).length, all.filter(x => x === 429).length], [5, 7], 'twelve at once are counted one by one');
  },
  async 'invitations: the link goes to the address only'() {
    await start(NEW); const page = 'https://cooperking.github.io/quizzes/quizmasters.html', enter = async email => { await call('POST', '/api/signin', { email }); return (await call('POST', '/api/signin', { email, code: code6() }))[1].token; }, who = async invite => { const [s, o] = await call('POST', '/api/signin', { invite }); return o.token ? (await call('GET', '/api/me', undefined, o.token))[1] : s; };
    // The addresses that anything in an answer signs in as, as an invitation or as a sign-in
    const opens = async o => { const l = []; for (const t of JSON.stringify(o).match(/[a-z0-9]{40}/g) || []) for (const x of [await who(t), (await call('GET', '/api/me', undefined, t))[1]]) if (x.email) l.push(x.email); return l; };
    const [code, key] = make(), alex = await enter('alex@example.com'); await call('POST', '/api/me', { add: [{ code, key }] }, alex); const sam = await enter('sam@example.com');
    let n = mails.length, [s, o] = await call('POST', '/api/invite', { page, name: 'Alex', email: 'sam@example.com' }, alex); same([s, o], [200, { sent: true }], 'what whoever invites is told'); same([mails.length, mails.at(-1).to], [n + 1, 'sam@example.com'], 'the email'); same(await opens(o), [], 'whom the answer signs in'); same((await who(invited(mails.at(-1).text))).email, 'sam@example.com', 'the link in the email signs them in');
    // Nothing that the service answers signs in as the address, whatever becomes of the email
    lost = true; [s, o] = await call('POST', '/api/invite', { page, name: 'Alex', email: 'sam@example.com' }, alex); same([s, Object.keys(o), o.sent], [200, ['sent', 'link'], false], 'a link to pass on when the email couldn’t be sent'); same(await opens(o), [], 'whom that answer signs in'); const x = await who(invited(o.link)); same([x.email, x.maker, x.quizzes], ['', true, []], 'it signs in somebody new'); const [, m] = await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Sam', email: 'sam@example.com', page }, key); same(await opens(m), [], 'whom the answer about a new quizmaster signs in'); lost = false;
    const [, l] = await call('POST', '/api/invite', { page }, alex); same((await who(invited(l.link))).email, '', 'a link for no address'); same((await call('POST', '/api/invite', { page, email: 'sam@example.com' }))[0], 403, 'somebody who isn’t signed in'); same((await call('GET', '/api/me', undefined, sam))[1].email, 'sam@example.com', 'whoever was signed in still is');
    await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Kit', email: 'kit@example.com', page }, key); same(mails.at(-1).to, 'kit@example.com', 'the email to a new quizmaster'); same((await who(invited(mails.at(-1).text))).email, 'kit@example.com', 'signs them in');
  },
  async 'whether emails go: the service itself says so'() {
    // There are only so many emails in a day for new addresses, and what comes before this has had most of them
    await afresh();
    const own = top + '/mail.js', sum = createHash('sha256').update('owner:for-this-test').digest('hex'); fs.writeFileSync(own, fs.readFileSync(NEW, 'utf8').replace(/const OWNER = '[0-9a-f]{64}'/, `const OWNER = '${sum}'`)); await start(own); let ip = 0;
    const code = async n => { const l = []; for (let i = 0; i < n; i++) { const r = await fetch(API + '/api/signin', { method: 'POST', headers: { 'cf-connecting-ip': '198.51.100.' + ++ip }, body: JSON.stringify({ email: `new${ip}@example.com` }) }), o = await r.json(); l.push(o.day ? 'day' : o.error || r.status); } return l.every(x => x === l[0]) ? l[0] : l; }, owner = async () => (await call('GET', '/api/owner/mail', undefined, 'for-this-test'))[1];
    try {
      lost = 'E_RECIPIENT_SUPPRESSED'; same([await code(4), (await owner()).mail], ['mail', true], 'addresses that take none: nothing is said of it'); lost = 'E_DAILY_LIMIT_EXCEEDED'; same([await code(1), (await owner()).mail], ['day', true], 'a day that is full: the words for that'); lost = 'E_SENDER_DOMAIN_NOT_AVAILABLE'; const at = Date.now(); same(await code(3), 'mail', 'then none can go'); const r = await fetch(API + '/api/well'); same([r.status, await r.text()], [200, '{"mail":false}'], 'anybody hears no, and nothing else'); const o = await owner(); same([o.mail, o.since >= at - 1000 && o.since <= Date.now()], [false, true], 'and the owner since when'); lost = false; same([await code(1), (await owner()).mail, (await owner()).since], [200, true, 0], 'with the next that goes it is over');
      const m = mails.at(-1); same([m.from, m.name, m.replyTo], ['hello@griffquiz.com', 'Griffquiz', 'hello@griffquiz.com'], 'who it is from, and where an answer goes');
    } finally { lost = false; }
  },
  async 'an invitation from the owner gives the yes, on the service itself'() {
    const own = top + '/ours.js', page = 'https://griffquiz.com/', KEY = 'for-this-test', sum = createHash('sha256').update('owner:' + KEY).digest('hex'); fs.writeFileSync(own, fs.readFileSync(NEW, 'utf8').replace(/const OWNER = '[0-9a-f]{64}'/, `const OWNER = '${sum}'`)); await start(own);
    const enter = async email => { await call('POST', '/api/signin', { email }); return (await call('POST', '/api/signin', { email, code: code6() }))[1].token; }, open = async invite => (await call('POST', '/api/signin', { invite }))[1].token, may = async t => (await call('GET', '/api/me', undefined, t))[1].may;
    const [, first] = await call('POST', '/api/owner/makers', { on: true }, KEY); ok(first.asks, 'somebody new has to ask'); await call('POST', '/api/owner/mail', { to: 'john@example.com' }, KEY); const john = await enter('john@example.com'), [code, key] = make(); await call('POST', '/api/me', { add: [{ code, key }] }, john);
    await call('POST', '/api/invite', { page, email: 'ann@example.com' }, john); const ann = await open(invited(mails.at(-1).text)); same(await may(ann), 'yes', 'whoever the owner invites'); await call('POST', '/api/invite', { page, email: 'bob@example.com' }, ann); same(await may(await open(invited(mails.at(-1).text))), 'no', 'whoever they invite');
    await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Sue', email: 'sue@example.com', page, who: john }, key); same(await may(await open(invited(mails.at(-1).text))), 'yes', 'a quizmaster whom the owner adds'); same((await call('GET', '/api/owner/makers', undefined, KEY))[1].filter(x => x.may === 'yes').map(x => x.email).filter(x => /ann|bob|sue/.test(x)).sort(), ['ann@example.com', 'sue@example.com'], 'both are on the owner’s page');
    // What comes after this has a service where nobody has to ask
    await call('POST', '/api/owner/makers', { on: false }, KEY); await call('POST', '/api/owner/mail', { to: '' }, KEY);
  },
  async 'an email as the binding takes it, and nothing goes anywhere else'() {
    // Without the stand-in: wrangler's own, for EMAIL as it is in wrangler.toml. It says in the log what it was given, and where it has put the text
    const n = mails.length; await start(NEW, false, true); same((await call('POST', '/api/signin', { email: 'zoe@example.com' }))[0], 200, 'a code'); let m; for (let i = 0; i < 50 && !m; i++) { await nap(100); m = /From: (.*)\nTo: (.*)\nSubject: Your quiz code: (\d{6})\n+Text: (\S+)/.exec(fs.readFileSync(top + '/service.log', 'utf8').replace(/\x1b\[\d+m/g, '')); }
    ok(m, 'the binding took it: ' + fs.readFileSync(top + '/service.log', 'utf8').slice(-600)); same([m[1], m[2], fs.readFileSync(m[4], 'utf8').includes(`is ${m[3]}.`), mails.length], ['"Griffquiz" <hello@griffquiz.com>', 'zoe@example.com', true, n], 'who it is from and for'); same(!!(await call('POST', '/api/signin', { email: 'zoe@example.com', code: m[3] }))[1].token, true, 'the code signs in');
  },
  async 'a quiz sent to a television from another connection: it gets on the call'() {
    await start(NEW); const [code, key] = make(), h = await control(code, key), PHONE = '198.51.100.4', TV = '203.0.113.7', mari = screen(code, PHONE, 1); await mari.open; mari.hello = await mari.until(m => 'frame' in m, 'first screen'); mari.send({ in: { place: mari.hello.place, on: 1 } }); mari.send({ name: 'Mari' });
    // The television waits with its letters, and somebody else's in another home has the code alone
    const w = new WebSocket(`ws://localhost:${PORT}/live/screen?r=abc123`, { headers: { 'cf-connecting-ip': TV } }), got = []; w.onmessage = e => got.push(JSON.parse(e.data)); for (let i = 0; i < 100 && !got.length; i++) await nap(50); const letters = got[0]?.screen; ok(letters, 'the letters'); let tv = await telly(code); same(tv.call.error, 'name', 'before it was sent there'); tv.close();
    const r = await fetch(API + '/api/screen', { method: 'POST', headers: { 'cf-connecting-ip': PHONE }, body: JSON.stringify({ code: letters, quiz: code, by: 'Mari' }) }); same(await r.json(), { ok: true, room: 'abc123' }, 'what the phone is told'); await nap(300); same(got.at(-1).show, code, 'the television is told which quiz'); tv = await telly(code); same(tv.call.ok, true, 'and it is on the call');
    const other = screen(code, '192.0.2.9', 1); await other.open; other.hello = await other.until(m => 'frame' in m, 'first screen'); other.send({ in: { place: other.hello.place, on: 1, tv: 1 } }); same((await other.ask('join', { name: 'TV', tv: true })).error, 'name', 'and no other'); for (const x of [h, mari, tv, other, w]) x.close();
  },
  async 'a quiz sent to a television elsewhere while the version changes: it waits for a yes at worst, and never gets on unasked'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    // knows: whether the version before keeps for a television what this one does
    const knows = /\bisSum\b/.test(fs.readFileSync(OLD, 'utf8'));
    const PHONE = '198.51.100.4', TV = '203.0.113.7', letters_ = async () => { const w = new WebSocket(`ws://localhost:${PORT}/live/screen?r=abc123`, { headers: { 'cf-connecting-ip': TV } }), got = []; w.onmessage = e => got.push(JSON.parse(e.data)); for (let i = 0; i < 100 && !got.length; i++) await nap(50); return got[0]?.screen; }, sends = async (code, by) => (await fetch(API + '/api/screen', { method: 'POST', headers: { 'cf-connecting-ip': PHONE }, body: JSON.stringify({ code: await letters_(), quiz: code, by }) }).then(r => r.json())).ok, comes = async code => { const m = screen(code, PHONE, 1); await m.open; m.hello = await m.until(m => 'frame' in m, 'first screen'); m.send({ in: { place: m.hello.place, on: 1 } }); m.send({ name: 'Mari' }); await nap(100); const tv = await telly(code), o = tv.call.ok || tv.call.error; tv.close(); m.close(); return o; };
    await start(OLD); const [one] = make(), [two] = make(), [three] = make(); same([await sends(one, 'Mari'), await comes(two)], [true, 'name'], 'with the version before'); await start(NEW); same([await comes(one), await comes(two)], [true, 'name'], 'one that was sent there before is known after, and no other'); same([await sends(three, 'Mari'), await comes(three)], [true, true], 'and so is one that is sent after'); const [four] = make(); same(await sends(four, 'Mari'), true, 'sent, and the version before is put back until the television comes'); await start(OLD); same([await comes(four), await comes(three)], [knows || 'name', true], 'it waits for a yes, or is known where that version knows it as well, and one that had come already doesn’t wait'); await start(NEW); same(await comes(four), true, 'and is known when the new one is there again');
  },
  async 'what the owner turns off: a quiz under way hears of it at once'() {
    // The service with an owner's key that is only for this test
    const own = top + '/own.js', sum = createHash('sha256').update('owner:for-this-test').digest('hex'); fs.writeFileSync(own, fs.readFileSync(NEW, 'utf8').replace(/const OWNER = '[0-9a-f]{64}'/, `const OWNER = '${sum}'`)); await start(own); const off = async b => (await call(b ? 'POST' : 'GET', '/api/owner/off', b, 'for-this-test'))[1];
    const [code, key] = make(), h = await control(code, key), p = await player(code, { n: 'Reds' }), two = make()[0], q = await player(two, { n: 'Blues' }); same((await p.ask('join', { name: 'Reds' })).ok, true, 'on the call'); p.send({ chat: { t: 'hello', to: 'all' } }); await h.until(m => m.chat?.t === 'hello', 'a message'); same((await call('GET', '/api/owner/off'))[0], 403, 'somebody else');
    let n = p.log.length, k = q.log.length; const at = Date.now(), o = await off({ cams: true, chat: true }), ms = Date.now() - at; ok(o.cams > 0 && o.chat > 0 && o.pics === null && o.waiting === 0, 'the answer: ' + JSON.stringify(o)); await p.until(m => m.off?.cams && m.off.chat, 'the player is told', 2000, n); await q.until(m => m.off?.cams, 'and in another quiz', 2000, k); await p.until(m => m.typed === false, 'no messages', 2000, n); ok(ms < 4000, `it took ${ms} ms`); n = p.log.length; p.send({ chat: { t: 'after', to: 'all' } }); await p.until(m => m.nochat === 'off', 'a message is refused', 3000, n); await p.ask('join', { name: 'Reds' }).then(o => same([o.error, o.why], ['off', 'owner'], 'joining the call'));
    await start(own); same((await off()).cams, o.cams, 'the service starts again: it is still off'); const late = await player2(code); same(late.hello.off, { cams: 1, chat: 1 }, 'and a page that opens is told'); n = late.log.length; await off({ cams: false, chat: false }); await late.until(m => m.off && !m.off.cams, 'on again', 2000, n); for (const x of [h, p, q, late]) x.close();
  },
  async 'a restart in the middle of a question: nothing is lost or let out'() {
    await start(NEW); const [code, key] = make({ rounds: [R('rnd00001', 'One', [{ ...Q('Draw', 'a cat'), y: 'draw', x: {} }, { ...Q('Draw', 'a dog'), y: 'draw', x: {} }])] }); let h = await control(code, key), p = await player(code, { n: 'Reds' }), b = await player(code, { n: 'Blues' }); const jpg = Buffer.concat([Buffer.from([255, 216, 255, 192, 0, 10, 8, 1, 0, 1, 0, 3, 0, 0, 255, 218, 0, 5, 1, 2, 3]), Buffer.alloc(300, 7)]), big = 'M1,2'.repeat(2500), d = { y: 'draw', d: { say: 'this' } };
    h.send({ ops: [[['who'], 'main'], [['order'], [p.team.id, b.team.id]], [['tn', p.team.id], 'Reds'], [['tn', b.team.id], 'Blues'], [['stage'], 2], [['auto'], { on: true, next: 5 }]], frame: frame('Q', { rid: 'rnd00001', act: { team: p.team.id }, open: [{ id: 'rnd00001', k: 1, only: 0, d: [d] }] }) }); await p.until(m => m.frame?.t === 'Q', 'screen');
    h.send({ secret: { to: p.team.id, h: 'Draw', t: 'WHISPER' } }); h.send({ buzzer: { on: true, id: 'z' } }); await b.until(m => m.buzzer, 'buzzer'); b.send({ buzz: 1 }); await h.until(m => m.buzz, 'a press'); p.send({ ans: { r: 'rnd00001', q: 0, t: big } }); await p.until(m => m.kept, 'kept'); p.send({ name: 'Ann' }); p.send({ chat: { t: 'only us', to: 'team' } }); await p.until(m => m.chat, 'a message'); p.send({ up: { type: 'image/jpeg', size: jpg.length } }); const { up } = await p.until(m => m.up, 'an address'), at = (await h.until(m => m.ans, 'the answer')).ans.at;
    await start(NEW); same(await (await fetch(up.url.split('?')[0], { method: 'PUT', headers: { authorization: 'Bearer ' + up.token }, body: jpg })).json(), { id: up.id }, 'an address given before the restart'); same((await fetch(`${API}/m/${code}/${up.id}`)).status, 200, 'the picture');
    h = await control(code, key); same([h.hello.answers[p.team.id].rnd00001[0] === big, h.hello.times[p.team.id].rnd00001[0], (await h.until(m => m.buzz, 'the press')).buzz.id, h.hello.sync.stage, h.hello.sync.auto], [true, at, b.team.id, 2, { on: true, next: 5 }], 'the control page'); b = await player(code, { id: b.team.id, n: 'Blues' }); same([(await b.until(m => m.buzz, 'the press')).buzz.id, b.hello.frame.open[0].d], [b.team.id, [d]], 'a player’s first screen'); p = await player(code, { id: p.team.id, n: 'Reds' }); same((await p.until(m => m.secret, 'the secret')).secret.t, 'WHISPER', 'the secret'); await p.until(m => m.chats?.[0].t === 'only us', 'the team’s message'); await nap(50); ok(!/WHISPER|only us/.test(JSON.stringify([b.log, h.log])), 'another team’s words');
    b.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); ok((await h.until(m => m.ans?.team === b.team.id, 'an answer after the restart')).ans.at >= at, 'timed from when the question first opened'); h.send({ clear: true }); await p.until(m => m.cleared, 'cleared'); same((await fetch(`${API}/m/${code}/${up.id}`)).status, 404, 'the picture after clearing'); h.close(); p.close(); b.close();
  },
  async 'links that stay open while an object changes version: nobody notices, and nobody is taken for someone else'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    const before = (await parts(OLD)).Quiz, after = (await parts(NEW)).Quiz, store = new Map(), l = [0, 1, 2, 3].map(link), [h, a, b, c] = l; let q = object(before, store, l); const key = await q.create(structuredClone(quiz)), send = (w, m) => q.webSocketMessage(w, JSON.stringify(m)), open = [{ id: 'rnd00001', k: 1, o: [['x', 'y', 'A1']] }];
    l.forEach((w, i) => w.serializeAttachment({ at: Date.now() + i })); await send(h, { key }); for (const [w, n] of [[a, 'Reds'], [b, 'Blues'], [c, 'Blues']]) await send(w, { join: { n } }); { const x = b.got.filter(m => m.wants?.length).at(-1); if (x) await send(b, { wants: { yes: x.wants[0].id } }); } const [reds, blues] = [a, b].map(w => w.got.find(m => m.team).team.id);
    await send(h, { n: 1, ops: [[['who'], 'main'], [['order'], [reds, blues]], [['tn', reds], 'Reds'], [['tn', blues], 'Blues'], [['pos'], 'rrnd00001']], frame: frame('Q1', { rid: 'rnd00001', open }) }); await send(a, { ans: { r: 'rnd00001', q: 0, t: 'x' } });
    // The same links, with nothing said by any page, in an object of the new version
    q = object(after, store, l); await send(b, { ans: { r: 'rnd00001', q: 0, t: 'y' } }); same([h.got.at(-1).ans?.t, c.got.at(-1).ans?.t, b.got.at(-1).kept?.t], ['y', 'y', 'y'], 'an answer'); await send(h, { n: 2, ops: [[['i'], 1]], frame: frame('Q2', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 2, o: [['x', 'y', 'A1'], null] }] }) }); same([h.got.at(-1), c.got.at(-1).frame?.t], [{ got: 2 }, 'Q2'], 'the next question');
    await send(a, { ans: { r: 'rnd00001', q: 1, t: 'z' } }); ok(h.got.find(m => m.ans?.t === 'z').ans.at >= 0, 'its time'); await send(h, { here: true }); const { here, people } = h.got.at(-1); same(here.map(x => x.k), ['t:' + reds, 't:' + blues], 'who can be asked to run a round'); same(new Set(people.map(p => p.id)).size, 3, 'devices, each with a place');
    await send(h, { sides: [{ n: 'Greens', who: [people[2].id] }] }); same([a, b, c].map(w => w.got.filter(m => m.side).length), [0, 0, 1], 'one of them is moved'); await send(a, { react: 1 }); same(c.got.at(-1).react, { k: 1, n: 'Reds' }, 'a reaction'); await send(h, { clear: true }); ok([a, b, c].every(w => w.got.some(m => m.cleared)), 'starting again');
  },
  async 'new pages and the new Worker while a quiz is still run by the version before: nothing newer breaks what works'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    // The Worker's own part changes at once. A quiz's object that is awake may keep the old version for some minutes, without the methods the new one has
    const { default: worker } = await parts(NEW), errors = [], no = async () => { throw new TypeError('The RPC receiver does not implement the method'); }, env = { QUIZ: { idFromName: c => c, get: () => ({ fetch: async () => ({ status: 101 }), near: no, lag: no }) }, DESK: { idFromName: c => c, get: () => ({}) } }, req = new Request('https://x.example/live/ABABA'), get = req.headers.get.bind(req.headers); Object.defineProperty(req.headers, 'get', { value: k => k === 'Upgrade' ? 'websocket' : get(k) }); let later;
    same((await worker.fetch(req, env, { waitUntil: p => { later = p; } })).status, 101, 'let in'); await later.catch(e => errors.push(e)); same(errors, [], 'errors');
    await start(OLD); const [code, key] = make(), h = await control(code, key), p = await player2(code), other = await player(code, { n: 'Blues' }), d = { y: 'number', d: { u: 'km' } }; 
    p.send({ name: 'Ann', place: 'abcdefgh.abcdefghijklmnop' }); p.send({ join: { n: 'Reds' } }); const team = (await p.until(m => m.team, 'team', 26000)).team; for (const m of [{ chat: { t: 'hello', to: 'all' } }, { up: { type: 'image/jpeg', size: 9 } }, { buzz: 1 }]) p.send(m);
    for (const m of [{ buzzer: { on: true, id: 5, out: [] } }, { secret: { to: team.id, h: 'x', t: 'WHISPER' } }, { sides: [{ n: 'Greens', who: [] }] }, { unsay: 'x' }]) h.send(m); h.send({ n: 1, ops: [[['who'], 'main'], [['order'], [team.id]], [['tn', team.id], 'Reds'], [['stage'], 2], [['phase'], 'vote'], [['auto'], { on: false }]], frame: frame('Q1', { rid: 'rnd00001', ...d, open: [{ id: 'rnd00001', k: 2, only: 1, d: [null, d] }, { id: 's-rnd00001', k: 1 }] }) }); if (/got: m\.n/.test(fs.readFileSync(OLD, 'utf8'))) await h.until(m => m.got === 1, 'stored');
    await p.until(m => m.frame?.t === 'Q1', 'the screen'); await other.until(m => m.frame?.t === 'Q1', 'the other team’s screen'); p.send({ ans: { r: 'rnd00001', q: 1, t: 'mine' } }); await h.until(m => m.ans?.t === 'mine', 'an answer'); ok(!p.shut && !h.shut, 'a link was closed'); ok(!/WHISPER/.test(JSON.stringify(other.log)), 'a secret got out to another team');
    // The object takes the new version: the same pages come back with what they have
    await start(NEW); const p2 = await player2(code); if (p.hello.place) p2.send({ in: { place: p.hello.place, on: 1 } }); p2.send({ name: 'Ann' }); p2.send({ join: { id: team.id, n: 'Reds' } }); same((await p2.until(m => m.team, 'team', 26000)).mine, { rnd00001: { 1: 'mine' } }, 'the answers'); const h2 = await control(code, key); same([h2.hello.answers[team.id], h2.hello.sync.stage], [{ rnd00001: { 1: 'mine' } }, 2], 'the control page'); h2.send({ frame: frame('Q1', { rid: 'rnd00001', ...d, open: [{ id: 'rnd00001', k: 2, only: 1, d: [null, d] }] }) }); await nap(80); p2.send({ ans: { r: 'rnd00001', q: 1, t: 'again' } }); ok((await h2.until(m => m.ans?.t === 'again', 'an answer')).ans.at >= 0, 'its time');
    for (const x of [h, p, other, p2, h2]) x.close();
  },
  async 'every address of the new Worker, answered by a quiz still on the version before'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    const { Quiz: before } = await parts(OLD), { default: worker, Desk } = await parts(NEW), all = new Map(), desk = object(Desk, new Map(), []), env = { DESK: { idFromName: c => c, get: () => desk }, QUIZ: { idFromName: c => c, get: c => all.get(c) || all.set(c, remote(object(before, new Map(), []))).get(c) } };
    const key = await env.QUIZ.get('BABAB').create(structuredClone(quiz)), ask = async (method, p, body, k) => { const r = await worker.fetch(new Request('https://x.example' + p, { method, headers: k ? { authorization: 'Bearer ' + k } : {}, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }), env, { waitUntil() {} }); return [r.status, await r.json().catch(() => null)]; };
    same(await ask('GET', '/api/exists?code=BABAB'), [200, { exists: true }], 'a players’ code'); same(await ask('GET', '/api/exists?code=BABAD'), [200, { exists: false }], 'a code that isn’t a quiz');
    const [a, o] = await ask('GET', '/api/quiz?code=BABAB', undefined, key); same([a, o.quiz.rounds.length], [200, 3], 'the quiz'); same((await ask('PUT', '/api/quiz?code=BABAB', { quiz: { ...o.quiz, when: Date.now() + 1e6, any: { on: true } }, rev: o.rev }, key))[0], 200, 'saving');
    same((await ask('POST', '/api/masters?code=BABAB', { op: 'add', n: 'Sam' }, key))[1].masters.length, 1, 'adding a quizmaster');
    // Playing any time and evenings that are kept wait for the new version, and say so, if the version before hasn't got them
    const old = fs.readFileSync(OLD, 'utf8'), has = f => old.includes(`async ${f}(`);
    if (!has('anyTime')) { for (const b of [{ op: 'look' }, { op: 'start', n: 'Ann' }]) same(await ask('POST', '/api/any?code=BABAB', b), [503, { error: 'later' }], 'playing any time: ' + b.op); same(await ask('POST', '/api/any?code=BABAB', { op: 'host' }, key), [503, { error: 'later' }], 'its results'); }
    if (!has('evening')) for (const m of ['GET', 'POST', 'DELETE']) same(await ask(m, '/api/evening?code=BABAB', m === 'POST' ? { rows: [] } : undefined, key), [503, { error: 'later' }], 'an evening: ' + m);
    if (!has('evening')) same((await ask('GET', '/api/group?id=' + 'a'.repeat(20)))[0], 503, 'a group'); same((await ask('DELETE', '/api/quiz?code=BABAB', undefined, key))[0], 200, 'deleting');
  },
  async 'played any time: what people had answered before the version changed is still there, and they go on from it'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    await start(OLD); const [code, key] = make(), go = me => async (op, b = {}) => (await call('POST', '/api/any?code=' + code, { op, ...(me ? { me } : {}), ...b }))[1], host = async (b = {}) => (await call('POST', '/api/any?code=' + code, { op: 'host', ...b }, key))[1];
    if (!fs.existsSync(path.join(beside(OLD), 'any.js'))) return say.push('   skipped: the version before has nothing to play any time');
    const now = (await call('GET', '/api/quiz?code=' + code, undefined, key))[1]; same((await call('PUT', '/api/quiz?code=' + code, { quiz: { ...now.quiz, any: { on: true } }, rev: now.rev }, key))[0], 200, 'open to be played any time');
    const names = ['Ann', 'Bob', 'Cat'], all = [['rnd00001', 0, 'A1'], ['rnd00001', 1, 'A2'], ['rnd00002', 0, 'A3'], ['rnd00002', 1, 'A4'], ['rnd00003', 0, 'A5']], p = [];
    for (const n of names) { const o = await go()('start', { n }); p.push({ n, me: o.me, go: go(o.me) }); } ok(p.every(x => x.me), 'three people begin');
    const play = async (x, l, wrong = []) => { for (const [r, q, a] of l) { await x.go('next', { r, q }); same((await x.go('answer', { r, q, v: wrong.includes(a) ? 'nothing like it' : a })).mark, wrong.includes(a) ? 0 : 1, `${x.n}'s ${a}`); } };
    // Ann has done all of it, Bob is in the middle, and Cat has a question in front of her
    await play(p[0], all, ['A4']); await p[0].go('done'); await p[0].go('say', { t: 'Well done' }); await play(p[1], all.slice(0, 2), ['A2']); await p[2].go('next', { r: 'rnd00001', q: 0 });
    const plain = o => JSON.parse(JSON.stringify(o, (k, v) => ['at', 'now', 'ago', 'left', 'gone', 'secs'].includes(k) ? undefined : v) ?? 'null');
    const seen = async () => { const h = await host(), each = []; for (const x of p) { const o = await x.go('look'); each.push([o.you?.n, o.you?.locked, o.you?.done]); } return plain([h.done, h.playing, h.check, each, (await p[0].go('results')).table]); };
    const before = await seen(); same([before[0].length, before[1].length, before[4].length], [1, 2, 1], 'one has finished and two are playing'); await start(NEW); const after = await seen(); before.forEach((x, i) => same(after[i], x, ['who has finished', 'who is playing', 'what waits for the quizmaster', 'what each of them had answered', 'the table'][i]));
    await play(p[1], all.slice(2)); await p[1].go('done'); same((await p[2].go('answer', { r: 'rnd00001', q: 0, v: 'A1' })).mark, 1, 'the question that was in front of her'); await play(p[2], all.slice(1)); const d = await p[2].go('done'); same(d.results.table.map(t => [t.n, t.points]), [['Cat', 5], ['Ann', 4], ['Bob', 4]], 'the table at the end');
  },
  async 'the second way in: a new page with the version before, and a restart'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    const Real = WebSocket, kept = new Map(), no = () => {}; if (globalThis.document) document.removeEventListener ||= no; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: k => kept.delete(k) } }); globalThis.window = globalThis; globalThis.addEventListener ||= no; globalThis.removeEventListener ||= no; globalThis.document ||= { addEventListener: no, removeEventListener: no };
    (0, eval)(fs.readFileSync(path.join(HERE, '../site/link.js'), 'utf8')); const knows = /\/link\//.test(fs.readFileSync(OLD, 'utf8'));
    const page = (code, way) => { const w = QuizLink(API, code, way), s = { w, log: [], shut: null, send: m => w.send(JSON.stringify(m)) }; w.onmessage = e => { if (e.data !== 'pong') { const m = JSON.parse(e.data); s.log.push(m); welcome(m, s); } }; w.onclose = e => { s.shut = e; }; s.until = async (f, what, ms = 9000) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.shut && f === 'shut' ? s.shut : s.log.find(m => f !== 'shut' && f(m)); if (m) return m; } throw new Error('never came: ' + what); }; return s; };
    await start(OLD); const [code, key] = make(); kept.set('quiz-link', JSON.stringify({ w: 'poll', at: Date.now() })); const a = page(code); await a.until(m => 'frame' in m, 'the first screen from the version before'); if (!knows) same(a.w.way, 'web', 'a device that used requests before goes back to a WebSocket'); a.w.close();
    if (!knows) { globalThis.WebSocket = class { constructor() { throw new Error('blocked'); } }; const b = page(code); same((await b.until('shut', 'told that nothing works')).code, 1006, 'neither way'); globalThis.WebSocket = Real; }
    await start(NEW); const h = await control(code, key), l = ['stream', 'poll'].map(w => page(code, w)); h.send({ frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 1 }] }) }); for (const p of l) { await p.until(m => m.frame?.t === 'Q1', 'screen'); p.send({ join: { n: 'Reds' } }); await p.until(m => m.team, 'team', 26000); } l[0].send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await l[1].until(m => m.ans?.t === 'x', 'the answer on the other device');
    await start(NEW); for (const p of l) { await p.until('shut', 'told that the link has gone', 30000); same(p.shut.code, 1006, 'why'); } const c = page(code, 'poll'); same((await c.until(m => 'frame' in m, 'the screen')).frame.t, 'Q1', 'after the restart'); c.send({ in: { place: l[1].log.find(m => m.place).place, on: 1 } }); c.send({ join: { n: 'Reds' } }); same((await c.until(m => m.team, 'team', 26000)).mine, { rnd00001: { 0: 'x' } }, 'the answers'); c.w.close();
  },
  async 'how far away a screen is: measured by the network, not said by the page'() {
    const text = fs.readFileSync(NEW, 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${new URL(`../worker/${n}.js`, import.meta.url)}'`).replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject {}'), { default: worker } = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64')); let said = null, link = '', later; const slowly = async () => { await nap(30); };
    const env = { QUIZ: { idFromName: c => c, get: () => ({ fetch: async r => { link = r.headers.get('x-link'); return { status: 101 }; }, near: slowly, lag: async (l, ms) => { said = [l, ms]; } }) }, DESK: { idFromName: c => c, get: () => ({}) } }, req = new Request('https://x.example/live/ABABA', { headers: { 'x-link': 'forged' } }); const get = req.headers.get.bind(req.headers); Object.defineProperty(req.headers, 'get', { value: k => k === 'Upgrade' ? 'websocket' : get(k) }); req.cf = { clientTcpRtt: 70 };
    same((await worker.fetch(req, env, { waitUntil: p => { later = p; } })).status, 101, 'let in'); await later; ok(link !== 'forged' && link.length === 12 && said[0] === link, 'which screen: ' + [link, said]); ok(said[1] >= 98 && said[1] < 200, 'how far: ' + said[1]);
  },
  async 'one home: ten people can sign in, twice each, and look up the quiz'() {
    if (!run || !OLD) await start(NEW);
    // They are known already: somebody has asked each of them to write a round. Of new ones there are five a day from one home
    const [c, key] = make(); for (let k = 0; k < 10; k++) await call('POST', '/api/masters?code=' + c, { op: 'add', n: 'P' + k, email: `p${k}@example.com` }, key);
    const l = []; for (let k = 0; k < 20; k++) l.push((await call('POST', '/api/signin', { email: `p${k % 10}@example.com` }))[0]); same(l.filter(s => s !== 200).length, 0, 'codes refused');
    const e = await Promise.all(Array.from({ length: 30 }, () => call('GET', '/api/exists?code=BABAB'))); same(e.filter(([s]) => s !== 200).length, 0, 'look-ups refused');
  },
  async 'clean-up: only what has run out goes, and a quizmaster’s own link keeps their quizzes'() {
    const text = fs.readFileSync(NEW, 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${new URL(`../worker/${n}.js`, import.meta.url)}'`).replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'), { Desk } = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'));
    const now = Date.now(), hour = Math.floor(now / 36e5), m = new Map(Object.entries({ password: 1, 'quiz:ABABA': {}, 'user:a@b.c': {}, 'user:link:ABABA:sam123': { quizzes: [1] }, 'user:link:abcdefghijkl': {}, 'user:link:livelivelive': {}, 'user:link:waitwaitwait': {}, 'in:1': { email: 'link:livelivelive', until: now + 1e6 }, 'in:2': { email: 'link:ABABA:sam123', until: now - 1 },
      'inv:1': { who: 'link:waitwaitwait', left: 2, until: now + 1e6 }, 'inv:2': { who: 'x', left: 0, until: now + 1e6 }, 'try:1': { at: now - 1e6, n: 1 }, 'try:2': { at: now, n: 1 }, 'n:1': { hour: hour - 1, n: 1 }, 'n:2': { hour, n: 1 }, 'mail:1': { until: now - 1 }, 'mail:2': { until: now + 1e5 } })); let alarm = 0;
    await new Desk({ storage: { async list({ prefix }) { return new Map([...m].filter(([k]) => k.startsWith(prefix))); }, async get(k) { return Array.isArray(k) ? new Map(k.filter(x => m.has(x)).map(x => [x, m.get(x)])) : m.get(k); }, async put(l) { for (const [k, v] of Object.entries(l)) m.set(k, v); }, async delete(k) { for (const x of [k].flat()) m.delete(x); }, async getAlarm() { return null; }, async setAlarm(t) { alarm = t; } } }, { QUIZ: { idFromName: n => n, get: () => ({ begins: async () => {} }) } }).alarm();
    same([...m.keys()], ['password', 'quiz:ABABA', 'user:a@b.c', 'user:link:ABABA:sam123', 'user:link:livelivelive', 'user:link:waitwaitwait', 'in:1', 'inv:1', 'try:2', 'n:2', 'mail:2'], 'what is left'); ok(alarm > now + 8e7, 'the next clean-up');
  },
  async 'cameras: what is sent out is counted, new calls and pictures stop near the end of the month’s share, then all of it, and the quiz goes on'() {
    const vars = fs.readFileSync(dir + '/.dev.vars', 'utf8'), set = async gb => { fs.writeFileSync(dir + '/.dev.vars', vars + (gb ? `VIDEO_GB=${gb}\n` : '')); await start(NEW); }; await set(.0012);
    try {
      const [code, key] = make(), l = [await player(code, { n: 'Ann' }), await player(code, { n: 'Bob' })], heard = (s, f, what, ms) => s.until(m => m.rtc && f(m.rtc), what, ms); const others = [];
      for (const s of l) { others.push((await s.ask('join', { name: s.team.n })).id); await s.ask('push', { sdp: 'mine', tracks: [{ mid: '0', k: 'a' }, { mid: '1', k: 'v' }] }); await s.ask('live', { lay: true }); await s.ask('subscribe'); }
      const pull = (s, i) => s.ask('pull', { want: [{ id: others[1 - i], k: 'a' }, { id: others[1 - i], k: 'v', rid: 'a' }] }); for (const [i, s] of l.entries()) same((await pull(s, i)).tracks.length, 2, 'what each is given at first');
      // Two people who see and hear each other: 2 × 432 × 1.25 kbit/s, or 135 kB a second. 960 kB is the first line, and 1,080 kB the second
      const from = Date.now(); let dry = null; while (!dry && Date.now() - from < 30000) { await nap(400); await l[0].ask('live', { lay: true }); dry = l[0].log.find(m => m.rtc?.dry); } ok(dry, 'pictures never stopped'); const took = Date.now() - from; ok(took > 4000 && took < 14000, `pictures stopped after ${took} ms`); ok(!dry.rtc.people.some(p => p.live.includes('v') || p.cam) && dry.rtc.people.every(p => p.live.includes('a')), 'voices alone: ' + JSON.stringify(dry.rtc.people));
      same((await l[0].ask('pull', { want: [{ id: others[1], k: 'v', rid: 'a' }] })).tracks, [], 'a picture that is asked for all the same'); const [other] = make(), c = await player(other, { n: 'Cy' }), no = await c.ask('join', { name: 'Cy' }); same([no.error, no.why], ['off', 'month'], 'a new call in another quiz'); const d = await player(code, { n: 'Dot' }); ok((await d.ask('join', { name: 'Dot' })).ok, 'someone new on a call that is going');
      asked.length = 0; const then = Date.now(); let moved = null; while (!moved && Date.now() - then < 40000) { await nap(400); await l[0].ask('live', { lay: true }).catch(() => {}); moved = l[1].log.find(m => m.rtc?.moved); } ok(moved, 'the call never ended'); ok(asked.some(x => x.m === 'PUT' && /tracks\/close$/.test(x.p) && x.b.force), 'what they were receiving is closed by the service'); same((await l[1].ask('join', { name: 'Bob' })).why, 'month', 'back on the call');
      const h = await control(code, key); h.send({ frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 1 }] }) }); await l[1].until(m => m.frame?.t === 'Q1', 'the quiz goes on'); l[1].send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await l[1].until(m => m.kept?.t === 'x', 'and takes answers');
    } finally { await set(0); }
  },
  async 'the call: each request to the video service has its documented form'() {
    if (!run) await start(NEW); const [code] = make(), a = await player(code, { n: 'Ann' }), b = await player(code, { n: 'Bob' }), j = await a.ask('join', { name: 'Ann' }); await b.ask('join', { name: 'Bob' }); asked.length = 0;
    same((await a.ask('push', { sdp: 'mine', tracks: [{ mid: '0', k: 'a' }, { mid: '1', k: 'v' }] })).sdp, 'answer', 'answer'); await a.ask('live', { lay: true }); await b.ask('subscribe');
    const got = await b.ask('pull', { want: [{ id: j.id, k: 'a' }, { id: j.id, k: 'v', rid: 'a' }] }); same([got.sdp, got.tracks.map(t => t.mid)], ['offer', ['0', '1']], 'what was pulled'); await b.ask('answer', { sdp: 'reply' }); await b.ask('layer', { mids: ['1'], rid: 'b' }); await b.ask('close', { mids: ['1'] });
    const [s1, s2] = asked.filter(r => /tracks\/new|renegotiate/.test(r.p)).map(r => r.p.split('/')[4]), sim = r => ({ preferredRid: r, priorityOrdering: 'asciibetical', ridNotAvailable: 'asciibetical' });
    same(asked.map(r => [r.m, r.p, r.b]), [['POST', '/apps/app/sessions/new', null], ['POST', `/apps/app/sessions/${s1}/tracks/new`, { sessionDescription: { type: 'offer', sdp: 'mine' }, tracks: [{ location: 'local', mid: '0', trackName: 'a' }, { location: 'local', mid: '1', trackName: 'v' }] }], ['POST', '/apps/app/sessions/new', null],
      ['POST', `/apps/app/sessions/${s2}/tracks/new`, { tracks: [{ location: 'remote', sessionId: s1, trackName: 'a' }, { location: 'remote', sessionId: s1, trackName: 'v', simulcast: sim('a') }] }], ['PUT', `/apps/app/sessions/${s2}/renegotiate`, { sessionDescription: { type: 'answer', sdp: 'reply' } }], ['PUT', `/apps/app/sessions/${s2}/tracks/update`, { tracks: [{ mid: '1', simulcast: sim('b') }] }], ['PUT', `/apps/app/sessions/${s2}/tracks/close`, { force: true, tracks: [{ mid: '1' }] }]], 'requests');
    ok(asked.every(r => r.auth === 'Bearer secret'), 'the secret');
    // One of two tracks can't be given
    odd = [{ requiresImmediateRenegotiation: true, sessionDescription: { type: 'offer', sdp: 'offer' }, tracks: [{ sessionId: s1, trackName: 'a', mid: '4' }, { sessionId: s1, trackName: 'v', errorCode: 'empty_track_error' }] }];
    same((await b.ask('pull', { want: [{ id: j.id, k: 'a' }, { id: j.id, k: 'v' }] })).tracks.map(t => t.mid), ['4', null], 'one that failed'); a.close(); b.close();
  },
  async 'the call: sending started twice keeps the newest connection, whichever is ready first'() {
    if (!run) await start(NEW); const [code] = make(), a = await player(code, { n: 'Ann' }), b = await player(code, { n: 'Bob' }), j = await a.ask('join', { name: 'Ann' }); await b.ask('join', { name: 'Bob' }); await b.ask('subscribe'); asked.length = 0; slow = [900];
    const first = a.ask('push', { sdp: 'old', tracks: [{ mid: '0', k: 'a' }] }); await nap(100); await a.ask('push', { sdp: 'new', tracks: [{ mid: '0', k: 'a' }] }); await a.ask('live'); ok((await first).error, 'the first is refused'); const s = asked.find(r => r.b?.sessionDescription?.sdp === 'new').p.split('/')[4];
    await b.ask('pull', { want: [{ id: j.id, k: 'a' }] }); same(asked.at(-1).b.tracks[0]?.sessionId, s, 'the connection others are given'); a.close(); b.close();
  },
  async 'team talk: a team’s voices are given only to that team, and taken away from someone who leaves it'() {
    if (!run) await start(NEW); const [code, key] = make({ talk: { team: true } }), h = await control(code, key), names = ['Reds', 'Reds', 'Blues'], l = []; h.send({ ops: [[['who'], 'main']] }); for (const n of names) l.push(await player(code, { n })); const none = await player2(code), [r1, r2, b] = l, all = [...l, none, h], id = new Map();
    for (const x of all) { const j = await x.ask('join', { name: 'x' }); id.set(x, j.id); ok(j.ready, 'told that team talk is used'); await x.ask('push', { sdp: 'o', tracks: [{ mid: '0', k: 'a' }, { mid: '1', k: 'v' }, ...(x === b ? [] : [{ mid: '2', k: 't' }])] }); await x.ask('live', { lay: false }); await x.ask('subscribe'); }
    const pull = async (x, y, k = 't') => (await x.ask('pull', { want: [{ id: id.get(y), k }] })).tracks[0]?.mid ?? null; ok(await pull(r1, r2) !== null, 'a team’s own voice'); same([await pull(b, r1), await pull(none, r1), await pull(h, r1), await pull(r1, h), await pull(none, h)], [null, null, null, null, null], 'voices of another team, or the quizmaster’s while with nobody');
    // Blues hasn't a team voice yet: it's added to the connection it has
    same([await pull(r1, b, 'a') !== null, (await h.ask('talk', { team: true })).ok], [true, true], 'before'); await nap(100); same([await pull(r1, b, 'a'), await pull(r1, h, 'a') !== null], [null, true], 'someone without a team voice, and the quizmaster'); asked.length = 0; await b.ask('push', { more: true, sdp: 'more', tracks: [{ mid: '2', k: 't' }] }); same(asked.map(r => [r.m, r.b.tracks[0].trackName, r.b.sessionDescription.sdp, /new$/.test(r.p)]), [['POST', 't', 'more', true]], 'the request'); await b.ask('live', { lay: false }); await nap(100); ok(b.log.filter(m => m.rtc?.people).at(-1).rtc.people.find(p => p.id === id.get(b)).live === 'avt', 'the voice is there'); ok(await pull(r1, b, 'a') !== null, 'and the other one can be given');
    // The quizmaster goes to the Reds, and then to the Blues
    await h.ask('talk', { visit: r1.team.id }); await nap(100); ok(await pull(h, r1) !== null && await pull(r1, h) !== null && await pull(b, h) === null, 'with the Reds'); asked.length = 0; await h.ask('talk', { visit: b.team.id }); await nap(250); same(asked.filter(r => /close$/.test(r.p) && r.b.force).length, 2, 'both sides taken away'); ok(await pull(h, r1) === null && await pull(b, h) !== null, 'with the Blues'); await h.ask('talk', { visit: '' });
    // One of the Reds becomes a Blue. The first try at taking the voice away fails
    await nap(150); asked.length = 0; odd = [{ errorCode: 'busy' }]; h.send({ sides: [{ id: b.team.id, n: 'Blues', who: ['c:' + id.get(r2), 't:' + b.team.id] }] }); await r2.until(m => m.side?.id === b.team.id, 'being moved'); await nap(2400); const closed = asked.filter(r => /close$/.test(r.p)); ok(closed.length >= 1 && closed.length <= 3, 'taken away: ' + closed.length); same([await pull(r1, r2), await pull(b, r2) !== null], [null, true], 'afterwards'); for (const x of all) x.close();
  }
};
const only = process.argv[2] || '';let n = 0;
for (const [name, f] of Object.entries(TESTS)) {
  if (!name.includes(only)) continue; n++; const was = failed; say.length = 0;
  try { await f(); } catch (e) { failed++; say.push('   FAILED: ' + e.message); }
  console.log((failed > was ? 'NO  ' : 'ok  ') + name); for (const l of say) console.log(l);
}
await stop(); console.log(failed ? `${failed} failed` : `All ${n} passed`); process.exit(failed ? 1 : 0);
