import * as THREE from 'three';
import type { Anim } from '@kids/core/rig';
import { toon } from '@kids/core/look';
import type { StageCtx, StageDef } from '../stage-types';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Build a smooth, scalloped, end-tapered surf foam ribbon along a curved path of XZ points. */
function makeSurfRibbon(
  pts: [number, number][],
  normals: [number, number][],
  halfWidth: number,
  scallopAmp = 0.55,
  scallopFreq = 1.35
): THREE.BufferGeometry {
  const n = pts.length;
  const pos = new Float32Array(n * 2 * 3);
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const f = i / Math.max(1, n - 1);
    // Smooth taper to zero width at both ends so there are no sharp rectangle caps
    const endTaper = smoothstep(0, 0.14, f) * smoothstep(1, 0.86, f);
    const scallop = 1 + Math.sin(i * scallopFreq) * scallopAmp + Math.cos(i * scallopFreq * 0.53) * scallopAmp * 0.35;
    const w = halfWidth * endTaper * scallop;
    const [px, pz] = pts[i];
    const [nx, nz] = normals[i];
    const v0 = i * 2;
    pos[v0 * 3] = px - nx * w * 0.55;
    pos[v0 * 3 + 1] = 0;
    pos[v0 * 3 + 2] = pz - nz * w * 0.55;
    pos[(v0 + 1) * 3] = px + nx * w * 0.95;
    pos[(v0 + 1) * 3 + 1] = 0;
    pos[(v0 + 1) * 3 + 2] = pz + nz * w * 0.95;
    if (i < n - 1) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Place a cheering spectator safely off-road facing toward the track. */
function placeFan(
  ctx: StageCtx,
  lookId: string,
  u: number,
  lat: number,
  anim: Anim = 'cheer',
  onTerrain = true
) {
  const ref = ctx.atU(u, 0, 0);
  const pt = ctx.atU(u, lat, 0);
  if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 1.8) return;
  const y = onTerrain ? ctx.terrainY(pt.x, pt.z) : pt.y;
  const yaw = Math.atan2(ref.x - pt.x, ref.z - pt.z);
  ctx.addSpectator(lookId, pt.x, y, pt.z, yaw, anim);
}

/** Place a baked prop along track progress u grounded by its full bounding box so it never hovers on dunes. */
function placeAlongGrounded(
  ctx: StageCtx,
  id: string,
  u: number,
  lat: number,
  opts: { ryOff?: number; scale?: number; minExtra?: number; sink?: number; maxSlope?: number; yOff?: number } = {}
) {
  const pt = ctx.atU(u, lat, 0);
  return ctx.placeGrounded(id, pt.x, pt.z, {
    ry: pt.yaw + (opts.ryOff ?? 0),
    scale: opts.scale,
    minExtra: opts.minExtra ?? 2.0,
    centerXZ: true,
    sink: opts.sink ?? 0.22,
    maxSlope: opts.maxSlope,
    yOff: opts.yOff
  });
}

