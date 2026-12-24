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
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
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
  // Loads one locked quiz from the site, once
  async seedKey() {
    let k = await this.ctx.storage.get('seed:key');
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
      k = { priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(await crypto.subtle.exportKey('spki', p.publicKey)) };
      await this.ctx.storage.put('seed:key', k);
    }
    return k.pub;
  }
  async seedRun(o) {
    const was = await this.ctx.storage.get('seed:done');
    if (was) return was;
    const k = await this.ctx.storage.get('seed:key');
    const priv = await crypto.subtle.importKey('jwk', k.priv, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
    const raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, unb64(o.k)), aes = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const quiz = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, aes, unb64(o.d))));
    const pics = [], got = [];
    for (const r of quiz.rounds) for (const q of r.q) if (q.m?.k === 'pic') pics.push(q.m);
    for (const m of pics) { const r = await fetch('https://cooperking.github.io/' + m.id); if (!r.ok) throw new Error('picture ' + m.id); got.push(await r.arrayBuffer()); }
    let code, key;
    for (let i = 0; i < 20 && !key; i++) { code = [0, 1, 2, 3, 4].map(n => pick(n % 2 ? 'AEIOU' : 'BDGHKLMNPRTVZ', 1)).join(''); key = await this.env.QUIZ.get(this.env.QUIZ.idFromName(code)).create(quiz); }
    const stub = this.env.QUIZ.get(this.env.QUIZ.idFromName(code));
    for (let i = 0; i < pics.length; i++) pics[i].id = (await (await stub.fetch('https://quiz/keep', { method: 'POST', body: got[i], headers: { 'content-type': 'image/jpeg' } })).json()).id;
    const w = await stub.write(quiz, 1);
    await this.note(code, quiz.title);
    const mine = await crypto.subtle.importKey('spki', unb64('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0glcn5azmwN9tCQ+uPjo4YNMUPAsiBOaJC/GYR8RV0fTpAUgsNxN9LSiF+4Ptc+jAfdFsbHmj9/CpGi3d+qucRiG8BWrnBOzzbxw5h5tKVmKC/eGsNswb4nMCSnKfNSrADaS3Tml652y7YdCIW2ZcmdmwoO00lztYzEctHFAJBd8HQrR/bFMo6yNAnlTaYM1wqjNO9C4GOO5DNrWQg/Z0KIAHu1Gce8GzqD/+SCxBzZq3qoWYO9VymrCeQqGD6zlsga6njKkF0E5h/OtlYE8E7cVCWVsZ2j+Xc1LsJEtQwbCKe8zVS9ZvURMA3bcIJeirHNX2PFfYzpLDvQfmA1cBQIDAQAB'), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
    const done = b64(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, mine, enc.encode(JSON.stringify({ code, key, rev: w.rev, pics: pics.filter(p => /^[a-z0-9]{20}$/.test(p.id)).length }))));
    await this.ctx.storage.put('seed:done', done);
    return done;
  }
  async note(code, title) { await this.ctx.storage.put('quiz:' + code, { code, title, at: Date.now() }); }
  async drop(code) { await this.ctx.storage.delete('quiz:' + code); }
  async all() { return [...(await this.ctx.storage.list({ prefix: 'quiz:' })).values()].sort((a, b) => b.at - a.at); }
}

// ---- One for each quiz
export class Quiz extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async create(quiz) {
    if (await this.ctx.storage.get('lock')) return null;
    const key = [4, 4, 4].map(n => pick('abcdefghjkmnpqrstuvwxyz23456789', n)).join('-');
    await this.ctx.storage.put({ lock: await sha('quiz:' + key), quiz, rev: 1 });
    return key;
  }
  async exists() { return !!await this.ctx.storage.get('lock'); }
  async opens(key) { const l = await this.ctx.storage.get('lock'); return !!l && l === await sha('quiz:' + String(key).toLowerCase()); }
  async read() { const m = await this.ctx.storage.get(['quiz', 'rev', 'state', 'bytes']); return { quiz: m.get('quiz'), rev: m.get('rev'), state: m.get('state'), bytes: m.get('bytes') || 0 }; }
  async write(quiz, rev) {
    const now = await this.ctx.storage.get('rev');
    if (rev !== now) return { conflict: now };
    await this.ctx.storage.put({ quiz, rev: now + 1 });
    return { rev: now + 1 };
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
    await this.ctx.storage.put({ [`f:${id}`]: { type, size: body.length }, bytes: bytes + body.length });
    return json({ id });
  }
  // Removes files the quiz no longer uses, once they are a day old or when asked
  async sweep(used) {
    const files = await this.ctx.storage.list({ prefix: 'f:' });
    let bytes = 0;
    for (const [k, f] of files) {
      const id = k.slice(2);
      if (used.includes(id)) { bytes += f.size; continue; }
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
      server.send(JSON.stringify({ frame: frame || null, teams: teams.map(t => ({ id: t.id, n: t.n })) }));
      this.count();
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname === '/keep') return this.keep(req);
    return this.give(u.pathname.slice(1), req.headers.get('range'));
  }

  // ---- Live
  who(w) { return w.deserializeAttachment() || {}; }
  all(not) { return this.ctx.getWebSockets().filter(w => w !== not && w.readyState === 1); }
  tell(test, o, not) { const t = JSON.stringify(o); for (const w of this.all(not)) if (test(this.who(w))) try { w.send(t); } catch {} }
  count(leaving) { this.tell(w => w.host, { players: this.all(leaving).filter(w => !this.who(w).host).length }, leaving); }
  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 200000) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    const me = this.who(ws), s = this.ctx.storage;
    if (typeof m.key === 'string') {
      if (!await this.opens(m.key)) return ws.close(4001, 'wrong key');
      ws.serializeAttachment({ host: true });
      const teams = await s.get('teams') || [], answers = {};
      for (const [k, v] of await s.list({ prefix: 'a:' })) answers[k.slice(2)] = v;
      ws.send(JSON.stringify({ host: true, teams, answers }));
      return this.count();
    }
    if (me.host) {
      if (m.frame) {
        await s.put({ frame: m.frame, open: (m.frame.open || []).map(o => ({ id: o.id, k: o.k })) });
        this.tell(w => !w.host, { frame: m.frame });
      }
      if (m.state && JSON.stringify(m.state).length < 100000) await s.put('state', m.state);
      if (m.teams) {
        const teams = m.teams.slice(0, 200).map(t => ({ id: String(t.id).slice(0, 12), n: String(t.n || '').slice(0, 40) }));
        for (const t of await s.get('teams') || []) if (!teams.some(x => x.id === t.id)) await s.delete('a:' + t.id);
        await s.put('teams', teams);
        this.tell(w => !w.host, { teams });
        this.tell(w => w.host, { teams }, ws);
      }
      if (m.clear) {
        await s.delete([...(await s.list({ prefix: 'a:' })).keys()].slice(0, 128));
        this.tell(w => true, { cleared: true });
      }
      return;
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
        this.tell(() => true, { teams });
      }
      ws.serializeAttachment({ team: t.id });
      ws.send(JSON.stringify({ team: t, mine: await s.get('a:' + t.id) || {} }));
    } else if (m.ans && me.team) {
      const { r, q } = m.ans, t = String(m.ans.t || '').slice(0, 200), o = (await s.get('open') || []).find(o => o.id === r);
      if (!o || !Number.isInteger(q) || q < 0 || q >= o.k) return ws.send(JSON.stringify({ shut: { r, q } }));
      const mine = await s.get('a:' + me.team) || {};
      (mine[r] ||= {})[q] = t;
      await s.put('a:' + me.team, mine);
      ws.send(JSON.stringify({ kept: { r, q, t } }));
      const word = { ans: { team: me.team, r, q, t } };
      this.tell(w => w.host || w.team === me.team, word, ws);
    }
  }
  webSocketClose(ws) { this.count(ws); }
  webSocketError(ws) { this.count(ws); }
}

