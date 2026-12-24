import * as THREE from 'three';
import { toon } from '@kids/core/look';
import { kPart } from '../assets';
import type { StageDef, StageCtx, TrackPoint } from '../stage-types';

const PI = Math.PI;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Toy Room Speedway — Mario Kart Ribbon Road style!
 * Shrunk to toy size inside a giant colorful bedroom: starts on the city-rug speedway,
 * weaves under giant wooden-block castle arches, climbs onto a 9.5m elevated toy-block
 * viaduct, rockets through a giant cardboard/block tunnel, swoops down around an
 * erupting toy volcano with dinosaurs & lava sparks, and passes giant crayons,
 * bath-tub corner, dollhouse, giant teddy, and an animated wooden toy train!
 */
const POINTS: TrackPoint[] = [
  [-20, 0.0, 44, 0.0],     // 0: City-rug speedway start/finish straight
  [22, 0.0, 44, -0.04],    // 1: Under giant wooden-block castle arch
  [54, 0.8, 32, -0.18],    // 2: Sweeping SE turn past drum & spinning top
  [64, 3.8, 2, -0.18],     // 3: Climbing wooden-block ramp past giant dollhouse
  [52, 8.0, -28, -0.14],   // 4: Entering elevated North Toy-Block Viaduct
  [24, 9.5, -44, -0.04],   // 5: Elevated Toy-Block Viaduct (9.5m) past giant bookshelf
  [-16, 9.5, -44, 0.0],    // 6: Giant Cardboard/Block Tunnel on viaduct (9.5m)
  [-48, 8.2, -32, -0.14],  // 7: Viaduct exit overlooking giant bunk bed & volcano
  [-64, 4.2, -10, -0.18],  // 8: Downhill wrap around the erupting toy volcano!
  [-52, 1.0, 12, 0.14],    // 9: S-bend skirting volcano dino valley
  [-60, 0.2, 34, -0.18],   // 10: Sweeping SW bend past blue bath-tub corner & crayons
  [-42, 0.0, 44, -0.12],   // 11: Final turn back onto the city-rug speedway
];

const VOLCANO_X = -32;
const VOLCANO_Z = -4;
const TUB_X = -82;
const TUB_Z = 34;

