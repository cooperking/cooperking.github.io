// Whether a message could be somebody's answer to a question: what is right, what is offered, what any team has said so far, or something close to one of them. It looks for wrong answers as well as right ones, so that a message that waits says nothing about which it is
const strings = (x, out = []) => { if (out.length > 120) return out; if (typeof x === 'string') { if (x.length < 80) out.push(x); } else if (x && typeof x === 'object') for (const k in x) if (!/^(id|k|fx|secret)$/.test(k)) strings(x[k], out); return out; };
const small = /^(a|an|the|i|it|is|its|in|on|at|of|to|and|or|you|he|she|we|they|me|my|no|yes|so|ok|oh|do|did|go|not|but|for|was|are|that|this|what|who|how|why|all|out|up|one|lol|ha|haha|hi|hello)$/;
export function answers_(QZ, t, q, said) {
  const { plain, close, enough, right } = QZ.typed, words = plain(t).split(' ').filter(Boolean), run = words.join(''); if (!words.length) return false;
  const say = v => { if (!q.y) return v; try { return String(QZ.kindOf(q).text?.(QZ.kindOf(q).ask?.(q), v) ?? ''); } catch { return ''; } }, best = q.y ? (() => { try { return QZ.kindOf(q).words(q) || ''; } catch { return ''; } })() : right(q);
  const l = new Set([...String(best).split(/ \/ |, |; |: /), ...String(q.a || '').split(' / '), ...(q.o || []), ...(q.y ? strings(q.x) : []), ...said.map(v => say(String(v).replace(/^\u25B8/, '')))].map(plain).filter(a => a && a.length < 80));
  // A letter on its own, or after "it's", stands for one of the choices
  if (q.o || ['odd', 'pics', 'several'].includes(q.y)) if (words.length < 5 && words.some((w, i) => /^[a-f]$/.test(w) && (words.length === 1 || i > 0))) return true;
  const spans = new Set(); for (let n = 1; n <= Math.min(8, words.length); n++) for (let i = 0; i + n <= words.length; i++) spans.add(words.slice(i, i + n).join(' '));
  for (const a of l) {
    if (small.test(a)) { if (words.length < 4 && spans.has(a)) return true; continue; }
    if (spans.has(a)) return true; const flat = a.replace(/ /g, ''); if (flat.length > 3 && run.includes(flat)) return true;
    // The word that tells it apart is enough: "clicker" for The clicker
    for (const w of a.split(' ')) if (w.length > 3 && !small.test(w) && !plain(q.t || '').split(' ').includes(w) && words.includes(w)) return true;
    if (flat.length > 3) for (const x of spans) if (Math.abs(x.length - a.length) < 4 && x[0] !== undefined && (close(x, a) || enough(x, a))) return true;
  }
  return false;
}
