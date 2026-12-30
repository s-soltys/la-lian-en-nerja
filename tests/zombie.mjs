/** Kid-friendly Zombie World: density, zero pre-completed tasks, walk-in Parent Safehouse & roof cutaway,
 *  safe-zone zombie blocking, calm vs wave pacing, Om-nom-nom catch & clean, Gaia/Elian chase shouts,
 *  and all 17 thematic zombie activities + zero Klatt synth mumbles! */
import assert from 'node:assert/strict';
import { open } from './fixture.mjs';

const { page, errors, close } = await open({ level: 'zombie' });
const wait = ms => page.waitForTimeout(ms);
const ev = (f, a) => page.evaluate(f, a);
const key = async (k, ms = 90) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); await wait(60); };

try {
  await wait(1000);
  // 0. Spy on audio.mumble to guarantee Zombie World never triggers electronic synth fallback
  await ev(() => {
    window.__mumbles = 0;
    const orig = ola.audio.mumble.bind(ola.audio);
    ola.audio.mumble = (...a) => { window.__mumbles++; return orig(...a); };
  });

  // 1. Clean spawn (0 tasks)
  const startGot = await ev(() => [...ola.game.tasks.got]);
  assert.deepEqual(startGot, [], `expected 0 tasks on spawn, got: ${startGot}`);
  console.log('ok   clean spawn (0 tasks)');

  // 2. Join both kids together inside Parent Safe Garden
  await key('g'); await key('l'); await key('f'); await wait(400);
  await ev(() => {
    if (!ola.game.players[0].active) ola.game.players[0].setActive(true);
    if (!ola.game.players[1].active) ola.game.players[1].setActive(true);
  });
  await wait(400);
  assert.equal(await ev(() => ola.ui.state), 'play');
  assert.deepEqual(await ev(() => ola.game.players.map(p => p.active)), [true, true]);

  const counts = await ev(() => ({
    npcs: ola.game.npcs.length,
    props: ola.game.village.props.length,
    zombies: ola.game.extras[0].zombies.length,
    activeZ: ola.game.extras[0].zombies.filter(z => z.active).length,
    boats: ola.game.extras[0].boats.length,
    inSafe0: ola.game.extras[0].inSafeZone(ola.game.players[0].pos.x, ola.game.players[0].pos.z),
  }));
  assert.ok(counts.npcs >= 24, `expected >= 24 NPCs, got ${counts.npcs}`);
  assert.ok(counts.props >= 850, `expected >= 850 props, got ${counts.props}`);
  assert.ok(counts.zombies >= 12 && counts.activeZ === 6, `expected 12 zombies (6 active calm), got ${JSON.stringify(counts)}`);
  assert.ok(counts.boats >= 2, `expected >= 2 cove boats, got ${counts.boats}`);
  assert.equal(counts.inSafe0, 'camp', 'players spawn inside Parent Safe Garden');
  console.log('ok   both kids joined, density & calm spawn verified:', counts);

  // 3. Walk straight through open 2.4m Parent Safehouse doorway & confirm roof cutaway melts!
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(0, 0.25, -14.2); g.players[0].yaw = Math.PI;
    g.players[1].teleport(1.2, 0.25, -14.2);
  });
  await wait(200);
  await key('w', 1300);
  await wait(700);
  const cabin = await ev(() => ({
    z: +ola.game.players[0].pos.z.toFixed(2),
    gone: +(ola.game.village.safeCabinGone?.value ?? 0).toFixed(2),
  }));
  assert.ok(cabin.z < -17.2, `walked straight inside Parent Safehouse doorway, got z=${cabin.z}`);
  assert.ok(cabin.gone > 0.5, `Safehouse roof melted away inside, got safeCabinGone=${cabin.gone}`);
  console.log('ok   Parent Safehouse walk-in & roof cutaway:', cabin);

  // 4. Hard Safe Zone blocking: zombies NEVER enter camp, beach gazebo, or forest treehouse!
  const blocked = await ev(() => {
    const zp = ola.game.extras[0], z = zp.zombies[0];
    z.x = 0; z.z = -15; z.state = 'chase'; z.calmFor = 0;
    for (let i = 0; i < 40; i++) zp.fixed();
    const afterCamp = zp.inSafeZone(z.x, z.z);
    z.x = 34; z.z = 23; z.state = 'chase'; z.calmFor = 0;
    for (let i = 0; i < 10; i++) zp.fixed();
    const afterBeach = zp.inSafeZone(z.x, z.z);
    z.x = -52; z.z = -36; z.state = 'chase'; z.calmFor = 0;
    for (let i = 0; i < 10; i++) zp.fixed();
    const afterForest = zp.inSafeZone(z.x, z.z);
    return { afterCamp, afterBeach, afterForest, zx: +z.x.toFixed(2), zz: +z.z.toFixed(2) };
  });
  assert.equal(blocked.afterCamp, null, `zombie blocked from camp safe zone: ${JSON.stringify(blocked)}`);
  assert.equal(blocked.afterBeach, null, `zombie blocked from beach safe zone: ${JSON.stringify(blocked)}`);
  assert.equal(blocked.afterForest, null, `zombie blocked from forest safe zone: ${JSON.stringify(blocked)}`);
  console.log('ok   hard Safe Zone zombie blocking (camp, beach & forest)');

  // 5. Calm zombie speed <= 1.4 m/s & wave speed <= 2.6 m/s; stepping on Alarm Pad triggers Wave!
  const calmSpd = await ev(() => Math.max(...ola.game.extras[0].zombies.filter(z => !z.waveOnly).map(z => z.speed)));
  const waveSpd = await ev(() => Math.max(...ola.game.extras[0].zombies.filter(z => z.waveOnly).map(z => z.speed)));
  assert.ok(calmSpd <= 1.4 && waveSpd <= 2.6, `zombie speeds easy to outrun, got calm=${calmSpd} wave=${waveSpd}`);
  await ev(() => {
    ola.game.players[0].teleport(-10, 0.25, 4.0);
    ola.game.players[1].teleport(-8.5, 0.25, 4.0);
  });
  await wait(450);
  const wave = await ev(() => {
    const zp = ola.game.extras[0];
    return {
      left: +zp.waveLeft.toFixed(1),
      count: zp.waveCount,
      active: zp.zombies.filter(z => z.active).length,
      pill: document.querySelector('#wave-pill')?.textContent ?? '',
      mood: ola.audio.mood,
    };
  });
  assert.ok(wave.left > 15 && wave.count >= 1 && wave.active >= 12 && wave.pill.includes('OLA ZOMBI') && wave.mood === 1, `alarm pad triggered wave with 12 zombies, wave pill & chase mood: ${JSON.stringify(wave)}`);
  console.log('ok   alarm pad triggers faster Zombie Wave:', wave);

  // 6. Hiding with parents in Safe Garden during wave completes `z_safe`!
  await ev(() => {
    ola.game.players[0].teleport(0, 0.25, -13.5);
    ola.game.players[1].teleport(1.5, 0.25, -13.5);
  });
  await wait(450);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_safe')), 'hiding in Safe Garden during wave completes z_safe');
  console.log('ok   hide with parents during wave (z_safe)');

  // 7. Goofy "Om nom nom!" catch effect (green slime, zero death, full control) & wash clean (`z_clean`)!
  await ev(() => {
    const g = ola.game, zp = g.extras[0], p = g.players[0], z = zp.zombies[0];
    p.drop(); p.teleport(22, 0.25, 16); g.players[1].teleport(24, 0.25, 16);
    z.active = true; z.rig.root.visible = true; z.calmFor = 0; z.state = 'chase'; z.x = 22.3; z.z = 16;
  });
  await wait(450);
  const caught = await ev(() => ({
    zombiedFor: +ola.game.players[0].zombiedFor.toFixed(2),
    dirty: ola.game.players[0].rig.dirty,
    active: ola.game.players[0].active,
  }));
  assert.ok(caught.zombiedFor > 1 && caught.dirty && caught.active, `Om-nom-nom tickle-slime applied harmlessly: ${JSON.stringify(caught)}`);
  // Run into Safe Garden to wash clean!
  await ev(() => { ola.game.players[0].teleport(0, 0.25, -13.5); });
  await wait(400);
  const cleaned = await ev(() => ({
    zombiedFor: ola.game.players[0].zombiedFor,
    gotClean: ola.game.tasks.got.has('z_clean'),
  }));
  assert.ok(cleaned.zombiedFor === 0 && cleaned.gotClean, `Safe Zone washes off slime & awards z_clean: ${JSON.stringify(cleaned)}`);
  console.log('ok   Om nom nom! catch effect & wash clean (z_clean)');

  // 8. Bubble Blaster (`bubblegun`) traps zombie in giant floating soap bubble (`z_bubble`)!
  await ev(() => {
    const g = ola.game, zp = g.extras[0], p = g.players[0], z = zp.zombies[1];
    p.drop();
    const bg = g.village.add('bubblegun', 20, 2, { y: 0.6, temp: true });
    p.teleport(20, 0.25, 2); p.yaw = 0; bg.take(p); p.held = bg;
    g.players[1].teleport(22, 0.25, 0);
    z.active = true; z.rig.root.visible = true; z.state = 'roam'; z.calmFor = 0; z.x = 20; z.z = 5.5;
  });
  await wait(200);
  await key('h', 90);
  await wait(650);
  const bubbled = await ev(() => ({
    count: ola.game.tasks.count.z_bubble ?? 0,
    anyBubbled: ola.game.extras[0].zombies.some(z => z.state === 'bubbled'),
  }));
  assert.ok(bubbled.count >= 1 && bubbled.anyBubbled, `bubblegun trapped zombie in soap bubble: ${JSON.stringify(bubbled)}`);
  console.log('ok   Bubble Blaster trap (z_bubble)');

  // 9. Balloon Pump refill (`z_hose`) + Water Balloon splash (`z_splash`)!
  await ev(() => {
    const g = ola.game, p = g.players[0];
    p.drop(); p.teleport(9.5, 0.25, -9.5); p.yaw = Math.PI;
    g.players[1].teleport(11.0, 0.25, -9.5);
  });
  await wait(200);
  await key('f'); await wait(250);
  const heldAfterPump = await ev(() => ola.game.players[0].held?.id ?? null);
  assert.equal(heldAfterPump, 'balloonWater', 'Balloon Pump spawns fresh balloonWater into hand');
  await ev(() => {
    const g = ola.game, zp = g.extras[0], p = g.players[0], z = zp.zombies[2];
    z.active = true; z.rig.root.visible = true; z.state = 'roam'; z.calmFor = 0; z.x = 22; z.z = 16;
    zp.splash(22, 0.6, 16, p.slot);
  });
  await wait(200);
  assert.ok(await ev(() => (ola.game.tasks.count.z_splash ?? 0) >= 1 && ola.game.tasks.got.has('z_hose')), 'balloon splash soaks zombie & awards z_hose');
  console.log('ok   Balloon Pump & Water Balloon splash (z_hose, z_splash)');

  // 10. Brain Jelly distraction (`z_jelly`), Garlic Bread panic (`z_garlic`), Disco Flashmob (`z_disco`)!
  await ev(() => {
    const g = ola.game, zp = g.extras[0], z = zp.zombies[3];
    g.players[0].drop();
    z.active = true; z.rig.root.visible = true; z.state = 'roam'; z.calmFor = 0; z.x = 30; z.z = 16;
    const j = g.village.add('brain_jelly', 32, 16, { y: 0.4, temp: true });
    j.touchedBy = 0;
    for (let i = 0; i < 60; i++) zp.fixed();
  });
  await wait(200);
  assert.ok(await ev(() => (ola.game.tasks.count.z_jelly ?? 0) >= 1), 'zombie distracted by brain_jelly');
  await ev(() => {
    const g = ola.game, zp = g.extras[0], z = zp.zombies[4];
    z.active = true; z.rig.root.visible = true; z.state = 'roam'; z.calmFor = 0; z.x = 38; z.z = 16;
    const gb = g.village.add('garlic_bread', 39.5, 16, { y: 0.4, temp: true });
    gb.touchedBy = 0;
    for (let i = 0; i < 15; i++) zp.fixed();
  });
  await wait(150);
  assert.ok(await ev(() => (ola.game.tasks.count.z_garlic ?? 0) >= 1), 'zombie panicked by garlic_bread');
  await ev(() => {
    const g = ola.game, zp = g.extras[0], z = zp.zombies[5];
    z.active = true; z.rig.root.visible = true; z.state = 'roam'; z.calmFor = 0; z.x = 46; z.z = 8;
    g.players[0].teleport(48, 0.35, 5.2); g.players[0].yaw = Math.PI;
    g.players[1].teleport(49.2, 0.35, 5.2);
  });
  await wait(250);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_disco') && ola.game.extras[0].discoFor > 0), 'disco stage triggers Thriller dance flashmob');
  console.log('ok   Brain Jelly, Garlic Bread & Disco Flashmob');

  // 11. Safe Garden beds (`z_garden`), Jack-o'-lanterns (`z_pump`), Bouncy Mushrooms (`z_shroom`), Graveyard (`z_tomb`)
  await ev(() => {
    const g = ola.game;
    g.players[0].drop();
    g.players[0].teleport(-8.5, 0.25, -11.3); g.players[0].yaw = Math.PI;
    g.players[1].teleport(-7.0, 0.25, -11.3);
  });
  await wait(200);
  await key('f'); await wait(200);
  assert.ok(await ev(() => (ola.game.tasks.count.z_garden ?? 0) >= 1 && ola.game.village.gardenBlooms[0].visible), 'watering Safe Garden bed blooms golden flowers');
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-12, 0.25, -8.2); g.players[0].yaw = Math.PI;
    g.players[1].teleport(-10.5, 0.25, -8.2);
  });
  await wait(200);
  await key('f'); await wait(200);
  assert.ok(await ev(() => ola.game.extras[0].litLanterns.size >= 1 && ola.game.village.lanternGlows[0].visible), 'jack-o-lantern lights up warmly');
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-44, ola.floorAt(-44, -22) + 1.45, -22);
    g.players[1].teleport(-42, 0.5, -22);
  });
  await wait(550);
  assert.ok(await ev(() => ola.game.extras[0].bouncedShrooms.size >= 1), 'bouncy mushroom tracked');
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-62, 0.25, -43.5); g.players[0].yaw = Math.PI; g.players[0].spent(0);
    g.players[1].teleport(-60.5, 0.25, -43.5);
  });
  await wait(200);
  await key('h'); await wait(300);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_tomb') && ola.game.extras[0].tombPopped), 'shouting wakes goofy graveyard zombie');
  console.log('ok   Garden beds, Jack-o-lantern, Bouncy Mushroom & Graveyard pop-up');

  // 12. Clocktower Bell (`z_tower`), Bubble Lab Cauldron (`z_lab`), Shipwreck Cannon (`z_cannon`), Cove Boat (`z_boat`)
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(46, 0.25, -37.5); g.players[0].yaw = Math.PI;
    g.players[1].teleport(47.5, 0.25, -37.5);
  });
  await wait(200);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_tower')), 'clocktower bell tolls (z_tower)');
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(29.95, 0.25, -27.2); g.players[0].yaw = Math.PI;
    g.players[1].teleport(31.2, 0.25, -27.2);
  });
  await wait(200);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_lab')), 'Bubble Lab cauldron erupts (z_lab)');
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(-48.5, ola.floorAt(-48.5, 28.8) + 0.9, 28.8); g.players[0].yaw = Math.PI / 2;
    g.players[1].teleport(-45.5, 0.25, 30.2);
  });
  await wait(200);
  await key('f'); await wait(250);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_cannon')), 'shipwreck bubble cannon fires (z_cannon)');
  await ev(() => {
    const g = ola.game, b = g.extras[0].boats[0];
    g.players[0].teleport(b.x - 1.3, -0.8, b.z); g.players[0].yaw = Math.PI / 2;
    g.players[1].teleport(12.2, 0.1, 32.5);
  });
  await wait(200);
  await key('f'); await wait(200);
  assert.ok(await ev(() => !!ola.game.players[0].ride), 'boarded cove boat');
  await key('d', 1400);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_boat')), 'paddling cove boat completes z_boat');
  await key('f'); await wait(200);
  // Regression check: swimming/jumping straight back onto dry sand from the sea
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(20, -0.8, 32.5); g.players[0].yaw = Math.PI;
    g.players[1].teleport(22, 0.25, 27.5);
  });
  await page.keyboard.down('w');
  await wait(800);
  await key('g', 100);
  await wait(1000);
  await page.keyboard.up('w');
  await wait(200);
  const shore = await ev(() => ({ z: +ola.game.players[0].pos.z.toFixed(2), y: +ola.game.players[0].pos.y.toFixed(2) }));
  assert.ok(shore.z < 28.5 && shore.y > -0.35, `swam/jumped straight back onto dry sand: ${JSON.stringify(shore)}`);
  console.log('ok   Clocktower Bell, Bubble Lab Cauldron, Shipwreck Cannon, Cove Boat & Water Exit:', shore);

  // 13. Surviving wave awards `z_wave`
  await ev(() => {
    const zp = ola.game.extras[0];
    zp.waveLeft = 0.05;
    zp.fixed(); zp.fixed(); zp.fixed(); zp.fixed();
  });
  await wait(150);
  assert.ok(await ev(() => ola.game.tasks.got.has('z_wave')), 'surviving wave completes z_wave');
  console.log('ok   wave completion awards z_wave');

  // 14. Verify Gaia/Elian zombie chase voice clips, custom Zombie World music tracks & zero mumbles!
  const musicInfo = await ev(async () => {
    const tracks = ola.audio.tracks;
    const files = ['z_wander', 'z_cove', 'z_chase1', 'z_chase2', 'z_disco'];
    const checks = await Promise.all(files.map(async f => {
      const r = await fetch(`audio/musica/${f}.mp3`);
      return { f, ok: r.ok, status: r.status, bytes: (await r.arrayBuffer()).byteLength };
    }));
    return { tracks, checks };
  });
  assert.deepEqual(musicInfo.tracks.playlist, ['z_wander', 'z_cove', 'z_disco'], `unexpected zombie playlist: ${JSON.stringify(musicInfo.tracks)}`);
  assert.deepEqual(musicInfo.tracks.chase, ['z_chase1', 'z_chase2'], `unexpected zombie chase tracks: ${JSON.stringify(musicInfo.tracks)}`);
  assert.equal(musicInfo.tracks.fiesta, 'z_disco', 'unexpected zombie fiesta track');
  assert.ok(musicInfo.checks.every(c => c.ok && c.status === 200 && c.bytes > 100_000), `missing or tiny zombie music mp3: ${JSON.stringify(musicInfo.checks)}`);
  console.log('ok   custom Zombie World soundtrack & chase music verified:', musicInfo.checks.map(c => `${c.f}:${Math.round(c.bytes / 1024)}KB`).join(', '));
  const chaseKeys = await ev(async () => {
    const j = await fetch('audio/voz/index.json').then(r => r.json());
    const zs = ['z_bert', 'z_lola', 'z_chef', 'z_pirate', 'z_punk', 'z_grandpa'];
    return zs.map(id => ({ id, kinds: [...new Set((j[id] ?? []).map(x => x[0]))].filter(k => k.startsWith('chase')) }));
  });
  assert.ok(chaseKeys.every(x => x.kinds.includes('chase') && x.kinds.includes('chaseG') && x.kinds.includes('chaseE')), `all 6 zombies have chase/chaseG/chaseE clips: ${JSON.stringify(chaseKeys)}`);
  // Ensure all 6 zombie voice MP3s decode, stay pinned, and actually play audio when shouting
  await ev(() => ola.audio.start());
  await page.waitForFunction(() => ['z_bert', 'z_lola', 'z_chef', 'z_pirate', 'z_punk', 'z_grandpa'].every(id => ola.audio.rec.ready(id)), null, { timeout: 5000 });
  const spoke = await ev(() => {
    const g = ola.game, zp = g.extras[0], p = g.players[0], z = zp.zombies[0];
    p.teleport(20, 0.25, 2);
    z.active = true; z.x = 22; z.z = 2; z.sayAt = -99;
    z.say('¡Gaia y Elian, os vamos a comeeer! 🧟😋', 'chase', 2.2, 0.82);
    return ola.audio.rec.talking(z.speaker);
  });
  assert.equal(spoke, true, 'zombie chase shout actually plays decoded WebAudio sample');
  const mumbles = await ev(() => window.__mumbles);
  assert.equal(mumbles, 0, `expected 0 audio.mumble calls in Zombie World, got ${mumbles}`);
  assert.deepEqual(errors, []);
  console.log('ok   Gaia/Elian chase clips pinned, decoded, playing aloud & zero Klatt synth mumbles');
  console.log('All Zombie World tests passed!');
} catch (e) {
  console.error(String(e).slice(0, 900), errors.slice(0, 5));
  process.exitCode = 1;
} finally {
  await close();
}
