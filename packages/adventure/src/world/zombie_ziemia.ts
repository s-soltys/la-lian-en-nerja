import * as THREE from 'three';
import { clamp, smooth } from '../core/model';

/** Shared world coordinates for the kid-friendly Zombie World (Beach + Forest + Plaza + Safehouse). */
export const Z_SEA = -2.2;
export const Z_SAFE_CABIN = { x: 0, z: -19.5 };
export const Z_SAFE_ZONES = {
  camp: { id: 'camp' as const, x0: -14.2, x1: 13.5, z0: -24.5, z1: -8.2, cx: -0.35, cz: -16.35, r: 12.5 },
  beach: { id: 'beach' as const, cx: 34, cz: 23, r: 6.5 },
  forest: { id: 'forest' as const, cx: -52, cz: -36, r: 7.0 }
};

export const Z_ALARM_PADS: [number, number][] = [[-10, 4], [18, -2], [38, -2], [-22, -2]];
export const Z_SIRENS: [number, number][] = [[14, -6], [30, -4], [-18, -6], [42, 12]];
export const Z_PUMPS: [number, number][] = [[9.5, -10.5], [4, 25.5], [32, -16]];
export const Z_SHROOMS: [number, number][] = [[-44, -22], [-39, -30], [-48, -28], [-34, -36], [-56, -24]];
export const Z_LANTERNS: [number, number][] = [[-12, -9], [-20, -18], [-44, -44], [24, -26], [38, 18], [52, -34], [-52, 20]];
export const Z_GARDEN_BEDS: [number, number][] = [[-8.5, -12.5], [-4.5, -12.5], [7.5, -12.5]];

export const Z_TOMB = { x: -62, z: -46 };
export const Z_TOWER = { x: 46, z: -40 };
export const Z_LAB = { x: 28, z: -30, cx: 29.95, cz: -28.55 };
export const Z_DISCO = { x: 48, z: 4 };
export const Z_SHIP = { x: -50, z: 28, cx: -47, cz: 29 };
export const Z_BOAT_SPAWN: [number, number, number][] = [
  [15.5, 34.5, -Math.PI / 2],
  [8.5, 35.5, Math.PI / 2]
];

export const Z_POND = { x: -26, z: 10, rx: 5.2, rz: 3.8, y: -0.25 };

/** Returns which safe zone contains (x, z) expanded by `pad`, or null if outside all safe zones. */
export function inSafeZone(x: number, z: number, pad = 0): 'camp' | 'beach' | 'forest' | null {
  const c = Z_SAFE_ZONES.camp;
  if (x >= c.x0 - pad && x <= c.x1 + pad && z >= c.z0 - pad && z <= c.z1 + pad) return 'camp';
  const b = Z_SAFE_ZONES.beach;
  if (Math.hypot(x - b.cx, z - b.cz) <= b.r + pad) return 'beach';
  const f = Z_SAFE_ZONES.forest;
  if (Math.hypot(x - f.cx, z - f.cz) <= f.r + pad) return 'forest';
  return null;
}

/** Pushes a point inside any expanded safe zone cleanly outside its nearest edge or rim. */
export function safePush(x: number, z: number, pad = 0.85): { x: number; z: number; zone: 'camp' | 'beach' | 'forest' } | null {
  const c = Z_SAFE_ZONES.camp;
  if (x >= c.x0 - pad && x <= c.x1 + pad && z >= c.z0 - pad && z <= c.z1 + pad) {
    const dl = x - (c.x0 - pad), dr = (c.x1 + pad) - x, dt = z - (c.z0 - pad), db = (c.z1 + pad) - z;
    const m = Math.min(dl, dr, dt, db);
    if (m === db) return { x, z: c.z1 + pad + 0.05, zone: 'camp' };
    if (m === dt) return { x, z: c.z0 - pad - 0.05, zone: 'camp' };
    if (m === dl) return { x: c.x0 - pad - 0.05, z, zone: 'camp' };
    return { x: c.x1 + pad + 0.05, z, zone: 'camp' };
  }
  for (const zone of [Z_SAFE_ZONES.beach, Z_SAFE_ZONES.forest]) {
    const dx = x - zone.cx, dz = z - zone.cz, d = Math.hypot(dx, dz), R = zone.r + pad;
    if (d <= R) {
      const nx = d > 1e-4 ? dx / d : 0, nz = d > 1e-4 ? dz / d : 1;
      return { x: zone.cx + nx * (R + 0.05), z: zone.cz + nz * (R + 0.05), zone: zone.id };
    }
  }
  return null;
}

