import * as THREE from 'three';
import { clamp, smooth } from '../core/model';

/** The lie of the land of the winter level: heights, and what covers the ground, all worked out from a few shapes. */
export const HOUSE = { x0: -10.5, x1: 13.5, z0: 0, z1: 18, y: 0.6 };
/** The rooms are laid out as on the plan of the house, x -12..12 and z 0..18 with the front door on the left. This puts a spot of the plan where it stands in the village. */
export const indoors = (x: number, z: number): [number, number] => [x + 1.5, z];
/** In front of the door: a landing from z0 to z1, then steps down to z2. Street to the right, pigeons and hens to the left. */
export const STEPS = { x0: -12.45, x1: -10.65, z0: 6.6, z1: 9.8, z2: 12.3 };
export const ROAD = { z0: -11, z1: -4.5 }, OVAL = { x: 12, z: -38, half: 18, r: 17.5, lane: 5 }, HILL = { x: -51, z: -43, r: 14.5, h: 4.7 }, RINK = { x: -46, z: 27, rx: 11.5, rz: 7.5 };

// Distances in metres, positive inside.
const box = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => Math.min(x - x0, x1 - x, z - z0, z1 - z);
const oval = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => (1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) * Math.min(rx, rz);
const pill = (x: number, z: number, r: number) => r - Math.hypot(Math.max(0, Math.abs(x - OVAL.x) - OVAL.half), z - OVAL.z);
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

const asphalt = (x: number, z: number) => Math.max(box(x, z, -200, 200, ROAD.z0, ROAD.z1), box(x, z, -20.6, -16.4, -5, 27), box(x, z, -49.2, -45, -17.4, -10));
const garage = (x: number, z: number) => box(x, z, 5.4, 11.6, 18, 28.4);
const paving = (x: number, z: number) => Math.max(box(x, z, -200, 200, -13.5, -1.5), box(x, z, -14.2, -12.6, -2, 13), box(x, z, -14.2, -10.4, 12, 14.8), box(x, z, -12.6, -10.7, 14, 21), box(x, z, -16.8, 5.4, 19.4, 21.4), box(x, z, 4.8, 6.9, 21, 31), box(x, z, 5.2, 11.8, 17.4, 30.2), box(x, z, -42, -24.5, -2, 13.6), box(x, z, -42, -25, -17, -13), box(x, z, -3.4, 3.4, -21, -13), box(x, z, 24, 30, -21, -13));
const track = (x: number, z: number) => Math.min(pill(x, z, OVAL.r), -pill(x, z, OVAL.r - OVAL.lane));
const turf = (x: number, z: number) => box(x, z, -8, 32, -48.5, -27.5);
const forest = (x: number, z: number) => Math.max(box(x, z, -200, -28.5, -200, -27), box(x, z, -200, -50, -200, -15.4)) + (vn(x * 0.35, z * 0.35) - 0.5) * 2;
const soil = (x: number, z: number) => Math.max(box(x, z, 14.6, 28.6, 33.4, 35.4), box(x, z, 14.6, 28.6, 37, 39), box(x, z, 14.6, 28.6, 40.6, 42.6), oval(x, z, 7.6, 40.4, 5.4, 3.4));
const ice = (x: number, z: number) => oval(x, z, RINK.x, RINK.z, RINK.rx, RINK.rz);

/** How deep into a patch of snow a spot is. Swept ground keeps little of it, the forest keeps most. */
function snow(x: number, z: number) {
  const house = Math.max(box(x, z, HOUSE.x0, HOUSE.x1, HOUSE.z0, HOUSE.z1), garage(x, z), box(x, z, STEPS.x0, STEPS.x1, STEPS.z0, STEPS.z2)); if (house > 0.1) return -1;
  let k = 0.5; const mix = (d: number, to: number, w = 1) => { k += (to - k) * clamp(d / w + 0.5); };
  mix(forest(x, z), 0.4, 3); mix(box(x, z, -200, 200, -15.4, -13.5), 0.34); mix(pill(x, z, OVAL.r), 0.56); mix(turf(x, z), 0.54); mix(track(x, z), 0.65); mix(paving(x, z), 0.62); mix(asphalt(x, z), 0.72); mix(ice(x, z), 0.69); mix(soil(x, z), 0.52); mix(HILL.r - 2 - Math.hypot(x - HILL.x, z - HILL.z), 0.24, 3);
  if (x > 60 || x < -70 || z > 48 || z < -62) k = Math.min(k, 0.42);
  const n = vn(x * 0.17 + 3, z * 0.17 + 9) * 0.6 + vn(x * 0.43, z * 0.43 + 5) * 0.28 + vn(x * 1.1, z * 1.1) * 0.12; return Math.min((n - k) * 7, -house + 0.4);
}
export const snowAt = (x: number, z: number) => snow(x, z) > 0.1;
export const onIce = (x: number, z: number) => ice(x, z) > 0.2;
export const inWoods = (x: number, z: number) => forest(x, z) > 0;

