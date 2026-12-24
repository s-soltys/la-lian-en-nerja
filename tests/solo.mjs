/** One child alone on the keyboard: walk, ride, shout, and wait for breath. */
import assert from 'node:assert/strict';
import { open } from './fixture.mjs';
const { page, errors, close } = await open(), wait = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a), key = async (k, ms = 90) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); await wait(60); };
try {
  await key('g'); await key('f'); await wait(400); assert.equal(await ev(() => ola.ui.state), 'play'); assert.deepEqual(await ev(() => ola.game.players.map(p => p.active)), [true, false]);
  await ev(() => { ola.heard = []; const r = ola.audio.rec, k = ola.audio.kid.bind(ola.audio); ola.audio.kid = (...a) => { const s = k(...a); if (s) ola.heard.push(s.text); return s; }; ola.megas = 0; const t = ola.game.together.bind(ola.game); ola.game.together = (p, solo) => { const b = ola.game.megaAt, q = t(p, solo); if (ola.game.megaAt !== b) ola.megas++; return q; }; });
  // Hammering the button for twelve seconds gives a handful of shouts, not a hundred.
  for (let i = 0; i < 60; i++) await key('h', 60); const loud = await ev(() => ola.heard.length), megas = await ev(() => ola.megas); console.log('60 presses:', loud, 'calls and', megas, 'mega shouts'); assert.ok(loud <= 9, 'shouting is rationed'); assert.ok(megas <= 1, 'one mega shout at most');
  await wait(9000); await ev(() => { ola.game.megaAt = -99; }); for (let i = 0; i < 9 && (await ev(() => ola.megas)) <= megas; i++) { await key('h', 60); if (i % 3 === 2) await wait(900); } assert.ok((await ev(() => ola.megas)) > megas, 'three fast calls make a mega shout alone'); console.log('ok   shouting');
  const names = await ev(() => ola.heard.filter(t => /Eli|Gaia/.test(t))); assert.deepEqual(names, [], 'alone, nobody calls the other one');
  await ev(() => { const g = ola.game, p = g.players[0], o = g.village.props.find(q => q.id === 'bici_a' && !q.holder); p.teleport(o.pos.x, o.pos.y + 0.1, o.pos.z + 0.95); p.yaw = Math.PI; }); await wait(300); await key('f'); assert.ok(await ev(() => !!ola.game.players[0].ride), 'gets on the bicycle'); const a = await ev(() => ({ ...ola.game.players[0].pos })); await key('s', 1200); const b = await ev(() => ({ ...ola.game.players[0].pos })); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2, 'and rides it'); await key('f'); assert.ok(await ev(() => !ola.game.players[0].ride)); console.log('ok   bicycle');
  assert.deepEqual(errors, []); console.log('All good');
} catch (e) { console.error(String(e).slice(0, 600), errors.slice(0, 3)); process.exitCode = 1; } finally { await close(); }
