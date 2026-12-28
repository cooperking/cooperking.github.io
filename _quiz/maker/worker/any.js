// Playing any time: a quiz that people play alone, each when they like, with one table of results.
// What is stored, beside the quiz: 'any' the copy being played and its settings, 'y:p:ID' each player, 'y:a:ID' what they were shown and answered,
// 'y:fix' marks a quizmaster has changed, 'y:hide' wrong answers a quizmaster has taken out of the results
import { none, go, answerOf } from './tries.js';
const PLAYERS = 300, ANSWER = 3000, DAY = 864e5, STAY = 60 * DAY, GRACE = 15000, SETTLE = 20000;
const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
// The kinds are loaded the first time a quiz is played this way
let kinds; const load = () => kinds ||= import('./kinds.js').then(m => m.default).catch(e => { kinds = null; throw e; });
const J = JSON.stringify, safe = (f, no) => { try { return f() ?? no; } catch { return no; } };
const isMedia = m => !!m && ['pic', 'sound', 'video', 'film'].includes(m.k), full = q => !!(q && ((q.t || '').trim() || (q.a || '').trim() || isMedia(q.m))), owner = r => r?.by || 'main';
// What players get of a picture, sound or clip. A film's name stays here
const slim = m => isMedia(m) ? { k: m.k, id: m.id, ...Object.fromEntries(['from', 'len', 'fx', 'rate', 'back', 'alt'].filter(k => m[k]).map(k => [k, m[k]])) } : undefined;
const words = (QZ, q) => q.y && !q.a ? safe(() => QZ.kindOf(q).words(q), '') || '' : q.a || '';
const lonely = (QZ, q) => safe(() => QZ.lonely(q), 'together'), secsOf = (r, q) => +q.secs || +r.rules?.secs || 0, worthOf = (r, q) => (+q.p || 1) * (+r.rules?.pts || 1);
// The rounds of a quiz with its own rules put in. A round added while it was being played live isn't part of it
const roundsOf = z => (z.rounds || []).filter(r => !r.spot).map(r => ({ ...r, rules: { ...z.rules, ...r.rules } }));