const box = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => Math.min(x - x0, x1 - x, z - z0, z1 - z);
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z);
  let u = x - i, v = z - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

/** Flat shoreline bend so Z_SEA = -2.2 laps naturally along z ≈ 29. */
const shoreZ = (x: number) => 28.25 + Math.sin(x * 0.065) * 0.35;

// Signed-distance-style masks (positive = inside region)
const forestMask = (x: number, z: number) => box(x, z, -84, -18, -66, -7.2);
const sandMask = (x: number, z: number) => z - (20.8 + Math.sin(x * 0.08) * 0.65);
const asphaltMask = (x: number, z: number) => box(x, z, -80, 80, -4, 3);
const cobbleMask = (x: number, z: number) => Math.max(
  // Bubble Plaza & Kiez sidewalks/avenues
  box(x, z, 15.5, 68, -21, -4.2),
  box(x, z, 15.5, 66, 3.2, 16.5),
  box(x, z, 27, 33, 3.0, 20.9),
  box(x, z, -17, 16, 3.2, 14),
  box(x, z, -17, 16, -7.8, -4.2),
  box(x, z, 20, 42, -35, -20.5),
  box(x, z, 39, 54, -47, -33),
  // West park central footpath
  box(x, z, -44, -17, 3.2, 6.2),
  box(x, z, -28, -24, -7.2, 4.5)
);
const safeGardenMask = (x: number, z: number) => box(x, z, -14.2, 13.5, -24.5, -8.2);
const gardenPathMask = (x: number, z: number) => Math.max(
  box(x, z, -1.65, 1.65, -16.4, -3.5),
  box(x, z, -15.5, 16.0, -17.6, -15.2),
  box(x, z, -10.5, 10.5, -14.2, -12.6)
);
const soilMask = (x: number, z: number) => Math.max(
  ...Z_GARDEN_BEDS.map(([bx, bz]) => box(x, z, bx - 1.75, bx + 1.75, bz - 1.15, bz + 1.15)),
  // Pumpkin patch & cozy graveyard soil
  box(x, z, -66, -57, -51, -41.5),
  box(x, z, -63, -53, -29, -19.5)
);
const pondMask = (x: number, z: number) => (1 - Math.hypot((x - Z_POND.x) / Z_POND.rx, (z - Z_POND.z) / Z_POND.rz)) * 4.2;

function flatSpot(x: number, z: number, cx: number, cz: number, r: number) {
  return 1 - smooth(r, r + 2.8, Math.hypot(x - cx, z - cz));
}