function height(x: number, z: number, edge: number): number {
  if (x >= HOUSE.x0 + 0.5 && x <= HOUSE.x1 - 0.5 && z >= HOUSE.z0 + 0.5 && z <= HOUSE.z1 - 0.5) return HOUSE.y;
  if (x >= 5.5 && x <= 11.5 && z >= 18.5 && z <= 28.5) return -0.42 * clamp((28.5 - z) / 3.5);
  let y = 0; const f = clamp(forest(x, z) / 3) * clamp(edge / 4); if (f > 0) y += (vn(x * 0.22, z * 0.22) - 0.25) * 0.7 * f;
  const d = Math.hypot(x - HILL.x, z - HILL.z); y += HILL.h * smooth(HILL.r, 2, d) * clamp(edge / 4);
  return y;
}
/** Heights in millimetres on the same grid as the Spanish village. */
export function groundHeights(gx0: number, gz0: number, cell: number, nx: number, nz: number) {
  const h = new Int16Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) h[j * (nx + 1) + i] = Math.round(height(gx0 + i * cell, gz0 + j * cell, Math.min(i, j, nx - i, nz - j) * cell) * 1000); return h;
}
/** Two pictures of distances to the edge of every kind of ground; the shader turns them into crisp outlines. */
export function groundMasks(gx0: number, gz0: number, w: number, d: number): THREE.Texture[] {
  const k = 4, W = w * k, H = d * k, kinds = [[snow, asphalt, paving, soil], [track, turf, forest, ice]];
  return kinds.map(fs => {
    const a = new Uint8Array(W * H * 4); let n = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = gx0 + (i + 0.5) / k, z = gz0 + (j + 0.5) / k; for (const f of fs) a[n++] = Math.round(clamp(f(x, z) / 3.2 + 0.5) * 255); }
    const t = new THREE.DataTexture(a, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
  });
}
/** Body of the colour function for the winter ground. `c` writes a colour as GLSL. */
export const winter = (c: (hex: number) => string) => `
  vec4 a = texture2D(uP0, uv), b = texture2D(uP1, uv);
  vec3 col = mix(${c(0xaab27c)}, ${c(0xa0aa74)}, blot(p * 0.16, 0.52)); col = mix(col, ${c(0xb9b98a)}, blot(p * 0.24 + 40.0, 0.64));
  float tuft = step(0.92, h1(floor(p * 3.1))) * step(length(fract(p * 3.1) - 0.5), 0.17); col = mix(col, ${c(0x8c9a62)}, tuft);
  float mow = step(0.5, fract(p.x / 8.0)); vec3 lawn = mix(${c(0x8fb56b)}, ${c(0x86ad63)}, mow); lawn = mix(lawn, ${c(0x9dbd76)}, blot(p * 0.5, 0.72)); col = mix(col, lawn, edge(b.g));
  vec3 moss = mix(${c(0x8f8f62)}, ${c(0x84885a)}, blot(p * 0.25, 0.5)); moss = mix(moss, ${c(0xa98a5e)}, step(0.9, h1(floor(p * 4.0)))); moss = mix(moss, ${c(0x6f7d4c)}, blot(p * 0.45 + 9.0, 0.68)); col = mix(col, moss, edge(b.b));
  vec3 dirt = mix(${c(0x8a6a50)}, ${c(0x785a42)}, smoothstep(-0.15, 0.15, sin(p.y * 7.0 + 0.4 * sin(p.x * 1.3)))); col = mix(col, dirt, edge(a.a)); col = mix(col, ${c(0x6a4f3a)}, band(a.a, 0.07));
  col = mix(col, slabs(p, false), edge(a.b)); col = mix(col, ${c(0x8f8881)}, band(a.b, 0.07));
  vec3 as = mix(${c(0x8d8a96)}, ${c(0x85828f)}, blot(p * 0.12 + 3.0, 0.5)); as = mix(as, ${c(0x9d9aa6)}, step(0.95, h1(floor(p * 9.0)))); as = mix(as, ${c(0x777482)}, step(0.965, h1(floor(p * 8.0) + 50.0))); col = mix(col, as, edge(a.g)); col = mix(col, ${c(0xd8d2ca)}, band(a.g, 0.13));
  col = mix(col, mix(${c(0xc9694f)}, ${c(0xc06147)}, blot(p * 0.6, 0.5)), edge(b.r)); col = mix(col, ${c(0xf3ece2)}, band(b.r, 0.08)); float td = (b.r - 0.5) * 3.2; for (int i = 1; i < 3; i++) col = mix(col, ${c(0xf3ece2)}, step(0.0, td) * (1.0 - smoothstep(0.035, 0.06, abs(td - float(i) * 0.62 - 0.2))));
  vec3 rink = mix(${c(0xc4e4f0)}, ${c(0xb4daea)}, blot(p * 0.3, 0.5)); float cut = vn(p * vec2(0.5, 9.0) + vn(p * 0.4) * 6.0); rink = mix(rink, ${c(0xe8f6fb)}, smoothstep(0.86, 0.9, cut)); col = mix(col, rink, edge(b.a)); col = mix(col, ${c(0xf4f8fc)}, band(b.a, 0.3));
  float sd = (a.r - 0.5) * 3.2 + (vn(p * 3.2) - 0.5) * 0.16, aa = fwidth(sd) + 0.004, on = smoothstep(-aa, aa, sd);
  vec3 sn = mix(${c(0xf7fafd)}, ${c(0xeaf1f9)}, blot(p * 0.35 + 5.0, 0.58)); sn = mix(sn, ${c(0xffffff)}, step(0.975, h1(floor(p * 11.0)))); sn = mix(${c(0xd3e0ee)}, sn, smoothstep(0.03, 0.09, sd));
  col = mix(col, col * 0.86, (1.0 - smoothstep(0.0, 0.07, -sd)) * (1.0 - on)); return mix(col, sn, on);`;
