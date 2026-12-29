// The service as it is, run on this machine with a clock that can be moved, so that days, weeks and New Year can be lived in an afternoon with the real pages.
// npx wrangler dev --config maker/tests/clocked.toml --port PORT, with the .dev.vars of the local copy beside clocked.toml or its values given with --var. Its emails go where mailbox.js says. Then POST /clock {"at": ms}, and move the clocks of the browsers to the same time.
// What is published is worker/, whose main file is worker.js: this file isn't part of it, and nothing there knows of a clock
import service, * as all from '../worker/worker.js';
import { mailbox } from './mailbox.js';
const Real = Date, now = Real.now.bind(Real); let ahead = 0;
class Moved extends Real { constructor(...a) { if (a.length) super(...a); else super(now() + ahead); } static now() { return now() + ahead; } }
globalThis.Date = Moved;
// An alarm is set for a time on the moved clock, and goes off when that clock gets there. due: what every object has set, by its place and id, so that one that is asleep is woken for it too. An alarm from before this service ran is known once its object has been asked for anything
const due = new Map(), clocked = (Base, place) => class extends Base {
  constructor(ctx, env) {
    const s = ctx.storage, id = `${place}/${ctx.id}`, set = s.setAlarm.bind(s), get = s.getAlarm.bind(s), real = t => set(Math.max(now() + 10, +t - ahead));
    Object.defineProperty(s, 'setAlarm', { configurable: true, value: t => { due.set(id, +t); return real(t); } }); Object.defineProperty(s, 'getAlarm', { configurable: true, value: async () => { const t = await get(); return t === null ? t : due.get(id) ?? t; } });
    ctx.blockConcurrencyWhile(async () => { const t = await get(); if (t !== null && !due.has(id)) due.set(id, t); }); super(ctx, mailbox(env));
    this.moved_ = async () => { if (await get() !== null) await real(due.get(id)); else due.delete(id); };
  }
  async moved() { await this.moved_(); }
};
export const Quiz = clocked(all.Quiz, 'QUIZ'), Desk = clocked(all.Desk, 'DESK'), Purse = clocked(all.Purse, 'PURSE'), Room = clocked(all.Room, 'ROOM');
export default {
  ...service,
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname !== '/clock') return service.fetch(req, mailbox(env), ctx);
    if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return new Response('', { status: 404 }); const say = o => Response.json(o, { headers: { 'access-control-allow-origin': '*' } });
    if (req.method === 'POST') { const { at } = await req.json(); if (!Number.isFinite(at)) return say({ error: 'at' }); ahead = at - now(); for (const k of [...due.keys()]) try { const [place, id] = k.split('/'); await env[place].get(env[place].idFromString(id)).moved(); } catch (e) { console.error(e); } } return say({ now: Date.now(), at: new Date().toISOString() });
  }
};
