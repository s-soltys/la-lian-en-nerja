import * as THREE from 'three';
import { MAT, Model, P, seeded } from '../core/model';
import { solid, solidCyl } from '../core/physics';
import { FOUNTAIN, HILL, heightAt } from './terrain';

const r = seeded(21);
const PI = Math.PI;

/** Merges everything that never moves into a few big meshes. */
export class Scenery {
  private chunks = new Map<string, Model>();
  /** Tall buildings stay separate so they can fade when they hide a child. */
  readonly buildings: { mesh: THREE.Mesh; box: THREE.Box3; fade: number }[] = [];
  readonly bulbs: THREE.Vector3[] = [];
  readonly trees: { x: number; z: number; r: number }[] = [];
  constructor(private scene: THREE.Scene) {}
  put(m: Model, x: number, z: number, ry = 0, s = 1, y = heightAt(x, z)) {
    const k = `${Math.floor(x / 24)},${Math.floor(z / 24)}`;
    let c = this.chunks.get(k);
    if (!c) this.chunks.set(k, (c = new Model()));
    c.put(m, x, y, z, ry, s);
  }
  building(m: Model, x: number, z: number, y = 0) {
    const mat = MAT.clone(), mesh = m.mesh(mat);
    mesh.position.set(x, y, z); this.scene.add(mesh); mesh.updateMatrixWorld();
    this.buildings.push({ mesh, box: new THREE.Box3().setFromObject(mesh).expandByScalar(-0.4), fade: 1 });
  }
  /** Sagging string of fairy lights between two points. */
  lights(a: [number, number, number], b: [number, number, number], sag = 0.7, step = 0.55) {
    const n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / step)), wire = new Model();
    const at = (i: number) => { const u = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); };
    for (let i = 0; i < n; i++) {
      const p = at(i), q = at(i + 1), d = q.clone().sub(p), len = d.length();
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      wire.add(new THREE.CylinderGeometry(0.012, 0.012, len, 4), P.dark, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, e.x, e.y, e.z);
      if (i) this.bulbs.push(p.clone().add(new THREE.Vector3(0, -0.07, 0)));
    }
    this.put(wire, 0, 0, 0, 1, 0);
  }
  finish() {
    for (const m of this.chunks.values()) this.scene.add(m.mesh());
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 7, 5), new THREE.MeshBasicMaterial(), this.bulbs.length);
    const m = new THREE.Matrix4(), cols = [0xffd75e, 0xff6a5a, 0x6fe08a, 0x6cc5ff, 0xff8fd0].map(c => new THREE.Color(c)), dim = cols.map(c => c.clone().multiplyScalar(0.45));
    this.bulbs.forEach((p, i) => { mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); mesh.setColorAt(i, cols[i % 5]); });
    mesh.frustumCulled = false; this.scene.add(mesh);
    let last = -1;
    return (t: number) => {
      const beat = Math.floor(t * 1.6);
      if (beat === last) return;
      last = beat;
      for (let i = 0; i < this.bulbs.length; i++) mesh.setColorAt(i, (i + beat) % 3 ? cols[i % 5] : dim[i % 5]);
      mesh.instanceColor!.needsUpdate = true;
    };
  }
}

