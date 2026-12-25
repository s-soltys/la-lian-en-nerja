import * as THREE from 'three';
import { toon } from '@kids/core/look';
import { kPart } from '../assets';
import type { StageDef, StageCtx, TrackPoint } from '../stage-types';

const PI = Math.PI;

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
  wallMargin: 0.4,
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
  shortcuts: [{ uStart: 0.12, uEnd: 0.20, side: -1, extraWidth: 4.2, color: 0xffd23f }],

  terrain(x, z) {
    // 1. Flat green dino playmat rug with a darker circular rocky ring beneath the volcano!
    const vDist = Math.hypot(x - VOLCANO_X, z - VOLCANO_Z);
    if (vDist < 22) {
      const color = vDist < 15.2 ? 0x574c52 : vDist < 17.5 ? 0x6f9e4c : 0x7fb356;
      return { y: 0.0, color, slopeColor: 0x5e8c40 };
    }

    // 2. Flat sky-blue splash mat beneath the bath-tub corner on the South-West
    const tubDist = Math.hypot(x - TUB_X, z - TUB_Z);
    if (tubDist < 16.5) {
      return {
        y: 0.0,
        color: tubDist < 14.0 ? 0x76c4eb : 0xa5ddf5,
        slopeColor: 0x52a6d6,
      };
    }

    // 3. Colorful inlaid green grass play-rug zone in the center-east infield
    const inRug = x > -6 && x < 48 && z > -24 && z < 26;
    if (inRug) {
      const border = Math.min(x + 6, 48 - x, z + 24, 26 - z);
      if (border < 1.6) return { y: 0.0, color: 0xd8483f };
      if (border < 2.6) return { y: 0.0, color: 0xf4ead2 };
      const plaid = ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0) ? 0x86be62 : 0x7cb359;
      return { y: 0.0, color: plaid };
    }

    // 4. Pastel circular music play-mat on the South-East
    const mDist = Math.hypot(x - 74, z - 36);
    if (mDist < 17) {
      const ring = Math.floor(mDist / 3.5) % 4;
      const cols = [0xf6c9d6, 0xfdeecb, 0xbfe3da, 0xcdd6f2];
      return { y: 0.0, color: cols[ring] };
    }

    // 5. Warm oak wooden floor planks kept 100% flat all the way to the bedroom walls!
    const plank = Math.floor(z / 3.2) % 2 === 0 ? 0xdcb88a : 0xd3aa78;
    return { y: 0.0, color: plank, slopeColor: 0xb68a58 };
  },

  build(ctx: StageCtx) {
    // 1. Towering Giant Bedroom Enclosure (42m+ pastel striped walls + wainscoting + window!)
    buildBedroomEnclosure(ctx);

    // 2. Giant Wooden-Block Castle Arches, Cardboard Tunnel & Colorful Block Guardrails!
    ctx.addArch(0.04, {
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
  const wallH = 44.5; // Extends from y = -0.5 to y = 44.0 so no floor seams show
  const wallMidY = wallH * 0.5 - 0.5;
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
    m.position.set(x, wallMidY, northZ);
    ctx.add(m);
  }
  // Wall below & above window bay + sunny glowing window sky pane
  const underWinGeo = new THREE.BoxGeometry(48, 12.5, 1.4);
  const winGlowGeo = new THREE.PlaneGeometry(44, 34);
  ctx.trackDisposable(underWinGeo, winGlowGeo);
  const underWin = new THREE.Mesh(underWinGeo, wallA);
  underWin.position.set(6, 5.75, northZ);
  ctx.add(underWin);
  const winGlow = new THREE.Mesh(winGlowGeo, skyGlowMat);
  winGlow.position.set(6, 28, northZ - 1.2);
  ctx.add(winGlow);

  // Giant Bedroom Window (`okno_olb`) framed cleanly on the North wall!
  ctx.put('okno_olb', 6, 13.5, northZ + 1.0, 0, 1.65);

  // South, West & East towering 44.5m walls reaching cleanly down to y = -0.5
  const southGeo = new THREE.BoxGeometry(wallW, wallH, 1.4);
  const sideGeo = new THREE.BoxGeometry(1.4, wallH, wallD);
  ctx.trackDisposable(southGeo, sideGeo);

  const southWall = new THREE.Mesh(southGeo, wallB);
  southWall.position.set(0, wallMidY, southZ);
  ctx.add(southWall);

  const westWall = new THREE.Mesh(sideGeo, wallA);
  westWall.position.set(westX, wallMidY, 2);
  ctx.add(westWall);

  const eastWall = new THREE.Mesh(sideGeo, wallB);
  eastWall.position.set(eastX, wallMidY, 2);
  ctx.add(eastWall);

  // Crisp cream wainscoting baseboards (reaching down to y = -0.5) & molding rails wrapping all 4 walls!
  const baseNSGeo = new THREE.BoxGeometry(wallW, 6.9, 1.8);
  const trimNSGeo = new THREE.BoxGeometry(wallW, 0.75, 2.3);
  const baseEWGeo = new THREE.BoxGeometry(1.8, 6.9, wallD);
  const trimEWGeo = new THREE.BoxGeometry(2.3, 0.75, wallD);
  ctx.trackDisposable(baseNSGeo, trimNSGeo, baseEWGeo, trimEWGeo);

  for (const z of [northZ + 0.9, southZ - 0.9]) {
    const b = new THREE.Mesh(baseNSGeo, skirtMat);
    b.position.set(0, 2.95, z);
    const tr = new THREE.Mesh(trimNSGeo, railMat);
    tr.position.set(0, 6.6, z);
    ctx.add(b);
    ctx.add(tr);
  }
  for (const x of [westX + 0.9, eastX - 0.9]) {
    const b = new THREE.Mesh(baseEWGeo, skirtMat);
    b.position.set(x, 2.95, 2);
    const tr = new THREE.Mesh(trimEWGeo, railMat);
    tr.position.set(x, 6.6, 2);
    ctx.add(b);
    ctx.add(tr);
  }

  // Cheerful nursery wainscoting details (vertical panel stiles, honey accent rail & floor shoe molding)
  // plus giant framed geometric art posters, wall shelves & 3D star cutouts flush against all 4 walls!
  buildNurseryWallDecor(ctx, northZ + 0.7, southZ - 0.7, westX + 0.7, eastX - 0.7);

  // Gentle floating sunlit dust-mote sparkles drifting down from the giant North bedroom window!
  const moteCount = 120;
  const motePos = new Float32Array(moteCount * 3);
  const motePhase = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = -18 + Math.random() * 48;
    motePos[i * 3 + 1] = 2 + Math.random() * 34;
    motePos[i * 3 + 2] = northZ + 2 + Math.random() * 64;
    motePhase[i] = Math.random() * PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfff6cf,
    size: 0.65,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  ctx.trackDisposable(dustGeo, dustMat);
  const dust = new THREE.Points(dustGeo, dustMat);
  ctx.add(dust);

  // Gently bobbing plastic clouds & colorful mobile stars hanging high near the bedroom ceiling!
  const cloudMat = toon({ color: 0xfffdf8 });
  const stringMat = new THREE.MeshBasicMaterial({ color: 0xeef5fb, transparent: true, opacity: 0.65 });
  const puffGeoA = new THREE.SphereGeometry(2.6, 12, 10);
  const puffGeoB = new THREE.SphereGeometry(1.9, 10, 8);
  const stringGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 6);
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1.55 : 0.72;
    const a = (i / 10) * PI * 2 - PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 2 });
  starGeo.center();
  const starCols = [0xffd84a, 0xff84a8, 0x6ecbff, 0x7be08a, 0xffb347];
  const starMats = starCols.map(c => new THREE.MeshBasicMaterial({ color: c }));
  ctx.trackDisposable(cloudMat, stringMat, puffGeoA, puffGeoB, stringGeo, starGeo, ...starMats);

  const ceilingY = 43.5;
  const mobileClouds: { g: THREE.Group; baseY: number; phase: number; speed: number }[] = [];
  const cloudSpots: [number, number, number, number][] = [
    [-46, 31, -24, 1.15],
    [-8, 33, -12, 1.3],
    [32, 30, -28, 1.05],
    [54, 32, 16, 1.1],
    [-22, 29, 26, 1.0],
    [14, 34, 30, 1.2],
  ];
  cloudSpots.forEach(([cx, cy, cz, sc], idx) => {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    const center = new THREE.Mesh(puffGeoA, cloudMat);
    center.scale.set(1.35, 0.88, 0.9);
    const left = new THREE.Mesh(puffGeoB, cloudMat);
    left.position.set(-2.6, -0.35, 0.1);
    const right = new THREE.Mesh(puffGeoB, cloudMat);
    right.position.set(2.6, -0.3, -0.1);
    const top = new THREE.Mesh(puffGeoB, cloudMat);
    top.position.set(0.8, 1.15, 0.25);
    top.scale.setScalar(0.88);
    g.add(center, left, right, top);
    const hangLen = Math.max(1, ceilingY - cy);
    const cord = new THREE.Mesh(stringGeo, stringMat);
    cord.scale.set(1, hangLen / sc, 1);
    cord.position.set(0, hangLen * 0.5 / sc, 0);
    g.add(cord);
    g.scale.setScalar(sc);
    g.rotation.y = idx * 0.7;
    ctx.add(g);
    mobileClouds.push({ g, baseY: cy, phase: idx * 1.15, speed: 0.7 + (idx % 3) * 0.18 });
  });

  const mobileStars: { g: THREE.Group; baseY: number; phase: number; spin: number }[] = [];
  const starSpots: [number, number, number, number][] = [
    [-62, 27, -6, 1.1],
    [-28, 28, -32, 0.95],
    [8, 29, -30, 1.15],
    [46, 27, -4, 1.0],
    [28, 26, 18, 0.95],
    [-4, 27, 14, 1.1],
    [-42, 28, 18, 1.0],
    [68, 29, -24, 1.05],
  ];
  starSpots.forEach(([sx, sy, sz, sc], idx) => {
    const g = new THREE.Group();
    g.position.set(sx, sy, sz);
    const st = new THREE.Mesh(starGeo, starMats[idx % starMats.length]);
    g.add(st);
    const hangLen = Math.max(1, ceilingY - sy);
    const cord = new THREE.Mesh(stringGeo, stringMat);
    cord.scale.set(0.85, hangLen / sc, 0.85);
    cord.position.set(0, hangLen * 0.5 / sc, 0);
    g.add(cord);
    g.scale.setScalar(sc);
    ctx.add(g);
    mobileStars.push({ g, baseY: sy, phase: idx * 0.9, spin: (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 3) * 0.14) });
  });

  ctx.addAnim((t, dt) => {
    const attr = dustGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < moteCount; i++) {
      let y = attr.getY(i) - dt * (0.65 + (i % 4) * 0.2);
      if (y < 1.2) y = 34 + (i % 5) * 0.5;
      attr.setY(i, y);
      attr.setX(i, attr.getX(i) + Math.sin(t * 0.9 + motePhase[i]) * dt * 0.35);
      attr.setZ(i, attr.getZ(i) + Math.cos(t * 0.7 + motePhase[i]) * dt * 0.2);
    }
    attr.needsUpdate = true;
    dustMat.opacity = 0.58 + Math.sin(t * 1.4) * 0.14;
    for (const c of mobileClouds) {
      c.g.position.y = c.baseY + Math.sin(t * c.speed + c.phase) * 0.85;
      c.g.rotation.y += dt * 0.06;
    }
    for (const st of mobileStars) {
      st.g.position.y = st.baseY + Math.sin(t * 1.15 + st.phase) * 0.65;
      st.g.rotation.y += dt * st.spin;
    }
  });
}

