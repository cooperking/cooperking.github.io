// Play with friends: small games of ready-made questions that anyone can start with a link. They run themselves, and this file keeps what they may cost.
// Purse is one object that holds the month's allowance and the list of games, and counts what the calls of every quiz send out. Room is one object for each game. friends() answers every request that is about them.
import { DurableObject } from 'cloudflare:workers';
import './page.js';
import '../site/games.js';
import { honest } from './any.js';
import * as Door from './door.js';
import { Leagues, leagues, fresh, KEPT } from './league.js';

// ---- What it may cost. Every limit on these games is here
// What the Workers Paid plan includes in a month: for Durable Objects gb-seconds, requests and rows written, for the Worker requests and milliseconds of processor time
export const PLAN = { gbs: 400000, req: 1000000, rows: 50000000, hits: 10000000, cpu: 30000000 };
// How much of each all of these games together may use in a calendar month, and how much of that in one day
export const SHARE = .1, DAY = .25;
const MIN = 60000, HOUR = 36e5;
export const MOST = {
  // One game: screens, ms from its link being made to the link closing, ms it waits to be started, ms it stays when it is over, and when nobody is there
  screens: 12, life: 45 * MIN, wait: 25 * MIN, after: 10 * MIN, empty: 2 * MIN,
  // In that time: links opened, messages from all screens and from one link, steps of its clock, rows written, characters in a message, in an answer and in all answers
  joins: 400, messages: 10000, each: 900, steps: 400, rows: 60000, size: 1500, answer: 1000, stored: 400000,
  // The one message that may be longer: the questions a device has had
  brought: 7000,
  // Everyone: games at once. What one device and one address may have in a day, and either in a month, counted as games at their most: one that used a tenth of that counts as a tenth. The next game with the same people may go over it by `over`
  atOnce: 20, device: 8, address: 12, month: 60, over: 2,
  // The part of the month, and of each day, that only games that are already going on can have
  keep: .1,
  // How long the list remembers a game that is over, so that its link says so, how many it holds, and wrong codes in a day before the Workers ask more slowly
  kept: 3 * HOUR, list: 400, wrong: 1000
};
// GB: what one object is charged for in each second. ROW: rows for each thing stored. CPU: ms for each request.
// FLAT: charged to every game and never given back, for the purse's own work and for people who come after it has closed
const GB = .128, ROW = 2, CPU = 5, FLAT = { gbs: 1, req: 60, rows: 60, hits: 40 };
// Outside a locked game: screens at once, and ms each may wait for an answer. Their links and messages count like everyone's
const OUTSIDE = 4, WAIT = 90000, KNOCKS = 2;
// What a game has used. ms: how long it has been there, counted as if it never slept
const cost = (ms, joins, messages, steps, rows) => ({ gbs: ms / 1000 * GB + FLAT.gbs, req: joins + messages / 20 + steps + FLAT.req, rows: rows + FLAT.rows, hits: joins * 2 + FLAT.hits, cpu: (joins * 2 + FLAT.hits) * CPU });
export const WORST = cost(MOST.life, MOST.joins, MOST.messages, MOST.steps, MOST.rows);
// How much of a game at its most something is
const share = x => Math.max(...Object.keys(WORST).map(k => (+x?.[k] || 0) / WORST[k]));
const KEYS = Object.keys(PLAN), none = () => Object.fromEntries(KEYS.map(k => [k, 0]));
// What the games may use: a tenth, without the part of it that is kept for leagues
export const limit = k => PLAN[k] * SHARE - KEPT[k];

// ---- Cameras, in quizzes that have them: these games never do. What Cloudflare Realtime sends out free in a month, in GB. From STOP of it no call starts and pictures give way to voices, and at END calls end.
// It is counted over the last DAYS days, so that it holds whichever day a month is charged from
// The variable VIDEO_GB can make it smaller, not larger
export const VIDEO = 1000, STOP = .8, END = .9, DAYS = 31, videoGB = env => Math.min(VIDEO, +env.VIDEO_GB || VIDEO);