function height(x: number, z: number, edge: number): number {
  // Nerja cove beach slope down to sea floor (-3.8) so Z_SEA = -2.2 laps along z ≈ 29
  if (z > 27.0) {
    // Keep shipwreck fort boarding zone on -x flat and walkable
    const shipPad = clamp(1 - smooth(3.6, 5.4, Math.hypot((x - (Z_SHIP.x - 1.8)) / 1.4, z - 27.6)));
    const sz = shoreZ(x);
    const seaDrop = smooth(sz - 0.1, sz + 1.9, z);
    const seaBed = -3.8 * seaDrop * (1 - shipPad * 0.92);
    if (z > 28.0) return seaBed;
    return seaBed;
  }

  // West Park duck pond basin (-26, 10), bed at -0.95
  const pd = Math.hypot((x - Z_POND.x) / Z_POND.rx, (z - Z_POND.z) / Z_POND.rz);
  if (pd < 1.25) return -0.95 * (1 - smooth(0.42, 1.18, pd));

  // Flat Safehouse & Garden plateau, Town Plaza, Avenue, Beach dry sand, and West Park core
  if (x >= -15.5 && x <= 14.5 && z >= -25.5 && z <= -7.5) return 0;
  if (z >= -5.5 && z <= 21.5 && x >= -76) return 0;
  if (x >= 14.0 && z >= -48.5 && z <= 21.5) return 0;

  // Gentle mossy forest hills (NW), kept flat at landmarks, safe post, graveyard, coop, picnic & shrooms
  const fm = clamp(forestMask(x, z) / 4.5) * clamp(edge / 4);
  if (fm > 0) {
    let keep = 0;
    keep = Math.max(keep, flatSpot(x, z, Z_SAFE_ZONES.forest.cx, Z_SAFE_ZONES.forest.cz, 7.6));
    keep = Math.max(keep, flatSpot(x, z, -36, -42, 4.5));
    keep = Math.max(keep, flatSpot(x, z, -32, -26, 4.2));
    keep = Math.max(keep, flatSpot(x, z, Z_TOMB.x, Z_TOMB.z, 5.2));
    for (const [sx, sz] of Z_SHROOMS) keep = Math.max(keep, flatSpot(x, z, sx, sz, 2.2));
    const hill = (vn(x * 0.09 + 3.1, z * 0.09 - 1.7) * 0.7 + vn(x * 0.19 - 5.2, z * 0.19 + 4.3) * 0.3 - 0.35) * 0.65;
    return Math.max(0, hill) * fm * (1 - keep);
  }
  return 0;
}

export function zombieHeights(gx0: number, gz0: number, cell: number, nx: number, nz: number) {
  const h = new Int16Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = gx0 + i * cell, z = gz0 + j * cell;
      h[j * (nx + 1) + i] = Math.round(height(x, z, Math.min(i, j, nx - i, nz - j) * cell) * 1000);
    }
  }
  return h;
}

