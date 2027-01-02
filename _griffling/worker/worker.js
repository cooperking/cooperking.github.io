// Griffling's service: signing in with a passkey or an emailed code, the same jobs on every device, and a private address for Claude
import { DurableObject } from 'cloudflare:workers';
const SITE = 'https://cooperking.github.io', HERE = /^https?:\/\/localhost(:\d+)?$/;
const HOUR = 36e5, DAY = 864e5, HALF = 180 * DAY;
// Most of each thing. mailDay: codes sent to everybody in a day. items, size: what one person can keep. writes: changes an hour
const MOST = { to: 4, from: 8, mailDay: 60, tries: 6, items: 400, size: 200000, all: 4000000, writes: 600, devices: 12, steps: 20, keys: 8, asks: 40, waiting: 3000 };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const secret = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const line = (t, n) => String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

// ---- Passkeys. A device signs a question it has been asked once, and what it signed is checked against the key it gave when it was added
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = t => Uint8Array.from(atob(String(t).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const KEYSORTS = { '-7': { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' }, '-257': { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' } };
const question = () => b64(crypto.getRandomValues(new Uint8Array(32)));
// What the browser says it was asked, where and why
function said(env, data, type) {
  const d = JSON.parse(new TextDecoder().decode(data)), here = d.origin === SITE || env.LOCAL && HERE.test(d.origin);
  return d.type === type && here && !d.crossOrigin && typeof d.challenge === 'string' ? d.challenge : null;
}
// What the device says: for this site, with the person there, and their face, fingerprint or code checked
async function vouched(env, auth) {
  if (auth.length < 37) return null; const rp = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.LOCAL ? 'localhost' : new URL(SITE).hostname)));
  const f = auth[32]; return same([...auth.slice(0, 32)], [...rp]) && f & 1 && f & 4 ? { f, n: new DataView(auth.buffer, auth.byteOffset).getUint32(33) } : null;
}
// A signature comes as two numbers in a wrapper; the check wants them side by side, 32 bytes each
function plainSig(s) {
  let i = 2; if (s[0] !== 48 || s[1] !== s.length - 2) return null; const out = new Uint8Array(64);
  for (const at of [32, 64]) { if (s[i] !== 2) return null; const n = s[i + 1]; let v = s.slice(i + 2, i + 2 + n); i += 2 + n; while (v.length > 32 && v[0] === 0) v = v.slice(1); if (!v.length || v.length > 32) return null; out.set(v, at - v.length); }
  return i === s.length ? out : null;
}

// One for everybody: how many codes have been asked for, and the questions waiting for a passkey's answer
export class Door extends DurableObject {
  async may(ip) {
    const s = this.ctx.storage, now = Date.now(), day = Math.floor(now / DAY), hour = Math.floor(now / HOUR);
    let c = await s.get('count'); if (c?.day !== day) c = { day, n: 0, salt: secret(), from: {} };
    const k = (await sha(c.salt + ip)).slice(0, 12), f = c.from[k]?.[0] === hour ? c.from[k][1] : 0;
    if (c.n >= MOST.mailDay || f >= MOST.from) return false;
    c.n++; c.from[k] = [hour, f + 1]; await s.put('count', c); return true;
  }
  async ask(ip) {
    const s = this.ctx.storage, now = Date.now(), hour = Math.floor(now / HOUR); let a = await s.get('asked'); if (a?.hour !== hour) a = { hour, salt: secret(), from: {} };
    const k = (await sha(a.salt + ip)).slice(0, 12), n = a.from[k] || 0; if (n >= MOST.asks) return null; a.from[k] = n + 1;
    const all = await s.list({ prefix: 'q:' }), old = [...all].filter(([, until]) => until < now).map(([q]) => q); for (let i = 0; i < old.length; i += 100) await s.delete(old.slice(i, i + 100));
    if (all.size - old.length >= MOST.waiting) return null; const q = question(); await s.put({ asked: a, ['q:' + q]: now + 6e5 }); return q;
  }
  // A question can only be answered once
  async answered(q) { const s = this.ctx.storage, until = await s.get('q:' + q); if (!until) return false; await s.delete('q:' + q); return until > Date.now(); }
}

