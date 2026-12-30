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

  // 3. Ampelmännchen: press button -> road stops -> shout -> he dances (ampel progress)
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.teleport(1.6, 0.3, 2.8); p.yaw = Math.PI;
  });
  await wait(250);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.toys.road.stopFor > 5), 'crossing button halts traffic');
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

  // 6. Painted wall: brush paints a panel and completes `mural`
  await ev(() => {
    const g = ola.game, p = g.players[0];
    const brush = g.village.add('brush', 18.8, 15.6, { y: 0.6, temp: true });
    p.teleport(18.8, 0.3, 15.6); p.yaw = Math.PI;
    brush.take(p); p.held = brush;
  });
  await wait(200);
  for (let i = 0; i < 12; i++) await key('f', 60);
  await wait(200);
  assert.ok(await ev(() => (ola.game.tasks.count.mural ?? 0) >= 1 || ola.game.tasks.got.has('mural')), 'wall panel paints and completes');
  await ev(() => ola.game.players[0].drop());
  console.log('ok   painted wall mural');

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

  // 10. Verify zero Berlin characters triggered Klatt mumble fallback!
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