export const TOYS_STAGE: StageDef = {
  id: 'toys',
  icon: '🧸',
  name: {
    es: 'Cuarto de Juguetes',
    pl: 'Pokój Zabawek',
    en: 'Toy Room Speedway',
  },
  subtitle: {
    es: 'Bloques gigantes, tren y volcán en erupción',
    pl: 'Wielkie klocki, kolejka i wulkan',
    en: 'Giant blocks, toy train & erupting volcano',
  },
  song: 'chip',
  halfWidth: 6.8,
  wallMargin: 2.2,
  grip: 0.94,
  offroadDrag: 0.78,
  roadStyle: 'toyroad',
  sky: {
    up: 0xffe9c7,
    down: 0xe6c7a1,
    sun: 0xfff5dc,
    fog: 0xd6e8f2,
    night: 0.08,
  },
  ground: 0xdcb88a,
  road: 0x4b5163,
  roadAlt: 0x565d70,
  curbA: 0xe84d46,
  curbB: 0xf7cf46,
  bridgeColor: 0xe8584c,
  pierColor: 0x3b86d1,
  color: '#ff9248',
  points: POINTS,
  bridges: [[0.33, 0.72]],
  boosts: [
    [0.07, 0],
    [0.25, -1.4],
    [0.43, 0],
    [0.60, 1.2],
    [0.78, -1.2],
    [0.92, 0],
  ],
  ramps: [
    [0.36, 0, 10.4],
    [0.69, 0, 11.2],
    [0.85, -1.2, 9.6],
  ],
  itemRows: [0.14, 0.45, 0.78, 0.94],

  terrain(x, z) {
    // 1. Volcanic rocky play-mound rising up inside the west infield!
    const vDist = Math.hypot(x - VOLCANO_X, z - VOLCANO_Z);
    if (vDist < 24) {
      const t = 1 - smoothstep(4.5, 24, vDist);
      const y = t * t * 7.8;
      const color = vDist < 12 ? 0x6b5c62 : vDist < 18 ? 0x8a7260 : 0x7fb356;
      return { y, color, slopeColor: 0x4c4048 };
    }

    // 2. Blue plastic bath-tub water corner on the South-West!
    const tubDist = Math.hypot(x - TUB_X, z - TUB_Z);
    if (tubDist < 15.5) {
      const k = 1 - smoothstep(10.5, 15.5, tubDist);
      return {
        y: -1.4 * k,
        color: tubDist < 13.5 ? 0x76c4eb : 0xa5ddf5,
        slopeColor: 0x52a6d6,
      };
    }

    // 3. Raised colorful toy-block perimeter shelves near the bedroom walls
    const edgeX = Math.max(0, Math.abs(x) - 76);
    const edgeZ = Math.max(0, Math.abs(z) - 58);
    const edge = Math.max(edgeX, edgeZ);
    if (edge > 0) {
      const step1 = smoothstep(0, 6, edge) * 3.8;
      const step2 = smoothstep(10, 18, edge) * 4.4;
      const band = ((Math.floor(x / 12) + Math.floor(z / 12)) % 4 + 4) % 4;
      const shelfColors = [0xf2c66d, 0x8cc785, 0x7cb6e6, 0xf29688];
      return {
        y: step1 + step2,
        color: edge > 8 ? shelfColors[band] : 0xdcb88a,
        slopeColor: 0xc2925e,
      };
    }

    // 4. Colorful inlaid green grass play-rug zone in the center-east infield
    const inRug = x > -6 && x < 48 && z > -24 && z < 26;
    if (inRug) {
      const border = Math.min(x + 6, 48 - x, z + 24, 26 - z);
      if (border < 1.6) return { y: 0.04, color: 0xd8483f };
      if (border < 2.6) return { y: 0.04, color: 0xf4ead2 };
      const plaid = ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0) ? 0x86be62 : 0x7cb359;
      return { y: 0.03, color: plaid };
    }

    // 5. Pastel circular music play-mat on the South-East
    const mDist = Math.hypot(x - 74, z - 36);
    if (mDist < 17) {
      const ring = Math.floor(mDist / 3.5) % 4;
      const cols = [0xf6c9d6, 0xfdeecb, 0xbfe3da, 0xcdd6f2];
      return { y: 0.02, color: cols[ring] };
    }

    // 6. Warm oak wooden floor planks everywhere else
    const plank = Math.floor(z / 3.2) % 2 === 0 ? 0xdcb88a : 0xd3aa78;
    return { y: 0.0, color: plank, slopeColor: 0xb68a58 };
  },

  build(ctx: StageCtx) {
    // 1. Towering Giant Bedroom Enclosure (42m+ pastel striped walls + wainscoting + window!)
    buildBedroomEnclosure(ctx);

    // 2. Giant Wooden-Block Castle Arches, Cardboard Tunnel & Colorful Block Guardrails!
    ctx.addArch(0.08, {
      style: 'blocks',
      color: 0xe84d46,
      accent: 0xf7cf46,
      bannerColor: 0x3b86d1,
      height: 6.8,
      thickness: 1.15,
    });
    ctx.addArch(0.28, {
      style: 'blocks',
      color: 0x3b86d1,
      accent: 0x62b858,
      bannerColor: 0xf7cf46,
      height: 6.8,
      thickness: 1.15,
    });
    ctx.addArch(0.88, {
      style: 'blocks',
      color: 0xf7cf46,
      accent: 0xe84d46,
      bannerColor: 0x62b858,
      height: 6.6,
      thickness: 1.1,
    });

    // Giant cardboard/wooden-block vaulted tunnel along the elevated north viaduct!
    ctx.addTunnel(0.48, 0.58, {
      color: 0xc99359,
      height: 6.2,
      lanterns: true,
    });

    // Colorful wooden-block guardrails framing the curves
    ctx.addGuardrail(0.01, 0.32, 0, {
      style: 'blocks',
      color: 0xe8584c,
      accent: 0xf7cf46,
      height: 1.1,
    });
    ctx.addGuardrail(0.73, 0.99, 0, {
      style: 'blocks',
      color: 0x3b86d1,
      accent: 0x62b858,
      height: 1.1,
    });

    // 3. Erupting Giant Toy Volcano + Glowing Lava Crater + Dinosaurs & Palms!
    buildVolcanoZone(ctx);

    // 4. Animated Wooden Toy Train chugging around a dedicated infield oval!
    buildAnimatedToyTrain(ctx);

    // 5. Giant Bedroom Furniture Landmarks (Bunk Bed, Bookshelf, Dollhouse, Giant Teddy)
    buildBedroomFurniture(ctx);

    // 6. Toy-Block Castles, City Rug Props, Crayons, Drum, Spinning Top & Bath-Tub Corner!
    buildToyZonesAndProps(ctx);

    // 7. Giant Living Toy Spectators cheering beside the track!
    buildToySpectators(ctx);
  },
};

