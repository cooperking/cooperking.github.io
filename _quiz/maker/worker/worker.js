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
      if (!await this.opens(m.key)) return ws.close(4001, 'wrong key');
      this.patch(ws, { host: true });
      const teams = await s.get('teams') || [], answers = {};
      for (const [k, v] of await s.list({ prefix: 'a:' })) answers[k.slice(2)] = v;
      ws.send(JSON.stringify({ host: true, teams, answers, call: this.calls() }));
      return this.count();
    }
    if (m.rtc) return this.rtc(ws, m.rtc);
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
      this.patch(ws, { team: t.id });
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
    const talk = await this.ctx.storage.get('talk') || { quiet: false, held: [], hidden: [] };
    const people = this.peers(not).map(w => { const { rtc: p, host } = this.who(w); return { id: p.id, n: p.n, host: !!host, live: p.live ? p.has : '', mic: p.mic, cam: p.cam }; });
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
        this.patch(ws, { rtc: { id, token, n: String(m.name || '').trim().slice(0, 40) || 'Player', live: false, has: '', mic: false, cam: false } });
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

const CODE = /^[A-Z]{5}$/;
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
      if (p === '/api/quiz' || p === '/api/video' || p === '/api/media' || p === '/api/films' || p === '/api/sweep') {
        if (!CODE.test(code) || !await quiz(code).opens(key)) return json({ error: 'key' }, 403);
        const q = quiz(code);
        if (p === '/api/video') return json(await q.video());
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
