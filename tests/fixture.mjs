import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm', '.pakz': 'application/octet-stream', '.bin': 'application/octet-stream', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
/** Serves the production build under a sub-path, exactly like GitHub Pages does. */
export async function open({ width = 1280, height = 720, level = '' } = {}) {
  const server = createServer(async (q, r) => {
    const raw = new URL(q.url, 'http://x').pathname.replace(/^\/la-lian-en-nerja/, '') || '/';
    const rel = raw.endsWith('/') ? `${raw}index.html` : raw;
    try { const b = await readFile(join('dist', rel)); r.writeHead(200, { 'content-type': types[extname(rel)] ?? 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); }
  }).listen(0);
  await new Promise(r => server.once('listening', r));
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width, height } }), errors = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  // A pretend gamepad list the tests can press buttons on.
  await page.addInitScript(() => {
    window.pads = [];
    navigator.getGamepads = () => window.pads;
    window.addPair = () => window.pads.push({ index: 0, id: 'Joy-Con (L+R) (STANDARD GAMEPAD Vendor: 057e Product: 200e)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  });
  await page.goto(`http://localhost:${server.address().port}/la-lian-en-nerja/adventure/${level && `?level=${level}`}`);
  await page.waitForFunction(() => window.ola, null, { timeout: 40000 });
  return { page, errors, close: async () => { await browser.close(); server.close(); } };
}
export const press = (page, i, on = true) => page.evaluate(([i, on]) => { window.pads[0].buttons[i] = { pressed: on, value: +on }; }, [i, on]);
export const tap = async (page, i) => { await press(page, i); await page.waitForTimeout(90); await press(page, i, false); await page.waitForTimeout(60); };