// ---- Codes. The first letter is one that no other quiz's code has
const START = 'CJSW', VOWELS = 'AEIOU', REST = 'BDGHKLMNPRTVZ', RUDE = /^(SEMEN|JIHAD|SATAN|SODOM)$/;
export const mine = c => /^[CJSW][AEIOU][BDGHKLMNPRTVZ][AEIOU][BDGHKLMNPRTVZ]$/.test(c);
const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789', pick = (from, n) => [...crypto.getRandomValues(new Uint32Array(n))].map(x => from[x % from.length]).join('');
const newCode = () => { for (;;) { const c = [START, VOWELS, REST, VOWELS, REST].map(l => pick(l, 1)).join(''); if (!RUDE.test(c)) return c; } };
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
// A name as everyone sees it: one short line, with no addresses in it, no letters that can't be seen and no marks piled up on one letter
export const named = t => {
  const n = [...String(t ?? '').slice(0, 200).normalize('NFC').replace(/[\u115f\u1160\u200b-\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/https?:|www\.|[<>/\\]/gi, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('').trim();
  return /[\p{L}\p{N}\p{So}]/u.test(n) ? n : '';
};
const { quizzes, subjects, lengths, levels } = globalThis.QZ.GAMES, minutes = (g, n, slow) => globalThis.QZ.GAMES.minutes(g, n, slow), gameOf = id => quizzes.find(g => g.id === id) || subjects.find(g => g.id === id);
// What was asked for, if there is such a thing: the id of a quiz or a subject, how many questions, and how hard
export const wanted = b => { const g = typeof b?.quiz === 'string' && gameOf(b.quiz), n = b?.n; return g && lengths.some(l => l[0] === n) ? { quiz: g.id, n: Math.min(n, g.most || n), lv: !g.set && levels.some(l => l[0] === b.lv) ? b.lv : 'mix', ...(b.slow === true ? { slow: true } : {}), ...(typeof b.room === 'boolean' ? { room: b.room } : {}) } : null; };

// ---- The month's allowance. A game takes the most it could use before it starts, and what it didn't use comes back when it has closed
export class Purse extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.leagues = new Leagues(ctx.storage); ctx.blockConcurrencyWhile(async () => { this.b = await ctx.storage.get('book') || { on: false, month: '', day: '', used: none(), today: 0, games: 0, gamesToday: 0, wrong: 0, rooms: {}, use: {}, salt: pick(LETTERS, 32) }; }); }
  // The book as it is now. A new month or day starts from nothing, apart from the games that are still going: each of those counts in full. A clock that goes back changes nothing
  now() {
    const b = this.b; b.use ||= {}; delete b.who; const at = Date.now(), day = new Date(at).toISOString().slice(0, 10), month = day.slice(0, 7);
    if (month > b.month) Object.assign(b, { month, used: none(), games: 0, use: {} });
    if (day > b.day) { Object.assign(b, { day, today: 0, gamesToday: 0, wrong: 0 }); for (const w of Object.values(b.use)) w.d = 0; }
    for (const [c, r] of Object.entries(b.rooms)) {
      // A game that never said it had closed is taken to have used everything
      if (r.held && at > r.until + 10 * MIN) { this.spend(WORST); this.used(r.who, 1); r.held = 0; }
      if (!r.held && at > r.until + MOST.kept) delete b.rooms[c];
    }
    return b;
  }
  spend(x, k = 1) { const b = this.b; for (const i of KEYS) b.used[i] += k * Math.max(0, +x[i] || 0); b.today += k * Math.max(0, +x.gbs || 0); }
  save() { this.b.used.req++; this.b.used.rows += ROW; return this.ctx.storage.put('book', this.b); }
  // Adds what a call has sent out, in GB, and says what calls may do now: '' everything, 'voice' no pictures and no new calls, 'end' nothing
  async video(gb) {
    const b = this.now(), l = b.video ||= {}; if (gb > 0) l[b.day] = (l[b.day] || 0) + +gb; await this.ctx.storage.put('book', b);
    const n = this.sent(), most = videoGB(this.env); return n >= most * END ? 'end' : n >= most * STOP ? 'voice' : '';
  }
  sent() { const l = this.b.video || {}, from = new Date(Date.now() - (DAYS - 1) * 864e5).toISOString().slice(0, 10); for (const d in l) if (d < from) delete l[d]; return Object.values(l).reduce((a, n) => a + n, 0); }
  held() { return Object.values(this.b.rooms).filter(r => r.held).length; }
  // Adds to what whoever a game belongs to has had, in games at their most
  used(who, n) { n = Math.min(1, n); for (const k of who || []) { const w = this.b.use[k] ||= { d: 0, m: 0 }; w.d += n; w.m += n; } }
  // How many more games at their most there is room for, by everybody's part and by that of the ones it belongs to. going: they are playing already, and the next one is with the same people
  room(who = [], going) {
    const b = this.b, n = this.held(), all = going ? 1 : 1 - MOST.keep, more = going ? MOST.over : 0, mine = k => Object.values(b.rooms).filter(r => r.held && r.who?.includes(k)).length;
    return { month: Math.min(...KEYS.map(k => (limit(k) * all - b.used[k]) / WORST[k] - n)), today: (limit('gbs') * DAY * all - b.today) / WORST.gbs - n, yours: Math.min(Infinity, ...who.map(k => Math.min((k[0] === 'a' ? MOST.address : MOST.device) + more - (b.use[k]?.d || 0), MOST.month + more - (b.use[k]?.m || 0)) - mine(k))) };
  }
  // Why another game can't start now, and how many ms that is worth remembering. who: whose it would be
  no(who = [], going) {
    const b = this.b, r = this.room(who, going); if (!b.on) return { no: 'off', for: MIN };
    if (r.month < 1) return { no: 'month', for: HOUR }; if (r.today < 1) return { no: 'today', for: 10 * MIN };
    if (!going && (this.held() >= MOST.atOnce || Object.keys(b.rooms).length >= MOST.list)) return { no: 'busy', for: 20000 };
    return r.yours < 1 ? { no: 'yours', for: 5 * MIN } : null;
  }
  // How many more games these people can have after the one that has just been taken for them, where each uses about `one`, and nothing when that is plenty
  left(who, one) { const r = this.room(who, true), n = Math.min(r.month, r.today, r.yours), x = Math.max(.06, one) * 1.2, l = n < x ? 0 : Math.floor(n / x); return l > 5 ? undefined : l; }
  take(code, who) { const b = this.b, until = Date.now() + MOST.life; b.rooms[code] = { until, held: 1, who }; b.games++; b.gamesToday++; return until; }
  // Whether a game could start, without starting one
  async look() { this.now(); const no = this.no(); await this.save(); return no || { ok: true, for: 5 * MIN }; }
  // Takes one game's allowance and gives it a code. An address and a device are kept as short sums of themselves until the month is over
  async open(address, device) {
    const who = await Promise.all([['a', address], ['d', device]].map(async ([k, t]) => k + (await sha(this.b.salt + t)).slice(0, 16))), b = this.now(), no = this.no(who); if (no) { await this.save(); return no; }
    let code = newCode(); while (b.rooms[code]) code = newCode(); const until = this.take(code, who); await this.save(); return { code, until, left: this.left(who, .2) };
  }
  // Another game for the same people: gives back what the last one didn't use, and takes the whole of the next. When that can't be, the last one goes on counting in full
  async again(code, used) {
    const b = this.now(), r = b.rooms[code]; if (!r?.held) { await this.save(); return { no: 'over' }; }
    const n = share(used); r.held = 0; this.spend(used); this.used(r.who, n); const no = this.no(r.who, true); if (no) { this.spend(used, -1); this.used(r.who, -n); r.held = 1; await this.save(); return no; }
    const until = this.take(code, r.who); await this.save(); return { until, left: this.left(r.who, n) };
  }
  // A game has closed. Only the first word about it counts
  async close(code, used) { const r = this.now().rooms[code]; if (r?.held) { r.held = 0; r.until = Math.min(r.until, Date.now()); this.spend(used); this.used(r.who, share(used)); } await this.save(); }
  // Every game there is, for a Worker that has been asked for a code it doesn't know
  async list(code) { const b = this.now(); if (!b.rooms[code]) b.wrong++; await this.save(); return { rooms: Object.entries(b.rooms).map(([c, r]) => [c, r.held ? r.until : 0]), pause: b.wrong > MOST.wrong ? 10 * MIN : 20000 }; }
  // Leagues are under the same switch, and count what they cost by themselves. They are tidied once a night
  async league(b, who, ip) { if (!this.b.on) return { no: 'off', for: MIN }; return this.leagues.run(b, who, (await sha(this.b.salt + ip)).slice(0, 12)); }
  async leagueList() { return this.b.on ? this.leagues.list() : { no: 'off', for: MIN }; }
  async alarm() { await this.leagues.tidy(); }
  // For the owner's page
  async owner(on) {
    const b = this.now(); if (typeof on === 'boolean') b.on = on; await this.save(); const n = this.held();
    return { on: b.on, month: b.month, games: b.games, today: b.gamesToday, open: n, share: SHARE, leagues: await this.leagues.owner(), part: Math.max(...KEYS.map(k => (b.used[k] + n * WORST[k]) / limit(k))), use: Object.fromEntries(KEYS.map(k => [k, { used: Math.round(b.used[k]), held: Math.round(n * WORST[k]), most: limit(k) }])), why: this.no()?.no || '', video: { gb: Math.round(this.sent() * 10) / 10, stop: videoGB(this.env) * STOP, end: videoGB(this.env) * END, days: DAYS } };
  }
}

// ---- The questions of a game
let kinds; const load = () => kinds ||= Promise.all([import('./kinds.js'), import('./packs.js'), import('./would.js')]).then(([k, p, w]) => ({ QZ: k.default, packs: { ...p.default, would: w.default } })).catch(e => { kinds = null; throw e; });
const KINDS = new Set(['text', 'choice', 'pics', 'number', 'truth', 'odd', 'order', 'pairs', 'sort', 'list', 'jumble', 'vowels', 'first', 'clues', 'likely', 'poll', 'rather', 'bluff', 'would']);
const kindId = q => q.y || (q.o ? 'choice' : 'text'), J = JSON.stringify, safe = (f, no) => { try { return f() ?? no; } catch { return no; } };
const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Whether these games can ask a question: it marks itself, and has no picture or sound but the drawings that come with the pages
const drawn = m => !m || m.k === 'pic' && /^pic-/.test(m.id);
export const fits = (QZ, q) => KINDS.has(kindId(q)) && drawn(q.m) && drawn(q.am) && (!q.y || QZ.kindOf(q).id === q.y);
// Which levels come first
const RANK = { easy: [0, 0, 1, 2], mix: [0, 0, 0, 0], hard: [0, 2, 1, 0] };
// The questions a game can have, pack by pack: [{pack, id, q}]. A pack has the hardest level taken from it, or the easiest and the hardest. Someone who asks for harder ones gets them whatever that is, unless the game has one level of its own
const pools = new Map();
export function pool(QZ, packs, g, lv = 'mix') {
  const key = g.id + (lv === 'hard' && !g.set ? '/hard' : ''); let l = pools.get(key); if (l) return l;
  l = g.packs.map(([id, most]) => { const [from, to] = [most].flat().length > 1 ? most : [1, lv === 'hard' && !g.set ? 3 : most]; return (packs[id]?.q || []).filter(q => (q.lv || 2) >= from && (q.lv || 2) <= to && !(g.age && q.age > g.age) && fits(QZ, q)).map(q => ({ pack: id, id: QZ.qid(q), q })); });
  pools.set(key, l); return l;
}
// Questions that ask the same fact, or give each other away, have a word in common in `f`. {id: the ids of the others}
const facts = q => String(q.f || '').split(/\s+/).filter(Boolean); let kin_ = null;
const kin = (QZ, packs) => { if (kin_) return kin_; const by = {}, o = new Map(); for (const { q: l } of Object.values(packs)) for (const q of l || []) for (const f of facts(q)) (by[f] ||= new Set()).add(QZ.qid(q)); for (const l of Object.values(by)) for (const id of l) o.set(id, new Set([...(o.get(id) || []), ...l].filter(x => x !== id))); return kin_ = o; };
// had(id): what the people who are playing have had of a question: null for nothing, or {at the last day anybody had it, n how many of them have}. A list of ids will do. One that asks the same as something they have had counts as had
const known = (QZ, packs, had) => {
  const s = new Set(typeof had === 'function' ? [] : had || []), is = typeof had === 'function' ? had : id => s.has(id) ? { at: 0, n: 1 } : null, k = kin(QZ, packs);
  return id => { let o = is(id); for (const x of k.get(id) || []) { const p = is(x); if (p) o = o ? { at: Math.max(o.at, p.at), n: Math.max(o.n, p.n) } : p; } return o; };
};
export const unseen = (QZ, packs, g, had, lv) => { const f = known(QZ, packs, had); return pool(QZ, packs, g, lv).flat().filter(e => !f(e.id)).length; };
// Questions where what counts is what the others say
const TASTE = new Set(['likely', 'poll', 'rather', 'would']);
// First whatever nobody there has had, from each pack in turn and with the wanted levels first. When that runs out, what anybody had longest ago, and of those what the fewest have had
export function choose(QZ, packs, g, n, had = [], lv = 'mix') {
  const f = known(QZ, packs, had), asked = new Set(), rank = RANK[g.set ? 'mix' : lv] || RANK.mix, piles = mix(pool(QZ, packs, g, lv)).map(l => mix(l)), out = [], in_ = new Set(), take = e => { if (e && !in_.has(e.id) && !facts(e.q).some(x => asked.has(x)) && out.length < n) { in_.add(e.id); for (const x of facts(e.q)) asked.add(x); out.push(e); } };
  for (const r of [...new Set(rank)].sort()) { const l = piles.map(p => p.filter(e => !f(e.id) && rank[e.q.lv || 2] === r)); while (out.length < n && l.some(p => p.length)) for (const p of l) take(p.shift()); }
  if (out.length < n) for (const [, e] of piles.flat().filter(e => f(e.id)).map(e => [f(e.id), e]).sort(([a], [b]) => a.at - b.at || a.n - b.n)) take(e);
  return rising(out).map(({ id, q: { lv, in: _, age, f, ...q } }) => ({ id, q: { ...QZ.typed.oneAnswer(q), ...(q.y ? { a: safe(() => QZ.kindOf(q).words(q), '') || q.a || '' } : {}) } }));
}
// Easy ones first and harder ones later, with no two of a pack together where it can be helped. The last is worth the most, so it's one that anybody can win: never the hardest
function rising(out) {
  const hard = new Map(out.map((e, i) => [e, (TASTE.has(kindId(e.q)) ? 1 + Math.random() * 1.5 : e.q.lv || 2) + i * 1e-3])), top = Math.max(...out.map(e => e.q.lv || 2)), l = [], fair = e => TASTE.has(kindId(e.q)) ? 0 : kindId(e.q) === 'number' ? 1 : PRESS.has(kindId(e.q)) ? 2 : 3;
  const last = out.length > 2 ? [...out].filter(e => (e.q.lv || 2) < top || TASTE.has(kindId(e.q))).sort((a, b) => fair(a) - fair(b) || (b.q.lv || 2) - (a.q.lv || 2))[0] : null, rest = out.filter(e => e !== last).sort((a, b) => hard.get(a) - hard.get(b));
  while (rest.length) { const lv = Math.floor(hard.get(rest[0])), i = rest.findIndex(e => e.pack !== l.at(-1)?.pack && hard.get(e) < lv + 2); l.push(rest.splice(Math.max(0, i), 1)[0]); }
  return last ? [...l, last] : l;
}
// How long a question stays: time to read it, then time to answer, in seconds. QUICK: how long after the last change it moves on when everyone has answered, in ms, and 0 for never
const words = t => String(t || '').split(/\s+/).filter(Boolean).length, THINK = 18;
const SLOW = { text: 1.25, number: 1.25, list: 2.4, clues: 2.2, order: 1.7, pairs: 2, sort: 1.9, odd: 1.2, jumble: 1.7, vowels: 1.5, first: 1.6, poll: 1.2, bluff: 2, would: 2.1 };
const reading = q => Math.min(9, Math.max(2, words([q.t, ...(q.o || []), ...(q.y === 'rather' ? q.x?.o || [] : [])].join(' ')) * .3)), thinking = q => THINK * (SLOW[kindId(q)] || 1), long = (q, slow) => Math.round(slow ? Math.min(110, reading(q) * 1.5 + thinking(q) * 2) : reading(q) + thinking(q));
// Kinds that are answered with one press are finished at once. In the others somebody has finished when they press Done, when their page says they have stopped typing, or this many ms after the last change. 0: only with Done
const SETTLE = { list: 0, order: 9000, pairs: 7000, sort: 7000, bluff: 6000 }, PRESS = new Set(['choice', 'pics', 'truth', 'odd', 'likely', 'rather']), TYPED = new Set(['text', 'number', 'clues', 'jumble', 'vowels', 'first', 'poll', 'bluff', 'would']);
// Once everyone has finished: ms before it moves on. VOTE: seconds to choose, and with plenty of time. GRACE_: ms somebody who is still typing gets when the time is up
// Where one press is an answer, STAY is what everybody has to change it, whoever was last: in a game of speed, a little less
const SOON = 700, STAY = [3000, 2000], VOTE = [20, 45], GRACE_ = 6000;
// How long an answer stays once it is out: as long as there is something in it, long enough to talk when people have written things, and never long after the last question. talk: two or more are here
const CROWD = new Set(['likely', 'poll', 'rather', 'would']), LAID = new Set(['order', 'pairs', 'sort', 'list']);
// room: they are in one room, and somebody reads what was written aloud
const telling = (q, said = 0, last, talk, slow, room) => {
  const y = kindId(q), more = n => Math.round(n * (slow ? 1.6 : 1) + (room && said > 1 && talk ? 6000 : 0)), ms = Math.min(13000, (CROWD.has(y) ? 4400 : LAID.has(y) ? 5600 : 3400) + Math.min(4, said) * 900 + Math.min(5500, words(q.n) * 260) + Math.min(1500, words(q.a) * 90));
  return last ? Math.min(y === 'bluff' || y === 'would' ? 7800 : 6200, ms) * (slow ? 1.4 : 1) : more(!talk ? ms : y === 'bluff' ? 18000 + Math.min(8, said) * 600 : y === 'poll' || y === 'would' ? 13000 + Math.min(8, said) * 500 : CROWD.has(y) ? 11000 : said ? Math.max(11000 + said * 1000, ms) : ms + 2500);
};
// How long an answer takes to come up a piece at a time, in ms, and the most that can be
const unfolds = (QZ, q, r) => safe(() => QZ.kindOf(q).unfold?.(r)?.at(-1)?.[0], 0) || 0, LONGEST = 20000;
// The moment before an answer that comes up at once, in ms: the pages wait as long. Whoever has the say has DECIDE to say whether something counts, and nobody goes on meanwhile
const BEAT = 1300, DECIDE = 20000;
// How many have to be playing for the most laughs to earn a point
const LAUGHS = 3;
const WORTH = { 2: 'double points', 3: 'triple points' };
// Kinds with many parts, or that are worth more the sooner, would weigh as much as four ordinary questions. Here the most is three: what they have beyond the first point is shared out over two. top: what the best answer to it is worth
const even = (q, m, top) => ['bluff', 'would'].includes(q.y) || top <= 3 ? m : Object.fromEntries(Object.entries(m).map(([k, n]) => [k, n > 1 ? Math.round((1 + (n - 1) / (top - 1) * 2) * 2) / 2 : n]));
// Kinds where whoever has the say can count a wrong answer as right
const MENDED = new Set(['text', 'clues', 'vowels', 'first', 'jumble', 'bluff']);
// Whoever has the say: this long after the one who began it has gone, it passes to the first of the others. HUSH: ms without a sign of life that count as gone
const GRACE = 20000, HUSH = 75000;

// ---- One game. Its clock is an alarm, so it can sleep between screens, and a restart carries on from what is stored:
// 'g' what is going on, 'z' the questions with their answers, 'a' what each team has said, 'u' what has been used, 'h' the questions that each team's devices have had
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); this.pace = new WeakMap(); this.gone = new WeakSet(); this.saying = new WeakMap(); this.new_ = new Set(); this.lists = this.fresh_ = null;
    ctx.blockConcurrencyWhile(async () => { const m = await ctx.storage.get(['g', 'z', 'a', 'u', 'h']); this.g = m.get('g') || null; this.z = m.get('z') || []; this.a = m.get('a') || {}; this.u = m.get('u') || null; this.h = m.get('h') || {}; if (this.g) { for (const k of ['quiet', 'came', 'likes', 'also', 'turns', 'away', 'reads']) this.g[k] ||= {}; this.g.best ||= []; Object.assign(this, await load()); } });
  }
  get purse() { return this.env.PURSE.get(this.env.PURSE.idFromName('purse')); }
  used() { const u = this.u; return cost(Math.max(Date.now(), u.last) - u.from, u.joins, u.messages, u.steps, u.rows); }
  // Every event ends by writing down what it changed, and what it cost
  save(...keys) { for (const k of keys) this.new_.add(k); const l = ['u', ...this.new_]; this.new_.clear(); this.u.last = Math.max(this.u.last, Date.now()); this.u.rows += l.length * ROW; this.ctx.storage.put(Object.fromEntries(l.map(k => [k, this[k]]))); }
  wake() { const g = this.g; this.u.rows += ROW; this.ctx.storage.setAlarm(Math.max(Date.now() + 20, Math.min(g.next || Infinity, this.look || Infinity, g.until, g.empty || Infinity, this.passing(), ...this.outside().map(w => this.who(w).since + WAIT)))); }
  // Whether this game has had all it may
  spent() { const u = this.u; return u.joins > MOST.joins || u.messages > MOST.messages || u.steps > MOST.steps || u.rows > MOST.rows; }
  // until: when the allowance that was taken for it runs out
  async begin({ code, until, by, want, left }) {
    if (this.g) return null; const now = Date.now(), key = pick(LETTERS, 24); Object.assign(this, await load()); this.a = {}; this.h = {}; this.z = [];
    this.u = { from: until - MOST.life, last: now, joins: 0, messages: 0, steps: 0, rows: 0 };
    this.g = { code, key, by, want, k: 0, phase: 'wait', until: Math.min(until, now + MOST.wait), end: until, teams: [], out: [], seen: [], wins: {}, pts: {}, was: {}, next: 0, empty: 0, no: '', quiet: {}, came: {}, likes: {}, best: [], also: {}, turns: {}, away: {}, reads: {}, ...(left === undefined ? {} : { left }), lost: now, d: Door.fresh(pick(LETTERS, 32), KNOCKS) };
    this.g.frame = { ...this.top(), k: 'hold', join: true }; this.wake(); this.save('g', 'a', 'h', 'z'); return key;
  }
  // ---- What the people here have had. Each team's devices say which questions, as QZ.seen.pack() writes them, and this link's own games are added to that
  heard(id, text) {
    const old = this.h[id] || '', t = String(text).slice(0, MOST.brought); if (!/^[a-z0-9:.]*$/.test(t) || old.includes(t)) return; this.h[id] = [old, t].filter(Boolean).join('.').slice(0, MOST.brought * 2); this.lists = this.fresh_ = null; this.new_.add('h');
  }
  had() {
    const g = this.g; this.lists ||= Object.entries(this.h).filter(([id]) => this.team(id)).map(([, t]) => { const m = new Map(); for (const x of t.split('.')) { const [d, l = ''] = x.split(':'), at = parseInt(d, 36) || 0; for (let i = 0; i + 4 <= l.length; i += 4) { const k = parseInt(l.slice(i, i + 4), 36); if (!(m.get(k) >= at)) m.set(k, at); } } return m; });
    const here = new Set(g.seen), today = Math.floor(Date.now() / 864e5), all = Math.max(1, g.teams.length); return id => { let at = here.has(id) ? today : 0, n = here.has(id) ? all : 0; if (!n) for (const m of this.lists) if (m.has(id)) { n++; at = Math.max(at, m.get(id)); } return n ? { at, n } : null; };
  }
  // How many questions each game still has that nobody here has had, where that is fewer than twenty
  new_ones() {
    if (this.fresh_) return this.fresh_; const f = this.had(), o = {}; for (const g of [...quizzes, ...subjects]) { const n = unseen(this.QZ, this.packs, g, f, g.id === this.g.want.quiz ? this.g.want.lv : 'mix'); if (n < 20) o[g.id] = n; } return this.fresh_ = o;
  }
  // How many questions there will be: as many as were asked for, or in a game about the players themselves so many turns for each of them
  many() { const g = gameOf(this.g.want.quiz), n = this.g.want.n, t = Math.max(g.needs || 1, this.here().length); return g.turns ? t * (n > 5 && t < 7 ? 2 : 1) : Math.min(n, pool(this.QZ, this.packs, g, this.g.want.lv).flat().length); }
  deal() {
    const g = this.g, l = choose(this.QZ, this.packs, gameOf(g.want.quiz), this.many(), this.had(), g.want.lv); this.z = l.map(e => ({ ...e.q, id: e.id, ...(TASTE.has(kindId(e.q)) ? { x: { ...e.q.x, coin: 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 997) } } : {}) })); this.new_.add('z');
  }

  // ---- Coming in
  async fetch(req) {
    const no = (status, why) => new Response(why, { status }), g = this.g; if (!g) return no(410, 'over');
    this.u.joins++; const home = req.headers.get('x-home') || '', now = Date.now(); if (this.spent() || now >= g.until) { await this.shut(now >= g.until ? 'over' : 'busy'); return no(410, 'over'); }
    if (g.out.includes(home)) { this.save(); return no(403, 'out'); }
    // Links that have said nothing for a minute make room
    if (this.all().length >= MOST.screens) for (const w of this.all()) if (now - Math.max(this.who(w).at, +this.ctx.getWebSocketAutoResponseTimestamp(w) || 0) > MIN) this.drop(w, 4008, 'asleep');
    if (this.all().length >= MOST.screens) { this.save(); return no(503, 'full'); }
    // While the game is locked, or somebody has been taken out, a screen hears nothing until it has said which device it is
    const dev = pick(LETTERS, 8), key = await Door.sign(g.d ||= Door.fresh(pick(LETTERS, 32), KNOCKS), sha, 'place', dev); if (this.g !== g) return no(410, 'over');
    const hold = Door.shut(g.d), l = this.outside(); if (hold && l.length >= OUTSIDE) { const w = l.find(w => !g.d.asks[this.who(w).dev]); if (!w) { this.save(); return no(503, 'full'); } this.drop(w, 4003, 'outside'); }
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ at: now, home, n: 0, dev, key, ...(hold ? { door: 'wait', since: now } : {}) });
    if (hold) { server.send(J({ door: { t: gameOf(g.want.quiz).name, wait: 1 }, place: dev + '.' + key, now })); this.wake(); } else this.welcome(server);
    this.save(); return new Response(null, { status: 101, webSocket: client });
  }
  welcome(w) {
    const g = this.g, a = this.who(w); if (g.empty) { g.empty = 0; this.wake(); this.new_.add('g'); }
    w.send(J({ frame: g.frame, teams: g.teams, call: false, typed: false, sides: 'people', now: Date.now(), place: a.dev + '.' + a.key, friends: this.about(w), ...(g.phase === 'play' ? { pace: this.pacing(), ...(Object.keys(g.fun || {}).length ? { fun: this.laughs() } : {}) } : {}) }));
  }
  who(w) { return w.deserializeAttachment() || {}; }
  patch(w, o) { w.serializeAttachment({ ...this.who(w), ...o }); }
  // Every screen there is, the ones that are in, and the ones waiting outside
  every() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && !this.gone.has(w)); }
  all() { return this.every().filter(w => !this.who(w).door); }
  outside() { return this.every().filter(w => this.who(w).door); }
  drop(w, code, why) { this.gone.add(w); try { w.close(code, why); } catch {} }
  tell(o, test) { const t = J(o); for (const w of this.all()) if (!test || test(this.who(w), w)) try { w.send(t); } catch {} }
  team(id) { return this.g.teams.find(t => t.id === id); }
  // ---- Who has the say: whoever began it, and when they have been gone a while the first of the others who is here
  alive(w) { return Math.max(this.who(w).at || 0, +this.ctx.getWebSocketAutoResponseTimestamp(w) || 0); }
  hosts() { return this.all().filter(w => this.who(w).host); }
  gone_() { const g = this.g, l = this.hosts(), now = Date.now(); return l.length ? g.phase !== 'play' && l.every(w => now >= this.alive(w) + HUSH - 40) : now >= (g.lost || 0) + GRACE - 40; }
  // When it passes on, for the clock
  passing() { const g = this.g, l = this.hosts(); if (g.passed || !this.all().some(w => this.who(w).team && !this.who(w).host)) return Infinity; return l.length ? g.phase === 'play' ? Infinity : Math.max(Date.now() + 5000, ...l.map(w => this.alive(w) + HUSH)) : (g.lost || 0) + GRACE; }
  heir() { const g = this.g; if (!this.gone_()) return ''; const on = new Set(this.all().filter(w => !this.who(w).host).map(w => this.who(w).team)); return g.teams.find(t => on.has(t.id))?.id || ''; }
  // The name of whoever has the say
  boss() { const g = this.g, heir = this.heir(); return heir ? this.team(heir)?.n : g.teams.find(t => this.hosts().some(w => this.who(w).team === t.id))?.n || g.by; }
  says(a) { return !!a.host || !!a.team && a.team === this.heir(); }
  // What a page is told about the game beside its screens. host: this one began it. stand: it has passed to this one. boss: who has the say
  about(w) {
    const g = this.g, a = this.who(w), game = gameOf(g.want.quiz), idle = g.phase !== 'play', many = idle ? this.many() : this.z.length, heir = this.heir(), acts = a.host || !!a.team && a.team === heir, boss = this.boss();
    return { by: g.by, boss, t: game.name, quiz: g.want.quiz, lv: g.want.lv, n: many, mins: minutes(game, game.turns ? many : g.want.n, g.want.slow), had: 1, ...(g.want.slow ? { slow: true } : {}), ...(acts && g.teams.length > 1 ? { room: this.together() } : {}), ...(idle && g.left !== undefined ? { left: g.left } : {}), ...(idle && acts ? { fresh: this.new_ones() } : {}), phase: g.phase, k: g.k, ...(g.phase === 'wait' ? { until: g.until } : {}), ...(a.host ? { host: true } : acts ? { stand: true } : {}), ...(acts ? { door: this.view(), ...(g.free ? { free: true } : {}) } : {}), ...(game.least ? { least: game.least } : {}), ...(game.needs ? { needs: game.needs } : {}), ...(g.no && acts ? { no: g.no } : {}), ...(Object.keys(g.likes).length ? { likes: g.teams.filter(t => g.likes[t.id]).map(t => [t.n, g.likes[t.id], t.id]) } : {}) };
  }
  // Whether they are in one room: what whoever has the say has told, or whether most of them come from one address
  together() { const g = this.g; if (typeof g.want.room === 'boolean') return g.want.room; const l = this.all().map(w => this.who(w)).filter(a => a.team), n = {}; for (const a of l) n[a.home] = (n[a.home] || 0) + 1; return l.length > 1 && Math.max(...Object.values(n)) > l.length / 2; }
  // acts: only to whoever has the say
  news(acts) { for (const w of this.all()) if (!acts || this.says(this.who(w))) try { w.send(J({ friends: this.about(w) })); } catch {} }

  async webSocketMessage(ws, text) {
    if (!this.g) return this.drop(ws, 4010, 'over'); const a = this.who(ws), now = Date.now(); this.u.messages++; a.n++;
    if (this.spent() || now >= this.g.until) return this.shut(now >= this.g.until ? 'over' : 'busy');
    // A link that never stops is closed
    const p = this.pace.get(ws) || { n: 60, at: now }; p.n = Math.min(60, p.n + (now - p.at) / 200) - 1; p.at = now; this.pace.set(ws, p);
    const brings = typeof text === 'string' && text.startsWith('{"had":') && a.team && !a.had; if (typeof text !== 'string' || text.length > (brings ? MOST.brought + 20 : MOST.size) || a.n > MOST.each || p.n < 0) { this.drop(ws, 4008, 'too much'); this.left(); return this.save(); }
    ws.serializeAttachment(a); let m = null; try { m = JSON.parse(text); } catch {} if (!m || typeof m !== 'object') return this.save();
    // Which device a page is comes before anything it says after that
    if (m.in && typeof m.in === 'object') { const p = this.comes(ws, m.in); this.saying.set(ws, p); await p.catch(e => console.error(e)); if (this.saying.get(ws) === p) this.saying.delete(ws); if (this.g) this.save(); return; }
    if (this.saying.has(ws)) await this.saying.get(ws).catch(() => {}); if (!this.g || this.gone.has(ws)) return; const b = this.who(ws);
    if (b.door) { this.knock(ws, b, m); return this.save(); }
    const next = this.hear(ws, b, m); this.save(); if (next) await (this.g.phase === 'wait' ? this.swap(next) : this.again(next));
  }
  // What one screen says. Gives back what to play next when it asks for another game
  hear(ws, a, m) {
    const g = this.g, f = m.friends;
    // There is no call in these games, whatever a page asks for
    if (m.rtc) return void ws.send(J({ rtc: { re: m.rtc.n, error: 'off' } }));
    if (m.door && typeof m.door === 'object') return void this.keeper(a, m.door);
    if (m.join && typeof m.join === 'object') return void this.join(ws, a, m.join);
    if (m.ans && typeof m.ans === 'object') return void this.answer(ws, a, m.ans);
    // The questions this device has had, once
    if (typeof m.had === 'string') { if (a.had || !this.team(a.team)) return; this.patch(ws, { had: 1 }); this.heard(a.team, m.had); if (g.phase !== 'play') this.news(true); return; }
    if (Number.isInteger(m.react) && m.react >= 0 && m.react < 8) { const p = this.pace.get(ws), now = Date.now(); if (now - (p.r || 0) > 400) { p.r = now; this.tell({ react: { k: m.react, n: this.team(a.team)?.n || '' } }); if (a.team) this.stirred(a.team); } return; }
    if (!f || typeof f !== 'object') return;
    if (typeof f.key === 'string') { if (f.key === g.key && !a.host) { this.patch(ws, { host: true }); g.lost = g.passed = 0; this.new_.add('g'); this.news(); } return; }
    if (typeof f.out === 'string') return void (a.host && this.out([f.out], a));
    // at: whether what was pressed is on the screen that is showing now
    const id = a.team, mine = !!this.team(id), at = p => Number.isInteger(p) && g.phase === 'play' && p === g.p; if (f.bye) return void this.bye(ws, a);
    if (mine && at(f.done)) { const x = this.asking(); if (x && this.has(id, x)) { this.a[id][x.from + x.i].d = 1; this.new_.add('a'); this.stirred(id); this.hurry(); } return; }
    if (mine && at(f.next) && this.resting()) { this.stirred(id); (g.pressed ||= {})[id] = 1; this.new_.add('g'); return void (this.enough() ? this.on() : this.stir()); }
    // Somebody who wasn't being waited for is there after all
    if (mine && f.here && g.quiet[id]) { this.stirred(id); return void (this.asking() ? this.hurry() : this.stir()); }
    if (mine && at(f.nudge)) return void this.nudge(id);
    if (mine && Number.isInteger(f.ha) && at(f.p)) return void this.laugh(id, f.ha);
    if (mine && 'like' in f && g.phase !== 'play') { const x = typeof f.like === 'string' && gameOf(f.like); if (x) g.likes[id] = x.id; else delete g.likes[id]; this.new_.add('g'); return void this.news(); }
    // Somebody would like more time to answer. Whoever has the say is asked, and can give it in the middle of a game
    if (mine && f.more && !g.want.slow && !this.says(a)) { const n = this.team(id).n; this.tell({ game: { more: n } }, a => this.says(a)); return void ws.send(J({ game: { say: `${this.boss() || 'Somebody'} has been asked for more time` } })); }
    if (!this.says(a)) return;
    if (typeof f.slow === 'boolean') return void this.unhurried(f.slow); if (typeof f.room === 'boolean') { g.want = { ...g.want, room: f.room }; this.new_.add('g'); return void this.news(); }
    // While they decide whether something counts, the answer stays
    if (Number.isInteger(f.hold) && at(f.hold)) return void this.deciding(!f.no);
    if (f.start && g.phase === 'wait' && g.teams.length) { if (this.few(g.want)) return void this.news(); return void this.start(); }
    if (f.again && g.phase === 'end') { const w = wanted(f.again) || g.want; return this.few(w) ? void this.news() : w; }
    if (f.swap && g.phase === 'wait') return wanted(f.swap);
    if (g.phase !== 'play') return; const by = this.team(id)?.n || g.by; if (Array.isArray(f.join) && at(f.p)) return void this.pair(f.join); if (Number.isInteger(f.right) && at(f.p)) return void this.right(f.right);
    if (at(f.skip)) { const x = this.asking(); if (!x && !this.out_()) return; if (x) { while (g.plan[g.p][0] !== 'told') g.p++; this.tell({ game: { say: `${by} skipped that one` } }); } return void this.on(); }
    if (f.stop) { this.keep(); while (g.plan[g.p + 1][0] !== 'win') g.p++; this.tell({ game: { say: `${by} has stopped the game` } }); this.on(); }
  }
  enough() { const { need, n } = this.pressing(); return n >= need && this.out_() && !this.held_(); }
  // Whoever has the say is deciding whether something counts. on: they begin, or have done
  held_() { return (this.g.hold || 0) > Date.now(); }
  deciding(on) {
    const g = this.g, now = Date.now(); if (g.plan[g.p][0] !== 'told' || !this.out_() || on && g.holds >= 6) return; g.hold = on ? now + DECIDE : 0; if (on) g.holds = (g.holds || 0) + 1; g.due = g.next = Math.max(g.due, now + (on ? DECIDE : 4000)); this.new_.add('g'); if (!on && this.enough()) return void this.on(); this.stir(); this.wake();
  }
  // Whether there are too few people for a game that needs some to write and one to choose
  few(want) { const g = this.g, need = gameOf(want.quiz).needs || 0, no = this.here().length < need; g.no = no ? 'few' : g.no === 'few' ? '' : g.no; this.new_.add('g'); return no; }
  // Usual time to answer, or plenty of it, from this moment on
  unhurried(slow) {
    const g = this.g, x = this.asking(); if (!!g.want.slow === slow) return; g.want = { ...g.want, slow: slow || undefined }; if (!slow) delete g.want.slow; this.new_.add('g'); if (g.phase === 'play' && slow) this.tell({ game: { say: 'Plenty of time from here on' } });
    if (x && slow) { const len = x.from ? VOTE[1] : long(this.z[x.i], true), end = g.t.end + (len - g.t.len) * 1000; g.t = { end, len }; g.due = g.next = Math.max(g.next, end + 900); g.frame.timer = g.t; this.said_ = ''; this.hurry(); } this.news();
  }
  // Another game before the first has begun
  async swap(want) { const g = this.g; if (!g || g.phase !== 'wait') return; g.want = want; g.likes = {}; this.fresh_ = null; if (g.no === 'few') g.no = ''; g.frame = { ...this.top(), k: 'hold', join: true }; this.tell({ frame: g.frame }); this.news(); this.save('g'); }
  // Someone who presses Leave. Their points stay, in case they come back
  bye(ws, a) {
    const g = this.g, t = this.team(a.team); this.drop(ws, 1000, 'bye'); if (a.host && !this.hosts().length) g.lost = 1;
    if (t && !this.all().some(w => this.who(w).team === t.id)) { if (!g.pts[t.id] && !g.wins[t.id]) this.remove(t.id); delete g.likes[t.id]; this.tell({ game: { say: `${t.n} has left` }, teams: g.teams }); }
    this.new_.add('g'); this.left(); this.wake();
  }
  join(ws, a, j) {
    const g = this.g, n = named(j.n), on = id => this.all().some(w => w !== ws && this.who(w).team === id), no = why => ws.send(J({ team: null, friends: { ...this.about(ws), why } }));
    let t = typeof j.id === 'string' && this.team(j.id); const back = (id, x) => { if (!x || g.teams.length >= MOST.screens) return; delete g.away[id]; t = { id, n: x.n, c: this.colour() }; g.teams.push(t); if (x.w) g.wins[id] = x.w; if (x.h) this.h[id] = x.h; this.lists = this.fresh_ = null; this.new_.add('h'); if (g.phase === 'play') g.came[id] = g.p; this.tell({ game: { came: t.n, id } }, (b, w) => w !== ws); };
    // Somebody who had left between two games comes back as who they were
    if (!t && typeof j.id === 'string') back(j.id, g.away[j.id]); if (!t && n) { const [id, x] = Object.entries(g.away).find(([, x]) => this.QZ.typed.plain(x.n) === this.QZ.typed.plain(n)) || []; back(id, x); }
    // The same name, or one spelt much like it: the same person on another device, or somebody else, which only they can say. Nobody is asked whose own page has gone, or whose device has that name already
    if (!t && n) { const T = this.QZ.typed, p = T.plain(n), same = g.teams.find(t => T.plain(t.n) === p), twin = same || g.teams.find(t => t.id !== a.team && p.length > 3 && T.near(p, T.plain(t.n))); if (same && (same.id === a.team || same.id === g.d.in[a.dev]?.t || !on(same.id))) t = same; else if (twin && twin.id !== a.team && (same || !j.other)) return ws.send(J({ team: null, friends: { ...this.about(ws), why: j.other ? 'same' : 'twin', twin: { id: twin.id, n: twin.n } } })); }
    if (!t) {
      if (!n) return no('name'); const old = this.team(a.team);
      // A new name on the only screen of a team is a new name for the team
      if (old && !on(old.id)) { t = old; t.n = n; }
      else {
        if (g.teams.length >= MOST.screens) { const idle = g.teams.find(t => !g.pts[t.id] && !on(t.id)); if (!idle) return no('full'); this.remove(idle.id); }
        t = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 8), n, c: this.colour() }; g.teams.push(t); this.lists = this.fresh_ = null; if (g.phase === 'play') { g.came[t.id] = g.p; } this.tell({ game: { came: n, id: t.id } }, (b, w) => w !== ws);
      }
    }
    this.new_.add('g'); this.patch(ws, { team: t.id }); this.noted(ws); ws.send(J({ team: { id: t.id, n: t.n }, mine: this.said(t.id), res: { [this.rid()]: g.res?.[t.id] || {} } })); this.tell({ teams: g.teams }); this.news(); this.stir(); this.wake();
  }
  // The first of the twelve colours that nobody has
  colour() { const l = this.g.teams.map(t => t.c); let c = 0; while (l.includes(c)) c++; return c; }
  remove(id) { const g = this.g; g.teams = g.teams.filter(t => t.id !== id); for (const k of ['pts', 'wins', 'quiet', 'came', 'likes']) delete g[k][id]; delete this.a[id]; delete this.h[id]; this.lists = this.fresh_ = null; this.new_.add('h'); this.new_.add('g').add('a'); }
  // Whoever began the game takes people out: their devices, and their addresses unless that is this home's own
  out(ids, me) {
    const g = this.g, d = g.d, now = pick(LETTERS, 8);
    for (const id of ids.slice(0, 20)) {
      const t = this.team(id), devs = new Map(); if (!t || id === me.team || this.all().some(w => { const a = this.who(w); return a.host && a.team === id; })) continue;
      for (const [k, x] of Object.entries(d.in)) if (x.t === id) devs.set(k, '');
      for (const w of this.all()) { const a = this.who(w); if (a.team !== id) continue; const far = a.home && a.home !== me.home; if (far && !g.out.includes(a.home) && g.out.length < 40) g.out.push(a.home); devs.set(a.dev, far ? a.home : ''); }
      const had = { id, n: t.n, pts: g.pts[id] || 0, wins: g.wins[id] || 0 }; for (const [k, h] of devs) Door.remove(d, k, { n: '', t: id, tn: t.n, all: 1, g: now + id, h, had });
      for (const w of this.every()) if (devs.has(this.who(w).dev)) this.drop(w, 4003, 'out'); this.remove(id);
    }
    this.new_.add('g'); this.tell({ teams: g.teams }); this.news(); this.hurry();
  }

  // ---- Locking the game. The rules are in door.js. Outside, a link has 'door': 'wait' until its page has said which device it is, then 'new'
  view() { const g = this.g, l = this.all().map(w => this.who(w)), full = l.length >= MOST.screens; return { ...Door.view(g.d ||= Door.fresh(pick(LETTERS, 32), KNOCKS), h => { const a = h && l.find(a => a.home === h && a.team); return a ? this.team(a.team)?.n || '' : ''; }), ...(full ? { full: 1 } : {}) }; }
  noted(ws) { const d = this.g.d, a = this.who(ws), x = d.in[a.dev]; if (a.door || !a.dev || !(a.on || a.team || a.host) || (x && (!a.team || x.t === a.team))) return; Door.came(d, a.dev, a.dev, a.team); this.new_.add('g'); }
  async comes(ws, m) {
    const g = this.g, place = String(m.place || ''), old = await Door.signed(g.d, sha, 'place', place); if (this.g !== g || this.gone.has(ws)) return; const a = this.who(ws);
    if (old && old !== a.dev) this.patch(ws, { dev: old, key: place.split('.')[1] }); else if (place && !old) ws.send(J({ place: a.dev + '.' + a.key, keep: 1 })); if (m.on) this.patch(ws, { on: 1 });
    const dev = old || a.dev; if (!a.host && g.d.out[dev]) { this.drop(ws, 4003, 'out'); return this.left(); }
    if (!a.host && !Door.may(g.d, dev)) return this.shutOut(ws); if (a.door) this.letIn(ws); this.noted(ws);
  }
  told(ws) { const a = this.who(ws); ws.send(J({ door: { ...Door.told(this.g.d, a.dev, gameOf(this.g.want.quiz).name, a.home), ...(this.g.phase === 'play' ? { on: 1 } : {}) } })); }
  shutOut(ws) { const { team, on, ...a } = this.who(ws); ws.serializeAttachment({ ...a, door: 'new', since: Date.now() }); this.told(ws); this.wake(); }
  // say: its page has been waiting, and hasn't just said which device it is
  letIn(ws, say) { if (this.all().length >= MOST.screens) return this.drop(ws, 4000, '503 full'); this.patch(ws, { door: undefined, since: undefined }); ws.send(J({ door: null, ...(say ? { say: 1 } : {}) })); this.welcome(ws); }
  // What a screen outside says: the key of whoever began the game, or a name to ask with
  knock(ws, a, m) {
    const g = this.g, n = typeof m.ask === 'string' && named(m.ask);
    if (typeof m.friends?.key === 'string' && m.friends.key === g.key) { this.patch(ws, { host: true }); Door.admit(g.d, a.dev, a.dev); this.new_.add('g'); this.letIn(ws); return this.news(); }
    if (a.door !== 'new' || !n) return; if (!Door.ask(g.d, a.dev, n, a.home)) { this.patch(ws, { since: Date.now() }); this.new_.add('g'); this.wake(); this.news(); } this.told(ws);
  }
  lock(on) {
    const g = this.g, d = g.d, here = this.all().map(w => [w, this.who(w)]), devs = here.filter(([, a]) => a.on || a.team || a.host || d.in[a.dev]).map(([, a]) => [a.dev, a.dev, a.team]); if (!!d.on === on) return; this.new_.add('g');
    if (on) { Door.lock(d, devs); for (const [w, a] of here) if (!d.in[a.dev] && !a.host) this.shutOut(w); } else { Door.unlock(d); for (const w of this.outside()) if (this.who(w).door === 'new') { this.letIn(w, true); this.noted(w); } }
  }
  // From whoever began the game, or is standing in: {lock}, {let} and {no}. Only the one who began it can take people out, {out, lock}, and let them back, {back}
  keeper(a, m) {
    const g = this.g, d = g.d, at = dev => this.outside().filter(w => this.who(w).dev === dev); if (!this.says(a)) return;
    if (a.host && Array.isArray(m.out)) this.out(m.out.map(String), a); if (typeof m.lock === 'boolean') this.lock(m.lock); if (typeof m.free === 'boolean') { g.free = m.free; if (g.phase !== 'wait') this.lock(!m.free); }
    if (typeof m.let === 'string' && d.asks[m.let] && this.all().length < MOST.screens) { Door.admit(d, m.let, m.let); for (const w of at(m.let)) { this.letIn(w, true); this.patch(w, { on: 1 }); } }
    if (typeof m.no === 'string' && Door.refuse(d, m.no)) for (const w of at(m.no)) { this.patch(w, { since: Date.now() }); this.told(w); }
    if (a.host && typeof m.back === 'string') for (const k of Door.together(d, m.back)) { const { had: t, h } = d.out[k]; Door.admit(d, k, k, t?.id); g.out = g.out.filter(x => x !== h); if (t && !this.team(t.id) && g.teams.length < MOST.screens) { g.teams.push({ id: t.id, n: t.n, c: this.colour() }); if (t.pts) g.pts[t.id] = t.pts; if (t.wins) g.wins[t.id] = t.wins; this.tell({ teams: g.teams }); } }
    this.new_.add('g'); this.wake(); this.news();
  }
  webSocketClose(ws) { this.gone.add(ws); try { ws.close(1000); } catch {} const a = this.who(ws), d = this.g?.d; if (a.door && d?.asks[a.dev] && !this.outside().some(w => this.who(w).dev === a.dev)) delete d.asks[a.dev]; if (this.g) { this.left(); this.save('g'); } }
  webSocketError(ws) { return this.webSocketClose(ws); }
  // With nobody here a game that has begun soon closes. One that hasn't waits for its people
  left() { const g = this.g; if (!this.hosts().length) { if (!g.lost) { g.lost = Date.now(); this.new_.add('g'); this.wake(); } } if (!this.all().length && g.phase !== 'wait' && !g.empty) { g.empty = Date.now() + MOST.empty; this.new_.add('g'); this.wake(); } else { this.news(); this.hurry(); } }

  // ---- The running of it. g.plan: what comes, one screen after another. g.p: where it is. g.due: when that screen has had its time. g.next: when it goes
  start() {
    const g = this.g, now = Date.now(), slow = g.want.slow, on = new Set(this.all().map(w => this.who(w).team));
    // Whoever has gone isn't in the next game until they come back
    for (const t of g.k ? g.teams.filter(t => !on.has(t.id)) : []) { g.away[t.id] = { n: t.n, w: g.wins[t.id] || 0, h: this.h[t.id] || '' }; this.remove(t.id); } if (g.k) this.tell({ teams: g.teams }); this.deal(); const l = this.z, lasts = () => 60000 + l.reduce((n, q) => n + long(q, slow) * 1000 + 900 + BEAT + telling(q, 8, false, true, slow, this.together()) + (['bluff', 'would'].includes(q.y) ? VOTE[+!!slow] * 1000 + 900 + LONGEST : 0), 0);
    // It has to be over before its time is up, however slowly it goes
    while (l.length > 1 && now + lasts() > g.end - MIN) l.pop();
    g.res = {}; g.plan = [['title']]; l.forEach((q, i) => {
      for (let k = 1; k <= this.QZ.stages(q); k++) g.plan.push(['q', i, k]); if (safe(() => this.QZ.phases(q), ['ask']).includes('vote')) g.plan.push(['vote', i]);
      g.plan.push(['told', i]);
    }); g.plan.push(['win'], ['end']);
    this.a = {}; Object.assign(g, { k: g.k + 1, phase: 'play', until: g.end, p: -1, pts: {}, was: {}, no: '', fast: 0, quiet: {}, came: {}, likes: {}, best: [], also: {}, turns: {}, reads: {}, hold: 0, lines: null }); this.new_.add('z').add('a'); this.on(); this.news();
    if (g.left === 0) this.tell({ game: { say: 'This is probably the last game today. There are more tomorrow' } });
  }
  rid() { return 'g' + this.g.k; }
  // Whose turn it is to be the one the others write about: somebody who is here, and has been the fewest times
  turn(q) { const g = this.g, l = this.here(), t = (l.length ? l : g.teams.map(t => t.id)).map((id, i) => [g.turns[id] || 0, i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[2]; g.turns[t] = (g.turns[t] || 0) + 1; const n = this.team(t)?.n || ''; q.x = { ...q.x, who: t, n }; q.t = q.t.replaceAll('{n}', n); this.new_.add('z'); }
  // The people to choose from are the ones who are here
  people(q) { const on = new Set(this.all().map(w => this.who(w).team)); q.x = { ...q.x, from: 'names', names: this.g.teams.filter(t => on.has(t.id)).map(t => t.n) }; this.new_.add('z'); }
  // The last moment of a question or a vote: who has let it go by, and who has typed the truth and not been told yet
  close(x, at) {
    if (!x.from && at[2] < this.QZ.stages(this.z[x.i])) return; this.silent(x); if (x.from || this.z[x.i].y !== 'bluff') return;
    for (const l of Object.values(this.a)) if (l[x.i]?.t) delete l[x.i].w; const k = this.QZ.kindOf(this.z[x.i]);
    for (const t of this.g.teams) { this.honest(t.id, x.i); const e = this.a[t.id]?.[x.i]; if (e?.tr) { e.t = k.knew(e.t, k.lie(e.t)) || e.t; delete e.tr; } }
  }
  // Puts up the next screen
  on() {
    const g = this.g, now = Date.now(), at = g.plan[g.p]; this.keep(); const x = this.asking(); if (x) this.close(x, at); g.p++; g.pressed = {}; g.fun = {}; g.from = g.rev = g.hold = g.holds = 0; this.poked = new Set();
    // When everyone has answered, the clues that are left are passed over
    if (g.fast && at?.[0] === 'q') while (g.plan[g.p]?.[0] === 'q' && g.plan[g.p][1] === at[1]) g.p++; g.fast = 0;
    if (['card', 'win'].includes(g.plan[g.p][0]) && (g.teams.length < 2 || !this.ranks().length)) while (g.plan[g.p][0] !== 'end') g.p++;
    const [k, i, s] = g.plan[g.p], q = this.z[i], stages = q ? this.QZ.stages(q) : 1;
    if (k === 'q' && s === 1) { if (q.y === 'would') this.turn(q); if (q.y === 'likely') this.people(q); const len = long(q, g.want.slow); g.open = now; g.t = { end: now + len * 1000, len }; }
    if (k === 'q' && s > 1) this.held(i, s - 1);
    if (k === 'vote') { const len = VOTE[+!!g.want.slow]; g.t = { end: now + len * 1000, len }; }
    if (k === 'told') { this.count(i, q); g.rev = now; if (q.id !== undefined) { g.seen = [...g.seen.filter(x => x !== q.id), q.id].slice(-400); this.fresh_ = null; } }
    if (k === 'end') { g.phase = 'end'; g.until = Math.min(g.end, now + MOST.after); g.passed = 0; const l = this.table(), top = l[0]?.s || 0; if (top > 0 && l.length > 1) for (const t of l) if (t.s === top) g.wins[t.id] = (g.wins[t.id] || 0) + 1; }
    g.frame = this.frame(k, i, s);
    // from: when the answer is out, and pressing Next counts
    const last = k === 'told' && !g.plan.slice(g.p).some(x => x[0] === 'q'), shows = k === 'told' ? Math.min(LONGEST, unfolds(this.QZ, q, g.frame.r)) : 0, slow = shows || (k === 'told' ? BEAT : 0), ms = k === 'q' ? s < stages ? (g.t.end - g.open) / (stages + .6) : g.t.end - now + 900 : { title: g.k > 1 ? 3600 : 5200, vote: (g.t?.len || 0) * 1000 + 900, told: q && slow + telling(q, g.lines?.length || 0, last, this.here().length > 1, g.want.slow, this.together()), board: 5000, card: 1500, win: 8200, end: 0 }[k];
    g.from = k === 'told' ? now + slow : 0; g.due = g.next = ms ? Math.round(now + ms) : 0; this.new_.add('g'); this.tell({ frame: g.frame }); if (k === 'end') this.news(); this.said_ = ''; k === 'vote' ? this.hurry() : this.stir(); this.wake();
  }
  async alarm() {
    const g = this.g, now = Date.now(); if (!g) return; this.u.steps++; if (this.look && now >= this.look - 40) { this.look = 0; if (g.phase === 'play' && !(g.next && now >= g.next - 40)) this.hurry(); }
    if (now >= g.until || (g.empty && now >= g.empty) || this.spent()) return this.shut(g.phase === 'wait' ? 'late' : g.phase === 'play' && now >= g.until ? 'time' : 'over');
    // The ones outside who have waited long enough
    for (const w of this.outside()) { const a = this.who(w); if (now >= a.since + WAIT - 40) { delete g.d.asks[a.dev]; this.new_.add('g'); this.drop(w, 4003, 'outside'); this.news(); } }
    if (!g.passed && this.passing() < Infinity && this.gone_()) { g.passed = 1; this.new_.add('g'); this.news(); }
    // Nobody is stopped in the middle of a word when the time is up
    if (g.phase === 'play' && g.next && now >= g.next - 40 && this.writing(now)) { g.next = now + 1200; this.wake(); return this.save('g'); }
    if (g.phase === 'play' && g.next && now >= g.next - 40) this.on(); else { if (g.phase === 'play') this.stir(); this.wake(); } this.save();
  }
  writing(now) { const g = this.g, x = this.asking(); return !!x && now < g.due + GRACE_ && this.here(x).some(id => { const e = this.a[id]?.[x.from + x.i]; return e?.w && now - g.open - e.at < 2500; }); }
  top() { const g = this.g, game = gameOf(g.want.quiz); return { v: 1, title: game.name, theme: game.theme || 'party', phones: true, cams: false, chat: false, sides: 'people', open: [], names: g.k ? [{ id: this.rid(), n: game.name }] : [] }; }
  frame(k, i, s) {
    const g = this.g, game = gameOf(g.want.quiz), top = this.top(), n = this.z.length, rid = this.rid(), QZ = this.QZ;
    if (k === 'title') return { next: g.p, ...top, k: 'title', c: 0, p: `${{ 5: 'Five', 10: 'Ten', 20: 'Twenty' }[n] || n} ${n === 1 ? 'question' : 'questions'}, about ${minutes(game, game.turns ? n : g.want.n, g.want.slow)} minutes`, h: game.name, art: game.art, rules: [...({ bluff: ['Make up an answer that sounds true', 'Then find the real one', 'A point for that, and one for everyone you fool'], would: ['Each question is about one of you. The others write an answer for that person', 'That person chooses the truest, or the funniest. The others guess which', 'A point for the writer, and for every right guess'] }[game.id] || ['Answer on your own screen', game.rules?.speed ? 'The quicker you’re right, the more you get. The quickest gets one more' : game.id === 'crowd' ? 'You score when most people say the same as you' : 'It moves on when everyone has answered']), ...(n > 2 && !game.turns ? ['Later questions are worth more'] : [])] };
    if (k === 'card') return { ...top, k: 'card', p: 'That’s all of them', h: 'Final scores coming up', art: 8 };
    if (k === 'win') return { ...top, k: 'win', at: Date.now(), win: this.ranks(), cfg: { sides: 'people', rounds: [], questions: n, brief: g.teams.filter(t => g.pts[t.id] || !g.quiet[t.id]).map(t => t.n).slice(0, 12) }, next: g.p };
    if (k === 'board' || k === 'end') return { ...top, k: 'board', h: k !== 'end' ? 'Scores so far' : this.ranks().length ? 'Final scores' : 'Nobody scored', ...(k === 'end' ? { last: true, best: this.funniest() } : {}), rows: this.rows(k === 'end') };
    const q = this.z[i], on = k === 'told', vote = k === 'vote', many = QZ.stages(q), seed = `${g.code}/${rid}/${i}`, y = q.y ? safe(() => QZ.ask(q, on || vote ? many : s, seed), {}) : {}, l = on || vote ? this.entries(i) : [], votes = on ? this.entries(i, 'v-') : [];
    const f = { ...top, k: 'q', c: i % 10, rid, i, top: `${this.ends(i) ? '' : game.name + (/[?!.]$/.test(game.name) ? ' ' : ': ')}${i + 1} of ${n}${this.times(i) > 1 ? `${this.ends(i) ? ': the last one' : ''}, ${WORTH[this.times(i)]}` : ''}`, ...(this.times(i) > 1 ? { times: this.times(i) } : {}), t: q.t || '', ...(q.m ? { m: q.m } : {}), ...(on && q.am ? { am: q.am } : {}), ...(this.ends(i) ? { fin: 1 } : {}), ...(q.y === 'would' ? { act: { team: q.x.who, n: q.x.n } } : {}), ...(on && this.ends(i) ? {} : { score: this.table().map(t => [t.id, t.n, t.s, on ? Math.round((t.s - (g.had[t.id] || 0)) * 100) / 100 : 0]) }), ...(q.o ? { o: q.o } : {}), ...y, ...(q.y ? { v: null } : {}), ...(many > 1 ? { stage: on || vote ? many : s } : {}) };
    if (on) {
      const m = g.marks; Object.assign(f, { ans: { a: q.a, ...(q.id === undefined ? {} : { had: q.id }), ...(q.or ? { or: q.or } : {}), ...(q.n ? { n: q.n } : {}) } }, q.y ? safe(() => QZ.tell(q, l, votes), {}) : {});
      if (f.r) { const said = new Set([...l, ...votes].map(e => e.id)); f.r.s = g.teams.filter(t => said.has(t.id)).map(t => [t.n, Math.round((m[t.id] || 0) * 1000) / 1000]); delete f.r.wait; }
      this.found(i, q, f, l); return { ...f, ...this.got(q, l, m), next: g.p, ...(unfolds(QZ, q, f.r) ? { rev: g.rev } : { beat: 1 }), ...(this.reader() ? { read: this.team(this.g.reader)?.n } : {}), ...(g.lines.length && !['bluff', 'poll', 'would'].includes(q.y) ? { said: g.lines.map(x => [x.k, x.n, x.t]) } : {}) };
    }
    const one = { k: i + 1, only: i }, gap = Array(i).fill(null); f.timer = g.t;
    if (vote) return { ...f, phase: 'vote', v: safe(() => QZ.kindOf(q).gallery(q, l, seed), { l: [] }), open: [{ id: 'v-' + rid, ...one }] };
    return { ...f, open: [{ id: rid, ...one, ...(q.o ? { o: [...gap, q.o] } : {}), ...(y.y ? { d: [...gap, { y: y.y, d: y.d }] } : {}) }] };
  }
  // How many got it, and the quickest of them
  got(q, l, m) {
    const k = this.QZ.kindOf(q); if (!l.length || k.pointless || k.counts || ['bluff', 'would'].includes(q.y) || l.some(e => m[e.id] > 0 && m[e.id] < 1)) return {};
    const yes = l.filter(e => m[e.id] >= 1), f = yes.filter(e => e.at > 0).sort((a, b) => a.at - b.at)[0]; return { got: { n: yes.length, of: l.length, ...(f && yes.length > 1 ? { first: f.n, ms: f.at } : {}) } };
  }

  // ---- Answers. a[team][question] is {t what it said, at ms after it was asked, h what it had said as each clue came}. Votes are under 'v-' and the question
  asking() { const g = this.g, x = g.phase === 'play' ? g.plan[g.p] : null; return x && (x[0] === 'q' || x[0] === 'vote') ? { i: x[1], from: x[0] === 'vote' ? 'v-' : '' } : null; }
  said(id) { const o = {}, r = this.rid(); for (const [k, x] of Object.entries(this.a[id] || {})) { const v = k.startsWith('v-') ? 'v-' : ''; (o[v + r] ||= {})[k.slice(v.length)] = x.t; } return o; }
  answer(ws, a, m) {
    const x = this.asking(), r = String(m.r).slice(0, 40), t = typeof m.t === 'string' ? m.t.slice(0, MOST.answer) : '', id = a.team; if (!this.team(id)) return;
    if (!x || r !== x.from + this.rid() || m.q !== x.i) return ws.send(J({ shut: { r, q: Number.isInteger(m.q) ? m.q : 0 } }));
    const l = this.a[id] ||= {}, k = x.from + x.i, was = l[k];
    // w: its page says that somebody is still typing
    if (was?.t !== t) { if (J(this.a).length + t.length > MOST.stored) return; l[k] = { t, at: Date.now() - this.g.open, ...(m.w ? { w: 1 } : {}), ...(was?.h ? { h: was.h } : {}) }; this.new_.add('a'); if (!x.from && this.QZ.stages(this.z[x.i]) > 1) l[k].s = this.g.plan[this.g.p][2]; } else if (was?.w && !m.w) { delete was.w; this.new_.add('a'); }
    if (!x.from && !m.w) this.honest(id, x.i);
    ws.send(J({ kept: { r, q: x.i, t } })); this.tell({ ans: { r, q: x.i, t } }, (b, w) => w !== ws && b.team === id); this.stirred(id); this.hurry();
  }
  // What every team had said when the next clue came is kept, so that an answer can't claim to have been sooner
  held(i, s) { for (const l of Object.values(this.a)) if (l[i]) { l[i].h = { ...l[i].h, [s]: l[i].t }; this.new_.add('a'); } }
  // Somebody who has typed the truth where a lie is wanted has still to make one up, and has nothing to choose afterwards
  has(id, x) { const e = this.a[id]?.[x.from + x.i]; if (this.z[x.i]?.y === 'would' && (x.from ? this.z[x.i].x.who !== id && this.others(id, x.i) < 2 : this.z[x.i].x.who === id)) return true; return !!x.from && this.knows(id, x.i) || !e?.tr && !!String(e?.t || '').replace(/^(?:\d+\||✓[^\n]*\n?)/, '').trim(); }
  // How many answers somebody else wrote there are to guess from
  others(id, i) { const k = this.QZ.kindOf(this.z[i]), l = this.entries(i), own = k.gallery(this.z[i], l.filter(e => e.id === id), '').l[0]?.k; return k.gallery(this.z[i], l, '').l.filter(o => o.k !== own).length; }
  knows(id, i) { return this.z[i]?.y === 'bluff' && String(this.a[id]?.[i]?.t || '').startsWith('✓'); }
  // Whether what a team has just finished typing is the truth. Its own screens are told, and nobody else's
  honest(id, i) {
    const q = this.z[i], k = q?.y === 'bluff' && this.QZ.kindOf(q), e = this.a[id]?.[i]; if (!k || !e?.t) return; const t = k.lie(e.t), is = safe(() => k.known(q, t), false); if (is === !!e.tr && !is) return; this.new_.add('a');
    if (is) { e.tr = 1; delete e.d; this.tell({ truth: { r: this.rid(), q: i, t } }, b => b.team === id); } else delete e.tr;
  }
  // Somebody who does something isn't quiet any more
  stirred(id) { const g = this.g; if (g.quiet[id]) { delete g.quiet[id]; this.new_.add('g'); } }
  // Whoever let a question go by isn't waited for from then on, until they do something
  silent(x) { const g = this.g; for (const id of this.here(x)) if (!this.a[id]?.[x.from + x.i]?.t && !this.has(id, x)) { g.quiet[id] = 1; this.new_.add('g'); } }
  // The teams there are to wait for: here now, not only just come, and not silent since the last question
  here(x) { const g = this.g, on = new Set(this.all().map(w => this.who(w).team)); return g.teams.map(t => t.id).filter(id => on.has(id) && (x && this.has(id, x) || !g.quiet[id] && !(x && g.came[id] === g.p))); }
  // When a team has finished with its answer, in ms, or 0 when it has none and Infinity when only Done will say
  finished(id, x) {
    if (!this.has(id, x)) return 0; const e = this.a[id]?.[x.from + x.i]; if (!e) return this.g.open; const at = this.g.open + e.at, y = kindId(this.z[x.i]); if (e.d || x.from || PRESS.has(y)) return at;
    return TYPED.has(y) && !e.w ? at : SETTLE[y] === 0 ? Infinity : at + (SETTLE[y] || 4000);
  }
  // Goes on as soon as everyone has finished. Whoever is still thinking has all the time there is
  hurry() {
    const g = this.g, x = this.asking(); if (!x) return; const stay = x.from || PRESS.has(kindId(this.z[x.i])) ? STAY[+!!gameOf(g.want.quiz).rules?.speed] : SOON, now = Date.now(), l = this.here(x), at = l.map(id => this.finished(id, x)); let next = g.due, fast = 0;
    if (l.length && at.every(t => t && t < Infinity)) { const all = Math.max(now, Math.max(...at) + stay); if (all < next) { next = all; fast = 1; } }
    // The strip says who has finished as they do
    const soon = at.filter(t => t > now && t < next); const look = soon.length ? Math.min(...soon) : 0, moved = look !== this.look; this.look = look;
    if (moved && next === g.next && fast === g.fast) this.wake();
    if (next !== g.next || fast !== g.fast) { g.next = next; g.fast = fast; this.new_.add('g'); this.wake(); } this.stir();
  }
  // Whether the answer on the screen has come up in full
  out_() { return this.g.plan?.[this.g.p]?.[0] !== 'told' || Date.now() >= (this.g.from || 0) - 400; }
  // Two answers that mean the same are counted together, by whoever has the say. l: their places in the list
  pair(l) {
    const g = this.g, [k, i] = g.plan[g.p], q = this.z[i]; if (k !== 'told' || !this.out_() || !this.QZ.kindOf(q).joins) return; const had = g.frame.r?.l || [], [a, b] = l.map(n => Number.isInteger(n) && had[n]); if (!a || !b || a === b || (q.x.same || []).length > 30) return;
    q.x = { ...q.x, same: [...(q.x.same || []), [a.t, b.t]] }; this.recount(i, q);
  }
  // A wrong answer that whoever has the say takes for right counts as the answer, for everyone who gave it. In Strange but true it is the truth, and whoever chose it has found it
  right(k) {
    const g = this.g, [w, i] = g.plan[g.p], q = this.z[i], x = g.lines?.find(x => x.k === k); if (w !== 'told' || !this.out_() || !x || !MENDED.has(kindId(q)) || (g.also[i]?.ids || []).length > 30) return; const l = g.frame.r?.l || [], o = g.also[i] ||= { ids: [], v: {} };
    o.ids.push(...x.ids); if (q.y === 'bluff' && l[k]) o.v[l[k].k] = l.find(o => o.yes)?.k; this.recount(i, q, { ...g.pts }); this.tell({ game: { say: `“${x.t}” is right too` } });
  }
  // The question on the screen is marked again, and everyone's laughs stay with what they laughed at. least: what each has at least, so that counting something as right costs nobody a point
  recount(i, q, least = {}) {
    const g = this.g, was = g.lines || [], fun = Object.entries(g.fun || {}).map(([k, l]) => [was.find(x => x.k === +k)?.ids[0], l]); g.pts = { ...g.had }; this.count(i, q); for (const [id, n] of Object.entries(least)) if (this.team(id)) g.pts[id] = Math.max(g.pts[id] || 0, n); g.hold = 0; g.frame = this.frame('told', i); g.fun = {};
    for (const [id, l] of fun) { const x = g.lines.find(x => x.ids.includes(id)); if (x) g.fun[x.k] = [...new Set([...(g.fun[x.k] || []), ...l])]; }
    g.due = g.next = Math.max(g.due, Date.now() + 6000); this.new_.add('z').add('g'); this.tell({ frame: g.frame, fun: this.laughs() }); this.said_ = ''; this.stir(); this.wake();
  }
  // ---- What everyone sees of the others while they wait: who has finished, who hasn't, when it goes on, and how many have pressed Next
  resting() { const k = this.g.phase === 'play' && this.g.plan[this.g.p]?.[0]; return ['title', 'told', 'win', 'card', 'board'].includes(k); }
  pressing() { const g = this.g, l = this.here(), n = l.filter(id => g.pressed?.[id]).length; return { n, need: Math.max(1, Math.floor(l.length / 2) + 1) }; }
  stir() {
    const o = this.g.phase === 'play' && this.pacing(); if (!o) return; const t = J(o); if (t === this.said_) return; this.said_ = t; this.tell({ pace: o });
  }
  pacing() {
    const g = this.g, x = this.asking(), now = Date.now(), o = { p: g.p };
    if (x) { const l = this.here(x), done = l.filter(id => { const t = this.finished(id, x); return t && t <= now; }); Object.assign(o, { in: done, wait: l.filter(id => !done.includes(id)), end: g.t.end, len: g.t.len, ...(g.fast ? { on: g.next } : {}) }); }
    else if (this.resting()) Object.assign(o, this.pressing(), g.plan[g.p][0] === 'told' ? { from: g.from, end: g.due, ...(this.held_() ? { hold: this.boss() } : {}) } : {}); else return null;
    o.off = g.teams.map(t => t.id).filter(id => !this.here(x).includes(id)); return o;
  }
  // Someone who has finished gives the ones who haven't a nudge, once in each question
  nudge(id) {
    const x = this.asking(), t = this.team(id); if (!x || !this.has(id, x) || (this.poked ||= new Set()).has(id)) return; const l = this.here(x).filter(i => { const t = this.finished(i, x); return !t || t > Date.now(); }); if (!l.length) return;
    this.poked.add(id); this.tell({ poke: { n: t.n } }, a => l.includes(a.team));
  }

  // ---- What people said that was wrong, for everyone to laugh at. g.lines: [{k number, n names, ids, t what they said, f how many it fooled}]
  found(i, q, f, l) {
    const g = this.g, y = kindId(q); g.lines = [];
    if (y === 'bluff') { (f.r?.l || []).forEach((o, k) => { if (!o.yes && o.n.length) g.lines.push({ k, n: o.n, ids: g.teams.filter(t => o.n.includes(t.n)).map(t => t.id), t: o.t, f: o.f.length }); }); return; }
    if (y === 'poll' || y === 'would') { (f.r?.l || []).forEach((o, k) => { g.lines.push({ k, n: o.n, ids: g.teams.filter(t => o.n.includes(t.n)).map(t => t.id), t: o.t, f: 0 }); }); return; }
    // Everybody's number is on the line already
    if (!TYPED.has(y) || y === 'number') return; const by = new Map(), kind = q.y ? this.QZ.kindOf(q) : null;
    for (const e of l) { if (g.marks[e.id] > 0) continue; const t = String((kind ? safe(() => kind.text(f.d, e.v), '') : e.v) || '').replace(/\s+/g, ' ').replace(/ \((clue|step) \d+\)$/, '').trim().slice(0, 60); if (!t) continue; const k = t.toLowerCase(), o = by.get(k); if (o) { o.n.push(e.n); o.ids.push(e.id); } else by.set(k, { t, n: [e.n], ids: [e.id], f: 0 }); }
    // Those that fewer people said come first, and the longer ones, which are more likely to be somebody's own idea
    g.lines = [...by.values()].sort((a, b) => a.n.length - b.n.length || Math.min(30, b.t.length) - Math.min(30, a.t.length)).slice(0, 4).map((o, k) => ({ k, ...o }));
  }
  // Who reads aloud what people wrote, when they are in one room: whoever is here and has read the fewest times
  reader() { const g = this.g, l = this.here(); g.reader = ''; if (g.lines.length < 2 || l.length < 3 || !this.together()) return ''; const i = g.plan[g.p][1]; if (g.reads.at === i) return g.reader = g.reads.who; const n = id => g.reads[id] || 0, who = [...l].sort((a, b) => n(a) - n(b) || l.indexOf(a) - l.indexOf(b))[0]; Object.assign(g.reads, { [who]: n(who) + 1, at: i, who }); return g.reader = who; }
  laugh(id, k) { const g = this.g, x = g.lines?.find(x => x.k === k); if (g.plan?.[g.p]?.[0] !== 'told' || !x || x.ids.includes(id)) return; const l = (g.fun ||= {})[k] ||= []; if (l.includes(id)) return; l.push(id); this.stirred(id); this.new_.add('g'); this.tell({ fun: this.laughs() }); }
  // How many have laughed at each, and who gets a point for the most laughs
  laughs() { const g = this.g, best = this.best(); return { p: g.p, n: Object.fromEntries(Object.entries(g.fun || {}).map(([k, l]) => [k, l.length])), ...(best.length ? { best, pt: this.times(g.plan[g.p][1]) } : {}) }; }
  best() { const g = this.g, n = Object.fromEntries(Object.entries(g.fun || {}).map(([k, l]) => [k, l.length])), top = Math.max(0, ...Object.values(n)); return top && g.teams.length >= LAUGHS ? [...new Set((g.lines || []).filter(x => n[x.k] === top).flatMap(x => x.ids))] : []; }
  // The lines of the question that is going, kept for the end if anyone laughed. The one with the most laughs earns its point here
  keep() {
    const g = this.g, at = g.plan?.[g.p]; if (at?.[0] !== 'told' || !g.lines?.length) return; const q = this.z[at[1]], pt = this.times(at[1]); for (const id of this.best()) g.pts[id] = (g.pts[id] || 0) + pt;
    for (const x of g.lines) { const h = (g.fun?.[x.k] || []).length; if (h) g.best.push({ q: String(q.t || '').slice(0, 160), a: String(q.a || '').slice(0, 60), t: x.t, n: x.n.slice(0, 3), h, f: x.f, s: h * 3 + x.f * 2 + Math.min(1, x.t.length / 40) }); }
    g.best = g.best.sort((a, b) => b.s - a.s).slice(0, 8); g.lines = null;
  }
  funniest() { const out = [], had = {}; for (const { s, ...x } of this.g.best) { const n = x.n.join(); if (out.length < 3 && (had[n] || 0) < 2) { had[n] = (had[n] || 0) + 1; out.push(x); } } return out; }
  entries(i, from = '') {
    const q = this.z[i], n = this.QZ.stages(q);
    const also = this.g.also?.[i], right = also && String(q.y ? safe(() => this.QZ.kindOf(q).words(q), '') : q.a).split(' / ')[0];
    return this.g.teams.map(t => {
      const x = this.a[t.id]?.[from + i]; if (!x?.t) return null; let v = from || n < 2 ? x.t : honest(q, x.t, { s: x.s || Math.max(1, ...Object.keys(x.h || {}).map(k => +k + 1)), h: x.h }, n);
      if (also && from) v = also.v[v] || v; else if (also?.ids.includes(t.id)) v = (/^\d{1,2}\|/.exec(v)?.[0] || '') + right; return { id: t.id, n: t.n, v, at: x.at };
    }).filter(Boolean);
  }
  // What a question is worth, so that nobody is out of it before the end: one, then double, and three times for the last. In a game about the players it's the last turns that count double
  times(i) { const n = this.z.length, g = gameOf(this.g.want.quiz); if (g.turns) return n > 7 && i >= n / 2 ? 2 : 1; return n < 3 ? 1 : i === n - 1 ? 3 : i >= n * .4 ? 2 : 1; }
  // Whether a question is the last one of several
  ends(i) { return this.z.length > 1 && i === this.z.length - 1; }
  // The marks for one question, and the points they earn
  count(i, q) {
    const g = this.g; g.had = { ...g.pts };
    const l = this.entries(i), m = safe(() => { const m = this.QZ.marks(q, l, this.entries(i, 'v-')); return even(q, m, Math.max(0, ...Object.values(m))); }, {}), u = gameOf(g.want.quiz).rules || {}, k = this.times(i), r = { rules: k > 1 ? { ...u, pts: k * (+u.pts || 1) } : u }, own = { rules: u }, first = u.speed ? this.quickest(l, m) : ''; g.marks = {};
    for (const t of g.teams) { const e = l.find(e => e.id === t.id); g.marks[t.id] = m[t.id] || 0; g.pts[t.id] = (g.pts[t.id] || 0) + safe(() => this.QZ.points(q.x?.who === t.id || q.y === 'would' && !this.wrote(i, t.id) ? own : r, q.p > 3 ? { ...q, p: 3 } : q, g.marks[t.id], { at: e?.at || 0, len: g.t.len * 1000, said: !!e }), 0) + (t.id === first ? k : 0); this.earned(i, q, t.id, e); }
  }
  // An answer that is right clue by clue, or right in part: each team's own mark and points, as their page shows them. g.res[team][question]
  earned(i, q, id, e) {
    const g = this.g, k = this.QZ.kindOf(q), m = g.marks[id], by = this.QZ.stages(q) > 1, o = (g.res ||= {})[id] ||= {}, had = o[i]; delete o[i];
    if (e && m > 0 && (by || m < 1) && !k?.counts && !k?.mine) o[i] = [by ? 1 : m, Math.round((g.pts[id] - (g.had[id] || 0)) * 100) / 100];
    if (o[i] || had) this.tell({ res: { [this.rid()]: { [i]: o[i] || null } } }, b => b.team === id);
  }
  // Whether somebody wrote what was chosen in What would they say?
  wrote(i, id) { const v = this.a[this.z[i].x.who]?.['v-' + i]?.t, k = this.QZ.kindOf(this.z[i]).gallery(this.z[i], this.entries(i).filter(e => e.id === id), '').l[0]?.k; return !!v && v === k; }
  // In a game of speed the quickest right answer earns one more
  quickest(l, m) { const yes = l.filter(e => m[e.id] >= 1 && e.at > 0).sort((a, b) => a.at - b.at); return yes.length > 1 ? yes[0].id : ''; }
  table() { const g = this.g, l = g.teams.map(t => ({ id: t.id, n: t.n, s: g.pts[t.id] || 0 })).sort((a, b) => b.s - a.s); l.forEach((t, i) => { t.at = i && l[i - 1].s === t.s ? l[i - 1].at : i + 1; }); return l.map(t => ({ ...t, p: t.at + (l.filter(x => x.s === t.s).length > 1 ? '=' : '') })); }
  ranks() { const l = this.table().filter(t => t.s > 0); return [...new Set(l.map(t => t.at))].slice(0, 3).map(n => l.filter(t => t.at === n).map(t => t.n)); }
  rows(last) { const g = this.g, l = this.table(), was = g.was; g.was = Object.fromEntries(l.map(t => [t.id, [t.s, t.p]])); return l.map(t => ({ n: t.n, s: t.s, p: t.p, ...(was[t.id] ? { was: was[t.id][0], wp: was[t.id][1] } : {}), ...(last && g.k > 1 && g.wins[t.id] ? { x: `${g.wins[t.id]} ${g.wins[t.id] === 1 ? 'win' : 'wins'} so far` } : {}) })); }

  // ---- The next one, with the same people and the same link
  async again(want) {
    if (this.busy) return; this.busy = true; const u = this.u, had = { ...u }, from = Date.now();
    try {
      const o = await this.purse.again(this.g.code, this.used()); if (!this.g) return;
      if (o.no) { this.g.no = o.no; this.news(); return this.save('g'); }
      // Whatever came in while the purse was asked belongs to the new allowance, and every link may say as much as in the first game
      this.u = { from, last: from, joins: u.joins - had.joins, messages: u.messages - had.messages, steps: u.steps - had.steps, rows: u.rows - had.rows };
      for (const w of this.all()) this.patch(w, { n: 0 });
      Object.assign(this.g, { want, end: o.until, until: o.until, left: o.left === undefined ? undefined : Math.min(o.left, this.g.left ?? 9) }); this.start(); this.save();
    } finally { this.busy = false; }
  }
  // Closes for good: everyone is told, everything stored goes, and what wasn't used is given back
  async shut(why) {
    const code = this.g.code; this.g = null; this.u.rows += 10 * ROW; for (const w of this.ctx.getWebSockets()) this.drop(w, 4010, why); this.z = []; this.a = {};
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); await this.purse.close(code, this.used()).catch(e => console.error(e));
  }
}

