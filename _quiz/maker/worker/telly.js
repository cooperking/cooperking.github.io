// A television's first page, which waits to hear which quiz to show. It has five letters on it, none of them a vowel, so that no quiz's code is like them. Whoever is in front of it sends it a quiz from their phone.
// For each five letters there is an object, which has the television's link and stores nothing. The letters are good for as long as that page is open
const FROM = 'BCDFGHJKLMNPQRSTVWXZ';
export const LETTERS = /^[BCDFGHJKLMNPQRSTVWXZ]{5}$/, ROOM = /^[a-z0-9]{6}$/;
const five = () => [...crypto.getRandomValues(new Uint32Array(5))].map(x => FROM[x % FROM.length]).join(''), named = c => 'tv ' + c;
const here = ctx => ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.waits);
// In the object: a television comes, unless there is one with these letters. r: the room it is in, for whoever sends it something. home: its address, which goes to no page
export function wait(ctx, u, home) {
  if (here(ctx).length) return new Response('taken', { status: 409 }); const [client, server] = Object.values(new WebSocketPair());
  ctx.acceptWebSocket(server); server.serializeAttachment({ waits: 1, r: u.searchParams.get('r') || '', h: home || '' }); server.send(JSON.stringify({ screen: u.searchParams.get('c') })); return new Response(null, { status: 101, webSocket: client });
}
export function show(ctx, quiz, by) { const l = here(ctx); for (const w of l) w.send(JSON.stringify({ show: quiz, by })); if (!l.length) return null; const a = l[0].deserializeAttachment(); return { ok: true, room: a.r, home: a.h }; }
// In the Worker: the two requests about it. shut: refuses a link in words that a page can read
export async function telly(req, env, u, { json, ip, often, shut }) {
  const at = c => env.ROOM.get(env.ROOM.idFromName(named(c)));
  if (u.pathname === '/live/screen' && /^websocket$/i.test(req.headers.get('Upgrade') || '')) {
    if (often('screen ' + ip, 20)) return shut('503 busy'); const r = u.searchParams.get('r') || '', was = u.searchParams.get('c') || '';
    // The letters it had before a gap come first
    for (let n = LETTERS.test(was) ? -1 : 0; n < 4; n++) { const c = n < 0 ? was : five(), o = await at(c).fetch(`https://room/tv?c=${c}&r=${ROOM.test(r) ? r : ''}`, { headers: { Upgrade: 'websocket', 'x-home': ip } }); if (o.status === 101) return o; }
    return shut('503 busy');
  }
  if (u.pathname !== '/api/screen') return; if (req.method !== 'POST') return json({ error: 'path' }, 404); const t = await req.text(); if (t.length > 300) return json({ error: 'size' }, 413);
  const b = JSON.parse(t), code = String(b?.code || '').toUpperCase(), quiz = String(b?.quiz || '').toUpperCase(); if (!LETTERS.test(code) || !/^[A-Z]{5}$/.test(quiz)) return json({ no: 'code' });
  if (often('show ' + ip, 12)) return json({ no: 'wait' }, 429); const o = await at(code).show(quiz, [...String(b.by || '').replace(/[\u0000-\u001f<>]/g, '')].slice(0, 30).join('').trim()); if (!o) return json({ no: 'code' });
  // The quiz hears which address has sent it to a television, and at which address that is. The answer is the same whatever becomes of it
  if (o.home) try { await env.QUIZ.get(env.QUIZ.idFromName(quiz)).sentTo(ip, o.home); } catch {}
  return json({ ok: true, room: o.room });
}
