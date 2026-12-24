import * as THREE from 'three';
import { toon } from '@kids/core/look';
import type { StageCtx, StageDef, TrackPoint } from '../stage-types';

/** Deterministic PRNG for repeatable snowy spruce forests & alpine details. */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

/** Frozen river centerline flowing east from NW mountains under the western timber bridge into the valley lake. */
function riverZ(x: number) {
  return 16 + Math.sin((x + 54) * 0.036) * 7.5;
}

/** Sculpted Polish alpine winter peaks (up to 22m), sleigh ridge, and deep frozen river gorge (-2.2m). */
function forestTerrain(x: number, z: number, cx: number, cz: number) {
  // Crisp alpine undulation
  let y =
    1.6 +
    Math.sin(x * 0.028 - 0.5) * 2.1 +
    Math.cos(z * 0.03 + 0.4) * 2.0 +
    Math.sin((x + z) * 0.022) * 1.4;

  // Towering northern snowy mountain peaks behind the alpine pass (up to ~22m)
  if (z < -36) {
    const north = (-36 - z) / 44;
    const peakWave = 0.75 + 0.25 * Math.cos(x * 0.065 + 0.8);
    y += Math.min(18.5, north * 13.5 + north * north * 4.5) * peakWave;
  }

  // Santa's Sleigh panoramic snow knoll inside the NE hairpin (x = 24, z = -10)
  const slD2 = (x - 24) * (x - 24) + (z + 10) * (z + 10);
  y += 9.4 * Math.exp(-slD2 / (18 * 18));

  // Surrounding distant snowy peaks & pine ridges around the outer horizon
  const r = Math.hypot(x - cx, z - cz);
  if (r > 65) {
    const rim = (r - 65) / 58;
    const peaks = 0.68 + 0.32 * Math.sin(Math.atan2(z - cz, x - cx) * 6 - 0.4);
    y += Math.min(18.0, rim * rim * 12.5 + rim * 6.5) * peaks;
  }

  // Deep frozen river gorge flowing from far west (-120) under the timber bridge (-54, 16)
  // and opening into a gleaming frozen alpine lake in the central valley basin (-8, 14)
  let gorge = 0;
  if (x < 24) {
    const rz = riverZ(x);
    const rd = Math.abs(z - rz);
    const xFade = x < -4 ? 1 : Math.exp(-((x + 4) * (x + 4)) / (16 * 16));
    gorge = Math.max(gorge, Math.exp(-(rd * rd) / (15 * 15)) * xFade);
  }
  const lakeD2 = ((x + 8) / 22) ** 2 + ((z - 15) / 14) ** 2;
  gorge = Math.max(gorge, Math.exp(-lakeD2 * 1.35));

  if (gorge > 0.01) {
    const floor = -2.25;
    y = y * (1 - gorge) + floor * gorge;
  }

  // Crisp snow white, pale glacier-blue tints near the frozen gorge, icy blue-slate cliff faces
  let color = 0xf2f6fa;
  if (gorge > 0.45 && y < 0.2) {
    color = 0xdbeaf7;
  } else if (y > 12.5) {
    color = 0xf7fbff;
  } else if (Math.sin(x * 0.04 - z * 0.035) > 0.5) {
    color = 0xe7f0f8;
  }

  return { y, color, slopeColor: 0x8da9c4 };
}

/**
 * Closed non-self-intersecting alpine winter circuit (~405m):
 * - Cozy Piła snow village start clearing (y = 0.5)
 * - Steep snowy spruce mountain pass climb to 11.4m with banked alpine hairpins (bank ±0.18)
 * - Descent through snow-roofed timber log tunnel with warm lanterns
 * - Elevated wooden bridge spanning the gleaming frozen blue ice river gorge (y = -1.6m below)
 * - Crackling campfire clearing & igloo village curve back to the village finish
 */
const POINTS: TrackPoint[] = [
  [-4, 0.5, 50, 0],        // 0: Start/finish cozy Polish village clearing
  [24, 1.0, 48, 0],        // 1: Village sprint
  [52, 4.4, 30, -0.18],    // 2: Banked climb into snowy spruce pass
  [56, 8.6, -4, -0.18],    // 3: High mountain spruce sweep
  [36, 11.4, -38, -0.18],  // 4: 11.4m Alpine Pass Summit Hairpin
  [8, 10.2, -24, 0.16],    // 5: Banked switchback past Santa's Sleigh ridge
  [-16, 10.6, -52, -0.18], // 6: High western mountain crest
  [-46, 7.6, -44, 0],      // 7: Timber log tunnel descent approach
  [-58, 4.6, -18, 0],      // 8: Snowy timber log tunnel
  [-56, 4.2, 8, 0],        // 9: Elevated wooden bridge over frozen river (north span)
  [-50, 3.6, 32, 0],       // 10: Elevated wooden bridge over frozen river (south span)
  [-38, 1.2, 48, -0.10],   // 11: Campfire & igloo village turn
  [-24, 0.5, 50, 0]        // 12: Village clearing finish straight
];

