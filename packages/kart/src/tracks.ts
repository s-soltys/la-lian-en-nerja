import * as THREE from 'three';
import { Rig, type Anim } from '@kids/core/rig';
import { kartLang } from './i18n';
import { toon } from '@kids/core/look';
import { clamp, rand } from '@kids/core/model';
import { kPart } from './assets';
import type {
  ArchOpts, EmitterOpts, GuardrailOpts, RoadStyle, StageCtx, StageDef,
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
  g.fillStyle = '#1b2642';
  g.fillRect(0, 0, 128, 128);
  const cols = ['#ff5a5f', '#ffd23f', '#35e6c8'];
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

    this.buildSculptedTerrain();
    this.buildRibbonAndBridges();
    this.buildStartGantry();
    this.buildBoostsAndRamps();
    this.buildItemBoxes();
    if (def.snow) this.buildSnow();

    // Run stage-specific 3D architecture, landmarks, tunnels, spectators & setpieces
    def.build(this.makeCtx());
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

    // Bridge support piers + safety rails wherever bridgeMask is true!
    const pierMat = toon({ color: this.def.pierColor ?? 0x998e82 });
    const railMat = toon({ color: this.def.curbA });
    const postGeo = new THREE.BoxGeometry(0.32, 1.15, 0.32);
    this.disposed.push(pierMat, railMat, postGeo);

    for (let i = 0; i < SAMPLES; i += 6) {
      if (!this.bridgeMask[i]) continue;
      const s = this.samples[i];
      for (const side of [-1, 1] as const) {
        const px = s.p.x + s.right.x * (hw - 0.15) * side;
        const pz = s.p.z + s.right.z * (hw - 0.15) * side;
        const py = s.p.y + s.right.y * (hw - 0.15) * side;
        const post = new THREE.Mesh(postGeo, railMat);
        post.position.set(px, py + 0.55, pz);
        post.rotation.y = s.yaw;
        post.castShadow = true;
        this.group.add(post);
      }
      // Tall stone/wood support piers every 18 samples
      if (i % 18 === 0) {
        const gy = Math.min(this.terrainY(s.p.x, s.p.z), s.p.y - 3);
        const h = Math.max(2, s.p.y - gy + 1.5);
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

  private buildStartGantry() {
    const s0 = this.samples[0];
    const hw = this.def.halfWidth + 0.7;

    const cTex = makeCheckTex();
    const cGeo = new THREE.PlaneGeometry(hw * 2, 3.2);
    const cMat = new THREE.MeshBasicMaterial({ map: cTex, polygonOffset: true, polygonOffsetFactor: -2 });
    this.disposed.push(cTex, cGeo, cMat);
    const line = new THREE.Mesh(cGeo, cMat);
    line.rotation.x = -Math.PI / 2;
    line.rotation.z = -s0.yaw;
    line.position.set(s0.p.x, s0.p.y + 0.09, s0.p.z);
    this.group.add(line);

    const g = new THREE.Group();
    g.position.copy(s0.p);
    g.rotation.y = s0.yaw;
    const pGeo = new THREE.CylinderGeometry(0.36, 0.45, 6.8, 10);
    const pMat = toon({ color: this.def.curbA });
    const topGeo = new THREE.BoxGeometry(hw * 2 + 1.6, 1.45, 0.65);
    const topMat = toon({ map: cTex });
    this.disposed.push(pGeo, pMat, topGeo, topMat);
    for (const side of [-1, 1]) {
      const pil = new THREE.Mesh(pGeo, pMat);
      pil.position.set(side * (hw + 0.8), 3.4, 0);
      pil.castShadow = true;
      g.add(pil);
      const star = kPart('star_big');
      star.scale.setScalar(0.85);
      star.position.set(side * (hw + 0.8), 7.2, 0);
      g.add(star);
    }
    const bar = new THREE.Mesh(topGeo, topMat);
    bar.position.set(0, 6.2, 0);
    bar.castShadow = true;
    g.add(bar);
    this.group.add(g);
  }

  private buildBoostsAndRamps() {
    const bGeo = new THREE.PlaneGeometry(3.4, 5.4);
    const bMat = new THREE.MeshBasicMaterial({ map: this.boostTex, polygonOffset: true, polygonOffsetFactor: -3 });
    this.disposed.push(bGeo, bMat);

    for (const [u, lat] of this.def.boosts) {
      const s = u * this.length;
      const ref = this.sampleAt(s);
      const mesh = new THREE.Mesh(bGeo, bMat);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 - Math.asin(clamp(ref.tan.y, -0.7, 0.7)), ref.yaw, -ref.bank, 'YXZ'));
      mesh.quaternion.copy(q);
      mesh.position.copy(ref.p).addScaledVector(ref.right, lat).addScaledVector(ref.up, 0.16);
      this.group.add(mesh);
      this.boosts.push({ s, lat, len: 5.5, w: 3.5, mesh });
    }

    const rShape = new THREE.Shape();
    rShape.moveTo(0, 0);
    rShape.lineTo(4.6, 0);
    rShape.lineTo(4.6, 1.2);
    rShape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 3.8, bevelEnabled: false });
    rGeo.translate(-2.3, 0, -1.9);
    rGeo.rotateY(-Math.PI / 2);
    const rMat = toon({ color: 0xffb627 });
    this.disposed.push(rGeo, rMat);

    for (const rm of this.def.ramps) {
      const [u, lat, power = 10.2] = rm;
      const s = u * this.length;
      const ref = this.sampleAt(s);
      const mesh = new THREE.Mesh(rGeo, rMat);
      mesh.position.copy(ref.p).addScaledVector(ref.right, lat);
      mesh.position.y += 0.05;
      mesh.rotation.set(0, ref.yaw, -ref.bank, 'YXZ');
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
      this.ramps.push({ s, lat, len: 4.8, w: 4.0, power, mesh });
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

    const placeOnTerrain = (id: string, x: number, z: number, ry = 0, scale = 1, minExtra = 2.6, yOff = 0) => {
      if (self.minClearance(x, z) < self.def.halfWidth + minExtra) return null;
      return put(id, x, self.terrainY(x, z) + yOff, z, ry, scale);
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
      const i0 = Math.floor(((uStart % 1) + 1) % 1 * SAMPLES);
      const i1 = Math.floor(((uEnd % 1) + 1) % 1 * SAMPLES);
      const steps = ((i1 - i0 + SAMPLES) % SAMPLES) || 1;
      const hw = self.def.halfWidth + 1.45;
      const h = opts.height ?? 6.0;
      const arcSegs = 10;
      const pos: number[] = [], idx: number[] = [];

      for (let k = 0; k <= steps; k++) {
        const s = self.samples[(i0 + k) % SAMPLES];
        for (let a = 0; a <= arcSegs; a++) {
          const ang = (a / arcSegs) * Math.PI; // 0 (right) -> PI (left)
          const lx = Math.cos(ang) * hw;
          const ly = Math.sin(ang) * h;
          pos.push(
            s.p.x + s.right.x * lx,
            s.p.y + ly - 0.3,
            s.p.z + s.right.z * lx
          );
        }
        if (k < steps) {
          for (let a = 0; a < arcSegs; a++) {
            const r0 = k * (arcSegs + 1) + a;
            const r1 = (k + 1) * (arcSegs + 1) + a;
            idx.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
          }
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

      // Glowing interior ribs/lanterns for depth inside the tunnel
      if (opts.lanterns !== false) {
        const glowGeo = new THREE.SphereGeometry(0.32, 8, 8);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe48f });
        self.disposed.push(glowGeo, glowMat);
        for (let k = 3; k < steps; k += 5) {
          const s = self.samples[(i0 + k) % SAMPLES];
          const bulb = new THREE.Mesh(glowGeo, glowMat);
          bulb.position.set(s.p.x, s.p.y + h - 0.65, s.p.z);
          self.group.add(bulb);
        }
      }
    };

    const addGuardrail = (uStart: number, uEnd: number, side: -1 | 0 | 1, opts: GuardrailOpts = {}) => {
      const i0 = Math.floor(((uStart % 1) + 1) % 1 * SAMPLES);
      const i1 = Math.floor(((uEnd % 1) + 1) % 1 * SAMPLES);
      const steps = ((i1 - i0 + SAMPLES) % SAMPLES) || SAMPLES;
      const sides: (-1 | 1)[] = side === 0 ? [-1, 1] : [side];
      const hw = self.def.halfWidth + 1.35;
      const h = opts.height ?? 1.05;
      const matA = toon({ color: opts.color ?? self.def.curbA, side: THREE.DoubleSide });
      const matB = toon({ color: opts.accent ?? self.def.curbB, side: THREE.DoubleSide });
      self.disposed.push(matA, matB);

      for (const sd of sides) {
        const pos: number[] = [], idx: number[] = [];
        const yBot = opts.style === 'rail' ? 0.35 : 0;
        for (let k = 0; k <= steps; k++) {
          const s = self.samples[(i0 + k) % SAMPLES];
          const x = s.p.x + s.right.x * hw * sd;
          const z = s.p.z + s.right.z * hw * sd;
          const y = s.p.y + s.right.y * hw * sd;
          pos.push(x, y + yBot, z, x, y + h, z);
          if (k < steps) {
            const a = k * 2;
            idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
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

        // Rhythm posts along the guardrail
        const postGeo = new THREE.BoxGeometry(0.28, h + 0.25, 0.28);
        self.disposed.push(postGeo);
        for (let k = 0; k <= steps; k += 5) {
          const s = self.samples[(i0 + k) % SAMPLES];
          const x = s.p.x + s.right.x * (hw + 0.08) * sd;
          const z = s.p.z + s.right.z * (hw + 0.08) * sd;
          const y = s.p.y + s.right.y * (hw + 0.08) * sd;
          const post = new THREE.Mesh(postGeo, (k / 5) % 2 === 0 ? matB : matA);
          post.position.set(x, y + (h + 0.25) * 0.5, z);
          post.rotation.y = s.yaw;
          self.group.add(post);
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
        rig.update(Math.random() * 2);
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
