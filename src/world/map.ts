import * as THREE from 'three';
import { MAT, Model, P, seeded } from '../core/model';
import { G, RAPIER, solid, solidCyl, world } from '../core/physics';
import { Prop, type PropId } from './props';
import * as S from './scenery';
import { FOUNTAIN, HILL, POND, RAMPS, heightAt } from './terrain';

export const TREE = { x: 8.5, z: -17 };
export const LAIR = { x: -56, z: 25.5 };
export const GOAL = { x: 66.4, z: -4, w: 5 };
export const PICNIC = { x: 63, z: -16, r: 1.7 };
export const SPRINKLER = { x: -51, z: -13.5, r: 4 };
export const VALVE = { x: -47.4, z: -21.3 };
export const ROPE = { x: -7.5, z: -27.6 };
export const CART = { x: 13, z: 9.2 };
export const TRAMPOLINE = { x: 57, z: -17.5, r: 1.25, y: 0.62 };
export const SLEIGH = { x: 34.5, z: 21.5 };

export interface Swinger { body: RAPIER.RigidBody; mesh: THREE.Object3D }
export class Village {
  props: Prop[] = []; swingers: Swinger[] = []; swings: RAPIER.RigidBody[] = []; bell!: THREE.Object3D;
  scenery: S.Scenery; twinkle!: (t: number) => void;
  constructor(readonly scene: THREE.Scene) { this.scenery = new S.Scenery(scene); }

  add(id: PropId, x: number, z: number, o: { y?: number; ry?: number; owner?: string; pin?: boolean; temp?: boolean } = {}): Prop {
    const p = new Prop(id, this.scene, x, o.y, z, o.ry ?? 0, o.temp);
    p.owner = o.owner; if (o.pin) { p.pin(); p.show(1); }
    this.props.push(p); return p;
  }
  remove(p: Prop) { p.dead = true; this.scene.remove(p.mesh); world.removeRigidBody(p.body); this.props.splice(this.props.indexOf(p), 1); }

