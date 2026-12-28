// The purse, for whoever asks it something: one object for everybody. No answer is waited for longer than three seconds. Then it fails as 'late', and what was asked may still be done. whole: what only the owner asks for, which takes as long as it takes
export const purse_ = (env, whole) => {
  const p = env.PURSE.get(env.PURSE.idFromName('purse')); if (whole) return p;
  return new Proxy({}, { get: (_, k) => k === 'then' ? undefined : async (...a) => { let t; try { return await Promise.race([p[k](...a), new Promise((_, no) => { t = setTimeout(no, 3000, new Error('late')); })]); } finally { clearTimeout(t); } } });
};
