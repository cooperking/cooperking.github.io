// Reports: somebody on a player's page has said that a message, a camera, a picture or a name isn't right. In the quiz ('reports') they are there for whoever runs it, and in the purse for the owner, for as long as MOST says. Neither has who said so.
// k: what it is, 'chat', 'cam', 'pic' or 'name'. of: which one, as the page said it. n: whose it is. t: the words. why and say: what is wrong with it. own: only the owner has it, 'runs' as it is about somebody who runs the quiz or their team, 'team' as it was only for the team of whoever said so, 'whose' as nobody knows whose it is, 'game' as it comes from a game with friends, which nobody runs
export const WHY = new Set(['rude', 'unkind', 'private', 'other']);
// device: from one device in a quiz or a game. game: from everybody in one game with friends. heard: how many a quiz can have before whoever runs it hears of no more from an address that has had its number. address: from one address in a day, in all quizzes, or from one quiz when the address isn't known. devices: how many devices a quiz remembers. day: in a day from everywhere, and list: how many are kept at the most, and pics: with a picture. drawing: the longest that is kept. days: how long a report stays, and picDays: how long the copy of its picture does
export const MOST = { device: 10, game: 20, heard: 40, address: 20, devices: 200, day: 300, list: 3000, pics: 200, drawing: 200000, days: 90, picDays: 30 };
const DAY = 864e5, dayOf = t => new Date(t).toISOString().slice(0, 10);
// What a page has sent, or nothing when it isn't a report. said makes clean words of what somebody wrote
// kinds: those there are, 'chat', 'cam', 'pic' and 'name' in a quiz, and 'name' and 'words' in a game with friends
export function fits(m, said, kinds = ['chat', 'cam', 'pic', 'name']) { return m && typeof m === 'object' && kinds.includes(m.k) && typeof m.id === 'string' && m.id.length > 0 && m.id.length <= 120 ? { k: m.k, of: m.id, why: WHY.has(m.why) ? m.why : 'other', say: said(m.say, 200) } : null; }
// A drawing or a photo as it is stored in an answer, or nothing when the answer is something else
export const art = v => { const t = String(v || '').replace(/^▸+/, '').replace(/\s+/g, ' ').trim(); return /^D1\./.test(t) || /^p:[a-z0-9]{20}$/.test(t) ? t : ''; };
// The key that a drawing or a photo has among those to choose from, the same as the pages make (types-party.js)
export const keyOf = v => { let h = 2166136261; for (const c of v) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36); };
export const low = t => String(t || '').trim().toLowerCase();
// whose: the devices (w), teams (t) and names (n) of whoever made something. runners: the same of whoever runs the quiz, as sets. Whether it is somebody of theirs
export const theirs = (whose, runners) => ['w', 't', 'n'].some(k => (whose?.[k] || []).some(x => x && runners[k].has(k === 'n' ? low(x) : x)));
// ---- In the purse. 'rep:' and its id: a report. 'rpic:' and the id: the picture that it is about, {type, b} a photo or {g} a drawing. 'repn': how many there were today, {day, n, by: {a sum of an address: n}, lost: how many weren't kept}
export class Reports {
  constructor(store) { this.s = store; }
  async today() { const day = dayOf(Date.now()), d = await this.s.get('repn'); return d?.day === day ? d : { day, n: 0, by: {}, lost: d?.lost || 0 }; }
  // Keeps one. a: the sum of the address it came from, or nothing when that isn't known. One that is there already stays, and may become the owner's alone. again: it has been here before, so one that isn't here any more doesn't come back. Gives 'fast' when there have been too many from that address, and then it isn't kept
  async add({ again, ...o }, a, pic) {
    const had = await this.s.get('rep:' + o.id); if (had) { if (o.own && !had.own) await this.s.put('rep:' + o.id, { ...had, own: o.own }); return 'ok'; } if (again) return 'ok';
    const d = await this.today(), by = a || 'quiz ' + o.code, n = d.by[by] || 0; if (n >= MOST.address) { if (a) return 'fast'; d.lost++; await this.s.put('repn', d); return 'ok'; } d.by[by] = n + 1; const l = [...(await this.s.list({ prefix: 'rep:' })).values()], all = d.n >= MOST.day || l.length >= MOST.list; if (all) d.lost++; else d.n++; await this.s.put('repn', d); if (all) return 'ok';
    const has = pic && l.filter(x => x.pic).length < MOST.pics; if (has) await this.s.put('rpic:' + o.id, pic); await this.s.put('rep:' + o.id, { ...o, ...(has ? { pic: pic.g ? 'drawing' : 'photo' } : {}) }); await this.wake(); return 'ok';
  }
  // For the owner's page, the newest first
  async list() { await this.tidy(); return { days: MOST.days, picDays: MOST.picDays, lost: (await this.s.get('repn'))?.lost || 0, list: [...(await this.s.list({ prefix: 'rep:' })).values()].sort((a, b) => b.at - a.at) }; }
  async pic(id) { const o = await this.s.get('rep:' + id); return o?.pic && o.at + MOST.picDays * DAY > Date.now() && await this.s.get('rpic:' + id) || null; }
  async done(id) { await this.s.delete(['rep:' + id, 'rpic:' + id]); }
  // What is older goes: a report after its days, and before that the copy of its picture, which leaves gone: 'photo' or 'drawing' in the report. The alarm comes when the next of them is due, and at least once a day while there are any
  async tidy() {
    const now = Date.now(); let next = Infinity;
    for (const [k, o] of await this.s.list({ prefix: 'rep:' })) {
      if (o.at + MOST.days * DAY <= now) { await this.done(o.id); continue; } next = Math.min(next, o.at + MOST.days * DAY); if (!o.pic) continue;
      if (o.at + MOST.picDays * DAY <= now) { const { pic, ...rest } = o; await this.s.delete('rpic:' + o.id); await this.s.put(k, { ...rest, gone: pic }); } else next = Math.min(next, o.at + MOST.picDays * DAY);
    }
    if (next < Infinity) await this.wake(next);
  }
  async wake(due = Infinity) { const at = await this.s.getAlarm(), when = Math.min(due, Date.now() + DAY); if (!at || at > when) await this.s.setAlarm(when); }
}
