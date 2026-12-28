// A quiz that runs itself. The service opens the quizmaster's controls, the same file as the page, with nothing to draw, and works them: whoever made the quiz can be playing, asleep, or gone.
// To the quiz's object they are one more control page, whose role '*' is every quizmaster's at once. What they say is done together after each step: the shared state once, then the last screen, then the rest.
// The object is woken for each step by one alarm. Nothing runs between steps, and an object that has slept opens the controls again from what is stored
const load = () => import('./controls.js');
// Something of a page that takes whatever is done to it and says nothing
const blank = () => ({ hidden: true, open: false, dataset: {}, style: {}, children: [], textContent: '', className: '', classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, addEventListener() {}, setAttribute() {}, removeAttribute() {}, querySelector: () => blank(), querySelectorAll: () => [], append() {}, prepend() {}, before() {}, contains: () => false, focus() {}, blur() {}, click() {}, scrollIntoView() {}, closest: () => null });
const quiet = { getItem: () => null, setItem() {}, removeItem() {} }, no = () => {}, talk = { people: [], talk: {}, on: false };
// Less than this ahead, a step is waited for here. The alarm stands behind it
const NEAR = 6000, RESCUE = 2500;
export class Self {
  // o: the quiz's object. ws: these controls, as one of its links
  constructor(o) {
    this.o = o; this.out = []; this.c = null; this.busy = null; this.more = false; this.timer = 0; this.until = 0; this.at = 0; this.gone = false; this.ready = false; this.early = [];
    this.ws = { readyState: 1, deserializeAttachment: () => ({ host: true, role: '*' }), serializeAttachment() {}, send: t => this.hear(t), close() {} };
  }
  async open() {
    const { quizControls, quizTogether, packs } = await load(), o = this.o, els = {}, el = i => els[i] ||= Object.assign(blank(), { lastElementChild: blank(), firstElementChild: blank() }), me = this;
    const link = this.link = { readyState: 1, send: t => this.say(JSON.parse(t)), close() {} }, whole = async () => { const m = await o.store.get(['quiz', 'rev', 'sync']); return structuredClone({ quiz: m.get('quiz'), rev: m.get('rev') || 1, sync: m.get('sync') || null, state: null, role: 'main', files: {}, masters: await o.names('') }); };
    const answer = (x, status = 200) => ({ ok: status < 400, status, json: async () => x });
    this.c = await quizControls({
      unseen: true, reading: () => this.until > Date.now() ? this.until : 0, again: () => this.again(), glance: at => this.glance(at), heard: team => o.lately(team ? { team } : { maker: true }),
      document: { getElementById: el, createElement: blank, addEventListener: no, querySelectorAll: () => [], querySelector: () => null, body: blank(), hidden: true, referrer: '', activeElement: null },
      location: { search: '?in=1', hash: '#AAAAA-aaaa-aaaa-aaaa', pathname: '/', href: 'https://quiz/', origin: '', reload: () => { this.gone = true; }, replace: no }, localStorage: quiet, sessionStorage: quiet, navigator: {}, history: { replaceState: no }, addEventListener: no, matchMedia: () => ({ matches: false, addEventListener: no }),
      setTimeout: (f, ms) => setTimeout(() => { if (!me.gone) try { f(); me.again(); } catch (e) { console.error(e); } }, ms), clearTimeout: t => clearTimeout(t), setInterval: no,
      BroadcastChannel: class { postMessage() {} }, ResizeObserver: class { observe() {} }, QuizLink: Object.assign(() => link, { fetch: async () => answer(await whole()) }),
      QuizCall: () => ({ state: talk, hear: no, up: no, talk: async () => {}, start: async () => {}, mic: no, cam: async () => {} }), QuizStill: () => ({ section: () => '', draw: no, shut: no }), quizKeeper: () => ({ hear: () => false, section: () => '', line: no, started: no, moved: no, page: no, open: no }), quizTogether,
      // The quiz as it is stored, what the controls add to it, and the questions a tie-break is chosen from
      fetch: async (u, x) => {
        if (/library-hownum/.test(u)) return answer(packs.hownum); if (x?.method !== 'PUT') return answer(await whole());
        const b = JSON.parse(x.body), r = await o.write('main', b.quiz, b.rev); return r.conflict ? answer({}, 409) : answer({ rev: r.rev, quiz: (await whole()).quiz });
      }
    });
    link.onopen?.({}); await this.hello; return this;
  }
  // What a control page would hear
  // Whatever comes before the first message has been read is heard after it
  hear(t, first) { if (this.gone) return; if (!this.ready && !first) return void this.early.push(t); try { this.link.onmessage({ data: typeof t === 'string' ? t : JSON.stringify(t) }); } catch (e) { console.error(e); } }
  say(m) { if ('key' in m) this.hello = this.o.hello('*').then(x => { this.hear(x.first, true); this.ready = true; for (const t of [...x.rest, ...this.early.splice(0)]) this.hear(t); }); else if (!this.gone) this.out.push(m); }
  // Something has changed that may bring the next step nearer
  again() { if (this.gone || !this.c) return; this.more = true; if (!this.busy) this.o.ctx.waitUntil(this.step()); }
  // Does what is due, stores it, and has the object woken for what comes next
  step() {
    return this.busy ||= (async () => {
      let at = Infinity;
      try { do { this.more = false; await this.o.seen(!(this.at > Date.now() + 50)); at = this.at = this.c.tick(); this.more = false; await this.done(); } while (this.more && !this.gone); }
      catch (e) { console.error(e); this.busy = null; if (this === this.o.self) await this.o.fell(); return; }
      this.busy = null; if (this === this.o.self) { this.o.falls = 0; await this.o.stepAt(at); }
    })();
  }
  wait(at) { clearTimeout(this.timer); this.timer = at < Infinity ? setTimeout(() => { if (!this.gone) this.o.ctx.waitUntil(this.step()); }, Math.max(0, at - Date.now()) + 5) : 0; }
  async done() {
    while (this.out.length) {
      const l = this.out.splice(0), ops = l.flatMap(m => m.ops || []), n = l.reduce((n, m) => m.n || n, 0), from = Object.assign({}, ...l.map(m => m.ops && m.from)), frame = l.filter(m => m.frame).at(-1)?.frame;
      if (ops.length) { await this.o.message(this.ws, { ops, from }); this.hear({ got: n }); }
      if (frame) await this.o.message(this.ws, { frame });
      for (const m of l) if (!m.ops && !m.frame) await this.o.message(this.ws, m);
    }
  }
  // A page reads this screen aloud, for about ms, or has finished
  reading(ms) { this.until = ms > 0 ? Date.now() + Math.min(ms, 45000) : 0; if (!this.until) this.steer('read'); }
  // Another look that nothing depends on, and that the alarm doesn't stand behind
  glance(at) { clearTimeout(this.look); this.look = at < Infinity ? setTimeout(() => this.again(), Math.max(0, at - Date.now()) + 5) : 0; }
  steer(k, ...v) { this.c.steer(k, ...v); this.again(); }
  close() { this.gone = true; clearTimeout(this.timer); clearTimeout(this.look); this.c?.close(); }
}
export { NEAR, RESCUE };
