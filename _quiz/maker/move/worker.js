// griffquiz.com: what isn't one of the pages. The service's own addresses go to quiz-maker, sounds and clips are given in parts, and a file of a version that has gone is today's
const SERVICE = /^\/(api|live|link|m|kept|up)(\/|$)/;
const asset = (env, u, p) => env.ASSETS.fetch(new URL(p, u.origin));
// A part of a sound or a clip, as Safari asks for them. An asset is only ever given whole
async function part(req, env, u) {
  const r = await asset(env, u, u.pathname.replace(/^\/new\//, '/')); if (r.status !== 200) return r;
  const b = await r.arrayBuffer(), h = new Headers(r.headers); h.set('accept-ranges', 'bytes'); h.set('cache-control', 'public, max-age=86400');
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''); if (!m || !m[1] && !m[2]) { h.set('content-length', String(b.byteLength)); return new Response(req.method === 'HEAD' ? null : b, { headers: h }); }
  const from = m[1] ? +m[1] : Math.max(0, b.byteLength - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  if (from > to) { h.set('content-range', `bytes */${b.byteLength}`); return new Response(null, { status: 416, headers: h }); }
  h.set('content-range', `bytes ${from}-${to}/${b.byteLength}`); h.set('content-length', String(to - from + 1));
  return new Response(req.method === 'HEAD' ? null : b.slice(from, to + 1), { status: 206, headers: h });
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname; let m;
    if (SERVICE.test(p)) return env.QUIZ.fetch(req);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Not here', { status: 405 });
    if (/^\/(new\/)?[\w-]+\.mp[34]$/.test(p)) return part(req, env, u);
    // The pages of the new look have only what is different there. The rest is the one that everybody gets
    if ((m = /^\/new\/(?!v\/)(.+)$/.exec(p))) { const r = await asset(env, u, '/' + m[1]); if (r.ok) return r; }
    // Never kept, so that the next look finds the right one
    if ((m = /^\/(new\/)?v\/\w+\/([\w.-]+)$/.exec(p))) { let r = await asset(env, u, '/' + (m[1] || '') + m[2]); if (m[1] && !r.ok) r = await asset(env, u, '/' + m[2]); const h = new Headers(r.headers); h.set('cache-control', 'no-store'); h.delete('etag'); if (r.ok) return new Response(r.body, { headers: h }); }
    const r = await asset(env, u, '/404.html'); return new Response(r.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
  }
};
