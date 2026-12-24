import * as THREE from 'three';
import { seeThrough, toon } from '../core/look';
import { Model, P, seeded } from '../core/model';
import { G, RAPIER, mound, solid, solidCyl, world } from '../core/physics';
import { geo, meta, part } from './assets';
import { PICNIC, STATUE, TRAMPOLINE, Village } from './map';
import { BED, FORT, PAPER, TUB, VOLCANO } from './pokoj';
import type { Prop, PropId } from './props';
import { heightAt } from './terrain';

const PI = Math.PI, H = PI / 2, WALL = 0xb9d6e6, STRIPE = 0xc6dfeb, SKIRT = 0xf8f3e8;
/** Railway round the room: past the station, along the wall, under the bed and back. */
export const RAILS: [number, number][] = [[0, 17], [12, 17.1], [24, 16.6], [28, 10], [28.4, -4], [28, -20], [22, -27.4], [0, -28.4], [-22, -27.2], [-34, -26], [-47, -26], [-51, -21.4], [-49.4, -14.6], [-42, -11.6], [-32, -10.6], [-27, -3], [-25.4, 9], [-18, 16.6]];
/** Things worth knowing where they are. */
export const SPOT = {
  bed: { x: BED.x, z: BED.z }, giant: { x: -46.4, y: BED.top - 0.05, z: -30.6 }, switch: { x: 17.6, z: -30.6 }, lamp: { x: 17.6, z: -35 }, chest: { x: 20.5, z: 31.4 }, nerja: { x: 11.6, z: 31.2 }, pila: { x: 29.4, z: 31.2 },
  box: { x: 48.4, z: 26.6 }, jacks: [[30.6, 11.4], [50.6, 9.6]] as [number, number][], top: { x: 41.4, z: 28.4 }, drum: TRAMPOLINE, house: { x: 31, z: -34 }, run: { x: 9, z: -35 }, zip: { ax: -28.6, ay: 8.3, az: -19.4, bx: -5.4, by: 2.75, bz: -16.4 },
  plane: { x: 5.2, z: -16.2 }, station: { x: 3, z: 19.4 }, eggs: [[-37.4, -4.2], [-38.2, -3.7], [-37.6, -3.2]] as [number, number][], pots: [[-35, 20.4, 0xd64a40], [-34.6, 32.4, 0x3f73a8], [-10.4, 32.6, 0xeebf45]] as [number, number, number][]
};
export class ZabawkiVillage extends Village {
  /** Everything that starts out alive: kind, place, way it faces. */
  readonly folk: [PropId, number, number, number][] = [];
  giant!: THREE.Object3D; ballerina!: THREE.Object3D; button!: THREE.Object3D; jacks: { lid: THREE.Object3D; man: THREE.Object3D; x: number; z: number }[] = []; tower: Prop[] = []; lava!: THREE.Mesh; globes: THREE.Object3D[] = []; glow!: THREE.Mesh; sheet!: THREE.CanvasTexture; chestLid = 0; plane!: THREE.Group; propeller!: THREE.Object3D; hook!: THREE.Object3D[];
  override build() {
    this.room(); this.bed(); this.shelf(); this.lampCorner(); this.house(); this.rug(); this.rails(); this.fort(); this.bowling(); this.dinos(); this.tub(); this.craft(); this.music(); this.start(); this.clutter(); this.living();
    this.twinkle = this.scenery.finish();
  }
  // ---------------------------------------------------------------- helpers
  private obj(id: string, x: number, y: number, z: number, ry = 0, s = 1) { const m = part(id); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); this.scene.add(m); return m; }
  private set(id: string, x: number, z: number, ry = 0, y = heightAt(x, z), s = 1) { this.scenery.put(id, x, z, ry, s, y, false); }
  private hard(id: string, x: number, z: number, ry = 0, y = heightAt(x, z), s = 1, fat = 0.94) { this.set(id, x, z, ry, y, s); this.scenery.block(id, x, z, ry, s, y, fat); }
  private many(id: PropId, spots: [number, number, number?][]) { for (const [x, z, ry] of spots) this.add(id, x, z, { ry: ry ?? x * 1.3 }); }
  /** A sloping floor from one point to another. */
  private slope(a: [number, number, number], b: [number, number, number], w: number, friction = 0.8) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(D.y / l), Math.atan2(D.x, D.z), 0, 'YXZ')), m = A.addScaledVector(D, 0.5).add(new THREE.Vector3(0, -0.12, 0).applyQuaternion(q));
    world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, 0.12, l / 2 + 0.06).setTranslation(m.x, m.y, m.z).setRotation(q).setFriction(friction).setFrictionCombineRule(friction < 0.1 ? RAPIER.CoefficientCombineRule.Min : RAPIER.CoefficientCombineRule.Average).setCollisionGroups(G.world));
  }
  // ---------------------------------------------------------------- walls, window, skirting board
  private room() {
    const s = this.scenery, z = -40.2, m = new Model();
    for (let x = -92; x < 92; x += 4) if (x + 4 < 5.6 || x > 22.4) m.box(4, 26, 0.4, (x / 4) % 2 ? WALL : STRIPE, x + 2, 16.6, 0); m.box(16.8, 8, 0.4, WALL, 14, 7.4, 0); m.box(184, 3.4, 0.7, SKIRT, 0, 1.7, 0.1).box(184, 0.34, 0.95, 0xe9e0cd, 0, 3.5, 0.15);
    s.model(m, 0, z, 0, 0); this.set('okno_olb', 14, -40, 0, 10.6, 1);
    for (const q of [1, -1]) s.model(new Model().box(0.7, 3.4, 90, SKIRT, 0, 1.7, 0).box(0.95, 0.34, 90, 0xe9e0cd, 0, 3.5, 0).box(0.4, 20, 90, q > 0 ? STRIPE : WALL, q * 0.3, 13.6, 0), q * 57.2, 0, 0, 0);
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(17, 18), new THREE.MeshBasicMaterial({ color: 0xcfe9ee })); this.glow.position.set(14, 19.6, -40.7); this.scene.add(this.glow);
  }
  // ---------------------------------------------------------------- the bed: a mattress to bounce on and a dark world below
  private bed() {
    const { x, z, w, d, top } = BED, s = this.scenery; this.set('lozko_dol', x, z, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) solid(x + a * (w / 2 - 0.8), 1.6, z + b * (d / 2 - 0.8), 1.5, 3.4, 1.5);
    const mat = seeThrough(), up = part('lozko_gora', mat); up.position.set(x, 0, z); up.matrixAutoUpdate = false; up.updateMatrix(); this.scene.add(up); s.roofs.push({ inv: new THREE.Matrix4(), box: new THREE.Box3(new THREE.Vector3(x - w / 2 - 0.4, -1, z - d / 2), new THREE.Vector3(x + w / 2 + 0.4, 2.6, z + d / 2 + 0.4)), gone: mat.gone, shade: up });
    solid(x, top - 1, z, w, 2, d); solid(x - w / 2 - 0.2, top + 1.6, z, 0.6, 4, d); this.bouncy.push({ x: x + 1, z: z + 2.4, w: w / 2 - 1.6, d: d / 2 - 3, y: top });
    // The giant teddy asleep on the pillows.
    for (const [px, pz, r] of [[-49, -34.2, 0.06], [-38.6, -34.4, -0.08]]) { this.set('poduszka_olb', px, pz, r, top - 0.1); solid(px, top + 0.75, pz, 8.2, 1.7, 5, r); this.bouncy.push({ x: px, z: pz, w: 3.9, d: 2.3, y: top + 1.6 }); }
    this.giant = this.obj('mis_olb', SPOT.giant.x, SPOT.giant.y, SPOT.giant.z, 0.3); solidCyl(SPOT.giant.x, top + 2.4, SPOT.giant.z, 1.9, 5);
    // Books piled up like stairs; an unseen slope makes them easy to climb.
    const B = ['a', 'b', 'c', 'd', 'e']; for (let i = 0; i < 7; i++) for (let k = 0; k <= i; k++) this.set(`ksiazka_${B[(i * 3 + k) % 5]}`, -16.9 - i * 1.68, -33.4 + ((i + k) % 3 - 1) * 0.14, ((i * 7 + k * 3) % 5 - 2) * 0.03, k * 0.75, 1); this.slope([-14.4, 0, -33.4], [-27.9, top + 0.02, -33.4], 2.9); for (let i = 1; i < 7; i++) solid(-16.9 - i * 1.68, i * 0.375, -33.4, 1.6, i * 0.7, 2.7);
    // A slide made of a cardboard tube cut in half.
    const L = 10.2, a = Math.atan2(top - 0.35, 8.8), m = new Model(), sx = -48; m.box(2.6, 0.12, L, 0xf5c83e, 0, 0, 0).box(0.16, 0.7, L, 0xe2564b, 1.36, 0.28, 0).box(0.16, 0.7, L, 0xe2564b, -1.36, 0.28, 0); const chute = m.mesh(); chute.position.set(sx, (top + 0.35) / 2, z + d / 2 + 4.4); chute.rotation.x = a; this.scene.add(chute);
    this.slope([sx, 0.38, z + d / 2 + 8.8], [sx, top + 0.06, z + d / 2 - 0.1], 2.6, 0.01); for (const q of [1, -1]) world.createCollider(RAPIER.ColliderDesc.cuboid(0.08, 0.5, L / 2).setTranslation(sx + q * 1.36, (top + 0.35) / 2 + 0.4, z + d / 2 + 4.4).setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) }).setFriction(0).setCollisionGroups(G.world)); for (const [k, h] of [[1.6, 4.1], [4.6, 2.4]]) s.model(new Model().cyl(0.14, 0.14, h, P.woodPale, 1.1, h / 2).cyl(0.14, 0.14, h, P.woodPale, -1.1, h / 2), sx, z + d / 2 + k);
    // The washing line to the rug, for daredevils: two coat hangers side by side.
    const Z = SPOT.zip, A = new THREE.Vector3(Z.ax, Z.ay, Z.az), D = new THREE.Vector3(Z.bx, Z.by, Z.bz), l = A.distanceTo(D), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().sub(A).normalize()); this.hook = [];
    for (const k of [0, 1]) { const c = new Model().cyl(0.045, 0.045, l, 0x4f5a78).mesh(); c.position.copy(A).add(D).multiplyScalar(0.5); c.position.z += k * 1.1; c.quaternion.copy(q); this.scene.add(c); const h = new Model().torus(0.14, 0.035, P.metal, 0, 0.1, 0).slab([[-0.5, -0.25], [0, 0.02], [0.5, -0.25], [0.42, -0.27], [0, -0.06], [-0.42, -0.27]], 0.08, 0xe2564b).mesh(); h.position.set(Z.ax, Z.ay - 0.1, Z.az + k * 1.1); this.scene.add(h); this.hook.push(h); }
    s.model(new Model().cyl(0.22, 0.26, 8.6 - top + 1, 0xe08a4e, -0.4, (8.6 - top + 1) / 2 - 1, 0.5).box(0.3, 0.3, 2.2, 0xe08a4e, -0.4, 8.35 - top, 0.5), Z.ax, Z.az, 0, top); s.model(new Model().cyl(0.2, 0.24, 3.1, 0x3f7fc4, 0.7, 1.55, 0.5).box(0.3, 0.3, 2.2, 0x3f7fc4, 0.7, 2.85, 0.5), Z.bx, Z.bz); solidCyl(Z.bx + 0.7, 1.5, Z.bz + 0.5, 0.25, 3);
    // Lost for ever under the bed.
    this.many('sock', [[-34, -23.4], [-44, -31], [-52, -28.6]]); this.many('guzik', [[-37, -30], [-45.6, -22.6], [-31.4, -29.4]]); this.many('kulka_b', [[-39.4, -33.6], [-50, -33.8]]); this.many('kosc', [[-46.2, -34], [-33.4, -33.6]]); this.add('kluczyk', -51.6, -31.6); this.add('spinacz', -36.2, -34.6); this.add('lantern', -30.2, -21.4); this.add('cheese', -52, -36); this.hard('ksiazka_c', -33.6, -36, 0.5, 0); this.hard('kredka_olb_p', -47, -36.6, 0.2, 0.42); this.add('teddy', -42.4, -36.4);
    this.many('pillow', [[-34, -22, 0.4], [-31.4, -31, 1]]); for (const p of this.props.slice(-2)) { p.body.setTranslation({ x: p.pos.x, y: top + 0.4, z: p.pos.z }, true); p.home.p.y = top + 0.4; p.snap(); }
  }
  // ---------------------------------------------------------------- bookshelf, marble run, lamp
  private shelf() {
    const s = this.scenery; this.hard('regal_olb', -4.4, -37.2, 0, 0); this.hard('ksiazka_d', -11, -32.8, 0.3, 0); this.set('ksiazka_a', -10.8, -32.9, 0.1, 0.75); solid(-10.8, 1.1, -32.9, 3.8, 0.72, 2.6, 0.1); this.add('book', -7.6, -33); this.add('snowglobe', -6.4, -33.4); this.add('clock', 1.4, -33.2); this.add('vase', -3.4, -33.6);
    // Marble run: gutters on posts, zigzagging down to a bell.
    const R = RUN.map(p => new THREE.Vector3(...p)), C = [0xe2564b, 0xf5c83e, 0x6bb35a, 0x4f8fd6]; for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], l = a.distanceTo(b) + 0.5, g = new Model().box(0.95, 0.1, l, C[i % 4], 0, -0.1, 0).box(0.1, 0.42, l, C[i % 4], 0.5, 0.08, 0).box(0.1, 0.42, l, C[i % 4], -0.5, 0.08, 0).mesh(); g.position.copy(a).add(b).multiplyScalar(0.5); g.lookAt(b.x, b.y, b.z); this.scene.add(g); }
    for (const [x, z, h, c] of [[5.6, -36.6, 6.6, 0xe2564b], [13, -36.6, 5.2, 0x4f8fd6], [5.6, -34.2, 3.8, 0xf5c83e], [13, -34.2, 3.2, 0x6bb35a]] as const) { s.model(new Model().cyl(0.32, 0.36, h, c, 0, h / 2).cyl(0.55, 0.6, 0.3, P.woodPale, 0, 0.15), x, z); solidCyl(x, h / 2, z, 0.4, h); }
    s.model(new Model().box(1.6, 1.5, 1.6, 0x4f8fd6, 0, 0.75).cyl(0.08, 0.08, 1, P.metal, 0, 1.9).ball(0.24, P.red, 0, 2.45), SPOT.run.x, -31.2); solid(SPOT.run.x, 0.75, -31.2, 1.6, 1.5, 1.6); this.many('kulka_r', [[12, -30.4], [6.4, -30.2]]); this.add('kulka_y', 6.8, -31.6);
  }
  private lampCorner() { this.set('grzybek', SPOT.lamp.x, SPOT.lamp.z, 0, 0); solidCyl(SPOT.lamp.x, 1.8, SPOT.lamp.z, 1.3, 3.6); this.set('wlacznik', SPOT.switch.x, SPOT.switch.z, 0, 0); this.button = this.obj('wlacznik_guzik', SPOT.switch.x, 0.1, SPOT.switch.z); mound(SPOT.switch.x, 0, SPOT.switch.z, 1.2, 1.2, 0.28, 0.45, true); }
  // ---------------------------------------------------------------- the dollhouse, set for tea
  private house() {
    const { x, z } = SPOT.house, s = this.scenery; this.set('domek_dol', x, z, 0, 0); solid(x, 1.9, z - 3.65, 16.4, 3.8, 0.3); for (const q of [1, -1]) solid(x + q * 8.1, 1.9, z, 0.35, 3.8, 7.4); const mat = seeThrough(), roof = { inv: new THREE.Matrix4(), box: new THREE.Box3(new THREE.Vector3(x - 8.2, -1, z - 3.8), new THREE.Vector3(x + 8.2, 3.2, z + 4.4)), gone: mat.gone };
    for (const id of ['domek_gora', 'domek_dach']) { const m = part(id, mat); m.position.set(x, 0, z); m.matrixAutoUpdate = false; m.updateMatrix(); this.scene.add(m); s.roofs.push({ ...roof, shade: m }); }
    this.hard('stolik', PICNIC.x, PICNIC.z, 0, 0.05); for (const [dx, dz, r] of [[-1.5, 0.1, H], [1.5, 0.1, -H], [0, -1.3, 0]] as const) this.add('stool', PICNIC.x + dx, PICNIC.z + dz, { ry: r }); const T = geo('stolik').boundingBox!.max.y + 0.08; this.add('teapot', PICNIC.x, PICNIC.z, { y: T }); this.add('cup', PICNIC.x - 0.4, PICNIC.z + 0.15, { y: T }); this.add('cup', PICNIC.x + 0.45, PICNIC.z - 0.1, { y: T });
    this.hard('szafa_biala', x - 7.2, z - 2.5, 0.1, 0.05); this.wardrobe.push([x - 7, z - 0.7]); this.hard('lozeczko', x + 6.4, z - 2.4, 0, 0.05); this.hard('kuchnia', x + 5.4, z + 0.6, -H, 0.05, 0.75); this.hard('kanapa_dzieci', x - 3.4, z - 2.8, 0, 0.05); this.bouncy.push({ x: x - 3.4, z: z - 2.7, w: 1.1, d: 0.4, y: 0.6 }); this.set('lampa_stojaca', x - 1.6, z - 3.1, 0, 0.05);
    this.add('crown', x - 5.8, z + 1.6); this.add('flowercrown', x - 6.6, z + 2.2); this.add('wizard', x - 5, z - 0.4); this.add('teddy', x + 3, z - 2.8); this.many('cupcake', [[24.6, -29], [41, -30.4]]); this.many('cake', [[38, -27.6]]); this.many('banana', [[22, -23.4]]); this.many('apple', [[25.4, -26.2], [33.4, -28.6], [19, -24]]); this.add('paczek', 40.2, -27.8); this.add('cheese', 36.6, -29.2); this.add('strawhat', 25.2, -31.6); this.add('handbag', 23.6, -33.2); this.add('perfume', 37.6, -33.4); this.add('basket', 27.4, -29.4); this.add('broom', 38, -35.8);
    // The ball pit next door.
    const bx = 48, bz = -33, m = new Model(); for (const [dx, dz, w, d] of [[0, 4.6, 11, 0.7], [0, -4.6, 11, 0.7], [5.4, 0, 0.7, 9], [-5.4, 0, 0.7, 9]]) { m.box(w, 0.9, d, dx ? 0xf5c83e : 0xe2564b, dx, 0.45, dz); solid(bx + dx, 0.45, bz + dz, w, 0.9, d); } m.box(10.4, 0.06, 8.6, 0x8fd0f0, 0, 0.03); s.model(m, bx, bz);
    const r = seeded(9); for (let i = 0; i < 46; i++) this.add((['kulka_r', 'kulka_b', 'kulka_y', 'kulka_g'] as PropId[])[i % 4], bx + (r() - 0.5) * 9, bz + (r() - 0.5) * 7.4, { y: 0.1 + (i % 3) * 0.62 });
  }
  // ---------------------------------------------------------------- the street rug
  private rug() {
    const s = this.scenery; for (const [id, x, z, r] of [['chatka_a', -9.4, -4.8, 0], ['chatka_b', -4.6, -4.9, 0], ['chatka_c', 8.8, 4.2, 0], ['chatka_a', 4.6, 4.6, 0], ['chatka_c', 9.2, -5, 0]] as const) this.hard(id, x, z, r);
    for (const [x, z] of [[4.4, -5.6], [11, -2.6], [-11.4, 2.4], [-3, 3], [11.4, 6.6], [-18.6, -11.4], [18.6, -11.4], [18.6, 11.6], [-10.6, 6.6]]) { this.set('drzewko_plast', x, z, x); solidCyl(x, 1, z, 0.25, 2); s.trees.push({ x, z, id: 'drzewko' }); }
    this.set('swiatla', -2.9, -2.8, 0); this.set('swiatla', 2.9, 2.8, PI); this.set('znak_stop', 2.9, -10.9, 0); this.set('znak_p', -17.4, 11.4, 0); this.set('znak_stop', -16.8, 2.6, H); for (const [x, z] of [[-2.9, -2.8], [2.9, 2.8], [2.9, -10.9], [-17.4, 11.4], [-16.8, 2.6]]) solidCyl(x, 1.2, z, 0.12, 2.4);
    { const x = 17.6, z = 4.6; this.set('garaz', x, z + 1.2, PI + H, 0, 0.72); solid(x + 1.5, 1.5, z + 1.2, 0.5, 3, 5.2); solid(x, 1.5, z + 3.8, 3.6, 3, 0.3); solid(x, 1.5, z - 1.4, 3.6, 3, 0.3); this.set('dystrybutor', 17.4, -3.4, -H); solid(17.4, 1, -3.4, 0.7, 2, 0.9); }
    this.many('toycar', [[-6.4, 8.8, H], [6.6, -9.2, -H], [13.6, 2.2, 0], [-14, -4.4, 0], [0.4, 5.6, 0], [15.4, 10.8, 1], [-5, 0.2, H], [-18.8, 6.2, 1]]); this.many('ciuchcia', [[-7.4, 2.4], [7.2, 1.8, 1]]); this.many('cone', [[4.6, -9.2], [4.6, -8]]); this.pair('skateboard', 'scooter', 16.4, -9.6, 0.4, 1.2); this.pair('salta_a', 'salta_b', -18.8, 0.2, H, 1.2); this.pair('bici_a', 'bici_b', 17, 10.2, 0.2);
    this.ramp(9.4, -15.8, H); this.ramp(-9.6, -20.4, -H); this.pair('skateboard', 'skateboard', 2, -15, 1.5, 0.9); this.box3(16.8, -15.8);
    // A goal made of crayons.
    const g = new Model(), c = 0xe2453c; for (const q of [1, -1]) g.cyl(0.2, 0.2, 2.6, c, 0, 1.3, q * 2.4).cyl(0.02, 0.2, 0.34, 0xf2c3a0, 0, 2.76, q * 2.4); g.cyl(0.13, 0.13, 4.8, 0x3f7fc4, 0, 2.4, 0, H); for (let i = 0; i < 9; i++) g.box(0.03, 0.03, 2.4, P.white, 0.55, 0.1 + i * 0.28, 0, 0, 0, 0).box(0.03, 2.5, 0.03, P.white, 0.55, 1.25, -2.3 + i * 0.575); s.model(g, 22.4, -20.6); solid(23.1, 1.2, -20.6, 0.2, 2.4, 4.8); for (const q of [1, -1]) solidCyl(22.4, 1.3, -20.6 + q * 2.4, 0.22, 2.6);
    this.add('football', 13, -20.6); this.add('beachball', 10.6, -22.4); this.add('football', 6, -21.4); this.seesawAt(-1.4, -21.8, 0); this.plane = new THREE.Group(); this.plane.add(part('samolot')); this.propeller = part('smiglo'); this.propeller.position.set(0, 0, 1.2); this.plane.add(this.propeller); this.scene.add(this.plane);
  }
  private box3(x: number, z: number) { this.boxes(x, z, 3, H); }
  /** Sleepers and rails under the little train, and its station. */
  private rails() {
    const curve = new THREE.CatmullRomCurve3(RAILS.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'catmullrom', 0.35); curve.arcLengthDivisions = 400; const L = curve.getLength(), n = Math.round(L / 0.95), p = new THREE.Vector3(), t = new THREE.Vector3(), m = new Map<string, Model>();
    for (let i = 0; i < n; i++) { const u = i / n; curve.getPointAt(u, p); curve.getTangentAt(u, t); const y = heightAt(p.x, p.z), ry = Math.atan2(t.x, t.z), cx = Math.floor(p.x / 22) * 22, cz = Math.floor(p.z / 22) * 22, k = `${cx},${cz}`; let q = m.get(k); if (!q) m.set(k, (q = new Model())); q.box(1.9, 0.07, 0.34, 0xb98452, p.x - cx, y + 0.03, p.z - cz, 0, ry); for (const e of [0.62, -0.62]) q.box(0.1, 0.09, 0.99, 0xe8a33d, p.x - cx + Math.cos(ry) * e, y + 0.1, p.z - cz - Math.sin(ry) * e, 0, ry); }
    for (const [k, q] of m) { const [x, z] = k.split(',').map(Number); this.scenery.model(q, x, z, 0, 0); }
    const { x, z } = SPOT.station, s = this.scenery; this.hard('deska_y', x - 4, z + 0.1, 0, 0); this.hard('deska_r', x, z + 0.1, 0, 0); this.hard('deska_y', x + 4, z + 0.1, 0, 0); for (const q of [-5, 5]) { this.set('walec_b', x + q, z + 0.6, 0, 0, 0.8); solidCyl(x + q, 1.6, z + 0.6, 0.6, 3.2); } s.model(new Model().slab([[-6.6, 0], [0, 1.5], [6.6, 0]], 2.4, 0xe2564b, 0, 3.2, 0.5).cyl(0.62, 0.62, 0.1, 0xfffaf0, 0, 3.9, 1.76, H).cyl(0.68, 0.68, 0.08, 0x4f8fd6, 0, 3.9, 1.74, H).box(0.07, 0.4, 0.05, P.dark, 0, 4.05, 1.84).box(0.3, 0.07, 0.05, P.dark, 0.12, 3.9, 1.84), x, z, 0, 0); this.add('suitcase', x - 2, z + 0.4, { y: 0.56 }); this.add('suitcase', x + 1.6, z + 0.3, { y: 0.56 });
  }
  // ---------------------------------------------------------------- the castle of bricks
  private fort() {
    const { x0, x1, z0, z1 } = FORT, L = ['blok_a', 'blok_b', 'blok_c', 'blok_d', 'blok_e', 'blok_f'], W = 37.4, E = 53.2, N0 = -23.4, S0 = -5.6; void [x0, x1, z0, z1]; let n = 0; const wall = (ax: number, az: number, bx: number, bz: number, ry: number, h = 1) => { const l = Math.hypot(bx - ax, bz - az), k = Math.round(l / 2.05); for (let i = 0; i < k; i++) for (let y = 0; y < h; y++) this.set(L[n++ % 6], ax + ((bx - ax) * (i + 0.5)) / k, az + ((bz - az) * (i + 0.5)) / k, ry, y * 2.02); solid((ax + bx) / 2, h * 1.01, (az + bz) / 2, ax === bx ? 2 : l, h * 2.02, ax === bx ? l : 2); };
    wall(W + 1, N0, E - 1, N0, 0, 2); wall(W, N0 + 1, W, S0 - 1, H); wall(E, N0 + 1, E, S0 - 1, -H); wall(W + 1, S0, W + 5.4, S0, 0); wall(E - 5.4, S0, E - 1, S0, 0);
    for (const [x, z, c] of [[W, N0, 'r'], [E, N0, 'b'], [W, S0, 'b'], [E, S0, 'r']] as const) { this.set(`walec_${c}`, x, z, 0, 0, 1.25); this.set(`stozek_${c === 'r' ? 'y' : 'g'}`, x, z, 0, 5, 1.05); solidCyl(x, 2.5, z, 1.06, 5); }
    // The gate.
    const gx = (W + E) / 2; for (const q of [1, -1]) { this.set('walec_y', gx + q * 2.2, S0, 0, 0, 0.9); solidCyl(gx + q * 2.2, 1.8, S0, 0.76, 3.6); } this.set('luk_r', gx, S0, 0, 3.6, 1.1); solid(gx, 4.6, S0, 4.8, 1.8, 1.7);
    // Up the planks onto the wall.
    this.slope([W + 8.4, 0, N0 + 2.4], [W + 1.6, 2.06, N0 + 2.4], 1.7); this.scenery.model(new Model().box(7.3, 0.2, 1.7, 0xf5c83e, 0, 1, 0, 0, 0, -0.295), W + 5, N0 + 2.4, 0, 0); this.hard('deska_b', W + 1.6, N0 + 2.4, 0, 1.52);
    for (const [x, z, ry] of [[48.4, -19.4, 2.67], [42.2, -19.6, -2.7]]) { this.scenery.put('cannon_base', x, z, ry, 1.1, 0); const b = part('cannon_barrel'), pv = meta('cannon_base').pivot ?? [0, 0.53, 0]; b.scale.setScalar(1.1); b.position.set(x, pv[1] * 1.1, z); b.rotation.order = 'YXZ'; b.rotation.set(-0.2, ry + PI, 0); this.scene.add(b); this.barrels.push(b); }
    // The big tower that wants knocking down.
    const K = ['klocekA', 'klocekB', 'klocekC', 'klocekD'] as PropId[], k = geo('klocekA').boundingBox!, kw = k.max.x - k.min.x + 0.015, kh = k.max.y - k.min.y + 0.004; for (let l = 0; l < 6; l++) { const w = 4 - Math.ceil(l / 2); for (let i = 0; i < w; i++) this.tower.push(this.add(K[(i + l) % 4], 45.2 + (i - (w - 1) / 2) * kw, -13.2, { y: l * kh })); } for (const p of this.tower) p.body.sleep();
    this.pair('sanki', 'sanki', 39.4, -9, 0.2, 1.2); this.many('klocekA', [[41, -10.4], [50.6, -9]]); this.many('klocekB', [[49.2, -10.6], [40.2, -15]]); this.many('klocekD', [[51.4, -13.6]]); this.many('helmet', [[39.6, -13], [51.6, -17]]); this.many('naparstek', [[44.6, -9.2], [50.8, -20.8], [30.6, -6.2]]); this.add('drum', 40.2, -20.4); this.add('trumpet', 51.4, -10.8); this.add('pirate', 45.4, -21.2); this.add('barrel', 50.8, -15.6); this.add('barrel', 40.8, -12.2); this.pair('stick', 'stick', 45.8, -8.6, 0.6); this.crate(39.2, -17.6, 0.2, 'kulka_r', 4);
    // The general at the gate has lost his hat.
    this.obj('zolnierz', STATUE.x, 1.92, STATUE.z, 0, 1.6); for (const [lx, ly, lz] of meta('zolnierz').legs as number[][]) this.obj('zolnierz_noga', STATUE.x + lx * 1.6, 1.92 + ly * 1.6, STATUE.z + lz * 1.6, 0, 1.6); this.set('szpulka', STATUE.x, STATUE.z, 0, 0, 0.62); solidCyl(STATUE.x, 1.4, STATUE.z, 0.6, 2.8);
  }
  private bowling() {
    const z = 2.6, x0 = 53.6, x1 = 37, l = x0 - x1, m = new Model(); for (let i = 0; i < 7; i++) m.box(l, 0.05, 0.3, [P.woodPale, 0xe2c08f, 0xd3a878][i % 3], 0, 0.01, -0.94 + i * 0.31); this.scenery.model(m, (x0 + x1) / 2, z, 0, 0); solid((x0 + x1) / 2, -0.01, z, l, 0.09, 2.2); for (const q of [1, -1]) for (let i = 0; i < 4; i++) { this.set('olowek_olb', x1 + 6 + 0, z + q * 1.5, 0, 0.1, 0.36); this.set(`kredka_olb_${'rygb'[i]}`, x1 + 2.1 + i * 4.1, z + q * 1.4, 0, 0.32, 0.72); } for (const q of [1, -1]) solid((x0 + x1) / 2, 0.3, z + q * 1.4, l, 0.6, 0.5);
    this.hard('pudelko_farb', x0 + 1, z, H, 0); solid(x0 + 0.9, 0.7, z, 0.4, 1.4, 3); const pins: Prop[] = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pins.push(this.add('bolo', 49.8 + r * 0.44, z + (i - r / 2) * 0.48, { y: 0.05 })); this.stand(pins, 'bolos', [0, 1].map(i => this.add('bola', 36, z - 0.4 + i * 0.8)));
  }
  // ---------------------------------------------------------------- dinosaurs
  private dinos() {
    const s = this.scenery, V = VOLCANO, y = heightAt(V.x, V.z); this.set('wulkan', V.x, V.z, 0, y - 0.1); for (const [r, h, at] of [[4.4, 1.1, 0], [3.4, 1.9, 0], [2.5, 2.7, 0], [1.9, 3.3, 0]]) solidCyl(V.x, y + h / 2 + at, V.z, r, h); for (let i = 0; i < 3; i++) this.slope([V.x + Math.sin(i * 2.1 + 0.6) * 5, y, V.z + Math.cos(i * 2.1 + 0.6) * 5], [V.x + Math.sin(i * 2.1 + 0.6) * 1.8, y + 3.32, V.z + Math.cos(i * 2.1 + 0.6) * 1.8], 1.6);
    this.lava = new THREE.Mesh(new THREE.CircleGeometry(1.25, 20).rotateX(-H), new THREE.MeshBasicMaterial({ color: 0xff8a3c })); this.lava.position.set(V.x, y + 3.36, V.z); this.scene.add(this.lava);
    for (const [x, z, k] of [[-52.4, 4.6, 1], [-41, -6, 0.9], [-36.4, 6.8, 1.05], [-49.6, 9.4, 0.85], [-33.6, 1.2, 0.8], [-43.2, 11.2, 1]]) { this.set('palma_plast', x, z, x, heightAt(x, z) + 0.2 * k, k); solidCyl(x, heightAt(x, z) + 1.4, z, 0.24, 2.8); s.trees.push({ x, z, id: 'palma' }); }
    for (const [x, z] of SPOT.eggs) this.add('jajo', x, z); this.many('kosc', [[-40, 3.4], [-51, 7.4], [-35.2, -1.6], [-45, 7]]); this.set('rock_a', -53.4, 0.6, 0); this.set('rock_a', -38, 9.6, 1); this.hard('rock_b', -52.8, -3.8, 0.4); this.many('carrot', [[-42.6, 5.4], [-38.8, 1.2]]); this.add('watermelon', -46.2, 11); this.add('banana', -36.2, 4.2); this.pinata(-39.4, 7.4, 3.6); s.model(new Model().cyl(0.09, 0.12, 4.2, P.wood, 1.6, 2.1).box(2, 0.12, 0.12, P.wood, 0.7, 4, 0), -39.4, 7.4); solidCyl(-37.8, 2.4, 7.4, 0.12, 4.4);
  }
  private tub() {
    this.set('miska', TUB.x, TUB.z, 0, 0.1, TUB.r); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; if (i === 3 || i === 4) continue; solid(TUB.x + Math.sin(a) * (TUB.r + 0.05), 0.2, TUB.z + Math.cos(a) * (TUB.r + 0.05), 1.7, 0.46, 0.5, a); }
    const w = new THREE.Mesh(new THREE.CircleGeometry(TUB.r, 40).rotateX(-H), toon({ color: 0x7fd0ea, transparent: true, opacity: 0.62, depthWrite: false })); w.position.set(TUB.x, TUB.y, TUB.z); w.renderOrder = 1; this.scene.add(w);
    this.many('boat', [[-46.4, 24], [-42.6, 27.6]]); this.pair('flamingo', 'flamingo', -44, 23.4, 0.4, 1.8); this.many('duck', [[-47.6, 27], [-41, 24.2]]); this.crate(-36.4, 24.2, 0.2, 'balloonWater', 6); this.add('soap', -37, 27); this.add('towel', -51.6, 19.6); this.add('towel', -38, 31.6, { ry: 1 }); this.add('bucket', -36.8, 29); this.add('wateringcan', -52.4, 31.6); this.add('spade', -50.2, 33); this.add('starfish', -39.4, 32.8); this.add('fish', -45, 26); this.add('toiletroll', -53, 26.4); this.add('toiletroll', -53.2, 24.8); this.hydrant(-35.6, 16.6);
  }
  // ---------------------------------------------------------------- paper, crayons, paint
  private craft() {
    const c = document.createElement('canvas'); c.width = 1280; c.height = 800; this.sheet = new THREE.CanvasTexture(c); this.sheet.colorSpace = THREE.SRGBColorSpace; this.sheet.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(PAPER.hx * 2, PAPER.hz * 2).rotateX(-H), new THREE.MeshBasicMaterial({ map: this.sheet, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.position.set(PAPER.x, 0.012, PAPER.z); m.renderOrder = 0; this.scene.add(m); this.paper = c;
    (['kredka_r', 'kredka_y', 'kredka_g', 'kredka_b', 'kredka_p', 'kredka_o', 'kredka_r', 'kredka_b'] as PropId[]).forEach((id, i) => this.add(id, -31 + i * 2.4, i % 2 ? 20.2 : 19.8, { ry: i * 0.7 }));
    for (const [x, z, col] of SPOT.pots) { this.set('farba', x, z, x); solidCyl(x, 1, z, 1.05, 2); this.scenery.model(new Model().cyl(1.7, 1.7, 0.02, col, 0, 0.012).cyl(0.7, 0.7, 0.02, col, 1.7, 0.012, 0.8).cyl(0.4, 0.4, 0.02, col, -1.6, 0.012, 1.2), x, z, 0, 0); }
    this.set('olowek_olb', -22, 35.4, 0.04, 0.5); solid(-22, 0.5, 35.4, 11.4, 1, 0.9, 0.04); this.set('kredka_olb_o', -33.6, 24.6, 1.4, 0.44); solid(-33.6, 0.42, 24.6, 0.8, 0.84, 4.8, 0.03); this.hard('szpulka', -11, 26.6); this.hard('szpulka', -11.2, 24.4, 0, 0, 0.8); this.hard('gumka', -14.6, 19.8, 0.5); this.many('gumka', [[-26.4, 24.2], [-18, 30]]); this.many('spinacz', [[-15.4, 22.6], [-28.6, 31], [-12.4, 21]]); this.many('guzik', [[-16.2, 26.4], [-24, 29.6], [-13, 30], [-30.6, 34.6]]); this.many('naparstek', [[-12.8, 28.6], [-31.8, 27.4]]); this.add('brush', -32.6, 21.8); this.add('beret', -29.6, 18.2);
    this.many('paintRed', [[-19.6, 19.4]]); this.many('paintBlue', [[-21, 19.2]]); this.many('paintYellow', [[-22.4, 19.4]]); this.add('magnes', -13.4, 23.4); this.add('scarf', -11.4, 34.6);
    // A long snake of dominoes.
    const L: Prop[] = [], q = new THREE.CatmullRomCurve3([[-7, 23.4], [-2, 22.4], [3.2, 23.4], [4.8, 26], [2.4, 28.2], [-2.6, 28.6], [-5.8, 30.4], [-5.4, 33.2], [-1.4, 34.6], [4.4, 34]].map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 46; for (let i = 0; i < n; i++) { const p = q.getPointAt(i / (n - 1)), t = q.getTangentAt(i / (n - 1)); L.push(this.add('domino', p.x, p.z, { ry: Math.atan2(t.x, t.z) })); } this.stand(L, 'domino');
  }
  paper!: HTMLCanvasElement;
  // ---------------------------------------------------------------- the band
  private music() {
    const s = this.scenery, D = TRAMPOLINE; this.keyboard(); this.set('beben_olb', D.x, D.z, 0, 0); world.createCollider(RAPIER.ColliderDesc.cylinder(0.72, 2.5).setTranslation(D.x, 0.76, D.z).setRestitution(0.9).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setCollisionGroups(G.world)); this.set('paleczka', D.x - 1.6, D.z + 4.2, 0.4, 0.2); this.hard('ksiazka_e', D.x - 4, D.z + 0.4, H, 0);
    this.roundabout = this.obj('bak_olb', SPOT.top.x, 0.05, SPOT.top.z); solidCyl(SPOT.top.x, 0.3, SPOT.top.z, 1.4, 0.6);
    this.set('pozytywka', SPOT.box.x, SPOT.box.z, 0, 0); solidCyl(SPOT.box.x, 0.7, SPOT.box.z, 3, 1.4); this.ballerina = this.obj('balerina', SPOT.box.x, 1.4, SPOT.box.z);
    for (const [x, z] of SPOT.jacks) { this.obj('pajac_pudlo', x, 0, z); solid(x, 0.55, z, 1.4, 1.1, 1.4); const lid = this.obj('pajac_wieko', x, 1.12, z - 0.68), man = this.obj('pajac', x, 0.1, z); man.visible = false; this.jacks.push({ lid, man, x, z }); }
    this.add('drumkit', 36.4, 31, { ry: 0.3 }); this.add('xylophone', 33.4, 19.6, { ry: 0.4 }); this.add('guitar', 46, 32.4); this.add('trumpet', 38, 20.2); this.many('maracas', [[36.6, 20], [44.6, 21.4]]); this.many('tambourine', [[39.4, 23], [51.6, 21]]); this.add('castanets', 45.4, 24); this.add('cordobes', 46.4, 20.6); this.tune('boombox', 53, 31.4, 'disco', { ry: -0.6 }); this.tune('radio', 32, 31.6, 'salsa', { ry: 0.4 }); this.add('kluczyk', 43.6, 24.6); this.add('megaphone', 49.4, 20.4); s.lights([31, 5, 10.4], [54, 5, 10.4], 1.2); for (const x of [31, 54]) { s.model(new Model().cyl(0.14, 0.18, 5.1, 0xe87fb0, 0, 2.55), x, 10.4); solidCyl(x, 2.5, 10.4, 0.2, 5); }
  }
  /** Where they arrive: beside the magic box, between two snow globes. */
  private start() {
    const c = SPOT.chest; this.obj('skrzynia', c.x, 0, c.z, 0, 0.62); solid(c.x, 1, c.z - 0.2, 3.4, 2, 3.2);
    for (const [id, p] of [['kula_nerja', SPOT.nerja], ['kula_pila', SPOT.pila]] as const) { const m = this.obj(id, p.x, 0, p.z), g = new THREE.Mesh(new THREE.SphereGeometry(1.75, 28, 18), toon({ color: 0xe4f6ff, transparent: true, opacity: 0.24, depthWrite: false })); g.position.y = 1.95; g.renderOrder = 2; m.add(g); solidCyl(p.x, 1.4, p.z, 2, 2.8); this.globes.push(m); }
    this.pair('wagon', 'wagon', 25, 24.4, 0.3, 1.5); this.add('football', 16.6, 23.8); this.add('balloon', 15.4, 27); this.add('balloon', 25.2, 28.4); this.add('balloon', 24.8, 28.8); this.add('kite', 14.6, 25.2); this.add('dice', 17.2, 28.2); this.add('dice', 23.6, 22.4, { ry: 0.5 }); this.add('yoyo', 18.2, 22.2); this.add('pinwheel', 22.6, 28.6); this.add('robot', 16, 21.6); this.add('frisbee', 27.4, 26.4); this.add('teddy', 25.8, 33); this.add('santahat', 23.8, 33.4); this.add('giftbag', 16.4, 33.6); this.add('giftRed', 17, 34.4); this.add('giftBlue', 24.6, 34.6); this.many('klocekC', [[13.4, 23], [14, 23.3], [28, 23.2]]); this.many('klocekA', [[13.7, 23.7], [27.6, 22.8]]); this.add('magnes', 26.4, 21.6);
  }
  private clutter() {
    this.many('bananaPeel', [[-3, 14.8], [25.4, 2], [-29, -13.2], [33.6, 6], [6, 20.6]]); this.many('kulka_g', [[24.6, -8.6], [-23.4, -20], [31.6, 1.4]]); this.many('kulka_y', [[-15.6, -23.8], [33, -16]]); this.many('guzik', [[-21, -16.4], [25.2, 6.4], [32.6, -11.4], [9.4, 20.8], [-28.8, 13.6]]); this.add('whoopee', 24.4, -14); this.add('whoopee', -31, 15.4); this.add('marbles', -23, -22.6); this.add('fizz', 31.8, -21.4); this.add('fizz', 32.2, -21.8); this.add('cremosa', 34, -20.6); this.add('ketchup', 33, -24); this.add('flour', -20.6, -31.4); this.add('boomerang', -24.4, -10); this.add('frisbee', -23, 15.2); this.pair('trolley', 'trolley', 31.4, -14.6, 0.2, 1.2); this.add('sock', -30.8, 34); this.add('sock', 24.6, 11.4); this.add('clothes', 52, -1.6); this.add('volleyball', 33.8, 34.4); this.add('teddy', -18.8, -35.4); this.add('pouffe', -20.6, -20.4); this.add('pouffe', 53.8, 15.6); this.add('hammer', 34.4, -8); this.add('umbrella', -30.4, -14.6); this.add('umbrella', -28.6, -30.6); this.add('extinguisher', -53.6, 13.6); this.add('spinacz', 30.4, -2.4); this.add('spinacz', -20.2, 13.6); this.pair('jabluszko', 'jabluszko', -45.6, -5.6, 0.4, 1.2); this.add('stick', -24, -13.4); this.many('beachball', [[53, 24], [-54, 17]]); this.add('star', 34.6, 33);
    for (const [x, z, k] of [[-54.8, -9.6, 'ksiazka_b'], [54.4, 34, 'ksiazka_a'], [54.4, -27, 'ksiazka_d'], [6, 35.4, 'ksiazka_c'], [-54, 35, 'ksiazka_e'], [33.6, 6.4, 'ksiazka_b']] as const) this.hard(k, x, z, x * 0.7, 0); this.hard('kredka_olb_g', 31.6, -26, 0.5, 0.42); this.hard('kredka_olb_y', -27.4, 17.6, 0.5, 0.42); this.hard('kredka_olb_b', 24.6, -1.4, 1.5, 0.42); this.hard('blok_a', -21.6, -35.6, 0.3); this.hard('blok_e', -20, -13.8, 0.4); this.hard('blok_c', 32.4, -9, 0.2); this.hard('blok_d', 9.6, 23.4, 0.6); this.hard('blok_b', -37.2, 14.6, 0.2); this.hard('szpulka', 54, 5.6);
  }
  /** Who lives where. */
  private living() {
    const f = this.folk, S = 'zolnierz'; for (let i = 0; i < 6; i++) f.push([S, 43 + (i % 3) * 1.5, -10.6 + Math.floor(i / 3) * 1.4, 0]); f.push([S, 41.4, -3.6, 0], [S, 50.4, -3.4, 0]);
    f.push(['robocik', 6.8, 11.8, 0], ['robocik', -8.4, 11.2, 0.6], ['robocik', 34.2, -4.4, 1], ['myszka', -3.2, 11.2, 0], ['myszka', -24.6, -34.8, 0], ['myszka', 26.4, -30.4, 1], ['misio', 17, 26.6, 0.6], ['misio', -36, -13.6, 0], ['misio', 36.4, 27.8, 1], ['lala', 27.6, -31.4, 0], ['lala', 34.8, -31, 0.4], ['lala', 24.2, 26.6, -0.8], ['lala', 45.6, 21.6, 0]);
    f.push(['zabka', -37.6, 20.6, 1], ['zabka', -49.8, 17.4, 0], ['zabka', 14.4, 20.6, 0], ['zabka', -35.4, 9.6, 0], ['pingwin', 13.6, 28.6, 0], ['pingwin', 34.4, 1.4, 1], ['pingwin', -9.4, 20.4, 0], ['dinek', -40.6, 0.4, 0.8], ['dinek', -48.6, 5.2, 0], ['dinek', -35.8, -3.6, 1.6], ['dinek', 26.6, -11.6, 0]);
    f.push(['kaczka_b', -38, 18.2, 0], ['kaczka', -33.4, 13, 0], ['kaczka', -22, 15.4, 1], ['kaczka', -40.4, 15, 0], ['kaczka', -14, 21.4, 2], ['osmiornica', -52.2, 21.4, 0.4], ['osmiornica', 31, 26, 0], ['robocik', 41.4, 14.6, 0], ['zabka', 52.4, 20.6, -1], ['kaczka', 43.6, 31.6, 2.6], ['piesek', 36.8, 20.4, 1], ['myszka', 49.8, 15.4, -0.6], ['piesek', 11, 12.8, 0], ['piesek', -22.4, -24, 0], ['piesek', 32.6, -24, 1]);
    for (const [x, z] of [[-45, -28.6], [-39.6, -30.4], [-33.6, -27.8], [-49.6, -23], [-36.4, -19.6], [-51.6, -33.4]]) f.push(['kurzak', x, z, 0]);
  }
}
/** The way a marble takes. */
export const RUN: [number, number, number][] = [[5.6, 6.8, -36.6], [13, 5.4, -36.6], [13, 4.6, -35], [5.6, 3.9, -34.2], [5.6, 3.3, -33.4], [13, 2.4, -33.4], [13, 1.7, -32.4], [11.4, 1.1, -31.4], [11, 0.4, -29.4]];
