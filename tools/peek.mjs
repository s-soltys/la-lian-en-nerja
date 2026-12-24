/** Look at the running game. node tools/peek.mjs "name:x,z[:x2,z2]" ... -> .shots/v_<name>.png  (uses the dev build; "title" for the title screen) */
import { chromium } from 'playwright'; import { createServer } from 'vite'; import { mkdirSync } from 'node:fs';
mkdirSync('.shots', { recursive: true }); const s = await createServer({ server: { port: 0 }, logLevel: 'error', configFile: false, base: '/' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on('pageerror', e => console.log('ERR', e.stack?.slice(0, 600) ?? e.message)); p.on('console', m => ['error', 'warning', 'info'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300)));
const t0 = Date.now(); await p.goto(s.resolvedUrls.local[0] + (process.env.LEVEL ? `?level=${process.env.LEVEL}` : '')); await p.waitForFunction(() => window.ola, null, { timeout: 90000 }); console.log('ready in', Date.now() - t0, 'ms');
for (const a of process.argv.slice(2)) {
  if (a === 'title') { await p.waitForTimeout(900); await p.screenshot({ path: '.shots/v_title.png' }); continue; }
  if (a.startsWith('js:')) { console.log(JSON.stringify(await p.evaluate(a.slice(3)))); continue; } if (a.startsWith('wait:')) { await p.waitForTimeout(+a.slice(5)); continue; }
  const [name, q, r] = a.split(':');
  if (q) await p.evaluate(([q, r]) => { const { game, ui, view, input } = ola; if (ui.state === 'title') { input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' }; ui.set('play'); } const at = q.split(',').map(Number), two = r ? r.split(',').map(Number) : [at[0] + 1.3, at[1] + 0.3]; [at, two].forEach(([x, z, up = 0.2], i) => { const g = game.players[i]; g.setActive(true); g.hop(); g.drop(); g.teleport(x, Math.max(ola.floorAt(x, z), -99) + up, z); g.yaw = 0.3 - i * 0.6; }); view.cut(); }, [q, r]);
  await p.waitForTimeout(1100); await p.screenshot({ path: `.shots/v_${name}.png` });
}
console.log(await p.evaluate(() => { const i = ola.view.renderer.info; return `${i.render.calls} calls, ${Math.round(i.render.triangles / 1000)}k tris, ${i.memory.geometries} geometries`; })); await b.close(); await s.close();