// ---------- plants ----------
export function tree(kind: 'orange' | 'round' | 'lemon' = 'round') {
  const m = new Model().cyl(0.13, 0.2, 1.7, P.woodDark, 0, 0.85, 0, 0, 0, 0, 8);
  const cs = kind === 'round' ? [P.green, P.greenDark, 0x95af62] : [P.greenDeep, 0x5b7f4b, P.greenDark];
  m.blob(1.05, cs[0], 0, 2.35, 0, 1, 0.85, 1).blob(0.75, cs[1], -0.6, 2.05, 0.25).blob(0.72, cs[2], 0.6, 2.2, 0.3).blob(0.68, cs[1], 0.1, 2.8, -0.25).blob(0.6, cs[2], -0.35, 2.75, 0.35);
  return m;
}
export function palm(h = 5) {
  const m = new Model(), n = 7;
  for (let i = 0; i < n; i++) { const u = i / n; m.cyl(0.16 - u * 0.05, 0.2 - u * 0.05, h / n + 0.04, i % 2 ? 0xa3825a : 0x957450, u * u * 0.6, h * (u + 0.5 / n), 0, 0, 0, -0.1 * u, 9); }
  for (let i = 0; i < 11; i++) {
    // One frond: a drooping rib with leaflets that narrow towards the tip.
    const f = new Model(), c = i % 2 ? P.green : P.greenDark, droop = 0.5 + (i % 3) * 0.16;
    let y = 0, z = 0.05;
    for (let k = 0; k < 6; k++) {
      const a = -0.55 + k * droop * 0.42, w = [0.16, 0.4, 0.5, 0.44, 0.3, 0.13][k], l = 0.38;
      for (const s of [1, -1]) f.add(new THREE.BoxGeometry(w, 0.03, l + 0.05), c, s * w * 0.45, y - Math.sin(a) * l / 2 - w * 0.13, z + Math.cos(a) * l / 2, a, 0, -s * 0.42);
      y -= Math.sin(a) * l; z += Math.cos(a) * l;
    }
    m.put(f, 0.58, h + 0.05 + (i % 3) * 0.07, 0, (i / 11) * PI * 2);
  }
  m.ball(0.17, P.woodDark, 0.45, h - 0.12, 0.13).ball(0.17, P.woodDark, 0.75, h - 0.15, 0.1).ball(0.16, P.woodDark, 0.6, h - 0.14, -0.15);
  return m;
}
export const cypress = (h = 4) => new Model().cyl(0.08, 0.1, 0.5, P.woodDark, 0, 0.25).blob(0.55, P.greenDeep, 0, h * 0.5 + 0.3, 0, 1, h * 0.95, 1);
export const bush = (c: number = P.greenDark, flowers?: number) => {
  const m = new Model().blob(0.5, c, 0, 0.35, 0, 1.2, 0.9, 1).blob(0.36, c, 0.45, 0.28, 0.1).blob(0.34, c, -0.42, 0.27, 0.12);
  if (flowers) for (let i = 0; i < 13; i++) { const a = r() * 7, e = r() * 1.3; m.ball(0.07, flowers, Math.cos(a) * Math.cos(e) * 0.63, 0.36 + Math.sin(e) * 0.45, Math.sin(a) * Math.cos(e) * 0.55); }
  return m;
};
export const rock = (s = 1) => new Model().add(new THREE.IcosahedronGeometry(0.6 * s, 1), P.stoneDark, 0, 0.2 * s, 0, 0.3, 1, 0.2, 1.2, 0.75, 1).add(new THREE.IcosahedronGeometry(0.35 * s, 1), P.stone, 0.55 * s, 0.1 * s, 0.2 * s, 1);

