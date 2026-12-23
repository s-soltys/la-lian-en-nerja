import * as THREE from 'three';

/** Every object in the game is built from primitives and shares one vertex-coloured material. */
export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

export type Color = number;
const tmpColor = new THREE.Color();
const tmpMat = new THREE.Matrix4();
const tmpQuat = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();

export class Model {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];

  add(geo: THREE.BufferGeometry, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    tmpMat.compose(new THREE.Vector3(x, y, z), tmpQuat.setFromEuler(tmpEuler.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(tmpMat);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    tmpColor.set(c);
    for (let i = 0; i < p.length; i += 3) {
      this.pos.push(p[i], p[i + 1], p[i + 2]);
      this.nor.push(n[i], n[i + 1], n[i + 2]);
      this.col.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
    return this;
  }
  /** Copy another model in, moved and turned around Y. */
  put(m: Model, x = 0, y = 0, z = 0, ry = 0, s = 1): this {
    const c = Math.cos(ry), k = Math.sin(ry);
    for (let i = 0; i < m.pos.length; i += 3) {
      const px = m.pos[i] * s, pz = m.pos[i + 2] * s;
      this.pos.push(px * c + pz * k + x, m.pos[i + 1] * s + y, -px * k + pz * c + z);
      const nx = m.nor[i], nz = m.nor[i + 2];
      this.nor.push(nx * c + nz * k, m.nor[i + 1], -nx * k + nz * c);
      this.col.push(m.col[i], m.col[i + 1], m.col[i + 2]);
    }
    return this;
  }
  box(w: number, h: number, d: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
  }
  cyl(rt: number, rb: number, h: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, seg = 14, open = false) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), c, x, y, z, rx, ry, rz);
  }
  ball(r: number, c: Color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    const d = r > 1 ? 18 : r > 0.12 ? 14 : 9;
    return this.add(new THREE.SphereGeometry(r, d, Math.ceil(d * 0.7)), c, x, y, z, rx, ry, rz, sx, sy, sz);
  }
  blob(r: number, c: Color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
    return this.add(new THREE.IcosahedronGeometry(r, 2), c, x, y, z, x * 3, z * 5, y, sx, sy, sz);
  }
  cap(r: number, len: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.CapsuleGeometry(r, len, 4, 10), c, x, y, z, rx, ry, rz);
  }
  torus(r: number, t: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) {
    return this.add(new THREE.TorusGeometry(r, t, 7, 20, arc), c, x, y, z, rx, ry, rz);
  }
  /** Flat outline in the XY plane, given a little thickness along Z. */
  slab(pts: [number, number][], depth: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return this.add(g, c, x, y, z, rx, ry, rz);
  }
  star(r: number, depth: number, c: Color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2, k = i % 2 ? r * 0.48 : r;
      pts.push([Math.cos(a) * k, Math.sin(a) * k]);
    }
    return this.slab(pts, depth, c, x, y, z, rx, ry, rz);
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat: THREE.Material = MAT): THREE.Mesh {
    const m = new THREE.Mesh(this.geo(), mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** Muted, warm palette: whitewash, terracotta, cobalt shutters, dusty greens. */
export const P = {
  white: 0xf3ecdd, cream: 0xe9dcc0, sand: 0xe6d3a7, sandDark: 0xd6bd8b, stone: 0xcfc4b0, stoneDark: 0xb0a48f, grey: 0x8f8d88,
  dark: 0x3c3a40, black: 0x2b2a30, terra: 0xc8714e, terraDark: 0xa95a3f, brick: 0xb9654c, wood: 0xa9794f, woodDark: 0x7d5638, woodPale: 0xcfa77a,
  blue: 0x3f73a8, blueDark: 0x2f5680, blueLight: 0x8fb9cf, sea: 0x58acb0, seaLight: 0x9fd2cb, teal: 0x3fb1a7, sky: 0xbfdce0,
  green: 0x86a35a, greenDark: 0x64864a, greenDeep: 0x4d7048, grass: 0xa8b86a, lime: 0xb9c95a, olive: 0x8c9a5d,
  pink: 0xd3588f, pinkLight: 0xeaa3bb, red: 0xc9483f, orange: 0xe58a35, yellow: 0xeebf45, lemon: 0xf2d95c, purple: 0x7c5e94,
  metal: 0xb9bec2, metalDark: 0x7d858c, skin: 0xe8b38e, skinTan: 0xc98d64, skinPale: 0xf1c8a8, skinDark: 0x9a6643
} as const;

export const rand = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
export const angDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** Repeatable randomness, so the village looks the same every time. */
export function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
