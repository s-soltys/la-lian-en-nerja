/** The Polish winter level: the house, everybody's day, its own tasks, and not a word of Spanish. */
import assert from 'node:assert/strict';
import { open } from './fixture.mjs';
const { page, errors, close } = await open({ level: 'pila' }), wait = ms => page.waitForTimeout(ms), ev = (f, a) => page.evaluate(f, a), key = async (k, ms = 90) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); await wait(60); };
const put = (x, z, yaw = Math.PI) => ev(([x, z, yaw]) => { const p = ola.game.players[0]; p.hop(); p.drop(); p.teleport(x, ola.floorAt(x, z) + 0.15, z); p.yaw = yaw; p.hush = 0; p.breath = []; p.winded = false; }, [x, z, yaw]);
const got = id => ev(id => ola.game.tasks.got.has(id), id); const need = async (id, ms = 6000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await got(id)) { console.log('ok  ', id); return; } await wait(80); } await page.screenshot({ path: `.shots/fail_pila_${id}.png` }); assert.fail(`task ${id}`); };
const give = (id) => ev(id => { const g = ola.game, p = g.players[0]; p.drop(); const o = g.village.props.find(q => q.id === id && !q.holder); o.touchedBy = 0; o.idle = 0; o.take(p); p.held = o; o.owner = undefined; }, id);
try {
  const spanish = /[¡¿ñ]|\b(hola|jugar|casa|empezar|pulsa|bot[oó]n)\b/i, words = await page.innerText('body'); assert.ok(!spanish.test(words), 'title in Polish: ' + words); assert.ok(/w Pile/.test(words)); assert.equal(await page.getAttribute('html', 'lang'), 'pl');
  await ev(() => { ola.said = []; const f = ola.fx.say.bind(ola.fx); ola.fx.say = (a, b, t, ...r) => { ola.said.push(t); return f(a, b, t, ...r); }; });
  await key('g'); await key('f'); await wait(400); assert.equal(await ev(() => ola.ui.state), 'play');
  // They start in their room, and can walk out of the house to every place where somebody has something to do.
  const at = await ev(() => ({ ...ola.game.players[0].pos })); assert.ok(at.x > 1 && at.x < 12 && at.z > 0 && at.z < 7 && at.y > 0.4, 'starts in the children\'s room'); await key('d', 500); assert.ok((await ev(() => ola.game.players[0].pos.x)) > at.x + 0.8, 'walks');
  assert.deepEqual(await ev(() => ola.game.npcs.flatMap(n => n.steps.filter(s => !ola.findPath(at0.x, at0.z, ...s.at)).map(s => n.id + s.at), window.at0 = { x: 5, z: 5.6 })), [], 'everything can be reached');
  for (const id of ['dziadek', 'babcia', 'szymon', 'hektor', 'marta', 'tomek', 'sylwia', 'natalia']) assert.ok(await ev(id => ola.game.npcs.some(n => n.id === id), id), id);
  assert.equal(await ev(() => ola.game.cats[0].name), 'Frózia');
  const silent = await ev(() => ['gaia', 'elian', ...ola.game.npcs.map(n => n.id)].filter(i => !ola.audio.rec.has(i))); assert.deepEqual(silent, [], 'everybody has a Polish voice'); console.log('ok   people and voices');
  // The visitors get outside and back in.
  const roam = await ev(() => { const g = ola.game, w = {}; for (let i = 0; i < 240 * 60; i++) { g.fixed(); if (i % 30 === 0) for (const n of g.npcs) { const o = (w[n.id] ??= { in: 0, out: 0, low: 9, m: 0 }), p = n.pos, inside = Math.abs(p.x) < 12 && p.z > 0 && p.z < 18; o[inside ? 'in' : 'out']++; o.low = Math.min(o.low, p.y); if (o.px !== undefined) o.m += Math.hypot(p.x - o.px, p.z - o.pz); o.px = p.x; o.pz = p.z; } } return w; });
  for (const id of ['tomek', 'sylwia', 'natalia', 'dziadek']) assert.ok(roam[id].in && roam[id].out, `${id} goes in and out ${JSON.stringify(roam[id])}`); for (const [id, o] of Object.entries(roam)) { assert.ok(o.low > -1, `${id} fell ${o.low}`); assert.ok(o.m > 3, `${id} never moves`); } console.log('ok   four minutes of village life');
  // Things to do.
  for (const k of [0, 1, 2]) { const d = await ev(k => ola.game.village.doors[k], k); await ev(y => { window.dy = y; }, d.y); await put(d.x, d.z + (d.y > 1.4 ? 0.7 : 0.75)); await wait(250); await key('f'); await wait(400); } await need('ring');
  await put(11.2, 33.9); await wait(250); await key('f'); await need('golebie');
  for (let k = 0; k < 9 && !(await got('sniezka')); k++) { await ev(k => { const g = ola.game, n = g.npcs.filter(n => !n.ghost && !n.busy && n.pos.z > 19)[k % 5] ?? g.npcs[0]; n.stand(); const p = g.players[0]; p.hop(); p.teleport(n.pos.x, n.pos.y + 0.1, n.pos.z + 1.7); p.yaw = Math.PI; }, k); await give('sniezka'); await wait(120); await key('t', 200); await wait(700); } await need('sniezka');
  await put(-51.4, -41.4, 0); await ev(() => { const g = ola.game, o = g.village.props.find(q => q.id === 'sanki' && q.pos.z < -40); const p = g.players[0]; p.teleport(o.pos.x + 0.9, o.pos.y + 0.2, o.pos.z); p.yaw = -Math.PI / 2; }); await wait(300); await key('f'); assert.ok(await ev(() => !!ola.game.players[0].ride), 'gets on the sledge'); await page.keyboard.down('s'); await need('sanki', 7000); await page.keyboard.up('s'); await key('f');
  await ev(() => { const g = ola.game, p = g.players[0], c = g.cats[0]; p.hop(); c.pos.set(3, 0.6, 9.4); p.teleport(3, 0.8, 10.3); p.yaw = Math.PI; }); await wait(250); await key('f'); await wait(300); assert.ok(await ev(() => ola.said.some(s => /Frózia/.test(s))), 'Frózia purrs');
  for (let i = 0; i < 6; i++) { await put(i % 2 ? -8 : 5, i % 2 ? 26 : 5); await key('h'); await wait(700); } const foreign = await ev(() => ola.said.map(t => ola.tr(String(t))).filter(s => /[¡¿ñ]|\b(hola|toma|oye|vamos|ay|uy|guau|nooo|mira|ding)\b/i.test(s))); assert.deepEqual(foreign, [], 'no Spanish in the bubbles'); console.log('ok   Polish only,', await ev(() => ola.said.length), 'bubbles');
  // Back to Nerja from the title, and the two levels keep their own scores.
  await ev(() => localStorage.setItem('ola-level', 'nerja')); await page.goto(page.url().replace(/\?.*/, '')); await page.waitForFunction(() => window.ola, null, { timeout: 40000 }); assert.equal(await ev(() => ola.game.tasks.got.size), 0); assert.ok(await ev(() => ola.game.npcs.some(n => n.id === 'abuela'))); console.log('ok   Nerja is still there');
  assert.deepEqual(errors, []); console.log('All good');
} catch (e) { console.error(String(e).slice(0, 900), errors.slice(0, 3)); process.exitCode = 1; } finally { await close(); }
