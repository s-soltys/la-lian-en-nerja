import * as THREE from 'three';
import { MAT } from './look';
import { Model, clamp, damp, smooth } from './model';
import { PAK, repaint } from './asset-store';

const PI = Math.PI;
/** Joint targets. Arms and legs use "forward/up is positive" so poses read naturally. */
const REST = {
  y: 0, lean: 0, roll: 0, twist: 0, counter: 0, shift: 0, tilt: 0, hx: 0, hy: 0, hz: 0,
  lx: 0, lz: 0.12, le: 0.15, rx: 0, rz: 0.12, re: 0.15, Lx: 0, Lz: 0.03, Lk: 0, LF: 0, Rx: 0, Rz: 0.03, Rk: 0, RF: 0, mouth: 0, breath: 0
};
type Pose = Partial<typeof REST>;
export type Anim = 'idle' | 'carry' | 'ola' | 'wave' | 'throw' | 'windup' | 'kick' | 'sit' | 'fall' | 'lie' | 'sweep' | 'water' | 'read' | 'fish' | 'guitar' | 'dance' | 'tray'
  | 'startle' | 'shrug' | 'reach' | 'grabby' | 'drag' | 'cheer' | 'call' | 'cook' | 'sneak' | 'swim' | 'hang' | 'laugh' | 'knit' | 'cold'
  | 'point' | 'clap' | 'cry' | 'paint' | 'drum' | 'photo' | 'whistle' | 'drive' | 'hug' | 'think' | 'crossed' | 'slip' | 'spin' | 'baby' | 'chat'
  | 'zombie' | 'chomp' | 'bubble';

