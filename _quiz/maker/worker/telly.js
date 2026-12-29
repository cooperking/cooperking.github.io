// A television's first page, which waits to hear which quiz to show. It has five letters on it, none of them a vowel, so that no quiz's code is like them. Whoever is in front of it sends it a quiz from their phone.
// For each five letters there is an object, which has the television's link and stores nothing. The letters are good for as long as that page is open
const FROM = 'BCDFGHJKLMNPQRSTVWXZ';
export const LETTERS = /^[BCDFGHJKLMNPQRSTVWXZ]{5}$/, ROOM = /^[a-z0-9]{6}$/;
const five = () => [...crypto.getRandomValues(new Uint32Array(5))].map(x => FROM[x % FROM.length]).join(''), named = c => 'tv ' + c;
// What stands for an address where one would have to be kept: a sum of it, made with letters that are new each time, and those letters in front. Whoever has the address can tell whether it is the one, and two of them say nothing of each other
export const SUM = /^[a-z0-9]{16}\.[0-9a-f]{16}$/;
const LETTER = 'abcdefghijklmnopqrstuvwxyz0123456789', sum = async (ip, s = [...crypto.getRandomValues(new Uint32Array(16))].map(x => LETTER[x % 36]).join('')) => s + '.' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s + ip)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
export const isSum = async (t, ip) => SUM.test(t) && await sum(ip, t.slice(0, 16)) === t;
const here = ctx => ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.waits);
// In the object: a television comes, unless there is one with these letters. r: the room it is in, for whoever sends it something. home: the sum of its address, which goes to no page. The address itself doesn't come here
export function wait(ctx, u, home) {
  if (here(ctx).length) return new Response('taken', { status: 409 }); const [client, server] = Object.values(new WebSocketPair());
  ctx.acceptWebSocket(server); server.serializeAttachment({ waits: 1, r: u.searchParams.get('r') || '', h: SUM.test(home) ? home : '' }); server.send(JSON.stringify({ screen: u.searchParams.get('c') })); return new Response(null, { status: 101, webSocket: client });
}
// Who is waiting there, or nothing
export function waits(ctx) { const a = here(ctx)[0]?.deserializeAttachment(); return a ? { home: SUM.test(a.h) ? a.h : '' } : null; }
export function show(ctx, quiz, by) { const l = here(ctx); for (const w of l) w.send(JSON.stringify({ show: quiz, by })); return l.length ? { ok: true, room: l[0].deserializeAttachment().r } : null; }
// In the Worker: the two requests about it. shut: refuses a link in words that a page can read
export async function telly(req, env, u, { json, ip, often, shut }) {
  const at = c => env.ROOM.get(env.ROOM.idFromName(named(c)));
  if (u.pathname === '/live/screen' && /^websocket$/i.test(req.headers.get('Upgrade') || '')) {
    if (often('screen ' + ip, 20)) return shut('503 busy'); const r = u.searchParams.get('r') || '', was = u.searchParams.get('c') || '', home = await sum(ip);
    // The letters it had before a gap come first
    for (let n = LETTERS.test(was) ? -1 : 0; n < 4; n++) { const c = n < 0 ? was : five(), o = await at(c).fetch(`https://room/tv?c=${c}&r=${ROOM.test(r) ? r : ''}`, { headers: { Upgrade: 'websocket', 'x-home': home } }); if (o.status === 101) return o; }
    return shut('503 busy');
  }
  if (u.pathname !== '/api/screen') return; if (req.method !== 'POST') return json({ error: 'path' }, 404); const t = await req.text(); if (t.length > 300) return json({ error: 'size' }, 413);
  const b = JSON.parse(t), code = String(b?.code || '').toUpperCase(), quiz = String(b?.quiz || '').toUpperCase(); if (!LETTERS.test(code) || !/^[A-Z]{5}$/.test(quiz)) return json({ no: 'code' });
  if (often('show ' + ip, 12)) return json({ no: 'wait' }, 429);
  // The quiz hears first which address sends it to a television, and what stands for the television's, so that it knows it when it comes. It has a second for that, and the answer is the same whatever becomes of it. A room of the version before isn't asked: its television waits for a yes
  const there = await at(code).waits().catch(() => ({})); if (!there) return json({ no: 'code' });
  if (there.home) { let late; try { await Promise.race([env.QUIZ.get(env.QUIZ.idFromName(quiz)).sentTo(ip, there.home), new Promise(r => { late = setTimeout(r, 1000); })]); } catch {} clearTimeout(late); }
  const o = await at(code).show(quiz, [...String(b.by || '').replace(/[\u0000-\u001f<>]/g, '')].slice(0, 30).join('').trim()); if (!o) return json({ no: 'code' });
  return json({ ok: true, room: o.room });
}
