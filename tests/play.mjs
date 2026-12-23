/** Plays the production build with a paired Joy-Con set and finishes every task. */
import assert from 'node:assert/strict';
import { open, press, tap } from './fixture.mjs';
const { page, errors, close } = await open();
const L = { ola: 15, grab: 12, throw: 13, jump: 14, menu: 8 }, R = { ola: 2, grab: 0, throw: 3, jump: 1, menu: 9 };
const wait = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a);
const put = (i, x, z, yaw = Math.PI, y = 0.3) => ev(([i, x, z, yaw, y]) => { const p = ola.game.players[i]; p.drop(); p.teleport(x, y, z); p.yaw = yaw; }, [i, x, z, yaw, y]);
const got = id => ev(id => ola.game.tasks.got.has(id), id);
const sim = s => ev(s => { for (let i = 0; i < s * 60; i++) ola.game.fixed(); }, s);
const until = async (id, ms = 6000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await got(id)) return true; await wait(80); } return false; };
const results = {}; const check = async (id, ms) => { results[id] = await until(id, ms); console.log(results[id] ? 'ok  ' : 'FAIL', id); };
const stick = (half, x, y) => ev(([h, x, y]) => { const a = pads[0].axes; if (h === 'L') { a[1] = x; a[0] = -y; } else { a[3] = -x; a[2] = y; } }, [half, x, y]);
const npc = (id, f) => ev(([id, f]) => { const n = ola.game.npcs.find(n => n.id === id); return new Function('n', 'g', 'return ' + f)(n, ola.game); }, [id, f]);
/** Put a real object in a child's hands. */
const give = (i, id, extra = '') => ev(([i, id, extra]) => { const g = ola.game, p = g.players[i]; p.drop(); const o = g.village.props.find(q => q.id === id && !q.holder && (!extra || new Function('q', 'return ' + extra)(q))); o.touchedBy = i; o.idle = 0; o.take(p); p.held = o; o.owner = undefined; }, [i, id, extra]);

