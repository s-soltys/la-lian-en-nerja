import * as THREE from 'three';
import { Rig, type Anim } from '@kids/core/rig';
import { kartLang } from './i18n';
import { toon } from '@kids/core/look';
import { clamp, rand } from '@kids/core/model';
import { kPart } from './assets';
import type {
  ArchOpts, EmitterOpts, GroundedOpts, GuardrailOpts, RoadStyle, StageCtx, StageDef,
  TrackSample, TunnelOpts
} from './stage-types';
import { BEACH_STAGE } from './stages/beach';
import { PLAZA_STAGE } from './stages/plaza';
import { MOLINO_STAGE } from './stages/molino';
import { FOREST_STAGE } from './stages/forest';
import { STADIUM_STAGE } from './stages/stadium';
import { TOYS_STAGE } from './stages/toys';

export type { StageDef, TrackSample };

export const STAGES: StageDef[] = [
  BEACH_STAGE,
  PLAZA_STAGE,
  MOLINO_STAGE,
  FOREST_STAGE,
  STADIUM_STAGE,
  TOYS_STAGE
];

export const stageName = (s: StageDef) => s.name[kartLang];
export const stageSub = (s: StageDef) => s.subtitle[kartLang];

export interface BoostPad {
  s: number;
  lat: number;
  len: number;
  w: number;
  mesh: THREE.Mesh;
}

export interface JumpRamp {
  s: number;
  lat: number;
  len: number;
  w: number;
  power: number;
  mesh: THREE.Object3D;
}

export interface ItemBox {
  s: number;
  lat: number;
  pos: THREE.Vector3;
  mesh: THREE.Object3D;
  cooldown: number;
  phase: number;
}

export interface Projection {
  s: number;
  lat: number;
  y: number;
  slope: number;
  yaw: number;
  bank: number;
  idx: number;
  tan: THREE.Vector3;
  right: THREE.Vector3;
  center: THREE.Vector3;
}

const SAMPLES = 440;
const GIFT_IDS = ['giftRed', 'giftBlue', 'giftGreen', 'giftPink'] as const;
const UP = new THREE.Vector3(0, 1, 0);

