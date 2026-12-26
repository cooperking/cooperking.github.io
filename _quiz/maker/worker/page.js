// The parts of a page that the kinds of question, the screens and the controls use when their files load, for running them in the service
globalThis.window ??= globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { addEventListener() {}, getElementById: () => null, documentElement: {}, body: {} };
globalThis.QZ = {
  esc: t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), API: '', effects: {}, fx() {}, src: () => '',
  media: q => q && q.m && ['pic', 'sound', 'video', 'film'].includes(q.m.k) ? q.m : null
};