export function zombieMasks(gx0: number, gz0: number, w: number, d: number): THREE.Texture[] {
  const k = 4, W = w * k, H = d * k;
  const groups = [
    [forestMask, sandMask, asphaltMask, cobbleMask],
    [safeGardenMask, gardenPathMask, soilMask, pondMask]
  ];
  return groups.map(fs => {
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

/** GLSL ground colour body for the lush, sunny-spooky Zombie World. */
export const zombieGround = (c: (hex: number) => string) => `
  vec4 a = texture2D(uP0, uv), b = texture2D(uP1, uv);
  // 1. Emerald meadow base with soft organic variation
  vec3 col = mix(${c(0x6fb45b)}, ${c(0x5ea34f)}, blot(p * 0.16, 0.52));
  col = mix(col, ${c(0x88c969)}, blot(p * 0.25 + 14.0, 0.68));
  col = mix(col, ${c(0x559648)}, blot(p * 0.75 + 3.0, 0.76) * 0.45);
  // 2. Mossy pine forest floor (NW)
  vec3 moss = mix(${c(0x467948)}, ${c(0x3a673f)}, blot(p * 0.2 + 7.0, 0.5));
  moss = mix(moss, ${c(0x69884c)}, blot(p * 0.34 - 5.0, 0.66));
  moss = mix(moss, ${c(0x6a5a3f)}, blot(p * 0.62 + 11.0, 0.78) * 0.38);
  col = mix(col, moss, edge(a.r));
  // 3. Safe Garden manicured emerald lawn
  vec3 lawn = mix(${c(0x7ccc64)}, ${c(0x6dbe59)}, blot(p * 0.28 + 2.0, 0.5));
  float stripe = step(0.5, fract(p.x * 0.45));
  lawn = mix(lawn, ${c(0x8ad56e)}, stripe * 0.22);
  col = mix(col, lawn, edge(b.r));
  col = mix(col, ${c(0xf3d46b)}, band(b.r, 0.12));
  // 4. Warm cobblestones (Bubble Plaza & Kiez)
  vec3 pv = slabs(p, false);
  vec3 warmPv = mix(pv, ${c(0xd7cbb8)}, 0.35);
  col = mix(col, warmPv, edge(a.a));
  col = mix(col, ${c(0x9b9286)}, band(a.a, 0.09));
  // 5. Garden & safe-house warm flagstone path
  vec2 idg; float tg = tile(p, vec2(0.88, 0.68), 0.025, 0.5, idg);
  vec3 gp = mix(${c(0xdfd0b2)}, ${c(0xecdec3)}, h1(idg + 11.0));
  col = mix(col, mix(${c(0xa99e86)}, gp, tg), edge(b.g));
  // 6. Dark soil mulch (garden beds, pumpkin patch, graveyard)
  vec3 soil = mix(${c(0x6e4f38)}, ${c(0x5b3f2c)}, blot(p * 0.45 + 3.0, 0.52));
  soil = mix(soil, ${c(0x805d42)}, blot(p * 0.85 + 9.0, 0.72) * 0.45);
  col = mix(col, soil, edge(b.b));
  col = mix(col, ${c(0x4c3424)}, band(b.b, 0.08));
  // 7. Asphalt avenue with crisp dashed white center stripe
  vec3 as = mix(${c(0x5b5866)}, ${c(0x514e5c)}, blot(p * 0.14 + 3.0, 0.5));
  as = mix(as, ${c(0x676371)}, blot(p * 0.55 + 8.0, 0.74) * 0.35);
  float roadMask = edge(a.b);
  col = mix(col, as, roadMask);
  col = mix(col, ${c(0xd6d0c4)}, band(a.b, 0.13));
  float dash = step(0.45, fract(p.x / 3.4)) * (1.0 - step(0.11, abs(p.y + 0.5)));
  col = mix(col, ${c(0xf6f2e8)}, dash * roadMask * step(abs(p.y + 0.5), 1.0));
  // Crosswalk stripes linking safe garden path to plaza south
  float cross = step(abs(p.x), 2.1) * step(-3.6, p.y) * step(p.y, 2.6) * step(0.46, fract((p.x + 2.4) / 0.82));
  col = mix(col, ${c(0xf6f2e8)}, cross * roadMask);
  // 8. Golden Nerja sand with wet shoreline band near Z_SEA (-2.2)
  vec3 sd = mix(${c(0xf4dfb0)}, ${c(0xe8cd93)}, blot(p * vec2(0.24, 0.45), 0.52));
  sd = mix(sd, ${c(0xf8e9c6)}, blot(p * 0.34 + 19.0, 0.7));
  sd = mix(sd, ${c(0xdec08a)}, blot(p * 0.75 + 2.0, 0.78) * 0.4);
  if (w.y < -1.1) {
    float wet = smoothstep(-1.1, -2.15, w.y);
    sd = mix(sd, ${c(0xc5a370)}, wet);
  }
  if (w.y < -2.35) {
    sd = mix(sd, ${c(0x6baeb6)}, smoothstep(-2.35, -3.5, w.y) * 0.55);
  }
  col = mix(col, sd, edge(a.g));
  // 9. West Park duck pond bed
  float pdm = edge(b.a);
  vec3 pbed = mix(${c(0x7fa39c)}, ${c(0x5f8580)}, blot(p * 0.38, 0.5));
  col = mix(col, ${c(0xa9a28d)}, band(b.a, 0.16));
  col = mix(col, pbed, pdm);
  return col;`;
