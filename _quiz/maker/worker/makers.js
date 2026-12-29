// Who may have cameras and typed messages in the quizzes they make: the owner's yes. In the purse, one entry for each person, 'may:' and a number made up for them (Desk, numberOf()): {yes: when}, {no: when}, and {asked: {at, t}} for one who has asked and hasn't had an answer, beside a no or by itself.
// asks: since when somebody new has to ask. Until then everybody counts as yes, but for those the owner has said no to. Quizzes from before that day stay as they are, unless their maker is told no
export class Makers {
  constructor(store) { this.s = store; this.l = null; }
  async read() { return this.l ||= new Map([...await this.s.list({ prefix: 'may:' })].map(([k, x]) => [k.slice(4), x])); }
  async put(no, x) { (await this.read()).set(no, x); await this.s.put('may:' + no, x); }
  // One person: 'yes', 'asked' or 'no'
  async of(no, asks) { const x = no && (await this.read()).get(no) || {}; return x.yes || !asks && !x.no ? 'yes' : x.asked ? 'asked' : 'no'; }
  // One quiz. q: {by: the number of whoever made it while signed in, at: when, or nothing for one from before}. Gives why it has no cameras and messages, 'asked' or 'no', or nothing when it may have them
  async quiz(q, asks) { const x = q?.by && (await this.read()).get(q.by) || {}; return x.yes || !x.no && !(asks && q?.at >= asks) ? '' : x.asked ? 'asked' : 'no'; }
  // Asks for a yes. One that is waiting already stays as it is
  async ask(no, t, asks) { const was = await this.of(no, asks); if (was !== 'no') return was; const { no: at } = (await this.read()).get(no) || {}; await this.put(no, { ...(at ? { no: at } : {}), asked: { at: Date.now(), t } }); return 'asked'; }
  // The owner's answer, or the owner's change of mind. Gives whether anything has changed
  async say(no, yes) { const x = (await this.read()).get(no) || {}; if (yes ? x.yes : x.no && !x.asked) return false; await this.put(no, { [yes ? 'yes' : 'no']: Date.now() }); return true; }
  // The yes for somebody whom the owner has invited. One who has had a no keeps it. Gives whether anything has changed
  async give(no) { return !await this.barred(no) && this.say(no, true); }
  async has(no) { return !!(await this.read()).get(no)?.yes; }
  async barred(no) { return !!(await this.read()).get(no)?.no; }
  async gone(no) { const l = await this.read(), x = l.get(no); if (!x?.asked) return; const { asked, ...rest } = x; if (Object.keys(rest).length) return this.put(no, rest); l.delete(no); await this.s.delete('may:' + no); }
  // Those of these numbers who have had neither a yes nor a no
  async without(l) { const had = await this.read(); return l.filter(no => no && !had.get(no)?.no && !had.get(no)?.yes); }
  // Gives all of those the yes, on the day it begins, and says how many they are
  async all(l) { const had = await this.read(), now = Date.now(), n = await this.without(l); for (let i = 0; i < n.length; i += 100) await this.s.put(Object.fromEntries(n.slice(i, i + 100).map(no => ['may:' + no, { yes: now }]))); for (const no of n) had.set(no, { yes: now }); return n.length; }
}
