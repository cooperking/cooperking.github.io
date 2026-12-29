// Sends an email from hello@griffquiz.com through Cloudflare's Email Sending (EMAIL in wrangler.toml), and gives {ok: whether it went, full: none can go now, because there have been too many}. own: it goes to the owner
// Every other one is counted by the Desk before it goes (goes()), and none goes when there have been as many as there may be in a month. The Desk hears whether they get through (went()), and since when they don't
const FROM = 'hello@griffquiz.com', NAME = 'Griffquiz';
// What Cloudflare gives when it won't take one. ONE: this address is on its list of those that get none. MAYBE: it can be this address, or every one. MANY: there have been a lot. Everything else, and no answer in twenty seconds, stops every email
const ONE = 'E_RECIPIENT_SUPPRESSED', MAYBE = new Set(['E_DELIVERY_FAILED', 'E_VALIDATION_ERROR']), DAY = 'E_DAILY_LIMIT_EXCEEDED', MANY = new Set([DAY, 'E_RATE_LIMIT_EXCEEDED']);
export async function mail(env, to, subject, text, own) {
  const desk = env.DESK.get(env.DESK.idFromName('desk'));
  // A Desk of the version before can't count one, for the minutes in which there still is one
  if (!own) try { if (!await desk.goes()) return { ok: false, full: true }; } catch (e) { if (!/does not implement/.test(e?.message)) return { ok: false }; }
  let why = '', late; try { await Promise.race([env.EMAIL.send({ to, from: { email: FROM, name: NAME }, replyTo: FROM, subject, text }), new Promise((_, no) => { late = setTimeout(no, 20000, { code: 'late' }); })]); } catch (e) { why = e?.code || 'unknown'; console.error('An email didn’t go:', why); } finally { clearTimeout(late); }
  if (!why || !MANY.has(why) && (own || why !== ONE)) await desk.went(!why, !own && MAYBE.has(why) ? to : '').catch(() => {}); return { ok: !why, full: why === DAY };
}
