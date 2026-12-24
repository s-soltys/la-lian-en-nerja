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

/** Place any baked model (including world-offset town buildings or center-origin props) flush on terrain. */
function placeCentered(
  ctx: StageCtx,
  id: string,
  x: number,
  z: number,
  ry = 0,
  scale = 1,
  minExtra = 3.2,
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
  wallMargin: 3.4,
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
    [0.15, 1.8, 10.0],
    [0.47, 0.0, 10.6],
    [0.75, -1.2, 9.8]
  ],
  itemRows: [0.12, 0.34, 0.58, 0.79],
  bridges: [[0.61, 0.73]],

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

    // Animated white wave foam ribbons along the western beach & viaduct sea cove
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xf6feff,
      transparent: true,
      opacity: 0.78
    });
    const foamGeo = new THREE.PlaneGeometry(2.6, 20);
    ctx.trackDisposable(foamGeo, foamMat);

    const foamStrips: { mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; amp: number; axis: 'x' | 'z' }[] = [];
    for (let i = 0; i < 9; i++) {
      const fz = -62 + i * 18;
      const fx = -39 - (i % 3) * 3.8 + Math.sin(i * 0.9) * 2.5;
      const m = new THREE.Mesh(foamGeo, foamMat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = Math.sin(i) * 0.15;
      m.position.set(fx, -0.49, fz);
      ctx.add(m);
      foamStrips.push({ mesh: m, baseX: fx, baseZ: fz, phase: i * 0.85, amp: 2.2, axis: 'x' });
    }
    // Cove surf ribbons shimmering directly beneath the elevated coastal viaduct
    const coveFoamGeo = new THREE.PlaneGeometry(14, 1.9);
    ctx.trackDisposable(coveFoamGeo);
    for (let i = 0; i < 4; i++) {
      const fx = 16 + i * 6.5;
      const fz = 16 + (i % 2) * 14;
      const m = new THREE.Mesh(coveFoamGeo, foamMat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = -0.35 + i * 0.2;
      m.position.set(fx, -0.49, fz);
      ctx.add(m);
      foamStrips.push({ mesh: m, baseX: fx, baseZ: fz, phase: i * 1.4, amp: 1.5, axis: 'z' });
    }

    // Bobbing boats, pedalo & floating buoys in the open sea and turquoise cove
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
    addFloater('buoy', -44, 42, 0, 1.25, -0.48);
    addFloater('buoy', -46, 8, 0.4, 1.25, -0.48);
    addFloater('buoy', -52, -24, 0.8, 1.25, -0.48);
    addFloater('buoy', 28, 30, 0.2, 1.15, -0.48);
    addFloater('buoy', 15, 29, 0.6, 1.15, -0.48);

    ctx.addAnim((t) => {
      sea.position.y = -0.55 + Math.sin(t * 1.4) * 0.08;
      for (const f of foamStrips) {
        const wave = Math.sin(t * 1.8 + f.phase);
        if (f.axis === 'x') f.mesh.position.x = f.baseX + wave * f.amp;
        else f.mesh.position.z = f.baseZ + wave * f.amp;
        f.mesh.position.y = -0.48 + Math.sin(t * 1.4 + f.phase) * 0.04;
      }
      for (const b of bobbers) {
        b.obj.position.y = b.baseY + Math.sin(t * 2.1 + b.phase) * 0.14;
        b.obj.rotation.z = Math.sin(t * 1.7 + b.phase) * b.rollAmp;
        b.obj.rotation.x = Math.cos(t * 1.5 + b.phase) * b.rollAmp * 0.7;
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

    // Festive beach garlands & stone Balcón arch
    ctx.addArch(0.13, { style: 'garland', color: 0xf3e5cb, height: 6.2 });
    ctx.addArch(0.49, {
      style: 'stone',
      color: 0xf7f1e5,
      accent: 0x2fb3ba,
      bannerColor: 0x2fb3ba,
      height: 6.6,
      thickness: 1.05
    });
    ctx.addArch(0.95, { style: 'garland', color: 0xf3e5cb, height: 6.2 });

    // --- 3. BEACHFRONT LANDMARKS, SANTA'S CAMP & CHIRINGUITO ---
    // Lifeguard tower, surf rack & beach hut overlooking the start straight & surf
    ctx.placeAlong('lifeguard', 0.07, -11.5, { ryOff: Math.PI * 0.5, scale: 1.25, minExtra: 2.2 });
    ctx.placeAlong('surfrack', 0.05, -10.8, { ryOff: Math.PI * 0.4, scale: 1.2, minExtra: 2.0 });
    ctx.placeAlong('hut', 0.11, 13.0, { ryOff: -Math.PI * 0.5, scale: 1.2, minExtra: 3.5 });
    ctx.placeAlong('grillboat', 0.13, 12.5, { ryOff: -Math.PI * 0.3, scale: 1.15, minExtra: 2.5 });
    ctx.placeAlong('churrovan', 0.03, 12.6, { ryOff: -Math.PI * 0.55, scale: 1.15, minExtra: 3.0 });
    ctx.placeAlong('icecart', 0.06, 11.4, { ryOff: -Math.PI * 0.5, scale: 1.2, minExtra: 2.4 });

    // Giant sandcastles & sandman along the golden shore
    ctx.placeOnTerrain('castle', -10, 22, 0.4, 2.0, 3.0);
    ctx.placeOnTerrain('castle', -14, -10, -0.5, 1.7, 3.0);
    ctx.placeOnTerrain('castle', -39, -12, 0.8, 1.6, 2.6);
    ctx.placeOnTerrain('sandman', -12, 6, 1.2, 1.35, 2.6);
    ctx.placeOnTerrain('boat_flipped', -36, 16, 0.6, 1.15, 2.6);

    // Santa's sunny beach holiday camp right outside the sea-cave exit!
    ctx.placeAlong('camper', 0.945, 13.2, { ryOff: -Math.PI * 0.65, scale: 1.2, minExtra: 3.5 });
    ctx.placeAlong('sleigh', 0.965, 12.2, { ryOff: -Math.PI * 0.4, scale: 1.2, minExtra: 3.0 });
    ctx.placeOnTerrain('sandman', -4, 48, -0.6, 1.3, 2.8);

    // Colorful beach umbrella & lounger clusters (using placeCentered so prop bottoms rest flush on sand!)
    const beachClusters: [number, number, number][] = [
      [-9, 32, 0.2],
      [-11, 14, -0.4],
      [-12, -22, 0.6],
      [-4, -36, 0.1],
      [6, -24, -0.7],
      [2, 2, 0.4],
      [-6, 46, 0.9]
    ];
    for (const [bx, bz, rot] of beachClusters) {
      placeCentered(ctx, 'parasol', bx, bz, rot, 1.15, 2.8);
      placeCentered(ctx, 'deckchair', bx + 2.1, bz + 0.8, rot + 0.5, 1.1, 2.4);
      placeCentered(ctx, 'lounger', bx - 2.0, bz - 1.1, rot - 0.3, 1.1, 2.4);
      placeCentered(ctx, 'cooler', bx + 1.0, bz - 1.6, rot, 1.1, 2.2);
    }
    placeCentered(ctx, 'surfboard', -14, 28, 0.3, 1.2, 2.4);
    placeCentered(ctx, 'surfboard', -16, -2, -0.4, 1.2, 2.4);
    placeCentered(ctx, 'flamingo', -36, 30, 0.5, 1.3, 2.4);
    placeCentered(ctx, 'flamingo', 10, 14, -0.6, 1.3, 2.6);

    // --- 4. HIGH EAST CLIFF WHITEWASHED NERJA OVERLOOK & BALCÓN PROPS ---
    // Whitewashed coastal cafes, hostals & Andalusian houses perched on the dramatic east cliff
    placeCentered(ctx, 'cafe', 68, -28, -Math.PI * 0.5, 1.15, 7.5, -1.2);
    placeCentered(ctx, 'hostal', 69, -10, -Math.PI * 0.5, 1.15, 7.5, -1.2);
    placeCentered(ctx, 'hu1', 64, -48, -Math.PI * 0.32, 1.1, 7.5, -1.2);
    placeCentered(ctx, 'hu3', 44, -68, -Math.PI * 0.12, 1.1, 7.5, -1.2);
    placeCentered(ctx, 'ca0', 62, 12, -Math.PI * 0.58, 1.1, 7.5, -1.2);
    placeCentered(ctx, 'ca2', 52, 48, -Math.PI * 0.72, 1.1, 7.5, -1.2);
    placeCentered(ctx, 'ermita', 22, -82, 0.15, 1.15, 7.5, -1.2);

    // Balcón de Europa promenade lamps, benches, cannon & planters (side -1 is cliff promenade; +1 is ocean balustrade)
    for (let u = 0.44; u <= 0.59; u += 0.03) {
      ctx.placeAlong('lamp', u, -9.8, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.0 });
      ctx.placeAlong('planter', u + 0.015, -9.6, { ryOff: -Math.PI * 0.5, scale: 1.15, minExtra: 2.0 });
    }
    ctx.placeAlong('cannon_base', 0.51, 9.6, { ryOff: -Math.PI * 0.5, scale: 1.25, onTerrain: false, minExtra: 1.8 });
    ctx.placeAlong('bench', 0.47, -10.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2 });
    ctx.placeAlong('bench', 0.55, -10.6, { ryOff: Math.PI * 0.5, scale: 1.15, minExtra: 2.2 });
    ctx.placeAlong('signpost', 0.25, 10.5, { ryOff: -Math.PI * 0.4, scale: 1.2, minExtra: 2.2 });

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
      ['palm_small', 50, 28, 1.2]
    ];
    for (let i = 0; i < palms.length; i++) {
      const [id, px, pz, sc] = palms[i];
      ctx.placeOnTerrain(id, px, pz, i * 1.17, sc, 3.0);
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
      ['rock_a', -38, 28, 1.6]
    ];
    for (let i = 0; i < boulders.length; i++) {
      const [id, rx, rz, sc] = boulders[i];
      ctx.placeOnTerrain(id, rx, rz, i * 0.9, sc, 2.8, -0.2);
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
      ctx.placeOnTerrain(id, fx, fz, i * 0.8, sc, 2.6);
    }

    // --- 6. CHEERING SPECTATORS ALONG BEACH, SANTA'S CAMP & BALCÓN ---
    const fans: [string, number, number, Anim, boolean][] = [
      ['olga', 0.02, 9.6, 'cheer', true],
      ['manolo', 0.04, 9.8, 'wave', true],
      ['leo', 0.08, -9.6, 'ola', true],
      ['vega', 0.11, -9.8, 'dance', true],
      ['rafa', 0.16, 10.2, 'clap', true],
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