// Why a question can't be played yet, if it can't
function lacking(QZ, q) {
  if (q.y) { const k = QZ.kindOf(q); if (k.id !== q.y) return true; if (safe(() => k.check?.(q), ['x'])?.length) return true; return !String(q.t || '').trim() && !isMedia(q.m); }
  if (!String(q.a || '').trim() || (!String(q.t || '').trim() && !isMedia(q.m))) return true;
  return q.mc ? !q.o : !!q.o && !q.o.includes(q.a);
}
// Everything there is to say about a quiz before it is opened: what is left out, what isn't finished, and whose rounds haven't been handed over
async function plan(quiz, masters, asked = {}) {
  const QZ = await load(), out = { n: 0, left: [], bad: [], waiting: [], rules: [] }, names = new Map((masters || []).map(m => [m.id, m.n]));
  for (const r of roundsOf(quiz)) {
    const l = [...(r.q || []), r.bonus].filter(full), who = owner(r), other = who !== 'main', about = { id: r.id, name: r.name || '', by: names.get(who) || '' };
    if (!l.length) { if (other) out.waiting.push({ ...about, why: 'empty' }); continue; }
    // A round that everyone has heard already is no secret
    if (other && !r.anyok && !asked[r.id]) out.waiting.push({ ...about, why: 'tick' });
    const go = l.filter(q => lonely(QZ, q) !== 'together'); out.n += go.length;
    for (const q of l) if (!go.includes(q)) { const n = safe(() => QZ.kindOf(q).name, 'Another kind'), x = out.left.find(x => x.n === n); if (x) x.k++; else out.left.push({ n, k: 1 }); }
    const k = go.filter(q => lacking(QZ, q)).length; if (k) out.bad.push({ ...about, by: other ? about.by : '', k });
    for (const x of ['stake', 'out']) if (r.rules[x] && !out.rules.includes(x)) out.rules.push(x);
  }
  if (quiz.joker) out.rules.push('joker');
  out.ok = out.n > 0 && !out.bad.length && !out.waiting.length; return out;
}
// The copy that is played. A question that was in the copy before keeps its id, so answers to it still belong to it
function copy(QZ, quiz, before, pick) {
  const had = new Map((before?.rounds || []).map(r => [r.id, r.q])), plain = ({ id, ...q }) => J(q);
  const rounds = roundsOf(quiz).map(r => {
    const l = [...(r.q || []), ...(r.bonus ? [{ ...r.bonus, bonus: 1 }] : [])].filter(q => full(q) && lonely(QZ, q) !== 'together').map(({ id, ...q }) => q);
    const old = had.get(r.id) || [], used = new Set(), take = f => l.forEach((q, i) => { if (q.id) return; const o = old.find((o, j) => !used.has(o.id) && (q.y || '') === (o.y || '') && f(q, o, i === j)); if (o) { used.add(o.id); q.id = o.id; } });
    take((q, o) => plain(q) === plain(o)); take((q, o) => !!q.t && q.t === o.t); take((q, o) => q.a === o.a && J(q.x) === J(o.x) && q.m?.id === o.m?.id);
    // What is left in the same place, with nothing added or taken out, is the same question put differently
    if (l.length === old.length) take((q, o, here) => here);
    for (const q of l) q.id ||= pick(LETTERS, 6);
    const { stake, out, top, ...rules } = r.rules;
    return { id: r.id, name: r.name || '', ask: r.ask || '', c: r.c, art: r.art, by: owner(r), rules, q: l };
  }).filter(r => r.q.length);
  return { title: quiz.title || '', theme: quiz.look || quiz.theme, me: quiz.me || '', rounds };
}
// An answer to a question that comes in parts, with each part's number put right: it can't claim to have been given before parts that had been shown by then
export function honest(q, v, x, n) {
  if (n < 2) return v; const held = x.h || {};
  if (q.y === 'higher') { const now = v.split(' '); return Array.from({ length: n }, (_, i) => { const t = held[i + 1] !== undefined ? String(held[i + 1]).split(' ')[i] : x.s <= i + 1 ? now[i] : ''; return /^[hl]/.test(t || '') ? t[0] + (i + 1) : '-'; }).join(' '); }
  if (!['letters', 'clues'].includes(q.y)) return v;
  const text = t => String(t || '').replace(/^\d{1,2}\|/, '').trim(), low = t => text(t).toLowerCase(); if (!text(v)) return '';
  let s = x.s; while (s > 1 && low(held[s - 1]) === low(v)) s--; return `${s}|${text(v)}`;
}

