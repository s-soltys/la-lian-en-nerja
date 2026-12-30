import { Model, P, seeded } from '../core/model';
import { G, RAPIER, solid, solidCyl, world } from '../core/physics';
import { part } from './assets';
import { BERLIN_DROBIAZGI, BERLIN_STOLIKI } from './berlin_drobiazgi';
import { BRIDGE, SPREE } from './berlin_ziemia';
import { PICNIC, STATUE, TRAMPOLINE, TREE, Village } from './map';
import type { PropId } from './props';
import { heightAt } from './terrain';

const PI = Math.PI, H = PI / 2;
export const TOWER = { x: 44, z: -44 };
export const STAGE = { x: -46, z: 16.0 };
export const PFAND = { x: -17.6, z: -9.6 };
export const AMPEL = { x: 1.6, z: 1.6 };
export const MURAL_X = [18.8, 28.4, 38.0, 47.6];
export const MURAL_Z = 14.5;
export const UBAHN = { x: -40, z: -10 };

/** Late-summer golden-hour Berlin: Brandenburg Gate, Tiergarten, Alexanderplatz & TV Tower,
 *  Kiez street (Späti, Pfand, Currywurst, U-Bahn, Ampelmännchen crossing), Mauerpark & Spree + Painted Wall. */
export class BerlinVillage extends Village {
  override build() {
    this.gate();
    this.tiergarten();
    this.alex();
    this.kiez();
    this.mauerpark();
    this.spreeAndWall();
    this.clutter();
    this.border();
    this.twinkle = this.scenery.finish();
  }

  private linden(x: number, z: number, s = 1) {
    this.scenery.put('linden', x, z, x * 1.3 + z, s, heightAt(x, z) - 0.16 * s);
  }
  private garland(pts: [number, number][], h = 3.4) {
    pts.forEach(([x, z]) => {
      const y = heightAt(x, z);
      this.scenery.model(new Model().cyl(0.05, 0.07, h + 0.1, P.woodDark, 0, h / 2), x, z);
      solidCyl(x, y + h / 2, z, 0.08, h);
    });
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      this.scenery.lights([a[0], heightAt(...a) + h, a[1]], [b[0], heightAt(...b) + h, b[1]], 0.5);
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
    this.bench(-14, -27, 0); this.bench(10, -27, 0);
    this.bench(-14, -39, PI); this.bench(10, -39, PI);
    s.put('fountain', -13.5, -22, 0, 0.9);
    s.put('litfasssaeule', -21, -21);
    s.put('litfasssaeule', 12, -21);
    this.add('balloon', -6, -34); this.add('balloon', 3, -33);
    this.add('guitar', -9, -24, { ry: 0.4 });
    this.add('pfandflasche', -15, -26); this.add('pfandflasche', 11, -34);
    this.add('brezel', -13.6, -26.4);
    this.linden(-20, -44, 1.15); this.linden(14, -44, 1.15);
    this.linden(-20, -32, 1.0); this.linden(14, -32, 1.0);
  }

