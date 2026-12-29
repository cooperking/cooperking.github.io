// What pages say when something in them has broken: POST /api/broke. Nothing free goes in, neither words nor addresses: each field has a form of its own, and one that has another is left out. They are counted by kind for each day and version, and gone after thirty days. The answer is always the same.
// what: 'crash' an error, 'empty' a screen with nothing on it, 'dead' a button that did nothing. page: which one. v: the version. kind: the error's. at: our file, the line and the column. id: the button's in our code. screen: its kind. dev: the kind of browser and its version. size: of the window, in tens. cam and keys: 1 while the camera is on and the keyboard is up
const list = (...l) => { const s = new Set(l); return x => s.has(x); }, form = r => x => typeof x === 'string' && r.test(x), flag = x => x === 0 || x === 1;
export const PAGES = ['any', 'check', 'edit', 'evenings', 'friends', 'guide', 'home', 'index', 'join', 'owner', 'privacy', 'quick-players', 'quick-quizmasters', 'quizmasters', 'run', 'solo', 'technical', 'television'];
const FORMS = {
  what: list('crash', 'empty', 'dead'), page: list(...PAGES), v: form(/^[0-9a-f]{10}$/),
  kind: list('Error', 'TypeError', 'ReferenceError', 'RangeError', 'SyntaxError', 'URIError', 'EvalError', 'AggregateError', 'AbortError', 'DataCloneError', 'DataError', 'EncodingError', 'HierarchyRequestError', 'IndexSizeError', 'InvalidAccessError', 'InvalidCharacterError', 'InvalidStateError', 'NetworkError', 'NotAllowedError', 'NotFoundError', 'NotReadableError', 'NotSupportedError', 'OperationError', 'OverconstrainedError', 'QuotaExceededError', 'SecurityError', 'TimeoutError', 'UnknownError', 'other'),
  at: form(/^[a-z][a-z-]{0,17}\.(?:js|html):\d{1,5}:\d{1,6}$/), id: form(/^[a-zA-Z][\w-]{0,19}$/), screen: form(/^[a-z]{1,12}(?:\/[a-z]{1,12})?$/),
  dev: form(/^(?:(?:iphone|ipad|android|mac|windows|linux|fire|tv|other) )?(?:safari|chrome|firefox|edge|samsung|silk|opera|webview|other) \d{1,3}$/), size: form(/^\d{1,3}0x\d{1,3}0$/), cam: flag, keys: flag
};
export const MOST = { address: 10, day: 500, kinds: 200, body: 1000, days: 30 };
// What fits, or nothing when it doesn't say what broke, on which page and in which version. A crash has the error's kind or place, and a dead button its id
export function fits(text) {
  let b; try { b = text.length <= MOST.body && JSON.parse(text); } catch {} if (!b || typeof b !== 'object') return null; const o = {}; for (const k in FORMS) if (Object.hasOwn(b, k) && FORMS[k](b[k])) o[k] = b[k];
  if (o.what !== 'dead') delete o.id; if (o.what !== 'crash') { delete o.kind; delete o.at; } return o.what && o.page && o.v && (o.what !== 'crash' || o.kind || o.at) && (o.what !== 'dead' || o.id) ? o : null;
}
const dayOf = t => new Date(t).toISOString().slice(0, 10), KEY = ['v', 'what', 'page', 'kind', 'at', 'id', 'screen'];
// ---- In the Worker. Each copy of it counts for itself, in memory: who has said how much today, by the address, which is stored nowhere, and how much there has been in all
let today = { day: '', all: 0, by: new Map(), full: false };
// Gives what is to be counted, or nothing
export async function broke(req, ip) {
  const day = dayOf(Date.now()); if (today.day !== day) today = { day, all: 0, by: new Map(), full: false }; const n = (today.by.get(ip) || 0) + 1; if (today.full || n > MOST.address || today.all >= MOST.day || +req.headers.get('content-length') > MOST.body) return null;
  if (today.by.size > 5000) today.by.delete(today.by.keys().next().value); today.by.set(ip, n); const o = fits(await req.text()); if (o) today.all++; return o;
}
// The purse has said how it stands
export const counted = how => { if (how === 'full') today.full = true; };
// ---- In the purse: a day is one entry, 'broke:' and its date: {n: how many there were, l: {a kind: {n, dev, size, cam, keys}}}
export class Broken {
  constructor(store) { this.s = store; }
  async add(o) {
    const day = dayOf(Date.now()), k = 'broke:' + day, d = this.day === day && this.d || await this.s.get(k) || { n: 0, l: {} }; this.day = day; this.d = d; if (d.n >= MOST.day) return 'full'; d.n++;
    const id = JSON.stringify(KEY.map(k => o[k] || '')), x = d.l[id] || (Object.keys(d.l).length < MOST.kinds ? d.l[id] = { n: 0, dev: {}, size: {}, cam: 0, keys: 0 } : null);
    if (x) { x.n++; for (const f of ['dev', 'size']) if (o[f] && (x[f][o[f]] || Object.keys(x[f]).length < 12)) x[f][o[f]] = (x[f][o[f]] || 0) + 1; x.cam += o.cam || 0; x.keys += o.keys || 0; }
    await this.s.put(k, d); await this.wake(); return d.n >= MOST.day ? 'full' : 'ok';
  }
  // Days that are over go, and the alarm comes again while there are any left
  async tidy() { const l = [...(await this.s.list({ prefix: 'broke:' })).keys()], old = dayOf(Date.now() - (MOST.days - 1) * 864e5), gone = l.filter(k => k.slice(6) < old); if (gone.length) await this.s.delete(gone); if (l.length > gone.length) await this.wake(); }
  async wake() { const at = await this.s.getAlarm(); if (!at || at > Date.now() + 864e5) await this.s.setAlarm(Date.now() + 864e5); }
  // For the owner's page: every kind of the last thirty days, the most first. days: how many there were on each. lost: how many weren't told apart, as there were too many kinds
  async list() {
    await this.tidy(); const all = new Map(), days = {}; let lost = 0;
    for (const [k, d] of await this.s.list({ prefix: 'broke:' })) {
      const day = k.slice(6); days[day] = d.n; lost += d.n; const add = (a, b) => { for (const x in b) a[x] = (a[x] || 0) + b[x]; };
      for (const [id, x] of Object.entries(d.l)) { const o = all.get(id) || { ...Object.fromEntries(JSON.parse(id).map((v, i) => [KEY[i], v]).filter(([, v]) => v)), n: 0, days: {}, dev: {}, size: {}, cam: 0, keys: 0 }; all.set(id, o); o.n += x.n; lost -= x.n; o.days[day] = x.n; add(o.dev, x.dev); add(o.size, x.size); o.cam += x.cam; o.keys += x.keys; }
    }
    return { days, lost, list: [...all.values()].sort((a, b) => b.n - a.n).slice(0, 300) };
  }
}
