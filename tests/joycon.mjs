/** Verifies paired and separate Joy-Con configurations across Chrome, Safari, and raw HID layouts. */
import assert from 'node:assert/strict';
import { open } from './fixture.mjs';

const { page, errors, close } = await open();
const wait = ms => page.waitForTimeout(ms);
const ev = (fn, arg) => page.evaluate(fn, arg);

const mkPad = (index, id, { mapping = 'standard', axes = 4, buttons = 17 } = {}) => ({
  index, id, connected: true, mapping,
  axes: Array.from({ length: axes }, (_, i) => (i === 9 ? 9 / 7 : 0)),
  buttons: Array.from({ length: buttons }, () => ({ pressed: false, value: 0 }))
});

const resetPads = padsList => ev(list => {
  const mk = p => ({
    ...p,
    axes: [...p.axes],
    buttons: p.buttons.map(b => ({ ...b }))
  });
  window.pads = list.map(mk);
  ola.input.slots = [null, null];
}, padsList);

const btn = (padIdx, btnIdx, on = true, val = +on) => ev(([pi, bi, on, val]) => {
  window.pads[pi].buttons[bi] = { pressed: on, value: val };
}, [padIdx, btnIdx, on, val]);

const tapBtn = async (padIdx, btnIdx) => { await btn(padIdx, btnIdx, true); await wait(160); await btn(padIdx, btnIdx, false); await wait(160); };
const setAxes = (padIdx, vals) => ev(([pi, vals]) => { for (const [i, v] of vals) window.pads[pi].axes[i] = v; }, [padIdx, vals]);