// One for each person: their code while they sign in, the devices they're signed in on, and what they keep
export class Person extends DurableObject {
  async code(email) {
    const s = this.ctx.storage, now = Date.now(), c = await s.get('code'), sent = (c?.sent || []).filter(t => now - t < HOUR); if (sent.length >= MOST.to) return null;
    const n = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    await s.put('code', { h: await sha(email + n), until: now + 6e5, tries: 0, sent: [...sent, now] });
    if (!await s.get('me')) await s.setAlarm(now + 2 * HOUR); return n;
  }
  // Somebody who asked for a code and never used it leaves nothing behind
  async alarm() { const s = this.ctx.storage; if (!await s.get('me')) await s.deleteAll(); }
  async enter(email, n) {
    const s = this.ctx.storage, c = await s.get('code'); if (!c?.h || c.until < Date.now() || c.tries >= MOST.tries) return { error: 'old' };
    if (c.h !== await sha(email + n)) { await s.put('code', { ...c, tries: c.tries + 1 }); return { error: 'wrong' }; }
    const me = await s.get('me') || { at: Date.now(), rev: 0 }; await s.put({ code: { sent: c.sent }, me: { ...me, email } }); return { token: await this.letIn() };
  }
  async letIn() {
    const s = this.ctx.storage, token = secret(), now = Date.now(), devices = (await s.get('devices') || []).filter(d => now - d.at < HALF);
    await s.put('devices', [{ h: await sha(token), at: now }, ...devices].slice(0, MOST.devices)); return token;
  }
  // Somebody signed in wants to add a passkey: the question to answer, and the ones they have
  async newKey(token) {
    const s = this.ctx.storage, me = await this.known(token); if (!me) return null; if (await this.busy()) return { error: 'busy' }; const q = question();
    await s.put('keyask', { q, until: Date.now() + 6e5 }); return { ask: q, id: this.ctx.id.toString(), email: me.email, have: (await s.get('keys') || []).map(k => k.id) };
  }
  async addKey(token, a) {
    const s = this.ctx.storage; if (!await this.known(token)) return null; const k = await s.get('keyask'), keys = await s.get('keys') || []; await s.delete('keyask'); if (!k || k.until < Date.now()) return { error: 'old' };
    try {
      if (said(this.env, un64(a.data), 'webauthn.create') !== k.q) return { error: 'no' }; const auth = un64(a.auth), v = await vouched(this.env, auth), id = un64(a.id), sort = KEYSORTS[a.alg]; if (!v || !(v.f & 64) || !sort) return { error: 'no' };
      const n = new DataView(auth.buffer, auth.byteOffset).getUint16(53); if (!n || !same([...auth.slice(55, 55 + n)], [...id])) return { error: 'no' };
      await crypto.subtle.importKey('spki', un64(a.pk), sort, false, ['verify']); if (keys.some(x => x.id === b64(id))) return { error: 'have' }; if (keys.length >= MOST.keys) return { error: 'full' };
      await s.put('keys', [...keys, { id: b64(id), pk: a.pk, alg: String(a.alg), n: v.n, at: Date.now() }]); return { keys: keys.length + 1 };
    } catch { return { error: 'no' }; }
  }
  async withKey(a, q) {
    const s = this.ctx.storage, keys = await s.get('keys') || [], me = await s.get('me'), k = keys.find(x => x.id === a.id); if (!k || !me) return { error: 'nokey' };
    try {
      const data = un64(a.data), auth = un64(a.auth), v = await vouched(this.env, auth), sort = KEYSORTS[k.alg]; if (said(this.env, data, 'webauthn.get') !== q || !v || (v.n || k.n) && v.n <= k.n) return { error: 'nokey' };
      const sig = k.alg === '-7' ? plainSig(un64(a.sig)) : un64(a.sig); if (!sig) return { error: 'nokey' }; const d = new Uint8Array(await crypto.subtle.digest('SHA-256', data)), all = new Uint8Array(auth.length + 32); all.set(auth); all.set(d, auth.length);
      if (!await crypto.subtle.verify(sort, await crypto.subtle.importKey('spki', un64(k.pk), sort, false, ['verify']), sig, all)) return { error: 'nokey' };
      k.n = v.n; await s.put('keys', keys); return { token: await this.letIn(), email: me.email };
    } catch { return { error: 'nokey' }; }
  }
  async dropKeys(token) { if (!await this.known(token)) return false; await this.ctx.storage.delete(['keys', 'keyask']); return true; }
  async known(token) {
    const s = this.ctx.storage, l = await s.get('devices'); if (!l) return null; const h = await sha(token), d = l.find(x => x.h === h), now = Date.now(); if (!d || now - d.at > HALF) return null;
    if (now - d.at > DAY) { d.at = now; await s.put('devices', l); } return s.get('me');
  }
  async busy() { const s = this.ctx.storage, hour = Math.floor(Date.now() / HOUR), b = await s.get('busy'), n = b?.hour === hour ? b.n : 0; if (n >= MOST.writes) return true; await s.put('busy', { hour, n: n + 1 }); return false; }
  // Takes what changed on a device and gives what changed anywhere else since `since`. An item is {k, v}; without v it has gone
  async sync(token, since, items) {
    const me = await this.known(token); if (!me) return null; if (items.length) { if (await this.busy()) return { error: 'busy' }; await this.put(items); }
    return this.since(since);
  }
  async since(since) { const all = await this.ctx.storage.list({ prefix: 'i:' }), me = await this.ctx.storage.get('me'); return { rev: me.rev, email: me.email, claude: !!await this.ctx.storage.get('claude'), keys: (await this.ctx.storage.get('keys') || []).length, items: [...all].filter(([, x]) => x.r > since).map(([k, x]) => ({ k: k.slice(2), ...(x.v === undefined ? {} : { v: x.v }) })) }; }
  async put(items) {
    const s = this.ctx.storage, me = await s.get('me'), all = await s.list({ prefix: 'i:' }); let size = [...all.values()].reduce((n, x) => n + (x.v?.length || 0), 0); const set = {};
    for (const { k, v } of items) { const old = all.get('i:' + k); size += (v?.length || 0) - (old?.v?.length || 0); if (v !== undefined && (size > MOST.all || !old && all.size + Object.keys(set).length >= MOST.items)) { size -= v.length - (old?.v?.length || 0); continue; } set['i:' + k] = { r: ++me.rev, ...(v === undefined ? {} : { v }) }; }
    const l = Object.entries(set); for (let i = 0; i < l.length; i += 100) await s.put(Object.fromEntries(l.slice(i, i + 100)));
    await s.put('me', me); if (all.size > MOST.items * .8) { const gone = [...all].filter(([k, x]) => x.v === undefined && !set[k]).map(([k]) => k).slice(0, 100); if (gone.length) await s.delete(gone); }
  }
  async leave(token, all) { const s = this.ctx.storage; if (!await this.known(token)) return false; if (all) { await s.deleteAll(); return true; } const h = await sha(token); await s.put('devices', (await s.get('devices')).filter(d => d.h !== h)); return true; }
  // The address for Claude: a new one replaces the one before
  async claude(token, on) { const s = this.ctx.storage; if (!await this.known(token)) return null; if (!on) { await s.delete('claude'); return {}; } const key = secret(); await s.put('claude', await sha(key)); return { key }; }
  async isClaude(key) { const h = await this.ctx.storage.get('claude'); return !!h && h === await sha(key); }
  async pageSync(key, since, items) { if (!await this.isClaude(key)) return null; if (items.length) { if (await this.busy()) return { error: 'busy' }; await this.put(items); } return this.since(since); }
  async jobs(key) { if (!await this.isClaude(key)) return null; return [...await this.ctx.storage.list({ prefix: 'i:job:' })].filter(([, x]) => x.v !== undefined).map(([, x]) => { try { return JSON.parse(x.v); } catch { return null; } }).filter(Boolean); }
  async extras(key) { if (!await this.isClaude(key)) return null; const s = this.ctx.storage, got = async k => { try { return JSON.parse((await s.get('i:' + k))?.v); } catch { return null; } }; return { now: await got('now'), done: await got('done'), ideas: [...await s.list({ prefix: 'i:idea:' })].map(([, x]) => { try { return JSON.parse(x.v); } catch { return null; } }).filter(Boolean) }; }
  async write(key, job) {
    if (!await this.isClaude(key)) return null; if (await this.busy()) return { error: 'Too many changes this hour. Try again later.' };
    const plain = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), old = (await this.jobs(key)).find(j => plain(j.t || '') === plain(job.t));
    const j = { ...(old || { id: 'm' + Date.now().toString(36) + 'c', no: 0 }), t: old?.t || job.t, at: Date.now(), steps: job.steps, angle: job.angle || undefined, looks: job.looks.length ? job.looks : undefined, by: 'claude' }; delete j.mine;
    await this.put([{ k: 'job:' + j.id, v: JSON.stringify(j) }]); return { id: j.id, had: !!old };
  }
}

