import { clamp } from '../core/model';

/** The floor of the children's room, for somebody nine centimetres tall: where everything lies, how high, and what it is made of. */
export const BED = { x: -41, z: -27, w: 26, d: 21.4, top: 5.3 };
export const RUG = { x: 0, z: 0, hx: 20.4, hz: 13.6 }, RING = { hx: 14, hz: 9, r: 4.5 };
export const DINO = { x: -42.5, z: 2.5, rx: 12.5, rz: 10.5 }, VOLCANO = { x: -47, z: -1.6 };
export const TUB = { x: -44.5, z: 25.5, r: 6.4, deep: 1.05, y: -0.12 };
export const PAPER = { x: -22.5, z: 27.6, hx: 10, hz: 6.2 };
export const FORT = { x0: 35.4, x1: 55, z0: -25, z1: -4 };
export const MUSIC = { x: 42.5, z: 21, r: 12.6 };
export const START_TOY: [number, number][] = [[19.4, 25.4], [21.8, 25.2]];

const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const oval = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => (1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) * Math.min(rx, rz);

function height(x: number, z: number): number {
  const t = Math.hypot(x - TUB.x, z - TUB.z); if (t < TUB.r + 0.3) return -TUB.deep * clamp((TUB.r + 0.1 - t) / 1.6);
  const d = oval(x, z, DINO.x, DINO.z, DINO.rx, DINO.rz); if (d <= 0) return 0;
  const cone = Math.hypot(x - VOLCANO.x, z - VOLCANO.z); return (0.12 + vn(x * 0.27 + 4, z * 0.27) * 1.25 * clamp((cone - 4.6) / 2.5)) * clamp(d / 2.2);
}
export function floorHeights(gx0: number, gz0: number, cell: number, nx: number, nz: number, flat: boolean) {
  const h = new Int16Array((nx + 1) * (nz + 1)); if (!flat) for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) h[j * (nx + 1) + i] = Math.round(height(gx0 + i * cell, gz0 + j * cell) * 1000); return h;
}
const n1 = (v: number) => v.toFixed(2);
/** Body of the colour function for the floor. `c` writes a colour as GLSL; everything is drawn from distances, so edges stay crisp. */
export const carpet = (c: (hex: number) => string) => `
  float aw = max(fwidth(p.x), fwidth(p.y)) * 0.8 + 0.004;
  #define ON(d) smoothstep(-aw, aw, (d))
  #define RR(q, b, r) (length(max(abs(q) - (b) + (r), 0.0)) + min(max(abs((q).x) - (b).x + (r), abs((q).y) - (b).y + (r)), 0.0) - (r))
  // Oak boards as wide as a street.
  float row = floor(p.y / 1.7), at = p.x + h1(vec2(row, 3.0)) * 15.0, n = h1(vec2(row, floor(at / 15.0))); vec2 f = vec2(mod(at, 15.0), mod(p.y, 1.7));
  vec3 col = n < 0.3 ? ${c(0xe0b27c)} : n < 0.6 ? ${c(0xdaa970)} : n < 0.85 ? ${c(0xe5ba88)} : ${c(0xd3a067)};
  float grain = vn(vec2(at * 0.22 + n * 40.0, p.y * 3.2 + n * 17.0)); col = mix(col, col * 0.93, smoothstep(0.62, 0.7, grain)); col = mix(col, col * 0.88, smoothstep(0.88, 0.92, vn(vec2(at * 0.5, p.y * 2.2) + n * 9.0)));
  col = mix(${c(0xa97a4a)}, col, smoothstep(0.03, 0.03 + aw * 1.5, min(min(f.x, 15.0 - f.x), min(f.y, 1.7 - f.y))));
  // The street rug.
  vec2 q = p - vec2(${n1(RUG.x)}, ${n1(RUG.z)}); float d = RR(q, vec2(${n1(RUG.hx)}, ${n1(RUG.hz)}), 1.4);
  if (d < 0.9) {
    float fringe = step(abs(q.y), ${n1(RUG.hz - 0.6)}) * step(0.45, fract(p.y * 2.4)) * ON(0.75 - d) * step(${n1(RUG.hx - 0.2)}, abs(q.x)); col = mix(col, ${c(0xf4ead2)}, fringe);
    vec3 g = mix(${c(0x8fc06a)}, ${c(0x86b862)}, step(0.5, fract((p.x + p.y) * 0.25))); float ring = abs(RR(q, vec2(${n1(RING.hx)}, ${n1(RING.hz)}), ${n1(RING.r)})), way = min(ring, min(max(abs(q.x) - 0.0, abs(q.y) - ${n1(RING.hz)}), max(abs(q.y), abs(q.x) - ${n1(RING.hx)})));
    float cross0 = min(abs(q.x) + step(${n1(RING.hz)}, abs(q.y)) * 99.0, abs(q.y) + step(${n1(RING.hx)}, abs(q.x)) * 99.0); float road = min(ring, cross0);
    g = mix(g, ${c(0xe9dcc0)}, ON(2.75 - road)); g = mix(g, ${c(0x77747f)}, ON(2.1 - road));
    float along = ring < 0.09 ? atan(q.y * 1.5, q.x) * 11.0 : (abs(q.x) < 0.09 ? q.y : q.x), dash = step(0.5, fract(along * 0.42)); if (max(abs(q.x), abs(q.y)) > 2.6) g = mix(g, ${c(0xf7f1e4)}, dash * max(ON(0.09 - ring), ON(0.09 - cross0) * step(2.3, ring)));
    for (int i = 0; i < 4; i++) { vec2 z = i < 2 ? vec2(abs(q.x) - 4.2, q.y) : vec2(abs(q.y) - 4.0, q.x); g = mix(g, ${c(0xf7f1e4)}, step(abs(z.x), 0.75) * step(abs(z.y), 1.9) * step(0.5, fract(z.y * 1.05 + 0.25))); }
    float pond = length((q - vec2(-6.9, 4.6)) / vec2(2.3, 1.4)); g = mix(g, ${c(0x6cb9d8)}, 1.0 - smoothstep(0.97, 1.0 + aw, pond)); vec2 star = q - vec2(7.2, -4.6); g = mix(g, ${c(0x77b055)}, ON(1.5 - length(star)));
    g *= 0.965 + 0.035 * step(0.5, fract(p.x * 6.0)) * step(0.5, fract(p.y * 6.0)); g = mix(g, ${c(0xd8483f)}, ON(d + 0.55)); g = mix(g, ${c(0xf4ead2)}, ON(d + 0.18)); col = mix(col, g, ON(-d)); col = mix(col, col * 0.8, (1.0 - ON(-d)) * (1.0 - smoothstep(0.0, 0.22, d)) * 0.6);
  }
  // Green fleece where the dinosaurs live.
  float e = (length((p - vec2(${n1(DINO.x)}, ${n1(DINO.z)})) / vec2(${n1(DINO.rx)}, ${n1(DINO.rz)})) - 1.0) * ${n1(DINO.rz)} + 0.35 * sin(p.x * 1.3) * sin(p.y * 1.1);
  if (e < 0.4) { vec3 g = mix(${c(0x8cbf5f)}, ${c(0x7fb356)}, blot(p * 0.32, 0.5)); g = mix(g, ${c(0xa3cf74)}, blot(p * 0.55 + 7.0, 0.66)); g = mix(g, ${c(0x6fa24c)}, step(0.9, h1(floor(p * 2.2))) * step(length(fract(p * 2.2) - 0.5), 0.2)); float w1 = abs(p.y - 3.4 - 1.6 * sin(p.x * 0.32)); g = mix(g, ${c(0xe3cf95)}, ON(0.8 - w1) * step(${n1(DINO.x - 6)}, p.x)); g = mix(g, ${c(0x5f9242)}, ON(e + 0.3)); col = mix(col, g, ON(-e)); }
  // A sheet of drawing paper.
  vec2 u = p - vec2(${n1(PAPER.x)}, ${n1(PAPER.z)}); u = vec2(u.x * 0.998 + u.y * 0.06, u.y * 0.998 - u.x * 0.06); float s = RR(u, vec2(${n1(PAPER.hx)}, ${n1(PAPER.hz)}), 0.05);
  if (s < 0.3) { col = mix(col, col * 0.82, ON(0.14 - s)); vec3 w0 = ${c(0xfdfbf4)}; float wob = 0.05 * sin(u.x * 5.0 + u.y * 3.0);
    vec2 h = u - vec2(4.4, 1.6); float line = min(abs(RR(h, vec2(2.0, 1.5), 0.0)), abs(RR(h - vec2(0.1, 0.55), vec2(0.45, 0.95), 0.0))); line = min(line, max(abs(abs(h.x) * 0.62 + h.y + 3.0) * 0.85, abs(h.x) - 2.3)); w0 = mix(w0, ${c(0xd8483f)}, ON(0.09 + wob * 0.4 - line));
    vec2 v = u - vec2(-6.6, -3.4); float a0 = atan(v.y, v.x), sun = abs(length(v) - 1.1); sun = min(sun, max(abs(sin(a0 * 5.0)) * length(v) * 0.2, abs(length(v) - 1.95) - 0.45)); w0 = mix(w0, ${c(0xf0a92c)}, ON(0.09 + wob * 0.4 - sun)); w0 = mix(w0, ${c(0x5fa552)}, ON(0.08 - abs(u.y - 3.4 - 0.3 * abs(sin(u.x * 2.4)))) * step(abs(u.x), 8.5)); col = mix(col, w0, ON(-s)); }
  // Grey felt for the castle, a round mat for the music, a blue plastic tub.
  vec2 k = p - vec2(${n1((FORT.x0 + FORT.x1) / 2)}, ${n1((FORT.z0 + FORT.z1) / 2)}); float m = RR(k, vec2(${n1((FORT.x1 - FORT.x0) / 2)}, ${n1((FORT.z1 - FORT.z0) / 2)}), 1.0); if (m < 0.2) { vec2 id; float t = tile(p, vec2(1.9, 1.3), 0.03, 0.5, id); vec3 g = mix(${c(0x8d8aa0)}, h1(id) < 0.5 ? ${c(0xb6b3c6)} : ${c(0xaeabc0)}, t); col = mix(col, mix(g, ${c(0x8582a0)}, ON(m + 0.3)), ON(-m)); }
  float r = length(p - vec2(${n1(MUSIC.x)}, ${n1(MUSIC.z)})); if (r < ${n1(MUSIC.r + 0.2)}) { float b = floor(r / 1.8); vec3 g = mod(b, 4.0) < 0.5 ? ${c(0xf6c9d6)} : mod(b, 4.0) < 1.5 ? ${c(0xfdeecb)} : mod(b, 4.0) < 2.5 ? ${c(0xbfe3da)} : ${c(0xcdd6f2)}; g = mix(g * 0.94, g, smoothstep(0.05, 0.05 + aw, abs(mod(r + 0.9, 1.8) - 0.9))); col = mix(col, g, ON(${n1(MUSIC.r)} - r)); }
  float tb = length(p - vec2(${n1(TUB.x)}, ${n1(TUB.z)})); col = mix(col, mix(${c(0x7cc4ea)}, ${c(0x8fd0f0)}, step(0.5, fract(tb * 0.8))), ON(${n1(TUB.r)} - tb));
  // Nobody ever sweeps under the bed.
  float ub = max(abs(p.x - ${n1(BED.x)}) - ${n1(BED.w / 2)}, abs(p.y - ${n1(BED.z)}) - ${n1(BED.d / 2)}); if (ub < 0.0) { col = mix(col, ${c(0xb7a99c)}, blot(p * 0.35 + 3.0, 0.56) * 0.7); col = mix(col, ${c(0xcfc6c4)}, step(0.95, h1(floor(p * 4.0)))); }
  return col;`;
