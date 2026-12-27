// What the service says of televisions and rooms (worker/telly.js, worker/rooms.js): no page is ever sent an address, and nobody's name goes to a page on which Join hasn't been pressed. One command: node maker/tests/telly.mjs
// The service's own code runs here with pretend objects and links. Everything that is sent to a page is kept, and looked through at the end
import './cloudflare.mjs';
globalThis.Response = class { constructor(body, o = {}) { this.body = body; this.status = o.status || 200; this.webSocket = o.webSocket; } };
globalThis.WebSocketRequestResponsePair = class {};
const sent = []; let bad = 0;
const ok = (v, t, ...m) => { console.log(v ? 'ok ' : 'NO ', t, ...(v ? [] : m.map(x => JSON.stringify(x)))); if (!v) bad++; };
class Sock { constructor() { this.readyState = 1; this.log = []; } accept() {} close() { this.readyState = 3; } serializeAttachment(a) { this.att = structuredClone(a); } deserializeAttachment() { return structuredClone(this.att); } send(t) { const to = this.other || this; to.log.push(JSON.parse(t)); sent.push(t); } }
globalThis.WebSocketPair = function () { const a = new Sock(), b = new Sock(); a.other = b; b.other = a; return { 0: a, 1: b }; };
const { friends, Room } = await import('../worker/friends.js'), Rooms = await import('../worker/rooms.js');

// ---- A quiz sent to a television
const PHONE = '203.0.113.7', TV = '2001:db8:1:2', rooms = new Map(), told = [];
const room = n => { if (!rooms.has(n)) { const l = []; rooms.set(n, new Room({ storage: { get: async () => undefined, put: async () => {}, setAlarm: async () => {} }, blockConcurrencyWhile: f => f(), setWebSocketAutoResponse() {}, acceptWebSocket: s => l.push(s), getWebSockets: () => l.filter(s => s.readyState === 1) }, {})); } return rooms.get(n); };
const env = quiz => ({ ROOM: { idFromName: n => n, get: n => ({ fetch: async (url, o) => room(n).fetch({ url, headers: new Headers(o?.headers) }), show: async (...a) => structuredClone(await room(n).show(...a)) }) }, QUIZ: { idFromName: n => n, get: quiz } });
const ask = (e, path, ip, body, ws) => friends({ method: body ? 'POST' : 'GET', headers: new Headers(ws ? { Upgrade: 'websocket' } : {}), text: async () => JSON.stringify(body) }, e, new URL('https://x' + path), { ip, owner: async () => false, json: (o, status = 200) => { const t = JSON.stringify(o); sent.push(t); return new Response(t, { status }); } });
const hears = env(n => ({ sentTo: async (...a) => { told.push([n, ...a]); } })), tv = (await ask(hears, '/live/screen?r=abc123', TV, null, true)).webSocket, code = tv.log[0]?.screen;
ok(/^[^AEIOU]{5}$/.test(code), 'a television has its five letters', tv.log);
const send = async (e, c = code) => JSON.parse((await ask(e, '/api/screen', PHONE, { code: c, quiz: 'QUIZZ', by: 'Ann' })).body);
let r = await send(hears); ok(JSON.stringify(r) === '{"ok":true,"room":"abc123"}', 'a phone sends it a quiz, and hears that it is there and in which room, and nothing else', r); ok(tv.log.at(-1).show === 'QUIZZ' && tv.log.at(-1).by === 'Ann', 'the television shows it', tv.log);
ok(JSON.stringify(told) === JSON.stringify([['QUIZZ', PHONE, TV]]), 'the quiz hears both addresses', told);
for (const [t, q] of [['has no such thing to call yet', () => ({ sentTo: async () => { throw new TypeError('The RPC receiver does not implement the method "sentTo".'); } })], ['can’t be called at all', () => ({})], ['can’t be reached', () => { throw new Error('gone'); }]]) { const n = tv.log.length; r = await send(env(q)).catch(e => String(e)); ok(JSON.stringify(r) === '{"ok":true,"room":"abc123"}' && tv.log.length === n + 1, `a quiz that ${t}: the answer is the same`, r); }
r = await send(hears, code === 'ZZZZZ' ? 'XXXXX' : 'ZZZZZ'); ok(JSON.stringify(r) === '{"no":"code"}' && told.length === 1, 'letters that no television has: said so, and no quiz hears of it', r, told);