const low = t => String(t).trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 200);
export class Any {
  // o: the quiz's object. kit: said, sha and pick from the service
  constructor(o, kit) { this.o = o; Object.assign(this, kit); this.memo = new Map(); this.starts = new Map(); this.busy = new Map(); this.version = 0; this.table = null; }
  get s() { return this.o.store; }
  // Whether nothing is taken that people type for others to read: it is turned off for everybody, or this quiz has no typed messages as it is stored now, whatever the copy says that is played. play() and host() read it first
  // What players have typed isn't told to others in a quiz for children, as the quiz is now
  get young() { const q = this.s.map.get('quiz'); return !q || !!q.young; }
  get quiet() { const q = this.s.map.get('quiz'); return !!this.o.offs?.chat || !q || q.chat === false || !!q.young; }
  forget() { this.memo.clear(); this.table = null; this.starts.clear(); this.version++; }
  // Called after the quiz is saved. Turning it on or off takes effect at once; a change to a question goes in when the typing has stopped
  async saved(quiz) {
    const any = await this.s.get('any'), on = !!quiz.any?.on; if (!any && !on) return;
    if (!on) { if (any.on) await this.s.put('any', { ...any, on: false }); return; }
    if (any?.on) return this.s.put('any', { ...any, ...this.settings(quiz), edited: Date.now() });
    await this.refresh(true);
  }
  settings(quiz) { return { until: +quiz.any.until || 0, show: quiz.any.show === 'end' ? 'end' : 'each' }; }
  async refresh(now) {
    const s = this.s, any = await s.get('any'), quiz = await s.get('quiz'); if (!quiz.any?.on || (!now && (!any?.edited || Date.now() - any.edited < SETTLE))) return any;
    const QZ = await load(), p = await plan(quiz, await s.get('masters'), await this.played()), had = await s.get('any'), at = Date.now();
    // A quiz that isn't ready doesn't open. One that is open already keeps the copy it has
    if (!p.ok) { if (!had) return had; const next = { ...had, on: true, ...this.settings(quiz), edited: 0, behind: true }; await s.put('any', next); return next; }
    const next = { on: true, ...this.settings(quiz), at: had?.at || at, last: had?.last || at, quiz: copy(QZ, quiz, had?.quiz, this.pick) };
    if (J(next).length > 1500000) throw new Error('too big');
    await s.put('any', next); this.version++; this.memo.clear(); return next;
  }
  // The rounds that were asked in a live quiz that has finished
  async played() { const y = await this.s.get('sync'); return y?.done ? y.reach || {} : {}; }
  shut(any) { return !any?.on || (!!any.until && Date.now() > any.until); }
  async players() { return [...(await this.s.list({ prefix: 'y:p:' })).values()]; }
  async player(me) {
    const [id, key] = String(me || '').split('.'); if (!/^[a-z0-9]{10}$/.test(id) || !key) return null;
    const h = await this.sha('any:' + key), p = await this.s.get('y:p:' + id); return p && p.h === h ? p : null;
  }
  // A player's requests come in bursts of up to forty, then two a second
  slow(id) { const now = Date.now(), b = this.busy.get(id) || { n: 40, at: now }; b.n = Math.min(40, b.n + (now - b.at) / 500); b.at = now; if (this.busy.size > 1000) this.busy.clear(); this.busy.set(id, b); return b.n < 1 || (b.n--, false); }
  few(home) { const now = Date.now(), l = (this.starts.get(home) || []).filter(t => now - t < 600000); if (l.length >= 40) return false; if (this.starts.size > 2000) this.starts.clear(); this.starts.set(home, [...l, now]); return true; }