try {
  // 1. Two separate Joy-Cons with "L" / "R" (no parens, 4 axes, 17 buttons) must NOT each become L+R pairs.
  //    Pressing Right FIRST must still assign Right to Elian (1) and Left to Gaia (0).
  await resetPads([
    mkPad(0, 'Joy-Con L Extended Gamepad'),
    mkPad(1, 'Joy-Con R Extended Gamepad')
  ]);
  await tapBtn(1, 0);
  assert.deepEqual(await ev(() => [ola.input.slots[0], ola.input.label(1)]), [null, 'joyR'], 'Right Joy-Con pressing first assigns to Elian (1)');
  await tapBtn(0, 0);
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR'], 'Left goes to Gaia (0), Right to Elian (1)');
  assert.deepEqual(await ev(() => ola.input.slots.map(s => [s?.index, s?.half])), [[0, 'all'], [1, 'all']], 'neither separate Joy-Con splits into L+R halves');
  assert.deepEqual(await ev(() => ['#c0 small', '#c1 small'].map(q => document.querySelector(q)?.textContent)), ['Joy-Con L', 'Joy-Con R'], 'screen shows Joy-Con L on left card and Joy-Con R on right card');

  // Pressing Throw swaps Gaia <-> Elian, and pressing Throw again restores them.
  await tapBtn(0, 2); // Apple GC: throw is button 2
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyR', 'joyL'], 'Throw swaps sides cleanly');
  await tapBtn(0, 2);
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR'], 'Throw swaps back cleanly');

  // 2. Ambiguous dual Joy-Cons without L/R markers must stay individual pads (never split both into L+R).
  await resetPads([
    mkPad(0, 'Joy-Con Extended Gamepad'),
    mkPad(1, 'Joy-Con Extended Gamepad')
  ]);
  await tapBtn(0, 0);
  await tapBtn(1, 0);
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joy', 'joy']);
  assert.deepEqual(await ev(() => ola.input.slots.map(s => [s?.index, s?.half])), [[0, 'all'], [1, 'all']]);

  // 3. Safari / macOS GCController combined L/R Extended Gamepad: Right half uses Nintendo A/B/X/Y labels.
  await resetPads([
    mkPad(0, 'Nintendo Switch Joy-Con (L/R) Extended Gamepad')
  ]);
  await tapBtn(0, 0); // Right side Apple GC jump (A)
  await tapBtn(0, 14); // Left side D-pad left -> sideways bottom jump
  assert.deepEqual(await ev(() => ola.input.slots.map(s => s?.half)), ['L', 'R']);
  await btn(0, 1, true); // Apple GC B -> sideways R left = grab
  await wait(50);
  assert.equal(await ev(() => ola.input.state[1].grab), true, 'Safari L/R Right B triggers grab');
  await btn(0, 1, false);
  await btn(0, 2, true); // Apple GC X -> sideways R right = throw
  await wait(50);
  assert.equal(await ev(() => ola.input.state[1].throw), true, 'Safari L/R Right X triggers throw');
  await btn(0, 2, false);
  await btn(0, 3, true); // Apple GC Y -> sideways R top = ola
  await wait(50);
  assert.equal(await ev(() => ola.input.state[1].ola), true, 'Safari L/R Right Y triggers ola');
  await btn(0, 3, false);

  // 4. Separate Chrome HID Joy-Cons (057e:2006 & 057e:2007): verify all 4 face buttons + stick -> start game & move.
  await resetPads([
    mkPad(0, 'Joy-Con (R) (STANDARD GAMEPAD Vendor: 057e Product: 2007)', { axes: 2 }),
    mkPad(1, 'Joy-Con (L) (STANDARD GAMEPAD Vendor: 057e Product: 2006)', { axes: 2 })
  ]);
  await tapBtn(0, 0); // Right (index 0 in OS array) first!
  await tapBtn(1, 0); // Left (index 1 in OS array) second!
  assert.deepEqual(await ev(() => ola.input.slots.map(s => s?.index)), [1, 0], 'Left pad index 1 -> Gaia (0), Right pad index 0 -> Elian (1)');
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR']);
  // Verify Chrome sideways actions: 0=jump, 1=throw, 2=grab, 3=ola.
  for (const [b, act] of [[0, 'jump'], [2, 'grab'], [3, 'ola']]) {
    await btn(1, b, true); await wait(50);
    assert.equal(await ev(([a]) => ola.input.state[0][a], [act]), true, `Chrome single L b(${b}) -> ${act}`);
    await btn(1, b, false); await wait(40);
  }
  await tapBtn(1, 2); // Grab starts game
  await wait(250);
  assert.equal(await ev(() => ola.ui.state), 'play');
  // Verify sticks move both players cleanly on screen (place in open plaza so kids don't collide at START).
  await ev(() => {
    const g = ola.game;
    g.players[0].teleport(59, ola.floorAt(59, -10.5) + 0.15, -10.5);
    g.players[1].teleport(64, ola.floorAt(64, -10.5) + 0.15, -10.5);
  });
  await wait(150);
  const p0a = await ev(() => ({ ...ola.game.players[0].pos }));
  const p1a = await ev(() => ({ ...ola.game.players[1].pos }));
  await setAxes(1, [[0, 1], [1, 0]]);
  await setAxes(0, [[0, -1], [1, 0]]);
  await wait(650);
  await setAxes(1, [[0, 0], [1, 0]]);
  await setAxes(0, [[0, 0], [1, 0]]);
  const p0b = await ev(() => ({ ...ola.game.players[0].pos }));
  const p1b = await ev(() => ({ ...ola.game.players[1].pos }));
  assert.ok(p0b.x - p0a.x > 0.8, `Chrome single Left stick +X moves Gaia right (${p0a.x.toFixed(2)} -> ${p0b.x.toFixed(2)})`);
  assert.ok(p1a.x - p1b.x > 0.8, `Chrome single Right stick -X moves Elian left (${p1a.x.toFixed(2)} -> ${p1b.x.toFixed(2)})`);

  // 5. Safari separate single Joy-Cons: mapping='', stick reported on buttons[12..15] (GCInputDirectionPad) & Apple button order.
  await resetPads([
    mkPad(0, 'Joy-Con (L) Gamepad', { mapping: '', axes: 4, buttons: 17 }),
    mkPad(1, 'Joy-Con (R) Gamepad', { mapping: '', axes: 4, buttons: 17 })
  ]);
  await tapBtn(1, 0);
  await tapBtn(0, 0);
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR']);
  await btn(0, 15, true, 1); // GCInputDirectionPad Right -> +X
  await btn(1, 13, true, 1); // GCInputDirectionPad Down -> +Y
  await wait(60);
  assert.ok((await ev(() => ola.input.state[0].x)) > 0.8, 'Safari single Joy-Con reads GCInputDirectionPad Right');
  assert.ok((await ev(() => ola.input.state[1].y)) > 0.8, 'Safari single Joy-Con reads GCInputDirectionPad Down');
  await btn(0, 15, false, 0);
  await btn(1, 13, false, 0);
  await btn(0, 1, true); // B = Left (grab)
  await btn(1, 2, true); // X = Right (throw)
  await wait(50);
  assert.equal(await ev(() => ola.input.state[0].grab), true, 'Safari single L b(1) triggers grab');
  assert.equal(await ev(() => ola.input.state[1].throw), true, 'Safari single R b(2) triggers throw');
  await btn(0, 1, false);
  await btn(1, 2, false);

  // 6. Firefox / raw HID 0x3F separate Joy-Cons: 10 axes with hat on axis 9 already rotated sideways.
  await resetPads([
    mkPad(0, '57e-2006-Joy-Con (L)', { mapping: '', axes: 10, buttons: 16 }),
    mkPad(1, '57e-2007-Joy-Con (R)', { mapping: '', axes: 10, buttons: 16 })
  ]);
  await tapBtn(1, 0);
  await tapBtn(0, 0);
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR']);
  // Hat step 2 = Right (-3/7), Hat step 4 = Down (+1/7), Hat step 0 = Up (-1), Hat step 6 = Left (+5/7)
  await setAxes(0, [[9, -3 / 7]]); // Left Joy-Con push Right -> +X
  await setAxes(1, [[9, 1 / 7]]);  // Right Joy-Con push Down -> +Y
  await wait(60);
  assert.ok((await ev(() => ola.input.state[0].x)) > 0.9 && Math.abs(await ev(() => ola.input.state[0].y)) < 0.1, 'Raw HID L hat Right -> +X (no extra 90deg rotation)');
  assert.ok((await ev(() => ola.input.state[1].y)) > 0.9 && Math.abs(await ev(() => ola.input.state[1].x)) < 0.1, 'Raw HID R hat Down -> +Y (no extra 90deg rotation)');
  await btn(0, 14, true); // 0x3F Byte 2 bit 6 (L bumper) -> should trigger ola without moving stick!
  await wait(50);
  assert.equal(await ev(() => ola.input.state[0].ola), true, 'Raw HID bumper b(14) triggers ola');
  await btn(0, 14, false);

  // 7. Single physical Right Joy-Con double-exposed (macOS GC + Chrome HID) must ONLY connect to Elian, never both!
  await ev(() => ola.ui.set('title'));
  await resetPads([
    mkPad(0, 'Joy-Con (R) (STANDARD GAMEPAD)', { axes: 4 }),
    mkPad(1, 'Joy-Con (R) (STANDARD GAMEPAD Vendor: 057e Product: 2007)', { axes: 2 })
  ]);
  await ev(() => { for (const p of window.pads) p.buttons[0] = { pressed: true, value: 1 }; }); await wait(90);
  await btn(0, 0, false); await btn(1, 0, false); await wait(60);
  assert.deepEqual(await ev(() => [ola.input.slots[0], ola.input.slots[1]?.index, ola.input.label(1)]), [null, 1, 'joyR'], 'single Joy-Con R only takes Elian (preferring HID index 1)');
  await tapBtn(1, 1); // Chrome Throw swaps [null, R] -> [R, null]
  await btn(0, 0, true); await wait(90); await btn(0, 0, false); await wait(60);
  assert.deepEqual(await ev(() => [ola.input.slots[0]?.index, ola.input.slots[1]]), [1, null], 'duplicate Joy-Con R stays blocked from second slot after swap');

  // 8. Two physical Joy-Cons both double-exposed (4 gamepad entries): picks authoritative HID L->0 and HID R->1.
  await resetPads([
    mkPad(0, 'Joy-Con (L) (STANDARD GAMEPAD)', { axes: 4 }),
    mkPad(1, 'Joy-Con (R) (STANDARD GAMEPAD)', { axes: 4 }),
    mkPad(2, 'Joy-Con (L) (STANDARD GAMEPAD Vendor: 057e Product: 2006)', { axes: 2 }),
    mkPad(3, 'Joy-Con (R) (STANDARD GAMEPAD Vendor: 057e Product: 2007)', { axes: 2 })
  ]);
  await ev(() => { for (const p of window.pads) p.buttons[0] = { pressed: true, value: 1 }; });
  await wait(90);
  for (let i = 0; i < 4; i++) await btn(i, 0, false);
  await wait(60);
  assert.deepEqual(await ev(() => ola.input.slots.map(s => s?.index)), [2, 3], 'picks HID L (2) -> Gaia and HID R (3) -> Elian');
  assert.deepEqual(await ev(() => [ola.input.label(0), ola.input.label(1)]), ['joyL', 'joyR']);

  assert.deepEqual(errors, [], 'no runtime errors or warnings');
  console.log('ok   separate Joy-Cons (Chrome, Safari GC, raw HID, side assignment, dedup)');
} catch (e) {
  console.error(String(e), errors);
  process.exitCode = 1;
} finally {
  await close();
}
