import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const [,, n, f] = process.argv; const b = gunzipSync(readFileSync(`public/assets/${n}.pakz`)), l = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + l)); const r = v => Math.round(v * 100) / 100;
for (const k in h.models) { if (f && !k.match(f)) continue; const e = h.models[k]; console.log(k, 'lo', e.lo.map(r).join(','), 'sz', e.ext.map(r).join(','), (e.i / 3) + 't', e.meta ? JSON.stringify(e.meta) : ''); }
