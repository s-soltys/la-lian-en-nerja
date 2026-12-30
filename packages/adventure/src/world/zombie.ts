import * as THREE from 'three';
import { seeThrough } from '../core/look';
import { Model, P, seeded } from '../core/model';
import { G, RAPIER, mound, solid, solidCyl, world } from '../core/physics';
import { geo, part } from './assets';
import { COOP, GOAL, PICNIC, PIER, STATUE, TRAMPOLINE, TRACK, TREE, Village } from './map';
import type { PropId } from './props';
import { FOUNTAIN, heightAt } from './terrain';
import { ZOMBIE_DROBIAZGI, ZOMBIE_STOLIKI } from './zombie_drobiazgi';
import {
  Z_ALARM_PADS,
  Z_DISCO,
  Z_GARDEN_BEDS,
  Z_LAB,
  Z_LANTERNS,
  Z_POND,
  Z_PUMPS,
  Z_SAFE_CABIN,
  Z_SAFE_ZONES,
  Z_SEA,
  Z_SHIP,
  Z_SHROOMS,
  Z_SIRENS,
  Z_TOMB,
  Z_TOWER
} from './zombie_ziemia';

const PI = Math.PI, H = PI / 2;

/** Kid-friendly Zombie World: Parent Safehouse & Walled Safe Garden, Woodland Forest,
 *  Nerja Cove Beach, Bubble Plaza & Kiez, and West Park. */
export class ZombieVillage extends Village {
  safeCabinGone: { value: number } | null = null;
  gardenBlooms: THREE.Group[] = [];
  lanternGlows: THREE.Mesh[] = [];
  bellMesh: THREE.Object3D | null = null;
  discoBall: THREE.Object3D | null = null;
  alarmPads: { x: number; z: number; mesh: THREE.Mesh }[] = [];
  sirenBeacons: THREE.Mesh[] = [];

