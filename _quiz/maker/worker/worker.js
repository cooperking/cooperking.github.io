// Quiz maker: stores each quiz with its pictures and clips, and carries it live from the quizmaster to the players.
import { DurableObject } from 'cloudflare:workers';

const OWNER = '689cce617949e78265032dabf67aeb64323a4dfe1c757e1e9a31222239dbc656';
const FIRST = { salt: 'aecd9b84eac3da347295e7a0f20277c3', hash: 'df216d7252dd5ca3e6c6c32b5d5012814a0ae8313e84124e525624cb652d027a' };
const FILMS = 'W1siMDEiLCAiUm9hZCB0byBQZXJkaXRpb24iLCAyMDAyLCAiSW4gdGhlIHJhaW46IOKAnEnigJltIGdsYWQgaXTigJlzIHlvdeKAnSJdLCBbIjAyIiwgIlNhdmluZyBQcml2YXRlIFJ5YW4iLCAxOTk4LCAiVGhlIGxhbmRpbmcgY3JhZnQ6IENhcHRhaW4gTWlsbGVy4oCZcyBzaGFraW5nIGhhbmQiXSwgWyIwMyIsICJNYW5jaGVzdGVyIGJ5IHRoZSBTZWEiLCAyMDE2LCAiUmFuZGkgYW5kIExlZSBpbiB0aGUgc3RyZWV0Il0sIFsiMDQiLCAiTWlzc2lzc2lwcGkgQnVybmluZyIsIDE5ODgsICJBbmRlcnNvbiB0YWtlcyBvdmVyIHRoZSBzaGF2ZSBhdCB0aGUgYmFyYmVy4oCZcyJdLCBbIjA1IiwgIlRvIEtpbGwgYSBNb2NraW5nYmlyZCIsIDE5NjIsICLigJxNaXNzIEplYW4gTG91aXNlLCBzdGFuZCB1cC4gWW91ciBmYXRoZXLigJlzIHBhc3Npbmcu4oCdIl0sIFsiMDYiLCAiVW5mb3JnaXZlbiIsIDE5OTIsICLigJxJdOKAmXMgYSBoZWxsIG9mIGEgdGhpbmcsIGtpbGxpbmcgYSBtYW7igJ0iXSwgWyIwNyIsICJXaXRuZXNzIiwgMTk4NSwgIlRoZSBiYXJuIHJhaXNpbmciXSwgWyIwOCIsICJBIE1hbiBmb3IgQWxsIFNlYXNvbnMiLCAxOTY2LCAi4oCc4oCmYnV0IGZvciBXYWxlcyHigJ0iXSwgWyIwOSIsICJTdGFybWFuIiwgMTk4NCwgIuKAnFJlZCBsaWdodCBzdG9wLCBncmVlbiBsaWdodCBnbywgeWVsbG93IGxpZ2h0IGdvIHZlcnkgZmFzdOKAnSJdLCBbIjEwIiwgIlBsYWNlcyBpbiB0aGUgSGVhcnQiLCAxOTg0LCAiVGhlIGxhc3Qgc2NlbmU6IGNvbW11bmlvbiBpbiBjaHVyY2giXSwgWyIxMSIsICJPZiBHb2RzIGFuZCBNZW4iLCAyMDEwLCAiVGhlIGxhc3Qgc3VwcGVyLCB0byBTd2FuIExha2UiXSwgWyIxMiIsICJUaGUgR29kZmF0aGVyIiwgMTk3MiwgIuKAnEnigJltIGdvaW5nIHRvIG1ha2UgaGltIGFuIG9mZmVyIGhlIGNhbuKAmXQgcmVmdXNlLuKAnSJdLCBbIjEzIiwgIlRoZSBTaGF3c2hhbmsgUmVkZW1wdGlvbiIsIDE5OTQsICJBbmR5IHBsYXlzIE1vemFydCBvdmVyIHRoZSBsb3Vkc3BlYWtlcnMiXSwgWyIxNCIsICJPbmx5IFR3byBDYW4gUGxheSIsIDE5NjIsICJBdCB0aGUgbGlicmFyeSwgd2l0aCBMaXogaW4gdGhlIGZsb3dlcmVkIGhhdCJdLCBbIjE1IiwgIlRoZSBOdW7igJlzIFN0b3J5IiwgMTk1OSwgIkRyIEZvcnR1bmF0aTog4oCcWW914oCZbGwgbmV2ZXIgYmUgdGhlIGtpbmQgb2YgbnVuIHlvdXIgY29udmVudCBleHBlY3Rz4oCdIl0sIFsiMTYiLCAiUHN5Y2hvIiwgMTk2MCwgIlRoZSBzaG93ZXIiXSwgWyIxNyIsICJIZWxsIG9yIEhpZ2ggV2F0ZXIiLCAyMDE2LCAiVGhlIFQtQm9uZSBDYWbDqSB3YWl0cmVzcyJdLCBbIjE4IiwgIlRoZSBHcmVlbiBNaWxlIiwgMTk5OSwgIuKAnEnigJltIHRpcmVkLCBib3Nz4oCdIl0sIFsiMTkiLCAiTm8gQ291bnRyeSBmb3IgT2xkIE1lbiIsIDIwMDcsICJUaGUgY29pbiB0b3NzIl0sIFsiMjAiLCAiR29vZEZlbGxhcyIsIDE5OTAsICJJbnRvIHRoZSBDb3BhY2FiYW5hIHRocm91Z2ggdGhlIGtpdGNoZW4iXSwgWyIyMSIsICJUaGUgUmVtYWlucyBvZiB0aGUgRGF5IiwgMTk5MywgIk1pc3MgS2VudG9uIHRha2VzIHRoZSBib29rIGZyb20gU3RldmVucyJdXQ==';
const CHUNK = 1500000, FILE_MAX = 40e6, QUIZ_MAX = 300e6, TEXT_MAX = 600000;
const CORS = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE', 'Access-Control-Allow-Headers': 'authorization,content-type',
  'Access-Control-Expose-Headers': 'content-length', 'Access-Control-Max-Age': '86400'
};
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
const pick = (from, n) => [...crypto.getRandomValues(new Uint32Array(n))].map(x => from[x % from.length]).join('');
async function stretch(password, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(salt.match(/../g), h => parseInt(h, 16)), iterations: 100000 }, k, 256));
}
const tidy = p => String(p || '').trim().toLowerCase().replace(/[\s-]+/g, '-');