// ---- What the Worker knows without asking: which games there are, and whether another can start. Every copy of the Worker has its own, for as long as it runs
const know = { rooms: new Map(), asks: 5, at: 0, pause: 20000, start: null, door: null, often: new Map(), shut: new Map(), leagues: fresh() };
// Whether an address has done something more than so many times in so many ms
const often = (k, most, ms = MIN) => { const now = Date.now(), l = know.often, x = l.get(k); if (l.size > 5000) l.clear(); if (!x || now > x.until) { l.set(k, { n: 1, until: now + ms }); return false; } return ++x.n > most; };
const until = (k, ms) => { if (know.shut.size > 5000) know.shut.clear(); know.shut.set(k, Date.now() + ms); }, still = k => know.shut.get(k) > Date.now();
const purse = env => env.PURSE.get(env.PURSE.idFromName('purse')), room = (env, code) => env.ROOM.get(env.ROOM.idFromName(code));
// Whether there is a game with this code. The purse is asked about one that isn't known here, five times quickly and then once in twenty seconds
async function find(env, code) {
  const now = Date.now(); if (still('over ' + code)) return 'over'; if (know.rooms.get(code) > now) return 'on';
  know.asks = Math.min(5, know.asks + (now - know.at) / know.pause); know.at = now; if (know.asks < 1) return 'wait'; know.asks--;
  const o = await purse(env).list(code); know.rooms = new Map(o.rooms); know.pause = o.pause; const u = know.rooms.get(code); if (u > now) return 'on'; if (u !== undefined) until('over ' + code, HOUR); return u === undefined ? 'none' : 'over';
}

