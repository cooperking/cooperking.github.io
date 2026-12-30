// Quiz maker: stores each quiz with its pictures and clips, and carries it live from the quizmaster to the players.
import { DurableObject } from 'cloudflare:workers';
import { Any } from './any.js';
import { friends, Purse, Room, videoGB, SAYS, named } from './friends.js';
import { purse_ } from './ask.js';
import { GB } from './month.js';
export { Purse, Room };
import * as Door from './door.js';
import { trying, found } from './tries.js';
import { answers_ } from './hush.js';
import { Self, NEAR, RESCUE } from './self.js';
import * as Rooms from './rooms.js';
import { broke, counted } from './broke.js';
import { mail } from './mail.js';
import { art, fits, keyOf, low, theirs, MOST as REPORTS } from './reports.js';
import { SUM, isSum } from './telly.js';

const OWNER = '689cce617949e78265032dabf67aeb64323a4dfe1c757e1e9a31222239dbc656';
const FIRST = { salt: 'aecd9b84eac3da347295e7a0f20277c3', hash: 'df216d7252dd5ca3e6c6c32b5d5012814a0ae8313e84124e525624cb652d027a' };
const FILMS = 'W1siMDEiLCAiUm9hZCB0byBQZXJkaXRpb24iLCAyMDAyLCAiSW4gdGhlIHJhaW46IOKAnEnigJltIGdsYWQgaXTigJlzIHlvdeKAnSJdLCBbIjAyIiwgIlNhdmluZyBQcml2YXRlIFJ5YW4iLCAxOTk4LCAiVGhlIGxhbmRpbmcgY3JhZnQ6IENhcHRhaW4gTWlsbGVy4oCZcyBzaGFraW5nIGhhbmQiXSwgWyIwMyIsICJNYW5jaGVzdGVyIGJ5IHRoZSBTZWEiLCAyMDE2LCAiUmFuZGkgYW5kIExlZSBpbiB0aGUgc3RyZWV0Il0sIFsiMDQiLCAiTWlzc2lzc2lwcGkgQnVybmluZyIsIDE5ODgsICJBbmRlcnNvbiB0YWtlcyBvdmVyIHRoZSBzaGF2ZSBhdCB0aGUgYmFyYmVy4oCZcyJdLCBbIjA1IiwgIlRvIEtpbGwgYSBNb2NraW5nYmlyZCIsIDE5NjIsICLigJxNaXNzIEplYW4gTG91aXNlLCBzdGFuZCB1cC4gWW91ciBmYXRoZXLigJlzIHBhc3Npbmcu4oCdIl0sIFsiMDYiLCAiVW5mb3JnaXZlbiIsIDE5OTIsICLigJxJdOKAmXMgYSBoZWxsIG9mIGEgdGhpbmcsIGtpbGxpbmcgYSBtYW7igJ0iXSwgWyIwNyIsICJXaXRuZXNzIiwgMTk4NSwgIlRoZSBiYXJuIHJhaXNpbmciXSwgWyIwOCIsICJBIE1hbiBmb3IgQWxsIFNlYXNvbnMiLCAxOTY2LCAi4oCc4oCmYnV0IGZvciBXYWxlcyHigJ0iXSwgWyIwOSIsICJTdGFybWFuIiwgMTk4NCwgIuKAnFJlZCBsaWdodCBzdG9wLCBncmVlbiBsaWdodCBnbywgeWVsbG93IGxpZ2h0IGdvIHZlcnkgZmFzdOKAnSJdLCBbIjEwIiwgIlBsYWNlcyBpbiB0aGUgSGVhcnQiLCAxOTg0LCAiVGhlIGxhc3Qgc2NlbmU6IGNvbW11bmlvbiBpbiBjaHVyY2giXSwgWyIxMSIsICJPZiBHb2RzIGFuZCBNZW4iLCAyMDEwLCAiVGhlIGxhc3Qgc3VwcGVyLCB0byBTd2FuIExha2UiXSwgWyIxMiIsICJUaGUgR29kZmF0aGVyIiwgMTk3MiwgIuKAnEnigJltIGdvaW5nIHRvIG1ha2UgaGltIGFuIG9mZmVyIGhlIGNhbuKAmXQgcmVmdXNlLuKAnSJdLCBbIjEzIiwgIlRoZSBTaGF3c2hhbmsgUmVkZW1wdGlvbiIsIDE5OTQsICJBbmR5IHBsYXlzIE1vemFydCBvdmVyIHRoZSBsb3Vkc3BlYWtlcnMiXSwgWyIxNCIsICJPbmx5IFR3byBDYW4gUGxheSIsIDE5NjIsICJBdCB0aGUgbGlicmFyeSwgd2l0aCBMaXogaW4gdGhlIGZsb3dlcmVkIGhhdCJdLCBbIjE1IiwgIlRoZSBOdW7igJlzIFN0b3J5IiwgMTk1OSwgIkRyIEZvcnR1bmF0aTog4oCcWW914oCZbGwgbmV2ZXIgYmUgdGhlIGtpbmQgb2YgbnVuIHlvdXIgY29udmVudCBleHBlY3Rz4oCdIl0sIFsiMTYiLCAiUHN5Y2hvIiwgMTk2MCwgIlRoZSBzaG93ZXIiXSwgWyIxNyIsICJIZWxsIG9yIEhpZ2ggV2F0ZXIiLCAyMDE2LCAiVGhlIFQtQm9uZSBDYWbDqSB3YWl0cmVzcyJdLCBbIjE4IiwgIlRoZSBHcmVlbiBNaWxlIiwgMTk5OSwgIuKAnEnigJltIHRpcmVkLCBib3Nz4oCdIl0sIFsiMTkiLCAiTm8gQ291bnRyeSBmb3IgT2xkIE1lbiIsIDIwMDcsICJUaGUgY29pbiB0b3NzIl0sIFsiMjAiLCAiR29vZEZlbGxhcyIsIDE5OTAsICJJbnRvIHRoZSBDb3BhY2FiYW5hIHRocm91Z2ggdGhlIGtpdGNoZW4iXSwgWyIyMSIsICJUaGUgUmVtYWlucyBvZiB0aGUgRGF5IiwgMTk5MywgIk1pc3MgS2VudG9uIHRha2VzIHRoZSBib29rIGZyb20gU3RldmVucyJdXQ==';
// Signs out, once, everybody who signed in before a time: address for those who gave one, link for those who came by a link and never did. Each a time in ms, such as Date.UTC(2026, 11, 28), or 0 for nobody. It counts from that time on. A sign-in that doesn't say when it began is from before
const SIGNED_IN_SINCE = { address: Date.UTC(2026, 12 - 1, 27, 12, 12), link: 0 }, ended = (i, now) => { const t = SIGNED_IN_SINCE[String(i.email).includes('@') ? 'address' : 'link']; return t > 0 && now >= t && !(i.from >= t); };
const CHUNK = 1500000, FILE_MAX = 40e6, QUIZ_MAX = 300e6, TEXT_MAX = 600000;
// Limits on what is said and shown during a quiz, in characters or bytes. SHORT: an answer longer than this is stored on its own
const SHORT = 200, LONG = 12000, TEAM_LONG = 2e6, ALL_LONG = 30e6, FIRST_MAX = 700000, FRAME_MAX = 900000;
const PHOTO_MAX = 800000, PHOTOS_EACH = 60, PHOTOS_ALL = 200e6, LIFE = 44 * 36e5, CHATS = 50;
// The most one screen may come to when it has been sent to everyone
const SENT_MAX = 64e6;
// The most a slow link is allowed for, in milliseconds
const LAG_MAX = 250;
// Screens that come by ordinary requests. HOLD: how long a request waits for something to say, STREAM: how long one that stays open lasts, both in ms.
// AWOL: how long a screen may go without a request. BEHIND: characters kept for a screen that isn't fetching them. TAKE: the largest request. QUIET: a quiz nobody has touched for this long lets them go
const HOLD = 18000, STREAM = 100000, BEAT = 8000, AWOL = 30000, BEHIND = 12e6, TAKE = 4e6, QUIET = 3 * 36e5, LATE = 20000;
// Screens kept waiting outside a locked quiz at once, how long one may wait by ordinary requests, and how long one from before pages said who they are is waited for, both in ms
const OUTSIDE = 50, OUTSIDE_FOR = 600000, SILENT = 2500;
const CORS = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE', 'Access-Control-Allow-Headers': 'authorization,content-type',
  'Access-Control-Expose-Headers': 'content-length', 'Access-Control-Max-Age': '86400'
};
// A group's address, how many evenings it keeps, how many questions there are while waiting, and how many names an invitation takes
const GROUP = /^[a-z0-9]{20}$/, EVENINGS = 60, ICE = 5, GUESTS = 150;
// The one answer for a picture that isn't there, one that somebody may not see, and one of a quiz that doesn't exist
const notHere = () => new Response('Not here', { status: 404, headers: { ...CORS, 'cache-control': 'no-store' } });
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
// An address, or the half of one, at the end of what something is counted by
const AT_END = /(?<=^|[: ])(?:[0-9a-f]{0,4}(?::[0-9a-f.]{0,15}){2,3}|(?:\d{1,3}\.){3}\d{1,3})$/i;
const line = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
// Words from a person, without control characters or letters that can't be seen. The joiners inside emoji and some alphabets stay
const said = (t, n) => { const x = line(String(t || '').replace(/[\u115f\u1160\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' '), n); return /[^\s\u200c\u200d\ufe0f]/.test(x) ? x : ''; };
const tidy = p => String(p || '').trim().toLowerCase().replace(/[\s-]+/g, '-');

// Emails cost nothing up to 3,000 a month. month: how many go in any 31 days at the most, and what the owner gets isn't among them. In any twenty-four hours there go this many invitations in all, from one sender and to one address
// Codes to sign in: so many to an address that the Desk knows, and to one that it doesn't so many in all and from one home. From one home so many of both, and with everything together (day) none goes any more
const LETTERS = { all: 30, from: 10, to: 3, known: 10, new: 20, newHome: 5, home: 40, day: 80, month: 2800 };
// Words that somebody typed, for an email: on one line, and nothing in them that a mail program makes a link of
const typed = (t, n) => line(String(t || '').replace(/https?:\/*|www\./gi, '').replace(/([.@])(?=\p{L}{2})/gu, '$1 '), n);
// ---- One for everything: the password for making quizzes, and the list of quizzes
export class Desk extends DurableObject {
  // Tries are counted by address, and an address is kept only as a sum, made with letters that the Desk has for itself ('salt'). The sum is made before anything is read, so that nothing comes between reading a count and writing it
  async sum(ip) { this.salt ||= this.salted().catch(e => { this.salt = null; throw e; }); return (await sha(await this.salt + home(ip))).slice(0, 16); }
  // Looks once each time the Desk wakes, as a version that counts by the address itself may have been here in between. One that has both counts goes on with the two together
  async salted() {
    const s = this.ctx.storage, had = await s.get('salt'), salt = had || pick('abcdefghijklmnopqrstuvwxyz0123456789', 32), now = Date.now(), hour = Math.floor(now / 36e5), to = new Map(had ? [] : [['salt', salt]]), gone = [];
    for (const [prefix, on] of [['try:', v => now - v.at < 600000], ['n:', v => v.hour === hour]]) for (const [k, v] of await s.list({ prefix })) {
      const ip = AT_END.exec(k)?.[0]; if (!ip) continue; gone.push(k); if (!on(v)) continue;
      const t = k.slice(0, -ip.length) + (await sha(salt + ip)).slice(0, 16), was = await s.get(t); to.set(t, was && on(was) ? { ...v, ...(v.at ? { at: Math.max(v.at, was.at) } : {}), n: v.n + was.n } : v);
    }
    const l = [...to]; for (let i = 0; i < l.length; i += 100) await s.put(Object.fromEntries(l.slice(i, i + 100))); for (let i = 0; i < gone.length; i += 100) await s.delete(gone.slice(i, i + 100)); return salt;
  }
  async allowed(password, ip) {
    const now = Date.now(), k = 'try:' + await this.sum(ip), t = await this.ctx.storage.get(k), tries = t && now - t.at < 600000 ? t : { at: now, n: 0 };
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
    for (const [prefix, old] of [['try:', v => now - v.at > 600000], ['n:', v => v.hour < hour], ['mail:', v => v.until < now], ['in:', v => v.until < now || ended(v, now)], ['inv:', v => v.until < now || v.left < 1], ['ours:', v => v.until < now]]) {
      const gone = [];
      for (const [k, v] of await s.list({ prefix })) if (old(v)) gone.push(k); else { more = true; live.add(v.email || v.who); }
      for (let i = 0; i < gone.length; i += 100) await s.delete(gone.slice(i, i + 100));
    }
    { const l = await s.get('letters'), on = (l || []).filter(x => Math.abs(now - x.at) < 864e5); if (on.length) { more = true; if (on.length < l.length) await s.put('letters', on); } else if (l) await s.delete('letters'); if (await s.get('sent')) { const l = await this.sent(); if (Object.keys(l).length) { more = true; await s.put('sent', l); } else await s.delete('sent'); } }
    // Someone who came by an invitation link and whose sign-in has run out can't be reached again. A quizmaster's own link ('link:CODE:id') still opens theirs
    const lost = [...(await s.list({ prefix: 'user:link:' })).keys()].filter(k => k.split(':').length === 3 && !live.has(k.slice(5)));
    for (let i = 0; i < lost.length; i += 100) await s.delete(lost.slice(i, i + 100));
    if (await this.years()) more = true; if (await this.unused()) more = true;
    if (more) await this.later();
  }
  // An address goes a year after it was last used: signed in with, used on a device that is signed in, or written down by somebody who invites it. seen: when that was, to the day. One from before there was this begins its year now.
  // With it goes its list of quizzes, its sign-ins, and the address where it is asked to write a round. The quizzes stay, and open by their links, its own link for such a round too, and have cameras as before: the owner's yes stays with the number made up for that person. A hundred at a time. Gives whether there are any addresses left
  async unused() {
    const s = this.ctx.storage, now = Date.now(), l = [...await s.list({ prefix: 'user:' })].filter(([k]) => k.includes('@')), fresh = l.filter(([, u]) => !u.seen); for (let i = 0; i < fresh.length; i += 100) await s.put(Object.fromEntries(fresh.slice(i, i + 100).map(([k, u]) => [k, { ...u, seen: now }])));
    // Nothing goes at the first look here either: over is when that was
    for (const [k, u] of l.filter(([, u]) => u.seen && now - u.seen > YEAR).slice(0, 100)) try {
      if (!u.over || now < u.over) { await s.put(k, { ...u, over: now }); continue; } if (now - u.over < 8e7) continue; await this.gone(k.slice(5));
    } catch (e) { console.error(e); } return l.length > 0;
  }
  // Takes away everything that is kept under an address. The quizzes that asked it to write a round come first, and then what it has asked the owner for (makers.js): when one of them can't be reached nothing has gone from here, and it can be done again
  async gone(who) {
    const s = this.ctx.storage, u = await s.get('user:' + who); for (const a of u?.asked || []) await this.env.QUIZ.get(this.env.QUIZ.idFromName(a.code)).noAddress(a.id, who); if (u?.no) await purse_(this.env).goneFor(u.no);
    const l = ['user:' + who, 'mail:' + who, 'ours:' + who]; for (const prefix of ['in:', 'inv:']) for (const [x, v] of await s.list({ prefix })) if ((v.email || v.who) === who) l.push(x);
    for (const x of (await s.list({ prefix: 'n:' })).keys()) if ((x.slice(2).replace(/^(links|invite|may):/, '') + ' ').startsWith(who + ' ')) l.push(x); for (let i = 0; i < l.length; i += 100) await s.delete(l.slice(i, i + 100));
  }
  // For the owner, when somebody asks what there is about them, or that it goes: what is kept under their address. go: it goes now. Who has asked is written down nowhere
  async about(who, go) {
    const s = this.ctx.storage, u = await s.get('user:' + who), named = async l => Promise.all([...new Set((l || []).map(q => q.code))].map(async code => ({ code, title: (await s.get('quiz:' + code))?.title || '' }))), n = async prefix => [...(await s.list({ prefix })).values()].filter(v => (v.email || v.who) === who).length;
    const o = { there: !!u, since: u?.at || 0, seen: u?.seen || 0, quizzes: await named(u?.quizzes), asked: await named(u?.asked), devices: await n('in:'), invitations: await n('inv:') }; if (go) await this.gone(who); return { ...o, ...(go ? { gone: true } : {}) };
  }
  // Notes that an address is used, once a day
  async seen(email) { const k = 'user:' + email, u = email.includes('@') && await this.ctx.storage.get(k); if (u && Date.now() - (u.seen || 0) > 864e5) await this.ctx.storage.put(k, { ...u, seen: Date.now(), over: undefined }); }
  // Quizzes that nobody opens any more have to hear once that they go by the year (Quiz, begins()). y: it has. Sixty at a time, and the rest a minute later. Gives whether there are more
  async years() {
    const s = this.ctx.storage, todo = [...await s.list({ prefix: 'quiz:' })].filter(([, q]) => !q.y), done = {}; if (!todo.length) return false;
    await Promise.all(todo.slice(0, 60).map(async ([k, q]) => { try { await this.env.QUIZ.get(this.env.QUIZ.idFromName(q.code)).begins(); done[k] = 1; } catch (e) { console.error(e); } }));
    // Each entry is read again, as its quiz may have been renamed or deleted meanwhile
    if (Object.keys(done).length) { const now = await s.get(Object.keys(done)); if (now.size) await s.put(Object.fromEntries([...now].map(([k, q]) => [k, { ...q, y: 1 }]))); }
    if (todo.length > 60 && Object.keys(done).length) await s.setAlarm(Date.now() + 60000); return todo.length > Object.keys(done).length;
  }
  async setPassword(password) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await this.ctx.storage.put('password', { salt, hash: await stretch(tidy(password), salt) });
  }
  // ---- People who sign in with their email. Codes last ten minutes; a sign-in lasts until it hasn't been used on that device for half a year
  async code(email, ip) {
    const s = this.ctx.storage, now = Date.now(), hour = Math.floor(now / 36e5), l = [], from = await this.sum(ip), code = pick('0123456789', 6), h = await sha(email + ':' + code), t = await this.mark('to ' + email), { day, known, no } = await this.today(email, from, t); if (no) return null;
    for (const [k, most] of [['n:' + email + ' ' + from, 5], ['n:' + email, 10], ['n:' + from, 30], ['n:all', 60]]) {
      const c = await s.get(k), n = c?.hour === hour ? c.n : 0; if (n >= most) return null;
      l.push([k, { hour, n: n + 1 }]);
    }
    const k = 'mail:' + email, m = await s.get(k);
    // An earlier code still works until its own ten minutes are up
    const codes = [{ h, until: now + 600000 }, ...this.codes(m).filter(c => c.until > now)].slice(0, 3);
    await s.put({ ...Object.fromEntries(l), letters: [...day, { at: now, f: [from], t, c: known ? 1 : 2 }], [k]: { codes, until: now + 600000, tries: 0 } }); await this.later();
    return code;
  }
  // What has gone in the last day, whether the Desk knows this address, and why it can't have another code: {at: when it can, home: it is this home that has had too many}
  async today(email, from, t) {
    const s = this.ctx.storage, known = !!await s.get('user:' + email), now = Date.now(), day = (await s.get('letters') || []).filter(x => Math.abs(now - x.at) < 864e5), codes = day.filter(x => x.c), new_ = codes.filter(x => x.c === 2), here = l => l.filter(x => x.f.includes(from));
    if (await this.full()) return { day, known, no: { at: (Math.floor(now / 864e5) + 1) * 864e5 } };
    for (const [l, most, home] of [[day, LETTERS.day], [here(codes), LETTERS.home, true], ...(known ? [[codes.filter(x => x.t === t), LETTERS.known]] : [[here(new_), LETTERS.newHome, true], [new_, LETTERS.new]])]) if (l.length >= most) return { day, known, no: { at: l[l.length - most].at + 864e5, ...(home ? { home } : {}) } };
    return { day, known };
  }
  async mark(t) { await this.sum(''); return (await sha(await this.salt + t)).slice(0, 16); }
  // The codes sent to an address. One stored on its own is a list of one
  codes(m) { return m?.codes || (m?.h ? [{ h: m.h, until: m.until }] : []); }
  async few(k, most) {
    { const ip = AT_END.exec(k)?.[0]; if (ip) k = k.slice(0, -ip.length) + await this.sum(ip); }
    const s = this.ctx.storage, hour = Math.floor(Date.now() / 36e5), c = await s.get('n:' + k), n = c?.hour === hour ? c.n : 0;
    if (n >= most) return false; await s.put('n:' + k, { hour, n: n + 1 }); await this.later(); return true;
  }
  // Whether one more invitation may go by email now, and counts it. from: who sends it, by their address, their quiz and their home. to: where it goes. A code to sign in is an email as well, and there are only so many in a day (LETTERS). Who and where is kept for that day, as sums
  async letter(from, to) {
    const f = await Promise.all(from.map(t => this.mark(t))), t = await this.mark('to ' + to);
    const s = this.ctx.storage, now = Date.now(), day = (await s.get('letters') || []).filter(x => Math.abs(now - x.at) < 864e5), l = day.filter(x => !x.c);
    if (await this.full() || day.length >= LETTERS.day || l.length >= LETTERS.all || l.filter(x => x.t === t).length >= LETTERS.to || f.some(k => l.filter(x => x.f.includes(k)).length >= LETTERS.from)) return false;
    await s.put('letters', [...day, { at: now, f, t }]); await this.later(); return true;
  }
  // How many emails have gone on each of the last 32 days, {date: how many}: with today and the 31 days before it, every 31 days in a row are in it whole
  async sent() { const from = new Date(Date.now() - 31 * 864e5).toISOString().slice(0, 10); return Object.fromEntries(Object.entries(await this.ctx.storage.get('sent') || {}).filter(([d]) => d >= from)); }
  async full(l) { return Object.values(l || await this.sent()).reduce((a, n) => a + n, 0) >= LETTERS.month; }
  // One is about to go. It is counted first, whether it gets through or not, and gives false when there have been as many as there may be. What the owner gets isn't asked here
  async goes() { const l = await this.sent(), d = new Date(Date.now()).toISOString().slice(0, 10); if (await this.full(l)) return false; await this.ctx.storage.put('sent', { ...l, [d]: (l[d] || 0) + 1 }); await this.later(); return true; }
  // How one went. 'went' is {n: how many have failed since the last that got through, from: when the first of those did, by}, or nothing while they do. mail.js says which failures come here
  // to: the address that this may have been about. It counts only for one that is signed in somewhere, which takes an email that came, and once a day for each (by: {a sum in place of the address: which day}). So nobody can make it look as if none went with addresses that they have made up, nor in a day with one of their own that they have closed
  async went(ok, to) {
    const s = this.ctx.storage, t = to && await this.mark('to ' + to), day = Math.floor(Date.now() / 864e5); if (to && ![...(await s.list({ prefix: 'in:' })).values()].some(v => v.email === to)) return;
    const was = await s.get('went'); if (ok) return void (was && await s.delete('went')); const by = Object.fromEntries(Object.entries(was?.by || {}).filter(([, d]) => d === day)); if (t && by[t]) return; if (t) by[t] = day;
    await s.put('went', { n: (was?.n || 0) + 1, from: was?.from || Date.now(), ...(Object.keys(by).length ? { by } : {}) });
  }
  // Whether emails go: not when the last three have failed, or when two have and none has gone for a day. since: when that began, in ms, or 0
  async well() { const w = await this.ctx.storage.get('went'), bad = !!w && (w.n > 2 || w.n > 1 && Date.now() - w.from >= 864e5); return { mail: !bad, since: bad ? w.from : 0 }; }
  async enter(email, code) {
    const s = this.ctx.storage, k = 'mail:' + email, h = await sha(email + ':' + String(code).replace(/\D/g, '')), m = await s.get(k), now = Date.now();
    if (!m || m.until < now || m.tries >= 5) return { error: 'old' };
    if (!this.codes(m).some(c => c.h === h && c.until > now)) { await s.put(k, { ...m, tries: m.tries + 1 }); return { error: 'code' }; }
    await s.delete(k);
    return this.admit(email);
  }
  // who: an email address, or 'link:…' for someone who came by a link and hasn't given one
  // own: the quiz that a quizmaster's own link is for, with its key
  // first: the first device that opened a link to pass on (join())
  async admit(who, own, first) {
    const token = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('in:' + await sha(token), { email: who, from: Date.now(), until: Date.now() + 180 * 864e5, ...(own ? { own } : {}), ...(first ? { first } : {}) }); await this.seen(who); await this.later();
    return { token };
  }
  // An invitation signs in whoever opens it, on a few devices, for thirty days. v: 2 for one that is sent to its address and shown to nobody else. One for an address without it isn't taken
  async invite(who, left, v) {
    const t = pick('abcdefghijklmnopqrstuvwxyz0123456789', 40);
    await this.ctx.storage.put('inv:' + await sha(t), { who, left, until: Date.now() + 30 * 864e5, ...(v ? { v } : {}) }); await this.later();
    return t;
  }
  async accept(t) {
    const s = this.ctx.storage, k = 'inv:' + await sha(String(t)), i = await s.get(k);
    if (!i || i.until < Date.now() || i.left < 1 || i.who.includes('@') && i.v !== 2) return { error: 'old' };
    await s.put(k, { ...i, left: i.left - 1 }); await this.keep(i.who, { maker: true });
    return this.admit(i.who, null, !i.who.includes('@') && i.left === 3);
  }
  // When an address can have another code, in ms, and whether the last one it was sent still works. day: it has had all there are for a day, and home: from this home
  async pause(email, ip) { const { no } = await this.today(email, await this.sum(ip || ''), await this.mark('to ' + email)), m = await this.ctx.storage.get('mail:' + email), now = Date.now(); return { at: (Math.floor(now / 36e5) + 1) * 36e5, ...(no ? { day: true, ...no } : {}), ...(m && m.tries < 5 && this.codes(m).some(c => c.until > now + 20000) ? { live: true } : {}) }; }
  async who(token) {
    const s = this.ctx.storage, k = 'in:' + await sha(String(token || '')), i = await s.get(k), now = Date.now();
    if (!i) return null; if (i.until < now || ended(i, now)) { await s.delete(k); return null; }
    // Half a year from the last time it was used, written down once in a while
    if (i.until < now + 150 * 864e5) await s.put(k, { ...i, until: now + 180 * 864e5 });
    await this.seen(i.email); if (!this.linked(i.email)) await this.chosen(i.email); return { email: i.email, maker: false, quizzes: [], asked: [], ...await s.get('user:' + i.email) };
  }
  // Somebody whom the owner has invited. who: how they sign in, by an address, by an invitation link or by a quizmaster's own link ('link:CODE:id', with its key). on: false takes it back. For thirty days, as an invitation. Gives whether the owner has said no to them before, which stays
  async choose(who, key, on = true) {
    const s = this.ctx.storage, k = 'ours:' + who; if (!on) return void await s.delete(k); await s.put(k, { until: Date.now() + 30 * 864e5, ...(key ? { h: await sha('quiz:' + key) } : {}) }); await this.later();
    const u = await s.get('user:' + who); return !!u?.no && purse_(this.env).barred(u.no);
  }
  // They are here, and have the owner's yes (makers.js) from now on. from: the quizmaster's own link that this person came by, where it differs, and its key. It is used up by the first, so one invitation gives one person the yes, wherever its link ends up. When the purse can't be had it is for the next time
  async chosen(who, from = who, key) {
    const s = this.ctx.storage, k = 'ours:' + from, o = await s.get(k); if (!o || o.h && o.h !== await sha('quiz:' + key)) return; await s.delete(k);
    if (o.until > Date.now()) try { await purse_(this.env).give(await this.numberOf(who, true)); } catch { await s.put(k, o); }
  }
  // Somebody who came by a link has signed in with an address, on the same device. token: the new sign-in. was: the one the device had. They are the same person, so what belongs to the one goes to the other
  // Only for the device that opened the link first, and once: the link opens nowhere after that. To an address that is new here goes the number, and with it the yes or the no, the quizzes and the room for files. One that has been here keeps its own number, and gets the yes, but not over a no. Other devices that had opened the link still open its quizzes, and have no yes for new ones, unless quizzes were made under the number that stays
  async join(token, was) {
    const s = this.ctx.storage, k = 'in:' + await sha(String(was)), a = await s.get('in:' + await sha(String(token))), b = await s.get(k); if (!a?.email.includes('@') || !b || b.email.includes('@') || b.until < Date.now()) return;
    if (this.linked(b.email)) { await s.delete(k); return this.chosen(a.email, b.email, b.own?.key); } if (!b.first) return; await this.chosen(b.email);
    // From here on nothing else is asked until all of it is written, so that it can't be done twice
    const from = 'user:' + b.email, to = 'user:' + a.email, u = await s.get(from); if (!u || !await s.get(k)) return; const v = await s.get(to) || { quizzes: [], asked: [], at: Date.now() }, had = !!v.no || v.quizzes.length > 0, { no, ...rest } = u;
    await s.delete([k, ...[...await s.list({ prefix: 'inv:' })].filter(([, x]) => x.who === b.email).map(([k]) => k)]); if (!had || !u.quizzes.length) await s.put(from, rest);
    await s.put(to, { ...v, maker: true, quizzes: [...v.quizzes, ...u.quizzes.filter(q => !v.quizzes.some(x => x.code === q.code && x.key === q.key))].slice(0, 200), ...(v.made || u.made ? { made: Math.min(v.made || Infinity, u.made || Infinity) } : {}), seen: Date.now(), ...(had || !no ? {} : { no }) });
    if (had && no) await purse_(this.env).pass(no, await this.numberOf(a.email));
  }
  async leave(token) { await this.ctx.storage.delete('in:' + await sha(String(token || ''))); }
  async keep(email, change) {
    // at: since when somebody has been here. One from before that was noted has none
    const k = 'user:' + email, was = await this.ctx.storage.get(k), u = { maker: false, quizzes: [], asked: [], ...(was || { at: Date.now() }) };
    // made: when they made their first quiz
    if (change.maker) u.maker = true; if (change.made) u.made ||= Date.now();
    // s: the quiz came to this list by its link, or was made here, and not before there were numbers for makers
    if (change.add) { const same = q => q.code === change.add.code && q.key === change.add.key; u.quizzes = [u.quizzes.find(same) || { ...change.add, s: 1 }, ...u.quizzes.filter(q => !same(q))].slice(0, 200); }
    if (change.only) u.quizzes = u.quizzes.filter(q => change.only.includes(q.key));
    if (change.ask) { u.maker = true; u.asked = [change.ask, ...u.asked.filter(a => a.code !== change.ask.code || a.id !== change.ask.id)].slice(0, 200); }
    if (email.includes('@')) { u.seen = Date.now(); delete u.over; } await this.ctx.storage.put(k, u); await this.later();
  }
  // Puts quizzes in the list of whoever has this sign-in: [{code, key, role: whose key it is}]. A quizmaster's own link ('link:CODE:id') signs in for that quiz alone, so with any other key among them the sign-in becomes a person of its own
  async adds(token, l) {
    const s = this.ctx.storage, k = 'in:' + await sha(String(token || '')), i = await s.get(k); if (!i) return; const m = this.linked(i.email);
    if (m && !l.every(q => q.code === m.code && q.role === m.role)) i.email = await this.person(token);
    for (const q of l) await this.keep(i.email, { maker: true, add: { code: q.code, key: q.key }, made: q.made });
  }
  // A number for a person, made up when it is first asked for. all: also for one of whom nothing is stored yet
  async numberOf(email, all) { const k = 'user:' + email, u = await this.ctx.storage.get(k) || (all ? { maker: false, quizzes: [], asked: [], at: Date.now() } : null); if (!u) return ''; if (!u.no) { u.no = pick('abcdefghijklmnopqrstuvwxyz0123456789', 12); await this.ctx.storage.put(k, u); } return u.no; }
  // Who has this sign-in, as a person of its own: one by a quizmaster's own link becomes that here, with the quiz of the link and nothing else that is stored under it
  async person(token) {
    const s = this.ctx.storage, k = 'in:' + await sha(String(token || '')), i = await s.get(k), was = i?.email; if (!i) return ''; if (!this.linked(was)) return was;
    i.email = 'link:' + pick('abcdefghijklmnopqrstuvwxyz0123456789', 12); i.first = true; await s.put({ [k]: i, ['user:' + i.email]: { maker: true, quizzes: i.own ? [i.own] : [], asked: [], at: Date.now() } }); await this.later(); await this.chosen(i.email, was, i.own?.key); return i.email;
  }
  // The quiz and the quizmaster that a sign-in by such a link is for
  linked(who) { const m = /^link:([A-Z]{5}):(.+)$/.exec(who || ''); return m && { code: m[1], role: m[2] }; }
  // Everybody for the owner's page: {no, email, since, quizzes: how many, last: when the last one was made or renamed}. Quizzes are theirs that they made while signed in, and those from before there were numbers that they have had in their list since then. An address that has only been invited has none. A sign-in by a quizmaster's own link is nobody in particular
  async folk() {
    const s = this.ctx.storage, notes = await s.list({ prefix: 'quiz:' }), made = new Map(), out = []; for (const n of notes.values()) if (n.by) made.set(n.by, [...(made.get(n.by) || []), n]);
    for (const [k, u] of await s.list({ prefix: 'user:' })) {
      const who = k.slice(5); if (this.linked(who)) continue; const old = new Set(u.quizzes.filter(q => !q.s).map(q => q.code)), l = [...(made.get(u.no) || []), ...[...old].map(c => notes.get('quiz:' + c)).filter(n => n && !n.by)], first = Math.min(...l.map(n => n.from || n.at));
      out.push({ no: u.no || (u.quizzes.length ? await this.numberOf(who) : ''), email: who.includes('@') ? who : '', since: u.at || (l.length ? first : 0), quizzes: l.length, last: l.length ? Math.max(...l.map(n => n.at)) : 0 });
    }
    return out;
  }
  // The numbers of everybody who has a quiz in their list, or, since then, of those who made their first after it
  async makers(since) { const l = []; for (const [k, u] of await this.ctx.storage.list({ prefix: 'user:' })) if (u.quizzes.length && (!since || u.made >= since) && !this.linked(k.slice(5))) l.push(await this.numberOf(k.slice(5))); return l; }
  // by: the number of whoever made it. from: when it was made
  async note(code, title, by) { const k = 'quiz:' + code, was = await this.ctx.storage.get(k), now = Date.now(); await this.ctx.storage.put(k, { ...(was?.y ? { y: 1 } : {}), code, title, at: now, from: was ? was.from || was.at : now, ...(by || was?.by ? { by: by || was.by } : {}) }); }
  async drop(code) { await this.ctx.storage.delete('quiz:' + code); }
  async all() { return [...(await this.ctx.storage.list({ prefix: 'quiz:' })).values()].sort((a, b) => b.at - a.at); }
}

// ---- Rounds that belong to different quizmasters. 'main' is the one who made the quiz
const media = q => q && q.m && ['pic', 'sound', 'video', 'film'].includes(q.m.k), full = q => !!(q && ((q.t || '').trim() || (q.a || '').trim() || media(q)));
const owner = r => r?.by || 'main';
// Whether a quiz is set up without typed messages, or is for children, where there are none
const mute = q => q?.chat === false || !!q?.young;
// How a quiz is run: 0 by hand, 1 by itself from the page of whoever's turn it is, 2 by itself from here, as long as it is between its start and its last screen
// What is worked out from the answers and marks. Whoever sends it says which ones it had
const COUNTED = new Set(['pts', 'left', 'hits', 'wit', 'done']);
// Whether a change to the shared state is a quiz beginning: a place in it other than the page before the first question and the last one
const begins = o => Array.isArray(o?.[0]) && o[0][0] === 'pos' && !!o[1] && !['hold', 'board'].includes(o[1]);
const byItself = y => !y?.auto?.on ? 0 : y.auto.self && y.pos && (y.brk || !['hold', 'board'].includes(y.pos)) ? 2 : 1;
// Whether a round belongs to a quizmaster. '*' is the service itself, when it runs the quiz
const holds = (role, r) => role === '*' || owner(r) === role;
// The round a round id belongs to: 'b-' its bonus question, 'v-' votes, 's-' stakes
const base = id => String(id).replace(/^[fvs]-/, '').replace(/^b-/, '');
// The kinds of question where a team that is up works on something, on one device at a time
const PENS = new Set(['sketch', 'describe']);
const EXTRA = /^([fvs]-|joker$)/;
// A short mark for an answer, so that an old drawing can be recognised without being kept
function mark(t) {
  if (t.length <= SHORT) return t;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return `#${t.length}.${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}
// The parts of a PNG and of a WebP that make the picture. Everything else in the file is a note of some kind
const PARTS = { png: new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'cHRM', 'gAMA', 'iCCP', 'sBIT', 'sRGB', 'cICP', 'bKGD', 'pHYs', 'acTL', 'fcTL', 'fdAT']), webp: new Set(['VP8X', 'VP8 ', 'VP8L', 'ALPH', 'ANIM', 'ANMF', 'ICCP']) };
// Puts pieces of a file together
const joined = l => { const out = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of l) { out.set(x, at); at += x.length; } return out; };
// The file with those parts alone and nothing after its end, or null when it isn't whole. v and text read from it, as in photo()
function plainPng(b, v, text) {
  const keep = [b.subarray(0, 8)]; let i = 8, drawn = false;
  while (i + 12 <= b.length) { const n = v.getUint32(i), k = text(i + 4, 4), end = i + 12 + n; if (end > b.length) return null; if (PARTS.png.has(k)) keep.push(b.subarray(i, end)); if (k === 'IDAT') drawn = true; if (k === 'IEND') return drawn ? joined(keep) : null; i = end; }
  return null;
}
function plainWebp(b, v, text) {
  const keep = [], all = Math.min(b.length, 8 + v.getUint32(4, true)); let i = 12, drawn = false;
  while (i + 8 <= all) {
    const n = v.getUint32(i + 4, true), k = text(i, 4), end = i + 8 + n; if (end > all) return null; if (['VP8 ', 'VP8L', 'ANMF'].includes(k)) drawn = true;
    // The first part says which others there are. Two of its marks are for notes
    if (PARTS.webp.has(k)) { const x = b.slice(i, end); if (k === 'VP8X') x[8] &= ~12; keep.push(x); if (n % 2) keep.push(new Uint8Array(1)); } i = end + n % 2;
  }
  if (!drawn) return null; const out = joined([b.subarray(0, 12), ...keep]); new DataView(out.buffer).setUint32(4, out.length - 8, true); return out;
}
// Looks inside a small picture: its type, whether its size is sensible, and the picture without what a camera adds, such as where it was taken
function photo(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), text = (i, n) => String.fromCharCode(...b.subarray(i, i + n)), fine = (type, w, h, bytes = b) => w > 0 && h > 0 && w <= 4096 && h <= 4096 ? { type, bytes } : null;
  try {
    if (v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a && text(12, 4) === 'IHDR') { const bytes = plainPng(b, v, text); return bytes && fine('image/png', v.getUint32(16), v.getUint32(20), bytes); }
    if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
      const k = text(12, 4), n = i => v.getUint16(i, true), bytes = plainWebp(b, v, text); if (!bytes) return null;
      if (k === 'VP8 ') return fine('image/webp', n(26) & 16383, n(28) & 16383, bytes);
      if (k === 'VP8L') { const x = v.getUint32(21, true); return fine('image/webp', (x & 16383) + 1, (x >> 14 & 16383) + 1, bytes); }
      if (k === 'VP8X') return fine('image/webp', (v.getUint32(24, true) & 0xffffff) + 1, (v.getUint32(26, true) >>> 8) + 1, bytes);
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
    return fine('image/jpeg', w, h, joined(keep));
  } catch { return null; }
}
// Whether one person hears another during team talk. t: their team. q: they are the quizmaster whose turn it is. visit: the team that quizmaster is with
const hears = (talk, l, s) => s.q ? !!l.q || !talk.visit || l.t === talk.visit : l.tv && !l.t ? false : l.q && talk.visit ? s.t === talk.visit : s.t === l.t;
// Whether one person may be given another's team voice. The quizmaster's carries only while they are with a team, and in a children's quiz nobody's does
const shares = (talk, l, s) => !talk.one && (!s.q || !!talk.visit) && hears(talk, l, s);
// Of the teams that pressed, the one that was quickest once each link's delay is taken off
const quickest = l => [...l].sort((a, b) => a.at - a.lag - (b.at - b.lag))[0];
// What everyone else sees of a round: its name, look and rules, and how many questions of which kinds. z: its quiz
function veil(r, z) {
  const blank = q => ({ t: '', a: '', n: '', p: +q.p || 1, hid: true, ...(+q.secs ? { secs: +q.secs } : {}), ...(q.y ? { y: String(q.y).slice(0, 20) } : {}) }), l = (r.q || []).filter(full);
  return { id: r.id, name: r.name, c: r.c, art: r.art, by: r.by, was: r.was, late: !!r.late, ...(r.open ? { open: r.open } : {}), hid: true, ...(r.rules ? { rules: r.rules } : {}), ask: '', show: r.show === 'each' || l.some(media) || (z?.how !== undefined && z.answers === 'phones' && l.some(q => Array.isArray(q.o) && q.o.length)) ? 'each' : 'theme', eg: (r.eg || []).filter(full).map(blank), q: l.map(blank), bonus: full(r.bonus) ? blank(r.bonus) : null };
}
// A round that is being played, as it is saved: the questions already asked stay where they are, so answers and marks still belong to them. One that has been taken out comes back. n: how many did
function steady(old, r, k) {
  const was = (old.q || []).filter(full), asked = was.slice(0, k), now = (r.q || []).filter(full), text = now.map(q => JSON.stringify(q)), used = new Set(), at = asked.map(() => -1), later = new Set(was.slice(k).map(q => JSON.stringify(q)));
  if (!asked.length) return { r, n: 0 };
  const take = (i, j) => { at[i] = j; used.add(j); };
  asked.forEach((q, i) => { const t = JSON.stringify(q), j = text[i] === t && !used.has(i) ? i : text.findIndex((x, j) => x === t && !used.has(j)); if (j >= 0) take(i, j); });
  asked.forEach((q, i) => { if (at[i] >= 0) return; const j = now.findIndex((x, j) => !used.has(j) && !later.has(text[j]) && ((q.t && x.t === q.t) || (q.a && x.a === q.a && !x.y === !q.y))); if (j >= 0) take(i, j); });
  asked.forEach((q, i) => { if (at[i] < 0 && i < now.length && !used.has(i) && !later.has(text[i])) take(i, i); });
  const n = at.filter(j => j < 0).length; if (!n && at.every((j, i) => j === i)) return { r, n };
  return { r: { ...r, q: [...asked.map((q, i) => at[i] < 0 ? q : now[at[i]]), ...now.filter((_, j) => !used.has(j)), ...(r.q || []).filter(q => !full(q))] }, n };
}
// Whether a quiz has an invitation before the day, and something to do while waiting: unless it has been turned off, or the quiz is from before there was one
const waits = z => z.wait === undefined ? z.how !== undefined : z.wait === true;
// Whether a round can't be kept: its id goes into addresses and pages as it is
const bent = r => !r || typeof r.id !== 'string' || !/^[\w-]{1,40}$/.test(r.id) || !Array.isArray(r.q);
const seenBy = (quiz, role, told = () => false) => ({ ...quiz, rounds: (quiz.rounds || []).map(r => { const t = owner(r) === role || told(r); return t === 'most' ? { ...r, bonus: undefined } : t ? r : veil(r, quiz); }) });
const files = o => [...JSON.stringify(o || {}).matchAll(/"([a-z0-9]{20})"/g)].map(m => m[1]);
// Changes one place in a nested object. null takes it out
function setAt(o, path, v) {
  if (!Array.isArray(path) || !path.length || path.length > 4 || path.some(k => typeof k !== 'string' || k.length > 40 || ['__proto__', 'constructor', 'prototype'].includes(k))) return;
  for (const k of path.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  const k = path.at(-1); if (v === null || v === undefined) delete o[k]; else o[k] = v;
}
// What a page needs to play a picture, sound or clip
const clipOf = m => Object.fromEntries(['k', 'id', 'from', 'len', 'fx', 'rate', 'back'].filter(k => m[k]).map(k => [k, m[k]]));
// A screen without the list of files players fetch early
const bare = f => { if (!f) return null; const { ahead, pics, ...o } = f; return o; };
// Messages without the device each came from
const plain = l => l.map(({ w, ...c }) => c);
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
// A screen that can't open a WebSocket. Everything here treats it as one: what is said to it waits in 'out', numbered, until a request fetches it and the next says it arrived
class Stand {
  constructor(gone) { this.token = pick('abcdefghijklmnopqrstuvwxyz0123456789', 32); this.gone = gone; this.readyState = 1; this.att = null; this.out = []; this.n = 0; this.size = 0; this.up = 0; this.turn = Promise.resolve(); this.hold = null; this.at = this.seen = Date.now(); this.to = null; }
  serializeAttachment(x) { if (this.to) this.to.serializeAttachment(x); else this.att = structuredClone(x); }
  deserializeAttachment() { return this.to ? this.to.deserializeAttachment() : structuredClone(this.att); }
  send(t) {
    if (this.to) return this.to.send(t); if (this.readyState !== 1) return;
    this.out.push([++this.n, t]); this.size += t.length; if (this.size > BEHIND) return this.close(4008, 'too far behind'); this.hold?.more();
  }
  close(code = 1000, why = '') { if (this.to) return this.to.close(code, why); if (this.readyState !== 1) return; this.readyState = 3; this.shut = [code, why]; this.seen = Date.now(); this.hold?.more(); this.gone(this); }
  // What hasn't been fetched yet goes
  hush() { if (this.to) return; this.out = []; this.size = 0; }
  had(n) { while (this.out.length && this.out[0][0] <= n) this.size -= this.out.shift()[1].length; }
  // Carries on over a WebSocket: whatever still holds this one speaks through that
  pass(w) { this.to = w; this.readyState = 3; this.out = []; this.hold?.end(); }
  line(x) { return JSON.stringify(x) + '\n'; }
  // Answers with what there is, or waits until there is something
  wait() {
    this.hold?.end(); if (this.out.length || this.shut) return Promise.resolve(this.rest());
    return new Promise(done => { let later = 0; const end = () => { clearTimeout(timer); clearTimeout(later); if (this.hold === h) this.hold = null; done(this.rest()); }, timer = setTimeout(end, HOLD), h = this.hold = { more: () => { later ||= setTimeout(end, 5); }, end }; });
  }
  rest() { this.seen = this.told = Date.now(); return this.out.map(x => this.line(x)).join('') + (this.shut ? this.line({ shut: this.shut }) : ''); }
  // Answers a little at a time for as long as the request stays open
  stream() {
    this.hold?.end(); let last = 0, sent = 0, over = false, h, beat, most; const s = this;
    return new ReadableStream({
      start(c) {
        const put = t => { try { c.enqueue(enc.encode(t)); } catch { h.end(); } };
        h = s.hold = {
          more() { if (over) return; while (c.desiredSize > 0 && sent < 1e6) { const x = s.out.find(x => x[0] > last); if (!x) break; last = x[0]; sent += x[1].length; put(s.line(x)); } if (sent >= 1e6 || (s.shut && last >= s.n)) h.end(); },
          end() { if (over) return; over = true; clearInterval(beat); clearTimeout(most); if (s.hold === h) { s.hold = null; s.seen = s.told = Date.now(); } try { if (s.shut && last >= s.n) c.enqueue(enc.encode(s.line({ shut: s.shut }))); c.close(); } catch {} }
        };
        beat = setInterval(() => put('0\n'), BEAT); most = setTimeout(() => h.end(), STREAM); put('0\n'); h.more();
      },
      pull() { h.more(); }, cancel() { h.end(); }
    }, { highWaterMark: 65536, size: x => x.length });
  }
}
// Rounds taken out are kept, the latest hundred of them
const kept = bin => Object.fromEntries(Object.entries(bin).slice(-100));
// The places in the shared state that decide what is on players' screens
const SCREEN = new Set(['pos', 'i', 'brk', 'shown', 'list', 'lead', 'clipAt', 'end', 'len', 'mins', 'intro', 'hal', 'sound', 'hand', 'shut', 'tend', 'tlen', 'who', 'stage', 'phase', 'buzz', 'act', 'auto', 'again', 'last']);
// KEEP: how long an object stays awake after the last thing that happened. EVERY: how often it notes how long that has been. ALONE: how long a quiz that nobody needs may be kept awake. PAUSED: how long one that has begun counts as under way after its last step. STILL: how long after the last page has gone a quiz that runs itself stands still. GONE: how long after that it goes on by itself when somebody is back. WORD: how long nobody may have said a word before pages are asked, and how long they have to answer
// FIRSTS: how long nobody with a quizmaster's key has to be away before others may let a newcomer have a camera
const FIRSTS = 30000;
// A year after a quiz was last opened, what people did in it goes, and the quiz itself stays. STAYS and STAYS_: what is stored for the quiz itself, by its key or how the key begins. Players of a quiz played any time ('y:') go by themselves, sixty days after the last of them. `by` and `made` say whose quiz it is, for a version that keeps that, and `page` where its results page is, so that whoever made it can still take it down
const YEAR = 365 * 864e5, STAYS = new Set(['lock', 'code', 'by', 'made', 'quiz', 'rev', 'masters', 'bin', 'bytes', 'group', 'page', 'any', 'off', 'awake', 'used', 'clean']), STAYS_ = /^(rev:|f:|m:|y:)/;
const KEEP = 10000, EVERY = 15000, ALONE = 9e5, PAUSED = 72e5, STILL = 5000, GONE = 12e4, WORD = 2500;
const AWAY = 12000, SHOWN_FOR = 432e5;
// What a screen receives, with some of it taken out ('' for how) or in another size
const takes = (got, mids, how) => { const l = new Set((mids || []).map(x => String(x).replace(/\D/g, ''))); return String(got || '').replace(/(\d+)([abs])/g, (t, n) => l.has(n) ? how && n + how : t); };
// The part added for what goes round each picture and voice on its way. How many ms go by before the purse is told, when a five hundredth of the month's share hasn't been sent sooner
const WRAP = 1.25, TELL_MS = 18e5;
// Pictures are sent in two sizes, a large and b small. The other size stands in when the one asked for doesn't fit or isn't there
const LAYER = rid => ({ preferredRid: rid === 'a' ? 'a' : 'b', priorityOrdering: 'asciibetical', ridNotAvailable: 'asciibetical' });

// ---- One for each quiz
export class Quiz extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = new Memory(ctx.storage); this.any = new Any(this, { said, sha, pick });
    // Only for speed and fairness: losing these does no harm
    this.budget = new WeakMap(); this.heard = new WeakMap(); this.fresh = new WeakMap(); this.left = new WeakSet(); this.newest = new WeakMap(); this.toldPeople = new WeakMap(); this.toldMates = new WeakMap(); this.typing = new Map(); this.toldNew = new WeakMap(); this.swept = 0; this.driver = null; this.race = null; this.born = Date.now(); this.stands = new Map(); this.unready = new WeakSet();
    // self: the controls of a quiz that runs itself (self.js). due: what the alarm is for, set: when it goes off
    this.self = null; this.due = {};
    // outside: screens that may not come in, or haven't said who they are. What a screen carries with it ('door') is the only place that says so. doubts: how often a page has been given its answers again. saying: the ones saying it now. knocks: when each home last asked to come in
    this.outside = { has: w => !!this.who(w).door }; this.doubts = new WeakMap(); this.saying = new WeakMap(); this.knocks = new Map();
    // Links can outlive the version of the service that opened them. One without a place is given one
    for (const w of ctx.getWebSockets()) { const a = this.who(w); if (!a.pid) this.patch(w, this.place_()); }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  // code: its own. by: a made-up number for whoever makes it, by which all of that person's files are counted together. signed: they are signed in, so that it is their quiz
  async create(quiz, code, by, signed) {
    if (await this.store.get('lock')) return null;
    const key = newKey(); if (!Array.isArray(quiz.rounds)) quiz.rounds = [];
    await this.store.put({ lock: await sha('quiz:' + key), quiz, rev: 1, ...(code ? { code } : {}), ...(by ? { by } : {}), made: { by: signed && by || '', at: Date.now() } });
    return key;
  }
  async exists() { return !!await this.store.get('lock'); }
  // Whose quiz it is: {by: the number of whoever made it while signed in, or '', at: when}. One from before that was noted has whoever its files are counted to
  async whose() { const m = await this.store.get(['made', 'by']); return m.get('made') || { by: m.get('by') || '' }; }
  // Somebody has opened this quiz: a page of a player, a television, the controls or the editor. used: when that was, to the day
  async visited() { if (await this.exists() && Date.now() - (await this.store.get('used') || 0) > 864e5) { await this.store.put('used', Date.now()); await this.begins(); } }
  // Sees to it that the alarm comes for this quiz, also when nobody opens it any more. One from before there was this year begins it now. False when there is no such quiz
  async begins() {
    const s = this.store; if (!await this.exists()) return false; if (!await s.get('used')) await s.put('used', Date.now()); if (await s.get('clean')) return true;
    const at = Date.now() + YEAR; await s.put('clean', at); if (!(this.set ?? await this.ctx.storage.getAlarm())) await this.wake('clean', at); return true;
  }
  // When the year is over, and once it is, everything goes that isn't the quiz itself: names, teams, answers, marks, drawings and results. While a page is open it counts as opened. Nothing goes at the first look: over is when that was, and a day later it has to be so still. Gives when to look again
  async yearOver() {
    const s = this.store, now = Date.now(); if (!await this.exists()) return Infinity; let at = await s.get('used'); if (!at || this.all().length) await s.put('used', at = now);
    const over = await s.get('over'); if (now < at + YEAR) { if (over) await s.delete('over'); return at + YEAR; } if (!over || now < over) { await s.put('over', now); return now + 864e5; } if (now - over < 8e7) return over + 864e5;
    this.self?.close(); this.self = null; this.race = null; this.ring = null; this.due = { clean: this.due.clean }; await this.dropPhotos([...(await s.list({ prefix: 'u:' })).keys()].map(k => k.slice(2)));
    // The files are passed over, as they are too large to be listed. Everything else is looked at a hundred at a time
    for (const [start, end] of [['', 'm:'], ['m;', undefined]]) for (let from = start; ;) {
      const l = [...(await this.ctx.storage.list({ ...(from ? { start: from } : {}), ...(end ? { end } : {}), limit: 100 })).keys()], gone = l.filter(k => !STAYS.has(k) && !STAYS_.test(k)); if (gone.length) await this.ctx.storage.delete(gone); if (l.length < 100) break; from = l.at(-1) + '\0';
    }
    s.forget(); this.any.forget(); return Infinity;
  }
  // ---- What the owner has turned off for everybody: cams, chat and pics (friends.js, Purse). A quiz asks the purse when it is first used and every few hours after that, keeps what it hears, and is told when something changes.
  // When the purse can't be reached it goes on with what it heard last. One that has never heard begins without cameras and typed messages, unless they were in use just before (assumed()). It asks again after twenty seconds, and until then somebody who wants to be on the call hears 'wait', at which a page tries again
  // With the question goes who made the quiz. One whose maker hasn't the owner's yes (makers.js) hears why, 'asked' or 'no' (mine), and has no cameras and messages for that
  // What it has used of the month goes with it as well, and with the answer comes whether it may begin (month.js). One that may not asks every ten minutes while it is open
  async switches(code) {
    await this.touch(); const had = this.offs ||= await this.store.get('off'), now = Date.now(), name = code || had?.code || await this.store.get('code') || ''; if (had && now - had.at < (had.full ? 6e5 : SAYS) || !name || !this.env.PURSE) return; if (this.asking) return had ? undefined : this.asking;
    const go = async () => {
      // A request that fails at once is made a second time, as the purse may just be starting again. Pages wait for three seconds at the most. A purse that hasn't answered by then has heard what was used all the same, and isn't told it again
      const q = await this.whose(), w = this.awake, told = w.told, all = w.told = this.awakeFor(); let o, t; const late = new Promise(r => { t = setTimeout(r, 3000, 'late'); }), ask = () => this.env.PURSE.get(this.env.PURSE.idFromName('purse')).hears(name, (all - told) / 1000 * GB, q).catch(e => /does not implement/.test(e?.message) ? had?.v ? { ...had } : {} : null);
      o = await Promise.race([ask(), late]) || await Promise.race([new Promise(r => setTimeout(r, 200)).then(ask), late]); clearTimeout(t); if (o === 'late') o = null; else if (!o) w.told = told; await this.noteAwake();
      if (o) return this.turned(o, name, true); this.offs = { ...(had || await this.assumed()), at: Date.now() - SAYS + 20000, code: name };
    };
    this.asking = go().catch(e => console.error(e)).finally(() => { this.asking = null; }); if (!had) await this.asking;
  }
  // What a quiz that has never heard takes as turned off while the purse can't be reached (guess: it is only taken so). Somebody who left the call in the last ten minutes, or was on it when what it sends was last counted, not long ago, or a message in the last three hours, can't have come about while they were off
  async assumed() {
    const m = await this.store.get(['seats', 'chat:all', 'flow']), now = Date.now(), last = m.get('flow')?.at || 0, on = Object.values(m.get('seats') || {}).some(p => (p.live || p.sub) && (p.off ? now - p.off < 6e5 : now - last < TELL_MS + 6e5)), said = m.get('chat:all')?.at(-1)?.at > now - 108e5;
    return { guess: 1, ...(on ? {} : { cams: 1 }), ...(said ? {} : { chat: 1 }) };
  }
  // How long this object has been awake, which is what a quiz costs: from the first thing that happens until ten seconds after the last. What hadn't been noted when it went to sleep is added when it wakes, on the high side.
  // all: every stretch that is over, in ms. from: when this one began. last: when something last happened. told and need: how much it had been when the purse was last told, and when somebody last needed this quiz
  async touch() {
    if (!await this.exists()) return; const now = Date.now();
    if (!this.awake) { const a = await this.store.get('awake'); this.awake ||= { all: a ? a.all + Math.max(0, Math.min(a.last + EVERY + KEEP, now) - a.from) : 0, from: now, last: now, told: a?.told || 0, need: a?.need || 0, put: 0 }; }
    const w = this.awake; if (now - w.last > KEEP && !this.stands.size) { w.all += Math.max(0, w.last + KEEP - w.from); w.from = now; } w.last = now;
    if (await this.needed_()) w.need = this.awakeFor(); if (now - w.put >= EVERY) await this.noteAwake();
  }
  awakeFor() { const w = this.awake; return w.all + Date.now() - w.from; }
  async noteAwake() { const { put, ...w } = this.awake; this.awake.put = Date.now(); await this.store.put('awake', w); }
  // Whether anybody needs this quiz: a page with a quizmaster's key is open, two people or more are on the call, or it is under way. One that was paused, or whose controls have gone, is under way for two hours after its last step. From four hours before its date to two hours after it, people may be waiting for it to begin
  async needed_() {
    if (this.peers().length > 1 || this.all().some(w => { const a = this.who(w); return a.host || a.as; })) return true;
    const m = await this.store.get(['sync', 'quiz']), y = m.get('sync'), when = +m.get('quiz')?.when || 0, now = Date.now(); if (when && now > when - 2 * PAUSED && now < when + PAUSED) return true;
    return !!y?.pos && !['hold', 'board'].includes(y.pos) && !y.done?.at && now - (y.on || 0) < PAUSED;
  }
  // Lets every screen go when the quiz has been kept awake for fifteen minutes with nobody who needs it. {rest: {why: 'quiet'}} says so, and then the link closes with 4009: a page looks again when it is touched, and by itself after a while. Screens that only wait for a quiz to begin say nothing, so it sleeps and they stay
  async letGo() {
    if (!this.awake) return false; if (await this.needed_()) this.awake.need = this.awakeFor(); if (this.awakeFor() - this.awake.need < ALONE) return false;
    const l = this.links().filter(w => w.readyState === 1), on = this.peers().map(w => ({ ...this.who(w).rtc })); if (on.length) { await this.hangUp(); for (const p of on) this.cutOff(p); }
    for (const w of l) { try { w.send(JSON.stringify({ rest: { why: 'quiet' } })); w.close(4009, 'quiet'); } catch {} await this.bye(w); } return l.length > 0;
  }
  // A screen comes. The first one in an empty quiz has the whole fifteen minutes again, unless it only looks whether it is needed (again)
  comes_(again) { const w = this.awake; if (w && !again && (!this.all().length || this.awakeFor() - w.need >= ALONE)) w.need = this.awakeFor(); }
  // Why no quiz may begin now, {no: 'month', until: the day}, or nothing. One that has begun, live or for somebody who plays any time, goes on to its end
  full_() { const f = this.offs?.full; return f && !this.offs.open && f.until > new Date().toISOString().slice(0, 10) ? f : null; }
  async waits_() { return this.full_() && !(await this.store.get('begun'))?.length && !await this.live_() ? this.full_() : null; }
  // From the purse: how things are now. Whoever is here hears of a change, and a call that may not go on ends. asked: it is the answer to this quiz's own question, and has in it whether it may begin. True when it has been taken in
  async turned(o, code, asked) {
    if (!await this.exists()) return true; const was = this.offs || await this.store.get('off') || {}, now = { at: asked ? Date.now() : was.at || Date.now(), code: code || was.code || '' }, full = this.full_();
    // An answer that has been overtaken by a later change is left out
    if (was.v > (o.v ?? Infinity)) return true; if (o.v ?? was.v) now.v = o.v ?? was.v; for (const k of ['cams', 'chat', 'pics']) if (o[k] || o.mine && k !== 'pics') now[k] = 1; if (o.mine) now.mine = o.mine; if (o.open) now.open = 1; if (o.salt || was.salt) now.salt = o.salt || was.salt; { const f = asked ? o.full : was.full; if (f) now.full = f; } const differs = ['cams', 'chat', 'pics'].filter(k => !!was[k] !== !!now[k]);
    this.offs = now; await this.store.put('off', now); if (JSON.stringify(this.full_()) !== JSON.stringify(full)) this.tell(() => true, { full: this.full_() }); if (was.mine !== now.mine) this.tell(a => a.host, { allowed: this.may_() }); if (!differs.length) return true; if (now.cams && this.peers().length) { const l = this.peers().map(w => ({ ...this.who(w).rtc })); await this.hangUp(); for (const p of l) this.cutOff(p); }
    this.tell(() => true, { off: this.offNow() }); await this.circle(); for (const m of [...(differs.includes('cams') ? [{ call: this.calls() }] : []), ...(differs.includes('chat') ? [{ typed: await this.typed() }] : [])]) this.tell(a => !this.isNew(a), m); await this.tellNew(); this.gathered(); return true;
  }
  // What whoever made this quiz may: 'yes', 'asked' or 'no'. Nothing while that isn't known. On the live link it is `allowed`, as `may` there is who may answer for a team
  may_() { return !this.offs || this.offs.guess ? undefined : this.offs.mine || 'yes'; }
  offNow() { return Object.fromEntries(['cams', 'chat', 'pics'].filter(k => this.offs?.[k]).map(k => [k, 1])); }
  // Playing any time. role: a quizmaster's, or nothing for players
  async anyTime(role, b, home) {
    if (!await this.exists()) return { error: 'none' }; await this.visited(); await this.switches(b.code);
    try {
      if (!role && await this.lockedNow() && !await this.any.player(b.me)) return { error: 'locked', title: await this.title() };
      if (role) return await this.any.host(role, b);
      // While the quiz is being asked live its answers can't be had this way
      if (!['done', 'results', 'say'].includes(b.op) && await this.live_()) return { error: 'live', title: await this.title() }; if (b.op === 'start' && this.full_()) return { error: 'month', ...this.full_(), title: await this.title() }; const o = await this.any.play(b, home), id = String(o?.me || b.me || '').split('.')[0];
      return !o || o.error || !id || !['look', 'start'].includes(b.op) ? o : { ...o, files: await this.ticket('y-' + id) };
    } catch (e) { this.store.forget(); this.any.forget(); console.error(e); return { error: 'failed' }; }
  }
  async madeBy(no) { const by = await this.store.get('by') || ''; if (by || !no) return by; await this.store.put('by', no); return no; }
  // Whether it is being asked now, by a quizmaster or by itself
  async live_() { const y = await this.store.get('sync'); return !!y?.pos && !['hold', 'board'].includes(y.pos) && !y.done?.at && Date.now() - (y.on || 0) < 6 * 36e5; }
  // Whether this quiz can be played any time now
  async anyNow() { return !await this.lockedNow() && !this.any.shut(await this.store.get('any')); }
  async anySaved(quiz) { try { await this.any.saved(quiz); } catch (e) { console.error(e); } }
  // Which quizmaster a key belongs to: 'main', another quizmaster's id, or null
  async opens(key) {
    const m = await this.store.get(['lock', 'masters']), h = await sha('quiz:' + String(key).toLowerCase());
    if (!m.get('lock')) return null;
    return m.get('lock') === h ? 'main' : (m.get('masters') || []).find(x => x.lock === h)?.id || null;
  }
  // An address that hasn't been used for a year goes from whoever writes a round here. Their link goes on opening it
  async noAddress(id, email) { const l = await this.store.get('masters') || [], m = l.find(x => x.id === id && x.email === email); if (m) { delete m.email; await this.store.put('masters', l); } }
  // What a signed-in person sees in their list. For someone added by email, their own key as well
  async card(key, id, email, no) {
    const m = await this.store.get(['quiz', 'masters']), x = id && (m.get('masters') || []).find(x => x.id === id && x.email === email), k = x ? x.key : key;
    const role = k && await this.opens(k); if (!role) return null; if (role === 'main' && no) await this.madeBy(no);
    const rounds = (m.get('quiz').rounds || []).map((r, i) => owner(r) === role ? { i: i + 1, name: r.name } : null).filter(Boolean);
    return { key: k, role, title: m.get('quiz').title, ...(role === 'main' ? {} : { n: (m.get('masters') || []).find(x => x.id === role)?.n, rounds }) };
  }
  async names(role) { return (await this.store.get('masters') || []).map(x => ({ id: x.id, n: x.n, ...(role === 'main' ? { key: x.key, email: x.email } : {}) })); }
  // played: every question of a quiz that has been played, whoever's round it was in, as far as each round was asked to its end. A bonus that wasn't asked is left out
  // may: what whoever made it may, and nobody: it was made without signing in
  async read(role, played, code) {
    await this.visited(); await this.switches(code);
    const who = await this.whose(), may = this.may_(), m = await this.store.get(['quiz', 'rev', 'state', 'sync', 'bytes', 'rev:' + role, 'page', 'guests']), coming = Object.values(m.get('guests')?.l || {}).map(x => x.n);
    const y = m.get('sync'), l = r => (r.q || []).filter(full).length, told = played && role === 'main' && y?.done?.at ? r => (y.reach?.[r.id] || 0) >= l(r) && (!full(r.bonus) || !!y.reach?.['b-' + r.id] || l(r) > 0 && 'most') : () => false;
    return { files: await this.ticket('q-' + role), ...(may ? { may, ...(may !== 'yes' && !who.by ? { nobody: 1 } : {}) } : {}), ...(m.get('page') ? { page: m.get('page') } : {}), ...(coming.length ? { coming } : {}), quiz: seenBy(m.get('quiz'), role, told), role, masters: await this.names(role), ...(role === 'main' ? { group: await this.grouped(), out: Object.values((await this.store.get('bin')) || {}).filter(r => owner(r) !== 'main').map(r => veil(r)) } : {}), rev: (role === 'main' ? m.get('rev') : m.get('rev:' + role)) || 1, state: m.get('state'), sync: m.get('sync'), bytes: m.get('bytes') || 0 };
  }
  // The main quizmaster saves the settings, the order and their own rounds. Others save only the rounds that are theirs
  async write(role, quiz, rev) {
    await this.visited(); await this.touch();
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
    // While the quiz is being played, questions that have been asked keep their places
    const sync = await s.get('sync'); let kept_ = 0;
    if (sync?.reach && !['hold', 'board'].includes(sync.pos) && Date.now() - (sync.on || 0) < 6 * 36e5) next.rounds = next.rounds.map(r => { const o = had.get(r.id), n = sync.reach[r.id] | 0; if (!o || !n || owner(o) !== role) return r; const x = steady(o, r, n); kept_ += x.n; return x.r; });
    await s.put({ quiz: next, [k]: now + 1 });
    await this.circle(true); if (mute(next) !== mute(old)) this.tell(a => !this.isNew(a), { typed: await this.typed() }); if (!!next.cams !== !!old.cams || mute(next) !== mute(old)) this.gathered(); if (!!next.young !== !!old.young) { this.people(); const x = await s.get('secret'), y = x && await this.written(x); if (x && (y?.t !== x.t || y.h !== x.h)) await this.secret(x); }
    this.tell(w => w.host, { edited: role }); await this.anySaved(next);
    return { rev: now + 1, quiz: seenBy(next, role), ...(kept_ ? { kept: kept_ } : {}) };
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
    for (const w of this.links()) w.close(4004, 'deleted');
    this.store.forget(); this.knocks.clear(); this.race = null; this.waking = false; this.self?.close(); this.self = null; this.due = {}; this.set = 0; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); this.store.forget(); this.any.forget();
  }

  // Pictures, sounds and clips, kept in pieces
  async keep(req) {
    const type = req.headers.get('content-type') || '';
    if (!/^(image\/(jpeg|png|webp|gif)|audio\/[\w.+-]+|video\/(mp4|webm|quicktime))$/.test(type)) return json({ error: 'type' }, 415);
    const body = new Uint8Array(await req.arrayBuffer()), bytes = await this.store.get('bytes') || 0;
    if (!body.length || body.length > FILE_MAX) return json({ error: 'size' }, 413);
    if (bytes + body.length > QUIZ_MAX) return json({ error: 'full' }, 413);
    // Room for everybody's files together, and for one maker's. With its yes the purse counts this file. One that can't be reached stops nothing, and counts it with the next
    { const name = await this.store.get('code') || (await this.store.get('off'))?.code, why = name && this.env.PURSE ? await this.purse().roomFor(name, bytes + body.length, await this.store.get('by') || '', await this.whose()).catch(() => '') : ''; if (why) return json({ error: 'full', why }, 413); }
    const id = pick('abcdefghijklmnopqrstuvwxyz0123456789', 20), n = Math.ceil(body.length / CHUNK);
    for (let i = 0; i < n; i++) await this.ctx.storage.put(`m:${id}:${i}`, body.slice(i * CHUNK, (i + 1) * CHUNK));
    await this.store.put({ [`f:${id}`]: { type, size: body.length, at: Date.now() }, bytes: (await this.store.get('bytes') || 0) + body.length });
    return json({ id });
  }
  // Removes files the quiz no longer uses, once they are a day old or when asked
  async sweep(used) {
    used = [...used, ...files(await this.store.get('quiz')), ...files(await this.store.get('bin')), ...files((await this.store.get('any'))?.quiz)];
    const stored = await this.store.list({ prefix: 'f:' });
    let bytes = 0;
    for (const [k, f] of stored) {
      const id = k.slice(2);
      if (used.includes(id) || Date.now() - (f.at || 0) < 864e5) { bytes += f.size; continue; }
      const n = Math.ceil(f.size / CHUNK);
      for (let i = 0; i < n; i++) await this.ctx.storage.delete(`m:${id}:${i}`);
      await this.store.delete(k);
    }
    await this.store.put('bytes', bytes); await this.say_(bytes);
    return bytes;
  }
  purse() { return purse_(this.env); }
  // Tells the purse how much this quiz's own files are
  async say_(own) { const name = await this.store.get('code') || (await this.store.get('off'))?.code; if (name && this.env.PURSE) await this.purse().filed(name, { own }).catch(() => {}); }
  // What this quiz has in files, counted anew: {own, photos, by, group: where its results pages are}
  async filed(code) {
    if (!await this.exists()) return null; let own = 0, photos = 0; for (const f of (await this.store.list({ prefix: 'f:' })).values()) own += f.size || 0; for (const p of (await this.store.list({ prefix: 'u:' })).values()) photos += p.size || 0;
    if (!await this.store.get('code')) await this.store.put('code', code); if (own !== (await this.store.get('bytes') || 0)) await this.store.put('bytes', own); return { own, photos, by: await this.store.get('by') || '', group: await this.grouped() || '' };
  }
  // The photos on a group's results pages, in bytes. A photo from before its size was noted is looked at once
  async paged() {
    let n = 0; for (const [k, p] of await this.store.list({ prefix: 'pt:' })) { if (p.size === undefined) { p.size = (await this.ctx.storage.get('pp:' + k.slice(3)))?.length || 0; await this.store.put(k, p); } n += p.size; } return n;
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
    if (this.offs?.pics) return no('off'); if (!me.team) return no('team');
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
    await s.put('u:' + id, { team: me.team, dev: me.dev, at: now, until: now + 180000, token }); await this.later();
    ws.send(JSON.stringify({ up: { id, url: `${me.up}/${id}?t=${token}`, token } }));
  }
  async keepPhoto(id, token, req) {
    const k = 'u:' + id, asked = await this.store.get(k), good = p => p && !p.size && p.token === token && p.until > Date.now();
    if (this.offs?.pics) return json({ error: 'off' }, 403); if (!good(asked)) return json({ error: 'old' }, 403);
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
    const p = !this.offs?.pics && await this.store.get('u:' + id), b = p?.size && await this.ctx.storage.get('ub:' + id);
    if (!b) return notHere();
    return new Response(b, { headers: { ...CORS, 'content-type': p.type, 'cache-control': 'private, max-age=300', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
  }
  async dropPhotos(ids) { if (ids.length) await this.store.delete(ids.flatMap(i => ['u:' + i, 'ub:' + i])); }
  // Players' pictures, messages and names go within two days, whether or not the quiz is cleared
  // ---- The one alarm there is, for whatever comes first: the next step of a quiz that runs itself, adding up what a call has sent, or tidying up, a year after the quiz was last opened among it. Only when to tidy up is stored ('clean')
  async wake(k, at) {
    const st = this.ctx.storage; this.set ??= await st.getAlarm() || 0; this.due[k] = at;
    // The alarm of a quiz from before this was for tidying up
    if (this.due.clean === undefined) { this.due.clean = await this.store.get('clean') || (k !== 'clean' && this.set) || Infinity; if (this.due.clean < Infinity && !await this.store.get('clean')) await this.store.put('clean', this.due.clean); }
    const next = Math.min(...Object.values(this.due)), off = this.set > Date.now() ? next - this.set : -1e9; if (next < Infinity && (off < -50 || off > 3000)) { this.set = next; await st.setAlarm(next); }
  }
  async later() { if (this.waking) return; const at = await this.store.get('clean') || await this.ctx.storage.getAlarm(), most = Date.now() + LIFE; this.waking = true; if (!at || at > most) { await this.store.put('clean', most); await this.wake('clean', most); } }
  async alarm() {
    this.set = 0; await this.switches(); const s = this.store, now = Date.now(), clean = await s.get('clean'), call = this.peers().length ? (await s.get('flow'))?.at || 0 : 0; this.due.step = this.due.flow = Infinity;
    this.sweepLinks(); await this.runs(); await this.nobody(); const tidy_ = clean ? now >= clean - 1000 : !this.self; if (this.self) await this.self.step();
    if (tidy_) await this.tidy(); else if (call && now - call > 29e4) await this.flow(); else if (call) await this.wake('flow', call + 3e5);
    if (!this.set && clean > now) await this.wake('clean', clean);
  }
  async tidy() {
    const s = this.store, old = Date.now() - LIFE, gone = []; let first = Infinity; this.waking = false;
    const stay = at => { if (at > old) first = Math.min(first, at); return at > old; };
    for (const [k, p] of await s.list({ prefix: 'u:' })) if (!stay(p.at)) gone.push(k.slice(2));
    await this.dropPhotos(gone);
    for (const [k, l] of await s.list({ prefix: 'chat:' })) { const left = l.filter(c => stay(c.at)); if (!left.length) await s.delete(k); else if (left.length < l.length) await s.put(k, left); }
    const folk = await s.get('folk') || [], left = folk.filter(p => stay(p.at)); if (left.length < folk.length) await s.put('folk', left);
    const vol = await s.get('vol'); if (vol && !vol.filter(x => stay(x.at)).length) await s.delete('vol');
    // Names on an invitation go 44 hours after the quiz was due to start, or after they were given when it has no date
    { const c = await s.get('circle'); if (c) { const l = Object.entries(c.in).filter(([, x]) => stay(x.at)); if (!l.length && !c.at && !Object.keys(c.no).length) await s.delete('circle'); else if (l.length < Object.keys(c.in).length) await s.put('circle', { ...c, in: Object.fromEntries(l) }); } }
    { await this.sendReports(); const r = await s.get('reports'); if (r && !r.l.filter(x => stay(x.at)).length) await s.delete('reports'); }
    const wants = await s.get('wants'); if (wants && !Object.values(wants).filter(x => stay(x.at)).length) await s.delete('wants');
    const d = await s.get('door'); if (d) { if (Door.tidy(d, old)) await s.put('door', d); for (const k of ['in', 'asks', 'out']) for (const x of Object.values(d[k])) stay(x.at); }
    // Who has run it is needed for as long as there is something of theirs to report
    if (await s.get('runners')) { if (this.all().length) first = Math.min(first, Date.now()); else if (first === Infinity) await s.delete('runners'); }
    const g = await s.get('guests'); if (g) { const until = Math.max(+(await s.get('quiz'))?.when || 0, g.at || 0); if (!stay(until)) await s.delete('guests'); }
    if (await s.get('homes')) { if (this.all().length) first = Math.min(first, Date.now()); else await s.delete('homes'); }
    const due = Math.min(await this.any.old(), await this.yearOver()), next = Math.min(first + LIFE, due); if (next < Infinity) { const at = Math.max(Date.now() + 36e5, next); await s.put('clean', at); await this.wake('clean', at); this.waking = at <= Date.now() + LIFE; } else { this.due.clean = Infinity; await s.delete('clean'); }
    if (this.peers().length) await this.flow();
  }

  // ---- What brings people together: who is coming, a question to pass the time, someone to make a team with, and what is kept of an evening
  // For the first message to a page
  async party(role) {
    const m = await this.store.get(['quiz', 'sync', 'guests', 'page', 'asking', 'may', 'vol', 'group']), z = m.get('quiz'), pos = m.get('sync')?.pos, group = m.get('group') || (GROUP.test(z.group) ? z.group : '');
    const o = { about: { t: line(z.title, 80), me: line(z.me, 30), when: +z.when || 0, look: z.look && typeof z.look === 'object' ? z.look : z.theme, wait: waits(z) && !z.any?.on, phones: z.answers === 'phones', cams: !!z.cams, sides: ['people', 'mix'].includes(z.sides) ? z.sides : 'teams', on: !!pos && pos !== 'hold', ...(group ? { g: (await sha('group:' + group)).slice(0, 12) } : {}) }, ...this.guests_(m.get('guests'), role), ...(m.get('page') ? { page: m.get('page') } : {}) };
    const done = m.get('sync')?.done; if (done?.at && (pos === 'board' || Date.now() - done.at > 6e4)) o.about.done = { at: done.at, w: (done.w || []).slice(0, 8).map(n => line(n, 40)), ...(await this.anyNow() ? { any: true } : {}) };
    if (o.about.done && group) try { const next = (await this.group({ group }).brief()).next; if (next) o.about.next = next; } catch {}
    if (role === 'main') Object.assign(o, { may: m.get('may') || {}, asking: !!m.get('asking'), vol: m.get('vol') || [], lone: this.lonely(true) });
    else if (m.get('asking')) o.asking = true;
    return o;
  }
  // Names for players, and with each one a number to take it off by for the main quizmaster
  guests_(g, role) {
    const l = Object.entries(g?.l || {});
    return { guests: l.map(([id, x]) => role === 'main' ? { n: x.n, id } : x.n), ice: Array.from({ length: ICE }, (_, q) => [0, 1].map(v => Object.values(g?.ice?.[q] || {}).filter(x => x.v === v).map(x => x.n).slice(0, 60))) };
  }
  async told(g) { await this.store.put('guests', g); await this.later(); this.tell(w => !w.host, this.guests_(g)); this.tell(w => w.host && w.role === 'main', this.guests_(g, 'main')); }
  async guest(ws, m) {
    const s = this.store, me = this.who(ws), z = await s.get('quiz'), now = Date.now(), f = this.fresh.get(ws) || {}; this.fresh.set(ws, f); f.p = (f.p || []).filter(t => now - t < 10000); if (f.p.length >= 12) return; f.p.push(now); if ((m.coming !== undefined || m.ice) && !waits(z)) return;
    // A device keeps its own number to itself: what is stored can't be turned back into it
    const id = /^[a-z0-9]{16}$/.test(m.id) ? (await sha('guest:' + m.id)).slice(0, 12) : '', g = { l: {}, ice: {}, ...await s.get('guests'), at: now };
    if (typeof m.coming === 'string' && id) {
      const n = said(m.coming, 30); if (!n) { delete g.l[id]; for (const q in g.ice) delete g.ice[q][id]; } else if (g.l[id] || Object.keys(g.l).length < GUESTS) g.l[id] = { n }; else return;
      for (const q in g.ice) if (g.ice[q][id]) g.ice[q][id].n = n;
      return this.told(g);
    }
    if (Array.isArray(m.ice) && id) {
      const [q, v] = m.ice, n = g.l[id]?.n || me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n; if (!n || !(Number.isInteger(q) && q >= 0 && q < ICE) || (v !== 0 && v !== 1)) return;
      const o = g.ice[q] ||= {}; if (!o[id] && Object.keys(o).length >= GUESTS) return; o[id] = { n, v }; return this.told(g);
    }
    if (m.lone) { if (!me.team) return; this.patch(ws, { lone: now }); return this.lonely(); }
    if ('may' in m && me.team && await s.get('asking')) {
      const may = { ...await s.get('may'), [me.team]: m.may ? 1 : 0 }; await s.put('may', may); this.tell(w => w.host && w.role === 'main', { may }); this.tell(w => !w.host && w.team === me.team, { mine_may: may[me.team] });
      const page = await s.get('page'); if (!m.may && page) await this.group(page).strip(page.id, me.team); return;
    }
    if (m.next) {
      const n = me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n, vol = await s.get('vol') || []; if (!n || vol.length >= 12 || vol.some(x => x.id === me.pid)) return;
      const l = [...vol, { id: me.pid, n, at: now }]; await s.put('vol', l); await this.later(); this.tell(w => w.host && w.role === 'main', { vol: l });
    }
  }
  // People who came alone and would like a team, for the main quizmaster
  lonely(only) { const seen = new Set(), l = this.players().filter(([, a]) => a.lone && a.team && !seen.has(a.pid) && seen.add(a.pid)).map(([, a]) => ({ id: a.pid, n: a.n || '', team: a.team })); if (!only) this.tell(w => w.host && w.role === 'main', { lone: l }); return l; }
  async hosted(m) {
    const s = this.store;
    if (typeof m.off === 'string') { const g = await s.get('guests'); if (!g) return; delete g.l?.[m.off]; for (const q in g.ice) delete g.ice[q][m.off]; return this.told(g); }
    // no: they stay as they are, and are told
    if (typeof m.alone === 'string') { for (const [w, a] of this.players()) if (a.pid === m.alone) { this.patch(w, { lone: undefined }); if (m.no) w.send(JSON.stringify({ lone: 'no' })); } return this.lonely(); }
    // Asks every team whether its answers, drawings and photos can go on the evening's page
    if (m.ask) { await s.put('asking', 1); return this.tell(w => !w.host, { asking: true }); }
    // Hands the making of the next quiz to someone who offered. The link signs them in and is only sent to their own screen
    if (typeof m.hand === 'string') {
      const vol = await s.get('vol') || [], x = vol.find(x => x.id === m.hand); if (!x) return;
      const to = this.players().filter(([, a]) => a.pid === x.id).map(([w]) => w); if (!to.length) return this.tell(w => w.host && w.role === 'main', { handed: { n: x.n, gone: true } });
      const desk = this.env.DESK.get(this.env.DESK.idFromName('desk')), group = await this.together();
      if (!await desk.few('hand:' + group, 10)) return this.tell(w => w.host && w.role === 'main', { handed: { n: x.n, wait: true } });
      const token = await desk.invite('link:' + pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), 3);
      for (const w of to) w.send(JSON.stringify({ make: { token, group } }));
      await this.group({ group }).making(x.n); const left = vol.filter(v => v !== x); await s.put('vol', left);
      this.tell(w => w.host && w.role === 'main', { vol: left, handed: { n: x.n } }); return this.tell(w => !w.host && this.settled(w), { nextby: x.n });
    }
  }
  // What a device that played is told when it comes back another day: who won, how its own team did, the results page, what is coming for the same people and how all their quizzes stand. place and team: what the device was given when it played. One that was kept out hears nothing
  async after(place, team) {
    const m = await this.store.get(['quiz', 'sync', 'page', 'teams']), z = m.get('quiz'); if (!z) return null; const y = m.get('sync'), done = y?.done, d = await this.door(), t = (m.get('teams') || []).find(t => t.id === team), dev = await Door.signed(d, sha, 'place', place) || '-';
    // The number of a team is only ever given to people who are in
    if (d.out[dev] || !t && !Door.may(d, dev)) return null;
    const o = { t: line(z.title, 80), me: line(z.me, 30), look: z.look && typeof z.look === 'object' ? z.look : z.theme, when: +z.when || 0 }; if (!done?.at || !(y.pos === 'board' || Date.now() - done.at > 6e4)) return { ...o, on: !!y?.pos && y.pos !== 'hold' ? y.on || 1 : 0 };
    const own = t && (done.all || y.led?.now)?.[t.id], group = await this.grouped();
    Object.assign(o, { at: done.at, w: (done.w || []).slice(0, 8).map(n => line(n, 40)), n: +done.n || 0, ...(z.sides === 'people' ? { people: true } : {}), ...(t && own && z.scores !== 'never' ? { you: { n: line(t.n, 40), s: +own[0] || 0, p: String(own[1]).slice(0, 5) } } : t ? { you: { n: line(t.n, 40) } } : {}), ...(m.get('page') ? { page: m.get('page') } : {}), ...(await this.anyNow() ? { any: true } : {}) });
    if (group) try { Object.assign(o, await this.group({ group }).brief()); } catch {}
    return o;
  }
  group(p) { return this.env.QUIZ.get(this.env.QUIZ.idFromName('group:' + p.group)); }
  // The group this quiz belongs to, which is made the first time it is needed
  async together() {
    const s = this.store, z = await s.get('quiz'); let id = await s.get('group') || (GROUP.test(z.group) ? z.group : '');
    if (id && !await this.group({ group: id }).real()) id = '';
    if (!id) { id = pick('abcdefghijklmnopqrstuvwxyz0123456789', 20); await this.group({ group: id }).begin(); }
    await s.put('group', id); return id;
  }
  // Keeps an evening: its scores, and what the teams that said yes had chosen from theirs
  async evening(b) {
    const s = this.store, z = await s.get('quiz'), may = await s.get('may') || {}, num = n => Math.round((+n || 0) * 100) / 100, group = await this.together(), pics = [], old = await s.get('page');
    const teams = new Map((await s.get('teams') || []).map(t => [t.id, t.n])), best = [], had = old?.group === group ? await this.group({ group }).bestOf(old.id) : [];
    for (const x of (Array.isArray(b.best) ? b.best : []).slice(0, 24)) {
      if (!x || !may[x.team] || !teams.has(x.team)) continue; const at = x.r && (z.rounds || []).find(r => r.id === base(x.r)), asked = at && (String(x.r).startsWith('b-') ? at.bonus : (at.q || []).filter(full)[x.i]), o = { team: x.team, n: teams.get(x.team), q: line(x.q || asked?.t || at?.ask, 300), id: pick('abcdefghijkmnpqrstuvwxyz23456789', 8) };
      if (typeof x.pic === 'string') { const p = await s.get('u:' + x.pic), bytes = p?.size && p.team === x.team && await this.ctx.storage.get('ub:' + x.pic); if (bytes) pics.push([x.pic, p.type, bytes]); else if (!had.some(y => y.pic === x.pic && y.team === x.team)) continue; o.pic = x.pic; }
      else if (typeof x.art === 'string' && x.art.length <= LONG) o.art = x.art; else if (!(o.v = said(x.v, 300))) continue;
      best.push(o);
    }
    const all = b.all && typeof b.all === 'object' ? { n: num(b.all.n), of: num(b.all.of), only: (Array.isArray(b.all.only) ? b.all.only : []).slice(0, 12).map(x => ({ n: line(x?.n, 40), q: line(x?.q, 300) })) } : undefined;
    const e = { code: line(b.code, 5), title: line(z.title, 80), me: line(z.me, 30), look: z.look && typeof z.look === 'object' ? z.look : z.theme, at: Date.now(), people: z.sides === 'people', ...(z.scores === 'never' ? { never: true } : {}), rows: (Array.isArray(b.rows) ? b.rows : []).slice(0, 60).map(r => ({ n: line(r?.n, 40), s: num(r?.s), p: line(r?.p, 5), ...(r?.x ? { x: line(r.x, 80) } : {}) })), ...(all ? { all } : {}), best };
    const g = this.group({ group }), id = await g.add(e, old?.group === group ? old.id : '', await this.chapters(b, z, e.rows.length)); for (const p of pics) await g.picture(id, ...p);
    const page = { group, id }; if (JSON.stringify(old) !== JSON.stringify(page)) { await s.put('page', page); this.tell(() => true, { page }); } return page;
  }
  // The rounds of an evening as they were played: who ran each, its points for every row of the leaderboard, and its questions with their answers and how many got them. The words come from the quiz here, as no page has everybody's
  async chapters(b, z, rows) {
    const m = await this.store.get(['sync', 'masters']), reach = m.get('sync')?.reach || {}, names = new Map((m.get('masters') || []).map(x => [x.id, x.n])), num = n => Math.round((+n || 0) * 100) / 100, count = n => Math.max(0, Math.min(200, Math.round(+n) || 0)); let size = 0;
    const rounds = (Array.isArray(b.rounds) ? b.rounds : []).slice(0, 200).map(x => {
      const r = (z.rounds || []).find(r => r.id === x?.id); if (!r) return null; const l = x.bonus ? [r.bonus].filter(full) : (r.q || []).filter(full), by = owner(r);
      const q = (Array.isArray(x.q) ? x.q : []).slice(0, 200).map(([i, got, of, only, wrote] = []) => {
        // Another quizmaster's questions only as far as they have been asked
        const o = l[i]; if (!o || by !== 'main' && !((reach[(x.bonus ? 'b-' : '') + r.id] || 0) > i)) return null; const pic = m => m?.k === 'pic' && /^[a-z0-9]{20}$/.test(m.id) ? m.id : '', it = { t: line(o.t || (x.bonus ? '' : r.ask), 300), a: line(o.a, 300), ...(o.n ? { n: line(o.n, 300) } : {}), ...(o.y ? { y: line(o.y, 20) } : {}), ...(pic(o.m) ? { m: pic(o.m) } : media(o) ? { k: o.m.k } : {}), ...(pic(o.am) ? { am: pic(o.am) } : {}), ...(+of > 0 ? { got: count(got), of: count(of) } : {}), ...(only ? { only: line(only, 40) } : {}), ...(wrote ? { wrote: line(wrote, 40) } : {}) };
        size += JSON.stringify(it).length; return size < 9e5 ? it : null;
      }).filter(Boolean);
      return { id: r.id, n: line(r.name, 80) || `Round ${z.rounds.indexOf(r) + 1}`, by: line(by === 'main' ? z.me : names.get(by), 30), c: r.c | 0, art: r.art | 0, ...(x.bonus ? { bonus: true } : {}), ...(x.top ? { top: true } : {}), of: num(x.of), p: Array.isArray(x.p) && x.p.length ? Array.from({ length: rows }, (_, i) => num(x.p[i])) : [], q };
    }).filter(Boolean);
    const quick = b.quick && +b.quick.ms > 0 ? { n: line(b.quick.n, 40), q: line(b.quick.q, 300), ms: Math.round(+b.quick.ms) } : null;
    return rounds.length ? { rounds, ...(quick ? { quick } : {}), ...(Array.isArray(b.every) && b.every.length ? { every: b.every.slice(0, 60).map(n => line(n, 40)) } : {}) } : null;
  }
  // Takes an evening down: the one this quiz kept last, or an older one of its own
  async unkeep(code, id) {
    const p = await this.store.get('page'), group = await this.grouped(); if (id && id !== p?.id) return !!group && this.group({ group }).removeOf(id, code); if (!p) return false;
    await this.group(p).remove(p.id); await this.store.delete('page'); this.tell(() => true, { page: null }); return true;
  }
  // How many evenings kept from this quiz are still up
  async pages(code) { const g = await this.grouped(); return g ? this.group({ group: g }).pagesOf(code) : 0; }
  async grouped() { return await this.store.get('group') || (z => GROUP.test(z?.group) ? z.group : '')(await this.store.get('quiz')); }

  // ---- A group's own object, apart from every quiz. 'ev:' an evening, 'eq:' its rounds and questions, 'pp:' its pictures, 'coming' the quizzes on their way
  async real() { return !!await this.store.get('group:made'); }
  async begin() { await this.store.put('group:made', Date.now()); }
  async evenings() { return [...(await this.store.list({ prefix: 'ev:' })).entries()].map(([k, e]) => ({ id: k.slice(3), ...e })).sort((a, b) => b.at - a.at); }
  async add(e, old, rounds) {
    const l = await this.evenings(), id = l.some(x => x.id === old) ? old : pick('abcdefghijkmnpqrstuvwxyz23456789', 10), had = l.find(x => x.id === old);
    // Pictures that are still on it stay where they are
    if (had) { const on = new Set(e.best.map(x => x.pic)); for (const x of had.best) if (x.pic && !on.has(x.pic)) await this.unpicture(id, x.pic); e.at = had.at; } else for (const x of l.slice(EVENINGS - 1)) await this.remove(x.id);
    await this.store.put('ev:' + id, e); if (rounds) await this.store.put('eq:' + id, rounds); else await this.store.delete('eq:' + id); return id;
  }
  async picture(ev, id, type, bytes) { if ((await this.store.get('pt:' + id))?.ev === ev) return; await this.store.put('pt:' + id, { type, ev, size: bytes.length }); await this.ctx.storage.put('pp:' + id, bytes); }
  async unpicture(ev, id) { for (const [k, p] of await this.store.list({ prefix: 'pt:' })) if (p.ev === ev && (!id || k === 'pt:' + id)) { await this.store.delete(k); await this.ctx.storage.delete('pp:' + k.slice(3)); } }
  async remove(id) { await this.unpicture(id); await this.store.delete(['ev:' + id, 'eq:' + id]); }
  async bestOf(id) { return (await this.store.get('ev:' + id))?.best || []; }
  async removeOf(id, code) { const e = await this.store.get('ev:' + id); if (e?.code !== code) return false; await this.remove(id); return true; }
  async pagesOf(code) { return (await this.evenings()).filter(e => e.code === code).length; }
  // Takes everything one team made off an evening's page. Its score stays
  async strip(id, team) { const e = await this.store.get('ev:' + id); if (!e) return; for (const x of e.best) if (x.team === team && x.pic) await this.unpicture(id, x.pic); await this.store.put('ev:' + id, { ...e, best: e.best.filter(x => x.team !== team) }); }
  async making(n) { await this.store.put('making', { n: line(n, 40), at: Date.now() }); }
  async coming(q) {
    if (!await this.real()) return; const l = await this.store.get('coming') || [], x = l.find(x => x.code === q.code); if (x && x.t === q.t && x.when === q.when) return;
    await this.store.put('coming', [...l.filter(x => x.code !== q.code), q].slice(-12));
  }
  // A quiz that is deleted takes its evenings with it, as nobody has a key to them any more
  async forgetQuiz(code) { await this.uncoming(code); for (const e of await this.evenings()) if (e.code === code) await this.remove(e.id); }
  async uncoming(code) { const l = await this.store.get('coming'); if (l) await this.store.put('coming', l.filter(x => x.code !== code)); }
  // One evening with everything on it. While its quiz can still be played any time, nothing that would help with it: no questions, answers, or what anyone made of them
  async whole(e) {
    const { rounds = [], quick, every } = await this.store.get('eq:' + e.id) || {}, best = e.best.map(({ team, ...x }) => x); let any = true, files = '';
    try { const q = this.env.QUIZ.get(this.env.QUIZ.idFromName(e.code)); any = await q.anyNow(); if (!any && rounds.some(r => r.q.some(q => q.m || q.am))) files = await q.ticket('results'); } catch (x) { console.error(x); }
    if (!any) return { ...e, full: true, ...(files ? { files } : {}), best, rounds, ...(quick ? { quick } : {}), ...(every ? { every } : {}) };
    return { ...e, full: true, any: true, best: [], ...(e.all ? { all: { ...e.all, only: [] } } : {}), rounds: rounds.map(({ q, ...r }) => ({ ...r, q: [] })), ...(quick ? { quick: { n: quick.n, ms: quick.ms } } : {}), ...(every ? { every } : {}) };
  }
  // ev: the evening the address names. The others are only their scores until they are asked for
  async look(ev) {
    if (!await this.real()) return null; const now = Date.now(), making = await this.store.get('making'), next = (await this.store.get('coming') || []).filter(x => x.when > now - 6 * 36e5).sort((a, b) => a.when - b.when), l = await this.evenings(), at = Math.max(0, l.findIndex(e => e.id === ev));
    return { evenings: await Promise.all(l.map((e, i) => i === at ? this.whole(e) : { ...e, best: [], all: undefined })), next, ...(making && now - making.at < 60 * 864e5 && !next.some(x => x.at > making.at) ? { making: making.n } : {}) };
  }
  // For the home pages of everyone in the group: the next quiz with a date, and the table of the quizzes so far: [name, played, won, points]. Names are matched whatever their capitals and signs
  async brief() {
    if (!await this.real()) return {}; const next = (await this.store.get('coming') || []).filter(x => x.when > Date.now() - 6 * 36e5).sort((a, b) => a.when - b.when)[0], making = await this.store.get('making'), l = await this.evenings(), t = new Map();
    for (const e of l) {
      if (e.never) continue; const won = e.rows.filter(r => /^Won /.test(r.x || '') && String(r.p) === '1'), top = Math.max(0, ...e.rows.map(r => r.s)), best = new Set((won.length ? won : e.rows.filter(r => top && r.s === top)).map(r => r.n));
      for (const r of e.rows) { const k = r.n.toLowerCase().replace(/^the /, '').replace(/[^\p{L}\p{N}]+/gu, '') || r.n; if (!k) continue; const x = t.get(k) || [r.n, 0, 0, 0]; x[1]++; if (best.has(r.n)) x[2]++; x[3] = Math.round((x[3] + r.s) * 100) / 100; t.set(k, x); }
    }
    return { ...(next ? { next: { t: next.t, when: next.when, code: next.code } } : making && Date.now() - making.at < 60 * 864e5 ? { making: making.n } : {}), ...(l.length > 1 ? { of: l.length, table: [...t.values()].sort((a, b) => b[2] - a[2] || b[3] - a[3] || b[1] - a[1]).slice(0, 30) } : {}) };
  }
  async one(ev) { const e = (await this.evenings()).find(e => e.id === ev); return e ? { evening: await this.whole(e) } : null; }
  async kept(id) {
    const p = await this.store.get('pt:' + id), b = p && await this.ctx.storage.get('pp:' + id);
    if (!b) return notHere();
    return new Response(b, { headers: { ...CORS, 'content-type': p.type, 'cache-control': 'private, max-age=300', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
  }

  // Does nothing: the Worker times it, to know how far away this object is
  near() {}
  // How long a message takes to a screen and back
  lag(link, ms) { const w = this.links().find(w => this.who(w).link === link); if (w instanceof Stand) { w.net = ms; this.slow(w); } else if (w) this.patch(w, { lag: Math.max(0, Math.min(LAG_MAX, Math.round(ms) || 0)) }); }
  // For a screen that comes by requests, the time from an answer to its next request is the way there and back as well, with whatever is in between
  slow(w) { const ms = Math.max(w.net || 0, w.gap ?? 0); this.patch(w, { lag: Math.max(0, Math.min(LAG_MAX, Math.round(ms) || 0)) }); }
  async fetch(req) {
    const u = new URL(req.url);
    if (req.headers.get('Upgrade') === 'websocket') {
      if (!await this.exists()) return new Response('No quiz', { status: 404 });
      await this.visited(); await this.switches(u.searchParams.get('live') || u.pathname.slice(-5)); this.sweepLinks(); this.comes_(u.searchParams.has('again'));
      // Links that are still to take over count as well
      if (this.all().length >= 200 || this.links().filter(w => w.readyState === 1).length >= 260) return new Response('Too many screens', { status: 503 });
      const [client, server] = Object.values(new WebSocketPair());
      await this.arrive(server, req, u, u.searchParams.has('later'));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname.startsWith('/link/')) return this.link(req, u);
    if (u.pathname === '/keep') return this.keep(req);
    if (u.pathname.startsWith('/kept/')) return this.kept(u.pathname.slice(6));
    if (await this.exists()) await this.switches(); if (u.pathname.startsWith('/up/')) return this.keepPhoto(u.pathname.slice(4), req.headers.get('x-token') || '', req);
    if (!await this.exists() || !await this.opened_(u.searchParams.get('t'), req.headers.get('x-home'))) return notHere();
    return this.give(u.pathname.slice(1), req.headers.get('range'));
  }
  // A link has opened. later: a WebSocket that will take over from a screen already here, and says nothing until then. v: its page says who it is by itself
  async arrive(server, req, u, later, v = u.searchParams.has('v')) {
    const place = await this.placed(), home = await this.house(req.headers.get('x-home')), title = await this.title(); await this.shownAt(req.headers.get('x-home'), home); await this.circle();
    // One that hasn't taken over in twenty seconds is closed
    if (later) { this.unready.add(server); setTimeout(() => { if (this.unready.has(server)) try { server.close(4008, 'late'); } catch {} }, LATE); }
    if (server instanceof Stand) { this.stands.set(server.token, server); this.tend(); } else this.ctx.acceptWebSocket(server);
    // adr: a sum of its address that the purse counts reports by, for today
    const adr = this.offs?.salt ? (await sha(this.offs.salt + req.headers.get('x-home'))).slice(0, 12) : '';
    server.serializeAttachment({ at: Date.now(), ...place, dev: place.pid, ...(v ? { v: 1 } : {}), home, ...(adr ? { adr } : {}), link: req.headers.get('x-link') || '', up: `${u.origin}/up/${u.searchParams.get('live') || u.pathname.slice(-5)}` });
    if (later) return;
    if (!Door.shut(await this.door())) { await this.welcome(server); return this.count(); }
    // While the quiz is locked, or somebody's visit has been ended, a screen hears nothing until it has said which device it is
    this.crowd(); this.patch(server, { door: 'wait' }); server.send(JSON.stringify({ door: { t: title, wait: 1 }, place: place.pid + '.' + place.key, now: Date.now() }));
    if (!v) setTimeout(() => { if (this.who(server).door === 'wait' && server.readyState === 1) this.comes(server, {}).catch(e => console.error(e)); }, SILENT);
  }
  // The first message to a player's screen. near: somebody in the same home is in already, on something that isn't a television
  async welcome(w) {
    const m = await this.store.get(['frame', 'teams', 'quiz', 'buzzer', 'chat:all']), typed = await this.typed(), a = this.who(w), files = await this.ticket(a.dev || a.pid), party = await this.party(), room = await Rooms.first(this, w), place = await this.placeOf(a);
    // The quiz may have been locked in the meantime. Nothing is waited for from here on
    if (this.outside.has(w)) return;
    w.send(JSON.stringify({ frame: m.get('frame') || null, teams: (m.get('teams') || []).map(t => ({ id: t.id, n: t.n })), call: this.calls(), ...(Object.keys(this.offNow()).length ? { off: this.offNow() } : {}), ...(this.full_() ? { full: this.full_() } : {}), now: Date.now(), place, files, typed, ...(m.get('quiz').sides && m.get('quiz').sides !== 'teams' ? { sides: m.get('quiz').sides } : {}), ...(this.players().some(([o, x]) => o !== w && a.home && x.home === a.home && !x.tv && (x.team || x.n)) ? { near: 1 } : {}), ...(room ? { room: { first: room } } : {}), ...party }));
    const b = this.first(m.get('buzzer')); if (b.buzz) w.send(JSON.stringify(b)); this.patch(w, { told: undefined }); if (this.settled(a)) await this.greet(w);
  }
  // Who is here and what has been said to everybody, for a screen that has come in. One that has only opened the page hears neither. The first list a page gets is, for the page, whoever was here before
  // Who else is in a team, for its own screens, from everybody who plays (all): {l: their names, none: how many have given none}. One person on two devices is one. Everybody has names and teams by 'people', and hears no more than that
  mates(a, all) { const l = new Map(); for (const [, b] of all) if (b.team === a.team && b.pid !== a.pid) l.set(b.pid, b.n || l.get(b.pid) || ''); const n = [...l.values()]; return { l: n.filter(Boolean).slice(0, 60), none: n.filter(x => !x).length }; }
  async greet(w) { this.patch(w, { told: 1 }); const typed = await this.typed(), l = typed && await this.store.get('chat:all'), on = await this.circle(), people = this.folks(); this.toldPeople.set(w, JSON.stringify(people)); w.send(JSON.stringify({ people })); if (l?.length && !(on && this.isNew(this.who(w)))) w.send(JSON.stringify({ chats: plain(l) })); }

  // The first message to a control page, and what doesn't fit in it. runs: the service can run a quiz that runs itself
  async hello(role) {
    const s = this.store, quiz = await s.get('quiz'), typed = await this.typed(), chats = await s.get('chat:all'), more = { ...(await this.oneRoom() ? { room: { said: await this.oneRoom() } } : {}), door: this.view(await this.door()), files: await this.ticket('q-' + role), res: await this.resultsFor(role), ...await this.party(role === '*' ? 'main' : role), teams: await s.get('teams') || [], frame: bare(await s.get('frame')), sync: await s.get('sync') || null }, { answers, times, half, rest } = await this.gather(role);
    return { first: JSON.stringify({ host: true, runs: 1, role, answers, times, half, maker: await s.get('maker') || '', call: this.calls(), ...(this.may_() ? { allowed: this.may_() } : {}), ...(Object.keys(this.offNow()).length ? { off: this.offNow() } : {}), ...(this.full_() ? { full: this.full_() } : {}), now: Date.now(), typed, ...(typed && chats ? { chats: plain(chats) } : {}), people: this.folks(), ...((await this.reportsFor(role)).length ? { reports: await this.reportsFor(role) } : {}), ...more }), rest };
  }

  // ---- The second way in, for screens that can't open a WebSocket. Every request is a POST with the screen's token inside it
  // {open} lets a screen in, open 'again' one that was let go because the quiz was quiet. {s,got,w} fetches what is new, w 'stream' to leave the answer open. {s,n,m} brings messages, numbered from n. {s,now} brings a press that waits for nothing. {s,bye} leaves
  async link(req, u) {
    const say = (t, type = 'text/plain') => new Response(t, { headers: { ...CORS, 'content-type': type, 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } });
    const came = Date.now(), t = await req.text(); if (t.length > TAKE) return json({ error: 'size' }, 413); let b; try { b = JSON.parse(t); } catch {} if (!b || typeof b !== 'object') return json({ error: 'json' }, 400);
    if (b.open) {
      if (!await this.exists()) return json({ error: 'No quiz' }, 404);
      await this.visited(); await this.switches(u.pathname.slice(-5)); this.sweepLinks(); this.comes_(b.open === 'again'); if (this.all().length >= 200) return json({ error: 'Too many screens' }, 503);
      const w = new Stand(w => this.bye(w)); w.old = b.open === 'again'; await this.arrive(w, req, u, false, !!b.v); const r = say(w.line({ s: w.token }) + w.rest()); r.headers.set('x-new', '1'); return r;
    }
    const w = typeof b.s === 'string' && this.stands.get(b.s); if (!w) return json({ gone: true }, 410);
    w.seen = came; if (Number.isInteger(b.got)) w.had(b.got);
    if (b.bye) { w.close(1000); this.stands.delete(w.token); return json({ ok: true }); }
    if (typeof b.now === 'string') { if (/^\{"buzz":/.test(b.now) && b.now.length < 200 && w.readyState === 1) await this.webSocketMessage(w, b.now); return json({ ok: true }); }
    if (Array.isArray(b.m)) {
      // One request after another. A message that has come before is left out
      await (w.turn = w.turn.then(async () => { for (let i = 0; i < b.m.length; i++) if (b.n + i > w.up && w.readyState === 1) { w.up = b.n + i; await this.webSocketMessage(w, b.m[i]); } }).catch(e => console.error(e)));
      return json({ up: w.up });
    }
    if (w.told && !w.hold && w.readyState === 1) { w.gap = Math.min(w.gap ?? 1e4, came - w.told); w.told = 0; this.slow(w); }
    return b.w === 'stream' ? say(w.stream(), 'text/event-stream') : say(await w.wait());
  }
  // Looks after those screens while there are any: one that has stopped asking has gone, and a quiz that nobody has touched for hours lets them go so that it can sleep
  tend() {
    this.tending ||= setTimeout(async () => {
      this.tending = null; await this.touch(); if (await this.letGo()) return; const now = Date.now(), stir = await this.store.get('stir') || 0;
      for (const [k, w] of this.stands) {
        if (w.readyState !== 1) { if (now - w.seen > AWOL) this.stands.delete(k); }
        else if (this.outside.has(w) && now - w.at > OUTSIDE_FOR) w.close(4003, 'outside');
        else if (!w.hold && now - w.seen > AWOL) { w.close(4008, 'asleep'); this.stands.delete(k); }
        else if (now - Math.max(stir, this.stirred || 0, w.old ? 0 : w.at) > QUIET && now - w.at > 20000) w.close(4009, 'quiet');
      }
      if (this.stands.size) this.tend();
    }, 5000);
  }
  // A WebSocket takes over from a screen that came by requests, with its team, its place and everything it hasn't had yet
  async takeOver(ws, m) {
    const w = this.stands.get(m.move); if (w) await w.turn;
    if (!w || w.readyState !== 1 || this.who(ws).team || this.who(ws).host) return ws.send('{"moved":null}');
    w.had(m.got | 0); const rest = w.out, { link, lag } = this.who(ws); ws.serializeAttachment({ ...this.who(w), link, lag: lag ?? this.who(w).lag });
    for (const l of [this.budget, this.heard, this.fresh, this.newest]) if (l.has(w)) l.set(ws, l.get(w));
    if (this.driver?.ws === w) this.driver.ws = ws;
    this.unready.delete(ws); this.left.add(w); this.stands.delete(w.token); w.pass(ws); ws.send(JSON.stringify({ moved: rest })); this.count();
  }

  // ---- A quiz that runs itself, run from here (self.js). Its controls are open while the shared state says so ('auto' in sync: on, and self for one that has been given to the service), from the start of the quiz to its last screen
  async runs() {
    if (byItself(await this.store.get('sync')) !== 2) { if (this.self && !this.self.busy) { this.self.close(); this.self = null; } return; }
    if (this.self?.gone) { this.self.close(); this.self = null; } if (this.rests > Date.now()) return;
    if (!this.self) { const me = this.self = new Self(this); try { await (me.opening = me.open()); } catch (e) { console.error(e); if (this.self === me) await this.fell(); return; } me.again(); } else await this.self.opening;
  }
  // Something went wrong in a step. It is tried again from what is stored, a little later each time, and after three times the quiz goes back to being run from a quizmaster's page
  async fell() {
    this.self?.close(); this.self = null; this.store.forget(); this.falls = (this.falls || 0) + 1; const ms = 2000 * 3 ** this.falls; this.rests = Date.now() + ms - 500;
    if (this.falls > 3) { this.falls = 0; const y = await this.store.get('sync'); await this.change([[['auto', 'self'], null]]); return this.turn(y?.who || 'main'); }
    await this.wake('step', Date.now() + ms);
  }
  // When the next step is due. A near one is waited for here, with the alarm behind it
  async stepAt(at) {
    if (!this.self) return; const now = Date.now(); this.self.wait(at - now < NEAR ? at : Infinity);
    if (at === Infinity) this.due.step = Infinity; else if (at - now >= NEAR) await this.wake('step', at); else if (!(this.set > at && this.set < at + 9e4)) await this.wake('step', at + RESCUE);
    await this.runs(); await this.carrying();
  }
  // Whether anybody can see the quiz. hid on a screen: 1 its page is hidden or its phone locked, 2 it hasn't answered, 0 it is there, and nothing for a page of the version before, which doesn't say
  watched() { return this.all().some(w => !this.who(w).hid); }
  // When the last page has gone or been hidden, televisions included, no step goes by any more: five seconds later, or when the next one is due, the quiz pauses and says that nobody was there (`alone` in site/run.js). An interval goes on to its end. Whoever is back within two minutes finds it going on where it was. After that it waits for somebody to carry on.
  // `alone` is told since when, so that a question has the time again that it had then. at: when the last page went, if it has just gone. due: a step is about to be made. gone: {at: from when the time counts, l: the devices that were in, once it stands still}
  async nobody(at, due) {
    this.due.gone = Infinity; const m = await this.store.get(['sync', 'frame', 'gone']), y = m.get('sync'), f = m.get('frame'), now = Date.now(); let e = m.get('gone'); if (byItself(y) !== 2 || y.brk || y.done?.at || y.auto.paused) return;
    if (this.watched()) { if (e) await this.store.delete('gone'); return; }
    const end = f?.k === 'interval' && +y.end || 0, from = Math.max(at || e?.at || now, end), when = end || from + STILL; if (from !== e?.at) await this.store.put('gone', e = { at: from }); if (now < when - 50 && !(due && !end)) return this.wake('gone', when);
    await this.store.put('gone', { ...e, l: Object.keys((await this.door()).in) }); await this.runs(); this.self?.steer('alone', Math.min(e.at, now));
  }
  // Before a step is made. When nobody has said a word for a while the pages are asked whether they are there, and a step that nobody would see isn't made: a phone that has lost its network finds the quiz where it was
  async seen(due) {
    if (!this.watched()) return this.nobody(0, due); const quiet = () => this.all().every(w => { const a = this.who(w); return a.hid || a.hid === 0 && Date.now() - this.heardAt(w) > WORD; }); if (!due || !quiet()) return; const y = await this.store.get('sync'); if (byItself(y) !== 2 || y.auto.paused) return;
    const l = this.all().filter(w => this.who(w).hid === 0), at = Math.max(...l.map(w => this.heardAt(w))); let t; await new Promise(r => { this.word = r; t = setTimeout(r, WORD); this.tell(a => a.hid === 0, { there: 1 }); }); clearTimeout(t); this.word = null; if (!quiet()) return;
    for (const w of l) this.patch(w, { hid: 2 }); return this.nobody(at, due);
  }
  // While it stands still for that. Later than two minutes somebody who was in may carry on when none of those who run it is there, with a page that can be seen: their pages hear {carry: 1}, and 0 when it is no longer so
  async carrying() {
    const y = await this.store.get('sync'), on = !!(y?.auto?.paused && y.auto.alone); if (!on && this.carries === false) return; this.carries = on; const l = this.all(), e = on && await this.store.get('gone');
    if (e && this.watched() && Date.now() < e.at + GONE) { await this.runs(); return void this.self?.steer('pause', false); }
    const who = e && !l.some(w => { const a = this.who(w); return (a.host || a.as) && !a.hid; }) && e.l || []; for (const [w, a] of this.players()) { const may = who.includes(a.dev || a.pid); if (may !== !!a.carry) { this.patch(w, { carry: may ? 1 : undefined }); try { w.send(JSON.stringify({ carry: may ? 1 : 0 })); } catch {} } }
  }
  // Whoever steers it: a control page, or a quizmaster's page as a player. n: the name everyone is told
  async steer(me, m) {
    const s = this.store, role = me.host ? me.role : me.as, y = await s.get('sync'), quiz = await s.get('quiz'); if (!role || !m || typeof m.do !== 'string' || (role !== 'main' && role !== (y?.who || 'main'))) return;
    await this.runs(); if (!this.self) return; const n = said((role === 'main' ? quiz.me : (await s.get('masters') || []).find(x => x.id === role)?.n) || me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n, 40);
    if (m.do === 'reading') return this.self.reading(+m.v || 0);
    if (m.do === 'goto' && Number.isInteger(m.v?.p) && Number.isInteger(m.v.i) && m.v.p >= 0 && m.v.i >= 0) return this.self.steer('goto', m.v.p, m.v.i);
    if (['pause', 'skip', 'next', 'prev', 'peek', 'reveal', 'right', 'wrong'].includes(m.do)) this.self.steer(m.do, ...(m.do === 'pause' ? [!!m.v, n] : []));
  }

  // ---- Live
  who(w) { return w.deserializeAttachment() || {}; }
  patch(w, o) { w.serializeAttachment({ ...this.who(w), ...o }); }
  links() { return this.stands.size ? [...this.ctx.getWebSockets(), ...this.stands.values()] : this.ctx.getWebSockets(); }
  // Every screen there is, and the ones that are in
  every() { return this.links().filter(w => w.readyState === 1 && !this.left.has(w) && !this.unready.has(w)); }
  all(not) { return this.every().filter(w => w !== not && !this.outside.has(w)); }
  tell(test, o, not) { const t = typeof o === 'string' ? o : JSON.stringify(o); for (const w of this.all(not)) if (test(this.who(w))) try { w.send(t); } catch {} if (this.self && this.self.ws !== not && test({ host: true, role: '*' })) this.self.hear(t); }
  count(leaving) { this.tell(w => w.host, { players: this.all(leaving).filter(w => !this.who(w).host).length }, leaving); }
  // Screens that have said nothing for two and a half minutes have gone, whatever their link says
  sweepLinks() {
    const now = Date.now(); if (now - this.swept < 20000) return; this.swept = now;
    for (const w of this.every()) {
      if (now - this.heardAt(w) > 150000) { const at = this.heardAt(w); try { w.close(4008, 'asleep'); } catch {} this.bye(w, at); }
    }
  }
  // When a screen last said anything, if only that it is there. team: any screen of a team. maker: any page of the main quizmaster
  heardAt(w) { return Math.max(this.who(w).at || 0, this.heard.get(w) || 0, w instanceof Stand ? (w.hold ? Date.now() : w.seen) : +this.ctx.getWebSocketAutoResponseTimestamp(w) || 0); }
  lately({ team, maker }) { return this.all().reduce((at, w) => { const a = this.who(w); return (maker ? a.host ? a.role === 'main' : a.as === 'main' : !a.host && a.team === team) ? Math.max(at, this.heardAt(w)) : at; }, 0); }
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
    if (typeof m?.move === 'string') return this.takeOver(ws, m);
    if (this.unready.has(ws)) return;
    if (!m || typeof m !== 'object' || !await this.exists() || !this.spare(ws, 300, host ? 60 : 20, host ? 1 : 1 + Math.floor(text.length / 4000))) return;
    await this.switches(String(this.who(ws).up || '').slice(-5)); this.heard.set(ws, Date.now()); this.sweepLinks(); if (this.who(ws).hid === 2) this.patch(ws, { hid: 0 }); this.word?.();
    if ('hid' in m) { this.patch(ws, { hid: m.hid ? 1 : 0 }); if (this.watched()) await this.carrying(); else await this.nobody(Date.now()); return; }
    if (typeof m.key !== 'string' && typeof m.as !== 'string' && await this.letGo()) return;
    // When somebody last did something, kept to the nearest ten minutes. Coming back after a gap isn't doing something
    if (!('key' in m || 'as' in m || 'name' in m || 'join' in m || 'rtc' in m || 'in' in m || this.outside.has(ws))) { const now = Date.now(); if (now - (this.stirred || 0) > 600000) await this.store.put('stir', now); this.stirred = now; }
    // Whatever goes wrong with one message, the next starts from what is stored
    // The controls of a quiz that the service runs are opened first, so that they hear of it
    try { if (!('ping' in m)) await this.runs(); await this.message(ws, m); await this.carrying(); } catch (e) { this.store.forget(); console.error(e); return; }
    // A control page that numbers its messages hears that each one has been stored
    if (Number.isInteger(m.n) && this.who(ws).host && !this.outside.has(ws)) try { ws.send(JSON.stringify({ got: m.n })); } catch {}
  }
  async message(ws, m) {
    // Which device a page is comes before anything it says after that
    if (m.in && typeof m.in === 'object') { const p = this.comes(ws, m.in); this.saying.set(ws, p); try { return await p; } finally { if (this.saying.get(ws) === p) this.saying.delete(ws); } }
    if (this.saying.has(ws)) await this.saying.get(ws).catch(() => {});
    if (this.outside.has(ws) && !await this.knocks_(ws, m)) return;
    const me = this.who(ws), s = this.store;
    if (typeof m.key === 'string') {
      const role = await this.opens(m.key);
      if (!role) return ws.close(4001, 'wrong key');
      this.patch(ws, { host: true, role, door: undefined });
      const { first, rest } = await this.hello(role); ws.send(first);
      const b = this.first(await s.get('buzzer')); if (b.buzz) ws.send(JSON.stringify(b));
      for (const x of rest) ws.send(x);
      this.count(); { const y = await s.get('sync'); if (y?.auto?.on && (y.who || 'main') === role) await this.turn(role); }
      if (await this.circle()) { if (this.newcomers().length) this.doors(await this.door()); this.gathered(); }
      return this.people();
    }
    // A quizmaster who is also playing on this device
    if (typeof m.as === 'string') {
      const role = await this.opens(m.as);
      if (role) { this.patch(ws, { as: role }); await this.runner(ws); if (role === 'main' && this.who(ws).team) await this.maker(this.who(ws).team); await this.noted(ws); ws.send(JSON.stringify({ as: role, n: (await s.get('masters') || []).find(x => x.id === role)?.n || '' })); { const l = await this.reportsFor(role); if (l.length) ws.send(JSON.stringify({ reports: l })); } { const d = await this.door(); if (this.view(d).asks.length) { this.toldNew.delete(ws); this.doors(d); } } await this.turn((await s.get('sync'))?.who || 'main', ws); await this.pair(ws); if (me.rtc) await this.people(); if (await this.circle()) this.gathered(); }
      return;
    }
    if (m.report) return me.host ? undefined : this.report(ws, m.report);
    if (m.reports && typeof m.reports === 'object') { const r = me.host ? me.role : me.as; if (r && (await this.reportsFor(r)).some(x => x.id === m.reports.done)) await this.reported([], m.reports.done); return; }
    if (m.newcomers && typeof m.newcomers === 'object') { const r = me.host ? me.role : me.as, c = await this.circle(); await s.get(['sync', 'keyless']); return r ? r === 'main' || r === ((await s.get('sync'))?.who || 'main') ? this.letCall(m.newcomers) : undefined : c?.in[me.dev || me.pid]?.f && this.firsts() ? this.letCall(m.newcomers, true) : undefined; }
    if (m.rtc) return this.rtc(ws, m.rtc);
    if ('room' in m) return Rooms.hear(this, ws, m.room, me.host ? me.role === 'main' || me.role === ((await s.get('sync'))?.who || 'main') : me.as === 'main');
    if (me.host) {
      // Nobody can begin a quiz while the month has no room for it. The controls are put back to the start, and hear why
      const waits = (Array.isArray(m.ops) || m.frame) && await this.waits_(); if (waits && (m.frame && !['hold', 'card', 'board'].includes(m.frame.k) || m.ops?.some?.(begins))) ws.send(JSON.stringify({ full: waits }));
      if (Array.isArray(m.ops)) {
        const sync = await s.get('sync') || {}, was = sync.who, free = me.role === '*' || me.role === 'main' || !was || was === me.role, all = m.ops.slice(0, 3000); let ops = all.filter(o => Array.isArray(o) && Array.isArray(o[0]) && !(waits && begins(o))).filter(([p]) => free || ['marks', 'pts', 'left', 'hits', 'wit', 'tp', 'tn', 'order', 'drop', 'extra', 'keep'].includes(p?.[0])); const before = JSON.stringify([sync.order, sync.tn]), ran = byItself(sync), counted = ops.filter(([p]) => COUNTED.has(p[0]));
        for (const o of ops) if (!counted.includes(o)) setAt(sync, ...o);
        // Points come from one place: the service while it runs the quiz, or else a page that has every answer and mark there is
        const fit = !counted.length || (me.role === '*' || byItself(sync) !== 2) && await this.sound(ws, me, m.from, sync);
        if (fit) for (const o of counted) setAt(sync, ...o); else ops = ops.filter(o => !counted.includes(o));
        if (JSON.stringify(sync).length > 1000000) throw new Error('state too big');
        if (ops.length) await s.put('sync', sync); if (ops.some(([p]) => p[0] === 'pos') && !this.ring?.at && (await this.circle(true))?.at) this.gathered();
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
        if (byItself(sync) !== ran) await this.turn(sync.who || 'main');
        if (sync.who !== was) {
          await s.put('before', was || 'main'); await this.passed(sync.who);
        }
        if (me.role !== '*' && ops.length) await this.runs();
      }
      // Only the quizmaster whose turn it is changes players' screens, apart from the card that hands over
      if (m.frame) {
        const who = (await s.get('sync'))?.who || 'main', f = m.frame, size = JSON.stringify(f).length, big = size > FRAME_MAX || size * this.all().length > SENT_MAX;
        if (big) ws.send(JSON.stringify({ big: true }));
        if (!big && !(waits && !['hold', 'card', 'board'].includes(f.k)) && (me.role === '*' || !this.self) && !this.echo(ws, me) && (me.role === '*' || me.role === who || (f.k === 'card' && (me.role === 'main' || me.role === await s.get('before'))))) {
          const quiz_ = await s.get('quiz'), rounds = quiz_.rounds, own = id => { const r = rounds.find(r => r.id === base(id)); return !!r && holds(me.role, r); };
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
          if (f.clues?.ask) { const r = rounds.find(r => r.id === f.clues.id && (r.late || (r.open || quiz_.open) === 'end') && begun.includes(r.id)); f.clues = r ? { id: r.id, n: f.clues.n, q: r.q.filter(full).map(q => q.t) } : undefined; }
          // Clips from other quizmasters' rounds are added to the ones players fetch early
          const shown = { ...f }, next = f.next; delete shown.next;
          if ((await s.get('masters'))?.length) {
            const quiz = await s.get('quiz');
            for (const [k, clip, most] of [['ahead', true, 12], ['pics', false, 40]]) {
              const l = [...(f[k] || [])];
              for (const r of quiz.rounds) if (r.id === next && !holds(me.role, r)) for (const q of [...(r.eg || []), ...(r.q || []), r.bonus]) if (media(q) && (q.m.k !== 'pic') === clip && !l.some(x => x.id === q.m.id)) l.push({ k: q.m.k, id: q.m.id });
              shown[k] = l.slice(0, most);
            }
          }
          if (Array.isArray(f.open)) shown.open = await this.choices(f.open, me.role, begun, asked);
          const open = (shown.open || []).map(({ id, k, only, late, to }) => ({ id, k, ...(only === undefined ? {} : { only }), ...(late ? { late } : {}), ...(to ? { to } : {}) }));
          await s.put({ frame: shown, open, ...await this.opening(open) });
          this.tell(w => !w.host, { frame: shown }); this.tell(w => w.host, { frame: bare(shown) }, ws);
          await this.stale(shown); await this.letOut();
          // Whoever was still typing the truth as the vote began hears of it now
          if (f.y && f.phase === 'vote' && !f.ans && f.rid) { const l = []; for (const team of await this.answered()) { const v = (await this.said(team))[f.rid]?.[f.i]; if (v) l.push([team, v]); } await this.truths(String(f.rid), +f.i, l); }
          // The buzzer is always the one on the screen, whichever of the quizmaster's pages opened it
          const z = f.buzz, b = await s.get('buzzer'); if ((me.role === who || me.role === '*') && z?.on && !z.who && !f.ans && z.id && (!b?.on || b.id !== String(z.id).slice(0, 40))) await this.buzzer({ on: true, id: z.id, out: z.out }, who);
        }
      }
      if (m.res && typeof m.res === 'object') { const y = await s.get('sync') || {}; if ((me.role === '*' || byItself(y) !== 2) && await this.sound(ws, me, m.from, y)) await this.results(me, m.res); return; }
      if (m.door && typeof m.door === 'object') return this.keeper(ws, me, m.door);
      if (m.party && me.role === 'main') return this.hosted(m.party);
      if (m.steer) return this.steer(me, m.steer);
      if ('hush' in m) return me.role === ((await s.get('sync'))?.who || 'main') || me.role === 'main' ? this.hush(!!m.hush) : undefined;
      // The teams that everyone else is waiting for, from whoever has the controls
      if ('waits' in m) { if (me.role === '*' || me.role === ((await s.get('sync'))?.who || 'main')) this.tell(w => !w.host || me.role === '*' && w.role !== '*', { waits: m.waits && Array.isArray(m.waits.l) ? { l: m.waits.l.slice(0, 200).map(x => String(x).slice(0, 12)), ...(Array.isArray(m.waits.s) && m.waits.s.length ? { s: m.waits.s.slice(0, 200).map(x => String(x).slice(0, 12)) } : {}), ...(Array.isArray(m.waits.a) && m.waits.a.length ? { a: m.waits.a.slice(0, 200).map(x => String(x).slice(0, 12)) } : {}), ...(m.waits.go ? { go: 1 } : {}), ...(m.waits.n > 0 ? { n: m.waits.n | 0 } : {}) } : null }); return; }
      if ('together' in m) { if (me.role === '*') { const t = await this.talking(); if (!!t.team !== !!m.together) await this.teamTalk(t, !!m.together); } return; }
      // A control page asks whether it has every answer to a round, when it is about to be marked. s: the sum of those it has
      if (m.sure && typeof m.sure.r === 'string') {
        const l = await this.gather(me.role, m.sure.r), QZ = (await import('./kinds.js')).default; if (QZ.sumOf(l.answers, m.sure.r) !== m.sure.s) await this.again(ws, me, m.sure.r, l); return;
      }
      // How many questions of each round each team has answered, for a quizmaster who can't see the answers
      if (m.still) {
        const still = {}, on = Object.keys(await s.get('asked') || {}); for (const id of on) if (!EXTRA.test(id)) still[id] = {};
        for (const team of await this.answered()) { const all = await this.said(team), open = await s.get('half:' + team) || {}; for (const id in still) still[id][team] = Object.entries(all[id] || {}).filter(([q, t]) => t.trim() && !open[id + '/' + q]).length; }
        return ws.send(JSON.stringify({ still }));
      }
      if (m.here) return ws.send(JSON.stringify({ here: this.here(), people: this.everyone() }));
      if (m.chat) return this.chat(ws, m.chat);
      if (typeof m.unsay === 'string') return this.unsay(m.unsay);
      if (m.buzzer || 'secret' in m || Array.isArray(m.sides)) {
        const who = (await s.get('sync'))?.who || 'main'; if (me.role !== '*' && me.role !== who && !(m.sides && me.role === 'main')) return;
        if (m.buzzer && !this.echo(ws, me)) await this.buzzer(m.buzzer, me.role === '*' ? who : me.role);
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
        // It goes to one person, so in a children's quiz nothing in it is what somebody typed
        { const z = await s.get('quiz'); if (z.young) Object.assign(offer, { n: 'The quizmaster', name: `round ${z.rounds.indexOf(z.rounds.find(x => x.id === r.id)) + 1}` }); }
        await s.put('offer', offer);
        for (const w of this.all()) if (this.spot(w) === to) this.invite(w, offer);
        return;
      }
      if (m.clear && me.role === 'main') {
        // What was cleared is remembered as old, so a phone that was away can't bring it back
        for (const team of await this.answered()) { const a = await this.said(team), old = await s.get('h:' + team) || {}; for (const r in a) for (const q in a[r]) this.older(old, r + '/' + q, a[r][q]); await s.put('h:' + team, old); }
        await this.secret(null); this.race = null;
        const gone = ['begun', 'asked', 'offer', 'opened', 'buzzer', 'may', 'asking', 'vol', 'page', 'seal', 'from', 'held', 'hush', 'oneroom', 'screens', 'reports'];
        for (const prefix of ['a:', 'l:', 'w:', 't:', 'd:', 'r:', 'half:', 'chat:']) gone.push(...(await s.list({ prefix })).keys());
        await s.delete(gone); await this.dropPhotos([...(await s.list({ prefix: 'u:' })).keys()].map(k => k.slice(2)));
        const talk = await s.get('talk'); if (talk?.team) await this.teamTalk(talk, false);
        // Nobody begins muted or hidden because somebody was last time
        if (talk && (talk.quiet || talk.held?.length || talk.hidden?.length)) { await s.put('talk', { ...await s.get('talk'), quiet: false, held: [], hidden: [] }); await this.people(); }
        { const c = await s.get('circle'); if (c) { await s.put('circle', { ...c, at: 0 }); await this.tellNew(); this.gathered(); } }
        this.tell(() => true, { cleared: true }); await this.locked(false, true);
      }
      return;
    }
    if (typeof m.name === 'string') return this.called(ws, m);
    // While the service runs the quiz: a quizmaster who plays on this page steers it, a team that has finished asks to go on without those still writing, and a screen says that what it was playing is over
    if (m.steer) return me.as ? this.steer(me, m.steer) : undefined;
    if (m.pen && me.team) await this.pens(ws);
    if (m.carry) { await this.carrying(); if (!this.who(ws).carry) return; await this.runs(); return this.self?.steer('pause', false, said(me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n, 40)); }
    if (m.onward || m.ended) { await this.runs(); if (!this.self) return; if (m.onward) { if (me.team) this.self.steer('onward', me.team, m.onward); } else if (Number.isFinite(m.ended)) this.self.steer('ended', m.ended, me.pid, new Set(this.players().map(([, a]) => a.pid)).size); return; }
    if (m.party) return this.guest(ws, m.party);
    if (m.buzz) return this.press(ws, m.buzz);
    if (m.chat) return this.chat(ws, m.chat);
    if (m.up) return this.askPhoto(ws, m.up);
    // Leaving on purpose: everyone is told. The team keeps its answers and points, and what it was writing counts as it stands
    if (m.bye) {
      const n = me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '', last = !!me.team && !this.players().some(([w, a]) => w !== ws && a.team === me.team);
      if (last && await s.get('half:' + me.team)) await s.delete('half:' + me.team); await this.unwish(me); if (me.rtc) await this.rtc(ws, { op: 'leave' }); this.tell(w => this.in_(w), { bye: { n, ...(last ? { team: me.team } : {}) } }, ws); try { ws.close(1000, 'bye'); } catch {} return this.bye(ws);
    }
    // Hello from one player to another who has just come in, by the name of somebody who is here
    if (typeof m.wave === 'string') {
      const b = this.fresh.get(ws) || {}, now = Date.now(); this.fresh.set(ws, b); b.v = (b.v || []).filter(t => now - t < 10000); if (b.v.length >= 4) return; b.v.push(now);
      const n = me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '', to = said(m.wave, 40), low_ = x => String(x || '').toLowerCase(), here = this.players().some(([, a]) => low_(a.n) === low_(to) || a.team && low_((this.store.map.get('teams') || []).find(t => t.id === a.team)?.n) === low_(to)); if (n && to && here) this.tell(w => !w.host && this.settled(w), { wave: { n, to } }); return;
    }
    // A player who can't hear the questions asks to see them. It goes to the quizmasters, once in ten seconds from each screen
    if (m.want === 'words') {
      const b = this.fresh.get(ws) || {}, now = Date.now(); this.fresh.set(ws, b); if (now - (b.want || 0) < 10000) return; b.want = now;
      return this.tell(w => w.host, { want: { id: me.team || '', n: me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '' } });
    }
    // What a player heard in the sound test goes to the quizmasters
    if (['both', 'music', 'clip', 'none'].includes(m.heard)) return this.tell(w => w.host, { heard: { id: me.team || '', n: me.rtc?.n || me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '', v: m.heard } });
    // A reaction from a player goes to every screen, a few a second at most from each
    if (Number.isInteger(m.react) && m.react >= 0 && m.react < 8) {
      const b = this.fresh.get(ws) || {}; this.fresh.set(ws, b); const now = Date.now(); b.r = (b.r || []).filter(t => now - t < 3000);
      if (b.r.length < 6) { b.r.push(now); this.tell(w => this.in_(w), { react: { k: m.react, n: me.rtc?.n || me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '' } }); }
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
        this.patch(ws, { as: id }); await this.runner(ws); ws.send(JSON.stringify({ as: id, key, n: n.slice(0, 30) }));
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
      const there = teams.find(t => t.id === m.join.id) || (n && teams.find(t => t.n.toLowerCase() === n.toLowerCase()));
      if (there && await this.guarded(ws, there)) return this.wish(ws, there, said(m.join.me, 30));
      const t = there || (n && await this.enrol(teams, n));
      if (!t) return ws.send(JSON.stringify({ team: null }));
      await this.unwish(this.who(ws)); await this.enter(ws, t); await this.remember(ws);
      await this.asked(ws);
    } else if (m.ans && me.team) return this.answer(ws, me, m.ans);
    // Four of sixteen words, to hear whether they belong together
    else if (m.try && me.team) return trying(this, (await import('./kinds.js')).default, ws, me, m.try);
    // From somebody in a team, about a person who would like to join it: {yes: id} or {no: id}. From that person, {off: 1}
    else if ('hush' in m && me.as === 'main') return this.hush(!!m.hush);
    else if (m.wants && typeof m.wants === 'object') { if (m.wants.off) { await this.unwish(me); return ws.send(JSON.stringify({ wait: null })); } const n = me.n || (await s.get('teams') || []).find(t => t.id === me.team)?.n || '', own = Object.values(await s.get('wants') || {}).some(x => x.id === String(m.wants.yes || m.wants.no) && x.team === me.team); return own ? this.wished(m.wants, x => !!me.team && x.team === me.team) : this.wished(m.wants, x => this.vouchers(x).includes(ws), n); }
    // Leaves a team that was joined by mistake. One that nobody is in any more goes, unless it has answers or points
    else if (m.leave && me.team) {
      { const f = { ...await s.get('from') }; f[me.dev || me.pid] = me.team; await s.put('from', f); } this.patch(ws, { team: undefined }); if (me.lone) { this.patch(ws, { lone: undefined }); this.lonely(); } await s.put('folk', (await s.get('folk') || []).map(p => p.id === me.pid ? { ...p, team: '', from: undefined } : p)); await this.noted(ws);
      ws.send(JSON.stringify({ secret: null })); await this.empty(new Set([me.team])); this.gathered(); if (me.rtc) this.people();
    }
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
  // Puts a device in a team, with its secret and what that team has said since the device came, or everything for one that somebody has let in
  async enter(ws, t) {
    const me = this.who(ws), was = me.team || (await this.store.get('from'))?.[me.dev || me.pid]; if (was && was !== t.id) await this.sealed_(me, was, t.id);
    this.patch(ws, { team: t.id }); await this.runner(ws); if (me.as === 'main') await this.maker(t.id); await this.belongs(me, t.id); await this.noted(ws); await this.pair(ws);
    const seal = (await this.store.get('seal'))?.[me.dev || me.pid], mine = await this.said(t.id), hid = []; if (seal) for (const k in seal) { const x = k.lastIndexOf('/'), r = k.slice(0, x), q = k.slice(x + 1); if (await this.open_(r, +q)) { hid.push(k); if (mine[r]) delete mine[r][q]; } }
    ws.send(JSON.stringify({ team: { id: t.id, n: t.n }, ...(hid.length ? { sealed: hid } : {}), mine, half: await this.store.get('half:' + t.id) || {}, res: await this.store.get('r:' + t.id) || {} }));
    const x = await this.store.get('secret'), chats = await this.typed() ? await this.spoken(this.who(ws)) : [], on = await this.circle();
    // Somebody who has come from another team hears what is said from now on, and no secret that is out already
    const moved = !!was && was !== t.id;
    ws.send(JSON.stringify({ secret: x?.to === t.id && !moved ? this.told_(x, this.who(ws)) : null }));
    { const l = this.wishes_(await this.store.get('wants'), t.id); if (l.length) { const t_ = JSON.stringify({ wants: l }); this.fresh.set(ws, { ...this.fresh.get(ws), wants: t_ }); ws.send(t_); } }
    if (chats.length && !(on && this.isNew(this.who(ws)))) ws.send(JSON.stringify({ chats: plain(chats) }));
    const may = await this.store.get('asking') && (await this.store.get('may'))?.[t.id]; if (may !== undefined && may !== false) ws.send(JSON.stringify({ mine_may: may }));
    this.gathered(); if (this.who(ws).rtc) this.people();
  }

  // ---- Joining a team that somebody is in, which takes a yes from one of them or from the quizmaster. A team's answers are sent to whoever is in it, so nobody is in before that.
  // 'with': {team: {device: since when it may have what the team says: 1 for somebody whom the team or a quizmaster has let in and who had been in no other, -1 for a team that it has been in and isn't now, and otherwise when it came}}. Those who were taken out of the quiz are under '-', whatever team it was. 'wants': {device: {team, n name, id its place in the list of people, from the team it is in, at, k how many times, no}}.
  // 'seal': {device: {round/question: 1}}, what was open and answered when it changed teams: it can neither see nor change those. 'from': {device: the team it left}
  // A device comes into a team. It goes by where the device has been, whether it has left that team or its page is loaded again: one that has been in another since has what is said from now on
  async belongs(me, team) {
    const w = { ...await this.store.get('with') }, k = me.dev || me.pid, at = w[team]?.[k] || 0, been = Object.keys(w).filter(o => o !== team && w[o][k]), stays = at > 1 ? !been.some(o => w[o][k] > at) : at === 1 && !been.length;
    if (stays && been.every(o => w[o][k] < 0)) return; for (const o of been) w[o] = { ...w[o], [k]: -1 }; w[team] = { ...w[team], [k]: stays ? at : Date.now() }; await this.store.put('with', w);
  }
  async guarded(ws, t) {
    const s = this.store, me = this.who(ws), k = me.dev || me.pid; if (me.team === t.id || me.as === 'main' || (await s.get('quiz')).answers !== 'phones') return false;
    if ((await s.get('with'))?.[t.id]?.[k] || (await this.door()).in[k]?.t === t.id || (await s.get('folk') || []).some(p => p.id === k && p.team === t.id)) return false;
    // A team that has answers and no record of who gave them is from before there was one: whoever comes back to it in the next ten minutes is let in
    const had = (await s.get('with'))?.[t.id]; if (had?.['*'] > Date.now()) return false;
    if (!had && (await this.answered()).has(t.id)) { await s.put('with', { ...await s.get('with'), [t.id]: { '*': Date.now() + 6e5 } }); return false; }
    // A name in the list that nobody has used and nothing belongs to is anybody's
    const there = this.players().some(([w, a]) => w !== ws && a.team === t.id && (a.dev || a.pid) !== k), sync = await s.get('sync') || {}; if (there || Object.keys((await s.get('with'))?.[t.id] || {}).length) return true;
    return (await this.answered()).has(t.id) || Object.values(sync.pts || {}).some(l => l?.[t.id]) || Object.values(sync.tp?.[t.id] || {}).some(v => v !== '' && v !== null && v !== 0);
  }
  async wish(ws, t, n) {
    const s = this.store, me = this.who(ws), k = me.dev || me.pid, l = { ...await s.get('wants') }, had = l[k], name = n || me.n || (me.rtc && !me.rtc.tv ? me.rtc.n : '') || '', from = me.team || '', again = had?.team === t.id;
    const say = o => ws.send(JSON.stringify({ wait: { id: t.id, n: t.n, ...o } }));
    if (again && !had.no) return say({}); if (again && had.k >= 3) return say({ no: 1, over: 1 }); if (Object.keys(l).length >= 100) return say({ no: 1 });
    l[k] = { team: t.id, n: name, id: me.pid, from, at: Date.now(), k: again ? had.k + 1 : 1, ...(me.tv ? { tv: 1 } : {}) }; await s.put('wants', l); await this.later(); say({}); await this.wishes();
    // The quizmaster hears of it when nobody in the team has answered for a while
    setTimeout(() => this.wishes(), 20500);
  }
  // When nobody in a team is there to say yes, somebody in another team can say that it's them, and everybody is told who said so: at once when no quizmaster's controls are open, or after a while. It isn't asked of the team they came from, nor of anybody in the same home
  vouchers(x) {
    const l = this.players(), at = l.filter(([, a]) => a.pid === x.id), k = at[0]?.[1].dev || x.id; if (l.some(([, a]) => a.team === x.team && (a.dev || a.pid) !== k)) return [];
    if (Date.now() - x.at < 20000 && this.all().some(w => this.who(w).host)) return [];
    const home = at[0]?.[1].home; return home ? l.filter(([, a]) => a.team && a.team !== x.team && a.team !== x.from && a.home && a.home !== home).map(([w]) => w) : [];
  }
  async unwish(me) { const l = { ...await this.store.get('wants') }, k = me.dev || me.pid; if (!l[k]) return; delete l[k]; await this.store.put('wants', l); await this.wishes(); }
  // The team that whoever made the quiz plays in, which every control page knows
  async maker(team) { if (await this.store.get('maker') === team) return; await this.store.put('maker', team); this.tell(w => w.host, { maker: team }); }
  // What somebody in the team, or the quizmaster, has answered. may: whether it is theirs to say
  async wished(m, may, by) {
    const s = this.store, l = { ...await s.get('wants') }, id = String(m.yes || m.no || ''), k = Object.keys(l).find(k => l[k].id === id), x = l[k]; if (!x || x.no || !may(x)) return; if (by && !m.yes) return;
    const t = (await s.get('teams') || []).find(t => t.id === x.team), on = this.players().filter(([, a]) => (a.dev || a.pid) === k);
    if (m.yes && t) {
      delete l[k]; await s.put('wants', l); const w = { ...await s.get('with') }; w[t.id] = { ...w[t.id], [k]: by ? Date.now() : 1 }; await s.put('with', w); const left = new Set();
      for (const [w, a] of on) { if (a.lone) { this.patch(w, { lone: undefined }); this.lonely(); } if (a.team && a.team !== t.id) left.add(a.team); await this.enter(w, t); if (x.n && !a.n && (await s.get('quiz')).sides !== 'people') { this.patch(w, { n: x.n }); await this.runner(w); } await this.remember(w); }
      if (left.size) await this.empty(left); this.gathered(); if (by) this.tell(w => this.in_(w) && (!w.tv || w.team), { vouched: { n: x.n || '', team: t.n, by } });
    } else { l[k] = { ...x, no: 1 }; await s.put('wants', l); for (const [w] of on) w.send(JSON.stringify({ wait: { id: x.team, n: t?.n || '', no: 1 } })); }
    await this.wishes();
  }
  // Only of people whose page is open
  wishing(l) { const on = new Set(this.players().map(([, a]) => a.dev || a.pid)); return Object.entries(l || {}).filter(([k, x]) => !x.no && on.has(k)).map(([, x]) => x); }
  wishes_(l, team) { return this.wishing(l).filter(x => x.team === team).map(x => ({ id: x.id, n: x.n, ...(x.from ? { from: x.from } : {}), ...(x.tv ? { tv: 1 } : {}) })); }
  // Tells each team who would like to join it, and the quizmasters
  async wishes() { const l = await this.store.get('wants') || {}, teams = new Map((await this.store.get('teams') || []).map(t => [t.id, t.n])), ask = this.wishing(l).filter(x => teams.has(x.team)).map(x => [x, new Set(this.vouchers(x))]); for (const [w, a] of this.players()) if (a.team) { const t = JSON.stringify({ wants: [...this.wishes_(l, a.team), ...ask.filter(([, s]) => s.has(w)).map(([x]) => ({ id: x.id, n: x.n, to: teams.get(x.team), ...(x.tv ? { tv: 1 } : {}) }))] }); if ((this.fresh.get(w)?.wants ?? '{"wants":[]}') !== t) { this.fresh.set(w, { ...this.fresh.get(w), wants: t }); w.send(t); } } this.doors(await this.door()); }
  // Whether a question can be answered now, by anybody
  async open_(r, q) { const o = (await this.store.get('open') || []).find(o => o.id === r); return !!o && q < o.k && (o.only === undefined || o.only === q); }
  // A device that changes teams leaves what is open now as it is: whatever either team has answered is neither shown to it nor changed by it
  async sealed_(me, ...teams) {
    const s = this.store, k = me.dev || me.pid, all = { ...await s.get('seal') }, mine = { ...all[k] }; let n = 0;
    for (const t of teams) { const l = await this.said(t); for (const r in l) if (!EXTRA.test(r) || r.startsWith('v-')) for (const q in l[r]) if (l[r][q].trim() && !mine[r + '/' + q] && await this.open_(r, +q)) { mine[r + '/' + q] = 1; n++; } }
    // The question whose secret one of them has
    const x = await s.get('secret'), f_ = await s.get('frame'); if (x && teams.includes(x.to) && f_?.rid !== undefined) for (const p of ['', 'v-']) { const id = p + f_.rid + '/' + (f_.i || 0); if (!mine[id]) { mine[id] = 1; n++; } }
    if (n) { all[k] = mine; await s.put('seal', all); } const f = { ...await s.get('from') }; if (f[k] !== teams[0]) { f[k] = teams[0]; await s.put('from', f); }
  }

  // How a team did with answers players have been shown, from the page of the round's own quizmaster: {team:{round:{question:[mark, points] or null}}}. A mark is 0 to 1, or null while it waits for the quizmaster, and has a 1 after its points when it is the fairest guess until then. It is kept in 'r:' and goes to that team's screens alone, and as a whole to one that joins or comes back
  async results(me, res) {
    const s = this.store, teams = new Set((await s.get('teams') || []).map(t => t.id)), rounds = (await s.get('quiz')).rounds, own = new Set(rounds.filter(r => holds(me.role, r)).map(r => r.id)), num = n => Math.round(Math.max(-1e4, Math.min(1e4, +n || 0)) * 1000) / 1000;
    for (const [team, all] of Object.entries(res).slice(0, 200)) {
      if (!teams.has(team) || !all || typeof all !== 'object') continue; const had = { ...await s.get('r:' + team) }, out = {};
      for (const [r, l] of Object.entries(all).slice(0, 200)) if (own.has(base(r)) && !EXTRA.test(r) && l && typeof l === 'object') for (const [q, x] of Object.entries(l).slice(0, 200)) {
        if (!/^\d{1,3}$/.test(q)) continue; const v = Array.isArray(x) ? [x[0] === null ? null : Math.max(0, Math.min(1, num(x[0]))), ...(x.length > 1 && x[0] !== null ? [num(x[1]), ...(x[2] ? [1] : [])] : [])] : null;
        if (JSON.stringify(had[r]?.[q] ?? null) === JSON.stringify(v)) continue; (out[r] ||= {})[q] = v; had[r] = { ...had[r] }; if (v) had[r][q] = v; else delete had[r][q];
      }
      if (Object.keys(out).length) { await s.put('r:' + team, had); this.tell(w => !w.host && w.team === team, { res: out }); }
    }
  }
  // Whether a control page worked something out from the very answers and marks that are stored. from: {round: the sum of those it had}. One that didn't is given the answers, and works it out again
  async sound(ws, me, from, sync) {
    if (!from || typeof from !== 'object') return true; const QZ = (await import('./kinds.js')).default, bad = [], d = this.doubts.get(ws) || { n: 0, at: 0 };
    for (const [r, x] of Object.entries(from).slice(0, 200)) { const l = await this.gather(me.role, r); if (QZ.sumOf(l.answers, r, sync.marks) !== x) bad.push([r, l]); }
    if (!bad.length) return true; if (Date.now() - d.at > 10000) Object.assign(d, { n: 0, at: Date.now() }); this.doubts.set(ws, d);
    if (++d.n > 8) { console.error('a page and the service don’t agree about answers'); return true; }
    for (const [r, l] of bad) await this.again(ws, me, r, l); return false;
  }
  // All that is stored of a round, for a control page
  async again(ws, me, r, { answers, times, half, rest }) {
    const all = await this.resultsFor(me.role), res = {}; for (const t in all) for (const x in all[t]) if (base(x) === r) (res[t] ||= {})[x] = all[t][x];
    ws.send(JSON.stringify({ sure: { r, answers, times, half, res } })); for (const x of rest) ws.send(x);
  }
  async resultsFor(role) { const own = new Set((await this.store.get('quiz')).rounds.filter(r => holds(role, r)).map(r => r.id)), o = {}; for (const [k, l] of await this.store.list({ prefix: 'r:' })) for (const r in l) if (own.has(base(r))) (o[k.slice(2)] ||= {})[r] = l[r]; return o; }

  // ---- Answers. 'a:' has a team's short ones together, 'l:' each long one on its own, 'w:' how long each took, 'half:' the ones still being written, {round/question: 1 or 2}
  async said(team) {
    const o = {}; for (const [r, l] of Object.entries(await this.store.get('a:' + team) || {})) o[r] = { ...l };
    for (const [k, t] of await this.store.list({ prefix: `l:${team}/` })) { const x = k.slice(team.length + 3), i = x.lastIndexOf('/'); (o[x.slice(0, i)] ||= {})[x.slice(i + 1)] = t; }
    return o;
  }
  async answered() { return new Set([...(await this.store.list({ prefix: 'a:' })).keys(), ...(await this.store.list({ prefix: 'l:' })).keys()].map(k => k.slice(2).split('/')[0])); }
  // Whether an answer is for a quizmaster: it's to one of their rounds. A joker is for the quizmaster of the round it's played on, and the main one
  async reader() {
    const by = new Map((await this.store.get('quiz')).rounds.map(r => [r.id, owner(r)]));
    return (role, r, t) => role === '*' ? r === 'joker' || by.has(base(r)) : r === 'joker' ? role === 'main' || by.get(t) === role : (by.get(base(r)) || (by.has(base(r)) ? 'main' : '')) === role;
  }
  // The answers and times for a quizmaster, of one round or of all. What doesn't fit in one message comes as messages of its own
  async gather(role, only) {
    const sees = await this.reader(), answers = {}, times = {}, half = {}, rest = []; let size = 0;
    for (const team of await this.answered()) {
      const all = await this.said(team), w = await this.store.get('w:' + team) || {}, open = await this.store.get('half:' + team) || {}; answers[team] = {};
      for (const r in all) for (const q in all[r]) {
        const t = all[r][q], at = w[r]?.[q]; if (!sees(role, r, t) || (only && base(r) !== only && !(r === 'joker' && t === only))) continue;
        if (at !== undefined) ((times[team] ||= {})[r] ||= {})[q] = at;
        if (open[r + '/' + q]) ((half[team] ||= {})[r] ||= {})[q] = open[r + '/' + q];
        if (t.length > SHORT && (size += t.length) > FIRST_MAX) rest.push(JSON.stringify({ ans: { team, r, q: +q, t, ...(at === undefined ? {} : { at }) } })); else (answers[team][r] ||= {})[q] = t;
      }
    }
    return { answers, times, half, rest };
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
    // A mark on a question to come back to is allowed wherever its answer is
    const o = (await this.store.get('open') || []).find(o => o.id === r.replace(/^f-/, '')); if (r.startsWith('f-') && !['', '1'].includes(t)) return false;
    return !!o && (!o.to || o.to === me.team) && !(await this.store.get('seal'))?.[me.dev || me.pid]?.[r.replace(/^f-/, '') + '/' + q] && !await this.own(me, await this.by(r)) && Number.isInteger(q) && q >= 0 && q < o.k && (o.only === undefined || o.only === q) && !(r.startsWith('s-') && !['', '1', '2', '3'].includes(t));
  }
  async answer(ws, me, m) {
    const s = this.store, r = String(m.r), q = m.q, team = me.team, k = r + '/' + q, key = `l:${team}/${k}`, shut = more => ws.send(JSON.stringify({ shut: { r, q, ...more } }));
    // Only rounds with newer kinds of question take long answers
    const long = !EXTRA.test(r) && ((await s.get('quiz')).rounds.find(x => x.id === base(r)) || {}), t = String(m.t || '').slice(0, long && [...(long.q || []), long.bonus].some(x => x?.y) ? LONG : SHORT);
    const mine = await s.get('a:' + team) || {}, longs = await s.list({ prefix: 'l:' }), was = longs.get(key) ?? mine[r]?.[q];
    if (!await this.takes(me, r, q, t, was)) return shut(await this.own(me, await this.by(r)) ? { own: true } : (await s.get('seal'))?.[me.dev || me.pid]?.[k.replace(/^f-/, '')] ? { sealed: true } : undefined);
    if (t[0] === '▸' && !await this.held(ws, r, q, t, was || '')) return ws.send(JSON.stringify({ ans: { team, r, q, t: was || '' } }));
    if (!await found(this, team, r, q, t)) return ws.send(JSON.stringify({ ans: { team, r, q, t: was || '' } }));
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
    // w: whoever sent it hasn't finished it, 2 with the letters of a television. It counts as in once it comes without
    const w_ = m.w && t.trim() && !r.startsWith('f-') ? m.w === 2 ? 2 : 1 : 0, open = await s.get('half:' + team) || {}; if ((open[k] || 0) !== w_) { const next = { ...open }; if (w_) next[k] = w_; else delete next[k]; await s.put('half:' + team, next); }
    ws.send(JSON.stringify({ kept: { r, q, t } }));
    if (!w_) await this.truths(r, q, [[team, t]]);
    const ans = { team, r, q, t, ...(w_ ? { w: w_ } : {}) }, at = w[r]?.[q], seal = await s.get('seal') || {}; const to = w => !w.host && w.team === team && !seal[w.dev || w.pid]?.[k.replace(/^f-/, '')];
    // Whoever else is in the team hears whose it is, and whether a finished answer was there that is another now. While it is being typed that one is only in memory
    const id = team + '/' + k, had = open[k] ? this.typing.get(id) : was; if (w_) this.typing.set(id, had || ''); else this.typing.delete(id);
    this.tell(w => to(w) && w.pid !== me.pid, { ans: { ...ans, by: me.n || '', ...(had?.trim() && had !== t ? { was: 1 } : {}) } }, ws); this.tell(w => to(w) && w.pid === me.pid, { ans }, ws);
    const sees = await this.reader(), full = { ans: { ...ans, ...(at === undefined ? {} : { at }) } };
    this.tell(w => w.host && sees(w.role, r, t), full);
    // A joker that has been moved is taken back from the quizmaster who had it
    if (r === 'joker' && was) this.tell(w => w.host && sees(w.role, r, was) && !sees(w.role, r, t), { ans: { ...ans, t: '' } });
  }
  // A team that has finished typing the truth where a lie is wanted is told, on its own screens and nobody else's. l: [[team, what it said]]
  async truths(r, q, l) {
    if (EXTRA.test(r)) return; const x = (await this.store.get('quiz')).rounds.find(x => x.id === base(r)), y = r.startsWith('b-') ? x?.bonus : x?.q?.[q], k = y?.y ? (await import('./kinds.js')).default.kindOf(y) : null; if (!k?.known || k.id !== y.y) return;
    for (const [team, v] of l) try { const t = k.lie(v); if (t && k.known(y, t)) { const seal = await this.store.get('seal') || {}; this.tell(w => !w.host && w.team === team && !seal[w.dev || w.pid]?.[r + '/' + q], { truth: { r, q, t } }); } } catch (e) { console.error(e); }
  }
  // When each question that can be answered now was opened. One opened again after its time counts from long ago
  async opening(open) {
    const had = await this.store.get('opened') || {}, now = Date.now(), next = {}; let changed = false, n = 0;
    for (const { id, k, only, late } of open) {
      if (EXTRA.test(id)) continue;
      for (let q = only ?? 0; q >= 0 && q < (only === undefined ? k : only + 1); q++) { if ((next[id] ||= {})[q] !== undefined) continue; n++; const at = had[id]?.[q]; if (at === undefined) changed = true; next[id][q] = at ?? (q < late ? 0 : now); }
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
    const old = await this.store.get('secret'), to = String(x?.to || '').slice(0, 12), next = to ? await this.written({ to, h: said(x.h, 100), t: String(x.t ?? '').slice(0, 1000) }) : null;
    if (old && (old.to !== to || !next)) this.tell(w => !w.host && w.team === old.to, { secret: null });
    // The same secret again, from controls that have come back, leaves the pen where it is
    if (next && old?.pen && old.to === to && old.t === next.t && old.h === next.h) { next.pen = old.pen; next.pn = old.pn; }
    if (next) { await this.store.put('secret', { ...next, on: (await this.store.get('frame'))?.act?.team === to }); this.share(next); } else if (old) await this.store.delete('secret');
  }
  // In a children's quiz one team is shown only what its quiz has for a question of that kind, whatever a page sends: the words it names, or else those of the question on the screen. Gives nothing when there are none
  async written(x) {
    const quiz = await this.store.get('quiz'); if (!quiz?.young) return x; const QZ = (await import('./kinds.js')).default, f = await this.store.get('frame'), kind = q => q?.y ? QZ.kindOf(q) : null, words = q => String(q.x?.secret || q.a || '').slice(0, 1000), l = quiz.rounds.flatMap(r => [...(r.q || []), ...(r.eg || []), r.bonus]).filter(q => kind(q)?.secret), r = quiz.rounds.find(r => r.id === base(f?.rid)), on = String(f?.rid).startsWith('b-') ? r?.bonus : r?.q?.[f?.i | 0], q = l.find(q => words(q) === x.t) || (l.includes(on) ? on : null);
    return q ? { ...x, h: kind(q).name, t: words(q) } : null;
  }
  // The secret as one device of the team hears it. pen: who in the team has the pen, {n: the name, me: 1 on that device}, or 0 while nobody has
  told_(x, a) { return { h: x.h, t: x.t, pen: x.pen ? { n: x.pn || '', ...(x.pen === (a.dev || a.pid) ? { me: 1 } : {}) } : 0 }; }
  // but: a device that needn't hear of it, as it is drawing just now and nothing on it changes
  share(x, but) { for (const [w, a] of this.players()) if (a.team === x.to && (a.dev || a.pid) !== but) try { w.send(JSON.stringify({ secret: this.told_(x, a) })); } catch {} }
  // ---- A team that is up on several devices draws, or goes through its words, on one of them: the one with the pen. Whoever says that they are ready has it, or else whoever begins, and another of the team can take it over with everything there is so far
  async pens(ws, quiet) {
    const x = await this.store.get('secret'), a = this.who(ws), k = a.dev || a.pid; if (!x || x.to !== a.team || x.pen === k) return;
    const next = { ...x, pen: k, pn: a.n || a.rtc?.n || '' }; await this.store.put('secret', next); this.share(next, quiet ? k : '');
  }
  // Whether this device may say what its team, which is up, has drawn or got through. was: what there is so far
  async held(ws, r, q, t, was) {
    const f = await this.store.get('frame'), x = await this.store.get('secret'), a = this.who(ws); if (!x || x.to !== a.team || f?.rid !== r || (f.i || 0) !== q || !PENS.has(f.y)) return true;
    if (x.pen) return x.pen === (a.dev || a.pid); if (t.length > 1) await this.pens(ws, true); return t.length > 1 || was.length < 2;
  }
  // Once the question a secret was for has been on the screen, the secret goes when that question does
  async stale(f) {
    const x = await this.store.get('secret'); if (!x) return;
    if (f.act?.team === x.to) { if (!x.on) await this.store.put('secret', { ...x, on: true }); } else if (x.on) await this.secret(null);
  }

  // ---- Typed messages, to a team or to everyone. The last fifty of each are kept. nameless: whoever wrote it has given no name, and n is their team's
  async chat(ws, m) {
    const s = this.store, me = this.who(ws), quiz = await s.get('quiz'), t = said(m.t, 300), no = why => ws.send(JSON.stringify({ nochat: why })), now = Date.now();
    if (!t) return; await this.circle(); if (!await this.typed() || this.isNew(me)) return no('off');
    const f = this.fresh.get(ws) || {}; this.fresh.set(ws, f); f.c = (f.c || []).filter(x => now - x < 10000); if (f.c.length >= 6) return no('fast');
    const teams = await s.get('teams') || [], all = m.to === 'all', team = all ? me.team : me.host ? teams.find(x => x.id === m.to)?.id : me.team;
    // team: the one it was written for. A page from before doesn't say, and writes to the one it is in
    if (!all && (!team || !me.host && m.team !== undefined && m.team !== team || !teams.some(x => x.id === team))) return no('team');
    const n = me.host ? (await s.get('masters') || []).find(x => x.id === me.role)?.n || quiz.me || 'Quizmaster' : me.n || teams.find(x => x.id === me.team)?.n; if (!n) return no('name');
    f.c.push(now); const k = 'chat:' + (all ? 'all' : team), c = { id: pick('abcdefghijkmnpqrstuvwxyz23456789', 10), n, t, to: all ? 'all' : 'team', at: now, ...(team ? { team } : {}), ...(me.host ? { qm: true } : !me.n && quiz.sides !== 'people' ? { nameless: 1 } : {}) };
    const kept = { ...c, ...(me.dev && !me.host ? { w: me.dev } : {}) };
    // One to everybody that could be an answer to a question that is open now waits until it has closed. So does one with a wrong answer in it, so that waiting says nothing
    if (all && !me.host) { const waits = await this.gives(t); if (waits.length) { await s.put('held', [...await s.get('held') || [], { ...kept, waits }].slice(-CHATS)); await this.later(); return ws.send(JSON.stringify({ chat: c })); } }
    await s.put(k, [...await s.get(k) || [], kept].slice(-CHATS)); await this.later();
    await this.circle(); this.tell(w => !this.isNew(w) && (all ? this.in_(w) : (w.host ? me.host && w.role === me.role : w.team === team && this.privately(w))), { chat: c });
  }
  // What a team has said that a screen may have when it comes, or is let have messages: since when is in 'with'
  async spoken(a) { const l = a.team && await this.store.get('chat:' + a.team), at = l && (await this.store.get('with'))?.[a.team]?.[a.dev || a.pid]; return at > 0 && this.privately(a) ? l.filter(c => c.at >= at) : []; }
  // Whether what is said in a team stays in it on this screen. A television shows it to the whole room, so it has none while somebody from another team, or whoever runs the quiz, is at the same address
  privately(a) { return !a.tv && !a.rtc?.tv || !!a.home && !this.all().some(w => { const b = this.who(w); return b.home === a.home && b.team !== a.team && (b.host || b.team || b.n); }); }
  async typed() { return !this.offs?.chat && !mute(await this.store.get('quiz')) && !await this.store.get('hush'); }
  // Typed messages are turned off or on for everybody while the quiz is on, by whoever runs it
  async hush(on) { if (on) await this.store.put('hush', 1); else await this.store.delete('hush'); await this.circle(); this.tell(a => !this.isNew(a), { typed: await this.typed() }); }
  // The questions that a message could be answering, of those open now: [round/question]
  async gives(t) {
    const s = this.store, l = (await s.get('open') || []).filter(o => !EXTRA.test(o.id)); if (!l.length) return [];
    const quiz = await s.get('quiz'), QZ = (await import('./kinds.js')).default, said = []; for (const team of await this.answered()) said.push(await this.said(team));
    const out = []; for (const o of l) { const r = quiz.rounds.find(x => x.id === base(o.id)); for (let q = o.only ?? 0; q >= 0 && q < (o.only === undefined ? o.k : o.only + 1); q++) { const x = o.id.startsWith('b-') ? r?.bonus : r?.q?.filter(full)[q]; if (x && answers_(QZ, t, x, said.map(a => a[o.id]?.[q]).filter(Boolean))) out.push(o.id + '/' + q); } }
    return out;
  }
  // Sends on what waited for questions that have closed
  async letOut() {
    const s = this.store, held = await s.get('held'); if (!held?.length) return; const stay = [], go = []; for (const c of held) { const still = []; for (const k of c.waits) { const i = k.lastIndexOf('/'); if (await this.open_(k.slice(0, i), +k.slice(i + 1))) still.push(k); } still.length ? stay.push({ ...c, waits: still }) : go.push(c); }
    if (!go.length) { if (JSON.stringify(stay) !== JSON.stringify(held)) await s.put('held', stay); return; } stay.length ? await s.put('held', stay) : await s.delete('held'); if (!await this.typed()) return;
    await s.put('chat:all', [...await s.get('chat:all') || [], ...go.map(({ waits, ...c }) => c)].sort((a, b) => a.at - b.at).slice(-CHATS)); await this.circle(); for (const { waits, w, ...c } of go) this.tell(x => x.host || this.settled(x) && !this.isNew(x) && (!w || x.dev !== w), { chat: c });
  }
  // Takes down a message or a player's picture, on every screen
  async unsay(id) {
    if (await this.store.get('u:' + id)) await this.dropPhotos([id]);
    else for (const [k, l] of await this.store.list({ prefix: 'chat:' })) if (l.some(c => c.id === id)) await this.store.put(k, l.filter(c => c.id !== id));
    { const l = await this.store.get('held'); if (l?.some(c => c.id === id)) await this.store.put('held', l.filter(c => c.id !== id)); }
    this.tell(() => true, { unsay: id }); await this.reported([id, 'p:' + id]);
  }

  // ---- Reports from players' pages (reports.js). 'reports' is {l: [{id, k, of, n, t, why, say, at, own, whose, sent: the purse has it, again: it had it, and doesn't know yet that it is the owner's alone}], by: {device: [what it has reported]}}. Whoever runs the quiz hears of those that aren't the owner's alone, and never from whom they came. 'runners' is {w, t, n}: the devices, teams and names of everybody who has put a quizmaster's key in on a player's page
  async report(ws, m) {
    const s = this.store, me = this.who(ws), o = fits(m, said), no = why => ws.send(JSON.stringify({ reported: { k: m?.k, id: m?.id, no: why } })), yes = () => ws.send(JSON.stringify({ reported: { k: o.k, id: o.of, ok: 1 } })); if (!o || !this.settled(me)) return no('gone');
    const k = me.dev || me.pid, key = o.k + ' ' + o.of, had = await s.get('reports') || { l: [], by: {} }, mine = had.by[k] || []; if (mine.includes(key)) return yes(); if (mine.length >= REPORTS.device) return no('fast'); const x = await this.meant(o, me); if (!x) return no('gone');
    const { pic, own, ...about } = x, only = theirs(x.whose, await this.runners()) ? 'runs' : own, r = { id: Date.now().toString(36) + pick('abcdefghijklmnopqrstuvwxyz0123456789', 8), ...o, ...about, ...(only ? { own: only } : {}), at: Date.now() }, now = await s.get('reports') || { l: [], by: {} };
    // It counts as sent before it is, so that the same one pressed twice is one
    const { [k]: his = [], ...others } = now.by; await s.put('reports', { l: [...now.l, r].slice(-100), by: { ...Object.fromEntries(Object.entries(others).slice(1 - REPORTS.devices)), [k]: [...his, key] } }); await this.later(); const is = await this.sendReport(r, me.adr || '', pic); if (is === 'fast') {
      // The owner takes no more from this address today. Whoever runs the quiz hears of a device's first one all the same, unless it is the owner's alone, or the quiz has so many that real ones would be pushed out
      if (r.own || mine.length || now.l.length >= REPORTS.heard) { await this.unsaid(k, key); await this.reported([], r.id, true); return no('fast'); } const o = await s.get('reports'); if (o) await s.put('reports', { ...o, l: o.l.map(x => x.id === r.id ? { ...x, sent: 1 } : x) });
    }
    yes(); await this.tellReports();
  }
  // One that wasn't kept doesn't count for the device it came from
  async unsaid(k, key) { const o = await this.store.get('reports'); if (!o?.by[k]) return; const by = { ...o.by, [k]: o.by[k].filter(x => x !== key) }; if (!by[k].length) delete by[k]; await this.store.put('reports', { ...o, by }); }
  // Tells the purse of one. One that it couldn't be told of goes again with the next, and when the quiz tidies up, without its picture
  async sendReport({ whose, sent, seen, ...r }, adr, pic) {
    if (!this.env.PURSE) return ''; let is; try { is = await this.purse().report({ code: await this.store.get('code') || this.offs?.code || '', title: await this.title(), ...r }, adr, pic); } catch (e) { console.error(e); return ''; } if (is === 'fast') return is;
    const o = await this.store.get('reports'); if (o) await this.store.put('reports', { ...o, l: o.l.map(x => x.id === r.id ? { ...x, sent: 1 } : x) }); return is;
  }
  async sendReports() { for (const r of (await this.store.get('reports'))?.l.filter(x => !x.sent) || []) if (!await this.sendReport(r, '')) return; }
  // Who runs the quiz, for reports: 'runners', those with a quizmaster's key now, the main quizmaster's team, and the names that the quiz gives its quizmasters. Sets of devices, teams and names
  async runners() {
    const s = this.store, r = await s.get('runners') || {}, quiz = await s.get('quiz'), names = [quiz?.me, ...(await s.get('masters') || []).map(x => x.n)], maker = await s.get('maker'), on = this.all().map(w => this.who(w)).filter(a => a.host || a.as);
    return { w: new Set([...r.w || [], ...on.map(a => a.dev || a.pid)]), t: new Set([...r.t || [], maker, ...on.map(a => a.team)].filter(Boolean)), n: new Set([...r.n || [], ...[...names, ...on.map(a => this.naming(a))].map(low)].filter(Boolean)) };
  }
  // Somebody has a quizmaster's key on this player's page, or has another team or name there. What has been reported of theirs already is the owner's alone from now on, and the purse hears that
  async runner(ws) {
    const s = this.store, a = this.who(ws); if (!a.as) return; const r = await s.get('runners') || {}, add = (l = [], x) => !x || l.includes(x) ? l : [...l, x].slice(-60), now = { w: add(r.w, a.dev || a.pid), t: add(r.t, a.team), n: add(r.n, low(this.naming(a))) };
    if (JSON.stringify(now) === JSON.stringify(r)) return; await s.put('runners', now); await this.later(); if (!(await s.get('reports'))?.l.length) return;
    const who = await this.runners(), o = await s.get('reports'), is = x => x.own !== 'runs' && theirs(x.whose, who); if (!o?.l.some(is)) return;
    await s.put('reports', { ...o, l: o.l.map(x => is(x) ? { ...x, own: 'runs', sent: undefined, ...(x.sent ? { again: 1 } : {}) } : x) }); await this.tellReports(true); await this.sendReports();
  }
  // What a report is about, from what is stored here and never from the page: {n: whose it is, t: the words, whose: its devices, teams and names, own: why it is the owner's alone, pic}. Nothing when it has gone
  async meant({ k, of }, me) {
    const s = this.store, all = this.players().map(([, a]) => a), teams = await s.get('teams') || [], name = id => teams.find(t => t.id === id)?.n || '', dev = a => a.dev || a.pid;
    if (k === 'name') { const p = all.filter(a => low(a.n) === low(of)), t = teams.filter(t => low(t.n) === low(of)), n = p[0]?.n || t[0]?.n || ((await this.runners()).n.has(low(of)) ? line(of, 40) : ''); return n ? { n, t: n, whose: { w: p.map(dev), t: [...t.map(t => t.id), ...p.map(a => a.team)], n: [n] } } : null; }
    if (k === 'cam') { const a = this.peers().map(w => this.who(w)).find(a => a.rtc.id === of); return a ? { n: this.naming(a) || name(a.team) || a.rtc.n || '', t: '', whose: { w: [dev(a)], t: [a.team], n: [this.naming(a), name(a.team), a.rtc.n] } } : null; }
    if (k === 'chat') { for (const x of ['all', me.team].filter(Boolean)) { const c = (await s.get('chat:' + x))?.find(c => c.id === of); if (c) return { n: c.n, t: c.t, whose: { w: [c.w], t: [c.team], n: [c.n] }, ...(c.qm ? { own: 'runs' } : x === 'all' ? {} : { own: 'team' }) }; } return null; }
    // Pictures. shown: whose they are, when that may be known. by: the teams that made it
    const photo = async id => { const p = await s.get('u:' + id), b = p?.size && await this.ctx.storage.get('ub:' + id); return b ? { type: p.type, b } : null; }, given = async (v, by, shown, own) => { const pic = v.startsWith('p:') ? await photo(v.slice(2)) : v.length <= REPORTS.drawing ? { g: v } : undefined; return pic === null ? null : { n: shown, t: '', whose: { t: by, n: by.map(name) }, ...(own ? { own } : by.length ? {} : { own: 'whose' }), pic }; };
    if (/^p:[a-z0-9]{20}$/.test(of)) { const by = (await s.get('u:' + of.slice(2)))?.team; return given(of, [by].filter(Boolean), name(by), by && by === me.team ? 'team' : ''); }
    const [, r, q, x] = /^([\w-]{1,40})\/(\d{1,3})\/(~?[^/]{1,70})$/.exec(of) || []; if (!r) return null; const f = await s.get('frame'), here = f?.rid === r && (f.i || 0) === +q ? f.r || f.v || {} : {}, l = Array.isArray(here.l) ? here.l : [];
    // One of those to choose from, by its key. The page isn't told whose it is before everybody is, so nor is whoever runs the quiz
    if (x[0] === '~') {
      const key = x.slice(1), by = [], c = l.find(c => String(c?.k) === key); let v = ''; for (const team of await this.answered()) { const a = art((await this.said(team))[r]?.[q]); if (a && keyOf(a) === key) { v = a; by.push(team); } }
      v ||= art(c?.g || c?.p); return v ? given(v, by, [c?.n || []].flat()[0] || '') : null;
    }
    // A team's own, once it has been shown: among those to choose from, alone on the screen, or by the team that draws for everybody
    const v = art((await this.said(x))[r]?.[q]); if (!v) return null; const z = (await s.get('quiz')).rounds.find(o => o.id === base(r)), y = (r.startsWith('b-') ? z?.bonus : z?.q?.[q])?.y;
    return x === me.team || PENS.has(y) || l.some(c => String(c?.k) === keyOf(v)) || here.g && (f.act?.id === x || here.n === name(x)) ? given(v, [x], name(x), x === me.team ? 'team' : '') : null;
  }
  // Those that have been seen to go from the list of whoever runs the quiz: by what they are about, or by a report's own id. seen: the purse hasn't been told of it yet. gone: it is to go altogether
  async reported(about, id, gone) {
    const o = await this.store.get('reports'), is = x => x.id === id || about.includes(x.of); if (!o?.l.some(is)) return; await this.store.put('reports', { ...o, l: o.l.flatMap(x => !is(x) ? [x] : x.sent || gone ? [] : [{ ...x, seen: 1 }]) }); await this.tellReports(true);
  }
  // The list for whoever runs the quiz: the main quizmaster, and whoever's turn it is, on their controls and where they play. even: also when there is nothing in it any more
  async reportsFor(role) { const y = await this.store.get('sync'); if (role !== 'main' && role !== (y?.who || 'main')) return []; const runs = await this.runners(), l = ((await this.store.get('reports'))?.l || []).filter(x => !x.own && !x.seen && !theirs(x.whose, runs)), out = []; for (const { sent, whose, ...x } of l) { const who = await this.outBy(x.n, whose); out.push({ ...x, ...(who ? { who } : {}) }); } return out; }
  // What takes whoever made it out of the quiz ({door:{out:[who]}}): the id of their device, as the list of people has it, or 't:' and their team. Nothing when it could be somebody else as well, or when there is no name, as nobody may know then whose it is
  async outBy(n, whose) {
    const one = l => [...new Set((l || []).filter(Boolean))], w = one(whose?.w), t = one(whose?.t); if (!n || t.length > 1) return ''; if (!w.length) return (await this.store.get('teams') || []).some(x => x.id === t[0]) ? 't:' + t[0] : '';
    const d = await this.door(), folk = await this.store.get('folk') || [], ids = new Set(w.map(k => this.players().find(([, a]) => (a.dev || a.pid) === k)?.[1].pid || d.in[k]?.id || (folk.some(p => p.id === k) ? k : ''))); return ids.size === 1 ? [...ids][0] : '';
  }
  async tellReports(even) { for (const w of this.all()) { const a = this.who(w), role = a.host ? a.role : a.as; if (!role) continue; const l = await this.reportsFor(role); if (l.length || even) try { w.send(JSON.stringify({ reports: l })); } catch {} } }

  // ---- The people here. Each device has a place, with a key that a page can send to have the same one again. 'folk' remembers names and teams
  place_() { const l = 'abcdefghijklmnopqrstuvwxyz0123456789'; return { pid: pick(l, 8), key: pick(l, 16) }; }
  players() { return this.all().map(w => [w, this.who(w)]).filter(([, a]) => !a.host).sort(([, a], [, b]) => a.at - b.at); }
  everyone() { const seen = new Map(); for (const [, a] of this.players()) if (!seen.has(a.pid) && (a.n || a.team || (a.rtc && !a.rtc.tv))) seen.set(a.pid, { id: a.pid, n: a.n || a.rtc?.n || '', team: a.team || '', home: a.home || '', ...(a.rtc?.tv && !a.n ? { tv: true } : {}), ...(a.as ? { as: a.as } : {}) }); return [...seen.values()]; }
  // Names and teams, for players' pages: one entry for each named person, and one for each team where nobody has given a name. tv: a team that has only a television. new: somebody who has no camera and no messages yet
  folks() {
    const l = new Map(), named = new Set(), near = new Set(this.players().filter(([, a]) => !a.tv && a.team).map(([, a]) => a.team));
    for (const [, a] of this.players()) if (a.n) { const x = this.isNew(a) && !(l.has(a.pid) && !l.get(a.pid).new); l.set(a.pid, { n: a.n, team: a.team || '', ...(x ? { new: 1 } : {}) }); named.add(a.team); }
    for (const [, a] of this.players()) if (!a.n && a.team && !named.has(a.team)) { const k = 't:' + a.team, x = this.isNew(a) && !(l.has(k) && !l.get(k).new); l.set(k, { n: '', team: a.team, ...(x ? { new: 1 } : {}) }); }
    return [...l.values()].slice(0, 150).map(p => p.team && !near.has(p.team) ? { ...p, tv: 1 } : p);
  }
  // Newcomers hear that they are, and whoever may say yes hears of them, when either has changed
  async asked_() { await this.tellNew(); await this.keyless(); const l = JSON.stringify([this.newcomers(), this.firsts()]); if (l !== (this.lastNew || '[[],false]')) { this.lastNew = l; this.doors(await this.door()); } }
  // Tells everyone who has come in who is here, when that has changed. Changes that come together are sent once
  gathered() { this.gathering ||= setTimeout(async () => { this.gathering = null; try { await this.asked_(); } catch (e) { console.error(e); } const people = this.folks(), t = JSON.stringify(people); for (const w of this.all()) { const a = this.who(w); if (!this.in_(a)) continue; if (!a.host && !a.told) this.greet(w).catch(e => console.error(e)); else if (this.toldPeople.get(w) !== t) { this.toldPeople.set(w, t); try { w.send(JSON.stringify({ people })); } catch {} } } const all = this.players(); for (const [w, a] of all) if (a.team) { const t = JSON.stringify({ mates: this.mates(a, all) }), k = a.team + t; if (this.toldMates.get(w) !== k) { this.toldMates.set(w, k); try { w.send(t); } catch {} } } Rooms.tell(this).catch(e => console.error(e)); this.called_().catch(e => console.error(e)); }, 400); }
  // For rooms.js: a person's name, or their team's, and the room of a quiz where everybody is in one
  calledBy(a) { return a.n || (this.store.map.get('teams') || []).find(t => t.id === a.team)?.n || (a.rtc && !a.rtc.tv ? a.rtc.n : '') || ''; }
  async oneRoom(i) { if (i !== undefined) i ? await this.store.put('oneroom', i) : await this.store.delete('oneroom'); return await this.store.get('oneroom') || ''; }
  // A number for each address people here have in common. The address itself isn't kept, only what it becomes with this quiz's own salt
  async house(address) {
    if (!address) return ''; const s = this.store, h = { salt: pick('abcdefghijklmnopqrstuvwxyz0123456789', 32), l: [], ...await s.get('homes') }, x = (await sha(h.salt + address)).slice(0, 16), now = { ...h, ...await s.get('homes') };
    let i = now.l.indexOf(x); if (i < 0) { if (now.l.length >= 300) return ''; i = now.l.length; await s.put('homes', { ...now, l: [...now.l, x] }); await this.later(); }
    return String(i + 1);
  }
  async called(ws, m) {
    const n = said(m.name, 30), [pid, key] = String(m.place || '').split('.'), p = pid && (await this.store.get('folk') || []).find(p => p.id === pid && p.key === key);
    this.patch(ws, { n, ...(p ? { pid, key } : {}) }); await this.runner(ws);
    if (!await this.settle(ws) && !(m.seat && await this.latecomer(ws))) await this.remember(ws);
    this.gathered();
  }
  // Someone who comes to a mixed quiz after it has started goes into the smallest team
  async latecomer(ws) {
    const s = this.store, me = this.who(ws); if (!me.n || me.team || me.as || (await s.get('quiz')).sides !== 'mix' || !((await s.get('sync'))?.on > Date.now() - 6 * 36e5)) return false;
    const size = new Map(), seen = new Set(); for (const [, a] of this.players()) if (a.team && !seen.has(a.pid)) { seen.add(a.pid); size.set(a.team, (size.get(a.team) || 0) + 1); }
    const t = (await s.get('teams') || []).filter(t => size.has(t.id)).sort((a, b) => size.get(a.id) - size.get(b.id))[0]; if (!t) return false;
    if (await this.guarded(ws, t)) { await this.wish(ws, t, me.n); return true; }
    await this.move(ws, t); await this.remember(ws); return true;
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
    if (p.id !== a.pid && await this.guarded(ws, t)) { await this.wish(ws, t, a.n); return true; }
    await this.move(ws, t); await this.remember(ws); return true;
  }
  async move(ws, t) { if (this.who(ws).lone) { this.patch(ws, { lone: undefined }); this.lonely(); } ws.send(JSON.stringify({ side: { id: t.id, n: t.n } })); await this.enter(ws, t); }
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
    await this.empty(left, used); this.gathered();
  }
  // Takes away teams that nobody is in any more, unless they have answers or points
  async empty(left, used = new Set()) {
    const s = this.store, teams = await s.get('teams') || [], folk = await s.get('folk') || [], on = new Set(this.players().map(([, a]) => a.team)), sync = await s.get('sync') || {}, has = await this.answered(), full = l => Object.values(l || {}).some(v => v !== '' && v !== null && v !== 0);
    const gone = teams.filter(t => left.has(t.id) && !on.has(t.id) && !used.has(t.id) && !folk.some(p => p.team === t.id) && !has.has(t.id) && !full(sync.tp?.[t.id]) && !Object.values(sync.pts || {}).some(l => l?.[t.id]));
    if (gone.length) {
      const stay = teams.filter(t => !gone.includes(t)); await s.put('teams', stay); this.tell(w => !w.host, { teams: stay });
      if (sync.order) await this.change([[['order'], stay.map(t => t.id)], ...gone.flatMap(t => [[['tn', t.id], null], [['tp', t.id], null]])]); else this.tell(w => w.host, { teams: stay });
    }
  }

  older(old, k, t) { t = mark(t); old[k] = [...(old[k] || []).filter(x => x !== t), t].slice(-8); }
  invite(w, o) { try { w.send(JSON.stringify({ offer: { id: o.id, n: o.n, round: o.name } })); } catch {} }
  // Someone who was asked to run a round while their screen was away is asked when it comes back
  async asked(ws) { const o = await this.store.get('offer'); if (o && Date.now() - (o.at || 0) < 600000 && this.spot(ws) === o.to) this.invite(ws, o); }
  // The options players can tap: never more than the questions asked so far. Those of another quizmaster's round, which this page can't see, come from here once it has begun
  async choices(open, role, begun, asked) {
    const rounds = (await this.store.get('quiz')).rounds;
    const l = open.slice(0, 130).filter(o => o && typeof o.id === 'string' && o.id.length <= 40), kept = await this.store.get(l.map(o => 'd:' + o.id));
    return l.map(({ id, k, o, d, only, t, m, told, till, late, to }) => {
      const x = base(id), r = rounds.find(r => r.id === x), n = Math.max(0, Math.min(200, k | 0)), extra = EXTRA.test(id), own = r && holds(role, r), known = kept.get('d:' + id) || [];
      // What a quizmaster's own page leaves out, and everything about another's round, is what was remembered from its quizmaster
      d = extra || !r ? [] : Array.from({ length: Math.min(n, own ? n : asked[id] || 0) }, (_, i) => (own && Array.isArray(d) ? d[i] : null) || known[i] || null);
      // The words and pictures of questions to come back to. Those of another quizmaster's round come from here, as far as it has been asked
      if (told && r && !own && begun.includes(id)) { const l = (id === x ? (r.q || []).filter(full) : [r.bonus]).slice(0, Math.min(n, asked[id] || 0)); t = l.map(q => q?.t || (id === x && r.ask) || ''); m = l.map(q => media(q) ? clipOf(q.m) : null); }
      t = extra || !Array.isArray(t) ? [] : t.slice(0, n).map(t => String(t || '').slice(0, 400)); m = extra || !Array.isArray(m) ? [] : m.slice(0, n).map(x => x && typeof x === 'object' && typeof x.id === 'string' ? clipOf(x) : null);
      if (extra) o = null;
      else if (r && !own) o = begun.includes(id) ? (id === x ? (r.q || []).filter(full) : [r.bonus]).slice(0, asked[id] ?? n).map(q => Array.isArray(q?.o) ? q.o : null) : null;
      o = Array.isArray(o) ? o.slice(0, n).map(l => Array.isArray(l) && l.length ? l.slice(0, 6).map(t => String(t).slice(0, 200)) : null) : [];
      return { id, k: n, ...(only === undefined || only === null ? {} : { only: Number.isInteger(only) && only >= 0 && only < n ? only : -1 }), ...(o.some(Boolean) ? { o } : {}), ...(d.some(Boolean) ? { d } : {}), ...(t.some(Boolean) ? { t } : {}), ...(m.some(Boolean) ? { m } : {}), ...(['end', 'kept'].includes(till) ? { till } : {}), ...(late > 0 ? { late: Math.min(n, late | 0) } : {}), ...(to ? { to: String(to).slice(0, 12) } : {}) };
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
    await this.turn(who); await this.people(); const d = await this.door(); if (this.view(d).asks.length) this.doors(d);
  }
  // Tells players' pages whose turn it is, and whether that quizmaster has the controls open somewhere already
  async turn(who, one) {
    // self: the quiz runs itself, 1 from the page of whoever's turn it is, 2 from the service
    const o = { who, open: this.all().some(w => this.who(w).host && this.who(w).role === who), ...(byItself(await this.store.get('sync')) ? { self: byItself(await this.store.get('sync')) } : {}), many: !!(await this.store.get('masters'))?.length };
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
    const people = l.map(x => ({ id: x.id, n: x.n })), given = { round: id, to, from, was: r.was, people }, { answers, times, half, rest } = await this.gather(to, id);
    this.driver = null; this.tell(w => w.host && w.role !== to, { given }); this.tell(w => w.host && w.role === to, { given, r, answers, times, half }); for (const x of rest) this.tell(w => w.host && w.role === to, x);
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
  // at: when it was last there
  async bye(ws, at = Date.now()) {
    if (this.left.has(ws)) return; this.left.add(ws);
    if (this.driver?.ws === ws) this.driver = null;
    // Nothing is stored for a quiz that has been deleted
    if (!await this.exists()) return;
    if (this.who(ws).rtc) await this.flow(ws);
    if (!this.watched()) await this.nobody(at); else await this.carrying();
    // Everyone hears when the page that a quiz runs itself from has gone
    { const a = this.who(ws), y = a.host && await this.store.get('sync'); if (y?.auto?.on && (y.who || 'main') === a.role) await this.turn(a.role); }
    this.count(); if (this.outside.has(ws)) return; this.gathered(); const a = this.who(ws), d = await this.door(), x = d.in[a.dev]; if (x) { x.at = Date.now(); await this.store.put('door', d); } if ((await this.store.get('wants'))?.[a.dev || a.pid]) await this.wishes(); if (a.lone) this.lonely(); if (!a.rtc) return;
    // A place on the call is held for a few seconds, for someone whose link has dropped
    await this.seat({ ...this.place(ws), off: Date.now() }); this.people();
    setTimeout(() => this.people(), AWAY + 300);
  }

  // ---- Who may come in. The rules are in door.js; this puts them to work on the screens
  // outside a locked quiz a screen has 'door': 'wait' until it has said who it is, 'new' when it may not come in, 'out' when its visit has been ended
  async door() { await this.store.get(['door', 'quiz', 'teams', 'sync', 'wants', 'screens', 'keyless']); let d = this.store.map.get('door'); if (!d) this.store.put('door', d = Door.fresh(pick('abcdefghijklmnopqrstuvwxyz0123456789', 32))); return d; }
  async title() { return line((await this.store.get('quiz'))?.title, 80); }
  // Whether it is locked and has been in use in the last six hours
  async lockedNow() { const m = await this.store.get(['door', 'sync']), on = m.get('door')?.on; return !!on && Date.now() - Math.max(on, m.get('sync')?.on || 0) < Door.RECENT; }
  // A place for a new screen, signed so that it is known again
  async placed() { const { pid } = this.place_(); return { pid, key: await Door.sign(await this.door(), sha, 'place', pid) }; }
  // The place that a page is given to keep: its device's own, signed, whoever it is taken for in the list of people
  async placeOf(a) { const dev = a.dev || a.pid; return dev + '.' + await Door.sign(await this.door(), sha, 'place', dev); }
  // What a page puts on the addresses of pictures and clips
  async ticket(id) { return id + '.' + await Door.sign(await this.door(), sha, 'files', id); }
  // Whether pictures and clips can be fetched. While the quiz is locked, or somebody's visit has been ended, only with the pass of someone who is in
  async opened_(t, home) {
    const d = await this.door(); if (!Door.shut(d)) return true;
    const id = await Door.signed(d, sha, 'files', t);
    if (id.startsWith('q-')) return id === 'q-main' || (await this.store.get('masters') || []).some(x => 'q-' + x.id === id);
    // The results page is for whoever has its address
    if (id === 'results') return true;
    if (id.startsWith('y-')) return !!await this.store.get('y:p:' + id.slice(2));
    if (id) return Door.may(d, id);
    // A page from before there were passes is known by its home
    const h = home && await this.house(home); return !!h && this.all().some(w => { const a = this.who(w); return !a.v && !a.host && a.home === h; });
  }
  // Whether a screen has come in, and hasn't only opened the page
  settled(a) { return !!(a.on || a.team || a.rtc || a.as || !a.v); }
  // Those screens and the controls: they hear people's names, and what people say
  in_(a) { return !!a.host || this.settled(a); }
  async noted(ws) {
    const d = await this.door(), a = this.who(ws), dev = a.dev || a.pid, x = d.in[dev]; if (a.host || this.outside.has(ws) || !dev || !this.settled(a)) return;
    if (x && x.t === (a.team || '') && x.id === a.pid && Date.now() - x.at < 36e5) return; Door.came(d, dev, a.pid, a.team); await this.store.put('door', d); await this.later();
  }
  // A page says which device it is on. place: the one it was given before. on: someone has pressed Join on it
  async comes(ws, m) {
    await this.circle(); const d = await this.door(), place = String(m.place || ''), [pid, key] = place.split('.'), sure = await Door.signed(d, sha, 'place', place);
    const old = sure || (pid && (await this.store.get('folk') || []).find(p => p.id === pid && p.key === key)?.id) || '', a = this.who(ws); if (a.host) return;
    this.patch(ws, { said: 1 }); if (old && old !== a.dev) this.patch(ws, { dev: old, pid: old, key }); if (m.on || m.tv) this.patch(ws, { ...(m.on ? { on: 1 } : {}), ...(m.tv ? { tv: 1 } : {}) });
    const dev = old || a.dev || a.pid;
    // A place that was never kept here is replaced
    if (place && !old) ws.send(JSON.stringify({ place: await this.placeOf(this.who(ws)), keep: 1 }));
    if (!Door.may(d, dev) && !this.who(ws).as) return this.shutOut(ws, d.out[dev] ? 'out' : 'new');
    if (this.outside.has(ws)) await this.letIn(ws); { const now = this.who(ws); if (!now.told && this.settled(now) && !this.outside.has(ws)) await this.greet(ws); } await this.noted(ws); if (await this.circle()) { await this.tellNew(); if (this.newcomers().length) this.doors(await this.door()); }
  }
  // What a screen outside says. True when it is in after all, and can be heard like the others
  async knocks_(ws, m) {
    const a = this.who(ws);
    if (typeof m.key === 'string') return true;
    if (typeof m.as === 'string') { const role = await this.opens(m.as); if (!role) return false; const d = await this.door(); this.patch(ws, { as: role }); await this.runner(ws); Door.admit(d, a.dev || a.pid, a.pid); await this.store.put('door', d); await this.letIn(ws); return true; }
    if (a.door === 'wait') { if (a.v) return false; await this.comes(ws, { place: m.place }); return !this.outside.has(ws); }
    if (typeof m.ask === 'string') await this.knock(ws, said(m.ask, 30));
    return false;
  }
  async knock(ws, n) {
    const d = await this.door(), a = this.who(ws), dev = a.dev || a.pid, now = Date.now(), t = await this.title(), l = (this.knocks.get(a.home) || []).filter(x => now - x < 600000); if (!n || !this.outside.has(ws) || Door.may(d, dev)) return;
    // Twelve in ten minutes from one home, whichever devices they come from
    const no = l.length >= 12 ? 'full' : Door.ask(d, dev, n, a.home); if (!no) { this.knocks.set(a.home, [...l, now]); await this.store.put('door', d); await this.later(); }
    ws.send(JSON.stringify({ door: { ...Door.told(d, dev, t, a.home), ...(no === 'full' ? { full: 1 } : {}) } })); if (!no) this.doors(d);
  }
  // Puts a screen outside. What it was is forgotten, and nothing it hadn't fetched yet is left for it
  shutOut(ws, how) {
    const { team, n, rtc, lone, on, told, ...a } = this.who(ws), d = this.store.map.get('door'), dev = a.dev || a.pid, z = this.store.map.get('quiz'), t = line(z?.title, 80), was = a.door; if (was === how) return;
    ws.serializeAttachment({ ...a, door: how }); if (ws instanceof Stand) ws.hush();
    const say = o => { try { ws.send(JSON.stringify(o)); } catch {} };
    say({ door: Door.told(d, dev, t, a.home) });
    // A page from before this shows a screen it knows
    if (!a.v) { if (rtc) say({ rtc: { people: [], tvs: {}, talk: { quiet: true, held: [rtc.id], hidden: [] } } }); say({ frame: { v: 1, k: 'card', title: t, theme: z?.look && typeof z.look === 'object' ? z.look : z?.theme, p: t, h: how === 'out' ? 'The quizmaster has ended your visit to this quiz' : 'The quiz is locked. Reload this page to ask to come in', art: 0, open: [] } }); }
    if (rtc) this.cutOff({ ...rtc });
  }
  // Lets a screen in. say: its page has been waiting, and hasn't just said who it is
  async letIn(ws, say) {
    if (!this.outside.has(ws)) return; const how = this.who(ws).door; this.patch(ws, { door: undefined });
    ws.send(JSON.stringify({ door: null, ...(say ? { say: 1 } : {}), ...(how === 'out' ? { back: 1 } : {}) })); await this.welcome(ws); this.count(); this.gathered();
  }
  // Only so many wait outside. The ones that have waited longest without asking go first
  crowd() {
    const d = this.store.map.get('door'), l = this.every().filter(w => this.outside.has(w)); if (l.length < OUTSIDE) return;
    const w = l.map(w => [w, this.who(w)]).sort(([, a], [, b]) => !!d.asks[a.dev] - !!d.asks[b.dev] || a.at - b.at)[0][0]; try { w.close(4003, 'outside'); } catch {} this.bye(w).catch(() => {});
  }
  view(d) {
    const l = this.all().map(w => this.who(w)), teams = new Map((this.store.map.get('teams') || []).map(t => [t.id, t.n]));
    // Who is in from the same home: a team or a person, or 'q-' and a quizmaster's role
    const wants = this.wishing(this.store.map.get('wants')).filter(x => teams.has(x.team) && (Date.now() - x.at > 20000 || !l.some(a => a.team === x.team && a.pid !== x.id))).map(x => ({ id: 'w:' + x.id, n: x.n || (x.tv ? 'A television' : teams.get(x.from) || 'Somebody'), to: teams.get(x.team) }));
    const v = Door.view(d, h => { if (!h) return ''; const a = l.filter(a => a.home === h), p = a.find(a => a.team) || a.find(a => a.n); return p ? teams.get(p.team) || p.n : a.find(a => a.host) ? 'q-' + a.find(a => a.host).role : ''; });
    v.asks.push(...wants, ...this.newcomers().map(x => ({ id: 's:' + x.id, n: x.n || (x.tv ? 'A television' : 'Somebody without a name') }))); return v;
  }
  // Whoever is waiting for a yes: {id, n, tv}. Newcomers who play, by their name or their team's, and screens without a name that would like to be on the call, once they have waited twenty seconds
  newcomers() { if (this.bare()) return []; const by = new Map(), teams = new Map((this.store.map.get('teams') || []).map(t => [t.id, t.n])); for (const w of this.all()) { const a = this.who(w), k = a.dev || a.pid; if (this.byName(a) && this.isNew(a) && !this.ring.no[k] && !by.has(k)) by.set(k, { id: k, n: a.n || teams.get(a.team) || '', ...(a.tv ? { tv: 1 } : {}) }); }
    const here = new Set(this.all().map(w => this.who(w)).filter(a => !a.rtc).map(a => a.dev || a.pid)); return [...by.values(), ...Object.entries(this.store.map.get('screens') || {}).filter(([k, x]) => !x.ok && !x.no && here.has(k) && !by.has(k) && Date.now() - x.at > 20000).map(([k, x]) => ({ id: k, n: '', ...(x.tv ? { tv: 1 } : {}) }))]; }
  // A yes or a no to some of them, by their ids. Whoever isn't waiting any more is left out. A yes also counts for one who had a no, but not from those who were only in from the start (first)
  async letCall(m, first) {
    await this.door(); const l = { ...await this.store.get('screens') }, here = new Set(this.newcomers().map(x => x.id)); if (!first && (await this.circle())?.at) for (const w of this.all()) { const a = this.who(w), k = a.dev || a.pid; if (l[k]?.no && !this.byName(a)) here.add(k); } let n = 0;
    for (const [k, how] of [['yes', 'ok'], ['no', 'no']]) for (const id of Array.isArray(m[k]) ? m[k].slice(0, 40).map(String) : []) if (l[id] && here.has(id)) { l[id] = { ...l[id], ok: undefined, no: undefined, [how]: 1 }; n++; } if (n) await this.store.put('screens', l);
    if (await this.circle()) {
      const now = new Set(this.all().map(w => this.who(w)).filter(a => this.byName(a) && this.isNew(a)).map(a => a.dev || a.pid)), of = k => Array.isArray(m[k]) ? m[k].slice(0, 40).map(String) : []; await this.ringIn(of('yes').filter(id => now.has(id) && !(first && this.ring.no[id])));
      // A yes to a screen without a name is for that screen as it is. Whoever gives a name on it later is somebody new
      await this.ringIn(of('yes').filter(id => !now.has(id) && l[id]?.ok && !this.ring.in[id]), { s: 1 });
      const no = of('no').filter(id => now.has(id) && !of('yes').includes(id)); if (no.length) { this.ring = { ...this.ring, no: Object.fromEntries([...Object.keys(this.ring.no), ...no].slice(-200).map(id => [id, 1])) }; await this.store.put('circle', this.ring); }
    }
    await this.tellNew(); this.doors(await this.door()); await this.called_(); this.gathered();
  }
  // A quizmaster who is playing hears on their own page how many are asking. Whoever runs the quiz and whoever made it are asked about newcomers, on the controls and on the page they play on. When neither has been here for thirty seconds, everybody is who was in from the start: {newcomers: {l, first: 1}}
  doors(d) {
    const v = this.view(d), who = this.store.map.get('sync')?.who || 'main', l = this.newcomers(), t = JSON.stringify({ newcomers: { l } }), none = '{"newcomers":{"l":[]}}', first = this.firsts() && l.length ? JSON.stringify({ newcomers: { l, first: 1 } }) : none; this.tell(w => w.host, { door: v }); this.tell(w => !w.host && (w.as === 'main' || w.as === who), { asks: v.asks.length });
    for (const w of this.all()) { const a = this.who(w), r = a.host ? a.role : a.as, say = r === 'main' || r && r === who ? t : this.ring?.in[a.dev || a.pid]?.f && !r ? first : none; if ((this.toldNew.get(w) || none) === say) continue; this.toldNew.set(w, say); try { w.send(say); } catch {} }
  }
  // From a quizmaster: {lock}, {let} and {no} for someone asking, {out, keep, lock} to end visits, {back} to undo that, {who} for everyone who is in
  async keeper(ws, me, m) {
    const d = await this.door(), s = this.store; await s.get(['quiz', 'teams']);
    if (m.who) return ws.send(JSON.stringify({ inside: await this.inside() }));
    if (me.role !== 'main' && me.role !== ((await s.get('sync'))?.who || 'main')) return ws.send(JSON.stringify({ door: this.view(d) }));
    if (Array.isArray(m.out)) await this.takeOut(ws, me, m);
    if (typeof m.lock === 'boolean') await this.locked(m.lock);
    for (const k of ['let', 'no']) if (typeof m[k] === 'string' && m[k].startsWith('w:')) { await this.wished({ [k === 'let' ? 'yes' : 'no']: m[k].slice(2) }, () => true); return this.doors(d); }
    for (const k of ['let', 'no']) if (typeof m[k] === 'string' && m[k].startsWith('s:')) return this.letCall({ [k === 'let' ? 'yes' : 'no']: [m[k].slice(2)] });
    if (typeof m.let === 'string' && (d.asks[m.let] || d.was[m.let]?.no)) { const w = this.every().filter(w => this.outside.has(w) && this.who(w).dev === m.let); if (d.out[m.let]) await this.back(d, d.out[m.let].g || m.let, m.let); else { Door.admit(d, m.let, w[0] ? this.who(w[0]).pid : m.let); await s.put('door', d); await this.ringIn([m.let]); for (const x of w) await this.letIn(x, true); } }
    if (typeof m.no === 'string' && Door.refuse(d, m.no)) { await s.put('door', d); const t = await this.title(); for (const w of this.every()) { const a = this.who(w); if (this.outside.has(w) && a.dev === m.no) w.send(JSON.stringify({ door: Door.told(d, a.dev, t, a.home) })); } }
    if (typeof m.back === 'string') await this.back(d, m.back);
    this.doors(d);
  }
  // Locks or unlocks. clear: a new evening, so nobody counts as having been in but the ones who are here now
  async locked(on, clear) {
    const d = await this.door(), s = this.store; await s.get(['quiz', 'teams']); const here = this.players().filter(([, a]) => this.settled(a) || d.in[a.dev]).map(([, a]) => [a.dev || a.pid, a.pid, a.team]), was = !!d.on;
    if (clear) { d.in = {}; if (!was) { for (const x of here) Door.came(d, ...x); return s.put('door', d); } }
    if (on === was) return;
    if (on) { Door.lock(d, here); await s.put('door', d); for (const [w, a] of this.players()) if (!d.in[a.dev || a.pid]) this.shutOut(w, 'new'); }
    else { Door.unlock(d); for (const x of here) Door.came(d, ...x); await s.put('door', d); for (const w of this.every()) if (!d.on && this.outside.has(w) && this.who(w).door === 'new') { await this.letIn(w, true); await this.noted(w); } }
    this.doors(d); this.count(); this.gathered();
  }
  // What somebody is called, from their own name or the one under their picture, without their team's
  naming(a) { const t = (this.store.map.get('teams') || []).find(t => t.id === a.team)?.n || '', n = a.n || (a.rtc && !a.rtc.tv ? a.rtc.n : '') || ''; return n === t ? '' : t && n.endsWith(', ' + t) ? n.slice(0, -t.length - 2) : n; }
  // Everyone who has come in: the devices here now, and those whose screens are away
  async inside() {
    await this.circle(); const screens = await this.store.get('screens') || {}, without = (k, a) => !this.bare() && this.isNew(a) && (this.byName(a) || screens[k] && !screens[k].ok) ? { new: 1, dev: k } : {}; const d = await this.door(), folk = new Map((await this.store.get('folk') || []).map(p => [p.id, p])), l = new Map(), now = Date.now();
    for (const [, a] of this.players()) { const k = a.dev || a.pid; if (!this.settled(a) && !d.in[k]) continue; const x = l.get(k); if (x) { x.as ||= a.as; x.n ||= this.naming(a); x.team ||= a.team || ''; x.call ||= a.rtc?.id; Object.assign(x, without(k, a)); continue; } l.set(k, { id: a.pid, n: this.naming(a), team: a.team || '', home: a.home || '', ...(a.tv || a.rtc?.tv ? { tv: true } : {}), ...(a.as ? { as: a.as } : {}), ...(a.rtc && !a.rtc.tv ? { call: a.rtc.id } : {}), ...without(k, a) }); }
    for (const [k, x] of Object.entries(d.in)) if (!l.has(k) && now - x.at < Door.RECENT && (x.t || folk.get(x.id)?.n)) l.set(k, { id: x.id, n: folk.get(x.id)?.n || '', team: x.t, away: true });
    return [...l.values()];
  }
  // Ends the visits of devices, by their id, or of a whole team, by 't:' and its id, or of someone on the call, by 'c:' and their place on it
  async takeOut(ws, me, m) {
    if (this.peers().length) await this.flow();
    const s = this.store, d = await this.door(), ids = new Set(m.out.slice(0, 200).map(String)), folk = await s.get('folk') || [], teams = await s.get('teams') || [], seats = await s.get('seats') || {}, live = this.players(), who = new Map(), stay = new Set();
    const hit = (id, team) => ids.has(id) || (!!team && ids.has('t:' + team));
    for (const [, a] of live) if (hit(a.pid, a.team) || (a.rtc && ids.has('c:' + a.rtc.id))) { const k = a.dev || a.pid, x = who.get(k); who.set(k, { n: this.naming(a) || x?.n || '', t: a.team || x?.t || '', ...(a.tv || a.rtc?.tv ? { tv: 1 } : {}) }); }
    for (const [k, x] of Object.entries(d.in)) if (hit(x.id, x.t) && !who.has(k)) who.set(k, { n: folk.find(p => p.id === x.id)?.n || '', t: x.t });
    for (const p of folk) if (hit(p.id, p.team) && !who.has(p.id)) who.set(p.id, { n: p.n, t: p.team });
    for (const p of Object.values(seats)) if (p.id && p.dev && ids.has('c:' + p.id) && !who.has(p.dev)) who.set(p.dev, { n: this.naming({ rtc: p, team: p.team }), t: p.team || '' });
    // A quizmaster's own device stays, whichever of its screens says so
    for (const [, a] of live) { const k = a.dev || a.pid; if (a.as && who.has(k)) { stay.add(a.n || who.get(k).n || 'A quizmaster'); who.delete(k); } }
    const g = pick('abcdefghijkmnpqrstuvwxyz23456789', 8), named = id => teams.find(t => t.id === id)?.n || '', left = new Set([...who.values()].map(x => x.t).filter(Boolean)); for (const i of ids) if (i.startsWith('t:') && teams.some(t => 't:' + t.id === i)) left.add(i.slice(2));
    for (const [k, x] of who) Door.remove(d, k, { ...x, tn: named(x.t), g, ...(x.t && ids.has('t:' + x.t) ? { all: 1 } : {}) });
    const pids = new Set(who.keys()); for (const [, a] of live) if (who.has(a.dev || a.pid)) pids.add(a.pid);
    { const w = { ...await s.get('with') }, been = [...who.keys()].filter(k => Object.values(w).some(l => l[k])); for (const t in w) w[t] = Object.fromEntries(Object.entries(w[t]).filter(([k]) => !who.has(k))); if (been.length) w['-'] = { ...w['-'], ...Object.fromEntries(been.map(k => [k, -1])) }; await s.put('with', w); }
    await s.put({ door: d, folk: folk.filter(p => !pids.has(p.id)) });
    for (const [w, a] of live) if (who.has(a.dev || a.pid)) this.shutOut(w, 'out');
    for (const p of Object.values(seats)) if (p.dev && who.has(p.dev)) this.cutOff(p);
    if (Object.values(seats).some(p => who.has(p.dev))) await s.put('seats', Object.fromEntries(Object.entries(seats).filter(([, p]) => !who.has(p.dev))));
    // What they said goes with them, and pictures still on their way
    { const l = await s.get('held'); if (l?.some(c => who.has(c.w))) await s.put('held', l.filter(c => !who.has(c.w))); }
    for (const [k, l] of await s.list({ prefix: 'chat:' })) { const bad = l.filter(c => who.has(c.w)); if (bad.length) { await s.put(k, l.filter(c => !who.has(c.w))); for (const c of bad) this.tell(() => true, { unsay: c.id }); } }
    await this.dropPhotos([...await s.list({ prefix: 'u:' })].filter(([, p]) => !p.size && who.has(p.dev)).map(([k]) => k.slice(2)));
    const vol = await s.get('vol'); if (vol?.some(x => pids.has(x.id))) { const l = vol.filter(x => !pids.has(x.id)); await s.put('vol', l); this.tell(w => w.host && w.role === 'main', { vol: l }); }
    // A team with nobody left keeps its points and answers, or goes with them
    const on = new Set([...this.players().map(([, a]) => a.team), ...Object.values(d.in).map(x => x.t)]), bare = [...left].filter(t => !on.has(t));
    if (m.keep === false) for (const t of bare) await this.dropTeam(d, t, g);
    await this.empty(new Set(bare)); this.lonely(); this.count(); this.gathered(); this.people();
    ws.send(JSON.stringify({ removed: { id: who.size ? g : '', n: [...who.values()].map(x => x.n || named(x.t)).filter(Boolean), ...(stay.size ? { stay: [...stay] } : {}) } }));
  }
  // Takes a team off the scores. Its answers and points stay out of sight with its id, for when its people are let back, and its pictures go
  async dropTeam(d, id, g) {
    const s = this.store, teams = await s.get('teams') || [], t = teams.find(t => t.id === id), sync = await s.get('sync') || {}; if (!t) return;
    for (const k of Door.together(d, g)) if (d.out[k].t === id) d.out[k].had = { id, n: t.n, tp: sync.tp?.[id] || {} }; await s.put('door', d);
    const l = teams.filter(x => x !== t); await s.put('teams', l); this.tell(w => !w.host, { teams: l });
    if (sync.order) await this.change([[['order'], sync.order.filter(x => x !== id)], [['tn', id], null], [['tp', id], null]]); else this.tell(w => w.host, { teams: l });
    const pics = [...await s.list({ prefix: 'u:' })].filter(([, p]) => p.team === id).map(([k]) => k.slice(2)); await this.dropPhotos(pics); for (const x of pics) this.tell(() => true, { unsay: x });
  }
  // Lets people back in: everyone who was taken out together, or only one of them
  async back(d, g, one) {
    const s = this.store, l = Door.together(d, g).filter(k => !one || k === one), had = l.map(k => d.out[k].had).filter(Boolean), was = new Map(l.map(k => [k, d.out[k]])); if (!l.length) return;
    for (const k of l) Door.admit(d, k, k, was.get(k).t); await s.put('door', d);
    for (const t of had) { const teams = await s.get('teams') || []; if (teams.some(x => x.id === t.id)) continue; const next = [...teams, { id: t.id, n: t.n }]; await s.put('teams', next); this.tell(w => !w.host, { teams: next }); const sync = await s.get('sync'); if (sync?.order) await this.change([[['order'], [...sync.order, t.id]], [['tn', t.id], t.n], [['tp', t.id], t.tp]]); else this.tell(w => w.host, { teams: next }); }
    for (const w of this.every()) {
      const a = this.who(w), o = was.get(a.dev); if (!o || !this.outside.has(w)) continue; await this.letIn(w, true);
      const t = (await s.get('teams') || []).find(t => t.id === o.t); if (t && !this.outside.has(w)) { if (o.n) this.patch(w, { n: o.n }); await this.enter(w, t); await this.remember(w); }
    }
  }
  // Ends what somebody was sending and receiving on the call. Realtime is asked which tracks there are, twice, as one may have been on its way. When it doesn't say, the ones that are known go
  cutOff(p) {
    const end = async (sid, known) => { const o = await this.sfu(sid, undefined, 'GET').catch(() => null), l = o?.tracks ? o.tracks.map(t => t.mid).filter(x => x !== undefined && x !== null) : known; if (l.length) await this.sfu(sid + '/tracks/close', { force: true, tracks: l.map(x => ({ mid: String(x) })) }, 'PUT'); };
    const go = () => { for (const [sid, known] of [[p.pub, [0, 1, 2]], [p.sub, (p.got || '').match(/\d+/g) || []]]) if (sid) end(sid, known).catch(e => console.error(String(e.message || e))); }; if (p.token) this.store.delete('e:' + p.token);
    if (!this.video_() || !(p.pub || p.sub)) return; go(); setTimeout(go, 2500);
  }

  // ---- Cameras and microphones, carried by Cloudflare Realtime. Its secret stays here
  // Opens an empty session, to see whether the App ID and secret are right
  async video() {
    if (!this.calls()) return { video: 'off', id: !!this.env.REALTIME_APP_ID, secret: !!this.env.REALTIME_APP_SECRET };
    try { await this.sfu('new'); return { video: 'on' }; } catch (e) { return { video: 'refused', why: String(e.message || e).slice(0, 80) }; }
  }
  calls() { return this.video_() && !this.offs?.cams; }
  // Whether there is a video service at all
  video_() { return !!(this.env.REALTIME_APP_ID && this.env.REALTIME_APP_SECRET); }
  async sfu(path, body, method = 'POST') {
    const r = await fetch(`${this.env.REALTIME_BASE || 'https://rtc.live.cloudflare.com/v1'}/apps/${this.env.REALTIME_APP_ID.trim()}/sessions/${path}`, {
      method, headers: { authorization: 'Bearer ' + this.env.REALTIME_APP_SECRET.trim(), 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(7000)
    });
    const o = await r.json().catch(() => ({}));
    if (!r.ok || o.errorCode) throw new Error(`${r.status} ${o.errorCode || ''}`);
    return o;
  }
  peers(not) { return this.all(not).filter(w => this.who(w).rtc); }
  // ---- What the call sends out, for the month's total of every quiz, which the purse keeps. It is worked out on the high side, from what each screen has been given and the most that can come to.
  // 'got' in a place: each thing it receives, its number in the connection and a letter: a for a large picture, b for a small one, s for a voice. 'flow': {at when it was last added up, gb since the purse was told, told when that was, no what the purse said}
  kbits(more) {
    const l = [...this.peers(), ...(more ? [more] : [])].map(w => this.who(w).rtc), n = l.filter(p => p.live && p.has?.includes('v')).length, large = n <= 3 ? 400 : n <= 6 ? 260 : 200;
    return l.reduce((s, p) => s + [...(p.got || '')].reduce((s, c) => s + ({ a: large, b: 90, s: 32 }[c] || 0), 0), 0) * WRAP;
  }
  // Adds up to now. It comes before anything that changes what is received, and by itself every few minutes while a call goes on. more: a screen that has just gone
  async flow(more) {
    const s = this.store, now = Date.now(), k = this.kbits(more), f = { gb: 0, told: 0, no: '', at: now, ...await s.get('flow') };
    f.gb += k * Math.max(0, now - f.at) / 8e9; f.at = now; await s.put('flow', f);
    const much = videoGB(this.env) / 500; if (f.gb >= much || (f.gb > 0 && now - f.told > TELL_MS)) await this.allowed();
    if (k) { const at = now + Math.max(3e5, Math.min(TELL_MS, much * 8e9 / k)); await this.wake('flow', at); }
  }
  // Tells the purse, and does what it says. A purse that can't be reached stops nothing, and is told the next time
  async allowed() {
    const s = this.store, f = { gb: 0, no: '', ...await s.get('flow') }, was = f.no; let no;
    // One that answers late has heard it all the same: told again, it would count twice
    try { no = await this.purse().video(f.gb); } catch (e) { console.error(e); if (e?.message !== 'late') return was; no = was; }
    const now = await s.get('flow') || f; await s.put('flow', { ...now, gb: Math.max(0, now.gb - f.gb), told: Date.now(), no });
    if (no === 'end') await this.hangUp(); else if (no !== was) this.people(); else if (no) await this.noPictures();
    return no;
  }
  // Takes back pictures that a page hasn't let go of itself
  async noPictures() {
    for (const w of this.peers()) { const p = this.who(w).rtc, l = [...(p.got || '').matchAll(/(\d+)([ab])/g)].map(x => x[1]); if (!p.sub || !l.length) continue; await this.sfu(p.sub + '/tracks/close', { force: true, tracks: l.map(mid => ({ mid })) }, 'PUT').catch(() => {}); this.patch(w, { rtc: { ...this.who(w).rtc, got: p.got.replace(/\d+[ab]/g, '') } }); }
  }
  // Ends the call for everyone. The quiz goes on
  async hangUp() {
    const l = this.peers(); await Promise.all(l.map(w => { const p = this.who(w).rtc, m = [...(p.got || '').matchAll(/\d+/g)].map(x => ({ mid: x[0] })); return p.sub && m.length ? this.sfu(p.sub + '/tracks/close', { force: true, tracks: m }, 'PUT').catch(() => {}) : null; }));
    for (const w of l) { const a = this.who(w); if (!a.rtc) continue; delete a.rtc; w.serializeAttachment(a); try { w.send(JSON.stringify({ rtc: { moved: true } })); } catch {} }
    await this.store.delete('seats'); this.people();
  }
  // ---- Cameras and typed messages close to newcomers. In a quiz with cameras everybody who joins has both until its first question comes up. Then the circle closes: whoever has joined by then is in, also a device that is asleep, and somebody new plays like everybody else but has neither until somebody says yes. It goes by the device, whose place the service has signed, and never by a name.
  // circle: {at: when it closed, or 0 while it is open, in: {device: {at, f: 1 when it was in from the start, s: 1 for a screen that nobody has named}}, no: {device: 1}}. A no lasts until there is a yes, also when the quiz is started again
  // Gives it while it is closed, or while somebody has had a no, and closes it when the quiz is under way. here: it begins this moment, so whoever has a page open is in too. Otherwise it was under way already, and only those are who had come in before. It opens again when the quiz is started again, and when it hasn't been used for six hours. A quiz without cameras keeps who is in as well, and gives nothing: when its cameras are turned on later, whoever came after the first question is new then
  async circle(here) {
    const s = this.store, m = await s.get(['circle', 'quiz', 'sync', 'folk', 'door', 'teams']), c = m.get('circle'), y = m.get('sync'), now = Date.now(), is = x => this.ring = m.get('quiz')?.cams ? x : null; if (!m.get('quiz')) return is(null);
    const used = Math.max(c?.at || 0, y?.on ?? now), open = c && Object.keys(c.no).length ? { ...c, at: 0 } : null; if (c?.at && now - used < Door.RECENT) return is(c); if (!y?.pos || y.pos === 'hold' || now - used >= Door.RECENT) return is(open);
    const folk = new Map((m.get('folk') || []).map(p => [p.id, p])), l = {}; for (const k in c?.in) l[k] = c.in[k].s ? c.in[k] : { at: c.in[k].at, f: 1 };
    for (const [k, x] of Object.entries(m.get('door')?.in || {})) if (now - x.at < Door.RECENT) l[k] = x.t || folk.get(x.id)?.n || folk.get(x.id)?.team ? { at: now, f: 1 } : { at: now, s: 1 };
    if (here) for (const [, a] of this.players()) if (this.settled(a)) l[a.dev || a.pid] = this.byName(a) ? { at: now, f: 1 } : { at: now, s: 1 };
    for (const k in c?.no) delete l[k]; const o = { at: now, in: l, no: { ...c?.no } }; await s.put('circle', o); if (await s.get('keyless')) await s.delete('keyless'); await this.later(); return is(o);
  }
  // Whether a screen is new, as the circle was when it was last read. One that was in without a name is new once somebody comes by name on it
  isNew(a) { const c = this.ring, k = a.dev || a.pid, x = c?.in[k]; return !!c && !a.host && !a.as && (c.at ? !x || !!x.s && this.byName(a) : !!c.no[k]); }
  // Whether there is neither a call nor typed messages that a newcomer could be let have: the owner's yes is missing, both are turned off, or the quiz has neither. The circle stays as it is, and nobody is asked or told of it until one of them is there
  bare() { return !this.calls() && (!!this.offs?.chat || mute(this.store.map.get('quiz'))); }
  // Puts devices in the circle. how: {s: 1} for a screen without a name that comes with somebody
  async ringIn(l, how = {}) {
    const c = await this.circle(); if (!c || !l.length) return; const n = { ...c, in: { ...c.in }, no: { ...c.no } }; for (const k of l) { n.in[k] = { at: Date.now(), ...how }; delete n.no[k]; } this.ring = n; await this.store.put('circle', n);
  }
  // Every screen whose case has changed, once it has said which device it is on, hears of it: {newcomer: {wait: 1}} has neither, and {newcomer: null} has them from now on, with what has been said. A television without a name isn't told that there is no call, as it asks for one by itself
  async tellNew() {
    if (await this.circle()) for (const w of this.all()) { const a = this.who(w); if (!this.byName(a) && this.isNew(a) && this.settled(a) && await this.comesWith(w)) await this.ringIn([a.dev || a.pid], { s: 1 }); }
    await this.circle(); const typed = await this.typed(); if (this.bare()) return;
    for (const w of this.all()) {
      const a = this.who(w); if (a.v && !a.said && !a.host) continue; const k = !this.isNew(a) ? 0 : a.tv && !this.byName(a) ? 1 : 2; if ((a.new || 0) === k) continue; this.patch(w, { new: k || undefined }); if (k && a.rtc) await this.offCall(w);
      try { w.send(JSON.stringify(k ? { newcomer: { wait: 1 }, typed: false, ...(k > 1 ? { call: false } : {}) } : { newcomer: null, typed, call: this.calls() })); } catch {}
      if (!k && typed && this.settled(a)) { const l = [...await this.store.get('chat:all') || [], ...await this.spoken(a)].sort((a, b) => a.at - b.at); if (l.length) try { w.send(JSON.stringify({ chats: plain(l) })); } catch {} }
    }
  }
  // Ends a screen's place on the call, for good
  async offCall(w) {
    const { rtc: p, ...a } = this.who(w); if (!p) return; await this.flow(); w.serializeAttachment(a); const l = { ...await this.store.get('seats') }; delete l[p.token]; await this.store.put('seats', l); try { w.send(JSON.stringify({ rtc: { moved: true } })); } catch {} this.cutOff({ ...p }); this.people();
  }
  // Whether somebody is here who runs the quiz or made it. Thirty seconds after the last of them has gone (keyless), those who were in from the start may say yes to a newcomer
  keyHere() { const who = this.store.map.get('sync')?.who || 'main'; return this.all().some(w => { const a = this.who(w), r = a.host ? a.role : a.as; return !!r && (r === 'main' || r === who); }); }
  firsts() { const at = this.store.map.get('keyless'); return !!this.ring && !!at && !this.keyHere() && Date.now() - at >= FIRSTS; }
  async keyless() {
    if (!this.ring) return; const s = this.store, at = await s.get('keyless'); await s.get('sync'); if (this.keyHere()) { if (at) await s.delete('keyless'); return; } if (!at) await s.put('keyless', Date.now());
    if (!this.firsts() && !this.soon && this.newcomers().length) this.soon = setTimeout(async () => { this.soon = null; this.doors(await this.door()); }, FIRSTS - (Date.now() - (at || Date.now())) + 50);
  }
  // Whether somebody has come in by name on a screen: Join has been pressed, and there is a team or a name
  byName(a) { return !!(a.host || a.as || (a.on || !a.v) && (a.team || a.n)); }
  // Who may be on the call: somebody who has come in by name, and a screen that has a place on it already. A screen without a name, such as a television that only shows the quiz, comes with somebody who has one and isn't new: in its own home, or in the home that sent the quiz to it. Failing that a quizmaster is asked
  async mayCall(ws, m) {
    const s = this.store, a = this.who(ws), dev = a.dev || a.pid; await this.circle(); if (this.byName(a)) return !this.isNew(a); if (a.rtc) return true; if (typeof m.token === 'string' && m.token.length === 24 && ((await s.get('seats'))?.[m.token]?.id || this.peers(ws).some(w => this.who(w).rtc.token === m.token))) return true;
    const l = { ...await s.get('screens') }, x = l[dev];
    if (await this.comesWith(ws)) { if (x && !x.ok) { delete l[dev]; await s.put('screens', l); this.doors(await this.door()); } if (this.isNew(a)) await this.ringIn([dev], { s: 1 }); return true; }
    if (!x) { l[dev] = { at: Date.now(), ...(m.tv || a.tv ? { tv: 1 } : {}) }; for (const k of Object.keys(l).slice(0, -40)) delete l[k]; await s.put('screens', l); } else if (!x.no && Date.now() - x.at > 20000) this.doors(await this.door());
    return false;
  }
  // Whether a screen without a name has somebody to come with, or a quizmaster's yes. Once the quiz has begun only the yes counts for one that is new: an address says nothing of who is there
  async comesWith(ws) {
    const s = this.store, a = this.who(ws); if ((await s.get('screens'))?.[a.dev || a.pid]?.ok) return true; if (await this.circle() && this.isNew(a)) return false; const from = (await s.get('shown'))?.[a.home] || {}, homes = new Set([a.home, ...Object.keys(from).filter(h => Date.now() - from[h] < SHOWN_FOR)].filter(Boolean));
    return this.all(ws).some(w => { const b = this.who(w); return homes.has(b.home) && this.byName(b) && !this.isNew(b); });
  }
  // The screens that were refused and may come in now are told to ask again at once, rather than when their page next does: {rtc:{moved}} has a page ask for a place of its own
  async called_() {
    for (const w of this.all()) { const a = this.who(w); if (!a.waits || (this.byName(a) ? this.isNew(a) : !await this.comesWith(w))) continue; this.patch(w, { waits: undefined }); try { w.send(JSON.stringify({ rtc: { moved: true } })); } catch {} }
  }
  // A quiz has been sent to a television. from: the address of whoever sent it. to: what stands for the television's (telly.js). In 'shown' that is in the place of its home until a screen comes from there
  async sentTo(from, to) {
    if (!SUM.test(to) || !await this.exists() || await isSum(to, from)) return; const h = await this.house(from), now = Date.now(), l = { ...await this.store.get('shown') }; if (!h) return;
    const had = l[to]; delete l[to]; l[to] = { ...had, [h]: now }; for (const k in l) { l[k] = Object.fromEntries(Object.entries(l[k]).filter(([, at]) => now - at < SHOWN_FOR)); if (!Object.keys(l[k]).length) delete l[k]; }
    // The last twenty that nobody has come from yet
    for (const k of Object.keys(l).filter(k => SUM.test(k)).slice(0, -20)) delete l[k]; await this.store.put('shown', l);
  }
  // A screen has come from an address, whose home is t. What was sent there is kept by the home from now on
  async shownAt(address, t) {
    const is = []; if (address && t) for (const k in await this.store.get('shown')) if (await isSum(k, address)) is.push(k); if (!is.length) return;
    const l = { ...await this.store.get('shown') }; for (const k of is) { l[t] = { ...l[t], ...l[k] }; delete l[k]; } await this.store.put('shown', l);
  }
  // Places on the call, kept so that a device whose link drops, or a service that restarts, carries on with the same sound and pictures
  async seat(p) {
    const l = { ...await this.store.get('seats') }; delete l[p.token]; l[p.token] = p;
    const on = new Set(this.peers().map(w => this.who(w).rtc.token)), old = Object.keys(l).filter(k => !on.has(k) && k !== p.token);
    for (const k of old) if (Object.keys(l).length > 80) { delete l[k]; await this.store.delete('e:' + k); }
    await this.store.put('seats', l);
  }
  // A place stored on its own is moved in with the others
  async before(token) { const o = await this.store.get('p:' + token); if (!o?.id) return null; await this.store.delete('p:' + token); return { id: o.id, token }; }
  place(ws) { const a = this.who(ws); return { ...a.rtc, dev: a.dev, host: !!a.host, as: a.as, role: a.role, team: a.team }; }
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
  // How voices go: quiet, held, hidden, team talk and the team that the quizmaster is with. one: in a children's quiz everybody on the call hears everybody. It has no team talk and no visit to one team, and one that is going on ends here
  async talking() {
    const { one, ...t } = await this.store.get('talk') || { quiet: false, held: [], hidden: [] }; if (!(await this.store.get('quiz'))?.young) return t;
    if (t.team || t.visit) { if (t.team) t.quiet = !!t.was; delete t.was; t.team = false; t.visit = ''; await this.store.put('talk', t); } return { ...t, one: true };
  }
  // Tells everyone who is on the call. Changes that come together are sent once
  people() {
    this.telling ||= setTimeout(async () => {
      this.telling = null;
      const talk = await this.talking(), sync = await this.store.get('sync'), who = sync?.who || 'main', quiz = await this.store.get('quiz');
      if (!quiz) return; const dry = !!(await this.store.get('flow'))?.no;
      const seated = (await this.seated()).map(a => ({ ...a, ...this.side(a, who, sync?.mt) }));
      const people = seated.filter(a => !a.rtc.tv).map(({ rtc: p, host, as, t, q }) => ({ id: p.id, n: p.n, host: !!host || as === 'main' || (!!as && as === who), qm: !!host || (!!as && as === who), live: p.live ? dry ? p.has.replace('v', '') : p.has : '', mic: !!p.mic, cam: !!p.cam && !p.away && !dry, g: p.g || 0, t, ...(q ? { q: true } : {}), ...(p.lay ? { lay: true } : {}), ...(p.away || p.off ? { away: true } : {}) }));
      const tvs = Object.fromEntries(seated.filter(a => a.rtc.tv).map(a => [a.rtc.id, a.t]));
      this.tell(w => w.rtc || w.host, { rtc: { people, tvs, ...(dry ? { dry: true } : {}), talk: { ...talk, team: !!talk.team, visit: talk.visit || '', ready: !talk.one && !!(talk.team || talk.used || quiz.talk?.team) } } });
      await this.part(seated, talk); await Rooms.tell(this);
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
  // Team talk on or off. Muting everyone waits while it's on. In a children's quiz it stays off, and whoever asks hears so
  async teamTalk(t, on) {
    on = on && !t.one;
    if (on !== !!t.team) { if (on) { t.was = t.quiet; t.quiet = false; t.used = true; } else { t.quiet = !!t.was; delete t.was; } }
    t.team = on; if (!on) t.visit = '';
    await this.store.put('talk', t); this.people();
  }
  async rtc(ws, m) {
    const s = this.store, me = this.who(ws), p = me.rtc, answer = o => { if (this.outside.has(ws)) return; try { ws.send(JSON.stringify({ rtc: { re: m.n, ...o } })); } catch {} };
    const set = o => { const now = this.who(ws).rtc; if (now) this.patch(ws, { rtc: { ...now, ...o } }); return !!now; };
    // When a connection is started again before the last one is ready, only the newest is kept
    const newest = k => { const l = this.newest.get(ws) || {}, n = l[k] = (l[k] || 0) + 1; this.newest.set(ws, l); return () => { if (l[k] !== n) throw new Error('newer'); }; };
    const save = async o => { if (!set(o)) throw new Error('left'); await this.seat(this.place(ws)); };
    try {
      if (m.op === 'talk' && (me.host || me.as === 'main')) {
        const t = await this.talking();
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
        if (!this.calls() || !(await s.get('quiz'))?.cams) return answer(this.offs?.guess && this.offs.cams ? { error: 'wait' } : { error: 'off', ...(this.offs?.cams ? { why: this.offs.mine ? 'maker' : 'owner' } : {}) });
        // A device that lost its link takes its own place again, with the connections it says still work
        if (!await this.mayCall(ws, m)) { this.patch(ws, { waits: 1 }); return answer({ error: 'name' }); }
        const known = typeof m.token === 'string' && m.token.length === 24, old = known ? this.peers(ws).find(w => this.who(w).rtc.token === m.token) : null;
        if (!old && !p && this.peers().length >= 40) return answer({ error: 'full' });
        // The purse is asked when a call starts. Near the end of what a month has free, none does, and one that is going has voices alone
        { const going = !!(await this.seated()).length, no = going ? (await s.get('flow'))?.no : await this.allowed(); if (no === 'end' || (no && !going)) return answer({ error: 'off', why: 'month' }); await this.flow(); }
        const was = old ? this.who(old).rtc : p || (known && ((await s.get('seats'))?.[m.token] || await this.before(m.token))) || null, letters = 'abcdefghijklmnopqrstuvwxyz0123456789';
        const token = was?.token || pick(letters, 24), id = was?.id || pick(letters, 8), pub = !!(m.keep?.pub && was?.pub && was.live), sub = !!(m.keep?.sub && was?.sub);
        // The same place open twice: the page that had it is told, and takes a new one if it's still there
        if (old) { const a = this.who(old); delete a.rtc; old.serializeAttachment(a); try { old.send(JSON.stringify({ rtc: { moved: true } })); } catch {} }
        this.patch(ws, { waits: undefined, rtc: { id, token, n: line(m.name, 40) || 'Player', ...(m.tv ? { tv: true } : {}), g: was?.g || 0, mic: pub && !!was.mic, cam: pub && !!was.cam, ...(pub ? { pub: was.pub, has: was.has, lay: was.lay, live: true } : { live: false, has: '' }), ...(sub ? { sub: was.sub, got: was.got || '' } : {}) } });
        await this.seat(this.place(ws)); await this.noted(ws);
        if (!sub) await s.delete('e:' + token);
        const t = await this.talking(); answer({ ok: true, id, token, pub, sub, ready: !t.one && !!(t.team || t.used || (await s.get('quiz')).talk?.team) }); await this.asked(ws);
        return this.people();
      }
      if (!p) return answer({ error: 'join' });
      if (m.op === 'leave') { await this.flow(); const a = this.who(ws); delete a.rtc; ws.serializeAttachment(a); await this.seat({ id: p.id, token: p.token, g: p.g }); await s.delete('e:' + p.token); answer({ ok: true }); return this.people(); }
      if (m.op === 'me') { set({ mic: !!m.mic, cam: !!m.cam, away: !!m.away, ...(line(m.name, 40) ? { n: line(m.name, 40) } : {}) }); answer({ ok: true }); return this.people(); }
      if (m.op === 'live') { await this.flow(); await save({ live: !!p.pub, lay: !!m.lay, ...(p.add && p.pub ? { has: p.has + p.add, add: undefined } : {}) }); answer({ ok: true }); return this.people(); }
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
      if (m.op === 'subscribe') { const last = newest('subscribe'), { sessionId } = await this.sfu('new'); last(); await this.flow(); await save({ sub: sessionId, got: '' }); await s.delete('e:' + p.token); return answer({ ok: true }); }
      if (!p.sub) return answer({ error: 'subscribe' });
      if (m.op === 'pull') {
        const sync = await s.get('sync'), who = sync?.who || 'main', talk = await this.talking(), side = new Map((await this.seated()).map(a => [a.rtc.id, { ...this.side(a, who, sync?.mt), rtc: a.rtc }])), all = new Map([...side].map(([id, a]) => [id, a.rtc])), my = side.get(p.id) || { t: '', tv: !!p.tv };
        // Team voices only go to people who may hear them. While team talk is on, so do the voices of people who haven't one
        const dry = !!(await s.get('flow'))?.no, want = (m.want || []).slice(0, 60).filter(t => { const q = all.get(t.id); return !(dry && t.k === 'v') && q?.live && q.id !== p.id && q.has.includes(t.k) && (t.k !== 't' || shares(talk, my, side.get(t.id))) && (t.k !== 'a' || !talk.team || q.has.includes('t') || hears(talk, my, side.get(t.id))); });
        if (!want.length) return answer({ tracks: [] });
        const o = await this.sfu(p.sub + '/tracks/new', { tracks: want.map(t => ({ location: 'remote', sessionId: all.get(t.id).pub, trackName: t.k, ...(t.k === 'v' && all.get(t.id).lay ? { simulcast: LAYER(t.rid) } : {}) })) });
        const got = o.tracks || [], same = got.length === want.length;
        const mids = want.map((t, i) => { const x = (same && got[i]) || got.find(x => x.sessionId === all.get(t.id).pub && x.trackName === t.k); return !x || x.errorCode ? null : x.mid; });
        await this.flow(); set({ got: (this.who(ws).rtc?.got || '') + want.map((t, i) => mids[i] === null ? '' : String(mids[i]).replace(/\D/g, '') + (t.k !== 'v' ? 's' : t.rid === 'a' || !all.get(t.id).lay ? 'a' : 'b')).join('') }); await this.seat(this.place(ws));
        const mine = want.map((t, i) => t.k === 't' && mids[i] !== null && [t.id, { mid: String(mids[i]), sub: p.sub }]).filter(Boolean);
        // Looked at again afterwards, for someone who changed team meanwhile
        if (mine.length) { await s.put('e:' + p.token, { ...await s.get('e:' + p.token), ...Object.fromEntries(mine) }); this.people(); }
        return answer({ sdp: o.sessionDescription?.sdp || null, tracks: want.map((t, i) => ({ id: t.id, k: t.k, g: all.get(t.id).g || 0, mid: mids[i] })) });
      }
      // Which size of picture this device receives
      if (m.op === 'layer') { await this.sfu(p.sub + '/tracks/update', { tracks: (m.mids || []).slice(0, 60).map(x => ({ mid: String(x), simulcast: LAYER(m.rid) })) }, 'PUT'); await this.flow(); set({ got: takes(this.who(ws).rtc?.got, m.mids, m.rid === 'a' ? 'a' : 'b') }); return answer({ ok: true }); }
      if (m.op === 'answer') { await this.sfu(p.sub + '/renegotiate', { sessionDescription: { type: 'answer', sdp: m.sdp } }, 'PUT'); return answer({ ok: true }); }
      if (m.op === 'close') {
        const k = 'e:' + p.token, had = await s.get(k), mids = new Set((m.mids || []).map(String)); if (had && Object.values(had).some(x => mids.has(x.mid))) await this.ears(k, Object.fromEntries(Object.entries(had).filter(([, x]) => !mids.has(x.mid))));
        await this.sfu(p.sub + '/tracks/close', { force: true, tracks: (m.mids || []).slice(0, 60).map(x => ({ mid: String(x) })) }, 'PUT'); await this.flow(); set({ got: takes(this.who(ws).rtc?.got, m.mids, '') }); await this.seat(this.place(ws)); return answer({ ok: true });
      }
      answer({ error: 'op' });
    } catch (e) { answer({ error: 'service', why: String(e.message || e).slice(0, 80) }); }
  }
}

// Puts something at the end of a list that has room for so many, and lets the first ones go
const last = (l, k, v, most) => { l.delete(k); l.set(k, v); while (l.size > most) l.delete(l.keys().next().value); return v; };
// A quiz that has been deleted has no files any more
const unfiled = (env, code) => env.PURSE ? purse_(env).unfiled(code).catch(() => {}) : null;
// Whether an address has looked up more than sixty codes this minute
const looks = new Map();
function often(ip) { const m = Math.floor(Date.now() / 60000), l = looks.get(ip), n = l?.m === m ? l.n + 1 : 1; last(looks, ip, { m, n }, 5000); return n > 60; }
// Whether whoever has this sign-in is the owner: signed in with the address where the owner hears by email
const owns = async (env, desk, token, me) => { try { me ||= token ? await desk.who(token) : null; return !!me?.email.includes('@') && await purse_(env).owns(me.email); } catch { return false; } };
// Whether emails go, as the Desk said in the last five minutes. While one request asks again, and for half a minute when the Desk can't be had, the others have the last answer. There is none when there has never been one. Only the answer is kept, so nobody waits for what somebody else has asked
let well = null; const wellNow = async desk => { const now = Date.now(); if (well && Math.abs(now - well.at) <= 3e5) return well.is; if (well) well.at = now - 27e4; try { well = { is: (await desk.well()).mail, at: now }; } catch {} return well?.is; };
// Whether pictures that players sent are turned off, for results pages, which belong to no quiz in use. Asked of the purse every thirty seconds at the most, while such pages are open, and everybody who comes meanwhile waits for the same answer. When it can't be had the last one holds, and none is shown when there has never been one
let offs = null; const noPics = env => {
  const now = Date.now(), was = offs?.is; if (!offs || now - offs.at > 30000) { const o = offs = { at: now, is: was }; o.ask = purse_(env).switches().then(x => { o.is = !!x.pics; }, e => { o.is = /does not implement/.test(e?.message) ? false : was ?? true; o.at = now - 25000; }).then(() => o.is); } return offs.ask;
};
// What a results page is sent, without those pictures while they are off
const unpictured = async (o, env) => { const l = [o?.evening, ...(o?.evenings || [])].filter(e => e?.best?.some(x => x.pic)); if (l.length && await noPics(env)) for (const e of l) e.best = e.best.filter(x => !x.pic); return o; };
// ---- Wrong codes. A home can try twenty different ones in ten minutes, and then waits ten minutes. One that has opened a quiz from there in the last twelve hours goes on opening it. The same one again isn't counted, nor is one that no quiz can have. Each copy of the Worker counts for itself
const TRIES = 20, TRIES_IN = 6e5, OPEN_FOR = 432e5, homes = new Map(), REAL = /^([BDGHKLMNPRTVZ][AEIOU]){2}[BDGHKLMNPRTVZ]$/, tries = ip => last(homes, ip, homes.get(ip) || { wrong: new Map(), open: new Map(), until: 0 }, 5000);
// Whether a home may ask about a code now. The code counts as wrong until right() takes it off
function may(ip, code) {
  const h = tries(ip), now = Date.now(); if (now - h.open.get(code) < OPEN_FOR) return true; if (h.until > now) return false;
  for (const [c, at] of h.wrong) if (now - at > TRIES_IN) h.wrong.delete(c); if (!REAL.test(code) || h.wrong.has(code)) return true;
  if (h.wrong.size >= TRIES) { h.wrong.clear(); h.until = now + TRIES_IN; return false; } h.wrong.set(code, now); return true;
}
// For how many minutes a home waits
const rest = ip => Math.max(1, Math.ceil((tries(ip).until - Date.now()) / 6e4));
function right(ip, code) { const h = tries(ip); h.wrong.delete(code); last(h.open, code, Date.now(), 50); }
const CODE = /^[A-Z]{5}$/, PAGE = /^https?:\/\/(cooperking\.github\.io|griffquiz\.com|localhost:\d+)\/[\w\/.-]*$/;
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname, site = /^(www\.)?griffquiz\./.test(u.hostname) ? 'Griffquiz' : 'Quizzes';
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const quiz = c => env.QUIZ.get(env.QUIZ.idFromName(c)), desk = env.DESK.get(env.DESK.idFromName('desk'));
    const code = (u.searchParams.get('code') || '').toUpperCase(), key = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), ip = home(req.headers.get('cf-connecting-ip') || 'x');
    // How far this screen is from the quiz: from it to Cloudflare, as the network measured it, and from there on. The page has no say in it
    const measure = (q, link) => ctx?.waitUntil?.((async () => { let best = 1e4; for (let i = 0; i < 3; i++) { const t = Date.now(); await q.near(); best = Math.min(best, Date.now() - t); } await q.lag(link, best + (+req.cf?.clientTcpRtt || 0)); })().catch(() => {}));
    // Something in a page has broken. The answer is the same whatever it said and whatever becomes of it
    if (p === '/api/broke') { const o = req.method === 'POST' && env.PURSE && await broke(req, ip).catch(() => null); if (o) ctx.waitUntil(purse_(env).breaks(o).then(counted).catch(() => {})); return new Response(null, { status: 204, headers: CORS }); }
    try {
      // Play with friends has its own codes and its own objects
      const f = await friends(req, env, u, { json, ip, owner: async () => await sha('owner:' + key) === OWNER }); if (f) return f;
      let m;
      if ((m = /^\/live\/([A-Z]{5})$/.exec(p) || (p === '/' && /^([A-Z]{5})$/.exec(u.searchParams.get('live') || ''))) && /^websocket$/i.test(req.headers.get('Upgrade') || '')) {
        // A page can't read why a link was refused, so the reason goes in the closing message
        const shut = why => { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.close(4000, why.slice(0, 100)); return new Response(null, { status: 101, webSocket: client }); };
        if (!may(ip, m[1])) return shut('429 wait ' + rest(ip));
        try {
          const q = quiz(m[1]), link = pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), headers = new Headers(req.headers); headers.set('x-link', link); headers.set('x-home', ip);
          const r = await q.fetch(new Request(req, { headers })); if (r.status !== 404) right(ip, m[1]); if (r.status !== 101) return shut(`${r.status} ${await r.text()}`);
          measure(q, link); return r;
        } catch (e) { tries(ip).wrong.delete(m[1]); return shut(String(e.message || e)); }
      }
      // For the page that checks connections: an answer that says something at once and ends three seconds later
      if (p === '/link' && req.method === 'POST') { const { readable, writable } = new TransformStream(), w = writable.getWriter(); ctx.waitUntil((async () => { await w.write(enc.encode('0\n')); await new Promise(r => setTimeout(r, 3000)); await w.write(enc.encode('1\n')); await w.close(); })().catch(() => {})); return new Response(readable, { headers: { ...CORS, 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform' } }); }
      // The second way in
      if ((m = /^\/link\/([A-Z]{5})$/.exec(p)) && req.method === 'POST') {
        if (+req.headers.get('content-length') > TAKE * 3) return json({ error: 'size' }, 413);
        const body = await req.text(); let opens; try { opens = JSON.parse(body)?.open; } catch {} if (opens && !may(ip, m[1])) return json({ error: 'wait ' + rest(ip) }, 429);
        const q = quiz(m[1]), link = pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), r = await q.fetch(new Request(u.origin + p, { method: 'POST', body, headers: { 'x-link': link, 'x-home': ip } })); if (opens && r.status !== 404) right(ip, m[1]);
        // Only the request that opens it is measured: that one is answered with the screen's token
        if (r.ok && r.headers.has('x-new')) measure(q, link); return r;
      }
      if ((m = /^\/m\/([A-Z]{5})\/([a-z0-9]{20})$/.exec(p)) && req.method === 'GET') {
        const h = {}; if (req.headers.get('range')) h.range = req.headers.get('range');
        h['x-home'] = ip; return quiz(m[1]).fetch('https://quiz/' + m[2] + '?t=' + encodeURIComponent(u.searchParams.get('t') || ''), { headers: h });
      }
      // A group's page: its evenings and what is coming. Only someone with its address can ask
      if ((m = /^\/kept\/([a-z0-9]{20})\/([a-z0-9]{20})$/.exec(p)) && req.method === 'GET') return (await noPics(env)) ? notHere() : quiz('group:' + m[1]).fetch('https://quiz/kept/' + m[2]);
      if (p === '/api/group' && req.method === 'GET') {
        if (often(ip)) return json({ error: 'wait' }, 429); const id = u.searchParams.get('id') || '', ev = u.searchParams.get('ev') || '', o = GROUP.test(id) && await (u.searchParams.has('one') ? quiz('group:' + id).one(ev) : quiz('group:' + id).look(ev));
        return o ? json(await unpictured(o, env)) : json({ error: 'gone' }, 404);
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
        if (b.key) { if (!await desk.few('key:' + ip, 60)) return json({ error: 'wait' }, 429); const role = CODE.test(b.quiz) && await quiz(b.quiz).opens(b.key); return role && role !== 'main' ? json(await desk.admit(`link:${b.quiz}:${role}`, { code: b.quiz, key: String(b.key).toLowerCase() })) : json({ error: 'email' }, 403); }
        if (!email) return json({ error: 'email' }, 400);
        // was: the sign-in that this device has had until now
        if (b.code) { const o = await desk.enter(email, b.code); if (o.token && typeof b.was === 'string' && b.was) await desk.join(o.token, b.was).catch(e => console.error(e)); return json(o, o.error ? 403 : 200); }
        const c = await desk.code(email, ip); if (!c) return json({ error: 'wait', ...await desk.pause(email, ip).catch(() => ({})) }, 429);
        const o = await mail(env, email, `Your quiz code: ${c}`, `Your code to sign in is ${c}.\n\nIt works for ten minutes.\n\nIf you didn’t ask for this, you can ignore it.`);
        return o.ok ? json({ ok: true }) : o.full ? json({ error: 'wait', day: true, at: Date.now() + 864e5 }, 429) : json({ error: 'mail' }, 502);
      }
      // The signed-in person's quizzes: the ones they made or opened, and the ones they were added to by email
      if (p === '/api/me') {
        const me = await desk.who(key); if (!me) return json({ error: 'in' }, 401);
        if (req.method === 'DELETE') { await desk.leave(key); return json({ ok: true }); }
        if (req.method === 'POST') { const l = []; for (const q of ((await req.json()).add || []).slice(0, 50)) { const role = CODE.test(q.code) && await quiz(q.code).opens(q.key); if (role) l.push({ code: q.code, key: String(q.key).toLowerCase(), role }); } if (l.length) await desk.adds(key, l); }
        const now = await desk.who(key), out = [], card = (c, ...a) => quiz(c).card(...a).catch(() => 'later');
        const no = await desk.numberOf(now.email), [mine, asked] = await Promise.all([Promise.all(now.quizzes.map(q => card(q.code, q.key, undefined, undefined, q.s ? '' : no))), Promise.all(now.asked.map(a => card(a.code, null, a.id, me.email)))]);
        const link = /^link:([A-Z]{5}):(.+)$/.exec(now.email); now.quizzes.forEach((q, i) => { if (mine[i]?.key && (!link || q.code === link[1] && mine[i].role === link[2])) out.push({ code: q.code, ...mine[i] }); });
        if (mine.some(c => !c)) await desk.keep(now.email, { only: now.quizzes.filter((q, i) => mine[i]).map(q => q.key) });
        now.asked.forEach((a, i) => { const c = asked[i]; if (c?.key && !out.some(q => q.code === a.code && q.key === c.key)) out.push({ code: a.code, ...c }); });
        const yes = env.PURSE && await purse_(env).mayOf(no).catch(() => '');
        return json({ email: me.email.startsWith('link:') ? '' : me.email, ...(yes ? { may: yes } : {}), name: out.find(q => q.n)?.n || '', maker: now.maker, quizzes: out });
      }
      // Asks the owner for cameras and typed messages in the quizzes one makes: {t: a line about oneself}. Only for somebody signed in with an address
      if (p === '/api/ask' && req.method === 'POST') {
        const me = key ? await desk.who(key) : null; if (!me?.email.includes('@')) return json({ error: 'in' }, 403); const text = await req.text(); if (text.length > 4000) return json({ error: 'size' }, 413);
        const t = line(JSON.parse(text)?.t, 140); if (!await desk.few('may:' + me.email, 5)) return json({ error: 'wait' }, 429); const may = await purse_(env).askYes(await desk.numberOf(me.email, true), t).catch(() => ''); return may ? json({ may }) : json({ error: 'later' }, 503);
      }
      // Anyone who can make quizzes can invite others to
      if (p === '/api/invite' && req.method === 'POST') {
        const me = await desk.who(key); if (!me?.maker) return json({ error: 'in' }, 403);
        const b = await req.json(), to = mailbox(b.email); if (!PAGE.test(b.page || '')) return json({ error: 'page' }, 400);
        // A link to pass on signs in somebody new, whom nobody has named
        const link = async o => {
          if (!await desk.few('links:' + me.email, 40)) return json({ error: 'wait' }, 429); const who = 'link:' + pick('abcdefghijklmnopqrstuvwxyz0123456789', 12), t = await desk.invite(who, 3);
          if (await owns(env, desk, '', me)) await desk.choose(who).catch(() => {}); return json({ ...o, link: `${b.page}#in=${t}` });
        };
        if (!b.email) return link();
        if (!to) return json({ error: 'email' }, 400);
        // No more by email today: a link to pass on, which nobody else is told of. later: an email can go tomorrow
        if (!await desk.letter([me.email, ip], to).catch(() => false)) return link({ sent: false, later: true });
        await desk.keep(to, { maker: true });
        // Only a short name of what somebody typed is in the subject
        const from = typed(named(b.name), 30) || 'Someone', whole = from === 'Someone' && me.email.includes('@') ? me.email : from;
        // The link for an address is in the email and nowhere else. When that couldn't be sent there is one to pass on
        const o = await mail(env, to, `${from} has invited you to make a quiz`, `Hello,\n\n${whole} has invited you to make quizzes and run them for anyone you like.\n\nOpen this to start. It signs you in:\n${b.page}#in=${await desk.invite(to, 10, 2)}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`);
        // no: the owner has invited somebody they have said no to before, which stays
        const no = o.ok && await owns(env, desk, '', me) && await desk.choose(to).catch(() => false);
        return o.ok ? json({ sent: true, ...(no ? { no } : {}) }) : link({ sent: false, ...(o.full ? { later: true } : {}) });
      }
      if (p === '/api/new' && req.method === 'POST') {
        const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
        const b = JSON.parse(text), me = key ? await desk.who(key) : null, from = !me?.maker && b.quiz && Array.isArray(b.from) ? (await Promise.all(b.from.slice(0, 5).map(q => CODE.test(q?.code) ? quiz(q.code).opens(q.key).catch(() => null) : null))).indexOf('main') : -1, own = from >= 0 && await desk.few('from:' + ip, 20);
        // from: quizzes whose keys are on the device that asks. Whoever has made one here can make the next without signing in
        const ok = me?.maker || own ? 'yes' : await desk.allowed(b.password, ip);
        if (ok !== 'yes') return json({ error: ok === 'wait' ? 'wait' : 'password' }, 403);
        if (me && !me.maker) await desk.keep(me.email, { maker: true });
        if (!b.quiz) return json({ ok: true });
        if (typeof b.quiz !== 'object' || (b.quiz.rounds || []).some?.(bent)) return json({ error: 'quiz' }, 400);
        // Whose it is: the person's own number, or that of the quiz whose key they made it with
        const by = me ? await desk.numberOf(await desk.person(key)) : from >= 0 ? await quiz(b.from[from].code).madeBy() : '';
        for (let i = 0; i < 20; i++) {
          const c = [0, 1, 2, 3, 4].map(n => pick(n % 2 ? 'AEIOU' : 'BDGHKLMNPRTVZ', 1)).join(''), k = await quiz(c).create(b.quiz, c, by, !!me);
          if (k) { const when = +b.quiz.when || 0; if (when && GROUP.test(b.quiz.group)) try { await quiz('group:' + b.quiz.group).coming({ code: c, t: line(b.quiz.title, 80), when, at: Date.now() }); } catch {} if (me) await desk.adds(key, [{ code: c, key: k, role: 'main', made: true }]); await desk.note(c, String(b.quiz.title || '').slice(0, 80), me ? by : ''); return json({ code: c, key: k }); }
        }
        return json({ error: 'codes' }, 500);
      }
      // Whether emails go, for anybody who asks: yes or no, and nothing else. Each copy of the Worker asks the Desk once in five minutes
      if (p === '/api/well' && req.method === 'GET') { const is = await wellNow(desk); return is === undefined ? json({ error: 'busy' }, 503) : json({ mail: is }); }
      if (p === '/api/exists') { if (often(ip)) return json({ error: 'wait' }, 429); if (!may(ip, code)) return json({ error: 'wait', mins: rest(ip) }, 429); const is = CODE.test(code) && await quiz(code).exists(); if (is) right(ip, code); return json({ exists: is, ...(is && await quiz(code).anyNow().catch(() => false) ? { any: true } : {}) }); }
      // How the quizzes a device has played went, for its home page: up to six of {code, place, team}
      if (p === '/api/after' && req.method === 'POST') {
        if (often(ip)) return json({ error: 'wait' }, 429); const text = await req.text(); if (text.length > 4000) return json({ error: 'size' }, 413); const o = JSON.parse(text).l, l = (Array.isArray(o) ? o : []).slice(0, 6), real = x => CODE.test(x?.code) && !/^[CJSW]/.test(x.code);
        if (l.filter(real).map(x => may(ip, x.code)).includes(false)) return json({ error: 'wait' }, 429);
        return json({ l: await Promise.all(l.map(async x => real(x) && await quiz(x.code).exists() ? right(ip, x.code) || { code: x.code, ...await quiz(x.code).after(String(x.place || ''), String(x.team || '')) } : { code: String(x?.code || '').slice(0, 5), gone: true })) });
      }
      // Playing any time: players with a key of their own in the message, quizmasters with the quiz's
      if (p === '/api/any' && req.method === 'POST') {
        const text = await req.text(); if (text.length > 20000) return json({ error: 'size' }, 413); const b = JSON.parse(text);
        if (!CODE.test(code) || !b || typeof b !== 'object') return json({ error: 'none' }, 404);
        if (b.op === 'look' && !b.me && often('any:' + ip)) return json({ error: 'fast' }, 429);
        const role = key ? await quiz(code).opens(key) : ''; if (key && !role) return json({ error: 'key' }, 403); if (!role && !may(ip, code)) return json({ error: 'fast' }, 429);
        const o = await quiz(code).anyTime(role, { ...b, code }, ip); if (o.error !== 'none') right(ip, code); return json(o, { none: 404, fast: 429, who: 403, locked: 403, failed: 500 }[o.error] || 200);
      }
      if (p.startsWith('/api/owner/')) {
        if (await sha('owner:' + key) !== OWNER) return json({ error: 'key' }, 403);
        if (p === '/api/owner/off') { const o = await purse_(env, true).turn(req.method === 'POST' ? await req.json() : {}); offs = null; return json(o); }
        if (p === '/api/owner/quizzes') return json({ quizzes: await desk.all() });
        // Whoever makes quizzes, those who wait for an answer first: [{id, email, since, quizzes, last, may, asked: {at, t}}]. POST {id, may: true or false} answers one, and gives that person as they are then. POST {on: true}: from now on somebody new needs a yes, and whoever has a quiz in their list now has it; {on: false} ends that. GET with ?day says how many that would be: {asks: since when, or null, yes}
        if (p === '/api/owner/makers') {
          const those = async () => { const d = await purse_(env, true).askDay(); return d.asks ? [] : desk.makers(d.ended); }; if (req.method === 'GET' && u.searchParams.has('day')) return json(await purse_(env, true).wouldAsk(await those()));
          const b = req.method === 'POST' ? await req.json() : null, purse = purse_(env, true); if (typeof b?.on === 'boolean') return json(await purse.askFrom(b.on, b.on ? await those() : []));
          const folk = await desk.folk(); if (b) { if (typeof b.may !== 'boolean') return json({ error: 'may' }, 400); if (!b.id || !folk.some(x => x.no === b.id)) return json({ error: 'id' }, 404); await purse.allow(b.id, b.may); }
          const { asks, l } = await purse.mays(), all = folk.filter(x => x.no && (x.quizzes || l[x.no])).map(({ no, ...x }) => { const m = l[no] || {}, may = m.yes || !asks && !m.no ? 'yes' : m.asked ? 'asked' : 'no'; return { id: no, ...x, may, ...(may === 'asked' ? { asked: m.asked } : {}) }; });
          return json(b ? all.find(x => x.id === b.id) || { error: 'id' } : all.sort((a, c) => (a.asked?.at || Infinity) - (c.asked?.at || Infinity) || c.last - a.last));
        }
        // What is stored in files. Quizzes that have never been counted are, a hundred at a time: left says how many are still to come. POST {since}: every one that hasn't been counted since then
        if (p === '/api/owner/files') {
          const purse = purse_(env, true), l = await desk.all(), since = req.method === 'POST' ? Math.min(Date.now(), +(await req.json()).since || 0) : 0, todo = await purse.uncounted(l.map(q => q.code), since), seen = new Set(); let done = 0;
          for (let i = 0; i < Math.min(100, todo.length); i += 20) await Promise.all(todo.slice(i, i + 20).map(async c => {
            try {
              const o = await quiz(c).filed(c), at = Date.now(); done++; if (!o) return void await purse.filed(c, { own: 0, photos: 0, at }); const { group, ...x } = o; await purse.filed(c, { ...x, at }); if (!group || seen.has(group)) return; seen.add(group); await purse.filed('g-' + group, { pages: await quiz('group:' + group).paged(), at });
            } catch (e) { console.error(e); }
          }));
          const titles = new Map(l.map(q => [q.code, q.title])), o = await purse.filesNow(); return json({ ...o, most: o.most.map(x => ({ ...x, title: titles.get(x.code) || '' })), quizzes: l.length, left: todo.length - done });
        }
        if (p === '/api/owner/month') return json(await purse_(env, true).ofMonth(req.method === 'POST' ? (await req.json()).open : undefined));
        // Where the owner hears by email of what needs them (news.js). {to: an address, or '' to take it out}. mail: whether emails go at all, and since when they don't (well() in the Desk)
        if (p === '/api/owner/mail') { const well = async o => json({ ...o, ...await desk.well().catch(() => ({})) }); if (req.method !== 'POST') return well(await purse_(env, true).news()); const t = (await req.json()).to, to = mailbox(t); return t !== '' && !to ? json({ error: 'email' }, 400) : well(await purse_(env, true).news(to)); }
        // What players have reported, the newest first: {list: [{id, code, title, k, of, n, t, why, say, at, own, pic: 'photo' or 'drawing', gone: the same once the copy has gone}], days: how long a report stays, picDays: how long the copy does, lost}. POST {done: id} takes one away. ?pic=ID gives its picture: a photo as it was, or {g} for a drawing
        if (p === '/api/owner/reports') {
          const purse = purse_(env, true), id = u.searchParams.get('pic'); if (!id) return json(await purse.reportsNow(req.method === 'POST' ? String((await req.json()).done || '') : '')); const x = await purse.reportPic(id); if (!x) return json({ error: 'none' }, 404);
          return x.g ? json({ g: x.g }) : new Response(x.b, { headers: { ...CORS, 'content-type': x.type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
        }
        if (p === '/api/owner/broke' && req.method === 'GET') return json(await purse_(env, true).breakages());
        // {email}: what is kept under an address. {email, go: true}: it goes at once. The address is never in the request's own address
        if (p === '/api/owner/person' && req.method === 'POST') { const b = await req.json(), who = mailbox(b.email); if (!who) return json({ error: 'email' }, 400); try { return json(await desk.about(who, b.go === true)); } catch { return json({ error: 'later' }, 503); } }
        if (p === '/api/owner/password' && req.method === 'POST') {
          const b = await req.json(); if (tidy(b.password).length < 8) return json({ error: 'short' }, 400);
          await desk.setPassword(b.password); return json({ ok: true });
        }
        if (p === '/api/owner/quiz' && req.method === 'DELETE' && CODE.test(code)) { try { const g = await quiz(code).grouped(); if (g) await quiz('group:' + g).forgetQuiz(code); } catch {} await quiz(code).wipe(); await desk.drop(code); await unfiled(env, code); return json({ ok: true }); }
        return json({ error: 'path' }, 404);
      }
      if (p === '/api/quiz' || p === '/api/video' || p === '/api/media' || p === '/api/films' || p === '/api/sweep' || p === '/api/masters' || p === '/api/evening') {
        const role = CODE.test(code) && await quiz(code).opens(key);
        if (!role) return json({ error: 'key' }, 403);
        const q = quiz(code);
        if (p === '/api/evening') {
          if (role !== 'main') return json({ error: 'main' }, 403);
          if (req.method === 'DELETE') return json({ ok: await q.unkeep(code, u.searchParams.get('id') || '') });
          if (req.method !== 'POST') return json({ group: await q.grouped(), pages: await q.pages(code) });
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text); return json(b.only === 'group' ? { group: await q.together() } : await q.evening({ ...b, code }));
        }
        if (p === '/api/video') return json(await q.video());
        if (p === '/api/films') return json({ films: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(FILMS), c => c.charCodeAt(0)))) });
        if (p === '/api/media' && req.method === 'POST') return q.fetch('https://quiz/keep', { method: 'POST', body: req.body, headers: { 'content-type': req.headers.get('content-type') || '' } });
        if (p === '/api/sweep' && req.method === 'POST') return json({ bytes: await q.sweep((await req.json()).used || []) });
        if (p === '/api/masters') {
          if (req.method !== 'POST') return json({ error: 'main' }, 403);
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          // who: the sign-in of whoever asks, where there is one. A quizmaster whom the owner adds has the owner's yes, for quizzes of their own
          const { who, ...b } = JSON.parse(text), o = await q.people_(b, role), to = role === 'main' && mailbox(b.email), ours = role === 'main' && !o.error && ['add', 'email', 'key'].includes(b.op) && await owns(env, desk, typeof who === 'string' && who), own = x => `link:${code}:${x.id}`;
          if (role === 'main' && !o.error && (b.op === 'key' || b.op === 'remove')) await desk.choose(own(b), '', false).catch(() => {});
          if (to && !o.error && (b.op === 'add' || b.op === 'email')) {
            const x = o.masters.find(x => b.op === 'email' ? x.id === b.id : x.email === to && x.n === line(b.n, 30));
            if (x) await desk.keep(to, { ask: { code, id: x.id } });
            // The invitation says who it's from and where to sign in
            if (x && PAGE.test(b.page || '')) if (!await desk.letter([code, ip], to).catch(() => false)) Object.assign(o, { sent: false, later: true }); else { const m = await mail(env, to, `${typed(named(o.quiz.me), 30) || 'Someone'} has asked you to run a round of a quiz`, `Hello ${typed(x.n, 30)},\n\n${typed(o.quiz.me, 40) || 'The quizmaster'} would like you to write and run a round of ${typed(o.quiz.title, 80) || 'a quiz'}. Nobody else can see your questions.\n\nOpen this to start. It signs you in:\n${b.page}#in=${await desk.invite(to, 10, 2)}\n\nIt works for thirty days. After that, sign in on the same page with this email address.\n`); o.sent = m.ok; if (m.full) o.later = true; }
          }
          if (ours) {
            // By the email when one has gone, or else by the link that is passed on
            const x = o.masters.findLast(x => b.op === 'add' ? x.n === line(b.n, 30) && (x.email || '') === (to || '') : x.id === b.id), no = x && await (to && o.sent ? desk.choose(to) : desk.choose(own(x), x.key)).catch(() => false); if (no) o.no = true;
          }
          return json(o);
        }
        if (req.method === 'GET') return json(await q.read(role, u.searchParams.has('played'), code));
        if (req.method === 'DELETE' && role !== 'main') return json({ error: 'main' }, 403);
        if (req.method === 'DELETE') { try { const g = await q.grouped(); if (g) { const o = quiz('group:' + g); await (u.searchParams.get('pages') === 'keep' ? o.uncoming(code) : o.forgetQuiz(code)); } } catch {} await q.wipe(); await desk.drop(code); await unfiled(env, code); return json({ ok: true }); }
        if (req.method === 'PUT') {
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text); if (!b.quiz || !Array.isArray(b.quiz.rounds) || b.quiz.rounds.length > 100 || b.quiz.rounds.some(bent)) return json({ error: 'quiz' }, 400);
          const r = await q.write(role, b.quiz, b.rev);
          // Telling the group never stops a save, and an object still running the version before has no groups
          if (r.rev && role === 'main') try { const g = await q.grouped(), when = +b.quiz.when || 0; if (g && when) await quiz('group:' + g).coming({ code, t: line(b.quiz.title, 80), when, at: Date.now() }); else if (g) await quiz('group:' + g).uncoming(code); } catch {}
          if (r.rev && b.titled && role === 'main') await desk.note(code, String(b.quiz.title || '').slice(0, 80));
          return json(r, r.conflict ? 409 : 200);
        }
      }
      return new Response('Quiz maker', { status: p === '/' ? 200 : 404, headers: { ...CORS, 'content-type': 'text/plain' } });
    } catch (e) {
      // An object still running the version before doesn't know everything yet, and a purse may take too long (ask.js)
      if (/does not implement|^late$/.test(e?.message)) return json({ error: 'later' }, 503);
      return json({ error: 'failed' }, e instanceof SyntaxError ? 400 : 500);
    }
  }
};