const ANIM: Record<Anim, (t: number) => Pose> = {
  idle: t => ({ y: Math.sin(t * 2) * 0.006 - 0.004, lean: Math.sin(t * 1.4) * 0.008, roll: Math.sin(t * 0.5) * 0.02, shift: Math.sin(t * 0.5) * 0.02, lz: 0.12 + Math.sin(t * 2) * 0.02, rz: 0.12 + Math.sin(t * 2) * 0.02, le: 0.15 + Math.sin(t * 1.4 + 0.4) * 0.03, re: 0.15 + Math.sin(t * 1.4) * 0.03, hy: Math.sin(t * 0.7) * 0.18, hz: Math.sin(t * 0.9) * 0.04 }),
  carry: t => ({ lx: 1.15 + Math.sin(t * 2) * 0.015, rx: 1.15 - Math.sin(t * 2) * 0.015, lz: -0.12, rz: -0.12, le: 0.45, re: 0.45, lean: -0.05, y: Math.sin(t * 2) * 0.004 }),
  ola: t => ({ lx: 2.2, rx: 2.2, lz: 0.75, rz: 0.75, le: 0.15, re: 0.15, lean: -0.2, hx: -0.28, y: Math.abs(Math.sin(t * 14)) * 0.05, mouth: 1 }),
  wave: t => ({ rx: 2.5, rz: 0.55 + Math.sin(t * 11) * 0.35, re: 0.3, lx: 0.1, hz: 0.12 + Math.sin(t * 11) * 0.03, roll: -0.025 + Math.sin(t * 11) * 0.012, mouth: 0.6 }),
  throw: () => ({ rx: 0.7, lx: 0.5, re: 0.05, le: 0.1, lean: 0.35, twist: 0.3 }),
  windup: t => ({ rx: 2.9, lx: 2.9, re: 0.9, le: 0.9, lean: -0.22 + Math.sin(t * 30) * 0.012, roll: Math.sin(t * 15) * 0.01, mouth: 0.25 }),
  kick: () => ({ Rx: 1.25, Rk: 0.1, RF: -0.4, Lx: -0.1, LF: 0.05, lean: -0.3, lz: 0.8, rz: 0.8 }),
  sit: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 0.5, rx: 0.5, le: 0.6, re: 0.6, hy: Math.sin(t * 0.6) * 0.2 }),
  fall: t => ({ y: -2, Lx: 1.45, Rx: 1.45, Lz: 0.35, Rz: 0.35, LF: -0.6, RF: -0.6, lean: -0.3, lx: -0.6, rx: -0.6, lz: 0.4, rz: 0.4, hx: -0.1, hz: Math.sin(t * 9) * 0.1, mouth: 0.8 }),
  lie: t => ({ tilt: -PI / 2, lx: 2.6, rx: 2.6, lz: 0.5, rz: 0.5, le: 1.7, re: 1.7, Lx: 0.12, Rx: 0.35, Rk: 0.5 + Math.sin(t * 1.5) * 0.15 }),
  sweep: t => ({ lx: 0.9 + Math.sin(t * 4) * 0.25, rx: 0.7 + Math.sin(t * 4) * 0.25, lz: -0.25, rz: -0.1, le: 0.5, re: 0.7, lean: 0.18, twist: Math.sin(t * 4) * 0.32, hx: 0.25 }),
  water: t => ({ rx: 1.05 + Math.sin(t * 2) * 0.08, lx: 0.9, lz: -0.25, le: 0.4, re: 0.15, lean: 0.14, hx: 0.3, twist: Math.sin(t * 1.1) * 0.3 }),
  read: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 1.05, rx: 1.05, lz: -0.1, rz: -0.1, le: 0.85, re: 0.85, hx: 0.28, hy: Math.sin(t * 1.3) * 0.12 }),
  fish: t => ({ rx: 0.95 + Math.sin(t * 1.2) * 0.05, lx: 0.85, lz: -0.3, re: 0.45, le: 0.6, lean: 0.08, hx: 0.22 }),
  guitar: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, rx: 0.6 + Math.sin(t * 9) * 0.1, re: 1.25, rz: 0.2, lx: 0.8, lz: 0.5, le: 1.4, hz: Math.sin(t * 2.4) * 0.12, hx: 0.12, lean: Math.sin(t * 2.4) * 0.05 }),
  dance: t => { const s = Math.sin(t * 8.6), c = Math.abs(s); return { y: c * 0.06, roll: s * 0.09, shift: s * 0.035, twist: s * 0.3, lx: 2.35 + s * 0.35, rx: 2.35 - s * 0.35, lz: 0.5, rz: 0.5, le: 0.35, re: 0.35, Lx: s > 0 ? s * 0.6 : 0, Lk: s > 0 ? s * 0.9 : 0, LF: s > 0 ? -s * 0.35 : 0, Rx: s < 0 ? -s * 0.6 : 0, Rk: s < 0 ? -s * 0.9 : 0, RF: s < 0 ? s * 0.35 : 0, hz: s * 0.14, mouth: 0.5 }; },
  tray: () => ({ rx: 1.2, re: 1.2, rz: 0.25, lx: -0.25, le: 0.5, lean: -0.04 }),
  startle: t => ({ y: 0.13, lx: 1.7, rx: 1.7, lz: 0.9, rz: 0.9, le: 0.8, re: 0.8, hx: -0.22, lean: -0.18 + Math.sin(t * 40) * 0.03, Lz: 0.25, Rz: 0.25, mouth: 1 }),
  shrug: () => ({ lx: 0.6, rx: 0.6, lz: 0.65, rz: 0.65, le: 1.2, re: 1.2, hz: 0.2, y: 0.015 }),
  reach: () => ({ lean: 0.85, lx: 1.4, rx: 1.4, le: 0.05, re: 0.05, Lk: 0.5, Rk: 0.5, Lx: 0.35, Rx: 0.35, y: -0.07, hx: -0.2 }),
  grabby: t => ({ lx: 1.5 + Math.sin(t * 13) * 0.16, rx: 1.5 - Math.sin(t * 13) * 0.16, lz: 0.04, rz: 0.04, le: 0.1, re: 0.1, lean: 0.16, mouth: 0.7 }),
  drag: () => ({ lx: 0.85, rx: 0.85, le: 0.1, re: 0.1, lz: -0.05, rz: -0.05, lean: -0.3 }),
  cheer: t => ({ lx: 2.9, rx: 2.9, lz: 0.4, rz: 0.4, y: Math.abs(Math.sin(t * 9)) * 0.14, hx: -0.18, mouth: 1 }),
  call: t => ({ rx: 2.1, re: 1.6, rz: 0.1, lx: 0.2, lz: 0.6, le: 1.5, lean: 0.04, hx: -0.1, mouth: 0.5 + Math.sin(t * 9) * 0.5 }),
  cook: t => ({ rx: 1 + Math.sin(t * 6) * 0.15, re: 0.5, lx: 0.2, lz: 0.55, le: 1.5, lean: 0.1, hx: 0.25 }),
  sneak: t => ({ lean: 0.42, lx: 1.2, rx: 1.2, le: 1.5, re: 1.5, lz: 0.1, rz: 0.1, hy: Math.sin(t * 2.6) * 0.65, hx: -0.2, y: -0.03 }),
  swim: t => ({ lx: 1.6 + Math.sin(t * 7) * 1.2, rx: 1.6 - Math.sin(t * 7) * 1.2, lz: 0.3, rz: 0.3, lean: 0.3, hx: -0.3, mouth: 0.5 }),
  hang: t => ({ lx: 2.7, rx: 2.7, lz: 0.25 + Math.sin(t * 2) * 0.2, rz: 0.25 + Math.sin(t * 2) * 0.2, hx: -0.3, Lx: 0.15, Lk: 0.25, Rx: -0.1, Rk: 0.3 }),
  laugh: t => ({ lx: 0.75, rx: 0.75, lz: 0.35, rz: 0.35, le: 1.5, re: 1.5, lean: -0.14 + Math.sin(t * 16) * 0.05, hx: -0.15, y: Math.abs(Math.sin(t * 16)) * 0.025, mouth: 1 }),
  knit: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 0.75 + Math.sin(t * 8) * 0.07, rx: 0.75 - Math.sin(t * 8) * 0.07, le: 1.1, re: 1.1, lz: -0.2, rz: -0.2, hx: 0.3 }),
  cold: t => ({ lx: 0.7, rx: 0.7, le: 1.9, re: 1.9, lz: -0.25, rz: -0.25, hz: Math.sin(t * 34) * 0.05, y: Math.sin(t * 34) * 0.006 }),
  point: t => ({ rx: 1.5 + Math.sin(t * 9) * 0.06, rz: 0.1, re: 0, lx: 0.2, lz: 0.55, le: 1.4, lean: 0.08, mouth: 0.4 + Math.sin(t * 13) * 0.4 }),
  clap: t => ({ lx: 1.25, rx: 1.25, le: 0.6, re: 0.6, lz: -0.05 + Math.abs(Math.sin(t * 11)) * 0.35, rz: -0.05 + Math.abs(Math.sin(t * 11)) * 0.35, hx: -0.08, y: Math.abs(Math.sin(t * 11)) * 0.02, mouth: 0.5 }),
  cry: t => ({ lx: 1.5, rx: 1.5, le: 2, re: 2, lz: -0.15, rz: -0.15, lean: 0.2, hx: 0.3, y: Math.abs(Math.sin(t * 15)) * 0.02, mouth: 0.35 }),
  paint: t => ({ rx: 1.25 + Math.sin(t * 3.1) * 0.22, re: 0.35, rz: Math.sin(t * 2.3) * 0.25, lx: 0.75, le: 1.2, lz: 0.05, hz: Math.sin(t * 0.8) * 0.12 }),
  drum: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 0.85 + Math.sin(t * 15) * 0.25, rx: 0.85 - Math.sin(t * 15) * 0.25, le: 0.9, re: 0.9, hx: Math.sin(t * 7.5) * 0.1 }),
  photo: () => ({ lx: 1.45, rx: 1.45, le: 1.35, re: 1.35, lz: -0.12, rz: -0.12, lean: 0.05, hx: 0.05 }),
  whistle: t => ({ rx: 1.55, re: 2.05, rz: -0.1, lx: 0.2 + Math.max(0, Math.sin(t * 5)) * 1.5, lz: 0.3, le: 0.1, hx: -0.06, mouth: 0.2 }),
  drive: () => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.2, Rk: 1.2, lx: 1.05, rx: 1.05, le: 0.3, re: 0.3, lz: -0.02, rz: -0.02, lean: 0.04 }),
  hug: t => ({ lx: 1.3, rx: 1.3, lz: -0.2 + Math.sin(t * 5) * 0.05, rz: -0.2 + Math.sin(t * 5) * 0.05, le: 0.9, re: 0.9, hz: 0.18, lean: 0.12 }),
  think: t => ({ rx: 1.1, re: 2.1, rz: -0.1, lx: 0.75, le: 1.5, lz: -0.3, hz: 0.14, hx: -0.1 + Math.sin(t) * 0.05, hy: Math.sin(t * 0.8) * 0.2 }),
  crossed: t => ({ lx: 0.85, rx: 0.85, le: 1.55, re: 1.55, lz: -0.42, rz: -0.42, hx: 0.05, hz: Math.sin(t * 1.2) * 0.05, y: Math.max(0, Math.sin(t * 8)) * 0.01 }),
  slip: t => ({ tilt: -Math.min(1.45, t < 0 ? 0 : 1.45), lx: 2.2, rx: 2.2, lz: 1, rz: 1, Lx: 0.9, Rx: 1.2, Lk: 0.3, Rk: 0.5, LF: -0.25, RF: -0.3, mouth: 1 }),
  spin: t => ({ lx: 1.5, rx: 1.5, lz: 1.35, rz: 1.35, hx: -0.15, y: Math.abs(Math.sin(t * 8)) * 0.05, shift: Math.sin(t * 8) * 0.025, mouth: 0.6 }),
  baby: t => ({ lx: 0.95, le: 1.5, lz: 0.02, rx: 0.8 + Math.sin(t * 5) * 0.06, re: 1.35, rz: -0.22, hz: 0.1, hy: 0.25 + Math.sin(t * 0.9) * 0.15, roll: Math.sin(t * 2.2) * 0.035 }),
  chat: t => ({ rx: 0.75 + Math.sin(t * 3.7) * 0.35, re: 1.2 + Math.sin(t * 2.9) * 0.3, rz: 0.2, lx: 0.55 + Math.sin(t * 2.3 + 1) * 0.3, le: 1.2, lz: 0.2, hz: Math.sin(t * 2.1) * 0.08, mouth: 0.35 + Math.sin(t * 12) * 0.35 }),
  zombie: t => ({ lx: 1.48 + Math.sin(t * 5) * 0.14, rx: 1.48 - Math.sin(t * 5) * 0.14, lz: -0.04, rz: -0.04, le: 0.22, re: 0.22, lean: 0.24, roll: Math.sin(t * 3.5) * 0.12, hz: Math.sin(t * 2.7) * 0.16, mouth: 0.55 }),
  chomp: t => ({ lx: 1.65 + Math.sin(t * 16) * 0.18, rx: 1.65 - Math.sin(t * 16) * 0.18, lz: -0.22, rz: -0.22, le: 0.85, re: 0.85, lean: 0.34, hx: Math.sin(t * 18) * 0.18, mouth: 0.5 + Math.abs(Math.sin(t * 18)) * 0.5 }),
  bubble: t => ({ lx: 2.0 + Math.sin(t * 3.2) * 0.28, rx: 2.0 - Math.sin(t * 3.2) * 0.28, lz: 0.9, rz: 0.9, le: 0.3, re: 0.3, tilt: Math.sin(t * 1.9) * 0.25, roll: Math.cos(t * 1.5) * 0.28, Lx: 0.4 + Math.sin(t * 4) * 0.3, Rx: 0.4 - Math.sin(t * 4) * 0.3, Lk: 0.55, Rk: 0.55, mouth: 0.65 })
};