// Answers a request about these games, or gives nothing when it is about something else. json makes an answer, ip is the address and owner() says whether the owner is asking
export async function friends(req, env, u, { json, ip, owner }) {
  const p = u.pathname, live = /^\/live\/([A-Z]{5})$/.exec(p)?.[1] || (p === '/' && u.searchParams.get('live')) || '', code = (u.searchParams.get('code') || '').toUpperCase();
  if (mine(live) && /^websocket$/i.test(req.headers.get('Upgrade') || '')) {
    // A page can't read why a link was refused, so the reason goes in the closing message. 4000 is worth another try, and 4010 isn't
    const no = (why, over) => { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.close(over ? 4010 : 4000, why); return new Response(null, { status: 101, webSocket: client }); }, one = live + ' ' + ip;
    if (still('out ' + one)) return no('out', true); if (still('full ' + live)) return no('503 full'); if (often('in ' + one, 20) || often('in ' + ip, 60)) return no('503 busy');
    const is = await find(env, live); if (is !== 'on') return is === 'wait' ? no('503 busy') : no(is, true);
    const r = await room(env, live).fetch('https://room/', { headers: { Upgrade: 'websocket', 'x-home': (await sha(live + ip)).slice(0, 16) } }); if (r.status === 101) return r;
    // What the game said is remembered, so that one that is full or over isn't asked again and again
    if (r.status === 503) { until('full ' + live, 10000); return no('503 full'); } if (r.status === 403) { until('out ' + one, MIN); return no('out', true); } until('over ' + live, HOUR); return no('over', true);
  }
  // These games come only by WebSocket: the other way in would keep an object awake
  if (mine(/^\/link\/([A-Z]{5})$/.exec(p)?.[1] || '')) return json({ error: 'live' }, 400);
  if (p === '/api/exists' && mine(code)) { const is = often('is ' + ip, 20) ? 'wait' : await find(env, code); return is === 'wait' ? json({ error: 'wait' }, 429) : json({ exists: is === 'on', ...(is === 'over' ? { over: true } : {}) }); }
  if (mine(code) || mine(/^\/(?:m|up)\/([A-Z]{5})\//.exec(p)?.[1] || '')) return json({ error: 'none' }, 404);
  if (p === '/api/owner/friends') { if (!await owner()) return json({ error: 'key' }, 403); const on = req.method === 'POST' ? (await req.json()).on === true : undefined; if (on !== undefined) { know.start = know.door = null; know.leagues = fresh(); } return json(await purse(env).owner(on)); }
  // Whether the home page has these games on offer: asked of the purse once a minute at most
  if (p === '/api/friends/door') { if (!(know.door?.until > Date.now())) know.door = { on: !['off', 'month'].includes((await purse(env).look()).no), until: Date.now() + MIN }; return json({ on: know.door.on }); }
  if (p === '/api/league') return leagues(req, env, know.leagues, { json, ip, often, until, still, sha });
  if (p !== '/api/friends') return;
  // While it is known that none can start, nothing is asked
  const now = Date.now(), k = know.start?.until > now ? know.start : null, learn = o => { if (o.for && o.no !== 'yours') know.start = { no: o.no || '', until: now + o.for }; return json(o.no ? { no: o.no } : { ok: true }); };
  if (k?.no) return json({ no: k.no }); if (req.method === 'GET') return k ? json({ ok: true }) : learn(await purse(env).look()); if (req.method !== 'POST') return json({ error: 'path' }, 404);
  const text = await req.text(); if (text.length > 1000) return json({ error: 'size' }, 413); const b = JSON.parse(text), want = wanted(b), by = named(b?.name); if (!want) return json({ error: 'quiz' }, 400); if (!by) return json({ error: 'name' }, 400);
  if (still('yours ' + ip)) return json({ no: 'yours' }); if (often('start ' + ip, 6)) return json({ no: 'busy' });
  const o = await purse(env).open(ip, String(b.device || ip).slice(0, 40)); if (o.no) { if (o.no === 'yours') until('yours ' + ip, o.for); return learn(o); }
  // When this fails its allowance isn't given back, as the game may be there all the same. It says so itself when it closes
  const key = await room(env, o.code).begin({ code: o.code, until: o.until, by, want, left: o.left }); if (!key) return json({ error: 'failed' }, 500);
  know.rooms.set(o.code, o.until); return json({ code: o.code, key });
}
