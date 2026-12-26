// Who may come into a quiz: locking it, asking to come in, and ending somebody's visit. A quiz and a game with friends keep the same rules.
// d is all there is to know, one object that whoever uses these rules stores:
// salt   what places are signed with
// most   how often one device may ask, if not ASKS
// on     when it was locked, in ms, or 0
// in     {device: {at when last seen, id its place in the list of people, t its team}}, every device that has come in
// asks   {device: {n name, at, h home}}, the ones waiting for an answer
// was    {device: {n times asked, no times refused, r times asked after its visit was ended}}
// out    {device: {n name, t team, tn its name, at, g the removal it was part of, had the team as it was if that went too}}
export const RECENT = 6 * 36e5;
const MOST_IN = 600, MOST_OUT = 200;
// Asks from one device, waiting at once, and waiting at once from one home
export const ASKS = 3, WAITING = 30, HOME = 8;
export const fresh = (salt, most) => ({ salt, ...(most ? { most } : {}), on: 0, in: {}, asks: {}, was: {}, out: {} });
export const shut = d => !!d.on || Object.keys(d.out).length > 0;
// A place is 'id.key', and the key can only be made here. what: 'place' for a device's own, 'files' for one that opens pictures and clips
export const sign = async (d, sha, what, id) => (await sha(`${d.salt}:${what}:${id}`)).slice(0, 16);
export async function signed(d, sha, what, t) { const [, id, key] = /^([\w-]{1,60})\.([a-z0-9]{16})$/.exec(String(t || '')) || []; return id && key === await sign(d, sha, what, id) ? id : ''; }
// Newest first, no more than n
const newest = (o, n) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1].at - a[1].at).slice(0, n));
// A device has come in, or has moved to another team
export function came(d, dev, id, t) { d.in[dev] = { at: Date.now(), id, t: t || '' }; if (Object.keys(d.in).length > MOST_IN) d.in = newest(d.in, MOST_IN); delete d.asks[dev]; }
export const may = (d, dev) => !d.out[dev] && (!d.on || !!d.in[dev]);
// Only what was asked after a visit was ended is still counted
const again = (d, dev) => { const r = d.was[dev]?.r; if (r) d.was[dev] = { n: 0, no: 0, r }; else delete d.was[dev]; };
// here: the devices that are in now. Those seen in the last six hours stay in as well
export function lock(d, here) {
  const now = Date.now(), old = d.in; d.on = now; for (const k in d.was) if (!d.out[k]) again(d, k); d.in = Object.fromEntries(Object.entries(old).filter(([, x]) => now - x.at < RECENT)); for (const [dev, id, t] of here) d.in[dev] = { at: now, id, t: t || '' };
}
// Someone who was taken out goes on waiting for an answer
export function unlock(d) { d.on = 0; for (const k in d.asks) if (!d.out[k]) delete d.asks[k]; for (const k in d.was) if (!d.out[k]) again(d, k); }
// Why a device can't ask now, or ''
export function cant(d, dev, h) {
  const w = d.was[dev] || {}, l = Object.values(d.asks); if (d.asks[dev]) return 'asked'; if (d.out[dev] ? w.r : w.n >= (d.most || ASKS)) return 'over';
  return l.length >= WAITING || (h && l.filter(x => x.h === h).length >= HOME) ? 'full' : '';
}
export function ask(d, dev, n, h) { const no = cant(d, dev, h); if (no) return no; const w = d.was[dev] ||= { n: 0, no: 0 }; w.n++; if (d.out[dev]) w.r = 1; d.asks[dev] = { n, at: Date.now(), h: h || '' }; return ''; }
export function refuse(d, dev) { if (!d.asks[dev]) return false; delete d.asks[dev]; (d.was[dev] ||= { n: 1, no: 0 }).no++; return true; }
export function admit(d, dev, id, t) { delete d.out[dev]; again(d, dev); came(d, dev, id, t); }
export function remove(d, dev, o) { delete d.in[dev]; delete d.asks[dev]; again(d, dev); d.out[dev] = { ...o, at: Date.now() }; if (Object.keys(d.out).length > MOST_OUT) d.out = newest(d.out, MOST_OUT); }
// What a screen outside is told. out: its visit was ended. asked: waiting for an answer. no: it was told no. ask: it can ask now
export const told = (d, dev, t, h) => { const no = cant(d, dev, h); return { t, ...(d.out[dev] ? { out: 1 } : {}), ...(d.asks[dev] ? { asked: 1 } : {}), ...(!d.asks[dev] && d.was[dev]?.no ? { no: 1 } : {}), ...(no ? {} : { ask: 1 }), ...(no === 'full' ? { full: 1 } : {}) }; };
// What a quizmaster is told. near(home, device): who is in from the same home
export function view(d, near = () => '') {
  const out = new Map(); for (const [dev, x] of Object.entries(d.out)) { const g = x.g || dev, o = out.get(g) || { id: g, n: x.all ? x.tn : x.n || x.tn || '', at: x.at, k: 0, ...(x.all ? { team: 1 } : {}), ...(x.tv ? { tv: 1 } : {}) }; o.k++; out.set(g, o); }
  return { on: !!d.on, asks: Object.entries(d.asks).sort((a, b) => a[1].at - b[1].at).map(([id, x]) => { const n = near(x.h, id); return { id, n: x.n, ...(n ? { near: n } : {}), ...(d.out[id] ? { out: 1 } : {}) }; }), out: [...out.values()].sort((a, b) => b.at - a.at).map(({ at, ...o }) => o) };
}
// The devices that were taken out together
export const together = (d, g) => Object.keys(d.out).filter(k => (d.out[k].g || k) === g);
// Forgets what is older than old. True when something went
export function tidy(d, old) { let n = 0; for (const k of ['in', 'asks', 'out']) for (const x in d[k]) if (d[k][x].at < old) { delete d[k][x]; n++; } for (const x in d.was) if (!d.asks[x] && !d.out[x] && !d.in[x] && !d.on) { delete d.was[x]; n++; } return n > 0; }
