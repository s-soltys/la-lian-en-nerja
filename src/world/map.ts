import * as THREE from 'three';
import { Model, P, seeded } from '../core/model';
import { G, RAPIER, solid, solidCyl, world } from '../core/physics';
import { PAK, geo, meta, part } from './assets';
import { Prop, type PropId } from './props';
import { Scenery } from './scenery';
import { BALCON, FOUNTAIN, POND, SEA, heightAt } from './terrain';

const PI = Math.PI;
export const TREE = { x: -38, z: 13.8 };
export const LAIR = { x: 26.5, z: 17.2 };
export const GOAL = { x: 73.2, z: -13, w: 5 };
export const PICNIC = { x: 66, z: -21, r: 1.7 };
export const SPRINKLER = { x: -8, z: -55.6, r: 3.6 };
export const VALVE = { x: -5.6, z: -50 };
export const ROPE = { x: -46.1, z: 8.6 };
export const CART = { x: -19.6, z: 27 };
export const TRAMPOLINE = { x: 64.2, z: -26.2, r: 1.15, y: 2.1 };
export const SLEIGH = { x: 65, z: 25.6 };
export const CAMP = { x: 58, z: 15 };
export const PIER = { x: 57, w: 3.4, z0: 26.6, z1: 45.4, y: -4.12 };
export const PIANO = { x: -14, z: 22.4, w: 8.4, d: 2.6, keys: 8 };
export const TRACK = { x: 33.5, z: -17.4, rx: 8.6, rz: 5.4, w: 3 };
export const STATUE = { x: -14, z: 40.4 };
/** Counters: middle of the table top, and who minds it. */
export const STALLS: { id: string; x: number; z: number; owner: string }[] = [];

/** Something that hangs or turns on a joint and is drawn from its physics body. */
export interface Swinger { body: RAPIER.RigidBody; mesh: THREE.Object3D }
export interface Turning { mesh: THREE.Object3D; x: number; y: number; z: number }
export class Village {
  props: Prop[] = []; swingers: Swinger[] = []; swings: RAPIER.RigidBody[] = []; bell!: THREE.Object3D; seesaw!: RAPIER.RigidBody; roundabout!: THREE.Object3D; barrels: THREE.Object3D[] = []; scopes: THREE.Object3D[] = []; keys: THREE.Mesh[] = []; horses: THREE.Object3D[] = []; doors: { x: number; z: number; y: number; who: string }[] = []; benches: { x: number; z: number; ry: number }[] = []; /** Rails of clothes to try on. */ wardrobe: [number, number][] = [];
  scenery: Scenery; twinkle!: (t: number) => void;
  constructor(readonly scene: THREE.Scene) { this.scenery = new Scenery(scene); }

  add(id: PropId, x: number, z: number, o: { y?: number; ry?: number; owner?: string; pin?: boolean; temp?: boolean } = {}): Prop {
    const p = new Prop(id, this.scene, x, o.y, z, o.ry ?? 0, o.temp);
    p.owner = o.owner; if (o.pin) { p.pin(); p.show(1); }
    this.props.push(p); return p;
  }
  remove(p: Prop) { p.dead = true; this.scene.remove(p.mesh); world.removeRigidBody(p.body); this.props.splice(this.props.indexOf(p), 1); }