// ---------- buildings: the facade looks south ----------
interface House { w: number; d: number; h: number; trim?: number; door?: number; roof?: 'tile' | 'flat'; windows?: number; floors?: number; flowers?: boolean; doorColor?: number; wall?: number }
export function house(o: House) {
  const { w, d, h, trim = P.blue, roof = 'tile', windows = 2, floors = 1, wall = P.white } = o, m = new Model(), f = d / 2;
  m.box(w, h, d, wall, 0, h / 2, 0).box(w + 0.06, 0.5, d + 0.06, trim === P.blue ? 0xb9cfd8 : 0xe2cfae, 0, 0.25, 0);
  if (roof === 'tile') {
    const rise = 1.5, half = d / 2 + 0.45, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
    for (const s of [1, -1]) {
      m.box(w + 0.7, 0.16, len, P.terra, 0, h + rise / 2, (s * half) / 2, s * a);
      for (let i = 0; i < w + 0.6; i += 0.62) m.cyl(0.11, 0.11, len, i % 1.24 < 0.6 ? P.terraDark : 0xd58460, -w / 2 - 0.25 + i, h + rise / 2 + 0.08, (s * half) / 2, s * a + PI / 2, 0, 0, 6);
    }
    for (const s of [1, -1]) m.slab([[-d / 2, 0], [d / 2, 0], [0, rise * (d / 2 / half)]], 0.14, wall, s * (w / 2 - 0.08), h, 0, 0, PI / 2);
  } else {
    m.box(w, 0.5, 0.25, wall, 0, h + 0.25, f - 0.12).box(w, 0.5, 0.25, wall, 0, h + 0.25, -f + 0.12).box(0.25, 0.5, d, wall, w / 2 - 0.12, h + 0.25).box(0.25, 0.5, d, wall, -w / 2 + 0.12, h + 0.25);
    m.box(w + 0.16, 0.12, 0.34, P.terra, 0, h + 0.54, f - 0.1);
  }
  m.cyl(0.24, 0.24, 1, wall, w * 0.32, h + 1.5, -0.4, 0, 0, 0, 8).cyl(0.34, 0.34, 0.1, P.terra, w * 0.32, h + 2, -0.4, 0, 0, 0, 8);
  const door = o.door ?? 0, dc = o.doorColor ?? trim;
  m.box(1.25, 2.25, 0.1, P.cream, door, 1.12, f + 0.02).box(1.02, 2.08, 0.12, dc, door, 1.04, f + 0.05).ball(0.05, P.yellow, door + 0.36, 1.02, f + 0.14);
  // Christmas wreath.
  m.torus(0.24, 0.075, P.greenDark, door, 1.55, f + 0.14).ball(0.06, P.red, door - 0.2, 1.68, f + 0.2).ball(0.06, P.red, door + 0.21, 1.66, f + 0.2).ball(0.06, P.red, door, 1.31, f + 0.2).box(0.2, 0.09, 0.05, P.red, door, 1.8, f + 0.19);
  const fh = h / floors;
  for (let l = 0; l < floors; l++) for (let i = 0; i < windows; i++) {
    const x = ((i + 0.5) / windows - 0.5) * w * 0.94, y = l * fh + Math.min(1.75, fh * 0.6);
    if (!l && Math.abs(x - door) < 1.5) continue;
    m.box(1.02, 1.22, 0.08, P.cream, x, y, f + 0.02).box(0.8, 1, 0.1, 0x5c7f92, x, y, f + 0.03).box(0.05, 1, 0.12, P.cream, x, y, f + 0.03).box(0.8, 0.05, 0.12, P.cream, x, y, f + 0.03);
    m.box(0.44, 1.16, 0.09, trim, x - 0.75, y, f + 0.06).box(0.44, 1.16, 0.09, trim, x + 0.75, y, f + 0.06);
    if ((i + l) % 2 === 0) { m.box(1.1, 0.2, 0.3, P.terra, x, y - 0.75, f + 0.18); for (let k = 0; k < 5; k++) m.blob(0.13, k % 2 ? P.red : P.greenDark, x - 0.42 + k * 0.21, y - 0.6, f + 0.2); }
  }
  if (o.flowers) for (let i = 0; i < 46; i++) {
    const u = r(), side = w / 2 - 0.1 - r() * r() * 2.2;
    m.blob(0.2 + r() * 0.2, r() < 0.68 ? pinkish() : P.green, -side, h * (0.25 + u * 0.82), f + 0.05 + r() * 0.18, 1, 1, 0.7);
  }
  return m;
}
const pinkish = () => [P.pink, 0xc24a80, 0xe07aa6][Math.floor(r() * 3)];

