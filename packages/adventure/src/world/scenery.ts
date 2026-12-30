import * as THREE from 'three';
import { MAT, SEE, seeThrough } from '../core/look';
import { Model, damp } from '../core/model';
import { solid, solidCyl } from '../core/physics';
import { PAK, geo } from './assets';
import { heightAt } from './terrain';

type Put = { g: THREE.BufferGeometry; m: THREE.Matrix4; ry: number };
/** What stops you: a box the size of the model, or a post in the middle of it. */
const SOLID: Record<string, 'box' | [r: number, h: number]> = {
  lamp: [0.14, 3], bench: 'box', postbox: [0.28, 1.4], igloo_green: [0.62, 1.4], igloo_yellow: [0.62, 1.4], igloo_blue: [0.62, 1.4], meter: 'box', barrier_post: [0.22, 1.2], signpost: [0.12, 2.2], bollard: [0.13, 0.9], planter: 'box', menupost: [0.16, 1.4], hydrant: [0.2, 0.8], container: 'box', shopsign_blank: [0.12, 2.2],
  rack: 'box', popcorncart: 'box', cottoncandycart: 'box', moped: 'box', belen: 'box', statue: [0.5, 2], cannon_base: [0.55, 0.8], telescope_base: [0.2, 1], easel: [0.3, 1.4], railing: 'box', balustrade: 'box', stage: 'box',
  palm_a: [0.24, 4], palm_b: [0.24, 4], palm_small: [0.3, 1.2], tree_orange: [0.2, 2], tree_lemon: [0.2, 2], tree_round: [0.24, 2.4], tree_olive: [0.28, 2], tree_pine: [0.24, 3], araucaria: [0.28, 4], cypress: [0.38, 3], cactus_big: [0.4, 2.6], cactus_pear: [0.5, 1.2], agave: [0.4, 0.7], yucca: [0.3, 2], bush_green: [0.5, 0.6], bush_pink: [0.5, 0.6], bush_white: [0.5, 0.6], hedge: 'box', rock_a: [0.3, 0.35], rock_b: 'box', rock_c: 'box', lavender: [0.25, 0.3],
  swierk_a: [0.3, 3], swierk_b: [0.26, 3], swierk_c: [0.36, 4], brzoza: [0.2, 3], drzewo_zima: [0.2, 3], krzak_zima: [0.48, 0.6], zywoplot_zima: 'box', plot: 'box', siatka: 'box', latarnia: [0.12, 4], tablica_ulica: [0.08, 2.4], jupiter: [0.45, 5], karmnik: [0.1, 1.9], mur_sniezny: 'box', dom_a: 'box', dom_b: 'box', dom_c: 'box', hala: 'box', szopa: 'box', xmastree: [0.7, 4],
  rowboat_red: 'box', rowboat_blue: 'box', boat_flipped: 'box', pedalo: 'box', grillboat: 'box', sandman: [0.6, 1.5], castle: 'box', lifeguard: 'box', surfrack: 'box', springhorse: [0.35, 0.8], sandbox: [0.1, 0.1], canstand: 'box',
  altbau_a: 'box', altbau_b: 'box', altbau_c: 'box', spati_kiosk: 'box', imbiss: 'box', pfand_automat: 'box', litfasssaeule: [0.58, 2.8], ubahn_sign: [0.16, 3.2], ampel_post: [0.22, 3.6], weltzeituhr: [0.95, 4.5], berliner_baer: [0.75, 2.6], linden: [0.28, 3.2], mauer_panel: 'box',
  treehouse_safe: 'box', beach_gazebo: 'box', clock_tower: 'box', bubble_lab: 'box', garlic_stand: 'box', cute_tomb: 'box', siren_post: [0.28, 2.2], garden_bed: 'box',
  balloon_pump: 'box', jack_lantern: [0.28, 0.6], bouncy_shroom: [0.5, 0.6], spooky_tree: [0.42, 3.4], campfire: [0.45, 0.5], bubble_cannon: 'box', zombie_statue: 'box', safe_sign: [0.18, 2.2]
};
const FRUIT = new Set(['tree_orange', 'tree_lemon', 'tree_round', 'tree_olive', 'palm_a', 'palm_b', 'tree_pine', 'araucaria', 'cypress', 'swierk_a', 'swierk_b', 'swierk_c', 'brzoza', 'drzewo_zima', 'linden', 'spooky_tree']);

