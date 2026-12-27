// Who may be on the call, and who hears people's names: node maker/tests/oncall.mjs [part of a name]. One quiz's object with storage and screens that are only here, and a clock that is moved by hand. It needs no server
import './cloudflare.mjs';
import fs from 'node:fs';
let T = Date.UTC(2026, 11, 31, 20), bad = 0; Date.now = () => T; const nap = ms => new Promise(r => setTimeout(r, ms));
const same = (a, b, t) => { const v = JSON.stringify(a) === JSON.stringify(b); console.log(v ? 'ok ' : 'NO ', t, v ? '' : `${JSON.stringify(a)} and not ${JSON.stringify(b)}`); if (!v) bad++; };
globalThis.WebSocketRequestResponsePair ||= class {};
const { Quiz } = await import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(new URL('../worker/worker.js', import.meta.url), 'utf8').replace(/'\.\/([\w-]+)\.js'/g, (m, n) => `'${new URL(`../worker/${n}.js`, import.meta.url)}'`)).toString('base64'));
const HOMES = { gran: '1.1.1.1', mari: '2.2.2.2', ivy: '3.3.3.3', stranger: '9.9.9.9', nobody: '8.8.8.8' };
async function world(change = {}) {
  const map = new Map(), socks = [], storage = { async get(k) { return Array.isArray(k) ? new Map(k.filter(x => map.has(x)).map(x => [x, structuredClone(map.get(x))])) : structuredClone(map.get(k)); }, async put(k, v) { for (const [x, y] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) map.set(x, structuredClone(y)); }, async delete(k) { for (const x of [k].flat()) map.delete(x); }, async list({ prefix }) { return new Map([...map].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k, structuredClone(v)])); }, async getAlarm() { return null; }, async setAlarm() {}, async deleteAlarm() {}, async deleteAll() { map.clear(); } };
  const make = () => { const q = new Quiz({ storage, getWebSockets: () => socks, acceptWebSocket: w => socks.push(w), setWebSocketAutoResponse() {}, getWebSocketAutoResponseTimestamp: () => null, waitUntil() {} }, { REALTIME_APP_ID: 'a', REALTIME_APP_SECRET: 'b' }); q.allowed = async () => ''; return q; }, w = { q: make(), map };
  w.key = await w.q.create({ title: 'New Year', me: 'Ivy', theme: 'party', cams: true, answers: 'phones', rounds: [{ id: 'rnd00001', name: 'One', q: [{ t: 'Q', a: 'A', p: 1 }] }], ...change });
  // The object is put away and made again from what it stored
  w.again = () => { w.q = make(); };
  // A screen in one of the homes. v: whether its page says who it is by itself
  w.screen = async (home, v = 1) => {
    let att = null, n = 0; const s = { readyState: 1, got: [], send(t) { s.got.push(JSON.parse(t)); }, close() { s.readyState = 3; }, serializeAttachment(x) { const t = JSON.stringify(x); if (t.length > 2048) throw new Error('too big'); att = JSON.parse(t); }, deserializeAttachment: () => structuredClone(att) };
    const u = new URL('https://x.example/live/BABAB' + (v ? '?v=1' : '')); await w.q.arrive(s, new Request(u, { headers: { 'x-home': HOMES[home], 'x-link': 'l' } }), u, false);
    s.say = async m => { await w.q.message(s, m); await nap(0); }; s.on = tv => s.say({ in: { place: s.got[0].place, on: 1, ...(tv ? { tv: 1 } : {}) } }); s.join = async (o = {}) => { await s.say({ rtc: { op: 'join', n: ++n, ...o } }); return s.got.findLast(m => m.rtc?.re === n).rtc; };
    s.tv = o => s.join({ name: 'TV', tv: true, ...o }); s.find = k => s.got.filter(m => k in m).at(-1)?.[k]; return s;
  };
  w.host = async (home = 'ivy') => { const s = await w.screen(home, 0); await s.say({ key: w.key }); return s; };
  w.person = async (home, n, team) => { const s = await w.screen(home); await s.say({ name: n }); await s.on(); if (team) await s.say({ join: { n: team } }); return s; };
  return w;
}
const asks = s => s.find('door')?.asks.map(x => x.n);
const TESTS = {
  async 'a page is only ever given its own place'() {
    const places = s => s.got.map(m => m.place).filter(Boolean), wait = () => nap(450);
    for (const how of ['answers aloud, in her team', 'on phones, in her team', 'put in a team while she was away']) {
      const w = await world(how[0] === 'a' ? { answers: 'aloud' } : how[0] === 'p' ? { sides: 'mix' } : {}), h = await w.host(), mari = await w.person('mari', 'Mari', how[0] === 'p' ? undefined : 'The Hills'); await w.person('gran', 'Gran'); await h.say({ ops: [[['pos'], 'rrnd00001'], [['on'], T]] }); await wait(); const hers = places(mari).at(-1); mari.close(); await w.q.bye(mari); await wait(); if (how[0] === 'p') { await h.say({ sides: [{ n: 'The Hills', who: [hers.split('.')[0]] }] }); await wait(); }
      const eve = await w.screen('stranger'); await eve.on(); const own = eve.got[0].place; if (how[0] !== 'p') await eve.say({ join: { n: 'The Hills' } }); await eve.say({ name: 'Mari' }); await wait(); for (const place of ['abcdefgh.0123456789abcdef', 'x', own.split('.')[0] + '.0123456789abcdef']) await eve.say({ in: { place, on: 1 } }); await h.say({ door: { lock: true } }); await h.say({ door: { lock: false } }); await wait(); same([places(eve).length > 1, [...new Set(places(eve))]], [true, [own]], `${how}: with her name and a place that was made up`);
      const old = await w.screen('stranger', 0); await old.say({ name: 'Mari' }); await wait(); await h.say({ door: { lock: true } }); await h.say({ door: { lock: false } }); await wait(); same([...new Set(places(old))].includes(hers), false, 'nor by a page that doesn’t say who it is'); const back = await w.screen('mari'); await back.say({ in: { place: hers, on: 1 } }); await back.say({ name: 'Mari' }); await wait(); same(places(back).length, 1, 'and she is known by hers');
    }
  },
  async 'a page that has only been opened'() {
    const w = await world(), h = await w.host(), mari = await w.person('mari', 'Mari', 'The Hills'); await mari.say({ chat: { t: 'Hello Gran', to: 'all' } }); same((await mari.join({ name: 'Mari' })).ok, true, 'somebody who has joined is on the call');
    const x = await w.screen('stranger'); same([(await x.join()).error, (await x.tv()).error, (await x.join({ name: 'Mari' })).error], ['name', 'name', 'name'], 'it is refused, whatever it calls itself'); await mari.say({ chat: { t: 'Are you there', to: 'all' } }); await mari.say({ react: 1 }); await mari.say({ wave: 'Ivy' }); await mari.say({ chat: { t: 'Me again', to: 'all' } }); await w.person('gran', 'Gran'); await nap(500);
    same(x.got.filter(m => 'people' in m).length, 0, 'it is sent no list of people, not even an empty one: a page takes the first it gets for those who were here before'); same([/Mari|Hello|there|Gran/.test(JSON.stringify(x.got.map(({ teams, ...m }) => m))), x.got.some(m => m.rtc?.people)], [false, false], 'and hears no name, no message and nothing of the call'); same(h.find('people').map(p => p.n).sort(), ['Gran', 'Mari'], 'while the controls do');
    await x.on(); same([(await x.join()).error, (await x.tv()).error], ['name', 'name'], 'nor is one that has pressed Join without a name or a team'); await x.say({ name: 'Bob' }); same((await x.join({ name: 'Bob' })).ok, true, 'with a name it is on the call'); await nap(500); same(mari.find('people').some(p => p.n === 'Bob'), true, 'and everybody sees who it is');
    const late = await w.person('gran', 'Huw'); await nap(500); same(late.got.find(m => 'people' in m).people.map(p => p.n).sort(), ['Bob', 'Gran', 'Huw', 'Mari'], 'the first list that somebody gets who joins has everybody in it'); same([late.find('people').map(p => p.n).sort(), late.find('chats').map(c => c.t)], [['Bob', 'Gran', 'Huw', 'Mari'], ['Hello Gran', 'Are you there', 'Me again']], 'somebody who joins hears who is here and what was said');
  },
  async 'the live link of a television on the call drops'() {
    const w = await world(), h = await w.host(), tv = await w.screen('gran'); await tv.on(true); await tv.tv(); T += 21000; await tv.tv(); await h.say({ door: { let: h.find('door').asks[0].id } }); const j = await tv.tv(); same(j.ok, true, 'the quizmaster let it in');
    tv.close(); await w.q.bye(tv); const t2 = await w.screen('gran'); await t2.say({ in: { place: tv.got[0].place, on: 1, tv: 1 } }); await w.person('gran', 'Gran'); await nap(500); same(t2.got.some(m => m.rtc?.moved), false, 'it isn’t told to take another place, which would end the connections it still has'); same((await t2.tv({ token: j.token })).id, j.id, 'and has its own again');
  },
  async 'a television with somebody in the same room, and after they have gone'() {
    const w = await world(); await w.host(); const tv = await w.screen('gran'); await tv.on(true); same((await tv.tv()).error, 'name', 'before anybody has joined at that home it waits'); await w.person('stranger', 'Bob'); same((await tv.tv()).error, 'name', 'somebody in another home makes no difference'); same(tv.got.some(m => m.rtc?.moved), false, 'and isn’t told to ask'); const gran = await w.person('gran', 'Gran'); await nap(500); same(tv.got.filter(m => m.rtc?.moved).length, 1, 'once Gran has joined on her phone it is told at once to ask again'); const j = await tv.tv(); same(j.ok, true, 'and is on the call'); await gran.say({ name: 'Granny' }); await nap(500); same(tv.got.filter(m => m.rtc?.moved).length, 1, 'after that it isn’t told any more');
    gran.close(); await w.q.bye(gran); w.again(); const t2 = await w.screen('gran'); await t2.on(true); same([(await t2.tv({ token: j.token })).id, (await (await w.screen('nobody')).tv({ token: 'a'.repeat(24) })).error], [j.id, 'name'], 'her phone goes, the television starts again: it keeps its place, and a place that was made up is none');
  },
  async 'a television alone, and the quizmaster'() {
    const w = await world(), h = await w.host(), tv = await w.screen('gran'); await tv.on(true); await tv.tv(); T += 5000; await tv.tv(); same(asks(h) || [], [], 'nobody is asked at once'); T += 20000; await tv.tv(); same(asks(h), ['A television'], 'after twenty seconds the quizmaster is'); const id = h.find('door').asks[0].id;
    const h2 = await w.host('ivy'); same(asks(h2), ['A television'], 'and controls that are opened later show it too'); await h.say({ door: { let: id } }); same([asks(h), tv.got.filter(m => m.rtc?.moved).length, (await tv.tv()).ok], [[], 1, true], 'one yes: it is told to ask at once, and is on the call');
    const two = await w.screen('stranger'); await two.on(true); await two.tv(); T += 21000; await two.tv(); await h.say({ door: { no: h.find('door').asks[0].id } }); T += 60000; same([(await two.tv()).error, asks(h)], ['name', []], 'after a no it isn’t, and doesn’t ask again');
    const nan = await w.screen('mari'); await nan.on(); await nan.join(); T += 21000; await nan.join(); same(asks(h), ['Somebody without a name'], 'somebody who only watches, without a name, is asked about too'); await w.person('mari', 'Mari'); same([(await nan.join()).ok, asks(h)], [true, []], 'until somebody there has one');
    const tv3 = await w.screen('gran'); await tv3.say({ join: { n: 'The Hills' } }); await tv3.on(true); same((await tv3.tv()).ok, true, 'a television with a team that plays on it');
  },
  async 'a quiz that runs itself: whoever made it is asked on the page they play on'() {
    const w = await world(), ivy = await w.person('ivy', 'Ivy', 'The Hills'), mari = await w.person('mari', 'Mari'); await ivy.say({ as: w.key }); const tv = await w.screen('gran'), t2 = await w.screen('nobody'); for (const x of [tv, t2]) { await x.on(true); await x.tv(); } T += 21000; await tv.tv(); await t2.tv();
    const l = ivy.find('newcomers').l; same([l.length, l.every(x => x.tv === 1 && x.id)], [2, true], 'her page is asked about both televisions'); same([mari.find('newcomers'), ivy.find('asks')], [undefined, 2], 'and nobody else’s'); for (const x of [mari, tv]) await x.say({ newcomers: { yes: l.map(x => x.id) } }); same((await tv.tv()).error, 'name', 'an answer from anybody else does nothing');
    await ivy.say({ newcomers: { no: [l[1].id] } }); same(ivy.find('newcomers').l.map(x => x.id), [l[0].id], 'a no takes one of them away'); await ivy.say({ newcomers: { yes: true } }); await ivy.say({ newcomers: { yes: [l[1].id, 'nobody', 7] } }); same([(await tv.tv()).error, (await t2.tv()).error], ['name', 'name'], 'a yes without ids, or for one that isn’t waiting any more, does nothing'); await ivy.say({ newcomers: { yes: [l[0].id] } }); same([(await tv.tv()).ok, (await t2.tv()).error, ivy.find('newcomers').l], [true, 'name', []], 'a yes lets in the one that was shown, and the question goes');
    const h = await w.host(), t3 = await w.screen('nobody'); await t3.on(true); await t3.tv(); T += 21000; await t3.tv(); same([asks(h), h.find('newcomers').l.length], [['A television'], 1], 'controls that are open are asked as well'); await h.say({ newcomers: { yes: [h.find('newcomers').l[0].id] } }); same((await t3.tv()).ok, true, 'and can answer');
  },
  async 'a television that a quiz was sent to from another connection'() {
    const w = await world(); await w.host(); await w.person('mari', 'Mari'); const tv = await w.screen('gran'); await tv.on(true); same((await tv.tv()).error, 'name', 'not before'); await w.q.sentTo(HOMES.stranger, HOMES.gran); same((await tv.tv()).error, 'name', 'nor when whoever sent it hasn’t joined'); await w.q.sentTo(HOMES.mari, HOMES.gran); same([tv.got.some(m => m.rtc?.moved), (await tv.tv()).ok], [true, true], 'sent by somebody who has: it is told to ask at once'); const t2 = await w.screen('stranger'); await t2.on(true); same((await t2.tv()).error, 'name', 'and that one only');
  },
  async 'pages from before, and a quizmaster who plays'() {
    const w = await world(); await w.host(); const old = await w.screen('gran', 0); same(Array.isArray(old.find('people')), true, 'a page that doesn’t say who it is hears who is here as it did'); same((await old.join({ name: 'Gran' })).error, 'name', 'without a name it waits'); await old.say({ name: 'Gran' }); same((await old.join({ name: 'Gran' })).ok, true, 'with one it is on the call'); const me = await w.screen('ivy'); await me.say({ as: w.key }); same((await me.join({ name: 'Ivy' })).ok, true, 'and so is whoever runs the quiz on their own phone');
  }
};
for (const [n, f] of Object.entries(TESTS)) if (n.includes(process.argv[2] || '')) { console.log('--', n); try { await f(); } catch (e) { same(String(e.stack || e).slice(0, 700), '', 'it stopped'); } }
console.log(bad ? `FAILED: ${bad}` : 'All passed'); process.exit(bad ? 1 : 0);