  // ---- What players ask for
  async play(b, home) {
    await this.s.get('quiz');
    const QZ = await load(), any = await this.refresh(), p = await this.player(b.me);
    if (!any?.quiz) return { error: 'none' };
    // Someone with a key that opens nothing is held to the same pace as a player
    if (b.op === 'look') return b.me && !p && this.slow('home ' + home) ? { error: 'fast' } : this.look(QZ, any, p);
    if (b.op === 'start') return this.start(any, b, home);
    if (!p) return { error: 'who' }; if (this.slow(p.id)) return { error: 'fast' };
    if (b.op === 'say') { if (!p.done || this.quiet) return { error: this.quiet ? 'off' : 'op' }; await this.s.put('y:p:' + p.id, { ...p, say: this.said(b.t, 140) }); this.version++; return this.results(QZ, any, p.id); }
    if (b.op === 'results') return p.done ? this.results(QZ, any, p.id) : { error: 'first' };
    if (b.op === 'done') return this.done(QZ, any, p);
    if (!['next', 'more', 'answer', 'guess'].includes(b.op)) return { error: 'op' };
    if (this.shut(any)) return { error: 'shut' };
    const r = any.quiz.rounds.find(r => r.id === b.r), i = r ? b.id ? r.q.findIndex(q => q.id === b.id) : b.q : -1, q = r?.q[i]; if (!q) return { error: 'moved' };
    const k = 'y:a:' + p.id, all = await this.s.get(k) || {}, fresh = !all[q.id], x = { s: 1, o: Date.now(), ...all[q.id] }, n = safe(() => QZ.stages(q), 1), typed = String(b.v ?? '').slice(0, ANSWER);
    if (p.done && x.v === undefined) return { error: 'over' };
    // A guess at a question that goes on after a wrong one, where each answer is shown straight away. A wrong one at a clue uses up that clue, and what is tried with sixteen words is kept here
    if (b.op === 'guess') {
      if (fresh || x.v !== undefined || any.show !== 'each') return { error: 'moved' }; if (q.y === 'wall') { let l; try { [l] = JSON.parse(typed); } catch {} const was = x.t || none(), y = go(QZ, q, was, l); if (!y) return { error: 'op' }; if (y.s !== was) await this.s.put(k, { ...all, [q.id]: { ...x, t: y.s } }); const at = y.s.g.findIndex(g => g.every(t => l.includes(t))); return { right: at >= 0, near: !!y.near, n: y.s.m[at] || '', all: y.s.g, names: y.s.m, slips: y.s.n }; }
      if (!['clues', 'letters'].includes(q.y) || x.s >= n || !typed.trim()) return { right: true }; const m = await this.one(QZ, r, q, { v: honest(q, typed, x, n) }); if (m === null) return { close: true }; if (m > 0) return { right: true };
      x.h = { ...x.h, [x.s]: typed.slice(0, 300) }; x.s++; await this.s.put(k, { ...all, [q.id]: x }); return { right: false };
    }
    if (b.op === 'answer') {
      // A question can't be answered before it has been shown
      if (fresh) return { error: 'moved' };
      if (x.v === undefined) {
        const secs = secsOf(r, q); x.at = Date.now() - x.o; if (secs && x.at > secs * 1000 + GRACE) { x.v = ''; x.late = 1; } else x.v = x.t ? answerOf(x.t) : honest(q, typed, x, n);
        await this.s.put(k, { ...all, [q.id]: x }); this.version++;
        if (Date.now() - (any.last || 0) > 36e5) await this.s.put('any', { ...await this.s.get('any'), last: Date.now() });
      }
      return { v: x.v, ...(x.late ? { late: true } : {}), ...(any.show === 'each' ? await this.told(QZ, r, q, p, x) : {}) };
    }
    if (b.op === 'more' && x.v === undefined && x.s < n && b.stage === x.s + 1) { x.h = { ...x.h, [x.s]: typed.slice(0, 300) }; x.s++; await this.s.put(k, { ...all, [q.id]: x }); }
    else if (fresh) await this.s.put(k, { ...all, [q.id]: x });
    return { id: q.id, ...this.asked(QZ, r, q, x.s, b.code), p: +q.p || 1, stages: n, stage: x.s, ...(secsOf(r, q) ? { secs: Math.max(1, Math.round(secsOf(r, q) - (Date.now() - x.o) / 1000)) } : {}), ...(x.v === undefined ? {} : { v: x.v, locked: any.show === 'each' ? await this.told(QZ, r, q, p, x) : {} }) };
  }
  asked(QZ, r, q, stage, code = '') { return { t: q.t || '', m: slim(q.m), ...(q.o ? { o: q.o } : {}), ...(q.y ? QZ.ask(q, stage, `${code}/${r.id}/${q.id}`) : {}) }; }
  async look(QZ, any, p) {
    const locked = {}, z = any.quiz, l = await this.players(), done = l.filter(x => x.done), mine = p && await this.s.get('y:a:' + p.id) || {};
    if (p) for (const r of z.rounds) for (const [i, q] of r.q.entries()) { const x = mine[q.id]; if (x?.v === undefined) continue; const { r: how, am, ...o } = any.show === 'each' ? await this.told(QZ, r, q, p, x) : {}; (locked[r.id] ||= {})[i] = { t: q.t || '', v: x.v, said: this.wordsOf(QZ, q, x.v), ...o }; }
    return { title: z.title, theme: z.theme, by: z.me, show: any.show, until: any.until || 0, shut: !!this.shut(any), n: z.rounds.reduce((n, r) => n + r.q.length, 0), played: done.map(x => x.n).slice(-60), more: Math.max(0, done.length - 60),
      rounds: z.rounds.map(r => ({ id: r.id, name: r.name, c: r.c, art: r.art, n: r.q.length, ...(p ? { ask: r.ask, rules: r.rules, ids: r.q.map(q => q.id), of: r.q.map(q => worthOf(r, q)) } : {}) })),
      ...(p ? { you: { id: p.id, n: p.n, done: !!p.done, say: this.quiet ? '' : p.say || '', locked } } : {}) };
  }
  async start(any, b, home) {
    if (this.shut(any)) return { error: 'shut' }; const wanted = this.said(b.n, 30); if (!wanted) return { error: 'name' };
    if (!this.few(home)) return { error: 'fast' };
    // was: whoever played on the same device before. knew: how many answers had been shown on it by then
    const first = await this.player(b.was), had = first && await this.s.get('y:a:' + first.id) || {}, knew = first ? Math.max(first.knew || 0, any.show === 'each' ? Object.values(had).filter(x => x.v !== undefined).length : first.done ? Object.keys(had).length : 0) : 0;
    const key = this.pick(LETTERS, 32), id = this.pick(LETTERS, 10), h = await this.sha('any:' + key); let l = await this.players();
    if (l.length >= PLAYERS) {
      // People who began over a day ago and answered nothing make room
      const old = []; for (const p of l) if (!p.done && Date.now() - p.at > DAY && !Object.values(await this.s.get('y:a:' + p.id) || {}).some(x => x.v)) old.push(p.id);
      if (!old.length) return { error: 'full' }; await this.s.delete(old.flatMap(i => ['y:p:' + i, 'y:a:' + i])); l = await this.players();
    }
    let n = wanted, k = 2; while (l.some(p => p.n.toLowerCase() === n.toLowerCase())) n = `${wanted} ${k++}`;
    await this.s.put({ ['y:p:' + id]: { id, h, n, at: Date.now(), ...(first ? { with: first.with || first.id, knew } : {}) }, any: { ...await this.s.get('any'), last: Date.now() } }); await this.o.later(); this.version++;
    return { me: `${id}.${key}`, n };
  }
  async done(QZ, any, p) {
    const k = 'y:a:' + p.id, all = { ...await this.s.get(k) }, review = [];
    if (!p.done) {
      for (const r of any.quiz.rounds) for (const q of r.q) if (all[q.id]?.v === undefined) all[q.id] = { s: 1, ...all[q.id], v: '', at: 0 };
      await this.s.put({ [k]: all, ['y:p:' + p.id]: { ...p, done: Date.now() } }); this.version++;
    }
    for (const r of any.quiz.rounds) for (const [i, q] of r.q.entries()) {
      const x = all[q.id]; if (!x) continue; const { r: how, ...o } = await this.told(QZ, r, q, p, x);
      review.push({ r: r.id, q: i, ...this.asked(QZ, r, q, safe(() => QZ.stages(q), 1)), v: x.v, ...o, x: how });
    }
    const res = await this.results(QZ, any, p.id), me = res.table.find(t => t.you); return { points: me?.points || 0, of: res.of, review, results: res };
  }
  // The answer to one question, with how this player did. Only for someone whose own answer is locked
  async told(QZ, r, q, p, x) {
    const l = await this.entries(q), me = l.find(e => e.id === p.id) || { id: p.id, n: p.n, v: x.v, at: x.at }, rest = l.filter(e => e.id !== p.id), k = QZ.kindOf(q), m = (await this.marks(QZ, r, q, [me, ...rest]))[p.id];
    const seen = [me, ...(q.y && (k.marks || k.counts) ? rest : rest.slice(-12))].filter(e => e.v), how = q.y ? safe(() => QZ.tell(q, seen).r, {}) : undefined, wait = m === null || m === undefined;
    if (how?.s) how.s = wait ? [] : [[p.n, m]];
    return { a: words(QZ, q), n: q.n || '', had: QZ.qid(q), am: slim(q.am), ...(how ? { r: how } : {}), mark: wait ? null : m, points: this.points(QZ, r, q, m, x), of: worthOf(r, q), ...(wait ? { wait: true } : {}), ...(q.y && k.marks && !k.pointless ? { sofar: true } : {}) };
  }
  points(QZ, r, q, m, x) { return safe(() => QZ.points(r, q, m, { at: x.at, len: (secsOf(r, q) || 20) * 1000, said: !!x.v }), 0); }
  async entries(q) {
    const l = []; for (const p of await this.players()) { const x = (await this.s.get('y:a:' + p.id))?.[q.id]; if (x && x.v !== undefined) l.push({ id: p.id, n: p.n, v: x.v, at: x.at }); } return l;
  }
  // How everyone did on a question. What a quizmaster has changed wins
  async marks(QZ, r, q, l) {
    const fix = (await this.s.get('y:fix'))?.[q.id] || {}, k = QZ.kindOf(q), out = {};
    if (q.y && k.marks) Object.assign(out, safe(() => QZ.marks(q, l.filter(e => e.v), []), {}));
    else for (const e of l) { const at = q.id + '\n' + e.v; if (!this.memo.has(at)) { if (this.memo.size > 20000) this.memo.clear(); this.memo.set(at, safe(() => this.one(QZ, r, q, e), null)); } out[e.id] = this.memo.get(at); }
    for (const e of l) if (!e.v) out[e.id] = 0; else { const f = fix[e.id] ?? fix['=' + low(this.wordsOf(QZ, q, e.v))]; if (typeof f === 'number') out[e.id] = f; }
    return out;
  }
  // Something typed that isn't the answer is wrong, unless it's near enough for a person to look at: a word in common, or most of the letters
  one(QZ, r, q, e) {
    if (!q.y && !q.o && r.rules.exact) return QZ.typed.typed(r.rules, e.v, QZ.typed.right(q), q.t) ? 1 : 0;
    const m = QZ.marks(q, [e], [])[e.id] ?? null; if (m !== null || !this.typed(q)) return m;
    return QZ.typed.perhaps(this.wordsOf(QZ, q, e.v), words(QZ, q)) ? null : 0;
  }

