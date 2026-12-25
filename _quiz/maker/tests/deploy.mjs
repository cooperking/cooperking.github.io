// Tests putting this version of the service in place of the one before, and its requests to the video service, on a copy started and stopped here.
// One command: QUIZ_OLD=worker-before.js node maker/tests/deploy.mjs [part of a test's name]
// QUIZ_KIT: the folder with kit.py and wm/ (the one above maker/ if not given). QUIZ_OLD: the version before; without it only the video requests are tested
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = process.env.QUIZ_KIT || path.resolve(HERE, '../..'), NEW = path.join(HERE, '../worker/worker.js'), OLD = process.env.QUIZ_OLD, PORT = 8391, API = `http://localhost:${PORT}`;
const nap = ms => new Promise(r => setTimeout(r, ms));
const say = [];let failed = 0;
const ok = (v, t) => { if (!v) { failed++; say.push('   FAILED: ' + t); } };
const same = (a, b, t) => ok(JSON.stringify(a) === JSON.stringify(b), `${t}: ${JSON.stringify(a)} should be ${JSON.stringify(b)}`);

// ---- Stand-ins for the video service and the mailer. asked: every request. slow: how long the next answers take. odd: answers in place of the usual ones
const asked = [], mails = [];let count = 0, slow = [], odd = [];
const side = http.createServer(async (q, a) => {
  let t = ''; for await (const c of q) t += c; const b = t ? JSON.parse(t) : null, answer = (o, s = 200) => { a.writeHead(s, { 'content-type': 'application/json' }); a.end(JSON.stringify(o)); };
  if (q.url === '/mail') { mails.push(b); return answer({ ok: true }); }
  asked.push({ m: q.method, p: q.url, b, auth: q.headers.authorization, type: q.headers['content-type'] }); const wait = slow.shift(); if (wait) await nap(wait); const o = odd.shift(); if (o) return answer(o);
  if (/sessions\/new$/.test(q.url)) return answer({ sessionId: 's' + ++count });
  if (/tracks\/new$/.test(q.url)) return b.tracks[0].location === 'local' ? answer({ requiresImmediateRenegotiation: false, sessionDescription: { type: 'answer', sdp: 'answer' }, tracks: b.tracks }) : answer({ requiresImmediateRenegotiation: true, sessionDescription: { type: 'offer', sdp: 'offer' }, tracks: b.tracks.map((x, i) => ({ sessionId: x.sessionId, trackName: x.trackName, mid: String(i) })) });
  answer({ tracks: b.tracks });
}).listen(0);
await new Promise(r => side.once('listening', r));