// ---- One for everything: the password for making quizzes, and the list of quizzes
export class Desk extends DurableObject {
  async allowed(password, ip) {
    const now = Date.now(), k = 'try:' + ip, t = await this.ctx.storage.get(k), tries = t && now - t.at < 600000 ? t : { at: now, n: 0 };
    if (tries.n >= 10) return 'wait';
    const p = await this.ctx.storage.get('password') || FIRST;
    if (await stretch(tidy(password), p.salt) === p.hash) { await this.ctx.storage.delete(k); return 'yes'; }
    tries.n++;
    await this.ctx.storage.put(k, tries);
    return 'no';
  }
  async setPassword(password) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await this.ctx.storage.put('password', { salt, hash: await stretch(tidy(password), salt) });
  }
  // ---- People who sign in with their email. Codes last ten minutes; a sign-in lasts half a year on each device
  async code(email, ip) {
    const s = this.ctx.storage, now = Date.now(), hour = Math.floor(now / 36e5);
    for (const [k, most] of [['n:' + email, 6], ['n:' + ip, 30], ['n:all', 60]]) {
      const c = await s.get(k), n = c?.hour === hour ? c.n : 0; if (n >= most) return null;
      await s.put(k, { hour, n: n + 1 });
    }
    const code = pick('0123456789', 6);
    await s.put('mail:' + email, { h: await sha(email + ':' + code), until: now + 600000, tries: 0 });
    return code;
  }
  async few(k, most) {
    const s = this.ctx.storage, hour = Math.floor(Date.now() / 36e5), c = await s.get('n:' + k), n = c?.hour === hour ? c.n : 0;
    if (n >= most) return false; await s.put('n:' + k, { hour, n: n + 1 }); return true;
  }
  async enter(email, code) {
    const s = this.ctx.storage, k = 'mail:' + email, m = await s.get(k);
    if (!m || m.until < Date.now() || m.tries >= 5) return { error: 'old' };
    if (m.h !== await sha(email + ':' + String(code).replace(/\D/g, ''))) { await s.put(k, { ...m, tries: m.tries + 1 }); return { error: 'code' }; }
    await s.delete(k);
    return this.admit(email);
  }
  // who: an email address, or 'link:…' for someone who came by a link and hasn't given one
  async admit(who) {
    const token = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('in:' + await sha(token), { email: who, until: Date.now() + 180 * 864e5 });
    return { token };
  }
  // An invitation signs in whoever opens it, on a few devices, for thirty days
  async invite(who, left) {
    const t = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('inv:' + await sha(t), { who, left, until: Date.now() + 30 * 864e5 });
    return t;
  }
  async accept(t) {
    const s = this.ctx.storage, k = 'inv:' + await sha(String(t)), i = await s.get(k);
    if (!i || i.until < Date.now() || i.left < 1) return { error: 'old' };
    await s.put(k, { ...i, left: i.left - 1 }); await this.keep(i.who, { maker: true });
    return this.admit(i.who);
  }
  async who(token) {
    const s = this.ctx.storage, k = 'in:' + await sha(String(token || '')), i = await s.get(k);
    if (!i) return null; if (i.until < Date.now()) { await s.delete(k); return null; }
    return { email: i.email, maker: false, quizzes: [], asked: [], ...await s.get('user:' + i.email) };
  }
  async leave(token) { await this.ctx.storage.delete('in:' + await sha(String(token || ''))); }
  async keep(email, change) {
    const k = 'user:' + email, u = { maker: false, quizzes: [], asked: [], ...await this.ctx.storage.get(k) };
    if (change.maker) u.maker = true;
    if (change.add) u.quizzes = [change.add, ...u.quizzes.filter(q => q.code !== change.add.code || q.key !== change.add.key)].slice(0, 200);
    if (change.only) u.quizzes = u.quizzes.filter(q => change.only.includes(q.key));
    if (change.ask) { u.maker = true; u.asked = [change.ask, ...u.asked.filter(a => a.code !== change.ask.code || a.id !== change.ask.id)].slice(0, 200); }
    await this.ctx.storage.put(k, u);
  }
  async note(code, title) { await this.ctx.storage.put('quiz:' + code, { code, title, at: Date.now() }); }
  async drop(code) { await this.ctx.storage.delete('quiz:' + code); }
  async all() { return [...(await this.ctx.storage.list({ prefix: 'quiz:' })).values()].sort((a, b) => b.at - a.at); }
}