  // ---------------------------------------------------------------- Tiergarten park (NW)
  private tiergarten() {
    const s = this.scenery;
    // Lush Tiergarten forest: ~44 randomized linden trees, bushes & rocks clearing the football pitch, picnic, boars & Altbau skyline
    const tr = seeded(42), placed: [number, number][] = [];
    const altbauXs = [-54, -36, 22, 36, 52];
    const inAltbau = (x: number, z: number) => z < -52.5 && altbauXs.some(ax => Math.abs(x - ax) < 6.4);
    const clearPark = (x: number, z: number) =>
      inAltbau(x, z) ||
      (x > -44 && x < -25 && z > -51 && z < -37) ||
      Math.hypot(x - PICNIC.x, z - PICNIC.z) < 5.5 ||
      Math.hypot(x + 48, z + 24) < 4.5 ||
      Math.hypot(x + 34, z + 26) < 4.5;
    for (let i = 0; i < 650 && placed.length < 44; i++) {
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
    // Spring horse in Tiergarten playground
    { const h = part('springhorse'); h.position.set(-40, 0, -21.8); h.rotation.y = 0.5; this.scene.add(h); solidCyl(-40, 0.3, -21.8, 0.3, 0.6); this.horses.push(h); }
    this.bench(-48, -19.5, 0); this.bench(-36, -19.5, 0); this.bench(-54, -32, 1.57); this.bench(-28, -32, -1.57);
    this.tune('radio', -40.2, -31.8, 'surf', { ry: 0.5 });
    // Football pitch & goal
    this.paint(-36, -44, 16, 0.14); this.paint(-36, -38, 16, 0.14); this.paint(-36, -50, 16, 0.14);
    s.put('goal', -28.5, -44, -H, 1, 0, false);
    solid(-27.6, 1.2, -44, 0.3, 2.4, 5.2);
    this.add('football', -37, -44); this.add('football', -34, -41);
    // Picnic blanket at PICNIC
    s.model(new Model().box(3.4, 0.03, 2.8, 0xd64a40).box(2.8, 0.034, 2.2, 0xf7f1e4).box(2.0, 0.038, 1.4, 0x35b5ab), PICNIC.x, PICNIC.z, 0.15, 0.01);
    this.add('basket', PICNIC.x + 0.4, PICNIC.z - 0.3, { owner: 'greta' });
    this.add('brezel', PICNIC.x - 0.6, PICNIC.z + 0.4);
    this.add('apple', PICNIC.x - 0.1, PICNIC.z + 0.5);
    this.add('juice', PICNIC.x + 0.7, PICNIC.z + 0.3);
    this.add('pfandflasche', PICNIC.x + 1.2, PICNIC.z + 0.7);
    // Park playground corner
    this.seesawAt(-48, -24, 0.2);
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
    // Fernsehturm with ball-pit base next to the spiral slide landing
    s.put('fernsehturm', TOWER.x, TOWER.z, 0, 1, 0, false);
    solidCyl(TOWER.x, 4, TOWER.z, 4.1, 8);
    // Colourful ball pit at the south-west foot of the tower (landing for the spiral slide)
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
    // World Clock & Berliner Bär statue (for the `king` hat task!)
    s.put('weltzeituhr', 26, -30);
    s.put('berliner_baer', STATUE.x, STATUE.z, -0.2);
    // Basketball hoop & playground balls
    s.put('hoop', 54, -24, -H, 1, 0, false);
    solidCyl(54, 1.3, -24, 0.12, 2.6);
    this.add('volleyball', 51, -24); this.add('football', 49, -22);
    // Extra street colour & Pfand bottles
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
    // Tall Altbau skyline along the far north edge so nothing ever blocks the south-facing camera!
    const skyline: ['altbau_a' | 'altbau_b' | 'altbau_c', number][] = [
      ['altbau_a', -54], ['altbau_b', -36], ['altbau_c', 22], ['altbau_a', 36], ['altbau_b', 52]
    ];
    for (const [id, x] of skyline) s.put(id, x, -57, 0, 1, 0, true);
    // Charming low brick stoop doorways on the Kiez street for the 3 `ring` doorbells (no tall roofs blocking sightlines!)
    for (const [x, who] of [[-54, 'schmidt'], [-29, 'krause'], [22, 'schmidt']] as const) {
      s.model(new Model()
        .box(2.8, 3.0, 1.2, 0xe8dfd0, 0, 1.5, 0)
        .box(3.1, 0.28, 1.5, 0xb87654, 0, 3.05, 0.08)
        .box(1.3, 2.15, 0.14, 0x42707a, 0, 1.08, 0.62)
        .box(0.22, 0.34, 0.09, 0xf2c12e, 0.92, 1.2, 0.66), x, -11.2, 0, 0);
      solid(x, 1.5, -11.2, 2.8, 3.0, 1.2);
      this.doors.push({ x, z: -10.1, y: 1.2, who });
    }
    // Street greenery & planters filling the open north edge to Alexanderplatz & Tiergarten
    for (const x of [-48, -14, 15.5, 29, 43, 52]) s.put('planter', x, -11.2);
    this.bench(28, -9.2, 0); this.bench(42, -9.2, 0);
    // Iconic U-Bahn entrance (-40, -10) with glowing blue "U" sign
    s.put('ubahn_entrance', UBAHN.x, UBAHN.z, 0, 1, 0, false);
    for (const side of [-1, 1]) solid(UBAHN.x + side * 2.15, 0.65, UBAHN.z, 0.25, 1.3, 5.6);
    solid(UBAHN.x, 0.65, UBAHN.z - 2.75, 4.5, 1.3, 0.25);
    s.put('ubahn_sign', UBAHN.x + 3.2, UBAHN.z + 2.8);
    // Corner Späti (-22, -11) & green Pfand bottle machine (-17.6, -9.6)
    s.put('spati_kiosk', -22, -11, 0, 1, 0, true);
    s.put('pfand_automat', PFAND.x, PFAND.z, 0, 1, 0, true);
    // Currywurst Imbiss (8, -10) + chalk menu board
    s.put('imbiss', 8, -10, 0, 1, 0, true);
    this.add('menuboard', 11.4, -7.4, { ry: -0.2 });
    this.table(4.2, -7.2, 'kalle', [0, PI], ['currywurst', 'brezel']);
    this.table(12.2, -6.2, 'kalle', [0, PI], ['currywurst', 'juice']);
    // Loose Pfand bottles, snacks & classic Berlin props on the Kiez street
    for (const [x, z] of [[-24, -6.8], [-19.4, -6.8], [-12, -6.6], [2, -6.6], [16, -6.6], [30, -6.8]]) this.add('pfandflasche', x, z);
    this.add('brezel', -20.5, -7.4); this.add('currywurst', 6.5, -6.8);
    this.add('fizz', -23.2, -7.1); this.add('can', -21.2, -7.2); this.add('sock', -16.2, -8.2);
    this.add('bananaPeel', -10, -6.4); this.add('whoopee', 3.4, -6.4);
    this.add('flour', -26, -6.8); this.add('ketchup', 9.2, -7.5); this.add('mustard', 9.8, -7.5);
    this.add('scooter', -8, 4.2, { ry: 0.7 }); this.add('scooter', 6, 4.4, { ry: -0.5 });
    this.add('bici_a', -14, 4.6, { ry: 1.1 });
    // Street furniture: Ampelmännchen crossing post, Litfaßsäulen, streetlamps
    s.put('ampel_post', AMPEL.x, AMPEL.z, 0, 1, 0, true);
    s.put('litfasssaeule', -14, 3.2);
    s.put('litfasssaeule', 16, 3.4);
    s.put('postbox', -32.4, -6.6);
    this.bench(-12, 6.2, 0); this.bench(8, 6.2, 0);
    this.lamps([-48, -5.6], [-26, -5.6], [-8, -5.6], [14, -5.6], [34, -5.6], [52, -5.6], [-26, 2.2], [18, 2.2], [44, 2.2]);
    // Painted crossing approach arrows
    this.paint(-2, 4.0, 2.2, 0.25, 0xf2c12e);
    this.paint(-2, -6.4, 2.2, 0.25, 0xf2c12e);
    // Low Kiez yellow tram/U-Bahn stop markers safely south of the 2.1m-wide train track!
    s.put('signpost', -10, 10.6, 0);
    s.put('signpost', 28, 10.6, 0);
    // Tin cans game on a proper can stand completely clear of the train loop (60, 11)
    s.put('canstand', 60, 11);
    for (let l = 0; l < 4; l++) {
      for (let i = 0; i < 4 - l; i++) {
        this.add('can', 60 + (i - (3 - l) / 2) * 0.245, 11, { y: 0.82 + l * 0.268 });
      }
    }
    this.add('football', 58.6, 12.2); this.add('volleyball', 61.4, 12.2);
    // Extra Kiez street props, bins, hydrants & skateboard ramps
    for (const [x, z] of [[-46, -6.4], [-18, -6.4], [18, -6.4], [44, -6.4]] as const) s.put('bin', x, z);
    for (const [x, z] of [[-32, -6.2], [2, -6.2], [36, -6.2]] as const) this.hydrant(x, z);
    this.ramp(-18, -3.0, -H); this.ramp(24, -3.0, H);
    this.add('wagon', -16, 4.6, { ry: 0.3 }); this.add('trolley', -20, -6.8, { ry: 0.1 });
    this.add('bici_b', 18, 4.6, { ry: -0.6 }); this.add('skateboard', 10, 4.2, { ry: 0.4 });
    this.bench(-42, 6.2, 0); this.bench(-26, 6.2, 0); this.bench(24, 6.2, 0); this.bench(42, 6.2, 0);
    this.tune('radio', -20.8, -10.0, 'charanga', { ry: 0.2 });
  }

  // ---------------------------------------------------------------- Mauerpark (SW)
  private mauerpark() {
    const s = this.scenery;
    // Walkable karaoke stage facing south-east so kids can climb right up and sing!
    s.put('stage', STAGE.x, STAGE.z, 0.25, 1.0, 0, false);
    solid(STAGE.x, 0.19, STAGE.z, 7.6, 0.38, 4.4, 0.25);
    this.garland([[STAGE.x - 4.2, STAGE.z - 2.2], [STAGE.x + 4.2, STAGE.z - 2.2]], 3.6);
    this.garland([[STAGE.x - 4.2, STAGE.z + 3.2], [STAGE.x + 4.2, STAGE.z + 3.2]], 3.4);
    this.tune('boombox', STAGE.x - 2.8, STAGE.z + 2.4, 'disco', { ry: 0.4 });
    // Mic stand right on front edge of the stage deck
    s.model(new Model().cyl(0.24, 0.28, 0.08, 0x33303a, 0, 0.04).cyl(0.03, 0.03, 1.35, 0x848d95, 0, 0.72).ball(0.08, 0xc3c9cd, 0, 1.44, 0.05), STAGE.x + 0.4, STAGE.z + 1.6, 0, 0.38);
    // Playground: swings, slide, trampoline & spring horses!
    this.swingSet(-26, 16, 0);
    this.slideAt(-22, 18.2, 0.4);
    this.trampolineAt(TRAMPOLINE.x, TRAMPOLINE.z, 0);
    for (const [hx, hz, hr] of [[-29, 19.6, 0.4], [-35, 19.8, -0.5]] as const) {
      const h = part('springhorse'); h.position.set(hx, 0, hz); h.rotation.y = hr; this.scene.add(h); solidCyl(hx, 0.3, hz, 0.3, 0.6); this.horses.push(h);
    }
    this.bench(-50, 13.8, 0); this.bench(-38, 13.8, 0); this.bench(-54, 21.0, PI);
    // Flea market stalls on south bank of Mauerpark (extra stalls for Berlin Sunday Flohmarkt bustle!)
    const stalls: [string, number, number, PropId[]][] = [
      ['stall_red', -56, 38.6, ['teddy', 'robot', 'dice', 'yoyo']],
      ['stall_blue', -48, 38.6, ['strawhat', 'sunhat', 'sunglasses', 'scarf']],
      ['stall_yellow', -40, 38.6, ['brezel', 'currywurst', 'cupcake', 'lollipop']],
      ['stall_green', -32, 38.6, ['book', 'camera', 'clock', 'vase']],
      ['stall_red', -24, 38.6, ['popcorn', 'candyfloss', 'apple', 'orange']]
    ];
    for (const [id, x, z, goods] of stalls) {
      s.put(id, x, z, 0, 1, 0, false);
      solid(x, 0.45, z, 3.4, 0.9, 1.1);
      this.row(goods, x, z + 0.2, 0.92, 'hilde', 2.8);
    }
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

  // ---------------------------------------------------------------- Spree river, Oberbaum Bridge & Painted Wall (SE)
  private spreeAndWall() {
    const s = this.scenery;
    // Four whitewashed wall panels facing south (live paintable canvases overlaid in BerlinPlay!)
    for (const x of MURAL_X) s.put('mauer_panel', x, MURAL_Z, 0, 1, 0, true);
    // Paint supplies right in front of the wall!
    for (const [x, id] of [[17, 'paintRed'], [21, 'paintBlue'], [27, 'paintYellow'], [33, 'paintRed'], [41, 'paintBlue'], [46, 'paintYellow'], [19.4, 'brush'], [29.4, 'brush'], [39.4, 'brush'], [49.4, 'brush']] as const) {
      this.add(id, x, 17.8);
    }
    this.add('cremosa', 24.5, 18.2); this.add('cremosa', 36.2, 18.2);
    this.add('pfandflasche', 15, 19.5); this.add('pfandflasche', 44, 19.2);
    // Iconic red-brick Oberbaumbrücke spanning the Spree at x = -2
    s.put('oberbaum_bridge', BRIDGE.x, (SPREE.z0 + SPREE.z1) / 2, 0, 1, 0, false);
    // Walkable bridge deck collider + approach ramps + side brick parapets
    const deck = 0.62, midZ = (SPREE.z0 + SPREE.z1) / 2;
    solid(BRIDGE.x, deck - 0.36, midZ, 7.4, 0.72, 13.0);
    for (const side of [-1, 1]) {
      const a = side * 0.24;
      world.createCollider(RAPIER.ColliderDesc.cuboid(3.7, 0.1, 1.35).setTranslation(BRIDGE.x, deck / 2, midZ + side * 7.6).setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) }).setFriction(0.9).setCollisionGroups(G.world));
      solid(BRIDGE.x + side * 3.5, deck + 0.5, midZ, 0.48, 1.0, 12.8);
    }
    // Bridge lamps for night pool + shimmer
    this.lamps([BRIDGE.x - 3.3, midZ - 4.2], [BRIDGE.x + 3.3, midZ - 4.2], [BRIDGE.x - 3.3, midZ + 4.2], [BRIDGE.x + 3.3, midZ + 4.2]);
    // White swan pedal boats floating on the Spree!
    this.add('swan_boat', 12, 29.0, { y: SPREE.y + 0.08, ry: -H });
    this.add('swan_boat', 26, 28.4, { y: SPREE.y + 0.08, ry: H });
    this.add('swan_boat', -14, 29.2, { y: SPREE.y + 0.08, ry: H });
    // Sandy Spree Beach Bar on the south bank (party hub!)
    for (const [x, z, ry] of [[12, 39.2, 0.2], [16, 40.4, -0.3], [28, 39.8, 0.1], [34, 40.2, -0.2]] as const) {
      s.put('deckchair', x, z, ry, 1, 0, false);
    }
    s.put('popcorncart', 19, 39.4, 0.1);
    s.put('icecart', 31, 39.2, -0.1);
    this.tune('radio', TREE.x + 2.4, TREE.z - 0.6, 'rumba', { ry: -0.4 });
    this.garland([[8, 36.2], [24, 36.2], [40, 36.2]], 3.3);
    this.add('beachball', 21, 38.6); this.add('flamingo', 20, 31.0, { y: SPREE.y + 0.08 });
    this.add('brezel', 22, 39.8); this.add('pfandflasche', 14, 37.8);
    this.add('umbrella', 10, 39.8); this.add('umbrella', 38, 39.8);
    this.linden(48, 38, 1.05); this.linden(56, 38, 1.1);
    // More cozy benches, greenery & lamps around the Spree beach bar & promenade
    this.bench(14, 19.8, 0); this.bench(27, 19.8, 0); this.bench(48, 19.8, 0);
    this.bench(46, 37.8, PI); this.bench(54, 37.8, PI);
    for (const [x, z] of [[10, 41.8], [22, 42.0], [36, 42.0], [46, 41.2], [58, 16.5], [58, 20.5]] as const) {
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
    solid(-65.2, 5, -9, 0.4, 14, 112); solid(65.2, 5, -9, 0.4, 14, 112);
    solid(0, 5, -62.2, 132, 14, 0.4); solid(0, 5, 44.6, 132, 14, 0.4);
    let idx = 0;
    for (let x = -64; x <= 64; x += 4.2) {
      if (!altbauXs.some(ax => Math.abs(x - ax) < 6.4)) this.linden(x + r() * 1.2, -60.5 - r() * 1.2, 1.0 + r() * 0.35);
      if (Math.abs(x - BRIDGE.x) > 7 && idx++ % 2 === 0) this.linden(x + r() * 1.0, 42.8 + r() * 0.8, 1.0 + r() * 0.3);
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