export const BEACH_STAGE: StageDef = {
  id: 'beach',
  icon: '🏖️',
  name: { es: 'Playa de Nerja', pl: 'Plaża w Nerji', en: 'Nerja Beach' },
  subtitle: {
    es: 'Acantilados, cueva marina y playa',
    pl: 'Klify, morska jaskinia i plaża',
    en: 'Coastal cliffs, sea cave & sunny surf'
  },
  song: 'surf',
  halfWidth: 6.8,
  wallMargin: 0.4,
  grip: 0.96,
  offroadDrag: 0.72,
  roadStyle: 'boardwalk',
  sky: { up: 0x87d5ff, down: 0xffe8c6, sun: 0xfff4d4, fog: 0xc8eef6 },
  ground: 0xf4d898,
  road: 0xd9a76a,
  roadAlt: 0xc99357,
  curbA: 0xe95f56,
  curbB: 0xfff8eb,
  bridgeColor: 0xded4c3,
  pierColor: 0xbcae98,
  color: '#2dc2c9',

  // ~363m closed coastal circuit: beach boardwalk -> cliff climb -> Balcón overlook -> sea-cove viaduct -> sea-cave tunnel
  points: [
    [-22, 0.7, 36, 0],       // P0: Start/Finish on sunlit beach boardwalk
    [-28, 0.6, 4, -0.05],    // P1: Turquoise shoreline past lifeguard & sandcastles
    [-34, 0.8, -28, 0.14],   // P2: Northern palm cove sweep
    [-16, 2.2, -56, 0.17],   // P3: Cliffside ramp ascent begins
    [16, 6.2, -62, 0.18],    // P4: Thrilling Mediterranean cliff climb
    [46, 10.4, -46, 0.19],   // P5: Balcón de Europa coastal overlook (10.5m!)
    [52, 10.6, -12, 0.16],   // P6: High coastal promenade with whitewashed cliffside town
    [40, 9.8, 16, 0.12],     // P7: Entering elevated coastal viaduct bridge
    [22, 8.2, 36, -0.15],    // P8: Crossing viaduct over turquoise sea cove
    [32, 5.6, 60, 0.17],     // P9: South coastal headland bend
    [10, 3.2, 74, 0.16],     // P10: Vaulted coastal sea-cave tunnel!
    [-16, 1.4, 60, 0.12]     // P11: Bursting onto beach past Santa's camper & sleigh
  ],

  boosts: [
    [0.08, -2.0],
    [0.24, 1.6],
    [0.39, 0.0],
    [0.53, -1.8],
    [0.67, 0.0],
    [0.86, 0.0],
    [0.96, 1.8]
  ],
  ramps: [
    [0.19, 1.0, 10.0],
    [0.47, 0.0, 10.6],
    [0.75, -1.2, 9.8]
  ],
  itemRows: [0.12, 0.34, 0.58, 0.79],
  bridges: [[0.61, 0.73]],
  // Golden sandbar shortcut widening the dry east beach side (+1) along P0->P2
  shortcuts: [{ uStart: 0.08, uEnd: 0.16, side: 1, extraWidth: 4.0, color: 0xf7d774 }],

  terrain(x, z) {
    // 1. West ocean seabed drop-off
    const westDrop = smoothstep(-24, -44, x);
    // 2. Turquoise sea-cove lagoon cutting under the viaduct bridge around (26, 24)
    const coveDist = Math.hypot((x - 24) * 0.9, (z - 24) * 1.05);
    const coveBasin = 1 - smoothstep(14, 29, coveDist);
    // Shallow channel connecting the cove gently toward south-west surf
    const outerSea = Math.max(westDrop, coveBasin * 0.92);

    // 3. Rolling golden beach sand dunes
    const dunes =
      0.85 +
      Math.sin(x * 0.055 + z * 0.04) * 1.1 +
      Math.cos(x * 0.09 - z * 0.075) * 0.65 +
      Math.sin((x + z) * 0.03) * 0.55;

    // 4. Dramatic terraced Mediterranean cliffs on East & North sides
    const eastCliff = smoothstep(20, 62, x);
    const northCliff = smoothstep(-32, -74, z) * smoothstep(-30, 8, x);
    const highBackdrop = smoothstep(54, 105, x) + smoothstep(-66, -110, z) * 0.8;
    const rawCliff = Math.max(eastCliff * 11.2, northCliff * 10.8) + highBackdrop * 6.8;
    // Subtle terraced shelves for authentic Andalusian coastal rock strata
    const terrace = rawCliff > 2 ? Math.sin(rawCliff * 1.05) * 0.45 : 0;

    // 5. Southern rocky headland rising over the coastal sea-cave tunnel
    const headlandDist = Math.hypot((x - 16) * 0.75, (z - 78) * 0.85);
    const headland = (1 - smoothstep(16, 44, headlandDist)) * 11.5;

    const landY = dunes + rawCliff + terrace + headland;
    const seaBedY = -2.35 + Math.sin(x * 0.08) * 0.25 + Math.cos(z * 0.07) * 0.2;
    const y = landY * (1 - outerSea) + seaBedY * outerSea;

    // Color zoning: seabed -> wet sand -> golden dunes -> coastal scrub -> lush green clifftops
    let color = 0xf4d898;
    if (y < -0.7) {
      color = 0x5aaeb8;
    } else if (y < 0.15) {
      color = 0xdfc184;
    } else if (y > 9.4) {
      color = 0x7db364;
    } else if (y > 5.2) {
      color = 0xc9b086;
    }

    return { y, color, slopeColor: 0x9b8770 };
  },

  build(ctx) {
    // --- 1. SHIMMERING MULTI-LAYERED TURQUOISE SEA & ROLLING FOAM ---
    const deepGeo = new THREE.PlaneGeometry(310, 340);
    const deepMat = toon({ color: 0x1e8fa8 });
    const seaGeo = new THREE.PlaneGeometry(310, 340, 24, 24);
    const seaMat = new THREE.MeshBasicMaterial({
      color: 0x35c7d4,
      transparent: true,
      opacity: 0.78
    });
    ctx.trackDisposable(deepGeo, deepMat, seaGeo, seaMat);

    const deepSea = new THREE.Mesh(deepGeo, deepMat);
    deepSea.rotation.x = -Math.PI / 2;
    deepSea.position.set(-45, -0.82, 6);
    ctx.add(deepSea);

    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(-45, -0.55, 6);
    ctx.add(sea);

    // Subtle shimmering golden sunlight sparkles twinkling across the west ocean & viaduct sea cove
    const sparkleCount = 170;
    const sparklePos = new Float32Array(sparkleCount * 3);
    const sparkleCol = new Float32Array(sparkleCount * 3);
    const sparkleBase = new Float32Array(sparkleCount * 3);
    const sparklePhase = new Float32Array(sparkleCount);
    const sparkleSpeed = new Float32Array(sparkleCount);
    let sSeed = 48271;
    const sRng = () => {
      sSeed = (sSeed * 16807) % 2147483647;
      return (sSeed - 1) / 2147483646;
    };
    const sparklePalette = [new THREE.Color(0xfff5c0), new THREE.Color(0xffe07d), new THREE.Color(0xffffff)];
    for (let i = 0; i < sparkleCount; i++) {
      let sx: number;
      let sz: number;
      if (i < 130) {
        // West turquoise ocean
        sx = -112 + sRng() * 72;
        sz = -68 + sRng() * 140;
      } else {
        // Viaduct sea cove lagoon
        const ang = sRng() * Math.PI * 2;
        const rad = 1.5 + Math.sqrt(sRng()) * 9.8;
        sx = 23.5 + Math.cos(ang) * rad;
        sz = 24.5 + Math.sin(ang) * (rad * 0.88);
      }
      sparklePos[i * 3] = sx;
      sparklePos[i * 3 + 1] = -0.44;
      sparklePos[i * 3 + 2] = sz;
      const c = sparklePalette[i % sparklePalette.length];
      sparkleBase[i * 3] = c.r;
      sparkleBase[i * 3 + 1] = c.g;
      sparkleBase[i * 3 + 2] = c.b;
      sparklePhase[i] = sRng() * Math.PI * 2;
      sparkleSpeed[i] = 1.6 + sRng() * 2.4;
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
    sparkleGeo.setAttribute('color', new THREE.BufferAttribute(sparkleCol, 3));
    const sparkleMat = new THREE.PointsMaterial({
      size: 0.72,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    ctx.trackDisposable(sparkleGeo, sparkleMat);
    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    ctx.add(sparkles);

    // Organic curved shoreline surf ribbons hugging the actual western beach & viaduct sea cove
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xf4feff,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide
    });
    const surfAquaMat = new THREE.MeshBasicMaterial({
      color: 0x9cf0f6,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide
    });
    ctx.trackDisposable(foamMat, surfAquaMat);

    // Sample the true western shoreline where blended terrain dips beneath the sea surface (y ≈ -0.55)
    const rawShoreX: number[] = [];
    const shoreZ: number[] = [];
    for (let z = -66; z <= 70; z += 4) {
      let sx = -42;
      for (let x = -22; x >= -54; x -= 0.75) {
        if (ctx.terrainY(x, z) <= -0.55) {
          sx = x;
          break;
        }
      }
      rawShoreX.push(sx);
      shoreZ.push(z);
    }
    // Gentle moving-average smooth so surf ribbons flow in silky coastal curves
    const smoothShorePts: [number, number][] = [];
    const shoreNorms: [number, number][] = [];
    for (let i = 0; i < rawShoreX.length; i++) {
      let sum = 0;
      let cnt = 0;
      for (let k = -2; k <= 2; k++) {
        const j = clamp(i + k, 0, rawShoreX.length - 1);
        sum += rawShoreX[j];
        cnt++;
      }
      smoothShorePts.push([sum / cnt, shoreZ[i]]);
    }
    for (let i = 0; i < smoothShorePts.length; i++) {
      const a = smoothShorePts[Math.max(0, i - 1)];
      const b = smoothShorePts[Math.min(smoothShorePts.length - 1, i + 1)];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const l = Math.hypot(dx, dz) || 1;
      // Normal pointing seaward (-X)
      shoreNorms.push([-dz / l, dx / l]);
    }

    const foamRibbons: { mesh: THREE.Mesh; nx: number; nz: number; baseY: number; phase: number; amp: number }[] = [];
    // Two staggered curved western shoreline surf lines + soft pale-aqua wash band
    const shoreSpecs: { offset: number; width: number; mat: THREE.Material; baseY: number; phase: number; amp: number; freq: number }[] = [
      { offset: 0.4, width: 1.55, mat: foamMat, baseY: -0.47, phase: 0, amp: 1.35, freq: 0.9 },
      { offset: 2.9, width: 2.35, mat: surfAquaMat, baseY: -0.49, phase: 1.3, amp: 1.75, freq: 0.72 },
      { offset: 5.4, width: 1.05, mat: foamMat, baseY: -0.48, phase: 2.6, amp: 2.1, freq: 1.15 }
    ];
    for (const sp of shoreSpecs) {
      const pts: [number, number][] = smoothShorePts.map(([px, pz], idx) => [
        px + shoreNorms[idx][0] * sp.offset,
        pz + shoreNorms[idx][1] * sp.offset
      ]);
      const g = makeSurfRibbon(pts, shoreNorms, sp.width, 0.48, sp.freq);
      ctx.trackDisposable(g);
      const m = new THREE.Mesh(g, sp.mat);
      m.position.y = sp.baseY;
      ctx.add(m);
      foamRibbons.push({ mesh: m, nx: -1, nz: 0, baseY: sp.baseY, phase: sp.phase, amp: sp.amp });
    }

    // Soft scalloped curved surf arc hugging the turquoise viaduct sea-cove perimeter
    const covePts: [number, number][] = [];
    const coveNorms: [number, number][] = [];
    for (let i = 0; i <= 26; i++) {
      const ang = -0.3 + (i / 26) * (Math.PI * 2 + 0.05);
      const radX = 12.2 + Math.sin(ang * 3) * 1.1;
      const radZ = 10.6 + Math.cos(ang * 2) * 0.9;
      covePts.push([23.5 + Math.cos(ang) * radX, 24.5 + Math.sin(ang) * radZ]);
      coveNorms.push([-Math.cos(ang), -Math.sin(ang)]);
    }
    const coveWhiteGeo = makeSurfRibbon(covePts, coveNorms, 1.05, 0.5, 1.2);
    const coveAquaGeo = makeSurfRibbon(covePts, coveNorms, 2.0, 0.35, 0.85);
    ctx.trackDisposable(coveWhiteGeo, coveAquaGeo);
    const coveFoam = new THREE.Mesh(coveWhiteGeo, foamMat);
    coveFoam.position.y = -0.47;
    ctx.add(coveFoam);
    const coveWash = new THREE.Mesh(coveAquaGeo, surfAquaMat);
    coveWash.position.y = -0.49;
    ctx.add(coveWash);

    // Soft gentle sea-foam spray emitters along the western surf edge & cove shore
    const sprayIndices = [5, 10, 15, 20, 25, 30];
    for (const idx of sprayIndices) {
      if (idx >= smoothShorePts.length) continue;
      const [sx, sz] = smoothShorePts[idx];
      ctx.addEmitter(sx - 0.8, -0.36, sz, {
        color: [0xe8fcff, 0x9ef0f7, 0xffffff],
        rate: 5,
        spread: 1.5,
        up: 1.9,
        size: 0.24,
        life: 0.95,
        grav: 4.8
      });
    }
    ctx.addEmitter(23.5, -0.36, 15.0, {
      color: [0xe8fcff, 0x9ef0f7, 0xffffff],
      rate: 5,
      spread: 1.8,
      up: 1.8,
      size: 0.24,
      life: 0.9,
      grav: 4.8
    });

    // Bobbing boats, pedalo & floating buoys well clear of the shoreline sand (x < -44 on west sea, deep inside cove)
    const bobbers: { obj: THREE.Object3D; baseY: number; phase: number; rollAmp: number }[] = [];
    const addFloater = (id: string, x: number, z: number, ry: number, scale = 1.1, yOff = -0.52) => {
      const o = ctx.put(id, x, yOff, z, ry, scale);
      bobbers.push({ obj: o, baseY: yOff, phase: x * 0.13 + z * 0.09, rollAmp: 0.08 });
    };
    addFloater('rowboat_red', -50, 22, 0.5, 1.25);
    addFloater('rowboat_blue', -56, -12, -0.7, 1.25);
    addFloater('pedalo', -47, -38, 1.1, 1.2);
    addFloater('rowboat_red', 24, 25, 0.8, 1.15);   // Right under the coastal viaduct cove!
    addFloater('pedalo', 18, 19, -0.4, 1.1);
    addFloater('buoy', -48, 42, 0, 1.25, -0.48);
    addFloater('buoy', -46, 8, 0.4, 1.25, -0.48);
    addFloater('buoy', -52, -24, 0.8, 1.25, -0.48);
    addFloater('buoy', 28, 30, 0.2, 1.15, -0.48);
    addFloater('buoy', 15, 29, 0.6, 1.15, -0.48);
    addFloater('flamingo', 10, 14, -0.6, 1.3, -0.08); // Float cheerfully right on top of the turquoise sea cove!

    // Delightful gliding coastal sailboats far off the western turquoise horizon
    const sailHullGeo = new THREE.BoxGeometry(1.55, 0.55, 3.8);
    const sailBowGeo = new THREE.ConeGeometry(1.08, 1.4, 4);
    sailBowGeo.rotateX(Math.PI / 2);
    sailBowGeo.rotateZ(Math.PI / 4);
    const sailMastGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.6, 6);
    const mainSailGeo = new THREE.ConeGeometry(1.45, 3.6, 3);
    mainSailGeo.scale(0.12, 1, 1);
    const jibSailGeo = new THREE.ConeGeometry(0.95, 2.5, 3);
    jibSailGeo.scale(0.1, 1, 1);
    const pennantGeo = new THREE.ConeGeometry(0.16, 0.72, 3);
    pennantGeo.rotateX(-Math.PI / 2);
    const hullWhiteMat = toon({ color: 0xfbf8f1 });
    const hullTrimMat = toon({ color: 0xe95f56 });
    const hullTealMat = toon({ color: 0x2fa8bc });
    const mastMat = toon({ color: 0x9c6e42 });
    const sailCreamMat = toon({ color: 0xfff8eb });
    const sailCoralMat = toon({ color: 0xff7b66 });
    const sailAquaMat = toon({ color: 0x52d1d9 });
    ctx.trackDisposable(
      sailHullGeo, sailBowGeo, sailMastGeo, mainSailGeo, jibSailGeo, pennantGeo,
      hullWhiteMat, hullTrimMat, hullTealMat, mastMat, sailCreamMat, sailCoralMat, sailAquaMat
    );
    const sailboats: {
      root: THREE.Group;
      cx: number;
      cz: number;
      rx: number;
      rz: number;
      speed: number;
      phase: number;
      scale: number;
    }[] = [];
    const sailConfigs: [number, number, number, number, number, number, number, THREE.Material, THREE.Material][] = [
      [-78, 2, 10, 24, 0.11, 0.3, 1.35, hullTrimMat, sailCoralMat],
      [-74, -42, 8, 14, -0.14, 0.65, 1.15, hullTealMat, sailAquaMat]
    ];
    for (const [cx, cz, rx, rz, speed, phase, sc, trimMat, accentSailMat] of sailConfigs) {
      const root = new THREE.Group();
      const hull = new THREE.Mesh(sailHullGeo, hullWhiteMat);
      hull.position.y = 0.2;
      hull.castShadow = true;
      const bow = new THREE.Mesh(sailBowGeo, trimMat);
      bow.position.set(0, 0.22, 2.35);
      bow.scale.set(0.95, 0.42, 1);
      const mast = new THREE.Mesh(sailMastGeo, mastMat);
      mast.position.set(0, 2.45, 0.1);
      const mainSail = new THREE.Mesh(mainSailGeo, sailCreamMat);
      mainSail.position.set(0.06, 2.65, -0.58);
      mainSail.rotation.y = 0.12;
      const jib = new THREE.Mesh(jibSailGeo, accentSailMat);
      jib.position.set(-0.04, 2.1, 1.15);
      jib.rotation.y = -0.1;
      const flag = new THREE.Mesh(pennantGeo, accentSailMat);
      flag.position.set(0, 4.72, -0.26);
      root.add(hull, bow, mast, mainSail, jib, flag);
      root.scale.setScalar(sc);
      ctx.add(root);
      sailboats.push({ root, cx, cz, rx, rz, speed, phase, scale: sc });
    }

    // Stylized animated white seagulls gently circling above the sunlit beach & Balcón cliff
    const gullBodyGeo = new THREE.ConeGeometry(0.18, 0.95, 6);
    gullBodyGeo.rotateX(Math.PI / 2);
    const gullWingGeo = new THREE.BoxGeometry(0.92, 0.06, 0.34);
    gullWingGeo.translate(0.46, 0, 0);
    const gullTipGeo = new THREE.BoxGeometry(0.32, 0.055, 0.24);
    gullTipGeo.translate(0.96, 0, -0.04);
    const gullBeakGeo = new THREE.ConeGeometry(0.06, 0.22, 4);
    gullBeakGeo.rotateX(Math.PI / 2);
    const gullWhiteMat = toon({ color: 0xfbfdff });
    const gullTipMat = toon({ color: 0xaab7c4 });
    const gullBeakMat = toon({ color: 0xf29f3d });
    ctx.trackDisposable(gullBodyGeo, gullWingGeo, gullTipGeo, gullBeakGeo, gullWhiteMat, gullTipMat, gullBeakMat);

    const gulls: {
      root: THREE.Group;
      leftWing: THREE.Group;
      rightWing: THREE.Group;
      cx: number;
      cz: number;
      rx: number;
      rz: number;
      y: number;
      speed: number;
      phase: number;
      flapRate: number;
    }[] = [];
    const gullConfigs: [number, number, number, number, number, number, number][] = [
      [-20, 8, 18, 14, 15.5, 0.34, 0.0],
      [-28, -14, 22, 16, 18.0, 0.29, 1.4],
      [-10, 28, 16, 12, 14.0, 0.38, 2.7],
      [34, -22, 20, 17, 22.5, 0.27, 0.9],
      [44, -8, 15, 19, 24.5, 0.31, 3.6],
      [22, 24, 17, 13, 19.0, 0.35, 4.8],
      [-14, -40, 20, 14, 17.0, 0.32, 5.5]
    ];
    for (let i = 0; i < gullConfigs.length; i++) {
      const [cx, cz, rx, rz, y, speed, phase] = gullConfigs[i];
      const root = new THREE.Group();
      const body = new THREE.Mesh(gullBodyGeo, gullWhiteMat);
      root.add(body);
      const beak = new THREE.Mesh(gullBeakGeo, gullBeakMat);
      beak.position.set(0, 0.02, 0.54);
      root.add(beak);
      const rightWing = new THREE.Group();
      rightWing.position.set(0.1, 0.06, 0.05);
      rightWing.add(new THREE.Mesh(gullWingGeo, gullWhiteMat));
      rightWing.add(new THREE.Mesh(gullTipGeo, gullTipMat));
      root.add(rightWing);
      const leftWing = new THREE.Group();
      leftWing.position.set(-0.1, 0.06, 0.05);
      leftWing.rotation.y = Math.PI;
      leftWing.add(new THREE.Mesh(gullWingGeo, gullWhiteMat));
      leftWing.add(new THREE.Mesh(gullTipGeo, gullTipMat));
      root.add(leftWing);
      root.scale.setScalar(1.05 + (i % 3) * 0.14);
      ctx.add(root);
      gulls.push({ root, leftWing, rightWing, cx, cz, rx, rz, y, speed, phase, flapRate: 4.8 + (i % 3) * 0.65 });
    }

    ctx.addAnim((t) => {
      sea.position.y = -0.55 + Math.sin(t * 1.4) * 0.08;
      sparkles.position.y = Math.sin(t * 1.4) * 0.06;
      const colAttr = sparkleGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < sparkleCount; i++) {
        const s = Math.max(0, Math.sin(t * sparkleSpeed[i] + sparklePhase[i]));
        const glint = 0.08 + 0.92 * s * s * s * s;
        colAttr.setXYZ(i, sparkleBase[i * 3] * glint, sparkleBase[i * 3 + 1] * glint, sparkleBase[i * 3 + 2] * glint);
      }
      colAttr.needsUpdate = true;
      for (const r of foamRibbons) {
        const wave = Math.sin(t * 1.55 + r.phase);
        r.mesh.position.x = r.nx * wave * r.amp;
        r.mesh.position.y = r.baseY + Math.sin(t * 1.4 + r.phase) * 0.04;
      }
      const covePulse = 1 + Math.sin(t * 1.45) * 0.06;
      coveFoam.scale.set(covePulse, 1, covePulse);
      coveFoam.position.set(23.5 * (1 - covePulse), -0.47 + Math.sin(t * 1.4) * 0.04, 24.5 * (1 - covePulse));
      const washPulse = 1 + Math.sin(t * 1.2 + 1.1) * 0.08;
      coveWash.scale.set(washPulse, 1, washPulse);
      coveWash.position.set(23.5 * (1 - washPulse), -0.49 + Math.sin(t * 1.4 + 0.9) * 0.04, 24.5 * (1 - washPulse));
      for (const b of bobbers) {
        b.obj.position.y = b.baseY + Math.sin(t * 2.1 + b.phase) * 0.14;
        b.obj.rotation.z = Math.sin(t * 1.7 + b.phase) * b.rollAmp;
        b.obj.rotation.x = Math.cos(t * 1.5 + b.phase) * b.rollAmp * 0.7;
      }
      for (const sb of sailboats) {
        const a = t * sb.speed + sb.phase;
        const x = sb.cx + Math.cos(a) * sb.rx;
        const z = sb.cz + Math.sin(a) * sb.rz;
        const dx = -Math.sin(a) * sb.rx * sb.speed;
        const dz = Math.cos(a) * sb.rz * sb.speed;
        sb.root.position.set(x, -0.56 + Math.sin(t * 1.65 + sb.phase) * 0.1, z);
        sb.root.rotation.y = Math.atan2(dx, dz);
        sb.root.rotation.z = Math.sin(t * 1.4 + sb.phase) * 0.08 + 0.06;
        sb.root.rotation.x = Math.cos(t * 1.2 + sb.phase) * 0.04;
      }
      for (const g of gulls) {
        const a = t * g.speed + g.phase;
        const x = g.cx + Math.cos(a) * g.rx;
        const z = g.cz + Math.sin(a) * g.rz;
        const dx = -Math.sin(a) * g.rx;
        const dz = Math.cos(a) * g.rz;
        g.root.position.set(x, g.y + Math.sin(t * 1.8 + g.phase) * 0.9, z);
        g.root.rotation.y = Math.atan2(dx, dz);
        g.root.rotation.z = -0.18;
        const flap = Math.sin(t * g.flapRate + g.phase) * 0.52 + 0.1;
        g.rightWing.rotation.z = flap;
        g.leftWing.rotation.z = flap;
      }
    });

    // --- 2. COASTAL ARCHITECTURE: GUARDRAILS, ARCHES & SEA-CAVE TUNNEL ---
    // Whitewashed Balcón de Europa coastal balustrade along the ocean-facing (+1) edge of the high cliff overlook
    ctx.addGuardrail(0.39, 0.615, 1, {
      style: 'stone',
      color: 0xf7f2e8,
      accent: 0x2fa8bc,
      height: 1.15
    });
    // Timber coastal fence guarding the sea-cove (+1) side leading from viaduct into the sea cave
    ctx.addGuardrail(0.73, 0.81, 1, {
      style: 'wood',
      color: 0xb98552,
      accent: 0xf5ecd9,
      height: 1.0
    });

    // Vaulted coastal sea-cave tunnel through the southern rocky headland with warm glowing lanterns
    ctx.addTunnel(0.815, 0.915, {
      color: 0x86705c,
      innerColor: 0x5c4b3c,
      height: 6.4,
      lanterns: true
    });

    // Festive beach garlands & stone Balcón arch (clear of both the [0.08, 0.16] shortcut & u=0 start gantry!)
    ctx.addArch(0.21, { style: 'garland', color: 0xf3e5cb, height: 6.2 });
    ctx.addArch(0.29, { style: 'garland', color: 0xf3e5cb, height: 6.2 });
    ctx.addArch(0.49, {
      style: 'stone',
      color: 0xf7f1e5,
      accent: 0x2fb3ba,
      bannerColor: 0x2fb3ba,
      height: 6.6,
      thickness: 1.05
    });

    // --- 3. BEACHFRONT LANDMARKS, SANTA'S CAMP & CHIRINGUITO ---
    // Lifeguard tower, surf rack & beach hut grounded by bounding box so nothing hovers on dune slopes
    placeAlongGrounded(ctx, 'lifeguard', 0.07, -11.5, { ryOff: Math.PI * 0.5, scale: 1.25, minExtra: 2.2, sink: 0.22 });
    placeAlongGrounded(ctx, 'surfrack', 0.05, -10.8, { ryOff: Math.PI * 0.4, scale: 1.2, minExtra: 2.0, sink: 0.22 });
    placeAlongGrounded(ctx, 'hut', 0.11, 14.8, { ryOff: -Math.PI * 0.5, scale: 1.2, minExtra: 3.5, sink: 0.22 });
    placeAlongGrounded(ctx, 'grillboat', 0.13, 14.5, { ryOff: -Math.PI * 0.3, scale: 1.15, minExtra: 2.5, sink: 0.22 });
    placeAlongGrounded(ctx, 'churrovan', 0.03, 12.6, { ryOff: -Math.PI * 0.55, scale: 1.15, minExtra: 3.0, sink: 0.22 });
    placeAlongGrounded(ctx, 'icecart', 0.045, 12.4, { ryOff: -Math.PI * 0.5, scale: 1.2, minExtra: 2.4, sink: 0.22 });

    // Giant sandcastles & sandman grounded snugly along the golden shore
    ctx.placeGrounded('castle', -10, 22, { ry: 0.4, scale: 2.0, minExtra: 3.0, centerXZ: true, sink: 0.22 });
    ctx.placeGrounded('castle', -14, -10, { ry: -0.5, scale: 1.7, minExtra: 3.0, centerXZ: true, sink: 0.22 });
    ctx.placeGrounded('castle', -39, -12, { ry: 0.8, scale: 1.6, minExtra: 2.6, centerXZ: true, sink: 0.22 });
    ctx.placeGrounded('sandman', -12, 6, { ry: 1.2, scale: 1.35, minExtra: 2.6, centerXZ: true, sink: 0.22 });
    ctx.placeGrounded('boat_flipped', -36, 16, { ry: 0.6, scale: 1.15, minExtra: 2.6, centerXZ: true, sink: 0.22 });

    // Santa's sunny beach holiday camp seated flat on golden sand in the open beach center (away from the headland slope!)
    ctx.placeGrounded('camper', -5, 21, { ry: -Math.PI * 0.55, scale: 1.2, minExtra: 3.5, centerXZ: true, sink: 0.25, maxSlope: 0.22 });
    ctx.placeGrounded('sleigh', -8, 28, { ry: -Math.PI * 0.35, scale: 1.2, minExtra: 3.0, centerXZ: true, sink: 0.25, maxSlope: 0.22 });
    ctx.placeGrounded('sandman', -3, 25, { ry: -0.6, scale: 1.3, minExtra: 2.8, centerXZ: true, sink: 0.22 });

    // Colorful beach umbrella & lounger clusters grounded flat on sand so nothing floats on steep headland slopes
    const beachClusters: [number, number, number][] = [
      [-9, 32, 0.2],
      [-11, 14, -0.4],
      [-12, -22, 0.6],
      [-4, -36, 0.1],
      [6, -24, -0.7],
      [2, 2, 0.4]
    ];
    for (const [bx, bz, rot] of beachClusters) {
      ctx.placeGrounded('parasol', bx, bz, { ry: rot, scale: 1.15, minExtra: 2.8, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
      ctx.placeGrounded('deckchair', bx + 2.1, bz + 0.8, { ry: rot + 0.5, scale: 1.1, minExtra: 2.4, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
      ctx.placeGrounded('lounger', bx - 2.0, bz - 1.1, { ry: rot - 0.3, scale: 1.1, minExtra: 2.4, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
      ctx.placeGrounded('cooler', bx + 1.0, bz - 1.6, { ry: rot, scale: 1.1, minExtra: 2.2, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
    }
    ctx.placeGrounded('surfboard', -14, 28, { ry: 0.3, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.16, maxSlope: 0.18 });
    ctx.placeGrounded('surfboard', -12, -4, { ry: -0.4, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.16, maxSlope: 0.18 });
    // Bright sunny dune umbrella + twin surfboards accent clear of road & sandbar shortcut
    ctx.placeGrounded('parasol', 4, 36, { ry: -0.35, scale: 1.22, minExtra: 2.8, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
    ctx.placeGrounded('surfboard', 5.8, 35.2, { ry: 0.55, scale: 1.22, minExtra: 2.4, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
    ctx.placeGrounded('surfboard', 2.4, 36.8, { ry: -0.8, scale: 1.18, minExtra: 2.4, centerXZ: true, sink: 0.20, maxSlope: 0.16 });
    ctx.placeGrounded('flamingo', -36, 30, { ry: 0.5, scale: 1.3, minExtra: 2.4, centerXZ: true, sink: 0.14 });

    // --- 4. HIGH EAST CLIFF WHITEWASHED NERJA OVERLOOK & BALCÓN PROPS ---
    // Whitewashed coastal cafes, hostals & Andalusian houses grounded with deep limestone plinths on slopes
    ctx.placeGrounded('cafe', 68, -28, { ry: -Math.PI * 0.5, scale: 1.15, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('hostal', 69, -10, { ry: -Math.PI * 0.5, scale: 1.15, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('hu1', 64, -48, { ry: -Math.PI * 0.32, scale: 1.1, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('hu3', 44, -68, { ry: -Math.PI * 0.12, scale: 1.1, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('ca0', 62, 12, { ry: -Math.PI * 0.58, scale: 1.1, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('ca2', 52, 48, { ry: -Math.PI * 0.72, scale: 1.1, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });
    ctx.placeGrounded('ermita', 22, -82, { ry: 0.15, scale: 1.15, minExtra: 7.5, centerXZ: true, plinthColor: 0xc2b29b });

    // Balcón de Europa promenade lamps, benches, cannon & planters (side -1 is cliff promenade; +1 is ocean balustrade)
    for (let u = 0.44; u <= 0.59; u += 0.03) {
      placeAlongGrounded(ctx, 'lamp', u, -9.8, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0, sink: 0.22 });
      placeAlongGrounded(ctx, 'planter', u + 0.015, -9.6, { ryOff: -Math.PI * 0.5, scale: 1.15, minExtra: 2.0, sink: 0.22 });
    }
    ctx.placeAlong('cannon_base', 0.51, 9.6, { ryOff: -Math.PI * 0.5, scale: 1.25, onTerrain: false, minExtra: 1.8 });
    placeAlongGrounded(ctx, 'bench', 0.47, -10.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2, sink: 0.22 });
    placeAlongGrounded(ctx, 'bench', 0.55, -10.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2, sink: 0.22 });
    placeAlongGrounded(ctx, 'signpost', 0.25, 10.5, { ryOff: -Math.PI * 0.4, scale: 1.2, minExtra: 2.2, sink: 0.22 });

    // --- 5. DENSE PALM GROVES, CLIFF BOULDERS & MEDITERRANEAN FLORA ---
    const palms: [string, number, number, number][] = [
      ['palm_a', -8, 42, 1.15],
      ['palm_b', -4, 30, 1.2],
      ['palm_a', -7, 16, 1.1],
      ['palm_small', -9, 0, 1.25],
      ['palm_b', -14, -18, 1.2],
      ['palm_a', -26, -42, 1.15],
      ['palm_b', -44, -42, 1.1],
      ['palm_a', -8, -42, 1.2],
      ['palm_small', 4, -44, 1.15],
      ['palm_a', 18, -36, 1.25],
      ['palm_b', 28, -22, 1.15],
      ['palm_a', 14, -12, 1.2],
      ['palm_b', 4, -8, 1.1],
      ['palm_small', 2, 14, 1.2],
      ['palm_a', -2, 26, 1.15],
      ['palm_b', 8, 42, 1.2],
      ['palm_a', -6, 74, 1.2],
      ['palm_b', -28, 70, 1.15],
      ['palm_a', -34, 52, 1.2],
      ['palm_a', 58, -36, 1.15],
      ['palm_b', 60, -2, 1.1],
      ['palm_small', 50, 28, 1.2],
      // Framing palms flanking both sea-cave tunnel portals & headland crest
      ['palm_a', 31, 78, 1.2],
      ['palm_small', 18, 60, 1.15],
      ['palm_b', -18, 72, 1.2],
      ['palm_small', -8, 76, 1.15]
    ];
    for (let i = 0; i < palms.length; i++) {
      const [id, px, pz, sc] = palms[i];
      ctx.placeGrounded(id, px, pz, { ry: i * 1.17, scale: sc, minExtra: 3.0, centerXZ: true, sink: 0.28 });
    }

    // Coastal cliff boulders framing the ramp, sea-cave mouth & rocky headlands
    const boulders: [string, number, number, number][] = [
      ['rock_c', -4, -68, 2.4],
      ['rock_b', 10, -73, 2.2],
      ['rock_c', 26, -72, 2.5],
      ['rock_c', 38, -58, 2.2],
      ['rock_b', 34, -36, 1.9],
      ['rock_c', 36, -12, 2.1],
      ['rock_b', 44, 40, 2.3],
      ['rock_c', 44, 62, 2.6],
      ['rock_c', 26, 84, 2.8],
      ['rock_b', 14, 86, 2.5],
      ['rock_c', 0, 82, 2.6],
      ['rock_b', 18, 60, 2.0],
      ['rock_a', -4, 66, 1.9],
      ['rock_c', -26, 72, 2.1],
      ['rock_b', -40, -18, 1.8],
      ['rock_a', -38, 28, 1.6],
      // Extra headland boulders wrapping both sea-cave portals so the tunnel merges smoothly into rock
      ['rock_c', 33, 73, 2.7],
      ['rock_b', 20, 80, 2.6],
      ['rock_c', 8, 84, 2.9],
      ['rock_b', -6, 77, 2.4],
      ['rock_c', -16, 74, 2.5],
      ['rock_b', 12, 62, 2.1],
      ['rock_c', 2, 61, 2.2],
      ['rock_a', 29, 60, 1.9]
    ];
    for (let i = 0; i < boulders.length; i++) {
      const [id, rx, rz, sc] = boulders[i];
      ctx.placeGrounded(id, rx, rz, { ry: i * 0.9, scale: sc, minExtra: 2.8, centerXZ: true, sink: 0.34 });
    }

    // Mediterranean coastal shrubs, agaves, cacti & bougainvillea on the cliffs
    const flora: [string, number, number, number][] = [
      ['agave', 8, -48, 1.3],
      ['cactus_big', 22, -46, 1.2],
      ['bush_pink', 34, -46, 1.3],
      ['agave', 42, -26, 1.2],
      ['bush_white', 58, -20, 1.3],
      ['bush_pink', 56, 2, 1.3],
      ['cactus_big', 48, 36, 1.15],
      ['agave', 30, 48, 1.3],
      ['bush_pink', 4, 58, 1.3],
      ['flowers', -10, 38, 1.4],
      ['flowers', -12, 18, 1.4],
      ['bush_green', 24, -68, 1.3],
      ['cypress', 66, -38, 1.25],
      ['cypress', 66, 2, 1.25]
    ];
    for (let i = 0; i < flora.length; i++) {
      const [id, fx, fz, sc] = flora[i];
      ctx.placeGrounded(id, fx, fz, { ry: i * 0.8, scale: sc, minExtra: 2.6, centerXZ: true, sink: 0.24 });
    }

    // --- 6. CHEERING SPECTATORS ALONG BEACH, SANTA'S CAMP & BALCÓN ---
    const fans: [string, number, number, Anim, boolean][] = [
      ['olga', 0.02, 9.6, 'cheer', true],
      ['manolo', 0.04, 9.8, 'wave', true],
      ['leo', 0.08, -9.6, 'ola', true],
      ['vega', 0.11, -9.8, 'dance', true],
      ['rafa', 0.055, 10.6, 'clap', true],
      ['lucia', 0.28, 10.0, 'cheer', true],
      ['klaus', 0.47, -9.8, 'wave', true],
      ['carmen', 0.51, -9.8, 'ola', true],
      ['paco', 0.55, -9.8, 'cheer', true],
      ['pepa', 0.58, -9.6, 'clap', true],
      ['santa', 0.94, 9.8, 'dance', true],
      ['nina', 0.97, 9.8, 'cheer', true]
    ];
    for (const [lookId, u, lat, anim, onTerrain] of fans) {
      placeFan(ctx, lookId, u, lat, anim, onTerrain);
    }
  }
};