// ---- Rounds that belong to different quizmasters. 'main' is the one who made the quiz
const media = q => q && q.m && ['pic', 'sound', 'video', 'film'].includes(q.m.k), full = q => !!(q && ((q.t || '').trim() || (q.a || '').trim() || media(q)));
const owner = r => r?.by || 'main';
// What everyone else sees of a round: its name, look and number of questions
function veil(r) {
  const blank = q => ({ t: '', a: '', n: '', p: +q.p || 1, hid: true }), l = (r.q || []).filter(full);
  return { id: r.id, name: r.name, c: r.c, art: r.art, by: r.by, was: r.was, late: !!r.late, hid: true, ask: '', show: r.show === 'each' || l.some(media) ? 'each' : 'theme', eg: (r.eg || []).filter(full).map(blank), q: l.map(blank), bonus: full(r.bonus) ? blank(r.bonus) : null };
}
const seenBy = (quiz, role) => ({ ...quiz, rounds: (quiz.rounds || []).map(r => owner(r) === role ? r : veil(r)) });
const files = o => [...JSON.stringify(o || {}).matchAll(/"id":"([a-z0-9]{20})"/g)].map(m => m[1]);
// Changes one place in a nested object. null takes it out
function setAt(o, path, v) {
  if (!Array.isArray(path) || !path.length || path.length > 4 || path.some(k => typeof k !== 'string' || k.length > 40 || ['__proto__', 'constructor', 'prototype'].includes(k))) return;
  for (const k of path.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  const k = path.at(-1); if (v === null || v === undefined) delete o[k]; else o[k] = v;
}
// A screen without the list of files players fetch early
const bare = f => { if (!f) return null; const { ahead, pics, ...o } = f; return o; };
const mailbox = e => { const t = String(e || '').trim().toLowerCase(); return t.length < 200 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(t) ? t : ''; };
const newKey = () => [4, 4, 4].map(n => pick('abcdefghjkmnpqrstuvwxyz23456789', n)).join('-');

// ---- One for each quiz
export class Quiz extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async create(quiz) {
    if (await this.ctx.storage.get('lock')) return null;
    const key = newKey();
    await this.ctx.storage.put({ lock: await sha('quiz:' + key), quiz, rev: 1 });
    return key;
  }
  async exists() { return !!await this.ctx.storage.get('lock'); }
  // Which quizmaster a key belongs to: 'main', another quizmaster's id, or null
  async opens(key) {
    const m = await this.ctx.storage.get(['lock', 'masters']), h = await sha('quiz:' + String(key).toLowerCase());
    if (!m.get('lock')) return null;
    return m.get('lock') === h ? 'main' : (m.get('masters') || []).find(x => x.lock === h)?.id || null;
  }
  // What a signed-in person sees in their list. For someone added by email, their own key as well
  async card(key, id, email) {
    const m = await this.ctx.storage.get(['quiz', 'masters']), x = id && (m.get('masters') || []).find(x => x.id === id && x.email === email), k = x ? x.key : key;
    const role = k && await this.opens(k); if (!role) return null;
    const rounds = (m.get('quiz').rounds || []).map((r, i) => owner(r) === role ? { i: i + 1, name: r.name } : null).filter(Boolean);
    return { key: k, role, title: m.get('quiz').title, ...(role === 'main' ? {} : { n: (m.get('masters') || []).find(x => x.id === role)?.n, rounds }) };
  }
  async names(role) { return (await this.ctx.storage.get('masters') || []).map(x => ({ id: x.id, n: x.n, ...(role === 'main' ? { key: x.key, email: x.email } : {}) })); }
  async read(role) {
    const m = await this.ctx.storage.get(['quiz', 'rev', 'state', 'sync', 'bytes', 'rev:' + role]);
    return { quiz: seenBy(m.get('quiz'), role), role, masters: await this.names(role), ...(role === 'main' ? { out: Object.values((await this.ctx.storage.get('bin')) || {}).filter(r => owner(r) !== 'main').map(veil) } : {}), rev: (role === 'main' ? m.get('rev') : m.get('rev:' + role)) || 1, state: m.get('state'), sync: m.get('sync'), bytes: m.get('bytes') || 0 };
  }
  // The main quizmaster saves the settings, the order and their own rounds. Others save only the rounds that are theirs
  async write(role, quiz, rev) {
    const s = this.ctx.storage, k = role === 'main' ? 'rev' : 'rev:' + role, now = await s.get(k) || 1, old = await s.get('quiz');
    if (rev !== now) return { conflict: now };
    const had = new Map((old.rounds || []).map(r => [r.id, r]));
    let next;
    if (role === 'main') {
      const bin = await s.get('bin') || {}, people = new Set((await s.get('masters') || []).map(x => x.id)), kept = new Set();
      const rounds = (quiz.rounds || []).map(r => {
        const o = had.get(r.id) || (r.hid ? bin[r.id] : null), by = people.has(r.by) ? r.by : undefined;
        if (r.hid && !o) return null;
        kept.add(r.id); delete bin[r.id];
        if (o && owner(o) !== 'main') return { ...o, by: by || o.by };
        // A hidden copy from a page that is out of date never replaces the real round
        if (r.hid) return o;
        return { ...r, by, hid: undefined };
      }).filter(Boolean);
      for (const r of had.values()) if (!kept.has(r.id) && owner(r) !== 'main') bin[r.id] = r;
      next = { ...quiz, rounds };
      await s.put('bin', bin);
    } else {
      const mine = new Map((quiz.rounds || []).map(r => [r.id, r]));
      // A round that has been taken out for now still keeps what its quizmaster writes
      const bin = await s.get('bin') || {}; let kept = false;
      for (const [id, r] of mine) if (bin[id] && owner(bin[id]) === role) { bin[id] = { ...r, id, by: bin[id].by, hid: undefined }; kept = true; }
      if (kept) await s.put('bin', bin);
      next = { ...old, rounds: old.rounds.map(r => owner(r) === role && mine.has(r.id) ? { ...mine.get(r.id), id: r.id, by: r.by, hid: undefined } : r) };
    }
    await s.put({ quiz: next, [k]: now + 1 });
    this.tell(w => w.host, { edited: role });
    return { rev: now + 1, quiz: seenBy(next, role) };
  }
  // Adds, renames and removes quizmasters, makes one a new code, and passes a round from one to another
  async people_(b, role = 'main') {
    // Anyone can add rounds of their own and take them out again
    if (role !== 'main') {
      const s = this.ctx.storage, quiz = await s.get('quiz'), k = 'rev:' + role;
      if (b.op === 'more' && b.r && typeof b.r.id === 'string' && /^[a-z0-9]{8}$/.test(b.r.id) && quiz.rounds.length < 60 && !quiz.rounds.some(r => r.id === b.r.id)) quiz.rounds.push({ ...b.r, by: role, hid: undefined, was: undefined });
      else if (b.op === 'drop' && quiz.rounds.some(r => r.id === b.round && r.by === role)) {
        const r = quiz.rounds.find(r => r.id === b.round), bin = await s.get('bin') || {};
        bin[r.id] = r; await s.put('bin', bin); quiz.rounds.splice(quiz.rounds.indexOf(r), 1);
      } else return { error: 'op' };
      for (const x of ['rev', k]) await s.put(x, (await s.get(x) || 1) + 1);
      await s.put('quiz', quiz); this.tell(w => w.host, { edited: role });
      return { masters: await this.names(role), quiz: seenBy(quiz, role), rev: await s.get(k) };
    }
    const s = this.ctx.storage, l = await s.get('masters') || [], quiz = await s.get('quiz'), m = l.find(x => x.id === b.id), n = String(b.n || '').trim().slice(0, 30), email = mailbox(b.email);
    if (b.op === 'add') {
      if (!n || l.length >= 40) return { error: 'name' };
      const key = newKey(); l.push({ id: pick('abcdefghijkmnpqrstuvwxyz23456789', 6), n, key, ...(email ? { email } : {}), lock: await sha('quiz:' + key) });
    } else if (b.op === 'name' && m) { if (n) m.n = n; }
    else if (b.op === 'email' && m && email) m.email = email;
    else if (b.op === 'key' && m) { m.key = newKey(); m.lock = await sha('quiz:' + m.key); for (const w of this.all()) if (this.who(w).role === m.id) w.close(4001, 'new code'); }
    else if (b.op === 'remove' && m) {
      if (quiz.rounds.some(r => r.by === m.id)) return { error: 'rounds' };
      l.splice(l.indexOf(m), 1); for (const w of this.all()) if (this.who(w).role === m.id) w.close(4001, 'removed');
    } else if (b.op === 'give') {
      const r = quiz.rounds.find(r => r.id === b.round), to = b.to === 'main' ? undefined : l.find(x => x.id === b.to)?.id;
      if (!r || (b.to !== 'main' && !to)) return { error: 'round' };
      // Pages open anywhere for either person have to fetch the quiz again before they can save
      for (const k of ['rev', `rev:${owner(r)}`, `rev:${b.to}`]) await s.put(k, (await s.get(k) || 1) + 1);
      delete r.was;
      r.by = to; await s.put('quiz', quiz); this.tell(w => w.host, { edited: 'main' });
    } else return { error: 'op' };
    await s.put('masters', l);
    return { masters: await this.names('main'), quiz: seenBy(quiz, 'main'), rev: await s.get('rev') || 1 };
  }
  async wipe() {
    for (const w of this.ctx.getWebSockets()) w.close(4004, 'deleted');
    await this.ctx.storage.deleteAll();
  }

  // Pictures, sounds and clips, kept in pieces
  async keep(req) {
    const type = req.headers.get('content-type') || '';
    if (!/^(image\/(jpeg|png|webp|gif)|audio\/[\w.+-]+|video\/(mp4|webm|quicktime))$/.test(type)) return json({ error: 'type' }, 415);
    const body = new Uint8Array(await req.arrayBuffer()), bytes = await this.ctx.storage.get('bytes') || 0;
    if (!body.length || body.length > FILE_MAX) return json({ error: 'size' }, 413);
    if (bytes + body.length > QUIZ_MAX) return json({ error: 'full' }, 413);
    const id = pick('abcdefghijklmnopqrstuvwxyz0123456789', 20), n = Math.ceil(body.length / CHUNK);
    for (let i = 0; i < n; i++) await this.ctx.storage.put(`m:${id}:${i}`, body.slice(i * CHUNK, (i + 1) * CHUNK));
    await this.ctx.storage.put({ [`f:${id}`]: { type, size: body.length, at: Date.now() }, bytes: bytes + body.length });
    return json({ id });
  }
  // Removes files the quiz no longer uses, once they are a day old or when asked
  async sweep(used) {
    used = [...used, ...files(await this.ctx.storage.get('quiz')), ...files(await this.ctx.storage.get('bin'))];
    const stored = await this.ctx.storage.list({ prefix: 'f:' });
    let bytes = 0;
    for (const [k, f] of stored) {
      const id = k.slice(2);
      if (used.includes(id) || Date.now() - (f.at || 0) < 864e5) { bytes += f.size; continue; }
      const n = Math.ceil(f.size / CHUNK);
      for (let i = 0; i < n; i++) await this.ctx.storage.delete(`m:${id}:${i}`);
      await this.ctx.storage.delete(k);
    }
    await this.ctx.storage.put('bytes', bytes);
    return bytes;
  }
  async give(id, range) {
    const f = await this.ctx.storage.get('f:' + id);
    if (!f) return new Response('Not here', { status: 404, headers: CORS });
    let a = 0, b = f.size - 1, status = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
    if (m && (m[1] || m[2])) {
      if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, f.size - +m[2]);
      if (a > b) return new Response(null, { status: 416, headers: { ...CORS, 'content-range': `bytes */${f.size}` } });
      status = 206;
    }
    const store = this.ctx.storage;
    let at = a;
    const body = new ReadableStream({
      async pull(c) {
        if (at > b) return c.close();
        const i = Math.floor(at / CHUNK), part = await store.get(`m:${id}:${i}`);
        if (!part) return c.error(new Error('missing'));
        const from = at - i * CHUNK, to = Math.min(part.length, b - i * CHUNK + 1);
        c.enqueue(part.slice(from, to));
        at = i * CHUNK + to;
      }
    });
    const headers = { ...CORS, 'content-type': f.type, 'content-length': String(b - a + 1), 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" };
    if (status === 206) headers['content-range'] = `bytes ${a}-${b}/${f.size}`;
    return new Response(body.pipeThrough(new FixedLengthStream(b - a + 1)), { status, headers });
  }

  async fetch(req) {
    const u = new URL(req.url);
    if (req.headers.get('Upgrade') === 'websocket') {
      if (!await this.exists()) return new Response('No quiz', { status: 404 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      const frame = await this.ctx.storage.get('frame'), teams = await this.ctx.storage.get('teams') || [];
      server.send(JSON.stringify({ frame: frame || null, teams: teams.map(t => ({ id: t.id, n: t.n })), call: this.calls() }));
      this.count();
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname === '/keep') return this.keep(req);
    return this.give(u.pathname.slice(1), req.headers.get('range'));
  }

  // ---- Live
  who(w) { return w.deserializeAttachment() || {}; }
  patch(w, o) { w.serializeAttachment({ ...this.who(w), ...o }); }
  all(not) { return this.ctx.getWebSockets().filter(w => w !== not && w.readyState === 1); }
  tell(test, o, not) { const t = JSON.stringify(o); for (const w of this.all(not)) if (test(this.who(w))) try { w.send(t); } catch {} }
  count(leaving) { this.tell(w => w.host, { players: this.all(leaving).filter(w => !this.who(w).host).length }, leaving); }
  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 200000) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    const me = this.who(ws), s = this.ctx.storage;
    if (typeof m.key === 'string') {
      const role = await this.opens(m.key);
      if (!role) return ws.close(4001, 'wrong key');
      this.patch(ws, { host: true, role });
      const teams = await s.get('teams') || [], answers = {}, mine = await this.mine(role);
      for (const [k, v] of await s.list({ prefix: 'a:' })) answers[k.slice(2)] = Object.fromEntries(Object.entries(v).filter(([r]) => mine(r)));
      ws.send(JSON.stringify({ host: true, role, teams, answers, sync: await s.get('sync') || null, frame: bare(await s.get('frame')), call: this.calls() }));
      this.count();
      return this.people();
    }
    // A quizmaster who is also playing on this device
    if (typeof m.as === 'string') {
      const role = await this.opens(m.as);
      if (role) { this.patch(ws, { as: role }); ws.send(JSON.stringify({ as: role, n: (await s.get('masters') || []).find(x => x.id === role)?.n || '' })); await this.turn((await s.get('sync'))?.who || 'main', ws); await this.pair(ws); if (me.rtc) await this.people(); }
      return;
    }
    if (m.rtc) return this.rtc(ws, m.rtc);
    if (me.host) {
      if (Array.isArray(m.ops)) {
        const sync = await s.get('sync') || {}, was = sync.who, free = me.role === 'main' || !was || was === me.role, all = m.ops.slice(0, 3000), ops = all.filter(([p]) => free || ['marks', 'pts', 'left', 'tp', 'tn', 'order'].includes(p?.[0])), before = JSON.stringify([sync.order, sync.tn]);
        for (const [path, v] of ops) setAt(sync, path, v);
        if (JSON.stringify(sync).length > 1000000) return;
        await s.put('sync', sync);
        this.tell(w => w.host, { ops }, ws);
        if (was === undefined) for (const w of this.all()) await this.pair(w);
        // Someone out of turn is put back in step with the others
        if (ops.length < all.length) ws.send(JSON.stringify({ ops: all.filter(o => !ops.includes(o)).map(([p]) => [[p[0]], sync[p[0]] ?? null]) }));
        if (JSON.stringify([sync.order, sync.tn]) !== before) {
          const teams = (sync.order || []).slice(0, 200).map(id => ({ id: String(id).slice(0, 12), n: String(sync.tn?.[id] || '').slice(0, 40) }));
          await s.put('teams', teams);
          this.tell(w => !w.host, { teams });
        }
        if (sync.who !== was) { await s.put('before', was || 'main'); await this.turn(sync.who); await this.people(); }
      }
      // Only the quizmaster whose turn it is changes players' screens, apart from the card that hands over
      if (m.frame) {
        const who = (await s.get('sync'))?.who || 'main', f = m.frame;
        if (me.role === who || (f.k === 'card' && (me.role === 'main' || me.role === await s.get('before')))) {
          const begun = await s.get('begun') || [];
          if (f.rid && !begun.includes(f.rid)) await s.put('begun', [...begun, String(f.rid)].slice(-100));
          if (f.clues?.ask) { const r = (await s.get('quiz')).rounds.find(r => r.id === f.clues.id && r.late && begun.includes(r.id)); f.clues = r ? { id: r.id, n: f.clues.n, q: r.q.filter(full).map(q => q.t) } : undefined; }
          // Clips from other quizmasters' rounds are added to the ones players fetch early
          const shown = { ...f }, next = f.next; delete shown.next;
          if ((await s.get('masters'))?.length) {
            const quiz = await s.get('quiz');
            for (const [k, clip, most] of [['ahead', true, 12], ['pics', false, 40]]) {
              const l = [...(f[k] || [])];
              for (const r of quiz.rounds) if (r.id === next && owner(r) !== me.role) for (const q of [...(r.eg || []), ...(r.q || []), r.bonus]) if (media(q) && (q.m.k !== 'pic') === clip && !l.some(x => x.id === q.m.id)) l.push({ k: q.m.k, id: q.m.id });
              shown[k] = l.slice(0, most);
            }
          }
          await s.put({ frame: shown, open: (f.open || []).map(o => ({ id: o.id, k: o.k })) });
          this.tell(w => !w.host, { frame: shown }); this.tell(w => w.host, { frame: bare(shown) }, ws);
        }
      }
      if (m.here) return ws.send(JSON.stringify({ here: this.here() }));
      if (m.pass) return this.pass(me.role, String(m.pass.round), String(m.pass.to));
      // Asks the people playing in a team, or one person on the call, to run a round
      if (m.offer) {
        const r = (await s.get('quiz')).rounds.find(r => r.id === m.offer.round), to = String(m.offer.to);
        if (!r || !await this.mayPass(me.role, r)) return;
        const offer = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 12), round: r.id, to, from: me.role };
        await s.put('offer', offer);
        const n = (await s.get('masters') || []).find(x => x.id === me.role)?.n || (await s.get('quiz')).me || 'The quizmaster';
        for (const w of this.all()) if (this.spot(w) === to) w.send(JSON.stringify({ offer: { id: offer.id, n, round: r.name || '' } }));
        return;
      }
      if (m.clear && me.role === 'main') {
        await s.delete([...(await s.list({ prefix: 'a:' })).keys()].slice(0, 128));
        await s.delete('begun');
        this.tell(() => true, { cleared: true });
      }
      return;
    }
    // Someone who was asked to run a round answers. Saying yes makes them a quizmaster
    if (typeof m.take === 'string' || typeof m.refuse === 'string') {
      const offer = await s.get('offer');
      if (!offer || offer.id !== (m.take || m.refuse) || this.spot(ws) !== offer.to) return;
      await s.delete('offer');
      const n = me.rtc?.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || 'Quizmaster';
      for (const w of this.all(ws)) if (this.spot(w) === offer.to) w.send(JSON.stringify({ offer: null }));
      if (m.refuse) return this.tell(w => w.role === offer.from, { refused: n });
      const l = await s.get('masters') || [];
      let id = me.as;
      if (!id) {
        const key = newKey(); id = pick('abcdefghijkmnpqrstuvwxyz23456789', 6);
        l.push({ id, n: n.slice(0, 30), key, lock: await sha('quiz:' + key) }); await s.put('masters', l);
        this.patch(ws, { as: id }); ws.send(JSON.stringify({ as: id, key, n: n.slice(0, 30) }));
      }
      await this.pass(offer.from, offer.round, id);
      return this.pair(ws);
    }
    // Players: choose or make a team, then answer the rounds that are open
    if (m.join) {
      const teams = await s.get('teams') || [], n = String(m.join.n || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      let t = teams.find(t => t.id === m.join.id) || (n && teams.find(t => t.n.toLowerCase() === n.toLowerCase()));
      if (!t) {
        if (!n || teams.length >= 200) return ws.send(JSON.stringify({ team: null }));
        const blank = teams.find(t => !t.n.trim());
        if (blank) { blank.n = n; t = blank; } else { t = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 8), n }; teams.push(t); }
        await s.put('teams', teams);
        this.tell(w => !w.host, { teams });
        const sync = await s.get('sync');
        if (sync?.order) await this.change([[['order'], teams.map(t => t.id)], [['tn', t.id], t.n]]); else this.tell(w => w.host, { teams });
      }
      this.patch(ws, { team: t.id });
      await this.pair(ws);
      ws.send(JSON.stringify({ team: t, mine: await s.get('a:' + t.id) || {} }));
    } else if (m.ans && me.team) {
      const { r, q } = m.ans, t = String(m.ans.t || '').slice(0, 200), o = (await s.get('open') || []).find(o => o.id === r);
      if (!o || (me.as && me.as === await this.by(r)) || !Number.isInteger(q) || q < 0 || q >= o.k) return ws.send(JSON.stringify({ shut: { r, q } }));
      const mine = await s.get('a:' + me.team) || {};
      (mine[r] ||= {})[q] = t;
      await s.put('a:' + me.team, mine);
      ws.send(JSON.stringify({ kept: { r, q, t } }));
      const word = { ans: { team: me.team, r, q, t } };
      const by = await this.by(r);
      this.tell(w => w.host ? w.role === by : w.team === me.team, word, ws);
    }
  }
  // Makes changes to the shared state from here, and passes them to the control pages
  async change(ops) {
    const sync = await this.ctx.storage.get('sync') || {};
    for (const [path, v] of ops) setAt(sync, path, v);
    await this.ctx.storage.put('sync', sync); this.tell(w => w.host, { ops });
  }
  // Tells players' pages whose turn it is, and whether that quizmaster has the controls open somewhere already
  async turn(who, one) {
    const o = { who, open: this.all().some(w => this.who(w).host && this.who(w).role === who), many: !!(await this.ctx.storage.get('masters'))?.length };
    if (one) one.send(JSON.stringify(o)); else this.tell(w => !w.host, o);
  }
  // Where a player's page can be reached: its team, or its place on the call
  spot(w) { const a = this.who(w); return a.host ? '' : a.team ? 't:' + a.team : a.rtc && !a.rtc.tv ? 'c:' + a.rtc.id : ''; }
  here() {
    const l = new Map();
    for (const w of this.all()) { const a = this.who(w), k = this.spot(w); if (k && !a.as && !l.has(k)) l.set(k, { k, team: a.team, n: a.rtc?.n || '' }); }
    return [...l.values()];
  }
  // The main quizmaster can pass on any round and a quizmaster their own. Others can step in for the round that is on now
  async mayPass(role, r) { return role === 'main' || owner(r) === role || (await this.ctx.storage.get('sync'))?.pos?.slice(1) === r.id; }
  // Moves a round to another quizmaster while the quiz is running, with the answers sent in so far
  async pass(role, id, to) {
    const s = this.ctx.storage, quiz = await s.get('quiz'), r = quiz.rounds.find(r => r.id === id), l = await s.get('masters') || [];
    if (!r || !await this.mayPass(role, r) || (to !== 'main' && !l.some(x => x.id === to)) || owner(r) === to) return;
    const from = owner(r), sync = await s.get('sync') || {};
    for (const k of ['rev', `rev:${from}`, `rev:${to}`]) await s.put(k, (await s.get(k) || 1) + 1);
    r.was ||= from; r.by = to === 'main' ? undefined : to; await s.put('quiz', quiz);
    const people = l.map(x => ({ id: x.id, n: x.n })), given = { round: id, to, from, was: r.was, people }, answers = {};
    for (const [k, v] of await s.list({ prefix: 'a:' })) answers[k.slice(2)] = Object.fromEntries(Object.entries(v).filter(([x]) => x.replace(/^b-/, '') === id));
    this.tell(w => w.host && w.role !== to, { given }); this.tell(w => w.host && w.role === to, { given, r, answers });
    if (sync.pos?.slice(1) === id && !sync.brk) {
      await s.put('before', from);
      await this.change([[['who'], to], ...(role === to ? [] : [[['hand'], 1], [['clipAt'], 0]])]);
      await this.turn(to); await this.people();
    }
  }
  async by(rid) { const id = String(rid).replace(/^b-/, ''); return owner((await this.ctx.storage.get('quiz')).rounds.find(r => r.id === id)); }
  async mine(role) { const l = new Set((await this.ctx.storage.get('quiz')).rounds.filter(r => owner(r) === role).map(r => r.id)); return rid => l.has(String(rid).replace(/^b-/, '')); }
  // Remembers which team each quizmaster plays in
  async pair(ws) { const { as, team } = this.who(ws), sync = await this.ctx.storage.get('sync'); if (as && team && sync?.order && sync.mt?.[as] !== team) await this.change([[['mt', as], team]]); }
  webSocketClose(ws) { this.count(ws); this.gone(ws); }
  webSocketError(ws) { this.count(ws); this.gone(ws); }

  // ---- Cameras and microphones, carried by Cloudflare Realtime. Its secret stays here
  // Opens an empty session, to see whether the App ID and secret are right
  async video() {
    if (!this.calls()) return { video: 'off', id: !!this.env.REALTIME_APP_ID, secret: !!this.env.REALTIME_APP_SECRET };
    try { await this.sfu('new'); return { video: 'on' }; } catch (e) { return { video: 'refused', why: String(e.message || e).slice(0, 80) }; }
  }
  calls() { return !!(this.env.REALTIME_APP_ID && this.env.REALTIME_APP_SECRET); }
  async sfu(path, body, method = 'POST') {
    const r = await fetch(`${this.env.REALTIME_BASE || 'https://rtc.live.cloudflare.com/v1'}/apps/${this.env.REALTIME_APP_ID.trim()}/sessions/${path}`, {
      method, headers: { authorization: 'Bearer ' + this.env.REALTIME_APP_SECRET.trim(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000)
    });
    const o = await r.json().catch(() => ({}));
    if (!r.ok || o.errorCode) throw new Error(`${r.status} ${o.errorCode || ''}`);
    return o;
  }
  peers(not) { return this.all(not).filter(w => this.who(w).rtc); }
  async people(not) {
    const talk = await this.ctx.storage.get('talk') || { quiet: false, held: [], hidden: [] }, who = (await this.ctx.storage.get('sync'))?.who || 'main';
    const people = this.peers(not).filter(w => !this.who(w).rtc.tv).map(w => { const { rtc: p, host, as } = this.who(w); return { id: p.id, n: p.n, host: !!host || as === 'main' || (!!as && as === who), qm: !!host || (!!as && as === who), live: p.live ? p.has : '', mic: p.mic, cam: p.cam }; });
    this.tell(w => w.rtc || w.host, { rtc: { people, talk } }, not);
  }
  gone(ws) { if (this.who(ws).rtc) return this.people(ws); }
  async rtc(ws, m) {
    const s = this.ctx.storage, me = this.who(ws), p = me.rtc, answer = o => { try { ws.send(JSON.stringify({ rtc: { re: m.n, ...o } })); } catch {} };
    const set = o => this.patch(ws, { rtc: { ...this.who(ws).rtc, ...o } });
    try {
      if (m.op === 'talk' && me.host) {
        const t = await s.get('talk') || { quiet: false, held: [], hidden: [] };
        if (typeof m.quiet === 'boolean') t.quiet = m.quiet;
        for (const k of ['held', 'hidden']) if (typeof m[k] === 'string') { t[k] = t[k].filter(x => x !== m[k]); if (m.on) t[k] = [...t[k], m[k]].slice(-100); }
        await s.put('talk', t);
        await this.people();
        return answer({ ok: true });
      }
      if (m.op === 'join') {
        if (!this.calls() || !(await s.get('quiz'))?.cams) return answer({ error: 'off' });
        // A device that lost its link takes its own place again
        const old = typeof m.token === 'string' && m.token.length === 24 ? this.peers(ws).find(w => this.who(w).rtc.token === m.token) : null;
        if (!old && !p && this.peers().length >= 40) return answer({ error: 'full' });
        const was = old ? this.who(old).rtc : await s.get('p:' + m.token), token = was ? m.token : pick('abcdefghijklmnopqrstuvwxyz0123456789', 24), id = p?.id || was?.id || pick('abcdefghijklmnopqrstuvwxyz0123456789', 8);
        if (old) { const a = this.who(old); delete a.rtc; old.serializeAttachment(a); }
        await s.put('p:' + token, { id });
        this.patch(ws, { rtc: { id, token, n: String(m.name || '').trim().slice(0, 40) || 'Player', ...(m.tv ? { tv: true } : {}), live: false, has: '', mic: false, cam: false } });
        answer({ ok: true, id, token });
        return this.people();
      }
      if (!p) return answer({ error: 'join' });
      if (m.op === 'leave') { const a = this.who(ws); delete a.rtc; ws.serializeAttachment(a); answer({ ok: true }); return this.people(); }
      if (m.op === 'me') { set({ mic: !!m.mic, cam: !!m.cam, ...(m.name ? { n: String(m.name).trim().slice(0, 40) } : {}) }); return this.people(); }
      if (m.op === 'live') { set({ live: true }); answer({ ok: true }); return this.people(); }
      if (m.op === 'push') {
        const tracks = (m.tracks || []).filter(t => t.k === 'a' || t.k === 'v').slice(0, 2), { sessionId } = await this.sfu('new');
        const o = await this.sfu(sessionId + '/tracks/new', { sessionDescription: { type: 'offer', sdp: m.sdp }, tracks: tracks.map(t => ({ location: 'local', mid: String(t.mid), trackName: t.k })) });
        if (o.tracks?.some(t => t.errorCode)) throw new Error('track');
        set({ pub: sessionId, has: tracks.map(t => t.k).join(''), live: false });
        return answer({ sdp: o.sessionDescription.sdp });
      }
      if (m.op === 'subscribe') { const { sessionId } = await this.sfu('new'); set({ sub: sessionId }); return answer({ ok: true }); }
      if (!p.sub) return answer({ error: 'subscribe' });
      if (m.op === 'pull') {
        const all = new Map(this.peers(ws).map(w => [this.who(w).rtc.id, this.who(w).rtc]));
        const want = (m.want || []).slice(0, 60).filter(t => { const q = all.get(t.id); return q?.live && q.has.includes(t.k); });
        if (!want.length) return answer({ tracks: [] });
        const o = await this.sfu(p.sub + '/tracks/new', { tracks: want.map(t => ({ location: 'remote', sessionId: all.get(t.id).pub, trackName: t.k })) });
        return answer({ sdp: o.requiresImmediateRenegotiation ? o.sessionDescription.sdp : null, tracks: (o.tracks || []).map((t, i) => ({ id: want[i].id, k: want[i].k, mid: t.errorCode ? null : t.mid })) });
      }
      if (m.op === 'answer') { await this.sfu(p.sub + '/renegotiate', { sessionDescription: { type: 'answer', sdp: m.sdp } }, 'PUT'); return answer({ ok: true }); }
      if (m.op === 'close') { await this.sfu(p.sub + '/tracks/close', { force: true, tracks: (m.mids || []).slice(0, 60).map(x => ({ mid: String(x) })) }, 'PUT'); return answer({ ok: true }); }
      answer({ error: 'op' });
    } catch (e) { answer({ error: 'service', why: String(e.message || e).slice(0, 80) }); }
  }
}

