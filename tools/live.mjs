/** Loads the published game once and reports errors: node tools/live.mjs */
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && bad.push(m.text()));
const t = Date.now(); await p.goto('https://s-soltys.github.io/la-lian-en-nerja/?' + t); await p.waitForFunction(() => window.ola, null, { timeout: 90000 }); console.log('ready in', Date.now() - t, 'ms;', await p.title(), bad); await p.waitForTimeout(1500); await p.screenshot({ path: '.shots/live.png' }); await b.close();