  private slope(a: [number, number, number], b: [number, number, number], w: number, friction = 0.85) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(D.y / l), Math.atan2(D.x, D.z), 0, 'YXZ'));
    const m = A.addScaledVector(D, 0.5).add(new THREE.Vector3(0, -0.12, 0).applyQuaternion(q));
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(w / 2, 0.12, l / 2 + 0.06)
        .setTranslation(m.x, m.y, m.z).setRotation(q)
        .setFriction(friction).setCollisionGroups(G.world)
    );
  }

  private garland(pts: [number, number][], h = 3.5) {
    pts.forEach(([x, z]) => {
      const y = heightAt(x, z);
      this.scenery.model(new Model().cyl(0.05, 0.07, h + 0.1, P.woodDark, 0, h / 2), x, z, 0, y);
      solidCyl(x, y + h / 2, z, 0.08, h);
    });
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      this.scenery.lights([a[0], heightAt(...a) + h, a[1]], [b[0], heightAt(...b) + h, b[1]], 0.5);
    }
  }

  private safeArch(x: number, z: number, ry: number) {
    this.scenery.put('safe_arch', x, z, ry, 1, heightAt(x, z), false);
    const cos = Math.cos(ry), sin = Math.sin(ry), y = heightAt(x, z);
    for (const side of [-1, 1]) {
      const ox = side * 2.1;
      solid(x + ox * cos, y + 2.3, z - ox * sin, 0.72, 4.6, 0.85, ry);
    }
  }

  private goldenRingCircle(cx: number, cz: number, r: number) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffdc64,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.28, r + 0.12, 56).rotateX(-H), mat);
    ring.position.set(cx, heightAt(cx, cz) + 0.035, cz);
    ring.renderOrder = 2;
    this.scene.add(ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2, px = cx + Math.cos(a) * (r + 0.35), pz = cz + Math.sin(a) * (r + 0.35);
      const py = heightAt(px, pz);
      this.scenery.model(new Model().cyl(0.05, 0.06, 1.35, P.woodDark, 0, 0.68).ball(0.14, 0xffe27a, 0, 1.42), px, pz, 0, py);
      this.scenery.lamps.push({ x: px, y: py + 1.42, z: pz, floor: py, r: 3.4 });
    }
  }

  private goldenRectBorder(x0: number, x1: number, z0: number, z1: number) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffdc64,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const addStrip = (cx: number, cz: number, w: number, d: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-H), mat);
      m.position.set(cx, 0.035, cz);
      m.renderOrder = 2;
      this.scene.add(m);
    };
    const t = 0.34, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    addStrip(mx, z0, x1 - x0 + t, t);
    addStrip(mx, z1, x1 - x0 + t, t);
    addStrip(x0, mz, t, z1 - z0);
    addStrip(x1, mz, t, z1 - z0);
  }

  override build() {
    this.safeCamp();
    this.forest();
    this.beach();
    this.plaza();
    this.westPark();
    this.interactiveSets();
    this.clutter();
    this.edges();
    this.twinkle = this.scenery.finish();
  }

  // ---------------------------------------------------------------- 1. Parent Safehouse & Walled Safe Garden
  private safeCamp() {
    const s = this.scenery, cx = Z_SAFE_CABIN.x, cz = Z_SAFE_CABIN.z;
    const c = Z_SAFE_ZONES.camp;

    // Protective glowing ground rectangle around the entire Safe Garden & cabin
    this.goldenRectBorder(c.x0, c.x1, c.z0, c.z1);

    // Parent Safehouse cabin — exact open 2.4m south doorway (x in [-1.2, 1.2], z = -16.1), zero invisible walls!
    s.put('safe_cabin', cx, cz, 0, 1, 0, false);
    // Floor top y = 0.10 + porch deck z in [3.4, 4.65] + welcome step out to z = 5.04
    solid(cx, 0.05, cz, 9.6, 0.1, 6.8);
    solid(cx, 0.05, cz + 4.025, 9.6, 0.1, 1.25);
    mound(cx, 0, cz + 4.84, 1.5, 0.28, 0.08);
    // Outer walls (thickness 0.36)
    solid(cx, 1.6, cz - 3.4, 9.96, 3.2, 0.36); // north
    solid(cx - 4.8, 1.6, cz, 0.36, 3.2, 6.8); // west
    solid(cx + 4.8, 1.6, cz, 0.36, 3.2, 6.8); // east
    solid(cx - 3.09, 1.6, cz + 3.4, 3.78, 3.2, 0.36); // south-west segment
    solid(cx + 3.09, 1.6, cz + 3.4, 3.78, 3.2, 0.36); // south-east segment
    // Interior furniture colliders (kept clear of doorway, magic BOX at (-3.3,-20.5) & wardrobe at (3.2,-20.5))
    solid(cx, 1.2, cz - 2.85, 2.3, 2.4, 0.85); // north hearth face z ≈ -2.42
    solid(cx - 3.65, 0.42, cz + 1.5, 0.95, 0.84, 1.6); // sofa corner
    solid(cx - 2.35, 0.28, cz + 1.5, 0.72, 0.56, 1.0); // coffee table
    solid(cx + 4.18, 1.0, cz - 1.9, 0.55, 2.0, 1.5); // bookshelf
    solid(cx + 3.45, 0.34, cz + 1.85, 0.65, 0.68, 0.65); // side table

    // Walk-in Wardrobe rail inside cabin right at (3.2, -20.5)
    s.put('rack', 3.2, -20.5, -H, 0.85, 0.1, false);
    this.wardrobe.push([3.2, -20.5]);
    this.add('z_hat', 2.4, -20.6, { y: 0.1 });
    this.add('pillow', -3.65, -18.0, { y: 0.52 });
    this.add('book', -2.35, -18.0, { y: 0.58 });
    this.add('lantern', 3.45, -17.65, { y: 0.7 });

    // Dissolving roof over safe_cabin
    const roofMat = seeThrough();
    const roofMesh = new THREE.Mesh(geo('safe_cabin_roof'), roofMat);
    roofMesh.position.set(cx, 0, cz);
    roofMesh.castShadow = roofMesh.receiveShadow = true;
    this.scene.add(roofMesh);
    this.safeCabinGone = roofMat.gone;
    s.roofs.push({
      inv: new THREE.Matrix4(),
      box: new THREE.Box3(new THREE.Vector3(cx - 5.1, -1, cz - 3.7), new THREE.Vector3(cx + 5.1, 5, cz + 3.7)),
      gone: roofMat.gone,
      shade: roofMesh
    });

    // Safe Garden perimeter fences + 3 wide `safe_arch` gateways
    this.safeArch(0, c.z1, 0); // south main arch
    this.safeArch(c.x0, -16.5, H); // west arch
    this.safeArch(c.x1, -16.5, H); // east arch
    // South fence segments flanking south arch
    this.rail(c.x0, c.z1, -2.85, c.z1, 'plot');
    this.rail(2.85, c.z1, c.x1, c.z1, 'plot');
    // North fence behind cabin
    this.rail(c.x0, c.z0, c.x1, c.z0, 'plot');
    // West & east fences flanking side arches
    this.rail(c.x0, c.z0, c.x0, -19.35, 'plot');
    this.rail(c.x0, -13.65, c.x0, c.z1, 'plot');
    this.rail(c.x1, c.z0, c.x1, -19.35, 'plot');
    this.rail(c.x1, -13.65, c.x1, c.z1, 'plot');

    s.put('safe_sign', 3.4, c.z1 + 0.9, 0);
    s.put('safe_sign', -14.8, -12.6, -H);
    s.put('safe_sign', 14.2, -12.6, H);

    // Three raised garlic garden beds + initially hidden golden garlic blossoms
    this.gardenBlooms = [];
    for (const [bx, bz] of Z_GARDEN_BEDS) {
      const by = heightAt(bx, bz);
      s.put('garden_bed', bx, bz, 0, 1, by, true);
      const grp = new THREE.Group();
      grp.position.set(bx, by + 0.72, bz);
      for (const [dx, dz, sc] of [[-0.82, -0.18, 1.0], [0, 0.14, 1.2], [0.82, -0.14, 0.95]] as const) {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.07, 0.56, 6),
          new THREE.MeshToonMaterial({ color: 0x56b847 })
        );
        stem.position.set(dx, 0.25 * sc, dz);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.24 * sc, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe46b })
        );
        bulb.position.set(dx, 0.58 * sc, dz);
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.36 * sc, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xffd24c, transparent: true, opacity: 0.35, depthWrite: false })
        );
        halo.position.copy(bulb.position);
        grp.add(stem, bulb, halo);
      }
      grp.scale.setScalar(0.01);
      grp.visible = false;
      this.scene.add(grp);
      this.gardenBlooms.push(grp);
    }

    // Centerpiece festive ring & party spot (TREE = { x: 0, z: -13.5 })
    s.model(new Model().cyl(1.55, 1.65, 0.05, 0xeadab5, 0, 0.025).cyl(1.18, 1.18, 0.06, 0x82cf67, 0, 0.03), TREE.x, TREE.z, 0, 0);
    for (const [fx, fz] of [[-2.2, -13.5], [2.2, -13.5], [-1.5, -11.4], [1.5, -11.4]] as const) s.put('flowers', fx, fz, fx);
    this.garland([[-5.2, -14.8], [-5.2, -9.2], [5.2, -9.2], [5.2, -14.8]], 3.3);

    // Supplies crates inside the Safe Garden
    this.crate(-11.2, -13.2, 0.15, 'balloonWater', 6);
    this.crate(-11.2, -16.2, -0.2, 'bubblegun', 4);
    this.crate(10.8, -16.2, 0.25, 'garlic_bread', 6);
    this.crate(10.8, -13.4, -0.15, 'brain_jelly', 6);
    this.add('potion_jar', -7.2, -10.4);
    this.add('potion_jar', 6.8, -10.4);
    this.add('z_hat', 5.8, -10.2);

    // Garden swing & cozy seating
    this.swingSet(-9.4, -20.5, 0);
    this.bench(-4.8, -9.3, PI);
    this.bench(4.8, -9.3, PI);
    this.tune('radio', 2.2, -15.2, 'z_wander', { y: 0.1, ry: -0.2 });
    this.lamps([-13, -9.2], [12.4, -9.2], [-13, -23], [12.4, -23]);
  }

  // ---------------------------------------------------------------- 2. Woodland Forest (NW)
  private forest() {
    const s = this.scenery, f = Z_SAFE_ZONES.forest;
    this.goldenRingCircle(f.cx, f.cz, f.r);

    // Safe treehouse post (-52, -36) — open front +z!
    const fy = heightAt(f.cx, f.cz);
    s.put('treehouse_safe', f.cx, f.cz, 0, 1, fy, false);
    solid(f.cx, fy + 0.082, f.cz, 3.85, 0.165, 3.85);
    for (const dx of [-1.85, 1.85]) for (const dz of [-1.85, 1.85]) {
      solidCyl(f.cx + dx, fy + 1.8, f.cz + dz, 0.22, 3.6);
    }
    s.put('safe_sign', f.cx + 3.2, f.cz + 4.4, 0.2);
    this.add('garlic_bread', f.cx - 0.8, f.cz - 0.6, { y: fy + 0.18 });
    this.add('bubblegun', f.cx + 0.8, f.cz - 0.6, { y: fy + 0.18 });
    this.crate(f.cx + 2.8, f.cz - 2.0, 0.3, 'balloonWater', 5);

    // Forest campfire picnic at PICNIC = (-36, -42)
    const py = heightAt(PICNIC.x, PICNIC.z);
    s.put('campfire', PICNIC.x, PICNIC.z, 0, 1, py, true);
    s.model(new Model().box(3.4, 0.03, 2.8, 0xd64a40).box(2.8, 0.034, 2.2, 0xf7f1e4).box(2.0, 0.038, 1.4, 0x4ca98f), PICNIC.x - 0.2, PICNIC.z + 2.5, 0.12, py + 0.015);
    this.add('basket', PICNIC.x + 0.6, PICNIC.z + 2.2, { y: py + 0.03 });
    this.add('garlic_bread', PICNIC.x - 0.8, PICNIC.z + 2.6, { y: py + 0.03 });
    this.add('apple', PICNIC.x - 0.2, PICNIC.z + 2.8, { y: py + 0.03 });
    this.add('juice', PICNIC.x + 0.2, PICNIC.z + 2.1, { y: py + 0.03 });
    for (const [lx, lz, ry] of [[PICNIC.x - 1.9, PICNIC.z - 0.4, 0.4], [PICNIC.x + 1.9, PICNIC.z - 0.4, -0.4]] as const) {
      s.model(new Model().cyl(0.24, 0.24, 1.6, P.woodDark, 0, 0.24, 0, 0, 0, H), lx, lz, ry, py);
      solid(lx, py + 0.24, lz, 0.48, 0.48, 1.6, ry);
    }

    // 5 Bouncy Shrooms (jump-on cap top at y + 1.05!)
    for (const [sx, sz] of Z_SHROOMS) {
      const sy = heightAt(sx, sz);
      s.put('bouncy_shroom', sx, sz, sx * 0.7, 1, sy, false);
      solidCyl(sx, sy + 0.45, sz, 0.36, 0.9);
      solidCyl(sx, sy + 0.95, sz, 1.15, 0.2);
      this.bouncy.push({ x: sx, z: sz, w: 1.15, d: 1.15, y: sy + 1.05 });
    }

    // Woodland Hen Coop at COOP = (-32, -26)
    const hy = heightAt(COOP.x, COOP.z);
    s.put('gallinero', COOP.x, COOP.z, 0.15, 1, hy);
    s.put('cartel_huevos', COOP.x - 2.4, COOP.z + 1.4, 0.1);
    this.add('hay', COOP.x + 2.1, COOP.z - 0.4, { ry: 0.4 });
    this.crate(COOP.x - 1.8, COOP.z + 2.1, 0.2, 'egg', 6);
    this.add('rake', COOP.x + 2.4, COOP.z + 1.6, { ry: 0.9 });

    // Cozy Pumpkin Patch & Cute Graveyard around Z_TOMB = (-62, -46)
    const ty = heightAt(Z_TOMB.x, Z_TOMB.z);
    s.put('cute_tomb', Z_TOMB.x, Z_TOMB.z, 0.1, 1, ty, true);
    for (const [gx, gz, ry] of [[-65.0, -45.2, 0.22], [-59.0, -45.0, -0.18], [-64.2, -48.6, 0.08], [-59.8, -48.8, -0.1]] as const) {
      s.put('cute_tomb', gx, gz, ry, 0.92, heightAt(gx, gz), true);
    }
    for (const [px, pz] of [[-60.5, -43.0], [-63.2, -42.8], [-57.8, -46.8], [-65.6, -47.2], [-58.6, -24.5], [-60.4, -22.8], [-56.8, -23.2], [-61.8, -25.4]] as const) {
      this.add('giant_pumpkin', px, pz, { ry: px * 0.5 });
    }
    this.rail(-67, -50, -56, -50, 'plot');
    this.rail(-67, -41.5, -67, -50, 'plot');

    // Pinata hung between two forest trees near (-44, -20)
    this.garland([[-47.2, -16.5], [-41.2, -16.5]], 3.6);
    this.pinata(-44.2, -16.5, 3.6);
    this.add('stick', -43.2, -17.3, { ry: 0.6 });

    // Dense spooky trees, pines, spruces, birches & forest flora
    const rng = seeded(77);
    const placed: [number, number][] = [];
    const clear = (x: number, z: number) =>
      Math.hypot(x - f.cx, z - f.cz) < 6.8 ||
      Math.hypot(x - PICNIC.x, z - PICNIC.z) < 5.0 ||
      Math.hypot(x - COOP.x, z - COOP.z) < 4.5 ||
      Math.hypot(x - Z_TOMB.x, z - Z_TOMB.z) < 5.8 ||
      Math.hypot(x + 44.2, z + 16.5) < 4.0 ||
      Z_SHROOMS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 3.0) ||
      Z_LANTERNS.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 2.2) ||
      (x > -24 && z > -14);
    const treeIds = ['spooky_tree', 'tree_pine', 'tree_round', 'tree_olive'] as const;
    for (let i = 0; i < 800 && placed.length < 52; i++) {
      const x = -72 + rng() * 52, z = -56 + rng() * 46;
      if (clear(x, z) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 3.6)) continue;
      placed.push([x, z]);
      const id = i % 3 === 0 ? 'spooky_tree' : treeIds[Math.floor(rng() * treeIds.length)];
      s.put(id, x, z, rng() * PI * 2, 0.85 + rng() * 0.35);
    }
    for (let i = 0; i < 36; i++) {
      const x = -71 + rng() * 50, z = -55 + rng() * 44;
      if (clear(x, z) || placed.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6)) continue;
      s.put(i % 3 === 0 ? 'bush_green' : i % 3 === 1 ? 'rock_a' : 'bush_pink', x, z, rng() * 6.28, 0.85 + rng() * 0.35);
    }
    for (const [x, z] of [[-26, -15], [-34, -19], [-42, -31], [-50, -24], [-58, -36], [-40, -47], [-27, -45]] as const) {
      s.put('flowers', x, z, x);
      s.put('grass', x + 1.1, z - 0.8, z);
    }
    this.bench(-30, -34, 0.2);
    this.bench(-46, -42, -0.3);
    this.tune('radio', -39.2, -38.8, 'z_cove', { ry: 0.4 });
    this.lamps([-26, -18], [-44, -29], [-55, -42]);
  }

  // ---------------------------------------------------------------- 3. Nerja Cove Beach (S)
  protected override beach() {
    const s = this.scenery, b = Z_SAFE_ZONES.beach, r = seeded(19);
    this.goldenRingCircle(b.cx, b.cz, b.r);

    // Beach Safe Gazebo (34, 23) — open sides, pad top y = 0.14
    s.put('beach_gazebo', b.cx, b.cz, 0, 1, 0, false);
    solid(b.cx, 0.07, b.cz, 4.3, 0.14, 3.9);
    for (const dx of [-1.95, 1.95]) for (const dz of [-1.75, 1.75]) {
      solidCyl(b.cx + dx, 1.6, b.cz + dz, 0.18, 3.2);
    }
    s.put('safe_sign', b.cx + 3.4, b.cz - 2.6, -0.2);
    this.crate(b.cx - 3.6, b.cz + 1.2, 0.2, 'balloonWater', 6);
    this.add('bubblegun', b.cx + 1.1, b.cz - 0.4, { y: 0.15 });
    this.add('garlic_bread', b.cx - 1.1, b.cz - 0.4, { y: 0.15 });

    // Wooden Pier flush above sand & stretching over Z_SEA = -2.2!
    const Q = PIER, pm = new Model(), planks = Math.round((Q.z1 - Q.z0) / 0.5);
    for (let i = 0; i < planks; i++) {
      pm.box(Q.w, 0.12, 0.46, i % 3 ? (i % 2 ? P.woodPale : 0xc49a6c) : P.wood, 0, -0.06, i * 0.5 + 0.25);
    }
    for (let i = 0; i <= 5; i++) for (const side of [-1, 1]) {
      const pz = 1.2 + i * 2.85;
      pm.cyl(0.13, 0.13, 4.2, P.woodDark, side * (Q.w / 2 + 0.06), -1.8, pz)
        .cyl(0.15, 0.15, 0.1, P.white, side * (Q.w / 2 + 0.06), 0.36, pz);
    }
    s.model(pm, Q.x, Q.z0, 0, Q.y);
    solid(Q.x, Q.y - 0.1, (Q.z0 + Q.z1) / 2, Q.w, 0.2, Q.z1 - Q.z0);
    // Telescope head at pier lookout
    const tx = Q.x - 1.1, tz = Q.z1 - 1.1;
    s.put('telescope_base', tx, tz, 0, 1, Q.y, false);
    const th = part('telescope_head'), tpv = (geo('telescope_base').boundingBox!.max.y - 0.08);
    th.position.set(tx, Q.y + Math.max(1.12, tpv), tz);
    this.scene.add(th);
    this.scopes.push(th);
    this.add('basket', Q.x + 1.0, Q.z1 - 2.6, { y: Q.y });
    this.add('fish', Q.x + 1.0, Q.z1 - 2.6, { y: Q.y + 0.18 });
    this.add('rod', Q.x - 1.0, Q.z1 - 3.6, { y: Q.y });
    this.add('barrel', Q.x + 2.6, Q.z0 + 0.8);

    // Shipwreck Fort + Bubble Cannon at Z_SHIP = (-50, 28, cx: -47, cz: 29)
    const sh = Z_SHIP, sy = heightAt(sh.x, sh.z);
    s.put('shipwreck_fort', sh.x, sh.z, 0, 1, sy, false);
    solid(sh.x + 0.35, sy + 0.36, sh.z, 5.8, 0.72, 3.4);
    this.slope([sh.x - 4.7, 0, sh.z], [sh.x - 2.55, sy + 0.72, sh.z], 2.0);
    s.put('bubble_cannon', sh.cx, sh.cz, H, 1, sy + 0.72, false);
    solidCyl(sh.cx, sy + 1.18, sh.cz, 0.45, 0.9);
    this.crate(sh.x - 5.4, sh.z - 2.5, 0.3, 'balloonWater', 6);
    this.add('pirate', sh.x - 1.6, sh.z - 0.6, { y: sy + 0.74 });
    this.add('potion_jar', sh.x - 0.4, sh.z + 0.5, { y: sy + 0.74 });

    // Beach Chiringuito `bar` (west of pier)
    const bx = -16, bz = 21.6, by = heightAt(bx, bz);
    s.put('bar', bx, bz, 0, 1, by, false);
    solid(bx, by + 0.55, bz, 6.5, 1.1, 0.86);
    solid(bx, by + 1.5, bz - 1.72, 6.6, 3, 0.16);
    for (const q of [-3.15, 3.15]) for (const k of [0.3, -1.6]) solidCyl(bx + q, by + 1.5, bz + k, 0.09, 3);
    (['juice', 'pineapple', 'garlic_bread', 'brain_jelly', 'cup', 'fizz'] as PropId[]).forEach((id, i) =>
      this.add(id, bx - 2.2 + i * 0.88, bz + (i % 2 ? 0.12 : -0.08), { y: by + 1.11 })
    );
    s.put('sails', -24, 23.2, 0.18, 1.0);
    s.put('sails', -6.5, 22.8, -0.2, 1.0);
    s.put('surfrack', 22, 21.8, 0.15);
    s.put('icecart', 19.2, 22.4, -0.1, 1, 0, false);
    solid(19.2, 0.6, 22.4, 1.5, 1.2, 0.9);
    s.put('lifeguard', 45.5, 25.0, -0.2);

    // Palms, parasols, loungers, flamingos, brittle sandcastles
    for (const [i, x] of [-58, -42, -29, -11, -1, 7, 24, 41, 50, 59, 67].entries()) {
      s.put(i % 2 ? 'palm_a' : 'palm_b', x, 20.8 + (i % 3) * 1.1, i * 1.7, 0.9 + r() * 0.2);
    }
    for (const [i, x] of [-36, -23, -5, 18, 43, 52, 58].entries()) {
      const z = 24.4 + (i % 2) * 1.1;
      this.add('parasol', x, z);
      this.add(i % 2 ? 'lounger' : 'deckchair', x + 1.4, z + 0.2, { ry: (r() - 0.5) * 0.4 });
      this.add('towel', x - 1.3, z);
    }
    for (const [cx, cz] of [[-26, 25.2], [-8, 25.4], [25, 25.6], [49, 25.8], [56, 24.6]] as const) {
      this.brittle('castle', cx, cz, cx * 0.4, 0.6, 0xe2c88f);
      this.add('bucket', cx + 1.1, cz - 0.3);
      this.add('spade', cx - 1.0, cz + 0.3);
    }
    this.brittle('sandman', 4.5, 24.2, 0.1, 0.6, 0xe2c88f);
    this.add('flamingo', 22, 31.8, { y: Z_SEA + 0.08 });
    this.add('flamingo', -8, 32.2, { y: Z_SEA + 0.08 });
    this.add('beachball', 2.0, 24.6);
    this.add('beachball', 47.0, 24.0);
    this.tune('boombox', -12.6, 22.8, 'z_cove', { ry: -0.3 });
    this.garland([[-19.2, 23.0], [-12.2, 23.0], [18, 23.0], [28, 23.0]], 3.3);
    for (let i = 0; i < 14; i++) {
      this.add(i % 3 === 0 ? 'starfish' : 'shell', -60 + i * 9.2, 26.2 + (i % 2) * 0.7);
    }
    // Floating buoy line marking sea limits
    for (const x of [-66, -54, -38, -22, -6, 24, 38, 52, 66]) {
      const buoy = part('buoy');
      buoy.position.set(x, Z_SEA - 0.25, 43.2);
      this.scene.add(buoy);
    }
    this.lamps([-19, 21.8], [6, 21.8], [26, 21.8], [46, 21.8], [60, 21.8]);
  }

  // ---------------------------------------------------------------- 4. Bubble Plaza & Kiez (E)
  protected override plaza() {
    const s = this.scenery;

    // Clock Tower (46, -40) — tight 3.4×3.4 base collider + hanging bell mesh!
    s.put('clock_tower', Z_TOWER.x, Z_TOWER.z, 0, 1, 0, false);
    solid(Z_TOWER.x, 5.0, Z_TOWER.z, 3.4, 10.0, 3.4);
    this.bellMesh = part('bell');
    this.bellMesh.position.set(Z_TOWER.x, 7.6, Z_TOWER.z + 1.9);
    this.bellMesh.scale.setScalar(1.1);
    this.scene.add(this.bellMesh);
    this.bell = this.bellMesh;
    s.model(new Model().cyl(0.025, 0.025, 6.2, 0xd9b982, 0, 4.1).ball(0.09, P.red, 0, 0.95), Z_TOWER.x, Z_TOWER.z + 2.15, 0, 0);

    s.put('planter', 22.8, -24.0);
    s.put('planter', 33.4, -24.0);
    this.bench(24.5, -22.5, 0);
    this.bench(31.8, -22.5, 0);
    this.crate(31.8, -25.6, -0.2, 'potion_jar', 5);
    this.crate(24.2, -25.8, 0.25, 'bubblegun', 4);
    this.lamps([24, -28], [33, -28]);
    // Bubble Lab (28, -30) — doorway faces +z, cauldron front-right at (29.95, -28.55)
    s.put('bubble_lab', Z_LAB.x, Z_LAB.z, 0, 1, 0, false);
    solid(Z_LAB.x - 0.75, 2.2, Z_LAB.z - 0.45, 4.2, 4.4, 3.8);
    solidCyl(Z_LAB.cx, 0.45, Z_LAB.cz, 0.68, 0.9);
    this.crate(25.2, -27.2, 0.25, 'potion_jar', 5);
    this.add('bubblegun', 26.8, -26.8);
    this.add('brain_jelly', 31.4, -27.4);

    // Garlic Stand (18, -22) — kids walk cleanly under the awning!
    s.put('garlic_stand', 18, -22, 0, 1, 0, false);
    solid(18, 1.5, -23.4, 4.9, 3.0, 0.45);
    solid(18, 0.52, -21.2, 4.6, 1.04, 0.65);
    this.row(['garlic_bread', 'garlic_bread', 'brain_jelly', 'potion_jar', 'garlic_bread'], 18, -21.1, 1.05, 'tendera', 3.4);

    // Späti Kiosk (36, -12) — exact core & crate-bench colliders!
    s.put('spati_kiosk', 36, -12, 0, 1, 0, false);
    solid(36, 1.6, -12.47, 6.4, 3.2, 4.4);
    solid(34.38, 0.38, -9.85, 2.5, 0.76, 0.56);
    this.add('menuboard', 39.8, -9.2, { ry: -0.2 });

    // Disco Stage (48, 4) — flat walkable deck top y = 0.22 + speaker colliders + spinning discoBall!
    const dx = Z_DISCO.x, dz = Z_DISCO.z;
    s.put('disco_stage', dx, dz, 0, 1, 0, false);
    mound(dx, 0, dz, 2.7, 2.1, 0.22, 0.22);
    solid(dx - 2.3, 1.4, dz - 1.6, 0.85, 2.8, 0.85);
    solid(dx + 2.3, 1.4, dz - 1.6, 0.85, 2.8, 0.85);
    const db = new THREE.Group();
    db.position.set(dx, 3.25, dz + 0.1);
    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      new THREE.MeshBasicMaterial({ color: 0xeaf6ff })
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8df0, transparent: true, opacity: 0.26, depthWrite: false })
    );
    db.add(sphere, halo);
    this.scene.add(db);
    this.discoBall = db;
    this.tune('boombox', dx - 2.6, dz + 2.6, 'z_disco', { ry: 0.4 });
    this.garland([[dx - 5, dz - 2.6], [dx + 5, dz - 2.6]], 3.8);

    // Rainbow walk-on giant piano at PIANO = (22, -15)
    this.keyboard();

    // Circular Fountain at FOUNTAIN = (26, 6, r: 2.0, y: 0.4) + soap!
    s.put('fountain', FOUNTAIN.x, FOUNTAIN.z, 0, 0.94, 0, false);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2, q = 2.05;
      solid(FOUNTAIN.x + Math.sin(a) * q, 0.32, FOUNTAIN.z + Math.cos(a) * q, 1.05, 0.65, 0.34, a);
    }
    solidCyl(FOUNTAIN.x, 0.9, FOUNTAIN.z, 0.32, 1.8);
    this.add('soap', FOUNTAIN.x + 2.4, FOUNTAIN.z + 1.6);

    // Zombie Statue at STATUE = (34, -6) (for `king` hat task!)
    s.put('zombie_statue', STATUE.x, STATUE.z, 0, 1, 0, true);
    this.add('crown', STATUE.x + 1.8, STATUE.z + 0.8);
    this.add('z_hat', STATUE.x - 1.8, STATUE.z + 0.8);

    // Bouncy Castle in Bubble Plaza (56, -8)
    {
      const hx = 56, hz = -8;
      s.put('hinchable', hx, hz, 0, 1, 0, false);
      solid(hx, 0.3, hz, 5.4, 0.6, 4.5);
      solid(hx, 0.18, hz + 2.62, 4.6, 0.36, 0.44);
      for (const q of [1, -1]) solid(hx + q * 2.8, 1.3, hz, 0.4, 2, 4.4);
      solid(hx, 1.3, hz - 2.3, 5.4, 2, 0.4);
      for (const q of [1, -1]) for (const k of [1, -1]) solidCyl(hx + q * 2.8, 1.3, hz + k * 2.3, 0.45, 2.6);
      this.bouncy.push({ x: hx, z: hz, w: 2.5, d: 2.1, y: 0.6 });
    }

    // Football Pitch + West-Opening Goal at GOAL = (64.5, -44, w: 5)
    const pitch = new Model(), ln = (px: number, pz: number, w: number, d: number) => pitch.box(w, 0.02, d, P.white, px, 0, pz);
    ln(57.5, -39, 14, 0.14); ln(57.5, -49, 14, 0.14); ln(50.5, -44, 0.14, 10); ln(64.5, -44, 0.14, 10);
    ln(57.5, -44, 0.14, 10); ln(60.5, -44, 0.14, 6.2); ln(62.5, -47.1, 4.0, 0.14); ln(62.5, -40.9, 4.0, 0.14);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * PI * 2;
      pitch.box(0.54, 0.02, 0.14, P.white, 57.5 + Math.cos(a) * 1.5, 0, -44 + Math.sin(a) * 1.5, 0, -a + H, 0);
    }
    s.model(pitch, 0, 0, 0, 0.015);
    s.put('goal', GOAL.x + 0.55, GOAL.z, 0, 1, 0, false);
    solid(GOAL.x + 1.12, 1, GOAL.z, 0.1, 2, GOAL.w);
    solid(GOAL.x + 0.55, 1, GOAL.z + GOAL.w / 2, 1.1, 2, 0.1);
    solid(GOAL.x + 0.55, 1, GOAL.z - GOAL.w / 2, 1.1, 2, 0.1);
    this.add('football', 57.5, -44);
    this.add('football', 59.5, -41.5);

    // Basketball hoop & skate ramps
    s.put('hoop', 59, -27, -H, 1, 0, false);
    solidCyl(59, 1.3, -27, 0.12, 2.6);
    this.add('volleyball', 56, -27);
    this.ramp(56, -34, H);
    this.ramp(62, -34, -H);
    this.pair('skateboard', 'scooter', 58.2, -31.8, 0.4, 1.1);
    this.add('cone', 58.5, -34.6);

    // 3 ringable cottage doors along east Kiez street
    for (const [x, who] of [[52, 'pepa'], [60, 'curro'], [68, 'paqui']] as const) {
      s.model(new Model()
        .box(2.8, 3.0, 1.2, 0xe8dfd0, 0, 1.5, 0)
        .box(3.1, 0.28, 1.5, 0xb87654, 0, 3.05, 0.08)
        .box(1.3, 2.15, 0.14, 0x4b7780, 0, 1.08, 0.62)
        .box(0.22, 0.34, 0.09, 0xf2c12e, 0.92, 1.2, 0.66), x, -16, 0, 0);
      solid(x, 1.5, -16, 2.8, 3.0, 1.2);
      this.doors.push({ x, z: -14.9, y: 1.2, who });
    }

    // Tin can stand with 10 stacked cans at (66, 2)
    s.put('canstand', 66, 2);
    for (let l = 0; l < 4; l++) {
      for (let i = 0; i < 4 - l; i++) {
        this.add('can', 66 + (i - (3 - l) / 2) * 0.245, 2, { y: 0.82 + l * 0.268 });
      }
    }
    this.add('football', 64.5, 3.6);
    this.add('volleyball', 67.5, 3.6);

    // Altglas recycling igloos, hydrants, planters, benches & lamps
    for (const [k, x] of [['igloo_green', 46.5], ['igloo_yellow', 48.3], ['igloo_blue', 50.1]] as const) {
      s.put(k, x, -15.6, 0, 1, 0);
    }
    for (const [hx, hz] of [[15, -10.5], [32, -8.5], [52, -10.5], [22, 14]] as const) this.hydrant(hx, hz);
    for (const [px, pz] of [[15, -20], [31, -20], [43, -15], [44, 10], [22, 10], [60, -21]] as const) s.put('planter', px, pz);
    this.bench(21, -7.8, 0);
    this.bench(39, -7.8, 0);
    this.bench(22, 10.6, PI);
    this.bench(42, 8.8, PI);
    this.lamps([17, -4.6], [30, -4.6], [44, -4.6], [58, -4.6], [22, 14], [40, 14], [54, 14], [42, -26], [54, -22]);
    this.add('pfandflasche', 45.6, -13.6);
    this.add('pfandflasche', 47.4, -13.8);
    this.add('bubblegun', 33.0, -4.0);
    this.add('balloonWater', 35.0, -4.0);
  }

  // ---------------------------------------------------------------- 5. West Park (Swings, Playground, TRACK, Dominoes, Pond Bridge)
  private westPark() {
    const s = this.scenery;
    this.swingSet(-24, 18, 0);
    this.seesawAt(-38, 16, 0);
    this.roundaboutAt(-31, 18, 0);
    this.trampolineAt(TRAMPOLINE.x, TRAMPOLINE.z, 0);
    this.slideAt(-18, 17.6, 0);
    for (const [hx, hz, ry] of [[-29, 14.5, 0.4], [-37, 13.5, -0.5]] as const) {
      const h = part('springhorse');
      h.position.set(hx, 0, hz);
      h.rotation.y = ry;
      this.scene.add(h);
      solidCyl(hx, 0.3, hz, 0.3, 0.6);
      this.horses.push(h);
    }

    // Pedal-car circuit TRACK = { x: -46, z: 6, rx: 7.5, rz: 4.5, w: 2.6 }
    const T = TRACK, tm = new Model();
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * PI * 2, c = i % 2 ? P.red : P.white;
      for (const q of [1, -1]) {
        const rx = T.rx + (q * T.w) / 2, rz = T.rz + (q * T.w) / 2;
        tm.box(q > 0 ? 0.96 : 0.58, 0.07, 0.24, c, Math.cos(a) * rx, 0.02, Math.sin(a) * rz, 0, Math.atan2(rx * Math.sin(a), rz * Math.cos(a)) + H, 0);
      }
    }
    for (let i = 0; i < 10; i++) {
      tm.box(0.24, 0.02, 0.24, i % 2 ? P.white : P.dark, -0.12 + (i % 2) * 0.24, 0, T.rz - T.w / 2 + 0.2 + Math.floor(i / 2) * 0.48)
        .box(0.24, 0.02, 0.24, i % 2 ? P.dark : P.white, -0.12 + (i % 2) * 0.24, 0, T.rz - T.w / 2 + 0.44 + Math.floor(i / 2) * 0.48);
    }
    s.model(tm, T.x, T.z, 0, 0.015);
    for (const [tx, tz] of [[T.x - 2, T.z], [T.x + 2, T.z]] as const) {
      this.add('tyre', tx, tz);
      this.add('tyre', tx, tz, { y: 0.25 });
    }
    this.add('cone', T.x - T.rx, T.z);
    this.add('cone', T.x + T.rx, T.z);
    this.add('helmet', T.x - 2, T.z + T.rz + 2.2);

    // 16 Dominoes line
    this.stand(
      Array.from({ length: 16 }, (_, i) => this.add('domino', -59 + i * 0.62, 16.5 + Math.sin(i * 0.5) * 0.14, { ry: H })),
      'domino'
    );

    // Duck pond rocks, reeds & wooden arched footbridge across the pond
    const rng = seeded(12);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * PI * 2 + 0.15;
      if (Math.abs(Math.cos(a)) < 0.24) continue; // keep north & south bridge approaches clear!
      const rx = Z_POND.x + Math.cos(a) * Z_POND.rx * 1.04, rz = Z_POND.z + Math.sin(a) * Z_POND.rz * 1.06;
      s.put(i % 3 ? 'rock_a' : 'rock_b', rx, rz, i, 0.72 + rng() * 0.45, heightAt(rx, rz), i % 3 === 0);
      if (i % 4 === 1) s.put('reeds', Z_POND.x + Math.cos(a) * Z_POND.rx * 0.88, Z_POND.z + Math.sin(a) * Z_POND.rz * 0.88, i);
    }
    const bm = new Model();
    for (let i = 0; i < 14; i++) {
      const u = i / 13, bz = Z_POND.z - 4.4 + u * 8.8, by = 0.28 * Math.sin(u * PI) + 0.06;
      bm.box(2.1, 0.09, 0.62, i % 2 ? P.woodPale : 0xc49a6c, Z_POND.x, by - 0.04, bz);
    }
    for (const q of [-1, 1]) {
      for (const pz of [-3.6, -1.2, 1.2, 3.6]) {
        bm.cyl(0.06, 0.06, 0.85, P.woodDark, Z_POND.x + q * 0.98, 0.45, Z_POND.z + pz);
      }
    }
    s.model(bm, 0, 0, 0, 0);
    solid(Z_POND.x, 0.26, Z_POND.z, 2.1, 0.14, 5.2);
    this.slope([Z_POND.x, 0, Z_POND.z - 4.8], [Z_POND.x, 0.3, Z_POND.z - 2.6], 2.1);
    this.slope([Z_POND.x, 0, Z_POND.z + 4.8], [Z_POND.x, 0.3, Z_POND.z + 2.6], 2.1);
    this.add('bread', Z_POND.x + 2.8, Z_POND.z - 3.9);
    this.add('duck', Z_POND.x - 2.4, Z_POND.z - 3.8);
    this.add('boat', Z_POND.x + 1.8, Z_POND.z, { y: Z_POND.y + 0.08 });

    // Park trees, benches & lamps
    for (const [tx, tz] of [[-64, 10], [-61, 18], [-44, 19.5], [-16, 13.5], [-10, 15]] as const) {
      s.put('tree_round', tx, tz, tx * 0.9, 1.0);
    }
    this.bench(-48, 12.6, 0);
    this.bench(-32, 8.2, -H);
    this.bench(-14, 10.6, PI);
    this.lamps([-54, 13.5], [-38, 11.2], [-20, 13.2], [-10, 13.5]);
  }

  // ---------------------------------------------------------------- Dynamic Interactive Sets
  private interactiveSets() {
    const s = this.scenery;

    // 4 Alarm Pads (always hard=false, flat walkable!)
    this.alarmPads = [];
    for (const [ax, az] of Z_ALARM_PADS) {
      const ay = heightAt(ax, az);
      s.put('alarm_pad', ax, az, 0, 1, ay, false);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.92, 24).rotateX(-H),
        new THREE.MeshBasicMaterial({ color: 0xffc84a, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
      );
      ring.position.set(ax, ay + 0.14, az);
      ring.renderOrder = 2;
      this.scene.add(ring);
      this.alarmPads.push({ x: ax, z: az, mesh: ring });
    }

    // 4 Siren Posts + orange-red beacon spheres
    this.sirenBeacons = [];
    for (const [sx, sz] of Z_SIRENS) {
      const sy = heightAt(sx, sz);
      s.put('siren_post', sx, sz, 0, 1, sy, true);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xff5a2c })
      );
      beacon.position.set(sx, sy + 2.28, sz);
      this.scene.add(beacon);
      this.sirenBeacons.push(beacon);
    }

    // 3 Balloon Refill Pumps
    for (const [px, pz] of Z_PUMPS) {
      s.put('balloon_pump', px, pz, 0, 1, heightAt(px, pz), true);
      this.crate(px + 1.15, pz + 0.25, 0.2, 'balloonWater', 4);
    }

    // 7 Jack-o'-Lanterns with initially hidden warm inner glow orbs
    this.lanternGlows = [];
    for (const [lx, lz] of Z_LANTERNS) {
      const ly = heightAt(lx, lz);
      s.put('jack_lantern', lx, lz, lx * 0.5, 1, ly, true);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffcc44 })
      );
      orb.position.set(lx, ly + 0.28, lz);
      orb.visible = false;
      this.scene.add(orb);
      this.lanternGlows.push(orb);
    }
  }

  private clutter() {
    for (const [x, z, r, ids] of ZOMBIE_DROBIAZGI) {
      const l = ids.split(' ') as PropId[], big = l.length > 4 ? 1.25 : 1;
      l.forEach((id, i) => {
        const a = i * (l.length > 2 ? (PI * 2) / l.length : PI) + x * 1.3 + z;
        const k = r * big * (0.75 + (i % 3) * 0.16);
        this.add(id, x + Math.sin(a) * k, z + Math.cos(a) * k, { ry: a * 1.7 });
      });
    }
    for (const [x, z, on, who] of ZOMBIE_STOLIKI) this.table(x, z, who, [H, -H], on);
  }

  protected override edges() {
    const s = this.scenery, r = seeded(33);
    // Visible wooden perimeter fences along east/west/north edges (world physics bounds in terrain.ts B!)
    for (const side of [-1, 1]) {
      const fx = side * 73.2;
      this.rail(fx, -57, fx, -4.5, 'plot');
      this.rail(fx, 3.5, fx, 21.5, 'plot');
      for (const rz of [-3.2, -0.5, 2.0]) this.add('valla', fx - side * 0.5, rz, { ry: H });
      this.add('cone', fx - side * 1.2, -3.5);
      this.add('cone', fx - side * 1.2, 2.4);
    }
    this.rail(-73, -57, 73, -57, 'plot');

    // Perimeter trees framing the whole island skyline
    for (let x = -72; x <= 72; x += 4.6) {
      const id = x < -16 ? (r() < 0.4 ? 'spooky_tree' : 'tree_pine') : 'tree_round';
      s.put(id, x + r() * 1.0, -58.6 - r() * 0.9, r() * PI * 2, 1.0 + r() * 0.35);
    }
    for (let z = -54; z <= 20; z += 4.8) {
      if (z > -4.8 && z < 3.6) continue;
      s.put(z < -12 ? 'tree_pine' : 'tree_round', -74.6 - r() * 0.8, z + r() * 0.8, r() * PI * 2, 0.95 + r() * 0.3);
      s.put('tree_round', 74.6 + r() * 0.8, z + r() * 0.8, r() * PI * 2, 0.95 + r() * 0.3);
    }
    for (const z of [-46, -32, -18, 10, 18]) {
      s.put('bush_green', -71.5, z, z);
      s.put('bush_pink', 71.5, z, z + 1);
    }
  }
}
