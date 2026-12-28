// Whole quizzes in which phones go off and on, answers come late and marks are changed: locked and open, run by the service, by hand, and by two quizmasters. After every step the points, marks, answers and winner that every page has are compared with ones worked out here from what was typed and pressed.
// node maker/tests/totals.mjs [quizzes of each sort] [first seed] [part of a sort's name]. It needs no server. A seed plays the same quiz again. MAKER: the maker folder of another version
// The service, the quizmasters' controls and the pages' link are the real ones, each page on a device of its own, with a pretend clock and a pretend network
import './place.mjs';
import './cloudflare.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.env.MAKER || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), file = f => pathToFileURL(path.join(ROOT, f)).href;
const real = { setImmediate }, copy = x => x === undefined ? undefined : structuredClone(x), sha = t => createHash('sha256').update(t).digest('hex'), LOUD = !!process.env.LOUD;
const settle = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise(r => real.setImmediate(r)); };
// ---- The clock. Whoever waits for it is the service ('o') or a page
let T = Date.UTC(2026, 11, 31, 20), timers = [], n_ = 0; Date.now = () => T;
const wait = (f, ms, by, again) => { const t = { id: ++n_, at: T + Math.max(0, +ms || 0), f, by, again }; timers.push(t); return t.id; }, unwait = id => { timers = timers.filter(t => t.id !== id); };
// mine: the device whose page is doing something
let mine = null; const as = (d, f) => { const was = mine; mine = d; try { return f(); } finally { mine = was; } }; globalThis.setTimeout = (f, ms) => wait(f, ms, mine || 'o'); globalThis.clearTimeout = globalThis.clearInterval = unwait; globalThis.setInterval = (f, ms) => wait(f, ms, 'o', ms);
// Nothing here goes out: whatever asks for an address gets the pretend network of the quizmaster's device
let playing = null; globalThis.fetch = (u, o) => playing.devices[0].fetch(u, o);
// Sums are worked out at once, so that nothing takes real time
Object.defineProperty(crypto.subtle, 'digest', { value: async (_, d) => { const b = createHash('sha256').update(Buffer.from(d.buffer || d, d.byteOffset, d.byteLength)).digest(); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
globalThis.location = new URL('https://quiz/run.html'); globalThis.innerWidth = 1200; globalThis.innerHeight = 800; globalThis.addEventListener = globalThis.removeEventListener = () => {}; globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {}; globalThis.WebSocketRequestResponsePair ||= class {}; globalThis.CSS ||= { escape: x => x };
const wrongs = [], said = console.error; console.error = (...a) => { wrongs.push(a.map(x => x?.stack || String(x)).join(' ').slice(0, 600)); if (LOUD) said(...a); };
const { Quiz } = await import(file('worker/worker.js')), { packs } = await import(file('worker/controls.js')), LINK = fs.readFileSync(path.join(ROOT, 'site/link.js'), 'utf8');
// The page of results is put up from the main quizmaster's page
globalThis.document.getElementById = i => playing?.pages?.[0]?.$(i) || null; process.on('unhandledRejection', e => console.error(e));
// The tips on a quizmaster's page
globalThis.QZ.coach ||= new Proxy({}, { get: () => () => '' });
const CODE = 'TOTAL', KEYS = { main: 'aaaa-bbbb-cccc', holly001: 'dddd-eeee-ffff' }, RID = ['rnd00001', 'rnd00002', 'rnd00003'], WRONG = ['Zebra', 'Trombone', 'Marmalade'];
const Q = [[['Capital of Peru?', 'Lima'], ['Capital of Wales?', 'Cardiff'], ['Capital of Norway?', 'Oslo']], [['Hummus?', 'Chickpeas'], ['Tofu?', 'Soya'], ['Guacamole?', 'Avocado']], [['Legs of a spider?', 'Eight'], ['What do bees make?', 'Honey']]];
const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const SHUT = ['0/1', '2/0'];
class Evening {
  // wrote: what Noor's own questions are worth to her, where she plays. Two of them are ready-made ones that she hasn't seen the answers to
  constructor(way, locked, seed, wrote) {
    Object.assign(this, { way, locked, seed, wrote, r: random(seed * 7919 + way.length * 31 + (locked ? 5 : 0)), given: {}, marked: {}, tie: false, trail: [], bad: '' }); timers = []; wrongs.length = 0;
    const self = way.startsWith('itself'), two = way.endsWith('two'), lock = k => sha('quiz:' + k);
    this.quiz = { v: 1, title: 'Totals', me: 'Noor', theme: 'party', answers: 'phones', how: false, wait: true, between: true, cams: false, after: 1, intro: { on: false }, interval: { on: false }, prank: { on: false }, win: { on: this.r() < .3 }, latecomers: 'zero', ...(wrote ? { wrote } : {}), auto: { on: self, read: 2, think: 25, tell: 3 }, rounds: Q.map((q, i) => ({ id: RID[i], name: ['Towns', 'Food', 'Nature'][i], c: i, art: i, show: 'each', ask: '', late: false, eg: [], bonus: null, q: q.map(([t, a], k) => ({ t, a, n: '', p: 1, ...(wrote && SHUT.includes(i + '/' + k) ? { shut: 1 } : {}) })), ...(this.r() < .3 ? { rules: { now: true } } : {}), ...(two && i === 1 ? { by: 'holly001' } : {}) })) };
    this.map = new Map([['quiz', this.quiz], ['rev', 1], ['lock', lock(KEYS.main)], ...(two ? [['masters', [{ id: 'holly001', n: 'Holly', key: KEYS.holly001, lock: lock(KEYS.holly001) }]]] : [])]); this.alarm = null; this.socks = []; this.it = null; this.last = T; this.sheets = [];
    const map = this.map, me = this, storage = { get: async k => Array.isArray(k) ? new Map(k.filter(x => map.has(x)).map(x => [x, copy(map.get(x))])) : copy(map.get(k)), put: async (k, v) => { for (const [x, y] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) map.set(x, copy(y)); }, delete: async k => { for (const x of [k].flat()) map.delete(x); }, list: async ({ prefix }) => new Map([...map].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k, copy(v)])), getAlarm: async () => me.alarm, setAlarm: async t => { me.alarm = +t; }, deleteAlarm: async () => { me.alarm = null; } };
    this.ctx = { storage, waitUntil() {}, getWebSockets: () => this.socks.filter(s => s.readyState === 1), setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: s => s.pinged && new Date(s.pinged), acceptWebSocket: s => { this.socks.push(s); } };
  }
  // ---- The quiz's object. It is put to sleep ten seconds after the last thing that happened, unless it waits for something, and starts again from what is stored
  object() { if (!this.it) { this.it = new Quiz(this.ctx, { QUIZ: { idFromName: c => c, get: () => ({ bestOf: async () => [], brief: async () => ({}) }) } }); timers = timers.filter(t => t.by !== 'o'); this.trail.push([T, 'starts']); } this.last = T; return this.it; }
  doze(at) { if (this.it && !this.it.stands.size && !timers.some(t => t.by === 'o') && at - this.last >= 10000) this.it = null; }
  async does(f) { const p = Promise.resolve().then(() => f(this.object())); p.catch(e => console.error(e)); await settle(); return p; }
  // Lets time go by. The clock goes on while an alarm is still being answered, since the service asks pages whether they are there and waits for what they say. The next alarm comes after that
  async pass(ms) {
    const end = T + ms; let calm = 0;
    for (;;) {
      const t = timers.reduce((a, b) => !a || b.at < a.at ? b : a, null), alarm = this.alarm && !this.ringing && (!t || this.alarm <= t.at) ? this.alarm : 0, at = alarm || t?.at || Infinity;
      // Whatever is still being done is finished first
      if (at > end) { if (calm++) break; await settle(30); continue; } calm = 0;
      this.doze(at); T = Math.max(T, at); if (alarm) { this.alarm = null; this.ringing = this.does(o => o.alarm()).catch(() => {}).finally(() => { this.ringing = null; }); await settle(); continue; }
      if (t.again) t.at = T + t.again; else unwait(t.id); if (t.by === 'o') this.last = T; try { t.by === 'o' ? t.f() : as(t.by, t.f); } catch (e) { console.error(e); } if (!t.again || t.by === 'o') await settle(8);
    }
    this.doze(end); T = end;
  }
  // ---- A device: its network, what it remembers, and the link of the pages on it
  device(name) {
    const me = this, d = { name, on: true, slow: 0, kept: new Map(), hears: {}, socks: new Set(), online: () => d.on }, later = (f, ms) => wait(f, ms, d), hear = (k, f) => { (d.hears[k] ||= []).push(f); };
    d.storage = { getItem: k => d.kept.get(k) ?? null, setItem: (k, v) => d.kept.set(k, String(v)), removeItem: k => d.kept.delete(k) };
    // A WebSocket. What is said while the network is away waits, as it would on a connection that hasn't been given up. slow: how long one takes to open
    class Socket {
      constructor(url) {
        this.readyState = 0; this.wait = []; this.out = []; d.socks.add(this); const u = new URL(url);
        later(() => { if (this.readyState) return; if (!d.on) return this.gone(1006); this.open(u); }, d.on ? 30 + d.slow : 400);
      }
      async open(u) {
        const c = this; let att = null; this.server = { readyState: 1, send(t) { if (this.readyState !== 1) throw new Error('closed'); c.wait.push(t); c.flush(); }, close(code = 1000, why = '') { this.readyState = 3; c.end = [code, why]; c.flush(); }, serializeAttachment(x) { att = copy(x); }, deserializeAttachment: () => copy(att) };
        // Outside the service, a WebSocket is open once the service has taken it
        await me.does(o => o.arrive(c.server, new Request(u, { headers: { 'x-home': 'home', 'x-link': 'l' + ++n_ } }), u, u.searchParams.has('later'))); if (this.readyState) return; this.readyState = 1; this.onopen?.({}); this.flush();
      }
      flush() { if (this.busy) return; this.busy = true; later(() => { this.busy = false; if (!d.on || this.readyState !== 1) return; for (const t of this.wait.splice(0)) this.onmessage?.({ data: t }); if (this.end) this.gone(...this.end); }, 15); }
      send(t) { this.out.push(t); this.up(); }
      up() { if (this.ups) return; this.ups = true; later(async () => { this.ups = false; if (!d.on) return; for (const t of this.out.splice(0)) { if (this.server.readyState !== 1) return; if (t === 'ping') { this.server.pinged = T; this.wait.push('pong'); this.flush(); } else await me.does(o => o.webSocketMessage(this.server, t)); } }, 15); }
      gone(code, reason = '') { if (this.readyState === 3) return; this.readyState = 3; d.socks.delete(this); this.onclose?.({ code, reason }); }
      close() { if (this.readyState === 3) return; this.readyState = 3; d.socks.delete(this); const s = this.server; if (s?.readyState === 1) later(() => { if (s.readyState === 1) { s.readyState = 3; me.does(o => o.webSocketClose(s)); } }, d.on ? 20 : 40000); }
    }
    d.fetch = (url, o = {}) => new Promise((done, no) => {
      o.signal?.addEventListener?.('abort', () => no(new Error('aborted'))); const u = new URL(url, 'https://quiz/');
      later(async () => {
        if (!d.on) return no(new TypeError('no network')); const key = /Bearer (.+)/.exec(o.headers?.authorization || '')?.[1], answer = (x, status = 200) => { later(() => d.on ? done(new Response(JSON.stringify(x), { status })) : no(new TypeError('cut off')), 10); };
        if (/library-hownum/.test(u.pathname)) return answer(packs.hownum);
        if (u.pathname.startsWith('/link/')) { let r; me.does(async q => { r = await q.link(new Request(u, { method: 'POST', body: o.body, headers: { 'x-home': 'home', 'x-link': 'l' + ++n_ } }), u); const t = await r.text(); later(() => d.on ? done(new Response(t, { status: r.status })) : no(new TypeError('cut off')), 10); }); return; }
        const role = await me.does(q => q.opens(key)); if (!role) return answer({ error: 'key' }, 403);
        if (u.pathname === '/api/evening') { const b = JSON.parse(o.body || '{}'); if (b.rows) me.sheets.push(b); return answer({ group: 'g', id: 'p' }); }
        answer(await me.does(q => q.read(role)));
      }, 20);
    });
    const W = { TextDecoder: undefined }, here = { addEventListener: hear, removeEventListener() {} };
    new Function('window', 'localStorage', 'WebSocket', 'fetch', 'addEventListener', 'removeEventListener', 'navigator', 'document', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'TextDecoder', LINK)(W, d.storage, Socket, d.fetch, hear, () => {}, { get onLine() { return d.on; } }, here, later, unwait, (f, ms) => wait(f, ms, d, ms), unwait);
    d.Link = W.QuizLink; d.later = later; d.go = k => { for (const f of d.hears[k] || []) f({}); return settle(4); }; return d;
  }
  async off(d) { d.on = false; await d.go('offline'); }
  async on(d, slow) { d.on = true; d.slow = slow; for (const s of [...d.socks]) { if (s.readyState === 1) { s.flush(); if (s.out.length) s.up(); } } await d.go('online'); }
  // ---- A player's page: it joins again after a gap, and sends again what it hasn't been told is in
  async player(name, d) {
    const p = { name, d, my: {}, in: {}, res: {}, frame: null }; const up = m => p.link.readyState === 1 && p.link.send(JSON.stringify(m)); p.send = up;
    const connect = () => {
      const w = p.link = d.Link('https://quiz', CODE);
      w.onopen = () => { if (d.key) up({ as: d.key }); up({ in: { place: p.place || '', on: 1 } }); up({ join: p.id ? { id: p.id, n: name } : { n: name } }); };
      w.onmessage = e => { if (e.data === 'pong') return; const m = JSON.parse(e.data); if (m.place && (!p.place || m.keep)) p.place = m.place; if (m.team) { p.id = m.team.id; p.res = {}; for (const k in p.my) if (!p.in[k]) up(p.say(k)); } if ('frame' in m && m.frame) p.frame = m.frame; if (m.kept && p.my[m.kept.r + '/' + m.kept.q] === m.kept.t) p.in[m.kept.r + '/' + m.kept.q] = true; if (m.shut) { const k = m.shut.r + '/' + m.shut.q; if (!p.in[k]) delete p.my[k]; } if (m.res) for (const r in m.res) for (const q in m.res[r]) (p.res[r] ||= {})[q] = m.res[r][q]; };
      w.onclose = () => { d.later(connect, 700); };
    };
    p.say = k => { const i = k.lastIndexOf('/'); return { ans: { r: k.slice(0, i), q: +k.slice(i + 1), t: p.my[k] } }; };
    connect(); d.later(function beat() { try { p.link.send('ping'); } catch {} d.later(beat, 5000); }, 5000); return p;
  }
  // ---- A quizmaster's controls: the page as it is, on a screen that keeps only what is written on it
  async controls(role, d, inside) {
    const els = {}, clicks = {}, me = this, parent = { postMessage() {} }, page = { role, d, els, hears: {} };
    const el = () => { const e = { hidden: true, open: false, disabled: false, dataset: {}, style: { setProperty() {}, removeProperty() {} }, children: [], childNodes: [], textContent: '', innerHTML: '', className: '', value: '', classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, scrollTop: 0, offsetHeight: 0, clientWidth: 0, scrollWidth: 0, scrollHeight: 0, clientHeight: 0, addEventListener() {}, removeEventListener() {}, setAttribute() {}, removeAttribute() {}, getAttribute: () => null, querySelector: () => el(), querySelectorAll: () => [], append() {}, prepend() {}, before() {}, after() {}, remove() {}, replaceChildren() {}, contains: () => false, focus() {}, blur() {}, click() {}, select() {}, scrollIntoView() {}, closest: () => null, matches: () => false, getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 }), showModal() { e.open = true; }, close() { e.open = false; e.onclose?.(); } }; return e; };
    page.$ = i => els[i] ||= Object.assign(el(), { firstElementChild: el(), lastElementChild: el() }, /^p\d+-\d+$/.test(i) ? { dataset: { i: i.slice(1).split('-')[0], j: i.split('-')[1] } } : {});
    page.hidden = false; const hear = (k, f) => { (page.hears[k] ||= []).push(f); if (['online', 'offline'].includes(k)) (d.hears[k] ||= []).push(f); };
    const session = new Map(), W = { unseen: false, document: { getElementById: page.$, createElement: el, addEventListener: hear, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, body: el(), documentElement: el(), get hidden() { return page.hidden; }, referrer: '', activeElement: null, title: '' }, location: { search: inside ? '?in=1' : '', hash: `#${CODE}-${KEYS[role]}`, pathname: '/run.html', href: 'https://quiz/run.html', origin: 'https://quiz', reload() { page.gone = true; }, replace() { page.gone = true; } }, localStorage: d.storage, sessionStorage: { getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, String(v)), removeItem: k => session.delete(k) }, navigator: { get onLine() { return d.on; } }, history: { replaceState() {} }, parent: inside ? parent : globalThis, addEventListener: hear, matchMedia: () => ({ matches: false, addEventListener() {} }), setTimeout: d.later, clearTimeout: unwait, setInterval: (f, ms) => wait(f, ms, d, ms), fetch: d.fetch, BroadcastChannel: class { postMessage() {} }, ResizeObserver: class { observe() {} }, QuizLink: Object.assign((...a) => d.Link(...a), { fetch: (u, o) => d.fetch(u, o) }), QuizCall: () => ({ state: { people: [], talk: {}, on: false }, hear() {}, up() {}, talk: async () => {}, start: async () => {}, mic() {}, cam: async () => {} }), QuizStill: () => ({ section: () => '', draw() {}, shut() {} }), quizKeeper: () => ({ hear: () => false, section: () => '', line() {}, started() {}, moved() {}, page() {}, open() {}, able: false }), quizTogether: globalThis.quizTogether };
    d.kept.set('quiz-who', 'x'); quizControls(W).catch(e => { page.broken = e; console.error(e); }); page.tell = data => { for (const f of page.hears.message || []) f({ origin: 'https://quiz', source: parent, data }); return settle(); }; await this.pass(400); return page;
  }
  press(c, i, e = {}) { const f = c.$(i).onclick; if (!f) throw new Error('nothing to press: ' + i); as(c.d, () => f({ target: c.$(i), detail: 0, preventDefault() {}, ...e })); return settle(); }
  // ---- What is true
  hers(n, r, q) { return this.wrote === 'skip' && n === 'Noor' && !this.quiz.rounds[RID.indexOf(r)].by && !SHUT.includes(RID.indexOf(r) + '/' + q); }
  mark(n, r, q) { if (this.hers(n, r, q)) return 0; const k = n + '/' + r + '/' + q; if (k in this.marked) return this.marked[k]; const a = this.given[k]; return a ? a === Q[RID.indexOf(r)][q][1] ? 1 : 0 : null; }
  // A round that gives each answer after its question counts the questions that have closed
  points(n, r) { const now = this.quiz.rounds[RID.indexOf(r)].rules?.now, fin = this.map.get('sync')?.fin?.[r] || {}; const l = Q[RID.indexOf(r)].map((_, q) => q).filter(q => !now || fin[q]), others = this.players.map(p => p.name).filter(x => x !== n);
    return l.reduce((s, q) => s + (this.mark(n, r, q) || 0), 0) + Math.round(l.filter(q => this.hers(n, r, q)).reduce((s, q) => s + others.reduce((a, x) => a + (this.mark(x, r, q) || 0), 0) / others.length, 0) * 2) / 2; }
  // A tie-break settles who is first and adds no points
  table() { return Object.fromEntries(this.players.filter(p => this.wrote !== 'fun' || p.name !== 'Noor').map(p => [p.name, RID.reduce((s, r) => s + this.points(p.name, r), 0)])); }
  // What any page has that isn't so, or ''
  async wrong(end) {
    const y = this.map.get('sync') || {}, name = y.tn || {}, ids = Object.fromEntries(Object.entries(name).map(([k, n]) => [n, k])), asked = r => RID.includes(r);
    for (const p of this.players) for (const k in p.in) { const i = k.lastIndexOf('/'), r = k.slice(0, i), q = k.slice(i + 1), t = this.map.get('a:' + ids[p.name])?.[r]?.[q]; if (asked(r) && t !== p.my[k]) return `${p.name} was told that ${p.my[k]} is in for ${k}, and the service has ${t}`; }
    // What has reached the service counts, whether or not its page has heard so
    for (const n in ids) for (const [r, l] of Object.entries(this.map.get('a:' + ids[n]) || {})) if (asked(r)) for (const q in l) if (l[q]) this.given[`${n}/${r}/${q}`] = l[q];
    for (const [r, l] of Object.entries(y.pts || {})) { if (!asked(r)) { this.tie = true; continue; } for (const p of this.players) if (ids[p.name] in l && l[ids[p.name]] !== this.points(p.name, r)) return `${p.name} has ${l[ids[p.name]]} points for ${r}, and should have ${this.points(p.name, r)}`; }
    for (const p of this.players) if (p.d.on) for (const r in p.res) if (asked(r)) for (const q in p.res[r]) { const x = p.res[r][q]; if (x && x[0] !== null && x[0] !== (this.mark(p.name, r, q) ?? 0)) return `${p.name}’s phone shows ${x} for ${r}/${q}, and it is ${this.mark(p.name, r, q)}`; }
    // The table on a quizmaster's page, while it is up
    for (const c of this.pages) if (c.d.on && !c.$('grid').hidden) for (const [i, t] of (y.order || []).entries()) { const n = name[t], want = Object.keys(y.pts || {}).reduce((s, r) => s + (asked(r) ? this.points(n, r) : 0), 0); if (this.players.some(p => p.name === n) && +c.$('tot' + i).textContent !== want) return `the table on ${c.role}’s page has ${c.$('tot' + i).textContent} for ${n}, and should have ${want}`; }
    for (const c of this.pages) if (c.d.on && !c.hidden) { const w = await this.list(c, name); if (w) return w; }
    if (end) {
      const want = this.table(), top = Math.max(...Object.values(want)), won = Object.keys(want).filter(n => want[n] === top && top > 0).sort(), d = y.done || {}; for (const n in want) if ((d.all?.[ids[n]]?.[0] ?? 0) !== want[n]) return `the home page has ${JSON.stringify(d)}, and it is ${JSON.stringify(want)}`;
      if (JSON.stringify([...(d.w || [])].sort()) !== JSON.stringify(won) && !this.tie) return `the home page says ${d.w} won, and it was ${won}`;
      for (const p of this.players) if (p.d.on) { const l = Object.fromEntries((p.frame?.rows || []).map(r => [r.n, r.s])); for (const n in want) if (+l[n] !== want[n]) return `the last leaderboard on ${p.name}’s phone has ${JSON.stringify(l)}, and it is ${JSON.stringify(want)}`; }
      const s = this.sheets.at(-1); if (s) for (const n in want) if (+s.rows.find(r => r.n === n)?.s !== want[n]) return `the results page has ${JSON.stringify(s.rows)}, and it is ${JSON.stringify(want)}`;
    }
    return '';
  }
  marks(c) {
    const l = []; for (const m of (c.$('klist').innerHTML || '').matchAll(/<p><b>([^]*?)<\/b>[^]*?<p class="ticks">([^]*?)<\/p>/g)) { const b = [...m[2].matchAll(/<button ([^>]*)>/g)].map(x => Object.fromEntries([...x[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(y => [y[1], y[2]]))), on = b.find(x => x['aria-pressed'] === 'true'); if (b[0]) l.push({ s: m[1], t: b[0]['data-t'].split(' '), r: b[0]['data-r'], q: b[0]['data-q'], m: on ? +on['data-mk'] : null }); } return l;
  }
  // The list under Change a mark, on a quizmaster's page
  async list(c, name) {
    if (c.$('remark').hidden) return ''; await this.press(c, 'remark'); await this.pass(500); const l = this.marks(c); await this.press(c, 'k-back');
    for (const x of l) if (RID.includes(x.r)) for (const t of x.t) { const n = name[t], a = this.given[`${n}/${x.r}/${x.q}`]; if (!this.players.some(p => p.name === n)) continue; if ((a || 'No answer') !== x.s) return `the marks on ${c.role}’s page say that ${n} said ${x.s} to ${x.r}/${x.q}, and it was ${a}`; if ((x.m ?? 0) !== (this.mark(n, x.r, x.q) ?? 0)) return `the marks on ${c.role}’s page have ${x.m} for ${n}, ${x.r}/${x.q}, and it is ${this.mark(n, x.r, x.q)}`; } return '';
  }
  // Everything is right within a few seconds of whatever happened
  async check(when, end) { let w = ''; for (let i = 0; i < 24; i++) { w = await this.wrong(end); if (!w) break; await this.pass(end ? 2500 : 500); } if (!w && wrongs.length) w = 'an error: ' + wrongs[0]; if (w) { this.bad = `${when}: ${w}`; return false; } return true; }
  async change(c) {
    const name = this.map.get('sync')?.tn || {}; if (c.$('remark').hidden) return; await this.press(c, 'remark'); await this.pass(300); const l = this.marks(c).filter(x => RID.includes(x.r) && x.t.length === 1 && this.players.some(p => p.name === name[x.t[0]]));
    if (l.length) { const x = l[Math.floor(this.r() * l.length)], v = [1, .5, 0].filter(v => v !== x.m)[Math.floor(this.r() * 2)], b = { dataset: { mk: String(v), t: x.t[0], r: x.r, q: x.q } }; this.marked[`${name[x.t[0]]}/${x.r}/${x.q}`] = v; this.trail.push([T, 'mark', name[x.t[0]], x.r, x.q, v]); await this.press(c, 'klist', { target: { dataset: {}, closest: s => s === '[data-mk]' ? b : null } }); await this.pass(300); }
    await this.press(c, 'k-back');
  }
  async play() {
    const self = this.way.startsWith('itself'), two = this.way.endsWith('two'), noor = this.device('Noor'), one = self || this.r() < .3; if (one) noor.key = KEYS.main;
    playing = this; this.devices = [noor]; this.pages = [await this.controls('main', noor, self)]; if (two) { const h = this.device('Holly'); this.devices.push(h); this.pages.push(await this.controls('holly001', h, false)); }
    this.players = []; for (const n of [...(self ? ['Noor'] : []), 'Sam', 'Idris']) { const d = n === 'Noor' ? noor : this.device(n); if (d !== noor) this.devices.push(d); this.players.push(await this.player(n, d)); await this.pass(1500); }
    const main = this.pages[0]; if (this.locked) { await this.does(o => o.locked(true)); await this.pass(200); } if (this.players.some(p => !p.id)) throw new Error('somebody hasn’t joined');
    if (self) await main.tell({ do: 'start' }); else await this.press(main, 'next'); await this.pass(1500);
    const away = new Map(), began = T; let place = '', steps = 0;
    while (T - began < 40 * 6e4) {
      const y = this.map.get('sync') || {}, now = JSON.stringify([y.pos, y.i, y.shown, y.list, y.lead, y.brk]);
      if (now !== place) {
        place = now; steps++; this.trail.push([T, y.pos, y.i]); if (!await this.check('at ' + now)) return;
        for (const [d, n] of away) if (n <= steps) { away.delete(d); const slow = this.r() < .6 ? 3000 + this.r() * 2500 : 0; this.trail.push([T, d.name, 'back', Math.round(slow)]); await this.on(d, slow); await this.pass(this.r() < .5 ? 800 : 7000); d.slow = 0; }
        if (this.r() < .4 && away.size < 2) { const d = this.devices[Math.floor(this.r() * this.devices.length)]; if (!away.has(d)) { away.set(d, steps + 1 + Math.floor(this.r() * 3)); this.trail.push([T, d.name, 'off']); await this.off(d); } }
        if (this.r() < .3) { const c = this.pages[Math.floor(this.r() * this.pages.length)]; if (c.d.on) { await this.change(c); if (!await this.check('after a mark was changed, at ' + now)) return; } }
      }
      if (y.pos === 'board' && !y.brk) break;
      // Everybody answers what is open, some of it late, and some never
      let some = false; for (const p of this.players) if (p.d.on && p.frame) for (const o of p.frame.open || []) for (let q = o.only ?? 0; q < (o.only === undefined ? o.k : o.only + 1); q++) { const k = o.id + '/' + q, i = RID.indexOf(o.id); if (q < 0 || k in p.my || /^([vsf]-|joker)/.test(o.id) || p.link.readyState !== 1 || this.r() < .35) continue; p.my[k] = i < 0 ? String(1 + Math.floor(this.r() * 900)) : this.r() < .7 ? Q[i][q][1] : WRONG[Math.floor(this.r() * 3)]; p.send(p.say(k)); some = true; }
      await this.pass(300 + this.r() * 1500); if (self || some) continue;
      const c = this.pages.find(c => c.role === (y.who || 'main')); if (!c.d.on) { if (this.r() < .25) { away.delete(c.d); this.trail.push([T, c.d.name, 'back']); await this.on(c.d, this.r() < .6 ? 4000 : 0); await this.pass(7000); c.d.slow = 0; } continue; }
      if (c.$('dlg').open) { const h = c.$('dlg').innerHTML, b = c.$(h.lastIndexOf('id="no"') > h.lastIndexOf('id="yes"') ? 'no' : 'yes').onclick; if (b) { as(c.d, () => b({})); await settle(); } else c.$('dlg').close(); } else if (!c.$('next').disabled) await this.press(c, 'next');
    }
    for (const d of away.keys()) { await this.on(d, this.r() < .6 ? 4000 : 0); this.trail.push([T, d.name, 'back']); } await this.pass(9000); for (const d of this.devices) d.slow = 0;
    if (this.map.get('sync')?.pos !== 'board') { this.bad = 'it didn’t get to the end: ' + place; return; } if (!await this.check('at the end', true)) return;
    // Marks are changed after the end as well, by whoever has the round, and the page of results is put up
    for (let i = 0; i < 3; i++) { const c = this.pages[Math.floor(this.r() * this.pages.length)]; await this.change(c); if (i === 1) { await this.press(main, 'next'); await this.pass(2500); } if (!await this.check('after a mark was changed at the end', true)) return; }
    if (!this.sheets.length) { this.bad = 'the page of results wasn’t put up'; return; }
    // Points and a winner that were stored wrongly by an earlier version are put right as soon as the controls are opened
    for (const d of this.devices) if (!this.players.some(p => p.d === d) || d === noor) await this.off(d); await this.pass(6e4); this.it = null; timers = timers.filter(t => t.by !== 'o');
    { const y = this.map.get('sync'); for (const t in y.pts[RID[0]]) y.pts[RID[0]][t] = 0; y.done = { ...y.done, w: ['Nobody'], all: {}, l: [] }; } const later = this.device('Later'); this.devices = [later]; this.pages = [await this.controls('main', later, false)]; await this.pass(4000);
    { const y = this.map.get('sync'), want = this.table(); for (const [t, n] of Object.entries(y.tn)) if (n in want && y.done.all[t]?.[0] !== want[n]) { this.bad = `opening the controls leaves ${JSON.stringify(y.done)}, and it is ${JSON.stringify(want)}`; return; } }
    await this.check('when the controls are opened after points were spoiled', true);
  }
}
// A quiz in which nothing is left to happen ends Node without a word
let now_ = ''; process.on('exit', () => { if (now_) { console.log(`NO  ${now_}: nothing was left to happen, and the quiz wasn’t over`); process.exitCode = 1; } });
const many = +process.argv[2] || 3, first = +process.argv[3] || 1, part = process.argv[4] || ''; let bad = 0, all = 0, answers = 0, marks = 0;
for (const [way, wrote] of [['itself'], ['itself-two'], ['hand'], ['two'], ['itself', 'skip'], ['itself-two', 'skip'], ['itself', 'fun']]) for (const locked of [true, false]) {
  const name = `${way}, ${locked ? 'locked' : 'open'}${wrote ? { skip: ', her own questions don’t count', fun: ', she plays for fun' }[wrote] : ''}`; if (!name.includes(part)) continue; let no = 0;
  for (let seed = first; seed < first + many; seed++) {
    now_ = `${name}, seed ${seed}`; const e = new Evening(way, locked, seed, wrote); all++; try { await e.play(); } catch (x) { e.bad = 'it broke: ' + String(x?.stack || x).slice(0, 700); } answers += Object.keys(e.given).length; marks += Object.keys(e.marked).length;
    if (e.bad) { no++; bad++; if (no <= 3 || LOUD) console.log(`NO  ${name}, seed ${seed}: ${e.bad}`); if (LOUD) console.log(e.trail.map(([t, ...x]) => ((t - e.trail[0][0]) / 1000).toFixed(1) + ' ' + x.join(' ')).join('\n')); }
  }
  console.log(`${no ? 'NO ' : 'ok '} ${name}: ${many - no} of ${many}`);
}
console.log(bad ? `${bad} of ${all} FAILED` : `All ${all} right: ${answers} answers, ${marks} marks changed`); now_ = ''; process.exit(bad ? 1 : 0);