/** Feelings are shown with brows, mouth and eyes, so a child can read them from across the street. */
export type Mood = 'calm' | 'happy' | 'angry' | 'sad' | 'shock' | 'sleepy' | 'cheeky';
const FACE: Record<Mood, [tilt: number, lift: number, smile: number, eye: number]> = { calm: [0, 0, 0.75, 1], happy: [-0.12, 0.012, 1.15, 0.86], angry: [0.5, -0.012, -0.8, 0.85], sad: [-0.5, 0.008, -0.8, 0.9], shock: [-0.15, 0.035, 0.4, 1.22], sleepy: [-0.1, -0.004, 0.5, 0.35], cheeky: [0.28, 0.01, 1.3, 0.9] };
const MOODS: Partial<Record<Anim, Mood>> = { startle: 'shock', slip: 'shock', fall: 'shock', cry: 'sad', cold: 'sad', laugh: 'happy', cheer: 'happy', dance: 'happy', wave: 'happy', clap: 'happy', hug: 'happy', ola: 'happy', grabby: 'angry', crossed: 'angry', sneak: 'cheeky', lie: 'sleepy', shrug: 'sad', zombie: 'cheeky', chomp: 'happy', bubble: 'shock' };

const PARENT = [-1, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13, 2, 2, 2, 2, 2, 2];
export type LookId = string;
const OUTFITS: Record<string, { from: number[]; to: number[][] }> = {
  gaia: { from: [0x3a3c74, 0x5457a0], to: [[0xe9628f, 0xf7a8c4], [0x3fb1a7, 0x9adfd2], [0xf2b632, 0xfbe08a], [0x9a6cc8, 0xcdaeea], [0xd8453c, 0xf6ecd8]] },
  elian: { from: [0x57555f, 0x46444e, 0xd6483f], to: [[0xf2b632, 0xd99a1f, 0x3f73a8], [0xe9628f, 0xc94873, 0x57555f], [0x4f8f5a, 0x3b7146, 0xf08a35], [0x3f73a8, 0x2f5a88, 0xeebf45], [0xf6ecd8, 0xd8453c, 0x35b5ab]] }
};
interface Meta { joints: [number, number, number][]; h: number; R: number; L: number; hat: number; hold: [number, number, number]; kid?: number; grump?: number }

