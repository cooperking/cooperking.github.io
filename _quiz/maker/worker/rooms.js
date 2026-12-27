// Several screens of one quiz in one room. One of them plays the sound for all, the others are quiet, and one at most is the room's microphone.
// What a screen says of itself goes with it as 'rm': {i the room, s 1 when it plays the sound, m 1 when it is the microphone, t 1 for a television}. Nothing is stored but 'oneroom', the room of a quiz whose quizmaster has said that everybody is in one.
// o: the object of a quiz or a game, which has all(), who(w), patch(w,o) and calledBy(a), a person's name
import { ROOM } from './telly.js';
const id = () => [...crypto.getRandomValues(new Uint32Array(6))].map(x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
const each = o => o.all().map(w => [w, o.who(w)]), dev = a => a.pid || a.dev, send = (w, m) => { try { w.send(JSON.stringify(m)); } catch {} };
// Who is in on this device: anybody that has pressed Join
const inside = a => !a.host && !!(a.on || a.team || a.n || a.rtc);
// A room as each screen in it hears of it: s the screens that play the sound, m the microphone, on their places on the call, n how many others there are and w what some of them are called. all: everybody is in it
function view(o, l, i, all) {
  const in_ = l.map(([, a]) => a).filter(a => a.rm?.i === i), one = a => ({ id: dev(a), n: o.calledBy(a) || '', ...(a.rm.t ? { tv: 1 } : {}) }), m = in_.find(a => a.rm.m), home = in_.find(a => a.rm.t && a.home)?.home;
  // Controls that are on the call in the same house are the microphone, as nobody quietens a quizmaster
  const host = home && l.map(([, a]) => a).find(a => a.host && a.rtc && a.home === home);
  return { i, s: in_.filter(a => a.rm.s).map(one), ...(host ? { m: { id: dev(host), n: host.rtc.n || '', host: 1 } } : m ? { m: one(m) } : {}), on: [...in_, ...(host ? [host] : [])].filter(a => a.rtc).map(a => a.rtc.id).sort(), n: new Set(in_.filter(a => !a.rm.s).map(dev)).size, w: [...new Set(in_.filter(a => !a.rm.s).map(a => o.calledBy(a)).filter(Boolean))].slice(0, 6), ...(all === i ? { all: 1 } : {}) };
}
// The same without anybody's name, for a page on which Join hasn't been pressed
const nameless = v => ({ ...v, s: v.s.map(x => ({ ...x, n: '' })), ...(v.m ? { m: { ...v.m, n: '' } } : {}), w: [] }), knows = a => !!a.host || inside(a);
// Tells every room how it stands, when that has changed
export async function tell(o) {
  const l = each(o), all = await o.oneRoom(), was = o.roomsTold ||= new WeakMap(), views = new Map();
  for (const [w, a] of l) { const i = a.rm?.i; if (!i) continue; if (!views.has(i)) views.set(i, view(o, l, i, all)); const v = views.get(i), t = JSON.stringify({ room: { ...(knows(a) ? v : nameless(v)), me: dev(a) } }); if (was.get(w) !== t) { was.set(w, t); try { w.send(t); } catch {} } }
}
// What a screen that has just come hears of the rooms there are. near: a room at the same address, here: somebody at the same address who is in no room, tv: the one television there is anywhere else. mic: that room has a microphone, far: there are people on the call who aren't in it. Names are only for whoever has pressed Join
export async function first(o, ws) {
  const l = each(o).filter(([w]) => w !== ws), me = o.who(ws), all = await o.oneRoom(), rooms = [...new Set(l.map(([, a]) => a.rm?.i).filter(Boolean))], of = i => l.filter(([, a]) => a.rm?.i === i).map(([, a]) => a);
  const near = me.home && rooms.find(i => of(i).some(a => a.home === me.home && a.rm.s)), tvs = rooms.filter(i => of(i).some(a => a.rm.t)), here = !near && me.home && l.map(([, a]) => a).filter(a => inside(a) && !a.tv && !a.rm && a.home === me.home).sort((a, b) => a.at - b.at)[0];
  const i = all || near || (tvs.length === 1 ? tvs[0] : ''), s = i && of(i).find(a => a.rm.s); if (!i && !here) return null;
  const name = a => knows(me) && o.calledBy(a) || '';
  return { ...(all ? { all } : near ? { near } : i ? { tv: i } : {}), ...(s ? { by: s.rm.t ? '' : name(s), screen: s.rm.t ? 1 : 0 } : {}), ...(i && of(i).some(a => a.rm.m) ? { mic: 1 } : {}), ...(l.some(([, a]) => a.rtc && !a.rtc.tv && (i ? a.rm?.i !== i : a.home !== me.home)) ? { far: 1 } : {}), ...(!i && here ? { here: name(here) || 'somebody who’s playing' } : {}) };
}
// What a screen says. null: it is in no room. {i, s, t}: it is in that one. m 1: its microphone, taken from whoever had it, 'free': only when nobody has, 0: no longer. with: the first of the others at this address plays the sound. may: whether it can speak for everybody: {all: true or false}
export async function hear(o, ws, m, may) {
  const me = o.who(ws);
  if (m && 'all' in m) {
    if (!may) return; const was = await o.oneRoom(), l = each(o), i = m.all ? was || l.find(([, a]) => a.rm?.t)?.[1].rm.i || l.find(([, a]) => a.rm?.s)?.[1].rm.i || (ROOM.test(m.i) ? m.i : id()) : ''; if (i === was) return; await o.oneRoom(i);
    for (const [w] of l) send(w, { room: { said: i, ...(i ? {} : { was }) } }); return tell(o);
  }
  if (!m || !ROOM.test(m.i)) { o.patch(ws, { rm: undefined }); o.roomsTold?.delete(ws); return tell(o); }
  const l = each(o), others = l.filter(([w, a]) => w !== ws && a.rm?.i === m.i), had = others.some(([, a]) => a.rm.m && dev(a) !== dev(me)), s = !!m.s || !!me.rm?.s && me.rm.i === m.i && m.s === undefined, mic = m.m === undefined ? me.rm?.i === m.i && !!me.rm.m : m.m === 'free' ? !had : !!m.m;
  o.patch(ws, { rm: { i: m.i, ...(s ? { s: 1 } : {}), ...(mic ? { m: 1 } : {}), ...(m.t ? { t: 1 } : {}) } });
  // One microphone, and one screen with the sound. A television takes it from a phone
  if (mic) for (const [w, a] of others) if (a.rm.m && dev(a) !== dev(me)) o.patch(w, { rm: { ...a.rm, m: undefined } });
  if (s) for (const [w, a] of others) if (a.rm.s && !(a.rm.t && !m.t) && dev(a) !== dev(me)) o.patch(w, { rm: { ...a.rm, s: undefined } });
  if (m.with) { const x = l.filter(([w, a]) => w !== ws && inside(a) && !a.tv && !a.rm && a.home === me.home && dev(a) !== dev(me)).sort(([, a], [, b]) => a.at - b.at)[0]; if (x) o.patch(x[0], { rm: { i: m.i, s: 1 } }); }
  // Screens at the same address hear of a television that has just begun to play the sound there
  if (s && m.t && !(me.rm?.i === m.i && me.rm.s)) for (const [w, a] of l) if (w !== ws && !a.host && !a.tv && !a.rm && a.home && a.home === me.home) send(w, { room: { near: m.i } });
  return tell(o);
}
