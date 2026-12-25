import * as THREE from 'three';
import { toon } from '@kids/core/look';
import type { Anim } from '@kids/core/rig';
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
 * Ice Stadium — enclosed floodlit night-time Mario Kart arena!
 * Sweeps from the illuminated start straight into a super-banked east stadium bowl,
 * climbs onto a 9.5m elevated north skyway viaduct with neon arches, plunges down
 * a jump-ramp west descent into a fast S-chicane past center ice, and rockets back
 * under the giant scoreboard.
 */
const POINTS: TrackPoint[] = [
  [-18, 0.0, 42, 0.0],     // 0: Start/finish illuminated ice straight
  [24, 0.0, 42, -0.05],    // 1: Fast south straight under giant scoreboard
  [56, 1.0, 28, -0.22],    // 2: Super-banked SE stadium bowl turn
  [64, 3.2, -4, -0.22],    // 3: Super-banked East bowl climbing up
  [50, 7.6, -34, -0.16],   // 4: Rising onto North Skyway Viaduct
  [20, 9.5, -46, -0.05],   // 5: Elevated North Skyway Viaduct peak (9.5m)
  [-18, 9.5, -46, 0.0],    // 6: North Skyway Viaduct straight (9.5m)
  [-48, 8.6, -36, -0.14],  // 7: West Viaduct exit into downhill plunge
  [-62, 4.4, -14, -0.20],  // 8: Banked downhill jump-ramp descent
  [-42, 0.8, 2, 0.18],     // 9: Fast infield S-chicane apex near center ice
  [-56, 0.0, 24, -0.18],   // 10: Sweeping SW chicane counter-turn
  [-40, 0.0, 40, -0.14],   // 11: Final sweeping bend back onto start straight
];

