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

/** Place any baked model (including world-offset town buildings or center-origin props) flush on terrain. */
function placeCentered(
  ctx: StageCtx,
  id: string,
  x: number,
  z: number,
  ry = 0,
  scale = 1,
  minExtra = 5.5,
  yOff = 0
): THREE.Object3D | null {
  if (ctx.minClearance(x, z) < ctx.def.halfWidth + minExtra) return null;
  const mesh = ctx.put(id, 0, 0, 0, 0, 1);
  const g = (mesh as THREE.Mesh).geometry;
  if (g) {
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox!;
    const cx = (bb.min.x + bb.max.x) * 0.5;
    const cz = (bb.min.z + bb.max.z) * 0.5;
    mesh.position.set(-cx, -bb.min.y, -cz);
  }
  const pivot = new THREE.Group();
  pivot.position.set(x, ctx.terrainY(x, z) + yOff, z);
  pivot.rotation.y = ry;
  pivot.scale.setScalar(scale);
  pivot.add(mesh);
  return ctx.add(pivot);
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
  const y = onTerrain ? ctx.terrainY(pt.x, pt.z) : pt.y;
  const yaw = Math.atan2(ref.x - pt.x, ref.z - pt.z);
  ctx.addSpectator(lookId, pt.x, y, pt.z, yaw, anim);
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
  wallMargin: 3.0,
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

  terrain(x, z) {
    // 1. Terraced Andalusian hillside rising smoothly from lower plaza (z > -8) up into northern hills (z < -18)
    const northSlope = smoothstep(-8, -60, z) * 9.0 + smoothstep(-58, -110, z) * 5.6;
    // Gentle terraced valley flanks on far West and East
    const westHill = smoothstep(-58, -108, x) * 6.5;
    const eastHill = smoothstep(56, 108, x) * 5.8 * smoothstep(26, -24, z);
    const southRim = smoothstep(58, 105, z) * 3.8;

    // Keep the central festive plaza & eastern aqueduct floor flat and low so the stone bridge soars above it!
    const aqueductCut =
      (1 - smoothstep(14, 28, Math.hypot(x - 44, z + 4))) * 4.5;

    const rawRise = Math.max(0, northSlope + westHill + eastHill + southRim - aqueductCut);
    const terraceRipple = rawRise > 1.5 ? Math.sin(rawRise * 1.15) * 0.38 : 0;
    const micro = Math.sin(x * 0.06 + z * 0.05) * 0.25 + Math.cos(x * 0.045 - z * 0.07) * 0.2;
    const y = Math.max(0, rawRise + terraceRipple + micro * smoothstep(1.0, 4.0, rawRise));

    // Warm cream limestone lower plaza -> golden sandstone mid-terraces -> olive-green hilltop terraces
    let color = 0xe9d7b7;
    if (y > 9.4) {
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

    // Overhead festive bunting garlands & Andalusian stone arch
    ctx.addArch(0.06, { style: 'garland', color: 0xf4e8d4, height: 6.2 });
    ctx.addArch(0.20, { style: 'garland', color: 0xf4e8d4, height: 6.1 });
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
    ctx.addArch(0.63, { style: 'garland', color: 0xf4e8d4, height: 6.2 });
    ctx.addArch(0.96, { style: 'garland', color: 0xf4e8d4, height: 6.2 });

    // --- 2. CENTRAL FESTIVE MARKET SQUARE (XMAS TREE, FOUNTAIN SPRAY, STALLS & FIESTA) ---
    // Centerpiece giant glowing Christmas tree
    const treeY = ctx.terrainY(0, 12);
    ctx.put('xmastree', 0, treeY, 12, 0, 1.65);
    const star = ctx.put('star_big', 0, treeY + 11.95, 12, 0, 1.35);
    ctx.addAnim((t) => {
      star.rotation.y = t * 1.4;
      star.position.y = treeY + 11.95 + Math.sin(t * 2.5) * 0.18;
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

    // Colorful market stalls ringing the festive plaza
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
      ['stall_pink', -8, -14, 0.1]
    ];
    for (const [id, sx, sz, ry] of stalls) {
      ctx.placeOnTerrain(id, sx, sz, ry, 1.18, 3.0);
    }

    // Fiesta stage, tablao, bar, snack carts & giant bouncy castle!
    ctx.placeOnTerrain('stage', 4, -18, 0.05, 1.25, 3.6);
    ctx.placeOnTerrain('tablao', -12, 4, 0.35, 1.15, 3.4);
    ctx.placeOnTerrain('bar', 16, 0, -Math.PI * 0.5, 1.1, 4.0);
    ctx.placeOnTerrain('hinchable', -28, 22, 0.45, 1.15, 4.5);
    ctx.placeOnTerrain('popcorncart', -6, 26, 0.3, 1.2, 2.6);
    ctx.placeOnTerrain('cottoncandycart', 6, 26, -0.3, 1.2, 2.6);
    ctx.placeOnTerrain('arcoglobos', -14, 34, 0, 1.15, 2.8);
    ctx.placeOnTerrain('arcoglobos', 10, 34, 0, 1.15, 2.8);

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

    // --- 3. AUTHENTIC WHITEWASHED NERJA BUILDINGS (CENTERED & SEATED ON TERRAIN) ---
    // Iconic church (Iglesia) & tall bell tower (Torre) anchoring the West Plaza skyline!
    placeCentered(ctx, 'iglesia', -35, -14, Math.PI * 0.22, 1.15, 7.2, -0.9);
    placeCentered(ctx, 'torre', -26, -18, 0, 1.15, 5.0, -0.9);

    // West street whitewashed shops & townhouses (Calle Blanca)
    placeCentered(ctx, 'panaderia', -68, 24, Math.PI * 0.42, 1.12, 7.2, -0.8);
    placeCentered(ctx, 'mish', -70, 8, Math.PI * 0.48, 1.1, 7.4, -0.9);
    placeCentered(ctx, 'libreria', -72, -10, Math.PI * 0.52, 1.12, 7.2, -1.0);
    placeCentered(ctx, 'hu1', -77, -28, Math.PI * 0.45, 1.1, 7.2, -1.2);
    placeCentered(ctx, 'hu2', -62, -48, Math.PI * 0.28, 1.1, 7.2, -1.2);
    placeCentered(ctx, 'cafe', -44, 48, Math.PI * 0.78, 1.12, 7.4, -0.7);
    placeCentered(ctx, 'cottage', -38, 12, -Math.PI * 0.48, 1.08, 6.2, -0.7);

    // Upper Andalusian hillside pueblo climbing behind the north terrace road!
    placeCentered(ctx, 'ermita', -44, -68, 0.22, 1.15, 7.2, -1.3);
    placeCentered(ctx, 'hu3', -28, -68, 0.12, 1.1, 7.0, -1.3);
    placeCentered(ctx, 'home', -12, -70, 0.05, 1.1, 7.2, -1.3);
    placeCentered(ctx, 'hu5', 4, -70, 0, 1.1, 7.0, -1.3);
    placeCentered(ctx, 'hu6', 18, -68, -0.1, 1.1, 7.0, -1.3);
    placeCentered(ctx, 'hu7', 32, -66, -0.22, 1.1, 7.0, -1.3);
    placeCentered(ctx, 'hu8', 48, -60, -0.38, 1.1, 7.0, -1.3);

    // Second higher stepped hillside row for true postcard Andalusian village depth!
    placeCentered(ctx, 'ca0', -34, -84, 0.1, 1.12, 7.5, -1.5);
    placeCentered(ctx, 'ca1', -16, -86, 0.05, 1.12, 7.5, -1.5);
    placeCentered(ctx, 'ca2', 2, -86, 0, 1.12, 7.5, -1.5);
    placeCentered(ctx, 'ca3', 20, -84, -0.08, 1.12, 7.5, -1.5);
    placeCentered(ctx, 'ca4', 38, -78, -0.2, 1.12, 7.5, -1.5);

    // East & South village facade framing the aqueduct, archway tunnel & start/finish boulevard
    placeCentered(ctx, 'hostal', 66, -34, -Math.PI * 0.42, 1.12, 7.4, -1.2);
    placeCentered(ctx, 'ca5', 67, -14, -Math.PI * 0.5, 1.1, 7.2, -1.1);
    placeCentered(ctx, 'ca6', 62, 14, -Math.PI * 0.55, 1.1, 7.2, -1.0);
    placeCentered(ctx, 'hu6', 58, 36, -Math.PI * 0.65, 1.1, 7.2, -0.9);
    placeCentered(ctx, 'cafe', 26, 62, Math.PI, 1.12, 7.4, -0.6);
    placeCentered(ctx, 'ca1', 8, 62, Math.PI, 1.1, 7.0, -0.6);
    placeCentered(ctx, 'ca2', -10, 62, Math.PI, 1.1, 7.0, -0.6);
    placeCentered(ctx, 'panaderia', -28, 62, Math.PI * 0.94, 1.1, 7.4, -0.6);

    // Mid-terrace houses tucked neatly below the north hilltop street
    placeCentered(ctx, 'cottage', -14, -34, 0.08, 1.05, 6.2, -0.9);
    placeCentered(ctx, 'hu2', 20, -34, -0.15, 1.05, 6.5, -0.9);

    // --- 4. STREET LAMPS, ORANGE TREES, BOUGAINVILLEA & VILLAGE DETAILS ---
    for (let i = 0; i < 18; i++) {
      const u = (i / 18 + 0.02) % 1;
      // Skip placing lamps inside the tunnel or directly on bridge span edges
      if (u > 0.71 && u < 0.93) continue;
      const hillside = u >= 0.34 && u <= 0.71;
      const lampSide = hillside ? -9.2 : 9.2;
      ctx.placeAlong('lamp', u, lampSide, { ryOff: hillside ? Math.PI * 0.5 : -Math.PI * 0.5, scale: 1.15, minExtra: 2.0 });
      if (i % 2 === 0 && !hillside) {
        ctx.placeAlong('planter', u + 0.015, -9.2, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0 });
      }
    }
    ctx.placeAlong('postbox', 0.04, -9.4, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0 });
    ctx.placeAlong('bench', 0.09, -9.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2 });
    ctx.placeAlong('bench', 0.54, -9.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2 });
    ctx.placeAlong('signpost', 0.24, -9.5, { ryOff: Math.PI * 0.4, scale: 1.2, minExtra: 2.0 });

    // Orange trees, lemon trees, cypresses & pink bougainvillea framing streets & hillside
    const flora: [string, number, number, number][] = [
      ['tree_orange', -28, 34, 1.3],
      ['tree_orange', -16, 36, 1.25],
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
      ['bush_pink', -42, 34, 1.35],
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
      ['hedge', 4, 6, 1.2]
    ];
    for (let i = 0; i < flora.length; i++) {
      const [id, gx, gz, sc] = flora[i];
      ctx.placeOnTerrain(id, gx, gz, i * 0.9, sc, 2.5);
    }

    // Terracotta flowerpots placed flush with placeCentered
    placeCentered(ctx, 'bigpot', -30, 36, 0.2, 1.25, 2.4);
    placeCentered(ctx, 'bigpot', 20, 36, -0.3, 1.25, 2.4);
    placeCentered(ctx, 'bigpot', -44, -4, 0.5, 1.25, 2.4);
    placeCentered(ctx, 'bigpot', 2, -42, 0.1, 1.25, 2.4);

    // --- 5. 14 CHEERING VILLAGERS ALONG THE PLAZA, STREETS & HILLTOP ---
    const villagers: [string, number, number, Anim][] = [
      ['abuela', 0.02, 9.2, 'cheer'],
      ['paco', 0.05, 9.4, 'wave'],
      ['pepa', 0.09, -9.2, 'ola'],
      ['carmen', 0.13, 9.4, 'dance'],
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