const CODE = /^[A-Z]{5}$/;
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const quiz = c => env.QUIZ.get(env.QUIZ.idFromName(c)), desk = env.DESK.get(env.DESK.idFromName('desk'));
    const code = (u.searchParams.get('code') || '').toUpperCase(), key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    try {
      let m;
      if ((m = /^\/live\/([A-Z]{5})$/.exec(p)) && req.headers.get('Upgrade') === 'websocket') return quiz(m[1]).fetch(req);
      if ((m = /^\/m\/([A-Z]{5})\/([a-z0-9]{20})$/.exec(p)) && req.method === 'GET') {
        const h = {}; if (req.headers.get('range')) h.range = req.headers.get('range');
        return quiz(m[1]).fetch('https://quiz/' + m[2], { headers: h });
      }
      if (p === '/api/new' && req.method === 'POST') {
        const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
        const b = JSON.parse(text), ok = await desk.allowed(b.password, req.headers.get('cf-connecting-ip') || 'x');
        if (ok !== 'yes') return json({ error: ok === 'wait' ? 'wait' : 'password' }, 403);
        if (!b.quiz) return json({ ok: true });
        for (let i = 0; i < 20; i++) {
          const c = [0, 1, 2, 3, 4].map(n => pick(n % 2 ? 'AEIOU' : 'BDGHKLMNPRTVZ', 1)).join(''), k = await quiz(c).create(b.quiz);
          if (k) { await desk.note(c, String(b.quiz.title || '').slice(0, 80)); return json({ code: c, key: k }); }
        }
        return json({ error: 'codes' }, 500);
      }
      if (p === '/seed/key') return new Response(await desk.seedKey());
      if (p === '/seed/run') { const r = await fetch('https://cooperking.github.io/quizzes/seed.json'); if (!r.ok) return json({ error: 'nothing to load' }, 404); return new Response(await desk.seedRun(await r.json())); }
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
      if (p === '/api/quiz' || p === '/api/media' || p === '/api/films' || p === '/api/sweep') {
        if (!CODE.test(code) || !await quiz(code).opens(key)) return json({ error: 'key' }, 403);
        const q = quiz(code);
        if (p === '/api/films') return json({ films: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(FILMS), c => c.charCodeAt(0)))) });
        if (p === '/api/media' && req.method === 'POST') return q.fetch('https://quiz/keep', { method: 'POST', body: req.body, headers: { 'content-type': req.headers.get('content-type') || '' } });
        if (p === '/api/sweep' && req.method === 'POST') return json({ bytes: await q.sweep((await req.json()).used || []) });
        if (req.method === 'GET') return json(await q.read());
        if (req.method === 'DELETE') { await q.wipe(); await desk.drop(code); return json({ ok: true }); }
        if (req.method === 'PUT') {
          const text = await req.text(); if (text.length > TEXT_MAX) return json({ error: 'size' }, 413);
          const b = JSON.parse(text); if (!b.quiz || typeof b.quiz !== 'object') return json({ error: 'quiz' }, 400);
          const r = await q.write(b.quiz, b.rev);
          if (r.rev && b.titled) await desk.note(code, String(b.quiz.title || '').slice(0, 80));
          return json(r, r.conflict ? 409 : 200);
        }
      }
      return new Response('Quiz maker', { status: p === '/' ? 200 : 404, headers: { ...CORS, 'content-type': 'text/plain' } });
    } catch (e) {
      return json({ error: 'failed' }, e instanceof SyntaxError ? 400 : 500);
    }
  }
};
