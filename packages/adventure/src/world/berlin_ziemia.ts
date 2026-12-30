import * as THREE from 'three';
import { clamp, smooth } from '../core/model';

/** Late-summer Berlin terrain: flat squares, wide boulevards, grassy parks, and the Spree river. */
export const SPREE = { z0: 23, z1: 35, y: -0.55, bed: -1.85 };
export const BRIDGE = { x: -2, hw: 3.7, z0: 20.6, z1: 37.4 };
export const CROSS = { x: -2, hw: 3.0, z0: -5.2, z1: 1.4 };
export const METRO = { x0: -57, x1: 57, z0: 3.4, z1: 10.6, floor: -3.6, plat: -3.2, ceil: -0.32 };
export const METRO_STATIONS = [
  { id: 'kiez', name: 'U MAUERPARK', x: -38, stairX: -28.5, color: 0x2d8a84, accent: 0x5cc2b8 },
  { id: 'mitte', name: 'U MITTE', x: -9, stairX: 5.5, color: 0xe6b422, accent: 0xf9dc72 },
  { id: 'alex', name: 'U ALEX', x: 31, stairX: 40.5, color: 0x4b9963, accent: 0x8ad19c }
] as const;
export const inMetro = (x: number, z: number) =>
  x > METRO.x0 - 0.6 && x < METRO.x1 + 0.6 && z > METRO.z0 - 0.5 && z < METRO.z1 + 0.5;
/** Twin-track underground U-Bahn loop (eastbound south track z = 9.55, westbound north track z = 4.45). */
export const UBAHN_LOOP: [number, number][] = [
  [-48, 9.55], [-9, 9.55], [32, 9.55], [48, 9.55],
  [53, 8.75], [54.6, 7.0], [53, 5.25],
  [48, 4.45], [32, 4.45], [-9, 4.45], [-48, 4.45],
  [-53, 5.25], [-54.6, 7.0], [-53, 8.75]
];

const box = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => Math.min(x - x0, x1 - x, z - z0, z1 - z);
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z);
  let u = x - i, v = z - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

/** Kiez road running east-west (north-south crossing axis is now a warm cobblestone promenade). */
const asphalt = (x: number, z: number) => box(x, z, -120, 120, -5, 1);
/** Paved plazas: Brandenburg Gate square, Alexanderplatz, sidewalks, crossing promenade, Spree banks & Mauerpark stage apron. */
const paving = (x: number, z: number) => Math.max(
  box(x, z, -120, 120, -14, -5),
  box(x, z, -120, 120, 1, 14.5),
  box(x, z, -5.6, 1.6, 1, 22.8),
  box(x, z, -5.6, 1.6, 35.2, 45),
  box(x, z, -24, 14, -58, -14),
  box(x, z, 16, 63, -58, -14),
  box(x, z, -55, -36, 12, 22.6),
  box(x, z, 10, 62, 14.2, 23.4),
  box(x, z, -6, 63, 35, 39.2)
);
/** Parks: Tiergarten (NW) & Mauerpark (SW). */
const lawn = (x: number, z: number) => Math.max(
  box(x, z, -66, -24.5, -60, -14.5),
  box(x, z, -66, -20, 12, 22.8),
  box(x, z, -66, -20, 35.2, 46),
  box(x, z, -20, -6.2, 12.5, 22.8),
  box(x, z, -19.5, -6.2, 35.2, 46)
);
/** Beach bar sand along the Spree south bank. */
const sand = (x: number, z: number) => Math.max(
  box(x, z, 6, 46, 35.2, 43.5),
  box(x, z, -18, -7, 35.8, 42.5)
);
/** Spree river channel running east-west across the south of the map. */
const river = (x: number, z: number) => {
  const bend = Math.sin(x * 0.032) * 0.45;
  return Math.min(z - (SPREE.z0 + bend), (SPREE.z1 + bend) - z);
};
export const inSpree = (x: number, z: number) => river(x, z) > 0 && Math.abs(x - BRIDGE.x) > BRIDGE.hw - 0.1;
export const spreeDist = river;

function height(x: number, z: number, edge: number): number {
  const m = box(x, z, METRO.x0, METRO.x1, METRO.z0, METRO.z1);
  if (m > -0.6) return METRO.floor * smooth(-0.45, 0.2, m);
  const r = river(x, z);
  if (r > -1.0) {
    // Keep the bridge footprint solid and flat at y = 0 under the Oberbaum bridge mesh (which sits cleanly over the water).
    const onBridge = Math.abs(x - BRIDGE.x) < BRIDGE.hw + 0.6;
    if (!onBridge) {
      // Soften the beach-bar south bank so kids can wade in and out; keep steep banks elsewhere so nav stops NPCs cleanly.
      const beachEdge = x > 9 && x < 39 && z > 33.4 && z < 36.2;
      return SPREE.bed * (beachEdge ? smooth(-0.5, 1.4, r) : smooth(-0.3, 0.9, r));
    }
  }
  const park = clamp(lawn(x, z) / 2.5) * clamp(edge / 4);
  if (park > 0 && z < -14) return (vn(x * 0.14, z * 0.14) - 0.45) * 0.12 * park;
  return 0;
}

export function berlinHeights(gx0: number, gz0: number, cell: number, nx: number, nz: number) {
  const h = new Int16Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = gx0 + i * cell, z = gz0 + j * cell;
      h[j * (nx + 1) + i] = Math.round(height(x, z, Math.min(i, j, nx - i, nz - j) * cell) * 1000);
    }
  }
  return h;
}