/** Right-handed quaternion matching track surface basis (+X left, +Y up, +Z forward tangent). */
function surfaceBasisQuat(ref: { right: THREE.Vector3; up: THREE.Vector3; tan: THREE.Vector3 }): THREE.Quaternion {
  const left = ref.right.clone().negate();
  const m = new THREE.Matrix4().makeBasis(left, ref.up, ref.tan);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

function hex(n: number) {
  return '#' + n.toString(16).padStart(6, '0');
}

/** High-detail procedural road textures tailored to each stage's surface style. */
function makeRoadTex(style: RoadStyle, road: number, alt: number, curbA: number, curbB: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = hex(road);
  g.fillRect(0, 0, 512, 256);

  if (style === 'boardwalk') {
    // Warm timber planks + sun-baked sandy track
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 === 0 ? hex(alt) : hex(road);
      g.fillRect(46, y, 420, 29);
      g.fillStyle = 'rgba(110, 76, 46, 0.22)';
      g.fillRect(46, y + 29, 420, 3);
    }
    // Rope-like bright edge borders
    g.fillStyle = 'rgba(255, 250, 240, 0.8)';
    g.fillRect(48, 0, 10, 256);
    g.fillRect(454, 0, 10, 256);
  } else if (style === 'cobble') {
    // Andalusian cobblestone rows
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const off = (row % 2) * 24;
      for (let x = 44; x < 468; x += 48) {
        g.fillStyle = ((x + row * 17) % 3 === 0) ? hex(alt) : hex(road);
        g.fillRect(x + off % 48 - 20, y + 2, 43, 27);
      }
    }
    g.fillStyle = 'rgba(255, 246, 230, 0.72)';
    g.fillRect(48, 0, 10, 256);
    g.fillRect(454, 0, 10, 256);
  } else if (style === 'dirt') {
    // Terracotta country track with wheel ruts & pebbles
    g.fillStyle = hex(alt);
    g.fillRect(108, 0, 72, 256);
    g.fillRect(332, 0, 72, 256);
    g.fillStyle = 'rgba(255, 240, 210, 0.25)';
    for (let i = 0; i < 42; i++) {
      g.beginPath();
      g.arc(60 + ((i * 89) % 390), (i * 53) % 256, 3 + (i % 4), 0, Math.PI * 2);
      g.fill();
    }
  } else if (style === 'snow') {
    // Packed snowy forest trail with sled tracks
    g.fillStyle = hex(alt);
    g.fillRect(92, 0, 80, 256);
    g.fillRect(340, 0, 80, 256);
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    g.fillRect(50, 0, 16, 256);
    g.fillRect(446, 0, 16, 256);
  } else if (style === 'ice') {
    // Glossy ice speedway with painted blue/red rink lines & diagonal sheen
    g.fillStyle = hex(alt);
    g.fillRect(52, 0, 408, 128);
    g.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    g.lineWidth = 14;
    for (let i = -256; i < 512; i += 96) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 140, 256); g.stroke();
    }
    g.fillStyle = 'rgba(220, 68, 82, 0.72)';
    g.fillRect(62, 0, 10, 256);
    g.fillRect(440, 0, 10, 256);
  } else {
    // Crisp dark toy-room city playmat road with bright markings
    g.fillStyle = hex(alt);
    g.fillRect(54, 0, 404, 128);
    g.fillStyle = '#fffaf0';
    g.fillRect(52, 0, 10, 256);
    g.fillRect(450, 0, 10, 256);
  }

  // Center lane dashes
  g.fillStyle = style === 'ice' ? 'rgba(63, 127, 184, 0.7)' : 'rgba(255, 250, 240, 0.78)';
  g.fillRect(249, 20, 14, 82);
  g.fillRect(249, 148, 14, 82);

  // Alternating racing curbs on outer strips
  for (let i = 0; i < 4; i++) {
    g.fillStyle = hex(i % 2 === 0 ? curbA : curbB);
    g.fillRect(0, i * 64, 48, 64);
    g.fillRect(464, i * 64, 48, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeCheckTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d')!;
  const sq = 16;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 16; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? '#fffaf0' : '#2d2b35';
      g.fillRect(x * sq, y * sq, sq, sq);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBoostTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#14213d';
  g.fillRect(0, 0, 128, 128);
  const cols = ['#ff595e', '#ffd23f', '#35e6c8'];
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = cols[i];
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const y = 30 + i * 36;
    g.beginPath();
    g.moveTo(20, y + 20);
    g.lineTo(64, y - 10);
    g.lineTo(108, y + 20);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRampTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ff6b2b');
  grad.addColorStop(0.5, '#ffb703');
  grad.addColorStop(1, '#ffe066');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 256);
  // Crisp white/orange forward chevrons
  for (let i = 0; i < 4; i++) {
    const y = 36 + i * 58;
    g.strokeStyle = i % 2 === 0 ? '#fffaf0' : '#ff4d4d';
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(20, y + 26);
    g.lineTo(64, y - 12);
    g.lineTo(108, y + 26);
    g.stroke();
  }
  // Bold side edge stripes
  g.fillStyle = '#fffaf0';
  g.fillRect(0, 0, 10, 256);
  g.fillRect(118, 0, 10, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function inWindow(u: number, uStart: number, uEnd: number): boolean {
  const n = ((u % 1) + 1) % 1;
  const a = ((uStart % 1) + 1) % 1;
  const b = ((uEnd % 1) + 1) % 1;
  return a <= b ? (n >= a && n <= b) : (n >= a || n <= b);
}

function windowDist(u: number, uStart: number, uEnd: number): number {
  const n = ((u % 1) + 1) % 1;
  const a = ((uStart % 1) + 1) % 1;
  const b = ((uEnd % 1) + 1) % 1;
  const len = (b - a + 1) % 1 || 1;
  const rel = (n - a + 1) % 1;
  if (rel > len) return -1;
  return Math.min(rel, len - rel);
}

function smoothstep(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

interface EmitterParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  grav: number;
}

const EMIT_GEO = new THREE.BoxGeometry(1, 1, 1);

export class RaceTrack {
  readonly group = new THREE.Group();
  readonly samples: TrackSample[] = [];
  readonly length: number;
  readonly boosts: BoostPad[] = [];
  readonly ramps: JumpRamp[] = [];
  readonly items: ItemBox[] = [];
  readonly anims: ((t: number, dt: number) => void)[] = [];
  readonly bounds = { minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9, cx: 0, cz: 0 };
  private boostTex: THREE.CanvasTexture;
  private disposed: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];
  private spectators: Rig[] = [];
  private specAcc = 0;
  private bridgeMask: boolean[] = [];
  private tunnels: [number, number][] = [];

  constructor(readonly def: StageDef) {
    const pts = def.points.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    const banks = def.points.map(p => p[3] ?? 0);
    const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5);
    curve.arcLengthDivisions = 800;
    this.length = curve.getLength();

    // Smoothly interpolate bank angles around the closed loop
    const bankAt = (u: number) => {
      const f = ((u % 1) + 1) % 1 * banks.length;
      const i0 = Math.floor(f) % banks.length;
      const i1 = (i0 + 1) % banks.length;
      const t = f - Math.floor(f);
      const st = t * t * (3 - 2 * t);
      return banks[i0] + (banks[i1] - banks[i0]) * st;
    };

    for (let i = 0; i < SAMPLES; i++) {
      const u = i / SAMPLES;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const flatRight = new THREE.Vector3().crossVectors(UP, tan).normalize().negate();
      const bank = bankAt(u);
      // Roll right & up vectors around forward tangent by bank angle
      const right = flatRight.clone().applyAxisAngle(tan, bank).normalize();
      const up = new THREE.Vector3().crossVectors(right, tan).normalize();
      const yaw = Math.atan2(tan.x, tan.z);
      this.samples.push({ s: u * this.length, p, tan, right, up, yaw, bank });
      this.bounds.minX = Math.min(this.bounds.minX, p.x);
      this.bounds.maxX = Math.max(this.bounds.maxX, p.x);
      this.bounds.minZ = Math.min(this.bounds.minZ, p.z);
      this.bounds.maxZ = Math.max(this.bounds.maxZ, p.z);
    }
    this.bounds.cx = (this.bounds.minX + this.bounds.maxX) * 0.5;
    this.bounds.cz = (this.bounds.minZ + this.bounds.maxZ) * 0.5;

    // Precompute which samples are elevated bridges/viaducts
    this.bridgeMask = this.samples.map((s, i) => {
      const u = i / SAMPLES;
      if (def.bridges?.some(([a, b]) => a <= b ? (u >= a && u <= b) : (u >= a || u <= b))) return true;
      const raw = def.terrain(s.p.x, s.p.z, this.bounds.cx, this.bounds.cz).y;
      return s.p.y - raw > 2.2;
    });

    this.boostTex = makeBoostTex();
    this.disposed.push(this.boostTex);

    this.buildSkyDome();
    this.buildSculptedTerrain();
    this.buildRibbonAndBridges();
    this.buildShortcuts();
    this.buildStartGantry();
    this.buildBoostsAndRamps();
    this.buildItemBoxes();
    if (def.snow) this.buildSnow();

    // Run stage-specific 3D architecture, landmarks, tunnels, spectators & setpieces
    def.build(this.makeCtx());
  }

  /** Extra safe drivable width provided by any clearly marked shortcut bay at progress u on side (-1 | +1). */
  shortcutExtraAt(u: number, side: -1 | 1): number {
    const list = this.def.shortcuts;
    if (!list?.length) return 0;
    let best = 0;
    for (const sc of list) {
      if (sc.side !== side) continue;
      const edge = windowDist(u, sc.uStart, sc.uEnd);
      if (edge < 0) continue;
      const ramp = smoothstep(0, 0.016, edge);
      best = Math.max(best, sc.extraWidth * ramp);
    }
    return best;
  }

  private inShortcut(u: number, side: -1 | 1, pad = 0): boolean {
    return !!this.def.shortcuts?.some(sc => {
      if (sc.side !== side) return false;
      const a = ((sc.uStart - pad) % 1 + 1) % 1;
      const b = ((sc.uEnd + pad) % 1 + 1) % 1;
      return inWindow(u, a, b);
    });
  }

  /** Returns true when track progress u is inside (or within pad of) any vaulted tunnel segment. */
  isInTunnel(u: number, pad = 0.03): boolean {
    return this.tunnels.some(([uStart, uEnd]) => {
      const a = ((uStart - pad) % 1 + 1) % 1;
      const b = ((uEnd + pad) % 1 + 1) % 1;
      return inWindow(u, a, b);
    });
  }

  private buildSkyDome() {
    const s = this.def.sky;
    const isNight = (s.night ?? 0) >= 0.6;
    const geo = new THREE.SphereGeometry(295, 24, 14);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const horCol = new THREE.Color(s.fog);
    const midCol = new THREE.Color(s.up);
    const zenCol = midCol.clone().multiplyScalar(isNight ? 0.55 : 0.88).lerp(new THREE.Color(isNight ? 0x0c1638 : 0x3a8be8), isNight ? 0.5 : 0.25);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const yn = clamp(pos.getY(i) / 295, 0, 1);
      if (yn < 0.45) tmp.copy(horCol).lerp(midCol, smoothstep(0, 0.45, yn));
      else tmp.copy(midCol).lerp(zenCol, smoothstep(0.45, 1.0, yn));
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });
    this.disposed.push(geo, mat);
    const dome = new THREE.Mesh(geo, mat);
    dome.position.set(this.bounds.cx, 0, this.bounds.cz);
    dome.renderOrder = -10;
    this.group.add(dome);

    if (isNight) {
      // Twinkling night sky stars over the stadium!
      const starN = 260;
      const arr = new Float32Array(starN * 3);
      for (let i = 0; i < starN; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = 0.25 + Math.random() * 1.15;
        const rad = 245 + Math.random() * 25;
        arr[i * 3] = this.bounds.cx + Math.cos(theta) * Math.cos(phi) * rad;
        arr[i * 3 + 1] = Math.sin(phi) * rad;
        arr[i * 3 + 2] = this.bounds.cz + Math.sin(theta) * Math.cos(phi) * rad;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const sMat = new THREE.PointsMaterial({ color: 0xfff8d6, size: 1.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.9 });
      this.disposed.push(sGeo, sMat);
      const stars = new THREE.Points(sGeo, sMat);
      this.group.add(stars);
      this.anims.push(t => {
        sMat.opacity = 0.72 + Math.sin(t * 2.2) * 0.22;
      });
    } else if (this.def.id !== 'toys') {
      // Drifting fluffy cartoon clouds for outdoor stages
      const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: true, transparent: true, opacity: 0.92 });
      const puffGeo = new THREE.SphereGeometry(1, 10, 8);
      this.disposed.push(cloudMat, puffGeo);
      const clouds: { grp: THREE.Group; baseX: number; speed: number; span: number }[] = [];
      for (let i = 0; i < 14; i++) {
        const grp = new THREE.Group();
        const sc = 4.2 + (i % 4) * 1.9;
        const puffs: [number, number, number, number][] = [
          [0, 0, 0, 1.0], [-1.05, -0.22, 0.1, 0.76], [1.05, -0.18, -0.08, 0.8],
          [-0.4, 0.42, 0.2, 0.72], [0.55, 0.34, -0.1, 0.68]
        ];
        for (const [px, py, pz, ps] of puffs) {
          const m = new THREE.Mesh(puffGeo, cloudMat);
          m.position.set(px * sc, py * sc * 0.62, pz * sc);
          m.scale.set(ps * sc * 1.15, ps * sc * 0.68, ps * sc * 0.85);
          grp.add(m);
        }
        const bx = this.bounds.cx + ((i * 61) % 340) - 170;
        const by = 52 + (i % 5) * 6.5;
        const bz = this.bounds.cz + ((i * 89) % 280) - 140;
        grp.position.set(bx, by, bz);
        this.group.add(grp);
        clouds.push({ grp, baseX: bx, speed: 1.4 + (i % 4) * 0.55, span: 190 });
      }
      this.anims.push((_t, dt) => {
        for (const cl of clouds) {
          cl.grp.position.x += cl.speed * dt;
          if (cl.grp.position.x > this.bounds.cx + cl.span) {
            cl.grp.position.x = this.bounds.cx - cl.span;
          }
        }
      });
    }
  }

  private nearestSample(x: number, z: number, step = 2): { idx: number; dist: number } {
    let best = 0, bestD2 = Infinity;
    for (let i = 0; i < SAMPLES; i += step) {
      const p = this.samples[i].p;
      const dx = x - p.x, dz = z - p.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) { bestD2 = d2; best = i; }
    }
    return { idx: best, dist: Math.sqrt(bestD2) };
  }

  /** Sculpted 3D terrain elevation at (x, z), seamlessly carved along non-bridge road corridors. */
  terrainY(x: number, z: number): number {
    const raw = this.def.terrain(x, z, this.bounds.cx, this.bounds.cz).y;
    const { idx, dist } = this.nearestSample(x, z, 2);
    const hw = this.def.halfWidth;
    if (dist > hw + 13) return raw;
    if (this.bridgeMask[idx]) {
      // Under a bridge, keep terrain cleanly below the deck
      const sY = this.samples[idx].p.y;
      if (dist < hw + 5 && raw > sY - 3.2) {
        const k = 1 - smoothstep(hw, hw + 5, dist);
        return raw * (1 - k) + Math.min(raw, sY - 3.6) * k;
      }
      return raw;
    }
    const s = this.samples[idx];
    const lat = (x - s.p.x) * s.right.x + (z - s.p.z) * s.right.z;
    const roadSurfaceY = s.p.y + s.right.y * clamp(lat, -hw - 1.8, hw + 1.8) - 0.65;
    const blend = smoothstep(hw + 2.4, hw + 14.5, dist);
    return roadSurfaceY * (1 - blend) + raw * blend;
  }

  private buildSculptedTerrain() {
    const pad = 115;
    const minX = this.bounds.minX - pad, maxX = this.bounds.maxX + pad;
    const minZ = this.bounds.minZ - pad, maxZ = this.bounds.maxZ + pad;
    const segX = 104, segZ = 104;
    const verts = (segX + 1) * (segZ + 1);
    const pos = new Float32Array(verts * 3);
    const col = new Float32Array(verts * 3);
    const idx: number[] = [];

    const heights = new Float32Array(verts);
    const baseColors: THREE.Color[] = new Array(verts);
    const slopeColors: (THREE.Color | null)[] = new Array(verts);

    for (let iz = 0; iz <= segZ; iz++) {
      const vz = iz / segZ;
      const z = minZ + vz * (maxZ - minZ);
      for (let ix = 0; ix <= segX; ix++) {
        const vx = ix / segX;
        const x = minX + vx * (maxX - minX);
        const k = iz * (segX + 1) + ix;
        const y = this.terrainY(x, z);
        heights[k] = y;
        pos[k * 3] = x;
        pos[k * 3 + 1] = y;
        pos[k * 3 + 2] = z;

        const ts = this.def.terrain(x, z, this.bounds.cx, this.bounds.cz);
        baseColors[k] = new THREE.Color(ts.color);
        slopeColors[k] = ts.slopeColor !== undefined ? new THREE.Color(ts.slopeColor) : null;
      }
    }

    const dxStep = (maxX - minX) / segX;
    const dzStep = (maxZ - minZ) / segZ;
    const tmp = new THREE.Color();
    for (let iz = 0; iz <= segZ; iz++) {
      for (let ix = 0; ix <= segX; ix++) {
        const k = iz * (segX + 1) + ix;
        const hl = heights[iz * (segX + 1) + Math.max(0, ix - 1)];
        const hr = heights[iz * (segX + 1) + Math.min(segX, ix + 1)];
        const hd = heights[Math.max(0, iz - 1) * (segX + 1) + ix];
        const hu = heights[Math.min(segZ, iz + 1) * (segX + 1) + ix];
        const slope = Math.hypot((hr - hl) / (2 * dxStep), (hu - hd) / (2 * dzStep));

        tmp.copy(baseColors[k]);
        // Subtle stylized patch variation + steep cliff/slope tinting
        const checker = ((Math.floor(ix / 3) + Math.floor(iz / 3)) % 2) ? 0.96 : 1.03;
        tmp.multiplyScalar(checker);
        if (slopeColors[k] && slope > 0.24) {
          tmp.lerp(slopeColors[k]!, smoothstep(0.24, 0.72, slope));
        } else if (slope > 0.35) {
          tmp.multiplyScalar(0.86);
        }
        col[k * 3] = tmp.r;
        col[k * 3 + 1] = tmp.g;
        col[k * 3 + 2] = tmp.b;
      }
    }

    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = toon({ vertexColors: true });
    this.disposed.push(g, m);
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    this.group.add(mesh);
  }

  private buildRibbonAndBridges() {
    const hw = this.def.halfWidth + 1.15;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const deckPos: number[] = [], deckIdx: number[] = [];
    const repeatLen = 11;

    for (let i = 0; i <= SAMPLES; i++) {
      const s = this.samples[i % SAMPLES];
      const v = (i / SAMPLES) * (this.length / repeatLen);
      const lx = s.p.x - s.right.x * hw, ly = s.p.y - s.right.y * hw + 0.06, lz = s.p.z - s.right.z * hw;
      const rx = s.p.x + s.right.x * hw, ry = s.p.y + s.right.y * hw + 0.06, rz = s.p.z + s.right.z * hw;
      pos.push(lx, ly, lz, rx, ry, rz);
      uv.push(0, v, 1, v);

      // Thick 3D road deck lip underneath every segment (gives crisp volume on hills & bridges!)
      const drop = this.bridgeMask[i % SAMPLES] ? 1.15 : 0.7;
      deckPos.push(
        lx, ly - 0.02, lz, lx, ly - drop, lz,
        rx, ry - 0.02, rz, rx, ry - drop, rz
      );

      if (i < SAMPLES) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
        const da = i * 4;
        deckIdx.push(da, da + 1, da + 4, da + 1, da + 5, da + 4);
        deckIdx.push(da + 2, da + 6, da + 3, da + 3, da + 6, da + 7);
        // Underside of bridge deck
        if (this.bridgeMask[i]) {
          deckIdx.push(da + 1, da + 3, da + 5, da + 3, da + 7, da + 5);
        }
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    rGeo.setIndex(idx);
    rGeo.computeVertexNormals();
    const rTex = makeRoadTex(this.def.roadStyle, this.def.road, this.def.roadAlt, this.def.curbA, this.def.curbB);
    const rMat = toon({ map: rTex, side: THREE.DoubleSide });
    this.disposed.push(rGeo, rTex, rMat);
    const roadMesh = new THREE.Mesh(rGeo, rMat);
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3));
    dGeo.setIndex(deckIdx);
    dGeo.computeVertexNormals();
    const dMat = toon({ color: this.def.bridgeColor ?? 0x7b7570, side: THREE.DoubleSide });
    this.disposed.push(dGeo, dMat);
    const deckMesh = new THREE.Mesh(dGeo, dMat);
    deckMesh.castShadow = deckMesh.receiveShadow = true;
    this.group.add(deckMesh);

    // Bridge support piers + continuous 3D safety railings wherever bridgeMask is true!
    const pierMat = toon({ color: this.def.pierColor ?? 0x998e82 });
    const railMat = toon({ color: this.def.curbA });
    const railAltMat = toon({ color: this.def.curbB });
    const postGeo = new THREE.BoxGeometry(0.32, 1.18, 0.32);
    this.disposed.push(pierMat, railMat, railAltMat, postGeo);

    for (const side of [-1, 1] as const) {
      let runStart = -1;
      const flushRail = (start: number, end: number) => {
        if (end - start < 2) return;
        for (const [yBot, yTop, mat] of [[0.84, 1.08, railMat], [0.42, 0.62, railAltMat]] as const) {
          const rPos: number[] = [];
          const rIdx: number[] = [];
          const thick = 0.24;
          for (let k = start; k <= end; k++) {
            const s = this.samples[k % SAMPLES];
            const innerLat = (hw - 0.14) * side;
            const outerLat = (hw + thick - 0.14) * side;
            const ix = s.p.x + s.right.x * innerLat, iy = s.p.y + s.right.y * innerLat, iz = s.p.z + s.right.z * innerLat;
            const ox = s.p.x + s.right.x * outerLat, oy = s.p.y + s.right.y * outerLat, oz = s.p.z + s.right.z * outerLat;
            rPos.push(ix, iy + yBot, iz, ix, iy + yTop, iz, ox, oy + yTop, oz, ox, oy + yBot, oz);
            if (k < end) {
              const a = (k - start) * 4, b = a + 4;
              // Inner, top, outer faces
              rIdx.push(a, b, a + 1, a + 1, b, b + 1);
              rIdx.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
              rIdx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
            }
          }
          const rg = new THREE.BufferGeometry();
          rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
          rg.setIndex(rIdx);
          rg.computeVertexNormals();
          const rMat2 = toon({ color: (mat as THREE.MeshToonMaterial).color.getHex(), side: THREE.DoubleSide });
          this.disposed.push(rg, rMat2);
          const rm = new THREE.Mesh(rg, rMat2);
          rm.castShadow = true;
          this.group.add(rm);
        }
      };

      for (let i = 0; i <= SAMPLES; i++) {
        const active = i < SAMPLES && this.bridgeMask[i] && !this.inShortcut(i / SAMPLES, side, 0.018);
        if (active && runStart < 0) runStart = i;
        else if (!active && runStart >= 0) {
          flushRail(runStart, i - 1);
          runStart = -1;
        }
      }
    }

    for (let i = 0; i < SAMPLES; i += 6) {
      if (!this.bridgeMask[i]) continue;
      const s = this.samples[i];
      for (const side of [-1, 1] as const) {
        if (this.inShortcut(i / SAMPLES, side, 0.018)) continue;
        const px = s.p.x + s.right.x * (hw - 0.04) * side;
        const pz = s.p.z + s.right.z * (hw - 0.04) * side;
        const py = s.p.y + s.right.y * (hw - 0.04) * side;
        const post = new THREE.Mesh(postGeo, railMat);
        post.position.set(px, py + 0.52, pz);
        post.rotation.y = s.yaw;
        post.castShadow = true;
        this.group.add(post);
      }
      // Tall stone/wood support piers every 18 samples
      if (i % 18 === 0) {
        const gy = Math.min(this.terrainY(s.p.x, s.p.z), s.p.y - 3);
        const h = Math.max(2, s.p.y - gy + 2.2);
        const pierGeo = new THREE.BoxGeometry(hw * 1.45, h, 1.4);
        this.disposed.push(pierGeo);
        const pier = new THREE.Mesh(pierGeo, pierMat);
        pier.position.set(s.p.x, s.p.y - h * 0.5 - 0.9, s.p.z);
        pier.rotation.y = s.yaw;
        pier.castShadow = pier.receiveShadow = true;
        this.group.add(pier);
      }
    }
  }

  /** Render clearly marked legitimate shortcut bays widening one side of the road + glowing entry chevrons. */
  private buildShortcuts() {
    const list = this.def.shortcuts;
    if (!list?.length) return;
    const hw = this.def.halfWidth + 0.45;
    const glowArrowMat = new THREE.MeshBasicMaterial({ map: this.boostTex, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
    const arrowGeo = new THREE.PlaneGeometry(2.6, 4.4);
    arrowGeo.rotateX(-Math.PI / 2);
    arrowGeo.rotateY(Math.PI);
    this.disposed.push(glowArrowMat, arrowGeo);

    for (const sc of list) {
      const i0 = Math.floor(((sc.uStart % 1) + 1) % 1 * SAMPLES);
      const i1 = Math.floor(((sc.uEnd % 1) + 1) % 1 * SAMPLES);
      const steps = ((i1 - i0 + SAMPLES) % SAMPLES) || 1;
      const pos: number[] = [];
      const idx: number[] = [];
      const trimPos: number[] = [];
      const trimIdx: number[] = [];

      for (let k = 0; k <= steps; k++) {
        const si = (i0 + k) % SAMPLES;
        const s = this.samples[si];
        const edge = Math.min(k / steps, 1 - k / steps);
        const ext = sc.extraWidth * smoothstep(0, 0.22, edge);
        const innerLat = (hw - 0.2) * sc.side;
        const outerLat = (hw + ext) * sc.side;
        const ix = s.p.x + s.right.x * innerLat, iy = s.p.y + s.right.y * innerLat + 0.08, iz = s.p.z + s.right.z * innerLat;
        const ox = s.p.x + s.right.x * outerLat, oy = s.p.y + s.right.y * outerLat + 0.08, oz = s.p.z + s.right.z * outerLat;
        pos.push(ix, iy, iz, ox, oy, oz);
        // Solid outer edge bumper curb only along middle of bay so entrance & exit stay completely wide open!
        if (edge > 0.14) {
          trimPos.push(ox, oy + 0.36, oz, ox, oy - 0.85, oz);
        } else {
          // Keep degenerate segment tucked cleanly down so entrance/exit never form a blocking wall
          trimPos.push(ox, oy - 0.85, oz, ox, oy - 0.85, oz);
        }
        if (k < steps) {
          const a = k * 2;
          if (sc.side > 0) {
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            trimIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          } else {
            idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
            trimIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = toon({ color: sc.color ?? 0xffe066, side: THREE.DoubleSide });

      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.Float32BufferAttribute(trimPos, 3));
      tg.setIndex(trimIdx);
      tg.computeVertexNormals();
      const tm = toon({ color: 0x35e6c8, side: THREE.DoubleSide });
      this.disposed.push(g, m, tg, tm);
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.group.add(new THREE.Mesh(tg, tm));

      // Place glowing entrance & mid-shortcut chevron strips so kids spot the shortcut immediately!
      for (const f of [0.16, 0.5, 0.82]) {
        const ref = this.sampleAt((((sc.uStart + ((sc.uEnd - sc.uStart + 1) % 1) * f) % 1) + 1) % 1 * this.length);
        const arrow = new THREE.Mesh(arrowGeo, glowArrowMat);
        const lat = (hw + sc.extraWidth * 0.45) * sc.side;
        arrow.quaternion.copy(surfaceBasisQuat(ref));
        arrow.position.copy(ref.p).addScaledVector(ref.right, lat).addScaledVector(ref.up, 0.19);
        this.group.add(arrow);
      }
    }
  }

  private buildStartGantry() {
    const s0 = this.samples[0];
    const hw = this.def.halfWidth + 0.9;

    const g = new THREE.Group();
    g.position.copy(s0.p);
    g.rotation.y = s0.yaw;

    // Mount checkered strip INSIDE gantry group so it sits perfectly perpendicular to track heading!
    const cTex = makeCheckTex();
    const cGeo = new THREE.PlaneGeometry(hw * 2.04, 3.2);
    const cMat = new THREE.MeshBasicMaterial({ map: cTex, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
    this.disposed.push(cTex, cGeo, cMat);
    const line = new THREE.Mesh(cGeo, cMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.10, 0);
    g.add(line);

    const pGeo = new THREE.CylinderGeometry(0.38, 0.48, 7.6, 10);
    const pMat = toon({ color: this.def.curbA });
    const topGeo = new THREE.BoxGeometry(hw * 2 + 2.5, 1.35, 0.72);
    const topMat = toon({ map: cTex });
    this.disposed.push(pGeo, pMat, topGeo, topMat);
    for (const side of [-1, 1]) {
      const pil = new THREE.Mesh(pGeo, pMat);
      pil.position.set(side * (hw + 1.25), 3.6, 0);
      pil.castShadow = true;
      g.add(pil);
      const star = kPart('star_big');
      star.scale.setScalar(0.85);
      star.position.set(side * (hw + 1.25), 7.9, 0);
      g.add(star);
      this.anims.push(t => {
        star.rotation.y = t * 1.4 + (side > 0 ? 1.5 : 0);
        star.position.y = 7.9 + Math.sin(t * 2.4 + side) * 0.16;
      });
    }
    const bar = new THREE.Mesh(topGeo, topMat);
    bar.position.set(0, 6.95, 0);
    bar.castShadow = true;
    g.add(bar);
    this.group.add(g);
  }

  private buildBoostsAndRamps() {
    const bGeo = new THREE.PlaneGeometry(3.4, 5.4);
    bGeo.rotateX(-Math.PI / 2);
    bGeo.rotateY(Math.PI);
    const bMat = new THREE.MeshBasicMaterial({ map: this.boostTex, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide });
    const glowRimGeo = new THREE.PlaneGeometry(3.85, 5.85);
    glowRimGeo.rotateX(-Math.PI / 2);
    const glowRimMat = new THREE.MeshBasicMaterial({ color: 0x35e6c8, transparent: true, opacity: 0.45, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
    this.disposed.push(bGeo, bMat, glowRimGeo, glowRimMat);

    for (const [u, lat] of this.def.boosts) {
      const s = u * this.length;
      const ref = this.sampleAt(s);
      const q = surfaceBasisQuat(ref);
      const rim = new THREE.Mesh(glowRimGeo, glowRimMat);
      rim.quaternion.copy(q);
      rim.position.copy(ref.p).addScaledVector(ref.right, lat).addScaledVector(ref.up, 0.13);
      this.group.add(rim);

      const mesh = new THREE.Mesh(bGeo, bMat);
      mesh.quaternion.copy(q);
      mesh.position.copy(ref.p).addScaledVector(ref.right, lat).addScaledVector(ref.up, 0.16);
      this.group.add(mesh);
      this.boosts.push({ s, lat, len: 5.5, w: 3.5, mesh });
    }
    this.anims.push(t => {
      glowRimMat.opacity = 0.28 + Math.sin(t * 5.2) * 0.18;
    });

    const rampTex = makeRampTex();
    const rShape = new THREE.Shape();
    rShape.moveTo(0, -0.14);
    rShape.lineTo(4.7, -0.14);
    rShape.lineTo(4.7, 1.18);
    rShape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 3.8, bevelEnabled: false });
    rGeo.translate(-2.35, 0, -1.9);
    rGeo.rotateY(-Math.PI / 2);
    const rMat = toon({ color: 0xffb627 });
    const topGeo = new THREE.PlaneGeometry(3.6, 4.88);
    const topMat = new THREE.MeshBasicMaterial({ map: rampTex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    const trimGeo = new THREE.BoxGeometry(0.18, 0.26, 4.9);
    const trimMat = toon({ color: 0xe84d46 });
    this.disposed.push(rampTex, rGeo, rMat, topGeo, topMat, trimGeo, trimMat);

    const rampAngle = Math.atan2(1.18, 4.7);
    for (const rm of this.def.ramps) {
      const [u, lat, power = 10.2] = rm;
      const s = u * this.length;
      const ref = this.sampleAt(s);
      const grp = new THREE.Group();
      grp.position.copy(ref.p).addScaledVector(ref.right, lat).addScaledVector(ref.up, 0.04);
      grp.quaternion.copy(surfaceBasisQuat(ref));

      const body = new THREE.Mesh(rGeo, rMat);
      body.castShadow = body.receiveShadow = true;
      grp.add(body);

      const top = new THREE.Mesh(topGeo, topMat);
      top.rotation.x = -Math.PI / 2 - rampAngle;
      top.position.set(0, 0.59 + 0.04, 0);
      grp.add(top);

      for (const sd of [-1.92, 1.92]) {
        const rail = new THREE.Mesh(trimGeo, trimMat);
        rail.position.set(sd, 0.62, 0);
        rail.rotation.x = -rampAngle;
        grp.add(rail);
      }

      this.group.add(grp);
      this.ramps.push({ s, lat, len: 4.8, w: 4.0, power, mesh: grp });
    }
  }

  private buildItemBoxes() {
    let n = 0;
    for (const u of this.def.itemRows) {
      const s = u * this.length;
      const ref = this.sampleAt(s);
      for (const lat of [-3.2, 0, 3.2]) {
        const box = new THREE.Group();
        const gift = kPart(GIFT_IDS[n++ % GIFT_IDS.length]);
        gift.scale.setScalar(2.4);
        gift.position.y = -0.35;
        box.add(gift);
        const pos = ref.p.clone().addScaledVector(ref.right, lat);
        pos.y += 1.1;
        box.position.copy(pos);
        this.group.add(box);
        this.items.push({ s, lat, pos, mesh: box, cooldown: 0, phase: n * 1.1 });
      }
    }
  }

  private buildSnow() {
    const count = 480;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = this.bounds.cx + (Math.random() - 0.5) * 230;
      arr[i * 3 + 1] = Math.random() * 38;
      arr[i * 3 + 2] = this.bounds.cz + (Math.random() - 0.5) * 230;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.48, transparent: true, opacity: 0.88 });
    this.disposed.push(geo, mat);
    const pts = new THREE.Points(geo, mat);
    this.group.add(pts);
    this.anims.push((t, dt) => {
      const a = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        let y = a.getY(i) - dt * (3.4 + (i % 5) * 0.45);
        if (y < 0) y = 38;
        a.setY(i, y);
        a.setX(i, a.getX(i) + Math.sin(t + i) * dt * 0.55);
      }
      a.needsUpdate = true;
    });
  }

  /** Create the rich StageCtx helper object passed into each stage's custom build() function. */
  private makeCtx(): StageCtx {
    const self = this;
    const put = (id: string, x: number, y: number, z: number, ry = 0, scale = 1) => {
      const m = kPart(id);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.scale.setScalar(scale);
      self.group.add(m);
      return m;
    };

    const atU = (u: number, lat = 0, yOff = 0) => {
      const ref = self.sampleAt(((u % 1) + 1) % 1 * self.length);
      const x = ref.p.x + ref.right.x * lat;
      const y = ref.p.y + ref.right.y * lat + yOff;
      const z = ref.p.z + ref.right.z * lat;
      return { x, y, z, yaw: ref.yaw, bank: ref.bank, tan: ref.tan, right: ref.right, p: new THREE.Vector3(x, y, z) };
    };

    const addPlinth = (x: number, z: number, w: number, d: number, topY: number, color: number, ry = 0, bottomY?: number) => {
      const cos = Math.cos(ry), sin = Math.sin(ry);
      const hw = w * 0.5, hd = d * 0.5;
      let minTy = self.terrainY(x, z);
      for (const [cx, cz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
        const wx = x + cx * cos + cz * sin;
        const wz = z - cx * sin + cz * cos;
        minTy = Math.min(minTy, self.terrainY(wx, wz));
      }
      const bot = bottomY !== undefined ? Math.min(bottomY, minTy - 2.5) : minTy - 3.6;
      const h = Math.max(1.2, topY - bot);
      const pg = new THREE.BoxGeometry(w, h, d);
      const pm = toon({ color });
      self.disposed.push(pg, pm);
      const pmMesh = new THREE.Mesh(pg, pm);
      pmMesh.position.set(x, topY - h * 0.5, z);
      pmMesh.rotation.y = ry;
      pmMesh.castShadow = pmMesh.receiveShadow = true;
      self.group.add(pmMesh);
      return pmMesh;
    };

    const placeGrounded = (id: string, x: number, z: number, opts: GroundedOpts = {}) => {
      const minExtra = opts.minExtra ?? 2.6;
      if (self.minClearance(x, z) < self.def.halfWidth + minExtra) return null;
      const scale = opts.scale ?? 1;
      const ry = opts.ry ?? 0;

      const mesh = kPart(id);
      const g = mesh.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox!;
      const szX = (bb.max.x - bb.min.x) * scale;
      const szZ = (bb.max.z - bb.min.z) * scale;
      const centerOffsetX = opts.centerXZ ? (bb.min.x + bb.max.x) * 0.5 : 0;
      const centerOffsetZ = opts.centerXZ ? (bb.min.z + bb.max.z) * 0.5 : 0;

      // Measure terrain across center and all 4 rotated footprint corners
      const cos = Math.cos(ry), sin = Math.sin(ry);
      const hw = szX * 0.45, hd = szZ * 0.45;
      const centerY = self.terrainY(x, z);
      let minCornerY = centerY, maxCornerY = centerY;
      for (const [ox, oz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
        const ty = self.terrainY(x + ox * cos + oz * sin, z - ox * sin + oz * cos);
        if (ty < minCornerY) minCornerY = ty;
        if (ty > maxCornerY) maxCornerY = ty;
      }
      const span = Math.max(0.8, Math.hypot(szX, szZ));
      const slope = (maxCornerY - minCornerY) / span;
      if (opts.maxSlope !== undefined && slope > opts.maxSlope) return null;

      mesh.position.set(-centerOffsetX, -bb.min.y, -centerOffsetZ);

      const pivot = new THREE.Group();
      pivot.rotation.y = ry;
      pivot.scale.setScalar(scale);
      pivot.add(mesh);

      if (opts.plinthColor !== undefined) {
        const seatY = (opts.baseY !== undefined ? opts.baseY : Math.max(centerY, maxCornerY - 0.35)) + (opts.yOff ?? 0);
        pivot.position.set(x, seatY, z);
        self.group.add(pivot);
        addPlinth(x, z, Math.max(0.8, szX * 0.98), Math.max(0.8, szZ * 0.98), seatY + 0.25, opts.plinthColor, ry, minCornerY - 3.6);
      } else {
        const sink = opts.sink ?? 0.18;
        const seatY = (opts.baseY !== undefined ? opts.baseY : Math.min(centerY, minCornerY) - sink) + (opts.yOff ?? 0);
        pivot.position.set(x, seatY, z);
        self.group.add(pivot);
      }
      return pivot;
    };

    const placeOnTerrain = (id: string, x: number, z: number, ry = 0, scale = 1, minExtra = 2.6, yOff = 0) => {
      if (self.minClearance(x, z) < self.def.halfWidth + minExtra) return null;
      return placeGrounded(id, x, z, { ry, scale, minExtra, yOff, sink: 0.14 });
    };

    const placeAlong = (id: string, u: number, lat: number, opts: { ryOff?: number; scale?: number; yOff?: number; onTerrain?: boolean; minExtra?: number } = {}) => {
      const pt = atU(u, lat, 0);
      const minExtra = opts.minExtra ?? 2.0;
      if (Math.abs(lat) > self.def.halfWidth && self.minClearance(pt.x, pt.z) < self.def.halfWidth + minExtra) return null;
      const y = (opts.onTerrain !== false ? self.terrainY(pt.x, pt.z) : pt.y) + (opts.yOff ?? 0);
      return put(id, pt.x, y, pt.z, pt.yaw + (opts.ryOff ?? 0), opts.scale ?? 1);
    };

    const addArch = (u: number, opts: ArchOpts = {}) => {
      const ref = atU(u, 0, 0);
      const hw = self.def.halfWidth + 1.45;
      const h = opts.height ?? 6.2;
      const thick = opts.thickness ?? 0.9;
      const style = opts.style ?? 'stone';
      const g = new THREE.Group();
      g.position.set(ref.x, ref.y, ref.z);
      g.rotation.y = ref.yaw;

      const mainMat = toon({ color: opts.color ?? self.def.curbA });
      const accMat = toon({ color: opts.accent ?? self.def.curbB });
      self.disposed.push(mainMat, accMat);

      if (style === 'garland') {
        const poleGeo = new THREE.CylinderGeometry(0.14, 0.18, h, 8);
        self.disposed.push(poleGeo);
        for (const side of [-1, 1]) {
          const p = new THREE.Mesh(poleGeo, mainMat);
          p.position.set(side * hw, h * 0.5, 0);
          p.castShadow = true;
          g.add(p);
        }
        const flagCols = [0xec5ea6, 0xeebf45, 0x35b5ab, 0xf08f35, 0x6ea8fe];
        const flagGeo = new THREE.ConeGeometry(0.36, 0.65, 3);
        flagGeo.rotateX(Math.PI);
        self.disposed.push(flagGeo);
        const count = 13;
        for (let i = 0; i < count; i++) {
          const f = i / (count - 1);
          const fx = -hw + f * hw * 2;
          const sag = Math.sin(f * Math.PI) * 1.15;
          const fm = toon({ color: flagCols[i % flagCols.length] });
          self.disposed.push(fm);
          const fl = new THREE.Mesh(flagGeo, fm);
          fl.position.set(fx, h - 0.35 - sag, 0);
          g.add(fl);
        }
      } else {
        const pilGeo = new THREE.BoxGeometry(thick * 1.25, h, thick * 1.25);
        const beamGeo = new THREE.BoxGeometry(hw * 2 + thick * 1.6, thick * 1.25, thick * 1.35);
        self.disposed.push(pilGeo, beamGeo);
        for (const side of [-1, 1]) {
          const p = new THREE.Mesh(pilGeo, mainMat);
          p.position.set(side * hw, h * 0.5, 0);
          p.castShadow = p.receiveShadow = true;
          g.add(p);
          if (style === 'blocks') {
            const cap = new THREE.Mesh(new THREE.ConeGeometry(thick * 0.9, 1.5, 4), accMat);
            cap.position.set(side * hw, h + 1.2, 0);
            cap.rotation.y = Math.PI / 4;
            g.add(cap);
          }
        }
        const beam = new THREE.Mesh(beamGeo, style === 'blocks' ? accMat : mainMat);
        beam.position.set(0, h, 0);
        beam.castShadow = true;
        g.add(beam);
        if (opts.bannerColor !== undefined) {
          const banGeo = new THREE.BoxGeometry(hw * 1.6, 0.8, 0.16);
          const banMat = toon({ color: opts.bannerColor });
          self.disposed.push(banGeo, banMat);
          const ban = new THREE.Mesh(banGeo, banMat);
          ban.position.set(0, h - 0.8, 0);
          g.add(ban);
        }
      }
      self.group.add(g);
    };

    const addTunnel = (uStart: number, uEnd: number, opts: TunnelOpts = {}) => {
      self.tunnels.push([uStart, uEnd]);
      const i0 = Math.floor(((uStart % 1) + 1) % 1 * SAMPLES);
      const i1 = Math.floor(((uEnd % 1) + 1) % 1 * SAMPLES);
      const steps = ((i1 - i0 + SAMPLES) % SAMPLES) || 1;
      const hwIn = self.def.halfWidth + 1.85;
      const wallT = 0.85;
      const hwOut = hwIn + wallT;
      const hIn = opts.height ?? 6.2;
      const hOut = hIn + wallT;
      const arcSegs = 12;
      const pos: number[] = [], idx: number[] = [];

      const ringStride = (arcSegs + 1) * 2;
      for (let k = 0; k <= steps; k++) {
        const s = self.samples[(i0 + k) % SAMPLES];
        for (let a = 0; a <= arcSegs; a++) {
          const ang = (a / arcSegs) * Math.PI;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const ix = ca * hwIn, iy = sa * hIn - 0.55;
          const ox = ca * hwOut, oy = sa * hOut - 0.95;
          pos.push(
            s.p.x + s.right.x * ix, s.p.y + iy, s.p.z + s.right.z * ix,
            s.p.x + s.right.x * ox, s.p.y + oy, s.p.z + s.right.z * ox
          );
        }
        if (k < steps) {
          for (let a = 0; a < arcSegs; a++) {
            const in0 = k * ringStride + a * 2;
            const out0 = in0 + 1;
            const in1 = (k + 1) * ringStride + a * 2;
            const out1 = in1 + 1;
            // Inner vaulted wall
            idx.push(in0, in0 + 2, in1, in1, in0 + 2, in1 + 2);
            // Outer solid wall
            idx.push(out0, out1, out0 + 2, out0 + 2, out1, out1 + 2);
          }
        }
      }
      // Solid front and rear arch end-caps!
      for (const endK of [0, steps]) {
        for (let a = 0; a < arcSegs; a++) {
          const in0 = endK * ringStride + a * 2;
          const out0 = in0 + 1;
          if (endK === 0) idx.push(in0, out0, in0 + 2, in0 + 2, out0, out0 + 2);
          else idx.push(in0, in0 + 2, out0, in0 + 2, out0 + 2, out0);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const mat = toon({ color: opts.color ?? 0x8e7c6b, side: THREE.DoubleSide });
      self.disposed.push(geo, mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      self.group.add(mesh);

      // Thick portal arch rings at entrance & exit + interior structural ribs & flush-mounted lanterns
      const ribMat = toon({ color: opts.innerColor ?? 0x5c4738 });
      const glowGeo = new THREE.SphereGeometry(0.26, 10, 8);
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe48f });
      const capGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.16, 8);
      const stemGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.44, 6);
      self.disposed.push(ribMat, glowGeo, glowMat, capGeo, stemGeo);

      for (let k = 0; k <= steps; k++) {
        const isPortal = k === 0 || k === steps;
        if (!isPortal && k % 5 !== 0) continue;
        const s = self.samples[(i0 + k) % SAMPLES];
        const ribR = isPortal ? hwIn + 0.18 : hwIn - 0.08;
        const ribH = isPortal ? hIn + 0.2 : hIn - 0.06;
        const rGeo = new THREE.TorusGeometry(ribR, isPortal ? 0.56 : 0.24, 6, 18, Math.PI);
        self.disposed.push(rGeo);
        const ribGrp = new THREE.Group();
        ribGrp.position.set(s.p.x, s.p.y - 0.55, s.p.z);
        ribGrp.rotation.y = s.yaw;

        const rib = new THREE.Mesh(rGeo, ribMat);
        rib.scale.set(1, ribH / ribR, 1);
        rib.castShadow = true;
        ribGrp.add(rib);

        if (opts.lanterns !== false && !isPortal) {
          // Hang lantern directly from the bottom of the ceiling rib apex (ribH - 0.22) with zero gap!
          const apexY = ribH - 0.18;
          const stem = new THREE.Mesh(stemGeo, ribMat);
          stem.position.set(0, apexY - 0.22, 0);
          const cap = new THREE.Mesh(capGeo, ribMat);
          cap.position.set(0, apexY - 0.44, 0);
          const bulb = new THREE.Mesh(glowGeo, glowMat);
          bulb.position.set(0, apexY - 0.64, 0);
          ribGrp.add(stem, cap, bulb);
        }
        self.group.add(ribGrp);
      }
    };

    const addGuardrail = (uStart: number, uEnd: number, side: -1 | 0 | 1, opts: GuardrailOpts = {}) => {
      const i0 = Math.floor(((uStart % 1) + 1) % 1 * SAMPLES);
      const i1 = Math.floor(((uEnd % 1) + 1) % 1 * SAMPLES);
      const steps = ((i1 - i0 + SAMPLES) % SAMPLES) || SAMPLES;
      const sides: (-1 | 1)[] = side === 0 ? [-1, 1] : [side];
      const hw = self.def.halfWidth + 1.2;
      const thick = 0.42;
      const h = opts.height ?? 1.05;
      const yBot = -0.45; // Sink cleanly below road edge so underside never floats!
      const matA = toon({ color: opts.color ?? self.def.curbA, side: THREE.DoubleSide });
      const matB = toon({ color: opts.accent ?? self.def.curbB, side: THREE.DoubleSide });
      const postGeo = new THREE.BoxGeometry(0.34, h + 0.65, 0.34);
      self.disposed.push(matA, matB, postGeo);

      for (const sd of sides) {
        let runStart = -1;
        const flushRun = (startK: number, endK: number) => {
          if (endK - startK < 1) return;
          const pos: number[] = [], idx: number[] = [];
          for (let k = startK; k <= endK; k++) {
            const s = self.samples[(i0 + k) % SAMPLES];
            const inLat = hw * sd;
            const outLat = (hw + thick) * sd;
            const ix = s.p.x + s.right.x * inLat, iy = s.p.y + s.right.y * inLat, iz = s.p.z + s.right.z * inLat;
            const ox = s.p.x + s.right.x * outLat, oy = s.p.y + s.right.y * outLat, oz = s.p.z + s.right.z * outLat;
            pos.push(ix, iy + yBot, iz, ix, iy + h, iz, ox, oy + h, oz, ox, oy + yBot, oz);
            if (k < endK) {
              const a = (k - startK) * 4, b = a + 4;
              idx.push(a, b, a + 1, a + 1, b, b + 1);
              idx.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
              idx.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          self.disposed.push(g);
          const rail = new THREE.Mesh(g, matA);
          rail.castShadow = rail.receiveShadow = true;
          self.group.add(rail);

          for (let k = startK; k <= endK; k += 5) {
            const s = self.samples[(i0 + k) % SAMPLES];
            const midLat = (hw + thick * 0.5) * sd;
            const x = s.p.x + s.right.x * midLat;
            const z = s.p.z + s.right.z * midLat;
            const y = s.p.y + s.right.y * midLat;
            const post = new THREE.Mesh(postGeo, ((k - startK) / 5) % 2 === 0 ? matB : matA);
            post.position.set(x, y + (h + 0.15) * 0.5 - 0.12, z);
            post.rotation.y = s.yaw;
            self.group.add(post);
          }
        };

        for (let k = 0; k <= steps; k++) {
          const u = ((i0 + k) % SAMPLES) / SAMPLES;
          const active = k < steps && !self.inShortcut(u, sd, 0.018);
          if (active && runStart < 0) runStart = k;
          else if (!active && runStart >= 0) {
            flushRun(runStart, k - 1);
            runStart = -1;
          }
        }
      }
    };

    const addSpectator = (lookId: string, x: number, y: number, z: number, yaw: number, anim: Anim = 'cheer') => {
      try {
        const rig = new Rig(lookId);
        rig.anim = anim;
        rig.mood = 'happy';
        rig.root.position.set(x, y, z);
        rig.root.rotation.y = yaw;
        rig.snap();
        self.group.add(rig.root);
        self.spectators.push(rig);
      } catch {
        // Ignore unknown look id gracefully
      }
    };

    const addEmitter = (x: number, y: number, z: number, opts: EmitterOpts) => {
      const cols = Array.isArray(opts.color) ? opts.color : [opts.color];
      const mats = cols.map(c => new THREE.MeshBasicMaterial({ color: c }));
      self.disposed.push(...mats);
      const particles: EmitterParticle[] = [];
      const rate = opts.rate ?? 8;
      const size = opts.size ?? 0.3;
      const spread = opts.spread ?? 2.2;
      const up = opts.up ?? 6.5;
      const life = opts.life ?? 1.4;
      const grav = opts.grav ?? 9.5;
      let acc = 0;

      self.anims.push((_t, dt) => {
        acc += dt * rate;
        while (acc >= 1 && particles.length < 36) {
          acc -= 1;
          const m = new THREE.Mesh(EMIT_GEO, mats[Math.floor(Math.random() * mats.length)]);
          m.scale.setScalar(size);
          m.position.set(x + rand(-0.4, 0.4), y, z + rand(-0.4, 0.4));
          self.group.add(m);
          particles.push({
            mesh: m,
            vx: rand(-spread, spread),
            vy: up * rand(0.75, 1.2),
            vz: rand(-spread, spread),
            life,
            maxLife: life,
            grav
          });
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            self.group.remove(p.mesh);
            particles.splice(i, 1);
            continue;
          }
          p.vy -= p.grav * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.scale.setScalar(size * clamp(p.life / p.maxLife, 0.1, 1));
        }
      });
    };

    return {
      def: self.def,
      group: self.group,
      samples: self.samples,
      length: self.length,
      bounds: self.bounds,
      sampleAt: self.sampleAt.bind(self),
      atU,
      terrainY: self.terrainY.bind(self),
      minClearance: self.minClearance.bind(self),
      put,
      placeOnTerrain,
      placeGrounded,
      addPlinth,
      placeAlong,
      add: obj => { self.group.add(obj); return obj; },
      trackDisposable: (...objs) => { self.disposed.push(...objs); },
      addAnim: fn => { self.anims.push(fn); },
      addArch,
      addTunnel,
      addGuardrail,
      addSpectator,
      addEmitter
    };
  }

  sampleAt(s: number, outPos?: THREE.Vector3, outTan?: THREE.Vector3, outRight?: THREE.Vector3) {
    const len = this.length;
    const wrapped = ((s % len) + len) % len;
    const f = (wrapped / len) * SAMPLES;
    const i0 = Math.floor(f) % SAMPLES;
    const i1 = (i0 + 1) % SAMPLES;
    const t = f - Math.floor(f);
    const a = this.samples[i0], b = this.samples[i1];
    const p = (outPos ?? new THREE.Vector3()).lerpVectors(a.p, b.p, t);
    const tan = (outTan ?? new THREE.Vector3()).lerpVectors(a.tan, b.tan, t).normalize();
    const right = (outRight ?? new THREE.Vector3()).lerpVectors(a.right, b.right, t).normalize();
    const up = new THREE.Vector3().lerpVectors(a.up, b.up, t).normalize();
    const bank = a.bank + (b.bank - a.bank) * t;
    const yaw = Math.atan2(tan.x, tan.z);
    return { p, tan, right, up, yaw, bank, s: wrapped, idx: i0 };
  }

  project(x: number, z: number, hintIdx = -1): Projection {
    let best = 0, bestD2 = Infinity;
    const check = (i: number) => {
      const p = this.samples[i].p;
      const dx = x - p.x, dz = z - p.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) { bestD2 = d2; best = i; }
    };
    if (hintIdx >= 0) {
      for (let off = -28; off <= 28; off++) {
        check(((hintIdx + off) % SAMPLES + SAMPLES) % SAMPLES);
      }
    }
    if (hintIdx < 0 || bestD2 > 28 * 28) {
      for (let i = 0; i < SAMPLES; i++) check(i);
    }
    const base = this.samples[best];
    const dx = x - base.p.x, dz = z - base.p.z;
    const along = dx * base.tan.x + dz * base.tan.z;
    const s = ((base.s + along) % this.length + this.length) % this.length;
    const ref = this.sampleAt(s, new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
    const lat = (x - ref.p.x) * ref.right.x + (z - ref.p.z) * ref.right.z;
    // Account for banked road tilt on vertical elevation!
    const y = ref.p.y + ref.right.y * clamp(lat, -this.def.halfWidth - 1.5, this.def.halfWidth + 1.5);
    const slope = ref.tan.y;
    return { s, lat, y, slope, yaw: ref.yaw, bank: ref.bank, idx: ref.idx, tan: ref.tan, right: ref.right, center: ref.p };
  }

  minClearance(x: number, z: number): number {
    return this.nearestSample(x, z, 2).dist;
  }

  update(t: number, dt: number) {
    this.boostTex.offset.y = -(t * 1.85) % 1;
    for (const item of this.items) {
      if (item.cooldown > 0) {
        item.cooldown = Math.max(0, item.cooldown - dt);
        item.mesh.visible = item.cooldown === 0;
      } else {
        item.mesh.visible = true;
        item.mesh.rotation.y = t * 2.1 + item.phase;
        item.mesh.position.y = item.pos.y + Math.sin(t * 3.2 + item.phase) * 0.22;
      }
    }
    // Update cheering spectators smoothly at ~30Hz
    this.specAcc += dt;
    if (this.specAcc >= 0.033) {
      const step = this.specAcc;
      this.specAcc = 0;
      for (const s of this.spectators) s.update(step);
    }
    for (const fn of this.anims) fn(t, dt);
  }

  dispose() {
    for (const o of this.disposed) o.dispose();
    this.disposed.length = 0;
  }
}
