// Quiz maker: stores each quiz with its pictures and clips, and carries it live from the quizmaster to the players.
import { DurableObject } from 'cloudflare:workers';

const OWNER = '689cce617949e78265032dabf67aeb64323a4dfe1c757e1e9a31222239dbc656';
const FIRST = { salt: 'aecd9b84eac3da347295e7a0f20277c3', hash: 'df216d7252dd5ca3e6c6c32b5d5012814a0ae8313e84124e525624cb652d027a' };
const FILMS = 'W1siMDEiLCAiUm9hZCB0byBQZXJkaXRpb24iLCAyMDAyLCAiSW4gdGhlIHJhaW46IOKAnEnigJltIGdsYWQgaXTigJlzIHlvdeKAnSJdLCBbIjAyIiwgIlNhdmluZyBQcml2YXRlIFJ5YW4iLCAxOTk4LCAiVGhlIGxhbmRpbmcgY3JhZnQ6IENhcHRhaW4gTWlsbGVy4oCZcyBzaGFraW5nIGhhbmQiXSwgWyIwMyIsICJNYW5jaGVzdGVyIGJ5IHRoZSBTZWEiLCAyMDE2LCAiUmFuZGkgYW5kIExlZSBpbiB0aGUgc3RyZWV0Il0sIFsiMDQiLCAiTWlzc2lzc2lwcGkgQnVybmluZyIsIDE5ODgsICJBbmRlcnNvbiB0YWtlcyBvdmVyIHRoZSBzaGF2ZSBhdCB0aGUgYmFyYmVy4oCZcyJdLCBbIjA1IiwgIlRvIEtpbGwgYSBNb2NraW5nYmlyZCIsIDE5NjIsICLigJxNaXNzIEplYW4gTG91aXNlLCBzdGFuZCB1cC4gWW91ciBmYXRoZXLigJlzIHBhc3Npbmcu4oCdIl0sIFsiMDYiLCAiVW5mb3JnaXZlbiIsIDE5OTIsICLigJxJdOKAmXMgYSBoZWxsIG9mIGEgdGhpbmcsIGtpbGxpbmcgYSBtYW7igJ0iXSwgWyIwNyIsICJXaXRuZXNzIiwgMTk4NSwgIlRoZSBiYXJuIHJhaXNpbmciXSwgWyIwOCIsICJBIE1hbiBmb3IgQWxsIFNlYXNvbnMiLCAxOTY2LCAi4oCc4oCmYnV0IGZvciBXYWxlcyHigJ0iXSwgWyIwOSIsICJTdGFybWFuIiwgMTk4NCwgIuKAnFJlZCBsaWdodCBzdG9wLCBncmVlbiBsaWdodCBnbywgeWVsbG93IGxpZ2h0IGdvIHZlcnkgZmFzdOKAnSJdLCBbIjEwIiwgIlBsYWNlcyBpbiB0aGUgSGVhcnQiLCAxOTg0LCAiVGhlIGxhc3Qgc2NlbmU6IGNvbW11bmlvbiBpbiBjaHVyY2giXSwgWyIxMSIsICJPZiBHb2RzIGFuZCBNZW4iLCAyMDEwLCAiVGhlIGxhc3Qgc3VwcGVyLCB0byBTd2FuIExha2UiXSwgWyIxMiIsICJUaGUgR29kZmF0aGVyIiwgMTk3MiwgIuKAnEnigJltIGdvaW5nIHRvIG1ha2UgaGltIGFuIG9mZmVyIGhlIGNhbuKAmXQgcmVmdXNlLuKAnSJdLCBbIjEzIiwgIlRoZSBTaGF3c2hhbmsgUmVkZW1wdGlvbiIsIDE5OTQsICJBbmR5IHBsYXlzIE1vemFydCBvdmVyIHRoZSBsb3Vkc3BlYWtlcnMiXSwgWyIxNCIsICJPbmx5IFR3byBDYW4gUGxheSIsIDE5NjIsICJBdCB0aGUgbGlicmFyeSwgd2l0aCBMaXogaW4gdGhlIGZsb3dlcmVkIGhhdCJdLCBbIjE1IiwgIlRoZSBOdW7igJlzIFN0b3J5IiwgMTk1OSwgIkRyIEZvcnR1bmF0aTog4oCcWW914oCZbGwgbmV2ZXIgYmUgdGhlIGtpbmQgb2YgbnVuIHlvdXIgY29udmVudCBleHBlY3Rz4oCdIl0sIFsiMTYiLCAiUHN5Y2hvIiwgMTk2MCwgIlRoZSBzaG93ZXIiXSwgWyIxNyIsICJIZWxsIG9yIEhpZ2ggV2F0ZXIiLCAyMDE2LCAiVGhlIFQtQm9uZSBDYWbDqSB3YWl0cmVzcyJdLCBbIjE4IiwgIlRoZSBHcmVlbiBNaWxlIiwgMTk5OSwgIuKAnEnigJltIHRpcmVkLCBib3Nz4oCdIl0sIFsiMTkiLCAiTm8gQ291bnRyeSBmb3IgT2xkIE1lbiIsIDIwMDcsICJUaGUgY29pbiB0b3NzIl0sIFsiMjAiLCAiR29vZEZlbGxhcyIsIDE5OTAsICJJbnRvIHRoZSBDb3BhY2FiYW5hIHRocm91Z2ggdGhlIGtpdGNoZW4iXSwgWyIyMSIsICJUaGUgUmVtYWlucyBvZiB0aGUgRGF5IiwgMTk5MywgIk1pc3MgS2VudG9uIHRha2VzIHRoZSBib29rIGZyb20gU3RldmVucyJdXQ==';
const CHUNK = 1500000, FILE_MAX = 40e6, QUIZ_MAX = 300e6, TEXT_MAX = 600000;
// Limits on what is said and shown during a quiz, in characters or bytes. SHORT: an answer longer than this is stored on its own
const SHORT = 200, LONG = 12000, TEAM_LONG = 2e6, ALL_LONG = 30e6, FIRST_MAX = 700000, FRAME_MAX = 900000;
const PHOTO_MAX = 800000, PHOTOS_EACH = 60, PHOTOS_ALL = 200e6, LIFE = 44 * 36e5, CHATS = 50;
// The most one screen may come to when it has been sent to everyone
const SENT_MAX = 64e6;
// The most a slow link is allowed for, in milliseconds
const LAG_MAX = 250;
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
// The part of an address that belongs to one household
const home = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
const line = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
// Words from a person, without control characters or letters that can't be seen. The joiners inside emoji and some alphabets stay
const said = (t, n) => { const x = line(String(t || '').replace(/[\u115f\u1160\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' '), n); return /[^\s\u200c\u200d\ufe0f]/.test(x) ? x : ''; };
const tidy = p => String(p || '').trim().toLowerCase().replace(/[\s-]+/g, '-');

// ---- One for everything: the password for making quizzes, and the list of quizzes
export class Desk extends DurableObject {
  async allowed(password, ip) {
    const now = Date.now(), k = 'try:' + home(ip), t = await this.ctx.storage.get(k), tries = t && now - t.at < 600000 ? t : { at: now, n: 0 };
    if (tries.n >= 10) return 'wait';
    // The try is counted before the password is checked, so tries sent together all count
    await this.ctx.storage.put(k, { ...tries, n: tries.n + 1 }); await this.later();
    const p = await this.ctx.storage.get('password') || FIRST;
    if (await stretch(tidy(password), p.salt) === p.hash) { await this.ctx.storage.delete(k); return 'yes'; }
    return 'no';
  }
  // Once a day, everything that has run out is removed
  async later() { if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + 864e5); }
  async alarm() {
    const s = this.ctx.storage, now = Date.now(), hour = Math.floor(now / 36e5), live = new Set(); let more = false;
    for (const [prefix, old] of [['try:', v => now - v.at > 600000], ['n:', v => v.hour < hour], ['mail:', v => v.until < now], ['in:', v => v.until < now], ['inv:', v => v.until < now || v.left < 1]]) {
      const gone = [];
      for (const [k, v] of await s.list({ prefix })) if (old(v)) gone.push(k); else { more = true; live.add(v.email || v.who); }
      for (let i = 0; i < gone.length; i += 100) await s.delete(gone.slice(i, i + 100));
    }
    // Someone who came by an invitation link and whose sign-in has run out can't be reached again. A quizmaster's own link ('link:CODE:id') still opens theirs
    const lost = [...(await s.list({ prefix: 'user:link:' })).keys()].filter(k => k.split(':').length === 3 && !live.has(k.slice(5)));
    for (let i = 0; i < lost.length; i += 100) await s.delete(lost.slice(i, i + 100));
    if (more) await this.later();
  }
  async setPassword(password) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await this.ctx.storage.put('password', { salt, hash: await stretch(tidy(password), salt) });
  }
  // ---- People who sign in with their email. Codes last ten minutes; a sign-in lasts half a year on each device
  async code(email, ip) {
    const s = this.ctx.storage, now = Date.now(), hour = Math.floor(now / 36e5), l = [];
    for (const [k, most] of [['n:' + email + ' ' + home(ip), 5], ['n:' + email, 10], ['n:' + home(ip), 30], ['n:all', 60]]) {
      const c = await s.get(k), n = c?.hour === hour ? c.n : 0; if (n >= most) return null;
      l.push([k, { hour, n: n + 1 }]);
    }
    const code = pick('0123456789', 6), k = 'mail:' + email, h = await sha(email + ':' + code), m = await s.get(k);
    // An earlier code still works until its own ten minutes are up
    const codes = [{ h, until: now + 600000 }, ...this.codes(m).filter(c => c.until > now)].slice(0, 3);
    await s.put({ ...Object.fromEntries(l), [k]: { codes, until: now + 600000, tries: 0 } }); await this.later();
    return code;
  }
  // The codes sent to an address. One stored on its own is a list of one
  codes(m) { return m?.codes || (m?.h ? [{ h: m.h, until: m.until }] : []); }
  async few(k, most) {
    const s = this.ctx.storage, hour = Math.floor(Date.now() / 36e5), c = await s.get('n:' + k), n = c?.hour === hour ? c.n : 0;
    if (n >= most) return false; await s.put('n:' + k, { hour, n: n + 1 }); await this.later(); return true;
  }
  async enter(email, code) {
    const s = this.ctx.storage, k = 'mail:' + email, h = await sha(email + ':' + String(code).replace(/\D/g, '')), m = await s.get(k), now = Date.now();
    if (!m || m.until < now || m.tries >= 5) return { error: 'old' };
    if (!this.codes(m).some(c => c.h === h && c.until > now)) { await s.put(k, { ...m, tries: m.tries + 1 }); return { error: 'code' }; }
    await s.delete(k);
    return this.admit(email);
  }
  // who: an email address, or 'link:…' for someone who came by a link and hasn't given one
  async admit(who) {
    const token = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('in:' + await sha(token), { email: who, until: Date.now() + 180 * 864e5 }); await this.later();
    return { token };
  }
  // An invitation signs in whoever opens it, on a few devices, for thirty days
  async invite(who, left) {
    const t = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('inv:' + await sha(t), { who, left, until: Date.now() + 30 * 864e5 }); await this.later();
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
// The round a round id belongs to: 'b-' its bonus question, 'v-' votes, 's-' stakes
const base = id => String(id).replace(/^[vs]-/, '').replace(/^b-/, '');
const EXTRA = /^([vs]-|joker$)/;
// A short mark for an answer, so that an old drawing can be recognised without being kept
function mark(t) {
  if (t.length <= SHORT) return t;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return `#${t.length}.${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}
// Looks inside a small picture: its type, whether its size is sensible, and the picture without what a camera adds, such as where it was taken
function photo(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), text = (i, n) => String.fromCharCode(...b.subarray(i, i + n)), fine = (type, w, h, bytes = b) => w > 0 && h > 0 && w <= 4096 && h <= 4096 ? { type, bytes } : null;
  try {
    if (v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a && text(12, 4) === 'IHDR') return fine('image/png', v.getUint32(16), v.getUint32(20));
    if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
      const k = text(12, 4), n = i => v.getUint16(i, true);
      if (k === 'VP8 ') return fine('image/webp', n(26) & 16383, n(28) & 16383);
      if (k === 'VP8L') { const x = v.getUint32(21, true); return fine('image/webp', (x & 16383) + 1, (x >> 14 & 16383) + 1); }
      if (k === 'VP8X') return fine('image/webp', (v.getUint32(24, true) & 0xffffff) + 1, (v.getUint32(26, true) >>> 8) + 1);
      return null;
    }
    if (v.getUint16(0) !== 0xffd8) return null;
    const keep = [b.subarray(0, 2)]; let w = 0, h = 0, turn = 1, i = 2, whole = false;
    while (i < b.length) {
      if (b[i] !== 0xff) return null;
      const k = b[i + 1]; if (k === 0xff) { i++; continue; }
      // What follows the end of the picture, such as a second one with notes of its own, is left out
      if (k === 0xd9) { if (whole) keep.push(b.subarray(i, i + 2)); break; }
      const n = v.getUint16(i + 2); if (n < 2) return null;
      if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) { h = v.getUint16(i + 5); w = v.getUint16(i + 7); }
      // The way up is all that is kept of the camera's notes
      if (k === 0xe1 && text(i + 4, 4) === 'Exif') {
        const at = i + 10, le = v.getUint16(at) === 0x4949, d = at + v.getUint32(at + 4, le), l = v.getUint16(d, le);
        for (let j = 0; j < Math.min(l, 100); j++) if (v.getUint16(d + 2 + j * 12, le) === 0x112) turn = v.getUint16(d + 10 + j * 12, le);
      } else if (!(k >= 0xe1 && k <= 0xef && k !== 0xe2 && k !== 0xee) && k !== 0xfe) keep.push(b.subarray(i, i + 2 + n));
      i += 2 + n;
      if (k === 0xda) { const from = i; whole = true; for (;;) { i = b.indexOf(0xff, i); if (i < 0 || i + 1 >= b.length) { i = b.length; break; } if (b[i + 1] === 0 || (b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7)) i += 2; else if (b[i + 1] === 0xff) i++; else break; } keep.push(b.subarray(from, i)); }
    }
    if (!whole) return null;
    if (turn > 1 && turn < 9) keep.splice(1, 0, new Uint8Array([0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 18, 0, 3, 0, 0, 0, 1, 0, turn, 0, 0, 0, 0, 0, 0]));
    const out = new Uint8Array(keep.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of keep) { out.set(x, at); at += x.length; }
    return fine('image/jpeg', w, h, out);
  } catch { return null; }
}
// Whether one person hears another during team talk. t: their team. q: they are the quizmaster whose turn it is. visit: the team that quizmaster is with
const hears = (talk, l, s) => s.q ? !!l.q || !talk.visit || l.t === talk.visit : l.tv && !l.t ? false : l.q && talk.visit ? s.t === talk.visit : s.t === l.t;
// Whether one person may be given another's team voice. The quizmaster's carries only while they are with a team
const shares = (talk, l, s) => (!s.q || !!talk.visit) && hears(talk, l, s);
// Of the teams that pressed, the one that was quickest once each link's delay is taken off
const quickest = l => [...l].sort((a, b) => a.at - a.lag - (b.at - b.lag))[0];
// What everyone else sees of a round: its name, look and rules, and how many questions of which kinds
function veil(r) {
  const blank = q => ({ t: '', a: '', n: '', p: +q.p || 1, hid: true, ...(q.y ? { y: String(q.y).slice(0, 20) } : {}) }), l = (r.q || []).filter(full);
  return { id: r.id, name: r.name, c: r.c, art: r.art, by: r.by, was: r.was, late: !!r.late, hid: true, ...(r.rules ? { rules: r.rules } : {}), ask: '', show: r.show === 'each' || l.some(media) ? 'each' : 'theme', eg: (r.eg || []).filter(full).map(blank), q: l.map(blank), bonus: full(r.bonus) ? blank(r.bonus) : null };
}
const seenBy = (quiz, role) => ({ ...quiz, rounds: (quiz.rounds || []).map(r => owner(r) === role ? r : veil(r)) });
const files = o => [...JSON.stringify(o || {}).matchAll(/"([a-z0-9]{20})"/g)].map(m => m[1]);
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

// Storage that remembers what it has read and written. Every change goes to storage as it is made, and an object that has slept reads it again
class Memory {
  constructor(raw) { this.raw = raw; this.map = new Map(); this.whole = new Set(); }
  async get(k) {
    if (Array.isArray(k)) {
      const need = k.filter(x => !this.map.has(x));
      for (let i = 0; i < need.length; i += 100) { const l = need.slice(i, i + 100), m = await this.raw.get(l); for (const x of l) if (!this.map.has(x)) this.map.set(x, m.get(x)); }
      return new Map(k.map(x => [x, this.map.get(x)]));
    }
    if (!this.map.has(k)) { const v = await this.raw.get(k); if (!this.map.has(k)) this.map.set(k, v); }
    return this.map.get(k);
  }
  put(k, v) {
    if (typeof k === 'string') { this.map.set(k, v); return this.raw.put(k, v); }
    for (const [x, y] of Object.entries(k)) this.map.set(x, y);
    return this.raw.put(k);
  }
  async delete(k) {
    const l = [k].flat(); for (const x of l) this.map.set(x, undefined);
    for (let i = 0; i < l.length; i += 100) await this.raw.delete(l.slice(i, i + 100));
  }
  async list({ prefix }) {
    if (!this.whole.has(prefix)) { for (const [k, v] of await this.raw.list({ prefix })) if (!this.map.has(k)) this.map.set(k, v); this.whole.add(prefix); }
    return new Map([...this.map].filter(([k, v]) => v !== undefined && k.startsWith(prefix)));
  }
  forget() { this.map.clear(); this.whole.clear(); }
}
// Rounds taken out are kept, the latest hundred of them
const kept = bin => Object.fromEntries(Object.entries(bin).slice(-100));
// The places in the shared state that decide what is on players' screens
const SCREEN = new Set(['pos', 'i', 'brk', 'shown', 'list', 'lead', 'clipAt', 'end', 'len', 'mins', 'intro', 'hal', 'sound', 'hand', 'shut', 'tend', 'tlen', 'who', 'stage', 'phase', 'buzz', 'act', 'auto']);
const AWAY = 12000;
// Pictures are sent in two sizes, a large and b small. The other size stands in when the one asked for doesn't fit or isn't there
const LAYER = rid => ({ preferredRid: rid === 'a' ? 'a' : 'b', priorityOrdering: 'asciibetical', ridNotAvailable: 'asciibetical' });

// ---- One for each quiz
export class Quiz extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = new Memory(ctx.storage);
    // Only for speed and fairness: losing these does no harm
    this.budget = new WeakMap(); this.heard = new WeakMap(); this.fresh = new WeakMap(); this.left = new WeakSet(); this.newest = new WeakMap(); this.swept = 0; this.driver = null; this.race = null; this.born = Date.now();
    // Links can outlive the version of the service that opened them. One without a place is given one
    for (const w of ctx.getWebSockets()) { const a = this.who(w); if (!a.pid) this.patch(w, this.place_()); }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async create(quiz) {
    if (await this.store.get('lock')) return null;
    const key = newKey(); if (!Array.isArray(quiz.rounds)) quiz.rounds = [];
    await this.store.put({ lock: await sha('quiz:' + key), quiz, rev: 1 });
    return key;
  }
  async exists() { return !!await this.store.get('lock'); }
  // Which quizmaster a key belongs to: 'main', another quizmaster's id, or null
  async opens(key) {
    const m = await this.store.get(['lock', 'masters']), h = await sha('quiz:' + String(key).toLowerCase());
    if (!m.get('lock')) return null;
    return m.get('lock') === h ? 'main' : (m.get('masters') || []).find(x => x.lock === h)?.id || null;
  }
  // What a signed-in person sees in their list. For someone added by email, their own key as well
  async card(key, id, email) {
    const m = await this.store.get(['quiz', 'masters']), x = id && (m.get('masters') || []).find(x => x.id === id && x.email === email), k = x ? x.key : key;
    const role = k && await this.opens(k); if (!role) return null;
    const rounds = (m.get('quiz').rounds || []).map((r, i) => owner(r) === role ? { i: i + 1, name: r.name } : null).filter(Boolean);
    return { key: k, role, title: m.get('quiz').title, ...(role === 'main' ? {} : { n: (m.get('masters') || []).find(x => x.id === role)?.n, rounds }) };
  }
  async names(role) { return (await this.store.get('masters') || []).map(x => ({ id: x.id, n: x.n, ...(role === 'main' ? { key: x.key, email: x.email } : {}) })); }
  async read(role) {
    const m = await this.store.get(['quiz', 'rev', 'state', 'sync', 'bytes', 'rev:' + role]);
    return { quiz: seenBy(m.get('quiz'), role), role, masters: await this.names(role), ...(role === 'main' ? { out: Object.values((await this.store.get('bin')) || {}).filter(r => owner(r) !== 'main').map(veil) } : {}), rev: (role === 'main' ? m.get('rev') : m.get('rev:' + role)) || 1, state: m.get('state'), sync: m.get('sync'), bytes: m.get('bytes') || 0 };
  }
  // The main quizmaster saves the settings, the order and their own rounds. Others save only the rounds that are theirs
  async write(role, quiz, rev) {
    const s = this.store, k = role === 'main' ? 'rev' : 'rev:' + role, now = await s.get(k) || 1, old = await s.get('quiz');
    if (rev !== now) return { conflict: now };
    const had = new Map((old.rounds || []).map(r => [r.id, r]));
    let next;
    if (role === 'main') {
      const bin = { ...await s.get('bin') }, people = new Set((await s.get('masters') || []).map(x => x.id)), stay = new Set();
      const rounds = (quiz.rounds || []).map(r => {
        const o = had.get(r.id) || (r.hid ? bin[r.id] : null), by = people.has(r.by) ? r.by : undefined;
        if (r.hid && !o) return null;
        stay.add(r.id); delete bin[r.id];
        if (o && owner(o) !== 'main') return { ...o, by: by || o.by };
        // A hidden copy from a page that is out of date never replaces the real round
        if (r.hid) return o;
        return { ...r, by, hid: undefined };
      }).filter(Boolean);
      for (const r of had.values()) if (!stay.has(r.id) && owner(r) !== 'main') bin[r.id] = r;
      next = { ...quiz, rounds };
      await s.put('bin', kept(bin));
    } else {
      const mine = new Map((quiz.rounds || []).map(r => [r.id, r]));
      // A round that has been taken out for now still keeps what its quizmaster writes
      const bin = { ...await s.get('bin') }; let changed = false;
      for (const [id, r] of mine) if (bin[id] && !r.hid && owner(bin[id]) === role) { bin[id] = { ...r, id, by: bin[id].by, hid: undefined }; changed = true; }
      if (changed) await s.put('bin', bin);
      next = { ...old, rounds: old.rounds.map(r => owner(r) === role && mine.has(r.id) && !mine.get(r.id).hid ? { ...mine.get(r.id), id: r.id, by: r.by, hid: undefined } : r) };
    }
    await s.put({ quiz: next, [k]: now + 1 });
    if ((next.chat === false) !== (old.chat === false)) this.tell(() => true, { typed: next.chat !== false });
    this.tell(w => w.host, { edited: role });
    return { rev: now + 1, quiz: seenBy(next, role) };
  }
  // Adds, renames and removes quizmasters, makes one a new code, and passes a round from one to another
  async people_(b, role = 'main') {
    // Anyone can add rounds of their own and take them out again
    if (role !== 'main') {
      const s = this.store, quiz = await s.get('quiz'), k = 'rev:' + role;
      if (b.op === 'more' && b.r && typeof b.r.id === 'string' && /^[a-z0-9]{8}$/.test(b.r.id) && Array.isArray(b.r.q) && quiz.rounds.length < 60 && !quiz.rounds.some(r => r.id === b.r.id)) quiz.rounds.push({ ...b.r, by: role, hid: undefined, was: undefined });
      else if (b.op === 'drop' && quiz.rounds.some(r => r.id === b.round && r.by === role)) {
        const r = quiz.rounds.find(r => r.id === b.round), bin = await s.get('bin') || {};
        bin[r.id] = r; await s.put('bin', kept(bin)); quiz.rounds.splice(quiz.rounds.indexOf(r), 1);
      } else return { error: 'op' };
      for (const x of ['rev', k]) await s.put(x, (await s.get(x) || 1) + 1);
      await s.put('quiz', quiz); this.tell(w => w.host, { edited: role });
      return { masters: await this.names(role), quiz: seenBy(quiz, role), rev: await s.get(k) };
    }
    const s = this.store, l = await s.get('masters') || [], quiz = await s.get('quiz'), m = l.find(x => x.id === b.id), n = line(b.n, 30), email = mailbox(b.email);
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
    this.store.forget(); this.race = null; this.waking = false; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); this.store.forget();
  }

  // Pictures, sounds and clips, kept in pieces
  async keep(req) {
    const type = req.headers.get('content-type') || '';
    if (!/^(image\/(jpeg|png|webp|gif)|audio\/[\w.+-]+|video\/(mp4|webm|quicktime))$/.test(type)) return json({ error: 'type' }, 415);
    const body = new Uint8Array(await req.arrayBuffer()), bytes = await this.store.get('bytes') || 0;
    if (!body.length || body.length > FILE_MAX) return json({ error: 'size' }, 413);
    if (bytes + body.length > QUIZ_MAX) return json({ error: 'full' }, 413);
    const id = pick('abcdefghijklmnopqrstuvwxyz0123456789', 20), n = Math.ceil(body.length / CHUNK);
    for (let i = 0; i < n; i++) await this.ctx.storage.put(`m:${id}:${i}`, body.slice(i * CHUNK, (i + 1) * CHUNK));
    await this.store.put({ [`f:${id}`]: { type, size: body.length, at: Date.now() }, bytes: (await this.store.get('bytes') || 0) + body.length });
    return json({ id });
  }
  // Removes files the quiz no longer uses, once they are a day old or when asked
  async sweep(used) {
    used = [...used, ...files(await this.store.get('quiz')), ...files(await this.store.get('bin'))];
    const stored = await this.store.list({ prefix: 'f:' });
    let bytes = 0;
    for (const [k, f] of stored) {
      const id = k.slice(2);
      if (used.includes(id) || Date.now() - (f.at || 0) < 864e5) { bytes += f.size; continue; }
      const n = Math.ceil(f.size / CHUNK);
      for (let i = 0; i < n; i++) await this.ctx.storage.delete(`m:${id}:${i}`);
      await this.store.delete(k);
    }
    await this.store.put('bytes', bytes);
    return bytes;
  }
  async give(id, range) {
    const f = await this.store.get('f:' + id);
    if (!f) return this.showPhoto(id);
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
        c.enqueue(part.subarray(from, to));
        at = i * CHUNK + to;
      }
    }, { highWaterMark: 0 });
    const headers = { ...CORS, 'content-type': f.type, 'content-length': String(b - a + 1), 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" };
    if (status === 206) headers['content-range'] = `bytes ${a}-${b}/${f.size}`;
    return new Response(body.pipeThrough(new FixedLengthStream(b - a + 1)), { status, headers });
  }

  // ---- Players' pictures, apart from the quiz's own files. 'u:' says whose each one is, 'ub:' holds it
  async askPhoto(ws, m) {
    const s = this.store, me = this.who(ws), now = Date.now(), no = error => ws.send(JSON.stringify({ up: { error } }));
    if (!me.team) return no('team');
    // A link opened by a version before this one has no address for pictures. The page opens another
    if (!me.up) { no('again'); return ws.close(4000, 'again'); }
    if (!/^image\/(jpeg|png|webp)$/.test(m.type)) return no('type');
    if (!(m.size > 0 && m.size <= PHOTO_MAX)) return no('size');
    const f = this.fresh.get(ws) || {}; this.fresh.set(ws, f); f.u = (f.u || []).filter(t => now - t < 60000); if (f.u.length >= 12) return no('fast'); f.u.push(now);
    let mine = 0, open = 0, bytes = 0; const old = [];
    for (const [k, p] of await s.list({ prefix: 'u:' })) { if (!p.size && p.until < now) { old.push(k); continue; } bytes += p.size || PHOTO_MAX; if (p.team === me.team) { mine++; if (!p.size) open++; } }
    if (old.length) await s.delete(old);
    if (open >= 6) return no('fast'); if (mine >= PHOTOS_EACH || bytes + m.size > PHOTOS_ALL) return no('full');
    const letters = 'abcdefghijklmnopqrstuvwxyz0123456789', id = pick(letters, 20), token = pick(letters, 32);
    await s.put('u:' + id, { team: me.team, at: now, until: now + 180000, token }); await this.later();
    ws.send(JSON.stringify({ up: { id, url: `${me.up}/${id}?t=${token}`, token } }));
  }
  async keepPhoto(id, token, req) {
    const k = 'u:' + id, asked = await this.store.get(k), good = p => p && !p.size && p.token === token && p.until > Date.now();
    if (!good(asked)) return json({ error: 'old' }, 403);
    if (+req.headers.get('content-length') > PHOTO_MAX) return json({ error: 'size' }, 413);
    const parts = []; let n = 0;
    if (req.body) for await (const c of req.body) { n += c.length; if (n > PHOTO_MAX) return json({ error: 'size' }, 413); parts.push(c); }
    const all = new Uint8Array(n); let at = 0; for (const c of parts) { all.set(c, at); at += c.length; }
    const p = photo(all); if (!p) return json({ error: 'type' }, 415);
    // Looked at again: the picture may have arrived twice, or been cleared away, while it was being read
    const now = await this.store.get(k); if (!good(now)) return json({ error: 'old' }, 403);
    await Promise.all([this.ctx.storage.put('ub:' + id, p.bytes), this.store.put(k, { team: now.team, at: now.at, type: p.type, size: p.bytes.length })]);
    return json({ id });
  }
  async showPhoto(id) {
    const p = await this.store.get('u:' + id), b = p?.size && await this.ctx.storage.get('ub:' + id);
    if (!b) return new Response('Not here', { status: 404, headers: { ...CORS, 'cache-control': 'no-store' } });
    return new Response(b, { headers: { ...CORS, 'content-type': p.type, 'cache-control': 'private, max-age=300', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
  }
  async dropPhotos(ids) { if (ids.length) await this.store.delete(ids.flatMap(i => ['u:' + i, 'ub:' + i])); }
  // Players' pictures, messages and names go within two days, whether or not the quiz is cleared
  async later() { if (this.waking) return; if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + LIFE); this.waking = true; }
  async alarm() {
    const s = this.store, old = Date.now() - LIFE, gone = []; let first = Infinity; this.waking = false;
    const stay = at => { if (at > old) first = Math.min(first, at); return at > old; };
    for (const [k, p] of await s.list({ prefix: 'u:' })) if (!stay(p.at)) gone.push(k.slice(2));
    await this.dropPhotos(gone);
    for (const [k, l] of await s.list({ prefix: 'chat:' })) { const left = l.filter(c => stay(c.at)); if (!left.length) await s.delete(k); else if (left.length < l.length) await s.put(k, left); }
    const folk = await s.get('folk') || [], left = folk.filter(p => stay(p.at)); if (left.length < folk.length) await s.put('folk', left);
    if (await s.get('homes')) { if (this.all().length) first = Math.min(first, Date.now()); else await s.delete('homes'); }
    if (first < Infinity) { await this.ctx.storage.setAlarm(Math.max(Date.now() + 36e5, first + LIFE)); this.waking = true; }
  }

  // Does nothing: the Worker times it, to know how far away this object is
  near() {}
  // How long a message takes to a screen and back
  lag(link, ms) { const w = this.all().find(w => this.who(w).link === link); if (w) this.patch(w, { lag: Math.max(0, Math.min(LAG_MAX, Math.round(ms) || 0)) }); }
  async fetch(req) {
    const u = new URL(req.url);
    if (req.headers.get('Upgrade') === 'websocket') {
      if (!await this.exists()) return new Response('No quiz', { status: 404 });
      this.sweepLinks();
      if (this.all().length >= 200) return new Response('Too many screens', { status: 503 });
      const [client, server] = Object.values(new WebSocketPair());
      const place = this.place_(), home = await this.house(req.headers.get('x-home'));
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ at: Date.now(), ...place, home, link: req.headers.get('x-link') || '', up: `${u.origin}/up/${u.searchParams.get('live') || u.pathname.slice(-5)}` });
      const m = await this.store.get(['frame', 'teams', 'quiz', 'buzzer', 'chat:all']), typed = m.get('quiz').chat !== false;
      server.send(JSON.stringify({ frame: m.get('frame') || null, teams: (m.get('teams') || []).map(t => ({ id: t.id, n: t.n })), call: this.calls(), now: Date.now(), place: place.pid + '.' + place.key, typed, ...(typed && m.get('chat:all') ? { chats: m.get('chat:all') } : {}), ...(m.get('quiz').sides && m.get('quiz').sides !== 'teams' ? { sides: m.get('quiz').sides } : {}), people: this.folks() }));
      const b = this.first(m.get('buzzer')); if (b.buzz) server.send(JSON.stringify(b));
      this.count();
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname === '/keep') return this.keep(req);
    if (u.pathname.startsWith('/up/')) return this.keepPhoto(u.pathname.slice(4), req.headers.get('x-token') || '', req);
    return this.give(u.pathname.slice(1), req.headers.get('range'));
  }

  // ---- Live
  who(w) { return w.deserializeAttachment() || {}; }
  patch(w, o) { w.serializeAttachment({ ...this.who(w), ...o }); }
  all(not) { return this.ctx.getWebSockets().filter(w => w !== not && w.readyState === 1 && !this.left.has(w)); }
  tell(test, o, not) { const t = typeof o === 'string' ? o : JSON.stringify(o); for (const w of this.all(not)) if (test(this.who(w))) try { w.send(t); } catch {} }
  count(leaving) { this.tell(w => w.host, { players: this.all(leaving).filter(w => !this.who(w).host).length }, leaving); }
  // Screens that have said nothing for two and a half minutes have gone, whatever their link says
  sweepLinks() {
    const now = Date.now(); if (now - this.swept < 20000) return; this.swept = now;
    for (const w of this.all()) {
      const at = Math.max(this.who(w).at || 0, this.heard.get(w) || 0, +this.ctx.getWebSocketAutoResponseTimestamp(w) || 0);
      if (now - at > 150000) { try { w.close(4008, 'asleep'); } catch {} this.bye(w); }
    }
  }
  // A page may send a burst of messages, then twenty a second
  spare(ws, most, rate, cost = 1) {
    const now = Date.now(), b = this.budget.get(ws) || { n: most, at: now };
    b.n = Math.min(most, b.n + (now - b.at) / 1000 * rate); b.at = now; this.budget.set(ws, b);
    return b.n >= 1 && (b.n -= cost, true);
  }
  async webSocketMessage(ws, text) {
    const host = this.who(ws).host;
    if (typeof text !== 'string' || text.length > (host ? 1000000 : 200000)) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object' || !await this.exists() || !this.spare(ws, 300, host ? 60 : 20, host ? 1 : 1 + Math.floor(text.length / 4000))) return;
    this.heard.set(ws, Date.now()); this.sweepLinks();
    // Whatever goes wrong with one message, the next starts from what is stored
    try { await this.message(ws, m); } catch (e) { this.store.forget(); console.error(e); return; }
    // A control page that numbers its messages hears that each one has been stored
    if (Number.isInteger(m.n) && this.who(ws).host) try { ws.send(JSON.stringify({ got: m.n })); } catch {}
  }
  async message(ws, m) {
    const me = this.who(ws), s = this.store;
    if (typeof m.key === 'string') {
      const role = await this.opens(m.key);
      if (!role) return ws.close(4001, 'wrong key');
      this.patch(ws, { host: true, role });
      const teams = await s.get('teams') || [], { answers, times, rest } = await this.gather(role), quiz = await s.get('quiz'), typed = quiz.chat !== false, chats = await s.get('chat:all');
      ws.send(JSON.stringify({ host: true, role, teams, answers, times, sync: await s.get('sync') || null, frame: bare(await s.get('frame')), call: this.calls(), now: Date.now(), typed, ...(typed && chats ? { chats } : {}) }));
      const b = this.first(await s.get('buzzer')); if (b.buzz) ws.send(JSON.stringify(b));
      for (const x of rest) ws.send(x);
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
        const sync = await s.get('sync') || {}, was = sync.who, free = me.role === 'main' || !was || was === me.role, all = m.ops.slice(0, 3000), ops = all.filter(o => Array.isArray(o) && Array.isArray(o[0])).filter(([p]) => free || ['marks', 'pts', 'left', 'tp', 'tn', 'order'].includes(p?.[0])), before = JSON.stringify([sync.order, sync.tn]);
        for (const [path, v] of ops) setAt(sync, path, v);
        if (JSON.stringify(sync).length > 1000000) throw new Error('state too big');
        if (ops.length) await s.put('sync', sync);
        if (ops.some(([p]) => SCREEN.has(p[0]))) this.driver = { ws, role: me.role, at: Date.now() };
        if (ops.length) this.tell(w => w.host, { ops }, ws);
        if (was === undefined) for (const w of this.all()) await this.pair(w);
        // Someone out of turn is put back in step with the others
        if (ops.length < all.length) ws.send(JSON.stringify({ ops: all.filter(o => !ops.includes(o) && Array.isArray(o?.[0])).map(([p]) => [[p[0]], sync[p[0]] ?? null]) }));
        if (JSON.stringify([sync.order, sync.tn]) !== before) {
          const teams = (sync.order || []).slice(0, 200).map(id => ({ id: String(id).slice(0, 12), n: String(sync.tn?.[id] || '').slice(0, 40) }));
          await s.put('teams', teams);
          this.tell(w => !w.host, { teams });
        }
        if (sync.who !== was) {
          await s.put('before', was || 'main'); await this.passed(sync.who);
        }
      }
      // Only the quizmaster whose turn it is changes players' screens, apart from the card that hands over
      if (m.frame) {
        const who = (await s.get('sync'))?.who || 'main', f = m.frame, size = JSON.stringify(f).length, big = size > FRAME_MAX || size * this.all().length > SENT_MAX;
        if (big) ws.send(JSON.stringify({ big: true }));
        if (!big && !this.echo(ws, me) && (me.role === who || (f.k === 'card' && (me.role === 'main' || me.role === await s.get('before'))))) {
          const rounds = (await s.get('quiz')).rounds, own = id => { const r = rounds.find(r => r.id === base(id)); return !!r && owner(r) === me.role; };
          // Only a round's own quizmaster begins it, and says how many of its questions have been asked
          // The screen that offers the joker comes before the round begins
          const offers = Array.isArray(f.open) && f.open.some(o => o?.id === 'joker');
          let begun = await s.get('begun') || []; const asked = await s.get('asked') || {}, had = JSON.stringify(asked);
          if (f.rid && own(f.rid)) { if (!begun.includes(String(f.rid)) && !offers) await s.put('begun', begun = [...begun, String(f.rid)].slice(-100)); asked[f.rid] ||= 0; }
          if (Array.isArray(f.open)) for (const o of f.open.slice(0, 130)) if (o && typeof o.id === 'string' && !EXTRA.test(o.id) && own(o.id)) {
            const k = Math.min(200, o.k | 0); asked[o.id] = Math.max(asked[o.id] || 0, k);
            if (Array.isArray(o.d)) await this.learn(o.id, o.d.slice(0, k));
          }
          if (JSON.stringify(asked) !== had) await s.put('asked', asked);
          if (f.clues?.ask) { const r = rounds.find(r => r.id === f.clues.id && r.late && begun.includes(r.id)); f.clues = r ? { id: r.id, n: f.clues.n, q: r.q.filter(full).map(q => q.t) } : undefined; }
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
          if (Array.isArray(f.open)) shown.open = await this.choices(f.open, me.role, begun, asked);
          const open = (shown.open || []).map(({ id, k, only }) => ({ id, k, ...(only === undefined ? {} : { only }) }));
          await s.put({ frame: shown, open, ...await this.opening(open) });
          this.tell(w => !w.host, { frame: shown }); this.tell(w => w.host, { frame: bare(shown) }, ws);
          await this.stale(shown);
          // The buzzer is always the one on the screen, whichever of the quizmaster's pages opened it
          const z = f.buzz, b = await s.get('buzzer'); if (me.role === who && z?.on && !z.who && !f.ans && z.id && (!b?.on || b.id !== String(z.id).slice(0, 40))) await this.buzzer({ on: true, id: z.id, out: z.out }, me.role);
        }
      }
      if (m.here) return ws.send(JSON.stringify({ here: this.here(), people: this.everyone() }));
      if (m.chat) return this.chat(ws, m.chat);
      if (typeof m.unsay === 'string') return this.unsay(m.unsay);
      if (m.buzzer || 'secret' in m || Array.isArray(m.sides)) {
        if (me.role !== ((await s.get('sync'))?.who || 'main') && !(m.sides && me.role === 'main')) return;
        if (m.buzzer && !this.echo(ws, me)) await this.buzzer(m.buzzer, me.role);
        if ('secret' in m) await this.secret(m.secret);
        if (m.sides) await this.sides(m.sides);
        return;
      }
      if (m.pass) return this.pass(me.role, String(m.pass.round), String(m.pass.to));
      // Asks the people playing in a team, or one person on the call, to run a round
      if (m.offer) {
        const r = (await s.get('quiz')).rounds.find(r => r.id === m.offer.round), to = String(m.offer.to);
        if (!r || !await this.mayPass(me.role, r)) return;
        const n = (await s.get('masters') || []).find(x => x.id === me.role)?.n || (await s.get('quiz')).me || 'The quizmaster';
        const offer = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 12), round: r.id, to, from: me.role, at: Date.now(), n, name: r.name || '' };
        await s.put('offer', offer);
        for (const w of this.all()) if (this.spot(w) === to) this.invite(w, offer);
        return;
      }
      if (m.clear && me.role === 'main') {
        // What was cleared is remembered as old, so a phone that was away can't bring it back
        for (const team of await this.answered()) { const a = await this.said(team), old = await s.get('h:' + team) || {}; for (const r in a) for (const q in a[r]) this.older(old, r + '/' + q, a[r][q]); await s.put('h:' + team, old); }
        await this.secret(null); this.race = null;
        const gone = ['begun', 'asked', 'offer', 'opened', 'buzzer'];
        for (const prefix of ['a:', 'l:', 'w:', 'd:', 'chat:']) gone.push(...(await s.list({ prefix })).keys());
        await s.delete(gone); await this.dropPhotos([...(await s.list({ prefix: 'u:' })).keys()].map(k => k.slice(2)));
        const talk = await s.get('talk'); if (talk?.team) await this.teamTalk(talk, false);
        this.tell(() => true, { cleared: true });
      }
      return;
    }
    if (typeof m.name === 'string') return this.called(ws, m);
    if (m.buzz) return this.press(ws, m.buzz);
    if (m.chat) return this.chat(ws, m.chat);
    if (m.up) return this.askPhoto(ws, m.up);
    // A reaction from a player goes to every screen, a few a second at most from each
    if (Number.isInteger(m.react) && m.react >= 0 && m.react < 8) {
      const b = this.fresh.get(ws) || {}; this.fresh.set(ws, b); const now = Date.now(); b.r = (b.r || []).filter(t => now - t < 3000);
      if (b.r.length < 6) { b.r.push(now); this.tell(() => true, { react: { k: m.react, n: me.rtc?.n || me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '' } }); }
      return;
    }
    // Someone who was asked to run a round answers. Saying yes makes them a quizmaster
    if (typeof m.take === 'string' || typeof m.refuse === 'string') {
      const offer = await s.get('offer');
      if (!offer || offer.id !== (m.take || m.refuse) || this.spot(ws) !== offer.to || Date.now() - (offer.at || 0) > 600000) return;
      await s.delete('offer');
      const n = me.n || me.rtc?.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || 'Quizmaster';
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
      const teams = await s.get('teams') || [], n = said(m.join.n, 40);
      this.fresh.set(ws, { ...this.fresh.get(ws), join: Date.now(), sent: new Set() });
      // A team that everyone was moved out of may have gone, so this comes before looking for it
      const old = typeof m.join.id === 'string' ? m.join.id : teams.find(t => n && t.n.toLowerCase() === n.toLowerCase())?.id;
      if (old && await this.settle(ws, old)) return this.asked(ws);
      const t = teams.find(t => t.id === m.join.id) || (n && teams.find(t => t.n.toLowerCase() === n.toLowerCase())) || (n && await this.enrol(teams, n));
      if (!t) return ws.send(JSON.stringify({ team: null }));
      await this.enter(ws, t); await this.remember(ws);
      await this.asked(ws);
    } else if (m.ans && me.team) return this.answer(ws, me, m.ans);
  }
  // Adds a team, using an empty line in the scores first. Every page hears of it
  async enrol(teams, n) {
    const s = this.store, blank = teams.find(t => !t.n.trim()); let t = blank;
    if (blank) blank.n = n; else { if (teams.length >= 200) return null; t = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 8), n }; teams.push(t); }
    await s.put('teams', teams); this.tell(w => !w.host, { teams });
    const sync = await s.get('sync');
    if (sync?.order) await this.change([[['order'], teams.map(t => t.id)], [['tn', t.id], t.n]]); else this.tell(w => w.host, { teams });
    return t;
  }
  // Puts a device in a team, with everything that team has said and its secret
  async enter(ws, t) {
    this.patch(ws, { team: t.id }); await this.pair(ws);
    ws.send(JSON.stringify({ team: { id: t.id, n: t.n }, mine: await this.said(t.id) }));
    const x = await this.store.get('secret'), chats = (await this.store.get('quiz')).chat !== false && await this.store.get('chat:' + t.id);
    ws.send(JSON.stringify({ secret: x?.to === t.id ? { h: x.h, t: x.t } : null }));
    if (chats) ws.send(JSON.stringify({ chats }));
    this.gathered(); if (this.who(ws).rtc) this.people();
  }

  // ---- Answers. 'a:' has a team's short ones together, 'l:' each long one on its own, 'w:' how long each took
  async said(team) {
    const o = {}; for (const [r, l] of Object.entries(await this.store.get('a:' + team) || {})) o[r] = { ...l };
    for (const [k, t] of await this.store.list({ prefix: `l:${team}/` })) { const x = k.slice(team.length + 3), i = x.lastIndexOf('/'); (o[x.slice(0, i)] ||= {})[x.slice(i + 1)] = t; }
    return o;
  }
  async answered() { return new Set([...(await this.store.list({ prefix: 'a:' })).keys(), ...(await this.store.list({ prefix: 'l:' })).keys()].map(k => k.slice(2).split('/')[0])); }
  // Whether an answer is for a quizmaster: it's to one of their rounds. A joker is for the quizmaster of the round it's played on, and the main one
  async reader() {
    const by = new Map((await this.store.get('quiz')).rounds.map(r => [r.id, owner(r)]));
    return (role, r, t) => r === 'joker' ? role === 'main' || by.get(t) === role : (by.get(base(r)) || (by.has(base(r)) ? 'main' : '')) === role;
  }
  // The answers and times for a quizmaster, of one round or of all. What doesn't fit in one message comes as messages of its own
  async gather(role, only) {
    const sees = await this.reader(), answers = {}, times = {}, rest = []; let size = 0;
    for (const team of await this.answered()) {
      const all = await this.said(team), w = await this.store.get('w:' + team) || {}; answers[team] = {};
      for (const r in all) for (const q in all[r]) {
        const t = all[r][q], at = w[r]?.[q]; if (!sees(role, r, t) || (only && base(r) !== only && !(r === 'joker' && t === only))) continue;
        if (at !== undefined) ((times[team] ||= {})[r] ||= {})[q] = at;
        if (t.length > SHORT && (size += t.length) > FIRST_MAX) rest.push(JSON.stringify({ ans: { team, r, q: +q, t, ...(at === undefined ? {} : { at }) } })); else (answers[team][r] ||= {})[q] = t;
      }
    }
    return { answers, times, rest };
  }
  async started(id) { return (await this.store.get('begun') || []).includes(id) || (await this.store.get('asked'))?.[id] > 0; }
  // Whether a round is this player's own, to be sat out: only where several quizmasters each have their rounds, and not while the quiz runs itself
  async own(me, role) { return !!me.as && me.as === role && !!(await this.store.get('masters'))?.length && !(await this.store.get('sync'))?.auto?.on; }
  // Whether an answer can be given now
  async takes(me, r, q, t, was) {
    const quiz = await this.store.get('quiz');
    if (r === 'joker') {
      const x = quiz.rounds.find(x => x.id === t);
      return !!quiz.joker && q === 0 && !(was && await this.started(was)) && (!t || (!!x && !await this.started(t) && !await this.own(me, owner(x))));
    }
    const o = (await this.store.get('open') || []).find(o => o.id === r);
    return !!o && !await this.own(me, await this.by(r)) && Number.isInteger(q) && q >= 0 && q < o.k && (o.only === undefined || o.only === q) && !(r.startsWith('s-') && !['', '1', '2', '3'].includes(t));
  }
  async answer(ws, me, m) {
    const s = this.store, r = String(m.r), q = m.q, team = me.team, k = r + '/' + q, key = `l:${team}/${k}`, shut = more => ws.send(JSON.stringify({ shut: { r, q, ...more } }));
    // Only rounds with newer kinds of question take long answers
    const long = !EXTRA.test(r) && ((await s.get('quiz')).rounds.find(x => x.id === base(r)) || {}), t = String(m.t || '').slice(0, long && [...(long.q || []), long.bonus].some(x => x?.y) ? LONG : SHORT);
    const mine = await s.get('a:' + team) || {}, longs = await s.list({ prefix: 'l:' }), was = longs.get(key) ?? mine[r]?.[q];
    if (!await this.takes(me, r, q, t, was)) return shut(await this.own(me, await this.by(r)) ? { own: true } : undefined);
    const old = await s.get('h:' + team) || {}, w = await s.get('w:' + team) || {};
    // A phone that has been away sends what it had. If that has been changed since, it's told what is there now
    const f = this.fresh.get(ws), first = f?.sent && !f.sent.has(k); f?.sent?.add(k);
    if (first && Date.now() - f.join < 10000 && t !== (was || '') && old[k]?.includes(mark(t))) return ws.send(JSON.stringify({ ans: { team, r, q, t: was || '' } }));
    if (t !== was) {
      if (t.length > SHORT) { let own = 0, all = 0; for (const [x, v] of longs) if (x !== key) { all += v.length; if (x.startsWith(`l:${team}/`)) own += v.length; } if (own + t.length > TEAM_LONG || all + t.length > ALL_LONG) return shut({ full: true }); }
      const from = (await s.get('opened'))?.[r]?.[q], put = {};
      if (from !== undefined && !EXTRA.test(r)) { (w[r] ||= {})[q] = Math.max(0, Date.now() - from - (me.lag || 0)); put['w:' + team] = w; }
      if (was !== undefined) { this.older(old, k, was); put['h:' + team] = old; }
      if (t.length > SHORT) { put[key] = t; if (mine[r]?.[q] !== undefined) { delete mine[r][q]; put['a:' + team] = mine; } }
      else { (mine[r] ||= {})[q] = t; put['a:' + team] = mine; if (longs.has(key)) await s.delete(key); }
      await s.put(put);
      // A picture that has been replaced isn't kept
      const shot = /^(?:p:)?([a-z0-9]{20})$/.exec(was || '')?.[1];
      if (shot && !t.endsWith(shot) && (await s.get('u:' + shot))?.team === team) await this.dropPhotos([shot]);
    }
    ws.send(JSON.stringify({ kept: { r, q, t } }));
    const ans = { team, r, q, t }, at = w[r]?.[q]; this.tell(w => !w.host && w.team === team, { ans }, ws);
    const sees = await this.reader(), full = { ans: { ...ans, ...(at === undefined ? {} : { at }) } };
    this.tell(w => w.host && sees(w.role, r, t), full);
    // A joker that has been moved is taken back from the quizmaster who had it
    if (r === 'joker' && was) this.tell(w => w.host && sees(w.role, r, was) && !sees(w.role, r, t), { ans: { ...ans, t: '' } });
  }
  // When each question that can be answered now was opened
  async opening(open) {
    const had = await this.store.get('opened') || {}, now = Date.now(), next = {}; let changed = false, n = 0;
    for (const { id, k, only } of open) {
      if (EXTRA.test(id)) continue;
      for (let q = only ?? 0; q >= 0 && q < (only === undefined ? k : only + 1); q++) { if ((next[id] ||= {})[q] !== undefined) continue; n++; const at = had[id]?.[q]; if (at === undefined) changed = true; next[id][q] = at ?? now; }
    }
    return changed || n !== Object.values(had).reduce((n, l) => n + Object.keys(l).length, 0) ? { opened: next } : {};
  }
  // Remembers what players were given of each question, as its own quizmaster sent it
  async learn(id, l) {
    const old = await this.store.get('d:' + id) || [], next = [...old]; let size = 0;
    l.forEach((x, i) => { if (x && typeof x === 'object' && JSON.stringify(x).length <= 30000) next[i] = { y: String(x.y || '').slice(0, 20), d: x.d ?? {} }; });
    const kept = Array.from(next, x => x && (size += JSON.stringify(x).length) <= 300000 ? x : null);
    if (JSON.stringify(kept) !== JSON.stringify(old)) await this.store.put('d:' + id, kept);
  }

  // ---- The buzzer. The quizmaster opens it with an id. A new id starts again; the same id with the first team out opens it to the others
  // Another page of the same quizmaster repeats what was just done, and may already be behind
  echo(ws, me) { const d = this.driver; return !!d && d.ws !== ws && d.role === me.role && Date.now() - d.at < 2000 && d.ws.readyState === 1; }
  first(b) { return b?.on && b.first ? { buzz: { ...b.first, race: b.id } } : {}; }
  async buzzer(m, role) {
    const old = await this.store.get('buzzer'), out = (Array.isArray(m.out) ? m.out : []).slice(0, 200).map(x => String(x).slice(0, 12)), id = String(m.id ?? pick('abcdefghijkmnpqrstuvwxyz23456789', 8)).slice(0, 40), same = old?.id === id;
    const first = same && old.first && !out.includes(old.first.id) ? old.first : null, b = { on: !!m.on, id, out, role, first, at: same && old.on && !!old.first === !!first ? old.at : Date.now() };
    if (!b.on || !same || old.first) { clearTimeout(this.race?.timer); this.race = null; }
    await this.store.put('buzzer', b); this.tell(() => true, { buzzer: { on: b.on, id, out } });
  }
  // Presses are held for the moment it could take one from a slower link to arrive, and the quickest wins
  async press(ws, id) {
    const b = await this.store.get('buzzer'), me = this.who(ws), no = why => ws.send(JSON.stringify({ nobuzz: why }));
    if (!me.team) return no('team'); if (!b?.on || (id !== 1 && id !== true && String(id) !== b.id) || await this.own(me, b.role)) return no('shut'); if (b.out.includes(me.team)) return no('out');
    if (b.first) return ws.send(JSON.stringify(this.first(b)));
    const lag = me.lag || 0, l = this.race?.id === b.id ? this.race.list : [], now = Date.now();
    if (!l.some(p => p.team === me.team)) l.push({ team: me.team, who: me.n || '', at: now, lag });
    if (this.race?.id === b.id) return;
    const wait = Math.max(0, ...this.all().map(w => this.who(w)).filter(a => !a.host && a.team && a.team !== me.team && !b.out.includes(a.team)).map(a => (a.lag || 0) - lag));
    this.race = { id: b.id, list: l, timer: 0 };
    if (wait < 5) await this.settleRace(); else this.race.timer = setTimeout(() => this.settleRace().catch(e => console.error(e)), wait);
  }
  async settleRace() {
    const race = this.race, m = await this.store.get(['buzzer', 'teams']), b = m.get('buzzer'); if (!race || race !== this.race) return; this.race = null;
    if (!b?.on || b.first || b.id !== race.id) return;
    const p = quickest(race.list.filter(p => !b.out.includes(p.team))); if (!p) return;
    const first = { id: p.team, n: (m.get('teams') || []).find(t => t.id === p.team)?.n || '', ms: Math.max(0, p.at - p.lag - b.at), ...(p.who ? { who: p.who } : {}) };
    await this.store.put('buzzer', { ...b, first }); this.tell(() => true, this.first({ ...b, first }));
  }

  // ---- What one team is shown and nobody else
  async secret(x) {
    const old = await this.store.get('secret'), to = String(x?.to || '').slice(0, 12), next = to ? { to, h: said(x.h, 100), t: String(x.t ?? '').slice(0, 1000) } : null;
    if (old && old.to !== to) this.tell(w => !w.host && w.team === old.to, { secret: null });
    if (next) { await this.store.put('secret', { ...next, on: (await this.store.get('frame'))?.act?.team === to }); this.tell(w => !w.host && w.team === to, { secret: { h: next.h, t: next.t } }); } else if (old) await this.store.delete('secret');
  }
  // Once the question a secret was for has been on the screen, the secret goes when that question does
  async stale(f) {
    const x = await this.store.get('secret'); if (!x) return;
    if (f.act?.team === x.to) { if (!x.on) await this.store.put('secret', { ...x, on: true }); } else if (x.on) await this.secret(null);
  }

  // ---- Typed messages, to a team or to everyone. The last fifty of each are kept
  async chat(ws, m) {
    const s = this.store, me = this.who(ws), quiz = await s.get('quiz'), t = said(m.t, 300), no = why => ws.send(JSON.stringify({ nochat: why })), now = Date.now();
    if (!t) return; if (quiz.chat === false) return no('off');
    const f = this.fresh.get(ws) || {}; this.fresh.set(ws, f); f.c = (f.c || []).filter(x => now - x < 10000); if (f.c.length >= 6) return no('fast');
    const teams = await s.get('teams') || [], all = m.to === 'all', team = all ? me.team : me.host ? teams.find(x => x.id === m.to)?.id : me.team;
    if (!all && !team) return no('team');
    const n = me.host ? (await s.get('masters') || []).find(x => x.id === me.role)?.n || quiz.me || 'Quizmaster' : me.n || teams.find(x => x.id === me.team)?.n; if (!n) return no('name');
    f.c.push(now); const k = 'chat:' + (all ? 'all' : team), c = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 10), n, t, to: all ? 'all' : 'team', at: now, ...(team ? { team } : {}), ...(me.host ? { qm: true } : {}) };
    await s.put(k, [...await s.get(k) || [], c].slice(-CHATS)); await this.later();
    this.tell(w => all || (w.host ? me.host && w.role === me.role : w.team === team), { chat: c });
  }
  // Takes down a message or a player's picture, on every screen
  async unsay(id) {
    if (await this.store.get('u:' + id)) await this.dropPhotos([id]);
    else for (const [k, l] of await this.store.list({ prefix: 'chat:' })) if (l.some(c => c.id === id)) await this.store.put(k, l.filter(c => c.id !== id));
    this.tell(() => true, { unsay: id });
  }

  // ---- The people here. Each device has a place, with a key that a page can send to have the same one again. 'folk' remembers names and teams
  place_() { const l = 'abcdefghijklmnopqrstuvwxyz0123456789'; return { pid: pick(l, 8), key: pick(l, 16) }; }
  players() { return this.all().map(w => [w, this.who(w)]).filter(([, a]) => !a.host).sort(([, a], [, b]) => a.at - b.at); }
  everyone() { const seen = new Map(); for (const [, a] of this.players()) if (!seen.has(a.pid) && (a.n || a.team || (a.rtc && !a.rtc.tv))) seen.set(a.pid, { id: a.pid, n: a.n || a.rtc?.n || '', team: a.team || '', home: a.home || '', ...(a.rtc?.tv ? { tv: true } : {}), ...(a.as ? { as: a.as } : {}) }); return [...seen.values()]; }
  // Names and teams, for players' pages: one entry for each named person, and one for each team where nobody has given a name
  folks() {
    const l = new Map(), named = new Set();
    for (const [, a] of this.players()) if (a.n) { l.set(a.pid, { n: a.n, team: a.team || '' }); named.add(a.team); }
    for (const [, a] of this.players()) if (!a.n && a.team && !named.has(a.team)) l.set('t:' + a.team, { n: '', team: a.team });
    return [...l.values()].slice(0, 150);
  }
  // Tells everyone who is here when that has changed. Changes that come together are sent once
  gathered() { this.gathering ||= setTimeout(() => { this.gathering = null; const people = this.folks(), t = JSON.stringify(people); if (t !== this.toldPeople) { this.toldPeople = t; this.tell(() => true, { people }); } }, 400); }
  // A number for each address people here have in common. The address itself isn't kept, only what it becomes with this quiz's own salt
  async house(address) {
    if (!address) return ''; const s = this.store, h = { salt: pick('abcdefghijklmnopqrstuvwxyz0123456789', 32), l: [], ...await s.get('homes') }, x = (await sha(h.salt + address)).slice(0, 16), now = { ...h, ...await s.get('homes') };
    let i = now.l.indexOf(x); if (i < 0) { if (now.l.length >= 300) return ''; i = now.l.length; await s.put('homes', { ...now, l: [...now.l, x] }); await this.later(); }
    return String(i + 1);
  }
  async called(ws, m) {
    const n = said(m.name, 30), [pid, key] = String(m.place || '').split('.'), p = pid && (await this.store.get('folk') || []).find(p => p.id === pid && p.key === key);
    this.patch(ws, { n, ...(p ? { pid, key } : {}) });
    if (!await this.settle(ws)) await this.remember(ws);
    this.gathered();
  }
  async remember(ws) {
    const a = this.who(ws), l = await this.store.get('folk') || [], had = l.find(p => p.id === a.pid); if (!a.n && !had) return;
    if (had && had.n === (a.n || '') && had.team === (a.team || '') && had.from === undefined && Date.now() - had.at < 36e5) return;
    // Moved while away, and hasn't said yet which team it was in
    if (had?.from && !a.team && Date.now() - a.at < 15000) return;
    await this.store.put('folk', [...l.filter(p => p !== had), { id: a.pid, key: a.key, n: a.n || '', team: a.team || '', at: Date.now() }].slice(-300)); await this.later();
  }
  // Someone who was moved to another team while their screen was away is put in it when they come back, known by their place or by their name
  async settle(ws, team = this.who(ws).team || '') {
    const a = this.who(ws), here = new Set(this.players().filter(([w]) => w !== ws).map(([, a]) => a.pid)), l = await this.store.get('folk') || [];
    const mine = p => p.id === a.pid || (!!a.n && !!p.n && p.n.toLowerCase() === a.n.toLowerCase() && !here.has(p.id) && (team ? p.team === team || p.from === team : p.from === ''));
    const p = l.find(p => p.from !== undefined && mine(p)) || l.find(p => p.id === a.pid) || l.find(mine); if (!p) return false;
    if (p.id !== a.pid) { await this.store.put('folk', l.filter(x => x.id !== a.pid)); this.patch(ws, { pid: p.id, key: p.key }); }
    if (p.from === undefined || p.from !== team || Date.now() - a.at > 15000) return false;
    const t = (await this.store.get('teams') || []).find(t => t.id === p.team); if (!t) return false;
    await this.move(ws, t); await this.remember(ws); return true;
  }
  async move(ws, t) { ws.send(JSON.stringify({ side: { id: t.id, n: t.n } })); await this.enter(ws, t); }
  // Moves devices into the teams given. A team whose name is already in the scores carries on with them
  async sides(m) {
    const s = this.store, teams = await s.get('teams') || [], used = new Set(), places = this.players(), left = new Set(), folk = (await s.get('folk') || []).map(p => ({ ...p }));
    for (const x of m.slice(0, 60)) {
      if (!x || typeof x !== 'object') continue;
      const who = new Set((Array.isArray(x.who) ? x.who : []).slice(0, 200).map(String)), wanted = said(x.n, 36) || `Team ${used.size + 1}`; let n = wanted, k = 2;
      let t = teams.find(t => !used.has(t.id) && (x.id ? t.id === x.id : t.n.toLowerCase() === n.toLowerCase()));
      while (!t && teams.some(t => t.n.toLowerCase() === n.toLowerCase())) n = `${wanted} ${k++}`;
      t ||= await this.enrol(teams, n); if (!t) continue; used.add(t.id);
      for (const p of folk) if (who.has(p.id)) { if (p.team !== t.id) { p.from = p.team; p.team = t.id; p.at = Date.now(); left.add(p.from); } }
      for (const [w, a] of places) if (who.has(a.pid) || who.has('t:' + a.team) || (a.rtc && who.has('c:' + a.rtc.id))) {
        const p = folk.find(p => p.id === a.pid); if (!p) folk.push({ id: a.pid, key: a.key, n: a.n || '', team: t.id, from: a.team || '', at: Date.now() });
        if (a.team !== t.id) { if (a.team) left.add(a.team); await this.move(w, t); }
      }
    }
    await s.put('folk', folk.slice(-300)); await this.later();
    // A team everyone has been moved out of goes, unless it has answers or points
    const on = new Set(this.players().map(([, a]) => a.team)), sync = await s.get('sync') || {}, has = await this.answered(), full = l => Object.values(l || {}).some(v => v !== '' && v !== null && v !== 0);
    const gone = teams.filter(t => left.has(t.id) && !on.has(t.id) && !used.has(t.id) && !folk.some(p => p.team === t.id) && !has.has(t.id) && !full(sync.tp?.[t.id]) && !Object.values(sync.pts || {}).some(l => l?.[t.id]));
    if (gone.length) {
      const stay = teams.filter(t => !gone.includes(t)); await s.put('teams', stay); this.tell(w => !w.host, { teams: stay });
      if (sync.order) await this.change([[['order'], stay.map(t => t.id)], ...gone.flatMap(t => [[['tn', t.id], null], [['tp', t.id], null]])]); else this.tell(w => w.host, { teams: stay });
    }
    this.gathered();
  }

  older(old, k, t) { t = mark(t); old[k] = [...(old[k] || []).filter(x => x !== t), t].slice(-8); }
  invite(w, o) { try { w.send(JSON.stringify({ offer: { id: o.id, n: o.n, round: o.name } })); } catch {} }
  // Someone who was asked to run a round while their screen was away is asked when it comes back
  async asked(ws) { const o = await this.store.get('offer'); if (o && Date.now() - (o.at || 0) < 600000 && this.spot(ws) === o.to) this.invite(ws, o); }
  // The options players can tap: never more than the questions asked so far. Those of another quizmaster's round, which this page can't see, come from here once it has begun
  async choices(open, role, begun, asked) {
    const rounds = (await this.store.get('quiz')).rounds;
    const l = open.slice(0, 130).filter(o => o && typeof o.id === 'string' && o.id.length <= 40), kept = await this.store.get(l.map(o => 'd:' + o.id));
    return l.map(({ id, k, o, d, only }) => {
      const x = base(id), r = rounds.find(r => r.id === x), n = Math.max(0, Math.min(200, k | 0)), extra = EXTRA.test(id), own = r && owner(r) === role, known = kept.get('d:' + id) || [];
      // What a quizmaster's own page leaves out, and everything about another's round, is what was remembered from its quizmaster
      d = extra || !r ? [] : Array.from({ length: Math.min(n, own ? n : asked[id] || 0) }, (_, i) => (own && Array.isArray(d) ? d[i] : null) || known[i] || null);
      if (extra) o = null;
      else if (r && !own) o = begun.includes(id) ? (id === x ? (r.q || []).filter(full) : [r.bonus]).slice(0, asked[id] ?? n).map(q => Array.isArray(q?.o) ? q.o : null) : null;
      o = Array.isArray(o) ? o.slice(0, n).map(l => Array.isArray(l) && l.length ? l.slice(0, 6).map(t => String(t).slice(0, 200)) : null) : [];
      return { id, k: n, ...(only === undefined || only === null ? {} : { only: Number.isInteger(only) && only >= 0 && only < n ? only : -1 }), ...(o.some(Boolean) ? { o } : {}), ...(d.some(Boolean) ? { d } : {}) };
    });
  }
  // Makes changes to the shared state from here, and passes them to the control pages
  async change(ops) {
    const sync = await this.store.get('sync') || {};
    for (const [path, v] of ops) setAt(sync, path, v);
    await this.store.put('sync', sync); this.tell(w => w.host, { ops });
  }
  // The turn has gone to another quizmaster: the buzzer closes, and one who was with a team leaves it
  async passed(who) {
    const s = this.store, talk = await s.get('talk'), b = await s.get('buzzer');
    if (talk?.visit) await s.put('talk', { ...talk, visit: '' });
    if (b?.on) await this.buzzer({ on: false, id: b.id }, b.role);
    await this.turn(who); await this.people();
  }
  // Tells players' pages whose turn it is, and whether that quizmaster has the controls open somewhere already
  async turn(who, one) {
    const o = { who, open: this.all().some(w => this.who(w).host && this.who(w).role === who), many: !!(await this.store.get('masters'))?.length };
    if (one) one.send(JSON.stringify(o)); else this.tell(w => !w.host, o);
  }
  // Where a player's page can be reached: its team, or its place on the call
  spot(w) { const a = this.who(w); return a.host ? '' : a.team ? 't:' + a.team : a.rtc && !a.rtc.tv ? 'c:' + a.rtc.id : ''; }
  here() {
    const l = new Map();
    for (const w of this.all()) { const a = this.who(w), k = this.spot(w); if (k && !a.as && !l.has(k)) l.set(k, { k, team: a.team, n: a.n || a.rtc?.n || '', id: a.pid, home: a.home || '' }); }
    return [...l.values()];
  }
  // The main quizmaster can pass on any round and a quizmaster their own. Others can step in for the round that is on now
  async mayPass(role, r) { return role === 'main' || owner(r) === role || (await this.store.get('sync'))?.pos?.slice(1) === r.id; }
  // Moves a round to another quizmaster while the quiz is running, with the answers sent in so far
  async pass(role, id, to) {
    const s = this.store, quiz = await s.get('quiz'), r = quiz.rounds.find(r => r.id === id), l = await s.get('masters') || [];
    if (!r || !await this.mayPass(role, r) || (to !== 'main' && !l.some(x => x.id === to)) || owner(r) === to) return;
    const from = owner(r), sync = await s.get('sync') || {};
    for (const k of ['rev', `rev:${from}`, `rev:${to}`]) await s.put(k, (await s.get(k) || 1) + 1);
    r.was ||= from; r.by = to === 'main' ? undefined : to; await s.put('quiz', quiz);
    const people = l.map(x => ({ id: x.id, n: x.n })), given = { round: id, to, from, was: r.was, people }, { answers, times, rest } = await this.gather(to, id);
    this.driver = null; this.tell(w => w.host && w.role !== to, { given }); this.tell(w => w.host && w.role === to, { given, r, answers, times }); for (const x of rest) this.tell(w => w.host && w.role === to, x);
    if (sync.pos?.slice(1) === id && !sync.brk) {
      await s.put('before', from);
      await this.change([[['who'], to], ...(role === to ? [] : [[['hand'], 1], [['clipAt'], 0]])]);
      await this.passed(to);
    }
  }
  async by(rid) { const id = base(rid); return owner((await this.store.get('quiz')).rounds.find(r => r.id === id)); }
  // Remembers which team each quizmaster plays in
  async pair(ws) { const { as, team } = this.who(ws), sync = await this.store.get('sync'); if (as && team && sync?.order && sync.mt?.[as] !== team) await this.change([[['mt', as], team]]); }
  webSocketClose(ws) { try { ws.close(1000); } catch {} return this.bye(ws); }
  webSocketError(ws) { return this.bye(ws); }
  async bye(ws) {
    if (this.left.has(ws)) return; this.left.add(ws);
    if (this.driver?.ws === ws) this.driver = null;
    // Nothing is stored for a quiz that has been deleted
    if (!await this.exists()) return;
    this.count(); this.gathered(); const a = this.who(ws); if (!a.rtc) return;
    // A place on the call is held for a few seconds, for someone whose link has dropped
    await this.seat({ ...this.place(ws), off: Date.now() }); this.people();
    setTimeout(() => this.people(), AWAY + 300);
  }

  // ---- Cameras and microphones, carried by Cloudflare Realtime. Its secret stays here
  // Opens an empty session, to see whether the App ID and secret are right
  async video() {
    if (!this.calls()) return { video: 'off', id: !!this.env.REALTIME_APP_ID, secret: !!this.env.REALTIME_APP_SECRET };
    try { await this.sfu('new'); return { video: 'on' }; } catch (e) { return { video: 'refused', why: String(e.message || e).slice(0, 80) }; }
  }
  calls() { return !!(this.env.REALTIME_APP_ID && this.env.REALTIME_APP_SECRET); }
  async sfu(path, body, method = 'POST') {
    const r = await fetch(`${this.env.REALTIME_BASE || 'https://rtc.live.cloudflare.com/v1'}/apps/${this.env.REALTIME_APP_ID.trim()}/sessions/${path}`, {
      method, headers: { authorization: 'Bearer ' + this.env.REALTIME_APP_SECRET.trim(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(7000)
    });
    const o = await r.json().catch(() => ({}));
    if (!r.ok || o.errorCode) throw new Error(`${r.status} ${o.errorCode || ''}`);
    return o;
  }
  peers(not) { return this.all(not).filter(w => this.who(w).rtc); }
  // Places on the call, kept so that a device whose link drops, or a service that restarts, carries on with the same sound and pictures
  async seat(p) {
    const l = { ...await this.store.get('seats') }; delete l[p.token]; l[p.token] = p;
    const on = new Set(this.peers().map(w => this.who(w).rtc.token)), old = Object.keys(l).filter(k => !on.has(k) && k !== p.token);
    for (const k of old) if (Object.keys(l).length > 80) { delete l[k]; await this.store.delete('e:' + k); }
    await this.store.put('seats', l);
  }
  // A place stored on its own is moved in with the others
  async before(token) { const o = await this.store.get('p:' + token); if (!o?.id) return null; await this.store.delete('p:' + token); return { id: o.id, token }; }
  place(ws) { const a = this.who(ws); return { ...a.rtc, host: !!a.host, as: a.as, role: a.role, team: a.team }; }
  async seated() {
    const l = this.peers().map(w => this.who(w)), on = new Set(l.map(a => a.rtc.token)), now = Date.now(), seats = await this.store.get('seats') || {}, lost = [];
    for (const p of Object.values(seats)) {
      if (on.has(p.token)) continue;
      // A service that has just restarted gives everyone the same few seconds to come back
      if (!p.off && p.live) { if (now - this.born < AWAY) this.waiting ||= setTimeout(() => this.people(), AWAY + 300); else { lost.push(p.token); continue; } }
      if (p.off ? now - p.off < AWAY : p.live) l.push({ rtc: p, host: p.host, as: p.as, role: p.role, team: p.team });
    }
    if (lost.length) await this.store.put('seats', { ...seats, ...Object.fromEntries(lost.map(k => [k, { ...seats[k], off: 1 }])) });
    return l;
  }
  // Tells everyone who is on the call. Changes that come together are sent once
  people() {
    this.telling ||= setTimeout(async () => {
      this.telling = null;
      const talk = await this.store.get('talk') || { quiet: false, held: [], hidden: [] }, sync = await this.store.get('sync'), who = sync?.who || 'main', quiz = await this.store.get('quiz');
      if (!quiz) return;
      const seated = (await this.seated()).map(a => ({ ...a, ...this.side(a, who, sync?.mt) }));
      const people = seated.filter(a => !a.rtc.tv).map(({ rtc: p, host, as, t, q }) => ({ id: p.id, n: p.n, host: !!host || as === 'main' || (!!as && as === who), qm: !!host || (!!as && as === who), live: p.live ? p.has : '', mic: !!p.mic, cam: !!p.cam && !p.away, g: p.g || 0, t, ...(q ? { q: true } : {}), ...(p.lay ? { lay: true } : {}), ...(p.away || p.off ? { away: true } : {}) }));
      const tvs = Object.fromEntries(seated.filter(a => a.rtc.tv).map(a => [a.rtc.id, a.t]));
      this.tell(w => w.rtc || w.host, { rtc: { people, tvs, talk: { ...talk, team: !!talk.team, visit: talk.visit || '', ready: !!(talk.team || talk.used || quiz.talk?.team) } } });
      await this.part(seated, talk);
    }, 60);
  }
  // The team someone on the call is in, and whether they are the quizmaster whose turn it is
  side({ rtc, host, as, role, team }, who, mt) { return { t: team || (host && mt?.[role || 'main']) || '', q: !rtc.tv && (host ? (role || 'main') === who : !!as && as === who), tv: !!rtc.tv }; }
  // Takes away team voices that people were given and may no longer hear. 'e:' says which each place has
  async part(seated, talk) {
    const by = new Map(seated.map(a => [a.rtc.id, a]));
    await Promise.all(seated.map(async a => {
      const k = 'e:' + a.rtc.token, ears = await this.store.get(k); if (!ears) return;
      const bye = Object.entries(ears).filter(([id, x]) => x.sub !== a.rtc.sub || !by.has(id) || !shares(talk, a, by.get(id))); if (!bye.length) return;
      const now = { ...ears }; for (const [id] of bye) delete now[id]; await this.ears(k, now);
      try { await this.sfu(a.rtc.sub + '/tracks/close', { force: true, tracks: bye.map(([, x]) => ({ mid: x.mid })) }, 'PUT'); }
      catch { const had = await this.store.get(k) || {}, again = bye.filter(([id, x]) => by.has(id) && x.sub === a.rtc.sub && !had[id] && (x.n || 0) < 3); if (again.length) { await this.ears(k, { ...had, ...Object.fromEntries(again.map(([id, x]) => [id, { ...x, n: (x.n || 0) + 1 }])) }); setTimeout(() => this.people(), 1500); } }
    }));
  }
  async ears(k, o) { if (Object.keys(o).length) await this.store.put(k, o); else await this.store.delete(k); }
  // Team talk on or off. Muting everyone waits while it's on
  async teamTalk(t, on) {
    if (on !== !!t.team) { if (on) { t.was = t.quiet; t.quiet = false; t.used = true; } else { t.quiet = !!t.was; delete t.was; } }
    t.team = on; if (!on) t.visit = '';
    await this.store.put('talk', t); this.people();
  }
  async rtc(ws, m) {
    const s = this.store, me = this.who(ws), p = me.rtc, answer = o => { try { ws.send(JSON.stringify({ rtc: { re: m.n, ...o } })); } catch {} };
    const set = o => { const now = this.who(ws).rtc; if (now) this.patch(ws, { rtc: { ...now, ...o } }); return !!now; };
    // When a connection is started again before the last one is ready, only the newest is kept
    const newest = k => { const l = this.newest.get(ws) || {}, n = l[k] = (l[k] || 0) + 1; this.newest.set(ws, l); return () => { if (l[k] !== n) throw new Error('newer'); }; };
    const save = async o => { if (!set(o)) throw new Error('left'); await this.seat(this.place(ws)); };
    try {
      if (m.op === 'talk' && me.host) {
        const t = await s.get('talk') || { quiet: false, held: [], hidden: [] };
        if (typeof m.team === 'boolean' || typeof m.visit === 'string') {
          if (me.role !== ((await s.get('sync'))?.who || 'main')) return answer({ error: 'turn' });
          if (typeof m.team === 'boolean') await this.teamTalk(t, m.team);
          if (typeof m.visit === 'string') { t.visit = t.team && (await s.get('teams') || []).some(x => x.id === m.visit) ? m.visit : ''; await s.put('talk', t); this.people(); }
          if (typeof m.quiet !== 'boolean') return answer({ ok: true });
        }
        // Muting everyone ends team talk
        if (typeof m.quiet === 'boolean') { if (t.team && m.quiet) await this.teamTalk(t, false); t.quiet = m.quiet; }
        for (const k of ['held', 'hidden']) if (typeof m[k] === 'string') { t[k] = t[k].filter(x => x !== m[k]); if (m.on) t[k] = [...t[k], m[k]].slice(-100); }
        await s.put('talk', t);
        await this.people();
        return answer({ ok: true });
      }
      if (m.op === 'join') {
        if (!this.calls() || !(await s.get('quiz'))?.cams) return answer({ error: 'off' });
        // A device that lost its link takes its own place again, with the connections it says still work
        const known = typeof m.token === 'string' && m.token.length === 24, old = known ? this.peers(ws).find(w => this.who(w).rtc.token === m.token) : null;
        if (!old && !p && this.peers().length >= 40) return answer({ error: 'full' });
        const was = old ? this.who(old).rtc : p || (known && ((await s.get('seats'))?.[m.token] || await this.before(m.token))) || null, letters = 'abcdefghijklmnopqrstuvwxyz0123456789';
        const token = was?.token || pick(letters, 24), id = was?.id || pick(letters, 8), pub = !!(m.keep?.pub && was?.pub && was.live), sub = !!(m.keep?.sub && was?.sub);
        // The same place open twice: the page that had it is told, and takes a new one if it's still there
        if (old) { const a = this.who(old); delete a.rtc; old.serializeAttachment(a); try { old.send(JSON.stringify({ rtc: { moved: true } })); } catch {} }
        this.patch(ws, { rtc: { id, token, n: line(m.name, 40) || 'Player', ...(m.tv ? { tv: true } : {}), g: was?.g || 0, mic: pub && !!was.mic, cam: pub && !!was.cam, ...(pub ? { pub: was.pub, has: was.has, lay: was.lay, live: true } : { live: false, has: '' }), ...(sub ? { sub: was.sub } : {}) } });
        await this.seat(this.place(ws));
        if (!sub) await s.delete('e:' + token);
        const t = await s.get('talk'); answer({ ok: true, id, token, pub, sub, ready: !!(t?.team || t?.used || (await s.get('quiz')).talk?.team) }); await this.asked(ws);
        return this.people();
      }
      if (!p) return answer({ error: 'join' });
      if (m.op === 'leave') { const a = this.who(ws); delete a.rtc; ws.serializeAttachment(a); await this.seat({ id: p.id, token: p.token, g: p.g }); await s.delete('e:' + p.token); answer({ ok: true }); return this.people(); }
      if (m.op === 'me') { set({ mic: !!m.mic, cam: !!m.cam, away: !!m.away, ...(line(m.name, 40) ? { n: line(m.name, 40) } : {}) }); answer({ ok: true }); return this.people(); }
      if (m.op === 'live') { await save({ live: !!p.pub, lay: !!m.lay, ...(p.add && p.pub ? { has: p.has + p.add, add: undefined } : {}) }); answer({ ok: true }); return this.people(); }
      if (m.op === 'push') {
        // The team voice joins a connection that is already sending
        if (m.more) {
          const t = (m.tracks || [])[0]; if (!p.pub || !p.live || t?.k !== 't' || p.has.includes('t')) return answer({ error: 'op' });
          const o = await this.sfu(p.pub + '/tracks/new', { sessionDescription: { type: 'offer', sdp: m.sdp }, tracks: [{ location: 'local', mid: String(t.mid), trackName: 't' }] });
          if (o.tracks?.some(t => t.errorCode) || this.who(ws).rtc?.pub !== p.pub) throw new Error('track');
          await save({ add: 't' }); return answer({ sdp: o.sessionDescription.sdp });
        }
        const last = newest('push'), tracks = (m.tracks || []).filter(t => ['a', 'v', 't'].includes(t.k)).slice(0, 3), { sessionId } = await this.sfu('new');
        const o = await this.sfu(sessionId + '/tracks/new', { sessionDescription: { type: 'offer', sdp: m.sdp }, tracks: tracks.map(t => ({ location: 'local', mid: String(t.mid), trackName: t.k })) });
        if (o.tracks?.some(t => t.errorCode)) throw new Error('track');
        last(); await save({ pub: sessionId, has: tracks.map(t => t.k).join(''), live: false, lay: false, add: undefined, g: (this.who(ws).rtc?.g || 0) + 1 });
        answer({ sdp: o.sessionDescription.sdp }); return this.people();
      }
      if (m.op === 'subscribe') { const last = newest('subscribe'), { sessionId } = await this.sfu('new'); last(); await save({ sub: sessionId }); await s.delete('e:' + p.token); return answer({ ok: true }); }
      if (!p.sub) return answer({ error: 'subscribe' });
      if (m.op === 'pull') {
        const sync = await s.get('sync'), who = sync?.who || 'main', talk = await s.get('talk') || {}, side = new Map((await this.seated()).map(a => [a.rtc.id, { ...this.side(a, who, sync?.mt), rtc: a.rtc }])), all = new Map([...side].map(([id, a]) => [id, a.rtc])), my = side.get(p.id) || { t: '', tv: !!p.tv };
        // Team voices only go to people who may hear them. While team talk is on, so do the voices of people who haven't one
        const want = (m.want || []).slice(0, 60).filter(t => { const q = all.get(t.id); return q?.live && q.id !== p.id && q.has.includes(t.k) && (t.k !== 't' || shares(talk, my, side.get(t.id))) && (t.k !== 'a' || !talk.team || q.has.includes('t') || hears(talk, my, side.get(t.id))); });
        if (!want.length) return answer({ tracks: [] });
        const o = await this.sfu(p.sub + '/tracks/new', { tracks: want.map(t => ({ location: 'remote', sessionId: all.get(t.id).pub, trackName: t.k, ...(t.k === 'v' && all.get(t.id).lay ? { simulcast: LAYER(t.rid) } : {}) })) });
        const got = o.tracks || [], same = got.length === want.length;
        const mids = want.map((t, i) => { const x = (same && got[i]) || got.find(x => x.sessionId === all.get(t.id).pub && x.trackName === t.k); return !x || x.errorCode ? null : x.mid; });
        const mine = want.map((t, i) => t.k === 't' && mids[i] !== null && [t.id, { mid: String(mids[i]), sub: p.sub }]).filter(Boolean);
        // Looked at again afterwards, for someone who changed team meanwhile
        if (mine.length) { await s.put('e:' + p.token, { ...await s.get('e:' + p.token), ...Object.fromEntries(mine) }); this.people(); }
        return answer({ sdp: o.sessionDescription?.sdp || null, tracks: want.map((t, i) => ({ id: t.id, k: t.k, g: all.get(t.id).g || 0, mid: mids[i] })) });
      }
      // Which size of picture this device receives
      if (m.op === 'layer') { await this.sfu(p.sub + '/tracks/update', { tracks: (m.mids || []).slice(0, 60).map(x => ({ mid: String(x), simulcast: LAYER(m.rid) })) }, 'PUT'); return answer({ ok: true }); }
      if (m.op === 'answer') { await this.sfu(p.sub + '/renegotiate', { sessionDescription: { type: 'answer', sdp: m.sdp } }, 'PUT'); return answer({ ok: true }); }
      if (m.op === 'close') {
        const k = 'e:' + p.token, had = await s.get(k), mids = new Set((m.mids || []).map(String)); if (had && Object.values(had).some(x => mids.has(x.mid))) await this.ears(k, Object.fromEntries(Object.entries(had).filter(([, x]) => !mids.has(x.mid))));
        await this.sfu(p.sub + '/tracks/close', { force: true, tracks: (m.mids || []).slice(0, 60).map(x => ({ mid: String(x) })) }, 'PUT'); return answer({ ok: true });
      }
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
// Whether an address has looked up more than sixty codes this minute
const looks = new Map();
function often(ip) {
  const m = Math.floor(Date.now() / 60000); if (looks.size > 5000) looks.clear();
  const l = looks.get(ip), n = l?.m === m ? l.n + 1 : 1; looks.set(ip, { m, n }); return n > 60;
}
const CODE = /^[A-Z]{5}$/, PAGE = /^https?:\/\/(cooperking\.github\.io|localhost:\d+)\/[\w\/.-]*$/;
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const quiz = c => env.QUIZ.get(env.QUIZ.idFromName(c)), desk = env.DESK.get(env.DESK.idFromName('desk'));
    const code = (u.searchParams.get('code') || '').toUpperCase(), key = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), ip = home(req.headers.get('cf-connecting-ip') || 'x');
    try {
      let m;
      if ((m = /^\/live\/([A-Z]{5})$/.exec(p) || (p === '/' && /^([A-Z]{5})$/.exec(u.searchParams.get('live') || ''))) && req.headers.get('Upgrade') === 'websocket') {
        // A page can't read why a link was refused, so the reason goes in the closing message
        const shut = why => { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.close(4000, why.slice(0, 100)); return new Response(null, { status: 101, webSocket: client }); };
        try {
          const q = quiz(m[1]), link = pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), headers = new Headers(req.headers); headers.set('x-link', link); headers.set('x-home', ip);
          const r = await q.fetch(new Request(req, { headers })); if (r.status !== 101) return shut(`${r.status} ${await r.text()}`);
          // How far this screen is from the quiz: from it to Cloudflare, as the network measured it, and from there on. The page has no say in it
          const far = async () => { let best = 1e4; for (let i = 0; i < 3; i++) { const t = Date.now(); await q.near(); best = Math.min(best, Date.now() - t); } await q.lag(link, best + (+req.cf?.clientTcpRtt || 0)); };
          ctx?.waitUntil?.(far().catch(() => {})); return r;
        } catch (e) { return shut(String(e.message || e)); }
      }
      if ((m = /^\/m\/([A-Z]{5})\/([a-z0-9]{20})$/.exec(p)) && req.method === 'GET') {
        const h = {}; if (req.headers.get('range')) h.range = req.headers.get('range');
        return quiz(m[1]).fetch('https://quiz/' + m[2], { headers: h });
      }
      // A player's picture, sent to the address the service gave them
      if ((m = /^\/up\/([A-Z]{5})\/([a-z0-9]{20})$/.exec(p)) && (req.method === 'POST' || req.method === 'PUT')) {
        if (+req.headers.get('content-length') > PHOTO_MAX) return json({ error: 'size' }, 413);
        return quiz(m[1]).fetch('https://quiz/up/' + m[2], { method: 'POST', body: req.body, headers: { 'x-token': key || u.searchParams.get('t') || '' } });
      }
      if (p === '/api/signin' && req.method === 'POST') {
        const b = await req.json(), email = mailbox(b.email);
        if (b.invite) { const o = await desk.accept(b.invite); return json(o, o.error ? 403 : 200); }
        // A quizmaster's own link opens without an email. The main quizmaster's doesn't
        if (b.key) { if (!await desk.few('key:' + ip, 60)) return json({ error: 'wait' }, 429); const role = CODE.test(b.quiz) && await quiz(b.quiz).opens(b.key); return role && role !== 'main' ? json(await desk.admit(`link:${b.quiz}:${role}`)) : json({ error: 'email' }, 403); }
        if (!email) return json({ error: 'email' }, 400);
        if (b.code) { const o = await desk.enter(email, b.code); return json(o, o.error ? 403 : 200); }
        const c = await desk.code(email, ip); if (!c) return json({ error: 'wait' }, 429);
        return await mail(env, email, `Your quiz code: ${c}`, `Your code to sign in is ${c}.\n\nType it on the quizmasters’ page within ten minutes.\n\nIf you didn’t ask for this, you can ignore it.`) ? json({ ok: true }) : json({ error: 'mail' }, 502);
      }
      // The signed-in person's quizzes: the ones they made or opened, and the ones they were added to by email
      if (p === '/api/me') {
        const me = await desk.who(key); if (!me) return json({ error: 'in' }, 401);
        if (req.method === 'DELETE') { await desk.leave(key); return json({ ok: true }); }
        if (req.method === 'POST') for (const q of ((await req.json()).add || []).slice(0, 50)) if (CODE.test(q.code) && await quiz(q.code).opens(q.key)) { await desk.keep(me.email, { maker: true, add: { code: q.code, key: String(q.key).toLowerCase() } }); }
        const now = await desk.who(key), out = [], card = (c, ...a) => quiz(c).card(...a).catch(() => 'later');
        const [mine, asked] = await Promise.all([Promise.all(now.quizzes.map(q => card(q.code, q.key))), Promise.all(now.asked.map(a => card(a.code, null, a.id, me.email)))]);
        now.quizzes.forEach((q, i) => { if (mine[i]?.key) out.push({ code: q.code, ...mine[i] }); });
        if (mine.some(c => !c)) await desk.keep(me.email, { only: now.quizzes.filter((q, i) => mine[i]).map(q => q.key) });
        now.asked.forEach((a, i) => { const c = asked[i]; if (c?.key && !out.some(q => q.code === a.code && q.key === c.key)) out.push({ code: a.code, ...c }); });
        return json({ email: me.email.startsWith('link:') ? '' : me.email, name: out.find(q => q.n)?.n || '', maker: now.maker, quizzes: out });
      }
      // Anyone who can make quizzes can invite others to
      if (p === '/api/invite' && req.method === 'POST') {
        const me = await desk.who(key); if (!me?.maker) return json({ error: 'in' }, 403);
        const b = await req.json(), to = mailbox(b.email); if (!PAGE.test(b.page || '')) return json({ error: 'page' }, 400);
        if (!b.email && !await desk.few('links:' + me.email, 40)) return json({ error: 'wait' }, 429);
        if (!b.email) return json({ link: `${b.page}#in=${await desk.invite('link:' + pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), 3)}` });
        if (!to) return json({ error: 'email' }, 400);
        if (!await desk.few('invite:' + me.email, 20)) return json({ error: 'wait' }, 429);
        await desk.keep(to, { maker: true });
        const from = line(b.name, 40) || (me.email.includes('@') ? me.email : 'Someone'), link = `${b.page}#in=${await desk.invite(to, 10)}`;
        return json({ sent: await mail(env, to, `${from} has invited you to make a quiz`, `Hello,\n\n${from} has invited you to make quizzes and run them for your family and friends.\n\nOpen this to start. It signs you in, so there’s no password:\n${link}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`), link });
      }
      if (p === '/api/new' && req.method === 'POST') {
        const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
        const b = JSON.parse(text), me = key ? await desk.who(key) : null, ok = me?.maker ? 'yes' : await desk.allowed(b.password, ip);
        if (ok !== 'yes') return json({ error: ok === 'wait' ? 'wait' : 'password' }, 403);
        if (me && !me.maker) await desk.keep(me.email, { maker: true });
        if (!b.quiz) return json({ ok: true });
        if (typeof b.quiz !== 'object') return json({ error: 'quiz' }, 400);
        for (let i = 0; i < 20; i++) {
          const c = [0, 1, 2, 3, 4].map(n => pick(n % 2 ? 'AEIOU' : 'BDGHKLMNPRTVZ', 1)).join(''), k = await quiz(c).create(b.quiz);
          if (k) { if (me) await desk.keep(me.email, { add: { code: c, key: k } }); await desk.note(c, String(b.quiz.title || '').slice(0, 80)); return json({ code: c, key: k }); }
        }
        return json({ error: 'codes' }, 500);
      }
      if (p === '/api/exists') return often(ip) ? json({ error: 'wait' }, 429) : json({ exists: CODE.test(code) && await quiz(code).exists() });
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
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text), o = await q.people_(b, role), to = role === 'main' && mailbox(b.email);
          if (to && !o.error && (b.op === 'add' || b.op === 'email')) {
            const x = o.masters.find(x => b.op === 'email' ? x.id === b.id : x.email === to && x.n === line(b.n, 30));
            if (x) await desk.keep(to, { ask: { code, id: x.id } });
            // The invitation says who it's from and where to sign in
            if (x && PAGE.test(b.page || '')) o.sent = await desk.few('ask:' + code, 40) && await mail(env, to, `${line(o.quiz.me, 40) || 'Someone'} has asked you to run a round: ${line(o.quiz.title, 80)}`, `Hello ${x.n},\n\n${o.quiz.me || 'The quizmaster'} would like you to write and run a round of ${o.quiz.title}. Nobody else can see your questions.\n\nOpen this to start. It signs you in, so there’s no password:\n${b.page}#in=${await desk.invite(to, 10)}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`);
          }
          return json(o);
        }
        if (req.method === 'GET') return json(await q.read(role));
        if (req.method === 'DELETE' && role !== 'main') return json({ error: 'main' }, 403);
        if (req.method === 'DELETE') { await q.wipe(); await desk.drop(code); return json({ ok: true }); }
        if (req.method === 'PUT') {
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text); if (!b.quiz || !Array.isArray(b.quiz.rounds) || b.quiz.rounds.length > 100 || b.quiz.rounds.some(r => !r || typeof r.id !== 'string' || !Array.isArray(r.q))) return json({ error: 'quiz' }, 400);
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
