// How much is stored in files: pictures, sounds and clips of quizzes, photos that players send, and photos on results pages. In the purse, one entry for each quiz, 'file:' and its code: {own, photos}, and one for each group's results pages, 'file:g-' and its id: {pages}, in bytes.
// A quiz's own files are said again after every change. The other two are as they were when they were last counted: photos go by themselves after 44 hours, and results pages have a limit of their own.
// ALL: how much quizzes' own files should be together, of the 5 GB there are. From WARN the owner's page says so
export const ALL = 4e9, WARN = 3e9;
const sum = (l, f) => l.reduce((n, x) => n + (f(x) || 0), 0);
export class Files {
  constructor(store) { this.s = store; this.l = null; }
  async read() { return this.l ||= new Map([...await this.s.list({ prefix: 'file:' })].map(([k, x]) => [k.slice(5), x])); }
  async say(k, o) { const l = await this.read(), was = l.get(k) || {}, x = { ...was, ...o }; if (JSON.stringify(x) === JSON.stringify(was)) return; l.set(k, x); await this.s.put('file:' + k, x); }
  async gone(k) { const l = await this.read(); if (l.delete(k)) await this.s.delete('file:' + k); }
  // Which of these haven't been counted yet, or, again, not since then
  async missing(codes, since = 0) { const l = await this.read(); return codes.filter(k => !l.has(k) || (l.get(k).at || 0) < since || l.get(k).at === undefined); }
  // For the owner's page. most: the quizzes with the most
  async owner() { const l = [...await this.read()], v = l.map(([, x]) => x); return { own: sum(v, x => x.own), photos: sum(v, x => x.photos), pages: sum(v, x => x.pages), of: ALL, warns: WARN, most: l.filter(([, x]) => x.own).sort(([, a], [, b]) => b.own - a.own).slice(0, 10).map(([code, x]) => ({ code, own: x.own })) }; }
}