const COATS = new Map<number, THREE.MeshToonMaterial>();
/** Everything in one colour, with the shapes still just readable. */
function coatOf(c: number) { let m = COATS.get(c); if (!m) { m = MAT.clone(); const k = new THREE.Color(c); m.color.copy(k).lerp(new THREE.Color(1, 1, 1), 0.2); m.emissive.copy(k).multiplyScalar(0.55); COATS.set(c, m); } return m; }

/** A baked person: one skinned mesh on a small skeleton, posed entirely from code. */
export class Rig {
  readonly root = new THREE.Group(); readonly inner = new THREE.Group(); readonly head: THREE.Bone; readonly spine: THREE.Bone;
  readonly hold = new THREE.Object3D(); readonly hatSpot = new THREE.Object3D(); readonly crook = new THREE.Object3D();
  private b: THREE.Bone[] = []; private at: THREE.Vector3[] = []; readonly mesh: THREE.SkinnedMesh;
  private cur = { ...REST }; readonly legLen: number; readonly height: number; private phase = 0; private t = Math.random() * 9; private animT = 0; private last: Anim = 'idle';
  private hipY = 0; private ankleY = 0; private l1 = 0.2; private l2 = 0.18; private reach = 0.38;
  anim: Anim = 'idle'; speed = 0; air = false; /** Upward speed while in the air, for the jump pose and the landing squash. */ vy = 0; /** Steering wheel angle, -1..1, for karts and bikes. */ steer = 0; mood: Mood | null = null; talk = 0; anger = 0;
  /** Extra head turn so people look at what interests them. */
  look = { yaw: 0, pitch: 0 }; private lookNow = { yaw: 0, pitch: 0 }; private face = [0, 0, 0.75, 1]; private blink = 2; private hair = { x: 0, z: 0, vx: 0, vz: 0, yaw: NaN, sp: 0 }; scale = 1;
  onStep: () => void = () => {};
  private turnRate = 0; private accel = 0; private lastSpeed = 0; private wasAir = false; private airFall = 0; private landT = 0; private landK = 0; private striding = false;
  /** Idle glances: the head turns to look at something now and then, then drifts back. */
  private glance = { yaw: 0, to: 0, hold: 0, wait: 2 + Math.random() * 3 };
  /** Standing still, weight settles onto one leg (stance -1 left, 1 right) and the sides swap now and then. */
  private stance = 1; private stanceT = 3 + Math.random() * 4; private stanceV = 0;
  constructor(readonly id: LookId) {
    const m = PAK.people.meta[id] as Meta, g = PAK.people.models[id], j = m.joints;
    this.legLen = m.L; this.height = m.h;
    this.hipY = j[9][1]; this.ankleY = j[11][1];
    this.l1 = Math.hypot(j[10][1] - j[9][1], j[10][2] - j[9][2]);
    this.l2 = Math.hypot(j[11][1] - j[10][1], j[11][2] - j[10][2]);
    this.reach = this.l1 + this.l2;
    m.joints.forEach((p, i) => { const o = new THREE.Bone(), q = PARENT[i] < 0 ? [0, 0, 0] : m.joints[PARENT[i]]; o.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); this.at.push(o.position.clone()); this.b.push(o); if (PARENT[i] >= 0) this.b[PARENT[i]].add(o); });
    this.root.add(this.inner); this.inner.add(this.b[0]); this.spine = this.b[1]; this.head = this.b[2]; this.root.updateMatrixWorld(true);
    this.mesh = new THREE.SkinnedMesh(g, MAT); this.inner.add(this.mesh); this.mesh.bind(new THREE.Skeleton(this.b), new THREE.Matrix4());
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, m.h * 0.5, 0), m.h * 1.2);
    this.hatSpot.position.y = m.hat; this.head.add(this.hatSpot);
    this.hold.position.set(m.hold[0], m.hold[1] - m.joints[1][1], m.hold[2]); this.spine.add(this.hold);
    this.crook.position.set(m.joints[3][0] * 0.95, m.joints[3][1] - m.joints[1][1] - m.h * 0.17, m.h * 0.1); this.spine.add(this.crook);
  }
  private coatFor = 0; private creamFor = 0; private cream: THREE.Mesh | null = null;
  /** Dusted, painted or foamed from head to toe for a while. */
  coat(color: number, secs: number) { this.mesh.material = coatOf(color); this.coatFor = secs; }
  /** A faceful of something soft. */
  pie(color: number, secs: number, size = 1) {
    if (this.cream) this.head.remove(this.cream); const h = this.hatSpot.position.y, m = new Model(), r = h * 0.36 * size; m.blob(r, color, 0, h * 0.5, h * 0.36, 1.05, 0.95, 0.42).blob(r * 0.55, color, r * 0.8, h * 0.62, h * 0.3, 1, 0.8, 0.5).blob(r * 0.5, color, -r * 0.8, h * 0.38, h * 0.32, 1, 1.1, 0.5).blob(r * 0.42, color, r * 0.35, h * 0.16, h * 0.34, 0.8, 1.4, 0.6).blob(r * 0.38, color, -r * 0.3, h * 0.86, h * 0.26, 1.2, 0.7, 0.6);
    this.cream = m.mesh(); this.head.add(this.cream); this.creamFor = secs;
  }
  wash() { this.coatFor = Math.min(this.coatFor, 0.01); this.creamFor = Math.min(this.creamFor, 0.01); }
  get dirty() { return this.coatFor > 0 || this.creamFor > 0; }
  private outfit = 0;
  /** Try on the next set of clothes. */
  dress() {
    const o = OUTFITS[this.id]; if (!o) return; this.outfit = (this.outfit + 1) % (o.to.length + 1); let g = PAK.people.models[this.id];
    if (this.outfit) o.from.forEach((c, i) => { g = repaint(g, c, o.to[this.outfit - 1][i]); }); this.mesh.geometry = g;
  }
  /** Jump straight to the current animation's pose, for fresh characters and teleports. */
  snap() {
    const p = this.targetPose(0, false); this.cur = { ...REST, ...p };
    this.lookNow.yaw = this.look.yaw; this.lookNow.pitch = this.look.pitch;
    this.hair.x = 0; this.hair.z = 0; this.hair.vx = 0; this.hair.vz = 0; this.glance.yaw = 0; this.glance.to = 0; this.glance.hold = 0;
    this.applyPose(0);
    this.yawReset(); this.root.updateMatrixWorld(true);
  }
  private yawReset() { this.hair.yaw = this.root.rotation.y; this.turnRate = 0; }
  /** The whole pose for this frame, before smoothing. `advance` lets the walk cycle move forward. */
  private targetPose(dt: number, advance: boolean): Pose {
    const t = this.t, v = this.speed, p: Pose = { ...REST, ...ANIM[this.anim](t) };
    const upright = p.y! > -0.9 && !p.tilt, moving = v > 0.25 && upright && !this.air;
    this.striding = moving;
    if (moving) {
      // Walking and running: the whole body takes part. Feet follow a planted stance / lifted swing path,
      // solved to hip and knee angles, so they stay on the ground and keep pace with the ground speed.
      const run = clamp((v - 0.6) / 4.5), sc = this.reach / 0.384;
      const duty = 0.5 - run * 0.24, amp = 0.46 + run * 0.48;
      const zMax = this.reach * Math.sin(amp) * 0.92;
      const step = Math.max(0.12, zMax / duty);
      if (advance) {
        const before = this.phase;
        this.phase += (dt * PI * v) / step;
        if (Math.floor(before / PI) !== Math.floor(this.phase / PI)) this.onStep();
      }
      const u = (((this.phase / (2 * PI)) % 1) + 1) % 1;
      const heel = 0.22 + run * 0.1, toe = 0.42 + run * 0.35;
      const footLever = 0.085 * sc, heelLever = 0.025 * sc;
      const crouch = (0.012 + run * 0.045) * sc, liftAmp = (0.045 + run * 0.065) * sc;
      const lift = (pitch: number) => Math.max(0, pitch) * footLever + Math.max(0, -pitch) * heelLever;
      const leg = (off: number) => {
        const t = (u + off) % 1;
        if (t < duty) {
          const tau = t / duty;
          const pitch = -heel * (1 - smooth(0.04, 0.28, tau)) + toe * smooth(0.65, 1, tau);
          return { stance: true, z: zMax * (1 - 2 * tau), y: this.ankleY + lift(pitch), pitch };
        }
        const t2 = (t - duty) / (1 - duty), s2 = Math.pow(t2 * t2 * (3 - 2 * t2), 1 + run * 0.9);
        const pitch = toe * (1 - smooth(0, 0.38, t2)) - heel * smooth(0.62, 1, t2);
        return { stance: false, z: -zMax + 2 * zMax * s2, y: this.ankleY + liftAmp * Math.pow(Math.sin(PI * Math.pow(t2, 0.62)), 0.9) + lift(pitch), pitch };
      };
      const Lg = leg(0), Rg = leg(0.5);
      const maxH = (g: ReturnType<typeof leg>) => g.y + Math.sqrt(Math.max(0, this.reach * this.reach - g.z * g.z));
      let H = this.hipY - crouch;
      if (Lg.stance) H = maxH(Lg) - crouch;
      if (Rg.stance) H = Math.min(H, maxH(Rg) - crouch);
      if (!Lg.stance && !Rg.stance) {
        // Flight: sail up off the toes, then come down to meet the next heel strike.
        const f = u < 0.5 ? (u - duty) / (0.5 - duty) : (u - (0.5 + duty)) / (0.5 - duty);
        const hToe = this.ankleY + toe * footLever + Math.sqrt(Math.max(0, this.reach * this.reach - zMax * zMax)) - crouch;
        const hHeel = this.ankleY + heel * heelLever + Math.sqrt(Math.max(0, this.reach * this.reach - zMax * zMax)) - crouch;
        H = hToe + (hHeel - hToe) * smooth(0, 1, f) + liftAmp * 0.35 * Math.sin(PI * clamp(f));
      }
      p.lean = (p.lean ?? 0) + 0.03 + run * 0.18;
      const lean = p.lean ?? 0;
      const solve = (g: ReturnType<typeof leg>) => {
        const dY = Math.max(1e-3, H - g.y);
        const r = clamp(Math.sqrt(g.z * g.z + dY * dY), Math.abs(this.l1 - this.l2) + 1e-3, this.reach - 1e-4);
        const alpha = Math.atan2(g.z, dY);
        const theta1 = alpha + Math.acos(clamp((this.l1 * this.l1 + r * r - this.l2 * this.l2) / (2 * this.l1 * r), -1, 1));
        const Lk = PI - Math.acos(clamp((this.l1 * this.l1 + this.l2 * this.l2 - r * r) / (2 * this.l1 * this.l2), -1, 1));
        return { Lx: theta1 + 0.05 * lean, Lk, LF: g.pitch - 0.35 * lean };
      };
      const ls = solve(Lg), rs = solve(Rg);
      p.Lx = ls.Lx; p.Lk = ls.Lk; p.LF = ls.LF; p.Rx = rs.Lx; p.Rk = rs.Lk; p.RF = rs.LF;
      p.y = H - this.hipY;
      const cp = Math.cos(this.phase), sp = Math.sin(this.phase);
      p.roll = (p.roll ?? 0) - sp * (0.03 + run * 0.05);
      p.counter = (p.counter ?? 0) + cp * (0.04 + run * 0.07);
      p.shift = (p.shift ?? 0) + sp * (0.012 + run * 0.015) * sc;
      if (this.anim === 'idle' || this.anim === 'sneak') {
        const k = this.anim === 'idle' ? 1 : 0.2, swing = (0.38 + run * 0.62) * k, elbow = 0.2 + run * 0.85;
        if (k === 1) {
          p.lx = -cp * swing; p.rx = cp * swing;
          p.le = elbow + Math.max(0, -cp) * (0.14 + run * 0.28);
          p.re = elbow + Math.max(0, cp) * (0.14 + run * 0.28);
          p.lz = 0.16; p.rz = 0.16;
        } else { p.lx = (p.lx ?? 0) - cp * swing; p.rx = (p.rx ?? 0) + cp * swing; p.le = (p.le ?? 0) + run * 0.2 * k; p.re = (p.re ?? 0) + run * 0.2 * k; }
        p.hy = (p.hy ?? 0) * 0.2;
      }
    }
    // Airborne: reach up and tuck a knee while rising, open out and brace for the landing while falling.
    if (this.air && upright) {
      const rise = clamp((this.vy + 2.6) / 5.4);
      p.Lx = (p.Lx ?? 0) + 0.55 + 0.5 * rise; p.Lk = (p.Lk ?? 0) + 0.75 + 0.55 * rise;
      p.Rx = (p.Rx ?? 0) - 0.15 + 0.55 * rise; p.Rk = (p.Rk ?? 0) + 0.5 + 0.3 * rise;
      p.Lz = 0.1; p.Rz = 0.1;
      p.LF = 0.42; p.RF = 0.36;
      p.lean = (p.lean ?? 0) + 0.12 * rise - 0.05 * (1 - rise);
      p.roll = (p.roll ?? 0) + 0.05 * rise;
      if (this.anim === 'idle' || this.anim === 'sneak') {
        p.lx = 0.35 + 2.2 * rise; p.rx = 0.3 + 2.25 * rise;
        p.lz = 0.92 - 0.42 * rise; p.rz = 0.97 - 0.47 * rise;
        p.le = 0.65 - 0.45 * rise; p.re = 0.65 - 0.45 * rise;
        p.hx = (p.hx ?? 0) - 0.15 * rise + 0.06 * (1 - rise);
        p.hy = (p.hy ?? 0) * 0.2;
      }
    }
    // Landing: knees soak up the fall and spring back; the hips drop as much as the bent legs shorten,
    // so the feet stay planted.
    if (this.landT > 0 && upright) {
      const k = this.landT * this.landT * this.landK;
      const addX = 0.7 * k, addK = 1.35 * k, lean = 0.22 * k, lg = lean * 0.3;
      p.y = (p.y ?? 0) - (this.reach - (this.l1 * Math.cos(addX + lg) + this.l2 * Math.cos(addX + lg - addK)));
      p.Lx = (p.Lx ?? 0) + addX; p.Rx = (p.Rx ?? 0) + addX; p.Lk = (p.Lk ?? 0) + addK; p.Rk = (p.Rk ?? 0) + addK;
      p.lean = (p.lean ?? 0) + lean;
      p.lx = (p.lx ?? 0) + 0.28 * k; p.rx = (p.rx ?? 0) + 0.28 * k;
      p.lz = (p.lz ?? 0) + 0.25 * k; p.rz = (p.rz ?? 0) + 0.25 * k;
      p.le = (p.le ?? 0) + 0.35 * k; p.re = (p.re ?? 0) + 0.35 * k;
    }
    // Leaning into turns and acceleration, when standing.
    if (upright && !this.air) {
      const mv = clamp(v / 4);
      if (!p.tilt) p.roll = (p.roll ?? 0) - clamp(this.turnRate * (0.022 + 0.028 * mv), -0.17, 0.17);
      p.lean = (p.lean ?? 0) + clamp(this.accel * (0.008 + 0.008 * mv), -0.09, 0.1);
    }
    // Karts and bikes: hands and shoulders follow the steering, body jiggles with the engine.
    if (this.anim === 'drive') {
      const st = clamp(this.steer, -1, 1), sp = clamp(v / 16);
      p.twist = (p.twist ?? 0) + st * 0.16;
      p.lean = (p.lean ?? 0) + Math.sin(t * (4.6 + sp * 8)) * (0.01 + sp * 0.022) - st * 0.03;
      p.hx = (p.hx ?? 0) + Math.sin(t * 2.1) * 0.025 - sp * 0.03;
      p.hy = (p.hy ?? 0);
      p.lx = (p.lx ?? 0) + st * 0.24; p.rx = (p.rx ?? 0) - st * 0.24;
      p.le = (p.le ?? 0) + Math.max(0, st) * 0.14; p.re = (p.re ?? 0) + Math.max(0, -st) * 0.14;
    }
    // Talking: the head nods and the shoulders bob a little, in time with the words.
    if (this.talk > 0) { const amt = clamp(this.talk * 2); p.hx = (p.hx ?? 0) + Math.sin(t * 5.4) * 0.03 * amt; p.lean = (p.lean ?? 0) + Math.sin(t * 2.7) * 0.012 * amt; }
    // Breathing: a slow lift of the ribcage that quickens with effort.
    const act = this.anim === 'drive' || this.anim === 'sit' || this.anim === 'lie' ? 0 : clamp(v / 5);
    p.breath = (p.breath ?? 0) + Math.sin(t * (1.5 + act * 1.6)) * (0.016 + act * 0.024);
    if (this.talk > 0) p.mouth = Math.max(p.mouth ?? 0, 0.25 + Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3)) * 0.75);
    return p;
  }
  update(dt: number) {
    if (this.coatFor > 0 && (this.coatFor -= dt) <= 0) this.mesh.material = MAT; if (this.creamFor > 0 && (this.creamFor -= dt) <= 0 && this.cream) { this.head.remove(this.cream); this.cream = null; }
    this.t += dt; if (this.anim !== this.last) { this.last = this.anim; this.animT = 0; } this.animT += dt;
    const s = Math.min(dt, 0.033);
    // Motion read from the root: turn rate and acceleration give the body its weight.
    const yaw = this.root.rotation.y, dYaw = Number.isFinite(this.hair.yaw) ? Math.atan2(Math.sin(yaw - this.hair.yaw), Math.cos(yaw - this.hair.yaw)) : 0;
    if (dt > 0.0001) {
      const tr = clamp(dYaw / dt, -9, 9), ac = clamp((this.speed - this.lastSpeed) / dt, -12, 12);
      this.turnRate = damp(this.turnRate, Math.abs(dYaw) > 0.5 ? 0 : tr, 9, s);
      this.accel = damp(this.accel, ac, 7, s);
    }
    this.lastSpeed = this.speed;
    if (this.air) { if (!this.wasAir) this.airFall = this.vy; this.airFall = Math.min(this.airFall, this.vy); }
    else if (this.wasAir) { this.landK = clamp(-this.airFall / 7.5, 0.3, 1); this.landT = 1; this.airFall = 0; }
    this.wasAir = this.air;
    if (this.landT > 0) this.landT = Math.max(0, this.landT - dt / 0.3);
    const p = this.targetPose(dt, true);
    const still = this.anim === 'idle' && !this.striding && !this.air && this.speed < 0.25, g = this.glance, free = Math.abs(this.look.yaw) < 0.05 && this.talk <= 0;
    // Glances only when nobody is asking for her attention, and never straight after moving.
    if (still && free) {
      if (g.hold > 0) { if ((g.hold -= dt) <= 0) g.to = 0; }
      else if ((g.wait -= dt) <= 0) { g.to = (Math.random() * 2 - 1) * 0.42; g.hold = 1.2 + Math.random() * 0.8; g.wait = 2.5 + Math.random() * 4.5; }
    } else { g.to = 0; g.hold = 0; g.wait = Math.max(g.wait, 1.5); }
    g.yaw = damp(g.yaw, g.to, Math.abs(g.to) > Math.abs(g.yaw) ? 9 : 4, dt);
    if (this.talk > 0) this.talk -= dt;
    // Standing still, the hips slide over the weight leg, the shoulders counter-tilt, and the free knee relaxes.
    if (still && (this.stanceT -= dt) <= 0) { this.stance = -this.stance; this.stanceT = 4 + Math.random() * 5; }
    this.stanceV = damp(this.stanceV, still ? this.stance : 0, 1.2, dt);
    const sv = this.stanceV, a = Math.abs(sv);
    if (a > 0.001) {
      p.shift = (p.shift ?? 0) + sv * 0.022; p.roll = (p.roll ?? 0) + sv * 0.03;
      if (sv > 0) { p.Rk = (p.Rk ?? 0) + a * 0.12; p.Rz = (p.Rz ?? 0) + a * 0.03; } else { p.Lk = (p.Lk ?? 0) + a * 0.12; p.Lz = (p.Lz ?? 0) + a * 0.03; }
    }
    const c = this.cur, run = clamp((this.speed - 0.6) / 4.5);
    const k = this.striding ? 42 + run * 20 : this.landT > 0 ? 24 : ['startle', 'kick', 'throw', 'ola', 'slip'].includes(this.anim) ? 26 : 14;
    // Idle: the arms settle a beat behind the body and the head a little behind the arms, so nothing moves in lockstep.
    const lag = this.anim === 'idle' && !this.striding && !this.air;
    for (const j in c) { const key = j as keyof Pose, kk = !lag ? k : /^[lr][xze]$/.test(j) ? k * 0.55 : j[0] === 'h' ? k * 0.75 : k; c[key] = damp(c[key], p[key]!, kk, dt); }
    this.applyPose(dt);
  }
  /** Put all the joint targets onto the bones, then hair, face and blinking. */
  private applyPose(dt: number) {
    const c = this.cur, b = this.b, L = this.legLen, v = this.speed;
    // y of -1 sits on a chair, -2 sits on the floor.
    const drop = c.y < -0.2 ? (c.y <= -1 ? -(L * 0.42) * (2 + c.y) - (L * 0.84) * (-1 - c.y) : L * 0.42 * c.y) : c.y;
    this.inner.rotation.x = c.tilt; this.inner.position.y = c.tilt < 0 ? -c.tilt * this.height * 0.07 : 0; this.inner.position.z = c.tilt < 0 ? -c.tilt * this.height * 0.3 : 0;
    // The back bends in two places; hips and shoulders twist against each other in a counter-swing.
    b[0].position.set(this.at[0].x + c.shift, this.at[0].y + drop, this.at[0].z);
    b[0].rotation.set(c.lean * 0.35, c.twist * 0.25 - c.counter, c.roll * 0.5); b[1].rotation.set(c.lean * 0.65 + c.breath, c.twist * 0.75 + c.counter * 2, c.roll * 0.5);
    this.lookNow.yaw = damp(this.lookNow.yaw, this.look.yaw, 9, dt); this.lookNow.pitch = damp(this.lookNow.pitch, this.look.pitch, 9, dt);
    b[2].rotation.set(c.hx - c.lean * 0.6 + this.lookNow.pitch - c.breath * 0.7, c.hy + this.lookNow.yaw + this.glance.yaw - c.twist * 0.7 - c.counter * 0.7, c.hz - c.roll * 0.5);
    b[3].rotation.set(-c.lx, 0, c.lz); b[6].rotation.set(-c.rx, 0, -c.rz); b[4].rotation.x = -c.le; b[7].rotation.x = -c.re;
    const lg = c.lean * 0.3; b[9].rotation.set(-c.Lx - lg, -c.twist * 0.2 + c.counter, c.Lz - c.roll * 0.4); b[12].rotation.set(-c.Rx - lg, -c.twist * 0.2 + c.counter, -c.Rz - c.roll * 0.4); b[10].rotation.x = c.Lk; b[13].rotation.x = c.Rk;
    // Ankles tilt so the soles land flat and roll off the toes.
    b[11].rotation.x = c.LF + c.Lx + lg - c.Lk; b[14].rotation.x = c.RF + c.Rx + lg - c.Rk;
    // Hair swings a moment behind the head.
    const h = this.hair, yaw = this.root.rotation.y, turn = Number.isFinite(h.yaw) ? Math.atan2(Math.sin(yaw - h.yaw), Math.cos(yaw - h.yaw)) / Math.max(dt, 0.004) : 0, acc = (v - h.sp) / Math.max(dt, 0.004); h.yaw = yaw; h.sp = v;
    const wx = clamp(v * 0.07 + acc * 0.008 - c.y * 0.5, -0.5, 0.6) + b[2].rotation.x * -0.4 + (v > 0.4 ? Math.sin(this.phase * 2) * 0.05 : 0), wz = clamp(turn * 0.05, -0.5, 0.5) - b[2].rotation.z * 0.6; const s = Math.min(dt, 0.033);
    h.vx += ((wx - h.x) * 130 - h.vx * 13) * s; h.vz += ((wz - h.z) * 130 - h.vz * 13) * s; h.x += h.vx * s; h.z += h.vz * s; b[15].rotation.set(clamp(h.x, -0.35, 0.7), 0, clamp(h.z, -0.5, 0.5));
    // Face.
    const f0 = FACE[this.mood ?? (this.anger > 0.5 ? 'angry' : MOODS[this.anim] ?? 'calm')], q = this.face;
    // A resting face is never frozen: the smile and brows drift a little, as a real face does.
    const calm = this.anim === 'idle' && !this.mood && this.anger <= 0.5 ? 1 : 0;
    const f = [f0[0], f0[1] + calm * 0.008 * Math.sin(this.t * 0.8), f0[2] + calm * 0.06 * Math.sin(this.t * 0.45 + 1), f0[3]];
    if (dt <= 0) for (let i = 0; i < 4; i++) q[i] = f[i]; else for (let i = 0; i < 4; i++) q[i] = damp(q[i], f[i], 14, dt);
    this.blink -= dt; if (this.blink < -0.13) this.blink = 1.6 + Math.random() * 3.6; const e = dt <= 0 ? q[3] : this.blink < 0 ? 0.1 : q[3]; b[16].scale.y = dt <= 0 ? e : damp(b[16].scale.y, e, 40, dt);
    b[17].rotation.z = q[0]; b[18].rotation.z = -q[0]; b[17].position.y = this.at[17].y + q[1]; b[18].position.y = this.at[18].y + q[1];
    const mo = c.mouth, open = mo > 0.06 ? mo : 0.001; b[20].scale.set(open > 0.01 ? 0.55 + mo * 0.45 : 0.001, open, open > 0.01 ? 1 : 0.001);
    const sm = mo > 0.12 ? 0.001 : q[2]; b[19].scale.set(Math.min(1.2, Math.abs(sm) + 0.15) * (mo > 0.12 ? 0.001 : 1), sm, mo > 0.12 ? 0.001 : 1);
  }
}