// ---- The service itself, with storage of its own
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-deploy-'));let run = null;
fs.copyFileSync(path.join(HERE, '../worker/wrangler.toml'), dir + '/wrangler.toml'); fs.symlinkSync(fs.realpathSync(KIT + '/wm/node_modules'), dir + '/node_modules');
fs.writeFileSync(dir + '/.dev.vars', `REALTIME_APP_ID=app\nREALTIME_APP_SECRET=secret\nREALTIME_BASE=http://localhost:${side.address().port}\nMAILER_URL=http://localhost:${side.address().port}/mail\nMAILER_KEY=x\n`);
const stop = async () => { if (!run) return; const p = run; run = null; await new Promise(r => { p.once('exit', r); process.kill(-p.pid, 'SIGTERM'); }); await nap(500); };
async function start(file) {
  await stop(); fs.copyFileSync(file, dir + '/worker.js');
  run = spawn(dir + '/node_modules/.bin/wrangler', ['dev', '--port', String(PORT), '--inspector-port', '9491', '--local'], { cwd: dir, detached: true, stdio: 'ignore', env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
  for (let n = 0; n < 200; n++) { await nap(200); if (await fetch(API).then(r => r.ok, () => false)) return; } throw new Error('the service didn’t start');
}
process.on('exit', () => { try { if (run) process.kill(-run.pid, 'SIGKILL'); } catch {} fs.rmSync(dir, { recursive: true, force: true }); });

async function call(method, p, body, key) {
  const r = await fetch(API + p, { method, headers: key ? { authorization: 'Bearer ' + key } : {}, body: body === undefined ? undefined : JSON.stringify(body) }); return [r.status, await r.json().catch(() => null)];
}
const Q = (t, a, o) => ({ t, a, n: '', p: 1, ...(o ? { o: [...o, a] } : {}) }), R = (id, name, q, more = {}) => ({ id, name, c: 0, art: 0, show: 'each', ask: '', late: false, eg: [], q, bonus: null, ...more });
const quiz = { v: 1, title: 'Test', theme: 'party', me: 'Alex', answers: 'phones', cams: true, after: 2, intro: { on: false }, interval: { on: false }, prank: { on: false }, win: { on: false }, rounds: [R('rnd00001', 'One', [Q('Q1', 'A1', ['x', 'y']), Q('Q2', 'A2')]), R('rnd00002', 'Two', [Q('Q3', 'A3', ['o1', 'z']), Q('Q4', 'A4')]), R('rnd00003', 'Three', [Q('Q5', 'A5')])] };
const make = () => JSON.parse(execFileSync('python3', ['-c', 'import sys,json\nsys.path.insert(0,sys.argv[1])\nimport kit\nkit.API=sys.argv[3]\nprint(json.dumps(kit.newquiz(**json.loads(sys.argv[2]))))', KIT, JSON.stringify(quiz), API], { encoding: 'utf8' }).trim().split('\n').at(-1));
function screen(code) {
  const w = new WebSocket(`ws://localhost:${PORT}/live/${code}`), s = { w, log: [], shut: false, send: m => w.send(JSON.stringify(m)), close: () => w.close() };
  w.onmessage = e => { if (e.data !== 'pong') s.log.push(JSON.parse(e.data)); }; w.onclose = () => { s.shut = true; };
  s.open = new Promise((y, n) => { w.onopen = y; w.onerror = () => n(new Error('link refused')); });
  s.until = async (f, what, ms = 5000, from = 0) => { for (const end = Date.now() + ms; Date.now() < end; await nap(5)) { const m = s.log.slice(from).find(f); if (m) return m; } throw new Error('never came: ' + what); };
  let n = 0; s.ask = async (op, x = {}) => { const k = 1000 + ++n; s.send({ rtc: { n: k, op, ...x } }); return (await s.until(m => m.rtc?.re === k, op, 9000)).rtc; };
  return s;
}
const control = async (code, key) => { const s = screen(code); await s.open; s.send({ key }); s.hello = await s.until(m => m.host, 'control page let in'); return s; };
const player = async (code, team) => { const s = screen(code); await s.open; s.hello = await s.until(m => 'frame' in m, 'first screen'); const n = s.log.length; s.send({ join: team }); const m = await s.until(m => m.team, 'team', 5000, n); s.team = m.team; s.mine = m.mine; return s; };
const frame = (t, o = {}) => ({ v: 1, k: 'q', title: 'Test', theme: 'party', t, i: 0, open: [], ...o });
const code6 = () => /\d{6}/.exec(mails.at(-1).subject)[0], link = t => /#in=([a-z0-9]{40})/.exec(t)[1];

const TESTS = {
  async 'in the middle of a quiz: everything stored by the version before still works'() {
    if (!OLD) return say.push('   skipped: QUIZ_OLD isn’t given');
    await start(OLD);
    const [code, key] = make(), page = 'https://cooperking.github.io/quizzes/quizmasters.html', accounts = (await call('POST', '/api/signin', { email: 'x' }))[1]?.error === 'email';
    await call('POST', '/api/masters?code=' + code, { op: 'add', n: 'Sam', ...(accounts ? { email: 'sam@example.com', page } : {}) }, key); const sam = (await call('GET', '/api/quiz?code=' + code, undefined, key))[1].masters[0]; await call('POST', '/api/masters?code=' + code, { op: 'give', round: 'rnd00002', to: sam.id }, key);
    const media = (await (await fetch(`${API}/api/media?code=${code}`, { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'image/png' }, body: 'picture' })).json()).id;
    let token, invite, given, own, pending;
    if (accounts) {
      invite = link(mails.at(-1).text); await call('POST', '/api/signin', { email: 'alex@example.com' }); token = (await call('POST', '/api/signin', { email: 'alex@example.com', code: code6() }))[1].token;
      await call('POST', '/api/me', { add: [{ code, key }] }, token); given = (await call('POST', '/api/invite', { page }, token))[1].link; own = (await call('POST', '/api/signin', { quiz: code, key: sam.key }))[1].token;
      await call('POST', '/api/signin', { email: 'late@example.com' }); pending = code6();
    }
    let h = await control(code, key), s = await control(code, sam.key), p = await player(code, { n: 'Reds' });
    h.send({ ops: [[['order'], [p.team.id]], [['tn', p.team.id], 'Reds'], [['who'], 'main'], [['pos'], 'rrnd00001'], [['i'], 1]], frame: frame('Q1', { rid: 'rnd00001', open: [{ id: 'rnd00001', k: 1, o: [['x', 'y', 'A1']] }] }) }); await p.until(m => m.frame?.t === 'Q1', 'screen');
    p.send({ ans: { r: 'rnd00001', q: 0, t: 'x' } }); await nap(100); h.send({ ops: [[['who'], sam.id], [['pos'], 'rrnd00002']], frame: frame('over', { k: 'card' }) }); await nap(80); s.send({ frame: frame('Q3', { rid: 'rnd00002', open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 1 }] }) }); await p.until(m => m.frame?.t === 'Q3', 'Sam’s screen');
    const j = await p.ask('join', { name: 'Reds' }); await p.ask('me', { mic: true, cam: true, name: 'Reds' }).catch(() => {}); await h.ask('talk', { held: j.id, on: true });

    await start(NEW); for (const x of [h, s, p]) ok(x.shut || x.w.readyState > 1, 'a link outlived the service');
    // Pages come back in any order, the way the version before joined the call
    p = await player(code, { id: p.team.id, n: 'Reds' }); same(p.hello.frame.t, 'Q3', 'the screen'); same(p.mine, { rnd00001: { 0: 'x' } }, 'the team’s answers'); const j2 = await p.ask('join', { name: 'Reds', token: j.token, tv: false }); same([j2.id, j2.token], [j.id, j.token], 'the same place on the call');
    ok((await p.until(m => m.rtc?.people, 'who is on the call')).rtc.talk.held.includes(j2.id), 'still muted'); p.send({ ans: { r: 'rnd00002', q: 0, t: 'o1' } }); await p.until(m => m.kept?.t === 'o1', 'an answer stored');
    s = await control(code, sam.key); same(s.hello.answers[p.team.id], { rnd00002: { 0: 'o1' } }, 'Sam’s answers'); same(s.hello.sync.who, sam.id, 'whose turn'); s.send({ ops: [[['i'], 1]], frame: frame('Q4', { rid: 'rnd00002', open: [{ id: 'rnd00001', k: 2 }, { id: 'rnd00002', k: 2 }] }) }); const f = (await p.until(m => m.frame?.t === 'Q4', 'the next question')).frame; if (accounts) same(f.open[0].o?.[0], ['x', 'y', 'A1'], 'options of the round before');
    h = await control(code, key); same(h.hello.answers[p.team.id], { rnd00001: { 0: 'x' } }, 'the main quizmaster’s answers');
    const [a, q] = await call('GET', '/api/quiz?code=' + code, undefined, key); same([a, q.quiz.rounds.length, q.masters[0].key], [200, 3, sam.key], 'the quiz'); same((await call('PUT', '/api/quiz?code=' + code, { quiz: q.quiz, rev: q.rev }, key))[0], 200, 'saving'); same((await call('GET', '/api/quiz?code=' + code, undefined, sam.key))[1].quiz.rounds[1].q[0].a, 'A3', 'Sam’s round');
    same(await (await fetch(`${API}/m/${code}/${media}`)).text(), 'picture', 'a picture'); await call('POST', '/api/sweep?code=' + code, { used: [] }, key); if (accounts) same((await fetch(`${API}/m/${code}/${media}`)).status, 200, 'a new picture after a sweep');
    if (accounts) {
      const [, me] = await call('GET', '/api/me', undefined, token); same([me.email, me.maker, me.quizzes.map(q => [q.code, q.role])], ['alex@example.com', true, [[code, 'main']]], 'someone already signed in');
      const [, o] = await call('GET', '/api/me', undefined, own); ok(Array.isArray(o.quizzes), 'someone signed in by their own link');
      const [c, l] = await call('POST', '/api/signin', { email: 'late@example.com', code: pending }); ok(c === 200 && l.token, 'a sign-in code sent just before: ' + JSON.stringify(l));
      const [, i] = await call('POST', '/api/signin', { invite }), mine = (await call('GET', '/api/me', undefined, i.token))[1]; same(mine.quizzes?.map(q => [q.code, q.role]), [[code, sam.id]], 'an invitation sent before'); ok((await call('POST', '/api/signin', { invite: link(given) }))[1].token, 'a link given before');
    }
    for (const x of [h, s, p]) x.close();
  },
  async 'one home: ten people can sign in, twice each, and look up the quiz'() {
    if (!run || !OLD) await start(NEW);
    const l = []; for (let k = 0; k < 20; k++) l.push((await call('POST', '/api/signin', { email: `p${k % 10}@example.com` }))[0]); same(l.filter(s => s !== 200).length, 0, 'codes refused');
    const e = await Promise.all(Array.from({ length: 30 }, () => call('GET', '/api/exists?code=BABAB'))); same(e.filter(([s]) => s !== 200).length, 0, 'look-ups refused');
  },
  async 'clean-up: only what has run out goes, and a quizmaster’s own link keeps their quizzes'() {
    const text = fs.readFileSync(NEW, 'utf8').replace(/^import .*cloudflare:workers.*$/m, 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }'), { Desk } = await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'));
    const now = Date.now(), hour = Math.floor(now / 36e5), m = new Map(Object.entries({ password: 1, 'quiz:ABABA': {}, 'user:a@b.c': {}, 'user:link:ABABA:sam123': { quizzes: [1] }, 'user:link:abcdefghijkl': {}, 'user:link:livelivelive': {}, 'user:link:waitwaitwait': {}, 'in:1': { email: 'link:livelivelive', until: now + 1e6 }, 'in:2': { email: 'link:ABABA:sam123', until: now - 1 },
      'inv:1': { who: 'link:waitwaitwait', left: 2, until: now + 1e6 }, 'inv:2': { who: 'x', left: 0, until: now + 1e6 }, 'try:1': { at: now - 1e6, n: 1 }, 'try:2': { at: now, n: 1 }, 'n:1': { hour: hour - 1, n: 1 }, 'n:2': { hour, n: 1 }, 'mail:1': { until: now - 1 }, 'mail:2': { until: now + 1e5 } })); let alarm = 0;
    await new Desk({ storage: { async list({ prefix }) { return new Map([...m].filter(([k]) => k.startsWith(prefix))); }, async delete(k) { for (const x of [k].flat()) m.delete(x); }, async getAlarm() { return null; }, async setAlarm(t) { alarm = t; } } }, {}).alarm();
    same([...m.keys()], ['password', 'quiz:ABABA', 'user:a@b.c', 'user:link:ABABA:sam123', 'user:link:livelivelive', 'user:link:waitwaitwait', 'in:1', 'inv:1', 'try:2', 'n:2', 'mail:2'], 'what is left'); ok(alarm > now + 8e7, 'the next clean-up');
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
  }
};
const only = process.argv[2] || '';let n = 0;
for (const [name, f] of Object.entries(TESTS)) {
  if (!name.includes(only)) continue; n++; const was = failed; say.length = 0;
  try { await f(); } catch (e) { failed++; say.push('   FAILED: ' + e.message); }
  console.log((failed > was ? 'NO  ' : 'ok  ') + name); for (const l of say) console.log(l);
}
await stop(); console.log(failed ? `${failed} failed` : `All ${n} passed`); process.exit(failed ? 1 : 0);