// ---- Who plays the sound in a room. Each screen: [the page, where it is, what it has done]
const quiz = (all = '') => { const o = { l: [], all: () => o.l, who: w => w.deserializeAttachment(), patch: (w, x) => w.serializeAttachment({ ...w.att, ...x }), calledBy: a => a.n || '', oneRoom: async i => i === undefined ? all : all = i }; return o; };
const comes = (o, at, home, a = {}) => { const w = new Sock(); w.serializeAttachment({ at, pid: 'p' + at, home, ...a }); o.l.push(w); return w; }, NAMES = /Ann|Bob/, first = async (o, w) => { const f = await Rooms.first(o, w); sent.push(JSON.stringify(f)); return f; };
{
  const o = quiz(), ann = comes(o, 1, 'house-ann', { on: 1, n: 'Ann' }), far = comes(o, 2, 'house-far'), near = comes(o, 3, 'house-ann'); let f = await first(o, near);
  ok(f?.here && !NAMES.test(JSON.stringify(f)), 'a page that is only open hears that somebody in the same house is in, and not who', f); ok(await first(o, far) === null, 'and one in another house hears nothing');
  await Rooms.hear(o, ann, { i: 'abc123', s: 1 }); f = await first(o, near); ok(f?.near === 'abc123' && f.screen === 0 && !NAMES.test(JSON.stringify(f)), 'nor who plays the sound in the same house', f);
  await o.oneRoom('abc123'); f = await first(o, far); ok(f?.all === 'abc123' && f.screen === 0 && !NAMES.test(JSON.stringify(f)), 'nor who plays it in another', f);
  o.patch(far, { on: 1, n: 'Cat' }); f = await first(o, far); ok(f.by === 'Ann', 'whoever has pressed Join does', f);
}
{
  const o = quiz(), ann = comes(o, 1, 'house-ann', { on: 1, n: 'Ann', rtc: { id: 'r1', n: 'Ann' } }), bob = comes(o, 2, 'house-ann', { on: 1, n: 'Bob' }), sly = comes(o, 3, 'house-far'); await Rooms.hear(o, ann, { i: 'abc123', s: 1, m: 1 }); await Rooms.hear(o, bob, { i: 'abc123' }); await Rooms.hear(o, sly, { i: 'abc123' });
  ok(sly.log.at(-1)?.room.n === 2 && !NAMES.test(JSON.stringify(sly.log)), 'a page that is only open and says that it is in the room is told how it stands, without names', sly.log); ok(bob.log.at(-1).room.s[0].n === 'Ann' && ann.log.at(-1).room.w.includes('Bob'), 'the ones who are in have each other’s', ann.log.at(-1), bob.log.at(-1));
  o.patch(sly, { on: 1, n: 'Sly' }); await Rooms.tell(o); ok(sly.log.at(-1).room.s[0].n === 'Ann', 'and so has this one, once Join is pressed', sly.log.at(-1));
  // A television comes on in that house, where the quizmaster is on the call
  const telly = comes(o, 4, 'house-ann', { on: 1, tv: 1 }), run = comes(o, 5, 'house-ann', { host: 1, rtc: { id: 'r5', n: 'Dee' } }); await Rooms.hear(o, telly, { i: 'abc123', s: 1, t: 1 }); r = bob.log.at(-1).room; ok(r.s.length === 1 && r.s[0].tv === 1 && r.m.host === 1, 'a television takes over the sound, and the quizmaster beside it is the microphone', r, run.log);
}
const out = sent.filter(t => [PHONE, TV, 'house-'].some(a => t.includes(a))); ok(!out.length, `no address in any of the ${sent.length} things that were sent to pages`, out);
console.log(bad ? `${bad} FAILED` : 'All right'); process.exit(bad ? 1 : 0);
