// Leagues: people in different places who play today's quiz each day and see how the others did. And how everyone did today, without a name.
// It all lives in the Purse object, which counts what it costs. leagues() answers the requests, and Leagues does what they ask.
import { named } from './friends.js';
import { purse_ } from './ask.js';

// ---- What it may cost. This part of the tenth is kept for leagues each month, and games with friends can't use it
export const KEPT = { gbs: 2000, req: 40000, rows: 1000000, hits: 80000, cpu: 400000 };
// What one request can use at most. gbs: a quarter of a second of the object, awake. rows: a result that goes into every league somebody can be in
export const EACH = { gbs: .032, req: 1, rows: 20, hits: 1, cpu: 10 };
const HOUR = 36e5, DAY = 24 * HOUR, ROW = 2;
export const TOP = {
  // Requests in a day: all of them, those that only look, and results from people who are in no league. So whoever is in a league can always send theirs. The day's part of the month is 1,290, and what is left over is for Workers that start and ask what is known, and for the nightly tidying
  all: 1200, look: 900, alone: 700,
  // From one address in a day: requests, and results that count in how everyone did
  address: 200, results: 6,
  // Leagues, people in one, devices for a person, leagues for a person, leagues begun in a day by one address and by everybody, days without play before one is deleted, and before one that nobody has joined is
  leagues: 500, people: 20, devices: 4, each: 6, made: 6, begun: 60, idle: 60, lonely: 7,
  // People waiting for a yes, invitations made for one person, screens that belong to everybody, and people chosen on one of them, in one league; how many days the first two last; and how many screens can be waiting to be linked, and for how long
  waits: 6, invites: 8, screens: 4, onscreen: 8, stale: 14, pairs: 40, pair: 15 * 60000,
  // Days somebody who has left is kept, with their scores, so that they can come back to them
  kept: 60,
  // How many have to have played before anybody is told how everyone did
  enough: 20,
  // Children one person can add
  children: 4,
  // Characters in a request, and the least time ten questions can take in ms
  size: 3000, quick: 5000
};
// How many things there are to say about a result. The words are the pages': only a number is sent. 1 is a clap and 2 is There, there
export const SAYINGS = 24;
export const PART = 31;