/** Height of the light, how far it leans out, and how wide it falls. */
const SHINES: Record<string, [number, number, number]> = { lamp: [2.8, 0, 3.4], latarnia: [4.6, 1, 4.2], lampa_stojaca: [1.5, 0, 2.4], jupiter: [8.4, 0.8, 8], zegar_st: [3.3, 0, 2.4], grzybek: [3.4, 0, 9], safe_arch: [3.1, 0, 4.6], treehouse_safe: [2.6, 0, 4.2], beach_gazebo: [2.5, 0, 4.2], clock_tower: [6.8, 0, 5.5], siren_post: [2.0, 0, 2.8], campfire: [0.8, 0, 4.5], jack_lantern: [0.5, 0, 2.4], safe_sign: [1.8, 0, 2.6] };
/** Merges everything that never moves into a few big meshes, one per block of the map. */
export class Scenery {
  private chunks = new Map<string, Put[]>();
  readonly bulbs: THREE.Vector3[] = []; /** Everything that gives light after dark: where the light is, and the ground below it. */ readonly lamps: { x: number; y: number; z: number; floor: number; r: number }[] = []; readonly trees: { x: number; z: number; id: string }[] = [];
  /** Roofs over rooms: they melt away while a child is inside. */
  readonly roofs: { box: THREE.Box3; more?: THREE.Box3[]; inv: THREE.Matrix4; gone: { value: number }; shade?: THREE.Object3D }[] = [];
  constructor(readonly scene: THREE.Scene) {}
  private add(g: THREE.BufferGeometry, x: number, y: number, z: number, ry: number, s: number) { const tall = g.boundingBox && g.boundingBox.max.y * s < 2.6 ? 'low' : 'see', k = `${tall},${Math.floor(x / 22)},${Math.floor(z / 22)}`; let c = this.chunks.get(k); if (!c) this.chunks.set(k, (c = [])); c.push({ g, ry, m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s)) }); }
  /** Place a baked model, with its collider. */
  put(id: string, x: number, z: number, ry = 0, s = 1, y = heightAt(x, z), hard = true) {
    this.add(geo(id), x, y, z, ry, s); const k = SOLID[id]; if (FRUIT.has(id)) this.trees.push({ x, z, id }); const L = SHINES[id]; if (L) this.lamps.push({ x: x + Math.sin(ry) * L[1] * s, z: z + Math.cos(ry) * L[1] * s, y: y + L[0] * s, floor: y, r: L[2] * s });
    if (hard && k === 'box') this.block(id, x, z, ry, s, y); else if (hard && k) { const [kr, kh] = k as [number, number]; solidCyl(x, y + (kh * s) / 2, z, kr * s, kh * s); };
    return this;
  }
  /** Collider the size of a model; `fat` narrows it. */
  block(id: string, x: number, z: number, ry = 0, s = 1, y = heightAt(x, z), fat = 0.94) {
    const b = geo(id).boundingBox!, c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()), cos = Math.cos(ry), sin = Math.sin(ry);
    solid(x + (c.x * cos + c.z * sin) * s, y + c.y * s, z + (-c.x * sin + c.z * cos) * s, d.x * s * fat, d.y * s, d.z * s * fat, ry);
  }
  /** Small one-off shapes built in code. */
  model(m: Model, x: number, z: number, ry = 0, y = heightAt(x, z)) { this.add(m.geo(), x, y, z, ry, 1); }
  /** Houses, walls and cliffs, already in place. */
  town() {
    const t = PAK.town, info = t.extra.info as Record<string, { c: number[]; s: number[]; ry: number; inside?: number }>;
    for (const k in t.models) {
      const far = k === 'town' || k === 'hills', o = info[k], inside = !!o?.inside, mat = far ? MAT : inside ? seeThrough() : SEE, m = new THREE.Mesh(t.models[k], mat);
      m.receiveShadow = !far; m.castShadow = !far; m.matrixAutoUpdate = false; this.scene.add(m);
      if (inside) { const q = new THREE.Matrix4().compose(new THREE.Vector3(o.c[0], o.c[1], o.c[2]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.ry), new THREE.Vector3(1, 1, 1)).invert(); const w = o.s[0], d = o.s[2]; this.roofs.push({ inv: q, box: new THREE.Box3(new THREE.Vector3(-w / 2 - 0.2, -9, -d / 2 - 0.2), new THREE.Vector3(w / 2 + 0.2, 5, d / 2 + 0.6)), gone: (mat as ReturnType<typeof seeThrough>).gone }); }
    }
    for (const c of t.extra.colliders as [string, ...number[]][]) if (c[0] === 'box') solid(c[1] as number, c[2], c[3], c[4], c[5], c[6], c[7]); else solidCyl(c[1], c[2], c[3], c[4], c[5]);
  }
  private v = new THREE.Vector3();
  melt(at: THREE.Vector3[], dt: number) { for (const r of this.roofs) { const on = at.some(p => r.box.containsPoint(this.v.copy(p).applyMatrix4(r.inv)) || r.more?.some(b => b.containsPoint(this.v))); r.gone.value = damp(r.gone.value, on ? 1.05 : 0, 7, dt); if (r.shade) r.shade.castShadow = r.gone.value < 0.5; } }
  /** Sagging string of fairy lights between two points. */
  lights(a: [number, number, number], b: [number, number, number], sag = 0.7, step = 0.55) {
    const n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / step)), wire = new Model();
    const at = (i: number) => { const u = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); };
    for (let i = 0; i < n; i++) {
      const p = at(i), q = at(i + 1), d = q.clone().sub(p), len = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      wire.add(new THREE.CylinderGeometry(0.009, 0.009, len, 4), 0x5f5966, (p.x + q.x) / 2 - a[0], (p.y + q.y) / 2, (p.z + q.z) / 2 - a[2], e.x, e.y, e.z); if (i) this.bulbs.push(p.clone().add(new THREE.Vector3(0, -0.07, 0)));
    }
    this.add(wire.geo(), a[0], 0, a[2], 0, 1);
  }
  finish() {
    for (const [k, list] of this.chunks) { const m = new THREE.Mesh(merge(list), k.startsWith('see') ? SEE : MAT); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.scene.add(m); }
    this.chunks.clear();
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 7, 5), new THREE.MeshBasicMaterial(), this.bulbs.length), m = new THREE.Matrix4(), cols = [0xffd75e, 0xff6a5a, 0x6fe08a, 0x6cc5ff, 0xff8fd0].map(c => new THREE.Color(c)), dim = cols.map(c => c.clone().multiplyScalar(0.45));
    this.bulbs.forEach((p, i) => { mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)); mesh.setColorAt(i, cols[i % 5]); }); mesh.frustumCulled = false; this.scene.add(mesh); let last = -1;
    return (t: number) => { const beat = Math.floor(t * 1.6); if (beat === last) return; last = beat; for (let i = 0; i < this.bulbs.length; i++) mesh.setColorAt(i, (i + beat) % 3 ? cols[i % 5] : dim[i % 5]); mesh.instanceColor!.needsUpdate = true; };
  }
}