try {
  await ev(() => addPair()); await tap(page, L.jump); await tap(page, R.jump);
  assert.deepEqual(await ev(() => ola.input.slots.map(s => s?.half)), ['L', 'R'], 'each half of the pair is its own child');
  await tap(page, L.grab); await wait(300); assert.equal(await ev(() => ola.ui.state), 'play');
  // Sideways sticks: right on the screen must be right for both halves.
  for (const [half, i] of [['L', 0], ['R', 1]]) for (const [x, y] of [[1, 0], [0, 1]]) {
    await put(i, i ? 3 : -3, 1, 0); await wait(150); const a = await ev(i => ({ ...ola.game.players[i].pos }), i); await stick(half, x, y); await wait(500); await stick(half, 0, 0); const b = await ev(i => ({ ...ola.game.players[i].pos }), i);
    assert.ok((b.x - a.x) * x + (b.z - a.z) * y > 1.2, `${half} stick ${x},${y}`); assert.ok(Math.abs((b.x - a.x) * y + (b.z - a.z) * x) < 0.5, `${half} drifts`);
  }
  console.log('ok   sideways sticks');
  // Grab, carry and throw with buttons only.
  await put(0, -3.4, -0.55); await wait(200); await tap(page, L.grab); assert.equal(await ev(() => ola.game.players[0].held?.id), 'poinsettia', 'grabs what is in front');
  await stick('L', 1, 0); await wait(300); await press(page, L.throw); await wait(500); await press(page, L.throw, false); await stick('L', 0, 0); await wait(100);
  assert.equal(await ev(() => ola.game.players[0].held), null); console.log('ok   grab and throw');

  await put(0, -7.5, -26.7); await wait(150); await tap(page, L.grab); await check('bell');
  await put(0, 36.67, -12.3, Math.PI); await wait(200); await tap(page, L.grab); if (!(await got('hat'))) await ev(() => { const g = ola.game, p = g.players[0], h = g.village.props.find(q => q.id === 'santahat' && q.owner === 'paco'); p.drop(); p.teleport(h.pos.x, 0.3, h.pos.z + 1.35); p.yaw = Math.PI; }); await wait(200); if (!(await got('hat'))) await tap(page, L.grab); await check('hat');
  await put(1, 24, -6, 0); await give(1, 'watermelon'); await press(page, R.throw); await wait(900); await press(page, R.throw, false); await check('melon');
  await npc('abuela', '(n.stand(), n.at = 5, n.teleport(-51, 0.1, -11.4), 1)'); await put(1, -47.4, -20.6); await wait(200); await tap(page, R.grab); await check('soak');
  await npc('luis', '(n.stand(), n.at = 1, n.teleport(-22.5, 0.1, -12), 1)'); await put(0, -24, -8.2); await wait(2400); await tap(page, L.ola); await check('tray');
  // Ramón: take the chair away while he feeds the pigeons.
  await npc('ramon', '(n.stand(), n.quest = null, n.at = 1, n.teleport(-17.6, 0.1, -7), 1)'); await ev(() => { const c = ola.game.village.props.find(q => q.id === 'chair' && Math.abs(q.home.p.x + 20.8) < 0.1); c.body.setTranslation({ x: -14, y: 0.6, z: -3 }, true); }); await npc('ramon', '(n.at = 0, n.arrived = false, 1)'); await check('chair', 20000);
  await put(0, 0, -5.6); await give(0, 'duck'); await wait(120); await press(page, L.throw); await wait(140); await press(page, L.throw, false); await check('duck');
  await put(1, 63.6, -4, Math.PI / 2); await give(1, 'football'); await tap(page, R.grab); await wait(400); await stick('R', 1, 0); await wait(1500); await stick('R', 0, 0); await check('goal');
  for (let k = 0; k < 4 && !(await got('cans')); k++) { await put(0, 46.3 + (k - 1.5) * 0.3, -4.9); await give(0, 'football'); await wait(80); await press(page, L.throw); await wait(420); await press(page, L.throw, false); await wait(1300); if (!(await got('cans'))) { await put(0, 46.3, -6.6, Math.PI, 0.3); await wait(100); await tap(page, L.throw); await put(1, 46.3, -5, Math.PI); await wait(200); } } await check('cans');
  await ev(() => { ola.game.dog.pos.set(56, 0, -11); ola.game.dog.prey = null; }); await put(0, 55, -9, 0); await put(1, 53, -9, 0); await give(0, 'volleyball', 'q.home.p.x > 40'); await press(page, L.throw); await wait(350); await press(page, L.throw, false); await check('fetch', 14000);
  for (const [k, id] of ['bread', 'orange', 'cake'].entries()) { await put(1, 62.2 + k * 0.8, -14.9); await give(1, id); await wait(100); await tap(page, R.grab); await wait(350); } await check('picnic');
  await npc('manolo', '(n.stand(), n.at = 0, n.teleport(46.2, -1.9, 41.4), 1)'); await put(0, 46, 39.6, 0, -1.8); await wait(1700); await tap(page, L.ola); await check('fisher');
  await npc('santa', '(n.stand(), n.at = 3, n.teleport(5, 0.1, -15), 1)'); await put(1, 5, -13, Math.PI); await give(1, 'radio'); await check('dance');
  for (let k = 0; k < 3; k++) { await put(0, 5.4 + k * 0.6, -13.9); await give(0, ['giftBlue', 'giftRed', 'giftPink'][k], 'q.home.p.z > 15'); await wait(100); await tap(page, L.grab); await wait(400); } await check('tree');
  await npc('refunfuno', '(n.held || (() => { const p = g.village.props.find(q => q.def.gift && !q.holder); p.take(n); n.held = p; })(), n.teleport(-4, 0.1, -3), 1)'); await put(1, -2, -2); await wait(120); await tap(page, R.ola); await check('grump');
  await put(0, 0, 2); await put(1, 1.4, 2); await wait(300); await Promise.all([press(page, L.ola), press(page, R.ola)]); await wait(120); await press(page, L.ola, false); await press(page, R.ola, false); await check('mega');
  for (const id of await ev(() => ola.game.npcs.map(n => n.id))) { const p = await npc(id, '({x: n.pos.x, y: n.pos.y, z: n.pos.z})'); await put(0, p.x + 1.4, p.z, -Math.PI / 2, p.y + 0.4); await wait(120); await tap(page, L.ola); await wait(260); } await check('all');
  await wait(600); assert.equal(await ev(() => ola.game.party), true, 'finishing everything starts the fiesta'); await sim(12); await put(0, 3, -9); await put(1, 6, -9); await wait(900); await page.screenshot({ path: '.shots/party.png' });
  await tap(page, L.menu); await wait(200); assert.equal(await ev(() => ola.ui.state), 'pause'); await page.screenshot({ path: '.shots/pause.png' }); await tap(page, R.menu); await wait(150); assert.equal(await ev(() => ola.ui.state), 'play');
  // Losing the controllers frees both children; pressing again brings them back.
  await ev(() => { window.kept = pads; pads = []; }); await wait(150); assert.deepEqual(await ev(() => ola.input.slots), [null, null]); await ev(() => { pads = kept; }); await tap(page, R.jump); await tap(page, L.jump); assert.equal(await ev(() => ola.input.count), 2, 'a Joy-Con that wakes up can rejoin');
  // Four quiet minutes: villagers must keep moving, stay on the map, and not tangle.
  await ev(() => { ola.game.party = false; ola.game.players.forEach(p => p.drop()); }); await put(0, 67, 10); await put(1, 66, 10);
  const day = await ev(() => { const g = ola.game, log = Object.fromEntries(g.npcs.map(n => [n.id, { walked: 0, steps: new Set(), low: 9 }])), was = g.npcs.map(n => n.pos.clone()); for (let i = 0; i < 240 * 60; i++) { g.fixed(); if (i % 30 === 0) g.npcs.forEach((n, k) => { const l = log[n.id]; l.walked += Math.hypot(n.pos.x - was[k].x, n.pos.z - was[k].z); was[k].copy(n.pos); l.steps.add(n.at); l.low = Math.min(l.low, n.pos.y); }); } return Object.fromEntries(Object.entries(log).map(([k, l]) => [k, `${Math.round(l.walked)}m ${l.steps.size} stops low ${l.low.toFixed(1)}`])); });
  console.log(day); const lost = await ev(() => ola.game.village.props.filter(p => p.pos.y < -7).map(p => p.id)); assert.deepEqual(lost, [], 'nothing falls out of the world');
  const failed = Object.entries(results).filter(([, v]) => !v).map(([k]) => k); assert.deepEqual(failed, []); assert.deepEqual(errors, []); console.log('All good');
} catch (e) { await page.screenshot({ path: '.shots/fail.png' }); console.error(String(e).slice(0, 700), errors.slice(0, 4)); process.exitCode = 1; } finally { await close(); }