function buildBedroomEnclosure(ctx: StageCtx) {
  const wallH = 44;
  const wallW = 228;
  const wallD = 184;
  const northZ = -88;
  const southZ = 92;
  const westX = -112;
  const eastX = 112;

  const wallA = toon({ color: 0xb9d6e6 });
  const wallB = toon({ color: 0xc9e1ee });
  const skirtMat = toon({ color: 0xf8f3e8 });
  const railMat = toon({ color: 0xe7dcc6 });
  const skyGlowMat = new THREE.MeshBasicMaterial({ color: 0xd8f1ff });
  ctx.trackDisposable(wallA, wallB, skirtMat, railMat, skyGlowMat);

  // Striped pastel North wall (with bright window opening at x = 6, y = 12..40)
  const stripeW = 14;
  const stripeGeo = new THREE.BoxGeometry(stripeW, wallH, 1.4);
  ctx.trackDisposable(stripeGeo);
  for (let x = westX + stripeW * 0.5; x < eastX; x += stripeW) {
    if (x > -18 && x < 30) continue; // Window bay
    const m = new THREE.Mesh(stripeGeo, Math.round(x / stripeW) % 2 === 0 ? wallA : wallB);
    m.position.set(x, wallH * 0.5, northZ);
    ctx.add(m);
  }
  // Wall below & above window bay + sunny glowing window sky pane
  const underWinGeo = new THREE.BoxGeometry(48, 12, 1.4);
  const winGlowGeo = new THREE.PlaneGeometry(44, 34);
  ctx.trackDisposable(underWinGeo, winGlowGeo);
  const underWin = new THREE.Mesh(underWinGeo, wallA);
  underWin.position.set(6, 6, northZ);
  ctx.add(underWin);
  const winGlow = new THREE.Mesh(winGlowGeo, skyGlowMat);
  winGlow.position.set(6, 28, northZ - 1.2);
  ctx.add(winGlow);

  // Giant Bedroom Window (`okno_olb`) framed cleanly on the North wall!
  ctx.put('okno_olb', 6, 13.5, northZ + 1.0, 0, 1.65);

  // South, West & East towering 44m walls
  const southGeo = new THREE.BoxGeometry(wallW, wallH, 1.4);
  const sideGeo = new THREE.BoxGeometry(1.4, wallH, wallD);
  ctx.trackDisposable(southGeo, sideGeo);

  const southWall = new THREE.Mesh(southGeo, wallB);
  southWall.position.set(0, wallH * 0.5, southZ);
  ctx.add(southWall);

  const westWall = new THREE.Mesh(sideGeo, wallA);
  westWall.position.set(westX, wallH * 0.5, 2);
  ctx.add(westWall);

  const eastWall = new THREE.Mesh(sideGeo, wallB);
  eastWall.position.set(eastX, wallH * 0.5, 2);
  ctx.add(eastWall);

  // Crisp cream wainscoting baseboards & molding rails wrapping all 4 walls!
  const baseNSGeo = new THREE.BoxGeometry(wallW, 6.4, 1.8);
  const trimNSGeo = new THREE.BoxGeometry(wallW, 0.75, 2.3);
  const baseEWGeo = new THREE.BoxGeometry(1.8, 6.4, wallD);
  const trimEWGeo = new THREE.BoxGeometry(2.3, 0.75, wallD);
  ctx.trackDisposable(baseNSGeo, trimNSGeo, baseEWGeo, trimEWGeo);

  for (const z of [northZ + 0.9, southZ - 0.9]) {
    const b = new THREE.Mesh(baseNSGeo, skirtMat);
    b.position.set(0, 3.2, z);
    const tr = new THREE.Mesh(trimNSGeo, railMat);
    tr.position.set(0, 6.6, z);
    ctx.add(b);
    ctx.add(tr);
  }
  for (const x of [westX + 0.9, eastX - 0.9]) {
    const b = new THREE.Mesh(baseEWGeo, skirtMat);
    b.position.set(x, 3.2, 2);
    const tr = new THREE.Mesh(trimEWGeo, railMat);
    tr.position.set(x, 6.6, 2);
    ctx.add(b);
    ctx.add(tr);
  }
}