  // ---- The results, worked out when something has changed since they were last asked for
  async board(QZ, any) {
    if (this.table?.v === this.version && this.table.any === any.at) return this.table;
    const v = this.version, l = await this.players(), all = new Map(), sum = new Map(l.map(p => [p.id, { got: 0, right: 0, wait: 0, k: 0 }])), qs = [], check = [], hide = await this.s.get('y:hide') || []; let of = 0;
    for (const p of l) all.set(p.id, await this.s.get('y:a:' + p.id) || {});
    for (const r of any.quiz.rounds) for (const [i, q] of r.q.entries()) {
      const k = QZ.kindOf(q), e = l.filter(p => all.get(p.id)[q.id]?.v !== undefined).map(p => ({ id: p.id, n: p.n, v: all.get(p.id)[q.id].v, at: all.get(p.id)[q.id].at })), m = await this.marks(QZ, r, q, e), wrong = new Map(); let right = 0, n = 0;
      if (!k.pointless) of += worthOf(r, q);
      for (const x of e) {
        const s = sum.get(x.id), got = m[x.id]; if (all.get(x.id)[q.id].at) s.k++; if (got === null || got === undefined) { s.wait++; check.push({ p: x.id, n: x.n, r: r.id, q: i, id: q.id, v: this.wordsOf(QZ, q, x.v), by: r.by }); continue; }
        s.got += this.points(QZ, r, q, got, all.get(x.id)[q.id]); if (got >= 1) s.right++; n++; right += Math.min(1, Math.max(0, got));
        if (got === 0 && x.v && this.typed(q)) { const t = this.wordsOf(QZ, q, x.v).trim().replace(/ \((clue|step) \d+\)$/, ''), key = t.toLowerCase(); if (t.length > 1 && t.length < 60 && !hide.includes(q.id + '\n' + key)) { const w = wrong.get(key) || { t, k: 0, key }; w.k++; wrong.set(key, w); } }
      }
      const w = [...wrong.values()].sort((a, b) => b.k - a.k || b.t.length - a.t.length)[0];
      qs.push({ r: r.id, by: r.by, round: r.name, i, id: q.id, t: q.t || '', a: words(QZ, q), n, share: n ? right / n : 0, fair: !lonely(QZ, q) && !k.pointless && !(q.y && k.marks), ...(w ? { wrong: { t: w.t, k: w.k, key: q.id + '\n' + w.key } } : {}) });
    }
    const kin = p => l.filter(o => o !== p && (o.with || o.id) === (p.with || p.id)).map(o => o.n), rows = l.map(p => { const s = sum.get(p.id), same = kin(p); return { ...(same.length ? { same, knew: p.knew || 0 } : {}), id: p.id, n: p.n, points: Math.round(s.got * 2) / 2, right: s.right, wait: s.wait, at: p.done || 0, k: s.k, ...(p.done && p.say ? { say: p.say } : {}) }; });
    const done = rows.filter(p => p.at).sort((a, b) => b.points - a.points || b.right - a.right || a.at - b.at); done.forEach((p, i) => { p.no = i && done[i - 1].points === p.points ? done[i - 1].no : i + 1; });
    return this.table = { v, any: any.at, of, total: qs.length, done, on: rows.filter(p => !p.at).sort((a, b) => b.k - a.k), qs, check };
  }
  typed(q) { return !q.o && (!q.y || ['jumble', 'vowels', 'first', 'letters', 'clues', 'glimpse', 'who'].includes(q.y)); }
  wordsOf(QZ, q, v) { return q.y ? String(safe(() => QZ.kindOf(q).text(QZ.ask(q, 99, '').d, v), v) ?? '').slice(0, 400) : String(v).slice(0, 200); }
  // What everyone who has finished may see. Marks and answers of others stay out of it
  async results(QZ, any, id) {
    const b = await this.board(QZ, any), fair = b.qs.filter(q => q.fair && q.n > 1).sort((a, b) => a.share - b.share), name = q => q.t || `Question ${q.i + 1}${q.round ? `, ${q.round}` : ''}`, show = q => q && { id: q.id, q: name(q), a: q.a, share: Math.round(q.share * 100), n: q.n };
    const hard = b.done.length > 1 && fair.length > 1 && fair[0].share < fair.at(-1).share ? fair[0] : null, easy = hard ? fair.at(-1) : null;
    // A wrong answer several people gave comes first, then the ones to the easier questions
    const wrong = b.qs.filter(q => q.wrong && !this.young).sort((a, b) => b.wrong.k - a.wrong.k || b.share - a.share).slice(0, 5).map(q => ({ q: name(q), t: q.wrong.t, a: q.a, k: q.wrong.k }));
    return { of: b.of, table: b.done.map(p => ({ no: p.no, n: p.n, points: p.points, ...(p.wait ? { wait: p.wait } : {}), ...(p.say && !this.quiet ? { say: p.say } : {}), ...(p.same ? { same: p.same.slice(0, 5) } : {}), ...(p.id === id ? { you: true } : {}) })), playing: b.on.map(p => p.n).slice(0, 40), hard: show(hard), easy: show(easy), wrong, until: any.until || 0, shut: !!this.shut(any), ...(this.quiet ? { typed: false } : {}) };
  }

