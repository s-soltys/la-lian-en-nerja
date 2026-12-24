import * as THREE from 'three';
import { Model, P, seeded } from '../core/model';
import { G, RAPIER, solid, solidCyl, world } from '../core/physics';
import { seeThrough } from '../core/look';
import { PAK, part } from './assets';
import { COOP, GOALS, PICNIC, SLEIGH, STATUE, TRAMPOLINE, TREE, Village } from './map';
import type { PropId } from './props';
import { DROBIAZGI, STOLIKI } from './pila_drobiazgi';
import { heightAt } from './terrain';
import { HILL, HOUSE, RINK, STEPS, indoors } from './ziemia';

const PI = Math.PI, H = PI / 2, F = HOUSE.y, SNOW = 0xfafcff;
/** A made-up winter village with a big house in the middle: rooms, yard, street, stadium and forest. */
export class PilaVillage extends Village {
  override build() {
    this.house(); this.yard(); this.street(); this.square(); this.stadium(); this.forest(); this.border(); this.clutter();
    this.twinkle = this.scenery.finish();
  }
  // ---------------------------------------------------------------- helpers
  // Everything inside the house is placed by its plan, see `indoors`.
  private set(id: string, x: number, z: number, ry = 0) { this.scenery.put(id, ...indoors(x, z), ry, 1, F, false); }
  private sol(x: number, y: number, z: number, w: number, h: number, d: number, ry = 0) { const [a, b] = indoors(x, z); solid(a, y, b, w, h, d, ry); }
  /** Furniture on the floor of the house, solid all round. */
  private fur(id: string, x: number, z: number, ry = 0, s = 1) { const [a, b] = indoors(x, z); this.scenery.put(id, a, b, ry, s, F, false); this.scenery.block(id, a, b, ry, s, F, 0.96); }
  /** Something loose indoors; `up` is the height above the floor. */
  private inn(id: PropId, x: number, z: number, ry = 0, up = 0, owner?: string) { return this.add(id, ...indoors(x, z), { y: F + 0.03 + up, ry: ry, owner }); }
  /** A bed or sofa: a soft top to bounce on and a back to lean against. */
  private soft(id: string, x: number, z: number, ry: number, w: number, d: number, top: number, back: number) {
    this.set(id, x, z, ry); this.sol(x, F + top / 2, z, w, top, d, ry); this.sol(x - Math.sin(ry) * (d / 2 - 0.12), F + back / 2, z - Math.cos(ry) * (d / 2 - 0.12), w, back, 0.2, ry);
    const turned = Math.abs(Math.sin(ry)) > 0.7, [a, b] = indoors(x, z); this.bouncy.push({ x: a, z: b, w: (turned ? d : w) / 2, d: (turned ? w : d) / 2, y: F + top });
  }
  private rug(x: number, z: number, w: number, d: number, a: number, b: number, round = false) { this.scenery.model(round ? new Model().cyl(w / 2, w / 2, 0.016, a).cyl(w / 2 - 0.22, w / 2 - 0.22, 0.02, b).cyl(w / 2 - 0.4, w / 2 - 0.4, 0.024, a) : new Model().box(w, 0.016, d, a).box(w - 0.3, 0.02, d - 0.3, b).box(w - 0.6, 0.024, d - 0.6, a), ...indoors(x, z), 0, F + 0.03); }
  private fence(x0: number, z0: number, x1: number, z1: number, id = 'plot') { this.rail(x0, z0, x1, z1, id); }
  private tree(id: string, x: number, z: number, s = 1) { this.scenery.put(id, x, z, x * 1.7 + z, s); }
  /** Posts with a string of lights between them. */
  private garland(pts: [number, number][], h = 3.3) {
    pts.forEach(([x, z]) => { const y = heightAt(x, z); this.scenery.model(new Model().cyl(0.05, 0.07, h + 0.1, P.woodDark, 0, h / 2), x, z); solidCyl(x, y + h / 2, z, 0.08, h); });
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; this.scenery.lights([a[0], heightAt(...a) + h, a[1]], [b[0], heightAt(...b) + h, b[1]], 0.5); }
  }
  // ---------------------------------------------------------------- the house
  private house() {
    const s = this.scenery; solid((HOUSE.x0 + HOUSE.x1) / 2, F - 0.29, (HOUSE.z0 + HOUSE.z1) / 2, 24, 0.62, 18); for (const [x, y, z, w, h, d, ry] of PAK.pila.extra.walls as number[][]) solid(x, y, z, w, h, d, ry);
    // Landing, steps and railing at the front door.
    { const { x0, x1, z0, z1, z2 } = STEPS, d = z2 - z1, x = (x0 + x1) / 2, w = x1 - x0, l = Math.hypot(d, F), a = Math.atan2(F, d); solid(x, F - 0.3, (z0 + z1) / 2, w, 0.62, z1 - z0); world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, 0.1, l / 2 + 0.05).setTranslation(x, F / 2 - 0.09, (z1 + z2) / 2).setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) }).setFriction(0.8).setCollisionGroups(G.world)); solid(x0 + 0.06, F + 0.45, (z0 + z1) / 2, 0.1, 0.9, z1 - z0); solid(x, F + 0.45, z0 + 0.06, w, 0.9, 0.1); }
    for (const [id, see] of [['dom_floor', false], ['dom_low', false], ['dom_high', true]] as const) {
      const mat = see ? seeThrough() : undefined, m = part(id, mat); m.matrixAutoUpdate = false; this.scene.add(m); m.castShadow = id !== 'dom_floor';
      if (mat) s.roofs.push({ inv: new THREE.Matrix4(), box: new THREE.Box3(new THREE.Vector3(-10.9, -1, -3.4), new THREE.Vector3(13.9, 4.2, 18.05)), more: [new THREE.Box3(new THREE.Vector3(4.8, -1, 18), new THREE.Vector3(12.2, 2, 24.7))], gone: mat.gone, shade: m });
    }
    this.kids(); this.szymon(); this.babcia(); this.corridor(); this.baths(); this.kitchen(); this.living(); this.garage();
  }
  /** The best room of all: Gaia's, Elian's and Hektor's. */
  private kids() {
    this.soft('lozko_dzieci', 2.65, 1.28, 0, 2.3, 2.1, 0.52, 0.74); this.fur('lozeczko', 4.75, 0.95); this.fur('szafa_biala', 11.45, 1.75, -H); this.wardrobe.push(indoors(10.6, 1.75)); this.soft('kanapa_dzieci', 11.35, 5.1, -H, 2.3, 0.86, 0.55, 0.9);
    this.rug(6.4, 4.4, 4.8, 3.4, 0x5b8fc4, 0xf4c645); this.rug(9.2, 3.6, 2, 2, 0xe9628f, 0xf6ecd8, true); this.fur('domek', 6.6, 0.55); this.fur('tablica', 1.6, 4.7, H); this.set('kolejka', 6.4, 4.7, 0); this.sol(6.4, F + 0.08, 4.7, 2.2, 0.16, 1.45);
    // The tipi is open at the front, so there is room to hide.
    this.set('tipi', 8.75, 1.15, 0); this.sol(8.75, F + 0.7, 0.42, 1.5, 1.4, 0.12); this.sol(8.05, F + 0.6, 1.05, 0.1, 1.2, 1.2, 0.12); this.sol(9.45, F + 0.6, 1.05, 0.1, 1.2, 1.2, -0.12); this.inn('pillow', 8.75, 1.1); this.inn('lantern', 9.1, 0.8); this.inn('book', 8.4, 0.9, 0.4);
    { const h = part('kon'); h.rotation.y = -0.5; this.scene.add(h); { const [x, z] = indoors(9.3, 3.7); h.position.set(x, F, z); solidCyl(x, F + 0.35, z, 0.3, 0.7); }; this.horses.push(h); }
    // Bricks: a wall to knock down and more all over the rug.
    const K = ['klocekA', 'klocekB', 'klocekC', 'klocekD'] as PropId[]; for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) this.inn(K[(i + l) % 4], 4.1 + (i - (3 - l) / 2) * 0.3, 6.2, 0, l * 0.275); [[4.5, 3.4], [3.6, 3.3], [8, 5.9], [8.3, 5.6], [5.2, 2.6], [7.8, 3.1]].forEach(([x, z], i) => this.inn(K[i % 4], x, z, i));
    const T: [PropId, number, number, number?][] = [['dino', 4.6, 4.4, 0.8], ['dino', 9.9, 5.9, -1], ['lalka', 3.2, 2.9, 0.4], ['lalka', 7.6, 1.3, -0.4], ['ciuchcia', 5.6, 3.3, 1.2], ['ciuchcia', 8.2, 4.6, 2], ['teddy', 5.6, 1.3, 0.4], ['octopus', 5.9, 6.2, 0.4], ['robot', 7, 6.3, -0.3], ['toycar', 3, 3.6, 0.9], ['toycar', 7.4, 2.5, 2.2], ['toycar', 9.4, 5, 0.2], ['dice', 2.9, 5.6, 0.5], ['dice', 8.9, 6.3, 0.2],
      ['football', 5, 5.7], ['beachball', 10.2, 6.3], ['drum', 1.8, 6.2], ['xylophone', 2.4, 3.3, 0.6], ['tambourine', 10.4, 3], ['maracas', 10, 2.4], ['yoyo', 6.2, 2.2], ['boat', 7.7, 6.4], ['pinwheel', 6.1, 1.4], ['duck', 4.2, 2.5], ['frisbee', 9.2, 2.7], ['balloon', 3.9, 1.9], ['balloon', 10.4, 4.2], ['crown', 5.4, 0.7], ['wizard', 7.8, 0.6], ['pirate', 10.6, 0.7], ['pouffe', 8.6, 5.2], ['whoopee', 3.4, 4.6, 0.3], ['teapot', 5.8, 2.7]];
    for (const [id, x, z, ry] of T) this.inn(id, x, z, ry); this.inn('pillow', 1.9, 2.2, 0.3, 0.56); this.inn('teddy', 3.3, 1.6, 0.2, 0.56); this.inn('salta_a', 9.9, 0.9); this.inn('salta_b', 1.75, 2.9); this.inn('drumkit', 10.4, 6.3, PI + 0.4); this.inn('sock', 3.9, 5.2); this.inn('bananaPeel', 6.4, 6.4);
  }
  private szymon() {
    this.fur('szafa_ciemna', -11.5, 3.6, H); this.wardrobe.push(indoors(-10.7, 3.6)); this.soft('lozko_szymon', -7.15, 1.28, 0, 1.5, 2.1, 0.52, 0.74); this.fur('biurko', -9.9, 0.6); this.inn('stool', -9.9, 1.55, 0, 0, 'szymon'); this.rug(-8.8, 4.2, 3.2, 2.2, 0x3f5d86, 0x8fb0cf); this.fur('lampa_stojaca', -8.55, 0.6);
    this.inn('guitar', -11.3, 1.6, 0.3); { const r = this.tune('boombox', ...indoors(-11.2, 5.9), 'ska', { y: F + 0.03, ry: 0.9 }); r.owner = 'szymon'; } this.inn('skateboard', -8, 5.6, 0.4); this.inn('dino', -7, 4.8, 0.5); this.inn('camera', -9.4, 0.55, 0, 0.8, 'szymon'); this.inn('sunglasses', -6.9, 2.1, 0, 0.56); this.inn('sock', -9.6, 5.2); this.inn('sock', -10.2, 2.6, 1); this.inn('football', -6.7, 6.2); this.inn('megaphone', -11.2, 6.5); this.inn('book', -8.2, 3.4); this.inn('juice', -10.4, 0.62, 0, 0.8); this.inn('pillow', -7.1, 0.9, 0, 0.56); this.inn('klocekB', -9, 3.9, 0.4);
  }
  private babcia() {
    this.soft('lozko_babcia', -4.75, 1.28, 0, 1.7, 2.1, 0.52, 0.74); this.fur('telewizor', 0.55, 3.3, -H); this.fur('szafa', -1.6, 0.5); this.wardrobe.push(indoors(-1.6, 1.3)); this.soft('fotel', -5.3, 5.3, H, 1.2, 0.86, 0.55, 0.9); this.rug(-2.6, 4.2, 3.4, 2.4, 0xc9607f, 0xf3cfd8); this.fur('lampa_stojaca', -5.6, 6.6);
    this.inn('basket', -5.4, 3.7, 0, 0, 'babcia'); this.inn('scarf', -5.4, 3.7, 0, 0.25); this.inn('pillow', -4.4, 0.7, 0, 0.56); this.inn('pillow', -5.1, 0.7, 0, 0.56); this.inn('teddy', -4.7, 1.9, 0, 0.56); this.inn('pouffe', -4.1, 5.5); this.inn('poinsettia', 0.4, 6.4); this.inn('book', -3.3, 4.5); this.inn('perfume', 0.5, 5.2); this.inn('sunhat', -2.9, 0.8); this.inn('handbag', -0.1, 1.3, 0, 0, 'babcia'); this.inn('lalka', -2, 3.4); this.inn('candle', 0.55, 1.2); this.inn('clock', 0.5, 2.7, -H, 0.62);
  }
  private corridor() {
    this.fur('wieszak', -10.55, 7.32); this.rug(-3.4, 8.2, 12, 1.1, 0x9a4a3c, 0xe8cf9e); this.inn('umbrella', -11.5, 9.9); this.inn('santahat', -10.6, 10.4); this.inn('suitcase', -7.6, 11, 0.2, 0, 'tomek'); this.inn('suitcase', -7.6, 10.3, -0.1, 0, 'natalia'); this.inn('scooter', 3.9, 7.7, 0.3); this.inn('toycar', -1.4, 8.4, 0.5); this.inn('klocekC', 1.4, 8, 0.4); this.inn('sock', -9.6, 9.8, 0.6);
    // The nook with the shelves: books, and everything for a messy afternoon.
    this.fur('regal', -5.5, 11.6); this.inn('book', -6.3, 10.9); this.inn('book', -5.6, 10.4, 0.8); this.inn('vase', -5.9, 11.1); this.inn('pouffe', -5.2, 9.9); this.inn('flour', -4.5, 11, 0, 0, 'babcia'); this.inn('flour', -4.5, 10.6, 0.3, 0, 'babcia'); this.inn('keg', -6.5, 10.2); this.inn('pumpkin', -4.55, 10); this.inn('fizz', -5, 11.1); this.inn('cheese', -5.4, 11.1);
    this.inn('crate', 3.9, 11.3); for (let i = 0; i < 6; i++) this.inn('apple', 3.75 + (i % 3) * 0.19, 11.2 + (i > 2 ? 0.2 : 0), 0, 0.14); this.inn('broom', 1, 11.6, 0);
  }
  private baths() {
    this.fur('toaleta', -3.45, 10.85, H); this.fur('umywalka', 0.2, 10.7, -H); this.inn('toiletroll', -3.5, 11.6); this.inn('toiletroll', -3.1, 11.6); this.inn('toiletroll', -3.3, 11.6, 0, 0.19); this.inn('soap', -0.2, 11.6); this.inn('duck', -1.6, 11.4);
    this.fur('prysznic', 11.1, 8.05); this.fur('wanna', 9.7, 11.3); this.fur('umywalka', 8.2, 7.4); this.fur('pralka', 6.8, 7.5); this.rug(7.6, 9.6, 2.2, 1.5, 0x8fc6d8, 0xf4f0e6); for (const [x, z] of [[9.5, 11.3], [10, 11.2]]) this.inn('duck', x, z, x, 0.62); this.inn('boat', 9.1, 11.3, 0, 0.62); this.inn('towel', 5.3, 11.5); this.inn('sock', 6, 8.6); this.inn('shirt', 6.6, 8.8, 0.6); this.inn('bucket', 5.2, 11); this.inn('soap', 8, 10.6); this.inn('toiletroll', 11.6, 9.4); this.crateIn(5.3, 7.5);
  }
  /** A tub of water balloons, ready for trouble. */
  private crateIn(x: number, z: number) { this.inn('crate', x, z, 0.1); for (let i = 0; i < 5; i++) this.inn('balloonWater', x + ((i % 3) - 1) * 0.19, z + (i > 2 ? 0.12 : -0.1), 0, 0.14); }
  private kitchen() {
    const b = 'babcia', top = 0.95; this.fur('kuchnia', -4.5, 14.75, -H, 0.92); this.fur('lodowka', -4.55, 17.45, -H); this.fur('stol', -10.4, 15, H); this.rug(-10.4, 15, 3.2, 3.4, 0xe58a7a, 0xf7f1e4); this.chairSet(-10.4, 15);
    for (const [id, x, z] of [['pierogi', -10.4, 14.6], ['pierogi', -10.5, 15.4], ['cup', -10.1, 15], ['cup', -10.7, 14.9], ['plate', -10.1, 14.4], ['ketchup', -10.7, 15.7], ['teapot', -10.2, 15.7]] as const) this.inn(id, x, z, x, 0.82, b);
    for (const [id, z, dx] of [['bread', 12.8, 0], ['paczek', 13.5, -0.1], ['paczek', 13.8, 0.05], ['cremosa', 14.2, 0], ['cake', 16.9, 0], ['egg', 15.2, 0.1], ['sausages', 16.2, -0.1], ['fish', 12.4, 0]] as const) this.inn(id, -4.55 + dx, z, H, top, b);
    this.tune('radio', ...indoors(-11.5, 12.9), 'salsa', { y: F + 0.03, ry: 0.5 }); this.inn('broom', -5.4, 12.5, 0, 0, b); this.inn('chefhat', -6.6, 12.6); this.inn('bin', -5.2, 17.5); this.inn('bananaPeel', -7.6, 14.6); this.inn('dish', -6.2, 17.3); this.inn('fish', -6.2, 17.3, 0.5, 0.08); this.inn('flour', -5.6, 13.1, 0.2, 0, b); this.inn('basket', -11.4, 17.4); this.inn('orange', -11.4, 17.4, 0, 0.15); this.inn('orange', -11.3, 17.3, 0, 0.3); this.inn('toycar', -8.4, 16.8, 1);
  }
  /** Places at the kitchen table; Grandpa's chair is the one by the window. */
  private chairSet(x: number, z: number) { for (const [dx, dz, ry] of [[1.05, -0.45, -H], [1.05, 0.5, -H], [0, 1.45, PI]] as const) this.inn('chair', x + dx, z + dz, ry, 0, 'dziadek'); }
  private living() {
    this.soft('kanapa', 6.6, 12.65, 0, 2.9, 0.86, 0.55, 0.9); this.soft('fotel', -2.9, 13.2, H, 1.2, 0.86, 0.55, 0.9); this.fur('telewizor', 11.5, 15.7, -H); this.fur('stolik', 6.6, 14.45); this.fur('piecyk', -3.4, 15.9, H); this.rug(6.6, 14.8, 4.4, 3, 0x7a4f63, 0xf4c645); this.fur('lampa_stojaca', 8.75, 12.6); this.rug(0.6, 15, 3, 3, 0x3f7f73, 0xf6ecd8, true);
    this.set('choinka', 10.7, 13.1); solidCyl(TREE.x, F + 1, TREE.z, 0.5, 2); const [tx, tz] = [10.7, 13.1]; for (const [id, dx, dz] of [['giftRed', -1, 0.6], ['giftBlue', -0.4, 1.1], ['giftGreen', 0.35, 1.15], ['giftPink', 0.9, 0.9], ['giftRed', -1.1, -0.2]] as [PropId, number, number][]) this.inn(id, tx + dx, tz + dz, dx); this.inn('ornament', 9.2, 14.6); this.inn('ornament', 9.6, 15.1);
    // The long table for the visitors.
    this.fur('stol', 3.4, 16.4); for (const [id, x, z] of [['cake', 3.4, 16.4], ['pierogi', 2.8, 16.5], ['cup', 3.9, 16.2], ['cup', 2.8, 16.1], ['paczek', 4, 16.6], ['juice', 3.1, 16.7]] as const) this.inn(id, x, z, x, 0.82, 'babcia'); this.inn('chair', 2.8, 15.5, 0, 0, 'tomek'); this.inn('chair', 4, 15.5, 0, 0, 'sylwia');
    this.tune('radio', ...indoors(11.4, 17.1), 'charanga', { y: F + 0.03, ry: -1.2 }); this.inn('cup', 6.4, 14.3, 0, 0.48); this.inn('book', 6.9, 14.6, 0.4, 0.48); this.inn('newspaper', 6.5, 14.7, 0, 0.48, 'dziadek'); this.inn('teddy', 7.4, 12.7, 0, 0.6); this.inn('pillow', 5.7, 12.7, 0, 0.6); this.inn('trumpet', -3.4, 17.3); this.inn('klocekA', 5.2, 16.2, 0.4); this.inn('klocekD', 5.6, 15.9, 1); this.inn('lalka', 8.4, 16.2, 0.4); this.inn('ciuchcia', 7.8, 17, 1); this.inn('poinsettia', -3.5, 12.6); this.inn('wreath', 0.2, 17.6);
  }
  private garage() {
    const g = (id: PropId, x: number, z: number, ry = 0, y?: number) => this.add(id, x, z, { ry, y }), y = -0.4; g('bici_a', 6.1, 20, 0.2); g('bici_b', 6.9, 20, 0.1); g('lopata', 5.7, 22.6, 0.3); g('broom', 5.6, 23.6); for (let i = 0; i < 4; i++) g('tyre', 7.6, 19.1, 0, y + i * 0.23); g('hammer', 8.2, 19.3); g('paintRed', 6.1, 18.95); g('paintBlue', 6.5, 18.95); g('paintYellow', 6.9, 18.95); g('brush', 6.6, 19.3); g('extinguisher', 8.4, 23.8); g('helmet', 5.7, 21.4); g('box', 5.8, 19, 0.2, y + 0.02); g('rake', 6.4, 23.3, 1.4); this.tune('radio', 8.3, 20.2, 'chip', { ry: -0.4 });
  }
  // ---------------------------------------------------------------- the yard: snowmen, swings, pigeons and hens
  private yard() {
    const s = this.scenery;
    this.fence(-16.1, -1.2, -14.3, -1.2); this.fence(-12.5, -1.2, -10.7, -1.2); this.fence(-21, -1.2, -21, 22); this.fence(-21, 27, -21, 43.6); this.fence(-21, 43.6, 30, 43.6);  this.fence(14, -1.2, 14, 28.8); this.fence(14, 28.8, 30, 28.8); this.fence(30, 28.8, 30, 43.6);
    // The snowman still needs a hat; his friends have theirs.
    s.put('balwan_lysy', STATUE.x, STATUE.z, 0.1); solidCyl(STATUE.x, 0.9, STATUE.z, 0.45, 1.8); this.brittle('balwan', 0.8, 25, -0.3, 0.6, SNOW, 0.85); this.brittle('balwan', -15.2, 9.5, 0.5, 0.6, SNOW, 0.8); for (const [id, x, z] of [['carrot', -1.6, 26.6], ['bucket', -3.6, 26.9], ['stick', -1.4, 25.4], ['flatcap', -3.4, 25.2]] as const) this.add(id, x, z);
    s.put('igloo', 2.6, 32.4); { const y = 0.7; for (let i = 0; i < 9; i++) { const a = 0.62 + i * 0.63; if (Math.sin(a) !== 0 && Math.cos(a) > 0.86) continue; solid(2.6 + Math.sin(a) * 1.42, y, 32.4 + Math.cos(a) * 1.42, 0.95, 1.4, 0.3, a); } } this.add('lantern', 2.6, 31.8);
    // A snowball fight waiting for two sides.
    s.put('mur_sniezny', -4.4, 30.2, 0.1); s.block('mur_sniezny', -4.4, 30.2, 0.1); s.put('mur_sniezny', -1.2, 29.2, -0.2); s.block('mur_sniezny', -1.2, 29.2, -0.2); for (const [x, z] of [[-4.6, 29.4], [-4, 29.5], [-1.3, 30], [-0.8, 30.1], [-3, 27.3], [-10.2, 26.4]]) { this.add('sniezka', x, z); this.add('sniezka', x + 0.3, z + 0.1); this.add('sniezka', x + 0.15, z + 0.05, { y: 0.24 }); }
    for (const [x, z, k] of [[-12.2, 38.4, 1], [-15.2, 17.4, 0.7], [4.6, 27.4, 0.7], [-6.2, 21.9, 0.6], [12.6, 26.4, 0.8]]) { s.put('kopiec', x, z, x, k, undefined, false); solidCyl(x, 0.2, z, 0.7 * k, 0.5 * k); }
    this.swingSet(-17.6, 31.4, 0); this.seesawAt(-11.6, 29.6, 0); this.slideAt(-18.2, 36.4, 0); this.trampolineAt(TRAMPOLINE.x, TRAMPOLINE.z, 0); this.roundaboutAt(-3.6, 36.6, 0); for (const [x, z, r] of [[-12.6, 34.8, 0.6], [-13.4, 33.2, 1]]) { const h = part('springhorse'); h.position.set(x, 0, z); h.rotation.y = r; this.scene.add(h); solidCyl(x, 0.3, z, 0.3, 0.6); this.horses.push(h); }
    s.put('hoop', -15.8, 23.6, -H, 1, 0, false); solidCyl(-15.8, 1.3, 23.6, 0.1, 2.6); this.add('volleyball', -18.4, 23.2); this.add('football', -8.6, 24.2); this.pair('sanki', 'sanki', -6.6, 23.2, 0.4, 0.8); this.add('jabluszko', -8.8, 22.6); this.add('lopata', -5.2, 22.7, { ry: 0.6 }); this.pair('skateboard', 'scooter', -12.4, 20.4, 0.3, 1); this.add('wagon', -10.6, 21.4, { ry: 0.6 }); this.bench(-6.6, 18.75, 0); this.bench(-11, 3.4, -H); this.bench(-20.2, 24.4 + 4.4, H);
    // Piñata on a gallows of birch.
    s.model(new Model().cyl(0.08, 0.1, 4.1, 0xeee9df, -1.5, 2.05).cyl(0.06, 0.07, 1.9, 0xeee9df, -0.6, 4.02, 0, 0, 0, H).cyl(0.045, 0.045, 1.1, 0xd9d3c6, -1.1, 3.6, 0, 0, 0, -0.8), -9.4, 38.4); solidCyl(-10.9, 2, 38.4, 0.12, 4); this.pinata(-9.4, 38.4, 4); this.add('stick', -8.2, 39.2, { ry: 0.6 });
    this.stand(Array.from({ length: 19 }, (_, i) => this.add('domino', -19 + i * 0.62, 41.9 + Math.sin(i * 0.5) * 0.12, { ry: H })), 'domino');
    // Grandpa's racing pigeons, the hens next door.
    s.put('golebnik', 9.5, 31.6); s.block('golebnik', 9.5, 31.4); this.add('basket', 6.6, 32.6, { owner: 'dziadek' }); this.add('bread', 6.6, 32.6, { y: 0.2 }); this.add('bucket', 12.4, 33.6, { owner: 'dziadek' }); this.add('chair', 5.6, 34.4, { ry: 0.4, owner: 'dziadek' }); this.add('whoopee', 4.6, 35.2);
    s.put('kurnik', COOP.x, COOP.z - 0.2); solid(COOP.x, 1.1, COOP.z - 0.2, 3.2, 2.2, 2.2); for (const [a, b, c, d] of [[2.6, 36.6, 5.8, 36.6], [9.5, 36.6, 12.8, 36.6], [2.6, 36.6, 2.6, 39.4], [2.6, 41.4, 2.6, 43.5], [12.8, 36.6, 12.8, 43.5]]) this.fence(a, b, c, d, 'siatka'); this.add('hay', 11.8, 38, { ry: 0.6 }); this.add('hay', 4, 37.6, { ry: 1.2 }); this.add('egg', 5.4, 40.2); this.add('egg', 9.9, 39.9); this.add('bucket', 11.6, 42.2);
    s.put('szopa', -3.4, 41.6, 0, 1, 0); this.add('rake', -5.6, 41.8, { ry: 1.3 }); this.add('barrow', -0.6, 41.4, { ry: 0.5 }); this.crate(0.8, 41.8, 0.2, 'orange', 6); this.add('barrel', -0.6, 42.6);
    // The kitchen garden sleeps under the snow, except for the toughest vegetables.
    for (const [z, k] of [[34.4, 0], [38, 1], [41.6, 0]]) for (let i = 0; i < 8; i++) { const x = 15.6 + i * 1.7; if ((i + k) % 3 === 0) { s.put('veg_leaves', x, z, i, 1, undefined, false); this.add('carrot', x + 0.16, z + 0.2, { pin: true, y: -0.34, owner: 'dziadek' }); } else if ((i + k) % 3 === 1) s.put('veg_cabbage', x, z, i, 1, undefined, false); else if (i % 2) this.add('pumpkin', x, z, { owner: 'dziadek' }); }
    this.add('scarecrow', 22, 36.2, { owner: 'dziadek' }); this.add('wateringcan', 15.4, 36.2); s.put('karmnik', 17.6, 30.9); s.put('karmnik', -14.2, 39.6); for (const [x, z] of [[16, 30.6], [21, 31], [25.4, 30.8], [28.8, 32.2], [-20, 34.2], [-19.8, 40.4]]) this.tree('drzewo_zima', x, z, 0.85); this.fruit(21, 31, 'apple', 0.85, 4);
    this.tree('swierk_b', -15.2, 13.4, 0.8); this.tree('swierk_b', -15.2, 1.4, 0.85); this.tree('swierk_a', 12.9, 23.4, 0.8); for (const [x, z] of [[-11.1, 1], [-11.1, 5.6], [-10.9, 16.4], [-15.7, 4.6], [-15.7, 6.8], [-15.7, 11.4], [-15.7, 15.6]]) s.put('krzak_zima', x, z, z, 0.8);
    this.garland([[-12.4, 22.4], [-6, 25.4], [4.4, 24.2]]); this.garland([[-14.6, 0.4], [-14.8, 8], [-14.6, 15.6]]); this.garland([[-14.4, 36.8], [-6.2, 35], [4.7, 36]]); s.lights([-2.2, F + 2.7, 18.4], [4.4, F + 2.7, 18.4], 0.3);
  }
  // ---------------------------------------------------------------- the street
  private doorbell(x: number, z: number, who: string, y = 0, back = 0.2, ry = 0) { this.doors.push({ x, z, y: y + 1.05, who }); this.scenery.model(new Model().box(0.16, 0.24, 0.05, P.white, 0, 1.15, 0).cyl(0.05, 0.05, 0.05, P.red, 0, 1.15, 0.04, H), x - Math.sin(ry) * back, z - Math.cos(ry) * back, ry, y); }
  private street() {
    const s = this.scenery; for (let i = 0; i < 7; i++) this.paint(-2.7 + i * 0.9, -7.75, 0.5, 6); for (let x = -64; x < 56; x += 5) if (Math.abs(x) > 5) this.paint(x, -7.75, 2.2, 0.13);
    for (const x of [-60, -44, -28, -11.4, 7, 21, 36, 50]) s.put('latarnia', x, -13); s.put('przystanek', -17.6, -13.4); s.block('przystanek', -17.6, -13.9, 0, 1, 0, 0.3); s.put('tablica_ulica', -19.6, -2.1); s.put('tablica_ulica', 16, -12.9, 0.2); this.bench(6.6, -2.3, PI); this.bench(-8, -2.3, PI); s.put('postbox', -10.4, -1.9); this.hydrant(4, -2.2); this.hydrant(-23.2, -12.6); s.put('hydrant', 40, -2.2); this.hydrants.push({ x: 40, z: -2.2 });
    this.doorbell(-10.9, 9.45, 'babcia', F, 0.2, -H); this.doorbell(19.4, -1.9, 'zbyszek', 0, -0.55); this.doorbell(35, -1.9, 'halina', 0, -0.55); this.doorbell(-37.9, -15.9, 'trener', 0, 0.35); this.doorbell(-34.6, 7.35, 'grazyna', 0, 0.28); this.doorbell(-57, -1.9, 'halina', 0, -0.55);
    // Neighbours to the right, closed off by their fences.
    this.fence(14, -1.2, 52.6, -1.2); s.put('dom_b', 22.4, 7.4); s.put('dom_a', 36, 7.6); s.put('dom_c', 48.4, 7.8); for (const [x, z, id] of [[17, 14, 'swierk_a'], [29, 5, 'brzoza'], [29.4, 13, 'swierk_c'], [42.4, 3, 'drzewo_zima'], [42.4, 13, 'swierk_a'], [17, 22, 'drzewo_zima'], [24, 20, 'drzewo_zima'], [33, 21, 'swierk_c'], [41, 24, 'brzoza'], [48, 20, 'swierk_a'], [36, 34, 'swierk_c'], [44, 32, 'swierk_a'], [49, 40, 'brzoza'], [35, 41, 'swierk_a'], [42, 40.6, 'drzewo_zima']] as const) this.tree(id, x, z); s.put('balwan', 26.4, 13.6, 0.2, 0.9);
    this.pair('skateboard', 'skateboard', -24.6, -3.6, 0.1, 0.9); this.ramp(-29, -3, -H); this.ramp(-37, -3, H); this.add('scooter', 9.6, -2.6, { ry: 0.4 }); this.add('cone', 12, -3.4); this.add('cone', 14, -3.6); this.add('parcel', -9.4, -2.4); this.add('newspaper', 34, -2.4); this.add('bin', -15.2, -12.3); this.add('bin', 9, -12.4); this.add('bananaPeel', 17, -3); this.add('bananaPeel', -31, -12.4); this.add('sock', 30, -2.8); this.add('lopata', 24, -2.4, { owner: 'zbyszek' }); this.add('gnome', 30.8, -2); this.add('sniezka', 10.8, -2.6); this.add('sniezka', 11.1, -2.4); for (const x of [-52, 12, 27, 44]) { s.put('zaspa', x, -2.1, 0, 0.8, undefined, false); }
    // Two houses on the far left.
    this.fence(-65, -1.2, -50.4, -1.2); this.fence(-50.4, -1.2, -50.4, 12.6); this.fence(-65, 12.6, -50.4, 12.6); s.put('dom_a', -58, 5.6); this.tree('swierk_a', -52.4, 1.6, 0.8); this.tree('brzoza', -52.4, 10.6, 0.8);
  }
  // ---------------------------------------------------------------- shop, stalls and the ice rink
  private square() {
    const s = this.scenery; s.put('sklep', -36, 4.4, 0, 1, 0, false); solid(-36, 1.9, 4.4, 7.1, 3.8, 5.1); this.crate(-39.6, 8.1, 0.1, 'orange', 6, 'grazyna'); this.crate(-38.6, 8.1, -0.1, 'apple', 6, 'grazyna'); this.crate(-37.6, 8.2, 0.05, 'banana', 4, 'grazyna'); this.add('trolley', -32, 8.4, { ry: 0.3 }); this.add('trolley', -31.2, 8.2, { ry: 0.2 }); this.add('menuboard', -33.6, 8.4, { ry: 0.2, owner: 'grazyna' }); this.crate(-41.4, 5.6, 0.4, 'fizz', 4); this.add('box', -40.6, 3.4); this.boxes(-41.8, 1.4, 3, H);
    const stall = (c: string, x: number, z: number, owner: string, front: PropId[], back: PropId[]) => { s.put('stall_' + c, x, z, 0, 1, 0, false); solid(x, 0.41, z, 3.45, 0.82, 1.1); for (const [a, b] of [[-1.72, -0.66], [1.72, -0.66], [-1.72, 0.5], [1.72, 0.5]]) solidCyl(x + a, 1.2, z + b, 0.05, 2.4); this.row(front, x, z + 0.3, 0.84, owner, 2.9); this.row(back, x, z - 0.22, 0.84, owner, 2.8); };
    stall('red', -30.4, 12.4, 'halina', ['paczek', 'paczek', 'pierogi', 'paczek', 'paczek'], ['cup', 'cup', 'cake', 'cup', 'teapot']); stall('green', -36, 12.4, 'halina', ['ornament', 'candle', 'snowglobe', 'ornament', 'lalka'], ['santahat', 'wreath', 'antlers', 'ciuchcia', 'star']);
    s.put('xmastree', -26.4, 11.6, 0, 0.8); for (let i = 0; i < 3; i++) this.add('ornament', -27.6 + i, 13.6); for (const [i, k] of (['igloo_green', 'igloo_yellow', 'igloo_blue'] as const).entries()) s.put(k, -43.4, 5.2 + i * 1.7, H, 1, 0);
    this.garland([[-42, 14.2], [-33.2, 14.4], [-24.6, 14.2]]); this.garland([[-24, 0], [-24, 7], [-24.6, 14.2]]);
    // Ice: goals, pucks, sticks and a rim of snow with gaps to walk through.
    const R = RINK; for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; if (Math.abs(Math.cos(a)) < 0.2 || Math.abs(Math.sin(a)) < 0.13 && Math.cos(a) > 0) continue; const x = R.x + Math.cos(a) * (R.rx + 0.7), z = R.z + Math.sin(a) * (R.rz + 0.7), ry = Math.atan2(R.rx * Math.sin(a), R.rz * Math.cos(a)) + H; s.put('zaspa', x, z, ry, 0.72, 0, false); solid(x, 0.16, z, 2.6, 0.32, 0.6, ry); }
    for (const g of GOALS.slice(2)) this.goalAt(g.x, g.z, g.dir, 0.5); this.add('krazek', R.x, R.z); this.add('krazek', R.x + 1, R.z + 2); for (const [x, z] of [[-47, 25], [-45, 29], [-49, 28]]) this.add('stick', x, z, { ry: x }); this.bench(-44, 17.8, 0); this.bench(-48, 17.8, 0); this.bench(-46, 36.4, PI); this.pair('jabluszko', 'jabluszko', -41, 18.2, 0.2, 0.9); this.tune('boombox', -46, 17.9, 'disco', { ry: 0 }); this.garland([[-56, 17.2], [-46, 16.8], [-36, 17.2]]); this.garland([[-56, 36.8], [-46, 37.4], [-36, 36.8]]); s.put('balwan', -33.4, 30, -0.5, 0.9); solidCyl(-33.4, 0.8, 30, 0.45, 1.6); s.put('igloo', -31.4, 22, -0.8, 0.9); solidCyl(-31.4, 0.7, 22, 1.2, 1.4);
    for (const [x, z, id] of [[-23.4, 19, 'brzoza'], [-23.6, 40.6, 'swierk_a'], [-34, 42.2, 'swierk_c'], [-42, 42.6, 'swierk_a'], [-52, 42.4, 'swierk_c'], [-63.6, 41, 'swierk_a'], [-63.8, 26, 'brzoza'], [-63.6, 16, 'swierk_c'], [-46.6, 11.4, 'swierk_b'], [-46.4, 2, 'swierk_a']] as const) this.tree(id, x, z);
  }
  /** A goal whose mouth lets the ball in when it travels towards `dir`. */
  private goalAt(x: number, z: number, dir: 1 | -1, k = 1) {
    this.scenery.put('bramka', x, z, dir > 0 ? 0 : PI, k, 0, false); const w = 6.1 * k, d = 1.5 * k, h = 2.4 * k; solid(x + dir * d, h / 2, z, 0.1, h, w); for (const q of [1, -1]) solid(x + (dir * d) / 2, h / 2, z + (q * w) / 2, d, h, 0.1); solid(x + (dir * d) / 2, h, z, d, 0.06, w);
  }
  // ---------------------------------------------------------------- the stadium
  private stadium() {
    const s = this.scenery; for (const [a, b] of [[-26, -3.6], [3.6, 23.8], [30.2, 34.8], [49, 52.6]]) this.fence(a, -15.2, b, -15.2, 'siatka'); this.fence(-26, -15.2, -26, -26, 'siatka'); this.fence(-26, -32, -26, -59, 'siatka');
    for (const x of [-14, -7, 0, 24, 31, 38]) { s.put('trybuna', x, -56.2, 0, 1, 0, false); for (let i = 0; i < 4; i++) solid(x, 0.26 * (i + 1), -56.2 - 0.4 - i * 0.8, 6, 0.52 * (i + 1), 0.8); } s.put('tablica_wynikow', 12, -57.6); solid(12, 2.4, -57.6, 4.4, 4.8, 0.5); for (const [x, z, r] of [[-22.6, -55.6, 0.6], [46.8, -55.6, -0.6], [-22.6, -19.4, 2.4], [47.6, -22, -2.4]]) s.put('jupiter', x, z, r);
    const p = new Model(), line = (cx: number, cz: number, w: number, d: number) => p.box(w, 0.02, d, P.white, cx, 0, cz), x0 = -5.4, x1 = 29.4, z0 = -47.5, z1 = -28.5; line(12, z0, x1 - x0, 0.14); line(12, z1, x1 - x0, 0.14); line(x0, -38, 0.14, 19); line(x1, -38, 0.14, 19); line(12, -38, 0.14, 19); for (const [x, q] of [[x0, 1], [x1, -1]]) { line(x + q * 4.4, -38, 0.14, 10); line(x + q * 2.2, -43, 4.4, 0.14); line(x + q * 2.2, -33, 4.4, 0.14); } for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; p.box(0.74, 0.02, 0.14, P.white, 12 + Math.cos(a) * 3, 0, -38 + Math.sin(a) * 3, 0, -a + H, 0); } s.model(p, 0, 0, 0, 0.014);
    for (const g of GOALS.slice(0, 2)) this.goalAt(g.x, g.z, g.dir); this.add('football', 12, -38); this.add('football', 6, -34); this.add('football', 20, -42);
    for (let i = 0; i < 10; i++) this.paint(20, -25.2 + i * 0.5, 0.25, 0.25, i % 2 ? P.white : P.dark), this.paint(20.25, -25.2 + i * 0.5, 0.25, 0.25, i % 2 ? P.dark : P.white);
    s.put('canstand', 14.4, -17.4); for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) this.add('can', 14.4 + (i - (3 - l) / 2) * 0.245, -17.4, { y: 0.82 + l * 0.268 }); for (const x of [12.6, 13.2, 15.8, 16.4]) this.add('sniezka', x, -15.9);
    this.bench(-9, -18.2, 0); this.bench(30.6, -18.4, 0); this.halt(); this.tune('boombox', -11, -18, 'surf', { ry: 0.2 }); this.add('megaphone', 9.6, -18, { owner: 'trener' }); for (const x of [38, 39.2, 40.4]) this.add('valla', x, -44, { ry: H }); for (const [x, z] of [[-13, -30], [-13, -46], [37, -30]]) this.add('cone', x, z); this.add('drum', 24, -54.4); this.add('trumpet', 1.6, -54.4); this.add('scarf', -7, -54.6); this.add('popcorn', 0, -54.6); this.add('popcorn', 31, -54.6); this.add('fizz', 26, -54.5); this.add('beachball', 27, -34); this.add('helmet', 8.6, -21.6); this.add('helmet', 18.4, -21.4); s.put('popcorncart', 20.6, -17.4); this.row(['popcorn', 'candyfloss', 'popcorn'], 22.4, -17.2, 0, 'kasia', 0.9);
    // The sports hall, on the way to the forest.
    s.put('hala', -40, -21); this.bench(-33.6, -14.6, 0); this.boxes(-29.6, -20, 3, 0.2); this.add('volleyball', -36, -13.8); this.hydrant(-31, -14.4);
  }
  // ---------------------------------------------------------------- the forest: a hill for sledging, a campfire and the reindeer
  private forest() {
    const s = this.scenery, r = seeded(77), kinds = ['swierk_a', 'swierk_c', 'swierk_a', 'swierk_b', 'brzoza', 'swierk_c'], put: [number, number][] = [];
    const clear = (x: number, z: number) => { const d = Math.hypot(x - HILL.x, z - HILL.z); return (d < 5 || (d < 16 && (z > HILL.z - 3 || x > HILL.x + 5))) || Math.hypot(x - PICNIC.x, z - PICNIC.z) < 5.6 || Math.hypot(x - SLEIGH.x - 1.4, z - SLEIGH.z) < 5 || Math.hypot(x + 32, z + 44.6) < 3.6 || (x > -32 && z > -37) || (z > -28.4 && x > -52) || (Math.abs(x + 47) < 3.4 && z > -30); };
    for (let i = 0; i < 900 && put.length < 74; i++) { const x = -64 + r() * 36.4, z = -58.4 + r() * 41; if ((z > -28 && x > -52) || clear(x, z) || put.some(([a, b]) => Math.hypot(a - x, b - z) < 2.7)) continue; put.push([x, z]); this.tree(kinds[Math.floor(r() * 6)], x, z, 0.85 + r() * 0.35); }
    for (let i = 0; i < 26; i++) { const x = -63 + r() * 34, z = -57 + r() * 28; if (put.some(([a, b]) => Math.hypot(a - x, b - z) < 1.3) || Math.hypot(x - PICNIC.x, z - PICNIC.z) < 3.6 || Math.hypot(x - HILL.x, z - HILL.z) < 13 || Math.hypot(x - SLEIGH.x - 1.4, z - SLEIGH.z) < 4) continue; s.put(i % 3 ? 'krzak_zima' : i % 2 ? 'rock_b' : 'rock_a', x, z, r() * 6, 0.8 + r() * 0.4); }
    // Sledges at the top and at the bottom.
    this.pair('sanki', 'sanki', HILL.x - 0.4, HILL.z + 0.8, 0, 0.9); this.pair('jabluszko', 'jabluszko', HILL.x + 1.6, HILL.z + 0.4, 0.2, 0.9); this.pair('sanki', 'sanki', -45.6, -28.6, 0.4, 0.9); this.add('jabluszko', -47.6, -28.6); this.bench(HILL.x - 0.4, HILL.z - 2, 0); for (const [x, z] of [[-55.4, -29.8], [-48.6, -27.2]]) { s.put('zaspa', x, z, x); } this.brittle('balwan', -53.6, -27.4, 0.4, 0.6, SNOW, 0.85); this.add('santahat', -52.4, -27.2);
    // Campfire with logs to sit on.
    s.put('ognisko', PICNIC.x, PICNIC.z); solidCyl(PICNIC.x, heightAt(PICNIC.x, PICNIC.z) + 0.25, PICNIC.z, 0.62, 0.5); for (const a of [0.5, 2.1, 3.7, 5.3]) { const x = PICNIC.x + Math.sin(a) * 2.7, z = PICNIC.z + Math.cos(a) * 2.7, y = heightAt(x, z); s.model(new Model().cyl(0.22, 0.24, 1.9, P.woodDark, 0, 0.22, 0, 0, 0, H).cyl(0.17, 0.17, 1.92, P.woodPale, 0, 0.22, 0, 0, 0, H).box(1.7, 0.05, 0.26, SNOW, 0, 0.44), x, z, a, y); solid(x, y + 0.22, z, 1.9, 0.44, 0.4, a); }
    this.add('sausages', -33.6, -31.2); this.add('sausages', -33.2, -31.4, { ry: 0.6 }); this.add('bread', -38.6, -30.6); this.add('stick', -35.4, -30.8); this.add('stick', -37.8, -31, { ry: 1 }); this.add('basket', -32.6, -33.4); this.add('apple', -32.6, -33.4, { y: heightAt(-32.6, -33.4) + 0.2 }); this.add('cheese', -32.2, -32.2); this.add('marbles', -31.6, -34.8); this.tune('boombox', -39.4, -36.6, 'rumba', { ry: 0.7 }); this.garland([[-40, -30.4], [-36, -29.6], [-31.6, -31.4]]);
    // Hay for the deer, and a sleigh that landed in the wrong country.
    s.put('pasnik', -31.6, -45.4, 0.3); s.block('pasnik', -31.6, -45.4, 0.3); this.add('hay', -33.4, -43.8, { ry: 0.5 }); this.add('carrot', -33, -44.8); this.add('apple', -34, -45); s.put('karmnik', -29.6, -39.6);
    const S = SLEIGH, sy = heightAt(S.x, S.z); s.put('sleigh', S.x, S.z, 0, 1, sy, false); solid(S.x, sy + 0.3, S.z, 2.7, 0.34, 1.3); solid(S.x, sy + 0.75, S.z + 0.62, 2.5, 0.6, 0.12); solid(S.x, sy + 0.75, S.z - 0.62, 2.5, 0.6, 0.12); solid(S.x - 1.32, sy + 0.9, S.z, 0.16, 1, 1.3); solid(S.x + 1.34, sy + 0.75, S.z, 0.16, 0.7, 1.3); (['giftBlue', 'giftRed', 'giftPink', 'giftGreen', 'giftRed', 'giftBlue'] as PropId[]).forEach((id, i) => this.add(id, S.x - 0.8 + (i % 3) * 0.8, S.z + (i < 3 ? 0.25 : -0.28), { y: sy + 0.56 })); this.garland([[-46, -50], [-42, -49.4], [-37.6, -50.6]]);
  }
  // ---------------------------------------------------------------- little things everywhere, and nobody walks off the map
  private clutter() {
    for (const [x, z, r, ids] of DROBIAZGI) { const l = ids.split(' ') as PropId[], big = l.length > 4 ? 1.25 : 1; l.forEach((id, i) => { const a = i * (l.length > 2 ? (PI * 2) / l.length : PI) + x * 1.3 + z, k = r * big * (0.75 + (i % 3) * 0.16); this.add(id, x + Math.sin(a) * k, z + Math.cos(a) * k, { ry: a * 1.7 }); }); }
    for (const [x, z, on, who] of STOLIKI) this.table(x, z, who, [H, -H], on);
  }
  private border() {
    const s = this.scenery, r = seeded(12); solid(-65.2, 5, -8, 0.4, 14, 110); solid(53, 5, -8, 0.4, 14, 110); solid(-6, 5, -59.7, 122, 14, 0.4); solid(-6, 5, 44.3, 122, 14, 0.4);
    const row = (x: number, z: number, i: number) => s.put(['swierk_a', 'swierk_c', 'brzoza', 'swierk_a', 'swierk_c'][i % 5], x, z, i, 0.95 + r() * 0.3, undefined, false);
    let i = 0; for (let x = -66; x < 56; x += 3.6) { row(x + r(), -61.6 - r() * 1.4, i++); if (i % 2 && (x < 0 || x > 15)) row(x + r() * 2, 46.4 + r(), i); } for (let z = -58; z < 46; z += 3.8) { if (z > -14.5 && z < -1.5) continue; row(-67.2 - r(), z + r(), i++); if (z > -21.5 && z < -14.5) i++; else row(55 + r(), z + r(), i++); }
  }
}