export function church() {
  const m = new Model(), w = 9, d = 8, h = 6.5, f = d / 2;
  m.box(w, h, d, P.white, 0, h / 2, 0).slab([[-w / 2 - 0.1, 0], [w / 2 + 0.1, 0], [w * 0.3, 1.2], [1, 2.4], [0, 2.8], [-1, 2.4], [-w * 0.3, 1.2]], 0.5, P.white, 0, h, f - 0.2);
  m.slab([[-w / 2, 0], [w / 2, 0], [0, 2.3]], d - 0.5, P.terra, 0, h, -0.3);
  m.box(2.5, 3.1, 0.2, P.cream, 0, 1.55, f + 0.02).cyl(1.25, 1.25, 0.2, P.cream, 0, 3.1, f + 0.02, PI / 2, 0, 0, 24).box(2, 3, 0.24, P.woodDark, 0, 1.5, f + 0.04).cyl(1, 1, 0.24, P.woodDark, 0, 3, f + 0.04, PI / 2, 0, 0, 24).box(0.06, 3.9, 0.27, P.dark, 0, 1.95, f + 0.05);
  m.cyl(0.75, 0.75, 0.2, P.cream, 0, 5.6, f + 0.02, PI / 2, 0, 0, 20).cyl(0.58, 0.58, 0.24, 0x5c7f92, 0, 5.6, f + 0.02, PI / 2, 0, 0, 20).box(1.1, 0.07, 0.27, P.cream, 0, 5.6, f + 0.03).box(0.07, 1.1, 0.27, P.cream, 0, 5.6, f + 0.03);
  m.box(0.1, 0.9, 0.1, P.dark, 0, 9.7, f - 0.2).box(0.5, 0.1, 0.1, P.dark, 0, 9.85, f - 0.2);
  return m;
}
export function tower() {
  const m = new Model(), w = 3, h = 9;
  m.box(w, h, w, P.white, 0, h / 2, 0).box(w + 0.3, 0.3, w + 0.3, P.terra, 0, h, 0);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.box(0.6, 2, 0.6, P.white, x * (w / 2 - 0.3), h + 1.1, z * (w / 2 - 0.3));
  m.box(w + 0.3, 0.3, w + 0.3, P.cream, 0, h + 2.2, 0).cyl(0.05, 2.2, 1.7, P.terra, 0, h + 3.2, 0, 0, PI / 4, 0, 4);
  m.cyl(0.7, 0.7, 0.12, P.cream, 0, 6.6, w / 2 + 0.03, PI / 2, 0, 0, 24).box(0.07, 0.5, 0.1, P.dark, 0, 6.8, w / 2 + 0.1).box(0.35, 0.07, 0.1, P.dark, 0.15, 6.6, w / 2 + 0.1);
  return m;
}
export const bellModel = () => new Model().cyl(0.22, 0.55, 0.75, 0xd2a042, 0, -0.45, 0).cyl(0.6, 0.62, 0.1, 0xb98632, 0, -0.85, 0).ball(0.24, 0xd2a042, 0, -0.1, 0).ball(0.13, P.woodDark, 0, -0.95, 0);

export function stall(a: number, b: number) {
  const m = new Model(), w = 4, d = 2;
  for (const x of [-1.9, 1.9]) m.box(0.1, 2.5, 0.1, P.wood, x, 1.25, 0.85).box(0.1, 2.9, 0.1, P.wood, x, 1.45, -0.85);
  for (let i = 0; i < 8; i++) { const c = i % 2 ? a : b, x = -1.92 + (i + 0.5) * 0.53; m.box(0.53, 0.06, 2.5, c, x, 2.72, 0.05, 0.2).cyl(0.265, 0.265, 0.06, c, x, 2.4, 1.28, PI / 2, 0, 0, 10); }
  m.box(w - 0.2, 0.72, d - 0.5, P.wood, 0, 0.36, 0).box(w, 0.08, d - 0.3, P.woodPale, 0, 0.76, 0);
  for (let i = 0; i < 7; i++) m.box(0.03, 0.7, 0.03, P.woodDark, -1.7 + i * 0.57, 0.36, 0.76);
  return m;
}
export function fountain() {
  const m = new Model(), R = FOUNTAIN.r + 0.2;
  m.torus(R, 0.24, P.stone, 0, 0.5, 0, PI / 2).cyl(R + 0.1, R + 0.25, 0.5, P.stone, 0, 0.25, 0, 0, 0, 0, 32, true).cyl(R, R, 0.1, 0x6f9b8c, 0, 0.05, 0, 0, 0, 0, 32);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; m.box(0.34, 0.3, 0.04, i % 2 ? P.blue : P.yellow, Math.sin(a) * (R + 0.2), 0.25, Math.cos(a) * (R + 0.2), 0, a); }
  m.cyl(0.2, 0.32, 1.5, P.cream, 0, 0.75, 0).cyl(0.95, 0.3, 0.3, P.cream, 0, 1.55, 0, 0, 0, 0, 24).cyl(0.12, 0.18, 0.6, P.cream, 0, 1.9, 0).ball(0.2, P.cream, 0, 2.25, 0);
  return m;
}
export function balustrade(len: number) {
  const m = new Model().box(len, 0.12, 0.3, P.white, 0, 0.92, 0).box(len, 0.12, 0.32, P.white, 0, 0.08, 0);
  for (let i = 0.25; i < len; i += 0.42) m.cyl(0.06, 0.1, 0.7, P.white, -len / 2 + i, 0.5, 0, 0, 0, 0, 7);
  return m.box(0.36, 1.12, 0.38, P.white, -len / 2, 0.56, 0).ball(0.17, P.white, -len / 2, 1.24, 0);
}
export const lamp = () => new Model().cyl(0.05, 0.08, 3.2, P.blueDark, 0, 1.6, 0, 0, 0, 0, 8).cyl(0.17, 0.2, 0.25, P.blueDark, 0, 0.12, 0).box(0.9, 0.05, 0.05, P.blueDark, 0, 3.1, 0)
  .cyl(0.15, 0.1, 0.32, 0xffe9ae, -0.42, 2.9, 0, 0, 0, 0, 6).cyl(0.15, 0.1, 0.32, 0xffe9ae, 0.42, 2.9, 0, 0, 0, 0, 6).cyl(0.02, 0.19, 0.14, P.blueDark, -0.42, 3.12, 0, 0, 0, 0, 6).cyl(0.02, 0.19, 0.14, P.blueDark, 0.42, 3.12, 0, 0, 0, 0, 6);