function buildVolcanoZone(ctx: StageCtx) {
  const vy = ctx.terrainY(VOLCANO_X, VOLCANO_Z);
  const vScale = 2.45;
  // Giant erupting toy volcano perched proudly atop the sculpted rocky mound!
  ctx.put('wulkan', VOLCANO_X, vy - 0.8, VOLCANO_Z, 0.35, vScale);

  // Glowing molten lava crater disc pulsing at the summit!
  const craterY = vy - 0.8 + 3.45 * vScale;
  const lavaGeo = new THREE.CircleGeometry(3.2, 24);
  lavaGeo.rotateX(-PI / 2);
  const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff6b24 });
  ctx.trackDisposable(lavaGeo, lavaMat);
  const lava = new THREE.Mesh(lavaGeo, lavaMat);
  lava.position.set(VOLCANO_X, craterY, VOLCANO_Z);
  ctx.add(lava);

  // Outer glowing magma ring
  const glowRingGeo = new THREE.RingGeometry(2.8, 4.1, 24);
  glowRingGeo.rotateX(-PI / 2);
  const glowRingMat = new THREE.MeshBasicMaterial({ color: 0xffc83d, side: THREE.DoubleSide });
  ctx.trackDisposable(glowRingGeo, glowRingMat);
  const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
  glowRing.position.set(VOLCANO_X, craterY - 0.08, VOLCANO_Z);
  ctx.add(glowRing);

  // Erupting red/orange/gold lava sparks shooting skyward!
  ctx.addEmitter(VOLCANO_X, craterY + 0.3, VOLCANO_Z, {
    color: [0xff3b24, 0xff8424, 0xffd84a],
    rate: 14,
    spread: 5.2,
    up: 12.5,
    size: 0.55,
    life: 1.55,
    grav: 11.0,
  });
  ctx.addEmitter(VOLCANO_X, craterY + 0.6, VOLCANO_Z, {
    color: [0xff551f, 0xffb338],
    rate: 9,
    spread: 3.0,
    up: 16.0,
    size: 0.42,
    life: 1.85,
    grav: 9.8,
  });

  ctx.addAnim((t) => {
    const s = 1 + 0.08 * Math.sin(t * 5.2);
    lava.scale.setScalar(s);
    glowRing.scale.setScalar(1 + 0.05 * Math.cos(t * 4.1));
  });

  // Giant toy dinosaurs (`dinek` / `dinek_f`), eggs (`jajo`) & plastic palms (`palma_plast`)!
  const dinoSpots: [string, number, number, number, number][] = [
    ['dinek', VOLCANO_X - 14, VOLCANO_Z + 10, 0.9, 3.6],
    ['dinek_f', VOLCANO_X + 14, VOLCANO_Z + 12, -0.7, 3.4],
    ['dinek', VOLCANO_X - 11, VOLCANO_Z - 14, 2.2, 3.2],
    ['dinek_f', VOLCANO_X + 13, VOLCANO_Z - 12, -2.1, 3.5],
  ];
  for (const [id, x, z, ry, sc] of dinoSpots) {
    if (ctx.minClearance(x, z) < ctx.def.halfWidth + 2.2) continue;
    addToyFigure(ctx, id, x, ctx.terrainY(x, z), z, ry, sc);
  }

  const eggSpots: [number, number, number][] = [
    [VOLCANO_X - 7, VOLCANO_Z + 15, 2.4],
    [VOLCANO_X - 5.2, VOLCANO_Z + 16.2, 2.0],
    [VOLCANO_X + 9, VOLCANO_Z + 16, 2.3],
    [VOLCANO_X + 10.6, VOLCANO_Z + 14.8, 1.9],
  ];
  for (const [x, z, sc] of eggSpots) {
    ctx.placeOnTerrain('jajo', x, z, x * 0.7, sc, 2.2, 0.28 * sc);
  }

  const palmSpots: [number, number, number][] = [
    [VOLCANO_X - 17, VOLCANO_Z - 4, 2.1],
    [VOLCANO_X - 15, VOLCANO_Z + 16, 1.9],
    [VOLCANO_X + 16, VOLCANO_Z + 4, 2.0],
    [VOLCANO_X + 15, VOLCANO_Z - 16, 1.85],
    [VOLCANO_X - 4, VOLCANO_Z - 18, 2.15],
    [VOLCANO_X + 3, VOLCANO_Z + 18, 1.95],
  ];
  for (const [x, z, sc] of palmSpots) {
    ctx.placeOnTerrain('palma_plast', x, z, x * 1.1, sc, 2.6, 0.22 * sc);
  }
}

