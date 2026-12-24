/** Plays the production build with a paired Joy-Con set and finishes every task. */
import assert from 'node:assert/strict';
import { open, press, tap } from './fixture.mjs';
const { page, errors, close } = await open();
const L = { ola: 15, grab: 12, throw: 13, jump: 14, menu: 8 }, R = { ola: 2, grab: 0, throw: 3, jump: 1, menu: 9 };
const wait = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a);
const put = (i, x, z, yaw = Math.PI, up = 0.15) => ev(([i, x, z, yaw, up]) => { const g = ola.game, p = g.players[i], q = g.players[1 - i]; p.hop(); p.drop(); const y = ola.floorAt(x, z) + up; p.teleport(x, y, z); p.yaw = yaw; if (q.active && q.dist(x, z) > 8) { q.hop(); q.drop(); q.teleport(x + 2.2, ola.floorAt(x + 2.2, z + 1.6) + 0.15, z + 1.6); } }, [i, x, z, yaw, up]);
const got = id => ev(id => ola.game.tasks.got.has(id), id);
const sim = s => ev(s => { for (let i = 0; i < s * 60; i++) ola.game.fixed(); }, s);
const until = async (id, ms = 6000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await got(id)) return true; await wait(80); } return false; };
const results = {}; const check = async (id, ms) => { results[id] = await until(id, ms); console.log(results[id] ? 'ok  ' : 'FAIL', id); if (!results[id]) { console.log(JSON.stringify(await ev(() => ola.game.players.map(p => ({ at: [p.pos.x, p.pos.y, p.pos.z].map(v => +v.toFixed(2)), target: p.target?.id, use: p.use && [p.use.x, p.use.z], held: p.held?.id, hat: p.hat?.id, ride: !!p.ride }))))); await page.screenshot({ path: `.shots/fail_${id}.png` }); } };
const stick = (half, x, y) => ev(([h, x, y]) => { const a = pads[0].axes; if (h === 'L') { a[1] = x; a[0] = -y; } else { a[3] = -x; a[2] = y; } }, [half, x, y]);
/** A child with fresh breath shouts. (The game only lets them shout now and then.) */
const fresh = () => ev(() => { const g = ola.game; g.megaAt = -99; for (const p of g.players) { p.hush = 0; p.breath = []; p.winded = false; p.askAt = -9; } });
const shout = async b => { await fresh(); await tap(page, b); };
const npc = (id, f) => ev(([id, f]) => { const n = ola.game.npcs.find(n => n.id === id); return new Function('n', 'g', 'return ' + f)(n, ola.game); }, [id, f]);
/** Put a real object in a child's hands. */
const give = (i, id, extra = '') => ev(([i, id, extra]) => { const g = ola.game, p = g.players[i]; p.drop(); const o = g.village.props.find(q => q.id === id && !q.holder && (!extra || new Function('q', 'return ' + extra)(q))); o.touchedBy = i; o.idle = 0; o.take(p); p.held = o; o.owner = undefined; }, [i, id, extra]);

