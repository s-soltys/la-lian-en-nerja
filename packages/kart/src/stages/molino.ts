import * as THREE from 'three';
import { toon } from '@kids/core/look';
import type { StageCtx, StageDef, TrackPoint } from '../stage-types';

/** Deterministic PRNG for repeatable Mediterranean groves & hillside scattering. */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

/** Smooth ravine centerline running north-south beneath the valley viaduct bridge. */
function ravineX(z: number) {
  return 2 + Math.sin(z * 0.032) * 8;
}

/** Sculpted Andalusian hills, central-south green ravine (-3.4m), and sunlit ridges (up to 20m). */
function molinoTerrain(x: number, z: number, cx: number, cz: number) {
  // Base gentle Mediterranean rolling hills
  let y =
    1.4 +
    Math.sin(x * 0.026 + 0.4) * 2.2 +
    Math.cos(z * 0.029 - 0.3) * 2.1 +
    Math.sin((x - z) * 0.02) * 1.4;

  // Windmill hilltop knoll (north-central ridge, right beside the 13m track crest)
  const mwD2 = (x - 8) * (x - 8) + (z + 24) * (z + 24);
  y += 12.6 * Math.exp(-mwD2 / (24 * 24));

  // Northern terraced ridge behind the climb
  if (z < -42) {
    const northPush = (-42 - z) / 48;
    y += Math.min(16, northPush * 11.5) + Math.sin(x * 0.055) * 2.6;
  }

  // Ermita chapel knoll overlooking the valley orchard & start straight
  const erD2 = (x + 20) * (x + 20) + (z - 16) * (z - 16);
  y += 6.6 * Math.exp(-erD2 / (18 * 18));

  // Surrounding distant sunlit hills so the horizon is framed in 3D ridges (up to ~20m)
  const r = Math.hypot(x - cx, z - cz);
  if (r > 64) {
    const rim = (r - 64) / 60;
    const wave = 0.72 + 0.28 * Math.sin(Math.atan2(z - cz, x - cx) * 5 + 0.6);
    y += Math.min(16.5, rim * rim * 12.5 + rim * 6.0) * wave;
  }

  // Deep green ravine carving south under the viaduct bridge (around x = 2, z = 25..105)
  const rx = ravineX(z);
  const rd = Math.abs(x - rx);
  const zMask = z > 18 ? Math.min(1, (z - 18) / 22) : Math.exp(-((18 - z) * (18 - z)) / (16 * 16));
  const gorge = Math.exp(-(rd * rd) / (19 * 19)) * zMask;
  if (gorge > 0.01) {
    const floor = -3.4 + Math.sin(z * 0.08) * 0.25;
    y = y * (1 - gorge) + floor * gorge;
  }

  // Warm olive-green grass, golden sunlit meadow patches, lush ravine grass, terracotta cliffs
  let color = 0x9eb85d;
  if (gorge > 0.45 && y < 0.2) {
    color = 0x7b9e47;
  } else if (y > 9.5 || Math.sin(x * 0.045 + z * 0.038) > 0.45) {
    color = 0xc2b65a;
  } else if (Math.cos(x * 0.03 - z * 0.04) > 0.52) {
    color = 0x8ea952;
  }

  return { y, color, slopeColor: 0xb8744c };
}

/**
 * Closed non-self-intersecting roller-coaster hill circuit (~410m):
 * - Valley orchard start/finish straight (y = 0.5)
 * - Steep cypress-lined climb to 13m Windmill hilltop crest + giant crest jump
 * - Banked downhill S-sweep (bank ±0.18)
 * - Dramatic elevated viaduct bridge over deep green ravine (y = -3.4m below)
 * - Stone farm arch & wooden barn tunnel back to terraced orange groves
 */
const POINTS: TrackPoint[] = [
  [-52, 0.5, 4, 0],       // 0: Start/finish valley orchard
  [-52, 1.0, -20, 0],     // 1: Orchard exit into climb
  [-38, 4.8, -46, 0.14],  // 2: Terracotta hillside climb
  [-10, 9.8, -60, 0.16],  // 3: High cypress ridge
  [22, 13.0, -52, 0.06],  // 4: 13m Windmill Hilltop Crest
  [48, 9.0, -30, 0.18],   // 5: Fast banked downhill plunge
  [38, 6.0, -2, -0.16],   // 6: Mid-hill banked S-bend
  [56, 5.2, 24, 0.18],    // 7: Wide banked outer sweeper
  [42, 5.4, 50, 0.08],    // 8: Viaduct east approach
  [18, 5.8, 56, 0],       // 9: Valley Viaduct Bridge (east span)
  [-18, 5.6, 54, 0],      // 10: Valley Viaduct Bridge (west span)
  [-44, 2.8, 44, 0],      // 11: Rustic stone farm arch & barn tunnel entry
  [-52, 0.8, 24, 0]       // 12: Barn tunnel exit -> finish straight
];

