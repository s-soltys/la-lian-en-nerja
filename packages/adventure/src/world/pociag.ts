import * as THREE from 'three';
import { seeThrough } from '../core/look';
import { FROM } from '../core/level';
import { Model, P, seeded } from '../core/model';
import { solid, solidCyl } from '../core/physics';
import { geo } from './assets';
import { Village } from './map';
import type { PropId } from './props';

/** The train stands still at the middle of the world and the country rolls by. Middles of the carriages, from the tail to the engine. */
export const CARS = { flat: -26, bag: -14.2, bar: -2.4, seat: 9.4, tender: 17.4, loco: 24.7 };
/** Floor of the carriages, and the roofs children run along. */
export const FLOOR = 1.03, ROOF = 4;
/** Things people work with. */
export const JOB = { coal: { x: 19.2, y: 2, z: 0.4 }, fire: { x: 23.1, y: 1.8, z: 0 }, rope: { x: 22.6, y: 2.4, z: 1 }, hold: { x0: -19.2, x1: -9.2 } };
const TILE = 30, COUNT = 7;
type Land = 'costa' | 'campo' | 'medio' | 'zima' | 'las' | 'tunel' | 'st_nerja' | 'st_pila';
export class PociagVillage extends Village {
  /** Suitcases that belong in the luggage van. */ cases: import('./props').Prop[] = []; private tiles: { g: THREE.Group; x: number }[] = []; private kinds = new Map<Land, THREE.Mesh[]>(); /** What comes next over the horizon. */ next: () => Land = () => 'campo'; private wheels: THREE.Mesh[] = [];
  override build() {
    this.cars(); this.goods(); for (const l of ['costa', 'campo', 'medio', 'zima', 'las', 'tunel', 'st_nerja', 'st_pila'] as Land[]) this.kinds.set(l, l.startsWith('st') || l === 'tunel' ? [this.country(l, 1)] : [this.country(l, 1), this.country(l, 2)]);
    const A: Land = FROM === 'nerja' ? 'costa' : 'zima'; for (let i = 0; i < COUNT; i++) { const g = new THREE.Group(); this.scene.add(g); this.tiles.push({ g, x: (i - 3) * TILE }); this.dress(i, i === 3 ? (FROM === 'nerja' ? 'st_nerja' : 'st_pila') : A); } this.roll(0); this.twinkle = this.scenery.finish();
  }
  private dress(i: number, l: Land) { const g = this.tiles[i].g, k = this.kinds.get(l)!; g.clear(); g.add(k[Math.floor(Math.random() * k.length)].clone()); g.userData.land = l; }
  /** The country moves back by so many metres. */
  roll(d: number) { this.tiles.forEach((t, i) => { t.x -= d; if (t.x < -(COUNT / 2) * TILE) { t.x += COUNT * TILE; this.dress(i, this.next()); } t.g.position.x = t.x; }); for (const w of this.wheels) w.rotation.z -= d; }
  /** What lies beside the train at this place. */
  landAt(x: number): Land { return this.tiles.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).g.userData.land; }
  /** Where the sign of the last station is, once it is there. */
  stationAt(): number | null { const t = this.tiles.find(q => String(q.g.userData.land).startsWith('st') && q.x > -20); return t ? t.x : null; }

  private cars() {
    const s = this.scenery, C = CARS, put = (id: string, x: number) => s.put(id, x, 0, 0, 1, 0, false); put('w_plaski', C.flat); put('w_bagaz_dol', C.bag); put('w_bar_dol', C.bar); put('w_osob_dol', C.seat); put('tender', C.tender); put('lokomotywa', C.loco);
    for (const [id, x] of [['w_bagaz_gora', C.bag], ['w_bar_gora', C.bar], ['w_osob_gora', C.seat], ['loko_dach', C.loco]] as const) { const mat = seeThrough(), m = new THREE.Mesh(geo(id), mat); m.castShadow = m.receiveShadow = true; m.position.set(x, 0, 0); m.matrixAutoUpdate = false; m.updateMatrix(); this.scene.add(m); const w = id === 'loko_dach' ? [-5, -1.2] : [-5.2, 5.2]; s.roofs.push({ inv: new THREE.Matrix4(), box: new THREE.Box3(new THREE.Vector3(x + w[0], 0.6, -1.8), new THREE.Vector3(x + w[1], 3, 1.9)), gone: mat.gone, shade: m }); }
    // Floors, walls, roofs.
    for (const x of [C.flat, C.bag, C.bar, C.seat]) solid(x, 0.52, 0, 10.4, 1.02, 3.4); solid(C.flat, 1.28, -1.64, 10.4, 0.5, 0.12); solid(C.flat, 1.15, 1.64, 10.4, 0.3, 0.12); solid(C.flat - 5.2, 1.4, 0, 0.14, 0.8, 3.4);
    for (const x of [C.bag, C.bar, C.seat]) { solid(x, 2.3, -1.64, 10.4, 2.6, 0.12); for (const [a, b] of [[-5.2, -4.1], [-3, 3], [4.1, 5.2]]) solid(x + (a + b) / 2, 1.33, 1.64, b - a, 0.64, 0.12); for (const q of [1, -1]) for (const z of [-1.3, 1.3]) solid(x + q * 5.14, 2.3, z, 0.12, 2.6, 0.8); solid(x, ROOF - 0.2, 0, 10.6, 0.36, 2.9); solid(x, ROOF - 0.35, 0, 10.6, 0.36, 3.6); }
    for (const x of [-20.1, -8.3, 3.5, 15.2]) { solid(x, 0.52, 0, 1.6, 1, 1.5); s.model(new Model().box(1.5, 0.08, 1.4, P.woodDark, 0, 0.97).box(0.06, 0.8, 0.06, 0xe3b23c, 0, 1.4, 0.72).box(0.06, 0.8, 0.06, 0xe3b23c, 0, 1.4, -0.72).box(1.5, 0.06, 0.06, 0xe3b23c, 0, 1.8, 0.72).box(1.5, 0.06, 0.06, 0xe3b23c, 0, 1.8, -0.72), x, 0, 0, 0); for (const q of [1, -1]) solid(x, 1.45, q * 0.74, 1.4, 0.9, 0.08); }
    solid(C.tender, 0.56, 0, 4.6, 1.08, 2.9); solid(C.tender - 0.5, 1.45, 0, 3.4, 1, 2.6); for (const q of [1, -1]) solid(C.tender, 1.7, q * 1.36, 4.6, 1.3, 0.14); solid(C.tender - 3, 1.3, 0, 0.5, 0.5, 1.2);
    solid(C.loco, 0.6, 0, 9.6, 1.16, 2.7); solid(C.loco + 1.6, 2.2, 0, 6, 2.1, 1.9); solid(C.loco - 1.4, 2.4, 0, 0.2, 2.5, 2.7); solid(C.loco - 3.1, 1.7, -1.28, 3.2, 1.1, 0.14); solid(C.loco - 4.2, 1.45, 1.28, 1, 0.6, 0.14); solid(C.loco - 3, 3.9, 0, 3.6, 0.3, 3); solidCyl(C.loco + 3.4, 3.7, 0, 0.45, 1.3);
    // Crates like stairs from the flat wagon to the roofs, and a mattress to land on.
    const box = (x: number, z: number, h: number, w: number, c: number) => { s.model(new Model().box(w, h, 1.5, c, 0, h / 2).box(w + 0.05, 0.1, 1.55, P.woodDark, 0, h - 0.05).box(w + 0.05, 0.1, 1.55, P.woodDark, 0, 0.1).box(0.12, h, 1.54, P.woodDark, -w / 2 + 0.1, h / 2).box(0.12, h, 1.54, P.woodDark, w / 2 - 0.1, h / 2), x, z, 0, FLOOR); solid(x, FLOOR + h / 2, z, w, h, 1.5); }; box(-25, -0.7, 0.95, 1.5, P.woodPale); box(-23.4, -0.7, 1.9, 1.5, 0xb98452); box(-21.7, -0.7, 2.75, 1.7, P.woodPale);
    for (const [x, z] of [[C.seat - 1.6, -1.32], [C.bag, -1.3]]) s.model(new Model().cyl(0.05, 0.05, 0.02, P.dark, 0, 0), x, z, 0, FLOOR);
    // The whistle rope and the fire.
    s.model(new Model().cyl(0.02, 0.02, 1.3, 0xd8483f, 0, 0).ball(0.07, 0xf5c83e, 0, -0.66), JOB.rope.x, 1, 0, 3.05); s.lights([4.6, 3.3, 1.5], [14.2, 3.3, 1.5], 0.25); s.lights([-7.2, 3.3, 1.5], [2.4, 3.3, 1.5], 0.25); s.lights([-20.8, 3.9, -1.5], [-31, 2.6, -1.5], 0.4); s.lamps.push({ x: C.seat, y: 3.2, z: 0, floor: FLOOR, r: 3 }, { x: C.bar, y: 3.2, z: 0, floor: FLOOR, r: 3 }, { x: C.bag, y: 3.2, z: 0, floor: FLOOR, r: 2.4 });
  }
  /** Everything that can be carried, eaten or thrown off. */
  private goods() {
    const y = FLOOR, on = (id: PropId, x: number, z: number, h = 0, o = {}) => this.add(id, x, z, { y: y + h, ...o }), B = CARS.bar, top = 1.09;
    ['cupcake', 'cake', 'juice', 'sandwich', 'apple', 'teapot', 'cup', 'paczek', 'cupcake', 'juice'].forEach((id, i) => on(id as PropId, B - 3.2 + i * 0.42, -1 + (i % 2) * 0.2, top)); on('icecream', B + 2.1, -0.9, 0.82); on('lollipop', B + 2.4, -1.1, 0.82); on('cake', B + 3.9, -0.95, 0.82); on('cup', B + 4.2, -0.8, 0.82); on('fizz', B - 4.3, -1.2); on('cremosa', B + 0.9, -1); on('banana', B + 1.3, -1.2); on('chefhat', B - 4.4, 1.2);
    // Suitcases everywhere except where they should be.
    this.cases = [on('suitcase', 6.6, 0.9, 0, { ry: 0.3 }), on('suitcase', 12.6, 1, 0, { ry: 1.2 }), on('suitcase', 0.4, 1.1, 0, { ry: 0.2 }), on('suitcase', -28.4, 0.7, 0, { ry: 0.8 }), on('suitcase', -29.6, -0.8, 0, { ry: 1.4 }), on('suitcase', 7.4, 0, 2.98, { ry: 0.4 }), on('suitcase', -13, 0, 2.98, { ry: 1 })];
    on('bilet', 5.6, -1.05, 0.62); on('bilet', 11.4, -1.05, 0.62); on('book', 8.4, -1.1, 0.62); on('newspaper', 10, -1, 0.62); on('teddy', 13, -1.05, 0.62); on('strawhat', 9.9, 1.1); on('umbrella', 14, 1.1); on('guitar', 4.8, 1.05); on('handbag', 12.4, -0.3);
    on('barrel', -18.4, -1); on('barrel', -17.4, -1.1); on('crate', -10.4, -1); on('orange', -10.4, -1, 0.2); on('orange', -10.2, -0.9, 0.2); on('lemon', -10.6, -1, 0.2); on('giftRed', -12.4, -1.1); on('giftBlue', -13, -1); on('giftGreen', -12.7, -1, 0.5); on('drum', -15.4, -1.1); on('trumpet', -14.6, -1.2); on('football', -16.2, 0.8); on('radio', -11.4, 1.2); on('pillow', -16.4, -1.1); on('pillow', -15.9, -1.1, 0.2); on('broom', -9.6, 1.1); on('helmet', -18.6, 1.1); on('lantern', -9.6, -1.2); on('whoopee', 1.9, 0.6);
    on('skateboard', -29, 0.4, 0, { ry: 1.57 }); on('balloon', -30.4, 0.9); on('balloon', -30.2, 1); on('bucket', -27.4, -1); on('snowglobe', 1.6, -1.2); on('bananaPeel', -11, 0.3, 2.98); on('bananaPeel', 3, 0.4, 0); on('beachball', 9, 0.2, 2.98); on('santahat', -5, 0, 2.98); on('watermelon', -27, 0.9); on('watermelon', -26.4, 1);
  }
  // ---------------------------------------------------------------- the country beside the line
  private country(l: Land, seed: number): THREE.Mesh {
    const r = seeded(seed * 71 + l.length * 13), m = new Model(), w = TILE + 0.05, cold = l === 'zima' || l === 'las' || l === 'st_pila', near = l === 'medio' ? 0xd6dcb0 : cold ? 0xf4f7fb : l === 'tunel' ? 0x6a6470 : l === 'costa' || l === 'st_nerja' ? 0xe9d2a0 : 0xb9c777, u = (a: number, b: number) => a + r() * (b - a), x0 = -TILE / 2;
    m.box(w, 0.1, 52, near, 0, -0.06, -9).box(w, 0.06, 5.4, cold ? 0xd9dde4 : 0xbfb3a4, 0, 0.0, 0); for (const z of [0.72, -0.72]) m.box(w, 0.12, 0.09, 0x848d95, 0, 0.1, z); for (let i = 0; i < 40; i++) m.box(0.24, 0.08, 2.5, 0x7d5638, x0 + 0.4 + i * 0.75, 0.04, 0);
    const put = (id: string, x: number, z: number, s = 1, ry = 0) => m.put(raw(id), x, 0, z, ry, s), many = (ids: string[], n: number, z0: number, z1: number, s0 = 0.9, s1 = 1.3) => { for (let i = 0; i < n; i++) put(ids[Math.floor(r() * ids.length)], x0 + 1.5 + ((i + r()) * (TILE - 3)) / n, u(z0, z1), u(s0, s1), r() * 6); };
    // Telegraph poles tell how fast it goes.
    for (const x of [-10, 5]) if (l !== 'tunel') { m.cyl(0.07, 0.1, 5, P.woodDark, x, 2.5, -4.4).box(0.08, 0.1, 1.4, P.woodDark, x, 4.6, -4.4).ball(0.07, P.white, x, 4.72, -3.9).ball(0.07, P.white, x, 4.72, -4.9); }
    if (l === 'costa' || l === 'st_nerja') { m.box(w, 0.1, 40, 0x5cb9c0, 0, 0.02, -31).box(w, 0.11, 1, 0x9adbd0, 0, 0.02, -10.8).box(w, 0.115, 0.25, 0xf7f7f0, 0, 0.02, -10.2); many(['palm_a', 'palm_b'], 4, -9, -6.4, 0.9, 1.2); many(['agave', 'rock_a', 'bush_pink', 'cactus_pear'], 6, -8.8, -5.2); many(['agave', 'bush_pink', 'bush_white', 'rock_a'], 6, 5.4, 11); if (seed === 2) { put('rowboat_blue', 4, -9.4, 1, 0.6); m.cyl(0.05, 0.05, 2.2, P.white, -6, 1.1, -9).cyl(0.02, 1.2, 0.5, 0xe2564b, -6, 2.3, -9); } }
    if (l === 'campo') { many(['tree_olive', 'tree_orange', 'tree_lemon'], 7, -19, -6.6); many(['cypress'], 3, -15, -9); many(['lavender', 'bush_green', 'rock_a'], 8, -8, -5.2); many(['lavender', 'bush_green', 'agave'], 7, 5.4, 11); if (seed === 1) { m.box(5, 3, 4, P.white, 4, 1.5, -15).slab([[-2.9, 0], [0, 1.4], [2.9, 0]], 4.6, P.terra, 4, 3, -15).box(1, 1.8, 0.1, 0x3f73a8, 4, 0.9, -12.98).box(0.8, 0.9, 0.1, 0x5f8796, 5.7, 1.7, -12.98); } else m.box(w, 0.7, 0.4, 0xcfc4b0, 0, 0.35, -9.4); }
    if (l === 'medio') { many(['tree_round', 'tree_pine', 'brzoza'], 8, -18, -7); many(['bush_green', 'rock_a', 'krzak_zima'], 7, -8, -5.2); many(['bush_green', 'rock_a'], 6, 5.4, 11); for (let i = 0; i < 9; i++) m.cyl(u(0.6, 2), u(0.6, 2), 0.03, 0xf4f7fb, u(-14, 14), 0.02, r() < 0.5 ? u(-12, -4) : u(4, 11)); for (const [x, z] of [[-4, -10], [0, -11.4], [7, -9]]) m.cyl(0.75, 0.75, 1.1, 0xe3c06a, x, 0.75, z, Math.PI / 2); }
    if (l === 'zima') { many(['swierk_a', 'swierk_b', 'drzewo_zima'], 7, -19, -7.4); many(['krzak_zima'], 5, -7, -5.2); many(['krzak_zima', 'swierk_b'], 5, 6.2, 11, 0.4, 0.7); if (seed === 1) { put('dom_b', 3, -15, 0.8); put('balwan', -7, -6.6, 1, 0.3); } else { put('dom_a', -4, -15.4, 0.8); m.box(w, 0.08, 0.08, P.wood, 0, 0.9, -6).box(w, 0.08, 0.08, P.wood, 0, 0.55, -6); for (let i = 0; i < 11; i++) m.box(0.1, 1.1, 0.1, P.wood, x0 + 1.4 + i * 2.7, 0.55, -6); } }
    if (l === 'las') { many(['swierk_a', 'swierk_b', 'swierk_c'], 14, -19, -5.6); many(['swierk_c'], 6, -8, -5.4); many(['krzak_zima', 'swierk_b'], 6, 6.2, 11, 0.4, 0.7); }
    if (l === 'tunel') { m.box(w, 7, 1, 0x7a7078, 0, 3.4, -4.6); for (let i = 0; i < 8; i++) m.box(0.5, 7, 0.5, 0x8f848c, x0 + 1.9 + i * 3.75, 3.4, -4).box(0.3, 0.3, 0.2, 0xffe2a0, x0 + 1.9 + i * 3.75, 3, -3.7); m.box(w, 0.3, 14, 0x574f5a, 0, 0.05, 11); }
    if (l.startsWith('st')) { const c = l === 'st_nerja'; m.box(26, 0.95, 3, 0xb9b1a6, 0, 0.45, -4).box(26, 0.06, 0.3, 0xf5c83e, 0, 0.95, -2.7).box(12, 3.4, 4, c ? P.white : 0xc9705a, 0, 2.6, -8).slab([[-6.6, 0], [-5, 1.6], [5, 1.6], [6.6, 0]], 4.8, c ? P.terra : 0xeef3f8, 0, 4.3, -8); for (const x of [-4, 0, 4]) m.box(1.3, 1.9, 0.1, x ? 0xffe2a0 : 0x7d5638, x, 1.9, -5.96); m.put(raw(c ? 'tablica_nerja' : 'tablica_pila'), 8.6, 0.9, -4.2).put(raw('zegar_st'), -8.6, 0.9, -4.2).put(raw('bench'), 5, 0.9, -4.6).put(raw('bench'), -5, 0.9, -4.6); many(c ? ['palm_a', 'tree_orange'] : ['swierk_a', 'swierk_b'], 4, -17, -12); }
    const out = m.mesh(); out.receiveShadow = true; out.castShadow = true; return out;
  }
}
const cache = new Map<string, Model>();
/** A baked model as loose triangles, to be merged with others. */
function raw(id: string): Model {
  const old = cache.get(id); if (old) return old; const g = geo(id).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, m = new Model() as unknown as { pos: number[]; nor: number[]; col: number[] }; for (let i = 0; i < p.count; i++) { m.pos.push(p.getX(i), p.getY(i), p.getZ(i)); m.nor.push(n.getX(i), n.getY(i), n.getZ(i)); m.col.push(c.getX(i), c.getY(i), c.getZ(i)); } cache.set(id, m as unknown as Model); return m as unknown as Model;
}