function buildAnimatedToyTrain(ctx: StageCtx) {
  // Dedicated infield oval loop on the green city-rug playmat (completely clear of the road!)
  const tcx = 22;
  const tcz = 0;
  const rx = 20;
  const rz = 15;
  const segs = 64;

  const railPts: THREE.Vector3[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * PI * 2;
    const x = tcx + Math.cos(a) * rx;
    const z = tcz + Math.sin(a) * rz;
    railPts.push(new THREE.Vector3(x, ctx.terrainY(x, z) + 0.05, z));
  }
  const curve = new THREE.CatmullRomCurve3(railPts, true);
  const trackLen = curve.getLength();

  // Build wooden toy railway sleepers + bright golden rails!
  const sleeperGeo = new THREE.BoxGeometry(3.2, 0.14, 0.55);
  const sleeperMat = toon({ color: 0xb98452 });
  const railGeo = new THREE.BoxGeometry(0.18, 0.16, 1.85);
  const railMat = toon({ color: 0xeba43a });
  ctx.trackDisposable(sleeperGeo, sleeperMat, railGeo, railMat);

  const nSleepers = Math.round(trackLen / 1.55);
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  for (let i = 0; i < nSleepers; i++) {
    const u = i / nSleepers;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tan);
    const yaw = Math.atan2(tan.x, tan.z);
    const sl = new THREE.Mesh(sleeperGeo, sleeperMat);
    sl.position.set(p.x, p.y + 0.04, p.z);
    sl.rotation.y = yaw;
    ctx.add(sl);

    for (const side of [-1.05, 1.05]) {
      const rl = new THREE.Mesh(railGeo, railMat);
      rl.position.set(p.x + Math.cos(yaw) * side, p.y + 0.16, p.z - Math.sin(yaw) * side);
      rl.rotation.y = yaw;
      ctx.add(rl);
    }
  }

  // Assemble the 3-car animated wooden toy train (`loko_z` + `wagon_za` + `wagon_zb`) with spinning `kolo_z` wheels!
  const trainScale = 1.75;
  const wheelCoords: [number, number, number][] = [
    [-0.62, 0.3, 0.7],
    [0.62, 0.3, 0.7],
    [-0.62, 0.3, -0.7],
    [0.62, 0.3, -0.7],
  ];
  const carIds = ['loko_z', 'wagon_za', 'wagon_zb'] as const;
  const carOffsets = [0, 5.2, 10.0]; // Trailing distance behind locomotive along the curve
  const cars: THREE.Group[] = [];
  const allWheels: THREE.Object3D[] = [];

  for (const id of carIds) {
    const car = new THREE.Group();
    const body = kPart(id);
    car.add(body);
    for (const [wx, wy, wz] of wheelCoords) {
      const w = kPart('kolo_z');
      w.position.set(wx, wy, wz);
      car.add(w);
      allWheels.push(w);
    }
    car.scale.setScalar(trainScale);
    ctx.add(car);
    cars.push(car);
  }

  // Cute toy train station platform & tiny city houses inside the train oval!
  ctx.put('chatka_a', tcx - 7, ctx.terrainY(tcx - 7, tcz - 3), tcz - 3, 0.2, 1.35);
  ctx.put('chatka_b', tcx + 5, ctx.terrainY(tcx + 5, tcz - 4), tcz - 4, -0.35, 1.35);
  ctx.put('chatka_c', tcx - 1, ctx.terrainY(tcx - 1, tcz + 5), tcz + 5, PI + 0.15, 1.35);
  ctx.put('drzewko_plast', tcx - 11, ctx.terrainY(tcx - 11, tcz + 3), tcz + 3, 0.5, 1.5);
  ctx.put('drzewko_plast', tcx + 11, ctx.terrainY(tcx + 11, tcz + 2), tcz + 2, 1.4, 1.45);
  ctx.put('swiatla', tcx - 2, ctx.terrainY(tcx - 2, tcz - 9), tcz - 9, 0.0, 1.4);

  // Puffing white steam clouds over the locomotive chimney!
  const puffGeo = new THREE.SphereGeometry(0.45, 8, 8);
  const puffMat = toon({ color: 0xffffff, transparent: true, opacity: 0.78 });
  ctx.trackDisposable(puffGeo, puffMat);
  const puffs = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(puffGeo, puffMat);
    ctx.add(m);
    return m;
  });

  const trainSpeed = 13.5; // m/s around the oval
  let dist = 0;
  const tmpP = new THREE.Vector3();
  const tmpT = new THREE.Vector3();

  ctx.addAnim((t, dt) => {
    dist = (dist + trainSpeed * dt) % trackLen;
    const wheelSpin = (trainSpeed * dt) / (0.3 * trainScale);
    for (const w of allWheels) w.rotation.x += wheelSpin;

    for (let i = 0; i < cars.length; i++) {
      const s = ((dist - carOffsets[i]) % trackLen + trackLen) % trackLen;
      const u = s / trackLen;
      curve.getPointAt(u, tmpP);
      curve.getTangentAt(u, tmpT);
      cars[i].position.set(tmpP.x, tmpP.y + 0.14, tmpP.z);
      cars[i].rotation.y = Math.atan2(tmpT.x, tmpT.z);
    }

    // Animate cute puffs rising out of the locomotive funnel
    const loco = cars[0];
    const yaw = loco.rotation.y;
    const funnelX = loco.position.x + Math.sin(yaw) * 1.45;
    const funnelZ = loco.position.z + Math.cos(yaw) * 1.45;
    for (let i = 0; i < puffs.length; i++) {
      const ph = ((t * 1.15 + i * 0.25) % 1);
      puffs[i].position.set(
        funnelX - Math.sin(yaw) * ph * 1.8,
        loco.position.y + 3.6 + ph * 3.2,
        funnelZ - Math.cos(yaw) * ph * 1.8
      );
      puffs[i].scale.setScalar(0.5 + ph * 1.15);
    }
  });
}