function faceTrackYaw(ref: { right: THREE.Vector3 }, side: number) {
  const s = -Math.sign(side || 1);
  return Math.atan2(s * ref.right.x, s * ref.right.z);
}

function buildMolinoScene(ctx: StageCtx) {
  const rng = makeRng(3031);

  // 1. Towering Spinning Windmill (`molino` + animated `aspas`) on the 14m inner hilltop crest!
  {
    const mx = 8;
    const mz = -24;
    const my = ctx.terrainY(mx, mz);

    // Warm stone terrace pedestal so the windmill sits solidly on the rounded hilltop
    const baseGeo = new THREE.CylinderGeometry(5.8, 7.6, 3.2, 14);
    const baseMat = toon({ color: 0xc2ab8e });
    const trimGeo = new THREE.CylinderGeometry(6.1, 6.1, 0.55, 14);
    const trimMat = toon({ color: 0x9b8265 });
    ctx.trackDisposable(baseGeo, baseMat, trimGeo, trimMat);

    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.set(mx, my - 0.6, mz);
    base.castShadow = base.receiveShadow = true;
    ctx.add(base);

    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.set(mx, my + 0.9, mz);
    trim.castShadow = trim.receiveShadow = true;
    ctx.add(trim);

    const millGroup = new THREE.Group();
    millGroup.position.set(mx, my + 1.05, mz);
    millGroup.rotation.y = -0.38; // Face the sails toward the valley, start line & climb!
    millGroup.scale.setScalar(2.35);

    const tower = ctx.put('molino', 0, 0, 0, 0, 1);
    const blades = ctx.put('aspas', 0, 0, 0, 0, 1);
    blades.position.set(0, 4.2, 2.05);
    millGroup.add(tower, blades);
    ctx.add(millGroup);

    ctx.addAnim(t => {
      blades.rotation.z = t * 0.72;
    });

    // Windmill hilltop details: hay bales, cypresses, barrels, stone wall planters
    ctx.placeOnTerrain('hay', mx - 7.4, mz + 3.2, 0.4, 1.35, 3.2);
    ctx.placeOnTerrain('hay', mx - 6.0, mz + 4.4, 1.3, 1.35, 3.2);
    ctx.placeOnTerrain('hay', mx - 6.7, mz + 3.8, 0.85, 1.25, 3.2, 0.9);
    ctx.placeOnTerrain('barrel', mx + 6.8, mz + 2.4, 0.5, 1.4, 3.2);
    ctx.placeOnTerrain('crate', mx + 7.6, mz + 1.2, 0.9, 1.4, 3.2);
    ctx.placeOnTerrain('cypress', mx - 9.2, mz - 4.2, 0.3, 1.45, 3.4);
    ctx.placeOnTerrain('cypress', mx + 9.4, mz - 3.6, 1.2, 1.5, 3.4);
    ctx.placeOnTerrain('tree_olive', mx + 8.5, mz + 6.2, 0.7, 1.3, 3.4);
  }

  // 2. Sparkling mountain creek winding along the floor of the deep ravine beneath the viaduct
  {
    const segs = 36;
    const zStart = 16;
    const zEnd = 112;
    const w = 5.4;
    const pos: number[] = [];
    const idx: number[] = [];
    const foamPos: number[] = [];
    const foamIdx: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const z = zStart + f * (zEnd - zStart);
      const x = ravineX(z);
      const y = -2.65;
      pos.push(x - w, y, z, x + w, y, z);
      foamPos.push(x - w * 0.25, y + 0.04, z, x + w * 0.25, y + 0.04, z);
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        foamIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }

    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    wGeo.setIndex(idx);
    wGeo.computeVertexNormals();
    const wMat = toon({ color: 0x3ba8c9, side: THREE.DoubleSide });

    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(foamPos, 3));
    fGeo.setIndex(foamIdx);
    fGeo.computeVertexNormals();
    const fMat = new THREE.MeshBasicMaterial({ color: 0xb6eef9, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

    ctx.trackDisposable(wGeo, wMat, fGeo, fMat);
    ctx.add(new THREE.Mesh(wGeo, wMat));
    const foam = new THREE.Mesh(fGeo, fMat);
    ctx.add(foam);
    ctx.addAnim(t => {
      foam.position.y = Math.sin(t * 2.4) * 0.03;
    });

    // Ravine boulders & lush bank bushes framing the creek below the viaduct
    const rocks = ['rock_a', 'rock_b', 'rock_c'] as const;
    for (let i = 0; i < 16; i++) {
      const z = 22 + i * 5.2;
      const rx = ravineX(z);
      const side = i % 2 === 0 ? -1 : 1;
      const x = rx + side * (5.8 + rng() * 3.8);
      ctx.put(rocks[i % rocks.length], x, ctx.terrainY(x, z) - 0.15, z, rng() * Math.PI * 2, 1.25 + rng() * 0.9);
      if (i % 2 === 0) {
        const bx = rx - side * (6.2 + rng() * 3.5);
        ctx.put('bush_green', bx, ctx.terrainY(bx, z), z, rng() * Math.PI * 2, 1.3 + rng() * 0.6);
      }
    }
  }

  // 3. Rustic Stone Farm Arch + Wooden Barn Tunnel along the SW farmstead return (u = 0.88..0.95)
  ctx.addArch(0.880, {
    style: 'stone',
    color: 0xc2ab8e,
    accent: 0x8a6544,
    height: 6.8,
    thickness: 1.15,
    bannerColor: 0xd95f39
  });
  ctx.addTunnel(0.886, 0.946, {
    color: 0x7c4a2b,
    height: 6.4,
    lanterns: true
  });
  ctx.addArch(0.950, {
    style: 'wood',
    color: 0x6f4024,
    accent: 0xd98a3c,
    height: 6.6,
    thickness: 0.95
  });

  // Festive country bunting garlands on the valley start, hilltop crest & fast sweep
  ctx.addArch(0.055, { style: 'garland', color: 0x7a4e2f, height: 6.4 });
  ctx.addArch(0.315, { style: 'garland', color: 0x7a4e2f, height: 6.6 });
  ctx.addArch(0.585, { style: 'garland', color: 0x7a4e2f, height: 6.4 });
  ctx.addArch(0.975, { style: 'garland', color: 0x7a4e2f, height: 6.4 });

  // 4. Rustic Wooden Guardrails along steep hill climbs, outer drop-offs & fast S-bends
  ctx.addGuardrail(0.08, 0.34, -1, { style: 'wood', color: 0x8b5a36, accent: 0x5d391f, height: 1.05 });
  ctx.addGuardrail(0.16, 0.30, 1, { style: 'wood', color: 0x8b5a36, accent: 0x5d391f, height: 0.95 });
  ctx.addGuardrail(0.38, 0.50, -1, { style: 'wood', color: 0x8b5a36, accent: 0x5d391f, height: 1.05 });
  ctx.addGuardrail(0.50, 0.66, 1, { style: 'wood', color: 0x8b5a36, accent: 0x5d391f, height: 1.05 });
  ctx.addGuardrail(0.835, 0.878, 0, { style: 'wood', color: 0x8b5a36, accent: 0x5d391f, height: 0.95 });

  // 5. Ermita Hilltop Chapel & Mediterranean Courtyard on the inner west knoll (-20, 16)
  {
    const ex = -20;
    const ez = 16;
    ctx.placeOnTerrain('ermita', ex, ez, 0.45, 1.65, 4.5);
    ctx.placeOnTerrain('fountain', ex + 7.5, ez + 4.8, 0, 1.35, 3.8);
    ctx.placeOnTerrain('cypress', ex - 7.2, ez - 5.4, 0.2, 1.55, 3.5);
    ctx.placeOnTerrain('cypress', ex - 5.2, ez - 7.8, 1.1, 1.45, 3.5);
    ctx.placeOnTerrain('cypress', ex + 6.8, ez - 6.2, 2.0, 1.5, 3.5);
    ctx.placeOnTerrain('bench', ex + 4.5, ez + 7.6, -0.5, 1.3, 3.2);
    ctx.placeOnTerrain('lavender', ex + 2.2, ez + 8.0, 0.4, 1.5, 3.0);
    ctx.placeOnTerrain('lavender', ex - 4.2, ez + 6.8, 1.2, 1.5, 3.0);
    ctx.placeOnTerrain('flowers', ex + 9.2, ez + 2.0, 0.6, 1.45, 3.0);
  }

  // 6. Farmstead & Hen Yard near the barn tunnel & start straight
  {
    ctx.placeOnTerrain('cottage', -72, 22, 1.35, 1.55, 5.0);
    ctx.placeOnTerrain('home', -72, -4, 1.5, 1.45, 5.0);
    ctx.placeOnTerrain('gallinero', -68, 38, 0.85, 1.55, 4.0);
    ctx.placeOnTerrain('scarecrow', -66, 10, 1.2, 1.4, 3.2);
    ctx.placeOnTerrain('donkey_body', -69, 13, 0.9, 1.45, 3.2);
    ctx.placeOnTerrain('valla', -65, 29, 1.55, 1.4, 3.2);
    ctx.placeOnTerrain('valla', -65, 33, 1.55, 1.4, 3.2);

    // Stacked hay bales & barrels near farmstead
    for (const [hx, hz, ry] of [
      [-65.5, 36.5, 0.4], [-64.2, 37.8, 1.1], [-67.0, 17.5, 0.7],
      [-34.5, 34.5, 0.3], [-33.2, 35.8, 1.4]
    ]) {
      ctx.placeOnTerrain('hay', hx, hz, ry, 1.3, 3.0);
    }
    ctx.placeOnTerrain('hay', -64.8, 37.1, 0.8, 1.2, 3.0, 0.88);
    ctx.placeOnTerrain('scarecrow', -35.5, 32.0, -0.8, 1.4, 3.2);

    // Animated pecking/bobbing hens around the coop!
    const hens: { obj: THREE.Object3D; baseY: number; phase: number }[] = [];
    for (const [hx, hz, ph] of [
      [-65.2, 41.2, 0.2], [-63.8, 39.8, 1.7], [-66.8, 42.5, 3.1], [-64.5, 43.2, 4.5]
    ]) {
      const h = ctx.placeOnTerrain('hen', hx, hz, ph, 1.5, 3.0);
      if (h) hens.push({ obj: h, baseY: h.position.y, phase: ph });
    }
    if (hens.length) {
      ctx.addAnim(t => {
        for (const h of hens) {
          h.obj.position.y = h.baseY + Math.abs(Math.sin(t * 5.2 + h.phase)) * 0.14;
          h.obj.rotation.y = h.phase + Math.sin(t * 1.4 + h.phase) * 0.5;
        }
      });
    }
  }

  // 7. Additional countryside cottages overlooking the eastern sweep & viaduct
  ctx.placeOnTerrain('cottage', 74, -8, -1.7, 1.5, 5.5);
  ctx.placeOnTerrain('cottage', 64, 52, -2.3, 1.5, 5.5);
  ctx.placeOnTerrain('cottage', -34, -74, 0.2, 1.55, 5.5);
  ctx.placeOnTerrain('arcoglobos', -40, 12, 1.57, 1.35, 3.8);

  // 8. Tall Cypress Avenues lining the steep hillside climb & crest approach
  for (let i = 0; i < 11; i++) {
    const u = 0.08 + i * 0.021;
    ctx.placeAlong('cypress', u, -10.8, { scale: 1.35 + (i % 3) * 0.15, minExtra: 2.8 });
    if (i % 2 === 0) {
      ctx.placeAlong('cypress', u + 0.008, 11.4, { scale: 1.4, minExtra: 3.0 });
    }
  }

  // 9. Dense Terraced Orange, Lemon & Olive Groves framing the valley & hillsides
  const groveTrees = ['tree_orange', 'tree_orange', 'tree_lemon', 'tree_olive', 'tree_round'] as const;
  for (let i = 0; i < 42; i++) {
    const u = (i / 42 + 0.012) % 1;
    // Skip trees directly along the viaduct bridge deck edges & barn tunnel walls
    if ((u > 0.69 && u < 0.84) || (u > 0.875 && u < 0.955)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    const lat = side * (11.2 + (i % 4) * 2.2);
    const id = groveTrees[i % groveTrees.length];
    ctx.placeAlong(id, u, lat, {
      ryOff: rng() * Math.PI * 2,
      scale: 1.15 + rng() * 0.45,
      minExtra: 3.0
    });
  }

  // Roadside details: lamps, signposts, planters, flowers, hedges, barrels & boulders
  for (let i = 0; i < 20; i++) {
    const u = (i * 0.049 + 0.02) % 1;
    if ((u > 0.69 && u < 0.84) || (u > 0.875 && u < 0.955)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    const prop = i % 5 === 0 ? 'lamp' : i % 5 === 1 ? 'flowers' : i % 5 === 2 ? 'bush_pink' : i % 5 === 3 ? 'lavender' : 'planter';
    ctx.placeAlong(prop, u, side * 9.8, {
      ryOff: side > 0 ? -Math.PI / 2 : Math.PI / 2,
      scale: prop === 'lamp' ? 1.25 : 1.35,
      minExtra: 2.4
    });
  }

  // 10. Wide Mediterranean hillside scatter: citrus groves, olives, cacti, agaves & rocky outcrops
  const hillFlora = [
    'tree_orange', 'tree_lemon', 'tree_olive', 'cypress', 'tree_round',
    'bush_green', 'bush_pink', 'bush_white', 'cactus_big', 'cactus_pear',
    'agave', 'yucca', 'rock_a', 'rock_b', 'rock_c', 'flowers'
  ] as const;

  for (let i = 0; i < 145; i++) {
    const ang = rng() * Math.PI * 2;
    const rad = 16 + Math.sqrt(rng()) * 112;
    const x = ctx.bounds.cx + Math.cos(ang) * rad;
    const z = ctx.bounds.cz + Math.sin(ang) * rad;
    if (ctx.minClearance(x, z) < ctx.def.halfWidth + 5.2) continue;
    // Keep windmill & ermita plazas tidy
    if (Math.hypot(x - 8, z + 24) < 12) continue;
    if (Math.hypot(x + 20, z - 16) < 12) continue;
    // Keep ravine creek channel clear of trees
    const ty = ctx.terrainY(x, z);
    if (ty < -2.1) continue;

    let id: (typeof hillFlora)[number];
    if (ty > 10.5 && rng() < 0.45) {
      // Sun-baked high terracotta ridges favor cacti, agaves, rocks & cypresses
      const dry = ['cactus_big', 'cactus_pear', 'agave', 'yucca', 'rock_a', 'rock_b', 'cypress'] as const;
      id = dry[Math.floor(rng() * dry.length)];
    } else {
      id = hillFlora[Math.floor(rng() * hillFlora.length)];
    }
    const sc = id.startsWith('rock_') ? 1.1 + rng() * 1.4 : 1.05 + rng() * 0.65;
    ctx.put(id, x, ty, z, rng() * Math.PI * 2, sc);
  }

  // 11. Cheering Farmers & Villagers along the orchard start, hilltop crest & viaduct outlook
  const spectators: [string, number, number, 'cheer' | 'wave' | 'ola' | 'dance' | 'clap'][] = [
    ['genaro', 0.015, 9.6, 'cheer'],
    ['abuela', 0.025, 9.8, 'wave'],
    ['ines', 0.018, -9.6, 'ola'],
    ['borja', 0.275, 10.2, 'cheer'],
    ['mateo', 0.285, -10.2, 'dance'],
    ['kiko', 0.585, 10.0, 'clap'],
    ['vecino', 0.665, -9.8, 'wave'],
    ['vecina', 0.865, 9.8, 'cheer'],
    ['genaro', 0.972, -9.6, 'ola']
  ];
  for (const [lookId, u, lat, anim] of spectators) {
    const pt = ctx.atU(u, lat);
    if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 2.2) continue;
    ctx.addSpectator(lookId, pt.x, ctx.terrainY(pt.x, pt.z), pt.z, faceTrackYaw(pt, lat), anim);
  }
}

export const MOLINO_STAGE: StageDef = {
  id: 'molino',
  icon: '🍊',
  name: {
    es: 'Colina del Molino',
    pl: 'Wzgórze Wiatraka',
    en: 'Windmill Hills'
  },
  subtitle: {
    es: 'Naranjos, viaducto y grandes saltos',
    pl: 'Pomarańcze, wiadukt i wielkie skoki',
    en: 'Orange groves, viaduct & big jumps'
  },
  song: 'charanga',
  halfWidth: 6.6,
  wallMargin: 2.3,
  grip: 0.96,
  offroadDrag: 0.72,
  roadStyle: 'dirt',
  sky: {
    up: 0x8cc9f5,
    down: 0xf7e1b5,
    sun: 0xffe6aa,
    fog: 0xdcecd8
  },
  ground: 0x9eb85d,
  road: 0xc9885b,
  roadAlt: 0xb67449,
  curbA: 0xe85d3f,
  curbB: 0xfff3dc,
  bridgeColor: 0x8d6342,
  pierColor: 0xb59c80,
  points: POINTS,
  boosts: [
    [0.09, -1.6],
    [0.24, 1.4],
    [0.45, 0],
    [0.75, 0],
    [0.915, 0]
  ],
  ramps: [
    [0.335, 0, 12.4],    // Giant crest jump right past the towering Windmill!
    [0.57, 1.5, 10.6],   // Launching onto the banked eastern sweep
    [0.84, -1.2, 10.2]   // Popping off the valley viaduct exit toward the farm arch
  ],
  itemRows: [0.16, 0.40, 0.67, 0.865],
  bridges: [[0.70, 0.83]],
  color: '#e87a38',
  terrain: molinoTerrain,
  build: buildMolinoScene
};
