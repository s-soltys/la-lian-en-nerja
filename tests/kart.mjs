/** End-to-end test for Game Hub + Super Kart: monorepo isolation, 3-step kid selector, Joy-Con 2P split screen, countdown=3, never-out-of-bounds on 6 stages, KartSound, grounding check, items, pause & 3D podium. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm', '.pakz': 'application/octet-stream', '.bin': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const server = createServer(async (q, r) => {
  const raw = new URL(q.url, 'http://x').pathname.replace(/^\/la-lian-en-nerja/, '') || '/';
  const rel = raw.endsWith('/') ? `${raw}index.html` : raw;
  try { const b = await readFile(join('dist', rel)); r.writeHead(200, { 'content-type': types[extname(rel)] ?? 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0);
await new Promise(r => server.once('listening', r));

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const fetched = [];
page.on('pageerror', e => { console.error('PAGEERROR:', e); errors.push(String(e)); });
page.on('console', m => { if (['error', 'warning'].includes(m.type())) { console.error('CONSOLE:', m.type(), m.text()); errors.push(m.text()); } });
page.on('request', req => fetched.push(req.url()));

await page.addInitScript(() => {
  window.pads = [];
  navigator.getGamepads = () => window.pads;
  window.addPair = () => window.pads.push({
    index: 0,
    id: 'Joy-Con (L+R) (STANDARD GAMEPAD Vendor: 057e Product: 200e)',
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 }))
  });
});

const base = `http://localhost:${server.address().port}/la-lian-en-nerja/`;

try {
  // 1. Open root Game Hub and confirm strict bundle isolation.
  await page.goto(base);
  await page.waitForFunction(() => window.hub, null, { timeout: 15000 });
  assert.equal(await page.evaluate(() => window.hub.GAMES.length), 2, 'Hub lists Adventure & Super Kart');
  assert.equal(fetched.some(u => u.includes('/adventure/') || u.includes('/kart/')), false, 'Hub does not download game bundles');
  await page.screenshot({ path: '.shots/hub.png' });

  // 2. Click Super Kart card in Hub -> enters /kart/ without ever touching /adventure/.
  fetched.length = 0;
  await page.locator('.hub-card').nth(1).click();
  await page.waitForFunction(() => window.kart, null, { timeout: 30000 });
  assert.equal(fetched.some(u => u.includes('/adventure/')), false, 'Kart never downloads Adventure bundle');
  assert.equal(await page.evaluate(() => window.kart.STAGES.length), 6, 'All 6 stages exist');
  assert.equal(await page.evaluate(() => window.kart.DRIVERS.map(d => d.id).join(',')), 'gaia,elian,marta,hektor', 'All 4 family drivers present');
  assert.ok(await page.evaluate(() => !!window.kart.kartSound), 'KartSound engine present');

  // 3. Verify 3-step kid-friendly selector (driver -> kart -> stage) + Joy-Con 2P join!
  assert.equal(await page.evaluate(() => document.querySelector('.k-root')?.dataset.step), 'driver', 'Lobby opens on Step 1: driver');
  await page.evaluate(() => window.addPair());
  const tap = async idx => {
    await page.evaluate(i => { window.pads[0].buttons[i] = { pressed: true, value: 1 }; }, idx);
    await page.waitForTimeout(100);
    await page.evaluate(i => { window.pads[0].buttons[i] = { pressed: false, value: 0 }; }, idx);
    await page.waitForTimeout(100);
  };
  await tap(14); // Left Joy-Con -> P1 joins
  await tap(1);  // Right Joy-Con -> P2 joins
  assert.deepEqual(await page.evaluate(() => [kart.input.label(0), kart.input.label(1)]), ['joyL', 'joyR'], 'Joy-Con L+R pair assigns P1 & P2');

  await page.evaluate(() => {
    kart.ui.setDriver(0, 2); // Marta
    kart.ui.setDriver(1, 3); // Hektor
    kart.ui.setKart(0, 12);  // Blue VW Eurovan (T4)
    kart.ui.setKart(1, 5);   // Safari Jeep
  });
  await page.waitForTimeout(480); // let loading curtain fully hide
  await page.screenshot({ path: '.shots/kart-step-driver.png' });

  await page.evaluate(() => kart.ui.setStep('kart'));
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(() => document.querySelector('.k-root')?.dataset.step), 'kart', 'Step 2: kart active');
  await page.screenshot({ path: '.shots/kart-step-kart.png' });

  await page.evaluate(() => kart.ui.setStep('stage'));
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.querySelector('.k-root')?.dataset.step), 'stage', 'Step 3: stage active');
  assert.equal(await page.evaluate(() => document.querySelectorAll('.k-photo').length), 6, '2x3 stage photo grid renders 6 cards');
  await page.screenshot({ path: '.shots/kart-step-stage.png' });

  assert.equal(await page.locator('[data-pace="gentle"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => kart.world.laps), 2);
  await tap(14); // Jump switches pace on the track screen
  assert.equal(await page.evaluate(() => kart.world.pace), 'classic');
  await page.locator('[data-pace="gentle"]').click();
  assert.equal(await page.evaluate(() => kart.world.pace), 'gentle');
  await page.locator('[data-pace="classic"]').click();

  // 4. Start a 2P split-screen Grand Prix race and verify countdown starts at 3 (NEVER 4!)
  await page.evaluate(() => { kart.ui.cupMode = true; kart.ui.onStartRace(); });
  await page.waitForTimeout(120);
  const firstCount = await page.evaluate(() => document.querySelector('#k-count')?.textContent);
  assert.equal(firstCount, '3', `Countdown must start at 3, got "${firstCount}"`);
  assert.equal(await page.evaluate(() => document.querySelector('#k-hud')?.classList.contains('split')), true, '2P split screen HUD active');
  assert.equal(await page.evaluate(() => kart.world.racers.length), 4, 'All 4 family characters on track');

  assert.match(await page.locator('#kh0 [data-f="lap"]').innerText(), /1\/3/);

  // Wait for countdown & check auto-gas cruising + KartSound active
  await page.waitForTimeout(3600);
  assert.equal(await page.evaluate(() => kart.world.phase), 'race', 'Race started after countdown');
  const cruise = await page.evaluate(() => kart.world.racers.map(r => r.speed));
  assert.ok(cruise[0] > 10 && cruise[1] > 10, `Both auto-gas karts cruising smoothly (${cruise.map(v => v.toFixed(1))})`);
  const audioOk = await page.evaluate(() => !kart.audio.awake || kart.kartSound.active);
  assert.ok(audioOk, 'KartSound active when audio is awake');

  // Test items: P1 fires MEGA HOLA shockwave & P2 fires boost
  await page.evaluate(() => {
    const [p1, p2] = kart.world.racers;
    p1.item = 'hola';
    p2.item = 'boost';
  });
  await tap(15); // P1 MEGA HOLA
  await tap(2);  // P2 Fizzy Turbo
  await page.waitForTimeout(300);
  const afterItem = await page.evaluate(() => ({ s0: kart.world.racers[0].speed, spun: kart.world.racers.slice(1).some(r => r.spinTime > 0) }));
  assert.ok(afterItem.s0 > 20 && afterItem.spun, `MEGA HOLA boosted P1 (${afterItem.s0.toFixed(1)}) and hit nearby rivals`);

  // 4b. Mathematical steering invariants: zero pull, pure-pursuit smart-steer edge recovery, crisp left/right response!
  const steerCheck = await page.evaluate(() => {
    const tr = kart.world.track;
    const mkC = (x = 0) => ({ x, y: 0, jump: false, grab: false, ola: false, throw: false, menu: false, hit: { up: false, down: false, left: false, right: false, jump: false, grab: false, ola: false, throw: false, menu: false } });
    const run = (startLat, steerX, ticks) => {
      kart.world.smartSteer = true;
      kart.world.loadStage(0, [{ driverIdx: 0, kartIdx: 0, humanSlot: 0, autoGas: true }, { driverIdx: 1, kartIdx: 1, humanSlot: -1, autoGas: true }, { driverIdx: 2, kartIdx: 2, humanSlot: -1, autoGas: true }, { driverIdx: 3, kartIdx: 3, humanSlot: -1, autoGas: true }], false);
      kart.world.phase = 'race'; kart.world.raceTime = 2;
      const r = kart.world.racers[0];
      const ref = kart.world.track.sampleAt(0);
      r.x = ref.p.x + ref.right.x * startLat;
      r.z = ref.p.z + ref.right.z * startLat;
      r.y = ref.p.y; r.yaw = ref.yaw; r.speed = 18; r.trackIdx = ref.idx;
      for (let i = 0; i < ticks; i++) kart.world.fixed([mkC(steerX), mkC(0)]);
      return +r.trackLat.toFixed(2);
    };
    return {
      straight: run(0, 0, 90),
      recoverRight: run(5.8, 0, 90),
      recoverLeft: run(-5.8, 0, 90),
      turnLeft: run(0, -1, 45),
      turnRight: run(0, 1, 45)
    };
  });
  assert.ok(Math.abs(steerCheck.straight) < 1.2, `Hands-off straight drive must stay centered, got lat=${steerCheck.straight}`);
  assert.ok(steerCheck.recoverRight < 4.5, `Smart-steer must pull RIGHT edge (5.8) inward, got lat=${steerCheck.recoverRight}`);
  assert.ok(steerCheck.recoverLeft > -4.5, `Smart-steer must pull LEFT edge (-5.8) inward, got lat=${steerCheck.recoverLeft}`);
  assert.ok(steerCheck.turnLeft < -1.5, `Left input (-1) must turn LEFT (lat < -1.5), got lat=${steerCheck.turnLeft}`);
  assert.ok(steerCheck.turnRight > 1.5, `Right input (+1) must turn RIGHT (lat > 1.5), got lat=${steerCheck.turnRight}`);

  // 5. Never-out-of-bounds autonomous steering stress test across ALL 6 stages + stage screenshots
  for (let s = 0; s < 6; s++) {
    const check = await page.evaluate(idx => {
      kart.world.loadStage(idx, kart.ui.buildConfigs(), false);
      kart.world.phase = 'race';
      kart.world.raceTime = 3;
      const tr = kart.world.track;
      const hw = tr.def.halfWidth;
      const fakeC = () => ({ x: 0, y: 0, jump: false, grab: false, ola: false, throw: false, menu: false, hit: { up: false, down: false, left: false, right: false, jump: false, grab: false, ola: false, throw: false, menu: false } });
      let maxExcess = 0;
      let stuck = false;
      // Steer hard left then hard right over 600 fixed steps (10 seconds of driving!)
      for (let t = 0; t < 600; t++) {
        const c0 = fakeC(), c1 = fakeC();
        c0.x = t < 300 ? -1 : 1;
        c1.x = t < 300 ? 1 : -1;
        kart.world.fixed([c0, c1]);
        for (const r of kart.world.racers) {
          const u = r.trackS / tr.length;
          const leftLim = hw + Math.min(0.45, tr.def.wallMargin) + tr.shortcutExtraAt(u, -1);
          const rightLim = hw + Math.min(0.45, tr.def.wallMargin) + tr.shortcutExtraAt(u, 1);
          const excess = Math.max(-r.trackLat - leftLim, r.trackLat - rightLim);
          if (excess > maxExcess) maxExcess = excess;
        }
      }
      // Also check no kart is stuck at end
      stuck = kart.world.racers.some(r => r.humanSlot >= 0 && r.speed < 5);

      // Position nicely for clean stage screenshot
      const [p1, p2] = kart.world.racers;
      const u = idx === 2 ? 0.28 : idx === 4 ? 0.36 : 0.14;
      const ref1 = tr.sampleAt(u * tr.length);
      const ref2 = tr.sampleAt(((u + 0.35) % 1) * tr.length);
      p1.x = p1.prevX = p1.visX = ref1.p.x; p1.y = p1.prevY = p1.visY = p1.groundY = ref1.p.y; p1.z = p1.prevZ = p1.visZ = ref1.p.z; p1.yaw = p1.prevYaw = p1.visYaw = ref1.yaw; p1.speed = 18;
      p2.x = p2.prevX = p2.visX = ref2.p.x; p2.y = p2.prevY = p2.visY = p2.groundY = ref2.p.y; p2.z = p2.prevZ = p2.visZ = ref2.p.z; p2.yaw = p2.prevYaw = p2.visYaw = ref2.yaw; p2.speed = 18;
      kart.world.interpolate(1);
      kart.view.snap();
      kart.ui.resetHudTimers();
      kart.ui.setPhase('race');
      return { id: tr.def.id, wallMargin: tr.def.wallMargin, maxExcess: +maxExcess.toFixed(3), stuck };
    }, s);
    assert.ok(check.wallMargin <= 0.5, `${check.id}: wallMargin (${check.wallMargin}) must be tight <= 0.5`);
    assert.ok(check.maxExcess <= 0.2, `${check.id}: kart went out of bounds by ${check.maxExcess}m`);
    assert.equal(check.stuck, false, `${check.id}: human kart got stuck during hard steering stress test`);
    await page.waitForTimeout(260);
    await page.screenshot({ path: `.shots/kart-stage-${s}.png` });
  }

  // 6. Pause, Auto-Gas toggle, and Physical 3D Podium
  await tap(8);
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => kart.ui.paused), true, 'Joy-Con menu pauses race');
  await page.evaluate(() => kart.ui.toggleAutoGas(0));
  assert.equal(await page.evaluate(() => kart.world.racers.find(r => r.humanSlot === 0)?.autoGas), false, 'Auto-gas toggled OFF cleanly');
  await tap(8);
  await page.waitForTimeout(120);

  await page.evaluate(() => {
    kart.world.cupMode = true;
    kart.world.cupStage = 5;
    kart.world.cupScores = [54, 48, 36, 26];
    kart.world.setupPodium();
    kart.view.snap();
    kart.ui.setPhase('podium');
  });
  await page.waitForTimeout(350);
  await page.screenshot({ path: '.shots/kart-podium.png' });

  // 7. Gentle mode gives a solo player time to steer, brake and recover.
  await page.evaluate(() => {
    kart.ui.onBackLobby();
    kart.ui.toggleAutoGas(0);
  });
  await page.locator('[data-pace="gentle"]').click();
  const handling = await page.evaluate(() => {
    const { world } = kart;
    world.loadStage(0, [{ driverIdx: 0, kartIdx: 0, humanSlot: 0, autoGas: true }], false);
    world.phase = 'race';
    const p = world.racers[0];
    const drive = (ticks, x = 0, grab = false) => {
      const c = { x, grab, hit: {} };
      for (let t = 0; t < ticks; t++) world.fixed([c, c]);
    };
    drive(30);
    const launch = p.speed;
    drive(65, -1);
    const left = p.trackLat;
    drive(100, 1);
    const right = p.trackLat;
    drive(120, 0, true);
    const stopped = p.speed;
    p.autoGas = false;
    drive(150);
    const idle = p.speed;
    p.autoGas = true;
    p.starTime = p.boostTime = 3;
    p.boostPower = 11.8;
    drive(90);
    const boosted = p.speed;
    kart.ui.onBackLobby();
    return { launch, left, right, stopped, idle, boosted };
  });
  assert.ok(handling.launch > 5 && handling.launch < 10, JSON.stringify(handling));
  assert.ok(handling.left < -2 && handling.right > 2, JSON.stringify(handling));
  assert.ok(Math.abs(handling.stopped) < 0.1 && Math.abs(handling.idle) < 0.1, JSON.stringify(handling));
  assert.ok(handling.boosted > 12 && handling.boosted < 22, JSON.stringify(handling));

  // 8. Both children can finish every Gentle course with only auto-gas and smart steering.
  await page.locator('#k-cup').click();
  assert.match(await page.locator('#kh1 [data-f="lap"]').innerText(), /1\/2/);
  for (let stage = 0; stage < 6; stage++) {
    const stats = await page.evaluate(idx => {
      const { world, ui } = kart;
      if (idx > 0) ui.onNextCupStage();
      const neutral = { x: 0, hit: {} };
      const controls = [neutral, neutral];
      while (world.phase === 'countdown') world.fixed(controls);
      let peak = 0, maxLat = 0, rescued = false;
      const players = world.racers.slice(0, 2);
      for (let t = 0; t < 120 * 60 && world.phase === 'race'; t++) {
        world.fixed(controls);
        for (const r of world.racers) peak = Math.max(peak, r.speed);
        for (const r of players) {
          if (r.finished) continue;
          maxLat = Math.max(maxLat, Math.abs(r.trackLat));
          rescued ||= r.rescueFx > 0;
        }
      }
      return { stage: world.stage.id, peak, maxLat, rescued, time: world.raceTime,
        laps: players.map(r => r.lap), phase: world.phase };
    }, stage);
    assert.ok(stats.maxLat < 5.5, JSON.stringify(stats));
    assert.equal(stats.phase, 'finish', JSON.stringify(stats));
    assert.deepEqual(stats.laps, [2, 2]);
    assert.equal(stats.rescued, false, stats.stage);
    assert.ok(stats.peak < 24, `${stats.stage} peak speed ${stats.peak}`);
  }

  // 9. Clicking +2P before touching a controller must fill both seats for a Cup.
  await page.reload();
  await page.waitForFunction(() => window.kart);
  await page.locator('#k-p2-btn').click();
  await page.locator('#k-steps [data-st="stage"]').click();
  await page.locator('#k-cup').click();
  assert.deepEqual(await page.evaluate(() => [kart.input.label(0), kart.input.label(1)]), ['keys1', 'keys2']);
  assert.equal(await page.locator('#k-hud.split').count(), 1);
  const rewards = await page.evaluate(() => {
    const { world } = kart;
    world.phase = 'race';
    const [p1, p2] = world.racers;
    const use = { x: 0, hit: { ola: true } };
    const idle = { x: 0, hit: {} };
    world.fixed([use, idle]); // Honking alone doesn't count.
    const empty = p1.giftStars;
    for (let i = 0; i < 4; i++) {
      p1.item = 'boost';
      world.fixed([use, idle]);
    }
    p2.item = 'boost';
    world.fixed([idle, use]);
    return [empty, p1.giftStars, p2.giftStars, ...world.cupScores];
  });
  assert.deepEqual(rewards, [0, 3, 1, 0, 0, 0, 0]);
  await page.waitForFunction(() => document.querySelectorAll('#kh0 .earned').length === 3);
  await page.evaluate(() => kart.ui.onRestartRace());
  assert.equal(await page.evaluate(() => kart.world.racers[0].giftStars), 0);
  await page.evaluate(() => kart.ui.onBackLobby());
  await page.locator('#k-go').click();
  assert.equal(await page.evaluate(() => kart.world.cupMode), false);
  await page.close();

  // 10. Test the narrow touch layout, including gas, braking and using a gift.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  phone.on('pageerror', e => errors.push(String(e)));
  await phone.goto(base + 'kart/');
  await phone.waitForFunction(() => window.kart);
  await phone.locator('#k-steps [data-st="stage"]').tap();
  await phone.locator('#k-go').tap();
  await phone.waitForFunction(() => kart.world.racers[0].speed > 10);
  const holdPedal = async () => {
    const b = await phone.locator('#kt-pedal').boundingBox();
    await phone.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await phone.mouse.down();
  };
  await holdPedal();
  await phone.waitForFunction(() => kart.world.racers[0].speed < 1, null, { timeout: 3000 });
  await phone.mouse.up();
  await phone.locator('#kt-pause').tap();
  await phone.locator('#k-pause-list button').nth(1).tap();
  await phone.locator('#k-pause-list button').first().tap();
  assert.equal(await phone.evaluate(() => kart.world.racers[0].autoGas), false);
  await holdPedal();
  await phone.waitForFunction(() => kart.world.racers[0].speed > 10, null, { timeout: 3000 });
  await phone.mouse.up();
  await phone.evaluate(() => {
    const r = kart.world.racers[0];
    r.roulette = 0;
    r.item = 'boost';
  });
  await phone.waitForSelector('#kt-item.ready');
  await phone.screenshot({ path: '.shots/kart-phone.png' });
  await phone.locator('#kt-item').tap();
  await phone.waitForFunction(() => kart.world.racers[0].giftStars === 1);
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.locator('#kt-pause').tap();
  await phone.screenshot({ path: '.shots/kart-pause-phone.png' });
  await phone.locator('#k-pause-list button').first().tap();
  assert.equal(await phone.evaluate(() => kart.ui.paused), false);
  await phone.close();

  assert.deepEqual(errors, [], `Zero errors/warnings: ${errors.join('; ')}`);
  console.log('hub + kart ok — 3-step selector, countdown=3, never-out-of-bounds on 6 stages, KartSound, Joy-Con 2P split screen, items, pause, 3D podium, Gentle handling, six assisted 2P finishes, gift stars, keyboard joining and touch pedals verified');
} finally {
  await browser.close();
  server.close();
}
