import * as THREE from 'three';
import type { Anim } from '@kids/core/rig';
import type { StageCtx, StageDef } from '../stage-types';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Place a cheering villager safely off-road facing toward the track. */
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
  const y = onTerrain ? ctx.terrainY(pt.x, pt.z) - 0.05 : pt.y;
  const yaw = Math.atan2(ref.x - pt.x, ref.z - pt.z);
  ctx.addSpectator(lookId, pt.x, y, pt.z, yaw, anim);
}

/** Place a baked prop along track progress u grounded by its full bounding box so it never hovers on slopes. */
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

export const PLAZA_STAGE: StageDef = {
  id: 'plaza',
  icon: '🎄',
  name: { es: 'Plaza de Nerja', pl: 'Rynek w Nerji', en: 'Nerja Plaza' },
  subtitle: {
    es: 'Calles blancas, mercadillo y fiesta',
    pl: 'Białe uliczki, targ i fiesta',
    en: 'Whitewashed streets, market & fiesta'
  },
  song: 'rumba',
  halfWidth: 6.5,
  wallMargin: 0.4,
  grip: 1.0,
  offroadDrag: 0.78,
  roadStyle: 'cobble',
  // Warm Andalusian golden-hour fiesta sky with soft glowing lamps, windows & xmastree lights
  sky: { up: 0xf7cfad, down: 0xecc39e, sun: 0xffe2a8, fog: 0xf2d9be, night: 0.36 },
  ground: 0xe7cfa8,
  road: 0xd9cbb8,
  roadAlt: 0xc8b8a2,
  curbA: 0xd94b43,
  curbB: 0xfaf3e3,
  bridgeColor: 0xdfd3be,
  pierColor: 0xc2b29b,
  color: '#e85d4a',

  // ~358m hilly Andalusian village street circuit: Festive Plaza -> whitewashed street climb -> hilltop hairpin -> stone aqueduct -> archway tunnel
  points: [
    [6, 0.2, 46, 0],          // P0: Start/Finish at Grand Festive Plaza
    [-24, 0.2, 46, 0],        // P1: Market plaza boulevard past stalls, stage & hinchable
    [-52, 0.8, 32, 0.15],     // P2: Sweeping into whitewashed Calle Blanca
    [-56, 3.0, 0, -0.09],     // P3: Climbing cobbled street past iglesia & torre
    [-62, 5.6, -28, 0.16],    // P4: Steep cobblestone hill climb & banked village curve
    [-34, 8.2, -52, 0.15],    // P5: Upper terraced hillside crest (8.5m!)
    [2, 8.6, -54, 0.10],      // P6: High panoramic village balcony street
    [38, 7.8, -46, 0.16],     // P7: Banked hillside hairpin overlooking town
    [52, 6.4, -18, 0.14],     // P8: Entering stone village aqueduct/bridge
    [40, 4.8, 12, -0.10],     // P9: Crossing aqueduct overlooking festive market square
    [42, 2.4, 32, 0.15],      // P10: Diving under stone village archway tunnel
    [28, 0.6, 46, 0.14]       // P11: Bursting back onto the Plaza fiesta straight
  ],

  boosts: [
    [0.07, -1.8],
    [0.21, 1.4],
    [0.36, 0.0],
    [0.52, -1.6],
    [0.68, 1.4],
    [0.78, 0.0],
    [0.95, 0.0]
  ],
  ramps: [
    [0.14, 1.6, 9.8],
    [0.48, 0.0, 10.2],
    [0.75, -1.5, 9.6]
  ],
  itemRows: [0.11, 0.31, 0.56, 0.80],
  bridges: [[0.71, 0.84]],
  // Golden cobblestone fiesta shortcut widening the flat inner market plaza side (+1) along P0->P2
  shortcuts: [{ uStart: 0.10, uEnd: 0.18, side: 1, extraWidth: 4.0, color: 0xf4c645 }],

  terrain(x, z) {
    // 1. Terraced Andalusian hillside rising smoothly from lower plaza (z > -8) up into northern hills (z < -18)
    const northSlope = smoothstep(-8, -60, z) * 9.0 + smoothstep(-58, -110, z) * 5.6;
    // Rich rolling olive-green Andalusian backdrop hills beyond the west, east & south outer ring
    const westHill = smoothstep(-58, -98, x) * 7.8 + smoothstep(-74, -124, x) * 6.5;
    const eastHill = smoothstep(56, 102, x) * 6.6 * smoothstep(38, -24, z) + smoothstep(66, 120, x) * 4.8;
    const southRim = smoothstep(56, 98, z) * 6.2 + smoothstep(74, 125, z) * 5.4;
    const outerDist = Math.hypot(x * 0.92, (z - 4) * 1.02);
    const rollingHills =
      smoothstep(64, 108, outerDist) *
      (Math.sin(x * 0.048 + z * 0.038) * 1.8 + Math.cos(x * 0.036 - z * 0.052) * 1.4 + 2.2);

    // Keep the central festive plaza & eastern aqueduct floor flat and low so the stone bridge soars above it!
    const aqueductCut =
      (1 - smoothstep(14, 28, Math.hypot(x - 44, z + 4))) * 4.5;

    const rawRise = Math.max(0, northSlope + westHill + eastHill + southRim + rollingHills - aqueductCut);
    const terraceRipple = rawRise > 1.5 ? Math.sin(rawRise * 1.15) * 0.38 : 0;
    const micro = Math.sin(x * 0.06 + z * 0.05) * 0.25 + Math.cos(x * 0.045 - z * 0.07) * 0.2;
    const y = Math.max(0, rawRise + terraceRipple + micro * smoothstep(1.0, 4.0, rawRise));

    // Outer lush Andalusian olive-meadow hills eliminate any barren tan desert behind the village
    const inBackdrop = x < -68 || z > 58 || x > 64 || outerDist > 74;
    let color = 0xe9d7b7;
    if (inBackdrop) {
      const hillPatch = Math.sin(x * 0.065 - z * 0.055);
      color = y > 9.0 || hillPatch > 0.15 ? 0x8aa85d : 0x9cb868;
    } else if (y > 9.4) {
      color = 0x82a35b;
    } else if (y > 4.6) {
      color = 0xdab88d;
    } else if (y > 1.8) {
      color = 0xe2c79d;
    }

    return { y, color, slopeColor: 0xb78462 };
  },

  build(ctx) {
    // --- 1. STONE GUARDRAILS, VILLAGE ARCHWAY TUNNEL & FESTIVE BUNTING GARLANDS ---
    // Andalusian whitewash & terracotta stone parapets along elevated hilltop terraces
    ctx.addGuardrail(0.34, 0.71, 1, {
      style: 'stone',
      color: 0xf4ece0,
      accent: 0xc95e42,
      height: 1.08
    });
    ctx.addGuardrail(0.40, 0.68, -1, {
      style: 'stone',
      color: 0xebe0ce,
      accent: 0xb78462,
      height: 0.95
    });

    // Short vaulted stone village archway tunnel with warm interior lanterns
    ctx.addTunnel(0.855, 0.922, {
      color: 0xf1e6d2,
      innerColor: 0xd6c4aa,
      height: 5.9,
      lanterns: true
    });

    // Overhead festive bunting garlands & Andalusian stone arch (clear of both u=0 gantry & [0.08, 0.20] shortcut buffer!)
    ctx.addArch(0.072, { style: 'garland', color: 0xf4e8d4, height: 6.2 });
    ctx.addArch(0.215, { style: 'garland', color: 0xf4e8d4, height: 6.1 });
    ctx.addArch(0.30, { style: 'garland', color: 0xf4e8d4, height: 6.1 });
    ctx.addArch(0.39, {
      style: 'stone',
      color: 0xf5ede0,
      accent: 0xd94b43,
      bannerColor: 0xeebf45,
      height: 6.5,
      thickness: 1.0
    });
    ctx.addArch(0.51, { style: 'garland', color: 0xf4e8d4, height: 6.2 });
    ctx.addArch(0.57, { style: 'garland', color: 0xf4e8d4, height: 6.2 });
    ctx.addArch(0.63, { style: 'garland', color: 0xf4e8d4, height: 6.2 });

    // --- 2. CENTRAL FESTIVE MARKET SQUARE (XMAS TREE, FOUNTAIN SPRAY, STALLS & FIESTA) ---
    // Gentle drifting warm golden fiesta blossom/confetti motes across the sunny Plaza market square
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    const moteCol = new Float32Array(moteCount * 3);
    let mSeed = 9187;
    const mRng = () => {
      mSeed = (mSeed * 16807) % 2147483647;
      return (mSeed - 1) / 2147483646;
    };
    const motePalette = [
      new THREE.Color(0xffe066),
      new THREE.Color(0xffd080),
      new THREE.Color(0xfff4cc),
      new THREE.Color(0xffb5c8)
    ];
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = -28 + mRng() * 56;
      motePos[i * 3 + 1] = 1.6 + mRng() * 12.2;
      motePos[i * 3 + 2] = -18 + mRng() * 54;
      const c = motePalette[i % motePalette.length];
      moteCol[i * 3] = c.r;
      moteCol[i * 3 + 1] = c.g;
      moteCol[i * 3 + 2] = c.b;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    ctx.trackDisposable(moteGeo, moteMat);
    const fiestaMotes = new THREE.Points(moteGeo, moteMat);
    ctx.add(fiestaMotes);
    ctx.addAnim((t, dt) => {
      const a = moteGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let x = a.getX(i) + (0.35 + Math.sin(t * 0.75 + i) * 0.42) * dt;
        let y = a.getY(i) - (0.32 + (i % 4) * 0.1) * dt;
        let z = a.getZ(i) + Math.cos(t * 0.65 + i * 1.17) * 0.35 * dt;
        if (y < 1.2) y = 13.8;
        if (x > 28) x = -28;
        if (x < -28) x = 28;
        if (z > 36) z = -18;
        if (z < -18) z = 36;
        a.setXYZ(i, x, y, z);
      }
      a.needsUpdate = true;
    });

    // Centerpiece giant glowing Christmas tree (xmastree height 7.02 * 1.65 = 11.58; anchor star snugly onto tip)
    const treeY = ctx.terrainY(0, 12);
    ctx.put('xmastree', 0, treeY, 12, 0, 1.65);
    const starY = treeY + 11.15;
    const star = ctx.put('star_big', 0, starY, 12, 0, 1.35);
    ctx.addAnim((t) => {
      star.rotation.y = t * 1.4;
      star.position.y = starY;
    });

    // Andalusian Plaza Fountain with LIVE animated sparkling water spray!
    const fx = -15;
    const fz = 22;
    const fy = ctx.terrainY(fx, fz);
    ctx.put('fountain', fx, fy, fz, 0, 1.35);
    ctx.addEmitter(fx, fy + 2.97 * 1.35, fz, {
      color: [0x9be8ff, 0xe8fbff, 0x5ccdf2],
      rate: 16,
      spread: 2.3,
      up: 5.8,
      size: 0.28,
      life: 1.25,
      grav: 9.8
    });

    // Nativity scene (Belén) & plaza statue
    ctx.placeOnTerrain('belen', 14, 22, -0.35, 1.25, 3.0);
    ctx.placeOnTerrain('statue', 0, -4, 0, 1.3, 3.0);

    // Colorful market stalls ringing the festive plaza, including around the stage & tablao!
    const stalls: [string, number, number, number][] = [
      ['stall_red', -20, 32, 0.2],
      ['stall_yellow', -11, 33, 0.05],
      ['stall_blue', -2, 33, -0.05],
      ['stall_teal', 8, 32, -0.2],
      ['stall_pink', 18, 30, -0.55],
      ['stall_green', 20, 10, -Math.PI * 0.55],
      ['stall_yellow', 16, -6, -Math.PI * 0.72],
      ['stall_red', -24, 10, Math.PI * 0.48],
      ['stall_blue', -18, -8, Math.PI * 0.25],
      ['stall_pink', -8, -14, 0.1],
      ['stall_teal', -20, -2, Math.PI * 0.38],
      ['stall_yellow', 12, -20, -0.35],
      ['stall_red', -4, -22, 0.2]
    ];
    for (const [id, sx, sz, ry] of stalls) {
      ctx.placeOnTerrain(id, sx, sz, ry, 1.18, 3.0);
    }

    // Fiesta stage, tablao, bar, snack carts, balloon arches, benches, lamps & giant bouncy castle!
    ctx.placeOnTerrain('stage', 4, -18, 0.05, 1.25, 3.6);
    ctx.placeOnTerrain('tablao', -12, 4, 0.35, 1.15, 3.4);
    ctx.placeOnTerrain('bar', 16, 0, -Math.PI * 0.5, 1.1, 4.0);
    ctx.placeOnTerrain('hinchable', -28, 22, 0.45, 1.15, 4.5);
    ctx.placeOnTerrain('popcorncart', -6, 26, 0.3, 1.2, 2.6);
    ctx.placeOnTerrain('cottoncandycart', 6, 26, -0.3, 1.2, 2.6);
    ctx.placeOnTerrain('arcoglobos', -14, 34, 0, 1.15, 2.8);
    ctx.placeOnTerrain('arcoglobos', 10, 34, 0, 1.15, 2.8);
    ctx.placeOnTerrain('arcoglobos', -12, -2, 0.35, 1.1, 2.8);
    ctx.placeOnTerrain('arcoglobos', 4, -11, 0.05, 1.1, 2.8);
    ctx.placeOnTerrain('bench', -18, 4, Math.PI * 0.35, 1.15, 2.5);
    ctx.placeOnTerrain('bench', -6, 2, -Math.PI * 0.35, 1.15, 2.5);
    ctx.placeOnTerrain('bench', -2, -14, 0.05, 1.15, 2.5);
    ctx.placeOnTerrain('bench', 10, -14, -0.05, 1.15, 2.5);
    ctx.placeOnTerrain('lamp', -18, 8, 0, 1.15, 2.4);
    ctx.placeOnTerrain('lamp', -4, -12, 0, 1.15, 2.4);
    ctx.placeOnTerrain('lamp', 12, -12, 0, 1.15, 2.4);
    ctx.placeOnTerrain('lamp', -22, 18, 0, 1.15, 2.4);

    // Cozy fiesta seating tables inside the plaza
    const tables: [string, number, number, number][] = [
      ['beertable', 8, 6, 0.2],
      ['beertable', 8, 14, -0.15],
      ['beertable', -6, 16, 0.4],
      ['barreltable', 12, 12, 0],
      ['barreltable', 12, 16, 0.5],
      ['barreltable', -8, 10, 0.2]
    ];
    for (const [id, tx, tz, ry] of tables) {
      ctx.placeOnTerrain(id, tx, tz, ry, 1.15, 2.6);
    }

    // --- 3. AUTHENTIC WHITEWASHED NERJA BUILDINGS (GROUNDED WITH LIMESTONE PLINTHS) ---
    const bldg = (id: string, x: number, z: number, ry: number, scale = 1.1, minExtra = 6.8) =>
      ctx.placeGrounded(id, x, z, { ry, scale, minExtra, centerXZ: true, plinthColor: 0xd8cab2 });

    // Iconic church (Iglesia) & tall bell tower (Torre) anchoring the West Plaza skyline!
    bldg('iglesia', -35, -14, Math.PI * 0.22, 1.15, 7.2);
    bldg('torre', -26, -18, 0, 1.15, 5.0);

    // West street whitewashed shops & townhouses (Calle Blanca) — nudged clear so none get skipped!
    bldg('panaderia', -72, 24, Math.PI * 0.42, 1.12, 7.0);
    bldg('mish', -70, 8, Math.PI * 0.48, 1.1, 7.0);
    bldg('libreria', -76, -10, Math.PI * 0.52, 1.12, 7.0);
    bldg('hu1', -77, -28, Math.PI * 0.45, 1.1, 7.0);
    bldg('hu2', -67, -52, Math.PI * 0.28, 1.1, 7.0);
    bldg('cafe', -50, 53, Math.PI * 0.78, 1.12, 6.8);
    bldg('cottage', -38, 12, -Math.PI * 0.48, 1.08, 6.2);

    // Extra west-corner whitewashed village cluster filling the former barren west bend
    bldg('hu1', -68, 42, Math.PI * 0.58, 1.1, 6.8);
    bldg('cottage', -76, 34, Math.PI * 0.5, 1.08, 6.4);
    bldg('ca3', -60, 55, Math.PI * 0.72, 1.1, 6.8);
    bldg('ca4', -42, 66, Math.PI * 0.88, 1.1, 6.8);
    bldg('hu3', -64, 62, Math.PI * 0.65, 1.08, 6.8);

    // Upper Andalusian hillside pueblo climbing behind the north terrace road!
    bldg('ermita', -44, -68, 0.22, 1.15, 7.0);
    bldg('hu3', -28, -68, 0.12, 1.1, 6.8);
    bldg('home', -12, -70, 0.05, 1.1, 7.0);
    bldg('hu5', 4, -70, 0, 1.1, 6.8);
    bldg('hu6', 18, -68, -0.1, 1.1, 6.8);
    bldg('hu7', 32, -66, -0.22, 1.1, 6.8);
    bldg('hu8', 48, -60, -0.38, 1.1, 6.8);

    // Second higher stepped hillside row for true postcard Andalusian village depth!
    bldg('ca0', -34, -84, 0.1, 1.12, 7.2);
    bldg('ca1', -16, -86, 0.05, 1.12, 7.2);
    bldg('ca2', 2, -86, 0, 1.12, 7.2);
    bldg('ca3', 20, -84, -0.08, 1.12, 7.2);
    bldg('ca4', 38, -78, -0.2, 1.12, 7.2);

    // East & South village facade framing the aqueduct, archway tunnel & start/finish boulevard
    bldg('hostal', 66, -34, -Math.PI * 0.42, 1.12, 7.2);
    bldg('ca5', 67, -14, -Math.PI * 0.5, 1.1, 7.0);
    bldg('ca6', 62, 14, -Math.PI * 0.55, 1.1, 7.0);
    bldg('hu6', 58, 36, -Math.PI * 0.65, 1.1, 7.0);
    bldg('cafe', 26, 62, Math.PI, 1.12, 7.0);
    bldg('ca1', 8, 62, Math.PI, 1.1, 6.8);
    bldg('ca2', -10, 62, Math.PI, 1.1, 6.8);
    bldg('panaderia', -28, 62, Math.PI * 0.94, 1.1, 7.0);

    // Extra south-perimeter Andalusian row behind the start/finish street
    bldg('ca0', -18, 74, Math.PI, 1.08, 6.8);
    bldg('ca3', 0, 74, Math.PI, 1.08, 6.8);
    bldg('ca4', 18, 74, Math.PI, 1.08, 6.8);
    bldg('cottage', 38, 68, -Math.PI * 0.85, 1.08, 6.4);
    bldg('hu4', 52, 54, -Math.PI * 0.72, 1.08, 6.8);

    // Mid-terrace houses tucked neatly below the north hilltop street
    bldg('cottage', -14, -34, 0.08, 1.05, 6.2);
    bldg('hu2', 20, -34, -0.15, 1.05, 6.5);

    // --- 4. STREET LAMPS, ORANGE TREES, BOUGAINVILLEA & VILLAGE DETAILS ---
    for (let i = 0; i < 18; i++) {
      const u = (i / 18 + 0.02) % 1;
      // Skip placing lamps inside the tunnel or directly on bridge span edges
      if (u > 0.71 && u < 0.93) continue;
      const hillside = u >= 0.34 && u <= 0.71;
      const lampSide = hillside ? -9.2 : 9.2;
      // Keep the widened plaza shortcut corridor + ±0.02u buffer (u=0.08..0.20, side +1) completely clear of lamps
      if (hillside || u < 0.07 || u > 0.205) {
        placeAlongGrounded(ctx, 'lamp', u, lampSide, { ryOff: hillside ? Math.PI * 0.5 : -Math.PI * 0.5, scale: 1.15, minExtra: 2.0, sink: 0.22 });
      }
      if (i % 2 === 0 && !hillside) {
        placeAlongGrounded(ctx, 'planter', u + 0.015, -9.2, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0, sink: 0.22 });
      }
    }
    placeAlongGrounded(ctx, 'postbox', 0.04, -9.4, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0, sink: 0.22 });
    placeAlongGrounded(ctx, 'bench', 0.09, -9.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2, sink: 0.22 });
    placeAlongGrounded(ctx, 'bench', 0.54, -9.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2, sink: 0.22 });
    placeAlongGrounded(ctx, 'signpost', 0.24, -9.5, { ryOff: Math.PI * 0.4, scale: 1.2, minExtra: 2.0, sink: 0.22 });

    // Orange trees, lemon trees, cypresses & pink bougainvillea framing streets, west/south bends & hillside
    // (Trees/bushes inside the widened u=0.10..0.18 fiesta shortcut bay are intentionally omitted!)
    const flora: [string, number, number, number][] = [
      ['tree_lemon', 16, 36, 1.25],
      ['tree_orange', 24, 24, 1.3],
      ['tree_orange', -34, 2, 1.3],
      ['tree_lemon', -44, -22, 1.3],
      ['tree_orange', -24, -36, 1.35],
      ['tree_round', 4, -34, 1.25],
      ['tree_orange', 30, -28, 1.3],
      ['tree_lemon', 34, -12, 1.25],
      ['cypress', -40, -56, 1.35],
      ['cypress', -8, -64, 1.35],
      ['cypress', 24, -62, 1.35],
      ['cypress', 54, -46, 1.3],
      ['cypress', -56, -74, 1.4],
      ['cypress', 44, -70, 1.4],
      ['bush_pink', -46, 12, 1.35],
      ['bush_pink', -48, -14, 1.35],
      ['bush_pink', -26, -42, 1.35],
      ['bush_pink', 12, -42, 1.35],
      ['bush_pink', 38, -36, 1.35],
      ['bush_pink', 28, 16, 1.35],
      ['bush_white', -6, 22, 1.25],
      ['bush_white', 10, 18, 1.25],
      ['flowers', -18, 26, 1.4],
      ['flowers', -10, 26, 1.4],
      ['flowers', 8, 22, 1.4],
      ['hedge', -2, 6, 1.2],
      ['hedge', 4, 6, 1.2],
      // Rich west-corner & south-perimeter Mediterranean garden greenery
      ['cypress', -62, 34, 1.35],
      ['cypress', -72, 48, 1.4],
      ['cypress', -54, 64, 1.38],
      ['cypress', -34, 70, 1.35],
      ['cypress', 28, 70, 1.35],
      ['cypress', 48, 62, 1.35],
      ['tree_orange', -58, 48, 1.3],
      ['tree_lemon', -74, 18, 1.3],
      ['tree_orange', -48, 62, 1.32],
      ['tree_lemon', -22, 68, 1.28],
      ['tree_orange', 14, 68, 1.3],
      ['tree_lemon', 42, 58, 1.28],
      ['bush_pink', -66, 32, 1.35],
      ['bush_pink', -56, 56, 1.35],
      ['bush_pink', -18, 62, 1.35],
      ['bush_pink', 18, 64, 1.35],
      ['bush_pink', 46, 52, 1.35]
    ];
    for (let i = 0; i < flora.length; i++) {
      const [id, gx, gz, sc] = flora[i];
      ctx.placeGrounded(id, gx, gz, { ry: i * 0.9, scale: sc, minExtra: 2.5, sink: 0.16, maxSlope: 0.42 });
    }

    // Terracotta flowerpots grounded flush (including around the stage & tablao)
    ctx.placeGrounded('bigpot', 20, 36, { ry: -0.3, scale: 1.25, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', -44, -4, { ry: 0.5, scale: 1.25, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', 2, -42, { ry: 0.1, scale: 1.25, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', -16, 10, { ry: 0.2, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', -4, 6, { ry: -0.2, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', -2, -18, { ry: 0.4, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.14 });
    ctx.placeGrounded('bigpot', 10, -18, { ry: -0.4, scale: 1.2, minExtra: 2.4, centerXZ: true, sink: 0.14 });

    // --- 5. 14 CHEERING VILLAGERS ALONG THE PLAZA, STREETS & HILLTOP ---
    const villagers: [string, number, number, Anim][] = [
      ['abuela', 0.02, 9.2, 'cheer'],
      ['paco', 0.05, 9.4, 'wave'],
      ['pepa', 0.09, -9.2, 'ola'],
      ['carmen', 0.13, 13.4, 'dance'],
      ['luis', 0.18, -9.2, 'clap'],
      ['rafa', 0.25, 9.4, 'cheer'],
      ['agente', 0.29, -9.2, 'wave'],
      ['lucia', 0.37, -9.4, 'ola'],
      ['manolo', 0.47, -9.4, 'cheer'],
      ['olga', 0.55, -9.4, 'clap'],
      ['leo', 0.64, -9.4, 'dance'],
      ['vega', 0.70, -9.2, 'wave'],
      ['nina', 0.95, 9.2, 'cheer'],
      ['santa', 0.98, -9.2, 'ola']
    ];
    for (const [lookId, u, lat, anim] of villagers) {
      placeFan(ctx, lookId, u, lat, anim, true);
    }
  }
};