  // ---- What quizmasters ask for. Each sees the questions and answers of their own rounds only
  async host(role, b) {
    const QZ = await load(), s = this.s, quiz = await s.get('quiz'), masters = await s.get('masters') || [], any = await this.refresh(b.op === 'open' && role === 'main'), pl = await plan(quiz, masters, await this.played());
    if (any?.quiz) {
      const mine = id => any.quiz.rounds.some(r => r.by === role && r.q.some(q => q.id === id)), p = typeof b.p === 'string' && await s.get('y:p:' + b.p), fix = { ...await s.get('y:fix') };
      // A mark is for one player, or for everyone who says the same words, those who are still to play included
      const to = p ? p.id : typeof b.v === 'string' && b.v.trim() ? '=' + low(b.v) : '';
      if (b.op === 'mark' && to && mine(b.id) && (b.m === null || (typeof b.m === 'number' && b.m >= 0 && b.m <= 1))) { const l = { ...fix[b.id] }; if (b.m === null) delete l[to]; else if (Object.keys(l).length < 500) l[to] = b.m; await s.put('y:fix', { ...fix, [b.id]: l }); }
      else if (b.op === 'remove' && p && role === 'main') { await s.delete(['y:p:' + p.id, 'y:a:' + p.id]); for (const k in fix) { const { [p.id]: gone, ...l } = fix[k]; fix[k] = l; } await s.put('y:fix', fix); }
      else if (b.op === 'unsay' && p) await s.put('y:p:' + p.id, { ...p, say: '' });
      else if (b.op === 'hide' && typeof b.key === 'string' && mine(b.key.split('\n')[0])) await s.put('y:hide', [...await s.get('y:hide') || [], b.key.slice(0, 100)].slice(-300));
      else if (b.op === 'empty' && role === 'main') await this.empty();
      if (['mark', 'remove', 'unsay', 'hide', 'empty'].includes(b.op)) this.version++;
    }
    const o = { plan: pl, on: !!any?.on, shut: this.shut(any), show: any?.show, until: any?.until || 0, behind: !!any?.behind, stay: STAY / DAY }; if (!any?.quiz) return o;
    const t = await this.board(QZ, any), res = await this.results(QZ, any), own = q => q.by === role, seen = x => x && t.qs.some(q => own(q) && q.id === x.id) ? x : null;
    const row = p => ({ id: p.id, n: p.n, points: p.points, no: p.no, wait: p.wait, k: p.k, done: p.at, ...(p.say && !this.quiet ? { say: p.say } : {}), ...(p.same ? { same: p.same.slice(0, 5), knew: p.knew } : {}) }), at = b.op === 'person' && typeof b.p === 'string' ? await s.get('y:p:' + b.p) : null;
    return { ...o, of: t.of, total: t.total, done: t.done.map(row), playing: t.on.map(row), hard: seen(res.hard), easy: seen(res.easy),
      wrong: t.qs.filter(q => own(q) && q.wrong && !this.young).sort((a, b) => b.wrong.k - a.wrong.k || b.share - a.share).slice(0, 12).map(q => ({ q: q.t, a: q.a, t: q.wrong.t, k: q.wrong.k, key: q.wrong.key })),
      qs: t.qs.map(q => ({ r: q.r, round: q.round, i: q.i, n: q.n, share: Math.round(q.share * 100), ...(own(q) ? { id: q.id, t: q.t, a: q.a } : { hid: true }) })),
      check: t.check.filter(own).slice(0, 300).map(({ by, ...c }) => { const q = t.qs.find(q => q.id === c.id); return { ...c, t: q.t, a: q.a }; }),
      ...(b.op === 'question' ? { question: await this.saidTo(QZ, any, b.id, role) } : {}),
      ...(at ? { person: { id: at.id, n: at.n, l: await this.answersOf(QZ, any, at, role) } } : {}) };
  }
  async answersOf(QZ, any, p, role) {
    const all = await this.s.get('y:a:' + p.id) || {}, fix = await this.s.get('y:fix') || {}, l = [];
    for (const r of any.quiz.rounds) if (r.by === role) for (const [i, q] of r.q.entries()) {
      const x = all[q.id]; if (x?.v === undefined) continue; const m = (await this.marks(QZ, r, q, await this.entries(q)))[p.id];
      l.push({ r: r.id, round: r.name, q: i, id: q.id, t: q.t, a: words(QZ, q), v: this.wordsOf(QZ, q, x.v), mark: m ?? null, points: this.points(QZ, r, q, m, x), of: worthOf(r, q), fixed: (fix[q.id]?.[p.id] ?? fix[q.id]?.['=' + low(this.wordsOf(QZ, q, x.v))]) !== undefined });
    }
    return l;
  }
  // Everything said to one question, the same words together, with how each is marked
  async saidTo(QZ, any, id, role) {
    for (const r of any.quiz.rounds) for (const q of r.q) if (q.id === id && r.by === role) {
      const e = await this.entries(q), m = await this.marks(QZ, r, q, e), fix = (await this.s.get('y:fix'))?.[id] || {}, l = new Map();
      for (const x of e) { const v = this.wordsOf(QZ, q, x.v), k = low(v), o = l.get(k) || { v, n: [], mark: m[x.id] ?? null, fixed: fix['=' + k] !== undefined }; o.n.push(x.n); l.set(k, o); }
      return { id, t: q.t, a: words(QZ, q), round: r.name, l: [...l.values()].sort((a, b) => (a.v ? 0 : 1) - (b.v ? 0 : 1) || b.n.length - a.n.length).slice(0, 200) };
    }
    return null;
  }
  async empty() { await this.s.delete([...(await this.s.list({ prefix: 'y:' })).keys()]); this.version++; }
  // Removes everyone's names and answers sixty days after the last person played. Returns when to look again
  async old() {
    const any = await this.s.get('any'); if (!any || !(await this.s.list({ prefix: 'y:' })).size) return Infinity;
    const due = (any.last || any.at || 0) + STAY; if (due > Date.now()) return due; await this.empty(); return Infinity;
  }
}