// ---- Days, as 2026-12-25. Each person's day is the date where they are
export const dayOf = ms => new Date(ms).toISOString().slice(0, 10), add = (d, n) => dayOf(Date.parse(d) + n * DAY), monday = d => add(d, -((new Date(d + 'T00:00Z').getUTCDay() + 6) % 7));
// The seven days of a week, kept for the next time it's asked for
const WEEKS = new Map(), seven = w => { let l = WEEKS.get(w); if (!l) { if (WEEKS.size > 60) WEEKS.clear(); WEEKS.set(w, l = Array.from({ length: 7 }, (_, n) => add(w, n))); } return l; };
// The days that can be today, or yesterday, somewhere in the world at this moment
export const open = (d, now) => d >= add(dayOf(now - 12 * HOUR), -1) && d <= dayOf(now + 14 * HOUR);
const pick = n => [...crypto.getRandomValues(new Uint32Array(n))].map(x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
const ID = /^[a-z0-9]{8}$/, KEY = /^[a-z0-9]{24}$/, DATE = /^\d{4}-\d\d-\d\d$/, MARKS = /^([0-3]{10}|[0-2]{5})$/;
// What somebody answered: the sum of a word that is in the quiz's own lists, or a number, and never anything that was typed
const SAID = /^(|[a-z0-9]{1,6}|n-?\d{1,7}(\.\d{1,2})?)$/;
// Half points in a row of marks: 0 none, 1 half, 2 whole, 3 a question that isn't in that copy of the pages
const halves = m => [...m].reduce((s, x) => s + (x === '3' ? 0 : +x), 0);
// A person's best five days out of the seven, in half points
export const BEST = 5, best = l => l.filter(x => x !== null).sort((a, b) => b - a).slice(0, BEST).reduce((a, b) => a + b, 0);

// The days whose results are still taken on somebody's day: this week's, until it ends, and on a Monday those of the week before that hadn't got through
export const counts = (d, day) => d <= day && d >= monday(add(day, -1));
// A child's name is one short word
const little = n => named(n.split(' ')[0]).slice(0, 16);

// The most a head start can be, in half points for each day played
const AHEAD = 8, FULL = 20;
// A league is {id, j the part of its link that lets people in, at, last the last day anybody was there, by who began it, p people [{i, n name, k their devices, w weeks won, c 1 or 2 a child under 8 or 8 to 12, o who added that child, z hours ahead of UTC,
//   y which of three steps a child under 8 is on, yl 1 when a grown-up chose it, yr how the last days went on it, out of 5, ym [the day it changed, 1 or 2 for up or down],
//   b the day a break began, g the day they left, u who took them out when they didn't go themselves, t how many days they have played, h a day's quiz that is half done {d the day, q which questions, m the marks, - for one not reached}, e a head start [the week, half points a day], v the week that was folded last [the week, half points, days played]}],
// t the best week everybody has had together, in half points, r the run of days on which two or more played [how many, the last of them], c how last week went for each person [the week, [[person, what for, a number]]],
// q people who have asked to join [{i, n, k, c, d the day, no 1 when somebody said no}], i invitations for one person each [{c the last part of the link, n name, o who made it, d the day}], v screens that everybody plays on [{i, k, d}],
// d days {date: {person: {s half points, f five harder questions after a high score, in half points, m marks, q which questions, a what they answered, l the day it was caught up on, r what people said of it {person: a saying}, w the day that was said when it was later, b the answers to them {person: a saying}}}}}
export class Leagues {
  // store: the object's storage. t: today's counts. e: how everyone did, by day. n: every league there is
  constructor(store) { this.store = store; this.t = null; }
  async ready() {
    if (!this.t) { const m = await this.store.get(['lt', 'le', 'ln']); this.t = m.get('lt') || { day: '', n: 0 }; this.e = m.get('le') || {}; this.n = new Set(m.get('ln') || []); }
    // A day that has gone is counted no more. A clock that goes back changes nothing
    const day = dayOf(Date.now()); if (day > this.t.day) this.t = { day, n: 0, alone: 0, a: {}, made: {}, wrong: 0 };
  }
  // Writes down the day's count, with whatever else has changed
  save(o = {}) { return this.store.put({ lt: this.t, ...o }); }
  tomorrow() { return Date.parse(add(this.t.day, 1)) - Date.now() + 1000; }

  // Every league there is, for a Worker that has been asked for one it doesn't know, and how long it waits before it asks again
  async list() { await this.ready(); const t = this.t; if (t.n >= TOP.all) return { no: 'today', for: this.tomorrow() }; t.n++; t.wrong++; await this.save(); return { ids: [...this.n], pause: t.wrong > 150 ? HOUR : 120000 }; }
  // b: what was asked, checked by leagues() below. k: a sum of the device's own key. a: a sum of its address
  async run(b, k, a) {
    await this.ready(); const t = this.t, looks = ['see', 'look', 'half', 'pair'].includes(b.op), lone = b.op === 'result' && !b.ids.length;
    if (t.n >= TOP.all) return { no: 'today', of: 'any', for: this.tomorrow() }; t.n++; t.a[a] = (t.a[a] || 0) + 1;
    const no = looks && t.n > TOP.look ? { no: 'today', of: 'look', for: this.tomorrow() } : lone && t.n > TOP.alone ? { no: 'today', of: 'alone', for: this.tomorrow() } : t.a[a] > TOP.address ? { no: 'yours', for: HOUR } : !open(b.day, Date.now()) ? { no: 'day' } : null;
    if (no) { await this.save(); return no; }
    // A result from a week that is over, or from a day that hasn't come, isn't one
    b.rs = b.rs.filter(r => counts(r.day, b.day));
    const pairs = this.pairs = b.op === 'pair' || b.op === 'link' ? await this.store.get('lp') || {} : null; if (b.op === 'pair' && b.code && pairs[b.code]?.[0] === k && pairs[b.code][2]) b.id = pairs[b.code][2];
    const put = {}, ids = b.id ? [b.id] : b.ids, got = await this.store.get(ids.map(i => 'l:' + i)), at = i => got.get('l:' + i), o = this[b.op]?.(b, k, a, at, put) || { no: 'op' };
    if (!b.as && b.rs.length) this.count(b.rs, a, put); const r = b.as ? null : b.rs.find(r => r.day === b.day) || b.rs.at(-1);
    // Every league that was asked for, as it is now and as far as this person may see it
    if (!o.no && b.op !== 'look') { o.leagues = (o.id ? [o.id] : ids).map(i => this.view(put['l:' + i] || at(i), i, k, b.day)); if (r || b.all) o.all = this.everyone(r?.day || b.day, r?.set || b.set, r ? halves(r.m) : b.s); }
    if (!this.t.alarm && (this.n.size || Object.keys(this.e).length)) { this.t.alarm = 1; await this.wake(Date.parse(add(t.day, 1)) + 3 * HOUR); }
    await this.save(put); if (this.drop) { await this.store.delete(this.drop); this.drop = ''; } return o;
  }
  // The person this device belongs to, and whether it's the device of whoever began the league. A second device plays for its person, and does nothing to the league
  me(l, k) { return l?.p.find(p => !p.g && p.k.includes(k)); }
  host(l, k) { const p = this.me(l, k); return !!p && l.by === p.i && p.k[0] === k; }
  // A screen that everybody plays on, and whether this device may let people in: a grown-up's
  screen(l, k) { return l?.v?.find(v => v.k === k); }
  grown(l, k) { const p = this.me(l, k); return p && !p.c ? p : null; }
  // Everybody who is in it: those who have left are kept for a while, and nobody sees them
  all(l) { return l.p.filter(p => !p.g); }
  // Everybody who plays on this device: its own person, the children that person added, and for a child the others who were added by the same person
  mine(l, k) { const own = l?.p.filter(p => p.k.includes(k)) || [], by = new Set(own.flatMap(p => [p.i, ...(p.c && p.o ? [p.o] : [])])); return l ? l.p.filter(p => !p.g && (own.includes(p) || p.c && by.has(p.o))) : []; }
  // Whether children stand apart from the grown-ups: when there are two grown-ups or more to compare
  apart(l) { return this.all(l).filter(p => !p.c).length > 1; }
  // Puts a changed league with what will be written. A week that is over is folded into who won it and what everybody made together, and only scores are kept of it but for its last day. Whoever left long ago goes for good, unless a child they added is still in it
  keep(l, put) {
    const now = dayOf(Date.now()), from = add(monday(add(now, -2)), -7), week = monday(add(now, -1)), old = add(week, -1), weeks = [...new Set(Object.keys(l.d).filter(d => d < from).map(monday))].sort(), last = add(week, -7);
    if (l.c?.[0] !== last && Object.entries(l.d).some(([d, x]) => d >= last && d < week && Object.values(x).some(y => y.m))) l.c = [last, this.shine(l, last)];
    for (const w of weeks) {
      for (const i of this.won(l, w).who) { const p = l.p.find(p => p.i === i); if (p) p.w = (p.w || 0) + 1; } l.t = Math.max(l.t || 0, this.sum(l, w)); l.r = this.unbroken(l, add(w, 6));
      for (const p of l.p) { const n = this.week(l, w, p.i); if (n[1]) p.v = [w, ...n]; } for (let n = 0; n < 7; n++) delete l.d[add(w, n)];
    }
    for (const [d, x] of Object.entries(l.d)) if (d < old) for (const i in x) x[i] = { s: x[i].s, ...(x[i].f ? { f: x[i].f } : {}) };
    for (const f of ['q', 'i']) if (l[f]) { l[f] = l[f].filter(x => x.d >= add(now, -TOP.stale)); if (!l[f].length) delete l[f]; }
    this.drop_(l, l.p.filter(p => p.g && p.g < add(now, -TOP.kept) && !l.p.some(x => !x.g && x.o === p.i)).map(p => p.i)); put['l:' + l.id] = l;
  }
  // Takes people and everything they did out of a league for good
  drop_(l, out) { if (!out.length) return; const o = new Set(out); l.p = l.p.filter(p => !o.has(p.i)); for (const d of Object.values(l.d)) for (const i of o) { delete d[i]; for (const x of Object.values(d)) for (const f of ['r', 'w', 'b']) if (x[f]) delete x[f][i]; } }
  // One person's week: [half points in all, days played]
  week(l, w, i) { if (l.p.find(p => p.i === i)?.v?.[0] === w) return l.p.find(p => p.i === i).v.slice(1); const d = seven(w).map(d => l.d[d]?.[i]?.s).filter(s => s !== undefined); return [d.reduce((a, b) => a + b, 0), d.length]; }
  // What everybody made together in a week, with no day after `to`. What somebody made before they left still counts, unless they were taken out
  sum(l, w, to = '9') { const on = new Set(l.p.filter(p => !p.u).map(p => p.i)); let n = 0; for (const d of seven(w)) { if (d <= to) for (const [i, x] of Object.entries(l.d[d] || {})) if (on.has(i)) n += x.s + (x.f || 0); } return n; }
  // The run of days on which two people or more played, up to a day: [how many, the last of them]. One day without doesn't end it, and two in a row do
  unbroken(l, to) {
    let [n, last] = l.r || [0, '']; const gap = (a, b) => (Date.parse(b) - Date.parse(a)) / DAY;
    for (const d of Object.keys(l.d).sort()) if (d > last && d <= to && Object.keys(l.d[d]).length > 1) { n = last && gap(last, d) <= 2 ? n + 1 : 1; last = d; } return [n, last];
  }
  // How a week went for each person, one thing for everybody who played in it: [[person, what for, a number]]. won: the best five days. up: the most better than the week before, in half points a day. only: questions nobody else knew. full: days with full marks. five: half points from the five harder ones. days: played on every day. beat: did better than the winner on a day, ten times by how much and then which day it was. late: days caught up on. top: their best day, ten times its half points and then which day it was
  shine(l, w) {
    const all = this.all(l), had = p => this.week(l, w, p.i), on = all.filter(p => had(p)[1]), won = this.won(l, w).who, out = [], give = (p, k, n) => { if (p && !out.some(x => x[0] === p.i)) out.push([p.i, k, n]); }, days = seven(w).map(d => l.d[d] || {}), prev = add(w, -7);
    for (const i of won) give(all.find(p => p.i === i), 'won', this.table(l, w).find(x => x.i === i).s);
    const most = (f, least, k) => { const x = on.filter(p => !out.some(o => o[0] === p.i)).map(p => [p, f(p)]).sort((a, b) => b[1] - a[1]); if (x[0]?.[1] >= least) for (const [p, n] of x) if (n === x[0][1]) give(p, k, n); };
    most(p => { const [a, n] = had(p), [b, m] = this.week(l, prev, p.i); return n > 2 && m > 2 ? Math.round(a / n - b / m) : 0; }, 1, 'up');
    most(p => days.reduce((c, d) => { const x = d[p.i], others = Object.entries(d).filter(([i, y]) => i !== p.i && y.m && y.q === x?.q); return c + (x?.m && others.length > 1 ? [...x.m].filter((m, q) => m === '2' && others.every(([, y]) => y.m[q] === '0')).length : 0); }, 0), 1, 'only');
    most(p => days.filter(d => d[p.i]?.s === FULL).length, 1, 'full'); most(p => days.reduce((n, d) => n + (d[p.i]?.f || 0), 0), 1, 'five'); for (const p of on) if (had(p)[1] === 7) give(p, 'days', 7);
    for (const p of on) { const b = won.length ? days.map((d, n) => [(d[p.i]?.s ?? -99) - (d[won[0]]?.s ?? 99), n]).sort((a, b) => b[0] - a[0])[0] : [0]; if (b[0] > 0) give(p, 'beat', b[0] * 10 + b[1]); const late = days.filter(d => d[p.i]?.l).length; if (late) give(p, 'late', late); }
    for (const p of on) { const b = days.map((d, n) => [d[p.i]?.s ?? -1, n]).sort((a, b) => b[0] - a[0])[0]; give(p, 'top', b[0] * 10 + b[1]); } return out;
  }
  // One week, best first and children last: [{i, s their best five with any head start, d seven days}], with no day after `to`
  table(l, w, to = '9') {
    const days = seven(w), kids = this.apart(l);
    return this.all(l).map(p => { const d = days.map(x => x <= to ? l.d[x]?.[p.i]?.s ?? null : null), up = p.e?.[0] === w ? p.e[1] : 0; return { i: p.i, s: best(up ? d.map(s => s === null ? s : Math.max(s, Math.min(FULL, s + up))) : d), d, c: kids && p.c ? 1 : 0 }; }).sort((a, b) => a.c - b.c || b.s - a.s).map(({ c, ...x }) => x);
  }
  // Who won a week, which takes two people who played in it. up: with a head start
  won(l, w) {
    const kid = new Set(this.apart(l) ? this.all(l).filter(p => p.c).map(p => p.i) : []), all = this.table(l, w), on = all.filter(x => !kid.has(x.i) && x.d.some(s => s !== null)); if (on.length < 2 || !on[0].s) return { who: [], s: 0 };
    // Somebody for whom it is still Sunday, and who has a day of that week left to play, may change it
    const still = p => !p.b && !kid.has(p.i) && Date.now() < Date.parse(add(w, 7)) - (p.z || 0) * HOUR && all.find(x => x.i === p.i).d.includes(null);
    const who = on.filter(x => x.s === on[0].s).map(x => x.i); return { who, s: on[0].s, ...(l.p.some(p => who.includes(p.i) && p.e?.[0] === w) ? { up: 1 } : {}), ...(this.all(l).some(still) ? { open: 1 } : {}) };
  }
  // What one person may see on their day: `got` how today went, `days` how the days before it went, this week's and yesterday, and only the ones they have finished themselves.
  // Of the others: who has played today, and the scores of days gone by. late: [day, person, when they caught up]. seen: the last day anybody was there. at: the day it began.
  // p: [person, name, a child's group, whether they play on this device, which of four steps their questions are on]. screen: this is a screen that everybody plays on, and nobody in particular. ask: who is waiting for a yes [person, name, a child's group, the day, whether somebody here has that name]. tv: the screens. hard: this week's harder fives [person, how many, half points]. ym, yl: children here whose step has just changed, and whose was chosen. k: for each child here who has played today, everybody's score. off: who is having a break, and since when. left: [person, name, the day, who took them out, whether this person can put them back]. up: head starts this week. may: the head start this person can take. sum: together this week, the best week, the run of days. two: this person has another device. h: a quiz that was left half done
  // out: whoever looks isn't in it any more: the day, who took them out, and who is in it
  view(l, id, k, day) {
    if (!l) return { id, gone: 1 };
    const mine = this.mine(l, k), was = l.p.find(p => p.g && p.k.includes(k)), me = this.me(l, k) || mine[0] || (this.screen(l, k) ? { i: '', k: [] } : null), all = this.all(l), called = i => l.p.find(p => p.i === i)?.n || '', gone = was && !this.me(l, k) ? { d: was.g, ...(was.u ? { by: called(was.u) } : {}) } : null; const asked = !me && l.q?.find(x => x.k === k); if (asked) return { id, wait: { d: asked.d, ...(asked.c ? { c: 1 } : {}), ...(asked.no ? { no: 1 } : {}) } }; if (!me) return gone ? { id, out: { ...gone, p: all.filter(p => !p.c).map(p => p.n).slice(0, 5) } } : { id, gone: 1 };
    const on = l.d[day] || {}, had = on[me.i], week = monday(day), won = this.won(l, add(week, -7)), wins = {}, before = [...new Set(Object.keys(l.d).filter(d => d < add(week, -7)).map(monday))], older = before.map(w => this.won(l, w).who), back = [...new Set([add(day, -1), ...seven(week).filter(d => d < day)])].sort(), here = new Set(all.map(p => p.i));
    for (const p of all) { const w = (p.w || 0) + (won.who.includes(p.i) ? 1 : 0) + older.filter(who => who.includes(p.i)).length; if (w) wins[p.i] = w; }
    // Whoever has other questions is seen by their score alone
    const show = d => Object.fromEntries(Object.entries(d).filter(([i]) => here.has(i)).map(([i, x]) => [i, { s: x.s, ...(x.m && (!me.c || x.m.length === 5) ? { m: x.m, q: x.q } : {}), ...(x.a && !me.c ? { a: x.a } : {}), ...(x.l && x.l <= day ? { l: x.l } : {}), ...(x.r ? { r: x.r } : {}), ...(x.w ? { w: x.w } : {}), ...(x.b ? { b: x.b } : {}), ...(x.f !== undefined ? { f: x.f } : {}) }]));
    const days = Object.fromEntries(back.filter(d => l.d[d]?.[me.i]).map(d => [d, show(l.d[d])])), late = back.flatMap(d => Object.entries(l.d[d] || {}).filter(([i, x]) => here.has(i) && x.l && x.l <= day).map(([i, x]) => [d, i, x.l]));
    const kids = Object.fromEntries(mine.filter(p => p.c && on[p.i]).map(p => [p.i, Object.fromEntries(Object.entries(on).filter(([i]) => here.has(i)).map(([i, x]) => [i, x.s]))])), off = all.filter(p => p.b).map(p => [p.i, p.b]), host = this.host(l, k), left = l.p.filter(p => p.g).map(p => [p.i, p.n, p.g, p.u ? called(p.u) : '', p.u && (host || p.u === me.i) ? 1 : 0]).filter(x => x[4] || x[2] >= add(day, -7));
    const sums = before.map(w => this.sum(l, w)), lastly = this.sum(l, add(week, -7)), top = Math.max(l.t || 0, ...sums), run = this.unbroken(l, day), up = all.filter(p => p.e?.[0] === week).map(p => [p.i, p.e[1]]), may = me.i ? this.behind(l, me, day) : 0, sofar = had ? day : add(day, -1), here_ = had ? 0 : mine.reduce((n, p) => n + (on[p.i] ? on[p.i].s : 0), 0), up_ = !!me.i && !me.c;
    const hard = all.map(p => [p.i, ...seven(week).filter(d => d <= sofar).reduce(([n, t], d) => l.d[d]?.[p.i]?.f === undefined ? [n, t] : [n + 1, t + l.d[d][p.i].f], [0, 0])]).filter(x => x[1]);
    return {
      id, j: l.j, at: l.at, day, me: me.i, ...(host ? { host: 1 } : {}), ...(gone ? { out: gone } : {}), ...(me.i ? {} : { screen: 1 }), p: all.map(p => p.c ? [p.i, p.n, p.c, mine.includes(p) ? 1 : 0, p.c === 2 ? 4 : p.y || 2] : [p.i, p.n]), on: Object.keys(on).filter(i => here.has(i)), ...(had ? { got: show(on) } : {}), days, ...(late.length ? { late } : {}), seen: l.last > day ? day : l.last,
      ...(Object.keys(kids).length ? { k: kids } : {}), ...(off.length ? { off } : {}), ...(left.length ? { left } : {}), ...(up.length ? { up } : {}), ...(may ? { may } : {}), ...(me.k.length > 1 ? { two: 1 } : {}), ...(me.h && me.h.d >= add(day, -7) && !l.d[me.h.d]?.[me.i] ? { h: me.h } : {}), ...(me.t ? { t: me.t } : {}), ...(mine.some(p => p.c && p.t) ? { n: Object.fromEntries(mine.filter(p => p.c && p.t).map(p => [p.i, p.t])) } : {}),
      ...(hard.length ? { hard } : {}), ...(up_ && l.q?.some(x => !x.no) ? { ask: l.q.filter(x => !x.no).map(x => [x.i, x.n, x.c || 0, x.d, all.some(p => p.n.toLowerCase() === x.n.toLowerCase()) ? 1 : 0]) } : {}), ...(up_ && l.v?.length ? { tv: l.v.map(v => [v.i, v.d]) } : {}),
      ...(mine.some(p => p.ym?.[0] >= add(day, -1)) ? { ym: Object.fromEntries(mine.filter(p => p.ym?.[0] >= add(day, -1)).map(p => [p.i, p.ym[1]])) } : {}), ...(mine.some(p => p.yl) ? { yl: mine.filter(p => p.yl).map(p => p.i) } : {}),
      sum: [this.sum(l, week, sofar) + here_, Math.max(top, lastly), Date.parse(day) - Date.parse(run[1] || 0) <= 2 * DAY ? run[0] : 0],
      week: this.table(l, week, had ? day : add(day, -1)), ...(won.who.length ? { last: { ...won, me: this.table(l, add(week, -7)).find(x => x.i === me.i)?.s || 0, sum: lastly, ...(top ? { top } : {}), x: l.c?.[0] === add(week, -7) ? l.c[1].filter(x => here.has(x[0])) : this.shine(l, add(week, -7)) } } : {}), wins
    };
  }
  // Puts a result into a league. The first one of a day stands, and whoever plays is back from their break. A child has five questions, worth twice as much each
  // x: five harder ones, after nine or more. They are the family's, and not in the table
  enter(l, p, r, day) {
    if (r.x) { const d = l.d[r.day]?.[p.i]; if (p.c || !d || d.s < 18 || d.f !== undefined || r.m.length !== 5) return false; d.f = halves(r.m); return true; }
    if (!!p.c !== (r.m.length === 5)) return false; const d = l.d[r.day] ||= {}; if (d[p.i]) return false;
    d[p.i] = { s: halves(r.m) * (p.c ? 2 : 1), m: r.m, q: r.set, ...(r.a && !p.c ? { a: r.a } : {}), ...(r.late && r.day < day ? { l: day } : {}) }; p.t = (p.t || 0) + 1; delete p.b; if (p.c) this.step(p, halves(r.m) / 2, day); if (p.h?.d === r.day) delete p.h; if (day > l.last) l.last = day; return true;
  }

  // Which questions a child has goes up after two days with all five right or three with nearly all, and down after days with hardly any, unless a grown-up has chosen
  step(p, n, day) {
    const l = p.yr = [...(p.yr || []), n].slice(-3), last = k => l.length >= k ? l.slice(-k).reduce((a, b) => a + b, 0) / k : null, at = p.c === 2 ? 4 : p.y || 2; if (p.yl) return;
    const to = last(2) === 5 || last(3) >= 4.5 ? at + 1 : last(2) !== null && last(2) <= 1 || last(3) !== null && last(3) <= 2 ? at - 1 : at; if (to === at || to < 1 || to > 4) return; this.set(p, to); p.ym = [day, to > at ? 1 : 2];
  }
  set(p, to) { p.c = to === 4 ? 2 : 1; if (to === 4) delete p.y; else p.y = to; delete p.yr; }

  // ---- What can be asked
  see() { return {}; }
  // as: which child each league's result is for, where it isn't the person's own
  result(b, k, a, at, put) {
    b.ids.forEach((i, n) => { const l = at(i), me = this.me(l, k), p = b.as ? this.mine(l, k).find(p => p.i === b.as[n]) : me; if (p && b.rs.filter(r => this.enter(l, p, r, b.day)).length) { if (b.z !== undefined) p.z = b.z; this.keep(l, put); } });
    if (!b.ids.length) this.t.alone++; return {};
  }
  start(b, k, a, at, put) {
    if (!b.n) return { no: 'name' }; if (this.n.size >= TOP.leagues || (this.t.made[a] || 0) >= TOP.made || (this.t.new || 0) >= TOP.begun) return { no: 'full' };
    let id = pick(8); while (this.n.has(id)) id = pick(8); const p = { i: pick(4), n: b.n, k: [k], ...(b.z ? { z: b.z } : {}) }, day = dayOf(Date.now()), l = { id, j: pick(6), at: day, last: day, by: p.i, p: [p], d: {} };
    this.t.made[a] = (this.t.made[a] || 0) + 1; this.t.new = (this.t.new || 0) + 1; for (const r of b.rs) this.enter(l, p, r, b.day); this.n.add(id); put.ln = [...this.n]; this.keep(l, put); return { id };
  }
  // What somebody with the link sees before they join: no names, but for an invitation made for one person, which has theirs and whose it is
  look(b, k, a, at) {
    const l = at(b.id); if (!l || l.j !== b.j) return { no: 'gone' }; const me = this.me(l, k), left = !me && l.p.find(p => p.g && !p.u && p.k.includes(k)), v = !me && this.invited(l, b), q = !me && l.q?.find(x => x.k === k);
    return { ...(me || this.screen(l, k) ? { in: 1 } : {}), ...(left ? { was: left.n } : {}), ...(v ? { n: v.n, by: l.p.find(p => p.i === v.o)?.n || '' } : {}), ...(q ? { waits: q.no ? 2 : 1 } : {}), ...(this.all(l).length >= TOP.people ? { full: 1 } : {}) };
  }
  invited(l, b) { return b.v ? l.i?.find(x => x.c === b.v && x.d >= add(b.day, -TOP.stale)) : null; }
  // An invitation for one person, who comes straight in with it, once
  invite(b, k, a, at, put) { const l = at(b.id), p = this.grown(l, k); if (!p) return { no: 'gone' }; if (!b.n) return { no: 'name' }; const c = pick(6); l.i = [...(l.i || []), { c, n: b.n, o: p.i, d: b.day }].slice(-TOP.invites); this.keep(l, put); return { v: c }; }
  // Whether there is room for one more: whoever left longest ago makes way
  room(l) { if (this.all(l).length >= TOP.people) return false; if (l.p.length >= TOP.people) this.drop_(l, [l.p.filter(p => p.g).sort((a, b) => a.g < b.g ? -1 : 1)[0].i]); return true; }
  // Somebody who had left is in it again, with everything they had
  again(l, p) { if (!p.g || this.all(l).length >= TOP.people) return !p.g; const by = p.u; for (const x of l.p) if (x === p || by && x.o === p.i && x.u === by) { delete x.g; delete x.u; } if (!this.all(l).some(x => x.i === l.by)) l.by = p.i; return true; }
  // by: a sum of the key of somebody who plays on the same device, or of the screen it is on. Whoever has neither that nor an invitation of their own waits for a yes
  join(b, k, a, at, put) {
    const l = at(b.id); if (!l || l.j !== b.j) return { no: 'gone' }; if (!b.n) return { no: 'name' };
    let p = this.me(l, k); const n = b.c ? little(b.n) : b.n, v = this.invited(l, b), left = l.p.some(p => p.g && !p.u && p.k.includes(k) && p.n.toLowerCase() === n.toLowerCase());
    if (!p && !left && !v && !(b.by && (this.me(l, b.by) || this.screen(l, b.by)))) return this.asks(l, b, k, n, put);
    if (!p) { const o = this.admit(l, { n, k, c: b.c, y: b.y }, b.same); if (o.no) return o; p = o; const s = b.by && this.screen(l, b.by); if (s) s.u = [...(s.u || []), k].slice(-TOP.onscreen); } if (v) l.i = l.i.filter(x => x !== v); if (l.q) l.q = l.q.filter(x => x.k !== k);
    for (const r of b.rs) this.enter(l, p, r, b.day); if (b.z !== undefined) p.z = b.z; this.keep(l, put); return {};
  }
  // A screen is nobody's any more, and neither is anybody who was chosen on it
  dark(l, s) { l.v = l.v.filter(v => v !== s); for (const p of l.p) p.k = p.k.filter(x => !s.u?.includes(x)); }
  // Puts somebody in: a person that nobody is, or another device of somebody who is in it, or was
  admit(l, { n, k, c, y }, same) {
    const twin = l.p.find(p => p.n.toLowerCase() === n.toLowerCase()); if (twin) { if (!same) return { no: 'taken', ...(twin.g ? { was: twin.g } : {}) }; if (!this.again(l, twin)) return { no: 'full' }; delete twin.b; if (twin.k.includes(k)) twin.k.splice(twin.k.indexOf(k), 1); if (twin.k.length >= TOP.devices) twin.k.splice(1, 1); twin.k.push(k); return twin; }
    if (!this.room(l)) return { no: 'full' }; let i = pick(4); while (l.p.some(p => p.i === i)) i = pick(4); const p = { i, n, k: [k], ...(c ? { c, ...(c === 1 && y ? { y } : {}) } : {}) }; l.p.push(p); return p;
  }
  // Somebody new asks. A page from before this could be asked for is told to try again later
  asks(l, b, k, n, put) {
    if (!b.w) return { no: 'wait' }; const q = l.q ||= [], x = q.find(x => x.k === k); if (x) { if (x.no) return { waits: 2 }; Object.assign(x, { n, d: b.day }); if (b.c) x.c = b.c; else delete x.c; }
    else { if (q.filter(x => !x.no).length >= TOP.waits || this.all(l).length >= TOP.people) return { no: 'full' }; if (q.length >= TOP.waits * 2) q.splice(q.findIndex(x => x.no), 1); q.push({ i: pick(4), n, k, d: b.day, ...(b.c ? { c: b.c, ...(b.y ? { y: b.y } : {}) } : {}) }); } this.keep(l, put); return { waits: 1 };
  }
  // A grown-up in it says yes or no to somebody who has asked. Somebody with the name of one who is in it is another device of theirs
  allow(b, k, a, at, put) { const l = at(b.id), x = l?.q?.find(x => x.i === b.to && !x.no); if (!this.grown(l, k)) return { no: 'gone' }; if (!x) return {}; if (!b.on) x.no = 1; else { const o = this.admit(l, x, true); if (o.no) return o; l.q = l.q.filter(y => y !== x); } this.keep(l, put); return {}; }
  // A screen gets five letters to show, and asks with them whether anybody has said yes. Somebody who is in a league gives the letters, and the screen is everybody's in it
  pair(b, k, a, at, put) {
    const l = this.pairs, now = Date.now(); if (b.id) { delete l[b.code]; put.lp = l; return {}; } if (b.code && l[b.code]?.[0] === k && l[b.code][1] > now) return { code: b.code };
    for (const c in l) if (l[c][1] < now || l[c][0] === k) delete l[c]; if (Object.keys(l).length >= TOP.pairs) return { no: 'full' }; let c; do c = [...crypto.getRandomValues(new Uint32Array(5))].map(x => 'BCDFGHJKLMNPQRSTVWXZ'[x % 20]).join(''); while (l[c]); l[c] = [k, now + TOP.pair]; put.lp = l; return { code: c };
  }
  link(b, k, a, at, put) { const l = at(b.id), x = this.pairs[b.code]; if (!this.grown(l, k)) return { no: 'gone' }; if (!x || x[1] < Date.now()) return { no: 'code' }; l.v = [...(l.v || []).filter(v => v.k !== x[0]), { i: pick(4), k: x[0], d: b.day }].slice(-TOP.screens); x[2] = l.id; put.lp = this.pairs; this.keep(l, put); return {}; }
  // Which questions a child has: one of four steps, which stays until somebody changes it, or none, and it goes up and down by itself again
  level(b, k, a, at, put) { const l = at(b.id), p = this.grown(l, k), x = p && this.all(l).find(x => x.i === b.to && x.c && (x.o === p.i || this.host(l, k) || !x.o)); if (!x) return { no: 'gone' }; if (b.y) { this.set(x, b.y); x.yl = 1; } else { delete x.yl; delete x.yr; } delete x.ym; this.keep(l, put); return {}; }
  // A child, added by somebody who is in it, who plays for them on their own device
  child(b, k, a, at, put) {
    const l = at(b.id), p = this.me(l, k), n = b.n && little(b.n); if (!p || p.c) return { no: 'gone' }; if (!n || !b.c) return { no: 'name' }; const was = l.p.find(p => p.n.toLowerCase() === n.toLowerCase()); if (was && !(was.g && was.o === p.i)) return { no: 'taken' }; if (this.all(l).filter(x => x.o === p.i).length >= TOP.children) return { no: 'full' };
    if (was) { if (!this.again(l, was)) return { no: 'full' }; was.c = b.c; if (b.c === 1 && b.y) was.y = b.y; else delete was.y; this.keep(l, put); return {}; } if (!this.room(l)) return { no: 'full' };
    let i = pick(4); while (l.p.some(p => p.i === i)) i = pick(4); l.p.push({ i, n, k: [], c: b.c, ...(b.c === 1 && b.y ? { y: b.y } : {}), o: p.i }); this.keep(l, put); return {};
  }
  // Another name for the same person
  name(b, k, a, at, put) { const l = at(b.id), p = this.me(l, k); if (!p) return { no: 'gone' }; if (!b.n) return { no: 'name' }; if (l.p.some(x => x !== p && x.n.toLowerCase() === b.n.toLowerCase())) return { no: 'taken' }; p.n = p.c ? little(b.n) : b.n; this.keep(l, put); return {}; }
  // One thing said of one person's result, and one thing said back, by people who have finished that day. of: the day it's about
  react(b, k, a, at, put) {
    const l = at(b.id), p = this.me(l, k), of = b.of || b.day, d = l?.d[of]; if (!p) return { no: 'gone' }; const mine = d?.[p.i], x = d?.[b.to]; if (of > b.day || !mine?.m || b.to === p.i) return {};
    if (b.back) { if (!mine.r?.[b.to] || mine.b?.[b.to] || !b.k) return {}; (mine.b ||= {})[b.to] = b.k; }
    else { if (!x?.m || x.r?.[p.i]) return {}; (x.r ||= {})[p.i] = b.k || (x.s >= mine.s ? 1 : 2); if (of < b.day) (x.w ||= {})[p.i] = b.day; }
    this.keep(l, put); return {};
  }
  // A break, for this device's person or a child who plays on it: the place and the scores stay as they are, and nobody waits for them. It ends with the next quiz they play
  rest(b, k, a, at, put) { const l = at(b.id), p = b.to ? this.mine(l, k).find(p => p.i === b.to) : this.me(l, k); if (!p) return { no: 'gone' }; if (b.on) p.b ||= b.day; else delete p.b; this.keep(l, put); return {}; }
  // Whoever leaves takes only themselves. What they did is kept, and so is the device they left on, until they come back. Another of their devices only stops showing the league. One that nobody else has ever been in goes at once
  leave(b, k, a, at, put) {
    const l = at(b.id), p = this.me(l, k); if (this.screen(l, k)) { this.dark(l, this.screen(l, k)); this.keep(l, put); return {}; } if (!p) return {}; if (p.o || p.k[0] !== k) { p.k = p.k.filter(x => x !== k); this.keep(l, put); return {}; }
    if (l.p.length === 1) { this.n.delete(l.id); put.ln = [...this.n]; this.drop = 'l:' + l.id; l.p = []; return {}; } this.away(l, [p], b.day); this.keep(l, put); return {};
  }
  away(l, ps, day, by) { for (const p of ps) { p.g = day; if (by) p.u = by; else delete p.u; delete p.b; } if (ps.some(p => p.i === l.by)) l.by = (this.all(l).find(p => !p.c) || this.all(l)[0])?.i || l.by; }
  // Whoever began it takes somebody out, with any children that person added, and the link they had stops working. Anybody takes out a child they added. Both are told, and it can be undone
  out(b, k, a, at, put) {
    const l = at(b.id), p = this.me(l, k), x = l && this.all(l).find(x => x.i === b.to); if (!p) return { no: 'gone' }; const s = !p.c && l.v?.find(v => v.i === b.to); if (s) { this.dark(l, s); this.keep(l, put); return {}; } if (!x || x === p) return {}; if (x.o === p.i) { this.away(l, [x], b.day, p.i); this.keep(l, put); return {}; }
    if (!this.host(l, k)) return {}; l.j = pick(6); this.away(l, [x, ...this.all(l).filter(y => y.o === x.i)], b.day, p.i); this.keep(l, put); return {};
  }
  // Somebody who left on this device comes back, or somebody who was taken out is put back by whoever did it or whoever began it
  back(b, k, a, at, put) {
    const l = at(b.id), p = this.me(l, k), x = b.to ? l?.p.find(x => x.i === b.to && x.g && x.u && p && (x.u === p.i || this.host(l, k))) : l?.p.find(x => x.g && !x.u && x.k.includes(k)); if (!x) return { no: 'gone' }; if (!this.again(l, x)) return { no: 'full' }; this.keep(l, put); return {};
  }
  // A head start for the rest of the week, for somebody who was behind the week before: as much each day as they were behind the winner, to a whole point, and everybody sees it
  ahead(b, k, a, at, put) { const l = at(b.id), p = this.me(l, k), n = p && this.behind(l, p, b.day); if (!n) return {}; p.e = [monday(b.day), n]; this.keep(l, put); return {}; }
  behind(l, p, day) { const w = add(monday(day), -7), won = this.won(l, w), t = this.table(l, w).find(x => x.i === p.i), n = t.d.filter(s => s !== null).length; if (p.c || !won.who.length || won.who.includes(p.i) || p.e?.[0] === monday(day)) return 0; const on = Math.min(BEST, Math.max(n, 1)); return n ? Math.min(AHEAD, Math.max(2, 2 * Math.floor((won.s / BEST - t.s / on) / 2))) : 4; }
  // A quiz that is left half done, for this person's other devices to go on with
  half(b, k, a, at, put) { for (const i of b.ids) { const l = at(i), p = this.me(l, k); if (p && !p.c && b.h && counts(b.h.d, b.day) && !l.d[b.h.d]?.[p.i]) { p.h = b.h; this.keep(l, put); } } return {}; }

  // ---- How everyone did: for each day and set of questions, how many had each score and how many had each question wrong. No names, and nothing that says whose is whose
  count(rs, a, put) {
    const e = this.e, now = dayOf(Date.now()); for (const r of rs) {
      if (r.had || r.m.length !== 10 || r.day < add(now, -3)) continue; const d = e[r.day] ||= { who: {}, sets: {} };
      if ((d.who[a] || 0) >= TOP.results || (!d.sets[r.set] && Object.keys(d.sets).length >= 4)) continue; d.who[a] = (d.who[a] || 0) + 1;
      const s = d.sets[r.set] ||= { n: 0, h: Array(21).fill(0), w: Array(10).fill(0) }; s.n++; s.h[halves(r.m)]++; [...r.m].forEach((x, i) => { if (x === '0') s.w[i]++; }); put.le = e;
    }
    for (const x of Object.keys(e)) if (x < add(now, -4)) delete e[x];
  }
  everyone(day, set, mine) { const s = this.e[day]?.sets[set]; if (!s || s.n < TOP.enough) return; const w = Math.max(...s.w); return { n: s.n, h: s.h, under: s.h.slice(0, mine).reduce((a, b) => a + b, 0), same: s.h[mine] || 0, hard: s.w.indexOf(w), wrong: w }; }

  // ---- Once a night: leagues nobody has played in for sixty days go, or for seven when only one person is in it, and so do the days that are over
  async tidy() {
    await this.ready(); const now = dayOf(Date.now()); let after, n = 0;
    for (;;) { const m = await this.store.list({ prefix: 'l:', limit: 100, ...(after ? { startAfter: after } : {}) }); for (const [k, l] of m) { after = k; if (l.last < add(now, -(this.all(l).length > 1 ? TOP.idle : TOP.lonely))) { await this.store.delete(k); this.n.delete(l.id); n++; } } if (m.size < 100) break; }
    for (const d of Object.keys(this.e)) if (d < add(now, -4)) delete this.e[d]; if (Date.now() - (this.tidied || 0) > HOUR) this.t.n++; this.tidied = Date.now(); const more = this.n.size || Object.keys(this.e).length; if (more) await this.wake(Date.parse(add(now, 1)) + 3 * HOUR); this.t.alarm = more ? 1 : 0;
    await this.save({ le: this.e, ...(n ? { ln: [...this.n] } : {}) });
  }
  // The purse has one alarm, for more than leagues. One that comes sooner stays
  async wake(at) { const is = await this.store.getAlarm(); if (!is || is > at) await this.store.setAlarm(at); }
  async owner() { await this.ready(); return { n: this.n.size, today: this.t.n, most: TOP.all }; }
}

// ---- The Worker's side. know: what this copy of the Worker remembers {no: {what: [why, until]}, ids, gone, asks, at, pause}
export const fresh = () => ({ no: {}, ids: new Set(), asks: 5, at: 0, pause: 120000 });
const OPS = new Set(['see', 'result', 'start', 'look', 'join', 'name', 'react', 'leave', 'out', 'child', 'rest', 'back', 'ahead', 'half', 'invite', 'allow', 'pair', 'link', 'level']), ONE = ['look', 'join', 'name', 'react', 'leave', 'out', 'child', 'rest', 'back', 'ahead', 'invite', 'allow', 'link', 'level'];
// One day's result, or null when nobody could have it. A page from before a week could be caught up sends one as `r`
function result(r) {
  if (!r || typeof r !== 'object' || !DATE.test(r.day) || Number.isNaN(Date.parse(r.day)) || !MARKS.test(r.m) || !/^[^3]*(3[^3]*){0,3}$/.test(r.m) || !/^[a-z0-9]{1,8}$/.test(r.set) || !(r.ms >= TOP.quick * r.m.length / 10)) return null;
  if (r.a !== undefined && !(Array.isArray(r.a) && r.a.length === r.m.length && r.a.every(t => typeof t === 'string' && SAID.test(t)))) return null;
  return { day: r.day, m: r.m, set: r.set, ...(r.x === 1 && r.m.length === 5 ? { x: 1 } : {}), ...(r.had ? { had: 1 } : {}), ...(r.late ? { late: 1 } : {}), ...(r.a?.some(t => t) ? { a: r.a } : {}) };
}
// What was asked, if it makes sense, with nothing in it that wasn't asked for. A result nobody could have is refused
export function asked(b) {
  if (!b || typeof b !== 'object' || !OPS.has(b.op) || !KEY.test(b.me) || !DATE.test(b.day) || Number.isNaN(Date.parse(b.day))) return null; const o = { op: b.op, day: b.day, ids: [] };
  if (b.ids !== undefined) { if (!Array.isArray(b.ids) || b.ids.length > TOP.each || !b.ids.every(i => ID.test(i))) return null; o.ids = [...new Set(b.ids)]; }
  if (b.id !== undefined) { if (!ID.test(b.id)) return null; o.id = b.id; } if (ONE.includes(b.op) !== !!o.id) return null;
  const rs = b.rs === undefined ? b.r ? [b.r] : [] : b.rs; if (!Array.isArray(rs) || rs.length > 8) return null; o.rs = rs.map(result); if (o.rs.includes(null) || new Set(o.rs.map(r => r.day + (r.x || ''))).size !== rs.length || b.op === 'result' && !rs.length) return null;
  if (b.as !== undefined) { if (b.op !== 'result' || !o.ids.length || !Array.isArray(b.as) || b.as.length !== o.ids.length || !b.as.every(i => /^[a-z0-9]{4}$/.test(i))) return null; o.as = b.as; }
  if (typeof b.z === 'number' && b.z >= -12 && b.z <= 14) o.z = Math.round(b.z * 4) / 4; if (b.c === 1 || b.c === 2) o.c = b.c; if (Number.isInteger(b.k) && b.k > 0 && b.k <= SAYINGS) o.k = b.k; if (b.back === true) o.back = true; if (b.on === true) o.on = true;
  if (b.op === 'half') { const h = b.h; if (!h || !DATE.test(h.d) || Number.isNaN(Date.parse(h.d)) || !/^[0-3-]{10}$/.test(h.m) || !/[0-3]/.test(h.m) || !h.m.includes('-') || !/^[a-z0-9]{1,8}$/.test(h.q)) return null; o.h = { d: h.d, q: h.q, m: h.m }; } if (b.of !== undefined) { if (!DATE.test(b.of)) return null; o.of = b.of; }
  if (typeof b.j === 'string') o.j = b.j.slice(0, 10); if (typeof b.to === 'string') o.to = b.to.slice(0, 8); if (b.same === true) o.same = true; if (b.w === 1) o.w = 1; if (typeof b.v === 'string' && /^[a-z0-9]{6}$/.test(b.v)) o.v = b.v; if (typeof b.code === 'string' && /^[A-Z]{5}$/.test(b.code)) o.code = b.code; if (KEY.test(b.by)) o.by = b.by; if (Number.isInteger(b.y) && b.y > 0 && b.y < 5) o.y = b.y; o.n = named(b.n);
  if (b.all && /^[a-z0-9]{1,8}$/.test(b.set) && Number.isInteger(b.s) && b.s >= 0 && b.s <= 20) Object.assign(o, { all: 1, set: b.set, s: b.s }); return o;
}
// tools: json makes an answer, ip is the address, often() and still() remember who asks too much, sha makes a sum
export async function leagues(req, env, know, { json, ip, often, until, still, sha }) {
  if (req.method !== 'POST') return json({ error: 'path' }, 404); const text = await req.text(); if (text.length > TOP.size) return json({ error: 'size' }, 413);
  const raw = JSON.parse(text), b = asked(raw); let lost = []; if (!b) return json({ error: 'league' }, 400);
  const now = Date.now(), kind = ['see', 'look', 'half', 'pair'].includes(b.op) ? 'look' : b.op === 'result' && !b.ids.length ? 'alone' : 'any', no = [know.no.any, know.no[kind]].find(x => x?.[1] > now); if (no) return json({ no: no[0] });
  if (still('league ' + ip)) return json({ no: 'yours' }); if (often('league ' + ip, 30)) return json({ no: 'fast' });
  const purse = purse_(env), ids = [...b.ids, ...(b.id ? [b.id] : [])];
  // A league this copy doesn't know wakes nothing until the list has been fetched again, five times quickly and then every two minutes
  if (ids.some(i => !know.ids.has(i))) {
    know.asks = Math.min(5, know.asks + (now - know.at) / know.pause); know.at = now;
    if (know.asks >= 1) { know.asks--; const o = await purse.leagueList(); if (o.no) { know.no.any = [o.no, now + o.for]; return json({ no: o.no }); } know.ids = new Set(o.ids); know.pause = o.pause; lost = b.ids.filter(i => !know.ids.has(i)); }
    else if (!ids.some(i => know.ids.has(i))) return json({ no: 'wait' });
    if (b.id && !know.ids.has(b.id)) return json({ no: 'gone' }); if (b.as) b.as = b.as.filter((_, n) => know.ids.has(b.ids[n])); b.ids = b.ids.filter(i => know.ids.has(i)); if (!b.ids.length && b.op === 'see' && !b.all) return json({ leagues: lost.map(id => ({ id, gone: 1 })) });
  }
  const sum = async key => (await sha('league' + key)).slice(0, 16); if (b.by) b.by = await sum(b.by);
  const o = await purse.league(b, await sum(raw.me), ip); if (o.no && o.for) { if (o.no === 'yours') until('league ' + ip, o.for); else know.no[o.of || 'any'] = [o.no, now + o.for]; }
  if (o.id) know.ids.add(o.id); if (lost.length && o.leagues) o.leagues.push(...lost.map(id => ({ id, gone: 1 }))); delete o.for; delete o.of; return json(o);
}