export const STADIUM_STAGE: StageDef = {
  id: 'stadium',
  icon: '❄️',
  name: {
    es: 'Estadio de Hielo',
    pl: 'Lodowy Stadion',
    en: 'Ice Stadium',
  },
  subtitle: {
    es: 'Arena nocturna con focos, puente y fuegos',
    pl: 'Nocna arena, most i fajerwerki',
    en: 'Floodlit night arena, flyover & fireworks',
  },
  song: 'disco',
  halfWidth: 7.0,
  wallMargin: 0.4,
  grip: 0.78,
  offroadDrag: 0.88,
  roadStyle: 'ice',
  sky: {
    up: 0x2c3c78,
    down: 0x4b5f9e,
    sun: 0xdbe7ff,
    fog: 0x273668,
    night: 0.92,
  },
  ground: 0xcfe2f5,
  road: 0xd4eaf8,
  roadAlt: 0xe6f4ff,
  curbA: 0xe64858,
  curbB: 0xf4f9ff,
  bridgeColor: 0x2a4980,
  pierColor: 0x3b63a3,
  snow: true,
  color: '#5ec8ff',
  points: POINTS,
  bridges: [[0.33, 0.72]],
  boosts: [
    [0.06, 0],
    [0.24, -1.6],
    [0.44, 0],
    [0.56, 1.5],
    [0.78, -1.4],
    [0.91, 0],
  ],
  ramps: [
    [0.37, 0, 10.6],
    [0.70, -1.0, 11.4],
    [0.85, 1.4, 9.8],
  ],
  itemRows: [0.14, 0.48, 0.78, 0.94],
  shortcuts: [{ uStart: 0.14, uEnd: 0.22, side: -1, extraWidth: 4.2, color: 0x45e8f5 }],

  terrain(x, z, cx, cz) {
    const dx = x - cx;
    const dz = z - cz;
    const er = Math.hypot(dx / 76, dz / 56);

    // Sunken gleaming center ice-arena infield
    if (er < 0.70) {
      const rinkDist = Math.hypot((x - 8) / 26, (z + 2) / 17);
      const isRink = rinkDist < 1.0;
      const isCenterRing = Math.abs(Math.hypot(x - 8, z + 2) - 6.2) < 0.9;
      const color = isCenterRing ? 0xe05262 : isRink ? 0xc2e4fb : 0xd6e9f8;
      return { y: -0.35, color, slopeColor: 0x89b3d9 };
    }

    // Smooth snow-ice track apron transitioning into the stadium embankment
    if (er < 0.96) {
      const t = smoothstep(0.70, 0.96, er);
      return {
        y: -0.35 + t * 0.75,
        color: t > 0.55 ? 0xddebf7 : 0xcce3f6,
        slopeColor: 0x5c7eb0,
      };
    }

    // 360-degree terraced stadium embankment bowl rising cleanly from 0.4m -> 14.5m!
    const u = clamp((er - 0.96) / 0.62, 0, 1);
    const tier1 = smoothstep(0.0, 0.24, u) * 3.8;
    const tier2 = smoothstep(0.30, 0.56, u) * 4.6;
    const tier3 = smoothstep(0.62, 0.92, u) * 5.6;
    const ang = Math.atan2(dz, dx);
    const ridgeUndulation = smoothstep(0.65, 1.0, u) * (1.2 + Math.sin(ang * 5) * 0.9 + Math.cos(ang * 3 + 1.1) * 0.7);
    const y = 0.4 + tier1 + tier2 + tier3 + ridgeUndulation;

    // Crisp stadium seating tiers & snowy outer alpine rim
    const isDarkTier = (u > 0.22 && u < 0.31) || (u > 0.54 && u < 0.63);
    const color = isDarkTier ? 0x3b588e : u > 0.86 ? 0xeef5fc : 0xdce8f5;
    return { y, color, slopeColor: 0x365082 };
  },

  build(ctx: StageCtx) {
    const { cx, cz } = ctx.bounds;

    // 1. Continuous arena dasher boards along ground curves & straights
    ctx.addGuardrail(0.01, 0.32, 0, {
      style: 'boards',
      color: 0xf4f7fc,
      accent: 0x3f7fb8,
      height: 1.15,
    });
    ctx.addGuardrail(0.73, 0.99, 0, {
      style: 'boards',
      color: 0xf4f7fc,
      accent: 0xe64858,
      height: 1.15,
    });

    // 2. Glowing neon/gold stadium arches spanning the 9.5m elevated skyway viaduct!
    const archUs = [0.38, 0.46, 0.54, 0.62];
    for (const u of archUs) {
      ctx.addArch(u, {
        style: 'neon',
        color: 0x2654a8,
        accent: 0xffd23f,
        bannerColor: 0x38e8d2,
        height: 6.4,
        thickness: 0.95,
      });
    }
    // Festive overhead garlands framing start/finish & chicane entry
    ctx.addArch(0.05, { style: 'garland', color: 0xe64858, height: 6.6 });
    ctx.addArch(0.88, { style: 'garland', color: 0x3f7fb8, height: 6.6 });

    // Glowing neon light orbs crowning the skyway arches (pulsing gently!)
    const orbGeo = new THREE.SphereGeometry(0.42, 10, 10);
    const orbMats = [
      new THREE.MeshBasicMaterial({ color: 0x45f5e8 }),
      new THREE.MeshBasicMaterial({ color: 0xffd84a }),
      new THREE.MeshBasicMaterial({ color: 0xff5ca8 }),
    ];
    // Colorful gently pulsing neon LED trim strips along the elevated North Skyway Viaduct arch pillars!
    const ledStripGeo = new THREE.BoxGeometry(0.16, 5.4, 0.12);
    const ledBandGeo = new THREE.BoxGeometry(1.32, 0.2, 1.32);
    const ledColors = [0x45f5e8, 0xff5ca8, 0xffd84a, 0x6ca8ff];
    const ledMats = ledColors.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }));
    ctx.trackDisposable(orbGeo, ...orbMats, ledStripGeo, ledBandGeo, ...ledMats);
    const pulseOrbs: THREE.Mesh[] = [];
    const pillarHW = ctx.def.halfWidth + 1.45; // Matches addArch pillar offset in tracks.ts
    const pillarHalf = 0.95 * 1.25 * 0.5;
    for (let i = 0; i < archUs.length; i++) {
      const u = archUs[i];
      const basePt = ctx.atU(u, 0, 0);
      const trimGroup = new THREE.Group();
      trimGroup.position.set(basePt.x, basePt.y, basePt.z);
      trimGroup.rotation.y = basePt.yaw;
      const stripMat = ledMats[i % ledMats.length];
      const bandMat = ledMats[(i + 1) % ledMats.length];
      for (const side of [-1, 1]) {
        const px = side * pillarHW;
        // Front (+Z) & back (-Z) vertical LED trim rails flush against the pillar face
        for (const zSign of [-1, 1]) {
          const strip = new THREE.Mesh(ledStripGeo, stripMat);
          strip.position.set(px, 3.2, zSign * (pillarHalf + 0.05));
          trimGroup.add(strip);
        }
        // Inner track-facing vertical LED strip
        const innerStrip = new THREE.Mesh(ledStripGeo, bandMat);
        innerStrip.position.set(px - side * (pillarHalf + 0.05), 3.2, 0);
        innerStrip.rotation.y = PI / 2;
        trimGroup.add(innerStrip);
        // Three crisp neon collar rings accenting each pillar
        for (const ry of [1.4, 3.2, 5.0]) {
          const band = new THREE.Mesh(ledBandGeo, bandMat);
          band.position.set(px, ry, 0);
          trimGroup.add(band);
        }
      }
      ctx.add(trimGroup);
      for (const lat of [-pillarHW, 0, pillarHW]) {
        const pt = ctx.atU(u, lat, lat === 0 ? 7.2 : 6.9);
        const orb = new THREE.Mesh(orbGeo, orbMats[(i + (lat === 0 ? 1 : 0)) % orbMats.length]);
        orb.position.set(pt.x, pt.y, pt.z);
        ctx.add(orb);
        pulseOrbs.push(orb);
      }
    }

    // 3. Center Ice Rink, Hockey Goals & Giant Glowing Christmas Tree Centerpiece
    buildCenterIceInfield(ctx);

    // 4. 360-degree Ring of Trybuna Bleachers perched along the stadium bowl rim
    const bleacherCount = 28;
    const rxB = 82;
    const rzB = 62;
    for (let i = 0; i < bleacherCount; i++) {
      const ang = (i / bleacherCount) * PI * 2;
      const bx = cx + Math.cos(ang) * rxB;
      const bz = cz + Math.sin(ang) * rzB;
      // Leave neat sightline gaps directly behind the massive sports hall & giant scoreboard
      if (Math.abs(bx - (cx - 10)) < 18 && bz < cz - 52) continue;
      if (Math.abs(bx - (cx + 12)) < 11 && bz > cz + 52) continue;
      const yaw = Math.atan2(cx - bx, cz - bz);
      ctx.placeGrounded('trybuna', bx, bz, { ry: yaw, scale: 1.55, minExtra: 4.0, plinthColor: 0x344e80, centerXZ: true });
    }

    // Secondary upper tier bleachers along the sweeping east & south bowls for grand stadium scale
    for (let i = 0; i < 14; i++) {
      const ang = -0.75 + (i / 13) * 2.55;
      const bx = cx + Math.cos(ang) * 95;
      const bz = cz + Math.sin(ang) * 73;
      const yaw = Math.atan2(cx - bx, cz - bz);
      ctx.placeGrounded('trybuna', bx, bz, { ry: yaw, scale: 1.75, minExtra: 5.0, plinthColor: 0x344e80, centerXZ: true });
    }

    // 5. Towering Jupiter Floodlight Towers with Subtle Stadium Light Shafts!
    const beamGeo = new THREE.ConeGeometry(6.2, 30, 16, 1, true);
    beamGeo.translate(0, -15, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xe6f2ff,
      transparent: true,
      opacity: 0.024,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    ctx.trackDisposable(beamGeo, beamMat);

    const lightBeams: { mesh: THREE.Mesh; baseRotZ: number; phase: number }[] = [];
    const floodSpots: [number, number][] = [
      [cx - 68, cz + 56],
      [cx + 16, cz + 62],
      [cx + 80, cz + 40],
      [cx + 88, cz - 14],
      [cx + 66, cz - 58],
      [cx - 8, cz - 64],
      [cx - 72, cz - 52],
      [cx - 84, cz + 12],
    ];
    floodSpots.forEach(([fx, fz], idx) => {
      const yaw = Math.atan2(cx - fx, cz - fz);
      const y = ctx.terrainY(fx, fz);
      const tower = ctx.placeGrounded('jupiter', fx, fz, {
        ry: yaw,
        scale: 1.6,
        minExtra: 2.0,
        plinthColor: 0x344e80,
        centerXZ: true,
      });
      const lampBaseY = tower ? tower.position.y : y;

      // Subtle translucent floodlight shaft anchored at lamp head (height 9.4 * 1.6) aimed downward at center ice rink!
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(fx, lampBaseY + 14.95, fz);
      beam.lookAt(fx * 0.42 + 8 * 0.58, 0.2, fz * 0.42 + (-2) * 0.58);
      beam.rotateX(-PI / 2);
      ctx.add(beam);
      lightBeams.push({ mesh: beam, baseRotZ: beam.rotation.z, phase: idx * 0.85 });
    });

    // 6. Giant Scoreboards (`tablica_wynikow`) & Far-Ridge Sports Hall (`hala`)
    // Primary colossal scoreboard facing the start/finish straight & center ice!
    const sb1x = cx + 10;
    const sb1z = cz + 61;
    ctx.placeGrounded('tablica_wynikow', sb1x, sb1z, { ry: PI, scale: 2.5, minExtra: 2.0, plinthColor: 0x344e80, centerXZ: true });

    // Opposite stadium scoreboard overlooking the East bowl & viaduct
    const sb2x = cx + 48;
    const sb2z = cz - 64;
    ctx.placeGrounded('tablica_wynikow', sb2x, sb2z, { ry: Math.atan2(cx - sb2x, cz - sb2z), scale: 2.3, minExtra: 2.0, plinthColor: 0x344e80, centerXZ: true });

    // Towering Hala Sports Arena building crowning the far North stadium ridge!
    const halaX = cx - 12;
    const halaZ = cz - 72;
    ctx.placeGrounded('hala', halaX, halaZ, { ry: 0.08, scale: 1.75, minExtra: 2.0, plinthColor: 0x344e80, centerXZ: true });

    // Arena Village Fan Zone on outer ridges: shop, bus stop, igloos, bounce castle, snowmen!
    ctx.placeGrounded('sklep', cx - 64, cz + 64, { ry: 0.65, scale: 1.35, minExtra: 5.0, plinthColor: 0x344e80, centerXZ: true });
    ctx.placeGrounded('przystanek', cx - 42, cz + 62, { ry: 0.25, scale: 1.35, minExtra: 4.0, plinthColor: 0x344e80, centerXZ: true });
    ctx.placeGrounded('hinchable', cx + 56, cz + 56, { ry: -0.75, scale: 1.45, minExtra: 5.0, plinthColor: 0x344e80, centerXZ: true });
    ctx.placeGrounded('stage', cx - 14, cz + 60, { ry: PI, scale: 1.45, minExtra: 4.5, plinthColor: 0x344e80, centerXZ: true });
    ctx.placeGrounded('arcoglobos', cx - 22, cz + 56, { ry: 0.1, scale: 1.4, minExtra: 3.0, sink: 0.25 });

    // 7. Crisp Apex Markers (Cones, Tyres, Barriers), Lamp Posts & Alpine Snow Forest Rim
    // Keep cones out of the center-ice infield shortcut bay [0.14, 0.22] on side -1!
    const apexCones: [number, number][] = [
      [0.25, -7.8], [0.27, -7.8], [0.29, -7.8], [0.31, -7.8],
      [0.72, 7.8], [0.74, 7.8], [0.76, 7.8],
      [0.82, -7.8], [0.84, -7.8], [0.86, -7.8],
    ];
    for (const [u, lat] of apexCones) {
      ctx.placeAlong('cone', u, lat, { scale: 1.5, yOff: 0.26 * 1.5 - 0.02, onTerrain: false, minExtra: 0.2 });
    }
    const tyreStacks: [number, number][] = [
      [0.21, 8.6], [0.23, 8.6], [0.25, 8.6],
      [0.75, 8.6], [0.77, 8.6],
      [0.84, 8.6], [0.86, 8.6],
    ];
    for (const [u, lat] of tyreStacks) {
      const pt = ctx.atU(u, lat, 0);
      const base = ctx.placeGrounded('tyre', pt.x, pt.z, { ry: pt.yaw, scale: 1.55, minExtra: 1.2, sink: 0.04 });
      if (base) {
        ctx.put('tyre', pt.x, base.position.y + 0.21 * 1.55 + 0.10 * 1.45, pt.z, pt.yaw, 1.45);
      }
    }
    for (const [u, lat] of [[0.04, 9.2], [0.07, 9.2], [0.95, 9.2], [0.98, 9.2]] as [number, number][]) {
      const pt = ctx.atU(u, lat, 0);
      ctx.placeGrounded('valla', pt.x, pt.z, { ry: pt.yaw + PI / 2, scale: 1.35, minExtra: 1.5, sink: 0.06 });
    }

    // Trackside stadium lamps illuminating the south straight & infield chicane
    // Keep inner lamps clear of the center-ice shortcut bay [0.14, 0.22] on side -1 (with ±0.02u buffer)!
    for (const u of [0.02, 0.10, 0.18, 0.28, 0.70, 0.80, 0.90]) {
      ctx.placeAlong('latarnia', u, 11.2, { scale: 1.25, ryOff: -PI / 2, minExtra: 2.8 });
      if (u < 0.12 || u > 0.24) {
        ctx.placeAlong('lamp', u, -11.2, { scale: 1.35, minExtra: 2.8 });
      }
    }

    // Crisp colorful waving corner pennant flags & viaduct transition accent pylons
    // Strictly outside halfWidth + 2.2 and completely clear of the center-ice shortcut bay [0.12, 0.24] on side -1!
    const pennantPoles: THREE.Mesh[] = [];
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.4, 8);
    const footGeo = new THREE.CylinderGeometry(0.42, 0.56, 1.35, 10);
    const flagShape = new THREE.Shape();
    flagShape.moveTo(0, 0.68);
    flagShape.lineTo(2.45, 0);
    flagShape.lineTo(0, -0.68);
    flagShape.closePath();
    const flagGeo = new THREE.ShapeGeometry(flagShape);
    const footMat = toon({ color: 0x344e80 });
    const poleMat = toon({ color: 0xeef5fc });
    const flagMats = [0xe64858, 0x38e8d2, 0xffd23f, 0xff5ca8, 0x4ca8ff].map(c =>
      toon({ color: c, side: THREE.DoubleSide })
    );
    const finialGeo = new THREE.SphereGeometry(0.24, 8, 8);
    const finialMats = [0x45f5e8, 0xffd84a, 0xff5ca8].map(c => new THREE.MeshBasicMaterial({ color: c }));
    ctx.trackDisposable(poleGeo, footGeo, flagGeo, footMat, poleMat, ...flagMats, finialGeo, ...finialMats);

    const pennantSpots: [number, number][] = [
      // Outer perimeter curves
      [0.08, 10.2], [0.14, 10.2], [0.20, 10.2], [0.26, 10.2], [0.30, 10.2],
      [0.74, 10.2], [0.82, 10.2], [0.88, 10.2], [0.94, 10.2],
      // Inner perimeter (clear of shortcut [0.12, 0.24])
      [0.06, -10.2], [0.10, -10.2], [0.27, -10.2], [0.30, -10.2],
      [0.76, -10.2], [0.80, -10.2], [0.88, -10.2], [0.94, -10.2],
    ];
    pennantSpots.forEach(([u, lat], idx) => {
      const pt = ctx.atU(u, lat, 0);
      if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 2.2) return;
      const gy = ctx.terrainY(pt.x, pt.z);
      const pg = new THREE.Group();
      pg.position.set(pt.x, gy, pt.z);
      pg.rotation.y = pt.yaw + (lat > 0 ? -PI / 2 : PI / 2);

      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.y = -0.32; // Extends down ~1.0m into snow/embankment
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 2.4;
      pole.castShadow = true;
      const finial = new THREE.Mesh(finialGeo, finialMats[idx % finialMats.length]);
      finial.position.y = 5.18;
      const flag = new THREE.Mesh(flagGeo, flagMats[idx % flagMats.length]);
      flag.position.set(0.06, 4.35, 0);
      flag.castShadow = true;

      pg.add(foot, pole, finial, flag);
      ctx.add(pg);
      pennantPoles.push(flag);
    });

    // Glowing stadium accent pylons flanking the North Skyway Viaduct ground transition (u = 0.32, 0.73)
    const pylonGeo = new THREE.BoxGeometry(0.95, 4.4, 0.95);
    const pylonStripGeo = new THREE.BoxGeometry(0.28, 3.4, 1.04);
    const pylonStripMat = new THREE.MeshBasicMaterial({ color: 0x45f5e8 });
    ctx.trackDisposable(pylonGeo, pylonStripGeo, pylonStripMat);
    for (const [u, lat] of [[0.32, 10.2], [0.73, 10.2]] as [number, number][]) {
      const pt = ctx.atU(u, lat, 0);
      if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 2.2) continue;
      const gy = ctx.terrainY(pt.x, pt.z);
      const pG = new THREE.Group();
      pG.position.set(pt.x, gy, pt.z);
      pG.rotation.y = pt.yaw;
      const body = new THREE.Mesh(pylonGeo, footMat);
      body.position.y = 1.65; // Sunk 0.55m into embankment
      body.castShadow = true;
      const strip = new THREE.Mesh(pylonStripGeo, pylonStripMat);
      strip.position.y = 1.9;
      const orb = new THREE.Mesh(orbGeo, orbMats[0]);
      orb.position.y = 4.2;
      pG.add(body, strip, orb);
      ctx.add(pG);
      pulseOrbs.push(orb);
    }

    // Snowdrifts, snow forts, igloos, snowmen & snow-laden evergreens ringing the upper bowl
    const pineIds = ['swierk_a', 'swierk_b', 'swierk_c'] as const;
    for (let i = 0; i < 46; i++) {
      const ang = (i / 46) * PI * 2 + 0.04;
      const rBoost = 104 + (i % 3) * 9;
      const px = cx + Math.cos(ang) * rBoost;
      const pz = cz + Math.sin(ang) * (rBoost * 0.77);
      const scale = 1.25 + (i % 4) * 0.35;
      ctx.placeGrounded(pineIds[i % 3], px, pz, { ry: ang * 2.3, scale, minExtra: 4.5, sink: 0.25 });
    }
    const snowDecor: [string, number, number, number, number][] = [
      ['igloo', cx - 34, cz - 24, 0.6, 1.35],
      ['igloo', cx + 38, cz + 14, -1.2, 1.3],
      ['balwan', cx - 22, cz + 26, 0.4, 1.45],
      ['balwan', cx + 32, cz + 24, -0.5, 1.45],
      ['balwan', cx + 44, cz - 14, -1.4, 1.35],
      ['mur_sniezny', cx - 26, cz + 22, 0.25, 1.4],
      ['mur_sniezny', cx + 28, cz + 20, -0.3, 1.4],
      ['zaspa', cx - 18, cz - 28, 0.2, 1.6],
      ['zaspa', cx + 28, cz - 24, -0.4, 1.6],
      ['kopiec', cx + 36, cz - 2, 0.9, 1.8],
      ['kopiec', cx - 26, cz - 14, 1.4, 1.6],
    ];
    for (const [id, x, z, ry, sc] of snowDecor) {
      ctx.placeGrounded(id, x, z, { ry, scale: sc, minExtra: 3.2, sink: 0.25 });
    }

    // 8. Animated Night Fireworks High Above the Arena! (pink, gold, cyan, coral)
    const fireworks: [number, number, number, number[]][] = [
      [cx - 32, 26, cz - 46, [0xff55a8, 0xffd94a, 0xffffff]],
      [cx + 34, 28, cz - 42, [0x42f5e6, 0x76b8ff, 0xffffff]],
      [cx + 66, 24, cz + 6, [0xffd94a, 0xff6e4a, 0xff9ad5]],
      [cx - 64, 25, cz + 10, [0x42f5e6, 0xff55a8, 0xffe478]],
      [cx + 12, 29, cz + 48, [0xff6e4a, 0xffd94a, 0x42f5e6]],
      [cx + 4, 31, cz - 4, [0xff55a8, 0x42f5e6, 0xffd94a]],
    ];
    for (const [fx, fy, fz, cols] of fireworks) {
      ctx.addEmitter(fx, fy, fz, {
        color: cols,
        rate: 11,
        spread: 8.5,
        up: 9.5,
        size: 0.48,
        life: 1.65,
        grav: 8.5,
      });
    }

    // 9. 16 Cheering Villager Spectators along the Dasher Boards & Bleacher Front!
    const spectators: [string, number, number, Anim][] = [
      ['borja', 0.03, -9.2, 'ola'],
      ['leo', 0.05, -9.2, 'wave'],
      ['vega', 0.07, -9.2, 'dance'],
      ['abril', 0.09, -9.2, 'ola'],
      ['mateo', 0.04, 9.2, 'wave'],
      ['kiko', 0.08, 9.2, 'dance'],
      ['santa', 0.14, 9.5, 'ola'],
      ['klaus', 0.17, 9.5, 'wave'],
      ['chema', 0.23, 9.5, 'ola'],
      ['carmen', 0.27, 9.5, 'dance'],
      ['rafa', 0.72, -9.3, 'ola'],
      ['lucia', 0.76, -9.3, 'wave'],
      ['borja', 0.84, 9.3, 'dance'],
      ['vega', 0.89, 9.3, 'ola'],
      ['leo', 0.94, -9.2, 'wave'],
      ['carmen', 0.97, 9.2, 'ola'],
    ];
    for (const [lookId, u, lat, anim] of spectators) {
      const pt = ctx.atU(u, lat, 0);
      if (ctx.minClearance(pt.x, pt.z) < ctx.def.halfWidth + 1.4) continue;
      const faceYaw = pt.yaw + (lat > 0 ? -PI / 2 : PI / 2);
      ctx.addSpectator(lookId, pt.x, ctx.terrainY(pt.x, pt.z), pt.z, faceYaw, anim);
    }

    // 10. Subtle dynamic stadium lighting animation (sweeping beams + pulsing skyway beacons & LED strips)
    ctx.addAnim((t) => {
      for (let i = 0; i < pulseOrbs.length; i++) {
        const s = 0.85 + 0.35 * Math.sin(t * 4.2 + i * 0.9);
        pulseOrbs[i].scale.setScalar(s);
      }
      for (let i = 0; i < ledMats.length; i++) {
        ledMats[i].opacity = 0.65 + 0.3 * Math.sin(t * 3.1 + i * 1.4);
      }
      for (const b of lightBeams) {
        b.mesh.rotation.z = b.baseRotZ + Math.sin(t * 0.75 + b.phase) * 0.07;
      }
      for (let i = 0; i < pennantPoles.length; i++) {
        pennantPoles[i].rotation.y = Math.sin(t * 3.8 + i * 0.9) * 0.28;
      }
    });
  },
};

