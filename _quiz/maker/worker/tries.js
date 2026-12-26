// Sixteen words sorted four at a time, where each four is looked at when it's offered: for questions that have x.tries, how many wrong goes there are.
// What has been tried is {n wrong goes, g the groups found, m what links each of them, no the fours that were wrong}. It is kept for each team as 't:' and the team, by round and question, and for a player of a quiz that is played any time beside the answer
export const none = () => ({ n: 0, g: [], m: [], no: [] });
const key = l => [...l].sort().join('|');
// One go: null when it makes no sense, and otherwise {s what has been tried by now, ok, near}. The same four again cost nothing, and the last group is found with the third
export function go(QZ, q, s, four) {
  const k = QZ.kindOf(q), most = +q.x?.tries || 0; if (!most || !k?.four || !Array.isArray(four) || four.length !== 4 || new Set(four).size !== 4 || !four.every(t => typeof t === 'string' && t.length < 60)) return null;
  if (s.g.length > 3 || s.n >= most || s.no.includes(key(four)) || s.g.some(g => g.some(t => four.includes(t)))) return { s };
  const x = k.four(q, four), next = { n: s.n, g: [...s.g], m: [...s.m], no: [...s.no] }; if (!x) return null;
  if (x.right) { next.g.push(four); next.m.push(x.n); if (next.g.length === 3) { const [n, l] = k.rest(q, next.g); next.g.push(l); next.m.push(n); } } else { next.n++; next.no.push(key(four)); }
  return { s: next, ok: !!x.right, near: !!x.near };
}
// The answer that goes with what has been found
export const answerOf = s => s.g.length ? JSON.stringify(s.g) : '';
const NONE = '[]';
// A team's go in a live quiz, or a page that asks how far its team has got. o: the quiz's object
export async function trying(o, QZ, ws, me, m) {
  const s = o.store, r = String(m.r), q = m.q, id = r.replace(/^b-/, ''), x = (await s.get('quiz')).rounds.find(x => x.id === id), y = r === id ? x?.q?.[q] : x?.bonus; if (y?.y !== 'wall' || !y.x?.tries) return;
  const all = await s.get('t:' + me.team) || {}, k = r + '/' + q, was = all[k] || none(); if (!m.g) return ws.send(JSON.stringify({ tried: { r, q, s: was } }));
  if (!await o.takes(me, r, q, '', undefined)) return ws.send(JSON.stringify({ shut: { r, q } }));
  const x_ = go(QZ, y, was, m.g) || { s: was }; if (x_.s !== was) {
    await s.put('t:' + me.team, { ...all, [k]: x_.s }); const over = x_.s.g.length > 3 || x_.s.n >= +y.x.tries, t = answerOf(x_.s) || (over ? NONE : '');
    // The answer is finished when all four are found or the last wrong go has gone, with or without anything found
    if (x_.ok || over) { await o.answer(ws, me, { r, q, t, ...(over ? {} : { w: 1 }) }); if (over && !x_.ok) ws.send(JSON.stringify({ ans: { team: me.team, r, q, t } })); }
  }
  o.tell(w => !w.host && w.team === me.team, { tried: { r, q, s: x_.s, g: key(m.g), ...(x_.ok ? { ok: 1 } : {}), ...(x_.near ? { near: 1 } : {}) } });
}
// Whether a team that sorts four at a time has found what it says. A team that has tried nothing may answer all at once
export async function found(o, team, r, q, t) { const s = (await o.store.get('t:' + team))?.[r + '/' + q]; return !s || t === answerOf(s) || t === NONE && !s.g.length; }