function merge(list: Put[]): THREE.BufferGeometry {
  let n = 0, k = 0; for (const { g } of list) { n += g.attributes.position.count; k += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint16Array(n * 4), idx = new Uint32Array(k), v = new THREE.Vector3(); let a = 0, b = 0;
  for (const { g, m, ry } of list) {
    const p = g.attributes.position as THREE.BufferAttribute, q = g.attributes.normal as THREE.BufferAttribute, c = g.attributes.color as THREE.BufferAttribute, cos = Math.cos(ry), sin = Math.sin(ry), raw = c.array instanceof Uint16Array;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); pos.set([v.x, v.y, v.z], (a + i) * 3); const x = q.getX(i), z = q.getZ(i); nor.set([(x * cos + z * sin) * 127, q.getY(i) * 127, (-x * sin + z * cos) * 127, 0], (a + i) * 4);
      if (raw) col.set((c.array as Uint16Array).subarray(i * 4, i * 4 + 4), (a + i) * 4); else col.set([c.getX(i) * 65535, c.getY(i) * 65535, c.getZ(i) * 65535, 65535], (a + i) * 4);
    }
    if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[b + i] = ix[i] + a; b += ix.length; } else { for (let i = 0; i < p.count; i++) idx[b + i] = a + i; b += p.count; } a += p.count;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); o.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); o.setIndex(new THREE.BufferAttribute(idx, 1)); o.computeBoundingSphere(); return o;
}