export function berlinMasks(gx0: number, gz0: number, w: number, d: number): THREE.Texture[] {
  const k = 4, W = w * k, H = d * k;
  const kinds = [[lawn, sand, asphalt, paving], [river, (x: number, z: number) => box(x, z, -24, 14, -58, -14), (x: number, z: number) => box(x, z, 16, 63, -58, -14), () => -10]];
  return kinds.map(fs => {
    const a = new Uint8Array(W * H * 4);
    let n = 0;
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const x = gx0 + (i + 0.5) / k, z = gz0 + (j + 0.5) / k;
        for (const f of fs) a[n++] = Math.round(clamp(f(x, z) / 3.2 + 0.5) * 255);
      }
    }
    const t = new THREE.DataTexture(a, W, H, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
  });
}

/** GLSL ground colour body for late-summer golden-hour Berlin. */
export const berlinGround = (c: (hex: number) => string) => `
  vec4 a = texture2D(uP0, uv), b = texture2D(uP1, uv);
  // Warm golden-green late-summer city lawn base
  vec3 col = mix(${c(0xa9be6e)}, ${c(0x98b261)}, blot(p * 0.16, 0.52));
  vec3 grass = mix(${c(0x8db45c)}, ${c(0x7fa852)}, blot(p * 0.22 + 12.0, 0.52));
  grass = mix(grass, ${c(0xa4c66c)}, blot(p * 0.35 + 4.0, 0.68));
  float tuft = step(0.93, h1(floor(p * 3.2))) * step(length(fract(p * 3.2) - 0.5), 0.17);
  grass = mix(grass, ${c(0x6d9645)}, tuft);
  col = mix(col, grass, edge(a.r));
  col = mix(col, ${c(0x84a558)}, band(a.r, 0.08));
  // Sandy beach bar along the Spree south bank
  vec3 sd = mix(${c(0xf2dfb2)}, ${c(0xe6cf9a)}, blot(p * 0.25, 0.5));
  sd = mix(sd, ${c(0xf8e9c6)}, step(0.95, h1(floor(p * 7.0))));
  col = mix(col, sd, edge(a.g));
  // Cobblestone / light-granite Berlin sidewalks & plazas
  vec3 pv = slabs(p, false);
  col = mix(col, pv, edge(a.a));
  col = mix(col, ${c(0x958f88)}, band(a.a, 0.09));
  // Pariser Platz warm sandstone pattern (Brandenburg Gate square)
  vec2 idq; float tq = tile(p, vec2(1.2), 0.02, 0.5, idq);
  vec3 sq = mix(${c(0xd5cab2)}, ${c(0xe3d9c3)}, h1(idq + 3.0));
  col = mix(col, mix(${c(0xb4aa97)}, sq, tq), edge(b.g));
  // Alexanderplatz geometric world-square tiles
  vec2 ida; float ta = tile(p, vec2(1.0), 0.025, 0.0, ida);
  vec3 ax = mod(ida.x + ida.y, 2.0) < 0.5 ? ${c(0xcfc8be)} : ${c(0xb9b2a8)};
  col = mix(col, mix(${c(0x958e85)}, ax, ta), edge(b.b));
  // Asphalt Kiez street with crisp dashed centreline & crosswalk zebra stripes at x = -2
  vec3 as = mix(${c(0x6a6772)}, ${c(0x5e5b66)}, blot(p * 0.14 + 3.0, 0.5));
  as = mix(as, ${c(0x787580)}, step(0.95, h1(floor(p * 9.0))));
  float roadMask = edge(a.b);
  col = mix(col, as, roadMask);
  col = mix(col, ${c(0xd8d2c6)}, band(a.b, 0.14));
  // Dashed centreline along z = -2 + crisp stop lines flanking the zebra crossing
  float dash = step(0.45, fract(p.x / 3.4)) * (1.0 - step(0.11, abs(p.y + 2.0))) * step(4.2, abs(p.x + 2.0));
  col = mix(col, ${c(0xf3ede0)}, dash * roadMask);
  float stopBar = step(abs(abs(p.x + 2.0) - 3.6), 0.14) * step(abs(p.y + 2.0), 2.5);
  col = mix(col, ${c(0xf7f3ea)}, stopBar * roadMask);
  // Subtle red brick crossing approach strip on north-south axis
  float prom = step(abs(p.x + 2.0), 3.1) * step(1.2, p.y) * step(p.y, 22.6);
  vec2 idp; float tp = tile(p, vec2(0.85, 0.85), 0.03, 0.5, idp);
  vec3 redWalk = mix(${c(0xc9b59d)}, ${c(0xd8c7b0)}, h1(idp + 7.0));
  col = mix(col, mix(${c(0xa29382)}, redWalk, tp), prom * 0.65);
  // Iconic wide zebra crossing at x = -2 (z: -5..1)
  float onZebra = step(abs(p.x + 2.0), 2.8) * step(p.y, 0.8) * step(-4.8, p.y);
  float stripe = step(0.45, fract((p.x + 5.0) / 0.88));
  col = mix(col, ${c(0xf7f3ea)}, onZebra * stripe * roadMask);
  // Sandy-brown Spree riverbed & stone embankment lip
  float rd = edge(b.r);
  vec3 bed = mix(${c(0x889993)}, ${c(0x6b8280)}, blot(p * 0.3, 0.5));
  col = mix(col, ${c(0xb7b0a4)}, band(b.r, 0.22));
  col = mix(col, bed, rd);
  // Dark speckled railway ballast inside the underground U-Bahn trench
  if (w.y < -1.8 && p.y < 14.0) {
    vec3 bal = mix(${c(0x44424c)}, ${c(0x53505c)}, blot(p * 0.5, 0.5));
    float grav = step(0.84, h1(floor(p * 11.0)));
    bal = mix(bal, ${c(0x696573)}, grav);
    col = bal;
  }
  return col;`;