function buildVolcanoZone(ctx: StageCtx) {
  const vScale = 2.65;
  // Giant erupting toy volcano seated flush on the flat y = 0 green dino playmat!
  ctx.put('wulkan', VOLCANO_X, -0.06, VOLCANO_Z, 0.35, vScale);

  // Snug dark-rock circular skirt collar blending the volcano base seamlessly into the dino mat
  const skirtGeo = new THREE.CylinderGeometry(13.2, 14.5, 0.7, 24);
  const skirtMat = toon({ color: 0x4b4046 });
  ctx.trackDisposable(skirtGeo, skirtMat);
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.position.set(VOLCANO_X, 0.2, VOLCANO_Z);
  skirt.receiveShadow = skirt.castShadow = true;
  ctx.add(skirt);

  // Glowing molten lava crater disc pulsing flush inside the volcano summit!
  const craterY = -0.06 + 3.55 * vScale;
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
  ctx.addEmitter(VOLCANO_X, craterY + 0.2, VOLCANO_Z, {
    color: [0xff3b24, 0xff8424, 0xffd84a],
    rate: 14,
    spread: 5.2,
    up: 12.5,
    size: 0.55,
    life: 1.55,
    grav: 11.0,
  });
  ctx.addEmitter(VOLCANO_X, craterY + 0.45, VOLCANO_Z, {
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

  // Giant toy dinosaurs (`dinek` / `dinek_f`), eggs (`jajo`) & plastic palms (`palma_plast`) on flat y = 0 dino mat!
  const dinoSpots: [string, number, number, number, number][] = [
    ['dinek', VOLCANO_X - 11, VOLCANO_Z + 12, 0.9, 3.6],
    ['dinek_f', VOLCANO_X + 14, VOLCANO_Z + 12, -0.7, 3.4],
    ['dinek', VOLCANO_X - 11, VOLCANO_Z - 14, 2.2, 3.2],
    ['dinek_f', VOLCANO_X + 13, VOLCANO_Z - 12, -2.1, 3.5],
  ];
  for (const [id, x, z, ry, sc] of dinoSpots) {
    if (ctx.minClearance(x, z) < ctx.def.halfWidth + 2.2) continue;
    addToyFigure(ctx, id, x, 0, z, ry, sc);
  }

  const eggSpots: [number, number, number][] = [
    [VOLCANO_X - 7, VOLCANO_Z + 16, 2.4],
    [VOLCANO_X - 5.2, VOLCANO_Z + 17.2, 2.0],
    [VOLCANO_X + 9, VOLCANO_Z + 16, 2.3],
    [VOLCANO_X + 10.6, VOLCANO_Z + 15.2, 1.9],
  ];
  for (const [x, z, sc] of eggSpots) {
    ctx.placeGrounded('jajo', x, z, { ry: x * 0.7, scale: sc, minExtra: 2.2, sink: 0.02 });
  }

  const palmSpots: [number, number, number][] = [
    [VOLCANO_X - 16.5, VOLCANO_Z - 4, 2.1],
    [VOLCANO_X - 15, VOLCANO_Z + 16, 1.9],
    [VOLCANO_X + 16, VOLCANO_Z + 4, 2.0],
    [VOLCANO_X + 15, VOLCANO_Z - 16, 1.85],
    [VOLCANO_X - 4, VOLCANO_Z - 18, 2.15],
    [VOLCANO_X + 3, VOLCANO_Z + 18, 1.95],
  ];
  for (const [x, z, sc] of palmSpots) {
    ctx.placeGrounded('palma_plast', x, z, { ry: x * 1.1, scale: sc, minExtra: 2.6, sink: 0.02 });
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
  let headlightGlow: THREE.Mesh | null = null;

  for (const id of carIds) {
    const car = new THREE.Group();
    const body = kPart(id);
    car.add(body);
    if (id === 'loko_z') {
      if (!body.geometry.boundingBox) body.geometry.computeBoundingBox();
      const bb = body.geometry.boundingBox!;
      const hlY = bb.min.y + (bb.max.y - bb.min.y) * 0.45;
      const hlZ = bb.max.z - 0.02;
      const hlGeo = new THREE.SphereGeometry(0.18, 12, 10);
      const hlMat = new THREE.MeshBasicMaterial({ color: 0xffe46b });
      const glowGeo = new THREE.SphereGeometry(0.34, 12, 10);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      ctx.trackDisposable(hlGeo, hlMat, glowGeo, glowMat);
      const hl = new THREE.Mesh(hlGeo, hlMat);
      hl.position.set(0, hlY, hlZ);
      headlightGlow = new THREE.Mesh(glowGeo, glowMat);
      headlightGlow.position.set(0, hlY, hlZ + 0.05);
      car.add(hl, headlightGlow);
    }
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
  ctx.placeGrounded('chatka_a', tcx - 7, tcz - 3, { ry: 0.2, scale: 1.35, minExtra: 0, sink: 0.02 });
  ctx.placeGrounded('chatka_b', tcx + 5, tcz - 4, { ry: -0.35, scale: 1.35, minExtra: 0, sink: 0.02 });
  ctx.placeGrounded('chatka_c', tcx - 1, tcz + 5, { ry: PI + 0.15, scale: 1.35, minExtra: 0, sink: 0.02 });
  ctx.placeGrounded('drzewko_plast', tcx - 11, tcz + 3, { ry: 0.5, scale: 1.5, minExtra: 0, sink: 0.02 });
  ctx.placeGrounded('drzewko_plast', tcx + 11, tcz + 2, { ry: 1.4, scale: 1.45, minExtra: 0, sink: 0.02 });
  ctx.placeGrounded('swiatla', tcx - 2, tcz - 9, { ry: 0.0, scale: 1.4, minExtra: 0, sink: 0.02 });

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

    // Animate cute puffs rising out of the locomotive funnel & warm headlight pulse
    if (headlightGlow) {
      headlightGlow.scale.setScalar(0.92 + Math.sin(t * 5.2) * 0.14);
    }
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
      const by = layer * 0.735 * bookScale;
      ctx.put(bookIds[(stack * 2 + layer) % 5], bx, by, bz, (layer - 1) * 0.06, bookScale);
    }
  }
  // Extra giant books resting flat on y = 0 around the room perimeter
  ctx.placeGrounded('ksiazka_b', -44, -74, { ry: 0.35, scale: 2.8, minExtra: 4.0, sink: 0.02 });
  ctx.placeGrounded('ksiazka_d', 86, -42, { ry: -0.5, scale: 2.6, minExtra: 4.0, sink: 0.02 });

  // 3. Giant Dollhouse (`domek_dol` + `domek_gora` + `domek_dach`) seated solidly at y = 0.0!
  const houseX = 92;
  const houseZ = 0;
  const houseScale = 1.55;
  ctx.put('domek_dol', houseX, 0, houseZ, -PI / 2, houseScale);
  ctx.put('domek_gora', houseX, 0, houseZ, -PI / 2, houseScale);
  // domek_dach minY is 7.74 while domek_gora maxY is 7.64 -> drop 0.10*scale for zero seam
  ctx.put('domek_dach', houseX, -0.10 * houseScale, houseZ, -PI / 2, houseScale);

  // 4. Giant Toy Chest (`skrzynia`) & Giant Teddy (`mis_olb`) watching over the South straight!
  ctx.placeGrounded('skrzynia', 18, 70, { ry: PI - 0.15, scale: 2.35, minExtra: 4.5, sink: 0.02 });
  ctx.placeGrounded('mis_olb', -14, 70, { ry: PI + 0.25, scale: 1.85, minExtra: 4.5, sink: 0.02 });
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
    ctx.put(`walec_${c}`, tx, 0, tz, 0, sc);
    ctx.put(`stozek_${nextCol[c]}`, tx, 3.88 * sc, tz, 0, sc * 0.92);
  }

  // Giant wooden-block decorative gate arches beside the start straight & SE turn
  const blockArches: [string, number, number, number, number][] = [
    ['luk_r', 22, 56, 0, 2.2],
    ['luk_b', 74, 18, -PI / 2, 2.1],
    ['luk_y', -36, 58, 0.2, 2.0],
  ];
  for (const [id, x, z, ry, sc] of blockArches) {
    ctx.placeGrounded(id, x, z, { ry, scale: sc, minExtra: 3.2, sink: 0.02 });
  }

  // Scattered giant alphabet blocks, planks & roofs along the flat bedroom floor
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
    const obj = ctx.placeGrounded(blockIds[i % blockIds.length], x, z, { ry, scale: sc, minExtra: 3.0, sink: 0.02 });
    if (obj && i % 2 === 0) {
      const roofCols = ['dach_r', 'dach_b', 'dach_y', 'dach_g'] as const;
      ctx.put(roofCols[i % 4], x, 1.98 * sc, z, ry, sc * 0.85);
    }
  });
  ctx.placeGrounded('deska_r', 66, 48, { ry: 0.5, scale: 2.1, minExtra: 3.2, sink: 0.02 });
  ctx.placeGrounded('deska_b', -28, 62, { ry: -0.3, scale: 2.1, minExtra: 3.2, sink: 0.02 });
  ctx.placeGrounded('deska_y', 82, -18, { ry: 1.2, scale: 2.1, minExtra: 3.2, sink: 0.02 });
  ctx.placeGrounded('deska_g', -76, -18, { ry: 0.9, scale: 2.1, minExtra: 3.2, sink: 0.02 });

  // 2. City-Rug Street Props along the South Speedway (kept clear of the [0.12, 0.20] side -1 shortcut bay!)
  ctx.placeGrounded('garaz', -4, 30, { ry: 0, scale: 1.4, minExtra: 3.6, sink: 0.02 });
  ctx.placeGrounded('dystrybutor', 5, 31, { ry: -0.3, scale: 1.55, minExtra: 2.6, sink: 0.02 });
  ctx.placeGrounded('chatka_a', -24, 30, { ry: 0.1, scale: 1.5, minExtra: 3.2, sink: 0.02 });
  ctx.placeGrounded('chatka_c', 31, 22, { ry: -0.2, scale: 1.5, minExtra: 3.2, sink: 0.02 });
  ctx.placeAlong('swiatla', 0.02, -9.0, { scale: 1.45, minExtra: 1.6 });
  ctx.placeAlong('znak_stop', 0.12, 9.0, { scale: 1.45, ryOff: PI, minExtra: 1.6 });
  ctx.placeAlong('znak_p', 0.95, 9.0, { scale: 1.45, minExtra: 1.6 });
  for (const [x, z] of [[12, 31], [-14, 31], [26, 22], [-34, 28]] as [number, number][]) {
    ctx.placeGrounded('drzewko_plast', x, z, { ry: x * 0.6, scale: 1.45, minExtra: 2.6, sink: 0.02 });
  }

  // 3. Music & Spinning Top Corner on the South-East (`beben_olb`, `bak_olb`, `pozytywka`, `pajac`)
  ctx.placeGrounded('beben_olb', 72, 34, { ry: 0.2, scale: 2.25, minExtra: 4.0, sink: 0.02 });
  ctx.placeGrounded('pozytywka', 80, 48, { ry: -0.4, scale: 1.75, minExtra: 4.0, sink: 0.02 });
  const jackBox = ctx.placeGrounded('pajac_pudlo', 58, 54, { ry: -0.5, scale: 2.2, minExtra: 3.2, sink: 0.02 });
  if (jackBox) {
    ctx.put('pajac', 58, 0.75 * 2.2, 54, -0.5, 2.2);
  }

  // Giant Spinning Top (`bak_olb`) seated on y = 0 and spinning continuously right beside the SE bend!
  const topX = 64;
  const topZ = 48;
  const topPivot = new THREE.Group();
  topPivot.position.set(topX, 0, topZ);
  const topMesh = kPart('bak_olb');
  if (!topMesh.geometry.boundingBox) topMesh.geometry.computeBoundingBox();
  const topMinY = topMesh.geometry.boundingBox!.min.y;
  topMesh.scale.setScalar(2.35);
  topMesh.position.y = -topMinY * 2.35;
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
    ctx.placeGrounded(id, x, z, { ry, scale: sc, minExtra: 3.0, sink: 0.02 });
  }
  ctx.placeGrounded('olowek_olb', -44, 72, { ry: 0.12, scale: 1.85, minExtra: 4.0, sink: 0.02 });
  ctx.placeGrounded('szpulka', -68, 22, { ry: 0.2, scale: 2.3, minExtra: 3.0, sink: 0.02 });
  ctx.placeGrounded('szpulka', -72, 16, { ry: 0.7, scale: 1.9, minExtra: 3.0, sink: 0.02 });
  ctx.placeGrounded('szpulka', 52, 64, { ry: 0.1, scale: 2.1, minExtra: 3.0, sink: 0.02 });

  // 5. Blue Bath-Tub Water Corner (chunky rounded plastic tub wall ring on y = 0 + water disc at y = 0.55!)
  const tubWallGeo = new THREE.CylinderGeometry(14.0, 14.4, 1.35, 36, 1, true);
  const tubRimGeo = new THREE.TorusGeometry(14.0, 0.72, 12, 36);
  tubRimGeo.rotateX(PI / 2);
  const tubMat = toon({ color: 0xf4f9ff, side: THREE.DoubleSide });
  const tubRimMat = toon({ color: 0x7ec8ed });
  ctx.trackDisposable(tubWallGeo, tubRimGeo, tubMat, tubRimMat);
  const tubWall = new THREE.Mesh(tubWallGeo, tubMat);
  tubWall.position.set(TUB_X, 0.675, TUB_Z);
  tubWall.castShadow = tubWall.receiveShadow = true;
  ctx.add(tubWall);
  const tubRim = new THREE.Mesh(tubRimGeo, tubRimMat);
  tubRim.position.set(TUB_X, 1.32, TUB_Z);
  tubRim.castShadow = tubRim.receiveShadow = true;
  ctx.add(tubRim);

  const waterY = 0.55;
  const waterGeo = new THREE.CircleGeometry(13.85, 36);
  waterGeo.rotateX(-PI / 2);
  const waterMat = toon({ color: 0x7fd4f0, transparent: true, opacity: 0.72 });
  ctx.trackDisposable(waterGeo, waterMat);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(TUB_X, waterY, TUB_Z);
  ctx.add(water);

  // Giant rubber ducks & octopus bobbing happily RIGHT on the y = 0.55 water surface!
  const placeFloater = (id: string, x: number, z: number, ry: number, sc: number) => {
    const m = kPart(id);
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const minY = m.geometry.boundingBox!.min.y;
    const baseY = waterY - minY * sc * 0.72;
    m.position.set(x, baseY, z);
    m.rotation.y = ry;
    m.scale.setScalar(sc);
    ctx.add(m);
    return { mesh: m, baseY };
  };
  const duckA = placeFloater('kaczka', TUB_X - 3.5, TUB_Z - 2, 0.7, 4.2);
  const duckB = placeFloater('kaczka_b', TUB_X + 4.2, TUB_Z + 3.2, -1.1, 3.4);
  const octo = placeFloater('osmiornica', TUB_X + 1.2, TUB_Z - 5.2, 0.2, 3.6);
  ctx.addAnim((t) => {
    duckA.mesh.position.y = duckA.baseY + Math.sin(t * 2.4) * 0.14;
    duckB.mesh.position.y = duckB.baseY + Math.cos(t * 2.8 + 1) * 0.12;
    octo.mesh.position.y = octo.baseY + Math.sin(t * 2.0 + 2) * 0.11;
    octo.mesh.rotation.y = 0.2 + Math.sin(t * 1.1) * 0.35;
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
    ['robocik', 0.24, -9.2, 2.3],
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

type PosterMotif = 'rainbow' | 'rocket' | 'mountains' | 'stars' | 'sail';

/**
 * Cheerful kid-friendly nursery wall decor mounted strictly flush (zero gap)
 * against the four interior bedroom walls, well outside track bounds.
 */
function buildNurseryWallDecor(
  ctx: StageCtx,
  nFaceZ: number,
  sFaceZ: number,
  wFaceX: number,
  eFaceX: number
) {
  const matCache = new Map<number, THREE.MeshToonMaterial>();
  const getMat = (color: number) => {
    let m = matCache.get(color);
    if (!m) {
      m = toon({ color });
      ctx.trackDisposable(m);
      matCache.set(color, m);
    }
    return m;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ctx.trackDisposable(g);
    return g;
  };

  // 1. Wainscoting beadboard vertical stiles, warm honey accent crown strip & lower shoe molding
  const stileGeo = trackGeo(new THREE.BoxGeometry(0.65, 6.2, 0.38));
  const shoeNSGeo = trackGeo(new THREE.BoxGeometry(226, 0.65, 0.55));
  const crownNSGeo = trackGeo(new THREE.BoxGeometry(226, 0.55, 0.45));
  const shoeEWGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.65, 182));
  const crownEWGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.55, 182));
  const stileMat = getMat(0xeae0cc);
  const honeyMat = getMat(0xf4b961);
  const shoeMat = getMat(0xdfcfb2);

  for (const [z, dir] of [[nFaceZ, 1], [sFaceZ, -1]] as [number, number][]) {
    const skirtIn = z + dir * 1.1;
    const crown = new THREE.Mesh(crownNSGeo, honeyMat);
    crown.position.set(0, 7.12, z + dir * 0.22);
    const shoe = new THREE.Mesh(shoeNSGeo, shoeMat);
    shoe.position.set(0, 0.22, skirtIn + dir * 0.27);
    ctx.add(crown);
    ctx.add(shoe);
    for (let x = -102; x <= 102; x += 12) {
      const stile = new THREE.Mesh(stileGeo, stileMat);
      stile.position.set(x, 3.2, skirtIn + dir * 0.14);
      ctx.add(stile);
    }
  }
  for (const [x, dir] of [[wFaceX, 1], [eFaceX, -1]] as [number, number][]) {
    const skirtIn = x + dir * 1.1;
    const crown = new THREE.Mesh(crownEWGeo, honeyMat);
    crown.position.set(x + dir * 0.22, 7.12, 2);
    const shoe = new THREE.Mesh(shoeEWGeo, shoeMat);
    shoe.position.set(skirtIn + dir * 0.27, 0.22, 2);
    ctx.add(crown);
    ctx.add(shoe);
    for (let z = -80; z <= 84; z += 12) {
      const stile = new THREE.Mesh(stileGeo, stileMat);
      stile.rotation.y = PI / 2;
      stile.position.set(skirtIn + dir * 0.14, 3.2, z);
      ctx.add(stile);
    }
  }

  // Shared extruded 5-point star cutout geometry
  const makeStarGeo = (outerR: number, innerR: number, depth: number) => {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * PI * 2 - PI / 2;
      if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    sh.closePath();
    return trackGeo(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }));
  };
  const posterStarGeo = makeStarGeo(1.0, 0.45, 0.22);
  const wallStarGeo = makeStarGeo(2.0, 0.9, 0.35);
  const wallDotGeo = trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.28, 16));
  wallDotGeo.rotateX(PI / 2);

  // Build a chunky framed geometric art poster whose back face sits at local z = 0
  const buildPoster = (
    motif: PosterMotif,
    w: number,
    h: number,
    frameColor: number,
    x: number,
    y: number,
    z: number,
    ry: number
  ) => {
    const g = new THREE.Group();
    const border = 1.25;
    const fDepth = 0.72;
    const fMat = getMat(frameColor);

    // Cream mat backing embedded slightly into wall face (z = -0.15..0.32) for zero gap
    const matGeo = trackGeo(new THREE.BoxGeometry(w, h, 0.47));
    const matMesh = new THREE.Mesh(matGeo, getMat(0xfdf8ee));
    matMesh.position.set(0, 0, 0.085);
    g.add(matMesh);

    // Chunky 4-piece painted wooden frame surrounding the canvas
    const hBar = trackGeo(new THREE.BoxGeometry(w + border * 2, border, fDepth));
    const vBar = trackGeo(new THREE.BoxGeometry(border, h, fDepth));
    const topB = new THREE.Mesh(hBar, fMat);
    topB.position.set(0, h * 0.5 + border * 0.5, fDepth * 0.5 - 0.1);
    const botB = new THREE.Mesh(hBar, fMat);
    botB.position.set(0, -h * 0.5 - border * 0.5, fDepth * 0.5 - 0.1);
    const lftB = new THREE.Mesh(vBar, fMat);
    lftB.position.set(-w * 0.5 - border * 0.5, 0, fDepth * 0.5 - 0.1);
    const rgtB = new THREE.Mesh(vBar, fMat);
    rgtB.position.set(w * 0.5 + border * 0.5, 0, fDepth * 0.5 - 0.1);
    g.add(topB, botB, lftB, rgtB);

    // Inset inner art canvas background (z = 0.34)
    const iw = w - 2.0;
    const ih = h - 2.0;
    const bgCols: Record<PosterMotif, number> = {
      rainbow: 0xdff3ff,
      rocket: 0x334785,
      mountains: 0xdff2ec,
      stars: 0xfcecf1,
      sail: 0xfff3d4,
    };
    const bg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(iw, ih, 0.14)), getMat(bgCols[motif]));
    bg.position.set(0, 0, 0.34);
    g.add(bg);

    if (motif === 'rainbow') {
      const arcCols = [0xf26457, 0xffa63d, 0xffe052, 0x6dd188, 0x56b9f5];
      const baseR = Math.min(iw * 0.42, ih * 0.72);
      const step = baseR * 0.145;
      arcCols.forEach((col, i) => {
        const outer = baseR - i * step;
        const inner = Math.max(0.35, outer - step * 0.96);
        const arc = new THREE.Mesh(
          trackGeo(new THREE.RingGeometry(inner, outer, 28, 1, 0, PI)),
          getMat(col)
        );
        arc.position.set(0, -ih * 0.28, 0.46 + i * 0.01);
        g.add(arc);
      });
      // Fluffy clouds anchoring both ends of the rainbow
      const puffGeo = trackGeo(new THREE.CylinderGeometry(1.55, 1.55, 0.26, 16));
      puffGeo.rotateX(PI / 2);
      for (const sx of [-1, 1]) {
        for (const [ox, oy, sc] of [[-1.3, 0, 0.95], [0, 0.65, 1.15], [1.3, 0, 0.9]] as [number, number, number][]) {
          const p = new THREE.Mesh(puffGeo, getMat(0xffffff));
          p.position.set(sx * baseR * 0.76 + ox, -ih * 0.26 + oy, 0.52);
          p.scale.set(sc, sc, 1);
          g.add(p);
        }
      }
    } else if (motif === 'rocket') {
      const rocketG = new THREE.Group();
      rocketG.position.set(-iw * 0.06, -0.3, 0.5);
      rocketG.rotation.z = -0.34;
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 5.2, 0.32)), getMat(0xfdf8ee));
      const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.65, 2.8, 4)), getMat(0xe85046));
      nose.rotation.y = PI / 4;
      nose.scale.set(0.88, 1, 0.22);
      nose.position.set(0, 3.85, 0);
      const win = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.72, 0.72, 0.4, 16)), getMat(0x5ec8ff));
      win.rotation.x = PI / 2;
      win.position.set(0, 1.1, 0.08);
      const finGeo = trackGeo(new THREE.BoxGeometry(1.3, 2.0, 0.26));
      const finL = new THREE.Mesh(finGeo, getMat(0xe85046));
      finL.position.set(-1.6, -1.9, 0);
      finL.rotation.z = -0.32;
      const finR = new THREE.Mesh(finGeo, getMat(0xe85046));
      finR.position.set(1.6, -1.9, 0);
      finR.rotation.z = 0.32;
      const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.15, 2.8, 4)), getMat(0xffc93d));
      flame.rotation.set(0, PI / 4, PI);
      flame.scale.set(0.9, 1, 0.22);
      flame.position.set(0, -3.9, -0.02);
      rocketG.add(body, nose, win, finL, finR, flame);
      g.add(rocketG);
      // Cute ringed planet & stars
      const planet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.5, 1.5, 0.26, 20)), getMat(0xff9f5a));
      planet.rotation.x = PI / 2;
      planet.position.set(iw * 0.28, ih * 0.2, 0.48);
      const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.9, 2.45, 24)), getMat(0xffe066));
      ring.position.set(iw * 0.28, ih * 0.2, 0.54);
      ring.scale.set(1.15, 0.4, 1);
      ring.rotation.z = 0.32;
      g.add(planet, ring);
      for (const [sx, sy, sc] of [[-0.35, 0.32, 0.9], [-0.28, -0.25, 0.65], [0.16, -0.28, 0.8], [0.36, -0.1, 0.6]] as [number, number, number][]) {
        const st = new THREE.Mesh(posterStarGeo, getMat(0xffe15c));
        st.position.set(iw * sx, ih * sy, 0.39);
        st.scale.setScalar(sc);
        g.add(st);
      }
    } else if (motif === 'mountains') {
      // Bright smiling sun disk
      const sun = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.1, 0.24, 20)), getMat(0xffd23f));
      sun.rotation.x = PI / 2;
      sun.position.set(iw * 0.25, ih * 0.22, 0.48);
      g.add(sun);
      // Three layered colorful geometric mountain peaks + snow caps
      const addPeak = (px: number, pw: number, ph: number, col: number, zOff: number, cap: boolean) => {
        const sh = new THREE.Shape();
        sh.moveTo(-pw * 0.5, 0);
        sh.lineTo(0, ph);
        sh.lineTo(pw * 0.5, 0);
        sh.closePath();
        const peak = new THREE.Mesh(trackGeo(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false })), getMat(col));
        peak.position.set(px, -ih * 0.48, zOff);
        g.add(peak);
        if (cap) {
          const ch = ph * 0.32;
          const cw = pw * 0.32;
          const csh = new THREE.Shape();
          csh.moveTo(-cw * 0.5, ph - ch);
          csh.lineTo(0, ph + 0.05);
          csh.lineTo(cw * 0.5, ph - ch);
          csh.closePath();
          const cMesh = new THREE.Mesh(trackGeo(new THREE.ExtrudeGeometry(csh, { depth: 0.22, bevelEnabled: false })), getMat(0xffffff));
          cMesh.position.set(px, -ih * 0.48, zOff + 0.04);
          g.add(cMesh);
        }
      };
      addPeak(-iw * 0.24, iw * 0.58, ih * 0.72, 0x4ca6a8, 0.42, true);
      addPeak(iw * 0.22, iw * 0.55, ih * 0.62, 0xf27d63, 0.46, true);
      addPeak(0, iw * 0.64, ih * 0.52, 0x73c28d, 0.50, false);
    } else if (motif === 'stars') {
      const cols = [0xffd23f, 0xff7b9c, 0x5cc5ff, 0x76d68c, 0xff9f4d];
      const spots: [number, number, number, number][] = [
        [-0.28, 0.2, 2.0, 0.15],
        [0.06, 0.24, 1.5, -0.2],
        [0.3, 0.08, 1.85, 0.25],
        [-0.12, -0.15, 2.25, -0.1],
        [0.2, -0.24, 1.4, 0.35],
        [-0.34, -0.24, 1.25, -0.25],
      ];
      spots.forEach(([sx, sy, sc, rot], i) => {
        const st = new THREE.Mesh(posterStarGeo, getMat(cols[i % cols.length]));
        st.position.set(iw * sx, ih * sy, 0.39);
        st.scale.set(sc, sc, 1);
        st.rotation.z = rot;
        g.add(st);
      });
      // Soft confetti dots
      for (const [dx, dy, col] of [[-0.08, 0.08, 0x5cc5ff], [0.16, 0.02, 0xff7b9c], [-0.24, 0.0, 0xffd23f], [0.34, 0.3, 0x76d68c]] as [number, number, number][]) {
        const dot = new THREE.Mesh(wallDotGeo, getMat(col));
        dot.position.set(iw * dx, ih * dy, 0.45);
        dot.scale.set(0.65, 0.65, 0.6);
        g.add(dot);
      }
    } else {
      // 'sail': Sunny sea waves + toy sailboat!
      const sun = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.9, 1.9, 0.22, 18)), getMat(0xffc93d));
      sun.rotation.x = PI / 2;
      sun.position.set(-iw * 0.26, ih * 0.22, 0.46);
      g.add(sun);
      const sea = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(iw, ih * 0.28, 0.18)), getMat(0x4cb5e6));
      sea.position.set(0, -ih * 0.36, 0.46);
      const seaTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(iw, ih * 0.08, 0.2)), getMat(0x8be0f7));
      seaTop.position.set(0, -ih * 0.24, 0.48);
      g.add(sea, seaTop);
      // Boat hull
      const hullSh = new THREE.Shape();
      hullSh.moveTo(-4.2, 0);
      hullSh.lineTo(4.2, 0);
      hullSh.lineTo(3.0, -1.9);
      hullSh.lineTo(-3.0, -1.9);
      hullSh.closePath();
      const hull = new THREE.Mesh(trackGeo(new THREE.ExtrudeGeometry(hullSh, { depth: 0.28, bevelEnabled: false })), getMat(0xe85046));
      hull.position.set(0.4, -ih * 0.09, 0.50);
      const mast = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.35, 6.2, 0.26)), getMat(0x8a5b35));
      mast.position.set(0.4, -ih * 0.09 + 3.0, 0.52);
      const sailSh1 = new THREE.Shape();
      sailSh1.moveTo(0, 0);
      sailSh1.lineTo(3.4, 0);
      sailSh1.lineTo(0, 5.2);
      sailSh1.closePath();
      const sail1 = new THREE.Mesh(trackGeo(new THREE.ExtrudeGeometry(sailSh1, { depth: 0.2, bevelEnabled: false })), getMat(0xffffff));
      sail1.position.set(0.65, -ih * 0.09 + 0.45, 0.56);
      const sailSh2 = new THREE.Shape();
      sailSh2.moveTo(0, 0);
      sailSh2.lineTo(-2.5, 0);
      sailSh2.lineTo(0, 4.1);
      sailSh2.closePath();
      const sail2 = new THREE.Mesh(trackGeo(new THREE.ExtrudeGeometry(sailSh2, { depth: 0.2, bevelEnabled: false })), getMat(0xffe066));
      sail2.position.set(0.15, -ih * 0.09 + 0.45, 0.56);
      g.add(hull, mast, sail1, sail2);
    }

    g.position.set(x, y, z);
    g.rotation.y = ry;
    ctx.add(g);
  };

  // North wall (faces +Z, interior face at nFaceZ)
  // Window occupies x ∈ [-18, 30], bookshelf occupies x ∈ [40, 72] y < 31
  buildPoster('rainbow', 24, 18, 0xf26f61, -76, 26, nFaceZ, 0);
  buildPoster('rocket', 22, 18, 0xf4c44e, -42, 26, nFaceZ, 0);
  buildPoster('mountains', 22, 18, 0x6ac49a, 92, 26, nFaceZ, 0);

  // West wall (faces +X, interior face at wFaceX) — directly behind bunk bed, volcano & bath-tub!
  buildPoster('stars', 24, 18, 0xf26f61, wFaceX, 27, -56, PI / 2);
  buildPoster('mountains', 22, 17, 0x56b9f5, wFaceX, 25, -18, PI / 2);
  buildPoster('sail', 22, 17, 0xf4c44e, wFaceX, 25, 24, PI / 2);
  buildPoster('rainbow', 22, 17, 0x6ac49a, wFaceX, 25, 62, PI / 2);

  // East wall (faces -X, interior face at eFaceX) — behind dollhouse & music corner
  buildPoster('rocket', 24, 18, 0xf26f61, eFaceX, 26, -52, -PI / 2);
  buildPoster('rainbow', 22, 17, 0xf4c44e, eFaceX, 28, -4, -PI / 2);
  buildPoster('stars', 22, 17, 0x56b9f5, eFaceX, 25, 44, -PI / 2);

  // South wall (faces -Z, interior face at sFaceZ) — behind toy chest & giant teddy
  buildPoster('mountains', 24, 18, 0xf4c44e, -68, 26, sFaceZ, PI);
  buildPoster('sail', 24, 18, 0xf26f61, -18, 26, sFaceZ, PI);
  buildPoster('rainbow', 24, 18, 0x6ac49a, 32, 26, sFaceZ, PI);
  buildPoster('rocket', 22, 18, 0x56b9f5, 78, 26, sFaceZ, PI);

  // 2. Floating Toy-Room Wall Shelves anchored flush into the walls with chunky brackets & tiny seated toys!
  const buildWallShelf = (w: number, x: number, y: number, z: number, ry: number, color: number) => {
    const g = new THREE.Group();
    const depth = 3.6;
    const thick = 0.72;
    const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, thick, depth)), getMat(color));
    board.position.set(0, 0, depth * 0.5 - 0.12);
    g.add(board);

    // Chunky wooden support brackets flush against the wall & underside of the shelf board
    const brSh = new THREE.Shape();
    brSh.moveTo(0, 0);
    brSh.lineTo(depth - 0.5, 0);
    brSh.lineTo(0, -2.5);
    brSh.closePath();
    const brGeo = trackGeo(new THREE.ExtrudeGeometry(brSh, { depth: 0.65, bevelEnabled: false }));
    brGeo.rotateY(-PI / 2);
    for (const bx of [-w * 0.34, w * 0.34]) {
      const br = new THREE.Mesh(brGeo, getMat(0xf8f1e2));
      br.position.set(bx + 0.325, -thick * 0.5, 0);
      g.add(br);
    }

    // Cheerful tiny wooden blocks & toy ball seated flush on top of the shelf (y = thick * 0.5)
    const deckY = thick * 0.5;
    const cubeA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 2.1, 2.1)), getMat(0xe8584c));
    cubeA.position.set(-w * 0.28, deckY + 1.05, 1.75);
    cubeA.rotation.y = 0.18;
    const cubeB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 1.75, 1.75)), getMat(0x56b9f5));
    cubeB.position.set(-w * 0.28, deckY + 2.1 + 0.875, 1.75);
    cubeB.rotation.y = -0.22;
    const ball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.15, 14, 12)), getMat(0xffd23f));
    ball.position.set(0.5, deckY + 1.15, 1.8);
    const pyr = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.35, 2.5, 4)), getMat(0x6dd188));
    pyr.position.set(w * 0.26, deckY + 1.25, 1.75);
    pyr.rotation.y = PI / 4;
    const miniCube = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 2.8, 1.5)), getMat(0xfc8ea8));
    miniCube.position.set(w * 0.11, deckY + 1.4, 1.85);
    g.add(cubeA, cubeB, ball, pyr, miniCube);

    g.position.set(x, y, z);
    g.rotation.y = ry;
    ctx.add(g);
  };

  buildWallShelf(20, -42, 11.8, nFaceZ, 0, 0xfff5e4);
  buildWallShelf(20, 92, 11.8, nFaceZ, 0, 0xfff5e4);
  buildWallShelf(22, wFaceX, 12.2, 4, PI / 2, 0xfff5e4);
  buildWallShelf(20, eFaceX, 12.2, 26, -PI / 2, 0xfff5e4);

  // 3. Scattered playful 3D star & polka-dot wall cutouts filling open wall bays cleanly
  const accentCols = [0xffd84a, 0xff8ea8, 0x6ecbff, 0x7be08a, 0xffb347];
  const wallAccents: [number, number, number, number, number, boolean][] = [
    // North wall accents
    [-98, 34, nFaceZ, 0, 0, true],
    [-60, 38, nFaceZ, 0, 1, false],
    [-25, 36, nFaceZ, 0, 2, true],
    [35, 36, nFaceZ, 0, 3, true],
    [56, 37, nFaceZ, 0, 4, false],
    [76, 35, nFaceZ, 0, 0, true],
    // West wall accents (above bed & between posters)
    [wFaceX, 38, -74, PI / 2, 2, true],
    [wFaceX, 38, -36, PI / 2, 0, false],
    [wFaceX, 37, 4, PI / 2, 1, true],
    [wFaceX, 37, 44, PI / 2, 3, false],
    // East wall accents
    [eFaceX, 37, -72, -PI / 2, 0, true],
    [eFaceX, 37, -28, -PI / 2, 3, false],
    [eFaceX, 37, 22, -PI / 2, 1, true],
    [eFaceX, 37, 68, -PI / 2, 2, false],
    // South wall accents
    [-94, 34, sFaceZ, PI, 1, true],
    [-44, 37, sFaceZ, PI, 0, false],
    [8, 37, sFaceZ, PI, 2, true],
    [56, 37, sFaceZ, PI, 3, false],
    [98, 34, sFaceZ, PI, 4, true],
  ];
  wallAccents.forEach(([x, y, z, ry, ci, isStar], idx) => {
    const m = new THREE.Mesh(isStar ? wallStarGeo : wallDotGeo, getMat(accentCols[ci % accentCols.length]));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    if (isStar) m.rotation.z = idx * 0.25;
    ctx.add(m);
  });
}