function buildBedroomFurniture(ctx: StageCtx) {
  // 1. Giant Bunk Bed (`lozko_dol` + `lozko_gora`) + Pillows (`poduszka_olb`) + Giant Teddy (`mis_olb`) in NW corner!
  const bedX = -82;
  const bedZ = -60;
  const bedScale = 1.5;
  const bedY = 0;
  ctx.put('lozko_dol', bedX, bedY, bedZ, 0.12, bedScale);
  ctx.put('lozko_gora', bedX, bedY, bedZ, 0.12, bedScale);
  const mattressY = bedY + 5.25 * bedScale;
  ctx.put('poduszka_olb', bedX - 9, mattressY, bedZ - 7, 0.18, bedScale);
  ctx.put('poduszka_olb', bedX + 5, mattressY, bedZ - 8, 0.04, bedScale);
  ctx.put('mis_olb', bedX - 4, mattressY, bedZ - 1, 0.42, 1.55);

  // 2. Giant Bookshelf (`regal_olb`) + Colossal Books (`ksiazka_a..e`) against the NE bedroom wall!
  const shelfX = 56;
  const shelfZ = -78;
  ctx.put('regal_olb', shelfX, 0, shelfZ, 0, 1.75);

  // Giant stepped stack of colorful books next to the bookshelf!
  const bookIds = ['ksiazka_a', 'ksiazka_b', 'ksiazka_c', 'ksiazka_d', 'ksiazka_e'] as const;
  const bookScale = 2.6;
  for (let stack = 0; stack < 5; stack++) {
    for (let layer = 0; layer <= stack; layer++) {
      const bx = 22 + stack * 4.4;
      const bz = -72 + ((stack + layer) % 2) * 0.6;
      const by = layer * 0.75 * bookScale;
      ctx.put(bookIds[(stack * 2 + layer) % 5], bx, by, bz, (layer - 1) * 0.06, bookScale);
    }
  }
  // Extra giant books resting flat around the room perimeter
  ctx.placeOnTerrain('ksiazka_b', -44, -74, 0.35, 2.8, 4.0);
  ctx.placeOnTerrain('ksiazka_d', 86, -42, -0.5, 2.6, 4.0);

  // 3. Giant Dollhouse (`domek_dol` + `domek_gora` + `domek_dach`) along the East wall facing the climb!
  const houseX = 92;
  const houseZ = 0;
  const houseY = ctx.terrainY(houseX, houseZ);
  const houseScale = 1.55;
  ctx.put('domek_dol', houseX, houseY, houseZ, -PI / 2, houseScale);
  ctx.put('domek_gora', houseX, houseY, houseZ, -PI / 2, houseScale);
  ctx.put('domek_dach', houseX, houseY, houseZ, -PI / 2, houseScale);

  // 4. Giant Toy Chest (`skrzynia`) & Giant Teddy (`mis_olb`) watching over the South straight!
  ctx.placeOnTerrain('skrzynia', 18, 70, PI - 0.15, 2.35, 4.5);
  ctx.placeOnTerrain('mis_olb', -14, 70, PI + 0.25, 1.85, 4.5);
}

