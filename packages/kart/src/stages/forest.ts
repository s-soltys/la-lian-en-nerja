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

    // Delicate shimmering frost-crystal sparkles floating low above the frozen blue ice lake & river under the wooden bridge
    const crystalCount = 115;
    const cPos = new Float32Array(crystalCount * 3);
    const cCol = new Float32Array(crystalCount * 3);
    const cBaseY = new Float32Array(crystalCount);
    const cPhase = new Float32Array(crystalCount);
    const cPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xcff6ff),
      new THREE.Color(0x9be6ff),
      new THREE.Color(0xe8f9ff)
    ];
    for (let i = 0; i < crystalCount; i++) {
      let cx: number;
      let cz: number;
      if (i < 70) {
        // Across the gleaming oval frozen alpine lake (-8, 15)
        const ang = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng());
        cx = -8 + Math.cos(ang) * rad * 21.5;
        cz = 15 + Math.sin(ang) * rad * 13.0;
      } else {
        // Along the frozen ice river channel flowing directly under the western wooden bridge
        cx = -66 + rng() * 44;
        cz = riverZ(cx) + (rng() - 0.5) * 14.5;
      }
      const cy = iceY + 0.35 + rng() * 2.5;
      cPos[i * 3] = cx;
      cPos[i * 3 + 1] = cy;
      cPos[i * 3 + 2] = cz;
      cBaseY[i] = cy;
      cPhase[i] = rng() * Math.PI * 2;
      const col = cPalette[i % cPalette.length];
      cCol[i * 3] = col.r;
      cCol[i * 3 + 1] = col.g;
      cCol[i * 3 + 2] = col.b;
    }
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
    const cMat = new THREE.PointsMaterial({
      size: 0.38,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    ctx.trackDisposable(cGeo, cMat);
    const crystals = new THREE.Points(cGeo, cMat);
    ctx.add(crystals);
    ctx.addAnim((t, dt) => {
      const a = cGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < crystalCount; i++) {
        const ph = cPhase[i];
        a.setY(i, cBaseY[i] + Math.sin(t * 1.45 + ph) * 0.28);
        a.setX(i, a.getX(i) + Math.cos(t * 0.65 + ph) * dt * 0.14);
        a.setZ(i, a.getZ(i) + Math.sin(t * 0.55 + ph) * dt * 0.12);
      }
      a.needsUpdate = true;
      cMat.opacity = 0.56 + Math.sin(t * 2.6) * 0.22;
    });

    // Snowman skating duo & organic snowdrifts/frosted boulders softening the frozen lake shore
    ctx.placeGrounded('balwan', -12, 27.5, { ry: 0.5, scale: 1.35, minExtra: 3.2, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('balwan_lysy', -4, 28.5, { ry: -0.4, scale: 1.25, minExtra: 3.2, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('zaspa', -26, 25.5, { ry: 0.4, scale: 1.6, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('zaspa', 12, 24.5, { ry: -0.6, scale: 1.6, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('kopiec', 16, 12.0, { ry: 0.3, scale: 1.7, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });

    // Organic frozen lake shoreline ring of drifts & frosted boulders
    const shoreProps = ['zaspa', 'kopiec', 'rock_a', 'rock_b'] as const;
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const sx = -8 + Math.cos(ang) * (23.2 + (i % 3) * 1.4);
      const sz = 15 + Math.sin(ang) * (14.0 + (i % 2) * 1.3);
      const id = shoreProps[i % shoreProps.length];
      ctx.placeGrounded(id, sx, sz, {
        ry: ang + rng() * 0.8,
        scale: id.startsWith('rock_') ? 1.15 + rng() * 0.85 : 1.55 + rng() * 0.75,
        minExtra: 2.2,
        sink: 0.34,
        maxSlope: 0.32
      });
    }

    // Soften both straight ice riverbanks beneath & beside the wooden bridge
    for (let x = -98; x <= -24; x += 6.5) {
      const rz = riverZ(x);
      for (const side of [-1, 1] as const) {
        const z = rz + side * (9.6 + rng() * 1.8);
        const id = shoreProps[Math.floor(rng() * shoreProps.length)];
        ctx.placeGrounded(id, x + (rng() - 0.5) * 2.2, z, {
          ry: rng() * Math.PI * 2,
          scale: id.startsWith('rock_') ? 1.1 + rng() * 0.8 : 1.65 + rng() * 0.75,
          minExtra: -12,
          sink: 0.36
        });
      }
    }
  }

  // 2. Cozy Dark-Timber Vaulted Tunnel on the western mountain descent (u = 0.655..0.735)
  ctx.addTunnel(0.655, 0.735, {
    color: 0x6f4a2e,
    innerColor: 0x472e1c,
    height: 6.4,
    lanterns: true
  });

  // Festive winter village garlands (kept well clear of the u ≈ 0 ± 0.05 start/finish gantry!)
  ctx.addArch(0.175, { style: 'garland', color: 0x6b472e, height: 6.4 });
  ctx.addArch(0.365, { style: 'garland', color: 0x6b472e, height: 6.4 });
  ctx.addArch(0.895, { style: 'garland', color: 0x6b472e, height: 6.4 });

  // 3. Continuous Snowbank Guardrails on sharp alpine mountain turns
  ctx.addGuardrail(0.12, 0.40, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.1 });
  ctx.addGuardrail(0.28, 0.48, -1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.05 });
  ctx.addGuardrail(0.45, 0.63, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.1 });
  ctx.addGuardrail(0.50, 0.63, -1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.0 });
  ctx.addGuardrail(0.875, 0.945, 1, { style: 'snow', color: 0xe6eff8, accent: 0x3f7fb8, height: 1.0 });

  // 4. Cozy Polish Village Clearing around the Start/Finish straight
  {
    ctx.placeGrounded('dom_a', -14, 68, { ry: Math.PI, scale: 1.5, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('dom_b', 6, 68, { ry: Math.PI + 0.12, scale: 1.5, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('dom_c', 26, 66, { ry: Math.PI - 0.18, scale: 1.48, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('sklep', -28, 34, { ry: 0.12, scale: 1.45, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('dom_b', 18, 33, { ry: -0.15, scale: 1.45, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('szopa', 40, 62, { ry: -2.5, scale: 1.45, minExtra: 5.0, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('golebnik', 28, 28, { ry: -0.4, scale: 1.45, minExtra: 4.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('kurnik', -34, 65, { ry: 2.7, scale: 1.4, minExtra: 4.0, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('traktor', 34, 60, { ry: -2.2, scale: 1.4, minExtra: 4.0, sink: 0.2, maxSlope: 0.24 });
    ctx.placeGrounded('kulig', -20, 36, { ry: 0.35, scale: 1.35, minExtra: 3.8, sink: 0.2, maxSlope: 0.24 });

    // Decorated Christmas trees (`choinka`) flanking the village square
    ctx.placeGrounded('choinka', -2, 62.5, { ry: 0.3, scale: 1.55, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('choinka', 16, 62.0, { ry: 1.1, scale: 1.5, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('choinka', -16, 36.5, { ry: 0.8, scale: 1.5, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('choinka', 8, 36.8, { ry: 2.0, scale: 1.45, minExtra: 3.5, sink: 0.34, maxSlope: 0.24 });

    // Wooden village fence & snowmen along the clearing
    for (const fx of [-24, -18, -12, 12, 18, 24]) {
      ctx.placeGrounded('plot', fx, 61.8, { ry: 0, scale: 1.35, minExtra: 3.0, sink: 0.34, maxSlope: 0.24 });
    }
    ctx.placeGrounded('balwan', -9, 61.0, { ry: 3.0, scale: 1.35, minExtra: 3.0, sink: 0.34, maxSlope: 0.24 });
    ctx.placeGrounded('balwan', 12, 37.8, { ry: 0.2, scale: 1.35, minExtra: 3.0, sink: 0.34, maxSlope: 0.24 });
  }

  // 5. Crackling Campfire Clearing (`ognisko` + rising orange ember sparks!) & Igloo Village
  {
    const cfPt = ctx.atU(0.905, -12.4);
    const cfy = ctx.terrainY(cfPt.x, cfPt.z);
    ctx.placeGrounded('ognisko', cfPt.x, cfPt.z, { ry: 0.4, scale: 1.75, minExtra: 2.6, sink: 0.22 });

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
    ctx.placeGrounded('igloo', ig1.x, ig1.z, { ry: ig1.yaw - Math.PI / 2, scale: 1.5, minExtra: 4.0, sink: 0.25, centerXZ: true });
    const ig2 = ctx.atU(0.922, 14.5);
    ctx.placeGrounded('igloo', ig2.x, ig2.z, { ry: ig2.yaw - 1.2, scale: 1.4, minExtra: 4.0, sink: 0.25, centerXZ: true });
    const mw1 = ctx.atU(0.905, 11.4);
    ctx.placeGrounded('mur_sniezny', mw1.x, mw1.z, { ry: mw1.yaw, scale: 1.4, minExtra: 3.0, sink: 0.34, maxSlope: 0.24 });
    const bw1 = ctx.atU(0.892, -10.4);
    ctx.placeGrounded('balwan', bw1.x, bw1.z, { ry: faceTrackYaw(bw1, -10.4), scale: 1.4, minExtra: 2.8, sink: 0.34, maxSlope: 0.24 });
    const bw2 = ctx.atU(0.930, 10.6);
    ctx.placeGrounded('balwan_lysy', bw2.x, bw2.z, { ry: faceTrackYaw(bw2, 10.6), scale: 1.35, minExtra: 2.8, sink: 0.34, maxSlope: 0.24 });

    // Forest wildlife feeder (`pasnik` + `karmnik` + deer) near the clearing
    ctx.placeGrounded('pasnik', cfPt.x + 6.5, cfPt.z - 5.5, { ry: 0.7, scale: 1.45, minExtra: 3.5, plinthColor: 0x9fb2c4, centerXZ: true });
    ctx.placeGrounded('deer_body', cfPt.x + 8.8, cfPt.z - 3.6, { ry: -1.2, scale: 1.4, minExtra: 3.5, sink: 0.22, maxSlope: 0.24 });
    ctx.placeGrounded('karmnik', cfPt.x - 5.2, cfPt.z - 4.2, { ry: 0.2, scale: 1.45, minExtra: 3.2, sink: 0.34, maxSlope: 0.24 });
  }

  // 6. Santa's Sleigh & Reindeer perched on the snowy ridge overlook (24, -10)!
  {
    const sx = 24;
    const sz = -10;
    ctx.placeGrounded('sleigh', sx, sz, { ry: -0.55, scale: 1.75, minExtra: 2.6, sink: 0.32 });
    ctx.placeGrounded('deer_body', sx - 3.2, sz - 2.4, { ry: -0.55, scale: 1.55, minExtra: 2.6, sink: 0.38 });
    ctx.placeGrounded('deer_body', sx - 1.6, sz - 3.8, { ry: -0.55, scale: 1.55, minExtra: 2.6, sink: 0.38 });
    ctx.placeGrounded('choinka', sx + 4.8, sz + 3.2, { ry: 0.4, scale: 1.65, minExtra: 3.5, sink: 0.46, maxSlope: 0.24 });
    ctx.placeGrounded('latarnia', sx - 4.6, sz + 2.8, { ry: 0.2, scale: 1.4, minExtra: 3.2, sink: 0.36, maxSlope: 0.32 });
    ctx.placeGrounded('balwan', sx + 3.8, sz - 3.4, { ry: -0.8, scale: 1.4, minExtra: 3.2, sink: 0.46, maxSlope: 0.24 });
  }

  // 7. Cozy mountain cabins tucked into the alpine pass & forest clearings
  ctx.placeGrounded('dom_a', 72, 14, { ry: -1.7, scale: 1.45, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true });
  ctx.placeGrounded('dom_c', 52, -56, { ry: -2.5, scale: 1.5, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true, yOff: -0.2 });
  ctx.placeGrounded('szopa', -26, -70, { ry: 0.3, scale: 1.5, minExtra: 5.5, plinthColor: 0x9fb2c4, centerXZ: true, yOff: -0.2 });
  ctx.placeGrounded('pasnik', 18, -42, { ry: 0.5, scale: 1.45, minExtra: 3.8, plinthColor: 0x9fb2c4, centerXZ: true });
  ctx.placeGrounded('deer_body', 21, -40, { ry: 2.2, scale: 1.4, minExtra: 3.8, sink: 0.32, maxSlope: 0.24 });

  const inShortcutBay = (u: number, side: number) => side < 0 && u > 0.06 && u < 0.18;

  // Shared cozy glowing lantern bulb + soft additive halo for snowy trail lantern posts
  const bulbGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const haloGeo = new THREE.SphereGeometry(0.58, 10, 8);
  const capGeo = new THREE.ConeGeometry(0.32, 0.22, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffb84d,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const snowCapMat = toon({ color: 0xf4f9ff });
  ctx.trackDisposable(bulbGeo, haloGeo, capGeo, bulbMat, haloMat, snowCapMat);
  const lanternHalos: THREE.Mesh[] = [];
  const attachLanternGlow = (pivot: THREE.Object3D | null) => {
    if (!pivot) return;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0, 4.18, 1.15);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 4.18, 1.15);
    const cap = new THREE.Mesh(capGeo, snowCapMat);
    cap.position.set(0, 4.56, 1.15);
    pivot.add(bulb, halo, cap);
    lanternHalos.push(halo);
  };

  // 8. Glowing `latarnia` lampposts & winter roadside snowdrifts framing the entire circuit
  for (let i = 0; i < 22; i++) {
    const u = (i * 0.045 + 0.015) % 1;
    // Skip tunnel & bridge interiors
    if ((u > 0.645 && u < 0.745) || (u > 0.752 && u < 0.872)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    if (!inShortcutBay(u, side)) {
      const lp = ctx.atU(u, side * 9.8);
      attachLanternGlow(ctx.placeGrounded('latarnia', lp.x, lp.z, {
        ry: lp.yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2),
        scale: 1.3,
        minExtra: 2.3,
        sink: 0.36,
        maxSlope: 0.32
      }));
    }
    if (i % 3 === 0) {
      const du = (u + 0.018) % 1;
      if (!inShortcutBay(du, -side)) {
        const drift = i % 6 === 0 ? 'zaspa' : 'kopiec';
        const dp = ctx.atU(du, -side * 10.6);
        ctx.placeGrounded(drift, dp.x, dp.z, {
          ry: dp.yaw + rng() * Math.PI,
          scale: 1.35 + rng() * 0.4,
          minExtra: 2.8,
          sink: 0.45,
          maxSlope: 0.22
        });
      }
    }
  }

  // Extra cozy snowy trail lantern posts lining the outer mountain bend (u = 0.2..0.5) & village cabins
  for (const u of [0.035, 0.24, 0.33, 0.42, 0.51, 0.935]) {
    const lp = ctx.atU(u, 10.3);
    attachLanternGlow(ctx.placeGrounded('latarnia', lp.x, lp.z, {
      ry: lp.yaw - Math.PI / 2,
      scale: 1.35,
      minExtra: 2.6,
      sink: 0.42,
      maxSlope: 0.30
    }));
  }
  ctx.addAnim(t => {
    haloMat.opacity = 0.21 + Math.sin(t * 2.4) * 0.07;
    for (let i = 0; i < lanternHalos.length; i++) {
      lanternHalos[i].scale.setScalar(0.92 + Math.sin(t * 3.1 + i * 0.7) * 0.12);
    }
  });

  // 9. Layered Roadside Spruce & Birch Corridor hugging the alpine pass
  const forestTrees = ['swierk_a', 'swierk_b', 'swierk_c', 'brzoza', 'drzewo_zima'] as const;
  for (let i = 0; i < 50; i++) {
    const u = (i / 50 + 0.008) % 1;
    if ((u > 0.645 && u < 0.745) || (u > 0.752 && u < 0.872)) continue;
    const side = i % 2 === 0 ? 1 : -1;
    if (inShortcutBay(u, side)) continue;
    const lat = side * (11.2 + (i % 4) * 2.1);
    const id = forestTrees[i % forestTrees.length];
    const tp = ctx.atU(u, lat);
    ctx.placeGrounded(id, tp.x, tp.z, {
      ry: tp.yaw + rng() * Math.PI * 2,
      scale: 1.2 + rng() * 0.55,
      minExtra: 3.1,
      sink: 0.48,
      maxSlope: 0.22
    });
  }

  // 10. Thick Alpine Forest Scatter across snowy peaks, ridges & riverbanks
  // Uses snow-laden spruces, birches, snowdrifts & frosted rocks (no boxy hedges on steep slopes!)
  const winterScatter = [
    'swierk_a', 'swierk_a', 'swierk_b', 'swierk_c', 'swierk_c',
    'brzoza', 'drzewo_zima', 'zaspa', 'zaspa', 'kopiec', 'rock_a', 'rock_b'
  ] as const;

  for (let i = 0; i < 185; i++) {
    const ang = rng() * Math.PI * 2;
    const rad = 16 + Math.sqrt(rng()) * 114;
    const x = ctx.bounds.cx + Math.cos(ang) * rad;
    const z = ctx.bounds.cz + Math.sin(ang) * rad;
    if (ctx.minClearance(x, z) < ctx.def.halfWidth + 5.8) continue;
    // Keep Santa's sleigh knoll & village square tidy
    if (Math.hypot(x - 24, z + 10) < 11) continue;
    // Never place trees inside the frozen blue river or alpine lake ice!
    const ty = ctx.terrainY(x, z);
    if (ty < -1.1) continue;

    const id = ty < 5.5 && rng() < 0.08
      ? 'krzak_zima'
      : winterScatter[Math.floor(rng() * winterScatter.length)];
    const sc = id.startsWith('swierk_') ? 1.2 + rng() * 0.85 : 1.05 + rng() * 0.6;
    const sink = id === 'krzak_zima' ? 0.30 : id.startsWith('rock_') ? 0.55 : 0.48;
    ctx.placeGrounded(id, x, z, {
      ry: rng() * Math.PI * 2,
      scale: sc,
      minExtra: 5.8,
      sink,
      maxSlope: 0.21
    });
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
  wallMargin: 0.4,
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
    [0.90, 1.4, 10.2]    // Cozy village campfire sprint jump before the finish!
  ],
  itemRows: [0.16, 0.42, 0.635, 0.90],
  bridges: [[0.76, 0.865]],
  shortcuts: [{ uStart: 0.08, uEnd: 0.16, side: -1, extraWidth: 4.0, color: 0x7fd8ff }],
  color: '#4f9fd8',
  terrain: forestTerrain,
  build: buildForestScene
};