export function xmasTree(s: Scenery, x: number, z: number) {
  const m = new Model().cyl(0.35, 0.45, 1, P.woodDark, 0, 0.5, 0).cyl(1, 0.8, 0.75, P.red, 0, 0.37, 0, 0, 0, 0, 18).torus(1, 0.07, P.yellow, 0, 0.74, 0, PI / 2);
  for (let i = 0; i < 5; i++) {
    const rad = 2.35 - i * 0.43, y = 1.75 + i * 1.1;
    m.cyl(0.12, rad, 1.75, i % 2 ? 0x4b7a4c : 0x57894f, 0, y, 0, 0, i, 0, 14);
    for (let k = 0; k < 9 - i; k++) {
      const a = (k / (9 - i)) * PI * 2 + i, c = [P.red, P.yellow, P.white, P.blueLight, P.pink][(k + i) % 5];
      m.ball(0.15, c, Math.sin(a) * rad * 0.93, y - 0.78, Math.cos(a) * rad * 0.93);
    }
    for (let k = 0; k < 20 - i * 3; k++) { const u = k / (20 - i * 3), a = u * PI * 2, q = rad * (0.86 - u * 0.4); s.bulbs.push(new THREE.Vector3(x + Math.sin(a) * q, y - 0.55 + u * 0.75, z + Math.cos(a) * q)); }
  }
  m.star(0.62, 0.16, P.yellow, 0, 7.75, 0).star(0.4, 0.22, 0xffe58c, 0, 7.75, 0);
  s.building(m, x, z); solidCyl(x, 1, z, 1.15, 2);
}

