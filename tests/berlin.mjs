/** Late-summer Berlin: density, zero pre-completed tasks, Ampelmännchen, Pfand, mural, TV tower slide, karaoke, boars, bear hat, swan boat, night & fireworks. */
import assert from 'node:assert/strict';
import { open } from './fixture.mjs';

const { page, errors, close } = await open({ level: 'berlin' });
const wait = ms => page.waitForTimeout(ms);
const ev = (f, a) => page.evaluate(f, a);
const key = async (k, ms = 90) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); await wait(60); };

try {
  await wait(900);
  // 0. Spy on audio.mumble to guarantee Berlin never triggers electronic synth fallback
  await ev(() => {
    window.__mumbles = 0;
    const orig = ola.audio.mumble.bind(ola.audio);
    ola.audio.mumble = (...a) => { window.__mumbles++; return orig(...a); };
  });
  // 1. Zero tasks completed on title screen
  const startGot = await ev(() => [...ola.game.tasks.got]);
  assert.deepEqual(startGot, [], `expected 0 tasks on spawn, got: ${startGot}`);
  console.log('ok   clean spawn (0 tasks)');

  // 2. Join both kids together!
  await key('g'); await key('l'); await key('f'); await wait(400);
  await ev(() => {
    if (!ola.game.players[0].active) ola.game.players[0].join?.();
    if (!ola.game.players[1].active) ola.game.players[1].join?.();
  });
  await wait(400);
  assert.equal(await ev(() => ola.ui.state), 'play');
  assert.deepEqual(await ev(() => ola.game.players.map(p => p.active)), [true, true]);
  assert.ok(await ev(() => ola.game.npcs.length >= 37), 'Berlin cast matches Piła/Nerja density');
  assert.ok(await ev(() => ola.game.village.props.length >= 850), 'Berlin prop density matches Piła/Nerja');
  console.log('ok   both kids joined, density check passed');

  // 3. Ampelmännchen: press button -> road stops (both cars!) -> shout -> he dances (ampel progress)
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.teleport(1.6, 0.3, 2.8); p.yaw = Math.PI;
  });
  await wait(250);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.toys.road.stopFor > 5), 'crossing button halts traffic');
  assert.ok(await ev(() => !ola.game.toys.road2 || ola.game.toys.road2.stopFor > 5), 'crossing button halts second road car');
  await key('h'); await wait(300);
  assert.ok(await ev(() => (ola.game.tasks.count.ampel ?? 0) >= 1 || ola.game.tasks.got.has('ampel')), 'shouting makes Ampelmännchen dance');
  console.log('ok   Ampelmännchen crossing & dance');

  // 4. Pfand bottle machine: accepts bottle (+1) and spits back sock
  await ev(() => {
    const g = ola.game, p = g.players[0];
    const bottle = g.village.add('pfandflasche', -17.6, -8.8, { y: 0.6, temp: true });
    p.teleport(-17.6, 0.3, -8.2); p.yaw = Math.PI;
    bottle.take(p); p.held = bottle;
  });
  await wait(200);
  await key('f'); await wait(300);
  assert.ok(await ev(() => (ola.game.tasks.count.pfand ?? 0) >= 1 || ola.game.tasks.got.has('pfand')), 'Pfand accepts bottle');
  await ev(() => {
    const g = ola.game, p = g.players[0];
    const sock = g.village.add('sock', -17.6, -8.8, { y: 0.6, temp: true });
    sock.take(p); p.held = sock;
  });
  await wait(150);
  await key('f'); await wait(250);
  assert.equal(await ev(() => ola.game.players[0].held), null, 'Pfand rejects and ejects sock');
  console.log('ok   Pfand bottle return & sock rejection');

  // 5. Mauerpark karaoke shout
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-46, 0.3, 19.6);
    g.players[1].teleport(-44.8, 0.3, 19.6);
  });
  await wait(250);
  await key('h'); await wait(300);
  assert.ok(await ev(() => ola.game.tasks.got.has('karaoke')), 'karaoke task triggers on shout');
  console.log('ok   Mauerpark karaoke');

  // 6. Painted wall: grab-tap panel 1, continuous walk-and-paint panel 2, HOLA spray panel 3
  await ev(() => {
    const g = ola.game, p = g.players[0];
    const brush = g.village.add('brush', 18.8, 15.6, { y: 0.6, temp: true });
    p.teleport(18.8, 0.3, 15.6); p.yaw = Math.PI;
    brush.take(p); p.held = brush;
  });
  await wait(200);
  for (let i = 0; i < 12; i++) await key('f', 60);
  await wait(200);
  assert.ok(await ev(() => (ola.game.tasks.count.mural ?? 0) >= 1 || ola.game.tasks.got.has('mural')), 'wall panel 1 paints and completes');
  // Continuous walk-and-paint along panel 2 WITHOUT tapping `f`
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.teleport(25.0, 0.2, 16.0);
    g.players[1].teleport(26.0, 0.2, 19.2);
  });
  await wait(150);
  await key('d', 1400);
  await wait(150);
  assert.ok(await ev(() => ola.game.extras[0].panels[1].painted > 0.2), 'continuous walk-and-paint paints panel 2 without tapping f');
  // HOLA spray-paint facing panel 3
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.teleport(38.0, 0.2, 16.8); p.yaw = Math.PI; p.spent(0);
    g.players[1].teleport(38.0, 0.2, 19.5);
  });
  await wait(150);
  await key('h', 90);
  await wait(200);
  assert.ok(await ev(() => ola.game.extras[0].panels[2].painted > 0.15), 'HOLA sprays paint onto panel 3');
  await ev(() => ola.game.players[0].drop());
  console.log('ok   painted wall mural (tap, walk-stroke & HOLA spray)');

  // 7. Tiergarten wild boar startle (clear shout cooldown after karaoke)
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-44, 0.3, -36);
    g.players[0].spent(0);
  });
  await wait(450);
  await key('h'); await wait(300);
  if (!(await ev(() => ola.game.tasks.got.has('jabali')))) { await ev(() => ola.game.players[0].spent(0)); await key('h'); await wait(300); }
  assert.ok(await ev(() => ola.game.tasks.got.has('jabali')), 'shouting startles Tiergarten boars');
  console.log('ok   Tiergarten wild boars');

  // 8. TV Tower spiral slide into ball pit
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.drop(); p.teleport(44, 0.3, -39.0); p.yaw = Math.PI;
  });
  await wait(250);
  await key('f');
  await page.waitForFunction(() => ola.game.tasks.got.has('torre_tv'), null, { timeout: 12000 });
  console.log('ok   TV tower spiral slide');

  // 9. Switch to night + check fireworks task trigger
  await ev(() => {
    const g = ola.game;
    g.night.skip();
    g.players[0].teleport(35.4, 0.3, 39.0);
    g.players[1].teleport(36.8, 0.3, 39.0);
  });
  await wait(1600);
  await ev(() => { ola.game.night.hour = 330; });
  await wait(300);
  assert.ok(await ev(() => ola.game.night.n > 0.5), 'night falls smoothly');
  await key('f'); await wait(400);
  assert.ok(await ev(() => !!ola.game.night.show || ola.game.tasks.got.has('fuegos')), 'fireworks ignite on south bank');
  console.log('ok   night & fireworks');

  // 10. Swan boat boarding (Grab & Jump) + paddling across Spree
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.drop();
    p.teleport(12.6, -0.05, 25.1); p.yaw = Math.PI / 2;
    g.players[1].teleport(12.0, 0.2, 23.0);
  });
  await wait(250);
  assert.ok(await ev(() => !ola.game.players[0].ride), 'standing on jetty does not auto-mount swan boat');
  await key('f'); await wait(250);
  assert.ok(await ev(() => !!ola.game.players[0].ride), 'player boards swan boat with Grab');
  const boatY = await ev(() => ola.game.extras[0].boats[0].mesh.position.y);
  assert.ok(Math.abs(boatY - (-0.55)) < 0.28, `swan boat floats at Spree waterline, got ${boatY}`);
  await key('d', 1500);
  await wait(150);
  assert.ok(await ev(() => ola.game.tasks.got.has('swan')), 'paddling swan boat completes swan task');
  await key('f'); await wait(300);
  assert.ok(await ev(() => !ola.game.players[0].ride), 'player hops off swan boat');
  // Also test jumping straight into a swan boat (`g`)
  await ev(() => {
    const g = ola.game, b = g.extras[0].boats[0], s = b.seats[0].at;
    g.players[0].teleport(s.x - 1.25, -0.05, s.z);
    g.players[0].yaw = Math.PI / 2;
    g.players[1].teleport(s.x - 2.0, 0.2, Math.max(21.5, s.z - 2.5));
  });
  await wait(250);
  await key('g'); await wait(250);
  assert.ok(await ev(() => !!ola.game.players[0].ride), 'player boards swan boat with Jump');
  await key('f'); await wait(250);
  console.log('ok   swan boat (Grab, Jump, paddle & waterline)');

  // 11. Underground U-Bahn metro: walk down U MITTE, cutaway melts, ride train, climb back up
  await ev(() => {
    const g = ola.game;
    g.players[0].drop();
    g.players[0].teleport(9.2, 0.2, 7.0); g.players[0].yaw = -Math.PI / 2;
    g.players[1].teleport(9.6, 0.2, 11.8);
  });
  await wait(250);
  await key('a', 2300);
  await wait(700);
  const subPos = await ev(() => ({
    y: ola.game.players[0].pos.y,
    gone: ola.game.village.metroGone?.value ?? 0,
    portalsHidden: ola.game.village.metroPortals.every(m => !m.visible),
  }));
  assert.ok(subPos.y < -2.5, `walked down U MITTE stairs onto platform, got y=${subPos.y}`);
  assert.ok(subPos.gone > 0.5, `boulevard roof cuts away underground, got metroGone=${subPos.gone}`);
  assert.ok(subPos.portalsHidden, 'surface U-Bahn portals hide when underground');
  // Board whichever underground yellow U-Bahn train is closest
  await ev(() => {
    const g = ola.game, t = g.toys.train, t2 = g.toys.train2;
    const seat = t?.seats?.[0] ?? t2?.seats?.[0];
    const p = g.players[0];
    p.teleport(seat.at.x, -3.0, 7.0);
    g.players[1].teleport(Math.max(-44, Math.min(42, seat.at.x)), -3.0, 7.2);
  });
  await wait(200);
  const boarded = await ev(() => {
    const g = ola.game, p = g.players[0];
    const seat = [g.toys.train, g.toys.train2].flatMap(tr => tr?.seats ?? []).sort((a, b) => Math.hypot(a.at.x - p.pos.x, a.at.z - p.pos.z) - Math.hypot(b.at.x - p.pos.x, b.at.z - p.pos.z))[0];
    if (!seat) return false;
    p.teleport(seat.at.x, -3.0, 7.0 + Math.sign(seat.at.z - 7.0) * 1.1);
    return true;
  });
  assert.ok(boarded, 'underground U-Bahn train seat exists');
  await wait(200);
  await key('f'); await wait(400);
  if (!(await ev(() => !!ola.game.players[0].ride))) { await key('g'); await wait(400); }
  assert.ok(await ev(() => !!ola.game.players[0].ride && ola.game.players[0].pos.y < -2.0), 'player rides underground U-Bahn train');
  await wait(1200);
  assert.ok(await ev(() => ola.game.tasks.got.has('train')), 'riding underground U-Bahn completes train task');
  await key('f'); await wait(300);
  // Climb back up U MITTE stairwell to surface
  await ev(() => {
    ola.game.players[0].teleport(2.0, -3.0, 7.0);
    ola.game.players[1].teleport(9.6, 0.2, 11.8);
  });
  await wait(200);
  await key('d', 2300);
  await wait(300);
  const upY = await ev(() => ola.game.players[0].pos.y);
  assert.ok(upY > -0.6, `climbed back up U MITTE stairs to surface, got y=${upY}`);
  console.log('ok   underground U-Bahn metro (walk down, cutaway, ride & climb up)');

  // 12. Collider & bug regressions: ducks waterline, awnings, karaoke stage, Tiergarten goal mouth
  const duckYs = await ev(() => ola.game.birds.filter(b => b.kind === 'duck').map(b => b.pos.y));
  assert.ok(duckYs.length > 0 && duckYs.every(y => y < 0), `Spree ducks sit on river waterline (< 0), got: ${duckYs}`);
  await ev(() => { ola.game.players[0].teleport(-21.0, 0.2, -7.2); ola.game.players[1].teleport(-21.0, 0.2, -6.0); });
  await wait(150); await key('w', 650);
  const spatiZ = await ev(() => ola.game.players[0].pos.z);
  assert.ok(spatiZ < -8.2, `walked freely under Späti awning, got z=${spatiZ}`);
  await ev(() => { ola.game.players[0].teleport(10.1, 0.2, -6.5); ola.game.players[1].teleport(10.1, 0.2, -5.5); });
  await wait(150); await key('w', 650);
  const imbissZ = await ev(() => ola.game.players[0].pos.z);
  assert.ok(imbissZ < -7.7, `walked freely under Imbiss awning, got z=${imbissZ}`);
  await ev(() => { ola.game.players[0].teleport(-46.0, 0.2, 18.2); ola.game.players[1].teleport(-44.0, 0.2, 18.5); });
  await wait(150); await key('w', 950);
  const stagePos = await ev(() => ({ z: ola.game.players[0].pos.z, y: ola.game.players[0].pos.y }));
  assert.ok(stagePos.z < 16.9 && stagePos.y > 0.2, `walked onto karaoke stage mound, got ${JSON.stringify(stagePos)}`);
  await ev(() => { ola.game.players[0].teleport(-30.0, 0.2, -44.0); ola.game.players[1].teleport(-32.0, 0.2, -44.0); });
  await wait(150); await key('d', 750);
  const goalX = await ev(() => ola.game.players[0].pos.x);
  assert.ok(goalX > -28.6, `Tiergarten goal mouth opens west without invisible wall, got x=${goalX}`);
  console.log('ok   collider & duck regressions');

  // 13. Verify zero Berlin characters triggered Klatt mumble fallback!
  const mumbles = await ev(() => window.__mumbles);
  assert.equal(mumbles, 0, `expected 0 audio.mumble calls in Berlin, got ${mumbles}`);
  assert.deepEqual(errors, []);
  console.log('ok   zero Klatt synth mumbles');
  console.log('All Berlin tests passed!');
} catch (e) {
  console.error(String(e).slice(0, 800), errors.slice(0, 5));
  process.exitCode = 1;
} finally {
  await close();
}
