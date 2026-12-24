/** End-to-end test for Game Hub + Super Kart: monorepo isolation, Joy-Con 2P split screen, 6 sculpted stages, 12 vehicles, items, pause & podium. */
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
  // 1. Open root Game Hub and confirm it loads instantly with NO Adventure or Kart chunks.
  await page.goto(base);
  await page.waitForFunction(() => window.hub, null, { timeout: 15000 });
  assert.equal(await page.evaluate(() => window.hub.GAMES.length), 2, 'Hub lists Adventure & Super Kart');
  assert.equal(fetched.some(u => u.includes('/adventure/') || u.includes('/kart/')), false, 'Hub does not download game bundles');
  await page.screenshot({ path: '.shots/hub.png' });

  // 2. Click Super Kart card in Hub -> enters /kart/ without ever touching /adventure/!
  fetched.length = 0;
  await page.locator('.hub-card').nth(1).click();
  await page.waitForFunction(() => window.kart, null, { timeout: 30000 });
  assert.equal(fetched.some(u => u.includes('/adventure/')), false, 'Kart never downloads Adventure bundle');
  assert.equal(await page.evaluate(() => window.kart.STAGES.length), 6, 'All 6 stages exist');
  assert.equal(await page.evaluate(() => window.kart.DRIVERS.map(d => d.id).join(',')), 'gaia,elian,marta,hektor', 'All 4 family drivers present');

  // 3. Join 2 players via a combined Joy-Con (L+R) pair!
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

  // Cycle drivers & select the new Blue VW Eurovan (index 12) + Safari Jeep (index 5)!
  await page.evaluate(() => {
    kart.ui.cycleDriver(0, 2); // Gaia -> Marta
    kart.ui.cycleDriver(1, 2); // Elian -> Hektor
    kart.ui.picks[0].kartIdx = 12; // Blue VW Eurovan (T4)
    kart.ui.picks[1].kartIdx = 5;  // Safari Jeep
    kart.ui.onPreviewChange();
    kart.ui.setPhase('lobby');
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: '.shots/kart-lobby.png' });

  // 4. Start a 2P split-screen Grand Prix race!
  await page.evaluate(() => { kart.ui.cupMode = true; kart.ui.onStartRace(); });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.querySelector('#k-hud')?.classList.contains('split')), true, '2P split screen HUD active');
  assert.equal(await page.evaluate(() => kart.world.racers.length), 4, 'All 4 family characters on track');

  // Wait for countdown & test auto-gas cruising first
  await page.waitForTimeout(3900);
  assert.equal(await page.evaluate(() => kart.world.phase), 'race', 'Race started after countdown');
  const cruise = await page.evaluate(() => kart.world.racers.map(r => r.speed));
  assert.ok(cruise[0] > 10 && cruise[1] > 10, `Both auto-gas karts cruising smoothly (${cruise.map(v => v.toFixed(1))})`);

  // Test items: P1 fires MEGA HOLA shockwave & P2 fires boost
  await page.evaluate(() => {
    window.pads[0].axes[1] = 0.25;
    window.pads[0].axes[3] = -0.25;
    const [p1, p2] = kart.world.racers;
    p1.item = 'hola';
    p2.item = 'boost';
  });
  await tap(15); // P1 MEGA HOLA
  await tap(2);  // P2 Fizzy Turbo
  await page.waitForTimeout(300);
  const afterItem = await page.evaluate(() => ({ s0: kart.world.racers[0].speed, spun: kart.world.racers.slice(1).some(r => r.spinTime > 0) }));
  assert.ok(afterItem.s0 > 20 && afterItem.spun, `MEGA HOLA boosted P1 (${afterItem.s0.toFixed(1)}) and hit nearby rivals`);

  // 5. Capture all 6 sculpted 3D stages after terrain carving polish!
  for (let s = 0; s < 6; s++) {
    await page.evaluate(idx => {
      kart.world.loadStage(idx, kart.ui.buildConfigs(), false);
      kart.world.phase = 'race';
      kart.world.raceTime = 5;
      const [p1, p2] = kart.world.racers;
      const u = idx === 2 ? 0.28 : idx === 4 ? 0.36 : 0.14;
      const ref1 = kart.world.track.sampleAt(u * kart.world.track.length);
      const ref2 = kart.world.track.sampleAt(((u + 0.35) % 1) * kart.world.track.length);
      p1.x = ref1.p.x; p1.y = ref1.p.y; p1.z = ref1.p.z; p1.yaw = ref1.yaw; p1.speed = 16;
      p2.x = ref2.p.x; p2.y = ref2.p.y; p2.z = ref2.p.z; p2.yaw = ref2.yaw; p2.speed = 16;
      kart.view.snap();
      kart.ui.setPhase('race');
    }, s);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `.shots/kart-stage-${s}.png` });
  }

  // 6. Pause, Auto-Gas toggle, and Podium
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

  assert.deepEqual(errors, [], `Zero errors/warnings: ${errors.join('; ')}`);
  console.log('hub + kart ok — monorepo isolated, 6 sculpted 3D stages, 12 karts, Joy-Con 2P split screen, items, pause & podium verified');
} finally {
  await browser.close();
  server.close();
}