// Sends an email through John's mailer
async function mail(env, to, subject, text) {
  if (!env.MAILER_URL || !env.MAILER_KEY) return false;
  try {
    const r = await fetch(env.MAILER_URL, { method: 'POST', redirect: 'follow', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: env.MAILER_KEY, to, subject, text, name: 'Quizzes' }), signal: AbortSignal.timeout(20000) });
    return !!(await r.json()).ok;
  } catch { return false; }
}
const CODE = /^[A-Z]{5}$/, PAGE = /^https?:\/\/(cooperking\.github\.io|localhost:\d+)\/[\w\/.-]*$/;
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const quiz = c => env.QUIZ.get(env.QUIZ.idFromName(c)), desk = env.DESK.get(env.DESK.idFromName('desk'));
    const code = (u.searchParams.get('code') || '').toUpperCase(), key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    try {
      let m;
      if ((m = /^\/live\/([A-Z]{5})$/.exec(p) || (p === '/' && /^([A-Z]{5})$/.exec(u.searchParams.get('live') || ''))) && req.headers.get('Upgrade') === 'websocket') {
        // A page can't read why a link was refused, so the reason goes in the closing message
        const shut = why => { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.close(4000, why.slice(0, 100)); return new Response(null, { status: 101, webSocket: client }); };
        try { const r = await quiz(m[1]).fetch(req); return r.status === 101 ? r : shut(`${r.status} ${await r.text()}`); } catch (e) { return shut(String(e.message || e)); }
      }
      if ((m = /^\/m\/([A-Z]{5})\/([a-z0-9]{20})$/.exec(p)) && req.method === 'GET') {
        const h = {}; if (req.headers.get('range')) h.range = req.headers.get('range');
        return quiz(m[1]).fetch('https://quiz/' + m[2], { headers: h });
      }
      if (p === '/api/signin' && req.method === 'POST') {
        const b = await req.json(), email = mailbox(b.email);
        if (b.invite) { const o = await desk.accept(b.invite); return json(o, o.error ? 403 : 200); }
        // A quizmaster's own link opens without an email. The main quizmaster's doesn't
        if (b.key) { const role = CODE.test(b.quiz) && await quiz(b.quiz).opens(b.key); return role && role !== 'main' ? json(await desk.admit(`link:${b.quiz}:${role}`)) : json({ error: 'email' }, 403); }
        if (!email) return json({ error: 'email' }, 400);
        if (b.code) { const o = await desk.enter(email, b.code); return json(o, o.error ? 403 : 200); }
        const c = await desk.code(email, req.headers.get('cf-connecting-ip') || 'x'); if (!c) return json({ error: 'wait' }, 429);
        return await mail(env, email, `Your quiz code: ${c}`, `Your code to sign in is ${c}.\n\nType it on the quizmasters’ page within ten minutes.\n\nIf you didn’t ask for this, you can ignore it.`) ? json({ ok: true }) : json({ error: 'mail' }, 502);
      }
      // The signed-in person's quizzes: the ones they made or opened, and the ones they were added to by email
      if (p === '/api/me') {
        const me = await desk.who(key); if (!me) return json({ error: 'in' }, 401);
        if (req.method === 'DELETE') { await desk.leave(key); return json({ ok: true }); }
        if (req.method === 'POST') for (const q of ((await req.json()).add || []).slice(0, 50)) if (CODE.test(q.code) && await quiz(q.code).opens(q.key)) { await desk.keep(me.email, { maker: true, add: { code: q.code, key: String(q.key).toLowerCase() } }); }
        const now = await desk.who(key), out = [], good = [];
        for (const q of now.quizzes) { const c = await quiz(q.code).card(q.key); if (c) { good.push(q.key); out.push({ code: q.code, ...c }); } }
        if (good.length < now.quizzes.length) await desk.keep(me.email, { only: good });
        for (const a of now.asked) { const c = await quiz(a.code).card(null, a.id, me.email); if (c && !out.some(q => q.code === a.code && q.key === c.key)) out.push({ code: a.code, ...c }); }
        return json({ email: me.email.startsWith('link:') ? '' : me.email, name: out.find(q => q.n)?.n || '', maker: now.maker, quizzes: out });
      }
      // Anyone who can make quizzes can invite others to
      if (p === '/api/invite' && req.method === 'POST') {
        const me = await desk.who(key); if (!me?.maker) return json({ error: 'in' }, 403);
        const b = await req.json(), to = mailbox(b.email); if (!PAGE.test(b.page || '')) return json({ error: 'page' }, 400);
        if (!b.email) return json({ link: `${b.page}#in=${await desk.invite('link:' + pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), 3)}` });
        if (!to) return json({ error: 'email' }, 400);
        if (!await desk.few('invite:' + me.email, 20)) return json({ error: 'wait' }, 429);
        await desk.keep(to, { maker: true });
        const from = String(b.name || '').trim().slice(0, 40) || (me.email.includes('@') ? me.email : 'Someone'), link = `${b.page}#in=${await desk.invite(to, 10)}`;
        return json({ sent: await mail(env, to, `${from} has invited you to make a quiz`, `Hello,\n\n${from} has invited you to make quizzes and run them for your family and friends.\n\nOpen this to start. It signs you in, so there’s no password:\n${link}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`), link });
      }
      if (p === '/api/new' && req.method === 'POST') {
        const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
        const b = JSON.parse(text), me = key ? await desk.who(key) : null, ok = me?.maker ? 'yes' : await desk.allowed(b.password, req.headers.get('cf-connecting-ip') || 'x');
        if (ok !== 'yes') return json({ error: ok === 'wait' ? 'wait' : 'password' }, 403);
        if (me && !me.maker) await desk.keep(me.email, { maker: true });
        if (!b.quiz) return json({ ok: true });
        for (let i = 0; i < 20; i++) {
          const c = [0, 1, 2, 3, 4].map(n => pick(n % 2 ? 'AEIOU' : 'BDGHKLMNPRTVZ', 1)).join(''), k = await quiz(c).create(b.quiz);
          if (k) { if (me) await desk.keep(me.email, { add: { code: c, key: k } }); await desk.note(c, String(b.quiz.title || '').slice(0, 80)); return json({ code: c, key: k }); }
        }
        return json({ error: 'codes' }, 500);
      }
      if (p === '/api/exists') return json({ exists: CODE.test(code) && await quiz(code).exists() });
      if (p.startsWith('/api/owner/')) {
        if (await sha('owner:' + key) !== OWNER) return json({ error: 'key' }, 403);
        if (p === '/api/owner/quizzes') return json({ quizzes: await desk.all() });
        if (p === '/api/owner/password' && req.method === 'POST') {
          const b = await req.json(); if (tidy(b.password).length < 8) return json({ error: 'short' }, 400);
          await desk.setPassword(b.password); return json({ ok: true });
        }
        if (p === '/api/owner/quiz' && req.method === 'DELETE' && CODE.test(code)) { await quiz(code).wipe(); await desk.drop(code); return json({ ok: true }); }
        return json({ error: 'path' }, 404);
      }
      if (p === '/api/quiz' || p === '/api/video' || p === '/api/media' || p === '/api/films' || p === '/api/sweep' || p === '/api/masters') {
        const role = CODE.test(code) && await quiz(code).opens(key);
        if (!role) return json({ error: 'key' }, 403);
        const q = quiz(code);
        if (p === '/api/video') return json(await q.video());
        if (p === '/api/films') return json({ films: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(FILMS), c => c.charCodeAt(0)))) });
        if (p === '/api/media' && req.method === 'POST') return q.fetch('https://quiz/keep', { method: 'POST', body: req.body, headers: { 'content-type': req.headers.get('content-type') || '' } });
        if (p === '/api/sweep' && req.method === 'POST') return json({ bytes: await q.sweep((await req.json()).used || []) });
        if (p === '/api/masters') {
          if (req.method !== 'POST') return json({ error: 'main' }, 403);
          const b = await req.json(), o = await q.people_(b, role), to = role === 'main' && mailbox(b.email);
          if (to && !o.error && (b.op === 'add' || b.op === 'email')) {
            const x = o.masters.find(x => b.op === 'email' ? x.id === b.id : x.email === to && x.n === String(b.n).trim().slice(0, 30));
            if (x) await desk.keep(to, { ask: { code, id: x.id } });
            // The invitation says who it's from and where to sign in
            if (x && PAGE.test(b.page || '')) o.sent = await mail(env, to, `${o.quiz.me || 'Someone'} has asked you to run a round: ${o.quiz.title}`, `Hello ${x.n},\n\n${o.quiz.me || 'The quizmaster'} would like you to write and run a round of ${o.quiz.title}. Nobody else can see your questions.\n\nOpen this to start. It signs you in, so there’s no password:\n${b.page}#in=${await desk.invite(to, 10)}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`);
          }
          return json(o);
        }
        if (req.method === 'GET') return json(await q.read(role));
        if (req.method === 'DELETE' && role !== 'main') return json({ error: 'main' }, 403);
        if (req.method === 'DELETE') { await q.wipe(); await desk.drop(code); return json({ ok: true }); }
        if (req.method === 'PUT') {
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text); if (!b.quiz || typeof b.quiz !== 'object') return json({ error: 'quiz' }, 400);
          const r = await q.write(role, b.quiz, b.rev);
          if (r.rev && b.titled && role === 'main') await desk.note(code, String(b.quiz.title || '').slice(0, 80));
          return json(r, r.conflict ? 409 : 200);
        }
      }
      return new Response('Quiz maker', { status: p === '/' ? 200 : 404, headers: { ...CORS, 'content-type': 'text/plain' } });
    } catch (e) {
      return json({ error: 'failed' }, e instanceof SyntaxError ? 400 : 500);
    }
  }
};