export function camper() {
  const m = new Model(), g = 0x57a59b;
  m.box(5.4, 1.15, 2.2, g, 0, 1.05, 0).box(5.4, 0.12, 2.24, P.cream, 0, 1.63, 0).box(5.1, 1.1, 2.1, P.cream, -0.1, 2.2, 0).box(5.2, 0.22, 2.15, P.white, -0.1, 2.85, 0).box(3, 0.42, 1.8, P.white, -0.5, 3.1, 0);
  for (const x of [-1.9, -0.7]) m.box(0.95, 0.62, 0.06, 0x6d93a3, x, 2.22, 1.05);
  m.box(0.75, 0.66, 0.06, 0x6d93a3, 1.75, 2.22, 1.05).box(0.06, 0.75, 1.7, 0x6d93a3, 2.46, 2.25, 0, 0, 0, 0.06).box(1.05, 1.95, 0.06, 0x4c948b, 0.55, 1.62, 1.1).box(0.8, 0.6, 0.08, 0x6d93a3, 0.55, 2.22, 1.11);
  for (const x of [-1.7, 1.7]) for (const z of [1, -1]) m.cyl(0.46, 0.46, 0.28, P.dark, x, 0.46, z, PI / 2, 0, 0, 18).cyl(0.22, 0.22, 0.3, P.cream, x, 0.46, z, PI / 2, 0, 0, 14);
  m.ball(0.17, 0xffe9ae, 2.7, 1.15, 0.72, 0.5, 1, 1).ball(0.17, 0xffe9ae, 2.7, 1.15, -0.72, 0.5, 1, 1).box(0.14, 0.16, 2.3, P.metal, 2.75, 0.6, 0).box(0.14, 0.16, 2.3, P.metal, -2.75, 0.6, 0);
  // Awning, with a sun painted on the door.
  for (let i = 0; i < 6; i++) m.box(0.52, 0.05, 1.7, i % 2 ? P.orange : P.cream, -2.3 + i * 0.52, 2.7, 1.9, 0.12);
  m.cyl(0.035, 0.035, 2.55, P.metal, -2.5, 1.28, 2.7).cyl(0.035, 0.035, 2.55, P.metal, 0.3, 1.28, 2.7).cyl(0.2, 0.2, 0.05, P.orange, 0.55, 1.35, 1.12, PI / 2);
  m.torus(0.3, 0.08, P.greenDark, 2.79, 1.1, 0, 0, PI / 2).box(0.05, 0.15, 0.26, P.red, 2.86, 1.38, 0);
  return m;
}
export function sleigh() {
  const m = new Model();
  for (const z of [0.75, -0.75]) m.box(3.3, 0.09, 0.1, P.yellow, 0, 0.08, z).torus(0.42, 0.05, P.yellow, 1.65, 0.5, z, 0, 0, -PI / 2, PI).box(0.07, 0.4, 0.07, P.yellow, -0.9, 0.28, z).box(0.07, 0.4, 0.07, P.yellow, 0.7, 0.28, z);
  m.box(2.7, 0.12, 1.6, P.red, 0, 0.5, 0).box(2.7, 0.55, 0.12, P.red, 0, 0.8, 0.76).box(2.7, 0.55, 0.12, P.red, 0, 0.8, -0.76).box(0.14, 1.15, 1.6, P.red, -1.35, 1.1, 0, 0, 0, 0.14).box(0.12, 0.7, 1.6, P.red, 1.35, 0.85, 0, 0, 0, -0.3);
  m.box(2.8, 0.09, 0.16, P.yellow, 0, 1.1, 0.76).box(2.8, 0.09, 0.16, P.yellow, 0, 1.1, -0.76).cyl(0.09, 0.09, 1.7, P.yellow, -1.44, 1.7, 0, PI / 2).star(0.24, 0.05, P.yellow, 0, 0.8, 0.84);
  return m;
}
export const sandman = () => new Model().blob(0.75, 0xddc592, 0, 0.55, 0).blob(0.52, 0xe3cd9c, 0, 1.4, 0).blob(0.36, 0xe8d4a5, 0, 2, 0).cyl(0.01, 0.07, 0.4, P.orange, 0, 2, 0.5, PI / 2).ball(0.045, P.dark, -0.12, 2.1, 0.31).ball(0.045, P.dark, 0.12, 2.1, 0.31)
  .torus(0.33, 0.09, P.red, 0, 1.75, 0, PI / 2).box(0.16, 0.55, 0.07, P.red, 0.22, 1.45, 0.44, -0.25).ball(0.05, P.dark, 0, 1.55, 0.5).ball(0.05, P.dark, 0, 1.35, 0.52).cyl(0.03, 0.02, 0.9, P.woodDark, 0.75, 1.55, 0, 0, 0, -0.9).cyl(0.03, 0.02, 0.9, P.woodDark, -0.75, 1.55, 0, 0, 0, 0.9)
  .cyl(0.42, 0.42, 0.04, P.woodPale, 0, 2.3, 0).cyl(0.22, 0.26, 0.22, P.woodPale, 0, 2.42, 0).cyl(0.27, 0.27, 0.06, P.red, 0, 2.35, 0);
export const upturnedBoat = () => new Model().add(new THREE.SphereGeometry(1, 20, 8, 0, PI * 2, 0, PI / 2), P.blue, 0, 0.5, 0, 0, 0, 0, 2.6, 0.95, 1.15).add(new THREE.CylinderGeometry(1, 1, 0.14, 20), P.cream, 0, 0.5, 0, 0, 0, 0, 2.65, 1, 1.2).box(4.8, 0.12, 0.12, P.cream, 0, 1.45, 0)
  .box(0.3, 0.6, 0.3, P.stoneDark, -1.9, 0.2, 0.3).box(0.3, 0.6, 0.3, P.stoneDark, 1.9, 0.2, 0.3).box(0.3, 0.6, 0.3, P.stoneDark, 0, 0.2, -0.9);