try {
  await ev(() => addPair()); await tap(page, L.jump); await tap(page, R.jump);
  assert.deepEqual(await ev(() => ola.input.slots.map(s => s?.half)), ['L', 'R'], 'each half of the pair is its own child');
  await page.click('#fs'); await wait(150); assert.ok(await ev(() => !!document.fullscreenElement), 'enters fullscreen');
  await page.click('#fs'); await wait(150); assert.ok(await ev(() => !document.fullscreenElement), 'exits fullscreen');
  await tap(page, L.grab); await wait(300); assert.equal(await ev(() => ola.ui.state), 'play');
  // Sideways sticks: right on the screen must be right for both halves.
  for (const [half, i] of [['L', 0], ['R', 1]]) for (const [x, y] of [[1, 0], [0, 1]]) {
    await put(i, i ? 60 : 63, -10.5, 0); await wait(150); const a = await ev(i => ({ ...ola.game.players[i].pos }), i); await stick(half, x, y); await wait(400); await stick(half, 0, 0); const b = await ev(i => ({ ...ola.game.players[i].pos }), i);
    assert.ok((b.x - a.x) * x + (b.z - a.z) * y > 1, `${half} stick ${x},${y}`); assert.ok(Math.abs((b.x - a.x) * y + (b.z - a.z) * x) < 0.5, `${half} drifts`);
  }
  console.log('ok   sideways sticks');
  // The children cannot lose each other: pulling apart blocks further movement, and neither teleports.
  await put(0, 62, -12); await put(1, 64, -12); await stick('L', -1, 0); await stick('R', 1, 0); await wait(3500); await stick('L', 0, 0); await stick('R', 0, 0); await wait(300); let gap = await ev(() => ola.game.players[0].dist(ola.game.players[1].pos.x, ola.game.players[1].pos.z)); assert.ok(gap > 9 && gap < 14.5, `stay together (${gap})`);
  const stayAt = await ev(() => ({ ...ola.game.players[1].pos })); await ev(() => { ola.game.time += 6; }); await stick('L', -1, 0); await wait(2000); await stick('L', 0, 0);
  const nowB = await ev(() => ({ ...ola.game.players[1].pos })); gap = await ev(() => ola.game.players[0].dist(ola.game.players[1].pos.x, ola.game.players[1].pos.z));
  assert.ok(Math.hypot(nowB.x - stayAt.x, nowB.z - stayAt.z) < 1.5, 'idle child does not teleport'); assert.ok(gap > 9 && gap < 14.5, `blocked when other stands still (${gap})`);
  // Moving together lets them go further.
  const leadStart = await ev(() => ola.game.players[0].pos.x); await stick('L', -1, 0); await stick('R', -1, 0); await wait(1200); await stick('L', 0, 0); await stick('R', 0, 0);
  assert.ok((await ev(() => ola.game.players[0].pos.x)) < leadStart - 2, 'moving together advances past the edge'); console.log('ok   stay together');
  // Grab, carry and throw with buttons only.
  await put(0, 36.3, -45.1); await wait(200); await tap(page, L.grab); assert.equal(await ev(() => ola.game.players[0].held?.id), 'poinsettia', 'grabs what is in front');
  await stick('L', 1, 0); await wait(300); await press(page, L.throw); await wait(500); await press(page, L.throw, false); await stick('L', 0, 0); await wait(100);
  assert.equal(await ev(() => ola.game.players[0].held), null); console.log('ok   grab and throw');

  // Calle Huertos.
  for (const k of [0, 1, 2]) { const d = await ev(k => ola.game.village.doors[k], k); await put(0, d.x, d.z + 0.75); await wait(200); await tap(page, L.grab); await wait(400); } await check('ring');
  await npc('abuela', '(n.stand(), n.at = 5, n.teleport(-8.2, 3.1, -55.8), 1)'); await put(1, -5.4, -53.4); await wait(200); await tap(page, R.grab); await check('soak');
  // Slapstick: hydrant, piñata, whoopee cushion, dominoes.
  { const h = await ev(() => ola.game.village.hydrants[0]); await put(0, h.x, h.z + 0.75); await wait(200); await tap(page, L.throw); await wait(200); await put(0, h.x, h.z + 0.5); await check('geyser'); await wait(1500); }
  { const q = await ev(() => { const q = ola.game.village.pinatas[0]; return { x: q.x, z: q.z }; }); for (let k = 0; k < 12 && !(await got('pinata')); k++) { await put(0, q.x, q.z + 0.95); await give(0, 'stick'); await wait(120); await tap(page, L.throw); await wait(420); } await check('pinata'); }
  await npc('paco', '(n.beats = [], n.quest = null, n.stand(), n.teleport(24, 3.1, -43.5), 1)'); await put(1, 27, -40.8); await ev(() => { const g = ola.game, o = g.village.props.find(q => q.id === 'whoopee' && !q.holder); o.body.setTranslation({ x: 24, y: 3.2, z: -42.2 }, true); o.snap(); o.touchedBy = 1; const n = g.npcs.find(n => n.id === 'paco'); n.errand = { x: 24, z: -39.9, until: g.time + 9, run: 2, there() {} }; }); await check('whoopee');
  { const d = await ev(() => { const s = ola.game.village.sets.find(s => s.task === 'domino'), a = s.list[0].pos, b = s.list[1].pos, l = Math.hypot(b.x - a.x, b.z - a.z); return { x: a.x, z: a.z, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }; }); await put(0, d.x - d.dx * 1.3, d.z - d.dz * 1.3, Math.atan2(d.dx, d.dz)); await stick('L', d.dx, d.dz); await wait(550); await stick('L', 0, 0); await check('domino', 9000); }
  // Both children ride over a ramp, side by side.
  await ev(() => { const g = ola.game, b = g.village.props.filter(q => ['skateboard', 'scooter'].includes(q.id) && q.home.p.x > 50 && q.home.p.z < -40); [0, 1].forEach(i => { const o = b[i], z = -44.4 + i * 1.2; g.players[i].hop(); g.players[i].drop(); g.players[i].teleport(52.6, 3.1, z + 0.2); o.body.setTranslation({ x: 52, y: 3.3, z }, true); o.snap(); g.players[i].yaw = -Math.PI / 2; }); }); await wait(300); await tap(page, L.grab); await tap(page, R.grab); assert.deepEqual(await ev(() => ola.game.players.map(p => !!p.ride)), [true, true], 'both children ride'); await stick('L', 1, 0); await stick('R', 1, 0); await wait(1500); await page.screenshot({ path: '.shots/ramp.png' }); await check('salto'); await stick('L', 0, 0); await stick('R', 0, 0); await tap(page, L.grab); await tap(page, R.grab); await wait(300);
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
  // The windmill and its hens.
  await put(0, 66, -58); for (let k = 0; k < 16 && !(await ev(() => !!ola.game.players[0].ride)); k++) { await tap(page, L.grab); await wait(300); } await stick('L', 1, 0); await check('molino', 14000); await stick('L', 0, 0); await tap(page, L.jump); await wait(900);
  for (let k = 0; k < 6 && !(await got('huevo')); k++) { const h = await ev(() => { const b = ola.game.birds.filter(b => b.kind === 'hen')[0]; return { x: b.pos.x, z: b.pos.z }; }); await put(0, h.x + 0.9, h.z); await wait(150); await shout(L.ola); await wait(1200); } await check('huevo');
  // Bowling.
  for (let k = 0; k < 6 && !(await got('bolos')); k++) { const b = await ev(() => { const s = ola.game.village.sets.find(s => s.task === 'bolos'), o = s.balls[0]; return { x: o.home.p.x, z: o.home.p.z, px: s.list[0].home.p.x, pz: s.list[0].home.p.z }; }); await put(0, b.x + 0.5, b.z, Math.atan2(b.px - b.x, b.pz - b.z)); await wait(200); await tap(page, L.grab); await wait(150); await ev(b => { const p = ola.game.players[0]; p.yaw = Math.atan2(b.px - p.pos.x, b.pz - p.pos.z); }, b); await press(page, L.throw); await wait(700); await press(page, L.throw, false); for (let i = 0; i < 12 && !(await got('bolos')); i++) await wait(250); if (!(await got('bolos'))) await sim(9); } await check('bolos');
  // Calle Pintada and the plaza.
  const shop = await ev(() => [ola.game.village.wardrobe[0], ola.game.mishYaw]); await put(0, shop[0][0] + Math.cos(shop[1]) * 0.5, shop[0][1] - Math.sin(shop[1]) * 0.5, shop[1] - Math.PI / 2); await wait(200); await tap(page, L.grab); await check('dress');
  { const m = await npc('marta', '(n.stand(), n.at = 0, { x: n.pos.x, z: n.pos.z })'); await put(1, m.x + 1.2, m.z + 1.2); await wait(300); await shout(R.ola); await check('baby'); await wait(500); await page.screenshot({ path: '.shots/shop.png' }); }
  await put(0, -46.1, 9.5); await wait(150); await tap(page, L.grab); await check('bell');
  await put(0, -28, 16.4); await give(0, 'soap'); await wait(120); await press(page, L.throw); await wait(140); await press(page, L.throw, false); await check('foam'); await wait(1200); await page.screenshot({ path: '.shots/foam.png' });
  for (let k = 0; k < 4 && !(await got('tray')); k++) { await npc('luis', '(n.stand(), n.beats = [], n.quest = null, n.errand = null, n.at = 1, n.teleport(-21.6, 0.1, 12), 1)'); await put(0, -23.6, 13.6); for (let i = 0; i < 30 && !(await npc('luis', 'n.rig.anim === "tray" && !n.busy')); i++) await wait(150); await wait(200); await shout(L.ola); await wait(500); } await check('tray');
  // Ramón: take the chair away while he feeds the pigeons.
  await npc('ramon', '(n.stand(), n.quest = null, n.errand = null, n.at = 1, n.teleport(-18.6, 0.1, 14), 1)'); await ev(() => { const c = ola.game.village.props.find(q => q.id === 'chair' && Math.abs(q.home.p.x + 16.58) < 0.1 && Math.abs(q.home.p.z - 11.6) < 0.1); c.body.setTranslation({ x: -12, y: 0.6, z: 16 }, true); c.touchedBy = 0; }); await npc('ramon', '(n.at = 0, n.arrived = false, 1)'); await check('chair', 20000);
  for (let k = 0; k < 3; k++) { await put(0, -36.6 + k * 0.6, 17); await give(0, ['giftBlue', 'giftRed', 'giftPink'][k], 'q.home.p.z > 20'); await wait(100); await tap(page, L.grab); await wait(400); } await check('tree');
  // Balcón de Europa.
  await put(0, -18.6, 22.4, Math.PI / 2); await wait(200); await stick('L', 1, 0); await wait(2400); await stick('L', 0, 0); await check('piano');
  await put(0, -14, 39); await give(0, 'crown'); await ev(() => { const p = ola.game.players[0], h = p.held; p.held = null; h.worn = true; p.hat = h; p.yaw = 0; for (const b of ola.game.village.props) if (b.def.ball && !b.holder && p.dist(b.pos.x, b.pos.z) < 3) b.goHome(); }); await wait(150); await tap(page, L.grab); await check('king');
  await put(1, -7.6, 39.9, 0.3); await give(1, 'orange'); await wait(150); await tap(page, R.grab); await wait(200); await shout(R.ola); await check('cannon');
  // And now a child goes into the cannon, and comes home under an umbrella.
  await put(0, -20.4, 39.8, -0.2); await wait(1200); await tap(page, L.grab); await wait(300); assert.ok(await ev(() => !!ola.game.players[0].ride), 'climbs into the cannon'); await shout(L.ola); await wait(1300); const up = await ev(() => ola.game.players[0].pos.y); await page.screenshot({ path: '.shots/flight.png' }); assert.ok(up > 4, `flies (${up})`); await wait(4600); assert.ok(await ev(() => !ola.game.players[0].ride && Math.abs(ola.game.players[0].pos.y) < 1), 'lands on the Balcón again'); console.log('ok   cannon flight');
  await put(0, -11.1, 43.8, 0); await wait(200); await tap(page, L.grab); await check('dolphin'); await wait(700); await page.screenshot({ path: '.shots/dolphin.png' });
  // Beach.
  await npc('manolo', '(n.stand(), n.at = 0, n.teleport(57.2, -4.1, 44.6), 1)'); await put(0, 57, 42.6, 0); await wait(1700); await shout(L.ola); await check('fisher');
  await npc('santa', '(n.stand(), n.at = 3, n.teleport(-34.6, 0.1, 16.2), 1)'); await put(1, -34.6, 17.6); await give(1, 'radio', "q.owner === 'luis'"); await shout(R.ola); await check('dance');
  // Every shout at a radio is another station.
  for (let k = 0; k < 6 && !(await got('radio')); k++) { await shout(R.ola); await wait(550); } await check('radio');
  await npc('refunfuno', '(n.held || (() => { const p = g.village.props.find(q => q.def.gift && !q.holder); p.take(n); n.held = p; })(), n.teleport(-30, 0.1, 18), 1)'); await put(1, -28, 18); await wait(120); await shout(R.ola); await check('grump');
  // Everywhere.
  await put(0, 60, -10); await put(1, 61.4, -10); await wait(300); await fresh(); await Promise.all([press(page, L.ola), press(page, R.ola)]); await wait(120); await press(page, L.ola, false); await press(page, R.ola, false); await check('mega');
  // Cooldown blocks immediate re-trigger (without showing counters), and after cooldown 3 fast presses trigger Mega Hola even in 2-player mode.
  const at1 = await ev(() => ola.game.megaAt); await tap(page, L.ola); await tap(page, L.ola); await tap(page, L.ola);
  assert.equal(await ev(() => ola.game.megaAt), at1, 'mega hola respects cooldown');
  assert.equal(await ev(() => document.querySelector('#wave')), null, 'top wave counter removed');
  assert.ok(await ev(() => ![...ola.fx.tex.keys()].some(k => /^🌊 \d/.test(k))), 'no wave countdown bubble');
  // Casual spaced presses do not accidentally fire Mega Hola; 3 genuinely rapid taps do.
  await fresh(); for (let i = 0; i < 3; i++) { await tap(page, L.ola); await wait(420); }
  assert.equal(await ev(() => ola.game.megaAt), -99, 'spaced ola taps do not trigger mega hola');
  await fresh(); for (let i = 0; i < 3; i++) await tap(page, L.ola);
  assert.ok((await ev(() => ola.game.megaAt)) > at1, '3 fast presses trigger mega hola'); console.log('ok   mega fast taps');
  await npc('tendero', '(n.stand(), n.teleport(1.4, 1.6, -20.4), 1)'); await ev(() => { const g = ola.game; g.village.add('bananaPeel', 1.4, -18.8, { y: 1.5, temp: true }); const n = g.npcs.find(n => n.id === 'tendero'); n.errand = { x: 1.4, z: -16.6, until: g.time + 9, run: 2.4, there() {} }; }); await put(0, -1.6, -19.6); await check('slip', 9000);
  for (const [k, id] of ['tendera', 'paco', 'jardinero', 'juguetera', 'agente', 'pepa', 'curro', 'paqui'].entries()) { if (await got('kind')) break; const p = await npc(id, '(n.beats = [], n.quest = null, n.errand = null, n.stand(), { x: n.pos.x, z: n.pos.z })'); await put(0, p.x, p.z + 0.75); await give(0, ['bread', 'orange', 'apple', 'cake', 'churros', 'turron', 'lemon', 'tomato'][k]); await wait(60); await tap(page, L.grab); await wait(500); } await check('kind');
  for (const id of await ev(() => ola.game.npcs.map(n => n.id))) { if (await got('all')) break; const p = await npc(id, '({x: n.pos.x, z: n.pos.z})'); await put(0, p.x + 1.4, p.z, -Math.PI / 2); await wait(120); await shout(L.ola); await wait(260); } await check('all');
  for (const [k, id] of ['paco', 'tendera', 'pepa', 'agente', 'juguetera', 'jardinero'].entries()) { if (await got('mess')) break; const p = await npc(id, '(n.beats = [], n.quest = null, n.stand(), { x: n.pos.x, z: n.pos.z })'); await put(0, p.x, p.z + 1.4); await give(0, k % 2 ? 'mustard' : 'ketchup'); await wait(120); await shout(L.ola); await wait(500); } await check('mess');
  // Night falls: lamps on, people in bed, something small to catch, and fireworks.
  await ev(() => { ola.game.night.hour = 330; }); await put(0, -14, -46); await put(1, -13, -46); await sim(40); const night = await ev(() => ({ n: ola.game.night.n, bed: ola.game.npcs.filter(n => n.rest === 'bed').length, up: ola.game.npcs.filter(n => n.rest === 'up').length, lit: ola.game.night.lamps.every(l => l.light.intensity > 1) })); assert.ok(night.n > 0.95 && night.bed > 8 && night.up > 8 && night.lit, JSON.stringify(night)); console.log('ok   night', JSON.stringify(night)); await page.screenshot({ path: '.shots/night.png' });
  await ev(() => { ola.game.night.hour = 330; }); for (let k = 0; k < 60 && !(await got('swietlik')); k++) { const s = await ev(() => { const s = ola.game.night.sparks.find(s => s.on && s.age > 0.4); return s && [s.p.x, s.p.z]; }); if (s) await put(0, s[0], s[1]); await wait(200); } await check('swietlik');
  { const b = await ev(() => { const d = ola.game.village.doors.map(d => [d, Math.min(...ola.game.npcs.filter(n => n.rest === 'bed').map(n => n.dist(d.x, d.z)))]).sort((a, b) => a[1] - b[1])[0][0]; return [d => d, d.x, d.z].slice(1); }).catch(() => ev(() => { const d = ola.game.village.doors[0]; return [d.x, d.z]; })); await put(0, b[0], b[1] + 0.75); await wait(250); await tap(page, L.grab); await check('spioch'); }
  await put(0, -30.4, 21.5, Math.PI); await wait(250); await tap(page, L.grab); await check('fuegos'); await wait(3600); await page.screenshot({ path: '.shots/fuegos.png' });
  await ev(() => { ola.game.night.hour = 460; }); await sim(16); assert.ok(await ev(() => ola.game.night.n < 0.05 && ola.game.npcs.every(n => n.rest !== 'bed')), 'everybody gets up in the morning'); console.log('ok   morning');
  await ev(() => { for (const id of ['viaje', 'caja_magica']) ola.game.tasks.done(id); }); // the journeys themselves: tests/podroz.mjs
  await wait(600); console.log('open', await ev(() => ola.ui.tasks.constructor && [...document.querySelectorAll('#tab')].map(e => e.textContent))); assert.equal(await ev(() => ola.game.party), true, 'finishing everything starts the fiesta'); await sim(12); await put(0, -36, 18); await put(1, -34, 18); await wait(900); await page.screenshot({ path: '.shots/party.png' });
  await tap(page, L.menu); await wait(200); assert.equal(await ev(() => ola.ui.state), 'pause'); await page.screenshot({ path: '.shots/pause.png' }); await tap(page, R.menu); await wait(150); assert.equal(await ev(() => ola.ui.state), 'play');
  // Losing the controllers frees both children; pressing again brings them back.
  await ev(() => { window.kept = pads; pads = []; }); await wait(150); assert.deepEqual(await ev(() => ola.input.slots), [null, null]); await ev(() => { pads = kept; }); await tap(page, R.jump); await tap(page, L.jump); assert.equal(await ev(() => ola.input.count), 2, 'a Joy-Con that wakes up can rejoin');
  // Proactive NPC bubbles: only when a child is close, and at most 2 at once.
  await put(0, -14, -48); await wait(1600);
  const bubbleStats = await ev(() => {
    const g = ola.game, fx = ola.fx;
    for (const b of fx.bubbles) b.age = b.life;
    fx.update(0.02);
    const far = g.npcs.find(n => n.dist(-14, -48) > 20);
    far.ambientAt = -99; far.say('far', undefined, 1.5, true);
    const afterFar = fx.ambientCount;
    const near = g.npcs.filter(n => n.rest !== 'bed').sort((a, b) => a.dist(-14, -48) - b.dist(-14, -48)).slice(0, 4);
    near.forEach((n, i) => { n.teleport(-14 + i * 0.8, 3.1, -49.5); n.ambientAt = -99; n.say('hi' + i, undefined, 1.5, true); });
    return { afterFar, afterNear: fx.ambientCount };
  });
  assert.equal(bubbleStats.afterFar, 0, 'far NPC stays quiet'); assert.ok(bubbleStats.afterNear <= 2 && bubbleStats.afterNear > 0, `at most 2 ambient bubbles (${bubbleStats.afterNear})`); console.log('ok   ambient bubbles');
  // Four quiet minutes: villagers must keep moving, stay on the map, and not tangle.
  await ev(() => { ola.game.party = false; ola.game.players.forEach(p => p.drop()); }); await put(0, 80, 10); await put(1, 79, 10);
  const day = await ev(() => { const g = ola.game, log = Object.fromEntries(g.npcs.map(n => [n.id, { walked: 0, steps: new Set(), low: 9 }])), was = g.npcs.map(n => n.pos.clone()); for (let i = 0; i < 240 * 60; i++) { g.fixed(); if (i % 30 === 0) g.npcs.forEach((n, k) => { const l = log[n.id]; l.walked += Math.hypot(n.pos.x - was[k].x, n.pos.z - was[k].z); was[k].copy(n.pos); l.steps.add(n.at); l.low = Math.min(l.low, n.pos.y); }); } return Object.fromEntries(Object.entries(log).map(([k, l]) => [k, `${Math.round(l.walked)}m ${l.steps.size} stops low ${l.low.toFixed(1)}`])); });
  console.log(day); const lost = await ev(() => ola.game.village.props.filter(p => p.pos.y < -8).map(p => p.id)); assert.deepEqual(lost, [], 'nothing falls out of the world');
  const failed = Object.entries(results).filter(([, v]) => !v).map(([k]) => k); assert.deepEqual(failed, []); assert.deepEqual(errors, []); console.log('All good');
} catch (e) { await page.screenshot({ path: '.shots/fail.png' }); console.error(String(e).slice(0, 700), errors.slice(0, 4)); process.exitCode = 1; } finally { await close(); }
