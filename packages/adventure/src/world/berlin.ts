import * as THREE from 'three';
import { seeThrough } from '../core/look';
import { Model, P, seeded } from '../core/model';
import { G, RAPIER, mound, solid, solidCyl, world } from '../core/physics';
import { part } from './assets';
import { BERLIN_DROBIAZGI, BERLIN_STOLIKI } from './berlin_drobiazgi';
import { BRIDGE, METRO, METRO_STATIONS, SPREE, UBAHN_LOOP, inMetro } from './berlin_ziemia';
import { PICNIC, PIANO, STATUE, TRAMPOLINE, TREE, Village } from './map';
import type { Prop, PropId } from './props';
import { FOUNTAIN, heightAt } from './terrain';

const PI = Math.PI, H = PI / 2;
export const TOWER = { x: 44, z: -44 };
export const STAGE = { x: -46, z: 16.0 };
export const PFAND = { x: -17.6, z: -9.6 };
export const AMPEL = { x: 1.6, z: 1.6 };
export const MURAL_X = [18.8, 28.4, 38.0, 47.6];
export const MURAL_Z = 14.5;
export const UBAHN = { x: -9, z: 7.0 };

function makePlaque(text: string, bg: number, fg: string, w = 512, h = 96): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const k = c.getContext('2d')!;
  k.fillStyle = '#' + bg.toString(16).padStart(6, '0'); k.fillRect(0, 0, w, h);
  k.strokeStyle = '#f7f1e4'; k.lineWidth = 8; k.strokeRect(8, 8, w - 16, h - 16);
  k.fillStyle = fg; k.font = '800 50px "Baloo 2", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
  k.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeRouteMap(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const k = c.getContext('2d')!;
  k.fillStyle = '#f7f3ea'; k.fillRect(0, 0, 512, 160);
  k.strokeStyle = '#2559a6'; k.lineWidth = 10; k.strokeRect(6, 6, 500, 148);
  k.fillStyle = '#2559a6'; k.fillRect(14, 14, 130, 42);
  k.fillStyle = '#ffffff'; k.font = '800 28px "Baloo 2", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
  k.fillText('U-BAHN', 79, 36);
  k.strokeStyle = '#f2c12e'; k.lineWidth = 14; k.lineCap = 'round';
  k.beginPath(); k.moveTo(64, 108); k.lineTo(448, 108); k.stroke();
  for (const [x, label, col] of [[96, 'U MAUERPARK', '#2d8a84'], [256, 'U MITTE', '#e6b422'], [416, 'U ALEX', '#4b9963']] as const) {
    k.fillStyle = col; k.beginPath(); k.arc(x, 108, 16, 0, PI * 2); k.fill();
    k.fillStyle = '#ffffff'; k.beginPath(); k.arc(x, 108, 7, 0, PI * 2); k.fill();
    k.fillStyle = '#33303a'; k.font = '800 18px "Baloo 2", sans-serif';
    k.fillText(label, x, 76);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Late-summer golden-hour Berlin: Brandenburg Gate, Tiergarten & Biergarten, Alexanderplatz & TV Tower,
 *  Kiez street (Späti, Pfand, Currywurst, Altglas, Ampelmännchen crossing), underground twin-track U-Bahn metro,
 *  Mauerpark (karaoke, bouncy castle, Flohmarkt), Spree (swan boats, jetties, Strandbar) & East Side Gallery. */
export class BerlinVillage extends Village {
  metroGlass: THREE.MeshBasicMaterial[] = [];
  metroPortals: THREE.Object3D[] = [];
  metroGone: { value: number } | null = null;

  private surfY(x: number, z: number) { return inMetro(x, z) ? 0 : heightAt(x, z); }
  override add(id: PropId, x: number, z: number, o: { y?: number; ry?: number; owner?: string; pin?: boolean; temp?: boolean } = {}): Prop {
    return super.add(id, x, z, o.y === undefined && inMetro(x, z) ? { ...o, y: 0 } : o);
  }
  private slope(a: [number, number, number], b: [number, number, number], w: number, friction = 0.8) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(D.y / l), Math.atan2(D.x, D.z), 0, 'YXZ'));
    const m = A.addScaledVector(D, 0.5).add(new THREE.Vector3(0, -0.12, 0).applyQuaternion(q));
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(w / 2, 0.12, l / 2 + 0.06)
        .setTranslation(m.x, m.y, m.z).setRotation(q)
        .setFriction(friction).setCollisionGroups(G.world)
    );
  }

  override build() {
    this.gate();
    this.tiergarten();
    this.alex();
    this.kiez();
    this.metro();
    this.mauerpark();
    this.spreeAndWall();
    this.clutter();
    this.border();
    this.twinkle = this.scenery.finish();
  }

  private linden(x: number, z: number, s = 1) {
    this.scenery.put('linden', x, z, x * 1.3 + z, s, this.surfY(x, z) - 0.16 * s);
  }
  private garland(pts: [number, number][], h = 3.4) {
    pts.forEach(([x, z]) => {
      const y = this.surfY(x, z);
      this.scenery.model(new Model().cyl(0.05, 0.07, h + 0.1, P.woodDark, 0, h / 2), x, z, 0, y);
      solidCyl(x, y + h / 2, z, 0.08, h);
    });
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      this.scenery.lights([a[0], this.surfY(...a) + h, a[1]], [b[0], this.surfY(...b) + h, b[1]], 0.5);
    }
  }

  // ---------------------------------------------------------------- Brandenburg Gate & Pariser Platz
  private gate() {
    const s = this.scenery, gx = -2, gz = -46;
    s.put('brandenburger_tor', gx, gz, 0, 1, 0, false);
    // Walkable archways: solid colliders only on the 2 wing pavilions and 6 column pairs.
    for (const side of [-1, 1]) solid(gx + side * 8.2, 2.7, gz, 2.6, 5.4, 5.2);
    for (const cx of [-6.2, -3.7, -1.35, 1.35, 3.7, 6.2]) {
      for (const cz of [-1.75, 1.75]) solidCyl(gx + cx, 3, gz + cz, 0.48, 6);
    }
    // Pariser Platz framing & benches
    for (const x of [-18, -11, 7, 13]) { s.put('planter', x, -36); this.lamps([x, -30]); }
    this.bench(-14, -27.6, 0); this.bench(10, -27.6, 0);
    this.bench(-14, -39, PI); this.bench(10, -39, PI);
    // Walkable fountain with real shimmering water + circular rim colliders (supports `soap` foam task!)
    s.put('fountain', FOUNTAIN.x, FOUNTAIN.z, 0, 0.9, 0, false);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2, q = 2.05;
      solid(FOUNTAIN.x + Math.sin(a) * q, 0.32, FOUNTAIN.z + Math.cos(a) * q, 1.05, 0.65, 0.34, a);
    }
    solidCyl(FOUNTAIN.x, 0.9, FOUNTAIN.z, 0.32, 1.8);
    this.add('soap', -11.0, -23.4);
    // Rainbow walk-on street piano!
    this.keyboard();
    // Pariser Platz souvenir stall, cotton candy cart, café shade sails, bike racks & flower beds
    s.put('stall_pink', 11, -34, 0, 1, 0, false);
    solid(11, 0.45, -34, 3.45, 0.9, 1.1);
    this.row(['teddy', 'crown', 'sunglasses', 'balloon', 'candyfloss'], 11, -33.7, 0.92, 'linh', 2.8);
    s.put('cottoncandycart', -18.5, -33, 0.25);
    this.row(['candyfloss', 'popcorn', 'candyfloss'], -17.4, -32.2, 0, 'rosa', 0.8);
    s.put('sails', -17, -27, 0.2, 0.95);
    s.put('sails', 9.2, -26, -0.25, 0.95);
    s.put('bikerack', -6.8, -37.2, 0);
    s.put('bikerack', 3.4, -37.2, 0);
    for (const [x, z] of [[-19.5, -28], [-19.5, -26], [13.2, -28], [13.2, -26]] as const) s.put('hedge', x, z, H);
    for (const [x, z] of [[-16.4, -22], [-10.4, -25.2], [7.8, -22.2], [-4.5, -23.8], [5.8, -33.2]] as const) s.put('flowers', x, z, x);
    this.garland([[-18, -30], [-11, -30], [7, -30], [13, -30]], 3.3);
    s.put('litfasssaeule', -21, -21);
    s.put('litfasssaeule', 12, -21);
    this.add('balloon', -6, -34); this.add('balloon', 3, -33);
    this.add('guitar', -9, -24, { ry: 0.4 });
    this.add('pfandflasche', -15, -26); this.add('pfandflasche', 11, -31.8);
    this.add('brezel', -13.6, -26.4);
    this.linden(-20, -44, 1.15); this.linden(14, -44, 1.15);
    this.linden(-20, -32, 1.0); this.linden(14, -32, 1.0);
  }

  // ---------------------------------------------------------------- Tiergarten park & Biergarten (NW)
  private tiergarten() {
    const s = this.scenery;
    const tr = seeded(42), placed: [number, number][] = [];
    const altbauXs = [-54, -36, 22, 36, 52];
    const inAltbau = (x: number, z: number) => z < -52.5 && altbauXs.some(ax => Math.abs(x - ax) < 6.4);
    const clearPark = (x: number, z: number) =>
      inAltbau(x, z) ||
      (x > -47 && x < -24 && z > -51 && z < -37) ||
      (x > -60 && x < -44 && z > -24 && z < -14) ||
      Math.hypot(x - PICNIC.x, z - PICNIC.z) < 5.5 ||
      Math.hypot(x + 48, z + 24) < 4.5 ||
      Math.hypot(x + 34, z + 26) < 4.5;
    for (let i = 0; i < 650 && placed.length < 40; i++) {
      const x = -62 + tr() * 36, z = -58 + tr() * 42;
      if (clearPark(x, z) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 3.4)) continue;
      placed.push([x, z]);
      this.linden(x, z, 0.85 + tr() * 0.4);
    }
    for (let i = 0; i < 24; i++) {
      const x = -62 + tr() * 34, z = -57 + tr() * 40;
      if (clearPark(x, z) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 1.5)) continue;
      s.put(i % 3 === 0 ? 'bush_pink' : i % 2 === 0 ? 'bush_green' : 'rock_a', x, z, tr() * 6.28, 0.85 + tr() * 0.35);
    }
    for (const [x, z] of [[-52, -31], [-46, -37], [-34, -34], [-58, -36], [-32, -23], [-44, -27]] as const) s.put('flowers', x, z, x);
    for (const [x, z] of [[-56, -42], [-49, -49], [-39, -29], [-29, -39]] as const) s.put('grass', x, z, z);
    // Cozy Café am Neuen See Biergarten pavilion + tables + piñata!
    const bx = -54, bz = -17.5, by = heightAt(bx, bz);
    s.put('bar', bx, bz, 0, 1, by, false);
    solid(bx, by + 0.55, bz, 6.5, 1.1, 0.86);
    solid(bx, by + 1.5, bz - 1.72, 6.6, 3, 0.16);
    for (const q of [-3.15, 3.15]) for (const k of [0.3, -1.6]) solidCyl(bx + q, by + 1.5, bz + k, 0.09, 3);
    (['cana', 'brezel', 'currywurst', 'jarra', 'fizz', 'cup'] as PropId[]).forEach((id, i) =>
      this.add(id, bx - 2.2 + i * 0.85, bz + (i % 2 ? 0.12 : -0.08), { y: by + 1.11 })
    );
    for (const [tx, tz, ry] of [[-55.8, -21.8, 0.08], [-48.2, -21.2, -0.06]] as const) {
      const ty = heightAt(tx, tz);
      s.put('beertable', tx, tz, ry, 1, ty, false);
      solid(tx, ty + 0.38, tz, 2.5, 0.76, 0.84, ry);
      for (const q of [1, -1]) solid(tx + Math.sin(ry) * q * 0.76, ty + 0.22, tz + Math.cos(ry) * q * 0.76, 2.5, 0.45, 0.3, ry);
      this.add('brezel', tx - 0.5, tz, { y: ty + 0.78 });
      this.add('currywurst', tx + 0.4, tz, { y: ty + 0.78 });
    }
    for (const [tx, tz] of [[-49.5, -16.2], [-45.6, -15.8]] as const) {
      const ty = heightAt(tx, tz);
      s.put('barreltable', tx, tz, tx, 1, ty, false);
      solidCyl(tx, ty + 0.49, tz, 0.44, 0.98);
      this.add('fizz', tx, tz, { y: ty + 1 });
    }
    s.put('bunting', -52, -16.4, 0, 1, by + 3.2, false);
    this.garland([[-57.2, -16.4], [-51.5, -16.4], [-42.5, -16.4]], 3.6);
    this.pinata(-47, -16.4, 3.6);
    this.add('stick', -46.2, -17.0, { ry: 0.6 });
    // Spring horse in Tiergarten playground
    { const h = part('springhorse'); h.position.set(-40, 0, -21.8); h.rotation.y = 0.5; this.scene.add(h); solidCyl(-40, 0.3, -21.8, 0.3, 0.6); this.horses.push(h); }
    this.bench(-36, -19.5, 0); this.bench(-54, -32, 1.57); this.bench(-28, -32, -1.57);
    this.tune('radio', -40.2, -31.8, 'surf', { ry: 0.5 });
    // Full football pitch markings + properly oriented goal opening WEST (-x)!
    const pitch = new Model(), ln = (cx: number, cz: number, w: number, d: number) => pitch.box(w, 0.02, d, P.white, cx, 0, cz);
    ln(-36, -38, 16, 0.14); ln(-36, -50, 16, 0.14); ln(-44, -44, 0.14, 12); ln(-28, -44, 0.14, 12);
    ln(-36, -44, 0.14, 12); ln(-32.2, -44, 0.14, 6.4); ln(-30.1, -47.2, 4.2, 0.14); ln(-30.1, -40.8, 4.2, 0.14);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; pitch.box(0.56, 0.02, 0.14, P.white, -36 + Math.cos(a) * 1.55, 0, -44 + Math.sin(a) * 1.55, 0, -a + H, 0); }
    s.model(pitch, 0, 0, 0, 0.014);
    s.put('goal', -28.5 + 0.55, -44, 0, 1, 0, false);
    solid(-28.5 + 1.12, 1, -44, 0.1, 2, 5);
    solid(-28.5 + 0.55, 1, -44 + 2.5, 1.1, 2, 0.1);
    solid(-28.5 + 0.55, 1, -44 - 2.5, 1.1, 2, 0.1);
    this.add('football', -37, -44); this.add('football', -34, -41);
    // Picnic blanket at PICNIC
    s.model(new Model().box(3.4, 0.03, 2.8, 0xd64a40).box(2.8, 0.034, 2.2, 0xf7f1e4).box(2.0, 0.038, 1.4, 0x35b5ab), PICNIC.x, PICNIC.z, 0.15, 0.01);
    this.add('basket', PICNIC.x + 0.4, PICNIC.z - 0.3, { owner: 'greta' });
    this.add('brezel', PICNIC.x - 0.6, PICNIC.z + 0.4);
    this.add('apple', PICNIC.x - 0.1, PICNIC.z + 0.5);
    this.add('juice', PICNIC.x + 0.7, PICNIC.z + 0.3);
    this.add('pfandflasche', PICNIC.x + 1.2, PICNIC.z + 0.7);
    // Grounded playground pieces (y = 0)
    this.seesawAt(-48, -24, 0);
    this.roundaboutAt(-34, -26, 0);
    this.add('kite', -50, -34); this.add('frisbee', -44, -28);
    this.add('bici_a', -28, -20, { ry: 0.8 }); this.add('bici_b', -30, -19.5, { ry: 0.6 });
    this.add('skateboard', -32, -21, { ry: 0.3 });
    this.add('pfandflasche', -42, -22); this.add('pfandflasche', -53, -38);
    this.lamps([-26, -34], [-40, -16]);
  }

  // ---------------------------------------------------------------- Alexanderplatz & TV Tower (NE)
  private alex() {
    const s = this.scenery;
    s.put('fernsehturm', TOWER.x, TOWER.z, 0, 1, 0, false);
    solidCyl(TOWER.x, 4, TOWER.z, 4.1, 8);
    // Colourful bouncy ball pit at the south-west foot of the tower (landing for the spiral slide)
    const px = TOWER.x - 5.4, pz = TOWER.z + 3.2;
    s.model(new Model()
      .box(3.8, 0.52, 0.24, 0x35b5ab, 0, 0.26, 1.7)
      .box(3.8, 0.52, 0.24, 0xec5ea6, 0, 0.26, -1.7)
      .box(0.24, 0.52, 3.6, 0xf2c12e, 1.8, 0.26, 0)
      .box(0.24, 0.52, 3.6, 0x3f7fb8, -1.8, 0.26, 0)
      .box(3.5, 0.16, 3.2, 0xffe8b0, 0, 0.08, 0), px, pz, 0, 0);
    const cols = [0xd64a40, 0xf2c12e, 0x35b5ab, 0xec5ea6, 0x3f7fb8, 0x6fe08a];
    for (let i = 0; i < 24; i++) {
      const bx = px - 1.3 + (i % 6) * 0.52, bz = pz - 1.05 + Math.floor(i / 6) * 0.68;
      s.model(new Model().ball(0.22, cols[i % cols.length], 0, 0.24, 0), bx, bz, 0, 0);
    }
    this.bouncy.push({ x: px, z: pz, w: 1.75, d: 1.55, y: 0.26 });
    for (const [dx, dz, id] of [[-0.9, -0.5, 'beachball'], [0.8, 0.6, 'volleyball'], [0, 0.3, 'football'], [-0.3, -0.7, 'balloon'], [0.9, -0.6, 'duck'], [-1.1, 0.7, 'teddy']] as const) {
      this.add(id, px + dx, pz + dz, { y: 0.5 });
    }
    // Food truck (churrovan), bakery & souvenir stalls on north Alexanderplatz
    s.put('churrovan', 19, -46, 0, 1, 0, false);
    solid(19, 1.2, -46.2, 4.0, 2.4, 2.0);
    solid(19, 0.6, -45.2, 3.2, 1.1, 0.5);
    this.row(['churros', 'churros', 'cup', 'brezel', 'cup'], 19, -45.0, 1.04, 'emil', 2.2);
    for (const [tx, tz] of [[18.5, -42.5], [22.8, -42.5]] as const) {
      s.put('beertable', tx, tz, 0, 1, 0, false);
      solid(tx, 0.38, tz, 2.5, 0.76, 0.84);
      this.add('currywurst', tx - 0.5, tz, { y: 0.78 });
      this.add('fizz', tx + 0.5, tz, { y: 0.78 });
    }
    s.put('stall_yellow', 28, -49, 0, 1, 0, false);
    solid(28, 0.45, -49, 3.45, 0.9, 1.1);
    this.row(['brezel', 'cupcake', 'cake', 'lollipop', 'popcorn'], 28, -48.7, 0.92, 'emil', 2.8);
    s.put('stall_teal', 35, -49, 0, 1, 0, false);
    solid(35, 0.45, -49, 3.45, 0.9, 1.1);
    this.row(['crown', 'wizard', 'camera', 'sunglasses', 'robot'], 35, -48.7, 0.92, 'finn', 2.8);
    this.garland([[19, -43.5], [28, -47], [35, -47]], 3.3);
    // Berlin Skate Corner (NE): facing ramps, cones, skateboards & boombox!
    this.ramp(52, -42, H);
    this.ramp(58, -42, -H);
    this.pair('skateboard', 'scooter', 54.4, -39.4, 0.4, 1.2);
    this.add('cone', 54.6, -42.8); this.add('cone', 55.6, -41.4);
    this.tune('boombox', 55, -39.2, 'ska', { ry: -0.2 });
    // World Clock & Berliner Bär statue (for the `king` hat task!)
    s.put('weltzeituhr', 26, -30);
    s.put('berliner_baer', STATUE.x, STATUE.z, -0.2);
    // Basketball hoop & playground balls
    s.put('hoop', 54, -24, -H, 1, 0, false);
    solidCyl(54, 1.3, -24, 0.12, 2.6);
    this.add('volleyball', 51, -24); this.add('football', 49, -22);
    // Greenery, benches & street colour
    for (const [x, z] of [[21, -21], [34, -20], [46, -21], [57, -20]] as const) s.put('planter', x, z);
    for (const [x, z] of [[24, -35], [38, -32], [50, -30], [56, -46], [42, -37]] as const) s.put('flowers', x, z, x);
    for (const [x, z] of [[61, -36], [61, -38], [61, -40]] as const) s.put('hedge', x, z, H);
    this.bench(24, -22, 0); this.bench(38, -22, 0); this.bench(50, -34, PI);
    s.put('popcorncart', 22, -39, 0.3);
    this.add('popcorn', 23.2, -38.4);
    this.add('pfandflasche', 28, -26); this.add('pfandflasche', 36, -30); this.add('pfandflasche', 52, -28);
    this.add('currywurst', 35, -24); this.add('brezel', 25, -24);
    this.add('crown', 28.5, -20.5); this.add('wizard', 35.5, -20.5);
    this.add('camera', 26.8, -26.4);
    this.lamps([20, -24], [34, -36], [52, -36], [42, -20]);
    this.linden(58, -50, 1.1); this.linden(58, -32, 1.0);
  }

  // ---------------------------------------------------------------- Kiez street (east-west centre)
  private kiez() {
    const s = this.scenery;
    // Tall Altbau skyline along the far north edge with exact core colliders (no awning invisible walls!)
    const skyline: ['altbau_a' | 'altbau_b' | 'altbau_c', number][] = [
      ['altbau_a', -54], ['altbau_b', -36], ['altbau_c', 22], ['altbau_a', 36], ['altbau_b', 52]
    ];
    for (const [id, x] of skyline) {
      s.put(id, x, -57, 0, 1, 0, false);
      solid(x, 4.5, -57.37, 11.0, 9.0, 6.8);
    }
    // Charming low brick stoop doorways on the Kiez street for the 3 `ring` doorbells
    for (const [x, who] of [[-54, 'schmidt'], [-29, 'krause'], [22, 'schmidt']] as const) {
      s.model(new Model()
        .box(2.8, 3.0, 1.2, 0xe8dfd0, 0, 1.5, 0)
        .box(3.1, 0.28, 1.5, 0xb87654, 0, 3.05, 0.08)
        .box(1.3, 2.15, 0.14, 0x42707a, 0, 1.08, 0.62)
        .box(0.22, 0.34, 0.09, 0xf2c12e, 0.92, 1.2, 0.66), x, -11.2, 0, 0);
      solid(x, 1.5, -11.2, 2.8, 3.0, 1.2);
      this.doors.push({ x, z: -10.1, y: 1.2, who });
    }
    // Altglascontainer bottle recycling igloos (accepts bottles like Nerja/Piła!)
    for (const [k, x] of [['igloo_green', 46], ['igloo_yellow', 47.8], ['igloo_blue', 49.6]] as const) {
      s.put(k, x, -10.2, 0, 1, 0);
    }
    // Street greenery, planters & bike racks
    for (const x of [-48, -14, 15.5, 29, 43, 52]) s.put('planter', x, -11.2);
    s.put('bikerack', -34, -10.8);
    s.put('bikerack', 34.5, -10.8);
    this.bench(28, -9.2, 0); this.bench(42, -9.2, 0);
    // Corner Späti (-22, -11) — exact ground-wall + crate-bench colliders so kids walk under the awning!
    s.put('spati_kiosk', -22, -11, 0, 1, 0, false);
    solid(-22, 1.6, -11.47, 6.4, 3.2, 4.4);
    solid(-23.62, 0.38, -8.85, 2.5, 0.76, 0.56);
    s.put('pfand_automat', PFAND.x, PFAND.z, 0, 1, 0, true);
    // Currywurst Imbiss (8, -10) — exact ground-wall + front-counter colliders so kids walk under the awning!
    s.put('imbiss', 8, -10, 0, 1, 0, false);
    solid(8, 1.45, -10.36, 5.2, 2.9, 3.6);
    solid(7.8, 0.52, -8.35, 3.9, 1.04, 0.56);
    this.add('menuboard', 11.4, -7.4, { ry: -0.2 });
    this.table(4.2, -7.2, 'kalle', [0, PI], ['currywurst', 'brezel']);
    this.table(12.2, -6.2, 'kalle', [0, PI], ['currywurst', 'juice']);
    // Loose Pfand bottles, snacks & classic Berlin props on the Kiez street
    for (const [x, z] of [[-24, -6.8], [-19.4, -6.8], [-12, -6.6], [2, -6.6], [16, -6.6], [30, -6.8]]) this.add('pfandflasche', x, z);
    this.add('brezel', -20.5, -7.4); this.add('currywurst', 6.5, -6.8);
    this.add('fizz', -23.2, -7.1); this.add('can', -21.2, -7.2); this.add('sock', -16.2, -8.2);
    this.add('bananaPeel', -10, -6.4); this.add('whoopee', 3.4, -6.4);
    this.add('flour', -26, -6.8); this.add('ketchup', 9.2, -7.5); this.add('mustard', 9.8, -7.5);
    this.add('scooter', -14, 1.9, { ry: 0.7 }); this.add('scooter', 6, 1.9, { ry: -0.5 });
    this.add('bici_a', -21, 1.9, { ry: 1.1 });
    // Street furniture: Ampelmännchen crossing post, Litfaßsäulen, postbox, streetlamps (safely clear of road cars & stairwells!)
    s.put('ampel_post', AMPEL.x, AMPEL.z, 0, 1, 0, true);
    s.put('litfasssaeule', -19, 2.2);
    s.put('litfasssaeule', 16, 2.2);
    s.put('postbox', -32.4, -7.2);
    this.bench(-22, 11.4, 0); this.bench(12, 11.4, 0);
    this.bench(-48, 11.4, 0); this.bench(24, 11.4, 0); this.bench(42, 11.4, 0);
    this.lamps([-48, -7.2], [-26, -7.2], [-8, -7.2], [14, -7.2], [35, -7.2], [55, -7.2], [-26, 1.8], [18, 1.8], [44, 1.8]);
    // Painted crossing approach arrows
    this.paint(-2, 2.3, 2.2, 0.25, 0xf2c12e);
    this.paint(-2, -6.4, 2.2, 0.25, 0xf2c12e);
    // Low Kiez yellow U-Bahn stop markers safely south of the metro trench
    s.put('signpost', -20, 11.4, 0);
    s.put('signpost', 18, 11.4, 0);
    // Tin cans game on a proper can stand completely clear of the metro (60, 11)
    s.put('canstand', 60, 11);
    for (let l = 0; l < 4; l++) {
      for (let i = 0; i < 4 - l; i++) {
        this.add('can', 60 + (i - (3 - l) / 2) * 0.245, 11, { y: 0.82 + l * 0.268 });
      }
    }
    this.add('football', 58.6, 12.2); this.add('volleyball', 61.4, 12.2);
    // Bins & hydrants clear of parked cars (parked cars sit at z = -5.8)
    for (const [x, z] of [[-48, -7.8], [-18, -7.6], [18, -7.6], [44, -7.6]] as const) s.put('bin', x, z);
    for (const [x, z] of [[-38, -7.8], [2, -7.2], [36, -7.8]] as const) this.hydrant(x, z);
    this.add('wagon', -18, 12.0, { ry: 0.3 }); this.add('trolley', -20, -7.6, { ry: 0.1 });
    this.add('bici_b', 18, 12.0, { ry: -0.6 }); this.add('skateboard', 10, 12.0, { ry: 0.4 });
    this.tune('radio', -20.8, -10.0, 'charanga', { ry: 0.2 });
  }

  // ---------------------------------------------------------------- Underground U-Bahn Metro (z = 3.4..10.6)
  private metro() {
    const s = this.scenery;
    const F = METRO.floor, PLAT = METRO.plat;

    // 1. Central island platform (x = -46..44, z = 5.5..8.5, top at y = -3.2) + end ramps
    const pm = new Model()
      .box(90, 0.4, 3.0, 0xd8d2c6, -1, PLAT - 0.2, 7.0)
      .box(90, 0.025, 0.22, 0xf2c12e, -1, PLAT + 0.012, 5.64)
      .box(90, 0.025, 0.22, 0xf2c12e, -1, PLAT + 0.012, 8.36);
    for (let x = -45; x <= 43; x += 2) {
      pm.box(0.05, 0.015, 2.4, 0xbab4a8, x, PLAT + 0.008, 7.0);
    }
    s.model(pm, 0, 0, 0, 0);
    solid(-1, PLAT - 0.2, 7.0, 90, 0.4, 3.0);
    this.slope([-46, PLAT, 7.0], [-48.6, F, 7.0], 2.8);
    this.slope([44, PLAT, 7.0], [46.6, F, 7.0], 2.8);

    // 2. North retaining wall with 3 themed Berlin tile stations, concrete arches & fluorescent light strips
    const nw = new Model().box(116, 3.6, 0.28, 0x3b3d48, 0, -1.8, 3.22);
    for (const st of METRO_STATIONS) {
      nw.box(22, 3.1, 0.14, st.color, st.x, -1.95, 3.38);
      nw.box(22, 0.32, 0.18, st.accent, st.x, -0.58, 3.40);
      nw.box(22, 0.26, 0.18, 0x33303a, st.x, -3.45, 3.40);
      // Tile joints
      for (let x = st.x - 10; x <= st.x + 10; x += 2) {
        nw.box(0.05, 2.9, 0.18, st.accent, x, -1.95, 3.39);
      }
      // Station name plaque facing south (+z)
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 1.05),
        new THREE.MeshBasicMaterial({ map: makePlaque(st.name, st.color, '#ffffff') })
      );
      plaque.position.set(st.x, -1.5, 3.52);
      this.scene.add(plaque);
    }
    // Route map panels between stations
    const routeTex = makeRouteMap();
    for (const mx of [-23.5, 11.5]) {
      const rm = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 1.3),
        new THREE.MeshBasicMaterial({ map: routeTex })
      );
      rm.position.set(mx, -1.65, 3.42);
      this.scene.add(rm);
    }
    // Riveted steel arches along north wall & fluorescent light strips
    for (let x = -54; x <= 54; x += 6) {
      nw.box(0.32, 3.6, 0.38, 0x4b515c, x, -1.8, 3.40);
    }
    s.model(nw, 0, 0, 0, 0);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
    for (let x = -48; x <= 48; x += 8) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.14), lightMat);
      bar.position.set(x, -0.78, 3.55);
      this.scene.add(bar);
    }
    solid(0, -1.8, 3.15, 118, 3.6, 0.3);

    // 3. South wall collider + low visual concrete kerb (never blocks the south-facing camera!)
    const sw = new Model().box(116, 0.65, 0.3, 0x525562, 0, F + 0.325, 10.75);
    s.model(sw, 0, 0, 0, 0);
    solid(0, -1.8, 10.85, 118, 3.6, 0.3);

    // 4. East & West turnaround end walls with glowing green/red signal lamps
    const ew = new Model();
    for (const side of [-1, 1]) {
      const ex = side * 57.6;
      ew.box(0.5, 3.6, 8.0, 0x353742, ex, -1.8, 7.0);
      solid(ex, -1.8, 7.0, 0.6, 3.6, 8.0);
      for (const [sz, col] of [[4.45, 0x4be079], [9.55, 0xff4b3e]] as const) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: col }));
        lamp.position.set(ex - side * 0.35, -1.6, sz);
        this.scene.add(lamp);
      }
    }
    s.model(ew, 0, 0, 0, 0);

    // 5. Twin steel rails, sleepers & yellow 3rd-rail safety bar along UBAHN_LOOP
    const curve = new THREE.CatmullRomCurve3(UBAHN_LOOP.map(([x, z]) => new THREE.Vector3(x, F, z)), true, 'catmullrom', 0.35);
    curve.arcLengthDivisions = 400;
    const L = curve.getLength(), n = Math.round(L / 0.95), pt = new THREE.Vector3(), tan = new THREE.Vector3();
    const rm = new Model();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      curve.getPointAt(u, pt); curve.getTangentAt(u, tan);
      const ry = Math.atan2(tan.x, tan.z);
      rm.box(1.9, 0.06, 0.24, 0x6b4b34, pt.x, F + 0.03, pt.z, 0, ry);
      for (const e of [0.62, -0.62]) {
        rm.box(0.09, 0.09, 0.98, 0xb9c1c6, pt.x + Math.cos(ry) * e, F + 0.09, pt.z - Math.sin(ry) * e, 0, ry);
      }
      rm.box(0.14, 0.14, 0.98, 0xf2c12e, pt.x + Math.cos(ry) * 0.92, F + 0.11, pt.z - Math.sin(ry) * 0.92, 0, ry);
    }
    s.model(rm, 0, 0, 0, 0);

    // 6. Platform benches, riveted steel station pillars & underground props
    const bvgBench = (x: number) => {
      s.model(new Model()
        .box(2.0, 0.12, 0.54, 0xf2c12e, 0, 0.44, 0)
        .box(2.0, 0.36, 0.09, 0x2559a6, 0, 0.68, -0.22)
        .box(0.1, 0.44, 0.42, 0x3a3842, -0.85, 0.22, 0)
        .box(0.1, 0.44, 0.42, 0x3a3842, 0.85, 0.22, 0), x, 7.0, 0, PLAT);
    };
    for (const bx of [-41, -35, -18, -11, -5, 14, 22, 29, 34]) {
      bvgBench(bx);
      const pm2 = new Model()
        .box(0.24, 3.0, 0.24, 0x2d7a78, 0, 1.5, 0)
        .box(0.36, 0.18, 0.36, 0x205958, 0, 0.09, 0)
        .box(0.36, 0.18, 0.36, 0x205958, 0, 2.9, 0);
      s.model(pm2, bx + 3.0, 7.0, 0, PLAT);
      solid(bx + 3.0, PLAT + 1.5, 7.0, 0.26, 3.0, 0.26);
    }
    // Props waiting on the underground platform
    this.add('suitcase', -33, 6.6, { y: PLAT + 0.02, ry: 0.4 });
    this.add('newspaper', -28.6, 7.0, { y: PLAT + 0.5 });
    this.add('pfandflasche', -18, 6.5, { y: PLAT + 0.02 });
    this.add('suitcase', 14, 7.5, { y: PLAT + 0.02, ry: -0.3 });
    this.add('brezel', 2.4, 7.0, { y: PLAT + 0.5 });
    this.tune('boombox', -14.2, 6.4, 'disco', { y: PLAT + 0.02, ry: 0.3 });

    // 7. Three walk-down Art-Nouveau U-Bahn staircase entrances (offset cleanly from waiting halls & train stops!)
    for (const st of METRO_STATIONS) {
      const sx = st.stairX;
      const ent = part('ubahn_entrance'); ent.position.set(sx, 0, 7.0); ent.rotation.y = H; this.scene.add(ent); this.metroPortals.push(ent);
      const sgn = part('ubahn_sign'); sgn.position.set(sx + 3.6, 0, 8.6); this.scene.add(sgn); this.metroPortals.push(sgn); solidCyl(sx + 3.6, 1.5, 8.6, 0.16, 3.0);
      // Surface-only guardrails (y = 0..1.3, never extending underground!)
      solid(sx, 0.65, 5.48, 6.3, 1.3, 0.28);
      solid(sx, 0.65, 8.52, 6.3, 1.3, 0.28);
      solid(sx - 3.05, 0.65, 7.0, 0.28, 1.3, 3.2);
      // Smooth walkable staircase slope + 16 tiled steps descending east -> west into the island platform
      this.slope([sx + 3.1, 0, 7.0], [sx - 3.1, PLAT, 7.0], 1.68);
      const sm = new Model();
      for (let i = 0; i < 16; i++) {
        const u = i / 15, x = sx + 2.95 - u * 5.9, y = -u * 3.08;
        sm.box(0.42, 0.2, 1.66, i % 2 ? 0xe8e0d0 : 0xdad0be, x, y - 0.1, 7.0);
        sm.box(0.06, 0.025, 1.66, 0xf2c12e, x + 0.19, y + 0.008, 7.0);
      }
      for (const side of [-1, 1]) {
        const cheek = new Model().box(6.4, 0.36, 0.16, 0x2d7a78, sx, PLAT / 2 - 0.05, 7.0 + side * 0.90, 0, 0, Math.atan2(3.2, 6.2));
        s.model(cheek, 0, 0, 0, 0);
      }
      s.model(sm, 0, 0, 0, 0);
    }

    // 8. Solid boulevard roof colliders over the metro trench (leaving the 3 stairwells open!)
    solid(0, -0.16, 4.275, 118, 0.32, 2.55);
    solid(0, -0.16, 9.725, 118, 0.32, 2.55);
    const spans: [number, number][] = [[-58, -31.6], [-25.4, 2.4], [8.6, 37.4], [43.6, 58]];
    for (const [x0, x1] of spans) solid((x0 + x1) / 2, -0.16, 7.0, x1 - x0, 0.32, 2.9);

    // 9. Visual cutaway boulevard roof with steel-framed glass skylight bays directly above the 3 station halls!
    const skylights: [number, number][] = [[-43, -33], [-15, -3], [22, 35]];
    const cut = (x0: number, x1: number, holes: [number, number][]): [number, number][] => {
      let out: [number, number][] = [[x0, x1]];
      for (const [a, b] of holes) {
        out = out.flatMap(([p, q]) => {
          if (b <= p || a >= q) return [[p, q]];
          const res: [number, number][] = [];
          if (a > p) res.push([p, a]);
          if (b < q) res.push([b, q]);
          return res;
        });
      }
      return out;
    };
    const rmRoof = new Model();
    // Curb lips along z = 3.0 and z = 11.0
    rmRoof.box(116, 0.24, 0.3, 0xd8d2c6, 0, -0.1, 3.15);
    rmRoof.box(116, 0.24, 0.3, 0xd8d2c6, 0, -0.1, 10.85);
    // North & south strips with skylight holes cut cleanly out
    for (const [zA, zB] of [[3.7, 5.2], [8.8, 10.3]] as const) {
      rmRoof.box(116, 0.24, zA - (zA < 6 ? 3.3 : 8.45), 0xc8c2b8, 0, -0.12, (zA + (zA < 6 ? 3.3 : 8.45)) / 2);
      rmRoof.box(116, 0.24, (zB < 6 ? 5.55 : 10.7) - zB, 0xc8c2b8, 0, -0.12, (zB + (zB < 6 ? 5.55 : 10.7)) / 2);
      for (const [a, b] of cut(-58, 58, skylights)) {
        rmRoof.box(b - a, 0.24, zB - zA, 0xc8c2b8, (a + b) / 2, -0.12, (zA + zB) / 2);
      }
      // Steel skylight frame mullions
      for (const [a, b] of skylights) {
        const w = b - a, mid = (a + b) / 2, zMid = (zA + zB) / 2;
        rmRoof.box(w + 0.16, 0.12, 0.1, 0x3a3842, mid, -0.02, zA);
        rmRoof.box(w + 0.16, 0.12, 0.1, 0x3a3842, mid, -0.02, zB);
        rmRoof.box(0.1, 0.12, zB - zA, 0x3a3842, a, -0.02, zMid);
        rmRoof.box(0.1, 0.12, zB - zA, 0x3a3842, b, -0.02, zMid);
        for (let x = a + 3; x < b - 0.5; x += 3) {
          rmRoof.box(0.08, 0.1, zB - zA, 0x4b515c, x, -0.03, zMid);
        }
      }
    }
    for (const [x0, x1] of spans) {
      rmRoof.box(x1 - x0, 0.24, 2.9, 0xd0c9bd, (x0 + x1) / 2, -0.12, 7.0);
    }
    const roofMat = seeThrough();
    const roofMesh = new THREE.Mesh(rmRoof.geo(), roofMat);
    roofMesh.receiveShadow = true;
    roofMesh.matrixAutoUpdate = false;
    this.scene.add(roofMesh);
    this.metroGone = roofMat.gone;
    s.roofs.push({
      inv: new THREE.Matrix4(),
      box: new THREE.Box3(new THREE.Vector3(-59, -5.8, 2.8), new THREE.Vector3(59, -0.45, 11.2)),
      gone: roofMat.gone,
      shade: roofMesh
    });
    // Translucent glass skylight panes (faded cleanly in BerlinPlay when underground)
    for (const [zA, zB] of [[3.7, 5.2], [8.8, 10.3]] as const) {
      for (const [a, b] of skylights) {
        const gMat = new THREE.MeshBasicMaterial({ color: 0x9dd8e6, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(b - a, zB - zA).rotateX(-H), gMat);
        pane.position.set((a + b) / 2, -0.02, (zA + zB) / 2);
        this.scene.add(pane);
        this.metroGlass.push(gMat);
      }
    }
  }

  // ---------------------------------------------------------------- Mauerpark (SW)
  private mauerpark() {
    const s = this.scenery;
    // Walkable karaoke stage (mound so kids walk straight onto it — zero invisible wall!)
    s.put('stage', STAGE.x, STAGE.z, 0, 1.0, 0, false);
    mound(STAGE.x, 0, STAGE.z, 1.9, 1.4, 0.35, 0.35);
    s.put('arcoglobos', STAGE.x, STAGE.z - 2.2, 0, 1, 0, false);
    for (const dx of [-1.7, 1.7]) solidCyl(STAGE.x + dx, 1, STAGE.z - 2.2, 0.22, 2);
    this.garland([[STAGE.x - 4.6, STAGE.z - 2.2], [STAGE.x + 4.6, STAGE.z - 2.2]], 3.6);
    this.tune('boombox', STAGE.x - 2.8, STAGE.z + 2.4, 'disco', { ry: 0.4 });
    // Mic stand right on front edge of the stage deck
    s.model(new Model().cyl(0.24, 0.28, 0.08, 0x33303a, 0, 0.04).cyl(0.03, 0.03, 1.35, 0x848d95, 0, 0.72).ball(0.08, 0xc3c9cd, 0, 1.44, 0.05), STAGE.x + 0.4, STAGE.z + 1.0, 0, 0.35);
    for (const [px, pz] of [[-48.6, 19.6], [-46.2, 20.0], [-43.8, 19.6]] as const) this.add('pouffe', px, pz);
    // Bouncy Castle in east Mauerpark!
    {
      const cx = -14, cz = 17, y = heightAt(cx, cz);
      s.put('hinchable', cx, cz, 0, 1, y, false);
      solid(cx, y + 0.3, cz, 5.4, 0.6, 4.5);
      solid(cx, y + 0.18, cz + 2.62, 4.6, 0.36, 0.44);
      for (const q of [1, -1]) solid(cx + q * 2.8, y + 1.3, cz, 0.4, 2, 4.4);
      solid(cx, y + 1.3, cz - 2.3, 5.4, 2, 0.4);
      for (const q of [1, -1]) for (const k of [1, -1]) solidCyl(cx + q * 2.8, y + 1.3, cz + k * 2.3, 0.45, 2.6);
      this.bouncy.push({ x: cx, z: cz, w: 2.5, d: 2.1, y: y + 0.6 });
    }
    // Grounded playground: swings, slide, trampoline & spring horses!
    this.swingSet(-26, 16, 0);
    this.slideAt(-22, 18.2, 0);
    this.trampolineAt(TRAMPOLINE.x, TRAMPOLINE.z, 0);
    for (const [hx, hz, hr] of [[-29, 19.6, 0.4], [-35, 19.8, -0.5]] as const) {
      const h = part('springhorse'); h.position.set(hx, 0, hz); h.rotation.y = hr; this.scene.add(h); solidCyl(hx, 0.3, hz, 0.3, 0.6); this.horses.push(h);
    }
    this.bench(-53, 14.2, 0); this.bench(-38, 13.8, 0); this.bench(-54, 21.0, PI);
    // Six Sunday Flohmarkt stalls on south bank of Mauerpark + rack + shelfbooth + garland
    const stalls: [string, number, number, PropId[]][] = [
      ['stall_red', -56, 38.6, ['teddy', 'robot', 'dice', 'yoyo']],
      ['stall_blue', -48, 38.6, ['strawhat', 'sunhat', 'sunglasses', 'scarf']],
      ['stall_yellow', -40, 38.6, ['brezel', 'currywurst', 'cupcake', 'lollipop']],
      ['stall_green', -32, 38.6, ['book', 'camera', 'clock', 'vase']],
      ['stall_pink', -24, 38.6, ['popcorn', 'candyfloss', 'apple', 'orange']],
      ['stall_teal', -16, 38.6, ['guitar', 'drum', 'tambourine', 'trumpet']]
    ];
    for (const [id, x, z, goods] of stalls) {
      s.put(id, x, z, 0, 1, 0, false);
      solid(x, 0.45, z, 3.4, 0.9, 1.1);
      this.row(goods, x, z + 0.2, 0.92, 'hilde', 2.8);
    }
    s.put('rack', -59.2, 38.6, 0.3);
    s.put('shelfbooth', -12.6, 38.6, -0.2);
    this.garland([[-56, 37.2], [-40, 37.2], [-24, 37.2], [-16, 37.2]], 3.3);
    // Dominoes row in Mauerpark
    this.stand(Array.from({ length: 16 }, (_, i) => this.add('domino', -55 + i * 0.62, 41.8 + Math.sin(i * 0.5) * 0.12, { ry: H })), 'domino');
    this.add('drumkit', -38, 17.8, { ry: -0.4 });
    this.add('trumpet', -41, 18.6);
    this.add('pfandflasche', -35, 17.6); this.add('pfandflasche', -48, 36.6);
    this.add('balloon', -44, 14.2); this.add('balloon', -36, 14.2);
    this.add('paintRed', -28, 14.5); this.add('paintBlue', -27, 14.8);
    this.linden(-58, 16, 1.1); this.linden(-58, 38, 1.0);
    this.lamps([-52, 22], [-34, 21], [-24, 36], [-44, 36]);
  }

  // ---------------------------------------------------------------- Spree river, Jetties, Oberbaum Bridge, Painted Wall & Strandbar (SE)
  private jetty(x: number, zBank: number, dir: 1 | -1) {
    const s = this.scenery, len = 3.0, w = 2.4, y = -0.16, zMid = zBank + dir * (len / 2);
    const jm = new Model();
    for (let i = 0; i < 6; i++) {
      jm.box(w, 0.1, 0.46, i % 2 ? P.woodPale : 0xc49a6c, x, y - 0.05, zBank + dir * (0.25 + i * 0.5));
    }
    for (const q of [-1, 1]) {
      for (const d of [0.4, 1.6, 2.8]) {
        jm.cyl(0.11, 0.12, 1.9, P.woodDark, x + q * (w / 2 - 0.06), y - 0.72, zBank + dir * d);
        jm.cyl(0.13, 0.13, 0.09, P.white, x + q * (w / 2 - 0.06), y + 0.24, zBank + dir * d);
      }
    }
    s.model(jm, 0, 0, 0, 0);
    solid(x, y - 0.12, zMid, w, 0.24, len);
    this.slope([x, 0, zBank - dir * 0.5], [x, y, zBank + dir * 0.4], w);
  }

  private spreeAndWall() {
    const s = this.scenery;
    // Four whitewashed wall panels facing south (live 512x160 paintable canvases overlaid in BerlinPlay!)
    for (const x of MURAL_X) s.put('mauer_panel', x, MURAL_Z, 0, 1, 0, true);
    // East Side Gallery artist easels
    s.put('easel', 15, 17.5, -0.3, 1, 0);
    s.put('easel', 51, 17.5, 0.3, 1, 0);
    // Paint supplies right in front of the wall!
    for (const [x, id] of [[17, 'paintRed'], [21, 'paintBlue'], [27, 'paintYellow'], [33, 'paintRed'], [41, 'paintBlue'], [46, 'paintYellow'], [19.4, 'brush'], [29.4, 'brush'], [39.4, 'brush'], [49.4, 'brush']] as const) {
      this.add(id, x, 17.8);
    }
    this.add('cremosa', 24.5, 18.2); this.add('cremosa', 36.2, 18.2);
    this.add('pfandflasche', 15, 19.5); this.add('pfandflasche', 44, 19.2);
    // Iconic red-brick Oberbaumbrücke spanning the Spree at x = -2
    s.put('oberbaum_bridge', BRIDGE.x, (SPREE.z0 + SPREE.z1) / 2, 0, 1, 0, false);
    const deck = 0.62, midZ = (SPREE.z0 + SPREE.z1) / 2;
    solid(BRIDGE.x, deck - 0.36, midZ, 7.4, 0.72, 13.0);
    for (const side of [-1, 1]) {
      const a = side * 0.24;
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(3.7, 0.1, 1.35)
          .setTranslation(BRIDGE.x, deck / 2 - 0.1, midZ + side * 7.6)
          .setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) })
          .setFriction(0.9).setCollisionGroups(G.world)
      );
      solid(BRIDGE.x + side * 3.5, deck + 0.5, midZ, 0.48, 1.0, 12.8);
    }
    // Bridge night light pools without extra dummy poles hidden inside the brick turrets
    for (const dx of [-3.3, 3.3]) for (const dz of [-4.2, 4.2]) {
      s.lamps.push({ x: BRIDGE.x + dx, y: deck + 3.4, z: midZ + dz, floor: deck, r: 4.5 });
    }
    // Three wooden boat jetties (swan boats spawn right next to them as 2-seater rides in BerlinPlay!)
    this.jetty(12, 22.8, 1);
    this.jetty(26, 35.4, -1);
    this.jetty(-14, 22.8, 1);
    // River reeds along the Spree banks
    for (const [rx, rz] of [[-48, 23.2], [-34, 23.2], [-24, 23.1], [6, 23.2], [18, 23.2], [36, 23.1], [48, 23.1], [56, 23.2], [-38, 34.8], [-22, 34.7], [8, 35.0], [42, 34.8], [52, 34.7]] as const) {
      s.put('reeds', rx, rz, rx * 0.4, 0.9, SPREE.y + 0.1, false);
    }
    // Sandy Spree Beach Bar (Strandbar) on the south bank
    s.put('hut', 22, 40.8, 0, 1, 0, false);
    solid(22, 0.5, 41.1, 3.7, 1.0, 2.0);
    s.put('sails', 16.5, 39.2, 0.15, 1.0);
    s.put('sails', 27.5, 39.2, -0.2, 1.0);
    s.put('surfrack', 34.8, 39.6, 0.2);
    for (const [x, z, ry] of [[12, 39.2, 0.2], [16, 40.4, -0.3], [28, 39.8, 0.1], [34, 40.2, -0.2]] as const) {
      s.put('deckchair', x, z, ry, 1, 0, false);
    }
    this.add('parasol', 11.5, 37.8);
    this.add('parasol', 32.5, 37.8);
    this.add('lounger', 13.0, 38.0, { ry: 0.2 });
    this.add('lounger', 31.0, 38.0, { ry: -0.2 });
    // Crumble-and-respawn sandcastles & sandman
    this.brittle('castle', 14.5, 37.8, 0.2, 0.6, 0xe2c88f);
    this.brittle('sandman', 18.5, 38.4, 0.1, 0.6, 0xe2c88f);
    this.brittle('castle', 29.5, 38.2, -0.3, 0.6, 0xe2c88f);
    s.put('popcorncart', 15.2, 39.2, 0.1);
    s.put('icecart', 31, 39.2, -0.1, 1, 0, false);
    solid(31, 0.6, 39.2, 1.5, 1.2, 0.9);
    this.tune('radio', TREE.x + 2.4, TREE.z - 0.6, 'rumba', { ry: -0.4 });
    this.garland([[8, 36.2], [24, 36.2], [40, 36.2]], 3.3);
    this.add('beachball', 21, 38.6); this.add('flamingo', 20, 31.0, { y: SPREE.y + 0.08 });
    this.add('brezel', 22, 39.8); this.add('pfandflasche', 14, 37.8);
    this.add('umbrella', 10, 39.8); this.add('umbrella', 38, 39.8);
    this.linden(48, 38, 1.05); this.linden(56, 38, 1.1);
    // Cozy benches, greenery & lamps around the Spree beach bar & promenade
    this.bench(14, 19.8, 0); this.bench(27, 19.8, 0); this.bench(48, 19.8, 0);
    this.bench(46, 37.8, PI); this.bench(54, 37.8, PI);
    for (const [x, z] of [[10, 41.8], [36, 42.0], [46, 41.2], [58, 16.5], [58, 20.5]] as const) {
      s.put(x % 2 === 0 ? 'bush_green' : 'bush_pink', x, z, x * 0.7);
    }
    this.add('wagon', 38, 38.4, { ry: -0.4 }); this.add('surfboard', 16, 36.2, { ry: 0.2 });
    this.add('surfboard', 29, 36.2, { ry: -0.3 }); this.add('flamingo', 25, 29.8, { y: SPREE.y + 0.08 });
    this.tune('radio', 44, -22, 'salsa', { ry: -0.3 });
    this.lamps([10, 36.4], [24, 36.4], [38, 36.4], [52, 21.8], [16, 21.8], [32, 21.8], [46, 36.4], [56, 36.4]);
  }

  private clutter() {
    for (const [x, z, r, ids] of BERLIN_DROBIAZGI) {
      const l = ids.split(' ') as PropId[], big = l.length > 4 ? 1.25 : 1;
      l.forEach((id, i) => {
        const a = i * (l.length > 2 ? (PI * 2) / l.length : PI) + x * 1.3 + z;
        const k = r * big * (0.75 + (i % 3) * 0.16);
        this.add(id, x + Math.sin(a) * k, z + Math.cos(a) * k, { ry: a * 1.7 });
      });
    }
    for (const [x, z, on, who] of BERLIN_STOLIKI) this.table(x, z, who, [H, -H], on);
  }

  private border() {
    const s = this.scenery, r = seeded(21);
    const altbauXs = [-54, -36, 22, 36, 52];
    // Visually clear road-closed barriers at east & west ends of Kiez road (rely on terrain.ts B bounds for physics!)
    for (const side of [-1, 1]) {
      const bx = side * 63.6;
      for (const bz of [-4.2, -2.0, 0.2]) this.add('valla', bx, bz, { ry: H });
      this.add('cone', bx - side * 0.8, -4.6); this.add('cone', bx - side * 0.8, 0.6);
      // Wooden rail fences & hedges framing open park borders
      this.rail(side * 63.8, -56, side * 63.8, -7, 'plot');
      this.rail(side * 63.8, 12, side * 63.8, 22.6, 'plot');
      this.rail(side * 63.8, 35.4, side * 63.8, 42.8, 'plot');
      // Floating Spree buoy lines marking east & west river limits
      for (const bz of [25, 27.6, 30.2, 32.8]) {
        const b = part('buoy');
        b.position.set(side * 62.2, SPREE.y - 0.25, bz);
        this.scene.add(b);
      }
    }
    let idx = 0;
    for (let x = -64; x <= 64; x += 4.2) {
      if (!altbauXs.some(ax => Math.abs(x - ax) < 6.4)) this.linden(x + r() * 1.2, -60.5 - r() * 1.2, 1.0 + r() * 0.35);
      if (Math.abs(x - BRIDGE.x) > 7 && !(x > 7 && x < 43) && idx++ % 2 === 0) this.linden(x + r() * 1.0, 42.8 + r() * 0.8, 1.0 + r() * 0.3);
    }
    for (let z = -56; z <= 40; z += 4.6) {
      if (z > -6 && z < 2) continue;
      if (z > 22 && z < 36) continue;
      this.linden(-63.8 - r() * 0.8, z + r() * 0.8, 0.95 + r() * 0.3);
      this.linden(63.4 + r() * 0.8, z + r() * 0.8, 0.95 + r() * 0.3);
    }
    for (const z of [-48, -34, -20, 14, 20, 38]) {
      s.put('bush_green', -62.0, z, z);
      s.put('bush_pink', 61.6, z, z + 1);
    }
  }
}
void PIANO;
