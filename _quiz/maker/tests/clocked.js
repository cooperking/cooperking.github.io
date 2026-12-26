// The service as it is, run on this machine with a clock that can be moved, so that days, weeks and New Year can be lived in an afternoon with the real pages.
// npx wrangler dev --config maker/tests/clocked.toml --port PORT, with the .dev.vars of the local copy beside clocked.toml or its values given with --var. Then POST /clock {"at": ms}, and move the clocks of the browsers to the same time.
// What is published is worker/, whose main file is worker.js: this file isn't part of it, and nothing there knows of a clock
import service, * as all from '../worker/worker.js';
const Real = Date, now = Real.now.bind(Real); let ahead = 0; const alarms = new Map();
class Moved extends Real { constructor(...a) { if (a.length) super(...a); else super(now() + ahead); } static now() { return now() + ahead; } }
globalThis.Date = Moved;
// An alarm is set for a time on the moved clock, and goes off when that clock gets there
const clocked = Base => class extends Base {
  constructor(ctx, env) { const s = ctx.storage, set = s.setAlarm.bind(s), real = t => set(Math.max(now() + 10, +t - ahead)); Object.defineProperty(s, 'setAlarm', { configurable: true, value: t => { alarms.set(s, { t: +t, real }); return real(t); } }); super(ctx, env); }
};
export const Quiz = clocked(all.Quiz), Desk = clocked(all.Desk), Purse = clocked(all.Purse), Room = clocked(all.Room);
export default {
  ...service,
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname !== '/clock') return service.fetch(req, env, ctx);
    if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) return new Response('', { status: 404 }); const say = o => Response.json(o, { headers: { 'access-control-allow-origin': '*' } });
    if (req.method === 'POST') { const { at } = await req.json(); if (!Number.isFinite(at)) return say({ error: 'at' }); ahead = at - now(); for (const { t, real } of alarms.values()) try { await real(t); } catch {} } return say({ now: Date.now(), at: new Date().toISOString() });
  }
};