function faceTrackYaw(ref: { right: THREE.Vector3 }, side: number) {
  const s = -Math.sign(side || 1);
  return Math.atan2(s * ref.right.x, s * ref.right.z);
}

function buildForestScene(ctx: StageCtx) {
  const rng = makeRng(4049);

  // 1. Gleaming Frozen Blue Ice River winding beneath the timber bridge into a Frozen Valley Lake!
  {
    const iceY = -1.6;
    const segs = 34;
    const xStart = -124;
    const xEnd = -6;
    const halfW = 10.5;
    const pos: number[] = [];
    const idx: number[] = [];
    const sheenPos: number[] = [];
    const sheenIdx: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const x = xStart + f * (xEnd - xStart);
      const z = riverZ(x);
      pos.push(x, iceY, z - halfW, x, iceY, z + halfW);
      sheenPos.push(x, iceY + 0.04, z - 2.6, x, iceY + 0.04, z + 2.6);
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        sheenIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rGeo.setIndex(idx);
    rGeo.computeVertexNormals();
    const iceMat = toon({ color: 0x76cff2, side: THREE.DoubleSide });

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(sheenPos, 3));
    sGeo.setIndex(sheenIdx);
    sGeo.computeVertexNormals();
    const sheenMat = new THREE.MeshBasicMaterial({
      color: 0xd9f7ff,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });

    // Oval frozen alpine lake where the river opens inside the central valley
    const lakeGeo = new THREE.CircleGeometry(21, 32);
    lakeGeo.rotateX(-Math.PI / 2);
    lakeGeo.scale(1.18, 1, 0.72);
    const lake = new THREE.Mesh(lakeGeo, iceMat);
    lake.position.set(-8, iceY + 0.01, 15);
    lake.receiveShadow = true;

    const glintGeo = new THREE.RingGeometry(6, 12, 24);
    glintGeo.rotateX(-Math.PI / 2);
    glintGeo.scale(1.2, 1, 0.65);
    const glint = new THREE.Mesh(glintGeo, sheenMat);
    glint.position.set(-8, iceY + 0.05, 15);

    ctx.trackDisposable(rGeo, sGeo, lakeGeo, glintGeo, iceMat, sheenMat);
    const riverMesh = new THREE.Mesh(rGeo, iceMat);
    riverMesh.receiveShadow = true;
    ctx.add(riverMesh);
    ctx.add(new THREE.Mesh(sGeo, sheenMat));
    ctx.add(lake);
    ctx.add(glint);

    // Snowman skating duo & snowdrifts along the frozen lake shore
    ctx.placeOnTerrain('balwan', -12, 27.5, 0.5, 1.35, 3.2);
    ctx.placeOnTerrain('balwan_lysy', -4, 28.5, -0.4, 1.25, 3.2);
    ctx.placeOnTerrain('zaspa', -26, 25.5, 0.4, 1.6, 3.5);
    ctx.placeOnTerrain('zaspa', 12, 24.5, -0.6, 1.6, 3.5);
    ctx.placeOnTerrain('kopiec', 16, 12.0, 0.3, 1.7, 3.5);
  }

  // 2. Snowy Timber Log Tunnel on the western mountain descent (u = 0.655..0.735)
  ctx.addArch(0.650, {
    style: 'wood',
    color: 0x6b472e,
    accent: 0xe6eff8,
    height: 6.5,
    thickness: 1.05,
    bannerColor: 0xc94242
  });
  ctx.addTunnel(0.655, 0.735, {
    color: 0x6b472e,
    height: 6.2,
    lanterns: true
  });
  ctx.addArch(0.738, {
    style: 'wood',
    color: 0x6b472e,
    accent: 0xe6eff8,
    height: 6.5,
    thickness: 1.05
  });

  // Crisp snow-blanket roof ridge resting cleanly over the top of the timber log tunnel
  {
    const snowMat = toon({ color: 0xf4f8fc });
    const capGeo = new THREE.BoxGeometry(10.8, 0.55, 4.6);
    ctx.trackDisposable(snowMat, capGeo);
    for (let u = 0.659; u <= 0.732; u += 0.011) {
      const ref = ctx.atU(u, 0, 6.0);
      const cap = new THREE.Mesh(capGeo, snowMat);
      cap.position.set(ref.x, ref.y, ref.z);
      cap.rotation.y = ref.yaw;
      cap.receiveShadow = true;
      ctx.add(cap);
    }
  }

  // Festive winter village garlands
  ctx.addArch(0.055, { style: 'garland', color: 0x6b472e, height: 6.4 });
  ctx.addArch(0.365, { style: 'garland', color: 0x6b472e, height: 6.4 });
  ctx.addArch(0.965, { style: 'garland', color: 0x6b472e, height: 6.4 });

  // 3. Continuous Snowbank Guardrails on sharp alpine mountain turns
  ctx.addGuardrail(0.12, 0.40, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.1 });
  ctx.addGuardrail(0.28, 0.48, -1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.05 });
  ctx.addGuardrail(0.45, 0.63, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.1 });
  ctx.addGuardrail(0.50, 0.63, -1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.0 });
  ctx.addGuardrail(0.875, 0.945, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.0 });

  // 4. Cozy Polish Village Clearing around the Start/Finish straight
  {
    ctx.placeOnTerrain('dom_a', -14, 68, Math.PI, 1.5, 5.5);
    ctx.placeOnTerrain('dom_b', 6, 68, Math.PI + 0.12, 1.5, 5.5);
    ctx.placeOnTerrain('dom_c', 26, 66, Math.PI - 0.18, 1.48, 5.5);
    ctx.placeOnTerrain('sklep', -28, 34, 0.12, 1.45, 5.5);
    ctx.placeOnTerrain('dom_b', 18, 33, -0.15, 1.45, 5.5);
    ctx.placeOnTerrain('szopa', 40, 62, -2.5, 1.45, 5.0);
    ctx.placeOnTerrain('golebnik', 34, 34, -0.4, 1.45, 4.0);
    ctx.placeOnTerrain('kurnik', -34, 65, 2.7, 1.4, 4.0);
    ctx.placeOnTerrain('traktor', 34, 60, -2.2, 1.4, 4.0);
    ctx.placeOnTerrain('kulig', -20, 36, 0.35, 1.35, 3.8);

    // Decorated Christmas trees (`choinka`) flanking the village square
    ctx.placeOnTerrain('choinka', -2, 62.5, 0.3, 1.55, 3.5);
    ctx.placeOnTerrain('choinka', 16, 62.0, 1.1, 1.5, 3.5);
    ctx.placeOnTerrain('choinka', -16, 36.5, 0.8, 1.5, 3.5);
    ctx.placeOnTerrain('choinka', 8, 36.8, 2.0, 1.45, 3.5);

    // Wooden village fence & snowmen along the clearing
    for (const fx of [-24, -18, -12, 12, 18, 24]) {
      ctx.placeOnTerrain('plot', fx, 61.8, 0, 1.35, 3.0);
    }
    ctx.placeOnTerrain('balwan', -9, 61.0, 3.0, 1.35, 3.0);
    ctx.placeOnTerrain('balwan', 12, 37.8, 0.2, 1.35, 3.0);
  }

  // 5. Crackling Campfire Clearing (`ognisko` + rising orange ember sparks!) & Igloo Village
  {
    const cfPt = ctx.atU(0.905, -12.4);
    const cfy = ctx.terrainY(cfPt.x, cfPt.z);
    ctx.put('ognisko', cfPt.x, cfy, cfPt.z, 0.4, 1.75);

    // Warm animated fire glow core + rising orange ember sparks via ctx.addEmitter!
    const flameGeo = new THREE.ConeGeometry(0.62, 1.35, 7);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c2b });
    ctx.trackDisposable(flameGeo, flameMat);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(cfPt.x, cfy + 0.85, cfPt.z);
    ctx.add(flame);
    ctx.addAnim(t => {
      flame.scale.set(
        0.9 + Math.sin(t * 14) * 0.12,
        0.92 + Math.cos(t * 17) * 0.18,
        0.9 + Math.sin(t * 11 + 1) * 0.12
      );
      flame.rotation.y = t * 2.5;
    });

    ctx.addEmitter(cfPt.x, cfy + 1.0, cfPt.z, {
      color: [0xff5a1f, 0xff9f1c, 0xffe066],
      rate: 12,
      spread: 1.15,
      up: 3.8,
      size: 0.24,
      life: 1.5,
      grav: -0.9 // Gentle buoyant embers drifting upward into the winter sky!
    });

    // Cozy Igloo Village, snow walls & snowmen right beside the campfire turn
    const ig1 = ctx.atU(0.888, 13.5);
    ctx.placeOnTerrain('igloo', ig1.x, ig1.z, ig1.yaw - Math.PI / 2, 1.5, 4.0);
    const ig2 = ctx.atU(0.922, 14.5);
    ctx.placeOnTerrain('igloo', ig2.x, ig2.z, ig2.yaw - 1.2, 1.4, 4.0);
    const mw1 = ctx.atU(0.905, 11.4);
    ctx.placeOnTerrain('mur_sniezny', mw1.x, mw1.z, mw1.yaw, 1.4, 3.0);
    const bw1 = ctx.atU(0.892, -10.4);
    ctx.placeOnTerrain('balwan', bw1.x, bw1.z, faceTrackYaw(bw1, -10.4), 1.4, 2.8);
    const bw2 = ctx.atU(0.930, 10.6);
    ctx.placeOnTerrain('balwan_lysy', bw2.x, bw2.z, faceTrackYaw(bw2, 10.6), 1.35, 2.8);

    // Forest wildlife feeder (`pasnik` + `karmnik` + deer) near the clearing
    ctx.placeOnTerrain('pasnik', cfPt.x + 6.5, cfPt.z - 5.5, 0.7, 1.45, 3.5);
    ctx.placeOnTerrain('deer_body', cfPt.x + 8.8, cfPt.z - 3.6, -1.2, 1.4, 3.5);
    ctx.placeOnTerrain('karmnik', cfPt.x - 5.2, cfPt.z - 4.2, 0.2, 1.45, 3.2);
  }

  // 6. Santa's Sleigh & Reindeer perched on the snowy ridge overlook (24, -10)!
  {
    const sx = 24;
    const sz = -10;
    const sy = ctx.terrainY(sx, sz);
    ctx.put('sleigh', sx, sy, sz, -0.55, 1.75);
    ctx.put('deer_body', sx - 3.2, ctx.terrainY(sx - 3.2, sz - 2.4), sz - 2.4, -0.55, 1.55);
    ctx.put('deer_body', sx - 1.6, ctx.terrainY(sx - 1.6, sz - 3.8), sz - 3.8, -0.55, 1.55);
    ctx.placeOnTerrain('choinka', sx + 4.8, sz + 3.2, 0.4, 1.65, 3.5);
    ctx.placeOnTerrain('latarnia', sx - 4.6, sz + 2.8, 0.2, 1.4, 3.2);
    ctx.placeOnTerrain('balwan', sx + 3.8, sz - 3.4, -0.8, 1.4, 3.2);
  }

  // 7. Cozy mountain cabins tucked into the alpine pass & forest clearings
  ctx.placeOnTerrain('dom_a', 72, 14, -1.7, 1.45, 5.5);
  ctx.placeOnTerrain('dom_c', 52, -56, -2.5, 1.5, 5.5);
  ctx.placeOnTerrain('szopa', -26, -70, 0.3, 1.5, 5.5);
  ctx.placeOnTerrain('pasnik', 18, -42, 0.5, 1.45, 3.8);
  ctx.placeOnTerrain('deer_body', 21, -40, 2.2, 1.4, 3.8);

  // 8. Glowing `latarnia` lampposts & winter roadside snowdrifts framing the entire circuit
  for (let i = 0; i < 22; i++) {
    const u = (i * 0.045 + 0.015) % 1;
    // Skip tunnel & bridge interiors
    if ((u > 0.645 && u < 0.745) || (u > 0.752 && u < 0.872)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    ctx.placeAlong('latarnia', u, side * 9.8, {
      ryOff: side > 0 ? -Math.PI / 2 : Math.PI / 2,
      scale: 1.3,
      minExtra: 2.3
    });
    if (i % 3 === 0) {
      const drift = i % 6 === 0 ? 'zaspa' : 'kopiec';
      ctx.placeAlong(drift, u + 0.018, -side * 10.6, {
        ryOff: rng() * Math.PI,
        scale: 1.35 + rng() * 0.4,
        minExtra: 2.8
      });
    }
  }

  // 9. Layered Roadside Spruce & Birch Corridor hugging the alpine pass
  const forestTrees = ['swierk_a', 'swierk_b', 'swierk_c', 'brzoza', 'drzewo_zima'] as const;
  for (let i = 0; i < 50; i++) {
    const u = (i / 50 + 0.008) % 1;
    if ((u > 0.645 && u < 0.745) || (u > 0.752 && u < 0.872)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    const lat = side * (11.2 + (i % 4) * 2.1);
    const id = forestTrees[i % forestTrees.length];
    ctx.placeAlong(id, u, lat, {
      ryOff: rng() * Math.PI * 2,
      scale: 1.2 + rng() * 0.55,
      minExtra: 3.1
    });
  }

  // 10. Thick Alpine Forest Scatter across snowy peaks, ridges & riverbanks
  const winterScatter = [
    'swierk_a', 'swierk_a', 'swierk_b', 'swierk_c', 'swierk_c',
    'brzoza', 'drzewo_zima', 'krzak_zima', 'zywoplot_zima',
    'zaspa', 'kopiec', 'rock_a', 'rock_b'
  ] as const;

  for (let i = 0; i < 185; i++) {
    const ang = rng() * Math.PI * 2;
    const rad = 16 + Math.sqrt(rng()) * 114;
    const x = ctx.bounds.cx + Math.cos(ang) * rad;
    const z = ctx.bounds.cz + Math.sin(ang) * rad;
    if (ctx.minClearance(x, z) < ctx.def.halfWidth + 5.2) continue;
    // Keep Santa's sleigh knoll & village square tidy
    if (Math.hypot(x - 24, z + 10) < 11) continue;
    // Never place trees inside the frozen blue river or alpine lake ice!
    const ty = ctx.terrainY(x, z);
    if (ty < -1.1) continue;

    const id = winterScatter[Math.floor(rng() * winterScatter.length)];
    const sc = id.startsWith('swierk_') ? 1.2 + rng() * 0.85 : 1.05 + rng() * 0.6;
    ctx.put(id, x, ty, z, rng() * Math.PI * 2, sc);
  }

  // 11. Cheering Winter Spectators (`santa`, `klaus`, `leo`, `vega`, `paco`, `vecino`, `vecina`)
  const spectators: [string, number, number, 'cheer' | 'wave' | 'ola' | 'dance' | 'clap'][] = [
    ['santa', 0.015, 9.6, 'cheer'],
    ['klaus', 0.025, 9.8, 'ola'],
    ['leo', 0.018, -9.6, 'dance'],
    ['vega', 0.030, -9.6, 'wave'],
    ['paco', 0.365, -10.2, 'cheer'],
    ['vecino', 0.630, 9.8, 'clap'],
    ['vecina', 0.892, -9.8, 'cheer'],
    ['leo', 0.916, -9.8, 'ola'],
    ['santa', 0.972, 9.6, 'wave']
  ];
  for (const [lookId, u, lat, anim] of spectators) {
    const pt = ctx.atU(u, lat);
    if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 2.2) continue;
    ctx.addSpectator(lookId, pt.x, ctx.terrainY(pt.x, pt.z), pt.z, faceTrackYaw(pt, lat), anim);
  }
}