  build() {
    const s = this.scenery, r = seeded(99), put = (m: Model, x: number, z: number, ry = 0, k = 1) => s.put(m, x, z, ry, k);
    S.backdrop(this.scene);
    const house = (o: Parameters<typeof S.house>[0], x: number, z: number) => { s.building(S.house(o), x, z, heightAt(x, z)); solid(x, 3, z, o.w, 7, o.d); };
    // ---- Home, west: garden, vegetables, laundry, sprinkler.
    house({ w: 13, d: 6, h: 4.4, windows: 4, flowers: true, door: 0.2 }, -52.5, -27);
    S.wall(s, -62, -30, -62, -6); S.wall(s, -62, -6, -45.3, -6); S.wall(s, -42.7, -6, -38, -6); S.wall(s, -38, -30, -38, -6);
    S.placeTree(s, -40.6, -27.4, 'lemon'); S.placeTree(s, -60, -20.5, 'orange', 0.85);
    this.oranges(-60, -20.5, 0.85); this.oranges(-40.6, -27.4, 1, 'lemon');
    for (const [i, id] of (['tomato', 'pumpkin', 'carrot', 'tomato'] as PropId[]).entries()) for (let k = 0; k < 4; k++) this.add(id, -59.4 + k * 1.4, -16.1 + i * 1.75, { owner: 'abuela', pin: id === 'carrot', y: id === 'carrot' ? -0.2 : undefined });
    for (const x of [-46.4, -39.6]) { put(new Model().cyl(0.05, 0.06, 2, P.wood, 0, 1).box(0.7, 0.06, 0.06, P.wood, 0, 1.85, 0, 0, Math.PI / 2), x, -17.5); solidCyl(x, 1, -17.5, 0.08, 2); }
    put(new Model().box(6.8, 0.015, 0.015, P.dark, 0, 1.86), -43, -17.5);
    (['bloomers', 'shirt', 'sock', 'towel', 'sock', 'bloomers'] as PropId[]).forEach((id, i) => this.add(id, -45.6 + i * 1.02, -17.5, { y: 1.25, pin: true, owner: 'abuela' }));
    put(new Model().cyl(0.03, 0.03, 0.3, P.metalDark, 0, 0.15).ball(0.07, P.red, 0, 0.32), SPRINKLER.x, SPRINKLER.z);
    put(new Model().cyl(0.03, 0.03, 0.8, P.metalDark, 0, 0.4).torus(0.13, 0.03, P.red, 0, 0.82, 0, Math.PI / 2).box(0.1, 0.08, 0.2, P.metalDark, 0, 0.65, 0.08), VALVE.x, VALVE.z);
    this.bench(-41, -10.5, -Math.PI / 2);
    for (const [x, z] of [[-57.8, -23], [-54.6, -23.2], [-50.6, -23.2]]) this.add('pot', x, z, { owner: 'abuela' });
    this.add('gnome', -54.2, -9, { owner: 'abuela' }); this.add('gnome', -48.6, -7.6, { owner: 'abuela', ry: 0.6 }); this.add('barrow', -53, -18.4, { owner: 'abuela', ry: 0.4 }); this.add('basket', -47, -16); this.add('bucket', -46.2, -21.6);
    this.gate(-45.1, -6, 2.3);
    // ---- Santa's camper holiday, south-west.
    s.building(S.camper(), -58, -0.5); solid(-58, 1.5, -0.5, 5.4, 3, 2.2);
    put(new Model().cyl(0.6, 0.65, 0.1, P.dark, 0, 0.05).cyl(0.06, 0.06, 0.8, P.woodDark, 0, 0.2, 0, 1.2, 0.4).cyl(0.06, 0.06, 0.8, P.wood, 0, 0.22, 0, 1.2, 2.2).add(new THREE.ConeGeometry(0.22, 0.55, 6), P.orange, 0, 0.42).add(new THREE.ConeGeometry(0.12, 0.35, 6), P.yellow, 0.06, 0.38, 0.08), -51.5, 3.2);
    for (let i = 0; i < 9; i++) put(S.rock(0.24), -51.5 + Math.cos(i * 0.7) * 0.72, 3.2 + Math.sin(i * 0.7) * 0.72, i);
    solidCyl(-51.5, 0.2, 3.2, 0.7, 0.4);
    put(new Model().cyl(0.22, 0.22, 1.8, P.woodDark, 0, 0.22, 0, 0, 0, Math.PI / 2).cyl(0.17, 0.17, 1.82, P.woodPale, 0, 0.22, 0, 0, 0, Math.PI / 2), -51.5, 0.7); solid(-51.5, 0.22, 0.7, 1.8, 0.44, 0.44);
    this.add('deckchair', -54, 3.6, { ry: 1 }); this.add('deckchair', -48.6, 3, { ry: -1.2 }); this.add('guitar', -49.4, 0.6, { ry: 0.5 }); this.add('lantern', -55.8, 2.7); this.add('football', -47, 5); this.add('cake', -53.2, 1.2); this.add('stick', -49, 5.2); this.add('stick', -53.5, 5.2, { ry: 1 }); this.add('barrel', -62.2, 1.4);
    // ---- Plaza.
    s.building(S.church(), 0.5, -31); solid(0.5, 3, -31, 9, 7, 8);
    s.building(S.tower(), -7.5, -29.5); solid(-7.5, 5, -29.5, 3, 10, 3);
    this.bell = S.bellModel().mesh(); this.bell.position.set(-7.5, 11.1, -29.5); this.scene.add(this.bell);
    put(new Model().cyl(0.025, 0.025, 7, 0xd9b982, 0, 4.5).ball(0.07, P.red, 0, 1), ROPE.x, ROPE.z);
    put(S.fountain(), FOUNTAIN.x, FOUNTAIN.z);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, q = FOUNTAIN.r + 0.2; solid(Math.sin(a) * q, 0.36, FOUNTAIN.z + Math.cos(a) * q, 1.2, 0.72, 0.42, a); }
    solidCyl(FOUNTAIN.x, 1, FOUNTAIN.z, 0.32, 2); solidCyl(FOUNTAIN.x, 1.6, FOUNTAIN.z, 0.9, 0.25);
    S.xmasTree(s, TREE.x, TREE.z);
    for (const [id, dx, dz] of [['giftRed', -1.7, 0.6], ['giftBlue', -0.9, 1.6], ['giftGreen', 0.4, 1.8], ['giftPink', 1.6, 1.1], ['giftRed', 1.9, -0.2]] as [PropId, number, number][]) this.add(id, TREE.x + dx, TREE.z + dz, { ry: dx, owner: undefined });
    for (let i = 0; i < 4; i++) this.add('ornament', TREE.x - 2.4 + i * 1.5, TREE.z + 2.6);
    S.placeTree(s, -11.5, -4, 'orange'); S.placeTree(s, 11.5, -4, 'orange'); S.placeTree(s, -11.5, -21.5, 'orange'); this.oranges(-11.5, -4); this.oranges(11.5, -4);
    this.bench(-5.6, -1.4, Math.PI); this.bench(5.6, -1.4, Math.PI); this.bench(11.8, -10, -Math.PI / 2);
    for (const [x, z] of [[-3.4, -26.3], [4.6, -26.3], [-3.6, -1.5], [3.6, -1.5]]) this.add('poinsettia', x, z);
    this.add('bin', -8.4, -1.5); this.add('duck', -49.5, -15.5);
    // ---- Café.
    house({ w: 11, d: 6, h: 5.6, windows: 4, floors: 2, trim: P.greenDark, doorColor: P.greenDark, roof: 'flat', door: 0 }, -21.5, -19.5);
    const awn = new Model(); for (let i = 0; i < 12; i++) awn.box(0.7, 0.06, 1.7, i % 2 ? P.white : P.green, -3.85 + i * 0.7, 2.75, 0, 0.3).cyl(0.35, 0.35, 0.06, i % 2 ? P.white : P.green, -3.85 + i * 0.7, 2.48, 0.82, Math.PI / 2, 0, 0, 10); put(awn, -21.5, -15.8);
    for (const [i, x] of [-25.8, -21.8, -17.4].entries()) {
      const z = i === 1 ? -9.6 : -11.2;
      this.add('table', x, z, { owner: 'luis' }); this.add('cup', x - 0.2, z, { y: 0.72, owner: 'luis' }); this.add(i % 2 ? 'juice' : 'plate', x + 0.22, z + 0.1, { y: 0.72, owner: 'luis' });
      this.add('chair', x - 1, z, { ry: Math.PI / 2, owner: 'luis' }); if (i !== 1) this.add('chair', x + 1, z, { ry: -Math.PI / 2, owner: 'luis' });
    }
    this.add('chair', -20.8, -9.6, { ry: -Math.PI / 2 }); // Ramón's favourite
    this.add('radio', -16.4, -14.9, { y: 0.98, owner: 'luis' });
    put(new Model().box(1.6, 0.95, 0.6, P.wood, 0, 0.47).box(1.7, 0.07, 0.7, P.white, 0, 0.96), -16.4, -15); solid(-16.4, 0.5, -15, 1.7, 1, 0.7);
    // ---- Market street.
    const stall = (a: number, b: number, x: number) => { put(S.stall(a, b), x, -13.5); solid(x, 0.4, -13.5, 4, 0.8, 1.7); };
    stall(P.red, P.white, 19); stall(P.blue, P.white, 25.2); stall(P.yellow, P.white, 31.4); stall(P.teal, P.white, 37.6);
    const row = (ids: PropId[], x: number, owner: string, dz = 0) => ids.forEach((id, i) => this.add(id, x - 1.55 + (i * 3.1) / Math.max(1, ids.length - 1), -13.5 + dz, { y: 0.8, owner }));
    row(['orange', 'orange', 'orange', 'lemon', 'lemon', 'apple', 'apple', 'apple'], 19, 'paco', 0.45); row(['tomato', 'tomato', 'orange', 'lemon', 'pumpkin', 'pumpkin'], 19, 'paco', -0.2);
    row(['fish', 'fish', 'fish', 'fish', 'fish'], 25.2, 'paco', 0.4); row(['fish', 'fish', 'starfish', 'fish'], 25.2, 'paco', -0.25);
    row(['bread', 'bread', 'turron', 'turron', 'cake'], 31.4, 'paco', 0.35); row(['bread', 'cake', 'bread'], 31.4, 'paco', -0.3);
    row(['poinsettia', 'santahat', 'teddy', 'antlers', 'ornament', 'santahat'], 37.6, 'paco', 0.3); row(['lantern', 'gnome', 'lantern', 'antlers'], 37.6, 'paco', -0.35);
    for (let i = 0; i < 5; i++) this.add('watermelon', 16 + (i % 2) * 0.6, -11.7 + i * 0.52, { owner: 'paco' });
    for (const x of [21.9, 28.4]) this.add('crate', x, -11.8, { ry: x, owner: 'paco' });
    this.add('orange', 21.8, -11.8, { y: 0.1 }); this.add('orange', 22, -11.7, { y: 0.1 }); this.add('barrel', 34.4, -11.9); this.add('barrel', 40, -13); this.add('wagon', 24, -7.5, { ry: 0.5 }); this.add('broom', 27.9, -14.2, { y: 0.1 });
    house({ w: 8.5, d: 6, h: 4.6, trim: P.terra, windows: 3, roof: 'tile', wall: 0xf1dcc0, flowers: true }, 19.5, -23); house({ w: 8, d: 6, h: 6, trim: P.blue, windows: 3, floors: 2, roof: 'flat' }, 28.6, -23.5); house({ w: 8, d: 6, h: 4.8, trim: P.teal, windows: 3, roof: 'tile', flowers: true }, 37.4, -23);
    house({ w: 7, d: 5, h: 4.4, windows: 2, wall: 0xf0d4bf, trim: P.greenDark }, 14, -36); house({ w: 8, d: 5, h: 5.2, windows: 3, floors: 2 }, 24, -37); house({ w: 7, d: 5, h: 4.4, windows: 2, trim: P.terra }, 34, -36.5); house({ w: 7, d: 5, h: 4.6, windows: 2, flowers: true }, -13.5, -37);
    // ---- Orange grove on the hill.
    for (const [x, z] of [[-35, -33], [-26, -33.5], [-22.5, -38], [-37, -39], [-28, -41], [-33, -42.5], [-19.5, -31]]) { S.placeTree(s, x, z, 'orange', 0.95); this.oranges(x, z, 0.95); }
    this.bench(HILL.x, HILL.z - 1.5, 0, heightAt(HILL.x, HILL.z)); this.add('basket', -29, -34); this.add('volleyball', -31.8, -36);
    // ---- Park.
    for (const [x, z] of [[44.5, -31], [47.5, -24], [65.5, -31], [67.5, -20], [44.3, 2.6], [59, -32.5], [67.6, 3], [50, -31.5]]) S.placeTree(s, x, z, 'round', 0.95 + r() * 0.3);
    this.playground();
    put(new Model().box(3.4, 0.03, 3.4, P.red, 0, 0.02).box(3.4, 0.035, 0.5, P.white, 0, 0.02, 0.9).box(3.4, 0.035, 0.5, P.white, 0, 0.02, -0.9).box(0.5, 0.037, 3.4, P.white, 0.9, 0.02).box(0.5, 0.037, 3.4, P.white, -0.9, 0.02), PICNIC.x, PICNIC.z);
    this.add('basket', PICNIC.x + 1.2, PICNIC.z - 1.1); this.add('plate', PICNIC.x - 0.5, PICNIC.z - 0.4); this.add('teddy', PICNIC.x - 1.3, PICNIC.z - 1.2, { ry: 0.6 });
    this.add('football', 57, -4); this.add('volleyball', 52, -20); this.add('stick', 60, -21, { ry: 2 }); this.add('stick', 48, -28);
    put(new Model().box(2.4, 0.8, 0.7, P.woodPale, 0, 0.4).box(2.5, 0.06, 0.8, P.wood, 0, 0.8).box(2.3, 0.3, 0.02, P.red, 0, 0.5, 0.36).star(0.12, 0.03, P.yellow, 0, 0.5, 0.38), 46.3, -7.5); solid(46.3, 0.41, -7.5, 2.4, 0.82, 0.7);
    for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) this.add('can', 46.3 + (i - (3 - l) / 2) * 0.245, -7.5, { y: 0.83 + l * 0.268 });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; if (i !== 4) put(S.rock(0.5 + r() * 0.3), POND.x + Math.cos(a) * POND.rx * 1.12, POND.z + Math.sin(a) * POND.rz * 1.16, i); }
    // ---- Promenade.
    for (let x = -64; x <= 66; x += 10) if (![-34, -24, 26].includes(x) && Math.abs(x) > 5) S.placePalm(s, x, 5.6, 4.6 + r() * 1.2);
    for (const x of [-46, -14, 16, 46]) this.bench(x, 7.6, 0);
    for (let x = -60; x <= 60; x += 15) { const xx = x === 0 ? 8.5 : x; put(S.lamp(), xx, 13.4); solidCyl(xx, 1.6, 13.4, 0.12, 3.2); }
    for (let x = -60; x < 60; x += 15) s.lights([x === 0 ? 8.5 : x, 3.1, 13.4], [x + 15 === 0 ? 8.5 : x + 15, 3.1, 13.4], 0.6);
    const rail = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 4)), w = (b - a) / n; for (let i = 0; i < n; i++) put(S.balustrade(w), a + (i + 0.5) * w, 14.3); solid((a + b) / 2, 0.5, 14.3, b - a, 1.1, 0.34); };
    rail(-72, RAMPS[0][0]); rail(RAMPS[0][1], -7.5); rail(7.5, RAMPS[1][0]); rail(RAMPS[1][1], 72);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + 0.16 + ((i + 0.5) / 9) * (Math.PI - 0.32), x = Math.sin(a) * 7.3, z = 13 + Math.cos(a) * 7.3; s.put(S.balustrade(2.35), x, z, a, 1, 0); solid(x, 0.5, z, 2.5, 1.1, 0.34, a); }
    const cliff = new Model(); for (const [a, b] of [[-75, RAMPS[0][0]], [RAMPS[0][1], RAMPS[1][0]], [RAMPS[1][1], 75]]) cliff.box(b - a, 2.3, 0.7, 0xe2d5bb, (a + b) / 2, -1.12, 15.2).box(b - a, 0.14, 0.95, P.white, (a + b) / 2, 0.02, 14.95);
    cliff.cyl(7.75, 8.1, 2.6, 0xe2d5bb, 0, -1.36, 13, 0, 0, 0, 40).cyl(7.85, 7.85, 0.16, P.white, 0, -0.1, 13, 0, 0, 0, 40); s.put(cliff, 0, 0, 0, 1, 0); solidCyl(0, -1.3, 13, 7.7, 2.6);
    for (const [a, b] of RAMPS) for (const x of [a - 0.1, b + 0.1]) for (let i = 0; i < 6; i++) { const z = 15.4 + i * 1.9, y = heightAt((a + b) / 2, z); s.put(new Model().box(0.4, 1.3, 1.95, P.white, 0, 0.1).box(0.5, 0.12, 1.97, P.terra, 0, 0.78), x, z, 0, 1, y); solid(x, y + 0.1, z, 0.4, 1.4, 1.95); }
    const cart = new Model().box(1.7, 0.8, 0.85, P.pinkLight, 0, 0.65).box(1.8, 0.08, 0.95, P.white, 0, 1.08).cyl(0.3, 0.3, 0.09, P.dark, -0.55, 0.3, 0.45, Math.PI / 2).cyl(0.3, 0.3, 0.09, P.dark, -0.55, 0.3, -0.45, Math.PI / 2).cyl(0.03, 0.03, 1.5, P.white, 0.7, 1.8);
    for (let i = 0; i < 8; i++) cart.add(new THREE.ConeGeometry(1.1, 0.42, 2, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4), i % 2 ? P.white : P.pink, 0.7, 2.6); for (let i = 0; i < 3; i++) cart.cyl(0.12, 0.02, 0.35, 0xd9a75f, -0.5 + i * 0.35, 0.65, 0.44).ball(0.14, [P.pink, P.cream, P.green][i], -0.5 + i * 0.35, 0.88, 0.44);
    put(cart, CART.x, CART.z); solid(CART.x, 0.6, CART.z, 1.8, 1.2, 0.95);
    for (const [x, z] of [[-41.4, -4.7], [-12.4, -1], [41, -10], [-14, 12.6], [31, 12.6]]) { put(new Model().cyl(0.24, 0.24, 1.1, P.yellow, 0, 0.65).ball(0.25, P.yellow, 0, 1.2).cyl(0.28, 0.3, 0.12, P.dark, 0, 0.06).box(0.28, 0.05, 0.05, P.dark, 0, 1.02, 0.23), x, z); solidCyl(x, 0.7, z, 0.26, 1.4); }
    for (const x of [-3.5, 3.5]) { put(new Model().cyl(0.05, 0.12, 1, P.blueDark, 0, 0.5).cyl(0.09, 0.13, 0.75, P.metal, 0, 1.15, 0.05, 1.35), x, 18.2, x * 0.1); solidCyl(x, 0.6, 18.2, 0.15, 1.2); }
    this.add('bin', 9.6, 8); this.add('bin', -38, 8);
    // ---- Beach.
    for (const [i, x] of [-33, -27.5, -13, -7, 6, 13, 19].entries()) { const z = 20.4 + (i % 2) * 2.4; this.add('parasol', x, z); this.add('deckchair', x + 1.4, z + 0.3, { ry: Math.PI + (r() - 0.5) * 0.5 }); if (i % 2) this.add('towel', x - 1.3, z, { y: 0 }); }
    this.add('beachball', -10, 24); this.add('beachball', 16, 25); this.add('flamingo', -5, 26.5, { ry: 2.6 }); this.add('flamingo', 21, 26.4, { ry: 3.4 });
    for (const [x, z] of [[-30, 25], [-16, 25.5], [9.5, 26]]) { this.castle(x, z); this.add('bucket', x + 1, z - 0.4); this.add('spade', x - 0.9, z + 0.3, { y: 0 }); }
    for (let i = 0; i < 12; i++) this.add(i % 3 ? 'shell' : 'starfish', -48 + i * 8.2 + r() * 3, 25 + r() * 3.4);
    put(S.sandman(), 3.4, 24, 0.1, 1.05); solidCyl(3.4, heightAt(3.4, 24) + 0.9, 24, 0.7, 2);
    put(S.sleigh(), SLEIGH.x, SLEIGH.z, 0); const sy = heightAt(SLEIGH.x, SLEIGH.z);
    solid(SLEIGH.x, sy + 0.32, SLEIGH.z, 2.9, 0.5, 1.6); solid(SLEIGH.x, sy + 0.8, SLEIGH.z + 0.76, 2.7, 0.6, 0.14); solid(SLEIGH.x, sy + 0.8, SLEIGH.z - 0.76, 2.7, 0.6, 0.14); solid(SLEIGH.x - 1.36, sy + 1, SLEIGH.z, 0.2, 1.2, 1.6); solid(SLEIGH.x + 1.4, sy + 0.8, SLEIGH.z, 0.2, 0.8, 1.6);
    (['giftBlue', 'giftRed', 'giftPink', 'giftGreen', 'giftRed', 'giftBlue'] as PropId[]).forEach((id, i) => this.add(id, SLEIGH.x - 0.85 + (i % 3) * 0.85, SLEIGH.z + (i < 3 ? 0.3 : -0.32), { y: sy + 0.6 }));
    put(S.upturnedBoat(), LAIR.x - 0.6, LAIR.z - 2.4); solid(LAIR.x - 0.6, heightAt(LAIR.x, LAIR.z) + 0.7, LAIR.z - 2.4, 4.8, 1.6, 1.8);
    put(S.rowboat(P.red), -44, 24, 0.5); solid(-44, heightAt(-44, 24) + 0.3, 24, 3.4, 0.7, 1.4, 0.5); put(S.rowboat(P.teal), 56, 24, -0.4); solid(56, heightAt(56, 24) + 0.3, 24, 3.4, 0.7, 1.4, -0.4);
    for (const [x, z, k] of [[-66, 27, 2.4], [-63.5, 31, 1.6], [65, 27, 2.4], [61.5, 32, 1.7], [-49, 32, 1]]) { put(S.rock(k), x, z, x); solidCyl(x, heightAt(x, z) + 0.2 * k, z, 0.62 * k, 0.8 * k); }
    this.net(); this.pier();
    for (let i = 0; i < 13; i++) put(new Model().ball(0.22, i % 2 ? P.orange : P.white).torus(0.2, 0.03, P.white, 0, 0, 0, Math.PI / 2), -66 + i * 11, 42.2, 0);
    // ---- Hedges, flowers and cypresses fill the gaps.
    for (let i = 0; i < 22; i++) { const x = -66 + i * 6.3; if (Math.abs(x) < 7 || (x > -36 && x < -27) || (x > 24 && x < 33) || x < -43) continue; put(S.bush(P.greenDark, [P.pink, P.white, P.red][i % 3]), x, 4, i, 0.9 + r() * 0.35); solidCyl(x, 0.3, 4, 0.5, 0.7); }
    for (const [x, z] of [[-36, -24], [-36, -19], [-36, -14], [-36, -9], [-15.5, -29], [8.5, -30], [9.8, -25.5], [42.2, -27], [42.2, -22], [42.2, -17]]) { put(S.cypress(3.4 + r() * 1.4), x, z); solidCyl(x, 1, z, 0.34, 2); }
    s.lights([-7.5, 5.8, -27.9], [TREE.x, 7, TREE.z], 1.2); s.lights([-16, 5.6, -16.4], [-0.5, 2.4, -9], 0.4); s.lights([0.5, 2.4, -9], [15.4, 4.4, -19.9], 0.4); s.lights([15.4, 4.4, -19.9], [24.5, 5.6, -20.4], 0.5); s.lights([24.5, 5.6, -20.4], [33.5, 4.6, -20], 0.5); s.lights([-59, 4.2, -23.8], [-46, 4.2, -23.8], 0.5); s.lights([-60.5, 2.8, 0.7], [-46.5, 2.2, 5.5], 0.5);
    for (const [x, z] of [[-46.5, 5.5]]) { put(new Model().cyl(0.04, 0.05, 2.2, P.wood, 0, 1.1), x, z); solidCyl(x, 1, z, 0.06, 2); }
    this.twinkle = s.finish();
  }

  private oranges(x: number, z: number, k = 1, id: PropId = 'orange') { const y = heightAt(x, z); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; this.add(id, x + Math.cos(a) * 0.95 * k, z + Math.sin(a) * 0.8 * k + 0.15, { y: y + (1.55 + (i % 3) * 0.33) * k, pin: true }); } }
  private bench(x: number, z: number, ry: number, y = heightAt(x, z)) {
    const m = new Model(); for (let i = 0; i < 3; i++) m.box(1.7, 0.05, 0.13, P.woodPale, 0, 0.44, -0.15 + i * 0.16).box(1.7, 0.1, 0.04, P.woodPale, 0, 0.62 + i * 0.14, -0.27 - i * 0.03, -0.15);
    for (const s of [0.7, -0.7]) m.box(0.06, 0.44, 0.44, P.blueDark, s, 0.22, 0).box(0.05, 0.6, 0.05, P.blueDark, s, 0.7, -0.27, -0.15);
    this.scenery.put(m, x, z, ry, 1, y); solid(x, y + 0.23, z, 1.7, 0.47, 0.48, ry); solid(x - Math.sin(ry) * 0.28, y + 0.7, z - Math.cos(ry) * 0.28, 1.7, 0.6, 0.1, ry);
  }
  private castle(x: number, z: number) { const c = 0xd9bf86, m = new Model().box(1.2, 0.3, 1.2, c, 0, 0.15).cyl(0.2, 0.24, 0.5, c, 0, 0.5); for (const [a, b] of [[0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5]]) m.cyl(0.15, 0.19, 0.5, c, a, 0.25, b).add(new THREE.ConeGeometry(0.17, 0.22, 10), c, a, 0.6, b); m.cyl(0.01, 0.01, 0.4, P.dark, 0, 0.9).slab([[0, 0], [0.22, 0.07], [0, 0.14]], 0.01, P.red, 0, 0.95); this.scenery.put(m, x, z, x); solid(x, heightAt(x, z) + 0.17, z, 1.2, 0.4, 1.2, x); }
  private dyn(model: Model, x: number, y: number, z: number, shapes: RAPIER.ColliderDesc[], damp: number, ry = 0) {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setAngularDamping(damp));
    for (const c of shapes) world.createCollider(c.setCollisionGroups(G.prop), body);
    const mesh = model.mesh(MAT); this.scene.add(mesh); this.swingers.push({ body, mesh }); return body;
  }
  private anchor(x: number, y: number, z: number) { return world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z)); }
  private gate(x: number, z: number, w: number) {
    const m = new Model(); for (let i = 0; i < 6; i++) m.box(0.12, 0.85, 0.05, P.blue, 0.2 + i * 0.38, 0, 0); m.box(w - 0.15, 0.08, 0.07, P.blueDark, w / 2 - 0.05, 0.25, 0).box(w - 0.15, 0.08, 0.07, P.blueDark, w / 2 - 0.05, -0.25, 0);
    const b = this.dyn(m, x, 0.52, z, [RAPIER.ColliderDesc.cuboid((w - 0.2) / 2, 0.42, 0.04).setTranslation(w / 2, 0, 0).setMass(3).setFriction(0.1)], 1.2);
    const j = world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), this.anchor(x, 0.52, z), b, true) as RAPIER.RevoluteImpulseJoint;
    j.setLimits(-1.9, 1.9); j.configureMotorPosition(0, 6, 3);
  }
  private playground() {
    const s = this.scenery, x = 47.5, z = -18, frame = new Model();
    for (const sx of [-0.2, 3.6]) for (const k of [1, -1]) { frame.cyl(0.05, 0.05, 2.5, P.red, sx, 1.18, k * 0.45, k * 0.37); solid(x + sx, 0.6, z + k * 0.7, 0.12, 1.3, 0.12); }
    frame.cyl(0.05, 0.05, 4, P.red, 1.7, 2.33, 0, 0, 0, Math.PI / 2); s.put(frame, x, z);
    for (const o of [0.8, 2.6]) {
      const m = new Model().box(0.34, 0.05, 0.62, P.yellow).cyl(0.012, 0.012, 1.75, P.dark, 0, 0.9, 0.27).cyl(0.012, 0.012, 1.75, P.dark, 0, 0.9, -0.27);
      const b = this.dyn(m, x + o, 0.55, z, [RAPIER.ColliderDesc.cuboid(0.17, 0.025, 0.31).setMass(4)], 0.12);
      world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 1.78, z: 0 }, { x: 0, y: 0, z: 1 }), this.anchor(x + o, 2.33, z), b, true); this.swings.push(b);
    }
    const saw = this.dyn(new Model().box(3.6, 0.08, 0.42, P.teal).box(0.05, 0.28, 0.4, P.yellow, 1.25, 0.17).box(0.05, 0.28, 0.4, P.yellow, -1.25, 0.17), 51.5, 0.52, -13, [RAPIER.ColliderDesc.cuboid(1.8, 0.04, 0.21).setMass(9).setFriction(1)], 0.8);
    s.put(new Model().cyl(0.04, 0.3, 0.5, P.red, 0, 0.25), 51.5, -13); const j = world.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), this.anchor(51.5, 0.52, -13), saw, true) as RAPIER.RevoluteImpulseJoint; j.setLimits(-0.27, 0.27);
    // Slide: steps on one side, a chute on the other.
    const sl = new Model().box(1, 0.08, 0.9, P.blue, 0, 1.4), len = 3.1, a = Math.atan2(1.4, 2.75), sa = Math.atan2(1.4, 1.5); sl.box(len, 0.06, 0.8, P.yellow, 1.87, 0.72, 0, 0, 0, -a).box(len, 0.22, 0.05, P.orange, 1.87, 0.8, 0.41, 0, 0, -a).box(len, 0.22, 0.05, P.orange, 1.87, 0.8, -0.41, 0, 0, -a); for (let i = 0; i < 6; i++) sl.box(0.3, 0.06, 0.8, P.red, -1.85 + i * 0.26, 0.2 + i * 0.235, 0); for (const q of [0.42, -0.42]) sl.box(0.06, 1.4, 0.06, P.blueDark, 0.45, 0.7, q).box(0.06, 1.4, 0.06, P.blueDark, -0.45, 0.7, q);
    s.put(sl, 46.8, -11.5); const slab = (cx: number, cy: number, l: number, rz: number) => world.createCollider(RAPIER.ColliderDesc.cuboid(l / 2, 0.05, 0.42).setTranslation(46.8 + cx, cy, -11.5).setRotation({ x: 0, y: 0, z: Math.sin(rz / 2), w: Math.cos(rz / 2) }).setFriction(0.05).setCollisionGroups(G.world));
    slab(1.87, 0.7, len, -a); slab(-1.2, 0.72, 2.05, sa); solid(46.8, 1.4, -11.5, 1, 0.1, 0.9);
    s.put(new Model().cyl(1.35, 1.35, 0.06, P.dark, 0, TRAMPOLINE.y - 0.05, 0, 0, 0, 0, 26).torus(1.4, 0.1, P.blue, 0, TRAMPOLINE.y - 0.04, 0, Math.PI / 2).cyl(0.04, 0.04, 0.55, P.metal, 1.3, 0.28).cyl(0.04, 0.04, 0.55, P.metal, -1.3, 0.28).cyl(0.04, 0.04, 0.55, P.metal, 0, 0.28, 1.3).cyl(0.04, 0.04, 0.55, P.metal, 0, 0.28, -1.3), TRAMPOLINE.x, TRAMPOLINE.z);
    world.createCollider(RAPIER.ColliderDesc.cylinder(TRAMPOLINE.y / 2, 1.42).setTranslation(TRAMPOLINE.x, TRAMPOLINE.y / 2, TRAMPOLINE.z).setRestitution(1.05).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setCollisionGroups(G.world));
    const g = new Model(), hw = GOAL.w / 2; g.cyl(0.06, 0.06, 2, P.white, 0, 1, hw).cyl(0.06, 0.06, 2, P.white, 0, 1, -hw).cyl(0.06, 0.06, GOAL.w, P.white, 0, 2, 0, Math.PI / 2); for (let i = 0; i <= 14; i++) g.box(0.015, 2, 0.015, P.white, 1.1, 1, -hw + (i / 14) * GOAL.w).box(1.1, 0.015, 0.015, P.white, 0.55, 2, -hw + (i / 14) * GOAL.w); for (let i = 1; i < 6; i++) g.box(0.015, 0.015, GOAL.w, P.white, 1.1, i * 0.36, 0).box(1.1, 0.015, 0.015, P.white, 0.55, i * 0.36, hw).box(1.1, 0.015, 0.015, P.white, 0.55, i * 0.36, -hw);
    s.put(g, GOAL.x, GOAL.z); solid(GOAL.x + 1.12, 1, GOAL.z, 0.1, 2, GOAL.w); solid(GOAL.x + 0.55, 1, GOAL.z + hw, 1.1, 2, 0.1); solid(GOAL.x + 0.55, 1, GOAL.z - hw, 1.1, 2, 0.1);
  }
  private net() { const x = -21, z = 23.4, y = heightAt(x, z), m = new Model(); for (const k of [2.6, -2.6]) { m.cyl(0.05, 0.06, 2, P.wood, k, 1); solidCyl(x + k, y + 1, z, 0.07, 2); } for (let i = 0; i <= 10; i++) m.box(0.015, 0.75, 0.015, P.white, -2.6 + i * 0.52, 1.5); for (let i = 0; i < 5; i++) m.box(5.2, i === 4 ? 0.05 : 0.015, 0.02, P.white, 0, 1.13 + i * 0.19); this.scenery.put(m, x, z); this.add('volleyball', x + 1.5, z + 1.5); }
  private pier() {
    const m = new Model(), x = 46, w = 3.4; for (let i = 0; i < 42; i++) m.box(w, 0.1, 0.56, i % 2 ? P.woodPale : P.wood, 0, -2.05, 18 + i * 0.6);
    for (let i = 0; i < 9; i++) for (const k of [1, -1]) { m.cyl(0.13, 0.13, 3.1, P.woodDark, k * (w / 2 + 0.08), -3, 18.6 + i * 2.9); if (i > 2 && i < 8) m.box(0.07, 0.07, 2.9, P.wood, k * (w / 2 + 0.05), -1.5, 20.05 + i * 2.9); }
    this.scenery.put(m, x, 0, 0, 1, 0); solid(x, -2.1, 30.5, w, 0.2, 25.4); this.add('basket', x + 1, 38.5, { y: -2 }); this.add('fish', x + 1, 38.5, { y: -1.9 }); this.add('fish', x + 1.1, 38.4, { y: -1.75 }); this.add('barrel', x - 1.1, 36, { y: -2 });
  }
}
