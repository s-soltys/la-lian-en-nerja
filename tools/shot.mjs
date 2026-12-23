// node tools/shot.mjs <out.png> "<query for gallery.html>"   (starts its own dev server)
import { chromium } from 'playwright'; import { createServer } from 'vite';
const [out, query = '', w = 1500, h = 1000] = process.argv.slice(2);
const s = await createServer({ server: { port: 0 }, logLevel: 'error', configFile: false, base: '/' }); await s.listen(); const url = s.resolvedUrls.local[0];
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto(`${url}gallery.html?w=${w}&h=${h}&${query}`); await p.waitForFunction(() => document.title.startsWith('ready'), null, { timeout: 60000 }); console.log(await p.title()); await p.screenshot({ path: out }); await b.close(); await s.close();
