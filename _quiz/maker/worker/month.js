// What quizzes that people make use of the month: the GB-seconds their objects are awake for. A day is one number in the purse, 'own:' and its date, and it counts for thirty-one days, so that this holds whichever day a month is charged from.
// ALL: how much these quizzes may use in that time, of the 400,000 there are. From WARN of it the owner's page says so, and from STOP none begins. A quiz that has begun goes on to its end, and making and changing one goes on too
export const ALL = 350000, WARN = .7, STOP = .9, DAYS = 31;
// What an object is charged for in a second
export const GB = .128;
const DAY = 864e5, dayOf = t => new Date(t).toISOString().slice(0, 10);
export class Month {
  constructor(store) { this.s = store; this.d = null; }
  // Every day that counts, from the first: [[date, how much]]
  async days() { this.d ||= new Map([...await this.s.list({ prefix: 'own:' })].map(([k, n]) => [k.slice(4), n])); const from = dayOf(Date.now() - (DAYS - 1) * DAY); return [...this.d].filter(([d]) => d >= from).sort(([a], [b]) => a < b ? -1 : 1); }
  // Adds what one quiz has used since it last said so, and gives until which day none may begin, or nothing
  async add(gbs) {
    await this.days(); const day = dayOf(Date.now()), n = Math.round(Math.max(0, +gbs || 0) * 10) / 10; if (n) { this.d.set(day, (this.d.get(day) || 0) + n); await this.s.put('own:' + day, this.d.get(day)); } return this.full();
  }
  // {no: 'month', until: the day there is room again if nothing more is used}, or nothing
  async full() {
    const l = await this.days(), most = ALL * STOP; let n = l.reduce((n, [, x]) => n + x, 0); if (n < most) return null; for (const [d, x] of l) { n -= x; if (n < most) return { no: 'month', until: dayOf(Date.parse(d) + DAYS * DAY) }; } return null;
  }
  // What the owner has let go past the limit since `open` holds again: once there is room after it had been reached, once less has been used than the owner's page warns of after it had been more, and after as many days as count at the latest.
  // was: {open, top: 2 once the limit was reached since then, 1 once it was warned of}, or the time alone where it was reached. Gives {over, top}
  async over(open, was) {
    const n = (await this.days()).reduce((n, [, x]) => n + x, 0), full = n >= ALL * STOP, near = n >= ALL * WARN, had = was === open ? 2 : was?.open === open ? was.top : 0, top = Math.max(had, full ? 2 : near ? 1 : 0);
    return { top, over: Date.now() - open >= DAYS * DAY || top > 1 && !full || top > 0 && !near };
  }
  // For the owner's page
  async owner() { const l = await this.days(); return { used: Math.round(l.reduce((n, [, x]) => n + x, 0)), of: ALL, warns: ALL * WARN, stops: ALL * STOP, days: Object.fromEntries(l.map(([d, x]) => [d, Math.round(x)])), until: (await this.full())?.until || null }; }
  // Days that are over go. The alarm comes again while there are any left
  async tidy() {
    const from = dayOf(Date.now() - (DAYS - 1) * DAY), keys = [...(await this.s.list({ prefix: 'own:' })).keys()], gone = keys.filter(k => k.slice(4) < from); if (gone.length) await this.s.delete(gone); for (const k of gone) this.d?.delete(k.slice(4));
    if (keys.length > gone.length) { const at = await this.s.getAlarm(); if (!at || at > Date.now() + DAY) await this.s.setAlarm(Date.now() + DAY); }
  }
}