function buildToyZonesAndProps(ctx: StageCtx) {
  // 1. Giant Wooden-Block Castles & Arches (`blok_a..f`, `walec_*`, `stozek_*`, `dach_*`, `deska_*`, `luk_*`)
  const castleTowers: [number, number, 'r' | 'b' | 'y' | 'g', number][] = [
    [10, 56, 'r', 1.9],
    [34, 56, 'b', 1.9],
    [48, 52, 'y', 1.75],
    [-32, 58, 'g', 1.85],
    [78, -28, 'r', 2.1],
    [82, 22, 'b', 1.9],
    [-82, -26, 'y', 2.0],
  ];
  const nextCol: Record<'r' | 'b' | 'y' | 'g', 'r' | 'b' | 'y' | 'g'> = {
    r: 'y',
    b: 'r',
    y: 'g',
    g: 'b',
  };
  for (const [tx, tz, c, sc] of castleTowers) {
    if (ctx.minClearance(tx, tz) < ctx.def.halfWidth + 3.0) continue;
    const ty = ctx.terrainY(tx, tz);
    ctx.put(`walec_${c}`, tx, ty, tz, 0, sc);
    ctx.put(`stozek_${nextCol[c]}`, tx, ty + 4.0 * sc, tz, 0, sc * 0.92);
  }

  // Giant wooden-block decorative gate arches beside the start straight & SE turn
  const blockArches: [string, number, number, number, number][] = [
    ['luk_r', 22, 56, 0, 2.2],
    ['luk_b', 74, 18, -PI / 2, 2.1],
    ['luk_y', -36, 58, 0.2, 2.0],
  ];
  for (const [id, x, z, ry, sc] of blockArches) {
    ctx.placeOnTerrain(id, x, z, ry, sc, 3.2);
  }

  // Scattered giant alphabet blocks, planks & roofs along the bedroom floor
  const blockIds = ['blok_a', 'blok_b', 'blok_c', 'blok_d', 'blok_e', 'blok_f'] as const;
  const blockSpots: [number, number, number, number][] = [
    [-8, 56, 0.3, 2.0],
    [-2, 57, -0.2, 1.9],
    [40, 56, 0.4, 2.1],
    [76, -12, 0.5, 2.2],
    [74, 44, -0.3, 2.0],
    [-74, 14, 0.2, 2.1],
    [-16, -64, 0.4, 2.2],
    [10, -64, -0.3, 2.0],
  ];
  blockSpots.forEach(([x, z, ry, sc], i) => {
    const obj = ctx.placeOnTerrain(blockIds[i % blockIds.length], x, z, ry, sc, 3.0);
    if (obj && i % 2 === 0) {
      const topY = ctx.terrainY(x, z) + 2.02 * sc;
      const roofCols = ['dach_r', 'dach_b', 'dach_y', 'dach_g'] as const;
      ctx.put(roofCols[i % 4], x, topY, z, ry, sc * 0.85);
    }
  });
  ctx.placeOnTerrain('deska_r', 66, 48, 0.5, 2.1, 3.2);
  ctx.placeOnTerrain('deska_b', -28, 62, -0.3, 2.1, 3.2);
  ctx.placeOnTerrain('deska_y', 82, -18, 1.2, 2.1, 3.2);
  ctx.placeOnTerrain('deska_g', -76, -18, 0.9, 2.1, 3.2);

  // 2. City-Rug Street Props along the South Speedway (`garaz`, `dystrybutor`, `chatka_*`, `swiatla`, `znak_*`)
  ctx.placeOnTerrain('garaz', -4, 30, 0, 1.4, 3.6);
  ctx.placeOnTerrain('dystrybutor', 5, 31, -0.3, 1.55, 2.6);
  ctx.placeOnTerrain('chatka_a', -24, 30, 0.1, 1.5, 3.2);
  ctx.placeOnTerrain('chatka_c', 36, 30, -0.2, 1.5, 3.2);
  ctx.placeAlong('swiatla', 0.02, -9.0, { scale: 1.45, minExtra: 1.6 });
  ctx.placeAlong('znak_stop', 0.12, 9.0, { scale: 1.45, ryOff: PI, minExtra: 1.6 });
  ctx.placeAlong('znak_p', 0.95, 9.0, { scale: 1.45, minExtra: 1.6 });
  for (const [x, z] of [[12, 31], [-14, 31], [44, 24], [-34, 28]] as [number, number][]) {
    ctx.placeOnTerrain('drzewko_plast', x, z, x * 0.6, 1.45, 2.6);
  }

  // 3. Music & Spinning Top Corner on the South-East (`beben_olb`, `bak_olb`, `pozytywka`, `pajac`)
  ctx.placeOnTerrain('beben_olb', 72, 34, 0.2, 2.25, 4.0);
  ctx.placeOnTerrain('pozytywka', 80, 48, -0.4, 1.75, 4.0);
  ctx.placeOnTerrain('pajac_pudlo', 58, 54, -0.5, 2.2, 3.2);
  ctx.placeOnTerrain('pajac', 58, 54, -0.5, 2.2, 3.2, 1.8);

  // Giant Spinning Top (`bak_olb`) spinning continuously right beside the SE bend!
  const topX = 64;
  const topZ = 48;
  const topY = ctx.terrainY(topX, topZ);
  const topPivot = new THREE.Group();
  topPivot.position.set(topX, topY, topZ);
  const topMesh = kPart('bak_olb');
  topMesh.scale.setScalar(2.35);
  topPivot.add(topMesh);
  ctx.add(topPivot);
  ctx.addAnim((t, dt) => {
    topMesh.rotation.y += dt * 5.2;
    topPivot.rotation.z = Math.sin(t * 2.1) * 0.14;
    topPivot.rotation.x = Math.cos(t * 2.1) * 0.14;
  });

  // 4. Giant Crayons (`kredka_olb_*`), Giant Pencil (`olowek_olb`) & Thread Spools (`szpulka`)!
  const crayons: [string, number, number, number, number][] = [
    ['kredka_olb_r', -64, 54, 0.35, 2.2],
    ['kredka_olb_y', -52, 60, 0.15, 2.2],
    ['kredka_olb_g', -38, 66, -0.2, 2.2],
    ['kredka_olb_b', -74, 48, 0.85, 2.1],
    ['kredka_olb_p', 32, 66, -0.25, 2.1],
    ['kredka_olb_o', -22, 64, 0.08, 2.1],
  ];
  for (const [id, x, z, ry, sc] of crayons) {
    ctx.placeOnTerrain(id, x, z, ry, sc, 3.0, 0.05);
  }
  ctx.placeOnTerrain('olowek_olb', -44, 72, 0.12, 1.85, 4.0, 0.15);
  ctx.placeOnTerrain('szpulka', -68, 22, 0.2, 2.3, 3.0);
  ctx.placeOnTerrain('szpulka', -72, 16, 0.7, 1.9, 3.0);
  ctx.placeOnTerrain('szpulka', 52, 64, 0.1, 2.1, 3.0);

  // 5. Blue Bath-Tub Water Corner (`miska` + translucent water disc + giant rubber ducks & octopus!)
  const tubY = ctx.terrainY(TUB_X, TUB_Z);
  ctx.put('miska', TUB_X, tubY + 1.1, TUB_Z, 0, 12.5);
  const waterGeo = new THREE.CircleGeometry(13.2, 36);
  waterGeo.rotateX(-PI / 2);
  const waterMat = toon({ color: 0x7fd4f0, transparent: true, opacity: 0.68 });
  ctx.trackDisposable(waterGeo, waterMat);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(TUB_X, tubY + 0.95, TUB_Z);
  ctx.add(water);

  // Giant rubber ducks & octopus bobbing happily in the bath-tub!
  const duckA = ctx.put('kaczka', TUB_X - 3.5, tubY + 2.2, TUB_Z - 2, 0.7, 4.2);
  const duckB = ctx.put('kaczka_b', TUB_X + 4.2, tubY + 2.0, TUB_Z + 3.2, -1.1, 3.4);
  const octo = ctx.put('osmiornica', TUB_X + 1.2, tubY + 2.3, TUB_Z - 5.2, 0.2, 3.6);
  ctx.addAnim((t) => {
    duckA.position.y = tubY + 2.2 + Math.sin(t * 2.4) * 0.28;
    duckB.position.y = tubY + 2.0 + Math.cos(t * 2.8 + 1) * 0.24;
    octo.position.y = tubY + 2.3 + Math.sin(t * 2.0 + 2) * 0.22;
    octo.rotation.y = 0.2 + Math.sin(t * 1.1) * 0.35;
  });
}

