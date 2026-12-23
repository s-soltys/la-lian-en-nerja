/** Plays the production build with a paired Joy-Con set and finishes every task. */
import assert from 'node:assert/strict';
import { open, press, tap } from './fixture.mjs';
const { page, errors, close } = await open();
const L = { ola: 15, grab: 12, throw: 13, jump: 14, menu: 8 }, R = { ola: 2, grab: 0, throw: 3, jump: 1, menu: 9 };
const wait = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a);
const put = (i, x, z, yaw = Math.PI, up = 0.15) => ev(([i, x, z, yaw, up]) => { const g = ola.game, p = g.players[i], q = g.players[1 - i]; p.hop(); p.drop(); p.busyAt = g.time; const y = ola.floorAt(x, z) + up; p.teleport(x, y, z); p.yaw = yaw; if (q.active && q.dist(x, z) > 8) { q.hop(); q.drop(); q.teleport(x + 2.2, ola.floorAt(x + 2.2, z + 1.6) + 0.15, z + 1.6); } }, [i, x, z, yaw, up]);
const got = id => ev(id => ola.game.tasks.got.has(id), id);
const sim = s => ev(s => { for (let i = 0; i < s * 60; i++) ola.game.fixed(); }, s);
const until = async (id, ms = 6000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await got(id)) return true; await wait(80); } return false; };
const results = {}; const check = async (id, ms) => { results[id] = await until(id, ms); console.log(results[id] ? 'ok  ' : 'FAIL', id); if (!results[id]) { console.log(JSON.stringify(await ev(() => ola.game.players.map(p => ({ at: [p.pos.x, p.pos.y, p.pos.z].map(v => +v.toFixed(2)), target: p.target?.id, use: p.use && [p.use.x, p.use.z], held: p.held?.id, hat: p.hat?.id, ride: !!p.ride }))))); await page.screenshot({ path: `.shots/fail_${id}.png` }); } };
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
    await put(i, i ? 60 : 63, -10.5, 0); await wait(150); const a = await ev(i => ({ ...ola.game.players[i].pos }), i); await stick(half, x, y); await wait(400); await stick(half, 0, 0); const b = await ev(i => ({ ...ola.game.players[i].pos }), i);
    assert.ok((b.x - a.x) * x + (b.z - a.z) * y > 1, `${half} stick ${x},${y}`); assert.ok(Math.abs((b.x - a.x) * y + (b.z - a.z) * x) < 0.5, `${half} drifts`);
  }
  console.log('ok   sideways sticks');
  // The children cannot lose each other: pulling apart stops, and somebody left far behind pops back.
  await put(0, 62, -12); await put(1, 64, -12); await stick('L', -1, 0); await stick('R', 1, 0); await wait(3500); await stick('L', 0, 0); await stick('R', 0, 0); let gap = await ev(() => ola.game.players[0].dist(ola.game.players[1].pos.x, ola.game.players[1].pos.z)); assert.ok(gap < 14.5, `stay together (${gap})`);
  await ev(() => ola.game.players[1].teleport(20, 3, -29)); await wait(1200); gap = await ev(() => ola.game.players[0].dist(ola.game.players[1].pos.x, ola.game.players[1].pos.z)); assert.ok(gap < 4, `comes back (${gap})`); console.log('ok   stay together');
  // Grab, carry and throw with buttons only.
  await put(0, 36.3, -45.1); await wait(200); await tap(page, L.grab); assert.equal(await ev(() => ola.game.players[0].held?.id), 'poinsettia', 'grabs what is in front');
  await stick('L', 1, 0); await wait(300); await press(page, L.throw); await wait(500); await press(page, L.throw, false); await stick('L', 0, 0); await wait(100);
  assert.equal(await ev(() => ola.game.players[0].held), null); console.log('ok   grab and throw');

  // Calle Huertos.
  for (const k of [0, 1, 2]) { const d = await ev(k => ola.game.village.doors[k], k); await put(0, d.x, d.z + 0.75); await wait(200); await tap(page, L.grab); await wait(400); } await check('ring');
  await npc('abuela', '(n.stand(), n.at = 5, n.teleport(-8.6, 3.1, -54.4), 1)'); await put(1, -5.6, -49.1); await wait(200); await tap(page, R.grab); await check('soak');
  // Car park and market.
  await put(0, 10.4, -12.4); await wait(150); await ev(() => { const g = ola.game, p = g.players[0], h = g.village.props.find(q => q.id === 'pirate' && q.owner); p.drop(); h.body.setTranslation({ x: 10.4, y: 1.8, z: -11.6 }, true); h.snap(); p.teleport(10.4, 1.7, -10.8); p.yaw = Math.PI; }); await wait(300); await tap(page, L.grab); await check('hat');
  await put(1, -10, -17.5, 0); await give(1, 'watermelon'); await press(page, R.throw); await wait(900); await press(page, R.throw, false); await check('melon');
  for (const k of [0, 1, 2]) { const c = await ev(k => { const c = ola.game.toys.parked.cars[k]; return { x: c.x, z: c.z }; }, k); await put(0, c.x, c.z + 2.4); await wait(250); await tap(page, L.throw); await wait(350); } await check('alarm');
  await put(0, 33, -10.9); await wait(200); await tap(page, L.grab); await wait(200); assert.ok(await ev(() => !!ola.game.players[0].ride), 'gets into the pedal car');
  await ev(() => { ola.drive = setInterval(() => { const p = ola.game.players[0], a = Math.atan2((p.pos.z + 17.4) / 5.4, (p.pos.x - 33.5) / 8.6) + 0.45, tx = 33.5 + Math.cos(a) * 8.6, tz = -17.4 + Math.sin(a) * 5.4, l = Math.hypot(tx - p.pos.x, tz - p.pos.z); const ax = pads[0].axes; ax[1] = (tx - p.pos.x) / l; ax[0] = -(tz - p.pos.z) / l; }, 16); }); await put(1, 33.5, -17.4); await check('lap', 26000); await ev(() => clearInterval(ola.drive)); await stick('L', 0, 0); await tap(page, L.jump); await wait(200); assert.ok(await ev(() => !ola.game.players[0].ride), 'gets out again');
  { let done = false; for (let k = 0; k < 6 && !done; k++) { const t = await ev(() => { const t = ola.game.toys.train; t.stopFor = 8; const u = t.units[1], s = t.seats[0]; return { x: s.at.x, z: s.at.z, yaw: u.yaw }; }); await put(0, t.x - Math.cos(t.yaw) * 0.95, t.z + Math.sin(t.yaw) * 0.95, t.yaw + Math.PI / 2); await wait(160); await tap(page, L.grab); done = await got('train'); } } await check('train'); await wait(400); await page.screenshot({ path: '.shots/train.png' }); await tap(page, L.jump);
  // Park.
  await put(1, 70, -13, Math.PI / 2); await give(1, 'football'); await tap(page, R.grab); await wait(400); await stick('R', 1, 0); await wait(1300); await stick('R', 0, 0); await check('goal');
  for (let k = 0; k < 6 && !(await got('hoop')); k++) { await put(0, 56.4, -18.8, -Math.PI / 2); await give(0, 'volleyball'); await wait(80); await press(page, L.throw); await wait(560); await press(page, L.throw, false); await wait(1700); } await check('hoop');
  for (let k = 0; k < 5 && !(await got('cans')); k++) { await put(0, 54.2 + (k - 1.5) * 0.3, -7.2); await give(0, 'football'); await wait(80); await press(page, L.throw); await wait(420); await press(page, L.throw, false); await wait(1300); if (!(await got('cans'))) { await put(0, 54.2, -8.4); await wait(100); await tap(page, L.throw); await wait(300); } } await check('cans');
  await ev(() => { ola.game.dog.pos.set(60, 1.5, -22); ola.game.dog.prey = null; }); await put(0, 58, -18, Math.PI / 2); await give(0, 'volleyball'); await press(page, L.throw); await wait(350); await press(page, L.throw, false); await check('fetch', 14000);
  for (const [k, id] of ['bread', 'orange', 'cake'].entries()) { await put(1, 65.2 + k * 0.8, -19.6); await give(1, id); await wait(100); await tap(page, R.grab); await wait(350); } await check('picnic');
  // Calle Pintada and the plaza.
  const shop = await ev(() => [ola.game.village.wardrobe[0], ola.game.mishYaw]); await put(0, shop[0][0] + Math.cos(shop[1]) * 0.5, shop[0][1] - Math.sin(shop[1]) * 0.5, shop[1] - Math.PI / 2); await wait(200); await tap(page, L.grab); await check('dress');
  { const m = await npc('marta', '(n.stand(), n.at = 0, { x: n.pos.x, z: n.pos.z })'); await put(1, m.x + 1.2, m.z + 1.2); await wait(300); await tap(page, R.ola); await check('baby'); await wait(500); await page.screenshot({ path: '.shots/shop.png' }); }
  await put(0, -46.1, 9.5); await wait(150); await tap(page, L.grab); await check('bell');
  await put(0, -28, 16.4); await give(0, 'soap'); await wait(120); await press(page, L.throw); await wait(140); await press(page, L.throw, false); await check('foam'); await wait(1200); await page.screenshot({ path: '.shots/foam.png' });
  await npc('luis', '(n.stand(), n.at = 1, n.teleport(-21.6, 0.1, 12), 1)'); await put(0, -23.6, 13.6); await wait(2400); await tap(page, L.ola); await check('tray');
  // Ramón: take the chair away while he feeds the pigeons.
  await npc('ramon', '(n.stand(), n.quest = null, n.errand = null, n.at = 1, n.teleport(-18.6, 0.1, 14), 1)'); await ev(() => { const c = ola.game.village.props.find(q => q.id === 'chair' && Math.abs(q.home.p.x + 16.58) < 0.1 && Math.abs(q.home.p.z - 11.6) < 0.1); c.body.setTranslation({ x: -12, y: 0.6, z: 16 }, true); }); await npc('ramon', '(n.at = 0, n.arrived = false, 1)'); await check('chair', 20000);
  for (let k = 0; k < 3; k++) { await put(0, -36.6 + k * 0.6, 17); await give(0, ['giftBlue', 'giftRed', 'giftPink'][k], 'q.home.p.z > 20'); await wait(100); await tap(page, L.grab); await wait(400); } await check('tree');
  // Balcón de Europa.
  await put(0, -18.6, 22.4, Math.PI / 2); await wait(200); await stick('L', 1, 0); await wait(2400); await stick('L', 0, 0); await check('piano');
  await put(0, -14, 39); await give(0, 'crown'); await ev(() => { const p = ola.game.players[0], h = p.held; p.held = null; h.worn = true; p.hat = h; p.yaw = 0; }); await wait(150); await tap(page, L.grab); await check('king');
  await put(1, -7.6, 39.9, 0.3); await give(1, 'orange'); await wait(150); await tap(page, R.grab); await wait(200); await tap(page, R.ola); await check('cannon');
  // And now a child goes into the cannon, and comes home under an umbrella.
  await put(0, -20.4, 39.8, -0.2); await wait(1200); await tap(page, L.grab); await wait(300); assert.ok(await ev(() => !!ola.game.players[0].ride), 'climbs into the cannon'); await tap(page, L.ola); await wait(1300); const up = await ev(() => ola.game.players[0].pos.y); await page.screenshot({ path: '.shots/flight.png' }); assert.ok(up > 4, `flies (${up})`); await wait(4600); assert.ok(await ev(() => !ola.game.players[0].ride && Math.abs(ola.game.players[0].pos.y) < 1), 'lands on the Balcón again'); console.log('ok   cannon flight');
  await put(0, -11.1, 43.8, 0); await wait(200); await tap(page, L.grab); await check('dolphin'); await wait(700); await page.screenshot({ path: '.shots/dolphin.png' });
  // Beach.
  await npc('manolo', '(n.stand(), n.at = 0, n.teleport(57.2, -4.1, 44.6), 1)'); await put(0, 57, 42.6, 0); await wait(1700); await tap(page, L.ola); await check('fisher');
  await npc('santa', '(n.stand(), n.at = 3, n.teleport(-34.6, 0.1, 16.2), 1)'); await put(1, -34.6, 17.6); await give(1, 'radio', "q.owner === 'luis'"); await check('dance');
  await npc('refunfuno', '(n.held || (() => { const p = g.village.props.find(q => q.def.gift && !q.holder); p.take(n); n.held = p; })(), n.teleport(-30, 0.1, 18), 1)'); await put(1, -28, 18); await wait(120); await tap(page, R.ola); await check('grump');
  // Everywhere.
  await put(0, 60, -10); await put(1, 61.4, -10); await wait(300); await Promise.all([press(page, L.ola), press(page, R.ola)]); await wait(120); await press(page, L.ola, false); await press(page, R.ola, false); await check('mega');
  await npc('tendero', '(n.stand(), n.teleport(1.4, 1.6, -20.4), 1)'); await ev(() => { const g = ola.game; g.village.add('bananaPeel', 1.4, -18.8, { y: 1.5, temp: true }); const n = g.npcs.find(n => n.id === 'tendero'); n.errand = { x: 1.4, z: -16.6, until: g.time + 9, run: 2.4, there() {} }; }); await put(0, -1.6, -19.6); await check('slip', 9000);
  for (const [k, id] of ['tendera', 'paco', 'jardinero', 'juguetera', 'agente', 'pepa'].entries()) { if (await got('kind')) break; const p = await npc(id, '(n.beats = [], n.quest = null, n.stand(), { x: n.pos.x, z: n.pos.z })'); await put(0, p.x, p.z + 0.95); await give(0, ['bread', 'orange', 'apple', 'cake', 'churros', 'turron'][k]); await wait(60); await tap(page, L.grab); await wait(500); } await check('kind');
  for (const id of await ev(() => ola.game.npcs.map(n => n.id))) { if (await got('all')) break; const p = await npc(id, '({x: n.pos.x, z: n.pos.z})'); await put(0, p.x + 1.4, p.z, -Math.PI / 2); await wait(120); await tap(page, L.ola); await wait(260); } await check('all');
  await wait(600); assert.equal(await ev(() => ola.game.party), true, 'finishing everything starts the fiesta'); await sim(12); await put(0, -36, 18); await put(1, -34, 18); await wait(900); await page.screenshot({ path: '.shots/party.png' });
  await tap(page, L.menu); await wait(200); assert.equal(await ev(() => ola.ui.state), 'pause'); await page.screenshot({ path: '.shots/pause.png' }); await tap(page, R.menu); await wait(150); assert.equal(await ev(() => ola.ui.state), 'play');
  // Losing the controllers frees both children; pressing again brings them back.
  await ev(() => { window.kept = pads; pads = []; }); await wait(150); assert.deepEqual(await ev(() => ola.input.slots), [null, null]); await ev(() => { pads = kept; }); await tap(page, R.jump); await tap(page, L.jump); assert.equal(await ev(() => ola.input.count), 2, 'a Joy-Con that wakes up can rejoin');
  // Four quiet minutes: villagers must keep moving, stay on the map, and not tangle.
  await ev(() => { ola.game.party = false; ola.game.players.forEach(p => p.drop()); }); await put(0, 80, 10); await put(1, 79, 10);
  const day = await ev(() => { const g = ola.game, log = Object.fromEntries(g.npcs.map(n => [n.id, { walked: 0, steps: new Set(), low: 9 }])), was = g.npcs.map(n => n.pos.clone()); for (let i = 0; i < 240 * 60; i++) { g.fixed(); if (i % 30 === 0) g.npcs.forEach((n, k) => { const l = log[n.id]; l.walked += Math.hypot(n.pos.x - was[k].x, n.pos.z - was[k].z); was[k].copy(n.pos); l.steps.add(n.at); l.low = Math.min(l.low, n.pos.y); }); } return Object.fromEntries(Object.entries(log).map(([k, l]) => [k, `${Math.round(l.walked)}m ${l.steps.size} stops low ${l.low.toFixed(1)}`])); });
  console.log(day); const lost = await ev(() => ola.game.village.props.filter(p => p.pos.y < -8).map(p => p.id)); assert.deepEqual(lost, [], 'nothing falls out of the world');
  const failed = Object.entries(results).filter(([, v]) => !v).map(([k]) => k); assert.deepEqual(failed, []); assert.deepEqual(errors, []); console.log('All good');
} catch (e) { await page.screenshot({ path: '.shots/fail.png' }); console.error(String(e).slice(0, 700), errors.slice(0, 4)); process.exitCode = 1; } finally { await close(); }