export const FOREST_STAGE: StageDef = {
  id: 'forest',
  icon: '⛄',
  name: {
    es: 'Bosque de Piła',
    pl: 'Zimowy Las w Pile',
    en: 'Piła Snow Forest'
  },
  subtitle: {
    es: 'Montañas nevadas, río helado y cabañas',
    pl: 'Śnieżne wzgórza, zamarznięta rzeka i las',
    en: 'Snowy peaks, frozen river & cozy cabins'
  },
  song: 'ska',
  halfWidth: 6.6,
  wallMargin: 2.3,
  grip: 0.86,
  offroadDrag: 0.68,
  roadStyle: 'snow',
  snow: true,
  sky: {
    up: 0x6ba0d8,
    down: 0xd9e8f5,
    sun: 0xfff0d6,
    fog: 0xd6e6f2
  },
  ground: 0xf2f6fa,
  road: 0xdbe6f0,
  roadAlt: 0xc5d6e6,
  curbA: 0xd94b4b,
  curbB: 0xf5f9fc,
  bridgeColor: 0x6f4b32,
  pierColor: 0x543825,
  points: POINTS,
  boosts: [
    [0.075, 0],
    [0.25, -1.4],
    [0.455, 1.4],
    [0.695, 0],
    [0.81, 0]
  ],
  ramps: [
    [0.385, 0, 11.4],    // Alpine pass summit jump!
    [0.58, -1.2, 10.6],  // Swoop jump into the snowy timber log tunnel approach
    [0.955, 1.4, 10.2]   // Cozy village sprint jump before the finish!
  ],
  itemRows: [0.16, 0.42, 0.635, 0.90],
  bridges: [[0.76, 0.865]],
  color: '#4f9fd8',
  terrain: forestTerrain,
  build: buildForestScene
};