  build() {
    this.scenery.town();
    this.huertos(); this.garden(); this.ermita(); this.grove(); this.carpark(); this.market(); this.park(); this.pintada(); this.plaza(); this.balcon(); this.carabeo(); this.south(); this.beach();
    this.twinkle = this.scenery.finish();
  }
  // ---------------------------------------------------------------- helpers
  private bench(x: number, z: number, ry: number) { this.scenery.put('bench', x, z, ry); this.benches.push({ x, z, ry }); }
  private lamps(...a: [number, number][]) { for (const [x, z] of a) this.scenery.put('lamp', x, z); }
  private row(ids: PropId[], x: number, z: number, y: number, owner: string, w = 3.1) { ids.forEach((id, i) => this.add(id, x - w / 2 + (i * w) / Math.max(1, ids.length - 1), z, { y, owner })); }
  private fruit(x: number, z: number, id: PropId = 'orange', k = 1, n = 6) { const y = heightAt(x, z); for (let i = 0; i < n; i++) { const a = i * 1.05 + x; this.add(id, x + Math.cos(a) * 0.98 * k, z + Math.sin(a) * 0.86 * k + 0.12, { y: y + (1.5 + (i % 3) * 0.32) * k, pin: true }); } }
  private table(x: number, z: number, owner: string, chairs: number[], on: PropId[] = [], chair: PropId = 'chair') {
    const y = heightAt(x, z), top = y + this.top; this.add('table', x, z, { owner }); on.forEach((id, i) => this.add(id, x + Math.cos(i * 2.2 + x) * 0.24, z + Math.sin(i * 2.2 + x) * 0.24, { y: top, owner }));
    for (const a of chairs) this.add(chair, x + Math.sin(a) * 1.02, z + Math.cos(a) * 1.02, { ry: a + PI, owner });
  }
  private get top() { const b = geo('table').boundingBox!; return b.max.y - b.min.y + 0.03; }
  private crate(x: number, z: number, ry: number, fill: PropId, n: number, owner?: string) { this.add('crate', x, z, { ry, owner }); const y = heightAt(x, z) + 0.12; for (let i = 0; i < n; i++) this.add(fill, x + ((i % 3) - 1) * 0.19, z + (Math.floor(i / 3) % 2 - 0.5) * 0.2, { y: y + Math.floor(i / 6) * 0.2, owner }); }
  private rail(x0: number, z0: number, x1: number, z1: number, id = 'railing') {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 2)), ry = Math.atan2(-(z1 - z0), x1 - x0), s = l / n / 2;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, m = new THREE.Vector3(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u); this.scenery.put(id, m.x, m.z, ry, Math.min(1.06, s), 0, false); }
    solid((x0 + x1) / 2, 0.6, (z0 + z1) / 2, l, 1.3, 0.24, ry);
  }
  private dyn(mesh: THREE.Object3D, x: number, y: number, z: number, shapes: RAPIER.ColliderDesc[], damp: number, ry = 0) {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setAngularDamping(damp));
    for (const c of shapes) world.createCollider(c.setCollisionGroups(G.prop), body); this.scene.add(mesh); this.swingers.push({ body, mesh }); return body;
  }
  private anchor(x: number, y: number, z: number) { return world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z)); }
  private gate(x: number, z: number, w: number) {
    const y = heightAt(x + w / 2, z) + 0.52, m = new Model(); for (let i = 0; i < 6; i++) m.box(0.12, 0.85, 0.05, 0x3aa79d, 0.2 + i * ((w - 0.4) / 5), 0, 0); m.box(w - 0.15, 0.08, 0.07, 0x2b877f, w / 2 - 0.05, 0.25, 0).box(w - 0.15, 0.08, 0.07, 0x2b877f, w / 2 - 0.05, -0.25, 0);
    const b = this.dyn(m.mesh(), x, y, z, [RAPIER.ColliderDesc.cuboid((w - 0.2) / 2, 0.42, 0.04).setTranslation(w / 2, 0, 0).setMass(3).setFriction(0.1)], 1.2);
    const j = world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), this.anchor(x, y, z), b, true) as RAPIER.RevoluteImpulseJoint; j.setLimits(-1.9, 1.9); j.configureMotorPosition(0, 6, 3);
  }
  private wall(x0: number, z0: number, x1: number, z1: number, h = 1.1, y = Math.min(heightAt(x0, z0), heightAt(x1, z1))) {
    const l = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; this.scenery.model(new Model().box(l, h + 0.6, 0.26, P.white, 0, h / 2 - 0.3).box(l + 0.08, 0.1, 0.4, P.terra, 0, h + 0.04), x, z, ry, y); solid(x, y + h / 2 + 0.4, z, l, h + 1.2, 0.28, ry);
  }
  /** A tub of water balloons. */
  private balloons(x: number, z: number, n = 6) { this.crate(x, z, 0.2, 'balloonWater', n); }
  /** Painted lines on the ground. */
  private paint(x: number, z: number, w: number, d: number, c: number = P.white, ry = 0) { this.scenery.model(new Model().box(w, 0.02, d, c), x, z, ry, heightAt(x, z) + 0.004); }

  // ---------------------------------------------------------------- Calle Huertos and home
  private huertos() {
    const s = this.scenery; this.lamps([-40, -41.4], [-27, -41.4], [-2, -39.7], [10, -39.7], [24, -39.7], [37, -39.7], [56, -39.7], [70, -39.7]);
    for (const [x, z] of [[-33.8, -46.4], [16.8, -46.4], [25.8, -46.5], [33.6, -46.5], [42.9, -46.4]]) s.put('planter', x, z);
    this.bench(5.4, -39.6, PI); this.bench(30, -39.6, PI); this.bench(-33, -41.1, PI); s.put('postbox', -25.4, -46.3); s.put('moped', 19.6, -45.6, 1.2); s.put('moped', -44.6, -45.6, -1.3); s.put('hydrant', 9.3, -46.2); s.put('signpost', -6.8, -40.2, 0.4); s.put('cypress', -23.6, -48); s.put('bush_pink', -25.8, -47.8); this.wall(-27, -47.1, -21, -47.1, 1.5); this.wall(7.6, -50.9, 9.1, -50.9, 1.7);
    s.lights([-3.4, 5.9, -47], [7.4, 5.9, -47], 0.5); s.lights([9.1, 7.4, -46.8], [-3.2, 8.2, -50.8], 0.9); s.lights([17.2, 8, -46.8], [26, 8, -46.8], 0.8);
    // Home: a patio full of toys.
    this.table(5.5, -49, 'home', [PI / 2, -PI / 2], ['juice', 'cupcake']); this.add('drumkit', -1.9, -49.6, { ry: 0.3 }); this.add('xylophone', -0.6, -48, { ry: -0.3 }); this.add('teddy', 0.3, -50.3); this.add('octopus', 3.7, -50.2, { ry: 0.4 }); this.add('robot', 0.5, -48.7, { ry: 0.7 });
    this.add('wagon', 4.4, -44.4, { ry: 0.4 }); this.add('skateboard', -0.6, -44.6, { ry: 1.2 }); this.add('scooter', 7.8, -45.6, { ry: 0.5 }); this.add('football', 1.4, -43.4); this.add('frisbee', -2.6, -45.2); this.add('kite', -2.8, -46.4); this.add('dice', 9.8, -44.8, { ry: 0.5 });
    this.add('balloon', 7, -46.3); this.add('box', 12.2, -45.6, { ry: 0.3 }); this.add('parcel', 12.8, -46, { ry: 1 }); this.add('poinsettia', 11, -46.2); this.add('poinsettia', 36.3, -46.2); this.add('pot', 21.6, -46.3); this.add('chair', 28, -45.6, { ry: 0.2, owner: 'vecina' }); this.add('cone', 45.2, -41.3); this.add('bin', 43.6, -45.6); this.add('newspaper', 38, -45.8); this.add('bananaPeel', 15.2, -43.6); this.add('bananaPeel', -20, -43.4); this.add('wreath', 24, -46.2);
    this.balloons(3.6, -45.4); this.balloons(-10.9, -47.9);
    // Doorbells to ring and run.
    for (const [x, who] of [[-51.5 - 0.24 * 9.4 + 0.85, 'vecino'], [13.1 + 0.27 * 8 - 0.85, 'vecina'], [21.6 - 0.28 * 8.6 + 0.9, 'vecino'], [29.8 + 0.8, 'vecina'], [38.3 + 0.3 * 9 - 0.85, 'vecino']] as [number, string][]) { const y = heightAt(x, -46.6); this.doors.push({ x, z: -46.85, y: y + 1.05, who }); s.model(new Model().box(0.16, 0.24, 0.05, P.white, 0, 1.15, 0.02).cyl(0.05, 0.05, 0.05, P.red, 0, 1.15, 0.05, PI / 2), x, -47.0, 0, y); }
  }
  // ---------------------------------------------------------------- the abuela's garden
  private garden() {
    const s = this.scenery, o = { owner: 'abuela' };
    this.wall(-20.6, -47.2, -14.5, -47.2, 1); this.wall(-12.1, -47.2, -4.6, -47.2, 1); this.wall(-20.8, -62.4, -20.8, -47.2, 1); this.wall(-20.8, -62.4, -11.8, -62.4, 1); this.wall(-4.6, -62.4, -4.6, -47.2, 1); this.gate(-14.4, -47.2, 2.3); s.lights([-20.6, 5.2, -47.2], [-4.6, 5.2, -47.2], 0.5);
    s.put('tree_lemon', -18.4, -60.6); this.fruit(-18.4, -60.6, 'lemon'); s.put('tree_orange', -6.2, -48.9, 0, 0.9); this.fruit(-6.2, -48.9, 'orange', 0.9);
    for (let k = 0; k < 4; k++) { s.put('veg_leaves', -18.9 + k * 1.7, -57.3, k); this.add('carrot', -18.9 + k * 1.7, -57.05, { ...o, pin: true, y: heightAt(-18, -57) - 0.34 }); s.put('veg_tomato', -18.9 + k * 1.7, -55.55, k); this.add('tomato', -18.62 + k * 1.7, -55.25, { ...o, pin: true, y: heightAt(-18, -55) + 0.5 }); this.add('tomato', -19.1 + k * 1.7, -55.2, { ...o, pin: true, y: heightAt(-18, -55) + 0.78 }); s.put('veg_cabbage', -18.4 + k * 1.7, -52.05, k); this.add(k % 2 ? 'pumpkin' : 'watermelon', -18.6 + k * 1.75, -53.75, o); }
    this.add('scarecrow', -13.4, -54.7, o); for (const x of [-10.4, -5.4]) { s.model(new Model().cyl(0.05, 0.06, 2, P.wood, 0, 1).box(0.06, 0.06, 0.7, P.wood, 0, 1.85, 0), x, -52.4); solidCyl(x, heightAt(x, -52.4) + 1, -52.4, 0.08, 2); }
    const y = heightAt(-8, -52.4); s.model(new Model().box(5, 0.015, 0.015, P.dark, 0, 1.86), -7.9, -52.4); (['bloomers', 'shirt', 'sock', 'towel', 'sock', 'dress'] as PropId[]).forEach((id, i) => { const b = geo(id).boundingBox!; this.add(id, -9.8 + i * 0.78, -52.4, { y: y + 1.84 - (b.max.y - b.min.y), pin: true, ...o }); });
    s.model(new Model().cyl(0.03, 0.03, 0.3, P.metalDark, 0, 0.15).ball(0.07, P.red, 0, 0.32), SPRINKLER.x, SPRINKLER.z); s.model(new Model().cyl(0.03, 0.03, 0.8, P.metalDark, 0, 0.4).torus(0.13, 0.03, P.red, 0, 0.82, 0, PI / 2).box(0.1, 0.08, 0.2, P.metalDark, 0, 0.65, 0.08), VALVE.x, VALVE.z); solidCyl(VALVE.x, heightAt(VALVE.x, VALVE.z) + 0.4, VALVE.z, 0.08, 0.8);
    this.bench(-8.9, -58.9, 0); this.add('gnome', -11.9, -48.2, o); this.add('gnome', -15, -49, { ...o, ry: 0.6 }); this.add('barrow', -17.6, -49.6, { ...o, ry: 0.4 }); this.add('basket', -12.4, -58.8, o); this.add('bucket', -5.6, -51.2); this.add('duck', -10.6, -57.4); this.add('pot', -10.4, -49, o); this.add('wateringcan', -12.6, -51.4, o); s.put('lavender', -7.2, -48.2); s.put('bush_pink', -19.4, -48.6); s.put('flowers', -9.2, -48.4); s.put('flowers', -16.2, -48.3);
  }
  // ---------------------------------------------------------------- the little square of the Ermita, with a nativity scene
  private ermita() {
    const s = this.scenery; s.put('belen', -61.6, -49.6); s.put('tree_olive', -77.4, -47.4); s.put('tree_olive', -58.6, -39.2); s.put('cypress', -74.8, -51.4); s.put('cypress', -65.2, -51.4); this.lamps([-75, -40], [-63.6, -44.6]); this.bench(-78.6, -42.4, PI / 2); this.bench(-68.4, -38, PI);
    this.add('hay', -64.2, -48.6, { ry: 0.3 }); this.add('hay', -58.6, -47.6, { ry: 1.2 }); for (const [x, z] of [[-73, -49.8], [-67, -49.8], [-60.2, -47.4]]) this.add('poinsettia', x, z); this.add('star', -61.6, -47.2); this.add('candle', -71.6, -49.6); this.add('candle', -68.4, -49.6); this.add('zambomba', -76.8, -43.6); this.add('tambourine', -77.4, -41.2); this.add('basket', -65, -47.2); this.add('carrot', -65.1, -47.2, { y: heightAt(-65, -47) + 0.2 }); this.add('carrot', -64.9, -47.2, { y: heightAt(-65, -47) + 0.3 }); this.add('stick', -72, -42); s.put('bollard', -66.6, -36.4); s.put('bollard', -76.6, -36.8); s.put('planter', -79, -50.6); s.put('cactus_pear', -79.8, -37.4);
    s.lights([-73, 6.4, -50.4], [-61.6, 5.2, -49.4], 1); this.wall(-82.6, -52.6, -73.6, -52.6, 1.6); this.wall(-66.4, -52.6, -56.2, -52.6, 1.6);
  }
  // ---------------------------------------------------------------- orange grove on the hill
  private grove() {
    const s = this.scenery; for (const [x, z] of [[57, -52], [74.5, -51.5], [59.5, -60.5], [78, -58], [70.5, -62.4], [51, -58], [52, -50.5]]) { s.put('tree_orange', x, z, x); this.fruit(x, z); }
    this.bench(66, -58.8, 0); this.add('basket', 67.4, -55.8); this.add('basket', 58.4, -54); this.add('volleyball', 63.6, -56); this.crate(55.2, -48.4, 0.3, 'orange', 7); this.add('barrow', 60.4, -49.4, { ry: 0.6 }); for (const [x, z, k] of [[47.6, -49.6, 1], [48.4, -62, 2], [81, -49, 0], [81.4, -61.6, 1], [64, -63, 2]]) s.put(['bush_green', 'bush_pink', 'bush_white'][k], x, z, x); this.wall(46, -63.6, 46, -47.4, 1); for (const [x, z] of [[62, -52.4], [72, -56], [56, -57], [77, -54], [67, -61]]) s.put('grass', x, z, x); s.put('rock_b', 80, -53.5, 0.4); s.put('flowers', 70, -53, 1); s.put('flowers', 61, -58.6, 2);
  }
  // ---------------------------------------------------------------- the big car park
  private carpark() {
    const s = this.scenery; for (let i = 0; i <= 9; i++) this.paint(-6.4 + i * 2.75, -34.8, 0.12, 4.6); for (let i = 0; i <= 7; i++) this.paint(22.8 + i * 2.85, -34.8, 0.12, 4.6);
    for (const x of [-2, 6, 14, 28, 36]) { s.model(new Model().box(1.4, 0.02, 0.16, P.white, -0.3).slab([[0, -0.36], [0.62, 0], [0, 0.36]], 0.02, P.white, 0.4, 0, 0, PI / 2), x, -29.3, 0, 1.51); }
    s.put('meter', 21.6, -31.8, 0); s.put('barrier_post', 44.4, -29.6, -PI / 2); this.lamps([-5.4, -31.8], [22.6, -25.4], [43.9, -24.6], [-15.4, -8.4], [22.4, -8.4]); s.put('signpost', 23.6, -31.4, -0.4);
    for (const [k, x] of [['igloo_green', 11.4], ['igloo_yellow', 13.1], ['igloo_blue', 14.8]] as const) s.put(k, x, -6.6 - 0.2, 0, 1, 1.5); s.put('container', 17.2, -6.7, 0, 1, 1.5);
    for (const [i, x] of [19.6, 20.6, 21.6].entries()) this.add('trolley', x, -6.9, { ry: PI + i * 0.04 }); for (const [x, z] of [[43.6, -31.6], [21.8, -29.8], [-16.6, -23.6]]) this.add('cone', x, z);
    // Petanca court.
    for (let i = 0; i < 4; i++) this.add(i % 2 ? 'orange' : 'apple', -14.6 + i * 1.3, -31.4 + (i % 3) * 0.6); this.bench(-17, -32, PI / 2); s.put('tree_olive', -17.2, -35.4); s.put('tree_pine', -17.4, -30.2, 0, 0.86);
    // Churros van and its tables.
    s.put('churrovan', 18.6, -20.6); const b = meta('churrovan').body; solid(18.6, 2.6, -20.6 + b[0], 4, 2.4, b[1] * 2); solid(18.6, 2, -20.6 + 0.75, 3, 1, 0.5); this.row(['churros', 'churros', 'cup', 'churros', 'cup'], 18.6, -19.55, 1.5 + 1.03, 'pepa', 2.1); this.table(16.6, -16.4, 'pepa', [PI / 2, -PI / 2], ['churros', 'cup']); this.table(20.6, -15.6, 'pepa', [0, PI / 2], ['cup', 'cup']); this.add('menuboard', 21.4, -18.4, { ry: 0.3 }); s.lights([16.6, 5.4, -20.6], [16.4, 4.8, -13.8], 0.7); s.lights([20.6, 5.4, -20.6], [22.4, 4.8, -8.4], 0.8);
    // Pedal car circuit.
    const T = TRACK, m = new Model(); for (let i = 0; i < 44; i++) { const a = (i / 44) * PI * 2, c = i % 2 ? P.red : P.white; for (const q of [1, -1]) { const rx = T.rx + (q * T.w) / 2, rz = T.rz + (q * T.w) / 2; m.box(q > 0 ? 1.0 : 0.62, 0.07, 0.24, c, Math.cos(a) * rx, 0.02, Math.sin(a) * rz, 0, Math.atan2(rx * Math.sin(a), rz * Math.cos(a)) + PI / 2, 0); } } for (let i = 0; i < 12; i++) m.box(0.25, 0.02, 0.25, i % 2 ? P.white : P.dark, -0.12 + (i % 2) * 0.25, 0, T.rz - T.w / 2 + 0.2 + Math.floor(i / 2) * 0.5).box(0.25, 0.02, 0.25, i % 2 ? P.dark : P.white, -0.12 + (i % 2) * 0.25, 0, T.rz - T.w / 2 + 0.45 + Math.floor(i / 2) * 0.5); s.model(m, T.x, T.z, 0, 1.51);
    for (const [x, z] of [[31, -17.6], [33.4, -16.8], [35.8, -17.8]]) for (let i = 0; i < 2; i++) this.add('tyre', x, z, { y: 1.5 + i * 0.24 }); for (const [x, z] of [[24.4, -11], [43, -10.4], [42.6, -24.4], [28.6, -17.4], [38.4, -17.4]]) this.add('cone', x, z); this.add('hay', 23.8, -23.6, { ry: 0.6 }); this.add('hay', 42.8, -21.6, { ry: 1.4 }); this.add('helmet', 27.4, -9, { y: 1.5 }); this.add('helmet', 28.2, -8.8, { y: 1.5 }); s.model(new Model().box(1.5, 0.06, 0.5, P.woodPale, 0, 0.5).box(0.08, 0.5, 0.4, P.wood, -0.6, 0.25).box(0.08, 0.5, 0.4, P.wood, 0.6, 0.25), 24.6, -7.6); this.bench(36.6, -6.6, PI); this.bench(30.8, -6.6, PI);
    s.put('popcorncart', 40.6, -7.6, PI); this.row(['popcorn', 'popcorn', 'candyfloss'], 41.9, -6.9, 1.5, 'pepa', 0.8);
  }
  // ---------------------------------------------------------------- market
  private market() {
    const s = this.scenery, y = 1.5 + 0.84, stall = (c: string, x: number, z: number, owner: string, front: PropId[], back: PropId[]) => {
      s.put('stall_' + c, x, z, 0, 1, 1.5, false); solid(x, 1.5 + 0.41, z, 3.45, 0.82, 1.1); for (const [a, b] of [[-1.72, -0.66], [1.72, -0.66], [-1.72, 0.5], [1.72, 0.5]]) solidCyl(x + a, 2.7, z + b, 0.05, 2.4); STALLS.push({ id: c, x, z, owner }); this.row(front, x, z + 0.3, y, owner, 2.9); this.row(back, x, z - 0.22, y, owner, 2.8); };
    const A = -22.6, C = -13.6;
    stall('red', -12, A, 'paco', ['orange', 'orange', 'lemon', 'lemon', 'apple', 'apple', 'tomato', 'tomato'], ['banana', 'pumpkin', 'pineapple', 'mango', 'avocado', 'grapes']);
    stall('blue', -7.5, A, 'paco', ['fish', 'fish', 'fish', 'fish'], ['espeto', 'fish', 'espeto']);
    stall('yellow', -3, A, 'paco', ['bread', 'cheese', 'sandwich', 'turron'], ['sausages', 'cake', 'egg', 'egg', 'bread']);
    stall('teal', 1.5, A, 'juguetera', ['toycar', 'robot', 'dice', 'boat', 'pinwheel'], ['teddy', 'octopus', 'kite', 'yoyo']);
    stall('pink', 6, A, 'juguetera', ['lollipop', 'cupcake', 'turron', 'cupcake', 'lollipop'], ['candyfloss', 'popcorn', 'balloon', 'candyfloss']);
    stall('green', 10.5, A, 'juguetera', ['ornament', 'candle', 'snowglobe', 'ornament', 'candle'], ['santahat', 'wreath', 'antlers', 'zambomba', 'star']);
    stall('yellow', -12, C, 'tendera', ['clothes', 'scarf', 'handbag', 'clothes'], ['sunhat', 'flowercrown', 'fan', 'strawhat']);
    stall('green', -7.5, C, 'jardinero', ['pot', 'poinsettia', 'pot', 'poinsettia'], ['poinsettia', 'pot', 'wateringcan']);
    stall('blue', -3, C, 'tendera', ['dish', 'plate', 'cup', 'teapot', 'cup'], ['vase', 'dish', 'vase', 'plate']);
    stall('red', 1.5, C, 'tendero', ['clock', 'camera', 'phone', 'keys', 'magnifier'], ['radio', 'suitcase', 'book', 'lantern']);
    stall('teal', 6, C, 'tendero', ['drum', 'trumpet', 'castanets', 'maracas'], ['guitar', 'tambourine', 'drum']);
    stall('pink', 10.5, C, 'tendera', ['pirate', 'crown', 'wizard', 'beret', 'cordobes'], ['sunglasses', 'chefhat', 'helmet', 'sunglasses']);
    s.put('rack', -14.6, C - 0.2, 0.2); s.put('rack', 13.6, C, -0.25); s.put('shelfbooth', 13.6, A - 0.1, -0.2); for (let i = 0; i < 6; i++) this.add('watermelon', -15.4 + (i % 2) * 0.62, A - 0.6 + Math.floor(i / 2) * 0.6, { owner: 'paco' }); this.crate(-9.7, A + 1.3, 0.2, 'orange', 6, 'paco'); this.crate(-5.2, A + 1.4, -0.3, 'fish', 4, 'paco'); this.crate(3.8, A + 1.3, 0.4, 'duck', 5, 'juguetera'); this.add('barrel', -1, A + 1.4); this.add('barrel', 8.3, C + 1.3); this.add('mannequin', -14.4, C + 1.3, { owner: 'tendera' }); this.add('bigpot', -9.7, C + 1.3, { owner: 'jardinero' }); this.add('bigpot', -5.2, C + 1.3, { owner: 'jardinero' }); this.add('stool', 3.9, C - 1.3); this.add('stool', -9.4, A - 1.4); this.add('broom', 13.2, A + 0.9, { owner: 'paco' }); this.add('soap', 12.6, C + 1.2); this.add('basket', -2.4, C + 1.6); this.add('toiletroll', 12.9, C + 1.5);
    this.add('drumkit', 6.2, -17.9, { ry: 0.1 }); this.add('bananaPeel', 0.4, -20); this.add('bananaPeel', -10.4, -17.2); this.add('cooler', -4.2, -17.6, { ry: 0.4 }); s.put('lamp', -16.2, -18); s.put('lamp', 13.8, -18);
    for (const z of [A - 0.6, C - 0.6]) for (let x = -13.6; x < 10; x += 9) s.lights([x, 4.5, z], [Math.min(12.4, x + 9), 4.5, z + (z === A - 0.6 ? 8.6 : -8.6) * ((x + 13.6) % 18 ? 1 : 0)], 0.8); s.lights([-16.2, 4.7, -18], [-12, 4.2, C], 0.5); s.lights([13.8, 4.7, -18], [10.4, 4.2, A], 0.5);
  }
  // ---------------------------------------------------------------- play park
  private park() {
    const s = this.scenery, Y = 1.5; for (const [x, z, id, k] of [[54.4, -37, 'tree_round', 1.05], [66.5, -37.6, 'tree_round', 1], [81.6, -36.6, 'tree_pine', 1], [81.6, -21.4, 'tree_round', 1.1], [69.4, -22.6, 'tree_round', 0.95], [53, -22, 'tree_round', 1], [81.4, -8.6, 'tree_round', 1.1], [60.6, -37.2, 'tree_lemon', 1]] as const) s.put(id, x, z, x, k); this.fruit(60.6, -37.2, 'lemon');
    // Swings that swing.
    const x = 57, z = -31.6; s.put('swing_frame', x, z, 0, 1, Y, false); for (const q of [2, -2]) for (const k of [0.75, -0.75]) solidCyl(x + q, Y + 1, z + k, 0.08, 2.2);
    for (const [sx, sy] of (meta('swing_frame').seats ?? [[-0.85, 0.55], [0.85, 0.55]]) as number[][]) { const b = this.dyn(part('swing_seat'), x + sx, Y + sy, z, [RAPIER.ColliderDesc.cuboid(0.28, 0.03, 0.13).setMass(4)], 0.12); world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 2.33 - sy, z: 0 }, { x: 1, y: 0, z: 0 }), this.anchor(x + sx, Y + 2.33, z), b, true); this.swings.push(b); }
    const sx = 56.2, sz = -25; s.put('seesaw_base', sx, sz, 0, 1, Y, false); this.seesaw = this.dyn(part('seesaw_plank'), sx, Y + 0.5, sz, [RAPIER.ColliderDesc.cuboid(1.78, 0.05, 0.2).setMass(9).setFriction(1)], 0.8); const j = world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), this.anchor(sx, Y + 0.5, sz), this.seesaw, true) as RAPIER.RevoluteImpulseJoint; j.setLimits(-0.22, 0.22);
    // Slide: steps on one side, a chute on the other.
    const lx = 62.6, lz = -31.4; s.put('slide', lx, lz, 0, 1, Y, false); const slab = (cx: number, cy: number, l: number, rz: number, fr = 0.02) => world.createCollider(RAPIER.ColliderDesc.cuboid(l / 2, 0.05, 0.42).setTranslation(lx + cx, Y + cy, lz).setRotation({ x: 0, y: 0, z: Math.sin(rz / 2), w: Math.cos(rz / 2) }).setFriction(fr).setCollisionGroups(G.world));
    const ch = meta('slide').chute as number[][] | undefined; if (ch) for (let i = 0; i < ch.length - 1; i++) { const [a, b] = [ch[i], ch[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1]; slab((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, Math.hypot(dx, dy) + 0.06, Math.atan2(dy, dx)); } slab(-0.92, 0.7, 1.95, Math.atan2(1.4, 1.2), 0.8); solid(lx, Y + 1.33, lz, 0.9, 0.12, 0.84); for (const q of [0.47, -0.47]) solid(lx + 1.6, Y + 0.95, lz + q, 3.2, 0.9, 0.06), solid(lx, Y + 1.9, lz + q, 0.9, 1, 0.06);
    s.put('trampoline', TRAMPOLINE.x, TRAMPOLINE.z, 0, 1, Y, false); world.createCollider(RAPIER.ColliderDesc.cylinder(0.3, 1.36).setTranslation(TRAMPOLINE.x, Y + 0.3, TRAMPOLINE.z).setRestitution(1.05).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setCollisionGroups(G.world));
    s.put('roundabout_base', 60, -27.8, 0, 1, Y, false); this.roundabout = part('roundabout_top'); this.roundabout.position.set(60, Y, -27.8); this.scene.add(this.roundabout); solidCyl(60, Y + 0.15, -27.8, 1.28, 0.3); solidCyl(60, Y + 0.6, -27.8, 0.14, 0.9);
    for (const [a, b, r] of [[53.2, -29.4, 0.5], [53.4, -26.6, 0.9]]) { const h = part('springhorse'); h.position.set(a, Y, b); h.rotation.y = r; this.scene.add(h); solidCyl(a, Y + 0.3, b, 0.3, 0.6); this.horses.push(h); } s.put('hoop', 52.6, -18.8, PI / 2, 1, Y, false); solidCyl(52.6, Y + 1.3, -18.8, 0.1, 2.6); this.add('volleyball', 55, -18.2); this.add('beachball', 55.4, -34); for (const [a, b] of [[58.4, -22.6], [65.8, -33.6]]) { this.add('bucket', a, b); this.add('spade', a + 0.6, b + 0.3); }
    s.model(new Model().box(3.4, 0.03, 3.4, P.red, 0, 0.02).box(3.4, 0.035, 0.5, P.white, 0, 0.02, 0.9).box(3.4, 0.035, 0.5, P.white, 0, 0.02, -0.9).box(0.5, 0.037, 3.4, P.white, 0.9, 0.02).box(0.5, 0.037, 3.4, P.white, -0.9, 0.02), PICNIC.x, PICNIC.z); this.add('basket', PICNIC.x + 1.2, PICNIC.z - 1.1); this.add('plate', PICNIC.x - 0.5, PICNIC.z - 0.4); this.add('teddy', PICNIC.x - 1.3, PICNIC.z - 1.2, { ry: 0.6 });
    // Football pitch.
    const p = new Model(), line = (cx: number, cz: number, w: number, d: number) => p.box(w, 0.02, d, P.white, cx, 0, cz); line(65, -18, 17, 0.12); line(65, -8, 17, 0.12); line(56.5, -13, 0.12, 10); line(73.5, -13, 0.12, 10); line(71, -16, 5, 0.12); line(71, -10, 5, 0.12); line(68.5, -13, 0.12, 6); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; p.box(0.62, 0.02, 0.12, P.white, 62.6 + Math.cos(a) * 1.7, 0, -13 + Math.sin(a) * 1.7, 0, -a + PI / 2, 0); } s.model(p, 0, 0, 0, Y + 0.012);
    s.put('goal', GOAL.x + 0.55, GOAL.z, 0, 1, Y, false); const hw = GOAL.w / 2; solid(GOAL.x + 1.12, Y + 1, GOAL.z, 0.1, 2, GOAL.w); solid(GOAL.x + 0.55, Y + 1, GOAL.z + hw, 1.1, 2, 0.1); solid(GOAL.x + 0.55, Y + 1, GOAL.z - hw, 1.1, 2, 0.1); this.add('football', 62.6, -13); this.add('stick', 60, -20, { ry: 2 }); this.add('stick', 52.4, -33.4);
    s.put('canstand', 54.2, -9.6); for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) this.add('can', 54.2 + (i - (3 - l) / 2) * 0.245, -9.6, { y: Y + 0.82 + l * 0.268 });
    // Duck pond.
    const r = seeded(5); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2 + 0.1; if (i === 8 || i === 9) continue; s.put(i % 3 ? 'rock_a' : 'rock_b', POND.x + Math.cos(a) * POND.rx * 1.06, POND.z + Math.sin(a) * POND.rz * 1.1, i, 0.8 + r() * 0.5, undefined, i % 3 === 0); if (i % 4 === 1) s.put('reeds', POND.x + Math.cos(a) * POND.rx * 0.9, POND.z + Math.sin(a) * POND.rz * 0.9, i); }
    this.bench(66.8, -30.4, PI / 2); this.bench(72, -35.8, 0); this.add('bread', 67.8, -28.8); this.add('boat', 68.6, -27.4); this.add('fish', 73, -29, { y: 1.3 }); this.lamps([51.8, -13.4], [69.6, -19.2], [68.4, -35.6]); this.add('bin', 55.6, -20.6); this.balloons(63.4, -24.4); s.put('hedge', 78.4, -19.4); s.put('hedge', 76.2, -19.4); for (const [a, b] of [[58, -36.4], [70.4, -37], [79.6, -24], [52, -36.4]]) s.put('flowers', a, b, a); for (const [a, b] of [[63.6, -36.4], [54.6, -15.8], [77, -36.8]]) s.put('grass', a, b, a);
  }
  // ---------------------------------------------------------------- Calle Pintada
  /** Point t metres down the street, `off` metres towards the shops. */
  pin(t: number, off = 0): [number, number] { const u = [0.69894, 0.71519]; return [-72 + u[0] * t + u[1] * off, -37 + u[1] * t - u[0] * off]; }
  private pintada() {
    const s = this.scenery, ang = Math.atan2(-0.71519, 0.69894), at = (t: number, off: number, f: (x: number, z: number) => void) => f(...this.pin(t, off));
    for (const t of [6, 19, 31, 43, 55]) at(t, -4.2, (x, z) => s.put('lamp', x, z)); for (const t of [12, 25, 37, 49]) at(t, -4.1, (x, z) => { s.put('planter', x, z, ang + PI); }); for (const t of [28, 48.4]) at(t, 4.1, (x, z) => s.put('planter', x, z, ang)); at(22, -4, (x, z) => this.bench(x, z, ang + PI)); at(46, -4, (x, z) => this.bench(x, z, ang + PI)); at(24, 4.4, (x, z) => s.put('cactus_pear', x, z)); at(21.6, 4.6, (x, z) => s.put('bush_pink', x, z)); at(26, 5.2, (x, z) => s.put('yucca', x, z));
    // Mish Mash: rails, mannequins and a counter full of small treasures.
    const M = PAK.town.extra.mish as { x: number; z: number; y: number; ry: number }, L = (x: number, z: number): [number, number] => [M.x + Math.cos(M.ry) * x + Math.sin(M.ry) * z, M.z - Math.sin(M.ry) * x + Math.cos(M.ry) * z], y = M.y + 0.08, put = (id: PropId, x: number, z: number, h = 0, o: { ry?: number; pin?: boolean } = {}) => { const [a, b] = L(x, z); return this.add(id, a, b, { y: y + h, owner: 'marta', ry: M.ry + (o.ry ?? 0), pin: o.pin }); };
    this.mish = L; for (const [x, z] of [[-4.7, -2.6], [-4.7, -4.6]] as const) { s.put('rack', ...L(x, z), M.ry + PI / 2, 1, y); this.wardrobe.push(L(x + 0.7, z)); } this.wardrobe.push(L(-3.9, 2)); s.put('shelfbooth', ...L(5.0, -2.4), M.ry - PI / 2, 1, y, false); { const [a, b] = L(5.0, -2.4); solid(a, y + 0.4, b, 0.9, 0.9, 1.4, M.ry); }
    put('mannequin', -3.2, -0.9); put('mannequin', 3.3, -1); put('necklace', 2, -4.6, 0.97); put('necklace', 2.6, -4.8, 0.97); put('perfume', 3.2, -4.6, 0.97); put('snowglobe', 3.8, -4.7, 0.97); put('giftbag', -0.6, -5.6); put('giftbag', 0.5, -6.2); put('handbag', 4.9, -2, 0.9); put('vase', 5, -2.8, 0.9); put('clothes', -2.9, -2.6); put('scarf', -2.6, -4.4); put('pouffe', -1.9, -3.4); put('pouffe', -0.6, -4.4); put('flowercrown', 1.4, -4.8, 0.97); put('sunglasses', 4.1, -5.1, 0.97); put('umbrella', 1.6, -1.2); put('pinwheel', -4.6, -0.7); put('teddy', -1.2, -2.2); put('dress', -3.6, -5.8); put('candle', 5.1, -5.6);
    // On the pavement outside.
    const pave = (id: PropId, x: number, z: number, ry = 0) => { const [a, b] = L(x, z); this.add(id, a, b, { owner: 'marta', ry: M.ry + ry }); }; pave('menuboard', 2.9, 1.5, 0.2); pave('basket', -2.7, 1.2); pave('mannequin', -4.9, 1.2, 0.3); pave('rug', 4.6, 1.3, 1.2); s.put('rack', ...L(-3.9, 1.5), M.ry);
    at(32, 3.3, (x, z) => this.add('menuboard', x, z, { ry: ang, owner: 'tendera' })); at(34.6, 3.8, (x, z) => this.crate(x, z, ang, 'bread', 4, 'tendera')); at(30, 3.6, (x, z) => this.add('cake', x, z)); at(52.6, 3.4, (x, z) => { this.add('book', x, z); this.add('book', x + 0.4, z + 0.3, { ry: 0.5 }); this.add('stool', x + 1.1, z + 1); }); at(55, 3.6, (x, z) => this.add('newspaper', x, z)); at(16, -3.6, (x, z) => this.add('skateboard', x, z, { ry: 0.8 })); at(40, -3.4, (x, z) => this.add('suitcase', x, z, { ry: 0.4 })); at(10, 3.8, (x, z) => this.add('barrel', x, z)); at(28.4, -3.2, (x, z) => this.add('bananaPeel', x, z)); at(50, -3.2, (x, z) => this.add('box', x, z, { ry: 0.3 }));
    // Garlands zigzag down the street.
    for (let t = 8; t < 56; t += 6) { const [a, b] = this.pin(t, -4.4), [c, d] = this.pin(t + 3, 4.7), [e, f] = this.pin(t + 6, -4.4), h = (q: number, w: number) => heightAt(q, w) + 4.6; s.lights([a, h(a, b), b], [c, h(c, d), d], 0.6); s.lights([c, h(c, d), d], [e, h(e, f), f], 0.6); }
    // South-west side: a leafy terrace restaurant and a bit of garden.
    s.put('sails', -74.4, -17.4, 0.3, 1.1); s.put('sails', -67.4, -13.2, -0.2, 1); this.table(-76, -19, 'luis2', [PI / 2, -PI / 2], ['plate', 'juice']); this.table(-72, -17, 'luis2', [0, PI / 2], ['dish', 'cup']); this.table(-67, -13, 'luis2', [-PI / 2, PI / 2], ['plate', 'cup']); s.put('tree_olive', -79.6, -23.4); s.put('bush_white', -63.4, -11.6); s.put('hedge', -80, -9.4); s.put('hedge', -77.8, -9.4); s.put('hedge', -75.6, -9.4); s.put('cactus_big', -65.4, -23.6); s.put('agave', -63.2, -20.4); for (const [x, z] of [[-66, -4], [-79.4, -4], [-73, -6]]) s.put('palm_small', x, z, x); s.put('tree_orange', -47.8, -4.6); this.fruit(-47.8, -4.6); s.put('tree_orange', -44.6, 2.2); this.fruit(-44.6, 2.2); s.put('lavender', -50, -2.4); s.put('lavender', -49, -1.6); s.put('bush_pink', -46.6, 0.6); s.put('flowers', -52, -8, 1); s.put('grass', -56, -10, 1); s.put('grass', -60, -8, 2); s.put('tree_olive', -57.6, -13.4); s.put('cactus_pear', -61, -16.4);
    // The alley and the gardens behind.
    this.wall(-50.6, -24.3, -18.8, -24.3, 1); for (const x of [-48, -41, -34, -21]) s.put('planter', x, -25); s.put('moped', -52.6, -28, 1.4); this.add('bin', -23, -28.6); this.add('box', -31.6, -28.6, { ry: 0.4 }); this.add('chair', -41.6, -28.7, { ry: 0.1 }); this.add('sock', -44, -27); s.lights([-52, 6.6, -29], [-31, 6.6, -29], 1); this.lamps([-31, -25]);
    for (const [x, z, id] of [[-41, -21, 'tree_orange'], [-34.5, -19.5, 'cypress'], [-31, -22, 'tree_lemon'], [-24, -21.6, 'tree_round'], [-20.6, -17, 'cypress'], [-29.4, -6, 'tree_olive'], [-22, -5, 'bush_pink'], [-26, -3.6, 'bush_green'], [-44, -18.6, 'bush_white'], [-20.6, -9, 'tree_lemon'], [-32, -15, 'cactus_big']] as const) s.put(id, x, z, x); this.wall(-29.2, 1.6, -23.8, 1.6, 1.4);
  }
  mish: (x: number, z: number) => [number, number] = () => [0, 0];
  // ---------------------------------------------------------------- plaza, church and café
  private plaza() {
    const s = this.scenery, F = FOUNTAIN; s.put('fountain', F.x, F.z, 0, 1, 0, false); for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2, q = 2.3; solid(F.x + Math.sin(a) * q, 0.36, F.z + Math.cos(a) * q, 1.1, 0.72, 0.38, a); } solidCyl(F.x, 1, F.z, 0.34, 2); solidCyl(F.x, 1.55, F.z, 0.85, 0.25);
    s.put('xmastree', TREE.x, TREE.z, 0, 1, 0, false); solidCyl(TREE.x, 0.5, TREE.z, 0.85, 1); solidCyl(TREE.x, 2, TREE.z, 0.7, 3); s.trees.push({ ...TREE, id: 'xmastree' }); for (const [id, dx, dz] of [['giftRed', -1.9, 0.9], ['giftBlue', -0.9, 1.9], ['giftGreen', 0.4, 2.1], ['giftPink', 1.6, 1.5], ['giftRed', 2.1, 0.2]] as [PropId, number, number][]) this.add(id, TREE.x + dx, TREE.z + dz, { ry: dx }); for (let i = 0; i < 4; i++) this.add('ornament', TREE.x - 2.4 + i * 1.5, TREE.z + 3);
    // The bell in the church tower and the rope that rings it.
    this.bell = part('bell'); this.bell.position.set(-48.6, 11.3, 6.1); this.scene.add(this.bell); s.model(new Model().cyl(0.025, 0.025, 7.4, 0xd9b982, 0, 4.6).ball(0.08, P.red, 0, 0.9), ROPE.x, ROPE.z, 0, 0);
    s.put('araucaria', -64.6, 12.6, 0, 0.92); s.put('tree_orange', -52.4, 14.6); this.fruit(-52.4, 14.6); s.put('tree_orange', -33, 9.4, 0, 0.92); this.fruit(-33, 9.4, 'orange', 0.92); this.bench(-56, 13, PI); this.bench(-60.6, 12, 0); this.bench(-31.8, 17.6, PI); this.bench(-24.2, 17.6, PI); this.lamps([-46.4, 17.8], [-60, 17.8], [-34.6, 18.4], [-72, 17.8], [-2.4, 9.8]); s.put('postbox', -26.4, 9.4); this.add('soap', -24.4, 15.4); this.add('duck', -30.9, 11.2); this.add('bananaPeel', -40, 17.6); this.add('bananaPeel', -20.4, 14.6); s.put('bollard', -31.8, 8.4); s.put('bollard', -26.6, 7.6); for (const [x, z] of [[-59.6, 9.8], [-54.4, 9.8], [-30.6, 16.6], [-25.2, 16.6]]) this.add('poinsettia', x, z); s.put('stage', -44.4, 13.4, 0, 1, 0); this.add('trumpet', -45.4, 13.2, { y: 0.36 }); this.add('drum', -43.6, 13, { y: 0.36 }); this.add('maracas', -44.6, 14, { y: 0.36 });
    this.table(-78, 9.8, 'luis2', [PI / 2, -PI / 2], ['cup', 'plate']); this.table(-72.4, 10.4, 'luis2', [PI / 2, 0], ['cup']); this.add('barrel', -68.6, 8.6); this.add('barrel', -80.8, 8.6); s.put('hedge', -66.4, 16.2, 0.3); s.put('bush_pink', -69, 14.4); this.add('bin', -50.4, 9.6); s.put('menupost', -70.2, 9.4);
    // Café Plaza.
    this.table(-22, 10.2, 'luis', [PI / 2, -PI / 2], ['cup', 'plate']); this.table(-17.6, 11.6, 'luis', [-PI / 2], ['juice', 'cup']); this.table(-12.8, 10.2, 'luis', [PI / 2, -PI / 2], ['cup', 'cake']); this.add('chair', -17.6 + 1.02, 11.6, { ry: -PI / 2 }); s.model(new Model().box(1.6, 0.95, 0.6, P.wood, 0, 0.47).box(1.7, 0.07, 0.7, P.white, 0, 0.96), -20, 7.9); solid(-20, 0.5, 7.9, 1.7, 1, 0.7); this.add('radio', -20, 7.9, { y: 1.01, owner: 'luis' }); this.add('menuboard', -14.6, 8.4, { ry: 0.2, owner: 'luis' }); this.add('tray', -19.5, 8, { y: 1.01, owner: 'luis' }); this.wall(-10.6, 1.4, -8.7, 1.4, 1.6); this.wall(-0.5, 0.4, 2.9, 0.4, 1.1, 0);
    s.lights([-23.6, 5.8, 7.2], [F.x, 3, F.z], 0.7); s.lights([F.x, 3, F.z], [TREE.x, 6.8, TREE.z], 1.1); s.lights([TREE.x, 6.8, TREE.z], [-48.6, 8.4, 8.2], 1); s.lights([-10.8, 5.8, 7.2], [-2.4, 3.2, 9.8], 0.6);
    this.rail(-84, 19.7, -24, 19.7, 'balustrade');
  }
  // ---------------------------------------------------------------- Balcón de Europa
  private balcon() {
    const s = this.scenery, { x, hw, z } = BALCON, e = hw - 0.35; this.rail(x - e, 19.9, x - e, z); this.rail(x + e, 19.9, x + e, z); for (let i = 0; i < 16; i++) { const a = PI - (i / 16) * PI, b = PI - ((i + 1) / 16) * PI; this.rail(x + Math.cos(a) * e, z + Math.sin(a) * e, x + Math.cos(b) * e, z + Math.sin(b) * e); }
    for (let i = 0; i < 4; i++) { s.put(i % 2 ? 'palm_a' : 'palm_b', x - 6, 20.6 + i * 5, i * 2, 0.95); s.put(i % 2 ? 'palm_b' : 'palm_a', x + 6, 20.6 + i * 5, i * 3, 0.95); } for (let i = 0; i < 4; i++) { const zz = 24 + i * 3; s.put('arch', x - 8.7, zz, PI / 2, 1, 0, false); solidCyl(x - 8.7, 1.2, zz - 1.35, 0.26, 2.4); solidCyl(x - 8.7, 1.2, zz + 1.35, 0.26, 2.4); }
    for (const zz of [23.2, 28.2, 33.2]) this.bench(x + 7.6, zz, -PI / 2); this.lamps([x - 3.6, 19], [x + 3.6, 19], [x - 6.4, 37.6], [x + 6.4, 37.6]);
    s.put('statue', STATUE.x, STATUE.z, 0, 1.12, 0); this.add('beret', x + 3.4, 26.6);
    for (const q of [1, -1]) { const cx = x + q * 6.6, cz = 41.2, ry = q * 0.62; s.put('cannon_base', cx, cz, ry, 1.1, 0); const b = part('cannon_barrel'), pv = meta('cannon_base').pivot ?? [0, 0.53, 0]; b.scale.setScalar(1.1); b.position.set(cx, pv[1] * 1.1, cz); b.rotation.order = 'YXZ'; b.rotation.set(-0.42, ry, 0); this.scene.add(b); this.barrels.push(b); }
    for (const q of [1, -1]) { const tx = x + q * 2.9, tz = z + 8.7; s.put('telescope_base', tx, tz, 0, 1, 0); const h = part('telescope_head'), pv = meta('telescope_base').pivot ?? [0, 1.16, 0]; h.position.set(tx, pv[1], tz); this.scene.add(h); this.scopes.push(h); }
    // Painter's corner, ice cream, busker.
    s.put('easel', x + 5.2, 31.2, -0.5, 1, 0); for (const [i, id] of (['paintRed', 'paintBlue', 'paintYellow', 'brush'] as PropId[]).entries()) this.add(id, x + 3.7 + i * 0.42, 32.6 + (i % 2) * 0.35, { owner: 'pintora' }); this.add('stool', x + 4, 31.2, { owner: 'pintora' });
    s.put('icecart', CART.x, CART.z, 0, 1, 0, false); solid(CART.x, 0.6, CART.z, 1.7, 1.2, 0.9); this.add('cordobes', x + 5.2, 19.8, { owner: 'rafa' }); this.add('castanets', x + 5.9, 20.6, { owner: 'rafa' }); this.add('newspaper', x + 7.6, 28.2, { y: 0.5 }); this.add('camera', x - 2, 38.8); this.balloons(x + 8, 25.4, 5); this.add('crown', x + 2.2, 38.6); this.add('balloon', x - 3.4, 28.4); this.add('balloon', x - 3.9, 28.8); this.add('orange', x + 6.4, 39.6); this.add('orange', x - 6.2, 39.8); this.add('football', x + 1, 34.4);
    // A piano you play with your feet.
    const K = PIANO; for (let i = 0; i < K.keys; i++) { const w = K.w / K.keys, m = new Model().box(w - 0.06, 0.06, K.d, 0xffffff, 0, 0.03).mesh(new THREE.MeshToonMaterial({ color: [0xf07a6a, 0xf5a94e, 0xf6d55c, 0x9acb6a, 0x5cc2b5, 0x6aa9e0, 0x9a86d6, 0xec83b4][i] })); m.position.set(K.x - K.w / 2 + (i + 0.5) * w, 0, K.z); m.castShadow = false; this.scene.add(m); this.keys.push(m); } s.model(new Model().box(K.w + 0.3, 0.05, K.d + 0.3, P.dark, 0, 0.012), K.x, K.z, 0, 0);
    s.lights([x - 6, 5.2, 20.6], [x + 6, 5.2, 20.6], 1.1); s.lights([x - 6, 5.2, 30.6], [x + 6, 5.2, 30.6], 1.1);
  }
  // ---------------------------------------------------------------- Calle Carabeo
  private carabeo() {
    const s = this.scenery; for (const [x, z] of [[12, 3], [21.3, 3], [44, 3], [55.4, 3], [71.8, 3]]) s.put('planter', x, z); s.put('moped', 26, 3.4, 1.4); s.put('moped', 79, 3.4, -1.5); s.put('postbox', 38.2, 2.9); this.lamps([20.6, 9.2], [35, 9.2], [46.4, 9.2], [60, 9.2], [78.6, 9.2]); this.bench(28.5, 9, PI); this.bench(56, 8.9, PI); s.put('shopsign_blank', 36.8, 3.2, 0); s.put('rack', 70.4, 3.2); s.put('signpost', 9.6, 4, 0.3); s.put('container', 80.9, 4, -PI / 2);
    this.add('menuboard', 34.8, 3.4, { ry: 0.2, owner: 'nina' }); this.add('icecream', 33, 3.6, { y: 0 }); this.add('beachball', 64.6, 3.4, { owner: 'vecina' }); this.add('sunhat', 66, 3.4, { y: 0, owner: 'vecina' }); this.add('flamingo', 68, 3.8, { owner: 'vecina', ry: 0.4 }); this.add('fan', 65.4, 3.8); this.add('flipflop', 66.8, 3.9); this.add('cone', 45.6, 4.4); this.add('pillow', 59.8, 3.4); this.add('toiletroll', 24, 4); this.add('bin', 47, 8.6); this.add('chair', 42.8, 3.2, { ry: 0 }); this.add('book', 40, 3.2); this.add('watermelon', 14.6, 3.6); this.add('pot', 13.4, 2.9); this.add('pot', 57, 2.9); this.add('basket', 73, 3.4); this.add('teddy', 75.6, 3.2);
    for (let x = 11; x < 78; x += 13) s.lights([x, 5.6, 2.1], [x + 6.5, 3.2, 9.2], 0.5), s.lights([x + 6.5, 3.2, 9.2], [x + 13, 5.6, 2.1], 0.5); this.wall(80.9, 2.2, 83, 2.2, 1.4, 0); this.wall(45.7, 0.6, 46.8, 0.6, 1.4, 0);
  }
  /** Between Carabeo and the cliff: a restaurant with sea view, cactus garden, Santa's camper. */
  private south() {
    const s = this.scenery; s.put('sails', 12, 14.6, 0.1, 1.15); s.put('sails', 17.4, 14.4, -0.25, 1.1); this.table(11.2, 13.2, 'luis2', [PI / 2, -PI / 2], ['espeto', 'juice']); this.table(15, 16.6, 'luis2', [PI / 2, 0], ['dish', 'cup']); this.table(18.6, 13.4, 'luis2', [-PI / 2, PI / 2], ['plate', 'juice']); this.rail(8.4, 19.7, 21.6, 19.7); this.wall(8.4, 10.2, 8.4, 19.6, 0.8, 0); this.wall(21.5, 10, 21.5, 19.6, 0.8, 0); s.put('palm_small', 9.6, 18.6); s.put('palm_small', 20.6, 18.6); this.wall(21.6, 10.1, 31.4, 10.1, 0.6, 0); for (let i = 0; i < 5; i++) s.put(['agave', 'cactus_pear', 'aloe', 'cactus_big', 'lavender'][i], 23 + i * 1.8, 11.4, i); this.wall(31.5, 10, 31.5, 19.6, 0.8, 0);
    this.rail(31.4, 19.7, 70.8, 19.7); this.rail(77.2, 19.7, 83, 19.7); for (const [x, z, id] of [[34, 13.4, 'cactus_big'], [40.4, 16, 'agave'], [43.6, 16.4, 'cactus_pear'], [49.6, 15.6, 'yucca'], [33.4, 17.4, 'aloe'], [46.8, 16.2, 'lavender'], [69.2, 12, 'palm_b'], [50.6, 11, 'palm_a'], [81.8, 13, 'palm_a'], [79.4, 17.6, 'bush_pink'], [37.8, 11.2, 'bush_white']] as const) s.put(id, x, z, x); this.bench(41.6, 18.9, 0); this.bench(47.4, 18.9, 0); this.bench(80, 12, 0); for (const [x, z] of [[36, 15.4], [52, 13.4], [65.6, 11.4], [79, 14]]) s.put('flowers', x, z, x); for (const [x, z] of [[48, 17.4], [67.4, 15.6], [82, 17.6]]) s.put('grass', x, z, x);
    this.table(41, 12.4, 'vecino', [PI / 2, -PI / 2], ['cup', 'book']); this.table(45.4, 12.2, 'vecino', [0], ['vase']);
    // Santa is on holiday.
    s.put('camper', CAMP.x, 11.6, 0, 1, 0); const b = meta('camper').body; solid(CAMP.x, 1.5, 11.6 + b[0], 5, 3, b[1] * 2); const m = new Model().cyl(0.6, 0.65, 0.1, P.dark, 0, 0.05).cyl(0.06, 0.06, 0.8, P.woodDark, 0, 0.2, 0, 1.2, 0.4).cyl(0.06, 0.06, 0.8, P.wood, 0, 0.22, 0, 1.2, 2.2).add(new THREE.ConeGeometry(0.22, 0.55, 6), P.orange, 0, 0.42).add(new THREE.ConeGeometry(0.12, 0.35, 6), P.yellow, 0.06, 0.38, 0.08); s.model(m, CAMP.x + 2.6, CAMP.z + 1, 0, 0); for (let i = 0; i < 9; i++) s.put('rock_a', CAMP.x + 2.6 + Math.cos(i * 0.7) * 0.78, CAMP.z + 1 + Math.sin(i * 0.7) * 0.78, i, 0.55, 0, false); solidCyl(CAMP.x + 2.6, 0.2, CAMP.z + 1, 0.8, 0.4);
    s.model(new Model().cyl(0.22, 0.22, 1.8, P.woodDark, 0, 0.22, 0, 0, 0, PI / 2).cyl(0.17, 0.17, 1.82, P.woodPale, 0, 0.22, 0, 0, 0, PI / 2), CAMP.x + 2.6, CAMP.z - 0.9, 0, 0); solid(CAMP.x + 2.6, 0.22, CAMP.z - 0.9, 1.8, 0.44, 0.44); this.add('deckchair', CAMP.x - 1.4, CAMP.z + 0.6, { ry: 0.3 }); this.add('deckchair', CAMP.x + 0.2, CAMP.z + 0.9, { ry: -0.2 }); this.add('guitar', CAMP.x + 5.2, CAMP.z, { ry: 0.5 }); this.add('lantern', CAMP.x - 2.4, 13.6); this.add('cake', CAMP.x - 0.7, 13.7); this.add('stick', CAMP.x + 4.6, CAMP.z + 1.8); this.add('stick', CAMP.x + 1, CAMP.z + 2.2, { ry: 1 }); this.add('sock', CAMP.x - 3.6, 14); this.add('surfboard', CAMP.x + 5.8, 12.6, { ry: 0.3 }); s.lights([CAMP.x - 2.4, 2.9, 13.2], [CAMP.x + 6.6, 2.4, 15.4], 0.4); s.model(new Model().cyl(0.04, 0.05, 2.4, P.wood, 0, 1.2), CAMP.x + 6.6, 15.4, 0, 0); solidCyl(CAMP.x + 6.6, 1, 15.4, 0.06, 2);
  }
  // ---------------------------------------------------------------- beach
  private beach() {
    const s = this.scenery, r = seeded(8); for (const [i, x] of [12, 16.5, 20.5, 35, 45.5, 50.5, 79.5].entries()) { const z = 25.6 + (i % 2) * 2.6; this.add('parasol', x, z); this.add(i % 3 ? 'deckchair' : 'lounger', x + 1.5, z + 0.3, { ry: (r() - 0.5) * 0.5 }); if (i % 2) this.add('towel', x - 1.4, z); else this.add('cooler', x - 1.2, z + 0.4, { ry: r() }); }
    this.add('beachball', 17, 30); this.add('beachball', 48, 30.4); this.add('flamingo', 12, 32.4, { ry: 0.4 }); this.add('flamingo', 38, 32.6, { ry: -0.4 }); for (const [x, z] of [[11.6, 29.6], [42, 30.6], [52.6, 27.4]]) { s.put('castle', x, z, x); this.add('bucket', x + 1.2, z - 0.4); this.add('spade', x - 1.1, z + 0.3); } for (let i = 0; i < 16; i++) this.add((['shell', 'shell', 'starfish'] as PropId[])[i % 3], 3 + i * 4.9 + r() * 2.6, 30.6 + r() * 4);
    s.put('hut', 39.6, 23.2, 0, 1, undefined, false); solid(39.6, heightAt(39.6, 23) + 0.5, 23.5, 3.7, 1, 2); this.row(['juice', 'juice', 'pineapple', 'mango'], 39.6, 24.3, heightAt(39.6, 24) + 1.03, 'klaus2', 2.6); this.add('stool', 38.4, 25.6); this.add('stool', 40.6, 25.6); this.add('surfboard', 35.2, 22.4, { ry: 0.2 }); s.put('surfrack', 34.6, 21.6); s.put('grillboat', 45.6, 22.8, PI / 2); for (let i = 0; i < 3; i++) this.add('espeto', 47.6 + i * 0.3, 23.6 + i * 0.3); s.put('sandman', 14.8, 22.8, 0.1); s.put('lifeguard', 32.6, 30.6, 0.2);
    // Net.
    const nx = 21, nz = 31.4, y = heightAt(nx, nz); s.put('net', nx, nz, 0, 1, y, false); for (const k of [2.6, -2.6]) solidCyl(nx + k, y + 1, nz, 0.07, 2); this.add('volleyball', nx + 1.5, nz + 1.5);
    // The grump's cave under the street.
    solid(LAIR.x, -0.05, 16.2, 9.6, 0.5, 7.9); s.put('boat_flipped', 24, 14.8, 0.5); this.add('barrel', 29.8, 14.2); this.add('orange', 27.6, 14.4); this.add('orange', 28, 14.7); this.add('pillow', 26.4, 14); this.add('lantern', 25.6, 16.6); this.add('book', 28.8, 16.4); s.put('rock_c', 20.6, 21.6, 0.3); s.put('rock_b', 32.2, 21.4, 1);
    // Santa's sleigh, parked on the sand.
    const S = SLEIGH, sy = heightAt(S.x, S.z); s.put('sleigh', S.x, S.z, 0, 1, sy, false); solid(S.x, sy + 0.3, S.z, 2.7, 0.34, 1.3); solid(S.x, sy + 0.75, S.z + 0.62, 2.5, 0.6, 0.12); solid(S.x, sy + 0.75, S.z - 0.62, 2.5, 0.6, 0.12); solid(S.x - 1.32, sy + 0.9, S.z, 0.16, 1, 1.3); solid(S.x + 1.34, sy + 0.75, S.z, 0.16, 0.7, 1.3); (['giftBlue', 'giftRed', 'giftPink', 'giftGreen', 'giftRed', 'giftBlue'] as PropId[]).forEach((id, i) => this.add(id, S.x - 0.8 + (i % 3) * 0.8, S.z + (i < 3 ? 0.25 : -0.28), { y: sy + 0.56 }));
    s.put('rowboat_red', 73, 32.4, 0.5); s.put('rowboat_blue', 76, 31.8, 0.2); s.put('pedalo', 51.6, 33, 0.2); s.put('pedalo', 49.2, 33.4, -0.1); for (const [x, z, k] of [[81, 33, 1.7], [82, 29.6, 1.3], [-0.6, 31, 1.6], [0.4, 34.6, 1.8], [-1.4, 27.4, 1.5], [81.4, 37.4, 1.6]]) { s.put('rock_c', x, z, x, k); } solid(-2.6, SEA + 2, 32, 0.4, 8, 24);
    // Pier.
    const Q = PIER, m = new Model(), n = Math.round((Q.z1 - Q.z0) / 0.5); for (let i = 0; i < n; i++) m.box(Q.w, 0.1, 0.46, i % 3 ? (i % 2 ? P.woodPale : 0xc49a6c) : P.wood, 0, -0.05, i * 0.5 + 0.25, 0, (i * 37 % 7 - 3) * 0.004, 0); for (let i = 0; i <= 6; i++) for (const k of [1, -1]) { const z = 1.2 + i * 2.9; m.cyl(0.13, 0.13, 4, P.woodDark, k * (Q.w / 2 + 0.06), -1.2, z).cyl(0.15, 0.15, 0.1, P.white, k * (Q.w / 2 + 0.06), 0.84, z); if (i > 1 && i < 6) m.box(0.07, 0.07, 2.9, P.wood, k * (Q.w / 2 + 0.04), 0.55, z + 1.45); } s.model(m, Q.x, Q.z0, 0, Q.y); solid(Q.x, Q.y - 0.1, (Q.z0 + Q.z1) / 2, Q.w, 0.2, Q.z1 - Q.z0); this.add('basket', Q.x + 1, Q.z1 - 3, { y: Q.y }); this.add('fish', Q.x + 1, Q.z1 - 3, { y: Q.y + 0.1 }); this.add('fish', Q.x + 1.1, Q.z1 - 3.1, { y: Q.y + 0.3 }); this.add('barrel', Q.x - 1.1, Q.z1 - 6, { y: Q.y }); this.add('rod', Q.x - 1.2, Q.z1 - 1.4, { y: Q.y }); for (let i = 0; i < 9; i++) { const b = part('buoy'); b.position.set(4 + i * 9, SEA - 0.3, 44.5); this.scene.add(b); }
  }
}