function buildCenterIceInfield(ctx: StageCtx) {
  const rx = 8;
  const rz = -2;
  const yBase = ctx.terrainY(rx, rz);

  // Gleaming painted ice-hockey rink surface
  const rinkGeo = new THREE.CylinderGeometry(18.5, 18.5, 0.14, 36);
  rinkGeo.scale(1.38, 1, 0.92);
  const rinkMat = toon({ color: 0xd4eefc });
  const redMat = toon({ color: 0xe64858 });
  const blueMat = toon({ color: 0x3f7fb8 });
  ctx.trackDisposable(rinkGeo, rinkMat, redMat, blueMat);

  const rink = new THREE.Mesh(rinkGeo, rinkMat);
  rink.position.set(rx, yBase + 0.04, rz);
  rink.receiveShadow = true;
  ctx.add(rink);

  // Crisp center red line & two blue zone lines across the ice rink
  const lineGeo = new THREE.BoxGeometry(0.45, 0.04, 32);
  const ringGeo = new THREE.RingGeometry(4.4, 5.0, 32);
  ringGeo.rotateX(-PI / 2);
  ctx.trackDisposable(lineGeo, ringGeo);

  const centerLine = new THREE.Mesh(lineGeo, redMat);
  centerLine.position.set(rx, yBase + 0.12, rz);
  ctx.add(centerLine);

  for (const dx of [-9.5, 9.5]) {
    const bl = new THREE.Mesh(lineGeo, blueMat);
    bl.scale.z = 0.88;
    bl.position.set(rx + dx, yBase + 0.12, rz);
    ctx.add(bl);
  }

  const faceoff = new THREE.Mesh(ringGeo, blueMat);
  faceoff.position.set(rx, yBase + 0.13, rz);
  ctx.add(faceoff);

  // Hockey goals (`bramka`) at both ends of the center ice rink!
  ctx.put('bramka', rx - 19.5, yBase + 0.1, rz, PI, 1.05);
  ctx.put('bramka', rx + 19.5, yBase + 0.1, rz, 0, 1.05);

  // Balls / pucks on the center ice
  ctx.put('football', rx - 8, yBase + 0.48, rz + 4.5, 0.3, 1.5);
  ctx.put('volleyball', rx + 9, yBase + 0.48, rz - 5.2, 0.9, 1.5);

  // Raised golden star podium with towering glowing Choinka centerpiece + flanking Xmas trees!
  const podGeo = new THREE.CylinderGeometry(4.6, 5.2, 0.85, 16);
  const podMat = toon({ color: 0x2e589e });
  const rimGeo = new THREE.CylinderGeometry(4.8, 4.8, 0.16, 16);
  const rimMat = toon({ color: 0xffd23f });
  ctx.trackDisposable(podGeo, podMat, rimGeo, rimMat);

  const pod = new THREE.Mesh(podGeo, podMat);
  pod.position.set(rx, yBase + 0.45, rz);
  pod.castShadow = pod.receiveShadow = true;
  ctx.add(pod);

  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.set(rx, yBase + 0.86, rz);
  ctx.add(rim);

  // Giant glowing choinka centerpiece! (bbox height 2.46 * 4.4 + 0.92 = 11.74 -> star seated cleanly at 11.52)
  ctx.put('choinka', rx, yBase + 0.92, rz, 0, 4.4);
  const starTop = ctx.put('star_big', rx, yBase + 11.52, rz, 0, 1.35);

  // Flanking festive xmastrees & glowing stars around the podium
  ctx.placeGrounded('xmastree', rx - 11, rz - 11, { ry: 0.4, scale: 1.15, minExtra: 3.0, sink: 0.2 });
  ctx.placeGrounded('xmastree', rx + 12, rz + 10, { ry: -0.6, scale: 1.15, minExtra: 3.0, sink: 0.2 });

  // Spin the golden star atop the centerpiece tree!
  ctx.addAnim((t) => {
    starTop.rotation.y = t * 1.4;
  });
}