function buildToySpectators(ctx: StageCtx) {
  // Giant living toy spectators cheering right along the speedway!
  const toyCrowd: [string, number, number, number][] = [
    ['zolnierz', 0.03, -9.2, 2.1],
    ['zolnierz', 0.05, -9.2, 2.1],
    ['robocik', 0.07, -9.2, 2.2],
    ['misio', 0.04, 9.2, 2.2],
    ['kaczka', 0.10, 9.2, 2.1],
    ['osmiornica', 0.16, 9.4, 2.0],
    ['robocik', 0.22, -9.2, 2.3],
    ['misio', 0.26, 9.4, 2.2],
    ['dinek', 0.72, -9.4, 2.4],
    ['dinek_f', 0.76, -9.4, 2.3],
    ['kaczka_b', 0.84, 9.4, 2.2],
    ['zolnierz', 0.92, -9.2, 2.1],
    ['robocik', 0.96, 9.2, 2.2],
  ];

  const bouncers: { obj: THREE.Object3D; baseY: number; phase: number }[] = [];
  toyCrowd.forEach(([id, u, lat, sc], i) => {
    const pt = ctx.atU(u, lat, 0);
    if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 1.5) return;
    const yaw = pt.yaw + (lat > 0 ? -PI / 2 : PI / 2);
    const baseY = ctx.terrainY(pt.x, pt.z);
    const obj = addToyFigure(ctx, id, pt.x, baseY, pt.z, yaw, sc);
    bouncers.push({ obj, baseY: obj.position.y, phase: i * 0.75 });
  });

  // Lively cheering hops for the living toy crowd!
  ctx.addAnim((t) => {
    for (const b of bouncers) {
      b.obj.position.y = b.baseY + Math.abs(Math.sin(t * 3.8 + b.phase)) * 0.35;
    }
  });
}

/**
 * Seat a living toy character cleanly on the floor at y (compensating for each
 * model's origin offset and attaching matching legs for legged toys).
 */
function addToyFigure(
  ctx: StageCtx,
  id: string,
  x: number,
  y: number,
  z: number,
  ry: number,
  scale: number
): THREE.Group {
  const g = new THREE.Group();
  const body = kPart(id);
  g.add(body);

  let footOffset = 0.42;
  if (id === 'zolnierz') {
    footOffset = 0.92;
    for (const lx of [-0.1, 0.1]) {
      const leg = kPart('zolnierz_noga');
      leg.position.set(lx, -0.51, -0.003);
      g.add(leg);
    }
  } else if (id === 'misio') {
    footOffset = 0.55;
    for (const lx of [-0.14, 0.14]) {
      const leg = kPart('misio_noga');
      leg.position.set(lx, -0.35, -0.018);
      g.add(leg);
    }
  } else if (id === 'robocik') {
    footOffset = 0.66;
    for (const lx of [-0.12, 0.12]) {
      const leg = kPart('robocik_noga');
      leg.position.set(lx, -0.37, -0.038);
      g.add(leg);
    }
  } else if (id === 'dinek' || id === 'dinek_f') {
    footOffset = 1.02;
    const legId = id === 'dinek' ? 'dinek_noga' : 'dinek_f_noga';
    for (const lx of [-0.24, 0.24]) {
      const leg = kPart(legId);
      leg.position.set(lx, -0.42, 0.071);
      g.add(leg);
    }
  } else if (id === 'kaczka' || id === 'kaczka_b') {
    footOffset = 0.41;
  } else if (id === 'osmiornica') {
    footOffset = 0.43;
  }

  g.scale.setScalar(scale);
  g.position.set(x, y + footOffset * scale, z);
  g.rotation.y = ry;
  ctx.add(g);
  return g;
}