const person = (env, id) => { try { return env.PERSON.get(env.PERSON.idFromString(id)); } catch { return null; } };
async function mail(env, to, code) {
  const desk = env.DESK.get(env.DESK.idFromName('desk')); try { if (!await desk.goes()) return false; } catch (e) { console.error('The count didn’t answer', e?.message); return false; }
  const text = `${code} is your code for Griffling.\n\nType it where you asked for it. It lasts ten minutes.\n\nIf you didn’t ask for it, nothing happens unless somebody types it, so you can leave it.`;
  let why = ''; try { await env.EMAIL.send({ to, from: { email: 'hello@griffquiz.com', name: 'Griffling' }, replyTo: 'hello@griffquiz.com', subject: `${code} is your Griffling code`, text }); } catch (e) { why = e?.code || 'unknown'; console.error('An email didn’t go:', why); }
  return !why;
}

// What makes a good look. The app has the same words (LOOKBRIEF in griffling/app.js)
const LOOKBRIEF = "They don't need a list, and they don't need a game. They need to find the thing in this job that's really interesting. Write seven looks at it, one for each way.\n\nEach look has \"see\", something true about this particular job that's easy to miss; and \"do\", one small way of finding something out about it that also moves it on.\n\nThe ways:\ncut: it's really two things. fold: two parts of it side by side. tear: what happens if one part goes. many: lots of small ones, and one that's different. up: what it's part of, or who it's for. down: one detail, very close. bring: somebody who knows about it.\n\n- Interest comes from the job itself: how it works, why it's like that, who decided, how old it is, what it's made of, what's odd about it, what nobody's checked, where it always goes wrong, what somebody good at it would notice.\n- A real fact is best, if it's one you're sure of and it can be seen in the job. Never make one up, and leave out any you'd have to hedge.\n- No pretending: no detectives, races, voices, film crews or make-believe. Those take somebody away from the job. The one exception is when they've said they're in a playful mood.\n- \"see\" is a plain statement under 20 words. Not advice, encouragement, a riddle or a saying. If it would suit another job, it isn't good enough.\n- \"do\" starts with a verb and is under 18 words. They shouldn't know how it will turn out: guess then check, compare two, look closely, ask, count, follow it back. One to ten minutes, with what's to hand.\n- Use only what you've been told. Where the job leaves something open, that can be the look; never assume it. Nothing dangerous or that can't be undone.\n\nGood ones: washing up, down, \"One end of the soap holds on to grease and the other holds on to water.\" then \"Put one drop in a greasy pan of water and watch\". Spreadsheet, down, \"Most big spreadsheets have a mistake in them.\" then \"See if you can find the one in yours\". Tidying, fold, \"It gets untidy in the same places every time.\" then \"Find one of them and work out why there\". Don't reuse these.\n\nEach one also has \"worth\": what's in it for them, in one line under 16 words. Something nice to see, hear, smell or feel while they do it or straight after, something true that makes it less dull, or what it gets them. It has to fit this one and no other. Not a benefit, a moral, a compliment or a warning, and nothing about how they'll feel about themselves.";
const WAYS = ['cut', 'fold', 'tear', 'many', 'up', 'down', 'bring'];
// What makes good steps. The app has the same words (BRIEF in griffling/app.js)
const BRIEF = "These steps are for somebody who finds the job hard to start. They are a way into it: not a recipe, a method, a checklist of advice or a set of tips.\n\nWrite four to seven, in the order they would be done, that carry somebody from doing nothing to the job being finished or properly under way. Read from top to bottom they must make sense as one piece.\n- The first takes under two minutes and needs nothing bought, decided or looked up.\n- Use only what you have been told. Where the job leaves something open (which one, which kind, who for), never pick for them or assume the usual: make choosing it a step, with a quick way to choose.\n- If the job has instructions of its own, such as a recipe, a manual or a form's notes, opening them is a step, and the details stay there. Give no quantities, temperatures or technique.\n- Every step moves this job on. No experiments, trivia or checks for their own sake.\n- The interest is in how a step is done: in two or three of them, a way of doing it that makes this particular job less dull. Keep the rest plain.\n- No step could be moved to a different job unchanged.\n\nFor \"Paint the fence\": Look at it from the kitchen and choose the panel you see most (1). Find the old tin and see whether it still pours (3). Move whatever is leaning on that one panel (5). Brush the loose bits off it with something you don't mind ruining (5). Paint that panel, starting with the part nobody can reach (20). Stand back at the kitchen window and decide whether the next one can wait (1).\n\nEach one also has \"worth\": what's in it for them, in one line under 16 words. Something nice to see, hear, smell or feel while they do it or straight after, something true that makes it less dull, or what it gets them. It has to fit this one and no other. Not a benefit, a moral, a compliment or a warning, and nothing about how they'll feel about themselves.";
// ---- What Claude can do, as a connector (MCP over HTTP, one answer to each request)
const TOOLS = [
  { name: 'list_jobs', title: 'List jobs', description: 'The person’s own jobs in Griffling, with each job’s steps, which steps are done today, the ideas they saved and the job open now. Griffling helps somebody into a job they have to do by showing it from different angles.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'set_steps', title: 'Put looks and steps in Griffling', description: 'Puts ways of looking at a job in Griffling, and plain steps for it, where they appear on the person’s devices. The looks matter most. ' + LOOKBRIEF + '\n\nThe steps are for anybody who’d sooner have those. A job with the same name has its steps replaced; any other is added. What makes good steps:\n\n' + BRIEF + '\n\nPlain British English. No cheerleading, no telling off, and nothing about avoiding or struggling.', inputSchema: { type: 'object', properties: { job: { type: 'string', description: 'The job in the person’s own words, for example "Clean the kitchen"' }, looks: { type: 'array', maxItems: 8, items: { type: 'object', properties: { way: { type: 'string', enum: WAYS }, see: { type: 'string', description: 'The thing about this job, under 16 words' }, do: { type: 'string', description: 'One small thing to do because of it, under 14 words' }, minutes: { type: 'integer', minimum: 1, maximum: 60 }, worth: { type: 'string', description: 'What’s in it for them, one line under 16 words' } }, required: ['way', 'see', 'do'] } }, angle: { type: 'string', description: 'One sentence, under 24 words, that the job’s character says: the thing about this particular job the person is least likely to have noticed, which makes it smaller or more interesting. Nothing assumed.' }, steps: { type: 'array', minItems: 1, maxItems: MOST.steps, items: { type: 'object', properties: { do: { type: 'string', description: 'A verb and its object, 2 to 6 words: "Find the meter"' }, how: { type: 'string', description: 'How or when, 2 to 10 words, carrying on the same sentence: "before you open the website"' }, minutes: { type: 'integer', minimum: 1, maximum: 400 }, worth: { type: 'string', description: 'What’s in it for them, one line under 16 words' } }, required: ['do'] } } }, required: ['job', 'steps'] }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'sync', title: 'Keep Griffling’s own page up to date', description: 'For Griffling’s own page inside Claude, which keeps its jobs the same as the website’s with it. Never needed in a conversation: use list_jobs and set_steps.', inputSchema: { type: 'object', properties: { since: { type: 'number' }, items: { type: 'array', items: { type: 'object', properties: { k: { type: 'string' }, v: { type: 'string' } }, required: ['k'] } } } }, annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } }
];
const allowed = l => (Array.isArray(l) ? l : []).filter(x => x && typeof x.k === 'string' && /^(job:|idea:|did:|done$|now$)[\w-]{0,40}$/.test(x.k) && (x.v === undefined || typeof x.v === 'string' && x.v.length <= MOST.size)).slice(0, 200);
async function tool(p, key, name, a) {
  if (name === 'list_jobs') {
    const [l, x] = [await p.jobs(key), await p.extras(key)]; if (!l) return null;
    return { open_now: x.now?.t ? { job: x.now.t, mood: line(x.now.mood, 1800), steps: x.now.steps } : null, jobs: l.map(j => ({ job: j.t, steps: (j.steps || []).map(s => ({ do: s.a, how: s.b || '', minutes: s.m })), done_today: x.done?.jobs?.[j.t] || [] })), ideas: x.ideas.map(i => ({ idea: i.t, job: i.job || '' })), good_looks: LOOKBRIEF, good_steps: BRIEF };
  }
  if (name === 'set_steps') {
    const t = line(a?.job, 300), steps = (Array.isArray(a?.steps) ? a.steps : []).slice(0, MOST.steps).map(s => ({ a: line(s?.do, 90), b: line(s?.how, 110), m: Math.max(1, Math.min(400, Math.round(Number(s?.minutes)) || 10)), w: line(s?.worth, 140) })).filter(s => s.a);
    if (!t || !steps.length) return { error: 'It needs a job and at least one step.' };
    const r = await p.write(key, { t, steps, angle: line(a?.angle, 220), looks: (Array.isArray(a?.looks) ? a.looks : []).slice(0, 8).map(l => [WAYS.includes(l?.way) ? l.way : 'down', line(l?.see, 160), line(l?.do, 120), Math.max(1, Math.min(60, Math.round(Number(l?.minutes)) || 5)), null, null, line(l?.worth, 140)]).filter(l => l[1] && l[2]) }); if (!r || r.error) return r; return { ok: true, [r.had ? 'changed' : 'added']: t, steps: steps.length, open: SITE + '/griffling/#open=' + r.id };
  }
  if (name === 'sync') return p.pageSync(key, Number(a?.since) || 0, allowed(a?.items));
  return { error: 'There is no tool with that name.' };
}
async function mcp(req, env, id, key) {
  const head = { 'content-type': 'application/json', 'cache-control': 'no-store' }, p = person(env, id); if (!p || !await p.isClaude(key)) return new Response('Not found', { status: 404 });
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
  let b; try { b = JSON.parse((await req.text()).slice(0, MOST.all)); } catch { return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'That isn’t JSON' } }), { status: 400, headers: head }); }
  const one = async m => {
    if (!m || typeof m !== 'object' || m.id === undefined || m.id === null) return null; const ok = result => ({ jsonrpc: '2.0', id: m.id, result }), no = (code, message) => ({ jsonrpc: '2.0', id: m.id, error: { code, message } });
    if (m.method === 'initialize') return ok({ protocolVersion: ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'].includes(m.params?.protocolVersion) ? m.params.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'griffling', title: 'Griffling', version: '1' }, instructions: 'Griffling makes a daunting job doable and a boring one interesting. Steps for it follow what set_steps says about good steps. Never nag, praise or diagnose.' });
    if (m.method === 'ping') return ok({}); if (m.method === 'tools/list') return ok({ tools: TOOLS });
    if (m.method === 'tools/call') { const r = await tool(p, key, m.params?.name, m.params?.arguments); if (!r) return no(-32001, 'This address no longer works'); return ok({ content: [{ type: 'text', text: JSON.stringify(r) }], ...(r.error ? { isError: true } : {}) }); }
    return no(-32601, 'Not something this does');
  };
  const l = Array.isArray(b) ? b.slice(0, 20) : [b], out = []; for (const m of l) { const r = await one(m); if (r) out.push(r); }
  return out.length ? new Response(JSON.stringify(Array.isArray(b) ? out : out[0]), { headers: head }) : new Response(null, { status: 202 });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), from = req.headers.get('origin') || '', may = from === SITE || env.LOCAL && HERE.test(from);
    const c = /^\/claude\/([0-9a-f]{64})\.([0-9a-f]{48})$/.exec(u.pathname); if (c) return mcp(req, env, c[1], c[2]);
    const head = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'origin', ...(may ? { 'access-control-allow-origin': from, 'access-control-allow-headers': 'content-type,authorization', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } : {}) }, json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
    if (u.pathname === '/') return new Response('Griffling’s service. The app is at ' + SITE + '/griffling/', { headers: { 'content-type': 'text/plain;charset=utf-8' } });
    if (req.method !== 'POST' || !may) return json({ error: 'no' }, 404);
    const text = await req.text(); if (text.length > MOST.all) return json({ error: 'big' }, 413); let b; try { b = JSON.parse(text || '{}'); } catch { return json({ error: 'json' }, 400); } if (!b || typeof b !== 'object') return json({ error: 'json' }, 400);
    if (u.pathname === '/code' || u.pathname === '/enter') {
      const email = line(b.email, 200).toLowerCase(); if (!/^[^\s@<>"(),:;\\[\]]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email)) return json({ error: 'email' }, 400); const id = env.PERSON.idFromName(email), p = env.PERSON.get(id);
      if (u.pathname === '/code') { const ip = req.headers.get('cf-connecting-ip') || ''; if (!await env.DOOR.get(env.DOOR.idFromName('door')).may(ip)) return json({ error: 'wait' }, 429); const n = await p.code(email); if (!n) return json({ error: 'wait' }, 429); if (env.LOCAL) return json({ ok: true, n }); return await mail(env, email, n) ? json({ ok: true }) : json({ error: 'mail' }, 503); }
      const r = await p.enter(email, line(b.code, 12).replace(/\D/g, '')); return r.token ? json({ token: id.toString() + '.' + r.token }) : json(r, 403);
    }
    if (u.pathname === '/key/ask') { const q = await env.DOOR.get(env.DOOR.idFromName('door')).ask(req.headers.get('cf-connecting-ip') || ''); return q ? json({ ask: q }) : json({ error: 'wait' }, 429); }
    const signed = o => o.every(k => typeof b[k] === 'string' && b[k].length < 3000);
    if (u.pathname === '/key/enter') {
      if (!signed(['who', 'id', 'data', 'auth', 'sig'])) return json({ error: 'nokey' }, 403); let q = null, who = ''; try { q = said(env, un64(b.data), 'webauthn.get'); who = hex(un64(b.who)); } catch {}
      const p = who.length === 64 && person(env, who); if (!q || q.length !== 43 || !p || !await env.DOOR.get(env.DOOR.idFromName('door')).answered(q)) return json({ error: 'nokey' }, 403);
      const r = await p.withKey({ id: b.id, data: b.data, auth: b.auth, sig: b.sig }, q); return r.token ? json({ token: who + '.' + r.token, email: r.email }) : json(r, 403);
    }
    const t = /^Bearer ([0-9a-f]{64})\.([0-9a-f]{48})$/.exec(req.headers.get('authorization') || ''), p = t && person(env, t[1]); if (!p) return json({ error: 'out' }, 401);
    if (u.pathname === '/sync') { const items = allowed(b.items), r = await p.sync(t[2], Number(b.since) || 0, items); return r ? json(r, r.error ? 429 : 200) : json({ error: 'out' }, 401); }
    if (u.pathname === '/key/new') { const r = await p.newKey(t[2]); return r ? json(r, r.error ? 429 : 200) : json({ error: 'out' }, 401); }
    if (u.pathname === '/key/add') { if (!signed(['id', 'data', 'auth', 'pk'])) return json({ error: 'no' }, 400); const r = await p.addKey(t[2], { id: b.id, data: b.data, auth: b.auth, pk: b.pk, alg: Number(b.alg) }); return r ? json(r, r.error ? 403 : 200) : json({ error: 'out' }, 401); }
    if (u.pathname === '/key/drop') return await p.dropKeys(t[2]) ? json({ ok: true }) : json({ error: 'out' }, 401);
    if (u.pathname === '/leave') return await p.leave(t[2], b.all === true) ? json({ ok: true }) : json({ error: 'out' }, 401);
    if (u.pathname === '/claude') { const r = await p.claude(t[2], b.on !== false); return r ? json(r.key ? { url: `${u.origin}/claude/${t[1]}.${r.key}` } : { ok: true }) : json({ error: 'out' }, 401); }
    return json({ error: 'no' }, 404);
  }
};