export function rowboat(c: number) {
  const m = new Model(); // open hull made of planks
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, w = 0.62 * Math.sqrt(1 - Math.abs(u * 1.75) ** 2.4); for (const s of [1, -1]) m.box(0.62, 0.5, 0.08, c, u * 3.4, 0.42, s * (w + 0.05), s * 0.22, -s * u * 1.1).box(0.64, 0.07, 0.13, P.cream, u * 3.4, 0.68, s * (w + 0.11), 0, -s * u * 1.1); m.box(0.6, 0.07, w * 1.9, P.woodPale, u * 3.4, 0.2, 0); }
  return m.box(0.3, 0.06, 1.1, P.wood, 0.6, 0.55, 0).box(0.3, 0.06, 1.1, P.wood, -0.7, 0.55, 0);
}

/** Static things with a simple solid outline. */
export function placeTree(s: Scenery, x: number, z: number, kind: 'orange' | 'round' | 'lemon', size = 1) {
  s.put(tree(kind), x, z, r() * 6, size); solidCyl(x, heightAt(x, z) + 1, z, 0.22 * size, 2.4); s.trees.push({ x, z, r: 0.22 * size });
}
export function placePalm(s: Scenery, x: number, z: number, h = 5, lit = true) {
  const y = heightAt(x, z);
  s.put(palm(h), x, z, 0); solidCyl(x, y + 1.2, z, 0.22, 2.6);
  if (lit) for (let i = 0; i < 26; i++) { const u = i / 26, a = u * 24; s.bulbs.push(new THREE.Vector3(x + u * u * 0.42 + Math.sin(a) * (0.23 - u * 0.05), y + 0.5 + u * (h - 1.3), z + Math.cos(a) * (0.23 - u * 0.05))); }
}
export function wall(s: Scenery, x0: number, z0: number, x1: number, z1: number, h = 0.9, c: number = P.white, cap: number = P.terra) {
  const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, y = heightAt(x, z);
  s.put(new Model().box(len, h, 0.32, c, 0, h / 2, 0).box(len + 0.05, 0.1, 0.44, cap, 0, h + 0.04, 0), x, z, a);
  solid(x, y + h / 2, z, len, h + 0.18, 0.34, a);
}
export function backdrop(scene: THREE.Scene) {
  const m = new Model();
  for (let i = 0; i < 26; i++) { const x = -110 + i * 9 + r() * 5; m.blob(9 + r() * 7, [0x9fae72, 0x8c9f6b, 0xa9a878][i % 3], x, -2, -64 - r() * 12, 1.5, 0.75 + r() * 0.5, 1); }
  for (let i = 0; i < 15; i++) m.blob(16 + r() * 10, [0x94a7a0, 0xa3b2a8, 0x8a9e98][i % 3], -130 + i * 19, -3, -96 - r() * 14, 1.4, 1.25, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) m.blob(5 + r() * 3, i % 2 ? 0x9fae72 : 0x8c9f6b, s * (77 + r() * 3), -1.5, -48 + i * 8, 1, 0.9, 1.2);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) m.add(new THREE.IcosahedronGeometry(4 + r() * 2, 1), i % 2 ? P.stoneDark : 0xa59680, s * (75 + r() * 2), -3.4, 20 + i * 5.5, r() * 3, r() * 3, 0, 1, 0.8, 1);
  for (let i = 0; i < 26; i++) { const x = -66 + i * 5.2 + r() * 2; m.put(house({ w: 4 + r() * 2, d: 4, h: 2.8 + r() * 1.5, roof: r() < 0.6 ? 'tile' : 'flat', windows: 2 }), x, 1 + r() * 2.5, -53 - r() * 5, 0, 1); }
  const mesh = m.mesh(); mesh.castShadow = false; scene.add(mesh);
}
export const hillTop = heightAt(HILL.x, HILL.z);
