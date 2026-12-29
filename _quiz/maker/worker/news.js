// What needs the owner, by email, for when nobody looks at the owner's page: once a week at the most and only when there is something, within a day when there is a new report, and at once when no new quiz can begin because of the month.
// Only sums, dates and what is in a list of our own are in it, so not the place or the button that a page names when it has broken: no name, no code, no title, nothing that anybody wrote, and no key.
// In the purse, 'news': {own: the owner's address and nothing else, once the emails have been stopped}, or {to: the address, at: since when, last: when the last one with everything in it went, fresh: 1 while a report that has come since isn't in any, broke: {day, n}: when breakages were last spoken of, and how many that day had by then, full: 1 while the owner has heard that none can begin, tried: when one last didn't get through}
import { ALL, WARN, STOP } from './month.js';
import { ALL as FILES, WARN as MANY } from './files.js';
const DAY = 864e5, WEEK = 7 * DAY, HOUR = 36e5, dayOf = t => new Date(t).toISOString().slice(0, 10), named = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' });
// From how many breakages on it says so, as the owner's page does
const BROKE = 20, PAGE = 'https://griffquiz.com/owner.html', END = `You look at it here, with your key:\n${PAGE}\n\nThis comes once a week at the most. You hear within a day of a new report, and at once when no new quiz can begin. On that page you can take your address out again.\n`, WHAT = { crash: 'an error', empty: 'an empty screen', dead: 'a button that did nothing' };
const some = (n, one, more) => `${n} ${n === 1 ? one : more}`, part = (n, of) => Math.round(n / of * 100) + '%', gb = n => (n / 1e9).toFixed(1);
export class News {
  // purse: what the other parts of the purse know (Purse in friends.js). send(to, subject, text) gives whether it went
  constructor(store, purse, send) { this.s = store; this.purse = purse; this.send = send; }
  // own: the address by which the owner is known (owns() in the purse), which stays when the emails stop
  async owner() { const p = await this.s.get('news'); return { to: p?.to || '', last: p?.last || 0, own: p?.to || p?.own || '' }; }
  // From the owner's page: an address, or '' to stop the emails. The first email goes at once, so that it shows whether the address is right
  async set(to) {
    if (!to) { const { own } = await this.owner(); if (own) await this.s.put('news', { own }); return this.owner(); } await this.s.put('news', { to, at: Date.now() }); await this.wake(); const { lines, broke } = await this.lines({});
    const sent = await this.send(to, 'Griffquiz: you’ll hear here when something needs you', `${lines.length ? 'This is how things are now.\n\n' + lines.join('\n\n') : 'Nothing needs you now.'}\n\n${END}`); if (sent) await this.note(to, { last: Date.now(), fresh: undefined, broke }); return { ...await this.owner(), sent };
  }
  // Another address may have been put in while an email was on its way
  async note(to, o) { const p = await this.s.get('news'); if (p?.to === to) await this.s.put('news', { ...p, ...o }); }
  async wake(ms = DAY) { const at = await this.s.getAlarm(); if (!at || at > Date.now() + ms) await this.s.setAlarm(Date.now() + ms); }
  // A quiz has just heard that it can't begin
  async full() { const p = await this.s.get('news'); if (p?.to && !p.full && !(Date.now() - p.tried < HOUR)) await this.wake(1000); }
  // A report has come. The next look is within a day
  async reported() { const p = await this.s.get('news'); if (!p?.to) return; if (!p.fresh) await this.note(p.to, { fresh: 1 }); await this.wake(); }
  // The reports that wait, in a line, or nothing
  async waiting() { const l = [...(await this.s.list({ prefix: 'rep:' })).values()].map(r => r.at); return l.length ? `${some(l.length, 'report is', 'reports are')} waiting for you. The oldest is from ${named(Math.min(...l))}.` : ''; }
  // What there is, a line for each. p: since when
  async lines(p) {
    const l = [], day = dayOf(Date.now()), from = p.broke?.day || dayOf(Date.now() - WEEK); let n = 0, today = 0; const kinds = {};
    for (const [k, d] of await this.s.list({ prefix: 'broke:' })) { const at = k.slice(6); if (at === day) today = d.n; if (at < from) continue; n += d.n - (at === p.broke?.day ? p.broke.n : 0); for (const id in d.l) { const [, what, page] = JSON.parse(id), k = `${WHAT[what]} on the page “${page}”`; kinds[k] = (kinds[k] || 0) + d.l[id].n; } }
    const said = n >= BROKE; if (said) { const [k, m] = Object.entries(kinds).sort(([, a], [, b]) => b - a)[0] || []; l.push(`Pages have broken ${some(n, 'time', 'times')}.${k ? ` The commonest: ${k} (${some(m, 'time', 'times')}).` : ''}`); }
    const t = await this.waiting(); if (t) l.push(t);
    const asked = [...(await this.s.list({ prefix: 'may:' })).values()].filter(x => x.asked).length; if (asked) l.push(`${some(asked, 'person has', 'people have')} asked for cameras.`);
    const { used, open, until, video, files, games } = await this.purse(); if (until && !open) l.push(`No new quiz can begin: quizzes have used ${part(used, ALL)} of what a month has. There is room again on ${named(Date.parse(until))}, or as soon as you let them begin.`); else if (used >= ALL * WARN) l.push(`Quizzes have used ${part(used, ALL)} of what a month has. ${open ? 'You have let them begin all the same.' : `At ${part(STOP, 1)} no new one can begin.`}`);
    if (video.gb >= video.stop) l.push(`Cameras have sent ${Math.round(video.gb)} GB in a month. New calls can’t begin, and at ${Math.round(video.end)} GB every call ends.`);
    if (games) l.push('No new game with friends can begin: they have used their part of the month.');
    if (files >= MANY) l.push(`Pictures, sounds and clips take ${gb(files)} GB of the ${gb(FILES)} GB there are for them.`); return { lines: l, broke: said ? { day, n: today } : p.broke || { day: from, n: 0 } };
  }
  // From the purse's alarm, at least once a day while there is an address
  async look() {
    const p = await this.s.get('news'); if (!p?.to) return; await this.wake(); const now = Date.now(), { until, open } = await this.purse(), stopped = !!until && !open;
    if (!stopped && p.full) await this.note(p.to, { full: undefined }); const due = now - (p.last || 0) >= WEEK, tell = stopped && !p.full; if (now - p.tried < HOUR) return;
    // A new report between two of the others goes by itself, and they keep their day
    if (!due && !tell) { if (!p.fresh) return; const t = await this.waiting(); return this.note(p.to, !t || await this.send(p.to, 'Griffquiz: a new report', `${t}\n\n${END}`) ? { fresh: undefined, tried: undefined } : { tried: now }); }
    const { lines, broke } = await this.lines(p); if (!lines.length) return;
    const ok = await this.send(p.to, tell ? 'Griffquiz: no new quiz can begin' : 'Griffquiz: something needs you', `${lines.join('\n\n')}\n\n${END}`); await this.note(p.to, ok ? { last: now, fresh: undefined, broke, tried: undefined, ...(tell ? { full: 1 } : {}) } : { tried: now });
  }
}
